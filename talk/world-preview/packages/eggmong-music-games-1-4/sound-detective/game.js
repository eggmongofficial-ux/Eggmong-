/* ============================================================
   EGGMONG Music & Rhythm World 04 — SOUND DETECTIVE
   8 synthesized instruments (piano, drum, xylophone, bell, triangle,
   guitar, flute, tambourine) play the SAME 4-note motif (C4 E4 G4 C5).
   Guess the timbre. 4 age bands: 2–6 choices, 1–3 clue stages,
   no penalty, 3rd wrong try → glowing correct card.
   ============================================================ */
(function () {
  'use strict';
  var EG = window.EG;
  EG.initChrome();

  var GAME = 'sound-detective';
  var BADGE = { emoji: '🕵️', name: 'Sound Detective' };
  var PRAISE = ['⭐ Great ear!', '🎉 You got it!', '👏 Detective skills!', '🌟 Amazing!'];
  var CLUE_LABEL = { family: 'Family', how: 'How it is played', look: 'Look' };

  var LEVELS = {
    baby: {
      label: 'BABY 2–3', choices: 2, questions: 3, clueKeys: ['how'], glowAt: 3, hideLabels: true,
      desc: '<b>2 picture choices · 3 questions.</b> Listen to the sound, then tap the picture. No reading needed. After a wrong tap a simple clue appears in pictures &amp; words for a grown-up to read.'
    },
    kids: {
      label: 'KIDS 4–5', choices: 3, questions: 4, clueKeys: ['how', 'look'], glowAt: 3,
      desc: '<b>3 choices · 4 questions.</b> After a wrong tap, clue 1 tells how the instrument is played, clue 2 what it looks like. 3rd wrong try: the answer glows.'
    },
    junior: {
      label: 'JUNIOR 6–7', choices: 4, questions: 4, clueKeys: ['family', 'how', 'look'], glowAt: 3,
      desc: '<b>4 choices · 4 questions.</b> Three clue stages: instrument family → how it is played → what it looks like.'
    },
    explorer: {
      label: 'EXPLORER 8–11', choices: 6, questions: 5, clueKeys: ['family', 'how', 'look'], glowAt: 3,
      desc: '<b>6 choices · 5 questions.</b> The hardest ear training: six instruments to choose from, three clue stages, 3rd wrong try glows.'
    }
  };
  var LEVEL_IDS = ['baby', 'kids', 'junior', 'explorer'];

  var state = { level: 'kids', phase: 'home', session: null, parentsReturn: 'scr-home' };
  var el = {};
  ['ageGrid', 'levelDesc', 'playBtn', 'badgeShelf', 'badgeState', 'parentsBtn', 'doneParentsBtn', 'parentsBackBtn',
    'changeLevelBtn', 'againBtn', 'pillLevel', 'pillQ', 'sdProgress', 'mysteryBtn', 'sdQtext', 'sdChoices', 'sdClue',
    'sdClueTitle', 'sdClueText', 'sdMsg', 'sdNote', 'sdConfetti', 'doneBadge', 'doneTitle', 'doneMsg', 'doneStars', 'doneStats', 'doneConfetti'
  ].forEach(function (id) { el[id] = document.getElementById(id); });

  var pendingTimers = [];
  function later(fn, ms) { var id = setTimeout(fn, ms); pendingTimers.push(id); return id; }
  function clearLater() { pendingTimers.forEach(function (id) { clearTimeout(id); }); pendingTimers = []; }
  function inst(id) { return EG.INST_BY_ID[id]; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- home ---------- */
  function selectLevel(id) {
    if (!LEVELS[id]) return;
    state.level = id;
    EG.$all('.age-btn', el.ageGrid).forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-level') === id ? 'true' : 'false');
    });
    var L = LEVELS[id];
    el.levelDesc.innerHTML = L.desc;
    el.playBtn.textContent = '▶ Play Now (' + L.label.split(' ')[0] + ' · ' + L.questions + ' questions)';
    el.playBtn.setAttribute('aria-label', 'Play Sound Detective at ' + L.label);
    EG.storage.setLast(GAME, { level: id });
  }

  function refreshBadgeShelf() {
    var b = EG.storage.getBadge(GAME);
    if (b) {
      el.badgeShelf.classList.add('is-earned');
      el.badgeState.textContent = 'Earned! ×' + (b.plays || 1) + ' · last: ' + (b.extra && b.extra.level && LEVELS[b.extra.level] ? LEVELS[b.extra.level].label : '') + ' · ' + (b.at || '');
    } else {
      el.badgeShelf.classList.remove('is-earned');
      el.badgeState.textContent = 'Not earned yet — solve one round to earn it.';
    }
  }

  /* ---------- session ---------- */
  function currentQ() { return state.session.questions[state.session.qIndex]; }

  function startSession() {
    clearLater();
    var L = LEVELS[state.level];
    var ids = shuffle(EG.INSTRUMENTS.map(function (i) { return i.id; }));
    var targets = ids.slice(0, L.questions);
    var questions = targets.map(function (tid) {
      var others = shuffle(ids.filter(function (x) { return x !== tid; }));
      var choices = shuffle([tid].concat(others.slice(0, L.choices - 1)));
      return { target: tid, choices: choices };
    });
    state.session = { questions: questions, qIndex: 0, qWrong: 0, qClueStage: 0, solved: 0, firstTry: 0, helpedQuestions: 0, listenCount: 0, progress: questions.map(function () { return false; }) };
    state.phase = 'answer';
    el.pillLevel.textContent = L.label;
    if (!EG.audio.isRunning()) EG.audio.unlock();
    EG.showScreen('scr-play');
    renderQuestion();
  }

  function updateProgress() {
    var se = state.session; var L = LEVELS[state.level];
    el.sdProgress.innerHTML = '';
    for (var i = 0; i < L.questions; i++) {
      var s = document.createElement('span');
      s.className = 'sd-star' + (se.progress[i] ? ' on' : '');
      s.textContent = '⭐';
      el.sdProgress.appendChild(s);
    }
    el.pillQ.textContent = 'Question ' + (se.qIndex + 1) + ' / ' + L.questions;
  }

  function choiceBtn(id) {
    return el.sdChoices.querySelector('.choice[data-inst="' + id + '"]');
  }

  function renderQuestion() {
    var se = state.session; var L = LEVELS[state.level]; var q = currentQ();
    se.qWrong = 0; se.qClueStage = 0; se.qHelped = false;
    state.phase = 'answer';
    el.sdProgress.innerHTML = '';
    updateProgress();
    el.sdClue.hidden = true;
    el.sdClueText.textContent = '';
    el.sdMsg.textContent = '🔊 Listen carefully!';
    el.sdQtext.textContent = 'Which instrument did you hear?';
    el.sdChoices.className = 'sd-choices' + (L.choices === 3 ? ' cols-3' : '');
    el.sdChoices.innerHTML = '';
    q.choices.forEach(function (id) {
      var info = inst(id);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'choice';
      b.setAttribute('data-inst', id);
      b.setAttribute('aria-label', info.name);
      var ico = document.createElement('span'); ico.className = 'choice-ico'; ico.innerHTML = EG.icon(info.icon, 56);
      b.appendChild(ico);
      if (!L.hideLabels) {
        var nm = document.createElement('span'); nm.className = 'choice-name'; nm.textContent = info.name;
        b.appendChild(nm);
      }
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); onChoice(id, b); });
      b.addEventListener('click', function (e) { if (e.detail === 0) onChoice(id, b); });
      el.sdChoices.appendChild(b);
    });
    later(function () { playMystery(); }, 380);
  }

  function playMystery() {
    if (state.phase !== 'answer') return;
    if (!EG.audio.isRunning()) EG.audio.unlock();
    if (!EG.audio.isRunning()) return;
    var q = currentQ();
    EG.playMotif(q.target, EG.audio.now() + 0.06);
    EG.audio.recordOutput();
    state.session.listenCount++;
    el.mysteryBtn.classList.add('is-playing');
    later(function () { el.mysteryBtn.classList.remove('is-playing'); }, 1400);
  }

  function showClues(targetId, stage) {
    var L = LEVELS[state.level]; var info = inst(targetId);
    var keys = L.clueKeys.slice(0, stage);
    var parts = keys.map(function (k) { return '<b style="display:inline;color:var(--ink)">' + CLUE_LABEL[k] + ':</b> ' + EG.escapeHtml(info[k]); });
    el.sdClueTitle.textContent = 'CLUE ' + stage + ' / ' + L.clueKeys.length;
    el.sdClueText.innerHTML = parts.join('<br>');
    el.sdClue.hidden = false;
  }

  function onChoice(id, btn) {
    if (state.phase !== 'answer' || !state.session) return;
    var se = state.session; var L = LEVELS[state.level]; var q = currentQ();
    var info = inst(id);
    if (id === q.target) {
      state.phase = 'transition';
      btn.classList.add('is-correct');
      btn.classList.remove('is-wrong', 'is-glow');
      EG.sfx('correct');
      se.solved++;
      if (se.qWrong === 0 && !se.qHelped) se.firstTry++;
      se.progress[se.qIndex] = true;
      updateProgress();
      el.sdMsg.textContent = PRAISE[(se.solved - 1) % PRAISE.length] + ' It’s the ' + info.name + '!';
      EG.say('Yes! It is the ' + info.name + '.');
      EG.confetti(el.sdConfetti, 18);
      later(nextQuestion, 1150);
    } else {
      se.qWrong++;
      btn.classList.add('is-wrong');
      btn.classList.remove('is-glow');
      EG.sfx('retry');
      var stage = Math.min(se.qWrong, L.clueKeys.length);
      se.qClueStage = stage;
      if (stage > 0) showClues(q.target, stage);
      var correct = choiceBtn(q.target);
      if (se.qWrong >= L.glowAt) {
        se.qHelped = true;
        if (correct) { correct.classList.add('is-glow'); correct.classList.remove('is-wrong'); }
        el.sdMsg.textContent = '🤝 Let’s do it together — tap the glowing card!';
      } else if (se.qWrong === 1) {
        el.sdMsg.textContent = 'Not quite! Listen again and try another card.';
      } else {
        el.sdMsg.textContent = '💡 A new clue appeared! Try again.';
      }
    }
  }

  function nextQuestion() {
    var se = state.session; var L = LEVELS[state.level];
    if (se.qHelped) se.helpedQuestions++;
    if (se.qIndex + 1 < se.questions.length) {
      se.qIndex++;
      renderQuestion();
    } else {
      finishSession();
    }
  }

  function finishSession() {
    clearLater();
    var se = state.session; var L = LEVELS[state.level];
    state.phase = 'done';
    var stars = se.helpedQuestions === 0 ? 5 : 4;
    var earned = EG.storage.earnBadge(GAME, { level: state.level, solved: se.solved, questions: se.questions.length, firstTry: se.firstTry });
    el.doneBadge.textContent = BADGE.emoji;
    el.doneTitle.textContent = 'Case closed!';
    el.doneMsg.textContent = BADGE.name + ' badge earned! (' + L.label + ')';
    el.doneStars.innerHTML = '';
    for (var i = 0; i < 5; i++) {
      var st = document.createElement('span');
      st.className = 'star' + (i < stars ? ' on' : '');
      st.textContent = '⭐';
      st.style.animationDelay = (0.12 * i) + 's';
      el.doneStars.appendChild(st);
    }
    el.doneStars.setAttribute('aria-label', stars + ' of 5 stars');
    el.doneStats.textContent = L.label + ' · solved ' + se.solved + ' / ' + se.questions.length + ' · first-try ' + se.firstTry + ' · heard ' + se.listenCount + ' plays' + (se.helpedQuestions ? ' · glow help ×' + se.helpedQuestions : '') + ' · Saved ×' + (earned.plays || 1);
    el.doneConfetti.innerHTML = '';
    EG.confetti(el.doneConfetti, 44);
    EG.sfx('badge');
    EG.say('Hooray! You earned the Sound Detective badge!');
    refreshBadgeShelf();
    EG.showScreen('scr-done');
  }

  /* ---------- navigation ---------- */
  el.ageGrid.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.age-btn') : null;
    if (!b) return;
    selectLevel(b.getAttribute('data-level'));
    EG.sfx('click');
  });
  el.playBtn.addEventListener('click', function () { startSession(); });
  el.againBtn.addEventListener('click', function () { startSession(); });
  el.mysteryBtn.addEventListener('click', function () { playMystery(); });
  el.changeLevelBtn.addEventListener('click', function () {
    clearLater(); state.session = null; state.phase = 'home';
    EG.showScreen('scr-home'); refreshBadgeShelf();
  });
  function openParents(from) { state.parentsReturn = from; EG.showScreen('scr-parents'); EG.updateAudioPanels(); }
  el.parentsBtn.addEventListener('click', function () { openParents('scr-home'); });
  el.doneParentsBtn.addEventListener('click', function () { openParents('scr-done'); });
  el.parentsBackBtn.addEventListener('click', function () { EG.showScreen(state.parentsReturn); });

  /* ---------- init ---------- */
  var last = EG.storage.getLast(GAME);
  selectLevel(last.level && LEVELS[last.level] ? last.level : 'kids');
  refreshBadgeShelf();

  /* ---------- QA / debug hook (read-only state) ---------- */
  window.EG_GAME = {
    game: GAME,
    levels: LEVEL_IDS.slice(),
    getLevel: function () { return state.level; },
    getPhase: function () { return state.phase; },
    getState: function () {
      var se = state.session;
      var out = { phase: state.phase, level: state.level };
      if (se) {
        var q = currentQ();
        out.qIndex = se.qIndex; out.qCount = se.questions.length; out.target = q.target; out.choices = q.choices.slice();
        out.wrong = se.qWrong; out.clueStage = se.qClueStage; out.helped = !!se.qHelped; out.solved = se.solved;
        out.firstTry = se.firstTry; out.listenCount = se.listenCount; out.progress = se.progress.slice();
        out.hasClue = !el.sdClue.hidden; out.glowVisible = !!el.sdChoices.querySelector('.choice.is-glow');
      }
      return out;
    },
    audioMetrics: function () { return EG.audio.metrics(); }
  };
})();
