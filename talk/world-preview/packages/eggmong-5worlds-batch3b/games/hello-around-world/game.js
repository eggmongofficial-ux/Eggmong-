/* ============================================================
   12 · Hello Around the World — Around the World
   Real mechanic: read the greeting card (with a pronunciation hint and a tap-to-hear
   speechSynthesis button), then tap the matching region tile on a simplified SVG
   world strip. The correct region lights up its zone on the world strip and reveals
   the country and a fact card. Wrong regions only wiggle (no penalty).
   ============================================================ */
(function () {
  'use strict';

  var REGIONS = [
    { id: 'north-america', name: 'North America', color: '#7FB8E8' },
    { id: 'south-america', name: 'South America', color: '#8FD3A8' },
    { id: 'europe', name: 'Europe', color: '#C3A6F0' },
    { id: 'africa', name: 'Africa', color: '#F2B56B' },
    { id: 'asia', name: 'Asia', color: '#F28C8C' },
    { id: 'oceania', name: 'Oceania', color: '#6FCBD1' }
  ];
  var REGION_BY_ID = {};
  REGIONS.forEach(function (r) { REGION_BY_ID[r.id] = r; });

  var GREETINGS = {
    hello: { phrase: 'Hello', pron: 'heh-LOH', lang: 'en-US', country: 'United States', region: 'north-america',
      fact: 'English is spoken in the United States, the United Kingdom, Australia and many more countries. “Hello” is one of the world’s best-known greetings.' },
    annyeong: { phrase: 'Annyeong', native: '안녕', pron: 'ahn-nyong', lang: 'ko-KR', country: 'South Korea', region: 'asia',
      fact: 'Annyeong (안녕) is a friendly Korean greeting between friends. South Korea is on the Korean Peninsula in Asia.' },
    hola: { phrase: '¡Hola!', pron: 'OH-lah', lang: 'es-MX', country: 'Mexico', region: 'north-america',
      fact: '¡Hola! means “hello” in Spanish. Mexico is the largest Spanish-speaking country in the world, and it is in North America.' },
    bonjour: { phrase: 'Bonjour', pron: 'bon-ZHOOR', lang: 'fr-FR', country: 'France', region: 'europe',
      fact: 'Bonjour means “good day” in French. France is in western Europe.' },
    konnichiwa: { phrase: 'Konnichiwa', native: 'こんにちは', pron: 'koh-nee-chee-wah', lang: 'ja-JP', country: 'Japan', region: 'asia',
      fact: 'Konnichiwa (こんにちは) is “hello” or “good afternoon” in Japanese. Japan is an island country in Asia.' },
    ciao: { phrase: 'Ciao', pron: 'chow', lang: 'it-IT', country: 'Italy', region: 'europe',
      fact: 'Ciao is an informal Italian greeting used for both “hello” and “bye”. Italy is the boot-shaped country in Europe.' },
    ola: { phrase: 'Olá', pron: 'oh-LAH', lang: 'pt-BR', country: 'Brazil', region: 'south-america',
      fact: 'Olá is Portuguese for “hello”. Brazil is the largest country in South America.' },
    namaste: { phrase: 'Namaste', native: 'नमस्ते', pron: 'nah-mah-STAY', lang: 'hi-IN', country: 'India', region: 'asia',
      fact: 'Namaste (नमस्ते) is a respectful greeting in India. India is in South Asia.' },
    jambo: { phrase: 'Jambo', pron: 'JAHM-boh', lang: 'sw-KE', country: 'Kenya', region: 'africa',
      fact: 'Jambo is “hello” in Swahili, a language spoken widely in East Africa. Kenya is on the east coast of Africa.' },
    salaam: { phrase: 'Salaam', native: 'سلام', pron: 'sah-LAAM', lang: 'ar-SA', country: 'Egypt', region: 'africa',
      fact: 'Salaam (سلام) means “peace” in Arabic. Arabic is spoken across North Africa and the Middle East, and Egypt is in North Africa.' }
  };

  var SETS = {
    baby: ['hello', 'annyeong', 'hola', 'bonjour', 'konnichiwa'],
    kids: ['hola', 'bonjour', 'konnichiwa', 'ciao', 'ola'],
    junior: ['annyeong', 'ola', 'namaste', 'jambo', 'salaam'],
    explorer: ['salaam', 'hello', 'namaste', 'ciao', 'jambo']
  };

  function buildRound(band, idx) {
    var id = SETS[band][idx];
    var g = GREETINGS[id];
    return {
      qaId: 'haw-' + band + '-0' + (idx + 1),
      gid: id, phrase: g.phrase, pron: g.pron, lang: g.lang, region: g.region,
      showPron: band !== 'explorer',
      prompt: 'Where do people say “' + g.phrase + '”? Tap the region on the world strip!',
      hint: g.phrase + ' is spoken in ' + g.country + '. Look for ' + g.country + ' on the world strip — it is in ' + REGION_BY_ID[g.region].name + '.'
    };
  }
  var ROUNDS = {};
  ['baby', 'kids', 'junior', 'explorer'].forEach(function (b) {
    ROUNDS[b] = [];
    for (var i = 0; i < 5; i++) ROUNDS[b].push(buildRound(b, i));
  });

  /* ---------- SVG art ---------- */
  function regionShape(id) {
    if (id === 'north-america') return '<path d="M6 12 L22 5 L40 10 L43 20 L32 26 L24 36 L16 28 L8 24 Z"/><path d="M30 30 L38 33 L34 38 L28 35 Z"/>';
    if (id === 'south-america') return '<path d="M16 4 L32 7 L36 16 L28 34 L20 36 L15 22 Z"/>';
    if (id === 'europe') return '<path d="M8 16 L14 8 L24 6 L30 12 L40 10 L36 22 L26 26 L18 30 L10 24 Z"/>';
    if (id === 'africa') return '<path d="M10 8 L38 6 L42 16 L32 30 L22 36 L14 24 L9 16 Z"/>';
    if (id === 'asia') return '<path d="M6 12 L18 5 L42 8 L44 18 L34 22 L28 32 L20 26 L12 28 L6 20 Z"/><path d="M28 32 L34 36 L30 39 L26 35 Z"/>';
    return '<path d="M12 14 L30 10 L42 18 L38 30 L22 34 L12 26 Z"/><path d="M41 30 L46 32 L44 37 L39 35 Z"/>';
  }
  function regionIcon(id, color) {
    return '<svg viewBox="0 0 50 42" aria-hidden="true"><g fill="' + color + '" opacity=".92">' + regionShape(id) + '</g></svg>';
  }
  function worldStrip(activeId) {
    var s = '<svg viewBox="0 0 720 230" role="img" aria-label="Simplified world strip with six regions">';
    s += '<rect width="720" height="230" rx="26" fill="#EAF7FF"/>';
    s += '<path d="M20 186 Q120 168 220 182 Q330 198 430 180 Q540 164 640 182 L700 176" fill="none" stroke="#BFE4FA" stroke-width="8" stroke-linecap="round" opacity=".8"/>';
    var segW = 114, gap = 4, x0 = 8;
    REGIONS.forEach(function (r, i) {
      var x = x0 + i * (segW + gap);
      var on = r.id === activeId;
      s += '<g data-zone="' + r.id + '">';
      s += '<rect x="' + x + '" y="14" width="' + segW + '" height="202" rx="20" fill="' + (on ? r.color : '#FFFFFF') + '" opacity="' + (on ? '.95' : '.72') + '"' + (on ? ' stroke="#FFD54F" stroke-width="5"' : '') + '/>';
      var shape = '<g transform="translate(' + (x + 14) + ' 44) scale(1.72)" fill="' + (on ? '#FFFFFF' : r.color) + '" opacity=".95">' + regionShape(r.id) + '</g>';
      s += shape;
      s += '<text x="' + (x + segW / 2) + '" y="176" text-anchor="middle" font-family="JuaLatin, Arial, sans-serif" font-size="13" font-weight="700" fill="' + (on ? '#FFFFFF' : '#34445C') + '">' + r.name + '</text>';
      s += '</g>';
    });
    s += '</svg>';
    return s;
  }

  window.W3BGame.boot({
    id: 'hello-around-world', no: '12', world: 'world', title: 'Hello Around the World',
    mascot: 'char-rocco.jpg', mascotName: 'Rocco',
    kicker: 'AROUND THE WORLD · GREETINGS · LANGUAGES',
    sub: 'Read and hear ten friendly greetings, then find the region where people say each one on the world strip.',
    mascotLine: '“Every language has a warm way to say hello! Tap the card to hear it, then find its home on the world strip.”',
    bandNotes: {
      baby: '5 first greetings · pronunciation shown',
      kids: '5 new greetings · pronunciation shown',
      junior: '5 more greetings · pronunciation shown',
      explorer: '5 mixed greetings · read it, no pronunciation hint'
    },
    howTo: [
      'Read the greeting card and tap it to hear how it sounds (or use 🔊 Hear it).',
      'Think about the country where people speak that language.',
      'Tap the region tile on the world strip where that country is.',
      'If you are not sure, press 💡 Hint. A correct answer lights up the map and shows a fact card.'
    ],
    factNote: 'Greeting fact: speechSynthesis is the browser’s own voice. If a language voice is not installed on your device, the pronunciation spelling on the card is always there as a fallback — no audio is downloaded.',
    badge: 'World Greeter',
    completeFact: function () { return 'The world has thousands of languages! Learning even one greeting — Annyeong, Hola, Bonjour or Jambo — is a friendly first step.'; },
    rounds: function (band) { return ROUNDS[band]; },
    render: function (ctx) {
      var round = ctx.round;
      var g = GREETINGS[round.gid];
      var solved = false;
      var activeRegion = null;

      function stripHtml() { return worldStrip(activeRegion); }
      function cardHtml() {
        var nativeLine = g.native ? ' · ' + g.native : '';
        return '<button class="haw-card" type="button" id="hawCard" aria-label="Greeting ' + g.phrase + '. Tap to hear it.">' +
          '<span class="haw-phrase">' + g.phrase + '</span>' +
          (round.showPron ? '<span class="haw-pron">' + round.pron + nativeLine + '</span>' : '<span class="haw-pron">Tap to hear it</span>') +
          '<span class="haw-say">🔊 Tap to hear it</span></button>';
      }
      function stripButtonsHtml() {
        return REGIONS.map(function (r) {
          return '<button class="haw-region' + (activeRegion === r.id ? ' is-on' : '') + '" type="button" data-region="' + r.id + '" aria-label="' + r.name + '">' +
            regionIcon(r.id, r.color) + '<span>' + r.name + '</span></button>';
        }).join('');
      }

      ctx.stage.innerHTML =
        '<div class="haw-wrap">' +
          '<div id="hawCardWrap">' + cardHtml() + '</div>' +
          '<div class="haw-map" id="hawMap">' + stripHtml() + '</div>' +
          '<div class="haw-strip" id="hawStrip" role="group" aria-label="Region tiles on the world strip">' + stripButtonsHtml() + '</div>' +
          '<div id="hawFact"></div>' +
          '<p class="sr-status" id="hawStatus" role="status"></p>' +
        '</div>';

      var cardWrap = document.getElementById('hawCardWrap');
      var mapEl = document.getElementById('hawMap');
      var stripEl = document.getElementById('hawStrip');
      var factEl = document.getElementById('hawFact');
      var statusEl = document.getElementById('hawStatus');

      function speakGreeting() {
        var text = g.native || g.phrase;
        ctx.speak(text, round.lang);
      }

      function chooseRegion(rid) {
        if (solved || ctx.isLocked()) return;
        if (rid !== g.region) {
          var btn = stripEl.querySelector('[data-region="' + rid + '"]');
          if (btn) {
            btn.classList.add('is-bad');
            window.setTimeout(function () { btn.classList.remove('is-bad'); }, 420);
          }
          ctx.oops('Not that region. Think about where people speak the language of “' + g.phrase + '” and try again!');
          return;
        }
        solved = true;
        activeRegion = rid;
        mapEl.innerHTML = stripHtml();
        stripEl.innerHTML = stripButtonsHtml();
        Array.prototype.forEach.call(stripEl.querySelectorAll('.haw-region'), function (b) {
          if (b.getAttribute('data-region') === rid) b.classList.add('is-right');
          b.setAttribute('disabled', 'disabled');
        });
        statusEl.textContent = 'Yes! ' + g.phrase + ' — ' + g.country + ' (' + REGION_BY_ID[rid].name + ')';
        factEl.innerHTML =
          '<div class="haw-fact" id="hawFactCard">' +
            '<h3>🌍 ' + g.country + ' · ' + REGION_BY_ID[rid].name + '</h3>' +
            '<p><b>“' + g.phrase + '”</b>' + (g.native ? ' (' + g.native + ')' : '') + ' — ' + round.pron + '</p>' +
            '<p>' + g.fact + '</p>' +
            '<button class="btn-gold" type="button" id="nextHelloBtn">Next greeting →</button>' +
          '</div>';
        ctx.sfx('correct');
        ctx.say(g.country + ' is in ' + REGION_BY_ID[rid].name + '. ' + g.fact);
        var next = document.getElementById('nextHelloBtn');
        if (next) next.addEventListener('click', function () {
          ctx.sfx('tap');
          ctx.complete({ praise: g.phrase + ' → ' + REGION_BY_ID[rid].name + '! 🌍', delay: 900 });
        });
      }

      ctx.stage.addEventListener('click', function (ev) {
        if (ev.target.closest && ev.target.closest('#hawCard')) {
          ctx.sfx('tap');
          speakGreeting();
          statusEl.textContent = 'Listen: “' + g.phrase + '” (' + round.pron + ')';
          return;
        }
        var rb = ev.target.closest ? ev.target.closest('.haw-region') : null;
        if (rb) chooseRegion(rb.getAttribute('data-region'));
      });

      statusEl.textContent = 'Tap the greeting card to hear it, then choose its region on the world strip.';

      window.W3B_QA = {
        solution: function () { return { region: g.region, phrase: g.phrase, country: g.country }; }
      };
    }
  });
})();
