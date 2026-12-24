/* EGGMONG 5 Worlds Batch 2A · 09 Brain World — Gear & Switch Puzzle
   Mechanic: tap a switch tile — it toggles itself and its up/down/left/right neighbours.
   Light every gear to make the machine spin. (Lights-out style logic puzzle, solvable by design.) */
(function () {
  'use strict';
  var EGG = window.EGG5W2A;
  var esc = EGG.esc;

  var BAND = {
    baby: { n: 2, presses: [1, 2, 1, 2, 1, 2] },
    kids: { n: 3, presses: [2, 3, 2, 3, 2, 3] },
    junior: { n: 4, presses: [3, 4, 3, 4, 3, 4] },
    explorer: { n: 4, presses: [4, 5, 4, 5, 4, 5] }
  };

  function masksFor(n) {
    var out = [];
    for (var i = 0; i < n * n; i++) {
      var r = Math.floor(i / n), c = i % n;
      var m = (1 << i);
      if (r > 0) m |= (1 << (i - n));
      if (r < n - 1) m |= (1 << (i + n));
      if (c > 0) m |= (1 << (i - 1));
      if (c < n - 1) m |= (1 << (i + 1));
      out.push(m);
    }
    return out;
  }

  function applyPress(state, masks, i) { return state ^ masks[i]; }

  function makeInit(n, masks, k, seed) {
    var total = n * n;
    var allOn = (1 << total) - 1;
    for (var attempt = 0; attempt < 50; attempt++) {
      var rnd = EGG.rng(seed + attempt * 101);
      var picked = [];
      var state = allOn;
      var guard = 0;
      while (picked.length < k && guard < 200) {
        guard += 1;
        var idx = Math.floor(rnd() * total);
        if (picked.indexOf(idx) !== -1) continue;
        picked.push(idx);
        state = applyPress(state, masks, idx);
      }
      if (state !== allOn) return { init: state, solution: picked };
    }
    // fallback: press the first k cells
    var st = allOn, sol = [];
    for (var i = 0; i < k; i++) { sol.push(i); st = applyPress(st, masks, i); }
    return { init: st, solution: sol };
  }

  function buildTasks(band) {
    var cfg = BAND[band] || BAND.kids;
    var n = cfg.n;
    var masks = masksFor(n);
    var total = n * n;
    var list = [];
    for (var i = 0; i < 6; i++) {
      var k = Math.min(cfg.presses[i % cfg.presses.length], total - 1);
      var made = makeInit(n, masks, k, 4000 + i * 131 + band.length * 7);
      list.push({
        id: 'gear-' + band + '-' + i,
        n: n,
        init: made.init,
        solution: made.solution,
        instruction: 'Tap the switches to turn on all the gears! Tapping a switch flips that tile and the tiles above, below, left and right.',
        hint: 'Look closely at the gears that are off. Try tapping tiles with fewer lit neighbors first. The glowing tile is the first switch.',
        speak: 'Tap the switches to turn on all the gears. Tapping flips that tile plus the tiles above, below, left and right.'
      });
    }
    return list;
  }

  function findSolution(state, n, masks) {
    var total = n * n;
    var target = (1 << total) - 1;
    if (state === target) return [];
    var prev = {};
    var prevPress = {};
    var q = [state];
    prev[state] = true;
    var head = 0;
    while (head < q.length) {
      var cur = q[head++];
      for (var i = 0; i < total; i++) {
        var nxt = cur ^ masks[i];
        if (prev[nxt]) continue;
        prev[nxt] = true;
        prevPress[nxt] = { from: cur, press: i };
        if (nxt === target) {
          var path = [];
          var x = nxt;
          while (x !== state) {
            path.push(prevPress[x].press);
            x = prevPress[x].from;
          }
          return path.reverse();
        }
        q.push(nxt);
      }
    }
    return [];
  }

  function renderTask(task, env) {
    var n = task.n;
    var total = n * n;
    var masks = masksFor(n);
    var state = task.init;

    env.stage.innerHTML =
      '<div class="gs-wrap">' +
        '<div class="gs-top">' +
          '<p class="gs-count" id="gsCount">Gears on 0 / ' + total + '</p>' +
          '<p class="gs-rule">Tap a tile to flip it and its up, down, left and right neighbors</p>' +
        '</div>' +
        '<div class="gs-grid" id="gsGrid" style="grid-template-columns: repeat(' + n + ', minmax(54px, 1fr)); width:100%; max-width:' + (n === 2 ? '200px' : (n === 3 ? '280px' : '340px')) + ';"></div>' +
        '<p class="gs-note">Turn on every gear and the machine will spin!</p>' +
      '</div>';

    var grid = document.getElementById('gsGrid');
    var countEl = document.getElementById('gsCount');

    var html = '';
    for (var i = 0; i < total; i++) {
      html += '<button class="gs-cell" type="button" data-i="' + i + '" aria-label="Switch ' + (i + 1) + '"><span class="gs-gear">⚙️</span></button>';
    }
    grid.innerHTML = html;
    var cellEls = grid.querySelectorAll('.gs-cell');

    function countOn() {
      var c = 0;
      for (var i = 0; i < total; i++) if ((state >> i) & 1) c += 1;
      return c;
    }
    function paint() {
      for (var i = 0; i < total; i++) {
        var on = ((state >> i) & 1) === 1;
        cellEls[i].classList.toggle('is-on', on);
        cellEls[i].classList.toggle('is-off', !on);
        cellEls[i].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      if (countEl) countEl.textContent = 'Gears on ' + countOn() + ' / ' + total;
    }
    function clearGlow() {
      Array.prototype.forEach.call(env.stage.querySelectorAll('.is-glow'), function (el) { el.classList.remove('is-glow'); });
    }

    env.onGlow(function () {
      clearGlow();
      var sol = findSolution(state, n, masks);
      if (!sol.length) return;
      var el = grid.querySelector('.gs-cell[data-i="' + sol[0] + '"]');
      if (el) el.classList.add('is-glow');
      window.setTimeout(clearGlow, 2800);
    });

    grid.addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('.gs-cell') : null;
      if (!btn || window.EGG2A_GAME.state.locked) return;
      var idx = Number(btn.getAttribute('data-i'));
      clearGlow();
      state = applyPress(state, masks, idx);
      EGG.SFX.flip();
      paint();
      if (state === ((1 << total) - 1)) {
        env.solve('All gears are on! The machine is spinning!');
      } else {
        env.setHint('Gears on: ' + countOn() + ' — keep tapping switches.', 'good');
      }
    });

    paint();
  }

  window.EGG_GAME_CONFIG = {
    id: 'gear-switch-puzzle', no: '09', world: 'brain', worldLabel: 'Brain World',
    title: 'Gear & Switch Puzzle', subtitle: 'Switch Puzzle · Light the Gears',
    kicker: 'BRAIN WORLD · 09 · PUZZLE',
    mascot: { img: '../../assets/chars/char-shumong.jpg', name: 'Shumong', line: 'When you tap a switch, the neighbor gears flip too. Shall we light them all?' },
    howTo: [
      'Tap a switch tile and that tile plus the gears above, below, left and right turn on or off together.',
      'Tap the switches in turn so that every gear that is off turns on.',
      'If you get stuck, tap 💡 Hint to see the glowing switch. There is no penalty for wrong tries.'
    ],
    bandNotes: {
      baby: '2×2 grid · 1–2 switches',
      kids: '3×3 grid · 2–3 switches',
      junior: '4×4 grid · 3–4 switches',
      explorer: '4×4 grid · 4–5 switches'
    },
    learning: [
      'Understand the rule that one tap flips several tiles together, and plan ahead.',
      'Use the flip-back rule to narrow down the possibilities.',
      'Build working memory by testing the order to the goal (all on) in your head.'
    ],
    sources: [
      { label: 'Original design', text: 'Every puzzle here was newly made for this prototype as a switch puzzle. Each puzzle has a solution (the order of switches to tap), and the automated QA completed it with real clicks.' }
    ],
    about: 'A logic puzzle where tapping a switch turns its own tile and the gears above, below, left and right on or off together. Turn on every gear and the machine spins.',
    badge: { emoji: '⚙️', title: 'Machine Inventor', line: 'You lit every gear and got the machine moving!', speech: 'Wow, you lit all the gears! You earned the Machine Inventor badge.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGG2AEngine.boot(window.EGG_GAME_CONFIG);
})();
