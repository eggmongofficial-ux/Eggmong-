/* EGGMONG 5 Worlds Batch 1A · 15 Life World — Piggy Bank Saver
   Mechanic: each week, tap allowance coins to move them into the piggy bank (or leave them in the wallet), then confirm; reach the savings goal across the weeks. */
(function () {
  'use strict';
  var EGG = window.EGG5W;
  var esc = EGG.esc;

  function w(emoji, ko, goal, weeks) { return { emoji: emoji, ko: ko, goal: goal, weeks: weeks }; }

  var SETS = {
    baby: [
      w('🧸', 'Teddy bear', 3, [[1, 1, 1, 1]]),
      w('🍦', 'Ice cream', 2, [[1, 1, 1, 1]]),
      w('📚', 'Picture book', 4, [[1, 1, 1, 1]]),
      w('⚽', 'Ball', 3, [[1, 1, 1, 1]]),
      w('🎨', 'Paint set', 2, [[1, 1, 1, 1]]),
      w('🧩', 'Puzzle', 4, [[1, 1, 1, 1]])
    ],
    kids: [
      w('📚', 'Storybook', 6, [[1, 1, 1, 1, 1], [1, 1, 1, 1, 1]]),
      w('🧸', 'Teddy bear', 7, [[1, 1, 1, 1, 1], [1, 1, 1, 1, 1]]),
      w('⚽', 'Soccer ball', 5, [[1, 1, 1, 1, 1], [1, 1, 1, 1, 1]]),
      w('🎨', 'Art set', 6, [[1, 1, 1, 1, 1], [1, 1, 1, 1, 1]]),
      w('🧩', 'Puzzle set', 8, [[1, 1, 1, 1, 1], [1, 1, 1, 1, 1]]),
      w('🛴', 'Scooter', 7, [[1, 1, 1, 1, 1], [1, 1, 1, 1, 1]])
    ],
    junior: [
      w('🎮', 'Game', 9, [[2, 1, 1], [2, 2, 1], [2, 1, 1]]),
      w('🎧', 'Headphones', 10, [[2, 2, 1], [2, 1, 1], [2, 2, 2]]),
      w('📚', 'Book set', 8, [[2, 1], [2, 2, 1], [1, 1, 1]]),
      w('🎨', 'Art set', 9, [[2, 2], [1, 1, 1], [2, 2, 1]]),
      w('🛴', 'Scooter', 10, [[2, 2, 1], [2, 2, 1], [2, 1, 1]]),
      w('🧩', 'Puzzle set', 7, [[2, 1, 1], [1, 1], [2, 2, 1]])
    ],
    explorer: [
      w('🚲', 'Bicycle', 14, [[5, 2, 1], [5, 1, 1], [5, 2, 2]]),
      w('🎸', 'Guitar', 16, [[5, 5, 1], [5, 2, 1], [5, 2, 2]]),
      w('🏕️', 'Camping tent', 15, [[5, 2, 2], [5, 1, 1], [5, 5, 1]]),
      w('🐶', 'Puppy supplies', 12, [[5, 1], [5, 2, 1], [5, 2, 1]]),
      w('🎹', 'Keyboard', 18, [[5, 5, 2], [5, 2, 1], [5, 5, 2]]),
      w('🛹', 'Skateboard', 13, [[5, 2], [5, 1, 1], [5, 2, 2]])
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
        instruction: 'Put allowance in the piggy bank and save $' + s.goal + ' to buy a ' + s.ko + '!',
        hint: 'Tap the coins you want to save into the piggy bank. Coins you want to keep stay in your wallet.',
        speak: 'Put allowance in the piggy bank and save up to your goal of $' + s.goal + '.'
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
          '<span class="pb-week" id="pbWeek">Week ' + (weekIdx + 1) + ' / ' + W + '</span>' +
        '</div>' +
        '<div class="pb-piggy">' +
          '<div class="pb-pig-emoji" aria-hidden="true">🐷</div>' +
          '<div class="pb-progress"><i id="pbBar"></i></div>' +
          '<p class="pb-total">Saved: <b id="piggyTotal">$' + savedTotal + '</b> / Goal <b id="piggyGoal">$' + task.goal + '</b></p>' +
        '</div>' +
        '<p class="pat-note" id="pbNote">Tap a coin to put it in the piggy bank. Tap it again to take it out.</p>' +
        '<div class="pb-wallet" id="pbWallet"></div>' +
        '<button class="btn-gold" type="button" id="weekDoneBtn">' + (weekIdx === W - 1 ? '🎯 Check the savings' : '✅ Done for this week') + '</button>' +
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
          env.setHint('Here is next week\'s allowance. Plan this week too.', 'good');
          return;
        }
        if (savedTotal >= task.goal) {
          env.solve('You reached the savings goal! You can buy the ' + task.wish.ko + ' now!');
        } else {
          var short = task.goal - savedTotal;
          weekIdx = 0;
          savedTotal = 0;
          initWeek();
          EGG.SFX.wrong();
          render();
          env.miss('You are $' + short + ' short of the goal. Plan again.');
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
    title: 'Piggy Bank Saver', subtitle: 'Piggy bank allowance plan · Save up and reach the goal',
    kicker: 'LIFE WORLD · 15 · MONEY HABITS',
    mascot: { img: '../../assets/chars/char-tamong.jpg', name: 'Tamong', line: 'How much allowance will you put in the piggy bank? Let us save toward the goal!' },
    howTo: [
      'Here are this week\'s allowance coins. Tap the coins you want to save in the piggy bank.',
      'Tap again to take a coin back out of the piggy bank.',
      'Tap "Done for this week" to go to the next week. If you reach the goal in the last week, you win!'
    ],
    bandNotes: {
      baby: '1 week · four $1 coins · goal $2–4',
      kids: '2 weeks · $1 coins · goal $5–8',
      junior: '3 weeks · $1/$2 coins · goal $7–10',
      explorer: '3 weeks · $1/$2/$5 coins · goal $12–18'
    },
    learning: [
      'Chooses and plans by themselves whether to save allowance or keep it.',
      'Practices the saving habit of reaching a goal over several weeks.',
      'Naturally learns to add coins and count money.'
    ],
    sources: [
      { label: 'Setting a savings goal', text: 'Simplified for play from the child savings goal and allowance planning ideas in the US CFPB "Money as You Grow" parent guide (https://www.consumerfinance.gov/consumer-tools/money-as-you-grow/, checked 2026-12-23).' },
      { label: 'Note', text: 'These are play amounts, not a real bank account, payment or interest calculation. The goal amounts and items are all make-believe.' }
    ],
    about: 'A savings balance simulation where you put weekly allowance coins in the piggy bank or keep them, working toward a goal over several weeks. If you do not reach the goal, you plan again with no penalty.',
    badge: { emoji: '🐷', title: 'Savings Master', line: 'You reached the goal amount! You earned the Savings Master badge for planning on your own.', speech: 'Wow, you reached the goal amount! You earned the Savings Master badge.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGGEngine.boot(window.EGG_GAME_CONFIG);
})();
