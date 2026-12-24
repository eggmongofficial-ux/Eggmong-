/* ============================================================
   EGGMONG Games 17–20 — shared rule/script-based game engine
   - 4 exclusive age bands: BABY 2–3 · KIDS 4–5 · JUNIOR 6–7 · EXPLORER 8–11
     (band ids come from the reused mission packs: baby_2_4, kids_4_6,
      junior_6_8, explorer_8_12; display labels follow the brief)
   - Listening: Web Audio synthesized SFX + English speechSynthesis TTS
   - No timer, no penalties, no ads, no network requests, no child data.
   - Microphone speech recognition: NOT implemented (touch only).
   - localStorage is used only for: last band + length, round cursor,
     star total, earned badge ids. No free text, no personal data.
   ============================================================ */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  var BAND_ORDER = ['baby_2_4', 'kids_4_6', 'junior_6_8', 'explorer_8_12'];
  var BANDS = {
    baby_2_4: { label: 'BABY 2–3', short: 'BABY', icon: '🍼', blurbDefault: 'Listen and tap the picture · 2 choices' },
    kids_4_6: { label: 'KIDS 4–5', short: 'KIDS', icon: '🧩', blurbDefault: 'Listen, look, and pick · 3 choices' },
    junior_6_8: { label: 'JUNIOR 6–7', short: 'JUNIOR', icon: '✏️', blurbDefault: 'Finish the sentence · 3 choices' },
    explorer_8_12: { label: 'EXPLORER 8–11', short: 'EXPLORER', icon: '🔎', blurbDefault: 'Listen to clues and solve · 3 choices' }
  };
  var LENGTHS = [5, 10, 15];
  var CHARS = {
    eggmong: 'EGGMONG', bemong: 'BEMONG', qumong: 'QUMONG', jjamong: 'JJAMONG', shumong: 'SHUMONG',
    raramong: 'RARAMONG', rocco: 'ROCCO', byeolsarang: 'BYEOLSARANG', tamong: 'TAMONG'
  };
  var CHAR_ORDER = ['eggmong', 'bemong', 'qumong', 'jjamong', 'shumong', 'raramong', 'rocco', 'byeolsarang', 'tamong'];
  var LS_KEY = 'eggmong.games17_20.v1';
  var PRAISE = ['Great job!', 'Awesome!', 'You got it!', 'Super!', 'Well done!', 'Hooray!'];
  var TRY_AGAIN = ['Try again! Listen and look.', 'Almost! Tap another picture.', 'Good try! Listen once more.'];
  var CONF_COLORS = ['#FF8A7A', '#FFD966', '#7ED6A5', '#7CC9F5', '#C4A3FF', '#FF9CC2'];

  var cfg = null, pack = null, levels = {}, store = null, sel = { band: 'kids_4_6', len: 5 };
  var round = null, current = null, lock = false, demoTimeout = null, speakTimeout = null;

  /* ---------------- local storage (minimal) ---------------- */
  function defaultStore() { return { prefs: {}, cursor: {}, badges: {}, stars: {} }; }
  function loadStore() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (!raw) return defaultStore();
      var o = JSON.parse(raw);
      if (!o || typeof o !== 'object') return defaultStore();
      o.prefs = o.prefs && typeof o.prefs === 'object' ? o.prefs : {};
      o.cursor = o.cursor && typeof o.cursor === 'object' ? o.cursor : {};
      o.badges = o.badges && typeof o.badges === 'object' ? o.badges : {};
      o.stars = o.stars && typeof o.stars === 'object' ? o.stars : {};
      return o;
    } catch (e) { return defaultStore(); }
  }
  function saveStore() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(store)); } catch (e) { /* private mode: keep in memory only */ }
  }

  /* ---------------- sound (Web Audio, local) ---------------- */
  var Sound = {
    ctx: null, vol: 0.7, muted: false,
    ensure: function () {
      if (this.muted) return null;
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
      dur = dur || 0.12; type = type || 'sine'; when = when || 0; gain = gain || 0.12;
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
    tap: function () { this.tone(520, 0.06, 'triangle', 0, 0.10); },
    pick: function () { this.tone(660, 0.08, 'triangle', 0, 0.11); this.tone(880, 0.10, 'triangle', 0.07, 0.09); },
    correct: function () { var s = [523, 659, 784]; for (var i = 0; i < s.length; i++) { this.tone(s[i], 0.18, 'triangle', i * 0.08, 0.11); } },
    gentle: function () { this.tone(330, 0.12, 'sine', 0, 0.09); this.tone(294, 0.15, 'sine', 0.10, 0.07); },
    win: function () { var s = [523, 659, 784, 1047, 1319]; for (var i = 0; i < s.length; i++) { this.tone(s[i], 0.22, 'triangle', i * 0.09, 0.11); } }
  };

  var Speech = {
    speak: function (text) {
      try {
        if (Sound.muted) return false;
        if (!('speechSynthesis' in window) || typeof window.SpeechSynthesisUtterance !== 'function') return false;
        window.speechSynthesis.cancel();
        var u = new window.SpeechSynthesisUtterance(String(text || ''));
        u.lang = 'en-US';
        u.rate = 0.9; u.pitch = 1.05;
        u.volume = Math.max(0, Math.min(1, Sound.vol));
        window.speechSynthesis.speak(u);
        return true;
      } catch (e) { return false; }
    }
  };

  function iconFor(word) {
    var k = String(word || '').trim().toLowerCase();
    var map = window.EGGMONG_ICONS || {};
    return map[k] || '✨';
  }
  function isLetter(word) { return /^[a-z]$/i.test(String(word || '').trim()); }

  /* ---------------- badges ---------------- */
  function badgeDefs() {
    var d = [{ id: 'first-round', icon: '🎈', label: 'First Round' }];
    BAND_ORDER.forEach(function (id) { d.push({ id: 'band-' + id, icon: BANDS[id].icon, label: 'Finished ' + BANDS[id].label }); });
    d.push({ id: 'stars-5', icon: '⭐', label: '5 Stars' });
    d.push({ id: 'stars-15', icon: '🌟', label: '15 Stars' });
    d.push({ id: 'stars-30', icon: '👑', label: '30 Stars' });
    return d;
  }
  function earnedIds() { return Array.isArray(store.badges[cfg.id]) ? store.badges[cfg.id] : []; }
  function earnedBadgeDefs() {
    var ids = earnedIds(), map = {};
    badgeDefs().forEach(function (b) { map[b.id] = b; });
    return ids.map(function (id) { return map[id]; }).filter(Boolean);
  }

  /* ---------------- confetti ---------------- */
  function confettiBurst(anchor) {
    var layer = $('#confettiLayer'); if (!layer) return;
    var vw = window.innerWidth, vh = window.innerHeight;
    var cx = vw / 2, cy = Math.min(vh * 0.42, 360);
    if (anchor && anchor.getBoundingClientRect) {
      var r = anchor.getBoundingClientRect();
      if (r.width > 0) { cx = r.left + r.width / 2; cy = r.top + Math.min(r.height / 2, 120); }
    }
    var n = 14;
    for (var i = 0; i < n; i++) {
      var p = document.createElement('span');
      p.className = 'confetti';
      p.style.left = Math.round(cx + (Math.random() - 0.5) * Math.min(vw * 0.7, 420)) + 'px';
      p.style.top = Math.round(Math.max(20, cy)) + 'px';
      p.style.background = CONF_COLORS[i % CONF_COLORS.length];
      p.style.setProperty('--dx', Math.round((Math.random() - 0.5) * 260) + 'px');
      p.style.setProperty('--dy', Math.round(160 + Math.random() * 240) + 'px');
      p.style.setProperty('--rot', Math.round(Math.random() * 720 - 360) + 'deg');
      p.style.animationDelay = Math.round(Math.random() * 110) + 'ms';
      layer.appendChild(p);
      (function (el) { window.setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 1750); })(p);
    }
  }

  /* ---------------- top bar ---------------- */
  function updateSoundBtn() {
    var btn = $('#soundBtn'); if (!btn) return;
    btn.setAttribute('aria-pressed', String(!Sound.muted));
    btn.textContent = Sound.muted ? '🔇 Sound off' : '🔊 Sound on';
  }
  function wireTopbar() {
    var sb = $('#soundBtn');
    if (sb) sb.addEventListener('click', function () {
      Sound.muted = !Sound.muted;
      if (Sound.muted) { try { window.speechSynthesis.cancel(); } catch (e) {} } else { Sound.tap(); }
      updateSoundBtn();
    });
    var vol = $('#volSlider');
    if (vol) vol.addEventListener('input', function () {
      Sound.vol = Math.max(0, Math.min(1, Number(this.value) / 100));
      if (Sound.vol > 0 && Sound.muted) { Sound.muted = false; updateSoundBtn(); }
    });
    var pb = $('#parentsTopBtn');
    if (pb) pb.addEventListener('click', function () { Sound.tap(); showParents(); });
    document.addEventListener('pointerdown', function () { Sound.ensure(); }, { passive: true });
    updateSoundBtn();
  }

  /* ---------------- home ---------------- */
  function heroArtHTML() {
    var chars = [cfg.mascot].concat(cfg.extras || []);
    var c1 = chars[0] || 'eggmong', c2 = chars[1] || 'bemong', c3 = chars[2] || 'qumong';
    return '<div class="hero-art" aria-hidden="true">' +
      '<img class="hero-char c1" src="../../../../../assets/chars/char-' + c1 + '.jpg" alt="">' +
      '<img class="hero-char c2" src="../../../../../assets/chars/char-' + c2 + '.jpg" alt="">' +
      '<img class="hero-char c3" src="../../../../../assets/chars/char-' + c3 + '.jpg" alt="">' +
      '<span class="hero-emoji">' + (cfg.emoji || '🎮') + '</span></div>';
  }

  function bandBlurb(id) {
    return (cfg.bandBlurbs && cfg.bandBlurbs[id]) || BANDS[id].blurbDefault;
  }

  function homeHTML() {
    var bandBtns = BAND_ORDER.map(function (id) {
      var L = levels[id];
      return '<button type="button" class="band-btn" data-band="' + id + '" aria-pressed="' + (sel.band === id ? 'true' : 'false') + '">' +
        '<span class="band-badge">' + BANDS[id].label + '</span>' +
        '<span class="band-blurb">' + esc(bandBlurb(id)) + ' · ' + (L ? L.missions.length : 16) + ' missions</span></button>';
    }).join('');
    var lenBtns = LENGTHS.map(function (n) {
      var lab = n === 5 ? 'Short · 5' : n === 10 ? 'Medium · 10' : 'Long · 15';
      return '<button type="button" class="len-btn" data-len="' + n + '" aria-pressed="' + (sel.len === n ? 'true' : 'false') + '"><strong>' + lab + '</strong><span>missions</span></button>';
    }).join('');
    var badges = earnedBadgeDefs();
    var badgeHTML = badges.length
      ? badges.map(function (b) { return '<span class="badge-chip">' + b.icon + ' ' + esc(b.label) + '</span>'; }).join('')
      : '<span class="badge-chip empty">No badges yet — finish a round to earn one!</span>';
    var playLabel = '▶ Play Now (' + BANDS[sel.band].short + ' · ' + sel.len + ')';

    return '<section class="screen" id="screen-home" aria-labelledby="homeTitle">' +
      '<div class="hero">' +
        '<div class="hero-copy">' +
          '<p class="kicker">' + esc(cfg.kicker) + '</p>' +
          '<h1 id="homeTitle">' + esc(cfg.title) + '</h1>' +
          '<p class="hero-desc">' + esc(cfg.description) + '</p>' +
          '<div class="hero-chips">' +
            '<span class="chip">⏱️ No timer</span><span class="chip">🚫 No ads</span>' +
            '<span class="chip">☁️ No data upload</span><span class="chip">👆 Tap only · no mic</span>' +
          '</div>' +
        '</div>' + heroArtHTML() +
      '</div>' +
      '<p class="mic-note">🎤 <strong>Microphone speech recognition is not implemented.</strong> This prototype uses pre-written scripts and your device\'s English text-to-speech. Every mission can be finished by tapping.</p>' +
      '<section class="block" aria-labelledby="bandHead">' +
        '<div class="block-head"><span class="step" aria-hidden="true">1</span><h2 id="bandHead">Pick a level</h2><span class="sub">Ages are a guide only — no birthdate needed</span></div>' +
        '<div class="band-grid" role="group" aria-label="Four age levels">' + bandBtns + '</div>' +
      '</section>' +
      '<section class="block" aria-labelledby="lenHead">' +
        '<div class="block-head"><span class="step" aria-hidden="true">2</span><h2 id="lenHead">Pick a round length</h2><span class="sub">No timer · take your time</span></div>' +
        '<div class="len-grid" role="group" aria-label="Round length">' + lenBtns + '</div>' +
      '</section>' +
      '<div class="play-row"><button type="button" id="playBtn" class="play-btn">' + playLabel + '</button></div>' +
      '<section class="badge-shelf" aria-labelledby="badgeHead"><h3 id="badgeHead">🏅 Your badges on this device</h3><div class="badge-list" id="badgeShelf">' + badgeHTML + '</div></section>' +
      '<div class="note-block">' +
        '<p><strong>Script/Rule-based Game Prototype (NOT Generative AI)</strong> · No ads or data uploaded · No timer and no penalties.</p>' +
        '<p>Same mission words as the EGGMONG workbook · free 2-page sample and workbook link are in the Parents Corner.</p>' +
        '<p style="margin-top:8px"><button type="button" class="act-btn" id="parentsHomeBtn">👨‍👩‍👧 Parents Corner — workbook &amp; free worksheet</button></p>' +
      '</div>' +
    '</section>';
  }

  function refreshHomeSelections() {
    $$('.band-btn').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.band === sel.band ? 'true' : 'false'); });
    $$('.len-btn').forEach(function (b) { b.setAttribute('aria-pressed', Number(b.dataset.len) === sel.len ? 'true' : 'false'); });
    var pb = $('#playBtn');
    if (pb) pb.textContent = '▶ Play Now (' + BANDS[sel.band].short + ' · ' + sel.len + ')';
  }

  function showHome() {
    if (demoTimeout) { clearTimeout(demoTimeout); demoTimeout = null; }
    if (speakTimeout) { clearTimeout(speakTimeout); speakTimeout = null; }
    round = null; current = null; lock = false;
    var root = $('#gameRoot');
    root.innerHTML = homeHTML();
    $$('.band-btn', root).forEach(function (b) {
      b.addEventListener('click', function () { sel.band = b.dataset.band; Sound.tap(); refreshHomeSelections(); });
    });
    $$('.len-btn', root).forEach(function (b) {
      b.addEventListener('click', function () { sel.len = Number(b.dataset.len); Sound.tap(); refreshHomeSelections(); });
    });
    var pb = $('#playBtn', root);
    if (pb) pb.addEventListener('click', function () { Sound.pick(); startRound(); });
    var pbh = $('#parentsHomeBtn', root);
    if (pbh) pbh.addEventListener('click', function () { Sound.tap(); showParents(); });
    window.scrollTo(0, 0);
  }

  /* ---------------- play ---------------- */
  function startRound() {
    if (!levels[sel.band]) return;
    var pool = levels[sel.band].missions;
    var len = Math.min(sel.len, pool.length);
    var key = cfg.id + '|' + sel.band;
    var cur = Number(store.cursor[key] || 0);
    if (!isFinite(cur) || cur < 0) cur = 0;
    cur = cur % pool.length;
    var picks = [], seen = {};
    for (var i = 0; i < pool.length && picks.length < len; i++) {
      var m = pool[(cur + i) % pool.length];
      if (!seen[m.id]) { seen[m.id] = true; picks.push(m); }
    }
    store.cursor[key] = (cur + picks.length) % pool.length;
    store.prefs[cfg.id] = { band: sel.band, len: sel.len };
    saveStore();
    round = { band: sel.band, len: picks.length, missions: picks, idx: 0, stars: 0, retried: 0 };
    lock = false;
    showPlay();
  }

  function showPlay() {
    var root = $('#gameRoot');
    root.innerHTML = '<section class="screen" id="screen-play" aria-label="Play">' +
      '<div class="play-head">' +
        '<div class="play-meta">' +
          '<span class="play-chip accent" id="playBandChip"></span>' +
          '<span class="play-chip" id="playCount"></span>' +
          '<span class="play-chip" id="playStars">⭐ 0</span>' +
        '</div>' +
        '<div class="progress-dots" id="progressDots" aria-hidden="true"></div>' +
      '</div>' +
      '<section class="mission-card">' +
        '<div class="buddy-row">' +
          '<div class="buddy-avatar"><img id="buddyImg" alt=""></div>' +
          '<div class="prompt-box" id="promptBox"></div>' +
        '</div>' +
        '<div class="play-actions">' +
          '<button type="button" id="hearBtn" class="act-btn act-hear">🔊 Hear it!</button>' +
          '<button type="button" id="hintBtn" class="act-btn act-hint">💡 Hint</button>' +
          '<button type="button" id="roundHomeBtn" class="act-btn">🏠 Change level</button>' +
        '</div>' +
        '<div class="demo-note" id="demoNote" hidden></div>' +
        '<div class="hint-panel" id="hintPanel" hidden></div>' +
        '<div class="choice-grid" id="choiceGrid" aria-label="Answer choices"></div>' +
        '<div class="feedback" id="feedback" role="status" aria-live="polite"></div>' +
      '</section>' +
    '</section>';

    $('#hearBtn').addEventListener('click', function () {
      if (!current) return;
      Sound.tap();
      Speech.speak(current.speech || current.prompt || current.answer);
    });
    $('#hintBtn').addEventListener('click', function () { Sound.tap(); showHint(); });
    $('#roundHomeBtn').addEventListener('click', function () { Sound.tap(); showHome(); });
    $('#choiceGrid').addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.choice-btn') : null;
      if (btn) onChoose(btn);
    });
    renderMission();
    window.scrollTo(0, 0);
  }

  function renderMission() {
    var m = round.missions[round.idx];
    current = m;
    lock = false;
    var L = levels[round.band];
    var showText = !(L && L.rules && L.rules.screenText === false);
    var buddy = (m.demo && m.demo.buddy) || CHAR_ORDER[round.idx % CHAR_ORDER.length];
    if (!CHARS[buddy]) buddy = 'eggmong';

    $('#playBandChip').textContent = BANDS[round.band].label;
    $('#playCount').textContent = 'Mission ' + (round.idx + 1) + ' / ' + round.len;
    $('#playStars').textContent = '⭐ ' + round.stars;

    var dots = '';
    for (var i = 0; i < round.len; i++) {
      dots += '<span class="dot' + (i < round.idx ? ' done' : (i === round.idx ? ' now' : '')) + '"></span>';
    }
    $('#progressDots').innerHTML = dots;

    var bImg = $('#buddyImg');
    bImg.src = '../../../../../assets/chars/char-' + buddy + '.jpg';
    bImg.alt = CHARS[buddy] + ' character';

    var promptBox = $('#promptBox');
    if (showText) {
      var ptxt = m.prompt || m.speech || '';
      promptBox.innerHTML = '<div><span class="prompt-text">' + esc(ptxt) + '</span>' +
        (m.extension ? ' <span class="ext-chip">Challenge</span>' : '') + '</div>';
      promptBox.setAttribute('aria-label', 'Question: ' + ptxt);
    } else {
      promptBox.innerHTML = '<span class="listen-only" role="img" aria-label="Listen and tap the picture">🔊</span>';
      promptBox.setAttribute('aria-label', 'Listen and tap the picture');
    }

    var grid = $('#choiceGrid');
    grid.className = 'choice-grid count-' + m.choices.length;
    grid.innerHTML = m.choices.map(function (c) {
      var letter = isLetter(c);
      var pic = letter
        ? '<span class="choice-letter" aria-hidden="true">' + esc(c) + '</span>'
        : '<span class="choice-emoji" aria-hidden="true">' + iconFor(c) + '</span>';
      return '<button type="button" class="choice-btn' + (showText ? '' : ' no-text') + '" data-value="' + esc(c) + '" aria-label="' + esc(c) + '">' +
        pic + '<span class="choice-label">' + esc(c) + '</span></button>';
    }).join('');

    var hp = $('#hintPanel'); hp.hidden = true; hp.innerHTML = '';
    var fb = $('#feedback'); fb.textContent = ''; fb.className = 'feedback';

    var demoNote = $('#demoNote');
    if (round.idx === 0 && m.demo && m.demo.line) {
      demoNote.hidden = false;
      demoNote.textContent = '👀 ' + CHARS[buddy] + ': "' + m.demo.line + '"';
      var ansBtn = $$('.choice-btn', grid).filter(function (b) { return b.dataset.value === m.answer; })[0];
      if (ansBtn) {
        ansBtn.classList.add('demo-pulse');
        if (demoTimeout) clearTimeout(demoTimeout);
        demoTimeout = window.setTimeout(function () { ansBtn.classList.remove('demo-pulse'); }, 2600);
      }
    } else {
      demoNote.hidden = true; demoNote.textContent = '';
    }

    var spokenId = m.id;
    if (speakTimeout) clearTimeout(speakTimeout);
    speakTimeout = window.setTimeout(function () {
      if (current && current.id === spokenId) Speech.speak(m.speech || m.prompt || '');
    }, 300);
  }

  function showHint() {
    if (!current) return;
    var m = current;
    var panel = $('#hintPanel');
    var steps = Array.isArray(m.hintSteps) ? m.hintSteps : [];
    panel.innerHTML = '<p><strong>💡 ' + esc(m.hint || 'Listen again and look at the pictures.') + '</strong></p>' +
      (steps.length ? '<ol>' + steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' : '');
    panel.hidden = false;
    Speech.speak(m.hint || 'Listen again and look at the pictures.');
    var ans = $$('.choice-btn', $('#choiceGrid')).filter(function (b) { return b.dataset.value === m.answer; })[0];
    if (ans) {
      ans.classList.add('hint-glow');
      window.setTimeout(function () { ans.classList.remove('hint-glow'); }, 1700);
    }
  }

  function onChoose(btn) {
    if (lock || !current || !round) return;
    var m = current;
    var val = btn.dataset.value;
    if (val === m.answer) {
      lock = true;
      btn.classList.add('correct');
      btn.classList.remove('wrong');
      round.stars += 1;
      var praise = PRAISE[(round.idx + round.stars) % PRAISE.length];
      var fb = $('#feedback');
      fb.textContent = praise + ' ' + m.answer + '!';
      fb.className = 'feedback ok';
      var live = $('#srLive'); if (live) live.textContent = praise + ' ' + m.answer;
      $('#playStars').textContent = '⭐ ' + round.stars;
      var dots = $$('#progressDots .dot');
      if (dots[round.idx]) { dots[round.idx].classList.remove('now'); dots[round.idx].classList.add('done'); }
      Sound.correct();
      confettiBurst(btn);
      Speech.speak(praise + ' ' + m.answer + '!');
      window.setTimeout(function () {
        if (!round) return;
        round.idx += 1;
        if (round.idx >= round.missions.length) finishRound();
        else renderMission();
      }, 1150);
    } else {
      btn.classList.remove('wrong');
      void btn.offsetWidth;
      btn.classList.add('wrong');
      window.setTimeout(function () { btn.classList.remove('wrong'); }, 540);
      var msg = TRY_AGAIN[round.retried % TRY_AGAIN.length];
      round.retried += 1;
      var fb2 = $('#feedback');
      fb2.textContent = msg;
      fb2.className = 'feedback try';
      var live2 = $('#srLive'); if (live2) live2.textContent = msg;
      Sound.gentle();
      Speech.speak(msg);
    }
  }

  /* ---------------- done ---------------- */
  function finishRound() {
    var totalStars = Number(store.stars[cfg.id] || 0) + round.stars;
    store.stars[cfg.id] = totalStars;
    var ids = earnedIds().slice();
    var defs = badgeDefs(), defMap = {};
    defs.forEach(function (d) { defMap[d.id] = d; });
    var newly = [];
    function award(id) {
      if (ids.indexOf(id) < 0 && defMap[id]) { ids.push(id); newly.push(defMap[id]); }
    }
    award('first-round');
    award('band-' + round.band);
    if (totalStars >= 5) award('stars-5');
    if (totalStars >= 15) award('stars-15');
    if (totalStars >= 30) award('stars-30');
    store.badges[cfg.id] = ids;
    saveStore();

    var r = round;
    var shelf = earnedBadgeDefs().map(function (b) { return '<span class="badge-chip">' + b.icon + ' ' + esc(b.label) + '</span>'; }).join('');
    var newHTML = newly.length
      ? '<div class="done-badges" id="doneBadges">' + newly.map(function (b) { return '<span class="badge-card new">' + b.icon + ' ' + esc(b.label) + '</span>'; }).join('') + '</div>'
      : '';

    $('#gameRoot').innerHTML = '<section class="screen" id="screen-done" aria-labelledby="doneTitle">' +
      '<div class="done-card">' +
        '<div class="done-emoji" aria-hidden="true">🎉</div>' +
        '<h1 class="done-title" id="doneTitle">Hooray! You did it!</h1>' +
        '<p class="done-sub">' + esc(cfg.title) + ' · ' + BANDS[r.band].label + ' · ' + r.len + ' missions</p>' +
        '<div class="done-stars" id="doneStars">⭐ × ' + r.stars + ' <span style="font-size:15px;letter-spacing:0">(total ⭐ ' + totalStars + ')</span></div>' +
        newHTML +
        '<div class="badge-shelf"><h3>Your badges on this device</h3><div class="badge-list" id="doneShelf">' + shelf + '</div></div>' +
        '<div class="done-actions">' +
          '<button type="button" class="act-btn primary" id="againBtn">▶ Play Again</button>' +
          '<button type="button" class="act-btn" id="changeBtn">🏠 Change Level</button>' +
          '<button type="button" class="act-btn" id="parentsBtn2">👨‍👩‍👧 Parents Corner</button>' +
        '</div>' +
        '<p style="margin-top:12px;font-size:13px;color:var(--ink-soft)">No timer · no penalties · no ads · saved on this device only.</p>' +
      '</div></section>';

    $('#againBtn').addEventListener('click', function () { Sound.pick(); startRound(); });
    $('#changeBtn').addEventListener('click', function () { Sound.tap(); showHome(); });
    $('#parentsBtn2').addEventListener('click', function () { Sound.tap(); showParents(); });

    var live = $('#srLive'); if (live) live.textContent = 'Hooray! You did it!';
    Sound.win();
    confettiBurst(null);
    Speech.speak('Hooray! Great job! You finished ' + r.len + ' missions and earned a badge.');
    window.scrollTo(0, 0);
  }

  /* ---------------- parents corner ---------------- */
  function parentsHTML() {
    var sb = pack.sourceBook || {};
    var parts = Array.isArray(sb.parts) ? sb.parts : [];
    var songs = Array.isArray(pack.songCandidates) ? pack.songCandidates : [];
    var sales = (pack.assetStatus && pack.assetStatus.salesLink) || {};
    var etsyUrl = sales.url || '';
    var etsyNote = sales.note || 'Etsy listing (verified 2026-12-22)';
    var theme = pack.theme || {};
    var L = levels[sel.band];
    var refs = [], seenRef = {};
    if (L) {
      L.missions.forEach(function (m) {
        (m.bookRef || []).forEach(function (r) { if (!seenRef[r]) { seenRef[r] = true; refs.push(r); } });
      });
    }
    var refHTML = refs.map(function (r) { return '<span class="ref-chip">' + esc(r) + '</span>'; }).join('');
    var partHTML = parts.map(function (p) {
      var words = Array.isArray(p.words) && p.words.length ? '<span class="part-words"> · ' + esc(p.words.join(', ')) + '</span>' : '';
      return '<li><span class="part-name">' + esc(p.part) + '</span>' + (p.pages ? ' <span class="part-words">(pp. ' + esc(p.pages) + ')</span>' : '') + words + '</li>';
    }).join('');
    var songHTML = songs.map(function (s) {
      return '<li><strong>' + esc(s.code || '') + '</strong> ' + esc(s.title || '') + (s.bookPage ? ' <span class="part-words">(p.' + esc(s.bookPage) + ')</span>' : '') + '</li>';
    }).join('');
    var tipsHTML = (cfg.tips || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');

    var warn = '';
    if (cfg.emotionGate) {
      warn = '<section class="warn-card" aria-labelledby="emoGate">' +
        '<span class="warn-gate">EMO-GATE-01 · BLOCKED_PENDING_EXPERT_REVIEW · NOT Medical/Counseling Advice</span>' +
        '<h2 id="emoGate">Internal test only — not ready for children or the public</h2>' +
        '<p><strong>This is a feelings-vocabulary practice activity.</strong> It is not a diagnostic, counseling, or therapy tool. It does not assess, label, or score a child\'s mental health.</p>' +
        '<ul>' +
          '<li>Do not publish, share, or use this game with children until a qualified child-safety / mental-health expert has reviewed it.</li>' +
          '<li>There are no “wrong feelings” and no blame. Every answer is a chance to name a feeling and talk about it.</li>' +
          '<li>If you have concerns about a child\'s feelings or safety, talk with a qualified professional (a pediatrician, school counselor, or local child-health service).</li>' +
        '</ul>' +
      '</section>';
    }

    return '<section class="screen" id="screen-parents" aria-labelledby="parentsTitle">' +
      '<div class="parents-head">' +
        '<button type="button" class="parents-back" id="parentsBackBtn">← Back to game</button>' +
        '<h1 id="parentsTitle">Parents Corner</h1>' +
        '<p class="sub">For grown-ups · EGGMONG Game ' + esc(cfg.number) + ' · ' + esc(cfg.title) + ' · Theme ' + esc(theme.number || '') + ' ' + esc(theme.title || '') + '</p>' +
      '</div>' + warn +
      '<div class="parents-grid">' +
        '<section class="p-card wide" aria-labelledby="pcBook">' +
          '<h2 id="pcBook">📘 Pair it with the workbook</h2>' +
          '<p><strong>' + esc(theme.bookTitle || sb.file || '') + '</strong></p>' +
          '<p class="meta">' + esc(sb.pages || 80) + '-page workbook · ages ' + esc(sb.age || '3–7') + ' · 10 songs (pp. 63–70) · ' + parts.length + ' parts</p>' +
          '<p>This game reuses the mission words and prompts from the same EGGMONG workbook. Read a page together after the game, or play the game after a workbook page for extra listening practice.</p>' +
          '<div class="resource-links">' +
            (etsyUrl ? '<a class="btn-link etsy" id="etsyLink" href="' + esc(etsyUrl) + '" target="_blank" rel="noopener">🛒 ' + esc(cfg.etsyLabel || 'View the workbook on Etsy') + ' ↗ <small>external link</small></a>' : '') +
            (cfg.samplePdf ? '<a class="btn-link" id="samplePdfLink" href="' + esc(cfg.samplePdf) + '" target="_blank" rel="noopener">📄 ' + esc(cfg.sampleLabel || 'Free 2-page sample (PDF)') + '</a>' : '') +
          '</div>' +
          '<p class="meta">' + esc(etsyNote) + ' · The free 2-page sample is a real excerpt from the workbook, stored locally in this test folder (no tracking, no download counter).</p>' +
        '</section>' +
        '<section class="p-card" aria-labelledby="pcLevel">' +
          '<h2 id="pcLevel">🎯 Practising now: ' + BANDS[sel.band].label + '</h2>' +
          '<p>Book pages referenced by this level\'s missions:</p>' +
          '<div class="ref-list">' + (refHTML || '<span class="ref-chip">—</span>') + '</div>' +
        '</section>' +
        '<section class="p-card" aria-labelledby="pcParts">' +
          '<h2 id="pcParts">🗂️ What is inside the workbook</h2>' +
          '<ul class="part-list" id="partList">' + partHTML + '</ul>' +
        '</section>' +
        '<section class="p-card wide" aria-labelledby="pcSongs">' +
          '<h2 id="pcSongs">🎵 Songs from the workbook (pp. 63–70)</h2>' +
          '<ol class="song-list" id="songList">' + songHTML + '</ol>' +
          '<p class="meta">Track names are from the workbook and its audio list. This prototype does not stream or store the songs — it uses short synthesized effects and device text-to-speech only.</p>' +
        '</section>' +
        '<section class="p-card" aria-labelledby="pcTips">' +
          '<h2 id="pcTips">🏠 Try it at home</h2>' +
          '<ul class="tips-list">' + tipsHTML + '</ul>' +
        '</section>' +
        '<section class="p-card" aria-labelledby="pcAbout">' +
          '<h2 id="pcAbout">🔒 What this prototype is — and is not</h2>' +
          '<ul class="about-list">' +
            '<li>Script and rule-based game only — <strong>not generative AI</strong>.</li>' +
            '<li>Sound: Web Audio synthesized effects + your device\'s English text-to-speech (speechSynthesis). No recorded human voice.</li>' +
            '<li><strong>Microphone speech recognition is not implemented.</strong> The page never asks for microphone permission; every mission is finished by tapping. The <em>“Say it!”</em> microphone button is intentionally not shown.</li>' +
            '<li>No timer, no penalties, no ads, no accounts.</li>' +
            '<li>No child data is collected, uploaded, or shared. No external API calls.</li>' +
            '<li>Saved on this device only (localStorage): last level + round length, ⭐ total, earned badge ids. No free text, no birthdate, no name.</li>' +
          '</ul>' +
          '<button type="button" class="reset-btn" id="resetProgress">🧹 Reset saved progress for this game</button>' +
          '<span id="resetStatus" class="meta" role="status" aria-live="polite" style="margin-left:8px;font-size:13px"></span>' +
        '</section>' +
      '</div>' +
    '</section>';
  }

  function showParents() {
    if (demoTimeout) { clearTimeout(demoTimeout); demoTimeout = null; }
    if (speakTimeout) { clearTimeout(speakTimeout); speakTimeout = null; }
    var root = $('#gameRoot');
    root.innerHTML = parentsHTML();
    $('#parentsBackBtn').addEventListener('click', function () { Sound.tap(); showHome(); });
    $('#resetProgress').addEventListener('click', function () {
      try {
        delete store.badges[cfg.id];
        delete store.stars[cfg.id];
        delete store.prefs[cfg.id];
        Object.keys(store.cursor).forEach(function (k) { if (k.indexOf(cfg.id + '|') === 0) delete store.cursor[k]; });
        saveStore();
      } catch (e) { /* ignore */ }
      var st = $('#resetStatus');
      if (st) st.textContent = 'Saved progress cleared on this device.';
      Sound.tap();
    });
    window.scrollTo(0, 0);
  }

  /* ---------------- boot ---------------- */
  function boot(config) {
    cfg = config;
    pack = window.EGGMONG_PACK;
    if (!pack || !Array.isArray(pack.levels)) {
      var r = $('#gameRoot');
      if (r) r.innerHTML = '<p style="padding:20px">Mission pack not loaded.</p>';
      return;
    }
    levels = {};
    pack.levels.forEach(function (L) { levels[L.id] = L; });
    store = loadStore();
    var pref = store.prefs[cfg.id] || {};
    var defBand = (pack.common && pack.common.defaultLevel) || 'kids_4_6';
    var defLen = (pack.common && pack.common.defaultLength) || 5;
    sel.band = BANDS[pref.band] && levels[pref.band] ? pref.band : (BANDS[defBand] && levels[defBand] ? defBand : 'kids_4_6');
    sel.len = LENGTHS.indexOf(Number(pref.len)) >= 0 ? Number(pref.len) : (LENGTHS.indexOf(Number(defLen)) >= 0 ? Number(defLen) : 5);
    wireTopbar();
    showHome();
    window.EGGMONG_GAME_STATE = function () {
      return {
        game: cfg.id, sel: { band: sel.band, len: sel.len },
        round: round ? { band: round.band, len: round.len, idx: round.idx, stars: round.stars, retried: round.retried } : null,
        store: store
      };
    };
  }

  window.EGGMONG_GAME = { boot: boot };
})();
