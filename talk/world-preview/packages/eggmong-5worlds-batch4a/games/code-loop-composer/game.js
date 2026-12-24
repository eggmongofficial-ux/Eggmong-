/* EGGMONG 5 Worlds Batch 4A · 17 Brain World — Code Loop Composer
   Mechanic: build a compact visual move program with a Repeat ×2 / ×3 loop block
   (Start → Loop block → Finish) to guide Eggmong across stepping stones. No penalty. */
(function () {
  'use strict';

  var CMD = {
    U: { arrow: '⬆', name: 'Up', dr: -1, dc: 0 },
    D: { arrow: '⬇', name: 'Down', dr: 1, dc: 0 },
    L: { arrow: '⬅', name: 'Left', dr: 0, dc: -1 },
    R: { arrow: '➡', name: 'Right', dr: 0, dc: 1 }
  };
  var CMD_ORDER = ['U', 'D', 'L', 'R'];

  var SLOTS = {
    baby: { start: 1, loop: 1, finish: 0 },
    kids: { start: 1, loop: 1, finish: 1 },
    junior: { start: 1, loop: 2, finish: 1 },
    explorer: { start: 2, loop: 2, finish: 2 }
  };

  var LEVELS = {
    baby: [
      { rows: 3, cols: 4, at: [2, 0], start: ['R'], loop: ['R'], times: 2, finish: [] },
      { rows: 3, cols: 5, at: [2, 0], start: ['R'], loop: ['R'], times: 3, finish: [] },
      { rows: 3, cols: 4, at: [2, 0], start: ['U'], loop: ['R'], times: 2, finish: [] },
      { rows: 3, cols: 4, at: [1, 0], start: ['D'], loop: ['R'], times: 2, finish: [] },
      { rows: 3, cols: 4, at: [2, 3], start: ['L'], loop: ['L'], times: 2, finish: [] }
    ],
    kids: [
      { rows: 3, cols: 5, at: [2, 0], start: ['R'], loop: ['R'], times: 2, finish: ['R'] },
      { rows: 3, cols: 4, at: [2, 0], start: ['R'], loop: ['U'], times: 2, finish: ['R'] },
      { rows: 3, cols: 4, at: [2, 0], start: ['U'], loop: ['R'], times: 3, finish: ['U'] },
      { rows: 3, cols: 4, at: [0, 0], start: ['R'], loop: ['D'], times: 2, finish: ['R'] },
      { rows: 3, cols: 4, at: [2, 2], start: ['U'], loop: ['L'], times: 2, finish: ['U'] }
    ],
    junior: [
      { rows: 3, cols: 5, at: [2, 0], start: ['R'], loop: ['U', 'R'], times: 2, finish: ['R'] },
      { rows: 4, cols: 4, at: [3, 0], start: ['U'], loop: ['R', 'U'], times: 2, finish: ['R'] },
      { rows: 3, cols: 5, at: [0, 0], start: ['R'], loop: ['D', 'R'], times: 2, finish: ['U'] },
      { rows: 3, cols: 5, at: [0, 0], start: ['D'], loop: ['R', 'R'], times: 2, finish: ['D'] },
      { rows: 4, cols: 6, at: [2, 5], start: ['U'], loop: ['L', 'D'], times: 2, finish: ['L'] }
    ],
    explorer: [
      { rows: 5, cols: 6, at: [1, 0], start: ['R', 'U'], loop: ['R', 'D'], times: 2, finish: ['R', 'U'] },
      { rows: 5, cols: 5, at: [0, 0], start: ['D', 'R'], loop: ['D', 'R'], times: 2, finish: ['D', 'R'] },
      { rows: 5, cols: 5, at: [4, 0], start: ['U', 'U'], loop: ['R', 'D'], times: 2, finish: ['R', 'R'] },
      { rows: 4, cols: 4, at: [3, 0], start: ['R', 'R'], loop: ['U', 'L'], times: 2, finish: ['U', 'R'] },
      { rows: 5, cols: 6, at: [1, 5], start: ['L', 'D'], loop: ['L', 'D'], times: 2, finish: ['L', 'U'] }
    ]
  };

  function trace(level) {
    var path = [level.at.slice()];
    var cur = level.at.slice();
    var prog = level.start.concat();
    for (var t = 0; t < level.times; t++) prog = prog.concat(level.loop);
    prog = prog.concat(level.finish);
    for (var i = 0; i < prog.length; i++) {
      var c = CMD[prog[i]];
      cur = [cur[0] + c.dr, cur[1] + c.dc];
      path.push(cur.slice());
    }
    return path;
  }

  function buildRounds(band) {
    var lv = LEVELS[band] || LEVELS.kids;
    return lv.map(function (L, i) {
      var path = trace(L);
      var stones = {};
      path.forEach(function (p) { stones[p[0] + ',' + p[1]] = true; });
      var goal = path[path.length - 1];
      return {
        qaId: 'clc-' + band + '-0' + (i + 1),
        rows: L.rows, cols: L.cols, at: L.at, stones: stones, goal: goal,
        start: L.start, loop: L.loop, times: L.times, finish: L.finish,
        prompt: 'Build a move program with the Repeat block so Eggmong reaches the flag in one run.',
        speech: 'Build a move program with the repeat block so Eggmong reaches the flag. Add move commands to Start, to Repeat, and to Finish, then tap Run.'
      };
    });
  }

  function render(ctx) {
    var r = ctx.round;
    var cfg = SLOTS[ctx.band] || SLOTS.kids;
    var slots = [];
    ['start', 'loop', 'finish'].forEach(function (sec) {
      for (var i = 0; i < cfg[sec]; i++) slots.push({ sec: sec, i: i, cmd: null });
    });
    var times = 2;
    var egg = r.at.slice();
    var running = false;
    var done = false;

    function slotList(sec) {
      return slots.filter(function (s) { return s.sec === sec; });
    }

    function sectionHtml(sec, title) {
      var list = slotList(sec);
      if (!list.length) return '';
      var extra = sec === 'loop'
        ? '<div class="clc-times" role="group" aria-label="Repeat count">' +
            '<button class="clc-time-btn" type="button" data-times="2" aria-pressed="' + (times === 2) + '">×2</button>' +
            '<button class="clc-time-btn" type="button" data-times="3" aria-pressed="' + (times === 3) + '">×3</button>' +
          '</div>'
        : '';
      var cells = list.map(function (s) {
        var gi = slots.indexOf(s);
        return '<button class="clc-slot' + (s.cmd ? ' is-filled' : '') + '" type="button" data-slot="' + gi + '" aria-label="' +
          (s.cmd ? 'Remove ' + CMD[s.cmd].name : 'Empty ' + title + ' slot') + '">' +
          (s.cmd ? CMD[s.cmd].arrow : '·') + '</button>';
      }).join('');
      return '<div class="clc-sec clc-sec--' + sec + '">' +
        '<p class="clc-sec-title">' + title + '</p>' + extra +
        '<div class="clc-slots">' + cells + '</div></div>';
    }

    function boardHtml() {
      var out = '<div class="clc-board" id="clcBoard" role="group" aria-label="Stepping stones" style="--cols:' + r.cols + '">';
      for (var rr = 0; rr < r.rows; rr++) {
        for (var cc = 0; cc < r.cols; cc++) {
          var k = rr + ',' + cc;
          var stone = !!r.stones[k];
          var isGoal = (rr === r.goal[0] && cc === r.goal[1]);
          var isEgg = (rr === egg[0] && cc === egg[1]);
          out += '<div class="clc-cell' + (stone ? ' is-stone' : ' is-water') + '" data-water="' + k + '">' +
            (isGoal ? '<span class="clc-goal" aria-label="Flag stone"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="3" width="2.6" height="18" rx="1.3" fill="#8A6A4A"/><path d="M8.6 4h10l-3.2 4 3.2 4h-10z" fill="#FF8A80"/></svg></span>' : '') +
            (isEgg ? '<img class="clc-egg" src="../../assets/chars/char-eggmong.jpg" alt="Eggmong">' : '') +
            '</div>';
        }
      }
      out += '</div>';
      return out;
    }

    function programText() {
      var s = slotList('start').map(function (x) { return x.cmd || '?'; }).join(' ');
      var l = slotList('loop').map(function (x) { return x.cmd || '?'; }).join(' ');
      var f = slotList('finish').map(function (x) { return x.cmd || '?'; }).join(' ');
      var t = 'Start [' + (s || '·') + ']  Loop ×' + times + ' [' + (l || '·') + ']';
      if (f) t += '  Finish [' + f + ']';
      return t;
    }

    function paintBoard() {
      var b = document.getElementById('clcBoard');
      if (b) b.outerHTML = boardHtml();
    }
    function paintProgram() {
      var w = document.getElementById('clcProg');
      if (w) w.innerHTML = sectionHtml('start', 'Start') + sectionHtml('loop', 'Repeat') + sectionHtml('finish', 'Finish');
      var pv = document.getElementById('clcPreview');
      if (pv) pv.textContent = programText();
      wireSlots();
    }
    function wireSlots() {
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-slot]'), function (b) {
        b.addEventListener('click', function () {
          if (running || ctx.isDone()) return;
          var gi = Number(b.getAttribute('data-slot'));
          if (slots[gi].cmd) { slots[gi].cmd = null; ctx.sfx('tap'); paintProgram(); }
        });
      });
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-times]'), function (b) {
        b.addEventListener('click', function () {
          if (running || ctx.isDone()) return;
          times = Number(b.getAttribute('data-times'));
          ctx.sfx('tap');
          paintProgram();
        });
      });
    }

    function addCmd(c) {
      if (running || ctx.isDone()) return;
      for (var i = 0; i < slots.length; i++) {
        if (!slots[i].cmd) { slots[i].cmd = c; break; }
      }
      ctx.sfx('step');
      paintProgram();
    }

    function setStatus(msg, kind) {
      var el = document.getElementById('clcStatus');
      if (el) { el.textContent = msg; el.dataset.kind = kind || 'info'; }
    }

    function run() {
      if (running || ctx.isDone()) return;
      var startList = slotList('start').map(function (s) { return s.cmd; });
      var loopList = slotList('loop').map(function (s) { return s.cmd; });
      var finishList = slotList('finish').map(function (s) { return s.cmd; });
      var missing = false;
      slots.forEach(function (s) { if (!s.cmd) missing = true; });
      if (missing) {
        ctx.oops('Some program slots are empty. Add a move to every slot (tap a slot to clear it).');
        return;
      }
      var prog = [];
      startList.forEach(function (c) { prog.push(c); });
      for (var t = 0; t < times; t++) loopList.forEach(function (c) { prog.push(c); });
      finishList.forEach(function (c) { prog.push(c); });
      running = true;
      egg = r.at.slice();
      paintBoard();
      setStatus('Running: ' + prog.length + ' moves…', 'run');
      var i = 0;
      function step() {
        if (ctx.isDone()) { running = false; return; }
        if (i >= prog.length) { finishRun(); return; }
        var c = CMD[prog[i]];
        var nr = egg[0] + c.dr, nc = egg[1] + c.dc;
        var k = nr + ',' + nc;
        if (nr < 0 || nr >= r.rows || nc < 0 || nc >= r.cols || !r.stones[k]) {
          running = false;
          ctx.sfx('oops');
          paintBoard();
          setStatus('Splash! Eggmong stepped into the water. Check the moves and try again.', 'try');
          ctx.note('Splash! Eggmong stepped into the water. Check the moves and try again.');
          return;
        }
        egg = [nr, nc];
        i += 1;
        ctx.sfx('step');
        paintBoard();
        ctx.later(step, 360);
      }
      ctx.later(step, 360);
    }

    function finishRun() {
      running = false;
      paintBoard();
      if (egg[0] === r.goal[0] && egg[1] === r.goal[1]) {
        done = true;
        setStatus('Eggmong reached the flag! 🏁', 'ok');
        ctx.complete({ praise: 'Loop complete! Eggmong crossed the stones. 🏁', delay: 900 });
      } else {
        ctx.oops('Eggmong stopped on another stone. Change the moves or the Repeat count, then tap Run again.');
      }
    }

    ctx.stage.innerHTML =
      '<div class="clc-wrap">' +
        boardHtml() +
        '<div class="clc-prog" id="clcProg">' + sectionHtml('start', 'Start') + sectionHtml('loop', 'Repeat') + sectionHtml('finish', 'Finish') + '</div>' +
        '<p class="clc-preview" id="clcPreview">' + ctx.esc(programText()) + '</p>' +
        '<div class="clc-cmds" role="group" aria-label="Move commands">' +
          CMD_ORDER.map(function (c) {
            return '<button class="clc-cmd" type="button" data-cmd="' + c + '" aria-label="' + CMD[c].name + '">' + CMD[c].arrow + '<span>' + CMD[c].name + '</span></button>';
          }).join('') +
        '</div>' +
        '<div class="clc-actions">' +
          '<button class="ctrl-btn ctrl-btn--primary" type="button" id="clcRunBtn">▶ Run</button>' +
          '<button class="ctrl-btn" type="button" id="clcClearBtn">↺ Clear</button>' +
        '</div>' +
        '<p class="clc-status" id="clcStatus" role="status">Add move commands, then tap Run. The Repeat block runs its moves again and again!</p>' +
      '</div>';

    Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-cmd]'), function (b) {
      b.addEventListener('click', function () { addCmd(b.getAttribute('data-cmd')); });
    });
    document.getElementById('clcRunBtn').addEventListener('click', function () { ctx.sfx('tap'); run(); });
    document.getElementById('clcClearBtn').addEventListener('click', function () {
      if (running || ctx.isDone()) return;
      slots.forEach(function (s) { s.cmd = null; });
      egg = r.at.slice();
      paintBoard();
      paintProgram();
      setStatus('Program cleared. Build it again!', 'info');
      ctx.sfx('tap');
    });
    wireSlots();

    window.W54A_QA = {
      solution: function () {
        return {
          startAt: r.at, goal: r.goal, egg: egg.slice(), rows: r.rows, cols: r.cols,
          slots: { start: slotList('start').map(function (s) { return s.cmd; }), loop: slotList('loop').map(function (s) { return s.cmd; }), finish: slotList('finish').map(function (s) { return s.cmd; }) },
          times: times, running: running, done: done,
          answer: { start: r.start, loop: r.loop, times: r.times, finish: r.finish },
          emptySlot: slots.filter(function (s) { return !s.cmd; }).length
        };
      }
    };
  }

  window.EGG_4A_CONFIG = {
    id: 'code-loop-composer', no: '17', world: 'brain',
    title: 'Code Loop Composer',
    kicker: 'BRAIN WORLD · 17 · LOOP CODING',
    sub: 'Build a short visual move program with a Repeat ×2 / ×3 block to guide Eggmong across the stepping stones.',
    mascot: 'char-tamong.jpg', mascotName: 'Tamong',
    mascotLine: 'A loop repeats the same moves! Put a pattern in the Repeat block and save steps.',
    howTo: [
      'Tap a move button (Up, Down, Left, Right). It fills the next empty slot: Start, then Repeat, then Finish.',
      'Choose ×2 or ×3 for the Repeat block so the same moves happen again and again.',
      'Tap ▶ Run and watch Eggmong hop across the stones. If it goes wrong, tap a slot to clear it and try again — no penalty.'
    ],
    bandNotes: {
      baby: 'Start 1 · Repeat 1 · Finish 0',
      kids: 'Start 1 · Repeat 1 · Finish 1',
      junior: 'Start 1 · Repeat 2 · Finish 1',
      explorer: 'Start 2 · Repeat 2 · Finish 2'
    },
    factNote: 'A loop is a coding idea: the computer repeats the same instructions a set number of times.',
    badge: 'Loop Coder',
    completeFact: function () { return 'You used a loop! Repeating the same moves twice or three times makes a program shorter.'; },
    rounds: buildRounds,
    render: render
  };

  window.W54AGame.boot(window.EGG_4A_CONFIG);
})();
