/* ============================================================
   09 · Hello Around the World — Around the World
   Real mechanic: tap a greeting card to HEAR it (speechSynthesis with that country's
   language code), then match it to the right country card. 8 countries.
   No microphone, no recording — "say it out loud" is a self-report button only.
   ============================================================ */
(function () {
  'use strict';

  var HELLO = {
    kr: { country: 'South Korea', greeting: '안녕하세요', roman: 'Annyeonghaseyo', lang: 'ko-KR' },
    jp: { country: 'Japan', greeting: 'こんにちは', roman: 'Konnichiwa', lang: 'ja-JP' },
    fr: { country: 'France', greeting: 'Bonjour', roman: 'bon-ZHOOR', lang: 'fr-FR' },
    es: { country: 'Spain', greeting: '¡Hola!', roman: 'OH-lah', lang: 'es-ES' },
    it: { country: 'Italy', greeting: 'Ciao', roman: 'chow', lang: 'it-IT' },
    in: { country: 'India', greeting: 'नमस्ते', roman: 'Namaste', lang: 'hi-IN' },
    ke: { country: 'Kenya', greeting: 'Jambo', roman: 'JAHM-boh', lang: 'sw-KE' },
    br: { country: 'Brazil', greeting: 'Olá', roman: 'oh-LAH', lang: 'pt-BR' }
  };

  /* Small original SVG flags (Chromium on Linux does not render flag emoji). */
  function flagMini(id) {
    var s = '<svg viewBox="0 0 60 40" width="46" height="31" aria-hidden="true" style="border-radius:6px;display:block;box-shadow:0 0 0 1px #DCE7F3">';
    if (id === 'jp') s += '<rect width="60" height="40" fill="#fff"/><circle cx="30" cy="20" r="9" fill="#E63946"/>';
    if (id === 'fr') s += '<rect width="20" height="40" fill="#2E6FD0"/><rect x="20" width="20" height="40" fill="#fff"/><rect x="40" width="20" height="40" fill="#E63946"/>';
    if (id === 'it') s += '<rect width="20" height="40" fill="#3FA34D"/><rect x="20" width="20" height="40" fill="#fff"/><rect x="40" width="20" height="40" fill="#E63946"/>';
    if (id === 'es') s += '<rect width="60" height="40" fill="#E63946"/><rect y="10" width="60" height="20" fill="#FFD23F"/>';
    if (id === 'in') s += '<rect width="60" height="13.3" fill="#F28C28"/><rect y="13.3" width="60" height="13.3" fill="#fff"/><rect y="26.6" width="60" height="13.4" fill="#3FA34D"/><circle cx="30" cy="20" r="5.5" fill="none" stroke="#2E6FD0" stroke-width="2"/>';
    if (id === 'br') s += '<rect width="60" height="40" fill="#3FA34D"/><polygon points="30,4 54,20 30,36 6,20" fill="#FFD23F"/><circle cx="30" cy="20" r="6.5" fill="#2E6FD0"/><path d="M24 22 Q30 17 36 21" fill="none" stroke="#fff" stroke-width="2"/>';
    if (id === 'ke') s += '<rect width="60" height="40" fill="#2B2F3A"/><rect y="13" width="60" height="14" fill="#E63946"/><rect y="26" width="60" height="14" fill="#3FA34D"/><rect y="11.5" width="60" height="2" fill="#fff"/><rect y="26.5" width="60" height="2" fill="#fff"/><ellipse cx="30" cy="20" rx="5" ry="7" fill="#B23A48"/><ellipse cx="30" cy="20" rx="1.6" ry="4" fill="#2B2F3A"/>';
    if (id === 'kr') s += '<rect width="60" height="40" fill="#fff"/><circle cx="30" cy="20" r="9" fill="#E63946"/><path d="M21 20 A9 9 0 0 0 39 20 A4.5 4.5 0 0 0 30 20 A4.5 4.5 0 0 1 21 20 Z" fill="#2E6FD0"/>' +
      '<g stroke="#2B2F3A" stroke-width="2.4"><path d="M8 8 l7 -4 M10 12 l7 -4 M12 16 l7 -4"/><path d="M52 8 l-7 -4 M50 12 l-7 -4 M48 16 l-7 -4"/><path d="M8 32 l7 4 M10 28 l7 4 M12 24 l7 4"/><path d="M52 32 l-7 4 M50 28 l-7 4 M48 24 l-7 4"/></g>';
    return s + '</svg>';
  }

  var SETS = {
    baby: [['kr', 'jp'], ['fr', 'es'], ['it', 'in'], ['ke', 'br'], ['kr', 'fr']],
    kids: [['kr', 'jp', 'fr'], ['es', 'it', 'in'], ['ke', 'br', 'kr'], ['jp', 'fr', 'es'], ['it', 'ke', 'br']],
    junior: [['kr', 'jp', 'fr', 'es'], ['it', 'in', 'ke', 'br'], ['kr', 'fr', 'it', 'es'], ['jp', 'in', 'ke', 'br'], ['fr', 'es', 'it', 'br']],
    explorer: [['kr', 'jp', 'in', 'ke'], ['es', 'fr', 'it', 'br'], ['kr', 'in', 'fr', 'ke'], ['jp', 'es', 'it', 'br'], ['kr', 'br', 'in', 'es']]
  };

  window.W5BGame.boot({
    id: 'hello-around-the-world', no: '09', world: 'world', title: 'Hello Around the World',
    mascot: 'char-raramong.jpg', mascotName: 'Raramong',
    kicker: 'AROUND THE WORLD · 8 GREETINGS · LISTEN & MATCH',
    sub: 'Listen to greetings in 8 languages with your device voice, then match each greeting card to its country.',
    mascotLine: '“Hello! Hello! こんにちは! Tap a greeting card to hear it, then tap the country where people say it. Then say it out loud — I can’t hear you, and I never record voices!”',
    bandNotes: {
      baby: '2 pairs · big cards · hear each greeting',
      kids: '3 pairs · 8 countries',
      junior: '4 pairs · 8 countries',
      explorer: '4 pairs · no romanization helper'
    },
    howTo: [
      'Tap a greeting card to hear it read aloud by your device’s built-in speech voice.',
      'Then tap the country card where that greeting is spoken. Correct pairs light up green.',
      'Say each greeting out loud yourself and tap 👍 I said it! — there is NO microphone and nothing is recorded.',
      'Match every pair to finish. 5 boards = 5 stars and the Hello Friend badge.'
    ],
    factNote: 'Language fact: the same friendly idea — “hello” — sounds different in every language and writing system.',
    badge: 'Hello Friend',
    completeFact: function () { return 'You listened to and matched greetings in Korean, Japanese, French, Spanish, Italian, Hindi, Swahili and Portuguese!'; },
    rounds: function (band) {
      return SETS[band].map(function (ids, i) {
        return {
          qaId: 'haw-' + band + '-0' + (i + 1),
          ids: ids.slice(),
          showRoman: band !== 'explorer',
          prompt: ids.length + ' greetings! Tap a greeting to hear it, then tap its country.',
          hint: 'Tap each greeting card to listen again — the country name is said in English after you match it.'
        };
      });
    },
    render: function (ctx) {
      var round = ctx.round;
      var ids = round.ids;
      var matched = {};       // id -> true
      var sel = null;
      var finished = false;
      var seedBase = ctx.roundNo * 17 + ids.length * 5 + 3;
      var greetOrder = window.W5B.seededShuffle(ids.slice(), seedBase + 1);
      var countryOrder = window.W5B.seededShuffle(ids.slice(), seedBase + 2);

      ctx.stage.innerHTML =
        '<div class="hello-wrap">' +
          '<div class="hello-bubble" id="helloBubble">👋 Tap a greeting card to hear it…</div>' +
          '<div class="hello-board">' +
            '<div class="hello-col" id="greetCol" aria-label="Greeting cards"><p class="col-title">🗣 Greetings</p></div>' +
            '<div class="hello-col" id="countryCol" aria-label="Country cards"><p class="col-title">🌍 Countries</p></div>' +
          '</div>' +
          '<p class="hello-note">🎤 Microphone is NOT used — your voice is never recorded.</p>' +
          '<div class="hello-finish" id="helloFinish" hidden></div>' +
        '</div>';

      var greetCol = document.getElementById('greetCol');
      var countryCol = document.getElementById('countryCol');
      var bubble = document.getElementById('helloBubble');
      var finishEl = document.getElementById('helloFinish');

      function renderColumns() {
        var g = '<p class="col-title">🗣 Greetings</p>';
        greetOrder.forEach(function (id) {
          var h = HELLO[id];
          g += '<button class="greet-card' + (sel === id ? ' is-sel' : '') + (matched[id] ? ' is-matched' : '') + '" type="button" data-greet="' + id + '" aria-pressed="' + (sel === id ? 'true' : 'false') + '" aria-label="Greeting: ' + ctx.esc(h.greeting) + '. Tap to hear it.">' +
            '<span class="greet-speak" aria-hidden="true">🔊</span>' +
            '<span class="greet-text" lang="' + h.lang + '">' + ctx.esc(h.greeting) + '</span>' +
            (round.showRoman ? '<span class="greet-roman">' + ctx.esc(h.roman) + '</span>' : '') +
            (matched[id] ? '<span class="greet-check" aria-hidden="true">✓</span>' : '') +
            '</button>';
        });
        greetCol.innerHTML = g;
        var c = '<p class="col-title">🌍 Countries</p>';
        countryOrder.forEach(function (id) {
          var h = HELLO[id];
          c += '<button class="country-card' + (matched[id] ? ' is-matched' : '') + '" type="button" data-country="' + id + '" aria-label="' + ctx.esc(h.country) + '">' +
            '<span class="country-flag">' + flagMini(id) + '</span>' +
            '<span class="country-name">' + ctx.esc(h.country) + '</span>' +
            (matched[id] ? '<span class="greet-check" aria-hidden="true">✓</span>' : '') +
            '</button>';
        });
        countryCol.innerHTML = c;

        Array.prototype.forEach.call(greetCol.querySelectorAll('.greet-card'), function (b) {
          b.addEventListener('click', function () {
            if (finished) return;
            var id = b.getAttribute('data-greet');
            if (matched[id]) { ctx.say(HELLO[id].greeting, HELLO[id].lang); return; }
            sel = id;
            ctx.sfx('tap');
            ctx.say(HELLO[id].greeting, HELLO[id].lang);
            bubble.textContent = '👂 Listen… now tap the country that says this greeting!';
            renderColumns();
          });
        });
        Array.prototype.forEach.call(countryCol.querySelectorAll('.country-card'), function (b) {
          b.addEventListener('click', function () {
            if (finished) return;
            var id = b.getAttribute('data-country');
            if (matched[id]) return;
            if (!sel) {
              ctx.note('First tap a greeting card on the left to hear it, then tap its country.');
              ctx.sfx('oops');
              return;
            }
            if (id === sel) {
              matched[id] = true;
              var h = HELLO[id];
              bubble.innerHTML = '✅ Yes! <b>' + ctx.esc(h.greeting) + '</b> is hello in ' + ctx.esc(h.country) + '. Now <b>say it out loud</b>: “' + ctx.esc(round.showRoman ? h.greeting + ' (' + h.roman + ')' : h.greeting) + '”';
              sel = null;
              ctx.sfx('correct');
              renderColumns();
              var left = ids.filter(function (x) { return !matched[x]; }).length;
              if (left === 0) finish();
            } else {
              var prev = sel;
              ctx.oops('Not quite — ' + HELLO[id].country + ' says “' + HELLO[id].greeting + '”. Listen again and try another country!');
              ctx.later(function () {
                ctx.say(HELLO[prev].greeting, HELLO[prev].lang);
              }, 200);
            }
          });
        });
      }

      function finish() {
        finished = true;
        finishEl.hidden = false;
        finishEl.innerHTML =
          '<p class="hello-done-title">🎉 All greetings matched!</p>' +
          '<p class="hello-done-note">Click 👍 to tell me you said each greeting out loud (no microphone — this is just your self-check).</p>' +
          '<div class="hello-done-actions">' +
            '<button class="btn-mint" type="button" id="saidItBtn">👍 I said them!</button>' +
            '<button class="ctrl-btn ctrl-btn--primary" type="button" id="nextHelloBtn">' + (ctx.roundNo + 1 < ctx.total ? 'Next board ▶' : 'Finish ▶') + '</button>' +
          '</div>';
        document.getElementById('saidItBtn').addEventListener('click', function () {
          ctx.sfx('coin');
          ctx.W.confetti(document.getElementById('confettiLayer'), 18);
          ctx.note('Wonderful! Saying new sounds out loud helps your brain remember them.');
        });
        document.getElementById('nextHelloBtn').addEventListener('click', function () {
          ctx.complete({ praise: 'Greetings matched! 🎉', delay: 400 });
        });
        finishEl.scrollIntoView({ block: 'nearest' });
      }

      renderColumns();

      window.W5_QA = {
        solution: function () { return ids.slice(); }
      };
    }
  });
})();
