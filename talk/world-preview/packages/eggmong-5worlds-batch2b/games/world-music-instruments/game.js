/* ============================================================
   06 · World Music Instruments — Around the World
   Real mechanic: listen to a mystery instrument synthesized with Web Audio
   (no audio files), tap the matching instrument card, place it on its continent
   pedestal, then echo the instrument's rhythm on four beat pads.
   No microphone, no timer, no penalty.
   ============================================================ */
(function () {
  'use strict';

  var CONTINENTS = [
    { id: 'asia', name: 'Asia' },
    { id: 'africa', name: 'Africa' },
    { id: 'south-america', name: 'South America' },
    { id: 'north-america', name: 'North America' },
    { id: 'europe', name: 'Europe' },
    { id: 'oceania', name: 'Oceania' }
  ];
  var CONTINENT_NAME = {};
  CONTINENTS.forEach(function (c) { CONTINENT_NAME[c.id] = c.name; });

  var INSTRUMENTS = {
    gayageum: {
      name: 'Gayageum', continent: 'asia', region: 'Korea',
      sound: 'a soft plucked string zither', timbre: 'pluck',
      fact: 'The gayageum is a Korean zither with 12 silk strings. It is plucked with the fingers and often played in Korean traditional music.'
    },
    djembe: {
      name: 'Djembe', continent: 'africa', region: 'West Africa',
      sound: 'a hand drum with a deep bass and a light slap', timbre: 'drum',
      fact: 'The djembe is a goblet-shaped hand drum from West Africa. Players use bare hands to make bass, tone and slap sounds.'
    },
    maracas: {
      name: 'Maracas', continent: 'south-america', region: 'Venezuela & Colombia',
      sound: 'a shaking rattle made from a gourd', timbre: 'shaker',
      fact: 'Maracas are shaking instruments filled with seeds or beads, used in the music of Venezuela, Colombia and many other Latin American places.'
    },
    didgeridoo: {
      name: 'Didgeridoo', continent: 'oceania', region: 'Australia',
      sound: 'a low buzzing drone', timbre: 'drone',
      fact: 'The didgeridoo is a long wooden wind instrument developed by Aboriginal peoples of northern Australia. Players blow with vibrating lips to make a low drone.'
    },
    bagpipes: {
      name: 'Bagpipes', continent: 'europe', region: 'Scotland',
      sound: 'a steady drone with a high melody pipe', timbre: 'reed',
      fact: 'Bagpipes push air from a bag through pipes. The Scottish Great Highland Bagpipe has three drones and a melody pipe called a chanter.'
    },
    banjo: {
      name: 'Banjo', continent: 'north-america', region: 'Appalachia, USA',
      sound: 'a bright, bouncy plucked string', timbre: 'banjo',
      fact: 'The banjo has a round body and a bright plucked sound. Its string ideas came from West African instruments brought to North America and it became famous in American folk music.'
    }
  };
  var ORDER = ['gayageum', 'djembe', 'maracas', 'didgeridoo', 'bagpipes', 'banjo'];

  var SPEC = {
    baby: { options: 3, pads: 3 },
    kids: { options: 4, pads: 4 },
    junior: { options: 6, pads: 4 },
    explorer: { options: 6, pads: 5 }
  };
  var SEQ = {
    baby: ['gayageum', 'djembe', 'maracas', 'didgeridoo', 'bagpipes'],
    kids: ['djembe', 'maracas', 'didgeridoo', 'bagpipes', 'banjo'],
    junior: ['bagpipes', 'banjo', 'gayageum', 'djembe', 'maracas'],
    explorer: ['banjo', 'gayageum', 'didgeridoo', 'djembe', 'bagpipes']
  };

  function rng(seed) {
    var s = (seed >>> 0) || 1;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function shuffle(arr, rnd) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  var PATTERNS = {
    gayageum: [0, 2, 0, 3, 1],
    djembe: [0, 1, 0, 2, 3],
    maracas: [1, 3, 1, 2, 0],
    didgeridoo: [0, 0, 2, 0, 3],
    bagpipes: [2, 0, 3, 1, 2],
    banjo: [3, 2, 3, 1, 0]
  };

  function makeRound(band, i) {
    var spec = SPEC[band];
    var target = SEQ[band][i];
    var rnd = rng(700 + band.length * 53 + (band.charCodeAt(0) || 0) * 7 + i * 97 + 1);
    var others = shuffle(ORDER.filter(function (x) { return x !== target; }), rnd);
    var options = shuffle([target].concat(others.slice(0, spec.options - 1)), rnd);
    var contSet = [];
    options.forEach(function (id) { if (contSet.indexOf(INSTRUMENTS[id].continent) === -1) contSet.push(INSTRUMENTS[id].continent); });
    var continents = shuffle(contSet, rnd);
    var rhythm = PATTERNS[target].slice(0, spec.pads);
    return {
      qaId: 'wmi-' + band + '-0' + (i + 1),
      target: target, options: options, continents: continents, rhythm: rhythm,
      prompt: 'Listen! Which instrument is playing? Tap the instrument card that matches the sound.',
      hint: 'The mystery sound is ' + INSTRUMENTS[target].sound + '. That is the ' + INSTRUMENTS[target].name + ' from ' + INSTRUMENTS[target].region + ' — tap it, then tap ' + CONTINENT_NAME[INSTRUMENTS[target].continent] + '!'
    };
  }

  var ROUNDS = {};
  Object.keys(SPEC).forEach(function (band) {
    ROUNDS[band] = [];
    for (var i = 0; i < 5; i++) ROUNDS[band].push(makeRound(band, i));
  });

  /* ---------- Web Audio synthesized instrument motifs ---------- */
  function playInstrument(id, base) {
    var W = window.W5B;
    var t0 = base || 0;
    if (id === 'gayageum') {
      [392, 523, 587, 440].forEach(function (f, i) { W.tone(f, t0 + i * 0.24, 0.55, 'triangle', 0.2); W.tone(f * 2, t0 + i * 0.24, 0.25, 'sine', 0.05); });
    } else if (id === 'djembe') {
      [0, 1, 0, 2, 0, 3].forEach(function (k, i) {
        var t = t0 + i * 0.19;
        if (k === 0) W.tone(105, t, 0.2, 'sine', 0.3);
        else if (k === 1) W.tone(220, t, 0.1, 'triangle', 0.16);
        else if (k === 2) W.tone(180, t, 0.09, 'triangle', 0.14);
        else W.tone(260, t, 0.07, 'triangle', 0.12);
      });
    } else if (id === 'maracas') {
      [0, 1, 2, 3, 4, 5].forEach(function (i) {
        var t = t0 + i * 0.16;
        for (var k = 0; k < 3; k++) W.tone(1650 + k * 140, t + k * 0.03, 0.035, 'square', 0.045);
      });
    } else if (id === 'didgeridoo') {
      W.tone(82, t0, 1.0, 'sawtooth', 0.16); W.tone(87, t0 + 0.2, 0.8, 'sawtooth', 0.1);
      W.tone(98, t0 + 1.0, 1.0, 'sawtooth', 0.16); W.tone(87, t0 + 1.2, 0.8, 'sawtooth', 0.1);
    } else if (id === 'bagpipes') {
      W.tone(294, t0, 1.9, 'sawtooth', 0.07); W.tone(147, t0, 1.9, 'sawtooth', 0.05);
      [587, 659, 587, 523, 587].forEach(function (f, i) { W.tone(f, t0 + i * 0.3, 0.28, 'square', 0.07); });
    } else if (id === 'banjo') {
      [523, 659, 784, 659, 523].forEach(function (f, i) { W.tone(f, t0 + i * 0.17, 0.22, 'triangle', 0.22); W.tone(f * 2, t0 + i * 0.17, 0.1, 'sine', 0.06); });
    }
  }
  function playPadTone(pad, base) {
    var f = [523, 587, 659, 784][pad] || 523;
    window.W5B.tone(f, base || 0, 0.18, 'triangle', 0.16);
  }

  /* ---------- SVG art ---------- */
  function instSvg(id) {
    if (id === 'gayageum') return '<svg viewBox="0 0 64 64" class="wmi-svg" aria-hidden="true"><rect x="6" y="34" width="52" height="14" rx="6" fill="#E0A974"/><g stroke="#FFFFFF" stroke-width="1.6"><line x1="10" y1="34" x2="14" y2="48"/><line x1="18" y1="34" x2="20" y2="48"/><line x1="26" y1="34" x2="27" y2="48"/><line x1="34" y1="34" x2="34" y2="48"/><line x1="42" y1="34" x2="41" y2="48"/><line x1="50" y1="34" x2="48" y2="48"/></g><circle cx="12" cy="26" r="4" fill="#FFD54F"/><circle cx="52" cy="26" r="4" fill="#FFD54F"/></svg>';
    if (id === 'djembe') return '<svg viewBox="0 0 64 64" class="wmi-svg" aria-hidden="true"><ellipse cx="32" cy="16" rx="20" ry="8" fill="#F5C78E"/><path d="M12 16c0 10 8 14 12 22l2 14h12l2-14c4-8 12-12 12-22z" fill="#C98B5A"/><path d="M20 30h24" stroke="#FFD54F" stroke-width="3"/></svg>';
    if (id === 'maracas') return '<svg viewBox="0 0 64 64" class="wmi-svg" aria-hidden="true"><g transform="rotate(-25 26 32)"><ellipse cx="26" cy="22" rx="11" ry="14" fill="#FF91B5"/><rect x="22" y="34" width="8" height="22" rx="4" fill="#C98B5A"/></g><g transform="rotate(25 42 32)"><ellipse cx="42" cy="22" rx="11" ry="14" fill="#75DCC1"/><rect x="38" y="34" width="8" height="22" rx="4" fill="#C98B5A"/></g></svg>';
    if (id === 'didgeridoo') return '<svg viewBox="0 0 64 64" class="wmi-svg" aria-hidden="true"><rect x="6" y="30" width="52" height="12" rx="6" fill="#9B6A3F" transform="rotate(-12 32 36)"/><ellipse cx="12" cy="44" rx="5" ry="7" fill="#5A3E22"/></svg>';
    if (id === 'bagpipes') return '<svg viewBox="0 0 64 64" class="wmi-svg" aria-hidden="true"><ellipse cx="32" cy="34" rx="16" ry="13" fill="#C96A1B"/><rect x="28" y="8" width="8" height="20" rx="3" fill="#9B6A3F"/><rect x="10" y="28" width="10" height="26" rx="4" fill="#E0A974"/><rect x="44" y="28" width="10" height="26" rx="4" fill="#E0A974"/><rect x="27" y="46" width="10" height="14" rx="3" fill="#FFD54F"/></svg>';
    return '<svg viewBox="0 0 64 64" class="wmi-svg" aria-hidden="true"><circle cx="32" cy="40" r="18" fill="#FFE082"/><circle cx="32" cy="40" r="12" fill="#FFFFFF"/><rect x="29" y="8" width="6" height="26" rx="3" fill="#9B6A3F"/><circle cx="32" cy="8" r="5" fill="#9B6A3F"/></svg>';
  }
  function contSvg(id) {
    var c = { asia: '#FFD54F', africa: '#FFB477', 'south-america': '#75DCC1', 'north-america': '#64B5F6', europe: '#B6A0F5', oceania: '#FF91B5' }[id] || '#64B5F6';
    return '<svg viewBox="0 0 64 64" class="wmi-cont-svg" aria-hidden="true"><circle cx="32" cy="32" r="22" fill="#E8F6FF"/><path d="M32 10c12 0 22 10 22 22S44 54 32 54" fill="none" stroke="' + c + '" stroke-width="7" stroke-linecap="round"/><circle cx="32" cy="32" r="8" fill="' + c + '"/></svg>';
  }

  window.W5BGame.boot({
    id: 'world-music-instruments', no: '06', world: 'world', title: 'World Music Instruments',
    mascot: 'char-jjamong.jpg', mascotName: 'Jjamong',
    kicker: 'AROUND THE WORLD · MUSIC · SIX CONTINENTS',
    sub: 'Listen to a mystery instrument, find the matching instrument card, place it on its continent and echo its rhythm.',
    mascotLine: '“Every continent has its own music! Listen closely to the sound — plucked strings, hand drums, shakers, drones and pipes all sound different.”',
    bandNotes: {
      baby: '3 instrument cards · 3-beat rhythm',
      kids: '4 instrument cards · 4-beat rhythm',
      junior: '6 instrument cards · 4-beat rhythm',
      explorer: '6 instrument cards · 5-beat rhythm'
    },
    howTo: [
      'Tap ▶ Play the mystery sound and listen. You can replay it as often as you like.',
      'Tap the instrument card that matches. Tap any card to hear it first — nothing is lost if it is wrong.',
      'Then tap the continent where that instrument comes from.',
      'Echo the rhythm: watch and listen to the 4 beat pads, then tap them in the same order.'
    ],
    factNote: 'Music fact: instruments are made from local materials — gourds, wood, animal skin, silk strings and metal pipes — and every culture has its own musical ideas.',
    badge: 'World Musician',
    completeFact: function () { return 'Music travels across the world: every continent has special instruments, sounds and rhythms!'; },
    rounds: function (band) { return ROUNDS[band]; },
    render: function (ctx) {
      var round = ctx.round;
      var selected = null;
      var matched = false;
      var rhythmDone = false;
      var input = [];
      var playing = false;

      ctx.stage.innerHTML =
        '<div class="wmi-wrap">' +
          '<button class="btn-blue wmi-play" type="button" id="playSoundBtn">▶ Play the mystery sound</button>' +
          '<div class="wmi-cards" id="wmiCards" role="group" aria-label="Instrument cards"></div>' +
          '<div class="wmi-continents" id="wmiContinents" role="group" aria-label="Continent pedestals"></div>' +
          '<div class="wmi-rhythm" id="rhythmPads" hidden>' +
            '<p class="wmi-rhythm-title" id="wmiRhythmTitle">Echo the rhythm! Tap the pads in the same order.</p>' +
            '<div class="wmi-pads" id="wmiPads"></div>' +
            '<button class="btn-blue wmi-replay" type="button" id="replayRhythmBtn">▶ Play the rhythm again</button>' +
          '</div>' +
          '<div class="wmi-card" id="musicCard" hidden></div>' +
          '<p class="wmi-status" id="wmiStatus" role="status"></p>' +
        '</div>';

      var cardsEl = document.getElementById('wmiCards');
      var contEl = document.getElementById('wmiContinents');
      var padsWrap = document.getElementById('rhythmPads');
      var padsEl = document.getElementById('wmiPads');
      var cardEl = document.getElementById('musicCard');
      var statusEl = document.getElementById('wmiStatus');

      function renderCards() {
        var html = '';
        round.options.forEach(function (id) {
          var it = INSTRUMENTS[id];
          html += '<button class="wmi-card-btn' + (selected === id ? ' is-sel' : '') + (matched && id === round.target ? ' is-found' : '') + '" type="button" data-instrument="' + id + '" aria-pressed="' + (selected === id ? 'true' : 'false') + '">' +
            '<span class="wmi-card-art" aria-hidden="true">' + instSvg(id) + '</span>' +
            '<span class="wmi-card-name">' + ctx.esc(it.name) + '</span>' +
            '<span class="wmi-card-region">' + ctx.esc(it.region) + '</span></button>';
        });
        cardsEl.innerHTML = html;
        Array.prototype.forEach.call(cardsEl.querySelectorAll('.wmi-card-btn'), function (b) {
          b.addEventListener('click', function () {
            if (matched) return;
            var id = b.getAttribute('data-instrument');
            selected = id;
            ctx.sfx('tap');
            playInstrument(id, 0);
            if (id === round.target) {
              statusEl.textContent = 'Yes! That is the ' + INSTRUMENTS[id].name + '. Now tap the continent where it lives.';
            } else {
              statusEl.textContent = 'That sound is the ' + INSTRUMENTS[id].name + '. Listen to the mystery sound again and try another card.';
            }
            renderCards();
          });
        });
      }

      function renderContinents() {
        var html = '';
        round.continents.forEach(function (cid) {
          var found = matched && cid === INSTRUMENTS[round.target].continent;
          html += '<button class="wmi-cont-btn' + (found ? ' is-found' : '') + '" type="button" data-continent="' + cid + '"' + (matched ? ' aria-disabled="true"' : '') + '>' +
            '<span class="wmi-cont-art" aria-hidden="true">' + contSvg(cid) + '</span><span class="wmi-cont-name">' + ctx.esc(CONTINENT_NAME[cid]) + '</span></button>';
        });
        contEl.innerHTML = html;
        Array.prototype.forEach.call(contEl.querySelectorAll('.wmi-cont-btn'), function (b) {
          b.addEventListener('click', function () {
            if (matched) return;
            var cid = b.getAttribute('data-continent');
            if (!selected) { ctx.note('First tap the instrument card that matches the mystery sound.'); return; }
            if (selected !== round.target) { ctx.note('That is the ' + INSTRUMENTS[selected].name + ' — listen again and find the mystery instrument first.'); return; }
            if (cid !== INSTRUMENTS[round.target].continent) {
              b.classList.add('is-wrong');
              ctx.oops('Hmm! The ' + INSTRUMENTS[round.target].name + ' does not come from ' + CONTINENT_NAME[cid] + '. Try another continent!');
              ctx.later(function () { b.classList.remove('is-wrong'); }, 500);
              return;
            }
            matched = true;
            ctx.sfx('correct');
            statusEl.textContent = 'Matched! ' + INSTRUMENTS[round.target].name + ' — ' + CONTINENT_NAME[cid] + '. Now echo the rhythm!';
            renderCards(); renderContinents();
            showRhythm();
          });
        });
      }

      function showRhythm() {
        padsWrap.hidden = false;
        var html = '';
        for (var i = 0; i < 4; i++) {
          html += '<button class="wmi-pad wmi-pad--' + i + '" type="button" data-pad="' + i + '" aria-label="Beat pad ' + (i + 1) + '">' + (i + 1) + '</button>';
        }
        padsEl.innerHTML = html;
        Array.prototype.forEach.call(padsEl.querySelectorAll('.wmi-pad'), function (b) {
          b.addEventListener('click', function () {
            if (rhythmDone) return;
            var p = parseInt(b.getAttribute('data-pad'), 10);
            padFlash(p);
            playPadTone(p, 0);
            input.push(p);
            checkRhythm();
          });
        });
        document.getElementById('replayRhythmBtn').addEventListener('click', function () { ctx.sfx('tap'); demoRhythm(); });
        demoRhythm();
        padsWrap.scrollIntoView({ block: 'nearest' });
      }
      function padFlash(p) {
        var el = padsEl.querySelector('[data-pad="' + p + '"]');
        if (!el) return;
        el.classList.add('is-flash');
        window.setTimeout(function () { el.classList.remove('is-flash'); }, 220);
      }
      function demoRhythm() {
        if (rhythmDone) return;
        var step = 0;
        function next() {
          if (rhythmDone) return;
          if (step >= round.rhythm.length) return;
          var p = round.rhythm[step];
          padFlash(p); playPadTone(p, 0);
          step += 1;
          ctx.later(next, 380);
        }
        next();
      }
      function checkRhythm() {
        var n = input.length;
        for (var i = 0; i < n; i++) {
          if (input[i] !== round.rhythm[i]) {
            input = [];
            ctx.oops('Not quite the same beat. Listen once more, then tap the pads again from the start.');
            demoRhythm();
            return;
          }
        }
        if (input.length === round.rhythm.length) {
          rhythmDone = true;
          ctx.sfx('correct');
          statusEl.textContent = 'Rhythm matched! 🎵';
          document.getElementById('wmiRhythmTitle').textContent = 'Great rhythm! You matched the ' + INSTRUMENTS[round.target].name + ' beat.';
          showFact();
        }
      }

      function showFact() {
        var it = INSTRUMENTS[round.target];
        cardEl.hidden = false;
        cardEl.innerHTML =
          '<p class="wmi-card-kicker">🎵 ' + ctx.esc(it.name) + ' — ' + ctx.esc(it.region) + ' · ' + ctx.esc(CONTINENT_NAME[it.continent]) + '</p>' +
          '<p class="wmi-card-sound">Sounds like: ' + ctx.esc(it.sound) + '</p>' +
          '<p class="wmi-card-fact">💡 ' + ctx.esc(it.fact) + '</p>' +
          '<div class="wmi-card-actions">' +
            '<button class="btn-blue hear-btn" type="button" id="hearInstBtn">▶ Hear the ' + ctx.esc(it.name) + '</button>' +
            '<button class="ctrl-btn ctrl-btn--primary" type="button" id="nextMusicBtn">' + (ctx.roundNo + 1 < ctx.total ? 'Next instrument ▶' : 'Finish concert ▶') + '</button>' +
          '</div>';
        document.getElementById('hearInstBtn').addEventListener('click', function () { ctx.sfx('tap'); playInstrument(round.target, 0); });
        document.getElementById('nextMusicBtn').addEventListener('click', function () {
          ctx.complete({ praise: it.name + ' from ' + CONTINENT_NAME[it.continent] + '! 🎵', delay: 500 });
        });
        cardEl.scrollIntoView({ block: 'nearest' });
      }

      document.getElementById('playSoundBtn').addEventListener('click', function () {
        ctx.sfx('tap');
        playInstrument(round.target, 0);
        statusEl.textContent = 'Listen… then tap the instrument card that matches.';
      });

      renderCards(); renderContinents();
      ctx.later(function () { playInstrument(round.target, 0); }, 600);

      window.W5_QA = {
        solution: function () { return { instrument: round.target, continent: INSTRUMENTS[round.target].continent, rhythm: round.rhythm.slice() }; }
      };
    }
  });
})();
