/* ============================================================
   16 · World Homes Builder — Around the World
   Real mechanic: read the climate blueprint, pick a roof / wall / door part
   card, and tap its slot to build six climate-adapted homes.
   Wrong parts only wiggle + hint. All three parts = climate fact.
   No timer, no penalty.
   ============================================================ */
(function () {
  'use strict';

  var HOMES = [
    {
      id: 'igloo', name: 'Igloo', place: 'Arctic · Inuit', climate: '❄️ Freezing wind and snow',
      fact: 'An igloo is built from packed snow blocks. Snow traps air, so inside can stay much warmer than the icy wind outside.',
      clues: { roof: 'Snow-block dome top', wall: 'Snow-block base wall', door: 'Low tunnel entrance' },
      bbox: { roof: [56, 48, 128, 60], wall: [48, 98, 144, 60], door: [92, 108, 56, 48] },
      art: {
        roof: '<path d="M60 104 Q60 54 120 54 Q180 54 180 104 Z" fill="#FFFFFF" stroke="#BBD9EE" stroke-width="3"/><path d="M74 72 H166 M66 88 H174 M62 102 H178" stroke="#D6E8F5" stroke-width="2.4"/><path d="M100 60 V102 M140 60 V102" stroke="#D6E8F5" stroke-width="2.4"/>',
        wall: '<path d="M52 152 V104 H188 V152 Z" fill="#F2FAFF" stroke="#BBD9EE" stroke-width="3"/><path d="M52 120 H188 M52 136 H188" stroke="#D6E8F5" stroke-width="2.4"/><path d="M86 104 V152 M154 104 V152" stroke="#D6E8F5" stroke-width="2.4"/>',
        door: '<path d="M98 152 V126 Q98 112 120 112 Q142 112 142 126 V152 Z" fill="#BFE4FA" stroke="#7FC4EC" stroke-width="3"/><path d="M108 152 V128 Q108 122 120 122 Q132 122 132 128 V152 Z" fill="#E8F6FF"/>'
      }
    },
    {
      id: 'hanok', name: 'Hanok', place: 'Korea', climate: '🌨️ Cold winters, hot summers',
      fact: 'A hanok has a gently curved tile roof and an ondol heated floor that keeps the house warm through cold Korean winters.',
      clues: { roof: 'Curved gray tile roof', wall: 'Wooden posts & white panels', door: 'Sliding lattice door' },
      bbox: { roof: [26, 42, 188, 62], wall: [54, 92, 132, 64], door: [98, 102, 44, 54] },
      art: {
        roof: '<path d="M30 100 Q64 58 120 50 Q176 58 210 100 Q188 92 168 96 L72 96 Q52 92 30 100 Z" fill="#8FA3B8" stroke="#6E849C" stroke-width="3"/><path d="M52 88 Q84 62 120 57 Q156 62 188 88" fill="none" stroke="#B9C8D8" stroke-width="2.4"/><path d="M44 98 H196" stroke="#6E849C" stroke-width="2.4"/>',
        wall: '<rect x="58" y="96" width="124" height="56" rx="2" fill="#FFF7EA" stroke="#D9B98F" stroke-width="3"/><path d="M78 96 V152 M120 96 V152 M162 96 V152" stroke="#C98B5A" stroke-width="5"/><path d="M58 118 H182 M58 136 H182" stroke="#EADCC8" stroke-width="2.4"/>',
        door: '<rect x="102" y="106" width="36" height="46" rx="2" fill="#F6E7CF" stroke="#C98B5A" stroke-width="3"/><path d="M120 106 V152 M111 106 V152 M129 106 V152 M102 124 H138 M102 138 H138" stroke="#C98B5A" stroke-width="2"/>'
      }
    },
    {
      id: 'stilt', name: 'Stilt House', place: 'Southeast Asia', climate: '🌧️ Hot, rainy and flood-prone',
      fact: 'Stilt houses stand on tall wooden posts, so flood water and heavy rain pass underneath and cool air can flow through.',
      clues: { roof: 'Steep thatched roof', wall: 'Plank house on tall posts', door: 'Hatch with ladder steps' },
      bbox: { roof: [40, 36, 160, 56], wall: [58, 80, 124, 76], door: [100, 86, 44, 66] },
      art: {
        roof: '<path d="M44 88 L120 40 L196 88 Q120 80 44 88 Z" fill="#E2C07A" stroke="#C9A254" stroke-width="3"/><path d="M68 80 L92 62 M120 56 V80 M148 62 L172 80 M96 78 L144 78" stroke="#C9A254" stroke-width="2.2"/>',
        wall: '<rect x="66" y="84" width="108" height="36" rx="3" fill="#D9A46B" stroke="#B9814A" stroke-width="3"/><path d="M84 84 V120 M102 84 V120 M120 84 V120 M138 84 V120 M156 84 V120" stroke="#B9814A" stroke-width="2.2"/><path d="M74 120 V152 M98 120 V152 M142 120 V152 M166 120 V152" stroke="#8A5A3A" stroke-width="5" stroke-linecap="round"/><path d="M66 132 H174" stroke="#8A5A3A" stroke-width="3"/>',
        door: '<rect x="108" y="90" width="24" height="34" rx="2" fill="#FFF3D6" stroke="#8A5A3A" stroke-width="3"/><path d="M108 138 L132 124 M108 146 L132 132" stroke="#8A5A3A" stroke-width="3" stroke-linecap="round"/>'
      }
    },
    {
      id: 'adobe', name: 'Adobe House', place: 'US Southwest & Mexico', climate: '☀️ Hot desert days, cool nights',
      fact: 'Thick adobe walls (mud bricks) stay cool in the hot desert day and give back warmth on cool desert nights.',
      clues: { roof: 'Flat roof with wood beams', wall: 'Thick mud-brick wall', door: 'Rounded wooden door' },
      bbox: { roof: [44, 64, 152, 30], wall: [52, 80, 136, 76], door: [98, 102, 44, 54] },
      art: {
        roof: '<rect x="48" y="70" width="144" height="18" rx="6" fill="#E8C79B" stroke="#C99A5E" stroke-width="3"/><path d="M64 74 V84 M88 74 V84 M112 74 V84 M136 74 V84 M160 74 V84 M180 74 V84" stroke="#A8784E" stroke-width="4" stroke-linecap="round"/>',
        wall: '<path d="M56 152 V92 Q56 84 66 84 H174 Q184 84 184 92 V152 Z" fill="#F0CFA2" stroke="#C99A5E" stroke-width="3"/><path d="M60 106 H180 M60 120 H180 M60 134 H180" stroke="#DDB071" stroke-width="2.4"/>',
        door: '<path d="M104 152 V116 Q104 108 120 108 Q136 108 136 116 V152 Z" fill="#B9814A" stroke="#8A5A3A" stroke-width="3"/><path d="M120 112 V152" stroke="#8A5A3A" stroke-width="2.2"/><circle cx="114" cy="132" r="2.4" fill="#FFD54F"/><circle cx="126" cy="132" r="2.4" fill="#FFD54F"/>'
      }
    },
    {
      id: 'yurt', name: 'Yurt (Ger)', place: 'Central Asia · Mongolia', climate: '🌬️ Windy open steppe',
      fact: 'A yurt (ger) is a round felt tent that nomadic families can pack up and carry with them across the steppe.',
      clues: { roof: 'Round pointed roof with crown ring', wall: 'Felt-covered lattice wall', door: 'Bright painted round door' },
      bbox: { roof: [50, 22, 140, 78], wall: [60, 90, 120, 66], door: [98, 102, 44, 54] },
      art: {
        roof: '<path d="M56 96 Q84 58 120 50 Q156 58 184 96 Z" fill="#F6EFE2" stroke="#C9B48F" stroke-width="3"/><path d="M120 50 V40" stroke="#B9814A" stroke-width="4"/><circle cx="120" cy="32" r="9" fill="#FFD54F" stroke="#C99A5E" stroke-width="2.4"/><path d="M120 56 L92 92 M120 56 L148 92 M120 56 L106 92 M120 56 L134 92" stroke="#C9B48F" stroke-width="2.2"/>',
        wall: '<path d="M66 152 V96 Q120 88 174 96 V152 Z" fill="#FFF7EA" stroke="#C9B48F" stroke-width="3"/><path d="M78 104 L102 148 M102 104 L126 148 M126 104 L150 148 M150 104 L174 148 M162 104 L138 148 M138 104 L114 148 M114 104 L90 148 M90 104 L66 148" stroke="#EADCC8" stroke-width="2"/>',
        door: '<rect x="102" y="108" width="36" height="44" rx="4" fill="#FFB477" stroke="#C96A1B" stroke-width="3"/><path d="M120 108 V152" stroke="#C96A1B" stroke-width="2.4"/><circle cx="112" cy="130" r="2.6" fill="#FFD54F"/><circle cx="128" cy="130" r="2.6" fill="#FFD54F"/><path d="M104 116 H136" stroke="#C96A1B" stroke-width="2.4"/>'
      }
    },
    {
      id: 'chalet', name: 'Alpine Chalet', place: 'Swiss Alps', climate: '🏔️ Heavy mountain snow',
      fact: 'A chalet has a steep, wide roof so heavy snow slides right off, and warm wooden walls with a stone base keep out the mountain cold.',
      clues: { roof: 'Steep wide snow roof', wall: 'Timber wall on stone base', door: 'Door with red shutters' },
      bbox: { roof: [22, 28, 196, 70], wall: [58, 86, 124, 70], door: [84, 100, 72, 56] },
      art: {
        roof: '<path d="M26 92 L120 32 L214 92 L196 92 L120 46 L44 92 Z" fill="#B9814A" stroke="#8A5A3A" stroke-width="3"/><path d="M60 74 L120 38 L180 74" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/><path d="M92 92 L120 60 L148 92 Z" fill="#E8C79B"/>',
        wall: '<rect x="62" y="90" width="116" height="62" rx="3" fill="#E8C79B" stroke="#C99A5E" stroke-width="3"/><rect x="62" y="128" width="116" height="24" rx="2" fill="#CFD8E3"/><path d="M62 128 H178" stroke="#A9B8C9" stroke-width="2.4"/><path d="M84 94 V126 M116 94 V126 M146 94 V126" stroke="#C99A5E" stroke-width="2.4"/><path d="M76 140 H96 M108 140 H128 M140 140 H164" stroke="#A9B8C9" stroke-width="2.4"/>',
        door: '<rect x="102" y="104" width="36" height="48" rx="3" fill="#8A5A3A" stroke="#5F3D24" stroke-width="3"/><circle cx="130" cy="130" r="2.6" fill="#FFD54F"/><rect x="88" y="108" width="12" height="34" rx="3" fill="#E4574C"/><rect x="140" y="108" width="12" height="34" rx="3" fill="#E4574C"/>'
      }
    }
  ];
  var HOME_BY_ID = {};
  HOMES.forEach(function (h) { HOME_BY_ID[h.id] = h; });

  var PARTS = [];
  HOMES.forEach(function (h) {
    ['roof', 'wall', 'door'].forEach(function (slot) {
      PARTS.push({ id: h.id + '-' + slot, home: h.id, slot: slot, name: h.clues[slot] });
    });
  });
  var PART_BY_ID = {};
  PARTS.forEach(function (p) { PART_BY_ID[p.id] = p; });

  var BAND_CFG = {
    baby: { decoys: 1, order: ['igloo', 'stilt', 'yurt', 'adobe', 'chalet'], seed: 7101 },
    kids: { decoys: 2, order: ['hanok', 'igloo', 'stilt', 'yurt', 'chalet'], seed: 7201 },
    junior: { decoys: 3, order: ['adobe', 'hanok', 'chalet', 'igloo', 'yurt'], seed: 7301 },
    explorer: { decoys: 4, order: ['chalet', 'yurt', 'hanok', 'adobe', 'stilt'], seed: 7401 }
  };

  function gens(seed) {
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

  function buildRound(band, idx) {
    var cfg = BAND_CFG[band];
    var home = HOME_BY_ID[cfg.order[idx]];
    var rnd = gens(cfg.seed + idx * 59);
    var correct = PARTS.filter(function (p) { return p.home === home.id; });
    var others = PARTS.filter(function (p) { return p.home !== home.id; });
    var decoys = shuffleWith(others, rnd).slice(0, cfg.decoys);
    var tray = shuffleWith(correct.concat(decoys), rnd).map(function (p) { return p.id; });
    return {
      qaId: 'whb-' + band + '-0' + (idx + 1),
      home: home.id, tray: tray,
      prompt: 'Build a ' + home.name + '! Read the climate clue and match its roof, wall and door.',
      hint: home.clues.roof + ' roof · ' + home.clues.wall + ' wall · ' + home.clues.door + ' door. Tap a part card, then tap the matching slot.'
    };
  }

  var ROUNDS = {};
  ['baby', 'kids', 'junior', 'explorer'].forEach(function (b) {
    ROUNDS[b] = [];
    for (var i = 0; i < 5; i++) ROUNDS[b].push(buildRound(b, i));
  });

  function partSvgCrop(part) {
    var h = HOME_BY_ID[part.home];
    var bb = h.bbox[part.slot];
    return '<svg viewBox="' + bb[0] + ' ' + bb[1] + ' ' + bb[2] + ' ' + bb[3] + '" class="whb-part-svg" aria-hidden="true">' + h.art[part.slot] + '</svg>';
  }
  function homeSvg(home, placed) {
    var s = '<svg viewBox="0 0 240 170" class="whb-home-svg" aria-hidden="true">' +
      '<rect x="0" y="0" width="240" height="170" rx="20" fill="#FFF9F0"/>' +
      '<ellipse cx="120" cy="156" rx="100" ry="9" fill="#EADCC8"/>' +
      '<path d="M8 152 H232" stroke="#D9C3A8" stroke-width="3" stroke-linecap="round"/>';
    ['wall', 'roof', 'door'].forEach(function (slot) {
      if (placed[slot]) {
        s += home.art[slot];
      } else {
        var bb = home.bbox[slot];
        s += '<rect x="' + (bb[0] + 4) + '" y="' + (bb[1] + 4) + '" width="' + (bb[2] - 8) + '" height="' + (bb[3] - 8) + '" rx="12" fill="#FFFFFF" fill-opacity="0.5" stroke="#D9C3A8" stroke-width="2.6" stroke-dasharray="7 7"/>';
      }
    });
    return s + '</svg>';
  }

  window.W4BGame.boot({
    id: 'world-homes-builder', no: '16', world: 'world', title: 'World Homes Builder',
    mascot: 'char-byeolsarang.jpg', mascotName: 'Byeolsarang',
    kicker: 'AROUND THE WORLD · CLIMATE-ADAPTED HOMES · WORLD ARCHITECTURE',
    sub: 'Match a roof, wall and door to each climate — igloo, hanok, stilt house, adobe house, yurt and chalet — and learn why each home fits its place.',
    mascotLine: '“People build homes to suit their weather! Snow, rain, desert heat or mountain wind — let’s find the roof, wall and door that fit.”',
    bandNotes: {
      baby: '3 parts + 1 decoy',
      kids: '3 parts + 2 decoys',
      junior: '3 parts + 3 decoys',
      explorer: '3 parts + 4 decoys · all 6 homes'
    },
    howTo: [
      'Read the blueprint: which home is it, and what is its climate?',
      'Tap a part card from the tray (roof, wall or door).',
      'Tap the matching slot — Roof, Wall or Door — on the home frame to place it.',
      'A wrong part only wiggles and gives a clue. When all three parts fit, you get the climate fact!'
    ],
    factNote: 'Architecture fact: the climate of a place — snow, rain, desert heat, wind — shapes the roof, walls and doors people build.',
    badge: 'World Home Architect',
    completeFact: function () { return 'Here is the big idea: people around the world build their homes from local materials to suit their climate — snow blocks in the Arctic, thick mud brick in the desert, steep roofs for snow and stilts for floods.'; },
    rounds: function (band) { return ROUNDS[band]; },
    render: function (ctx) {
      var round = ctx.round;
      var home = HOME_BY_ID[round.home];
      var placed = { roof: null, wall: null, door: null }; /* slot -> part id */
      var selected = null;
      var solved = false;

      function slotBtn(slot) {
        var id = placed[slot];
        var label = slot === 'roof' ? 'Roof' : slot === 'wall' ? 'Wall' : 'Door';
        return '<button type="button" class="whb-slot' + (id ? ' is-filled' : '') + '" data-slot="' + slot + '" aria-label="' + label + ' slot' + (id ? ', filled' : ', empty') + '">' +
          '<span class="whb-slot-tag">' + label + '</span>' +
          '<span class="whb-slot-body">' + (id ? '✓ ' + PART_BY_ID[id].name : 'Tap to place a part') + '</span></button>';
      }
      function trayHtml() {
        return round.tray.map(function (id) {
          var p = PART_BY_ID[id];
          var used = false;
          for (var s in placed) if (placed[s] === id) used = true;
          return '<button type="button" class="whb-part' + (selected === id ? ' is-on' : '') + (used ? ' is-used' : '') + '" data-part="' + id + '" aria-pressed="' + (selected === id ? 'true' : 'false') + '" aria-label="' + p.name + '">' +
            partSvgCrop(p) + '<span class="whb-part-name">' + p.name + '</span></button>';
        }).join('');
      }
      ctx.stage.innerHTML =
        '<div class="whb-wrap">' +
          '<div class="whb-head">' +
            '<span class="whb-title">🏠 Build: <b>' + home.name + '</b></span>' +
            '<span class="whb-climate">' + home.climate + ' · ' + home.place + '</span>' +
          '</div>' +
          '<div class="whb-frame" id="whbFrame">' + homeSvg(home, placed) + '</div>' +
          '<div class="whb-slots" id="whbSlots" role="group" aria-label="Home part slots">' + slotBtn('roof') + slotBtn('wall') + slotBtn('door') + '</div>' +
          '<p class="whb-clues" id="whbClues">Blueprint — Roof: <b>' + home.clues.roof + '</b> · Wall: <b>' + home.clues.wall + '</b> · Door: <b>' + home.clues.door + '</b></p>' +
          '<div class="whb-tray" id="whbTray" role="group" aria-label="Part cards">' + trayHtml() + '</div>' +
          '<p class="sr-status" id="whbStatus" role="status">Tap a part card, then tap its slot on the home.</p>' +
        '</div>';

      var frameEl = document.getElementById('whbFrame');
      var slotsEl = document.getElementById('whbSlots');
      var trayEl = document.getElementById('whbTray');
      var statusEl = document.getElementById('whbStatus');

      function paint() {
        frameEl.innerHTML = homeSvg(home, placed);
        slotsEl.innerHTML = slotBtn('roof') + slotBtn('wall') + slotBtn('door');
        trayEl.innerHTML = trayHtml();
      }

      ctx.stage.addEventListener('click', function (ev) {
        if (solved || ctx.isLocked()) return;
        var t = ev.target;
        var partBtn = t.closest ? t.closest('.whb-part') : null;
        if (partBtn) {
          var pid = partBtn.getAttribute('data-part');
          selected = selected === pid ? null : pid;
          ctx.sfx('tap');
          paint();
          statusEl.textContent = selected ? PART_BY_ID[selected].name + ' picked up — tap the slot it belongs in.' : 'Tap a part card, then tap its slot.';
          return;
        }
        var slotBtnEl = t.closest ? t.closest('.whb-slot') : null;
        if (slotBtnEl) {
          var slot = slotBtnEl.getAttribute('data-slot');
          if (!selected) { ctx.note('Pick a part card from the tray first, then tap this slot.'); return; }
          var p = PART_BY_ID[selected];
          if (placed[slot]) { ctx.note('This slot already has a part. Pick a different part to swap it — or try the empty slot.'); return; }
          if (p.slot !== slot) {
            ctx.oops('That is a ' + p.slot + ' part — it does not fit in the ' + slot + ' spot. Look for the ' + slot + ' slot!');
            return;
          }
          if (p.home !== home.id) {
            ctx.oops('That ' + p.slot + ' belongs to a different home — for ' + HOME_BY_ID[p.home].name + '. This ' + home.name + ' needs: ' + home.clues[slot] + '.');
            return;
          }
          placed[slot] = selected;
          var donePart = PART_BY_ID[selected];
          selected = null;
          ctx.sfx('pop');
          paint();
          statusEl.textContent = donePart.name + ' fits perfectly!';
          if (placed.roof && placed.wall && placed.door) {
            solved = true;
            statusEl.textContent = home.fact;
            ctx.sfx('correct');
            ctx.complete({ praise: home.name + ' built! 🏠', delay: 1400 });
          }
          return;
        }
      });

      paint();

      window.W4B_QA = {
        solution: function () {
          return ['roof', 'wall', 'door'].map(function (s) { return { part: home.id + '-' + s, slot: s }; });
        },
        state: function () { return { placed: { roof: placed.roof, wall: placed.wall, door: placed.door } }; }
      };
    }
  });
})();
