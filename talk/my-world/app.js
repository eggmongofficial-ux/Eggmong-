/* ============================================================
   EGGMONG · My World — Today's Mission v2 engine (free preview)
   - Today's Mission: 30 days × 4 age bands × 11 slots (5 English + 5 Math + 1 Creative)
     * Loads only ONE age-band JSON file at a time (data/todays_mission_v2_<band>.json)
     * Every slot runs on slot.freeTrack.refId → free users can finish 100% of every day
     * tier === "world_pass" is a suggestion label only (PASS Preview) — no locks, no paywalls
   - My Rewards (stars, 9 buddy badges, printable/downloadable SVG certificate)
   - Smart Learning (spaced-repetition review queue 1 → 3 → 7 days + gentle Just-Right Level)
   - Parent Dashboard (local-only summary, weekly chart, reset)
   100% static · localStorage only · zero accounts · zero server calls
   Question content reused read-only from /talk/abc-race/questions.json and
   /talk/math-race/questions.json (same origin).
   ============================================================ */
(function () {
  'use strict';

  var STORAGE_KEY = 'eggmong.myworld.v2';
  var MAX_HISTORY = 600;
  var READY_FLAG = 'ready';

  var BANDS = [
    { id: 'baby_2_4', label: 'BABY', age: '2–4', full: 'BABY 2–4' },
    { id: 'kids_4_6', label: 'KIDS', age: '4–6', full: 'KIDS 4–6' },
    { id: 'junior_6_8', label: 'JUNIOR', age: '6–8', full: 'JUNIOR 6–8' },
    { id: 'explorer_8_12', label: 'EXPLORER', age: '8–12', full: 'EXPLORER 8–12' }
  ];

  var BUDDIES = [
    { id: 'eggmong', name: 'Eggmong' },
    { id: 'bemong', name: 'Bemong' },
    { id: 'qumong', name: 'Qumong' },
    { id: 'raramong', name: 'Raramong' },
    { id: 'shumong', name: 'Shumong' },
    { id: 'jjamong', name: 'Jjamong' },
    { id: 'byeolsarang', name: 'Byeolsarang' },
    { id: 'tamong', name: 'Tamong' },
    { id: 'rocco', name: 'Rocco' }
  ];

  var SWATCH_COLORS = ['#1E293B', '#FF6B6B', '#FFB800', '#2EC4B6', '#3F9BFF', '#B92D65'];

  var CREATIVE_KIND = {
    coloring: 'Coloring Page',
    trace: 'Trace It',
    magic_bg: 'Magic Background',
    play: 'Fun Activity'
  };

  var DAYS_TOTAL = 30;

  var BADGES = [
    {
      id: 'eggmong', name: 'Eggmong', title: 'First Mission',
      desc: 'Complete 1 Today’s Mission (English + Math + Creative).',
      progress: function (s) { return [Math.min(s.stats.missionsCompleted || 0, 1), 1]; },
      test: function (s) { return (s.stats.missionsCompleted || 0) >= 1; }
    },
    {
      id: 'bemong', name: 'Bemong', title: 'Star Starter',
      desc: 'Earn 10 stars.',
      progress: function (s) { return [Math.min(s.stars || 0, 10), 10]; },
      test: function (s) { return (s.stars || 0) >= 10; }
    },
    {
      id: 'qumong', name: 'Qumong', title: '3-Day Streak',
      desc: 'Finish a mission 3 days in a row.',
      progress: function (s) { return [Math.min(s.streaks.best || 0, 3), 3]; },
      test: function (s) { return (s.streaks.best || 0) >= 3; }
    },
    {
      id: 'raramong', name: 'Raramong', title: '7-Day Streak',
      desc: 'Finish missions 7 days in a row.',
      progress: function (s) { return [Math.min(s.streaks.best || 0, 7), 7]; },
      test: function (s) { return (s.streaks.best || 0) >= 7; }
    },
    {
      id: 'shumong', name: 'Shumong', title: 'English Ace',
      desc: 'Get all 5 English questions right in one daily mission.',
      test: function () { return anyDay(function (rec) { return dayAllRight(rec, 'en'); }); }
    },
    {
      id: 'jjamong', name: 'Jjamong', title: 'Math Ace',
      desc: 'Get all 5 Math questions right in one daily mission.',
      test: function () { return anyDay(function (rec) { return dayAllRight(rec, 'math'); }); }
    },
    {
      id: 'byeolsarang', name: 'Byeolsarang', title: 'Review Star',
      desc: 'Answer a Review Queue question correctly.',
      test: function (s) { return !!s.stats.reviewEverCorrect; }
    },
    {
      id: 'tamong', name: 'Tamong', title: 'Creative Spark',
      desc: 'Finish a Creative Activity.',
      test: function () { return anyDay(function (rec) { return !!(rec.creative && rec.creative.done); }); }
    },
    {
      id: 'rocco', name: 'Rocco', title: 'Band Explorer',
      desc: 'Answer questions in 2 different age bands.',
      progress: function (s) { return [Math.min((s.stats.bandsAnswered || []).length, 2), 2]; },
      test: function (s) { return (s.stats.bandsAnswered || []).length >= 2; }
    }
  ];

  var BANKS = { en: null, math: null };
  var banksLoaded = false;
  var BAND_FILES = {};        // bandId -> parsed band JSON
  var bandLoading = {};       // bandId -> Promise
  var dayCache = {};          // bandId|Dxx -> resolved day

  var state = defaultState();
  var activeTab = 'mission';
  var quiz = null;            // { mode, subject, bandId, dayNum, items, idx, phase, correct, starsEarned, answers, graduated, returnTab }
  var flashTimer = null;

  var brushColor = SWATCH_COLORS[0];
  var drawing = false;
  var lastPt = null;
  var strokeCount = 0;

  var lastActiveAt = Date.now();

  /* ---------------- tiny helpers ---------------- */

  function $(id) { return document.getElementById(id); }
  // Write text/HTML only when the raw value actually changes. Assigning textContent
  // replaces the text node even with the same string, which makes browser auto-translate
  // re-translate the node every time and flickers the layout. The cache keeps the raw
  // value in JS (el.textContent may hold translated text instead).
  function setText(el, text) {
    if (!el) return;
    text = String(text);
    if (el.__egLastText === text) return;
    el.__egLastText = text;
    el.textContent = text;
  }
  function setHTML(el, html) {
    if (!el) return;
    html = String(html);
    if (el.__egLastHTML === html) return;
    el.__egLastHTML = html;
    el.innerHTML = html;
  }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function dateKey(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function parseKey(k) { var p = String(k).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function addDays(key, n) { var d = parseKey(key); d.setDate(d.getDate() + n); return dateKey(d); }
  function daysBetween(a, b) { return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000); }
  function formatShortDate(key) {
    try { return parseKey(key).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
    catch (e) { return String(key); }
  }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function escXml(s) { return esc(s); }
  function budImg(id) { return '../../img/char-' + id + '.jpg'; }
  function bandOf(id) { return BANDS.find(function (b) { return b.id === id; }) || BANDS[1]; }
  function bandLabel(id) { return bandOf(id).full; }
  function buddyOf(id) { return BUDDIES.find(function (b) { return b.id === id; }) || BUDDIES[0]; }
  function normPrompt(s) { return String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ' ').trim(); }
  function dayKeyFor(bandId, dayNum) { return bandId + '|D' + pad2(dayNum); }

  function dayOfYear(d) {
    var start = new Date(d.getFullYear(), 0, 0);
    return Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - start) / 86400000);
  }
  function autoDay() { return ((dayOfYear(new Date()) - 1) % DAYS_TOTAL) + 1; }
  function currentDay() {
    var d = Number(state.day);
    return (d >= 1 && d <= DAYS_TOTAL) ? Math.floor(d) : autoDay();
  }

  /* ---------------- state & storage ---------------- */

  function defaultStats() {
    return {
      enTotal: 0, enCorrect: 0, mathTotal: 0, mathCorrect: 0,
      playMs: 0, missionsCompleted: 0, reviewCleared: 0,
      reviewEverCorrect: false, bandsAnswered: []
    };
  }

  function defaultState() {
    return {
      v: 2,
      nickname: '',
      buddy: 'eggmong',
      band: 'kids_4_6',
      day: null,          // null = automatic day from today's date
      stars: 0,
      streaks: { count: 0, best: 0, lastDate: null },
      stats: defaultStats(),
      days: {},           // "bandId|Dxx" -> { slots: { "1": {answered, ok, qid, subject} }, creative: {done, doneAt}, completed, completedAt }
      review: {},         // key -> { key, subject, band, qid, due, interval, misses, addedAt }
      history: [],        // { d, ts, s, b, q, ok, m }
      badges: {},         // badgeId -> dateKey unlocked
      suggestionDismissedAt: 0
    };
  }

  function mergeState(saved) {
    var base = defaultState();
    if (!saved || typeof saved !== 'object') return base;
    if (Number(saved.v) !== 2) return base;   // v1 data resets cleanly into v2
    var s = base;
    s.nickname = typeof saved.nickname === 'string' ? saved.nickname.slice(0, 16) : '';
    s.buddy = BUDDIES.some(function (b) { return b.id === saved.buddy; }) ? saved.buddy : 'eggmong';
    s.band = BANDS.some(function (b) { return b.id === saved.band; }) ? saved.band : 'kids_4_6';
    var sd = Number(saved.day);
    s.day = (sd >= 1 && sd <= DAYS_TOTAL) ? Math.floor(sd) : null;
    s.stars = Math.max(0, Number(saved.stars) || 0);
    if (saved.streaks && typeof saved.streaks === 'object') {
      s.streaks = {
        count: Math.max(0, Number(saved.streaks.count) || 0),
        best: Math.max(0, Number(saved.streaks.best) || 0),
        lastDate: typeof saved.streaks.lastDate === 'string' ? saved.streaks.lastDate : null
      };
    }
    if (saved.stats && typeof saved.stats === 'object') {
      var ds = defaultStats();
      Object.keys(ds).forEach(function (k) {
        if (typeof ds[k] === 'boolean') s.stats[k] = !!saved.stats[k];
        else if (Array.isArray(ds[k])) s.stats[k] = Array.isArray(saved.stats[k]) ? saved.stats[k].filter(function (x) { return typeof x === 'string'; }) : [];
        else s.stats[k] = Math.max(0, Number(saved.stats[k]) || 0);
      });
    }
    if (saved.days && typeof saved.days === 'object') {
      Object.keys(saved.days).forEach(function (k) {
        var rec = saved.days[k];
        if (!rec || typeof rec !== 'object') return;
        var clean = {
          slots: {}, creative: { done: !!(rec.creative && rec.creative.done), doneAt: rec.creative && rec.creative.doneAt ? Number(rec.creative.doneAt) : null },
          completed: !!rec.completed, completedAt: rec.completedAt ? Number(rec.completedAt) : null
        };
        if (rec.slots && typeof rec.slots === 'object') {
          Object.keys(rec.slots).forEach(function (sk) {
            var a = rec.slots[sk];
            if (a && typeof a === 'object' && a.answered) {
              clean.slots[sk] = { answered: true, ok: !!a.ok, qid: typeof a.qid === 'string' ? a.qid : '', subject: a.subject === 'math' ? 'math' : 'en' };
            }
          });
        }
        s.days[k] = clean;
      });
    }
    s.review = (saved.review && typeof saved.review === 'object') ? saved.review : {};
    s.history = Array.isArray(saved.history) ? saved.history.filter(function (h) { return h && typeof h === 'object'; }) : [];
    s.badges = (saved.badges && typeof saved.badges === 'object') ? saved.badges : {};
    s.suggestionDismissedAt = Math.max(0, Number(saved.suggestionDismissedAt) || 0);
    return s;
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      return mergeState(JSON.parse(raw));
    } catch (e) {
      return defaultState();
    }
  }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* private mode etc. */ }
  }

  /* ---------------- hash & question banks ---------------- */

  function hashStr(str) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function bankList(subject, bandId) {
    var bank = BANKS[subject];
    if (!bank || !Array.isArray(bank.levels)) return [];
    var lv = bank.levels.find(function (l) { return l.id === bandId; });
    return lv && Array.isArray(lv.questions) ? lv.questions : [];
  }

  function findQuestion(subject, bandId, qid) {
    var list = bankList(subject, bandId);
    return list.find(function (q) { return q.id === qid; }) || null;
  }

  function fetchJson(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    });
  }

  function ensureBandFile(bandId) {
    if (BAND_FILES[bandId]) return Promise.resolve(BAND_FILES[bandId]);
    if (bandLoading[bandId]) return bandLoading[bandId];
    bandLoading[bandId] = fetchJson('data/todays_mission_v2_' + bandId + '.json').then(function (bf) {
      if (!bf || !Array.isArray(bf.days) || bf.days.length !== DAYS_TOTAL) throw new Error('Bad band file');
      BAND_FILES[bandId] = bf;
      delete bandLoading[bandId];
      return bf;
    }).catch(function (err) {
      delete bandLoading[bandId];
      throw err;
    });
    return bandLoading[bandId];
  }

  function loadAll() {
    banksLoaded = false;
    document.body.dataset[READY_FLAG] = 'loading';
    $('loadError').hidden = true;
    $('missionLoading').hidden = false;
    return Promise.all([
      fetchJson('../abc-race/questions.json'),
      fetchJson('../math-race/questions.json')
    ]).then(function (pair) {
      var en = pair[0], math = pair[1];
      if (!en || !Array.isArray(en.levels) || !math || !Array.isArray(math.levels)) throw new Error('Bad question bank');
      BANKS.en = en; BANKS.math = math;
      banksLoaded = true;
      return ensureBandFile(state.band);
    }).then(function () {
      document.body.dataset[READY_FLAG] = '1';
      save();
      renderAll();
      if (!quiz) showTab(activeTab, { updateHash: false });
    }).catch(function () {
      banksLoaded = false;
      document.body.dataset[READY_FLAG] = 'error';
      $('loadError').hidden = false;
      $('missionLoading').hidden = true;
      renderMission();
    });
  }

  /* ---------------- Today's Mission v2: resolve the 11 free-path slots ---------------- */

  function resolveCreative(slot) {
    var ft = slot.freeTrack || slot;
    var category = slot.category || '';
    var inArtStudio = (category === 'coloring' || category === 'trace' || category === 'magic_bg');
    return {
      slotNum: slot.slot,
      slotId: slot.slotId,
      refType: ft.refType || slot.refType,
      refId: ft.refId || slot.refId,
      category: category,
      artTheme: slot.artTheme || '',
      kindLabel: CREATIVE_KIND[category] || 'Creative Activity',
      prompt: slot.refLabel || slot.refId || 'Creative Activity',
      inArtStudio: inArtStudio,
      tier: slot.tier
    };
  }

  /**
   * Resolve one band-day from the band's JSON file:
   *  - every slot uses its free-path ref (slot.freeTrack.refId)
   *  - English: repo abc-race bank has no tNN-band-NN ids → deterministic same-band map
   *  - Math: exact prompt match in the same-band math-race bank first, else deterministic same-band map
   *  - Creative: art-studio page/theme id (all exist) or in-page Fun Activity
   * Never mixes bands: every pool is looked up by the selected bandId.
   */
  function resolveDay(bandId, dayNum) {
    var key = dayKeyFor(bandId, dayNum);
    if (dayCache[key]) return dayCache[key];
    var bf = BAND_FILES[bandId];
    if (!bf || !banksLoaded) return null;
    var dayObj = bf.days[dayNum - 1];
    if (!dayObj) return null;
    var enPool = bankList('en', bandId);
    var mathPool = bankList('math', bandId);
    if (enPool.length < 5 || mathPool.length < 5) return null;

    var usedEn = {}, usedMath = {};
    var out = {
      day: dayObj, bandId: bandId, dayNum: dayNum,
      en: [], math: [], creative: null,
      passMath: 0, passTotal: 0
    };

    dayObj.slots.slice().sort(function (a, b) { return a.slot - b.slot; }).forEach(function (slot) {
      var ft = slot.freeTrack || slot;      // free-path ref for every slot
      if (slot.kind === 'english' || slot.kind === 'math') {
        var subject = slot.kind === 'english' ? 'en' : 'math';
        var pool = subject === 'en' ? enPool : mathPool;
        var used = subject === 'en' ? usedEn : usedMath;
        var rid = ft.refId || slot.refId;
        var q = null, match = 'mapped';

        var exact = pool.find(function (x) { return x.id === rid; }) || null;
        if (exact) {
          q = exact; match = 'exact_id';
        } else if (subject === 'math') {
          var lbl = normPrompt(ft.refLabel || slot.refLabel);
          if (lbl) {
            var cands = pool.filter(function (x) { return normPrompt(x.prompt) === lbl; });
            q = cands.find(function (x) { return !used[x.id]; }) || null;
            if (q) match = 'exact_prompt';
          }
        }
        if (!q) {
          var i = hashStr(rid + '|' + bandId) % pool.length;
          var guard = 0;
          while (used[pool[i].id] && guard < pool.length) { i = (i + 1) % pool.length; guard++; }
          q = pool[i]; match = 'mapped';
        }
        used[q.id] = true;

        var item = {
          slotNum: slot.slot, slotId: slot.slotId, subject: subject, bandId: bandId,
          q: q, match: match,
          refId: slot.refId, freeRefId: rid,
          tier: slot.tier, role: slot.role, minutes: slot.minutes,
          themeNo: slot.themeNo || dayObj.themeNo, themeTitle: slot.themeTitle || dayObj.themeTitle || '',
          game: slot.game || dayObj.game || '',
          bookNo: slot.book || dayObj.bookNo, bookTitle: slot.bookTitle || dayObj.bookTitle || '',
          unit: slot.unit || '', skill: slot.skill || '',
          refLabel: slot.refLabel || '',
          spaced: slot.spacedReview || null
        };
        out[subject].push(item);
        if (slot.tier === 'world_pass') {
          out.passTotal++;
          if (subject === 'math') out.passMath++;
        }
      } else if (slot.kind === 'creative') {
        out.creative = resolveCreative(slot);
        if (slot.tier === 'world_pass') out.passTotal++;
      }
    });

    out.en.sort(function (a, b) { return a.slotNum - b.slotNum; });
    out.math.sort(function (a, b) { return a.slotNum - b.slotNum; });
    dayCache[key] = out;
    return out;
  }

  /* ---------------- day progress ---------------- */

  function getDayRec(bandId, dayNum) {
    var k = dayKeyFor(bandId, dayNum);
    if (!state.days[k]) state.days[k] = { slots: {}, creative: { done: false, doneAt: null }, completed: false, completedAt: null };
    var rec = state.days[k];
    if (!rec.slots) rec.slots = {};
    if (!rec.creative) rec.creative = { done: false, doneAt: null };
    return rec;
  }

  // Read-only view: never creates/keeps an empty day record just for rendering.
  function peekDayRec(bandId, dayNum) {
    return state.days[dayKeyFor(bandId, dayNum)] || { slots: {}, creative: { done: false, doneAt: null }, completed: false, completedAt: null };
  }

  function slotEntry(rec, slotNum) {
    return rec.slots[String(slotNum)] || null;
  }

  function missionCounts(resolved, rec) {
    var enDone = 0, enRight = 0, mathDone = 0, mathRight = 0;
    resolved.en.forEach(function (it) {
      var a = slotEntry(rec, it.slotNum);
      if (a && a.answered) { enDone++; if (a.ok) enRight++; }
    });
    resolved.math.forEach(function (it) {
      var a = slotEntry(rec, it.slotNum);
      if (a && a.answered) { mathDone++; if (a.ok) mathRight++; }
    });
    var creativeDone = !!(rec.creative && rec.creative.done);
    return {
      enDone: enDone, enRight: enRight,
      mathDone: mathDone, mathRight: mathRight,
      creativeDone: creativeDone,
      doneCount: enDone + mathDone + (creativeDone ? 1 : 0)
    };
  }

  function checkDayComplete(bandId, dayNum) {
    var resolved = resolveDay(bandId, dayNum);
    var rec = getDayRec(bandId, dayNum);
    if (!resolved || rec.completed) return 0;
    var enAll = resolved.en.length === 5 && resolved.en.every(function (it) { var a = slotEntry(rec, it.slotNum); return a && a.answered; });
    var mathAll = resolved.math.length === 5 && resolved.math.every(function (it) { var a = slotEntry(rec, it.slotNum); return a && a.answered; });
    if (!(enAll && mathAll && rec.creative && rec.creative.done)) return 0;
    rec.completed = true;
    rec.completedAt = Date.now();
    state.stats.missionsCompleted = (state.stats.missionsCompleted || 0) + 1;
    var dKey = dateKey(new Date());     // calendar day the mission was finished (for streak)
    var st = state.streaks;
    if (st.lastDate === dKey) {
      /* already counted today */
    } else if (st.lastDate === addDays(dKey, -1)) {
      st.count = (st.count || 0) + 1;
    } else {
      st.count = 1;
    }
    st.lastDate = dKey;
    st.best = Math.max(st.best || 0, st.count || 0);
    return 5; // mission complete bonus stars
  }

  /* ---------------- answers, review queue, badges ---------------- */

  function addMiss(subject, bandId, qid) {
    var key = subject + '|' + bandId + '|' + qid;
    var today = dateKey(new Date());
    var existing = state.review[key];
    if (existing) {
      existing.interval = 1;
      existing.due = addDays(today, 1);
      existing.misses = (existing.misses || 1) + 1;
      existing.lastMissAt = Date.now();
    } else {
      state.review[key] = {
        key: key, subject: subject, band: bandId, qid: qid,
        due: addDays(today, 1), interval: 1, misses: 1, addedAt: Date.now()
      };
    }
  }

  function recordAnswer(subject, bandId, q, ok, mode) {
    var today = dateKey(new Date());
    state.history.push({ d: today, ts: Date.now(), s: subject, b: bandId, q: q.id, ok: !!ok, m: mode });
    if (state.history.length > MAX_HISTORY) state.history = state.history.slice(-MAX_HISTORY);
    if (subject === 'en') {
      state.stats.enTotal++;
      if (ok) state.stats.enCorrect++;
    } else {
      state.stats.mathTotal++;
      if (ok) state.stats.mathCorrect++;
    }
    if (state.stats.bandsAnswered.indexOf(bandId) === -1) state.stats.bandsAnswered.push(bandId);
  }

  function anyDay(fn) {
    var keys = Object.keys(state.days || {});
    for (var i = 0; i < keys.length; i++) {
      if (state.days[keys[i]] && fn(state.days[keys[i]], keys[i])) return true;
    }
    return false;
  }

  function dayAllRight(rec, subject) {
    var slots = rec.slots || {};
    var keys = Object.keys(slots).filter(function (k) { return slots[k] && slots[k].subject === subject; });
    if (keys.length < 5) return false;
    return keys.every(function (k) { return slots[k].ok === true; });
  }

  function checkBadges() {
    var newly = [];
    var today = dateKey(new Date());
    BADGES.forEach(function (b) {
      if (!state.badges[b.id]) {
        var passed = false;
        try { passed = !!b.test(state); } catch (e) { passed = false; }
        if (passed) {
          state.badges[b.id] = today;
          newly.push(b);
        }
      }
    });
    return newly;
  }

  /* ---------------- flash message ---------------- */

  function flash(text) {
    var el = $('flash');
    if (!el) return;
    el.textContent = text;
    el.hidden = false;
    clearTimeout(flashTimer);
    flashTimer = setTimeout(function () { el.hidden = true; }, 6500);
  }

  /* ---------------- tabs ---------------- */

  function showTab(name, opts) {
    opts = opts || {};
    if (['mission', 'rewards', 'smart', 'parent'].indexOf(name) === -1) name = 'mission';
    activeTab = name;
    var tabs = document.querySelectorAll('.tab');
    Array.prototype.forEach.call(tabs, function (t) {
      var on = t.dataset.tab === name;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
    });
    ['mission', 'rewards', 'smart', 'parent'].forEach(function (p) {
      var el = $('panel-' + p);
      if (el) el.hidden = (p !== name);
    });
    if (opts.updateHash !== false) {
      try { history.replaceState(null, '', '#' + name); } catch (e) { /* ignore */ }
    }
    if (name === 'mission') renderMission();
    else if (name === 'rewards') renderRewards();
    else if (name === 'smart') renderSmart();
    else renderParent();
    if (opts.scroll) {
      var panel = $('panel-' + name);
      if (panel) panel.scrollIntoView({ block: 'start' });
    }
  }

  /* ---------------- header / mission rendering ---------------- */

  function renderHeader() {
    var buddy = buddyOf(state.buddy);
    var img = budImg(state.buddy);
    $('heroBuddyImg').src = img;
    $('heroBuddyImg').alt = 'Your buddy ' + buddy.name;
    $('starCountTop').textContent = state.stars;
    var nick = (state.nickname || '').trim();
    $('heroHi').textContent = nick ? 'Hi, ' + nick + '!' : 'Hi, friend!';
  }

  function syncDaySelect() {
    var sel = $('daySelect');
    if (!sel) return;
    if (sel.options.length !== DAYS_TOTAL) {
      var html = '';
      for (var i = 1; i <= DAYS_TOTAL; i++) html += '<option value="' + i + '">Day ' + pad2(i) + '</option>';
      sel.innerHTML = html;
    }
    var cur = currentDay();
    if (String(sel.value) !== String(cur)) sel.value = String(cur);
    $('dayPrev').disabled = cur <= 1;
    $('dayNext').disabled = cur >= DAYS_TOTAL;
  }

  function renderMission() {
    var buddy = buddyOf(state.buddy);
    $('buddyPhoto').src = budImg(state.buddy);
    $('buddyPhoto').alt = 'Your buddy: ' + buddy.name;
    $('buddyName').textContent = buddy.name;

    Array.prototype.forEach.call(document.querySelectorAll('#buddyGrid .buddy-chip'), function (btn) {
      btn.setAttribute('aria-pressed', btn.dataset.buddy === state.buddy ? 'true' : 'false');
    });
    Array.prototype.forEach.call(document.querySelectorAll('#bandGrid .band-btn'), function (btn) {
      btn.setAttribute('aria-pressed', btn.dataset.band === state.band ? 'true' : 'false');
    });

    var ni = $('nickInput');
    if (document.activeElement !== ni && ni.value !== state.nickname) ni.value = state.nickname;

    var now = new Date();
    $('todayLabel').textContent = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    $('streakCount').textContent = state.streaks.count || 0;
    syncDaySelect();

    var dayNum = currentDay();
    var resolved = banksLoaded ? resolveDay(state.band, dayNum) : null;
    var rec = resolved ? peekDayRec(state.band, dayNum) : null;
    $('missionLoading').hidden = !!resolved;

    var startEn = $('startEn'), startMath = $('startMath'), startCreative = $('startCreative');
    if (!resolved) {
      startEn.disabled = true; startMath.disabled = true; startCreative.disabled = true;
      $('missionProgressText').textContent = '0 / 11 done';
      $('missionFill').style.width = '0%';
      $('missionBar').setAttribute('aria-valuenow', '0');
      $('missionComplete').hidden = true;
      $('dayMeta').textContent = banksLoaded ? 'Loading day ' + pad2(dayNum) + '…' : '';
      $('mathPassNote').hidden = true;
      $('creativePreview').textContent = 'Today’s creative idea will appear here.';
      return;
    }

    var dayObj = resolved.day;
    var c = missionCounts(resolved, rec);

    // Day meta line
    var metaParts = [
      'Day ' + pad2(dayNum) + ' of 30',
      (dayNum === autoDay() ? 'today’s pick' : 'free preview day'),
      'Theme ' + dayObj.themeNo + ' · ' + dayObj.themeTitle + (dayObj.game ? ' (' + dayObj.game + ')' : ''),
      'Book ' + dayObj.bookNo + ' · ' + dayObj.bookTitle,
      '≈ ' + Math.round(dayObj.estimatedMinutes || 14) + ' min'
    ];
    $('dayMeta').textContent = metaParts.join(' · ');

    // Progress
    $('missionProgressText').textContent = c.doneCount + ' / 11 done';
    $('missionFill').style.width = (c.doneCount / 11 * 100).toFixed(1) + '%';
    $('missionBar').setAttribute('aria-valuenow', String(c.doneCount));

    function dotsHtml(items) {
      return items.map(function (it) {
        var a = slotEntry(rec, it.slotNum);
        if (!a || !a.answered) return '<span></span>';
        return a.ok ? '<span class="ok"></span>' : '<span class="oops"></span>';
      }).join('');
    }

    // English (slots 1–5)
    $('enMeta').textContent = c.enDone + ' / 5 done · ' + c.enRight + ' right';
    $('enDots').innerHTML = dotsHtml(resolved.en);
    var enStatus = $('enStatus');
    enStatus.textContent = c.enDone >= 5 ? 'Done ✓' : c.enDone > 0 ? 'In progress' : 'To do';
    enStatus.className = 'mc-status' + (c.enDone >= 5 ? ' done' : c.enDone > 0 ? ' progress' : '');
    startEn.disabled = c.enDone >= 5;
    startEn.textContent = c.enDone >= 5 ? 'English complete ✓' : c.enDone > 0 ? 'Continue English' : 'Start English';

    // Math (slots 6–10)
    $('mathMeta').textContent = c.mathDone + ' / 5 done · ' + c.mathRight + ' right';
    $('mathDots').innerHTML = dotsHtml(resolved.math);
    var mathStatus = $('mathStatus');
    mathStatus.textContent = c.mathDone >= 5 ? 'Done ✓' : c.mathDone > 0 ? 'In progress' : 'To do';
    mathStatus.className = 'mc-status' + (c.mathDone >= 5 ? ' done' : c.mathDone > 0 ? ' progress' : '');
    startMath.disabled = c.mathDone >= 5;
    startMath.textContent = c.mathDone >= 5 ? 'Math complete ✓' : c.mathDone > 0 ? 'Continue Math' : 'Start Math';
    var passNote = $('mathPassNote');
    if (resolved.passMath > 0) {
      passNote.hidden = false;
      passNote.dataset.passCount = String(resolved.passMath);
      passNote.textContent = '✨ PASS Preview: ' + resolved.passMath + (resolved.passMath === 1 ? ' activity' : ' activities') +
        ' today ' + (resolved.passMath === 1 ? 'is' : 'are') + ' a peek at a future WORLD PASS — still 100% free to play today.';
    } else {
      passNote.hidden = true;
      passNote.textContent = '';
      passNote.dataset.passCount = '0';
    }

    // Creative (slot 11)
    var cr = resolved.creative;
    $('creativePreview').textContent = cr ? cr.prompt : 'Today’s creative idea will appear here.';
    $('creativePrompt').textContent = cr ? cr.prompt : '';
    $('creativeKindNote').textContent = cr
      ? (cr.kindLabel + ' · ' + (cr.inArtStudio ? 'Open it in Art Studio or draw it right here.' : 'Try it right here — draw your answer on the pad!'))
      : '';
    var cStatus = $('creativeStatus');
    cStatus.textContent = c.creativeDone ? 'Done ✓' : 'To do';
    cStatus.className = 'mc-status' + (c.creativeDone ? ' done' : '');
    $('creativeMeta').textContent = c.creativeDone ? 'Finished! 🎉' : (cr ? cr.kindLabel : '1 fun idea');
    startCreative.textContent = c.creativeDone ? 'View Creative Activity' : 'Open Creative Activity';
    startCreative.disabled = false;
    $('creativeDone').disabled = !!c.creativeDone;

    // Celebration banner
    var banner = $('missionComplete');
    if (rec.completed) {
      banner.hidden = false;
      $('missionCompleteText').textContent = 'You finished all 11 items of Day ' + pad2(dayNum) + '! +5 bonus stars. You are on a ' +
        (state.streaks.count || 1) + '-day streak — come back tomorrow for a brand-new mission!';
      $('completeBuddyImg').src = budImg(state.buddy);
      if (!banner.dataset.confetti) {
        banner.dataset.confetti = '1';
        var colors = ['#FFB800', '#FF6B6B', '#2EC4B6', '#3F9BFF', '#B92D65', '#FFD24D'];
        var holder = banner.querySelector('.confetti');
        var html = '';
        for (var i = 0; i < 16; i++) {
          var left = (i * 6.3 + 3) % 100;
          var delay = ((i * 0.37) % 2).toFixed(2);
          var dur = (2.1 + (i % 5) * 0.28).toFixed(2);
          html += '<span style="left:' + left.toFixed(0) + '%; background:' + colors[i % colors.length] +
            '; animation-delay:' + delay + 's; animation-duration:' + dur + 's"></span>';
        }
        holder.innerHTML = html;
      }
    } else {
      banner.hidden = true;
    }

    // Reflect day/band in the document title for debugging convenience
    document.body.dataset.band = state.band;
    document.body.dataset.day = String(dayNum);
  }

  /* ---------------- rewards & certificate ---------------- */

  function renderRewards() {
    $('starCountBig').textContent = state.stars;
    $('missionsCount').textContent = state.stats.missionsCompleted || 0;
    var unlockedCount = Object.keys(state.badges).length;
    $('badgeCount').textContent = unlockedCount;

    $('badgeGrid').innerHTML = BADGES.map(function (b) {
      var isUn = !!state.badges[b.id];
      var prog = (!isUn && b.progress) ? b.progress(state) : null;
      var pct = prog ? Math.min(100, Math.round(prog[0] / prog[1] * 100)) : 0;
      var stateHtml = isUn
        ? '✓ Unlocked ' + esc(formatShortDate(state.badges[b.id]))
        : '✨ Next goal';
      var progHtml = prog
        ? '<div class="badge-prog"><i style="width:' + pct + '%"></i></div><span class="badge-prog-text">' + Math.min(prog[0], prog[1]) + ' / ' + prog[1] + '</span>'
        : '';
      return '<div class="badge ' + (isUn ? 'unlocked' : 'locked') + '" data-badge="' + b.id + '">' +
        '<img src="' + budImg(b.id) + '" alt="' + esc(b.name) + '" width="64" height="64" loading="lazy">' +
        '<span class="badge-name">' + esc(b.name) + '</span>' +
        '<span class="badge-title">' + esc(b.title) + '</span>' +
        '<span class="badge-rule">' + esc(b.desc) + '</span>' +
        '<span class="badge-state">' + stateHtml + '</span>' +
        progHtml +
        '</div>';
    }).join('');

    renderCertificate();
  }

  function starPoints(cx, cy, r) {
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var rad = (i % 2 === 0) ? r : r * 0.45;
      var ang = -Math.PI / 2 + i * Math.PI / 5;
      pts.push((cx + Math.cos(ang) * rad).toFixed(1) + ',' + (cy + Math.sin(ang) * rad).toFixed(1));
    }
    return '<polygon points="' + pts.join(' ') + '" fill="#FFC93C" stroke="#C98A00" stroke-width="3.5" stroke-linejoin="round"/>';
  }

  function buildCertificateSvg(avatarHref, fontDataUrl) {
    var buddy = buddyOf(state.buddy);
    var band = bandOf(state.band);
    var nickname = (state.nickname || '').trim() || 'My Little Learner';
    if (nickname.length > 24) nickname = nickname.slice(0, 24) + '…';
    var dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    var stars = state.stars || 0;
    var missions = state.stats.missionsCompleted || 0;
    var badges = Object.keys(state.badges).length;
    var safeName = escXml(nickname);
    var safeBuddy = escXml(buddy.name);
    var safeBand = escXml(band.full);
    var safeDate = escXml(dateStr);
    var safeHref = escXml(avatarHref);
    var JU = (fontDataUrl ? "'JuaCert', " : '') + "JuaWeb, Jua, 'Trebuchet MS', 'Segoe UI', 'Liberation Sans', sans-serif";
    var BO = "-apple-system, 'Segoe UI', Roboto, 'Liberation Sans', Arial, 'DejaVu Sans', sans-serif";
    var fontCss = fontDataUrl
      ? '<style type="text/css">@font-face{font-family:"JuaCert";src:url("' + fontDataUrl + '") format("woff");}</style>'
      : '';

    return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1000 700" width="1000" height="700" role="img" aria-label="EGGMONG My World certificate for ' + safeName + '">' +
      '<defs>' +
        fontCss +
        '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#FFF9EC"/><stop offset="0.55" stop-color="#FFF3D6"/><stop offset="1" stop-color="#E6F4FF"/>' +
        '</linearGradient>' +
        '<clipPath id="av"><circle cx="850" cy="152" r="76"/></clipPath>' +
      '</defs>' +
      '<rect x="0" y="0" width="1000" height="700" fill="url(#bg)"/>' +
      '<rect x="20" y="20" width="960" height="660" rx="36" fill="#FFFFFF" fill-opacity="0.74" stroke="#FFB800" stroke-width="8"/>' +
      '<rect x="36" y="36" width="928" height="628" rx="26" fill="none" stroke="#C98A00" stroke-width="3" stroke-dasharray="4 10" stroke-linecap="round"/>' +
      starPoints(120, 100, 26) + starPoints(932, 94, 12) + starPoints(74, 566, 14) + starPoints(62, 330, 12) +
      '<text x="160" y="92" font-family="' + JU + '" font-size="30" fill="#1E293B" letter-spacing="3">EGGMONG · MY WORLD</text>' +
      '<text x="160" y="120" font-family="' + BO + '" font-size="14" fill="#55637A" letter-spacing="2.5">PLAY · LEARN · SPEAK · CREATE</text>' +
      '<circle cx="850" cy="152" r="86" fill="#FFF4CF" stroke="#C98A00" stroke-width="5"/>' +
      '<image href="' + safeHref + '" xlink:href="' + safeHref + '" x="774" y="76" width="152" height="152" preserveAspectRatio="xMidYMin slice" clip-path="url(#av)"/>' +
      '<text x="850" y="274" text-anchor="middle" font-family="' + JU + '" font-size="24" fill="#1E293B">' + safeBuddy + '</text>' +
      '<text x="500" y="236" text-anchor="middle" font-family="' + JU + '" font-size="78" fill="#1E293B" letter-spacing="5">CERTIFICATE</text>' +
      '<text x="500" y="280" text-anchor="middle" font-family="' + JU + '" font-size="26" fill="#B92D65" letter-spacing="6">OF COMPLETION</text>' +
      '<text x="500" y="346" text-anchor="middle" font-family="' + BO + '" font-size="20" fill="#55637A">This certificate is proudly awarded to</text>' +
      '<text x="500" y="424" text-anchor="middle" font-family="' + JU + '" font-size="62" fill="#B92D65">' + safeName + '</text>' +
      '<text x="500" y="470" text-anchor="middle" font-family="' + BO + '" font-size="19" fill="#1E293B">for learning, playing, and growing with ' + safeBuddy + ' in ' + safeBand + '!</text>' +
      '<rect x="120" y="512" width="200" height="84" rx="20" fill="#FFF4CF" stroke="#E7C46A" stroke-width="2.5"/>' +
      '<text x="220" y="552" text-anchor="middle" font-family="' + JU + '" font-size="30" fill="#1E293B">' + stars + '</text>' +
      '<text x="220" y="578" text-anchor="middle" font-family="' + BO + '" font-size="13" fill="#55637A" letter-spacing="1">STARS EARNED</text>' +
      '<rect x="400" y="512" width="200" height="84" rx="20" fill="#D9F8EE" stroke="#2EC4B6" stroke-width="2.5"/>' +
      '<text x="500" y="552" text-anchor="middle" font-family="' + JU + '" font-size="30" fill="#1E293B">' + missions + '</text>' +
      '<text x="500" y="578" text-anchor="middle" font-family="' + BO + '" font-size="13" fill="#55637A" letter-spacing="1">MISSIONS DONE</text>' +
      '<rect x="680" y="512" width="200" height="84" rx="20" fill="#E3F0FF" stroke="#3F9BFF" stroke-width="2.5"/>' +
      '<text x="780" y="552" text-anchor="middle" font-family="' + JU + '" font-size="30" fill="#1E293B">' + badges + ' / 9</text>' +
      '<text x="780" y="578" text-anchor="middle" font-family="' + BO + '" font-size="13" fill="#55637A" letter-spacing="1">BUDDY BADGES</text>' +
      '<text x="120" y="640" font-family="' + BO + '" font-size="15" fill="#55637A">Awarded on ' + safeDate + '</text>' +
      '<text x="880" y="640" text-anchor="end" font-family="' + JU + '" font-size="21" fill="#1E293B">EGGMONG Team</text>' +
      '</svg>';
  }

  function renderCertificate() {
    var buddy = buddyOf(state.buddy);
    var href = budImg(state.buddy);
    $('certPreview').innerHTML = buildCertificateSvg(href);
    var nick = (state.nickname || '').trim();
    $('certNote').textContent = (nick
      ? 'Using nickname “' + nick + '” and buddy ' + buddy.name + '.'
      : 'Using no name (add a nickname if you like) and buddy ' + buddy.name + '.') +
      ' No real name is ever asked.';
  }

  function downloadCertificate() {
    var btn = $('downloadCert');
    if (btn.dataset.busy === '1') return;
    btn.dataset.busy = '1';
    var href = budImg(state.buddy);

    function toDataUrl(url, mime) {
      return fetch(url).then(function (res) {
        if (!res.ok) throw new Error('asset');
        return res.arrayBuffer();
      }).then(function (buf) {
        var bytes = new Uint8Array(buf);
        var binary = '';
        for (var i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
        return 'data:' + (mime || 'application/octet-stream') + ';base64,' + btoa(binary);
      });
    }

    Promise.all([
      fetch(href).then(function (res) {
        if (!res.ok) throw new Error('img');
        return res.arrayBuffer();
      }).then(function (buf) {
        var bytes = new Uint8Array(buf);
        var binary = '';
        for (var i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
        return 'data:image/jpeg;base64,' + btoa(binary);
      }).catch(function () { return href; }),
      toDataUrl('../../fonts/jua-latin.woff', 'font/woff').catch(function () { return ''; })
    ]).then(function (assets) {
      var avatarData = assets[0];
      var fontData = assets[1];
      var svg = '<?xml version="1.0" encoding="UTF-8"?>\n' + buildCertificateSvg(avatarData, fontData);
      var blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      var nick = (state.nickname || '').trim().replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '').toLowerCase();
      a.href = url;
      a.download = 'eggmong-my-world-certificate-' + (nick || 'my') + '.svg';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
      flash('Certificate downloaded! Share it, print it, or keep it as a keepsake.');
    }).catch(function () {
      flash('Sorry, the download did not start. Please try the Print button instead.');
    }).then(function () {
      btn.dataset.busy = '';
    });
  }

  /* ---------------- smart learning ---------------- */

  function computeAdaptive() {
    var recent = state.history.slice(-10);
    var n = recent.length;
    var band = bandOf(state.band);
    var idx = BANDS.findIndex(function (b) { return b.id === state.band; });
    if (n < 5) return { status: 'waiting', n: n, band: band };
    if (state.suggestionDismissedAt === state.history.length) return { status: 'dismissed', n: n, band: band };
    var correct = recent.filter(function (h) { return h.ok; }).length;
    var pct = Math.round(correct / n * 100);
    if (pct >= 85) {
      if (idx < BANDS.length - 1) return { status: 'harder', n: n, pct: pct, correct: correct, band: band, target: BANDS[idx + 1] };
      return { status: 'top', n: n, pct: pct, correct: correct, band: band };
    }
    if (pct < 50) {
      if (idx > 0) return { status: 'easier', n: n, pct: pct, correct: correct, band: band, target: BANDS[idx - 1] };
      return { status: 'gentle', n: n, pct: pct, correct: correct, band: band };
    }
    return { status: 'justright', n: n, pct: pct, correct: correct, band: band };
  }

  function renderAdaptive() {
    var box = $('adaptiveBox');
    var a = computeAdaptive();
    if (a.status === 'waiting') {
      box.innerHTML = '<div class="adaptive-card">' +
        '<p class="adaptive-title">Your band: ' + esc(a.band.full) + '</p>' +
        '<p class="muted">Answer 5 or more questions and we will check whether ' + esc(a.band.full) + ' still feels just right. (' + a.n + ' of 5 so far)</p>' +
        '</div>';
      return;
    }
    if (a.status === 'dismissed') {
      box.innerHTML = '<div class="adaptive-card good">' +
        '<p class="adaptive-title">You chose to stay in ' + esc(a.band.full) + '</p>' +
        '<p class="muted">No problem at all! We will check again after a few more answers.</p>' +
        '</div>';
      return;
    }

    var meter = '<div class="adaptive-meter" aria-hidden="true"><i style="width:' + a.pct + '%"></i></div>';
    var buttons = '';
    var title = '', text = '', cls = 'good';

    if (a.status === 'harder') {
      cls = 'try';
      title = 'You are ready for a fun challenge!';
      text = 'You got ' + a.pct + '% of your last ' + a.n + ' answers right in ' + a.band.full +
        '. Would you like to try ' + a.target.full + '? You can switch back any time.';
      buttons = '<div class="adaptive-actions">' +
        '<button class="btn-primary" id="applySuggestion" data-band="' + a.target.id + '" type="button">Try ' + esc(a.target.full) + '</button>' +
        '<button class="btn-ghost" id="dismissSuggestion" type="button">Stay in ' + esc(a.band.full) + '</button>' +
        '</div>';
    } else if (a.status === 'easier') {
      cls = 'try';
      title = 'Let’s make it extra cozy!';
      text = 'Your last ' + a.n + ' answers in ' + a.band.full + ' were ' + a.pct + '% right. A little practice in ' +
        a.target.full + ' might feel just right — and you can come back any time!';
      buttons = '<div class="adaptive-actions">' +
        '<button class="btn-primary" id="applySuggestion" data-band="' + a.target.id + '" type="button">Try ' + esc(a.target.full) + '</button>' +
        '<button class="btn-ghost" id="dismissSuggestion" type="button">Keep ' + esc(a.band.full) + '</button>' +
        '</div>';
    } else if (a.status === 'top') {
      title = 'Top of the tree!';
      text = 'You got ' + a.pct + '% of your last ' + a.n + ' answers right in ' + a.band.full +
        ', our highest band. Keep shining — try a Creative Activity or review a missed question for extra sparkle!';
    } else if (a.status === 'gentle') {
      cls = 'try';
      title = 'Every little step counts!';
      text = 'Your last ' + a.n + ' answers in ' + a.band.full + ' were ' + a.pct +
        '% right. Keep practicing a little each day at your own pace — ' + a.band.full + ' is our gentlest band, and you are doing great!';
    } else {
      title = 'Just right!';
      text = 'You got ' + a.pct + '% of your last ' + a.n + ' answers right in ' + a.band.full + ' — this band fits you nicely. Keep going at your own pace!';
    }

    box.innerHTML = '<div class="adaptive-card ' + cls + '" id="adaptiveCard" data-status="' + a.status + '">' +
      '<p class="adaptive-title">' + esc(title) + '</p>' +
      '<p>' + esc(text) + '</p>' +
      meter +
      '<p class="muted small">Recent accuracy: ' + a.pct + '% (' + a.correct + ' of ' + a.n + ' answers)</p>' +
      buttons +
      '</div>';
  }

  function renderSmart() {
    var items = Object.keys(state.review).map(function (k) {
      var rec = state.review[k];
      var q = banksLoaded ? findQuestion(rec.subject, rec.band, rec.qid) : null;
      return { rec: rec, q: q };
    }).sort(function (x, y) {
      return String(x.rec.due).localeCompare(String(y.rec.due)) || ((x.rec.addedAt || 0) - (y.rec.addedAt || 0));
    });

    var today = dateKey(new Date());
    var dueCount = items.filter(function (it) { return String(it.rec.due) <= today; }).length;

    $('reviewSummary').textContent = items.length + ' in review queue';
    $('reviewDueSummary').textContent = dueCount + ' due today';
    $('reviewClearedSummary').textContent = (state.stats.reviewCleared || 0) + ' graduated';

    var list = $('reviewList');
    if (!items.length) {
      list.innerHTML = '<div class="review-empty">Nothing to review yet. If a question feels tricky, it will show up here for a cozy do-over!</div>';
    } else {
      list.innerHTML = items.map(function (it) {
        var rec = it.rec;
        var subjectLabel = rec.subject === 'en' ? 'English' : 'Math';
        var band = bandOf(rec.band);
        var diff = daysBetween(today, rec.due);
        var dueLabel = diff <= 0 ? 'Due now' : 'Due in ' + diff + ' day' + (diff === 1 ? '' : 's');
        var step = rec.interval === 3 ? 2 : rec.interval >= 7 ? 3 : 1;
        var prompt = it.q ? it.q.prompt : '(question)';
        return '<div class="review-item" data-key="' + esc(rec.key) + '" data-subject="' + esc(rec.subject) + '" data-interval="' + esc(rec.interval) + '">' +
          '<div class="review-top">' +
            '<span class="chip ' + (rec.subject === 'en' ? 'chip-en' : 'chip-math') + '">' + subjectLabel + '</span>' +
            '<span class="chip chip-band">' + esc(band.label + ' ' + band.age) + '</span>' +
            '<span class="review-due' + (diff <= 0 ? ' now' : '') + '">' + esc(dueLabel) + '</span>' +
          '</div>' +
          '<p class="review-prompt">' + esc(prompt) + '</p>' +
          '<p class="review-meta">Step ' + step + ' of 3 · repeats 1 → 3 → 7 days · missed ' + (rec.misses || 1) + '×</p>' +
          '</div>';
      }).join('');
    }

    var btn = $('practiceBtn');
    btn.disabled = items.length === 0 || !banksLoaded;
    btn.textContent = '🎯 Practice Missed Questions (' + items.length + ')';
    $('practiceHint').hidden = items.length === 0;

    renderAdaptive();
  }

  /* ---------------- parent dashboard ---------------- */

  function formatPlayTimeParts(ms) {
    var sec = Math.floor((ms || 0) / 1000);
    if (sec < 60) return { val: String(sec), unit: 'sec' };
    var min = Math.floor(sec / 60);
    if (min < 60) return { val: String(min), unit: 'min' };
    return { val: Math.floor(min / 60) + ' hr ' + (min % 60), unit: 'min' };
  }

  function formatPlayTime(ms) {
    var p = formatPlayTimeParts(ms);
    return p.val + ' ' + p.unit;
  }

  // Only the number / unit nodes are touched, and only when their value really changes.
  // The unit stays in its own span so browser auto-translate keeps its translation intact.
  function updatePlayTimeDisplay() {
    var parts = formatPlayTimeParts(state.stats.playMs);
    var valEl = $('statTimeVal');
    var unitEl = $('statTimeUnit');
    if (valEl && unitEl) {
      setText(valEl, parts.val);
      setText(unitEl, parts.unit);
    } else {
      setText($('statTime'), parts.val + ' ' + parts.unit);
    }
  }

  function renderParent() {
    var st = state.stats;
    var total = st.enTotal + st.mathTotal;
    setText($('statTotal'), total);
    setText($('statBreakdown'), 'English ' + st.enTotal + ' · Math ' + st.mathTotal);
    setText($('statEn'), st.enTotal ? Math.round(st.enCorrect / st.enTotal * 100) + '% (' + st.enCorrect + '/' + st.enTotal + ')' : '—');
    setText($('statMath'), st.mathTotal ? Math.round(st.mathCorrect / st.mathTotal * 100) + '% (' + st.mathCorrect + '/' + st.mathTotal + ')' : '—');
    updatePlayTimeDisplay();
    setText($('statStreak'), (state.streaks.count || 0) + (state.streaks.count === 1 ? ' day' : ' days'));
    setText($('statStreakNote'), 'Best: ' + (state.streaks.best || 0) + (state.streaks.best === 1 ? ' day' : ' days'));
    setText($('statMissions'), st.missionsCompleted || 0);
    setText($('statBadges'), 'Badges ' + Object.keys(state.badges).length + ' of 9');
    var reviewCount = Object.keys(state.review).length;
    setText($('statReview'), reviewCount);
    setText($('statReviewNote'), 'Spaced 1 → 3 → 7 days');

    var accs = [
      { key: 'en', label: 'English', area: 'letters, sounds & words', total: st.enTotal, correct: st.enCorrect },
      { key: 'math', label: 'Math', area: 'counting & numbers', total: st.mathTotal, correct: st.mathCorrect }
    ].map(function (a) {
      a.pct = a.total ? Math.round(a.correct / a.total * 100) : null;
      return a;
    });

    // Strengths
    var strengths = accs.filter(function (a) { return a.total >= 3 && a.pct >= 80; });
    var sHtml;
    if (total === 0) {
      sHtml = '<li class="none">Play a few questions to discover your superpowers!</li>';
    } else if (!strengths.length) {
      sHtml = '<li class="none">No standout strength yet — a few more answers will show what is clicking!</li>';
    } else {
      sHtml = strengths.map(function (a) {
        return '<li><b>' + a.label + ' — ' + a.pct + '%</b> <span>(' + a.correct + ' of ' + a.total + ') · ' + a.area + '</span></li>';
      }).join('');
    }
    setHTML($('strengthsList'), sHtml);

    // Practice next
    var needs = accs.filter(function (a) { return a.total >= 2 && a.pct < 70; });
    var pHtml = needs.map(function (a) {
      return '<li><b>' + a.label + ' — ' + a.pct + '%</b> <span>(' + a.correct + ' of ' + a.total + ') · ' + a.area + '</span></li>';
    });
    var reviewPrompts = Object.keys(state.review).map(function (k) {
      var r = state.review[k];
      var q = banksLoaded ? findQuestion(r.subject, r.band, r.qid) : null;
      return { r: r, q: q };
    }).filter(function (x) { return !!x.q; }).slice(0, 3);
    reviewPrompts.forEach(function (x) {
      pHtml.push('<li>Revisit: <b>' + esc(x.q.prompt) + '</b> <span>(' + (x.r.subject === 'en' ? 'English' : 'Math') + ')</span></li>');
    });
    if (!pHtml.length) {
      pHtml.push('<li class="none">' + (total === 0 ? 'No practice spots yet — start Today\'s Mission to see them here.' : 'Nothing tricky right now — keep shining!') + '</li>');
    }
    setHTML($('practiceList'), pHtml.join(''));

    // Weekly chart
    var now = new Date();
    var days = [];
    for (var i = 6; i >= 0; i--) {
      days.push(dateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)));
    }
    var counts = {};
    state.history.forEach(function (h) { if (h && h.d) counts[h.d] = (counts[h.d] || 0) + 1; });
    var max = 1;
    days.forEach(function (d) { if ((counts[d] || 0) > max) max = counts[d] || 0; });
    var weekTotal = 0;
    var bars = days.map(function (d, idx) {
      var c = counts[d] || 0;
      weekTotal += c;
      var pct = c ? Math.max(8, Math.round(c / max * 100)) : 2;
      var isToday = idx === 6;
      var label = isToday ? 'Today' : parseKey(d).toLocaleDateString('en-US', { weekday: 'short' });
      return '<div class="bar-col' + (isToday ? ' today' : '') + '" data-date="' + d + '" data-count="' + c + '">' +
        '<span class="bar-val">' + c + '</span>' +
        '<div class="bar-track"><div class="bar-fill" style="height:' + pct + '%"></div></div>' +
        '<span class="bar-day">' + label + '</span>' +
        '</div>';
    }).join('');
    setHTML($('weeklyChart'), bars);
    var chartLabel = 'Weekly activity: ' + weekTotal + ' questions answered in the last 7 days';
    if ($('weeklyChart').getAttribute('aria-label') !== chartLabel) $('weeklyChart').setAttribute('aria-label', chartLabel);
    setText($('chartNote'), weekTotal + ' question' + (weekTotal === 1 ? '' : 's') + ' answered in the last 7 days.');
  }

  /* ---------------- quiz engine ---------------- */

  function startMissionSection(subject) {
    if (!banksLoaded) return;
    var dayNum = currentDay();
    var resolved = resolveDay(state.band, dayNum);
    if (!resolved) return;
    var rec = peekDayRec(state.band, dayNum);
    var items = [];
    (resolved[subject] || []).forEach(function (it) {
      var a = slotEntry(rec, it.slotNum);
      if (a && a.answered) return;
      var q = (a && a.qid) ? (findQuestion(subject, state.band, a.qid) || it.q) : it.q;
      items.push({
        subject: subject, bandId: state.band, q: q, reviewKey: null,
        slotNum: it.slotNum, slotId: it.slotId, tier: it.tier, role: it.role,
        themeTitle: it.themeTitle, bookTitle: it.bookTitle, refLabel: it.refLabel
      });
    });
    if (!items.length) return;
    quiz = {
      mode: 'mission', subject: subject, bandId: state.band, dayNum: dayNum,
      items: items, idx: 0, phase: 'question', correct: 0, starsEarned: 0,
      answers: [], graduated: 0, returnTab: 'mission'
    };
    openQuiz();
  }

  function startPractice() {
    if (!banksLoaded) return;
    var items = Object.keys(state.review).map(function (k) {
      var rec = state.review[k];
      var q = findQuestion(rec.subject, rec.band, rec.qid);
      return q ? { subject: rec.subject, bandId: rec.band, q: q, reviewKey: rec.key, due: rec.due } : null;
    }).filter(Boolean);
    items.sort(function (a, b) { return String(a.due).localeCompare(String(b.due)); });
    if (!items.length) return;
    quiz = {
      mode: 'practice', subject: 'mixed', bandId: state.band, dayNum: currentDay(),
      items: items, idx: 0, phase: 'question', correct: 0, starsEarned: 0,
      answers: [], graduated: 0, returnTab: 'smart'
    };
    openQuiz();
  }

  function openQuiz() {
    $('panels').hidden = true;
    $('quizWrap').hidden = false;
    renderQuiz();
    try { $('quizWrap').scrollIntoView({ block: 'start' }); } catch (e) { /* ignore */ }
  }

  function closeQuiz() {
    var back = quiz ? quiz.returnTab : activeTab;
    quiz = null;
    $('quizWrap').hidden = true;
    $('quizDone').hidden = true;
    $('quizQuestionView').hidden = false;
    $('panels').hidden = false;
    showTab(back, { updateHash: false });
    renderHeader();
    renderMission();
    renderRewards();
    renderSmart();
    renderParent();
  }

  function cancelQuizForTab() {
    if (!quiz) return;
    quiz = null;
    $('quizWrap').hidden = true;
    $('quizDone').hidden = true;
    $('quizQuestionView').hidden = false;
    $('panels').hidden = false;
  }

  function renderQuiz() {
    if (!quiz) return;
    if (quiz.idx >= quiz.items.length) { renderQuizDone(); return; }
    quiz.phase = 'question';
    var item = quiz.items[quiz.idx];
    var q = item.q;

    $('quizQuestionView').hidden = false;
    $('quizDone').hidden = true;

    var subj = $('quizSubject');
    subj.textContent = item.subject === 'en' ? 'English' : 'Math';
    subj.className = 'chip ' + (item.subject === 'en' ? 'chip-en' : 'chip-math');
    var passChip = $('quizPassChip');
    if (item.tier === 'world_pass') {
      passChip.hidden = false;
      passChip.title = 'A sneak peek at a future WORLD PASS activity — free to play today.';
    } else {
      passChip.hidden = true;
    }
    $('quizCount').textContent = 'Question ' + (quiz.idx + 1) + ' of ' + quiz.items.length;
    if (quiz.mode === 'practice') {
      $('quizKicker').textContent = 'Review practice · ' + bandLabel(item.bandId);
    } else {
      var ctx = item.subject === 'en' ? (item.themeTitle || '') : (item.bookTitle || '');
      $('quizKicker').textContent = bandLabel(item.bandId) + ' · Day ' + pad2(quiz.dayNum) +
        (item.role === 'review' ? ' · Review' : '') + (ctx ? ' · ' + ctx : '');
    }
    $('quizPrompt').textContent = q.prompt;

    // visual
    var vis = $('quizVisual');
    if (q.visual && (q.visual.type === 'count' || q.visual.type === 'letter' || q.visual.type === 'numeral')) {
      vis.hidden = false;
      if (q.visual.type === 'count') {
        var icon = q.visual.icon === 'apple' ? '🍎' : '⭐';
        var inner = '';
        for (var n = 0; n < q.visual.count; n++) inner += '<span>' + icon + '</span>';
        vis.innerHTML = '<div class="visual-count" aria-label="' + q.visual.count + ' items">' + inner + '</div>';
      } else if (q.visual.type === 'letter') {
        vis.innerHTML = '<div class="visual-letter">' + esc(String(q.visual.value)) + '</div>';
      } else {
        vis.innerHTML = '<div class="visual-numeral">' + esc(String(q.visual.value)) + '</div>';
      }
    } else {
      vis.hidden = true;
      vis.innerHTML = '';
    }

    // choices
    var choices = $('quizChoices');
    choices.innerHTML = '';
    q.choices.forEach(function (c, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'choice';
      b.dataset.idx = String(i);
      b.textContent = String(c);
      b.addEventListener('click', function () { answerCurrent(i); });
      choices.appendChild(b);
    });

    // dots
    var answered = {};
    quiz.answers.forEach(function (a) { answered[a.idx] = a.ok; });
    var dotsHtml = quiz.items.map(function (_, i) {
      if (i in answered) return '<span class="' + (answered[i] ? 'ok' : 'oops') + '"></span>';
      if (i === quiz.idx) return '<span class="now"></span>';
      return '<span></span>';
    }).join('');
    $('quizDots').innerHTML = dotsHtml;

    // reset feedback
    var fb = $('quizFeedback');
    fb.hidden = true;
    fb.className = 'quiz-feedback';
    $('quizFeedbackText').textContent = '';
    $('quizHint').textContent = '';
    $('quizHint').hidden = true;
    $('quizNext').hidden = true;
    var hear = $('quizHear');
    hear.hidden = !('speechSynthesis' in window);
    hear.disabled = !('speechSynthesis' in window);
  }

  function paintQuizFeedback(clickedIdx, ok, starsDelta, newly) {
    var item = quiz.items[quiz.idx];
    var q = item.q;
    var buttons = Array.prototype.slice.call($('quizChoices').querySelectorAll('button.choice'));
    buttons.forEach(function (btn, idx) {
      btn.disabled = true;
      if (String(q.choices[idx]) === String(q.answer)) btn.classList.add('correct');
      else if (idx === clickedIdx) btn.classList.add('wrong');
    });

    var dot = $('quizDots').children[quiz.idx];
    if (dot) dot.className = ok ? 'ok' : 'oops';

    var fb = $('quizFeedback');
    fb.hidden = false;
    fb.className = 'quiz-feedback ' + (ok ? 'ok' : 'oops');
    $('quizFeedbackText').textContent = ok
      ? (starsDelta > 0 ? 'Yes! +' + starsDelta + ' ⭐' : 'Yes! Great thinking!')
      : 'Good try! Let’s look at it together.';

    var hintText = ok
      ? (q.hint ? '💡 ' + q.hint : '')
      : ('💡 ' + (q.hint || 'The green answer is the one to remember.'));
    if (newly && newly.length) {
      hintText += (hintText ? '  ' : '') + '🏅 New badge' + (newly.length > 1 ? 's' : '') + ': ' +
        newly.map(function (b) { return b.title; }).join(', ') + '!';
    }
    $('quizHint').textContent = hintText;
    $('quizHint').hidden = !hintText;

    var next = $('quizNext');
    next.hidden = false;
    next.textContent = (quiz.idx + 1 >= quiz.items.length) ? 'Finish ✓' : 'Next →';
    try { next.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
  }

  function answerCurrent(choiceIdx) {
    if (!quiz || quiz.phase !== 'question') return;
    var item = quiz.items[quiz.idx];
    var q = item.q;
    var chosen = q.choices[choiceIdx];
    var ok = String(chosen) === String(q.answer);
    quiz.phase = 'feedback';
    quiz.answers.push({ idx: quiz.idx, ok: ok });
    if (ok) quiz.correct++;

    var starsDelta = 0;

    if (quiz.mode === 'mission') {
      var rec = getDayRec(quiz.bandId, quiz.dayNum);
      var key = String(item.slotNum);
      if (!rec.slots[key] || !rec.slots[key].answered) {
        rec.slots[key] = { answered: true, ok: ok, qid: q.id, subject: item.subject };
        if (ok) starsDelta += 1;
        if (!ok) addMiss(item.subject, quiz.bandId, q.id);
        var resolved = resolveDay(quiz.bandId, quiz.dayNum);
        var secItems = item.subject === 'en' ? resolved.en : resolved.math;
        var doneN = secItems.filter(function (it) { var a = slotEntry(rec, it.slotNum); return a && a.answered; }).length;
        if (doneN === secItems.length) starsDelta += 2; // section complete bonus
        starsDelta += checkDayComplete(quiz.bandId, quiz.dayNum); // +5 for full mission
      }
    } else {
      var rv = state.review[item.reviewKey];
      if (rv) {
        if (ok) {
          starsDelta += 1;
          state.stats.reviewEverCorrect = true;
          if (rv.interval >= 7) {
            delete state.review[item.reviewKey];
            state.stats.reviewCleared = (state.stats.reviewCleared || 0) + 1;
            quiz.graduated++;
          } else {
            rv.interval = rv.interval === 1 ? 3 : 7;
            rv.due = addDays(dateKey(new Date()), rv.interval);
            rv.lastCorrectAt = Date.now();
          }
        } else {
          rv.interval = 1;
          rv.due = addDays(dateKey(new Date()), 1);
          rv.misses = (rv.misses || 1) + 1;
        }
      }
    }

    if (starsDelta) state.stars += starsDelta;
    quiz.starsEarned += starsDelta;

    recordAnswer(item.subject, item.bandId, q, ok, quiz.mode);
    var newly = checkBadges();
    save();

    // keep the hidden panels fresh
    renderHeader();
    renderMission();
    renderRewards();
    renderSmart();
    renderParent();

    paintQuizFeedback(choiceIdx, ok, starsDelta, newly);
  }

  function renderQuizDone() {
    $('quizQuestionView').hidden = true;
    $('quizDone').hidden = false;
    var total = quiz.items.length;
    var emoji = '🎉', title = '', text = '', btn = '';
    if (quiz.mode === 'mission') {
      var subj = quiz.subject === 'en' ? 'English' : 'Math';
      var rec = getDayRec(quiz.bandId, quiz.dayNum);
      title = subj + ' done!';
      text = 'You got ' + quiz.correct + ' of ' + total + ' right in this round and earned ' + quiz.starsEarned + ' stars.';
      if (rec.completed) {
        emoji = '🏆';
        title = subj + ' done — Mission Complete!';
        text += ' 🎉 You finished all 11 of Day ' + pad2(quiz.dayNum) + '’s mission items! +5 bonus stars are in!';
      }
      btn = 'Back to Today’s Mission';
    } else {
      emoji = quiz.correct === total ? '🌟' : '🌱';
      title = 'Review practice complete!';
      text = 'You got ' + quiz.correct + ' of ' + total + ' right and earned ' + quiz.starsEarned + ' stars.';
      if (quiz.graduated) text += ' ' + quiz.graduated + ' question' + (quiz.graduated > 1 ? 's' : '') + ' graduated from the review queue!';
      btn = 'Back to Smart Learning';
    }
    $('quizDoneEmoji').textContent = emoji;
    $('quizDoneTitle').textContent = title;
    $('quizDoneText').textContent = text;
    $('quizDoneBtn').textContent = btn;
  }

  function speakCurrent() {
    if (!quiz) return;
    var item = quiz.items[quiz.idx];
    if (!item) return;
    try {
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(item.q.speech || item.q.prompt);
      u.lang = 'en-US';
      u.rate = 0.92;
      u.pitch = 1.05;
      window.speechSynthesis.speak(u);
    } catch (e) { /* voices may be unavailable */ }
  }

  /* ---------------- buddy, band, day, nickname ---------------- */

  function buildBuddyGrid() {
    var grid = $('buddyGrid');
    grid.innerHTML = BUDDIES.map(function (b) {
      return '<button class="buddy-chip" type="button" data-buddy="' + b.id + '" aria-pressed="false" aria-label="Pick ' + esc(b.name) + '">' +
        '<img src="' + budImg(b.id) + '" width="48" height="48" alt="" loading="lazy">' +
        '<span class="buddy-name">' + esc(b.name) + '</span></button>';
    }).join('');
    grid.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.buddy-chip') : null;
      if (btn) pickBuddy(btn.dataset.buddy);
    });
  }

  function pickBuddy(id) {
    if (!BUDDIES.some(function (b) { return b.id === id; })) return;
    if (state.buddy === id) return;
    state.buddy = id;
    save();
    renderHeader();
    renderMission();
    renderRewards();
    renderParent();
    flash('Buddy set to ' + buddyOf(id).name + '!');
  }

  function buildBandGrid() {
    var grid = $('bandGrid');
    grid.innerHTML = BANDS.map(function (b) {
      return '<button class="band-btn" type="button" data-band="' + b.id + '" aria-pressed="false">' +
        '<span class="band-name">' + esc(b.label) + '</span>' +
        '<span class="band-age">' + esc(b.age) + '</span></button>';
    }).join('');
    grid.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.band-btn') : null;
      if (btn) setBand(btn.dataset.band);
    });
  }

  function setBand(id) {
    if (!BANDS.some(function (b) { return b.id === id; })) return;
    if (state.band === id) return;
    if (quiz) cancelQuizForTab();
    state.band = id;
    save();
    if (BAND_FILES[id]) {
      renderAll();
      flash('Age band set to ' + bandLabel(id) + '. Today’s mission was picked just for this band!');
      return;
    }
    renderHeader();
    renderMission();
    ensureBandFile(id).then(function () {
      document.body.dataset[READY_FLAG] = '1';
      renderAll();
      flash('Age band set to ' + bandLabel(id) + '. Today’s mission was picked just for this band!');
    }).catch(function () {
      document.body.dataset[READY_FLAG] = 'error';
      $('loadError').hidden = false;
      renderMission();
    });
  }

  function setDay(n) {
    n = Math.max(1, Math.min(DAYS_TOTAL, Math.floor(Number(n) || 1)));
    if (quiz) cancelQuizForTab();
    state.day = n;
    save();
    renderMission();
    renderSmart();
    renderParent();
    flash('Day ' + pad2(n) + ' of 30 is ready' + (n === autoDay() ? ' — that’s today’s pick!' : ' (preview day).'));
  }

  function applySuggestion(targetBand) {
    if (!BANDS.some(function (b) { return b.id === targetBand; })) return;
    if (quiz) cancelQuizForTab();
    state.band = targetBand;
    state.suggestionDismissedAt = state.history.length;
    save();
    var done = function () {
      document.body.dataset[READY_FLAG] = '1';
      renderHeader();
      renderMission();
      renderRewards();
      renderSmart();
      renderParent();
      showTab('mission', { updateHash: true });
      flash('Welcome to ' + bandLabel(targetBand) + '! Your new mission is ready below.');
      try { $('missionGrid').scrollIntoView({ block: 'start' }); } catch (e) { /* ignore */ }
    };
    if (BAND_FILES[targetBand]) done();
    else ensureBandFile(targetBand).then(done).catch(function () {
      document.body.dataset[READY_FLAG] = 'error';
      $('loadError').hidden = false;
      renderMission();
    });
  }

  function dismissSuggestion() {
    state.suggestionDismissedAt = state.history.length;
    save();
    renderSmart();
  }

  /* ---------------- creative canvas ---------------- */

  function buildSwatches() {
    var box = $('swatches');
    box.innerHTML = SWATCH_COLORS.map(function (c, i) {
      return '<button class="swatch" type="button" data-color="' + c + '" aria-pressed="' + (i === 0 ? 'true' : 'false') + '" aria-label="Brush color ' + (i + 1) + '" style="background:' + c + '"></button>';
    }).join('');
    box.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.swatch') : null;
      if (!b) return;
      brushColor = b.dataset.color;
      Array.prototype.forEach.call(box.querySelectorAll('.swatch'), function (s) {
        s.setAttribute('aria-pressed', s === b ? 'true' : 'false');
      });
    });
  }

  function initCanvas() {
    var canvas = $('drawCanvas');
    var ctx = canvas.getContext('2d');
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    function pos(e) {
      var r = canvas.getBoundingClientRect();
      return {
        x: (e.clientX - r.left) * (canvas.width / r.width),
        y: (e.clientY - r.top) * (canvas.height / r.height)
      };
    }

    canvas.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      drawing = true;
      lastPt = pos(e);
      ctx.fillStyle = brushColor;
      ctx.beginPath();
      ctx.arc(lastPt.x, lastPt.y, 4, 0, Math.PI * 2);
      ctx.fill();
      strokeCount++;
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!drawing) return;
      var p = pos(e);
      ctx.strokeStyle = brushColor;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(lastPt.x, lastPt.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      lastPt = p;
    });
    var end = function () { drawing = false; lastPt = null; };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);

    $('creativeClear').addEventListener('click', function () {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      strokeCount = 0;
    });
    $('startCreative').addEventListener('click', function () {
      var card = $('creativeCard');
      card.hidden = false;
      try { card.scrollIntoView({ block: 'start' }); } catch (e) { /* ignore */ }
    });
    $('creativeClose').addEventListener('click', function () { $('creativeCard').hidden = true; });
    $('creativeDone').addEventListener('click', finishCreative);
  }

  function finishCreative() {
    if (!banksLoaded) return;
    var dayNum = currentDay();
    var resolved = resolveDay(state.band, dayNum);
    if (!resolved) return;
    var rec = getDayRec(state.band, dayNum);
    if (rec.creative.done) { flash('This creative activity is already done for today — nice work!'); return; }
    if (strokeCount < 1) { flash('Draw something first, then tap “I did it!”'); return; }
    rec.creative.done = true;
    rec.creative.doneAt = Date.now();
    var delta = 3;
    state.stars += 3;
    var bonus = checkDayComplete(state.band, dayNum);
    if (bonus) { state.stars += bonus; delta += bonus; }
    var newly = checkBadges();
    save();
    renderHeader();
    renderMission();
    renderRewards();
    renderSmart();
    renderParent();
    flash('🎨 Creative done! +' + delta + ' ⭐' + (newly.length ? ' · New badge: ' + newly.map(function (b) { return b.title; }).join(', ') + '!' : ''));
    try { $('missionComplete').scrollIntoView({ block: 'nearest' }); } catch (e) { /* ignore */ }
  }

  /* ---------------- reset ---------------- */

  function openResetDialog() {
    $('resetDialog').hidden = false;
    try { $('cancelReset').focus(); } catch (e) { /* ignore */ }
  }

  function closeResetDialog() {
    $('resetDialog').hidden = true;
  }

  function resetProgress() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
    state = defaultState();
    if (quiz) { quiz = null; $('quizWrap').hidden = true; $('quizDone').hidden = true; $('quizQuestionView').hidden = false; $('panels').hidden = false; }
    closeResetDialog();
    // wipe the drawing too
    try {
      var canvas = $('drawCanvas');
      canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
    } catch (e) { /* ignore */ }
    strokeCount = 0;
    $('creativeCard').hidden = true;
    save();
    renderHeader();
    renderMission();
    renderRewards();
    renderSmart();
    renderParent();
    showTab('parent', { updateHash: false });
    flash('Progress reset. Everything starts fresh on this device.');
  }

  /* ---------------- play time (while tab is active) ---------------- */

  function addPlayTime(force) {
    if (!force && document.visibilityState !== 'visible') { lastActiveAt = Date.now(); return; }
    var now = Date.now();
    var delta = Math.min(Math.max(now - lastActiveAt, 0), 60000);
    lastActiveAt = now;
    if (delta > 0) state.stats.playMs = (state.stats.playMs || 0) + delta;
  }

  function startPlayClock() {
    lastActiveAt = Date.now();
    setInterval(function () {
      if (document.visibilityState !== 'visible') return;
      addPlayTime();
      save();
      if (activeTab === 'parent' && !quiz) updatePlayTimeDisplay();
    }, 1000);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') lastActiveAt = Date.now();
      else { addPlayTime(true); save(); }
    });
    window.addEventListener('pagehide', function () { addPlayTime(true); save(); });
  }

  /* ---------------- render everything ---------------- */

  function renderAll() {
    renderHeader();
    renderMission();
    renderRewards();
    renderSmart();
    renderParent();
  }

  /* ---------------- events & init ---------------- */

  function bindEvents() {
    // tabs
    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (t) {
      t.addEventListener('click', function () {
        cancelQuizForTab();
        showTab(t.dataset.tab);
      });
      t.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
        var cur = tabs.indexOf(t);
        var next = tabs[(cur + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        try { next.focus(); } catch (err) { /* ignore */ }
        cancelQuizForTab();
        showTab(next.dataset.tab);
      });
    });

    // nickname
    $('nickInput').addEventListener('input', function (e) {
      var v = String(e.target.value || '').slice(0, 16);
      if (v !== e.target.value) e.target.value = v;
      state.nickname = v;
      save();
      renderHeader();
      renderRewards();
    });

    // day navigation
    $('dayPrev').addEventListener('click', function () { setDay(currentDay() - 1); });
    $('dayNext').addEventListener('click', function () { setDay(currentDay() + 1); });
    $('daySelect').addEventListener('change', function (e) { setDay(e.target.value); });

    // mission buttons
    $('startEn').addEventListener('click', function () { startMissionSection('en'); });
    $('startMath').addEventListener('click', function () { startMissionSection('math'); });
    $('retryLoad').addEventListener('click', function () { loadAll(); });

    // quiz controls
    $('quizClose').addEventListener('click', closeQuiz);
    $('quizNext').addEventListener('click', function () {
      if (!quiz) return;
      quiz.idx++;
      if (quiz.idx >= quiz.items.length) renderQuizDone();
      else renderQuiz();
    });
    $('quizDoneBtn').addEventListener('click', closeQuiz);
    $('quizHear').addEventListener('click', speakCurrent);

    // smart learning
    $('practiceBtn').addEventListener('click', startPractice);
    $('adaptiveBox').addEventListener('click', function (e) {
      var target = e.target.closest ? e.target.closest('button') : null;
      if (!target) return;
      if (target.id === 'applySuggestion') applySuggestion(target.dataset.band);
      else if (target.id === 'dismissSuggestion') dismissSuggestion();
    });

    // rewards
    $('downloadCert').addEventListener('click', downloadCertificate);
    $('printCert').addEventListener('click', function () {
      $('printArea').innerHTML = buildCertificateSvg(budImg(state.buddy));
      document.body.classList.add('printing-cert');
      var cleanup = function () {
        document.body.classList.remove('printing-cert');
        $('printArea').innerHTML = '';
      };
      window.addEventListener('afterprint', cleanup, { once: true });
      setTimeout(function () {
        try { window.print(); } catch (e) { /* ignore */ }
        setTimeout(cleanup, 1200);
      }, 60);
    });

    // reset dialog
    $('resetBtn').addEventListener('click', openResetDialog);
    $('cancelReset').addEventListener('click', closeResetDialog);
    $('confirmReset').addEventListener('click', resetProgress);
    $('resetDialog').addEventListener('click', function (e) {
      if (e.target === $('resetDialog')) closeResetDialog();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !$('resetDialog').hidden) closeResetDialog();
    });
  }

  function init() {
    state = loadState();
    buildBuddyGrid();
    buildBandGrid();
    buildSwatches();
    initCanvas();
    bindEvents();

    renderHeader();
    renderAll();

    var hash = (location.hash || '').replace('#', '');
    showTab(['mission', 'rewards', 'smart', 'parent'].indexOf(hash) !== -1 ? hash : 'mission', { updateHash: false });

    startPlayClock();
    loadAll();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
