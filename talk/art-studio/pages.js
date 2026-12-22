/* ============================================================
   EGGMONG ART STUDIO — content pack (v2)
   - 16 kid-friendly colors with English speech data
   - 9 official EGGMONG buddies
   - 11 coloring pages: official-character line art built from the
     real EGGMONG character images (raster bucket-fill pages)
   - 2 trace pages (dotted guide strokes, vector)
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
     COLORING PAGES (11) — raster bucket-fill pages.
     type: 'raster' — image is a 800×800 white-paper line-art PNG made
     from the official EGGMONG character originals (assets/pages/*.png).
     The app turns the ink lines into the fill barrier, keeps them on top
     with multiply, and counts the big enclosed regions for progress.
     ============================================================ */
  var COLORING = [
    { id: 'c01-eggmong',    type: 'raster', image: 'assets/pages/c01-eggmong.png',
      title: 'Eggmong Says Hi!', subtitle: 'My official EGGMONG buddy', category: 'EGGMONG Friends', badge: 'Character', buddy: 'eggmong' },
    { id: 'c02-bemong',     type: 'raster', image: 'assets/pages/c02-bemong.png',
      title: "Bemong's Rainbow Scarf", subtitle: 'Color the big rainbow scarf!', category: 'EGGMONG Friends', badge: 'Character', buddy: 'bemong' },
    { id: 'c03-qumong',     type: 'raster', image: 'assets/pages/c03-qumong.png',
      title: "Qumong's Pink Bow", subtitle: 'A big bow and a polka-dot collar!', category: 'EGGMONG Friends', badge: 'Character', buddy: 'qumong' },
    { id: 'c04-raramong',   type: 'raster', image: 'assets/pages/c04-raramong.png',
      title: "Raramong's Heart Wand", subtitle: 'A magic heart wand and wings!', category: 'EGGMONG Friends', badge: 'Character', buddy: 'raramong' },
    { id: 'c05-shumong',    type: 'raster', image: 'assets/pages/c05-shumong.png',
      title: "Shumong's Sky Flight", subtitle: 'A flying robot with a star wand!', category: 'EGGMONG Friends', badge: 'Character', buddy: 'shumong' },
    { id: 'c06-jjamong',    type: 'raster', image: 'assets/pages/c06-jjamong.png',
      title: "Jjamong's Builder Day", subtitle: 'A polka-dot cap and big green gloves!', category: 'EGGMONG Friends', badge: 'Character', buddy: 'jjamong' },
    { id: 'c07-byeolsarang',type: 'raster', image: 'assets/pages/c07-byeolsarang.png',
      title: "Byeolsarang's Star Night", subtitle: 'A star wand and a twirly skirt!', category: 'EGGMONG Friends', badge: 'Character', buddy: 'byeolsarang' },
    { id: 'c08-tamong',     type: 'raster', image: 'assets/pages/c08-tamong.png',
      title: 'Tamong the Flying Bus', subtitle: 'Beep beep! Color the happy flying bus!', category: 'EGGMONG Friends', badge: 'Character', buddy: 'tamong' },
    { id: 'c09-rocco',      type: 'raster', image: 'assets/pages/c09-rocco.png',
      title: "Rocco's Smiley Day", subtitle: 'Say hello to smiley robot Rocco!', category: 'EGGMONG Friends', badge: 'Character', buddy: 'rocco' },
    { id: 'c10-police',     type: 'raster', image: 'assets/pages/c10-police.png',
      title: 'Zoom-Zoom Police Car', subtitle: 'Wee-woo! Color the happy police car!', category: 'Vehicles', badge: 'Vehicle', buddy: 'tamong' },
    { id: 'c11-dino',       type: 'raster', image: 'assets/pages/c11-dino.png',
      title: 'Dino Roars Hello!', subtitle: 'A friendly baby dino and a spotted egg!', category: 'Dinosaurs', badge: 'Dino', buddy: 'jjamong' }
  ];

  /* ============================================================
     TRACE PAGES (2) — dotted guide strokes sampled into points.
     ============================================================ */
  function sampleLine(x1, y1, x2, y2, step) {
    var pts = [], d = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.round(d / (step || 22)));
    for (var i = 0; i <= n; i++) pts.push({ x: x1 + (x2 - x1) * i / n, y: y1 + (y2 - y1) * i / n });
    return pts;
  }
  function sampleEllipse(cx, cy, rx, ry, a0, a1, step, eggy) {
    var pts = [], approx = (Math.abs(a1 - a0) / (2 * Math.PI)) * 2 * Math.PI * (rx + ry) / 2;
    var n = Math.max(8, Math.round(approx / (step || 22)));
    for (var i = 0; i <= n; i++) {
      var t = a0 + (a1 - a0) * i / n;
      var x = cx + Math.cos(t) * rx;
      var y = cy + Math.sin(t) * ry;
      if (eggy) { // slightly egg-shaped
        var f = 1 - 0.14 * Math.sin(t); // narrower when sin(t) < 0 (top)
        x = cx + (x - cx) * f;
      }
      pts.push({ x: x, y: y });
    }
    return pts;
  }
  function sampleRoundedRect(x, y, w, h, r, step) {
    var pts = [];
    function arc(cx, cy, a0, a1) {
      var n = Math.max(2, Math.round((Math.abs(a1 - a0) * r) / (step || 22)));
      for (var i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r }); }
    }
    pts.push({ x: x + r, y: y });
    pts.push({ x: x + w - r, y: y });
    arc(x + w - r, y + r, -Math.PI / 2, 0);
    pts.push({ x: x + w, y: y + h - r });
    arc(x + w - r, y + h - r, 0, Math.PI / 2);
    pts.push({ x: x + r, y: y + h });
    arc(x + r, y + h - r, Math.PI / 2, Math.PI);
    pts.push({ x: x, y: y + r });
    arc(x + r, y + r, Math.PI, Math.PI * 1.5);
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

  var T01 = {
    id: 't01-egg',
    title: 'Trace an Egg Friend',
    subtitle: 'Follow the dots to draw a smiley egg!',
    badge: 'Trace',
    buddy: 'eggmong',
    preview: {
      fills: [
        { shape: P(eggD(500, 500, 250, 300)), fill: '#FFF3C4', stroke: true, width: 16 },
        { shape: E(380, 520, 32, 24), fill: '#FFB3C7', stroke: false },
        { shape: E(620, 520, 32, 24), fill: '#FFB3C7', stroke: false },
        { shape: E(420, 440, 36, 36), fill: '#FFFFFF', stroke: true, width: 12 },
        { shape: E(580, 440, 36, 36), fill: '#FFFFFF', stroke: true, width: 12 },
        { shape: E(424, 446, 14, 15), fill: '#1E293B', stroke: false },
        { shape: E(576, 446, 14, 15), fill: '#1E293B', stroke: false },
        { shape: P('M 410 560 Q 500 660 590 560'), fill: null, stroke: true, width: 14 }
      ]
    },
    guides: [
      { id: 'egg',   label: 'Egg outline', points: sampleEllipse(500, 500, 250, 300, -Math.PI / 2, Math.PI * 1.5, 22, true), closed: true },
      { id: 'eyeL',  label: 'Left eye',   points: sampleEllipse(420, 440, 36, 36, 0, Math.PI * 2, 14), closed: true },
      { id: 'eyeR',  label: 'Right eye',  points: sampleEllipse(580, 440, 36, 36, 0, Math.PI * 2, 14), closed: true },
      { id: 'cheekL', label: 'Left cheek', points: sampleEllipse(380, 520, 32, 24, 0, Math.PI * 2, 16), closed: true },
      { id: 'cheekR', label: 'Right cheek', points: sampleEllipse(620, 520, 32, 24, 0, Math.PI * 2, 16), closed: true },
      { id: 'smile', label: 'Smile',      points: sampleQuad(410, 560, 500, 660, 590, 560, 16), closed: false }
    ]
  };

  var T02 = {
    id: 't02-car',
    title: 'Trace a Little Car',
    subtitle: 'Follow the dots to draw a vroom-vroom car!',
    badge: 'Trace',
    buddy: 'tamong',
    preview: {
      fills: [
        { shape: R(180, 480, 640, 230, 88), fill: '#FF6B6B', stroke: true, width: 16 },
        { shape: P('M 360 480 L 456 356 Q 476 330 512 330 L 640 330 Q 680 330 696 366 L 750 480 Z'), fill: '#FFD93D', stroke: true, width: 16 },
        { shape: P('M 410 460 L 482 372 Q 492 358 512 358 L 544 358 L 544 460 Z'), fill: '#BFE6FF', stroke: true, width: 12 },
        { shape: P('M 566 358 L 638 358 Q 656 358 666 380 L 706 460 L 566 460 Z'), fill: '#BFE6FF', stroke: true, width: 12 },
        { shape: E(360, 710, 78, 78), fill: '#3A4660', stroke: true, width: 16 },
        { shape: E(360, 710, 34, 34), fill: '#E2E8F0', stroke: true, width: 12 },
        { shape: E(660, 710, 78, 78), fill: '#3A4660', stroke: true, width: 16 },
        { shape: E(660, 710, 34, 34), fill: '#E2E8F0', stroke: true, width: 12 }
      ]
    },
    guides: [
      { id: 'body',   label: 'Car body', points: sampleRoundedRect(180, 480, 640, 230, 88, 24), closed: true },
      { id: 'roof',   label: 'Roof',     points: [].concat(sampleLine(360, 480, 456, 356, 20), sampleQuad(456, 356, 476, 330, 512, 330, 14), sampleLine(512, 330, 640, 330, 22), sampleQuad(640, 330, 680, 330, 696, 366, 14), sampleLine(696, 366, 750, 480, 20)), closed: false },
      { id: 'wheelL', label: 'Left wheel',  points: sampleEllipse(360, 710, 78, 78, 0, Math.PI * 2, 20), closed: true },
      { id: 'wheelR', label: 'Right wheel', points: sampleEllipse(660, 710, 78, 78, 0, Math.PI * 2, 20), closed: true },
      { id: 'window', label: 'Window',      points: sampleRoundedRect(420, 372, 270, 86, 26, 20), closed: true }
    ]
  };

  window.EGGMONG_ART_PAGES = {
    version: '2.0.0',
    canvasSize: 1000,
    rasterSize: 800,
    colors: COLORS,
    buddies: BUDDIES,
    coloring: COLORING,
    trace: [T01, T02],
    /* helper re-exported for app.js (Path2D builders) */
    _helpers: { eggD: eggD, capsuleD: capsuleD }
  };
})();
