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
        instruction: '패턴이 이어지도록 빈 돌다리를 알맞은 돌로 채워요!',
        hint: '앞의 돌들이 어떤 순서로 반복되는지 살펴봐요.',
        speak: '패턴이 이어지도록 빈 돌다리를 알맞은 돌로 채워요.'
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
        html += '<button class="pat-slot" type="button" data-slot="' + bi + '" aria-label="빈 돌 ' + (bi + 1) + '">?</button>';
      } else {
        html += '<span class="p-stone" data-fixed="1" aria-hidden="true">' + esc(v) + '</span>';
      }
    });
    html += '</div><span class="pat-side" aria-hidden="true">🏰</span></div>' +
      '<div class="pat-options" id="patOptions">';
    task.options.forEach(function (v) {
      html += '<button class="stone-option" type="button" data-value="' + esc(v) + '">' + esc(v) + '</button>';
    });
    html += '</div><p class="pat-note" id="patNote">돌을 고른 다음, 빈칸을 눌러 놓아요.</p></div>';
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
        env.solve('다리가 완성됐어요! 패턴을 정확히 찾았어요!');
      } else {
        Array.prototype.forEach.call(stonesEl.querySelectorAll('.pat-slot'), function (slot) {
          var bi = Number(slot.getAttribute('data-slot'));
          if (filled[bi] !== null && filled[bi] !== task.answer[bi]) slot.classList.add('is-wrong', 'is-shake');
        });
        window.setTimeout(function () {
          Array.prototype.forEach.call(stonesEl.querySelectorAll('.is-shake'), function (el) { el.classList.remove('is-shake'); });
        }, 400);
        env.miss('순서를 다시 살펴봐요. 어떤 돌이 반복되는지 봐요.');
      }
    }

    optionsEl.addEventListener('click', function (ev) {
      var opt = ev.target.closest ? ev.target.closest('.stone-option') : null;
      if (!opt) return;
      selected = opt.getAttribute('data-value');
      EGG.SFX.tap();
      clearGlow();
      env.setHint('이제 빈칸을 눌러 돌을 놓아요.', 'good');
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
        env.miss('먼저 아래에서 돌을 하나 골라요.');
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
    title: 'Pattern Bridge', subtitle: '패턴 다리 완성 · 반복되는 규칙을 찾아 돌다리를 놓아요',
    kicker: 'BRAIN WORLD · 03 · PATTERN',
    mascot: { img: '../../assets/chars/char-bemong.jpg', name: '베몽', line: '돌다리의 규칙을 찾아 반대편 성까지 건너가요!' },
    howTo: [
      '아래 돌 중에서 알맞은 돌을 하나 눌러 고르세요.',
      '다리의 빈칸(?)을 누르면 고른 돌이 놓여요.',
      '빈칸이 모두 차면 저절로 확인해요. 틀리면 벌점 없이 다시 놓아요.'
    ],
    bandNotes: {
      baby: 'AB 반복 (6칸, 빈칸 2개)',
      kids: 'AABB·ABC 반복, +2 수 (빈칸 2개)',
      junior: 'ABC·ABCD 반복, +3·+5 수 (빈칸 2–3개)',
      explorer: '×2 규칙, -3 수, 4개 반복 (빈칸 2–3개)'
    },
    learning: [
      '반복 규칙과 수 배열 규칙을 찾아 다음 차례를 예측해요.',
      '순서와 규칙성을 인식하는 논리 생각을 키워요.',
      'EXPLORER는 곱셈(×2)과 감소 규칙까지 다뤄요.'
    ],
    sources: [
      { label: '패턴 유형', text: '유아·초등 패턴 학습의 표준 유형인 AB / AABB / ABC / ABCD 반복과 등차·등비 수열을 자체 문제로 구성. 외부 문항 복제 없음.' }
    ],
    about: '반복되는 돌 패턴을 살펴보고 빈칸에 알맞은 돌을 골라놓아 다리를 완성하는 패턴 놀이입니다. 규칙을 찾고 다음 차례를 예측하는 힘을 키워요.',
    badge: { emoji: '🌉', title: '패턴 건축가', line: '다리를 멋지게 완성했어요! 규칙을 찾는 눈이 대단해요.', speech: '와, 패턴 다리를 완성했어요! 패턴 건축가 칭호를 받았어요.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGGEngine.boot(window.EGG_GAME_CONFIG);
})();
