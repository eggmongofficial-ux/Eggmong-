/* ============================================================
   07 · Debug the Bug Bot — Future Lab
   Real mechanic: a ready-made robot program has 1-2 wrong command blocks.
   Tap the wrong block, choose a new command, then press Run and watch the robot.
   Fix it so the robot reaches the star. No timer, no penalty.
   ============================================================ */
(function () {
  'use strict';

  var CMDS = {
    F: { name: 'Forward', arrow: '↑' },
    L: { name: 'Turn left', arrow: '↺' },
    R: { name: 'Turn right', arrow: '↻' }
  };
  var DR = [0, 1, 0, -1], DC = [1, 0, -1, 0];

  var SPEC = {
    baby: { n: 3, moves: 3, bugs: 1, rocks: 0 },
    kids: { n: 4, moves: 4, bugs: 1, rocks: 1 },
    junior: { n: 4, moves: 5, bugs: 2, rocks: 1 },
    explorer: { n: 5, moves: 6, bugs: 2, rocks: 2 }
  };

  function rng(seed) {
    var s = (seed >>> 0) || 1;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }

  function simulate(program, start, startDir, n, rocks, star) {
    var r = start.r, c = start.c, d = startDir;
    var steps = [{ r: r, c: c, d: d, idx: -1 }];
    var bump = null;
    for (var i = 0; i < program.length; i++) {
      var cmd = program[i];
      if (cmd === 'L') d = (d + 3) % 4;
      else if (cmd === 'R') d = (d + 1) % 4;
      else if (cmd === 'F') {
        var nr = r + DR[d], nc = c + DC[d];
        if (nr < 0 || nc < 0 || nr >= n || nc >= n || rocks.indexOf(nr + ',' + nc) !== -1) { bump = i; break; }
        r = nr; c = nc;
      }
      steps.push({ r: r, c: c, d: d, idx: i });
    }
    return { steps: steps, bump: bump, end: { r: r, c: c }, success: bump === null && r === star.r && c === star.c };
  }

  function makeRound(band, i) {
    var spec = SPEC[band];
    var n = spec.n;
    var rnd = rng(5000 + band.length * 131 + (band.charCodeAt(0) || 0) * 17 + i * 389 + 3);
    var start = { r: n - 1, c: 0 };
    var dir = 0;
    var program = [];
    var r = start.r, c = start.c, d = dir;
    var visited = {}; visited[r + ',' + c] = true;
    var moves = 0, guard = 0;
    while (moves < spec.moves && guard < 80) {
      guard++;
      var choices = [];
      var fr = r + DR[d], fc = c + DC[d];
      if (fr >= 0 && fc >= 0 && fr < n && fc < n && !visited[fr + ',' + fc]) choices.push('F');
      for (var t = -1; t <= 1; t += 2) {
        var nd = (d + (t === -1 ? 3 : 1)) % 4;
        var tr = r + DR[nd], tc = c + DC[nd];
        if (tr >= 0 && tc >= 0 && tr < n && tc < n && !visited[tr + ',' + tc]) choices.push(t === -1 ? 'L' : 'R');
      }
      if (!choices.length) break;
      // prefer variety: turns are fine, straight is shorter
      var pick = choices[Math.floor(rnd() * choices.length)];
      if (pick === 'F') {
        r = fr; c = fc; program.push('F'); visited[r + ',' + c] = true; moves++;
      } else {
        d = (d + (pick === 'L' ? 3 : 1)) % 4;
        program.push(pick);
        var nf = r + DR[d], nc = c + DC[d];
        if (nf >= 0 && nc >= 0 && nf < n && nc < n && !visited[nf + ',' + nc]) {
          r = nf; c = nc; program.push('F'); visited[r + ',' + c] = true; moves++;
        }
      }
      if (moves > 12) break;
    }
    var star = { r: r, c: c };
    // trim trailing turns
    while (program.length && program[program.length - 1] !== 'F') program.pop();
    if (moves < 2) { program = ['F', 'F', 'F']; star = { r: start.r, c: start.c + 3 }; if (n < 4) { program = ['F', 'F']; star = { r: start.r, c: start.c + 2 }; } }

    // rocks on empty, non-path cells
    var pathSet = {};
    simulate(program, start, dir, n, [], star).steps.forEach(function (s) { pathSet[s.r + ',' + s.c] = true; });
    var free = [];
    for (var rr = 0; rr < n; rr++) for (var cc = 0; cc < n; cc++) if (!pathSet[rr + ',' + cc] && !(rr === star.r && cc === star.c)) free.push({ r: rr, c: cc });
    for (var f = free.length - 1; f > 0; f--) { var j = Math.floor(rnd() * (f + 1)); var tmp = free[f]; free[f] = free[j]; free[j] = tmp; }
    var rocks = [];
    for (var k = 0; k < spec.rocks && k < free.length; k++) rocks.push(free[k].r + ',' + free[k].c);

    var fixed = simulate(program, start, dir, n, rocks, star);
    if (!fixed.success) { rocks = []; }

    // pick wrong blocks among F commands (fall back to any command)
    var bugPool = [];
    program.forEach(function (cmd, idx) { if (cmd === 'F') bugPool.push(idx); });
    if (bugPool.length < spec.bugs) { bugPool = program.map(function (_, idx) { return idx; }); }
    for (var sh = bugPool.length - 1; sh > 0; sh--) { var jj = Math.floor(rnd() * (sh + 1)); var tt = bugPool[sh]; bugPool[sh] = bugPool[jj]; bugPool[jj] = tt; }
    var bugIdx = [];
    var buggy = program.slice();
    for (var b = 0; b < bugPool.length && bugIdx.length < spec.bugs; b++) {
      var idx = bugPool[b];
      var opts = ['F', 'L', 'R'].filter(function (x) { return x !== program[idx]; });
      shuffle(opts, rnd);
      for (var o = 0; o < opts.length; o++) {
        var trial = buggy.slice();
        trial[idx] = opts[o];
        var sim = simulate(trial, start, dir, n, rocks, star);
        if (!sim.success) { buggy = trial; bugIdx.push(idx); break; }
      }
    }
    if (!bugIdx.length) { buggy = program.slice(); buggy[0] = buggy[0] === 'F' ? 'R' : 'F'; bugIdx.push(0); }
    bugIdx.sort(function (a, b2) { return a - b2; });
    var fixes = bugIdx.map(function (bi2) { return { i: bi2, cmd: program[bi2] }; });
    var buggySim = simulate(buggy, start, dir, n, rocks, star);

    function listCmds(p) { return p.map(function (cmd) { return CMDS[cmd].name.toLowerCase(); }).join(', '); }
    return {
      qaId: 'dbb-' + band + '-0' + (i + 1),
      n: n, start: start, dir: dir, star: star, rocks: rocks,
      buggy: buggy, fixedProgram: program.slice(), bugIdx: bugIdx, fixes: fixes,
      prompt: 'Bug alert! The robot stops at the wrong place. Fix ' + spec.bugs + ' block' + (spec.bugs > 1 ? 's' : '') + ' so it reaches the star!',
      hint: 'Tap block #' + (bugIdx[0] + 1) + ' and change it — the robot goes wrong right after that block. Original program: ' + listCmds(buggy) + '.'
    };
  }

  function shuffle(a, rnd) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  var ROUNDS = {};
  Object.keys(SPEC).forEach(function (band) {
    ROUNDS[band] = [];
    for (var i = 0; i < 5; i++) ROUNDS[band].push(makeRound(band, i));
  });

  /* ---------- SVG art ---------- */
  function cmdArrow(cmd, cls) {
    if (cmd === 'F') return '<svg viewBox="0 0 24 24" class="' + cls + '" aria-hidden="true"><path d="M12 3l6 8h-4v10h-4V11H6z" fill="currentColor"/></svg>';
    if (cmd === 'L') return '<svg viewBox="0 0 24 24" class="' + cls + '" aria-hidden="true"><path d="M11 5V2L5 7l6 5V9a5 5 0 1 1 5 5v4a9 9 0 1 0-5-13z" fill="currentColor"/></svg>';
    return '<svg viewBox="0 0 24 24" class="' + cls + '" aria-hidden="true"><path d="M13 5V2l6 5-6 5V9a5 5 0 1 0-5 5v4a9 9 0 1 1 5-13z" fill="currentColor"/></svg>';
  }
  function robotSvg(dir) {
    var rot = [90, 180, 270, 0][dir] || 0;
    return '<svg viewBox="0 0 64 64" class="dbb-robot-svg" aria-hidden="true"><g transform="rotate(' + rot + ' 32 32)">' +
      '<rect x="30" y="6" width="4" height="10" rx="2" fill="#9FB3C8"/><circle cx="32" cy="6" r="4" fill="#FFD54F"/>' +
      '<rect x="14" y="18" width="36" height="34" rx="12" fill="#8FD3F4"/>' +
      '<circle cx="25" cy="32" r="5" fill="#FFFFFF"/><circle cx="39" cy="32" r="5" fill="#FFFFFF"/>' +
      '<circle cx="26" cy="32" r="2.2" fill="#34445C"/><circle cx="40" cy="32" r="2.2" fill="#34445C"/>' +
      '<rect x="24" y="42" width="16" height="4" rx="2" fill="#34445C" opacity=".45"/></g></svg>';
  }
  function starSvg() {
    return '<svg viewBox="0 0 64 64" class="dbb-star-svg" aria-hidden="true"><path d="M32 6l7.8 16.2 17.8 2.4-13 12.4 3.2 17.6L32 46.2 16.2 54.6 19.4 37 6.4 24.6l17.8-2.4z" fill="#FFD54F" stroke="#FFB300" stroke-width="3" stroke-linejoin="round"/></svg>';
  }
  function rockSvg() {
    return '<svg viewBox="0 0 64 64" class="dbb-rock-svg" aria-hidden="true"><path d="M10 50l10-22 14 8 8-14 12 28z" fill="#B8C4D2"/></svg>';
  }

  window.W5BGame.boot({
    id: 'debug-the-bug-bot', no: '07', world: 'future', title: 'Debug the Bug Bot',
    mascot: 'char-rocco.jpg', mascotName: 'Rocco',
    kicker: 'FUTURE LAB · DEBUGGING · FIX THE PROGRAM',
    sub: 'A ready-made robot program has a bug. Find the wrong command block, fix it and send the robot to the star.',
    mascotLine: '“Real coders debug! Read the program, press Run, see where the robot goes wrong — then fix just the wrong block.”',
    bandNotes: {
      baby: '3×3 · 1 bug fixed · short program',
      kids: '4×4 · 1 bug fixed · 1 rock',
      junior: '4×4 · 2 bugs fixed · longer program',
      explorer: '5×5 · 2 bugs fixed · 2 rocks'
    },
    howTo: [
      'Press ▶ Run to watch the current program. The robot bumps or stops in the wrong place.',
      'Tap the block you think is wrong. It glows — then choose Forward, Turn left or Turn right.',
      'Press ▶ Run again. When the robot lands on the star, the bug is fixed!',
      'Use ↺ Reset to put the original buggy program back. Nothing is lost — try as often as you like.'
    ],
    factNote: 'Coding fact: a program runs one block at a time, in order. One wrong block can send the robot the wrong way.',
    badge: 'Bug Buster',
    completeFact: function () { return 'Debugging is a superpower: run the program, find where it goes wrong, fix one block, and test again!'; },
    rounds: function (band) { return ROUNDS[band]; },
    render: function (ctx) {
      var round = ctx.round;
      var n = round.n;
      var program = round.buggy.slice();
      var selected = -1;
      var running = false;
      var solved = false;
      var robot = { r: round.start.r, c: round.start.c, d: round.dir };

      ctx.stage.innerHTML =
        '<div class="dbb-wrap">' +
          '<div class="dbb-grid card-flat" id="dbbGrid" style="--cols:' + n + '" aria-label="Robot grid ' + n + ' by ' + n + '"></div>' +
          '<div class="dbb-panel">' +
            '<p class="dbb-label">Robot program — tap a wrong block, then pick a new command</p>' +
            '<div class="dbb-program" id="dbbProgram" role="group" aria-label="Program blocks"></div>' +
            '<div class="dbb-palette" id="dbbPalette" role="group" aria-label="Change the selected block to"></div>' +
            '<div class="dbb-actions">' +
              '<button class="ctrl-btn ctrl-btn--primary" type="button" id="runBtn">▶ Run</button>' +
              '<button class="ctrl-btn" type="button" id="resetBtn">↺ Reset</button>' +
            '</div>' +
          '</div>' +
          '<p class="dbb-status" id="dbbStatus" role="status"></p>' +
        '</div>';

      var gridEl = document.getElementById('dbbGrid');
      var progEl = document.getElementById('dbbProgram');
      var palEl = document.getElementById('dbbPalette');
      var statusEl = document.getElementById('dbbStatus');

      function renderGrid() {
        var html = '';
        for (var r = 0; r < n; r++) {
          for (var c = 0; c < n; c++) {
            var isRobot = robot.r === r && robot.c === c;
            var isStar = round.star.r === r && round.star.c === c;
            var isRock = round.rocks.indexOf(r + ',' + c) !== -1;
            html += '<div class="dbb-cell' + (isRobot ? ' has-robot' : '') + (isStar ? ' has-star' : '') + (isRock ? ' has-rock' : '') + '" role="img" aria-label="' + (isRobot ? 'Robot, ' : '') + (isStar ? 'Star target, ' : '') + (isRock ? 'Rock, ' : '') + 'row ' + (r + 1) + ' column ' + (c + 1) + '">' +
              (isStar ? '<span class="dbb-art">' + starSvg() + '</span>' : '') +
              (isRock ? '<span class="dbb-art">' + rockSvg() + '</span>' : '') +
              (isRobot ? '<span class="dbb-art anim-pop">' + robotSvg(robot.d) + '</span>' : '') +
            '</div>';
          }
        }
        gridEl.innerHTML = html;
      }

      function renderProgram() {
        var html = '';
        program.forEach(function (cmd, i) {
          html += '<button class="dbb-block dbb-cmd-' + cmd + (selected === i ? ' is-sel' : '') + '" type="button" data-block="' + i + '" data-cmd="' + cmd + '" aria-pressed="' + (selected === i ? 'true' : 'false') + '" aria-label="Block ' + (i + 1) + ': ' + CMDS[cmd].name + '">' +
            '<span class="dbb-block-no">' + (i + 1) + '</span><span class="dbb-block-arrow" aria-hidden="true">' + cmdArrow(cmd, 'dbb-arrow-svg') + '</span></button>';
        });
        progEl.innerHTML = html;
        Array.prototype.forEach.call(progEl.querySelectorAll('.dbb-block'), function (b) {
          b.addEventListener('click', function () {
            if (running || solved) return;
            selected = parseInt(b.getAttribute('data-block'), 10);
            ctx.sfx('tap');
            renderProgram(); renderPalette();
            statusEl.textContent = 'Block ' + (selected + 1) + ' selected. Pick its new command below.';
          });
        });
      }

      function renderPalette() {
        var html = '';
        ['F', 'L', 'R'].forEach(function (cmd) {
          html += '<button class="dbb-set dbb-cmd-' + cmd + '" type="button" data-set="' + cmd + '"' + (selected < 0 ? ' aria-disabled="true"' : '') + '>' +
            '<span class="dbb-set-arrow" aria-hidden="true">' + cmdArrow(cmd, 'dbb-arrow-svg') + '</span><span>' + CMDS[cmd].name + '</span></button>';
        });
        palEl.innerHTML = html;
        Array.prototype.forEach.call(palEl.querySelectorAll('.dbb-set'), function (b) {
          b.addEventListener('click', function () {
            if (running || solved) return;
            if (selected < 0) { ctx.note('First tap a block in the robot program.'); return; }
            var cmd = b.getAttribute('data-set');
            if (program[selected] === cmd) { ctx.note('Block ' + (selected + 1) + ' is already ' + CMDS[cmd].name + '. Pick a different command to change it.'); return; }
            program[selected] = cmd;
            ctx.sfx('pop');
            statusEl.textContent = 'Changed block ' + (selected + 1) + ' to ' + CMDS[cmd].name + '. Press Run to test!';
            selected = -1;
            renderProgram(); renderPalette(); renderGrid();
          });
        });
      }

      function doRun() {
        if (running || solved) return;
        var sim = simulate(program, round.start, round.dir, n, round.rocks, round.star);
        running = true; ctx.lock();
        robot = { r: round.start.r, c: round.start.c, d: round.dir };
        renderGrid();
        statusEl.textContent = 'Running the program…';
        var step = 0;
        function next() {
          if (step >= sim.steps.length) {
            running = false; ctx.unlock();
            if (sim.success) {
              solved = true;
              statusEl.textContent = '⭐ Star reached! Bug fixed!';
              ctx.stage.classList.add('is-done');
              ctx.sfx('correct');
              ctx.complete({ praise: 'Bug fixed! The robot reached the star! ⭐', delay: 900 });
            } else if (sim.bump !== null) {
              statusEl.textContent = 'The robot bumped at block ' + (sim.bump + 1) + '. Tap a block and try a different command.';
              ctx.oops('Bump! The robot hit something at block ' + (sim.bump + 1) + '. Change a block and press Run again.');
            } else {
              statusEl.textContent = 'The robot stopped at the wrong square. Change a block and press Run again.';
              ctx.oops('Not the star yet! The robot stopped at the wrong square. Which block sent it the wrong way?');
            }
            return;
          }
          var s = sim.steps[step];
          robot = { r: s.r, c: s.c, d: s.d };
          renderGrid();
          if (step > 0) ctx.sfx('step');
          step += 1;
          if (sim.bump !== null && step === sim.steps.length) {
            // paused on the bumped square
          }
          ctx.later(next, 300);
        }
        next();
      }

      document.getElementById('runBtn').addEventListener('click', function () { if (!running && !solved) { ctx.sfx('tap'); doRun(); } });
      document.getElementById('resetBtn').addEventListener('click', function () {
        if (running || solved) return;
        program = round.buggy.slice();
        selected = -1;
        robot = { r: round.start.r, c: round.start.c, d: round.dir };
        ctx.sfx('tap');
        statusEl.textContent = 'Original program is back. Try again!';
        renderProgram(); renderPalette(); renderGrid();
      });

      renderProgram(); renderPalette(); renderGrid();

      window.W5_QA = {
        solution: function () { return { fixes: round.fixes.map(function (f) { return { i: f.i, cmd: f.cmd }; }) }; },
        simulateCurrent: function () { return simulate(program, round.start, round.dir, n, round.rocks, round.star); },
        bugIdx: function () { return round.bugIdx.slice(); }
      };
    }
  });
})();
