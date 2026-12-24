/* ============================================================
   15 · Flag Color Builder — Around the World
   Real mechanic: a flag canvas with 3 blank stripes (vertical or horizontal). Pick a
   color swatch, tap a stripe to paint it. Wrong colors wiggle (no penalty). A reference
   peek is shown for younger bands; older bands rely on the hint. Mexico also needs a
   simple emblem in the center (JUNIOR / EXPLORER). Completing a flag reveals a fact card.
   ============================================================ */
(function () {
  'use strict';

  var COLORS = {
    blue: { name: 'Blue', hex: '#2E6FD0' },
    white: { name: 'White', hex: '#FFFFFF' },
    red: { name: 'Red', hex: '#E8554E' },
    green: { name: 'Green', hex: '#3FA34D' },
    orange: { name: 'Orange', hex: '#F08A24' },
    black: { name: 'Black', hex: '#3A4150' },
    yellow: { name: 'Yellow', hex: '#FFD54F' }
  };
  var COLOR_ORDER = ['blue', 'white', 'red', 'green', 'orange', 'black', 'yellow'];

  var FLAGS = {
    france: { name: 'France', where: 'Europe', orient: 'vertical', stripes: ['blue', 'white', 'red'], emblem: false,
      fact: 'France’s flag is called the tricolore: vertical blue, white and red stripes. It became the French flag in 1794.',
      hintText: 'France: blue, white, red from left to right (vertical stripes).' },
    italy: { name: 'Italy', where: 'Europe', orient: 'vertical', stripes: ['green', 'white', 'red'], emblem: false,
      fact: 'Italy’s tricolore has vertical green, white and red stripes — the same three colors as France, in a different order.',
      hintText: 'Italy: green, white, red from left to right (vertical stripes).' },
    germany: { name: 'Germany', where: 'Europe', orient: 'horizontal', stripes: ['black', 'red', 'yellow'], emblem: false,
      fact: 'Germany’s flag has three horizontal stripes: black on top, red in the middle and gold (yellow) at the bottom.',
      hintText: 'Germany: black, red, yellow from top to bottom (horizontal stripes).' },
    ireland: { name: 'Ireland', where: 'Europe', orient: 'vertical', stripes: ['green', 'white', 'orange'], emblem: false,
      fact: 'Ireland’s flag has vertical green, white and orange stripes. The white in the middle stands for peace between the two communities.',
      hintText: 'Ireland: green, white, orange from left to right (vertical stripes).' },
    netherlands: { name: 'Netherlands', where: 'Europe', orient: 'horizontal', stripes: ['red', 'white', 'blue'], emblem: false,
      fact: 'The Netherlands has horizontal red, white and blue stripes. It is one of the oldest tricolor flags still in use.',
      hintText: 'Netherlands: red, white, blue from top to bottom (horizontal stripes).' },
    belgium: { name: 'Belgium', where: 'Europe', orient: 'vertical', stripes: ['black', 'yellow', 'red'], emblem: false,
      fact: 'Belgium’s flag has vertical black, yellow and red stripes. Its colors come from the coat of arms of the old Duchy of Brabant.',
      hintText: 'Belgium: black, yellow, red from left to right (vertical stripes).' },
    nigeria: { name: 'Nigeria', where: 'Africa', orient: 'vertical', stripes: ['green', 'white', 'green'], emblem: false,
      fact: 'Nigeria’s flag has three vertical stripes: green, white and green. Green stands for farmland and white for peace.',
      hintText: 'Nigeria: green, white, green from left to right (vertical stripes).' },
    colombia: { name: 'Colombia', where: 'South America', orient: 'horizontal', stripes: ['yellow', 'blue', 'red'], ratios: [2, 1, 1], emblem: false,
      fact: 'Colombia’s flag has horizontal yellow, blue and red stripes. The yellow stripe is twice as wide as each of the other two stripes — an exact 2:1:1 proportion (yellow 1/2, blue 1/4, red 1/4 of the flag).',
      hintText: 'Colombia: yellow, blue, red from top to bottom (horizontal stripes). The yellow stripe is twice as wide as the blue and red stripes (2:1:1).' },
    mexico: { name: 'Mexico', where: 'North America', orient: 'vertical', stripes: ['green', 'white', 'red'], emblem: true,
      fact: 'Mexico’s flag has vertical green, white and red stripes, with the national emblem — an eagle on a cactus — in the middle. Here we add a simple emblem badge instead.',
      hintText: 'Mexico: green, white, red from left to right (vertical stripes), then add the emblem in the center.' }
  };

  var BAND_CFG = {
    baby: { flags: ['france', 'italy', 'germany', 'netherlands', 'nigeria'], palette: 3, ref: true, emblem: false },
    kids: { flags: ['ireland', 'colombia', 'belgium', 'nigeria', 'france'], palette: 5, ref: true, emblem: false },
    junior: { flags: ['belgium', 'colombia', 'mexico', 'ireland', 'germany'], palette: 6, ref: false, emblem: true },
    explorer: { flags: ['mexico', 'belgium', 'colombia', 'nigeria', 'italy'], palette: 7, ref: false, emblem: true }
  };
  var BAND_IDX = { baby: 0, kids: 1, junior: 2, explorer: 3 };

  function paletteFor(flag, size) {
    var used = [];
    flag.stripes.forEach(function (c) { if (used.indexOf(c) === -1) used.push(c); });
    COLOR_ORDER.forEach(function (c) { if (used.length < size && used.indexOf(c) === -1) used.push(c); });
    return used.slice(0, Math.max(size, used.length));
  }

  function buildRound(band, idx) {
    var cfg = BAND_CFG[band];
    var fid = cfg.flags[idx];
    var flag = FLAGS[fid];
    var needEmblem = flag.emblem && cfg.emblem;
    return {
      qaId: 'fcb-' + band + '-0' + (idx + 1),
      fid: fid, name: flag.name, orient: flag.orient, stripes: flag.stripes.slice(),
      ratios: (flag.ratios || [1, 1, 1]).slice(),
      emblem: needEmblem, palette: paletteFor(flag, cfg.palette), showRef: cfg.ref,
      prompt: 'Paint the flag of ' + flag.name + '! Tap a color, then tap a stripe.',
      hint: flag.hintText
    };
  }

  var ROUNDS = {};
  ['baby', 'kids', 'junior', 'explorer'].forEach(function (b) {
    ROUNDS[b] = [];
    for (var i = 0; i < 5; i++) ROUNDS[b].push(buildRound(b, i));
  });

  /* ---------- SVG art ---------- */
  function flagSvg(stripes, orient, emblem, ratios) {
    var rr = ratios || [1, 1, 1];
    var total = rr.reduce(function (a, b) { return a + b; }, 0);
    var s = '<svg viewBox="0 0 120 80" aria-hidden="true">';
    var pos = 0;
    stripes.forEach(function (c, i) {
      var frac = rr[i] / total;
      var w = orient === 'vertical' ? 120 * frac : 120, h = orient === 'vertical' ? 80 : 80 * frac;
      var x = orient === 'vertical' ? pos : 0;
      var y = orient === 'vertical' ? 0 : pos;
      pos += orient === 'vertical' ? w : h;
      s += '<rect x="' + x.toFixed(2) + '" y="' + y.toFixed(2) + '" width="' + w.toFixed(2) + '" height="' + h.toFixed(2) + '" fill="' + COLORS[c].hex + '"/>';
    });
    s += '<rect x="1" y="1" width="118" height="78" fill="none" stroke="#DCE7F3" stroke-width="2"/>';
    if (emblem) s += '<circle cx="60" cy="40" r="12" fill="#C9855A" stroke="#FFFFFF" stroke-width="2.4"/><path d="M60 31 l4 6 -4 3 -4 -3z" fill="#FFD54F"/>';
    return s + '</svg>';
  }
  function emblemSvg() {
    return '<svg viewBox="0 0 40 40" class="fcb-emblem" aria-hidden="true">' +
      '<circle cx="20" cy="20" r="15" fill="#C9855A" stroke="#FFFFFF" stroke-width="3"/>' +
      '<path d="M20 9 l4 7 -4 4 -4 -4z" fill="#FFD54F"/>' +
      '<path d="M14 26 q6 4 12 0" fill="none" stroke="#7BB661" stroke-width="2.6" stroke-linecap="round"/></svg>';
  }
  function flagPoleSvg() {
    return '<svg viewBox="0 0 40 48" width="28" height="34" aria-hidden="true" style="display:block">' +
      '<rect x="6" y="4" width="3" height="42" rx="1.5" fill="#8FA3B8"/>' +
      '<path d="M9 6 Q20 2 32 8 Q24 14 32 20 Q20 26 9 22 Z" fill="#FFD54F" stroke="#E9A400" stroke-width="2"/>' +
      '</svg>';
  }

  window.W3BGame.boot({
    id: 'flag-color-builder', no: '15', world: 'world', title: 'Flag Color Builder',
    mascot: 'char-tamong.jpg', mascotName: 'Tamong',
    kicker: 'AROUND THE WORLD · FLAGS · COLORS AND ORDER',
    sub: 'Paint the stripes of nine simple flags: choose a color, tap each stripe in the right order, and unlock a fact card.',
    mascotLine: '“A flag is a country’s colorful signature! The order of the colors matters — let’s paint it stripe by stripe.”',
    bandNotes: {
      baby: '3 colors · reference flag shown',
      kids: '5 colors · reference flag shown',
      junior: '6 colors · no reference · Mexico emblem',
      explorer: '7 colors · no reference · Mexico emblem'
    },
    howTo: [
      'Look at the flag canvas: are the stripes vertical (left to right) or horizontal (top to bottom)?',
      'Tap a color swatch, then tap the stripe you want to paint.',
      'A wrong color only wiggles — check the reference (younger bands) or press 💡 Hint.',
      'Stripe widths can differ: Colombia’s yellow stripe is twice as wide as the blue and red stripes (2:1:1), so paint the wide top stripe yellow.',
      'When all three stripes are right (and the emblem is added if needed), the flag waves and a fact card appears.'
    ],
    factNote: 'Flag fact: a flag with three stripes is called a tricolor. France, Italy, Ireland and Nigeria all use vertical stripes; Germany, the Netherlands, Colombia and others use horizontal stripes.',
    badge: 'World Flag Painter',
    completeFact: function () { return 'Flags use shapes, colors and order to tell countries apart: France is blue-white-red, Italy is green-white-red, Nigeria is green-white-green.'; },
    rounds: function (band) { return ROUNDS[band]; },
    render: function (ctx) {
      var round = ctx.round;
      var flag = FLAGS[round.fid];
      var painted = {};       /* index -> color */
      var selected = null;
      var emblemDone = false;
      var solved = false;

      function stripesHtml() {
        var h = '';
        for (var i = 0; i < 3; i++) {
          var col = painted[i];
          var ratio = round.ratios[i] || 1;
          var style = ' style="flex:' + ratio + ' 1 0' + (col ? ';background:' + COLORS[col].hex : '') + '"';
          var inner = '';
          if (i === 1 && emblemDone) inner = emblemSvg();
          var ratioNote = ratio !== 1 ? ' (twice as wide)' : '';
          h += '<button class="fcb-stripe' + (col ? ' is-painted' : '') + (ratio !== 1 ? ' is-wide' : '') + '" type="button" data-stripe="' + i + '" data-ratio="' + ratio + '" aria-label="Stripe ' + (i + 1) + ratioNote + (col ? ', painted ' + COLORS[col].name : ', empty') + '"' + style + '>' + inner + '</button>';
        }
        return h;
      }
      function paletteHtml() {
        return round.palette.map(function (code) {
          return '<button class="fcb-swatch' + (code === selected ? ' is-on' : '') + '" type="button" data-color="' + code + '" aria-pressed="' + (code === selected ? 'true' : 'false') + '" aria-label="' + COLORS[code].name + ' color">' +
            '<span class="fcb-chip" style="background:' + COLORS[code].hex + '"></span><span>' + COLORS[code].name + '</span></button>';
        }).join('');
      }
      function refHtml() {
        if (!round.showRef) return '';
        return '<div class="fcb-ref" id="fcbRef"><span>Reference flag</span><div class="fcb-ref-flag' + (round.orient === 'vertical' ? ' is-vertical' : ' is-horizontal') + '" style="flex-direction:' + (round.orient === 'vertical' ? 'row' : 'column') + '">' +
          round.stripes.map(function (c, i) { return '<i style="background:' + COLORS[c].hex + ';flex:' + (round.ratios[i] || 1) + ' 1 0"></i>'; }).join('') + '</div>' +
          '<span>' + (round.orient === 'vertical' ? 'Left → right' : 'Top → bottom') + '</span></div>';
      }

      ctx.stage.innerHTML =
        '<div class="fcb-wrap">' +
          '<span class="pae-goal">' + flagPoleSvg() + ' Paint: ' + flag.name + ' · ' + (round.orient === 'vertical' ? 'vertical stripes' : 'horizontal stripes') + (round.emblem ? ' + emblem' : '') + '</span>' +
          '<div class="fcb-flag ' + (round.orient === 'vertical' ? 'is-vertical' : 'is-horizontal') + '" id="fcbFlag" role="group" aria-label="Flag canvas">' + stripesHtml() + '</div>' +
          '<div class="fcb-palette" id="fcbPalette" role="group" aria-label="Color palette">' + paletteHtml() + '</div>' +
          refHtml() +
          '<div class="stage-controls" id="fcbEmblemRow"></div>' +
          '<div id="fcbResult"></div>' +
          '<p class="sr-status" id="fcbStatus" role="status"></p>' +
        '</div>';

      var flagEl = document.getElementById('fcbFlag');
      var palEl = document.getElementById('fcbPalette');
      var emblemRow = document.getElementById('fcbEmblemRow');
      var resultEl = document.getElementById('fcbResult');
      var statusEl = document.getElementById('fcbStatus');

      function stripesFull() { return painted[0] && painted[1] && painted[2]; }

      function repaint() {
        flagEl.innerHTML = stripesHtml();
        palEl.innerHTML = paletteHtml();
        emblemRow.innerHTML = '';
        if (stripesFull() && round.emblem && !emblemDone) {
          emblemRow.innerHTML = '<button class="ctrl-btn ctrl-btn--primary" type="button" id="fcbEmblemBtn">🦅 Add the simple emblem</button>';
        }
      }

      function finishFlag() {
        if (solved) return;
        solved = true;
        repaint();
        emblemRow.innerHTML = '';
        statusEl.textContent = 'Flag complete! ' + flag.name + ' — ' + flag.where + '.';
        resultEl.innerHTML =
          '<div class="fcb-result" id="fcbResultCard">' +
            '<div style="width:120px">' + flagSvg(round.stripes, round.orient, round.emblem && emblemDone, round.ratios) + '</div>' +
            '<h3>' + flag.name + '</h3>' +
            '<p class="fcb-where">📍 ' + flag.where + '</p>' +
            '<p>' + flag.fact + '</p>' +
            '<button class="btn-gold" type="button" id="nextFlagBtn">Next flag →</button>' +
          '</div>';
        ctx.sfx('correct');
        ctx.say(flag.name + '. ' + flag.fact);
        var next = document.getElementById('nextFlagBtn');
        if (next) next.addEventListener('click', function () {
          ctx.sfx('tap');
          ctx.complete({ praise: flag.name + ' flag complete! 🚩', delay: 900 });
        });
      }

      function afterStripePaint() {
        if (!stripesFull()) {
          statusEl.textContent = 'Painted ' + (Object.keys(painted).length) + ' of 3 stripes. Keep going!';
          return;
        }
        if (round.emblem && !emblemDone) {
          statusEl.textContent = 'Stripes done! Now tap 🦅 Add the simple emblem.';
          return;
        }
        finishFlag();
      }

      ctx.stage.addEventListener('click', function (ev) {
        if (solved || ctx.isLocked()) return;
        var sw = ev.target.closest ? ev.target.closest('.fcb-swatch') : null;
        if (sw) {
          selected = sw.getAttribute('data-color');
          ctx.sfx('tap');
          repaint();
          statusEl.textContent = COLORS[selected].name + ' selected. Tap a stripe to paint it.';
          return;
        }
        var em = ev.target.closest ? ev.target.closest('#fcbEmblemBtn') : null;
        if (em) {
          emblemDone = true;
          ctx.sfx('pop');
          finishFlag();
          return;
        }
        var st = ev.target.closest ? ev.target.closest('.fcb-stripe') : null;
        if (st) {
          if (solved) return;
          var i = parseInt(st.getAttribute('data-stripe'), 10);
          if (painted[i]) {
            ctx.note('That stripe is already painted. Pick another stripe.');
            return;
          }
          if (!selected) {
            ctx.note('Tap a color swatch first, then tap the stripe you want to paint.');
            return;
          }
          if (selected !== round.stripes[i]) {
            st.classList.add('is-bad');
            window.setTimeout(function () { st.classList.remove('is-bad'); }, 420);
            ctx.oops('Not that color. ' + flag.hintText);
            return;
          }
          painted[i] = selected;
          ctx.sfx('pop');
          repaint();
          afterStripePaint();
          return;
        }
      });

      repaint();
      statusEl.textContent = 'Tap a color swatch, then tap stripe 1 to start painting ' + flag.name + '.';

      window.W3B_QA = {
        solution: function () {
          return { stripes: round.stripes.slice(), ratios: round.ratios.slice(), emblem: round.emblem, orient: round.orient, palette: round.palette.slice() };
        },
        state: function () { return { painted: Object.keys(painted).length, emblemDone: emblemDone }; }
      };
    }
  });
})();
