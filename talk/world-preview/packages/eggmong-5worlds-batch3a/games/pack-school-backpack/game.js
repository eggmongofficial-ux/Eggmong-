/* EGGMONG 5 Worlds Batch 3A · 13 Life World — Pack School Backpack
   Mechanic: read the day's plan (rainy, gym, art, library, sunny, swim, music, cold),
   then pack exactly the right items inside the slot and weight limits. Tap an item to
   put it in the bag or take it out, then zip up. Based on KidsHealth backpack safety:
   carry only what you need and keep the load light. No timer, no penalty. */
(function () {
  'use strict';
  var W = window.W53A;

  var TAGS = {
    rain: { label: 'Rainy day', emoji: '🌧️', items: [
      { id: 'raincoat', name: 'Raincoat', emoji: '🧥', w: 3 },
      { id: 'umbrella', name: 'Umbrella', emoji: '☂️', w: 2 }
    ] },
    gym: { label: 'Gym day', emoji: '🏃', items: [
      { id: 'sneakers', name: 'Sneakers', emoji: '👟', w: 2 },
      { id: 'waterbottle', name: 'Water bottle', emoji: '🥤', w: 2 }
    ] },
    art: { label: 'Art day', emoji: '🎨', items: [
      { id: 'paintbrush', name: 'Paintbrush', emoji: '🖌️', w: 1 },
      { id: 'sketchbook', name: 'Sketchbook', emoji: '📒', w: 2 }
    ] },
    library: { label: 'Library day', emoji: '📚', items: [
      { id: 'librarybook', name: 'Library book', emoji: '📚', w: 3 },
      { id: 'librarycard', name: 'Library card', emoji: '🎫', w: 1 }
    ] },
    sun: { label: 'Sunny day', emoji: '☀️', items: [
      { id: 'sunhat', name: 'Sun hat', emoji: '👒', w: 1 },
      { id: 'sunscreen', name: 'Sunscreen', emoji: '🧴', w: 1 }
    ] },
    swim: { label: 'Swim day', emoji: '🏊', items: [
      { id: 'swimsuit', name: 'Swimsuit', emoji: '🩱', w: 2 },
      { id: 'goggles', name: 'Goggles', emoji: '🥽', w: 1 }
    ] },
    music: { label: 'Music day', emoji: '🎵', items: [
      { id: 'musicbook', name: 'Music book', emoji: '🎼', w: 2 },
      { id: 'instrument', name: 'Recorder', emoji: '🎺', w: 3 }
    ] },
    cold: { label: 'Cold day', emoji: '❄️', items: [
      { id: 'sweater', name: 'Sweater', emoji: '🧶', w: 2 },
      { id: 'scarf', name: 'Scarf', emoji: '🧣', w: 1 }
    ] }
  };
  var TAG_ORDER = ['rain', 'gym', 'art', 'library', 'sun', 'swim', 'music', 'cold'];
  var ITEMS = {};
  TAG_ORDER.forEach(function (t) {
    TAGS[t].items.forEach(function (it) { ITEMS[it.id] = { id: it.id, name: it.name, emoji: it.emoji, w: it.w, tag: t }; });
  });

  var BAND_CFG = {
    baby: { plans: [['rain'], ['gym'], ['art'], ['library'], ['sun']], slots: 4, buffer: 3, distractors: 2 },
    kids: { plans: [['rain', 'gym'], ['art', 'library'], ['sun', 'swim'], ['music', 'cold'], ['rain', 'art']], slots: 5, buffer: 2, distractors: 2 },
    junior: { plans: [['rain', 'gym'], ['art', 'library'], ['sun', 'swim'], ['music', 'cold'], ['gym', 'library']], slots: 5, buffer: 0, distractors: 3 },
    explorer: { plans: [['rain', 'gym', 'art'], ['library', 'sun', 'swim'], ['music', 'cold', 'rain'], ['art', 'gym', 'music'], ['swim', 'library', 'sun']], slots: 6, buffer: 0, distractors: 4 }
  };

  function buildRounds(band) {
    var cfg = BAND_CFG[band] || BAND_CFG.kids;
    var out = [];
    for (var i = 0; i < 5; i++) {
      var tags = cfg.plans[i % cfg.plans.length];
      var needed = [];
      tags.forEach(function (t) { TAGS[t].items.forEach(function (it) { needed.push(it.id); }); });
      var others = TAG_ORDER.filter(function (t) { return tags.indexOf(t) === -1; });
      var extras = [];
      for (var k = 0; k < cfg.distractors; k++) {
        var t = others[(i * 2 + k) % others.length];
        var items = TAGS[t].items;
        var pick = items[(i + k) % items.length];
        if (extras.indexOf(pick.id) === -1) extras.push(pick.id);
      }
      var shelf = W.seededShuffle(needed.concat(extras), 8300 + i * 67 + band.length * 11);
      var needW = 0;
      needed.forEach(function (id) { needW += ITEMS[id].w; });
      var needNames = needed.map(function (id) { return ITEMS[id].name; }).join(', ');
      var tagNames = tags.map(function (tt) { return TAGS[tt].label; }).join(' + ');
      out.push({
        qaId: 'psb-' + band + '-0' + (i + 1),
        tags: tags,
        needed: needed,
        extras: extras,
        shelf: shelf,
        slots: cfg.slots,
        weightLimit: needW + cfg.buffer,
        prompt: 'Check today’s plan, pack the right items, then zip up!',
        speech: 'Today is ' + tagNames + '. Pack ' + needNames + '. Tap an item to put it in the backpack, then tap Zip up.'
      });
    }
    return out;
  }

  var BAG_SVG = '<svg viewBox="0 0 90 110" class="psb-bag-svg" aria-hidden="true">' +
    '<path d="M24 34 C24 12 66 12 66 34" fill="none" stroke="#8E77D6" stroke-width="6" stroke-linecap="round"/>' +
    '<rect x="12" y="30" width="66" height="72" rx="18" fill="#B6A0F5" stroke="#8E77D6" stroke-width="3"/>' +
    '<rect x="24" y="58" width="42" height="30" rx="10" fill="#EAE4FF" stroke="#8E77D6" stroke-width="2.4"/>' +
    '<path d="M24 70 h42" stroke="#8E77D6" stroke-width="2.4" stroke-dasharray="4 3"/>' +
    '</svg>';

  function render(ctx) {
    var r = ctx.round;
    var state = { inBag: [], solved: false };

    function totalW() { var w = 0; state.inBag.forEach(function (id) { w += ITEMS[id].w; }); return w; }
    function hasAllNeeded() { return r.needed.every(function (id) { return state.inBag.indexOf(id) !== -1; }); }
    function extrasInBag() { return state.inBag.filter(function (id) { return r.needed.indexOf(id) === -1; }); }

    ctx.stage.innerHTML =
      '<div class="psb-wrap">' +
        '<div class="psb-plan" id="psbPlan"></div>' +
        '<div class="psb-middle">' +
          '<div class="psb-bag" id="psbBag">' + BAG_SVG + '<div class="psb-bag-items" id="psbBagItems"></div></div>' +
          '<div class="psb-info">' +
            '<p class="psb-info-line" id="psbSlots">Slots 0 / ' + r.slots + '</p>' +
            '<p class="psb-info-line" id="psbWeight">Weight 0 / ' + r.weightLimit + '</p>' +
            '<p class="psb-mood" id="psbMood" role="status">Tap items to pack.</p>' +
          '</div>' +
        '</div>' +
        '<div class="psb-shelf" id="psbShelf" role="group" aria-label="Item shelf"></div>' +
        '<button class="ctrl-btn ctrl-btn--primary psb-zip" id="zipBtn" type="button">🎒 Zip up!</button>' +
      '</div>';

    var shelf = document.getElementById('psbShelf');
    var bagItems = document.getElementById('psbBagItems');
    var slotsEl = document.getElementById('psbSlots');
    var weightEl = document.getElementById('psbWeight');
    var moodEl = document.getElementById('psbMood');

    function paint() {
      var plan = '';
      r.tags.forEach(function (t) {
        plan += '<span class="psb-tag">' + TAGS[t].emoji + ' ' + ctx.esc(TAGS[t].label) + '</span>';
      });
      plan += '<span class="psb-plan-list" id="psbPlanList">' + r.needed.map(function (id) {
        var done = state.inBag.indexOf(id) !== -1;
        return '<span class="psb-need' + (done ? ' is-done' : '') + '">' + (done ? '✓ ' : '') + ITEMS[id].emoji + ' ' + ctx.esc(ITEMS[id].name) + '</span>';
      }).join('') + '</span>';
      document.getElementById('psbPlan').innerHTML = plan;

      var html = '';
      r.shelf.forEach(function (id) {
        var it = ITEMS[id];
        var inBag = state.inBag.indexOf(id) !== -1;
        html += '<button class="psb-item' + (inBag ? ' is-in' : '') + '" type="button" data-item="' + id + '" aria-pressed="' + (inBag ? 'true' : 'false') + '" aria-label="' + ctx.esc(it.name + ', weight ' + it.w) + '">' +
          '<span class="psb-item-emoji" aria-hidden="true">' + it.emoji + '</span>' +
          '<span class="psb-item-name">' + ctx.esc(it.name) + '</span>' +
          '<span class="psb-item-w">' + it.w + ' wt</span>' +
          '</button>';
      });
      shelf.innerHTML = html;
      Array.prototype.forEach.call(shelf.querySelectorAll('.psb-item'), function (b) {
        b.addEventListener('click', function () { toggle(b.getAttribute('data-item')); });
      });

      bagItems.innerHTML = state.inBag.map(function (id) {
        return '<span class="psb-bag-chip" title="' + ctx.esc(ITEMS[id].name) + '">' + ITEMS[id].emoji + '</span>';
      }).join('');
      slotsEl.textContent = 'Slots ' + state.inBag.length + ' / ' + r.slots;
      weightEl.textContent = 'Weight ' + totalW() + ' / ' + r.weightLimit;
      ctx.stage.setAttribute('data-bag', String(state.inBag.length));
      ctx.stage.setAttribute('data-weight', String(totalW()));
      ctx.stage.setAttribute('data-needed', String(r.needed.length));
    }

    function toggle(id) {
      if (state.solved || ctx.isDone()) return;
      var idx = state.inBag.indexOf(id);
      if (idx !== -1) {
        state.inBag.splice(idx, 1);
        ctx.sfx('tap');
        moodEl.textContent = ITEMS[id].name + ' taken out of the backpack.';
        paint();
        return;
      }
      if (state.inBag.length >= r.slots) {
        ctx.sfx('oops');
        moodEl.textContent = 'No room left! The backpack is full (' + r.slots + ' slots).';
        ctx.note('No room left! Take something out before adding another item.');
        return;
      }
      if (totalW() + ITEMS[id].w > r.weightLimit) {
        ctx.sfx('oops');
        moodEl.textContent = 'Too heavy! That would make the backpack ' + (totalW() + ITEMS[id].w) + ' wt (limit ' + r.weightLimit + ' wt).';
        ctx.note('Too heavy! The backpack limit is ' + r.weightLimit + ' wt. Choose the items on today’s plan first.');
        return;
      }
      state.inBag.push(id);
      ctx.sfx('pop');
      if (r.needed.indexOf(id) === -1) {
        moodEl.textContent = ITEMS[id].name + ' is not on today’s plan. Take it out before you zip up.';
      } else {
        moodEl.textContent = ITEMS[id].name + ' packed.';
      }
      paint();
    }

    document.getElementById('zipBtn').addEventListener('click', function () {
      if (state.solved || ctx.isDone()) return;
      var missing = r.needed.filter(function (id) { return state.inBag.indexOf(id) === -1; });
      var extra = extrasInBag();
      if (missing.length) {
        ctx.oops('Not ready yet — the plan still needs ' + missing.map(function (id) { return ITEMS[id].name; }).join(', ') + '.', true);
        moodEl.textContent = 'Still missing ' + missing.length + ' item' + (missing.length > 1 ? 's' : '') + ' from today’s plan.';
        return;
      }
      if (extra.length) {
        ctx.oops('Almost! Take out the items that are not on today’s plan: ' + extra.map(function (id) { return ITEMS[id].name; }).join(', ') + '.', true);
        moodEl.textContent = 'Too many things! Tap the extra items to take them out.';
        return;
      }
      state.solved = true;
      ctx.sfx('correct');
      moodEl.textContent = 'Backpack packed and zipped!';
      ctx.complete({ praise: 'Packed and zipped! Everything you need for today, and nothing extra. 🎒', delay: 900 });
    });

    paint();

    window.W5_QA = {
      solution: function () {
        return { needed: r.needed.slice(), extras: r.extras.slice(), inBag: state.inBag.slice(), slots: r.slots, weightLimit: r.weightLimit };
      }
    };
  }

  window.EGG_3A_CONFIG = {
    id: 'pack-school-backpack', no: '13', world: 'life',
    title: 'Pack School Backpack',
    kicker: 'LIFE WORLD · 13 · DAILY PLANNING',
    sub: 'Read today’s plan, pack exactly the right items, and stay inside the slot and weight limits.',
    mascot: 'char-jjamong.jpg', mascotName: 'Jjamong',
    mascotLine: 'A light backpack is a happy back! Let us pack only what today needs.',
    howTo: [
      'Read today’s plan chips and the list of items you need.',
      'Tap an item to put it in the backpack. Tap it again to take it out.',
      'Watch the slots and weight. When the bag is right, tap 🎒 Zip up!'
    ],
    bandNotes: {
      baby: '1 plan (2 items) · 2 extras · 4 slots',
      kids: '2 plans (4 items) · 2 extras · 5 slots · weight +2',
      junior: '2 plans (4 items) · 3 extras · exact weight limit',
      explorer: '3 plans (6 items) · 4 extras · 6 slots · exact weight limit'
    },
    factNote: 'Doctors and physical therapists suggest carrying no more than about 10–20% of your body weight, using both straps (KidsHealth). This game uses simple unit weights.',
    badge: 'Backpack Planner',
    rounds: buildRounds,
    render: render
  };

  window.W53AGame.boot(window.EGG_3A_CONFIG);
})();
