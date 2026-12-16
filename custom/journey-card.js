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
  var certificates = Array.from(document.querySelectorAll('#credentials .am-credential-card'));
  /* Banner media: an entry with src is a video, otherwise a photo. Several take
     turns and a single video loops. Stops without media show bannerLogo. */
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
    credentials: { org: 'IE University', logo: logos + 'ie-university-symbol.svg', media: certificates.map(function (entry) {
      var title = entry.querySelector('h4').textContent;
      return {
        poster: entry.querySelector('.am-credential-preview img').src, paper: true,
        href: entry.querySelector('.am-credential-link').href, label: [title, title, title]
      };
    }) },
    skills: { org: 'IE University', logo: logos + 'ie-university-symbol.svg', media: [{
      src: previews + 'globo-dashboard.mp4', poster: previews + 'globo-dashboard.webp',
      href: root + 'online/globo/', label: ['GLOBO: React, TypeScript', 'GLOBO: React, TypeScript', 'GLOBO: React, TypeScript']
    }, {
      src: previews + 'sona-reveal.mp4', poster: previews + 'sona.webp',
      href: root + 'online/sona/', label: ['Sona: Python, scikit-learn', 'Sona: Python, scikit-learn', 'Sona: Python, scikit-learn']
    }, {
      src: previews + 'top-living-preview.mp4', poster: previews + 'top-living-preview.webp',
      href: root + 'online/top-living/', label: ['Top Living: PHP, Google Maps API', 'Top Living: PHP, Google Maps API', 'Top Living: PHP, Google Maps API']
    }, {
      src: previews + 'notecrafted-walkthrough.mp4', poster: previews + 'notecrafted-walkthrough.webp',
      href: root + 'online/notecrafted/', label: ['NoteCrafted: Java, JavaScript', 'NoteCrafted: Java, JavaScript', 'NoteCrafted: Java, JavaScript']
    }] }
  };

  var frame = card.querySelector('[data-journey-banner]');
  var caption = card.querySelector('[data-journey-caption]');
  var orgName = card.querySelector('[data-journey-org]');
  var orgLogo = card.querySelector('[data-journey-org-logo]');
  var wide = window.matchMedia('(min-width: 1100px)'); // no banner below this
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)'); // posters only
  var key = null, index = 0, turn = 0, video = null, onScreen = false, lastMarker = null;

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
      if (item.paper) { node.target = '_blank'; node.rel = 'noopener noreferrer'; }
      node.setAttribute('data-taxi-ignore', '');
    }
    caption.replaceChildren(node);
  }
  function next() {
    index = (index + 1) % media().length;
    show();
  }
  function sync() {
    var still = reducedMotion.matches || !onScreen || document.hidden;
    clearTimeout(turn);
    if (!video) {
      if (!still && key && media().length > 1) turn = setTimeout(next, 4000);
    } else if (still) video.pause();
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
    node.addEventListener('ended', function () { if (node === video) next(); });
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
    var node = !item ? createImage(stops[key].bannerLogo, 'is-logo') :
      item.src ? createVideo(item) : createImage(item.poster, item.paper ? 'is-paper' : '');
    node.setAttribute('aria-hidden', 'true');
    if (item && item.portrait) node.classList.add('is-portrait');
    if (video) video.pause();
    video = item && item.src ? node : null;
    frame.append(node);
    node.getBoundingClientRect(); // commit opacity 0 so the fade runs
    node.classList.add('is-shown');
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
  // Pointing at a certificate brings it up on the card.
  certificates.forEach(function (entry, i) {
    ['pointerenter', 'focusin'].forEach(function (type) {
      entry.addEventListener(type, function () {
        if (key !== 'credentials' || i === index) return;
        index = i;
        show();
      });
    });
  });
  wide.addEventListener('change', update);
  reducedMotion.addEventListener('change', sync);
  new IntersectionObserver(function (records) {
    onScreen = records[records.length - 1].isIntersecting;
    sync();
  }).observe(frame);
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('edge:lang', function () { Promise.resolve().then(describe); });

  // The glass leans towards the pointer, and the light on its edge turns with it.
  var pointerFine = window.matchMedia('(hover: hover) and (pointer: fine)');
  var leanFrame = 0, pointerX = 0, pointerY = 0;
  function lean() {
    leanFrame = 0;
    var box = card.getBoundingClientRect();
    var x = Math.max(-1, Math.min(1, (pointerX - box.left) / box.width * 2 - 1));
    var y = Math.max(-1, Math.min(1, (pointerY - box.top) / box.height * 2 - 1));
    card.style.setProperty('--tilt-x', (-y * 3).toFixed(2) + 'deg');
    card.style.setProperty('--tilt-y', (x * 4).toFixed(2) + 'deg');
    card.style.setProperty('--light', (x * 26 + y * 14).toFixed(1) + 'deg');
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
    card.style.removeProperty('--light');
  });
})();
