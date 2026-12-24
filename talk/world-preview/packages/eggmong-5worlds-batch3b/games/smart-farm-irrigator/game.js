/* ============================================================
   13 · Smart Farm Irrigator — Future Lab
   Real mechanic: lay pipe tiles on a farm grid from the water tank, toggle each
   crop-bed valve, then press 💧 Turn on the water. A flow simulation checks that
   every thirsty bed (need 1) is reached and every dry bed (need 0) stays dry.
   Wrong setups only get a gentle hint (no penalty).
   ============================================================ */
(function () {
  'use strict';

  var CROPS = ['Tomato', 'Lettuce', 'Corn', 'Carrot', 'Beans', 'Pepper', 'Strawberry'];

  /* Each bed = [row, col, need]  (need 1 = thirsty, 0 = already wet — keep dry) */
  var DESIGN = {
    baby: {
      rows: 1, cols: 5, tank: [0, 0],
      rounds: [
        { beds: [[0, 1, 1], [0, 4, 0]], pipes: [[0, 2], [0, 3]], rocks: [] },
        { beds: [[0, 2, 1], [0, 4, 0]], pipes: [[0, 1], [0, 3]], rocks: [] },
        { beds: [[0, 1, 0], [0, 3, 1]], pipes: [[0, 2]], rocks: [] },
        { beds: [[0, 1, 1], [0, 4, 1]], pipes: [[0, 2], [0, 3]], rocks: [] },
        { beds: [[0, 1, 0], [0, 4, 1]], pipes: [[0, 2], [0, 3]], rocks: [] }
      ]
    },
    kids: {
      rows: 3, cols: 4, tank: [1, 0],
      rounds: [
        { beds: [[0, 3, 1], [2, 3, 1]], pipes: [[1, 1], [1, 2], [0, 2], [2, 2]], rocks: [[0, 1]] },
        { beds: [[1, 3, 1], [0, 3, 0]], pipes: [[1, 1], [1, 2], [0, 2]], rocks: [[2, 1]] },
        { beds: [[2, 3, 1], [0, 3, 0]], pipes: [[1, 1], [1, 2], [2, 2]], rocks: [[0, 1]] },
        { beds: [[1, 2, 0], [0, 3, 1]], pipes: [[1, 1], [0, 1], [0, 2]], rocks: [[2, 2]] },
        { beds: [[0, 2, 1], [2, 3, 1]], pipes: [[1, 1], [0, 1], [2, 1], [2, 2]], rocks: [[1, 2]] }
      ]
    },
    junior: {
      rows: 3, cols: 5, tank: [1, 0],
      rounds: [
        { beds: [[0, 4, 1], [1, 4, 1], [2, 4, 0]], pipes: [[1, 1], [1, 2], [1, 3], [0, 3], [2, 3]], rocks: [[0, 2], [2, 2]] },
        { beds: [[0, 3, 1], [1, 4, 0], [2, 3, 1]], pipes: [[1, 1], [1, 2], [1, 3]], rocks: [[2, 1], [0, 1]] },
        { beds: [[0, 2, 0], [1, 3, 1], [2, 4, 1]], pipes: [[1, 1], [0, 1], [2, 1], [2, 2], [2, 3]], rocks: [[1, 2], [0, 3]] },
        { beds: [[0, 4, 1], [1, 4, 0], [2, 4, 1]], pipes: [[1, 1], [1, 2], [1, 3], [0, 3], [2, 3]], rocks: [[0, 2], [2, 2]] },
        { beds: [[0, 2, 1], [1, 4, 0], [2, 2, 1]], pipes: [[1, 1], [0, 1], [2, 1]], rocks: [[1, 2], [0, 3]] }
      ]
    },
    explorer: {
      rows: 3, cols: 5, tank: [1, 0],
      rounds: [
        { beds: [[0, 4, 1], [1, 4, 0], [2, 4, 1]], pipes: [[1, 1], [1, 2], [1, 3], [0, 3], [2, 3]], rocks: [[0, 1], [0, 2], [2, 2]] },
        { beds: [[0, 2, 0], [1, 4, 1], [2, 3, 1]], pipes: [[1, 1], [1, 2], [1, 3]], rocks: [[0, 3], [2, 2], [2, 1]] },
        { beds: [[0, 2, 1], [1, 3, 0], [2, 4, 1]], pipes: [[1, 1], [0, 1], [2, 1], [2, 2], [2, 3]], rocks: [[1, 2], [0, 3], [0, 4]] },
        { beds: [[0, 4, 0], [1, 3, 1], [2, 2, 1]], pipes: [[1, 1], [1, 2], [0, 2], [0, 3]], rocks: [[2, 3], [1, 4], [2, 1]] },
        { beds: [[0, 4, 1], [2, 4, 1], [2, 1, 0]], pipes: [[1, 1], [0, 1], [0, 2], [0, 3], [1, 3], [2, 3]], rocks: [[1, 2], [1, 4], [2, 2]] }
      ]
    }
  };

  function buildRound(band, idx) {
    var d = DESIGN[band].rounds[idx];
    var beds = d.beds.map(function (b, i) {
      return { id: 'bed' + i, r: b[0], c: b[1], need: b[2], crop: CROPS[(idx * 2 + i) % CROPS.length] };
    });
    var valves = {};
    beds.forEach(function (b) { valves[b.id] = false; }); /* valves start closed */
    return {
      qaId: 'sfi-' + band + '-0' + (idx + 1),
      rows: DESIGN[band].rows, cols: DESIGN[band].cols, tank: DESIGN[band].tank,
      beds: beds, rocks: d.rocks, solPipes: d.pipes,
      prompt: 'Give every thirsty bed water and keep the dry beds dry. Lay pipes, set the valves, then turn on the water!',
      hint: 'A thirsty bed (💧 1) needs a connected pipe from the tank AND its valve OPEN (tap the bed). A dry bed (✓ 0) must have its valve CLOSED if a pipe runs beside it.'
    };
  }

  var ROUNDS = {};
  ['baby', 'kids', 'junior', 'explorer'].forEach(function (b) {
    ROUNDS[b] = [];
    for (var i = 0; i < 5; i++) ROUNDS[b].push(buildRound(b, i));
  });

  /* ---------- SVG art ---------- */
  function tankSvg() {
    return '<svg viewBox="0 0 60 60" class="sfi-art" aria-hidden="true">' +
      '<rect x="12" y="14" width="36" height="34" rx="8" fill="#BFE6FB" stroke="#4AA3DF" stroke-width="2.6"/>' +
      '<path d="M12 26 Q24 32 36 26 Q44 22 48 26" fill="none" stroke="#4AA3DF" stroke-width="2.4"/>' +
      '<rect x="22" y="8" width="16" height="8" rx="3" fill="#4AA3DF"/>' +
      '<path d="M30 34 q-5 7 0 10 q5 -3 0 -10z" fill="#FFFFFF"/>' +
      '<path d="M30 22 q-4 6 0 8 q4 -2 0 -8z" fill="#EAF8FF"/></svg>';
  }
  function pipeSvg(flow) {
    return '<svg viewBox="0 0 60 60" class="sfi-art" aria-hidden="true">' +
      '<path d="M6 30 H54" stroke="' + (flow ? '#2E86C8' : '#7FBDE6') + '" stroke-width="12" stroke-linecap="round"/>' +
      '<path d="M6 30 H54" stroke="' + (flow ? '#9ED7FF' : '#CFE8F8') + '" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="30" cy="30" r="9" fill="#FFFFFF" stroke="' + (flow ? '#2E86C8' : '#7FBDE6') + '" stroke-width="3"/>' +
      '<path d="M26 30 H34" stroke="' + (flow ? '#2E86C8' : '#7FBDE6') + '" stroke-width="3" stroke-linecap="round"/></svg>';
  }
  function soilSvg() {
    return '<svg viewBox="0 0 60 60" class="sfi-art" aria-hidden="true">' +
      '<path d="M10 46 H50" stroke="#E0D3B8" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M18 46 Q20 40 22 46 M28 46 Q30 38 32 46 M38 46 Q40 41 42 46" fill="none" stroke="#D8C8A8" stroke-width="2.4" stroke-linecap="round"/></svg>';
  }
  function rockSvg() {
    return '<svg viewBox="0 0 60 60" class="sfi-art" aria-hidden="true">' +
      '<path d="M12 46 L20 26 L30 18 L42 24 L48 46 Z" fill="#C9D3DE"/>' +
      '<path d="M20 26 L30 18 L34 30 L24 36 Z" fill="#E2E9F0"/></svg>';
  }
  function bedSvg(crop, done) {
    var col = { Tomato: '#E8554E', Lettuce: '#5DBB63', Corn: '#F2C14E', Carrot: '#F08A24', Beans: '#7BB661', Pepper: '#E8554E', Strawberry: '#E8554E' }[crop] || '#5DBB63';
    return '<svg viewBox="0 0 60 60" class="sfi-art" aria-hidden="true">' +
      '<ellipse cx="30" cy="46" rx="20" ry="8" fill="' + (done ? '#C9E9C9' : '#EADFC8') + '"/>' +
      '<path d="M30 44 V26" stroke="#5DAE63" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M30 32 Q20 26 16 32 Q24 38 30 32" fill="#7BC96F"/>' +
      '<path d="M30 28 Q40 22 44 28 Q36 34 30 28" fill="#7BC96F"/>' +
      '<circle cx="30" cy="20" r="7" fill="' + col + '" stroke="#FFFFFF" stroke-width="2"/>' +
      '<path d="M30 13 q4 -4 7 -2 q-2 4 -7 2z" fill="#5DAE63"/></svg>';
  }
  function dropSvg() {
    return '<svg viewBox="0 0 20 24" width="10" height="12" aria-hidden="true"><path d="M10 2 C4 10 3 14 3 16 a7 7 0 0 0 14 0 C17 14 16 10 10 2z" fill="#4AA3DF"/></svg>';
  }

  window.W3BGame.boot({
    id: 'smart-farm-irrigator', no: '13', world: 'future', title: 'Smart Farm Irrigator',
    mascot: 'char-shumong.jpg', mascotName: 'Shumong',
    kicker: 'FUTURE LAB · SMART FARMING · WATER SAVING',
    sub: 'Lay pipes from the tank and set each crop bed’s valve so thirsty beds get water and already-wet beds stay dry.',
    mascotLine: '“A smart farm waters only the beds that are thirsty. Follow the pipe path and open only the right valves!”',
    bandNotes: {
      baby: '1×5 row · 2 beds · 1–2 pipes',
      kids: '3×4 field · 2 beds · 1 rock',
      junior: '3×5 field · 3 beds · 2 rocks',
      explorer: '3×5 field · 3 beds · 3 rocks'
    },
    howTo: [
      'Tap an empty soil cell to lay or remove a pipe. Water must be able to travel from the tank along pipes.',
      'Read each bed: 💧 1 = thirsty (needs water) · ✓ 0 = already wet (keep dry).',
      'Tap a crop bed to switch its valve OPEN or CLOSED.',
      'Press 💧 Turn on the water. If a bed is flooded or still thirsty, adjust the pipes and valves and try again.'
    ],
    factNote: 'Smart-farm fact: farm sensors can measure soil moisture and open valves only for the beds that are dry — saving water for the whole farm.',
    badge: 'Farm Water Steward',
    completeFact: function () { return 'Water flows only through connected pipes. A valve is like a tap: OPEN lets water into a bed, CLOSED keeps it out.'; },
    rounds: function (band) { return ROUNDS[band]; },
    render: function (ctx) {
      var round = ctx.round;
      var pipes = {};   /* key "r,c" -> true */
      var valves = {};  /* bedId -> bool */
      var lastFlow = {};/* key -> bool (pipes that carried water on last run) */
      var gotMap = {};  /* bedId -> drops received on last run */
      var solved = false;

      var kindAt = {};
      kindAt[round.tank[0] + ',' + round.tank[1]] = { kind: 'tank' };
      round.rocks.forEach(function (rc) { kindAt[rc[0] + ',' + rc[1]] = { kind: 'rock' }; });
      round.beds.forEach(function (b) { kindAt[b.r + ',' + b.c] = { kind: 'bed', bed: b }; });

      function cellHtml(r, c) {
        var key = r + ',' + c;
        var k = kindAt[key];
        if (k && k.kind === 'tank') return '<div class="sfi-cell is-tank" aria-label="Water tank">' + tankSvg() + '</div>';
        if (k && k.kind === 'rock') return '<div class="sfi-cell is-rock" aria-label="Rock">' + rockSvg() + '</div>';
        if (k && k.kind === 'bed') {
          var b = k.bed;
          var open = !!valves[b.id];
          var done = gotMap[b.id] === b.need;
          var cls = 'sfi-cell is-bed' + (done && gotMap[b.id] !== undefined ? ' is-done' : '') + (b.need ? ' is-thirsty' : '');
          return '<button class="' + cls + '" type="button" data-bed="' + b.id + '" aria-pressed="' + (open ? 'true' : 'false') + '" aria-label="' + b.crop + ' bed, ' + (b.need ? 'thirsty: needs 1 water drop' : 'already wet: needs 0 drops') + ', valve ' + (open ? 'open' : 'closed') + '">' +
            bedSvg(b.crop, done) +
            '<span class="sfi-need">' + (b.need ? dropSvg() + ' 1' : '✓ 0') + '</span>' +
            '<span class="sfi-valve' + (open ? ' is-open' : '') + '">' + (open ? 'OPEN' : 'CLOSED') + '</span>' +
            '</button>';
        }
        var hasPipe = !!pipes[key];
        return '<button class="sfi-cell' + (hasPipe ? ' is-pipe' : '') + (lastFlow[key] ? ' is-flow' : '') + '" type="button" data-cell="' + key + '" data-kind="soil" aria-pressed="' + (hasPipe ? 'true' : 'false') + '" aria-label="' + (hasPipe ? 'Pipe' : 'Empty soil') + ' row ' + (r + 1) + ' column ' + (c + 1) + '">' +
          (hasPipe ? pipeSvg(!!lastFlow[key]) : soilSvg()) + '</button>';
      }

      function gridHtml() {
        var h = '';
        for (var r = 0; r < round.rows; r++) {
          for (var c = 0; c < round.cols; c++) h += cellHtml(r, c);
        }
        return h;
      }

      ctx.stage.innerHTML =
        '<div class="sfi-wrap">' +
          '<div class="sfi-legend"><span>💧 1 = thirsty</span><span>✓ 0 = already wet · keep dry</span><span>Tap soil = pipe · Tap bed = valve</span></div>' +
          '<div class="sfi-grid" id="sfiGrid" role="group" aria-label="Farm field" style="--cols:' + round.cols + '">' + gridHtml() + '</div>' +
          '<div class="stage-controls">' +
            '<button class="ctrl-btn ctrl-btn--primary" type="button" id="waterBtn">💧 Turn on the water</button>' +
            '<button class="ctrl-btn" type="button" id="sfiClearBtn">🧽 Clear pipes</button>' +
          '</div>' +
          '<p class="sr-status" id="sfiStatus" role="status"></p>' +
        '</div>';

      var gridEl = document.getElementById('sfiGrid');
      var statusEl = document.getElementById('sfiStatus');

      function repaint() { gridEl.innerHTML = gridHtml(); }

      function neighbors(r, c) {
        return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]];
      }

      function simulate() {
        var reach = {};
        var tankKey = round.tank[0] + ',' + round.tank[1];
        reach[tankKey] = true;
        var q = [[round.tank[0], round.tank[1]]];
        while (q.length) {
          var cur = q.shift();
          neighbors(cur[0], cur[1]).forEach(function (n) {
            var nk = n[0] + ',' + n[1];
            if (pipes[nk] && !reach[nk]) { reach[nk] = true; q.push(n); }
          });
        }
        lastFlow = {};
        Object.keys(pipes).forEach(function (k) { if (reach[k]) lastFlow[k] = true; });
        gotMap = {};
        var floods = [], thirsties = [];
        round.beds.forEach(function (b) {
          var live = false;
          neighbors(b.r, b.c).forEach(function (n) {
            var nk = n[0] + ',' + n[1];
            if (reach[nk]) live = true;
          });
          var got = (live && valves[b.id]) ? 1 : 0;
          gotMap[b.id] = got;
          if (got === 1 && b.need === 0) floods.push(b.crop);
          if (got === 0 && b.need === 1) thirsties.push(b.crop);
        });
        return { floods: floods, thirsties: thirsties };
      }

      function runWater() {
        if (solved) return;
        var res = simulate();
        repaint();
        if (res.floods.length) {
          statusEl.textContent = 'Flooded: ' + res.floods.join(', ');
          ctx.oops('Oh no — the ' + res.floods[0] + ' bed got flooded! Tap that bed to close its valve and try again.');
          return;
        }
        if (res.thirsties.length) {
          statusEl.textContent = 'Still thirsty: ' + res.thirsties.join(', ');
          ctx.oops('The ' + res.thirsties[0] + ' bed is still thirsty. Connect a pipe path from the tank and tap the bed to open its valve.');
          return;
        }
        solved = true;
        statusEl.textContent = 'Every bed got exactly the right water! 🌱';
        ctx.sfx('correct');
        ctx.complete({ praise: 'Every crop got exactly the right water! 🌱', delay: 1100 });
      }

      ctx.stage.addEventListener('click', function (ev) {
        if (solved || ctx.isLocked()) return;
        var bedBtn = ev.target.closest ? ev.target.closest('[data-bed]') : null;
        if (bedBtn) {
          var id = bedBtn.getAttribute('data-bed');
          valves[id] = !valves[id];
          ctx.sfx('slide');
          if (lastFlow && Object.keys(lastFlow).length) { lastFlow = {}; gotMap = {}; }
          repaint();
          statusEl.textContent = 'Valve is now ' + (valves[id] ? 'OPEN' : 'CLOSED') + '. Press 💧 Turn on the water to check.';
          return;
        }
        var soilBtn = ev.target.closest ? ev.target.closest('[data-kind="soil"]') : null;
        if (soilBtn) {
          var key = soilBtn.getAttribute('data-cell');
          if (pipes[key]) delete pipes[key]; else pipes[key] = true;
          ctx.sfx('tap');
          lastFlow = {}; gotMap = {};
          repaint();
          statusEl.textContent = pipes[key] ? 'Pipe laid. Tap again to remove it.' : 'Pipe removed.';
          return;
        }
        if (ev.target.closest && ev.target.closest('#waterBtn')) { runWater(); return; }
        if (ev.target.closest && ev.target.closest('#sfiClearBtn')) {
          pipes = {}; lastFlow = {}; gotMap = {}; repaint();
          ctx.sfx('slide');
          statusEl.textContent = 'All pipes cleared.';
          return;
        }
      });

      statusEl.textContent = 'Tap empty soil to lay pipes, tap beds to set valves, then turn on the water.';

      window.W3B_QA = {
        solution: function () {
          var v = {};
          round.beds.forEach(function (b) { v[b.id] = b.need === 1 ? 'open' : 'closed'; });
          return { pipes: round.solPipes.map(function (p) { return p.slice(); }), valves: v, beds: round.beds.map(function (b) { return { id: b.id, need: b.need }; }) };
        },
        state: function () { return { pipes: Object.keys(pipes).length, valves: JSON.parse(JSON.stringify(valves)) }; }
      };
    }
  });
})();
