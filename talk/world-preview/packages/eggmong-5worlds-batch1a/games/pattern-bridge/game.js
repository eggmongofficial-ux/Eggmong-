/* EGGMONG 5 Worlds Batch 1A · 03 Brain World — Pattern Bridge
   Mechanic: pick a stone token, then tap a gap in the pattern bridge to place it. */
(function () {
  'use strict';
  var EGG = window.EGG5W;
  var esc = EGG.esc;

  function repeatTo(base, len) {
    var out = [];
    for (var i = 0; i < len; i++) out.push(base[i % base.length]);
    return out;
  }
  function numberSeq(start, step, len) {
    var out = [];
    for (var i = 0; i < len; i++) out.push(String(start + step * i));
    return out;
  }
  function doubleSeq(start, len) {
    var out = [], v = start;
    for (var i = 0; i < len; i++) { out.push(String(v)); v = v * 2; }
    return out;
  }
  function decSeq(start, step, len) {
    var out = [];
    for (var i = 0; i < len; i++) out.push(String(start - step * i));
    return out;
  }

  var TEMPLATES = {
    baby: [
      { seq: repeatTo(['🍎', '🍌'], 6), blanks: [3, 5], extra: ['🍇'] },
      { seq: repeatTo(['🔵', '🔺'], 6), blanks: [2, 4], extra: ['🟡'] },
      { seq: repeatTo(['🐶', '🐱'], 6), blanks: [3, 5], extra: ['🐰'] },
      { seq: repeatTo(['🌞', '🌙'], 6), blanks: [1, 3], extra: ['⭐'] },
      { seq: repeatTo(['🚗', '🚌'], 6), blanks: [3, 5], extra: ['🚲'] },
      { seq: repeatTo(['⚽', '🏀'], 6), blanks: [2, 4], extra: ['🎾'] }
    ],
    kids: [
      { seq: repeatTo(['🔴', '🔴', '🔵', '🔵'], 8), blanks: [4, 6], extra: ['🟡'] },
      { seq: repeatTo(['🐸', '🐸', '🐤', '🐤'], 8), blanks: [5, 7], extra: ['🐶'] },
      { seq: repeatTo(['🍓', '🍋', '🍇'], 6), blanks: [3, 5], extra: ['🍎'] },
      { seq: repeatTo(['⬛', '⚪', '🔺'], 6), blanks: [4, 5], extra: ['🟥'] },
      { seq: repeatTo(['🚗', '🚗', '🚀', '🚀'], 8), blanks: [4, 7], extra: ['🚌'] },
      { seq: numberSeq(1, 2, 6), blanks: [4, 5], extra: ['8', '10'] }
    ],
    junior: [
      { seq: repeatTo(['🍎', '🍌', '🍇'], 9), blanks: [4, 6, 8], extra: ['🍓'] },
      { seq: repeatTo(['🔺', '🔵', '🟡'], 9), blanks: [5, 7, 8], extra: ['🟩'] },
      { seq: repeatTo(['🐶', '🐱', '🐰', '🐼'], 8), blanks: [4, 6, 7], extra: ['🦊'] },
      { seq: numberSeq(2, 3, 6), blanks: [4, 5], extra: ['13', '15'] },
      { seq: numberSeq(5, 5, 6), blanks: [3, 5], extra: ['25', '35'] },
      { seq: repeatTo(['🌞', '🌙', '⭐', '☁️'], 8), blanks: [4, 5, 7], extra: ['🌈'] }
    ],
    explorer: [
      { seq: doubleSeq(1, 6), blanks: [4, 5], extra: ['24', '30'] },
      { seq: numberSeq(3, 4, 7), blanks: [5, 6], extra: ['27', '30'] },
      { seq: decSeq(30, 3, 6), blanks: [4, 5], extra: ['20', '21'] },
      { seq: repeatTo(['🔺', '🔺', '🔵', '🟡'], 8), blanks: [4, 6, 7], extra: ['🟩'] },
      { seq: repeatTo(['A', 'B', 'B', 'C'], 8), blanks: [4, 6, 7], extra: ['D'] },
      { seq: numberSeq(4, 6, 6), blanks: [4, 5], extra: ['30', '34'] }
    ]
  };

  function buildTasks(band) {
    var list = TEMPLATES[band] || TEMPLATES.kids;
    return list.map(function (t, idx) {
      var blanks = t.blanks.slice().sort(function (a, b) { return a - b; });
      var answer = blanks.map(function (bi) { return t.seq[bi]; });
      var pattern = t.seq.map(function (v, i) { return blanks.indexOf(i) >= 0 ? null : v; });
      var opts = [];
      answer.forEach(function (v) { if (opts.indexOf(v) === -1) opts.push(v); });
      (t.extra || []).forEach(function (v) { if (opts.indexOf(v) === -1 && opts.length < 4) opts.push(v); });
      return {
        id: 'pattern-' + band + '-' + idx,
        pattern: pattern,
        blanks: blanks,
        answer: answer,
        options: opts,
        instruction: 'Fill the empty bridge stones with the right stones to continue the pattern!',
        hint: 'Look at the order in which the stones repeat.',
        speak: 'Fill the empty bridge stones with the right stones to continue the pattern.'
      };
    });
  }

  function renderTask(task, env) {
    var blanks = task.blanks;
    var filled = blanks.map(function () { return null; });
    var selected = null;

    var html = '<div class="pat-wrap">' +
      '<div class="pat-bridge">' +
        '<span class="pat-side" aria-hidden="true">🏝️</span>' +
        '<div class="pat-stones" id="patStones">';
    task.pattern.forEach(function (v, i) {
      if (v === null) {
        var bi = blanks.indexOf(i);
        html += '<button class="pat-slot" type="button" data-slot="' + bi + '" aria-label="Empty stone ' + (bi + 1) + '">?</button>';
      } else {
        html += '<span class="p-stone" data-fixed="1" aria-hidden="true">' + esc(v) + '</span>';
      }
    });
    html += '</div><span class="pat-side" aria-hidden="true">🏰</span></div>' +
      '<div class="pat-options" id="patOptions">';
    task.options.forEach(function (v) {
      html += '<button class="stone-option" type="button" data-value="' + esc(v) + '">' + esc(v) + '</button>';
    });
    html += '</div><p class="pat-note" id="patNote">Pick a stone, then tap an empty spot to place it.</p></div>';
    env.stage.innerHTML = html;

    var optionsEl = document.getElementById('patOptions');
    var stonesEl = document.getElementById('patStones');

    function clearGlow() {
      Array.prototype.forEach.call(env.stage.querySelectorAll('.is-glow'), function (el) { el.classList.remove('is-glow'); });
    }
    env.onGlow(function () {
      clearGlow();
      var bi = -1;
      for (var i = 0; i < filled.length; i++) if (filled[i] !== task.answer[i]) { bi = i; break; }
      if (bi === -1) bi = 0;
      var slot = stonesEl.querySelector('.pat-slot[data-slot="' + bi + '"]');
      if (slot) slot.classList.add('is-glow');
      var opt = optionsEl.querySelector('.stone-option[data-value="' + task.answer[bi].replace(/"/g, '\\"') + '"]');
      if (opt) opt.classList.add('is-glow');
      window.setTimeout(clearGlow, 2400);
    });

    function paint() {
      Array.prototype.forEach.call(stonesEl.querySelectorAll('.pat-slot'), function (slot) {
        var bi = Number(slot.getAttribute('data-slot'));
        if (filled[bi] === null) {
          slot.textContent = '?';
          slot.classList.remove('is-filled');
        } else {
          slot.textContent = filled[bi];
          slot.classList.add('is-filled');
        }
        slot.classList.remove('is-wrong');
      });
      Array.prototype.forEach.call(optionsEl.querySelectorAll('.stone-option'), function (opt) {
        opt.classList.toggle('is-selected', selected === opt.getAttribute('data-value'));
      });
    }

    function check() {
      for (var i = 0; i < filled.length; i++) if (filled[i] === null) return;
      var allOk = true;
      for (var j = 0; j < filled.length; j++) if (filled[j] !== task.answer[j]) allOk = false;
      if (allOk) {
        env.solve('The bridge is complete! You found the pattern exactly!');
      } else {
        Array.prototype.forEach.call(stonesEl.querySelectorAll('.pat-slot'), function (slot) {
          var bi = Number(slot.getAttribute('data-slot'));
          if (filled[bi] !== null && filled[bi] !== task.answer[bi]) slot.classList.add('is-wrong', 'is-shake');
        });
        window.setTimeout(function () {
          Array.prototype.forEach.call(stonesEl.querySelectorAll('.is-shake'), function (el) { el.classList.remove('is-shake'); });
        }, 400);
        env.miss('Look at the order again. Which stone repeats?');
      }
    }

    optionsEl.addEventListener('click', function (ev) {
      var opt = ev.target.closest ? ev.target.closest('.stone-option') : null;
      if (!opt) return;
      selected = opt.getAttribute('data-value');
      EGG.SFX.tap();
      clearGlow();
      env.setHint('Now tap an empty spot to place the stone.', 'good');
      paint();
    });

    stonesEl.addEventListener('click', function (ev) {
      var slot = ev.target.closest ? ev.target.closest('.pat-slot') : null;
      if (!slot) return;
      var bi = Number(slot.getAttribute('data-slot'));
      if (filled[bi] !== null) {
        filled[bi] = null;
        if (selected !== null) { filled[bi] = selected; }
        EGG.SFX.tap();
        paint();
        if (selected !== null) check();
        return;
      }
      if (selected === null) {
        env.miss('First pick a stone from below.');
        return;
      }
      filled[bi] = selected;
      EGG.SFX.pop();
      selected = null;
      paint();
      check();
    });
  }

  window.EGG_GAME_CONFIG = {
    id: 'pattern-bridge', no: '03', world: 'brain', worldLabel: 'Brain World',
    title: 'Pattern Bridge', subtitle: 'Complete the pattern bridge · Find the repeating rule and build the stone bridge',
    kicker: 'BRAIN WORLD · 03 · PATTERN',
    mascot: { img: '../../assets/chars/char-bemong.jpg', name: 'Bemong', line: 'Find the rule of the stone bridge and cross to the castle!' },
    howTo: [
      'Tap one of the stones below to choose it.',
      'Tap an empty spot (?) on the bridge to place the stone you chose.',
      'When every spot is filled, it checks by itself. If it is wrong, place again with no penalty.'
    ],
    bandNotes: {
      baby: 'AB repeat (6 spots, 2 gaps)',
      kids: 'AABB·ABC repeat, +2 numbers (2 gaps)',
      junior: 'ABC·ABCD repeat, +3·+5 numbers (2–3 gaps)',
      explorer: '×2 rule, −3 numbers, 4-item repeat (2–3 gaps)'
    },
    learning: [
      'Finds repeating and number-sequence rules and predicts what comes next.',
      'Builds logical thinking to notice order and rules.',
      'EXPLORER also works with doubling (×2) and decreasing rules.'
    ],
    sources: [
      { label: 'Pattern types', text: 'Original problems using standard early-childhood pattern types AB / AABB / ABC / ABCD repeats and arithmetic/geometric sequences. No outside questions copied.' }
    ],
    about: 'A pattern game where you study the repeating stone pattern and place the right stones in the gaps to complete the bridge. Builds the power to find rules and predict what comes next.',
    badge: { emoji: '🌉', title: 'Pattern Builder', line: 'You completed the bridge beautifully! Your eye for rules is amazing.', speech: 'Wow, you completed the pattern bridge! You earned the Pattern Builder badge.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGGEngine.boot(window.EGG_GAME_CONFIG);
})();
