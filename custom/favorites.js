/* Books, films, games and albums on Contact, as 3D objects to drag or click, in
   three views: a ring, a sphere and a flat table. Everything is drawn on one WebGL
   canvas; a hidden button per cover serves the keyboard and screen readers.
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
    ['film', "She's the Man", 'Andy Fickman', 2006, '#3d7f4b', wikiImage + '6/60/She%27s_the_man_poster.jpg', wiki + 'She%27s_the_Man'],
    ['album', 'Dónde están los ladrones?', 'Shakira', 1998, '#8c3a58', apple + 'Music115/v4/e5/6d/96/e56d9688-0239-7c8f-f907-7614c0f9860b/mzi.uffuznlo.jpg/500x500bb.jpg', album + 'dónde-están-los-ladrones/192682818'],
    ['book', 'The Lightning Thief', 'Rick Riordan', 2005, '#1d5f61', apple + 'Publication211/v4/1c/7a/e6/1c7ae68e-a0c7-5a15-0250-8ea580fb7dc9/1056002676.jpg/600x600bb.jpg', wiki + 'The_Lightning_Thief'],
    ['film', 'The Body', 'Quinn Shephard', 2026, '#3b1a20', wikiImage + '0/00/The_Body_Final_Poster.png', wiki + 'The_Body_(TV_series)'],
    ['album', 'Moon Music', 'Coldplay', 2024, '#2b3550', apple + 'Music211/v4/af/3c/0f/af3c0fe2-1c4f-8499-67a8-14a8e41fdbf8/5021732410535.jpg/500x500bb.jpg', album + 'moon-music/1751728791'],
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
  var canvas = root.querySelector('[data-fav-canvas]');
  var list = root.querySelector('[data-fav-list]');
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
  var drag = null, suppressClick = false, mouse = null, hovered = -1, focused = -1;
  var holdUntil = 0, onScreen = false, frame = 0, last = 0;

  // Width, height and depth of each kind, in --u.
  var shapes = { book: [200, 300, 30], film: [200, 300, 14], game: [200, 268, 16], album: [230, 230, 6] };
  var items = favorites.map(function (entry, index) {
    var node = document.createElement('button');
    var color = [1, 3, 5].map(function (at) { return parseInt(entry[4].slice(at, at + 2), 16) / 255; });
    node.type = 'button';
    node.tabIndex = -1;
    node.setAttribute('aria-label', entry[1] + ', ' + entry[2]);
    node.addEventListener('click', function () { turnTo(index); });
    node.addEventListener('focus', function () { focused = node.matches(':focus-visible') ? index : -1; wake(); });
    node.addEventListener('blur', function () { focused = -1; wake(); });
    list.append(node);
    return {
      node: node, kind: entry[0], shape: shapes[entry[0]], color: color,
      ink: color[0] * .3 + color[1] * .59 + color[2] * .11 > .62 ? '#1b2440' : '#fff',
      cover: null, crop: [1, 1], fade: 0, matrix: new Float32Array(16),
      // What moves by itself: closer, turned, tipped, opened (books), disc out (the rest).
      lift: 0, yaw: 0, roll: 0, open: 0, slide: 0
    };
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
      var line = [];
      kinds.forEach(function (kind) {
        favorites.forEach(function (entry, i) { if (entry[0] === kind) line.push(i); });
      });
      var length = Math.ceil(line.length / lines);
      while (line.length) rows.push({ square: kinds[0] === 'album', list: line.splice(0, length) });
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
    cells.forEach(function (cell) { cell.y -= size.table / 2; });
  }

  // Where each cover goes in each view: position, rotation, scale, and how much it faces the visitor (1 to -1).
  // The scene is tilted so the far side of the ring shows above, and raised to keep the front cover centered.
  var views = {
    ring: {
      scene: function () { return [13 * size.unit - size.radius * Math.sin(tilt * radians), -size.radius, -tilt]; },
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

  // Matrices as in CSS: x to the right, y down, z towards the visitor, all in px.
  // place() is translate, rotateY, rotateX, scale.
  function place(out, x, y, z, ry, rx, s) {
    var a = Math.cos(ry * radians), b = Math.sin(ry * radians), c = Math.cos(rx * radians), d = Math.sin(rx * radians);
    out[0] = a * s; out[1] = 0; out[2] = -b * s; out[3] = 0;
    out[4] = b * d * s; out[5] = c * s; out[6] = a * d * s; out[7] = 0;
    out[8] = b * c * s; out[9] = -d * s; out[10] = a * c * s; out[11] = 0;
    out[12] = x; out[13] = y; out[14] = z; out[15] = 1;
    return out;
  }
  function times(out, a, b) {
    for (var c = 0; c < 16; c += 4) {
      var x = b[c], y = b[c + 1], z = b[c + 2], w = b[c + 3];
      for (var r = 0; r < 4; r++) out[c + r] = a[r] * x + a[r + 4] * y + a[r + 8] * z + a[r + 12] * w;
    }
    return out;
  }
  function matrix() { return new Float32Array(16); }
  var sceneMatrix = matrix(), step1 = matrix(), step2 = matrix(), hinge = matrix(), part = matrix(), whole = matrix();

  // Drawing. One box is reused for every cover, spine, block of pages and disc.
  var gl = null, uniforms = null, blank = null, discs = null;
  var materials = { box: 0, lid: 1, paper: 2, leaf: 3, disc: 4 };
  var vertexCode = [
    'attribute vec3 position, normal; attribute vec2 uv; attribute float side;',
    'uniform mat4 model; uniform vec3 extent, lens;', // lens: 2 / width, 2 / height, distance
    'varying vec2 at; varying float face, light;',
    'void main() {',
    '  vec4 p = model * vec4(position * extent, 1.);',
    '  float far = lens.z - p.z;',
    '  gl_Position = vec4(p.x * lens.x * lens.z, -p.y * lens.y * lens.z, 1.0645 * far - 412.9, far);',
    '  light = .8 + .2 * clamp(normalize((model * vec4(normal, 0.)).xyz).z, 0., 1.);',
    '  at = uv; face = side;',
    '}'
  ].join('\n');
  var pixelCode = [
    'precision mediump float;',
    'uniform sampler2D cover, titles; uniform vec3 color; uniform vec2 crop, range; uniform vec4 state; uniform float fine;',
    'varying vec2 at; varying float face, light;',
    'void main() {', // state: material, how far the cover has faded in, line of the title, darkness
    '  float kind = state.x; vec3 c = color; float a = 1.;',
    '  if (kind < 1.5) {',
    '    if (face < .5) c = mix(color, texture2D(cover, (at - .5) * crop + .5).rgb, state.y);',
    '    else if (kind > .5 && face < 1.5) c = vec3(.937, .902, .824);',
    '    else if (state.z >= 0. && face > 1.5 && face < 2.5) {',
    '      vec4 t = texture2D(titles, vec2(at.y, (state.z + 1. - at.x) / range.y));',
    '      c = c * (1. - t.a) + t.rgb;',
    '    }',
    '  } else if (kind < 2.5) {',
    '    float across = face > 3.5 ? at.y : at.x;',
    '    c = face < .5 ? mix(vec3(.812, .765, .659), vec3(.957, .925, .859), min(1., at.x / .22))',
    '      : mix(vec3(.953, .918, .843), vec3(.851, .804, .706), smoothstep(.55, .75, abs(fract(across * range.x) - .5) * 2.) * fine);',
    '  } else if (kind < 3.5) {',
    '    c = mix(vec3(.835, .788, .686), vec3(.98, .96, .91), min(1., (range.x + at.x * range.y) / .4));',
    '  } else {',
    '    vec4 t = texture2D(cover, at); float r = length(at - .5) * 2.;',
    '    c = t.rgb / max(t.a, .001); a = t.a;',
    '    if (fine > .5) { c = mix(color, c, smoothstep(.235, .25, r)); a = (1. - smoothstep(.985, 1., r)) * smoothstep(.026, .036, r); }',
    '  }',
    '  c = mix(c * light, vec3(.047, .075, .153), state.w);',
    '  gl_FragColor = vec4(c * a, a);',
    '}'
  ].join('\n');

  function texture(source, mipmaps) {
    var made = gl.createTexture(), sharper = gl.getExtension('EXT_texture_filter_anisotropic');
    gl.bindTexture(gl.TEXTURE_2D, made);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmaps ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (mipmaps) gl.generateMipmap(gl.TEXTURE_2D);
    if (mipmaps && sharper) gl.texParameterf(gl.TEXTURE_2D, sharper.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    return made;
  }
  function sheet(width, height, paint) {
    var made = document.createElement('canvas');
    made.width = width;
    made.height = height;
    paint(made.getContext('2d'), width, height);
    return made;
  }
  // The titles on the spines of the books, one per line.
  function paintTitles() {
    var books = items.filter(function (item) { return item.kind === 'book'; });
    size.rows = books.length;
    return sheet(1024, books.length * 102, function (pen) {
      pen.textAlign = 'center';
      pen.textBaseline = 'middle';
      books.forEach(function (item, row) {
        var title = favorites[items.indexOf(item)][1], height = 42;
        item.row = row;
        do { pen.font = '700 ' + height-- + 'px system-ui, sans-serif'; } while (pen.measureText(title).width > 940);
        pen.fillStyle = item.ink;
        pen.fillText(title, 512, row * 102 + 52);
      });
    });
  }
  function stops(gradient, all) { all.forEach(function (stop) { gradient.addColorStop(stop[0], stop[1]); }); return gradient; }
  function paintRecord(pen, side) {
    var half = side / 2, clear = 'rgba(255,255,255,0)', shine = 'rgba(255,255,255,.2)';
    pen.fillStyle = '#17171a';
    pen.fillRect(0, 0, side, side);
    for (var r = half; r > half * .24; r -= 3) {
      pen.strokeStyle = Math.round(r / 3) % 2 ? '#29292e' : '#1b1b1f';
      pen.lineWidth = 1.5;
      pen.beginPath();
      pen.arc(half, half, r, 0, 7);
      pen.stroke();
    }
    pen.fillStyle = stops(pen.createConicGradient(.5, half, half), [[0, clear], [.06, shine], [.12, clear], [.5, clear], [.56, shine], [.62, clear], [1, clear]]);
    pen.fillRect(0, 0, side, side);
  }
  function paintDisc(pen, side) {
    var half = side / 2;
    pen.beginPath();
    pen.arc(half, half, half - 1, 0, 7);
    pen.arc(half, half, half * .125, 0, 7, true);
    pen.clip();
    pen.fillStyle = stops(pen.createConicGradient(-.96, half, half), [[0, '#dfe6f2'], [.04, '#fff'], [.09, '#b7c3da'], [.14, '#cbb8ea'], [.18, '#f0b7cf'], [.22, '#f7e0a8'],
      [.26, '#b9ecc9'], [.3, '#a8d3f7'], [.36, '#c3cde0'], [.44, '#eef3fb'], [.52, '#fff'], [.57, '#c9d3e4'], [.64, '#c5b4ea'], [.68, '#f3b9cc'], [.72, '#f6e3ad'],
      [.76, '#b6ecd0'], [.8, '#a9cdf5'], [.88, '#cfd8e8'], [1, '#dfe6f2']]);
    pen.fillRect(0, 0, side, side);
    pen.fillStyle = stops(pen.createRadialGradient(half, half, 0, half, half, half), [[0, '#eef3fd'], [.14, '#eef3fd'], [.15, '#aeb9d0'], [.3, '#aeb9d0'], [.31, '#f6f9ff'],
      [.32, '#f6f9ff'], [.33, '#8e9ab2'], [.37, '#8e9ab2'], [.38, 'rgba(142,154,178,0)'], [.96, 'rgba(228,235,249,0)'], [.97, '#e4ebf9'], [1, '#e4ebf9']]);
    pen.fillRect(0, 0, side, side);
  }

  function startDrawing() {
    gl = canvas.getContext('webgl2', { alpha: true, antialias: true });
    if (!gl) return false;
    var program = gl.createProgram();
    [[gl.VERTEX_SHADER, vertexCode], [gl.FRAGMENT_SHADER, pixelCode]].forEach(function (pair) {
      var shader = gl.createShader(pair[0]);
      gl.shaderSource(shader, pair[1]);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    });
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn('Favorites:', gl.getProgramInfoLog(program));
      gl = null;
      return false;
    }
    gl.useProgram(program);
    uniforms = {};
    ['model', 'extent', 'lens', 'cover', 'titles', 'color', 'crop', 'range', 'state', 'fine'].forEach(function (name) {
      uniforms[name] = gl.getUniformLocation(program, name);
    });

    // The box: front, back, left, right, top, bottom, each with its normal, right and down directions.
    var sides = [[[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
      [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]]];
    var points = [], order = [];
    sides.forEach(function (side, face) {
      [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(function (uv) {
        for (var k = 0; k < 3; k++) points.push(side[0][k] / 2 + side[1][k] * (uv[0] - .5) + side[2][k] * (uv[1] - .5));
        points.push(side[0][0], side[0][1], side[0][2], uv[0], uv[1], face);
      });
      [0, 1, 2, 0, 2, 3].forEach(function (corner) { order.push(face * 4 + corner); });
    });
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(order), gl.STATIC_DRAW);
    [['position', 3, 0], ['normal', 3, 12], ['uv', 2, 24], ['side', 1, 32]].forEach(function (entry) {
      var at = gl.getAttribLocation(program, entry[0]);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, entry[1], gl.FLOAT, false, 36, entry[2]);
    });
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    gl.uniform1i(uniforms.cover, 0);
    gl.uniform1i(uniforms.titles, 1);
    gl.activeTexture(gl.TEXTURE1);
    texture(paintTitles(), true);
    gl.activeTexture(gl.TEXTURE0);
    discs = { album: texture(sheet(512, 512, paintRecord), true), film: texture(sheet(512, 512, paintDisc), true) };
    discs.game = discs.film;
    blank = texture(sheet(1, 1, function () {}), false);
    items.forEach(function (item) { item.cover = null; item.fade = 0; });
    return true;
  }
  // Draws one box: x, y, z is its middle inside the given matrix.
  function box(base, x, y, z, width, height, depth, material, fade, row, dark, corners) {
    gl.uniformMatrix4fv(uniforms.model, false, times(whole, base, place(part, x, y, z, 0, 0, 1)));
    gl.uniform3f(uniforms.extent, width, height, depth);
    gl.uniform4f(uniforms.state, material, fade, row, dark);
    gl.drawElements(gl.TRIANGLES, corners || 36, gl.UNSIGNED_SHORT, 0);
  }
  // Loose pages: place in the book, angle, seconds per swing, start. They sway and curl by so
  // little that none of them goes through the cover or the block.
  var leaves = [[.17, 6, 2.6, .4], [.22, 1.5, 2.1, 1.3], [.28, -3.5, 2.9, 2.2], [.35, -8, 2.3, .9], [.42, -12, 3.2, 1.8]];
  function drawItem(item, pose, time) {
    var u = size.unit, w = item.shape[0] * u, h = item.shape[1] * u, d = item.shape[2] * u, m = item.matrix;
    var dark = .36 * (1 - pose.facing), open = item.open;
    gl.uniform3fv(uniforms.color, item.color);
    gl.uniform2fv(uniforms.crop, item.crop);
    gl.bindTexture(gl.TEXTURE_2D, item.cover || blank);
    if (item.kind !== 'book') { box(m, 0, 0, 0, w, h, d, materials.box, item.fade, -1, dark); return; }
    // A book: two boards and a spine around a block of pages. Opened, the front board and the
    // pages swing on the spine, and a few loose pages flutter between them.
    var board = 2.4 * u, left = -w / 2, inner = d - board * 2, block = inner * mix(1, .64, Math.min(1, open * 2));
    gl.uniform2f(uniforms.range, 0, size.rows);
    times(hinge, m, place(step1, left, 0, d / 2 - board / 2, open * -15, 0, 1));
    box(hinge, w / 2, 0, 0, w, h, board, materials.lid, item.fade, -1, dark);
    box(m, left + board / 2, 0, 0, board, h, d - .4 * u, materials.box, 0, item.row, dark);
    times(hinge, m, place(step1, left, 0, -d / 2 + board / 2, open * 9, 0, 1));
    box(hinge, w / 2, 0, 0, w, h, board, materials.box, 0, -1, dark);
    gl.uniform2f(uniforms.range, 9, 1);
    gl.uniform1f(uniforms.fine, Math.max(0, Math.min(1, pose.s * 1.6 * size.pixels - .6))); // no page lines where they are too small
    box(hinge, (w - 5 * u + board) / 2, 0, (board + block) / 2, w - 5 * u, h - 6 * u, block, materials.paper, 0, -1, dark);
    if (open < .03) return;
    var some = open / 1.2, length = (w - 6 * u) / 4;
    leaves.forEach(function (leaf) {
      var swing = time / 1000 / leaf[2] * Math.PI + leaf[3], curl = reducedMotion.matches ? 1 : Math.cos(swing) * 3;
      var angle = leaf[1] + (reducedMotion.matches ? 0 : Math.sin(swing) * 2) - curl * 1.5;
      times(hinge, m, place(step1, left + board / 2, 0, d * leaf[0], angle * some, 0, 1));
      // Each is four strips, so it bends while it moves.
      for (var k = 0; k < 4; k++) {
        gl.uniform2f(uniforms.range, k / 4, .25);
        box(hinge, length / 2, 0, 0, length + .6 * u, h - 6 * u, .5 * u, materials.leaf, 0, -1, dark);
        step2.set(hinge);
        times(hinge, step2, place(step1, length, 0, 0, curl * some, 0, 1));
      }
    });
  }
  // Slides out of its cover, turning: a record from its sleeve, a disc from its case.
  function drawDisc(item, pose) {
    var w = item.shape[0] * size.unit, record = item.kind === 'album', side = w * (record ? .94 : .9);
    var turn = (record ? 40 : 75) * item.slide * radians, a = Math.cos(turn), b = Math.sin(turn);
    gl.bindTexture(gl.TEXTURE_2D, discs[item.kind]);
    gl.uniform3fv(uniforms.color, item.color);
    gl.uniform1f(uniforms.fine, record ? 1 : 0);
    times(hinge, item.matrix, place(step1, w * (record ? .33 : .4) * item.slide, 0, 0, 0, 0, 1));
    step2.set([a, b, 0, 0, -b, a, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    box(times(step1, hinge, step2), 0, 0, 0, side, side, 0, materials.disc, 0, -1, .36 * (1 - pose.facing), 6);
  }

  function describe(index) {
    if (index === front) return;
    if (front >= 0) items[front].node.tabIndex = -1;
    front = index;
    items[index].node.tabIndex = 0;
    link.textContent = favorites[index][1];
    link.href = favorites[index][6];
    credit.textContent = favorites[index][2] + ' · ' + favorites[index][3];
  }
  // Where on a cover the mouse is: -1 to 1 from left to right and from top to bottom.
  function aim(item) {
    var points = corners(item).slice(0, 4);
    return [0, 1].map(function (axis) {
      var all = points.map(function (p) { return p[axis]; }), low = Math.min.apply(null, all), high = Math.max.apply(null, all);
      return Math.max(-1, Math.min(1, (mouse[axis] - low) / (high - low) * 2 - 1));
    });
  }
  // Moves the lifting, opening and sliding along. True while something still moves.
  // The cover in the middle and the one under the mouse open up: a book its pages, the rest
  // their disc. The one under the mouse also comes closer and leans to where the mouse is.
  function settle(dt) {
    var quick = reducedMotion.matches ? 1 : 1 - Math.exp(-dt * 8), slow = reducedMotion.matches ? 1 : 1 - Math.exp(-dt * 4.5), moving = false;
    function go(item, name, to, rate) {
      var gap = to - item[name];
      if (Math.abs(gap) < .004) { item[name] = to; return; }
      item[name] += gap * rate;
      moving = true;
    }
    items.forEach(function (item, i) {
      var first = i === front, touched = i === hovered || i === focused, book = item.kind === 'book', goal = [0, 0, 0];
      if (first && view === 'table') goal = book ? [150, -15, -6] : [150, -9, 0];
      else if (touched) goal = book ? [84, -12, -6] : [80, -10, 0];
      else if (first) goal = book ? [60, -12, -5] : [50, 0, 0];
      if (i === hovered && mouse && !reducedMotion.matches) {
        var lean = aim(item);
        goal[1] += lean[0] * 9;
        goal[2] -= lean[1] * 7;
      }
      go(item, 'lift', goal[0], quick);
      go(item, 'yaw', goal[1], quick);
      go(item, 'roll', goal[2], quick);
      go(item, 'open', book && (first || touched) ? 1.2 : 0, slow);
      go(item, 'slide', !book && (first || touched) ? 1 : 0, slow);
      go(item, 'fade', item.cover ? 1 : 0, slow);
    });
    return moving;
  }
  function render(time, dt) {
    var base = views[view].scene(), nearest = front, best = -2;
    if (morph < 1) base = base.map(function (value, k) { return mix(from.base[k], value, ease(morph)); });
    place(sceneMatrix, 0, base[0], base[1], 0, base[2], 1);
    items.forEach(function (item, i) {
      var pose = views[view].item(i, time);
      if (pose.facing > best) { best = pose.facing; nearest = i; }
      if (morph < 1) {
        var start = from[i], t = ease(Math.max(0, Math.min(1, morph * 1.35 - .35 * i / count)));
        pose = { x: mix(start.x, pose.x, t), y: mix(start.y, pose.y, t), z: mix(start.z, pose.z, t), s: mix(start.s, pose.s, t),
          ry: start.ry + wrap(pose.ry - start.ry) * t, rx: mix(start.rx, pose.rx, t), facing: mix(start.facing, pose.facing, t) };
      }
      shown[i] = pose;
    });
    shown.base = base;
    if (front < 0 || (view !== 'table' && morph === 1)) describe(nearest);
    var moving = settle(dt);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(uniforms.lens, 2 / size.width, 2 / size.height, size.lens);
    items.forEach(function (item, i) {
      var pose = shown[i];
      times(step2, sceneMatrix, place(step1, pose.x, pose.y, pose.z, pose.ry, pose.rx, pose.s));
      times(item.matrix, step2, place(step1, 0, 0, item.lift, item.yaw, item.roll, 1));
      drawItem(item, pose, time);
    });
    items.forEach(function (item, i) { if (item.slide > .02) drawDisc(item, shown[i]); });
    if (focused >= 0) frameFocus(items[focused]);
    return moving;
  }

  // Where the eight corners of a cover are on the stage.
  function corners(item) {
    var w = item.shape[0] * size.unit / 2, h = item.shape[1] * size.unit / 2, d = item.shape[2] * size.unit / 2, m = item.matrix, middle = stage.clientHeight / 2;
    return [[-w, -h, d], [w, -h, d], [w, h, d], [-w, h, d], [-w, -h, -d], [w, -h, -d], [w, h, -d], [-w, h, -d]].map(function (p) {
      var scale = size.lens / (size.lens - (m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]));
      return [(m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) * scale + size.width / 2, (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) * scale + middle];
    });
  }
  // The cover at a point of the stage, or -1.
  function pick(x, y) {
    var found = -1, nearest = -1e9;
    items.forEach(function (item, i) {
      if (item.matrix[14] <= nearest) return;
      var points = corners(item);
      var hit = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5]].some(function (side) {
        var sign = 0;
        return side.every(function (k, n) {
          var a = points[k], b = points[side[(n + 1) % 4]], turn = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
          if (!sign) sign = turn < 0 ? -1 : 1;
          return turn * sign >= 0;
        });
      });
      if (hit) { found = i; nearest = item.matrix[14]; }
    });
    return found;
  }
  // The focused button lies over its cover, so its outline frames it.
  function frameFocus(item) {
    var points = corners(item).slice(0, 4), xs = points.map(function (p) { return p[0]; }), ys = points.map(function (p) { return p[1]; });
    var left = Math.min.apply(null, xs), top = Math.min.apply(null, ys);
    item.node.style.cssText = 'left:' + left.toFixed(1) + 'px;top:' + top.toFixed(1) + 'px;width:' + (Math.max.apply(null, xs) - left).toFixed(1) +
      'px;height:' + (Math.max.apply(null, ys) - top).toFixed(1) + 'px';
  }

  function measure() {
    var unit = parseFloat(getComputedStyle(root).getPropertyValue('--u')), width = stage.clientWidth;
    if (!gl || !width) return;
    size.unit = unit;
    size.radius = 284 * unit * count / (2 * Math.PI);
    size.ball = Math.min(245 * unit, width * .4);
    size.small = size.ball / (490 * unit);
    size.lens = window.innerWidth <= 800 ? 1000 : 1300;
    layTable(width, unit);
    var heights = { ring: 440 * unit, sphere: size.ball * 1.56 + 120, table: size.table + 56 };
    stage.style.height = Math.round(heights[view]) + 'px';
    // Tall enough for every view, so a change of view never reallocates it.
    size.width = width;
    size.height = Math.round(Math.max(heights.ring, heights.sphere, heights.table) + 220);
    size.pixels = Math.min(window.devicePixelRatio || 1, width < 700 ? 2 : 1.5);
    var w = Math.round(width * size.pixels), h = Math.round(size.height * size.pixels);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    canvas.style.height = size.height + 'px';
    render(last, 0);
  }
  function tick(time) {
    frame = 0;
    if (!onScreen || document.hidden) { last = 0; return; }
    var dt = last ? Math.min(.05, (time - last) / 1000) : .016;
    last = time;
    if (morph < 1) morph = Math.min(1, morph + dt / 1.2);
    if (mouse && !drag) {
      hovered = pick(mouse[0], mouse[1]);
      stage.classList.toggle('is-pointing', hovered >= 0);
      // The table lies still, so there the cover under the mouse is the one described.
      if (view === 'table' && hovered >= 0) describe(hovered);
    }
    if (!drag && view !== 'table') {
      // After a drag, coast down to a slow turn. Hold still on keyboard focus, for a few
      // seconds after a click, and in the ring while the mouse is on a cover on the near side.
      var pointed = hovered >= 0 && shown[hovered].facing > 0;
      var still = reducedMotion.matches || time < holdUntil || focused >= 0 || (view === 'ring' && pointed);
      if (target !== null) {
        speed = (target - spin[view]) * 5;
        if (Math.abs(target - spin[view]) < .02 || reducedMotion.matches) { spin[view] = target; speed = 0; target = null; }
      } else {
        speed += ((still ? 0 : view === 'ring' || pointed ? -2.5 : -10) - speed) * Math.min(1, dt * 2.2);
        if (!still) pitchTarget = rest;
      }
      spin[view] += speed * dt;
      if (pitchTarget !== null) pitch += (pitchTarget - pitch) * (reducedMotion.matches ? 1 : Math.min(1, dt * 4));
    }
    var moving = render(time, dt);
    var flutters = !reducedMotion.matches && items.some(function (item) { return item.open > 0; });
    if (moving || flutters || morph < 1 || (view !== 'table' && (!reducedMotion.matches || drag || target !== null))) wake();
  }
  function wake() { if (!frame && gl) frame = requestAnimationFrame(tick); }
  function turnTo(index) {
    if (!gl) return;
    if (view === 'table') { describe(index); wake(); return; }
    holdUntil = performance.now() + 7000;
    target = spin[view] + wrap((view === 'ring' ? -index * step : -spots[index].lon) - spin[view]);
    pitchTarget = -spots[index].lat;
    wake();
  }
  function setView(next) {
    if (next === view || !gl) return;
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

  // Covers are decoded in the background and handed to the graphics card a few at a time.
  function fetchCover(index, again) {
    return fetch(favorites[index][5], { mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer' })
      .then(function (reply) { if (!reply.ok) throw Error(reply.status); return reply.blob(); })
      .then(function (blob) { return createImageBitmap(blob); })
      .catch(function () {
        if (again) return paintTitle(index);
        return new Promise(function (go) { setTimeout(go, 2500); }).then(function () { return fetchCover(index, true); });
      });
  }
  // Stands in for a cover that does not load: the title on the spine color.
  function paintTitle(index) {
    var item = items[index];
    return sheet(400, Math.round(400 * item.shape[1] / item.shape[0]), function (pen, width, height) {
      var lines = [''];
      pen.fillStyle = favorites[index][4];
      pen.fillRect(0, 0, width, height);
      pen.fillStyle = item.ink;
      pen.font = '700 40px system-ui, sans-serif';
      pen.textAlign = 'center';
      favorites[index][1].split(' ').forEach(function (word) {
        var longer = (lines[lines.length - 1] + ' ' + word).trim();
        if (pen.measureText(longer).width > 330) lines.push(word); else lines[lines.length - 1] = longer;
      });
      lines.forEach(function (text, n) { pen.fillText(text, width / 2, height / 2 + 14 + (n - (lines.length - 1) / 2) * 46); });
    });
  }
  function loadCovers() {
    var queue = items.map(function (item, i) { return i; });
    function next() {
      if (!queue.length) return;
      var index = queue.shift(), item = items[index];
      fetchCover(index).then(function (picture) {
        // Fill the cover and crop what is left over, like object-fit: cover.
        var ratio = picture.width / picture.height * item.shape[1] / item.shape[0];
        item.crop = ratio > 1 ? [1 / ratio, 1] : [1, ratio];
        item.cover = texture(picture, true);
        if (picture.close) picture.close();
        wake();
      }).finally(next);
    }
    for (var n = 0; n < 6; n++) next();
  }
  // Without WebGL the covers are a plain list.
  function showPlain() {
    stage.classList.add('is-plain');
    items.forEach(function (item, i) {
      var cover = new Image();
      cover.alt = '';
      cover.loading = 'lazy';
      cover.referrerPolicy = 'no-referrer';
      cover.src = favorites[i][5];
      item.node.append(cover);
      item.node.addEventListener('click', function () { describe(i); item.node.tabIndex = 0; });
    });
    describe(0);
    items.forEach(function (item) { item.node.tabIndex = 0; });
  }

  function spotOf(event) {
    var bounds = stage.getBoundingClientRect();
    return [event.clientX - bounds.left, event.clientY - bounds.top];
  }
  stage.addEventListener('pointerdown', function (event) {
    if (event.button || !gl) return;
    suppressClick = false;
    if (view !== 'table') drag = { id: event.pointerId, x: event.clientX, y: event.clientY, start: event.clientX, top: event.clientY, time: event.timeStamp, moved: false };
  });
  stage.addEventListener('pointermove', function (event) {
    if (event.pointerType === 'mouse') { mouse = spotOf(event); wake(); }
    if (!drag || event.pointerId !== drag.id) return;
    if (!drag.moved) {
      if (Math.max(Math.abs(event.clientX - drag.start), view === 'sphere' ? Math.abs(event.clientY - drag.top) : 0) < 6) return;
      drag.moved = suppressClick = true;
      target = pitchTarget = null;
      hovered = -1;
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
  stage.addEventListener('click', function (event) {
    if (suppressClick || !gl || event.target.closest('button')) return;
    var at = spotOf(event), index = pick(at[0], at[1]);
    if (index >= 0) turnTo(index);
  });
  stage.addEventListener('pointerleave', function () {
    mouse = null;
    hovered = -1;
    stage.classList.remove('is-pointing');
    wake();
  });
  list.addEventListener('keydown', function (event) {
    var move = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    var current = items.findIndex(function (item) { return item.node === event.target; });
    if (!move || current < 0 || !gl) return;
    event.preventDefault();
    var next = (current + move + count) % count;
    items[next].node.focus({ preventScroll: true });
    turnTo(next);
  });
  buttons.forEach(function (button) {
    button.addEventListener('click', function () { setView(button.dataset.favView); });
  });

  if (!startDrawing()) { showPlain(); return; }
  canvas.addEventListener('webglcontextlost', function (event) { event.preventDefault(); cancelAnimationFrame(frame); frame = -1; });
  canvas.addEventListener('webglcontextrestored', function () { frame = 0; if (startDrawing()) { loadCovers(); measure(); wake(); } });
  reducedMotion.addEventListener('change', wake);
  document.addEventListener('visibilitychange', wake);
  window.addEventListener('resize', measure);
  new ResizeObserver(function () { if (stage.clientWidth !== size.width) measure(); }).observe(stage);
  new IntersectionObserver(function (records) {
    onScreen = records[records.length - 1].isIntersecting;
    wake();
  }).observe(stage);
  // Fetch the covers only when the section is getting close.
  new IntersectionObserver(function (records, observer) {
    if (!records[records.length - 1].isIntersecting) return;
    observer.disconnect();
    loadCovers();
  }, { rootMargin: '900px 0px' }).observe(stage);
  measure();
})();
