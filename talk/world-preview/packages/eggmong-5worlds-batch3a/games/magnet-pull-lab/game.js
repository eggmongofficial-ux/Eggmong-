/* EGGMONG 5 Worlds Batch 3A · 11 Science World — Magnet Pull Lab
   Mechanic: tap an everyday object, then tap the magnet zone or the "No pull" basket
   to sort it. Magnetic objects cling to the magnet; non-magnetic objects go to the basket.
   Based on BBC Bitesize: iron and steel are magnetic; aluminium, copper, wood, plastic,
   rubber and glass are not. No timer, no penalty. */
(function () {
  'use strict';
  var W = window.W53A;

  var OBJECTS = {
    paperclip: { name: 'Paperclip', emoji: '📎', magnetic: true, material: 'steel', fact: 'Steel contains iron, so a magnet pulls the paperclip.' },
    nail: { name: 'Iron nail', emoji: '🔩', magnetic: true, material: 'iron', fact: 'Iron is one of the magnetic metals, so the nail sticks.' },
    scissors: { name: 'Steel scissors', emoji: '✂️', magnetic: true, material: 'steel', fact: 'Steel is made with iron, so a magnet pulls the steel blades.' },
    spoon: { name: 'Steel spoon', emoji: '🥄', magnetic: true, material: 'stainless steel', fact: 'Stainless steel is a steel mix, so a magnet can pull it.' },
    wrench: { name: 'Steel wrench', emoji: '🔧', magnetic: true, material: 'steel', fact: 'A steel wrench contains iron and sticks to the magnet.' },
    fork: { name: 'Steel fork', emoji: '🍴', magnetic: true, material: 'stainless steel', fact: 'Stainless steel cutlery is magnetic — the fork sticks.' },
    pencil: { name: 'Wooden pencil', emoji: '✏️', magnetic: false, material: 'wood', fact: 'Wood is not magnetic, so the pencil does not stick.' },
    block: { name: 'Wooden block', emoji: '🪵', magnetic: false, material: 'wood', fact: 'Wood is not magnetic — it stays in the basket.' },
    ruler: { name: 'Plastic ruler', emoji: '📏', magnetic: false, material: 'plastic', fact: 'Plastic is not magnetic, so the ruler does not stick.' },
    balloon: { name: 'Rubber balloon', emoji: '🎈', magnetic: false, material: 'rubber', fact: 'Rubber is not magnetic — the balloon stays in the basket.' },
    marble: { name: 'Glass marble', emoji: '⚪', magnetic: false, material: 'glass', fact: 'Glass is not magnetic, so the marble does not stick.' },
    can: { name: 'Aluminum can', emoji: '🥫', magnetic: false, material: 'aluminium', fact: 'Aluminum is a metal, but it is NOT magnetic — the can does not stick.' },
    crayon: { name: 'Wax crayon', emoji: '🖍️', magnetic: false, material: 'wax', fact: 'Wax is not magnetic, so the crayon stays in the basket.' },
    book: { name: 'Paper book', emoji: '📖', magnetic: false, material: 'paper', fact: 'Paper is not magnetic — the book does not stick.' },
    jar: { name: 'Glass jar', emoji: '🫙', magnetic: false, material: 'glass', fact: 'Glass is not magnetic, so the jar stays in the basket.' }
  };

  var MAG = ['paperclip', 'nail', 'scissors', 'spoon', 'wrench', 'fork'];
  var NON = ['pencil', 'block', 'ruler', 'balloon', 'marble', 'can', 'crayon', 'book', 'jar'];
  var ROUND_TITLES = ['Desk drawer', 'Kitchen table', 'Art corner', 'Toolbox', 'Classroom shelf'];

  var BAND_CFG = {
    baby: { mag: 2, non: 2 },
    kids: { mag: 2, non: 3 },
    junior: { mag: 3, non: 3 },
    explorer: { mag: 3, non: 4 }
  };

  function buildRounds(band) {
    var cfg = BAND_CFG[band] || BAND_CFG.kids;
    var out = [];
    for (var i = 0; i < 5; i++) {
      var mags = [];
      for (var a = 0; a < cfg.mag; a++) mags.push(MAG[(i * 2 + a) % MAG.length]);
      var nons = [];
      for (var b = 0; b < cfg.non; b++) nons.push(NON[(i * 3 + b) % NON.length]);
      var ids = W.seededShuffle(mags.concat(nons), 7100 + i * 71 + band.length * 19);
      out.push({
        qaId: 'mpl-' + band + '-0' + (i + 1),
        title: ROUND_TITLES[i],
        items: ids,
        prompt: 'Tap an object, then tap the magnet or the No pull basket to sort it.',
        speech: 'Tap an object, then tap the magnet if it sticks, or the no pull basket if it does not.'
      });
    }
    return out;
  }

  var MAGNET_SVG = '<svg viewBox="0 0 120 120" class="mpl-magnet-svg" aria-hidden="true">' +
    '<path d="M40 22v40a20 20 0 0 0 40 0V22" fill="none" stroke="#FF8A80" stroke-width="18" stroke-linecap="butt"/>' +
    '<rect x="31" y="12" width="18" height="16" rx="4" fill="#B6A0F5"/><rect x="71" y="12" width="18" height="16" rx="4" fill="#B6A0F5"/>' +
    '<path d="M22 80c-8 10-8 22 2 30M98 80c8 10 8 22-2 30" fill="none" stroke="#FFD54F" stroke-width="4" stroke-dasharray="6 6" stroke-linecap="round"/>' +
    '</svg>';

  function render(ctx) {
    var r = ctx.round;
    var state = { sel: null, sorted: {}, wrong: 0 };

    ctx.stage.innerHTML =
      '<div class="mpl-wrap">' +
        '<p class="mpl-scene">📍 ' + ctx.esc(r.title) + ' · <b id="mplCount">0 / ' + r.items.length + '</b> sorted</p>' +
        '<div class="mpl-zones">' +
          '<button class="mpl-zone mpl-zone--magnet" type="button" data-zone="magnet" aria-label="Magnet zone — objects that stick">' +
            '<span class="mpl-zone-title">🧲 Magnet</span>' +
            '<span class="mpl-zone-art">' + MAGNET_SVG + '</span>' +
            '<span class="mpl-zone-items" id="mplMagnetItems"></span>' +
            '<span class="mpl-zone-note">Made of iron or steel</span>' +
          '</button>' +
          '<button class="mpl-zone mpl-zone--nopull" type="button" data-zone="nopull" aria-label="No pull basket — objects that do not stick">' +
            '<span class="mpl-zone-title">🧺 No pull basket</span>' +
            '<span class="mpl-zone-art mpl-basket-art" aria-hidden="true"><svg viewBox="0 0 120 90"><path d="M12 28h96l-12 52H24z" fill="#FFE0B2" stroke="#D9A86C" stroke-width="4" stroke-linejoin="round"/><path d="M12 28h96M30 42l6 30M50 42l3 30M74 42l-3 30M92 42l-6 30" stroke="#D9A86C" stroke-width="3" fill="none" stroke-linecap="round"/></svg></span>' +
            '<span class="mpl-zone-items" id="mplNoPullItems"></span>' +
            '<span class="mpl-zone-note">Wood · plastic · rubber · glass · aluminium</span>' +
          '</button>' +
        '</div>' +
        '<p class="mpl-status" id="mplStatus" role="status">First tap an object below.</p>' +
        '<div class="mpl-tray" id="mplTray" role="group" aria-label="Everyday objects"></div>' +
      '</div>';

    var tray = document.getElementById('mplTray');
    var statusEl = document.getElementById('mplStatus');
    var countEl = document.getElementById('mplCount');
    var magItems = document.getElementById('mplMagnetItems');
    var nonItems = document.getElementById('mplNoPullItems');

    function sortedCount() { return Object.keys(state.sorted).length; }

    function paintTray() {
      var html = '';
      r.items.forEach(function (id) {
        var o = OBJECTS[id];
        var done = state.sorted.hasOwnProperty(id);
        html += '<button class="mpl-obj' + (state.sel === id ? ' is-sel' : '') + (done ? ' is-done' : '') + '" type="button" data-obj="' + id + '"' +
          ' aria-pressed="' + (state.sel === id ? 'true' : 'false') + '" aria-label="' + ctx.esc(o.name + ' (' + o.material + ')' + (done ? ' — already sorted' : '')) + '">' +
          '<span class="mpl-obj-emoji" aria-hidden="true">' + o.emoji + '</span>' +
          '<span class="mpl-obj-name">' + ctx.esc(o.name) + '</span>' +
          (done ? '<span class="mpl-obj-check" aria-hidden="true">✓</span>' : '') +
          '</button>';
      });
      tray.innerHTML = html;
      Array.prototype.forEach.call(tray.querySelectorAll('.mpl-obj'), function (b) {
        b.addEventListener('click', function () {
          if (state.solved || ctx.isDone()) return;
          var id = b.getAttribute('data-obj');
          if (state.sorted.hasOwnProperty(id)) return;
          state.sel = id;
          ctx.sfx('tap');
          statusEl.textContent = OBJECTS[id].name + ' selected — tap the Magnet or the No pull basket.';
          paintTray();
        });
      });
    }

    function paintZones() {
      var m = '', n = '';
      r.items.forEach(function (id) {
        if (!state.sorted.hasOwnProperty(id)) return;
        var o = OBJECTS[id];
        var chip = '<span class="mpl-placed" title="' + ctx.esc(o.name) + '">' + o.emoji + '</span>';
        if (state.sorted[id]) m += chip; else n += chip;
      });
      magItems.innerHTML = m;
      nonItems.innerHTML = n;
      countEl.textContent = sortedCount() + ' / ' + r.items.length;
      ctx.stage.setAttribute('data-sorted', String(sortedCount()));
    }

    function place(zone) {
      if (state.solved || ctx.isDone()) return;
      if (!state.sel) {
        ctx.note('First tap an object below, then choose its spot.');
        return;
      }
      var id = state.sel;
      var o = OBJECTS[id];
      var wantMagnet = zone === 'magnet';
      if (o.magnetic === wantMagnet) {
        state.sorted[id] = o.magnetic;
        state.sel = null;
        ctx.sfx('pop');
        paintTray();
        paintZones();
        statusEl.textContent = (o.magnetic ? 'It sticks! ' : 'No pull. ') + o.fact;
        ctx.note((o.magnetic ? 'It sticks! ' : 'No pull. ') + o.fact);
        if (sortedCount() >= r.items.length) {
          state.solved = true;
          ctx.complete({ praise: 'Great sorting! Every object is in the right place. 🧲', delay: 900 });
        }
      } else {
        state.wrong += 1;
        var z = ctx.stage.querySelector('.mpl-zone[data-zone="' + zone + '"]');
        if (z) {
          z.classList.add('is-wrong');
          ctx.later(function () { z.classList.remove('is-wrong'); }, 420);
        }
        if (o.magnetic) {
          ctx.oops(o.name + ' is made of ' + o.material + ' — it does stick to a magnet. Try the Magnet zone.', true);
        } else {
          ctx.oops('Hmm — ' + o.name + ' is made of ' + o.material + ' and does not stick to a magnet. Try the No pull basket.', true);
        }
      }
    }

    Array.prototype.forEach.call(ctx.stage.querySelectorAll('.mpl-zone'), function (b) {
      b.addEventListener('click', function () { place(b.getAttribute('data-zone')); });
    });

    paintTray();
    paintZones();
    ctx.stage.setAttribute('data-sorted', '0');

    window.W5_QA = {
      solution: function () {
        return {
          items: r.items.map(function (id) { return { id: id, magnetic: OBJECTS[id].magnetic, material: OBJECTS[id].material }; }),
          sorted: Object.keys(state.sorted).length,
          total: r.items.length
        };
      }
    };
  }

  window.EGG_3A_CONFIG = {
    id: 'magnet-pull-lab', no: '11', world: 'science',
    title: 'Magnet Pull Lab',
    kicker: 'SCIENCE WORLD · 11 · MAGNETISM',
    sub: 'Test everyday objects: which ones stick to the magnet, and which ones do not?',
    mascot: 'char-shumong.jpg', mascotName: 'Shumong',
    mascotLine: 'Only some metals stick to a magnet. Let us test each object one by one!',
    howTo: [
      'Tap an object from the tray below.',
      'Then tap 🧲 Magnet if it sticks, or 🧺 No pull basket if it does not.',
      'A wrong guess only shakes and explains. Look at the material clue on each object.'
    ],
    bandNotes: {
      baby: '4 objects per round (2 stick · 2 do not)',
      kids: '5 objects per round · plastic and wood join in',
      junior: '6 objects per round · aluminium can and glass jar',
      explorer: '7 objects per round · aluminium is a metal that does NOT stick'
    },
    factNote: 'Iron and steel (which contains iron) are magnetic. Aluminium, copper, wood, plastic, rubber, glass and wax are not.',
    badge: 'Magnet Scientist',
    rounds: buildRounds,
    render: render
  };

  window.W53AGame.boot(window.EGG_3A_CONFIG);
})();
