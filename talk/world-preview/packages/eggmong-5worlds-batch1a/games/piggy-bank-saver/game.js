/* EGGMONG 5 Worlds Batch 1A · 15 Life World — Piggy Bank Saver
   Mechanic: each week, tap allowance coins to move them into the piggy bank (or leave them in the wallet), then confirm; reach the savings goal across the weeks. */
(function () {
  'use strict';
  var EGG = window.EGG5W;
  var esc = EGG.esc;

  function w(emoji, ko, goal, weeks) { return { emoji: emoji, ko: ko, goal: goal, weeks: weeks }; }

  var SETS = {
    baby: [
      w('🧸', '곰돌이 인형', 3, [[1, 1, 1, 1]]),
      w('🍦', '아이스크림', 2, [[1, 1, 1, 1]]),
      w('📚', '그림책', 4, [[1, 1, 1, 1]]),
      w('⚽', '공', 3, [[1, 1, 1, 1]]),
      w('🎨', '물감', 2, [[1, 1, 1, 1]]),
      w('🧩', '퍼즐', 4, [[1, 1, 1, 1]])
    ],
    kids: [
      w('📚', '동화책', 6, [[1, 1, 1, 1, 1], [1, 1, 1, 1, 1]]),
      w('🧸', '곰돌이 인형', 7, [[1, 1, 1, 1, 1], [1, 1, 1, 1, 1]]),
      w('⚽', '축구공', 5, [[1, 1, 1, 1, 1], [1, 1, 1, 1, 1]]),
      w('🎨', '미술 세트', 6, [[1, 1, 1, 1, 1], [1, 1, 1, 1, 1]]),
      w('🧩', '퍼즐 세트', 8, [[1, 1, 1, 1, 1], [1, 1, 1, 1, 1]]),
      w('🛴', '킥보드', 7, [[1, 1, 1, 1, 1], [1, 1, 1, 1, 1]])
    ],
    junior: [
      w('🎮', '게임', 9, [[2, 1, 1], [2, 2, 1], [2, 1, 1]]),
      w('🎧', '헤드폰', 10, [[2, 2, 1], [2, 1, 1], [2, 2, 2]]),
      w('📚', '책 세트', 8, [[2, 1], [2, 2, 1], [1, 1, 1]]),
      w('🎨', '미술 세트', 9, [[2, 2], [1, 1, 1], [2, 2, 1]]),
      w('🛴', '킥보드', 10, [[2, 2, 1], [2, 2, 1], [2, 1, 1]]),
      w('🧩', '퍼즐 세트', 7, [[2, 1, 1], [1, 1], [2, 2, 1]])
    ],
    explorer: [
      w('🚲', '자전거', 14, [[5, 2, 1], [5, 1, 1], [5, 2, 2]]),
      w('🎸', '기타', 16, [[5, 5, 1], [5, 2, 1], [5, 2, 2]]),
      w('🏕️', '캠핑 텐트', 15, [[5, 2, 2], [5, 1, 1], [5, 5, 1]]),
      w('🐶', '강아지 용품', 12, [[5, 1], [5, 2, 1], [5, 2, 1]]),
      w('🎹', '키보드', 18, [[5, 5, 2], [5, 2, 1], [5, 5, 2]]),
      w('🛹', '스케이트보드', 13, [[5, 2], [5, 1, 1], [5, 2, 2]])
    ]
  };

  function buildTasks(band) {
    var sets = SETS[band] || SETS.kids;
    return sets.map(function (s, idx) {
      return {
        id: 'piggy-' + band + '-' + idx,
        wish: { emoji: s.emoji, ko: s.ko },
        goal: s.goal,
        weeks: s.weeks,
        instruction: '용돈을 저금통에 넣어 ' + s.ko + ' 살 돈 ' + s.goal + '달러를 모아요!',
        hint: '저금통에 넣을 동전은 눌러서 넣고, 쓰고 싶은 동전은 그대로 남겨 두면 돼요.',
        speak: '용돈을 저금통에 넣어서 목표 금액 ' + s.goal + '달러를 모아요.'
      };
    });
  }

  function renderTask(task, env) {
    var W = task.weeks.length;
    var weekIdx = 0;
    var savedTotal = 0;
    var savedFlags = [];

    function initWeek() {
      savedFlags = task.weeks[weekIdx].map(function () { return false; });
    }
    initWeek();

    function render() {
      env.stage.innerHTML = '<div class="pb-wrap">' +
        '<div class="pb-top">' +
          '<span class="pb-wish"><span class="pb-wish-emoji" aria-hidden="true">' + task.wish.emoji + '</span>' + esc(task.wish.ko) + ' <b>$' + task.goal + '</b></span>' +
          '<span class="pb-week" id="pbWeek">이번 주 ' + (weekIdx + 1) + ' / ' + W + '</span>' +
        '</div>' +
        '<div class="pb-piggy">' +
          '<div class="pb-pig-emoji" aria-hidden="true">🐷</div>' +
          '<div class="pb-progress"><i id="pbBar"></i></div>' +
          '<p class="pb-total">모은 돈: <b id="piggyTotal">$' + savedTotal + '</b> / 목표 <b id="piggyGoal">$' + task.goal + '</b></p>' +
        '</div>' +
        '<p class="pat-note" id="pbNote">동전을 누르면 저금통에 들어가요. 다시 누르면 꺼내요.</p>' +
        '<div class="pb-wallet" id="pbWallet"></div>' +
        '<button class="btn-gold" type="button" id="weekDoneBtn">' + (weekIdx === W - 1 ? '🎯 저축 결과 확인' : '✅ 이번 주 정했어요') + '</button>' +
        '</div>';
      paintWeek();
      document.getElementById('pbWallet').addEventListener('click', function (ev) {
        var btn = ev.target.closest ? ev.target.closest('.coin-wallet') : null;
        if (!btn) return;
        var idx = Number(btn.getAttribute('data-idx'));
        var val = Number(btn.getAttribute('data-value'));
        if (savedFlags[idx]) { savedFlags[idx] = false; savedTotal -= val; btn.classList.remove('is-saved'); }
        else { savedFlags[idx] = true; savedTotal += val; btn.classList.add('is-saved'); }
        EGG.SFX.tap();
        updateTotals();
      });
      document.getElementById('weekDoneBtn').addEventListener('click', function () {
        var done = document.getElementById('weekDoneBtn');
        done.classList.remove('is-glow');
        if (weekIdx < W - 1) {
          weekIdx += 1;
          initWeek();
          EGG.SFX.pop();
          render();
          env.setHint('다음 주 용돈이에요. 이번 주도 계획해 봐요.', 'good');
          return;
        }
        if (savedTotal >= task.goal) {
          env.solve('목표 금액을 모았어요! ' + task.wish.ko + '을(를) 살 수 있어요!');
        } else {
          var short = task.goal - savedTotal;
          weekIdx = 0;
          savedTotal = 0;
          initWeek();
          EGG.SFX.wrong();
          render();
          env.miss('목표까지 $' + short + ' 모자라요. 다시 계획해 봐요.');
        }
      });
    }

    function paintWeek() {
      var wallet = document.getElementById('pbWallet');
      if (!wallet) return;
      wallet.innerHTML = task.weeks[weekIdx].map(function (v, i) {
        return '<button class="coin-wallet' + (savedFlags[i] ? ' is-saved' : '') + '" type="button" data-wk="' + weekIdx + '" data-idx="' + i + '" data-value="' + v + '">🪙 $' + v + '</button>';
      }).join('');
      updateTotals();
    }

    function updateTotals() {
      var t = document.getElementById('piggyTotal');
      var bar = document.getElementById('pbBar');
      if (t) t.textContent = '$' + savedTotal;
      if (bar) bar.style.width = Math.min(100, Math.round(savedTotal / task.goal * 100)) + '%';
    }

    env.onGlow(function () {
      var wallet = document.getElementById('pbWallet');
      if (!wallet) return;
      var targets = Array.prototype.slice.call(wallet.querySelectorAll('.coin-wallet:not(.is-saved)'));
      if (savedTotal >= task.goal || targets.length === 0) {
        var b = document.getElementById('weekDoneBtn');
        if (b) b.classList.add('is-glow');
      } else {
        targets.forEach(function (el) { el.classList.add('is-glow'); });
      }
      window.setTimeout(function () {
        Array.prototype.forEach.call(env.stage.querySelectorAll('.is-glow'), function (el) { el.classList.remove('is-glow'); });
      }, 2600);
    });

    render();
  }

  window.EGG_GAME_CONFIG = {
    id: 'piggy-bank-saver', no: '15', world: 'life', worldLabel: 'Life World',
    title: 'Piggy Bank Saver', subtitle: '돼지 저금통 용돈 계획 · 저금하고 목표 금액을 모아요',
    kicker: 'LIFE WORLD · 15 · MONEY HABITS',
    mascot: { img: '../../assets/chars/char-tamong.jpg', name: '타몽', line: '용돈을 저금통에 얼마나 넣을까요? 목표를 향해 모아 봐요!' },
    howTo: [
      '이번 주 용돈 동전이 보여요. 저금통에 넣고 싶은 동전을 눌러요.',
      '다시 누르면 저금통에서 꺼낼 수 있어요.',
      '"이번 주 정했어요"를 누르면 다음 주로 넘어가요. 마지막 주에 목표를 넘으면 성공!'
    ],
    bandNotes: {
      baby: '1주 · $1 동전 4개 · 목표 $2–4',
      kids: '2주 · $1 동전 · 목표 $5–8',
      junior: '3주 · $1/$2 동전 · 목표 $7–10',
      explorer: '3주 · $1/$2/$5 동전 · 목표 $12–18'
    },
    learning: [
      '용돈을 저금할지 남길지 스스로 선택하고 계획해요.',
      '여러 주에 걸쳐 목표 금액을 모으는 저축 습관을 연습해요.',
      '동전을 더하며 금액 계산을 자연스럽게 익혀요.'
    ],
    sources: [
      { label: '저축 목표 세우기', text: '미국 CFPB(소비자금융보호국) "Money as You Grow" 부모 가이드의 어린이 저축 목표·용돈 계획 아이디어를 놀이로 단순화 (https://www.consumerfinance.gov/consumer-tools/money-as-you-grow/, 2026-12-23 확인).' },
      { label: '안내', text: '실제 은행 계좌·결제·이자 계산이 아닌 놀이용 가상 금액입니다. 목표 금액과 상품은 모두 가상입니다.' }
    ],
    about: '매주 용돈 동전을 저금통에 넣거나 남겨 두며 여러 주에 걸쳐 목표 금액을 모으는 저축 밸런스 시뮬레이션입니다. 목표를 못 채우면 벌점 없이 다시 계획해요.',
    badge: { emoji: '🐷', title: '저축 달인', line: '목표 금액을 모았어요! 스스로 계획하는 저축 달인 칭호를 받았어요.', speech: '와, 목표 금액을 모았어요! 저축 달인 칭호를 받았어요.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGGEngine.boot(window.EGG_GAME_CONFIG);
})();
