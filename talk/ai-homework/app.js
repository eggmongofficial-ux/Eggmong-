/* ============================================================
   EGGMONG · AI Homework — Step-by-Step Hint Buddy
   Preview · On-Device Step-Hint Guide (scripted, no external AI)
   Never just the answer: Think first -> Hints -> Solution -> Review
   ============================================================ */
(function () {
  'use strict';

  var BANDS = [
    { id: 'baby', name: 'BABY', range: '2–4' },
    { id: 'kids', name: 'KIDS', range: '4–6' },
    { id: 'junior', name: 'JUNIOR', range: '6–8' },
    { id: 'explorer', name: 'EXPLORER', range: '8–12' }
  ];

  var BAND_LABEL = {
    baby: 'BABY 2–4',
    kids: 'KIDS 4–6',
    junior: 'JUNIOR 6–8',
    explorer: 'EXPLORER 8–12'
  };

  var SOLVE_CHIPS = [
    { id: 'counted', label: 'I counted' },
    { id: 'counted-on', label: 'I counted on or back' },
    { id: 'helper', label: 'I used the helper' },
    { id: 'drew', label: 'I drew a picture' },
    { id: 'guessed', label: 'I guessed and checked' },
    { id: 'hint', label: 'I used a hint' }
  ];

  var PROBLEMS = [
    {
      id: 'apples',
      band: 'baby',
      subject: 'Math',
      kind: 'math',
      title: 'Apple Count',
      icon: 'hp-apple',
      problem: '1 apple is on the plate. 2 more apples roll in. How many apples are there now?',
      answerType: 'number',
      answer: 3,
      accept: ['three'],
      hints: [
        'Point to the 1 apple on the plate and say: "one."',
        'Count on for each new apple: "two," "three." How many apples did you say?'
      ],
      manipulative: {
        type: 'blocks',
        intro: 'Tap each apple to count it. Start with the apple on the plate, then count the new apples.',
        groups: [
          { count: 1, color: '#FF6B6B', round: true, label: 'On the plate' },
          { count: 2, color: '#FF6B6B', round: true, label: 'Rolling in' }
        ]
      },
      explain: '1 apple and 2 more apples make 3 apples. 1 + 2 = 3.',
      celebrate: 'You counted on to find 3 apples!'
    },
    {
      id: 'blocks',
      band: 'kids',
      subject: 'Math',
      kind: 'math',
      title: 'Counting Blocks',
      icon: 'hp-blocks',
      problem: 'There are 4 red blocks and 3 blue blocks. How many blocks are there in all?',
      answerType: 'number',
      answer: 7,
      accept: ['seven'],
      hints: [
        'Start with the group of 4 red blocks. Count them out loud: 1, 2, 3, 4.',
        'Now count on from 4 for each blue block: 5, 6, ... How many counts did you make in all?'
      ],
      manipulative: {
        type: 'blocks',
        intro: 'Tap each block to count it. Count the red group first, then count on with the blue group.',
        groups: [
          { count: 4, color: '#FF8A7A', label: 'Red blocks' },
          { count: 3, color: '#6BA8FF', label: 'Blue blocks' }
        ]
      },
      explain: 'You counted 4 red blocks and 3 more blue blocks. Counting on from 4: 5, 6, 7. So 4 + 3 = 7.',
      celebrate: '4 + 3 makes 7!'
    },
    {
      id: 'letters',
      band: 'kids',
      subject: 'Reading',
      kind: 'reading',
      title: 'Letter Sound Match',
      icon: 'hp-letters',
      problem: 'Which word begins with the /m/ sound? Tap each word to hear it.',
      answerType: 'choice',
      options: ['sun', 'moon', 'cat'],
      answerIndex: 1,
      answer: 'moon',
      hints: [
        'Say the /m/ sound slowly: mmm. Feel how your lips come together.',
        'Say each word slowly: sss-un, mmm-oon, ccc-at. Which one begins with the mmm sound?'
      ],
      manipulative: {
        type: 'letters',
        intro: 'Tap each word to hear it. Listen for the first sound.',
        words: ['sun', 'moon', 'cat']
      },
      explain: 'Moon begins with the /m/ sound: mmm-oon. Say it slowly and feel your lips close together.',
      celebrate: 'You found the /m/ sound!'
    },
    {
      id: 'numberline',
      band: 'junior',
      subject: 'Math',
      kind: 'math',
      title: 'Number Line Hop',
      icon: 'hp-numberline',
      problem: 'Start at 6 on the number line. Hop forward 5 times. Where do you land?',
      answerType: 'number',
      answer: 11,
      accept: ['eleven'],
      hints: [
        'Find 6 on the number line. That is your starting step.',
        'Make 5 hops to the right, one hop at a time. Count each hop out loud: 1, 2, ...'
      ],
      manipulative: {
        type: 'numberline',
        intro: 'Start at 6. Tap the hop button to hop forward one step at a time.',
        start: 6,
        hops: 5,
        dir: 1,
        max: 15,
        token: '🐸'
      },
      explain: 'You started at 6 and hopped forward 5: 7, 8, 9, 10, 11. You landed on 11. 6 + 5 = 11.',
      celebrate: '6 plus 5 lands on 11!'
    },
    {
      id: 'plant',
      band: 'junior',
      subject: 'Science',
      kind: 'science',
      title: 'Plant Needs',
      icon: 'hp-plant',
      problem: 'What do plants need to make their own food and grow? Tap the things a plant needs.',
      answerType: 'choice',
      options: ['Sunlight, water, and air', 'Only candy', 'Only darkness'],
      answerIndex: 0,
      answer: 'Sunlight, water, and air',
      hints: [
        'Think about what a plant takes in every day. What touches its leaves and roots?',
        'Leaves catch light from the sun. Roots drink water. Leaves also use air from around them. Which cards show these?'
      ],
      manipulative: {
        type: 'pick',
        intro: 'Tap the cards a plant needs, then tap again to undo. Find all three.',
        options: [
          { id: 'sun', emoji: '☀️', label: 'Sunlight', correct: true },
          { id: 'water', emoji: '💧', label: 'Water', correct: true },
          { id: 'air', emoji: '🌬️', label: 'Air', correct: true },
          { id: 'candy', emoji: '🍬', label: 'Candy', correct: false }
        ]
      },
      explain: 'Plants use sunlight, water, and air to make food and grow. This is called photosynthesis.',
      celebrate: 'You found what plants need!'
    },
    {
      id: 'fraction',
      band: 'explorer',
      subject: 'Math',
      kind: 'math',
      title: 'Fraction Compare',
      icon: 'hp-fraction',
      problem: 'Which fraction is larger: 1/2 or 1/3?',
      answerType: 'choice',
      options: ['1/2', '1/3', 'They are the same'],
      answerIndex: 0,
      answer: '1/2',
      hints: [
        'Picture a same-size whole bar. 1/2 means it is cut into 2 equal parts; 1/3 means 3 equal parts.',
        'When a whole is cut into more equal parts, is each part bigger or smaller? Compare the shaded bars in the helper.'
      ],
      manipulative: {
        type: 'fraction',
        intro: 'Tap a bar to shade one part. Shade both bars, then compare which shaded part is longer.',
        bars: [
          { num: 1, den: 2, label: '1/2' },
          { num: 1, den: 3, label: '1/3' }
        ]
      },
      explain: '1/2 is larger than 1/3. The same whole cut into 2 equal parts gives bigger pieces than when it is cut into 3 equal parts.',
      celebrate: '1/2 is larger than 1/3!'
    }
  ];

  var PHOTO_KINDS = [
    { id: 'math', emoji: '🔢', label: 'Math' },
    { id: 'reading', emoji: '📖', label: 'Reading' },
    { id: 'science', emoji: '🌱', label: 'Science' }
  ];

  var state = {
    band: 'kids',
    problem: null,
    fromPhoto: false,
    photoKind: null,
    photoURL: null,
    step: 1,
    guess: '',
    hint1: false,
    hint2: false,
    helperTaps: 0,
    helperNote: '',
    answer: '',
    answerIdx: null,
    chips: {},
    attempts: 0,
    solved: false,
    unverified: false,
    manip: null,
    inputOrder: []
  };

  function $(id) { return document.getElementById(id); }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function announce(msg) {
    var live = $('liveStatus');
    if (live) { live.textContent = ''; window.setTimeout(function () { live.textContent = msg; }, 30); }
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  /* ---------- Age bands ---------- */
  function renderAgeGrids() {
    var wraps = document.querySelectorAll('.age-grid[data-age-role="home"]');
    for (var w = 0; w < wraps.length; w++) {
      wraps[w].innerHTML = '';
      for (var i = 0; i < BANDS.length; i++) {
        (function (b) {
          var btn = el('button', 'age-pill');
          btn.type = 'button';
          btn.setAttribute('data-age', b.id);
          btn.setAttribute('aria-pressed', b.id === state.band ? 'true' : 'false');
          btn.appendChild(el('span', 'age-name', b.name));
          btn.appendChild(el('span', 'age-range', b.range));
          btn.addEventListener('click', function () { setBand(b.id); });
          wraps[w].appendChild(btn);
        })(BANDS[i]);
      }
    }
  }

  function setBand(id) {
    state.band = id;
    var pills = document.querySelectorAll('.age-grid .age-pill');
    for (var i = 0; i < pills.length; i++) {
      pills[i].setAttribute('aria-pressed', pills[i].getAttribute('data-age') === id ? 'true' : 'false');
    }
    updateProblemHighlights();
    announce('Age band set to ' + BAND_LABEL[id]);
  }

  function updateProblemHighlights() {
    var cards = document.querySelectorAll('.problem-card');
    for (var i = 0; i < cards.length; i++) {
      var on = cards[i].getAttribute('data-band') === state.band;
      cards[i].classList.toggle('is-band', on);
    }
  }

  /* ---------- Home: problem grid ---------- */
  function renderProblems() {
    var grid = $('problemGrid');
    grid.innerHTML = '';
    for (var i = 0; i < PROBLEMS.length; i++) {
      (function (p) {
        var card = el('button', 'problem-card');
        card.type = 'button';
        card.setAttribute('data-problem', p.id);
        card.setAttribute('data-band', p.band);
        card.setAttribute('data-subject', p.subject);

        var icon = document.createElement('span');
        icon.className = 'problem-icon';
        icon.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true"><use href="#' + p.icon + '"></use></svg>';
        card.appendChild(icon);

        var text = el('span', 'problem-card-text');
        text.appendChild(el('span', 'problem-card-name', p.title));
        text.appendChild(el('span', 'problem-card-meta', p.subject + ' · ' + BAND_LABEL[p.band]));
        card.appendChild(text);
        card.appendChild(el('span', 'problem-card-arrow', '›'));

        card.addEventListener('click', function () {
          openProblem(p, { fromPhoto: false });
        });
        grid.appendChild(card);
      })(PROBLEMS[i]);
    }
    updateProblemHighlights();
  }

  /* ---------- Home: own problem ---------- */
  function parseCustomProblem(raw) {
    var t = String(raw).replace(/[×✕✖]/g, 'x').replace(/[÷]/g, '/').replace(/[−–—]/g, '-').replace(/\s+/g, ' ').trim();
    var m = t.match(/(-?\d+)\s*([+\-x*/])\s*(\d+)/i);
    if (!m) return null;
    var a = parseInt(m[1], 10);
    var op = m[2].toLowerCase() === '*' ? 'x' : m[2].toLowerCase();
    var b = parseInt(m[3], 10);
    if (!isFinite(a) || !isFinite(b)) return null;
    var result;
    if (op === '+') {
      if (a < 0 || b < 0 || a > 15 || b > 15) return null;
      result = a + b;
    } else if (op === '-') {
      if (a < 0 || b < 0 || a > 20 || b < 0 || a < b) return null;
      result = a - b;
    } else if (op === 'x') {
      if (a < 1 || b < 1 || a > 10 || b > 10 || a * b > 60) return null;
      result = a * b;
    } else if (op === '/') {
      if (b < 1 || a > 60 || a % b !== 0) return null;
      result = a / b;
    } else {
      return null;
    }

    var sym = op === 'x' ? '×' : op === '/' ? '÷' : op;
    var obj = {
      id: 'custom-arithmetic',
      band: state.band,
      subject: 'Math',
      kind: 'math',
      title: 'My Number Sentence',
      icon: 'hp-numberline',
      problem: String(raw).trim(),
      answerType: 'number',
      answer: result,
      accept: [String(result)],
      isCustom: true
    };

    if (op === '+') {
      obj.celebrate = 'You solved your own number sentence!';
      obj.hints = [
        'Read it slowly: ' + a + ' plus ' + b + '. Plus means putting groups together.',
        'Start with ' + a + ' and count on ' + b + ' more, one at a time. Tap each block in the helper to count them.'
      ];
      obj.manipulative = {
        type: 'blocks',
        intro: 'Tap each block to count it. Start with the group of ' + a + ', then count on with the group of ' + b + '.',
        groups: [
          { count: a, color: '#6BA8FF', label: 'Group of ' + a },
          { count: b, color: '#FF8A7A', label: 'Group of ' + b }
        ]
      };
      obj.explain = a + ' + ' + b + ' = ' + result + '. Counting on from ' + a + ' by ' + b + ' gives ' + result + '.';
    } else if (op === '-') {
      obj.celebrate = 'You solved your own number sentence!';
      obj.hints = [
        'Read it slowly: ' + a + ' minus ' + b + '. Minus means taking away.',
        'Start at ' + a + ' on the number line and hop back ' + b + ' times. Tap the hop button to move one step at a time.'
      ];
      obj.manipulative = {
        type: 'numberline',
        intro: 'Start at ' + a + '. Tap the hop button to hop back one step at a time.',
        start: a, hops: b, dir: -1, max: a, token: '🐸'
      };
      obj.explain = a + ' − ' + b + ' = ' + result + '. Starting at ' + a + ' and taking away ' + b + ' leaves ' + result + '.';
    } else if (op === 'x') {
      obj.celebrate = 'You solved your own number sentence!';
      obj.hints = [
        'Read it slowly: ' + a + ' times ' + b + '. Times means ' + a + ' equal groups of ' + b + '.',
        'Look at the ' + a + ' groups in the helper. Count how many are in each group, then count the groups one by one.'
      ];
      var groups = [];
      for (var g = 0; g < a; g++) {
        groups.push({ count: b, color: '#FFD43B', label: 'Group ' + (g + 1) });
      }
      obj.manipulative = {
        type: 'blocks',
        intro: 'Tap each block to count all ' + a + ' groups of ' + b + '.',
        groups: groups
      };
      obj.explain = a + ' × ' + b + ' = ' + result + '. ' + a + ' equal groups of ' + b + ' make ' + result + '.';
    } else {
      obj.celebrate = 'You solved your own number sentence!';
      obj.hints = [
        'Read it slowly: ' + a + ' divided by ' + b + '. Divided by means sharing into ' + b + ' equal groups.',
        'Look at the ' + b + ' equal groups in the helper. Count how many blocks are in one group.'
      ];
      var dgroups = [];
      for (var d = 0; d < b; d++) {
        dgroups.push({ count: result, color: '#69DB7C', label: 'Group ' + (d + 1) });
      }
      obj.manipulative = {
        type: 'blocks',
        intro: 'Tap each block to count all ' + b + ' equal groups.',
        groups: dgroups
      };
      obj.explain = a + ' ÷ ' + b + ' = ' + result + '. Sharing ' + a + ' into ' + b + ' equal groups puts ' + result + ' in each group.';
    }
    obj.displayExpr = a + ' ' + sym + ' ' + b;
    return obj;
  }

  function buildGenericProblem(raw) {
    return {
      id: 'custom-generic',
      band: state.band,
      subject: 'My Question',
      kind: 'thinking',
      title: 'My Own Problem',
      icon: 'hp-pencil',
      problem: String(raw).trim(),
      answerType: 'text',
      answer: null,
      isCustom: true,
      unverified: true,
      hints: [
        'Read the problem out loud slowly. What is it asking you to find?',
        'Point to the important numbers and words. What do you already know? What is the question?'
      ],
      manipulative: {
        type: 'checklist',
        intro: 'Tap each thinking step you tried. Each tap counts as a thinking habit!',
        items: [
          'I read the problem again',
          'I found the question it asks',
          'I found the clue words or numbers',
          'I drew or pictured the problem'
        ]
      },
      explain: null,
      celebrate: ''
    };
  }

  function startOwnProblem() {
    var input = $('ownProblem');
    var raw = input.value.replace(/\s+/g, ' ').trim();
    if (!raw) {
      input.classList.add('needs-input');
      input.focus();
      announce('Please type a short problem first.');
      return;
    }
    input.classList.remove('needs-input');
    var parsed = parseCustomProblem(raw);
    openProblem(parsed || buildGenericProblem(raw), { fromPhoto: false });
  }

  /* ---------- Home: photo preview (100% on-device) ---------- */
  function renderPhotoKinds() {
    var grid = $('kindGrid');
    grid.innerHTML = '';
    for (var i = 0; i < PHOTO_KINDS.length; i++) {
      (function (k) {
        var btn = el('button', 'kind-btn');
        btn.type = 'button';
        btn.setAttribute('data-kind', k.id);
        btn.appendChild(el('span', 'kind-emoji', k.emoji));
        btn.appendChild(el('span', 'kind-label', k.label));
        btn.addEventListener('click', function () {
          state.photoKind = k.id;
          var p = pickProblemForKind(k.id, state.band);
          openProblem(p, { fromPhoto: true });
        });
        grid.appendChild(btn);
      })(PHOTO_KINDS[i]);
    }
  }

  function pickProblemForKind(kind, band) {
    if (kind === 'reading') return PROBLEMS[2];
    if (kind === 'science') return PROBLEMS[4];
    var map = { baby: 'apples', kids: 'blocks', junior: 'numberline', explorer: 'fraction' };
    var id = map[band] || 'blocks';
    for (var i = 0; i < PROBLEMS.length; i++) {
      if (PROBLEMS[i].id === id) return PROBLEMS[i];
    }
    return PROBLEMS[1];
  }

  function clearPhoto() {
    if (state.photoURL) {
      try { URL.revokeObjectURL(state.photoURL); } catch (e) { /* noop */ }
      state.photoURL = null;
    }
    state.photoKind = null;
    var img = $('photoImg');
    if (img) img.removeAttribute('src');
    var wrap = $('photoPreviewWrap');
    if (wrap) wrap.hidden = true;
    var inp = $('photoInput');
    if (inp) inp.value = '';
    var btn = $('photoBtn');
    if (btn) btn.textContent = '📷 Add a homework photo (stays on this device)';
  }

  function handlePhotoFile(file) {
    if (!file) return;
    if (!/^image\//.test(file.type || '')) {
      announce('Please choose a photo file.');
      return;
    }
    if (state.photoURL) {
      try { URL.revokeObjectURL(state.photoURL); } catch (e) { /* noop */ }
    }
    state.photoURL = URL.createObjectURL(file);
    state.photoKind = null;
    $('photoImg').src = state.photoURL;
    $('photoPreviewWrap').hidden = false;
    $('photoBtn').textContent = '📷 Choose a different photo (stays on this device)';
    announce('Photo preview is on this device only. Nothing is uploaded.');
  }

  /* ---------- Journey ---------- */
  function openProblem(problem, opts) {
    state.problem = problem;
    state.fromPhoto = !!(opts && opts.fromPhoto);
    state.step = 1;
    state.guess = '';
    state.hint1 = false;
    state.hint2 = false;
    state.helperTaps = 0;
    state.helperNote = '';
    state.answer = '';
    state.answerIdx = null;
    state.chips = {};
    state.attempts = 0;
    state.solved = false;
    state.unverified = false;
    state.manip = null;

    $('journeyArt').innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true"><use href="#' + problem.icon + '"></use></svg>';
    $('journeyChip').textContent = state.fromPhoto ? ('Your photo · ' + (state.photoKind || 'homework')) : (problem.isCustom ? 'My own problem' : 'Sample problem');
    $('journeyTitle').textContent = problem.title;
    $('journeySub').textContent = problem.subject + ' · ' + BAND_LABEL[problem.band];
    $('journeyPhotoNote').hidden = !state.fromPhoto;
    $('problemText').textContent = problem.problem;

    // Step 1 reset
    $('guessInput').value = '';
    $('guessReplyWrap').hidden = true;
    $('guessReply').textContent = '';
    $('toHintsBtn').hidden = true;

    // Step 2 reset
    $('hint1Card').className = 'hint-card is-locked';
    $('hint1Lock').textContent = '🔒 Locked';
    $('hint1Text').textContent = '';
    $('hint1Text').hidden = true;
    $('hint1Btn').hidden = false;
    $('hint1Btn').disabled = false;
    $('hint2Card').hidden = true;
    $('hint2Card').className = 'hint-card is-locked';
    $('hint2Lock').textContent = '🔒 Locked';
    $('hint2Text').textContent = '';
    $('hint2Text').hidden = true;
    $('hint2Btn').hidden = false;
    $('helperPanel').hidden = true;
    $('helperStage').innerHTML = '';
    $('helperStatus').textContent = '';
    $('toSolutionBtn').hidden = true;

    // Step 3 reset
    $('solutionReminder').textContent = 'Your question: ' + problem.problem;
    $('answerInput').value = '';
    $('answerChoices').innerHTML = '';
    $('answerChoices').hidden = true;
    var answerLabel = $('answerLabel');
    var answerInput = $('answerInput');
    var isChoice = problem.answerType === 'choice';
    answerLabel.hidden = isChoice;
    answerInput.hidden = isChoice;
    if (isChoice) {
      buildAnswerChoices(problem);
    } else {
      answerInput.setAttribute('inputmode', problem.answerType === 'number' ? 'numeric' : 'text');
      answerInput.placeholder = problem.answerType === 'number' ? 'Type your number...' : 'Type your answer...';
    }
    var chipsWrap = $('solveChips');
    chipsWrap.innerHTML = '';
    for (var c = 0; c < SOLVE_CHIPS.length; c++) {
      (function (chip) {
        var b = el('button', 'solve-chip', chip.label);
        b.type = 'button';
        b.setAttribute('data-chip', chip.id);
        b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', function () {
          var on = b.getAttribute('aria-pressed') === 'true';
          b.setAttribute('aria-pressed', on ? 'false' : 'true');
          if (on) delete state.chips[chip.id]; else state.chips[chip.id] = chip.label;
          updateCheckBtn();
        });
        chipsWrap.appendChild(b);
      })(SOLVE_CHIPS[c]);
    }
    $('answerFeedbackWrap').hidden = true;
    $('answerFeedbackWrap').className = 'reply-card';
    $('answerFeedback').textContent = '';
    $('answerExplain').textContent = '';
    $('answerExplain').hidden = true;
    $('reopenHelperBtn').hidden = true;
    $('toReviewBtn').hidden = true;
    $('checkAnswerBtn').disabled = true;
    $('backToHintsBtn').hidden = false;
    $('problemVoiceNote').textContent = 'Reads the problem aloud with your device voice.';
    $('hearProblemBtn').setAttribute('aria-pressed', 'false');

    // Step 4 reset
    $('reviewCard').innerHTML = '';

    $('homeView').hidden = true;
    $('journeyView').hidden = false;
    setStep(1, false);
    window.scrollTo(0, 0);
    announce('Problem opened: ' + problem.title + '. Step 1: What do you think?');
  }

  function closeJourney() {
    stopSpeech();
    $('journeyView').hidden = true;
    $('homeView').hidden = false;
    window.scrollTo(0, 0);
    announce('Back to problems.');
  }

  function updateStepper(current) {
    var labels = ['Think', 'Hints', 'Solution', 'Review'];
    var ol = $('stepper');
    ol.innerHTML = '';
    for (var i = 0; i < 4; i++) {
      var li = el('li', 'stepper-item');
      if (i + 1 === current) li.classList.add('is-current');
      if (i + 1 < current) li.classList.add('is-done');
      var btn = el('button', 'stepper-btn');
      btn.type = 'button';
      btn.disabled = true;
      var num = el('span', 'stepper-num', i + 1 < current ? '✓' : String(i + 1));
      btn.appendChild(num);
      btn.appendChild(el('span', 'stepper-label', labels[i]));
      li.appendChild(btn);
      ol.appendChild(li);
    }
  }

  function setStep(step, scroll) {
    state.step = step;
    $('stepThink').hidden = step !== 1;
    $('stepHints').hidden = step !== 2;
    $('stepSolution').hidden = step !== 3;
    $('stepReview').hidden = step !== 4;
    updateStepper(step);
    if (scroll !== false) {
      var target = step === 1 ? $('stepThink') : step === 2 ? $('stepHints') : step === 3 ? $('stepSolution') : $('stepReview');
      if (target && target.scrollIntoView) target.scrollIntoView({ block: 'start' });
    }
    var names = ['', 'What do you think', 'Step-by-step hints', 'Your solution and explain', 'Parent review preview'];
    announce('Step ' + step + ' of 4: ' + names[step]);
  }

  /* ---------- Step 1 ---------- */
  function shareGuess(value, unsure) {
    var v = String(value || '').replace(/\s+/g, ' ').trim();
    if (!v && !unsure) {
      $('guessInput').classList.add('needs-input');
      $('guessInput').focus();
      announce('Type your first idea, or tap I am not sure yet.');
      return;
    }
    state.guess = unsure ? 'Not sure yet' : v;
    var reply = $('guessReply');
    if (unsure) {
      reply.textContent = 'That is okay! Thinking first is the best start. Let us try one hint together.';
    } else {
      reply.textContent = 'Great thinking! Keep your idea "' + v + '" in mind. Let us check it together with hints — one step at a time.';
    }
    $('guessReplyWrap').hidden = false;
    $('toHintsBtn').hidden = false;
    announce('First idea saved. Next: step-by-step hints.');
  }

  /* ---------- Step 2: hints ---------- */
  function unlockHint1() {
    var p = state.problem;
    state.hint1 = true;
    $('hint1Text').textContent = p.hints[0];
    $('hint1Text').hidden = false;
    $('hint1Btn').hidden = true;
    $('hint1Lock').textContent = '✓ Unlocked';
    $('hint1Card').className = 'hint-card is-open';
    $('hint2Card').hidden = false;
    announce('Hint 1 unlocked.');
    if ($('hint2Btn').focus) $('hint2Btn').focus();
  }

  function unlockHint2() {
    var p = state.problem;
    state.hint2 = true;
    $('hint2Text').textContent = p.hints[1];
    $('hint2Text').hidden = false;
    $('hint2Btn').hidden = true;
    $('hint2Lock').textContent = '✓ Unlocked';
    $('hint2Card').className = 'hint-card is-open';
    buildHelper();
    $('helperPanel').hidden = false;
    $('toSolutionBtn').hidden = false;
    announce('Hint 2 unlocked. Hands-on helper is ready.');
  }

  function bumpHelper(note) {
    state.helperTaps++;
    if (note) state.helperNote = note;
  }

  function buildHelper() {
    var m = state.problem.manipulative;
    var stage = $('helperStage');
    stage.innerHTML = '';
    $('helperStatus').textContent = '';
    $('helperIntro').textContent = m.intro || '';
    var titles = {
      blocks: '🧱 Tap-to-count blocks',
      numberline: '🐸 Number line hops',
      fraction: '🍫 Fraction bars',
      letters: '🔊 Letter sound tiles',
      pick: '☀️ Pick the plant needs',
      checklist: '✅ Thinking checklist'
    };
    $('helperTitle').textContent = titles[m.type] || '🧩 Try it with your hands';
    state.manip = { type: m.type, data: m, counted: {}, heard: {}, picked: {}, shaded: {}, checked: {}, hopsDone: 0 };

    if (m.type === 'blocks') buildBlocksHelper(m);
    else if (m.type === 'numberline') buildNumberLineHelper(m);
    else if (m.type === 'fraction') buildFractionHelper(m);
    else if (m.type === 'letters') buildLettersHelper(m);
    else if (m.type === 'pick') buildPickHelper(m);
    else if (m.type === 'checklist') buildChecklistHelper(m);
  }

  function buildBlocksHelper(m) {
    var stage = $('helperStage');
    stage.innerHTML = '';
    var wrap = el('div', 'block-groups');
    var total = 0;
    for (var g = 0; g < m.groups.length; g++) {
      var grp = m.groups[g];
      total += grp.count;
      var groupEl = el('div', 'block-group');
      groupEl.appendChild(el('div', 'block-group-label', grp.label + ' (' + grp.count + ')'));
      var row = el('div', 'block-row');
      for (var i = 0; i < grp.count; i++) {
        (function (gi, bi) {
          var key = gi + '-' + bi;
          var btn = el('button', 'block-btn');
          btn.type = 'button';
          btn.setAttribute('aria-pressed', 'false');
          btn.setAttribute('aria-label', m.groups[gi].label + ' block ' + (bi + 1));
          var visual = el('span', 'block-visual' + (m.groups[gi].round ? ' is-round' : ''));
          visual.style.background = m.groups[gi].color;
          btn.appendChild(visual);
          btn.addEventListener('click', function () {
            var was = state.manip.counted[key] === true;
            if (was) { delete state.manip.counted[key]; btn.classList.remove('is-counted'); btn.setAttribute('aria-pressed', 'false'); }
            else { state.manip.counted[key] = true; btn.classList.add('is-counted'); btn.setAttribute('aria-pressed', 'true'); }
            var n = Object.keys(state.manip.counted).length;
            bumpHelper('Counted ' + n + ' of ' + total + ' blocks');
            var status = $('helperStatus');
            if (n === 0) status.textContent = 'Tap a block to start counting.';
            else if (n < total) status.textContent = 'You counted ' + n + ' of ' + total + ' blocks.';
            else status.textContent = 'You counted all ' + total + ' blocks! That is the total number of blocks.';
          });
          row.appendChild(btn);
        })(g, i);
      }
      groupEl.appendChild(row);
      wrap.appendChild(groupEl);
    }
    stage.appendChild(wrap);
    stage.appendChild(el('p', 'block-count-note', 'Tap a block to count it. Tap again to undo.'));
  }

  function buildNumberLineHelper(m) {
    var stage = $('helperStage');
    stage.innerHTML = '';
    var wrap = el('div', 'nl-wrap');
    var track = el('div', 'nl-track');
    var line = el('div', 'nl-line');
    track.appendChild(line);
    var marks = el('div', 'nl-marks');
    for (var i = 0; i <= m.max; i++) {
      var mark = el('div', 'nl-mark');
      mark.style.left = (m.max === 0 ? 50 : (i / m.max) * 100) + '%';
      mark.appendChild(el('span', 'nl-tick'));
      mark.appendChild(el('span', 'nl-label', String(i)));
      marks.appendChild(mark);
    }
    track.appendChild(marks);
    var token = el('div', 'nl-token', m.token || '🐸');
    token.style.left = (m.max === 0 ? 50 : (m.start / m.max) * 100) + '%';
    track.appendChild(token);
    wrap.appendChild(track);
    var info = el('div', 'nl-info');
    var readout = el('span', 'nl-readout', 'Start at ' + m.start);
    readout.id = 'nlReadout';
    info.appendChild(readout);
    wrap.appendChild(info);
    var hopRow = el('div', 'nl-hop-row');
    var hopBtn = el('button', 'btn btn-amber big');
    hopBtn.type = 'button';
    hopBtn.id = 'nlHopBtn';
    hopBtn.textContent = m.dir > 0 ? ('Hop forward +1 →') : ('← Hop back −1');
    hopBtn.addEventListener('click', function () {
      var mp = state.manip;
      if (mp.hopsDone >= m.hops) return;
      mp.hopsDone++;
      var pos = m.start + m.dir * mp.hopsDone;
      token.style.left = (m.max === 0 ? 50 : (pos / m.max) * 100) + '%';
      readout.textContent = 'Hop ' + mp.hopsDone + ': landed on ' + pos;
      bumpHelper('Hopped ' + mp.hopsDone + ' of ' + m.hops + ' times, landed on ' + pos);
      var status = $('helperStatus');
      if (mp.hopsDone < m.hops) {
        status.textContent = 'You hopped ' + mp.hopsDone + ' of ' + m.hops + ' hops. Keep going!';
      } else {
        status.textContent = 'You made ' + m.hops + ' hops and landed on ' + pos + '!';
        hopBtn.disabled = true;
      }
    });
    hopRow.appendChild(hopBtn);
    wrap.appendChild(hopRow);
    stage.appendChild(wrap);
  }

  function buildFractionHelper(m) {
    var stage = $('helperStage');
    stage.innerHTML = '';
    var wrap = el('div', 'frac-bars');
    for (var b = 0; b < m.bars.length; b++) {
      (function (bar, bi) {
        var barEl = el('div', 'frac-bar');
        barEl.setAttribute('data-bar', String(bi));
        var head = el('div', 'frac-bar-head');
        head.appendChild(el('span', 'frac-label', bar.label));
        head.appendChild(el('span', 'frac-hint', 'Tap to shade 1 part'));
        barEl.appendChild(head);
        var row = el('div', 'frac-row');
        for (var s = 0; s < bar.den; s++) {
          (function (si) {
            var seg = el('button', 'frac-seg');
            seg.type = 'button';
            seg.setAttribute('aria-label', bar.label + ' part ' + (si + 1) + ' of ' + bar.den);
            seg.addEventListener('click', function () {
              if (state.manip.shaded[bi]) return;
              state.manip.shaded[bi] = true;
              barEl.classList.add('is-shaded');
              var segs = barEl.querySelectorAll('.frac-seg');
              for (var k = 0; k < segs.length; k++) segs[k].classList.remove('is-shaded');
              seg.classList.add('is-shaded');
              var n = Object.keys(state.manip.shaded).length;
              bumpHelper('Shaded ' + bar.label + ' on the fraction bar');
              var status = $('helperStatus');
              if (n < m.bars.length) {
                status.textContent = 'You shaded ' + bar.label + '. Now tap the other bar.';
              } else {
                status.textContent = 'Now compare: which shaded part is longer?';
              }
            });
            row.appendChild(seg);
          })(s);
        }
        barEl.appendChild(row);
        barEl.appendChild(el('p', 'frac-note', 'One part out of ' + bar.den + ' equal parts'));
        wrap.appendChild(barEl);
      })(m.bars[b], b);
    }
    stage.appendChild(wrap);
  }

  function buildLettersHelper(m) {
    var stage = $('helperStage');
    stage.innerHTML = '';
    var grid = el('div', 'letter-grid');
    for (var i = 0; i < m.words.length; i++) {
      (function (word) {
        var btn = el('button', 'letter-tile');
        btn.type = 'button';
        btn.setAttribute('data-word', word);
        btn.appendChild(el('span', 'letter-word', word));
        btn.appendChild(el('span', 'letter-hint', '🔊 Tap to hear'));
        btn.addEventListener('click', function () {
          if (state.manip.heard[word]) return;
          state.manip.heard[word] = true;
          btn.classList.add('is-heard');
          bumpHelper('Listened to the word tiles');
          var status = $('helperStatus');
          status.textContent = 'You heard "' + word + '". Which first sound do you hear?';
          speakWord(word, 'You heard "' + word + '". Which first sound do you hear?');
        });
        grid.appendChild(btn);
      })(m.words[i]);
    }
    stage.appendChild(grid);
    stage.appendChild(el('p', 'letter-note', 'Tap a word to hear it aloud. Listen to the very first sound.'));
  }

  function buildPickHelper(m) {
    var stage = $('helperStage');
    stage.innerHTML = '';
    var grid = el('div', 'pick-grid');
    for (var i = 0; i < m.options.length; i++) {
      (function (opt) {
        var btn = el('button', 'pick-btn');
        btn.type = 'button';
        btn.setAttribute('data-pick', opt.id);
        btn.setAttribute('aria-pressed', 'false');
        btn.appendChild(el('span', 'pick-emoji', opt.emoji));
        btn.appendChild(el('span', 'pick-label', opt.label));
        btn.addEventListener('click', function () {
          var status = $('helperStatus');
          if (!opt.correct) {
            status.textContent = 'Hmm, plants do not need ' + opt.label.toLowerCase() + '. Try another card!';
            announce('Try another card.');
            return;
          }
          var on = state.manip.picked[opt.id] === true;
          if (on) {
            delete state.manip.picked[opt.id];
            btn.classList.remove('is-picked');
            btn.setAttribute('aria-pressed', 'false');
          } else {
            state.manip.picked[opt.id] = true;
            btn.classList.add('is-picked');
            btn.setAttribute('aria-pressed', 'true');
          }
          var n = Object.keys(state.manip.picked).length;
          bumpHelper('Picked ' + n + ' of 3 plant needs');
          if (n === 0) status.textContent = 'Tap the cards a plant needs.';
          else if (n < 3) status.textContent = 'Good! You picked ' + n + ' of 3 plant needs. Find them all.';
          else status.textContent = 'You found all three: sunlight, water, and air! Plants use them to make food and grow.';
        });
        grid.appendChild(btn);
      })(m.options[i]);
    }
    stage.appendChild(grid);
  }

  function buildChecklistHelper(m) {
    var stage = $('helperStage');
    stage.innerHTML = '';
    var grid = el('div', 'check-grid');
    for (var i = 0; i < m.items.length; i++) {
      (function (item, idx) {
        var btn = el('button', 'check-tile');
        btn.type = 'button';
        btn.setAttribute('data-step', String(idx));
        btn.setAttribute('aria-pressed', 'false');
        btn.appendChild(el('span', 'check-box', '✓'));
        btn.appendChild(el('span', 'check-text', item));
        btn.addEventListener('click', function () {
          var on = state.manip.checked[idx] === true;
          if (on) { delete state.manip.checked[idx]; btn.setAttribute('aria-pressed', 'false'); }
          else { state.manip.checked[idx] = true; btn.setAttribute('aria-pressed', 'true'); }
          var n = Object.keys(state.manip.checked).length;
          bumpHelper('Checked ' + n + ' thinking steps');
          var status = $('helperStatus');
          if (n < m.items.length) status.textContent = n + ' of ' + m.items.length + ' thinking steps checked.';
          else status.textContent = 'You checked every thinking step. Now try your own solution!';
        });
        grid.appendChild(btn);
      })(m.items[i], i);
    }
    stage.appendChild(grid);
  }

  /* ---------- Step 3: solution ---------- */
  function buildAnswerChoices(problem) {
    var wrap = $('answerChoices');
    wrap.innerHTML = '';
    var order = shuffle(problem.options.map(function (_, i) { return i; }));
    state.inputOrder = order;
    for (var k = 0; k < order.length; k++) {
      (function (origIdx) {
        var btn = el('button', 'choice-btn');
        btn.type = 'button';
        btn.setAttribute('data-idx', String(origIdx));
        var letter = el('span', 'choice-letter', String.fromCharCode(65 + k));
        btn.appendChild(letter);
        var text = el('span', 'choice-text', problem.options[origIdx]);
        btn.appendChild(text);
        btn.addEventListener('click', function () {
          if (state.solved || state.unverified) return;
          var all = wrap.querySelectorAll('.choice-btn');
          for (var j = 0; j < all.length; j++) all[j].classList.remove('is-picked', 'is-wrong');
          btn.classList.add('is-picked');
          state.answerIdx = origIdx;
          state.answer = problem.options[origIdx];
          hideAnswerFeedback();
          updateCheckBtn();
        });
        wrap.appendChild(btn);
      })(order[k]);
    }
    wrap.hidden = false;
  }

  function hideAnswerFeedback() {
    if (state.solved || state.unverified) return;
    $('answerFeedbackWrap').hidden = true;
    $('reopenHelperBtn').hidden = true;
    $('toReviewBtn').hidden = true;
  }

  function updateCheckBtn() {
    var p = state.problem;
    if (!p) return;
    var hasAnswer;
    if (p.answerType === 'choice') {
      hasAnswer = state.answerIdx !== null;
    } else {
      hasAnswer = String(state.answer || '').trim().length > 0;
    }
    var hasChip = Object.keys(state.chips).length > 0;
    $('checkAnswerBtn').disabled = !(hasAnswer && hasChip) || state.solved || state.unverified;
  }

  function normalizeText(s) {
    return String(s || '').toLowerCase().replace(/[.!?,]/g, '').replace(/\s+/g, ' ').trim();
  }

  function evaluateAnswer() {
    var p = state.problem;
    if (!p || state.solved || state.unverified) return;
    state.attempts++;

    if (p.answerType === 'text') {
      state.unverified = true;
      showAnswerResult('unverified');
      updateCheckBtn();
      return;
    }

    var correct = false;
    if (p.answerType === 'number') {
      var norm = normalizeText(state.answer);
      var accepted = (p.accept || []).map(normalizeText);
      if (accepted.indexOf(norm) !== -1) {
        correct = true;
      } else {
        var numMatch = String(state.answer).replace(',', '.').match(/-?\d+(\.\d+)?/);
        if (numMatch) {
          var val = parseFloat(numMatch[0]);
          if (isFinite(val) && Math.abs(val - p.answer) < 0.000001) correct = true;
        }
      }
    } else if (p.answerType === 'choice') {
      correct = state.answerIdx === p.answerIndex;
    }

    if (correct) {
      state.solved = true;
      showAnswerResult('correct');
    } else {
      showAnswerResult('wrong');
    }
    updateCheckBtn();
  }

  function showAnswerResult(kind) {
    var p = state.problem;
    var wrap = $('answerFeedbackWrap');
    var fb = $('answerFeedback');
    var explain = $('answerExplain');
    var reopen = $('reopenHelperBtn');
    var next = $('toReviewBtn');
    wrap.hidden = false;
    wrap.className = 'reply-card';

    if (kind === 'correct') {
      wrap.classList.add('is-good');
      fb.textContent = 'Yes! You solved it. ' + (p.celebrate || 'Great thinking!');
      explain.textContent = p.explain || '';
      explain.hidden = !p.explain;
      reopen.hidden = true;
      next.hidden = false;
      announce('Correct! You solved it.');
      if (next.scrollIntoView) next.scrollIntoView({ block: 'nearest' });
    } else if (kind === 'unverified') {
      wrap.classList.add('is-good');
      fb.textContent = 'Thank you for sharing your thinking! This kind of problem is checked together with a grown-up or teacher. Your idea is in the review preview.';
      explain.textContent = '';
      explain.hidden = true;
      reopen.hidden = true;
      next.hidden = false;
      announce('Your idea is saved for the review preview.');
    } else {
      wrap.classList.add('is-retry');
      if (state.attempts <= 1) {
        fb.textContent = 'Not quite yet — good thinking! Open the hands-on helper, look again, then change your answer and try again.';
      } else {
        fb.textContent = 'Almost there! Take one more look at the helper and change your answer. You can do it!';
      }
      explain.textContent = '';
      explain.hidden = true;
      reopen.hidden = false;
      next.hidden = true;
      announce('Not quite yet. Try again with the helper.');
      if (reopen.scrollIntoView) reopen.scrollIntoView({ block: 'nearest' });
    }
  }

  /* ---------- Step 4: parent review preview ---------- */
  function reviewRow(label, valueNode) {
    var row = el('div', 'review-row');
    row.appendChild(el('span', 'review-label', label));
    var val = el('div', 'review-value');
    if (typeof valueNode === 'string') val.textContent = valueNode;
    else val.appendChild(valueNode);
    row.appendChild(val);
    return row;
  }

  function buildReview() {
    var p = state.problem;
    var card = $('reviewCard');
    card.innerHTML = '';

    card.appendChild(reviewRow('Problem', p.problem));
    card.appendChild(reviewRow('Age band', BAND_LABEL[p.band] + (p.subject ? ' · ' + p.subject : '')));
    card.appendChild(reviewRow('First idea', state.guess || 'Not sure yet'));

    var hintsUsed = [];
    if (state.hint1) hintsUsed.push('Hint 1');
    if (state.hint2) hintsUsed.push('Hint 2');
    if (state.helperTaps > 0) {
      hintsUsed.push('Hands-on helper' + (state.helperNote ? ' (' + state.helperNote + ')' : ''));
    }
    card.appendChild(reviewRow('Hints used', hintsUsed.length ? hintsUsed.join(' · ') : 'None yet'));

    var answerText = state.answer === '' || state.answer === null || state.answer === undefined ? '(no answer yet)' : String(state.answer);
    card.appendChild(reviewRow('Child\'s answer', answerText));

    var chipWrap = document.createElement('div');
    var chipKeys = Object.keys(state.chips);
    if (chipKeys.length === 0) {
      chipWrap.textContent = '(none picked)';
    } else {
      for (var i = 0; i < chipKeys.length; i++) {
        chipWrap.appendChild(el('span', 'review-chip', state.chips[chipKeys[i]]));
      }
    }
    card.appendChild(reviewRow('How I solved it', chipWrap));

    var checkText = state.solved ? 'Solved and explained' : (state.unverified ? 'Waiting for a grown-up to check together' : 'Not solved yet');
    card.appendChild(reviewRow('Check', checkText));

    if (state.fromPhoto) {
      card.appendChild(reviewRow('Photo', 'Kept on this phone only (not uploaded or stored)'));
    }
    card.appendChild(reviewRow('Sharing', 'Not sent · Preview only · Not stored'));
  }

  /* ---------- Speech (device voice only) ---------- */
  var voiceFallback = 'Your device voice is not available — read it together aloud!';

  function stopSpeech() {
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* noop */ }
  }

  function speakText(text, btn, noteEl, fallbackText) {
    var fallback = fallbackText || voiceFallback;
    var synth = window.speechSynthesis;
    if (!synth || typeof window.SpeechSynthesisUtterance !== 'function') {
      if (noteEl) noteEl.textContent = fallback;
      return false;
    }
    try {
      synth.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = 0.95;
      u.pitch = 1.05;
      if (btn) btn.setAttribute('aria-pressed', 'true');
      u.onend = function () { if (btn) btn.setAttribute('aria-pressed', 'false'); };
      u.onerror = function () {
        if (btn) btn.setAttribute('aria-pressed', 'false');
        if (noteEl) noteEl.textContent = fallback;
      };
      synth.speak(u);
      return true;
    } catch (e) {
      if (btn) btn.setAttribute('aria-pressed', 'false');
      if (noteEl) noteEl.textContent = fallback;
      return false;
    }
  }

  function speakWord(word, statusText) {
    var synth = window.speechSynthesis;
    try {
      if (synth && typeof window.SpeechSynthesisUtterance === 'function') {
        synth.cancel();
        var u = new SpeechSynthesisUtterance(word + '.');
        u.lang = 'en-US';
        u.rate = 0.75;
        u.pitch = 1.05;
        synth.speak(u);
      }
    } catch (e) { /* noop */ }
    if (statusText) $('helperStatus').textContent = statusText;
  }

  /* ---------- Events ---------- */
  function bindEvents() {
    $('guessBtn').addEventListener('click', function () { shareGuess($('guessInput').value, false); });
    $('notSureBtn').addEventListener('click', function () { shareGuess('', true); });
    $('guessInput').addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); shareGuess($('guessInput').value, false); }
    });
    $('toHintsBtn').addEventListener('click', function () { setStep(2); });
    $('hint1Btn').addEventListener('click', unlockHint1);
    $('hint2Btn').addEventListener('click', unlockHint2);
    $('toSolutionBtn').addEventListener('click', function () { setStep(3); });
    $('backToHintsBtn').addEventListener('click', function () { setStep(2); });
    $('reopenHelperBtn').addEventListener('click', function () { setStep(2); });
    $('toReviewBtn').addEventListener('click', function () { buildReview(); setStep(4); });
    $('anotherBtn').addEventListener('click', closeJourney);
    $('backHomeBtn').addEventListener('click', closeJourney);
    $('backHomeBtn2').addEventListener('click', closeJourney);

    $('answerInput').addEventListener('input', function () {
      state.answer = $('answerInput').value;
      hideAnswerFeedback();
      updateCheckBtn();
    });
    $('checkAnswerBtn').addEventListener('click', evaluateAnswer);

    $('hearProblemBtn').addEventListener('click', function () {
      if (!state.problem) return;
      speakText(state.problem.problem, $('hearProblemBtn'), $('problemVoiceNote'));
    });

    $('ownProblemBtn').addEventListener('click', startOwnProblem);
    $('ownProblem').addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); startOwnProblem(); }
    });

    $('photoBtn').addEventListener('click', function () { $('photoInput').click(); });
    $('photoInput').addEventListener('change', function () {
      var f = $('photoInput').files && $('photoInput').files[0];
      handlePhotoFile(f);
    });
    $('clearPhotoBtn').addEventListener('click', clearPhoto);
    $('journeyPhotoNote').addEventListener('click', function () { /* no-op */ });

    window.addEventListener('beforeunload', function () {
      if (state.photoURL) {
        try { URL.revokeObjectURL(state.photoURL); } catch (e) { /* noop */ }
      }
    });
  }

  function init() {
    renderAgeGrids();
    renderProblems();
    renderPhotoKinds();
    bindEvents();
    setBand('kids');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
