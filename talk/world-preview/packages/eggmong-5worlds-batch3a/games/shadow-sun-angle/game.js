/* EGGMONG 5 Worlds Batch 3A · 14 Science World — Shadow & Sun Angle
   Mechanic: slide the sun along its arc (morning → noon → evening). The shadow of a
   post changes direction and length live: low sun = long shadow, high noon sun = short
   shadow. The child moves the sun until the live shadow matches the dotted target shadow.
   Based on The Schools' Observatory: a shadow always points away from the Sun; low Sun =
   longer shadow, high Sun = shorter shadow. No timer, no penalty. */
(function () {
  'use strict';

  var BAND_CFG = {
    baby: { P: 3, targets: [1, 0, 2, 1, 0] },
    kids: { P: 5, targets: [2, 0, 4, 1, 3] },
    junior: { P: 7, targets: [3, 1, 5, 2, 4] },
    explorer: { P: 9, targets: [4, 1, 7, 2, 6] }
  };

  var FRAC_LABEL = [
    [0, 'Sunrise'], [0.26, 'Morning'], [0.45, 'Late morning'], [0.5, 'Noon'],
    [0.55, 'Early afternoon'], [0.74, 'Afternoon'], [0.99, 'Late afternoon'], [1, 'Sunset']
  ];

  function timeLabel(frac) {
    if (frac <= 0.001) return 'Sunrise';
    if (frac >= 0.999) return 'Sunset';
    if (Math.abs(frac - 0.5) < 0.001) return 'Noon';
    if (frac < 0.25) return 'Morning';
    if (frac < 0.5) return 'Late morning';
    if (frac < 0.75) return 'Afternoon';
    return 'Late afternoon';
  }

  function buildRounds(band) {
    var cfg = BAND_CFG[band] || BAND_CFG.kids;
    var out = [];
    for (var i = 0; i < 5; i++) {
      var target = cfg.targets[i % cfg.targets.length];
      var start = target === 0 ? cfg.P - 1 : 0;
      out.push({
        qaId: 'ssa-' + band + '-0' + (i + 1),
        P: cfg.P,
        target: target,
        start: start,
        prompt: 'Slide the sun across the sky until your shadow matches the dotted target shadow!',
        speech: 'Slide the sun across the sky. Watch the shadow: when the sun is low the shadow is long, and at noon the shadow is short. Match the dotted target shadow.'
      });
    }
    return out;
  }

  function sunPos(pos, P) {
    var theta = Math.PI * (1 - pos / (P - 1));
    var x = 50 + 44 * Math.cos(theta);
    var y = 78 - 60 * Math.sin(theta);
    var alt = Math.sin(theta);
    var L = 4 + 28 * (1 - alt);
    var dx = ((50 - x) / 44) * L;
    return { x: x, y: y, alt: alt, L: L, dx: dx };
  }

  function shadowSvg(dx, ghost) {
    var end = 50 + dx;
    var x1 = Math.min(50, end), w = Math.max(1.5, Math.abs(dx));
    if (ghost) {
      return '<rect x="' + x1 + '" y="75.5" width="' + w + '" height="5" rx="2.5" fill="none" stroke="#8E77D6" stroke-width="1.3" stroke-dasharray="3 2.4"/>' +
        '<circle cx="' + end + '" cy="78" r="2.6" fill="none" stroke="#8E77D6" stroke-width="1.2" stroke-dasharray="2 2"/>';
    }
    return '<ellipse cx="' + end + '" cy="78" rx="3.4" ry="2.6" fill="#7C8DA6" opacity="0.8"/>' +
      '<rect x="' + x1 + '" y="76" width="' + w + '" height="4" rx="2" fill="#7C8DA6" opacity="0.8"/>';
  }

  function sceneSvg(pos, P, target, showGhost) {
    var s = sunPos(pos, P);
    var t = sunPos(target, P);
    var rays = '';
    for (var i = 0; i < 8; i++) {
      var a = (Math.PI * 2 * i) / 8;
      var r1 = 5.6, r2 = 8;
      rays += '<line x1="' + (s.x + Math.cos(a) * r1) + '" y1="' + (s.y + Math.sin(a) * r1) + '" x2="' + (s.x + Math.cos(a) * r2) + '" y2="' + (s.y + Math.sin(a) * r2) + '" stroke="#FFC93C" stroke-width="1.8" stroke-linecap="round"/>';
    }
    return '<svg viewBox="0 0 100 100" class="ssa-scene-svg" role="img" aria-label="Sun and shadow scene">' +
      '<defs><linearGradient id="ssaSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DFF1FF"/><stop offset="1" stop-color="#FFF7E0"/></linearGradient></defs>' +
      '<rect x="0" y="0" width="100" height="78" fill="url(#ssaSky)"/>' +
      '<rect x="0" y="78" width="100" height="22" fill="#CFEBD8"/>' +
      '<path d="M6 78 Q50 4 94 78" fill="none" stroke="#F2C94C" stroke-width="1.1" stroke-dasharray="2.5 2.5"/>' +
      (showGhost ? '<g class="ssa-ghost">' + shadowSvg(t.dx, true) + '</g>' : '') +
      '<g class="ssa-shadow">' + shadowSvg(s.dx, false) + '</g>' +
      '<rect x="48.6" y="54" width="2.8" height="24" rx="1.4" fill="#B98A5A"/>' +
      '<ellipse cx="50" cy="78" rx="4" ry="1.8" fill="#B98A5A"/>' +
      '<g class="ssa-sun"><circle cx="' + s.x + '" cy="' + s.y + '" r="4.6" fill="#FFD54F" stroke="#F2B705" stroke-width="1.4"/>' + rays + '</g>' +
      '</svg>';
  }

  function shadowWords(dx) {
    var len = Math.abs(dx);
    var size = len > 18 ? 'long' : (len > 8 ? 'medium' : 'short');
    var dir = dx > 1.2 ? 'pointing right' : (dx < -1.2 ? 'pointing left' : 'right under the post');
    return 'Shadow: ' + size + ' · ' + dir;
  }

  function render(ctx) {
    var r = ctx.round;
    var state = { pos: r.start, solved: false };

    ctx.stage.innerHTML =
      '<div class="ssa-wrap">' +
        '<div class="ssa-scene" id="ssaScene"></div>' +
        '<p class="ssa-readout" id="ssaReadout" role="status"></p>' +
        '<div class="ssa-controls">' +
          '<button class="ctrl-btn ssa-step" type="button" data-sun="-1" id="ssaBackBtn" aria-label="Move the sun earlier (left)">☀️ ← Earlier</button>' +
          '<input class="ssa-range" type="range" id="ssaRange" min="0" max="' + (r.P - 1) + '" step="1" value="' + r.start + '" aria-label="Sun position in the sky">' +
          '<button class="ctrl-btn ssa-step" type="button" data-sun="1" id="ssaFwdBtn" aria-label="Move the sun later (right)">Later → ☀️</button>' +
        '</div>' +
        '<p class="ssa-time" id="ssaTime"></p>' +
        '<p class="ssa-legend">🟣 Dotted shadow = target · ⚫ Your real shadow · the shadow always points away from the sun</p>' +
        '<p class="ssa-note" id="ssaNote" role="note">Simplified 2D model: the Sun moves in a simple arc and the shadow points left or right. In real life, shadows turn around the object during the day, and their length also depends on the date and your location.</p>' +
      '</div>';

    var scene = document.getElementById('ssaScene');
    var readout = document.getElementById('ssaReadout');
    var timeEl = document.getElementById('ssaTime');

    function frac() { return state.pos / (r.P - 1); }

    function paint() {
      scene.innerHTML = sceneSvg(state.pos, r.P, r.target, true);
      ctx.stage.setAttribute('data-pos', String(state.pos));
      var s = sunPos(state.pos, r.P);
      readout.textContent = shadowWords(s.dx);
      timeEl.textContent = 'Time of day: ' + timeLabel(frac()) + ' · Sun height: ' + (s.alt > 0.85 ? 'high' : (s.alt > 0.45 ? 'medium' : 'low'));
    }

    function setPos(p) {
      if (state.solved || ctx.isDone()) return;
      p = Math.max(0, Math.min(r.P - 1, p));
      if (p === state.pos) return;
      state.pos = p;
      ctx.sfx('slide');
      paint();
      if (state.pos === r.target) {
        state.solved = true;
        readout.textContent = shadowWords(sunPos(state.pos, r.P).dx) + ' · Match!';
        timeEl.textContent = 'Time of day: ' + timeLabel(frac()) + ' · You matched the target shadow!';
        ctx.complete({ praise: 'Shadow matched! The sun and shadow line up perfectly. ☀️', delay: 900 });
      }
    }

    Array.prototype.forEach.call(ctx.stage.querySelectorAll('.ssa-step'), function (b) {
      b.addEventListener('click', function () { setPos(state.pos + Number(b.getAttribute('data-sun'))); });
    });
    var range = document.getElementById('ssaRange');
    range.addEventListener('input', function () { setPos(Number(range.value)); });

    paint();

    window.W5_QA = {
      solution: function () {
        return { pos: state.pos, target: r.target, P: r.P };
      }
    };
  }

  window.EGG_3A_CONFIG = {
    id: 'shadow-sun-angle', no: '14', world: 'science',
    title: 'Shadow & Sun Angle',
    kicker: 'SCIENCE WORLD · 14 · SUN & SHADOWS',
    sub: 'Slide the sun from morning to noon to evening and watch the shadow change direction and length.',
    mascot: 'char-rocco.jpg', mascotName: 'Rocco',
    mascotLine: 'When the sun is low, shadows grow long. When the sun is high at noon, shadows are short!',
    howTo: [
      'Move the sun with the ← Earlier and Later → buttons or the slider.',
      'Watch the shadow on the ground: it points away from the sun and changes length.',
      'Match your shadow to the dotted purple target shadow. No timer, no penalty.'
    ],
    bandNotes: {
      baby: '3 sun positions (sunrise · noon · sunset)',
      kids: '5 sun positions · target shadows on both sides',
      junior: '7 sun positions · finer shadow lengths',
      explorer: '9 sun positions · closest fine match'
    },
    factNote: 'A shadow always points away from the Sun. A low Sun makes a long shadow; a high noon Sun makes a short shadow (The Schools’ Observatory). This is a simplified 2D model — real shadows also turn around the object during the day.',
    badge: 'Sun & Shadow Scientist',
    rounds: buildRounds,
    render: render
  };

  window.W53AGame.boot(window.EGG_3A_CONFIG);
})();
