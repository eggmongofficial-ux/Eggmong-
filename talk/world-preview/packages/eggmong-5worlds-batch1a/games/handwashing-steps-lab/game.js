/* EGGMONG 5 Worlds Batch 1A · 13 Life World — Handwashing Steps Lab
   Mechanic: place the handwashing step cards in the right order, then tap to scrub and fill the soap bubble meter. */
(function () {
  'use strict';
  var EGG = window.EGG5W;
  var esc = EGG.esc;

  var STEPS = {
    s1: { emoji: '💧', label: 'Wet your hands with water' },
    s2: { emoji: '🧼', label: 'Apply soap' },
    s3: { emoji: '🤲', label: 'Rub your palms' },
    s4: { emoji: '🔄', label: 'Rub the backs of your hands and between your fingers' },
    s5: { emoji: '👍', label: 'Rub your thumbs and fingertips' },
    s6: { emoji: '🚰', label: 'Rinse with water and dry with a towel' }
  };
  var CANON = ['s1', 's2', 's3', 's4', 's5', 's6'];

  var SUBSETS = {
    baby: [
      ['s1', 's2', 's6'], ['s1', 's2', 's6'], ['s1', 's3', 's6'], ['s1', 's2', 's6'], ['s1', 's3', 's6'], ['s1', 's2', 's6']
    ],
    kids: [
      ['s1', 's2', 's3', 's6'], ['s1', 's2', 's4', 's6'], ['s1', 's2', 's3', 's6'], ['s1', 's2', 's5', 's6'], ['s1', 's3', 's4', 's6'], ['s2', 's3', 's5', 's6']
    ],
    junior: [
      ['s1', 's2', 's3', 's4', 's5', 's6'], ['s1', 's2', 's3', 's4', 's5', 's6'], ['s1', 's2', 's3', 's4', 's5', 's6'],
      ['s1', 's2', 's3', 's4', 's5', 's6'], ['s1', 's2', 's3', 's4', 's5', 's6'], ['s1', 's2', 's3', 's4', 's5', 's6']
    ],
    explorer: [
      ['s1', 's2', 's3', 's4', 's5', 's6'], ['s1', 's2', 's3', 's4', 's5', 's6'], ['s1', 's2', 's3', 's4', 's5', 's6'],
      ['s1', 's2', 's3', 's4', 's5', 's6'], ['s1', 's2', 's3', 's4', 's5', 's6'], ['s1', 's2', 's3', 's4', 's5', 's6']
    ]
  };
  var SCRUB = { baby: 4, kids: 6, junior: 8, explorer: 10 };

  function buildTasks(band) {
    var subs = SUBSETS[band] || SUBSETS.kids;
    var taps = SCRUB[band] || 6;
    return subs.map(function (ids, idx) {
      return {
        id: 'wash-' + band + '-' + idx,
        steps: ids.map(function (id) { return { id: id, emoji: STEPS[id].emoji, label: STEPS[id].label }; }),
        scrubTaps: taps,
        instruction: 'Put the cards in handwashing order, then make soap bubbles!',
        hint: 'Think of the order: wet → soap → rub → rinse.',
        speak: 'Put the cards in handwashing order, then make soap bubbles.'
      };
    });
  }

  function renderTask(task, env) {
    var N = task.steps.length;
    var filled = [];
    for (var i = 0; i < N; i++) filled.push(null);
    var placed = 0;
    var selected = null;
    var scrubs = 0;
    var phase = 1;

    var slotsHtml = task.steps.map(function (s, i) {
      return '<button class="hw-slot" type="button" data-slot="' + i + '" aria-label="Step ' + (i + 1) + '"><span class="hw-num">' + (i + 1) + '</span>?</button>';
    }).join('');
    var trayOrder = EGG.shuffle(task.steps.map(function (s) { return s.id; }));
    var trayHtml = trayOrder.map(function (id) {
      var s = STEPS[id];
      return '<button class="hw-step" type="button" data-step="' + id + '">' +
        '<span class="hw-emoji" aria-hidden="true">' + s.emoji + '</span>' +
        '<span class="hw-step-label">' + esc(s.label) + '</span></button>';
    }).join('');

    env.stage.innerHTML = '<div class="hw-wrap">' +
      '<p class="hw-phase" id="hwPhase">① Put the handwashing step cards in order, starting at 1.</p>' +
      '<div class="hw-slots" id="hwSlots">' + slotsHtml + '</div>' +
      '<div class="hw-tray" id="hwTray">' + trayHtml + '</div>' +
      '<div class="hw-scrub" id="hwScrub" hidden>' +
        '<button class="btn-gold" type="button" id="scrubBtn">🫧 Scrub</button>' +
        '<div class="hw-bubblebar"><i id="bubbleFill"></i></div>' +
        '<span id="scrubCount">0 / ' + task.scrubTaps + '</span>' +
      '</div>' +
      '</div>';

    var slotsEl = document.getElementById('hwSlots');
    var trayEl = document.getElementById('hwTray');
    var phaseEl = document.getElementById('hwPhase');
    var scrubEl = document.getElementById('hwScrub');

    function clearGlow() {
      Array.prototype.forEach.call(env.stage.querySelectorAll('.is-glow'), function (el) { el.classList.remove('is-glow'); });
    }
    env.onGlow(function () {
      clearGlow();
      if (phase === 1) {
        if (!selected) {
          var first = trayEl.querySelector('.hw-step:not(.is-used)');
          if (first) { selected = first.getAttribute('data-step'); first.classList.add('is-selected'); }
        }
        var nextId = task.steps[placed] && task.steps[placed].id;
        if (!selected && nextId) selected = nextId;
        if (selected) {
          var card = trayEl.querySelector('.hw-step[data-step="' + selected + '"]');
          if (card) card.classList.add('is-glow');
        }
        var slot = slotsEl.querySelector('.hw-slot[data-slot="' + placed + '"]');
        if (slot) slot.classList.add('is-glow');
      } else {
        var sb = document.getElementById('scrubBtn');
        if (sb) sb.classList.add('is-glow');
      }
      window.setTimeout(clearGlow, 2600);
    });

    trayEl.addEventListener('click', function (ev) {
      if (phase !== 1) return;
      var btn = ev.target.closest ? ev.target.closest('.hw-step') : null;
      if (!btn || btn.classList.contains('is-used')) return;
      clearGlow();
      Array.prototype.forEach.call(trayEl.querySelectorAll('.hw-step'), function (el) { el.classList.remove('is-selected'); });
      if (selected === btn.getAttribute('data-step')) { selected = null; return; }
      selected = btn.getAttribute('data-step');
      btn.classList.add('is-selected');
      EGG.SFX.tap();
      env.setHint('Now tap spot ' + (placed + 1) + '.', 'good');
    });

    slotsEl.addEventListener('click', function (ev) {
      if (phase !== 1) return;
      var slot = ev.target.closest ? ev.target.closest('.hw-slot') : null;
      if (!slot || slot.classList.contains('is-filled')) return;
      if (!selected) { env.miss('First pick a step card from below.'); return; }
      var idx = Number(slot.getAttribute('data-slot'));
      if (idx !== placed) {
        env.miss('Fill the spots in order, starting at 1.');
        return;
      }
      var want = task.steps[idx].id;
      if (selected === want) {
        var s = STEPS[selected];
        clearGlow();
        filled[idx] = selected;
        slot.classList.add('is-filled');
        slot.innerHTML = '<span class="hw-num">' + (idx + 1) + '</span>' + s.emoji;
        var card = trayEl.querySelector('.hw-step[data-step="' + selected + '"]');
        if (card) { card.classList.remove('is-selected'); card.classList.add('is-used'); }
        selected = null;
        placed += 1;
        EGG.SFX.pop();
        if (placed === N) startScrub();
        else env.setHint('Great! Place the next step.', 'good');
      } else {
        slot.classList.add('is-shake');
        window.setTimeout(function () { slot.classList.remove('is-shake'); }, 420);
        env.miss('That is not the right order. Think of the handwashing steps again.');
      }
    });

    function startScrub() {
      phase = 2;
      if (phaseEl) phaseEl.textContent = '② Make soap bubbles! Tap the 🫧 Scrub button.';
      scrubEl.hidden = false;
      env.setHint('Perfect order! Now fill the soap bubbles.', 'good');
      var sb = document.getElementById('scrubBtn');
      var fill = document.getElementById('bubbleFill');
      var cnt = document.getElementById('scrubCount');
      sb.addEventListener('click', function () {
        if (scrubs >= task.scrubTaps) return;
        scrubs += 1;
        EGG.SFX.tap();
        fill.style.width = Math.round(scrubs / task.scrubTaps * 100) + '%';
        cnt.textContent = scrubs + ' / ' + task.scrubTaps;
        if (scrubs >= task.scrubTaps) {
          env.solve('You washed your hands clean! Handwashing Master!');
        }
      });
    }
  }

  window.EGG_GAME_CONFIG = {
    id: 'handwashing-steps-lab', no: '13', world: 'life', worldLabel: 'Life World',
    title: 'Handwashing Steps Lab', subtitle: 'Handwashing 6-step lab · Put the steps in order and fill the soap bubble bar',
    kicker: 'LIFE WORLD · 13 · HYGIENE',
    mascot: { img: '../../assets/chars/char-bemong.jpg', name: 'Bemong', line: 'Let us put the right handwashing order together!' },
    howTo: [
      'Tap one step card below, then place it in spot 1 and continue in order.',
      'When the order is right, the soap bubble step opens.',
      'Tap the 🫧 Scrub button to fill the bubble bar, and you are done!'
    ],
    bandNotes: {
      baby: '3 steps (wet·soap·rinse) · 4 scrubs',
      kids: '4 steps · 6 scrubs',
      junior: 'All 6 steps · 8 scrubs',
      explorer: 'All 6 steps · 10 scrubs'
    },
    learning: [
      'Remembers and arranges the correct handwashing order.',
      'Builds the habit of rubbing well with soap through play.',
      'Learns step words (wet·rub·rinse·dry).'
    ],
    sources: [
      { label: 'CDC — Handwashing: Clean Hands Save Lives', text: 'Child-friendly 6 steps based on US CDC handwashing guidance (wet → soap → rub 20+ seconds → rinse → dry) and the WHO "How to Handwash?" 6 steps (palms, backs of hands, between fingers, thumbs, fingertips) (https://www.cdc.gov/clean-hands/about/index.html, checked 2026-12-23).' },
      { label: 'Note', text: 'The bubble bar in this game is not a forced timer. It fills by the number of times you tap the "Scrub" button.' }
    ],
    about: 'A hygiene game where you place handwashing step cards in order and fill the soap bubble bar. CDC and WHO handwashing steps are simplified into 3–6 child-friendly steps.',
    badge: { emoji: '🧼', title: 'Handwashing Master', line: 'You did the handwashing order and the soap bubbles! You earned the Handwashing Master badge.', speech: 'Wow, you washed your hands clean! You earned the Handwashing Master badge.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGGEngine.boot(window.EGG_GAME_CONFIG);
})();
