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
        instruction: star ? '별을 모은 뒤 깃발까지 미로를 탐험해요!' : '방향 버튼을 눌러 깃발까지 미로를 탐험해요!',
        hint: star ? '별이 있는 길을 먼저 찾아가요.' : '벽을 피해 갈 수 있는 길을 찾아요.',
        speak: star ? '별을 모은 뒤 깃발까지 미로를 탐험해요.' : '방향 버튼을 눌러 깃발까지 미로를 탐험해요.'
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
      '<img src="../../assets/chars/char-tamong.jpg" alt="탐험가 타몽"></div></div>' +
      '<div class="maze-pad" role="group" aria-label="방향 버튼">' +
        '<button class="pad-btn pad-up" type="button" id="mazeUp" data-dir="up" aria-label="위로">⬆️</button>' +
        '<button class="pad-btn pad-left" type="button" id="mazeLeft" data-dir="left" aria-label="왼쪽으로">⬅️</button>' +
        '<div class="pad-mid" aria-hidden="true">🧭</div>' +
        '<button class="pad-btn pad-right" type="button" id="mazeRight" data-dir="right" aria-label="오른쪽으로">➡️</button>' +
        '<button class="pad-btn pad-down" type="button" id="mazeDown" data-dir="down" aria-label="아래로">⬇️</button>' +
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
        env.miss('그 길은 벽이에요. 다른 방향을 찾아봐요.');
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
        env.setHint('⭐ 별을 찾았어요! 이제 깃발까지 가요.', 'good');
      }
      if (nr === task.goal[0] && nc === task.goal[1]) {
        if (starLeft) {
          env.setHint('별을 아직 못 찾았어요! 별부터 찾아가요.', 'try');
          return;
        }
        env.solve('미로를 모두 탐험했어요! 길찾기 달인!');
      }
    }

    Object.keys(dirBtns).forEach(function (k) {
      dirBtns[k].addEventListener('click', function () { move(k); });
    });
  }

  window.EGG_GAME_CONFIG = {
    id: 'maze-explorer', no: '02', world: 'brain', worldLabel: 'Brain World',
    title: 'Maze Explorer', subtitle: '미로 길찾기 · 방향 버튼으로 깃발까지 탐험해요',
    kicker: 'BRAIN WORLD · 02 · SPATIAL',
    mascot: { img: '../../assets/chars/char-tamong.jpg', name: '타몽', line: '벽을 피해서 깃발까지 함께 걸어가요!' },
    howTo: [
      '방향 버튼(⬆️⬇️⬅️➡️)을 눌러 탐험가를 움직여요.',
      '벽으로 가면 "벽이에요" 하고 알려줘요. 벌점은 없어요.',
      '⭐별이 있으면 별을 먼저 모으고 🏁깃발에 도착하면 끝!'
    ],
    bandNotes: {
      baby: '5×5 미로 · 별 없음',
      kids: '7×7 미로 · 별 없음',
      junior: '9×9 미로 · ⭐별 먼저',
      explorer: '11×11 미로 · ⭐별 먼저'
    },
    learning: [
      '공간 지각력과 경로 계획 능력을 키워요.',
      '방향 어휘(위·아래·왼쪽·오른쪽)를 몸으로 익혀요.',
      '별을 먼저 모으는 두 단계 목표로 순서대로 계획해요 (JUNIOR·EXPLORER).'
    ],
    sources: [
      { label: '미로 생성', text: '매 판 고정 씨앗으로 만든 자체 미로 알고리즘(깊이 우선 탐색). 외부 미로·이미지 사용 없음. 모든 미로는 출발→도착 경로가 항상 있음.' }
    ],
    about: '방향 버튼으로 미로 속 탐험가를 움직여 깃발까지 가는 길찾기 놀이입니다. 막다른 길에 들어가면 부드럽게 알려주고, 두 번 헤매면 다음에 갈 방향을 반짝여 보여줘요.',
    badge: { emoji: '🧭', title: '미로 탐험가', line: '미로를 모두 통과했어요! 다음엔 더 큰 미로에 도전해요.', speech: '와, 미로를 모두 통과했어요! 미로 탐험가 칭호를 받았어요.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGGEngine.boot(window.EGG_GAME_CONFIG);
})();
