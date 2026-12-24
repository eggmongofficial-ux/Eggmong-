/* ============================================================
   19 · Satellite Orbit Link — Future Lab
   Real mechanic: rotate dish antennas and relay satellites along a sky arc.
   Tap a dish / satellite node to turn its antenna clockwise one step.
   📡 Send signal checks the chain: Station A must aim at Relay 1, Relay 1 at
   Relay 2 ... and the last relay at Station B. A missed aim stops the beam
   with a gentle hint. No timer, no penalty.
   ============================================================ */
(function () {
  'use strict';

  var BAND_CFG = {
    baby: { relays: 1, steps: 6 },
    kids: { relays: 1, steps: 12 },
    junior: { relays: 2, steps: 12 },
    explorer: { relays: 3, steps: 12 }
  };
  var RELAY_POS = {
    1: [[200, 76], [152, 88], [248, 88], [176, 70], [224, 70]],
    2: [[128, 116], [272, 116], [112, 122], [288, 122], [136, 106], [264, 106]],
    3: [[98, 138], [200, 66], [302, 138], [88, 126], [200, 58], [312, 126]]
  };
  var NAMES = ['Station A', 'Relay 1', 'Relay 2', 'Relay 3', 'Station B'];

  function norm360(a) { a = a % 360; return a < 0 ? a + 360 : a; }
  function bearing(from, to) {
    var dx = to[0] - from[0], dy = to[1] - from[1];
    var deg = Math.atan2(dx, -dy) * 180 / Math.PI;
    return norm360(deg);
  }
  function round2(n) { return Math.round(n * 100) / 100; }

  function nodePositions(band, idx) {
    var cfg = BAND_CFG[band];
    var relays = cfg.relays;
    var table = RELAY_POS[relays];
    var roundCount = Math.max(1, Math.floor(table.length / relays));
    var base = (idx % roundCount) * relays;
    var nodes = [[36, 194]];
    for (var i = 0; i < relays; i++) nodes.push(table[base + i]);
    nodes.push([364, 194]);
    return nodes;
  }

  function buildRound(band, idx) {
    var cfg = BAND_CFG[band];
    var nodes = nodePositions(band, idx);
    var steps = cfg.steps;
    var stepDeg = 360 / steps;
    var aims = [], targets = [];
    for (var i = 0; i < nodes.length - 1; i++) {
      var b = bearing(nodes[i], nodes[i + 1]);
      var t = Math.round(b / stepDeg) % steps;
      targets.push(t);
      aims.push((t + 2 + (idx % 2)) % steps); /* start off-target so the player must turn it */
    }
    var names = [];
    for (var n = 0; n < nodes.length; n++) {
      if (n === 0) names.push('Station A');
      else if (n === nodes.length - 1) names.push('Station B');
      else names.push('Relay ' + n);
    }
    var chainTxt = names.join(' → ');
    return {
      qaId: 'sol-' + band + '-0' + (idx + 1),
      nodes: nodes, names: names, steps: steps, stepDeg: stepDeg,
      targets: targets, startAims: aims,
      prompt: 'Send the radio signal from Station A to Station B! Turn the ' + (nodes.length - 2) + ' relay satellite' + (nodes.length - 2 > 1 ? 's' : '') + ' and the Station A dish so the beam links cleanly.',
      hint: 'Chain: ' + chainTxt + '. Tap a dish or satellite to turn it clockwise one step, then press 📡 Send signal.'
    };
  }

  var ROUNDS = {};
  ['baby', 'kids', 'junior', 'explorer'].forEach(function (b) {
    ROUNDS[b] = [];
    for (var i = 0; i < 5; i++) ROUNDS[b].push(buildRound(b, i));
  });

  /* ---------- SVG art ---------- */
  function stationSvg(label, side) {
    return '<g>' +
      '<rect x="' + (side === 'l' ? 6 : 336) + '" y="170" width="58" height="40" rx="10" fill="#FFFFFF" stroke="#C9D8EA" stroke-width="2.4"/>' +
      '<rect x="' + (side === 'l' ? 14 : 344) + '" y="180" width="16" height="14" rx="4" fill="#FFE8D6"/>' +
      '<path d="M' + (side === 'l' ? 35 : 365) + ' 176 V164" stroke="#9FB4CC" stroke-width="3.4" stroke-linecap="round"/>' +
      '<circle cx="' + (side === 'l' ? 35 : 365) + '" cy="161" r="4" fill="#FFD54F"/>' +
      '</g>';
  }
  function dishSvg() {
    /* dish pointing up (0°); the wrapper span rotates it */
    return '<svg viewBox="0 0 64 64" class="sol-dish-svg" aria-hidden="true">' +
      '<circle cx="32" cy="32" r="27" fill="#FFFFFF" stroke="#D6E3F1" stroke-width="2.4"/>' +
      '<path d="M32 12 L32 30" stroke="#2E86C8" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M20 28 Q32 16 44 28 Q38 38 32 38 Q26 38 20 28 Z" fill="#64B5F6" stroke="#2E86C8" stroke-width="2"/>' +
      '<circle cx="32" cy="42" r="4" fill="#FFD54F"/>' +
      '<path d="M32 6 L32 10" stroke="#FF8A3D" stroke-width="3.4" stroke-linecap="round"/>' +
      '</svg>';
  }
  function satSvg() {
    return '<svg viewBox="0 0 64 64" class="sol-sat-svg" aria-hidden="true">' +
      '<rect x="8" y="24" width="14" height="16" rx="3" fill="#B6A0F5"/>' +
      '<rect x="42" y="24" width="14" height="16" rx="3" fill="#B6A0F5"/>' +
      '<rect x="24" y="18" width="16" height="28" rx="5" fill="#8E7BD6"/>' +
      '<circle cx="32" cy="32" r="4" fill="#FFD54F"/>' +
      '<path d="M32 18 L32 8" stroke="#2E86C8" stroke-width="3.4" stroke-linecap="round"/>' +
      '<circle cx="32" cy="7" r="3" fill="#FF8A3D"/>' +
      '</svg>';
  }
  function receiverSvg() {
    return '<svg viewBox="0 0 64 64" class="sol-dish-svg" aria-hidden="true">' +
      '<circle cx="32" cy="32" r="27" fill="#FFFFFF" stroke="#D6E3F1" stroke-width="2.4"/>' +
      '<path d="M32 14 L32 30" stroke="#34C77B" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M20 28 Q32 16 44 28 Q38 38 32 38 Q26 38 20 28 Z" fill="#75DCC1" stroke="#1E8E5A" stroke-width="2"/>' +
      '<path d="M24 46 L30 52 L42 40" fill="none" stroke="#1E8E5A" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>';
  }

  window.W4BGame.boot({
    id: 'satellite-orbit-link', no: '19', world: 'future', title: 'Satellite Orbit Link',
    mascot: 'char-shumong.jpg', mascotName: 'Shumong',
    kicker: 'FUTURE LAB · SATELLITE RELAY · SIGNAL PATH',
    sub: 'Rotate the Station A dish, the relay satellites and the Station B dish along the sky arc so the radio signal bounces cleanly from Station A to Station B.',
    mascotLine: '“Radio signals travel in straight lines! Each dish and satellite has to point at the next one in the chain, or the beam misses.”',
    bandNotes: {
      baby: '1 relay satellite · 6-step dial (60°)',
      kids: '1 relay satellite · 12-step dial (30°)',
      junior: '2 relay satellites · 12-step dial',
      explorer: '3 relay satellites · 12-step dial'
    },
    howTo: [
      'Look at the chain: Station A → relay satellites → Station B.',
      'Tap a dish or satellite to turn its antenna clockwise one step.',
      'Press 📡 Send signal to test the beam.',
      'If the beam stops at a node, that antenna needs to aim at the next one. Tap it again and re-send — no penalty!'
    ],
    factNote: 'Space fact: NASA uses relay satellites and big radio dishes to pass signals around the curve of the Earth so we can stay in contact with spacecraft.',
    badge: 'Signal Aligner',
    completeFact: function () { return 'A relay satellite receives a radio signal from one place and sends it on to another. Relay satellites help spacecraft and ground stations stay in contact around the curve of the Earth.'; },
    rounds: function (band) { return ROUNDS[band]; },
    render: function (ctx) {
      var round = ctx.round;
      var aims = round.startAims.slice();
      var solved = false;
      var lastMsg = '';

      function pct(v, total) { return (v / total * 100).toFixed(2) + '%'; }

      function nodesHtml() {
        var h = '';
        for (var i = 0; i < round.nodes.length; i++) {
          var p = round.nodes[i];
          var isRecv = i === round.nodes.length - 1;
          var deg = isRecv ? 0 : aims[i] * round.stepDeg;
          var label = round.names[i];
          if (isRecv) {
            h += '<div class="sol-node sol-node--recv" style="left:' + pct(p[0], 400) + ';top:' + pct(p[1], 240) + '" aria-hidden="true">' + receiverSvg() + '<span class="sol-nlabel">' + label + '</span></div>';
          } else {
            var art = i === 0 ? dishSvg() : satSvg();
            h += '<button type="button" class="sol-node sol-node--dial' + (i === 0 ? ' sol-node--station' : ' sol-node--sat') + '" data-node="' + i + '" style="left:' + pct(p[0], 400) + ';top:' + pct(p[1], 240) + '" aria-label="' + label + ' antenna aiming ' + Math.round(deg) + ' degrees. Tap to turn clockwise.">' +
              '<span class="sol-dish" style="transform:rotate(' + deg + 'deg)">' + art + '</span>' +
              '<span class="sol-nlabel">' + label + ' ↻</span></button>';
          }
        }
        return h;
      }

      function beamSvg() {
        if (!lastMsg) return '';
        if (lastMsg.kind === 'ok') {
          var pts = round.nodes.map(function (p) { return p[0] + ',' + p[1]; }).join(' ');
          return '<polyline points="' + pts + '" fill="none" stroke="#34C77B" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="9 7" class="sol-beam-ok"/>';
        }
        var hook = lastMsg.failAt;
        var pts2 = [];
        for (var i = 0; i <= hook; i++) pts2.push(round.nodes[i][0] + ',' + round.nodes[i][1]);
        var out = '<polyline points="' + pts2.join(' ') + '" fill="none" stroke="#34C77B" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="9 7"/>';
        var p = round.nodes[hook];
        var rad = (aims[hook] * round.stepDeg - 90) * Math.PI / 180;
        var ex = p[0] + Math.cos(rad) * 74, ey = p[1] + Math.sin(rad) * 74;
        out += '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + round2(ex) + '" y2="' + round2(ey) + '" stroke="#FF91B5" stroke-width="4" stroke-linecap="round" stroke-dasharray="6 6"/>';
        out += '<circle cx="' + round2(ex) + '" cy="' + round2(ey) + '" r="5" fill="#FF91B5"/>';
        return out;
      }

      ctx.stage.innerHTML =
        '<div class="sol-wrap">' +
          '<div class="sol-scene" id="solScene">' +
            '<svg viewBox="0 0 400 240" class="sol-svg" aria-hidden="true">' +
              '<defs><linearGradient id="solSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#E8F6FF"/><stop offset="100%" stop-color="#FFF6EA"/></linearGradient></defs>' +
              '<rect x="0" y="0" width="400" height="240" rx="22" fill="url(#solSky)"/>' +
              '<circle cx="330" cy="40" r="16" fill="#FFE9B8"/>' +
              '<path d="M0 206 Q90 186 190 202 T400 204 V240 H0 Z" fill="#FFE0C6"/>' +
              '<path d="M0 222 Q120 210 240 222 T400 220 V240 H0 Z" fill="#FFD2AE"/>' +
              '<path d="M60 196 Q140 58 200 52 Q260 58 340 196" fill="none" stroke="#B9D8F2" stroke-width="2.4" stroke-dasharray="3 9" stroke-linecap="round"/>' +
              '<g id="solBeams">' + beamSvg() + '</g>' +
            '</svg>' +
            '<div class="sol-nodes" id="solNodes">' + nodesHtml() + '</div>' +
          '</div>' +
          '<div class="sol-btns">' +
            '<button type="button" class="ctrl-btn ctrl-btn--primary" id="solSendBtn">📡 Send signal</button>' +
            '<button type="button" class="ctrl-btn" id="solResetBtn">↺ Reset dishes</button>' +
          '</div>' +
          '<p class="sr-status" id="solStatus" role="status">Tap a dish or satellite to turn it, then press Send signal.</p>' +
        '</div>';

      var nodesEl = document.getElementById('solNodes');
      var beamsEl = document.getElementById('solBeams');
      var statusEl = document.getElementById('solStatus');

      function paint() {
        nodesEl.innerHTML = nodesHtml();
        beamsEl.innerHTML = beamSvg();
      }

      function send() {
        var failAt = -1;
        for (var i = 0; i < aims.length; i++) {
          if (aims[i] !== round.targets[i]) { failAt = i; break; }
        }
        if (failAt === -1) {
          lastMsg = { kind: 'ok' };
          paint();
          if (solved) return;
          solved = true;
          ctx.sfx('correct');
          statusEl.textContent = 'Signal locked! Station A → relay → Station B is connected.';
          ctx.complete({ praise: 'Signal connected! 📡', delay: 1200 });
          return;
        }
        lastMsg = { kind: 'fail', failAt: failAt };
        paint();
        var from = round.names[failAt], to = round.names[failAt + 1];
        ctx.oops('The beam bounces off ' + from + ' and misses ' + to + '. Tap ' + from + ' to turn its antenna toward ' + to + ', then send again.');
        statusEl.textContent = 'The signal stopped at ' + from + '. Turn its antenna and try again.';
      }

      ctx.stage.addEventListener('click', function (ev) {
        if (solved || ctx.isLocked()) return;
        var t = ev.target;
        var nodeBtn = t.closest ? t.closest('.sol-node--dial') : null;
        if (nodeBtn) {
          var i = parseInt(nodeBtn.getAttribute('data-node'), 10);
          aims[i] = (aims[i] + 1) % round.steps;
          lastMsg = '';
          ctx.sfx('tap');
          paint();
          statusEl.textContent = round.names[i] + ' turned to ' + Math.round(aims[i] * round.stepDeg) + ' degrees. Tap again to keep turning, or press Send signal.';
          return;
        }
        var sendBtn = t.closest ? t.closest('#solSendBtn') : null;
        if (sendBtn) { send(); return; }
        var resetBtn = t.closest ? t.closest('#solResetBtn') : null;
        if (resetBtn) {
          aims = round.startAims.slice();
          lastMsg = '';
          ctx.sfx('slide');
          paint();
          statusEl.textContent = 'Dishes back to the start. Try again!';
        }
      });

      paint();

      window.W4B_QA = {
        solution: function () {
          var turns = [];
          for (var i = 0; i < aims.length; i++) {
            turns.push((round.targets[i] - aims[i] + round.steps) % round.steps);
          }
          return turns;
        },
        state: function () { return { aims: aims.slice(), targets: round.targets.slice(), steps: round.steps }; }
      };
    }
  });
})();
