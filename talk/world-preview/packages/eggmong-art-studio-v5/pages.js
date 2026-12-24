/* ============================================================
   EGGMONG ART STUDIO — content pack (v4)
   - 16 kid-friendly colors with English speech data
   - 9 official EGGMONG buddies
   - 31 coloring pages: 9 official character line art + 22 kid
     favorites (raster bucket-fill pages) in 7 filter groups
   - 10 trace pages (dotted guide strokes + colored picture previews)
   Everything is plain data so Kim (김실장) can port pages to the
   JSON schema in README.md.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- geometry helpers (trace pages + previews) ---------- */
  function eggD(cx, cy, rx, ry) {
    // egg: slightly narrower on top, rounder on bottom
    return (
      'M ' + cx + ' ' + (cy - ry) +
      ' C ' + (cx + rx * 0.62) + ' ' + (cy - ry) + ', ' + (cx + rx) + ' ' + (cy - ry * 0.52) + ', ' + (cx + rx) + ' ' + (cy + ry * 0.05) +
      ' C ' + (cx + rx) + ' ' + (cy + ry * 0.72) + ', ' + (cx + rx * 0.56) + ' ' + (cy + ry) + ', ' + cx + ' ' + (cy + ry) +
      ' C ' + (cx - rx * 0.56) + ' ' + (cy + ry) + ', ' + (cx - rx) + ' ' + (cy + ry * 0.72) + ', ' + (cx - rx) + ' ' + (cy + ry * 0.05) +
      ' C ' + (cx - rx) + ' ' + (cy - ry * 0.52) + ', ' + (cx - rx * 0.62) + ' ' + (cy - ry) + ', ' + cx + ' ' + (cy - ry) + ' Z'
    );
  }
  function capsuleD(x1, y1, x2, y2, r) {
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / L, ny = dx / L;
    var ax1 = x1 + nx * r, ay1 = y1 + ny * r, ax2 = x2 + nx * r, ay2 = y2 + ny * r;
    var bx2 = x2 - nx * r, by2 = y2 - ny * r, bx1 = x1 - nx * r, by1 = y1 - ny * r;
    return 'M ' + ax1 + ' ' + ay1 + ' L ' + ax2 + ' ' + ay2 +
      ' A ' + r + ' ' + r + ' 0 0 1 ' + bx2 + ' ' + by2 +
      ' L ' + bx1 + ' ' + by1 +
      ' A ' + r + ' ' + r + ' 0 0 1 ' + ax1 + ' ' + ay1 + ' Z';
  }

  /* ---------- E = {k:'e'} ellipse, R = rounded rect, P = svg path ---------- */
  function E(cx, cy, rx, ry) { return { k: 'e', cx: cx, cy: cy, rx: rx, ry: ry }; }
  function R(x, y, w, h, r) { return { k: 'r', x: x, y: y, w: w, h: h, r: r }; }
  function P(d) { return { k: 'p', d: d }; }

  /* ============================================================
     COLORS — 16 colors. "say" is what the English voice reads out.
     ============================================================ */
  var COLORS = [
    { id: 'red',       name: 'Red',        ko: '빨강',   hex: '#FF4B4B', say: 'Red!',        cheer: 'Yay! Bright red!' },
    { id: 'orange',    name: 'Orange',     ko: '주황',   hex: '#FF9A1F', say: 'Orange!',     cheer: 'Orange like a juicy orange!' },
    { id: 'yellow',    name: 'Yellow',     ko: '노랑',   hex: '#FFDD3C', say: 'Yellow!',     cheer: 'Yellow like sunshine!' },
    { id: 'green',     name: 'Green',      ko: '초록',   hex: '#39C75C', say: 'Green!',      cheer: 'Green! Like a happy leaf!' },
    { id: 'teal',      name: 'Teal',       ko: '청록',   hex: '#24C7B6', say: 'Teal!',       cheer: 'Teal! Cool and splashy!' },
    { id: 'skyblue',   name: 'Sky blue',   ko: '하늘',   hex: '#45B8F5', say: 'Sky blue!',   cheer: 'Sky blue! So pretty!' },
    { id: 'blue',      name: 'Blue',       ko: '파랑',   hex: '#3D6BFF', say: 'Blue!',       cheer: 'Blue! Like the deep sea!' },
    { id: 'purple',    name: 'Purple',     ko: '보라',   hex: '#8B5CF6', say: 'Purple!',     cheer: 'Purple! Magic color!' },
    { id: 'pink',      name: 'Pink',       ko: '분홍',   hex: '#FF6FB5', say: 'Pink!',       cheer: 'Pink! Sweet as candy!' },
    { id: 'brown',     name: 'Brown',      ko: '갈색',   hex: '#A0673A', say: 'Brown!',      cheer: 'Brown! Warm as chocolate!' },
    { id: 'black',     name: 'Black',      ko: '검정',   hex: '#222B3A', say: 'Black!',      cheer: 'Black! So bold!' },
    { id: 'gray',      name: 'Gray',       ko: '회색',   hex: '#9AA6B8', say: 'Gray!',       cheer: 'Gray! Like a little cloud!' },
    { id: 'white',     name: 'White',      ko: '하양',   hex: '#FFFFFF', say: 'White!',      cheer: 'White! Soft as snow!' },
    { id: 'lightpink', name: 'Light pink', ko: '연분홍', hex: '#FFC2DD', say: 'Light pink!', cheer: 'Light pink! So soft!' },
    { id: 'lightblue', name: 'Light blue', ko: '연하늘', hex: '#BFE6FF', say: 'Light blue!', cheer: 'Light blue! Like a cloud!' },
    { id: 'peach',     name: 'Peach',      ko: '복숭아', hex: '#FFD3A8', say: 'Peach!',      cheer: 'Peach! Yummy color!' }
  ];

  /* ============================================================
     BUDDIES — 9 official EGGMONG characters (same names/roles as eggmong.net)
     ============================================================ */
  var BUDDIES = [
    { id: 'eggmong',    name: 'Eggmong',    ko: '에그몽',   role: 'Friendly leader',  hi: "Hi friend! I'm Eggmong! Let's make a masterpiece!" },
    { id: 'bemong',     name: 'Bemong',     ko: '베몽',     role: 'Rainbow scarf',    hi: "Hello! Bemong here! Let's paint rainbow colors!" },
    { id: 'qumong',     name: 'Qumong',     ko: '큐몽',     role: 'Pink bow',         hi: "Hi! I'm Qumong! Let's make something cute!" },
    { id: 'raramong',   name: 'Raramong',   ko: '라라몽',   role: 'Music fairy',      hi: "La la la! I'm Raramong! Let's draw with happy music!" },
    { id: 'shumong',    name: 'Shumong',    ko: '슈몽',     role: 'Flying robot',     hi: "Beep boop! Shumong is ready to fly and draw!" },
    { id: 'jjamong',    name: 'Jjamong',    ko: '짜몽',     role: 'Curious builder',  hi: "Hi hi! I'm Jjamong! Let's build a colorful picture!" },
    { id: 'byeolsarang',name: 'Byeolsarang',ko: '별사랑',   role: 'Star friend',      hi: "Twinkle twinkle! I'm Byeolsarang! Let's shine with art!" },
    { id: 'tamong',     name: 'Tamong',     ko: '타몽',     role: 'Flying bus',       hi: "Vroom vroom! Tamong is driving to Art Studio!" },
    { id: 'rocco',      name: 'Rocco',      ko: '로꼬',     role: 'Smiley robot',     hi: "Hello! Rocco here! Let's color something smiley!" }
  ];

  /* ============================================================
     COLORING PAGE GROUPS — filter chips on the Coloring Book picker.
     Counts (All / Character / ...) are computed live from COLORING
     by app.js, so adding a page only needs its `group` id below.
     ============================================================ */
  var COLORING_GROUPS = [
    { id: 'all',       label: 'All' },
    { id: 'character', label: 'Character' },
    { id: 'vehicle',   label: 'Vehicle' },
    { id: 'animal',    label: 'Animal' },
    { id: 'ocean',     label: 'Ocean & Dino' },
    { id: 'food',      label: 'Food' },
    { id: 'fantasy',   label: 'Fantasy' },
    { id: 'nature',    label: 'Nature' }
  ];

  /* ============================================================
     COLORING PAGES (31) — raster bucket-fill pages.
     type: 'raster' — image is a 800×800 white-paper line-art PNG
     (assets/pages/*.png): 9 official EGGMONG friends + 22 kid
     favorites (vehicles, animals, ocean & dino, food, fantasy, nature).
     The app turns the ink lines into the fill barrier, keeps them on top
     with multiply, and counts the big enclosed regions for progress.
     `group` links each page to a COLORING_GROUPS filter chip.
     ============================================================ */
  var COLORING = [
    /* ---------- Character (9) — official EGGMONG friends ---------- */
    { id: 'c01-eggmong',    type: 'raster', group: 'character', image: 'assets/pages/c01-eggmong.png',
      title: 'Eggmong Says Hi!', subtitle: 'My official EGGMONG buddy', category: 'EGGMONG Friends', badge: 'Character', buddy: 'eggmong', theme: 'default', sayObj: 'Eggmong', sayName: 'Eggmong', cheer: 'Yay! Eggmong loves your art!' },
    { id: 'c02-bemong',     type: 'raster', group: 'character', image: 'assets/pages/c02-bemong.png',
      title: "Bemong's Rainbow Scarf", subtitle: 'Color the big rainbow scarf!', category: 'EGGMONG Friends', badge: 'Character', buddy: 'bemong', theme: 'default', sayObj: 'Bemong', sayName: 'Bemong', cheer: 'Wonderful! Bemong loves rainbow colors!' },
    { id: 'c03-qumong',     type: 'raster', group: 'character', image: 'assets/pages/c03-qumong.png',
      title: "Qumong's Pink Bow", subtitle: 'A big bow and a polka-dot collar!', category: 'EGGMONG Friends', badge: 'Character', buddy: 'qumong', theme: 'default', sayObj: 'Qumong', sayName: 'Qumong', cheer: 'So cute! Qumong is so happy!' },
    { id: 'c04-raramong',   type: 'raster', group: 'character', image: 'assets/pages/c04-raramong.png',
      title: "Raramong's Heart Wand", subtitle: 'A magic heart wand and wings!', category: 'EGGMONG Friends', badge: 'Character', buddy: 'raramong', theme: 'castle', sayObj: 'Raramong', sayName: 'Raramong', cheer: 'La la la! What a magical picture!' },
    { id: 'c05-shumong',    type: 'raster', group: 'character', image: 'assets/pages/c05-shumong.png',
      title: "Shumong's Sky Flight", subtitle: 'A flying robot with a star wand!', category: 'EGGMONG Friends', badge: 'Character', buddy: 'shumong', theme: 'city', sayObj: 'Shumong', sayName: 'Shumong', cheer: 'Beep boop! Shumong flies high with you!' },
    { id: 'c06-jjamong',    type: 'raster', group: 'character', image: 'assets/pages/c06-jjamong.png',
      title: "Jjamong's Builder Day", subtitle: 'A polka-dot cap and big green gloves!', category: 'EGGMONG Friends', badge: 'Character', buddy: 'jjamong', theme: 'default', sayObj: 'Jjamong', sayName: 'Jjamong', cheer: 'Great job! Jjamong says high five!' },
    { id: 'c07-byeolsarang',type: 'raster', group: 'character', image: 'assets/pages/c07-byeolsarang.png',
      title: "Byeolsarang's Star Night", subtitle: 'A star wand and a twirly skirt!', category: 'EGGMONG Friends', badge: 'Character', buddy: 'byeolsarang', theme: 'castle', sayObj: 'Byeolsarang', sayName: 'Byeolsarang', cheer: 'Twinkle twinkle! You are a star!' },
    { id: 'c08-tamong',     type: 'raster', group: 'character', image: 'assets/pages/c08-tamong.png',
      title: 'Tamong the Flying Bus', subtitle: 'Beep beep! Color the happy flying bus!', category: 'EGGMONG Friends', badge: 'Character', buddy: 'tamong', theme: 'city', sayObj: 'Tamong', sayName: 'Tamong', cheer: 'Vroom vroom! Tamong is ready to fly!' },
    { id: 'c09-rocco',      type: 'raster', group: 'character', image: 'assets/pages/c09-rocco.png',
      title: "Rocco's Smiley Day", subtitle: 'Say hello to smiley robot Rocco!', category: 'EGGMONG Friends', badge: 'Character', buddy: 'rocco', theme: 'city', sayObj: 'Rocco', sayName: 'Rocco', cheer: 'Beep! Rocco thinks you are amazing!' },

    /* ---------- Vehicle (5) ---------- */
    { id: 'c10-police',     type: 'raster', group: 'vehicle', image: 'assets/pages/c10-police.png',
      title: 'Zoom-Zoom Police Car', subtitle: 'Wee-woo! Color the happy police car!', category: 'Vehicle', badge: 'Vehicle', buddy: 'tamong', theme: 'city', sayObj: 'a police car', sayName: 'police car', cheer: "Wee-woo! Let's zoom to the rescue!" },
    { id: 'c12-firetruck',  type: 'raster', group: 'vehicle', image: 'assets/pages/c12-firetruck.png',
      title: 'Happy Fire Truck', subtitle: 'Wee-oo! Color the smiling fire truck!', category: 'Vehicle', badge: 'Vehicle', buddy: 'tamong', theme: 'city', sayObj: 'a fire truck', sayName: 'fire truck', cheer: 'Wee-oo! What a brave fire truck!' },
    { id: 'c13-airplane',   type: 'raster', group: 'vehicle', image: 'assets/pages/c13-airplane.png',
      title: 'Smiling Airplane', subtitle: 'Fly high in the fluffy clouds!', category: 'Vehicle', badge: 'Vehicle', buddy: 'shumong', theme: 'city', sayObj: 'an airplane', sayName: 'airplane', cheer: "Woohoo! Let's fly up in the sky!" },
    { id: 'c14-train',      type: 'raster', group: 'vehicle', image: 'assets/pages/c14-train.png',
      title: 'Choo-Choo Train', subtitle: 'Chugga-chugga! Color the happy train!', category: 'Vehicle', badge: 'Vehicle', buddy: 'tamong', theme: 'city', sayObj: 'a train', sayName: 'train', cheer: 'Choo-choo! All aboard the color train!' },
    { id: 'c15-sailboat',   type: 'raster', group: 'vehicle', image: 'assets/pages/c15-sailboat.png',
      title: 'Sunny Sailboat', subtitle: 'Sail the big blue waves!', category: 'Vehicle', badge: 'Vehicle', buddy: 'eggmong', theme: 'ocean', sayObj: 'a sailboat', sayName: 'sailboat', cheer: "Aye aye! Let's sail across the sea!" },

    /* ---------- Animal (5) ---------- */
    { id: 'c16-puppy',      type: 'raster', group: 'animal', image: 'assets/pages/c16-puppy.png',
      title: 'Happy Puppy', subtitle: 'A waggy tail and a big smile!', category: 'Animal', badge: 'Animal', buddy: 'eggmong', theme: 'garden', sayObj: 'a puppy', sayName: 'puppy', cheer: 'Woof woof! What a happy puppy!' },
    { id: 'c17-bunny',      type: 'raster', group: 'animal', image: 'assets/pages/c17-bunny.png',
      title: 'Fluffy Bunny', subtitle: 'A fluffy bunny with a yummy carrot!', category: 'Animal', badge: 'Animal', buddy: 'qumong', theme: 'garden', sayObj: 'a bunny', sayName: 'bunny', cheer: 'Hop hop! What a fluffy bunny!' },
    { id: 'c18-elephant',   type: 'raster', group: 'animal', image: 'assets/pages/c18-elephant.png',
      title: 'Baby Elephant', subtitle: 'Splash! A happy little elephant!', category: 'Animal', badge: 'Animal', buddy: 'shumong', theme: 'default', sayObj: 'an elephant', sayName: 'elephant', cheer: 'Splash! What a sweet baby elephant!' },
    { id: 'c19-lion',       type: 'raster', group: 'animal', image: 'assets/pages/c19-lion.png',
      title: 'Friendly Lion', subtitle: 'Meet the smiling lion cub!', category: 'Animal', badge: 'Animal', buddy: 'jjamong', theme: 'default', sayObj: 'a lion', sayName: 'lion', cheer: 'Roar! What a friendly lion!' },
    { id: 'c20-unicorn',    type: 'raster', group: 'animal', image: 'assets/pages/c20-unicorn.png',
      title: 'Magical Unicorn', subtitle: 'A rainbow mane and a magic horn!', category: 'Animal', badge: 'Animal', buddy: 'byeolsarang', theme: 'garden', sayObj: 'a unicorn', sayName: 'unicorn', cheer: "Magical! Let's ride the rainbow!" },

    /* ---------- Ocean & Dino (4) ---------- */
    { id: 'c11-dino',       type: 'raster', group: 'ocean', image: 'assets/pages/c11-dino.png',
      title: 'Dino Roars Hello!', subtitle: 'A friendly baby dino and a spotted egg!', category: 'Dinosaurs', badge: 'Dino', buddy: 'jjamong', theme: 'dino', sayObj: 'a dino', sayName: 'dino', cheer: 'ROAR! What a cool dinosaur!' },
    { id: 'c21-whale',      type: 'raster', group: 'ocean', image: 'assets/pages/c21-whale.png',
      title: 'Smiling Whale', subtitle: 'A big blue whale spouts a fountain!', category: 'Ocean & Dino', badge: 'Ocean', buddy: 'bemong', theme: 'ocean', sayObj: 'a whale', sayName: 'whale', cheer: 'Wow! What a big splashy whale!' },
    { id: 'c22-turtle',     type: 'raster', group: 'ocean', image: 'assets/pages/c22-turtle.png',
      title: 'Sea Turtle Friend', subtitle: 'Swim along with a shell-pattern turtle!', category: 'Ocean & Dino', badge: 'Ocean', buddy: 'eggmong', theme: 'ocean', sayObj: 'a turtle', sayName: 'turtle', cheer: 'Splash! What a speedy sea turtle!' },
    { id: 'c23-trex',       type: 'raster', group: 'ocean', image: 'assets/pages/c23-trex.png',
      title: 'Friendly T-Rex', subtitle: 'A smiling dino with little arms!', category: 'Ocean & Dino', badge: 'Dino', buddy: 'jjamong', theme: 'dino', sayObj: 'a T-Rex', sayName: 'T-Rex', cheer: 'ROAR! What a cool dinosaur!' },

    /* ---------- Food (3) ---------- */
    { id: 'c24-icecream',   type: 'raster', group: 'food', image: 'assets/pages/c24-icecream.png',
      title: 'Double Ice Cream', subtitle: 'Two happy scoops on a cone!', category: 'Food', badge: 'Food', buddy: 'qumong', theme: 'party', sayObj: 'an ice cream', sayName: 'ice cream', cheer: "Yummy! Let's have a sweet party!" },
    { id: 'c25-cupcake',    type: 'raster', group: 'food', image: 'assets/pages/c25-cupcake.png',
      title: 'Sweet Cupcake', subtitle: 'Swirly frosting and a cherry on top!', category: 'Food', badge: 'Food', buddy: 'raramong', theme: 'party', sayObj: 'a cupcake', sayName: 'cupcake', cheer: 'Yummy! That cupcake looks delicious!' },
    { id: 'c26-fruits',     type: 'raster', group: 'food', image: 'assets/pages/c26-fruits.png',
      title: 'Yummy Fruit Basket', subtitle: 'Fill the basket with fruity colors!', category: 'Food', badge: 'Food', buddy: 'bemong', theme: 'party', sayObj: 'a fruit basket', sayName: 'fruit basket', cheer: 'Yum yum! So many fruity colors!' },

    /* ---------- Fantasy (3) ---------- */
    { id: 'c27-castle',     type: 'raster', group: 'fantasy', image: 'assets/pages/c27-castle.png',
      title: 'Princess Castle', subtitle: 'Towers, flags and a rainbow sky!', category: 'Fantasy', badge: 'Fantasy', buddy: 'byeolsarang', theme: 'castle', sayObj: 'a castle', sayName: 'castle', cheer: 'Wow! Welcome to the magic castle!' },
    { id: 'c28-rocket',     type: 'raster', group: 'fantasy', image: 'assets/pages/c28-rocket.png',
      title: 'Space Rocket', subtitle: 'Blast off to the moon and stars!', category: 'Fantasy', badge: 'Fantasy', buddy: 'shumong', theme: 'space', sayObj: 'a rocket', sayName: 'rocket', cheer: "Amazing! Let's fly to the moon!" },
    { id: 'c29-robot',      type: 'raster', group: 'fantasy', image: 'assets/pages/c29-robot.png',
      title: 'Cute Robot Buddy', subtitle: 'Beep boop! Meet your robot friend!', category: 'Fantasy', badge: 'Fantasy', buddy: 'rocco', theme: 'city', sayObj: 'a robot', sayName: 'robot', cheer: 'Beep boop! What a cool robot friend!' },

    /* ---------- Nature (2) ---------- */
    { id: 'c30-rainbow',    type: 'raster', group: 'nature', image: 'assets/pages/c30-rainbow.png',
      title: 'Rainbow & Happy Sun', subtitle: 'Color a big rainbow and smiling sun!', category: 'Nature', badge: 'Nature', buddy: 'bemong', theme: 'garden', sayObj: 'a rainbow', sayName: 'rainbow', cheer: "Beautiful! Let's find the rainbow's gold!" },
    { id: 'c31-butterfly',  type: 'raster', group: 'nature', image: 'assets/pages/c31-butterfly.png',
      title: 'Butterfly & Flowers', subtitle: 'A pretty butterfly above the flowers!', category: 'Nature', badge: 'Nature', buddy: 'raramong', theme: 'garden', sayObj: 'a butterfly', sayName: 'butterfly', cheer: 'So pretty! Fly in the garden!' }
  ];

  /* ============================================================
     TRACE PAGES (10) — dotted guide strokes sampled into points.
     Each page has:
       preview.fills — the finished, colored picture (vector shapes):
                       the picker thumbnail + a faint ghost behind
                       the dots inside the tracing editor
       guides        — big, simple dotted strokes (4–7 per page) the
                       child traces; 80% covered → ART STAR! reward
     ============================================================ */
  var INK = '#1E293B';

  /* ---------- geometry helpers (trace pages + previews) ---------- */
  function sampleLine(x1, y1, x2, y2, step) {
    var pts = [], d = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.round(d / (step || 22)));
    for (var i = 0; i <= n; i++) pts.push({ x: x1 + (x2 - x1) * i / n, y: y1 + (y2 - y1) * i / n });
    return pts;
  }
  function sampleEllipse(cx, cy, rx, ry, a0, a1, step) {
    var pts = [], approx = (Math.abs(a1 - a0) / (2 * Math.PI)) * 2 * Math.PI * (rx + ry) / 2;
    var n = Math.max(8, Math.round(approx / (step || 22)));
    for (var i = 0; i <= n; i++) {
      var t = a0 + (a1 - a0) * i / n;
      pts.push({ x: cx + Math.cos(t) * rx, y: cy + Math.sin(t) * ry });
    }
    return pts;
  }
  function sampleQuad(x0, y0, cx, cy, x1, y1, step) {
    var pts = [], L = Math.hypot(cx - x0, cy - y0) + Math.hypot(x1 - cx, y1 - cy), n = Math.max(4, Math.round(L / (step || 22)));
    for (var i = 0; i <= n; i++) {
      var t = i / n, u = 1 - t;
      pts.push({ x: u * u * x0 + 2 * u * t * cx + t * t * x1, y: u * u * y0 + 2 * u * t * cy + t * t * y1 });
    }
    return pts;
  }
  function sampleCubic(x0, y0, c1x, c1y, c2x, c2y, x1, y1, step) {
    var L = Math.hypot(c1x - x0, c1y - y0) + Math.hypot(c2x - c1x, c2y - c1y) + Math.hypot(x1 - c2x, y1 - c2y);
    var n = Math.max(4, Math.round(L / (step || 22)));
    var pts = [];
    for (var i = 0; i <= n; i++) {
      var t = i / n, u = 1 - t;
      pts.push({
        x: u * u * u * x0 + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * x1,
        y: u * u * u * y0 + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * y1
      });
    }
    return pts;
  }
  function r1(n) { return Math.round(n * 10) / 10; }
  function polyD(pts, closed) {
    var d = '';
    for (var i = 0; i < pts.length; i++) d += (i ? ' L ' : 'M ') + r1(pts[i].x) + ' ' + r1(pts[i].y);
    return closed ? d + ' Z' : d;
  }
  function pathD(x0, y0, cmds, closed) {
    var d = 'M ' + r1(x0) + ' ' + r1(y0);
    for (var i = 0; i < cmds.length; i++) {
      var c = cmds[i];
      if (c[0] === 'C') d += ' C ' + r1(c[1]) + ' ' + r1(c[2]) + ' ' + r1(c[3]) + ' ' + r1(c[4]) + ' ' + r1(c[5]) + ' ' + r1(c[6]);
      else if (c[0] === 'Q') d += ' Q ' + r1(c[1]) + ' ' + r1(c[2]) + ' ' + r1(c[3]) + ' ' + r1(c[4]);
      else d += ' L ' + r1(c[1]) + ' ' + r1(c[2]);
    }
    return closed ? d + ' Z' : d;
  }
  /* sample cmds into dots (commands: ['C', c1x,c1y,c2x,c2y,x,y] · ['Q', cx,cy,x,y] · ['L', x,y]) */
  function sampleShape(x0, y0, cmds, step, closed) {
    var pts = [], cx = x0, cy = y0;
    for (var i = 0; i < cmds.length; i++) {
      var c = cmds[i], seg;
      if (c[0] === 'C') { seg = sampleCubic(cx, cy, c[1], c[2], c[3], c[4], c[5], c[6], step); cx = c[5]; cy = c[6]; }
      else if (c[0] === 'Q') { seg = sampleQuad(cx, cy, c[1], c[2], c[3], c[4], step); cx = c[3]; cy = c[4]; }
      else { seg = sampleLine(cx, cy, c[1], c[2], step); cx = c[1]; cy = c[2]; }
      for (var k = pts.length ? 1 : 0; k < seg.length; k++) pts.push({ x: seg[k].x, y: seg[k].y });
    }
    return pts;
  }
  /* shared geometry: one definition → SVG path (preview) + guide dots */
  function art(x0, y0, cmds, closed, step) {
    return { d: pathD(x0, y0, cmds, closed), pts: sampleShape(x0, y0, cmds, step || 24, closed) };
  }
  function artMirror(x0, y0, cmds, closed, step) {
    var m = cmds.map(function (c) {
      var r = [c[0]];
      for (var i = 1; i < c.length; i++) r.push(i % 2 === 1 ? 1000 - c[i] : c[i]);
      return r;
    });
    return art(1000 - x0, y0, m, closed, step);
  }
  /* rounded rectangle sampler (evenly spaced dots on the straight parts too) */
  function circlePts(cx, cy, rx, ry, step) { return sampleEllipse(cx, cy, rx, ry, -Math.PI / 2, Math.PI * 1.5, step); }
  function sampleRR(x, y, w, h, r, step) {
    var c = Math.min(r, w / 2, h / 2), k = 0.5523;
    var cmds = [
      ['L', x + w - c, y],
      ['C', x + w - c + c * k, y, x + w, y + c - c * k, x + w, y + c],
      ['L', x + w, y + h - c],
      ['C', x + w, y + h - c + c * k, x + w - c + c * k, y + h, x + w - c, y + h],
      ['L', x + c, y + h],
      ['C', x + c - c * k, y + h, x, y + h - c + c * k, x, y + h - c],
      ['L', x, y + c],
      ['C', x, y + c - c * k, x + c - c * k, y, x + c, y]
    ];
    return sampleShape(x + c, y, cmds, step || 24, true);
  }
  function densify(pts, step, closed) {
    var out = [], n = pts.length, lim = closed ? n : n - 1;
    for (var i = 0; i < lim; i++) {
      var a = pts[i], b = pts[(i + 1) % n];
      var seg = sampleLine(a.x, a.y, b.x, b.y, step || 24);
      for (var k = 0; k < seg.length - 1; k++) out.push({ x: seg[k].x, y: seg[k].y });
    }
    if (!closed) out.push({ x: pts[n - 1].x, y: pts[n - 1].y });
    return out;
  }
  /* keep the longest contiguous run of points outside every blocker ellipse */
  function trimOutsideEllipses(pts, blockers) {
    var best = [], cur = [];
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i], inside = false;
      for (var b = 0; b < blockers.length; b++) {
        var e = blockers[b];
        var dx = (p.x - e.cx) / e.rx, dy = (p.y - e.cy) / e.ry;
        if (dx * dx + dy * dy < 1.02) { inside = true; break; }
      }
      if (inside) { cur = []; continue; }
      cur.push(p);
      if (cur.length > best.length) best = cur.slice();
    }
    return best;
  }
  function starPts(cx, cy, ro, ri, n, rot) {
    n = n || 5;
    var pts = [], r0 = rot === undefined ? -Math.PI / 2 : rot;
    for (var i = 0; i < 2 * n; i++) {
      var rr = i % 2 === 0 ? ro : ri;
      var a = r0 + i * Math.PI / n;
      pts.push({ x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr });
    }
    return pts;
  }
  function starArt(cx, cy, ro, ri, n, rot, step, sweep) {
    var pts = starPts(cx, cy, ro, ri, n || 5, rot);
    return { d: polyD(pts, true), pts: densify(pts, step || 24, true) };
  }
  /* preview paint helpers */
  function paint(shape, fill, width, stroke) { return { shape: shape, fill: fill, stroke: stroke !== false, width: width === undefined ? 14 : width }; }
  function solid(shape, fill) { return { shape: shape, fill: fill, stroke: false }; }
  function ink(d, color, width) { return { shape: P(d), fill: null, stroke: true, color: color || INK, width: width || 12 }; }

  /* ============================================================
     1) Trace a Little Car — body + roof + 2 windows + 2 wheels
     ============================================================ */
  var CAR_BODY = sampleRR(180, 480, 640, 230, 88, 26);
  var CAR_ROOF = art(360, 480, [
    ['L', 456, 356], ['Q', 476, 330, 512, 330], ['L', 640, 330], ['Q', 680, 330, 696, 366], ['L', 750, 480]
  ], true, 22);
  var CAR_WIN_L = art(410, 460, [
    ['L', 482, 372], ['Q', 492, 358, 512, 358], ['L', 544, 358], ['L', 544, 460]
  ], true, 20);
  var CAR_WIN_R = art(566, 358, [
    ['L', 638, 358], ['Q', 656, 358, 666, 380], ['L', 706, 460], ['L', 566, 460]
  ], true, 20);

  var T01 = {
    id: 't01-car',
    title: 'Trace a Little Car',
    subtitle: 'Follow the dots to draw a vroom-vroom car!',
    sayObj: 'a little car', sayName: 'car', cheer: "Vroom vroom! Let's zoom away!",
    badge: 'Trace',
    buddy: 'tamong',
    preview: {
      fills: [
        paint(R(180, 480, 640, 230, 88), '#FF6B6B', 16),
        paint(P(CAR_ROOF.d), '#FFD93D', 16),
        paint(P(CAR_WIN_L.d), '#BFE6FF', 12),
        paint(P(CAR_WIN_R.d), '#BFE6FF', 12),
        paint(E(746, 590, 26, 26), '#FFE066', 12),
        paint(E(360, 710, 78, 78), '#3A4660', 16),
        paint(E(360, 710, 34, 34), '#E2E8F0', 12),
        paint(E(660, 710, 78, 78), '#3A4660', 16),
        paint(E(660, 710, 34, 34), '#E2E8F0', 12)
      ]
    },
    guides: [
      { id: 'body',   label: 'Car body',    points: CAR_BODY, closed: true },
      { id: 'roof',   label: 'Roof',        points: CAR_ROOF.pts, closed: false },
      { id: 'winL',   label: 'Front window', points: CAR_WIN_L.pts, closed: true },
      { id: 'winR',   label: 'Back window',  points: CAR_WIN_R.pts, closed: true },
      { id: 'wheelL', label: 'Left wheel',  points: circlePts(360, 710, 78, 78, 22), closed: true },
      { id: 'wheelR', label: 'Right wheel', points: circlePts(660, 710, 78, 78, 22), closed: true }
    ]
  };

  /* ============================================================
     2) Trace a Rocket Ship — body + window + 2 fins + flame
     ============================================================ */
  var RK_TOP_R = [500, 150, 548, 186, 628, 256, 628, 420]; // right side of the nose curve (cubic)
  var rocketBodyCmds = [
    ['C', 548, 186, 628, 256, 628, 420],
    ['L', 628, 630],
    ['C', 628, 668, 602, 696, 564, 696],
    ['L', 436, 696],
    ['C', 398, 696, 372, 668, 372, 630],
    ['L', 372, 420],
    ['C', 372, 256, 452, 186, 500, 150]
  ];
  var RK_BODY = art(500, 150, rocketBodyCmds, true, 26);
  var RK_NOSE = (function () {
    var right = [], left = [];
    for (var i = 0; i <= 26; i++) {
      var t = 0.80 * i / 26, u = 1 - t;
      var x = u * u * u * 500 + 3 * u * u * t * 548 + 3 * u * t * t * 628 + t * t * t * 628;
      var y = u * u * u * 150 + 3 * u * u * t * 186 + 3 * u * t * t * 256 + t * t * t * 420;
      right.push({ x: x, y: y });
      left.push({ x: 1000 - x, y: y });
    }
    return right.concat(left.reverse().slice(1));
  })();
  var RK_FIN_L = art(374, 512, [
    ['C', 300, 552, 256, 630, 258, 716], ['C', 316, 706, 364, 662, 374, 610]
  ], true, 24);
  var RK_FIN_R = artMirror(374, 512, [
    ['C', 300, 552, 256, 630, 258, 716], ['C', 316, 706, 364, 662, 374, 610]
  ], true, 24);
  var RK_FLAME = art(424, 690, [
    ['C', 400, 756, 450, 804, 500, 872], ['C', 550, 804, 600, 756, 576, 690]
  ], true, 24);
  var RK_FLAME_IN = art(462, 690, [
    ['C', 452, 736, 478, 766, 500, 802], ['C', 522, 766, 548, 736, 538, 690]
  ], true, 20);

  var T02 = {
    id: 't02-rocket',
    title: 'Trace a Rocket Ship',
    subtitle: 'Follow the dots to zoom a rocket to the stars!',
    sayObj: 'a rocket', sayName: 'rocket', cheer: "Amazing! Let's fly to the moon!",
    badge: 'Trace',
    buddy: 'shumong',
    preview: {
      fills: [
        paint(P(RK_FLAME.d), '#FF9A1F', 16),
        paint(P(RK_FLAME_IN.d), '#FFE066', 12),
        paint(P(RK_FIN_L.d), '#FF5C6C', 16),
        paint(P(RK_FIN_R.d), '#FF5C6C', 16),
        paint(P(RK_BODY.d), '#F4F9FF', 16),
        paint(P(polyD(RK_NOSE, true)), '#FF5C6C', 16),
        paint(R(372, 506, 256, 46, 23), '#FFD93D', 14),
        paint(E(500, 414, 66, 66), '#BFE6FF', 16),
        solid(E(478, 392, 18, 12), '#FFFFFF'),
        solid(E(512, 438, 6, 6), '#FFFFFF'),
        paint(P(starArt(176, 246, 46, 21, 5, undefined, 24).d), '#FFD93D', 12),
        paint(P(starArt(832, 306, 34, 16, 5, -Math.PI / 2 + 0.25, 24).d), '#FFD93D', 12),
        paint(P(starArt(206, 648, 30, 14, 5, -Math.PI / 2 - 0.2, 24).d), '#FFD93D', 12),
        solid(E(168, 420, 9, 9), '#FFD93D'),
        solid(E(846, 560, 9, 9), '#FFD93D')
      ]
    },
    guides: [
      { id: 'body',   label: 'Rocket body',  points: RK_BODY.pts, closed: true },
      { id: 'window', label: 'Window',       points: circlePts(500, 414, 66, 66, 22), closed: true },
      { id: 'finL',   label: 'Left fin',     points: RK_FIN_L.pts, closed: true },
      { id: 'finR',   label: 'Right fin',    points: RK_FIN_R.pts, closed: true },
      { id: 'flame',  label: 'Flame',        points: RK_FLAME.pts, closed: true }
    ]
  };

  /* ============================================================
     3) Trace a Cute Cat — head + 2 ears + 2 eyes + nose + smile
     ============================================================ */
  var CAT_HEAD = { cx: 500, cy: 545, rx: 250, ry: 220 };
  var CAT_EAR_L = art(273, 452, [
    ['C', 232, 370, 208, 250, 232, 150], ['C', 292, 196, 356, 268, 400, 345]
  ], true, 24);
  var CAT_EAR_R = artMirror(273, 452, [
    ['C', 232, 370, 208, 250, 232, 150], ['C', 292, 196, 356, 268, 400, 345]
  ], true, 24);
  var CAT_EAR_IN_L = art(300, 396, [
    ['C', 266, 340, 250, 262, 262, 214], ['C', 302, 244, 348, 290, 380, 340]
  ], true, 20);
  var CAT_EAR_IN_R = artMirror(300, 396, [
    ['C', 266, 340, 250, 262, 262, 214], ['C', 302, 244, 348, 290, 380, 340]
  ], true, 20);
  var CAT_NOSE = densify([{ x: 500, y: 568 }, { x: 541, y: 593 }, { x: 500, y: 625 }, { x: 459, y: 593 }], 14, true);
  var CAT_MOUTH = art(438, 640, [['Q', 470, 678, 500, 642], ['Q', 530, 678, 562, 640]], false, 18);

  var T03 = {
    id: 't03-cat',
    title: 'Trace a Cute Cat',
    subtitle: 'Follow the dots to draw a purr-fect kitty!',
    sayObj: 'a cute cat', sayName: 'cat', cheer: 'Meow! What a sweet little cat!',
    badge: 'Trace',
    buddy: 'qumong',
    preview: {
      fills: [
        paint(P(CAT_EAR_L.d), '#FFD3A8', 16),
        paint(P(CAT_EAR_R.d), '#FFD3A8', 16),
        paint(P(CAT_EAR_IN_L.d), '#FFB3C7', 12),
        paint(P(CAT_EAR_IN_R.d), '#FFB3C7', 12),
        paint(E(CAT_HEAD.cx, CAT_HEAD.cy, CAT_HEAD.rx, CAT_HEAD.ry), '#FFD3A8', 16),
        solid(E(345, 618, 44, 26), '#FFB3C7'),
        solid(E(655, 618, 44, 26), '#FFB3C7'),
        solid(E(405, 514, 34, 34), '#1E293B'),
        solid(E(595, 514, 34, 34), '#1E293B'),
        solid(E(394, 503, 12, 12), '#FFFFFF'),
        solid(E(584, 503, 12, 12), '#FFFFFF'),
        solid(E(416, 528, 5, 5), '#FFFFFF'),
        solid(E(606, 528, 5, 5), '#FFFFFF'),
        paint(P(polyD([{ x: 500, y: 568 }, { x: 541, y: 593 }, { x: 500, y: 625 }, { x: 459, y: 593 }], true)), '#FF6FB5', 14),
        paint(P(CAT_MOUTH.d), null, 12),
        ink('M 392 598 L 244 566', INK, 10),
        ink('M 392 626 L 238 644', INK, 10),
        ink('M 608 598 L 756 566', INK, 10),
        ink('M 608 626 L 762 644', INK, 10)
      ]
    },
    guides: [
      { id: 'head',  label: 'Cat head',   points: circlePts(CAT_HEAD.cx, CAT_HEAD.cy, CAT_HEAD.rx, CAT_HEAD.ry, 26), closed: true },
      { id: 'earL',  label: 'Left ear',   points: CAT_EAR_L.pts, closed: false },
      { id: 'earR',  label: 'Right ear',  points: CAT_EAR_R.pts, closed: false },
      { id: 'eyeL',  label: 'Left eye',   points: circlePts(405, 514, 34, 34, 14), closed: true },
      { id: 'eyeR',  label: 'Right eye',  points: circlePts(595, 514, 34, 34, 14), closed: true },
      { id: 'nose',  label: 'Nose',       points: CAT_NOSE, closed: true },
      { id: 'mouth', label: 'Smile',      points: CAT_MOUTH.pts, closed: false }
    ]
  };

  /* ============================================================
     4) Trace a Happy Butterfly — 4 wings + body + 2 antennae
     ============================================================ */
  var BF_UL = art(444, 396, [
    ['C', 420, 270, 300, 170, 196, 215], ['C', 96, 258, 108, 420, 226, 470], ['C', 318, 508, 412, 500, 444, 486]
  ], true, 24);
  var BF_UR = artMirror(444, 396, [
    ['C', 420, 270, 300, 170, 196, 215], ['C', 96, 258, 108, 420, 226, 470], ['C', 318, 508, 412, 500, 444, 486]
  ], true, 24);
  var BF_LL = art(444, 540, [
    ['C', 392, 520, 260, 540, 208, 618], ['C', 168, 690, 230, 772, 330, 752], ['C', 408, 736, 444, 650, 444, 590]
  ], true, 24);
  var BF_LR = artMirror(444, 540, [
    ['C', 392, 520, 260, 540, 208, 618], ['C', 168, 690, 230, 772, 330, 752], ['C', 408, 736, 444, 650, 444, 590]
  ], true, 24);
  var BF_ANT_L = art(478, 300, [['C', 462, 256, 432, 228, 404, 210]], false, 18);
  var BF_ANT_R = artMirror(478, 300, [['C', 462, 256, 432, 228, 404, 210]], false, 18);
  var BF_SMILE = art(486, 402, [['Q', 500, 416, 514, 402]], false, 10);

  var T04 = {
    id: 't04-butterfly',
    title: 'Trace a Happy Butterfly',
    subtitle: 'Follow the dots to flutter a pretty butterfly!',
    sayObj: 'a butterfly', sayName: 'butterfly', cheer: 'So pretty! Fly in the garden!',
    badge: 'Trace',
    buddy: 'raramong',
    preview: {
      fills: [
        paint(P(BF_ANT_L.d), null, 14),
        paint(P(BF_ANT_R.d), null, 14),
        paint(E(396, 204, 19, 19), '#FFD93D', 12),
        paint(E(604, 204, 19, 19), '#FFD93D', 12),
        paint(P(BF_UL.d), '#FF8FBE', 16),
        paint(P(BF_UR.d), '#FF8FBE', 16),
        paint(P(BF_LL.d), '#FFC15E', 16),
        paint(P(BF_LR.d), '#FFC15E', 16),
        paint(E(272, 330, 50, 50), '#FFE3F0', 12),
        paint(E(728, 330, 50, 50), '#FFE3F0', 12),
        solid(E(212, 396, 20, 20), '#FFD93D'),
        solid(E(788, 396, 20, 20), '#FFD93D'),
        paint(E(302, 662, 34, 34), '#FFF3C6', 12),
        paint(E(698, 662, 34, 34), '#FFF3C6', 12),
        paint(E(500, 520, 62, 230), '#8B5CF6', 16),
        solid(E(476, 382, 13, 13), '#1E293B'),
        solid(E(524, 382, 13, 13), '#1E293B'),
        solid(E(471, 377, 5, 5), '#FFFFFF'),
        solid(E(519, 377, 5, 5), '#FFFFFF'),
        solid(E(458, 402, 11, 7), '#FFB3C7'),
        solid(E(542, 402, 11, 7), '#FFB3C7'),
        paint(P(BF_SMILE.d), null, 10)
      ]
    },
    guides: [
      { id: 'wingUL', label: 'Top left wing',  points: BF_UL.pts, closed: true },
      { id: 'wingUR', label: 'Top right wing', points: BF_UR.pts, closed: true },
      { id: 'wingLL', label: 'Bottom left wing', points: BF_LL.pts, closed: true },
      { id: 'wingLR', label: 'Bottom right wing', points: BF_LR.pts, closed: true },
      { id: 'body',   label: 'Butterfly body', points: circlePts(500, 520, 62, 230, 26), closed: true },
      { id: 'antL',   label: 'Left antenna',   points: BF_ANT_L.pts, closed: false },
      { id: 'antR',   label: 'Right antenna',  points: BF_ANT_R.pts, closed: false }
    ]
  };

  /* ============================================================
     5) Trace a Yummy Ice Cream — cone + 2 scoops + cherry + face
     ============================================================ */
  var IC_CONE = art(372, 548, [
    ['L', 628, 548], ['L', 512, 898], ['Q', 500, 920, 488, 898]
  ], true, 26);
  var IC_SMILE = art(455, 538, [['Q', 500, 585, 545, 538]], false, 16);
  var IC_LEAF = art(524, 112, [
    ['C', 548, 84, 592, 78, 620, 92], ['C', 594, 116, 552, 124, 524, 112]
  ], true, 18);
  var IC_STEM = art(503, 140, [['Q', 520, 100, 566, 92]], false, 14);

  var T05 = {
    id: 't05-icecream',
    title: 'Trace a Yummy Ice Cream',
    subtitle: 'Follow the dots to draw a sweet ice cream cone!',
    sayObj: 'an ice cream', sayName: 'ice cream', cheer: 'Yummy! That ice cream looks sweet!',
    badge: 'Trace',
    buddy: 'qumong',
    preview: {
      fills: [
        paint(P(IC_CONE.d), '#E8B36A', 16),
        ink('M 405 630 L 595 630', '#B97A45', 10),
        ink('M 436 720 L 564 720', '#B97A45', 10),
        ink('M 455 600 L 545 700', '#B97A45', 10),
        ink('M 545 600 L 455 700', '#B97A45', 10),
        paint(E(500, 480, 178, 125), '#FF8FBE', 16),
        solid(E(386, 540, 24, 15), '#FF6FB5'),
        solid(E(614, 540, 24, 15), '#FF6FB5'),
        solid(E(438, 500, 22, 22), '#1E293B'),
        solid(E(562, 500, 22, 22), '#1E293B'),
        solid(E(431, 492, 8, 8), '#FFFFFF'),
        solid(E(555, 492, 8, 8), '#FFFFFF'),
        paint(P(IC_SMILE.d), null, 14),
        paint(E(500, 315, 140, 112), '#FFDD3C', 16),
        solid(E(448, 300, 10, 12), '#FF5C6C'),
        solid(E(484, 262, 10, 12), '#3D6BFF'),
        solid(E(532, 270, 10, 12), '#4ED46B'),
        solid(E(566, 312, 10, 12), '#8B5CF6'),
        solid(E(504, 316, 10, 12), '#FF6FB5'),
        solid(E(452, 346, 10, 12), '#FF9A1F'),
        solid(E(548, 360, 10, 12), '#FF5C6C'),
        paint(P(IC_STEM.d), null, 14),
        paint(P(IC_LEAF.d), '#4ED46B', 12),
        paint(E(500, 176, 40, 40), '#FF4B4B', 16),
        solid(E(486, 162, 10, 8), '#FFFFFF')
      ]
    },
    guides: [
      { id: 'cone',   label: 'Cone',           points: IC_CONE.pts, closed: true },
      { id: 'scoop1', label: 'Pink scoop',      points: circlePts(500, 480, 178, 125, 28), closed: true },
      { id: 'scoop2', label: 'Yellow scoop',    points: circlePts(500, 315, 140, 112, 26), closed: true },
      { id: 'cherry', label: 'Cherry',          points: circlePts(500, 176, 40, 40, 16), closed: true },
      { id: 'eyeL',   label: 'Left eye',        points: circlePts(438, 500, 22, 22, 12), closed: true },
      { id: 'eyeR',   label: 'Right eye',       points: circlePts(562, 500, 22, 22, 12), closed: true },
      { id: 'smile',  label: 'Smile',           points: IC_SMILE.pts, closed: false }
    ]
  };

  /* ============================================================
     6) Trace a Rainbow & Cloud — 3 arcs + 2 fluffy clouds
     ============================================================ */
  function cloudArt(cx, cy, s, step) {
    function X(v) { return cx + v * s; }
    function Y(v) { return cy + v * s; }
    return art(X(-150), Y(45), [
      ['C', X(-205), Y(45), X(-218), Y(-25), X(-150), Y(-40)],
      ['C', X(-150), Y(-105), X(-55), Y(-125), X(-18), Y(-70)],
      ['C', X(20), Y(-140), X(120), Y(-130), X(125), Y(-55)],
      ['C', X(195), Y(-60), X(205), Y(45), X(135), Y(45)],
      ['L', X(-150), Y(45)]
    ], true, step || 24);
  }
  function arcD(r, cx, cy) { return 'M ' + (cx - r) + ' ' + cy + ' A ' + r + ' ' + r + ' 0 0 1 ' + (cx + r) + ' ' + cy; }
  var RB_CY = 596;
  var RB_BANDS = [[330, '#FF5C6C'], [286, '#FF9A1F'], [242, '#FFDD3C'], [198, '#4ED46B'], [154, '#45B0F5']];
  var RB_CLOUD_L = cloudArt(238, 628, 0.88, 24);
  var RB_CLOUD_R = cloudArt(762, 628, 0.88, 24);

  function rainbowFills() {
    var f = [];
    for (var i = 0; i < RB_BANDS.length; i++) f.push(ink(arcD(RB_BANDS[i][0], 500, RB_CY), RB_BANDS[i][1], 44));
    [[238, 628], [762, 628]].forEach(function (c) {
      f.push(paint(P(cloudArt(c[0], c[1], 0.88, 24).d), '#FFFFFF', 16));
      f.push(solid(E(c[0] - 82, c[1] + 14, 20, 12), '#FFC2DD'));
      f.push(solid(E(c[0] + 82, c[1] + 14, 20, 12), '#FFC2DD'));
      f.push(solid(E(c[0] - 44, c[1] + 2, 11, 11), '#1E293B'));
      f.push(solid(E(c[0] + 44, c[1] + 2, 11, 11), '#1E293B'));
      f.push(solid(E(c[0] - 47, c[1] - 2, 4, 4), '#FFFFFF'));
      f.push(solid(E(c[0] + 41, c[1] - 2, 4, 4), '#FFFFFF'));
      f.push(ink('M ' + (c[0] - 20) + ' ' + (c[1] + 16) + ' Q ' + c[0] + ' ' + (c[1] + 36) + ' ' + (c[0] + 20) + ' ' + (c[1] + 16), INK, 9));
    });
    f.push(paint(P(starArt(500, 146, 44, 20, 5, -Math.PI / 2, 24).d), '#FFD93D', 12));
    f.push(paint(P(starArt(126, 214, 30, 14, 5, -Math.PI / 2 + 0.3, 24).d), '#FFD93D', 12));
    f.push(paint(P(starArt(872, 196, 34, 16, 5, -Math.PI / 2 - 0.25, 24).d), '#FFD93D', 12));
    return f;
  }

  var T06 = {
    id: 't06-rainbow',
    title: 'Trace a Rainbow & Cloud',
    subtitle: 'Follow the dots to draw a rainbow and fluffy clouds!',
    sayObj: 'a rainbow', sayName: 'rainbow', cheer: 'Beautiful! What a bright rainbow!',
    badge: 'Trace',
    buddy: 'bemong',
    preview: { fills: rainbowFills() },
    guides: [
      { id: 'arcTop',  label: 'Red rainbow arc',    points: sampleEllipse(500, RB_CY, 330, 330, Math.PI, Math.PI * 2, 26), closed: false },
      { id: 'arcMid',  label: 'Yellow rainbow arc', points: sampleEllipse(500, RB_CY, 242, 242, Math.PI, Math.PI * 2, 24), closed: false },
      { id: 'arcLow',  label: 'Blue rainbow arc',   points: sampleEllipse(500, RB_CY, 154, 154, Math.PI, Math.PI * 2, 20), closed: false },
      { id: 'cloudL',  label: 'Left cloud',         points: RB_CLOUD_L.pts, closed: true },
      { id: 'cloudR',  label: 'Right cloud',        points: RB_CLOUD_R.pts, closed: true }
    ]
  };

  /* ============================================================
     7) Trace a Smiling Flower — petal ring + face + stem + 2 leaves
     ============================================================ */
  var FL_CX = 500, FL_CY = 392, FL_D = 150, FL_R = 92, FL_N = 6;
  function flowerPetalCenters() {
    var out = [];
    for (var k = 0; k < FL_N; k++) {
      var th = -Math.PI / 2 + k * 2 * Math.PI / FL_N;
      out.push({ x: FL_CX + Math.cos(th) * FL_D, y: FL_CY + Math.sin(th) * FL_D });
    }
    return out;
  }
  function flowerRing(cx, cy, D, R, n, step) {
    var pts = [], half = Math.PI / n;
    var h = Math.sqrt(Math.max(0, R * R - Math.pow(D * Math.sin(half), 2)));
    var v = D * Math.cos(half) + h;
    var phi = Math.atan2(v * Math.sin(half), v * Math.cos(half) - D);
    for (var k = 0; k < n; k++) {
      var th = -Math.PI / 2 + k * 2 * Math.PI / n;
      var px = cx + Math.cos(th) * D, py = cy + Math.sin(th) * D;
      var m = Math.max(4, Math.round((2 * phi * R) / (step || 22)));
      for (var i = 0; i <= m; i++) {
        var a = th - phi + (2 * phi) * i / m;
        pts.push({ x: px + Math.cos(a) * R, y: py + Math.sin(a) * R });
      }
    }
    return pts;
  }
  var FL_SMILE = art(464, 408, [['Q', 500, 446, 536, 408]], false, 14);
  var FL_LEAF_R = art(508, 748, [
    ['C', 560, 680, 660, 652, 735, 678], ['C', 704, 758, 604, 800, 508, 756]
  ], true, 24);
  var FL_LEAF_L = art(492, 828, [
    ['C', 440, 770, 340, 760, 268, 790], ['C', 312, 862, 420, 878, 492, 834]
  ], true, 24);
  function flowerFills() {
    var f = [];
    f.push(paint(P(capsuleD(500, 470, 500, 906, 18)), '#4ED46B', 16));
    f.push(paint(P(FL_LEAF_L.d), '#4ED46B', 16));
    f.push(paint(P(FL_LEAF_R.d), '#4ED46B', 16));
    f.push(ink('M 460 824 L 326 800', '#1E293B', 9));
    f.push(ink('M 542 744 L 676 696', '#1E293B', 9));
    flowerPetalCenters().forEach(function (c) { f.push(paint(E(c.x, c.y, FL_R, FL_R), '#FF8FBE', 16)); });
    f.push(paint(E(FL_CX, FL_CY, 84, 84), '#FFC93C', 16));
    f.push(solid(E(438, 414, 17, 10), '#FF8FBE'));
    f.push(solid(E(562, 414, 17, 10), '#FF8FBE'));
    f.push(solid(E(468, 380, 16, 16), '#1E293B'));
    f.push(solid(E(532, 380, 16, 16), '#1E293B'));
    f.push(solid(E(463, 375, 5, 5), '#FFFFFF'));
    f.push(solid(E(527, 375, 5, 5), '#FFFFFF'));
    f.push(paint(P(FL_SMILE.d), null, 12));
    return f;
  }

  var T07 = {
    id: 't07-flower',
    title: 'Trace a Smiling Flower',
    subtitle: 'Follow the dots to grow a happy smiley flower!',
    sayObj: 'a flower', sayName: 'flower', cheer: 'Lovely! What a pretty flower!',
    badge: 'Trace',
    buddy: 'byeolsarang',
    preview: { fills: flowerFills() },
    guides: [
      { id: 'petals', label: 'Petal outline', points: flowerRing(FL_CX, FL_CY, FL_D, FL_R, FL_N, 22), closed: true },
      { id: 'center', label: 'Flower face',   points: circlePts(FL_CX, FL_CY, 84, 84, 22), closed: true },
      { id: 'smile',  label: 'Smile',         points: FL_SMILE.pts, closed: false },
      { id: 'stem',   label: 'Stem',          points: sampleLine(500, 490, 500, 906, 26), closed: false },
      { id: 'leafL',  label: 'Left leaf',     points: FL_LEAF_L.pts, closed: true },
      { id: 'leafR',  label: 'Right leaf',    points: FL_LEAF_R.pts, closed: true }
    ]
  };

  /* ============================================================
     8) Trace a Big Heart — heart + 2 eyes + smile + 2 tiny hearts
     ============================================================ */
  function heartArt(cx, cy, s, step) {
    return art(cx, cy + 0.95 * s, [
      ['C', cx - 0.65 * s, cy + 0.52 * s, cx - 1.02 * s, cy + 0.1 * s, cx - 0.98 * s, cy - 0.28 * s],
      ['C', cx - 0.94 * s, cy - 0.78 * s, cx - 0.42 * s, cy - 0.98 * s, cx - 0.16 * s, cy - 0.62 * s],
      ['C', cx - 0.08 * s, cy - 0.52 * s, cx - 0.02 * s, cy - 0.42 * s, cx, cy - 0.34 * s],
      ['C', cx + 0.02 * s, cy - 0.42 * s, cx + 0.08 * s, cy - 0.52 * s, cx + 0.16 * s, cy - 0.62 * s],
      ['C', cx + 0.42 * s, cy - 0.98 * s, cx + 0.94 * s, cy - 0.78 * s, cx + 0.98 * s, cy - 0.28 * s],
      ['C', cx + 1.02 * s, cy + 0.1 * s, cx + 0.65 * s, cy + 0.52 * s, cx, cy + 0.95 * s]
    ], true, step || 26);
  }
  var HT_BIG = heartArt(500, 500, 370, 26);
  var HT_SM_L = heartArt(146, 172, 46, 16);
  var HT_SM_R = heartArt(854, 168, 40, 15);
  var HT_SMILE = art(452, 552, [['Q', 500, 606, 548, 552]], false, 20);

  var T08 = {
    id: 't08-heart',
    title: 'Trace a Big Heart',
    subtitle: 'Follow the dots to draw a great big love heart!',
    sayObj: 'a big heart', sayName: 'heart', cheer: 'Aww! What a big happy heart!',
    badge: 'Trace',
    buddy: 'raramong',
    preview: {
      fills: [
        paint(P(HT_SM_L.d), '#FF8FBE', 14),
        paint(P(HT_SM_R.d), '#FFC2DD', 14),
        paint(P(HT_BIG.d), '#FF5C7A', 18),
        ink('M 222 336 C 230 276, 268 238, 326 226', '#FFFFFF', 22),
        solid(E(346, 542, 38, 22), '#FFC2DD'),
        solid(E(654, 542, 38, 22), '#FFC2DD'),
        solid(E(418, 478, 30, 30), '#1E293B'),
        solid(E(582, 478, 30, 30), '#1E293B'),
        solid(E(408, 468, 11, 11), '#FFFFFF'),
        solid(E(572, 468, 11, 11), '#FFFFFF'),
        solid(E(432, 492, 4, 4), '#FFFFFF'),
        solid(E(596, 492, 4, 4), '#FFFFFF'),
        paint(P(HT_SMILE.d), null, 16)
      ]
    },
    guides: [
      { id: 'heart', label: 'Big heart',    points: HT_BIG.pts, closed: true },
      { id: 'eyeL',  label: 'Left eye',     points: circlePts(418, 478, 30, 30, 13), closed: true },
      { id: 'eyeR',  label: 'Right eye',    points: circlePts(582, 478, 30, 30, 13), closed: true },
      { id: 'smile', label: 'Smile',        points: HT_SMILE.pts, closed: false },
      { id: 'smallL', label: 'Tiny heart',  points: HT_SM_L.pts, closed: true },
      { id: 'smallR', label: 'Tiny heart',  points: HT_SM_R.pts, closed: true }
    ]
  };

  /* ============================================================
     9) Trace a Twinkle Star — big star + face + 2 little stars
     ============================================================ */
  var ST_BIG = starArt(500, 500, 300, 140, 5, -Math.PI / 2, 26);
  var ST_SM_L = starArt(168, 214, 54, 26, 5, -Math.PI / 2, 18);
  var ST_SM_R = starArt(840, 738, 46, 22, 5, -Math.PI / 2 + 0.2, 16);
  var ST_SP1 = starArt(832, 178, 40, 12, 4, -Math.PI / 2, 16);
  var ST_SP2 = starArt(158, 772, 34, 10, 4, -Math.PI / 2, 16);
  var ST_SMILE = art(464, 530, [['Q', 500, 572, 536, 530]], false, 18);

  var T09 = {
    id: 't09-star',
    title: 'Trace a Twinkle Star',
    subtitle: 'Follow the dots to draw a twinkling star!',
    sayObj: 'a twinkle star', sayName: 'star', cheer: 'Twinkle twinkle! You are a star!',
    badge: 'Trace',
    buddy: 'byeolsarang',
    preview: {
      fills: [
        paint(P(ST_SM_L.d), '#FFE066', 14),
        paint(P(ST_SM_R.d), '#FFE066', 14),
        paint(P(ST_SP1.d), '#FFD93D', 10),
        paint(P(ST_SP2.d), '#FFD93D', 10),
        paint(P(ST_BIG.d), '#FFD93D', 18),
        solid(E(408, 536, 26, 16), '#FFB3C7'),
        solid(E(592, 536, 26, 16), '#FFB3C7'),
        solid(E(446, 486, 24, 24), '#1E293B'),
        solid(E(554, 486, 24, 24), '#1E293B'),
        solid(E(438, 478, 9, 8), '#FFFFFF'),
        solid(E(546, 478, 9, 8), '#FFFFFF'),
        solid(E(456, 498, 4, 4), '#FFFFFF'),
        solid(E(564, 498, 4, 4), '#FFFFFF'),
        paint(P(ST_SMILE.d), null, 14)
      ]
    },
    guides: [
      { id: 'star',   label: 'Big star',    points: ST_BIG.pts, closed: true },
      { id: 'eyeL',   label: 'Left eye',    points: circlePts(446, 486, 24, 24, 12), closed: true },
      { id: 'eyeR',   label: 'Right eye',   points: circlePts(554, 486, 24, 24, 12), closed: true },
      { id: 'smile',  label: 'Smile',       points: ST_SMILE.pts, closed: false },
      { id: 'smallL', label: 'Little star', points: ST_SM_L.pts, closed: true },
      { id: 'smallR', label: 'Little star', points: ST_SM_R.pts, closed: true }
    ]
  };

  /* ============================================================
     10) Trace a Baby Dino — head + body + tail + 2 feet + eye + smile
     ============================================================ */
  var DN_TAIL = art(640, 610, [
    ['C', 760, 656, 856, 644, 900, 566], ['C', 928, 660, 878, 738, 700, 746]
  ], true, 24);
  var DN_SP1 = (function () {
    var t = -75 * Math.PI / 180;
    var p = { x: 510 + 230 * Math.cos(t), y: 565 + 198 * Math.sin(t) };
    var tx = -230 * Math.sin(t), ty = 198 * Math.cos(t), tl = Math.hypot(tx, ty); tx /= tl; ty /= tl;
    var nx = p.x - 510, ny = p.y - 565, nl = Math.hypot(nx, ny); nx /= nl; ny /= nl;
    var pts = [{ x: p.x - tx * 48, y: p.y - ty * 48 }, { x: p.x + nx * 86, y: p.y + ny * 86 }, { x: p.x + tx * 48, y: p.y + ty * 48 }];
    return { d: polyD(pts, true), pts: [] };
  })();
  var DN_SP2 = (function () {
    var t = -42 * Math.PI / 180;
    var p = { x: 510 + 230 * Math.cos(t), y: 565 + 198 * Math.sin(t) };
    var tx = -230 * Math.sin(t), ty = 198 * Math.cos(t), tl = Math.hypot(tx, ty); tx /= tl; ty /= tl;
    var nx = p.x - 510, ny = p.y - 565, nl = Math.hypot(nx, ny); nx /= nl; ny /= nl;
    var pts = [{ x: p.x - tx * 48, y: p.y - ty * 48 }, { x: p.x + nx * 88, y: p.y + ny * 88 }, { x: p.x + tx * 48, y: p.y + ty * 48 }];
    return { d: polyD(pts, true), pts: [] };
  })();
  var DN_SP3 = (function () {
    var t = -8 * Math.PI / 180;
    var p = { x: 510 + 230 * Math.cos(t), y: 565 + 198 * Math.sin(t) };
    var tx = -230 * Math.sin(t), ty = 198 * Math.cos(t), tl = Math.hypot(tx, ty); tx /= tl; ty /= tl;
    var nx = p.x - 510, ny = p.y - 565, nl = Math.hypot(nx, ny); nx /= nl; ny /= nl;
    var pts = [{ x: p.x - tx * 48, y: p.y - ty * 48 }, { x: p.x + nx * 88, y: p.y + ny * 88 }, { x: p.x + tx * 48, y: p.y + ty * 48 }];
    return { d: polyD(pts, true), pts: [] };
  })();
  var DN_SMILE = art(286, 380, [['Q', 328, 422, 372, 386]], false, 18);

  var T10 = {
    id: 't10-dino',
    title: 'Trace a Baby Dino',
    subtitle: 'Follow the dots to draw a friendly baby dino!',
    sayObj: 'a baby dino', sayName: 'baby dino', cheer: 'ROAR! What a cool dinosaur!',
    badge: 'Trace',
    buddy: 'jjamong',
    preview: {
      fills: [
        paint(P(DN_TAIL.d), '#8CE0A0', 16),
        paint(P(DN_SP1.d), '#39C75C', 16),
        paint(P(DN_SP2.d), '#39C75C', 16),
        paint(P(DN_SP3.d), '#39C75C', 16),
        paint(E(510, 565, 230, 198), '#8CE0A0', 16),
        solid(E(566, 642, 122, 104), '#FFF0B8'),
        paint(E(405, 762, 98, 62), '#8CE0A0', 16),
        paint(E(640, 762, 98, 62), '#8CE0A0', 16),
        ink('M 376 736 L 372 772', INK, 9),
        ink('M 410 730 L 408 768', INK, 9),
        ink('M 612 730 L 614 768', INK, 9),
        ink('M 646 736 L 650 772', INK, 9),
        paint(E(352, 325, 142, 142), '#8CE0A0', 16),
        solid(E(266, 366, 32, 20), '#FFB3C7'),
        paint(E(345, 290, 46, 46), '#FFFFFF', 14),
        solid(E(357, 298, 21, 21), '#1E293B'),
        solid(E(350, 291, 7, 7), '#FFFFFF'),
        paint(P(DN_SMILE.d), null, 14)
      ]
    },
    guides: [
      { id: 'head',  label: 'Dino head',  points: circlePts(352, 325, 142, 142, 26), closed: true },
      { id: 'body',  label: 'Dino body',  points: circlePts(510, 565, 230, 198, 26), closed: true },
      { id: 'tail',  label: 'Tail',       points: trimOutsideEllipses(DN_TAIL.pts, [{ cx: 510, cy: 565, rx: 230, ry: 198 }, { cx: 640, cy: 762, rx: 98, ry: 62 }]), closed: false },
      { id: 'footL', label: 'Left foot',  points: circlePts(405, 762, 98, 62, 24), closed: true },
      { id: 'footR', label: 'Right foot', points: circlePts(640, 762, 98, 62, 24), closed: true },
      { id: 'eye',   label: 'Big eye',    points: circlePts(345, 290, 46, 46, 16), closed: true },
      { id: 'smile', label: 'Smile',      points: DN_SMILE.pts, closed: false }
    ]
  };

  window.EGGMONG_ART_PAGES = {
    version: '4.1.0',
    canvasSize: 1000,
    rasterSize: 800,
    colors: COLORS,
    buddies: BUDDIES,
    coloring: COLORING,
    coloringGroups: COLORING_GROUPS,
    trace: [T01, T02, T03, T04, T05, T06, T07, T08, T09, T10],
    /* helper re-exported for app.js (Path2D builders) */
    _helpers: { eggD: eggD, capsuleD: capsuleD }
  };
})();
