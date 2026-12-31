/* ============================================================
   EGGMONG Play Feed — staging prototype behaviour (2026-12-30)
   ------------------------------------------------------------
   - Builds the 8 game cards + 1 end card from feed-cards.js
   - Exploring (scroll-snap) and playing (full-screen iframe layer)
     are separate; Back to Feed returns to the exact card.
   - Sound is always off in the feed. No autoplay, no auto-advance.
   - Grown-up timer: Off / 10 / 20 / 30 min, saved on this device.
   ============================================================ */
(function () {
  "use strict";

  var DATA = window.EGGMONG_PLAY_FEED;
  if (!DATA || !DATA.cards || !DATA.cards.length) return;

  var CARDS = DATA.cards;
  var COUNT = CARDS.length;     // 8 game cards
  var END_INDEX = COUNT;        // 9th slide = end card

  var MIN_KEY = "eggmong_play_minutes";
  var START_KEY = "eggmong_play_started_at";
  var ALLOWED_MINUTES = [0, 10, 20, 30];

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function readStore(store, key) {
    try { return window[store].getItem(key); } catch (e) { return null; }
  }
  function writeStore(store, key, val) {
    try {
      if (val === null) window[store].removeItem(key);
      else window[store].setItem(key, val);
    } catch (e) { /* storage blocked: the feed still works */ }
  }

  var feed = $("feed");
  var topbar = document.querySelector(".topbar");
  var soundChip = $("soundChip");
  var grownupBtn = $("grownupBtn");
  var player = $("player");
  var backToFeed = $("backToFeed");
  var playerTitle = $("playerTitle");
  var playerMenuBtn = $("playerMenuBtn");
  var gameFrame = $("gameFrame");
  var playerSheet = $("playerSheet");
  var playerSheetTitle = $("playerSheetTitle");
  var playAgainBtn = $("playAgainBtn");
  var nextGameBtn = $("nextGameBtn");
  var closePlayerSheetBtn = $("closePlayerSheet");
  var grownupSheet = $("grownupSheet");
  var timerNote = $("timerNote");
  var grownupDone = $("grownupDone");
  var breakScreen = $("breakScreen");
  var breakActions = $("breakActions");
  var imDoneBtn = $("imDoneBtn");
  var gatePanel = $("gatePanel");
  var gateQuestion = $("gateQuestion");
  var gateOptions = $("gateOptions");
  var gateHint = $("gateHint");
  var toastEl = $("toast");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  var state = {
    index: 0,            // slide at the top of the feed (0..END_INDEX)
    playing: false,
    playingIndex: -1,    // card whose game is in the play layer
    menuOpen: false,
    grownupOpen: false,
    breakActive: false
  };

  var playBtns = [];
  var timerChips = [];

  /* ---------------- build the feed from feed-cards.js ---------------- */

  function slideHTML(c, i) {
    var dots = "";
    for (var d = 0; d < COUNT; d++) dots += '<span class="dot' + (d === i ? " on" : "") + '"></span>';
    var loading = i === 0 ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';
    return '<div class="slide-inner">' +
        '<div class="card-art">' +
          '<img class="shot' + (c.wide ? ' shot-wide' : '') + '" src="' + esc(c.shot) + '" width="' + (c.wide ? 1280 : 390) + '" height="' + (c.wide ? 720 : 844) + '" alt="' + esc(c.shotAlt) + '" ' + loading + ' decoding="async" draggable="false">' +
          '<img class="char" src="' + esc(c.char) + '" width="74" height="74" alt="" loading="lazy" decoding="async" draggable="false">' +
          '<span class="timer-chip" hidden><svg class="ico" aria-hidden="true"><use href="#i-clock"/></svg><span class="timer-text"></span></span>' +
        '</div>' +
        '<div class="card-copy">' +
          '<p class="card-caption">' + esc(c.caption) + '</p>' +
          '<h2 class="card-title">' + esc(c.title) + '</h2>' +
          '<p class="card-desc">' + esc(c.desc) + '</p>' +
        '</div>' +
        '<div class="play-block">' +
          '<button class="play-btn" type="button" data-index="' + i + '" aria-label="Play ' + esc(c.title) + '">' +
            '<svg class="ico" aria-hidden="true"><use href="#i-play"/></svg><span>Play Now</span>' +
          '</button>' +
        '</div>' +
        '<div class="foot-row" aria-hidden="true">' +
          '<span class="dots">' + dots + '</span>' +
          '<span class="counter">' + (i + 1) + ' / ' + COUNT + '</span>' +
        '</div>' +
      '</div>';
  }

  function endHTML() {
    var items = "";
    for (var i = 0; i < COUNT; i++) {
      var c = CARDS[i];
      items += '<li><button class="end-item" type="button" data-jump="' + i + '">' +
        '<img src="' + esc(c.char) + '" width="32" height="32" alt="" loading="lazy" decoding="async">' +
        '<span>' + esc(c.title) + '</span></button></li>';
    }
    return '<div class="end-inner">' +
        '<div class="end-badge" aria-hidden="true"><svg class="ico"><use href="#i-star"/></svg></div>' +
        '<p class="end-kicker">END OF THE FEED</p>' +
        '<h2 class="end-title">You explored all ' + COUNT + ' games!</h2>' +
        '<p class="end-sub">Pick a game to play again, or browse all EGGMONG games.</p>' +
        '<ul class="end-list">' + items + '</ul>' +
        '<div class="end-actions">' +
          '<a class="btn-big gold" href="/#home-games"><svg class="ico" aria-hidden="true"><use href="#i-grid"/></svg><span>Browse Games</span></a>' +
          '<button id="backToTop" class="btn-big" type="button"><svg class="ico" aria-hidden="true"><use href="#i-up"/></svg><span>Back to Top</span></button>' +
        '</div>' +
        '<div class="end-foot" aria-hidden="true">' + COUNT + ' / ' + COUNT + ' explored</div>' +
      '</div>';
  }

  function build() {
    var html = "";
    for (var i = 0; i < COUNT; i++) {
      var c = CARDS[i];
      html += '<section class="slide" role="group" aria-roledescription="slide" ' +
        'aria-label="' + (i + 1) + ' of ' + COUNT + ': ' + esc(c.title) + '" ' +
        'data-index="' + i + '" data-game="' + esc(c.id) + '" data-theme="' + esc(c.theme) + '">' +
        slideHTML(c, i) + '</section>';
    }
    html += '<section class="slide slide-end" role="group" aria-roledescription="slide" ' +
      'aria-label="End of the feed: you explored all ' + COUNT + ' games" data-index="' + END_INDEX + '">' +
      endHTML() + '</section>';

    feed.insertAdjacentHTML("beforeend", html);
    playBtns = Array.prototype.slice.call(feed.querySelectorAll(".play-btn"));
    timerChips = Array.prototype.slice.call(feed.querySelectorAll(".timer-chip"));
    feed.setAttribute("data-index", "0");
  }

  /* ---------------- exploring: scroll-snap position ---------------- */

  function goToSlide(i, smooth) {
    if (i < 0) i = 0;
    if (i > END_INDEX) i = END_INDEX;
    var behavior = (smooth && !reduceMotion.matches) ? "smooth" : "auto";
    feed.scrollTo({ top: i * feed.clientHeight, behavior: behavior });
    state.index = i;
    feed.setAttribute("data-index", String(i));
  }

  function onFeedScroll() {
    var h = feed.clientHeight;
    if (!h) return;
    var i = Math.round(feed.scrollTop / h);
    if (i < 0) i = 0;
    if (i > END_INDEX) i = END_INDEX;
    if (i !== state.index) {
      state.index = i;
      feed.setAttribute("data-index", String(i));
    }
  }

  function focusPlayBtn(i, delay) {
    var run = function () {
      if (state.playing || state.breakActive) return;
      var b = feed.querySelector('.slide[data-index="' + i + '"] .play-btn');
      if (b) b.focus({ preventScroll: true });
    };
    if (delay) setTimeout(run, delay); else run();
  }

  function restoreScroll(i) {
    var top = i * feed.clientHeight;
    feed.scrollTop = top;
    feed.setAttribute("data-index", String(i));
    requestAnimationFrame(function () {
      if (Math.abs(feed.scrollTop - top) > 1) feed.scrollTop = top;
    });
  }

  function jumpToCard(i) {
    goToSlide(i, false);
    focusPlayBtn(i, 0);
  }

  /* ---------------- locks: what is reachable right now ---------------- */

  function applyLocks() {
    var feedLocked = state.playing || state.breakActive;
    feed.classList.toggle("is-locked", feedLocked);
    if (feedLocked) feed.setAttribute("aria-hidden", "true");
    else feed.removeAttribute("aria-hidden");
    feed.inert = feedLocked || state.grownupOpen;
    topbar.inert = state.breakActive || state.grownupOpen || state.playing || state.menuOpen;
    player.inert = state.breakActive || state.menuOpen;
  }

  /* ---------------- playing: full-screen layer over the feed ---------------- */

  function playGame(i) {
    if (state.playing || state.breakActive) return;
    var card = CARDS[i];
    if (!card) return;
    state.playingIndex = i;
    state.playing = true;
    playerTitle.textContent = card.title;
    playerSheetTitle.textContent = card.title;
    gameFrame.title = card.title + " game";
    nextGameBtn.hidden = i >= COUNT - 1;
    player.hidden = false;
    backToFeed.focus({ preventScroll: true });
    applyLocks();
    gameFrame.src = card.url;
  }

  function closePlayer() {
    if (!state.playing) return;
    closePlayerSheet(true);
    state.playing = false;
    player.hidden = true;
    gameFrame.src = "about:blank";
    var i = state.playingIndex;
    state.index = i;
    applyLocks();
    restoreScroll(i);
    focusPlayBtn(i, 0);
  }

  function openPlayerSheet() {
    if (!state.playing || state.menuOpen) return;
    state.menuOpen = true;
    playerSheet.hidden = false;
    playerMenuBtn.setAttribute("aria-expanded", "true");
    playAgainBtn.focus({ preventScroll: true });
    applyLocks();
  }

  function closePlayerSheet(skipFocus) {
    if (!state.menuOpen) return;
    state.menuOpen = false;
    playerSheet.hidden = true;
    playerMenuBtn.setAttribute("aria-expanded", "false");
    applyLocks();
    if (!skipFocus && state.playing) playerMenuBtn.focus({ preventScroll: true });
  }

  function reloadGame() {
    if (!state.playing) return;
    var card = CARDS[state.playingIndex];
    closePlayerSheet(true);
    gameFrame.src = "about:blank";
    setTimeout(function () {
      if (state.playing) gameFrame.src = card.url;
    }, 40);
    backToFeed.focus({ preventScroll: true });
  }

  function nextGame() {
    if (!state.playing) return;
    var cur = state.playingIndex;
    if (cur >= COUNT - 1) return;
    var n = cur + 1;
    var card = CARDS[n];
    state.playingIndex = n;
    state.index = n;
    feed.scrollTop = n * feed.clientHeight;
    feed.setAttribute("data-index", String(n));
    playerTitle.textContent = card.title;
    playerSheetTitle.textContent = card.title;
    gameFrame.title = card.title + " game";
    nextGameBtn.hidden = n >= COUNT - 1;
    gameFrame.src = "about:blank";
    setTimeout(function () {
      if (state.playing && state.playingIndex === n) gameFrame.src = card.url;
    }, 40);
    closePlayerSheet(true);
    backToFeed.focus({ preventScroll: true });
    showToast("Next: " + card.title);
  }

  /* ---------------- sound: always off in the feed ---------------- */

  var toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 2800);
  }

  soundChip.addEventListener("click", function () {
    showToast("Sound is off. Tap Sound On inside a game to hear it.");
  });

  /* ---------------- grown-up play time ---------------- */

  function getMinutes() {
    var v = parseInt(readStore("localStorage", MIN_KEY) || "0", 10);
    return ALLOWED_MINUTES.indexOf(v) >= 0 ? v : 0;
  }

  function getStartedAt() {
    var s = parseInt(readStore("sessionStorage", START_KEY) || "0", 10);
    if (!s || s > Date.now()) {
      s = Date.now();
      writeStore("sessionStorage", START_KEY, String(s));
    }
    return s;
  }

  function setMinutes(m) {
    if (ALLOWED_MINUTES.indexOf(m) < 0) m = 0;
    writeStore("localStorage", MIN_KEY, String(m));
    if (m > 0) writeStore("sessionStorage", START_KEY, String(Date.now()));
    else writeStore("sessionStorage", START_KEY, null);
  }

  function remainingMs() {
    var m = getMinutes();
    if (!m) return 0;
    return getStartedAt() + m * 60000 - Date.now();
  }

  function updateTimerUI() {
    var m = getMinutes();
    if (!m) {
      for (var i = 0; i < timerChips.length; i++) timerChips[i].hidden = true;
      timerNote.textContent = "No timer is set. Play never stops on its own.";
      return;
    }
    var remain = Math.max(0, remainingMs());
    var text = Math.max(1, Math.ceil(remain / 60000)) + " min left";
    for (var j = 0; j < timerChips.length; j++) {
      var t = timerChips[j].querySelector(".timer-text");
      if (t) t.textContent = text;
      timerChips[j].hidden = state.breakActive;
    }
    timerNote.textContent = "A gentle break card will appear after " + m + " min. Saved on this device only.";
  }

  function syncRadios() {
    var m = String(getMinutes());
    var radios = grownupSheet.querySelectorAll('input[name="play-minutes"]');
    Array.prototype.forEach.call(radios, function (r) { r.checked = (r.value === m); });
  }

  function tick() {
    if (state.breakActive) return;
    var m = getMinutes();
    if (!m) { updateTimerUI(); return; }
    if (remainingMs() <= 0) { showBreak(); return; }
    updateTimerUI();
  }

  function openGrownup() {
    if (state.breakActive) return;
    state.grownupOpen = true;
    syncRadios();
    updateTimerUI();
    grownupSheet.hidden = false;
    grownupBtn.setAttribute("aria-expanded", "true");
    var checked = grownupSheet.querySelector('input[name="play-minutes"]:checked');
    if (checked) checked.focus({ preventScroll: true });
    applyLocks();
  }

  function closeGrownup(focusBtn) {
    if (!state.grownupOpen) return;
    state.grownupOpen = false;
    grownupSheet.hidden = true;
    grownupBtn.setAttribute("aria-expanded", "false");
    applyLocks();
    if (focusBtn !== false) grownupBtn.focus({ preventScroll: true });
  }

  grownupBtn.addEventListener("click", openGrownup);
  grownupDone.addEventListener("click", function () { closeGrownup(true); });
  grownupSheet.addEventListener("click", function (e) {
    if (e.target === grownupSheet) closeGrownup(true);
  });
  grownupSheet.addEventListener("change", function (e) {
    var t = e.target;
    if (t && t.name === "play-minutes") {
      setMinutes(parseInt(t.value, 10));
      updateTimerUI();
    }
  });

  /* ---------------- the gentle break card ---------------- */

  var gateAnswer = 0;

  function prepareGate() {
    var a = 3 + Math.floor(Math.random() * 7);   // 3..9
    var b = 2 + Math.floor(Math.random() * 8);   // 2..9
    gateAnswer = a + b;
    gateQuestion.textContent = "Grown-ups: what is " + a + " + " + b + "?";
    var opts = [gateAnswer];
    var deltas = [-2, -1, 1, 2];
    while (opts.length < 3) {
      var d = deltas[Math.floor(Math.random() * deltas.length)];
      var v = gateAnswer + d;
      if (v > 1 && opts.indexOf(v) === -1) opts.push(v);
    }
    for (var i = opts.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = opts[i]; opts[i] = opts[j]; opts[j] = tmp;
    }
    gateOptions.innerHTML = "";
    opts.forEach(function (v) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gate-opt";
      btn.textContent = String(v);
      btn.addEventListener("click", function () { answerGate(v); });
      gateOptions.appendChild(btn);
    });
    gateHint.textContent = "";
  }

  function setPlayButtonsDisabled(disabled) {
    for (var i = 0; i < playBtns.length; i++) playBtns[i].disabled = disabled;
  }

  function showBreak() {
    if (state.breakActive) return;
    closeGrownup(false);
    closePlayerSheet(true);
    state.breakActive = true;
    breakActions.hidden = false;
    gatePanel.hidden = true;
    gateHint.textContent = "";
    breakScreen.hidden = false;
    setPlayButtonsDisabled(true);
    prepareGate();
    imDoneBtn.focus({ preventScroll: true });
    applyLocks();
    updateTimerUI();
  }

  function dismissBreak() {
    state.breakActive = false;
    breakScreen.hidden = true;
    gatePanel.hidden = true;
    breakActions.hidden = false;
    setPlayButtonsDisabled(false);
    writeStore("sessionStorage", START_KEY, String(Date.now())); // another full interval
    applyLocks();
    updateTimerUI();
    if (state.playing) backToFeed.focus({ preventScroll: true });
    else focusPlayBtn(state.index, 0);
  }

  function answerGate(v) {
    if (v === gateAnswer) {
      gateHint.textContent = "";
      dismissBreak();
    } else {
      gateHint.textContent = "Not quite. Try again.";
    }
  }

  imDoneBtn.addEventListener("click", function () {
    breakActions.hidden = true;
    gatePanel.hidden = false;
    gateHint.textContent = "Ask a grown-up to answer.";
    var first = gateOptions.querySelector(".gate-opt");
    if (first) first.focus({ preventScroll: true });
  });

  /* ---------------- events ---------------- */

  feed.addEventListener("scroll", onFeedScroll, { passive: true });

  feed.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var btn = t.closest(".play-btn");
    if (btn) {
      playGame(parseInt(btn.getAttribute("data-index"), 10));
      return;
    }
    var jump = t.closest(".end-item");
    if (jump) {
      jumpToCard(parseInt(jump.getAttribute("data-jump"), 10));
      return;
    }
    if (t.closest("#backToTop")) {
      goToSlide(0, false);
      focusPlayBtn(0, 0);
    }
  });

  backToFeed.addEventListener("click", closePlayer);
  playerMenuBtn.addEventListener("click", function () {
    if (state.menuOpen) closePlayerSheet(false);
    else openPlayerSheet();
  });
  playAgainBtn.addEventListener("click", reloadGame);
  nextGameBtn.addEventListener("click", nextGame);
  closePlayerSheetBtn.addEventListener("click", function () { closePlayerSheet(false); });
  playerSheet.addEventListener("click", function (e) {
    if (e.target === playerSheet) closePlayerSheet(false);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (state.menuOpen) { closePlayerSheet(false); e.preventDefault(); return; }
      if (state.grownupOpen) { closeGrownup(true); e.preventDefault(); return; }
      if (state.playing) { closePlayer(); e.preventDefault(); return; }
      return;
    }
    if (state.playing || state.breakActive || state.grownupOpen || state.menuOpen) return;
    var tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    var i = state.index;
    if (e.key === "ArrowDown" || e.key === "PageDown") { e.preventDefault(); goToSlide(i + 1, true); }
    else if (e.key === "ArrowUp" || e.key === "PageUp") { e.preventDefault(); goToSlide(i - 1, true); }
    else if (e.key === "Home") { e.preventDefault(); goToSlide(0, false); }
    else if (e.key === "End") { e.preventDefault(); goToSlide(END_INDEX, false); }
  });

  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) tick();
  });

  /* ---------------- start ---------------- */

  build();
  syncRadios();
  updateTimerUI();
  tick();
  setInterval(tick, 1000);
})();
