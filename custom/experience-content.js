/* Page-local copy. English is also in the HTML, so the full experience is readable without JavaScript. */
(function () {
  'use strict';
  if (!document.body.classList.contains('experience-page')) return;
  var copy = {
  "alcaldia-date": {
    "en": "Nov 2026 — Present",
    "es": "Nov 2026 — Actualidad",
    "de": "Nov. 2026 — heute"
  },
  "alcaldia-role": {
    "en": "Data Analyst & Software Engineering Intern",
    "es": "Pasante de análisis de datos e ingeniería de software",
    "de": "Praktikantin für Datenanalyse und Softwareentwicklung"
  },
  "alcaldia-government": {
    "en": "Bogotá City Government",
    "es": "Gobierno de Bogotá",
    "de": "Stadtverwaltung Bogotá"
  },
  "alcaldia-copy-start": {"en": "Built a", "es": "Desarrollé un", "de": "Entwickelte einen"},
  "alcaldia-globo-link": {"en": "dashboard prototype for GLOBO", "es": "prototipo de tablero para GLOBO", "de": "Dashboard-Prototyp für GLOBO"},
  "alcaldia-copy-end": {"en": "with a map, filters and definitions for 17 proposed indicators, using made-up data.", "es": "con mapa, filtros y definiciones de 17 indicadores propuestos, usando datos ficticios.", "de": "mit Karte, Filtern und Definitionen für 17 vorgeschlagene Kennzahlen, mit erfundenen Daten."},
  "alcaldia-testing": {"en": "Tested GLOBO 2.0 and wrote a report comparing it with the current version.", "es": "Probé GLOBO 2.0 y escribí un informe que lo compara con la versión actual.", "de": "Testete GLOBO 2.0 und schrieb einen Bericht, der es mit der aktuellen Version vergleicht."},
  "alcaldia-bulletin-start": {"en": "Prototyped", "es": "Desarrollé", "de": "Entwickelte"},
  "alcaldia-bulletin-link": {"en": "a review workflow for the Boletín", "es": "un prototipo de revisión para el Boletín", "de": "einen Prüfablauf für den Boletín"},
  "alcaldia-bulletin-end": {"en": "that marks repeated funding calls and leaves unclear ones to a person.", "es": "que marca las convocatorias repetidas y deja las dudosas para que alguien las revise.", "de": "als Prototyp, der doppelte Ausschreibungen erkennt und unklare zur Prüfung markiert."},
  "ie-campus-first": {
    "en": "Segovia · first year",
    "es": "Segovia · primer año",
    "de": "Segovia · erstes Jahr"
  },
  "ie-campus-later": {
    "en": "Madrid · subsequent years",
    "es": "Madrid · años posteriores",
    "de": "Madrid · Folgejahre"
  },
  "microsoft-leadership-date": {
    "en": "Sep 2026 — Present",
    "es": "Sept 2026 — Actualidad",
    "de": "Sept. 2026 — heute"
  },
  "microsoft-leadership-title": {
    "en": "Student Ambassador",
    "es": "Student Ambassador",
    "de": "Student Ambassador"
  },
  "microsoft-leadership-copy": {
    "en": "Connect IE University student developers with Microsoft’s AI and cloud programs.",
    "es": "Conecto a los estudiantes desarrolladores de IE University con los programas de IA y nube de Microsoft.",
    "de": "Verbinde studentische Entwicklerinnen und Entwickler der IE University mit den KI- und Cloud-Programmen von Microsoft."
  },
  "gdg-leadership-date": {
    "en": "Sep 2025 — Present",
    "es": "Sept 2025 — Actualidad",
    "de": "Sept. 2025 — heute"
  },
  "gdg-leadership-title": {
    "en": "Technical Lead",
    "es": "Líder técnica",
    "de": "Technische Leitung"
  },
  "gdg-leadership-copy": {
    "en": "Co-organized 3 GDG events and taught AI, Git/GitHub and Gemini CLI workshops to engage student developers.",
    "es": "Coorganicé 3 eventos de GDG e impartí talleres de IA, Git/GitHub y Gemini CLI para ampliar la participación de estudiantes desarrolladores.",
    "de": "3 GDG-Veranstaltungen mitorganisiert und Workshops zu KI, Git/GitHub und Gemini CLI geleitet, um mehr Studierende in die Entwicklergemeinschaft einzubinden."
  },
  "credential-preview-unavailable": {
    "en": "Preview unavailable",
    "es": "Vista previa no disponible",
    "de": "Keine Vorschau verfügbar"
  },
  "credentials-heading": {
    "en": "Certificates & training",
    "es": "Certificados y formación",
    "de": "Zertifikate & Weiterbildung"
  },
  "specialization": {
    "en": "Specialization",
    "es": "Especialización",
    "de": "Spezialisierung"
  },
  "course-certificate": {
    "en": "Course certificate",
    "es": "Certificado de curso",
    "de": "Kurszertifikat"
  },
  "anthropic-collection": {
    "en": "Course certificates · includes Claude 101",
    "es": "Certificados de cursos · incluye Claude 101",
    "de": "Kurszertifikate · inklusive Claude 101"
  },
  "training-badge": {
    "en": "Training badge",
    "es": "Insignia de formación",
    "de": "Schulungsabzeichen"
  },
  "credential-open": {
    "en": "View credential",
    "es": "Ver credencial",
    "de": "Nachweis ansehen"
  },
  "date-2026-10": {
      "en": "October 2026",
      "es": "Octubre de 2026",
      "de": "Oktober 2026"
  },
  "date-2026-09": {
    "en": "September 2026",
    "es": "Septiembre de 2026",
    "de": "September 2026"
  },
  "date-2026-06": {
    "en": "June 2026",
    "es": "Junio de 2026",
    "de": "Juni 2026"
  },
  "date-2024-11": {
    "en": "November 2024",
    "es": "Noviembre de 2024",
    "de": "November 2024"
  },
  "eyebrow": {
    "en": "MADRID, SPAIN / CLASS OF 2028",
    "es": "MADRID, ESPAÑA / PROMOCIÓN DE 2028",
    "de": "MADRID, SPANIEN / ABSCHLUSS 2028"
  },
  "title": {
    "en": "Experience",
    "es": "Experiencia",
    "de": "Erfahrung"
  },
  "lead": {
    "en": "Research, software & interactive systems.",
    "es": "Investigación, software y sistemas interactivos.",
    "de": "Forschung, Software & interaktive Systeme."
  },
  "intro": {
    "en": "Computer Science & AI student at IE University and Research Assistant at IEX Labs. Exploring how intelligent systems meet the physical world.",
    "es": "Estudiante de Computer Science & AI en IE University y asistente de investigación en IEX Labs. Exploro cómo los sistemas inteligentes se conectan con el mundo físico.",
    "de": "Studentin der Informatik und KI an der IE University und Forschungsassistentin bei IEX Labs. Ich erforsche, wie intelligente Systeme auf die physische Welt treffen."
  },
  "eligibility": {
    "en": "Eligible for internships through an IE University internship agreement.",
    "es": "Elegible para prácticas mediante un convenio de IE University.",
    "de": "Praktika im Rahmen einer Praktikumsvereinbarung mit der IE University möglich."
  },
  "projects-link": {
    "en": "Explore projects",
    "es": "Ver proyectos",
    "de": "Projekte ansehen"
  },
  "contact-link": {
    "en": "Get in touch",
    "es": "Hablemos",
    "de": "Kontakt aufnehmen"
  },
  "nav-experience": {
    "en": "Experience",
    "es": "Experiencia",
    "de": "Erfahrung"
  },
  "nav-education": {
    "en": "Education",
    "es": "Educación",
    "de": "Ausbildung"
  },
  "nav-skills": {
    "en": "Skills",
    "es": "Habilidades",
    "de": "Kenntnisse"
  },
  "nav-community": {
    "en": "Leadership",
    "es": "Liderazgo",
    "de": "Engagement"
  },
  "nav-journey": {
    "en": "Journey",
    "es": "Recorrido",
    "de": "Stationen"
  },
  "experience-heading": {
    "en": "Experience",
    "es": "Experiencia",
    "de": "Erfahrung"
  },
  "experience-sub": {
    "en": "From research prototypes to software used by real people.",
    "es": "De prototipos de investigación a software que usan personas reales.",
    "de": "Von Forschungsprototypen zu Software für echte Nutzer."
  },
  "iex-date": {
    "en": "Jan 2025 — Present",
    "es": "Ene 2025 — Actualidad",
    "de": "Jan. 2025 — Heute"
  },
  "iex-place": {
    "en": "Madrid, Spain",
    "es": "Madrid, España",
    "de": "Madrid, Spanien"
  },
  "iex-role": {
    "en": "Research Assistant",
    "es": "Asistente de investigación",
    "de": "Forschungsassistentin"
  },
  "current": {
    "en": "Current",
    "es": "Actual",
    "de": "Aktuell"
  },
  "ie-date": {
    "en": "Jun — Jul 2025",
    "es": "Jun — Jul 2025",
    "de": "Juni — Juli 2025"
  },
  "ie-place": {
    "en": "Madrid, Spain",
    "es": "Madrid, España",
    "de": "Madrid, Spanien"
  },
  "ie-role": {
    "en": "Project Manager",
    "es": "Project Manager",
    "de": "Project Manager"
  },
  "ie-point": {
    "en": "Restructured internal learning assets across IE departments, using AI agents and Microsoft Copilot workflows in place of manual editing.",
    "es": "Reorganicé recursos internos de aprendizaje entre departamentos de IE, utilizando agentes de IA y flujos de Microsoft Copilot en lugar de edición manual.",
    "de": "Interne Lernmaterialien über mehrere IE-Abteilungen hinweg neu strukturiert und manuelle Bearbeitung durch KI-Agenten und Microsoft-Copilot-Workflows ersetzt."
  },
  "top-date": {
    "en": "Apr 2021 — Apr 2024",
    "es": "Abr 2021 — Abr 2024",
    "de": "Apr. 2021 — Apr. 2024"
  },
  "top-place": {
    "en": "Bogotá, Colombia",
    "es": "Bogotá, Colombia",
    "de": "Bogotá, Kolumbien"
  },
  "top-role": {
    "en": "Software Engineer",
    "es": "Ingeniera de software",
    "de": "Softwareentwicklerin"
  },
  "top-users": {
    "en": "Supported 11,000+ active users by translating requirements into web improvements and managing deployments for topliving.com.co.",
    "es": "Di soporte a más de 11.000 usuarios activos, convirtiendo requisitos en mejoras web y gestionando despliegues de topliving.com.co.",
    "de": "Mehr als 11.000 aktive Nutzer unterstützt: Anforderungen in Website-Verbesserungen umgesetzt und Deployments für topliving.com.co betreut."
  },
  "top-search": {
    "en": "Built map-based property search, REST/Domus API integrations and automated lead routing; designed layouts in Adobe XD and implemented a consistent visual identity.",
    "es": "Desarrollé búsqueda de propiedades en mapa, integraciones REST/Domus API y distribución automática de contactos; diseñé interfaces en Adobe XD e implementé una identidad visual consistente.",
    "de": "Immobiliensuche mit Kartenfiltern, REST-/Domus-API-Integrationen und automatische Weiterleitung von Anfragen entwickelt; Layouts in Adobe XD gestaltet und eine einheitliche visuelle Identität umgesetzt."
  },
  "top-case": {
    "en": "Explore the project",
    "es": "Ver el proyecto",
    "de": "Projekt ansehen"
  },
  "top-live": {
    "en": "Live website",
    "es": "Sitio en vivo",
    "de": "Website öffnen"
  },
  "education-heading": {
    "en": "Education",
    "es": "Educación",
    "de": "Ausbildung"
  },
  "degree-date": {
    "en": "Expected July 2028",
    "es": "Finalización prevista: julio de 2028",
    "de": "Voraussichtlicher Abschluss: Juli 2028"
  },
  "degree": {
    "en": "B.S. in Computer Science & Artificial Intelligence",
    "es": "B.S. in Computer Science & Artificial Intelligence",
    "de": "B.S. in Computer Science & Artificial Intelligence"
  },
  "scholarship": {
    "en": "IE High Potential Award",
    "es": "Beca IE High Potential",
    "de": "IE High Potential Award"
  },
  "coursework": {
    "en": "Coursework: Algorithms & Data Structures, Machine Learning, Computer Vision, Natural Language Processing, Reinforcement Learning, Robotics and Cloud Computing.",
    "es": "Asignaturas: algoritmos y estructuras de datos, aprendizaje automático, visión por computador, procesamiento del lenguaje natural, aprendizaje por refuerzo, robótica y computación en la nube.",
    "de": "Kurse: Algorithmen und Datenstrukturen, Machine Learning, Computer Vision, natürliche Sprachverarbeitung, Reinforcement Learning, Robotik und Cloud Computing."
  },
  "prior": {
    "en": "Computer Science studies; later transferred to IE University.",
    "es": "Estudios de Computer Science; posteriormente me trasladé a IE University.",
    "de": "Informatikstudium; späterer Wechsel zur IE University."
  },
  "prior-label": {
    "en": "Prior study",
    "es": "Estudios previos",
    "de": "Früheres Studium"
  },
  "prior-coursework": {
    "en": "Relevant coursework: programming, mathematics, digital logic, electronics and information technology, and computers and society.",
    "es": "Asignaturas relevantes: programación, matemáticas, lógica digital, electrónica y tecnología de la información, e informática y sociedad.",
    "de": "Relevante Lehrveranstaltungen: Programmierung, Mathematik, digitale Logik, Elektronik und Informationstechnologie sowie Computer und Gesellschaft."
  },
  "prior-handbook": {
    "en": "Programme handbook",
    "es": "Manual del programa",
    "de": "Studienhandbuch"
  },
  "cng-date": {
    "en": "Graduated June 2022",
    "es": "Graduación: junio de 2022",
    "de": "Abschluss: Juni 2022"
  },
  "cng-curriculum": {
    "en": "U.S. High School Diploma and Colombian Bachillerato.",
    "es": "U.S. High School Diploma y Bachillerato colombiano.",
    "de": "US-High-School-Diploma und kolumbianisches Bachillerato."
  },
  "skills-heading": {
    "en": "Skills",
    "es": "Habilidades",
    "de": "Kenntnisse"
  },
  "skill-languages": {
    "en": "Languages",
    "es": "Lenguajes",
    "de": "Programmiersprachen"
  },
  "skill-ai": {
    "en": "AI & data",
    "es": "IA y datos",
    "de": "KI & Daten"
  },
  "skill-web": {
    "en": "Web & 3D",
    "es": "Web y 3D",
    "de": "Web & 3D"
  },
  "skill-tools": {
    "en": "Tools & platforms",
    "es": "Herramientas y plataformas",
    "de": "Tools & Plattformen"
  },
  "skill-spoken": {
    "en": "Spoken languages",
    "es": "Idiomas",
    "de": "Gesprochene Sprachen"
  },
  "spoken-es": {
    "en": "Spanish",
    "es": "Español",
    "de": "Spanisch"
  },
  "spoken-es-level": {
    "en": "native",
    "es": "lengua materna",
    "de": "Muttersprache"
  },
  "spoken-en": {
    "en": "English",
    "es": "Inglés",
    "de": "Englisch"
  },
  "spoken-en-level": {
    "en": "fluent",
    "es": "fluido",
    "de": "fließend"
  },
  "spoken-de": {
    "en": "German",
    "es": "Alemán",
    "de": "Deutsch"
  },
  "spoken-de-level": {
    "en": "beginner",
    "es": "principiante",
    "de": "Grundkenntnisse"
  },
  "skill-hint": {
    "en": "Point at a skill to see where I used it.",
    "es": "Pasa el cursor por una habilidad para ver dónde la usé.",
    "de": "Zeig auf eine Fähigkeit, um zu sehen, wo ich sie eingesetzt habe."
  },
  "skill-hint-touch": {
    "en": "Tap a skill to see where I used it.",
    "es": "Toca una habilidad para ver dónde la usé.",
    "de": "Tippe auf eine Fähigkeit, um zu sehen, wo ich sie eingesetzt habe."
  },
  "skill-also": {
    "en": "Also",
    "es": "También",
    "de": "Außerdem"
  },
  "skill-other": {
    "en": "Design & writing",
    "es": "Diseño y redacción",
    "de": "Design & Text"
  },
  "skill-design": {
    "en": "UI/UX design",
    "es": "Diseño UI/UX",
    "de": "UI/UX-Design"
  },
  "skill-prototyping": {
    "en": "Prototyping",
    "es": "Prototipado",
    "de": "Prototyping"
  },
  "skill-also-other": {
    "en": "video editing, technical writing",
    "es": "edición de video, escritura técnica",
    "de": "Videoschnitt, technisches Schreiben"
  },
  "community-heading": {
    "en": "Leadership",
    "es": "Liderazgo",
    "de": "Engagement"
  },
  "campus-date": {
    "en": "Aug 2023 — Aug 2026",
    "es": "Ago 2023 — Ago 2026",
    "de": "Aug. 2023 — Aug. 2026"
  },
  "campus-title": {
    "en": "Club Officer & BB Co-Captain",
    "es": "Club Officer & BB Co-Captain",
    "de": "Club Officer & BB Co-Captain"
  },
  "campus-copy": {
    "en": "Led student engagement across Basketball, Venezuela Club, Colombia Club and Art Club through events and campus programming.",
    "es": "Impulsé la participación estudiantil en Baloncesto, Venezuela Club, Colombia Club y Art Club mediante eventos y actividades universitarias.",
    "de": "Studentisches Engagement in Basketball, Venezuela Club, Colombia Club und Art Club durch Veranstaltungen und Campusprogramme gefördert."
  },
  "hack-date": {
    "en": "Aug 2023 — Present",
    "es": "Ago 2023 — Actualidad",
    "de": "Aug. 2023 — Heute"
  },
  "hack-title": {
    "en": "Participant",
    "es": "Participante",
    "de": "Teilnehmerin"
  },
  "hack-copy": {
    "en": "Built applied AI and venture prototypes in the IE Sustainability Datathon and the Tech Venture Bootcamp.",
    "es": "Desarrollé prototipos de IA aplicada y emprendimiento en el IE Sustainability Datathon y el Tech Venture Bootcamp.",
    "de": "Prototypen für angewandte KI und Venture-Projekte im IE Sustainability Datathon und im Tech Venture Bootcamp entwickelt."
  },
  "estate-date": {
    "en": "Apr 2021 — Apr 2022",
    "es": "Abr 2021 — Abr 2022",
    "de": "Apr. 2021 — Apr. 2022"
  },
  "estate-title": {
    "en": "Real Estate Agent",
    "es": "Agente inmobiliaria",
    "de": "Immobilienmaklerin"
  },
  "estate-copy": {
    "en": "Managed 150 property listings and coordinated viewings to match clients, including the Dutch Embassy, with suitable homes.",
    "es": "Gestioné 150 anuncios de propiedades y coordiné visitas para encontrar viviendas adecuadas a clientes, incluida la Embajada de los Países Bajos.",
    "de": "150 Immobilienangebote verwaltet und Besichtigungen koordiniert, um Kunden, darunter die niederländische Botschaft, mit passenden Wohnungen zusammenzubringen."
  },
  "journey-heading": {
    "en": "Journey",
    "es": "Recorrido",
    "de": "Stationen"
  },
  "resume-link": {
    "en": "Request résumé",
    "es": "Solicitar currículum",
    "de": "Lebenslauf anfordern"
  },
  "packet-open": {
    "en": "View packet (PDF)",
    "es": "Ver certificados (PDF)",
    "de": "Sammlung öffnen (PDF)"
  },
  "iex-robo-start": {"en": "Supported", "es": "Apoyé la investigación de", "de": "Unterstützte die Forschung von"},
  "iex-robo-middle": {"en": "research on how cryptocurrency rewards shape human–robot collaboration. Related team paper:", "es": "sobre cómo las recompensas en criptomonedas influyen en la colaboración entre personas y robots. Publicación del equipo:", "de": "zur Frage, wie Belohnungen in Kryptowährung die Zusammenarbeit zwischen Mensch und Roboter beeinflussen. Publikation des Teams:"},
  "iex-robo-end": {"en": ", accepted at IEEE ICRA 2026.", "es": ", aceptada en IEEE ICRA 2026.", "de": ", angenommen für IEEE ICRA 2026."},
  "iex-dj-start": {"en": "Tested the TouchDesigner–OptiTrack motion-capture interface for", "es": "Probé la interfaz de captura de movimiento TouchDesigner–OptiTrack de", "de": "Testete die TouchDesigner–OptiTrack-Schnittstelle zur Bewegungserfassung für"},
  "iex-dj-end": {"en": ", selected for SIGGRAPH Real-Time Live! 2025.", "es": ", seleccionado para SIGGRAPH Real-Time Live! 2025.", "de": ", ausgewählt für SIGGRAPH Real-Time Live! 2025."},
  "iex-dj-paper": {"en": "Team publication", "es": "Publicación del equipo", "de": "Publikation des Teams"},
  "iex-tiago": {"en": "Helped integrate a TIAGo digital twin with Unity and ROS over TCP for real-time VR teleoperation and imitation learning.", "es": "Colaboré en la integración de un gemelo digital de TIAGo con Unity y ROS mediante TCP para la teleoperación en realidad virtual en tiempo real y el aprendizaje por imitación.", "de": "Half bei der Integration eines digitalen TIAGo-Zwillings mit Unity und ROS über TCP für VR-Teleoperation in Echtzeit und Imitationslernen."}
};
  function localize(language) {
    var lang = ['en', 'es', 'de'].indexOf(language) >= 0 ? language : 'en';
    document.querySelectorAll('[data-experience-copy]').forEach(function (node) {
      var entry = copy[node.getAttribute('data-experience-copy')];
      if (entry && node.textContent !== entry[lang]) node.textContent = entry[lang];
    });
    // Keep the Top Living evidence in the relevant sentence in every language.
    [
      ['top-users', 'topliving.com.co', 'https://topliving.com.co/', true],
      ['top-search', { en: 'map-based property search', es: 'búsqueda de propiedades en mapa', de: 'Immobiliensuche mit Kartenfiltern' }[lang], '../online/top-living/', false]
    ].forEach(function (item) {
      var node = document.querySelector('[data-experience-copy="' + item[0] + '"]');
      if (!node || node.querySelector('a')) return;
      var value = node.textContent, at = value.indexOf(item[1]);
      if (at < 0) return;
      var link = document.createElement('a');
      link.href = item[2]; link.textContent = item[1];
      link.setAttribute('data-taxi-ignore', '');
      link.style.textDecoration = 'underline';
      link.style.textUnderlineOffset = '3px';
      if (item[3]) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
      node.textContent = '';
      node.append(document.createTextNode(value.slice(0, at)), link, document.createTextNode(value.slice(at + item[1].length)));
    });
    var nav = document.querySelector('.am-section-nav');
    if (nav) nav.setAttribute('aria-label', { en: 'Experience sections', es: 'Secciones de experiencia', de: 'Abschnitte zur Erfahrung' }[lang]);
  }
  document.addEventListener('edge:lang', function (event) { localize(event.detail); });
  localize(document.documentElement.lang);
})();
