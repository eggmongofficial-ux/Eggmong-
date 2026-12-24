/* EGGMONG 5 Worlds Batch 3A · 12 Science World — Sink or Float Tank
   Mechanic: tap an object to drop it into the water tank. It floats at the surface or
   sinks to the bottom; the water level rises as objects displace water.
   Based on BBC Bitesize: float or sink depends on density (mass for the size). */
(function () {
  'use strict';
  var W = window.W53A;

  var OBJECTS = {
    duck: { name: 'Plastic duck', emoji: '🦆', float: true, fact: 'The plastic duck floats! It has air inside and is less dense than water.' },
    leaf: { name: 'Leaf', emoji: '🍃', float: true, fact: 'The leaf floats! It is very light and less dense than water.' },
    block: { name: 'Wooden block', emoji: '🪵', float: true, fact: 'Wood floats! Wood is less dense than water.' },
    apple: { name: 'Apple', emoji: '🍎', float: true, fact: 'The apple floats! It has lots of air inside, so it is less dense than water.' },
    orange: { name: 'Orange', emoji: '🍊', float: true, fact: 'An orange floats — its peel is full of tiny air pockets.' },
    ice: { name: 'Ice cube', emoji: '🧊', float: true, fact: 'Ice floats! Ice is less dense than liquid water, and most of it stays under the surface.' },
    sponge: { name: 'Sponge', emoji: '🧽', float: true, fact: 'The sponge floats! Its holes hold air, so it is less dense than water.' },
    boat: { name: 'Toy boat', emoji: '⛵', float: true, fact: 'The toy boat floats! Its shape spreads its weight over the water.' },
    spoon: { name: 'Metal spoon', emoji: '🥄', float: false, fact: 'The metal spoon sinks! Metal is much denser than water.' },
    nail: { name: 'Iron nail', emoji: '🔩', float: false, fact: 'The iron nail sinks! Iron is denser than water.' },
    marble: { name: 'Glass marble', emoji: '⚪', float: false, fact: 'The glass marble sinks! Glass is denser than water.' },
    coin: { name: 'Coin', emoji: '🪙', float: false, fact: 'The coin sinks! Metal is denser than water — it is small but heavy for its size.' },
    rock: { name: 'Rock', emoji: '🪨', float: false, fact: 'The rock sinks! Stone is denser than water.' },
    key: { name: 'Steel key', emoji: '🔑', float: false, fact: 'The steel key sinks! Steel is much denser than water.' }
  };

  var FLOATERS = ['duck', 'leaf', 'block', 'apple', 'orange', 'ice', 'sponge', 'boat'];
  var SINKERS = ['spoon', 'nail', 'marble', 'coin', 'rock', 'key'];

  var BAND_CFG = {
    baby: { floats: 2, sinks: 1 },
    kids: { floats: 2, sinks: 2 },
    junior: { floats: 3, sinks: 2 },
    explorer: { floats: 3, sinks: 3 }
  };

  var SCENES = ['Backyard pool', 'Bath time', 'Lake picnic', 'Kitchen sink', 'Science table'];

  function buildRounds(band) {
    var cfg = BAND_CFG[band] || BAND_CFG.kids;
    var out = [];
    for (var i = 0; i < 5; i++) {
      var fl = [];
      for (var a = 0; a < cfg.floats; a++) fl.push(FLOATERS[(i * 2 + a) % FLOATERS.length]);
      var sk = [];
      for (var b = 0; b < cfg.sinks; b++) sk.push(SINKERS[(i * 2 + b) % SINKERS.length]);
      var ids = W.seededShuffle(fl.concat(sk), 7300 + i * 83 + band.length * 23);
      out.push({
        qaId: 'sot-' + band + '-0' + (i + 1),
        scene: SCENES[i],
        items: ids,
        prompt: 'Tap an object to drop it into the tank. Will it float or sink?',
        speech: 'Tap an object to drop it into the water tank. Watch: does it float on top or sink to the bottom?'
      });
    }
    return out;
  }

  function render(ctx) {
    var r = ctx.round;
    var state = { dropped: {}, order: [], solved: false, level: 44 };

    ctx.stage.innerHTML =
      '<div class="sot-wrap">' +
        '<p class="sot-scene">🌊 ' + ctx.esc(r.scene) + ' · <b id="sotCount">0 / ' + r.items.length + '</b> dropped</p>' +
        '<div class="sot-tank" id="sotTank" aria-hidden="true">' +
          '<div class="sot-sky"><span class="sot-cloud">☁️</span></div>' +
          '<div class="sot-floats" id="sotFloats"></div>' +
          '<div class="sot-sinks" id="sotSinks"></div>' +
          '<div class="sot-water" id="sotWater"><svg class="sot-wave" viewBox="0 0 120 8" preserveAspectRatio="none" aria-hidden="true"><path d="M0 5 Q15 0 30 5 T60 5 T90 5 T120 5 V8 H0 Z" fill="#9FD8F2"/></svg></div>' +
          '<div class="sot-glass"></div>' +
        '</div>' +
        '<p class="sot-status" id="sotStatus" role="status">Pick an object from the tray below and drop it in!</p>' +
        '<div class="sot-tray" id="sotTray" role="group" aria-label="Objects to test"></div>' +
        '<p class="sot-note">Watch the water line: every object pushes water out of the way, so the level rises.</p>' +
      '</div>';

    var tray = document.getElementById('sotTray');
    var tank = document.getElementById('sotTank');
    var water = document.getElementById('sotWater');
    var floatsEl = document.getElementById('sotFloats');
    var sinksEl = document.getElementById('sotSinks');
    var statusEl = document.getElementById('sotStatus');
    var countEl = document.getElementById('sotCount');

    function droppedCount() { return state.order.length; }

    function paintTray() {
      var html = '';
      r.items.forEach(function (id) {
        var o = OBJECTS[id];
        var done = !!state.dropped[id];
        html += '<button class="sot-obj' + (done ? ' is-done' : '') + '" type="button" data-drop="' + id + '" aria-label="Drop the ' + ctx.esc(o.name) + ' into the tank' + (done ? ' (already in the tank)' : '') + '">' +
          '<span class="sot-obj-emoji" aria-hidden="true">' + o.emoji + '</span>' +
          '<span class="sot-obj-name">' + ctx.esc(o.name) + '</span>' +
          (done ? '<span class="sot-obj-check" aria-hidden="true">✓</span>' : '') +
          '</button>';
      });
      tray.innerHTML = html;
      Array.prototype.forEach.call(tray.querySelectorAll('.sot-obj'), function (b) {
        b.addEventListener('click', function () { drop(b.getAttribute('data-drop')); });
      });
    }

    function paintTank() {
      var f = '', s = '';
      state.order.forEach(function (id) {
        var o = OBJECTS[id];
        var chip = '<span class="sot-piece' + (o.float ? ' is-floating' : ' is-sunk') + '" title="' + ctx.esc(o.name) + '">' + o.emoji + '</span>';
        if (o.float) f += chip; else s += chip;
      });
      floatsEl.innerHTML = f;
      sinksEl.innerHTML = s;
      water.style.height = state.level + '%';
      floatsEl.style.bottom = state.level + '%';
      countEl.textContent = droppedCount() + ' / ' + r.items.length;
      ctx.stage.setAttribute('data-dropped', String(droppedCount()));
    }

    function drop(id) {
      if (state.solved || ctx.isDone()) return;
      if (!OBJECTS[id] || state.dropped[id]) return;
      state.dropped[id] = true;
      state.order.push(id);
      state.level = Math.min(74, state.level + 5);
      ctx.sfx('splash');
      tank.classList.add('is-splash');
      ctx.later(function () { tank.classList.remove('is-splash'); }, 420);
      paintTray();
      paintTank();
      var o = OBJECTS[id];
      statusEl.textContent = (o.float ? '⬆️ Floats! ' : '⬇️ Sinks! ') + o.fact;
      ctx.note((o.float ? 'Floats! ' : 'Sinks! ') + o.fact);
      if (droppedCount() >= r.items.length) {
        state.solved = true;
        ctx.complete({ praise: 'Great observations! You tested every object in the tank. 🌊', delay: 950 });
      }
    }

    paintTray();
    paintTank();

    window.W5_QA = {
      solution: function () {
        return {
          items: r.items.map(function (id) { return { id: id, float: OBJECTS[id].float }; }),
          dropped: droppedCount(),
          total: r.items.length
        };
      }
    };
  }

  window.EGG_3A_CONFIG = {
    id: 'sink-or-float-tank', no: '12', world: 'science',
    title: 'Sink or Float Tank',
    kicker: 'SCIENCE WORLD · 12 · BUOYANCY',
    sub: 'Drop objects into the water tank and watch which ones float and which ones sink.',
    mascot: 'char-raramong.jpg', mascotName: 'Raramong',
    mascotLine: 'Will it float on top or sink to the bottom? Drop it in and let us watch!',
    howTo: [
      'Tap an object in the tray to drop it into the tank.',
      'Watch: it bobs at the water surface if it floats, or falls to the bottom if it sinks.',
      'Every drop pushes water aside, so the water line rises a little. No timer, no penalty.'
    ],
    bandNotes: {
      baby: '3 objects per round (2 float · 1 sink)',
      kids: '4 objects per round (2 float · 2 sink)',
      junior: '5 objects per round (3 float · 2 sink)',
      explorer: '6 objects per round (3 float · 3 sink) · ice and small heavy metal'
    },
    factNote: 'An object floats when it is less dense than water and sinks when it is denser than water. Shape matters too — a boat floats because it spreads its weight.',
    badge: 'Buoyancy Explorer',
    rounds: buildRounds,
    render: render
  };

  window.W53AGame.boot(window.EGG_3A_CONFIG);
})();
