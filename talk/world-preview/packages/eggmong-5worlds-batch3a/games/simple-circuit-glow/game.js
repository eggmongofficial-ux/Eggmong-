/* EGGMONG 5 Worlds Batch 3A · 15 Science World — Simple Circuit Glow
   Mechanic: tap a part (battery, wire, switch, bulb) then tap an empty socket on the loop
   to place it. When the loop is complete and the switch is closed, the bulb lights up.
   Explains open vs closed circuit. Based on BBC Bitesize: a circuit is a complete loop;
   a gap or an open switch stops the electricity. No timer, no penalty. */
(function () {
  'use strict';
  var W = window.W53A;

  var PART_NAMES = { battery: 'Battery', wire: 'Wire', switch: 'Switch', bulb: 'Bulb', rubber: 'Rubber band' };
  var PART_FACTS = {
    battery: 'The battery is the power source. It pushes electricity around the loop.',
    wire: 'Wires are conductors. They carry electricity from part to part.',
    switch: 'A switch opens (off) or closes (on) the loop.',
    bulb: 'When electricity flows through the bulb, it lights up!',
    rubber: 'A rubber band is an insulator — it does not let electricity flow.'
  };
  var PART_SVG = {
    wire: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M3 20 H37" stroke="#64B5F6" stroke-width="6" stroke-linecap="round"/><path d="M3 20 H37" stroke="#B3E0FB" stroke-width="2" stroke-linecap="round" stroke-dasharray="4 4"/></svg>',
    battery: '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="5" y="12" width="24" height="16" rx="4" fill="#FFD54F" stroke="#E0B030" stroke-width="2"/><rect x="29" y="16" width="5" height="8" rx="2" fill="#E0B030"/><rect x="10" y="16" width="4" height="8" rx="1" fill="#8A6500"/><text x="19" y="25" font-size="11" font-weight="700" text-anchor="middle" fill="#7A5C00">+</text></svg>',
    switch: '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="4" y="14" width="32" height="12" rx="6" fill="#E7E4FF"/><circle cx="12" cy="20" r="4" fill="#B6A0F5"/><rect x="18" y="17.5" width="12" height="5" rx="2.5" fill="#5B3FB5"/><rect x="33" y="16" width="4" height="8" rx="2" fill="#B6A0F5"/></svg>',
    bulb: '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="16" r="9" fill="#FFF3C4" stroke="#E0B030" stroke-width="2"/><rect x="16" y="24" width="8" height="5" rx="2" fill="#B0BEC5"/><rect x="16" y="30" width="8" height="3" rx="1.5" fill="#90A4AE"/></svg>',
    rubber: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 27 C8 12 32 12 32 27" fill="none" stroke="#FF91B5" stroke-width="5" stroke-linecap="round"/></svg>'
  };

  var LAYOUT = [
    { id: 's1', left: 15, top: 24 },
    { id: 's2', left: 50, top: 14 },
    { id: 's3', left: 85, top: 24 },
    { id: 's4', left: 85, top: 78 },
    { id: 's5', left: 50, top: 88 },
    { id: 's6', left: 15, top: 78 }
  ];
  var PARTS_ORDER = ['battery', 'wire', 'switch', 'wire', 'bulb', 'wire'];

  var BAND_CFG = {
    baby: { empties: ['bulb'], rubber: false },
    kids: { empties: ['bulb', 'wire'], rubber: false },
    junior: { empties: ['battery', 'switch', 'bulb'], rubber: false },
    explorer: { empties: ['battery', 'switch', 'bulb', 'wire'], rubber: true }
  };

  function buildRounds(band) {
    var cfg = BAND_CFG[band] || BAND_CFG.kids;
    var out = [];
    for (var i = 0; i < 5; i++) {
      var parts = W.seededShuffle(PARTS_ORDER.slice(), 8100 + i * 43 + band.length * 13);
      // every round must contain one battery, one switch, one bulb and three wires
      parts = PARTS_ORDER.slice();
      var rotated = parts.slice(i % 6).concat(parts.slice(0, i % 6));
      var sockets = LAYOUT.map(function (L, k) { return { id: L.id, part: rotated[k], left: L.left, top: L.top }; });
      var empties = [];
      cfg.empties.forEach(function (p) {
        for (var k = 0; k < sockets.length; k++) {
          if (sockets[k].part === p && empties.indexOf(sockets[k].id) === -1) { empties.push(sockets[k].id); return; }
        }
      });
      var needed = [];
      empties.forEach(function (sid) {
        for (var k = 0; k < sockets.length; k++) if (sockets[k].id === sid) needed.push(sockets[k].part);
      });
      var tray = needed.slice();
      if (cfg.rubber) tray.push('rubber');
      tray = W.seededShuffle(tray, 990 + i * 29 + band.length * 7);
      out.push({
        qaId: 'scg-' + band + '-0' + (i + 1),
        sockets: sockets,
        empties: empties,
        tray: tray,
        prompt: 'Place the missing parts on the loop, then close the switch to light the bulb!',
        speech: 'Place the missing parts on the loop. Then tap the switch to close the circuit and light the bulb.'
      });
    }
    return out;
  }

  function ringSvg(closed) {
    return '<svg viewBox="0 0 100 60" class="scg-ring-svg" aria-hidden="true">' +
      '<rect x="15" y="14" width="70" height="33" rx="10" fill="none" stroke="#DCE8F3" stroke-width="5"/>' +
      '<rect class="scg-flow' + (closed ? ' is-on' : '') + '" x="15" y="14" width="70" height="33" rx="10" fill="none" stroke="#FFD54F" stroke-width="3.4" stroke-dasharray="5 4"/>' +
      '</svg>';
  }

  function render(ctx) {
    var r = ctx.round;
    var state = { filled: {}, sel: null, switchOn: false, solved: false };
    r.sockets.forEach(function (s) {
      if (r.empties.indexOf(s.id) === -1) state.filled[s.id] = s.part;
    });
    function switchId() {
      for (var i = 0; i < r.sockets.length; i++) if (r.sockets[i].part === 'switch') return r.sockets[i].id;
      return null;
    }
    var SW = switchId();
    function bulbId() {
      for (var i = 0; i < r.sockets.length; i++) if (r.sockets[i].part === 'bulb') return r.sockets[i].id;
      return null;
    }
    var BULB = bulbId();

    ctx.stage.innerHTML =
      '<div class="scg-wrap">' +
        '<div class="scg-board" id="scgBoard">' + ringSvg(false) + '</div>' +
        '<p class="scg-state" id="scgState" role="status">Open circuit — there is a gap in the loop.</p>' +
        '<div class="scg-tray" id="scgTray" role="group" aria-label="Circuit parts"></div>' +
        '<p class="scg-hintline" id="scgHintline">Tap a part, then tap an empty socket (?) on the loop. Tap the switch to turn it on.</p>' +
        '<p class="scg-safety" id="scgSafety" role="note">🛡️ In real life, never touch wall sockets, plugs or bare wires — electricity can shock. This is a picture-loop puzzle only, with no real electricity.</p>' +
      '</div>';

    var board = document.getElementById('scgBoard');
    var tray = document.getElementById('scgTray');
    var stateEl = document.getElementById('scgState');

    function isCompleteLoop() {
      for (var i = 0; i < r.sockets.length; i++) if (!state.filled[r.sockets[i].id]) return false;
      return true;
    }
    function isClosed() { return isCompleteLoop() && state.switchOn; }

    function socketHtml(s) {
      var part = state.filled[s.id];
      var isSwitch = part === 'switch';
      var cls = 'scg-socket' + (part ? ' is-filled' : ' is-empty') + (isSwitch ? ' is-switch' : '') + (part === 'bulb' && isClosed() ? ' is-lit' : '') + (isSwitch && state.switchOn ? ' is-on' : '');
      var inner = part ? PART_SVG[part] : '<span class="scg-q">?</span>';
      var label = part ? PART_NAMES[part] + (isSwitch ? (state.switchOn ? ' — switch closed (on)' : ' — switch open (off)') : '') : 'Empty socket';
      return '<button class="' + cls + '" type="button" data-socket="' + s.id + '" style="left:' + s.left + '%;top:' + s.top + '%" aria-label="' + ctx.esc(label) + '"' +
        (part && !isSwitch ? ' aria-disabled="true"' : '') + '>' + inner +
        (isSwitch ? '<span class="scg-switch-tag">' + (state.switchOn ? 'ON' : 'OFF') + '</span>' : '') + '</button>';
    }

    function paintBoard() {
      var ring = board.querySelector('.scg-ring-svg');
      Array.prototype.forEach.call(board.querySelectorAll('.scg-socket'), function (el) { el.remove(); });
      r.sockets.forEach(function (s) { board.insertAdjacentHTML('beforeend', socketHtml(s)); });
      var flow = ring.querySelector('.scg-flow');
      if (flow) flow.classList.toggle('is-on', isClosed());
      Array.prototype.forEach.call(board.querySelectorAll('.scg-socket'), function (b) {
        b.addEventListener('click', function () { onSocket(b.getAttribute('data-socket')); });
      });
      ctx.stage.setAttribute('data-closed', isClosed() ? 'true' : 'false');
      ctx.stage.setAttribute('data-filled', String(Object.keys(state.filled).length));
      if (isClosed()) {
        stateEl.textContent = 'Closed circuit — electricity flows around the loop and the bulb glows!';
      } else if (isCompleteLoop()) {
        stateEl.textContent = 'The loop is complete, but the switch is open (off). Tap the switch to close it!';
      } else {
        stateEl.textContent = 'Open circuit — there is a gap in the loop, so no electricity flows.';
      }
    }

    function paintTray() {
      var html = '';
      r.tray.forEach(function (p) {
        html += '<button class="scg-part' + (state.sel === p ? ' is-sel' : '') + '" type="button" data-part="' + p + '" aria-pressed="' + (state.sel === p ? 'true' : 'false') + '" aria-label="' + ctx.esc(PART_NAMES[p]) + '">' +
          '<span class="scg-part-svg">' + PART_SVG[p] + '</span><span class="scg-part-name">' + ctx.esc(PART_NAMES[p]) + '</span></button>';
      });
      tray.innerHTML = html;
      Array.prototype.forEach.call(tray.querySelectorAll('.scg-part'), function (b) {
        b.addEventListener('click', function () {
          if (state.solved || ctx.isDone()) return;
          state.sel = b.getAttribute('data-part');
          ctx.sfx('tap');
          ctx.note(PART_NAMES[state.sel] + ' selected — ' + PART_FACTS[state.sel]);
          paintTray();
        });
      });
    }

    function requiredPart(sid) {
      for (var i = 0; i < r.sockets.length; i++) if (r.sockets[i].id === sid) return r.sockets[i].part;
      return null;
    }

    function onSocket(sid) {
      if (state.solved || ctx.isDone()) return;
      var filledPart = state.filled[sid];
      var need = requiredPart(sid);
      if (filledPart === 'switch') {
        state.switchOn = !state.switchOn;
        ctx.sfx(state.switchOn ? 'zap' : 'tap');
        paintBoard();
        if (isClosed()) {
          state.solved = true;
          ctx.complete({ praise: 'Closed circuit! The switch is on and the bulb glows! 💡', delay: 950 });
        } else if (state.switchOn) {
          ctx.note('The switch is closed, but there is still a gap in the loop. Fill every empty socket first.');
        } else {
          ctx.note('Switch open (off): the loop is broken, so no electricity flows.');
        }
        return;
      }
      if (filledPart) {
        var msg = PART_FACTS[filledPart];
        ctx.note(PART_NAMES[filledPart] + ' — ' + msg);
        return;
      }
      if (!state.sel) {
        ctx.note('First tap a part from the tray below, then tap this empty socket.');
        return;
      }
      if (state.sel === need) {
        state.filled[sid] = state.sel;
        state.sel = null;
        ctx.sfx('pop');
        paintBoard();
        paintTray();
        ctx.note(need === 'switch' ? 'Switch placed. Tap it to turn it on after the loop is complete.' : PART_NAMES[need] + ' placed. ' + PART_FACTS[need]);
        if (isClosed()) {
          state.solved = true;
          ctx.complete({ praise: 'Closed circuit! The switch is on and the bulb glows! 💡', delay: 950 });
        }
      } else if (state.sel === 'rubber') {
        var box = board.querySelector('.scg-socket[data-socket="' + sid + '"]');
        if (box) { box.classList.add('is-wrong'); var bx = box; ctx.later(function () { bx.classList.remove('is-wrong'); }, 420); }
        ctx.oops('A rubber band is an insulator — electricity cannot flow through it. Try a part that conducts.', true);
      } else {
        var el = board.querySelector('.scg-socket[data-socket="' + sid + '"]');
        if (el) { el.classList.add('is-wrong'); var e2 = el; ctx.later(function () { e2.classList.remove('is-wrong'); }, 420); }
        ctx.oops('That spot needs the ' + PART_NAMES[need].toLowerCase() + '. Try again!', false);
        state.sel = null;
        paintTray();
      }
    }

    paintBoard();
    paintTray();

    window.W5_QA = {
      solution: function () {
        return {
          empties: r.empties.map(function (sid) { return { socket: sid, part: requiredPart(sid) }; }),
          switchSocket: SW,
          bulbSocket: BULB,
          allFilled: isCompleteLoop(),
          switchOn: state.switchOn,
          closed: isClosed()
        };
      }
    };
  }

  window.EGG_3A_CONFIG = {
    id: 'simple-circuit-glow', no: '15', world: 'science',
    title: 'Simple Circuit Glow',
    kicker: 'SCIENCE WORLD · 15 · ELECTRIC CIRCUITS',
    sub: 'Place the missing wire, battery, switch and bulb on the loop, then close the switch to light the bulb.',
    mascot: 'char-qumong.jpg', mascotName: 'Qumong',
    mascotLine: 'Electricity needs a complete loop. Fill the gaps, then flip the switch!',
    howTo: [
      'Tap a part in the tray (battery, wire, switch or bulb), then tap the empty socket (?) on the loop.',
      'When every socket is filled, tap the switch to close the loop (ON).',
      'A closed circuit lights the bulb. A gap or an open switch stops the electricity — no penalty.',
      'This is a picture puzzle only: in real life, never play with sockets, plugs or bare wires — ask a grown-up.'
    ],
    bandNotes: {
      baby: '1 missing part (bulb) · switch already on the loop',
      kids: '2 missing parts (bulb + wire)',
      junior: '3 missing parts (battery + switch + bulb)',
      explorer: '4 missing parts + a rubber-band insulator distractor'
    },
    factNote: 'A circuit is a complete loop. A gap or an open switch breaks the loop and electricity cannot flow (BBC Bitesize). Never touch sockets or bare wires in real life.',
    badge: 'Circuit Builder',
    rounds: buildRounds,
    render: render
  };

  window.W53AGame.boot(window.EGG_3A_CONFIG);
})();
