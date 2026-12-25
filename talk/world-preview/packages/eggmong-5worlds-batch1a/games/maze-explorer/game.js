/* EGGMONG 5 Worlds Batch 1A · 02 Brain World — Maze Explorer
   Mechanic: steer a character through a generated grid maze with direction pad buttons. */
(function () {
  'use strict';
  var EGG = window.EGG5W;
  var esc = EGG.esc;

  var SIZES = { baby: 5, kids: 7, junior: 9, explorer: 11 };
  var HAS_STAR = { baby: false, kids: false, junior: true, explorer: true };
  var TASKS_PER_BAND = 6;

  function shuffled(arr, R) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(R() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function genMaze(n, seed) {
    var R = EGG.rng(seed);
    var g = [];
    for (var r = 0; r < n; r++) { var row = []; for (var c = 0; c < n; c++) row.push(0); g.push(row); }
    g[1][1] = 1;
    var stack = [[1, 1]];
    while (stack.length) {
      var cur = stack[stack.length - 1];
      var dirs = shuffled([[0, 2], [0, -2], [2, 0], [-2, 0]], R);
      var moved = false;
      for (var i = 0; i < dirs.length; i++) {
        var nr = cur[0] + dirs[i][0], nc = cur[1] + dirs[i][1];
        if (nr > 0 && nr < n - 1 && nc > 0 && nc < n - 1 && g[nr][nc] === 0) {
          g[(cur[0] + nr) / 2][(cur[1] + nc) / 2] = 1;
          g[nr][nc] = 1;
          stack.push([nr, nc]);
          moved = true;
          break;
        }
      }
      if (!moved) stack.pop();
    }
    return g;
  }

  function bfsDist(g, n, start) {
    var dist = [];
    for (var r = 0; r < n; r++) { var row = []; for (var c = 0; c < n; c++) row.push(-1); dist.push(row); }
    dist[start[0]][start[1]] = 0;
    var q = [start];
    while (q.length) {
      var cur = q.shift();
      var D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (var i = 0; i < 4; i++) {
        var nr = cur[0] + D[i][0], nc = cur[1] + D[i][1];
        if (nr >= 0 && nr < n && nc >= 0 && nc < n && g[nr][nc] === 1 && dist[nr][nc] === -1) {
          dist[nr][nc] = dist[cur[0]][cur[1]] + 1;
          q.push([nr, nc]);
        }
      }
    }
    return dist;
  }

  function buildTasks(band) {
    var n = SIZES[band] || 7;
    var out = [];
    for (var i = 0; i < TASKS_PER_BAND; i++) {
      var seed = (n * 7919) + (i + 1) * 104729;
      var g = genMaze(n, seed);
      var start = [1, 1], goal = [n - 2, n - 2];
      var star = null;
      if (HAS_STAR[band]) {
        var dist = bfsDist(g, n, start);
        var best = null, bestD = -1;
        for (var r = 1; r < n - 1; r++) {
          for (var c = 1; c < n - 1; c++) {
            if (g[r][c] !== 1) continue;
            if (r === goal[0] && c === goal[1]) continue;
            if (dist[r][c] > bestD) { bestD = dist[r][c]; best = [r, c]; }
          }
        }
        star = best;
      }
      out.push({
        id: 'maze-' + band + '-' + i,
        n: n,
        grid: g,
        start: start,
        goal: goal,
        star: star,
        instruction: star ? 'Collect the star, then explore the maze to the flag!' : 'Use the direction buttons to explore the maze to the flag!',
        hint: star ? 'Find the path to the star first.' : 'Find a path around the walls.',
        speak: star ? 'Collect the star, then explore the maze to the flag.' : 'Use the direction buttons to explore the maze to the flag.'
      });
    }
    return out;
  }

  function nextStep(g, n, from, targets) {
    /* BFS from 'from' to any target; returns first direction {dr,dc} or null */
    var prev = {};
    var key = function (r, c) { return r + ',' + c; };
    var tset = {};
    targets.forEach(function (t) { tset[t[0] + ',' + t[1]] = 1; });
    prev[key(from[0], from[1])] = null;
    var q = [from];
    var found = null;
    while (q.length) {
      var cur = q.shift();
      if (tset[key(cur[0], cur[1])]) { found = cur; break; }
      var D = [[-1, 0, 'up'], [1, 0, 'down'], [0, -1, 'left'], [0, 1, 'right']];
      for (var i = 0; i < 4; i++) {
        var nr = cur[0] + D[i][0], nc = cur[1] + D[i][1];
        if (nr < 0 || nr >= n || nc < 0 || nc >= n) continue;
        if (g[nr][nc] !== 1) continue;
        if (prev[key(nr, nc)] !== undefined) continue;
        prev[key(nr, nc)] = { r: cur[0], c: cur[1], dir: D[i][2] };
        q.push([nr, nc]);
      }
    }
    if (!found) return null;
    var walk = found;
    while (prev[key(walk[0], walk[1])] && !(prev[key(walk[0], walk[1])].r === from[0] && prev[key(walk[0], walk[1])].c === from[1])) {
      var p = prev[key(walk[0], walk[1])];
      walk = [p.r, p.c];
    }
    var first = prev[key(walk[0], walk[1])];
    return { dir: first.dir, r: walk[0], c: walk[1] };
  }

  function renderTask(task, env) {
    var n = task.n;
    var g = task.grid;
    var hero = { r: task.start[0], c: task.start[1] };
    var starLeft = !!task.star;
    var html = '<div class="maze-wrap">' +
      '<div class="maze-board" id="mazeBoard" data-n="' + n + '" style="grid-template-columns: repeat(' + n + ', 1fr);">';
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        var cls = 'maze-cell ' + (g[r][c] === 1 ? 'path' : 'wall');
        var content = '';
        if (r === task.start[0] && c === task.start[1]) { cls += ' start'; }
        if (r === task.goal[0] && c === task.goal[1]) { cls += ' goal'; content = '🏁'; }
        if (task.star && r === task.star[0] && c === task.star[1]) { cls += ' star-cell'; content = '<span class="maze-star" data-star="1">⭐</span>'; }
        html += '<div class="' + cls + '" data-r="' + r + '" data-c="' + c + '">' + content + '</div>';
      }
    }
    var pct = 100 / n;
    html += '<div class="maze-hero" id="mazeHero" data-r="' + hero.r + '" data-c="' + hero.c + '" style="left:' + (hero.c * pct) + '%;top:' + (hero.r * pct) + '%;width:' + pct + '%;height:' + pct + '%;">' +
      '<img src="../../assets/chars/char-tamong.jpg" alt="Tamong the explorer"></div></div>' +
      '<div class="maze-pad" role="group" aria-label="Direction buttons">' +
        '<button class="pad-btn pad-up" type="button" id="mazeUp" data-dir="up" aria-label="Up">⬆️</button>' +
        '<button class="pad-btn pad-left" type="button" id="mazeLeft" data-dir="left" aria-label="Left">⬅️</button>' +
        '<div class="pad-mid" aria-hidden="true">🧭</div>' +
        '<button class="pad-btn pad-right" type="button" id="mazeRight" data-dir="right" aria-label="Right">➡️</button>' +
        '<button class="pad-btn pad-down" type="button" id="mazeDown" data-dir="down" aria-label="Down">⬇️</button>' +
      '</div></div>';
    env.stage.innerHTML = html;

    var board = document.getElementById('mazeBoard');
    var heroEl = document.getElementById('mazeHero');
    var dirBtns = { up: document.getElementById('mazeUp'), down: document.getElementById('mazeDown'), left: document.getElementById('mazeLeft'), right: document.getElementById('mazeRight') };

    function clearHint() {
      Array.prototype.forEach.call(env.stage.querySelectorAll('.pad-btn.is-glow'), function (el) { el.classList.remove('is-glow'); });
      Array.prototype.forEach.call(board.querySelectorAll('.maze-cell.is-hint'), function (el) { el.classList.remove('is-hint'); });
    }
    env.onGlow(function () {
      clearHint();
      var targets = starLeft ? [task.star] : [];
      targets.push(task.goal);
      var step = nextStep(g, n, [hero.r, hero.c], targets);
      if (!step) return;
      if (dirBtns[step.dir]) dirBtns[step.dir].classList.add('is-glow');
      var cell = board.querySelector('.maze-cell[data-r="' + step.r + '"][data-c="' + step.c + '"]');
      if (cell) cell.classList.add('is-hint');
    });

    function move(dir) {
      var d = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] }[dir];
      if (!d) return;
      var nr = hero.r + d[0], nc = hero.c + d[1];
      if (nr < 0 || nr >= n || nc < 0 || nc >= n || g[nr][nc] !== 1) {
        env.miss('That way is a wall. Try another direction.');
        return;
      }
      clearHint();
      hero.r = nr; hero.c = nc;
      heroEl.setAttribute('data-r', nr); heroEl.setAttribute('data-c', nc);
      heroEl.style.left = (nc * pct) + '%';
      heroEl.style.top = (nr * pct) + '%';
      EGG.SFX.tap();
      if (starLeft && task.star && nr === task.star[0] && nc === task.star[1]) {
        starLeft = false;
        var st = board.querySelector('.maze-star');
        if (st) { st.textContent = '✨'; st.classList.add('is-collected'); }
        EGG.SFX.pop();
        env.setHint('⭐ You found the star! Now head to the flag.', 'good');
      }
      if (nr === task.goal[0] && nc === task.goal[1]) {
        if (starLeft) {
          env.setHint('You have not found the star yet! Find the star first.', 'try');
          return;
        }
        env.solve('You explored the whole maze! Super Path Finder!');
      }
    }

    Object.keys(dirBtns).forEach(function (k) {
      dirBtns[k].addEventListener('click', function () { move(k); });
    });
  }

  window.EGG_GAME_CONFIG = {
    id: 'maze-explorer', no: '02', world: 'brain', worldLabel: 'Brain World',
    title: 'Maze Explorer', subtitle: 'Maze path finding · Use the direction buttons to reach the flag',
    kicker: 'BRAIN WORLD · 02 · SPATIAL',
    mascot: { img: '../../assets/chars/char-tamong.jpg', name: 'Tamong', line: 'Let us walk past the walls to the flag together!' },
    howTo: [
      'Tap the direction buttons (⬆️⬇️⬅️➡️) to move the explorer.',
      'If you bump a wall, it says "That is a wall." No penalty.',
      'If there is a ⭐ star, collect it first, then reach the 🏁 flag!'
    ],
    bandNotes: {
      baby: '5×5 maze · no star',
      kids: '7×7 maze · no star',
      junior: '9×9 maze · ⭐ star first',
      explorer: '11×11 maze · ⭐ star first'
    },
    learning: [
      'Builds spatial awareness and route planning.',
      'Learns direction words (up, down, left, right) by moving.',
      'Plans in order with a two-step goal: star first, then flag (JUNIOR·EXPLORER).'
    ],
    sources: [
      { label: 'Maze generation', text: 'Original maze algorithm (depth-first search) made with a fixed seed each game. No outside mazes or images. Every maze always has a path from start to goal.' }
    ],
    about: 'A path-finding game where you move the explorer through the maze with direction buttons to reach the flag. Dead ends give a gentle message, and after two misses the next direction glows.',
    badge: { emoji: '🧭', title: 'Maze Explorer', line: 'You cleared every maze! Next time, try a bigger maze.', speech: 'Wow, you cleared every maze! You earned the Maze Explorer badge.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGGEngine.boot(window.EGG_GAME_CONFIG);
})();
