/* ============================================================
   EGGMONG MAGIC CAMERA — Wave 1A guided observation prototype
   6-step inquiry: Observe → Guess → Explain → Quiz → Imagine → Share
   Script-based (L0). NOT generative AI. No photos uploaded.
   Local only: Canvas 2D confetti + Web Audio synth + speechSynthesis.
   ============================================================ */
(() => {
  'use strict';

  const C = window.MAGIC_CAMERA_CONTENT;
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const TAU = Math.PI * 2;

  /* ---------------- state ---------------- */
  const state = {
    band: 'KIDS',
    objectId: null,
    fromCamera: false,
    stepIndex: 0,
    stars: 0,
    quizTries: 0,
    quizSolved: false,
    answers: { observe: null, guess: null, quiz: null, imagine: null },
    texts: { guess: '', imagine: '' },
    finished: false,
    rewardVisible: false,
    cameraState: 'idle',
    cameraReason: '',
    photoLoaded: false,
    photoDataUrl: null,
    completedCount: 0,
  };
  const logs = [];
  const audioLog = [];
  const speechLog = [];
  let lastConfetti = 0;
  let lastQuestion = '';
  let lastExplain = '';

  const STEP_LABEL_EN = { observe: 'Observe', guess: 'Guess', explain: 'Explain', quiz: 'Quiz', imagine: 'Imagine', share: 'Share' };
  const STEP_CHEER = {
    observe: '먼저 네가 본 것을 가리키거나 골라 봐! 👀',
    guess: '정답은 나중에! 네 생각을 먼저 말해 봐 🤔',
    explain: '우와, 이제 같이 알아보자! 💡',
    quiz: '퀴즈! 한 번 생각해 보고 골라 봐 🧩',
    imagine: '만약에… 무엇이 될지 상상해 봐! 🌈',
    share: '오늘 알게 된 것을 가족에게 말해 봐! 💬',
  };

  function stepDef() { return C.steps[state.stepIndex]; }
  function stepId() { return stepDef().id; }
  function bandInfo() { return C.bands[state.band]; }
  function objInfo() { return state.objectId ? C.objects[state.objectId] : null; }
  function lesson() { const o = objInfo(); return o ? o.bands[state.band] : null; }
  function stepData() { const l = lesson(); return l ? l[stepId()] : null; }

  /* ---------------- audio (Web Audio synthesis) ---------------- */
  let actx = null, master = null;
  let muted = false, volume = 0.6;
  function ensureAudio() {
    if (actx) return actx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      actx = new AC();
      master = actx.createGain();
      master.gain.value = muted ? 0 : volume;
      master.connect(actx.destination);
    } catch (e) { actx = null; }
    return actx;
  }
  function tone(freq, start, dur, type, gain, slideTo) {
    if (!actx || !master) return;
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, start);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(gain || 0.2, start + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g); g.connect(master);
    o.start(start); o.stop(start + dur + 0.03);
  }
  function sfx(name) {
    audioLog.push(name);
    if (muted) return;
    const ac = ensureAudio();
    if (!ac) return;
    if (ac.state === 'suspended') { try { ac.resume(); } catch (e) {} }
    const n = ac.currentTime + 0.01;
    switch (name) {
      case 'click': tone(660, n, 0.06, 'square', 0.07); break;
      case 'pop': tone(520, n, 0.09, 'sine', 0.16, 860); break;
      case 'select': tone(600, n, 0.07, 'triangle', 0.13, 760); break;
      case 'oops': tone(360, n, 0.16, 'sine', 0.14, 260); break;
      case 'chime': [523, 659, 784].forEach((f, i) => tone(f, n + i * 0.09, 0.25, 'triangle', 0.13)); break;
      case 'star': [880, 1175, 1568].forEach((f, i) => tone(f, n + i * 0.07, 0.22, 'triangle', 0.11)); break;
      case 'fanfare': [523, 659, 784, 1047].forEach((f, i) => tone(f, n + i * 0.12, 0.3, 'triangle', 0.13)); break;
      case 'shutter': tone(1200, n, 0.04, 'square', 0.10); tone(700, n + 0.05, 0.05, 'square', 0.08); break;
      default: tone(660, n, 0.06, 'square', 0.07);
    }
  }
  function applyVolume() { if (actx && master) { try { master.gain.value = muted ? 0 : volume; } catch (e) {} } }

  /* ---------------- speech (speechSynthesis) ---------------- */
  let speechAvailable = ('speechSynthesis' in window) && (typeof window.SpeechSynthesisUtterance !== 'undefined');
  function showSpeechNote(msg) {
    const el = $('#speechNote');
    if (!el) return;
    if (msg) { el.textContent = msg; el.hidden = false; } else { el.hidden = true; }
  }
  function speak(text) {
    if (!text) return false;
    speechLog.push({ text: text, band: state.band, step: stepId() });
    if (!speechAvailable) {
      showSpeechNote('이 브라우저는 읽어 주기(음성 합성)를 지원하지 않아요. 화면 글씨를 보호자와 함께 읽어 주세요!');
      return false;
    }
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'ko-KR';
      u.rate = state.band === 'BABY' ? 0.82 : state.band === 'KIDS' ? 0.9 : 0.96;
      u.pitch = 1.12;
      const vs = (window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : []) || [];
      const match = vs.find((v) => v && v.lang && v.lang.toLowerCase().indexOf('ko') === 0);
      if (match) u.voice = match;
      if (window.speechSynthesis.cancel) window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
      showSpeechNote('');
      return true;
    } catch (e) {
      speechAvailable = false;
      showSpeechNote('읽어 주기를 시작하지 못했어요. 화면 글씨를 보호자와 함께 읽어 주세요!');
      return false;
    }
  }
  function readTextForStep() {
    const d = stepData();
    if (!d) return '';
    const id = stepId();
    if (id === 'explain') return d.text + ' ' + d.reask;
    if (id === 'share') return d.prompt + ' 예시: ' + d.line;
    return d.q;
  }
  function autoRead() {
    if (muted) return;
    const txt = readTextForStep();
    if (txt) speak(txt);
  }

  /* ---------------- helpers ---------------- */
  const setCheer = (text) => { $('#cheerText').textContent = text; };
  function setBuddy(charId) {
    const img = $('#buddyImg');
    img.src = '../assets/chars/char-' + charId + '.jpg';
    img.alt = charId;
  }
  function updateStarCount() { $('#starCount').textContent = String(state.stars); }
  function myGuessLabel() {
    const d = lesson() && lesson().guess;
    if (!d) return '';
    if (state.texts.guess && state.texts.guess.trim()) return state.texts.guess.trim();
    if (state.answers.guess !== null && d.options[state.answers.guess]) return d.options[state.answers.guess].t;
    return '';
  }
  function myImagineLabel() {
    const d = lesson() && lesson().imagine;
    if (!d) return '';
    if (state.texts.imagine && state.texts.imagine.trim()) return state.texts.imagine.trim();
    if (state.answers.imagine !== null && d.options && d.options[state.answers.imagine]) return d.options[state.answers.imagine].t;
    return '';
  }
  function resetAnswers() {
    state.answers = { observe: null, guess: null, quiz: null, imagine: null };
    state.texts = { guess: '', imagine: '' };
    state.quizTries = 0; state.quizSolved = false;
  }

  /* ---------------- confetti ---------------- */
  function confetti(n) {
    const layer = $('#confettiLayer');
    const colors = ['#FFC93C', '#FF9C93', '#4FD6C8', '#F0508C', '#6C5CE7', '#5FD3F3', '#2BB673'];
    for (let i = 0; i < n; i++) {
      const b = document.createElement('span');
      const star = Math.random() < 0.3;
      b.className = 'confetti-bit' + (star ? ' star' : '');
      b.style.left = (Math.random() * 100) + 'vw';
      if (star) b.textContent = '⭐'; else b.style.background = colors[i % colors.length];
      b.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
      b.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
      b.style.animationDuration = (1.1 + Math.random() * 0.9) + 's';
      layer.appendChild(b);
      window.setTimeout(() => { try { layer.removeChild(b); } catch (e) {} }, 2300);
    }
    lastConfetti = n;
  }

  /* ---------------- static UI builders ---------------- */
  function buildBands() {
    const row = $('#bandRow');
    row.innerHTML = '';
    C.bandOrder.forEach((id) => {
      const b = C.bands[id];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'band-btn';
      btn.dataset.band = id;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', state.band === id ? 'true' : 'false');
      btn.setAttribute('data-testid', 'band-' + id);
      btn.innerHTML = '<span class="bb-top"><span class="bb-mask" aria-hidden="true">' + b.mask + '</span>' + b.label + '</span>' +
        '<span class="bb-age">' + b.age + '</span><span class="bb-tag">' + b.tagline + '</span>';
      btn.addEventListener('click', () => setBand(id));
      row.appendChild(btn);
    });
  }
  function renderBands() {
    $$('.band-btn').forEach((b) => b.setAttribute('aria-checked', b.dataset.band === state.band ? 'true' : 'false'));
    const b = bandInfo();
    $('#flowBandPill').textContent = b.label + ' · ' + b.age;
  }
  function buildObjects() {
    const grid = $('#objectGrid');
    grid.innerHTML = '';
    C.sampleOrder.forEach((id) => {
      const o = C.objects[id];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'object-card';
      btn.dataset.object = id;
      btn.setAttribute('aria-pressed', 'false');
      btn.setAttribute('data-testid', 'object-' + id);
      btn.innerHTML = '<img src="' + o.img + '" alt="' + o.name + '" width="400" height="400">' +
        '<span class="oc-name">' + o.emoji + ' ' + o.name + '</span>' +
        '<span class="oc-q">' + o.home + '</span><span class="oc-en">' + o.en + '</span>';
      btn.addEventListener('click', () => startObject(id, false));
      grid.appendChild(btn);
    });
  }
  function updateObjectCards() {
    $$('.object-card').forEach((c) => c.setAttribute('aria-pressed', c.dataset.object === state.objectId ? 'true' : 'false'));
  }
  function buildKinds() {
    const grid = $('#kindGrid');
    grid.innerHTML = '';
    C.kinds.forEach((k, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'kind-btn';
      btn.dataset.kindScript = k.id;
      btn.dataset.kindLabel = k.label;
      btn.setAttribute('data-testid', 'kind-' + i);
      btn.textContent = k.emoji + ' ' + k.label;
      btn.addEventListener('click', () => {
        $('#kindPicker').hidden = true;
        startObject(k.id, true);
      });
      grid.appendChild(btn);
    });
  }
  function buildTrail() {
    const trail = $('#stepTrail');
    trail.innerHTML = '';
    C.steps.forEach((s, i) => {
      const li = document.createElement('li');
      li.className = 'trail-step';
      li.dataset.step = s.id;
      li.innerHTML = '<span class="ts-ico" aria-hidden="true">' + s.ico + '</span><span class="ts-en">' + s.en + '</span><span>' + s.ko + '</span>';
      trail.appendChild(li);
    });
  }
  function updateTrail() {
    $$('.trail-step').forEach((li, i) => {
      li.classList.toggle('current', i === state.stepIndex);
      li.classList.toggle('done', i < state.stepIndex);
    });
  }

  /* ---------------- band selection ---------------- */
  function setBand(id) {
    if (!C.bands[id] || id === state.band) return;
    state.band = id;
    renderBands();
    const b = bandInfo();
    setCheer(b.mask + ' ' + b.label + ' (' + b.age + ')로 바꿨어요! 질문과 설명이 새로워져요.');
    sfx('select');
    logs.push({ type: 'band', band: id });
    if (state.objectId) {
      // questions + explanations actually change per band: restart the current object with the new band
      state.rewardVisible = false; state.finished = false;
      $('#rewardCard').hidden = true;
      $('#stepPanel').hidden = false;
      state.stepIndex = 0; resetAnswers();
      renderStep();
    }
  }

  /* ---------------- flow ---------------- */
  function showStepPanel() { $('#stepPanel').hidden = false; $('#rewardCard').hidden = true; }
  function startObject(id, fromCamera) {
    if (!C.objects[id]) return;
    state.objectId = id; state.fromCamera = !!fromCamera;
    state.stepIndex = 0; resetAnswers();
    state.finished = false; state.rewardVisible = false;
    showStepPanel();
    const o = objInfo();
    const flow = $('#flowCard');
    flow.hidden = false;
    $('#flowObjName').textContent = (fromCamera ? '📷 내 사진 · ' : '') + o.name + ' ' + o.emoji;
    const img = $('#flowImg');
    if (fromCamera && state.photoDataUrl) img.src = state.photoDataUrl;
    else img.src = o.img || 'assets/cloud.svg';
    img.alt = o.name;
    renderBands();
    updateObjectCards();
    // buddy per object
    const buddyMap = { leaf: 'eggmong', car: 'jjamong', apple: 'qumong', cloud: 'raramong', mystery: 'byeolsarang' };
    setBuddy(buddyMap[id] || 'eggmong');
    $('#rewardBuddyImg').src = '../assets/chars/char-' + (buddyMap[id] || 'eggmong') + '.jpg';
    sfx('select');
    logs.push({ type: 'start-object', object: id, band: state.band, fromCamera: !!fromCamera });
    renderStep();
    try { flow.scrollIntoView({ block: 'start' }); } catch (e) {}
  }

  function enableNext(flag) { $('#nextBtn').disabled = !flag; }

  function renderStep() {
    const o = objInfo(); if (!o) return;
    const l = lesson();
    const step = stepDef();
    const d = l[step.id];
    $('#flowStart').textContent = l.start;
    renderBands();
    updateTrail();
    $('#stepKicker').textContent = 'STEP ' + (state.stepIndex + 1) + ' / 6 · ' + step.en.toUpperCase() + ' ' + step.ko;
    setCheer(STEP_CHEER[step.id] || '');
    $('#feedback').textContent = '';
    $('#feedback').className = 'feedback';
    const body = $('#stepBody');
    body.innerHTML = '';
    const qEl = $('#questionText');
    let nextLabel = '다음 →';
    let nextEnabled = false;

    if (step.id === 'observe') {
      lastQuestion = d.q; qEl.textContent = d.q;
      body.appendChild(buildOptionGrid(d.options, state.answers.observe, (i, btn) => {
        state.answers.observe = i;
        $$('#stepBody .opt-btn').forEach((x) => x.classList.remove('selected'));
        btn.classList.add('selected');
        $('#feedback').textContent = '좋아, 잘 봤어! 👀 이제 왜 그런지 생각해 보자!';
        $('#feedback').className = 'feedback ok';
        sfx('pop');
        logs.push({ type: 'answer', step: 'observe', value: i });
        enableNext(true);
      }));
      nextEnabled = state.answers.observe !== null;
      nextLabel = '다음: 추측 →';
    } else if (step.id === 'guess') {
      lastQuestion = d.q; qEl.textContent = d.q;
      body.appendChild(buildOptionGrid(d.options, state.answers.guess, (i, btn) => {
        state.answers.guess = i;
        $$('#stepBody .opt-btn').forEach((x) => x.classList.remove('selected'));
        btn.classList.add('selected');
        sfx('pop');
        logs.push({ type: 'answer', step: 'guess', value: i });
        enableNext(state.answers.guess !== null || state.texts.guess.trim().length > 0);
      }));
      const row = document.createElement('div');
      row.className = 'text-row';
      row.innerHTML = '<label for="textInput">✏️ 또는 내 생각을 한마디로 적어 보렴</label>' +
        '<input id="textInput" class="text-input" type="text" maxlength="80" autocomplete="off" placeholder="' + (d.placeholder || '한마디로 말해 볼까?') + '" value="' + escapeAttr(state.texts.guess) + '">' +
        '<span class="mic-note">🎤 마이크는 쓰지 않아요 — 부모님께 말로 해 보거나 여기에 써 보세요. (녹음·전송 0)</span>';
      body.appendChild(row);
      const inp = $('#textInput');
      inp.addEventListener('input', () => {
        state.texts.guess = inp.value;
        enableNext(state.answers.guess !== null || inp.value.trim().length > 0);
      });
      nextEnabled = state.answers.guess !== null || state.texts.guess.trim().length > 0;
      nextLabel = '다음: 설명 →';
    } else if (step.id === 'explain') {
      lastExplain = d.text; lastQuestion = '';
      qEl.textContent = '';
      const card = document.createElement('div');
      card.className = 'explain-card';
      card.innerHTML = '<div class="ex-label">💡 연령별 설명 · ' + bandInfo().label + ' (' + bandInfo().age + ')</div>' +
        '<div class="ex-text">' + escapeHtml(d.text) + '</div>';
      body.appendChild(card);
      const reask = document.createElement('div');
      reask.className = 'reask-row';
      reask.innerHTML = '<span aria-hidden="true">💬</span><span><b>되묻기:</b> ' + escapeHtml(d.reask) + '</span>';
      body.appendChild(reask);
      const mine = myGuessLabel();
      if (mine) {
        const prev = document.createElement('div');
        prev.className = 'mic-note';
        prev.textContent = '🗣️ 내가 먼저 말한 생각: ' + mine;
        body.appendChild(prev);
      }
      nextEnabled = true;
      nextLabel = '설명 들었어요 →';
    } else if (step.id === 'quiz') {
      lastQuestion = d.q; qEl.textContent = d.q;
      const grid = document.createElement('div');
      grid.className = 'opt-grid';
      d.options.forEach((opt, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'opt-btn quiz-opt';
        b.dataset.optIndex = String(i);
        b.innerHTML = '<span class="ob-emoji" aria-hidden="true">' + opt.e + '</span><span>' + escapeHtml(opt.t) + '</span>';
        if (state.quizSolved) {
          b.disabled = true;
          if (i === d.answer) b.classList.add('correct');
        } else {
          b.addEventListener('click', () => handleQuiz(i, b));
        }
        grid.appendChild(b);
      });
      body.appendChild(grid);
      if (state.quizSolved) {
        $('#feedback').textContent = d.success;
        $('#feedback').className = 'feedback ok';
      }
      nextEnabled = state.quizSolved;
      nextLabel = '다음: 상상 →';
    } else if (step.id === 'imagine') {
      lastQuestion = d.q; qEl.textContent = d.q;
      if (d.options) {
        body.appendChild(buildOptionGrid(d.options, state.answers.imagine, (i, btn) => {
          state.answers.imagine = i;
          $$('#stepBody .opt-btn').forEach((x) => x.classList.remove('selected'));
          btn.classList.add('selected');
          sfx('pop');
          logs.push({ type: 'answer', step: 'imagine', value: i });
          enableNext(true);
        }));
        nextEnabled = state.answers.imagine !== null;
      } else {
        const chips = document.createElement('div');
        chips.className = 'chips-row';
        (d.chips || []).forEach((c, ci) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'idea-chip';
          b.dataset.chipIndex = String(ci);
          b.textContent = '💭 ' + c;
          b.addEventListener('click', () => {
            b.classList.add('selected');
            const ta = $('#textInput');
            if (ta) {
              const cur = ta.value.trim();
              if (cur.indexOf(c) === -1) ta.value = cur ? cur + ' / ' + c : c;
              state.texts.imagine = ta.value;
              enableNext(ta.value.trim().length > 0);
            }
            sfx('pop');
            logs.push({ type: 'idea-chip', value: c });
          });
          chips.appendChild(b);
        });
        body.appendChild(chips);
        const row = document.createElement('div');
        row.className = 'text-row';
        row.innerHTML = '<label for="textInput">✏️ 내가 상상한 것을 자유롭게 써 보렴</label>' +
          '<textarea id="textInput" class="text-area" maxlength="160" placeholder="' + escapeAttr(d.placeholder || '내 생각을 써 볼까?') + '">' + escapeHtml(state.texts.imagine) + '</textarea>' +
          '<span class="mic-note">🎤 마이크는 쓰지 않아요 — 말로 해 보거나 여기에 적어 보세요. (녹음·전송 0)</span>';
        body.appendChild(row);
        const ta = $('#textInput');
        ta.addEventListener('input', () => {
          state.texts.imagine = ta.value;
          enableNext(ta.value.trim().length > 0);
        });
        nextEnabled = state.texts.imagine.trim().length > 0;
      }
      nextLabel = '다음: 나누기 →';
    } else if (step.id === 'share') {
      lastQuestion = d.prompt; qEl.textContent = d.prompt;
      const card = document.createElement('div');
      card.className = 'share-card';
      const mine = myGuessLabel();
      const img = myImagineLabel();
      card.innerHTML =
        '<div class="sh-prompt">💬 ' + escapeHtml(d.prompt) + '</div>' +
        '<div class="sh-line">👉 예시: “' + escapeHtml(d.line) + '”</div>' +
        (mine ? '<div class="sh-mine">🗣️ 내가 먼저 말한 생각: ' + escapeHtml(mine) + '</div>' : '') +
        (img ? '<div class="sh-mine">🌈 내 상상: ' + escapeHtml(img) + '</div>' : '') +
        '<div class="sh-mine">🧩 퀴즈: ' + (state.quizTries === 0 ? '첫 번째에 맞혔어요! ⭐' : (state.quizTries + 1) + '번 만에 맞혔어요! ⭐') + '</div>' +
        '<div class="sh-mine">⭐ 지금까지 모은 별: ' + state.stars + '개</div>';
      body.appendChild(card);
      nextEnabled = true;
      nextLabel = '🎉 나누기 완료 · 별 받기';
    }

    $('#nextBtn').textContent = nextLabel;
    enableNext(nextEnabled);
    $('#backBtn').disabled = state.stepIndex === 0;
    autoRead();
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function escapeAttr(s) { return escapeHtml(s); }

  function buildOptionGrid(options, selectedIdx, onPick) {
    const grid = document.createElement('div');
    grid.className = 'opt-grid';
    options.forEach((opt, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt-btn' + (selectedIdx === i ? ' selected' : '');
      b.dataset.optIndex = String(i);
      b.innerHTML = '<span class="ob-emoji" aria-hidden="true">' + opt.e + '</span><span>' + escapeHtml(opt.t) + '</span>';
      b.addEventListener('click', () => onPick(i, b));
      grid.appendChild(b);
    });
    return grid;
  }

  function handleQuiz(i, btn) {
    const d = stepData();
    if (!d || state.quizSolved) return;
    if (i === d.answer) {
      state.quizSolved = true; state.answers.quiz = i;
      $$('#stepBody .quiz-opt').forEach((b) => {
        b.disabled = true;
        if (parseInt(b.dataset.optIndex, 10) === d.answer) b.classList.add('correct');
      });
      $('#feedback').textContent = d.success;
      $('#feedback').className = 'feedback ok';
      state.stars += 1; updateStarCount();
      confetti(30);
      sfx('star'); sfx('chime');
      enableNext(true);
      logs.push({ type: 'quiz', correct: true, tries: state.quizTries + 1 });
      setCheer('딩동댕! ' + (state.quizTries === 0 ? '한 번에 맞혔어!' : '다시 생각해서 맞혔어! 정말 멋져!') + ' ⭐');
    } else {
      state.quizTries += 1;
      btn.classList.add('wrong');
      btn.disabled = true;
      $('#feedback').textContent = '괜찮아! 한 번 더 생각해 볼까? 💡 ' + d.hint;
      $('#feedback').className = 'feedback warn';
      sfx('oops');
      logs.push({ type: 'quiz', correct: false, tries: state.quizTries });
      setCheer('괜찮아, 다시 생각해 보자! 너는 할 수 있어. 💪');
    }
  }

  function finishFlow() {
    const o = objInfo(); if (!o) return;
    const l = lesson();
    state.finished = true; state.rewardVisible = true;
    state.stars += 1; state.completedCount += 1;
    updateStarCount();
    $('#stepPanel').hidden = true;
    const rc = $('#rewardCard');
    rc.hidden = false;
    const mine = myGuessLabel();
    const img = myImagineLabel();
    const quizLine = state.quizTries === 0 ? '첫 번째에 맞혔어요! ⭐' : (state.quizTries + 1) + '번 만에 맞혔어요! ⭐';
    $('#rewardSummary').innerHTML =
      '<div class="rs-row"><span class="rs-k">🔍 관찰</span><span>' + escapeHtml(o.name) + ' ' + o.emoji + ' — ' + escapeHtml(l.start) + '</span></div>' +
      '<div class="rs-row"><span class="rs-k">🤔 내 추측</span><span>' + escapeHtml(mine || '생각을 말해 보았어요') + '</span></div>' +
      (img ? '<div class="rs-row"><span class="rs-k">🌈 내 상상</span><span>' + escapeHtml(img) + '</span></div>' : '') +
      '<div class="rs-row"><span class="rs-k">🧩 퀴즈</span><span>' + quizLine + '</span></div>' +
      '<div class="rs-row"><span class="rs-k">⭐ 별</span><span>이번 탐구 +2개 (모은 별 ' + state.stars + '개)</span></div>';
    $('#rewardTitle').textContent = (state.band === 'BABY' ? '해냈어요! 참 잘했어!' : '참 잘했어요!') + ' ' + o.name + ' 탐구 완료!';
    confetti(44);
    sfx('fanfare');
    speak('참 잘했어요! 오늘의 관찰을 가족에게 나눴어요. 별을 받았어요!');
    logs.push({ type: 'reward', object: o.id, band: state.band, stars: state.stars });
    try { rc.scrollIntoView({ block: 'nearest' }); } catch (e) {}
  }

  function goNext() {
    if ($('#nextBtn').disabled) return;
    if (stepId() === 'share') { finishFlow(); return; }
    state.stepIndex += 1;
    renderStep();
    sfx('click');
  }
  function goBack() {
    if (state.stepIndex === 0) return;
    state.stepIndex -= 1;
    renderStep();
    sfx('click');
  }

  /* ---------------- on-device camera ---------------- */
  let camStream = null;
  const camVideo = $('#camVideo');

  function stopStream() {
    if (camStream) {
      try { camStream.getTracks().forEach((t) => t.stop()); } catch (e) {}
      camStream = null;
    }
    try { camVideo.srcObject = null; } catch (e) {}
  }
  function cameraFallback(reason) {
    stopStream();
    $('#cameraLive').hidden = true;
    state.cameraState = 'fallback-' + reason; state.cameraReason = reason;
    const msg = $('#cameraMsg');
    msg.textContent = reason === 'unsupported'
      ? '이 브라우저에서는 기기 카메라를 열 수 없어요. 걱정 마세요 — 샘플 관찰 카드로 똑같이 놀 수 있어요! 📷'
      : reason === 'denied'
        ? '카메라 권한이 허용되지 않았어요. 괜찮아요 — 샘플 관찰 카드로 똑같이 놀 수 있어요! 📷'
        : '카메라를 열지 못했어요. 괜찮아요 — 샘플 관찰 카드로 똑같이 놀 수 있어요! 📷';
    msg.dataset.reason = reason;
    msg.hidden = false;
    logs.push({ type: 'camera-fallback', reason: reason });
    sfx('pop');
    setCheer('카메라 대신 샘플 관찰 카드로 같이 놀아요! 🔍');
  }
  async function openCamera() {
    $('#cameraMsg').hidden = true;
    $('#photoBox').hidden = true;
    $('#kindPicker').hidden = true;
    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
      state.cameraState = 'unsupported'; cameraFallback('unsupported'); return;
    }
    state.cameraState = 'requesting';
    logs.push({ type: 'camera-request' });
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      camStream = stream;
      camVideo.srcObject = stream;
      $('#cameraLive').hidden = false;
      try { await camVideo.play(); } catch (e) {}
      state.cameraState = 'live';
      logs.push({ type: 'camera-live' });
    } catch (err) {
      const name = err && err.name ? err.name : '';
      cameraFallback(name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError' ? 'denied' : 'error');
    }
  }
  function takePhoto() {
    if (state.cameraState !== 'live' || !camStream) {
      $('#cameraMsg').textContent = '카메라가 열려 있지 않아요. 다시 📷 기기 카메라 열기를 눌러 주세요.';
      $('#cameraMsg').hidden = false;
      return;
    }
    const w = camVideo.videoWidth, h = camVideo.videoHeight;
    if (!w || !h) {
      $('#cameraMsg').textContent = '카메라 화면이 아직 준비되지 않았어요. 잠시 후 다시 눌러 주세요.';
      $('#cameraMsg').hidden = false;
      return;
    }
    const c = document.createElement('canvas'); const S = 900; c.width = S; c.height = S;
    const g = c.getContext('2d');
    g.fillStyle = '#FFF8E6'; g.fillRect(0, 0, S, S);
    const s = Math.min(S / w, S / h);
    g.drawImage(camVideo, (S - w * s) / 2, (S - h * s) / 2, w * s, h * s);
    let url = '';
    try { url = c.toDataURL('image/jpeg', 0.85); } catch (e) { url = ''; }
    if (!url) { cameraFallback('error'); return; }
    state.photoDataUrl = url; state.photoLoaded = true;
    $('#photoPreview').src = url;
    $('#cameraLive').hidden = true;
    $('#photoBox').hidden = false;
    $('#kindPicker').hidden = false;
    stopStream();
    state.cameraState = 'captured';
    sfx('shutter');
    logs.push({ type: 'camera-capture' });
    setCheer('사진을 찍었어! 이 사진은 이 기기 메모리에만 있어. 사진 속에 무엇이 있는지 골라 볼까? 📷');
  }
  function deletePhoto() {
    state.photoLoaded = false; state.photoDataUrl = null;
    $('#photoPreview').removeAttribute('src');
    $('#photoBox').hidden = true; $('#kindPicker').hidden = true; $('#cameraMsg').hidden = true;
    if (state.fromCamera) {
      state.objectId = null; state.fromCamera = false;
      $('#flowCard').hidden = true;
      updateObjectCards();
    }
    stopStream();
    state.cameraState = 'deleted-photo';
    sfx('reset');
    logs.push({ type: 'photo-delete' });
    setCheer('사진을 지웠어! 이제 이 기기에 사진이 남아 있지 않아요. 🗑️');
  }

  /* ---------------- wiring ---------------- */
  $('#nextBtn').addEventListener('click', goNext);
  $('#backBtn').addEventListener('click', goBack);
  $('#readBtn').addEventListener('click', () => {
    speak(readTextForStep());
    logs.push({ type: 'read', step: stepId() });
  });
  $('#tryAnotherBtn').addEventListener('click', () => {
    state.rewardVisible = false; state.finished = false;
    state.objectId = null; state.fromCamera = false;
    $('#flowCard').hidden = true;
    $('#rewardCard').hidden = true;
    updateObjectCards();
    resetAnswers();
    setCheer('또 다른 것을 관찰해 볼까? 위의 관찰 카드에서 골라 봐! 🔍');
    sfx('pop');
    logs.push({ type: 'try-another' });
    try { $('#objectGrid').scrollIntoView({ block: 'center' }); } catch (e) {}
  });
  $('#againBtn').addEventListener('click', () => {
    if (state.objectId) startObject(state.objectId, state.fromCamera);
  });
  $('#openCameraBtn').addEventListener('click', openCamera);
  $('#shutterBtn').addEventListener('click', takePhoto);
  $('#closeCamBtn').addEventListener('click', () => {
    stopStream(); $('#cameraLive').hidden = true; state.cameraState = 'closed';
    logs.push({ type: 'camera-close' });
  });
  $('#deletePhotoBtn').addEventListener('click', deletePhoto);
  $('#soundBtn').addEventListener('click', () => {
    muted = !muted;
    applyVolume();
    const b = $('#soundBtn');
    b.textContent = muted ? '🔇 소리 꺼짐' : '🔊 소리 켜짐';
    b.setAttribute('aria-pressed', muted ? 'false' : 'true');
    if (!muted) sfx('click');
    logs.push({ type: 'mute', muted: muted });
  });
  // volume slider is injected into the top actions so the top bar stays compact
  const volWrap = document.createElement('label');
  volWrap.className = 'vol-mini';
  volWrap.setAttribute('for', 'volRange');
  volWrap.innerHTML = '🔉 <input id="volRange" type="range" min="0" max="1" step="0.05" value="0.6" aria-label="효과음 볼륨">';
  $('.top-actions').appendChild(volWrap);
  $('#volRange').addEventListener('input', (e) => {
    volume = parseFloat(e.target.value); if (isNaN(volume)) volume = 0.6;
    if (volume > 0 && muted) { muted = false; const b = $('#soundBtn'); b.textContent = '🔊 소리 켜짐'; b.setAttribute('aria-pressed', 'true'); }
    applyVolume();
    logs.push({ type: 'volume', value: volume });
  });

  /* ---------------- QA hooks ---------------- */
  window.__audioLog = audioLog;
  window.__mc = {
    getState: () => ({
      band: state.band, objectId: state.objectId, fromCamera: state.fromCamera,
      stepId: stepId(), stepIndex: state.stepIndex, stars: state.stars,
      quizTries: state.quizTries, quizSolved: state.quizSolved,
      answers: Object.assign({}, state.answers), texts: Object.assign({}, state.texts),
      finished: state.finished, rewardVisible: state.rewardVisible,
      cameraState: state.cameraState, cameraReason: state.cameraReason, photoLoaded: state.photoLoaded,
      lastConfetti: lastConfetti, lastQuestion: lastQuestion, lastExplain: lastExplain,
      speechLog: speechLog, muted: muted, volume: volume,
    }),
    logs: logs,
    speechLog: speechLog,
    readTextForStep: readTextForStep,
    stepData: () => stepData(),
  };

  /* ---------------- bootstrap ---------------- */
  function bootstrap() {
    buildBands(); buildObjects(); buildKinds(); buildTrail();
    renderBands(); updateStarCount();
    logs.push({ type: 'boot', band: state.band });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootstrap);
  else bootstrap();
})();
