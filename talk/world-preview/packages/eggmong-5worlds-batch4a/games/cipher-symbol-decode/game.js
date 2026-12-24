/* EGGMONG 5 Worlds Batch 4A · 18 Brain World — Cipher Symbol Decode
   Mechanic: use the picture-symbol key to swap each symbol for its letter and
   decode a friendly secret word. Tap a letter tile, then tap the symbol slot it belongs to. */
(function () {
  'use strict';

  var SYMBOLS = {
    sun: '<circle cx="12" cy="12" r="4.6" fill="#FFC83D"/><g stroke="#F2A900" stroke-width="1.8" stroke-linecap="round"><path d="M12 2.6v2.4M12 19v2.4M2.6 12h2.4M19 12h2.4M5.4 5.4l1.7 1.7M16.9 16.9l1.7 1.7M18.6 5.4l-1.7 1.7M7.1 16.9l-1.7 1.7"/></g>',
    star: '<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="#FFD54F"/>',
    moon: '<path d="M15.5 3a9 9 0 1 0 5.2 15.6A8 8 0 0 1 15.5 3z" fill="#9FB4FF"/>',
    drop: '<path d="M12 3c3.2 4.5 5.5 7.6 5.5 10.3A5.5 5.5 0 0 1 12 19a5.5 5.5 0 0 1-5.5-5.7C6.5 10.6 8.8 7.5 12 3z" fill="#64B5F6"/>',
    leaf: '<path d="M20 4C9 5 5 10 5 17c3-1 5-3 7-5 2 3 7 1 8-8z" fill="#7BD389"/>',
    heart: '<path d="M12 20s-7-4.4-7-9.4A4 4 0 0 1 12 8a4 4 0 0 1 7 2.6C19 15.6 12 20 12 20z" fill="#FF91B5"/>',
    flower: '<g fill="#FFB7C9"><circle cx="12" cy="6.5" r="3.4"/><circle cx="17.2" cy="10.5" r="3.4"/><circle cx="15.2" cy="16.4" r="3.4"/><circle cx="8.8" cy="16.4" r="3.4"/><circle cx="6.8" cy="10.5" r="3.4"/></g><circle cx="12" cy="12" r="3" fill="#FFD54F"/>',
    diamond: '<path d="M12 3l6.5 7L12 21 5.5 10z" fill="#B6A0F5"/>',
    cloud: '<path d="M7 18a4 4 0 0 1 0-8 5.5 5.5 0 0 1 10.4 1.6A3.8 3.8 0 0 1 17 18z" fill="#CFE4FF"/>',
    crown: '<path d="M4 18h16l1-11-5 4-4-6-4 6-5-4z" fill="#FFD54F"/>',
    key: '<circle cx="8" cy="12" r="3.4" fill="none" stroke="#A2845E" stroke-width="2.2"/><path d="M11.5 12H21M17 12v4M20 12v3" stroke="#A2845E" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
    bell: '<path d="M12 3a5 5 0 0 1 5 5v4l2 3H5l2-3V8a5 5 0 0 1 5-5z" fill="#FFD08A"/><circle cx="12" cy="19" r="2" fill="#E8A45A"/>',
    fish: '<path d="M3 12c4-5 10-5 14-1l4-3v8l-4-3c-4 4-10 4-14-1z" fill="#75DCC1"/><circle cx="8" cy="11" r="1.1" fill="#34445C"/>',
    apple: '<circle cx="12" cy="14" r="6.5" fill="#FF8A80"/><path d="M12 7c0-2 1-3 3-3" stroke="#7A5C3E" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
    tree: '<rect x="10.8" y="14" width="2.4" height="7" rx="1" fill="#A2845E"/><circle cx="12" cy="10" r="6.5" fill="#8BD98F"/>',
    rainbow: '<g fill="none" stroke-width="2.2" stroke-linecap="round"><path d="M4 18a8 8 0 0 1 16 0" stroke="#FF8A80"/><path d="M6.4 18a5.6 5.6 0 0 1 11.2 0" stroke="#FFD54F"/><path d="M8.8 18a3.2 3.2 0 0 1 6.4 0" stroke="#64B5F6"/></g>'
  };
  var SYM_ORDER = ['sun', 'star', 'moon', 'drop', 'leaf', 'heart', 'flower', 'diamond', 'cloud', 'crown', 'key', 'bell', 'fish', 'apple', 'tree', 'rainbow'];

  var WORDS = {
    baby: [
      { w: 'SUN', clue: 'It shines in the sky.' }, { w: 'CAT', clue: 'It says meow.' },
      { w: 'DOG', clue: 'It likes to fetch.' }, { w: 'BED', clue: 'You sleep in it.' },
      { w: 'BUS', clue: 'It carries many riders.' }
    ],
    kids: [
      { w: 'STAR', clue: 'It twinkles at night.' }, { w: 'MOON', clue: 'It glows in the night sky.' },
      { w: 'FISH', clue: 'It swims with fins.' }, { w: 'TREE', clue: 'It has leaves and bark.' },
      { w: 'BOOK', clue: 'You read the pages.' }
    ],
    junior: [
      { w: 'SMILE', clue: 'Your mouth makes one when you are happy.' }, { w: 'CLOUD', clue: 'It floats in the sky.' },
      { w: 'HAPPY', clue: 'It is a glad feeling.' }, { w: 'PLANT', clue: 'It grows in soil and needs water.' },
      { w: 'BREAD', clue: 'It is baked from dough.' }
    ],
    explorer: [
      { w: 'FLOWER', clue: 'It blooms in a garden.' }, { w: 'GARDEN', clue: 'You grow plants there.' },
      { w: 'FRIEND', clue: 'Someone you like to play with.' }, { w: 'RAINBOW', clue: 'You see it after rain with sunshine.' },
      { w: 'PICTURE', clue: 'You draw or paint it.' }
    ]
  };
  var EXTRA_KEYS = { baby: 0, kids: 0, junior: 1, explorer: 2 };
  var EXTRA_TILES = { baby: 0, kids: 1, junior: 2, explorer: 2 };

  function symSvg(name) {
    return '<svg class="csd-sym" viewBox="0 0 24 24" aria-hidden="true">' + SYMBOLS[name] + '</svg>';
  }

  function buildRounds(band) {
    var list = WORDS[band] || WORDS.kids;
    var extraKeys = EXTRA_KEYS[band] || 0;
    var extraTiles = EXTRA_TILES[band] || 0;
    return list.map(function (item, i) {
      var word = item.w;
      var letters = [];
      for (var j = 0; j < word.length; j++) if (letters.indexOf(word[j]) === -1) letters.push(word[j]);
      var key = letters.map(function (ch, k) {
        return { sym: SYM_ORDER[(k + i * 3) % SYM_ORDER.length], ch: ch, used: true };
      });
      var usedSyms = key.map(function (k) { return k.sym; });
      for (var e = 0; e < extraKeys; e++) {
        var sym = SYM_ORDER[(letters.length + e + i * 3) % SYM_ORDER.length];
        if (usedSyms.indexOf(sym) === -1) key.push({ sym: sym, ch: '?', used: false });
      }
      var tiles = [];
      for (var t = 0; t < word.length; t++) tiles.push({ letter: word[t] });
      var alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
      var added = 0;
      for (var a = 0; a < alphabet.length && added < extraTiles; a++) {
        if (word.indexOf(alphabet[a]) === -1) { tiles.push({ letter: alphabet[a] }); added += 1; }
      }
      return {
        qaId: 'csd-' + band + '-0' + (i + 1),
        word: word, clue: item.clue, key: key, slots: word.split(''), tileLetters: tiles,
        prompt: 'Use the symbol key to decode the secret word. Tap a letter, then tap the symbol it matches.',
        speech: 'Use the symbol key to decode the secret word. Tap a letter tile, then tap the symbol slot it matches.'
      };
    });
  }

  function render(ctx) {
    var r = ctx.round;
    var tiles = r.tileLetters.map(function (t, i) { return { id: 't' + i, letter: t.letter, used: false }; });
    var filled = r.slots.map(function () { return null; });
    var selected = null;
    var tryCount = 0;

    function filledCount() { return filled.filter(Boolean).length; }

    function keyHtml() {
      return '<div class="csd-key" role="list" aria-label="Symbol key">' +
        r.key.map(function (k) {
          return '<div class="csd-key-item" role="listitem" data-key="' + ctx.esc(k.sym) + '">' + symSvg(k.sym) +
            '<span class="csd-key-eq">=</span><span class="csd-key-ch">' + ctx.esc(k.used ? k.ch : '?') + '</span></div>';
        }).join('') + '</div>';
    }

    function wordHtml() {
      return '<div class="csd-word" role="group" aria-label="Secret word slots">' +
        r.slots.map(function (ch, i) {
          var sym = null;
          for (var k = 0; k < r.key.length; k++) if (r.key[k].ch === ch) sym = r.key[k].sym;
          var isF = !!filled[i];
          return '<button class="csd-slot' + (isF ? ' is-filled' : '') + '" type="button" data-slot="' + i + '" aria-label="' +
            (isF ? 'Letter ' + filled[i] : 'Symbol slot ' + (i + 1)) + '">' +
            '<span class="csd-slot-sym">' + symSvg(sym) + '</span>' +
            '<span class="csd-slot-ch">' + (isF ? ctx.esc(filled[i]) : '') + '</span></button>';
        }).join('') + '</div>';
    }

    function tilesHtml() {
      return '<div class="csd-tiles" role="group" aria-label="Letter tiles">' +
        tiles.map(function (t) {
          return '<button class="csd-tile' + (t.used ? ' is-used' : '') + (selected === t.id ? ' is-sel' : '') + '" type="button" data-tile="' + t.id +
            '" data-letter="' + t.letter + '" aria-pressed="' + (selected === t.id) + '"' + (t.used ? ' disabled' : '') + '>' + t.letter + '</button>';
        }).join('') + '</div>';
    }

    function statusText() {
      if (filledCount() === r.slots.length) return 'Secret word unlocked: ' + r.word + ' — ' + r.clue;
      if (!selected) return 'Tap a letter tile to pick it up. ' + (r.slots.length - filledCount()) + ' symbol' + (r.slots.length - filledCount() === 1 ? '' : 's') + ' left to decode.';
      return 'Letter picked up: tap the matching symbol.';
    }

    function paint() {
      var k = document.getElementById('csdKeyWrap'); if (k) k.innerHTML = keyHtml();
      var w = document.getElementById('csdWordWrap'); if (w) w.innerHTML = wordHtml();
      var t = document.getElementById('csdTileWrap'); if (t) t.innerHTML = tilesHtml();
      var s = document.getElementById('csdStatus'); if (s) s.textContent = statusText();
      var c = document.getElementById('csdCount'); if (c) c.textContent = filledCount() + '/' + r.slots.length;
      wire();
    }

    function wire() {
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-tile]'), function (b) {
        b.addEventListener('click', function () {
          if (ctx.isDone()) return;
          var id = b.getAttribute('data-tile');
          var t = tiles.filter(function (x) { return x.id === id; })[0];
          if (!t || t.used) return;
          selected = id;
          ctx.sfx('tap');
          paint();
          ctx.speak(t.letter);
        });
      });
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-slot]'), function (b) {
        b.addEventListener('click', function () { place(Number(b.getAttribute('data-slot'))); });
      });
    }

    function place(i) {
      if (ctx.isDone()) return;
      if (filled[i]) return;
      if (!selected) { ctx.note('Pick a letter tile first, then tap the symbol it belongs to.'); ctx.sfx('oops'); return; }
      var t = tiles.filter(function (x) { return x.id === selected; })[0];
      if (!t) return;
      if (t.letter === r.slots[i]) {
        filled[i] = t.letter;
        t.used = true;
        selected = null;
        tryCount = 0;
        ctx.sfx('pop');
        paint();
        if (filledCount() === r.slots.length) {
          ctx.complete({ praise: 'Decoded! The secret word is ' + r.word + '. 🔤', delay: 1000 });
        } else {
          ctx.speak('Yes, ' + t.letter);
        }
      } else {
        tryCount += 1;
        ctx.oops('That letter does not match this picture. Check the symbol key and try another letter.');
        var el = ctx.stage.querySelector('[data-slot="' + i + '"]');
        if (el) { el.classList.add('is-shake'); window.setTimeout(function () { el.classList.remove('is-shake'); }, 400); }
        if (tryCount >= 2) {
          var ch = r.slots[i];
          var keyItem = r.key.filter(function (k) { return k.ch === ch; })[0];
          if (keyItem) ctx.note('Look at the key: ' + keyItem.ch + ' = ' + keyItem.sym + '.');
        }
      }
    }

    ctx.stage.innerHTML =
      '<div class="csd-wrap">' +
        '<p class="csd-key-title">Symbol key</p>' +
        '<div id="csdKeyWrap">' + keyHtml() + '</div>' +
        '<p class="csd-word-title">Secret word <span class="csd-count" id="csdCount">0/' + r.slots.length + '</span></p>' +
        '<div id="csdWordWrap">' + wordHtml() + '</div>' +
        '<p class="csd-status" id="csdStatus" role="status">' + ctx.esc(statusText()) + '</p>' +
        '<div id="csdTileWrap">' + tilesHtml() + '</div>' +
      '</div>';

    wire();

    window.W54A_QA = {
      solution: function () {
        return {
          word: r.word, slots: r.slots, filled: filled.slice(), filledCount: filledCount(),
          tiles: tiles.map(function (t) { return { id: t.id, letter: t.letter, used: t.used }; }),
          selected: selected
        };
      }
    };
  }

  window.EGG_4A_CONFIG = {
    id: 'cipher-symbol-decode', no: '18', world: 'brain',
    title: 'Cipher Symbol Decode',
    kicker: 'BRAIN WORLD · 18 · SYMBOL CIPHER',
    sub: 'Match picture symbols to letters with the symbol key and decode a secret friendly word.',
    mascot: 'char-tamong.jpg', mascotName: 'Tamong',
    mascotLine: 'Every picture has a letter partner! Look at the key, then decode the secret word.',
    howTo: [
      'Look at the symbol key: each picture stands for one letter.',
      'Tap a letter tile to pick it up, then tap the symbol slot it matches.',
      'A wrong letter only wiggles and gives a hint — nothing is lost. Finish every symbol to unlock the word!'
    ],
    bandNotes: {
      baby: '3-letter words · 3 letters, no extras',
      kids: '4-letter words · 1 extra letter tile',
      junior: '5-letter words · 2 extra tiles + 1 unused key',
      explorer: '6–7-letter words · extra tiles + 2 unused keys'
    },
    factNote: 'A cipher is a secret code. People have used picture codes and symbol keys for thousands of years.',
    badge: 'Cipher Breaker',
    completeFact: function () { return 'You cracked a symbol cipher — that is pattern matching and letter practice in one!'; },
    rounds: buildRounds,
    render: render
  };

  window.W54AGame.boot(window.EGG_4A_CONFIG);
})();
