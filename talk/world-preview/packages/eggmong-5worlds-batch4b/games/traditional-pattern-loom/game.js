/* ============================================================
   19 · Traditional Pattern Loom — Around the World
   Real mechanic: a two-color warp-and-weft loom.
   The player sets the weft thread of each row (left pegs) and the warp
   thread of each column (top pegs) with Thread A or Thread B. The cloth is
   computed by an over-under weave rule:
     plain weave  : cell shows the weft (row) when (r+c) is even, else the warp
                    (column) thread
     zigzag twill : every other row shifts by one thread (r%2)
   Match the pattern card to finish. "Check my weave" only hints. No penalty.
   ============================================================ */
(function () {
  'use strict';

  var PALETTES = [
    { a: '#FFF3DF', b: '#D9534F', nameA: 'Cream', nameB: 'Berry Red' },
    { a: '#FFF3DF', b: '#3E5C8A', nameA: 'Cream', nameB: 'Indigo' },
    { a: '#F7F3E8', b: '#2E8B7A', nameA: 'Cream', nameB: 'Teal' },
    { a: '#FFF6E8', b: '#E08A2E', nameA: 'Cream', nameB: 'Marigold' },
    { a: '#F6F0FF', b: '#7A5BC8', nameA: 'Cream', nameB: 'Violet' },
    { a: '#F1F7E8', b: '#4E8C3A', nameA: 'Cream', nameB: 'Leaf Green' }
  ];

  function rep(ch, n) { var a = []; for (var i = 0; i < n; i++) a.push(ch); return a; }

  /* pattern cards: rows = weft threads per row, cols = warp threads per column */
  var BAND_PATTERNS = {
    baby: {
      n: 4, weave: 'plain', motifs: ['Checker Weave', 'Vertical Stripe Cloth', 'Horizontal Stripe Cloth', 'Opposite Checker', 'Tartan Weave'],
      patterns: [
        { rows: rep('A', 4), cols: rep('B', 4) },
        { rows: rep('A', 4), cols: ['B', 'B', 'A', 'A'] },
        { rows: ['A', 'A', 'B', 'B'], cols: rep('A', 4) },
        { rows: rep('B', 4), cols: rep('A', 4) },
        { rows: ['A', 'B', 'B', 'A'], cols: ['A', 'B', 'B', 'A'] }
      ],
      facts: [
        'Plain weave is the simplest weave: warp and weft go over and under each other, one at a time.',
        'Striped cloth is woven in many places — Korean saekdong sleeves and striped blankets around the world.',
        'Horizontal and vertical stripes come from coloring the weft (rows) or the warp (columns).',
        'Plain weave with a colored warp and a light weft makes a checkerboard.',
        'Plaid bands are inspired by Scottish wool tartans, where warp and weft stripes cross.'
      ]
    },
    kids: {
      n: 5, weave: 'plain', motifs: ['Vertical Stripe Cloth', 'Horizontal Stripe Cloth', 'Checker Weave', 'Plaid Bands', 'Tartan Weave'],
      patterns: [
        { rows: rep('A', 5), cols: ['B', 'B', 'A', 'A', 'B'] },
        { rows: ['A', 'B', 'A', 'B', 'A'], cols: rep('A', 5) },
        { rows: rep('A', 5), cols: rep('B', 5) },
        { rows: ['A', 'B', 'B', 'A', 'A'], cols: ['A', 'B', 'B', 'A', 'A'] },
        { rows: ['B', 'A', 'A', 'B', 'A'], cols: ['A', 'B', 'A', 'B', 'A'] }
      ],
      facts: [
        'Warp threads run lengthwise (top to bottom) and weft threads run crosswise (left to right).',
        'Changing only the weft colors weaves horizontal bands across the cloth.',
        'A checkerboard is plain weave with a dark warp and a light weft.',
        'Plaid bands are inspired by Scottish wool tartans, where warp and weft stripes cross.',
        'In a tartan, the crossing of two stripes makes a new, darker color where they meet.'
      ]
    },
    junior: {
      n: 5, weave: 'zigzag', motifs: ['Zigzag Twill', 'Herringbone Wave', 'Chevron Twill', 'Zigzag Plaid', 'Herringbone Bands'],
      patterns: [
        { rows: rep('A', 5), cols: rep('B', 5) },
        { rows: rep('A', 5), cols: ['A', 'B', 'A', 'B', 'A'] },
        { rows: ['A', 'A', 'B', 'B', 'A'], cols: ['B', 'A', 'A', 'B', 'A'] },
        { rows: rep('B', 5), cols: ['A', 'A', 'B', 'B', 'A'] },
        { rows: ['B', 'B', 'A', 'A', 'B'], cols: rep('A', 5) }
      ],
      facts: [
        'Twill weave passes the weft over one thread and under two or more, making a diagonal line.',
        'When the twill direction changes, you get a herringbone (zigzag) pattern, like on tweed coats.',
        'Chevron means “V-shaped” — a zigzag weave makes V shapes across the cloth.',
        'Turning a twill shift on and off makes a zigzag plaid.',
        'Twill and herringbone weaves have been used for warm wool cloth for centuries.'
      ]
    },
    explorer: {
      n: 6, weave: 'zigzag', motifs: ['Zigzag Twill', 'Chevron Twill', 'Herringbone Plaid', 'Zigzag Bands', 'Tartan Twill'],
      patterns: [
        { rows: rep('A', 6), cols: rep('B', 6) },
        { rows: rep('A', 6), cols: ['A', 'B', 'B', 'A', 'A', 'B'] },
        { rows: ['A', 'A', 'B', 'B', 'A', 'A'], cols: ['A', 'B', 'A', 'B', 'A', 'B'] },
        { rows: rep('A', 6), cols: ['B', 'B', 'A', 'A', 'B', 'B'] },
        { rows: ['B', 'A', 'A', 'B', 'B', 'A'], cols: ['A', 'B', 'A', 'B', 'A', 'B'] }
      ],
      facts: [
        'Twill weave passes the weft over one thread and under two or more, making a diagonal line.',
        'Chevron means “V-shaped” — a zigzag weave makes V shapes across the cloth.',
        'Herringbone is a twill that changes direction, making a pattern like fish bones.',
        'With 6 rows and 6 columns, the zigzag weave shows its shift along the band edges.',
        'Tartan twill dresses Scottish tartans in diagonal twill lines instead of plain weave.'
      ]
    }
  };

  function cloth(r, c, rows, cols, weave) {
    var shift = weave === 'zigzag' ? (r % 2) : 0;
    var over = ((r + c + shift) % 2) === 0;
    return over ? rows[r] : cols[c];
  }
  function clothEquals(rows, cols, weave, n, target) {
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
      if (cloth(r, c, rows, cols, weave) !== target[r][c]) return false;
    }
    return true;
  }
  function clothGrid(rows, cols, weave, n) {
    var g = [];
    for (var r = 0; r < n; r++) { var row = []; for (var c = 0; c < n; c++) row.push(cloth(r, c, rows, cols, weave)); g.push(row); }
    return g;
  }

  function buildRound(band, idx) {
    var cfg = BAND_PATTERNS[band];
    var pat = cfg.patterns[idx];
    var target = clothGrid(pat.rows, pat.cols, cfg.weave, cfg.n);
    return {
      qaId: 'tpl-' + band + '-0' + (idx + 1),
      n: cfg.n, weave: cfg.weave, motif: cfg.motifs[idx], fact: cfg.facts[idx],
      palette: PALETTES[(idx + (band === 'explorer' ? 3 : band === 'junior' ? 1 : 0)) % PALETTES.length],
      targetRows: pat.rows.slice(), targetCols: pat.cols.slice(), target: target,
      prompt: 'Weave the ' + cfg.motifs[idx].toLowerCase() + '! Set the row weft pegs and column warp pegs with Thread A or Thread B to match the pattern card.',
      hint: cfg.weave === 'zigzag'
        ? 'Zigzag twill: every other row shifts one thread. Watch how each row’s weft mixes with each column’s warp — change one row peg or one column peg at a time and compare with the card.'
        : 'Plain weave: each square shows the row’s weft thread or the column’s warp thread, taking turns over and under. Change one row peg or one column peg at a time and compare with the card.'
    };
  }

  var ROUNDS = {};
  ['baby', 'kids', 'junior', 'explorer'].forEach(function (b) {
    ROUNDS[b] = [];
    for (var i = 0; i < 5; i++) ROUNDS[b].push(buildRound(b, i));
  });

  /* ---------- SVG art ---------- */
  function threadSvg(vertical, hex) {
    if (vertical) {
      return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 2 V22" stroke="' + hex + '" stroke-width="6" stroke-linecap="round"/><path d="M12 2 V22" stroke="#FFFFFF" stroke-width="1.6" stroke-dasharray="3 4" opacity="0.7"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M2 12 H22" stroke="' + hex + '" stroke-width="6" stroke-linecap="round"/><path d="M2 12 H22" stroke="#FFFFFF" stroke-width="1.6" stroke-dasharray="3 4" opacity="0.7"/></svg>';
  }

  window.W4BGame.boot({
    id: 'traditional-pattern-loom', no: '19', world: 'world', title: 'Traditional Pattern Loom',
    mascot: 'char-eggmong.jpg', mascotName: 'Eggmong',
    kicker: 'AROUND THE WORLD · WARP & WEFT · TEXTILE PATTERNS',
    sub: 'Weave two colors on a warp-and-weft loom: set the row wefts and column warps to match a pattern card inspired by world textile motifs.',
    mascotLine: '“On a loom, the warp threads go up and down and the weft threads go across! Set the threads and the cloth weaves itself — then match the pattern card.”',
    bandNotes: {
      baby: '4×4 · plain weave · 2 colors',
      kids: '5×5 · plain weave · 2 colors',
      junior: '5×5 · zigzag twill weave',
      explorer: '6×6 · zigzag twill weave'
    },
    howTo: [
      'Look at the pattern card on the left — that is the cloth you want to weave.',
      'Pick 🧵 Thread A or Thread B.',
      'Tap a row peg (left) to set that row’s weft thread, or a column peg (top) to set that column’s warp thread.',
      'Watch the loom re-weave live. Press 🔍 Check my weave any time — it only gives a gentle hint.'
    ],
    factNote: 'Weaving fact: warp threads run lengthwise and weft threads run crosswise. Plain weave and twill (diagonal, zigzag) are two of the oldest and most basic weaves.',
    badge: 'Pattern Weaver',
    completeFact: function () { return 'Weaving is interlacing two sets of threads at right angles: lengthwise warp and crosswise weft. Plain weave, twill and satin are the three basic weaves.'; },
    rounds: function (band) { return ROUNDS[band]; },
    render: function (ctx) {
      var round = ctx.round;
      var pal = round.palette;
      var rows = rep('A', round.n);
      var cols = rep('A', round.n);
      var shuttle = 'A';
      var solved = false;

      function colorOf(t) { return t === 'A' ? pal.a : pal.b; }
      function nameOf(t) { return t === 'A' ? 'Thread A · ' + pal.nameA : 'Thread B · ' + pal.nameB; }

      function gridCells(grid, cls, isTarget) {
        var h = '';
        for (var r = 0; r < round.n; r++) for (var c = 0; c < round.n; c++) {
          var t = grid[r][c];
          h += '<span class="' + cls + (isTarget ? '' : '') + '" style="background:' + colorOf(t) + '" data-tex="' + t + '"></span>';
        }
        return h;
      }
      function colPegs() {
        var h = '';
        for (var c = 0; c < round.n; c++) {
          h += '<button type="button" class="tpl-peg tpl-peg--col" data-peg="c' + c + '" data-side="col" data-idx="' + c + '" aria-label="Column ' + (c + 1) + ' warp thread: ' + (cols[c] === 'A' ? pal.nameA : pal.nameB) + '. Tap to set the selected thread.">' +
            threadSvg(true, colorOf(cols[c])) + '</button>';
        }
        return h;
      }
      function rowPegs() {
        var h = '';
        for (var r = 0; r < round.n; r++) {
          h += '<button type="button" class="tpl-peg tpl-peg--row" data-peg="r' + r + '" data-side="row" data-idx="' + r + '" aria-label="Row ' + (r + 1) + ' weft thread: ' + (rows[r] === 'A' ? pal.nameA : pal.nameB) + '. Tap to set the selected thread.">' +
            threadSvg(false, colorOf(rows[r])) + '</button>';
        }
        return h;
      }

      ctx.stage.innerHTML =
        '<div class="tpl-wrap">' +
          '<div class="tpl-head">' +
            '<span class="tpl-motif">🧵 <b id="tplMotif">' + round.motif + '</b> · ' + round.n + '×' + round.n + '</span>' +
            '<span class="tpl-weave" id="tplWeave">' + (round.weave === 'zigzag' ? 'Zigzag twill weave' : 'Plain over-under weave') + '</span>' +
          '</div>' +
          '<div class="tpl-area">' +
            '<div class="tpl-card">' +
              '<span class="tpl-card-label">Pattern card</span>' +
              '<div class="tpl-grid tpl-grid--target" id="tplTarget" style="--n:' + round.n + ';grid-template-columns:repeat(' + round.n + ',1fr)" aria-label="Pattern card">' + gridCells(round.target, 'tpl-ccell', true) + '</div>' +
            '</div>' +
            '<div class="tpl-loom">' +
              '<div class="tpl-colpegs" id="tplColPegs" style="grid-template-columns:repeat(' + round.n + ',1fr)" role="group" aria-label="Column warp pegs">' + colPegs() + '</div>' +
              '<div class="tpl-rowpegs" id="tplRowPegs" style="grid-template-rows:repeat(' + round.n + ',1fr)" role="group" aria-label="Row weft pegs">' + rowPegs() + '</div>' +
              '<div class="tpl-loomgrid" id="tplLoomGrid" style="grid-template-columns:repeat(' + round.n + ',1fr)" aria-label="Woven cloth">' + gridCells(clothGrid(rows, cols, round.weave, round.n), 'tpl-lcell', false) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="tpl-shuttles" role="group" aria-label="Thread colors">' +
            '<button type="button" class="tpl-shuttle is-on" data-shuttle="A" aria-pressed="true"><i style="background:' + pal.a + '"></i>' + nameOf('A') + '</button>' +
            '<button type="button" class="tpl-shuttle" data-shuttle="B" aria-pressed="false"><i style="background:' + pal.b + '"></i>' + nameOf('B') + '</button>' +
          '</div>' +
          '<div class="tpl-btns">' +
            '<button type="button" class="ctrl-btn" id="tplCheckBtn">🔍 Check my weave</button>' +
            '<button type="button" class="ctrl-btn" id="tplResetBtn">↺ Reset</button>' +
          '</div>' +
          '<p class="sr-status" id="tplStatus" role="status">Pick a thread color, then tap row or column pegs to weave.</p>' +
        '</div>';

      var colPegsEl = document.getElementById('tplColPegs');
      var rowPegsEl = document.getElementById('tplRowPegs');
      var loomGridEl = document.getElementById('tplLoomGrid');
      var statusEl = document.getElementById('tplStatus');

      function paint() {
        colPegsEl.innerHTML = colPegs();
        rowPegsEl.innerHTML = rowPegs();
        loomGridEl.innerHTML = gridCells(clothGrid(rows, cols, round.weave, round.n), 'tpl-lcell', false);
        Array.prototype.forEach.call(ctx.stage.querySelectorAll('.tpl-shuttle'), function (b) {
          var on = b.getAttribute('data-shuttle') === shuttle;
          b.classList.toggle('is-on', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
      }
      function isMatch() { return clothEquals(rows, cols, round.weave, round.n, round.target); }
      function win() {
        if (solved) return;
        solved = true;
        statusEl.textContent = 'A perfect ' + round.motif + '! ' + round.fact;
        ctx.sfx('correct');
        ctx.complete({ praise: 'Pattern matched! 🧵', delay: 1400 });
      }

      ctx.stage.addEventListener('click', function (ev) {
        if (solved || ctx.isLocked()) return;
        var t = ev.target;
        var sh = t.closest ? t.closest('.tpl-shuttle') : null;
        if (sh) {
          shuttle = sh.getAttribute('data-shuttle');
          ctx.sfx('tap');
          paint();
          statusEl.textContent = nameOf(shuttle) + ' picked — tap a peg to thread it.';
          return;
        }
        var peg = t.closest ? t.closest('.tpl-peg') : null;
        if (peg) {
          var side = peg.getAttribute('data-side');
          var i = parseInt(peg.getAttribute('data-idx'), 10);
          var cur = side === 'row' ? rows[i] : cols[i];
          if (cur === shuttle) {
            ctx.note((side === 'row' ? 'Row ' : 'Column ') + (i + 1) + ' is already ' + nameOf(shuttle) + '. Pick the other thread to change it.');
            return;
          }
          if (side === 'row') rows[i] = shuttle; else cols[i] = shuttle;
          ctx.sfx('pop');
          paint();
          statusEl.textContent = (side === 'row' ? 'Row ' : 'Column ') + (i + 1) + ' threaded with ' + nameOf(shuttle) + '.';
          if (isMatch()) win();
          return;
        }
        var checkBtn = t.closest ? t.closest('#tplCheckBtn') : null;
        if (checkBtn) {
          if (isMatch()) { win(); return; }
          var grid = clothGrid(rows, cols, round.weave, round.n);
          var miss = null;
          for (var r = 0; r < round.n && !miss; r++) for (var c = 0; c < round.n; c++) {
            if (grid[r][c] !== round.target[r][c]) { miss = { r: r, c: c }; break; }
          }
          if (miss) {
            ctx.oops('Not quite yet! Look at row ' + (miss.r + 1) + ', column ' + (miss.c + 1) + ' of the pattern card. Try changing that row’s weft peg or that column’s warp peg — no penalty!');
          }
          return;
        }
        var resetBtn = t.closest ? t.closest('#tplResetBtn') : null;
        if (resetBtn) {
          rows = rep('A', round.n); cols = rep('A', round.n); shuttle = 'A';
          ctx.sfx('slide');
          paint();
          statusEl.textContent = 'Loom reset to Thread A. Weave again!';
        }
      });

      paint();

      window.W4B_QA = {
        solution: function () { return { rows: round.targetRows.slice(), cols: round.targetCols.slice() }; },
        state: function () { return { rows: rows.slice(), cols: cols.slice(), shuttle: shuttle }; }
      };
    }
  });
})();
