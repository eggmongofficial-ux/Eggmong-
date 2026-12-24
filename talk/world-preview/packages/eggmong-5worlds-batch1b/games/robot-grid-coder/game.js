/* ============================================================
   01 · Robot Grid Coder — Future Lab
   Real mechanic: build a program from command blocks (Forward / Left / Right)
   and a Repeat (Loop) count, then run Bolt the robot around rocks and water to the star.
   Rule-based, no timer, no penalty. Different from Robot Math Coding (number grid, no obstacles, no loop).
   ============================================================ */
(function () {
  'use strict';

  var DIRS = ['N', 'E', 'S', 'W'];
  var DELTA = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };

  /* 20 hand-built levels (5 per band). Each has an explicit solution for QA + hint text. */
  var LEVELS = {
    baby: [
      { n: 3, robot: [0, 2, 'N'], star: [0, 0], rocks: [], water: [], loopMax: 1, loop: 1, sol: ['F', 'F'],
        prompt: 'Guide Bolt to the star! Tap ↑ Forward, then Run.', hint: 'Tap ↑ Forward two times: the star is straight up.' },
      { n: 3, robot: [0, 2, 'N'], star: [2, 0], rocks: [], water: [], loopMax: 1, loop: 1, sol: ['F', 'F', 'R', 'F', 'F'],
        prompt: 'Go up to the top corner, then turn right!', hint: 'Forward twice, turn Right ↱, then Forward twice.' },
      { n: 3, robot: [0, 0, 'E'], star: [2, 2], rocks: [], water: [], loopMax: 1, loop: 1, sol: ['F', 'F', 'R', 'F', 'F'],
        prompt: 'Bolt is ready! Move to the star in the bottom corner.', hint: 'Forward twice, turn Right ↱, then Forward twice.' },
      { n: 4, robot: [0, 3, 'N'], star: [3, 0], rocks: [], water: [], loopMax: 1, loop: 1, sol: ['F', 'F', 'F', 'R', 'F', 'F', 'F'],
        prompt: 'Big grid! Walk up the left side, then across the top.', hint: 'Forward 3 times, turn Right ↱, Forward 3 times.' },
      { n: 4, robot: [3, 3, 'W'], star: [0, 1], rocks: [], water: [], loopMax: 1, loop: 1, sol: ['F', 'F', 'F', 'R', 'F', 'F'],
        prompt: 'Bolt faces left. Find the star on the left side!', hint: 'Forward 3 times, turn Right ↱, then Forward twice.' }
    ],
    kids: [
      { n: 4, robot: [0, 3, 'N'], star: [0, 0], rocks: [[1, 1]], water: [], loopMax: 3, loop: 1, sol: ['F', 'F', 'F'],
        prompt: 'Watch out for the rock! Guide Bolt straight to the star.', hint: 'The rock is beside the path. Tap ↑ Forward 3 times.' },
      { n: 4, robot: [0, 3, 'N'], star: [3, 3], rocks: [[0, 2]], water: [], loopMax: 3, loop: 1, sol: ['R', 'F', 'F', 'F'],
        prompt: 'The star is in the bottom-right corner. Turn first!', hint: 'Turn Right ↱ (now Bolt faces right), then Forward 3 times.' },
      { n: 4, robot: [1, 3, 'N'], star: [1, 0], rocks: [[1, 1]], water: [], loopMax: 3, loop: 1, sol: ['L', 'F', 'R', 'F', 'F', 'F', 'R', 'F'],
        prompt: 'A rock blocks the middle. Take a detour around it!', hint: 'Go left Around the rock: Left ↰, Forward, Right ↱, Forward ×3, Right ↱, Forward.' },
      { n: 4, robot: [0, 3, 'N'], star: [0, 0], rocks: [[2, 2]], water: [], loopMax: 3, loop: 3, sol: ['F'],
        prompt: 'One block, three steps! Use 🔁 Repeat to save taps.', hint: 'Add one ↑ Forward, then tap 🔁 ×3 and Run.' },
      { n: 4, robot: [2, 3, 'N'], star: [2, 0], rocks: [[2, 2]], water: [], loopMax: 3, loop: 1, sol: ['R', 'F', 'L', 'F', 'F', 'F', 'L', 'F'],
        prompt: 'The rock is right in front of Bolt. Go around the right side!', hint: 'Right ↱, Forward, Left ↰, Forward ×3, Left ↰, Forward.' }
    ],
    junior: [
      { n: 5, robot: [0, 4, 'N'], star: [0, 0], rocks: [[2, 1]], water: [[3, 3]], loopMax: 4, loop: 4, sol: ['F'],
        prompt: 'Big 5×5 grid! Use a Loop to reach the star in 1 command block.', hint: 'One ↑ Forward with 🔁 ×4 runs 4 steps.' },
      { n: 5, robot: [0, 4, 'E'], star: [4, 4], rocks: [[2, 2]], water: [[1, 2]], loopMax: 4, loop: 2, sol: ['F', 'F'],
        prompt: 'Cross the bottom row. Can you do it with 2 blocks and a Loop?', hint: 'Two ↑ Forward blocks, then 🔁 ×2 = 4 steps.' },
      { n: 5, robot: [4, 4, 'N'], star: [4, 0], rocks: [[2, 3]], water: [[3, 2]], loopMax: 4, loop: 4, sol: ['F'],
        prompt: 'Climb the right column! Water is to the left.', hint: 'One ↑ Forward block with 🔁 ×4.' },
      { n: 5, robot: [0, 0, 'E'], star: [1, 3], rocks: [[4, 2]], water: [[2, 4]], loopMax: 4, loop: 2, sol: ['F', 'F', 'R', 'F'],
        prompt: 'A loop with a turn inside! Repeat the pattern twice.', hint: 'Build [Forward, Forward, Right ↱, Forward] and set 🔁 ×2.' },
      { n: 5, robot: [0, 4, 'N'], star: [0, 0], rocks: [[0, 2]], water: [[3, 1]], loopMax: 4, loop: 1, sol: ['F', 'R', 'F', 'F', 'L', 'F', 'F', 'F', 'L', 'F', 'F'],
        prompt: 'A rock sits in the way. Take the long way around!', hint: 'Forward, Right ↱, Forward ×2, Left ↰, Forward ×3, Left ↰, Forward ×2.' }
    ],
    explorer: [
      { n: 6, robot: [0, 5, 'N'], star: [0, 0], rocks: [[2, 2]], water: [[1, 3]], loopMax: 5, loop: 5, sol: ['F'],
        prompt: '6×6 explorer grid! Reach the star with one Loop block.', hint: 'One ↑ Forward block with 🔁 ×5.' },
      { n: 6, robot: [0, 0, 'E'], star: [5, 0], rocks: [[3, 2]], water: [[2, 4]], loopMax: 5, loop: 5, sol: ['F'],
        prompt: 'Cross the whole top row using a Loop.', hint: 'One ↑ Forward block with 🔁 ×5.' },
      { n: 6, robot: [0, 0, 'E'], star: [4, 4], rocks: [[1, 3], [3, 1]], water: [[2, 4]], loopMax: 5, loop: 4, sol: ['F', 'R', 'F', 'L'],
        prompt: 'Staircase challenge! Find the 4-block pattern and loop it.', hint: 'Pattern [Forward, Right ↱, Forward, Left ↰] with 🔁 ×4 climbs like stairs.' },
      { n: 6, robot: [0, 5, 'E'], star: [5, 5], rocks: [[1, 3]], water: [[2, 5]], loopMax: 5, loop: 1, sol: ['L', 'F', 'R', 'F', 'F', 'F', 'F', 'R', 'F', 'L', 'F'],
        prompt: 'Water blocks the road. Go up, across, and back down.', hint: 'Left ↰, Forward, Right ↱, Forward ×4, Right ↱, Forward, Left ↰, Forward.' },
      { n: 6, robot: [0, 0, 'E'], star: [4, 2], rocks: [[1, 2]], water: [[0, 3]], loopMax: 5, loop: 2, sol: ['F', 'F', 'R', 'F', 'L'],
        prompt: 'Loop a longer pattern twice to land exactly on the star.', hint: 'Pattern [Forward, Forward, Right ↱, Forward, Left ↰] with 🔁 ×2.' }
    ]
  };

  var CMD_META = {
    F: { icon: '↑', label: 'Forward', aria: 'Forward' },
    L: { icon: '↰', label: 'Left', aria: 'Turn left' },
    R: { icon: '↱', label: 'Right', aria: 'Turn right' }
  };

  function starPoints(cx, cy, outer, inner) {
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var r = (i % 2 === 0) ? outer : inner;
      var a = -Math.PI / 2 + i * Math.PI / 5;
      pts.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1));
    }
    return pts.join(' ');
  }

  function simulate(level, cmds, loopN) {
    var robot = { x: level.robot[0], y: level.robot[1], d: level.robot[2] };
    var expanded = [];
    for (var k = 0; k < loopN; k++) for (var i = 0; i < cmds.length; i++) expanded.push(cmds[i]);
    var steps = [];
    var rockSet = {}, waterSet = {};
    level.rocks.forEach(function (p) { rockSet[p[0] + ',' + p[1]] = true; });
    level.water.forEach(function (p) { waterSet[p[0] + ',' + p[1]] = true; });
    for (var s = 0; s < expanded.length && s < 80; s++) {
      var c = expanded[s];
      if (c === 'L') robot.d = DIRS[(DIRS.indexOf(robot.d) + 3) % 4];
      else if (c === 'R') robot.d = DIRS[(DIRS.indexOf(robot.d) + 1) % 4];
      else if (c === 'F') {
        var nx = robot.x + DELTA[robot.d][0];
        var ny = robot.y + DELTA[robot.d][1];
        if (nx < 0 || ny < 0 || nx >= level.n || ny >= level.n) {
          steps.push({ x: robot.x, y: robot.y, d: robot.d, bump: 'edge' });
          return { steps: steps, ok: false, reason: 'edge', robot: robot };
        }
        if (rockSet[nx + ',' + ny]) {
          steps.push({ x: nx, y: ny, d: robot.d, bump: 'rock' });
          return { steps: steps, ok: false, reason: 'rock', robot: robot };
        }
        if (waterSet[nx + ',' + ny]) {
          steps.push({ x: nx, y: ny, d: robot.d, bump: 'water' });
          return { steps: steps, ok: false, reason: 'water', robot: robot };
        }
        robot.x = nx; robot.y = ny;
        steps.push({ x: robot.x, y: robot.y, d: robot.d });
        if (robot.x === level.star[0] && robot.y === level.star[1]) {
          return { steps: steps, ok: true, reason: 'star', robot: robot };
        }
      } else {
        steps.push({ x: robot.x, y: robot.y, d: robot.d });
      }
    }
    return { steps: steps, ok: (robot.x === level.star[0] && robot.y === level.star[1]), reason: 'stop', robot: robot };
  }

  window.W5BGame.boot({
    id: 'robot-grid-coder', no: '01', world: 'future', title: 'Robot Grid Coder',
    mascot: 'char-eggmong.jpg', mascotName: 'Eggmong',
    kicker: 'FUTURE LAB · ROBOT CODING · LOOP + OBSTACLES',
    sub: 'Snap command blocks and a Repeat loop to drive Bolt around rocks and water to the star.',
    mascotLine: '“I am Bolt the robot. Give me a program — Forward ↑, Left ↰, Right ↱ — and a 🔁 Loop count. Then press Run!”',
    bandNotes: {
      baby: '3–4 grid · no obstacles · arrow blocks only',
      kids: '4×4 grid · rocks · first Loop levels',
      junior: '5×5 grid · rocks + water · Loop patterns',
      explorer: '6×6 grid · staircase loops · 2 obstacles'
    },
    howTo: [
      'Tap ↑ Forward, ↰ Left and ↱ Right to build a command list. Tap Undo to remove the last block.',
      'Use 🔁 Repeat ×2–×5 to run the whole program several times — a real loop in coding.',
      'Press ▶ Run. If Bolt bumps a rock or water, nothing is lost: change the blocks and run again.',
      'Reach the star to finish a round. 5 rounds earn 5 stars and a badge.'
    ],
    factNote: 'Coding fact: a loop repeats the same instructions so your program stays short and clear.',
    badge: 'Loop Coder',
    completeFact: function (band) {
      return band === 'explorer' ? 'You programmed a 6×6 grid with loops — that is real algorithm thinking!' : 'Loops keep programs short. Real robots use loops every day!';
    },
    rounds: function (band) {
      return LEVELS[band].map(function (lv, i) {
        lv.qaId = 'rgc-' + band + '-0' + (i + 1);
        return lv;
      });
    },
    render: function (ctx) {
      var level = ctx.round;
      var levelIdx = ctx.roundNo;
      var cmds = [];
      var loopN = 1;
      var robot = { x: level.robot[0], y: level.robot[1], d: level.robot[2] };
      var running = false;
      var bumped = null;
      var CELL = 80, PAD = 8;

      ctx.stage.innerHTML =
        '<div class="coder-wrap">' +
          '<div class="coder-grid" id="coderGrid"></div>' +
          '<div class="coder-panel">' +
            '<div class="program-box">' +
              '<p class="prog-label">📜 Your program</p>' +
              '<div class="program-strip" id="programStrip" aria-live="polite"></div>' +
            '</div>' +
            '<div class="loop-row" id="loopRow">' +
              '<span class="loop-tag">🔁 Repeat</span>' +
              '<div class="loop-btns" id="loopBtns"></div>' +
            '</div>' +
            '<div class="coder-btns" role="group" aria-label="Command blocks">' +
              '<button class="cmd-btn cmd-f" type="button" data-cmd="F" aria-label="Add Forward block"><span class="cmd-icon">↑</span><span class="cmd-name">Forward</span></button>' +
              '<button class="cmd-btn cmd-l" type="button" data-cmd="L" aria-label="Add Turn left block"><span class="cmd-icon">↰</span><span class="cmd-name">Left</span></button>' +
              '<button class="cmd-btn cmd-r" type="button" data-cmd="R" aria-label="Add Turn right block"><span class="cmd-icon">↱</span><span class="cmd-name">Right</span></button>' +
            '</div>' +
            '<div class="coder-actions">' +
              '<button class="ctrl-btn" type="button" id="undoBtn">↩ Undo</button>' +
              '<button class="ctrl-btn" type="button" id="clearBtn">🧹 Clear</button>' +
              '<button class="ctrl-btn ctrl-btn--primary" type="button" id="runBtn">▶ Run</button>' +
            '</div>' +
            '<p class="coder-status" id="coderStatus" role="status"></p>' +
          '</div>' +
        '</div>';

      var gridEl = document.getElementById('coderGrid');
      var stripEl = document.getElementById('programStrip');
      var loopBtnsEl = document.getElementById('loopBtns');
      var loopRow = document.getElementById('loopRow');
      var statusEl = document.getElementById('coderStatus');
      var runBtn = document.getElementById('runBtn');

      function buildGridSvg() {
        var size = level.n * CELL + PAD * 2;
        var rockSet = {}, waterSet = {};
        level.rocks.forEach(function (p) { rockSet[p[0] + ',' + p[1]] = true; });
        level.water.forEach(function (p) { waterSet[p[0] + ',' + p[1]] = true; });
        var s = '<svg id="robotSvg" class="coder-svg" viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="Robot grid ' + level.n + ' by ' + level.n + '">';
        for (var r = 0; r < level.n; r++) {
          for (var c = 0; c < level.n; c++) {
            var x = PAD + c * CELL, y = PAD + r * CELL, w = CELL - 12;
            var key = c + ',' + r;
            var fill = '#F2F7FC';
            if (waterSet[key]) fill = '#C9E8FF';
            var cls = bumped && bumped.x === c && bumped.y === r ? ' cell-bump' : '';
            s += '<rect x="' + (x + 6) + '" y="' + (y + 6) + '" width="' + w + '" height="' + w + '" rx="18" fill="' + fill + '" class="grid-bg' + cls + '"/>';
            if (waterSet[key]) {
              var wc = x + 6 + w / 2, wy = y + 6 + w / 2;
              s += '<path d="M' + (wc - 22) + ' ' + wy + ' q8 -10 16 0 t16 0" fill="none" stroke="#7CC3F2" stroke-width="5" stroke-linecap="round"/>';
              s += '<path d="M' + (wc - 22) + ' ' + (wy + 13) + ' q8 -10 16 0 t16 0" fill="none" stroke="#9ED6F7" stroke-width="5" stroke-linecap="round"/>';
            }
            if (rockSet[key]) {
              var rc = x + 6 + w / 2, ry = y + 6 + w / 2;
              s += '<circle cx="' + (rc - 9) + '" cy="' + (ry + 4) + '" r="16" fill="#B9C4D0"/>' +
                   '<circle cx="' + (rc + 13) + '" cy="' + (ry + 10) + '" r="13" fill="#A7B4C2"/>' +
                   '<circle cx="' + (rc + 2) + '" cy="' + (ry - 12) + '" r="15" fill="#C7D0DA"/>' +
                   '<circle cx="' + (rc - 4) + '" cy="' + (ry - 16) + '" r="4" fill="#DEE5EC"/>';
            }
            if (level.star[0] === c && level.star[1] === r) {
              var scx = x + 6 + w / 2, scy = y + 6 + w / 2;
              s += '<polygon points="' + starPoints(scx, scy, 25, 11) + '" fill="#FFD54F" stroke="#F0B429" stroke-width="3" stroke-linejoin="round"/>';
            }
          }
        }
        var cx = PAD + robot.x * CELL + 6 + (CELL - 12) / 2;
        var cy = PAD + robot.y * CELL + 6 + (CELL - 12) / 2;
        var deg = DIRS.indexOf(robot.d) * 90;
        var shakeCls = bumped ? ' robot-bump' : '';
        s += '<g class="robot-g' + shakeCls + '" transform="translate(' + cx + ' ' + cy + ')">' +
               '<circle r="27" fill="#64B5F6"/>' +
               '<circle r="27" fill="none" stroke="#FFFFFF" stroke-width="4"/>' +
               '<g transform="rotate(' + deg + ')">' +
                 '<polygon points="0,-36 9,-24 -9,-24" fill="#2E86C8"/>' +
               '</g>' +
               '<circle cx="-9" cy="-3" r="5" fill="#FFFFFF"/><circle cx="9" cy="-3" r="5" fill="#FFFFFF"/>' +
               '<circle cx="-8" cy="-2" r="2.4" fill="#34445C"/><circle cx="10" cy="-2" r="2.4" fill="#34445C"/>' +
               '<path d="M-8 9 Q0 16 8 9" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>' +
             '</g>';
        s += '</svg>';
        return s;
      }

      function renderGrid() { gridEl.innerHTML = buildGridSvg(); }

      function renderStrip() {
        var html = '';
        if (!cmds.length) {
          html = '<span class="prog-empty">Tap ↑ ↰ ↱ below to add command blocks…</span>';
        } else {
          if (loopN > 1) html += '<span class="loop-badge">🔁 ×' + loopN + ' ⟦</span>';
          cmds.forEach(function (c, i) {
            var m = CMD_META[c];
            html += '<span class="prog-chip prog-' + c + '"><span class="prog-arrow" aria-hidden="true">' + m.icon + '</span><span class="sr-only">' + m.label + '</span><span class="prog-num">' + (i + 1) + '</span></span>';
          });
          if (loopN > 1) html += '<span class="loop-badge">⟧</span>';
        }
        stripEl.innerHTML = html;
        var steps = cmds.length * loopN;
        statusEl.textContent = cmds.length ? (cmds.length + ' block' + (cmds.length > 1 ? 's' : '') + ' × 🔁 ' + loopN + ' = ' + steps + ' step' + (steps > 1 ? 's' : '')) : '';
      }

      function renderLoopBtns() {
        if (level.loopMax <= 1) { loopRow.hidden = true; return; }
        loopRow.hidden = false;
        var html = '';
        for (var i = 1; i <= level.loopMax; i++) {
          html += '<button class="chip-btn loop-btn" type="button" data-loop="' + i + '" aria-pressed="' + (loopN === i ? 'true' : 'false') + '">×' + i + '</button>';
        }
        loopBtnsEl.innerHTML = html;
        Array.prototype.forEach.call(loopBtnsEl.querySelectorAll('.loop-btn'), function (b) {
          b.addEventListener('click', function () {
            if (running) return;
            loopN = parseInt(b.getAttribute('data-loop'), 10);
            ctx.sfx('tap');
            renderLoopBtns(); renderStrip();
          });
        });
      }

      function addCmd(c) {
        if (running) return;
        if (cmds.length >= 24) { ctx.note('Your program is full (24 blocks). Press Run or Clear.'); return; }
        cmds.push(c);
        ctx.sfx('step');
        renderStrip();
      }

      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-cmd]'), function (b) {
        b.addEventListener('click', function () { addCmd(b.getAttribute('data-cmd')); });
      });
      document.getElementById('undoBtn').addEventListener('click', function () {
        if (running || !cmds.length) return;
        cmds.pop(); ctx.sfx('tap'); renderStrip();
      });
      document.getElementById('clearBtn').addEventListener('click', function () {
        if (running) return;
        cmds = []; ctx.sfx('tap'); renderStrip();
      });
      runBtn.addEventListener('click', function () {
        if (running || ctx.isDone()) return;
        if (!cmds.length) { ctx.oops('Add some command blocks first — tap ↑ Forward, ↰ Left or ↱ Right!'); return; }
        running = true; bumped = null;
        ctx.sfx('tap');
        var res = simulate(level, cmds, loopN);
        var steps = res.steps;
        var idx = 0;
        robot = { x: level.robot[0], y: level.robot[1], d: level.robot[2] };
        statusEl.textContent = 'Running… 🔁 ×' + loopN;

        function animate() {
          if (idx >= steps.length) { finishRun(res); return; }
          var st = steps[idx];
          if (st.bump) {
            bumped = { x: st.x, y: st.y };
            robot = { x: st.x, y: st.y, d: st.d };
            renderGrid();
            ctx.sfx('oops');
            finishRun(res, true);
            return;
          }
          robot = { x: st.x, y: st.y, d: st.d };
          renderGrid();
          ctx.sfx('step');
          idx += 1;
          ctx.later(animate, 150);
        }

        function finishRun(r, fromBump) {
          running = false;
          if (r.ok) {
            statusEl.textContent = '⭐ Bolt reached the star!';
            ctx.complete();
            return;
          }
          var msg;
          if (r.reason === 'rock') msg = 'Bump! A rock is in the way. Try turning before moving.';
          else if (r.reason === 'water') msg = 'Splash! Bolt cannot cross the water. Find another way.';
          else if (r.reason === 'edge') msg = 'Bump! Bolt hit the edge of the grid. Check the turns.';
          else msg = 'Bolt stopped on an empty square. Change your blocks and press Run again!';
          if (fromBump) {
            ctx.oops(msg);
            ctx.later(function () { bumped = null; robot = { x: level.robot[0], y: level.robot[1], d: level.robot[2] }; renderGrid(); }, 420);
          } else {
            ctx.oops(msg);
          }
        }

        animate();
      });

      renderLoopBtns();
      renderStrip();
      renderGrid();

      window.W5_QA = {
        solution: function () { return { cmds: level.sol.slice(), loop: level.loop, level: levelIdx + 1 }; },
        state: function () { return { cmds: cmds.slice(), loop: loopN }; }
      };
    }
  });
})();
