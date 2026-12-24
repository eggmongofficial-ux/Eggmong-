/* ============================================================
   02 · AI Sort Detective — Future Lab
   Real mechanic: the player LABELS training cards into two bins, then a transparent
   RULE-BASED classifier (a single-feature decision rule over color / shape / size)
   is trained on those examples and tested on new cards.
   This is a rule-based simulation — NOT generative AI, no model, no network.
   ============================================================ */
(function () {
  'use strict';

  var COLORS = { red: '#F26B6B', blue: '#5B9BF0', yellow: '#F7C948', green: '#6BD08B' };
  var COLOR_NAME = { red: 'Red', blue: 'Blue', yellow: 'Yellow', green: 'Green' };
  var SHAPE_NAME = { circle: 'Circle', square: 'Square', triangle: 'Triangle', star: 'Star' };
  var SIZE_NAME = { big: 'Big', small: 'Small' };

  function C(color, shape, size) { return { color: color, shape: shape, size: size || 'big' }; }

  /* ---------- 20 rounds (5 per band) ---------- */
  function buildRounds() {
    var R = { baby: [], kids: [], junior: [], explorer: [] };
    var i;

    /* BABY — clue locked to COLOR, 2 colors only, bins named by color */
    var babySets = [
      { target: 'red', other: 'blue', train: ['red', 'blue', 'red', 'blue'], test: ['red', 'blue', 'red'] },
      { target: 'blue', other: 'red', train: ['blue', 'red', 'blue', 'red'], test: ['blue', 'red', 'blue'] },
      { target: 'red', other: 'yellow', train: ['red', 'yellow', 'yellow', 'red'], test: ['red', 'yellow', 'red'] },
      { target: 'yellow', other: 'blue', train: ['yellow', 'blue', 'yellow', 'blue'], test: ['yellow', 'blue', 'yellow'] },
      { target: 'blue', other: 'red', train: ['blue', 'red', 'blue', 'red', 'blue'], test: ['blue', 'red', 'blue'] }
    ];
    babySets.forEach(function (s, k) {
      R.baby.push({
        featureChoices: null, lockedFeature: 'color', targetFeature: 'color', targetValue: s.target,
        bins: { A: '🔴 RED' === '' ? '' : s.target.toUpperCase(), B: s.other.toUpperCase() },
        mission: '',
        train: s.train.map(function (c) { return C(c, 'circle', 'big'); }),
        test: s.test.map(function (c) { return C(c, 'circle', 'big'); }),
        prompt: 'Teach Sortie the robot! Put each card in the right color bin, then press Train & Test.',
        hint: 'The clue is COLOR. Put every ' + s.target + ' card in the ' + s.target.toUpperCase() + ' bin and every ' + s.other + ' card in the ' + s.other.toUpperCase() + ' bin.'
      });
    });

    /* KIDS — clue locked to SHAPE, colors mixed */
    var kidsSets = [
      { target: 'circle', other: 'square' }, { target: 'triangle', other: 'circle' },
      { target: 'square', other: 'star' }, { target: 'square', other: 'circle' },
      { target: 'triangle', other: 'square' }
    ];
    var kidColors = ['red', 'blue', 'yellow', 'red', 'blue', 'yellow'];
    kidsSets.forEach(function (s, k) {
      var tr = [], te = [];
      for (var a = 0; a < 3; a++) { tr.push(C(kidColors[(a + k) % 6], s.target, 'big')); tr.push(C(kidColors[(a + k + 2) % 6], s.other, 'big')); }
      for (var b = 0; b < 2; b++) { te.push(C(kidColors[(b + k + 1) % 6], s.target, 'big')); te.push(C(kidColors[(b + k + 3) % 6], s.other, 'big')); }
      R.kids.push({
        featureChoices: null, lockedFeature: 'shape', targetFeature: 'shape', targetValue: s.target,
        bins: { A: SHAPE_NAME[s.target].toUpperCase() + 'S', B: SHAPE_NAME[s.other].toUpperCase() + 'S' },
        mission: '',
        train: tr, test: te,
        prompt: 'Colors are mixed on purpose! Sort by SHAPE to teach Sortie.',
        hint: 'The clue is SHAPE, not color. ' + SHAPE_NAME[s.target] + ' cards go in ' + SHAPE_NAME[s.target].toUpperCase() + 'S, ' + SHAPE_NAME[s.other] + ' cards go in ' + SHAPE_NAME[s.other].toUpperCase() + 'S.'
      });
    });

    /* JUNIOR — player picks the clue (color / shape / size); only SHAPE separates the bins */
    var junSets = [
      { target: 'circle', other: 'square' }, { target: 'triangle', other: 'circle' },
      { target: 'square', other: 'star' }, { target: 'circle', other: 'star' },
      { target: 'triangle', other: 'square' }
    ];
    junSets.forEach(function (s, k) {
      var cl = ['red', 'blue', 'yellow'];
      var tr = [], te = [];
      // 3 target + 3 other, colors & sizes deliberately mixed
      for (var a = 0; a < 3; a++) {
        tr.push(C(cl[(a + k) % 3], s.target, a % 2 ? 'big' : 'small'));
        tr.push(C(cl[(a + k + 1) % 3], s.other, a % 2 ? 'small' : 'big'));
      }
      for (var b = 0; b < 2; b++) {
        te.push(C(cl[(b + k + 2) % 3], s.target, b % 2 ? 'big' : 'small'));
        te.push(C(cl[(b + k) % 3], s.other, b % 2 ? 'small' : 'big'));
      }
      R.junior.push({
        featureChoices: ['color', 'shape', 'size'], targetFeature: 'shape', targetValue: s.target,
        bins: { A: 'GROUP A', B: 'GROUP B' },
        mission: SHAPE_NAME[s.target] + 's go in Group A. ' + SHAPE_NAME[s.other] + 's go in Group B.',
        train: tr, test: te,
        prompt: 'Mission: ' + SHAPE_NAME[s.target] + 's → Group A, ' + SHAPE_NAME[s.other] + 's → Group B. Pick the clue that works, sort the cards, then Train & Test.',
        hint: 'Colors and sizes are mixed in both groups — so COLOR and SIZE will not work. Pick the SHAPE clue!'
      });
    });

    /* EXPLORER — clue varies per round; two distractors are mixed; 8 train + 5 test */
    var exSets = [
      { feature: 'shape', target: 'circle', other: 'square' },
      { feature: 'size', target: 'big', other: 'small' },
      { feature: 'color', target: 'red', other: ['blue', 'yellow'] },
      { feature: 'shape', target: 'star', other: 'square' },
      { feature: 'size', target: 'small', other: 'big' }
    ];
    exSets.forEach(function (s, k) {
      var cl = ['red', 'blue', 'yellow'];
      var sh = ['circle', 'square', 'triangle', 'star'];
      var tr = [], te = [];
      function randomish(seed) { // deterministic pseudo-random picks so tests are stable
        var v = (seed * 37 + k * 11 + 5) % 97;
        return v;
      }
      function otherColor(idx) {
        if (s.feature === 'color') { var oc = s.other; return oc[idx % oc.length]; }
        return cl[idx % 3];
      }
      function otherShape(idx) {
        if (s.feature === 'shape') return s.other;
        var pool = sh.filter(function (x) { return x !== s.target; });
        return pool[idx % pool.length];
      }
      function otherSize(idx) {
        if (s.feature === 'size') return s.other;
        return idx % 2 ? 'big' : 'small';
      }
      function makeCard(idx, isTarget) {
        var color = (s.feature === 'color') ? (isTarget ? s.target : otherColor(idx)) : cl[(idx + k) % 3];
        var shape = (s.feature === 'shape') ? (isTarget ? s.target : otherShape(idx)) : (isTarget ? sh[(idx + k) % 4] : sh[(idx + k + 1) % 4]);
        if (s.feature === 'shape' && isTarget) shape = s.target;
        var size = (s.feature === 'size') ? (isTarget ? s.target : s.other) : otherSize(idx);
        return C(color, shape, size);
      }
      for (var a = 0; a < 4; a++) { tr.push(makeCard(a, true)); tr.push(makeCard(a + 3, false)); }
      for (var b = 0; b < 5; b++) te.push(makeCard(b + 2, b % 2 === 0));
      // guarantee the 5 test cards include both classes
      R.explorer.push({
        featureChoices: ['color', 'shape', 'size'], targetFeature: s.feature, targetValue: s.target,
        bins: { A: 'GROUP A', B: 'GROUP B' },
        mission: (s.feature === 'color'
          ? ('Red cards go in Group A. Blue and yellow cards go in Group B.')
          : (s.feature === 'size'
            ? (SIZE_NAME[s.target] + ' cards go in Group A. ' + SIZE_NAME[s.other] + ' cards go in Group B.')
            : (SHAPE_NAME[s.target] + 's go in Group A. ' + SHAPE_NAME[s.other] + 's go in Group B.'))),
        train: tr, test: te,
        prompt: 'Advanced mission! Find the one clue that sorts Group A and Group B, teach Sortie with 8 cards, then run the test.',
        hint: s.feature === 'color' ? 'Only COLOR works: red → A, blue and yellow → B.' : (s.feature === 'size' ? 'Only SIZE works: ' + SIZE_NAME[s.target].toLowerCase() + ' → A, ' + SIZE_NAME[s.other].toLowerCase() + ' → B.' : 'Only SHAPE works: ' + SHAPE_NAME[s.target].toLowerCase() + ' → A, ' + SHAPE_NAME[s.other].toLowerCase() + ' → B.')
      });
    });
    return R;
  }

  var ROUNDS = buildRounds();

  function shapeSvg(shape, color, px) {
    var c = COLORS[color] || '#999';
    var body = '';
    if (shape === 'circle') body = '<circle cx="50" cy="50" r="38" fill="' + c + '"/>';
    else if (shape === 'square') body = '<rect x="14" y="14" width="72" height="72" rx="16" fill="' + c + '"/>';
    else if (shape === 'triangle') body = '<polygon points="50,12 88,84 12,84" fill="' + c + '" stroke="' + c + '" stroke-width="8" stroke-linejoin="round"/>';
    else if (shape === 'star') body = '<polygon points="50,8 61,36 91,38 68,57 76,87 50,70 24,87 32,57 9,38 39,36" fill="' + c + '" stroke="' + c + '" stroke-width="4" stroke-linejoin="round"/>';
    return '<svg class="sort-svg" viewBox="0 0 100 100" width="' + px + '" height="' + px + '" aria-hidden="true">' + body + '</svg>';
  }

  function describe(card) {
    return (card.size === 'big' ? 'big ' : 'small ') + COLOR_NAME[card.color].toLowerCase() + ' ' + SHAPE_NAME[card.shape].toLowerCase();
  }

  function cloneWithIds(list, prefix) {
    return list.map(function (c, i) { return { id: prefix + i, color: c.color, shape: c.shape, size: c.size }; });
  }

  /* ---------- transparent rule-based classifier ---------- */
  function trainClassifier(feature, placements, trainCards) {
    var stats = {}; // value -> {A:n, B:n}
    trainCards.forEach(function (c) {
      var v = c[feature];
      if (!stats[v]) stats[v] = { A: 0, B: 0 };
      var bin = placements[c.id];
      if (bin === 'A' || bin === 'B') stats[v][bin] += 1;
    });
    var rule = {};
    Object.keys(stats).forEach(function (v) { rule[v] = stats[v].A >= stats[v].B ? 'A' : 'B'; });
    return { feature: feature, rule: rule, stats: stats };
  }

  function predict(model, card) {
    var v = card[model.feature];
    return Object.prototype.hasOwnProperty.call(model.rule, v) ? model.rule[v] : 'B';
  }

  window.W5BGame.boot({
    id: 'ai-sort-detective', no: '02', world: 'future', title: 'AI Sort Detective',
    mascot: 'char-tamong.jpg', mascotName: 'Tamong',
    kicker: 'FUTURE LAB · AI UNDERSTANDING · RULE-BASED (NOT GENERATIVE AI)',
    sub: 'Label examples to train Sortie the sorting robot, then test it on new cards.',
    mascotLine: '“I am Sortie! I am not a magic AI — I only look at the clue you choose. Teach me with good examples and I will sort new cards.”',
    bandNotes: {
      baby: 'Color clue only · 4 cards to sort · 3 test cards',
      kids: 'Shape clue · colors mixed · 6 cards · 4 test cards',
      junior: 'Choose the clue (color / shape / size) · 6 cards · 4 test cards',
      explorer: 'Find the best clue yourself · 8 cards · 5 test cards'
    },
    howTo: [
      'Tap a training card, then tap a bin to label it. Tap a placed card to take it back.',
      'When the clue works, every card in Group A shares it — pick the clue Sortie should look at.',
      'Press 🤖 Train & Test. Sortie uses a simple rule from your examples (this is a rule-based simulation, not generative AI).',
      'Score 100% to finish the round. Below 100%? Nothing is lost — fix your examples or clue and train again.'
    ],
    factNote: 'AI fact: a computer learns only from the examples it is given. Mixed examples give mixed predictions.',
    badge: 'AI Trainer',
    completeFact: function () { return 'You trained a real decision-rule classifier: examples → clue → prediction. That is how simple AI sorting works!'; },
    rounds: function (band) {
      return ROUNDS[band].map(function (r, i) {
        var out = {};
        for (var k in r) out[k] = r[k];
        out.train = cloneWithIds(r.train, 't');
        out.test = cloneWithIds(r.test, 'x');
        out.qaId = 'asd-' + band + '-0' + (i + 1);
        return out;
      });
    },
    render: function (ctx) {
      var round = ctx.round;
      var selectedFeature = round.lockedFeature || null;
      var placements = {};       // cardId -> bin
      var selectedCard = null;
      var trained = null;
      var results = null;
      var solved = false;

      var trainCards = round.train, testCards = round.test;
      var trayOrder = ctx.shuffle(trainCards.slice());

      /* truth labels for test cards */
      function isTarget(card) { return card[round.targetFeature] === round.targetValue; }
      function truth(card) { return isTarget(card) ? 'A' : 'B'; }

      ctx.stage.innerHTML =
        '<div class="sort-wrap">' +
          '<div class="sortie-bar">' +
            '<div class="sortie-avatar" aria-hidden="true">' +
              '<svg viewBox="0 0 100 100" width="64" height="64"><rect x="14" y="26" width="72" height="56" rx="20" fill="#B6A0F5"/><rect x="14" y="26" width="72" height="20" rx="12" fill="#9C84EE"/><line x1="50" y1="10" x2="50" y2="26" stroke="#9C84EE" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="8" r="6" fill="#FFD54F"/><circle cx="36" cy="54" r="7" fill="#FFFFFF"/><circle cx="64" cy="54" r="7" fill="#FFFFFF"/><circle cx="36" cy="55" r="3" fill="#34445C"/><circle cx="64" cy="55" r="3" fill="#34445C"/><path d="M36 70 Q50 80 64 70" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/></svg>' +
            '</div>' +
            '<div class="sortie-bubble" id="sortieBubble">' + (round.mission ? '<b>Mission:</b> ' + ctx.esc(round.mission) : 'Teach me with examples! Pick a clue, sort the cards, then train me.') + '</div>' +
          '</div>' +
          '<div class="clue-row" id="clueRow"></div>' +
          '<div class="sort-train" id="sortTrain">' +
            '<p class="sort-step">1 · Tap a card, then tap a bin to put it there</p>' +
            '<div class="card-tray" id="cardTray" aria-label="Training cards"></div>' +
            '<div class="bin-row">' +
              '<div class="sort-bin" data-bin="A" role="button" tabindex="0" aria-label="Bin A, ' + ctx.esc(round.bins.A) + '">' +
                '<p class="bin-label">' + ctx.esc(round.bins.A) + '</p><div class="bin-cards" data-bin-cards="A"></div>' +
              '</div>' +
              '<div class="sort-bin" data-bin="B" role="button" tabindex="0" aria-label="Bin B, ' + ctx.esc(round.bins.B) + '">' +
                '<p class="bin-label">' + ctx.esc(round.bins.B) + '</p><div class="bin-cards" data-bin-cards="B"></div>' +
              '</div>' +
            '</div>' +
            '<div class="sort-actions">' +
              '<button class="ctrl-btn ctrl-btn--primary" type="button" id="trainBtn" disabled>🤖 Train &amp; Test</button>' +
            '</div>' +
          '</div>' +
          '<div class="sort-test" id="sortTest" hidden></div>' +
        '</div>';

      var clueRow = document.getElementById('clueRow');
      var trayEl = document.getElementById('cardTray');
      var trainBtn = document.getElementById('trainBtn');
      var testEl = document.getElementById('sortTest');
      var bubbleEl = document.getElementById('sortieBubble');

      function clueLabel(f) { return f === 'color' ? 'COLOR' : (f === 'shape' ? 'SHAPE' : 'SIZE'); }
      function renderClues() {
        if (!round.featureChoices) {
          clueRow.innerHTML = '<span class="clue-locked">🔎 Clue: <b>' + clueLabel(round.lockedFeature) + '</b></span>';
          return;
        }
        var html = '<span class="clue-title">🔎 Which clue should Sortie use?</span>';
        round.featureChoices.forEach(function (f) {
          html += '<button class="chip-btn clue-btn' + (selectedFeature === f ? ' is-on' : '') + '" type="button" data-feature="' + f + '" aria-pressed="' + (selectedFeature === f ? 'true' : 'false') + '">' + clueLabel(f) + '</button>';
        });
        clueRow.innerHTML = html;
        Array.prototype.forEach.call(clueRow.querySelectorAll('.clue-btn'), function (b) {
          b.addEventListener('click', function () {
            if (trained) return;
            selectedFeature = b.getAttribute('data-feature');
            ctx.sfx('tap');
            renderClues(); renderTray(); renderBins(); updateTrainBtn();
          });
        });
      }

      function cardHtml(card, placed) {
        var px = card.size === 'big' ? 42 : 24;
        return '<button class="sort-card' + (selectedCard === card.id ? ' is-sel' : '') + (placed ? ' is-placed' : '') + '" type="button" data-card="' + card.id + '" aria-label="' + ctx.esc(describe(card)) + ' card' + (placed ? ', tap to take back' : ', tap to select') + '">' +
          shapeSvg(card.shape, card.color, px) + '<span class="sr-only">' + ctx.esc(describe(card)) + '</span></button>';
      }

      function cardById(id) {
        for (var i = 0; i < trainCards.length; i++) if (trainCards[i].id === id) return trainCards[i];
        return null;
      }

      function renderTray() {
        var html = '';
        trayOrder.forEach(function (c) {
          if (!placements[c.id]) html += cardHtml(c, false);
        });
        trayEl.innerHTML = html || '<span class="tray-empty">All cards placed! 🎉</span>';
        Array.prototype.forEach.call(trayEl.querySelectorAll('.sort-card'), function (b) {
          b.addEventListener('click', function () {
            if (trained) return;
            var id = b.getAttribute('data-card');
            selectedCard = selectedCard === id ? null : id;
            ctx.sfx('tap');
            renderTray(); renderBins();
          });
        });
      }

      function renderBins() {
        Array.prototype.forEach.call(ctx.stage.querySelectorAll('.sort-bin'), function (bin) {
          var which = bin.getAttribute('data-bin');
          var holder = bin.querySelector('[data-bin-cards]');
          var html = '';
          trainCards.forEach(function (c) {
            if (placements[c.id] === which) html += cardHtml(c, true);
          });
          holder.innerHTML = html;
          Array.prototype.forEach.call(holder.querySelectorAll('.sort-card'), function (b) {
            b.addEventListener('click', function (ev) {
              ev.stopPropagation();
              if (trained) return;
              var id = b.getAttribute('data-card');
              delete placements[id];
              ctx.sfx('tap');
              renderTray(); renderBins(); updateTrainBtn();
            });
          });
          bin.classList.toggle('is-target', !!selectedCard);
        });
      }

      function updateTrainBtn() {
        var allPlaced = trainCards.every(function (c) { return placements[c.id] === 'A' || placements[c.id] === 'B'; });
        var needClue = !!round.featureChoices && !selectedFeature;
        trainBtn.disabled = !(allPlaced && !needClue) || !!trained;
        if (allPlaced && needClue) bubbleEl.innerHTML = 'Now choose a <b>clue</b> for me to look at!';
        else if (!allPlaced) bubbleEl.innerHTML = (round.mission ? '<b>Mission:</b> ' + ctx.esc(round.mission) : 'Teach me with examples! Put every card in a bin.');
      }

      function place(bin) {
        if (trained) return;
        if (!selectedCard) { ctx.note('Tap a card first, then tap a bin.'); return; }
        placements[selectedCard] = bin;
        selectedCard = null;
        ctx.sfx('pop');
        renderTray(); renderBins(); updateTrainBtn();
      }

      Array.prototype.forEach.call(ctx.stage.querySelectorAll('.sort-bin'), function (bin) {
        bin.addEventListener('click', function () { place(bin.getAttribute('data-bin')); });
        bin.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); place(bin.getAttribute('data-bin')); } });
      });

      function featureRuleText(model) {
        var parts = Object.keys(model.rule).map(function (v) {
          var name = model.feature === 'color' ? COLOR_NAME[v] : (model.feature === 'shape' ? SHAPE_NAME[v] : SIZE_NAME[v]);
          return name + ' → ' + (round.bins[model.rule[v]] || model.rule[v]);
        });
        return model.feature.toUpperCase() + ' · ' + parts.join(' · ');
      }

      trainBtn.addEventListener('click', function () {
        if (trained) return;
        trained = trainClassifier(selectedFeature, placements, trainCards);
        var correct = 0;
        var rows = testCards.map(function (card, i) {
          var pred = predict(trained, card);
          var ok = pred === truth(card);
          if (ok) correct += 1;
          return { card: card, pred: pred, ok: ok, idx: i };
        });
        var acc = Math.round((correct / testCards.length) * 100);
        results = { rows: rows, correct: correct, total: testCards.length, acc: acc };
        var accClass = acc === 100 ? 'acc-good' : 'acc-mid';
        var html = '<p class="sort-step">2 · Sortie tested on ' + testCards.length + ' new cards</p>' +
          '<p class="sortie-rule">Sortie learned: <b>' + ctx.esc(featureRuleText(trained)) + '</b></p>' +
          '<div class="test-grid">';
        rows.forEach(function (r) {
          html += '<div class="test-item ' + (r.ok ? 'ok' : 'no') + '">' +
            shapeSvg(r.card.shape, r.card.color, r.card.size === 'big' ? 38 : 22) +
            '<span class="test-mark" aria-hidden="true">' + (r.ok ? '✓' : '✗') + '</span>' +
            '<span class="sr-only">' + (r.ok ? 'correct' : 'incorrect') + '</span>' +
            '</div>';
        });
        html += '</div>' +
          '<p class="acc-line ' + accClass + '" id="accuracyText">Accuracy: <b>' + acc + '%</b> (' + correct + ' / ' + testCards.length + ')</p>';
        if (acc === 100) {
          html += '<p class="acc-note">Perfect! Your examples taught Sortie a clean rule. 🎉</p>';
        } else {
          html += '<p class="acc-note">Look at the ✗ cards — Sortie got mixed up. Maybe the clue is wrong, or two cards are in the wrong bin.</p>' +
            '<div class="sort-actions"><button class="ctrl-btn ctrl-btn--primary" type="button" id="retryBtn">↩ Train again</button></div>';
        }
        testEl.innerHTML = html;
        testEl.hidden = false;
        document.getElementById('sortTrain').classList.add('is-tested');
        bubbleEl.textContent = acc === 100 ? 'I learned it! ' + acc + '% correct!' : 'Hmm, I got confused. Help me retrain!';
        if (acc === 100) {
          solved = true;
          ctx.complete({ praise: 'AI trained! 🎉', delay: 1500 });
        } else {
          ctx.sfx('oops');
          document.getElementById('retryBtn').addEventListener('click', function () {
            trained = null; results = null;
            testEl.hidden = true; testEl.innerHTML = '';
            document.getElementById('sortTrain').classList.remove('is-tested');
            ctx.sfx('tap');
            // if the player picked a whole clue wrong, give a nudge
            if (round.featureChoices && selectedFeature !== round.targetFeature) {
              ctx.note('Hmm — ' + clueLabel(selectedFeature) + ' is mixed in both groups. Try another clue, or check your bins!');
            } else {
              ctx.note('Check the cards in each bin — every card in Group A should share the same clue value.');
            }
            renderClues(); renderTray(); renderBins(); updateTrainBtn();
          });
        }
        testEl.scrollIntoView({ block: 'nearest' });
      });

      renderClues(); renderTray(); renderBins(); updateTrainBtn();

      window.W5_QA = {
        round: function () { return round; },
        roundNo: function () { return ctx.roundNo; },
        solution: function () {
          return {
            feature: round.targetFeature,
            placements: trainCards.reduce(function (acc, c) { acc[c.id] = truth(c); return acc; }, {}),
            trainIds: trainCards.map(function (c) { return c.id; }),
            testIds: testCards.map(function (c) { return c.id; }),
            truth: testCards.reduce(function (acc, c) { acc[c.id] = truth(c); return acc; }, {})
          };
        }
      };
    }
  });
})();
