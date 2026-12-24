/* EGGMONG 5 Worlds Batch 4A · 19 Life World — Plant Care Calendar
   Mechanic: assign care tokens (💧 Water, ☀️ Sunlight, 💦 Mist) to a 5-day week board so a
   potted houseplant gets just what each day's weather asks for — and no overwatering.
   Tap a token, then tap the day. Tap a day with no token selected to take a token back. */
(function () {
  'use strict';

  var WEATHER = {
    sunny: { name: 'Sunny', emoji: '☀️', need: ['sun'], tip: 'Sunny day: the plant wants sunlight!' },
    hot: { name: 'Hot', emoji: '🔥', need: ['water'], tip: 'Hot day: the plant is thirsty — give water!' },
    dry: { name: 'Dry air', emoji: '💨', need: ['mist'], tip: 'Dry air: give a gentle mist!' },
    cloudy: { name: 'Cloudy', emoji: '☁️', need: [], tip: 'Cloudy day: a rest day. The plant needs no token.' },
    rainy: { name: 'Rainy', emoji: '🌧️', need: [], tip: 'Rainy day: nature waters the plant today! No token needed.' },
    sunDry: { name: 'Sunny & dry', emoji: '☀️💨', need: ['sun', 'mist'], tip: 'Sunny AND dry air: this day needs two tokens.' },
    hotDry: { name: 'Hot & dry', emoji: '🔥💨', need: ['water', 'mist'], tip: 'Hot AND dry air: this day needs two tokens.' }
  };
  var TOKENS = [
    { id: 'water', name: 'Water', emoji: '💧' },
    { id: 'sun', name: 'Sunlight', emoji: '☀️' },
    { id: 'mist', name: 'Mist', emoji: '💦' }
  ];
  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

  var WEEKS = {
    baby: [
      ['sunny', 'hot', 'cloudy', 'sunny', 'rainy'],
      ['hot', 'cloudy', 'sunny', 'rainy', 'sunny'],
      ['sunny', 'sunny', 'hot', 'cloudy', 'hot'],
      ['rainy', 'sunny', 'dry', 'hot', 'cloudy'],
      ['hot', 'sunny', 'rainy', 'sunny', 'hot']
    ],
    kids: [
      ['sunny', 'hot', 'dry', 'rainy', 'sunny'],
      ['hot', 'sunny', 'cloudy', 'dry', 'hot'],
      ['dry', 'rainy', 'sunny', 'hot', 'sunny'],
      ['sunny', 'dry', 'hot', 'sunny', 'cloudy'],
      ['hot', 'dry', 'sunny', 'rainy', 'dry']
    ],
    junior: [
      ['sunDry', 'hot', 'cloudy', 'hotDry', 'sunny'],
      ['sunny', 'hotDry', 'dry', 'sunDry', 'rainy'],
      ['hot', 'sunDry', 'rainy', 'hotDry', 'sunny'],
      ['sunDry', 'sunny', 'hotDry', 'cloudy', 'hot'],
      ['hotDry', 'rainy', 'sunDry', 'hot', 'dry']
    ],
    explorer: [
      ['sunDry', 'hotDry', 'sunny', 'hot', 'rainy'],
      ['hotDry', 'sunDry', 'hot', 'dry', 'sunDry'],
      ['sunny', 'hotDry', 'sunDry', 'rainy', 'hotDry'],
      ['hotDry', 'cloudy', 'hotDry', 'sunny', 'sunDry'],
      ['sunDry', 'hotDry', 'dry', 'hot', 'sunDry']
    ]
  };
  var MAX_TOKENS = { baby: 1, kids: 1, junior: 2, explorer: 2 };

  function tokenById(id) {
    for (var i = 0; i < TOKENS.length; i++) if (TOKENS[i].id === id) return TOKENS[i];
    return TOKENS[0];
  }

  function buildRounds(band) {
    var weeks = WEEKS[band] || WEEKS.kids;
    return weeks.map(function (week, i) {
      return {
        qaId: 'pcc-' + band + '-0' + (i + 1),
        weather: week.slice(), max: MAX_TOKENS[band] || 1,
        prompt: 'Plan the plant\u2019s care week: give Water, Sunlight or Mist only on the days that need it, without overwatering.',
        speech: 'Plan the plant\u2019s care week. Read each day\u2019s weather. Tap a care token, then tap the day that needs it. No token on cloudy or rainy days.'
      };
    });
  }

  function render(ctx) {
    var r = ctx.round;
    var days = r.weather.map(function (w, i) {
      return { i: i, name: DAYS[i], weather: w, need: WEATHER[w].need.slice(), have: [] };
    });
    var selected = null;

    function plantSvg(done, total) {
      var flowers = '';
      for (var i = 0; i < done; i++) {
        var fx = 30 + i * 15;
        var fy = 42 - (i % 2) * 10;
        flowers += '<circle cx="' + fx + '" cy="' + fy + '" r="6.5" fill="#FFB7C9"/><circle cx="' + fx + '" cy="' + fy + '" r="2.6" fill="#FFD54F"/>';
      }
      return '<svg viewBox="0 0 120 100" aria-hidden="true">' +
        '<rect x="0" y="0" width="120" height="100" rx="20" fill="#EAF8EE"/>' +
        '<path d="M42 66h36l-4 19H46z" fill="#E8A07A"/>' +
        '<path d="M60 66V44" stroke="#6FBF7A" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M60 58q-16-6-20-22q16 2 20 22z" fill="#8BD98F"/>' +
        '<path d="M60 52q16-6 20-22q-16 2-20 22z" fill="#7BD389"/>' +
        flowers +
        (done < total ? '<text x="60" y="95" font-size="9.5" text-anchor="middle" fill="#146B44">' + (total - done) + ' care days to go</text>' : '<text x="60" y="95" font-size="10.5" text-anchor="middle" fill="#146B44">Happy plant!</text>') +
        '</svg>';
    }

    function isCareDay(d) { return d.need.length > 0; }
    function isDayDone(d) {
      if (!isCareDay(d)) return false;
      if (d.have.length !== d.need.length) return false;
      for (var i = 0; i < d.need.length; i++) if (d.have.indexOf(d.need[i]) === -1) return false;
      return true;
    }
    function allDone() { return days.filter(isCareDay).every(isDayDone); }
    function doneCount() { return days.filter(function (d) { return isDayDone(d); }).length; }
    function careTotal() { return days.filter(isCareDay).length; }

    function dayHtml(d) {
      var w = WEATHER[d.weather];
      var happy = isDayDone(d);
      var ghost = '';
      if (ctx.band === 'baby') {
        ghost = '<span class="pcc-ghost" aria-hidden="true">' + d.need.map(function (t) { return tokenById(t).emoji; }).join('') + '</span>';
      }
      return '<button class="pcc-day' + (happy ? ' is-done' : '') + '" type="button" data-day="' + d.i + '" aria-label="' + d.name + ', ' + w.name + ', ' + d.have.length + ' of ' + d.need.length + ' care tokens">' +
        '<span class="pcc-day-name">' + d.name + '</span>' +
        '<span class="pcc-weather" aria-hidden="true">' + w.emoji + '</span>' +
        '<span class="pcc-weather-name">' + ctx.esc(w.name) + '</span>' +
        '<span class="pcc-have" aria-hidden="true">' + d.have.map(function (t) { return tokenById(t).emoji; }).join('') + '</span>' +
        (d.need.length === 0 ? '<span class="pcc-rest" aria-hidden="true">rest day</span>' : '') +
        ghost +
        (happy ? '<span class="pcc-tick" aria-hidden="true">✓</span>' : '') +
      '</button>';
    }

    function trayHtml() {
      return '<div class="pcc-tokens" role="group" aria-label="Care tokens">' +
        TOKENS.map(function (t) {
          return '<button class="pcc-token pcc-token--' + t.id + (selected === t.id ? ' is-sel' : '') + '" type="button" data-token="' + t.id + '" aria-pressed="' + (selected === t.id) + '">' +
            '<span class="pcc-token-emoji" aria-hidden="true">' + t.emoji + '</span><span>' + ctx.esc(t.name) + '</span></button>';
        }).join('') +
      '</div>';
    }

    function statusText() {
      if (allDone()) return 'The plant is happy all week! Just the right care, no overwatering. 🌱';
      if (!selected) return doneCount() + ' of ' + careTotal() + ' care days done. Tap a care token, then tap the day that needs it. Tap a day to take a token back.';
      return tokenById(selected).emoji + ' ' + tokenById(selected).name + ' picked. Tap the day that needs it.';
    }

    function paint() {
      var w = document.getElementById('pccMain');
      if (w) w.innerHTML = '<div class="pcc-week" role="group" aria-label="Care week board">' + days.map(dayHtml).join('') + '</div>' + trayHtml();
      var s = document.getElementById('pccStatus'); if (s) s.textContent = statusText();
      var c = document.getElementById('pccCount'); if (c) c.textContent = doneCount() + ' / ' + careTotal();
      var pl = document.getElementById('pccPlant'); if (pl) pl.innerHTML = plantSvg(doneCount(), careTotal());
      wire();
    }

    function wire() {
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-token]'), function (b) {
        b.addEventListener('click', function () {
          if (ctx.isDone()) return;
          selected = b.getAttribute('data-token');
          ctx.sfx('tap');
          paint();
          ctx.speak(tokenById(selected).name);
        });
      });
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-day]'), function (b) {
        b.addEventListener('click', function () { tapDay(Number(b.getAttribute('data-day'))); });
      });
    }

    function tapDay(i) {
      if (ctx.isDone()) return;
      var d = days[i];
      var w = WEATHER[d.weather];
      if (!selected) {
        if (d.have.length) {
          var removed = d.have.pop();
          ctx.sfx('tap');
          paint();
          ctx.speak('Took back ' + tokenById(removed).name);
        } else {
          ctx.note('Pick a care token first (Water, Sunlight or Mist), then tap a day.');
          ctx.sfx('oops');
        }
        return;
      }
      var t = selected;
      if (d.have.indexOf(t) !== -1) { ctx.note('That day already has ' + tokenById(t).name + '.'); return; }
      if (d.have.length >= r.max) {
        ctx.oops(r.max === 1 ? 'One care token a day is enough — no overwatering! Tap the day again to take a token back.' : 'Two care tokens a day is the limit! Tap the day to take one back.');
        return;
      }
      if (d.need.indexOf(t) !== -1) {
        d.have.push(t);
        selected = null;
        ctx.sfx('pop');
        paint();
        if (allDone()) {
          ctx.complete({ praise: 'Happy plant! A perfect care week with no overwatering. 🌱', delay: 950 });
        } else {
          ctx.speak('Good! ' + tokenById(t).name + ' for ' + d.name + '.');
        }
      } else {
        ctx.oops(w.tip + ' That day does not need ' + tokenById(t).name + '.');
        var el = ctx.stage.querySelector('[data-day="' + i + '"]');
        if (el) { el.classList.add('is-shake'); window.setTimeout(function () { el.classList.remove('is-shake'); }, 400); }
      }
    }

    ctx.stage.innerHTML =
      '<div class="pcc-wrap">' +
        '<div class="pcc-plant" id="pccPlant" aria-hidden="true"></div>' +
        '<div class="pcc-head"><span class="pcc-chip">Days cared for: <b id="pccCount">0 / 5</b></span><span class="pcc-chip">🌱 Care week</span></div>' +
        '<div id="pccMain"></div>' +
        '<p class="pcc-status" id="pccStatus" role="status">' + ctx.esc(statusText()) + '</p>' +
        '<p class="pcc-note">Plants like a routine: water when the soil is dry, sunlight on sunny days and a light mist when the air is dry. Too much water can hurt roots!</p>' +
      '</div>';
    paint();

    window.W54A_QA = {
      solution: function () {
        var wrong = null;
        for (var i = 0; i < days.length && !wrong; i++) {
          var d = days[i];
          for (var t = 0; t < TOKENS.length; t++) {
            var tk = TOKENS[t].id;
            if (d.need.indexOf(tk) === -1 && d.have.indexOf(tk) === -1 && d.have.length < r.max) { wrong = { token: tk, day: d.i }; break; }
          }
        }
        return {
          days: days.map(function (d) { return { i: d.i, weather: d.weather, need: d.need.slice(), have: d.have.slice() }; }),
          max: r.max, selected: selected, done: allDone(),
          plan: days.filter(function (d) { if (!isCareDay(d) || isDayDone(d)) return false; var miss = d.need.filter(function (t) { return d.have.indexOf(t) === -1; }); return miss.length > 0; }).map(function (d) {
            var miss = d.need.filter(function (t) { return d.have.indexOf(t) === -1; });
            return { day: d.i, token: miss[0] || null };
          }),
          wrong: wrong
        };
      }
    };
  }

  window.EGG_4A_CONFIG = {
    id: 'plant-care-calendar', no: '19', world: 'life',
    title: 'Plant Care Calendar',
    kicker: 'LIFE WORLD · 19 · CARE ROUTINE',
    sub: 'Assign Water, Sunlight and Mist tokens across a 5-day week board so the houseplant gets just what each day needs — no overwatering.',
    mascot: 'char-rocco.jpg', mascotName: 'Rocco',
    mascotLine: 'Plants like a routine! Water when it is hot, sunlight when it is sunny, and a gentle mist when the air is dry.',
    howTo: [
      'Read each day\u2019s weather on the week board.',
      'Tap a care token, then tap the day that needs it. Some days need two tokens; cloudy and rainy days need none.',
      'Tap a day (with no token picked) to take a token back. Wrong tokens only wiggle and explain — no penalty.'
    ],
    bandNotes: {
      baby: '5 days · 1 token a day · ghost hints shown',
      kids: '5 days · 1 token a day · no hints',
      junior: '5 days · up to 2 tokens on combo days',
      explorer: '5 days · mostly combo days'
    },
    factNote: 'Houseplants usually need water when the top of the soil is dry. Too much water can make roots rot — that is why we do not water every day.',
    badge: 'Plant Care Planner',
    completeFact: function () { return 'You planned a whole care week: right water, right sunlight, right mist — and no overwatering!'; },
    rounds: buildRounds,
    render: render
  };

  window.W54AGame.boot(window.EGG_4A_CONFIG);
})();
