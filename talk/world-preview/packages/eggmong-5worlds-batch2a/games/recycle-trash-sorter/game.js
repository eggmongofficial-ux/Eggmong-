/* EGGMONG 5 Worlds Batch 2A · 06 Life World — Recycle & Trash Sorter
   Mechanic: one item rolls onto the conveyor at a time — tap the right bin (paper / plastic & cans /
   food scraps / general trash). A correct send shows a short material fact. */
(function () {
  'use strict';
  var EGG = window.EGG5W2A;
  var esc = EGG.esc;

  function josa(word, withBatchim, without) {
    var ch = word.charCodeAt(word.length - 1);
    return ((ch - 0xAC00) % 28 !== 0) ? withBatchim : without;
  }

  var BINS = {
    paper: { id: 'paper', ko: 'Paper', emoji: '📄', bg: '#FFF4CC' },
    rec: { id: 'rec', ko: 'Plastic & Cans', emoji: '♻️', bg: '#E3FBF4' },
    recBaby: { id: 'rec', ko: 'Recycling', emoji: '♻️', bg: '#E3FBF4' },
    food: { id: 'food', ko: 'Food scraps', emoji: '🥬', bg: '#E8FBF2' },
    trash: { id: 'trash', ko: 'General trash', emoji: '🗑️', bg: '#EEF1F6' }
  };

  var POOL = {
    paper: [
      { id: 'news', emoji: '📰', ko: 'Newspaper', fact: 'Newspaper is made into new paper products. Put it in clean and dry.' },
      { id: 'box', emoji: '📦', ko: 'Cardboard box', fact: 'Flatten cardboard boxes and put them in the paper bin.' },
      { id: 'bag', emoji: '🛍️', ko: 'Paper bag', fact: 'Paper bags are reborn as paper. Do not confuse them with plastic bags!' },
      { id: 'notebook', emoji: '📓', ko: 'Used notebook', fact: 'Used notebook paper is made into recycled paper too.' }
    ],
    rec: [
      { id: 'pet', emoji: '🧴', ko: 'Plastic bottle', fact: 'Empty and rinse plastic bottles, then put them in the recycling bin.' },
      { id: 'can', emoji: '🥫', ko: 'Aluminum can', fact: 'Aluminum cans can be made into new cans again and again.' },
      { id: 'glass', emoji: '🍾', ko: 'Glass bottle', fact: 'Put glass bottles in the recycling bin carefully. Broken glass does not go in!' },
      { id: 'jarbottle', emoji: '🫙', ko: 'Glass jar', fact: 'Wash glass bottles and jars, then put them in the recycling bin.' }
    ],
    food: [
      { id: 'apple', emoji: '🍎', ko: 'Apple core', fact: 'Apple cores and peels go to food scraps (compost).' },
      { id: 'banana', emoji: '🍌', ko: 'Banana peel', fact: 'Banana peels go to food scraps (compost).' },
      { id: 'egg', emoji: '🥚', ko: 'Eggshells', fact: 'Eggshells go to food scraps (compost).' },
      { id: 'lettuce', emoji: '🥬', ko: 'Lettuce leaf', fact: 'Vegetable leaves go to food scraps (compost).' }
    ],
    trash: [
      { id: 'broken', emoji: '🥃', ko: 'Broken glass cup', fact: 'Broken glass is dangerous in recycling. Throw it in general trash.' },
      { id: 'diaper', emoji: '🧷', ko: 'Used diaper', fact: 'Diapers cannot be recycled. Throw them in general trash.' },
      { id: 'snack', emoji: '🍿', ko: 'Snack bag', fact: 'Plastic wrappers like snack bags go in general trash.' },
      { id: 'tissue', emoji: '🧻', ko: 'Used tissue', fact: 'Used tissues go in general trash.' }
    ]
  };

  var BAND = {
    baby: { bins: ['recBaby', 'food'], picks: { rec: 2, food: 2 } },
    kids: { bins: ['paper', 'rec', 'food'], picks: { paper: 2, rec: 2, food: 2 } },
    junior: { bins: ['paper', 'rec', 'food', 'trash'], picks: { paper: 2, rec: 2, food: 2, trash: 2 } },
    explorer: { bins: ['paper', 'rec', 'food', 'trash'], picks: { paper: 2, rec: 2, food: 2, trash: 3 } }
  };

  function pickFrom(pool, count, offset) {
    var out = [];
    for (var k = 0; k < count; k++) {
      var it = pool[(offset + k) % pool.length];
      out.push({ id: it.id + '-' + offset, emoji: it.emoji, ko: it.ko, fact: it.fact });
    }
    return out;
  }

  function buildTasks(band) {
    var cfg = BAND[band] || BAND.kids;
    var list = [];
    for (var i = 0; i < 6; i++) {
      var items = [];
      ['paper', 'rec', 'food', 'trash'].forEach(function (bin) {
        var count = cfg.picks[bin] || 0;
        if (!count) return;
        pickFrom(POOL[bin], count, i).forEach(function (it) {
          it.bin = bin;
          items.push(it);
        });
      });
      var bins = cfg.bins.map(function (b) { return BINS[b]; });
      list.push({
        id: 'recycle-' + band + '-' + i,
        bins: bins,
        items: EGG.shuffle(items),
        instruction: 'Send the item on the conveyor to the right bin! Where does it go?',
        hint: 'Paper goes in the paper bin, washable bottles and cans in the recycling bin, food peels in the food scraps bin, and the rest in general trash.',
        speak: 'Send the item on the conveyor to the right bin.'
      });
    }
    return list;
  }

  function renderTask(task, env) {
    var items = task.items;
    var bins = task.bins;
    var idx = 0;
    var busy = false;

    var binsHtml = bins.map(function (b) {
      return '<button class="rt-bin" type="button" data-bin="' + b.id + '" style="background:' + b.bg + '"><span class="rt-bin-emoji" aria-hidden="true">' + b.emoji + '</span><span>' + esc(b.ko) + '</span></button>';
    }).join('');

    env.stage.innerHTML =
      '<div class="rt-wrap" id="rtWrap" data-idx="0">' +
        '<div class="rt-belt">' +
          '<div class="rt-current" id="rtCurrent">' +
            '<span class="rt-emoji" id="rtEmoji" aria-hidden="true">' + items[0].emoji + '</span>' +
            '<span class="rt-name" id="rtName">' + esc(items[0].ko) + '</span>' +
          '</div>' +
        '</div>' +
        '<p class="rt-progress" id="rtProgress">1 / ' + items.length + '</p>' +
        '<div class="rt-bins" id="rtBins" style="grid-template-columns: repeat(' + bins.length + ', minmax(0, 1fr));">' + binsHtml + '</div>' +
        '<p class="rt-fact" id="rtFact">Look at the item and tap the right bin.</p>' +
      '</div>';

    var wrap = document.getElementById('rtWrap');
    var curEl = document.getElementById('rtCurrent');
    var emojiEl = document.getElementById('rtEmoji');
    var nameEl = document.getElementById('rtName');
    var progEl = document.getElementById('rtProgress');
    var factEl = document.getElementById('rtFact');
    var binsEl = document.getElementById('rtBins');

    function clearGlow() {
      Array.prototype.forEach.call(env.stage.querySelectorAll('.is-glow'), function (el) { el.classList.remove('is-glow'); });
    }
    env.onGlow(function () {
      clearGlow();
      var need = binsEl.querySelector('.rt-bin[data-bin="' + items[idx].bin + '"]');
      if (need) need.classList.add('is-glow');
      window.setTimeout(clearGlow, 2800);
    });

    function showNext() {
      idx += 1;
      wrap.setAttribute('data-idx', String(idx));
      if (idx >= items.length) return;
      var it = items[idx];
      emojiEl.textContent = it.emoji;
      nameEl.textContent = it.ko;
      progEl.textContent = (idx + 1) + ' / ' + items.length;
      curEl.classList.remove('is-away');
      busy = false;
    }

    binsEl.addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('.rt-bin') : null;
      if (!btn || busy || window.EGG2A_GAME.state.locked) return;
      var binId = btn.getAttribute('data-bin');
      var it = items[idx];
      if (binId === it.bin) {
        clearGlow();
        busy = true;
        curEl.classList.add('is-away');
        EGG.SFX.pop();
        factEl.textContent = '✅ ' + it.fact;
        if (idx === items.length - 1) {
          window.setTimeout(function () { env.solve('Sorting complete! Earth Keeper!'); }, 200);
        } else {
          env.setHint('Good! Where does the next item go?', 'good');
          window.setTimeout(showNext, 260);
        }
      } else {
        btn.classList.add('is-shake');
        window.setTimeout(function () { btn.classList.remove('is-shake'); }, 420);
        EGG.SFX.wrong();
        env.miss('Not this bin. Where does the ' + it.ko + josa(it.ko, '', '') + ' go?');
      }
    });
  }

  window.EGG_GAME_CONFIG = {
    id: 'recycle-trash-sorter', no: '06', world: 'life', worldLabel: 'Life World',
    title: 'Recycle & Trash Sorter', subtitle: 'Sorting Conveyor · Paper, Plastic, Food, General',
    kicker: 'LIFE WORLD · 06 · RECYCLE',
    mascot: { img: '../../assets/chars/char-raramong.jpg', name: 'Raramong', line: 'Sort each item that rides up on the conveyor into the right bin!' },
    howTo: [
      'One item at a time rides up on the conveyor belt.',
      'Look at the item and tap the right bin (paper, plastic and cans, food scraps, general trash).',
      'A correct answer tells you why it goes there. No penalty for wrong tries — pick again.'
    ],
    bandNotes: {
      baby: '2 bins (recycling, food scraps) · 4 items',
      kids: '3 bins (paper, plastic and cans, food scraps) · 6 items',
      junior: '4 bins (+ general trash) · 8 items',
      explorer: '4 bins · 9 items (including tricky ones)'
    },
    learning: [
      'Learn that paper, plastic, cans and glass bottles go to recycling, and fruit and vegetable peels go to food scraps (compost).',
      'Things that cannot be recycled — like broken glass, diapers and snack bags — must go in general trash.',
      'Also learn that putting the wrong things in the recycling bin actually gets in the way of recycling.'
    ],
    sources: [
      { label: 'US EPA — Frequent Questions on Recycling', text: 'epa.gov/recycle/frequent-questions-recycling (search result checked 2026-12-23). Commonly recycled items: paper, cardboard, newspaper, drink cans, food cans, glass bottles, plastic bottles. Empty and rinse plastic, metal and glass; keep paper clean and dry. Accepted items vary by area.' },
      { label: 'US EPA — How Do I Recycle Common Recyclables', text: 'epa.gov/recycle/how-do-i-recycle-common-recyclables (search result checked 2026-12-23). Broken glass does not go in recycling. Food scraps are better sent to compost than to recycling.' },
      { label: 'Simplification', text: 'This is a game classification based on common US recycling guidelines. In real life, accepted items and bin colors differ by city and county — noted in the Parents Corner.' }
    ],
    about: 'A life-skills game where you sort items that ride up the conveyor belt one by one into the right bins. A correct answer tells you in one sentence how that material is used again.',
    badge: { emoji: '♻️', title: 'Earth Keeper', line: 'You sorted everything so well! The Earth loves it.', speech: 'Wow, you finished all the sorting! You earned the Earth Keeper badge.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGG2AEngine.boot(window.EGG_GAME_CONFIG);
})();
