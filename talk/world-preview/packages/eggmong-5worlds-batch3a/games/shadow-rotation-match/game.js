/* EGGMONG 5 Worlds Batch 3A · 12 Brain World — Shadow Rotation Match
   Mechanic: rotate a silhouette tile in 90° steps (0/90/180/270) until it matches
   the target shadow of the object shown on the card. No timer, no penalty. */
(function () {
  'use strict';

  var SHAPES = {
    boot: {
      name: 'boot',
      body: function (f) {
        return '<path d="M30 10 h26 v48 h20 a12 12 0 0 1 12 12 v12 H30 Z" fill="' + f + '"/>' +
          '<rect x="28" y="76" width="62" height="8" rx="4" fill="' + f + '"/>';
      }
    },
    flag: {
      name: 'flag',
      body: function (f) {
        return '<rect x="24" y="10" width="8" height="80" rx="4" fill="' + f + '"/>' +
          '<path d="M32 14 h48 l-13 15 13 15 H32 Z" fill="' + f + '"/>';
      }
    },
    key: {
      name: 'key',
      body: function (f) {
        return '<circle cx="24" cy="50" r="13" fill="none" stroke="' + f + '" stroke-width="9"/>' +
          '<rect x="34" y="45" width="52" height="10" rx="5" fill="' + f + '"/>' +
          '<rect x="66" y="53" width="9" height="17" rx="3" fill="' + f + '"/>' +
          '<rect x="80" y="53" width="7" height="11" rx="3" fill="' + f + '"/>';
      }
    },
    kite: {
      name: 'kite',
      body: function (f) {
        return '<path d="M46 8 L74 40 L46 72 L18 40 Z" fill="' + f + '"/>' +
          '<path d="M46 72 C52 80 40 86 48 94" stroke="' + f + '" stroke-width="6" fill="none" stroke-linecap="round"/>' +
          '<circle cx="54" cy="86" r="4" fill="' + f + '"/>';
      }
    },
    rocket: {
      name: 'rocket',
      body: function (f) {
        return '<path d="M50 6 C64 20 70 38 66 60 H34 C30 38 36 20 50 6 Z" fill="' + f + '"/>' +
          '<path d="M34 46 L18 68 L34 64 Z" fill="' + f + '"/>' +
          '<path d="M66 46 L82 68 L66 64 Z" fill="' + f + '"/>' +
          '<rect x="41" y="60" width="18" height="9" rx="4" fill="' + f + '"/>' +
          '<path d="M50 72 L41 88 L50 97 L59 88 Z" fill="' + f + '"/>';
      }
    },
    lamp: {
      name: 'lamp',
      body: function (f) {
        return '<path d="M24 14 H56 L70 44 H10 Z" fill="' + f + '"/>' +
          '<rect x="36" y="44" width="8" height="42" rx="4" fill="' + f + '"/>' +
          '<path d="M12 86 H70 V95 H12 Z" fill="' + f + '"/>';
      }
    }
  };

  var OBJ_ORDER = ['boot', 'flag', 'key', 'kite', 'rocket', 'lamp'];
  var OBJ_COLORS = {
    boot: '#64B5F6', flag: '#FF8A80', key: '#FFD54F', kite: '#B6A0F5', rocket: '#75DCC1', lamp: '#FFB477'
  };

  function shapeSvg(name, fill, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 100 100" aria-hidden="true">' + SHAPES[name].body(fill) + '</svg>';
  }

  var BAND_CFG = {
    baby: { targets: [90, 270, 90, 270, 90], startMode: 'zero', hintArrows: true },
    kids: { targets: [90, 270, 180, 90, 270], startMode: 'zero', hintArrows: false },
    junior: { targets: [90, 180, 270, 180, 90], startMode: 'mixed', hintArrows: false },
    explorer: { targets: [180, 90, 270, 180, 90], startMode: 'far', hintArrows: false }
  };

  function buildRounds(band) {
    var cfg = BAND_CFG[band] || BAND_CFG.kids;
    var out = [];
    for (var i = 0; i < 5; i++) {
      var obj = OBJ_ORDER[(i + (band === 'explorer' ? 2 : 0)) % OBJ_ORDER.length];
      var target = cfg.targets[i % cfg.targets.length];
      var start = 0;
      if (cfg.startMode === 'mixed') {
        var starts = [0, 90, 180, 270].filter(function (d) { return d !== target; });
        start = starts[(i * 3 + 1) % starts.length];
      } else if (cfg.startMode === 'far') {
        start = (target + 180) % 360;
      }
      out.push({
        qaId: 'srm-' + band + '-0' + (i + 1),
        obj: obj,
        target: target,
        start: start,
        prompt: 'Turn the shadow tile so it matches the target shadow of the ' + SHAPES[obj].name + '.',
        speech: 'Turn the shadow tile so it matches the target shadow of the ' + SHAPES[obj].name + '. Tap turn left or turn right.'
      });
    }
    return out;
  }

  function rotLabel(deg) { return deg + '°'; }

  function render(ctx) {
    var r = ctx.round;
    var state = { cur: r.start, done: false, turns: 0 };

    ctx.stage.innerHTML =
      '<div class="srm-wrap">' +
        '<div class="srm-cards">' +
          '<div class="srm-card srm-card--obj">' +
            '<p class="srm-card-label">Object</p>' +
            '<div class="srm-art">' + shapeSvg(r.obj, OBJ_COLORS[r.obj], 'srm-svg') + '</div>' +
            '<p class="srm-card-name">' + ctx.esc(SHAPES[r.obj].name) + '</p>' +
          '</div>' +
          '<div class="srm-card srm-card--target">' +
            '<p class="srm-card-label">Target shadow</p>' +
            '<div class="srm-art"><div class="srm-rot" style="transform: rotate(' + r.target + 'deg)">' + shapeSvg(r.obj, '#7C8DA6', 'srm-svg') + '</div></div>' +
            '<p class="srm-card-name">Match this shadow</p>' +
          '</div>' +
        '</div>' +
        '<div class="srm-turn-card">' +
          '<p class="srm-card-label">My shadow tile</p>' +
          '<div class="srm-turn-frame">' +
            '<span class="srm-top-mark" aria-hidden="true">▲</span>' +
            '<div class="srm-rot srm-rot--big" id="shadowTile" data-rot="' + r.start + '" style="transform: rotate(' + r.start + 'deg)">' + shapeSvg(r.obj, '#55657C', 'srm-svg') + '</div>' +
          '</div>' +
          '<p class="srm-readout" id="srmReadout">Rotation: ' + rotLabel(r.start) + '</p>' +
          '<div class="srm-controls" role="group" aria-label="Rotate the shadow tile">' +
            '<button class="ctrl-btn srm-turn-btn" type="button" data-turn="-1" id="rotLeftBtn" aria-label="Turn left 90 degrees">↺ Turn left</button>' +
            '<button class="ctrl-btn srm-turn-btn" type="button" data-turn="1" id="rotRightBtn" aria-label="Turn right 90 degrees">Turn right ↻</button>' +
          '</div>' +
          '<p class="srm-status" id="srmStatus" role="status">' +
            (cfg_hint(r) || 'Tap a button to turn the shadow 90° at a time.') +
          '</p>' +
        '</div>' +
      '</div>';

    function cfg_hint(rr) {
      if (BAND_CFG[ctx.band] && BAND_CFG[ctx.band].hintArrows) {
        var diff = (rr.target - rr.start + 360) % 360;
        return diff === 90 ? 'Hint: one quarter turn to the RIGHT.' : 'Hint: one quarter turn to the LEFT.';
      }
      return '';
    }

    var tile = document.getElementById('shadowTile');
    var readout = document.getElementById('srmReadout');
    var status = document.getElementById('srmStatus');

    function paint() {
      tile.style.transform = 'rotate(' + state.cur + 'deg)';
      tile.setAttribute('data-rot', String(state.cur));
      readout.textContent = 'Rotation: ' + rotLabel(state.cur);
    }

    function turn(delta) {
      if (state.done || ctx.isDone()) return;
      state.turns += 1;
      state.cur = (state.cur + delta * 90 + 360) % 360;
      ctx.sfx('turn');
      paint();
      if (state.cur === r.target) {
        state.done = true;
        status.textContent = 'Perfect match! The shadow lines up with the ' + SHAPES[r.obj].name + '.';
        ctx.complete({ praise: 'Shadow match! ' + SHAPES[r.obj].name + ' looks just right. ✨', delay: 850 });
      } else {
        var diff = (r.target - state.cur + 360) % 360;
        status.textContent = 'Keep turning — the shadows are not lined up yet. (' + rotLabel(state.cur) + ')';
        if (state.turns >= 2 && BAND_CFG[ctx.band] && BAND_CFG[ctx.band].hintArrows) {
          status.textContent = 'Try a quarter turn to the ' + (diff === 90 ? 'RIGHT' : 'LEFT') + '.';
        }
      }
    }

    Array.prototype.forEach.call(ctx.stage.querySelectorAll('.srm-turn-btn'), function (b) {
      b.addEventListener('click', function () { turn(Number(b.getAttribute('data-turn'))); });
    });

    window.W5_QA = {
      solution: function () {
        return { target: r.target, cur: state.cur, start: r.start, obj: r.obj };
      }
    };
  }

  window.EGG_3A_CONFIG = {
    id: 'shadow-rotation-match', no: '12', world: 'brain',
    title: 'Shadow Rotation Match',
    kicker: 'BRAIN WORLD · 12 · SPATIAL ROTATION',
    sub: 'Turn the silhouette tile in quarter turns until it matches the target shadow.',
    mascot: 'char-tamong.jpg', mascotName: 'Tamong',
    mascotLine: 'Which way does the shadow face? Turn the tile and check the ▲ top mark!',
    howTo: [
      'Look at the object and the target shadow on the two cards.',
      'Tap ↺ Turn left or Turn right ↻ to rotate the big shadow tile by 90°.',
      'When the shadow matches the target it locks in with a cheer. No timer, no penalty.'
    ],
    bandNotes: {
      baby: '1 quarter turn · arrows give a direction hint',
      kids: '1–2 quarter turns · no direction hint',
      junior: 'Starts at a mixed angle · 1–3 turns either way',
      explorer: 'Far start · at least 2 turns to line up'
    },
    factNote: 'Rotating a shape by a quarter turn (90°) four times makes a full circle (360°). Shadow shapes here are simplified flat silhouettes.',
    badge: 'Shadow Turner',
    rounds: buildRounds,
    render: render
  };

  window.W53AGame.boot(window.EGG_3A_CONFIG);
})();
