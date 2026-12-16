(function () {
  'use strict';
  var subjects = document.querySelector('.project-subjects:not(.project-types)');
  if (!subjects) return;
  var cards = Array.from(document.querySelectorAll('.project-card[data-subjects]'));
  var buttons = Array.from(subjects.querySelectorAll('button[data-subject]'));
  var types = document.querySelector('.project-types');
  var typeButtons = types ? Array.from(types.querySelectorAll('button[data-type]')) : [];
  /* Project origin, by slug. A project missing here only shows under "All projects". */
  var origin = {
    optitrack:'coursework', isolation:'coursework', arcade:'coursework', sona:'coursework',
    globo:'real', boletin:'real', 'top-living':'real', robopreneur:'real', djesthesia:'real', 'alma-de-maria':'real',
    notecrafted:'personal', 'crash-risk':'personal', 'portfolio-denoising':'personal', 'er-flow':'personal', 'weak-link':'personal', '3d-anatomy':'personal', 'ladybug-girl':'personal', 'andreamontana-portfolio':'personal'
  };
  var typeCopy = {
    en:{all:'All projects',coursework:'Coursework',real:'Real-world',personal:'Personal'},
    es:{all:'Todos',coursework:'Universidad',real:'Mundo real',personal:'Personales'},
    de:{all:'Alle Projekte',coursework:'Studium',real:'Praxis',personal:'Persönlich'}
  };
  var count = document.querySelector('.project-count');
  var gallery = document.getElementById('art-gallery');
  var grid = document.getElementById('project-grid');
  var copy = {
    en: {all:'All work',ai:'AI & ML',robotics:'Robotics',software:'Software & Web',spatial:'3D & Games',ux:'UX & Interaction',art:'Design & Art',artIntro:'Paintings, drawings and ceramics, 2020 to 2026.',artCount:function(n){return n+(n===1?' artwork':' artworks');},kicker:'PROJECTS / THE LAB',title:'Projects',intro:'Browse software, robotics and interactive 3D projects by subject.',hint:'Start with the demo. Stay for the story.',cta:'Explore the project',course:'Course',count:function(n){return n + (n===1?' project':' projects');}},
    es: {all:'Todo',ai:'IA y ML',robotics:'Robótica',software:'Software y web',spatial:'3D y juegos',ux:'UX e interacción',art:'Diseño y arte',artIntro:'Pinturas, dibujos y cerámica, de 2020 a 2026.',artCount:function(n){return n+(n===1?' obra':' obras');},kicker:'PROYECTOS / EL LAB',title:'Proyectos',intro:'Explora proyectos de software, robótica y 3D interactivo por tema.',hint:'Empieza por la demo. Descubre la historia.',cta:'Explorar el proyecto',course:'Asignatura',count:function(n){return n + (n===1?' proyecto':' proyectos');}},
    de: {all:'Alle Arbeiten',ai:'KI & ML',robotics:'Robotik',software:'Software & Web',spatial:'3D & Spiele',ux:'UX & Interaktion',art:'Design & Kunst',artIntro:'Gemälde, Zeichnungen und Keramik, 2020 bis 2026.',artCount:function(n){return n+(n===1?' Kunstwerk':' Kunstwerke');},kicker:'PROJEKTE / DAS LAB',title:'Projekte',intro:'Entdecke Projekte zu Software, Robotik und interaktivem 3D nach Themen.',hint:'Erst die Demo. Dann die Geschichte.',cta:'Projekt entdecken',course:'Kurs',count:function(n){return n + (n===1?' Projekt':' Projekte');}}
  };
  var active = new URL(location.href).searchParams.get('subject') || 'all';
  if (!buttons.some(function(b){return b.dataset.subject===active;})) active='all';
  function readType() { var v=new URL(location.href).searchParams.get('type'); return typeButtons.some(function(b){return b.dataset.type===v;}) ? v : 'all'; }
  var activeType = readType();
  function render() {
    var lang=document.documentElement.lang || 'en', t=copy[lang] || copy.en, shown=0;
    buttons.forEach(function(b){if(b.textContent!==t[b.dataset.subject])b.textContent=t[b.dataset.subject];b.setAttribute('aria-pressed',String(b.dataset.subject===active));});
    var tt=typeCopy[lang] || typeCopy.en;
    if(types) types.hidden = active==='art';
    if(gallery){ gallery.hidden = active!=='art'; grid.hidden = active==='art'; grid.parentElement.dataset.subject = active; }
    typeButtons.forEach(function(b){b.textContent=tt[b.dataset.type];b.setAttribute('aria-pressed',String(b.dataset.type===activeType));});
    cards.forEach(function(card){
      var visible=active==='all'||card.dataset.subjects.split(' ').includes(active);
      if(visible && activeType!=='all') visible=origin[card.dataset.slug]===activeType;
      card.hidden=!visible;
      if(visible) shown++;
      var project=(window.EDGE_PROJECTS||[]).find(function(p){return p.slug===card.dataset.slug;});
      var desc=card.querySelector('.project-card-description');
      var summary=project && ((project.summary && project.summary[lang])||project.tagline);
      if(desc && summary && desc.textContent!==summary) desc.textContent=summary;
      var type=card.querySelector('.project-card-meta span');
      var typeLabel=project && (project.course ? (t.course+' · '+project.course) : ((project.typeLabels && project.typeLabels[lang])||project.typeLabel));
      if(type && typeLabel && type.textContent!==typeLabel) type.textContent=typeLabel;
      var visualNote=card.querySelector('[data-project-visual-note]');
      if(visualNote) visualNote.textContent=({en:'AI-generated concept illustration',es:'Ilustración conceptual generada con IA',de:'KI-generierte Konzeptillustration'})[lang] || 'AI-generated concept illustration';
      var cta=card.querySelector('.project-card-cta-label');
      var ctaLabel=project && project.ctaLabels && project.ctaLabels[lang] || t.cta;
      if(cta && cta.textContent!==ctaLabel) cta.textContent=ctaLabel;
    });
    document.querySelectorAll('[data-project-copy]').forEach(function(el){var key=el.dataset.projectCopy,value=t[active!=='art'?key:key==='intro'?'artIntro':key==='title'?'art':key];if(typeof value==='string' && el.textContent!==value) el.textContent=value;});
    var countLabel=active==='art' ? t.artCount(gallery ? gallery.querySelectorAll('.ag-work').length : shown) : t.count(shown);
    if(count.textContent!==countLabel)count.textContent=countLabel;
  }
  subjects.addEventListener('click',function(e){
    var button=e.target.closest('button[data-subject]'); if(!button)return;
    active=button.dataset.subject;
    var url=new URL(location.href);
    if(active==='all') url.searchParams.delete('subject'); else url.searchParams.set('subject',active);
    history.replaceState(null,'',url.pathname+url.search+url.hash);
    render();
  });
  if(types) types.addEventListener('click',function(e){
    var button=e.target.closest('button[data-type]'); if(!button)return;
    activeType=button.dataset.type;
    var url=new URL(location.href);
    if(activeType==='all') url.searchParams.delete('type'); else url.searchParams.set('type',activeType);
    history.replaceState(null,'',url.pathname+url.search+url.hash);
    render();
  });
  window.addEventListener('popstate',function(){activeType=readType();active=new URL(location.href).searchParams.get('subject')||'all';if(!buttons.some(function(b){return b.dataset.subject===active;}))active='all';render();});
  document.addEventListener('edge:lang',render);
  render();
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var observer=new IntersectionObserver(function(entries){entries.forEach(function(entry){if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}});},{threshold:0.06});
    cards.forEach(function(card){card.classList.add('motion-ready');observer.observe(card);});
  }
})();
