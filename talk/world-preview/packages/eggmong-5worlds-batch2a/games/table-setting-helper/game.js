/* EGGMONG 5 Worlds Batch 2A · 08 Life World — Table Setting Helper
   Mechanic: pick a dish / utensil card, then tap its correct place on the placemat.
   US basic setting: plate centre, fork left, knife right, spoon right of the knife,
   cup upper-right, napkin far left. */
(function () {
  'use strict';
  var EGG = window.EGG5W2A;
  var esc = EGG.esc;

  function josa(word, withBatchim, without) {
    var ch = word.charCodeAt(word.length - 1);
    return ((ch - 0xAC00) % 28 !== 0) ? withBatchim : without;
  }

  var SPOTS = {
    'center': { id: 'center', ko: 'Center', left: 48, top: 66, plate: true },
    'left': { id: 'left', ko: 'Left', left: 23, top: 64 },
    'right': { id: 'right', ko: 'Right', left: 71, top: 64 },
    'right2': { id: 'right2', ko: 'Right (outer)', left: 88, top: 64 },
    'upper-right': { id: 'upper-right', ko: 'Upper right', left: 86, top: 22 },
    'far-left': { id: 'far-left', ko: 'Far left', left: 5, top: 64 }
  };

  var ITEM = {
    plate: { id: 'plate', ko: 'Plate', emoji: '🍽️', spot: 'center' },
    fork: { id: 'fork', ko: 'Fork', emoji: '🍴', spot: 'left' },
    knife: { id: 'knife', ko: 'Knife', emoji: '🔪', spot: 'right' },
    spoon: { id: 'spoon', ko: 'Spoon', emoji: '🥄', spot: 'right2' },
    spoonRight: { id: 'spoonRight', ko: 'Spoon', emoji: '🥄', spot: 'right' },
    cup: { id: 'cup', ko: 'Cup', emoji: '🥛', spot: 'upper-right' },
    napkin: { id: 'napkin', ko: 'Napkin', emoji: '🧻', spot: 'far-left' }
  };

  var BAND = {
    baby: ['plate', 'spoonRight', 'cup'],
    kids: ['plate', 'fork', 'spoonRight', 'cup'],
    junior: ['plate', 'fork', 'knife', 'spoon', 'cup'],
    explorer: ['plate', 'fork', 'knife', 'spoon', 'cup', 'napkin']
  };
  var MENUS = ['Tomato spaghetti', 'Pancakes', 'Soup', 'Salad', 'Sandwich', 'Curry'];
  var MENU_EMOJI = ['🍝', '🥞', '🥣', '🥗', '🥪', '🍛'];

  function buildTasks(band) {
    var ids = BAND[band] || BAND.kids;
    var list = [];
    for (var i = 0; i < 6; i++) {
      var items = ids.map(function (id) {
        var it = ITEM[id];
        return { id: it.id, ko: it.ko, emoji: it.emoji, spot: it.spot };
      });
      var spotIds = [];
      items.forEach(function (it) { if (spotIds.indexOf(it.spot) === -1) spotIds.push(it.spot); });
      list.push({
        id: 'table-' + band + '-' + i,
        items: EGG.shuffle(items),
        spots: spotIds,
        menu: MENUS[i % MENUS.length],
        menuEmoji: MENU_EMOJI[i % MENU_EMOJI.length],
        instruction: MENU_EMOJI[i % MENU_EMOJI.length] + ' ' + MENUS[i % MENUS.length] + ' — set the table nicely! Put each item in the right place.',
        hint: 'Plate in the center, fork to the left of the plate, knife and spoon on the right, cup at the upper right.',
        speak: 'Set the table. Put each item in the right place.'
      });
    }
    return list;
  }

  function renderTask(task, env) {
    var items = task.items;
    var spots = task.spots;
    var selected = null;
    var placed = 0;
    var filledBy = {};

    var spotsHtml = spots.map(function (sid) {
      var sp = SPOTS[sid];
      return '<button class="ts-spot' + (sp.plate ? ' ts-plate' : '') + '" type="button" data-spot="' + sid + '" style="left:' + sp.left + '%;top:' + sp.top + '%" aria-label="' + esc(sp.ko) + ' spot"></button>';
    }).join('');

    var trayHtml = items.map(function (it) {
      return '<button class="ts-item" type="button" data-item="' + it.id + '"><span class="ts-item-emoji" aria-hidden="true">' + it.emoji + '</span><span>' + esc(it.ko) + '</span></button>';
    }).join('');

    env.stage.innerHTML =
      '<div class="ts-wrap">' +
        '<div class="ts-mat" id="tsMat">' + spotsHtml + '</div>' +
        '<div class="ts-tray" id="tsTray">' + trayHtml + '</div>' +
        '<p class="ts-slotnames">Place each item on a dotted spot · No penalty for wrong tries</p>' +
      '</div>';

    var mat = document.getElementById('tsMat');
    var tray = document.getElementById('tsTray');

    function clearGlow() {
      Array.prototype.forEach.call(env.stage.querySelectorAll('.is-glow'), function (el) { el.classList.remove('is-glow'); });
    }
    env.onGlow(function () {
      clearGlow();
      var next = items.filter(function (it) { return !filledBy[it.id]; })[0];
      if (!next) return;
      var ib = tray.querySelector('.ts-item[data-item="' + next.id + '"]');
      var sp = mat.querySelector('.ts-spot[data-spot="' + next.spot + '"]');
      if (ib) ib.classList.add('is-glow');
      if (sp) sp.classList.add('is-glow');
      window.setTimeout(clearGlow, 2800);
    });

    tray.addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('.ts-item') : null;
      if (!btn || btn.classList.contains('is-used')) return;
      clearGlow();
      var id = btn.getAttribute('data-item');
      if (selected === id) { selected = null; btn.classList.remove('is-selected'); return; }
      Array.prototype.forEach.call(tray.querySelectorAll('.ts-item'), function (el) { el.classList.remove('is-selected'); });
      selected = id;
      btn.classList.add('is-selected');
      EGG.SFX.tap();
      env.setHint('Now tap the spot for this item.', 'good');
    });

    mat.addEventListener('click', function (ev) {
      var spot = ev.target.closest ? ev.target.closest('.ts-spot') : null;
      if (!spot || spot.classList.contains('is-filled')) return;
      if (!selected) { env.miss('First, pick an item below.'); return; }
      var item = items.filter(function (x) { return x.id === selected; })[0];
      var sid = spot.getAttribute('data-spot');
      if (item.spot === sid) {
        clearGlow();
        spot.classList.add('is-filled');
        spot.innerHTML = '<span aria-hidden="true">' + item.emoji + '</span>';
        spot.setAttribute('data-filled', item.id);
        var card = tray.querySelector('.ts-item[data-item="' + selected + '"]');
        if (card) { card.classList.remove('is-selected'); card.classList.add('is-used'); }
        filledBy[item.id] = true;
        placed += 1;
        selected = null;
        EGG.SFX.pop();
        if (placed === items.length) env.solve('You set the table beautifully! Table Setting Master!');
        else env.setHint('Good! Place the next item.', 'good');
      } else {
        spot.classList.add('is-shake');
        window.setTimeout(function () { spot.classList.remove('is-shake'); }, 420);
        env.miss('Not this spot. Where does the ' + item.ko + josa(item.ko, '', '') + ' go?');
      }
    });
  }

  window.EGG_GAME_CONFIG = {
    id: 'table-setting-helper', no: '08', world: 'life', worldLabel: 'Life World',
    title: 'Table Setting Helper', subtitle: 'Table Setting Helper · Plate, Fork, Knife, Cup',
    kicker: 'LIFE WORLD · 08 · TABLE',
    mascot: { img: '../../assets/chars/char-qumong.jpg', name: 'Qumong', line: 'Today I am setting the table! The plate goes in the center — which side does the fork go on?' },
    howTo: [
      'Tap one item below (plate, fork, knife, spoon, cup, napkin).',
      'Tap the right dotted spot on the placemat.',
      'Place them all to finish the table setting! No penalty — you can try again.'
    ],
    bandNotes: {
      baby: '3 items · plate, spoon, cup',
      kids: '4 items · + fork (left)',
      junior: '5 items · + knife and spoon on the right',
      explorer: '6 items · + napkin (far left)'
    },
    learning: [
      'US basic place setting order: plate in the center, fork on the left, knife and spoon on the right, cup at the upper right, napkin to the left of the fork.',
      'Remember by linking each hand to its tool: "fork in the left hand, knife in the right hand".',
      'Learn table manners and the habit of setting a neat table.'
    ],
    sources: [
      { label: 'Georgia 4-H — Place Setting Quick Reference Guide', text: 'georgia4h.org PlaceSettingGuide.pdf (search result checked 2026-12-23). Plate in the center, fork to the left, knife to the right of the plate (cutting edge toward the plate), spoon to the right of the knife, cup/glass above the knife and spoon (upper right), napkin to the left of the fork.' },
      { label: 'Iowa State University Extension — 4-H Table Setting Contest Guide', text: 'extension.iastate.edu 4-H Table Setting Contest Guide (search result checked 2026-12-23). Casual setting: plate center, fork left, knife right (blade facing plate), spoon right of knife, glass above knife, napkin on or beside the plate.' },
      { label: 'Simplification', text: 'A US basic (casual) place setting, simplified for children. Table settings differ by country and family (for example, Korea sets a spoon and chopsticks together).' }
    ],
    about: 'A life-skills game where you put the plate, fork, knife, spoon, cup and napkin in the right places on the placemat to complete a US basic place setting.',
    badge: { emoji: '🍽️', title: 'Table Setting Master', line: 'You set the whole table beautifully! Time to invite the family.', speech: 'Wow, you finished the table setting! You earned the Table Setting Master badge.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGG2AEngine.boot(window.EGG_GAME_CONFIG);
})();
