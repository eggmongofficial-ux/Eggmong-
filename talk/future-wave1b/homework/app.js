/* ============================================================
   EGGMONG AI HOMEWORK — rule/script-based homework coach (Wave 1B)
   - 7 steps: Choose/Input → Understand → My Guess → Step Hints →
     Hands-on Visualizer → My Explanation → Parent Review Preview
   - NO direct answers: hints never contain the target answer; the only
     correctness check runs after the child submits their own answer,
     and on a miss it never reveals the answer.
   - No network requests, no storage (session memory only), no send/share.
   ============================================================ */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = function (s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };

  var VERSION = '1.0.0';
  var CHARS_BASE = '../assets/chars/char-';

  /* ============================================================
     SOUND / SPEECH (local only)
     ============================================================ */
  var Sound = {
    ctx: null, on: true, vol: 0.7,
    ensure: function () {
      if (!this.on) return null;
      try {
        if (!this.ctx) {
          var AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return null;
          this.ctx = new AC();
        }
        if (this.ctx.state === 'suspended' && this.ctx.resume) { this.ctx.resume().catch(function () {}); }
        return this.ctx;
      } catch (e) { return null; }
    },
    tone: function (freq, dur, type, when, gain) {
      dur = dur || 0.12; type = type || 'sine'; when = when || 0; gain = gain || 0.14;
      var ctx = this.ensure(); if (!ctx) return;
      try {
        var t0 = ctx.currentTime + when;
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t0);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(Math.max(0.0001, gain * this.vol), t0 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(t0); osc.stop(t0 + dur + 0.03);
      } catch (e) { /* ignore */ }
    },
    tap: function () { this.tone(520, 0.07, 'triangle', 0, 0.10); },
    pick: function () { this.tone(660, 0.08, 'triangle', 0, 0.12); this.tone(880, 0.1, 'triangle', 0.07, 0.10); },
    next: function () { this.tone(440, 0.08, 'sine', 0, 0.09); },
    retry: function () { this.tone(330, 0.14, 'sine', 0, 0.10); this.tone(262, 0.16, 'sine', 0.09, 0.08); },
    success: function () { var s = [523, 659, 784, 1047]; for (var i = 0; i < s.length; i++) this.tone(s[i], 0.2, 'triangle', i * 0.09, 0.12); }
  };

  var Speech = {
    speak: function (text) {
      try {
        if (!('speechSynthesis' in window) || typeof window.SpeechSynthesisUtterance !== 'function') return false;
        window.speechSynthesis.cancel();
        var u = new window.SpeechSynthesisUtterance(String(text));
        u.lang = 'ko-KR';
        u.rate = 0.95; u.pitch = 1.05;
        u.volume = Math.max(0, Math.min(1, Sound.vol));
        window.speechSynthesis.speak(u);
        return true;
      } catch (e) { return false; }
    }
  };

  /* ============================================================
     SAMPLE HOMEWORK (4)
     ============================================================ */
  var SAMPLES = [
    {
      id: 'add', type: 'add', emoji: '🧮', tint: '#FFF1BF', title: '덧셈 묶음', subtitle: '받아올림이 있는 두 자리 수 덧셈',
      prompt: '27 + 45 = ?', a: 27, b: 45, op: '+',
      understandOptions: ['두 수를 합치면 얼마인지', '두 수 중 어느 수가 더 큰지', '두 수의 차이가 얼마인지'],
      read: '이십칠 더하기 사십오는 얼마일까요? 일의 자리부터 생각해 볼까요?'
    },
    {
      id: 'sub', type: 'sub', emoji: '⚖️', tint: '#BFE8FF', title: '뺄셈 비교', subtitle: '두 수의 차이 · 받아내림',
      prompt: '52 − 27 = ?', a: 52, b: 27, op: '-',
      understandOptions: ['두 수의 차이(얼마나 다른지)를 묻고 있어', '두 수를 합치면 얼마인지 묻고 있어', '어느 수가 더 큰지만 묻고 있어'],
      read: '오십이 빼기 이십칠은 얼마일까요? 십씩 먼저 빼 볼까요?'
    },
    {
      id: 'fraction', type: 'fraction', emoji: '🍕', tint: '#FFDAD3', title: '분수 피자', subtitle: '전체 조각 중 내가 가진 조각',
      prompt: '피자를 4조각으로 똑같이 나눴어요. 그중 3조각은 전체의 몇 분의 몇일까요?', den: 4, num: 3,
      understandOptions: ['전체 조각 중 내가 가진 조각이 얼마인지', '피자 조각의 개수를 더하는 것', '조각 사이의 길이를 재는 것'],
      read: '피자를 네 조각으로 똑같이 나눴어요. 그중 세 조각은 전체의 몇 분의 몇일까요?'
    },
    {
      id: 'reading', type: 'reading', emoji: '📖', tint: '#B9F0D1', title: '짧은 독해 질문', subtitle: 'The Lost Kite · 먼저 일어난 일 찾기',
      prompt: 'What happened first?', question: '가장 먼저 일어난 일은 어느 문장일까?',
      text: 'Mina took her red kite to the park. A strong wind blew the kite into a tall tree. Her friend Ben brought a long stick, and they got the kite back.',
      sentences: [
        'Mina took her red kite to the park.',
        'A strong wind blew the kite into a tall tree.',
        'Her friend Ben brought a long stick, and they got the kite back.'
      ],
      understandOptions: ['이야기에서 가장 먼저 일어난 일', '이야기의 마지막에 일어난 일', '연을 만든 방법'],
      read: 'What happened first? 지문을 읽고, 가장 먼저 일어난 일을 찾아봐요.'
    }
  ];
  var SAMPLE_BY_ID = {};
  SAMPLES.forEach(function (s) { SAMPLE_BY_ID[s.id] = s; });

  /* ============================================================
     TYPED PROBLEM (rule-based classification; NO OCR, NO AI)
     ============================================================ */
  function splitSentences(text) {
    var m = String(text).match(/[^.!?。！？]+[.!?。！？]+|[^.!?。！？]+$/g) || [];
    var out = [];
    for (var i = 0; i < m.length; i++) {
      var s = m[i].trim();
      if (s) out.push(s);
      if (out.length >= 8) break;
    }
    return out;
  }

  function problemFromTyped(rawText, selType) {
    var t = String(rawText || '').replace(/\s+/g, ' ').trim();
    if (!t) return { error: '문제를 먼저 적어 주세요.' };
    if (t.length > 400) t = t.slice(0, 400);
    var addM = t.match(/(\d+)\s*\+\s*(\d+)/);
    var subM = t.match(/(\d+)\s*[-−–]\s*(\d+)/);
    var fracM = t.match(/(\d+)\s*\/\s*(\d+)/);
    var type = selType || 'auto';
    if (type === 'auto') {
      if (addM) type = 'add';
      else if (subM) type = 'sub';
      else if (fracM) type = 'fraction';
      else type = 'reading';
    }

    if (type === 'add') {
      if (!addM) {
        var n1 = t.match(/\d+/g) || [];
        if (n1.length < 2) return { error: '덧셈은 “27 + 45”처럼 두 수가 보이게 적어 주세요.' };
        addM = [null, n1[0], n1[1]];
      }
      var a = parseInt(addM[1], 10), b = parseInt(addM[2], 10);
      if (isNaN(a) || isNaN(b)) return { error: '두 수를 숫자로 적어 주세요.' };
      if (a > 999 || b > 999) return { error: '수가 너무 커요. 999까지의 두 수로 적어 주세요.' };
      return {
        id: 'typed-add', type: 'add', emoji: '➕', tint: '#FFF1BF', title: '직접 입력 · 덧셈', subtitle: '내가 적은 문제',
        prompt: t, a: a, b: b, op: '+',
        understandOptions: ['두 수를 합치면 얼마인지', '두 수 중 어느 수가 더 큰지', '두 수의 차이가 얼마인지'],
        read: t.replace(/\+/g, ' 더하기 ')
      };
    }

    if (type === 'sub') {
      if (!subM) {
        var n2 = t.match(/\d+/g) || [];
        if (n2.length < 2) return { error: '뺄셈은 “52 - 27”처럼 두 수가 보이게 적어 주세요.' };
        subM = [null, n2[0], n2[1]];
      }
      var a2 = parseInt(subM[1], 10), b2 = parseInt(subM[2], 10);
      if (isNaN(a2) || isNaN(b2)) return { error: '두 수를 숫자로 적어 주세요.' };
      if (a2 <= b2) return { error: '뺄셈은 앞의 수가 뒤의 수보다 커야 해요. 두 수를 바꿔 적어 볼까요?' };
      if (a2 > 999) return { error: '수가 너무 커요. 999까지의 두 수로 적어 주세요.' };
      return {
        id: 'typed-sub', type: 'sub', emoji: '➖', tint: '#BFE8FF', title: '직접 입력 · 뺄셈', subtitle: '내가 적은 문제',
        prompt: t, a: a2, b: b2, op: '-',
        understandOptions: ['두 수의 차이(얼마나 다른지)를 묻고 있어', '두 수를 합치면 얼마인지 묻고 있어', '어느 수가 더 큰지만 묻고 있어'],
        read: t.replace(/-/g, ' 빼기 ')
      };
    }

    if (type === 'fraction') {
      if (!fracM) {
        var n3 = t.match(/\d+/g) || [];
        if (n3.length < 2) return { error: '분수는 “3/4”처럼 분자/분모 모양으로 적어 주세요.' };
        fracM = [null, n3[0], n3[1]];
      }
      var num = parseInt(fracM[1], 10), den = parseInt(fracM[2], 10);
      if (isNaN(num) || isNaN(den)) return { error: '분자를 숫자로 적어 주세요.' };
      if (den < 2 || den > 12) return { error: '분모(아래 수)는 2부터 12까지로 적어 주세요.' };
      if (num < 1 || num > den) return { error: '분자(위 수)는 1부터 분모까지로 적어 주세요.' };
      return {
        id: 'typed-fraction', type: 'fraction', emoji: '🍕', tint: '#FFDAD3', title: '직접 입력 · 분수', subtitle: '내가 적은 문제',
        prompt: '분수 ' + num + '/' + den + '을 피자와 막대로 나타내 봐.', den: den, num: num,
        understandOptions: ['전체 조각 중 내가 가진 조각이 얼마인지', '피자 조각의 개수를 더하는 것', '조각 사이의 길이를 재는 것'],
        read: '분수 ' + num + '분의 ' + den + '을 피자와 막대로 나타내 봐요.'
      };
    }

    /* reading (typed text) */
    var sents = splitSentences(t);
    if (sents.length < 1) sents = [t];
    var isQuestion = /\?$/.test(sents[sents.length - 1]) && sents.length === 1;
    return {
      id: 'typed-reading', type: 'reading', emoji: '📖', tint: '#B9F0D1', title: '직접 입력 · 짧은 독해', subtitle: '내가 적은 글',
      prompt: isQuestion ? t : 'What happened first?', question: isQuestion ? '이 질문의 답을 글로 찾아봐.' : '가장 먼저 일어난 일은 어느 문장일까?',
      text: isQuestion ? '' : t,
      sentences: isQuestion ? [t] : sents,
      understandOptions: ['이야기에서 가장 먼저 일어난 일', '이야기의 마지막에 일어난 일', '이야기가 얼마나 긴지'],
      read: '가장 먼저 일어난 일이 어느 문장인지 찾아봐요.'
    };
  }

  /* ============================================================
     HINT LADDER (3 levels, never contains the target answer)
     ============================================================ */
  function chooseExample(kind, targetAnswer, a, b) {
    var ans = String(targetAnswer);
    var cands = kind === 'add'
      ? [[14, 29], [16, 28], [23, 18], [34, 27], [41, 26], [52, 19], [63, 28]]
      : [[61, 24], [72, 35], [43, 18], [53, 26], [81, 37], [64, 29]];
    for (var i = 0; i < cands.length; i++) {
      var ea = cands[i][0], eb = cands[i][1];
      if (ea === a && eb === b) continue;
      var t = Math.floor(eb / 10) * 10, o = eb % 10;
      var mid = kind === 'add' ? ea + t : ea - t;
      var end = kind === 'add' ? mid + o : mid - o;
      var comps = [ea, eb, t, o, mid, end];
      var clash = false;
      for (var j = 0; j < comps.length; j++) { if (String(comps[j]).indexOf(ans) >= 0) { clash = true; break; } }
      if (clash) continue;
      return { ea: ea, eb: eb, t: t, o: o, mid: mid, end: end };
    }
    return kind === 'add'
      ? { ea: 14, eb: 29, t: 20, o: 9, mid: 34, end: 43 }
      : { ea: 61, eb: 24, t: 20, o: 4, mid: 41, end: 37 };
  }

  function buildHints(p) {
    if (p.type === 'add') {
      var ex = chooseExample('add', p.a + p.b, p.a, p.b);
      return [
        { label: '생각해 볼 점', text: '일의 자리부터 생각해 볼 점 — ' + (p.a % 10) + '과 ' + (p.b % 10) + '을 먼저 더하면 십(10)을 넘을까? 넘으면 어디에 적어 둘까?' },
        { label: '눈에 보이는 단서', text: '십 칸 판에 ' + p.a + '와 ' + p.b + '를 놓아 봐. 일 칸이 열 칸을 넘는 순간이 보일 거야.' },
        { label: '같이 풀어 보기', text: '같이 풀어 보기 — ' + ex.ea + ' + ' + ex.eb + '를 같이 풀면 ' + ex.ea + ' + ' + ex.t + ' = ' + ex.mid + ', ' + ex.mid + ' + ' + ex.o + ' = ' + ex.end + '이야. 이제 ' + p.a + ' + ' + p.b + '를 네 방법으로 해 봐.' }
      ];
    }
    if (p.type === 'sub') {
      var ex2 = chooseExample('sub', p.a - p.b, p.a, p.b);
      return [
        { label: '생각해 볼 점', text: p.a + '에서 ' + p.b + '을 한 번에 떼기 어려우면, 먼저 뗄 수 있는 수부터 떼어 볼까? ' + p.a + '에서 ' + p.b + '의 십의 자리 수만큼 먼저 떼어 보는 건 어때?' },
        { label: '눈에 보이는 단서', text: '수직선에서 ' + p.a + '에 점을 놓고, ' + p.b + '만큼 뒤로 점프해 봐. 10씩 먼저, 그다음 남은 만큼!' },
        { label: '같이 풀어 보기', text: '같이 풀어 보기 — ' + ex2.ea + ' - ' + ex2.eb + '를 같이 풀면 ' + ex2.ea + ' - ' + ex2.t + ' = ' + ex2.mid + ', ' + ex2.mid + ' - ' + ex2.o + ' = ' + ex2.end + '이야. 이제 ' + p.a + ' - ' + p.b + '를 네 방법으로 해 봐.' }
      ];
    }
    if (p.type === 'fraction') {
      return [
        { label: '생각해 볼 점', text: '피자 전체를 똑같이 몇 조각으로 나눴는지 세어 봐. 그 전체 조각 수가 분모가 돼.' },
        { label: '눈에 보이는 단서', text: '피자 조각을 하나씩 눌러 채우며, 채운 조각이 몇 개인지 세어 봐. 그 수가 분자가 돼.' },
        { label: '같이 풀어 보기', text: '같이 풀어 보기 — 6조각으로 나눈 피자에서 2조각을 가졌다면 “6조각 중 2조각”이야. 이 피자는 몇 조각 중 몇 조각일까?' }
      ];
    }
    return [
      { label: '생각해 볼 점', text: '문장들을 차례로 읽으며, 맨 처음에 일어난 일은 어느 문장에 있을까? 첫 문장부터 천천히 읽어 봐.' },
      { label: '눈에 보이는 단서', text: '이야기가 시작될 때 나오는 말을 찾아봐. ‘took’, ‘went’, ‘ate’, ‘먼저’처럼 시작을 알려 주는 단서 말이 있어.' },
      { label: '같이 풀어 보기', text: '같이 풀어 보기 — “Tom ate breakfast. He went to school.”에서 먼저 일어난 일은 아침 먹기야. 이 이야기는 어느 문장이 먼저일까?' }
    ];
  }

  /* ============================================================
     STATE (session memory only — nothing saved, nothing sent)
     ============================================================ */
  var S = null;
  var readTexts = [];

  function addRead(text) { readTexts.push(String(text)); return readTexts.length - 1; }
  function readBtn(text) {
    var idx = addRead(text);
    return '<button type="button" class="btn-read" data-read-idx="' + idx + '">🔊 읽어 주기</button>';
  }

  function newState(problem, source) {
    return {
      problem: problem,
      source: source,
      step: 2,
      understandChoice: null,
      understandNote: '',
      guessWhere: null,
      guessText: '',
      hintsUsed: 0,
      hints: buildHints(problem),
      viz: {
        tab: (problem.type === 'add' || problem.type === 'sub') ? 'blocks' : (problem.type === 'fraction' ? 'pizza' : 'cards'),
        coloredA: {}, coloredB: {}, onCells: {}, removed: 0,
        pos: null, jumps: [],
        filled: {}, bar: {},
        highlight: {}, marked: null
      },
      answerStr: '', answerNum: '', answerDen: '',
      reason: '',
      checked: null
    };
  }

  /* ============================================================
     HOME (STEP 1 · choose / input)
     ============================================================ */
  var elHome = $('#screen-home');
  var elPlay = $('#screen-play');
  var elStage = $('#stepStage');
  var elTrail = $('#stepTrail');
  var elSampleGrid = $('#sampleGrid');

  function renderHome() {
    var html = '';
    for (var i = 0; i < SAMPLES.length; i++) {
      var s = SAMPLES[i];
      var shortPrompt = s.type === 'reading' ? 'The Lost Kite' : (s.type === 'fraction' ? '4조각 중 3조각' : s.prompt);
      html += '<button type="button" class="sample-card" data-sample="' + s.id + '" aria-label="' + esc(s.title + ' 샘플 숙제 시작') + '">' +
        '<span class="sc-top"><span class="sc-emoji" style="background:' + s.tint + '" aria-hidden="true">' + s.emoji + '</span>' +
        '<span><span class="sc-en">SAMPLE ' + (i + 1) + ' · ' + esc(s.type.toUpperCase()) + '</span><br><span class="sc-title">' + esc(s.title) + '</span></span></span>' +
        '<span class="sc-prompt">' + esc(shortPrompt) + '</span>' +
        '<span class="sc-go">이 숙제로 시작 →</span>' +
      '</button>';
    }
    elSampleGrid.innerHTML = html;
  }

  elSampleGrid.addEventListener('click', function (ev) {
    var card = ev.target.closest ? ev.target.closest('.sample-card') : null;
    if (!card) return;
    Sound.pick();
    var p = SAMPLE_BY_ID[card.getAttribute('data-sample')];
    if (p) startProblem(p, 'sample');
  });

  $('#typeForm').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var txt = $('#typeInput').value;
    var sel = $('#typeSelect').value;
    var res = problemFromTyped(txt, sel);
    var err = $('#typeError');
    if (res.error) {
      err.textContent = res.error;
      err.hidden = false;
      Sound.retry();
      return;
    }
    err.hidden = true;
    Sound.pick();
    startProblem(res, 'typed');
  });

  function showHome() {
    S = null;
    elPlay.hidden = true;
    elHome.hidden = false;
    renderHome();
    window.scrollTo(0, 0);
  }

  function startProblem(problem, source) {
    S = newState(problem, source);
    elHome.hidden = true;
    elPlay.hidden = false;
    renderPlay();
    window.scrollTo(0, 0);
  }

  function goStep(n) {
    if (!S) return;
    S.step = n;
    renderPlay();
    window.scrollTo(0, 0);
  }

  function updateTrail() {
    $$('li', elTrail).forEach(function (li) {
      var s = Number(li.getAttribute('data-step'));
      li.classList.toggle('is-now', S.step === s);
      li.classList.toggle('is-done', S.step > s);
    });
  }

  function problemCardHtml(p) {
    var tag = S && S.source === 'typed' ? '직접 입력' : '샘플 숙제';
    var out = '<div class="problem-card">' +
      '<span class="pc-tag">' + tag + ' · ' + esc(p.title) + '</span>' +
      '<p class="pc-prompt">' + esc(p.prompt) + '</p>';
    if (p.text) out += '<p class="pc-text">' + esc(p.text) + '</p>';
    if (p.question) out += '<p class="pc-question">❓ ' + esc(p.question) + '</p>';
    if (p.type === 'fraction' && S && S.source === 'sample') out += '<p class="pc-question">🍕 몇 분의 몇일까? 분모부터 생각해 봐.</p>';
    out += '</div>';
    return out;
  }

  /* ============================================================
     PLAY — render current step
     ============================================================ */
  function renderPlay() {
    if (!S) return;
    readTexts = [];
    updateTrail();
    var html = '';
    if (S.step === 2) html = viewUnderstand();
    else if (S.step === 3) html = viewGuess();
    else if (S.step === 4) html = viewHints();
    else if (S.step === 5) html = viewVizStep();
    else if (S.step === 6) html = viewExplain();
    else html = viewPreview();
    elStage.innerHTML = html;
    bindStep();
  }

  /* ---------- STEP 2 · UNDERSTAND ---------- */
  function viewUnderstand() {
    var p = S.problem;
    var out = '<article class="stage-card">' +
      '<p class="stage-kicker">STEP 2 · UNDERSTAND · 문제 이해하기</p>' +
      '<h2 class="stage-title">이 문제는 무엇을 묻고 있을까?</h2>' +
      '<p class="stage-sub">정답을 고르는 게 아니야. 문제가 무엇을 물어보는지 네 생각을 골라 봐.</p>' +
      problemCardHtml(p) +
      '<div class="opt-grid" role="group" aria-label="문제 이해 선택">';
    for (var i = 0; i < p.understandOptions.length; i++) {
      out += '<button type="button" class="opt-btn und-opt' + (S.understandChoice === i ? ' is-picked' : '') + '" data-und="' + i + '" aria-pressed="' + (S.understandChoice === i) + '"><span class="opt-emoji" aria-hidden="true">' + (i === 0 ? '🔎' : (i === 1 ? '💭' : '🧩')) + '</span><span>' + esc(p.understandOptions[i]) + '</span></button>';
    }
    out += '</div>' +
      '<label class="field-label" for="undNote">내 말로 한 줄 적어 보기 (선택)</label>' +
      '<input id="undNote" class="text-input" type="text" maxlength="120" placeholder="예: 두 수를 합쳐서 얼마인지 묻는 거야" value="' + esc(S.understandNote) + '">' +
      '<div class="actions-row">' + readBtn(p.read || p.prompt) +
      '<button type="button" class="btn-primary" id="undNext"' + (S.understandChoice === null ? ' disabled' : '') + '>다음: 내 생각 말하기 →</button></div>' +
    '</article>';
    return out;
  }

  /* ---------- STEP 3 · MY GUESS ---------- */
  function viewGuess() {
    var where = ['아직 시작 전', '조금 풀었어', '거의 다 했어'];
    var out = '<article class="stage-card">' +
      '<p class="stage-kicker">STEP 3 · MY GUESS · 내 생각 먼저</p>' +
      '<h2 class="stage-title">정답을 몰라도 괜찮아. 지금 네 생각은?</h2>' +
      '<p class="stage-sub">여기서는 맞았는지 틀렸는지 말하지 않아. 생각을 적어 두고, 힌트로 함께 풀어 보자.</p>' +
      problemCardHtml(S.problem) +
      '<p class="field-label">어디까지 풀었어?</p>' +
      '<div class="choice-wrap" role="group" aria-label="풀이 진행 정도">';
    for (var i = 0; i < where.length; i++) {
      out += '<button type="button" class="chip-opt where-opt' + (S.guessWhere === i ? ' is-picked' : '') + '" data-where="' + i + '" aria-pressed="' + (S.guessWhere === i) + '">' + esc(where[i]) + '</button>';
    }
    out += '</div>' +
      '<label class="field-label" for="guessText">내 생각 한 줄 (선택)</label>' +
      '<textarea id="guessText" class="text-input" rows="2" maxlength="200" placeholder="예: 일의 자리부터 더하면 될 것 같아">' + esc(S.guessText) + '</textarea>' +
      '<div class="actions-row">' + readBtn('정답을 몰라도 괜찮아. 지금 네 생각을 먼저 말해 봐. 어디까지 풀었어?') +
      '<button type="button" class="btn-primary" id="guessNext"' + (S.guessWhere === null ? ' disabled' : '') + '>다음: 힌트 사다리 →</button></div>' +
    '</article>';
    return out;
  }

  /* ---------- STEP 4 · STEP HINTS ---------- */
  function viewHints() {
    var p = S.problem;
    var out = '<article class="stage-card">' +
      '<p class="stage-kicker">STEP 4 · STEP HINTS · 단계별 힌트 사다리</p>' +
      '<h2 class="stage-title">힌트는 한 단계씩! 정답은 알려 주지 않아.</h2>' +
      '<p class="stage-sub">힌트는 스스로 생각할 수 있게 도와주는 쪽으로만 나와. 답은 네가 직접 찾아야 해.</p>' +
      problemCardHtml(p) +
      '<div class="hint-list" id="hintList">';
    var titles = ['생각해 볼 점', '눈에 보이는 단서', '같이 풀어 보기'];
    for (var i = 0; i < 3; i++) {
      var open = S.hintsUsed > i;
      out += '<section class="hint-card' + (open ? ' is-open' : '') + '" data-hint="' + i + '">' +
        '<div class="hint-head"><span class="hint-badge" aria-hidden="true">' + (i + 1) + '</span><span><b>' + esc(titles[i]) + '</b> <span class="hint-label">힌트 ' + (i + 1) + '단</span></span></div>';
      if (open) {
        out += '<div class="hint-body">' + esc(S.hints[i].text) + '</div>';
      } else if (i === S.hintsUsed) {
        out += '<button type="button" class="hint-reveal" data-reveal="' + i + '" id="hintReveal' + i + '">힌트 ' + (i + 1) + '단 보기 · ' + esc(titles[i]) + '</button>';
      } else {
        out += '<div class="hint-label">🔒 앞 힌트를 본 다음에 열려요</div>';
      }
      out += '</section>';
    }
    out += '</div>';
    if (S.hintsUsed >= 3) {
      out += '<div class="hint-done" id="hintDone">✨ 세 가지 힌트를 다 봤어! 이제 직접 블록·피자를 만져 보며 풀어 보자.</div>';
    }
    out += '<div class="actions-row">' + readBtn('힌트는 한 단계씩 볼 수 있어요. 지금 보이는 힌트를 읽어 보세요.') +
      '<button type="button" class="btn-primary" id="hintNext"' + (S.hintsUsed < 1 ? ' disabled' : '') + '>다음: 직접 만져 보기 →</button></div>' +
    '</article>';
    return out;
  }

  /* ---------- STEP 5 · HANDS-ON VISUALIZER ---------- */
  function viewVizStep() {
    var p = S.problem;
    var out = '<article class="stage-card">' +
      '<p class="stage-kicker">STEP 5 · HANDS-ON · 직접 만져 보기</p>' +
      '<h2 class="stage-title">눈으로 직접 만들어 보자!</h2>' +
      '<p class="stage-sub">여기서는 정답을 알려 주지 않아. 블록·수직선·피자를 직접 눌러 움직이며 네 방법으로 확인해 봐.</p>' +
      problemCardHtml(p);
    if (p.type === 'add' || p.type === 'sub') {
      out += '<div class="viz-tabs" role="tablist" aria-label="시각화 고르기">' +
        '<button type="button" class="viz-tab' + (S.viz.tab === 'blocks' ? ' is-on' : '') + '" data-tab="blocks" id="tabBlocks" role="tab" aria-selected="' + (S.viz.tab === 'blocks') + '">🧱 카운터 블록</button>' +
        '<button type="button" class="viz-tab' + (S.viz.tab === 'line' ? ' is-on' : '') + '" data-tab="line" id="tabLine" role="tab" aria-selected="' + (S.viz.tab === 'line') + '">📏 수직선</button>' +
      '</div>';
    } else if (p.type === 'fraction') {
      out += '<div class="viz-tabs" role="tablist" aria-label="시각화 고르기">' +
        '<button type="button" class="viz-tab' + (S.viz.tab === 'pizza' ? ' is-on' : '') + '" data-tab="pizza" id="tabPizza" role="tab" aria-selected="' + (S.viz.tab === 'pizza') + '">🍕 피자</button>' +
        '<button type="button" class="viz-tab' + (S.viz.tab === 'bar' ? ' is-on' : '') + '" data-tab="bar" id="tabBar" role="tab" aria-selected="' + (S.viz.tab === 'bar') + '">▭ 바 모델</button>' +
      '</div>';
    }
    out += '<div class="viz-box" id="vizBox"></div>' +
      '<div class="actions-row">' + readBtn(vizReadText(p)) +
      '<button type="button" class="btn-primary" id="vizNext">다음: 내 풀이 설명하기 →</button></div>' +
    '</article>';
    return out;
  }

  function vizReadText(p) {
    if (p.type === 'add' || p.type === 'sub') return '카운터 블록은 칸을 눌러 색을 칠하거나 뗄 수 있어요. 수직선은 출발점을 누른 다음 십씩 점프해 봐요.';
    if (p.type === 'fraction') return '피자 조각을 눌러 채워 보세요. 전체 조각 수와 채운 조각 수를 따로 세어 보세요.';
    return '문장을 눌러 단서에 색을 칠하고, 가장 먼저 일어난 일에 별을 붙여 보세요.';
  }

  function renderVizBox() {
    var box = $('#vizBox');
    if (!box || !S) return;
    var p = S.problem, v = S.viz;
    if (p.type === 'add' || p.type === 'sub') {
      if (v.tab === 'blocks') { box.innerHTML = blocksHtml(p, v); bindBlocks(box, p); }
      else { box.innerHTML = numberLineHtml(p, v); bindNumberLine(box, p); }
    } else if (p.type === 'fraction') {
      if (v.tab === 'pizza' || v.tab === 'bar') { box.innerHTML = fractionHtml(p, v); bindFraction(box, p); }
    } else {
      box.innerHTML = readingHtml(p, v); bindReading(box, p);
    }
  }

  /* ----- add/sub: counter blocks ----- */
  function tenFrameGrid(n, group, coloredMap, clickableOn) {
    var out = '<div class="tf-row">';
    var frames = Math.ceil(n / 10);
    for (var f = 0; f < frames; f++) {
      out += '<div class="ten-frame" data-frame="' + f + '">';
      for (var c = 0; c < 10; c++) {
        var idx = f * 10 + c;
        if (idx >= n) { out += '<span class="block-cell" style="visibility:hidden;border:0;background:transparent" aria-hidden="true"></span>'; continue; }
        var on = !!coloredMap[idx];
        out += '<button type="button" class="block-cell' + (on ? ' on' : '') + '" data-grp="' + group + '" data-idx="' + idx + '" aria-pressed="' + on + '" aria-label="' + group + ' 블록 ' + (idx + 1) + '번 ' + (on ? '색칠됨' : '비어 있음') + '"></button>';
      }
      out += '</div>';
    }
    out += '</div>';
    return out;
  }
  function countKeys(map) { var n = 0; for (var k in map) { if (map[k]) n++; } return n; }

  function blocksHtml(p, v) {
    if (p.type === 'add') {
      var ca = countKeys(v.coloredA), cb = countKeys(v.coloredB);
      var totalCells = p.a + p.b;
      var out = '<div class="viz-counters">' +
        '<span class="viz-counter">🟨 A 칸 색칠: <b id="cntA">' + ca + '</b>칸</span>' +
        '<span class="viz-counter">🟦 B 칸 색칠: <b id="cntB">' + cb + '</b>칸</span>' +
      '</div>';
      if (totalCells > 120) {
        out += '<p class="viz-note">수가 커서 한 화면에 블록이 너무 많아요. 📏 수직선에서 놀아 봐!</p>';
        return out;
      }
      out += '<div class="block-groups">' +
        '<div><p class="block-group-title"><b>A · ' + p.a + '칸</b> <span class="hint-label">눌러서 색을 칠해 봐</span></p>' + tenFrameGrid(p.a, 'A', v.coloredA, true) + '</div>' +
        '<div><p class="block-group-title"><b>B · ' + p.b + '칸</b> <span class="hint-label">다른 색으로 채워 봐</span></p>' + tenFrameGrid(p.b, 'B', v.coloredB, true) + '</div>' +
      '</div>' +
      '<p class="viz-note">칸을 누르면 색이 칠해지고, 다시 누르면 지워져요. 십 칸 상자 하나가 꽉 차면 십이 하나! 몇 칸이 남았는지 직접 세어 봐.</p>';
      return out;
    }
    /* sub */
    var onCount = p.a - Object.keys(v.onCells).filter(function (k) { return v.onCells[k]; }).length;
    var removedCount = p.a - onCount;
    var out2 = '<div class="viz-counters">' +
      '<span class="viz-counter">🟨 남아 있는 칸: <b id="cntLeft">' + onCount + '</b>칸</span>' +
      '<span class="viz-counter">⬜ 떼어 낸 칸: <b id="cntRemoved">' + removedCount + '</b>칸</span>' +
    '</div>';
    if (p.a > 120) {
      out2 += '<p class="viz-note">수가 커서 블록 대신 📏 수직선에서 놀아 봐!</p>';
      return out2;
    }
    var keep = {};
    for (var i = 0; i < p.a; i++) { if (!v.onCells[i]) keep[i] = true; }
    out2 += '<p class="block-group-title"><b>' + p.a + '칸에서 떼어 내기</b> <span class="hint-label">칸을 누르면 떼어 내요</span></p>' +
      tenFrameGrid(p.a, 'S', keep, true) +
      '<div class="quick-row">' +
        '<button type="button" class="quick-btn" id="subTen">10칸 떼기</button>' +
        '<button type="button" class="quick-btn" id="subReset">↺ 전부 되돌리기</button>' +
      '</div>' +
      '<p class="viz-note">떼어 낸 칸은 흰 칸이 돼요. 남은 칸을 세어 보면 네 답을 확인할 수 있어.</p>';
    return out2;
  }

  function bindBlocks(box, p) {
    $$('.block-cell[data-grp]', box).forEach(function (cell) {
      cell.addEventListener('click', function () {
        var grp = cell.getAttribute('data-grp'), idx = Number(cell.getAttribute('data-idx'));
        if (p.type === 'add') {
          var map = grp === 'A' ? S.viz.coloredA : S.viz.coloredB;
          map[idx] = !map[idx];
          Sound.tap();
          renderVizBox();
        } else {
          S.viz.onCells[idx] = !S.viz.onCells[idx];
          Sound.tap();
          renderVizBox();
        }
      });
    });
    var subTen = $('#subTen', box);
    if (subTen) subTen.addEventListener('click', function () {
      var left = [];
      for (var i = 0; i < p.a; i++) { if (!S.viz.onCells[i]) left.push(i); }
      var take = Math.min(10, left.length);
      for (var k = 0; k < take; k++) S.viz.onCells[left[left.length - 1 - k]] = true;
      Sound.pick();
      renderVizBox();
    });
    var subReset = $('#subReset', box);
    if (subReset) subReset.addEventListener('click', function () { S.viz.onCells = {}; Sound.tap(); renderVizBox(); });
  }

  /* ----- add/sub: number line ----- */
  function numberLineRange(p) {
    var raw = p.type === 'add' ? p.a + p.b : p.a;
    var r = Math.max(100, Math.ceil(raw / 10) * 10);
    return Math.min(1000, r);
  }
  function numberLineHtml(p, v) {
    var max = numberLineRange(p);
    var W = 720, H = 190, padL = 34, padR = 34, y = 118;
    var span = max;
    var sx = function (n) { return padL + (n / span) * (W - padL - padR); };
    var tickStep = max <= 110 ? 10 : (max <= 220 ? 20 : (max <= 500 ? 50 : 100));
    var svg = '<svg class="nl-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="수직선 0부터 ' + max + '까지">';
    svg += '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="#1E293B" stroke-width="4" stroke-linecap="round"/>';
    for (var n = 0; n <= max; n += tickStep) {
      var x = sx(n);
      svg += '<line x1="' + x.toFixed(1) + '" y1="' + (y - 9) + '" x2="' + x.toFixed(1) + '" y2="' + (y + 9) + '" stroke="#1E293B" stroke-width="3"/>';
      svg += '<text x="' + x.toFixed(1) + '" y="' + (y + 30) + '" text-anchor="middle" font-size="14" fill="#475569" font-family="Jua, sans-serif">' + n + '</text>';
    }
    if (tickStep > 10) {
      for (var m = 0; m <= max; m += 10) {
        if (m % tickStep === 0) continue;
        var xm = sx(m);
        svg += '<line x1="' + xm.toFixed(1) + '" y1="' + (y - 5) + '" x2="' + xm.toFixed(1) + '" y2="' + (y + 5) + '" stroke="#94A3B8" stroke-width="2"/>';
      }
    }
    /* start glow */
    svg += '<rect x="' + (sx(p.a) - 16).toFixed(1) + '" y="' + (y - 34) + '" width="32" height="24" rx="8" fill="#FFF1BF" stroke="#1E293B" stroke-width="2"/>';
    svg += '<text x="' + sx(p.a).toFixed(1) + '" y="' + (y - 17) + '" text-anchor="middle" font-size="13" fill="#1E293B" font-family="Jua, sans-serif">출발</text>';
    /* visited dots */
    for (var j = 0; j < v.jumps.length; j++) {
      svg += '<circle cx="' + sx(v.jumps[j].to).toFixed(1) + '" cy="' + y + '" r="6" fill="#7CC9F5" stroke="#1E293B" stroke-width="2"/>';
    }
    /* last jump arc */
    if (v.jumps.length > 0) {
      var last = v.jumps[v.jumps.length - 1];
      var x1 = sx(last.from), x2 = sx(last.to);
      var midX = (x1 + x2) / 2;
      var lift = Math.min(96, 44 + Math.abs(x2 - x1) * 0.35);
      svg += '<path d="M ' + x1.toFixed(1) + ' ' + (y - 8) + ' Q ' + midX.toFixed(1) + ' ' + (y - lift).toFixed(1) + ' ' + x2.toFixed(1) + ' ' + (y - 8) + '" fill="none" stroke="#5CCB94" stroke-width="4" stroke-linecap="round"/>';
      if (Math.abs(last.step) >= 10) {
        svg += '<text x="' + midX.toFixed(1) + '" y="' + (y - lift - 6).toFixed(1) + '" text-anchor="middle" font-size="16" fill="#1E293B" font-family="Jua, sans-serif">' + (last.step > 0 ? '+' : '') + last.step + '</text>';
      }
    }
    /* token */
    if (v.pos !== null) {
      svg += '<circle cx="' + sx(v.pos).toFixed(1) + '" cy="' + y + '" r="13" fill="#FFD966" stroke="#1E293B" stroke-width="3"/>';
      svg += '<text x="' + sx(v.pos).toFixed(1) + '" y="' + (y - 22) + '" text-anchor="middle" font-size="18" fill="#1E293B" font-family="Jua, sans-serif">' + v.pos + '</text>';
    }
    svg += '</svg>';
    var logs = v.jumps.map(function (j) { return (j.step > 0 ? '+' : '') + j.step + ' → ' + j.to; }).join(' · ');
    var out = '<div class="nl-wrap">' + svg + '</div>' +
      '<div class="nl-btn-row">' +
        '<button type="button" class="nl-btn" id="nlStart">📍 출발점 ' + p.a + '에 놓기</button>' +
        '<button type="button" class="nl-btn" id="nlPlus10">+10 점프</button>' +
        '<button type="button" class="nl-btn" id="nlPlus1">+1 점프</button>' +
        '<button type="button" class="nl-btn" id="nlMinus10">−10 점프</button>' +
        '<button type="button" class="nl-btn" id="nlMinus1">−1 점프</button>' +
        '<button type="button" class="nl-btn" id="nlReset">↺ 지우기</button>' +
      '</div>' +
      '<div class="nl-readout" id="nlReadout">' + (v.pos === null ? '📍 ‘출발점’을 눌러 점을 놓아 봐.' : '지금 위치: <b id="nlPos">' + v.pos + '</b>') + '</div>' +
      '<div class="nl-log" id="nlLog">' + (v.jumps.length ? '점프 기록: ' + logs : '아직 점프 기록이 없어요.') + '</div>' +
      '<p class="viz-note">점프한 만큼 점이 움직여요. 몇 번 점프했는지 직접 세어 보자.</p>';
    return out;
  }
  function bindNumberLine(box, p) {
    var max = numberLineRange(p);
    function jump(step) {
      if (S.viz.pos === null) S.viz.pos = p.a;
      var from = S.viz.pos;
      var to = Math.max(0, Math.min(max, from + step));
      if (to === from) { Sound.tap(); return; }
      S.viz.pos = to;
      S.viz.jumps.push({ from: from, step: to - from, to: to });
      Sound.pick();
      renderVizBox();
    }
    var st = $('#nlStart', box); if (st) st.addEventListener('click', function () { S.viz.pos = p.a; S.viz.jumps = []; Sound.pick(); renderVizBox(); });
    var p10 = $('#nlPlus10', box); if (p10) p10.addEventListener('click', function () { jump(10); });
    var p1 = $('#nlPlus1', box); if (p1) p1.addEventListener('click', function () { jump(1); });
    var m10 = $('#nlMinus10', box); if (m10) m10.addEventListener('click', function () { jump(-10); });
    var m1 = $('#nlMinus1', box); if (m1) m1.addEventListener('click', function () { jump(-1); });
    var rs = $('#nlReset', box); if (rs) rs.addEventListener('click', function () { S.viz.pos = null; S.viz.jumps = []; Sound.tap(); renderVizBox(); });
  }

  /* ----- fraction: pizza + bar ----- */
  function pizzaSvg(den, filled) {
    var cx = 130, cy = 130, r = 116;
    var out = '<svg class="pizza-svg" viewBox="0 0 260 260" role="group" aria-label="피자 조각 ' + den + '개">';
    out += '<circle cx="130" cy="130" r="124" fill="#F5C16C" stroke="#1E293B" stroke-width="5"/>';
    for (var i = 0; i < den; i++) {
      var a0 = (-90 + i * 360 / den) * Math.PI / 180;
      var a1 = (-90 + (i + 1) * 360 / den) * Math.PI / 180;
      var x1 = cx + r * Math.cos(a0), y1 = cy + r * Math.sin(a0);
      var x2 = cx + r * Math.cos(a1), y2 = cy + r * Math.sin(a1);
      var large = (360 / den) > 180 ? 1 : 0;
      var d = 'M ' + cx + ' ' + cy + ' L ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + ' Z';
      var on = !!filled[i];
      out += '<path class="pizza-slice" data-slice="' + i + '" d="' + d + '" fill="' + (on ? '#FFD966' : '#FFF7E6') + '" stroke="#1E293B" stroke-width="4" role="button" tabindex="0" aria-pressed="' + on + '" aria-label="피자 조각 ' + (i + 1) + ' ' + (on ? '채움' : '비어 있음') + '"></path>';
      var am = (-90 + (i + 0.5) * 360 / den) * Math.PI / 180;
      var tx = cx + (r * 0.62) * Math.cos(am), ty = cy + (r * 0.62) * Math.sin(am) + 6;
      out += '<text x="' + tx.toFixed(1) + '" y="' + ty.toFixed(1) + '" text-anchor="middle" font-size="18" fill="#1E293B" font-family="Jua, sans-serif" pointer-events="none">' + (on ? '🍕' : '') + '</text>';
    }
    out += '</svg>';
    return out;
  }
  function fractionHtml(p, v) {
    var filledN = countKeys(v.filled), barN = countKeys(v.bar);
    var out = '<div class="viz-counters">' +
      '<span class="viz-counter">🍕 채운 조각: <b id="fracFilled">' + filledN + '</b>개</span>' +
      '<span class="viz-counter">🍕 전체 조각: <b id="fracTotal">' + p.den + '</b>개</span>' +
      '<span class="viz-counter">▭ 바 모델 채운 칸: <b id="barFilled">' + barN + '</b>칸</span>' +
    '</div>';
    if (v.tab === 'pizza') {
      out += '<div class="pizza-wrap">' + pizzaSvg(p.den, v.filled) + '</div>' +
        '<p class="viz-note">조각을 누르면 노래지고, 다시 누르면 비워져요. 전체 조각 수와 채운 조각 수를 따로따로 세어 봐.</p>';
    } else {
      out += '<div class="bar-model" role="group" aria-label="바 모델 ' + p.den + '칸">';
      for (var i = 0; i < p.den; i++) {
        var on = !!v.bar[i];
        out += '<button type="button" class="bar-seg' + (on ? ' on' : '') + '" data-bar="' + i + '" aria-pressed="' + on + '" aria-label="바 칸 ' + (i + 1) + ' ' + (on ? '채움' : '비어 있음') + '">' + (on ? '⭐' : '') + '</button>';
      }
      out += '</div>' +
        '<p class="viz-note">막대 칸을 누르면 채워지고, 다시 누르면 비워져요. 피자와 같은 수인지 비교해 봐.</p>';
    }
    return out;
  }
  function bindFraction(box, p) {
    $$('.pizza-slice', box).forEach(function (sl) {
      var toggle = function () {
        var i = Number(sl.getAttribute('data-slice'));
        S.viz.filled[i] = !S.viz.filled[i];
        Sound.pick();
        renderVizBox();
      };
      sl.addEventListener('click', toggle);
      sl.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    });
    $$('.bar-seg', box).forEach(function (seg) {
      seg.addEventListener('click', function () {
        var i = Number(seg.getAttribute('data-bar'));
        S.viz.bar[i] = !S.viz.bar[i];
        Sound.tap();
        renderVizBox();
      });
    });
  }

  /* ----- reading: sentence clue highlight cards ----- */
  function readingHtml(p, v) {
    var hlN = 0; for (var k in v.highlight) { if (v.highlight[k]) hlN++; }
    var out = '<div class="viz-counters">' +
      '<span class="viz-counter">🖍️ 하이라이트한 문장: <b id="hlCount">' + hlN + '</b>개</span>' +
      '<span class="viz-counter">⭐ ‘먼저!’ 표시: <b id="markedCount">' + (v.marked === null ? '없음' : (v.marked + 1) + '번 문장') + '</b></span>' +
    '</div>' +
    '<p class="viz-note" style="margin-bottom:8px">문장을 누르면 단서에 색이 칠해져요. 가장 먼저 일어난 일이라고 생각하는 문장에 <b>⭐ 먼저!</b>를 붙여 봐.</p>' +
    '<div class="sentence-list" role="group" aria-label="문장 단서 카드">';
    for (var i = 0; i < p.sentences.length; i++) {
      var hl = !!v.highlight[i], marked = v.marked === i;
      out += '<div class="sent-card' + (marked ? ' is-first' : '') + '" data-sentcard="' + i + '">' +
        '<button type="button" class="sent-body' + (hl ? ' hl' : '') + '" data-hl="' + i + '" aria-pressed="' + hl + '" aria-label="' + (i + 1) + '번 문장 단서 하이라이트">' + (i + 1) + '. ' + esc(p.sentences[i]) + '</button>' +
        '<button type="button" class="sent-star" data-mark="' + i + '" aria-pressed="' + marked + '" aria-label="' + (i + 1) + '번 문장을 먼저로 표시">⭐ 먼저!</button>' +
      '</div>';
    }
    out += '</div>' +
      '<p class="viz-note">여기서는 어느 문장이 맞는지 알려 주지 않아. 네가 고른 문장을 이야기로 다시 말해 봐.</p>';
    return out;
  }
  function bindReading(box, p) {
    $$('.sent-body', box).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var i = Number(btn.getAttribute('data-hl'));
        S.viz.highlight[i] = !S.viz.highlight[i];
        Sound.tap();
        renderVizBox();
      });
    });
    $$('.sent-star', box).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var i = Number(btn.getAttribute('data-mark'));
        S.viz.marked = (S.viz.marked === i) ? null : i;
        Sound.pick();
        renderVizBox();
      });
    });
  }

  /* ---------- STEP 6 · MY EXPLANATION ---------- */
  function viewExplain() {
    var p = S.problem;
    var out = '<article class="stage-card">' +
      '<p class="stage-kicker">STEP 6 · MY EXPLANATION · 내 풀이와 설명</p>' +
      '<h2 class="stage-title">이제 네 풀이를 적어 봐!</h2>' +
      '<p class="stage-sub">답을 적고, 왜 그렇게 생각했는지도 한 문장으로 적어 보자. 확인은 네가 적은 다음에만!</p>' +
      problemCardHtml(p);
    if (p.type === 'add' || p.type === 'sub') {
      out += '<div class="answer-row"><label class="answer-field" for="ansInput">내가 생각한 답<input id="ansInput" class="text-input" type="text" inputmode="numeric" autocomplete="off" maxlength="6" value="' + esc(S.answerStr) + '" placeholder="?"></label></div>';
    } else if (p.type === 'fraction') {
      out += '<div class="answer-row">' +
        '<label class="answer-field" for="ansNum">위 · 분자<input id="ansNum" class="text-input" type="text" inputmode="numeric" autocomplete="off" maxlength="3" value="' + esc(S.answerNum) + '" placeholder="?"></label>' +
        '<label class="answer-field" for="ansDen">아래 · 분모<input id="ansDen" class="text-input" type="text" inputmode="numeric" autocomplete="off" maxlength="3" value="' + esc(S.answerDen) + '" placeholder="?"></label>' +
      '</div>';
    } else {
      out += '<div class="problem-card"><span class="pc-tag">내 답</span><p class="pc-prompt">5단계 카드에서 ‘먼저!’ 별을 붙인 문장이 네 답이 돼.</p>' +
        '<p class="pc-question">' + (S.viz.marked === null ? '아직 별을 붙이지 않았어요. 5단계로 돌아가 붙여 볼까요?' : '지금 표시한 문장: ' + (S.viz.marked + 1) + '번 — “' + esc(p.sentences[S.viz.marked]) + '”') + '</p></div>';
    }
    out += '<label class="field-label" for="reasonInput">왜 그렇게 생각했어? (한 문장)</label>' +
      '<textarea id="reasonInput" class="text-input" rows="3" maxlength="300" placeholder="예: 일의 자리 7 + 5 = 12라서 2를 쓰고 1을 올렸어">' + esc(S.reason) + '</textarea>' +
      '<div class="actions-row">' + readBtn('이제 네 풀이를 적어 봐. 답을 적고, 왜 그렇게 생각했는지도 한 문장으로 적어 보자.') +
      '<button type="button" class="btn-primary" id="checkBtn">내 풀이 확인 ✓</button>' +
      '<button type="button" class="btn-ghost" id="explainBack">← 직접 만져 보기</button></div>' +
      '<div id="checkBox"></div>';
    if (S.checked !== null) out += explainResultHtml();
    out += '<div class="actions-row">' +
      '<button type="button" class="btn-primary" id="toPreview"' + (S.checked === null ? ' disabled' : '') + '>보호자 미리보기 카드 보기 →</button></div>' +
    '</article>';
    return out;
  }

  function explainResultHtml() {
    if (!S.checked) return '';
    if (S.checked.ok) {
      return '<div class="check-box ok" id="checkBoxInner" role="status">🎉 맞았어! 네가 직접 찾아냈구나! 이제 보호자 미리보기 카드로 가 보자.</div>';
    }
    return '<div class="check-box retry" id="checkBoxInner" role="status">💭 아직이야 — 답은 여기서 말해 주지 않을게. 어느 부분을 다시 볼까? 힌트를 다시 보거나 직접 만져 보며 다시 생각해 봐.' +
      '<div class="actions-row"><button type="button" class="btn-ghost" id="retryHints">힌트 다시 보기</button><button type="button" class="btn-ghost" id="retryViz">직접 만져 보기</button></div></div>';
  }

  function runCheck() {
    var p = S.problem;
    S.answerStr = ($('#ansInput') ? $('#ansInput').value : '').trim();
    S.answerNum = ($('#ansNum') ? $('#ansNum').value : '').trim();
    S.answerDen = ($('#ansDen') ? $('#ansDen').value : '').trim();
    S.reason = ($('#reasonInput') ? $('#reasonInput').value : '').trim();
    var ok = false, errMsg = '';
    if (p.type === 'add' || p.type === 'sub') {
      if (!/^\d+$/.test(S.answerStr)) errMsg = '답을 먼저 숫자로 적어 봐.';
      else {
        var target = p.type === 'add' ? p.a + p.b : p.a - p.b;
        ok = parseInt(S.answerStr, 10) === target;
      }
    } else if (p.type === 'fraction') {
      if (!/^\d+$/.test(S.answerNum) || !/^\d+$/.test(S.answerDen)) errMsg = '위(분자)와 아래(분모)에 숫자를 적어 봐.';
      else ok = parseInt(S.answerNum, 10) === p.num && parseInt(S.answerDen, 10) === p.den;
    } else {
      if (S.viz.marked === null) errMsg = '5단계 카드에서 ‘먼저!’ 별을 먼저 붙여 줘.';
      else ok = S.viz.marked === 0;
    }
    if (errMsg) { S.checked = null; showExplainError(errMsg); return; }
    var tries = S.checked ? S.checked.tries + 1 : 1;
    S.checked = { ok: ok, tries: tries };
    if (ok) Sound.success(); else Sound.retry();
    renderPlay();
  }
  function showExplainError(msg) {
    var box = $('#checkBox');
    if (box) box.innerHTML = '<div class="type-error" role="alert" style="margin-top:10px">' + esc(msg) + '</div>';
  }

  /* ---------- STEP 7 · PARENT REVIEW PREVIEW (preview only, no send) ---------- */
  function vizSummary() {
    var p = S.problem, v = S.viz;
    if (p.type === 'add') {
      var parts = [];
      if (countKeys(v.coloredA) || countKeys(v.coloredB)) parts.push('카운터 블록: A ' + countKeys(v.coloredA) + '/' + p.a + '칸, B ' + countKeys(v.coloredB) + '/' + p.b + '칸 색칠');
      if (v.jumps.length) parts.push('수직선: ' + v.jumps.length + '번 점프 (' + jumpsTally(v.jumps) + ')');
      return parts.length ? parts.join(' · ') : '아직 시각화 조작 기록이 없어요.';
    }
    if (p.type === 'sub') {
      var parts2 = [];
      var removed = Object.keys(v.onCells).filter(function (k) { return v.onCells[k]; }).length;
      if (removed) parts2.push('카운터 블록: ' + removed + '칸 떼어 냄 (' + (p.a - removed) + '/' + p.a + '칸 남음)');
      if (v.jumps.length) parts2.push('수직선: ' + v.jumps.length + '번 점프 (' + jumpsTally(v.jumps) + ')');
      return parts2.length ? parts2.join(' · ') : '아직 시각화 조작 기록이 없어요.';
    }
    if (p.type === 'fraction') {
      return '피자 ' + countKeys(v.filled) + '/' + p.den + '조각 채움 · 바 모델 ' + countKeys(v.bar) + '/' + p.den + '칸 채움';
    }
    var hlN = 0; for (var k in v.highlight) { if (v.highlight[k]) hlN++; }
    return '하이라이트한 문장 ' + hlN + '개 · ‘먼저!’ 표시: ' + (v.marked === null ? '없음' : (v.marked + 1) + '번 문장');
  }
  function jumpsTally(jumps) {
    var c = {};
    jumps.forEach(function (j) { var key = (j.step > 0 ? '+' : '') + j.step; c[key] = (c[key] || 0) + 1; });
    return Object.keys(c).map(function (k) { return k + ' ×' + c[k]; }).join(', ');
  }
  function answerDisplay() {
    var p = S.problem;
    if (p.type === 'add' || p.type === 'sub') return '내 답: ' + (S.answerStr || '(비어 있음)');
    if (p.type === 'fraction') return '내 답: 분자 ' + (S.answerNum || '?') + ' · 분모 ' + (S.answerDen || '?');
    return '내 답: ' + (S.viz.marked === null ? '(별 표시 없음)' : (S.viz.marked + 1) + '번 문장 — “' + p.sentences[S.viz.marked] + '”');
  }

  function viewPreview() {
    var p = S.problem;
    var und = S.understandChoice !== null ? p.understandOptions[S.understandChoice] : '(고르지 않음)';
    var whereTxt = S.guessWhere !== null ? ['아직 시작 전', '조금 풀었어', '거의 다 했어'][S.guessWhere] : '(고르지 않음)';
    var out = '<article class="stage-card">' +
      '<p class="stage-kicker">STEP 7 · PARENT REVIEW PREVIEW · 보호자 검토용 미리보기</p>' +
      '<h2 class="stage-title">보호자 검토용 과정 카드</h2>' +
      '<p class="stage-sub">아래 카드는 보호자가 아이의 풀이 과정을 검토하기 위한 <b>미리보기</b>예요. 실제로 보내지는 않습니다.</p>' +
      '<div class="preview-card" id="parentCard">' +
        '<span class="pv-watermark">PREVIEW ONLY</span>' +
        '<p class="pv-kicker">PARENT REVIEW PREVIEW · 보호자 검토용 미리보기</p>' +
        '<h2>오늘의 숙제 과정 카드</h2>' +
        '<span class="pv-label" id="hintUsedLabel">힌트 도움 받음 · 힌트 ' + S.hintsUsed + '단 사용</span>' +
        '<dl class="pv-list">' +
          '<div class="pv-item"><dt>숙제</dt><dd>' + esc(p.title) + ' · ' + esc(p.prompt) + (p.text ? '<br><span style="font-size:13.5px;color:#475569">' + esc(p.text) + '</span>' : '') + '</dd></div>' +
          '<div class="pv-item"><dt>이렇게 이해했어요</dt><dd>' + esc(und) + (S.understandNote ? ' — “' + esc(S.understandNote) + '”' : '') + '</dd></div>' +
          '<div class="pv-item"><dt>내 생각 (풀기 전)</dt><dd>' + esc(whereTxt) + (S.guessText ? ' · “' + esc(S.guessText) + '”' : '') + '</dd></div>' +
          '<div class="pv-item"><dt>직접 만져 본 기록</dt><dd>' + esc(vizSummary()) + '</dd></div>' +
          '<div class="pv-item"><dt>내 풀이</dt><dd>' + esc(answerDisplay()) + ' — “' + esc(S.reason || '(설명 비어 있음)') + '”</dd></div>' +
          '<div class="pv-item"><dt>스스로 확인</dt><dd>' + (S.checked && S.checked.ok ? '스스로 확인 완료! 정답을 맞혔어요.' : '아직 다시 생각해 보는 중이에요. 힌트와 시각화로 돌아가 다시 도전할 수 있어요.') + '</dd></div>' +
        '</dl>' +
        '<p class="pv-note">이름·학교·얼굴 정보는 이 카드에 없어요. 이번 체험은 이 기기 세션 안에서만 진행됐고 아무것도 저장·전송되지 않았어요.</p>' +
        '<p class="pv-preview-note"><strong>Preview only — No data sent to parents or teachers</strong></p>' +
      '</div>' +
      '<p class="no-send-note">🔒 보호자·교사 전송 기능은 이 시제품에서 꺼져 있어요(별도 승인·보호자 동의 후 단계). 이 화면에는 발송 버튼이 없습니다.</p>' +
      '<div class="actions-row">' +
        '<button type="button" class="btn-ghost" id="previewBack">← 내 설명으로</button>' +
        '<button type="button" class="btn-primary" id="previewHome">다른 숙제 하기 🏠</button>' +
      '</div>' +
    '</article>';
    return out;
  }

  /* ============================================================
     BIND per step
     ============================================================ */
  function bindStep() {
    $$('.btn-read', elStage).forEach(function (btn) {
      btn.addEventListener('click', function () {
        Sound.tap();
        Speech.speak(readTexts[Number(btn.getAttribute('data-read-idx'))] || '');
      });
    });

    if (S.step === 2) {
      $$('.und-opt', elStage).forEach(function (btn) {
        btn.addEventListener('click', function () {
          S.understandChoice = Number(btn.getAttribute('data-und'));
          S.understandNote = ($('#undNote') ? $('#undNote').value : S.understandNote).trim();
          Sound.pick();
          renderPlay();
        });
      });
      var undNote = $('#undNote', elStage);
      if (undNote) undNote.addEventListener('input', function () { S.understandNote = undNote.value; });
      var undNext = $('#undNext', elStage);
      if (undNext) undNext.addEventListener('click', function () {
        if (S.understandChoice === null) return;
        S.understandNote = ($('#undNote') ? $('#undNote').value : '').trim();
        Sound.next(); goStep(3);
      });
    }

    if (S.step === 3) {
      $$('.where-opt', elStage).forEach(function (btn) {
        btn.addEventListener('click', function () {
          S.guessWhere = Number(btn.getAttribute('data-where'));
          S.guessText = ($('#guessText') ? $('#guessText').value : S.guessText).trim();
          Sound.pick();
          renderPlay();
        });
      });
      var gtxt = $('#guessText', elStage);
      if (gtxt) gtxt.addEventListener('input', function () { S.guessText = gtxt.value; });
      var gnext = $('#guessNext', elStage);
      if (gnext) gnext.addEventListener('click', function () {
        if (S.guessWhere === null) return;
        S.guessText = ($('#guessText') ? $('#guessText').value : '').trim();
        Sound.next(); goStep(4);
      });
    }

    if (S.step === 4) {
      $$('.hint-reveal', elStage).forEach(function (btn) {
        btn.addEventListener('click', function () {
          var i = Number(btn.getAttribute('data-reveal'));
          if (i === S.hintsUsed) { S.hintsUsed = i + 1; Sound.pick(); renderPlay(); }
        });
      });
      var hnext = $('#hintNext', elStage);
      if (hnext) hnext.addEventListener('click', function () {
        if (S.hintsUsed < 1) return;
        Sound.next(); goStep(5);
      });
    }

    if (S.step === 5) {
      $$('.viz-tab', elStage).forEach(function (tab) {
        tab.addEventListener('click', function () {
          S.viz.tab = tab.getAttribute('data-tab');
          Sound.tap();
          renderPlay();
        });
      });
      renderVizBox();
      var vnext = $('#vizNext', elStage);
      if (vnext) vnext.addEventListener('click', function () { Sound.next(); goStep(6); });
    }

    if (S.step === 6) {
      var ai = $('#ansInput', elStage); if (ai) ai.addEventListener('input', function () { S.answerStr = ai.value; });
      var an = $('#ansNum', elStage); if (an) an.addEventListener('input', function () { S.answerNum = an.value; });
      var ad = $('#ansDen', elStage); if (ad) ad.addEventListener('input', function () { S.answerDen = ad.value; });
      var ri = $('#reasonInput', elStage); if (ri) ri.addEventListener('input', function () { S.reason = ri.value; });
      var cbtn = $('#checkBtn', elStage);
      if (cbtn) cbtn.addEventListener('click', runCheck);
      var eback = $('#explainBack', elStage);
      if (eback) eback.addEventListener('click', function () { Sound.tap(); goStep(5); });
      var rHints = $('#retryHints', elStage);
      if (rHints) rHints.addEventListener('click', function () { Sound.tap(); goStep(4); });
      var rViz = $('#retryViz', elStage);
      if (rViz) rViz.addEventListener('click', function () { Sound.tap(); goStep(5); });
      var toPrev = $('#toPreview', elStage);
      if (toPrev) toPrev.addEventListener('click', function () { if (S.checked === null) return; Sound.next(); goStep(7); });
    }

    if (S.step === 7) {
      var pback = $('#previewBack', elStage);
      if (pback) pback.addEventListener('click', function () { Sound.tap(); goStep(6); });
      var phome = $('#previewHome', elStage);
      if (phome) phome.addEventListener('click', function () { Sound.next(); showHome(); });
      confettiOnCard();
    }
  }

  function confettiOnCard() {
    var host = $('#parentCard', elStage);
    if (!host) return;
    var colors = ['#FFD966', '#FF8A7A', '#5CCB94', '#7CC9F5', '#DCD4FF'];
    for (var i = 0; i < 16; i++) {
      var p = document.createElement('span');
      p.className = 'confetti-piece';
      p.style.left = (6 + Math.random() * 88) + '%';
      p.style.top = '-12px';
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = (Math.random() * 0.5) + 's';
      host.appendChild(p);
    }
  }

  /* ============================================================
     GLOBAL CONTROLS
     ============================================================ */
  var soundBtn = $('#soundBtn');
  soundBtn.addEventListener('click', function () {
    Sound.on = !Sound.on;
    soundBtn.setAttribute('aria-pressed', Sound.on ? 'true' : 'false');
    soundBtn.textContent = Sound.on ? '🔊 소리 켜짐' : '🔇 소리 꺼짐';
    if (Sound.on) Sound.pick();
  });
  $('#newBtn').addEventListener('click', function () { Sound.tap(); showHome(); });
  $('#backHomeBtn').addEventListener('click', function () { Sound.tap(); showHome(); });

  /* expose for QA */
  window.__EGGMONG_HW = {
    version: VERSION,
    samples: SAMPLES.map(function (s) { return s.id; }),
    getState: function () { return S ? JSON.parse(JSON.stringify({ step: S.step, problem: S.problem, hintsUsed: S.hintsUsed, checked: S.checked, viz: { tab: S.viz.tab, marked: S.viz.marked } })) : null; }
  };

  /* boot */
  renderHome();
})();
