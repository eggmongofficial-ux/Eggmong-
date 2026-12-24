/* ============================================================
   06 · Solar Energy Grid — Future Lab
   Real mechanic: place solar panels / wind turbines / batteries and wires on a
   town grid. Power flows through side-by-side tiles from a source to buildings.
   Light up every building to finish. No timer, no penalty; erase and retry freely.
   ============================================================ */
(function () {
  'use strict';

  var LABELS = {
    solar: 'Solar Panel', wind: 'Wind Turbine', battery: 'Battery', wire: 'Wire'
  };
  var WEATHER = {
    sunny: { label: 'Sunny', line: 'Bright sun! Each solar panel makes 2 power.', svg: 'sun' },
    cloudy: { label: 'Cloudy', line: 'Thin clouds. Each solar panel makes 1 power.', svg: 'cloud' },
    windy: { label: 'Windy', line: 'Strong wind! Each wind turbine makes 2 power.', svg: 'wind' },
    night: { label: 'Night', line: 'Night time. Solar makes 0 — batteries give 1 power each.', svg: 'moon' }
  };
  function capOf(tool, weather) {
    if (tool === 'solar') return weather === 'sunny' ? 2 : (weather === 'cloudy' ? 1 : 0);
    if (tool === 'wind') return weather === 'windy' ? 2 : 1;
    if (tool === 'battery') return 1;
    return 0;
  }
  function srcOf(weather) { return weather === 'windy' ? 'wind' : (weather === 'night' ? 'battery' : 'solar'); }

  var SPEC = {
    baby: { n: 3, buildings: 1, blocks: 0, weathers: ['sunny', 'sunny', 'cloudy', 'windy', 'cloudy'] },
    kids: { n: 4, buildings: 2, blocks: 1, weathers: ['sunny', 'cloudy', 'windy', 'cloudy', 'sunny'] },
    junior: { n: 5, buildings: 3, blocks: 2, weathers: ['sunny', 'windy', 'cloudy', 'night', 'windy'] },
    explorer: { n: 5, buildings: 3, blocks: 3, weathers: ['cloudy', 'windy', 'night', 'night', 'sunny'] }
  };

  var BUILDINGS = [
    { name: 'House', kind: 'house' }, { name: 'School', kind: 'school' },
    { name: 'Hospital', kind: 'hospital' }, { name: 'Library', kind: 'library' }
  ];
  var BUILDING_ORDER = { baby: [0], kids: [0, 1], junior: [0, 1, 2], explorer: [1, 2, 3] };

  function rng(seed) {
    var s = (seed >>> 0) || 1;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function shuffle(arr, rnd) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function neighbors(idx, n) {
    var r = Math.floor(idx / n), c = idx % n, out = [];
    if (r > 0) out.push(idx - n);
    if (r < n - 1) out.push(idx + n);
    if (c > 0) out.push(idx - 1);
    if (c < n - 1) out.push(idx + 1);
    return out;
  }

  /* Build one round: buildings, rocks, weather and a guaranteed connected solution. */
  function makeRound(band, i) {
    var spec = SPEC[band];
    var n = spec.n, total = n * n;
    var rnd = rng(1000 + band.length * 97 + (band.charCodeAt(0) || 0) * 13 + i * 211 + 7);
    var weather = spec.weathers[i];
    var demand = spec.buildings;
    var bKinds = BUILDING_ORDER[band].slice(0, demand);

    var cells = [];
    for (var k = 0; k < total; k++) cells.push(k);

    /* buildings: spread out, each must keep at least one free side-neighbor */
    var buildings = [];
    var shuffled = shuffle(cells, rnd);
    function farEnough(idx) {
      var r = Math.floor(idx / n), c = idx % n;
      for (var b = 0; b < buildings.length; b++) {
        var br = Math.floor(buildings[b].cell / n), bc = buildings[b].cell % n;
        if (Math.abs(r - br) + Math.abs(c - bc) < 2) return false;
      }
      return true;
    }
    for (var s = 0; s < shuffled.length && buildings.length < demand; s++) {
      var idx = shuffled[s];
      if (!farEnough(idx)) continue;
      buildings.push({ cell: idx, name: BUILDINGS[bKinds[buildings.length]].name, kind: BUILDINGS[bKinds[buildings.length]].kind });
    }
    /* keep the remaining spots free of buildings */
    var bSet = {};
    buildings.forEach(function (b) { bSet[b.cell] = true; });

    /* rocks: not on buildings, not on a building's only free neighbor, not all neighbors of a building */
    var blocks = [];
    var cand = shuffle(cells.filter(function (c) { return !bSet[c]; }), rnd);
    for (var t = 0; t < cand.length && blocks.length < spec.blocks; t++) {
      var cIdx = cand[t];
      var ok = true;
      for (var b2 = 0; b2 < buildings.length; b2++) {
        var nb = neighbors(buildings[b2].cell, n).filter(function (x) { return x !== cIdx && !bSet[x] && blocks.indexOf(x) === -1; });
        if (nb.length === 0) ok = false;
      }
      if (ok) blocks.push(cIdx);
    }
    var blocked = {}; blocks.forEach(function (c) { blocked[c] = true; });

    function buildNetwork() {
      var free = function (c) { return !bSet[c] && !blocked[c]; };
      var b0nb = shuffle(neighbors(buildings[0].cell, n).filter(free), rnd);
      var root = b0nb[0];
      if (root == null) return null;
      /* BFS across free tiles from root; remember the parent so paths are connected */
      var parent = {}; parent[root] = -1;
      var order = [root];
      for (var q = 0; q < order.length; q++) {
        var cur = order[q];
        var nbs = neighbors(cur, n);
        for (var m = 0; m < nbs.length; m++) {
          var nb2 = nbs[m];
          if (free(nb2) && parent[nb2] === undefined) { parent[nb2] = cur; order.push(nb2); }
        }
      }
      var connCell = {}; connCell[buildings[0].cell] = root;
      for (var ci = 0; ci < order.length; ci++) {
        for (var bi = 0; bi < buildings.length; bi++) {
          if (connCell[buildings[bi].cell] === undefined && neighbors(order[ci], n).indexOf(buildings[bi].cell) !== -1) connCell[buildings[bi].cell] = order[ci];
        }
      }
      for (var b3 = 0; b3 < buildings.length; b3++) if (connCell[buildings[b3].cell] === undefined) return null;
      /* network = every BFS tile needed to reach all buildings, plus enough tiles for the sources */
      var need = {};
      buildings.forEach(function (b) {
        var c2 = connCell[b.cell];
        while (c2 !== undefined && c2 !== -1) { need[c2] = true; c2 = parent[c2]; }
      });
      var src = srcOf(weather);
      var cap = capOf(src, weather);
      var kSrc = Math.max(1, Math.ceil(demand / cap));
      var net = order.filter(function (c) { return need[c]; });
      for (var oi = 0; oi < order.length && net.length < kSrc; oi++) { if (!need[order[oi]]) { net.push(order[oi]); need[order[oi]] = true; } }
      if (net.length < kSrc) return null;
      /* sources on the first tiles of the network (root first), the rest are wires */
      var solution = [];
      for (var ni = 0; ni < net.length; ni++) solution.push({ tool: ni < kSrc ? src : 'wire', cell: net[ni] });
      return { solution: solution, kSrc: kSrc, net: net };
    }
    var built = buildNetwork();
    if (!built) {
      blocks = []; blocked = {};
      built = buildNetwork();
      if (!built) { blocks = []; blocked = {}; built = buildNetwork(); }
    }
    var src = srcOf(weather);
    var kSrc = built ? built.kSrc : 1;
    var net = built ? built.net : [];
    var solution = built ? built.solution : [];
    var wiresInNet = net.length - kSrc;
    var inv = {};
    inv[src] = kSrc + 1;
    inv.wire = Math.max(0, wiresInNet) + 2;

    var bNames = buildings.map(function (b) { return b.name.toLowerCase(); });
    var weatherLine = WEATHER[weather].line;
    return {
      qaId: 'seg-' + band + '-0' + (i + 1),
      n: n, weather: weather, demand: demand,
      buildings: buildings, blocks: blocks,
      inv: inv, src: src, solution: solution,
      prompt: WEATHER[weather].label + ' day! Light up the ' + bNames.join(' and ') + ' with clean energy.',
      hint: 'Tip: tap ' + LABELS[src] + ' then a free square right next to the ' + bNames[0] + '. Join every building side-by-side with wires. ' + weatherLine
    };
  }

  var ROUNDS = {};
  Object.keys(SPEC).forEach(function (band) {
    ROUNDS[band] = [];
    for (var i = 0; i < 5; i++) ROUNDS[band].push(makeRound(band, i));
  });

  /* ---------- inline SVG artwork (no emoji graphics) ---------- */
  function svgWeather(kind) {
    if (kind === 'sun') return '<svg viewBox="0 0 64 64" class="solar-wx-svg" aria-hidden="true"><circle cx="32" cy="32" r="14" fill="#FFD54F"/><g stroke="#FFB300" stroke-width="4" stroke-linecap="round"><line x1="32" y1="6" x2="32" y2="14"/><line x1="32" y1="50" x2="32" y2="58"/><line x1="6" y1="32" x2="14" y2="32"/><line x1="50" y1="32" x2="58" y2="32"/><line x1="14" y1="14" x2="20" y2="20"/><line x1="44" y1="44" x2="50" y2="50"/><line x1="14" y1="50" x2="20" y2="44"/><line x1="44" y1="20" x2="50" y2="14"/></g></svg>';
    if (kind === 'cloud') return '<svg viewBox="0 0 64 64" class="solar-wx-svg" aria-hidden="true"><circle cx="40" cy="22" r="9" fill="#FFE082"/><path d="M14 44a10 10 0 0 1 10-10 12 12 0 0 1 23 3 8 8 0 0 1 1 15H16a8 8 0 0 1-2-8z" fill="#DCE9F5"/></svg>';
    if (kind === 'wind') return '<svg viewBox="0 0 64 64" class="solar-wx-svg" aria-hidden="true"><g stroke="#7FC8F8" stroke-width="4" stroke-linecap="round" fill="none"><path d="M8 22h26a5 5 0 1 0-5-5"/><path d="M8 34h38a5 5 0 1 1-5 5"/><path d="M12 46h20a5 5 0 1 1-5 5"/></g></svg>';
    return '<svg viewBox="0 0 64 64" class="solar-wx-svg" aria-hidden="true"><path d="M42 12a20 20 0 1 0 10 34A16 16 0 0 1 42 12z" fill="#C9D6F2"/><g fill="#FFD54F"><circle cx="16" cy="14" r="2"/><circle cx="50" cy="48" r="2"/><circle cx="12" cy="48" r="1.6"/></g></svg>';
  }
  function svgBuilding(kind, on) {
    var win = on ? '#FFD54F' : '#C7D5E4';
    var glow = on ? '<circle cx="32" cy="30" r="26" fill="#FFE082" opacity=".28"/>' : '';
    var body = '';
    if (kind === 'house') body = '<rect x="16" y="30" width="32" height="24" rx="4" fill="#FFE3C2"/><path d="M12 32L32 16l20 16z" fill="#FF91B5"/><rect x="22" y="38" width="8" height="8" rx="2" fill="' + win + '"/><rect x="36" y="38" width="8" height="8" rx="2" fill="' + win + '"/>';
    else if (kind === 'school') body = '<rect x="14" y="26" width="36" height="28" rx="4" fill="#FFE3C2"/><path d="M32 14l20 12H12z" fill="#64B5F6"/><rect x="18" y="36" width="7" height="7" rx="2" fill="' + win + '"/><rect x="28" y="36" width="7" height="7" rx="2" fill="' + win + '"/><rect x="38" y="36" width="7" height="7" rx="2" fill="' + win + '"/><rect x="28" y="47" width="8" height="7" rx="2" fill="#C98B5A"/>';
    else if (kind === 'hospital') body = '<rect x="14" y="24" width="36" height="30" rx="4" fill="#E8F6FF"/><rect x="28" y="30" width="8" height="18" rx="2" fill="#FF7FA8"/><rect x="23" y="35" width="18" height="8" rx="2" fill="#FF7FA8"/><rect x="18" y="44" width="6" height="6" rx="2" fill="' + win + '"/><rect x="40" y="44" width="6" height="6" rx="2" fill="' + win + '"/>';
    else body = '<rect x="14" y="28" width="36" height="26" rx="4" fill="#E9E1FF"/><path d="M12 28L32 14l20 14z" fill="#B6A0F5"/><rect x="18" y="36" width="7" height="7" rx="2" fill="' + win + '"/><rect x="28" y="36" width="7" height="7" rx="2" fill="' + win + '"/><rect x="38" y="36" width="7" height="7" rx="2" fill="' + win + '"/><rect x="27" y="47" width="10" height="7" rx="2" fill="#C98B5A"/>';
    return '<svg viewBox="0 0 64 64" class="solar-tile-svg" aria-hidden="true">' + glow + body + '</svg>';
  }
  function svgTile(tool) {
    if (tool === 'solar') return '<svg viewBox="0 0 64 64" class="solar-tile-svg" aria-hidden="true"><circle cx="48" cy="14" r="8" fill="#FFD54F"/><rect x="8" y="20" width="48" height="32" rx="6" fill="#4AA3E8"/><g stroke="#DDF1FF" stroke-width="2.5"><line x1="24" y1="22" x2="24" y2="50"/><line x1="40" y1="22" x2="40" y2="50"/><line x1="10" y1="36" x2="54" y2="36"/></g><rect x="8" y="48" width="48" height="4" rx="2" fill="#2E86C8"/></svg>';
    if (tool === 'wind') return '<svg viewBox="0 0 64 64" class="solar-tile-svg" aria-hidden="true"><rect x="29" y="28" width="6" height="28" rx="3" fill="#9FB3C8"/><circle cx="32" cy="28" r="5" fill="#5A6C85"/><g fill="#7FC8F8"><path d="M32 24C32 10 38 8 42 10c2 6-4 12-10 14z"/><path d="M35 31c12-5 19-1 20 4-5 4-14 3-20-4z"/><path d="M29 31c-12-5-19-1-20 4 5 4 14 3 20-4z"/></g></svg>';
    if (tool === 'battery') return '<svg viewBox="0 0 64 64" class="solar-tile-svg" aria-hidden="true"><rect x="14" y="14" width="36" height="42" rx="8" fill="#75DCC1"/><rect x="24" y="8" width="16" height="8" rx="3" fill="#3CAE8F"/><path d="M35 20l-10 16h8l-4 14 12-18h-8z" fill="#FFFFFF"/></svg>';
    return '<svg viewBox="0 0 64 64" class="solar-tile-svg" aria-hidden="true"><line x1="32" y1="6" x2="32" y2="58" stroke="#FFB300" stroke-width="7" stroke-linecap="round"/><circle cx="32" cy="32" r="7" fill="#FFFFFF" stroke="#FFB300" stroke-width="4"/></svg>';
  }

  window.W5BGame.boot({
    id: 'solar-energy-grid', no: '06', world: 'future', title: 'Solar Energy Grid',
    mascot: 'char-bemong.jpg', mascotName: 'Bemong',
    kicker: 'FUTURE LAB · CLEAN ENERGY · BUILD A POWER GRID',
    sub: 'Place solar panels, wind turbines, batteries and wires so clean power reaches every building.',
    mascotLine: '“Energy travels from a power source through wires that touch side-by-side! Connect every building to light it up.”',
    bandNotes: {
      baby: '3×3 · 1 building · sunny & cloudy',
      kids: '4×4 · 2 buildings · sun, cloud, wind',
      junior: '5×5 · 3 buildings · adds night + battery',
      explorer: '5×5 · 3 buildings · rocks + night',
    },
    howTo: [
      'Read the weather at the top: it tells you how much power each source makes.',
      'Tap a tool (solar panel, wind turbine, battery or wire), then tap a free square on the grid.',
      'Power flows side-by-side. A building lights up when it touches a wire or source that is connected to a power source.',
      'Tap 🧽 Erase and then a tile to remove it. Nothing is lost — try as many plans as you like.'
    ],
    factNote: 'Energy fact: solar panels make power from sunlight and wind turbines from moving air. Batteries store power for night time.',
    badge: 'Grid Engineer',
    completeFact: function () { return 'Clean energy travels from sun or wind, through wires, to a battery and up to every building — that is a power grid!'; },
    rounds: function (band) { return ROUNDS[band]; },
    render: function (ctx) {
      var round = ctx.round;
      var n = round.n;
      var placed = {};
      var inv = {};
      Object.keys(round.inv).forEach(function (k) { inv[k] = round.inv[k]; });
      var tool = round.src;
      var solved = false;

      var bx = {};
      round.buildings.forEach(function (b) { bx[b.cell] = b; });
      var isBlock = {};
      round.blocks.forEach(function (c) { isBlock[c] = true; });

      ctx.stage.innerHTML =
        '<div class="solar-wrap">' +
          '<div class="solar-head">' +
            '<span class="solar-weather" id="solarWeather">' + svgWeather(WEATHER[round.weather].svg) + '<span><b>' + ctx.esc(WEATHER[round.weather].label) + '</b><br>' + ctx.esc(WEATHER[round.weather].line) + '</span></span>' +
            '<span class="solar-readout" id="solarReadout" aria-live="polite"></span>' +
          '</div>' +
          '<div class="solar-grid card-flat" id="solarGrid" style="--cols:' + n + '" aria-label="Town power grid ' + n + ' by ' + n + '"></div>' +
          '<div class="solar-tools" id="solarTools" role="group" aria-label="Energy tools"></div>' +
          '<p class="solar-status" id="solarStatus" role="status"></p>' +
        '</div>';

      var gridEl = document.getElementById('solarGrid');
      var toolsEl = document.getElementById('solarTools');
      var readoutEl = document.getElementById('solarReadout');
      var statusEl = document.getElementById('solarStatus');

      function state() {
        var cond = {};
        Object.keys(placed).forEach(function (k) { cond[k] = placed[k]; });
        var seen = {};
        var capTotal = 0, powered = 0;
        var flags = {};
        Object.keys(cond).forEach(function (k) {
          var start = +k;
          if (seen[start]) return;
          var comp = [], cap = 0;
          var queue = [start]; seen[start] = true;
          while (queue.length) {
            var cur = queue.shift(); comp.push(cur);
            cap += capOf(cond[cur], round.weather);
            neighbors(cur, n).forEach(function (nb) {
              if (cond[nb] && !seen[nb]) { seen[nb] = true; queue.push(nb); }
            });
          }
          var inComp = {}; comp.forEach(function (c) { inComp[c] = true; });
          var bCount = 0, bCells = [];
          round.buildings.forEach(function (b) {
            if (flags[b.cell] !== undefined) return;
            var touches = neighbors(b.cell, n).some(function (nb) { return inComp[nb]; });
            if (touches) { bCount += 1; bCells.push(b.cell); }
          });
          var use = Math.min(cap, bCount);
          capTotal += cap;
          powered += use;
          for (var x = 0; x < bCells.length && x < use; x++) flags[bCells[x]] = true;
          for (var y = use; y < bCells.length; y++) flags[bCells[y]] = false;
        });
        return { cap: capTotal, powered: powered, flags: flags };
      }

      function renderGrid(st) {
        var html = '';
        for (var i = 0; i < n * n; i++) {
          var r = Math.floor(i / n), c = i % n;
          if (bx[i]) {
            var on = !!st.flags[i];
            html += '<div class="solar-cell is-building' + (on ? ' is-on' : '') + '" role="img" data-building="' + r + ',' + c + '" aria-label="' + ctx.esc(bx[i].name) + (on ? ', powered' : ', needs power') + '">' + svgBuilding(bx[i].kind, on) + '</div>';
          } else if (isBlock[i]) {
            html += '<div class="solar-cell is-rock" role="img" aria-label="Rock, cannot build here"><svg viewBox="0 0 64 64" class="solar-tile-svg" aria-hidden="true"><path d="M10 50l10-22 14 8 8-14 12 28z" fill="#B8C4D2"/><path d="M20 28l14 8 8-14" stroke="#FFFFFF" stroke-width="2" fill="none" opacity=".5"/></svg></div>';
          } else {
            var t = placed[i];
            html += '<button class="solar-cell' + (t ? ' has-tile is-on' : '') + '" type="button" data-cell="' + r + ',' + c + '" aria-label="' + (t ? LABELS[t] + ' at row ' + (r + 1) + ' column ' + (c + 1) : 'Free square at row ' + (r + 1) + ' column ' + (c + 1)) + '">' +
              (t ? '<span class="anim-pop" aria-hidden="true">' + svgTile(t) + '</span>' : '<span class="solar-empty" aria-hidden="true">＋</span>') + '</button>';
          }
        }
        gridEl.innerHTML = html;
        Array.prototype.forEach.call(gridEl.querySelectorAll('button.solar-cell'), function (b) {
          b.addEventListener('click', function () {
            if (solved) return;
            var parts = b.getAttribute('data-cell').split(',');
            var idx = parseInt(parts[0], 10) * n + parseInt(parts[1], 10);
            placeAt(idx);
          });
        });
      }

      function renderTools() {
        var html = '';
        if (tool === 'erase') html += '';
        ['solar', 'wind', 'battery'].forEach(function (id) {
          if (inv[id] === undefined) return;
          html += toolBtn(id, inv[id]);
        });
        if (inv.wire !== undefined) html += toolBtn('wire', inv.wire);
        html += '<button class="solar-tool solar-tool--erase' + (tool === 'erase' ? ' is-on' : '') + '" type="button" data-tool="erase" aria-pressed="' + (tool === 'erase' ? 'true' : 'false') + '"><span class="solar-tool-icon" aria-hidden="true">🧽</span><span class="solar-tool-name">Erase</span><span class="solar-tool-count">tap a tile</span></button>';
        toolsEl.innerHTML = html;
        Array.prototype.forEach.call(toolsEl.querySelectorAll('.solar-tool'), function (b) {
          b.addEventListener('click', function () {
            if (solved) return;
            var id = b.getAttribute('data-tool');
            if (id !== 'erase' && inv[id] <= 0) { ctx.note('No more ' + LABELS[id] + ' left. Tap Erase to take one back. Try another tool.'); return; }
            tool = id;
            ctx.sfx('tap');
            renderTools();
          });
        });
      }
      function toolBtn(id, count) {
        var on = tool === id;
        return '<button class="solar-tool' + (on ? ' is-on' : '') + (count <= 0 ? ' is-empty' : '') + '" type="button" data-tool="' + id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
          '<span class="solar-tool-icon" aria-hidden="true">' + svgTile(id) + '</span>' +
          '<span class="solar-tool-name">' + LABELS[id] + '</span>' +
          '<span class="solar-tool-count">×' + count + '</span></button>';
      }

      function placeAt(idx) {
        if (bx[idx] || isBlock[idx]) return;
        if (tool === 'erase') {
          if (!placed[idx]) { ctx.note('Tap a tile you placed to remove it.'); return; }
          inv[placed[idx]] = (inv[placed[idx]] || 0) + 1;
          delete placed[idx];
          ctx.sfx('tap');
        } else {
          if (placed[idx] === tool) return;
          if (inv[tool] <= 0) { ctx.note('No more ' + LABELS[tool] + ' left. Tap Erase to take one back.'); return; }
          if (placed[idx]) inv[placed[idx]] = (inv[placed[idx]] || 0) + 1;
          placed[idx] = tool;
          inv[tool] -= 1;
          ctx.sfx('pop');
        }
        var st = state();
        renderGrid(st);
        renderTools();
        readoutEl.innerHTML = 'Power <b>' + st.powered + ' / ' + round.demand + '</b> · Grid capacity ' + st.cap;
        if (st.powered >= round.demand) {
          solved = true;
          statusEl.textContent = '⚡ Every building is powered!';
          ctx.stage.classList.add('is-done');
          ctx.sfx('correct');
          ctx.complete({ praise: 'Every building is powered! ⚡', delay: 1000 });
        } else {
          statusEl.textContent = st.cap === 0 ? 'This weather makes no power from that source — try another tool.' : (st.powered > 0 ? 'Some power is flowing. Keep connecting!' : '');
        }
      }

      renderTools();
      var st0 = state();
      renderGrid(st0);
      readoutEl.innerHTML = 'Power <b>' + st0.powered + ' / ' + round.demand + '</b> · Grid capacity ' + st0.cap;

      window.W5_QA = {
        solution: function () { return { n: n, placements: round.solution.map(function (s) { return { tool: s.tool, r: Math.floor(s.cell / n), c: s.cell % n }; }) }; },
        state: state
      };
    }
  });
})();
