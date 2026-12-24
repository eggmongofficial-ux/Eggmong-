/* EGGMONG 5 Worlds Batch 2A · 10 Life World — Laundry Color & Care
   Mechanic: pick a piece of clothing, then tap the right washing machine drum
   (whites / lights / darks / hand-wash delicates) so colours don't bleed. */
(function () {
  'use strict';
  var EGG = window.EGG5W2A;
  var esc = EGG.esc;

  function josa(word, withBatchim, without) {
    var ch = word.charCodeAt(word.length - 1);
    return ((ch - 0xAC00) % 28 !== 0) ? withBatchim : without;
  }

  var MACHINES = {
    white: { id: 'white', ko: 'Whites', emoji: '🧺', bg: '#F1F7FF', fact: 'Whites with whites! Mixed with colors, they can pick up dye.' },
    light: { id: 'light', ko: 'Lights', emoji: '🧺', bg: '#FFF9E8', fact: 'Group pastel and light colors together.' },
    dark: { id: 'dark', ko: 'Darks', emoji: '🧺', bg: '#E8ECF7', fact: 'Keep dark and deep colors separate so whites do not get dyed.' },
    handwash: { id: 'handwash', ko: 'Hand wash', emoji: '🖐️', bg: '#FFEFF4', fact: 'Items marked hand wash should be gently washed by hand instead of in the machine.' },
    color: { id: 'color', ko: 'Colors', emoji: '🧺', bg: '#FFEFF4', fact: 'Colored clothes must be washed separately from whites!' }
  };

  var POOL = {
    white: [
      { id: 'wsock', emoji: '🧦', ko: 'White socks' },
      { id: 'wtee', emoji: '👕', ko: 'White T-shirt' },
      { id: 'wshirt', emoji: '👔', ko: 'White dress shirt' },
      { id: 'wtowel', emoji: '🧺', ko: 'White towel' }
    ],
    light: [
      { id: 'pinktop', emoji: '👚', ko: 'Pink top' },
      { id: 'yellowsock', emoji: '🧦', ko: 'Yellow socks' },
      { id: 'greenshorts', emoji: '🩳', ko: 'Light green shorts' },
      { id: 'skytee', emoji: '👕', ko: 'Sky blue shirt' }
    ],
    dark: [
      { id: 'jeans', emoji: '👖', ko: 'Dark jeans' },
      { id: 'blackhood', emoji: '🧥', ko: 'Black hoodie' },
      { id: 'navysock', emoji: '🧦', ko: 'Navy socks' },
      { id: 'reddress', emoji: '👗', ko: 'Deep red dress' }
    ],
    handwash: [
      { id: 'silk', emoji: '👚', ko: 'Silk blouse', care: 'Hand wash' },
      { id: 'wool', emoji: '🧶', ko: 'Wool sweater', care: 'Hand wash' },
      { id: 'lace', emoji: '🎀', ko: 'Lace handkerchief', care: 'Hand wash' }
    ]
  };

  var BAND = {
    baby: { machines: ['white', 'color'], picks: [
      { src: 'white', out: 'white', count: 2 }, { src: 'light', out: 'color', count: 2 } ] },
    kids: { machines: ['white', 'light', 'dark'], picks: [
      { src: 'white', out: 'white', count: 2 }, { src: 'light', out: 'light', count: 2 }, { src: 'dark', out: 'dark', count: 2 } ] },
    junior: { machines: ['white', 'light', 'dark', 'handwash'], picks: [
      { src: 'white', out: 'white', count: 2 }, { src: 'light', out: 'light', count: 2 },
      { src: 'dark', out: 'dark', count: 2 }, { src: 'handwash', out: 'handwash', count: 1 } ] },
    explorer: { machines: ['white', 'light', 'dark', 'handwash'], picks: [
      { src: 'white', out: 'white', count: 2 }, { src: 'light', out: 'light', count: 2 },
      { src: 'dark', out: 'dark', count: 2 }, { src: 'handwash', out: 'handwash', count: 2 } ] }
  };

  function buildTasks(band) {
    var cfg = BAND[band] || BAND.kids;
    var list = [];
    for (var i = 0; i < 6; i++) {
      var items = [];
      cfg.picks.forEach(function (p) {
        var pool = POOL[p.src];
        for (var k = 0; k < p.count; k++) {
          var it = pool[(i + k) % pool.length];
          items.push({ id: it.id, emoji: it.emoji, ko: it.ko, machine: p.out, care: it.care || '' });
        }
      });
      list.push({
        id: 'laundry-' + band + '-' + i,
        machines: cfg.machines.map(function (m) { return MACHINES[m]; }),
        items: EGG.shuffle(items),
        instruction: 'Pick a piece of clothing and put it in the right washing machine drum! Sort them so the colors do not bleed.',
        hint: 'Whites go in the Whites drum, lights in Lights, darks in Darks, and hand-wash items in Hand wash.',
        speak: 'Pick a piece of clothing and put it in the right washing machine drum. Sort them so the colors do not bleed.'
      });
    }
    return list;
  }

  function renderTask(task, env) {
    var items = task.items;
    var machines = task.machines;
    var selected = null;
    var placed = 0;
    var loads = {};

    var machinesHtml = machines.map(function (m) {
      return '<button class="lc-machine" type="button" data-machine="' + m.id + '" style="background:' + m.bg + '">' +
        '<span class="lc-drum" aria-hidden="true">' + m.emoji + '</span>' +
        '<span class="lc-machine-name">' + esc(m.ko) + '</span>' +
        '<span class="lc-load" data-load="' + m.id + '"></span></button>';
    }).join('');
    var itemsHtml = items.map(function (it) {
      return '<button class="lc-item" type="button" data-item="' + it.id + '">' +
        '<span class="lc-item-emoji" aria-hidden="true">' + it.emoji + '</span>' +
        '<span>' + esc(it.ko) + '</span>' +
        (it.care ? '<span class="lc-care">' + esc(it.care) + '</span>' : '') + '</button>';
    }).join('');

    env.stage.innerHTML =
      '<div class="lc-wrap">' +
        '<div class="lc-machines" id="lcMachines" style="grid-template-columns: repeat(' + machines.length + ', minmax(0, 1fr));">' + machinesHtml + '</div>' +
        '<div class="lc-items" id="lcItems">' + itemsHtml + '</div>' +
        '<p class="lc-fact" id="lcFact">Pick a piece of clothing and tap the right washing machine drum.</p>' +
      '</div>';

    var machEl = document.getElementById('lcMachines');
    var itemsEl = document.getElementById('lcItems');
    var factEl = document.getElementById('lcFact');

    function clearGlow() {
      Array.prototype.forEach.call(env.stage.querySelectorAll('.is-glow'), function (el) { el.classList.remove('is-glow'); });
    }
    env.onGlow(function () {
      clearGlow();
      var next = items.filter(function (it) { return !it._done; })[0];
      if (!next) return;
      var ib = itemsEl.querySelector('.lc-item[data-item="' + next.id + '"]');
      var mb = machEl.querySelector('.lc-machine[data-machine="' + next.machine + '"]');
      if (ib) ib.classList.add('is-glow');
      if (mb) mb.classList.add('is-glow');
      window.setTimeout(clearGlow, 2800);
    });

    itemsEl.addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('.lc-item') : null;
      if (!btn || btn.classList.contains('is-used')) return;
      clearGlow();
      var id = btn.getAttribute('data-item');
      if (selected === id) { selected = null; btn.classList.remove('is-selected'); return; }
      Array.prototype.forEach.call(itemsEl.querySelectorAll('.lc-item'), function (el) { el.classList.remove('is-selected'); });
      selected = id;
      btn.classList.add('is-selected');
      EGG.SFX.tap();
      env.setHint('Now tap the drum for this piece of clothing.', 'good');
    });

    machEl.addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('.lc-machine') : null;
      if (!btn || window.EGG2A_GAME.state.locked) return;
      if (!selected) { env.miss('First, pick a piece of clothing below.'); return; }
      var item = items.filter(function (x) { return x.id === selected; })[0];
      var mid = btn.getAttribute('data-machine');
      if (item.machine === mid) {
        clearGlow();
        item._done = true;
        var ib = itemsEl.querySelector('.lc-item[data-item="' + item.id + '"]');
        if (ib) { ib.classList.remove('is-selected'); ib.classList.add('is-used'); }
        loads[mid] = (loads[mid] || 0) + 1;
        var loadEl = machEl.querySelector('.lc-load[data-load="' + mid + '"]');
        if (loadEl) loadEl.textContent = '🧺'.repeat(Math.min(loads[mid], 3)) + (loads[mid] > 3 ? '+' + (loads[mid] - 3) : '');
        placed += 1;
        selected = null;
        var mm = MACHINES[mid];
        if (factEl) factEl.textContent = '✅ ' + mm.fact;
        EGG.SFX.pop();
        if (placed === items.length) env.solve('You sorted the laundry by color so well! Laundry Master!');
        else env.setHint('Good! Which drum does the next item go in?', 'good');
      } else {
        btn.classList.add('is-shake');
        window.setTimeout(function () { btn.classList.remove('is-shake'); }, 420);
        EGG.SFX.wrong();
        env.miss('Not this drum. Where does the ' + item.ko + josa(item.ko, '', '') + ' go?');
      }
    });
  }

  window.EGG_GAME_CONFIG = {
    id: 'laundry-color-care', no: '10', world: 'life', worldLabel: 'Life World',
    title: 'Laundry Color & Care', subtitle: 'Sort Laundry by Color & Care · Hand-wash Label',
    kicker: 'LIFE WORLD · 10 · LAUNDRY',
    mascot: { img: '../../assets/chars/char-jjamong.jpg', name: 'Jjamong', line: 'Sorting laundry by color keeps clothes from getting dyed! Try putting them in the drums.' },
    howTo: [
      'Tap a clothing card below to pick it.',
      'Tap the right drum (Whites, Lights, Darks, Hand wash).',
      'Items marked hand wash go in the "Hand wash" drum! No penalty for wrong tries.'
    ],
    bandNotes: {
      baby: '2 drums (whites, colors) · 4 items',
      kids: '3 drums (whites, lights, darks) · 6 items',
      junior: '4 drums (+ hand wash) · 7 items',
      explorer: '4 drums · 8 items (2 hand wash)'
    },
    learning: [
      'Wash whites, lights and darks separately so colors do not bleed or dye the whites.',
      'Read the "hand wash" symbol on the inside care label and wash delicate items separately.',
      'Learn the habit of sorting laundry before washing and keeping things tidy.'
    ],
    sources: [
      { label: 'The American Cleaning Institute — Laundry Basics', text: 'cleaninginstitute.org/cleaning-tips/clothes/laundry-basics (search result checked 2026-12-23). Wash by color: whites separately, pastels and mid-tones together, bright (deep) colors and darks separately. Check special care symbols on the label.' },
      { label: 'Texas 4-H — Laundry on Your Own (PDF)', text: 'texas4-h.tamu.edu "Laundry on Your Own" (search result checked 2026-12-23). Wash by color: whites and colors, lights and darks separately. Labels show care symbols such as hand wash and drying methods.' },
      { label: 'Simplification', text: 'The hand-wash mark means the "wash by hand" symbol on the clothing label. Always follow the care label and washing machine manual in real life.' }
    ],
    about: 'A life-skills game where you sort clothes into Whites, Lights, Darks and Hand wash drums. A correct answer tells you why it goes in that drum.',
    badge: { emoji: '🧺', title: 'Laundry Master', line: 'You sorted the laundry by color so neatly!', speech: 'Wow, you sorted the laundry by color so well! You earned the Laundry Master badge.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGG2AEngine.boot(window.EGG_GAME_CONFIG);
})();
