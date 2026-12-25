/* EGGMONG 5 Worlds Batch 1A · 08 Science World — Magnet Lab
   Mechanic: test each object on the magnet; magnetic ones stick, others fall to the "not magnetic" tray. */
(function () {
  'use strict';
  var EGG = window.EGG5W;
  var esc = EGG.esc;

  var LIB = {
    clip: { emoji: '🖇️', label: 'Paper clip', magnetic: true, note: 'A steel paper clip sticks to the magnet.' },
    nail: { emoji: '🔩', label: 'Iron nail', magnetic: true, note: 'An iron nail sticks to the magnet.' },
    key: { emoji: '🔑', label: 'Iron key', magnetic: true, note: 'A steel key sticks to the magnet.' },
    scissors: { emoji: '✂️', label: 'Scissors', magnetic: true, note: 'Scissors with steel blades stick to the magnet.' },
    spoon: { emoji: '🥄', label: 'Stainless steel spoon', magnetic: true, note: 'A stainless steel spoon (metal with iron) sticks to the magnet.' },
    screwdriver: { emoji: '🪛', label: 'Screwdriver', magnetic: true, note: 'A steel screwdriver sticks to the magnet.' },
    paper: { emoji: '📄', label: 'Paper', magnetic: false, note: 'Paper does not stick to the magnet.' },
    crayon: { emoji: '🖍️', label: 'Crayon', magnetic: false, note: 'A crayon does not stick to the magnet.' },
    wood: { emoji: '🪵', label: 'Wood block', magnetic: false, note: 'Wood does not stick to the magnet.' },
    button: { emoji: '🔘', label: 'Plastic button', magnetic: false, note: 'Plastic does not stick to the magnet.' },
    duck: { emoji: '🦆', label: 'Rubber duck', magnetic: false, note: 'Rubber does not stick to the magnet.' },
    can: { emoji: '🥫', label: 'Aluminum can', magnetic: false, note: 'Aluminum is a metal, but it does not stick to the magnet.' },
    coin: { emoji: '🪙', label: 'Copper coin', magnetic: false, note: 'Copper does not stick to the magnet.' },
    glass: { emoji: '🔮', label: 'Glass marble', magnetic: false, note: 'Glass does not stick to the magnet.' },
    bottle: { emoji: '🧴', label: 'Plastic bottle', magnetic: false, note: 'Plastic does not stick to the magnet.' }
  };

  var SETS = {
    baby: [
      ['clip', 'nail', 'paper', 'crayon'],
      ['key', 'spoon', 'wood', 'duck'],
      ['clip', 'spoon', 'paper', 'button'],
      ['nail', 'key', 'crayon', 'bottle'],
      ['scissors', 'clip', 'duck', 'wood'],
      ['spoon', 'nail', 'paper', 'glass']
    ],
    kids: [
      ['clip', 'key', 'spoon', 'paper', 'wood'],
      ['nail', 'scissors', 'screwdriver', 'crayon', 'duck'],
      ['clip', 'spoon', 'button', 'bottle', 'paper'],
      ['key', 'nail', 'spoon', 'wood', 'glass'],
      ['scissors', 'screwdriver', 'crayon', 'duck', 'button'],
      ['clip', 'key', 'scissors', 'paper', 'bottle']
    ],
    junior: [
      ['clip', 'nail', 'scissors', 'spoon', 'duck', 'button'],
      ['key', 'screwdriver', 'spoon', 'wood', 'glass', 'paper'],
      ['clip', 'key', 'nail', 'crayon', 'duck', 'bottle'],
      ['scissors', 'spoon', 'screwdriver', 'button', 'paper', 'wood'],
      ['clip', 'nail', 'key', 'glass', 'crayon', 'duck'],
      ['spoon', 'scissors', 'key', 'bottle', 'wood', 'button']
    ],
    explorer: [
      ['clip', 'nail', 'spoon', 'scissors', 'can', 'coin', 'glass', 'wood'],
      ['key', 'screwdriver', 'spoon', 'nail', 'can', 'coin', 'button', 'paper'],
      ['clip', 'scissors', 'key', 'nail', 'coin', 'can', 'duck', 'glass'],
      ['spoon', 'screwdriver', 'clip', 'scissors', 'wood', 'bottle', 'coin', 'paper'],
      ['nail', 'key', 'spoon', 'clip', 'can', 'glass', 'crayon', 'button'],
      ['scissors', 'nail', 'screwdriver', 'key', 'coin', 'wood', 'duck', 'bottle']
    ]
  };

  function buildTasks(band) {
    var sets = SETS[band] || SETS.kids;
    return sets.map(function (ids, idx) {
      var items = ids.map(function (id) {
        var it = LIB[id];
        return { id: id, emoji: it.emoji, label: it.label, magnetic: it.magnetic, note: it.note };
      });
      return {
        id: 'magnet-' + band + '-' + idx,
        items: items,
        instruction: 'Bring each object close to the magnet one by one to test if it sticks!',
        hint: 'Objects made of iron stick to the magnet. Wood, plastic, glass, aluminum and copper do not stick.',
        speak: 'Bring each object close to the magnet one by one to test if it sticks.'
      };
    });
  }

  function renderTask(task, env) {
    var tested = 0;
    var prevCount = { stick: 0, drop: 0 };
    var trayHtml = task.items.map(function (it) {
      return '<button class="mag-item" type="button" data-id="' + it.id + '">' +
        '<span class="mag-emoji" aria-hidden="true">' + it.emoji + '</span>' +
        '<span class="mag-label">' + esc(it.label) + '</span></button>';
    }).join('');

    env.stage.innerHTML = '<div class="mag-wrap">' +
      '<div class="mag-zones">' +
        '<div class="mag-zone mag-stick" id="magStickZone"><span class="mag-zone-title">🧲 Sticks to the magnet</span><div class="mag-zone-items" id="magStickItems"></div><span class="mag-zone-count" id="magStickCount">0 items</span></div>' +
        '<div class="mag-zone mag-drop" id="magDropZone"><span class="mag-zone-title">⭕ Does not stick</span><div class="mag-zone-items" id="magDropItems"></div><span class="mag-zone-count" id="magDropCount">0 items</span></div>' +
      '</div>' +
      '<div class="mag-tray" id="magTray">' + trayHtml + '</div>' +
      '<p class="mag-note" id="magNote">Tap an object to test if it sticks to the magnet.</p>' +
      '</div>';

    var tray = document.getElementById('magTray');
    var noteEl = document.getElementById('magNote');

    env.onGlow(function () {
      var first = tray.querySelector('.mag-item:not(.is-done)');
      if (!first) return;
      first.classList.add('is-glow');
      window.setTimeout(function () { first.classList.remove('is-glow'); }, 2200);
    });

    tray.addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('.mag-item') : null;
      if (!btn || btn.classList.contains('is-done')) return;
      var id = btn.getAttribute('data-id');
      var it = null;
      for (var i = 0; i < task.items.length; i++) if (task.items[i].id === id) it = task.items[i];
      if (!it) return;

      btn.classList.add('is-done');
      btn.classList.add(it.magnetic ? 'is-stuck' : 'is-fall');
      var zone = document.getElementById(it.magnetic ? 'magStickItems' : 'magDropItems');
      if (zone) zone.appendChild(btn);
      prevCount[it.magnetic ? 'stick' : 'drop'] += 1;
      var sc = document.getElementById('magStickCount');
      var dc = document.getElementById('magDropCount');
      if (sc) sc.textContent = prevCount.stick + (prevCount.stick === 1 ? ' item' : ' items');
      if (dc) dc.textContent = prevCount.drop + (prevCount.drop === 1 ? ' item' : ' items');
      if (noteEl) noteEl.textContent = (it.magnetic ? '🧲 It stuck! ' : '⭕ It did not stick! ') + it.note;
      if (it.magnetic) EGG.SFX.pop(); else EGG.SFX.tap();
      tested += 1;
      if (tested === task.items.length) {
        env.solve('You tested every object! Magnet Doctor!');
      }
    });
  }

  window.EGG_GAME_CONFIG = {
    id: 'magnet-lab', no: '08', world: 'science', worldLabel: 'Science World',
    title: 'Magnet Lab', subtitle: 'Magnet lab · Test which objects stick to a magnet and which do not',
    kicker: 'SCIENCE WORLD · 08 · MAGNET',
    mascot: { img: '../../assets/chars/char-shumong.jpg', name: 'Shumong', line: 'Which objects will stick to the magnet? Let us test them one by one!' },
    howTo: [
      'Tap one object below to bring it near the magnet.',
      'If it sticks it goes to the left box. If not, it goes to the right box.',
      'Test every object and you are done! Nothing is wrong. Watch the results.'
    ],
    bandNotes: {
      baby: '4 objects (2 stick · 2 do not stick)',
      kids: '5 objects (including metal tools)',
      junior: '6 objects (including rubber, plastic and glass)',
      explorer: '8 objects (including tricky metals like an aluminum can and a copper coin)'
    },
    learning: [
      'Tests objects directly to observe and sort "sticks / does not stick."',
      'Learns that iron (steel) sticks to a magnet, but aluminum, copper, wood, plastic and glass do not.',
      'EXPLORER corrects the idea that "all metals stick" through experiment.'
    ],
    sources: [
      { label: 'Properties of magnets', text: 'Basic elementary science concept that magnets stick to metals like iron, nickel and cobalt, but not to aluminum, copper, wood, plastic or glass (common descriptions in BBC Bitesize "Magnets" and public science curriculum materials, checked 2026-12-23). Stainless steel can be magnetic in different ways depending on the type, but common kitchen stainless steel often sticks, so it is presented as "metal with iron."' },
      { label: 'Simplification note', text: 'Materials whose result can vary with magnet strength or alloy (stainless steel) were simplified to help children understand the game.' }
    ],
    about: 'An experiment game where you tap an object card to test if it sticks to the magnet, sorting objects into two boxes: sticks and does not stick.',
    badge: { emoji: '🧲', title: 'Magnet Doctor', line: 'You tested every object! You earned the Magnet Doctor badge.', speech: 'Wow, you tested every object! You earned the Magnet Doctor badge.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGGEngine.boot(window.EGG_GAME_CONFIG);
})();
