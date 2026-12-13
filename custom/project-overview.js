(() => {
  'use strict';
  const grid = document.getElementById('project-grid');
  if (!grid || typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;

  // Keep the overview small: one purpose and three concrete steps in each language.
  const projects = {
  "arte-de-la-montana": {
    "en": [
      "Watercolor and ceramics from my studio.",
      "Paint & clay",
      "Make by hand",
      "Browse the collection"
    ],
    "es": [
      "Acuarela y cerámica de mi taller.",
      "Pintura y arcilla",
      "Trabajo a mano",
      "Ver la colección"
    ],
    "de": [
      "Aquarelle und Keramik aus meinem Atelier.",
      "Farbe und Ton",
      "Handarbeit",
      "Sammlung ansehen"
    ]
  },
  "globo": {
    "en": [
      "Explore how Bogotá works with partners around the world.",
      "City records",
      "Filter by place and sector",
      "Compare cooperation trends"
    ],
    "es": [
      "Explora cómo Bogotá coopera con socios de todo el mundo.",
      "Registros distritales",
      "Filtros por lugar y sector",
      "Comparar tendencias"
    ],
    "de": [
      "Bogotás Zusammenarbeit mit Partnern weltweit erkunden.",
      "Städtische Daten",
      "Nach Ort und Sektor filtern",
      "Trends vergleichen"
    ]
  },
  "notecrafted": {
    "en": [
      "Work through calculus by hand on BOOX without switching apps.",
      "Handwritten working",
      "Offline lessons and practice",
      "Optional hints beside your ink"
    ],
    "es": [
      "Practica cálculo a mano en BOOX sin cambiar de aplicación.",
      "Apuntes a mano",
      "Lecciones y práctica sin conexión",
      "Pistas opcionales junto a tus notas"
    ],
    "de": [
      "Auf BOOX Analysis von Hand üben, ohne die App zu wechseln.",
      "Handschrift",
      "Offline-Lektionen und Übungen",
      "Optionale Hinweise neben der Schrift"
    ]
  },
  "top-living": {
    "en": [
      "Find a home by looking at the neighborhood, not just the listing.",
      "DOMUS listings",
      "Map search and filters",
      "Send an inquiry"
    ],
    "es": [
      "Busca vivienda mirando el barrio, no solo el anuncio.",
      "Anuncios de DOMUS",
      "Mapa y filtros",
      "Enviar una consulta"
    ],
    "de": [
      "Immobilien anhand der Nachbarschaft finden, nicht nur anhand der Anzeige.",
      "DOMUS-Angebote",
      "Kartensuche und Filter",
      "Anfrage senden"
    ]
  },
  "andreamontana-portfolio": {
    "en": [
      "A home for my code, experiments, and artwork.",
      "Projects and art",
      "WebGL, Rive and motion",
      "Explore the portfolio"
    ],
    "es": [
      "Un espacio para mi código, mis experimentos y mi arte.",
      "Proyectos y arte",
      "WebGL, Rive y movimiento",
      "Explorar el portafolio"
    ],
    "de": [
      "Ein Ort für meinen Code, meine Experimente und meine Kunst.",
      "Projekte und Kunst",
      "WebGL, Rive und Animation",
      "Portfolio erkunden"
    ]
  },
  "3d-anatomy": {
    "en": [
      "Explore the body layer by layer in your browser.",
      "BodyParts3D models",
      "Filter and separate systems",
      "Save a study list"
    ],
    "es": [
      "Explora el cuerpo capa por capa en tu navegador.",
      "Modelos de BodyParts3D",
      "Filtrar y separar sistemas",
      "Guardar listas de estudio"
    ],
    "de": [
      "Den Körper im Browser Schicht für Schicht erkunden.",
      "BodyParts3D-Modelle",
      "Systeme filtern und trennen",
      "Lernliste speichern"
    ]
  },
  "robopreneur": {
    "en": [
      "Simulate how task rewards affect people and robots working together.",
      "People, robots and tasks",
      "Python/Mesa simulation",
      "Compare outcomes in Solara"
    ],
    "es": [
      "Simula cómo las recompensas afectan al trabajo entre personas y robots.",
      "Personas, robots y tareas",
      "Simulación en Python y Mesa",
      "Comparar resultados en Solara"
    ],
    "de": [
      "Simulieren, wie Belohnungen die Zusammenarbeit von Menschen und Robotern beeinflussen.",
      "Menschen, Roboter und Aufgaben",
      "Simulation mit Python und Mesa",
      "Ergebnisse in Solara vergleichen"
    ]
  },
  "djesthesia": {
    "en": [
      "A team experiment that turns a DJ’s movements into projected visuals.",
      "Tracked movement",
      "Test OptiTrack and TouchDesigner",
      "Watch the team demo"
    ],
    "es": [
      "Un experimento en equipo que convierte los movimientos de un DJ en proyecciones.",
      "Captura de movimiento",
      "Pruebas con OptiTrack y TouchDesigner",
      "Ver la demo del equipo"
    ],
    "de": [
      "Ein Teamexperiment, das DJ-Bewegungen in Projektionen übersetzt.",
      "Bewegungserfassung",
      "OptiTrack und TouchDesigner testen",
      "Teamdemo ansehen"
    ]
  },
  "sona": {
    "en": [
      "Predict a song’s mood from its audio features.",
      "Audio features from songs",
      "Train on five moods",
      "See the PCA mood plot"
    ],
    "es": [
      "Predice el ánimo de una canción a partir de sus rasgos de audio.",
      "Rasgos de audio",
      "Entrenar con cinco estados de ánimo",
      "Ver el gráfico PCA"
    ],
    "de": [
      "Die Stimmung eines Liedes anhand seiner Audiomerkmale vorhersagen.",
      "Audiomerkmale",
      "Auf fünf Stimmungen trainieren",
      "PCA-Diagramm ansehen"
    ]
  },
  "ladybug-girl": {
    "en": [
      "Walk through a small, storybook meadow in 3D.",
      "Character and scenery",
      "Model in Blender, render in Three.js",
      "Explore the meadow"
    ],
    "es": [
      "Recorre un pequeño prado de cuento en 3D.",
      "Personaje y paisaje",
      "Modelado en Blender, render en Three.js",
      "Explorar el prado"
    ],
    "de": [
      "Eine kleine Märchenwiese in 3D erkunden.",
      "Figur und Umgebung",
      "Blender und Three.js",
      "Wiese erkunden"
    ]
  },
  "alma-de-maria": {
    "en": [
      "A storefront for my family’s Colombian jewelry brand.",
      "Brand and jewelry",
      "Design the browsing experience",
      "Visit the store"
    ],
    "es": [
      "Una tienda para la marca colombiana de joyería de mi familia.",
      "Marca y joyería",
      "Diseñar la navegación",
      "Visitar la tienda"
    ],
    "de": [
      "Ein Webshop für die kolumbianische Schmuckmarke meiner Familie.",
      "Marke und Schmuck",
      "Navigation gestalten",
      "Shop besuchen"
    ]
  },
  "optitrack": {
    "en": [
      "Bring physical movement into a digital scene in real time.",
      "Physical movement",
      "Capture with OptiTrack",
      "See motion in 3D"
    ],
    "es": [
      "Lleva el movimiento físico a una escena digital en tiempo real.",
      "Movimiento físico",
      "Captura con OptiTrack",
      "Ver el movimiento en 3D"
    ],
    "de": [
      "Bewegung in Echtzeit in eine digitale Szene übertragen.",
      "Physische Bewegung",
      "Erfassung mit OptiTrack",
      "Bewegung in 3D sehen"
    ]
  },
  "isolation": {
    "en": [
      "Play a knight strategy game and see how the computer picks a move.",
      "Board and legal moves",
      "Minimax with alpha-beta pruning",
      "Watch the search"
    ],
    "es": [
      "Juega con un caballo y mira cómo la computadora elige su jugada.",
      "Tablero y jugadas válidas",
      "Minimax con poda alfa-beta",
      "Ver la búsqueda"
    ],
    "de": [
      "Ein Strategiespiel mit Springern spielen und die Zugwahl des Computers beobachten.",
      "Brett und erlaubte Züge",
      "Minimax mit Alpha-Beta-Suche",
      "Suche beobachten"
    ]
  },
  "arcade": {
    "en": [
      "Play six games and watch their solvers work.",
      "Six classic games",
      "Run solvers in background workers",
      "Follow the next move"
    ],
    "es": [
      "Juega seis juegos y observa cómo los resuelven los algoritmos.",
      "Seis juegos clásicos",
      "Algoritmos en segundo plano",
      "Seguir la próxima jugada"
    ],
    "de": [
      "Sechs Klassiker spielen und den Lösungsalgorithmen zusehen.",
      "Sechs klassische Spiele",
      "Solver in Web Workern",
      "Den nächsten Zug verfolgen"
    ]
  }
};
  const labels = {
    en: { close: 'Close project', overview: 'Project overview', steps: 'How it works', tags: ['Starts with', 'What I worked on', 'What you can see'], details: 'Open full project', gallery: 'Open art gallery', video: 'Watch walkthrough', home: 'Visit the site', game: 'Play the game', early: 'Think canvas mockup, not the current BOOX interface', sona: 'PCA view of song features grouped by mood', robopreneur: 'RODEO lab footage shows the research context', photo: 'Brand photo with AI-assisted animation' },
    es: { close: 'Cerrar proyecto', overview: 'Resumen del proyecto', steps: 'Cómo funciona', tags: ['Punto de partida', 'Mi aporte', 'Qué puedes ver'], details: 'Abrir proyecto completo', gallery: 'Ver galería', video: 'Ver recorrido', home: 'Visitar la web', game: 'Jugar', early: 'Boceto del lienzo Think, no es la interfaz actual de BOOX', sona: 'Gráfico PCA de canciones agrupadas por estado de ánimo', robopreneur: 'Imágenes del laboratorio RODEO, contexto de la investigación', photo: 'Foto de la marca con animación asistida por IA' },
    de: { close: 'Projekt schließen', overview: 'Projektübersicht', steps: 'So funktioniert es', tags: ['Ausgangspunkt', 'Mein Beitrag', 'Zum Ansehen'], details: 'Ganzes Projekt öffnen', gallery: 'Galerie öffnen', video: 'Rundgang ansehen', home: 'Website besuchen', game: 'Spielen', early: 'Entwurf der Think-Schreibfläche, nicht die aktuelle BOOX-Oberfläche', sona: 'PCA-Ansicht mit Liedern nach Stimmung gruppiert', robopreneur: 'Aufnahmen aus dem RODEO-Labor zeigen den Forschungskontext', photo: 'Markenfoto mit KI-gestützter Animation' }
  };
  const labelsBySlug = { 'arte-de-la-montana': 'gallery', globo: 'video', 'andreamontana-portfolio': 'home', isolation: 'game' };
  const captionsBySlug = { notecrafted: 'early', sona: 'sona', robopreneur: 'robopreneur', 'alma-de-maria': 'photo' };
  const paths = ['M4 5h16M4 12h16M4 19h16M8 3v4m8 3v4M8 17v4', 'm8 6-6 6 6 6m8-12 6 6-6 6m-2-14-4 16', 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0z'];
  const svgNS = 'http://www.w3.org/2000/svg';

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  function icon(path) {
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const line = document.createElementNS(svgNS, 'path');
    line.setAttribute('d', path);
    svg.append(line);
    return svg;
  }

  const dialog = element('dialog', 'project-overview');
  dialog.id = 'project-overview';
  dialog.setAttribute('aria-labelledby', 'project-overview-title');
  dialog.setAttribute('aria-describedby', 'project-overview-purpose');
  dialog.setAttribute('data-lenis-prevent', '');
  const sheet = element('div', 'project-overview-sheet');
  const top = element('header', 'project-overview-header');
  const eyebrow = element('p', 'project-overview-eyebrow');
  const title = element('h2', '', '');
  title.id = 'project-overview-title';
  const purpose = element('p', 'project-overview-purpose');
  purpose.id = 'project-overview-purpose';
  const close = element('button', 'project-overview-close', '×');
  close.type = 'button';
  close.autofocus = true;
  top.append(eyebrow, title, purpose, close);
  const figure = element('figure', 'project-overview-figure');
  const visual = element('div', 'project-overview-media');
  const caption = element('figcaption', 'project-overview-caption');
  figure.append(visual, caption);
  const steps = element('ol', 'project-overview-steps');
  const footer = element('footer', 'project-overview-actions');
  const action = element('a', 'project-overview-action');
  action.setAttribute('data-taxi-ignore', '');
  footer.append(action);
  sheet.append(top, figure, steps, footer);
  dialog.append(sheet);
  document.body.append(dialog);

  let opener = null;
  let backdropPress = false;

  function openProject(card, link, slug) {
    if (dialog.open) return;
    const language = document.documentElement.lang.split('-')[0];
    const copy = labels[language] || labels.en;
    const [summary, ...points] = projects[slug][language] || projects[slug].en;
    opener = link;
    dialog.dataset.project = slug;
    eyebrow.textContent = copy.overview;
    title.textContent = card.querySelector('h2')?.textContent.trim() || slug;
    purpose.textContent = summary;
    close.setAttribute('aria-label', copy.close);
    close.title = copy.close;

    const poster = card.querySelector('.project-card-visual img:not(.project-grid-gif)');
    const thumbnail = slug === 'notecrafted' ? '../custom/plia/feature-think.png' : poster?.getAttribute('src');
    const clip = card.querySelector('video[data-preview-src]')?.dataset.previewSrc;
    const imageAlt = slug === 'notecrafted' ? copy.early : poster?.alt || title.textContent;
    if (thumbnail) {
      const still = element('img', '');
      still.src = thumbnail;
      still.alt = imageAlt;
      still.decoding = 'async';
      if (clip) {
        const video = element('video', '');
        video.controls = true;
        video.playsInline = true;
        video.muted = true;
        video.preload = 'none';
        video.poster = thumbnail;
        video.setAttribute('aria-label', imageAlt);
        video.addEventListener('error', () => video.replaceWith(still), { once: true });
        video.src = clip;
        visual.replaceChildren(video);
      } else {
        visual.replaceChildren(still);
      }
    } else {
      visual.replaceChildren();
    }
    figure.hidden = !thumbnail;
    caption.textContent = copy[captionsBySlug[slug]] || '';
    caption.hidden = !caption.textContent;
    steps.setAttribute('aria-label', copy.steps);
    steps.replaceChildren(...points.map((point, index) => {
      const step = element('li');
      const detail = element('div');
      detail.append(element('span', 'project-overview-step-label', copy.tags[index]), element('strong', '', point));
      step.append(icon(paths[index]), detail);
      return step;
    }));

    action.href = link.href;
    action.target = link.target || '_self';
    action.rel = link.rel || '';
    action.textContent = copy[labelsBySlug[slug] || 'details'];
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  for (const card of grid.querySelectorAll(':scope > .project-card[data-slug]')) {
    if (!Object.hasOwn(projects, card.dataset.slug)) continue;
    const link = card.matches('a[href]') ? card : card.querySelector('a.project-card-link[href]');
    if (!link) continue;
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', dialog.id);
    // Keep modified clicks, native context menus, and the original deep link.
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      openProject(card, link, card.dataset.slug);
      if (dialog.open) event.preventDefault();
    });
  }

  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('pointerdown', event => { backdropPress = event.target === dialog; });
  dialog.addEventListener('click', event => {
    if (backdropPress && event.target === dialog) dialog.close();
    backdropPress = false;
  });
  dialog.addEventListener('close', () => {
    backdropPress = false;
    visual.replaceChildren();
    opener?.focus({ preventScroll: true });
    opener = null;
  });
})();
