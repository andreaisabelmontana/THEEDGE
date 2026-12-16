/* A small record player with Andrea's favourite songs.
   The songs play in YouTube's own player, opened as a 200 px record sleeve: these are the artists' official
   uploads that show only the album cover. Nothing is loaded from YouTube before somebody presses play. */
(function () {
  const root = document.querySelector('[data-record]');
  if (!root) return;

  const songs = {
    contact: [
      ['tRNpjt29n6Y', 'Space Oddity', 'David Bowie'],
      ['nDqMDp_4KW0', 'Space Baby', 'The Tubes'],
      ['ldMBytWjpJ0', 'Starman', 'David Bowie'],
      ['Va87qt0VZ2M', 'She’s a Rainbow', 'The Rolling Stones'],
      ['90M60PzmxEE', 'Across the Universe', 'The Beatles'],
      ['XpwkwxXeQsc', 'Dreams', 'Fleetwood Mac'],
      ['e5MFn0CYR1Y', 'Supersonic Rocket Ship', 'The Kinks'],
      ['0xGPi-Al3zQ', 'Rhiannon', 'Fleetwood Mac'],
      ['GuyGoiQkWAo', 'Rocket Man', 'Elton John'],
      ['Ekob_vEXSJ4', 'Power of Two', 'Indigo Girls'],
      ['Kpp7wgKWYl0', 'The Story', 'Brandi Carlile'],
      ['Ng54Jok5mEE', 'I Don’t Want to Live on the Moon', 'Ernie & Shawn Colvin']
    ],
    projects: [
      ['Yg2S5iP3pYU', '🌈', 'Coldplay', 'Alien Hits / Alien Radio'],
      ['dSDiD5i3Us4', 'Moon Music', 'Coldplay'],
      ['g1sf9GgUgqU', 'Angelsong', 'Coldplay']
    ]
  }[root.dataset.record];
  if (!songs) return;

  const words = {
    en: { fact: 'Fun fact! This is one of Andrea’s fav songs.', play: 'Play “%s” by %a', pause: 'Pause', prev: 'Previous song', next: 'Next song', stop: 'Stop the music', tap: 'Press play on the cover.', gone: 'YouTube did not answer.', open: 'Open the song there', sleeve: 'Official YouTube player' },
    es: { fact: '¡Dato curioso! Es una de las canciones favoritas de Andrea.', play: 'Poner «%s» de %a', pause: 'Pausar', prev: 'Canción anterior', next: 'Canción siguiente', stop: 'Parar la música', tap: 'Pulsa play en la portada.', gone: 'YouTube no respondió.', open: 'Abrir la canción allí', sleeve: 'Reproductor oficial de YouTube' },
    de: { fact: 'Fun Fact! Das ist einer von Andreas Lieblingssongs.', play: '„%s“ von %a abspielen', pause: 'Pause', prev: 'Voriger Song', next: 'Nächster Song', stop: 'Musik stoppen', tap: 'Drücke auf dem Cover auf Play.', gone: 'YouTube hat nicht geantwortet.', open: 'Song dort öffnen', sleeve: 'Offizieller YouTube-Player' }
  };
  const t = function (key) { return (words[document.documentElement.lang] || words.en)[key]; };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const here = new URL('.', document.currentScript ? document.currentScript.src : location.href).href + 'record/';

  /* ---- markup ---- */
  const star = function (x, y, r, turn) {
    let d = '';
    for (let i = 0; i < 10; i++) { const a = (turn || 0) - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .42 : r; d += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); }
    return '<path d="' + d + 'Z"/>';
  };
  const hole = '<circle cx="50" cy="50" r="5.5" fill="#fff"/>';
  const labels = {
    contact: '<circle cx="50" cy="50" r="50" fill="#173fb8"/><circle cx="50" cy="50" r="44" fill="none" stroke="#8db4ff" stroke-width="2.5"/><g fill="#fff">' + star(50, 23, 15) + star(26, 64, 9, .3) + star(72, 66, 11, .7) + '</g>' + hole,
    projects: '<circle cx="50" cy="50" r="50" fill="#141f55"/><g fill="none" stroke-width="5">' + ['#ff4d4d', '#ff9f38', '#ffe14d', '#4fd67a', '#4aa8ff', '#a06bff'].map(function (c, i) { const r = 42 - i * 5; return '<path stroke="' + c + '" d="M' + (50 - r) + ' 50A' + r + ' ' + r + ' 0 0 1 ' + (50 + r) + ' 50"/>'; }).join('') + '</g><path fill="#f4f1ff" d="M50 66a13 13 0 1 0 12 18a11 11 0 0 1-12-18Z"/>' + hole
  };
  const icon = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + d + '"/></svg>'; };
  root.innerHTML =
    '<button class="record-deck" type="button" data-record-toggle>' +
      '<img src="' + here + 'deck-rest.webp" width="360" height="288" alt="" decoding="async">' +
      '<span class="record-label" aria-hidden="true"><svg viewBox="0 0 100 100">' + labels[root.dataset.record] + '</svg></span>' +
      '<span class="record-arm" aria-hidden="true"></span>' +
    '</button>' +
    '<div class="record-text">' +
      '<p class="record-song" aria-live="polite"><span class="record-title"></span><span class="record-artist"></span></p>' +
      '<div class="record-keys">' +
        '<button type="button" data-record-step="-1">' + icon('M6 5h2.4v14H6zM19 5.2v13.6L9.6 12z') + '</button>' +
        '<button type="button" class="record-play" data-record-toggle>' + icon('M8 4.8v14.4L19.4 12z') + icon('M7 5h3.6v14H7zM13.4 5H17v14h-3.6z') + '</button>' +
        '<button type="button" data-record-step="1">' + icon('M15.6 5H18v14h-2.4zM5 5.2v13.6L14.4 12z') + '</button>' +
      '</div>' +
      '<p class="record-fact"></p>' +
      '<p class="record-note" role="status" hidden></p>' +
    '</div>' +
    '<div class="record-sleeve" hidden><div></div></div>';

  const $ = function (s) { return root.querySelector(s); };
  const deck = $('.record-deck'), still = $('.record-deck img'), disc = $('.record-label svg'), arm = $('.record-arm');
  const title = $('.record-title'), artist = $('.record-artist'), fact = $('.record-fact'), note = $('.record-note'), sleeve = $('.record-sleeve');

  /* while the record player is off screen, a small spinning record stays in the corner to stop the music */
  const chip = document.createElement('button');
  chip.type = 'button'; chip.className = 'record-chip'; chip.hidden = true;
  chip.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="#14161b"/><g fill="none" stroke="#3a3f4a" stroke-width="1.4"><circle cx="50" cy="50" r="43"/><circle cx="50" cy="50" r="36"/><circle cx="50" cy="50" r="29"/></g><g transform="translate(28 28) scale(.44)">' + labels[root.dataset.record] + '</g></svg>';
  document.body.append(chip);

  let at = 0, state = 'idle', player = null, api = null, ready = false, misses = 0, visible = true, poll = 0, wake = 0;
  const playing = function () { return state === 'playing' || state === 'loading'; };

  function describe() {
    const s = songs[at], name = s[3] || s[1];
    title.textContent = s[1];
    if (s[3]) { title.setAttribute('role', 'img'); title.setAttribute('aria-label', s[3]); } else { title.removeAttribute('role'); title.removeAttribute('aria-label'); }
    artist.textContent = s[2];
    fact.textContent = t('fact');
    const label = playing() ? t('pause') : t('play').replace('%s', name).replace('%a', s[2]);
    root.querySelectorAll('[data-record-toggle]').forEach(function (b) { b.setAttribute('aria-label', label); });
    $('[data-record-step="-1"]').setAttribute('aria-label', t('prev'));
    $('[data-record-step="1"]').setAttribute('aria-label', t('next'));
    chip.setAttribute('aria-label', t('stop')); chip.title = t('stop');
    sleeve.setAttribute('aria-label', t('sleeve'));
    if (!note.hidden) say(note.dataset.kind);
  }
  function say(kind) {
    note.hidden = !kind; note.dataset.kind = kind || ''; note.textContent = kind ? t(kind) : '';
    if (kind === 'gone') { const a = document.createElement('a'); a.href = 'https://www.youtube.com/watch?v=' + songs[at][0]; a.target = '_blank'; a.rel = 'noopener'; a.textContent = t('open'); note.append(' ', a); }
  }

  /* ---- tonearm: 16 drawn positions. 0 at rest, 7 needle on the first groove, 15 near the label ---- */
  let frame = 0, goal = 0, walk = 0, drawn = false;
  function draw() { arm.style.backgroundPosition = (frame % 4) * 100 / 3 + '% ' + Math.floor(frame / 4) * 100 / 3 + '%'; }
  function move(to) {
    goal = to; if (!drawn) return;
    if (calm.matches) { frame = goal; draw(); return; }
    if (walk) return;
    walk = setInterval(function () { if (frame === goal) { clearInterval(walk); walk = 0; return; } frame += frame < goal ? 1 : -1; draw(); }, 68);
  }
  function fetchArm() {
    if (fetchArm.done) return; fetchArm.done = true;
    const a = new Image(), b = new Image(); a.src = here + 'arm.webp'; b.src = here + 'deck.webp';
    Promise.all([a.decode(), b.decode()]).then(function () {
      arm.style.backgroundImage = 'url("' + a.src + '")'; draw(); still.src = b.src; drawn = true; move(goal);
    }).catch(function () { fetchArm.done = false; });
  }

  /* ---- the record: 33 1/3 turns a minute, with the slow start and stop of a real one ---- */
  const turns = [disc, chip.firstElementChild].map(function (el) { const a = el.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 1800, iterations: Infinity }); a.pause(); return a; });
  let speed = 0, ramp = 0;
  function spin(on) {
    clearInterval(ramp);
    if (calm.matches) { turns.forEach(function (a) { a.pause(); }); return; }
    if (on) turns.forEach(function (a) { a.play(); });
    ramp = setInterval(function () {
      speed = Math.min(1, Math.max(0, speed + (on ? .09 : -.06)));
      turns.forEach(function (a) { a.playbackRate = Math.max(speed, .0001); });
      if (speed === (on ? 1 : 0)) { clearInterval(ramp); if (!on) turns.forEach(function (a) { a.pause(); }); }
    }, 40);
  }

  function set(next) {
    state = next;
    root.classList.toggle('is-playing', playing());
    document.documentElement.toggleAttribute('data-no-hover-sound', state === 'playing'); // no clicks over the song
    if (playing()) { move(Math.max(goal, 7)); } else { move(0); }
    spin(playing());
    chip.hidden = !(playing() && !visible);
    clearInterval(poll);
    if (state === 'playing') poll = setInterval(function () { const d = player.getDuration(), n = d ? player.getCurrentTime() / d : 0; move(7 + Math.min(8, Math.floor(n * 8.99))); }, 1500);
    describe();
  }

  /* ---- YouTube ---- */
  function loadApi() {
    return api || (api = new Promise(function (done, fail) {
      if (window.YT && window.YT.Player) return done();
      const before = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () { if (before) before(); done(); };
      const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = function () { api = null; s.remove(); fail(); };
      document.head.append(s);
    }));
  }
  function lost() { clearTimeout(wake); say('gone'); set('idle'); }
  function changed(event) {
    const S = window.YT.PlayerState;
    if (event.data === S.PLAYING) { clearTimeout(wake); misses = 0; say(''); set('playing'); }
    else if (event.data === S.PAUSED) set('paused');
    else if (event.data === S.ENDED) go(at + 1, true);
  }
  function start() {
    say(''); set('loading'); sleeve.hidden = false;
    requestAnimationFrame(function () { root.classList.add('is-open'); setTimeout(function () { sleeve.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }); }, 360); });
    clearTimeout(wake); wake = setTimeout(function () { if (state === 'loading') { say(player ? 'tap' : 'gone'); if (player) set('paused'); else set('idle'); } }, 9000);
    if (player && ready) { player.loadVideoById(songs[at][0]); return; }
    if (player) return;
    loadApi().then(function () {
      if (player) return;
      player = new window.YT.Player(sleeve.firstElementChild, {
        width: 200, height: 200, host: 'https://www.youtube-nocookie.com', videoId: songs[at][0],
        playerVars: { autoplay: 1, controls: 0, disablekb: 1, fs: 0, rel: 0, playsinline: 1, iv_load_policy: 3, origin: location.origin },
        events: {
          onReady: function (e) { ready = true; e.target.setVolume(root.hasAttribute('data-record-mute') ? 0 : 60); if (root.hasAttribute('data-record-mute')) e.target.mute(); e.target.getIframe().title = t('sleeve'); if (state === 'loading') e.target.playVideo(); },
          onStateChange: changed,
          onAutoplayBlocked: function () { clearTimeout(wake); say('tap'); set('paused'); },
          onError: function () { if (++misses < songs.length) go(at + 1, true); else lost(); }
        }
      });
    }).catch(lost);
  }
  function toggle() {
    fetchArm();
    if (state === 'playing') player.pauseVideo();
    else if (state === 'loading') { set('paused'); if (player && ready) player.pauseVideo(); }
    else if (state === 'paused' && player && ready && player.getPlayerState() === window.YT.PlayerState.PAUSED) { say(''); player.playVideo(); }
    else start();
  }
  function go(to, play) {
    at = (to + songs.length) % songs.length; goal = Math.min(goal, 7);
    if (play || playing()) { move(7); describe(); start(); }
    else { if (state === 'paused') state = 'idle'; describe(); }
  }

  root.addEventListener('click', function (event) {
    const step = event.target.closest('[data-record-step]');
    if (step) { fetchArm(); go(at + Number(step.dataset.recordStep)); return; }
    if (event.target.closest('[data-record-toggle]')) toggle();
  });
  chip.addEventListener('click', function () { if (playing()) toggle(); });
  /* the arm lifts a little when somebody is about to press it */
  ['pointerenter', 'focus'].forEach(function (name) { deck.addEventListener(name, function () { fetchArm(); if (!playing()) move(2); }); });
  ['pointerleave', 'blur'].forEach(function (name) { deck.addEventListener(name, function () { if (!playing()) move(0); }); });

  new IntersectionObserver(function (entries) { visible = entries[entries.length - 1].isIntersecting; chip.hidden = !(playing() && !visible); if (visible) fetchArm(); }).observe(deck);
  document.addEventListener('edge:lang', function () { Promise.resolve().then(describe); });
  describe();
  root.hidden = false;
})();
