/* EGGMONG 5 Worlds Batch 2A · 08 Brain World — Mirror Symmetry Draw
   Mechanic: pick a colour from the palette, then tap the blank cells on the right half
   so the picture mirrors the left half across the mirror line. */
(function () {
  'use strict';
  var EGG = window.EGG5W2A;
  var esc = EGG.esc;

  var COLORS = [
    { ko: 'Red', hue: '#FF8A80' },
    { ko: 'Blue', hue: '#64B5F6' },
    { ko: 'Yellow', hue: '#FFD54F' },
    { ko: 'Green', hue: '#75DCC1' }
  ];

  var PATTERNS = {
    baby: {
      halfCols: 2, rows: 4, colors: 2,
      list: [
        ['.a', 'ab', '.b', '.b'],
        ['aa', 'ab', '.b', '.b'],
        ['b.', 'bb', 'ba', 'ba'],
        ['ab', 'aa', '.b', '.b'],
        ['.b', 'bb', 'ba', '.a'],
        ['aa', 'a.', '.b', 'bb']
      ]
    },
    kids: {
      halfCols: 3, rows: 4, colors: 3,
      list: [
        ['..a', '.ab', '.ab', '..a'],
        ['a..', 'aab', '.ab', '..b'],
        ['aa.', '.ab', '.bb', '..b'],
        ['b..', 'bba', 'baa', 'a..'],
        ['.aa', 'aab', 'abb', '.bb'],
        ['a.b', 'aab', '.ab', '.b.']
      ]
    },
    junior: {
      halfCols: 3, rows: 5, colors: 3,
      list: [
        ['..a', '.ab', 'aab', '.ab', '..a'],
        ['aa.', 'aab', '.ab', '.ab', '..b'],
        ['.b.', 'bba', 'baa', 'baa', '.a.'],
        ['a..', 'aa.', 'aab', '.ab', '..b'],
        ['ab.', 'abb', '.bb', '.bb', '..b'],
        ['..b', '.ba', 'bba', '.ba', '..b']
      ]
    },
    explorer: {
      halfCols: 3, rows: 6, colors: 4,
      list: [
        ['..a', '.ab', 'abc', 'bbc', '.cc', '..c'],
        ['a..', 'ab.', 'abb', 'bcc', '.cc', '..c'],
        ['.ba', 'bba', 'bba', '.ba', 'cba', 'c..'],
        ['a..', 'aa.', 'abb', '.bc', 'bcc', '.cc'],
        ['..d', '.bd', 'abd', 'bbc', '.cc', '..c'],
        ['d..', 'dd.', 'dbb', '.bb', '.bc', '..c']
      ]
    }
  };

  function buildTasks(band) {
    var cfg = PATTERNS[band] || PATTERNS.kids;
    var list = [];
    for (var i = 0; i < 6; i++) {
      list.push({
        id: 'mirror-' + band + '-' + i,
        halfCols: cfg.halfCols,
        rows: cfg.rows,
        pattern: cfg.list[i % cfg.list.length].slice(),
        colors: COLORS.slice(0, cfg.colors),
        instruction: 'Match the left half like a mirror! Pick a color and tap the cells on the right.',
        hint: 'Using the purple mirror line in the middle, put the same color in the same row and height as on the left.',
        speak: 'Match the left half like a mirror. Pick a color and tap the cells on the right.'
      });
    }
    return list;
  }

  function renderTask(task, env) {
    var half = task.halfCols;
    var rows = task.rows;
    var totalCols = half * 2;
    var pat = task.pattern;
    var colors = task.colors;
    var selected = null;
    var totalTargets = 0;
    var filled = 0;

    var paletteHtml = colors.map(function (c, i) {
      return '<button class="ms-swatch" type="button" data-color="' + i + '" aria-label="' + esc(c.ko) + '">' +
        '<i style="background:' + c.hue + '"></i></button>';
    }).join('');

    var gridHtml = '';
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < totalCols; c++) {
        if (c < half) {
          var ch = pat[r].charAt(c);
          if (ch === '.' || ch === '') {
            gridHtml += '<div class="ms-cell is-blank" aria-hidden="true"></div>';
          } else {
            var ci = ch.charCodeAt(0) - 97;
            gridHtml += '<div class="ms-cell is-src" style="background:' + colors[ci].hue + '" aria-hidden="true"></div>';
          }
        } else {
          var mirrorLeft = totalCols - 1 - c;
          var ch2 = pat[r].charAt(mirrorLeft);
          if (ch2 === '.' || ch2 === '') {
            gridHtml += '<div class="ms-cell is-blank" aria-hidden="true"></div>';
          } else {
            totalTargets += 1;
            gridHtml += '<button class="ms-cell is-target" type="button" data-row="' + r + '" data-col="' + c + '" aria-label="Row ' + (r + 1) + ', column ' + (c + 1) + '"></button>';
          }
        }
      }
    }

    var cellSize = totalCols <= 4 ? 64 : 56;
    var cellSizeSm = totalCols <= 4 ? 60 : (totalCols === 6 ? 44 : 46);

    env.stage.innerHTML =
      '<div class="ms-wrap">' +
        '<div class="ms-palette" id="msPalette" role="group" aria-label="Pick a color">' + paletteHtml + '</div>' +
        '<div class="ms-boardwrap">' +
          '<div class="ms-axis" aria-hidden="true"></div>' +
          '<div class="ms-grid" id="msGrid" style="--ms-cols:' + totalCols + '; --ms-cell-lg:' + cellSize + 'px; --ms-cell-sm:' + cellSizeSm + 'px;">' + gridHtml + '</div>' +
        '</div>' +
        '<p class="ms-legend">The purple line is the mirror · Filled cells <b id="msCount">0 / ' + totalTargets + '</b></p>' +
      '</div>';

    var grid = document.getElementById('msGrid');
    var palette = document.getElementById('msPalette');
    var countEl = document.getElementById('msCount');

    function expectedColor(r, c) {
      var left = totalCols - 1 - c;
      var ch = pat[r].charAt(left);
      return ch.charCodeAt(0) - 97;
    }

    function clearGlow() {
      Array.prototype.forEach.call(env.stage.querySelectorAll('.is-glow'), function (el) { el.classList.remove('is-glow'); });
    }

    env.onGlow(function () {
      clearGlow();
      var t = grid.querySelector('.ms-cell.is-target:not(.is-done)');
      if (!t) return;
      var r = Number(t.getAttribute('data-row'));
      var c = Number(t.getAttribute('data-col'));
      var want = expectedColor(r, c);
      var sw = palette.querySelector('.ms-swatch[data-color="' + want + '"]');
      if (sw) sw.classList.add('is-glow');
      t.classList.add('is-glow');
      window.setTimeout(clearGlow, 2800);
    });

    palette.addEventListener('click', function (ev) {
      var sw = ev.target.closest ? ev.target.closest('.ms-swatch') : null;
      if (!sw) return;
      var k = Number(sw.getAttribute('data-color'));
      clearGlow();
      Array.prototype.forEach.call(palette.querySelectorAll('.ms-swatch'), function (el) { el.classList.remove('is-selected'); });
      selected = k;
      sw.classList.add('is-selected');
      EGG.SFX.tap();
      env.setHint('Now tap the empty cells on the right to color them.', 'good');
    });

    grid.addEventListener('click', function (ev) {
      var cell = ev.target.closest ? ev.target.closest('.ms-cell.is-target') : null;
      if (!cell || cell.classList.contains('is-done')) return;
      if (selected === null) { env.miss('First, pick a color above.'); return; }
      var r = Number(cell.getAttribute('data-row'));
      var c = Number(cell.getAttribute('data-col'));
      var want = expectedColor(r, c);
      if (selected === want) {
        clearGlow();
        cell.classList.add('is-done');
        cell.style.background = colors[want].hue;
        cell.style.boxShadow = 'var(--shadow-sm)';
        cell.innerHTML = '';
        filled += 1;
        if (countEl) countEl.textContent = filled + ' / ' + totalTargets;
        EGG.SFX.pop();
        if (filled === totalTargets) {
          env.solve('Mirror symmetry complete! Symmetry Artist!');
        } else {
          env.setHint('Good! Keep filling it like a mirror.', 'good');
        }
      } else {
        cell.classList.add('is-wrong');
        window.setTimeout(function () { cell.classList.remove('is-wrong'); }, 420);
        env.miss('It must be the same color as the left, like a mirror. Look at the left cell at the same height.');
      }
    });
  }

  window.EGG_GAME_CONFIG = {
    id: 'mirror-symmetry-draw', no: '08', world: 'brain', worldLabel: 'Brain World',
    title: 'Mirror Symmetry Draw', subtitle: 'Fill the Mirror Symmetry Grid · Left-Right Symmetry',
    kicker: 'BRAIN WORLD · 08 · SYMMETRY',
    mascot: { img: '../../assets/chars/char-raramong.jpg', name: 'Raramong', line: 'Shall we draw the other side the same, like a mirror?' },
    howTo: [
      'Tap a color in the palette above.',
      'Tap the empty cells on the right half to color them the same as the left, like a mirror.',
      'The purple line in the middle is the mirror. No penalty for wrong tries — paint again.'
    ],
    bandNotes: {
      baby: '4×4 grid (2 left columns) · 2 colors',
      kids: '6×4 grid (3 left columns) · 3 colors',
      junior: '6×5 grid · 3 colors',
      explorer: '6×6 grid · 4 colors'
    },
    learning: [
      'Learn line symmetry: the left and right sides match across the mirror line (axis of symmetry).',
      'Count cell positions (row and column) to understand the left-right correspondence.',
      'Observe colors and shapes and copy the pattern exactly.'
    ],
    sources: [
      { label: 'Original design', text: 'Every symmetry pattern is a grid pattern newly drawn for this prototype. No outside images or questions copied.' }
    ],
    about: 'A line symmetry game where you look at the left half pattern and fill the empty right half the same way, like a mirror. The grid and colors grow with age.',
    badge: { emoji: '🪞', title: 'Symmetry Artist', line: 'You finished the half beautifully, like a mirror!', speech: 'Wow, you completed the mirror symmetry! You earned the Symmetry Artist badge.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGG2AEngine.boot(window.EGG_GAME_CONFIG);
})();
