/* 15. Shape Factory — Theme 04 Colors & Shapes (64 missions reused verbatim)
   Shapes are drawn as inline SVG (no image files, no external assets). */
(function () {
  'use strict';
  var EG = window.EG;
  var esc = EG.escapeHtml;

  var COLOR_HEX = {
    red: '#EF4444', orange: '#F97316', yellow: '#FACC15', green: '#22C55E', blue: '#3B82F6',
    purple: '#8B5CF6', pink: '#F472B6', brown: '#9A5B2E', black: '#1F2937', white: '#FFFFFF',
    'light blue': '#7DD3FC', 'dark blue': '#1D4ED8'
  };
  var COLOR_KEYS = Object.keys(COLOR_HEX).sort(function (a, b) { return b.length - a.length; });
  var SHAPES = ['circle', 'square', 'triangle', 'star', 'rectangle', 'heart', 'diamond', 'oval', 'semicircle', 'pentagon', 'hexagon'];
  var NUM_WORDS = { two: 2, three: 3, four: 4, five: 5, six: 6 };
  var CONCEPT_EMOJI = { symmetry: '🪞', pattern: '🧩', mixing: '🎨', 'the same': '🟰' };
  var NEUTRAL_SHAPE_HEX = '#60A5FA';

  function swatchSvg(colorKey) {
    var hex = COLOR_HEX[colorKey] || '#94A3B8';
    var stroke = (colorKey === 'white') ? 'rgba(30,41,59,.55)' : 'rgba(30,41,59,.35)';
    return '<span class="opt-svg" aria-hidden="true"><svg viewBox="0 0 100 100" focusable="false">' +
      '<circle cx="50" cy="50" r="40" fill="' + hex + '" stroke="' + stroke + '" stroke-width="3.5"/></svg></span>';
  }

  function shapeBox(shape, hex, scale) {
    return '<span class="opt-svg" aria-hidden="true">' + EG.shapeSvg(shape, hex, { scale: scale || 1 }) + '</span>';
  }

  function label(token, showText) {
    return showText ? '<span class="opt-label">' + esc(token) + '</span>' : '';
  }

  function parseCombo(token) {
    // "red circle" / "light blue square" → {color, shape}
    for (var i = 0; i < COLOR_KEYS.length; i++) {
      var c = COLOR_KEYS[i];
      if (token.indexOf(c + ' ') === 0) {
        var rest = token.slice(c.length + 1).trim();
        if (SHAPES.indexOf(rest) >= 0) return { color: c, shape: rest };
      }
    }
    return null;
  }

  function optionHtml(mission, choice, band) {
    var token = String(choice).toLowerCase();
    var showText = mission.screenText !== false;
    var html = '';

    // two-part combo: "red and yellow", "blue and yellow", "black and white" ...
    if (token.indexOf(' and ') > 0) {
      var parts = token.split(' and ').map(function (s) { return s.trim(); });
      var inner = parts.map(function (p) {
        if (COLOR_HEX[p]) return swatchSvg(p);
        if (SHAPES.indexOf(p) >= 0) return shapeBox(p, NEUTRAL_SHAPE_HEX, 1);
        return '';
      }).join('');
      html = '<span class="opt-combo" aria-hidden="true">' + inner + '</span>';
      return html + label(token, showText);
    }

    // big / small + shape
    var scaleMatch = /^(big|small)\s+(\w+)$/.exec(token);
    if (scaleMatch && SHAPES.indexOf(scaleMatch[2]) >= 0) {
      return shapeBox(scaleMatch[2], NEUTRAL_SHAPE_HEX, scaleMatch[1] === 'big' ? 1.12 : 0.7) + label(token, showText);
    }

    // colour + shape
    var combo = parseCombo(token);
    if (combo) {
      return shapeBox(combo.shape, COLOR_HEX[combo.color], 1) + label(token, showText);
    }

    // shape only
    if (SHAPES.indexOf(token) >= 0) {
      return shapeBox(token, NEUTRAL_SHAPE_HEX, 1) + label(token, showText);
    }

    // colour only
    if (COLOR_HEX[token]) {
      return swatchSvg(token) + label(token, showText);
    }

    // number words → dots
    if (NUM_WORDS[token]) {
      var dots = '';
      for (var i = 0; i < NUM_WORDS[token]; i++) dots += '●';
      return '<span class="opt-dots" aria-hidden="true" style="color:' + (NUM_WORDS[token] >= 5 ? '#6C5CE7' : '#0EA5A0') + '">' + dots + '</span>' + label(token, showText);
    }

    // concept words (symmetry / pattern / mixing / the same)
    if (CONCEPT_EMOJI[token]) {
      return '<span class="opt-emoji" aria-hidden="true">' + CONCEPT_EMOJI[token] + '</span>' + label(token, showText);
    }

    // fallback: plain word card
    return '<span class="opt-label">' + esc(token) + '</span>';
  }

  var parents = {
    about:
      'Shape Factory uses the 64 missions of EGGMONG <b>Theme 04 — Colors &amp; Shapes</b> (4 age levels × 16 missions), reused verbatim from the Theme 04 mission pack. ' +
      'BABY finds a named colour+shape, KIDS counts sides and names shapes and colours, JUNIOR mixes colours and completes patterns, and EXPLORER solves shape riddles ' +
      '(sides, corners, symmetry, warm and cool colours).',
    aboutKo:
      '에그몽 Theme 04 Colors & Shapes 미션 팩(4연령×16=64미션)을 원문 그대로 사용합니다. 색+모양 찾기 → 변의 수·모양 이름 → 색 섞기·패턴 → 도형 수수께끼(변·대칭·차가운 색) 순서입니다. 모든 그림은 직접 그린 인라인 SVG입니다.',
    levels: [
      { band: 'BABY 2–3', focus: 'Find the red circle — 2 picture choices, no reading needed.' },
      { band: 'KIDS 4–5', focus: 'Sides and corners, 11 shapes, 10 colours.' },
      { band: 'JUNIOR 6–7', focus: 'Colour mixing, patterns (what comes next), shapes we see in real life.' },
      { band: 'EXPLORER 8–11', focus: 'Shape riddles, symmetry, pentagon/hexagon, cool and warm colours.' }
    ],
    books: [
      {
        title: 'EGGMONG Theme 04 — Colors & Shapes Workbook (80 pages · ages 3–7)',
        meta: 'Etsy live · US $4.99 (KR $5.49 incl. VAT) · Etsy listing 4643390172',
        ko: '에그몽 색깔·모양 워크북 80쪽 — Etsy 판매 중',
        links: [{ label: 'Open on Etsy ↗', href: 'https://www.etsy.com/listing/4643390172/eggmong-colors-shapes-workbook-80-page' }]
      }
    ],
    free: [
      {
        title: '12-Theme Fun Free Sampler (PDF · 13 pages)',
        meta: 'eggmong.net free worksheets — one page per theme, including the Theme 04 page',
        ko: '12주제 무료 샘플러(주제별 1쪽) — Theme 04 무료 쪽 포함',
        links: [{ label: 'Free worksheet sampler ↗', href: 'https://eggmong.net/#sample' }]
      },
      {
        title: 'Theme 04 Shape Factory — 2-page free sample',
        meta: 'Theme04_ShapeFactory_FreeSample_2p.pdf · local file in work/eggmong-english12-wave3a/ (no public URL yet)',
        ko: 'Theme 04 무료 2쪽 샘플 PDF — 로컬 파일(아직 공개 링크 없음)',
        links: []
      }
    ],
    tips: [
      'Ask your child to trace the shape in the air with a finger while saying its name — this matches the workbook tracing pages (p.31–37).',
      'For “What colour do red and yellow make?” use real crayons or paper next to the screen — mixing is a hands-on idea.',
      'After a wrong tap, read the hint together: it explains the clue (“two long sides, two short sides”). Third tries glow the answer so every round ends happily.',
      'Change level any time with the “Change level” button; nothing is scored or lost.'
    ]
  };

  var game = window.EGG.startMissionGame({
    id: 'shape-factory',
    no: 15,
    title: 'Shape Factory',
    subtitle: 'Shapes, colours, patterns & riddles!',
    themeNo: '04',
    unit: 'missions',
    unitLabel: 'Mission',
    perSession: 5,
    defaultBand: 'kids',
    pack: window.EGGMONG_PACK_T04,
    mascot: {
      img: '../../../../../assets/chars/char-jjamong.jpg',
      name: 'Jjamong',
      line: "Hello, builders! I'm Jjamong! Let's build with shapes and colours. Tap the right one!"
    },
    badge: {
      emoji: '🏭',
      title: 'Shape Factory Builder',
      line: 'You built shapes and colours with Jjamong!',
      speech: 'Hooray! You finished Shape Factory! You are a Shape Factory Builder!'
    },
    bandHints: { baby: 'Find colour + shape', kids: 'Sides & names', junior: 'Mix & patterns', explorer: 'Shape riddles' },
    bandNotes: {
      baby: 'BABY 2–3 · listen and tap the right colour and shape. No reading needed.',
      kids: 'KIDS 4–5 · count sides and corners, name shapes and colours.',
      junior: 'JUNIOR 6–7 · mix colours, finish patterns, spot shapes around you.',
      explorer: 'EXPLORER 8–11 · solve shape riddles about sides, symmetry and colours.'
    },
    optionHtml: optionHtml,
    parents: parents
  });
  window.EGGMONG_GAME = game;
})();
