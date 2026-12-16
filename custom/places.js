/* Places: a pixel map in a small retro window. Pick a place, the map zooms in and the astronaut flies there.
   To add a place, add one entry here: coordinates, name, country and a sentence or two (English, Spanish, German). */
(function () {
  const places = [
    { lat: 4.65, lon: -74.08, side: 'right', name: 'Bogotá', country: ['Colombia', 'Colombia', 'Kolumbien'], href: '../experience/#alcaldia-bogota',
      text: ['I finished school here in 2022, at Colegio Nueva Granada. Since November 2026 I’ve been an intern at the city government, building dashboards and sorting funding calls.',
        'Aquí terminé el colegio en 2022, en el Colegio Nueva Granada. Desde noviembre de 2026 hago mi práctica en la Alcaldía: construyo tableros de datos y organizo convocatorias.',
        'Hier habe ich 2022 am Colegio Nueva Granada die Schule abgeschlossen. Seit November 2026 mache ich ein Praktikum bei der Stadtverwaltung: Ich baue Dashboards und sortiere Förderaufrufe.'] },
    { lat: 53.34, lon: -6.25, side: 'right', name: 'Dublin', country: ['Ireland', 'Irlanda', 'Irland'], href: '../experience/#education',
      text: ['Where I started studying Computer Science, at Trinity College Dublin, before I moved to IE University.',
        'Donde empecé a estudiar Ciencias de la Computación, en Trinity College Dublin, antes de pasarme a IE University.',
        'Hier habe ich am Trinity College Dublin mit dem Informatikstudium angefangen, bevor ich an die IE University gewechselt bin.'] },
    { lat: 40.95, lon: -4.12, side: 'left', name: 'Segovia', country: ['Spain', 'España', 'Spanien'], href: '../experience/#education',
      text: ['My first year at IE University was here, on a campus inside an old convent.',
        'Mi primer año en IE University fue aquí, en un campus dentro de un antiguo convento.',
        'Mein erstes Jahr an der IE University war hier, auf einem Campus in einem alten Kloster.'] },
    { lat: 40.42, lon: -3.70, side: 'right', name: 'Madrid', country: ['Spain', 'España', 'Spanien'], href: '../experience/#education',
      text: ['Where I live and study now: Computer Science and AI at IE University, robotics research at IEX Labs, and workshops with the Google Developer Group.',
        'Donde vivo y estudio ahora: Ciencias de la Computación e IA en IE University, investigación en robótica en IEX Labs y talleres con el Google Developer Group.',
        'Hier lebe und studiere ich jetzt: Informatik und KI an der IE University, Robotikforschung bei IEX Labs und Workshops mit der Google Developer Group.'] }
  ];
  const words = {
    en: { say: 'Pick a place!', more: 'More in Experience', out: 'Zoom out', all: 'Show every place', close: 'Close', list: 'Places', map: 'World map with my places' },
    es: { say: '¡Elige un lugar!', more: 'Más en Experiencia', out: 'Alejar', all: 'Ver todos los lugares', close: 'Cerrar', list: 'Lugares', map: 'Mapa del mundo con mis lugares' },
    de: { say: 'Wähle einen Ort!', more: 'Mehr unter Erfahrung', out: 'Verkleinern', all: 'Alle Orte zeigen', close: 'Schließen', list: 'Orte', map: 'Weltkarte mit meinen Orten' }
  };

  const root = document.querySelector('[data-places]');
  if (!root) return;
  const here = new URL('.', document.currentScript.src).href + 'places/';
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const lang = function () { return Math.max(0, ['en', 'es', 'de'].indexOf(document.documentElement.lang)); };
  const t = function (key) { return words[['en', 'es', 'de'][lang()]][key]; };
  const el = function (tag, cls, parent) { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.append(e); return e; };

  /* ---- window ---- */
  const bar = el('div', 'pl-bar', root), tabs = el('div', 'pl-tabs', bar), keys = el('div', 'pl-keys', bar);
  tabs.setAttribute('role', 'group');
  const glyph = { out: 'M9 27h18', all: 'M11 11h14v14H11z', close: 'M10 10l16 16M26 10 10 26' };
  const key = {};
  Object.keys(glyph).forEach(function (k) { const b = el('button', 'pl-key is-' + k, keys); b.type = 'button'; b.innerHTML = '<svg viewBox="0 0 36 36" aria-hidden="true"><path d="' + glyph[k] + '"/></svg>'; key[k] = b; });
  const map = el('div', 'pl-map', root), canvas = el('canvas', '', map), pinBox = el('div', 'pl-pins', map), paper = canvas.getContext('2d');
  canvas.setAttribute('role', 'img');
  const note = el('article', 'pl-note', root); note.hidden = true; note.setAttribute('aria-live', 'polite');
  note.innerHTML = '<h3></h3><p class="pl-country"></p><p class="pl-text"></p><a data-taxi-ignore></a>';
  const astro = el('div', 'pl-astro', root); astro.setAttribute('aria-hidden', 'true');
  el('i', 'pl-i i-astro', astro); const say = el('span', 'pl-say', astro);

  const items = places.map(function (p) {
    const tab = el('button', 'pl-tab', tabs), pin = el('button', 'pl-pin', pinBox);
    tab.type = pin.type = 'button'; tab.textContent = p.name;
    pin.innerHTML = '<i class="pl-i i-pin"></i><span></span>';
    const item = { p: p, tab: tab, pin: pin, label: pin.lastElementChild, group: null };
    tab.addEventListener('click', function () { open(item); });
    pin.addEventListener('click', function () { if (item.group.length > 1 && active !== item) frame(item.group); else open(item); });
    return item;
  });

  /* ---- map drawing: one land class per pixel, coloured and edged at a fixed cell size, so it stays pixel art at any zoom ---- */
  const SW = 2048, SH = 1024, TOP = 68, RAD = Math.PI / 180;
  const colour = [[146, 209, 235], [126, 206, 158], [172, 228, 194], [226, 229, 184], [246, 236, 206], [255, 255, 255]];
  const lit = colour.map(function (c) { return c.map(function (v) { return Math.min(255, v + 26); }); });
  const shade = [104, 178, 219], shore = [172, 224, 243];
  const merc = function (lat) { return Math.log(Math.tan(Math.PI / 4 + lat * RAD / 2)) / RAD; };
  const unmerc = function (y) { return (2 * Math.atan(Math.exp(y * RAD)) - Math.PI / 2) / RAD; };
  let land = null, rows = 0, W = 0, H = 0, cell = 4, cw = 0, ch = 0, kinds = null, pixels = null;
  let view = null, active = null, home = true, run = 0;

  function size() {
    const w = map.clientWidth, h = map.clientHeight;
    if (!w || (w === W && h === H)) return false;
    W = w; H = h; cell = w < 620 ? 3 : 4; cw = Math.ceil(w / cell); ch = Math.ceil(h / cell);
    canvas.width = cw; canvas.height = ch; canvas.style.width = cw * cell + 'px'; canvas.style.height = ch * cell + 'px';
    kinds = new Uint8Array(cw * ch); pixels = paper.createImageData(cw, ch);
    return true;
  }
  function place(lat, lon, v) {
    let d = lon - v.lon; if (d > 180) d -= 360; if (d < -180) d += 360;
    return [(d / v.span + .5) * W, H / 2 - (merc(lat) - v.my) / v.span * W];
  }
  function draw() {
    if (!land || !view) return;
    const span = view.span * cw * cell / W, col = new Int32Array(cw), d = pixels.data;
    const left = view.lon - view.span / 2;
    for (let i = 0; i < cw; i++) col[i] = ((Math.floor((left + (i + .5) / cw * span + 180) / 360 * SW) % SW) + SW) % SW;
    const top = view.my + view.span * H / W / 2, high = span * ch / cw;
    for (let j = 0; j < ch; j++) {
      const r = Math.min(rows - 1, Math.max(0, Math.floor((90 - unmerc(top - (j + .5) / ch * high)) / 180 * SH) - TOP)) * SW;
      for (let i = 0; i < cw; i++) kinds[j * cw + i] = land[r + col[i]];
    }
    for (let j = 0, n = 0; j < ch; j++) for (let i = 0; i < cw; i++, n++) {
      const k = kinds[n], up = j ? kinds[n - cw] : k; let c;
      if (k) c = up ? colour[k] : lit[k];
      else if (up) c = shade;
      else c = (j < ch - 1 && kinds[n + cw]) || (i && kinds[n - 1]) || (i < cw - 1 && kinds[n + 1]) ? shore : colour[0];
      d[n * 4] = c[0]; d[n * 4 + 1] = c[1]; d[n * 4 + 2] = c[2]; d[n * 4 + 3] = 255;
    }
    paper.putImageData(pixels, 0, 0);
  }
  /* pins that would lie on top of each other become one, with both names */
  function pins() {
    const shown = [];
    items.forEach(function (it) {
      const q = place(it.p.lat, it.p.lon, view); it.x = Math.round(q[0] / cell) * cell; it.y = Math.round(q[1] / cell) * cell;
      const near = shown.find(function (s) { return Math.hypot(s.x - it.x, s.y - it.y) < 16 && s !== active && it !== active; });
      if (near) { near.group.push(it); it.group = near.group; it.pin.hidden = true; } else { it.group = [it]; it.pin.hidden = false; shown.push(it); }
    });
    shown.forEach(function (it) {
      const names = it.group.map(function (g) { return g.p.name; }), name = names.length < 3 ? names.join(' · ') : names[0] + ' +' + (names.length - 1);
      if (it.label.textContent !== name || !it.wide) { it.label.textContent = name; it.wide = it.label.offsetWidth; }
      it.pin.style.transform = 'translate(' + it.x + 'px,' + it.y + 'px)';
      // the name goes to the left where there is no room on the right
      it.pin.classList.toggle('is-left', (it.p.side === 'left' && it.group.length === 1) || it.x + 26 + it.wide > W);
    });
  }

  /* ---- views ---- */
  const narrow = function () { return W < 620; };
  function around(list) {
    const lon = list.map(function (i) { return i.p.lon; }), my = list.map(function (i) { return merc(i.p.lat); });
    const lo = Math.min.apply(0, lon), hi = Math.max.apply(0, lon), a = Math.min.apply(0, my), b = Math.max.apply(0, my);
    const least = cw * 360 / SW; // one map pixel per cell is as close as it gets
    return { lon: (lo + hi) / 2, my: (a + b) / 2, span: Math.min(330, Math.max(least, (hi - lo) / (narrow() ? .62 : .58), (b - a) / .62 * W / H)) };
  }
  function close(item) {
    const span = cw * 360 / SW, fx = narrow() ? .4 : .66, fy = narrow() ? .4 : .6;
    return { lon: item.p.lon - (fx - .5) * span, my: merc(item.p.lat) + (fy - .5) * span * H / W, span: span };
  }
  function show(next) { view = next; draw(); pins(); }
  function travel(to, then) {
    const id = ++run, from = view;
    if (calm.matches || !from || !land) { show(to); if (then) then(); return; }
    const far = Math.hypot(to.lon - from.lon, to.my - from.my), up = Math.max(0, Math.log(far * 1.15 / Math.max(from.span, to.span))), start = performance.now();
    let last = -99;
    (function step() {
      if (id !== run) return;
      const n = performance.now(), raw = Math.min(1, (n - start) / (900 + up * 350)), e = raw < .5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
      if (raw === 1 || n - last > 33) { // a steady, slightly stepped motion suits the pixels
        last = n;
        show({ lon: from.lon + (to.lon - from.lon) * e, my: from.my + (to.my - from.my) * e, span: Math.exp(Math.log(from.span) + (Math.log(to.span) - Math.log(from.span)) * e + up * Math.sin(Math.PI * e)) });
        stand();
      }
      if (raw < 1) requestAnimationFrame(step); else if (then) then();
    })();
  }

  /* ---- astronaut: waits at the corner of the window, stands beside the chosen pin ---- */
  function stand() {
    const k = narrow() ? 2 : 3;
    astro.style.setProperty('--k', k);
    let x, y;
    if (active) { x = active.x + (narrow() ? 12 : 22); y = map.offsetTop + active.y - 50 * k + (narrow() ? 6 : 12); }
    else { x = W - 44 * k - W * .04; y = map.offsetTop + H - 50 * k + (narrow() ? 16 : 26); }
    astro.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
  }
  function tell() {
    root.classList.toggle('is-open', !!active); root.classList.toggle('is-home', home);
    items.forEach(function (it) { it.tab.setAttribute('aria-pressed', String(it === active)); it.pin.classList.toggle('is-on', it === active); });
    note.hidden = !active;
    if (active) {
      const p = active.p, i = lang();
      note.children[0].textContent = p.name; note.children[1].textContent = p.country[i]; note.children[2].textContent = p.text[i];
      note.children[3].textContent = t('more'); note.children[3].href = p.href;
    }
  }
  function open(item) {
    active = item; home = false; tell();
    item.tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    travel(close(item), stand);
  }
  function frame(list) { active = null; home = false; tell(); travel(around(list), stand); }
  function whole() { active = null; home = true; tell(); travel(around(items), stand); }
  key.all.addEventListener('click', whole);
  key.close.addEventListener('click', whole);
  key.out.addEventListener('click', function () {
    const all = around(items); if (home) return;
    if (view.span * 1.9 > all.span) return whole();
    active = null; tell(); travel({ lon: view.lon, my: view.my, span: view.span * 1.9 }, stand);
  });
  note.addEventListener('keydown', function (e) { if (e.key === 'Escape') whole(); });

  /* drag to look around; up and down still scrolls the page on a phone */
  let grab = null;
  map.addEventListener('pointerdown', function (e) { if (e.button || e.target.closest('button')) return; run++; grab = { x: e.clientX, y: e.clientY, lon: view.lon, my: view.my }; map.setPointerCapture(e.pointerId); });
  map.addEventListener('pointermove', function (e) {
    if (!grab || !view) return;
    const half = view.span * H / W / 2;
    show({ lon: grab.lon - (e.clientX - grab.x) / W * view.span, my: Math.min(128 - half, Math.max(-74 + half, grab.my + (e.clientY - grab.y) / W * view.span)), span: view.span });
    root.classList.add('is-dragging'); stand();
  });
  ['pointerup', 'pointercancel'].forEach(function (n) { map.addEventListener(n, function () { grab = null; root.classList.remove('is-dragging'); }); });

  /* ---- words ---- */
  function speak() {
    say.textContent = t('say'); tabs.setAttribute('aria-label', t('list')); canvas.setAttribute('aria-label', t('map'));
    Object.keys(key).forEach(function (k) { key[k].setAttribute('aria-label', t(k)); key[k].title = t(k); });
    tell();
  }
  document.addEventListener('edge:lang', function () { Promise.resolve().then(speak); });
  speak();

  /* ---- start: the map loads when it comes near, and its stars only move while it can be seen ---- */
  function fit() { if (!size() || !land) return; run++; show(active ? close(active) : around(items)); stand(); }
  new ResizeObserver(fit).observe(map);
  new IntersectionObserver(function (list) { root.parentElement.classList.toggle('is-live', list[list.length - 1].isIntersecting); }).observe(root);
  const soon = new IntersectionObserver(function (list) {
    if (!list.some(function (e) { return e.isIntersecting; })) return;
    soon.disconnect();
    const img = new Image(); img.src = here + 'world.webp';
    img.decode().then(function () {
      const c = el('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = img.naturalWidth; c.height = rows = img.naturalHeight; x.drawImage(img, 0, 0);
      const d = x.getImageData(0, 0, c.width, rows).data; land = new Uint8Array(c.width * rows);
      for (let i = 0; i < land.length; i++) land[i] = Math.round(d[i * 4] / 50);
      size(); show(around(items)); stand(); root.classList.add('is-ready');
    });
  }, { rootMargin: '900px' });
  soon.observe(root);
})();
