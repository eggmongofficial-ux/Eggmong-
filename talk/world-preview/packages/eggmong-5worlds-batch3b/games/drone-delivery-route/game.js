/* ============================================================
   14 · Drone Delivery Route — Future Lab
   Real mechanic: tap cells next to the drone's path to plot an orthogonal flight
   route on a grid city. Tall towers and no-fly zones block the way; when the drone
   reaches the hospital / library the path must use no more than the flight budget
   (the shortest safe number of steps). No timer, no penalty.
   ============================================================ */
(function () {
  'use strict';

  var BAND_CFG = {
    baby: { cols: 3, rows: 3, obs: 1, minD: 4, maxD: 6, seed: 4100 },
    kids: { cols: 4, rows: 4, obs: 2, minD: 6, maxD: 8, seed: 4200 },
    junior: { cols: 5, rows: 5, obs: 4, minD: 8, maxD: 12, seed: 4300 },
    explorer: { cols: 6, rows: 5, obs: 5, minD: 9, maxD: 14, seed: 4400 }
  };

  function key(r, c) { return r + ',' + c; }

  function seededShuffle(arr, seed) {
    var a = arr.slice();
    var s = (seed >>> 0) || 1;
    function rnd() { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function bfs(cols, rows, start, goal, obsSet) {
    var prev = {}, dist = {};
    var sk = key(start[0], start[1]);
    dist[sk] = 0;
    var q = [start];
    while (q.length) {
      var cur = q.shift();
      if (cur[0] === goal[0] && cur[1] === goal[1]) break;
      var steps = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (var i = 0; i < steps.length; i++) {
        var nr = cur[0] + steps[i][0], nc = cur[1] + steps[i][1];
        if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) continue;
        var nk = key(nr, nc);
        if (obsSet[nk] || dist[nk] !== undefined) continue;
        dist[nk] = dist[key(cur[0], cur[1])] + 1;
        prev[nk] = key(cur[0], cur[1]);
        q.push([nr, nc]);
      }
    }
    var gk = key(goal[0], goal[1]);
    if (dist[gk] === undefined) return null;
    var path = [];
    var k = gk;
    while (k) {
      var p = k.split(',');
      path.unshift([parseInt(p[0], 10), parseInt(p[1], 10)]);
      k = prev[k];
    }
    return { dist: dist[gk], path: path };
  }

  function buildRound(band, idx) {
    var c = BAND_CFG[band];
    var flip = idx % 2 === 1;
    var start = flip ? [c.rows - 1, 0] : [0, 0];
    var goal = flip ? [0, c.cols - 1] : [c.rows - 1, c.cols - 1];
    var cells = [];
    for (var r = 0; r < c.rows; r++) {
      for (var col = 0; col < c.cols; col++) {
        if ((r === start[0] && col === start[1]) || (r === goal[0] && col === goal[1])) continue;
        cells.push([r, col]);
      }
    }
    var best = null;
    for (var attempt = 0; attempt < 80; attempt++) {
      var shuffle = seededShuffle(cells, c.seed + idx * 131 + attempt * 977);
      var obs = {};
      var obsList = [];
      for (var i = 0; i < c.obs && i < shuffle.length; i++) {
        var cell = shuffle[i];
        var type = i < Math.ceil(c.obs / 2) ? 'tower' : 'nofly';
        obs[key(cell[0], cell[1])] = type;
        obsList.push({ r: cell[0], c: cell[1], type: type });
      }
      var res = bfs(c.cols, c.rows, start, goal, obs);
      if (res && res.dist >= c.minD && res.dist <= c.maxD) {
        best = { obs: obs, obsList: obsList, path: res.path, dist: res.dist };
        break;
      }
    }
    if (!best) {
      var empty = {};
      var fallback = bfs(c.cols, c.rows, start, goal, empty);
      best = { obs: empty, obsList: [], path: fallback.path, dist: fallback.dist };
    }
    var delivery = idx % 2 === 0
      ? { item: 'medicine', place: 'hospital', goalType: 'hospital', prompt: 'Deliver medicine to the hospital! Tap a square next to the drone’s path to fly there.' }
      : { item: 'books', place: 'library', goalType: 'library', prompt: 'Deliver books to the library! Tap a square next to the drone’s path to fly there.' };
    return {
      qaId: 'ddr-' + band + '-0' + (idx + 1),
      cols: c.cols, rows: c.rows, start: start, goal: goal,
      obs: best.obs, obsList: best.obsList, shortest: best.dist, solPath: best.path,
      delivery: delivery,
      prompt: delivery.prompt,
      hint: 'Tap a square next to the end of the green path. Fly around tall towers and pink no-fly zones. The flight budget is the shortest safe number of steps — watch the step counter!'
    };
  }

  var ROUNDS = {};
  ['baby', 'kids', 'junior', 'explorer'].forEach(function (b) {
    ROUNDS[b] = [];
    for (var i = 0; i < 5; i++) ROUNDS[b].push(buildRound(b, i));
  });

  /* ---------- SVG art ---------- */
  function droneSvg() {
    return '<svg viewBox="0 0 60 60" class="ddr-art" aria-hidden="true">' +
      '<rect x="20" y="22" width="20" height="16" rx="6" fill="#5B8DB8"/>' +
      '<circle cx="30" cy="30" r="4.4" fill="#BFE6FB"/>' +
      '<path d="M16 22 H44 M16 38 H44" stroke="#8FB4D6" stroke-width="3" stroke-linecap="round"/>' +
      '<ellipse cx="12" cy="18" rx="10" ry="3.4" fill="#9FD2F5"/><ellipse cx="48" cy="18" rx="10" ry="3.4" fill="#9FD2F5"/>' +
      '<ellipse cx="12" cy="42" rx="10" ry="3.4" fill="#9FD2F5"/><ellipse cx="48" cy="42" rx="10" ry="3.4" fill="#9FD2F5"/>' +
      '<path d="M12 22 V18 M48 22 V18 M12 38 V42 M48 38 V42" stroke="#5B8DB8" stroke-width="3" stroke-linecap="round"/></svg>';
  }
  function goalSvg(type) {
    var s = '<svg viewBox="0 0 60 60" class="ddr-art" aria-hidden="true">';
    s += '<rect x="15" y="18" width="30" height="30" rx="5" fill="#FFFFFF" stroke="#D9B24A" stroke-width="2.6"/>';
    s += '<rect x="25" y="36" width="10" height="12" rx="2" fill="#F2C14E"/>';
    if (type === 'hospital') {
      s += '<rect x="26" y="22" width="8" height="3" rx="1.5" fill="#E8554E"/><rect x="28.5" y="19.5" width="3" height="8" rx="1.5" fill="#E8554E"/>';
    } else {
      s += '<path d="M21 24 H39 V33 H21 Z" fill="#6FAEE0"/><path d="M30 24 V33" stroke="#FFFFFF" stroke-width="2"/>';
    }
    return s + '</svg>';
  }
  function towerSvg() {
    return '<svg viewBox="0 0 60 60" class="ddr-art" aria-hidden="true">' +
      '<rect x="20" y="10" width="20" height="42" rx="4" fill="#F2B48A"/>' +
      '<rect x="24" y="15" width="5" height="5" fill="#FFFFFF"/><rect x="31" y="15" width="5" height="5" fill="#FFFFFF"/>' +
      '<rect x="24" y="24" width="5" height="5" fill="#FFFFFF"/><rect x="31" y="24" width="5" height="5" fill="#FFFFFF"/>' +
      '<rect x="24" y="33" width="5" height="5" fill="#FFFFFF"/><rect x="31" y="33" width="5" height="5" fill="#FFFFFF"/>' +
      '<path d="M30 10 V4" stroke="#D98A5A" stroke-width="3" stroke-linecap="round"/></svg>';
  }
  function noflySvg() {
    return '<svg viewBox="0 0 60 60" class="ddr-art" aria-hidden="true">' +
      '<circle cx="30" cy="30" r="20" fill="#FFD6E2" stroke="#E8648E" stroke-width="3"/>' +
      '<path d="M17 17 L43 43" stroke="#E8648E" stroke-width="4" stroke-linecap="round"/></svg>';
  }
  function dotSvg(n) {
    return '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="4.4" fill="#34C77B"/></svg>';
  }

  window.W3BGame.boot({
    id: 'drone-delivery-route', no: '14', world: 'future', title: 'Drone Delivery Route',
    mascot: 'char-jjamong.jpg', mascotName: 'Jjamong',
    kicker: 'FUTURE LAB · DRONE DELIVERY · SHORTEST PATH',
    sub: 'Plot the shortest safe flight path on the grid: tap squares next to the path to steer the drone around towers and no-fly zones.',
    mascotLine: '“A drone has a small battery! The shortest safe path uses the fewest steps — let’s find it together.”',
    bandNotes: {
      baby: '3×3 grid · 1 obstacle · 3–4 steps',
      kids: '4×4 grid · 2 obstacles · 5–7 steps',
      junior: '5×5 grid · 4 obstacles · 7–11 steps',
      explorer: '6×5 grid · 5 obstacles · 8–13 steps'
    },
    howTo: [
      'Start at the blue drone pad. Read what you are delivering: medicine to the hospital, or books to the library.',
      'Tap a square that touches the end of the green path — the path grows one step.',
      'Tall orange towers and pink no-fly zones are blocked; fly around them.',
      'Reach the goal within the flight budget. Tap the last square of the path to take a step back any time.'
    ],
    factNote: 'Drone fact: delivery drones plan routes with maps and sensors so they can avoid buildings and restricted airspace. The shortest safe route saves battery.',
    badge: 'Drone Route Planner',
    completeFact: function () { return 'The shortest path on a grid can be found by counting steps from the start to every square (breadth-first search) — no need to guess!'; },
    rounds: function (band) { return ROUNDS[band]; },
    render: function (ctx) {
      var round = ctx.round;
      var path = [[round.start[0], round.start[1]]];
      var solved = false;

      function pathIndexAt(r, c) {
        for (var i = 0; i < path.length; i++) if (path[i][0] === r && path[i][1] === c) return i;
        return -1;
      }

      function cellHtml(r, c) {
        var k = key(r, c);
        var idx = pathIndexAt(r, c);
        var obs = round.obs[k];
        var isStart = r === round.start[0] && c === round.start[1];
        var isGoal = r === round.goal[0] && c === round.goal[1];
        var cls = 'ddr-cell';
        if (obs === 'tower') cls += ' is-tower';
        else if (obs === 'nofly') cls += ' is-nofly';
        if (isStart) cls += ' is-start';
        if (isGoal) cls += ' is-goal';
        if (idx >= 0 && !isStart && !isGoal) cls += ' is-path';
        if (idx >= 0 && idx === path.length - 1 && !isStart) cls += ' is-end';
        var label = obs === 'tower' ? 'Tall tower, blocked' : obs === 'nofly' ? 'No-fly zone, blocked' : isStart ? 'Drone pad, start' : isGoal ? round.delivery.place + ', goal' : idx >= 0 ? 'Path step ' + idx : 'Open square row ' + (r + 1) + ' column ' + (c + 1);
        var inner = '';
        if (isStart) inner = droneSvg();
        else if (isGoal) inner = goalSvg(round.delivery.goalType);
        else if (obs === 'tower') inner = towerSvg();
        else if (obs === 'nofly') inner = noflySvg();
        else if (idx > 0) inner = dotSvg(idx) + '<span class="ddr-stepno">' + idx + '</span>';
        return '<button class="' + cls + '" type="button" data-cell="' + k + '" data-kind="' + (isStart ? 'start' : isGoal ? 'goal' : obs ? obs : 'open') + '" aria-label="' + label + '">' + inner + '</button>';
      }

      function gridHtml() {
        var h = '';
        for (var r = 0; r < round.rows; r++) {
          for (var c = 0; c < round.cols; c++) h += cellHtml(r, c);
        }
        return h;
      }

      ctx.stage.innerHTML =
        '<div class="ddr-wrap">' +
          '<div class="ddr-head">' +
            '<span class="ddr-badge">🚁 Deliver ' + round.delivery.item + ' → ' + round.delivery.place + '</span>' +
            '<span class="ddr-steps" id="ddrSteps">Steps: 0 / budget ' + round.shortest + '</span>' +
          '</div>' +
          '<div class="ddr-grid" id="ddrGrid" role="group" aria-label="City grid" style="--cols:' + round.cols + '">' + gridHtml() + '</div>' +
          '<div class="stage-controls">' +
            '<button class="ctrl-btn" type="button" id="ddrClearBtn">↺ Clear path</button>' +
          '</div>' +
          '<p class="sr-status" id="ddrStatus" role="status"></p>' +
        '</div>';

      var gridEl = document.getElementById('ddrGrid');
      var stepsEl = document.getElementById('ddrSteps');
      var statusEl = document.getElementById('ddrStatus');

      function repaint() {
        gridEl.innerHTML = gridHtml();
        stepsEl.textContent = 'Steps: ' + (path.length - 1) + ' / budget ' + round.shortest;
      }

      var ARROWS = ['⬆', '⬇', '⬅', '➡'];

      ctx.stage.addEventListener('click', function (ev) {
        if (solved || ctx.isLocked()) return;
        if (ev.target.closest && ev.target.closest('#ddrClearBtn')) {
          path = [[round.start[0], round.start[1]]];
          ctx.sfx('slide');
          repaint();
          statusEl.textContent = 'Path cleared. Tap a square next to the drone pad.';
          return;
        }
        var btn = ev.target.closest ? ev.target.closest('.ddr-cell') : null;
        if (!btn) return;
        var parts = btn.getAttribute('data-cell').split(',');
        var r = parseInt(parts[0], 10), c = parseInt(parts[1], 10);
        var k = key(r, c);
        var obs = round.obs[k];
        var tail = path[path.length - 1];

        if (obs === 'tower') {
          btn.classList.add('is-bad');
          window.setTimeout(function () { btn.classList.remove('is-bad'); }, 420);
          ctx.oops('That is a tall tower! Fly around it — tap a square next to the green path.');
          return;
        }
        if (obs === 'nofly') {
          btn.classList.add('is-bad');
          window.setTimeout(function () { btn.classList.remove('is-bad'); }, 420);
          ctx.oops('That is a no-fly zone! Keep the drone out — fly around it.');
          return;
        }
        /* tapping the last square removes it (step back) */
        if (path.length > 1 && r === tail[0] && c === tail[1]) {
          path.pop();
          ctx.sfx('step');
          repaint();
          statusEl.textContent = 'Stepped back. Tap a square next to the path.';
          return;
        }
        /* tapping the previous square backtracks */
        if (path.length > 2 && r === path[path.length - 2][0] && c === path[path.length - 2][1]) {
          path.pop();
          ctx.sfx('step');
          repaint();
          statusEl.textContent = 'Stepped back. Tap a square next to the path.';
          return;
        }
        if (pathIndexAt(r, c) >= 0) {
          ctx.note('That square is already on the path. Tap the last square to step back.');
          return;
        }
        var adjacent = Math.abs(r - tail[0]) + Math.abs(c - tail[1]) === 1;
        if (!adjacent) {
          ctx.note('Tap a square that touches the end of the green path (up, down, left or right).');
          return;
        }
        path.push([r, c]);
        ctx.sfx('tap');
        repaint();
        var steps = path.length - 1;
        var isGoal = r === round.goal[0] && c === round.goal[1];
        if (isGoal) {
          if (steps === round.shortest) {
            solved = true;
            statusEl.textContent = 'Delivered in ' + steps + ' steps — the shortest safe route! 🎉';
            ctx.sfx('correct');
            ctx.complete({ praise: 'Delivered in ' + steps + ' steps! 🚁', delay: 1100 });
          } else {
            statusEl.textContent = 'You reached the ' + round.delivery.place + ' in ' + steps + ' steps. The flight budget is ' + round.shortest + '.';
            ctx.oops('Safe landing! But the drone used ' + steps + ' steps and the shortest safe route is ' + round.shortest + '. Tap the last square to step back and look for a shorter way.');
          }
          return;
        }
        if (steps > round.shortest) {
          statusEl.textContent = 'Steps: ' + steps + ' — over the flight budget of ' + round.shortest + '.';
        } else {
          statusEl.textContent = 'Path step ' + steps + '. Tap the next square beside the path.';
        }
      });

      repaint();
      statusEl.textContent = 'Tap the square next to the drone pad to start the flight path.';

      window.W3B_QA = {
        solution: function () {
          return { path: round.solPath.map(function (p) { return p.slice(); }), shortest: round.shortest };
        }
      };
      void ARROWS;
    }
  });
})();
