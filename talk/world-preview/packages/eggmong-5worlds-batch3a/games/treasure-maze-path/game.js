/* EGGMONG 5 Worlds Batch 3A · 13 Brain World — Treasure Maze Path
   Mechanic: tap the arrow pad one step at a time to steer Eggmong around stone walls,
   collect every gem on the treasure map, then reach the treasure chest. No timer. */
(function () {
  'use strict';
  var W = window.W53A;

  var DIRS = [
    { id: 'up', dr: -1, dc: 0, label: 'Move up', arrow: '⬆' },
    { id: 'down', dr: 1, dc: 0, label: 'Move down', arrow: '⬇' },
    { id: 'left', dr: 0, dc: -1, label: 'Move left', arrow: '⬅' },
    { id: 'right', dr: 0, dc: 1, label: 'Move right', arrow: '➡' }
  ];

  var BAND_CFG = {
    baby: { n: 5, gems: 1, branch: 0 },
    kids: { n: 7, gems: 1, branch: 0 },
    junior: { n: 7, gems: 2, branch: 1 },
    explorer: { n: 9, gems: 3, branch: 2 }
  };

  function carveMaze(n, seed) {
    var rnd = W.rng(seed);
    var g = [];
    for (var r = 0; r < n; r++) { g.push([]); for (var c = 0; c < n; c++) g[r].push(1); }
    var stack = [[1, 1]];
    g[1][1] = 0;
    var count = 0;
    while (stack.length && count < 20000) {
      count += 1;
      var cur = stack[stack.length - 1];
      var r0 = cur[0], c0 = cur[1];
      var opts = [];
      var moves = [[-2, 0], [2, 0], [0, -2], [0, 2]];
      for (var i = 0; i < moves.length; i++) {
        var nr = r0 + moves[i][0], nc = c0 + moves[i][1];
        if (nr > 0 && nr < n - 1 && nc > 0 && nc < n - 1 && g[nr][nc] === 1) opts.push([nr, nc, r0 + moves[i][0] / 2, c0 + moves[i][1] / 2]);
      }
      if (!opts.length) { stack.pop(); continue; }
      var pick = opts[Math.floor(rnd() * opts.length)];
      g[pick[2]][pick[3]] = 0;
      g[pick[0]][pick[1]] = 0;
      stack.push([pick[0], pick[1]]);
    }
    return g;
  }

  function bfsPath(g, n, from, to) {
    var q = [from];
    var prev = {};
    prev[from[0] + ',' + from[1]] = null;
    var head = 0;
    while (head < q.length) {
      var cur = q[head++];
      if (cur[0] === to[0] && cur[1] === to[1]) break;
      for (var d = 0; d < DIRS.length; d++) {
        var nr = cur[0] + DIRS[d].dr, nc = cur[1] + DIRS[d].dc;
        if (nr < 0 || nr >= n || nc < 0 || nc >= n || g[nr][nc] === 1) continue;
        var k = nr + ',' + nc;
        if (prev.hasOwnProperty(k)) continue;
        prev[k] = cur;
        q.push([nr, nc]);
      }
    }
    var path = [];
    var x = to;
    while (x) {
      path.push(x);
      var pk = x[0] + ',' + x[1];
      x = prev[pk];
    }
    return path.reverse();
  }

  function neighbors(g, n, cell) {
    var out = [];
    for (var d = 0; d < DIRS.length; d++) {
      var nr = cell[0] + DIRS[d].dr, nc = cell[1] + DIRS[d].dc;
      if (nr >= 0 && nr < n && nc >= 0 && nc < n && g[nr][nc] === 0) out.push([nr, nc]);
    }
    return out;
  }

  function solveMaze(g, n, start, goal, gems) {
    var G = gems.length;
    var total = 1 << G;
    function enc(r, c, mask) { return ((r * n + c) * total) + mask; }
    function gemAt(r, c) {
      for (var i = 0; i < G; i++) if (gems[i][0] === r && gems[i][1] === c) return i;
      return -1;
    }
    var goalMask = total - 1;
    var s0 = enc(start[0], start[1], gemAt(start[0], start[1]) >= 0 ? (1 << gemAt(start[0], start[1])) : 0);
    var prev = {};
    prev[s0] = null;
    var q = [s0];
    var head = 0;
    var target = enc(goal[0], goal[1], goalMask);
    while (head < q.length) {
      var cur = q[head++];
      if (cur === target) break;
      var mask = cur % total;
      var cellIdx = Math.floor(cur / total);
      var r = Math.floor(cellIdx / n), c = cellIdx % n;
      for (var d = 0; d < DIRS.length; d++) {
        var nr = r + DIRS[d].dr, nc = c + DIRS[d].dc;
        if (nr < 0 || nr >= n || nc < 0 || nc >= n || g[nr][nc] === 1) continue;
        var gi = gemAt(nr, nc);
        var nm = gi >= 0 ? (mask | (1 << gi)) : mask;
        var nk = enc(nr, nc, nm);
        if (prev.hasOwnProperty(nk)) continue;
        prev[nk] = { from: cur, dir: DIRS[d].id };
        q.push(nk);
      }
    }
    if (!prev.hasOwnProperty(target)) return [];
    var steps = [];
    var x = target;
    while (x !== s0) {
      steps.push(prev[x].dir);
      x = prev[x].from;
    }
    return steps.reverse();
  }

  function buildRound(band, i) {
    var cfg = BAND_CFG[band] || BAND_CFG.kids;
    var n = cfg.n;
    var seed = 5100 + i * 197 + n * 31 + band.length * 13;
    var g = carveMaze(n, seed);
    var start = [1, 1];
    var goal = [n - 2, n - 2];
    var main = bfsPath(g, n, start, goal);
    var gems = [];
    function tooClose(cell) {
      if (cell[0] === start[0] && cell[1] === start[1]) return true;
      if (cell[0] === goal[0] && cell[1] === goal[1]) return true;
      for (var k = 0; k < gems.length; k++) if (gems[k][0] === cell[0] && gems[k][1] === cell[1]) return true;
      return Math.abs(cell[0] - start[0]) + Math.abs(cell[1] - start[1]) < 2;
    }
    var onPath = cfg.gems - cfg.branch;
    for (var p = 0; p < onPath; p++) {
      var frac = onPath === 1 ? 0.5 : (p + 1) / (onPath + 1);
      var idx = Math.max(1, Math.min(main.length - 2, Math.floor(main.length * frac)));
      var guard = 0;
      while (tooClose(main[idx]) && guard < main.length) { idx = (idx + 2) % (main.length - 1); guard += 1; }
      if (!tooClose(main[idx])) gems.push([main[idx][0], main[idx][1]]);
    }
    if (cfg.branch > 0) {
      var mainSet = {};
      main.forEach(function (c) { mainSet[c[0] + ',' + c[1]] = true; });
      var deadEnds = [];
      for (var r = 1; r < n - 1; r += 2) {
        for (var c = 1; c < n - 1; c += 2) {
          if (g[r][c] !== 0) continue;
          if (mainSet[r + ',' + c]) continue;
          if (neighbors(g, n, [r, c]).length === 1) deadEnds.push([r, c]);
        }
      }
      deadEnds.sort(function (a, b) {
        var da = Math.abs(a[0] - start[0]) + Math.abs(a[1] - start[1]);
        var db = Math.abs(b[0] - start[0]) + Math.abs(b[1] - start[1]);
        return db - da;
      });
      for (var b = 0; b < cfg.branch && b < deadEnds.length; b++) {
        if (!tooClose(deadEnds[b])) gems.push([deadEnds[b][0], deadEnds[b][1]]);
      }
    }
    var steps = solveMaze(g, n, start, goal, gems);
    return {
      qaId: 'tmp-' + band + '-0' + (i + 1),
      n: n, grid: g, start: start, goal: goal, gems: gems, steps: steps,
      prompt: 'Use the arrows to collect every gem, then reach the treasure chest!',
      speech: 'Use the arrow buttons to walk around the stone walls. Collect every gem, then reach the treasure chest.'
    };
  }

  function buildRounds(band) {
    var out = [];
    for (var i = 0; i < 5; i++) out.push(buildRound(band, i));
    return out;
  }

  var GEM_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12l4 6-10 11L2 10z" fill="#64B5F6" stroke="#3F93D6" stroke-width="1.6" stroke-linejoin="round"/><path d="M2 10h20M8 4l4 17M16 4l-4 17" stroke="#FFFFFF" stroke-width="1.1" fill="none"/></svg>';
  function chestSvg(open) {
    if (open) {
      return '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="14" width="22" height="13" rx="3" fill="#C98B5A"/><rect x="5" y="9" width="22" height="7" rx="2" fill="#E0B97A"/><rect x="14" y="19" width="4" height="5" rx="1" fill="#FFD54F"/><circle cx="11" cy="13" r="2.2" fill="#FFD54F"/><circle cx="16" cy="12" r="2.2" fill="#FFD54F"/><circle cx="21" cy="13" r="2.2" fill="#FFD54F"/></svg>';
    }
    return '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="15" width="22" height="12" rx="3" fill="#C98B5A"/><path d="M5 16a11 8 0 0 1 22 0z" fill="#E0B97A"/><rect x="14" y="18" width="4" height="5" rx="1" fill="#FFD54F"/><circle cx="16" cy="20" r="1.2" fill="#8A5A00"/></svg>';
  }

  function render(ctx) {
    var r = ctx.round;
    var n = r.n;
    var state = {
      pos: [r.start[0], r.start[1]],
      collected: {},
      trail: {},
      solved: false
    };
    state.trail[r.start[0] + ',' + r.start[1]] = true;
    var gemIndex = {};
    r.gems.forEach(function (gm, i) { gemIndex[gm[0] + ',' + gm[1]] = i; });

    ctx.stage.innerHTML =
      '<div class="tmp-wrap">' +
        '<div class="tmp-head">' +
          '<p class="tmp-status" id="tmpStatus" role="status">Gems 0 / ' + r.gems.length + ' · Find the treasure!</p>' +
        '</div>' +
        '<div class="tmp-board" style="--n:' + n + '">' +
          '<div class="tmp-grid" id="tmpGrid" role="img" aria-label="Treasure map maze"></div>' +
        '</div>' +
        '<div class="tmp-pad" role="group" aria-label="Move Eggmong">' +
          '<button class="ctrl-btn tmp-arrow tmp-arrow--up" type="button" data-dir="up" aria-label="Move up">⬆</button>' +
          '<button class="ctrl-btn tmp-arrow tmp-arrow--left" type="button" data-dir="left" aria-label="Move left">⬅</button>' +
          '<button class="ctrl-btn tmp-arrow tmp-arrow--right" type="button" data-dir="right" aria-label="Move right">➡</button>' +
          '<button class="ctrl-btn tmp-arrow tmp-arrow--down" type="button" data-dir="down" aria-label="Move down">⬇</button>' +
        '</div>' +
        '<p class="tmp-legend">🐾 Steps trail · 💎 gems · 🧰 treasure chest (opens when all gems are found)</p>' +
      '</div>';

    var grid = document.getElementById('tmpGrid');
    var statusEl = document.getElementById('tmpStatus');
    var board = ctx.stage.querySelector('.tmp-board');

    function gemsFound() { return Object.keys(state.collected).length; }
    function allGems() { return gemsFound() >= r.gems.length; }

    function paint() {
      var html = '';
      for (var rr = 0; rr < n; rr++) {
        for (var cc = 0; cc < n; cc++) {
          var k = rr + ',' + cc;
          var isWall = r.grid[rr][cc] === 1;
          var cls = 'tmp-cell ' + (isWall ? 'is-wall' : 'is-path');
          if (!isWall && state.trail[k]) cls += ' is-trail';
          var inner = '';
          if (isWall) {
            inner = '<span class="tmp-wall-dot" aria-hidden="true"></span>';
          } else {
            if (gemIndex.hasOwnProperty(k) && !state.collected[k]) inner += '<span class="tmp-gem">' + GEM_SVG + '</span>';
            if (rr === r.goal[0] && cc === r.goal[1]) inner += '<span class="tmp-chest">' + chestSvg(allGems()) + '</span>';
            if (rr === state.pos[0] && cc === state.pos[1]) {
              inner = '<img class="tmp-egg" src="../../assets/chars/char-eggmong.jpg" alt="Eggmong" width="26" height="26">';
            }
          }
          html += '<span class="' + cls + '" data-cell="' + rr + ',' + cc + '">' + inner + '</span>';
        }
      }
      grid.innerHTML = html;
      board.setAttribute('data-pos', state.pos[0] + ',' + state.pos[1]);
      statusEl.textContent = 'Gems ' + gemsFound() + ' / ' + r.gems.length + ' · ' + (allGems() ? 'Now reach the treasure chest!' : 'Find every gem!');
    }

    function move(dirId) {
      if (state.solved || ctx.isDone()) return;
      var d = null;
      for (var i = 0; i < DIRS.length; i++) if (DIRS[i].id === dirId) d = DIRS[i];
      if (!d) return;
      var nr = state.pos[0] + d.dr, nc = state.pos[1] + d.dc;
      if (nr < 0 || nr >= n || nc < 0 || nc >= n || r.grid[nr][nc] === 1) {
        ctx.oops('A stone wall! Try another direction.', false);
        return;
      }
      state.pos = [nr, nc];
      var k = nr + ',' + nc;
      state.trail[k] = true;
      var gotGem = false;
      if (gemIndex.hasOwnProperty(k) && !state.collected[k]) {
        state.collected[k] = true;
        gotGem = true;
        ctx.sfx('coin');
      } else {
        ctx.sfx('step');
      }
      paint();
      if (nr === r.goal[0] && nc === r.goal[1]) {
        if (allGems()) {
          state.solved = true;
          ctx.complete({ praise: 'Treasure found! You collected every gem and reached the chest! 💎', delay: 900 });
        } else {
          ctx.note('The chest is locked! Collect all the gems first (' + gemsFound() + ' / ' + r.gems.length + ').');
        }
      } else if (gotGem) {
        ctx.note(gemsFound() >= r.gems.length ? 'All gems collected! Now go to the treasure chest.' : 'You found a gem! Keep exploring the map.');
      }
    }

    Array.prototype.forEach.call(ctx.stage.querySelectorAll('.tmp-arrow'), function (b) {
      b.addEventListener('click', function () { move(b.getAttribute('data-dir')); });
    });

    paint();

    window.W5_QA = {
      solution: function () {
        return {
          steps: r.steps.slice(),
          grid: r.grid,
          n: n,
          start: r.start,
          goal: r.goal,
          gems: r.gems,
          pos: state.pos.slice(),
          gemsFound: gemsFound()
        };
      }
    };
  }

  window.EGG_3A_CONFIG = {
    id: 'treasure-maze-path', no: '13', world: 'brain',
    title: 'Treasure Maze Path',
    kicker: 'BRAIN WORLD · 13 · PATH PLANNING',
    sub: 'Step around the stone walls, collect every gem and reach the treasure chest.',
    mascot: 'char-tamong.jpg', mascotName: 'Tamong',
    mascotLine: 'Tap the arrows one step at a time. Collect the gems first — then the chest will open!',
    howTo: [
      'Tap ⬆ ⬇ ⬅ ➡ to move Eggmong one square at a time.',
      'A stone wall only bumps and gives a hint — there is no penalty and no timer.',
      'Collect every gem on the map, then step on the treasure chest to open it.'
    ],
    bandNotes: {
      baby: '5×5 map · 1 gem on the path',
      kids: '7×7 map · 1 gem on the path · more turns',
      junior: '7×7 map · 2 gems (1 on a side branch)',
      explorer: '9×9 map · 3 gems (2 on side branches)'
    },
    factNote: 'Every map is generated fresh for this prototype with a checked solution path. No timer, no score penalty.',
    badge: 'Treasure Pathfinder',
    rounds: buildRounds,
    render: render
  };

  window.W53AGame.boot(window.EGG_3A_CONFIG);
})();
