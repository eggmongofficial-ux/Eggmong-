/* ============================================================
   13 · World Bread Bakery — Around the World
   Real mechanic: read the bakery order ticket, then tap the correct recipe cards
   (dough → shape → bake) from a tray that includes decoy cards from other breads.
   Tapping a wrong card only wiggles (no penalty). When every slot is filled,
   press 🔥 Bake to reveal the bread and where it comes from.
   ============================================================ */
(function () {
  'use strict';

  var BREADS = {
    baguette: {
      name: 'Baguette', icon: '🥖', origin: 'France · Europe',
      dough: 'Wheat yeast dough', shape: 'Long thin loaf', bake: 'Steam oven',
      fact: 'A baguette is a long, thin French loaf with a crisp crust. Bakers score diagonal cuts in the top so the loaf rises in the oven.',
      hint: 'A baguette is long and thin, and it is baked in a steam oven.'
    },
    naan: {
      name: 'Naan', icon: '🫓', origin: 'India · South Asia',
      dough: 'Yogurt dough', shape: 'Round flatbread', bake: 'Clay tandoor oven',
      fact: 'Naan is a soft flatbread from South Asia. Bakers stick it to the inside wall of a very hot clay tandoor oven.',
      hint: 'Naan is a round flatbread made with yogurt dough and baked in a clay tandoor oven.'
    },
    tortilla: {
      name: 'Tortilla', icon: '🌮', origin: 'Mexico · North America',
      dough: 'Corn (maize) dough', shape: 'Thin round disc', bake: 'Hot flat griddle',
      fact: 'Tortillas are thin flatbreads made from corn (maize) or wheat flour. People in Mexico have eaten them for thousands of years.',
      hint: 'A tortilla is a thin round disc made from corn dough and cooked on a hot flat griddle.'
    },
    pretzel: {
      name: 'Pretzel', icon: '🥨', origin: 'Germany · Europe',
      dough: 'Salty wheat dough', shape: 'Knotted loop', bake: 'Hot baking oven',
      fact: 'A pretzel is a bread twisted into a knot. It is especially famous in Germany, where it is called a Brezel.',
      hint: 'A pretzel is a knotted loop of salty wheat dough baked in a hot oven.'
    },
    pita: {
      name: 'Pita', icon: '🫓', origin: 'Middle East · Western Asia',
      dough: 'Simple wheat dough', shape: 'Puffy pocket round', bake: 'Blazing hot oven',
      fact: 'Pita is a round flatbread that puffs up in a very hot oven, creating a pocket you can stuff with food. It is a staple across the Middle East and Mediterranean.',
      hint: 'Pita is a round pocket bread that puffs up in a blazing hot oven.'
    },
    croissant: {
      name: 'Croissant', icon: '🥐', origin: 'France · Europe',
      dough: 'Butter-layered dough', shape: 'Crescent roll', bake: 'French baking oven',
      fact: 'The croissant is a flaky, crescent-shaped pastry famous in France. Its ancestor, the kipferl, came from Austria.',
      hint: 'A croissant is a crescent roll made from butter-layered dough.'
    }
  };
  var ORDER = ['baguette', 'naan', 'tortilla', 'pretzel', 'pita', 'croissant'];
  var SETS = {
    baby: ['baguette', 'tortilla', 'pita', 'pretzel', 'naan'],
    kids: ['naan', 'pretzel', 'pita', 'croissant', 'baguette'],
    junior: ['tortilla', 'croissant', 'baguette', 'naan', 'pretzel'],
    explorer: ['pita', 'croissant', 'tortilla', 'pretzel', 'baguette']
  };
  var BAND_CFG = {
    baby: { slots: ['shape', 'bake'], decoys: 1 },
    kids: { slots: ['dough', 'shape', 'bake'], decoys: 2 },
    junior: { slots: ['dough', 'shape', 'bake'], decoys: 3 },
    explorer: { slots: ['dough', 'shape', 'bake'], decoys: 4 }
  };
  var SLOT_LABEL = { dough: 'Dough', shape: 'Shape', bake: 'Bake' };
  var SLOT_STEP = { dough: 'Step 1', shape: 'Step 2', bake: 'Step 3' };

  function buildRound(band, idx) {
    var cfg = BAND_CFG[band];
    var bid = SETS[band][idx];
    var bread = BREADS[bid];
    var correctTexts = {};
    var cards = [];
    cfg.slots.forEach(function (type, i) {
      var id = bid + '_' + type;
      correctTexts[bread[type]] = true;
      cards.push({ id: id, type: type, text: bread[type], bread: bid, correct: true, step: i + 1 });
    });
    /* decoys: cards from other breads whose text is not equal to any correct card text */
    var pool = [];
    ORDER.forEach(function (ob) {
      if (ob === bid) return;
      cfg.slots.forEach(function (type) {
        var text = BREADS[ob][type];
        if (!correctTexts[text]) pool.push({ id: ob + '_' + type, type: type, text: text, bread: ob, correct: false });
      });
    });
    for (var d = 0; d < cfg.decoys && pool.length; d++) {
      var pick = pool[(idx * 3 + d * 5) % pool.length];
      cards.push(pick);
      var usedTexts = {};
      cards.forEach(function (c) { usedTexts[c.text] = true; });
      pool = pool.filter(function (p) { return p.id !== pick.id && !usedTexts[p.text]; });
    }
    /* second slot label for 2-slot (baby) rounds: Shape = step 1, Bake = step 2 */
    if (cfg.slots.length === 2) {
      cards.forEach(function (c) { c.step = cfg.slots.indexOf(c.type) + 1; });
    }
    /* shuffle tray deterministically */
    var shuffled = cards.slice();
    var s = 8800 + idx * 37 + band.length * 13;
    function rnd() { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }
    for (var k = shuffled.length - 1; k > 0; k--) {
      var j = Math.floor(rnd() * (k + 1));
      var t = shuffled[k]; shuffled[k] = shuffled[j]; shuffled[j] = t;
    }
    return {
      qaId: 'wbb-' + band + '-0' + (idx + 1),
      bread: bid, name: bread.name, slots: cfg.slots.slice(), cards: shuffled,
      prompt: 'Bakery order: ' + bread.name + '! Tap the recipe cards that belong to it, then press Bake.',
      hint: bread.hint
    };
  }

  var ROUNDS = {};
  ['baby', 'kids', 'junior', 'explorer'].forEach(function (b) {
    ROUNDS[b] = [];
    for (var i = 0; i < 5; i++) ROUNDS[b].push(buildRound(b, i));
  });

  /* ---------- SVG art ---------- */
  function cardSvg(card) {
    var s = '<svg viewBox="0 0 48 40" aria-hidden="true">';
    if (card.type === 'dough') {
      s += '<path d="M8 20 H40 Q36 36 24 36 Q12 36 8 20 Z" fill="#F1DCC0" stroke="#CDB08A" stroke-width="2.4"/>' +
        '<ellipse cx="24" cy="18" rx="13" ry="6" fill="#F7E7C8" stroke="#CDB08A" stroke-width="2"/>' +
        '<circle cx="20" cy="17" r="1.6" fill="#E3C89A"/><circle cx="27" cy="19" r="1.4" fill="#E3C89A"/>';
    } else if (card.type === 'shape') {
      if (card.bread === 'baguette') {
        s += '<ellipse cx="24" cy="20" rx="20" ry="7" fill="#E8B86B" stroke="#C9934A" stroke-width="2" transform="rotate(-20 24 20)"/>' +
          '<path d="M14 17 l3 -4 M20 21 l3 -4 M26 23 l3 -4 M32 24 l3 -4" stroke="#C9934A" stroke-width="2" stroke-linecap="round"/>';
      } else if (card.bread === 'naan') {
        s += '<ellipse cx="24" cy="20" rx="18" ry="12" fill="#EBC27A" stroke="#C9934A" stroke-width="2"/>' +
          '<ellipse cx="17" cy="16" rx="3.4" ry="2.2" fill="#D9A85A" opacity=".75"/><ellipse cx="28" cy="22" rx="3.8" ry="2.4" fill="#D9A85A" opacity=".75"/><circle cx="26" cy="14" r="1.6" fill="#7BB661"/>';
      } else if (card.bread === 'tortilla') {
        s += '<ellipse cx="24" cy="20" rx="17" ry="14" fill="#F3E2B8" stroke="#D9C48A" stroke-width="2"/>' +
          '<ellipse cx="20" cy="17" rx="2.4" ry="1.8" fill="#D9C48A" opacity=".7"/><ellipse cx="29" cy="23" rx="2.8" ry="2" fill="#D9C48A" opacity=".7"/>';
      } else if (card.bread === 'pretzel') {
        s += '<path d="M9 29 Q14 8 24 16 Q34 8 39 29 Q24 36 9 29 Z" fill="none" stroke="#B9793E" stroke-width="5" stroke-linejoin="round"/>' +
          '<path d="M16 24 Q24 14 32 24" fill="none" stroke="#B9793E" stroke-width="5" stroke-linecap="round"/>' +
          '<circle cx="17" cy="14" r="1.2" fill="#FFFFFF"/><circle cx="31" cy="16" r="1.2" fill="#FFFFFF"/><circle cx="24" cy="26" r="1.2" fill="#FFFFFF"/>';
      } else if (card.bread === 'pita') {
        s += '<ellipse cx="24" cy="20" rx="17" ry="13" fill="#F0D69C" stroke="#D1B06A" stroke-width="2"/>' +
          '<ellipse cx="24" cy="18" rx="9" ry="5.5" fill="#FFF6DF" stroke="#D1B06A" stroke-width="1.6"/>';
      } else {
        s += '<path d="M7 25 Q16 8 33 9 Q45 13 43 24 Q35 22 28 26 Q20 31 14 29 Q9 28 7 25 Z" fill="#E8B86B" stroke="#C9934A" stroke-width="2" stroke-linejoin="round"/>' +
          '<path d="M16 20 l4 3 M24 15 l2 5 M32 16 l-1 5" stroke="#C9934A" stroke-width="2" stroke-linecap="round"/>';
      }
    } else {
      /* bake */
      if (card.bread === 'naan') {
        s += '<path d="M14 32 Q10 16 16 10 L32 10 Q38 16 34 32 Z" fill="#C9855A" stroke="#A6673F" stroke-width="2.4"/>' +
          '<ellipse cx="24" cy="12" rx="9" ry="4" fill="#5A3B2A"/><circle cx="24" cy="22" r="4" fill="#FFD54F"/>';
      } else if (card.bread === 'tortilla') {
        s += '<rect x="8" y="20" width="32" height="6" rx="3" fill="#5A6675"/><path d="M40 23 H46" stroke="#5A6675" stroke-width="3" stroke-linecap="round"/>' +
          '<path d="M16 14 q3 -4 0 -8 M24 14 q3 -4 0 -8 M32 14 q3 -4 0 -8" fill="none" stroke="#F2B56B" stroke-width="2.4" stroke-linecap="round"/>';
      } else if (card.bread === 'pita') {
        s += '<rect x="10" y="16" width="28" height="20" rx="6" fill="#C9855A"/>' +
          '<rect x="16" y="21" width="16" height="11" rx="4" fill="#FFB477"/>' +
          '<path d="M18 20 q3 -6 0 -10 M24 20 q3 -6 0 -10 M30 20 q3 -6 0 -10" fill="none" stroke="#F08A24" stroke-width="2.4" stroke-linecap="round"/>';
      } else if (card.bread === 'croissant') {
        s += '<rect x="9" y="14" width="30" height="22" rx="6" fill="#D9D2C4" stroke="#B8B0A0" stroke-width="2"/>' +
          '<rect x="15" y="20" width="18" height="11" rx="3" fill="#8FB4D6"/>' +
          '<circle cx="13" cy="19" r="1.8" fill="#5A6675"/><circle cx="35" cy="19" r="1.8" fill="#5A6675"/>';
      } else {
        s += '<rect x="10" y="16" width="28" height="20" rx="6" fill="#D9D2C4" stroke="#B8B0A0" stroke-width="2"/>' +
          '<rect x="16" y="21" width="16" height="10" rx="3" fill="#FFD54F"/>' +
          '<path d="M17 11 q3 -4 0 -8 M24 13 q3 -4 0 -8 M31 11 q3 -4 0 -8" fill="none" stroke="#B8C8DA" stroke-width="2.4" stroke-linecap="round"/>';
      }
    }
    return s + '</svg>';
  }
  function breadBigSvg(bid) {
    var s = '<svg viewBox="0 0 96 70" aria-hidden="true">';
    s += '<ellipse cx="48" cy="60" rx="36" ry="7" fill="#F1E4CC"/>';
    if (bid === 'baguette') {
      s += '<ellipse cx="48" cy="34" rx="40" ry="13" fill="#E8B86B" stroke="#C9934A" stroke-width="3" transform="rotate(-12 48 34)"/>' +
        '<path d="M22 28 l6 -8 M34 34 l6 -8 M46 37 l6 -8 M58 38 l6 -8" stroke="#C9934A" stroke-width="3" stroke-linecap="round"/>';
    } else if (bid === 'naan') {
      s += '<ellipse cx="48" cy="36" rx="36" ry="22" fill="#EBC27A" stroke="#C9934A" stroke-width="3"/>' +
        '<ellipse cx="36" cy="30" rx="6" ry="4" fill="#D9A85A" opacity=".7"/><ellipse cx="58" cy="42" rx="7" ry="4" fill="#D9A85A" opacity=".7"/><circle cx="54" cy="26" r="3" fill="#7BB661"/>';
    } else if (bid === 'tortilla') {
      s += '<ellipse cx="48" cy="36" rx="34" ry="26" fill="#F3E2B8" stroke="#D9C48A" stroke-width="3"/>' +
        '<ellipse cx="40" cy="30" rx="5" ry="3.4" fill="#D9C48A" opacity=".7"/><ellipse cx="58" cy="42" rx="6" ry="4" fill="#D9C48A" opacity=".7"/>';
    } else if (bid === 'pretzel') {
      s += '<path d="M16 52 Q26 12 48 30 Q70 12 80 52 Q48 64 16 52 Z" fill="none" stroke="#B9793E" stroke-width="9" stroke-linejoin="round"/>' +
        '<path d="M30 44 Q48 24 66 44" fill="none" stroke="#B9793E" stroke-width="9" stroke-linecap="round"/>' +
        '<circle cx="32" cy="24" r="2.2" fill="#FFFFFF"/><circle cx="64" cy="26" r="2.2" fill="#FFFFFF"/><circle cx="48" cy="46" r="2.2" fill="#FFFFFF"/>';
    } else if (bid === 'pita') {
      s += '<ellipse cx="48" cy="36" rx="34" ry="26" fill="#F0D69C" stroke="#D1B06A" stroke-width="3"/>' +
        '<ellipse cx="48" cy="32" rx="18" ry="10" fill="#FFF6DF" stroke="#D1B06A" stroke-width="2.4"/>';
    } else {
      s += '<path d="M12 46 Q30 14 64 16 Q88 24 84 44 Q68 42 56 48 Q40 58 28 54 Q18 54 12 46 Z" fill="#E8B86B" stroke="#C9934A" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M30 36 l7 5 M46 26 l4 9 M62 28 l-2 9" stroke="#C9934A" stroke-width="3" stroke-linecap="round"/>';
    }
    return s + '</svg>';
  }

  window.W3BGame.boot({
    id: 'world-bread-bakery', no: '13', world: 'world', title: 'World Bread Bakery',
    mascot: 'char-byeolsarang.jpg', mascotName: 'Byeolsarang',
    kicker: 'AROUND THE WORLD · BREADS · RECIPES',
    sub: 'Read each bakery order and pick the right dough, shape and bake cards to craft breads from around the world.',
    mascotLine: '“Every country has a favorite bread! Follow the recipe cards, bake it in the oven, and find out where it was born.”',
    bandNotes: {
      baby: '2 slots (shape + bake) · 1 decoy card',
      kids: '3 slots (dough + shape + bake) · 2 decoys',
      junior: '3 slots · 3 decoys',
      explorer: '3 slots · 4 decoys'
    },
    howTo: [
      'Read the order ticket: which bread does the customer want?',
      'Look at the recipe cards in the tray. Tap the cards that belong to that bread.',
      'Correct cards jump into their slot (Dough → Shape → Bake). Wrong cards just wiggle.',
      'When every slot is filled, press 🔥 Bake to see the bread and where it comes from.'
    ],
    factNote: 'Bread fact: flatbreads like tortilla, naan and pita are some of the oldest breads in the world — people have baked them on hot stones, griddles and clay ovens for thousands of years.',
    badge: 'World Baker',
    completeFact: function () { return 'Baguette (France), Naan (India), Tortilla (Mexico), Pretzel (Germany), Pita (Middle East) and Croissant (France) — six breads, six stories.'; },
    rounds: function (band) { return ROUNDS[band]; },
    render: function (ctx) {
      var round = ctx.round;
      var filled = {};   /* slot type -> card */
      var used = {};     /* card id -> true */
      var baked = false;

      function slotsHtml() {
        return round.slots.map(function (type, i) {
          var card = filled[type];
          return '<div class="wbb-slot' + (card ? ' is-filled' : '') + '" data-slot="' + type + '">' +
            '<span class="wbb-slot-step">Step ' + (i + 1) + ' · ' + SLOT_LABEL[type] + '</span>' +
            (card ? '<span>' + card.text + '</span>' : '<span class="wbb-slot-empty">' + SLOT_LABEL[type] + ' card</span>') +
            '</div>';
        }).join('');
      }
      function trayHtml() {
        return round.cards.map(function (c) {
          return '<button class="wbb-card' + (used[c.id] ? ' is-used' : '') + '" type="button" data-card="' + c.id + '" aria-label="' + c.text + ' card">' + cardSvg(c) + '<span>' + c.text + '</span></button>';
        }).join('');
      }

      ctx.stage.innerHTML =
        '<div class="wbb-wrap">' +
          '<div class="wbb-order"><b>🧾 Order: ' + BREADS[round.bread].icon + ' ' + round.name + '</b><span>Fill the recipe slots, then press 🔥 Bake!</span></div>' +
          '<div class="wbb-slots' + (round.slots.length === 2 ? ' is-two' : '') + '" id="wbbSlots" role="group" aria-label="Recipe slots">' + slotsHtml() + '</div>' +
          '<div class="wbb-tray" id="wbbTray" role="group" aria-label="Recipe cards">' + trayHtml() + '</div>' +
          '<div class="stage-controls">' +
            '<button class="ctrl-btn ctrl-btn--primary" type="button" id="bakeBtn">🔥 Bake!</button>' +
          '</div>' +
          '<div id="wbbResult"></div>' +
          '<p class="sr-status" id="wbbStatus" role="status"></p>' +
        '</div>';

      var slotsEl = document.getElementById('wbbSlots');
      var trayEl = document.getElementById('wbbTray');
      var resultEl = document.getElementById('wbbResult');
      var statusEl = document.getElementById('wbbStatus');
      var slotsFull = function () { return round.slots.every(function (t) { return !!filled[t]; }); };

      function repaint() {
        slotsEl.innerHTML = slotsHtml();
        trayEl.innerHTML = trayHtml();
      }

      function bake() {
        if (baked || ctx.isLocked()) return;
        if (!slotsFull()) {
          ctx.note('The recipe is not finished yet. Fill every slot first, then press 🔥 Bake!');
          return;
        }
        baked = true;
        var bread = BREADS[round.bread];
        ctx.sfx('correct');
        statusEl.textContent = 'Baked! ' + bread.name + ' — ' + bread.origin;
        resultEl.innerHTML =
          '<div class="wbb-result" id="wbbResultCard">' +
            breadBigSvg(round.bread) +
            '<h3>' + bread.icon + ' ' + bread.name + '</h3>' +
            '<p class="wbb-origin">📍 ' + bread.origin + '</p>' +
            '<p>' + bread.fact + '</p>' +
            '<button class="btn-gold" type="button" id="nextBreadBtn">Next bread →</button>' +
          '</div>';
        ctx.say(bread.name + '. ' + bread.fact);
        var next = document.getElementById('nextBreadBtn');
        if (next) next.addEventListener('click', function () {
          ctx.sfx('tap');
          ctx.complete({ praise: bread.name + ' baked! ' + bread.icon, delay: 900 });
        });
      }

      ctx.stage.addEventListener('click', function (ev) {
        if (baked || ctx.isLocked()) return;
        var cb = ev.target.closest ? ev.target.closest('.wbb-card') : null;
        if (cb) {
          var id = cb.getAttribute('data-card');
          if (used[id]) return;
          var card = null;
          round.cards.forEach(function (c) { if (c.id === id) card = c; });
          if (!card) return;
          if (!card.correct) {
            cb.classList.add('is-bad');
            window.setTimeout(function () { cb.classList.remove('is-bad'); }, 420);
            ctx.oops('That card is not part of a ' + round.name + ' recipe. Try another card!');
            return;
          }
          filled[card.type] = card;
          used[id] = true;
          ctx.sfx('pop');
          repaint();
          statusEl.textContent = card.text + ' → ' + SLOT_LABEL[card.type] + ' slot. ' + (slotsFull() ? 'Recipe complete — press 🔥 Bake!' : 'Keep going!');
          return;
        }
        if (ev.target.closest && ev.target.closest('#bakeBtn')) { bake(); }
      });

      statusEl.textContent = 'Tap the cards that belong to a ' + round.name + ' recipe.';

      window.W3B_QA = {
        solution: function () {
          var ids = [];
          round.cards.forEach(function (c) { if (c.correct) ids.push(c.id); });
          return { cards: ids, slots: round.slots.slice(), name: round.name };
        },
        filledCount: function () { return Object.keys(filled).length; }
      };
    }
  });
})();
