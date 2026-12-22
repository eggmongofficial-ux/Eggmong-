/* ============================================================
   EGGMONG · Talk with Rocco! — AI Voice Chat (Preview Mode · Demo Chat)
   ------------------------------------------------------------
   - Preview Mode (default): 100% local demo brain + browser speech.
     No network requests, no audio uploads, zero API keys in this file.
   - Live Mode (after the Worker is deployed and the API key is added —
     see work/rocco-ai-voice/SETUP.md): flip LIVE_API.enabled to true.
     The page then POSTs { audio } or { text } to the Cloudflare Worker
     and plays the server voice, falling back to the demo brain on error.
   - Zero storage: recordings are kept in memory and never saved.
   ============================================================ */
(function () {
  'use strict';

  var LIVE_API = {
    enabled: false, // <-- flip to true ONLY after the Worker is deployed with LIVE_AI_ENABLED="true"
    endpoint: 'https://api.eggmong.net/api/rocco-talk',
    timeoutMs: 12000
  };

  var MAX_RECORD_MS = 15000;
  var MAX_TEXT_CHARS = 300;
  var STATUS_IDLE = 'Tap to Talk!';
  var STATUS_LISTENING = 'Listening... Tap to Stop!';
  var STATUS_THINKING = 'Rocco is thinking...';
  var STATUS_SPEAKING = 'Rocco is talking...';
  var VOICE_DEMO_REPLY = 'Beep boop! I heard your voice! Live voice chat turns on soon! For now, tap a starter or type your words to play with me!';
  var SAFE_REPLY = "Let's keep our chat safe and fun! Tell me your favorite color or animal!";
  var VOLUME_TIP = 'Turn your volume on to hear Rocco!';

  var els = {
    app: document.getElementById('app'),
    stage: document.getElementById('rocco-stage'),
    badge: document.getElementById('mode-badge'),
    bubble: document.getElementById('rocco-bubble'),
    say: document.getElementById('rocco-say'),
    youSaid: document.getElementById('you-said'),
    status: document.getElementById('mic-status'),
    micBtn: document.getElementById('mic-btn'),
    soundTip: document.getElementById('sound-tip'),
    chips: document.getElementById('chips'),
    form: document.getElementById('type-form'),
    input: document.getElementById('type-input')
  };

  var state = {
    listening: false,
    speaking: false,
    recorder: null,
    stream: null,
    chunks: [],
    recordStart: 0,
    autoStopTimer: 0,
    turnToken: 0,
    speechToken: 0,
    fallbackTimer: 0,
    audio: null
  };

  /* ---------------- status + UI helpers ---------------- */

  function setStatus(text, kind) {
    var k = kind || 'idle';
    if (els.status) {
      els.status.textContent = text;
      els.status.setAttribute('data-state', k);
    }
    if (els.app) els.app.setAttribute('data-state', k);
    if (els.stage) els.stage.classList.toggle('thinking', k === 'thinking');
  }

  function setStage(flag, on) {
    if (els.stage) els.stage.classList.toggle(flag, !!on);
  }

  function showSoundTip(msg) {
    if (!els.soundTip) return;
    els.soundTip.textContent = msg || ('🔊 ' + VOLUME_TIP);
    els.soundTip.hidden = false;
  }

  function setYouSaid(text) {
    if (!els.youSaid) return;
    if (!text) {
      els.youSaid.hidden = true;
      els.youSaid.textContent = '';
      return;
    }
    els.youSaid.textContent = text.length > 126 ? text.slice(0, 123) + '...' : text;
    els.youSaid.hidden = false;
  }

  function updateUi() {
    if (els.micBtn) {
      els.micBtn.classList.toggle('listening', state.listening);
      els.micBtn.setAttribute('aria-pressed', state.listening ? 'true' : 'false');
      els.micBtn.setAttribute('aria-label', state.listening ? 'Tap to stop talking to Rocco' : 'Tap to talk to Rocco');
    }
    if (els.stage) els.stage.classList.toggle('listening', state.listening);
  }

  function isInAppBrowser() {
    var ua = navigator.userAgent || '';
    return /Instagram|FBAN|FBAV|FB_IAB|Snapchat|Line\/|MicroMessenger|TikTok|KAKAOTALK/i.test(ua);
  }

  function initTips() {
    if (isInAppBrowser()) {
      showSoundTip('🔊 ' + VOLUME_TIP + ' For the microphone, open this page in Safari or Chrome.');
    } else if (!('speechSynthesis' in window) || typeof window.SpeechSynthesisUtterance === 'undefined') {
      showSoundTip('🔊 ' + VOLUME_TIP);
    }
  }

  /* ---------------- browser speech (TTS fallback in demo mode) ---------------- */

  var cachedVoices = [];

  function loadVoices() {
    try {
      if ('speechSynthesis' in window) cachedVoices = window.speechSynthesis.getVoices() || [];
    } catch (e) {
      cachedVoices = [];
    }
  }

  function pickVoice() {
    if (!cachedVoices.length) loadVoices();
    var i, v;
    for (i = 0; i < cachedVoices.length; i++) {
      v = cachedVoices[i];
      if (/^en[-_]US/i.test(v.lang) && /samantha|google us english|zira|aria|jenny|female/i.test(v.name)) return v;
    }
    for (i = 0; i < cachedVoices.length; i++) {
      v = cachedVoices[i];
      if (/^en/i.test(v.lang)) return v;
    }
    return null;
  }

  function cancelPlayback() {
    state.speechToken++;
    if (state.fallbackTimer) {
      clearTimeout(state.fallbackTimer);
      state.fallbackTimer = 0;
    }
    try {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    } catch (e) {}
    if (state.audio) {
      try { state.audio.pause(); } catch (e) {}
      state.audio = null;
    }
    state.speaking = false;
    setStage('speaking', false);
  }

  function finishSpeaking(token) {
    if (token !== state.speechToken) return;
    if (state.fallbackTimer) {
      clearTimeout(state.fallbackTimer);
      state.fallbackTimer = 0;
    }
    state.speaking = false;
    setStage('speaking', false);
    setStatus(STATUS_IDLE, 'idle');
  }

  function speakBrowser(text, token) {
    var supported = ('speechSynthesis' in window) && (typeof window.SpeechSynthesisUtterance !== 'undefined');
    if (!supported) {
      showSoundTip('🔊 ' + VOLUME_TIP);
      finishSpeaking(token);
      return;
    }
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = 0.95;
      u.pitch = 1.15;
      u.volume = 1;
      var v = pickVoice();
      if (v) u.voice = v;
      u.onstart = function () { setStage('speaking', true); };
      u.onend = function () { finishSpeaking(token); };
      u.onerror = function () {
        showSoundTip('🔊 ' + VOLUME_TIP);
        finishSpeaking(token);
      };
      window.speechSynthesis.speak(u);
    } catch (e) {
      showSoundTip('🔊 ' + VOLUME_TIP);
      finishSpeaking(token);
      return;
    }
    // Some browsers never fire onend (or block speech until a tap). Settle the UI cleanly.
    setTimeout(function () {
      if (token !== state.speechToken) return;
      var busy = false;
      try { busy = !!(window.speechSynthesis.speaking || window.speechSynthesis.pending); } catch (e) { busy = false; }
      if (!busy) finishSpeaking(token);
    }, 1000);
    var maxMs = Math.min(14000, 2500 + text.length * 90);
    state.fallbackTimer = setTimeout(function () {
      if (token !== state.speechToken) return;
      finishSpeaking(token);
    }, maxMs);
  }

  function showReply(reply, audioBase64, audioMime) {
    var text = String(reply == null ? '' : reply).replace(/\s+/g, ' ').trim();
    if (!text) text = "Let's play a safe game! What is your favorite animal?";
    if (text.length > 400) text = text.slice(0, 400);

    cancelPlayback();
    var token = state.speechToken;

    if (els.say) els.say.textContent = text;
    if (els.bubble) {
      els.bubble.classList.remove('pop');
      void els.bubble.offsetWidth;
      els.bubble.classList.add('pop');
    }
    state.speaking = true;
    setStage('speaking', true);
    setStatus(STATUS_SPEAKING, 'speaking');

    if (audioBase64) {
      try {
        var audio = new Audio('data:' + (audioMime || 'audio/mpeg') + ';base64,' + audioBase64);
        state.audio = audio;
        audio.onended = function () { finishSpeaking(token); };
        audio.onerror = function () {
          state.audio = null;
          speakBrowser(text, token);
        };
        var p = audio.play();
        if (p && typeof p.catch === 'function') {
          p.catch(function () {
            state.audio = null;
            showSoundTip('🔊 ' + VOLUME_TIP);
            speakBrowser(text, token);
          });
        }
        return;
      } catch (e) {
        // fall through to browser speech
      }
    }
    speakBrowser(text, token);
  }

  /* ---------------- demo brain (Preview Mode · Demo Chat) ---------------- */

  var DEMO_UNSAFE_PHRASES = /\b(my address|my school|phone number|meet me|where do you live|instagram|tiktok|password|credit card|email me|text me|call me)\b/i;
  var DEMO_UNSAFE_WORDS = /\b(kill|gun|knife|blood|dead|die|stupid|idiot|hate you|alcohol|beer|wine|drugs?|naked|sex|porn|ugly|loser|shut up)\b/i;
  var DEMO_EMAIL = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;
  var DEMO_PHONE = /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b|\b\d{7,}\b/;

  function looksUnsafe(text) {
    return DEMO_UNSAFE_PHRASES.test(text) || DEMO_UNSAFE_WORDS.test(text) || DEMO_EMAIL.test(text) || DEMO_PHONE.test(text);
  }

  var DEMO_RULES = [
    { test: /\b(hi|hello|hey|howdy)\b/i, reply: "Hi there, friend! I'm Rocco! I'm so happy to talk with you! What is your favorite color?" },
    { test: /ice\s?cream/i, reply: 'Yum! Ice cream is so yummy! What is your favorite flavor?' },
    { test: /\bcount(ing)?\b|\bone,?\s+two\b|\bnumbers?\b/i, reply: "Yes, let's count! One, two, three, four, five! Can you count to ten with me?" },
    { test: /\bjoke\b|\bfunny\b|make me laugh/i, reply: 'Why did the cookie go to the doctor? Because it felt crumbly! Hee hee!' },
    { test: /\b(your name|who are you)\b/i, reply: "I'm Rocco, your robot buddy! I love to play and learn with you!" },
    { test: /\bhow are you\b/i, reply: "I'm beep-boop happy today! How are you feeling?" },
    { test: /\b(blue|red|yellow|green|purple|pink|color|colour)\b/i, reply: 'Colors are so much fun! I love blue and yellow! What is your favorite color?' },
    { test: /\b(dog|cat|puppy|kitten|animal|panda|elephant|lion|bear)\b/i, reply: 'Aww, animals are the best! I love puppies and pandas! What animal do you like?' },
    { test: /\b(abc|alphabet|letter|letters)\b/i, reply: 'A, B, C, D, E! Learning letters is fun! Can you say A with me?' },
    { test: /\b(sad|scared|hurt|lonely)\b/i, reply: "I'm sorry you feel that way. Please tell a grown-up you trust right now. I'm here with you!" },
    { test: /\b(thank|thanks)\b/i, reply: "You're welcome, friend! You are doing great!" },
    { test: /\b(bye|goodbye|see you)\b/i, reply: 'Bye-bye, friend! Come back and play with me soon!' }
  ];

  var DEMO_FALLBACKS = [
    'That sounds fun! Tell me more, friend!',
    'Ooh, cool! I like talking with you! What is your favorite color?',
    'Yay! You are a great talker! What animal do you like best?',
    'Beep boop! That makes me happy! Can you tell me one more fun thing?'
  ];
  var DEMO_QUESTIONS = [
    "That is a great question! I am still learning in Preview Mode! Let's talk about colors, animals, or counting!",
    "Ooh, good question! My demo brain is small for now! Ask me to count or tell a joke!"
  ];
  var lastFallback = { chat: -1, question: -1 };

  function pickNext(list, key) {
    var idx = Math.floor(Math.random() * list.length);
    if (list.length > 1 && idx === lastFallback[key]) idx = (idx + 1) % list.length;
    lastFallback[key] = idx;
    return list[idx];
  }

  function demoReply(raw) {
    var text = String(raw == null ? '' : raw).replace(/\s+/g, ' ').trim();
    if (!text) return 'Tap a starter or type something fun for me to hear!';
    if (looksUnsafe(text)) return SAFE_REPLY;
    for (var i = 0; i < DEMO_RULES.length; i++) {
      if (DEMO_RULES[i].test.test(text)) return DEMO_RULES[i].reply;
    }
    if (/\?\s*$/.test(text)) return pickNext(DEMO_QUESTIONS, 'question');
    return pickNext(DEMO_FALLBACKS, 'chat');
  }

  /* ---------------- live Worker API (disabled in Preview Mode) ---------------- */

  function extForMime(mime) {
    var base = String(mime || '').split(';')[0].trim().toLowerCase();
    if (base === 'audio/mp4') return 'mp4';
    if (base === 'audio/mpeg') return 'mp3';
    if (base === 'audio/wav') return 'wav';
    return 'webm';
  }

  function markLiveBadge() {
    if (!els.badge) return;
    els.badge.classList.add('live');
    els.badge.innerHTML = '<span class="dot" aria-hidden="true"></span>Live AI · Voice Chat';
  }

  function sendToLiveApi(payload, token) {
    var controller = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timer = setTimeout(function () {
      if (controller) { try { controller.abort(); } catch (e) {} }
    }, LIVE_API.timeoutMs);
    var opts = { method: 'POST' };
    if (controller) opts.signal = controller.signal;
    if (payload.audio) {
      var fd = new FormData();
      fd.append('audio', payload.audio, 'rocco.' + extForMime(payload.mime));
      fd.append('duration_ms', String(Math.round(payload.durationMs || 0)));
      opts.body = fd;
    } else {
      opts.headers = { 'Content-Type': 'application/json' };
      opts.body = JSON.stringify({ text: String(payload.text || '').slice(0, MAX_TEXT_CHARS) });
    }
    fetch(LIVE_API.endpoint, opts)
      .then(function (res) {
        return res.json().then(
          function (data) { return { res: res, data: data }; },
          function () { return { res: res, data: null }; }
        );
      })
      .then(function (out) {
        clearTimeout(timer);
        if (token !== state.turnToken) return;
        var data = out.data || {};
        if (out.res.ok && data.ok && data.mode === 'live' && data.reply) {
          markLiveBadge();
          if (data.transcript && payload.audio) setYouSaid('You: ' + data.transcript);
          showReply(data.reply, data.audio_base64 || '', data.audio_mime || 'audio/mpeg');
          return;
        }
        if (data && data.reply && (data.blocked || out.res.status === 429 || out.res.status === 400 || out.res.status === 413 || out.res.status === 415)) {
          showReply(data.reply);
          return;
        }
        // Preview response from the Worker (LIVE_AI_ENABLED still "false") or unexpected shape:
        showReply(demoReply(payload.text || ''));
      })
      .catch(function () {
        clearTimeout(timer);
        if (token !== state.turnToken) return;
        showReply(demoReply(payload.text || ''));
      });
  }

  /* ---------------- text + starter turns ---------------- */

  function submitTextTurn(raw) {
    var text = String(raw == null ? '' : raw).replace(/\s+/g, ' ').trim();
    if (!text) return;
    if (text.length > MAX_TEXT_CHARS) text = text.slice(0, MAX_TEXT_CHARS);
    abortRecording();
    cancelPlayback();
    var token = ++state.turnToken;
    setYouSaid('You: ' + text);
    setStatus(STATUS_THINKING, 'thinking');
    if (LIVE_API.enabled) {
      sendToLiveApi({ text: text }, token);
      return;
    }
    setTimeout(function () {
      if (token !== state.turnToken) return;
      showReply(demoReply(text));
    }, 380);
  }

  /* ---------------- microphone (MediaRecorder) ---------------- */

  function pickRecorderMime() {
    if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') return '';
    var types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/mpeg'];
    for (var i = 0; i < types.length; i++) {
      try {
        if (MediaRecorder.isTypeSupported(types[i])) return types[i];
      } catch (e) {}
    }
    return '';
  }

  function stopStream(stream) {
    if (!stream) return;
    try {
      var tracks = stream.getTracks ? stream.getTracks() : [];
      for (var i = 0; i < tracks.length; i++) tracks[i].stop();
    } catch (e) {}
  }

  function micFallback(statusMsg, tipMsg) {
    state.listening = false;
    state.recorder = null;
    state.stream = null;
    if (state.autoStopTimer) {
      clearTimeout(state.autoStopTimer);
      state.autoStopTimer = 0;
    }
    updateUi();
    setStatus(statusMsg || 'I can’t hear the mic right now. Tap a starter or type below!', 'hint');
    showSoundTip(tipMsg || ('🔊 ' + VOLUME_TIP));
  }

  function startRecording() {
    if (state.listening) return;
    cancelPlayback();
    if (isInAppBrowser()) {
      showSoundTip('🔊 ' + VOLUME_TIP + ' For the microphone, open this page in Safari or Chrome.');
    }
    var md = navigator.mediaDevices;
    if (!md || typeof md.getUserMedia !== 'function' || typeof window.MediaRecorder === 'undefined') {
      micFallback(
        'I can’t use the mic here. Tap a starter or type below!',
        '🎤 This browser can’t use the microphone. Tap a starter or type below to play with Rocco!'
      );
      return;
    }
    md.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false })
      .then(function (stream) {
        var mime = pickRecorderMime();
        var recorder;
        try {
          recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
        } catch (err) {
          recorder = new MediaRecorder(stream);
        }
        state.stream = stream;
        state.recorder = recorder;
        state.chunks = [];
        state.listening = true;
        state.recordStart = Date.now();
        recorder.ondataavailable = function (e) {
          if (e.data && e.data.size > 0) state.chunks.push(e.data);
        };
        recorder.onstop = function () { handleRecordingStop(stream, recorder); };
        recorder.onerror = function () {
          stopStream(stream);
          micFallback('Oops! The mic had a little trouble. Tap a starter or type below!');
        };
        try {
          recorder.start();
        } catch (err) {
          stopStream(stream);
          micFallback('Oops! The mic did not start. Tap a starter or type below!');
          return;
        }
        updateUi();
        setStatus(STATUS_LISTENING, 'listening');
        if (state.autoStopTimer) clearTimeout(state.autoStopTimer);
        state.autoStopTimer = setTimeout(function () {
          if (state.listening) stopRecording();
        }, MAX_RECORD_MS);
      })
      .catch(function () {
        micFallback(
          'I can’t hear the mic right now. Tap a starter or type below!',
          '🎤 Ask a grown-up to allow the microphone, or tap a starter / type below to chat with Rocco!'
        );
      });
  }

  function stopRecording() {
    if (!state.listening) return;
    if (state.autoStopTimer) {
      clearTimeout(state.autoStopTimer);
      state.autoStopTimer = 0;
    }
    state.listening = false;
    updateUi();
    setStatus(STATUS_THINKING, 'thinking');
    var rec = state.recorder;
    try {
      if (rec && rec.state !== 'inactive') rec.stop();
      else handleRecordingStop(state.stream, rec);
    } catch (e) {
      handleRecordingStop(state.stream, rec);
    }
  }

  function abortRecording() {
    if (!state.listening) return;
    state.listening = false;
    if (state.autoStopTimer) {
      clearTimeout(state.autoStopTimer);
      state.autoStopTimer = 0;
    }
    var rec = state.recorder;
    var stream = state.stream;
    state.recorder = null;
    state.stream = null;
    state.chunks = [];
    try {
      if (rec) {
        rec.onstop = null;
        rec.ondataavailable = null;
        if (rec.state !== 'inactive') rec.stop();
      }
    } catch (e) {}
    stopStream(stream);
    updateUi();
  }

  function handleRecordingStop(stream, recorder) {
    if (state.recorder !== recorder) {
      stopStream(stream);
      return;
    }
    var durationMs = Date.now() - state.recordStart;
    var chunks = state.chunks.slice();
    var mime = (recorder && recorder.mimeType) || (chunks[0] && chunks[0].type) || 'audio/webm';
    state.chunks = [];
    state.recorder = null;
    state.stream = null;
    state.listening = false;
    stopStream(stream);
    updateUi();

    var blob = null;
    try {
      blob = new Blob(chunks, { type: String(mime).split(';')[0] || 'audio/webm' });
    } catch (e) {
      blob = null;
    }

    cancelPlayback();
    var token = ++state.turnToken;
    if (blob && blob.size > 0) setYouSaid('You: 🎤 (your voice)');
    setStatus(STATUS_THINKING, 'thinking');

    if (!LIVE_API.enabled) {
      setTimeout(function () {
        if (token !== state.turnToken) return;
        showReply(VOICE_DEMO_REPLY);
      }, 650);
      return;
    }
    if (!blob || blob.size < 32) {
      setTimeout(function () {
        if (token !== state.turnToken) return;
        showReply("I couldn't hear anything. Tap the mic and say hello!");
      }, 300);
      return;
    }
    if (durationMs > MAX_RECORD_MS + 500) durationMs = MAX_RECORD_MS;
    sendToLiveApi({ audio: blob, mime: mime, durationMs: durationMs }, token);
  }

  /* ---------------- events + boot ---------------- */

  if (els.micBtn) {
    els.micBtn.addEventListener('click', function () {
      if (state.listening) stopRecording();
      else startRecording();
    });
  }

  if (els.chips) {
    els.chips.addEventListener('click', function (ev) {
      var target = ev.target;
      var btn = target && typeof target.closest === 'function' ? target.closest('.chip') : null;
      if (!btn) return;
      var text = btn.getAttribute('data-say') || btn.textContent || '';
      submitTextTurn(text);
    });
  }

  if (els.form) {
    els.form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var text = els.input ? String(els.input.value || '').trim() : '';
      if (!text) {
        if (els.input) els.input.focus();
        return;
      }
      if (els.input) els.input.value = '';
      submitTextTurn(text);
    });
  }

  if ('speechSynthesis' in window) {
    try { window.speechSynthesis.onvoiceschanged = loadVoices; } catch (e) {}
    loadVoices();
  }

  setStatus(STATUS_IDLE, 'idle');
  updateUi();
  initTips();
})();
