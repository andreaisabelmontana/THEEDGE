/* Design & Art: languages for the rooms, and the closer view of one picture. */
(() => {
  'use strict';
  const gallery = document.getElementById('art-gallery');
  const data = document.getElementById('ag-data');
  if (!gallery || !data) return;
  const { ui, rooms, works } = JSON.parse(data.textContent);
  const view = gallery.querySelector('.ag-view');
  const picture = view.querySelector('.ag-stage img');
  const [position, title, meta, text] = ['.ag-pos', 'h3', '.ag-meta', '.ag-text'].map(s => view.querySelector(s));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const link = id => gallery.querySelector(`[data-art="${id}"]`);
  let now = -1;
  let fromBack = false;

  const language = () => Math.max(0, ['en', 'es', 'de'].indexOf(document.documentElement.lang));
  const medium = (work, l, lower) => {
    const name = work.m ? work.m[l] : '';
    return lower && l < 2 ? name.toLowerCase() : name;
  };

  function translate() {
    const l = language();
    gallery.querySelectorAll('[data-ag]').forEach(el => { el.textContent = ui[el.dataset.ag][l]; });
    gallery.querySelectorAll('[data-room]').forEach(el => { el.textContent = rooms[el.dataset.room].n[l]; });
    gallery.querySelectorAll('[data-room-text]').forEach(el => { el.textContent = rooms[el.dataset.roomText].t[l]; });
    gallery.querySelector('.ag-head nav').setAttribute('aria-label', ui.rooms[l]);
    for (const work of works) {
      const a = link(work.id);
      const label = gallery.querySelector(`[data-m="${work.id}"]`);
      a.setAttribute('aria-label', `${ui.open[l]} ${work.t}`);
      a.firstElementChild.alt = work.d[l];
      label.textContent = [work.y, medium(work, l, true)].filter(Boolean).join(', ');
    }
    view.querySelector('.ag-close').setAttribute('aria-label', ui.close[l]);
    view.querySelector('[data-go="-1"]').setAttribute('aria-label', ui.prev[l]);
    view.querySelector('[data-go="1"]').setAttribute('aria-label', ui.next[l]);
    if (view.open) write();
  }

  function write() {
    const l = language();
    const work = works[now];
    position.textContent = `${rooms[work.r].n[l]}, ${now + 1} ${ui.of[l]} ${works.length}`;
    title.textContent = work.t;
    meta.textContent = [work.y, medium(work, l, true)].filter(Boolean).join(', ');
    text.textContent = work.d[l];
    picture.alt = work.d[l];
  }

  /* The small picture is already loaded: show it at once, then swap in the large one. */
  function hang(index) {
    now = index;
    const id = works[index].id;
    const small = link(id).firstElementChild;
    const width = +small.getAttribute('width');
    picture.style.setProperty('--r', width / +small.getAttribute('height'));
    picture.style.setProperty('--w', width + 'px');
    picture.src = small.currentSrc || small.src;
    const large = new Image();
    large.src = link(id).href;
    large.decode().then(() => { if (works[now]?.id === id && view.open) picture.src = large.src; }, () => {});
    write();
    for (const step of [1, -1]) {
      const beside = works[(index + step + works.length) % works.length];
      new Image().src = link(beside.id).href;
    }
  }

  /* Walk the picture from the wall to the closer view and back. */
  function walk(from, change, to) {
    if (!document.startViewTransition || calm.matches || document.hidden) { change(); return; }
    from.style.viewTransitionName = 'ag-pic';
    const step = document.startViewTransition(() => {
      from.style.viewTransitionName = '';
      change();
      to().style.viewTransitionName = 'ag-pic';
    });
    step.finished.finally(() => { picture.style.viewTransitionName = ''; to().style.viewTransitionName = ''; });
  }

  const address = id => `${location.pathname}?subject=art${id ? '#work-' + id : ''}`;

  function open(id, quiet) {
    const index = works.findIndex(work => work.id === id);
    if (index < 0) return false;
    if (view.open) { hang(index); return true; }
    if (!quiet) history.pushState({ art: true }, '', address(id));
    const show = () => {
      view.showModal();
      hang(index);
      document.documentElement.style.overflow = 'hidden';
    };
    if (quiet) show(); else walk(link(id).firstElementChild, show, () => picture);
    return true;
  }

  function move(step) {
    hang((now + step + works.length) % works.length);
    history.replaceState(history.state, '', address(works[now].id));
  }

  function close() { if (view.open) view.close(); }

  gallery.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.button) return;
    const a = event.target.closest('[data-art]');
    if (a && open(a.dataset.art)) { event.preventDefault(); return; }
    const room = event.target.closest('.ag-head nav a');
    if (room) {
      event.preventDefault();
      const name = document.getElementById(room.hash.slice(1) + '-name');
      name.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' });
      name.focus({ preventScroll: true });
    }
  });
  view.addEventListener('click', event => {
    const go = event.target.closest('[data-go]');
    if (go) move(+go.dataset.go);
    else if (event.target.closest('.ag-close') || event.target.classList.contains('ag-stage')) close();
  });
  view.addEventListener('keydown', event => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (step && !event.altKey && !event.ctrlKey && !event.metaKey) { event.preventDefault(); move(step); }
  });
  let startX = null;
  let startY = 0;
  view.addEventListener('touchstart', event => {
    startX = event.touches.length === 1 ? event.touches[0].clientX : null;
    startY = event.touches[0].clientY;
  }, { passive: true });
  view.addEventListener('touchend', event => {
    if (startX === null || (window.visualViewport?.scale || 1) > 1.02) return;
    const x = event.changedTouches[0].clientX - startX;
    const y = event.changedTouches[0].clientY - startY;
    startX = null;
    if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(y) * 1.5) move(x < 0 ? 1 : -1);
  }, { passive: true });
  view.addEventListener('close', () => {
    document.documentElement.style.overflow = '';
    const last = link(works[now].id);
    now = -1;
    last.focus({ preventScroll: true });
    const box = last.getBoundingClientRect();
    if (box.bottom < 80 || box.top > innerHeight - 80) last.scrollIntoView({ block: 'center' });
    if (fromBack) fromBack = false;
    else if (history.state?.art) history.back();
    else history.replaceState(history.state, '', address());
  });

  function follow() {
    const id = location.hash.startsWith('#work-') ? location.hash.slice(6) : '';
    if (id) open(id, true);
    else if (view.open) { fromBack = true; close(); }
  }
  let lastY = scrollY;
  addEventListener('scroll', () => {
    if (Math.abs(scrollY - lastY) < 6) return;
    const down = scrollY > lastY && !gallery.hidden && gallery.getBoundingClientRect().top < 40;
    document.body.classList.toggle('is-looking', down);
    lastY = scrollY;
  }, { passive: true });

  addEventListener('popstate', follow);
  document.addEventListener('edge:lang', translate);
  translate();
  if (!gallery.hidden) follow();
})();
