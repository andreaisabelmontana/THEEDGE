/* Skills on Experience. Every skill lights up with the projects that use it, and
   the glass card beside the page plays that project (a small picture on phones).
   The projects take turns until someone points at a skill. */
(function () {
  'use strict';
  var board = document.querySelector('[data-skills]');
  if (!board) return;

  var root = (window.__SITE_ROOT || '') + '/';
  var previews = 'custom/project-previews/', loops = 'custom/project-screens/';
  function project(name, href, uses, poster, clip, en, es, de) {
    return {
      name: name, uses: uses.split(' '), text: [en, es, de],
      href: /^https/.test(href) ? href : root + href, poster: root + poster, src: clip && root + clip
    };
  }
  // Only skills that the project's own code or screens prove.
  var projects = [
    project('GLOBO', 'online/globo/', 'react typescript prototyping design', previews + 'globo-dashboard.webp', previews + 'globo-dashboard.mp4',
      'A dashboard prototype for Bogotá’s international cooperation, with made-up data.',
      'Un prototipo de tablero para la cooperación internacional de Bogotá, con datos ficticios.',
      'Ein Dashboard-Prototyp für Bogotás internationale Zusammenarbeit, mit erfundenen Daten.'),
    project('Sona', 'online/sona/', 'python sklearn pandas numpy matplotlib', previews + 'sona-app.webp', previews + 'sona-app.mp4',
      'Predicts the mood of a song from its Spotify audio features.',
      'Predice el ánimo de una canción a partir de sus características de audio en Spotify.',
      'Sagt die Stimmung eines Songs aus seinen Spotify-Audiomerkmalen voraus.'),
    project('NoteCrafted', 'online/notecrafted/', 'java javascript rest design', previews + 'notecrafted-walkthrough.webp', previews + 'notecrafted-walkthrough.mp4',
      'A study notebook for Android tablets that answers your handwriting.',
      'Un cuaderno de estudio para tabletas Android que responde a tu letra.',
      'Ein Lernnotizbuch für Android-Tablets, das auf deine Handschrift antwortet.'),
    project('Crash Risk Engine', 'online/crash-risk/', 'cpp python numpy pandas', previews + 'crash-risk-days.webp', previews + 'crash-risk-days.mp4',
      'Estimates how often most US industries crash on the same day.',
      'Calcula cada cuánto se desploma el mismo día la mayoría de los sectores de EE. UU.',
      'Schätzt, wie oft die meisten US-Branchen am selben Tag abstürzen.'),
    project('Top Living', 'online/top-living/', 'php javascript rest maps design', previews + 'top-living-preview.webp', previews + 'top-living-preview.mp4',
      'Website of a Bogotá real estate agency, with search on a map.',
      'Sitio web de una inmobiliaria de Bogotá, con búsqueda en un mapa.',
      'Website einer Immobilienagentur in Bogotá, mit Suche auf der Karte.'),
    project('Ladybug Girl', 'online/ladybug-girl/', 'threejs webgl blender javascript', previews + 'ladybug-girl.webp', previews + 'ladybug-girl.mp4',
      'A small 3D world you explore as a ladybug girl.',
      'Un pequeño mundo 3D para explorar como una niña mariquita.',
      'Eine kleine 3D-Welt, die man als Marienkäfermädchen erkundet.'),
    project('Robopreneur', 'online/robopreneur/', 'solidity python javascript', previews + 'robopreneur-preview.webp', previews + 'robopreneur-preview.mp4',
      'Smart contracts and a simulation of a robot that earns its own electricity.',
      'Contratos inteligentes y la simulación de un robot que gana su propia electricidad.',
      'Smart Contracts und die Simulation eines Roboters, der seinen Strom selbst verdient.'),
    project('Arcade', 'online/arcade/', 'javascript c', loops + 'arcade-connect4-loop.webp', loops + 'arcade-connect4-loop.mp4',
      'Six classic games that show how the computer thinks.',
      'Seis juegos clásicos que muestran cómo piensa el computador.',
      'Sechs Spieleklassiker, die zeigen, wie der Computer denkt.'),
    project('Arte de la Montaña', 'https://andreaisabelmontana.github.io/art-gallery-case-study/', 'sql', previews + 'art-gallery-sql.webp', '',
      'A catalogue of my artwork, with SQL queries you can open.',
      'Un catálogo de mis obras, con consultas SQL que puedes abrir.',
      'Ein Katalog meiner Kunstwerke, mit SQL-Abfragen zum Öffnen.'),
    project('Alma de María', 'online/alma-de-maria/', 'javascript docker design', previews + 'alma-hand-preview.webp', previews + 'alma-hand-preview.mp4',
      'Online store for my family’s handmade jewelry brand in Colombia.',
      'Tienda en línea de la marca de joyería artesanal de mi familia en Colombia.',
      'Onlineshop für die handgefertigte Schmuckmarke meiner Familie in Kolumbien.'),
    project('DJESTHESIA', 'online/djesthesia/', 'optitrack', previews + 'djesthesia-preview.webp', previews + 'djesthesia-preview.mp4',
      'DJs shape music and projected visuals with their hands.',
      'Los DJ moldean con las manos la música y las imágenes proyectadas.',
      'DJs formen Musik und projizierte Bilder mit den Händen.'),
    // The rest appear only when someone points at one of their skills.
    project('3D Anatomy', 'online/3d-anatomy/', 'react typescript', previews + '3d-anatomy-preview.webp', previews + '3d-anatomy-preview.mp4',
      'Explore 2,234 parts of the human body.',
      'Explora 2.234 partes del cuerpo humano.',
      '2.234 Teile des menschlichen Körpers erkunden.'),
    project('Portfolio Denoising', 'online/portfolio-denoising/', 'python numpy pandas matplotlib', previews + 'portfolio-denoising-days.webp', previews + 'portfolio-denoising-days.mp4',
      'Noise cancelling for investments.',
      'Cancelación de ruido para inversiones.',
      'Rauschunterdrückung für Geldanlagen.'),
    project('Polar Club', 'online/polar-club/', 'threejs webgl javascript prototyping', previews + 'polar-club.webp', '',
      'A sign-in page that leads to an iceberg you share with other visitors.',
      'Una página de acceso que lleva a un iceberg compartido con otros visitantes.',
      'Eine Anmeldeseite, die zu einem Eisberg führt, den man mit anderen teilt.'),
    project('ER Flow', 'online/er-flow/', 'javascript python pandas', previews + 'er-flow-demo.webp', previews + 'er-flow-demo.mp4',
      'The same nurses at better hours: 7 minutes of waiting instead of 33, in a simulation.',
      'El mismo personal en mejores horarios: 7 minutos de espera en vez de 33, en una simulación.',
      'Gleich viele Pflegekräfte zu besseren Zeiten: 7 statt 33 Minuten Wartezeit, in einer Simulation.'),
    project('Weak Link', 'online/weak-link/', 'javascript', previews + 'weak-link-demo.webp', previews + 'weak-link-demo.mp4',
      'Finds the pipe a town can least afford to lose.',
      'Encuentra el tubo que un pueblo menos puede perder.',
      'Findet das Rohr, auf das eine Stadt am wenigsten verzichten kann.')
  ];
  var turns = projects.slice(0, 11);
  // What the project did with one particular skill, where that says more.
  projects[7].with = { c: project('Arcade', 'online/arcade/', 'c', loops + 'arcade-battleship-loop.webp', loops + 'arcade-battleship-loop.mp4',
    'The Battleship engine, written in C first.',
    'El motor de Batalla Naval, escrito primero en C.',
    'Die Engine von Schiffe versenken, zuerst in C geschrieben.') };

  var companion = document.getElementById('journey');
  var now = board.querySelector('[data-skills-now]');
  var shot = now.querySelector('[data-skills-shot]');
  var link = now.querySelector('a');
  var line = now.querySelector('[data-skills-line]');
  var words = Array.from(board.querySelectorAll('[data-skill]'));
  var wide = window.matchMedia('(min-width: 1100px)'); // the glass card shows the project
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var current = null, picked = null, timer = 0, intent = 0, onScreen = false, resting = false;

  function language() { return Math.max(0, ['en', 'es', 'de'].indexOf(document.documentElement.lang)); }
  function using(skill) { return projects.filter(function (item) { return item.uses.indexOf(skill) > -1; }); }
  function describe() {
    link.firstChild.textContent = shown().name;
    link.href = shown().href;
    line.textContent = shown().text[language()];
  }
  function shown() { return picked && current.with && current.with[picked] || current; }

  function show(item) {
    current = item;
    var lit = 0;
    words.forEach(function (word) {
      var on = item.uses.indexOf(word.dataset.skill) > -1;
      if (on) word.style.setProperty('--n', lit++);
      word.classList.toggle('is-lit', on);
    });
    describe();
    var view = shown();
    if (wide.matches) {
      companion.dispatchEvent(new CustomEvent('journey:show', { detail: {
        src: view.src, poster: view.poster, href: view.href, label: [view.name, view.name, view.name],
        loop: /-loop\./.test(view.poster)
      } }));
      return;
    }
    // Phones get the still picture, and the clip once someone asks for it.
    var still = document.createElement('img');
    still.alt = '';
    still.src = view.poster;
    shot.replaceChildren(still);
    if (!picked || !view.src || reducedMotion.matches) return;
    var clip = document.createElement('video');
    clip.muted = clip.loop = clip.playsInline = true;
    clip.src = view.src;
    clip.poster = view.poster;
    clip.tabIndex = -1;
    clip.addEventListener('playing', function () { if (clip.isConnected) still.remove(); }, { once: true });
    shot.append(clip);
    clip.play().catch(function () { clip.remove(); });
  }

  // With a skill picked, its projects take turns; without one, the main projects do.
  function next() {
    var list = picked ? using(picked) : turns;
    show(list[(list.indexOf(current) + 1) % list.length]);
    wait();
  }
  function wait() {
    clearTimeout(timer);
    if (!onScreen || document.hidden || reducedMotion.matches || (picked && using(picked).length < 2)) return;
    timer = setTimeout(next, picked ? 4500 : 6000);
  }
  function pick(skill) {
    if (picked !== skill) {
      picked = skill;
      show(using(skill)[0]);
    }
    wait();
  }
  // Leave what was asked for on the card for a while, then let the turns go on.
  function release() {
    clearTimeout(intent);
    if (!picked || resting) return;
    clearTimeout(timer);
    timer = setTimeout(function () { picked = null; next(); }, 5000);
  }

  words.forEach(function (word) {
    var skill = word.dataset.skill;
    word.addEventListener('pointerenter', function (event) {
      if (event.pointerType === 'touch') return;
      clearTimeout(intent);
      intent = setTimeout(pick, 90, skill); // not while the pointer is only passing by
    });
    word.addEventListener('pointerleave', function (event) { if (event.pointerType !== 'touch') release(); });
    word.addEventListener('focus', function () { if (word.matches(':focus-visible')) pick(skill); });
    word.addEventListener('blur', release);
    word.addEventListener('click', function () {
      clearTimeout(intent);
      if (picked === skill && using(skill).length > 1) next();
      else pick(skill);
    });
  });
  // Moving to the link must not change what it points to.
  now.addEventListener('pointerenter', function () { resting = true; clearTimeout(timer); });
  now.addEventListener('pointerleave', function () { resting = false; if (picked) release(); else wait(); });

  document.addEventListener('edge:lang', function () { Promise.resolve().then(describe); });
  document.addEventListener('visibilitychange', wait);
  reducedMotion.addEventListener('change', wait);
  wide.addEventListener('change', function () { show(current); });
  new IntersectionObserver(function (records) {
    onScreen = records[records.length - 1].isIntersecting;
    wait();
  }, { rootMargin: '-25% 0px' }).observe(board);

  show(turns[0]);
  board.classList.add('is-ready');
})();
