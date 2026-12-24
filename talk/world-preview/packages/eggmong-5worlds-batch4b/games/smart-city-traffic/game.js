/* ============================================================
   18 · Smart City Traffic — Future Lab
   Real mechanic: plan a traffic light timing schedule.
   Each time block is switched between North-South green and East-West green.
   ▶ Start the day runs a queue simulation:
     · Green serves up to `cap` waiting cars of that direction.
     · Walkers at the crosswalk cross when North-South is green (the side
       street is red).
     · Cars and walkers that are not served wait in a queue for the next block.
   All cars and walkers served = smooth day. A jam only explains, never punishes.
   ============================================================ */
(function () {
  'use strict';

  function B(ns, ew, walk) {
    var o = { ns: ns || 0, ew: ew || 0, walk: walk ? 1 : 0 };
    return o;
  }
  var BAND_CFG = {
    baby: {
      cap: 3, blocks: 3,
      rounds: [
        [B(2, 0), B(0, 2), B(1, 0)],
        [B(0, 1), B(3, 0), B(0, 2)],
        [B(1, 1), B(0, 2), B(2, 0)],
        [B(1, 1), B(1, 1), B(2, 0)],
        [B(0, 2), B(0, 1), B(3, 0)]
      ]
    },
    kids: {
      cap: 3, blocks: 4,
      rounds: [
        [B(2, 0), B(0, 2), B(1, 0, 1), B(0, 1)],
        [B(1, 1), B(0, 2), B(2, 0, 1), B(1, 0)],
        [B(3, 0), B(0, 2, 1), B(0, 1), B(1, 0)],
        [B(2, 1), B(1, 0, 1), B(0, 3), B(0, 1)],
        [B(1, 0, 1), B(0, 2), B(3, 0, 1), B(0, 1)]
      ]
    },
    junior: {
      cap: 2, blocks: 4,
      rounds: [
        [B(0, 3, 1), B(1, 2), B(0, 1), B(1, 0, 1)],
        [B(2, 1), B(0, 1, 1), B(1, 0), B(0, 2)],
        [B(1, 1), B(0, 1), B(1, 0, 1), B(2, 0, 1)],
        [B(1, 1), B(0, 1, 1), B(3, 0), B(1, 0)],
        [B(0, 2), B(0, 1), B(2, 0, 1), B(1, 0)]
      ]
    },
    explorer: {
      cap: 2, blocks: 5,
      rounds: [
        [B(2, 0, 1), B(3, 0), B(0, 2, 1), B(2, 0), B(1, 0)],
        [B(0, 2, 1), B(3, 0, 1), B(2, 0), B(1, 1), B(0, 1)],
        [B(1, 0), B(2, 0), B(2, 0, 1), B(1, 1, 1), B(0, 1)],
        [B(1, 0, 1), B(2, 1), B(1, 1), B(1, 0, 1), B(0, 1)],
        [B(1, 0), B(0, 2, 1), B(0, 2), B(2, 0, 1), B(2, 0)]
      ]
    }
  };

  function simulate(blocks, cap, phases) {
    var qns = 0, qew = 0, qw = 0;
    var log = [];
    for (var i = 0; i < blocks.length; i++) {
      var b = blocks[i];
      qns += b.ns; qew += b.ew; qw += b.walk;
      var ph = phases[i];
      var served = 0, walked = 0;
      if (ph === 'ns') {
        served = Math.min(cap, qns); qns -= served;
        walked = qw; qw = 0;
      } else {
        served = Math.min(cap, qew); qew -= served;
      }
      log.push({ block: i, phase: ph, served: served, walked: walked, qns: qns, qew: qew, qw: qw });
    }
    return { ok: qns === 0 && qew === 0 && qw === 0, qns: qns, qew: qew, qw: qw, log: log };
  }

  function findSolutions(blocks, cap) {
    var n = blocks.length, res = [];
    for (var mask = 0; mask < (1 << n); mask++) {
      var ph = [];
      for (var k = 0; k < n; k++) ph.push(((mask >> k) & 1) === 0 ? 'ns' : 'ew');
      if (simulate(blocks, cap, ph).ok) res.push(ph);
    }
    return res;
  }

  function buildRound(band, idx) {
    var cfg = BAND_CFG[band];
    var blocks = cfg.rounds[idx];
    var sols = findSolutions(blocks, cfg.cap);
    var sol = sols.length ? sols[idx % sols.length] : blocks.map(function (_, i) { return 'ns'; });
    var totalNS = 0, totalEW = 0, totalW = 0;
    blocks.forEach(function (b) { totalNS += b.ns; totalEW += b.ew; totalW += b.walk; });
    return {
      qaId: 'sct-' + band + '-0' + (idx + 1),
      blocks: blocks, cap: cfg.cap, solution: sol,
      prompt: 'Plan the traffic lights! ' + blocks.length + ' time blocks, green serves ' + cfg.cap + ' cars at a time. Get every car and walker across with no jam.',
      hint: 'Walkers cross only when the North-South light is green. If a block has more cars than ' + cfg.cap + ', the extra cars wait for the next green — make sure a green for them comes later!'
    };
  }

  var ROUNDS = {};
  ['baby', 'kids', 'junior', 'explorer'].forEach(function (b) {
    ROUNDS[b] = [];
    for (var i = 0; i < 5; i++) ROUNDS[b].push(buildRound(b, i));
  });

  /* ---------- SVG art ---------- */
  function carSvg(color) {
    return '<svg viewBox="0 0 28 18" class="sct-car" aria-hidden="true"><rect x="2" y="4" width="24" height="10" rx="4" fill="' + color + '"/>' +
      '<rect x="7" y="6" width="7" height="6" rx="2" fill="#FFFFFF" opacity="0.8"/>' +
      '<circle cx="7" cy="15" r="2.2" fill="#5A6C85"/><circle cx="21" cy="15" r="2.2" fill="#5A6C85"/></svg>';
  }
  function walkerSvg() {
    return '<svg viewBox="0 0 20 24" class="sct-walker" aria-hidden="true"><circle cx="10" cy="4.5" r="3.2" fill="#7A5BC8"/>' +
      '<path d="M10 8 L10 15 M10 15 L5 22 M10 15 L15 22 M5 11 L15 11" fill="none" stroke="#7A5BC8" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  function lightSvg(phase) {
    var nsOn = phase === 'ns';
    return '<svg viewBox="0 0 34 52" class="sct-light" aria-hidden="true">' +
      '<rect x="3" y="2" width="28" height="48" rx="9" fill="#3E4C63"/>' +
      '<circle cx="17" cy="12" r="4.6" fill="' + (nsOn ? '#FFD54F' : '#5A6C85') + '"/>' +
      '<circle cx="17" cy="26" r="4.6" fill="' + (!nsOn ? '#FFD54F' : '#5A6C85') + '"/>' +
      '<circle cx="17" cy="40" r="4.6" fill="' + (nsOn ? '#34C77B' : '#8E5A3A') + '"/>' +
      '</svg>';
  }
  function phaseIcon(phase) {
    if (phase === 'ns') {
      return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 4 L12 20 M12 4 L7 9 M12 4 L17 9 M12 20 L7 15 M12 20 L17 15" fill="none" stroke="#2E86C8" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 12 L20 12 M4 12 L9 7 M4 12 L9 17 M20 12 L15 7 M20 12 L15 17" fill="none" stroke="#C96A1B" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  window.W4BGame.boot({
    id: 'smart-city-traffic', no: '18', world: 'future', title: 'Smart City Traffic',
    mascot: 'char-qumong.jpg', mascotName: 'Qumong',
    kicker: 'FUTURE LAB · SMART CITY · TRAFFIC SIGNAL TIMING',
    sub: 'Toggle the traffic light phase (North-South vs East-West) for each time block so toy cars and crosswalk walkers get through with no jams.',
    mascotLine: '“Green light is a turn! North-South green lets the up-down cars go and the walkers cross. East-West green lets the side-street cars go.”',
    bandNotes: {
      baby: '3 blocks · green serves 3 cars · no walkers',
      kids: '4 blocks · serves 3 cars · 1 walker block',
      junior: '4 blocks · serves 2 cars · walker blocks & queues',
      explorer: '5 blocks · serves 2 cars · 2–3 walker blocks'
    },
    howTo: [
      'Tap a time block to switch its light: North-South green (blue ↕) or East-West green (orange ↔).',
      'North-South green serves up to the capacity of up-down cars and lets crosswalk walkers cross.',
      'East-West green serves side-street cars. Walkers wait for the next North-South green.',
      'Cars that do not fit wait in a queue for the next block. Tap ▶ Start the day — a jam only gives a hint!'
    ],
    factNote: 'Traffic fact: traffic engineers time each signal phase so every direction gets a green turn and people get a safe time to walk across.',
    badge: 'Traffic Planner',
    completeFact: function () { return 'A traffic signal controller runs a timing plan: green gives one road a turn while the other waits at red, and walkers get their own safe walk time.'; },
    rounds: function (band) { return ROUNDS[band]; },
    render: function (ctx) {
      var round = ctx.round;
      var phases = round.blocks.map(function () { return 'ns'; });
      var solved = false;
      var lastSim = null;

      function blockHtml(i) {
        var b = round.blocks[i];
        var ph = phases[i];
        var cars = '';
        if (b.ns) cars += '<span class="sct-tag sct-tag--ns">' + carSvg('#64B5F6') + ' ' + b.ns + '</span>';
        if (b.ew) cars += '<span class="sct-tag sct-tag--ew">' + carSvg('#FFB477') + ' ' + b.ew + '</span>';
        if (b.walk) cars += '<span class="sct-tag sct-tag--walk">' + walkerSvg() + ' ' + b.walk + '</span>';
        var res = '';
        if (lastSim) {
          var lg = lastSim.log[i];
          var bits = [];
          if (lg.served) bits.push('✓ ' + lg.served + ' car' + (lg.served > 1 ? 's' : ''));
          if (lg.walked) bits.push('🚶 crossed');
          if (!bits.length) bits.push('–');
          res = '<span class="sct-out">' + bits.join(' · ') + '</span>';
        }
        return '<button type="button" class="sct-block sct-block--' + ph + '" data-block="' + i + '" data-phase="' + ph + '" aria-pressed="' + (ph === 'ns' ? 'true' : 'false') + '" aria-label="Time block ' + (i + 1) + ': ' + (ph === 'ns' ? 'North-South green' : 'East-West green') + '. Tap to switch.">' +
          '<span class="sct-bhead"><b>Block ' + (i + 1) + '</b>' + lightSvg(ph) + '</span>' +
          '<span class="sct-phase">' + phaseIcon(ph) + (ph === 'ns' ? 'N-S green' : 'E-W green') + '</span>' +
          '<span class="sct-needs">' + cars + '</span>' + res +
          '</button>';
      }
      function timelineHtml() { return round.blocks.map(function (_, i) { return blockHtml(i); }).join(''); }

      ctx.stage.innerHTML =
        '<div class="sct-wrap">' +
          '<div class="sct-head">' +
            '<span class="sct-gauge">🚦 Green serves <b>' + round.cap + '</b> cars / block</span>' +
            '<span class="sct-legend"><span class="sct-tag sct-tag--ns">↕ N-S</span> <span class="sct-tag sct-tag--ew">↔ E-W</span> <span class="sct-tag sct-tag--walk">🚶 walkers</span></span>' +
          '</div>' +
          '<div class="sct-timeline" id="sctTimeline" role="group" aria-label="Traffic light time blocks" style="--n:' + round.blocks.length + '">' + timelineHtml() + '</div>' +
          '<div class="sct-btns">' +
            '<button type="button" class="ctrl-btn ctrl-btn--primary" id="sctRunBtn">▶ Start the day</button>' +
            '<button type="button" class="ctrl-btn" id="sctResetBtn">↺ Reset lights</button>' +
          '</div>' +
          '<div class="sct-log" id="sctLog" hidden></div>' +
          '<p class="sr-status" id="sctStatus" role="status">Tap a block to switch its green light, then press Start the day!</p>' +
        '</div>';

      var tlEl = document.getElementById('sctTimeline');
      var statusEl = document.getElementById('sctStatus');
      var logEl = document.getElementById('sctLog');

      function paint() {
        tlEl.innerHTML = timelineHtml();
        if (lastSim) {
          logEl.hidden = false;
          var lines = lastSim.log.map(function (lg, i) {
            var phTxt = lg.phase === 'ns' ? 'North-South green' : 'East-West green';
            var s = 'Block ' + (i + 1) + ' · ' + phTxt + ': ';
            var bits = [];
            if (lg.served) bits.push(lg.served + ' car' + (lg.served > 1 ? 's' : '') + ' drove through');
            if (lg.walked) bits.push(lg.walked + ' walker' + (lg.walked > 1 ? 's' : '') + ' crossed');
            if (!bits.length) bits.push('nothing moved');
            if (lg.qns || lg.qew || lg.qw) {
              var waits = [];
              if (lg.qns) waits.push(lg.qns + ' N-S car' + (lg.qns > 1 ? 's' : ''));
              if (lg.qew) waits.push(lg.qew + ' E-W car' + (lg.qew > 1 ? 's' : ''));
              if (lg.qw) waits.push(lg.qw + ' walker' + (lg.qw > 1 ? 's' : ''));
              bits.push('waiting: ' + waits.join(', '));
            }
            s += bits.join('; ') + '.';
            return '<p class="sct-log-line">' + s + '</p>';
          }).join('');
          logEl.innerHTML = lines;
        } else {
          logEl.hidden = true;
        }
      }

      function runDay() {
        var sim = simulate(round.blocks, round.cap, phases);
        lastSim = sim;
        ctx.sfx('pop');
        paint();
        if (sim.ok) {
          if (solved) return;
          solved = true;
          statusEl.textContent = 'All clear! Every car and walker got through with no jam.';
          ctx.complete({ praise: 'Smooth traffic day! 🚦', delay: 1200 });
          return;
        }
        /* find the first block where something was waiting at the end */
        var firstWait = -1;
        for (var i = 0; i < sim.log.length; i++) {
          var lg = sim.log[i];
          if (lg.qns || lg.qew || lg.qw) { firstWait = i; break; }
        }
        var why = [];
        if (sim.qew) why.push(sim.qew + ' East-West car' + (sim.qew > 1 ? 's' : '') + ' still waiting');
        if (sim.qns) why.push(sim.qns + ' North-South car' + (sim.qns > 1 ? 's' : '') + ' still waiting');
        if (sim.qw) why.push(sim.qw + ' walker' + (sim.qw > 1 ? 's' : '') + ' still waiting to cross');
        var tip = firstWait >= 0 ? 'Look at Block ' + (firstWait + 1) + ' — try switching that light.' : 'Try switching one block’s light.';
        ctx.oops('Small jam at the end: ' + why.join(', ') + '. ' + tip + ' No penalty — press Start the day again!');
        statusEl.textContent = 'Jam! Adjust a block and run the day again.';
      }

      ctx.stage.addEventListener('click', function (ev) {
        if (solved || ctx.isLocked()) return;
        var t = ev.target;
        var blk = t.closest ? t.closest('.sct-block') : null;
        if (blk) {
          var i = parseInt(blk.getAttribute('data-block'), 10);
          phases[i] = phases[i] === 'ns' ? 'ew' : 'ns';
          lastSim = null;
          ctx.sfx('tap');
          paint();
          statusEl.textContent = 'Block ' + (i + 1) + ' is now ' + (phases[i] === 'ns' ? 'North-South' : 'East-West') + ' green.';
          return;
        }
        var runBtn = t.closest ? t.closest('#sctRunBtn') : null;
        if (runBtn) { runDay(); return; }
        var resetBtn = t.closest ? t.closest('#sctResetBtn') : null;
        if (resetBtn) {
          phases = round.blocks.map(function () { return 'ns'; });
          lastSim = null;
          ctx.sfx('slide');
          paint();
          statusEl.textContent = 'All lights back to North-South green. Plan again!';
        }
      });

      paint();

      window.W4B_QA = {
        solution: function () { return round.solution.slice(); },
        state: function () { return { phases: phases.slice(), done: solved }; },
        simulate: function (ph) { return simulate(round.blocks, round.cap, ph); }
      };
    }
  });
})();
