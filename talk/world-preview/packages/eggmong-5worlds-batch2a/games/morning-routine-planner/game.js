/* EGGMONG 5 Worlds Batch 2A · 07 Life World — Morning Routine Planner
   Mechanic: pick a morning-activity card, then tap the matching clock-time slot on the timeline. */
(function () {
  'use strict';
  var EGG = window.EGG5W2A;
  var esc = EGG.esc;

  function st(emoji, ko, time) { return { emoji: emoji, ko: ko, time: time }; }

  var SETS = {
    baby: [
      [st('🌅', 'Wake up', '7:00'), st('🪥', 'Wash up & brush teeth', '7:20'), st('🏫', 'Go to school', '7:40')],
      [st('🌅', 'Wake up', '7:00'), st('👕', 'Get dressed', '7:15'), st('🥣', 'Eat breakfast', '7:35')],
      [st('🌅', 'Wake up', '7:00'), st('🥣', 'Eat breakfast', '7:20'), st('🎒', 'Put on backpack', '7:45')],
      [st('🛏️', 'Make the bed', '7:00'), st('🪥', 'Brush teeth', '7:15'), st('🍎', 'Pack a snack', '7:30')],
      [st('🌅', 'Wake up', '7:00'), st('🧼', 'Wash face', '7:15'), st('👟', 'Put on shoes', '7:30')],
      [st('🌅', 'Wake up', '7:00'), st('🥣', 'Eat breakfast', '7:20'), st('🏫', 'Go to school', '7:45')]
    ],
    kids: [
      [st('🌅', 'Wake up', '7:00'), st('🪥', 'Wash up & brush teeth', '7:15'), st('🥣', 'Eat breakfast', '7:30'), st('🏫', 'Go to school', '7:50')],
      [st('🌅', 'Wake up', '7:00'), st('👕', 'Get dressed', '7:10'), st('🎒', 'Pack backpack', '7:25'), st('🏫', 'Go to school', '7:40')],
      [st('🌅', 'Wake up', '7:00'), st('🛏️', 'Make the bed', '7:10'), st('🥣', 'Eat breakfast', '7:25'), st('🪥', 'Brush teeth', '7:40')],
      [st('🌅', 'Wake up', '6:50'), st('🧼', 'Wash face', '7:00'), st('🍳', 'Help make breakfast', '7:15'), st('🥣', 'Eat breakfast', '7:30')],
      [st('🌅', 'Wake up', '7:00'), st('🪥', 'Brush teeth', '7:15'), st('👕', 'Get dressed', '7:25'), st('🎒', 'Put on backpack', '7:40')],
      [st('🌅', 'Wake up', '7:00'), st('🥣', 'Eat breakfast', '7:20'), st('🍱', 'Pack lunchbox', '7:35'), st('🏫', 'Go to school', '7:50')]
    ],
    junior: [
      [st('🌅', 'Wake up', '7:00'), st('🛏️', 'Make the bed', '7:05'), st('🪥', 'Wash up & brush teeth', '7:15'), st('🥣', 'Eat breakfast', '7:30'), st('🏫', 'Go to school', '7:50')],
      [st('🌅', 'Wake up', '6:50'), st('🪥', 'Wash up & brush teeth', '7:00'), st('👕', 'Get dressed', '7:10'), st('🥣', 'Eat breakfast', '7:25'), st('🎒', 'Pack backpack', '7:45')],
      [st('🌅', 'Wake up', '7:00'), st('🥣', 'Eat breakfast', '7:10'), st('🪥', 'Brush teeth', '7:25'), st('🎒', 'Pack backpack', '7:35'), st('🏫', 'Go to school', '7:50')],
      [st('🌅', 'Wake up', '7:00'), st('🤸', 'Stretch', '7:05'), st('🧼', 'Wash face', '7:15'), st('🍳', 'Help make breakfast', '7:25'), st('🥣', 'Eat breakfast', '7:40')],
      [st('🌅', 'Wake up', '6:55'), st('🛏️', 'Make the bed', '7:05'), st('🪥', 'Wash up & brush teeth', '7:15'), st('👕', 'Get dressed', '7:30'), st('🏫', 'Go to school', '7:45')],
      [st('🌅', 'Wake up', '7:00'), st('🪥', 'Wash up & brush teeth', '7:10'), st('🥣', 'Eat breakfast', '7:20'), st('🍱', 'Pack lunchbox', '7:35'), st('🏫', 'Go to school', '7:50')]
    ],
    explorer: [
      [st('🌅', 'Wake up', '6:50'), st('🛏️', 'Make the bed', '7:00'), st('🪥', 'Wash up & brush teeth', '7:10'), st('👕', 'Get dressed', '7:25'), st('🥣', 'Eat breakfast', '7:40'), st('🏫', 'Go to school', '7:55')],
      [st('🌅', 'Wake up', '6:45'), st('🤸', 'Stretch', '6:55'), st('🪥', 'Wash up & brush teeth', '7:05'), st('🍳', 'Make breakfast', '7:15'), st('🥣', 'Eat breakfast', '7:30'), st('🎒', 'Pack backpack', '7:50')],
      [st('🌅', 'Wake up', '7:00'), st('🛏️', 'Make the bed', '7:05'), st('🪥', 'Wash up & brush teeth', '7:15'), st('🥣', 'Eat breakfast', '7:25'), st('🍱', 'Pack lunchbox', '7:40'), st('🏫', 'Go to school', '7:55')],
      [st('🌅', 'Wake up', '6:50'), st('🪥', 'Wash up & brush teeth', '7:00'), st('👕', 'Get dressed', '7:10'), st('🥣', 'Eat breakfast', '7:20'), st('🪥', 'Brush teeth', '7:35'), st('🏫', 'Go to school', '7:50')],
      [st('🌅', 'Wake up', '6:55'), st('🛏️', 'Make the bed', '7:05'), st('🧼', 'Wash face', '7:15'), st('🍳', 'Help make breakfast', '7:25'), st('🥣', 'Eat breakfast', '7:40'), st('🎒', 'Pack backpack', '7:55')],
      [st('🌅', 'Wake up', '7:00'), st('🤸', 'Stretch', '7:10'), st('🪥', 'Wash up & brush teeth', '7:20'), st('👕', 'Get dressed', '7:30'), st('🥣', 'Eat breakfast', '7:40'), st('🏫', 'Go to school', '7:55')]
    ]
  };

  function buildTasks(band) {
    var sets = SETS[band] || SETS.kids;
    var list = [];
    for (var i = 0; i < 6; i++) {
      var steps = sets[i % sets.length].map(function (s, k) {
        return { id: 's' + (k + 1), emoji: s.emoji, ko: s.ko, time: s.time };
      });
      list.push({
        id: 'morning-' + band + '-' + i,
        steps: steps,
        instruction: 'Put the morning tasks in clock-time order! Pick a card and tap a time slot.',
        hint: 'The earliest time (' + steps[0].time + ') is the "' + steps[0].ko + '" card.',
        speak: 'Put the morning tasks in clock-time order.'
      });
    }
    return list;
  }

  function renderTask(task, env) {
    var steps = task.steps;
    var n = steps.length;
    var selected = null;
    var placed = 0;
    var filled = {};

    var slotsHtml = '';
    for (var i = 0; i < n; i++) {
      slotsHtml += '<button class="mr-slot" type="button" data-slot="' + i + '" aria-label="' + esc(steps[i].time) + ' slot"><span class="mr-time">' + esc(steps[i].time) + '</span></button>';
    }
    var cardsHtml = EGG.shuffle(steps.map(function (s) { return s.id; })).map(function (id) {
      var s = steps.filter(function (x) { return x.id === id; })[0];
      return '<button class="mr-card" type="button" data-step="' + id + '"><span class="mr-card-emoji" aria-hidden="true">' + s.emoji + '</span><span>' + esc(s.ko) + '</span></button>';
    }).join('');

    env.stage.innerHTML =
      '<div class="mr-wrap">' +
        '<div class="mr-timeline" id="mrTimeline" style="grid-template-columns: repeat(' + n + ', minmax(0, 1fr));">' + slotsHtml + '</div>' +
        '<div class="mr-cards" id="mrCards">' + cardsHtml + '</div>' +
        '<p class="lg-note">Pick a card, then tap the clock-time slot when you do it.</p>' +
      '</div>';

    var timeline = document.getElementById('mrTimeline');
    var cardsEl = document.getElementById('mrCards');

    function clearGlow() {
      Array.prototype.forEach.call(env.stage.querySelectorAll('.is-glow'), function (el) { el.classList.remove('is-glow'); });
    }
    env.onGlow(function () {
      clearGlow();
      var need = -1;
      for (var k = 0; k < n; k++) if (filled[k] === undefined) { need = k; break; }
      if (need === -1) return;
      var c = cardsEl.querySelector('.mr-card[data-step="' + steps[need].id + '"]');
      var s = timeline.querySelector('.mr-slot[data-slot="' + need + '"]');
      if (c) c.classList.add('is-glow');
      if (s) s.classList.add('is-glow');
      window.setTimeout(clearGlow, 2800);
    });

    cardsEl.addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('.mr-card') : null;
      if (!btn || btn.classList.contains('is-used')) return;
      clearGlow();
      var id = btn.getAttribute('data-step');
      if (selected === id) { selected = null; btn.classList.remove('is-selected'); return; }
      Array.prototype.forEach.call(cardsEl.querySelectorAll('.mr-card'), function (el) { el.classList.remove('is-selected'); });
      selected = id;
      btn.classList.add('is-selected');
      EGG.SFX.tap();
      env.setHint('Now tap the clock-time slot for this task.', 'good');
    });

    timeline.addEventListener('click', function (ev) {
      var slot = ev.target.closest ? ev.target.closest('.mr-slot') : null;
      if (!slot || slot.classList.contains('is-filled')) return;
      if (!selected) { env.miss('First, pick a morning task card below.'); return; }
      var idx = Number(slot.getAttribute('data-slot'));
      if (steps[idx].id === selected) {
        clearGlow();
        var st = steps[idx];
        slot.classList.add('is-filled');
        slot.innerHTML = '<span class="mr-time">' + esc(st.time) + '</span><span class="mr-slot-emoji" aria-hidden="true">' + st.emoji + '</span><span class="mr-slot-label">' + esc(st.ko) + '</span>';
        slot.setAttribute('data-filled', st.id);
        var card = cardsEl.querySelector('.mr-card[data-step="' + selected + '"]');
        if (card) { card.classList.remove('is-selected'); card.classList.add('is-used'); }
        filled[idx] = true;
        placed += 1;
        selected = null;
        EGG.SFX.pop();
        if (placed === n) env.solve('You completed the morning schedule! Morning Master!');
        else env.setHint('Good! What time does the next task happen?', 'good');
      } else {
        slot.classList.add('is-shake');
        window.setTimeout(function () { slot.classList.remove('is-shake'); }, 420);
        env.miss('Not this time. What do you do at ' + steps[idx].time + '?');
      }
    });
  }

  window.EGG_GAME_CONFIG = {
    id: 'morning-routine-planner', no: '07', world: 'life', worldLabel: 'Life World',
    title: 'Morning Routine Planner', subtitle: 'Morning Routine Schedule · In Time Order',
    kicker: 'LIFE WORLD · 07 · ROUTINE',
    mascot: { img: '../../assets/chars/char-tamong.jpg', name: 'Tamong', line: 'What do you do first in the morning? Let us complete the schedule!' },
    howTo: [
      'Tap one morning task card below.',
      'Tap the clock-time slot for that task on the schedule.',
      'Place them all to finish your own morning routine! No penalty for wrong tries.'
    ],
    bandNotes: {
      baby: '3 steps · on the hour and 15–20 minute gaps',
      kids: '4 steps · morning order',
      junior: '5 steps · closer times',
      explorer: '6 steps · busy morning schedule'
    },
    learning: [
      'Read the clock times and put the schedule in order from earliest to latest.',
      'Learn the habit of getting ready in the morning on your own (wake up, wash, breakfast, backpack) in order.',
      'Estimate the gaps between times (10 or 15 minutes).'
    ],
    sources: [
      { label: 'Original design', text: 'The morning routine steps and clock times are example values made for this prototype. Every family\'s morning is different — change them to your own routine with your child.' }
    ],
    about: 'A life-skills game where you put morning task cards in clock-time slots in order to complete your own morning routine schedule.',
    badge: { emoji: '⏰', title: 'Morning Master', line: 'You completed the morning schedule on your own!', speech: 'Wow, you completed the morning schedule! You earned the Morning Master badge.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGG2AEngine.boot(window.EGG_GAME_CONFIG);
})();
