/* ============================================================
   EGGMONG ART STUDIO — content pack (MVP)
   - 16 kid-friendly colors with English speech data
   - 9 official EGGMONG buddies
   - 5 coloring pages (line-art regions, bucket-fill ready)
   - 2 trace pages (dotted guide strokes)
   Everything is plain data + small geometry helpers so Kim
   (김실장) can port pages to the JSON schema in README.md.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- geometry helpers (produce SVG path strings) ---------- */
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

  function starD(cx, cy, R, r, n, rot) {
    n = n || 5; r = r || R * 0.46; rot = (rot === undefined) ? -Math.PI / 2 : rot;
    var pts = [];
    for (var i = 0; i < n * 2; i++) {
      var rad = (i % 2 === 0) ? R : r;
      var a = rot + i * Math.PI / n;
      pts.push((cx + Math.cos(a) * rad).toFixed(1) + ' ' + (cy + Math.sin(a) * rad).toFixed(1));
    }
    return 'M ' + pts.join(' L ') + ' Z';
  }

  function heartD(cx, cy, s) {
    return 'M ' + cx + ' ' + (cy + s * 0.9) +
      ' C ' + (cx - s * 0.25) + ' ' + (cy + s * 0.55) + ', ' + (cx - s * 1.05) + ' ' + (cy + s * 0.1) + ', ' + (cx - s * 1.0) + ' ' + (cy - s * 0.35) +
      ' C ' + (cx - s * 0.95) + ' ' + (cy - s * 0.9) + ', ' + (cx - s * 0.25) + ' ' + (cy - s * 0.95) + ', ' + cx + ' ' + (cy - s * 0.42) +
      ' C ' + (cx + s * 0.25) + ' ' + (cy - s * 0.95) + ', ' + (cx + s * 0.95) + ' ' + (cy - s * 0.9) + ', ' + (cx + s * 1.0) + ' ' + (cy - s * 0.35) +
      ' C ' + (cx + s * 1.05) + ' ' + (cy + s * 0.1) + ', ' + (cx + s * 0.25) + ' ' + (cy + s * 0.55) + ', ' + cx + ' ' + (cy + s * 0.9) + ' Z';
  }

  function cloudD(cx, cy, w) {
    var s = w / 300;
    function X(v) { return +(cx + (v - 150) * s).toFixed(1); }
    function Y(v) { return +(cy + (v - 80) * s).toFixed(1); }
    return 'M ' + X(28) + ' ' + Y(118) +
      ' C ' + X(2) + ' ' + Y(118) + ', ' + X(2) + ' ' + Y(78) + ', ' + X(32) + ' ' + Y(74) +
      ' C ' + X(30) + ' ' + Y(42) + ', ' + X(72) + ' ' + Y(28) + ', ' + X(98) + ' ' + Y(48) +
      ' C ' + X(112) + ' ' + Y(8) + ', ' + X(176) + ' ' + Y(10) + ', ' + X(188) + ' ' + Y(46) +
      ' C ' + X(228) + ' ' + Y(38) + ', ' + X(262) + ' ' + Y(64) + ', ' + X(252) + ' ' + Y(74) +
      ' C ' + X(292) + ' ' + Y(76) + ', ' + X(292) + ' ' + Y(118) + ', ' + X(262) + ' ' + Y(118) + ' Z';
  }

  function appleD(cx, cy, s) {
    return 'M ' + cx + ' ' + (cy - s * 0.12) +
      ' C ' + (cx - s * 0.30) + ' ' + (cy - s * 0.55) + ', ' + (cx - s * 0.92) + ' ' + (cy - s * 0.52) + ', ' + (cx - s * 0.90) + ' ' + (cy + s * 0.14) +
      ' C ' + (cx - s * 0.88) + ' ' + (cy + s * 0.66) + ', ' + (cx - s * 0.42) + ' ' + (cy + s * 1.02) + ', ' + cx + ' ' + (cy + s * 0.78) +
      ' C ' + (cx + s * 0.42) + ' ' + (cy + s * 1.02) + ', ' + (cx + s * 0.88) + ' ' + (cy + s * 0.66) + ', ' + (cx + s * 0.90) + ' ' + (cy + s * 0.14) +
      ' C ' + (cx + s * 0.92) + ' ' + (cy - s * 0.52) + ', ' + (cx + s * 0.30) + ' ' + (cy - s * 0.55) + ', ' + cx + ' ' + (cy - s * 0.12) + ' Z';
  }

  function leafD(cx, cy, w, h, flip) {
    var f = flip ? -1 : 1;
    return 'M ' + (cx - f * w * 0.5) + ' ' + cy +
      ' Q ' + (cx - f * w * 0.05) + ' ' + (cy - h * 1.15) + ', ' + (cx + f * w * 0.55) + ' ' + (cy - h * 0.55) +
      ' Q ' + (cx + f * w * 0.2) + ' ' + (cy + h * 0.35) + ', ' + (cx - f * w * 0.5) + ' ' + cy + ' Z';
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
     COLORING PAGES (MVP 5)
     regions: fillable closed shapes (default white + ink outline)
     fixed:   always drawn small parts (eyes, pupils, knots...)
     lines:   ink strokes only (eyebrows, rays, seeds...)
     z-order = array order (earlier = behind)
     ============================================================ */

  /* ---------- C01 · Eggmong Says Hi! ---------- */
  var C01 = {
    id: 'c01-eggmong',
    title: 'Eggmong Says Hi!',
    subtitle: 'My official EGGMONG buddy',
    category: 'EGGMONG Friends',
    badge: 'Character',
    buddy: 'eggmong',
    regions: [
      /* background */
      { id: 'sun',   name: 'Sun',   shape: E(140, 140, 78, 78) },
      { id: 'cloud', name: 'Cloud', shape: P(cloudD(770, 150, 300)) },
      { id: 'star',  name: 'Star',  shape: P(starD(885, 300, 52, 24)) },
      { id: 'heart', name: 'Heart', shape: P(heartD(105, 330, 42)) },
      /* Eggmong: arms → body → shoes → hands → head → tuft → bow tie → face */
      { id: 'armL',  name: 'Left arm',  shape: P(capsuleD(362, 700, 244, 578, 40)) },
      { id: 'armR',  name: 'Right arm', shape: P(capsuleD(638, 700, 756, 578, 40)) },
      { id: 'body',  name: 'Body',  shape: E(500, 712, 190, 150) },
      { id: 'shoeL', name: 'Left shoe',  shape: E(405, 888, 92, 46) },
      { id: 'shoeR', name: 'Right shoe', shape: E(628, 882, 92, 46) },
      { id: 'handL', name: 'Left hand', shape: E(214, 522, 58, 60) },
      { id: 'handR', name: 'Right hand',shape: E(786, 522, 58, 60) },
      { id: 'head',  name: 'Head',  shape: P(eggD(500, 356, 196, 222)) },
      { id: 'tuft',  name: 'Tuft',  shape: P(
          'M 468 176 C 446 148, 448 104, 468 88 C 484 104, 486 140, 484 172 Z ' +
          'M 488 172 C 488 120, 500 82, 514 72 C 530 86, 534 128, 524 174 Z ' +
          'M 524 174 C 534 134, 552 108, 572 100 C 578 124, 568 154, 548 178 Z') },
      { id: 'bowtie', name: 'Bow tie', shape: P(
          'M 476 620 L 372 556 Q 336 620 372 684 Z M 524 620 L 628 556 Q 664 620 628 684 Z') },
      { id: 'cheekL', name: 'Left cheek',  shape: E(388, 436, 44, 30) },
      { id: 'cheekR', name: 'Right cheek', shape: E(612, 436, 44, 30) },
      { id: 'nose',  name: 'Nose',  shape: E(500, 412, 34, 26) },
      { id: 'mouth', name: 'Smile', shape: P('M 420 462 Q 500 476 580 462 Q 566 556 500 556 Q 434 556 420 462 Z') }
    ],
    fixed: [
      /* bow tie knot */
      { shape: E(500, 620, 38, 38), fill: '#FFFFFF', stroke: true },
      /* eyes */
      { shape: E(430, 330, 33, 41), fill: '#FFFFFF', stroke: true },
      { shape: E(570, 330, 33, 41), fill: '#FFFFFF', stroke: true },
      { shape: E(434, 338, 15, 17), fill: '#1E293B', stroke: false },
      { shape: E(566, 338, 15, 17), fill: '#1E293B', stroke: false },
      { shape: E(428, 331, 5, 5), fill: '#FFFFFF', stroke: false },
      { shape: E(560, 331, 5, 5), fill: '#FFFFFF', stroke: false }
    ],
    lines: [
      { shape: P('M 392 268 Q 428 246 462 268'), width: 15 },
      { shape: P('M 538 268 Q 572 246 608 268'), width: 15 },
      { shape: P('M 466 522 Q 500 500 534 522'), width: 10 },
      /* sun rays */
      { shape: P('M 140 32 L 140 8'), width: 12 },
      { shape: P('M 220 62 L 238 42'), width: 12 },
      { shape: P('M 248 140 L 272 140'), width: 12 },
      { shape: P('M 220 218 L 238 238'), width: 12 },
      { shape: P('M 60 62 L 42 42'), width: 12 },
      { shape: P('M 32 140 L 8 140'), width: 12 },
      { shape: P('M 60 218 L 42 238'), width: 12 },
      /* shoe soles */
      { shape: P('M 352 902 Q 405 924 458 902'), width: 9 },
      { shape: P('M 575 896 Q 628 918 681 896'), width: 9 },
      /* hand finger hints */
      { shape: P('M 188 488 Q 196 508 194 526'), width: 9 },
      { shape: P('M 812 488 Q 804 508 806 526'), width: 9 }
    ]
  };

  /* ---------- C02 · Bemong's Rainbow Scarf ---------- */
  var C02 = {
    id: 'c02-bemong',
    title: "Bemong's Rainbow Scarf",
    subtitle: 'Color 4 stripes for a rainbow!',
    category: 'EGGMONG Friends',
    badge: 'Character',
    buddy: 'bemong',
    regions: [
      { id: 'sun',   name: 'Sun',   shape: E(838, 148, 70, 70) },
      { id: 'cloud', name: 'Cloud', shape: P(cloudD(210, 152, 300)) },
      { id: 'star',  name: 'Star',  shape: P(starD(112, 320, 46, 21)) },
      { id: 'heart', name: 'Heart', shape: P(heartD(892, 322, 36)) },
      /* arms behind body */
      { id: 'armL',  name: 'Left arm',  shape: P(capsuleD(340, 704, 258, 792, 38)) },
      { id: 'armR',  name: 'Right arm', shape: P(capsuleD(660, 700, 760, 572, 38)) },
      { id: 'body',  name: 'Body',  shape: E(500, 730, 188, 142) },
      { id: 'shoeL', name: 'Left shoe',  shape: E(410, 892, 90, 45) },
      { id: 'shoeR', name: 'Right shoe', shape: E(600, 880, 90, 45) },
      { id: 'handL', name: 'Left hand', shape: E(246, 816, 52, 54) },
      { id: 'handR', name: 'Right hand',shape: E(784, 530, 58, 60) },
      /* rainbow bandana: 4 stripes, bottom first, upper stripes overlap on top */
      { id: 'scarf4', name: 'Scarf stripe 4', shape: P(
          'M 344 580 L 656 580 L 610 660 Q 560 755 500 790 Q 440 755 390 660 Z') },
      { id: 'scarf3', name: 'Scarf stripe 3', shape: P(
          'M 312 540 L 688 540 L 650 640 Q 500 760 350 640 Z') },
      { id: 'scarf2', name: 'Scarf stripe 2', shape: P(
          'M 296 500 L 704 500 L 680 600 Q 500 700 320 600 Z') },
      { id: 'scarf1', name: 'Scarf stripe 1', shape: P(
          'M 288 470 L 712 470 L 700 556 Q 500 648 300 556 Z') },
      /* head covers the top of the scarf */
      { id: 'head',  name: 'Head',  shape: P(eggD(500, 352, 192, 218)) },
      { id: 'tuft',  name: 'Tuft',  shape: P(
          'M 464 172 C 442 144, 444 100, 464 84 C 480 100, 482 136, 480 168 Z ' +
          'M 484 168 C 484 116, 496 78, 510 68 C 526 82, 530 124, 520 170 Z ' +
          'M 520 170 C 530 130, 548 104, 568 96 C 574 120, 564 150, 544 174 Z') },
      { id: 'cheekL', name: 'Left cheek',  shape: E(390, 434, 42, 28) },
      { id: 'cheekR', name: 'Right cheek', shape: E(610, 434, 42, 28) },
      { id: 'nose',  name: 'Nose',  shape: E(500, 410, 32, 25) },
      { id: 'mouth', name: 'Smile', shape: P('M 428 458 Q 500 472 572 458 Q 558 546 500 546 Q 442 546 428 458 Z') }
    ],
    fixed: [],
    lines: [
      /* happy closed eyes (^ ^) */
      { shape: P('M 396 340 Q 424 300 452 340'), width: 16 },
      { shape: P('M 548 340 Q 576 300 604 340'), width: 16 },
      { shape: P('M 462 520 Q 500 498 538 520'), width: 10 },
      /* sun rays */
      { shape: P('M 838 46 L 838 22'), width: 12 },
      { shape: P('M 912 72 L 928 52'), width: 12 },
      { shape: P('M 938 148 L 962 148'), width: 12 },
      { shape: P('M 912 224 L 928 244'), width: 12 },
      { shape: P('M 764 72 L 748 52'), width: 12 },
      { shape: P('M 738 148 L 714 148'), width: 12 },
      { shape: P('M 764 224 L 748 244'), width: 12 }
    ]
  };

  /* ---------- C03 · Zoom-Zoom Happy Car ---------- */
  var C03 = {
    id: 'c03-car',
    title: 'Zoom-Zoom Happy Car',
    subtitle: 'Beep beep! Color the little car.',
    category: 'Vehicles',
    badge: 'Vehicle',
    buddy: 'tamong',
    regions: [
      { id: 'sun',   name: 'Sun',   shape: E(140, 140, 72, 72) },
      { id: 'cloud', name: 'Cloud', shape: P(cloudD(770, 140, 290)) },
      { id: 'star',  name: 'Star',  shape: P(starD(898, 292, 44, 20)) },
      { id: 'road',  name: 'Road',  shape: R(36, 792, 928, 128, 62) },
      { id: 'body',  name: 'Car body', shape: R(118, 512, 764, 252, 92) },
      { id: 'cabin', name: 'Roof', shape: P(
          'M 318 540 L 438 392 Q 460 364 504 364 L 700 364 Q 746 364 768 408 L 824 540 Z') },
      { id: 'windowF', name: 'Front window', shape: P(
          'M 396 520 L 470 416 Q 484 398 508 398 L 540 398 L 540 520 Z') },
      { id: 'windowR', name: 'Back window', shape: P(
          'M 566 398 L 692 398 Q 714 398 726 422 L 774 520 L 566 520 Z') },
      { id: 'headlight', name: 'Headlight', shape: E(168, 628, 34, 44) },
      { id: 'tireL', name: 'Left tire',  shape: E(338, 762, 98, 98) },
      { id: 'tireR', name: 'Right tire', shape: E(698, 762, 98, 98) },
      { id: 'hubL',  name: 'Left hub',   shape: E(338, 762, 44, 44) },
      { id: 'hubR',  name: 'Right hub',  shape: E(698, 762, 44, 44) }
    ],
    fixed: [
      { shape: E(338, 762, 11, 11), fill: '#1E293B', stroke: false },
      { shape: E(698, 762, 11, 11), fill: '#1E293B', stroke: false },
      { shape: R(540, 700, 90, 14, 7), fill: '#FFFFFF', stroke: true }
    ],
    lines: [
      /* headlight beams */
      { shape: P('M 122 606 L 66 584'), width: 12 },
      { shape: P('M 114 630 L 54 630'), width: 12 },
      { shape: P('M 122 654 L 66 676'), width: 12 },
      /* road dashes */
      { shape: P('M 120 858 L 235 858'), width: 14 },
      { shape: P('M 380 858 L 495 858'), width: 14 },
      { shape: P('M 640 858 L 755 858'), width: 14 },
      { shape: P('M 860 858 L 900 858'), width: 14 },
      /* window shine */
      { shape: P('M 470 440 L 520 408'), width: 9 },
      { shape: P('M 644 426 L 700 408'), width: 9 },
      /* sun rays */
      { shape: P('M 140 40 L 140 18'), width: 12 },
      { shape: P('M 212 68 L 228 50'), width: 12 },
      { shape: P('M 240 140 L 262 140'), width: 12 },
      { shape: P('M 212 212 L 228 230'), width: 12 },
      { shape: P('M 68 68 L 52 50'), width: 12 },
      { shape: P('M 40 140 L 18 140'), width: 12 },
      { shape: P('M 68 212 L 52 230'), width: 12 }
    ]
  };

  /* ---------- C04 · Fruit Basket Fun ---------- */
  var C04 = {
    id: 'c04-fruit',
    title: 'Fruit Basket Fun',
    subtitle: 'Apple, orange, banana & strawberry!',
    category: 'Fruits',
    badge: 'Fruit',
    buddy: 'qumong',
    regions: [
      { id: 'sun',   name: 'Sun',   shape: E(856, 132, 68, 68) },
      { id: 'cloud', name: 'Cloud', shape: P(cloudD(220, 140, 280)) },
      { id: 'star',  name: 'Star',  shape: P(starD(112, 300, 42, 19)) },
      /* fruits behind the basket rim */
      { id: 'banana', name: 'Banana', shape: P(
          'M 640 648 C 660 524, 764 438, 836 468 C 784 494, 734 566, 706 664 Z') },
      { id: 'strawberry', name: 'Strawberry', shape: P(
          'M 300 488 C 362 474, 408 546, 384 618 C 362 668, 326 698, 300 710 C 274 698, 238 668, 216 618 C 192 546, 238 474, 300 488 Z') },
      { id: 'strawLeaf', name: 'Strawberry leaves', shape: P(
          'M 236 508 Q 262 452 300 482 Q 338 452 364 508 Q 336 528 300 512 Q 264 528 236 508 Z') },
      { id: 'apple', name: 'Apple', shape: P(appleD(470, 566, 112)) },
      { id: 'appleLeaf', name: 'Apple leaf', shape: P(leafD(540, 442, 88, 48)) },
      { id: 'orange', name: 'Orange', shape: E(630, 572, 88, 88) },
      { id: 'orangeLeaf', name: 'Orange leaf', shape: P(leafD(632, 460, 66, 36, true)) },
      /* basket in front */
      { id: 'basket', name: 'Basket', shape: P(
          'M 232 700 L 768 700 L 700 890 Q 688 922 654 922 L 346 922 Q 312 922 300 890 Z') },
      { id: 'rim', name: 'Basket rim', shape: R(200, 664, 600, 72, 36) }
    ],
    fixed: [],
    lines: [
      /* strawberry seeds */
      { shape: P('M 276 586 L 290 574'), width: 8 },
      { shape: P('M 322 582 L 336 594'), width: 8 },
      { shape: P('M 254 636 L 268 624'), width: 8 },
      { shape: P('M 300 626 L 314 614'), width: 8 },
      { shape: P('M 346 632 L 360 644'), width: 8 },
      { shape: P('M 278 686 L 292 674'), width: 8 },
      { shape: P('M 322 682 L 336 694'), width: 8 },
      /* apple stem & shine */
      { shape: P('M 470 508 Q 478 470 496 446'), width: 14 },
      { shape: P('M 400 540 Q 410 512 434 498'), width: 10 },
      /* orange shine & dot */
      { shape: P('M 580 540 Q 594 512 618 500'), width: 10 },
      { shape: E(632, 496, 7, 7), fill: '#1E293B', stroke: false },
      /* banana ridge */
      { shape: P('M 686 636 C 700 552, 762 500, 818 478'), width: 9 },
      /* basket weave */
      { shape: P('M 258 792 Q 500 822 742 792'), width: 10 },
      { shape: P('M 288 864 Q 500 892 712 864'), width: 10 },
      { shape: P('M 300 676 L 300 726'), width: 10 },
      { shape: P('M 430 676 L 430 726'), width: 10 },
      { shape: P('M 570 676 L 570 726'), width: 10 },
      { shape: P('M 700 676 L 700 726'), width: 10 },
      /* sun rays */
      { shape: P('M 856 34 L 856 14'), width: 12 },
      { shape: P('M 924 58 L 938 40'), width: 12 },
      { shape: P('M 950 132 L 972 132'), width: 12 },
      { shape: P('M 924 204 L 938 222'), width: 12 },
      { shape: P('M 788 58 L 774 40'), width: 12 },
      { shape: P('M 762 132 L 740 132'), width: 12 },
      { shape: P('M 788 204 L 774 222'), width: 12 }
    ]
  };

  /* ---------- C05 · Dino Roars Hello! ---------- */
  var C05 = {
    id: 'c05-dino',
    title: 'Dino Roars Hello!',
    subtitle: 'A friendly baby dinosaur and a spotted egg',
    category: 'Dinosaurs',
    badge: 'Dino',
    buddy: 'jjamong',
    regions: [
      { id: 'sun',   name: 'Sun',   shape: E(150, 140, 70, 70) },
      { id: 'cloud', name: 'Cloud', shape: P(cloudD(780, 140, 290)) },
      { id: 'star',  name: 'Star',  shape: P(starD(905, 248, 38, 17)) },
      { id: 'ground', name: 'Grass', shape: P('M 0 880 Q 250 832 500 862 Q 750 894 1000 848 L 1000 1000 L 0 1000 Z') },
      { id: 'egg', name: 'Baby egg', shape: P(eggD(168, 836, 62, 78)) },
      /* legs & back spikes peek out from behind the body */
      { id: 'legB', name: 'Back leg', shape: R(336, 720, 116, 172, 54) },
      { id: 'legF', name: 'Front leg', shape: R(540, 720, 116, 172, 54) },
      { id: 'spike1', name: 'Spike 1', shape: P('M 300 640 Q 330 500 362 486 Q 392 520 414 596 Z') },
      { id: 'spike2', name: 'Spike 2', shape: P('M 400 570 Q 436 410 468 398 Q 500 432 520 540 Z') },
      { id: 'spike3', name: 'Spike 3', shape: P('M 500 480 Q 540 330 570 320 Q 604 352 626 440 Z') },
      /* dino silhouette: tail to the left, head to the right */
      { id: 'dino', name: 'Dinosaur', shape: P(
          'M 95 700 C 150 640, 230 630, 300 652 C 360 540, 430 480, 520 476 C 560 410, 610 350, 690 310 ' +
          'C 760 268, 870 290, 902 360 C 922 410, 895 450, 850 458 C 800 470, 760 466, 738 470 ' +
          'C 716 540, 708 590, 680 630 C 660 730, 590 800, 500 806 C 400 812, 300 770, 250 730 ' +
          'C 190 726, 130 722, 95 700 Z') },
      { id: 'belly', name: 'Belly', shape: E(505, 670, 90, 72) },
      { id: 'spot1', name: 'Spot 1', shape: E(250, 696, 20, 18) },
      { id: 'spot2', name: 'Spot 2', shape: E(330, 664, 22, 20) },
      { id: 'spot3', name: 'Spot 3', shape: E(630, 530, 20, 18) },
      { id: 'arm',  name: 'Arm',  shape: P(capsuleD(646, 608, 724, 664, 26)) },
      { id: 'cheek', name: 'Cheek', shape: E(838, 400, 26, 18) }
    ],
    fixed: [
      { shape: E(764, 360, 38, 44), fill: '#FFFFFF', stroke: true },
      { shape: E(770, 366, 17, 18), fill: '#1E293B', stroke: false },
      { shape: E(763, 358, 5, 5), fill: '#FFFFFF', stroke: false },
      { shape: E(872, 394, 9, 8), fill: '#1E293B', stroke: false }
    ],
    lines: [
      /* smile & eyebrow */
      { shape: P('M 790 446 Q 834 476 882 436'), width: 12 },
      { shape: P('M 716 298 Q 748 282 782 296'), width: 13 },
      /* egg spots */
      { shape: E(148, 800, 14, 16), fill: '#1E293B', stroke: false },
      { shape: E(186, 846, 17, 19), fill: '#1E293B', stroke: false },
      { shape: E(156, 880, 11, 13), fill: '#1E293B', stroke: false },
      /* toes */
      { shape: P('M 364 882 Q 394 898 424 882'), width: 9 },
      { shape: P('M 568 882 Q 598 898 628 882'), width: 9 },
      /* grass tufts */
      { shape: P('M 210 900 Q 220 870 232 888'), width: 9 },
      { shape: P('M 760 886 Q 772 858 784 878'), width: 9 },
      /* sun rays */
      { shape: P('M 150 40 L 150 18'), width: 12 },
      { shape: P('M 222 68 L 238 50'), width: 12 },
      { shape: P('M 250 140 L 272 140'), width: 12 },
      { shape: P('M 222 212 L 238 230'), width: 12 },
      { shape: P('M 78 68 L 62 50'), width: 12 },
      { shape: P('M 50 140 L 28 140'), width: 12 },
      { shape: P('M 78 212 L 62 230'), width: 12 }
    ]
  };

  /* ============================================================
     TRACE PAGES (MVP 2) — dotted guide strokes sampled into points.
     ============================================================ */
  function sampleLine(x1, y1, x2, y2, step) {
    var pts = [], d = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.round(d / (step || 22)));
    for (var i = 0; i <= n; i++) pts.push({ x: x1 + (x2 - x1) * i / n, y: y1 + (y2 - y1) * i / n });
    return pts;
  }
  function sampleEllipse(cx, cy, rx, ry, a0, a1, step, eggy) {
    var pts = [], maxR = Math.max(rx, ry), approx = (Math.abs(a1 - a0) / (2 * Math.PI)) * 2 * Math.PI * (rx + ry) / 2;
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
    /* example preview strokes (for the picker thumbnail) */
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
    version: '1.0.0',
    canvasSize: 1000,
    colors: COLORS,
    buddies: BUDDIES,
    coloring: [C01, C02, C03, C04, C05],
    trace: [T01, T02],
    /* helper re-exported for app.js (Path2D builders) */
    _helpers: { eggD: eggD, capsuleD: capsuleD }
  };
})();
