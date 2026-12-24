/* ============================================================
   20 · Compost Eco Cycle — Future Lab
   Real mechanic: sort items into a backyard compost bin or the
   Recycling & Trash bin. Correct compost items raise the soil richness
   meter stage by stage until a sprout grows. Wrong sorts only explain.
   No timer, no penalty.
   ============================================================ */
(function () {
  'use strict';

  var ITEMS = [
    { id: 'apple-core', name: 'Apple core', good: true, why: 'Fruit scraps are “greens” — full of nitrogen the compost microbes love.' },
    { id: 'banana-peel', name: 'Banana peel', good: true, why: 'Banana peels are fruit scraps — a great nitrogen-rich “green” for compost.' },
    { id: 'dry-leaves', name: 'Dry leaves', good: true, why: 'Dry leaves are “browns” — carbon-rich and perfect for the compost pile.' },
    { id: 'grass', name: 'Grass clippings', good: true, why: 'Grass clippings are a nitrogen-rich “green” for the compost pile.' },
    { id: 'eggshells', name: 'Crushed eggshells', good: true, why: 'Crushed eggshells can go in a backyard compost pile.' },
    { id: 'cardboard', name: 'Plain cardboard', good: true, why: 'Plain shredded cardboard is a carbon-rich “brown” that breaks down in compost.' },
    { id: 'coffee', name: 'Coffee grounds', good: true, why: 'Coffee grounds and paper filters are nitrogen-rich “greens” for compost.' },
    { id: 'paper', name: 'Shredded paper', good: true, why: 'Non-glossy shredded paper is a carbon-rich “brown” for compost.' },
    { id: 'plastic-bottle', name: 'Plastic bottle', good: false, why: 'Plastic does not break down in a backyard compost bin — it belongs in recycling!' },
    { id: 'metal-can', name: 'Metal can', good: false, why: 'Metal cans do not break down in a compost bin — they belong in recycling!' },
    { id: 'glass-jar', name: 'Glass jar', good: false, why: 'Glass is not compost — a glass jar goes to recycling!' },
    { id: 'foil', name: 'Aluminum foil', good: false, why: 'Aluminum foil is metal, not compost — it goes in recycling or trash!' },
    { id: 'plastic-bag', name: 'Plastic bag', good: false, why: 'Plastic bags never rot in compost — keep them out of the bin!' },
    { id: 'sticker', name: 'Produce sticker', good: false, why: 'Produce stickers are plastic — keep them out of the compost pile!' }
  ];
  var BY_ID = {};
  ITEMS.forEach(function (it) { BY_ID[it.id] = it; });

  var SIMPLE = ['apple-core', 'banana-peel', 'dry-leaves', 'grass', 'cardboard', 'plastic-bottle', 'metal-can', 'glass-jar'];
  var JUNIOR = ['apple-core', 'banana-peel', 'dry-leaves', 'grass', 'eggshells', 'cardboard', 'coffee', 'plastic-bottle', 'metal-can', 'glass-jar', 'foil', 'plastic-bag'];
  var ALL = ITEMS.map(function (it) { return it.id; });

  var BAND_CFG = {
    baby: { nGood: 2, nBad: 2, pool: SIMPLE, seed: 6101 },
    kids: { nGood: 3, nBad: 2, pool: SIMPLE, seed: 6201 },
    junior: { nGood: 3, nBad: 3, pool: JUNIOR, seed: 6301 },
    explorer: { nGood: 4, nBad: 3, pool: ALL, seed: 6401 }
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
    var rnd = gens(cfg.seed + idx * 173);
    var goodPool = cfg.pool.filter(function (id) { return BY_ID[id].good; });
    var badPool = cfg.pool.filter(function (id) { return !BY_ID[id].good; });
    goodPool = shuffleWith(goodPool, rnd).slice(0, cfg.nGood);
    badPool = shuffleWith(badPool, rnd).slice(0, cfg.nBad);
    var tray = shuffleWith(goodPool.concat(badPool), rnd);
    return {
      qaId: 'cec-' + band + '-0' + (idx + 1),
      items: tray, nGood: goodPool.length, nBad: badPool.length,
      prompt: 'Be a compost helper! Sort all ' + tray.length + ' items: ' + goodPool.length + ' belong in the Compost Bin and ' + badPool.length + ' belong in Recycling & Trash.',
      hint: 'Compost takes fruit and veggie scraps, dry leaves, grass, crushed eggshells and plain cardboard. Plastic, metal, glass and stickers do NOT break down in a backyard compost bin.'
    };
  }

  var ROUNDS = {};
  ['baby', 'kids', 'junior', 'explorer'].forEach(function (b) {
    ROUNDS[b] = [];
    for (var i = 0; i < 5; i++) ROUNDS[b].push(buildRound(b, i));
  });

  /* ---------- SVG art ---------- */
  function itemSvg(id) {
    var s = '<svg viewBox="0 0 56 56" class="cec-item-svg" aria-hidden="true">';
    switch (id) {
      case 'apple-core':
        s += '<path d="M22 14 Q28 10 34 14 L32 20 Q36 28 32 40 Q28 46 24 40 Q20 28 24 20 Z" fill="#FFF3D6" stroke="#E6C98B" stroke-width="2"/>' +
          '<path d="M22 14 Q18 22 22 32 M34 14 Q38 22 34 32" fill="none" stroke="#E4574C" stroke-width="3.4" stroke-linecap="round"/>' +
          '<path d="M28 10 L28 6" stroke="#8A6A3A" stroke-width="2.6" stroke-linecap="round"/><circle cx="24" cy="26" r="1.6" fill="#8A6A3A"/><circle cx="32" cy="30" r="1.6" fill="#8A6A3A"/>';
        break;
      case 'banana-peel':
        s += '<path d="M28 8 Q30 22 44 40 Q34 42 28 30 Q22 42 12 40 Q26 22 28 8 Z" fill="#FFD54F" stroke="#E0AE2B" stroke-width="2"/>' +
          '<path d="M28 12 V28" stroke="#E0AE2B" stroke-width="2.4" stroke-linecap="round"/><path d="M28 8 L28 4" stroke="#8A6A3A" stroke-width="3" stroke-linecap="round"/>';
        break;
      case 'dry-leaves':
        s += '<path d="M10 34 Q14 14 38 12 Q44 30 30 44 Q18 46 10 34 Z" fill="#C98B5A"/>' +
          '<path d="M12 34 Q26 28 40 14 M24 30 L22 20 M30 25 L38 26 M20 37 L12 42" stroke="#A86A3E" stroke-width="2.4" stroke-linecap="round"/>';
        break;
      case 'grass':
        s += '<path d="M10 46 Q14 28 18 44 Q22 20 28 44 Q32 26 36 44 Q40 22 46 46 Z" fill="#7CCB8E"/>' +
          '<path d="M6 47 H50" stroke="#B6D9A0" stroke-width="3" stroke-linecap="round"/>';
        break;
      case 'eggshells':
        s += '<path d="M12 36 Q16 18 28 16 Q40 18 44 36 Q36 42 28 38 Q20 42 12 36 Z" fill="#FFFFFF" stroke="#D9DCE6" stroke-width="2"/>' +
          '<path d="M18 22 L22 28 L26 20 L30 27 L34 20" fill="none" stroke="#C9CEDC" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
        break;
      case 'cardboard':
        s += '<rect x="10" y="16" width="36" height="30" rx="4" fill="#D9A46B"/>' +
          '<path d="M10 24 H46 M28 16 V46" stroke="#C28A4F" stroke-width="2.4"/>' +
          '<path d="M14 20 L20 34" stroke="#C28A4F" stroke-width="2.2"/>';
        break;
      case 'coffee':
        s += '<path d="M12 20 H44 L40 46 H16 Z" fill="#FFFFFF" stroke="#D9C3A8" stroke-width="2"/>' +
          '<path d="M12 20 H44" stroke="#D9C3A8" stroke-width="2.4"/>' +
          '<ellipse cx="28" cy="21" rx="16" ry="4" fill="#8A5A3A"/>' +
          '<circle cx="22" cy="18" r="1.6" fill="#8A5A3A"/><circle cx="32" cy="16" r="1.6" fill="#8A5A3A"/>';
        break;
      case 'paper':
        s += '<path d="M12 14 H38 L44 20 V44 H12 Z" fill="#FFFFFF" stroke="#CBD5E4" stroke-width="2"/>' +
          '<path d="M18 22 H34 M18 28 H38 M18 34 H30 M18 40 H36" stroke="#CBD5E4" stroke-width="2.2" stroke-linecap="round"/>';
        break;
      case 'plastic-bottle':
        s += '<rect x="22" y="6" width="12" height="7" rx="2" fill="#64B5F6"/><rect x="20" y="13" width="16" height="34" rx="6" fill="#BFE4FA" stroke="#64B5F6" stroke-width="2"/>' +
          '<path d="M20 26 H36 M20 34 H36" stroke="#64B5F6" stroke-width="2.4"/><path d="M26 6 H30 V12 H26 Z" fill="#64B5F6"/>';
        break;
      case 'metal-can':
        s += '<rect x="16" y="12" width="24" height="34" rx="5" fill="#C9D3DE" stroke="#9FB0C4" stroke-width="2"/>' +
          '<ellipse cx="28" cy="12" rx="12" ry="3.4" fill="#E3ECF2" stroke="#9FB0C4" stroke-width="1.8"/>' +
          '<rect x="16" y="24" width="24" height="9" fill="#E4574C"/>';
        break;
      case 'glass-jar':
        s += '<rect x="14" y="14" width="28" height="34" rx="7" fill="#BFEFE5" stroke="#5EC2AD" stroke-width="2"/>' +
          '<rect x="18" y="6" width="20" height="8" rx="3" fill="#75DCC1" stroke="#5EC2AD" stroke-width="1.8"/>' +
          '<path d="M20 24 L20 40" stroke="#FFFFFF" stroke-width="3.4" stroke-linecap="round" opacity="0.8"/>';
        break;
      case 'foil':
        s += '<path d="M12 30 L20 14 L38 12 L46 26 L38 44 L18 42 Z" fill="#DCE4EC" stroke="#A9B8C9" stroke-width="2"/>' +
          '<path d="M20 24 L30 30 L38 22 M24 36 L34 34" fill="none" stroke="#A9B8C9" stroke-width="2.2" stroke-linecap="round"/>';
        break;
      case 'plastic-bag':
        s += '<path d="M14 20 Q28 14 42 20 L40 46 Q28 50 16 46 Z" fill="#FFFFFF" stroke="#C7D2E0" stroke-width="2"/>' +
          '<path d="M20 20 Q22 10 28 10 Q34 10 36 20" fill="none" stroke="#C7D2E0" stroke-width="2.4"/>' +
          '<path d="M24 30 L24 36 M32 30 L32 36" stroke="#C7D2E0" stroke-width="2.2" stroke-linecap="round"/>';
        break;
      case 'sticker':
        s += '<circle cx="28" cy="28" r="17" fill="#FFB477"/>' +
          '<circle cx="28" cy="28" r="11" fill="#FFE8D6"/>' +
          '<circle cx="28" cy="28" r="4" fill="#FF8A3D"/>';
        break;
      default:
        s += '<circle cx="28" cy="28" r="16" fill="#E3ECF2"/>';
    }
    return s + '</svg>';
  }
  function binArt(stage, lit) {
    var pile = 18 + stage * 9;
    return '<svg viewBox="0 0 200 150" class="cec-bin-svg" aria-hidden="true">' +
      '<rect x="26" y="42" width="148" height="96" rx="16" fill="#FFF7EC" stroke="#E0CDB4" stroke-width="3"/>' +
      '<path d="M26 66 H174 M26 92 H174 M26 118 H174" stroke="#EADCC8" stroke-width="3"/>' +
      '<rect x="34" y="' + (138 - pile) + '" width="132" height="' + pile + '" rx="10" fill="' + (stage >= 4 ? '#8A5A3A' : stage >= 2 ? '#A8784E' : '#C9B48F') + '"/>' +
      '<circle cx="58" cy="' + (138 - pile + 8) + '" r="4" fill="#75DCC1" opacity="0.7"/><circle cx="88" cy="' + (134 - pile + 6) + '" r="3.4" fill="#FFD54F" opacity="0.7"/>' +
      '<circle cx="122" cy="' + (138 - pile + 8) + '" r="4" fill="#FF91B5" opacity="0.6"/>' +
      (stage >= 5 ? '<path d="M100 64 V34" stroke="#34C77B" stroke-width="5" stroke-linecap="round"/><path d="M100 44 Q78 36 74 20 Q94 22 100 40 Z" fill="#7CCB8E"/><path d="M100 48 Q122 40 126 24 Q106 26 100 44 Z" fill="#7CCB8E"/><circle cx="100" cy="30" r="6" fill="#FFD54F"/>' : '') +
      (lit && stage < 5 ? '<circle cx="100" cy="' + (132 - pile) + '" r="5" fill="#FFD54F"/>' : '') +
      '<path d="M18 138 H182" stroke="#D9C3A8" stroke-width="4" stroke-linecap="round"/>' +
      '</svg>';
  }

  window.W4BGame.boot({
    id: 'compost-eco-cycle', no: '20', world: 'future', title: 'Compost Eco Cycle',
    mascot: 'char-raramong.jpg', mascotName: 'Raramong',
    kicker: 'FUTURE LAB · BACKYARD COMPOST · SOIL RICHNESS',
    sub: 'Sort food scraps, dry leaves and cardboard into the backyard compost bin and keep plastic, metal and glass out, to watch soil richness rise.',
    mascotLine: '“Compost microbes munch on greens and browns — fruit scraps, leaves and plain cardboard. Plastic and metal never rot, so they stay out!”',
    bandNotes: {
      baby: '4 items · 2 compost + 2 trash',
      kids: '5 items · 3 compost + 2 trash',
      junior: '6 items · eggshells, coffee & foil',
      explorer: '7 items · tricky paper & stickers'
    },
    howTo: [
      'Tap an item in the tray to pick it up.',
      'Tap the 🥬 Compost Bin if it breaks down into soil, or ♻️ Recycling & Trash if it does not.',
      'Each right compost item makes the pile richer — watch the soil meter and the sprout grow!',
      'A wrong choice only explains itself. The item goes back to the tray and you can try again.'
    ],
    factNote: 'Compost fact: backyard compost needs greens (nitrogen), browns (carbon), water and air. Plastic and metal do not break down in a home compost bin.',
    badge: 'Compost Helper',
    completeFact: function () { return 'Compost is nature’s recycling: microbes break food scraps, dry leaves and cardboard into dark, crumbly soil that helps plants grow.'; },
    rounds: function (band) { return ROUNDS[band]; },
    render: function (ctx) {
      var round = ctx.round;
      var remaining = round.items.slice();
      var selected = null;
      var composted = 0;
      var trashed = 0;
      var solved = false;

      function stageNow() {
        if (!round.nGood) return 0;
        return Math.min(5, Math.round(composted / round.nGood * 5));
      }
      function trayHtml() {
        return remaining.map(function (id) {
          var it = BY_ID[id];
          return '<button type="button" class="cec-item' + (selected === id ? ' is-on' : '') + '" data-item="' + id + '" aria-pressed="' + (selected === id ? 'true' : 'false') + '" aria-label="' + it.name + '">' +
            itemSvg(id) + '<span class="cec-item-name">' + it.name + '</span></button>';
        }).join('');
      }
      function pipsHtml() {
        var lit = stageNow(), h = '';
        for (var i = 0; i < 5; i++) h += '<i class="' + (i < lit ? 'on' : '') + '"></i>';
        return h;
      }
      ctx.stage.innerHTML =
        '<div class="cec-wrap">' +
          '<div class="cec-top">' +
            '<div class="cec-stage" id="cecBinArt">' + binArt(0, false) + '</div>' +
            '<div class="cec-meter">' +
              '<span class="cec-meter-label">🌱 Soil richness</span>' +
              '<span class="cec-pips" id="cecPips" aria-hidden="true">' + pipsHtml() + '</span>' +
              '<span class="cec-count" id="cecCount">Composted 0 / ' + round.nGood + ' · Sorted ' + (composted + trashed) + ' / ' + round.items.length + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="cec-tray" id="cecTray" role="group" aria-label="Items to sort">' + trayHtml() + '</div>' +
          '<div class="cec-bins" role="group" aria-label="Bins">' +
            '<button type="button" class="cec-bin cec-bin--compost" data-bin="compost">🥬 Compost Bin<small>scraps · leaves · cardboard</small></button>' +
            '<button type="button" class="cec-bin cec-bin--trash" data-bin="trash">♻️ Recycling &amp; Trash<small>plastic · metal · glass</small></button>' +
          '</div>' +
          '<p class="cec-hint" id="cecHint" role="status">Tap an item, then tap a bin.</p>' +
        '</div>';

      var trayEl = document.getElementById('cecTray');
      var artEl = document.getElementById('cecBinArt');
      var pipsEl = document.getElementById('cecPips');
      var countEl = document.getElementById('cecCount');
      var hintEl = document.getElementById('cecHint');

      function paint() {
        trayEl.innerHTML = trayHtml();
        artEl.innerHTML = binArt(stageNow(), composted > 0);
        pipsEl.innerHTML = pipsHtml();
        countEl.textContent = 'Composted ' + composted + ' / ' + round.nGood + ' · Sorted ' + (composted + trashed) + ' / ' + round.items.length;
      }
      function win() {
        if (solved) return;
        solved = true;
        ctx.sfx('correct');
        hintEl.textContent = 'Rich compost! The sprout is growing.';
        ctx.complete({ praise: 'Rich compost sprout! 🌱', delay: 1200 });
      }

      ctx.stage.addEventListener('click', function (ev) {
        if (solved || ctx.isLocked()) return;
        var t = ev.target;
        var itemBtn = t.closest ? t.closest('.cec-item') : null;
        if (itemBtn) {
          var id = itemBtn.getAttribute('data-item');
          selected = selected === id ? null : id;
          ctx.sfx('tap');
          paint();
          hintEl.textContent = selected ? BY_ID[selected].name + ' picked up — now tap the Compost Bin or Recycling & Trash.' : 'Tap an item, then tap a bin.';
          return;
        }
        var binBtn = t.closest ? t.closest('.cec-bin') : null;
        if (binBtn) {
          var bin = binBtn.getAttribute('data-bin');
          if (!selected) { ctx.note('Pick an item from the tray first, then tap a bin.'); return; }
          var it = BY_ID[selected];
          if (bin === 'compost' && !it.good) {
            ctx.oops('Oops! ' + it.why + ' Try the Recycling & Trash bin.');
            return;
          }
          if (bin === 'trash' && it.good) {
            ctx.oops('Wait — ' + it.why + ' It belongs in the Compost Bin!');
            return;
          }
          remaining = remaining.filter(function (x) { return x !== selected; });
          if (bin === 'compost') composted += 1; else trashed += 1;
          ctx.sfx('pop');
          hintEl.textContent = it.why;
          selected = null;
          paint();
          if (remaining.length === 0) win();
        }
      });

      paint();

      window.W4B_QA = {
        solution: function () {
          return round.items.map(function (id) { return { item: id, bin: BY_ID[id].good ? 'compost' : 'trash' }; });
        },
        state: function () { return { remaining: remaining.slice(), composted: composted, trashed: trashed }; }
      };
    }
  });
})();
