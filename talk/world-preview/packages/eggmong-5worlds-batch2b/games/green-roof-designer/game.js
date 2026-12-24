/* ============================================================
   08 · Green Roof Designer — Future Lab
   Real mechanic: place trees, garden beds, rain tanks, ponds and benches on a
   rooftop grid. Every tile changes three live gauges (Cool Shade, Rainwater,
   Happiness). Meet all three goals within the tile limit to open the roof.
   No timer, no penalty; erase and redesign freely.
   ============================================================ */
(function () {
  'use strict';

  var TOOLS = {
    tree: { name: 'Tree', cool: 2, water: 0, happy: 1, svg: 'tree' },
    garden: { name: 'Garden Bed', cool: 1, water: 0, happy: 1, svg: 'garden' },
    tank: { name: 'Rain Tank', cool: 0, water: 2, happy: 0, svg: 'tank' },
    pond: { name: 'Pond', cool: 1, water: 1, happy: 1, svg: 'pond' },
    bench: { name: 'Bench', cool: 0, water: 0, happy: 2, svg: 'bench' }
  };

  function mk(cols, rows, limit, plan, extra) {
    var e = extra || {};
    return {
      cols: cols, rows: rows, limit: limit, plan: plan,
      cool: e.cool, water: e.water, happy: e.happy, required: e.required || []
    };
  }
  function sums(plan) {
    var s = { cool: 0, water: 0, happy: 0 };
    plan.forEach(function (t) { s.cool += TOOLS[t].cool; s.water += TOOLS[t].water; s.happy += TOOLS[t].happy; });
    return s;
  }
  function withSums(cols, rows, limit, plan, extra) {
    var r = mk(cols, rows, limit, plan.slice(), extra);
    var s = sums(plan);
    r.cool = extra && extra.cool != null ? extra.cool : s.cool;
    r.water = extra && extra.water != null ? extra.water : s.water;
    r.happy = extra && extra.happy != null ? extra.happy : s.happy;
    return r;
  }

  var ROUNDS = {
    baby: [
      withSums(3, 3, 5, ['tree', 'tree', 'tank']),
      withSums(3, 3, 5, ['tree', 'garden', 'tank']),
      withSums(3, 3, 5, ['pond', 'pond', 'bench'], { happy: 3 }),
      withSums(3, 3, 5, ['tree', 'tank', 'tank', 'bench']),
      withSums(3, 3, 5, ['tree', 'pond', 'tank', 'bench', 'garden'])
    ],
    kids: [
      withSums(4, 3, 7, ['tree', 'tree', 'garden', 'tank', 'tank', 'bench']),
      withSums(4, 3, 7, ['tree', 'garden', 'pond', 'tank', 'bench', 'bench']),
      withSums(4, 3, 7, ['tree', 'tree', 'pond', 'tank', 'tank', 'bench', 'bench']),
      withSums(4, 3, 7, ['garden', 'garden', 'pond', 'pond', 'tank', 'tank', 'bench']),
      withSums(4, 3, 7, ['tree', 'tree', 'garden', 'pond', 'tank', 'tank', 'bench'])
    ],
    junior: [
      withSums(4, 4, 8, ['tree', 'tree', 'garden', 'garden', 'tank', 'tank', 'bench', 'bench']),
      withSums(4, 4, 8, ['tree', 'tree', 'tree', 'pond', 'tank', 'tank', 'bench', 'bench']),
      withSums(4, 4, 8, ['tree', 'garden', 'pond', 'pond', 'tank', 'tank', 'tank', 'bench']),
      withSums(4, 4, 8, ['tree', 'tree', 'tree', 'garden', 'pond', 'tank', 'tank', 'bench']),
      withSums(4, 4, 8, ['tree', 'tree', 'pond', 'pond', 'tank', 'tank', 'bench', 'bench'], { required: ['pond'] })
    ],
    explorer: [
      withSums(5, 4, 8, ['tree', 'tree', 'tree', 'tank', 'tank', 'bench', 'bench', 'bench']),
      withSums(5, 4, 8, ['tree', 'tree', 'garden', 'pond', 'pond', 'tank', 'bench', 'bench']),
      withSums(5, 4, 8, ['tree', 'tree', 'pond', 'tank', 'tank', 'tank', 'bench', 'bench']),
      withSums(5, 4, 8, ['tree', 'garden', 'pond', 'pond', 'tank', 'tank', 'bench', 'bench'], { required: ['pond', 'tree'] }),
      withSums(5, 4, 8, ['tree', 'tree', 'garden', 'garden', 'pond', 'tank', 'tank', 'bench'])
    ]
  };

  var SEEDS = {
    baby: ['A tiny green roof for the corner shop. Cool it down and catch rain!',
      'A school rooftop needs shade and a rain tank.',
      'Hot day! Add water and a place to sit.',
      'Catch the rain and keep people cool.',
      'A full little rooftop garden — balance all three!'],
    kids: ['Design a cool green roof for an apartment.',
      'Add shade, water and a cozy bench.',
      'More rain to store! Fill the tanks.',
      'Rainy week: store lots of rainwater.',
      'Balance shade, water and happiness within 7 tiles.'],
    junior: ['A big flat roof: meet all three goals in 8 tiles.',
      'Three trees please — cool the whole roof.',
      'Rainwater first: fill three tanks.',
      'Too hot! Maximise cool shade.',
      'Bonus: your roof must include a Pond!'],
    explorer: ['Rooftop challenge: cool 6, water 4, happy 9 in 8 tiles.',
      'Try ponds and benches for a lively roof.',
      'Dry season: catch plenty of rainwater.',
      'Bonus: include a Pond and a Tree!',
      'Champion roof: balance all three goals closely.']
  };

  function suggestions(round) {
    var counts = {};
    round.plan.forEach(function (t) { counts[t] = (counts[t] || 0) + 1; });
    return Object.keys(counts).map(function (k) { return counts[k] + ' ' + TOOLS[k].name + (counts[k] > 1 ? 's' : ''); }).join(', ');
  }

  /* ---------- SVG art ---------- */
  function tileSvg(tool) {
    if (tool === 'tree') return '<svg viewBox="0 0 64 64" class="gr-tile-svg" aria-hidden="true"><rect x="28" y="38" width="8" height="18" rx="3" fill="#B98455"/><circle cx="32" cy="28" r="15" fill="#5BC98D"/><circle cx="21" cy="34" r="10" fill="#75DCC1"/><circle cx="43" cy="34" r="10" fill="#75DCC1"/></svg>';
    if (tool === 'garden') return '<svg viewBox="0 0 64 64" class="gr-tile-svg" aria-hidden="true"><rect x="10" y="34" width="44" height="18" rx="6" fill="#C98B5A"/><circle cx="20" cy="30" r="5" fill="#FF91B5"/><circle cx="32" cy="26" r="5" fill="#FFD54F"/><circle cx="44" cy="30" r="5" fill="#B6A0F5"/><rect x="18" y="34" width="4" height="12" rx="2" fill="#5BC98D"/><rect x="30" y="32" width="4" height="14" rx="2" fill="#5BC98D"/><rect x="42" y="34" width="4" height="12" rx="2" fill="#5BC98D"/></svg>';
    if (tool === 'tank') return '<svg viewBox="0 0 64 64" class="gr-tile-svg" aria-hidden="true"><path d="M26 6c-4 8-10 12-10 18a10 10 0 0 0 20 0c0-6-6-10-10-18z" fill="#7FC8F8"/><rect x="16" y="30" width="32" height="26" rx="8" fill="#4AA3E8"/><rect x="16" y="38" width="32" height="4" fill="#DDF1FF" opacity=".7"/></svg>';
    if (tool === 'pond') return '<svg viewBox="0 0 64 64" class="gr-tile-svg" aria-hidden="true"><ellipse cx="32" cy="36" rx="24" ry="16" fill="#7FC8F8"/><ellipse cx="32" cy="34" rx="16" ry="9" fill="#B9E4FF"/><circle cx="40" cy="30" r="5" fill="#5BC98D"/><circle cx="24" cy="40" r="3" fill="#FF91B5"/></svg>';
    if (tool === 'bench') return '<svg viewBox="0 0 64 64" class="gr-tile-svg" aria-hidden="true"><rect x="8" y="28" width="48" height="8" rx="4" fill="#C98B5A"/><rect x="8" y="40" width="48" height="6" rx="3" fill="#E0A974"/><rect x="14" y="44" width="6" height="14" rx="2" fill="#9B6A3F"/><rect x="44" y="44" width="6" height="14" rx="2" fill="#9B6A3F"/></svg>';
    return '';
  }
  function gaugeIcon(kind) {
    if (kind === 'cool') return '<svg viewBox="0 0 24 24" class="gr-gauge-svg" aria-hidden="true"><path d="M12 2c4 5 7 8 7 12a7 7 0 0 1-14 0c0-4 3-7 7-12z" fill="#5BC98D"/></svg>';
    if (kind === 'water') return '<svg viewBox="0 0 24 24" class="gr-gauge-svg" aria-hidden="true"><path d="M12 2c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z" fill="#4AA3E8"/></svg>';
    return '<svg viewBox="0 0 24 24" class="gr-gauge-svg" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#FFD54F"/><circle cx="8.5" cy="10" r="1.6" fill="#34445C"/><circle cx="15.5" cy="10" r="1.6" fill="#34445C"/><path d="M7.5 14c1.5 2.5 7.5 2.5 9 0" stroke="#34445C" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
  }

  window.W5BGame.boot({
    id: 'green-roof-designer', no: '08', world: 'future', title: 'Green Roof Designer',
    mascot: 'char-qumong.jpg', mascotName: 'Qumong',
    kicker: 'FUTURE LAB · GREEN ROOF · COOL · RAINWATER · HAPPINESS',
    sub: 'Turn a hot, empty rooftop into a green roof: cool the air, store rainwater and make people happy.',
    mascotLine: '“A green roof fights city heat! Trees give cool shade and happiness, rain tanks store rainwater, and benches make a nice spot to rest.”',
    bandNotes: {
      baby: '3×3 · 5 tiles · 3 tools + pond',
      kids: '4×3 · 7 tiles · all 5 tools',
      junior: '4×4 · 8 tiles · higher goals + bonus',
      explorer: '5×4 · 8 tiles · tight balance + bonus'
    },
    howTo: [
      'Pick a roof tile (tree, garden bed, rain tank, pond or bench), then tap a square on the rooftop.',
      'Watch the three gauges: Cool Shade, Rainwater and Happiness. Each tile shows what it adds.',
      'Meet all three goals within the tile limit to open the green roof.',
      'Tap 🧽 Erase and then a tile to remove it. Nothing is lost — design, test, redesign!'
    ],
    factNote: 'City fact: plants cool the air with shade and evaporation, and roofs can catch rain for gardens later.',
    badge: 'Green Roof Designer',
    completeFact: function () { return 'Green roofs cool cities, store rainwater and give people a happy place to rest — all at the same time!'; },
    rounds: function (band) {
      return ROUNDS[band].map(function (r, i) {
        return {
          qaId: 'grd-' + band + '-0' + (i + 1),
          cols: r.cols, rows: r.rows, limit: r.limit,
          targetCool: r.cool, targetWater: r.water, targetHappy: r.happy,
          required: r.required.slice(), plan: r.plan.slice(),
          prompt: 'Design a green roof: Cool ' + r.cool + ' · Rainwater ' + r.water + ' · Happy ' + r.happy + ' in ' + r.limit + ' tiles!',
          hint: 'Try: ' + suggestions(r) + '. ' + SEEDS[band][i]
        };
      });
    },
    render: function (ctx) {
      var round = ctx.round;
      var cells = round.cols * round.rows;
      var grid = [];
      for (var i = 0; i < cells; i++) grid.push(null);
      var tool = null;
      var solved = false;

      ctx.stage.innerHTML =
        '<div class="gr-wrap">' +
          '<div class="gr-gauges">' +
            gaugeHtml('cool', 'Cool Shade', round.targetCool) +
            gaugeHtml('water', 'Rainwater', round.targetWater) +
            gaugeHtml('happy', 'Happiness', round.targetHappy) +
          '</div>' +
          '<p class="gr-meta" id="grMeta"></p>' +
          '<div class="gr-layout">' +
            '<div class="gr-grid card-flat" id="grGrid" style="--cols:' + round.cols + '" aria-label="Rooftop grid ' + round.cols + ' by ' + round.rows + '"></div>' +
            '<div class="gr-side">' +
              '<div class="gr-tools" id="grTools" role="group" aria-label="Roof tiles"></div>' +
              '<button class="ctrl-btn gr-erase" type="button" data-tool="erase" id="grEraseBtn">🧽 Erase</button>' +
            '</div>' +
          '</div>' +
          '<p class="gr-status" id="grStatus" role="status"></p>' +
        '</div>';

      var gridEl = document.getElementById('grGrid');
      var toolsEl = document.getElementById('grTools');
      var metaEl = document.getElementById('grMeta');
      var statusEl = document.getElementById('grStatus');

      function gaugeHtml(kind, label, goal) {
        return '<div class="gr-gauge" id="grGauge-' + kind + '">' +
          '<div class="gr-gauge-head">' + gaugeIcon(kind) + '<span>' + label + '</span><b><span id="grVal-' + kind + '">0</span> <span class="gr-goal">/ ' + goal + '</span></b></div>' +
          '<div class="gr-gauge-track"><span class="gr-gauge-fill gr-fill--' + kind + '" id="grFill-' + kind + '"></span></div>' +
        '</div>';
      }

      function totals() {
        var t = { cool: 0, water: 0, happy: 0, placed: 0, counts: {} };
        grid.forEach(function (id) {
          if (!id) return;
          t.placed += 1; t.cool += TOOLS[id].cool; t.water += TOOLS[id].water; t.happy += TOOLS[id].happy;
          t.counts[id] = (t.counts[id] || 0) + 1;
        });
        return t;
      }

      function renderGauges(t) {
        setGauge('cool', t.cool, round.targetCool);
        setGauge('water', t.water, round.targetWater);
        setGauge('happy', t.happy, round.targetHappy);
        var meta = 'Tiles placed: <b>' + t.placed + ' / ' + round.limit + '</b>';
        if (round.required.length) {
          meta += ' · Bonus: ' + round.required.map(function (req) {
            var ok = (t.counts[req] || 0) >= 1;
            return '<span class="' + (ok ? 'req-ok' : 'req-miss') + '">' + (ok ? '✓' : '○') + ' ' + TOOLS[req].name + '</span>';
          }).join(' ');
        }
        metaEl.innerHTML = meta;
      }
      function setGauge(kind, val, goal) {
        document.getElementById('grVal-' + kind).textContent = val;
        document.getElementById('grFill-' + kind).style.width = Math.min(100, Math.round(val / Math.max(1, goal) * 100)) + '%';
        document.getElementById('grGauge-' + kind).classList.toggle('is-met', val >= goal);
      }

      function renderTools() {
        var html = '';
        Object.keys(TOOLS).forEach(function (id) {
          var tb = TOOLS[id];
          html += '<button class="gr-tool' + (tool === id ? ' is-on' : '') + '" type="button" data-tool="' + id + '" aria-pressed="' + (tool === id ? 'true' : 'false') + '">' +
            '<span class="gr-tool-icon" aria-hidden="true">' + tileSvg(id) + '</span>' +
            '<span class="gr-tool-name">' + ctx.esc(tb.name) + '</span>' +
            '<span class="gr-tool-fx">Cool +' + tb.cool + ' · Rain +' + tb.water + ' · Happy +' + tb.happy + '</span></button>';
        });
        toolsEl.innerHTML = html;
        Array.prototype.forEach.call(toolsEl.querySelectorAll('.gr-tool'), function (b) {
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
        var eb = document.getElementById('grEraseBtn');
        if (!eb) return;
        eb.classList.toggle('is-on', tool === 'erase');
        eb.setAttribute('aria-pressed', tool === 'erase' ? 'true' : 'false');
      }

      function renderGrid() {
        var html = '';
        for (var k = 0; k < cells; k++) {
          var r = Math.floor(k / round.cols), c = k % round.cols;
          var t = grid[k];
          html += '<button class="gr-cell' + (t ? ' has-tile' : '') + '" type="button" data-cell="' + r + ',' + c + '" aria-label="' + (t ? TOOLS[t].name + ' at row ' + (r + 1) + ' column ' + (c + 1) : 'Empty roof square at row ' + (r + 1) + ' column ' + (c + 1)) + '">' +
            (t ? '<span class="anim-pop" aria-hidden="true">' + tileSvg(t) + '</span>' : '<span class="gr-empty" aria-hidden="true">＋</span>') + '</button>';
        }
        gridEl.innerHTML = html;
        Array.prototype.forEach.call(gridEl.querySelectorAll('.gr-cell'), function (b) {
          b.addEventListener('click', function () {
            if (solved) return;
            var p = b.getAttribute('data-cell').split(',');
            var idx = parseInt(p[0], 10) * round.cols + parseInt(p[1], 10);
            placeAt(idx);
          });
        });
      }

      function placeAt(idx) {
        if (tool === 'erase') {
          if (!grid[idx]) { ctx.note('Tap a tile you placed to remove it.'); return; }
          grid[idx] = null; ctx.sfx('tap');
        } else {
          if (!tool) { ctx.note('First pick a roof tile below the grid.'); return; }
          if (grid[idx] === tool) return;
          if (!grid[idx]) {
            var t0 = totals();
            if (t0.placed >= round.limit) { ctx.oops('No tiles left! Tap 🧽 Erase to remove one and try another plan.'); return; }
          }
          grid[idx] = tool; ctx.sfx('pop');
        }
        renderGrid();
        var t = totals();
        renderGauges(t);
        checkWin(t);
      }

      function checkWin(t) {
        if (solved) return;
        var okGauges = t.cool >= round.targetCool && t.water >= round.targetWater && t.happy >= round.targetHappy;
        var miss = round.required.filter(function (req) { return (t.counts[req] || 0) < 1; });
        if (!okGauges) {
          if (t.placed >= round.limit) statusEl.textContent = 'All ' + round.limit + ' tiles used. Erase one or swap a tile to meet the goals.';
          else statusEl.textContent = '';
          return;
        }
        if (miss.length) {
          statusEl.textContent = 'Bonus missing: add ' + miss.map(function (m) { return TOOLS[m].name; }).join(' & ') + '.';
          return;
        }
        solved = true;
        statusEl.textContent = '✅ Green roof opened!';
        ctx.stage.classList.add('is-done');
        ctx.complete({ praise: 'Green roof opened! 🌿', delay: 1000 });
      }

      document.getElementById('grEraseBtn').addEventListener('click', function () {
        if (solved) return;
        tool = tool === 'erase' ? null : 'erase';
        ctx.sfx('tap');
        renderTools(); markErase();
      });

      renderTools();
      renderGrid();
      renderGauges(totals());

      window.W5_QA = {
        solution: function () {
          return round.plan.map(function (t, i) { return { tool: t, r: Math.floor(i / round.cols), c: i % round.cols }; });
        },
        totals: totals
      };
    }
  });
})();
