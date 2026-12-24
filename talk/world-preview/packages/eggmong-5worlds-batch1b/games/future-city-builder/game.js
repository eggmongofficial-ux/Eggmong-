/* ============================================================
   04 · Future City Builder — Future Lab
   Real mechanic: choose a building tool and place tiles on a city grid.
   Every tile changes two live gauges (❤️ Happiness, ⚡ Clean Energy).
   Reach both goals to get the city certified. No timer, no penalty.
   ============================================================ */
(function () {
  'use strict';

  var TOOLS = {
    house: { name: 'Home', icon: '🏠', happy: 8, energy: -2 },
    park: { name: 'Park', icon: '🌳', happy: 6, energy: 2 },
    solar: { name: 'Solar Panel', icon: '☀️', happy: 0, energy: 10 },
    wind: { name: 'Wind Turbine', icon: '🌬️', happy: 2, energy: 12 },
    bike: { name: 'Bike Lane', icon: '🚲', happy: 5, energy: 4 },
    school: { name: 'School', icon: '🏫', happy: 9, energy: -3 }
  };

  var ROUNDS = {
    baby: [
      { cols: 3, rows: 3, tools: ['house', 'park', 'solar'], limit: 9, happy: 40, energy: 20, required: [],
        prompt: 'Build a happy green town! Reach ❤️ 40 and ⚡ 20.', hint: 'Parks give ❤️ +6 and ⚡ +2 — and you can place more than one!', plan: ['park', 'park', 'park', 'park', 'park'] },
      { cols: 3, rows: 3, tools: ['house', 'park', 'solar'], limit: 9, happy: 50, energy: 30, required: [],
        prompt: 'More people are moving in! Reach ❤️ 50 and ⚡ 30.', hint: 'Mix homes (❤️ +8) with parks and a solar panel (⚡ +10).', plan: ['house', 'park', 'park', 'park', 'park', 'park', 'park', 'solar'] },
      { cols: 3, rows: 3, tools: ['house', 'park', 'solar'], limit: 9, happy: 45, energy: 35, required: [],
        prompt: 'Town challenge: reach ❤️ 45 and ⚡ 35.', hint: 'Homes love parks; solar panels give the most ⚡ energy.', plan: ['house', 'park', 'park', 'park', 'park', 'park', 'solar', 'solar'] },
      { cols: 3, rows: 3, tools: ['house', 'park', 'solar'], limit: 9, happy: 50, energy: 40, required: [],
        prompt: 'Almost a full grid! Reach ❤️ 50 and ⚡ 40.', hint: 'Try 1 home, 6 parks and 2 solar panels.', plan: ['house', 'park', 'park', 'park', 'park', 'park', 'park', 'solar', 'solar'] },
      { cols: 3, rows: 3, tools: ['house', 'park', 'solar'], limit: 9, happy: 40, energy: 60, required: [],
        prompt: 'Sunny city! Reach ❤️ 40 and ⚡ 60.', hint: 'Add 4 solar panels for ⚡, then parks for ❤️.', plan: ['park', 'park', 'park', 'park', 'park', 'solar', 'solar', 'solar', 'solar'] }
    ],
    kids: [
      { cols: 4, rows: 4, tools: ['house', 'park', 'solar', 'wind'], limit: 16, happy: 60, energy: 40, required: [],
        prompt: 'Welcome, city planner! Reach ❤️ 60 and ⚡ 40.', hint: 'Homes raise ❤️. Wind turbines give ⚡ +12 — the best clean energy!', plan: ['house', 'house', 'house', 'house', 'park', 'park', 'wind', 'wind', 'wind'] },
      { cols: 4, rows: 4, tools: ['house', 'park', 'solar', 'wind'], limit: 16, happy: 70, energy: 60, required: [],
        prompt: 'Grow the neighborhood: reach ❤️ 70 and ⚡ 60.', hint: 'Wind turbines (⚡ +12) are super clean. Add homes for ❤️.', plan: ['house', 'house', 'house', 'house', 'house', 'house', 'park', 'wind', 'wind', 'wind', 'wind', 'wind'] },
      { cols: 4, rows: 4, tools: ['house', 'park', 'solar', 'wind'], limit: 16, happy: 80, energy: 70, required: [],
        prompt: 'Big city goals: reach ❤️ 80 and ⚡ 70.', hint: 'You can place the same building many times. Balance homes and turbines.', plan: ['house', 'house', 'house', 'house', 'house', 'house', 'house', 'park', 'wind', 'wind', 'wind', 'wind', 'wind', 'wind'] },
      { cols: 4, rows: 4, tools: ['house', 'park', 'solar', 'wind'], limit: 16, happy: 84, energy: 78, required: [],
        prompt: 'Green boom! Reach ❤️ 84 and ⚡ 78.', hint: 'Try 8 homes and 7 wind turbines — almost a full grid.', plan: ['house', 'house', 'house', 'house', 'house', 'house', 'house', 'house', 'wind', 'wind', 'wind', 'wind', 'wind', 'wind', 'wind'] },
      { cols: 4, rows: 4, tools: ['house', 'park', 'solar', 'wind'], limit: 16, happy: 82, energy: 82, required: [],
        prompt: 'Perfect balance! Reach ❤️ 82 and ⚡ 82.', hint: 'Add a park for a little of both, then homes and wind turbines.', plan: ['house', 'house', 'house', 'house', 'house', 'house', 'house', 'park', 'wind', 'wind', 'wind', 'wind', 'wind', 'wind', 'wind'] }
    ],
    junior: [
      { cols: 4, rows: 4, tools: ['house', 'park', 'solar', 'wind', 'bike'], limit: 16, happy: 70, energy: 60, required: [],
        prompt: 'Plan a bike-friendly city! Reach ❤️ 70 and ⚡ 60.', hint: 'Bike lanes give ❤️ +5 and ⚡ +4. Wind turbines are best for ⚡.', plan: ['house', 'house', 'house', 'house', 'house', 'house', 'park', 'wind', 'wind', 'wind', 'wind', 'wind'] },
      { cols: 4, rows: 4, tools: ['house', 'park', 'solar', 'wind', 'bike'], limit: 16, happy: 80, energy: 70, required: [],
        prompt: 'Reach ❤️ 80 and ⚡ 70 for a thriving city.', hint: 'Try 7 homes, 1 park and 6 wind turbines.', plan: ['house', 'house', 'house', 'house', 'house', 'house', 'house', 'park', 'wind', 'wind', 'wind', 'wind', 'wind', 'wind'] },
      { cols: 4, rows: 4, tools: ['house', 'park', 'solar', 'wind', 'bike'], limit: 16, happy: 85, energy: 78, required: [],
        prompt: 'Nearly full! Reach ❤️ 85 and ⚡ 78.', hint: 'Try 8 homes and 7 wind turbines.', plan: ['house', 'house', 'house', 'house', 'house', 'house', 'house', 'house', 'wind', 'wind', 'wind', 'wind', 'wind', 'wind', 'wind'] },
      { cols: 4, rows: 4, tools: ['house', 'park', 'solar', 'wind', 'bike'], limit: 16, happy: 82, energy: 92, required: [],
        prompt: 'Clean-energy city! Reach ❤️ 82 and ⚡ 92.', hint: 'Try 7 homes and 8 wind turbines.', plan: ['house', 'house', 'house', 'house', 'house', 'house', 'house', 'wind', 'wind', 'wind', 'wind', 'wind', 'wind', 'wind', 'wind'] },
      { cols: 4, rows: 4, tools: ['house', 'park', 'solar', 'wind', 'bike'], limit: 16, happy: 80, energy: 96, required: [],
        prompt: 'Final junior challenge: ❤️ 80 and ⚡ 96.', hint: 'Try 6 homes, 1 park and 8 wind turbines.', plan: ['house', 'house', 'house', 'house', 'house', 'house', 'park', 'wind', 'wind', 'wind', 'wind', 'wind', 'wind', 'wind', 'wind'] }
    ],
    explorer: [
      { cols: 5, rows: 5, tools: ['house', 'park', 'solar', 'wind', 'bike', 'school'], limit: 10, happy: 50, energy: 40, required: [],
        prompt: 'City planner: use at most 10 tiles. Reach ❤️ 50 and ⚡ 40.', hint: 'Schools give ❤️ +9 — the biggest happiness! Wind gives ⚡ +12.', plan: ['park', 'park', 'wind', 'wind', 'wind', 'school', 'school', 'school'] },
      { cols: 5, rows: 5, tools: ['house', 'park', 'solar', 'wind', 'bike', 'school'], limit: 10, happy: 56, energy: 50, required: [],
        prompt: 'Only 10 tiles! Reach ❤️ 56 and ⚡ 50.', hint: 'Schools (❤️ +9) and wind turbines (⚡ +12) are the strongest pair.', plan: ['wind', 'wind', 'wind', 'wind', 'bike', 'school', 'school', 'school', 'school'] },
      { cols: 5, rows: 5, tools: ['house', 'park', 'solar', 'wind', 'bike', 'school'], limit: 10, happy: 52, energy: 60, required: [],
        prompt: 'Clean and happy: reach ❤️ 52 and ⚡ 60 with 10 tiles.', hint: 'Try 2 homes, 2 schools and 5 wind turbines.', plan: ['house', 'house', 'wind', 'wind', 'wind', 'wind', 'wind', 'school', 'school'] },
      { cols: 5, rows: 5, tools: ['house', 'park', 'solar', 'wind', 'bike', 'school'], limit: 10, happy: 52, energy: 66, required: [],
        prompt: 'Every tile counts! Reach ❤️ 52 and ⚡ 66.', hint: 'Try 6 wind turbines and 4 schools.', plan: ['wind', 'wind', 'wind', 'wind', 'wind', 'wind', 'school', 'school', 'school', 'school'] },
      { cols: 5, rows: 5, tools: ['house', 'park', 'solar', 'wind', 'bike', 'school'], limit: 10, happy: 48, energy: 78, required: ['park', 'wind'],
        prompt: 'Green capital challenge: ❤️ 48, ⚡ 78, plus at least 1 Park and 1 Wind Turbine — in 10 tiles!', hint: 'Try 2 parks, 6 wind turbines and 2 schools.', plan: ['park', 'park', 'wind', 'wind', 'wind', 'wind', 'wind', 'wind', 'school', 'school'] }
    ]
  };

  window.W5BGame.boot({
    id: 'future-city-builder', no: '04', world: 'future', title: 'Future City Builder',
    mascot: 'char-qumong.jpg', mascotName: 'Qumong',
    kicker: 'FUTURE LAB · SUSTAINABLE CITY · BALANCE TWO GAUGES',
    sub: 'Place homes, parks, clean energy and transport to balance ❤️ Happiness and ⚡ Clean Energy.',
    mascotLine: '“A green city needs balance! Homes make people happy but use a little energy. Solar panels and wind turbines make clean energy.”',
    bandNotes: {
      baby: '3×3 · 3 tools · easy goals',
      kids: '4×4 · adds Wind Turbine · medium goals',
      junior: '4×4 · adds Bike Lane · high goals',
      explorer: '5×5 · 10-tile limit · all 6 tools + bonus rule'
    },
    howTo: [
      'Tap a building card, then tap a square on the city grid to build there.',
      'Watch the two gauges: ❤️ Happiness and ⚡ Clean Energy. Each building shows its effect.',
      'Use 🧽 Erase to remove a building and try a new plan.',
      'Reach both goals (and any bonus rule) to certify your city. Nothing is lost if you change your mind.'
    ],
    factNote: 'City fact: clean electricity from sun and wind keeps the air healthy while homes and parks keep people happy.',
    badge: 'City Planner',
    completeFact: function () { return 'Good city planning balances people’s needs with clean energy — every tile is a trade-off.'; },
    rounds: function (band) {
      return ROUNDS[band].map(function (r, i) {
        return {
          qaId: 'fcb-' + band + '-0' + (i + 1),
          cols: r.cols, rows: r.rows, tools: r.tools.slice(), limit: r.limit,
          targetHappy: r.happy, targetEnergy: r.energy, required: r.required.slice(),
          plan: r.plan.slice(),
          prompt: r.prompt, hint: r.hint
        };
      });
    },
    render: function (ctx) {
      var round = ctx.round;
      var grid = [];
      for (var i = 0; i < round.cols * round.rows; i++) grid.push(null);
      var tool = round.tools[0] || 'erase';
      var solved = false;
      var START = 10;

      ctx.stage.innerHTML =
        '<div class="city-wrap">' +
          '<div class="city-gauges">' +
            '<div class="gauge" id="gaugeHappy">' +
              '<div class="gauge-head"><span>❤️ Happiness</span><b><span id="happyVal">10</span> <span class="gauge-goal">/ goal ' + round.targetHappy + '</span></b></div>' +
              '<div class="gauge-track"><span class="gauge-fill gauge-fill--happy" id="happyFill"></span><span class="gauge-mark" style="left:' + Math.min(100, round.targetHappy) + '%"></span></div>' +
            '</div>' +
            '<div class="gauge" id="gaugeEnergy">' +
              '<div class="gauge-head"><span>⚡ Clean Energy</span><b><span id="energyVal">10</span> <span class="gauge-goal">/ goal ' + round.targetEnergy + '</span></b></div>' +
              '<div class="gauge-track"><span class="gauge-fill gauge-fill--energy" id="energyFill"></span><span class="gauge-mark" style="left:' + Math.min(100, round.targetEnergy) + '%"></span></div>' +
            '</div>' +
          '</div>' +
          '<p class="city-meta" id="cityMeta"></p>' +
          '<div class="city-layout">' +
            '<div class="city-grid card-flat" id="cityGrid" style="--cols:' + round.cols + '"></div>' +
            '<div class="city-side">' +
              '<div class="city-tools" id="cityTools" role="group" aria-label="Building tools"></div>' +
              '<div class="city-actions">' +
                '<button class="ctrl-btn" type="button" data-tool="erase" id="eraseBtn">🧽 Erase</button>' +
                '<button class="ctrl-btn" type="button" id="cityClearBtn">🧹 Clear</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<p class="city-status" id="cityStatus" role="status"></p>' +
        '</div>';

      var gridEl = document.getElementById('cityGrid');
      var toolsEl = document.getElementById('cityTools');
      var happyVal = document.getElementById('happyVal');
      var energyVal = document.getElementById('energyVal');
      var happyFill = document.getElementById('happyFill');
      var energyFill = document.getElementById('energyFill');
      var metaEl = document.getElementById('cityMeta');
      var statusEl = document.getElementById('cityStatus');
      var eraseBtn = document.getElementById('eraseBtn');

      function totals() {
        var h = START, e = START, placed = 0, requiredCounts = {};
        grid.forEach(function (t) {
          if (!t) return;
          placed += 1;
          h += TOOLS[t].happy; e += TOOLS[t].energy;
          requiredCounts[t] = (requiredCounts[t] || 0) + 1;
        });
        return { happy: h, energy: e, placed: placed, counts: requiredCounts };
      }

      function missingRequired(t) {
        return round.required.filter(function (req) { return (t.counts[req] || 0) < 1; });
      }

      function renderGauges() {
        var t = totals();
        happyVal.textContent = t.happy;
        energyVal.textContent = t.energy;
        happyFill.style.width = Math.max(0, Math.min(100, t.happy)) + '%';
        energyFill.style.width = Math.max(0, Math.min(100, t.energy)) + '%';
        var gH = document.getElementById('gaugeHappy');
        var gE = document.getElementById('gaugeEnergy');
        gH.classList.toggle('is-met', t.happy >= round.targetHappy);
        gE.classList.toggle('is-met', t.energy >= round.targetEnergy);
        var meta = 'Tiles placed: <b>' + t.placed + ' / ' + round.limit + '</b>';
        if (round.required.length) {
          meta += ' · Bonus: ' + round.required.map(function (req) {
            var ok = (t.counts[req] || 0) >= 1;
            return '<span class="' + (ok ? 'req-ok' : 'req-miss') + '">' + (ok ? '✓' : '○') + ' ' + TOOLS[req].name + '</span>';
          }).join(' ');
        }
        metaEl.innerHTML = meta;
        return t;
      }

      function renderTools() {
        var html = '';
        round.tools.forEach(function (id) {
          var tb = TOOLS[id];
          var on = tool === id;
          html += '<button class="tool-btn' + (on ? ' is-on' : '') + '" type="button" data-tool="' + id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
            '<span class="tool-icon" aria-hidden="true">' + tb.icon + '</span>' +
            '<span class="tool-name">' + ctx.esc(tb.name) + '</span>' +
            '<span class="tool-fx">❤️' + (tb.happy >= 0 ? '+' : '') + tb.happy + ' ⚡' + (tb.energy >= 0 ? '+' : '') + tb.energy + '</span>' +
            '</button>';
        });
        toolsEl.innerHTML = html;
        Array.prototype.forEach.call(toolsEl.querySelectorAll('.tool-btn'), function (b) {
          b.addEventListener('click', function () {
            if (solved) return;
            tool = b.getAttribute('data-tool');
            ctx.sfx('tap');
            renderTools(); markErase();
          });
        });
        markErase();
      }

      function markErase() {
        if (!eraseBtn) return;
        eraseBtn.classList.toggle('is-on', tool === 'erase');
        eraseBtn.setAttribute('aria-pressed', tool === 'erase' ? 'true' : 'false');
      }

      function renderGrid() {
        var html = '';
        grid.forEach(function (t, i) {
          var r = Math.floor(i / round.cols), c = i % round.cols;
          html += '<button class="city-cell' + (t ? ' has-tile' : '') + '" type="button" data-cell="' + r + ',' + c + '" aria-label="' + (t ? TOOLS[t].name + ' at row ' + (r + 1) + ' column ' + (c + 1) : 'Empty lot at row ' + (r + 1) + ' column ' + (c + 1)) + '">' +
            (t ? '<span class="tile-icon anim-pop" aria-hidden="true">' + TOOLS[t].icon + '</span>' : '<span class="tile-empty" aria-hidden="true">＋</span>') + '</button>';
        });
        gridEl.innerHTML = html;
        Array.prototype.forEach.call(gridEl.querySelectorAll('.city-cell'), function (b) {
          b.addEventListener('click', function () {
            if (solved) return;
            var parts = b.getAttribute('data-cell').split(',');
            var idx = parseInt(parts[0], 10) * round.cols + parseInt(parts[1], 10);
            placeAt(idx);
          });
        });
      }

      function placeAt(idx) {
        var cur = grid[idx];
        if (tool === 'erase') {
          if (!cur) { ctx.note('Tap a tile to remove it.'); return; }
          grid[idx] = null; ctx.sfx('tap');
        } else {
          if (cur === tool) return;
          if (!cur) {
            var t = totals();
            if (t.placed >= round.limit) { ctx.oops('No tiles left! Erase one or change a building.'); return; }
          }
          grid[idx] = tool;
          ctx.sfx('pop');
        }
        renderGrid();
        var after = renderGauges();
        checkWin(after);
      }

      function checkWin(t) {
        if (solved) return;
        if (t.happy < round.targetHappy || t.energy < round.targetEnergy) {
          if (t.placed >= round.limit) {
            var miss = missingRequired(t);
            if (miss.length) statusEl.textContent = 'Bonus missing: add ' + miss.map(function (m) { return TOOLS[m].name; }).join(' & ') + '.';
            else statusEl.textContent = 'All tiles used! Click a tile with another tool to upgrade it, or 🧽 Erase.';
          } else statusEl.textContent = '';
          return;
        }
        if (missingRequired(t).length) {
          statusEl.textContent = 'Bonus missing: add ' + missingRequired(t).map(function (m) { return TOOLS[m].name; }).join(' & ') + '.';
          return;
        }
        solved = true;
        statusEl.textContent = '✅ City certified!';
        ctx.stage.classList.add('is-done');
        var t2 = totals();
        ctx.complete({ praise: 'City certified! 🏙️', delay: 1200 });
        return t2;
      }

      document.getElementById('cityClearBtn').addEventListener('click', function () {
        if (solved) return;
        grid = grid.map(function () { return null; });
        ctx.sfx('tap');
        renderGrid(); renderGauges(); statusEl.textContent = '';
      });
      eraseBtn.addEventListener('click', function () {
        if (solved) return;
        tool = tool === 'erase' ? round.tools[0] : 'erase';
        ctx.sfx('tap');
        renderTools();
      });

      renderTools();
      renderGrid();
      renderGauges();

      window.W5_QA = {
        solution: function () { return round.plan.slice(); },
        targets: function () { return { happy: round.targetHappy, energy: round.targetEnergy, limit: round.limit, required: round.required.slice() }; }
      };
    }
  });
})();
