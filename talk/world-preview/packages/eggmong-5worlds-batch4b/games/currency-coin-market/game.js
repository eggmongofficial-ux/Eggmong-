/* ============================================================
   17 · Currency Coin Market — Around the World
   Real mechanic: pick a pretend regional coin token and tap the country
   souvenir price tag it belongs to. Educational icons only — no prices to
   add, no change, no exchange rates, no real banking.
   Wrong coins only wiggle + hint. No timer, no penalty.
   ============================================================ */
(function () {
  'use strict';

  var COINS = [
    { id: 'usd', symbol: '$', name: 'US Dollar', region: 'United States', color: '#75DCC1',
      fact: 'The United States uses the US Dollar ($). One dollar is 100 cents.' },
    { id: 'krw', symbol: '₩', name: 'Korean Won', region: 'South Korea', color: '#FF91B5',
      fact: 'South Korea uses the Korean Won (₩).' },
    { id: 'eur', symbol: '€', name: 'Euro', region: 'Euro area · France', color: '#64B5F6',
      fact: 'France and many European countries use the Euro (€).' },
    { id: 'jpy', symbol: '¥', name: 'Japanese Yen', region: 'Japan', color: '#FFD54F',
      fact: 'Japan uses the Japanese Yen (¥).' },
    { id: 'gbp', symbol: '£', name: 'British Pound', region: 'United Kingdom', color: '#B6A0F5',
      fact: 'The United Kingdom uses the British Pound (£).' },
    { id: 'mxn', symbol: 'MX$', name: 'Mexican Peso', region: 'Mexico', color: '#FFB477',
      fact: 'Mexico uses the Mexican Peso (MX$).' }
  ];
  var COIN_BY_ID = {};
  COINS.forEach(function (c) { COIN_BY_ID[c.id] = c; });

  var TAGS = [
    { id: 'usd-cap', coin: 'usd', item: 'Baseball cap', country: 'United States', price: '8' },
    { id: 'usd-pie', coin: 'usd', item: 'Apple pie slice', country: 'United States', price: '5' },
    { id: 'usd-ball', coin: 'usd', item: 'Basketball', country: 'United States', price: '12' },
    { id: 'krw-key', coin: 'krw', item: 'K-pop keychain', country: 'South Korea', price: '5,000' },
    { id: 'krw-kimchi', coin: 'krw', item: 'Kimchi jar', country: 'South Korea', price: '8,000' },
    { id: 'krw-doll', coin: 'krw', item: 'Hanbok doll', country: 'South Korea', price: '12,000' },
    { id: 'eur-tower', coin: 'eur', item: 'Eiffel Tower keychain', country: 'France', price: '4' },
    { id: 'eur-gelato', coin: 'eur', item: 'Gelato cup', country: 'Italy', price: '3' },
    { id: 'eur-castanet', coin: 'eur', item: 'Castanets', country: 'Spain', price: '6' },
    { id: 'jpy-crane', coin: 'jpy', item: 'Origami crane set', country: 'Japan', price: '500' },
    { id: 'jpy-daruma', coin: 'jpy', item: 'Daruma doll', country: 'Japan', price: '800' },
    { id: 'jpy-cat', coin: 'jpy', item: 'Lucky cat', country: 'Japan', price: '1,200' },
    { id: 'gbp-bus', coin: 'gbp', item: 'Red bus toy', country: 'United Kingdom', price: '4' },
    { id: 'gbp-tea', coin: 'gbp', item: 'Tea tin', country: 'United Kingdom', price: '6' },
    { id: 'gbp-crown', coin: 'gbp', item: 'Crown keychain', country: 'United Kingdom', price: '9' },
    { id: 'mxn-maraca', coin: 'mxn', item: 'Maraca pair', country: 'Mexico', price: '60' },
    { id: 'mxn-sombrero', coin: 'mxn', item: 'Mini sombrero', country: 'Mexico', price: '250' },
    { id: 'mxn-pinata', coin: 'mxn', item: 'Mini piñata', country: 'Mexico', price: '150' }
  ];
  var TAG_BY_ID = {};
  TAGS.forEach(function (t) { TAG_BY_ID[t.id] = t; });

  var BAND_CFG = {
    baby: { coins: ['usd', 'krw', 'jpy'], tags: 1, seed: 8101 },
    kids: { coins: ['usd', 'krw', 'eur', 'jpy'], tags: 1, seed: 8201 },
    junior: { coins: ['usd', 'krw', 'eur', 'jpy', 'gbp'], tags: 1, seed: 8301 },
    explorer: { coins: ['usd', 'krw', 'eur', 'jpy', 'gbp', 'mxn'], tags: 2, seed: 8401 }
  };

  function gens(seed) {
    var s = (seed >>> 0) || 1;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function shuffleWith(arr, rnd) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function buildRound(band, idx) {
    var cfg = BAND_CFG[band];
    var coinIds = cfg.coins;
    var rnd = gens(cfg.seed + idx * 71);
    var tagList = [];
    for (var k = 0; k < cfg.tags; k++) {
      var coin = coinIds[(idx + k) % coinIds.length];
      var pool = TAGS.filter(function (t) { return t.coin === coin; });
      var pick = shuffleWith(pool, rnd)[0];
      /* avoid repeating the same tag inside a 2-tag round */
      if (tagList.some(function (x) { return x.id === pick.id; })) pick = pool.find(function (t) { return !tagList.some(function (x) { return x.id === t.id; }); });
      tagList.push(pick);
    }
    var tray = shuffleWith(coinIds, rnd);
    return {
      qaId: 'ccm-' + band + '-0' + (idx + 1),
      coinIds: tray, tags: tagList,
      prompt: cfg.tags === 1 ? 'Welcome to the souvenir market! Which coin token pays for this ' + tagList[0].country + ' souvenir?' : 'Two souvenirs! Pick the right coin token for each price tag.',
      hint: 'Match the country to its money: United States → US Dollar ($), South Korea → Korean Won (₩), France / Italy / Spain → Euro (€), Japan → Japanese Yen (¥), United Kingdom → British Pound (£), Mexico → Mexican Peso (MX$).'
    };
  }

  var ROUNDS = {};
  ['baby', 'kids', 'junior', 'explorer'].forEach(function (b) {
    ROUNDS[b] = [];
    for (var i = 0; i < 5; i++) ROUNDS[b].push(buildRound(b, i));
  });

  /* ---------- SVG art ---------- */
  function coinSvg(coin, small) {
    var size = small ? 34 : 62;
    return '<svg viewBox="0 0 64 64" width="' + size + '" height="' + size + '" class="ccm-coin-svg" aria-hidden="true">' +
      '<circle cx="32" cy="32" r="28" fill="' + coin.color + '" stroke="#FFFFFF" stroke-width="4"/>' +
      '<circle cx="32" cy="32" r="21" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-dasharray="4 5" opacity="0.85"/>' +
      '<text x="32" y="40" text-anchor="middle" font-size="' + (coin.symbol.length > 1 ? 18 : 24) + '" font-weight="700" fill="#34445C" font-family="JuaLatin, Arial, sans-serif">' + coin.symbol + '</text>' +
      '</svg>';
  }
  function souvenirSvg(tagId) {
    var s = '<svg viewBox="0 0 64 64" class="ccm-souvenir-svg" aria-hidden="true">';
    switch (tagId) {
      case 'usd-cap':
        s += '<path d="M12 36 Q32 10 52 36 Z" fill="#64B5F6"/><path d="M12 36 H52 Q46 44 32 44 Q18 44 12 36 Z" fill="#3E97D6"/><circle cx="32" cy="16" r="4" fill="#FFD54F"/>';
        break;
      case 'usd-pie':
        s += '<path d="M10 44 L32 14 L54 44 Z" fill="#F0C98F" stroke="#C99A5E" stroke-width="2.6"/><path d="M10 44 L32 14 L40 24 Q26 30 10 44 Z" fill="#FFD54F"/><circle cx="38" cy="36" r="3.4" fill="#D9534F"/><circle cx="30" cy="30" r="3" fill="#D9534F"/>';
        break;
      case 'usd-ball':
        s += '<circle cx="32" cy="32" r="23" fill="#FFB477" stroke="#C96A1B" stroke-width="2.8"/><path d="M9 32 H55 M32 9 V55 M14 15 Q32 32 50 49 M50 15 Q32 32 14 49" fill="none" stroke="#C96A1B" stroke-width="2.4"/>';
        break;
      case 'krw-key':
        s += '<circle cx="32" cy="16" r="8" fill="none" stroke="#B9C8D8" stroke-width="4"/><path d="M32 24 V30" stroke="#B9C8D8" stroke-width="4"/><path d="M32 50 C14 38 18 26 26 28 C30 29 32 33 32 33 C32 33 34 29 38 28 C46 26 50 38 32 50 Z" fill="#FF91B5" stroke="#D9538A" stroke-width="2.4"/>';
        break;
      case 'krw-kimchi':
        s += '<rect x="20" y="20" width="28" height="36" rx="8" fill="#FFE8D6" stroke="#D9B98F" stroke-width="2.6"/><rect x="16" y="12" width="32" height="9" rx="3" fill="#E4574C"/><rect x="24" y="26" width="20" height="24" rx="5" fill="#E4574C"/><path d="M28 34 Q32 30 36 34" fill="none" stroke="#FFD54F" stroke-width="2.4"/>';
        break;
      case 'krw-doll':
        s += '<circle cx="32" cy="18" r="9" fill="#FFE8D6"/><path d="M23 18 Q32 6 41 18 Q32 14 23 18 Z" fill="#34445C"/><path d="M22 30 H42 L52 54 H12 Z" fill="#FF91B5" stroke="#D9538A" stroke-width="2.4"/><path d="M22 30 L40 40 M42 30 L24 40" stroke="#FFD54F" stroke-width="2.6" stroke-linecap="round"/>';
        break;
      case 'eur-tower':
        s += '<circle cx="32" cy="12" r="7" fill="none" stroke="#B9C8D8" stroke-width="3.4"/><path d="M28 20 L22 54 H42 L36 20 Z" fill="#8FA3B8"/><path d="M24 42 H40 M26 32 H38" stroke="#E8F6FF" stroke-width="2.6"/><path d="M18 54 H46" stroke="#6E849C" stroke-width="3.6" stroke-linecap="round"/>';
        break;
      case 'eur-gelato':
        s += '<path d="M22 30 L32 58 L42 30 Z" fill="#E8C79B" stroke="#C99A5E" stroke-width="2.4"/><circle cx="26" cy="24" r="9" fill="#FF91B5"/><circle cx="38" cy="24" r="9" fill="#FFD54F"/><circle cx="32" cy="15" r="8" fill="#75DCC1"/>';
        break;
      case 'eur-castanet':
        s += '<path d="M12 24 Q26 10 30 30 Q28 50 16 46 Q8 38 12 24 Z" fill="#C98B5A" stroke="#8A5A3A" stroke-width="2.4"/><path d="M52 24 Q38 10 34 30 Q36 50 48 46 Q56 38 52 24 Z" fill="#D9A46B" stroke="#8A5A3A" stroke-width="2.4"/><path d="M30 26 Q32 34 34 26" fill="none" stroke="#8A5A3A" stroke-width="2.6"/>';
        break;
      case 'jpy-crane':
        s += '<path d="M32 8 L52 26 L36 30 L44 52 L32 36 L20 52 L28 30 L12 26 Z" fill="#FFFFFF" stroke="#C9D8EA" stroke-width="2.6"/><path d="M32 8 L36 30" stroke="#C9D8EA" stroke-width="2.2"/>';
        break;
      case 'jpy-daruma':
        s += '<path d="M32 8 Q52 10 52 34 Q52 54 32 56 Q12 54 12 34 Q12 10 32 8 Z" fill="#D9534F" stroke="#A93E3B" stroke-width="2.6"/><circle cx="24" cy="30" r="5" fill="#FFFFFF"/><circle cx="40" cy="30" r="5" fill="#FFFFFF"/><circle cx="24" cy="31" r="2" fill="#34445C"/><circle cx="40" cy="31" r="2" fill="#34445C"/><path d="M24 42 Q32 48 40 42" fill="none" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round"/>';
        break;
      case 'jpy-cat':
        s += '<path d="M16 28 L18 12 L28 20 H36 L46 12 L48 28 Q52 40 44 50 H20 Q12 40 16 28 Z" fill="#FFFFFF" stroke="#C9D8EA" stroke-width="2.6"/><circle cx="25" cy="32" r="2.4" fill="#34445C"/><circle cx="39" cy="32" r="2.4" fill="#34445C"/><path d="M28 40 Q32 44 36 40" fill="none" stroke="#34445C" stroke-width="2.2" stroke-linecap="round"/><circle cx="32" cy="36" r="2.4" fill="#FF91B5"/><path d="M48 34 Q56 30 52 22" fill="none" stroke="#C9D8EA" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="44" r="3" fill="#FFD54F"/>';
        break;
      case 'gbp-bus':
        s += '<rect x="10" y="16" width="44" height="34" rx="7" fill="#D9534F" stroke="#A93E3B" stroke-width="2.6"/><rect x="15" y="22" width="12" height="9" rx="2" fill="#E8F6FF"/><rect x="30" y="22" width="12" height="9" rx="2" fill="#E8F6FF"/><rect x="15" y="36" width="34" height="8" rx="2" fill="#FFD54F"/><circle cx="20" cy="52" r="5" fill="#34445C"/><circle cx="44" cy="52" r="5" fill="#34445C"/>';
        break;
      case 'gbp-tea':
        s += '<rect x="18" y="18" width="28" height="36" rx="6" fill="#B6A0F5" stroke="#8E7BD6" stroke-width="2.6"/><rect x="15" y="11" width="34" height="9" rx="3" fill="#8E7BD6"/><circle cx="32" cy="36" r="8" fill="#FFF3DF"/><path d="M28 36 Q32 31 36 36 Q32 41 28 36 Z" fill="#75DCC1"/>';
        break;
      case 'gbp-crown':
        s += '<path d="M12 46 L8 20 L22 32 L32 14 L42 32 L56 20 L52 46 Z" fill="#FFD54F" stroke="#E0AE2B" stroke-width="2.6"/><rect x="12" y="44" width="40" height="8" rx="3" fill="#E0AE2B"/><circle cx="32" cy="14" r="4" fill="#D9534F"/><circle cx="8" cy="20" r="3" fill="#64B5F6"/><circle cx="56" cy="20" r="3" fill="#64B5F6"/>';
        break;
      case 'mxn-maraca':
        s += '<rect x="18" y="26" width="14" height="22" rx="7" fill="#FFB477" stroke="#C96A1B" stroke-width="2.4"/><path d="M25 26 L14 8" stroke="#8A5A3A" stroke-width="5" stroke-linecap="round"/><rect x="34" y="26" width="14" height="22" rx="7" fill="#75DCC1" stroke="#2E8B7A" stroke-width="2.4"/><path d="M41 26 L52 8" stroke="#8A5A3A" stroke-width="5" stroke-linecap="round"/>';
        break;
      case 'mxn-sombrero':
        s += '<ellipse cx="32" cy="42" rx="26" ry="9" fill="#E8C79B" stroke="#C99A5E" stroke-width="2.6"/><path d="M18 40 Q20 16 32 16 Q44 16 46 40 Z" fill="#D9A46B" stroke="#C99A5E" stroke-width="2.6"/><path d="M20 30 H44" stroke="#D9534F" stroke-width="3.4"/><path d="M22 38 H42" stroke="#75DCC1" stroke-width="3.4"/>';
        break;
      case 'mxn-pinata':
        s += '<path d="M32 10 L38 24 L52 22 L44 34 L52 46 L38 44 L32 58 L26 44 L12 46 L20 34 L12 22 L26 24 Z" fill="#FF91B5" stroke="#D9538A" stroke-width="2.4"/><path d="M26 30 H38 M24 40 H40" stroke="#FFD54F" stroke-width="3.4" stroke-linecap="round"/><path d="M32 10 V4" stroke="#8A5A3A" stroke-width="2.6"/>';
        break;
      default:
        s += '<circle cx="32" cy="32" r="18" fill="#E3ECF2"/>';
    }
    return s + '</svg>';
  }

  window.W4BGame.boot({
    id: 'currency-coin-market', no: '17', world: 'world', title: 'Currency Coin Market',
    mascot: 'char-rocco.jpg', mascotName: 'Rocco',
    kicker: 'AROUND THE WORLD · WORLD CURRENCIES · SOUVENIR MARKET',
    sub: 'Match friendly pretend coin tokens — Dollar, Won, Euro, Yen, Pound and Peso — to country souvenir price tags at a market stall.',
    mascotLine: '“Every country has its own money! Find the coin token whose country matches the souvenir tag, and I’ll tell you a money fact.”',
    bandNotes: {
      baby: '3 coin tokens · 1 price tag',
      kids: '4 coin tokens · 1 price tag',
      junior: '5 coin tokens · 1 price tag',
      explorer: '6 coin tokens · 2 price tags'
    },
    howTo: [
      'Read the souvenir price tag: which country is it from?',
      'Tap the matching coin token in the tray.',
      'Tap the price tag to pay with that coin.',
      'A wrong coin only wiggles and explains. These coins are pretend learning tokens — no real money or exchange rates!'
    ],
    factNote: 'Money fact: each country has its own currency. Common ones include the US Dollar, Korean Won, Euro, Japanese Yen, British Pound and Mexican Peso.',
    badge: 'Coin Market Helper',
    completeFact: function () { return 'Money is different around the world: the United States uses dollars, South Korea won, many European countries euros, Japan yen, the United Kingdom pounds and Mexico pesos.'; },
    rounds: function (band) { return ROUNDS[band]; },
    render: function (ctx) {
      var round = ctx.round;
      var paid = {}; /* tag id -> coin id */
      var selected = null;
      var solved = false;

      function tagHtml(tag) {
        var done = !!paid[tag.id];
        var coin = COIN_BY_ID[tag.coin];
        return '<button type="button" class="ccm-tag' + (done ? ' is-paid' : '') + '" data-tag="' + tag.id + '" aria-label="' + tag.item + ' from ' + tag.country + ', price ' + tag.price + ' ' + (done ? coin.name : 'unknown currency') + '">' +
          '<span class="ccm-flag">🧾 Souvenir tag</span>' +
          souvenirSvg(tag.id) +
          '<span class="ccm-item">' + tag.item + '</span>' +
          '<span class="ccm-country">' + tag.country + '</span>' +
          '<span class="ccm-price">' + tag.price + ' <span class="ccm-slot">' + (done ? coinSvg(coin, true) : '?') + '</span></span>' +
          (done ? '<span class="ccm-paid">✓ Paid with ' + coin.name + '</span>' : '<span class="ccm-paid ccm-paid--wait">Tap here to pay</span>') +
          '</button>';
      }
      function trayHtml() {
        return round.coinIds.map(function (id) {
          var c = COIN_BY_ID[id];
          return '<button type="button" class="ccm-coin' + (selected === id ? ' is-on' : '') + '" data-coin="' + id + '" aria-pressed="' + (selected === id ? 'true' : 'false') + '" aria-label="' + c.name + ' coin token">' +
            coinSvg(c, false) + '<span class="ccm-coin-name">' + c.name + '</span></button>';
        }).join('');
      }
      ctx.stage.innerHTML =
        '<div class="ccm-wrap">' +
          '<div class="ccm-awning" aria-hidden="true"><svg viewBox="0 0 400 34" preserveAspectRatio="none"><path d="M0 0 H400 V22 Q380 34 360 22 Q340 34 320 22 Q300 34 280 22 Q260 34 240 22 Q220 34 200 22 Q180 34 160 22 Q140 34 120 22 Q100 34 80 22 Q60 34 40 22 Q20 34 0 22 Z" fill="#FFB477"/><path d="M0 0 H400 V10 H0 Z" fill="#FF91B5"/></svg></div>' +
          '<div class="ccm-tags" id="ccmTags" role="group" aria-label="Souvenir price tags">' + round.tags.map(tagHtml).join('') + '</div>' +
          '<div class="ccm-tray" id="ccmTray" role="group" aria-label="Coin tokens">' + trayHtml() + '</div>' +
          '<p class="ccm-legal">Pretend coin tokens for learning only — not real money · no exchange rates · no shopping</p>' +
          '<p class="sr-status" id="ccmStatus" role="status">Pick a coin token, then tap the price tag.</p>' +
        '</div>';

      var tagsEl = document.getElementById('ccmTags');
      var trayEl = document.getElementById('ccmTray');
      var statusEl = document.getElementById('ccmStatus');

      function paint() {
        tagsEl.innerHTML = round.tags.map(tagHtml).join('');
        trayEl.innerHTML = trayHtml();
      }

      ctx.stage.addEventListener('click', function (ev) {
        if (solved || ctx.isLocked()) return;
        var t = ev.target;
        var coinBtn = t.closest ? t.closest('.ccm-coin') : null;
        if (coinBtn) {
          selected = coinBtn.getAttribute('data-coin');
          ctx.sfx('tap');
          paint();
          statusEl.textContent = COIN_BY_ID[selected].name + ' coin picked up — now tap the matching price tag.';
          return;
        }
        var tagBtn = t.closest ? t.closest('.ccm-tag') : null;
        if (tagBtn) {
          var tagId = tagBtn.getAttribute('data-tag');
          var tag = TAG_BY_ID[tagId];
          if (paid[tagId]) { ctx.note('This souvenir is already paid for. ' + (round.tags.length > 1 ? 'Look at the other price tag!' : '')); return; }
          if (!selected) { ctx.note('Pick a coin token from the tray first, then tap the price tag.'); return; }
          if (selected !== tag.coin) {
            ctx.oops('That is the ' + COIN_BY_ID[selected].name + '. The ' + tag.country + ' souvenir is paid with the ' + COIN_BY_ID[tag.coin].name + ' — look for the ' + COIN_BY_ID[tag.coin].symbol + ' coin!');
            return;
          }
          paid[tagId] = selected;
          var c = COIN_BY_ID[selected];
          ctx.sfx('coin');
          paint();
          statusEl.textContent = '✓ ' + COIN_BY_ID[tag.coin].fact;
          var allDone = round.tags.every(function (x) { return !!paid[x.id]; });
          if (allDone) {
            solved = true;
            ctx.sfx('correct');
            ctx.complete({ praise: 'Coins matched! 🪙', delay: 1300 });
          }
          return;
        }
      });

      paint();

      window.W4B_QA = {
        solution: function () {
          return round.tags.map(function (t) { return { tag: t.id, coin: t.coin }; });
        },
        state: function () { return { paid: Object.keys(paid) }; }
      };
    }
  });
})();
