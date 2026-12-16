/* A small, on-demand Three.js scene using NASA Earth Observatory imagery.
   City coordinates share the same equirectangular projection as the texture. */
(function () {
  'use strict';
  if (!document.body.classList.contains('experience-page')) return;
  var canvas = document.getElementById('am-globe');
  if (!canvas) return;

  // view: where the globe turns to, so that the route to the next city stays in sight.
  var entries = [
    { id: 'bogota', city: ['Bogotá', 'Bogotá', 'Bogotá'], country: ['Colombia', 'Colombia', 'Kolumbien'],
      detail: ['Alcaldía Mayor de Bogotá, Top Living Inmobiliaria and Colegio Nueva Granada', 'Alcaldía Mayor de Bogotá, Top Living Inmobiliaria y Colegio Nueva Granada', 'Alcaldía Mayor de Bogotá, Top Living Inmobiliaria und Colegio Nueva Granada'],
      when: ['', '', ''], lat: 4.652, lon: -74.055, view: [13, -50] },
    { id: 'dublin', city: ['Dublin', 'Dublín', 'Dublin'], country: ['Ireland', 'Irlanda', 'Irland'],
      detail: ['Trinity College Dublin, first year of the degree', 'Trinity College Dublin, primer año del grado', 'Trinity College Dublin, erstes Studienjahr'],
      when: ['2022 to 2023', '2022 a 2023', '2022 bis 2023'], lat: 53.3438, lon: -6.2546, view: [38, -22] },
    // Approximate old-town coordinates: https://whc.unesco.org/en/list/311/.
    // The first-year campus comes from Andrea; no transition date is inferred.
    { id: 'segovia', city: ['Segovia', 'Segovia', 'Segovia'], country: ['Spain', 'España', 'Spanien'],
      detail: ['IE University · first year', 'IE University · primer año', 'IE University · erstes Jahr'],
      when: ['', '', ''], lat: 40.94847, lon: -4.11675, view: [32, -20] },
    { id: 'madrid', city: ['Madrid', 'Madrid', 'Madrid'], country: ['Spain', 'España', 'Spanien'],
      detail: ['IE University, IEX Labs and IE AI Global Markets', 'IE University, IEX Labs e IE AI Global Markets', 'IE University, IEX Labs und IE AI Global Markets'],
      when: ['', '', ''], lat: 40.4168, lon: -3.7038, view: [32, -20] }
  ];
  var root = window.__SITE_ROOT || '';
  var textureURL = root + '/custom/journey-assets/earth-blue-marble.webp';
  var cloudsURL = root + '/custom/journey-assets/clouds.webp';
  var motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var caption = document.querySelector('#journey .am-globe-instruction');
  var active = 0, language = 0, visible = true, ready = false, frameID = 0;
  var radians = Math.PI / 180;
  var rotation = { x: entries[active].view[0] * radians, y: -entries[active].view[1] * radians };
  var target = { x: rotation.x, y: rotation.y };
  var renderer, scene, camera, world, earth, pins = [], raycaster, pointer;
  var fallbackContext, fallbackPixels, fallbackWidth, fallbackHeight, fallbackHeights;
  var usingFallback = false, graphicUnavailable = false;
  var companion = document.getElementById('journey');
  var region = document.querySelector('.am-career-journey-layout');
  var markers = Array.from(document.querySelectorAll('[data-journey-city], [data-journey-context]'));
  var cityLabel = companion.querySelector('[data-journey-current-city]');
  var detailLabel = companion.querySelector('[data-journey-current-detail]');
  var modeLabel = companion.querySelector('[data-journey-mode]');
  var currentMarker = markers[0] || null, manualScrollY = null, syncFrame = 0, contextOnly = false;
  var journeyCopy = {
    places: ['Places along the way', 'Lugares del recorrido', 'Orte meines Weges'],
    'nav-certificates': ['Certificates', 'Certificados', 'Zertifikate'],
    'ie-cities': ['Segovia → Madrid, Spain', 'Segovia → Madrid, España', 'Segovia → Madrid, Spanien'],
    'first-year': ['IE University · first year', 'IE University · primer año', 'IE University · erstes Jahr'],
    'subsequent-years': ['IE University · subsequent years', 'IE University · años posteriores', 'IE University · Folgejahre']
  };

  function textIfChanged(node, value) {
    if (node && node.textContent !== value) node.textContent = value;
  }
  function describeSelection() {
    if (!cityLabel) return;
    textIfChanged(modeLabel, (manualScrollY === null ? ['In view', 'En pantalla', 'Im Blick'] : ['Exploring', 'Explorando', 'Erkunden'])[language]);
    var entry = entries[active];
    // Campus roles span Segovia and Madrid, so they name the country only.
    textIfChanged(cityLabel, (contextOnly ? '' : entry.city[language] + ', ') +
      (contextOnly ? ['Spain', 'España', 'Spanien'][language] : entry.country[language]));
    var heading = currentMarker && currentMarker.querySelector('h3, strong, .am-career-lead');
    var campus = currentMarker && currentMarker.querySelector('[data-journey-copy]');
    var own = currentMarker && currentMarker.dataset.journeyDetail;
    textIfChanged(detailLabel, manualScrollY === null && own ? own.split('|')[language] :
      manualScrollY === null && heading ?
      heading.textContent + (campus ? ' · ' + campus.textContent : '') :
      entry.detail[language] + (entry.when[language] ? ' · ' + entry.when[language] : ''));
  }
  // Updating labels/pins must never recenter an independently rotated globe.
  function reflectSelection() {
    companion.dataset.activeCity = contextOnly ? '' : entries[active].id;
    pins.forEach(function (pin, i) {
      var selected = !contextOnly && i === active;
      pin.material.color.set(selected ? 0xf0ca94 : 0xf4f0e9);
      pin.scale.setScalar(selected ? 1.35 : 1);
    });
    describeSelection();
  }
  function beginExploration() {
    manualScrollY = window.scrollY;
    contextOnly = false;
    currentMarker = null;
    reflectSelection();
  }
  function modalOpen() {
    return document.documentElement.classList.contains('am-leadership-details-viewing') ||
      document.documentElement.classList.contains('am-leadership-viewing') ||
      document.querySelector('dialog[open]');
  }
  // journey-card.js picks the banner and organization for this entry.
  function announceMarker() {
    companion.dispatchEvent(new CustomEvent('journey:marker', { detail: currentMarker }));
  }
  function syncToEntries() {
    syncFrame = 0;
    if (!region || modalOpen()) return;
    if (manualScrollY !== null) {
      if (Math.abs(window.scrollY - manualScrollY) < 48) return;
      manualScrollY = null;
    }
    var boundary = region.getBoundingClientRect();
    if (boundary.bottom <= 112 || boundary.top >= window.innerHeight) return;
    var focusY = Math.max(140, window.innerHeight * 0.42);
    var nearest = null, distance = Infinity;
    markers.forEach(function (marker) {
      var rect = marker.getBoundingClientRect();
      if (rect.bottom <= 112 || rect.top >= window.innerHeight || !rect.height) return;
      var delta = Math.max(rect.top - focusY, focusY - rect.bottom, 0);
      if (delta < distance) { nearest = marker; distance = delta; }
    });
    if (nearest) {
      // Entries side by side take turns, left to right, as their row goes by.
      var place = nearest.getBoundingClientRect();
      var row = markers.filter(function (marker) {
        var rect = marker.getBoundingClientRect();
        return rect.height && Math.abs(rect.top - place.top) < 2;
      });
      var turn = Math.floor((focusY - place.top) / place.height * row.length);
      nearest = row[Math.max(0, Math.min(row.length - 1, turn))];
    }
    if (!nearest || nearest === currentMarker) return;
    currentMarker = nearest;
    announceMarker();
    if (nearest.dataset.journeyContext) {
      contextOnly = true;
      reflectSelection();
      invalidate();
      return;
    }
    var index = entries.findIndex(function (entry) { return entry.id === nearest.dataset.journeyCity; });
    if (index !== -1) select(index);
  }
  function scheduleSync() {
    if (!syncFrame) syncFrame = requestAnimationFrame(syncToEntries);
  }
  window.addEventListener('scroll', scheduleSync, { passive: true });
  window.addEventListener('resize', scheduleSync);
  window.addEventListener('pageshow', scheduleSync);
  if (region) new ResizeObserver(scheduleSync).observe(region);

  // Let native wheel/touch scrolling reach controls in a short sticky panel.
  // Normal-flow mobile and panels that fit keep the site's smooth scrolling.
  var companionResize = new ResizeObserver(function () {
    companion.toggleAttribute('data-lenis-prevent',
      getComputedStyle(companion).position === 'sticky' &&
      companion.scrollHeight > companion.clientHeight + 1);
  });
  companionResize.observe(companion);
  Array.from(companion.children).forEach(function (child) { companionResize.observe(child); });


  // Land keeps the colours of the NASA photo; the sea, almost black there, gets a deep blue.
  // Relief below is derived from image luminance, not an elevation measurement.
  var surfaceLuma = [0.2126, 0.7152, 0.0722];
  var sunDirection = [-0.62, 0.46, 0.64];
  var surfacePalette = { ocean: [0.008, 0.034, 0.098], shallows: [0.016, 0.105, 0.175] };
  function srgbToLinear(value) {
    return value <= 0.04045 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
  }
  function linearToSrgb(value) {
    value = Math.max(0, Math.min(1, value));
    return value <= 0.0031308 ? value * 12.92 : 1.055 * Math.pow(value, 1 / 2.4) - 0.055;
  }
  var surfaceLinearLookup = Array.from({ length: 256 }, function (_, channel) {
    return srgbToLinear(channel / 255);
  });
  function surfaceSmoothstep(low, high, value) {
    var amount = Math.max(0, Math.min(1, (value - low) / (high - low)));
    return amount * amount * (3 - 2 * amount);
  }
  var earthVertexShader = 'varying vec2 at; varying vec3 n; varying vec3 v; void main(){at=uv;vec4 p=modelViewMatrix*vec4(position,1.0);n=normalize(normalMatrix*normal);v=-p.xyz;gl_Position=projectionMatrix*p;}';
  function earthSurfaceShader() {
    function color(key) { return 'vec3(' + surfacePalette[key].map(function (value) { return value.toFixed(5); }).join(',') + ')'; }
    return `
uniform sampler2D photo, clouds; uniform vec3 sun; uniform vec2 texel;
varying vec2 at; varying vec3 n; varying vec3 v;
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
float height(vec2 uv) { return sqrt(luma(texture2D(photo, uv).rgb)); }
void main() {
  vec3 N = normalize(n), V = normalize(v);
  float facing = max(dot(N, V), 0.0), sunlight = dot(N, sun);
  float day = smoothstep(-0.16, 0.42, sunlight), light = day * (0.42 + 0.78 * max(sunlight, 0.0));
  vec3 c = texture2D(photo, at).rgb;
  float most = max(max(max(c.r, c.g), c.b), 0.0001);
  // Neutral snow and ice are land; saturated cyan shallows stay sea.
  float ice = smoothstep(0.08, 0.30, luma(c)) * smoothstep(0.25, 0.60, min(min(c.r, c.g), c.b) / most);
  float land = max(smoothstep(0.10, 0.35, (max(c.r, c.g) - c.b) / most), ice);
  float h = sqrt(luma(c)), w = height(at - vec2(texel.x, 0.0)), e = height(at + vec2(texel.x, 0.0)),
    u = height(at + vec2(0.0, texel.y)), d = height(at - vec2(0.0, texel.y));
  float relief = clamp(1.2 * (w - e + u - d) + 1.6 * (h - 0.25 * (w + e + u + d)), -0.16, 0.16);
  vec3 ground = pow(c, vec3(0.74)) * 0.98 * (1.0 + 2.2 * relief);
  // A blurred copy of the photo tells the sea how close the coast is.
  vec3 sea = mix(${color('ocean')}, ${color('shallows')}, smoothstep(0.0, 0.12, luma(texture2D(photo, at, 5.0).rgb)) * 0.7);
  vec3 halfway = normalize(sun + V);
  sea += vec3(0.50, 0.60, 0.72) * pow(max(dot(N, halfway), 0.0), 34.0) * 0.07;
  float cloud = texture2D(clouds, at).r;
  float shade = texture2D(clouds, at + vec2(-0.0035, 0.005)).r;
  vec3 color = mix(sea, ground, land) * (1.0 - 0.45 * shade) * light;
  color = mix(color, vec3(0.94, 0.96, 1.0) * light, cloud * 0.92);
  // Air: thin overhead, bright and blue towards the edge.
  float air = pow(1.0 - facing, 2.4);
  color = mix(color, vec3(0.30, 0.56, 1.0) * (0.25 + 0.85 * day), air * 0.78 * day);
  color += vec3(0.004, 0.009, 0.022) * (1.0 - day);
  gl_FragColor = vec4(color, 1.0);
  #include <encodings_fragment>
}`;
  }
  function fallbackSurface(source, index, light, output, pixel) {
    var red = surfaceLinearLookup[source[index]], green = surfaceLinearLookup[source[index + 1]];
    var blue = surfaceLinearLookup[source[index + 2]];
    var luminance = red * surfaceLuma[0] + green * surfaceLuma[1] + blue * surfaceLuma[2];
    var warm = (Math.max(red, green) - blue) / Math.max(red, green, blue, 0.0001);
    var neutral = Math.min(red, green, blue) / Math.max(red, green, blue, 0.0001);
    var ice = surfaceSmoothstep(0.08, 0.30, luminance) * surfaceSmoothstep(0.25, 0.60, neutral);
    var land = Math.max(surfaceSmoothstep(0.10, 0.35, warm), ice);
    var sample = index / 4, row = Math.floor(sample / fallbackWidth), column = sample % fallbackWidth;
    var west = fallbackHeights[row * fallbackWidth + (column - 2 + fallbackWidth) % fallbackWidth];
    var east = fallbackHeights[row * fallbackWidth + (column + 2) % fallbackWidth];
    var north = fallbackHeights[Math.max(0, row - 2) * fallbackWidth + column];
    var south = fallbackHeights[Math.min(fallbackHeight - 1, row + 2) * fallbackWidth + column];
    var height = Math.sqrt(luminance);
    var relief = Math.max(-0.16, Math.min(0.16,
      1.2 * (west - east + north - south) + 1.6 * (height - (west + east + north + south) * 0.25)));
    var photo = [red, green, blue].map(function (value) { return 1.05 * Math.pow(value, 0.66); });
    var gray = photo[0] * surfaceLuma[0] + photo[1] * surfaceLuma[1] + photo[2] * surfaceLuma[2];
    for (var channel = 0; channel < 3; channel++) {
      var ocean = surfacePalette.ocean[channel] * 1.5;
      var terrain = (gray + (photo[channel] - gray) * 1.15) * (1 + 2.2 * relief);
      output[pixel + channel] = Math.round(linearToSrgb((ocean + (terrain - ocean) * land) * light) * 255);
    }
  }

  function localize(lang) {
    language = Math.max(0, ['en', 'es', 'de'].indexOf(lang));
    document.querySelectorAll('[data-journey-copy]').forEach(function (node) {
      var text = journeyCopy[node.dataset.journeyCopy];
      if (text) node.textContent = text[language];
    });
    // Other page-local listeners translate the source heading in this event.
    // Read its final text after all of them have run.
    Promise.resolve().then(describeSelection);
    if (caption) caption.textContent = graphicUnavailable ?
      ['Locations follow the experience in view.', 'Las ubicaciones siguen la experiencia en pantalla.', 'Die Orte folgen der sichtbaren Erfahrung.'][language] :
      ['Drag or use arrow keys to rotate. Locations follow your scroll.', 'Gira con el cursor o las flechas. Las ubicaciones cambian al desplazarte.', 'Mit Ziehen oder Pfeiltasten drehen. Die Orte wechseln beim Scrollen.'][language];
    canvas.setAttribute('aria-label', [
      'Earth showing the location of the experience in view. Use arrow keys to rotate.',
      'La Tierra muestra la ubicación de la experiencia en pantalla. Usa las flechas para girar.',
      'Erde mit dem Ort der sichtbaren Erfahrung. Mit Pfeiltasten drehen.'
    ][language]);
  }
  document.addEventListener('edge:lang', function (event) { localize(event.detail); });
  localize(document.documentElement.lang);

  function select(index) {
    active = index;
    contextOnly = false;
    reflectSelection();
    target.x = entries[index].view[0] * radians;
    var longitude = -entries[index].view[1] * radians;
    target.y = rotation.y + Math.atan2(Math.sin(longitude - rotation.y), Math.cos(longitude - rotation.y));
    if (motion.matches || fallbackContext) {
      rotation.x = target.x;
      rotation.y = target.y;
    }
    invalidate();
  }

  // Rest between interactions: no perpetual render loop when the view settles.
  function invalidate() {
    if (!ready || !visible || document.hidden || frameID) return;
    frameID = requestAnimationFrame(render);
  }
  function render() {
    frameID = 0;
    if (!ready || !visible || document.hidden) return;
    var difference = Math.abs(target.x - rotation.x) + Math.abs(target.y - rotation.y);
    var amount = motion.matches || usingFallback ? 1 : 0.085;
    rotation.x += (target.x - rotation.x) * amount;
    rotation.y += (target.y - rotation.y) * amount;
    if (difference < 0.001) { rotation.x = target.x; rotation.y = target.y; }
    if (fallbackContext) drawFallback();
    else {
      world.rotation.set(rotation.x, rotation.y, 0, 'XYZ');
      renderer.render(scene, camera);
    }
    if (amount < 1 && difference > 0.001) invalidate();
  }

  function point(lat, lon, radius) {
    var latitude = lat * radians, longitude = lon * radians;
    return new THREE.Vector3(
      Math.cos(latitude) * Math.sin(longitude), Math.sin(latitude),
      Math.cos(latitude) * Math.cos(longitude)
    ).multiplyScalar(radius || 1);
  }

  function initialize() {
    if (!window.THREE) { fallback(); return; }
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.outputEncoding = THREE.sRGBEncoding;
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
      camera.position.z = 3.75;
      world = new THREE.Group();
      scene.add(world);
      // Rotate the standard SphereGeometry UV seam to match geographic lon/lat.
      var geometry = new THREE.SphereGeometry(1, 80, 48);
      geometry.rotateY(-Math.PI / 2);
      var sun = new THREE.Vector3().fromArray(sunDirection).normalize();
      earth = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
        uniforms: { photo: { value: null }, clouds: { value: null }, sun: { value: sun }, texel: { value: new THREE.Vector2(2 / 2048, 2 / 1024) } },
        vertexShader: earthVertexShader, fragmentShader: earthSurfaceShader()
      }));
      earth.visible = false;
      world.add(earth);
      // The glow of the air just outside the edge, strongest on the sunlit side.
      var edge = 1 / Math.sqrt(1 - 1 / (camera.position.z * camera.position.z));
      var halo = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.ShaderMaterial({
        transparent: true, depthWrite: false,
        uniforms: { sun: { value: sun }, edge: { value: edge } },
        vertexShader: 'varying vec2 p; void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
        fragmentShader: 'uniform vec3 sun; uniform float edge; varying vec2 p; void main(){float r=length(p);float side=smoothstep(-0.75,0.8,dot(p/r,normalize(sun.xy)));float a=exp(-max(r-edge,0.0)*26.0)*mix(0.10,0.85,side)*smoothstep(1.14,1.08,r);gl_FragColor=vec4(mix(vec3(0.30,0.55,1.0),vec3(0.72,0.87,1.0),a),a);}'
      }));
      scene.add(halo);
      entries.forEach(function (entry, index) {
        var pin = new THREE.Mesh(new THREE.SphereGeometry(0.009, 16, 12),
          new THREE.MeshBasicMaterial({ color: 0xf4f0e9 }));
        pin.position.copy(point(entry.lat, entry.lon, 1.013));
        pin.userData.index = index;
        world.add(pin);
        pins.push(pin);
        var ring = new THREE.Mesh(new THREE.RingGeometry(0.018, 0.021, 40),
          new THREE.MeshBasicMaterial({ color: 0xf0ca94, transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
        ring.position.copy(point(entry.lat, entry.lon, 1.009));
        ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), ring.position.clone().normalize());
        world.add(ring);
      });
      var route = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false,
        vertexShader: 'varying float facing; void main(){vec4 p=modelViewMatrix*vec4(position,1.0);facing=dot(normalize(normalMatrix*normalize(position)),normalize(-p.xyz));gl_Position=projectionMatrix*p;}',
        fragmentShader: 'varying float facing; void main(){gl_FragColor=vec4(1.0,0.80,0.32,smoothstep(-0.02,0.20,facing));}'
      });
      for (var i = 0; i < entries.length - 1; i++) {
        var from = point(entries[i].lat, entries[i].lon), to = point(entries[i + 1].lat, entries[i + 1].lon);
        var angle = from.angleTo(to), path = [];
        for (var step = 0; step <= 80; step++) {
          var t = step / 80;
          var position = from.clone().multiplyScalar(Math.sin((1 - t) * angle))
            .add(to.clone().multiplyScalar(Math.sin(t * angle))).divideScalar(Math.sin(angle));
          path.push(position.multiplyScalar(1.004 + 0.12 * angle * Math.sin(t * Math.PI)));
        }
        world.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path), 96, 0.0062, 6), route));
      }
      raycaster = new THREE.Raycaster();
      pointer = new THREE.Vector2();
      new THREE.TextureLoader().load(textureURL, function (texture) {
        if (usingFallback) { texture.dispose(); return; }
        texture.encoding = THREE.sRGBEncoding;
        texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
        earth.material.uniforms.photo.value = texture;
        earth.material.uniforms.texel.value.set(2 / texture.image.width, 2 / texture.image.height);
        earth.visible = true;
        ready = true;
        canvas.dataset.renderer = 'webgl';
        resize();
        reflectSelection();
      }, undefined, fallback);
      new THREE.TextureLoader().load(cloudsURL, function (texture) {
        texture.wrapS = THREE.RepeatWrapping;
        earth.material.uniforms.clouds.value = texture;
        invalidate();
      });
      canvas.addEventListener('webglcontextlost', function (event) {
        event.preventDefault();
        fallback();
      }, { once: true });
    } catch (error) { fallback(); }
  }

  function resize() {
    if (renderer && !fallbackContext) {
      var size = Math.max(1, Math.round(canvas.getBoundingClientRect().width));
      renderer.setSize(size, size, false);
    }
    invalidate();
  }
  new ResizeObserver(resize).observe(canvas.parentNode);
  new IntersectionObserver(function (records) {
    visible = records[0].isIntersecting;
    if (visible) invalidate();
  }, { rootMargin: '100px' }).observe(canvas.parentNode);
  document.addEventListener('visibilitychange', invalidate);
  motion.addEventListener('change', function () {
    // Settle the current interaction, retaining its city or neutral context.
    if (motion.matches) { rotation.x = target.x; rotation.y = target.y; }
    invalidate();
  });

  function bindControls() {
    var drag = null;
    canvas.tabIndex = 0;
    canvas.addEventListener('keydown', function (event) {
      var keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
      if (keys.indexOf(event.key) < 0) return;
      event.preventDefault();
      beginExploration();
      target.y += (event.key === 'ArrowRight' ? 0.18 : event.key === 'ArrowLeft' ? -0.18 : 0);
      target.x += (event.key === 'ArrowDown' ? 0.12 : event.key === 'ArrowUp' ? -0.12 : 0);
      target.x = Math.max(-1.3, Math.min(1.3, target.x));
      invalidate();
    });
    canvas.addEventListener('pointerdown', function (event) {
      if (event.button !== 0) return;
      beginExploration();
      drag = { x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY, moved: false };
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', function (event) {
      if (!drag) return;
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 5) drag.moved = true;
      if (!drag.moved) return;
      target.y += (event.clientX - drag.lastX) * 0.006;
      target.x += (event.clientY - drag.lastY) * 0.006;
      target.x = Math.max(-1.3, Math.min(1.3, target.x));
      drag.lastX = event.clientX; drag.lastY = event.clientY;
      invalidate();
    });
    canvas.addEventListener('pointerup', function (event) {
      if (drag && !drag.moved && raycaster && ready && !fallbackContext) {
        var bounds = canvas.getBoundingClientRect();
        pointer.set((event.clientX - bounds.left) / bounds.width * 2 - 1,
          1 - (event.clientY - bounds.top) / bounds.height * 2);
        raycaster.setFromCamera(pointer, camera);
        // Include the solid Earth so pins on its far side cannot be selected.
        var hits = raycaster.intersectObjects([earth].concat(pins));
        if (hits[0] && hits[0].object.userData.index !== undefined) select(hits[0].object.userData.index);
      }
      drag = null;
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointercancel', function () { drag = null; });
    canvas.addEventListener('lostpointercapture', function () { drag = null; });
  }

  // The same satellite map rendered as a still sphere if WebGL is unavailable.
  // Keyboard rotation and scroll-linked locations work without a GPU context.
  function fallback() {
    if (usingFallback) return;
    usingFallback = true;
    ready = false;
    if (frameID) cancelAnimationFrame(frameID);
    frameID = 0;
    if (renderer) renderer.dispose();
    var replacement = canvas.cloneNode(false);
    canvas.replaceWith(replacement);
    canvas = replacement;
    canvas.width = canvas.height = 420;
    try { fallbackContext = canvas.getContext('2d'); }
    catch (error) { showCityOnly(); return; }
    if (!fallbackContext) { showCityOnly(); return; }
    canvas.dataset.renderer = 'canvas';
    bindControls();
    localize(['en', 'es', 'de'][language]);
    var image = new Image();
    image.onload = function () {
      try {
        var buffer = document.createElement('canvas');
        fallbackWidth = buffer.width = image.width;
        fallbackHeight = buffer.height = image.height;
        var context = buffer.getContext('2d', { willReadFrequently: true });
        if (!context) { showCityOnly(); return; }
        context.drawImage(image, 0, 0);
        fallbackPixels = context.getImageData(0, 0, image.width, image.height).data;
        // Cache the source field once; interaction frames only read four values.
        fallbackHeights = new Float32Array(image.width * image.height);
        for (var i = 0; i < fallbackHeights.length; i++) {
          var pixel = i * 4;
          fallbackHeights[i] = Math.sqrt(surfaceLinearLookup[fallbackPixels[pixel]] * surfaceLuma[0] +
            surfaceLinearLookup[fallbackPixels[pixel + 1]] * surfaceLuma[1] +
            surfaceLinearLookup[fallbackPixels[pixel + 2]] * surfaceLuma[2]);
        }
        ready = true;
        reflectSelection();
        invalidate();
      } catch (error) { showCityOnly(); }
    };
    image.onerror = showCityOnly;
    image.src = textureURL;
  }
  function showCityOnly() {
    ready = false;
    graphicUnavailable = true;
    canvas.hidden = true;
    canvas.dataset.renderer = 'unavailable';
    localize(['en', 'es', 'de'][language]);
  }
  function drawFallback() {
    var size = canvas.width, radius = size * 0.45, half = size / 2;
    var output = fallbackContext.createImageData(size, size);
    var cx = Math.cos(rotation.x), sx = Math.sin(rotation.x);
    var cy = Math.cos(rotation.y), sy = Math.sin(rotation.y);
    for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) {
      var nx = (x - half) / radius, ny = (half - y) / radius;
      var distance = nx * nx + ny * ny;
      if (distance > 1) continue;
      var nz = Math.sqrt(1 - distance);
      var ly = ny * cx + nz * sx, lz = -ny * sx + nz * cx;
      var lx = nx * cy - lz * sy; lz = nx * sy + lz * cy;
      var u = (Math.atan2(lx, lz) / (2 * Math.PI) + 0.5) % 1;
      var v = 0.5 - Math.asin(Math.max(-1, Math.min(1, ly))) / Math.PI;
      var source = (Math.min(fallbackHeight - 1, Math.floor(v * fallbackHeight)) * fallbackWidth + Math.floor(u * fallbackWidth)) * 4;
      var pixel = (y * size + x) * 4;
      var sunlight = sunDirection[0] * nx + sunDirection[1] * ny + sunDirection[2] * nz;
      var light = surfaceSmoothstep(-0.16, 0.42, sunlight) * (0.42 + 0.78 * Math.max(0, sunlight)) + 0.03;
      fallbackSurface(fallbackPixels, source, light, output.data, pixel);
      output.data[pixel + 3] = 255;
    }
    fallbackContext.putImageData(output, 0, 0);
    entries.forEach(function (entry, index) {
      var latitude = entry.lat * radians, longitude = entry.lon * radians + rotation.y;
      var x = Math.cos(latitude) * Math.sin(longitude), y = Math.sin(latitude), z = Math.cos(latitude) * Math.cos(longitude);
      var projectedY = y * cx - z * sx, depth = y * sx + z * cx;
      if (depth < 0.03) return;
      fallbackContext.beginPath();
      fallbackContext.arc(half + x * radius, half - projectedY * radius, index === active && !contextOnly ? 4 : 2.5, 0, Math.PI * 2);
      fallbackContext.fillStyle = index === active && !contextOnly ? '#f0ca94' : '#f4f0e9';
      fallbackContext.fill();
    });
  }

  announceMarker();
  select(active);
  bindControls();
  initialize();
  scheduleSync();
})();
