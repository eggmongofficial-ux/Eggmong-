/* ============================================================
   15 · Pixel Art Encoder — Future Lab
   Real mechanic: every row shows a simple run-length pixel code such as "2B 1Y 2B".
   Pick a color swatch, tap cells to paint each row, and the row is checked the moment
   it is full. When every row matches, the secret sprite is revealed.
   Wrong colors only shake and explain (no penalty).
   ============================================================ */
(function () {
  'use strict';

  var COLOR = {
    B: { name: 'Blue', hex: '#4AA3DF' },
    Y: { name: 'Yellow', hex: '#FFD54F' },
    R: { name: 'Red', hex: '#E8554E' },
    G: { name: 'Green', hex: '#5DBB63' },
    O: { name: 'Orange', hex: '#F08A24' },
    P: { name: 'Pink', hex: '#F48FB1' }
  };
  var COLOR_ORDER = ['B', 'Y', 'R', 'G', 'O', 'P'];

  var SPRITES = {
    baby: [
      { name: 'Cherry', rows: ['RGR', 'RRR', 'RGR'] },
      { name: 'Sunny Egg', rows: ['YYY', 'YOY', 'YYY'] },
      { name: 'Heart', rows: ['RYR', 'RRR', 'RYR'] },
      { name: 'Mushroom', rows: ['RRR', 'RYR', 'YYY'] },
      { name: 'Water Drop', rows: ['BBB', 'BYB', 'BBB'] }
    ],
    kids: [
      { name: 'Flower', rows: ['YRRY', 'RRRR', 'GYYG', 'GGGG'] },
      { name: 'Fish', rows: ['BBBB', 'BYYB', 'BBBB', 'YBBY'] },
      { name: 'Rocket', rows: ['RRRR', 'BYRB', 'BYRB', 'RRRR'] },
      { name: 'Crown', rows: ['YRYR', 'YYYY', 'RRRR', 'RRRR'] },
      { name: 'Boat', rows: ['RRRR', 'BYBB', 'BBBB', 'BBBB'] }
    ],
    junior: [
      { name: 'Heart', rows: ['YRYRY', 'RRRRR', 'RRRRR', 'YRRRY', 'YYRYY'] },
      { name: 'Tree', rows: ['BBGBB', 'BGGGB', 'GGGGG', 'BBRBB', 'BBRBB'] },
      { name: 'Rocket', rows: ['BBRBB', 'BBRBB', 'BRRRB', 'BBRBB', 'BBYBB'] },
      { name: 'Flower', rows: ['BYRYB', 'YRRRY', 'BYRYB', 'BBGBB', 'BGGGB'] },
      { name: 'Boat', rows: ['BBYBB', 'BYYYB', 'BBYBB', 'RRRRR', 'RBRBR'] }
    ],
    explorer: [
      { name: 'Egg Friend', rows: ['BBBBB', 'BYYYB', 'BYRBY', 'BYYYB', 'GGGGG'] },
      { name: 'Robot', rows: ['GGGGG', 'GBBBG', 'GRBRG', 'GBYBG', 'GGGGG'] },
      { name: 'House', rows: ['BBRBB', 'BRRRB', 'RRRRR', 'YYYYY', 'YYGYY'] },
      { name: 'Flower', rows: ['BBRBB', 'BRYRB', 'BBRBB', 'BBGBB', 'BGGGB'] },
      { name: 'Rocket', rows: ['BBRBB', 'BYRBB', 'BRRRB', 'BBRBB', 'BBYBB'] }
    ]
  };
  var PALETTE_SIZE = { baby: 2, kids: 3, junior: 4, explorer: 5 };
  var BAND_META = {
    baby: { cols: 3, rows: 3 },
    kids: { cols: 4, rows: 4 },
    junior: { cols: 5, rows: 5 },
    explorer: { cols: 5, rows: 5 }
  };

  function runLength(row) {
    var out = [], i = 0;
    while (i < row.length) {
      var ch = row[i], n = 1;
      while (i + n < row.length && row[i + n] === ch) n++;
      out.push(n + ch);
      i += n;
    }
    return out.join(' ');
  }
  function usedColors(sprite) {
    var seen = {}, list = [];
    sprite.rows.join('').split('').forEach(function (ch) {
      if (!seen[ch]) { seen[ch] = true; list.push(ch); }
    });
    return list;
  }
  function paletteFor(sprite, size) {
    var list = usedColors(sprite);
    COLOR_ORDER.forEach(function (c) { if (list.length < size && list.indexOf(c) === -1) list.push(c); });
    return list.slice(0, Math.max(size, usedColors(sprite).length));
  }

  function buildRound(band, idx) {
    var sp = SPRITES[band][idx];
    var rows = sp.rows;
    var cols = rows[0].length;
    var palette = paletteFor(sp, PALETTE_SIZE[band]);
    return {
      qaId: 'pae-' + band + '-0' + (idx + 1),
      cols: cols, rows: rows, name: sp.name, palette: palette,
      codes: rows.map(runLength),
      prompt: 'Decode the pixel code and paint the secret sprite row by row!',
      hint: 'Each code is a run length: 2B = 2 Blue squares in a row. Pick a color swatch, then tap the squares of the yellow row.'
    };
  }

  var ROUNDS = {};
  ['baby', 'kids', 'junior', 'explorer'].forEach(function (b) {
    ROUNDS[b] = [];
    for (var i = 0; i < 5; i++) ROUNDS[b].push(buildRound(b, i));
  });

  function swatchSvg(code) {
    return '<span class="pae-chip" style="background:' + COLOR[code].hex + '" aria-hidden="true"></span>';
  }
  function brushSvg() {
    return '<svg viewBox="0 0 48 32" width="44" height="30" aria-hidden="true" style="display:block">' +
      '<rect x="2" y="4" width="10" height="10" rx="2" fill="#4AA3DF"/><rect x="14" y="4" width="10" height="10" rx="2" fill="#FFD54F"/>' +
      '<rect x="26" y="4" width="10" height="10" rx="2" fill="#E8554E"/><rect x="38" y="4" width="8" height="10" rx="2" fill="#5DBB63"/>' +
      '<rect x="2" y="18" width="10" height="10" rx="2" fill="#5DBB63"/><rect x="14" y="18" width="10" height="10" rx="2" fill="#F08A24"/>' +
      '<rect x="26" y="18" width="10" height="10" rx="2" fill="#F48FB1"/><rect x="38" y="18" width="8" height="10" rx="2" fill="#FFD54F"/>' +
      '</svg>';
  }

  window.W3BGame.boot({
    id: 'pixel-art-encoder', no: '15', world: 'future', title: 'Pixel Art Encoder',
    mascot: 'char-bemong.jpg', mascotName: 'Bemong',
    kicker: 'FUTURE LAB · PIXEL CODING · RUN-LENGTH ENCODING',
    sub: 'Read the run-length pixel code on every row, paint the grid to match, and uncover the secret pixel sprite.',
    mascotLine: '“Computers can describe a whole row with just a few letters and numbers — like 2B 1Y 2B! Let’s decode it together.”',
    bandNotes: {
      baby: '3×3 sprite · 2 colors',
      kids: '4×4 sprite · 2–3 colors',
      junior: '5×5 sprite · 3 colors',
      explorer: '5×5 sprite · 4 colors'
    },
    howTo: [
      'Read a row code, like “2B 1Y 2B”: it means 2 Blue, then 1 Yellow, then 2 Blue squares.',
      'Tap a color swatch, then tap the squares on that row to paint them.',
      'When a row is full, it is checked right away. Wrong squares wobble — pick the right color and tap them again.',
      'Finish every row to reveal the secret pixel sprite!'
    ],
    factNote: 'Pixel coding fact: run-length encoding stores a row as “how many + which color”. It is a simple way to make image data smaller — the same idea used in real image compression.',
    badge: 'Pixel Decoder',
    completeFact: function () { return 'Run-length encoding is a first step in data compression: repeated pixels are stored once, with a count (2B = two Blue pixels).'; },
    rounds: function (band) { return ROUNDS[band]; },
    render: function (ctx) {
      var round = ctx.round;
      var painted = {};      /* "r,c" -> code */
      var rowDone = [];      /* bool per row */
      var wrongRow = -1;     /* row that was just checked and still has wrong cells */
      var wrongCells = {};   /* "r,c" -> true for cells flagged in the current check */
      var palette = round.palette;
      var selected = palette[0];
      var solved = false;

      for (var i = 0; i < round.rows.length; i++) rowDone.push(false);

      function currentRow() {
        for (var r = 0; r < rowDone.length; r++) if (!rowDone[r]) return r;
        return -1;
      }
      function rowFull(r) {
        for (var c = 0; c < round.cols; c++) if (!painted[r + ',' + c]) return false;
        return true;
      }
      function rowMatches(r) {
        for (var c = 0; c < round.cols; c++) if (painted[r + ',' + c] !== round.rows[r][c]) return false;
        return true;
      }

      function cellsHtml(r) {
        var h = '';
        for (var c = 0; c < round.cols; c++) {
          var k = r + ',' + c;
          var col = painted[k];
          var cls = 'pae-cell' + (col ? ' is-filled' : '') + (wrongCells[k] ? ' is-hint' : '');
          var style = col ? ' style="background:' + COLOR[col].hex + '"' : '';
          h += '<button class="' + cls + '" type="button" data-cell="' + k + '" aria-label="Row ' + (r + 1) + ' column ' + (c + 1) + (col ? ', ' + COLOR[col].name : ', empty') + '"' + style + '></button>';
        }
        return h;
      }
      function rowsHtml() {
        var cur = currentRow();
        return round.rows.map(function (row, r) {
          var cls = 'pae-row' + (r === cur ? ' is-current' : '') + (rowDone[r] ? ' is-done' : '');
          return '<div class="' + cls + '" data-row="' + r + '">' +
            '<div class="pae-rowhead"><span>Row ' + (r + 1) + '</span><span class="pae-code">' + round.codes[r] + '</span>' +
            (rowDone[r] ? '<span class="pae-done-mark">✓</span>' : '') + '</div>' +
            '<div class="pae-cells">' + cellsHtml(r) + '</div>' +
            '</div>';
        }).join('');
      }
      function paletteHtml() {
        return palette.map(function (code) {
          return '<button class="pae-swatch' + (code === selected ? ' is-on' : '') + '" type="button" data-color="' + code + '" aria-pressed="' + (code === selected ? 'true' : 'false') + '" aria-label="' + COLOR[code].name + ' color">' +
            swatchSvg(code) + '<span class="pae-letter">' + code + ' · ' + COLOR[code].name + '</span></button>';
        }).join('');
      }

      ctx.stage.innerHTML =
        '<div class="pae-wrap">' +
          '<span class="pae-goal">' + brushSvg() + ' Secret sprite: ' + round.name + ' · ' + round.cols + '×' + round.rows.length + ' pixels</span>' +
          '<div class="pae-rows" id="paeRows" role="group" aria-label="Pixel grid">' + rowsHtml() + '</div>' +
          '<div class="pae-palette" id="paePalette" role="group" aria-label="Color swatches">' + paletteHtml() + '</div>' +
          '<p class="sr-status" id="paeStatus" role="status"></p>' +
        '</div>';

      var rowsEl = document.getElementById('paeRows');
      var palEl = document.getElementById('paePalette');
      var statusEl = document.getElementById('paeStatus');

      function repaint() {
        rowsEl.innerHTML = rowsHtml();
        palEl.innerHTML = paletteHtml();
      }

      function checkRow(r) {
        if (!rowFull(r)) return false;
        if (rowMatches(r)) {
          rowDone[r] = true;
          wrongRow = -1;
          wrongCells = {};
          ctx.sfx('correct');
          repaint();
          var cur = currentRow();
          if (cur === -1) {
            solved = true;
            statusEl.textContent = 'Sprite revealed: ' + round.name + '! 🎨';
            ctx.complete({ praise: 'You decoded the ' + round.name + '! 🎨', delay: 1400 });
          } else {
            statusEl.textContent = 'Row ' + (r + 1) + ' is correct! Now decode row ' + (cur + 1) + '.';
          }
          return true;
        }
        /* not matching yet */
        wrongRow = r;
        wrongCells = {};
        for (var c = 0; c < round.cols; c++) {
          var k = r + ',' + c;
          if (painted[k] !== round.rows[r][c]) wrongCells[k] = true;
        }
        repaint();
        ctx.oops('Row ' + (r + 1) + ' is not right yet. Check the code “' + round.codes[r] + '” and repaint the dashed squares.');
        return false;
      }

      ctx.stage.addEventListener('click', function (ev) {
        if (solved || ctx.isLocked()) return;
        var sw = ev.target.closest ? ev.target.closest('.pae-swatch') : null;
        if (sw) {
          selected = sw.getAttribute('data-color');
          ctx.sfx('tap');
          repaint();
          statusEl.textContent = COLOR[selected].name + ' selected. Tap the squares to paint.';
          return;
        }
        var cell = ev.target.closest ? ev.target.closest('.pae-cell') : null;
        if (!cell) return;
        var parts = cell.getAttribute('data-cell').split(',');
        var r = parseInt(parts[0], 10), c = parseInt(parts[1], 10);
        var k = r + ',' + c;
        if (rowDone[r]) {
          ctx.note('Row ' + (r + 1) + ' is already solved! Tap the squares on the yellow row.');
          return;
        }
        if (!selected) {
          ctx.note('Pick a color swatch first, then tap the squares.');
          return;
        }
        painted[k] = selected;
        ctx.sfx('tap');
        repaint();
        /* let the DOM update settle, then check the row if it is full */
        if (rowFull(r)) checkRow(r);
        else statusEl.textContent = 'Painted row ' + (r + 1) + ' — keep going until the row is full.';
        void c;
      });

      statusEl.textContent = 'Pick a color, then tap the squares of row 1 to match “' + round.codes[0] + '”.';

      window.W3B_QA = {
        solution: function () {
          var cells = [];
          for (var r = 0; r < round.rows.length; r++) {
            for (var c = 0; c < round.cols; c++) cells.push({ r: r, c: c, color: round.rows[r][c] });
          }
          return { cells: cells, palette: round.palette.slice(), codes: round.codes.slice(), name: round.name };
        },
        state: function () { return { rowDone: rowDone.slice(), painted: Object.keys(painted).length }; }
      };
      void wrongRow;
    }
  });
})();
