/* Experience globe: canvas orthographic Earth with milestone pins and a
   timeline list. Land outlines come from Natural Earth 110m, pre-decoded into
   custom/land-rings.json. Edit ENTRIES to change the journey. */

/* Draw only while the canvas is on screen and the tab is visible. */
function amDrawWhileVisible(canvas, draw) {
  var visible = !('IntersectionObserver' in window), queued = false;
  function step(ts) {
    queued = false;
    if (!visible || document.hidden) return;
    if (draw(ts) !== false) queue();
  }
  function queue() {
    if (!queued && visible && !document.hidden) { queued = true; requestAnimationFrame(step); }
  }
  if (!visible) {
    new IntersectionObserver(function (entries) {
      visible = entries[entries.length - 1].isIntersecting;
      queue();
    }, { rootMargin: '150px' }).observe(canvas);
  }
  document.addEventListener('visibilitychange', queue);
  queue();
}

/* the coastline data was fetched as './custom/land-rings.json', which only
   resolves from the site root. this section now also runs on /off-track/, where
   that path looks for the file inside the subfolder and the globe comes up
   empty, so it is resolved against the root the pages already publish. */
var AM_LAND_RINGS = (window.__SITE_ROOT || '') + '/custom/land-rings.json';

(function () {
  // The experience page uses the satellite-textured WebGL scene in journey.js.
  if (document.body.classList.contains('experience-page')) return;
  /* the pins are cities, not qualifications.

     they used to repeat one degree each, which now reads as a duplicate of the
     education section directly below the globe. a place with everything that
     happened there says something the list underneath does not. */
  var ENTRIES = [
    { head: 'Bogota, Colombia',
      detail: 'Colegio Nueva Granada, and the digital presence for Top Living Inmobiliaria',
      when: '2010 to 2024', lat: 4.652, lon: -74.055 },
    { head: 'Dublin, Ireland',
      detail: 'Trinity College Dublin, first year of the degree',
      when: '2022 to 2023', lat: 53.3438, lon: -6.2546 },
    { head: 'Madrid, Spain',
      detail: 'IE University, IEX Labs research and AI Global Markets',
      when: '2023 to present', lat: 40.4168, lon: -3.7038 }
  ];

  var canvas = document.getElementById('am-globe');
  var list = document.getElementById('am-exp-timeline');
  if (!canvas || !list) return;
  var ctx = canvas.getContext('2d');
  var RINGS = null;
  var rotLon = 20, rotLat = -18, targetLon = null, targetLat = null;
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var auto = !reducedMotion, dragging = false, lastX = 0, lastY = 0, active = -1;

  fetch(AM_LAND_RINGS).then(function (r) { return r.json(); })
    .then(function (d) { RINGS = d; });

  function proj(lat, lon, lift) {
    var la = lat * Math.PI / 180, lo = (lon + rotLon) * Math.PI / 180;
    var x = Math.cos(la) * Math.sin(lo);
    var y = Math.sin(la);
    var z = Math.cos(la) * Math.cos(lo);
    var t = rotLat * Math.PI / 180;
    var y2 = y * Math.cos(t) - z * Math.sin(t);
    var z2 = y * Math.sin(t) + z * Math.cos(t);
    var R = canvas.width * 0.42 * (1 + (lift || 0));
    return { x: canvas.width / 2 + R * x, y: canvas.height / 2 - R * y2, vis: z2 > 0.02 };
  }

  function drawArc(a, b) {
    var pa = { lat: a.lat, lon: a.lon }, pb = { lat: b.lat, lon: b.lon };
    ctx.beginPath();
    var started = false;
    for (var i = 0; i <= 40; i++) {
      var t = i / 40;
      var lat = pa.lat + (pb.lat - pa.lat) * t;
      var lon = pa.lon + (pb.lon - pa.lon) * t;
      var p = proj(lat, lon, 0.09 * Math.sin(t * Math.PI));
      if (p.vis) {
        if (!started) { ctx.moveTo(p.x, p.y); started = true; }
        else ctx.lineTo(p.x, p.y);
      } else started = false;
    }
    ctx.strokeStyle = '#d6a0ff';
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }

  function frame(ts) {
    if (auto && !dragging && targetLon === null) rotLon += 0.06;
    if (targetLon !== null) {
      rotLon += (targetLon - rotLon) * 0.08;
      rotLat += (targetLat - rotLat) * 0.08;
      if (Math.abs(targetLon - rotLon) < 0.2) { targetLon = null; targetLat = null; }
    }
    var w = canvas.width, h = canvas.height, R = w * 0.42;
    ctx.clearRect(0, 0, w, h);
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, R, 0, Math.PI * 2);
    var ocean = ctx.createRadialGradient(w * 0.32, h * 0.28, 0, w / 2, h / 2, R);
    ocean.addColorStop(0, '#66517f');
    ocean.addColorStop(0.65, '#352b4b');
    ocean.addColorStop(1, '#1a182b');
    ctx.fillStyle = ocean;
    ctx.fill();
    ctx.strokeStyle = 'rgba(245,240,232,0.85)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    if (RINGS) {
      ctx.beginPath();
      for (var r = 0; r < RINGS.length; r++) {
        var ring = RINGS[r], started = false;
        for (var i = 0; i < ring.length; i++) {
          var p = proj(ring[i][1], ring[i][0], 0);
          if (p.vis) {
            if (!started) { ctx.moveTo(p.x, p.y); started = true; }
            else ctx.lineTo(p.x, p.y);
          } else started = false;
        }
      }
      ctx.strokeStyle = 'rgba(250,246,240,0.95)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    drawArc(ENTRIES[0], ENTRIES[1]);
    drawArc(ENTRIES[1], ENTRIES[2]);
    var pulse = reducedMotion ? 1 : 1 + 0.18 * Math.sin(ts / 600);
    for (var e = 0; e < ENTRIES.length; e++) {
      var p2 = proj(ENTRIES[e].lat, ENTRIES[e].lon, 0);
      if (!p2.vis) continue;
      ctx.beginPath();
      ctx.arc(p2.x, p2.y, (e === active ? 7 : 4.5) * pulse, 0, Math.PI * 2);
      ctx.fillStyle = e === active ? '#e0aeff' : '#f5f0e8';
      ctx.fill();
      if (e === active) {
        ctx.beginPath();
        ctx.arc(p2.x, p2.y, 15, 0, Math.PI * 2);
        ctx.strokeStyle = '#e0aeff99';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
  }
  amDrawWhileVisible(canvas, frame);

  function goTo(i) {
    active = i;
    targetLon = -ENTRIES[i].lon;
    targetLat = ENTRIES[i].lat;
    auto = false;
    var items = list.querySelectorAll('li');
    for (var k = 0; k < items.length; k++) {
      items[k].classList.toggle('is-active', k === i);
      items[k].querySelector('button').setAttribute('aria-pressed', String(k === i));
    }
    if (reducedMotion) { rotLon = targetLon; rotLat = targetLat; targetLon = targetLat = null; }
  }

  canvas.addEventListener('pointerdown', function (ev) {
    dragging = true; auto = false; lastX = ev.clientX; lastY = ev.clientY;
    canvas.setPointerCapture(ev.pointerId);
    var rect = canvas.getBoundingClientRect();
    var sx = (ev.clientX - rect.left) * (canvas.width / rect.width);
    var sy = (ev.clientY - rect.top) * (canvas.height / rect.height);
    for (var e = 0; e < ENTRIES.length; e++) {
      var p = proj(ENTRIES[e].lat, ENTRIES[e].lon, 0);
      if (p.vis && (p.x - sx) * (p.x - sx) + (p.y - sy) * (p.y - sy) < 400) { goTo(e); break; }
    }
  });
  canvas.addEventListener('pointermove', function (ev) {
    if (!dragging) return;
    rotLon += (ev.clientX - lastX) * 0.4;
    rotLat -= (ev.clientY - lastY) * 0.3;
    rotLat = Math.max(-70, Math.min(70, rotLat));
    lastX = ev.clientX; lastY = ev.clientY;
    targetLon = null; targetLat = null;
  });
  canvas.addEventListener('pointerup', function () { dragging = false; });
  canvas.addEventListener('pointercancel', function () { dragging = false; });

  for (var i = 0; i < ENTRIES.length; i++) {
    (function (i) {
      var en = ENTRIES[i];
      var li = document.createElement('li');
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'am-journey-button';
      button.setAttribute('aria-pressed', 'false');
      button.innerHTML = '<span class="am-exp-line1 text-body-reg-mona">' + en.head.toUpperCase() + '</span>' +
        '<span class="am-exp-line2 text-body-reg-mona">' + en.detail + '</span>' +
        '<span class="am-exp-line3 text-body-reg-mona">' + en.when + '</span>';
      button.addEventListener('click', function () { goTo(i); });
      li.appendChild(button);
      list.appendChild(li);
    })(i);
  }

  // Start at the current city so the map and highlighted stop agree.
  goTo(ENTRIES.length - 1);
  rotLon = -ENTRIES[ENTRIES.length - 1].lon;
  rotLat = ENTRIES[ENTRIES.length - 1].lat;
  targetLon = targetLat = null;
})();


/* Orbiting Earth before the footer: photoreal when three.js loads,
   line-art fallback otherwise. */
(function () {
  var c = document.getElementById('am-earth');
  if (!c) return;

  function vector() {
    var x = c.getContext('2d');
    var rot = 0, R2 = null;
    fetch(AM_LAND_RINGS).then(function (r) { return r.json(); })
      .then(function (d) { R2 = d; });
    function pr(lat, lon, cx, cy, R) {
      var la = lat * Math.PI / 180, lo = (lon + rot) * Math.PI / 180;
      var px = Math.cos(la) * Math.sin(lo), py = Math.sin(la), pz = Math.cos(la) * Math.cos(lo);
      var t = -0.38;
      var y2 = py * Math.cos(t) - pz * Math.sin(t), z2 = py * Math.sin(t) + pz * Math.cos(t);
      return { x: cx + R * px, y: cy - R * y2, vis: z2 > 0.02 };
    }
    amDrawWhileVisible(c, function () {
      rot += 0.03;
      var w = c.width, h = c.height, cx = w / 2, cy = h * 1.22, R = w * 0.37;
      x.clearRect(0, 0, w, h);
      x.fillStyle = '#2858c8';
      x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.fill();
      if (R2) {
        x.beginPath();
        for (var r = 0; r < R2.length; r++) {
          var ring = R2[r], st = false;
          for (var i = 0; i < ring.length; i++) {
            var p = pr(ring[i][1], ring[i][0], cx, cy, R);
            if (p.vis) { if (!st) { x.moveTo(p.x, p.y); st = true; } else x.lineTo(p.x, p.y); }
            else st = false;
          }
        }
        x.strokeStyle = 'rgba(179,218,255,0.94)'; x.lineWidth = 0.9; x.stroke();
      }
    });
  }

  // three.js and the Earth texture load only as this section approaches.
  function photoreal() {
  if (!window.THREE) return vector();
  try {
    var renderer = new THREE.WebGLRenderer({ canvas: c, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    var scene = new THREE.Scene();
    var cam = new THREE.PerspectiveCamera(38, 2.5, 0.1, 100);
    var failed = false;
    var tex = new THREE.TextureLoader().load((window.__SITE_ROOT || '') + '/custom/vendor/earth-atmos.webp',
      undefined, undefined, function () { failed = true; });
    if (tex.colorSpace !== undefined && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    var globe = new THREE.Mesh(new THREE.SphereGeometry(1.55, 96, 96),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 1, metalness: 0 }));
    globe.position.y = -0.85;
    globe.rotation.z = 0.1;
    scene.add(globe);
    scene.add(new THREE.AmbientLight(0x9a9ac0, 1.05));
    var sun = new THREE.DirectionalLight(0xffffff, 3.2);
    sun.position.set(-2.5, 2, 2.5);
    scene.add(sun);
    var glow = new THREE.Mesh(new THREE.SphereGeometry(1.63, 64, 64),
      new THREE.MeshBasicMaterial({ color: 0x3369e8, transparent: true, opacity: 0.16,
        side: THREE.BackSide, blending: THREE.AdditiveBlending }));
    glow.position.y = -0.85;
    scene.add(glow);
    cam.position.set(0, 0.32, 2.7);
    function size() {
      var w = c.clientWidth || (c.parentElement && c.parentElement.clientWidth) || 1200;
      var h2 = Math.max(1, Math.round(w * 0.52));
      renderer.setSize(w, h2, false);
      cam.aspect = w / h2;
      cam.updateProjectionMatrix();
    }
    size();
    window.addEventListener('resize', size);
    amDrawWhileVisible(c, function () {
      if (failed) return false;
      globe.rotation.y += 0.0011;
      renderer.render(scene, cam);
    });
  } catch (e) { vector(); }
  }

  var requested = false;
  function load() {
    if (requested) return;
    requested = true;
    if (window.THREE) { photoreal(); return; }
    var script = document.createElement('script');
    script.src = (window.__SITE_ROOT || '') + '/custom/vendor/three.min.js?v=20260911k';
    script.onload = photoreal;
    script.onerror = vector;
    document.head.appendChild(script);
  }
  if (!('IntersectionObserver' in window)) { load(); return; }
  var near = new IntersectionObserver(function (entries) {
    if (entries.some(function (entry) { return entry.isIntersecting; })) { near.disconnect(); load(); }
  }, { rootMargin: '1000px' });
  near.observe(c);
})();

/* Keep section links native: the template's smooth-scroll handler discards
   scroll-margin-top and would place headings behind the fixed navigation. */
if (document.body.classList.contains('experience-page')) {
  document.addEventListener('click', function (event) {
    if (event.target.closest('.am-section-nav a')) event.stopImmediatePropagation();
  }, true);
}

/* Keep one set of links and move it back to its original mobile position. */
(function () {
  var page = document.querySelector('.am-career-page');
  var rail = page && page.querySelector('.am-career-nav-rail');
  var nav = page && page.querySelector('.am-section-nav');
  if (!rail || !nav) return;
  var origin = document.createComment('mobile Experience navigation');
  nav.before(origin);
  var wide = window.matchMedia('(min-width: 1100px)');
  var entries = Array.from(nav.querySelectorAll('a[href^="#"]'), function (link) {
    return { link: link, section: document.getElementById(link.hash.slice(1)) };
  }).filter(function (entry) { return entry.section; });
  var frame = 0;
  function update() {
    frame = 0;
    var current = entries[0];
    entries.forEach(function (entry) {
      if (entry.section.getBoundingClientRect().top <= 135) current = entry;
    });
    entries.forEach(function (entry) {
      if (entry === current) entry.link.setAttribute('aria-current', 'location');
      else entry.link.removeAttribute('aria-current');
    });
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(update); }
  function place() {
    if (wide.matches) {
      if (nav.parentNode !== rail) rail.append(nav);
      page.setAttribute('data-sidebar', '');
    } else {
      if (nav.parentNode === rail) origin.after(nav);
      page.removeAttribute('data-sidebar');
    }
    schedule();
  }
  if (wide.addEventListener) wide.addEventListener('change', place);
  else wide.addListener(place);
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('hashchange', schedule);
  place();
})();
