/* EGGMONG 5 Worlds Batch 2A · 06 Brain World — Logic Grid Deduce
   Mechanic: read the clues, pick an item token, tap the matching grid cell
   (each character gets exactly one item, each item is used once). */
(function () {
  'use strict';
  var EGG = window.EGG5W2A;
  var esc = EGG.esc;

  var CHARS = {
    bemong: { ko: 'Bemong', img: '../../assets/chars/char-bemong.jpg' },
    tamong: { ko: 'Tamong', img: '../../assets/chars/char-tamong.jpg' },
    jumong: { ko: 'Qumong', img: '../../assets/chars/char-qumong.jpg' },
    shumong: { ko: 'Shumong', img: '../../assets/chars/char-shumong.jpg' }
  };

  var THEMES = [
    { id: 'hat', noun: 'Hat', items: [
      { ko: 'Red hat', hue: '#FF8A80' }, { ko: 'Blue hat', hue: '#64B5F6' },
      { ko: 'Yellow hat', hue: '#FFD54F' }, { ko: 'Green hat', hue: '#75DCC1' } ] },
    { id: 'cup', noun: 'Cup', items: [
      { ko: 'Pink cup', hue: '#FF91B5' }, { ko: 'Sky blue cup', hue: '#64B5F6' },
      { ko: 'Light green cup', hue: '#A5D66F' }, { ko: 'Purple cup', hue: '#B6A0F5' } ] },
    { id: 'umbrella', noun: 'Umbrella', items: [
      { ko: 'Yellow umbrella', hue: '#FFD54F' }, { ko: 'Orange umbrella', hue: '#FFB477' },
      { ko: 'Purple umbrella', hue: '#B6A0F5' }, { ko: 'Blue umbrella', hue: '#64B5F6' } ] },
    { id: 'balloon', noun: 'Balloon', items: [
      { ko: 'Red balloon', hue: '#FF8A80' }, { ko: 'Pink balloon', hue: '#FF91B5' },
      { ko: 'Yellow balloon', hue: '#FFD54F' }, { ko: 'Green balloon', hue: '#75DCC1' } ] }
  ];

  var BAND = {
    baby: { n: 2, chars: ['bemong', 'tamong'], themes: ['hat', 'cup', 'umbrella'], perms: [[0, 1], [1, 0]] },
    kids: { n: 3, chars: ['bemong', 'tamong', 'jumong'], themes: ['hat', 'cup', 'umbrella'], perms: [[0, 1, 2], [1, 2, 0]] },
    junior: { n: 3, chars: ['bemong', 'tamong', 'jumong'], themes: ['hat', 'cup', 'umbrella'], perms: [[2, 0, 1], [0, 2, 1]] },
    explorer: { n: 4, chars: ['bemong', 'tamong', 'jumong', 'shumong'], themes: ['hat', 'cup', 'umbrella'], perms: [[0, 1, 2, 3], [1, 2, 3, 0], [2, 0, 3, 1], [3, 2, 1, 0]] }
  };

  function josa(word, withBatchim, without) {
    var ch = word.charCodeAt(word.length - 1);
    return ((ch - 0xAC00) % 28 !== 0) ? withBatchim : without;
  }

  function buildClues(band, cfg, theme, names, P) {
    var it = theme.items;
    function obj(i) { return it[i].ko; }
    function has(name, i) { return name + ' has the ' + obj(i) + '.'; }
    function notHas(name, i) { return name + ' does not have the ' + obj(i) + '.'; }
    if (band === 'baby') {
      return [has(names[0], P[0]), has(names[1], P[1])];
    }
    if (band === 'kids') {
      return [
        has(names[0], P[0]),
        has(names[2], P[2]),
        notHas(names[1], P[0])
      ];
    }
    if (band === 'junior') {
      return [
        has(names[0], P[0]),
        notHas(names[1], P[2]),
        notHas(names[2], P[1])
      ];
    }
    // explorer
    return [
      has(names[0], P[0]),
      has(names[3], P[3]),
      notHas(names[1], P[2]),
      notHas(names[2], P[1])
    ];
  }

  function buildTasks(band) {
    var cfg = BAND[band] || BAND.kids;
    var n = cfg.n;
    var list = [];
    var idx = 0;
    for (var t = 0; t < cfg.themes.length; t++) {
      var theme = THEMES.filter(function (x) { return x.id === cfg.themes[t]; })[0];
      for (var p = 0; p < cfg.perms.length && idx < 6; p++) {
        var P = cfg.perms[p].slice();
        var names = cfg.chars.map(function (c) { return CHARS[c].ko; });
        var cols = theme.items.slice(0, n).map(function (x) { return { ko: x.ko, hue: x.hue }; });
        list.push({
          id: 'logic-' + band + '-' + idx,
          n: n,
          chars: cfg.chars.slice(),
          theme: theme.id,
          noun: theme.noun,
          cols: cols,
          solution: P.slice(),
          clues: buildClues(band, cfg, theme, names, P),
          instruction: 'Read the clues and place one item in the right cell!',
          hint: names[0] + ' first: place the "' + (cfg.chars.length ? theme.items[P[0]].ko : '') + '" clue in its cell first.',
          speak: 'Read the clues and place one item in the right cell.'
        });
        idx += 1;
      }
    }
    return list;
  }

  function renderTask(task, env) {
    var n = task.n;
    var chars = task.chars;
    var cols = task.cols;
    var solution = task.solution;
    var fills = {};        // row -> col
    var usedCols = {};     // col -> true
    var selectedCol = null;
    var placed = 0;

    var cluesHtml = task.clues.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('');

    var head = '<div class="lg-rowhead" aria-hidden="true"></div>';
    for (var c = 0; c < n; c++) {
      head += '<div class="lg-colhead"><span class="lg-dot" style="background:' + cols[c].hue + '"></span><span>' + esc(cols[c].ko) + '</span></div>';
    }
    var cellsHtml = head;
    for (var r = 0; r < n; r++) {
      var ch = CHARS[chars[r]];
      cellsHtml += '<div class="lg-rowhead"><img src="' + ch.img + '" alt="" width="30" height="30"><span>' + esc(ch.ko) + '</span></div>';
      for (var cc = 0; cc < n; cc++) {
        cellsHtml += '<button class="lg-cell" type="button" data-row="' + r + '" data-col="' + cc + '" aria-label="' + esc(ch.ko) + ' cell"></button>';
      }
    }

    var tokensHtml = '';
    EGG.shuffle(cols.map(function (_, i) { return i; })).forEach(function (ci) {
      tokensHtml += '<button class="lg-token" type="button" data-col="' + ci + '"><span class="lg-dot" style="background:' + cols[ci].hue + '"></span><span>' + esc(cols[ci].ko) + '</span></button>';
    });

    env.stage.innerHTML =
      '<div class="lg-wrap">' +
        '<ul class="lg-clues" aria-label="Clues">' + cluesHtml + '</ul>' +
        '<div class="lg-grid" id="lgGrid" style="grid-template-columns: var(--lg-head) repeat(' + n + ', minmax(46px, 1fr)); max-width:' + (n === 2 ? '320px' : (n === 3 ? '380px' : '440px')) + '">' + cellsHtml + '</div>' +
        '<div class="lg-tokens" id="lgTokens">' + tokensHtml + '</div>' +
        '<p class="lg-note">One item per row, and each item is used only once.</p>' +
      '</div>';

    var grid = document.getElementById('lgGrid');
    var tray = document.getElementById('lgTokens');

    function clearGlow() {
      Array.prototype.forEach.call(env.stage.querySelectorAll('.is-glow'), function (el) { el.classList.remove('is-glow'); });
      Array.prototype.forEach.call(env.stage.querySelectorAll('.is-hintcell'), function (el) { el.classList.remove('is-hintcell'); });
    }

    env.onGlow(function () {
      clearGlow();
      var rr = -1;
      for (var i = 0; i < n; i++) if (fills[i] === undefined) { rr = i; break; }
      if (rr === -1) return;
      var need = solution[rr];
      var tok = tray.querySelector('.lg-token[data-col="' + need + '"]');
      var cell = grid.querySelector('.lg-cell[data-row="' + rr + '"][data-col="' + need + '"]');
      if (tok) tok.classList.add('is-glow');
      if (cell) { cell.classList.add('is-glow'); cell.classList.add('is-hintcell'); }
      window.setTimeout(clearGlow, 2800);
    });

    tray.addEventListener('click', function (ev) {
      var tok = ev.target.closest ? ev.target.closest('.lg-token') : null;
      if (!tok || tok.classList.contains('is-used')) return;
      clearGlow();
      var ci = Number(tok.getAttribute('data-col'));
      if (selectedCol === ci) { selectedCol = null; tok.classList.remove('is-selected'); return; }
      Array.prototype.forEach.call(tray.querySelectorAll('.lg-token'), function (el) { el.classList.remove('is-selected'); });
      selectedCol = ci;
      tok.classList.add('is-selected');
      EGG.SFX.tap();
      env.setHint('Now tap the cell for this item.', 'good');
    });

    grid.addEventListener('click', function (ev) {
      var cell = ev.target.closest ? ev.target.closest('.lg-cell') : null;
      if (!cell) return;
      var r = Number(cell.getAttribute('data-row'));
      var ci = Number(cell.getAttribute('data-col'));
      if (fills[r] !== undefined) return;
      if (selectedCol === null) { env.miss('First, pick an item below.'); return; }
      if (usedCols[selectedCol]) { return; }
      if (solution[r] === selectedCol && ci === selectedCol) {
        clearGlow();
        fills[r] = ci;
        usedCols[ci] = true;
        cell.classList.add('is-filled');
        cell.style.background = cols[ci].hue;
        cell.innerHTML = '<span class="lg-dot-lg" style="background:' + cols[ci].hue + '"></span>';
        cell.setAttribute('data-filled', '1');
        var tok = tray.querySelector('.lg-token[data-col="' + ci + '"]');
        if (tok) { tok.classList.remove('is-selected'); tok.classList.add('is-used'); }
        selectedCol = null;
        placed += 1;
        EGG.SFX.pop();
        if (placed === n) {
          env.solve('You solved all the clues! Logic Detective!');
        } else {
          env.setHint('Good! Find the next clue and place it.', 'good');
        }
      } else {
        cell.classList.add('is-shake');
        window.setTimeout(function () { cell.classList.remove('is-shake'); }, 420);
        env.miss('Not this cell. Read the clue again and think.');
      }
    });
  }

  window.EGG_GAME_CONFIG = {
    id: 'logic-grid-deduce', no: '06', world: 'brain', worldLabel: 'Brain World',
    title: 'Logic Grid Deduce', subtitle: 'Deduce Places from Clues · Logic Grid Reasoning',
    kicker: 'BRAIN WORLD · 06 · LOGIC',
    mascot: { img: '../../assets/chars/char-jjamong.jpg', name: 'Jjamong', line: 'Read the clues one by one and you can tell who has what!' },
    howTo: [
      'Read the clue (🔎) and tap the right item below to pick it.',
      'Tap the cell in the grid where that item goes. One per row, and each item only once!',
      'No penalty for wrong tries. After two misses, look for the glowing cell.'
    ],
    bandNotes: {
      baby: '2×2 · 2 clues (direct)',
      kids: '3×3 · 3 clues (direct + "does not have")',
      junior: '3×3 · 3 clues (deduce from "does not have")',
      explorer: '4×4 · 4 clues (two rows deduced from "does not have")'
    },
    learning: [
      'Practice logic reasoning: read several clues together and cross out options one by one to find the answer.',
      'Understand the rule "one per row, each item only once".',
      'Use negative clues ("does not have ...") to narrow the possibilities.'
    ],
    sources: [
      { label: 'Original design', text: 'All characters, colors and clues in this game are a logic puzzle newly made for this prototype. No outside questions or images copied. Each answer is uniquely determined by the clues.' }
    ],
    about: 'A logic reasoning game where you read clues and place one item per character in the grid to find out who has what. As the age band goes up, more has to be worked out from "does not have" clues.',
    badge: { emoji: '🕵️', title: 'Logic Detective', line: 'You solved all the clues and found the hidden matches! Next, try harder clues.', speech: 'Wow, you solved the whole logic puzzle! You earned the Logic Detective badge.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGG2AEngine.boot(window.EGG_GAME_CONFIG);
})();
