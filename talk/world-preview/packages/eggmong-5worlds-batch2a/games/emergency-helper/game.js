/* EGGMONG 5 Worlds Batch 2A · 09 Life World — Emergency Helper
   Mechanic: action sequence simulation — call an adult, DIAL 9-1-1 on a keypad and press call,
   say what happened, move to a safe place, stay on the line. No medical advice, no scary images. */
(function () {
  'use strict';
  var EGG = window.EGG5W2A;
  var esc = EGG.esc;

  var ACTION = {
    adult: { type: 'adult', ko: '📣 Call a grown-up', short: 'Call a grown-up' },
    call: { type: 'call', ko: '📞 Call 911', short: 'Call 911' },
    tell: { type: 'tell', ko: '🗣️ Say what happened', short: 'Say what happened' },
    move: { type: 'move', ko: '🏃 Go to a safe place', short: 'Go to a safe place' },
    stay: { type: 'stay', ko: '🙋 Stay on the line', short: 'Stay on the line' }
  };
  var ORDER = ['adult', 'call', 'tell', 'move', 'stay'];
  var TIP = {
    adult: 'Call out "Help!" to a grown-up in a loud voice.',
    call: 'On the phone, press 9 → 1 → 1 and tap the green call button.',
    tell: 'In a calm voice, say what happened and where you are.',
    move: 'First, move your body to a safe place.',
    stay: 'Do not hang up; wait and follow what the teacher says.'
  };

  var SCENARIOS = {
    baby: [
      { emoji: '🔥', title: 'There is a fire', line: 'If you see a fire, call a grown-up and call 911.', steps: ['adult', 'call'] },
      { emoji: '🤕', title: 'My little sibling had a bad fall', line: 'Call a grown-up and call 911.', steps: ['adult', 'call'] },
      { emoji: '🚶', title: 'A stranger is following me', line: 'Go into a store and call a grown-up.', steps: ['adult', 'call'] },
      { emoji: '🧭', title: 'I am lost', line: 'Ask the grown-up who works at the store for help.', steps: ['adult', 'call'] },
      { emoji: '😴', title: 'A grown-up is not moving', line: 'Call out loudly and call 911.', steps: ['adult', 'call'] },
      { emoji: '🌫️', title: 'I see smoke', line: 'Go outside, call a grown-up and call 911.', steps: ['adult', 'call'] }
    ],
    kids: [
      { emoji: '🔥', title: 'There is a fire', line: 'Call a grown-up, call 911 and say what happened.', steps: ['adult', 'call', 'tell'] },
      { emoji: '🤕', title: 'My little sibling had a bad fall', line: 'Call a grown-up and call 911.', steps: ['adult', 'call', 'tell'] },
      { emoji: '🧭', title: 'I am lost', line: 'Ask a grown-up for help and call 911.', steps: ['adult', 'call', 'tell'] },
      { emoji: '🚶', title: 'A stranger is following me', line: 'Go into a busy store and call a grown-up.', steps: ['adult', 'call', 'tell'] },
      { emoji: '😴', title: 'A grown-up will not wake up', line: 'Call out loudly and call 911.', steps: ['adult', 'call', 'tell'] },
      { emoji: '🌫️', title: 'I see smoke', line: 'Go outside, call a grown-up and call 911.', steps: ['adult', 'call', 'tell'] }
    ],
    junior: [
      { emoji: '🔥', title: 'There is a fire', line: 'Go outside first, then call 911 from a safe place.', steps: ['move', 'call', 'tell', 'stay'] },
      { emoji: '😴', title: 'A grown-up has collapsed', line: 'Call a grown-up and call 911.', steps: ['adult', 'call', 'tell', 'stay'] },
      { emoji: '🧭', title: 'I am lost', line: 'Ask a grown-up nearby for help and call 911.', steps: ['adult', 'call', 'tell', 'stay'] },
      { emoji: '🤕', title: 'Someone is badly hurt', line: 'Call a grown-up and call 911.', steps: ['adult', 'call', 'tell', 'stay'] },
      { emoji: '🚶', title: 'A stranger is following me', line: 'Go into a safe store, call a grown-up and call 911.', steps: ['move', 'adult', 'call', 'tell'] },
      { emoji: '🌫️', title: 'I see smoke', line: 'Go outside and call 911 from a safe place.', steps: ['move', 'call', 'tell', 'stay'] }
    ],
    explorer: [
      { emoji: '🔥', title: 'There is a fire', line: 'Go outside first, then call 911 from a safe place.', steps: ['move', 'call', 'tell', 'stay'] },
      { emoji: '😴', title: 'A grown-up will not wake up', line: 'Call out loudly and call 911.', steps: ['adult', 'call', 'tell', 'stay'] },
      { emoji: '🧭', title: 'I am lost', line: 'Ask a store worker for help and call 911.', steps: ['adult', 'call', 'tell', 'stay'] },
      { emoji: '😟', title: 'A friend cannot talk and is breathing hard', line: 'Call a grown-up and call 911.', steps: ['adult', 'call', 'tell', 'stay'] },
      { emoji: '🚗', title: 'I saw a big car accident', line: 'Move to a safe place, call a grown-up and call 911.', steps: ['move', 'adult', 'call', 'tell'] },
      { emoji: '🚪', title: 'A stranger is knocking hard on the door', line: 'Call a grown-up and call 911.', steps: ['adult', 'call', 'tell', 'stay'] }
    ]
  };

  function buildTasks(band) {
    var src = SCENARIOS[band] || SCENARIOS.kids;
    var list = [];
    for (var i = 0; i < 6; i++) {
      var s = src[i % src.length];
      list.push({
        id: 'emergency-' + band + '-' + i,
        emoji: s.emoji,
        title: s.title,
        line: s.line,
        steps: s.steps.slice(),
        instruction: 'When you need help! ' + s.title + ' — do the right steps in order.',
        hint: 'Do this now: ' + TIP[s.steps[0]],
        speak: s.title + '. ' + s.line
      });
    }
    return list;
  }

  function renderTask(task, env) {
    var steps = task.steps;
    var stepIdx = 0;
    var phoneOpen = false;
    var buffer = '';
    var solved = false;

    var actionsHtml = ORDER.map(function (t) {
      return '<button class="eh-action" type="button" data-type="' + t + '">' + ACTION[t].ko + '</button>';
    }).join('');
    var chipsHtml = steps.map(function (t, i) {
      return '<span class="eh-chip' + (i === 0 ? ' is-now' : '') + '" data-chip="' + i + '">' + (i + 1) + '. ' + ACTION[t].short + '</span>';
    }).join('');
    var keysHtml = '';
    for (var d = 1; d <= 9; d++) keysHtml += '<button class="eh-key" type="button" data-digit="' + d + '">' + d + '</button>';
    keysHtml += '<button class="eh-key" type="button" data-digit="0">0</button>';
    keysHtml += '<button class="eh-key" type="button" data-digit="clear" aria-label="Clear">⌫</button>';

    env.stage.innerHTML =
      '<div class="eh-wrap">' +
        '<div class="eh-scene"><span class="eh-scene-emoji" aria-hidden="true">' + task.emoji + '</span>' +
          '<div><p class="eh-scene-title">' + esc(task.title) + '</p><p class="eh-scene-line">' + esc(task.line) + '</p></div></div>' +
        '<div class="eh-steps" id="ehSteps">' + chipsHtml + '</div>' +
        '<div class="eh-actions" id="ehActions">' + actionsHtml + '</div>' +
        '<div class="eh-phone" id="ehPhone" hidden>' +
          '<div class="eh-number" id="ehNumber">_ _ _</div>' +
          '<div class="eh-keypad" id="ehKeypad">' + keysHtml + '</div>' +
          '<button class="eh-callbtn" id="ehCall" type="button">📞 Call button</button>' +
        '</div>' +
        '<p class="eh-tip" id="ehTip">First, tap the action you need most.</p>' +
        '<p class="eh-safety" id="ehSafety" role="note">⚠️ In real immediate danger, move to a safe place and ask a trusted adult or call emergency services (911 in the US / 119 or 112 in Korea). This game NEVER places a real call.</p>' +
      '</div>';

    var actionsEl = document.getElementById('ehActions');
    var phoneEl = document.getElementById('ehPhone');
    var numberEl = document.getElementById('ehNumber');
    var tipEl = document.getElementById('ehTip');
    var stepsEl = document.getElementById('ehSteps');

    function clearGlow() {
      Array.prototype.forEach.call(env.stage.querySelectorAll('.is-glow'), function (el) { el.classList.remove('is-glow'); });
    }

    env.onGlow(function () {
      clearGlow();
      if (solved) return;
      var need = steps[stepIdx];
      if (phoneOpen) {
        if (buffer.length >= 3) {
          var c = document.getElementById('ehCall');
          if (c) c.classList.add('is-glow');
        } else {
          var want = '911'.charAt(buffer.length);
          var key = env.stage.querySelector('.eh-key[data-digit="' + want + '"]');
          if (key) key.classList.add('is-glow');
        }
      } else {
        var btn = actionsEl.querySelector('.eh-action[data-type="' + need + '"]');
        if (btn) btn.classList.add('is-glow');
      }
      window.setTimeout(clearGlow, 2800);
    });

    function drawChips() {
      Array.prototype.forEach.call(stepsEl.querySelectorAll('.eh-chip'), function (c, i) {
        c.classList.toggle('is-done', i < stepIdx);
        c.classList.toggle('is-now', i === stepIdx);
      });
    }

    function paintNumber() {
      var s = '';
      for (var i = 0; i < 3; i++) s += (i < buffer.length ? buffer.charAt(i) : '_') + ' ';
      numberEl.textContent = s.trim();
    }

    function finishStep() {
      stepIdx += 1;
      phoneOpen = false;
      buffer = '';
      phoneEl.hidden = true;
      paintNumber();
      drawChips();
      EGG.SFX.pop();
      if (stepIdx >= steps.length) {
        solved = true;
        env.solve('You learned how to ask for help! Safety Keeper!');
        return;
      }
      tipEl.textContent = 'Next: ' + TIP[steps[stepIdx]];
      env.setHint('Good! Do the next step.', 'good');
    }

    actionsEl.addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('.eh-action') : null;
      if (!btn || solved || window.EGG2A_GAME.state.locked) return;
      var t = btn.getAttribute('data-type');
      var need = steps[stepIdx];
      if (phoneOpen) { env.miss('First press 911 on the phone, then tap the call button.'); return; }
      if (t !== need) {
        EGG.SFX.wrong();
        env.miss('That is not the right action now. Think about what to do first (or next) in this situation.');
        return;
      }
      clearGlow();
      EGG.SFX.tap();
      if (t === 'call') {
        phoneOpen = true;
        buffer = '';
        phoneEl.hidden = false;
        paintNumber();
        tipEl.textContent = TIP.call;
        env.setHint('Press 9 → 1 → 1 on the phone, then tap the call button.', 'good');
      } else {
        tipEl.textContent = TIP[t];
        finishStep();
      }
    });

    document.getElementById('ehKeypad').addEventListener('click', function (ev) {
      var key = ev.target.closest ? ev.target.closest('.eh-key') : null;
      if (!key || solved || window.EGG2A_GAME.state.locked) return;
      var d = key.getAttribute('data-digit');
      clearGlow();
      if (d === 'clear') { buffer = ''; paintNumber(); return; }
      var want = '911'.charAt(buffer.length);
      if (d === want) {
        buffer += d;
        paintNumber();
        EGG.SFX.tap();
        if (buffer === '911') env.setHint('You pressed all the numbers! Now tap the green call button.', 'good');
      } else {
        buffer = '';
        paintNumber();
        EGG.SFX.wrong();
        env.miss('Press 911 in order: 9 → 1 → 1.');
      }
    });

    document.getElementById('ehCall').addEventListener('click', function () {
      if (solved || window.EGG2A_GAME.state.locked) return;
      if (buffer === '911') {
        tipEl.textContent = TIP.call;
        finishStep();
      } else {
        EGG.SFX.wrong();
        env.miss('Not all the numbers are pressed yet. Press 9 → 1 → 1, then tap the call button.');
      }
    });

    paintNumber();
  }

  window.EGG_GAME_CONFIG = {
    id: 'emergency-helper', no: '09', world: 'life', worldLabel: 'Life World',
    title: 'Emergency Helper', subtitle: '911 Dialing · Calling a Grown-up · Safety Practice',
    kicker: 'LIFE WORLD · 09 · SAFETY',
    mascot: { img: '../../assets/chars/char-bemong.jpg', name: 'Bemong', line: 'Practice calling a grown-up, calling 911 and saying what happened!' },
    howTo: [
      'Read the situation and tap the action button for what to do now.',
      'When it is time to call, press 9 → 1 → 1 on the keypad and tap "📞 Call button".',
      'Finish the steps in order to complete the safety practice! No penalty for wrong tries.',
      '⚠️ Pretend play only — this game NEVER places a real call. In real immediate danger, move to a safe place and ask a trusted adult or call emergency services (911 in the US / 119 or 112 in Korea).'
    ],
    bandNotes: {
      baby: '2 steps · Call a grown-up → Call 911',
      kids: '3 steps · + Say what happened',
      junior: '4 steps · includes Go to a safe place and Stay on the line',
      explorer: '4 steps · harder situation order'
    },
    learning: [
      'Learn the order when you need help: ① call a grown-up ② call 911 ③ say what happened and where you are.',
      'In a dangerous place like a fire, go out to a safe place first, then call.',
      'Do not hang up; wait and follow what the teacher says.'
    ],
    sources: [
      { label: 'Pitt County (NC) — 911 Basics for Kids', text: 'pittcountync.gov/1429/911-Basics-for-Kids (search result checked 2026-12-23). Call 911 only when someone is hurt or in danger and needs help right away. In a fire, first go outside to a safe place, then call 911 from there. Say "nine-one-one". Do not hang up until the situation is over. Prank calls are not allowed.' },
      { label: 'Nationwide Children\u2019s — Teaching Kids About 911', text: 'nationwidechildrens.org (2024-09-05, search result checked 2026-12-23). Stay calm, know your name, address and phone number, answer the teacher\'s questions, do not hang up. Practice with role play.' },
      { label: 'Safety boundary', text: 'This game practices calling only in real emergencies. In the US call 911; in Korea call 119 (fire, ambulance) or 112 (police). There is no medical diagnosis or treatment content; these events are rare and a grown-up helps you. In real immediate danger, move to a safe place and ask a trusted adult or call emergency services (911 in the US / 119 or 112 in Korea). This game NEVER places a real call.' }
    ],
    about: 'A safety practice game where you practice calling a grown-up, dialing 911, saying what happened and moving to a safe place, in order. It never places a real call.',
    badge: { emoji: '🛟', title: 'Safety Keeper', line: 'You calmly learned how to ask for help!', speech: 'Wow, you finished all the safety practice! You earned the Safety Keeper badge.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGG2AEngine.boot(window.EGG_GAME_CONFIG);
})();
