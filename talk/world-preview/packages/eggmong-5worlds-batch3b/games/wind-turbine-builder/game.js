/* ============================================================
   11 · Wind Turbine Builder — Future Lab
   Real mechanic: a coastal / hill-ridge grid shows wind-speed arrows (1–3 chevrons).
   Choose a tower height (Short / Medium / Tall) and tap a windy cell so the tower
   matches the wind arrows. Correct turbines add power to the village bar.
   No timer, no penalty.
   ============================================================ */
(function () {
  'use strict';

  var TOOLS = [
    { id: 'short', name: 'Short', note: '1 arrow', speed: 1 },
    { id: 'medium', name: 'Medium', note: '2 arrows', speed: 2 },
    { id: 'tall', name: 'Tall', note: '3 arrows', speed: 3 }
  ];
  var TOOL_BY_ID = {};
  TOOLS.forEach(function (t) { TOOL_BY_ID[t.id] = t; });

  var BAND_CFG = {
    baby: { cols: 3, rows: 3, winds: 3, rocks: 0, maxS: 2, seed: 3100 },
    kids: { cols: 4, rows: 3, winds: 4, rocks: 0, maxS: 3, seed: 3200 },
    junior: { cols: 4, rows: 4, winds: 5, rocks: 1, maxS: 3, seed: 3300 },
    explorer: { cols: 5, rows: 4, winds: 6, rocks: 2, maxS: 3, seed: 3400 }
  };

  function seededOrder(n, seed) {
    var a = [];
    for (var i = 0; i < n; i++) a.push(i);
    var s = (seed >>> 0) || 1;
    function rnd() { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }
    for (var j = a.length - 1; j > 0; j--) {
      var k = Math.floor(rnd() * (j + 1));
      var t = a[j]; a[j] = a[k]; a[k] = t;
    }
    return a;
  }

  function buildRound(band, idx) {
    var c = BAND_CFG[band];
    var cells = c.cols * c.rows;
    var order = seededOrder(cells, c.seed + idx * 17);
    var winds = [];
    for (var i = 0; i < c.winds; i++) {
      var p = order[i];
      var sp = 1 + ((idx + i) % c.maxS);
      winds.push({ r: Math.floor(p / c.cols), c: p % c.cols, s: sp });
    }
    var rocks = [];
    for (var j = 0; j < c.rocks; j++) {
      var q = order[c.winds + j];
      rocks.push({ r: Math.floor(q / c.cols), c: q % c.cols });
    }
    var target = 0;
    winds.forEach(function (w) { target += w.s; });
    return {
      qaId: 'wtb-' + band + '-0' + (idx + 1),
      cols: c.cols, rows: c.rows, winds: winds, rocks: rocks, target: target,
      prompt: 'Wind power! Place the right tower on all ' + winds.length + ' windy spots to power the village.',
      hint: 'Count the wind arrows: 1 arrow = Short, 2 arrows = Medium, 3 arrows = Tall. Tap a tower, then tap its windy cell.'
    };
  }

  var ROUNDS = {};
  ['baby', 'kids', 'junior', 'explorer'].forEach(function (b) {
    ROUNDS[b] = [];
    for (var i = 0; i < 5; i++) ROUNDS[b].push(buildRound(b, i));
  });

  /* ---------- SVG art ---------- */
  function chevronSvg() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' +
      '<path d="M7 5l8 7-8 7" fill="none" stroke="#3E97D6" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  function turbineSvg(tool) {
    var hy = tool === 'short' ? 44 : tool === 'medium' ? 29 : 15;
    var bw = tool === 'short' ? 13 : tool === 'medium' ? 9 : 6.5;
    var s = '<svg viewBox="0 0 60 72" class="wtb-art" aria-hidden="true">';
    s += '<ellipse cx="30" cy="68" rx="' + (bw + 8) + '" ry="3.4" fill="#E3ECF2"/>';
    s += '<path d="M' + (30 - bw) + ' 68 L27.2 ' + hy + ' L32.8 ' + hy + ' L' + (30 + bw) + ' 68 Z" fill="#FFFFFF" stroke="#B9C8D8" stroke-width="2" stroke-linejoin="round"/>';
    for (var k = 0; k < 3; k++) {
      s += '<path d="M30 ' + hy + ' L30 ' + (hy - 13) + '" stroke="#4AA3DF" stroke-width="3.6" stroke-linecap="round" transform="rotate(' + (k * 120) + ' 30 ' + hy + ')"/>';
    }
    s += '<circle cx="30" cy="' + hy + '" r="3.6" fill="#FFD54F" stroke="#FFFFFF" stroke-width="1.4"/>';
    s += '</svg>';
    return s;
  }
  function rockSvg() {
    return '<svg viewBox="0 0 60 60" class="wtb-art" aria-hidden="true">' +
      '<path d="M12 46 L20 26 L30 18 L42 24 L48 46 Z" fill="#C9D3DE"/>' +
      '<path d="M20 26 L30 18 L34 30 L24 36 Z" fill="#E2E9F0"/>' +
      '<path d="M8 47 L52 47" stroke="#B3C0CE" stroke-width="3" stroke-linecap="round"/></svg>';
  }
  function grassSvg() {
    return '<svg viewBox="0 0 60 60" class="wtb-art" aria-hidden="true">' +
      '<path d="M14 46 Q18 34 22 44 Q26 30 30 44 Q34 34 38 44 Q42 32 46 46" fill="none" stroke="#BFE3C6" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M10 50 L50 50" stroke="#D9EEDD" stroke-width="3" stroke-linecap="round"/></svg>';
  }
  function villageSvg(on) {
    var lights = on ? '#FFD54F' : '#E3ECF2';
    return '<svg viewBox="0 0 96 56" width="72" height="42" aria-hidden="true">' +
      '<rect x="8" y="28" width="20" height="20" rx="3" fill="#FFE0C2"/><rect x="12" y="32" width="5" height="5" rx="1" fill="' + lights + '"/><rect x="19" y="32" width="5" height="5" rx="1" fill="' + lights + '"/>' +
      '<rect x="34" y="20" width="24" height="28" rx="3" fill="#FFEFD9"/><rect x="38" y="25" width="6" height="6" rx="1" fill="' + lights + '"/><rect x="48" y="25" width="6" height="6" rx="1" fill="' + lights + '"/><rect x="43" y="36" width="7" height="12" rx="2" fill="#C98B5A"/>' +
      '<path d="M62 48 L62 30 L74 20 L86 30 L86 48 Z" fill="#FFE8D6"/><rect x="70" y="34" width="6" height="6" rx="1" fill="' + lights + '"/>' +
      '<path d="M4 49 L92 49" stroke="#BFE3C6" stroke-width="4" stroke-linecap="round"/></svg>';
  }

  window.W3BGame.boot({
    id: 'wind-turbine-builder', no: '11', world: 'future', title: 'Wind Turbine Builder',
    mascot: 'char-tamong.jpg', mascotName: 'Tamong',
    kicker: 'FUTURE LAB · WIND POWER · RENEWABLE ENERGY',
    sub: 'Match each wind turbine’s tower height to the wind-speed arrows on the ridge grid and light up the village.',
    mascotLine: '“The more wind arrows you count, the taller the tower our turbine needs! Let’s power every home with clean wind.”',
    bandNotes: {
      baby: '3×3 grid · wind 1–2 arrows · 3 turbines',
      kids: '4×3 grid · wind 1–3 arrows · 4 turbines',
      junior: '4×4 grid · 5 turbines · a rock in the way',
      explorer: '5×4 grid · 6 turbines · two rocks'
    },
    howTo: [
      'Count the wind arrows on each windy cell: 1, 2 or 3.',
      'Tap a tower in the toolbox: Short (1), Medium (2) or Tall (3).',
      'Tap the windy cell that matches your tower.',
      'Fill every windy cell to fill the power bar and light the village. Use Erase to try again.'
    ],
    factNote: 'Wind fact: taller turbines can reach stronger, steadier wind high above the ground, so taller towers are used where the wind is strong.',
    badge: 'Wind Ridge Engineer',
    completeFact: function () { return 'Wind turbines turn moving air into electricity — no fuel is burned, so the wind is a clean, renewable energy source.'; },
    rounds: function (band) { return ROUNDS[band]; },
    render: function (ctx) {
      var round = ctx.round;
      var selected = null;
      var placed = {}; /* key "r,c" -> {tool, s} */
      var powered = 0;
      var solved = false;

      var windAt = {}, rockAt = {};
      round.winds.forEach(function (w) { windAt[w.r + ',' + w.c] = w; });
      round.rocks.forEach(function (k) { rockAt[k.r + ',' + k.c] = true; });

      function cellHtml(r, c) {
        var key = r + ',' + c;
        var w = windAt[key];
        if (w) {
          return '<button class="wtb-cell is-' + ((r + c) % 2 ? 'ridge' : 'coast') + '" type="button" data-cell="' + key + '" data-kind="wind" aria-label="Windy cell row ' + (r + 1) + ' column ' + (c + 1) + ', ' + w.s + ' wind arrow' + (w.s === 1 ? '' : 's') + '">' +
            '<span class="wtb-wind">' + (new Array(w.s + 1)).join(chevronSvg()) + '</span></button>';
        }
        if (rockAt[key]) {
          return '<button class="wtb-cell is-rock" type="button" data-cell="' + key + '" data-kind="rock" aria-label="Rock cell row ' + (r + 1) + ' column ' + (c + 1) + '">' + rockSvg() + '</button>';
        }
        return '<button class="wtb-cell is-' + ((r + c) % 2 ? 'ridge' : 'coast') + '" type="button" data-cell="' + key + '" data-kind="plain" aria-label="Open hill cell row ' + (r + 1) + ' column ' + (c + 1) + '">' + grassSvg() + '</button>';
      }

      var gridHtml = '';
      for (var r = 0; r < round.rows; r++) {
        for (var c = 0; c < round.cols; c++) gridHtml += cellHtml(r, c);
      }
      var toolsHtml = TOOLS.map(function (t) {
        return '<button class="wtb-tool" type="button" data-tool="' + t.id + '" aria-pressed="false" aria-label="' + t.name + ' tower, ' + t.note + '">' +
          turbineSvg(t.id) + '<span class="wtb-tool-name">' + t.name + '</span><span class="wtb-tool-note">' + t.note + '</span></button>';
      }).join('') +
        '<button class="wtb-tool wtb-tool--erase" type="button" data-tool="erase" aria-pressed="false" aria-label="Erase a turbine">' +
        '<span class="wtb-tool-art" aria-hidden="true" style="font-size:26px;text-align:center;line-height:34px">🧽</span><span class="wtb-tool-name">Erase</span><span class="wtb-tool-note">remove</span></button>';

      ctx.stage.innerHTML =
        '<div class="wtb-wrap">' +
          '<div class="wtb-head">' +
            '<span class="wtb-gauge">⚡ <span id="wtbPower">0</span> / ' + round.target + ' power</span>' +
            '<div class="wtb-bar" aria-hidden="true"><i id="wtbBar" style="width:0%"></i></div>' +
            '<span class="wtb-village" id="wtbVillage">🏘️ Village waiting for power</span>' +
          '</div>' +
          '<div class="wtb-grid" id="wtbGrid" role="group" aria-label="Wind ridge grid" style="--cols:' + round.cols + '">' + gridHtml + '</div>' +
          '<div class="wtb-legend"><span>1 arrow → Short</span><span>2 arrows → Medium</span><span>3 arrows → Tall</span><span>🪨 rock = no turbine</span></div>' +
          '<div class="wtb-tools" role="group" aria-label="Turbine tools">' + toolsHtml + '</div>' +
          '<p class="sr-status" id="wtbStatus" role="status"></p>' +
        '</div>';

      var statusEl = document.getElementById('wtbStatus');
      var powerEl = document.getElementById('wtbPower');
      var barEl = document.getElementById('wtbBar');
      var villageEl = document.getElementById('wtbVillage');

      function syncTools() {
        Array.prototype.forEach.call(ctx.stage.querySelectorAll('.wtb-tool'), function (b) {
          var on = b.getAttribute('data-tool') === selected;
          b.classList.toggle('is-on', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
      }

      function updateGauge() {
        powerEl.textContent = String(powered);
        barEl.style.width = Math.round(powered / round.target * 100) + '%';
        villageEl.innerHTML = villageSvg(powered >= round.target) + ' <span>' + (powered >= round.target ? 'Lights ON!' : 'Village waiting for power') + '</span>';
      }

      function win() {
        if (solved) return;
        solved = true;
        statusEl.textContent = 'The village is powered! Clean wind energy is flowing.';
        ctx.sfx('correct');
        ctx.complete({ praise: 'The village is powered! ⚡', delay: 1100 });
      }

      ctx.stage.addEventListener('click', function (ev) {
        if (solved || ctx.isLocked()) return;
        var toolBtn = ev.target.closest ? ev.target.closest('.wtb-tool') : null;
        if (toolBtn) {
          selected = toolBtn.getAttribute('data-tool');
          ctx.sfx('tap');
          syncTools();
          if (selected !== 'erase') {
            statusEl.textContent = 'Tap a windy cell for the ' + TOOL_BY_ID[selected].name + ' tower.';
          } else {
            statusEl.textContent = 'Tap a turbine to remove it.';
          }
          return;
        }
        var cell = ev.target.closest ? ev.target.closest('.wtb-cell') : null;
        if (!cell) return;
        var key = cell.getAttribute('data-cell');
        var kind = cell.getAttribute('data-kind');
        if (kind === 'rock') {
          ctx.note('That is a rock — a turbine cannot stand here. Pick a windy cell.');
          return;
        }
        if (kind === 'plain') {
          ctx.note('No wind arrows here. Look for a cell with wind arrows.');
          return;
        }
        var w = windAt[key];
        if (selected === 'erase') {
          if (placed[key]) {
            powered -= placed[key].s;
            delete placed[key];
            cell.classList.remove('is-turbine');
            cell.innerHTML = '<span class="wtb-wind">' + (new Array(w.s + 1)).join(chevronSvg()) + '</span>';
            ctx.sfx('slide');
            updateGauge();
            statusEl.textContent = 'Turbine removed.';
          } else {
            ctx.note('There is no turbine to erase on this cell.');
          }
          return;
        }
        if (placed[key]) {
          ctx.note('A turbine is already standing here. Use Erase to change it.');
          return;
        }
        if (!selected) {
          ctx.note('First pick a tower: Short (1 arrow), Medium (2 arrows) or Tall (3 arrows).');
          return;
        }
        var need = TOOL_BY_ID[selected].speed;
        if (need !== w.s) {
          cell.classList.add('is-bad');
          window.setTimeout(function () { cell.classList.remove('is-bad'); }, 420);
          var want = w.s === 1 ? 'Short' : w.s === 2 ? 'Medium' : 'Tall';
          ctx.oops('This spot has ' + w.s + ' wind arrow' + (w.s === 1 ? '' : 's') + '. Try a ' + want + ' tower.');
          return;
        }
        placed[key] = { tool: selected, s: w.s };
        powered += w.s;
        cell.classList.add('is-turbine');
        cell.innerHTML = turbineSvg(selected);
        ctx.sfx('pop');
        updateGauge();
        statusEl.textContent = 'Great! ' + TOOL_BY_ID[selected].name + ' tower placed. Power ' + powered + ' / ' + round.target + '.';
        if (powered >= round.target) win();
      });

      updateGauge();
      syncTools();
      statusEl.textContent = 'Pick a tower height, then tap a windy cell.';

      window.W3B_QA = {
        solution: function () {
          return {
            placements: round.winds.map(function (w) {
              return { r: w.r, c: w.c, tool: w.s === 1 ? 'short' : w.s === 2 ? 'medium' : 'tall' };
            })
          };
        },
        placedCount: function () { return Object.keys(placed).length; },
        powered: function () { return powered; }
      };
    }
  });
})();
