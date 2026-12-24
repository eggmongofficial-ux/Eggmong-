/* ============================================================
   EGGMONG ART STUDIO — MVP app (vanilla JS, no dependencies)
   - Coloring pages with bucket fill + brush + crayon + eraser
   - Free draw canvas (bucket = background fill)
   - Trace pages with dotted guides + live coverage meter
   - Private local gallery (IndexedDB, localStorage fallback)
   - English color-name voice (Web Speech API) + mute toggle
   - Zero network calls for artwork (no upload, no analytics)
   ============================================================ */
(function () {
  'use strict';

  var DATA = window.EGGMONG_ART_PAGES;
  var W = DATA.canvasSize || 1000;
  var INK = '#34445C';
  var PAPER = '#FFFFFF';
  var WHITE = '#FFFFFF';
  var KEYS = {
    sound: 'eggmong_art_sound',
    buddy: 'eggmong_art_buddy',
    stars: 'eggmong_art_stars',
    fallback: 'eggmong_art_gallery_fallback'
  };
  var VOICE_UNSUPPORTED_MSG = "Voice isn't supported in this browser — color names show as words.";
  var SIZES = { S: 12, M: 24, L: 42 };
  var SIZE_MULT = { S: 0.72, M: 1, L: 1.35 };

  function $(id) { return document.getElementById(id); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /* ============================================================
     app state
     ============================================================ */
  var state = {
    screen: 'home',
    buddyId: 'eggmong',
    soundOn: true,
    stars: 0,
    lastColorId: 'red',
    editor: null,
    coloringFilter: 'all',
    traceFilter: 'all',
    pendingDeleteId: null,
    lastRewardSaved: false
  };

  /* ============================================================
     persistence (safe localStorage wrappers)
     ============================================================ */
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }

  function loadSettings() {
    state.soundOn = lsGet(KEYS.sound, 'on') !== 'off';
    var b = lsGet(KEYS.buddy, 'eggmong');
    state.buddyId = buddyById(b) ? b : 'eggmong';
    var s = parseInt(lsGet(KEYS.stars, '0'), 10);
    state.stars = isNaN(s) || s < 0 ? 0 : s;
  }
  function saveStars() { lsSet(KEYS.stars, String(state.stars)); updateStarsUI(); }
  function addStars(n) { state.stars += n; saveStars(); }

  function colorById(id) { for (var i = 0; i < DATA.colors.length; i++) if (DATA.colors[i].id === id) return DATA.colors[i]; return DATA.colors[0]; }
  function buddyById(id) { for (var i = 0; i < DATA.buddies.length; i++) if (DATA.buddies[i].id === id) return DATA.buddies[i]; return null; }
  function currentBuddy() { return buddyById(state.buddyId) || DATA.buddies[0]; }
  function charImg(id) { return '../../assets/chars/char-' + id + '.jpg'; }

  /* ============================================================
     geometry → Path2D
     ============================================================ */
  function rrectPath(x, y, w, h, r) {
    r = Math.min(r || 0, w / 2, h / 2);
    var p = new Path2D();
    p.moveTo(x + r, y);
    p.lineTo(x + w - r, y); p.arcTo(x + w, y, x + w, y + r, r);
    p.lineTo(x + w, y + h - r); p.arcTo(x + w, y + h, x + w - r, y + h, r);
    p.lineTo(x + r, y + h); p.arcTo(x, y + h, x, y + h - r, r);
    p.lineTo(x, y + r); p.arcTo(x, y, x + r, y, r);
    p.closePath();
    return p;
  }
  function shapeToPath(s) {
    if (s.k === 'e') { var p = new Path2D(); p.ellipse(s.cx, s.cy, s.rx, s.ry, 0, 0, Math.PI * 2); p.closePath(); return p; }
    if (s.k === 'r') return rrectPath(s.x, s.y, s.w, s.h, s.r);
    return new Path2D(s.d);
  }
  function pagePaths(page) {
    if (!page.__paths) {
      page.__paths = {
        regions: (page.regions || []).map(function (r) { return shapeToPath(r.shape); }),
        fixed: (page.fixed || []).map(function (f) { return shapeToPath(f.shape); }),
        lines: (page.lines || []).map(function (l) { return shapeToPath(l.shape); })
      };
    }
    return page.__paths;
  }

  /* ============================================================
     RASTER COLORING ENGINE (v2 official-character line art)
     - the line-art PNG is the barrier: ink pixels can never be filled
     - fills are stored as tiny {x,y,label,color} actions and replayed
       (flood fill) on an 800×800 paint buffer — compact undo history
     - the line-art layer is multiplied on top, so lines never fade
     ============================================================ */
  var RASTER = DATA.rasterSize || 800;
  var RASTER_PX = RASTER * RASTER;
  var RASTER_MIN_AREA = RASTER_PX * 0.005; // big, easy-to-tap regions count toward progress
  var RASTER_INK_LIMIT = 150;              // luminance below this = ink barrier

  var RasterCache = {}; // pageId -> { page, line, barrier, labels, area, edge, countable, total }

  function loadImage(src) {
    return new Promise(function (res, rej) {
      var img = new Image();
      img.onload = function () { res(img); };
      img.onerror = function () { rej(new Error('image failed: ' + src)); };
      img.src = src;
    });
  }

  function hexToU32(hex) {
    var h = String(hex || '#FFFFFF').replace('#', '');
    var r = parseInt(h.slice(0, 2), 16) || 0, g = parseInt(h.slice(2, 4), 16) || 0, b = parseInt(h.slice(4, 6), 16) || 0;
    return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
  }

  function buildRaster(page) {
    if (RasterCache[page.id]) return RasterCache[page.id];
    var entry = { page: page, ready: null };
    entry.ready = loadImage(page.image).then(function (img) {
      var c = document.createElement('canvas'); c.width = RASTER; c.height = RASTER;
      var cx = c.getContext('2d', { willReadFrequently: true });
      cx.fillStyle = '#FFFFFF'; cx.fillRect(0, 0, RASTER, RASTER);
      cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = 'high';
      cx.drawImage(img, 0, 0, RASTER, RASTER);
      var data = cx.getImageData(0, 0, RASTER, RASTER).data;
      var barrier = new Uint8Array(RASTER_PX);
      for (var i = 0, j = 0; i < RASTER_PX; i++, j += 4) {
        var lum = 0.299 * data[j] + 0.587 * data[j + 1] + 0.114 * data[j + 2];
        barrier[i] = lum < RASTER_INK_LIMIT ? 1 : 0;
      }
      // connected components of open (non-ink) pixels → fillable regions
      var labels = new Int32Array(RASTER_PX);
      var area = [0], edge = [false];
      var stack = new Int32Array(RASTER_PX);
      var cur = 0;
      for (var p = 0; p < RASTER_PX; p++) {
        if (barrier[p] || labels[p]) continue;
        cur++;
        var sp = 0; stack[sp++] = p; labels[p] = cur;
        var cnt = 0, ed = false;
        while (sp > 0) {
          var q = stack[--sp]; cnt++;
          var qx = q % RASTER, qy = (q - qx) / RASTER;
          if (qy === 0 || qy === RASTER - 1 || qx === 0 || qx === RASTER - 1) ed = true;
          if (qx > 0) { var n1 = q - 1; if (!barrier[n1] && !labels[n1]) { labels[n1] = cur; stack[sp++] = n1; } }
          if (qx < RASTER - 1) { var n2 = q + 1; if (!barrier[n2] && !labels[n2]) { labels[n2] = cur; stack[sp++] = n2; } }
          if (qy > 0) { var n3 = q - RASTER; if (!barrier[n3] && !labels[n3]) { labels[n3] = cur; stack[sp++] = n3; } }
          if (qy < RASTER - 1) { var n4 = q + RASTER; if (!barrier[n4] && !labels[n4]) { labels[n4] = cur; stack[sp++] = n4; } }
        }
        area.push(cnt); edge.push(ed);
      }
      var countable = {}, total = 0;
      for (var k = 1; k <= cur; k++) {
        if (!edge[k] && area[k] >= RASTER_MIN_AREA) { countable[k] = true; total++; }
      }
      // magic-background mask: white paper pixels connected to the page border (labels with edge=true)
      var bgMask = new Uint8Array(RASTER_PX);
      for (var bm = 0; bm < RASTER_PX; bm++) { var bl = labels[bm]; if (bl && edge[bl]) bgMask[bm] = 1; }
      entry.line = c; entry.barrier = barrier; entry.labels = labels; entry.area = area; entry.edge = edge;
      entry.bgMask = bgMask;
      entry.countable = countable; entry.total = total; entry.regions = cur;
      return entry;
    });
    RasterCache[page.id] = entry;
    return entry;
  }

  /* 800×800 paint buffer shared by all raster pages */
  var paintCanvas = document.createElement('canvas'); paintCanvas.width = RASTER; paintCanvas.height = RASTER;
  var paintCtx = paintCanvas.getContext('2d');
  var paintImage = paintCtx.createImageData(RASTER, RASTER);
  var paintBuf = new Uint32Array(paintImage.data.buffer);
  var fillStack = new Int32Array(RASTER_PX);

  function floodFill(buf, barrier, sx, sy, newColor) {
    if (sx < 0 || sy < 0 || sx >= RASTER || sy >= RASTER) return 0;
    var start = sy * RASTER + sx;
    if (barrier[start]) return 0;
    var target = buf[start];
    if (target === newColor) return 0;
    var sp = 0, filled = 0;
    buf[start] = newColor; fillStack[sp++] = start; filled++;
    while (sp > 0) {
      var idx = fillStack[--sp];
      var x = idx % RASTER, y = (idx - x) / RASTER;
      if (x > 0) { var a = idx - 1; if (buf[a] === target && !barrier[a]) { buf[a] = newColor; fillStack[sp++] = a; filled++; } }
      if (x < RASTER - 1) { var b = idx + 1; if (buf[b] === target && !barrier[b]) { buf[b] = newColor; fillStack[sp++] = b; filled++; } }
      if (y > 0) { var c = idx - RASTER; if (buf[c] === target && !barrier[c]) { buf[c] = newColor; fillStack[sp++] = c; filled++; } }
      if (y < RASTER - 1) { var d = idx + RASTER; if (buf[d] === target && !barrier[d]) { buf[d] = newColor; fillStack[sp++] = d; filled++; } }
    }
    return filled;
  }

  function renderRasterPaint(entry, fills, useTheme) {
    paintBuf.fill(0xFFFFFFFF);
    for (var i = 0; i < fills.length; i++) {
      var f = fills[i];
      floodFill(paintBuf, entry.barrier, f.x, f.y, hexToU32(f.color));
    }
    if (useTheme && entry.bgMask) {
      // let the themed backdrop show through the untouched white paper around the drawing
      var d = paintImage.data;
      for (var m = 0; m < RASTER_PX; m++) {
        if (entry.bgMask[m] && paintBuf[m] === 0xFFFFFFFF) d[(m << 2) + 3] = 0;
      }
    }
    paintCtx.putImageData(paintImage, 0, 0);
  }

  /* ============================================================
     canvas layers
     ============================================================ */
  var mainCanvas = $('artCanvas');
  var outCtx = mainCanvas.getContext('2d');
  var baseCanvas = document.createElement('canvas'); baseCanvas.width = W; baseCanvas.height = W;
  var baseCtx = baseCanvas.getContext('2d');
  var strokeCanvas = document.createElement('canvas'); strokeCanvas.width = W; strokeCanvas.height = W;
  var strokeCtx = strokeCanvas.getContext('2d');

  /* ============================================================
     speech synthesis (English color names)
     ============================================================ */
  var Voice = (function () {
    var supported = (typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance !== 'undefined');
    var voice = null;
    function pickVoice() {
      if (!supported) return;
      var list = [];
      try { list = window.speechSynthesis.getVoices() || []; } catch (e) { list = []; }
      if (!list.length) return;
      var prefer = ['samantha', 'google us english', 'aria', 'jenny', 'zira', 'karen', 'moira', 'female'];
      var en = list.filter(function (v) { return (v.lang || '').toLowerCase().indexOf('en') === 0; });
      var us = en.filter(function (v) { return (v.lang || '').toLowerCase() === 'en-us'; });
      var pool = us.length ? us : en;
      for (var i = 0; i < prefer.length; i++) {
        for (var j = 0; j < pool.length; j++) {
          if ((pool[j].name || '').toLowerCase().indexOf(prefer[i]) >= 0) { voice = pool[j]; return; }
        }
      }
      if (pool.length) voice = pool[0];
    }
    function init() {
      if (!supported) return;
      pickVoice();
      try { window.speechSynthesis.onvoiceschanged = pickVoice; } catch (e) {}
    }
    function speak(text) {
      if (!supported || !state.soundOn) return false;
      try {
        var u = new window.SpeechSynthesisUtterance(text);
        u.lang = 'en-US';
        u.rate = 0.9;
        u.pitch = 1.25;
        u.volume = 1;
        if (voice) u.voice = voice;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
        return true;
      } catch (e) { return false; }
    }
    function cancel() { if (supported) { try { window.speechSynthesis.cancel(); } catch (e) {} } }
    return { isSupported: function () { return supported; }, init: init, speak: speak, cancel: cancel };
  })();

  /* ============================================================
     sound effects (Web Audio synth; no external audio files)
     ============================================================ */
  var SFX = (function () {
    var ctx = null;
    function ac() {
      if (ctx) { if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} } return ctx; }
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { ctx = new AC(); } catch (e) { ctx = null; }
      return ctx;
    }
    function tone(freq, start, dur, type, gain, slideTo) {
      var c = ac(); if (!c) return;
      try {
        var o = c.createOscillator(), g = c.createGain();
        var t0 = c.currentTime + start;
        o.type = type || 'sine';
        o.frequency.setValueAtTime(freq, t0);
        if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(gain || 0.14, t0 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        o.connect(g); g.connect(c.destination);
        o.start(t0); o.stop(t0 + dur + 0.03);
      } catch (e) {}
    }
    function play(name) {
      if (!state.soundOn) return;
      if (!ac()) return;
      try {
        if (name === 'pop') { tone(520, 0, 0.10, 'sine', 0.12, 780); }
        else if (name === 'click') { tone(660, 0, 0.06, 'triangle', 0.08); }
        else if (name === 'fill') { tone(300, 0, 0.14, 'sine', 0.16, 560); tone(900, 0.06, 0.08, 'triangle', 0.07); }
        else if (name === 'sparkle') { tone(880, 0, 0.09, 'triangle', 0.09); tone(1175, 0.07, 0.09, 'triangle', 0.09); tone(1568, 0.14, 0.14, 'triangle', 0.09); }
        else if (name === 'sticker') { tone(540, 0, 0.08, 'sine', 0.13, 860); tone(1320, 0.06, 0.1, 'triangle', 0.08); }
        else if (name === 'undo') { tone(420, 0, 0.09, 'sine', 0.09, 280); }
        else if (name === 'cheer') {
          tone(523.25, 0, 0.16, 'triangle', 0.13); tone(659.25, 0.11, 0.16, 'triangle', 0.13);
          tone(783.99, 0.22, 0.18, 'triangle', 0.14); tone(1046.5, 0.34, 0.34, 'triangle', 0.15);
          tone(1568, 0.42, 0.22, 'sine', 0.07); tone(2093, 0.5, 0.22, 'sine', 0.05);
        } else if (name === 'star') { tone(1046.5, 0, 0.12, 'triangle', 0.12); tone(1568, 0.09, 0.2, 'triangle', 0.1); }
      } catch (e) {}
    }
    return { play: play };
  })();
  function initAudio() { if (state.soundOn) SFX.play('__init__'); }

  /* ============================================================
     confetti + sparkles (DOM, CSS animated)
     ============================================================ */
  var confettiLayer = $('confettiLayer');
  function launchConfetti(count) {
    count = count || 70;
    var colors = DATA.colors.map(function (c) { return c.hex; });
    var frag = document.createDocumentFragment();
    for (var i = 0; i < count; i++) {
      var p = document.createElement('span');
      p.className = 'confetti-piece' + (i % 4 === 0 ? ' round' : '');
      p.style.left = (Math.random() * 100).toFixed(1) + '%';
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = (Math.random() * 0.5).toFixed(2) + 's';
      p.style.animationDuration = (1.8 + Math.random() * 1.4).toFixed(2) + 's';
      p.style.setProperty('--rot', (Math.random() * 720 - 360).toFixed(0) + 'deg');
      p.style.width = (8 + Math.random() * 8).toFixed(0) + 'px';
      p.style.height = (10 + Math.random() * 10).toFixed(0) + 'px';
      frag.appendChild(p);
    }
    confettiLayer.appendChild(frag);
    setTimeout(function () {
      if (!confettiLayer) return;
      while (confettiLayer.firstChild) confettiLayer.removeChild(confettiLayer.firstChild);
    }, 3400);
  }
  function sparkleAt(x, y, hex) {
    if (!x && !y) return;
    var n = 9;
    for (var i = 0; i < n; i++) {
      var s = document.createElement('span');
      s.className = 'spark';
      var a = (Math.PI * 2 * i) / n + Math.random() * 0.4;
      var d = 36 + Math.random() * 46;
      s.style.left = x + 'px'; s.style.top = y + 'px';
      s.style.setProperty('--dx', (Math.cos(a) * d).toFixed(0) + 'px');
      s.style.setProperty('--dy', (Math.sin(a) * d).toFixed(0) + 'px');
      s.style.background = (i % 3 === 0) ? '#FFC93C' : (hex || '#FF6FB5');
      s.style.animationDelay = (Math.random() * 0.08).toFixed(2) + 's';
      document.body.appendChild(s);
      (function (el) { setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 800); })(s);
    }
  }
  function sparkleBurstCenter() {
    var r = mainCanvas.getBoundingClientRect();
    sparkleAt(r.left + r.width / 2, r.top + r.height / 2, '#FFC93C');
    sparkleAt(r.left + r.width * 0.3, r.top + r.height * 0.35, '#FF6FB5');
    sparkleAt(r.left + r.width * 0.7, r.top + r.height * 0.6, '#24C7B6');
  }

  /* ============================================================
     toast
     ============================================================ */
  var toastTimer = null;
  function showToast(text) {
    var t = $('toast');
    t.textContent = text; t.hidden = false;
    t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); t.hidden = true; }, 2400);
  }

  /* ============================================================
     buddy bubble helpers
     ============================================================ */
  var bubbleTimers = {};
  function setBubble(el, text) {
    if (!el) return;
    el.textContent = text;
    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
    var key = el.id || 'b';
    clearTimeout(bubbleTimers[key]);
    // reset bubble back to idle hint after a while
    bubbleTimers[key] = setTimeout(function () {
      if (!state.editor) return;
      if (el.id === 'editorBubble') el.textContent = editorIdleHint();
    }, 4200);
  }
  function bounceImg(img) {
    if (!img) return;
    img.classList.remove('bounce'); void img.offsetWidth; img.classList.add('bounce');
  }
  function editorIdleHint() {
    var ed = state.editor; if (!ed) return '';
    if (ed.mode === 'coloring') return 'Tap a color, then tap a picture part to fill it!';
    if (ed.mode === 'freedraw') return 'Pick a color and draw anything you like!';
    return 'Trace the dotted lines with your finger or mouse!';
  }
  function buddySay(text) {
    var ed = state.editor;
    if (!ed || state.screen !== 'editor') { setBubble($('homeSay'), text); return; }
    setBubble($('editorBubble'), text);
    bounceImg($('editorBuddyImg'));
  }

  /* ============================================================
     RENDERING
     ============================================================ */
  function renderColoringBase(ctx, page, fills) {
    var P = pagePaths(page);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, W);
    // one pass per region: fill, then its ink outline. A later region's white fill
    // cleanly hides the outline of what is behind it (clean coloring-book occlusion).
    ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 10;
    for (var i = 0; i < page.regions.length; i++) {
      var r = page.regions[i];
      var col = (fills && fills[r.id]) ? fills[r.id] : WHITE;
      ctx.fillStyle = col;
      ctx.fill(P.regions[i], r.rule || 'nonzero');
      ctx.stroke(P.regions[i]);
    }
    // pass 3: fixed parts (eyes, knots…)
    for (var k = 0; k < (page.fixed || []).length; k++) {
      var f = page.fixed[k];
      if (f.fill) { ctx.fillStyle = f.fill; ctx.fill(P.fixed[k]); }
      if (f.stroke !== false) { ctx.strokeStyle = f.color || INK; ctx.lineWidth = f.width || 10; ctx.stroke(P.fixed[k]); }
    }
    // pass 4: ink lines
    for (var m = 0; m < (page.lines || []).length; m++) {
      var l = page.lines[m];
      ctx.strokeStyle = l.color || INK; ctx.lineWidth = l.width || 10;
      ctx.stroke(P.lines[m]);
    }
    ctx.restore();
  }

  function polylinePath(points) {
    var p = new Path2D();
    if (!points.length) return p;
    p.moveTo(points[0].x, points[0].y);
    for (var i = 1; i < points.length; i++) p.lineTo(points[i].x, points[i].y);
    return p;
  }

  function paintPreviewFills(ctx, fills) {
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (var i = 0; i < fills.length; i++) {
      var it = fills[i], p = shapeToPath(it.shape);
      if (it.fill) { ctx.fillStyle = it.fill; ctx.fill(p); }
      if (it.stroke !== false) { ctx.strokeStyle = it.color || INK; ctx.lineWidth = it.width || 12; ctx.stroke(p); }
    }
  }

  function renderTraceBase(ctx, page, info) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, W);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // faint finished-picture ghost so kids can see what they are making
    if (page.preview && page.preview.fills && page.preview.fills.length) {
      ctx.save(); ctx.globalAlpha = 0.16; paintPreviewFills(ctx, page.preview.fills); ctx.restore();
    }
    // soft guide corridor
    for (var i = 0; i < page.guides.length; i++) {
      var g = page.guides[i];
      ctx.strokeStyle = 'rgba(100,181,246,0.16)'; ctx.lineWidth = 38;
      var p = polylinePath(g.points); if (g.closed) p.closePath();
      ctx.stroke(p);
    }
    // dotted guide (uncovered dots; covered ones turn gold on top of the stroke)
    for (var a = 0; a < page.guides.length; a++) {
      var gg = page.guides[a], flags = info && info.covered ? info.covered[a] : null;
      for (var b = 0; b < gg.points.length; b++) {
        var pt = gg.points[b];
        if (flags && flags[b]) continue;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 9.5, 0, Math.PI * 2);
        ctx.fillStyle = '#9FB3CC';
        ctx.fill();
        ctx.lineWidth = 3.5; ctx.strokeStyle = '#FFFFFF'; ctx.stroke();
      }
    }
    // start marker
    var g0 = page.guides[0];
    if (g0 && g0.points.length) {
      var s = g0.points[0];
      ctx.beginPath(); ctx.arc(s.x, s.y, 26, 0, Math.PI * 2);
      ctx.fillStyle = '#75DCC1'; ctx.fill();
      ctx.lineWidth = 6; ctx.strokeStyle = '#FFFFFF'; ctx.stroke();
      ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 26px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('★', s.x, s.y + 1);
    }
    ctx.restore();
  }

  function renderTraceGold(ctx, page, info) {
    if (!info || !info.covered) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (var a = 0; a < page.guides.length; a++) {
      var g = page.guides[a], flags = info.covered[a] || [];
      for (var b = 0; b < g.points.length; b++) {
        if (!flags[b]) continue;
        var pt = g.points[b];
        ctx.beginPath(); ctx.arc(pt.x, pt.y, 17, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,196,0,0.30)'; ctx.fill();
        ctx.beginPath(); ctx.arc(pt.x, pt.y, 12, 0, Math.PI * 2);
        ctx.fillStyle = '#FFB800'; ctx.fill();
        ctx.lineWidth = 3.5; ctx.strokeStyle = '#FFF7D6'; ctx.stroke();
      }
    }
    ctx.restore();
  }

  function renderTracePreview(ctx, page) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, W);
    var f = page.preview && page.preview.fills ? page.preview.fills : [];
    paintPreviewFills(ctx, f);
    // dotted overlay hint
    for (var a = 0; a < page.guides.length; a++) {
      var g = page.guides[a];
      for (var b = 0; b < g.points.length; b += 2) {
        ctx.beginPath(); ctx.arc(g.points[b].x, g.points[b].y, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(30,41,59,0.26)'; ctx.fill();
      }
    }
    ctx.restore();
  }

  /* ---------- freehand strokes (brush / crayon / eraser) ---------- */
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function strokeSmooth(ctx, pts) {
    if (!pts || !pts.length) return;
    if (pts.length === 1) {
      ctx.beginPath(); ctx.arc(pts[0].x, pts[0].y, ctx.lineWidth / 2, 0, Math.PI * 2);
      var st = ctx.strokeStyle; ctx.fillStyle = st; ctx.fill(); return;
    }
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (var i = 1; i < pts.length - 1; i++) {
      var mx = (pts[i].x + pts[i + 1].x) / 2, my = (pts[i].y + pts[i + 1].y) / 2;
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
    }
    var last = pts[pts.length - 1];
    ctx.lineTo(last.x, last.y);
    ctx.stroke();
  }
  function drawCrayon(ctx, stroke) {
    var rnd = mulberry32(stroke.seed || 1);
    var r = Math.max(3, stroke.size * 0.30);
    var pts = stroke.points;
    ctx.fillStyle = stroke.color;
    var prev = null;
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      var segLen = prev ? Math.hypot(p.x - prev.x, p.y - prev.y) : 0;
      var steps = Math.max(1, Math.ceil(segLen / Math.max(2, r * 0.55)));
      for (var s = 0; s <= steps; s++) {
        var t = steps ? s / steps : 0;
        var x = prev ? prev.x + (p.x - prev.x) * t : p.x;
        var y = prev ? prev.y + (p.y - prev.y) * t : p.y;
        for (var k = 0; k < 3; k++) {
          if (rnd() < 0.16) continue;
          var ox = (rnd() * 2 - 1) * r * 1.15;
          var oy = (rnd() * 2 - 1) * r * 1.15;
          var rr = r * (0.5 + rnd() * 0.7);
          ctx.globalAlpha = 0.26 + rnd() * 0.18;
          ctx.beginPath(); ctx.arc(x + ox, y + oy, rr, 0, Math.PI * 2); ctx.fill();
        }
      }
      prev = p;
    }
    ctx.globalAlpha = 1;
  }
  function renderStrokeLayer(ctx, strokes) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, W);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (var i = 0; i < strokes.length; i++) {
      var s = strokes[i];
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      if (s.tool === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.lineWidth = s.size * 1.6;
        ctx.strokeStyle = '#000';
        strokeSmooth(ctx, s.points);
      } else if (s.tool === 'crayon') {
        drawCrayon(ctx, s);
      } else {
        ctx.lineWidth = s.size;
        ctx.strokeStyle = s.color;
        strokeSmooth(ctx, s.points);
      }
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.restore();
  }

  /* ---------- vector stickers (no external images) ---------- */
  var STICKERS = [
    { id: 'star', label: 'Star' }, { id: 'heart', label: 'Heart' }, { id: 'rainbow', label: 'Rainbow' },
    { id: 'flower', label: 'Flower' }, { id: 'cloud', label: 'Cloud' }, { id: 'balloon', label: 'Balloon' }
  ];
  function drawStickerShape(ctx, kind, color, s) {
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(4, s * 0.045);
    if (kind === 'star') {
      ctx.beginPath();
      for (var i = 0; i < 10; i++) {
        var rr = i % 2 === 0 ? s * 0.5 : s * 0.23;
        var a = -Math.PI / 2 + i * Math.PI / 5;
        var x = Math.cos(a) * rr, y = Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.fillStyle = color; ctx.fill(); ctx.stroke();
    } else if (kind === 'heart') {
      var p = new Path2D();
      var h = s * 0.45;
      p.moveTo(0, h * 0.9);
      p.bezierCurveTo(-h * 0.25, h * 0.55, -h * 1.05, h * 0.1, -h * 1.0, -h * 0.35);
      p.bezierCurveTo(-h * 0.95, -h * 0.9, -h * 0.25, -h * 0.95, 0, -h * 0.42);
      p.bezierCurveTo(h * 0.25, -h * 0.95, h * 0.95, -h * 0.9, h * 1.0, -h * 0.35);
      p.bezierCurveTo(h * 1.05, h * 0.1, h * 0.25, h * 0.55, 0, h * 0.9);
      p.closePath(); ctx.fillStyle = color; ctx.fill(p); ctx.stroke(p);
    } else if (kind === 'rainbow') {
      var cols = ['#FF4B4B', '#FF9A1F', '#FFDD3C', '#39C75C', '#3D6BFF'];
      ctx.lineCap = 'round';
      for (var c = 0; c < cols.length; c++) {
        ctx.beginPath();
        ctx.arc(0, s * 0.25, s * 0.42 - c * s * 0.068, Math.PI, 0);
        ctx.strokeStyle = cols[c]; ctx.lineWidth = s * 0.062; ctx.stroke();
      }
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(4, s * 0.04);
      [[-s * 0.3, s * 0.24], [s * 0.3, s * 0.24]].forEach(function (q) {
        ctx.beginPath(); ctx.arc(q[0] - s * 0.07, q[1], s * 0.12, 0, Math.PI * 2);
        ctx.arc(q[0] + s * 0.07, q[1], s * 0.12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
    } else if (kind === 'flower') {
      ctx.fillStyle = color;
      for (var f = 0; f < 5; f++) {
        var fa = f * Math.PI * 2 / 5 - Math.PI / 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(fa) * s * 0.24, Math.sin(fa) * s * 0.24, s * 0.19, s * 0.13, fa, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(0, 0, s * 0.15, 0, Math.PI * 2); ctx.fillStyle = '#FFC93C'; ctx.fill(); ctx.stroke();
    } else if (kind === 'cloud') {
      var q = s * 0.46;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(-q * 0.5, q * 0.1, q * 0.46, 0, Math.PI * 2);
      ctx.arc(q * 0.05, -q * 0.14, q * 0.55, 0, Math.PI * 2);
      ctx.arc(q * 0.58, q * 0.12, q * 0.42, 0, Math.PI * 2);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.arc(-q * 0.5, q * 0.1, q * 0.46, Math.PI * 0.55, Math.PI * 1.45);
      ctx.arc(q * 0.05, -q * 0.14, q * 0.55, Math.PI * 1.05, Math.PI * 1.95);
      ctx.arc(q * 0.58, q * 0.12, q * 0.42, Math.PI * 1.55, Math.PI * 0.45);
      ctx.stroke();
    } else if (kind === 'balloon') {
      ctx.beginPath(); ctx.ellipse(0, -s * 0.05, s * 0.32, s * 0.38, 0, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-s * 0.08, s * 0.34); ctx.lineTo(s * 0.08, s * 0.34); ctx.lineTo(0, s * 0.44); ctx.closePath();
      ctx.fillStyle = color; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, s * 0.44); ctx.quadraticCurveTo(s * 0.14, s * 0.56, 0, s * 0.68); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-s * 0.11, -s * 0.16, s * 0.05, s * 0.09, 0.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fill();
    }
  }
  function drawSticker(ctx, st) {
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.translate(st.x, st.y);
    ctx.rotate(st.rot || 0);
    drawStickerShape(ctx, st.kind, st.color, st.size || 120);
    ctx.restore();
  }

  /* ============================================================
     MAGIC BACKGROUND (v4.1) — cheerful themed backdrop shown around a
     finished coloring page (100% / ART STAR!) or with ✨ Background.
     Drawn procedurally on a canvas: no images, no network calls, and it
     sits UNDER the bucket-fill layer so coloring/save logic is untouched.
     Themes: default · space · dino · city · garden · ocean · castle · party
     ============================================================ */
  var THEME_BG = {};
  function tbgLinear(cx, stops) {
    var g = cx.createLinearGradient(0, 0, 0, W);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    return g;
  }
  function tbgCircle(cx, x, y, r, fill, stroke, lw) {
    cx.beginPath(); cx.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { cx.fillStyle = fill; cx.fill(); }
    if (stroke) { cx.strokeStyle = stroke; cx.lineWidth = lw || 3; cx.stroke(); }
  }
  function tbgSparkle(cx, x, y, r, color) {
    cx.save(); cx.translate(x, y); cx.fillStyle = color; cx.beginPath();
    cx.moveTo(0, -r);
    cx.quadraticCurveTo(r * 0.22, -r * 0.22, r, 0);
    cx.quadraticCurveTo(r * 0.22, r * 0.22, 0, r);
    cx.quadraticCurveTo(-r * 0.22, r * 0.22, -r, 0);
    cx.quadraticCurveTo(-r * 0.22, -r * 0.22, 0, -r);
    cx.fill(); cx.restore();
  }
  function tbgCloud(cx, x, y, s, color) {
    cx.save(); cx.fillStyle = color || 'rgba(255,255,255,.92)';
    cx.beginPath();
    cx.arc(x - s * 0.56, y, s * 0.42, 0, Math.PI * 2);
    cx.arc(x, y - s * 0.2, s * 0.58, 0, Math.PI * 2);
    cx.arc(x + s * 0.62, y, s * 0.44, 0, Math.PI * 2);
    cx.arc(x + s * 0.24, y + s * 0.16, s * 0.4, 0, Math.PI * 2);
    cx.arc(x - s * 0.24, y + s * 0.16, s * 0.4, 0, Math.PI * 2);
    cx.fill(); cx.restore();
  }
  function tbgFlower(cx, x, y, r, petal, center) {
    cx.save();
    for (var i = 0; i < 6; i++) {
      var a = i * Math.PI / 3;
      tbgCircle(cx, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.5, petal);
    }
    tbgCircle(cx, x, y, r * 0.46, center || '#FFE27A');
    cx.restore();
  }
  function tbgHill(cx, y, amp, color, phase) {
    cx.save(); cx.fillStyle = color; cx.beginPath(); cx.moveTo(0, W);
    for (var x = 0; x <= W; x += 20) cx.lineTo(x, y + Math.sin((x / W) * Math.PI * 2 + (phase || 0)) * amp);
    cx.lineTo(W, W); cx.closePath(); cx.fill(); cx.restore();
  }
  function tbgButterfly(cx, x, y, r, color) {
    cx.save(); cx.translate(x, y);
    tbgCircle(cx, -r * 0.62, -r * 0.22, r * 0.6, color);
    tbgCircle(cx, r * 0.62, -r * 0.22, r * 0.6, color);
    tbgCircle(cx, -r * 0.46, r * 0.5, r * 0.42, color);
    tbgCircle(cx, r * 0.46, r * 0.5, r * 0.42, color);
    cx.fillStyle = '#FFE27A'; cx.beginPath(); cx.ellipse(0, 0, r * 0.14, r * 0.62, 0, 0, Math.PI * 2); cx.fill();
    cx.restore();
  }
  function tbgFish(cx, x, y, s, color, flip) {
    cx.save(); cx.translate(x, y); cx.scale(flip ? -1 : 1, 1);
    cx.fillStyle = color;
    cx.beginPath(); cx.ellipse(0, 0, s, s * 0.55, 0, 0, Math.PI * 2); cx.fill();
    cx.beginPath(); cx.moveTo(-s * 0.85, 0); cx.lineTo(-s * 1.5, -s * 0.55); cx.lineTo(-s * 1.5, s * 0.55); cx.closePath(); cx.fill();
    tbgCircle(cx, s * 0.42, -s * 0.1, s * 0.14, '#FFFFFF');
    tbgCircle(cx, s * 0.42, -s * 0.1, s * 0.07, '#1E293B');
    cx.restore();
  }

  function drawThemeBg(cx, theme) {
    var rnd = mulberry32(97 + String(theme).length * 131);
    var i, x, y, r;
    if (theme === 'space') {
      cx.fillStyle = tbgLinear(cx, [[0, '#141A4E'], [0.55, '#32276E'], [1, '#6A3FA6']]);
      cx.fillRect(0, 0, W, W);
      var ng = cx.createRadialGradient(780, 230, 10, 780, 230, 460);
      ng.addColorStop(0, 'rgba(255,170,220,.42)'); ng.addColorStop(1, 'rgba(255,170,220,0)');
      cx.fillStyle = ng; cx.fillRect(0, 0, W, W);
      for (i = 0; i < 120; i++) tbgCircle(cx, rnd() * W, rnd() * W, 1.6 + rnd() * 3.6, rnd() < 0.35 ? '#FFE27A' : '#FFFFFF');
      for (i = 0; i < 18; i++) tbgSparkle(cx, 30 + rnd() * 940, 30 + rnd() * 940, 8 + rnd() * 15, rnd() < 0.5 ? '#FFE27A' : '#BFE6FF');
      tbgCircle(cx, 830, 200, 84, '#FFB86B');
      cx.save(); cx.translate(830, 200); cx.rotate(-0.35);
      cx.beginPath(); cx.ellipse(0, 0, 150, 34, 0, 0, Math.PI * 2); cx.strokeStyle = '#FFE27A'; cx.lineWidth = 10; cx.stroke(); cx.restore();
      tbgCircle(cx, 160, 170, 64, '#FFF3B0');
      tbgCircle(cx, 196, 146, 55, '#29225F');
      return;
    }
    if (theme === 'dino') {
      cx.fillStyle = tbgLinear(cx, [[0, '#D6F4FF'], [0.6, '#E9FBDD'], [1, '#D9F6C4']]);
      cx.fillRect(0, 0, W, W);
      tbgCircle(cx, 170, 170, 78, '#FFE27A');
      tbgCircle(cx, 170, 170, 108, 'rgba(255,226,122,.35)');
      tbgCloud(cx, 760, 170, 72); tbgCloud(cx, 420, 110, 52);
      tbgHill(cx, 810, 30, '#A8E6A3', 0.4);
      tbgHill(cx, 880, 24, '#6FD68B', 2.0);
      // palm leaves in the corners
      var leaf = function (px, py, ang, len, col) {
        cx.save(); cx.translate(px, py); cx.rotate(ang);
        cx.fillStyle = col; cx.beginPath(); cx.ellipse(len * 0.5, 0, len * 0.5, len * 0.17, 0, 0, Math.PI * 2); cx.fill();
        cx.restore();
      };
      leaf(20, 940, -0.95, 250, '#43BE74'); leaf(20, 940, -0.45, 220, '#63D388'); leaf(30, 860, -1.45, 180, '#43BE74');
      leaf(980, 930, Math.PI + 0.95, 250, '#43BE74'); leaf(980, 930, Math.PI + 0.45, 220, '#63D388'); leaf(970, 850, Math.PI + 1.45, 180, '#43BE74');
      for (i = 0; i < 9; i++) tbgCircle(cx, 80 + rnd() * 840, 900 + rnd() * 60, 8 + rnd() * 14, 'rgba(255,255,255,.55)');
      return;
    }
    if (theme === 'city') {
      cx.fillStyle = tbgLinear(cx, [[0, '#BDE8FF'], [0.6, '#E4F5FF'], [1, '#FFF7DC']]);
      cx.fillRect(0, 0, W, W);
      tbgCircle(cx, 160, 150, 66, '#FFE27A');
      tbgCircle(cx, 160, 150, 92, 'rgba(255,226,122,.32)');
      tbgCloud(cx, 720, 140, 74); tbgCloud(cx, 470, 90, 48);
      var cols = ['#FFB3AA', '#FFE27A', '#8EE8DE', '#C7B3FF', '#A8E6A3', '#FFC2E0'];
      var xs = 10;
      for (i = 0; i < 9; i++) {
        var bw = 84 + ((i * 37) % 46);
        var bh = 210 + ((i * 89) % 210);
        y = 860 - bh;
        cx.fillStyle = cols[i % cols.length]; cx.fillRect(xs, y, bw, bh + 60);
        cx.fillStyle = 'rgba(255,255,255,.75)';
        for (var wy = y + 22; wy < 840; wy += 46) {
          for (var wx = xs + 14; wx < xs + bw - 22; wx += 34) cx.fillRect(wx, wy, 18, 22);
        }
        xs += bw + 8;
        if (xs > 920) break;
      }
      tbgHill(cx, 900, 16, '#9FE3A1', 1.0);
      return;
    }
    if (theme === 'garden') {
      cx.fillStyle = tbgLinear(cx, [[0, '#DDF3FF'], [0.45, '#FFF0F8'], [1, '#E9FBF0']]);
      cx.fillRect(0, 0, W, W);
      tbgCircle(cx, 830, 150, 70, '#FFE27A');
      tbgCircle(cx, 830, 150, 104, 'rgba(255,226,122,.32)');
      tbgCloud(cx, 250, 150, 66);
      tbgHill(cx, 840, 26, '#B7E8A6', 0.7);
      tbgHill(cx, 900, 20, '#8FD98C', 2.4);
      var petals = ['#FF9CCB', '#FFD86B', '#C7B3FF', '#FFB3AA', '#8EE8DE', '#FFC9E2'];
      for (i = 0; i < 12; i++) tbgFlower(cx, 50 + i * 84 + rnd() * 30, 880 + rnd() * 70, 30 + rnd() * 16, petals[i % petals.length]);
      tbgButterfly(cx, 190, 330, 26, '#FF9CCB'); tbgButterfly(cx, 830, 400, 22, '#C7B3FF');
      tbgCircle(cx, 700, 250, 10, '#FFC2DD'); tbgCircle(cx, 420, 280, 8, '#8EE8DE');
      return;
    }
    if (theme === 'ocean') {
      cx.fillStyle = tbgLinear(cx, [[0, '#CFF4FF'], [0.55, '#9EE2F6'], [1, '#59C3E8']]);
      cx.fillRect(0, 0, W, W);
      cx.save(); cx.fillStyle = 'rgba(255,255,255,.22)';
      for (i = 0; i < 4; i++) { cx.beginPath(); cx.moveTo(120 + i * 230, 0); cx.lineTo(240 + i * 230, 0); cx.lineTo(40 + i * 230, 620); cx.lineTo(-80 + i * 230, 620); cx.closePath(); cx.fill(); }
      cx.restore();
      for (i = 0; i < 26; i++) tbgCircle(cx, rnd() * W, rnd() * 700, 5 + rnd() * 16, null, 'rgba(255,255,255,.7)', 4);
      tbgFish(cx, 140, 250, 42, '#FFB3AA', false); tbgFish(cx, 860, 320, 36, '#FFE27A', true);
      tbgFish(cx, 760, 160, 26, '#FFC2E0', true);
      tbgHill(cx, 760, 26, '#7ED6F2', 0.2); tbgHill(cx, 830, 28, '#4FC3EA', 1.6); tbgHill(cx, 900, 22, '#2FA8D8', 3.2);
      return;
    }
    if (theme === 'castle') {
      cx.fillStyle = tbgLinear(cx, [[0, '#5B4AA8'], [0.5, '#9C7FE0'], [1, '#FFD1EA']]);
      cx.fillRect(0, 0, W, W);
      for (i = 0; i < 70; i++) tbgCircle(cx, rnd() * W, rnd() * 700, 1.5 + rnd() * 3.2, rnd() < 0.5 ? '#FFFFFF' : '#FFE9A8');
      for (i = 0; i < 16; i++) tbgSparkle(cx, 30 + rnd() * 940, 30 + rnd() * 620, 9 + rnd() * 15, rnd() < 0.6 ? '#FFE27A' : '#FFFFFF');
      tbgCircle(cx, 820, 170, 74, '#FFF3B0');
      tbgCircle(cx, 854, 150, 62, '#6E5ABB');
      // storybook castle silhouette at the bottom
      var cc = '#E8DBFF', cr = '#C9B6F5';
      var tower = function (tx, ty, tw, th, col) {
        cx.fillStyle = col || cc; cx.fillRect(tx, ty, tw, th);
        cx.beginPath(); cx.moveTo(tx - 12, ty); cx.lineTo(tx + tw / 2, ty - tw * 0.72); cx.lineTo(tx + tw + 12, ty); cx.closePath(); cx.fill();
        cx.fillStyle = '#FFE27A'; cx.beginPath(); cx.arc(tx + tw / 2, ty + th * 0.32, tw * 0.16, 0, Math.PI * 2); cx.fill();
      };
      cx.fillStyle = cr; cx.fillRect(340, 760, 320, 240);
      tower(280, 640, 96, 360); tower(620, 640, 96, 360); tower(440, 560, 120, 440, '#F1E8FF'); tower(180, 730, 80, 270); tower(740, 730, 80, 270);
      tbgHill(cx, 960, 12, '#B9A2F0', 0.6);
      return;
    }
    if (theme === 'party') {
      cx.fillStyle = tbgLinear(cx, [[0, '#FFF4D6'], [0.5, '#FFE9F3'], [1, '#E8F7FF']]);
      cx.fillRect(0, 0, W, W);
      // bunting flags
      cx.save(); cx.strokeStyle = '#1E293B'; cx.lineWidth = 4;
      cx.beginPath(); cx.moveTo(-10, 70); cx.quadraticCurveTo(500, 190, 1010, 70); cx.stroke();
      var fcols = ['#FF9C93', '#FFD93D', '#8EE8DE', '#C7B3FF', '#FF9CCB', '#A8E6A3'];
      for (i = 0; i < 12; i++) {
        var t0 = i / 12, t1 = (i + 0.78) / 12;
        var bx0 = t0 * 1000, bx1 = t1 * 1000;
        var by0 = 70 + Math.sin(t0 * Math.PI) * 63, by1 = 70 + Math.sin(t1 * Math.PI) * 63;
        cx.fillStyle = fcols[i % fcols.length]; cx.beginPath();
        cx.moveTo(bx0, by0); cx.lineTo(bx1, by1); cx.lineTo((bx0 + bx1) / 2, (by0 + by1) / 2 + 66); cx.closePath(); cx.fill();
      }
      cx.restore();
      var conf = ['#FF6FB5', '#FFD93D', '#45B8F5', '#8B5CF6', '#39C75C', '#FF9A1F'];
      for (i = 0; i < 68; i++) {
        var px = rnd() * 1000, py = 190 + rnd() * 780, kind = Math.floor(rnd() * 3), col = conf[Math.floor(rnd() * conf.length)];
        cx.save(); cx.translate(px, py); cx.rotate(rnd() * Math.PI); cx.fillStyle = col;
        if (kind === 0) cx.fillRect(-9, -4, 18, 8);
        else if (kind === 1) { cx.beginPath(); cx.arc(0, 0, 6, 0, Math.PI * 2); cx.fill(); }
        else { cx.beginPath(); cx.moveTo(0, -8); cx.lineTo(8, 6); cx.lineTo(-8, 6); cx.closePath(); cx.fill(); }
        cx.restore();
      }
      tbgCircle(cx, 120, 760, 54, 'rgba(255,156,203,.35)'); tbgCircle(cx, 880, 830, 64, 'rgba(142,232,222,.35)');
      return;
    }
    /* default — EGGMONG pastel sky with clouds and stars */
    cx.fillStyle = tbgLinear(cx, [[0, '#DDF3FF'], [0.55, '#F1F7FF'], [1, '#FFF3DA']]);
    cx.fillRect(0, 0, W, W);
    tbgCircle(cx, 820, 150, 70, '#FFE27A');
    tbgCircle(cx, 820, 150, 102, 'rgba(255,226,122,.32)');
    tbgCloud(cx, 200, 170, 78); tbgCloud(cx, 640, 300, 56); tbgCloud(cx, 760, 790, 62); tbgCloud(cx, 160, 820, 64);
    for (i = 0; i < 16; i++) tbgSparkle(cx, 60 + rnd() * 880, 60 + rnd() * 880, 8 + rnd() * 12, ['#FFD86B', '#FF9CCB', '#8EE8DE', '#C7B3FF'][i % 4]);
    for (i = 0; i < 26; i++) tbgCircle(cx, rnd() * W, rnd() * W, 3 + rnd() * 6, ['#FFC2DD', '#BFE6FF', '#FFF0B8'][i % 3]);
  }

  function themeBg(themeId) {
    var key = themeId || 'default';
    if (THEME_BG[key]) return THEME_BG[key];
    var c = document.createElement('canvas'); c.width = W; c.height = W;
    drawThemeBg(c.getContext('2d'), key);
    THEME_BG[key] = c;
    return c;
  }

  function renderEditor() {
    var ed = state.editor; if (!ed) return;
    outCtx.save();
    outCtx.setTransform(1, 0, 0, 1, 0, 0);
    outCtx.clearRect(0, 0, W, W);
    var isRaster = (ed.mode === 'coloring' && ed.page && ed.page.type === 'raster');
    if (isRaster) {
      var entry = RasterCache[ed.page.id];
      if (!entry || !entry.labels) { outCtx.fillStyle = PAPER; outCtx.fillRect(0, 0, W, W); outCtx.restore(); return; }
      var useBg = !!ed.bgOn && !!entry.bgMask;
      renderRasterPaint(entry, ed.state.fills, useBg);
      if (useBg) outCtx.drawImage(themeBg(ed.page.theme || 'default'), 0, 0, W, W);
      else { outCtx.fillStyle = WHITE; outCtx.fillRect(0, 0, W, W); }
      outCtx.imageSmoothingEnabled = true; outCtx.imageSmoothingQuality = 'high';
      outCtx.drawImage(paintCanvas, 0, 0, W, W);
      // freehand strokes layer (erasers apply only to this layer)
      var rStrokes = ed.state.strokes.slice();
      if (ed.drawing) rStrokes.push(ed.drawing);
      renderStrokeLayer(strokeCtx, rStrokes);
      outCtx.drawImage(strokeCanvas, 0, 0);
      // line art stays on TOP (multiply) — bucket fill, brush, crayon, eraser never remove it
      outCtx.globalCompositeOperation = 'multiply';
      outCtx.drawImage(entry.line, 0, 0, W, W);
      outCtx.globalCompositeOperation = 'source-over';
      for (var s = 0; s < ed.state.stickers.length; s++) drawSticker(outCtx, ed.state.stickers[s]);
      outCtx.restore();
      return;
    }
    if (ed.mode === 'coloring') {
      renderColoringBase(outCtx, ed.page, ed.state.fills);
    } else if (ed.mode === 'freedraw') {
      outCtx.fillStyle = ed.state.bg || WHITE; outCtx.fillRect(0, 0, W, W);
    } else if (ed.mode === 'trace') {
      renderTraceBase(outCtx, ed.page, ed.traceInfo);
    }
    // freehand strokes layer (erasers apply only to this layer)
    var strokes = ed.state.strokes.slice();
    if (ed.drawing) strokes.push(ed.drawing);
    renderStrokeLayer(strokeCtx, strokes);
    outCtx.drawImage(strokeCanvas, 0, 0);
    // stickers
    for (var i = 0; i < ed.state.stickers.length; i++) drawSticker(outCtx, ed.state.stickers[i]);
    // trace: golden dots collected on top of the child's stroke
    if (ed.mode === 'trace') renderTraceGold(outCtx, ed.page, ed.traceInfo);
    outCtx.restore();
  }

  /* ============================================================
     EDITOR — state, history, tools
     ============================================================ */
  function initialEditorState(mode, page) {
    if (mode === 'coloring' && page && page.type === 'raster') return { bg: null, fills: [], strokes: [], stickers: [] };
    if (mode === 'freedraw') return { bg: WHITE, fills: {}, strokes: [], stickers: [] };
    if (mode === 'trace') return { bg: null, fills: {}, strokes: [], stickers: [] };
    return { bg: null, fills: {}, strokes: [], stickers: [] };
  }
  function snapshotEditor(ed) { return JSON.stringify(ed.state); }
  function commitHistory(ed) {
    ed.history = ed.history.slice(0, ed.hIndex + 1);
    ed.history.push(snapshotEditor(ed));
    if (ed.history.length > 40) ed.history.shift();
    ed.hIndex = ed.history.length - 1;
    ed.savedRecordId = null;
    updateUndoUI();
  }
  function restoreSnapshot(ed, idx) {
    ed.hIndex = clamp(idx, 0, ed.history.length - 1);
    ed.state = JSON.parse(ed.history[ed.hIndex]);
    ed.drawing = null;
    if (ed.mode === 'trace') { ed.traceInfo = computeTraceCoverage(ed); }
    renderEditor();
    updateProgressUI();
    updateUndoUI();
  }
  function undo() { var ed = state.editor; if (!ed || ed.hIndex <= 0) return; SFX.play('undo'); restoreSnapshot(ed, ed.hIndex - 1); }
  function redo() { var ed = state.editor; if (!ed || ed.hIndex >= ed.history.length - 1) return; SFX.play('click'); restoreSnapshot(ed, ed.hIndex + 1); }
  function updateUndoUI() {
    var ed = state.editor; if (!ed) return;
    $('undoBtn').disabled = ed.hIndex <= 0;
    $('redoBtn').disabled = ed.hIndex >= ed.history.length - 1;
  }

  function hitRegion(page, x, y) {
    var P = pagePaths(page);
    for (var i = page.regions.length - 1; i >= 0; i--) {
      if (baseCtx.isPointInPath(P.regions[i], x, y, page.regions[i].rule || 'nonzero')) return page.regions[i];
    }
    return null;
  }

  function sizePx(key) { return SIZES[key] || SIZES.M; }
  function currentColor() { return colorById(state.lastColorId); }

  function canvasPoint(e) {
    var rect = mainCanvas.getBoundingClientRect();
    return {
      x: clamp((e.clientX - rect.left) / rect.width * W, 0, W),
      y: clamp((e.clientY - rect.top) / rect.height * W, 0, W)
    };
  }

  var rafPending = false;
  function scheduleRender() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(function () { rafPending = false; renderEditor(); });
  }

  var activePointer = null;
  function onPointerDown(e) {
    var ed = state.editor; if (!ed || state.screen !== 'editor') return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    initAudio();
    var pt = canvasPoint(e);
    if (ed.tool === 'sticker') {
      addSticker(ed, pt, e);
      return;
    }
    if (ed.tool === 'bucket') {
      doBucket(ed, pt, e);
      return;
    }
    activePointer = e.pointerId;
    try { mainCanvas.setPointerCapture(e.pointerId); } catch (err) {}
    ed.drawing = {
      tool: ed.tool,
      color: currentColor().hex,
      size: sizePx(ed.sizeKey) * (ed.tool === 'crayon' ? 1.15 : 1),
      points: [pt],
      seed: (Math.random() * 1e9) | 0
    };
    scheduleRender();
  }
  function onPointerMove(e) {
    var ed = state.editor; if (!ed || !ed.drawing) return;
    if (activePointer !== null && e.pointerId !== activePointer) return;
    e.preventDefault();
    var events = [];
    try { if (e.getCoalescedEvents) events = e.getCoalescedEvents(); } catch (err) { events = []; }
    if (!events || !events.length) events = [e];
    for (var i = 0; i < events.length; i++) {
      var pt = canvasPoint(events[i]);
      var pts = ed.drawing.points, last = pts[pts.length - 1];
      if (!last || Math.hypot(pt.x - last.x, pt.y - last.y) >= 1.6) pts.push(pt);
    }
    scheduleRender();
  }
  function onPointerUp(e) {
    var ed = state.editor; if (!ed || !ed.drawing) return;
    if (activePointer !== null && e.pointerId !== activePointer) return;
    activePointer = null;
    try { mainCanvas.releasePointerCapture(e.pointerId); } catch (err) {}
    var finished = ed.drawing;
    ed.drawing = null;
    if (finished.points.length) ed.state.strokes.push(finished);
    commitHistory(ed);
    SFX.play('click');
    if (ed.mode === 'trace') {
      var before = ed.traceInfo;
      ed.traceInfo = computeTraceCoverage(ed);
      updateProgressUI();
      var gained = false;
      if (before && before.covered) {
        var shown = 0, rect = mainCanvas.getBoundingClientRect();
        for (var ta = 0; ta < ed.traceInfo.covered.length; ta++) {
          var row = ed.traceInfo.covered[ta], oldRow = before.covered[ta] || [];
          for (var tb = 0; tb < row.length; tb++) {
            if (row[tb] && !oldRow[tb]) {
              gained = true;
              if (shown < 3 && rect.width) {
                var gpt = ed.page.guides[ta].points[tb];
                sparkleAt(rect.left + gpt.x / W * rect.width, rect.top + gpt.y / W * rect.height, '#FFC93C');
                shown++;
              }
            }
          }
        }
      }
      if (gained) SFX.play('sparkle');
      var ratio = ed.traceInfo.ratio;
      var tMarks = [[0.25, 'Great tracing! Keep going!'], [0.5, 'Halfway there! You are doing great!'], [0.75, 'Almost there! Finish the dots!']];
      for (var tm = 0; tm < tMarks.length; tm++) {
        if (ratio >= tMarks[tm][0] && ed.milestones.indexOf(tMarks[tm][0]) < 0) {
          ed.milestones.push(tMarks[tm][0]);
          SFX.play('sparkle');
          buddySay(tMarks[tm][1]);
        }
      }
      if (ratio >= 0.8 && !ed.complete) {
        ed.complete = true;
        setTimeout(function () { if (state.editor === ed) celebrateTrace(); }, 420);
      }
    }
    renderEditor();
  }

  function addSticker(ed, pt, e) {
    var st = {
      kind: ed.stickerKind,
      color: currentColor().hex,
      x: clamp(pt.x, 60, W - 60), y: clamp(pt.y, 60, W - 60),
      size: 130 * SIZE_MULT[ed.sizeKey],
      rot: (Math.random() * 0.5 - 0.25)
    };
    ed.state.stickers.push(st);
    commitHistory(ed);
    SFX.play('sticker');
    sparkleAt(e.clientX, e.clientY, st.color);
    buddySay('Sticker magic! ' + currentColor().name + '!');
    renderEditor();
  }

  function doBucket(ed, pt, e) {
    var color = currentColor();
    if (ed.mode === 'coloring' && ed.page.type === 'raster') {
      var entry = RasterCache[ed.page.id];
      if (!entry || !entry.labels) return;
      var rx = clamp(Math.floor(pt.x / W * RASTER), 0, RASTER - 1);
      var ry = clamp(Math.floor(pt.y / W * RASTER), 0, RASTER - 1);
      var idx = ry * RASTER + rx;
      if (entry.barrier[idx]) {
        setBubble($('editorBubble'), 'Tap inside a picture part to fill it!');
        SFX.play('click');
        return;
      }
      var label = entry.labels[idx];
      var fills = ed.state.fills;
      var curHex = '#FFFFFF';
      for (var i = fills.length - 1; i >= 0; i--) { if (fills[i].l === label) { curHex = fills[i].color; break; } }
      if (curHex === color.hex) {
        setBubble($('editorBubble'), 'It is already ' + color.name.toLowerCase() + '! Try another color!');
        SFX.play('click');
        return;
      }
      fills.push({ x: rx, y: ry, l: label, color: color.hex });
      commitHistory(ed);
      SFX.play('fill');
      sparkleAt(e.clientX, e.clientY, color.hex);
      buddySay(color.cheer);
      updateProgressUI();
      checkColoringMilestones(ed, e);
      renderEditor();
      return;
    }
    if (ed.mode === 'coloring') {
      var region = hitRegion(ed.page, pt.x, pt.y);
      if (!region) {
        // tapped the page margin: gentle hint
        setBubble($('editorBubble'), 'Tap inside a picture part to fill it!');
        SFX.play('click');
        return;
      }
      if (ed.state.fills[region.id] === color.hex) {
        setBubble($('editorBubble'), 'It is already ' + color.name.toLowerCase() + '! Try another color!');
        SFX.play('click');
        return;
      }
      ed.state.fills[region.id] = color.hex;
      commitHistory(ed);
      SFX.play('fill');
      sparkleAt(e.clientX, e.clientY, color.hex);
      buddySay(color.cheer);
      updateProgressUI();
      checkColoringMilestones(ed, e);
      renderEditor();
      return;
    }
    if (ed.mode === 'freedraw') {
      if (ed.state.bg === color.hex) return;
      ed.state.bg = color.hex;
      commitHistory(ed);
      SFX.play('fill');
      sparkleAt(e.clientX, e.clientY, color.hex);
      buddySay(color.cheer + ' Background time!');
      renderEditor();
      return;
    }
  }

  /* ============================================================
     PROGRESS + CELEBRATIONS
     ============================================================ */
  function coloringTotal(ed) {
    if (ed.page && ed.page.type === 'raster') {
      var entry = RasterCache[ed.page.id];
      return entry && entry.total ? entry.total : 0;
    }
    return ed.page.regions ? ed.page.regions.length : 0;
  }
  function coloredCount(ed) {
    var n = 0, fills = ed.state.fills;
    if (ed.page && ed.page.type === 'raster') {
      var entry = RasterCache[ed.page.id];
      if (!entry || !entry.labels) return 0;
      var seen = {};
      for (var i = 0; i < fills.length; i++) seen[fills[i].l] = fills[i].color;
      for (var k in seen) {
        if (Object.prototype.hasOwnProperty.call(seen, k) && entry.countable[k] && seen[k] !== '#FFFFFF') n++;
      }
      return n;
    }
    for (var id in fills) { if (Object.prototype.hasOwnProperty.call(fills, id)) n++; }
    return n;
  }
  function updateProgressUI() {
    var ed = state.editor; if (!ed) return;
    var wrap = $('progressWrap'), txt = $('progressText'), fill = $('progressFill');
    if (ed.mode === 'coloring') {
      wrap.hidden = false;
      var total = coloringTotal(ed), done = coloredCount(ed);
      txt.textContent = 'Colored ' + done + ' / ' + total;
      fill.style.width = (total ? Math.round(done / total * 100) : 0) + '%';
    } else if (ed.mode === 'trace') {
      wrap.hidden = false;
      var ratio = ed.traceInfo ? ed.traceInfo.ratio : 0;
      txt.textContent = 'Traced ' + Math.round(ratio * 100) + '%';
      fill.style.width = Math.round(ratio * 100) + '%';
    } else {
      wrap.hidden = true;
    }
  }
  function checkColoringMilestones(ed, e) {
    var total = coloringTotal(ed), done = coloredCount(ed);
    if (!total) return;
    var ratio = done / total;
    var marks = [
      { r: 0.25, m: 25, s: 'Nice start! Keep going!' },
      { r: 0.5, m: 50, s: 'Halfway there! You are SO good!' },
      { r: 0.75, m: 75, s: 'Almost done! One more color!' }
    ];
    for (var i = 0; i < marks.length; i++) {
      if (ratio >= marks[i].r && ed.milestones.indexOf(marks[i].m) < 0) {
        ed.milestones.push(marks[i].m);
        SFX.play('sparkle');
        buddySay(marks[i].s);
        sparkleBurstCenter();
      }
    }
    if (done >= total && !ed.complete) {
      ed.complete = true;
      setTimeout(function () { if (state.editor === ed) celebrateColoring(); }, 600);
    }
  }

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  var PRAISE = {
    eggmong: ["You're an artist, friend!", "Egg-cellent work! I'm so proud!", "Wow! You are a coloring star!"],
    bemong: ["Rainbow-tastic! Great job!", "You're an artist, friend! Yay!", "So colorful! I love it!"],
    qumong: ["Cute as a cupcake! Amazing!", "You're an artist! Keep going!", "Sparkling work, friend!"],
    raramong: ["La la la! Beautiful art!", "Music to my eyes! Amazing!", "You're an artist! Twirl!"],
    shumong: ["Beep boop! Masterpiece complete!", "Art mission success! Yay!", "You're an artist, friend!"],
    jjamong: ["You built a masterpiece! Wow!", "Hammer-tastic art! Great job!", "You're an artist! High five!"],
    byeolsarang: ["Twinkle twinkle! Art star!", "You shine so bright! Amazing!", "You're an artist, friend!"],
    tamong: ["Vroom vroom! Art express delivered!", "Beep beep! You're an artist!", "Amazing art! Let's go!"],
    rocco: ["Rocco approves! You're an artist!", "Smiley art! Great job!", "Beep! Masterpiece complete!"]
  };
  function praiseFor(buddyId) { var p = PRAISE[buddyId] || PRAISE.eggmong; return pick(p); }

  function prizeRow() {
    // decorative earned badges for the reward modal
    var badges = ['⭐', '🌈', '🎨', '💛'];
    var html = '';
    for (var i = 0; i < badges.length; i++) html += '<span class="prize-badge" style="animation-delay:' + (i * 0.09) + 's">' + badges[i] + '</span>';
    return html;
  }

  function celebrateColoring() {
    var ed = state.editor; if (!ed) return;
    SFX.play('cheer');
    launchConfetti(85);
    if (!ed.rewardGiven) { ed.rewardGiven = true; addStars(2); }
    // Magic Background appears as the page is completed
    if (ed.mode === 'coloring' && ed.page && ed.page.type === 'raster' && !ed.bgOn) {
      ed.bgOn = true; updateBgUI(); renderEditor();
    }
    openReward({
      ribbon: 'ART STAR!',
      title: "You're an artist!",
      msg: 'You colored every part of "' + ed.page.title + '"! ' + currentBuddy().name + ' is so happy! You earned +2 stars!',
      stars: '+2 ⭐',
      saved: !!ed.savedRecordId,
      saveLabel: '⭐ Save to My Gallery (+3 ⭐)',
      listenSay: true
    });
  }
  function celebrateTrace() {
    var ed = state.editor; if (!ed) return;
    SFX.play('cheer');
    launchConfetti(85);
    if (!ed.rewardGiven) { ed.rewardGiven = true; addStars(2); }
    openReward({
      ribbon: 'ART STAR!',
      title: "Perfect tracing!",
      msg: 'You followed the dots of "' + ed.page.title + '"! ' + currentBuddy().name + ' says: ' + praiseFor(state.buddyId),
      stars: '+2 ⭐',
      saved: !!ed.savedRecordId,
      saveLabel: '⭐ Save to My Gallery (+3 ⭐)',
      listenSay: true
    });
  }

  /* ============================================================
     REWARD MODAL
     ============================================================ */
  function openReward(opts) {
    $('rewardRibbon').textContent = opts.ribbon || 'GREAT JOB!';
    $('rewardTitle').textContent = opts.title || "You're an artist!";
    $('rewardMsg').textContent = opts.msg || '';
    $('rewardStars').textContent = opts.stars || '';
    $('rewardBuddyImg').src = charImg(state.buddyId);
    $('rewardBuddyImg').alt = currentBuddy().name;
    $('rewardBadges').innerHTML = prizeRow();
    var saveBtn = $('rewardSaveBtn');
    saveBtn.disabled = !!opts.saved;
    saveBtn.textContent = opts.saved ? '✓ Saved to My Gallery' : (opts.saveLabel || '⭐ Save to My Gallery');
    $('rewardParentBox').open = false;
    $('rewardModal').hidden = false;
    document.body.classList.add('modal-open');
    var img = $('rewardBuddyImg');
    img.classList.remove('bounce'); void img.offsetWidth; img.classList.add('bounce');
    setTimeout(function () { try { saveBtn.focus({ preventScroll: true }); } catch (e) {} }, 60);
    setupListenSay(opts.listenSay ? state.editor : null);
    if (Voice.isSupported() && state.soundOn) Voice.speak(opts.title || "You're an artist!");
  }
  function closeModal(id) {
    var m = $(id); if (!m) return;
    if (id === 'rewardModal') clearLsTimers();
    m.hidden = true;
    if (!document.querySelector('.modal:not([hidden])')) document.body.classList.remove('modal-open');
  }

  /* ============================================================
     LISTEN & SAY! (v4.1) — a 3-turn English talk inside the ART STAR!
     reward modal: "I drew a rocket!" → "It's red!" → a theme cheer.
     Every line is pre-written and played with the browser's
     speechSynthesis (respects Sound Off). Kids practice speaking
     out loud — NO microphone, NO recording, NO voice upload.
     ============================================================ */
  var lsState = null;
  var lsTimers = [];
  function clearLsTimers() { for (var i = 0; i < lsTimers.length; i++) clearTimeout(lsTimers[i]); lsTimers = []; }

  function dominantColorName(ed) {
    if (!ed) return 'colorful';
    var fills = ed.state && ed.state.fills;
    var counts = {}, order = [];
    if (fills && !Array.isArray(fills) && typeof fills === 'object') {
      // vector pages: region id -> hex
      for (var rid in fills) {
        var h = fills[rid]; if (!h || String(h).toUpperCase() === '#FFFFFF') continue;
        counts[h] = (counts[h] || 0) + 1; order.push(h);
      }
    } else if (Array.isArray(fills)) {
      // raster pages: last fill per region counts (insertion order = fill order)
      var lastByLabel = {}, keys = [];
      for (var i = 0; i < fills.length; i++) {
        var f = fills[i]; if (!f || !f.l) continue;
        if (!(f.l in lastByLabel)) keys.push(f.l);
        lastByLabel[f.l] = f.color;
      }
      for (var k = 0; k < keys.length; k++) {
        var hx = lastByLabel[keys[k]]; if (!hx || String(hx).toUpperCase() === '#FFFFFF') continue;
        counts[hx] = (counts[hx] || 0) + 1; order.push(hx);
      }
    }
    var bestHex = null, bestCount = 0;
    for (var o = order.length - 1; o >= 0; o--) {  // newest wins ties
      var h2 = order[o];
      if (counts[h2] > bestCount) { bestCount = counts[h2]; bestHex = h2; }
    }
    var cols = DATA.colors, pick = null;
    if (bestHex) {
      for (var c = 0; c < cols.length; c++) if (String(cols[c].hex).toUpperCase() === String(bestHex).toUpperCase()) { pick = cols[c]; break; }
    }
    if (!pick) pick = colorById(state.lastColorId);
    if (!pick || !pick.name || String(pick.name).toLowerCase() === 'white') return 'colorful';
    return pick.name;
  }

  function setupListenSay(ed) {
    var box = $('listenSay'); if (!box) return;
    clearLsTimers();
    if (!ed || !ed.page) { box.hidden = true; lsState = null; return; }
    var p = ed.page;
    var sayObj = p.sayObj || 'a picture';
    var sayName = p.sayName || 'picture';
    var cheer = p.cheer || 'Yay! You are an artist!';
    var colorWord = dominantColorName(ed).toLowerCase();
    var hasArticle = /^(a|an)\s/i.test(sayObj);
    lsState = {
      step: 1,
      line1: 'Wow! What did you draw?',
      say1: 'I drew ' + sayObj + '!',
      line2: 'What color is ' + (hasArticle ? 'your ' + sayName : sayName) + '?',
      say2: "It's " + colorWord + '!',
      line3: cheer
    };
    $('lsLine1').textContent = lsState.line1;
    $('lsBtn1').innerHTML = esc(lsState.say1) + ' <span class="ls-spk" aria-hidden="true">🔊</span>';
    $('lsLine2').textContent = lsState.line2;
    $('lsBtn2').innerHTML = esc(lsState.say2) + ' <span class="ls-spk" aria-hidden="true">🔊</span>';
    $('lsLine3').textContent = lsState.line3;
    $('lsAvatar').src = charImg(state.buddyId);
    $('lsAvatar').alt = currentBuddy().name;
    $('lsStep1').hidden = false; $('lsStep2').hidden = true; $('lsStep3').hidden = true;
    $('lsBtn1').classList.remove('is-done'); $('lsBtn2').classList.remove('is-done');
    var hint = $('lsHint');
    hint.textContent = 'Tap the button and say it out loud!';
    hint.classList.remove('say-it');
    box.hidden = false;
    var ls = lsState;
    lsTimers.push(setTimeout(function () { if (lsState === ls && state.soundOn) Voice.speak(lsState.line1); }, 1700));
  }

  function onListenSay(which) {
    if (!lsState) return;
    var btn = $(which === 1 ? 'lsBtn1' : 'lsBtn2');
    var sentence = which === 1 ? lsState.say1 : lsState.say2;
    SFX.play('star'); sparkleBurstCenter();
    if (btn.classList.contains('is-done')) { if (state.soundOn) Voice.speak(sentence); return; }
    btn.classList.add('is-done');
    var hint = $('lsHint');
    hint.textContent = 'Say it out loud! 🎉 ' + sentence;
    hint.classList.add('say-it');
    if (state.soundOn) Voice.speak(sentence);
    var ls = lsState;
    if (which === 1) {
      lsState.step = 2;
      lsTimers.push(setTimeout(function () {
        if (lsState !== ls) return;
        $('lsStep2').hidden = false;
        if (state.soundOn) Voice.speak(lsState.line2);
      }, 1100));
    } else {
      lsState.step = 3;
      lsTimers.push(setTimeout(function () {
        if (lsState !== ls) return;
        $('lsStep3').hidden = false;
        if (state.soundOn) Voice.speak(lsState.line3);
      }, 1100));
    }
  }
  function anyModalOpen() { return !!document.querySelector('.modal:not([hidden])'); }

  /* ============================================================
     GALLERY — IndexedDB with localStorage fallback
     ============================================================ */
  var Gallery = (function () {
    var DB = 'eggmong_art_studio', STORE = 'artworks', dbp = null, backend = 'idb';
    function openDB() {
      if (dbp) return dbp;
      dbp = new Promise(function (res, rej) {
        if (typeof indexedDB === 'undefined') { rej(new Error('no-idb')); return; }
        var r;
        try { r = indexedDB.open(DB, 1); } catch (e) { rej(e); return; }
        r.onupgradeneeded = function () {
          var db = r.result;
          if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
        };
        r.onsuccess = function () { res(r.result); };
        r.onerror = function () { rej(r.error || new Error('idb-open-failed')); };
        r.onblocked = function () { rej(new Error('idb-blocked')); };
      });
      dbp.catch(function () { dbp = null; });
      return dbp;
    }
    function fbList() {
      try { var a = JSON.parse(lsGet(KEYS.fallback, '[]')); return Array.isArray(a) ? a : []; } catch (e) { return []; }
    }
    function fbSave(arr) { return lsSet(KEYS.fallback, JSON.stringify(arr)); }
    function wrap(req) {
      return new Promise(function (res, rej) { req.onsuccess = function () { res(req.result); }; req.onerror = function () { rej(req.error); }; });
    }
    function put(rec) {
      return openDB().then(function (db) {
        return new Promise(function (res, rej) {
          var tx = db.transaction(STORE, 'readwrite');
          tx.objectStore(STORE).put(rec);
          tx.oncomplete = function () { backend = 'idb'; res(); };
          tx.onerror = function () { rej(tx.error); };
          tx.onabort = function () { rej(tx.error); };
        });
      }).catch(function () {
        backend = 'local';
        var a = fbList().filter(function (x) { return x.id !== rec.id; });
        a.unshift(rec);
        if (!fbSave(a)) throw new Error('localstorage-quota');
      });
    }
    function list() {
      return openDB().then(function (db) {
        return new Promise(function (res, rej) {
          var tx = db.transaction(STORE, 'readonly');
          var req = tx.objectStore(STORE).getAll();
          req.onsuccess = function () {
            backend = 'idb';
            var rows = req.result || [];
            rows.sort(function (a, b) { return (b.createdAt || '').localeCompare(a.createdAt || ''); });
            res(rows);
          };
          req.onerror = function () { rej(req.error); };
        });
      }).catch(function () {
        backend = 'local';
        var a = fbList();
        a.sort(function (x, y) { return (y.createdAt || '').localeCompare(x.createdAt || ''); });
        return a;
      });
    }
    function del(id) {
      return openDB().then(function (db) {
        return new Promise(function (res, rej) {
          var tx = db.transaction(STORE, 'readwrite');
          tx.objectStore(STORE).delete(id);
          tx.oncomplete = function () { res(); };
          tx.onerror = function () { rej(tx.error); };
        });
      }).catch(function () {
        backend = 'local';
        fbSave(fbList().filter(function (x) { return x.id !== id; }));
        var a = fbList();
        if (a.length === 0) { try { localStorage.removeItem(KEYS.fallback); } catch (e) {} }
      });
    }
    function get(id) {
      return openDB().then(function (db) {
        return new Promise(function (res, rej) {
          var tx = db.transaction(STORE, 'readonly');
          var req = tx.objectStore(STORE).get(id);
          req.onsuccess = function () { res(req.result || null); };
          req.onerror = function () { rej(req.error); };
        });
      }).catch(function () {
        var a = fbList();
        for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i];
        return null;
      });
    }
    return { put: put, list: list, del: del, get: get, backend: function () { return backend; } };
  })();

  var galleryCache = [];
  function refreshGallery() {
    return Gallery.list().then(function (rows) {
      galleryCache = rows;
      $('galleryBadge').textContent = String(rows.length);
      var gcEl = $('galleryCount'); if (gcEl) gcEl.textContent = String(rows.length);
      $('galleryCountText').textContent = String(rows.length);
      renderGalleryGrid(rows);
      var modeGallery = $('modeGalleryCount'); if (modeGallery) modeGallery.textContent = rows.length ? rows.length + ' saved' : 'Empty';
      return rows;
    }).catch(function () { return []; });
  }
  function modeLabel(mode) { return mode === 'coloring' ? 'Coloring' : mode === 'trace' ? 'Trace' : 'Free Draw'; }
  function fmtDate(iso) {
    try {
      var d = new Date(iso);
      var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return months[d.getMonth()] + ' ' + d.getDate() + ', ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    } catch (e) { return ''; }
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }

  function renderGalleryGrid(rows) {
    var grid = $('galleryGrid'), empty = $('galleryEmpty');
    grid.innerHTML = '';
    if (!rows.length) { empty.hidden = false; grid.hidden = true; return; }
    empty.hidden = true; grid.hidden = false;
    var frag = document.createDocumentFragment();
    rows.forEach(function (rec) {
      var card = document.createElement('article');
      card.className = 'art-card';
      card.dataset.id = rec.id;
      card.innerHTML =
        '<button class="art-thumb-btn" data-act="view" aria-label="View ' + esc(rec.title) + '">' +
          '<img src="' + rec.thumb + '" alt="' + esc(rec.title) + ' thumbnail" loading="lazy">' +
        '</button>' +
        '<div class="art-meta">' +
          '<div class="art-title">' + esc(rec.title) + '</div>' +
          '<div class="art-sub"><span class="art-badge art-badge-' + rec.mode + '">' + modeLabel(rec.mode) + '</span> ' + fmtDate(rec.createdAt) + '</div>' +
        '</div>' +
        '<div class="art-actions">' +
          '<button class="mini-btn" data-act="download" title="Download PNG">⬇️</button>' +
          '<button class="mini-btn" data-act="view" title="View">👀</button>' +
          '<button class="mini-btn danger" data-act="delete" title="Delete">🗑️</button>' +
        '</div>';
      frag.appendChild(card);
    });
    grid.appendChild(frag);
  }

  function makeThumb(canvas, size) {
    var c = document.createElement('canvas'); c.width = size; c.height = size;
    var cx = c.getContext('2d');
    cx.fillStyle = WHITE; cx.fillRect(0, 0, size, size);
    cx.drawImage(canvas, 0, 0, size, size);
    return c.toDataURL('image/jpeg', 0.82);
  }
  function sanitizeName(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'art'; }
  function downloadPng(rec) {
    var a = document.createElement('a');
    a.href = rec.png;
    var d = (rec.createdAt || new Date().toISOString()).slice(0, 10);
    a.download = 'eggmong-art-' + sanitizeName(rec.pageId || rec.mode) + '-' + d + '.png';
    document.body.appendChild(a); a.click();
    setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); }, 300);
  }

  function saveArtwork() {
    var ed = state.editor; if (!ed) return Promise.resolve(null);
    if (ed.savedRecordId && ed.savedRecord) return Promise.resolve(ed.savedRecord);
    renderEditor();
    var png = mainCanvas.toDataURL('image/png');
    var thumb = makeThumb(mainCanvas, 380);
    var baseTitle = ed.mode === 'freedraw' ? 'My Free Draw' : ed.page.title;
    var now = new Date();
    var iso = now.toISOString();
    var sameCount = galleryCache.filter(function (r) { return r.mode === ed.mode && r.pageId === (ed.page ? ed.page.id : 'freedraw'); }).length;
    var title = baseTitle + (sameCount ? ' #' + (sameCount + 1) : '');
    var rec = {
      id: 'art_' + now.getTime() + '_' + Math.floor(Math.random() * 1e5),
      title: title,
      mode: ed.mode,
      pageId: ed.page ? ed.page.id : 'freedraw',
      pageTitle: baseTitle,
      buddy: state.buddyId,
      png: png,
      thumb: thumb,
      state: clone(ed.state),
      createdAt: iso,
      updatedAt: iso,
      stars: 3
    };
    return Gallery.put(rec).then(function () {
      ed.savedRecordId = rec.id; ed.savedRecord = rec;
      addStars(3);
      return refreshGallery().then(function () { return rec; });
    }).catch(function (err) {
      showToast('Could not save — storage is full in this browser.');
      return null;
    });
  }

  function onSaveClick(evt) {
    var ed = state.editor; if (!ed) return;
    if (evt) initAudio();
    if (Voice.isSupported() && state.soundOn) Voice.speak('Saved!');
    saveArtwork().then(function (rec) {
      if (!rec) return;
      SFX.play('cheer');
      launchConfetti(70);
      sparkleBurstCenter();
      openReward({
        ribbon: 'SAVED!',
        title: "Saved! You're an artist!",
        msg: '"' + rec.title + '" is in My Gallery. ' + currentBuddy().name + ' says: ' + praiseFor(state.buddyId) + ' You earned +3 stars!',
        stars: '+3 ⭐',
        saved: true
      });
    });
  }

  /* ============================================================
     TRACE coverage
     ============================================================ */
  function densifyStroke(stroke, step) {
    var out = [], pts = stroke.points, s = step || 10;
    for (var i = 0; i < pts.length; i++) {
      out.push(pts[i]);
      if (i < pts.length - 1) {
        var a = pts[i], b = pts[i + 1], d = Math.hypot(b.x - a.x, b.y - a.y);
        var n = Math.floor(d / s);
        for (var k = 1; k < n; k++) out.push({ x: a.x + (b.x - a.x) * k / n, y: a.y + (b.y - a.y) * k / n });
      }
    }
    return out;
  }
  function computeTraceCoverage(ed) {
    var drawn = [];
    for (var i = 0; i < ed.state.strokes.length; i++) {
      var s = ed.state.strokes[i];
      if (s.tool === 'eraser') continue;
      drawn = drawn.concat(densifyStroke(s, 10));
    }
    var tol = 40, tol2 = tol * tol, covered = [], total = 0, hit = 0;
    for (var a = 0; a < ed.page.guides.length; a++) {
      var g = ed.page.guides[a], row = [];
      for (var b = 0; b < g.points.length; b++) {
        var p = g.points[b], ok = false;
        for (var d = 0; d < drawn.length; d++) {
          var dx = drawn[d].x - p.x, dy = drawn[d].y - p.y;
          if (dx * dx + dy * dy <= tol2) { ok = true; break; }
        }
        row.push(ok); total++; if (ok) hit++;
      }
      covered.push(row);
    }
    return { ratio: total ? hit / total : 0, covered: covered };
  }

  /* ============================================================
     UI — builders and updates
     ============================================================ */
  function buildBuddyGrid() {
    var grid = $('buddyGrid');
    grid.innerHTML = '';
    DATA.buddies.forEach(function (b) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'buddy' + (b.id === state.buddyId ? ' is-picked' : '');
      btn.dataset.buddy = b.id;
      btn.setAttribute('aria-pressed', b.id === state.buddyId ? 'true' : 'false');
      btn.setAttribute('aria-label', b.name + ', ' + b.role);
      btn.innerHTML = '<span class="buddy-pic"><img src="' + charImg(b.id) + '" alt="" loading="lazy"></span>' +
        '<span class="buddy-name">' + b.name + '</span><span class="buddy-role">' + b.role + '</span>' +
        '<span class="buddy-check" aria-hidden="true">✓</span>';
      btn.addEventListener('click', function () { selectBuddy(b.id, true); });
      grid.appendChild(btn);
    });
  }
  function selectBuddy(id, announce) {
    if (!buddyById(id)) return;
    state.buddyId = id;
    lsSet(KEYS.buddy, id);
    var cards = document.querySelectorAll('#buddyGrid .buddy');
    for (var i = 0; i < cards.length; i++) {
      var on = cards[i].dataset.buddy === id;
      cards[i].classList.toggle('is-picked', on);
      cards[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    var b = currentBuddy();
    $('homeBuddyImg').src = charImg(id); $('homeBuddyImg').alt = b.name;
    setBubble($('homeSay'), b.hi);
    bounceImg($('homeBuddyImg'));
    if (announce) {
      initAudio(); SFX.play('pop');
      if (Voice.isSupported() && state.soundOn) Voice.speak("Hi! I'm " + b.name + '!');
    }
  }

  function buildPalette() {
    var pal = $('palette');
    pal.innerHTML = '';
    DATA.colors.forEach(function (c) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch' + (c.id === state.lastColorId ? ' is-picked' : '') + (c.id === 'white' ? ' swatch-white' : '');
      btn.dataset.color = c.id;
      btn.style.setProperty('--c', c.hex);
      btn.setAttribute('aria-pressed', c.id === state.lastColorId ? 'true' : 'false');
      btn.setAttribute('aria-label', c.name + ' (' + c.ko + ')');
      btn.title = c.name + ' · ' + c.ko;
      btn.innerHTML = '<span class="swatch-dot" style="background:' + c.hex + '"></span><span class="swatch-name">' + c.name + '</span>';
      btn.addEventListener('click', function () { selectColor(c.id); });
      pal.appendChild(btn);
    });
  }
  function applyColorUI(id, bump) {
    var sw = document.querySelectorAll('#palette .swatch');
    for (var i = 0; i < sw.length; i++) {
      var on = sw[i].dataset.color === id;
      sw[i].classList.toggle('is-picked', on);
      sw[i].setAttribute('aria-pressed', on ? 'true' : 'false');
      if (on && bump) { sw[i].classList.remove('bump'); void sw[i].offsetWidth; sw[i].classList.add('bump'); }
    }
  }
  function selectColor(id) {
    var c = colorById(id);
    state.lastColorId = c.id;
    applyColorUI(c.id, true);
    var ed = state.editor;
    if (ed) {
      // picking a color leaves eraser mode and returns to painting
      if (ed.tool === 'eraser') {
        ed.tool = (ed.mode === 'coloring') ? 'bucket' : 'brush';
        updateToolUI();
      }
      buddySay(c.cheer);
      bounceImg($('editorBuddyImg'));
      updateColorHint(c);
    } else {
      setBubble($('homeSay'), c.cheer);
      bounceImg($('homeBuddyImg'));
    }
    initAudio();
    SFX.play('pop');
    var spoke = Voice.speak(c.say);
    if (!spoke && !Voice.isSupported()) updateVoiceNote(true);
  }
  function updateColorHint() { /* reserved for future per-color hint text */ }

  var TOOLS = [
    { id: 'bucket', label: 'Fill', emoji: '🪣', hint: 'Tap a picture part to fill it with color!' },
    { id: 'brush', label: 'Brush', emoji: '🖌️', hint: 'Draw with the brush!' },
    { id: 'crayon', label: 'Crayon', emoji: '🖍️', hint: 'Crayon time! It is nice and grainy!' },
    { id: 'eraser', label: 'Eraser', emoji: '🧽', hint: 'Rub it out with the eraser!' },
    { id: 'sticker', label: 'Sticker', emoji: '⭐', hint: 'Tap the picture to add a sticker!' }
  ];
  function buildTools() {
    var wrap = $('toolButtons');
    wrap.innerHTML = '';
    TOOLS.forEach(function (t) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tool-btn'; btn.dataset.tool = t.id;
      btn.setAttribute('aria-pressed', 'false');
      btn.innerHTML = '<span class="tool-emoji" aria-hidden="true">' + t.emoji + '</span><span class="tool-label">' + t.label + '</span>';
      btn.addEventListener('click', function () { selectTool(t.id); });
      wrap.appendChild(btn);
    });
  }
  function selectTool(id) {
    var ed = state.editor; if (!ed) return;
    if (id === 'bucket' && ed.mode === 'trace') return;
    ed.tool = id;
    updateToolUI();
    var t = TOOLS.filter(function (x) { return x.id === id; })[0];
    if (t) setBubble($('editorBubble'), t.hint);
    SFX.play('click');
  }
  function updateToolUI() {
    var ed = state.editor; if (!ed) return;
    var btns = document.querySelectorAll('#toolButtons .tool-btn');
    for (var i = 0; i < btns.length; i++) {
      var t = btns[i].dataset.tool;
      var on = t === ed.tool;
      btns[i].classList.toggle('is-picked', on);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
      btns[i].hidden = (t === 'bucket' && ed.mode === 'trace');
      if (t === 'bucket') btns[i].querySelector('.tool-label').textContent = ed.mode === 'freedraw' ? 'Fill BG' : 'Fill';
    }
    $('stickerTray').hidden = ed.tool !== 'sticker';
    $('sizeButtons').style.visibility = ed.tool === 'bucket' ? 'hidden' : 'visible';
    mainCanvas.style.cursor = ed.tool === 'bucket' ? 'cell' : 'crosshair';
  }
  function buildStickers() {
    var tray = $('stickerTray');
    tray.innerHTML = '';
    STICKERS.forEach(function (s) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'sticker-chip'; b.dataset.sticker = s.id;
      b.setAttribute('aria-label', 'Sticker: ' + s.label);
      b.innerHTML = '<canvas width="72" height="72" aria-hidden="true"></canvas><span>' + s.label + '</span>';
      var c = b.querySelector('canvas').getContext('2d');
      c.translate(36, 36);
      drawStickerShape(c, s.id, s.id === 'cloud' ? '#BFE6FF' : s.id === 'rainbow' ? '#FF6FB5' : (s.id === 'star' ? '#FFC93C' : '#FF6FB5'), 54);
      b.addEventListener('click', function () {
        if (!state.editor) return;
        state.editor.stickerKind = s.id;
        updateStickerUI();
        SFX.play('click');
      });
      tray.appendChild(b);
    });
    updateStickerUI();
  }
  function updateStickerUI() {
    var ed = state.editor; if (!ed) return;
    var chips = document.querySelectorAll('#stickerTray .sticker-chip');
    for (var i = 0; i < chips.length; i++) chips[i].classList.toggle('is-picked', chips[i].dataset.sticker === ed.stickerKind);
  }
  function buildSizes() {
    var btns = document.querySelectorAll('#sizeButtons button');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function () {
        if (!state.editor) return;
        state.editor.sizeKey = this.dataset.size;
        updateSizeUI();
        SFX.play('click');
      });
    }
  }
  function updateSizeUI() {
    var ed = state.editor; if (!ed) return;
    var btns = document.querySelectorAll('#sizeButtons button');
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].dataset.size === ed.sizeKey;
      btns[i].classList.toggle('is-picked', on);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  /* ============================================================
     page pickers + thumbnails
     ============================================================ */
  var thumbCache = {};
  function pageThumb(page, mode) {
    if (mode === 'coloring' && page.type === 'raster') return page.image;
    var key = mode + ':' + page.id;
    if (thumbCache[key]) return thumbCache[key];
    var c = document.createElement('canvas'); c.width = W; c.height = W;
    var cx = c.getContext('2d');
    if (mode === 'coloring') renderColoringBase(cx, page, null);
    else renderTracePreview(cx, page);
    var url = makeThumb(c, 420);
    thumbCache[key] = url;
    return url;
  }
  function coloringGroupCounts() {
    var counts = { all: DATA.coloring.length };
    DATA.coloring.forEach(function (p) { if (p.group) counts[p.group] = (counts[p.group] || 0) + 1; });
    return counts;
  }

  /* Coloring Book filter chips: counts come from DATA.coloring, so a new
     page only needs its `group` id in pages.js. */
  function applyColoringFilter(groupId) {
    state.coloringFilter = groupId || 'all';
    var cards = document.querySelectorAll('#coloringGrid .page-card');
    for (var i = 0; i < cards.length; i++) {
      cards[i].hidden = !(state.coloringFilter === 'all' || cards[i].dataset.group === state.coloringFilter);
    }
    var chips = document.querySelectorAll('#coloringFilters .filter-chip');
    for (var j = 0; j < chips.length; j++) {
      var on = chips[j].dataset.filter === state.coloringFilter;
      chips[j].classList.toggle('is-on', on);
      chips[j].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function buildColoringFilters() {
    var wrap = $('coloringFilters');
    if (!wrap) return;
    var groups = DATA.coloringGroups || [{ id: 'all', label: 'All' }];
    var counts = coloringGroupCounts();
    wrap.innerHTML = '';
    groups.forEach(function (g) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'filter-chip'; b.dataset.filter = g.id;
      b.innerHTML = esc(g.label) + ' <span class="filter-count">(' + (counts[g.id] || 0) + ')</span>';
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () {
        if (state.coloringFilter === g.id) return;
        SFX.play('click');
        applyColoringFilter(g.id);
      });
      wrap.appendChild(b);
    });
    applyColoringFilter(state.coloringFilter);
  }

  /* Home card + Coloring subtitle counts are computed from the page data. */
  function updateColoringCopy() {
    var total = DATA.coloring.length;
    var friends = DATA.coloring.filter(function (p) { return p.group === 'character'; }).length;
    var kids = total - friends;
    var ko = document.querySelector('#modeColoring .mode-ko');
    if (ko) ko.textContent = '색칠 놀이 · ' + total + ' pages';
    var subKo = document.querySelector('#screen-coloring .screen-sub .sub-ko');
    if (subKo) subKo.textContent = total + ' fun pages — all ' + friends + ' EGGMONG friends + ' + kids + ' kid favorites!';
    var tTotal = DATA.trace.length;
    var tKo = document.querySelector('#modeTrace .mode-ko');
    if (tKo) tKo.textContent = '따라 그리기 · ' + tTotal + ' pages';
    var tSubKo = document.querySelector('#screen-trace .screen-sub .sub-ko');
    if (tSubKo) tSubKo.textContent = tTotal + ' fun pages to trace!';
    ['tabCountColoring', 'tabCountColoring2'].forEach(function (id) { var el = $(id); if (el) el.textContent = '(' + total + ')'; });
    ['tabCountTrace', 'tabCountTrace2'].forEach(function (id) { var el = $(id); if (el) el.textContent = '(' + tTotal + ')'; });
  }

  /* Trace It filter chips (v5): counts from DATA.trace[].group */
  function traceGroupCounts() {
    var counts = { all: DATA.trace.length };
    DATA.trace.forEach(function (p) { if (p.group) counts[p.group] = (counts[p.group] || 0) + 1; });
    return counts;
  }
  function applyTraceFilter(groupId) {
    state.traceFilter = groupId || 'all';
    var cards = document.querySelectorAll('#traceGrid .page-card');
    for (var i = 0; i < cards.length; i++) {
      cards[i].hidden = !(state.traceFilter === 'all' || cards[i].dataset.group === state.traceFilter);
    }
    var chips = document.querySelectorAll('#traceFilters .filter-chip');
    for (var j = 0; j < chips.length; j++) {
      var on = chips[j].dataset.filter === state.traceFilter;
      chips[j].classList.toggle('is-on', on);
      chips[j].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }
  function buildTraceFilters() {
    var wrap = $('traceFilters');
    if (!wrap) return;
    var groups = DATA.traceGroups || [{ id: 'all', label: 'All' }];
    var counts = traceGroupCounts();
    wrap.innerHTML = '';
    groups.forEach(function (g) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'filter-chip'; b.dataset.filter = g.id;
      b.innerHTML = esc(g.label) + ' <span class="filter-count">(' + (counts[g.id] || 0) + ')</span>';
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () {
        if (state.traceFilter === g.id) return;
        SFX.play('click');
        applyTraceFilter(g.id);
      });
      wrap.appendChild(b);
    });
    applyTraceFilter(state.traceFilter);
  }

  function buildPickers() {
    var cg = $('coloringGrid');
    cg.innerHTML = '';
    DATA.coloring.forEach(function (p) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'page-card'; b.dataset.page = p.id; b.dataset.group = p.group || '';
      b.dataset.age = p.age || '';
      b.innerHTML = '<span class="page-thumb"><img src="' + pageThumb(p, 'coloring') + '" alt="' + esc(p.title) + ' line art preview"></span>' +
        '<span class="page-age">' + esc(p.age || 'KIDS 4–5') + '</span>' +
        '<span class="page-badge">' + p.badge + '</span>' +
        '<span class="page-title">' + p.title + '</span>' +
        '<span class="page-sub">' + p.subtitle + '</span>' +
        '<span class="page-go">Color it! →</span>';
      b.addEventListener('click', function () { SFX.play('click'); openEditor('coloring', p.id); });
      cg.appendChild(b);
    });
    buildColoringFilters();
    updateColoringCopy();
    var tg = $('traceGrid');
    tg.innerHTML = '';
    DATA.trace.forEach(function (p) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'page-card trace-card'; b.dataset.page = p.id; b.dataset.group = p.group || ''; b.dataset.age = p.age || '';
      b.innerHTML = '<span class="page-thumb"><img src="' + pageThumb(p, 'trace') + '" alt="' + esc(p.title) + ' trace preview"></span>' +
        '<span class="page-age">' + esc(p.age || 'KIDS 4–5') + '</span>' +
        '<span class="page-badge badge-trace">' + p.badge + '</span>' +
        '<span class="page-title">' + p.title + '</span>' +
        '<span class="page-sub">' + p.subtitle + '</span>' +
        '<span class="page-go">Trace it! →</span>';
      b.addEventListener('click', function () { SFX.play('click'); openEditor('trace', p.id); });
      tg.appendChild(b);
    });
    buildTraceFilters();
  }

  /* ============================================================
     SCREENS + EDITOR LIFECYCLE
     ============================================================ */
  function showScreen(name) {
    ['home', 'coloring', 'trace', 'editor', 'gallery'].forEach(function (s) {
      var el = $('screen-' + s); if (el) el.hidden = (s !== name);
    });
    state.screen = name;
    var tabs = document.querySelectorAll('.picker-tab');
    for (var ti = 0; ti < tabs.length; ti++) {
      var active = tabs[ti].dataset.tab === name;
      tabs[ti].classList.toggle('is-on', active);
      tabs[ti].setAttribute('aria-selected', active ? 'true' : 'false');
    }
    window.scrollTo(0, 0);
    if (name === 'gallery') refreshGallery();
    if (name === 'home') {
      $('homeBuddyImg').src = charImg(state.buddyId);
      $('homeBuddyImg').alt = currentBuddy().name;
      $('homeSay').textContent = currentBuddy().hi;
    }
  }

  function openEditor(mode, pageId, savedState, savedRec) {
    var page = null;
    if (mode !== 'freedraw') {
      var arr = mode === 'coloring' ? DATA.coloring : DATA.trace;
      for (var i = 0; i < arr.length; i++) if (arr[i].id === pageId) page = arr[i];
      if (!page) { showToast('That page was not found.'); return; }
    }
    if (page && page.type === 'raster') {
      var pre = buildRaster(page);
      if (!pre.labels) {
        pre.ready.then(function () { openEditor(mode, pageId, savedState, savedRec); })
          .catch(function () { showToast('Could not load this picture. Please try again.'); });
        return;
      }
    }
    var prevColor = state.lastColorId;
    var startState = savedState ? clone(savedState) : initialEditorState(mode, page);
    if (page && page.type === 'raster' && (!startState || !Array.isArray(startState.fills))) startState = initialEditorState(mode, page);
    var ed = {
      mode: mode, page: page,
      pageTitle: mode === 'freedraw' ? 'Free Draw' : page.title,
      state: startState,
      history: [], hIndex: -1,
      tool: mode === 'coloring' ? 'bucket' : 'brush',
      colorId: prevColor, sizeKey: 'M', stickerKind: 'star',
      drawing: null, milestones: [], complete: false, traceInfo: null,
      savedRecordId: savedRec ? savedRec.id : null, savedRecord: savedRec || null,
      rewardGiven: !!savedRec,
      bgOn: false
    };
    state.editor = ed;
    // Magic Background: already complete art (reopened from gallery) shows its theme right away
    if (mode === 'coloring' && page && page.type === 'raster') {
      var total0 = coloringTotal(ed), done0 = coloredCount(ed);
      ed.bgOn = total0 > 0 && done0 >= total0;
    }

    // chrome
    var pill = $('editorModePill');
    pill.textContent = mode === 'coloring' ? 'COLORING' : mode === 'trace' ? 'TRACE IT' : 'FREE DRAW';
    pill.className = 'mode-pill mode-pill-' + mode;
    $('editorTitle').textContent = ed.pageTitle;
    $('editorBuddyImg').src = charImg(state.buddyId);
    $('editorBuddyImg').alt = currentBuddy().name;
    $('editorBubble').textContent = editorIdleHint();
    $('changePageBtn').hidden = (mode === 'freedraw');
    $('changePageBtn').textContent = mode === 'coloring' ? '🖼️ Pages' : '✏️ Traces';
    // reset history baseline
    ed.history = [snapshotEditor(ed)];
    ed.hIndex = 0;
    // trace coverage
    if (mode === 'trace') {
      ed.traceInfo = computeTraceCoverage(ed);
      if (ed.traceInfo.ratio >= 0.8) ed.complete = true;
    }
    // tool + palette state (quiet: no voice/bubble on entry)
    ed.colorId = state.lastColorId;
    applyColorUI(state.lastColorId, false);
    updateToolUI(); updateSizeUI(); updateStickerUI(); updateUndoUI();
    updateProgressUI();
    updateBgUI();
    renderEditor();
    showScreen('editor');
  }

  /* ---------- ✨ Magic Background toggle ---------- */
  function updateBgUI() {
    var ed = state.editor; if (!ed) return;
    var btn = $('bgToggleBtn'), wrap = $('stageWrap');
    if (!btn || !wrap) return;
    var isRaster = (ed.mode === 'coloring' && ed.page && ed.page.type === 'raster');
    btn.hidden = !isRaster;
    var on = isRaster && !!ed.bgOn;
    btn.classList.toggle('is-on', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.textContent = on ? '✨ Background On' : '✨ Background Off';
    if (on) { wrap.classList.add('has-theme'); wrap.dataset.theme = ed.page.theme || 'default'; }
    else { wrap.classList.remove('has-theme'); wrap.dataset.theme = ''; }
  }
  function toggleBg() {
    var ed = state.editor; if (!ed) return;
    if (!(ed.mode === 'coloring' && ed.page && ed.page.type === 'raster')) return;
    ed.bgOn = !ed.bgOn;
    SFX.play(ed.bgOn ? 'star' : 'click');
    if (ed.bgOn) { sparkleBurstCenter(); buddySay('Magic background on!'); }
    updateBgUI();
    renderEditor();
  }

  /* ============================================================
     GALLERY VIEWER + CONFIRM
     ============================================================ */
  var viewerRec = null;
  function openViewer(rec) {
    viewerRec = rec;
    $('viewerImg').src = rec.png;
    $('viewerImg').alt = rec.title;
    $('viewerTitle').textContent = rec.title;
    $('viewerMeta').textContent = modeLabel(rec.mode) + ' · ' + fmtDate(rec.createdAt) + ' · ' + (rec.buddy ? (buddyById(rec.buddy) ? buddyById(rec.buddy).name : rec.buddy) : '');
    $('viewerEditBtn').hidden = !(rec.mode !== 'trace' || true); // allow all
    $('viewerModal').hidden = false;
    document.body.classList.add('modal-open');
  }
  function openConfirmDelete(rec) {
    state.pendingDeleteId = rec.id;
    $('confirmText').textContent = '"' + rec.title + '" 지우기? This removes it from this browser only.';
    $('confirmModal').hidden = false;
    document.body.classList.add('modal-open');
  }

  /* ============================================================
     TOPBAR: sound, stars, parents
     ============================================================ */
  function updateSoundUI() {
    var b = $('soundBtn');
    b.innerHTML = '<span class="chip-ico">' + (state.soundOn ? '🔊' : '🔇') + '</span><span class="chip-long"> ' + (state.soundOn ? 'Sound On' : 'Sound Off') + '</span>';
    b.setAttribute('aria-label', state.soundOn ? 'Sound On' : 'Sound Off');
    b.title = state.soundOn ? 'Sound On' : 'Sound Off';
    b.setAttribute('aria-pressed', state.soundOn ? 'true' : 'false');
    b.classList.toggle('is-off', !state.soundOn);
    updateVoiceNote(false);
  }
  function updateVoiceNote(fromColorClick) {
    var note = $('voiceNote');
    if (!Voice.isSupported()) {
      note.hidden = false; note.textContent = '🔇 ' + VOICE_UNSUPPORTED_MSG;
    } else if (!state.soundOn) {
      note.hidden = false; note.textContent = '🔇 Sound is off — turn Sound On to hear color names.';
    } else {
      note.hidden = true; note.textContent = '';
    }
    if (fromColorClick) note.hidden = false;
  }
  function updateStarsUI() {
    var s = $('starCount'); if (s) s.textContent = String(state.stars);
  }
  function toggleSound() {
    state.soundOn = !state.soundOn;
    lsSet(KEYS.sound, state.soundOn ? 'on' : 'off');
    if (!state.soundOn) { Voice.cancel(); }
    updateSoundUI();
    if (state.soundOn) { initAudio(); SFX.play('star'); Voice.speak('Sound on!'); }
  }
  function openParents() {
    $('parentsModal').hidden = false;
    document.body.classList.add('modal-open');
  }

  /* ============================================================
     EVENTS + INIT
     ============================================================ */
  mainCanvas.addEventListener('pointerdown', onPointerDown);
  mainCanvas.addEventListener('pointermove', onPointerMove);
  mainCanvas.addEventListener('pointerup', onPointerUp);
  mainCanvas.addEventListener('pointercancel', onPointerUp);
  // block touch scrolling while drawing on the canvas (extra safety beside touch-action:none)
  mainCanvas.addEventListener('touchstart', function (e) { if (state.screen === 'editor') e.preventDefault(); }, { passive: false });

  function bind() {
    // navigation
    var goHomeBtns = document.querySelectorAll('[data-go="home"]');
    for (var i = 0; i < goHomeBtns.length; i++) goHomeBtns[i].addEventListener('click', function () { SFX.play('click'); showScreen('home'); });
    $('modeColoring').addEventListener('click', function () { initAudio(); SFX.play('pop'); applyColoringFilter('all'); showScreen('coloring'); });
    $('modeFree').addEventListener('click', function () { initAudio(); SFX.play('pop'); openEditor('freedraw', null); });
    $('modeTrace').addEventListener('click', function () { initAudio(); SFX.play('pop'); showScreen('trace'); });
    $('modeGallery').addEventListener('click', function () { SFX.play('click'); showScreen('gallery'); });
    $('galleryTopBtn').addEventListener('click', function () { SFX.play('click'); showScreen('gallery'); });
    $('parentsBtn').addEventListener('click', openParents);
    $('homeParentsBtn').addEventListener('click', openParents);
    $('soundBtn').addEventListener('click', toggleSound);
    var tabBtns = document.querySelectorAll('.picker-tab');
    for (var tb = 0; tb < tabBtns.length; tb++) {
      tabBtns[tb].addEventListener('click', function () {
        var target = this.dataset.tab;
        if (target === state.screen) return;
        initAudio(); SFX.play('click');
        showScreen(target);
      });
    }

    // editor
    $('changePageBtn').addEventListener('click', function () {
      var ed = state.editor; if (!ed) return;
      SFX.play('click'); showScreen(ed.mode === 'trace' ? 'trace' : 'coloring');
    });
    $('editorBackBtn').addEventListener('click', function () {
      var ed = state.editor; if (!ed) return;
      SFX.play('click');
      if (ed.mode === 'freedraw') showScreen('home');
      else showScreen(ed.mode === 'trace' ? 'trace' : 'coloring');
    });
    $('undoBtn').addEventListener('click', undo);
    $('redoBtn').addEventListener('click', redo);
    $('clearBtn').addEventListener('click', function () {
      var ed = state.editor; if (!ed) return;
      ed.state = initialEditorState(ed.mode, ed.page);
      ed.milestones = []; ed.complete = false; ed.rewardGiven = false;
      if (ed.mode === 'trace') { ed.traceInfo = computeTraceCoverage(ed); updateProgressUI(); }
      commitHistory(ed);
      SFX.play('undo');
      buddySay('Fresh canvas! Let\'s draw again!');
      renderEditor(); updateProgressUI();
      showToast('Canvas cleared — press Undo to bring it back!');
    });
    $('saveBtn').addEventListener('click', onSaveClick);
    $('bgToggleBtn').addEventListener('click', toggleBg);
    $('lsBtn1').addEventListener('click', function () { onListenSay(1); });
    $('lsBtn2').addEventListener('click', function () { onListenSay(2); });

    // reward modal
    $('rewardSaveBtn').addEventListener('click', function () {
      var ed = state.editor;
      onSaveClick();
      try { $('rewardSaveBtn').blur(); } catch (e) {}
      void ed;
    });
    $('rewardKeepBtn').addEventListener('click', function () { closeModal('rewardModal'); SFX.play('click'); });
    $('rewardGalleryBtn').addEventListener('click', function () { closeModal('rewardModal'); SFX.play('click'); showScreen('gallery'); });
    $('rewardHomeBtn').addEventListener('click', function () { closeModal('rewardModal'); SFX.play('click'); showScreen('home'); });

    // modal close buttons + backdrop click
    var closers = document.querySelectorAll('[data-close]');
    for (var c = 0; c < closers.length; c++) closers[c].addEventListener('click', function () { closeModal(this.dataset.close); });
    var modals = document.querySelectorAll('.modal');
    for (var m = 0; m < modals.length; m++) {
      modals[m].addEventListener('click', function (e) { if (e.target === this && this.id !== 'confirmModal') closeModal(this.id); });
    }

    // gallery grid delegated events
    $('galleryGrid').addEventListener('click', function (e) {
      var actEl = e.target.closest('[data-act]'); if (!actEl) return;
      var card = actEl.closest('.art-card'); if (!card) return;
      var id = card.dataset.id;
      var rec = null;
      for (var k = 0; k < galleryCache.length; k++) if (galleryCache[k].id === id) rec = galleryCache[k];
      if (!rec) return;
      var act = actEl.dataset.act;
      if (act === 'view') { SFX.play('click'); openViewer(rec); }
      else if (act === 'download') { SFX.play('pop'); downloadPng(rec); showToast('PNG download started!'); }
      else if (act === 'delete') { SFX.play('click'); openConfirmDelete(rec); }
    });

    // viewer buttons
    $('viewerDownloadBtn').addEventListener('click', function () { if (viewerRec) { downloadPng(viewerRec); SFX.play('pop'); showToast('PNG download started!'); } });
    $('viewerDeleteBtn').addEventListener('click', function () { if (viewerRec) { closeModal('viewerModal'); openConfirmDelete(viewerRec); } });
    $('viewerEditBtn').addEventListener('click', function () {
      if (!viewerRec) return;
      var rec = viewerRec; closeModal('viewerModal');
      openEditor(rec.mode, rec.pageId, rec.state, rec);
    });
    // confirm modal
    $('confirmCancelBtn').addEventListener('click', function () { state.pendingDeleteId = null; closeModal('confirmModal'); });
    $('confirmDeleteBtn').addEventListener('click', function () {
      var id = state.pendingDeleteId; if (!id) { closeModal('confirmModal'); return; }
      $('confirmDeleteBtn').disabled = true;
      Gallery.del(id).then(function () {
        state.pendingDeleteId = null; viewerRec = null;
        $('confirmDeleteBtn').disabled = false;
        closeModal('confirmModal'); closeModal('viewerModal');
        if (state.editor && state.editor.savedRecordId === id) { state.editor.savedRecordId = null; state.editor.savedRecord = null; }
        SFX.play('undo'); showToast('Artwork deleted.');
        return refreshGallery();
      }).catch(function () { $('confirmDeleteBtn').disabled = false; closeModal('confirmModal'); showToast('Could not delete. Try again.'); });
    });

    // keyboard shortcuts
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        var open = document.querySelectorAll('.modal:not([hidden])');
        if (open.length) { closeModal(open[open.length - 1].id); return; }
      }
      if (state.screen !== 'editor' || anyModalOpen()) return;
      var tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
    });
  }

  function init() {
    loadSettings();
    Voice.init();
    buildBuddyGrid();
    buildPalette();
    buildTools();
    buildStickers();
    buildSizes();
    buildPickers();
    bind();
    selectBuddy(state.buddyId, false);
    updateSoundUI();
    updateStarsUI();
    refreshGallery();
    showScreen('home');
  }

  /* QA/console hook (read-only helpers for automated checks) */
  window.EggmongArt = {
    version: DATA.version,
    getScreen: function () { return state.screen; },
    getEditor: function () { return state.editor; },
    getState: function () { return state; },
    Gallery: Gallery,
    saveArtwork: saveArtwork,
    refreshGallery: refreshGallery,
    getColoringFilter: function () { return state.coloringFilter; },
    getListenSay: function () {
      if (!lsState) return null;
      return { step: lsState.step, line1: lsState.line1, say1: lsState.say1, line2: lsState.line2, say2: lsState.say2, line3: lsState.line3 };
    },
    dominantColorName: function () { return dominantColorName(state.editor); },
    setColoringFilter: function (groupId) { applyColoringFilter(groupId); },
    getRasterInfo: function (pageId) {
      var e = RasterCache[pageId];
      if (!e || !e.labels) return null;
      return { total: e.total, regions: e.regions, ready: true };
    },
    getRasterLabels: function (pageId) {
      var e = RasterCache[pageId];
      if (!e || !e.labels) return null;
      // interior tap point (800-space) for each countable region, for automated fill tests
      var sums = {}, cnts = {}, best = {};
      for (var i = 0; i < RASTER_PX; i++) {
        var l = e.labels[i];
        if (!l || !e.countable[l]) continue;
        var x = i % RASTER, y = (i - x) / RASTER;
        if (!sums[l]) { sums[l] = [0, 0]; cnts[l] = 0; }
        sums[l][0] += x; sums[l][1] += y; cnts[l]++;
      }
      var out = [];
      for (var k in sums) {
        var cx = sums[k][0] / cnts[k], cy = sums[k][1] / cnts[k];
        out.push({ label: +k, x: cx, y: cy, area: cnts[k] });
      }
      // snap each centroid to the nearest interior pixel (3×3 neighborhood inside the same region)
      var want = {};
      for (var m = 0; m < out.length; m++) want[out[m].label] = [out[m].x, out[m].y, Infinity, out[m].x, out[m].y];
      for (var i2 = 0; i2 < RASTER_PX; i2++) {
        var l2 = e.labels[i2];
        if (!l2 || !e.countable[l2]) continue;
        var w = want[l2]; if (!w) continue;
        var x2 = i2 % RASTER, y2 = (i2 - x2) / RASTER;
        if (x2 < 1 || y2 < 1 || x2 >= RASTER - 1 || y2 >= RASTER - 1) continue;
        var inner = e.labels[i2 - 1] === l2 && e.labels[i2 + 1] === l2 && e.labels[i2 - RASTER] === l2 && e.labels[i2 + RASTER] === l2 &&
          e.labels[i2 - RASTER - 1] === l2 && e.labels[i2 - RASTER + 1] === l2 && e.labels[i2 + RASTER - 1] === l2 && e.labels[i2 + RASTER + 1] === l2;
        if (!inner) continue;
        var d = (x2 - w[0]) * (x2 - w[0]) + (y2 - w[1]) * (y2 - w[1]);
        if (d < w[2]) { w[2] = d; w[3] = x2; w[4] = y2; }
      }
      for (var n = 0; n < out.length; n++) { out[n].x = want[out[n].label][3]; out[n].y = want[out[n].label][4]; }
      return out;
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
