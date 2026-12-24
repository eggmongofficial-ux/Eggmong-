/* EGGMONG 5 Worlds Batch 4A · 20 Science World — Fossil Dig Brush
   Mechanic: gently brush sand squares away one at a time to uncover a buried dinosaur
   fossil, then pick the matching silhouette card. No timer, no penalty. */
(function () {
  'use strict';

  var DINOS = {
    trex: {
      name: 'T-Rex', clue: 'big head, tiny arms and strong legs',
      fossil: '<path d="M22 62 q22 -14 46 -8 q14 4 22 -4" stroke="#FFF4D2" stroke-width="7" fill="none" stroke-linecap="round"/>' +
        '<path d="M68 30 q16 0 18 12 q1 10 -10 12 l-14 3 q-4 -14 6 -27z" fill="#FFF4D2" stroke="#B08A52" stroke-width="2.4"/>' +
        '<circle cx="78" cy="39" r="2.4" fill="#7A5A34"/>' +
        '<path d="M56 44 q-4 12 2 22 M48 46 q-4 12 2 20 M40 48 q-4 12 2 18" stroke="#FFF4D2" stroke-width="4" fill="none" stroke-linecap="round"/>' +
        '<path d="M46 66 l-8 20 M58 64 l6 22 M52 86 h12 M50 86 h10" stroke="#FFF4D2" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<path d="M22 62 q-12 4 -14 12" stroke="#FFF4D2" stroke-width="5" fill="none" stroke-linecap="round"/>'
    },
    triceratops: {
      name: 'Triceratops', clue: 'three horns and a big round frill',
      fossil: '<path d="M30 50 q26 -14 46 0 q10 8 2 20 q-24 10 -48 0 q-8 -12 0 -20z" fill="#FFF4D2" stroke="#B08A52" stroke-width="2.4"/>' +
        '<path d="M26 46 q10 -22 34 -22 q22 0 30 22 q-16 -8 -32 -8 q-18 0 -32 8z" fill="#FFF4D2" stroke="#B08A52" stroke-width="2.4"/>' +
        '<path d="M58 26 l4 -12 M68 28 l6 -11 M48 28 l-2 -11" stroke="#FFF4D2" stroke-width="4.5" stroke-linecap="round"/>' +
        '<path d="M38 70 l-6 18 M52 72 v18 M66 70 l6 18" stroke="#FFF4D2" stroke-width="5" stroke-linecap="round"/>' +
        '<circle cx="40" cy="54" r="2.2" fill="#7A5A34"/>'
    },
    stegosaurus: {
      name: 'Stegosaurus', clue: 'a row of big plates along its back',
      fossil: '<path d="M18 62 q30 -22 62 -8 q8 4 8 14 q-36 12 -70 0z" fill="#FFF4D2" stroke="#B08A52" stroke-width="2.4"/>' +
        '<path d="M30 48 l6 -14 l8 12 M44 42 l8 -16 l8 14 M58 40 l8 -14 l8 14 M72 44 l8 -12 l6 12" fill="#FFF4D2" stroke="#B08A52" stroke-width="2.2"/>' +
        '<path d="M88 68 q10 6 8 16" stroke="#FFF4D2" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<path d="M14 64 q-8 2 -10 8" stroke="#FFF4D2" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<path d="M36 74 l-4 14 M54 76 v14 M72 74 l4 14" stroke="#FFF4D2" stroke-width="5" stroke-linecap="round"/>' +
        '<circle cx="24" cy="62" r="2" fill="#7A5A34"/>'
    },
    brachiosaurus: {
      name: 'Brachiosaurus', clue: 'a very long neck and a long tail',
      fossil: '<path d="M26 66 q18 -12 36 -4 q8 4 6 14 q-20 10 -44 0z" fill="#FFF4D2" stroke="#B08A52" stroke-width="2.4"/>' +
        '<path d="M52 64 q10 -30 24 -36 q10 -4 12 6 q-12 2 -16 12 q-4 12 -6 22z" fill="#FFF4D2" stroke="#B08A52" stroke-width="2.4"/>' +
        '<circle cx="82" cy="30" r="2.2" fill="#7A5A34"/>' +
        '<path d="M26 70 q-14 4 -16 14" stroke="#FFF4D2" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<path d="M34 74 l-4 16 M44 76 v14 M56 74 l4 16" stroke="#FFF4D2" stroke-width="5" stroke-linecap="round"/>'
    },
    ankylosaurus: {
      name: 'Ankylosaurus', clue: 'armor bumps and a club on its tail',
      fossil: '<path d="M24 58 q26 -16 52 -2 q8 6 4 16 q-30 10 -56 0z" fill="#FFF4D2" stroke="#B08A52" stroke-width="2.4"/>' +
        '<path d="M34 46 q4 -8 10 -2 M46 42 q4 -8 10 -2 M58 42 q4 -8 10 -2 M70 46 q4 -8 10 -2" stroke="#FFF4D2" stroke-width="4" fill="none" stroke-linecap="round"/>' +
        '<path d="M78 64 q10 2 12 10" stroke="#FFF4D2" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<circle cx="92" cy="78" r="7" fill="#FFF4D2" stroke="#B08A52" stroke-width="2.4"/>' +
        '<path d="M24 58 q-10 0 -12 8" stroke="#FFF4D2" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<path d="M38 72 l-4 14 M56 74 v14 M70 72 l4 14" stroke="#FFF4D2" stroke-width="5.2" stroke-linecap="round"/>' +
        '<circle cx="30" cy="60" r="2" fill="#7A5A34"/>'
    }
  };
  var ORDER = ['trex', 'triceratops', 'stegosaurus', 'brachiosaurus', 'ankylosaurus'];
  var GRID = { baby: [4, 4], kids: [4, 5], junior: [5, 5], explorer: [5, 6] };
  var CARD_COUNT = { baby: 2, kids: 3, junior: 3, explorer: 4 };

  function shuffle(arr, seed) {
    var a = arr.slice(), s = (seed >>> 0) || 1;
    for (var i = a.length - 1; i > 0; i--) {
      s = (s * 1664525 + 1013904223) >>> 0;
      var j = Math.floor((s / 4294967296) * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function buildRounds(band) {
    var g = GRID[band] || GRID.kids;
    var cc = CARD_COUNT[band] || 3;
    return ORDER.map(function (dino, i) {
      var others = ORDER.filter(function (x) { return x !== dino; });
      var cards = [dino].concat(others.slice(0, cc - 1));
      return {
        qaId: 'fd-' + band + '-0' + (i + 1),
        dino: dino, rows: g[0], cols: g[1], cards: shuffle(cards, 5 + i * 19 + band.length),
        prompt: 'Brush the sand away gently to uncover the fossil, then find the matching silhouette card.',
        speech: 'Brush the sand away gently to uncover the fossil. Tap each sandy square to brush it. Then tap the silhouette card that matches the fossil.'
      };
    });
  }

  function render(ctx) {
    var r = ctx.round;
    var total = r.rows * r.cols;
    var cleared = {};
    var clearedCount = 0;
    var phase = 'dig';
    var wrongTries = 0;

    function clearedKeys() { return Object.keys(cleared); }
    function remainingKeys() {
      var out = [];
      for (var rr = 0; rr < r.rows; rr++) for (var cc = 0; cc < r.cols; cc++) {
        var k = rr + ',' + cc;
        if (!cleared[k]) out.push(k);
      }
      return out;
    }

    function gridHtml() {
      var cells = '';
      for (var rr = 0; rr < r.rows; rr++) {
        for (var cc = 0; cc < r.cols; cc++) {
          var k = rr + ',' + cc;
          var isC = !!cleared[k];
          cells += '<button class="fd-cell' + (isC ? ' is-cleared' : '') + '" type="button" data-dig="' + k + '"' +
            (isC ? ' disabled' : '') + ' aria-label="' + (isC ? 'Brushed sand square' : 'Sandy square ' + (rr + 1) + ',' + (cc + 1) + ' — tap to brush') + '"></button>';
        }
      }
      return '<div class="fd-dig" id="fdDig" style="--cols:' + r.cols + '">' +
        '<div class="fd-fossil" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">' + DINOS[r.dino].fossil + '</svg></div>' +
        '<div class="fd-grid" role="group" aria-label="Sand grid">' + cells + '</div>' +
      '</div>';
    }

    function cardsHtml() {
      return '<div class="fd-pick">' +
        '<p class="fd-pick-title">Which silhouette matches the fossil?</p>' +
        '<div class="fd-cards" role="group" aria-label="Silhouette cards">' +
          r.cards.map(function (id) {
            return '<button class="fd-card" type="button" data-card="' + id + '">' +
              '<span class="fd-sil"><svg viewBox="0 0 100 100" aria-hidden="true">' + DINOS[id].fossil + '</svg></span>' +
              '<span class="fd-card-name">' + ctx.esc(DINOS[id].name) + '</span></button>';
          }).join('') +
        '</div>' +
      '</div>';
    }

    function statusText() {
      if (phase === 'dig') {
        return 'Brushed ' + clearedCount + ' of ' + total + ' sand squares. Tap a sandy square to brush it gently.';
      }
      return 'Fossil uncovered! Look at its shape and tap the matching silhouette card.';
    }

    function paint() {
      var w = document.getElementById('fdWrap');
      if (w) w.innerHTML = gridHtml() + (phase === 'pick' ? cardsHtml() : '');
      var s = document.getElementById('fdStatus'); if (s) s.textContent = statusText();
      var c = document.getElementById('fdCount'); if (c) c.textContent = clearedCount + ' / ' + total;
      wire();
    }

    function wire() {
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-dig]'), function (b) {
        b.addEventListener('click', function () { dig(b.getAttribute('data-dig')); });
      });
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-card]'), function (b) {
        b.addEventListener('click', function () { pick(b.getAttribute('data-card')); });
      });
    }

    function dig(k) {
      if (ctx.isDone() || phase !== 'dig' || cleared[k]) return;
      cleared[k] = true;
      clearedCount += 1;
      ctx.sfx('scrub');
      var wasDone = clearedCount === total;
      if (wasDone) phase = 'pick';
      paint();
      if (wasDone) {
        ctx.speak('The fossil is uncovered! Find the matching silhouette.');
      }
    }

    function pick(id) {
      if (ctx.isDone() || phase !== 'pick') return;
      if (id === r.dino) {
        ctx.sfx('correct');
        ctx.complete({ praise: 'Fossil found! It is a ' + DINOS[r.dino].name + '. 🦴', delay: 950 });
      } else {
        wrongTries += 1;
        ctx.oops('Not quite — look at the fossil shape: this one has ' + DINOS[r.dino].clue + '.');
        var el = ctx.stage.querySelector('[data-card="' + id + '"]');
        if (el) { el.classList.add('is-shake'); window.setTimeout(function () { el.classList.remove('is-shake'); }, 400); }
      }
    }

    ctx.stage.innerHTML =
      '<div class="fd-wrap">' +
        '<div class="fd-head"><span class="fd-chip">Sand brushed: <b id="fdCount">0 / ' + total + '</b></span><span class="fd-chip">🪶 Brush gently</span></div>' +
        '<div id="fdWrap"></div>' +
        '<p class="fd-status" id="fdStatus" role="status">' + ctx.esc(statusText()) + '</p>' +
        '<p class="fd-note">Fossils are real remains or traces of ancient living things, buried in rock and slowly uncovered by scientists called paleontologists.</p>' +
      '</div>';
    paint();

    window.W54A_QA = {
      solution: function () {
        var rem = remainingKeys();
        var wrong = null;
        for (var i = 0; i < r.cards.length; i++) if (r.cards[i] !== r.dino) { wrong = r.cards[i]; break; }
        return {
          phase: phase, dino: r.dino, rows: r.rows, cols: r.cols, total: total,
          clearedCount: clearedCount, remaining: rem, nextCell: rem.length ? rem[0] : null,
          cards: r.cards.slice(), correctCard: r.dino, wrongCard: wrong
        };
      }
    };
  }

  window.EGG_4A_CONFIG = {
    id: 'fossil-dig-brush', no: '20', world: 'science',
    title: 'Fossil Dig Brush',
    kicker: 'SCIENCE WORLD · 20 · PALEONTOLOGY DIG',
    sub: 'Brush sand squares away one by one to uncover a buried dinosaur fossil and match it to a silhouette card.',
    mascot: 'char-qumong.jpg', mascotName: 'Qumong',
    mascotLine: 'Real paleontologists brush slowly and carefully! What will you uncover?',
    howTo: [
      'Tap a sandy square to brush the sand away. Every square gets you closer to the fossil.',
      'When the whole fossil is uncovered, look at its bones: horns, plates, long neck or club tail?',
      'Tap the matching silhouette card. A wrong card only gives a hint — keep looking!'
    ],
    bandNotes: {
      baby: '4×4 dig · 2 silhouette cards',
      kids: '4×5 dig · 3 silhouette cards',
      junior: '5×5 dig · 3 silhouette cards',
      explorer: '5×6 dig · 4 silhouette cards'
    },
    factNote: 'A fossil is the buried remains or trace of an ancient living thing. Paleontologists brush rock away slowly so the fossil is not damaged.',
    badge: 'Junior Paleontologist',
    completeFact: function () { return 'You dug out a dinosaur fossil and matched its shape — that is what paleontologists do!'; },
    rounds: buildRounds,
    render: render
  };

  window.W54AGame.boot(window.EGG_4A_CONFIG);
})();
