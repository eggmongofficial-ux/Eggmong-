/* ============================================================
   09 · Spacecraft Packer — Future Lab
   Real mechanic: load cargo into a spacecraft within a weight limit and a
   volume limit while meeting the mission needs (water, oxygen, food, science).
   Tap + / − on each cargo card, watch the two bars, then press Launch.
   No timer, no penalty.
   ============================================================ */
(function () {
  'use strict';

  var ITEMS = {
    water: { name: 'Water', w: 2, v: 2, sci: 0, svg: 'water' },
    oxygen: { name: 'Oxygen', w: 1, v: 3, sci: 0, svg: 'oxygen' },
    food: { name: 'Food Pack', w: 2, v: 3, sci: 0, svg: 'food' },
    medkit: { name: 'Med Kit', w: 1, v: 1, sci: 0, svg: 'medkit' },
    seeds: { name: 'Seed Bank', w: 1, v: 1, sci: 2, svg: 'seeds' },
    telescope: { name: 'Telescope', w: 3, v: 4, sci: 3, svg: 'telescope' },
    rockLab: { name: 'Rock Lab', w: 2, v: 2, sci: 2, svg: 'rockLab' },
    rover: { name: 'Mini Rover', w: 4, v: 3, sci: 4, svg: 'rover' },
    solarKit: { name: 'Solar Kit', w: 2, v: 2, sci: 1, svg: 'solarKit' }
  };

  function limitsOf(sol) {
    var w = 0, v = 0, sci = 0, food = 0;
    Object.keys(sol).forEach(function (k) {
      w += ITEMS[k].w * sol[k]; v += ITEMS[k].v * sol[k]; sci += ITEMS[k].sci * sol[k];
      if (k === 'food') food += sol[k];
    });
    return { maxW: w, maxV: v, sci: sci, food: food };
  }
  function R(items, sol) {
    var L = limitsOf(sol);
    return {
      items: items, sol: sol,
      maxW: L.maxW, maxV: L.maxV,
      need: { water: sol.water || 0, oxygen: sol.oxygen || 0, food: L.food, sci: L.sci }
    };
  }

  var ROUNDS = {
    baby: [
      R(['water', 'oxygen', 'food', 'seeds'], { water: 1, oxygen: 1 }),
      R(['water', 'oxygen', 'food', 'seeds'], { water: 1, oxygen: 1, seeds: 1 }),
      R(['water', 'oxygen', 'food', 'seeds'], { water: 2, oxygen: 1 }),
      R(['water', 'oxygen', 'food', 'seeds'], { water: 1, oxygen: 1, food: 1 }),
      R(['water', 'oxygen', 'food', 'seeds'], { water: 1, oxygen: 1, food: 1, seeds: 1 })
    ],
    kids: [
      R(['water', 'oxygen', 'food', 'seeds', 'telescope', 'medkit'], { water: 1, oxygen: 1, food: 1, seeds: 1 }),
      R(['water', 'oxygen', 'food', 'seeds', 'telescope', 'medkit'], { water: 1, oxygen: 1, food: 1, telescope: 1 }),
      R(['water', 'oxygen', 'food', 'seeds', 'telescope', 'medkit'], { water: 2, oxygen: 1, food: 1, seeds: 1 }),
      R(['water', 'oxygen', 'food', 'seeds', 'telescope', 'medkit'], { water: 1, oxygen: 1, food: 1, medkit: 1, seeds: 1 }),
      R(['water', 'oxygen', 'food', 'seeds', 'telescope', 'medkit'], { water: 2, oxygen: 2, food: 1, telescope: 1 })
    ],
    junior: [
      R(['water', 'oxygen', 'food', 'seeds', 'telescope', 'rockLab', 'medkit', 'solarKit'], { water: 1, oxygen: 1, food: 1, telescope: 1 }),
      R(['water', 'oxygen', 'food', 'seeds', 'telescope', 'rockLab', 'medkit', 'solarKit'], { water: 1, oxygen: 1, food: 1, rockLab: 1, seeds: 1 }),
      R(['water', 'oxygen', 'food', 'seeds', 'telescope', 'rockLab', 'medkit', 'solarKit'], { water: 2, oxygen: 1, food: 1, seeds: 1, solarKit: 1 }),
      R(['water', 'oxygen', 'food', 'seeds', 'telescope', 'rockLab', 'medkit', 'solarKit'], { water: 1, oxygen: 1, food: 2, telescope: 1 }),
      R(['water', 'oxygen', 'food', 'seeds', 'telescope', 'rockLab', 'medkit', 'solarKit'], { water: 2, oxygen: 2, food: 1, rockLab: 1, medkit: 1 })
    ],
    explorer: [
      R(['water', 'oxygen', 'food', 'seeds', 'telescope', 'rockLab', 'rover', 'solarKit', 'medkit'], { water: 1, oxygen: 1, food: 1, rover: 1 }),
      R(['water', 'oxygen', 'food', 'seeds', 'telescope', 'rockLab', 'rover', 'solarKit', 'medkit'], { water: 2, oxygen: 1, food: 1, telescope: 1, seeds: 1 }),
      R(['water', 'oxygen', 'food', 'seeds', 'telescope', 'rockLab', 'rover', 'solarKit', 'medkit'], { water: 1, oxygen: 2, food: 1, rockLab: 1, solarKit: 1 }),
      R(['water', 'oxygen', 'food', 'seeds', 'telescope', 'rockLab', 'rover', 'solarKit', 'medkit'], { water: 2, oxygen: 1, food: 2, seeds: 1 }),
      R(['water', 'oxygen', 'food', 'seeds', 'telescope', 'rockLab', 'rover', 'solarKit', 'medkit'], { water: 1, oxygen: 1, food: 1, medkit: 1, telescope: 1, rockLab: 1 })
    ]
  };
  var MISSIONS = {
    baby: ['Moon Base', 'Moon Base', 'Moon Base', 'Moon Base', 'Moon Base'],
    kids: ['Orbit Station', 'Lunar Camp', 'Mars Flyby', 'Orbit Station', 'Mars Flyby'],
    junior: ['Mars Camp', 'Asteroid Lab', 'Mars Camp', 'Lunar Gateway', 'Asteroid Lab'],
    explorer: ['Mars Rover Mission', 'Deep Space Telescope', 'Ice Moon Probe', 'Mars Rover Mission', 'Deep Space Probe']
  };

  function hintFor(round) {
    var parts = [];
    Object.keys(round.sol).forEach(function (k) {
      parts.push(round.sol[k] + ' ' + ITEMS[k].name + (round.sol[k] > 1 ? 's' : ''));
    });
    return 'Try: ' + parts.join(' + ') + '. Watch both bars — weight in kg and volume in L must stay inside the limits.';
  }

  function itemSvg(id) {
    if (id === 'water') return '<svg viewBox="0 0 64 64" class="sp-item-svg" aria-hidden="true"><path d="M24 8h16v6H24z" fill="#2E86C8"/><rect x="18" y="14" width="28" height="42" rx="8" fill="#7FC8F8"/><rect x="18" y="26" width="28" height="6" fill="#FFFFFF" opacity=".65"/></svg>';
    if (id === 'oxygen') return '<svg viewBox="0 0 64 64" class="sp-item-svg" aria-hidden="true"><rect x="12" y="18" width="18" height="38" rx="9" fill="#75DCC1"/><rect x="34" y="18" width="18" height="38" rx="9" fill="#75DCC1"/><rect x="19" y="8" width="4" height="12" rx="2" fill="#3CAE8F"/><rect x="41" y="8" width="4" height="12" rx="2" fill="#3CAE8F"/><path d="M32 36c-4 5-7 8-7 12a7 7 0 0 0 14 0c0-4-3-7-7-12z" fill="#FFFFFF" opacity=".8"/></svg>';
    if (id === 'food') return '<svg viewBox="0 0 64 64" class="sp-item-svg" aria-hidden="true"><rect x="14" y="20" width="36" height="32" rx="8" fill="#FFB477"/><rect x="14" y="28" width="36" height="6" fill="#FFFFFF" opacity=".6"/><circle cx="24" cy="42" r="4" fill="#FFFFFF" opacity=".8"/><circle cx="40" cy="42" r="4" fill="#FFFFFF" opacity=".8"/></svg>';
    if (id === 'medkit') return '<svg viewBox="0 0 64 64" class="sp-item-svg" aria-hidden="true"><rect x="10" y="18" width="44" height="34" rx="8" fill="#FF91B5"/><rect x="28" y="24" width="8" height="22" rx="2" fill="#FFFFFF"/><rect x="21" y="31" width="22" height="8" rx="2" fill="#FFFFFF"/></svg>';
    if (id === 'seeds') return '<svg viewBox="0 0 64 64" class="sp-item-svg" aria-hidden="true"><rect x="12" y="20" width="40" height="34" rx="8" fill="#C98B5A"/><path d="M32 16c2 6 8 8 12 8-4 3-9 2-12-2-3 4-8 5-12 2 4 0 10-2 12-8z" fill="#5BC98D"/><circle cx="22" cy="38" r="3" fill="#FFD54F"/><circle cx="32" cy="44" r="3" fill="#FFD54F"/><circle cx="42" cy="38" r="3" fill="#FFD54F"/></svg>';
    if (id === 'telescope') return '<svg viewBox="0 0 64 64" class="sp-item-svg" aria-hidden="true"><rect x="12" y="26" width="36" height="12" rx="6" fill="#B6A0F5" transform="rotate(-18 30 32)"/><circle cx="50" cy="21" r="7" fill="#DCE9FF"/><rect x="26" y="38" width="6" height="14" rx="3" fill="#9FB3C8"/><rect x="16" y="50" width="28" height="4" rx="2" fill="#9FB3C8"/></svg>';
    if (id === 'rockLab') return '<svg viewBox="0 0 64 64" class="sp-item-svg" aria-hidden="true"><path d="M10 48l10-20 12 8 8-14 14 26z" fill="#9FB3C8"/><circle cx="26" cy="34" r="4" fill="#FFD54F"/><circle cx="44" cy="40" r="3" fill="#FF91B5"/></svg>';
    if (id === 'rover') return '<svg viewBox="0 0 64 64" class="sp-item-svg" aria-hidden="true"><rect x="12" y="24" width="40" height="18" rx="6" fill="#64B5F6"/><circle cx="20" cy="46" r="7" fill="#5A6C85"/><circle cx="44" cy="46" r="7" fill="#5A6C85"/><rect x="28" y="14" width="4" height="12" rx="2" fill="#9FB3C8"/><circle cx="30" cy="12" r="4" fill="#FFD54F"/></svg>';
    return '<svg viewBox="0 0 64 64" class="sp-item-svg" aria-hidden="true"><rect x="10" y="16" width="44" height="30" rx="6" fill="#4AA3E8"/><g stroke="#DDF1FF" stroke-width="2.5"><line x1="25" y1="18" x2="25" y2="44"/><line x1="40" y1="18" x2="40" y2="44"/><line x1="12" y1="31" x2="52" y2="31"/></g><rect x="26" y="46" width="12" height="6" rx="2" fill="#9FB3C8"/></svg>';
  }

  window.W5BGame.boot({
    id: 'spacecraft-packer', no: '09', world: 'future', title: 'Spacecraft Packer',
    mascot: 'char-tamong.jpg', mascotName: 'Tamong',
    kicker: 'FUTURE LAB · WEIGHT · VOLUME · LOAD THE SPACECRAFT',
    sub: 'Pack the spacecraft for a space mission. Stay inside the weight and volume limits and bring everything the crew needs.',
    mascotLine: '“Every kilogram counts in space! Water, oxygen and food keep the crew alive — science tools help us discover new things.”',
    bandNotes: {
      baby: '4 cargo types · weight & volume · water + oxygen',
      kids: '6 cargo types · adds food + science',
      junior: '8 cargo types · bigger missions',
      explorer: '9 cargo types · trade-offs + Rover',
    },
    howTo: [
      'Read the mission card: it lists the needs (water, oxygen, food, science stars) and the two limits.',
      'Tap + to load a cargo item and − to take it off. The bars show weight (kg) and volume (L).',
      'Watch the bars: too much weight or volume turns the bar orange and blocks the launch.',
      'When every need is met inside the limits, press 🚀 Launch! Nothing is lost — keep adjusting.'
    ],
    factNote: 'Space fact: launching mass costs a lot of fuel, so spacecraft carry just enough water, air, food and science gear.',
    badge: 'Cargo Commander',
    completeFact: function () { return 'Packing a spacecraft is a balancing puzzle: every item adds weight and volume, so astronauts choose carefully!'; },
    rounds: function (band) {
      return ROUNDS[band].map(function (r, i) {
        var needs = [];
        if (r.need.water) needs.push(r.need.water + ' Water');
        if (r.need.oxygen) needs.push(r.need.oxygen + ' Oxygen');
        if (r.need.food) needs.push(r.need.food + ' Food');
        if (r.need.sci) needs.push(r.need.sci + ' Science stars');
        var solUnits = 0; Object.keys(r.sol).forEach(function (k) { solUnits += r.sol[k]; });
        return {
          qaId: 'sp-' + band + '-0' + (i + 1),
          mission: MISSIONS[band][i], items: r.items.slice(), sol: Object.assign({}, r.sol),
          maxW: r.maxW, maxV: r.maxV, need: Object.assign({}, r.need), units: solUnits,
          prompt: 'Mission ' + MISSIONS[band][i] + ': pack ' + needs.join(', ') + ' — within ' + r.maxW + ' kg and ' + r.maxV + ' L!',
          hint: hintFor(r)
        };
      });
    },
    render: function (ctx) {
      var round = ctx.round;
      var load = {};
      round.items.forEach(function (id) { load[id] = 0; });
      var solved = false;

      ctx.stage.innerHTML =
        '<div class="sp-wrap">' +
          '<p class="sp-mission" id="spMission">🚀 ' + ctx.esc(round.mission) + ' · ' + round.units + ' cargo slots</p>' +
          '<div class="sp-meters">' +
            meterHtml('w', 'Weight', 'kg', round.maxW) +
            meterHtml('v', 'Volume', 'L', round.maxV) +
          '</div>' +
          '<div class="sp-needs" id="spNeeds"></div>' +
          '<div class="sp-list" id="spList" role="group" aria-label="Cargo items"></div>' +
          '<div class="sp-actions">' +
            '<button class="ctrl-btn" type="button" id="spClearBtn">🧹 Unload all</button>' +
            '<button class="ctrl-btn ctrl-btn--primary" type="button" id="launchBtn">🚀 Launch</button>' +
          '</div>' +
          '<p class="sp-status" id="spStatus" role="status"></p>' +
        '</div>';

      var listEl = document.getElementById('spList');
      var needsEl = document.getElementById('spNeeds');
      var statusEl = document.getElementById('spStatus');

      function meterHtml(kind, label, unit, max) {
        return '<div class="sp-meter" id="spMeter-' + kind + '">' +
          '<div class="sp-meter-head"><span>' + label + '</span><b><span id="spVal-' + kind + '">0</span> / ' + max + ' ' + unit + '</b></div>' +
          '<div class="sp-meter-track"><span class="sp-meter-fill sp-fill--' + kind + '" id="spFill-' + kind + '"></span></div></div>';
      }

      function totals() {
        var w = 0, v = 0, sci = 0, t = { water: 0, oxygen: 0, food: 0 };
        round.items.forEach(function (id) {
          var n = load[id] || 0;
          w += ITEMS[id].w * n; v += ITEMS[id].v * n; sci += ITEMS[id].sci * n;
          if (t[id] !== undefined) t[id] = n;
        });
        return { w: w, v: v, sci: sci, water: t.water, oxygen: t.oxygen, food: t.food };
      }

      function renderMeters(t) {
        document.getElementById('spVal-w').textContent = t.w;
        document.getElementById('spVal-v').textContent = t.v;
        document.getElementById('spFill-w').style.width = Math.min(100, Math.round(t.w / round.maxW * 100)) + '%';
        document.getElementById('spFill-v').style.width = Math.min(100, Math.round(t.v / round.maxV * 100)) + '%';
        document.getElementById('spMeter-w').classList.toggle('is-over', t.w > round.maxW);
        document.getElementById('spMeter-v').classList.toggle('is-over', t.v > round.maxV);
        document.getElementById('spMeter-w').classList.toggle('is-met', t.w <= round.maxW && t.w > 0);
        document.getElementById('spMeter-v').classList.toggle('is-met', t.v <= round.maxV && t.v > 0);
        var html = '';
        if (round.need.water) html += needChip('Water', t.water, round.need.water);
        if (round.need.oxygen) html += needChip('Oxygen', t.oxygen, round.need.oxygen);
        if (round.need.food) html += needChip('Food', t.food, round.need.food);
        if (round.need.sci) html += needChip('Science', t.sci, round.need.sci, true);
        needsEl.innerHTML = html;
      }
      function needChip(name, have, need, star) {
        var ok = have >= need;
        return '<span class="sp-need' + (ok ? ' is-ok' : '') + '">' + (ok ? '✓' : '○') + ' ' + name + ' ' + have + ' / ' + need + (star ? ' ⭐' : '') + '</span>';
      }

      function renderList() {
        var html = '';
        round.items.forEach(function (id) {
          var it = ITEMS[id];
          var n = load[id] || 0;
          html += '<div class="sp-item' + (n ? ' has-load' : '') + '" data-item="' + id + '">' +
            '<span class="sp-item-art" aria-hidden="true">' + itemSvg(id) + '</span>' +
            '<span class="sp-item-info"><b>' + ctx.esc(it.name) + '</b><span class="sp-item-stats">' + it.w + ' kg · ' + it.v + ' L' + (it.sci ? ' · ⭐' + it.sci : '') + '</span></span>' +
            '<span class="sp-stepper">' +
              '<button class="sp-step" type="button" data-sub="' + id + '" aria-label="Take off one ' + ctx.esc(it.name) + '">−</button>' +
              '<span class="sp-count" id="spCount-' + id + '">' + n + '</span>' +
              '<button class="sp-step sp-step--add" type="button" data-add="' + id + '" aria-label="Load one ' + ctx.esc(it.name) + '">＋</button>' +
            '</span></div>';
        });
        listEl.innerHTML = html;
        Array.prototype.forEach.call(listEl.querySelectorAll('[data-add]'), function (b) {
          b.addEventListener('click', function () {
            if (solved) return;
            var id = b.getAttribute('data-add');
            load[id] = (load[id] || 0) + 1;
            ctx.sfx('pop');
            refresh();
          });
        });
        Array.prototype.forEach.call(listEl.querySelectorAll('[data-sub]'), function (b) {
          b.addEventListener('click', function () {
            if (solved) return;
            var id = b.getAttribute('data-sub');
            if ((load[id] || 0) <= 0) return;
            load[id] -= 1;
            ctx.sfx('tap');
            refresh();
          });
        });
      }

      function refresh() {
        round.items.forEach(function (id) {
          var el = document.getElementById('spCount-' + id);
          if (el) el.textContent = load[id] || 0;
          var card = el && el.closest('.sp-item');
          if (card) card.classList.toggle('has-load', (load[id] || 0) > 0);
        });
        var t = totals();
        renderMeters(t);
        if (t.w > round.maxW || t.v > round.maxV) statusEl.textContent = (t.w > round.maxW ? 'Too heavy!' : '') + (t.w > round.maxW && t.v > round.maxV ? ' ' : '') + (t.v > round.maxV ? 'Too much volume!' : '') + ' Take something off or try a lighter item.';
        else statusEl.textContent = '';
      }

      document.getElementById('spClearBtn').addEventListener('click', function () {
        if (solved) return;
        round.items.forEach(function (id) { load[id] = 0; });
        ctx.sfx('tap');
        refresh();
        statusEl.textContent = 'Cargo hold is empty. Pack again!';
      });
      document.getElementById('launchBtn').addEventListener('click', function () {
        if (solved) return;
        var t = totals();
        if (t.w > round.maxW) { ctx.oops('Too heavy! The limit is ' + round.maxW + ' kg and you loaded ' + t.w + ' kg. Take something off.'); return; }
        if (t.v > round.maxV) { ctx.oops('Too much volume! The limit is ' + round.maxV + ' L and you loaded ' + t.v + ' L. Try a smaller item.'); return; }
        var missing = [];
        if (t.water < round.need.water) missing.push((round.need.water - t.water) + ' more Water');
        if (t.oxygen < round.need.oxygen) missing.push((round.need.oxygen - t.oxygen) + ' more Oxygen');
        if (t.food < round.need.food) missing.push((round.need.food - t.food) + ' more Food');
        if (t.sci < round.need.sci) missing.push((round.need.sci - t.sci) + ' more Science stars');
        if (missing.length) { ctx.oops('Mission needs: ' + missing.join(', ') + '. Keep packing!'); return; }
        solved = true;
        statusEl.textContent = '✅ Launch ready!';
        ctx.stage.classList.add('is-done');
        ctx.sfx('correct');
        ctx.complete({ praise: 'Blast off! The spacecraft is packed! 🚀', delay: 1000 });
      });

      renderList();
      renderMeters(totals());

      window.W5_QA = {
        solution: function () { return Object.assign({}, round.sol); },
        totals: totals
      };
    }
  });
})();
