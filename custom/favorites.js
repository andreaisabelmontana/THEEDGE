/* Books, films, games and albums on Contact, as 3D objects to drag or click, in
   three views: a ring, a sphere and a flat table.
   Ring layout, drag inertia and speed-driven spread are adapted from
   On-Scroll 3D Carousel by Codrops (MIT), github.com/codrops/3DCarousel.
   Licence: favorites-license.txt.

   To add something, add a line below, in the order it should appear:
   [kind, title, author / director / studio / artist, year, spine color, cover, link].
   Covers load from Apple and Wikipedia; if one fails, its title is shown on the spine color instead. */
(function () {
  var root = document.querySelector('#favorites');
  if (!root) return;

  var wikiImage = 'https://upload.wikimedia.org/wikipedia/en/';
  var apple = 'https://is1-ssl.mzstatic.com/image/thumb/';
  var wiki = 'https://en.wikipedia.org/wiki/';
  var album = 'https://music.apple.com/us/album/';
  var favorites = [
    ['book', 'Atmosphere', 'Taylor Jenkins Reid', 2025, '#1d2c5e', apple + 'Publication211/v4/7f/2a/ce/7f2acebb-f6d9-8ff7-9327-e02c60d9752c/9780593158722.d.jpg/600x600bb.jpg', wiki + 'Atmosphere_(novel)'],
    ['film', 'Everything Everywhere All at Once', 'Daniel Kwan and Daniel Scheinert', 2022, '#7d2430', wikiImage + '1/1e/Everything_Everywhere_All_at_Once.jpg', wiki + 'Everything_Everywhere_All_at_Once'],
    ['album', 'Rumours', 'Fleetwood Mac', 1977, '#d8cdb4', apple + 'Music124/v4/4d/13/ba/4d13bac3-d3d5-7581-2c74-034219eadf2b/081227970949.jpg/500x500bb.jpg', album + 'rumours/594061854'],
    ['book', 'The Secret History', 'Donna Tartt', 1992, '#2b2623', apple + 'Publication123/v4/f8/8f/49/f88f4945-faf4-fa0e-c2ae-1242cc9fa53e/9780307765697.d.jpg/600x600bb.jpg', wiki + 'The_Secret_History'],
    ['film', 'Spirited Away', 'Hayao Miyazaki', 2001, '#7c3b34', wikiImage + 'd/db/Spirited_Away_Japanese_poster.png', wiki + 'Spirited_Away'],
    ['album', 'OK Computer', 'Radiohead', 1997, '#d1dde5', apple + 'Music116/v4/07/60/ba/0760ba0f-148c-b18f-d0ff-169ee96f3af5/634904078164.png/500x500bb.jpg', album + 'ok-computer/1097861387'],
    ['book', 'Just Kids', 'Patti Smith', 2010, '#3a3631', apple + 'Publication/91/bf/23/mzi.ensiwmrf.jpg/600x600bb.jpg', wiki + 'Just_Kids'],
    ['game', 'The Last of Us Remastered', 'Naughty Dog', 2014, '#1c4ea1', wikiImage + '4/46/Video_Game_Cover_-_The_Last_of_Us.jpg', wiki + 'The_Last_of_Us'],
    ['album', 'So Tonight That I Might See', 'Mazzy Star', 1993, '#37304a', apple + 'Music116/v4/0f/03/ea/0f03ead1-d1eb-27fd-0734-b257b515692f/13UABIM59278.rgb.jpg/500x500bb.jpg', album + 'so-tonight-that-i-might-see/1440848808'],
    ['book', 'This Is How You Lose the Time War', 'Amal El-Mohtar and Max Gladstone', 2019, '#8fb4bd', apple + 'Publication123/v4/fc/5d/d5/fc5dd585-bd79-d439-479e-12c4e638d41b/9781534431010.jpg/600x600bb.jpg', wiki + 'This_Is_How_You_Lose_the_Time_War'],
    ['film', 'Portrait of a Lady on Fire', 'Céline Sciamma', 2019, '#2c3b36', wikiImage + 'c/cb/Portrait_of_a_Lady_on_Fire.jpg', wiki + 'Portrait_of_a_Lady_on_Fire'],
    ['album', 'Un Verano Sin Ti', 'Bad Bunny', 2022, '#d9744f', apple + 'Music112/v4/3e/04/eb/3e04ebf6-370f-f59d-ec84-2c2643db92f1/196626945068.jpg/500x500bb.jpg', album + 'un-verano-sin-ti/1622045624'],
    ['book', 'How to Speak Machine', 'John Maeda', 2019, '#2c2d3f', apple + 'Publication123/v4/9e/ae/a3/9eaea3e7-b380-1963-a8cc-cdcf6344e61e/9780399564437.d.jpg/600x600bb.jpg', 'https://howtospeakmachine.com/'],
    ['film', 'Spider-Man: Into the Spider-Verse', 'Bob Persichetti, Peter Ramsey and Rodney Rothman', 2018, '#1b2748', wikiImage + 'f/fa/Spider-Man_Into_the_Spider-Verse_poster.png', wiki + 'Spider-Man:_Into_the_Spider-Verse'],
    ['album', 'Random Access Memories', 'Daft Punk', 2013, '#17191a', apple + 'Music115/v4/e8/43/5f/e8435ffa-b6b9-b171-40ab-4ff3959ab661/886443919266.jpg/500x500bb.jpg', album + 'random-access-memories/617154241'],
    ['book', 'The Wild Robot', 'Peter Brown', 2016, '#39543f', apple + 'Publication123/v4/4a/b6/5c/4ab65c7a-613a-2a27-4a80-704e227411ca/9780316382014.jpg/600x600bb.jpg', wiki + 'The_Wild_Robot'],
    ['film', 'Finding Nemo', 'Andrew Stanton', 2003, '#16507a', wikiImage + '2/29/Finding_Nemo.jpg', wiki + 'Finding_Nemo'],
    ['album', 'songs', 'Adrianne Lenker', 2020, '#b9a183', apple + 'Music125/v4/70/f0/a6/70f0a6a5-cd71-9da2-174b-41927d331cdd/cover.jpg/500x500bb.jpg', album + 'songs/1526437437'],
    ['book', 'How Not to Be Wrong', 'Jordan Ellenberg', 2014, '#c9c4b8', apple + 'Publication30/v4/cf/2c/12/cf2c12d2-f82b-4239-32d2-c29df7e1aa42/9780698163843.jpg/600x600bb.jpg', wiki + 'How_Not_to_Be_Wrong'],
    ['film', 'How to Train Your Dragon', 'Dean DeBlois and Chris Sanders', 2010, '#25364d', wikiImage + '9/99/How_to_Train_Your_Dragon_Poster.jpg', wiki + 'How_to_Train_Your_Dragon_(2010_film)'],
    ['album', 'The Rise and Fall of a Midwest Princess', 'Chappell Roan', 2023, '#8f2f4d', apple + 'Music126/v4/42/a0/c5/42a0c5e6-6b98-f1f9-7d6b-6d6c61aba562/23UMGIM84225.rgb.jpg/500x500bb.jpg', album + 'the-rise-and-fall-of-a-midwest-princess/1707412988'],
    ['book', 'The Seven Husbands of Evelyn Hugo', 'Taylor Jenkins Reid', 2017, '#14534a', apple + 'Publication126/v4/1e/f4/8b/1ef48b3d-5a62-27a5-2853-0ed8dffe46d4/9781501139246.jpg/600x600bb.jpg', wiki + 'The_Seven_Husbands_of_Evelyn_Hugo'],
    ['film', 'Bend It Like Beckham', 'Gurinder Chadha', 2002, '#a33a2c', wikiImage + '1/1c/Bend_It_Like_Beckham_movie.jpg', wiki + 'Bend_It_Like_Beckham'],
    ['album', 'Dónde están los ladrones?', 'Shakira', 1998, '#8c3a58', apple + 'Music115/v4/e5/6d/96/e56d9688-0239-7c8f-f907-7614c0f9860b/mzi.uffuznlo.jpg/500x500bb.jpg', album + 'dónde-están-los-ladrones/192682818'],
    ['book', 'The Lightning Thief', 'Rick Riordan', 2005, '#1d5f61', apple + 'Publication211/v4/1c/7a/e6/1c7ae68e-a0c7-5a15-0250-8ea580fb7dc9/1056002676.jpg/600x600bb.jpg', wiki + 'The_Lightning_Thief'],
    ['film', 'The Body', 'Quinn Shephard', 2026, '#3b1a20', wikiImage + '0/00/The_Body_Final_Poster.png', wiki + 'The_Body_(TV_series)'],
    ['album', 'How to Save a Life', 'The Fray', 2005, '#4a2f20', apple + 'Music124/v4/1a/6c/0f/1a6c0f8b-0156-3428-93af-fae481fac7d9/dj.jmgcmbga.jpg/500x500bb.jpg', album + 'how-to-save-a-life/385629502'],
    ['book', 'From the Mixed-Up Files of Mrs. Basil E. Frankweiler', 'E. L. Konigsburg', 1967, '#8d1a1f', apple + 'Publication118/v4/73/4d/fc/734dfc8a-3714-694f-7334-a8c97fd4bedb/9781442431263.jpg/600x600bb.jpg', wiki + 'From_the_Mixed-Up_Files_of_Mrs._Basil_E._Frankweiler'],
    ['film', 'Mamma Mia!', 'Phyllida Lloyd', 2008, '#1f6fae', wikiImage + '9/95/Mamma_Mia_%282008%29_US_poster.jpg', wiki + 'Mamma_Mia!_(film)'],
    ['album', 'you seem pretty sad for a girl so in love', 'Olivia Rodrigo', 2026, '#84a0ac', apple + 'Music211/v4/b9/92/51/b9925128-dac6-2cef-5674-d5ebbe1a4e83/26UMGIM75556.rgb.jpg/500x500bb.jpg', album + 'you-seem-pretty-sad-for-a-girl-so-in-love/6779097512'],
    ['book', 'Steal Like an Artist', 'Austin Kleon', 2012, '#17171a', apple + 'Publication122/v4/6c/8f/70/6c8f709c-47bc-d570-af3f-cb3eef8a5b1b/9780761171256.jpg/600x600bb.jpg', wiki + 'Steal_Like_an_Artist'],
    ['game', 'Super Mario Galaxy', 'Nintendo', 2007, '#e9edf4', wikiImage + '7/76/SuperMarioGalaxy.jpg', wiki + 'Super_Mario_Galaxy'],
    ['album', 'Blonde', 'Frank Ocean', 2016, '#e4e2dc', apple + 'Music115/v4/bb/45/68/bb4568f3-68cd-619d-fbcb-4e179916545d/BlondCover-Final.jpg/500x500bb.jpg', album + 'blonde/1146195596'],
    ['book', 'Beautiful World, Where Are You', 'Sally Rooney', 2021, '#2f6fb3', apple + 'Publication116/v4/91/81/1e/91811e3a-772e-11d7-2668-4e88774d38d3/9780374602611.jpg/600x600bb.jpg', wiki + 'Beautiful_World,_Where_Are_You'],
    ['film', 'Legally Blonde', 'Robert Luketic', 2001, '#c9578c', wikiImage + 'b/be/Legally_Blonde_film_poster.png', wiki + 'Legally_Blonde'],
    ['album', 'Sweetener', 'Ariana Grande', 2018, '#c9b7a6', apple + 'Music125/v4/70/53/76/705376dc-d0dc-6945-7fb2-415038e3aafa/18UMGIM36925.rgb.jpg/500x500bb.jpg', album + 'sweetener/1399202900'],
    ['film', 'Avatar: The Last Airbender', 'Michael Dante DiMartino and Bryan Konietzko', 2005, '#7a3b1e', wikiImage + '9/9b/Avatar-_The_Last_Airbender_Book_1_DVD.jpg', wiki + 'Avatar:_The_Last_Airbender']
  ];

  var stage = root.querySelector('[data-fav-stage]');
  var scene = root.querySelector('[data-fav-ring]');
  var link = root.querySelector('[data-fav-link]');
  var credit = root.querySelector('[data-fav-credit]');
  var buttons = Array.from(root.querySelectorAll('[data-fav-view]'));
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var count = favorites.length, step = 360 / count, tilt = 7.5, rest = -8, radians = Math.PI / 180;
  var view = 'ring', front = -1;
  var spin = { ring: 0, sphere: 0 }, speed = 0, target = null; // degrees, degrees per second
  var pitch = rest, pitchTarget = null; // how far the sphere is tipped
  var size = {}, spots = [], cells = [];
  var shown = [], from = null, morph = 1; // a change of view blends from what was on screen
  var drag = null, suppressClick = false, hovered = null, holdUntil = 0, onScreen = false, frame = 0, last = 0;

  // The heading counts the covers, so its number stays right when the list changes.
  var heading = root.querySelector('#favorites-title');
  function countCovers() { heading.textContent = heading.textContent.replace(/\d+/, count); }
  document.addEventListener('edge:lang', countCovers);
  countCovers();

  function element(className, text) {
    var node = document.createElement('div');
    node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  var items = favorites.map(function (entry, index) {
    var node = element('fav-item is-' + entry[0]), box = element('fav-box'), cover = new Image();
    node.setAttribute('role', 'button');
    node.setAttribute('aria-label', entry[1] + ', ' + entry[2]);
    node.style.setProperty('--spine', entry[4]);
    function face(side) { return element('fav-face fav-' + side, side === 'spine' || side === 'front' ? entry[1] : ''); }
    var lid = entry[0] === 'book' ? element('fav-lid') : box;
    if (lid !== box) {
      // A book stands slightly open: pages on the back cover, loose ones, then the front cover.
      var pages = element('fav-pages');
      pages.append.apply(pages, ['back', 'top', 'bottom', 'edge', 'page'].map(face));
      box.append(face('spine'), pages);
      for (var leaf = 0; leaf < 5; leaf++) box.append(element('fav-leaf'));
      lid.append(face('inside'), face('front'));
      box.append(lid);
    } else {
      box.append(element('fav-disc')); // a record, or the disc of a film or game
      box.append.apply(box, ['back', 'top', 'bottom', 'edge', 'spine', 'front'].map(face));
    }
    cover.alt = '';
    cover.draggable = false;
    cover.referrerPolicy = 'no-referrer';
    cover.addEventListener('error', function () { cover.remove(); });
    cover.dataset.src = entry[5];
    lid.lastChild.append(cover);
    node.append(box);
    node.addEventListener('click', function () { if (!suppressClick) turnTo(index); });
    return node;
  });

  function wrap(degrees) { return ((degrees + 180) % 360 + 360) % 360 - 180; }
  function mix(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2; }

  // Five rows around the sphere, with fewer covers towards the poles.
  (function () {
    var rows = [64, 32, 0, -32, -64], share = rows.map(function (lat) { return Math.cos(lat * radians); });
    var total = share.reduce(function (sum, part) { return sum + part; }), sum = 0, start = 0;
    rows.forEach(function (lat, row) {
      sum += share[row];
      var end = Math.round(count * sum / total);
      for (var i = start; i < end; i++) spots[i] = { lat: lat, lon: (i - start + row % 2 / 2) * 360 / (end - start) };
      start = end;
    });
  })();
  // One line each for books, films with games, and albums; two on narrow screens.
  // Every line is as wide as the longest one, so both edges stay straight.
  function layTable(width, unit) {
    var lines = width < 1000 ? 2 : 1, gap = width < 620 ? 8 : 14, rows = [], y = 0;
    [['book'], ['film', 'game'], ['album']].forEach(function (kinds) {
      var list = [];
      kinds.forEach(function (kind) {
        favorites.forEach(function (entry, i) { if (entry[0] === kind) list.push(i); });
      });
      var length = Math.ceil(list.length / lines);
      while (list.length) rows.push({ square: kinds[0] === 'album', list: list.splice(0, length) });
    });
    var most = Math.max.apply(null, rows.map(function (row) { return row.list.length; }));
    var full = Math.min(width - (width < 620 ? 32 : 96), most * 200 * unit * (lines === 1 ? .5 : .42) + (most - 1) * gap);
    rows.forEach(function (row) {
      var cell = (full - (row.list.length - 1) * gap) / row.list.length, height = row.square ? cell : cell * 1.5;
      var scale = cell / (200 * unit) / (row.square ? 1.15 : 1);
      row.list.forEach(function (i, place) {
        cells[i] = { x: place * (cell + gap) + (cell - full) / 2, y: y + height / 2, s: scale };
      });
      y += height + gap * 1.6;
    });
    size.table = y - gap * 1.6;
    cells.forEach(function (place) { place.y -= size.table / 2; });
  }
  function measure() {
    var unit = parseFloat(getComputedStyle(root).getPropertyValue('--u')), width = stage.clientWidth;
    size.radius = 284 * unit * count / (2 * Math.PI);
    size.ball = Math.min(245 * unit, width * .4);
    size.small = size.ball / (490 * unit);
    layTable(width, unit);
    stage.style.height = view === 'ring' ? '' : Math.round(view === 'sphere' ? size.ball * 1.56 + 120 : size.table + 56) + 'px';
    render(last);
  }

  // Where each cover goes in each view: position, rotation, scale, and how much it faces the visitor (1 to -1).
  var views = {
    ring: {
      scene: function () { return [-size.radius * Math.sin(tilt * radians), -size.radius, -tilt]; },
      item: function (i, time) {
        var turn = wrap(i * step + spin.ring), far = size.radius + Math.min(120, Math.abs(speed) * 1.2);
        var bob = reducedMotion.matches ? 0 : Math.sin(time / 1500 + i * 1.7) * 9;
        return { x: Math.sin(turn * radians) * far, y: bob, z: Math.cos(turn * radians) * far,
          ry: turn + Math.max(-18, Math.min(18, speed * .2)), rx: 0, s: 1, facing: Math.cos(turn * radians) };
      }
    },
    sphere: {
      scene: function () { return [0, -size.ball, pitch]; },
      item: function (i) {
        var lat = spots[i].lat, lon = wrap(spots[i].lon + spin.sphere), tip = pitch * radians;
        var up = Math.sin(lat * radians), out = Math.cos(lat * radians) * Math.cos(lon * radians);
        return { x: size.ball * Math.cos(lat * radians) * Math.sin(lon * radians), y: -size.ball * up, z: size.ball * out,
          ry: lon, rx: lat, s: size.small, facing: out * Math.cos(tip) - up * Math.sin(tip) };
      }
    },
    table: {
      scene: function () { return [0, 0, 0]; },
      item: function (i) { return { x: cells[i].x, y: cells[i].y, z: 0, ry: 0, rx: 0, s: cells[i].s, facing: 1 }; }
    }
  };
  function describe(index) {
    if (index === front) return;
    front = index;
    link.textContent = favorites[index][1];
    link.href = favorites[index][6];
    credit.textContent = favorites[index][2] + ' · ' + favorites[index][3];
    items.forEach(function (node, i) {
      node.tabIndex = i === index ? 0 : -1;
      node.classList.toggle('is-front', i === index);
    });
  }
  function render(time) {
    var place = views[view], base = place.scene(), nearest = front, best = -2;
    if (morph < 1) base = base.map(function (value, k) { return mix(from.base[k], value, ease(morph)); });
    // Tilted so the far side of the ring shows above; raised to keep the front cover centered.
    scene.style.transform = 'translate3d(0,' + base[0].toFixed(1) + 'px,' + base[1].toFixed(1) + 'px) rotateX(' + base[2].toFixed(2) + 'deg)';
    shown.base = base;
    items.forEach(function (node, i) {
      var pose = place.item(i, time);
      if (pose.facing > best) { best = pose.facing; nearest = i; }
      if (morph < 1) {
        var start = from[i], t = ease(Math.max(0, Math.min(1, morph * 1.35 - .35 * i / count)));
        pose = { x: mix(start.x, pose.x, t), y: mix(start.y, pose.y, t), z: mix(start.z, pose.z, t), s: mix(start.s, pose.s, t),
          ry: start.ry + wrap(pose.ry - start.ry) * t, rx: mix(start.rx, pose.rx, t), facing: mix(start.facing, pose.facing, t) };
      }
      shown[i] = pose;
      node.style.transform = 'translate3d(' + pose.x.toFixed(1) + 'px,' + pose.y.toFixed(1) + 'px,' + pose.z.toFixed(1) + 'px) rotateY(' +
        pose.ry.toFixed(2) + 'deg) rotateX(' + pose.rx.toFixed(2) + 'deg) scale3d(' + [pose.s, pose.s, pose.s].map(function (s) { return s.toFixed(4); }) + ')';
      node.style.setProperty('--dim', (.36 * (1 - pose.facing)).toFixed(3));
      if (favorites[i][0] === 'book') node.classList.toggle('is-open', view === 'table' ? i === front : pose.facing > .7);
    });
    if (front < 0 || (view !== 'table' && morph === 1)) describe(nearest);
  }
  function tick(time) {
    frame = 0;
    if (!onScreen || document.hidden) { last = 0; return; }
    var dt = last ? Math.min(.05, (time - last) / 1000) : .016;
    last = time;
    if (morph < 1) morph = Math.min(1, morph + dt / 1.2);
    if (!drag && view !== 'table') {
      // After a drag, coast down to a slow turn. Hold still on keyboard focus, for a few
      // seconds after a click, and in the ring while the pointer is on the front cover.
      var still = reducedMotion.matches || time < holdUntil || root.querySelector('.fav-item:focus-visible') ||
        (view === 'ring' && hovered && hovered === items[front]);
      if (target !== null) {
        speed = (target - spin[view]) * 5;
        if (Math.abs(target - spin[view]) < .02 || reducedMotion.matches) { spin[view] = target; speed = 0; target = null; }
      } else {
        speed += ((still ? 0 : view === 'ring' ? -2.5 : -10) - speed) * Math.min(1, dt * 2.2);
        if (!still) pitchTarget = rest;
      }
      spin[view] += speed * dt;
      if (pitchTarget !== null) pitch += (pitchTarget - pitch) * (reducedMotion.matches ? 1 : Math.min(1, dt * 4));
    }
    render(time);
    if (morph < 1 || (view !== 'table' && (!reducedMotion.matches || drag || target !== null))) wake();
  }
  function wake() { if (!frame) frame = requestAnimationFrame(tick); }
  function turnTo(index) {
    if (view === 'table') { describe(index); render(last); return; }
    holdUntil = performance.now() + 7000;
    target = spin[view] + wrap((view === 'ring' ? -index * step : -spots[index].lon) - spin[view]);
    pitchTarget = -spots[index].lat;
    wake();
  }
  function setView(next) {
    if (next === view) return;
    from = shown.slice();
    from.base = shown.base;
    morph = reducedMotion.matches ? 1 : 0;
    view = next;
    speed = holdUntil = 0;
    target = pitchTarget = null;
    // The cover in front stays in front.
    if (view === 'ring') spin.ring = -front * step;
    if (view === 'sphere') { spin.sphere = -spots[front].lon; pitch = -spots[front].lat; }
    stage.dataset.view = view;
    buttons.forEach(function (button) { button.setAttribute('aria-pressed', String(button.dataset.favView === view)); });
    measure();
    wake();
  }

  stage.addEventListener('pointerdown', function (event) {
    if (event.button) return;
    suppressClick = false;
    if (view !== 'table') drag = { id: event.pointerId, x: event.clientX, y: event.clientY, start: event.clientX, top: event.clientY, time: event.timeStamp, moved: false };
  });
  stage.addEventListener('pointermove', function (event) {
    if (!drag || event.pointerId !== drag.id) return;
    if (!drag.moved) {
      if (Math.max(Math.abs(event.clientX - drag.start), view === 'sphere' ? Math.abs(event.clientY - drag.top) : 0) < 6) return;
      drag.moved = suppressClick = true;
      target = pitchTarget = null;
      stage.setPointerCapture(drag.id);
      stage.classList.add('is-dragging');
    }
    var turn = 180 / (Math.PI * (view === 'ring' ? size.radius : size.ball));
    var delta = (event.clientX - drag.x) * turn;
    var dt = Math.max(.004, (event.timeStamp - drag.time) / 1000);
    spin[view] += delta;
    if (view === 'sphere') pitch = Math.max(-64, Math.min(64, pitch - (event.clientY - drag.y) * turn));
    speed += (Math.max(-160, Math.min(160, delta / dt)) - speed) * .4;
    drag.x = event.clientX;
    drag.y = event.clientY;
    drag.time = event.timeStamp;
    wake();
  });
  function release(event) {
    if (!drag || event.pointerId !== drag.id) return;
    if (!drag.moved || event.timeStamp - drag.time > 90 || reducedMotion.matches) speed = 0;
    drag = null;
    stage.classList.remove('is-dragging');
    wake();
  }
  // On window: the stage only captures the pointer once a drag starts.
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  stage.addEventListener('pointerover', function (event) {
    hovered = event.pointerType === 'mouse' ? event.target.closest('.fav-item') : null;
    // The table lies still, so there the cover under the mouse is the one described.
    if (view === 'table' && hovered) { describe(items.indexOf(hovered)); render(last); }
  });
  stage.addEventListener('pointerleave', function () { hovered = null; });
  scene.addEventListener('keydown', function (event) {
    var move = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    var current = items.indexOf(event.target);
    if (!move || current < 0) return;
    event.preventDefault();
    var next = (current + move + count) % count;
    items[next].focus({ preventScroll: true });
    turnTo(next);
  });
  buttons.forEach(function (button) {
    button.addEventListener('click', function () { setView(button.dataset.favView); });
  });
  reducedMotion.addEventListener('change', wake);
  document.addEventListener('visibilitychange', wake);
  window.addEventListener('resize', measure);
  new IntersectionObserver(function (records) {
    onScreen = records[records.length - 1].isIntersecting;
    wake();
  }).observe(stage);
  // Fetch the covers only when the section is getting close.
  new IntersectionObserver(function (records, observer) {
    if (!records[records.length - 1].isIntersecting) return;
    observer.disconnect();
    root.querySelectorAll('img[data-src]').forEach(function (cover) { cover.src = cover.dataset.src; });
  }, { rootMargin: '900px 0px' }).observe(stage);

  scene.append.apply(scene, items);
  measure();
})();
