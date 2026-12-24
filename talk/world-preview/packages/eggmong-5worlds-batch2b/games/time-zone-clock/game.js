/* ============================================================
   08 · Time Zone Clock — Around the World
   Real mechanic: slide the hour on City A's clock. City B's analog clock,
   digital time and sky (dawn / day / dusk / night) move together by the real
   winter time-zone difference. Match the target time in City B to finish.
   No timer, no penalty.
   ============================================================ */
(function () {
  'use strict';

  /* Offsets in December 2026 (winter time; southern-hemisphere DST included). */
  var CITIES = {
    seoul: { city: 'Seoul', country: 'South Korea', off: 9 },
    tokyo: { city: 'Tokyo', country: 'Japan', off: 9 },
    sydney: { city: 'Sydney', country: 'Australia', off: 11 },
    bangkok: { city: 'Bangkok', country: 'Thailand', off: 7 },
    london: { city: 'London', country: 'United Kingdom', off: 0 },
    paris: { city: 'Paris', country: 'France', off: 1 },
    cairo: { city: 'Cairo', country: 'Egypt', off: 2 },
    nairobi: { city: 'Nairobi', country: 'Kenya', off: 3 },
    dubai: { city: 'Dubai', country: 'UAE', off: 4 },
    newyork: { city: 'New York', country: 'USA', off: -5 },
    losangeles: { city: 'Los Angeles', country: 'USA', off: -8 },
    honolulu: { city: 'Honolulu', country: 'USA', off: -10 },
    rio: { city: 'Rio de Janeiro', country: 'Brazil', off: -3 },
    auckland: { city: 'Auckland', country: 'New Zealand', off: 13 }
  };

  var SPECS = {
    baby: [['seoul', 'tokyo', 10], ['seoul', 'sydney', 12], ['london', 'cairo', 14], ['newyork', 'losangeles', 9], ['tokyo', 'bangkok', 8]],
    kids: [['london', 'newyork', 8], ['paris', 'seoul', 20], ['seoul', 'newyork', 9], ['dubai', 'london', 10], ['sydney', 'seoul', 15]],
    junior: [['cairo', 'newyork', 8], ['losangeles', 'london', 16], ['rio', 'paris', 21], ['nairobi', 'tokyo', 19], ['honolulu', 'sydney', 10]],
    explorer: [['seoul', 'losangeles', 9], ['sydney', 'newyork', 17], ['honolulu', 'london', 22], ['auckland', 'cairo', 7], ['losangeles', 'bangkok', 20]]
  };

  function mod24(h) { return ((h % 24) + 24) % 24; }
  function fmt(h) {
    h = mod24(h);
    var ampm = h < 12 ? 'AM' : 'PM';
    var hh = h % 12; if (hh === 0) hh = 12;
    return hh + ':00 ' + ampm;
  }
  function hourOfDay(h) {
    if (h >= 5 && h < 8) return 'dawn';
    if (h >= 8 && h < 17) return 'day';
    if (h >= 17 && h < 20) return 'dusk';
    return 'night';
  }
  var SKY_LABEL = { dawn: 'Dawn', day: 'Daytime', dusk: 'Dusk', night: 'Night' };

  function makeRound(band, i) {
    var s = SPECS[band][i];
    var A = s[0], B = s[1], targetB = s[2];
    var diff = CITIES[B].off - CITIES[A].off;
    var sol = mod24(targetB - diff);
    var ahead = diff > 0 ? diff : -diff;
    return {
      qaId: 'tzc-' + band + '-0' + (i + 1),
      a: A, b: B, targetB: targetB, sol: sol, diff: diff,
      prompt: 'Make it ' + fmt(targetB) + ' in ' + CITIES[B].city + '! Slide ' + CITIES[A].city + '’s clock.',
      hint: CITIES[A].city + ' is ' + ahead + ' hour' + (ahead === 1 ? '' : 's') + (diff >= 0 ? ' ahead of ' : ' behind ') + CITIES[B].city + '. Slide until ' + CITIES[B].city + ' shows ' + fmt(targetB) + '.'
    };
  }

  var ROUNDS = {};
  Object.keys(SPECS).forEach(function (band) {
    ROUNDS[band] = [];
    for (var i = 0; i < 5; i++) ROUNDS[band].push(makeRound(band, i));
  });

  /* ---------- SVG art ---------- */
  function skySvg(kind) {
    var sky = { dawn: ['#FFE0C2', '#FFF4E0'], day: ['#BEE6FF', '#EAF7FF'], dusk: ['#FFC9B8', '#FFEBD9'], night: ['#3A4E7A', '#6E86B8'] }[kind];
    var s = '<svg viewBox="0 0 200 110" class="tzc-sky-svg" aria-hidden="true">';
    s += '<defs><linearGradient id="tzg-' + kind + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sky[0] + '"/><stop offset="1" stop-color="' + sky[1] + '"/></linearGradient></defs>';
    s += '<rect width="200" height="110" rx="18" fill="url(#tzg-' + kind + ')"/>';
    if (kind === 'night') {
      s += '<circle cx="150" cy="34" r="18" fill="#FFE9A8"/><circle cx="142" cy="30" r="16" fill="' + sky[0] + '"/>';
      s += '<g fill="#FFFFFF"><circle cx="30" cy="24" r="2"/><circle cx="60" cy="40" r="1.6"/><circle cx="90" cy="20" r="2"/><circle cx="120" cy="50" r="1.4"/><circle cx="44" cy="58" r="1.4"/><circle cx="170" cy="60" r="1.6"/></g>';
    } else if (kind === 'day') {
      s += '<circle cx="150" cy="34" r="20" fill="#FFD54F"/><g fill="#FFFFFF"><ellipse cx="50" cy="34" rx="26" ry="11"/><ellipse cx="70" cy="28" rx="16" ry="9"/></g>';
    } else if (kind === 'dusk') {
      s += '<circle cx="150" cy="70" r="20" fill="#FFB477"/><rect y="78" width="200" height="32" fill="#FFD9B8" opacity=".6"/>';
    } else {
      s += '<circle cx="52" cy="66" r="18" fill="#FFD54F"/><circle cx="52" cy="66" r="28" fill="#FFE082" opacity=".35"/><rect y="80" width="200" height="30" fill="#FFFFFF" opacity=".4"/>';
    }
    s += '<rect y="88" width="200" height="22" fill="#8FD9A8" opacity="' + (kind === 'night' ? '.35' : '.7') + '"/>';
    s += '</svg>';
    return s;
  }
  function clockSvg(hour) {
    var ang = (hour % 12) * 30;
    var s = '<svg viewBox="0 0 120 120" class="tzc-clock-svg" aria-hidden="true">';
    s += '<circle cx="60" cy="60" r="54" fill="#FFFFFF" stroke="#DCE9F5" stroke-width="6"/>';
    for (var i = 0; i < 12; i++) {
      var a = i * 30 * Math.PI / 180;
      var x1 = 60 + Math.sin(a) * 42, y1 = 60 - Math.cos(a) * 42;
      var x2 = 60 + Math.sin(a) * 48, y2 = 60 - Math.cos(a) * 48;
      s += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="' + (i % 3 === 0 ? '#34445C' : '#B8C8DA') + '" stroke-width="' + (i % 3 === 0 ? 3 : 2) + '" stroke-linecap="round"/>';
    }
    s += '<line x1="60" y1="60" x2="60" y2="26" stroke="#34445C" stroke-width="4" stroke-linecap="round" transform="rotate(' + ang + ' 60 60)"/>';
    s += '<line x1="60" y1="60" x2="60" y2="20" stroke="#FF91B5" stroke-width="2.5" stroke-linecap="round"/>';
    s += '<circle cx="60" cy="60" r="5" fill="#34445C"/></svg>';
    return s;
  }

  function tzName(off) { return 'UTC' + (off >= 0 ? '+' : '−') + Math.abs(off); }
  function cityCard(cityId, role) {
    var c = CITIES[cityId];
    return '<div class="tzc-city" id="tzcCity-' + role + '">' +
      '<div class="tzc-sky" id="tzcSky-' + role + '"></div>' +
      '<p class="tzc-city-name">' + c.city + ' <span class="tzc-country">' + c.country + ' · ' + tzName(c.off) + '</span></p>' +
      '<div class="tzc-clock" id="tzcClock-' + role + '"></div>' +
      '<p class="tzc-time" id="tzcTime-' + role + '"></p>' +
      '<p class="tzc-daypart" id="tzcDay-' + role + '"></p>' +
      '<p class="tzc-daydiff" id="tzcShift-' + role + '"></p>' +
    '</div>';
  }

  window.W5BGame.boot({
    id: 'time-zone-clock', no: '08', world: 'world', title: 'Time Zone Clock',
    mascot: 'char-byeolsarang.jpg', mascotName: 'Byeolsarang',
    kicker: 'AROUND THE WORLD · TIME ZONES · DAY AND NIGHT',
    sub: 'Slide one city’s clock and watch a second city’s clock, sky and day change with the real time difference.',
    mascotLine: '“When the sun shines on one side of Earth, the other side is in night! Every city has its own time — its time zone.”',
    bandNotes: {
      baby: 'small time differences · no midnight wrap',
      kids: '5–14 hour differences',
      junior: 'up to 21 hours · day changes',
      explorer: 'big differences across the date line'
    },
    howTo: [
      'Read the goal: what time should it be in the second city?',
      'Slide the hour bar, or tap − and ＋, to move the first city’s clock.',
      'Both clocks, both skies and the day labels change together.',
      'When the second city shows the target time, you did it! Slide back and try other hours any time.',
      'All time-zone offsets are fixed to December 2026 winter time (daylight saving is simplified and does not change during the game).'
    ],
    factNote: 'Time zone fact: Earth turns 360° in 24 hours, so each hour the sun shines on a new 15° strip of the planet — one time zone. Offsets in this game are fixed to December 2026 winter standard/daylight time (DST simplified).',
    badge: 'Time Zone Traveler',
    completeFact: function () { return 'A time zone is one hour of Earth’s spin: cities east of you are ahead, cities west of you are behind.'; },
    rounds: function (band) { return ROUNDS[band]; },
    render: function (ctx) {
      var round = ctx.round;
      var hour = mod24(round.sol + 7);
      var solved = false;

      ctx.stage.innerHTML =
        '<div class="tzc-wrap">' +
          '<div class="tzc-target" id="tzcTarget">🎯 Goal: make it <b>' + fmt(round.targetB) + '</b> in ' + CITIES[round.b].city + '</div>' +
          '<div class="tzc-cities">' + cityCard(round.a, 'a') + cityCard(round.b, 'b') + '</div>' +
          '<div class="tzc-slider-row">' +
            '<button class="ctrl-btn tzc-step" type="button" data-step="-1" aria-label="One hour earlier">−</button>' +
            '<input class="tzc-slider" id="hourSlider" type="range" min="0" max="23" step="1" aria-label="Hour in ' + CITIES[round.a].city + '">' +
            '<button class="ctrl-btn tzc-step" type="button" data-step="1" aria-label="One hour later">＋</button>' +
          '</div>' +
          '<p class="tzc-slider-label" id="tzcSliderLabel"></p>' +
          '<p class="tzc-status" id="tzcStatus" role="status"></p>' +
          '<p class="tzc-fixed-note" id="tzcFixedNote" role="note">📅 Fixed time zones: all offsets use December 2026 winter time (standard time / daylight saving as of Dec 2026; DST simplified and not switched during the game).</p>' +
        '</div>';

      var slider = document.getElementById('hourSlider');
      var statusEl = document.getElementById('tzcStatus');
      var labelEl = document.getElementById('tzcSliderLabel');

      function hourB(h) { return mod24(h + round.diff); }
      function shiftFor(h) {
        var raw = h + round.diff;
        if (raw >= 24) return 'Next day in ' + CITIES[round.b].city;
        if (raw < 0) return 'Previous day in ' + CITIES[round.b].city;
        return 'Same day in ' + CITIES[round.b].city;
      }

      function paint() {
        var hA = hour, hB = hourB(hour);
        ['a', 'b'].forEach(function (role) {
          var h = role === 'a' ? hA : hB;
          var kind = hourOfDay(h);
          document.getElementById('tzcSky-' + role).innerHTML = skySvg(kind);
          document.getElementById('tzcClock-' + role).innerHTML = clockSvg(h);
          document.getElementById('tzcTime-' + role).textContent = fmt(h);
          document.getElementById('tzcDay-' + role).textContent = SKY_LABEL[kind];
        });
        document.getElementById('tzcShift-b').textContent = shiftFor(hour);
        slider.value = String(hour);
        labelEl.textContent = CITIES[round.a].city + ' time: ' + fmt(hA) + '  →  ' + CITIES[round.b].city + ' time: ' + fmt(hB);
        if (!solved) {
          if (hB === round.targetB) win();
          else statusEl.textContent = '';
        }
      }

      function setHour(h) {
        if (solved) return;
        hour = mod24(h);
        paint();
      }

      function win() {
        solved = true;
        statusEl.textContent = '✅ ' + CITIES[round.b].city + ' shows ' + fmt(round.targetB) + '!';
        ctx.stage.classList.add('is-done');
        ctx.sfx('correct');
        ctx.complete({ praise: fmt(round.targetB) + ' in ' + CITIES[round.b].city + '! 🕰️', delay: 1000 });
      }

      slider.addEventListener('input', function () { ctx.sfx('slide'); setHour(parseInt(slider.value, 10)); });
      Array.prototype.forEach.call(document.querySelectorAll('.tzc-step'), function (b) {
        b.addEventListener('click', function () {
          if (solved) return;
          setHour(hour + parseInt(b.getAttribute('data-step'), 10));
        });
      });

      paint();

      window.W5_QA = {
        solution: function () { return { hour: round.sol, targetB: round.targetB }; }
      };
    }
  });
})();
