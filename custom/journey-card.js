/* The profile card under the Journey globe. Its banner, organization and text
   follow the role in view. journey.js writes the role and place, then fires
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
      poster: root + 'custom/leadership/cyphy-lab.webp', label: ['Robotics at IE', 'Robótica en IE', 'Robotik an der IE']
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
    events: { org: 'IE University', logo: logos + 'ie-university-symbol.svg', media: [{
      poster: root + 'custom/leadership/ryanair-datathon.webp', label: ['Ryanair datathon', 'Datathon de Ryanair', 'Ryanair-Datathon']
    }] },
    gdg: { org: 'Google Developer Groups', logo: logos + 'gdg-symbol.svg', media: [{
      poster: root + 'custom/contact-photo-assets/google-developers-summit.webp', label: ['Community Leads Summit', 'Community Leads Summit', 'Community Leads Summit']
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
})();
