/* Books, films and albums on Contact: one ring of 3D objects to drag or click.
   Ring layout, drag inertia and speed-driven spread are adapted from
   On-Scroll 3D Carousel by Codrops (MIT), github.com/codrops/3DCarousel.

   To add something, add a line below, in the order it should appear:
   [kind, title, author / director / artist, year, spine color, cover, link].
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
    ['album', 'In Rainbows', 'Radiohead', 2007, '#1c1a1d', apple + 'Music126/v4/dd/50/c7/dd50c790-99ac-d3d0-5ab8-e3891fb8fd52/634904032463.png/500x500bb.jpg', album + 'in-rainbows/1109714933'],
    ['book', 'Just Kids', 'Patti Smith', 2010, '#3a3631', apple + 'Publication/91/bf/23/mzi.ensiwmrf.jpg/600x600bb.jpg', wiki + 'Just_Kids'],
    ['film', 'Portrait of a Lady on Fire', 'Céline Sciamma', 2019, '#2c3b36', wikiImage + 'c/cb/Portrait_of_a_Lady_on_Fire.jpg', wiki + 'Portrait_of_a_Lady_on_Fire'],
    ['album', 'So Tonight That I Might See', 'Mazzy Star', 1993, '#37304a', apple + 'Music116/v4/0f/03/ea/0f03ead1-d1eb-27fd-0734-b257b515692f/13UABIM59278.rgb.jpg/500x500bb.jpg', album + 'so-tonight-that-i-might-see/1440848808'],
    ['film', 'Spider-Man: Into the Spider-Verse', 'Bob Persichetti, Peter Ramsey and Rodney Rothman', 2018, '#1b2748', wikiImage + 'f/fa/Spider-Man_Into_the_Spider-Verse_poster.png', wiki + 'Spider-Man:_Into_the_Spider-Verse'],
    ['book', 'This Is How You Lose the Time War', 'Amal El-Mohtar and Max Gladstone', 2019, '#8fb4bd', apple + 'Publication123/v4/fc/5d/d5/fc5dd585-bd79-d439-479e-12c4e638d41b/9781534431010.jpg/600x600bb.jpg', wiki + 'This_Is_How_You_Lose_the_Time_War'],
    ['album', 'Un Verano Sin Ti', 'Bad Bunny', 2022, '#d9744f', apple + 'Music112/v4/3e/04/eb/3e04ebf6-370f-f59d-ec84-2c2643db92f1/196626945068.jpg/500x500bb.jpg', album + 'un-verano-sin-ti/1622045624'],
    ['film', 'WALL-E', 'Andrew Stanton', 2008, '#4a3423', wikiImage + '4/4c/WALL-E_poster.jpg', wiki + 'WALL-E'],
    ['book', 'The Wild Robot', 'Peter Brown', 2016, '#39543f', apple + 'Publication123/v4/4a/b6/5c/4ab65c7a-613a-2a27-4a80-704e227411ca/9780316382014.jpg/600x600bb.jpg', wiki + 'The_Wild_Robot'],
    ['album', 'songs', 'Adrianne Lenker', 2020, '#b9a183', apple + 'Music125/v4/70/f0/a6/70f0a6a5-cd71-9da2-174b-41927d331cdd/cover.jpg/500x500bb.jpg', album + 'songs/1526437437'],
    ['film', 'Bend It Like Beckham', 'Gurinder Chadha', 2002, '#a33a2c', wikiImage + '1/1c/Bend_It_Like_Beckham_movie.jpg', wiki + 'Bend_It_Like_Beckham'],
    ['album', 'The Rise and Fall of a Midwest Princess', 'Chappell Roan', 2023, '#8f2f4d', apple + 'Music126/v4/42/a0/c5/42a0c5e6-6b98-f1f9-7d6b-6d6c61aba562/23UMGIM84225.rgb.jpg/500x500bb.jpg', album + 'the-rise-and-fall-of-a-midwest-princess/1707412988'],
    ['book', 'How Not to Be Wrong', 'Jordan Ellenberg', 2014, '#c9c4b8', apple + 'Publication30/v4/cf/2c/12/cf2c12d2-f82b-4239-32d2-c29df7e1aa42/9780698163843.jpg/600x600bb.jpg', wiki + 'How_Not_to_Be_Wrong'],
    ['film', 'How to Train Your Dragon', 'Dean DeBlois and Chris Sanders', 2010, '#25364d', wikiImage + '9/99/How_to_Train_Your_Dragon_Poster.jpg', wiki + 'How_to_Train_Your_Dragon_(2010_film)'],
    ['album', 'Currents', 'Tame Impala', 2015, '#5b3b78', apple + 'Music115/v4/a8/2e/b4/a82eb490-f30a-a321-461a-0383c88fec95/15UMGIM23316.rgb.jpg/500x500bb.jpg', album + 'currents/1440838039'],
    ['film', 'Monsters, Inc.', 'Pete Docter', 2001, '#2f6b86', wikiImage + '6/63/Monsters_Inc.JPG', wiki + 'Monsters,_Inc.'],
    ['book', 'The Seven Husbands of Evelyn Hugo', 'Taylor Jenkins Reid', 2017, '#14534a', apple + 'Publication126/v4/1e/f4/8b/1ef48b3d-5a62-27a5-2853-0ed8dffe46d4/9781501139246.jpg/600x600bb.jpg', wiki + 'The_Seven_Husbands_of_Evelyn_Hugo'],
    ['album', 'GUTS', 'Olivia Rodrigo', 2023, '#4b2c72', apple + 'Music116/v4/9e/0d/17/9e0d17e0-c068-fbd9-fd85-610cc87c86aa/23UMGIM71511.rgb.jpg/500x500bb.jpg', album + 'guts/1694767605'],
    ['film', 'Black Swan', 'Darren Aronofsky', 2010, '#1d1b1c', wikiImage + '6/68/Black_Swan_poster.jpg', wiki + 'Black_Swan_(film)'],
    ['album', 'att.', 'Young Miko', 2024, '#3b3440', wikiImage + 'e/e6/Att._%28album%29.jpg', wiki + 'Att._(album)'],
    ['book', 'Steal Like an Artist', 'Austin Kleon', 2012, '#17171a', apple + 'Publication122/v4/6c/8f/70/6c8f709c-47bc-d570-af3f-cb3eef8a5b1b/9780761171256.jpg/600x600bb.jpg', wiki + 'Steal_Like_an_Artist'],
    ['film', 'Finding Nemo', 'Andrew Stanton', 2003, '#16507a', wikiImage + '2/29/Finding_Nemo.jpg', wiki + 'Finding_Nemo'],
    ['album', 'eternal sunshine', 'Ariana Grande', 2024, '#a8453c', apple + 'Music112/v4/2e/88/88/2e8888ad-a0cf-eece-70a7-1ff81377a3ab/24UMGIM00198.rgb.jpg/500x500bb.jpg', album + 'eternal-sunshine/1725913366']
  ];

  var stage = root.querySelector('[data-fav-stage]');
  var ring = root.querySelector('[data-fav-ring]');
  var link = root.querySelector('[data-fav-link]');
  var credit = root.querySelector('[data-fav-credit]');
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var tilt = 7.5, step = 360 / favorites.length, radius = 0, front = -1;
  var angle = 0, speed = 0, target = null; // degrees, degrees per second
  var drag = null, suppressClick = false, hovering = false, onScreen = false, frame = 0, last = 0;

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
    if (entry[0] === 'album') box.append(element('fav-record'));
    ['back', 'top', 'bottom', 'edge', 'spine', 'front'].forEach(function (side) {
      box.append(element('fav-face fav-' + side, side === 'spine' || side === 'front' ? entry[1] : ''));
    });
    cover.alt = '';
    cover.draggable = false;
    cover.referrerPolicy = 'no-referrer';
    cover.addEventListener('error', function () { cover.remove(); });
    cover.dataset.src = entry[5];
    box.lastChild.append(cover);
    node.append(box);
    node.addEventListener('click', function () { if (!suppressClick) turnTo(index); });
    return node;
  });

  function wrap(degrees) { return ((degrees + 180) % 360 + 360) % 360 - 180; }
  function measure() {
    radius = items[0].offsetWidth * 1.42 * items.length / (2 * Math.PI);
    render(0);
  }
  function describe(index) {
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
    var spread = Math.min(120, Math.abs(speed) * 1.2);
    var lean = Math.max(-18, Math.min(18, speed * .2));
    // Tilted so the far side shows above; raised to keep the front cover centered.
    ring.style.transform = 'translate3d(0,' + -radius * Math.sin(tilt * Math.PI / 180) + 'px,' + -radius + 'px) rotateX(' + -tilt + 'deg)';
    items.forEach(function (node, i) {
      var turn = wrap(i * step + angle);
      var bob = reducedMotion.matches ? 0 : Math.sin(time / 1500 + i * 1.7) * 9;
      node.style.transform = 'rotateY(' + turn.toFixed(2) + 'deg) translate3d(0,' + bob.toFixed(1) + 'px,' + (radius + spread).toFixed(1) + 'px) rotateY(' + lean.toFixed(1) + 'deg)';
      node.style.setProperty('--dim', (.72 * (1 - Math.cos(turn * Math.PI / 180)) / 2).toFixed(3));
    });
    var nearest = ((Math.round(-angle / step) % items.length) + items.length) % items.length;
    if (nearest !== front) describe(nearest);
  }
  function tick(time) {
    frame = 0;
    if (!onScreen || document.hidden) { last = 0; return; }
    var dt = last ? Math.min(.05, (time - last) / 1000) : .016;
    last = time;
    if (!drag) {
      if (target !== null) {
        speed = (target - angle) * 5;
        if (Math.abs(target - angle) < .02 || reducedMotion.matches) { angle = target; speed = 0; target = null; }
      } else {
        // After a drag, coast down to a slow turn; hold still under the pointer or focus.
        var still = hovering || reducedMotion.matches || root.querySelector(':focus-visible');
        speed += ((still ? 0 : -2.5) - speed) * Math.min(1, dt * 2.2);
      }
      angle += speed * dt;
    }
    render(time);
    if (!reducedMotion.matches || drag || target !== null) wake();
  }
  function wake() { if (!frame) frame = requestAnimationFrame(tick); }
  function turnTo(index) {
    target = angle + wrap(-index * step - angle);
    wake();
  }

  stage.addEventListener('pointerdown', function (event) {
    if (event.button) return;
    suppressClick = false;
    drag = { id: event.pointerId, x: event.clientX, start: event.clientX, time: event.timeStamp, moved: false };
  });
  stage.addEventListener('pointermove', function (event) {
    if (!drag || event.pointerId !== drag.id) return;
    if (!drag.moved) {
      if (Math.abs(event.clientX - drag.start) < 6) return;
      drag.moved = suppressClick = true;
      target = null;
      stage.setPointerCapture(drag.id);
      stage.classList.add('is-dragging');
    }
    var delta = (event.clientX - drag.x) * 180 / (Math.PI * radius);
    var dt = Math.max(.004, (event.timeStamp - drag.time) / 1000);
    angle += delta;
    speed += (Math.max(-160, Math.min(160, delta / dt)) - speed) * .4;
    drag.x = event.clientX;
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
  stage.addEventListener('pointerenter', function (event) { hovering = event.pointerType === 'mouse'; });
  stage.addEventListener('pointerleave', function () { hovering = false; });
  ring.addEventListener('keydown', function (event) {
    var move = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    var current = items.indexOf(event.target);
    if (!move || current < 0) return;
    event.preventDefault();
    var next = (current + move + items.length) % items.length;
    items[next].focus({ preventScroll: true });
    turnTo(next);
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

  ring.append.apply(ring, items);
  measure();
})();
