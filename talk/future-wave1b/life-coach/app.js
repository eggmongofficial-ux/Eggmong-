/* ============================================================
   EGGMONG AI LIFE COACH — script-based internal test prototype (Wave 1B)
   - 6 habit plays: Candy & Teeth · Bedtime · Balanced Meal · Veggies · Brushing · Exercise
   - Every line is a pre-written script. No generative AI, no network requests.
   - Local storage keeps ONLY today's completion counts (no free text).
   ============================================================ */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var esc = function (s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };

  var VERSION = '1.0.0';
  var STORE_KEY = 'eggmong.lifecoach.v1';
  var CHARS_BASE = '../assets/chars/char-';

  /* ============================================================
     SOUND — tiny Web Audio synth (no audio files, no external URLs)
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
      dur = dur || 0.12; type = type || 'sine'; when = when || 0; gain = gain || 0.16;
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
      } catch (e) { /* audio is a bonus, never break the UI */ }
    },
    tap: function () { this.tone(520, 0.07, 'triangle', 0, 0.11); },
    pick: function () { this.tone(660, 0.08, 'triangle', 0, 0.13); this.tone(880, 0.1, 'triangle', 0.07, 0.11); },
    next: function () { this.tone(440, 0.08, 'sine', 0, 0.1); },
    tick: function () { this.tone(880, 0.04, 'square', 0, 0.045); },
    sproing: function () { this.tone(320, 0.14, 'sine', 0, 0.1); this.tone(520, 0.16, 'sine', 0.06, 0.08); },
    success: function () { var s = [523, 659, 784, 1047]; for (var i = 0; i < s.length; i++) this.tone(s[i], 0.2, 'triangle', i * 0.09, 0.13); },
    sparkle: function () { var s = [1318, 1568, 2093]; for (var i = 0; i < s.length; i++) this.tone(s[i], 0.1, 'sine', i * 0.05, 0.06); }
  };

  /* ============================================================
     SPEECH — device speechSynthesis only (no network by our code)
     ============================================================ */
  var Speech = {
    speak: function (text) {
      try {
        if (!('speechSynthesis' in window) || typeof window.SpeechSynthesisUtterance !== 'function') return false;
        window.speechSynthesis.cancel();
        var u = new window.SpeechSynthesisUtterance(String(text));
        var voices = [];
        try { voices = window.speechSynthesis.getVoices() || []; } catch (e) { voices = []; }
        var ko = null;
        for (var i = 0; i < voices.length; i++) { if (/^ko([-_]|$)/i.test(voices[i].lang || '')) { ko = voices[i]; break; } }
        u.lang = 'ko-KR';
        if (ko) { try { u.voice = ko; } catch (e) { /* voice object not assignable on some devices */ } }
        u.rate = 0.95; u.pitch = 1.08;
        u.volume = Math.max(0, Math.min(1, Sound.vol));
        window.speechSynthesis.speak(u);
        return true;
      } catch (e) { return false; }
    }
  };

  /* ============================================================
     LOCAL STORE — counts only, today only, this device only
     ============================================================ */
  function todayStr() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function emptyStore() { return { date: todayStr(), counts: {}, total: 0 }; }
  function loadStore() {
    var base = emptyStore();
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) return base;
      var o = JSON.parse(raw);
      if (!o || o.date !== base.date || typeof o.counts !== 'object' || !o.counts) return base;
      var total = 0;
      for (var i = 0; i < HABITS.length; i++) {
        var id = HABITS[i].id;
        var c = Number(o.counts[id]);
        if (c > 0) { base.counts[id] = 1; total += 1; }
      }
      base.total = total;
      return base;
    } catch (e) { return base; }
  }
  function saveStore(store) {
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) { /* private mode etc. */ }
  }
  function clearStore() {
    try { window.localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
  }

  /* ============================================================
     HABIT SCRIPTS (fixed, expert-review-pending: EMO-GATE-01)
     ============================================================ */
  var HABITS = [
    {
      id: 'candy', en: 'Candy & Teeth', ko: '캔디와 치아', emoji: '🍬', tint: '#FFDAD3',
      buddy: 'bemong', buddyName: '베몽',
      goal: '단 음식이 이를 어떻게 만지는지 알고, 달콤한 뒤의 작은 실천을 골라요.',
      storyIntro: '베몽이 주머니에서 달콤한 사탕을 하나 꺼냈어. “냠냠, 달콤해!” 사탕을 먹으면 입속에 달콤함이 잠깐 남아. 그 달콤함을 좋아하는 아주 작은 이웃들이 빈둥빈둥 깨어날 수 있단다. 양치와 물은 그 작은 이웃들을 조용히 보내 주는 방법이야.',
      branchPrompt: '사탕을 다 먹은 베몽! 우리 지금 무엇을 먼저 해 볼까?',
      branches: [
        { emoji: '💧', label: '물 한 모금 마셔 보기', text: '베몽이 물을 꿀꺽! 입속이 반짝반짝 개운해졌어. 달콤함이 남은 곳을 물이 살짝 씻어 줬어.' },
        { emoji: '🪥', label: '양치하러 가기', text: '베몽이 칫솔을 들고 욕실로 출동! 이와 이 사이를 부드럽게 닦으면 작은 이웃들도 조용해진단다.' },
        { emoji: '🔢', label: '오늘 먹은 사탕 수 세어 보기', text: '베몽이 손가락으로 하나, 둘! 오늘 먹은 만큼을 세어 보니 내일은 어떻게 먹을지도 생각나겠어.' }
      ],
      storyEnd: '어떤 방법을 골라도 괜찮아! 작은 실천 하나가 이를 반짝이게 해 준단다.',
      vizType: 'candy',
      vizRead: '사탕을 먹은 직후, 입속에는 달콤함이 남아요. 작은 이웃들이 깨어날 수 있어요. 물을 마시고 양치를 하면 작은 이웃들이 스르르 조용해져요.',
      vizCaption: '장면을 하나씩 넘겨 보며 달콤함이 스르르 조용해지는 모습을 봐요.',
      choices: ['지금 양치하기', '물 한 모금 마시고 나중에 양치하기', '오늘 먹은 단 음식 수 세어 보기'],
      choicePrompt: '오늘은 어떤 방법을 골라 볼까? 어떤 걸 골라도 괜찮아.',
      missionTitle: '달콤한 뒤 물 한 모금',
      missionSteps: ['단 음식을 먹은 뒤 물을 한 모금 마셔요.', '오늘 양치를 한 번 더 해요(보호자와 2분).', '한 일을 ‘했어요’로 스스로 체크해요.']
    },
    {
      id: 'bedtime', en: 'Bedtime', ko: '일찍 자는 습관', emoji: '🌙', tint: '#DCD4FF',
      buddy: 'byeolsarang', buddyName: '별사랑',
      goal: '잠이 오늘 배운 것을 정리하는 시간임을 알고, 잠자리 약속 하나를 골라요.',
      storyIntro: '별사랑이 밤하늘에 별을 하나씩 켜고 있어. 밤이 오면 우리 뇌 속 작은 사서가 오늘 놀고 배운 것을 책처럼 정리한단다. 잠자리에 일찍 들면 그 정리 시간이 넉넉해져.',
      branchPrompt: '잠자리로 가는 밤, 별사랑과 무엇을 먼저 해 볼까?',
      branches: [
        { emoji: '📖', label: '이야기 한 편 듣기', text: '별사랑이 오늘의 이야기를 읽어 줘. 이야기가 끝나면 눈이 스르르 감길 거야.' },
        { emoji: '💡', label: '조명 낮추기', text: '방 안 불을 노랗게 낮추면 밤하늘이 천천히 찾아와. 별사랑이 별을 하나 켰어.' },
        { emoji: '🎒', label: '내일 준비 2분 먼저 하기', text: '내일 입을 옷과 가방을 미리 준비! 아침이 훨씬 가벼워진단다.' }
      ],
      storyEnd: '잠은 오늘의 이야기를 차곡차곡 정리하는 시간이야. 잘 자, 내일 만나!',
      vizType: 'bedtime',
      vizRead: '잠자리 시간을 정해 볼까요? 시간을 움직이면 달이 올라가고 별이 하나씩 켜져요. 잠자리 출발을 누르면 밤하늘이 천천히 찾아와요.',
      vizCaption: '시계를 움직여 잠자리 시간을 정하고, ‘잠자리 출발’을 눌러 봐요.',
      choices: ['이야기 1편 듣고 자기', '조명 낮추고 자기', '내일 준비를 2분 먼저 하기'],
      choicePrompt: '오늘 밤의 잠자리 약속으로 어떤 걸 골라 볼까?',
      missionTitle: '오늘의 잠자리 약속 1개',
      missionSteps: ['내가 고른 약속을 보호자에게 말해요.', '잠자리 시간 5분 전에 기기를 내려놓아요.', '오늘 약속을 ‘했어요’로 체크해요.']
    },
    {
      id: 'meal', en: 'Balanced Meal', ko: '균형 잡힌 식사', emoji: '🍽️', tint: '#FFF1BF',
      buddy: 'qumong', buddyName: '큐몽',
      goal: '여러 색의 음식이 하는 서로 다른 일을 알고, 내 접시에 한 가지 색을 더해 봐요.',
      storyIntro: '큐몽이 식탁에 예쁜 접시를 놓았어. 초록·빨강·노랑·흰색·갈색 친구들이 접시 위에서 서로 다른 일을 한단다. 어떤 친구는 씩씩한 힘을 주고, 어떤 친구는 튼튼한 뼈를 도와줘.',
      branchPrompt: '오늘 내 접시에 어떤 친구가 있었을까? 큐몽과 함께 살펴볼까?',
      branches: [
        { emoji: '🥬', label: '초록 친구 찾기', text: '초록 친구는 잎사귀처럼 싱그러워. 접시에 초록이 하나 있으면 산처럼 상쾌한 기운이 돌아.' },
        { emoji: '🍅', label: '빨강 친구 찾기', text: '빨강 친구는 반짝반짝 토마토 같아. 접시가 한결 환해졌어.' },
        { emoji: '🌽', label: '노랑 친구 찾기', text: '노랑 친구는 옥수수처럼 알알이 귀여워. 접시가 햇살처럼 밝아졌어.' }
      ],
      storyEnd: '색마다 하는 일이 조금씩 달라. 오늘 접시에 어떤 색이 있었는지 같이 세어 보자!',
      vizType: 'meal',
      vizRead: '접시에 오늘 먹은 색깔 친구들을 하나씩 올려 봐요. 같은 색은 여러 번 올려도 한 가지 색으로 세어요. 몇 가지 색이 모였는지 함께 세어 봐요.',
      vizCaption: '색깔 칩을 눌러 접시에 올려 봐요. 어떤 색이든 환영이에요!',
      choices: ['오늘 접시 색을 세어 보기', '내일 접시에 한 가지 색 더하기', '새 음식 이름 1개 말해 보기'],
      choicePrompt: '오늘은 어떤 걸 해 볼까? 먹는 건 천천히, 즐겁게!',
      missionTitle: '내 접시 색 3가지',
      missionSteps: ['오늘 한 끼 접시에서 색 3가지를 세어요.', '하나 더해 보고 싶은 색을 1개 말해요.', '했어요로 체크해요.']
    },
    {
      id: 'veggies', en: 'Veggies', ko: '채소 친구', emoji: '🥦', tint: '#B9F0D1',
      buddy: 'jjamong', buddyName: '짜몽',
      goal: '채소를 먹어야 한다는 잔소리 없이 색·모양·냄새·소리로 먼저 만나 봐요.',
      storyIntro: '짜몽이 장바구니에서 초록 나무를 발견했어. “어? 이건 작은 숲이야!” 브로콜리는 작은 나무 같고, 당근은 주황색 탐정 같단다. 채소 친구들은 몸을 돕는 작은 힘을 품고 있어.',
      branchPrompt: '오늘은 어떤 채소 친구를 먼저 만나 볼까?',
      branches: [
        { emoji: '🥦', label: '브로콜리', text: '브로콜리는 동글동글 작은 숲! 초록 나무 같아.' },
        { emoji: '🥕', label: '당근', text: '당근은 길쭉길쭉 주황색 탐정! 아삭 소리가 잘 나.' },
        { emoji: '🍅', label: '토마토', text: '토마토는 반질반질 빨간 공! 새콤달콤 물기가 많아.' }
      ],
      storyEnd: '먹기 전에 만져 보고, 냄새 맡고, 이름을 불러 주는 것부터 해 볼래? 어떤 반응이든 괜찮아!',
      vizType: 'veggies',
      vizRead: '채소 카드를 하나씩 눌러 봐요. 만지면 어떤 느낌인지, 냄새는 어떤지, 소리는 어떤지 알려 줘요. 마음에 드는 친구만 골라도 괜찮아요.',
      vizCaption: '카드를 눌러 채소 친구를 만나 보세요. 먹지 않아도 괜찮아요!',
      choices: ['오늘 새 채소 1개 만져 보기', '냄새 맡아 보기', '한 입 맛보기(원하면)'],
      choicePrompt: '오늘 채소 친구에게 어떤 인사를 해 볼까?',
      missionTitle: '채소 친구와 인사하기',
      missionSteps: ['오늘 채소 1개를 골라요.', '만지기·냄새 맡기·한 입 중 하나를 해요.', '어땠는지 한 낱말로 말해요(‘아삭’, ‘싫어’, ‘괜찮아’).']
    },
    {
      id: 'brushing', en: 'Brushing', ko: '양치 탐험', emoji: '🪥', tint: '#BFE8FF',
      buddy: 'eggmong', buddyName: '에그몽',
      goal: '2분 양치를 놀이처럼 함께 하고, 네 구역을 차례로 닦아요.',
      storyIntro: '에그몽이 탐정 모자를 쓰고 양치 탐정이 됐어! 입속에는 위·아래, 앞·뒤 네 구역이 있어. 양치 탐정은 한 구역씩 30초! 노래가 끝날 때까지 네 구역을 모두 돌면 2분이 완성돼.',
      branchPrompt: '양치 탐정 에그몽과 어떤 방법으로 닦아 볼까?',
      branches: [
        { emoji: '🎵', label: '노래 듣고 양치하기', text: '통통통! 신나는 노래가 나와. 노래를 따라 흥얼거리며 닦으면 2분이 금방이야.' },
        { emoji: '👪', label: '보호자와 함께 2분 양치', text: '보호자와 마주 보고 하나, 둘! 같이 닦으면 더 즐거워.' },
        { emoji: '🪞', label: '혼자 척척 양치하기', text: '거울을 보며 네 구역을 하나씩! 에그몽이 옆에서 응원해.' }
      ],
      storyEnd: '한 구역에 30초씩, 네 구역이면 꼭 2분! 준비됐으면 타이머를 눌러 볼까?',
      vizType: 'timer',
      vizRead: '양치 타이머예요. 시작을 누르면 한 구역에 30초씩, 네 구역이 차례로 켜져요. 네 구역을 다 돌면 2분이 완성돼요.',
      vizCaption: '시작을 누르고, 불이 켜진 구역을 30초씩 닦아요. 잠시 멈춰도 괜찮아요.',
      choices: ['지금 양치하기', '노래 듣고 양치하기', '보호자와 함께 2분 양치'],
      choicePrompt: '오늘은 어떤 양치 탐정 작전을 골라 볼까?',
      missionTitle: '오늘 2분 양치',
      missionSteps: ['칫솔에 치약을 짜요(보호자와).', '타이머를 누르고 네 구역을 차례로 닦아요.', '아침·저녁 양치를 ‘했어요’로 체크해요.']
    },
    {
      id: 'exercise', en: 'Exercise', ko: '신나는 몸 움직임', emoji: '🤸', tint: '#FFDAD3',
      buddy: 'raramong', buddyName: '라라몽',
      goal: '운동을 재미있는 몸 놀이로 경험하고, 오늘의 움직임을 스스로 골라요.',
      storyIntro: '라라몽이 음악을 틀었어! 몸은 뛰고, 늘리고, 춤추는 걸 좋아한단다. 쥐가 나거나 숨이 차면 잠깐 쉬어도 괜찮아. 오늘은 네가 좋아하는 몸 놀이를 하나 골라 볼까?',
      branchPrompt: '라라몽과 첫 동작은 무엇으로 해 볼까?',
      branches: [
        { emoji: '🐰', label: '제자리 점프', text: '라라몽이 함께 폴짝! 무릎을 살짝 굽혔다가 가볍게 뛰어 올라.' },
        { emoji: '🙆', label: '팔 위로 뻗기', text: '라라몽이 기지개! 팔을 하늘로 쭉 뻗으면 몸이 길어지는 느낌.' },
        { emoji: '🎵', label: '엉덩이 흔들기', text: '라라몽이 음악에 맞춰 흔들흔들! 어깨도 같이 들썩.' }
      ],
      storyEnd: '10초 미니 몸 놀이로 몸을 깨워 볼까? 준비됐으면 시작을 눌러!',
      vizType: 'jump',
      vizRead: '몸 놀이를 시작해요. 하나, 둘, 셋 하고 세면 10초 동안 점프 버튼을 눌러 폴짝폴짝 뛰어 봐요. 숨이 차면 잠깐 쉬어도 괜찮아요.',
      vizCaption: '시작 → 3·2·1 → 10초 동안 ‘점프!’를 눌러요. 쉬고 싶으면 멈춰도 돼요.',
      choices: ['실내 5분 춤', '가족과 공 던지기', '공원 10분 걷기'],
      choicePrompt: '오늘 해 보고 싶은 몸 놀이는 무엇이야?',
      missionTitle: '오늘 10분 몸 움직이기',
      missionSteps: ['내가 고른 놀이를 정해요.', '10분(작은 아이는 5분) 몸을 움직여요.', '어땠는지 한 낱말로 말해요.']
    }
  ];
  var HABIT_BY_ID = {};
  HABITS.forEach(function (h) { HABIT_BY_ID[h.id] = h; });

  /* ============================================================
     STATE
     ============================================================ */
  var state = null;      // { habit, step, branchIdx, choiceIdx, missionChecks, completed }
  var cleanups = [];     // timer cleanups for the current habit screen
  var readTexts = [];    // per-render read-aloud strings
  var resetArmTimer = null;

  function runCleanups() {
    for (var i = 0; i < cleanups.length; i++) { try { cleanups[i](); } catch (e) { /* ignore */ } }
    cleanups = [];
  }

  function addRead(text) {
    readTexts.push(String(text));
    return readTexts.length - 1;
  }
  function readBtn(text, cls) {
    var idx = addRead(text);
    return '<button type="button" class="btn-read ' + (cls || '') + '" data-read-idx="' + idx + '">🔊 읽어 주기</button>';
  }

  /* ============================================================
     HOME
     ============================================================ */
  var elHome = $('#screen-home');
  var elHabit = $('#screen-habit');
  var elStage = $('#habitStage');
  var elGrid = $('#habitGrid');
  var elTrail = $('#stepTrail');
  var elTodayNote = $('#todayNote');
  var elResetBtn = $('#resetBtn');

  function showHome() {
    runCleanups();
    state = null;
    elHabit.hidden = true;
    elHome.hidden = false;
    renderHome();
    window.scrollTo(0, 0);
  }

  function renderHome() {
    var store = loadStore();
    if (store.total > 0) {
      elTodayNote.textContent = '오늘의 작은 실천 ' + store.total + '개 · 기록은 이 기기 안에만 저장돼요';
    } else {
      elTodayNote.textContent = '오늘의 첫 실천을 골라 볼까요? 기록은 이 기기 안에만 저장돼요';
    }
    var html = '';
    for (var i = 0; i < HABITS.length; i++) {
      var h = HABITS[i];
      var done = !!store.counts[h.id];
      html += '' +
        '<button type="button" class="habit-card" data-habit="' + h.id + '" aria-label="' + esc(h.ko + ' 놀이 시작') + '">' +
          '<span class="hc-art" style="background:' + h.tint + '">' +
            '<span aria-hidden="true">' + h.emoji + '</span>' +
            '<img src="' + CHARS_BASE + h.buddy + '.jpg" alt="" width="52" height="52" loading="lazy">' +
          '</span>' +
          '<span class="hc-body">' +
            '<span class="hc-en">' + esc(h.en) + '</span>' +
            '<span class="hc-ko">' + esc(h.ko) + '</span>' +
            '<span class="hc-goal">' + esc(h.goal) + '</span>' +
            '<span class="hc-foot">' +
              '<span class="hc-pill' + (done ? ' done' : '') + '">' + (done ? '⭐ 오늘 했어요' : '🌱 아직이에요') + '</span>' +
              '<span class="hc-pill">친구 ' + esc(h.buddyName) + '</span>' +
              '<span class="hc-go">놀러 가기 →</span>' +
            '</span>' +
          '</span>' +
        '</button>';
    }
    elGrid.innerHTML = html;
  }

  elGrid.addEventListener('click', function (ev) {
    var card = ev.target.closest ? ev.target.closest('.habit-card') : null;
    if (!card) return;
    Sound.pick();
    openHabit(card.getAttribute('data-habit'));
  });

  /* reset (two-tap arm, then clear) */
  elResetBtn.addEventListener('click', function () {
    Sound.tap();
    if (!elResetBtn.classList.contains('is-armed')) {
      elResetBtn.classList.add('is-armed');
      elResetBtn.textContent = '한 번 더 누르면 지워져요!';
      if (resetArmTimer) clearTimeout(resetArmTimer);
      resetArmTimer = setTimeout(function () {
        elResetBtn.classList.remove('is-armed');
        elResetBtn.textContent = '🧹 내 기록 지우기';
      }, 4000);
      return;
    }
    if (resetArmTimer) clearTimeout(resetArmTimer);
    clearStore();
    elResetBtn.classList.remove('is-armed');
    elResetBtn.textContent = '🧹 내 기록 지우기';
    Sound.next();
    renderHome();
  });

  /* ============================================================
     HABIT SCREEN — 4 steps: 0 story · 1 viz · 2 choice · 3 mission · 4 done
     ============================================================ */
  function openHabit(id) {
    var h = HABIT_BY_ID[id];
    if (!h) return;
    runCleanups();
    state = { habit: id, step: 0, branchIdx: null, choiceIdx: null, missionChecks: [false, false, false], completed: false };
    elHome.hidden = true;
    elHabit.hidden = false;
    renderHabit();
    window.scrollTo(0, 0);
  }

  function goStep(n) {
    if (!state) return;
    runCleanups();
    state.step = n;
    renderHabit();
    window.scrollTo(0, 0);
  }

  function updateTrail() {
    var items = $$('li', elTrail);
    items.forEach(function (li) {
      var s = Number(li.getAttribute('data-step'));
      li.classList.toggle('is-now', state.step === s);
      li.classList.toggle('is-done', state.step > s || state.step === 4);
    });
  }

  function buddyRow(h, text) {
    return '<div class="buddy-row">' +
      '<span class="buddy-avatar"><img src="' + CHARS_BASE + h.buddy + '.jpg" alt="' + esc(h.buddyName) + '" width="76" height="76"></span>' +
      '<div class="speech-bubble" role="status">' + text + '</div>' +
    '</div>';
  }

  function renderHabit() {
    if (!state) return;
    readTexts = [];
    var h = HABIT_BY_ID[state.habit];
    updateTrail();
    var html = '';
    if (state.step === 0) html = viewStory(h);
    else if (state.step === 1) html = viewViz(h);
    else if (state.step === 2) html = viewChoice(h);
    else if (state.step === 3) html = viewMission(h);
    else html = viewDone(h);
    elStage.innerHTML = html;
    if (state.step === 1) initViz(h);
    bindStage();
  }

  /* ---------- STEP 0: story with a branch choice ---------- */
  function viewStory(h) {
    var out = '<article class="stage-card">' +
      '<p class="stage-kicker">STEP 1 · 이야기 · STORY</p>' +
      '<div class="stage-head"><h2 class="stage-title">' + h.emoji + ' ' + esc(h.ko) + '</h2><span class="stage-tag">' + esc(h.en) + ' · 친구 ' + esc(h.buddyName) + '</span></div>' +
      buddyRow(h, esc(h.storyIntro));
    if (state.branchIdx === null) {
      out += '<p class="branch-note">👇 ' + esc(h.branchPrompt) + '</p><div class="branch-grid" role="group" aria-label="이야기 분기 선택">';
      for (var i = 0; i < h.branches.length; i++) {
        var b = h.branches[i];
        out += '<button type="button" class="opt-btn branch-opt" data-branch="' + i + '" aria-pressed="false"><span class="opt-emoji" aria-hidden="true">' + b.emoji + '</span><span>' + esc(b.label) + '</span></button>';
      }
      out += '</div>';
    } else {
      var chosen = h.branches[state.branchIdx];
      out += '<div class="branch-result" role="status"><span class="br-emoji" aria-hidden="true">' + chosen.emoji + '</span><span><strong>' + esc(chosen.label) + '</strong> — ' + esc(chosen.text) + '</span></div>';
      out += '<p class="story-text">' + esc(h.storyEnd) + '</p>';
      out += '<div class="actions-row">' + readBtn(h.storyIntro + ' ' + h.branchPrompt + ' ' + chosen.text + ' ' + h.storyEnd) +
        '<button type="button" class="btn-primary" id="storyNext">놀이로 가기 →</button></div>';
    }
    out += '</article>';
    return out;
  }

  /* ---------- STEP 1: visual play ---------- */
  function viewViz(h) {
    return '<article class="stage-card">' +
      '<p class="stage-kicker">STEP 2 · 놀이 · PLAY</p>' +
      '<div class="stage-head"><h2 class="stage-title">' + h.emoji + ' ' + esc(vizTitle(h)) + '</h2><span class="stage-tag">' + esc(h.en) + '</span></div>' +
      '<div id="vizBox" class="viz-box"></div>' +
      '<p class="viz-caption">' + esc(h.vizCaption) + '</p>' +
      '<div class="actions-row">' + readBtn(h.vizRead) + '<button type="button" class="btn-primary" id="vizNext">다음: 내 선택 고르기 →</button></div>' +
    '</article>';
  }
  function vizTitle(h) {
    if (h.vizType === 'candy') return '달콤함이 스르르';
    if (h.vizType === 'bedtime') return '밤하늘 시계';
    if (h.vizType === 'meal') return '오늘의 접시 색 세기';
    if (h.vizType === 'veggies') return '채소 친구 만나기';
    if (h.vizType === 'timer') return '양치 탐정 2분 타이머';
    return '10초 미니 몸 놀이';
  }

  /* ---------- STEP 2: kid's choice ---------- */
  function viewChoice(h) {
    var out = '<article class="stage-card">' +
      '<p class="stage-kicker">STEP 3 · 내 선택 · MY CHOICE</p>' +
      '<h2 class="stage-title">' + esc(h.choicePrompt) + '</h2>' +
      buddyRow(h, esc('무엇을 골라도 괜찮아. 네가 고른 걸 오늘 해 보자! 정하지 못했어도 괜찮아.'));
    out += '<div class="choice-grid" role="group" aria-label="선택 고르기">';
    for (var i = 0; i < h.choices.length; i++) {
      out += '<button type="button" class="opt-btn choice-opt' + (state.choiceIdx === i ? ' is-picked' : '') + '" data-choice="' + i + '" aria-pressed="' + (state.choiceIdx === i) + '"><span class="opt-emoji" aria-hidden="true">' + (i === 0 ? '🌟' : (i === 1 ? '💛' : '✨')) + '</span><span>' + esc(h.choices[i]) + '</span></button>';
    }
    out += '</div>';
    if (state.choiceIdx !== null) {
      out += '<div class="choice-summary" role="status">좋아! 오늘은 <strong>“' + esc(h.choices[state.choiceIdx]) + '”</strong>을 골랐어. 멋진 선택이야!</div>';
    } else {
      out += '<p class="hint-line">하나를 골라야 다음으로 넘어가요. 어떤 걸 골라도 괜찮아요.</p>';
    }
    out += '<div class="actions-row">' + readBtn(h.choicePrompt) +
      '<button type="button" class="btn-primary" id="choiceNext"' + (state.choiceIdx === null ? ' disabled' : '') + '>오늘의 미션 보기 →</button></div>';
    out += '</article>';
    return out;
  }

  /* ---------- STEP 3: today's mission ---------- */
  function viewMission(h) {
    var store = loadStore();
    var doneToday = !!store.counts[h.id];
    var checked = state.missionChecks.filter(Boolean).length;
    var out = '<article class="stage-card">' +
      '<p class="stage-kicker">STEP 4 · 오늘의 미션 · TODAY\'S MISSION</p>' +
      '<div class="stage-head"><h2 class="stage-title">🎯 ' + esc(h.missionTitle) + '</h2></div>' +
      buddyRow(h, esc('오늘 할 수 있는 만큼만 해 보자. 하나라도 해 냈다면 충분해. 못해도 괜찮아!'));
    out += '<div class="mission-card" role="group" aria-label="오늘의 실천 체크">';
    for (var i = 0; i < h.missionSteps.length; i++) {
      out += '<label class="mission-item"><input type="checkbox" class="mission-chk" data-chk="' + i + '"' + (state.missionChecks[i] ? ' checked' : '') + '><span>' + esc(h.missionSteps[i]) + '</span></label>';
    }
    out += '</div>';
    out += '<p class="mission-note">' + (doneToday ? '⭐ 오늘 이미 실천했어요! 한 번 더 해도 기록은 ‘오늘 1회’예요.' : '체크한 내용은 저장되지 않아요. <b>오늘 완료한 횟수 1개만</b> 이 기기 안에 저장돼요.') + '</p>';
    out += '<div class="actions-row">' + readBtn(h.missionTitle + '. ' + h.missionSteps.join(' ')) +
      '<button type="button" class="btn-primary" id="missionDone"' + (checked === 0 ? ' disabled' : '') + '>오늘 미션 남기기 ⭐</button>' +
      '<button type="button" class="btn-ghost" id="missionBack">← 내 선택으로</button></div>';
    out += '</article>';
    return out;
  }

  /* ---------- STEP 4: done ---------- */
  function viewDone(h) {
    var chosen = state.choiceIdx !== null ? h.choices[state.choiceIdx] : '';
    var out = '<article class="stage-card done-card" id="doneCard">' +
      '<p class="stage-kicker">TODAY\'S LITTLE STEP · 오늘의 작은 실천</p>' +
      '<div class="done-burst" aria-hidden="true">🎉</div>' +
      '<h2 class="done-title">' + esc(h.ko) + ' · 오늘의 실천 완성!</h2>' +
      buddyRow(h, esc('와, 해냈구나! 오늘 고른 약속: ' + chosen + '. 작은 실천 하나가 쌓여 가고 있어. 내일도 가볍게 만나!'));
      out += '<div class="done-record">⭐ 오늘의 실천 1회 · 이 기기 안에만 저장됐어요</div>' +
      '<p class="viz-caption">체크한 내용이나 적은 말은 저장하지 않았어요. 기록은 오늘 완료한 횟수뿐이에요.</p>' +
      '<div class="actions-row" style="justify-content:center">' +
        '<button type="button" class="btn-primary" id="doneHome">다른 습관 골라 보기 🏠</button>' +
        '<button type="button" class="btn-ghost" id="doneAgain">한 번 더 놀기 ↺</button>' +
      '</div>' +
      '<p class="mission-note">이 화면은 의학적 진단·치료가 아니에요. 걱정되는 점이 있으면 보호자와 함께 소아과·치과·영양·체육 전문가에게 물어보세요.</p>' +
    '</article>';
    return out;
  }

  /* ---------- stage event binding ---------- */
  function bindStage() {
    $$('.btn-read', elStage).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = Number(btn.getAttribute('data-read-idx'));
        Sound.tap();
        Speech.speak(readTexts[idx] || '');
      });
    });
    var branchBtns = $$('.branch-opt', elStage);
    branchBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.branchIdx = Number(btn.getAttribute('data-branch'));
        Sound.pick();
        renderHabit();
      });
    });
    var storyNext = $('#storyNext', elStage);
    if (storyNext) storyNext.addEventListener('click', function () { Sound.next(); goStep(1); });

    var vizNext = $('#vizNext', elStage);
    if (vizNext) vizNext.addEventListener('click', function () { Sound.next(); goStep(2); });

    var choiceOpts = $$('.choice-opt', elStage);
    choiceOpts.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.choiceIdx = Number(btn.getAttribute('data-choice'));
        Sound.pick();
        renderHabit();
      });
    });
    var choiceNext = $('#choiceNext', elStage);
    if (choiceNext) choiceNext.addEventListener('click', function () {
      if (state.choiceIdx === null) return;
      Sound.next(); goStep(3);
    });

    $$('.mission-chk', elStage).forEach(function (chk) {
      chk.addEventListener('change', function () {
        var i = Number(chk.getAttribute('data-chk'));
        state.missionChecks[i] = chk.checked;
        Sound.tap();
        var doneBtn = $('#missionDone', elStage);
        var any = state.missionChecks.filter(Boolean).length > 0;
        if (doneBtn) doneBtn.disabled = !any;
      });
    });
    var missionDone = $('#missionDone', elStage);
    if (missionDone) missionDone.addEventListener('click', function () {
      if (state.missionChecks.filter(Boolean).length === 0) return;
      var store = loadStore();
      store.counts[state.habit] = 1; // count only — max 1 per habit per day
      var total = 0;
      for (var i = 0; i < HABITS.length; i++) { if (store.counts[HABITS[i].id]) total += 1; }
      store.total = total;
      saveStore(store);
      state.completed = true;
      Sound.success();
      goStep(4);
      fireConfetti();
    });
    var missionBack = $('#missionBack', elStage);
    if (missionBack) missionBack.addEventListener('click', function () { Sound.tap(); goStep(2); });

    var doneHome = $('#doneHome', elStage);
    if (doneHome) doneHome.addEventListener('click', function () { Sound.next(); showHome(); });
    var doneAgain = $('#doneAgain', elStage);
    if (doneAgain) doneAgain.addEventListener('click', function () { Sound.next(); openHabit(state.habit); });
  }

  function fireConfetti() {
    var host = $('#doneCard', elStage);
    if (!host) return;
    var colors = ['#FFD966', '#FF8A7A', '#5CCB94', '#7CC9F5', '#DCD4FF'];
    for (var i = 0; i < 18; i++) {
      var p = document.createElement('span');
      p.className = 'confetti-piece';
      p.style.left = (6 + Math.random() * 88) + '%';
      p.style.top = '-10px';
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = (Math.random() * 0.5) + 's';
      host.appendChild(p);
    }
  }

  /* ============================================================
     VISUAL PLAY RENDERERS
     ============================================================ */
  function initViz(h) {
    var box = $('#vizBox');
    if (!box) return;
    if (h.vizType === 'candy') initCandy(box);
    else if (h.vizType === 'bedtime') initBedtime(box);
    else if (h.vizType === 'meal') initMeal(box);
    else if (h.vizType === 'veggies') initVeggies(box);
    else if (h.vizType === 'timer') initTimer(box);
    else if (h.vizType === 'jump') initJump(box);
  }

  function sparkleLayer(n) {
    var s = '<div class="sparkle-layer" aria-hidden="true">';
    var glyphs = ['✨', '⭐', '✦', '✨', '⭐', '✦'];
    for (var i = 0; i < n; i++) {
      s += '<span class="spark" style="left:' + (8 + (i * 47) % 84) + '%;top:' + (8 + (i * 29) % 70) + '%;animation-delay:' + ((i % 6) * 0.22) + 's">' + glyphs[i % glyphs.length] + '</span>';
    }
    return s + '</div>';
  }
  function bubbleLayer(n) {
    var s = '<div class="sparkle-layer" aria-hidden="true">';
    for (var i = 0; i < n; i++) {
      s += '<span class="bubble b' + (1 + (i % 3)) + '" style="left:' + (6 + (i * 31) % 86) + '%;animation-delay:' + ((i % 5) * 0.5) + 's"></span>';
    }
    return s + '</div>';
  }

  /* ----- 1) Candy & Teeth: 3 scenes tap-through ----- */
  function initCandy(box) {
    var scenes = [
      { emoji: '🍬', title: '1. 사탕을 먹은 직후', text: '입속에 달콤함이 잠깐 남아 있어요. 이가 살짝 따뜻한 느낌이에요.', art: '<div class="teeth-row"><span class="tooth warm"></span><span class="tooth warm"></span><span class="tooth warm"></span><span class="tooth warm"></span></div>' + '<div class="teeth-row" style="font-size:13px;color:#475569">달콤함이 남은 이</div>', layer: 'bubbles' },
      { emoji: '🫧', title: '2. 작은 이웃이 깨어나요', text: '달콤함을 좋아하는 아주 작은 이웃들이 빈둥빈둥 모습을 보여요. 나쁜 친구가 아니라, 이를 잘 챙기라고 알려 주는 신호란다.', art: '<div class="teeth-row"><span class="tooth warm"></span><span class="tooth warm"></span><span class="tooth warm"></span><span class="tooth warm"></span></div><div class="teeth-row" aria-hidden="true"><span class="mini-sprite">•ᴗ•</span><span class="mini-sprite" style="animation-delay:.3s">•ᴗ•</span><span class="mini-sprite" style="animation-delay:.6s">•ᴗ•</span></div>', layer: 'sparkles' },
      { emoji: '💧🪥', title: '3. 물과 양치로 스르르', text: '물을 한 모금, 그리고 양치! 작은 이웃들이 조용히 물러나고 이가 반짝반짝 깨끗해졌어요.', art: '<div class="teeth-row"><span class="tooth clean"></span><span class="tooth clean"></span><span class="tooth clean"></span><span class="tooth clean"></span></div><div class="teeth-row" style="font-size:13px;color:#475569">반짝반짝 깨끗한 이</div>', layer: 'sparkles' }
    ];
    var idx = 0;
    box.innerHTML = '<div id="candyArt" class="candy-scene"></div>' +
      '<div class="scene-dots" id="sceneDots" aria-hidden="true"></div>' +
      '<div class="actions-row" style="justify-content:center"><button type="button" class="btn-primary" id="sceneNext">다음 장면 →</button></div>';
    var art = $('#candyArt', box), dots = $('#sceneDots', box), nextBtn = $('#sceneNext', box);
    function draw() {
      var sc = scenes[idx];
      art.innerHTML = (sc.layer === 'bubbles' ? bubbleLayer(7) : sparkleLayer(6)) +
        '<span class="viz-big-emoji" aria-hidden="true">' + sc.emoji + '</span>' +
        sc.art +
        '<div class="viz-scene-title">' + sc.title + '</div>' +
        '<div class="viz-scene-text">' + sc.text + '</div>';
      var d = '';
      for (var i = 0; i < scenes.length; i++) d += '<span class="' + (i === idx ? 'on' : '') + '"></span>';
      dots.innerHTML = d;
      nextBtn.textContent = idx < scenes.length - 1 ? '다음 장면 →' : '처음부터 다시 보기 ↺';
    }
    nextBtn.addEventListener('click', function () {
      idx = (idx + 1) % scenes.length;
      Sound.sparkle();
      draw();
    });
    draw();
  }

  /* ----- 2) Bedtime: night sky clock ----- */
  function initBedtime(box) {
    box.innerHTML = '<div class="night-sky" id="nightSky">' +
        '<span class="night-moon" id="nightMoon" aria-hidden="true">🌙</span>' +
        (function () {
          var s = '', pos = [[14, 12], [30, 8], [46, 16], [62, 9], [76, 18], [86, 36], [22, 34]];
          for (var i = 0; i < 7; i++) s += '<span class="night-star" data-star="' + i + '" style="left:' + pos[i][0] + '%;top:' + pos[i][1] + '%;" aria-hidden="true">⭐</span>';
          return s;
        })() +
        '<div class="night-note" id="nightNote">잠자리 시간을 정해 볼까요?</div>' +
        '<div class="shelf-row" id="shelfRow" aria-hidden="true"><span>📚</span><span>📖</span><span>🧸</span><span>🛏️</span></div>' +
      '</div>' +
      '<div class="slider-wrap">' +
        '<input type="range" id="bedSlider" min="0" max="6" step="1" value="2" aria-label="잠자리 시간 정하기">' +
        '<div class="slider-ticks"><span>7:00</span><span>8:00</span><span>9:00</span><span>10:00</span></div>' +
      '</div>' +
      '<div style="text-align:center"><span class="viz-counter">🕘 잠자리 시간: <b id="bedTime">20:00</b></span><span class="viz-counter">⭐ 켜진 별: <b id="bedStars">3</b>개</span></div>' +
      '<div class="actions-row" style="justify-content:center"><button type="button" class="btn-primary" id="bedGo">🛏️ 잠자리 출발!</button></div>';
    var slider = $('#bedSlider', box), moon = $('#nightMoon', box), note = $('#nightNote', box), timeEl = $('#bedTime', box), starsEl = $('#bedStars', box);
    var started = false;
    function minutesOf(v) { return 19 * 60 + v * 30; }
    function fmt(m) { return Math.floor(m / 60) + ':' + pad(m % 60); }
    function apply(v, go) {
      var mins = minutesOf(v);
      timeEl.textContent = fmt(mins);
      var lit = Math.min(7, 1 + v);
      starsEl.textContent = String(lit);
      $$('.night-star', box).forEach(function (st) { st.classList.toggle('lit', Number(st.getAttribute('data-star')) < lit); });
      // moon climbs from lower-left to upper-right as the night goes on
      var p = v / 6;
      moon.style.left = (10 + p * 66) + '%';
      moon.style.top = (44 - p * 38) + '%';
      if (go) {
        $$('#shelfRow span', box).forEach(function (sp, i) { sp.classList.toggle('on', i <= v); });
        note.textContent = fmt(mins) + ' — 달이 올라가고 별이 하나 둘 켜져요. 밤하늘이 오늘 이야기를 정리할 준비를 해요.';
        Sound.sparkle();
      } else if (started) {
        note.textContent = fmt(mins) + ' — 별이 ' + lit + '개 켜졌어요. 이제 ‘잠자리 출발’을 눌러 볼까요?';
      }
    }
    slider.addEventListener('input', function () { started = true; Sound.tap(); apply(Number(slider.value), false); });
    $('#bedGo', box).addEventListener('click', function () {
      started = true;
      apply(Number(slider.value), true);
    });
    apply(2, false);
    note.textContent = '잠자리 시간을 정해 볼까요?';
  }

  /* ----- 3) Meal plate: color chips ----- */
  function initMeal(box) {
    var foods = [
      { name: '초록', color: '#5CCB94', emoji: '🥬', food: '시금치' },
      { name: '빨강', color: '#FF8A7A', emoji: '🍅', food: '토마토' },
      { name: '노랑', color: '#FFD966', emoji: '🌽', food: '옥수수' },
      { name: '흰색', color: '#F8FAFC', emoji: '🍚', food: '쌀밥' },
      { name: '갈색', color: '#B98B5E', emoji: '🍄', food: '버섯' }
    ];
    var spots = [[38, 20], [66, 30], [68, 62], [36, 66], [50, 43]];
    var active = [false, false, false, false, false];
    var html = '<div class="plate-wrap"><div class="plate" id="plate" aria-label="오늘의 접시">';
    for (var i = 0; i < foods.length; i++) {
      html += '<span class="food-dot" data-dot="' + i + '" style="left:' + spots[i][0] + '%;top:' + spots[i][1] + '%;border-color:#1E293B;background:' + foods[i].color + ';display:none" aria-hidden="true">' + foods[i].emoji + '</span>';
    }
    html += '</div><div class="chip-bank" role="group" aria-label="색깔 음식 칩">';
    for (var j = 0; j < foods.length; j++) {
      html += '<button type="button" class="food-chip" data-food="' + j + '" aria-pressed="false"><span class="fc-swatch" style="background:' + foods[j].color + '"></span>' + foods[j].emoji + ' ' + foods[j].name + ' · ' + foods[j].food + '</button>';
    }
    html += '</div></div>' +
      '<div style="text-align:center;margin-top:10px"><span class="viz-counter">🌈 접시에 있는 색: <b id="mealColors">0</b>가지</span></div>' +
      '<div class="viz-scene-text" id="mealNote" style="margin-top:6px">색을 눌러 접시에 올려 봐요. 어떤 색이든 환영이에요!</div>';
    box.innerHTML = html;
    var countEl = $('#mealColors', box), noteEl = $('#mealNote', box);
    function sync(soundOn) {
      var n = 0;
      for (var i = 0; i < foods.length; i++) {
        var on = active[i];
        if (on) n++;
        var dot = $('[data-dot="' + i + '"]', box);
        var chip = $('[data-food="' + i + '"]', box);
        if (dot) dot.style.display = on ? 'flex' : 'none';
        if (chip) chip.setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      countEl.textContent = String(n);
      if (n >= 3) noteEl.textContent = '와, 접시에 색이 ' + n + '가지! 색마다 하는 일이 달라서 접시가 더 풍성해 보여요.';
      else if (n > 0) noteEl.textContent = '접시에 색이 ' + n + '가지! 하나 더 올려 볼까요?';
      else noteEl.textContent = '색을 눌러 접시에 올려 봐요. 어떤 색이든 환영이에요!';
      if (soundOn) Sound.sparkle();
    }
    $$('.food-chip', box).forEach(function (chip) {
      chip.addEventListener('click', function () {
        var i = Number(chip.getAttribute('data-food'));
        active[i] = !active[i];
        sync(true);
      });
    });
    sync(false);
  }

  /* ----- 4) Veggies: meet-the-veggie cards ----- */
  function initVeggies(box) {
    var veg = [
      { emoji: '🥦', name: '브로콜리', color: '#5CCB94', fact: '만지면: 울퉁불퉁 작은 숲! 냄새: 풀 냄새 · 소리: 아삭' },
      { emoji: '🥕', name: '당근', color: '#FF9F43', fact: '만지면: 매끈 길쭉! 냄새: 달콤한 흙 냄새 · 소리: 아삭아삭' },
      { emoji: '🍅', name: '토마토', color: '#FF8A7A', fact: '만지면: 반질반질! 냄새: 새콤상큼 · 소리: 뽀득' },
      { emoji: '🥒', name: '오이', color: '#7ED957', fact: '만지면: 오돌토돌! 냄새: 싱그러움 · 소리: 아삭' },
      { emoji: '🎃', name: '호박', color: '#FFB347', fact: '만지면: 묵직! 냄새: 고소함 · 소리: 둥둥' },
      { emoji: '🌽', name: '옥수수', color: '#FFD966', fact: '만지면: 알알이! 냄새: 고소함 · 소리: 톡톡' }
    ];
    var met = {};
    var html = '<div class="veg-grid" role="group" aria-label="채소 친구 카드">';
    for (var i = 0; i < veg.length; i++) {
      html += '<button type="button" class="veg-card" data-veg="' + i + '" aria-pressed="false">' +
        '<span class="veg-emoji" aria-hidden="true">' + veg[i].emoji + '</span>' +
        '<span class="veg-name">' + veg[i].name + '</span>' +
        '<span class="veg-fact" data-fact="' + i + '">눌러서 만나 보기</span>' +
      '</button>';
    }
    html += '</div>' + sparkleLayer(4) +
      '<div style="text-align:center;margin-top:10px"><span class="viz-counter">🥬 만나 본 채소 친구: <b id="vegMet">0</b>명</span></div>' +
      '<div class="viz-scene-text" id="vegNote" style="margin-top:6px">카드를 눌러 색·모양·냄새·소리를 떠올려 봐요. 먹지 않아도 괜찮아요!</div>';
    box.innerHTML = html;
    var metEl = $('#vegMet', box), noteEl = $('#vegNote', box);
    $$('.veg-card', box).forEach(function (card) {
      card.addEventListener('click', function () {
        var i = Number(card.getAttribute('data-veg'));
        var on = card.getAttribute('aria-pressed') !== 'true';
        card.setAttribute('aria-pressed', on ? 'true' : 'false');
        var fact = $('[data-fact="' + i + '"]', box);
        if (on) { met[i] = true; fact.textContent = veg[i].fact; Sound.pick(); Sound.sproing(); }
        else { delete met[i]; fact.textContent = '눌러서 만나 보기'; Sound.tap(); }
        var n = Object.keys(met).length;
        metEl.textContent = String(n);
        noteEl.textContent = n > 0 ? ('오늘 ' + n + '명의 채소 친구를 만났어요! 어떤 친구가 제일 궁금했어요?') : '카드를 눌러 색·모양·냄새·소리를 떠올려 봐요. 먹지 않아도 괜찮아요!';
      });
    });
  }

  /* ----- 5) Brushing: 2-minute 4-zone timer ----- */
  function initTimer(box) {
    var ZONES = [
      { label: '위 · 앞', emoji: '😀' },
      { label: '위 · 뒤', emoji: '😀' },
      { label: '아래 · 앞', emoji: '😊' },
      { label: '아래 · 뒤', emoji: '😊' }
    ];
    var C = 2 * Math.PI * 88;
    var html = '<div class="timer-wrap">' +
      '<div class="timer-ring">' +
        '<svg viewBox="0 0 210 210" role="img" aria-label="2분 양치 타이머">' +
          '<circle class="ring-bg" cx="105" cy="105" r="88"></circle>' +
          '<circle class="ring-fg" id="ringFg" cx="105" cy="105" r="88" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="0"></circle>' +
        '</svg>' +
        '<div class="timer-center"><span class="timer-time" id="timerTime" aria-live="off">02:00</span><span class="timer-zone-now" id="timerZone">준비됐으면 시작!</span></div>' +
      '</div>' +
      '<div class="zone-grid" id="zoneGrid">' +
        (function () {
          var z = '';
          for (var i = 0; i < 4; i++) z += '<div class="zone-cell" data-zone="' + i + '"><span class="zc-emoji" aria-hidden="true">' + ZONES[i].emoji + '</span>' + ZONES[i].label + '</div>';
          return z;
        })() +
      '</div>' +
    '</div>' +
    sparkleLayer(5) +
    '<div class="actions-row" style="justify-content:center">' +
      '<button type="button" class="btn-primary" id="timerStart">▶ 시작</button>' +
      '<button type="button" class="btn-ghost" id="timerReset">↺ 처음으로</button>' +
      '<label class="timer-demo-toggle" for="timerDemo"><input type="checkbox" id="timerDemo"> 검수용 빠른 데모(10초)</label>' +
    '</div>' +
    '<div class="viz-scene-text" id="timerNote" style="margin-top:8px">한 구역에 30초씩, 네 구역이면 2분이에요.</div>';
    box.innerHTML = html;

    var ring = $('#ringFg', box), timeEl = $('#timerTime', box), zoneEl = $('#timerZone', box), noteEl = $('#timerNote', box), startBtn = $('#timerStart', box), resetBtn = $('#timerReset', box), demoChk = $('#timerDemo', box);
    var total = 120, elapsed = 0, running = false, finished = false, tickId = null, lastSec = -1;

    function zoneLen() { return total / 4; }
    function draw() {
      var leftSec = Math.max(0, Math.ceil(total - elapsed));
      var mm = Math.floor(leftSec / 60), ss = leftSec % 60;
      timeEl.textContent = pad(mm) + ':' + pad(ss);
      var prog = Math.min(1, elapsed / total);
      ring.style.strokeDashoffset = (C * (1 - prog)).toFixed(1);
      ring.style.stroke = finished ? '#5CCB94' : (running ? '#7CC9F5' : '#5CCB94');
      var zi = Math.min(3, Math.floor(elapsed / zoneLen()));
      $$('.zone-cell', box).forEach(function (cell) {
        var z = Number(cell.getAttribute('data-zone'));
        cell.classList.toggle('is-now', !finished && elapsed > 0 && z === zi && running);
        cell.classList.toggle('is-done', finished || elapsed >= (z + 1) * zoneLen());
      });
      if (finished) {
        zoneEl.textContent = '완성!';
        noteEl.textContent = demoChk.checked ? '10초 데모 완성! 진짜 타이머는 2분(120초)이에요.' : '2분 완성! 네 구역 모두 반짝반짝!';
      } else if (elapsed > 0) {
        zoneEl.textContent = ZONES[zi].label + ' · ' + Math.max(1, Math.ceil((zi + 1) * zoneLen() - elapsed)) + '초';
      }
    }
    function stopTick() { if (tickId) { clearInterval(tickId); tickId = null; } }
    function tick() {
      if (!running) return;
      elapsed = Math.min(total, elapsed + 0.2);
      var sec = Math.floor(elapsed);
      if (sec !== lastSec) { lastSec = sec; Sound.tick(); }
      draw();
      if (elapsed >= total) {
        running = false; finished = true;
        stopTick();
        startBtn.disabled = true;
        startBtn.textContent = '▶ 시작';
        Sound.success();
        draw();
      }
    }
    function resetAll() {
      stopTick(); running = false; finished = false; elapsed = 0; lastSec = -1;
      total = demoChk.checked ? 10 : 120;
      startBtn.disabled = false; startBtn.textContent = '▶ 시작';
      $$('.zone-cell', box).forEach(function (c) { c.classList.remove('is-now', 'is-done'); });
      zoneEl.textContent = '준비됐으면 시작!';
      noteEl.textContent = demoChk.checked ? '검수용 데모: 10초 동안 네 구역이 2.5초씩 켜져요.' : '한 구역에 30초씩, 네 구역이면 2분이에요.';
      draw();
    }
    startBtn.addEventListener('click', function () {
      if (finished) return;
      running = !running;
      if (running) {
        startBtn.textContent = '⏸ 잠시 멈춤';
        Sound.pick();
        stopTick();
        tickId = setInterval(tick, 200);
        draw();
      } else {
        startBtn.textContent = '▶ 계속';
        stopTick();
        Sound.tap();
        draw();
      }
    });
    resetBtn.addEventListener('click', function () { Sound.tap(); resetAll(); });
    demoChk.addEventListener('change', function () { Sound.tap(); resetAll(); });
    cleanups.push(stopTick);
    resetAll();
  }

  /* ----- 6) Exercise: countdown + 10s jump mission ----- */
  function initJump(box) {
    box.innerHTML = '<div class="jump-stage">' +
      '<div class="jump-buddy" id="jumpBuddy" aria-hidden="true">🤸</div>' +
      '<div class="jump-countdown" id="jumpCount">준비!</div>' +
      '<div class="energy-bar" role="img" aria-label="에너지 바"><div class="energy-fill" id="energyFill"></div></div>' +
      '<div><span class="viz-counter">🐰 점프: <b id="jumpNum">0</b>번</span><span class="viz-counter">⏱ 남은 시간: <b id="jumpTime">10</b>초</span></div>' +
      '<div class="actions-row" style="justify-content:center">' +
        '<button type="button" class="btn-primary" id="jumpStart">▶ 시작</button>' +
        '<button type="button" class="jump-btn" id="jumpBtn" disabled>점프!</button>' +
        '<button type="button" class="btn-ghost" id="jumpReset">↺ 다시 하기</button>' +
      '</div>' +
      '<div class="viz-scene-text" id="jumpNote" style="margin-top:6px">시작을 누르면 3·2·1 세고, 10초 동안 ‘점프!’를 누를 수 있어요. 숨이 차면 쉬어도 괜찮아요.</div>' +
    '</div>' + sparkleLayer(4);

    var buddy = $('#jumpBuddy', box), countEl = $('#jumpCount', box), numEl = $('#jumpNum', box), timeEl = $('#jumpTime', box), fill = $('#energyFill', box), startBtn = $('#jumpStart', box), jumpBtn = $('#jumpBtn', box), resetBtn = $('#jumpReset', box), noteEl = $('#jumpNote', box);
    var phase = 'idle', jumps = 0, remain = 10, seqTimer = null, runTimer = null;

    function clearTimers() {
      if (seqTimer) { clearInterval(seqTimer); seqTimer = null; }
      if (runTimer) { clearInterval(runTimer); runTimer = null; }
    }
    function setPhase(p) { phase = p; }
    function resetAll() {
      clearTimers(); setPhase('idle'); jumps = 0; remain = 10;
      buddy.textContent = '🤸';
      countEl.textContent = '준비!';
      numEl.textContent = '0';
      timeEl.textContent = '10';
      fill.style.width = '0%';
      startBtn.disabled = false; startBtn.textContent = '▶ 시작';
      jumpBtn.disabled = true;
      noteEl.textContent = '시작을 누르면 3·2·1 세고, 10초 동안 ‘점프!’를 누를 수 있어요. 숨이 차면 쉬어도 괜찮아요.';
    }
    function start() {
      clearTimers(); setPhase('count'); jumps = 0; remain = 10;
      numEl.textContent = '0'; fill.style.width = '0%'; timeEl.textContent = '10';
      startBtn.disabled = true; jumpBtn.disabled = true; buddy.textContent = '🤸';
      var seq = ['3', '2', '1'];
      var si = 0;
      countEl.textContent = seq[0];
      Sound.tick();
      seqTimer = setInterval(function () {
        si++;
        if (si < seq.length) { countEl.textContent = seq[si]; Sound.tick(); }
        else {
          clearInterval(seqTimer); seqTimer = null;
          countEl.textContent = 'GO!';
          setPhase('run'); jumpBtn.disabled = false;
          Sound.pick();
          noteEl.textContent = '지금! 10초 동안 점프 버튼을 눌러 폴짝폴짝!';
          runTimer = setInterval(function () {
            remain -= 1;
            timeEl.textContent = String(Math.max(0, remain));
            if (remain <= 0) {
              clearInterval(runTimer); runTimer = null;
              finish();
            }
          }, 1000);
        }
      }, 700);
    }
    function finish() {
      setPhase('done');
      jumpBtn.disabled = true; startBtn.disabled = false; startBtn.textContent = '▶ 한 번 더';
      countEl.textContent = '으쌰!';
      buddy.textContent = '🌟';
      noteEl.textContent = '10초 동안 ' + jumps + '번 움직였어요! 어땠어? 가빴어? 즐거웠어?';
      Sound.success();
    }
    function doJump() {
      if (phase !== 'run') return;
      jumps += 1;
      numEl.textContent = String(jumps);
      fill.style.width = Math.min(100, jumps * 10) + '%';
      buddy.classList.remove('is-jump');
      /* restart CSS animation */
      void buddy.offsetWidth;
      buddy.classList.add('is-jump');
      Sound.pick();
    }
    startBtn.addEventListener('click', function () { Sound.next(); start(); });
    jumpBtn.addEventListener('click', function () { doJump(); });
    buddy.addEventListener('click', function () { if (phase === 'run') doJump(); });
    resetBtn.addEventListener('click', function () { Sound.tap(); resetAll(); });
    cleanups.push(function () { clearTimers(); });
    resetAll();
  }

  /* ============================================================
     GLOBAL CONTROLS
     ============================================================ */
  var soundBtn = $('#soundBtn');
  var volRange = $('#volRange');
  soundBtn.addEventListener('click', function () {
    Sound.on = !Sound.on;
    soundBtn.setAttribute('aria-pressed', Sound.on ? 'true' : 'false');
    soundBtn.textContent = Sound.on ? '🔊 소리 켜짐' : '🔇 소리 꺼짐';
    if (Sound.on) Sound.pick();
  });
  volRange.addEventListener('input', function () {
    Sound.vol = Math.max(0, Math.min(1, Number(volRange.value) / 100));
  });
  $('#homeBtn').addEventListener('click', function () { Sound.tap(); showHome(); });
  $('#backToListBtn').addEventListener('click', function () { Sound.tap(); showHome(); });

  /* read-aloud delegation (home has none, but keep for future) */
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (t && t.closest && t.closest('[data-read-idx]')) {
      var btn = t.closest('[data-read-idx]');
      var idx = Number(btn.getAttribute('data-read-idx'));
      if (readTexts[idx] && !btn.closest('#habitStage')) { Speech.speak(readTexts[idx]); }
    }
  });

  /* ---------- expose for QA ---------- */
  window.__EGGMONG_LC = {
    version: VERSION,
    habits: HABITS.map(function (h) { return h.id; }),
    storeKey: STORE_KEY,
    getStore: loadStore,
    getState: function () { return state ? JSON.parse(JSON.stringify(state)) : null; }
  };

  /* ---------- boot ---------- */
  renderHome();
})();
