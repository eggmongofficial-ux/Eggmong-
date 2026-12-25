/* EGGMONG Smart Learning Time v2 — independent local prototype engine
 * Design System 1.0 · rule-based planner · no network · no generative AI
 * Single localStorage key: eggmong_slt_v2
 */
(function () {
  'use strict';

  var CAT = window.SLT2_CATALOG;
  var KEY = 'eggmong_slt_v2';
  var STRETCH = [
    'Reach up high like a tall tree.',
    'Roll your shoulders slowly, one at a time.',
    'Give your hands a gentle shake.',
    'Look far away and blink softly.',
    'Take a sip of water if you are thirsty.'
  ];

  var view = document.getElementById('view');
  var barSlot = document.getElementById('session-bar-slot');
  var overlaySlot = document.getElementById('overlay-slot');
  var toastSlot = document.getElementById('toast-slot');

  if (!CAT) {
    view.innerHTML = '<div class="card"><h1>Smart Learning Time v2</h1><p>The local catalog could not be loaded. Open this folder together with data/catalog.js.</p></div>';
    return;
  }

  var byId = {};
  CAT.activities.forEach(function (a) { byId[a.id] = a; });
  CAT.locked.forEach(function (a) { byId[a.id] = a; });
  var domainMap = {};
  var domainCount = {};
  CAT.domains.forEach(function (d) { domainMap[d.id] = d; domainCount[d.id] = 0; });
  CAT.activities.forEach(function (a) { domainCount[a.domain] = (domainCount[a.domain] || 0) + 1; });
  var bandMap = {};
  CAT.bands.forEach(function (b) { bandMap[b.id] = b; });
  var charMap = {};
  CAT.characters.forEach(function (c) { charMap[c.id] = c; });

  var mode = 'setup';
  var summaryView = null;
  var ui = {
    setup: { band: null, duration: null, pathwayId: null, characterId: 'eggmong' },
    planNonce: 0,
    breakPromptIdx: 0,
    toast: null,
    toastTimer: null
  };

  // ------------------------------------------------------------------ storage
  function defaultStore() {
    return {
      v: 2,
      settings: { sound: true, readAloud: false, autoNext: true },
      session: null,
      lastSummary: null,
      history: []
    };
  }

  function loadStore() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (!raw) return defaultStore();
      var st = JSON.parse(raw);
      if (!st || st.v !== 2) return defaultStore();
      var d = defaultStore();
      st.settings = Object.assign(d.settings, st.settings || {});
      st.history = Array.isArray(st.history) ? st.history : [];
      if (st.session && (!Array.isArray(st.session.plan) || !st.session.plan.length || st.session.band === undefined)) {
        st.session = null;
      }
      return st;
    } catch (e) {
      return defaultStore();
    }
  }

  var store = loadStore();
  if (store.session) {
    // Resume-safe: time spent away from the open prototype is not counted.
    var nowResume = Date.now();
    if (store.session.onBreak) store.session.breakTickAt = nowResume;
    else store.session.tickAt = nowResume;
  }

  function save() {
    try { window.localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* storage may be blocked in some file:// setups */ }
  }

  // ------------------------------------------------------------------ helpers
  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function fmtClock(ms) {
    var t = Math.max(0, Math.floor(ms / 1000));
    var m = Math.floor(t / 60);
    return pad2(m) + ':' + pad2(t % 60);
  }
  function fmtMin(sec) { return sec < 45 ? 'under 1 min' : (Math.round(sec / 6) / 10).toFixed(1).replace(/\.0$/, '') + ' min'; }
  function hashStr(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rng) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }
  function activityById(id) { return byId[id] || null; }
  function pathwayById(id) {
    for (var i = 0; i < CAT.pathways.length; i++) if (CAT.pathways[i].id === id) return CAT.pathways[i];
    return CAT.pathways[0];
  }

  // ------------------------------------------------------------------ sound + speech (local only)
  var actx = null;
  var speakCount = 0;
  var soundCount = 0;

  function beep(kind) {
    if (!store.settings.sound) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!actx) actx = new AC();
      if (actx.state === 'suspended' && actx.resume) { try { actx.resume(); } catch (e2) {} }
      var o = actx.createOscillator();
      var g = actx.createGain();
      o.type = 'sine';
      o.frequency.value = kind === 'done' ? 880 : (kind === 'finish' ? 660 : 520);
      g.gain.value = 0.04;
      o.connect(g); g.connect(actx.destination);
      var dur = kind === 'tap' ? 0.07 : 0.16;
      o.start();
      o.stop(actx.currentTime + dur);
      soundCount++;
    } catch (e) { /* safe fallback: silent */ }
  }

  function speechSupported() {
    return typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance !== 'undefined';
  }

  function speak(text) {
    if (!store.settings.readAloud) return;
    if (!speechSupported()) return;
    try {
      var u = new window.SpeechSynthesisUtterance(String(text));
      u.lang = 'en-US';
      u.rate = 0.95;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
      speakCount++;
    } catch (e) { /* safe fallback: silent */ }
  }

  // ------------------------------------------------------------------ planner
  function weightsFor(pathway, band) {
    var w = {};
    Object.keys(pathway.weights).forEach(function (d) {
      var tilt = (band && band.weightTilt && band.weightTilt[d]) || 0;
      w[d] = Math.max(2, pathway.weights[d] + tilt);
    });
    return w;
  }

  function buildPlan(bandId, duration, pathwayId, nonce) {
    var pathway = pathwayById(pathwayId);
    var band = bandMap[bandId] || CAT.bands[1];
    var weights = weightsFor(pathway, band);
    var domains = Object.keys(weights);
    var rng = mulberry32(hashStr([bandId, duration, pathway.id, nonce || 0].join('|')));
    var pools = {};
    domains.forEach(function (d) {
      pools[d] = shuffle(CAT.activities.filter(function (a) {
        return a.domain === d && a.status !== 'LOCKED_EXCLUDED';
      }), rng);
    });
    var used = {};
    var plan = [];
    var usedMin = {};
    domains.forEach(function (d) { usedMin[d] = 0; });
    var totalMin = 0;
    var weightSum = domains.reduce(function (s, d) { return s + weights[d]; }, 0) || 1;
    var guard = 0;
    while (totalMin < duration && guard++ < 100) {
      var remaining = duration - totalMin;
      var best = null;
      for (var i = 0; i < domains.length; i++) {
        var d = domains[i];
        var avail = pools[d].filter(function (a) { return !used[a.id]; });
        if (!avail.length) continue;
        var item = null;
        if (remaining >= 12) {
          item = avail.find(function (a) { return a.estMin <= remaining; });
        } else {
          item = avail.find(function (a) { return a.estMin <= Math.max(remaining, 4); });
          if (!item && remaining >= 3) item = avail.find(function (a) { return a.estMin <= remaining + 4; });
        }
        if (!item) continue;
        var score = (weights[d] * (totalMin + 4)) / weightSum - usedMin[d] + rng() * 0.05;
        if (!best || score > best.score) best = { d: d, item: item, score: score };
      }
      if (!best) break;
      used[best.item.id] = true;
      plan.push(best.item.id);
      totalMin += best.item.estMin;
      usedMin[best.d] += best.item.estMin;
    }
    return plan;
  }

  function planInfo(planIds) {
    var acts = planIds.map(activityById).filter(Boolean);
    var totalMin = acts.reduce(function (s, a) { return s + a.estMin; }, 0);
    var domains = [];
    acts.forEach(function (a) { if (domains.indexOf(a.domain) === -1) domains.push(a.domain); });
    return { activities: acts, count: acts.length, totalMin: totalMin, domains: domains };
  }

  // ------------------------------------------------------------------ guide lines
  function guideLine(ch, act, bandId) {
    var skill = String(act.skill || act.domain).toLowerCase();
    var base = {
      BABY: 'Let us play ' + act.title + '! Tap gently and take your time.',
      KIDS: 'Time for ' + act.title + '! Let us practise ' + skill + ' together.',
      JUNIOR: 'Next up: ' + act.title + '. A ' + skill + ' challenge - try your own way first.',
      EXPLORER: 'Let us explore ' + act.title + '. Think it through, then test your idea.'
    }[bandId] || 'Let us try ' + act.title + '!';
    var fav = (ch.favorite === act.domain) ? ' This one is my favourite kind!' : '';
    var safe = act.safeMode ? ' No timer here - create until you are happy.' : '';
    return base + fav + safe;
  }

  function guideSpoken(act) {
    var ch = charMap[(store.session && store.session.characterId) || 'eggmong'];
    var bandId = store.session ? store.session.band : 'KIDS';
    return act.title + '. ' + guideLine(ch, act, bandId);
  }

  // ------------------------------------------------------------------ session logic
  function accrue(s) {
    var now = Date.now();
    if (s.onBreak) {
      if (s.breakTickAt) { s.breakMs += now - s.breakTickAt; s.breakTickAt = now; }
    } else if (s.tickAt) {
      s.elapsedMs += now - s.tickAt; s.tickAt = now;
    }
  }

  function currentActivity() {
    var s = store.session;
    if (!s) return null;
    return activityById(s.plan[s.index]) || null;
  }

  function startSession() {
    var d = ui.setup;
    if (!d.band || !d.duration || !d.pathwayId || !d.characterId) return;
    var plan = buildPlan(d.band, d.duration, d.pathwayId, ui.planNonce || 0);
    if (!plan.length) return;
    store.session = {
      id: 'slt2-' + Date.now().toString(36),
      startedAt: Date.now(), band: d.band, duration: d.duration, pathwayId: d.pathwayId,
      characterId: d.characterId, plan: plan, index: 0, completed: [],
      elapsedMs: 0, breakMs: 0, breaks: 0, tickAt: Date.now(), onBreak: false, breakTickAt: null,
      pendingNext: false, goalNotified: false, finished: false, activityStartedAt: Date.now()
    };
    save();
    mode = 'session';
    beep('tap');
    render();
    var act = currentActivity();
    if (act) speak(guideSpoken(act));
  }

  function markDone() {
    var s = store.session;
    if (!s) return;
    accrue(s);
    var act = currentActivity();
    if (!act) return;
    if (!s.completed.some(function (c) { return c.id === act.id; })) {
      s.completed.push({
        id: act.id, title: act.title, domain: act.domain, skill: act.skill,
        estMin: act.estMin, spentSec: Math.max(1, Math.round((Date.now() - s.activityStartedAt) / 1000)),
        completedAt: Date.now()
      });
    }
    beep('done');
    if (s.index + 1 >= s.plan.length) {
      s.pendingNext = true;
      if (store.settings.autoNext) { finishSession('plan-complete'); return; }
      save(); render(); return;
    }
    if (store.settings.autoNext) {
      advance();
      toast('Next up: ' + currentActivity().title);
    } else {
      s.pendingNext = true;
      save(); render();
    }
  }

  function advance() {
    var s = store.session;
    if (!s) return;
    var nextIdx = s.index + 1;
    if (nextIdx >= s.plan.length) {
      if (s.pendingNext && s.completed.some(function (c) { return c.id === s.plan[s.index]; })) {
        finishSession('plan-complete'); return;
      }
      finishSession('plan-complete'); return;
    }
    s.index = nextIdx;
    s.pendingNext = false;
    s.activityStartedAt = Date.now();
    save();
    render();
    var act = currentActivity();
    if (act) speak(guideSpoken(act));
  }

  function skipCurrent() {
    var s = store.session;
    if (!s) return;
    accrue(s);
    if (s.index + 1 >= s.plan.length) { finishSession('plan-complete'); return; }
    advance();
    toast('Skipped - no problem.');
  }

  function takeBreak() {
    var s = store.session;
    if (!s) return;
    accrue(s);
    s.onBreak = true;
    s.breakTickAt = Date.now();
    s.breaks++;
    ui.breakPromptIdx = (s.breaks - 1) % STRETCH.length;
    save(); render();
  }

  function resumeBreak() {
    var s = store.session;
    if (!s) return;
    accrue(s);
    s.onBreak = false;
    s.breakTickAt = null;
    s.tickAt = Date.now();
    save(); render();
  }

  function pickPrompts(domains) {
    var out = [];
    domains.forEach(function (d) {
      var list = CAT.prompts[d] || [];
      if (list.length) out.push(list[0]);
    });
    domains.forEach(function (d) {
      var list = CAT.prompts[d] || [];
      if (list.length > 1 && out.length < 5) out.push(list[1]);
    });
    if (!out.length) out.push('Ask your child which activity they would like to try next time.');
    return out.slice(0, 5);
  }

  function buildSummary(s, reason) {
    var byDomain = {};
    var order = [];
    s.completed.forEach(function (c) {
      if (!byDomain[c.domain]) { byDomain[c.domain] = { domain: c.domain, count: 0, estMin: 0 }; order.push(c.domain); }
      byDomain[c.domain].count++;
      byDomain[c.domain].estMin += c.estMin;
    });
    var pathway = pathwayById(s.pathwayId);
    return {
      v: 2, finishedAt: Date.now(), reason: reason,
      band: s.band, bandLabel: bandMap[s.band] ? bandMap[s.band].ageLabel : s.band,
      duration: s.duration, pathwayId: s.pathwayId, pathwayLabel: pathway.label,
      characterId: s.characterId,
      plannedCount: s.plan.length, completedCount: s.completed.length,
      totalElapsedMs: s.elapsedMs, breakMs: s.breakMs, breaks: s.breaks,
      byDomain: order.map(function (d) { return byDomain[d]; }),
      completed: s.completed.slice(),
      prompts: pickPrompts(order)
    };
  }

  function finishSession(reason) {
    var s = store.session;
    if (!s) return;
    if (s.onBreak) { s.onBreak = false; s.breakTickAt = null; s.tickAt = Date.now(); }
    accrue(s);
    var summary = buildSummary(s, reason);
    store.lastSummary = summary;
    store.history.push({
      finishedAt: summary.finishedAt, band: summary.band, duration: summary.duration,
      pathwayLabel: summary.pathwayLabel, completedCount: summary.completedCount,
      totalSec: Math.round(summary.totalElapsedMs / 1000)
    });
    store.history = store.history.slice(-10);
    store.session = null;
    save();
    summaryView = summary;
    mode = 'summary';
    beep('finish');
    render();
  }

  // ------------------------------------------------------------------ toast
  function toast(msg) {
    ui.toast = msg;
    renderToast();
    if (ui.toastTimer) clearTimeout(ui.toastTimer);
    ui.toastTimer = setTimeout(function () { ui.toast = null; renderToast(); }, 1600);
  }
  function renderToast() {
    if (!toastSlot) return;
    toastSlot.innerHTML = ui.toast ? '<div class="toast" data-testid="toast">' + esc(ui.toast) + '</div>' : '';
  }

  // ------------------------------------------------------------------ render: setup
  function renderSetup() {
    var d = ui.setup;
    var canStart = !!(d.band && d.duration && d.pathwayId && d.characterId);
    var saved = store.session;
    var resumeHtml = '';
    if (saved) {
      var band = bandMap[saved.band];
      resumeHtml = '<div class="resume-banner" data-testid="resume-prompt">' +
        '<p><b>Session in progress</b> · ' + esc(band ? band.ageLabel : saved.band) + ' · ' +
        esc(pathwayById(saved.pathwayId).label) + ' · ' + saved.completed.length + ' of ' + saved.plan.length + ' done</p>' +
        '<button class="btn btn-primary" data-testid="resume-btn" type="button">Resume session</button>' +
        '<button class="btn btn-ghost" data-testid="fresh-btn" type="button">Start fresh</button>' +
        '</div>';
    }

    var bandHtml = CAT.bands.map(function (b) {
      var sel = d.band === b.id;
      return '<button type="button" class="choice band-choice' + (sel ? ' selected' : '') + '" data-testid="band-' + b.id + '" aria-pressed="' + sel + '">' +
        b.label + ' (' + b.range + ')<small>' + esc(b.desc) + '</small></button>';
    }).join('');

    var durHtml = CAT.durations.map(function (m) {
      var sel = d.duration === m;
      return '<button type="button" class="choice dur-choice' + (sel ? ' selected' : '') + '" data-testid="dur-' + m + '" aria-pressed="' + sel + '">' + m + ' min</button>';
    }).join('');

    var mixed = CAT.pathways.filter(function (p) { return !p.singleDomain; });
    var single = CAT.pathways.filter(function (p) { return p.singleDomain; });
    var pathHtml = mixed.map(function (p) {
      var sel = d.pathwayId === p.id;
      return '<button type="button" class="choice pathway-choice' + (sel ? ' selected' : '') + '" data-testid="pathway-' + p.id + '" aria-pressed="' + sel + '">' +
        '<span class="pw-title">' + p.emoji + ' ' + esc(p.label) + '</span><small>' + esc(p.subtitle) + '</small></button>';
    }).join('');
    var singleHtml = single.map(function (p) {
      var sel = d.pathwayId === p.id;
      return '<button type="button" class="choice domain-choice' + (sel ? ' selected' : '') + '" data-testid="pathway-' + p.id + '" aria-pressed="' + sel + '">' +
        p.emoji + ' ' + esc(p.label) + '</button>';
    }).join('');

    var charHtml = CAT.characters.map(function (c) {
      var sel = d.characterId === c.id;
      return '<button type="button" class="choice char-choice' + (sel ? ' selected' : '') + '" data-testid="char-' + c.id + '" aria-pressed="' + sel + '">' +
        '<img src="' + esc(c.img) + '" alt="">' +
        '<span class="char-name">' + esc(c.name) + '</span><span class="char-tag">' + esc(c.tagline) + '</span></button>';
    }).join('');

    var previewHtml;
    if (canStart) {
      var plan = buildPlan(d.band, d.duration, d.pathwayId, ui.planNonce || 0);
      var info = planInfo(plan);
      var pw = pathwayById(d.pathwayId);
      var short = info.totalMin < d.duration;
      var listHtml = info.activities.slice(0, 6).map(function (a) {
        var dm = domainMap[a.domain];
        return '<li><span class="mini-dot" style="background:' + dm.accent + '"></span>' + esc(a.title) +
          ' <span class="status-chip' + (a.status === 'LIVE' ? ' live' : '') + '">' + (a.status === 'LIVE' ? 'LIVE' : 'INTERNAL_TEST') + '</span>' +
          '<span class="plan-min">' + a.estMin + ' min</span></li>';
      }).join('');
      var more = info.count > 6 ? '<li><span class="mini-dot" style="background:#C3D2E4"></span>and ' + (info.count - 6) + ' more activities</li>' : '';
      previewHtml = '<h3>Your plan</h3>' +
        '<p class="plan-line"><b data-testid="plan-count">' + info.count + ' activities</b> · <span data-testid="plan-minutes">about ' + info.totalMin + ' planned min</span> · ' + esc(pw.emoji + ' ' + pw.label) + '</p>' +
        '<p class="plan-line">Domains: ' + info.domains.map(function (dn) {
          var dm = domainMap[dn];
          return '<span class="glance-chip" style="--tint:' + dm.tint + ';--ink:' + dm.ink + '">' + dm.emoji + ' ' + esc(dm.label) + '</span>';
        }).join(' ') + '</p>' +
        '<ul class="plan-list" data-testid="plan-list">' + listHtml + more + '</ul>' +
        (short ? '<p class="queue-note" data-testid="plan-short-note">This focus has ' + info.count + ' activities (about ' + info.totalMin + ' min). Sessions are open-ended - you can revisit it as often as you like.</p>' : '') +
        '<p class="saved-note">No forced countdown timers. Auto-next: ' + (store.settings.autoNext ? 'on' : 'off') + ' · elapsed time counts up.</p>';
    } else {
      previewHtml = '<h3>Your plan</h3><p class="start-hint" data-testid="plan-empty">Choose an age band, a session length and a pathway to see the plan.</p>';
    }

    var glance = CAT.domains.map(function (dm) {
      return '<span class="glance-chip" style="--tint:' + dm.tint + ';--ink:' + dm.ink + '">' + dm.emoji + ' ' + esc(dm.label) + ' · ' + domainCount[dm.id] + '</span>';
    }).join('');

    view.innerHTML = '<div class="wrap">' + resumeHtml +
      '<div class="hero"><h1>Smart Learning Time · v2</h1>' +
      '<p>170 ready-to-play activities: 100 new five-world games (Brain · Science · Life · Future Lab · Around the World) plus existing English, Math, Art, Music, Rocco Talk and Theme Learning.</p></div>' +

      '<section class="card"><div class="step-head"><span class="step-num">1</span><h2 class="step-title">Age band</h2><p class="step-hint">Pick one - the plan adapts to your child.</p></div>' +
      '<div class="chip-row" data-testid="bands">' + bandHtml + '</div></section>' +

      '<section class="card"><div class="step-head"><span class="step-num">2</span><h2 class="step-title">Session length</h2><p class="step-hint">A gentle guide only - nothing cuts your child off.</p></div>' +
      '<div class="chip-row" data-testid="durations">' + durHtml + '</div></section>' +

      '<section class="card"><div class="step-head"><span class="step-num">3</span><h2 class="step-title">Pathway</h2><p class="step-hint">Mixed-domain pathways, or focus on one domain.</p></div>' +
      '<div class="chip-row" data-testid="pathways">' + pathHtml + '</div>' +
      '<p class="step-hint" style="margin-top:12px">Or focus on one domain:</p>' +
      '<div class="chip-row" data-testid="domain-focus" style="margin-top:6px">' + singleHtml + '</div></section>' +

      '<section class="card"><div class="step-head"><span class="step-num">4</span><h2 class="step-title">Character friend</h2><p class="step-hint">One official friend guides the whole session.</p></div>' +
      '<div class="char-row" data-testid="characters">' + charHtml + '</div></section>' +

      '<section class="card"><div class="step-head"><span class="step-num">5</span><h2 class="step-title">Comfort settings</h2></div>' +
      '<div class="toggle-row">' +
      '<button type="button" class="toggle" data-testid="auto-next-toggle" aria-pressed="' + store.settings.autoNext + '"><span class="dot"></span>Auto-next: ' + (store.settings.autoNext ? 'On' : 'Off') + '</button>' +
      '<button type="button" class="toggle" data-testid="sound-toggle" aria-pressed="' + store.settings.sound + '"><span class="dot"></span>Sound: ' + (store.settings.sound ? 'On' : 'Off') + '</button>' +
      '<button type="button" class="toggle" data-testid="read-toggle" aria-pressed="' + store.settings.readAloud + '"' + (speechSupported() ? '' : ' disabled') + '><span class="dot"></span>Read aloud (en-US): ' + (store.settings.readAloud ? 'On' : 'Off') + '</button>' +
      '</div>' +
      '<p class="saved-note">' + (speechSupported() ? 'Read aloud uses the browser voice (en-US). It stays off until you switch it on.' : 'Read aloud is not available in this browser; everything else still works.') + '</p></section>' +

      '<section class="card"><div data-testid="setup-summary" class="plan-preview" aria-live="polite">' + previewHtml + '</div>' +
      '<div class="start-row">' +
      '<button type="button" class="btn btn-primary btn-big" data-testid="start-session"' + (canStart ? '' : ' disabled') + '>Start Session</button>' +
      (canStart ? '' : '<p class="start-hint">Pick a band, a length and a pathway to begin.</p>') +
      '</div>' +
      (store.lastSummary ? '<p class="saved-note"><button type="button" class="btn btn-ghost" data-testid="view-last-summary">View last parent summary</button></p>' : '') +
      '</section>' +

      '<section class="card"><div class="step-head"><h2 class="step-title">Catalog at a glance</h2><p class="step-hint">' + CAT.counts.activities + ' active activities · ' + CAT.counts.lockedExcluded + ' locked (excluded)</p></div>' +
      '<div class="catalog-glance">' + glance + '</div>' +
      '<p class="saved-note">Locked and excluded: Emotion Detective and Theme 09 (safety gate EMO-GATE-01) never appear in a plan.</p></section>' +
      '</div>';
  }

  // ------------------------------------------------------------------ render: session bar
  function timerText(s) {
    return '⏱ ' + fmtClock(s.elapsedMs) + ' / ' + s.duration + ' min planned';
  }

  function renderBar() {
    var s = store.session;
    if (!s || mode !== 'session') { barSlot.innerHTML = ''; return; }
    var ch = charMap[s.characterId];
    var band = bandMap[s.band];
    var reached = s.elapsedMs >= s.duration * 60000;
    barSlot.innerHTML = '<div class="session-bar" data-testid="session-bar">' +
      '<span class="sb-chip" data-testid="sb-character"><img src="' + esc(ch.img) + '" alt="">' + esc(ch.name) + '</span>' +
      '<span class="sb-chip" data-testid="sb-band">' + esc(band ? band.ageLabel : s.band) + '</span>' +
      '<span class="sb-chip sb-progress" data-testid="session-progress">' + s.completed.length + ' done · ' + (s.index + 1) + ' / ' + s.plan.length + '</span>' +
      '<span class="sb-chip sb-timer' + (reached ? ' reached' : '') + '" data-testid="elapsed">' + timerText(s) + '</span>' +
      '<span class="sb-spacer"></span>' +
      '<button type="button" class="sb-btn" data-testid="auto-next-toggle" aria-pressed="' + store.settings.autoNext + '">Auto-next: ' + (store.settings.autoNext ? 'On' : 'Off') + '</button>' +
      '<button type="button" class="sb-btn" data-testid="sound-toggle" aria-pressed="' + store.settings.sound + '">Sound: ' + (store.settings.sound ? 'On' : 'Off') + '</button>' +
      '<button type="button" class="sb-btn" data-testid="read-toggle" aria-pressed="' + store.settings.readAloud + '"' + (speechSupported() ? '' : ' disabled') + '>Read aloud: ' + (store.settings.readAloud ? 'On' : 'Off') + '</button>' +
      '<button type="button" class="sb-btn sb-break" data-testid="break-btn">☕ Take a Break</button>' +
      '<button type="button" class="sb-btn sb-finish" data-testid="finish-btn">Finish Session</button>' +
      '</div>';
  }

  // ------------------------------------------------------------------ render: session
  function renderSession() {
    var s = store.session;
    if (!s) { mode = 'setup'; renderSetup(); return; }
    var act = currentActivity();
    if (!act) { finishSession('plan-complete'); return; }
    var dm = domainMap[act.domain];
    var ch = charMap[s.characterId];
    var band = bandMap[s.band];
    var reached = s.elapsedMs >= s.duration * 60000;
    var isLast = s.index + 1 >= s.plan.length;

    var actionsHtml;
    if (s.pendingNext) {
      actionsHtml = '<div class="action-row">' +
        '<button type="button" class="btn btn-primary btn-big" data-testid="next-activity">' + (isLast ? 'See parent summary →' : 'Next Activity →') + '</button>' +
        '<p class="queue-note">Marked as done. Your child can press Next when ready.</p></div>';
    } else {
      actionsHtml = '<div class="action-row">' +
        '<button type="button" class="btn btn-primary btn-big" data-testid="done-next">✓ Done — next activity</button>' +
        '<button type="button" class="btn btn-ghost" data-testid="skip-btn">Skip for now</button>' +
        '</div>' +
        '<p class="queue-note">' + (store.settings.autoNext ? 'Auto-next is on: the next activity opens right after Done.' : 'Auto-next is off: your child presses Next Activity after Done.') + '</p>';
    }

    var linkHtml;
    if (act.linkKind === 'live') {
      linkHtml = '<a class="launch-link live" data-testid="launch-link" href="' + esc(act.href) + '" target="_blank" rel="noopener noreferrer">↗ Open live game (eggmong.net)</a>' +
        '<span class="status-chip live" data-testid="launch-status">LIVE · public eggmong.net page</span>';
    } else {
      linkHtml = '<a class="launch-link" data-testid="launch-link" href="' + esc(act.href) + '">▶ Open internal-test game</a>' +
        '<span class="status-chip" data-testid="launch-status">INTERNAL_TEST · local route</span>';
    }

    view.innerHTML = '<div class="session-wrap">' +
      '<div class="activity-card" data-testid="activity-card">' +
      '<div class="activity-head">' +
      '<span class="domain-chip" data-testid="activity-domain" style="--tint:' + dm.tint + ';--ink:' + dm.ink + '">' + dm.emoji + ' ' + esc(dm.label) + '</span>' +
      '<span class="status-chip' + (act.status === 'LIVE' ? ' live' : '') + '" data-testid="activity-status">' + act.status + '</span>' +
      '<span class="meta-pill" data-testid="activity-age">' + esc(band ? band.ageLabel : s.band) + '</span>' +
      '<span class="meta-pill" data-testid="activity-est">≈ ' + act.estMin + ' min</span>' +
      '<span class="meta-pill" data-testid="activity-skill">Skill: ' + esc(act.skill) + '</span>' +
      '</div>' +
      '<h1 class="activity-title" data-testid="activity-title">' + esc(act.title) + '</h1>' +
      (act.subtitle ? '<p class="activity-sub">' + esc(act.subtitle) + '</p>' : '') +
      '<p class="activity-blurb">' + esc(act.blurb) + '</p>' +
      (act.mechanic ? '<div class="mech-box"><b>How it plays</b>' + esc(act.mechanic) + '</div>' : '') +
      '<div class="guide-row">' +
      '<img class="guide-avatar" src="' + esc(ch.img) + '" alt="' + esc(ch.name) + '">' +
      '<div class="guide-bubble" data-testid="guide-bubble"><b>' + esc(ch.name) + ' says</b>' + esc(guideLine(ch, act, s.band)) + '</div>' +
      '</div>' +
      '<div class="launch-box"><h3>Play preview</h3>' +
      '<div class="launch-row">' + linkHtml + '</div>' +
      '<p class="status-note" data-testid="launch-note">' + esc(act.linkNote) + ' · Route: <code>' + esc(act.href) + '</code>' +
      (act.safeMode ? ' · SAFE MODE: no countdown timer, never cut off' : '') + '</p>' +
      '</div>' +
      (reached ? '<div class="goal-note" data-testid="goal-note">You have reached your planned ' + s.duration + ' minutes. Finish whenever you are ready - no pressure.</div>' : '') +
      actionsHtml +
      '</div>' +
      '<p class="saved-note" style="text-align:center">Activity ' + (s.index + 1) + ' of ' + s.plan.length + ' · ' + esc(pathwayById(s.pathwayId).label) + ' · ' + esc(band ? band.label + ' (' + band.range + ')' : s.band) +
      ' · source ' + esc(act.source) + (act.batch ? ' · ' + esc(act.batch) + (act.no ? ' #' + esc(act.no) : '') : '') + '</p>' +
      '</div>';
  }

  // ------------------------------------------------------------------ render: summary
  function renderSummary() {
    var sm = summaryView || store.lastSummary;
    if (!sm) { mode = 'setup'; renderSetup(); return; }
    var totalSec = Math.round(sm.totalElapsedMs / 1000);
    var rows = sm.byDomain.map(function (r) {
      var dm = domainMap[r.domain] || { accent: '#64B5F6', label: r.domain };
      return '<tr data-testid="domain-row-summary"><td><span class="domain-dot" style="background:' + dm.accent + '"></span>' + esc(dm.label) + '</td>' +
        '<td class="num">' + r.count + '</td><td class="num">' + r.estMin + ' min</td></tr>';
    }).join('');
    var listHtml = sm.completed.length ? sm.completed.map(function (c) {
      return '<li><span class="domain-dot" style="background:' + (domainMap[c.domain] ? domainMap[c.domain].accent : '#64B5F6') + '"></span>' +
        esc(c.title) + ' <span class="status-chip">' + esc(c.domain) + '</span><span class="cl-min">' + fmtMin(c.spentSec) + '</span></li>';
    }).join('') : '';
    var promptHtml = sm.prompts.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('');

    view.innerHTML = '<div class="session-wrap">' +
      '<div class="summary-head"><h1 data-testid="summary-title">Parent Learning Summary</h1>' +
      '<p>For grown-ups · ' + esc(new Date(sm.finishedAt).toLocaleString('en-US')) + '</p></div>' +

      '<div class="card"><div class="summary-grid">' +
      '<div class="stat-card"><div class="stat-value" data-testid="summary-total-time">' + fmtClock(sm.totalElapsedMs) + '</div><div class="stat-label">total time spent</div></div>' +
      '<div class="stat-card"><div class="stat-value" data-testid="summary-completed">' + sm.completedCount + ' / ' + sm.plannedCount + '</div><div class="stat-label">activities completed</div></div>' +
      '<div class="stat-card"><div class="stat-value">' + sm.duration + ' min</div><div class="stat-label">planned length</div></div>' +
      '<div class="stat-card"><div class="stat-value">' + sm.breaks + '</div><div class="stat-label">' + (sm.breaks === 1 ? 'break taken' : 'breaks taken') + '</div></div>' +
      '</div>' +
      '<p class="saved-note">Age band: <b>' + esc(sm.bandLabel) + '</b> · Pathway: <b>' + esc(sm.pathwayLabel) + '</b> · ' +
      (sm.reason === 'plan-complete' ? 'All planned activities reached.' : 'Finished with the Finish Session button.') + '</p></div>' +

      '<div class="card summary-section"><h2>Completed activities by domain</h2>' +
      (rows ? '<table class="summary-table" data-testid="summary-domain-table"><thead><tr><th>Domain</th><th class="num">Activities</th><th class="num">Planned min</th></tr></thead><tbody>' + rows + '</tbody></table>'
        : '<p class="empty-note" data-testid="summary-empty">No activities marked complete yet. That is fine - short is fine.</p>') +
      '</div>' +

      '<div class="card summary-section"><h2>Activities completed</h2>' +
      (listHtml ? '<ul class="completed-list" data-testid="summary-completed-list">' + listHtml + '</ul>' : '<p class="empty-note">Nothing marked complete this time.</p>') +
      '</div>' +

      '<div class="card summary-section"><h2>Grown-up conversation starters</h2>' +
      '<ol class="prompt-list" data-testid="summary-prompts">' + promptHtml + '</ol>' +
      '<p class="saved-note">Gentle questions only - let your child lead the story.</p></div>' +

      '<div class="privacy-note" data-testid="privacy-note">Saved only on this device under the single local key <code>eggmong_slt_v2</code>. No account, no ads, no upload, no child data leaves this device.</div>' +

      '<div class="summary-actions">' +
      '<button type="button" class="btn btn-primary btn-big" data-testid="restart-btn">Start a new session</button>' +
      '<button type="button" class="btn btn-ghost" data-testid="clear-data-btn">Clear local data</button>' +
      '</div>' +
      '</div>';
  }

  // ------------------------------------------------------------------ overlay + toast
  function renderOverlay() {
    var s = store.session;
    if (s && s.onBreak && mode === 'session') {
      var prompt = STRETCH[ui.breakPromptIdx % STRETCH.length];
      overlaySlot.innerHTML = '<div class="break-overlay" data-testid="break-overlay" role="dialog" aria-modal="true" aria-label="Take a break">' +
        '<div class="break-sheet">' +
        '<div class="breath-circle" aria-hidden="true">Breathe</div>' +
        '<h2>Take a break</h2>' +
        '<p>No rush. Your place is saved.</p>' +
        '<div class="stretch-prompt" data-testid="stretch-prompt">' + esc(prompt) + '</div>' +
        '<p>Breathe in slowly, then out slowly.</p>' +
        '<div class="break-actions">' +
        '<button type="button" class="btn btn-ghost" data-testid="another-stretch">Another stretch</button>' +
        '<button type="button" class="btn btn-soft btn-big" data-testid="break-resume-btn">I am ready — keep going</button>' +
        '</div></div></div>';
    } else {
      overlaySlot.innerHTML = '';
    }
  }

  // ------------------------------------------------------------------ master render
  var lastKey = '';
  function render() {
    if (mode === 'session' && store.session) renderSession();
    else if (mode === 'summary') renderSummary();
    else { mode = 'setup'; renderSetup(); }
    var key = mode + '|' + (store.session ? (store.session.index + '|' + (store.session.pendingNext ? 'p' : '') + '|' + (store.session.onBreak ? 'b' : '')) : '');
    if (key !== lastKey) {
      lastKey = key;
      ui.toast = null;
      if (typeof window.scrollTo === 'function') window.scrollTo(0, 0);
    }
    renderBar();
    renderOverlay();
    renderToast();
  }

  // ------------------------------------------------------------------ events
  document.addEventListener('click', function (ev) {
    var t = ev.target && ev.target.closest ? ev.target.closest('[data-testid]') : null;
    if (!t) return;
    var id = t.getAttribute('data-testid');
    if (!id) return;

    if (id.indexOf('band-') === 0) {
      ui.setup.band = id.slice(5); ui.planNonce = 0; beep('tap'); render(); return;
    }
    if (id.indexOf('dur-') === 0) {
      ui.setup.duration = parseInt(id.slice(4), 10); ui.planNonce = 0; beep('tap'); render(); return;
    }
    if (id.indexOf('pathway-') === 0) {
      ui.setup.pathwayId = id.slice(8); ui.planNonce = 0; beep('tap'); render(); return;
    }
    if (id.indexOf('char-') === 0) {
      ui.setup.characterId = id.slice(5); beep('tap'); render(); return;
    }
    switch (id) {
      case 'auto-next-toggle':
        store.settings.autoNext = !store.settings.autoNext; save();
        if (store.session && store.session.pendingNext && store.settings.autoNext) { advance(); return; }
        render(); break;
      case 'sound-toggle':
        store.settings.sound = !store.settings.sound; save(); beep('tap'); render(); break;
      case 'read-toggle':
        if (!speechSupported()) return;
        store.settings.readAloud = !store.settings.readAloud; save();
        if (store.settings.readAloud) speak('Read aloud is on.'); else { try { if (speechSupported()) window.speechSynthesis.cancel(); } catch (e) {} }
        render(); break;
      case 'start-session':
        startSession(); break;
      case 'resume-btn':
        if (store.session) {
          var nowR = Date.now();
          if (store.session.onBreak) store.session.breakTickAt = nowR; else store.session.tickAt = nowR;
        }
        mode = 'session'; render(); break;
      case 'fresh-btn':
        store.session = null; save(); render(); break;
      case 'done-next':
        markDone(); break;
      case 'next-activity':
        advance(); break;
      case 'skip-btn':
        skipCurrent(); break;
      case 'break-btn':
        takeBreak(); break;
      case 'break-resume-btn':
        resumeBreak(); break;
      case 'another-stretch':
        ui.breakPromptIdx++; renderOverlay(); break;
      case 'finish-btn':
        finishSession('parent-finish'); break;
      case 'restart-btn':
        mode = 'setup'; summaryView = null; ui.planNonce = (ui.planNonce || 0) + 1; render(); break;
      case 'view-last-summary':
        summaryView = store.lastSummary; mode = 'summary'; render(); break;
      case 'clear-data-btn':
        try { window.localStorage.removeItem(KEY); } catch (e) {}
        store = defaultStore();
        ui.setup = { band: null, duration: null, pathwayId: null, characterId: 'eggmong' };
        summaryView = null; mode = 'setup'; save(); render(); toast('Local data cleared.'); break;
      default:
        break;
    }
  });

  // keep the elapsed chip fresh every second (no re-render, no forced timer)
  setInterval(function () {
    var s = store.session;
    if (!s || mode !== 'session' || s.onBreak || s.finished) return;
    var now = Date.now();
    s.elapsedMs += now - s.tickAt;
    s.tickAt = now;
    if (!s.goalNotified && s.elapsedMs >= s.duration * 60000) {
      s.goalNotified = true; save(); render(); return;
    }
    save();
    var e = document.querySelector('[data-testid="elapsed"]');
    if (e) {
      e.textContent = timerText(s);
      if (s.elapsedMs >= s.duration * 60000) e.classList.add('reached');
    }
  }, 1000);

  // ------------------------------------------------------------------ debug API (read-only helpers for QA)
  window.SLT2 = {
    version: '2.0',
    storageKey: KEY,
    buildPlan: buildPlan,
    planInfo: planInfo,
    weightsFor: weightsFor,
    activityById: activityById,
    getStore: function () { return JSON.parse(JSON.stringify(store)); },
    speakCount: function () { return speakCount; },
    soundCount: function () { return soundCount; },
    speechSupported: speechSupported
  };

  render();
})();
