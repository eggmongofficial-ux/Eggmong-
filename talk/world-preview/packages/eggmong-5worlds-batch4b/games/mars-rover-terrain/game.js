/* ============================================================
   16 · Mars Rover Terrain — Future Lab
   Real mechanic: plan wheel commands on a Mars grid.
   Switch Drive / Climb, tap a direction to roll the rover, tap Scan on a
   science rock sample and Charge on a solar charging pad. Battery pips
   limit each step (Drive 1, Climb 2). No timer, no penalty.
   ============================================================ */
(function () {
  'use strict';

  var DIRS = ['up', 'down', 'left', 'right'];
  var DELTA = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
  var ARROW = { up: '▲', down: '▼', left: '◀', right: '▶' };

  var BAND_CFG = {
    baby: { cols: 4, rows: 4, minS: 2, maxS: 3, samples: 1, climbs: 0, extraCraters: 1, startB: 6, cap: 8, pad: false, seed: 4101 },
    kids: { cols: 5, rows: 4, minS: 3, maxS: 4, samples: 1, climbs: 1, extraCraters: 2, startB: 6, cap: 8, pad: false, seed: 4201 },
    junior: { cols: 5, rows: 5, minS: 4, maxS: 5, samples: 2, climbs: 1, extraCraters: 2, startB: 5, cap: 8, pad: true, seed: 4301 },
    explorer: { cols: 6, rows: 5, minS: 5, maxS: 6, samples: 2, climbs: 2, extraCraters: 3, startB: 5, cap: 8, pad: true, seed: 4401 }
  };

  function rngFrom(seed) {
    var s = (seed >>> 0) || 1;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function shuffleWith(arr, rnd) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function key(r, c) { return r + ',' + c; }

  function buildRound(band, idx) {
    var cfg = BAND_CFG[band];
    var rnd = rngFrom(cfg.seed + idx * 97);
    var L = cfg.minS + Math.floor(rnd() * (cfg.maxS - cfg.minS + 1));
    /* monotonic path from bottom-left: moves are only right and up */
    var maxUps = Math.min(cfg.rows - 1, L);
    var maxRights = Math.min(cfg.cols - 1, L);
    var ups = Math.max(L - maxRights, Math.min(maxUps, Math.round(L * (0.3 + rnd() * 0.4))));
    var rights = L - ups;
    if (rights > maxRights) { rights = maxRights; ups = L - rights; }
    if (ups > maxUps) { ups = maxUps; rights = L - ups; }
    var moves = [];
    for (var i = 0; i < ups; i++) moves.push('up');
    for (var j = 0; j < rights; j++) moves.push('right');
    moves = shuffleWith(moves, rnd);

    var start = { r: cfg.rows - 1, c: 0 };
    var cells = [{ r: start.r, c: start.c }];
    var cur = { r: start.r, c: start.c };
    for (var m = 0; m < moves.length; m++) {
      cur = { r: cur.r + DELTA[moves[m]][0], c: cur.c + DELTA[moves[m]][1] };
      cells.push(cur);
    }
    var pathKeys = {};
    cells.forEach(function (p) { pathKeys[key(p.r, p.c)] = true; });

    /* crater (Climb) cells along the path, never on start/finish */
    var inner = [];
    for (var k = 1; k < cells.length - 1; k++) inner.push(k);
    inner = shuffleWith(inner, rnd);
    var climbIdx = inner.slice(0, Math.min(cfg.climbs, inner.length)).sort(function (a, b) { return a - b; });
    var craters = {};
    climbIdx.forEach(function (ci) { craters[key(cells[ci].r, cells[ci].c)] = true; });

    /* samples at path positions */
    var sampleIdx = [];
    if (cfg.samples === 1) sampleIdx = [cells.length - 1];
    else sampleIdx = [Math.floor((cells.length - 1) / 2), cells.length - 1];
    var samples = {};
    sampleIdx.forEach(function (si) { samples[key(cells[si].r, cells[si].c)] = true; });

    /* cost prefix */
    var cost = cells.map(function (p, ci) { return ci === 0 ? 0 : (craters[key(p.r, p.c)] ? 2 : 1); });
    var prefix = [0];
    for (var c2 = 1; c2 < cells.length; c2++) prefix.push(prefix[c2 - 1] + cost[c2]);
    var totalCost = prefix[prefix.length - 1];

    /* solar pad on the path when the trip needs a charge */
    var pads = {};
    var padIdx = -1;
    if (cfg.pad) {
      for (var p2 = cells.length - 1; p2 >= 1; p2--) {
        if (prefix[p2] <= cfg.startB && (totalCost - prefix[p2]) <= cfg.cap) { padIdx = p2; break; }
      }
      if (padIdx > 0) pads[key(cells[padIdx].r, cells[padIdx].c)] = true;
    }

    /* build the solution: mode + move per step; scan on sample cells; charge on the pad */
    var actions = [];
    var battery = cfg.startB;
    var collected = 0;
    var okPath = true;
    for (var s = 0; s < moves.length; s++) {
      var dest = cells[s + 1];
      var isCrater = !!craters[key(dest.r, dest.c)];
      var stepCost = isCrater ? 2 : 1;
      if (battery < stepCost) {
        if (pads[key(cells[s].r, cells[s].c)]) { actions.push({ t: 'charge' }); battery = cfg.cap; }
        else { okPath = false; break; }
      }
      actions.push({ t: 'mode', v: isCrater ? 'climb' : 'drive' });
      actions.push({ t: 'move', v: moves[s] });
      battery -= stepCost;
      if (samples[key(dest.r, dest.c)]) { actions.push({ t: 'scan' }); collected++; }
    }
    /* if not finished and standing on a pad, still make sure every sample is scanned */
    if (okPath && collected < cfg.samples) okPath = false;

    /* fill fallback if a crafted path failed the battery check (very rare) */
    if (!okPath) {
      var safe = [];
      var b2 = cfg.startB;
      for (var q = 0; q < moves.length; q++) {
        var d2 = cells[q + 1];
        var cr = !!craters[key(d2.r, d2.c)];
        if (b2 < (cr ? 2 : 1)) break;
        safe.push({ t: 'mode', v: cr ? 'climb' : 'drive' });
        safe.push({ t: 'move', v: moves[q] });
        b2 -= cr ? 2 : 1;
        if (samples[key(d2.r, d2.c)]) safe.push({ t: 'scan' });
      }
      actions = safe;
    }

    /* a few decorative craters OFF the planned path (never on a cell the solution drives through) */
    var offPath = [];
    for (var rr = 0; rr < cfg.rows; rr++) for (var cc = 0; cc < cfg.cols; cc++) {
      if (!pathKeys[key(rr, cc)]) offPath.push({ r: rr, c: cc });
    }
    offPath = shuffleWith(offPath, rnd);
    var extraCount = 0;
    for (var e = 0; e < offPath.length && extraCount < cfg.extraCraters; e++) {
      var pp = offPath[e];
      var kk = key(pp.r, pp.c);
      if (!craters[kk] && !samples[kk] && !pads[kk]) { craters[kk] = true; extraCount++; }
    }

    var sampleCount = Object.keys(samples).length;
    return {
      qaId: 'mrt-' + band + '-0' + (idx + 1),
      cols: cfg.cols, rows: cfg.rows, start: start, craters: craters, pads: pads, samples: samples,
      sampleCount: sampleCount, startB: cfg.startB, cap: cfg.cap,
      prompt: 'Rover mission! ' + (sampleCount === 1 ? 'Reach the science rock sample and Scan it.' : 'Collect all ' + sampleCount + ' science rock samples.') + ' Watch the battery!',
      hint: 'Use Drive on flat ground (1 battery) and Climb on rocky craters (2 battery). Tap Charge when you stop on a solar pad, and tap Scan when you are on a rock sample.',
      qaSolution: actions
    };
  }

  var ROUNDS = {};
  ['baby', 'kids', 'junior', 'explorer'].forEach(function (b) {
    ROUNDS[b] = [];
    for (var i = 0; i < 5; i++) ROUNDS[b].push(buildRound(b, i));
  });

  /* ---------- SVG art ---------- */
  function roverSvg() {
    return '<svg viewBox="0 0 64 54" class="mrt-art mrt-rover-art" aria-hidden="true">' +
      '<rect x="8" y="22" width="48" height="18" rx="6" fill="#FFFFFF" stroke="#B9A9C8" stroke-width="2.4"/>' +
      '<rect x="14" y="27" width="14" height="8" rx="2" fill="#FFD54F"/>' +
      '<circle cx="46" cy="31" r="4" fill="#64B5F6"/>' +
      '<path d="M38 22 L38 12" stroke="#B9A9C8" stroke-width="2.6" stroke-linecap="round"/>' +
      '<circle cx="38" cy="9" r="4" fill="#FFB477" stroke="#FFFFFF" stroke-width="1.4"/>' +
      '<circle cx="16" cy="43" r="7" fill="#5A6C85"/><circle cx="16" cy="43" r="2.6" fill="#FFFFFF"/>' +
      '<circle cx="32" cy="43" r="7" fill="#5A6C85"/><circle cx="32" cy="43" r="2.6" fill="#FFFFFF"/>' +
      '<circle cx="48" cy="43" r="7" fill="#5A6C85"/><circle cx="48" cy="43" r="2.6" fill="#FFFFFF"/>' +
      '</svg>';
  }
  function craterSvg() {
    return '<svg viewBox="0 0 60 60" class="mrt-art" aria-hidden="true">' +
      '<ellipse cx="30" cy="36" rx="23" ry="15" fill="#F2C9A8"/>' +
      '<ellipse cx="30" cy="36" rx="15" ry="9" fill="#D99E79"/>' +
      '<path d="M12 34 Q20 22 26 28 Q32 20 38 28 Q44 24 48 34" fill="none" stroke="#C78460" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="24" cy="40" r="2.4" fill="#B87452"/><circle cx="37" cy="41" r="2" fill="#B87452"/>' +
      '</svg>';
  }
  function rockSvg() {
    return '<svg viewBox="0 0 60 60" class="mrt-art" aria-hidden="true">' +
      '<path d="M14 44 L21 30 L31 24 L42 30 L47 44 Z" fill="#C9B7D8"/>' +
      '<path d="M21 30 L31 24 L34 34 L25 38 Z" fill="#E7DDF2"/>' +
      '<path d="M8 45 L52 45" stroke="#D8CCE4" stroke-width="3" stroke-linecap="round"/>' +
      '</svg>';
  }
  function sampleSvg(scanned) {
    return '<svg viewBox="0 0 60 60" class="mrt-art" aria-hidden="true">' +
      '<path d="M13 45 L21 29 L31 22 L42 29 L48 45 Z" fill="' + (scanned ? '#BFE8D2' : '#B6C7F0') + '"/>' +
      '<path d="M21 29 L31 22 L35 33 L25 38 Z" fill="#FFFFFF" opacity="0.7"/>' +
      (scanned ? '<path d="M21 33 L28 40 L41 24" fill="none" stroke="#1E8E5A" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
        : '<path d="M31 8 L33 14 L39 16 L33 18 L31 24 L29 18 L23 16 L29 14 Z" fill="#FFD54F"/>') +
      '</svg>';
  }
  function padSvg() {
    return '<svg viewBox="0 0 60 60" class="mrt-art" aria-hidden="true">' +
      '<rect x="10" y="26" width="40" height="22" rx="7" fill="#5C8FD6"/>' +
      '<path d="M20 26 L24 46 M30 26 L30 46 M40 26 L36 46" stroke="#BFE0FF" stroke-width="2.4"/>' +
      '<circle cx="30" cy="14" r="7" fill="#FFD54F"/>' +
      '<path d="M30 5 L30 2 M21 9 L19 7 M39 9 L41 7" stroke="#FFD54F" stroke-width="2.6" stroke-linecap="round"/>' +
      '</svg>';
  }
  function arrowSvg(dir) {
    var rot = { up: 0, right: 90, down: 180, left: 270 }[dir];
    return '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" style="transform:rotate(' + rot + 'deg)">' +
      '<path d="M12 4 L12 20 M12 4 L6 10 M12 4 L18 10" fill="none" stroke="#34445C" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  window.W4BGame.boot({
    id: 'mars-rover-terrain', no: '16', world: 'future', title: 'Mars Rover Terrain',
    mascot: 'char-tamong.jpg', mascotName: 'Tamong',
    kicker: 'FUTURE LAB · MARS ROVER · BATTERY & TERRAIN',
    sub: 'Plan rover wheel commands — Drive, Climb, Scan and Charge — across rocky Mars craters and solar charging pads to reach the science rock samples.',
    mascotLine: '“Flat ground is a smooth Drive. Rocky craters need Climb. And don’t run out of battery — the solar pad fills it right up!”',
    bandNotes: {
      baby: '4×4 grid · 2–3 steps · 1 sample · Drive only',
      kids: '5×4 grid · 3–4 steps · 1 crater · 1 sample',
      junior: '5×5 grid · 4–5 steps · 2 samples · solar pad',
      explorer: '6×5 grid · 5–6 steps · 2 samples · 2 craters + solar pad'
    },
    howTo: [
      'Choose Drive (flat ground, 1 battery) or Climb (rocky crater, 2 battery).',
      'Tap the arrow buttons to roll one square. The battery pips go down.',
      'Stand on a rock sample and tap Scan to collect it.',
      'Stand on a solar pad and tap Charge to fill the battery. Reset starts the trip over.'
    ],
    factNote: 'Mars fact: rovers like Curiosity and Perseverance drive around craters to study different rocks — and they must make careful use of their power.',
    badge: 'Mars Rover Driver',
    completeFact: function () { return 'NASA landed Perseverance in Jezero Crater on February 18, 2021. The rover is collecting rock and soil samples for a future mission to bring back to Earth.'; },
    rounds: function (band) { return ROUNDS[band]; },
    render: function (ctx) {
      var round = ctx.round;
      var rover = { r: round.start.r, c: round.start.c };
      var battery = round.startB;
      var mode = 'drive';
      var scanned = {};
      var collected = 0;
      var solved = false;

      function cellHtml(r, c) {
        var k = key(r, c);
        var cls = 'mrt-cell';
        var art = '<span class="mrt-dunes" aria-hidden="true"></span>';
        var tag = '';
        if (round.craters[k]) { cls += ' is-crater'; art = craterSvg(); tag = '<span class="mrt-tag">Climb</span>'; }
        if (round.pads[k]) { cls += ' is-pad'; art = padSvg(); tag = '<span class="mrt-tag">Charge</span>'; }
        if (round.samples[k]) {
          cls += ' is-sample' + (scanned[k] ? ' is-scanned' : '');
          art = sampleSvg(!!scanned[k]);
          tag = '<span class="mrt-tag">' + (scanned[k] ? 'Scanned' : 'Scan') + '</span>';
        }
        if (rover.r === r && rover.c === c) { cls += ' has-rover'; art = roverSvg(); }
        return '<div class="' + cls + '" data-cell="' + k + '" data-kind="' + (round.samples[k] ? 'sample' : round.craters[k] ? 'crater' : round.pads[k] ? 'pad' : 'flat') + '" aria-label="row ' + (r + 1) + ' column ' + (c + 1) + '">' + art + tag + '</div>';
      }

      function gridHtml() {
        var h = '';
        for (var r = 0; r < round.rows; r++) for (var c = 0; c < round.cols; c++) h += cellHtml(r, c);
        return h;
      }

      function pipsHtml() {
        var h = '';
        for (var i = 0; i < round.cap; i++) h += '<i class="' + (i < battery ? 'on' : '') + '"></i>';
        return h;
      }

      ctx.stage.innerHTML =
        '<div class="mrt-wrap">' +
          '<div class="mrt-head">' +
            '<span class="mrt-gauge" aria-label="Battery">🔋 <b id="mrtBattery">' + battery + '</b> / ' + round.cap + '<span class="mrt-pips" id="mrtPips" aria-hidden="true">' + pipsHtml() + '</span></span>' +
            '<span class="mrt-samples" id="mrtSamples">🪨 Samples ' + collected + ' / ' + round.sampleCount + '</span>' +
          '</div>' +
          '<div class="mrt-grid" id="mrtGrid" role="img" aria-label="Mars terrain grid" style="--cols:' + round.cols + '">' + gridHtml() + '</div>' +
          '<div class="mrt-modes" role="group" aria-label="Driving mode">' +
            '<button type="button" class="mrt-mode is-on" data-mode="drive" aria-pressed="true">🛞 Drive <small>1 battery · flat</small></button>' +
            '<button type="button" class="mrt-mode" data-mode="climb" aria-pressed="false">🪨 Climb <small>2 battery · crater</small></button>' +
          '</div>' +
          '<div class="mrt-pad area">' +
            '<div class="mrt-dpad" role="group" aria-label="Rover direction">' +
              '<button type="button" class="mrt-dir mrt-dir--up" data-dir="up" aria-label="Move up">' + arrowSvg('up') + '</button>' +
              '<button type="button" class="mrt-dir mrt-dir--left" data-dir="left" aria-label="Move left">' + arrowSvg('left') + '</button>' +
              '<button type="button" class="mrt-dir mrt-dir--right" data-dir="right" aria-label="Move right">' + arrowSvg('right') + '</button>' +
              '<button type="button" class="mrt-dir mrt-dir--down" data-dir="down" aria-label="Move down">' + arrowSvg('down') + '</button>' +
            '</div>' +
            '<div class="mrt-actions">' +
              '<button type="button" class="mrt-act mrt-act--scan" id="mrtScanBtn">🔍 Scan</button>' +
              '<button type="button" class="mrt-act mrt-act--charge" id="mrtChargeBtn">☀️ Charge</button>' +
              '<button type="button" class="mrt-act mrt-act--reset" id="mrtResetBtn">↺ Reset</button>' +
            '</div>' +
          '</div>' +
          '<p class="sr-status" id="mrtStatus" role="status">Pick Drive or Climb, then tap an arrow to roll the rover.</p>' +
        '</div>';

      var statusEl = document.getElementById('mrtStatus');
      var gridEl = document.getElementById('mrtGrid');
      var battEl = document.getElementById('mrtBattery');
      var pipsEl = document.getElementById('mrtPips');
      var sampEl = document.getElementById('mrtSamples');

      function paint() {
        gridEl.innerHTML = gridHtml();
        battEl.textContent = String(battery);
        pipsEl.innerHTML = pipsHtml();
        sampEl.textContent = '🪨 Samples ' + collected + ' / ' + round.sampleCount;
        Array.prototype.forEach.call(ctx.stage.querySelectorAll('.mrt-mode'), function (b) {
          var on = b.getAttribute('data-mode') === mode;
          b.classList.toggle('is-on', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
      }

      function win() {
        if (solved) return;
        solved = true;
        statusEl.textContent = 'All samples collected! Mission complete.';
        ctx.sfx('correct');
        ctx.complete({ praise: 'Samples collected! 🚀', delay: 1100 });
      }

      ctx.stage.addEventListener('click', function (ev) {
        if (solved || ctx.isLocked()) return;
        var t = ev.target;
        var modeBtn = t.closest ? t.closest('.mrt-mode') : null;
        if (modeBtn) {
          mode = modeBtn.getAttribute('data-mode');
          ctx.sfx('tap');
          paint();
          statusEl.textContent = mode === 'climb' ? 'Climb mode ready for a rocky crater.' : 'Drive mode ready for flat ground.';
          return;
        }
        var dirBtn = t.closest ? t.closest('.mrt-dir') : null;
        if (dirBtn) {
          var dir = dirBtn.getAttribute('data-dir');
          var nr = rover.r + DELTA[dir][0], nc = rover.c + DELTA[dir][1];
          if (nr < 0 || nr >= round.rows || nc < 0 || nc >= round.cols) {
            ctx.note('That is the edge of the map. Try another direction.');
            return;
          }
          var k = key(nr, nc);
          var isCrater = !!round.craters[k];
          if (isCrater && mode !== 'climb') {
            ctx.oops('That rocky crater is steep! Switch to Climb mode, then tap the arrow again.');
            return;
          }
          if (!isCrater && mode === 'climb') {
            ctx.oops('Flat ground is smooth. Switch to Drive mode to save battery, then roll on.');
            return;
          }
          var cost = isCrater ? 2 : 1;
          if (battery < cost) {
            ctx.oops('Battery is too low for that step. Find a solar pad and tap Charge, or tap Reset to plan again.');
            return;
          }
          battery -= cost;
          rover = { r: nr, c: nc };
          ctx.sfx('step');
          paint();
          if (round.samples[k]) {
            if (!scanned[k]) statusEl.textContent = 'You found a science rock sample! Tap Scan to collect it.';
          } else if (round.pads[k]) {
            statusEl.textContent = 'Solar charging pad! Tap Charge to fill the battery.';
          } else if (isCrater) {
            statusEl.textContent = 'Climbed over a crater. Battery ' + battery + ' left.';
          } else {
            statusEl.textContent = 'Rolling along flat ground. Battery ' + battery + ' left.';
          }
          return;
        }
        var scanBtn = t.closest ? t.closest('#mrtScanBtn') : null;
        if (scanBtn) {
          var ck = key(rover.r, rover.c);
          if (!round.samples[ck]) {
            ctx.note('There is no rock sample on this square. Look for the sparkly sample square.');
            return;
          }
          if (scanned[ck]) { ctx.note('This sample is already scanned. Head for the next one!'); return; }
          scanned[ck] = true;
          collected += 1;
          ctx.sfx('coin');
          paint();
          statusEl.textContent = 'Rock sample scanned! ' + collected + ' of ' + round.sampleCount + ' collected.';
          if (collected >= round.sampleCount) win();
          return;
        }
        var chargeBtn = t.closest ? t.closest('#mrtChargeBtn') : null;
        if (chargeBtn) {
          var pk = key(rover.r, rover.c);
          if (!round.pads[pk]) {
            ctx.note('No solar pad here. Roll onto a blue solar charging square, then tap Charge.');
            return;
          }
          if (battery >= round.cap) { ctx.note('The battery is already full!'); return; }
          battery = round.cap;
          ctx.sfx('pop');
          paint();
          statusEl.textContent = 'Battery filled to ' + battery + '! Ready to roll.';
          return;
        }
        var resetBtn = t.closest ? t.closest('#mrtResetBtn') : null;
        if (resetBtn) {
          rover = { r: round.start.r, c: round.start.c };
          battery = round.startB;
          scanned = {};
          collected = 0;
          mode = 'drive';
          ctx.sfx('slide');
          paint();
          statusEl.textContent = 'Back at the start! Plan a new route.';
        }
      });

      paint();

      window.W4B_QA = {
        solution: function () { return round.qaSolution.slice(); },
        state: function () { return { r: rover.r, c: rover.c, battery: battery, collected: collected, mode: mode }; }
      };
    }
  });
})();
