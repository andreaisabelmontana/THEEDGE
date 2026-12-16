/* The glass profile card under the Journey globe. Its picture, organization and
   text follow the role in view. journey.js writes the role and place, then fires
   "journey:marker"; the entry names its stop here with data-journey-stop. */
(function () {
  'use strict';
  var companion = document.getElementById('journey');
  var card = companion && companion.querySelector('[data-journey-card]');
  if (!card) return;

  var root = (window.__SITE_ROOT || '') + '/';
  var previews = root + 'custom/project-previews/';
  var logos = root + 'custom/organizations/';
  /* Banner media: an entry with src is a video, otherwise a photo. Several play
     in turn and a single video loops. Stops without media show bannerLogo. */
  var stops = {
    alcaldia: { org: 'Alcaldía Mayor de Bogotá', logo: logos + 'alcaldia-bogota.jpg', media: [{
      src: previews + 'globo-dashboard.mp4', poster: previews + 'globo-dashboard.webp',
      href: root + 'online/globo/', label: ['My GLOBO prototype', 'Mi prototipo para GLOBO', 'Mein GLOBO-Prototyp']
    }] },
    iex: { org: 'IEX Labs, CyPhy Life', logo: logos + 'cyphy-life.svg', media: [{
      src: previews + 'robopreneur-preview.mp4', poster: previews + 'robopreneur-preview.webp',
      href: root + 'online/robopreneur/', label: ['RODEO lab demo', 'Demo de RODEO en el laboratorio', 'RODEO-Labordemo']
    }, {
      src: previews + 'djesthesia-preview.mp4', poster: previews + 'djesthesia-preview.webp',
      href: root + 'online/djesthesia/', label: ['DJESTHESIA demo', 'Demo de DJESTHESIA', 'DJESTHESIA-Demo']
    }] },
    'ai-markets': { org: 'IE AI Global Markets', logo: logos + 'ie-university-symbol.svg', media: [{
      poster: root + 'custom/leadership/ie-mascot.webp', label: ['With the IE mascot, 2024', 'Con la mascota de IE, 2024', 'Mit dem IE-Maskottchen, 2024']
    }] },
    'top-living': { org: 'Top Living Inmobiliaria', logo: logos + 'top-living-dark.png', media: [{
      src: previews + 'top-living-preview.mp4', poster: previews + 'top-living-preview.webp',
      href: root + 'online/top-living/', label: ['Top Living website', 'Sitio web de Top Living', 'Website von Top Living']
    }] },
    ie: { org: 'IE University', logo: logos + 'ie-university-symbol.svg', media: [{
      src: previews + 'notecrafted-walkthrough.mp4', poster: previews + 'notecrafted-walkthrough.webp',
      href: root + 'online/notecrafted/', label: ['NoteCrafted, begun at the IE Challenge', 'NoteCrafted, nacido en el IE Challenge', 'NoteCrafted, begonnen bei der IE Challenge']
    }] },
    trinity: { org: 'Trinity College Dublin', logo: logos + 'trinity-cutout.webp', bannerLogo: logos + 'trinity-cutout.webp' },
    cng: { org: 'Colegio Nueva Granada', logo: logos + 'cng-seal-hd.webp', media: [{
      src: root + 'custom/experience-basketball/basketball-gameplay.mp4',
      poster: root + 'custom/experience-basketball/basketball-gameplay-poster.webp', portrait: true,
      label: ['CNG basketball', 'Baloncesto en el CNG', 'Basketball am CNG']
    }] },
    campus: { org: 'IE Campus Life', logo: logos + 'ie-university-symbol.svg', media: [{
      poster: root + 'custom/leadership/basketball.webp', label: ['IE Basketball', 'Baloncesto en IE', 'IE-Basketball']
    }] },
    events: { org: 'IE University', logo: logos + 'ie-university-symbol.svg', bannerLogo: logos + 'ie-science-technology.svg' },
    gdg: { org: 'Google Developer Groups', logo: logos + 'gdg-symbol.svg', bannerLogo: logos + 'gdg-symbol.svg' },
    work: { org: 'IE University', logo: logos + 'ie-university-symbol.svg', media: [{
      src: previews + '3d-anatomy-preview.mp4', poster: previews + '3d-anatomy-preview.webp',
      href: root + 'online/3d-anatomy/', label: ['3D Anatomy', '3D Anatomy', '3D Anatomy']
    }, {
      src: previews + 'top-living-preview.mp4', poster: previews + 'top-living-preview.webp',
      href: root + 'online/top-living/', label: ['Top Living', 'Top Living', 'Top Living']
    }, {
      src: previews + 'globo-dashboard.mp4', poster: previews + 'globo-dashboard.webp',
      href: root + 'online/globo/', label: ['GLOBO', 'GLOBO', 'GLOBO']
    }] }
  };

  var frame = card.querySelector('[data-journey-banner]');
  var caption = card.querySelector('[data-journey-caption]');
  var orgName = card.querySelector('[data-journey-org]');
  var orgLogo = card.querySelector('[data-journey-org-logo]');
  var wide = window.matchMedia('(min-width: 1100px)'); // no banner below this
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)'); // posters only
  var key = null, index = 0, video = null, onScreen = false, lastMarker = null;

  function language() {
    return Math.max(0, ['en', 'es', 'de'].indexOf(document.documentElement.lang));
  }
  function media() { return stops[key].media || []; }
  function describe() {
    var item = key && media()[index];
    caption.hidden = !item;
    if (!item) return;
    var node = document.createElement(item.href ? 'a' : 'span');
    node.textContent = item.label[language()];
    if (item.href) {
      node.href = item.href;
      node.setAttribute('data-taxi-ignore', '');
    }
    caption.replaceChildren(node);
  }
  function sync() {
    if (!video) return;
    if (reducedMotion.matches || !onScreen || document.hidden) video.pause();
    else video.play().catch(function () {}); // the poster stays if autoplay is blocked
  }
  function createVideo(item) {
    var node = document.createElement('video');
    node.muted = true;
    node.playsInline = true;
    node.loop = media().length === 1;
    node.preload = 'auto';
    node.poster = item.poster;
    node.tabIndex = -1;
    node.src = item.src;
    node.addEventListener('ended', function () {
      if (node !== video) return;
      index = (index + 1) % media().length;
      show();
    });
    return node;
  }
  function createImage(source, className) {
    var node = document.createElement('img');
    node.alt = '';
    node.src = source;
    node.className = className || '';
    return node;
  }
  // Fade the new banner in over the old one, then drop the old one.
  function show() {
    var item = media()[index], previous = Array.from(frame.children);
    var next = !item ? createImage(stops[key].bannerLogo, 'is-logo') :
      item.src ? createVideo(item) : createImage(item.poster);
    next.setAttribute('aria-hidden', 'true');
    if (item && item.portrait) next.classList.add('is-portrait');
    if (video) video.pause();
    video = item && item.src ? next : null;
    frame.append(next);
    next.getBoundingClientRect(); // commit opacity 0 so the fade runs
    next.classList.add('is-shown');
    setTimeout(function () { previous.forEach(function (node) { node.remove(); }); }, 450);
    describe();
    sync();
  }
  function update() {
    var name = lastMarker && lastMarker.dataset.journeyStop;
    if (!stops[name]) return;
    orgName.textContent = stops[name].org;
    if (orgLogo.getAttribute('src') !== stops[name].logo) orgLogo.src = stops[name].logo;
    if (!wide.matches || name === key) return;
    key = name;
    index = 0;
    show();
  }

  companion.addEventListener('journey:marker', function (event) {
    lastMarker = event.detail;
    update();
  });
  wide.addEventListener('change', update);
  reducedMotion.addEventListener('change', sync);
  new IntersectionObserver(function (records) {
    onScreen = records[records.length - 1].isIntersecting;
    sync();
  }).observe(frame);
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('edge:lang', function () { Promise.resolve().then(describe); });

  // The outline of the glass: its left edge runs up around the photo, then a small
  // curve leads back down to the top edge. The numbers match the photo in the CSS.
  var glass = card.querySelector('[data-journey-glass]');
  function drawOutline() {
    if (!wide.matches) return;
    var pop = 47, ring = 55, bend = 18, corner = 26;
    var width = card.offsetWidth, height = card.offsetHeight + pop;
    var across = Math.sqrt(Math.pow(ring + bend, 2) - Math.pow(ring - pop + bend, 2));
    var share = ring / (ring + bend);
    var turn = function (x, y) { return 'A' + corner + ' ' + corner + ' 0 0 1 ' + x + ' ' + y; };
    var outline = 'M0 ' + (height - corner) + 'V' + ring +
      'A' + ring + ' ' + ring + ' 0 0 1 ' + (ring + across * share).toFixed(2) + ' ' + (ring - (ring - pop + bend) * share).toFixed(2) +
      'A' + bend + ' ' + bend + ' 0 0 0 ' + (ring + across).toFixed(2) + ' ' + pop +
      'H' + (width - corner) + turn(width, pop + corner) +
      'V' + (height - corner) + turn(width - corner, height) +
      'H' + corner + turn(0, height - corner) + 'Z';
    glass.classList.add('is-shaped');
    glass.style.clipPath = 'path("' + outline + '")';
    glass.querySelectorAll('path').forEach(function (line) { line.setAttribute('d', outline); });
    drawLens(width, height, pop, ring, corner);
  }

  // Refraction, as in thick glass: near the edge, what is behind is shown shifted inwards.
  // The shift is a picture (red = sideways, green = up and down) that an SVG filter reads.
  // Only Chromium can use such a filter on the background; elsewhere the glass just blurs.
  var lens = null, lensSize = '';
  function drawLens(width, height, pop, ring, corner) {
    if (!(window.chrome || (navigator.userAgentData && navigator.userAgentData.brands.some(function (b) { return b.brand === 'Chromium'; })))) return;
    if (lensSize === width + 'x' + height) return;
    lensSize = width + 'x' + height;
    var rim = 30, shift = 46;
    var w = Math.ceil(width / 2), h = Math.ceil(height / 2);
    var canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    var paint = canvas.getContext('2d'), image = paint.createImageData(w, h), data = image.data;
    // Distance to the outline, negative inside: the rounded card joined with the photo's circle.
    function distance(x, y) {
      var dx = Math.abs(x - width / 2) - width / 2 + corner;
      var dy = Math.abs(y - (height + pop) / 2) - (height - pop) / 2 + corner;
      var body = Math.min(Math.max(dx, dy), 0) + Math.sqrt(Math.pow(Math.max(dx, 0), 2) + Math.pow(Math.max(dy, 0), 2)) - corner;
      var circle = Math.sqrt(Math.pow(x - ring, 2) + Math.pow(y - ring, 2)) - ring;
      var blend = Math.max(24 - Math.abs(body - circle), 0) / 24;
      return Math.min(body, circle) - blend * blend * 6;
    }
    for (var j = 0, k = 0; j < h; j++) {
      for (var i = 0; i < w; i++, k += 4) {
        var x = i * 2 + 1, y = j * 2 + 1, d = distance(x, y), near = Math.max(0, Math.min(1, 1 + d / rim)), pull = near * near;
        data[k] = 128 - 127 * pull * (distance(x + 1, y) - distance(x - 1, y)) / 2;
        data[k + 1] = 128 - 127 * pull * (distance(x, y + 1) - distance(x, y - 1)) / 2;
        data[k + 2] = 128;
        data[k + 3] = 255;
      }
    }
    paint.putImageData(image, 0, 0);
    if (!lens) {
      var make = function (name, attributes) {
        var node = document.createElementNS('http://www.w3.org/2000/svg', name);
        Object.keys(attributes).forEach(function (key) { node.setAttribute(key, attributes[key]); });
        return node;
      };
      var filter = make('filter', { id: 'glass-lens', x: 0, y: 0, width: 1, height: 1, primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' });
      lens = make('feImage', { x: 0, y: 0, preserveAspectRatio: 'none', result: 'shift' });
      filter.append(lens, make('feDisplacementMap', { in: 'SourceGraphic', in2: 'shift', scale: shift * 2, xChannelSelector: 'R', yChannelSelector: 'G' }));
      glass.querySelector('defs').append(filter);
    }
    lens.setAttribute('width', width);
    lens.setAttribute('height', height);
    lens.setAttribute('href', canvas.toDataURL());
    glass.style.backdropFilter = 'url(#glass-lens) blur(3px) saturate(1.5) brightness(.92)';
  }
  new ResizeObserver(drawOutline).observe(card);

  // The glass leans towards the pointer, and the light on its edge turns with it.
  var light = glass.querySelector('linearGradient');
  var pointerFine = window.matchMedia('(hover: hover) and (pointer: fine)');
  var leanFrame = 0, pointerX = 0, pointerY = 0;
  function lean() {
    leanFrame = 0;
    var box = card.getBoundingClientRect();
    var x = Math.max(-1, Math.min(1, (pointerX - box.left) / box.width * 2 - 1));
    var y = Math.max(-1, Math.min(1, (pointerY - box.top) / box.height * 2 - 1));
    card.style.setProperty('--tilt-x', (-y * 3).toFixed(2) + 'deg');
    card.style.setProperty('--tilt-y', (x * 4).toFixed(2) + 'deg');
    light.setAttribute('gradientTransform', 'rotate(' + (x * 26 + y * 14).toFixed(1) + ' .5 .5)');
  }
  companion.addEventListener('pointermove', function (event) {
    if (!wide.matches || !pointerFine.matches || reducedMotion.matches) return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (!leanFrame) leanFrame = requestAnimationFrame(lean);
  }, { passive: true });
  companion.addEventListener('pointerleave', function () {
    if (leanFrame) cancelAnimationFrame(leanFrame);
    leanFrame = 0;
    card.style.removeProperty('--tilt-x');
    card.style.removeProperty('--tilt-y');
    light.removeAttribute('gradientTransform');
  });
})();
