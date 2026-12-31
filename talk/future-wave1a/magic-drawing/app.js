/* ============================================================
   EGGMONG MAGIC DRAWING — Wave 1A on-device 2D puppet prototype
   100% local: Canvas 2D + Web Audio synthesis + speechSynthesis.
   No generative AI, no network requests, no uploads.
   ============================================================ */
(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const INK = '#1E293B';
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------------- canvas drawing helpers ---------------- */
  function rrPath(ctx, x, y, w, h, r) {
    const k = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + k, y);
    ctx.arcTo(x + w, y, x + w, y + h, k);
    ctx.arcTo(x + w, y + h, x, y + h, k);
    ctx.arcTo(x, y + h, x, y, k);
    ctx.arcTo(x, y, x + w, y, k);
    ctx.closePath();
  }
  function paint(ctx, fill, lw = 10, stroke = INK) {
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (lw > 0) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
  }
  function circle(ctx, x, y, r, fill, lw = 10) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); paint(ctx, fill, lw); }
  function ellipse(ctx, x, y, rx, ry, fill, lw = 10) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); paint(ctx, fill, lw); }
  function starPath(ctx, cx, cy, outer, inner, points = 5, rot = -Math.PI / 2) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = rot + (i * Math.PI) / points;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }
  function cloudBlob(ctx, cx, cy, s, fill) {
    ctx.beginPath();
    ctx.arc(cx - 46 * s, cy + 8 * s, 34 * s, 0, TAU);
    ctx.arc(cx - 10 * s, cy - 16 * s, 42 * s, 0, TAU);
    ctx.arc(cx + 34 * s, cy, 34 * s, 0, TAU);
    ctx.arc(cx + 4 * s, cy + 16 * s, 36 * s, 0, TAU);
    ctx.fillStyle = fill; ctx.fill();
  }

  /* ---------------- ROCKET parts ---------------- */
  function rocketBodyPath(ctx) {
    ctx.beginPath();
    ctx.moveTo(450, 148);
    ctx.bezierCurveTo(562, 178, 568, 420, 546, 604);
    ctx.lineTo(354, 604);
    ctx.bezierCurveTo(332, 420, 338, 178, 450, 148);
    ctx.closePath();
  }
  function drawRocketFlame(ctx) {
    ctx.beginPath();
    ctx.moveTo(450, 812);
    ctx.bezierCurveTo(372, 748, 406, 668, 398, 618);
    ctx.quadraticCurveTo(450, 648, 502, 618);
    ctx.bezierCurveTo(494, 668, 528, 748, 450, 812);
    ctx.closePath(); paint(ctx, '#FF8A4C', 10);
    ctx.beginPath();
    ctx.moveTo(450, 768);
    ctx.bezierCurveTo(408, 722, 424, 670, 424, 640);
    ctx.quadraticCurveTo(450, 656, 476, 640);
    ctx.bezierCurveTo(476, 670, 492, 722, 450, 768);
    ctx.closePath(); paint(ctx, '#FFC93C', 8);
    ctx.beginPath();
    ctx.moveTo(450, 726);
    ctx.bezierCurveTo(432, 700, 438, 672, 438, 660);
    ctx.quadraticCurveTo(450, 668, 462, 660);
    ctx.bezierCurveTo(462, 672, 468, 700, 450, 726);
    ctx.closePath(); paint(ctx, '#FFF6D8', 0);
  }
  function drawRocketBody(ctx) {
    ctx.beginPath(); ctx.moveTo(372, 512); ctx.quadraticCurveTo(296, 560, 262, 672);
    ctx.quadraticCurveTo(332, 654, 396, 620); ctx.closePath(); paint(ctx, '#FF7B6B', 10);
    ctx.beginPath(); ctx.moveTo(528, 512); ctx.quadraticCurveTo(604, 560, 638, 672);
    ctx.quadraticCurveTo(568, 654, 504, 620); ctx.closePath(); paint(ctx, '#FF7B6B', 10);
    rrPath(ctx, 368, 580, 164, 48, 18); paint(ctx, '#FFC93C', 10);
    rocketBodyPath(ctx); ctx.fillStyle = '#FFFDF6'; ctx.fill();
    ctx.save(); rocketBodyPath(ctx); ctx.clip();
    ctx.beginPath(); ctx.moveTo(300, 140); ctx.lineTo(600, 140); ctx.lineTo(600, 286);
    ctx.quadraticCurveTo(450, 336, 300, 286); ctx.closePath();
    ctx.fillStyle = '#FF7B6B'; ctx.fill();
    ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(320, 318); ctx.quadraticCurveTo(450, 362, 580, 318);
    ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.strokeStyle = '#FFC93C'; ctx.stroke();
    ctx.restore();
    rocketBodyPath(ctx); paint(ctx, null, 10);
    circle(ctx, 404, 552, 10, '#FFC93C', 6);
    circle(ctx, 496, 552, 10, '#FFC93C', 6);
  }
  function drawRocketWindow(ctx) {
    circle(ctx, 450, 420, 80, '#FFC93C', 10);
    circle(ctx, 450, 420, 54, '#6ED3F5', 10);
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(450, 420, 34, Math.PI * 1.05, Math.PI * 1.42); ctx.stroke();
    ctx.beginPath(); ctx.arc(450, 420, 22, Math.PI * 1.6, Math.PI * 1.78); ctx.stroke();
    circle(ctx, 450, 342, 5, INK, 0);
  }

  /* ---------------- DINOSAUR parts ---------------- */
  function spike(ctx, x1, y1, x2, y2, x3, y3) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath();
    paint(ctx, '#FFC93C', 10);
  }
  function drawDinoTail(ctx) {
    ctx.beginPath();
    ctx.moveTo(380, 520);
    ctx.quadraticCurveTo(250, 500, 120, 500);
    ctx.quadraticCurveTo(250, 612, 392, 622);
    ctx.closePath(); paint(ctx, '#57C785', 10);
    spike(ctx, 262, 512, 232, 460, 214, 526);
    spike(ctx, 182, 504, 150, 464, 138, 514);
  }
  function dinoLegDrawer(x) {
    return (ctx) => {
      rrPath(ctx, x, 590, 68, 124, 26); paint(ctx, '#57C785', 10);
      rrPath(ctx, x - 10, 692, 112, 48, 22); paint(ctx, '#49B575', 10);
      ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + 74, 706); ctx.lineTo(x + 74, 726); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 92, 706); ctx.lineTo(x + 92, 726); ctx.stroke();
    };
  }
  function drawDinoBody(ctx) {
    ctx.beginPath(); ctx.moveTo(342, 374); ctx.lineTo(270, 350); ctx.lineTo(322, 432); ctx.closePath(); paint(ctx, '#FFC93C', 10);
    ctx.beginPath(); ctx.moveTo(310, 442); ctx.lineTo(230, 450); ctx.lineTo(314, 514); ctx.closePath(); paint(ctx, '#FFC93C', 10);
    ellipse(ctx, 450, 490, 152, 166, '#57C785', 10);
    ellipse(ctx, 474, 538, 92, 100, '#FFF1C2', 8);
    circle(ctx, 360, 446, 13, '#3FAE6E', 0);
    circle(ctx, 388, 508, 9, '#3FAE6E', 0);
  }
  function drawDinoHead(ctx) {
    ctx.beginPath(); ctx.moveTo(462, 252); ctx.lineTo(444, 186); ctx.lineTo(512, 226); ctx.closePath(); paint(ctx, '#FFC93C', 10);
    ctx.beginPath(); ctx.moveTo(512, 232); ctx.lineTo(526, 168); ctx.lineTo(568, 228); ctx.closePath(); paint(ctx, '#FFC93C', 10);
    circle(ctx, 520, 336, 106, '#57C785', 10);
    rrPath(ctx, 545, 340, 152, 96, 46); paint(ctx, '#57C785', 10);
    circle(ctx, 646, 374, 7, INK, 0);
    circle(ctx, 672, 374, 7, INK, 0);
    ctx.beginPath(); ctx.moveTo(586, 408); ctx.quadraticCurveTo(622, 432, 660, 410);
    ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.stroke();
    ellipse(ctx, 540, 306, 30, 34, '#FFFFFF', 8);
    circle(ctx, 548, 312, 15, INK, 0);
    circle(ctx, 553, 306, 5, '#FFFFFF', 0);
    circle(ctx, 512, 384, 16, '#FFB0A0', 0);
    ctx.beginPath(); ctx.moveTo(514, 262); ctx.quadraticCurveTo(536, 250, 560, 262);
    ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke();
  }

  /* ---------------- CAR parts ---------------- */
  function drawCarBody(ctx) {
    ctx.beginPath();
    ctx.moveTo(318, 470); ctx.lineTo(378, 340); ctx.quadraticCurveTo(392, 318, 422, 318);
    ctx.lineTo(566, 318); ctx.quadraticCurveTo(598, 320, 614, 352); ctx.lineTo(666, 470);
    ctx.closePath(); paint(ctx, '#FFD36E', 10);
    rrPath(ctx, 394, 344, 88, 84, 18); paint(ctx, '#8FE0F7', 8);
    rrPath(ctx, 502, 344, 108, 84, 18); paint(ctx, '#8FE0F7', 8);
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(412, 362); ctx.lineTo(430, 352); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(522, 362); ctx.lineTo(540, 352); ctx.stroke();
    rrPath(ctx, 140, 456, 620, 174, 62); paint(ctx, '#FF8A7A', 10);
    ctx.beginPath(); ctx.moveTo(486, 480); ctx.lineTo(486, 604);
    ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke();
    rrPath(ctx, 440, 520, 34, 12, 6); paint(ctx, INK, 0);
    circle(ctx, 706, 548, 24, '#FFF3A8', 8);
    circle(ctx, 186, 548, 20, '#FF5C5C', 8);
    rrPath(ctx, 148, 598, 56, 24, 10); paint(ctx, '#FFFFFF', 8);
    rrPath(ctx, 676, 598, 56, 24, 10); paint(ctx, '#FFFFFF', 8);
    starPath(ctx, 400, 556, 26, 12); paint(ctx, '#FFC93C', 6);
  }
  function carWheelDrawer(cx) {
    return (ctx) => {
      circle(ctx, cx, 652, 80, '#2B3548', 10);
      circle(ctx, cx, 652, 46, '#FFF3C4', 8);
      circle(ctx, cx, 652, 16, '#FFC93C', 7);
      ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 18, 652 + Math.sin(a) * 18);
        ctx.lineTo(cx + Math.cos(a) * 40, 652 + Math.sin(a) * 40);
        ctx.stroke();
      }
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        circle(ctx, cx + Math.cos(a) * 64, 652 + Math.sin(a) * 64, 5, '#FFC93C', 0);
      }
    };
  }

  /* ---------------- CAT parts ---------------- */
  function drawCatTail(ctx) {
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(556, 646); ctx.bezierCurveTo(690, 676, 744, 566, 690, 462);
    ctx.lineWidth = 58; ctx.strokeStyle = INK; ctx.stroke();
    ctx.lineWidth = 36; ctx.strokeStyle = '#FFB25C'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(684, 478); ctx.lineTo(692, 470);
    ctx.lineWidth = 16; ctx.strokeStyle = '#FFF3DC'; ctx.stroke();
  }
  function drawCatBody(ctx) {
    ellipse(ctx, 450, 592, 156, 146, '#FFD08A', 10);
    ellipse(ctx, 450, 622, 94, 100, '#FFF3DC', 8);
    ctx.strokeStyle = '#F2A65A'; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(316, 540); ctx.lineTo(344, 560); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(310, 590); ctx.lineTo(340, 606); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(584, 540); ctx.lineTo(556, 560); ctx.stroke();
  }
  function drawCatPaw(ctx) {
    ctx.save();
    ctx.translate(334, 520); ctx.rotate(-0.18);
    rrPath(ctx, -42, 0, 84, 132, 40); paint(ctx, '#FFD08A', 10);
    circle(ctx, -16, 104, 9, '#FF9C93', 0);
    circle(ctx, 16, 104, 9, '#FF9C93', 0);
    circle(ctx, 0, 82, 12, '#FF9C93', 0);
    ctx.restore();
  }
  function drawCatHead(ctx) {
    ctx.beginPath(); ctx.moveTo(352, 292); ctx.lineTo(316, 152); ctx.lineTo(440, 226); ctx.closePath(); paint(ctx, '#FFD08A', 10);
    ctx.beginPath(); ctx.moveTo(548, 292); ctx.lineTo(584, 152); ctx.lineTo(460, 226); ctx.closePath(); paint(ctx, '#FFD08A', 10);
    ctx.beginPath(); ctx.moveTo(358, 268); ctx.lineTo(338, 190); ctx.lineTo(408, 232); ctx.closePath(); paint(ctx, '#FF9C93', 0);
    ctx.beginPath(); ctx.moveTo(542, 268); ctx.lineTo(562, 190); ctx.lineTo(492, 232); ctx.closePath(); paint(ctx, '#FF9C93', 0);
    ellipse(ctx, 450, 360, 126, 116, '#FFD08A', 10);
    ctx.strokeStyle = '#F2A65A'; ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(450, 258); ctx.lineTo(450, 292); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(416, 262); ctx.lineTo(426, 292); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(484, 262); ctx.lineTo(474, 292); ctx.stroke();
    ellipse(ctx, 404, 350, 28, 34, '#FFFFFF', 8);
    ellipse(ctx, 496, 350, 28, 34, '#FFFFFF', 8);
    circle(ctx, 408, 354, 14, INK, 0);
    circle(ctx, 500, 354, 14, INK, 0);
    circle(ctx, 413, 348, 5, '#FFFFFF', 0);
    circle(ctx, 505, 348, 5, '#FFFFFF', 0);
    ctx.beginPath(); ctx.moveTo(450, 388); ctx.lineTo(436, 376); ctx.lineTo(464, 376); ctx.closePath(); paint(ctx, '#FF9C93', 7);
    ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(450, 392); ctx.quadraticCurveTo(432, 418, 412, 402); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(450, 392); ctx.quadraticCurveTo(468, 418, 488, 402); ctx.stroke();
    circle(ctx, 356, 400, 20, '#FFB0A0', 0);
    circle(ctx, 544, 400, 20, '#FFB0A0', 0);
    ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(340, 372); ctx.lineTo(290, 358); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(340, 392); ctx.lineTo(290, 398); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(560, 372); ctx.lineTo(610, 358); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(560, 392); ctx.lineTo(610, 398); ctx.stroke();
  }

  /* ---------------- PUPPET catalog ---------------- */
  const PUPPETS = {
    rocket: {
      name: '로켓', en: 'Rocket', emoji: '🚀', buddy: 'shumong',
      intro: { ko: '로켓을 골랐어! 어떤 부분을 움직여 볼까? 🚀', en: 'You picked the rocket! Which part should move?' },
      layers: [
        { id: 'flame', draw: drawRocketFlame, pivot: [450, 632] },
        { id: 'body', draw: drawRocketBody, pivot: [450, 480] },
        { id: 'window', draw: drawRocketWindow, pivot: [450, 420] },
      ],
      motions: [
        { id: 'fly', part: 'all', mode: 'fly', ico: '🚀', label: '날아오르기', en: 'Fly', say: { ko: '와! 로켓이 하늘을 날아올라요!', en: 'Wow! The rocket is flying up high!' } },
        { id: 'float', part: 'all', mode: 'float', ico: '🌙', label: '둥실', en: 'Float', say: { ko: '로켓이 둥실둥실 떠요!', en: 'The rocket is floating softly!' } },
        { id: 'flicker', part: 'flame', mode: 'flicker', ico: '🔥', label: '불꽃 부르릉', en: 'Fire', say: { ko: '로켓 불꽃이 부르릉 타올라요!', en: 'The rocket flame is roaring!' } },
        { id: 'glow', part: 'window', mode: 'glow', ico: '✨', label: '창문 반짝', en: 'Glow', say: { ko: '로켓 창문이 반짝반짝 빛나요!', en: 'The rocket window is sparkling!' } },
        { id: 'dance', part: 'all', mode: 'dance', ico: '💃', label: '춤추기', en: 'Dance', say: { ko: '로켓이 신나게 춤춰요!', en: 'The rocket is dancing happily!' } },
        { id: 'jump', part: 'all', mode: 'jump', ico: '🦘', label: '점프', en: 'Jump', say: { ko: '로켓이 폴짝 뛰어올라요!', en: 'The rocket is jumping high!' } },
      ],
    },
    dino: {
      name: '공룡', en: 'Dinosaur', emoji: '🦖', buddy: 'jjamong',
      intro: { ko: '아기 공룡을 골랐어! 꼬리, 고개, 다리 중 뭘 움직여 볼까? 🦖', en: 'You picked the baby dinosaur! Tail, head, or legs?' },
      layers: [
        { id: 'tail', draw: drawDinoTail, pivot: [360, 570] },
        { id: 'legL', draw: dinoLegDrawer(376), pivot: [410, 612] },
        { id: 'legR', draw: dinoLegDrawer(496), pivot: [530, 612] },
        { id: 'body', draw: drawDinoBody, pivot: [450, 500] },
        { id: 'head', draw: drawDinoHead, pivot: [486, 440] },
      ],
      motions: [
        { id: 'tail', part: 'tail', mode: 'wiggle', ico: '🦖', label: '꼬리 흔들', en: 'Tail wiggle', say: { ko: '공룡 꼬리가 흔들흔들!', en: 'The dinosaur tail is wiggling!' } },
        { id: 'head', part: 'head', mode: 'nod', ico: '🙂', label: '고개 끄덕', en: 'Head nod', say: { ko: '공룡이 고개를 끄덕끄덕!', en: 'The dinosaur is nodding its head!' } },
        { id: 'walk', part: ['legL', 'legR'], mode: 'walk', ico: '🦵', label: '걷기', en: 'Walk', say: { ko: '공룡이 아장아장 걸어가요!', en: 'The dinosaur is walking along!' } },
        { id: 'jump', part: 'all', mode: 'jump', ico: '🦘', label: '점프', en: 'Jump', say: { ko: '공룡이 폴짝 뛰어요!', en: 'The dinosaur is jumping!' } },
        { id: 'dance', part: 'all', mode: 'dance', ico: '💃', label: '춤추기', en: 'Dance', say: { ko: '공룡이 신나게 춤춰요!', en: 'The dinosaur is dancing!' } },
        { id: 'float', part: 'all', mode: 'float', ico: '🌙', label: '둥실', en: 'Float', say: { ko: '공룡이 둥실둥실 떠올라요!', en: 'The dinosaur is floating up!' } },
      ],
    },
    car: {
      name: '자동차', en: 'Car', emoji: '🚗', buddy: 'qumong',
      intro: { ko: '자동차를 골랐어! 바퀴를 굴려 볼까? 🚗', en: 'You picked the car! Let\'s roll the wheels!' },
      layers: [
        { id: 'body', draw: drawCarBody, pivot: [450, 520] },
        { id: 'wheelL', draw: carWheelDrawer(310), pivot: [310, 652] },
        { id: 'wheelR', draw: carWheelDrawer(610), pivot: [610, 652] },
      ],
      motions: [
        { id: 'roll', part: ['wheelL', 'wheelR'], mode: 'roll', ico: '🛞', label: '바퀴 굴리기', en: 'Roll wheels', say: { ko: '자동차 바퀴가 데굴데굴 굴러가요!', en: 'The car wheels are rolling round and round!' } },
        { id: 'drive', part: 'all', mode: 'drive', spinWhile: ['wheelL', 'wheelR'], ico: '💨', label: '달려가기', en: 'Drive', say: { ko: '자동차가 부릉부릉 달려가요!', en: 'The car is driving fast!' } },
        { id: 'jump', part: 'all', mode: 'jump', ico: '🦘', label: '점프', en: 'Jump', say: { ko: '자동차가 폴짝 뛰어올라요!', en: 'The car is jumping!' } },
        { id: 'dance', part: 'all', mode: 'dance', ico: '💃', label: '춤추기', en: 'Dance', say: { ko: '자동차가 신나게 춤춰요!', en: 'The car is dancing!' } },
        { id: 'float', part: 'all', mode: 'float', ico: '🌙', label: '둥실', en: 'Float', say: { ko: '자동차가 둥실둥실 떠요!', en: 'The car is floating softly!' } },
        { id: 'glow', part: 'body', mode: 'glow', ico: '✨', label: '반짝', en: 'Sparkle', say: { ko: '자동차가 반짝반짝 빛나요!', en: 'The car is sparkling!' } },
      ],
    },
    cat: {
      name: '고양이', en: 'Cat', emoji: '🐈', buddy: 'raramong',
      intro: { ko: '고양이를 골랐어! 꼬리랑 고개, 앞발을 움직여 볼까? 🐈', en: 'You picked the cat! Let\'s move its tail, head, and paw!' },
      layers: [
        { id: 'tail', draw: drawCatTail, pivot: [556, 646] },
        { id: 'body', draw: drawCatBody, pivot: [450, 600] },
        { id: 'paw', draw: drawCatPaw, pivot: [334, 525] },
        { id: 'head', draw: drawCatHead, pivot: [450, 470] },
      ],
      motions: [
        { id: 'tail', part: 'tail', mode: 'wiggle', ico: '🐈', label: '꼬리 흔들', en: 'Tail wiggle', say: { ko: '고양이 꼬리가 살랑살랑!', en: 'The cat tail is swishing!' } },
        { id: 'head', part: 'head', mode: 'nod', ico: '🙂', label: '고개 갸웃', en: 'Head tilt', say: { ko: '고양이가 고개를 갸웃갸웃!', en: 'The cat is tilting its head!' } },
        { id: 'paw', part: 'paw', mode: 'wave', ico: '🐾', label: '앞발 흔들', en: 'Paw wave', say: { ko: '고양이 앞발을 흔들어요! 안녕!', en: 'The cat is waving its paw! Hello!' } },
        { id: 'jump', part: 'all', mode: 'jump', ico: '🦘', label: '점프', en: 'Jump', say: { ko: '고양이가 폴짝 뛰어요!', en: 'The cat is jumping!' } },
        { id: 'dance', part: 'all', mode: 'dance', ico: '💃', label: '춤추기', en: 'Dance', say: { ko: '고양이가 신나게 춤춰요!', en: 'The cat is dancing!' } },
        { id: 'float', part: 'all', mode: 'float', ico: '🌙', label: '둥실', en: 'Float', say: { ko: '고양이가 둥실둥실 떠요!', en: 'The cat is floating softly!' } },
      ],
    },
  };

  const SHARED_MOTIONS = [
    { id: 'float', part: 'all', mode: 'float', ico: '🌙', label: '둥실', en: 'Float', say: { ko: '내 그림이 둥실둥실 떠요!', en: 'My drawing is floating softly!' } },
    { id: 'fly', part: 'all', mode: 'fly', ico: '🚀', label: '날아오르기', en: 'Fly', say: { ko: '내 그림이 하늘 높이 날아올라요!', en: 'My drawing is flying up high!' } },
    { id: 'dance', part: 'all', mode: 'dance', ico: '💃', label: '춤추기', en: 'Dance', say: { ko: '내 그림이 신나게 춤춰요!', en: 'My drawing is dancing happily!' } },
    { id: 'jump', part: 'all', mode: 'jump', ico: '🦘', label: '점프', en: 'Jump', say: { ko: '내 그림이 폴짝 뛰어요!', en: 'My drawing is jumping!' } },
    { id: 'spin', part: 'all', mode: 'spin', ico: '🔄', label: '빙글빙글', en: 'Spin', say: { ko: '내 그림이 빙글빙글 돌아요!', en: 'My drawing is spinning around!' } },
    { id: 'glow', part: 'all', mode: 'glow', ico: '✨', label: '반짝반짝', en: 'Sparkle', say: { ko: '내 그림이 반짝반짝 빛나요!', en: 'My drawing is sparkling!' } },
  ];

  const BUDDIES = {
    eggmong: 'Eggmong', shumong: 'Shumong', raramong: 'Raramong', byeolsarang: 'Byeolsarang',
    jjamong: 'Jjamong', qumong: 'Qumong', bemong: 'Bemong', tamong: 'Tamong', rocco: 'Rocco',
  };

  /* ---------------- state ---------------- */
  const state = {
    puppet: 'rocket',
    motionId: null,
    effect: 'none',
    playing: true,
    speed: 1,
    muted: false,
    volume: 0.6,
    lang: 'en',
    editingDraw: false,
  };
  let t = 0;
  let lastTs = 0;
  let particles = [];
  let spawnAcc = 0;
  let drawLayer = null;   // offscreen canvas of the child's free drawing (memory only)
  let photoLayer = null;  // offscreen canvas of a local photo (memory only, never uploaded)
  let photoDrawCanvas = null;
  const mdLog = [];
  const audioLog = [];
  const speechLog = [];

  /* ---------------- audio (Web Audio synthesis) ---------------- */
  let actx = null, master = null;
  function ensureAudio() {
    if (actx) return actx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      actx = new AC();
      master = actx.createGain();
      master.gain.value = state.muted ? 0 : state.volume;
      master.connect(actx.destination);
    } catch (e) { actx = null; }
    return actx;
  }
  function tone(freq, start, dur, type, gain, slideTo) {
    if (!actx || !master) return;
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, start);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(gain || 0.2, start + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g); g.connect(master);
    o.start(start); o.stop(start + dur + 0.03);
  }
  function sfx(name) {
    audioLog.push(name);
    if (state.muted) return;
    const ac = ensureAudio();
    if (!ac) return;
    if (ac.state === 'suspended') { try { ac.resume(); } catch (e) {} }
    const n = ac.currentTime + 0.01;
    switch (name) {
      case 'click': tone(660, n, 0.06, 'square', 0.08); break;
      case 'pop': tone(520, n, 0.09, 'sine', 0.16, 880); break;
      case 'select': tone(600, n, 0.07, 'triangle', 0.14, 760); break;
      case 'jump': tone(300, n, 0.2, 'sine', 0.22, 760); break;
      case 'fly': tone(260, n, 0.5, 'triangle', 0.14, 700); break;
      case 'sparkle': [988, 1175, 1397, 1760].forEach((f, i) => tone(f, n + i * 0.07, 0.22, 'triangle', 0.11)); break;
      case 'dance': [392, 523, 659, 784].forEach((f, i) => tone(f, n + i * 0.11, 0.16, 'square', 0.07)); break;
      case 'chime': [523, 659, 784].forEach((f, i) => tone(f, n + i * 0.09, 0.25, 'triangle', 0.13)); break;
      case 'reset': tone(520, n, 0.14, 'sine', 0.14, 300); break;
      default: tone(660, n, 0.06, 'square', 0.08);
    }
  }
  function applyVolume() {
    if (!actx || !master) return;
    try { master.gain.value = state.muted ? 0 : state.volume; } catch (e) {}
  }

  /* ---------------- speech (speechSynthesis) ---------------- */
  let speechAvailable = ('speechSynthesis' in window) && (typeof window.SpeechSynthesisUtterance !== 'undefined');
  function showSpeechNote(msg) {
    const el = $('#speechNote');
    if (!el) return;
    if (msg) { el.textContent = msg; el.hidden = false; } else { el.hidden = true; }
  }
  function speak(text, lang) {
    const L = lang || state.lang;
    speechLog.push({ text: text, lang: L });
    if (!speechAvailable) {
      showSpeechNote('This browser does not support read-aloud (speech synthesis). Please read the speech bubble aloud instead!');
      return false;
    }
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = L === 'en' ? 'en-US' : 'ko-KR';
      u.rate = L === 'en' ? 0.95 : 0.92;
      u.pitch = 1.12;
      const vs = (window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : []) || [];
      const want = L === 'en' ? 'en' : 'ko';
      const match = vs.find((v) => v && v.lang && v.lang.toLowerCase().indexOf(want) === 0);
      if (match) u.voice = match;
      if (window.speechSynthesis.cancel) window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
      showSpeechNote('');
      return true;
    } catch (e) {
      speechAvailable = false;
      showSpeechNote('Could not start read-aloud. Please read the speech bubble aloud instead!');
      return false;
    }
  }

  /* ---------------- puppet helpers ---------------- */
  function curPuppet() {
    if (PUPPETS[state.puppet]) return PUPPETS[state.puppet];
    return { name: state.puppet === 'photo' ? 'My Photo' : 'My Drawing', en: '', emoji: state.puppet === 'photo' ? '🖼️' : '🖍️', buddy: 'eggmong', layers: [], motions: SHARED_MOTIONS, intro: { ko: '', en: '' } };
  }
  function curMotions() { return PUPPETS[state.puppet] ? PUPPETS[state.puppet].motions : SHARED_MOTIONS; }
  function curMotion() { return curMotions().find((m) => m.id === state.motionId) || null; }

  function curLayers() {
    if (state.puppet === 'draw' || state.puppet === 'photo') {
      const layer = state.puppet === 'draw' ? drawLayer : photoLayer;
      return [{ id: 'main', pivot: [450, 480], draw: (ctx) => { if (layer) ctx.drawImage(layer, 0, 0); } }];
    }
    return curPuppet().layers || [];
  }

  const ZERO = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1 };
  function transformsFor(motion, time, layers) {
    const whole = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1 };
    const parts = {};
    const mode = motion ? motion.mode : 'idle';
    let targets = [];
    if (motion) targets = motion.part === 'all' ? layers.map((l) => l.id) : [].concat(motion.part);
    const partModes = { wiggle: 1, nod: 1, wave: 1, walk: 1, flicker: 1, glow: 1, roll: 1 };
    const set = (id, o) => { parts[id] = Object.assign({ dx: 0, dy: 0, rot: 0, sx: 1, sy: 1 }, parts[id] || {}, o); };
    switch (mode) {
      case 'idle': whole.dy = Math.sin(time * 1.6) * 6; break;
      case 'float': whole.dy = Math.sin(time * 2.0) * 18; whole.rot = Math.sin(time * 1.3) * 0.045; break;
      case 'fly': whole.dx = Math.sin(time * 1.4) * 70; whole.dy = -46 + Math.sin(time * 2.2) * 24; whole.rot = Math.sin(time * 1.4) * 0.09 - 0.05; break;
      case 'jump': {
        const p = Math.abs(Math.sin(time * 3.0));
        const squash = Math.max(0, Math.cos(time * 6.0));
        whole.dy = -p * 96;
        whole.sy = 1 - 0.08 * squash;
        whole.sx = 1 + 0.05 * squash;
        whole.rot = Math.sin(time * 3.0) * 0.03;
        break;
      }
      case 'dance': whole.dx = Math.sin(time * 4.2) * 46; whole.rot = Math.sin(time * 4.2) * 0.16; whole.dy = -Math.abs(Math.sin(time * 4.2)) * 22; break;
      case 'spin': whole.rot = time * 1.6; break;
      case 'drive': whole.dx = Math.sin(time * 2.3) * 64; whole.rot = Math.sin(time * 2.3) * 0.025; break;
      case 'wiggle': targets.forEach((id) => set(id, { rot: Math.sin(time * 7) * 0.34 })); break;
      case 'nod': targets.forEach((id) => set(id, { rot: Math.sin(time * 4.6) * 0.14, dy: Math.sin(time * 4.6) * 4 })); break;
      case 'wave': targets.forEach((id) => set(id, { rot: Math.sin(time * 8) * 0.42 })); break;
      case 'walk':
        whole.dy = -Math.abs(Math.sin(time * 5.5)) * 12;
        targets.forEach((id, i) => set(id, { rot: Math.sin(time * 5.5 + (i % 2 ? Math.PI : 0)) * 0.38 }));
        break;
      case 'flicker': targets.forEach((id) => set(id, { sy: 1 + 0.18 * Math.sin(time * 14) + 0.06 * Math.sin(time * 9), sx: 1 - 0.07 * Math.sin(time * 14), dy: Math.sin(time * 14) * 2 })); break;
      case 'glow': {
        const s = 1 + 0.10 * Math.sin(time * 6);
        targets.forEach((id) => set(id, { sx: s, sy: s }));
        break;
      }
      case 'roll': targets.forEach((id) => set(id, { rot: time * 7 })); break;
    }
    if (mode === 'drive' && motion && motion.spinWhile) {
      motion.spinWhile.forEach((id) => set(id, { rot: time * 7 }));
    }
    return { whole, parts };
  }

  /* ---------------- backdrop ---------------- */
  function drawBackdrop(ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, 900);
    g.addColorStop(0, '#E6F6FF'); g.addColorStop(0.62, '#FFF7E3'); g.addColorStop(1, '#FFEAC0');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 900, 900);
    ctx.beginPath(); ctx.arc(140, 128, 72, 0, TAU); ctx.fillStyle = 'rgba(255,201,60,.55)'; ctx.fill();
    cloudBlob(ctx, 730, 138, 1.0, 'rgba(255,255,255,.92)');
    cloudBlob(ctx, 260, 214, 0.6, 'rgba(255,255,255,.72)');
    ctx.fillStyle = 'rgba(30,41,59,.07)';
    for (let i = 0; i < 14; i++) {
      const x = 50 + ((i * 191) % 800), y = 60 + ((i * 263) % 700);
      ctx.beginPath(); ctx.arc(x, y, 4.5, 0, TAU); ctx.fill();
    }
    ctx.beginPath(); ctx.ellipse(450, 778, 305, 46, 0, 0, TAU); ctx.fillStyle = 'rgba(30,41,59,.10)'; ctx.fill();
  }

  /* ---------------- particles (effect stickers) ---------------- */
  const EFFECT_CFG = {
    none: null,
    stars: { rate: 11, max: 42, life: [1.2, 1.7], spawn: spawnStar },
    clouds: { rate: 3.4, max: 12, life: [2.8, 3.6], spawn: spawnCloud },
    fire: { rate: 15, max: 52, life: [0.7, 1.1], spawn: spawnFire },
    notes: { rate: 6, max: 22, life: [1.8, 2.4], spawn: spawnNote },
  };
  function emitAnchor() {
    if (state.puppet === 'draw' || state.puppet === 'photo') return { x: 450, y: 470, r: 170 };
    const m = curMotion();
    const layers = curLayers();
    if (m && m.part !== 'all') {
      const id = [].concat(m.part)[0];
      const layer = layers.find((l) => l.id === id);
      if (layer) return { x: layer.pivot[0], y: layer.pivot[1], r: 80 };
    }
    return { x: 450, y: 540, r: 170 };
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function spawnStar() {
    const a = emitAnchor();
    const ang = Math.random() * TAU, rad = Math.random() * a.r;
    return { kind: 'star', x: a.x + Math.cos(ang) * rad, y: a.y + Math.sin(ang) * rad - 40, vx: rnd(-20, 20), vy: rnd(-95, -45), rot: rnd(0, TAU), vr: rnd(-2.5, 2.5), size: rnd(14, 28), age: 0, life: rnd(1.2, 1.7), grav: 0 };
  }
  function spawnCloud() {
    return { kind: 'cloud', x: rnd(140, 780), y: rnd(680, 780), vx: rnd(-14, 14), vy: rnd(-64, -36), rot: 0, vr: 0, size: rnd(0.8, 1.35), age: 0, life: rnd(2.8, 3.6), grav: 0 };
  }
  function spawnFire() {
    const a = emitAnchor();
    return { kind: 'fire', x: a.x + rnd(-a.r * 0.55, a.r * 0.55), y: a.y + rnd(a.r * 0.3, a.r * 0.8), vx: rnd(-26, 26), vy: rnd(-230, -120), rot: 0, vr: 0, size: rnd(8, 17), age: 0, life: rnd(0.7, 1.1), grav: 60 };
  }
  function spawnNote() {
    const a = emitAnchor();
    return { kind: 'note', x: a.x + rnd(-a.r * 0.8, a.r * 0.8), y: a.y + rnd(-a.r * 0.3, a.r * 0.5), vx: rnd(-22, 22), vy: rnd(-100, -60), rot: rnd(-0.3, 0.3), vr: rnd(-0.8, 0.8), size: rnd(16, 24), age: 0, life: rnd(1.8, 2.4), grav: 0 };
  }
  function updateParticles(dt) {
    const cfg = EFFECT_CFG[state.effect];
    if (cfg) {
      spawnAcc += dt * cfg.rate * state.speed;
      while (spawnAcc >= 1 && particles.length < cfg.max) {
        spawnAcc -= 1;
        particles.push(cfg.spawn());
      }
      if (spawnAcc > 3) spawnAcc = 3;
    }
    for (const q of particles) {
      q.age += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt; q.vy += (q.grav || 0) * dt;
    }
    particles = particles.filter((q) => q.age < q.life);
  }
  function drawParticles(ctx) {
    for (const q of particles) {
      const fade = Math.max(0, 1 - q.age / q.life);
      ctx.save();
      ctx.globalAlpha = Math.min(1, fade * 1.7);
      ctx.translate(q.x, q.y); ctx.rotate(q.rot);
      if (q.kind === 'star') {
        starPath(ctx, 0, 0, q.size, q.size * 0.45); paint(ctx, '#FFC93C', 5);
      } else if (q.kind === 'cloud') {
        cloudBlob(ctx, 0, 0, q.size, 'rgba(255,255,255,.96)');
        ctx.strokeStyle = 'rgba(30,41,59,.5)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(-10 * q.size, -16 * q.size, 42 * q.size, Math.PI, TAU); ctx.stroke();
      } else if (q.kind === 'fire') {
        circle(ctx, 0, 0, q.size, '#FF8A4C', 0);
        circle(ctx, 0, 0, q.size * 0.55, '#FFE066', 0);
      } else if (q.kind === 'note') {
        const s = q.size;
        ctx.fillStyle = '#6C5CE7'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.ellipse(-s * 0.3, s * 0.45, s * 0.42, s * 0.32, -0.35, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(s * 0.04, s * 0.38); ctx.lineTo(s * 0.04, -s * 0.7); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(s * 0.04, -s * 0.7); ctx.quadraticCurveTo(s * 0.62, -s * 0.6, s * 0.5, -s * 0.12); ctx.stroke();
      }
      ctx.restore();
    }
  }

  /* ---------------- render ---------------- */
  const stage = $('#stage');
  const ctx = stage.getContext('2d');

  function render() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, 900, 900);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, 900, 900); ctx.clip();
    drawBackdrop(ctx);

    if (state.puppet === 'draw' && state.editingDraw) { ctx.restore(); return; }

    const layers = curLayers();
    const motion = curMotion();
    const tr = transformsFor(motion, t, layers);
    const cx = 450, cy = 500;
    ctx.save();
    ctx.translate(cx + tr.whole.dx, cy + tr.whole.dy);
    ctx.rotate(tr.whole.rot);
    ctx.scale(tr.whole.sx, tr.whole.sy);
    ctx.translate(-cx, -cy);
    for (const layer of layers) {
      const lt = tr.parts[layer.id] || ZERO;
      ctx.save();
      ctx.translate(layer.pivot[0], layer.pivot[1] + lt.dy);
      ctx.rotate(lt.rot);
      ctx.scale(lt.sx, lt.sy);
      ctx.translate(-layer.pivot[0], -layer.pivot[1]);
      layer.draw(ctx);
      ctx.restore();
    }
    ctx.restore();
    drawParticles(ctx);
    ctx.restore();
  }

  function frame(ts) {
    if (!lastTs) lastTs = ts;
    let dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    if (dt < 0) dt = 0;
    if (state.playing) {
      t += dt * state.speed;
      if (!(state.puppet === 'draw' && state.editingDraw)) updateParticles(dt);
    }
    render();
    window.requestAnimationFrame(frame);
  }

  /* ---------------- UI ---------------- */
  const motionGrid = $('#motionGrid');
  const effectGrid = $('#effectGrid');

  function buddyFor(puppetId) {
    if (PUPPETS[puppetId]) return PUPPETS[puppetId].buddy;
    if (puppetId === 'photo') return 'byeolsarang';
    return 'raramong';
  }
  function setCheer(text) {
    const el = $('#cheerText');
    el.textContent = text;
  }
  function updateBuddy() {
    const b = buddyFor(state.puppet);
    const img = $('#buddyImg');
    img.src = '../assets/chars/char-' + b + '.jpg';
    img.alt = BUDDIES[b] || b;
  }
  function updateStageHeader() {
    const p = curPuppet();
    $('#stageEmoji').textContent = p.emoji;
    $('#stageName').textContent = p.en || p.name;
    const m = curMotion();
    $('#stageMotionName').textContent = m ? (m.ico + ' ' + m.en) : 'Still';
    const wrap = $('#stageWrap');
    if (state.puppet === 'photo') {
      wrap.classList.add('photo-mode');
      $('#stageHint').textContent = '🔒 This photo stays in device memory only · 0 uploads';
    } else if (state.puppet === 'draw') {
      wrap.classList.remove('photo-mode');
      $('#stageHint').textContent = '🖍️ My drawing · tap a part button to move it';
    } else {
      wrap.classList.remove('photo-mode');
      $('#stageHint').textContent = 'Tap a part of the picture to make it move!';
    }
  }
  function rebuildMotions() {
    motionGrid.innerHTML = '';
    curMotions().forEach((m) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'big-btn motion-btn' + (state.motionId === m.id ? ' selected' : '');
      b.dataset.motion = m.id;
      b.dataset.target = Array.isArray(m.part) ? m.part.join('+') : m.part;
      b.dataset.mode = m.mode;
      b.setAttribute('aria-pressed', state.motionId === m.id ? 'true' : 'false');
      b.innerHTML = '<span class="mb-ico" aria-hidden="true">' + m.ico + '</span><span>' + m.en + '</span>';
      b.addEventListener('click', () => applyMotion(m.id));
      motionGrid.appendChild(b);
    });
  }
  function updatePuppetCards() {
    $$('.puppet-card').forEach((c) => {
      const on = c.dataset.puppet === state.puppet && !(state.puppet === 'draw' && state.editingDraw);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function updateEffectButtons() {
    $$('.effect-btn').forEach((b) => {
      const on = b.dataset.effect === state.effect;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.classList.toggle('selected', on);
    });
  }
  function updatePlayBtn() {
    const b = $('#playBtn');
    b.textContent = state.playing ? '⏸ Pause' : '▶ Play';
    b.setAttribute('aria-pressed', state.playing ? 'true' : 'false');
  }
  function updateSoundBtn() {
    const b = $('#soundBtn');
    b.textContent = state.muted ? '🔇 Sound Off' : '🔊 Sound On';
    b.setAttribute('aria-pressed', state.muted ? 'false' : 'true');
  }
  function updateControls() {
    $('#speedRange').value = String(state.speed);
    $('#speedVal').textContent = state.speed.toFixed(1) + '×';
    $('#volRange').value = String(state.volume);
    $('#volVal').textContent = Math.round(state.volume * 100) + '%';
  }
  function updateAll() {
    updatePuppetCards(); updateStageHeader(); updatePlayBtn(); updateSoundBtn(); updateControls();
    $('#editDrawBtn').hidden = !(state.puppet === 'draw');
    $('#photoRemoveBtn').hidden = !photoLayer;
  }

  function selectPuppet(id) {
    if (id === 'photo') {
      if (photoLayer) { state.puppet = 'photo'; state.motionId = null; state.editingDraw = false; particles = []; t = 0; showStage(); rebuildMotions(); setCheer(introText()); updateBuddy(); updateAll(); mdLog.push({ type: 'puppet', id: 'photo' }); }
      else $('#photoInput').click();
      return;
    }
    if (id === 'draw') {
      state.puppet = 'draw'; state.motionId = null; state.editingDraw = true; particles = []; t = 0;
      showDrawBoard(); rebuildMotions(); updateBuddy(); updateAll();
      setCheer(langText('🖍️ 여기에 그림을 그린 다음, 아래 초록 버튼을 눌러요!', '🖍️ Draw something here, then tap the green button!'));
      mdLog.push({ type: 'puppet', id: 'draw', editing: true });
      return;
    }
    state.puppet = id; state.motionId = null; state.editingDraw = false; particles = []; t = 0;
    showStage(); rebuildMotions(); setCheer(introText()); updateBuddy(); updateAll();
    sfx('select');
    mdLog.push({ type: 'puppet', id: id });
  }
  function langText(ko, en) { return state.lang === 'en' ? en : ko; }
  function introText() {
    const p = PUPPETS[state.puppet];
    if (p) return p.intro[state.lang] || p.intro.ko;
    if (state.puppet === 'photo') return langText('내 사진을 움직여 볼까? 어떤 모습으로 움직일지 골라 봐! 🖼️', 'Let\'s move your photo! Pick how it should move!');
    return langText('내가 그린 그림을 움직여 볼까? 🌟', 'Let\'s move your drawing!');
  }
  /* P0 patch: after picking a picture (or finishing a drawing) bring the stage into view */
  function revealWork(sel) {
    const el = $(sel);
    if (!el || el.hidden) return;
    try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    catch (e) { try { el.scrollIntoView(); } catch (e2) {} }
  }
  function showStage() {
    $('#drawBoardWrap').hidden = true;
    $('#stageWrap').hidden = false;
    revealWork('#stageWrap');
  }
  function showDrawBoard() {
    $('#stageWrap').hidden = true;
    $('#drawBoardWrap').hidden = false;
    revealWork('#drawBoardWrap');
  }

  function applyMotion(motionId, opts) {
    const m = curMotions().find((x) => x.id === motionId);
    if (!m) return;
    state.motionId = motionId;
    state.playing = true;
    t = 0;
    particles = []; spawnAcc = 0;
    const cheer = (m.say && (m.say[state.lang] || m.say.ko)) || '';
    setCheer(cheer);
    updateStageHeader(); updatePlayBtn(); rebuildMotions();
    const sfxMap = { fly: 'fly', jump: 'jump', dance: 'dance', glow: 'sparkle', spin: 'chime', roll: 'pop', flicker: 'pop', drive: 'fly' };
    sfx(sfxMap[m.mode] || 'select');
    if (!state.muted && cheer) speak(cheer, state.lang);
    mdLog.push({ type: 'motion', id: motionId, mode: m.mode, part: m.part });
  }

  function applyEffect(effectId) {
    state.effect = effectId;
    if (effectId === 'stars') sfx('sparkle');
    else if (effectId === 'fire') sfx('pop');
    else if (effectId === 'notes') sfx('chime');
    else if (effectId === 'clouds') sfx('select');
    else sfx('click');
    updateEffectButtons();
    mdLog.push({ type: 'effect', id: effectId });
  }

  function resetAll() {
    state.motionId = null; state.effect = 'none'; state.speed = 1; state.playing = true;
    t = 0; particles = []; spawnAcc = 0;
    try { if (window.speechSynthesis && window.speechSynthesis.cancel) window.speechSynthesis.cancel(); } catch (e) {}
    setCheer(introText());
    updateStageHeader(); updateEffectButtons(); updatePlayBtn(); updateControls();
    sfx('reset');
    mdLog.push({ type: 'reset' });
  }

  /* ---------------- free draw board ---------------- */
  const drawCanvas = $('#drawCanvas');
  const dctx = drawCanvas.getContext('2d');
  let drawColor = '#1E293B';
  let drawSize = 22;
  let drawSnapshots = [];
  let drawing = false;
  let lastPt = null;

  function drawPoint(evt) {
    const rect = drawCanvas.getBoundingClientRect();
    const x = ((evt.clientX - rect.left) / rect.width) * 900;
    const y = ((evt.clientY - rect.top) / rect.height) * 900;
    return { x: x, y: y };
  }
  function pushDrawSnapshot() {
    try {
      drawSnapshots.push(dctx.getImageData(0, 0, 900, 900));
      if (drawSnapshots.length > 15) drawSnapshots.shift();
    } catch (e) {}
  }
  drawCanvas.addEventListener('pointerdown', (evt) => {
    evt.preventDefault();
    drawing = true;
    try { drawCanvas.setPointerCapture(evt.pointerId); } catch (e) {}
    pushDrawSnapshot();
    lastPt = drawPoint(evt);
    dctx.fillStyle = drawColor;
    dctx.beginPath(); dctx.arc(lastPt.x, lastPt.y, drawSize / 2, 0, TAU); dctx.fill();
    mdLog.push({ type: 'draw-stroke' });
  });
  drawCanvas.addEventListener('pointermove', (evt) => {
    if (!drawing) return;
    evt.preventDefault();
    const pt = drawPoint(evt);
    dctx.strokeStyle = drawColor; dctx.lineWidth = drawSize; dctx.lineCap = 'round'; dctx.lineJoin = 'round';
    dctx.beginPath(); dctx.moveTo(lastPt.x, lastPt.y); dctx.lineTo(pt.x, pt.y); dctx.stroke();
    lastPt = pt;
  });
  function endStroke() { drawing = false; lastPt = null; }
  drawCanvas.addEventListener('pointerup', endStroke);
  drawCanvas.addEventListener('pointercancel', endStroke);
  $('#drawPalette').addEventListener('click', (evt) => {
    const b = evt.target.closest('.color-dot'); if (!b) return;
    drawColor = b.dataset.color;
    $$('.color-dot').forEach((d) => d.classList.toggle('selected', d === b));
    sfx('click');
  });
  $('#drawSizeRow').addEventListener('click', (evt) => {
    const b = evt.target.closest('.size-btn'); if (!b) return;
    drawSize = parseInt(b.dataset.size, 10) || 22;
    $$('.size-btn').forEach((d) => d.classList.toggle('selected', d === b));
    sfx('click');
  });
  $('#drawUndoBtn').addEventListener('click', () => {
    if (drawSnapshots.length) { dctx.putImageData(drawSnapshots.pop(), 0, 0); } else { dctx.clearRect(0, 0, 900, 900); }
    sfx('click');
  });
  $('#drawClearBtn').addEventListener('click', () => {
    pushDrawSnapshot(); dctx.clearRect(0, 0, 900, 900); sfx('reset');
  });
  $('#drawDoneBtn').addEventListener('click', () => {
    drawLayer = document.createElement('canvas'); drawLayer.width = 900; drawLayer.height = 900;
    drawLayer.getContext('2d').drawImage(drawCanvas, 0, 0);
    state.puppet = 'draw'; state.editingDraw = false;
    showStage(); updateBuddy(); rebuildMotions(); updateAll();
    applyMotion('float');
    mdLog.push({ type: 'draw-done' });
  });
  $('#editDrawBtn').addEventListener('click', () => {
    state.editingDraw = true; state.motionId = null; t = 0; particles = [];
    // seed the board with the current drawing so they can keep editing it
    dctx.clearRect(0, 0, 900, 900);
    if (drawLayer) dctx.drawImage(drawLayer, 0, 0);
    showDrawBoard(); rebuildMotions(); updateAll();
    mdLog.push({ type: 'draw-edit' });
  });

  /* ---------------- local photo (FileReader memory only) ---------------- */
  const photoInput = $('#photoInput');
  photoInput.addEventListener('change', () => {
    const file = photoInput.files && photoInput.files[0];
    if (!file) return;
    if (file.type && file.type.indexOf('image/') !== 0) {
      setCheer(langText('앗, 사진 파일(이미지)만 불러올 수 있어요.', 'Oops — please choose an image file.'));
      photoInput.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const layer = document.createElement('canvas'); layer.width = 900; layer.height = 900;
        const lctx = layer.getContext('2d');
        const maxW = 760, maxH = 760;
        const s = Math.min(maxW / img.width, maxH / img.height);
        const w = img.width * s, h = img.height * s;
        // soft paper card behind the photo
        rrPath(lctx, 70, 70, 760, 760, 40); lctx.fillStyle = 'rgba(255,255,255,.85)'; lctx.fill();
        lctx.save();
        rrPath(lctx, 70, 70, 760, 760, 40); lctx.clip();
        lctx.drawImage(img, 450 - w / 2, 450 - h / 2, w, h);
        lctx.restore();
        rrPath(lctx, 70, 70, 760, 760, 40); lctx.lineWidth = 12; lctx.strokeStyle = INK; lctx.stroke();
        photoLayer = layer;
        state.puppet = 'photo'; state.motionId = null; state.editingDraw = false; particles = []; t = 0;
        showStage(); updateBuddy(); rebuildMotions(); updateAll();
        setCheer(langText('사진을 불러왔어! 이 사진은 이 기기 메모리에만 있어. 어떤 모습으로 움직여 볼까? 🖼️', 'Photo loaded! It stays in this device\'s memory only. How should it move?'));
        sfx('chime');
        mdLog.push({ type: 'photo-loaded' });
      };
      img.onerror = () => {
        setCheer(langText('이 사진은 열 수 없어요. 다른 사진을 골라 주세요.', 'I could not open this picture. Try another one.'));
        mdLog.push({ type: 'photo-error' });
      };
      img.src = reader.result;
    };
    reader.onerror = () => {
      setCheer(langText('사진을 읽지 못했어요. 다시 시도해 주세요.', 'Could not read the photo. Please try again.'));
      mdLog.push({ type: 'photo-error' });
    };
    reader.readAsDataURL(file);
    photoInput.value = '';
  });
  $('#photoRemoveBtn').addEventListener('click', () => {
    photoLayer = null;
    if (state.puppet === 'photo') {
      state.puppet = 'rocket'; state.motionId = null; particles = []; t = 0;
      rebuildMotions(); setCheer(introText()); updateBuddy();
    }
    photoInput.value = '';
    updateAll();
    setCheer(langText('사진을 지웠어! 이제 이 기기에 사진이 남아 있지 않아요. 🗑️', 'Photo deleted! Nothing is left on this device.'));
    sfx('reset');
    mdLog.push({ type: 'photo-removed' });
  });

  /* ---------------- control wiring ---------------- */
  $$('.puppet-card').forEach((c) => c.addEventListener('click', () => selectPuppet(c.dataset.puppet)));
  effectGrid.addEventListener('click', (evt) => {
    const b = evt.target.closest('.effect-btn'); if (!b) return;
    applyEffect(b.dataset.effect);
  });
  $('#playBtn').addEventListener('click', () => {
    state.playing = !state.playing;
    updatePlayBtn();
    sfx('click');
    mdLog.push({ type: 'play', playing: state.playing });
  });
  $('#resetBtn').addEventListener('click', resetAll);
  $('#speedRange').addEventListener('input', (evt) => {
    state.speed = parseFloat(evt.target.value) || 1;
    $('#speedVal').textContent = state.speed.toFixed(1) + '×';
    mdLog.push({ type: 'speed', value: state.speed });
  });
  $('#volRange').addEventListener('input', (evt) => {
    state.volume = parseFloat(evt.target.value);
    if (state.volume > 0 && state.muted) { state.muted = false; updateSoundBtn(); }
    $('#volVal').textContent = Math.round(state.volume * 100) + '%';
    applyVolume();
  });
  $('#soundBtn').addEventListener('click', () => {
    state.muted = !state.muted;
    applyVolume();
    updateSoundBtn();
    if (!state.muted) sfx('click');
    mdLog.push({ type: 'mute', muted: state.muted });
  });
  $('#speakBtn').addEventListener('click', () => {
    const m = curMotion();
    const text = m ? (m.say[state.lang] || m.say.ko) : introText();
    speak(text, state.lang);
    mdLog.push({ type: 'speak', text: text, lang: state.lang });
  });

  /* ---------------- thumbnails ---------------- */
  function drawThumb(canvas, puppetId) {
    const p = PUPPETS[puppetId]; if (!p) return;
    const g = canvas.getContext('2d');
    const scale = canvas.width / 900;
    g.setTransform(scale, 0, 0, scale, 0, 0);
    drawBackdrop(g);
    for (const layer of p.layers) {
      g.save();
      layer.draw(g);
      g.restore();
    }
  }

  /* ---------------- bootstrap ---------------- */
  function bootstrap() {
    $$('canvas.thumb').forEach((c) => drawThumb(c, c.dataset.thumb));
    updateBuddy();
    updateEffectButtons();
    updateAll();
    rebuildMotions();
    setCheer(introText());
    window.requestAnimationFrame(frame);
  }

  /* ---------------- QA hooks ---------------- */
  function frameSignature() {
    try {
      const c = document.getElementById('stage');
      const g = c.getContext('2d');
      const d = g.getImageData(0, 0, 900, 900).data;
      let h = 0;
      for (let i = 0; i < d.length; i += 397) { h = (h * 31 + d[i] + d[i + 1] * 3 + d[i + 2] * 7) >>> 0; }
      return h;
    } catch (e) { return -1; }
  }
  function drawInkCount() {
    if (!drawLayer) return 0;
    try {
      const d = drawLayer.getContext('2d').getImageData(0, 0, 900, 900).data;
      let n = 0;
      for (let i = 3; i < d.length; i += 400) { if (d[i] > 20) n++; }
      return n;
    } catch (e) { return -1; }
  }
  window.__audioLog = audioLog;
  window.__md = {
    getState: () => ({
      puppet: state.puppet, motionId: state.motionId, effect: state.effect, playing: state.playing,
      speed: state.speed, muted: state.muted, volume: state.volume, lang: state.lang,
      editingDraw: state.editingDraw, drawLayerReady: !!drawLayer, drawInk: drawInkCount(), photoLoaded: !!photoLayer,
      particleCount: particles.length, t: +t.toFixed(3),
    }),
    frameSignature: frameSignature,
    log: mdLog,
    speechLog: speechLog,
    hasSpeech: () => speechAvailable,
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootstrap);
  else bootstrap();
})();
