/* EGGMONG 5 Worlds Batch 1A · 13 Life World — Handwashing Steps Lab
   Mechanic: place the handwashing step cards in the right order, then tap to scrub and fill the soap bubble meter. */
(function () {
  'use strict';
  var EGG = window.EGG5W;
  var esc = EGG.esc;

  var STEPS = {
    s1: { emoji: '💧', label: '물로 손을 적셔요' },
    s2: { emoji: '🧼', label: '비누를 발라요' },
    s3: { emoji: '🤲', label: '손바닥을 문질러요' },
    s4: { emoji: '🔄', label: '손등과 손가락 사이를 문질러요' },
    s5: { emoji: '👍', label: '엄지와 손톱 끝을 문질러요' },
    s6: { emoji: '🚰', label: '물로 헹구고 수건으로 말려요' }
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
        instruction: '손씻기 순서대로 카드를 놓고, 비누 거품을 만들어요!',
        hint: '물로 적시기 → 비누 → 문지르기 → 헹구기 순서를 떠올려 봐요.',
        speak: '손씻기 순서대로 카드를 놓고, 비누 거품을 만들어요.'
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
      return '<button class="hw-slot" type="button" data-slot="' + i + '" aria-label="' + (i + 1) + '번째 순서"><span class="hw-num">' + (i + 1) + '</span>?</button>';
    }).join('');
    var trayOrder = EGG.shuffle(task.steps.map(function (s) { return s.id; }));
    var trayHtml = trayOrder.map(function (id) {
      var s = STEPS[id];
      return '<button class="hw-step" type="button" data-step="' + id + '">' +
        '<span class="hw-emoji" aria-hidden="true">' + s.emoji + '</span>' +
        '<span class="hw-step-label">' + esc(s.label) + '</span></button>';
    }).join('');

    env.stage.innerHTML = '<div class="hw-wrap">' +
      '<p class="hw-phase" id="hwPhase">① 손씻기 순서대로 카드를 1번부터 놓아요.</p>' +
      '<div class="hw-slots" id="hwSlots">' + slotsHtml + '</div>' +
      '<div class="hw-tray" id="hwTray">' + trayHtml + '</div>' +
      '<div class="hw-scrub" id="hwScrub" hidden>' +
        '<button class="btn-gold" type="button" id="scrubBtn">🫧 문질러요</button>' +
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
      env.setHint('이제 ' + (placed + 1) + '번째 자리를 눌러요.', 'good');
    });

    slotsEl.addEventListener('click', function (ev) {
      if (phase !== 1) return;
      var slot = ev.target.closest ? ev.target.closest('.hw-slot') : null;
      if (!slot || slot.classList.contains('is-filled')) return;
      if (!selected) { env.miss('먼저 아래에서 순서 카드를 하나 골라요.'); return; }
      var idx = Number(slot.getAttribute('data-slot'));
      if (idx !== placed) {
        env.miss('빈칸은 1번부터 차례대로 채워요.');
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
        else env.setHint('좋아요! 다음 순서를 놓아요.', 'good');
      } else {
        slot.classList.add('is-shake');
        window.setTimeout(function () { slot.classList.remove('is-shake'); }, 420);
        env.miss('이 순서가 아니에요. 손씻기 순서를 다시 떠올려 봐요.');
      }
    });

    function startScrub() {
      phase = 2;
      if (phaseEl) phaseEl.textContent = '② 비누 거품을 만들어요! 🫧 문질러요 버튼을 눌러요.';
      scrubEl.hidden = false;
      env.setHint('순서 완벽해요! 이제 비누 거품을 채워요.', 'good');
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
          env.solve('손을 깨끗하게 씻었어요! 손씻기 달인!');
        }
      });
    }
  }

  window.EGG_GAME_CONFIG = {
    id: 'handwashing-steps-lab', no: '13', world: 'life', worldLabel: 'Life World',
    title: 'Handwashing Steps Lab', subtitle: '손씻기 6단계 실험실 · 순서대로 놓고 비누 거품 타이머를 채워요',
    kicker: 'LIFE WORLD · 13 · HYGIENE',
    mascot: { img: '../../assets/chars/char-bemong.jpg', name: '베몽', line: '손을 깨끗하게 씻는 올바른 순서를 같이 맞춰 봐요!' },
    howTo: [
      '아래 순서 카드를 하나 누르고, 1번 자리부터 차례로 놓아요.',
      '순서를 모두 맞추면 비누 거품 단계가 열려요.',
      '🫧 문질러요 버튼을 눌러 거품 막대를 가득 채우면 끝!'
    ],
    bandNotes: {
      baby: '3단계 (적시기·비누·헹구기) · 거품 4번',
      kids: '4단계 · 거품 6번',
      junior: '6단계 전체 · 거품 8번',
      explorer: '6단계 전체 · 거품 10번'
    },
    learning: [
      '손씻기의 올바른 순서를 기억하고 순서대로 배열해요.',
      '비누로 충분히 문지르는 습관을 놀이로 익혀요.',
      '단계별 동작 어휘(적시기·문지르기·헹구기·말리기)를 배워요.'
    ],
    sources: [
      { label: 'CDC — Handwashing: Clean Hands Save Lives', text: '미국 CDC 손씻기 안내(물로 적시기 → 비누 바르기 → 20초 이상 문지르기 → 헹구기 → 말리기)와 WHO "How to Handwash?" 6단계(손바닥, 손등, 손가락 사이, 엄지, 손톱 끝 포함)를 어린이 6단계로 정리 (https://www.cdc.gov/clean-hands/about/index.html, 2026-12-23 확인).' },
      { label: '안내', text: '이 놀이의 거품 타이머는 강제 시간이 아니라 "문질러요" 버튼을 누르는 횟수로 채우는 놀이식 표현입니다.' }
    ],
    about: '손씻기 단계 카드를 순서대로 놓고, 비누 거품 막대를 채우는 위생 놀이입니다. CDC·WHO의 손씻기 순서를 어린이 3–6단계로 단순화했어요.',
    badge: { emoji: '🧼', title: '손씻기 달인', line: '손씻기 순서와 비누 거품을 모두 해냈어요! 손씻기 달인 칭호를 받았어요.', speech: '와, 손을 깨끗하게 씻었어요! 손씻기 달인 칭호를 받았어요.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGGEngine.boot(window.EGG_GAME_CONFIG);
})();
