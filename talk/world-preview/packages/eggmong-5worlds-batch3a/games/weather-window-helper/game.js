/* EGGMONG 5 Worlds Batch 3A · 14 Life World — Weather Window Helper
   Mechanic: read the outdoor weather cue, set the window (open or closed) the safe way,
   and pick the right safe gear. Explorer adds a "tell a grown-up" step.
   Based on Ready.gov thunderstorm and winter weather guidance and general home safety:
   close windows in rain, snow, strong wind and thunderstorms; stay inside in a storm.
   No timer, no penalty. */
(function () {
  'use strict';
  var W = window.W53A;

  var WEATHER = {
    rain: {
      label: 'Rainy', emoji: '🌧️', sky: '#BFD9EE', window: 'close',
      cue: 'Raindrops are falling and the wind is blowing.',
      why: 'Rainy weather: close the window so the rain and wind stay outside.',
      gear: 'umbrella', gearWhy: 'An umbrella keeps you dry in the rain.'
    },
    snow: {
      label: 'Snowy', emoji: '🌨️', sky: '#E3EEF8', window: 'close',
      cue: 'Snow is falling and the air is freezing cold.',
      why: 'Snowy weather: close the window to keep the cold air out.',
      gear: 'coat', gearWhy: 'A warm coat keeps you cozy in the snow.'
    },
    wind: {
      label: 'Windy', emoji: '💨', sky: '#D8E8F2', window: 'close',
      cue: 'Strong wind is shaking the trees and blowing leaves.',
      why: 'Strong wind: close the window so things do not blow around or break.',
      gear: 'windbreaker', gearWhy: 'A windbreaker blocks the cold wind.'
    },
    sun: {
      label: 'Hot & sunny', emoji: '☀️', sky: '#FFF3C4', window: 'open',
      cue: 'The sun is shining and the room feels warm and stuffy.',
      why: 'Hot sunny day: open the window for a cool breeze.',
      gear: 'sunhat', gearWhy: 'A sun hat shades your face and head from the hot sun.'
    },
    storm: {
      label: 'Thunderstorm', emoji: '⛈️', sky: '#C9CEDC', window: 'close',
      cue: 'Thunder is rumbling and lightning is flashing across the sky.',
      why: 'Thunderstorm: close the window and stay inside — lightning and wind can be dangerous outside.',
      gear: 'stayin', gearWhy: 'When thunder roars, go indoors! Stay inside and play a quiet game.'
    }
  };

  var GEAR = {
    umbrella: { name: 'Umbrella', emoji: '☂️' },
    coat: { name: 'Warm coat', emoji: '🧥' },
    windbreaker: { name: 'Windbreaker', emoji: '🧥' },
    sunhat: { name: 'Sun hat', emoji: '👒' },
    stayin: { name: 'Stay inside', emoji: '🏠' },
    sunhatWrong: { name: 'Sun hat', emoji: '👒' },
    sunglasses: { name: 'Sunglasses', emoji: '🕶️' },
    shorts: { name: 'Shorts', emoji: '🩳' },
    sandals: { name: 'Flip-flops', emoji: '🩴' },
    scarf: { name: 'Warm scarf', emoji: '🧣' },
    swimring: { name: 'Swim ring', emoji: '🛟' }
  };

  var WRONG_REASON = {
    umbrella: 'An umbrella is for rain — not for this weather (a strong wind can even break it).',
    coat: 'A thick coat is for cold snow days.',
    windbreaker: 'A windbreaker is for a windy day.',
    sunhat: 'A sun hat is for hot sunny days.',
    stayin: 'Staying inside is the safe choice only when the weather is dangerous.',
    sunglasses: 'Sunglasses are for bright sun, not for this weather.',
    shorts: 'Shorts are for warm days, not cold weather.',
    sandals: 'Flip-flops are for warm days, not cold or wet weather.',
    scarf: 'A scarf is for cold days.',
    swimring: 'A swim ring is for the pool — not for this weather.'
  };

  var BAND_CFG = {
    baby: { types: ['rain', 'snow', 'rain', 'snow', 'rain'], options: 2 },
    kids: { types: ['rain', 'snow', 'sun', 'rain', 'snow'], options: 3 },
    junior: { types: ['rain', 'snow', 'wind', 'sun', 'wind'], options: 4 },
    explorer: { types: ['rain', 'snow', 'wind', 'sun', 'storm'], options: 4, adult: true }
  };

  var WRONG_POOL = ['sunhatWrong', 'sunglasses', 'shorts', 'sandals', 'scarf', 'swimring'];

  function buildRounds(band) {
    var cfg = BAND_CFG[band] || BAND_CFG.kids;
    var out = [];
    for (var i = 0; i < 5; i++) {
      var type = cfg.types[i % cfg.types.length];
      var w = WEATHER[type];
      var opts = [w.gear];
      var k = 0;
      while (opts.length < cfg.options && k < WRONG_POOL.length) {
        var cand = WRONG_POOL[(i * 2 + k) % WRONG_POOL.length];
        if (opts.indexOf(cand) === -1) opts.push(cand);
        k += 1;
      }
      opts = W.seededShuffle(opts, 8500 + i * 59 + band.length * 17);
      out.push({
        qaId: 'wwh-' + band + '-0' + (i + 1),
        type: type,
        options: opts,
        adult: !!cfg.adult,
        prompt: 'Look outside! Set the window the safe way and pick the right thing to take.',
        speech: w.cue + ' Should the window be open or closed? Then pick the safe thing to use.'
      });
    }
    return out;
  }

  function render(ctx) {
    var r = ctx.round;
    var w = WEATHER[r.type];
    var state = { window: w.window === 'open' ? 'close' : 'open', gear: null, adult: !r.adult, solved: false, wrongGear: 0 };

    ctx.stage.innerHTML =
      '<div class="wwh-wrap">' +
        '<div class="wwh-scene">' +
          '<div class="wwh-room">' +
            '<div class="wwh-window" id="wwhWindow" data-state="' + state.window + '">' +
              '<div class="wwh-outside" style="background:' + w.sky + '"><span class="wwh-weather" id="wwhWeather">' + w.emoji + '</span><span class="wwh-cue-out">' + ctx.esc(w.label) + '</span></div>' +
              '<div class="wwh-glass" aria-hidden="true"></div>' +
              '<div class="wwh-sash" aria-hidden="true"></div>' +
              '<svg class="wwh-frame-svg" viewBox="0 0 190 130" preserveAspectRatio="none" aria-hidden="true"><rect x="4" y="4" width="182" height="122" rx="15" fill="none" stroke="#FFFFFF" stroke-width="8"/><rect x="4" y="4" width="182" height="122" rx="15" fill="none" stroke="#DCE8F3" stroke-width="2"/></svg>' +
            '</div>' +
            '<p class="wwh-cue" id="wwhCue">' + ctx.esc(w.cue) + '</p>' +
          '</div>' +
        '</div>' +
        '<div class="wwh-checklist" id="wwhChecklist" aria-label="Helper checklist"></div>' +
        '<div class="wwh-step">' +
          '<p class="wwh-step-label">1. Window</p>' +
          '<div class="wwh-btns" role="group" aria-label="Window control">' +
            '<button class="ctrl-btn wwh-win' + (state.window === 'open' ? ' is-on' : '') + '" type="button" data-window="open" id="wwhOpenBtn">🪟 Open window</button>' +
            '<button class="ctrl-btn wwh-win' + (state.window === 'close' ? ' is-on' : '') + '" type="button" data-window="close" id="wwhCloseBtn">🚪 Close window</button>' +
          '</div>' +
        '</div>' +
        '<div class="wwh-step">' +
          '<p class="wwh-step-label">2. Pick the safe choice</p>' +
          '<div class="wwh-gear" id="wwhGear" role="group" aria-label="Safe gear choices"></div>' +
        '</div>' +
        (r.adult ? '<div class="wwh-step"><button class="ctrl-btn ctrl-btn--primary wwh-adult" type="button" id="tellAdultBtn">🙋 Tell a grown-up before you go</button></div>' : '') +
        '<p class="wwh-status" id="wwhStatus" role="status">Read the weather cue and set the window first.</p>' +
        '<p class="wwh-safety" role="note">🛡️ In real life, ask a grown-up before opening or closing a window, and never go outside during a thunderstorm.</p>' +
      '</div>';

    var winEl = document.getElementById('wwhWindow');
    var gearEl = document.getElementById('wwhGear');
    var statusEl = document.getElementById('wwhStatus');
    var checklist = document.getElementById('wwhChecklist');

    function windowOk() { return state.window === w.window; }
    function gearOk() { return state.gear === w.gear; }
    function allOk() { return windowOk() && gearOk() && state.adult; }

    function paintChecklist() {
      checklist.innerHTML =
        '<span class="wwh-check' + (windowOk() ? ' is-done' : '') + '">' + (windowOk() ? '✓ ' : '1. ') + 'Window</span>' +
        '<span class="wwh-check' + (gearOk() ? ' is-done' : '') + '">' + (gearOk() ? '✓ ' : '2. ') + 'Safe gear</span>' +
        (r.adult ? '<span class="wwh-check' + (state.adult ? ' is-done' : '') + '">' + (state.adult ? '✓ ' : '3. ') + 'Tell a grown-up</span>' : '');
      ctx.stage.setAttribute('data-window-ok', windowOk() ? 'true' : 'false');
      ctx.stage.setAttribute('data-gear-ok', gearOk() ? 'true' : 'false');
      ctx.stage.setAttribute('data-adult-ok', state.adult ? 'true' : 'false');
    }

    function paintWindow() {
      winEl.setAttribute('data-state', state.window);
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('.wwh-win'), function (b) {
        b.classList.toggle('is-on', b.getAttribute('data-window') === state.window);
        b.setAttribute('aria-pressed', b.getAttribute('data-window') === state.window ? 'true' : 'false');
      });
    }

    function paintGear() {
      var html = '';
      r.options.forEach(function (g) {
        var gg = GEAR[g];
        html += '<button class="wwh-gear-btn' + (state.gear === g ? ' is-on' : '') + '" type="button" data-gear="' + g + '" aria-pressed="' + (state.gear === g ? 'true' : 'false') + '" aria-label="' + ctx.esc(gg.name) + '">' +
          '<span class="wwh-gear-emoji" aria-hidden="true">' + gg.emoji + '</span>' +
          '<span class="wwh-gear-name">' + ctx.esc(gg.name) + '</span></button>';
      });
      gearEl.innerHTML = html;
      Array.prototype.forEach.call(gearEl.querySelectorAll('.wwh-gear-btn'), function (b) {
        b.addEventListener('click', function () { chooseGear(b.getAttribute('data-gear')); });
      });
    }

    function setWindow(v) {
      if (state.solved || ctx.isDone()) return;
      if (state.window === v) {
        ctx.note(v === 'open' ? 'The window is already open.' : 'The window is already closed.');
        return;
      }
      state.window = v;
      ctx.sfx('slide');
      paintWindow();
      paintChecklist();
      if (windowOk()) {
        ctx.note(w.why);
        statusEl.textContent = w.why;
      } else {
        ctx.oops('Check the weather outside: the window should be ' + (w.window === 'open' ? 'open' : 'closed') + ' in this weather.', true);
      }
      maybeFinish();
    }

    function chooseGear(g) {
      if (state.solved || ctx.isDone()) return;
      if (g === w.gear) {
        state.gear = g;
        ctx.sfx('pop');
        paintGear();
        paintChecklist();
        ctx.note(w.gearWhy);
        statusEl.textContent = w.gearWhy;
        maybeFinish();
      } else {
        state.wrongGear += 1;
        var b = gearEl.querySelector('.wwh-gear-btn[data-gear="' + g + '"]');
        if (b) { b.classList.add('is-wrong'); var el = b; ctx.later(function () { el.classList.remove('is-wrong'); }, 420); }
        ctx.oops('Not this time. ' + (WRONG_REASON[g] || 'Try another choice.'), true);
      }
    }

    function maybeFinish() {
      if (!allOk()) return;
      if (state.adult && r.adult && !state.told) {
        // the adult step is tapped separately; if window+gear already right the child still taps it
      }
      state.solved = true;
      statusEl.textContent = 'Great helper! The room is safe for this weather.';
      ctx.complete({ praise: 'Weather helper! You set the window and picked the safe choice. 🌦️', delay: 850 });
    }

    Array.prototype.forEach.call(ctx.stage.querySelectorAll('.wwh-win'), function (b) {
      b.addEventListener('click', function () { setWindow(b.getAttribute('data-window')); });
    });
    var adultBtn = document.getElementById('tellAdultBtn');
    if (adultBtn) adultBtn.addEventListener('click', function () {
      if (state.solved || ctx.isDone()) return;
      state.adult = true;
      ctx.sfx('tap');
      paintChecklist();
      ctx.note('Good thinking! In real life, always tell a grown-up where you are going.');
      statusEl.textContent = 'You told a grown-up. No: window, gear, grown-up.';
      maybeFinish();
    });

    paintWindow();
    paintGear();
    paintChecklist();

    window.W5_QA = {
      solution: function () {
        return { window: w.window, gear: w.gear, adult: !!r.adult, options: r.options.slice(), type: r.type };
      }
    };
  }

  window.EGG_3A_CONFIG = {
    id: 'weather-window-helper', no: '14', world: 'life',
    title: 'Weather Window Helper',
    kicker: 'LIFE WORLD · 14 · WEATHER SAFETY',
    sub: 'Read the weather outside, set the window the safe way, and pick the right thing to take.',
    mascot: 'char-byeolsarang.jpg', mascotName: 'Byeolsarang',
    mascotLine: 'Look out of the window! What is the weather doing — and what should we do?',
    howTo: [
      'Read the outdoor cue: rain, snow, wind, hot sun or a thunderstorm.',
      'Tap Open window or Close window to set it the safe way.',
      'Pick the safe choice for that weather. Explorer also tells a grown-up before heading out.'
    ],
    bandNotes: {
      baby: 'Rainy & snowy · 2 gear choices · window open/close',
      kids: 'Rain, snow & hot sun · 3 gear choices',
      junior: 'Rain, snow, wind & hot sun · 4 gear choices',
      explorer: 'Adds thunderstorm · 4 choices · "tell a grown-up" step'
    },
    factNote: 'Ready.gov: when thunder roars, go indoors; stay inside during winter storms and thunderstorms. Always ask a grown-up before opening or closing a window.',
    badge: 'Weather Helper',
    rounds: buildRounds,
    render: render
  };

  window.W53AGame.boot(window.EGG_3A_CONFIG);
})();
