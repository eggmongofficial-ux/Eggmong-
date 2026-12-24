/* ============================================================
   06 · Flag & Country Studio — Around the World
   Real mechanic: choose a flag layout, tap each band/part, paint it with a color,
   add a symbol — a live SVG flag is composed piece by piece.
   Correct flag unlocks the country card (capital · greeting · continent · fact).
   ============================================================ */
(function () {
  'use strict';

  var COLOR_HEX = { white: '#FFFFFF', red: '#E63946', blue: '#2E6FD0', yellow: '#FFD23F', green: '#3FA34D', black: '#2B2F3A', orange: '#F28C28' };
  var COLOR_NAME = { white: 'White', red: 'Red', blue: 'Blue', yellow: 'Yellow', green: 'Green', black: 'Black', orange: 'Orange' };
  var LAYOUT_NAME = { solid: 'Solid', h2: '2 horizontal stripes', h3: '3 horizontal stripes', h3w: '3 stripes (wide middle)', h3t: '3 stripes (wide top)', h5: '5 horizontal stripes', v3: '3 vertical stripes', cross: 'Nordic cross' };

  function partNames(layout) {
    if (layout === 'solid') return ['Field'];
    if (layout === 'h2') return ['Top stripe', 'Bottom stripe'];
    if (layout === 'h3') return ['Top stripe', 'Middle stripe', 'Bottom stripe'];
    if (layout === 'h3w') return ['Top stripe', 'Wide middle stripe', 'Bottom stripe'];
    if (layout === 'h3t') return ['Wide top stripe', 'Middle stripe', 'Bottom stripe'];
    if (layout === 'h5') return ['Stripe 1 (top)', 'Stripe 2', 'Stripe 3 (middle)', 'Stripe 4', 'Stripe 5 (bottom)'];
    if (layout === 'v3') return ['Left stripe', 'Middle stripe', 'Right stripe'];
    if (layout === 'cross') return ['Background', 'Cross'];
    return [];
  }
  function partCount(layout) { return partNames(layout).length; }

  /* ---------- 17 verified country entries (source notes: docs/FUTURE_WORLD_SOURCES.md) ---------- */
  var COUNTRIES = {
    japan: { name: 'Japan', layout: 'solid', colors: ['white'], symbol: 'circle', symbolColor: 'red',
      capital: 'Tokyo', greeting: 'こんにちは', roman: 'Konnichiwa', lang: 'ja-JP', continent: 'Asia',
      fact: 'Japan’s flag is called Hinomaru — “circle of the sun”.' },
    poland: { name: 'Poland', layout: 'h2', colors: ['white', 'red'], symbol: 'none', symbolColor: null,
      capital: 'Warsaw', greeting: 'Cześć', roman: 'Cheshch', lang: 'pl-PL', continent: 'Europe',
      fact: 'Poland’s flag is white on top and red on the bottom.' },
    netherlands: { name: 'Netherlands', layout: 'h3', colors: ['red', 'white', 'blue'], symbol: 'none', symbolColor: null,
      capital: 'Amsterdam', greeting: 'Hallo', roman: 'HAH-loh', lang: 'nl-NL', continent: 'Europe',
      fact: 'The Dutch flag has horizontal red, white and blue stripes.' },
    italy: { name: 'Italy', layout: 'v3', colors: ['green', 'white', 'red'], symbol: 'none', symbolColor: null,
      capital: 'Rome', greeting: 'Ciao', roman: 'chow', lang: 'it-IT', continent: 'Europe',
      fact: 'Italy’s tricolore has vertical green, white and red bands.' },
    france: { name: 'France', layout: 'v3', colors: ['blue', 'white', 'red'], symbol: 'none', symbolColor: null,
      capital: 'Paris', greeting: 'Bonjour', roman: 'bon-ZHOOR', lang: 'fr-FR', continent: 'Europe',
      fact: 'The French tricolore has vertical blue, white and red bands.' },
    germany: { name: 'Germany', layout: 'h3', colors: ['black', 'red', 'yellow'], symbol: 'none', symbolColor: null,
      capital: 'Berlin', greeting: 'Hallo', roman: 'HAH-loh', lang: 'de-DE', continent: 'Europe',
      fact: 'Germany’s flag has black, red and gold horizontal stripes.' },
    sweden: { name: 'Sweden', layout: 'cross', colors: ['blue', 'yellow'], symbol: 'none', symbolColor: null,
      capital: 'Stockholm', greeting: 'Hej', roman: 'hey', lang: 'sv-SE', continent: 'Europe',
      fact: 'Sweden has a yellow Nordic cross on a blue field.' },
    spain: { name: 'Spain', layout: 'h3w', colors: ['red', 'yellow', 'red'], symbol: 'none', symbolColor: null,
      capital: 'Madrid', greeting: '¡Hola!', roman: 'OH-lah', lang: 'es-ES', continent: 'Europe',
      fact: 'Spain’s flag has red, yellow and red stripes — the yellow stripe is twice as wide.' },
    thailand: { name: 'Thailand', layout: 'h5', colors: ['red', 'white', 'blue', 'white', 'red'], symbol: 'none', symbolColor: null,
      capital: 'Bangkok', greeting: 'สวัสดี', roman: 'Sawasdee', lang: 'th-TH', continent: 'Asia',
      fact: 'Thailand’s flag has five stripes: red, white, blue, white, red — the blue middle stripe is the widest.' },
    vietnam: { name: 'Vietnam', layout: 'solid', colors: ['red'], symbol: 'star', symbolColor: 'yellow',
      capital: 'Hanoi', greeting: 'Xin chào', roman: 'sin chow', lang: 'vi-VN', continent: 'Asia',
      fact: 'Vietnam’s flag is a yellow five-pointed star on a red field.' },
    switzerland: { name: 'Switzerland', layout: 'cross', colors: ['red', 'white'], symbol: 'none', symbolColor: null,
      capital: 'Bern', greeting: 'Grüezi', roman: 'GRUE-tsi', lang: 'de-CH', continent: 'Europe',
      fact: 'Switzerland’s flag is red with a white cross — and the real flag is square!' },
    canada: { name: 'Canada', layout: 'v3', colors: ['red', 'white', 'red'], symbol: 'leaf', symbolColor: 'red',
      capital: 'Ottawa', greeting: 'Bonjour', roman: 'bon-ZHOOR', lang: 'fr-CA', continent: 'North America',
      fact: 'Canada’s flag has a red maple leaf between two red vertical bands.' },
    india: { name: 'India', layout: 'h3', colors: ['orange', 'white', 'green'], symbol: 'circle', symbolColor: 'blue',
      capital: 'New Delhi', greeting: 'नमस्ते', roman: 'Namaste', lang: 'hi-IN', continent: 'Asia',
      fact: 'India’s flag has saffron, white and green stripes, with the blue Ashoka Chakra wheel in the middle.' },
    nigeria: { name: 'Nigeria', layout: 'v3', colors: ['green', 'white', 'green'], symbol: 'none', symbolColor: null,
      capital: 'Abuja', greeting: 'Hello', roman: 'heh-LOH', lang: 'en-NG', continent: 'Africa',
      fact: 'Nigeria’s flag has three vertical bands: green, white, green.' },
    finland: { name: 'Finland', layout: 'cross', colors: ['white', 'blue'], symbol: 'none', symbolColor: null,
      capital: 'Helsinki', greeting: 'Hei', roman: 'hey', lang: 'fi-FI', continent: 'Europe',
      fact: 'Finland’s flag is a blue Nordic cross on a white field.' },
    colombia: { name: 'Colombia', layout: 'h3t', colors: ['yellow', 'blue', 'red'], symbol: 'none', symbolColor: null,
      capital: 'Bogotá', greeting: '¡Hola!', roman: 'OH-lah', lang: 'es-CO', continent: 'South America',
      fact: 'Colombia’s flag is yellow, blue and red — the yellow stripe is twice as wide as the blue and red stripes (2:1:1).' },
    austria: { name: 'Austria', layout: 'h3', colors: ['red', 'white', 'red'], symbol: 'none', symbolColor: null,
      capital: 'Vienna', greeting: 'Servus', roman: 'ZER-voos', lang: 'de-AT', continent: 'Europe',
      fact: 'Austria’s flag has red, white and red horizontal stripes.' },
    bhutan: { name: 'Bhutan', layout: 'solid', colors: ['yellow'], symbol: 'none', symbolColor: null, skip: true }
  };
  delete COUNTRIES.bhutan;

  var BAND_COUNTRIES = {
    baby: ['japan', 'poland', 'netherlands', 'italy', 'france'],
    kids: ['germany', 'sweden', 'spain', 'thailand', 'vietnam'],
    junior: ['switzerland', 'canada', 'india', 'nigeria', 'finland'],
    explorer: ['thailand', 'india', 'canada', 'switzerland', 'vietnam']
  };
  var BAND_SYMBOLS = { baby: ['none', 'circle'], kids: ['none', 'star'], junior: ['none', 'circle', 'cross', 'leaf'], explorer: ['none', 'circle', 'cross', 'leaf', 'star'] };
  var ALL_COLORS = ['white', 'red', 'blue', 'yellow', 'green', 'black', 'orange'];

  function starPoly(cx, cy, outer, inner) {
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var r = i % 2 === 0 ? outer : inner;
      var a = -Math.PI / 2 + i * Math.PI / 5;
      pts.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1));
    }
    return pts.join(' ');
  }

  function symbolInner(symbol, color) {
    var c = COLOR_HEX[color] || '#C9D3DF';
    if (symbol === 'circle') return '<circle cx="150" cy="100" r="36" fill="' + c + '"/>';
    if (symbol === 'star') return '<polygon points="' + starPoly(150, 100, 46, 19) + '" fill="' + c + '"/>';
    if (symbol === 'cross') return '<path d="M132 48 H168 V82 H202 V118 H168 V152 H132 V118 H98 V82 H132 Z" fill="' + c + '"/>';
    if (symbol === 'leaf') {
      var half = [[0, -46], [9, -27], [24, -34], [21, -15], [44, -12], [30, 4], [36, 21], [14, 16], [10, 33], [0, 25]];
      var pts = half.slice();
      for (var i = half.length - 1; i >= 0; i--) pts.push([-half[i][0], half[i][1]]);
      return '<polygon points="' + pts.map(function (p) { return (150 + p[0]) + ',' + (100 + p[1]); }).join(' ') + '" fill="' + c + '"/>' +
        '<rect x="147" y="118" width="6" height="24" rx="3" fill="' + c + '"/>';
    }
    return '';
  }

  /** Render a flag. If interactive=true, parts get data-flag-part attributes. */
  function flagSvg(cfg, opts) {
    var o = opts || {};
    var interactive = !!o.interactive;
    var sel = o.sel;
    var layout = cfg.layout;
    var colors = cfg.colors || [];
    var w = 300, h = 200;
    var s = '<svg class="flag-svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + (o.aria || 'Flag') + '">';
    s += '<defs><clipPath id="' + (o.clipId || 'flagClip') + '"><rect x="0" y="0" width="300" height="200" rx="16"/></clipPath></defs>';
    s += '<g clip-path="url(#' + (o.clipId || 'flagClip') + ')">';
    if (!layout) {
      s += '<rect x="0" y="0" width="300" height="200" fill="#F4F8FD"/><text x="150" y="106" text-anchor="middle" font-size="20" font-weight="700" fill="#8FA6BE">Pick a layout ↓</text>';
      s += '</g></svg>';
      return s;
    }
    function col(i) { return COLOR_HEX[colors[i]] || '#EDF2F8'; }
    function partAttr(i) { return interactive ? ' class="flag-part' + (sel === i ? ' is-sel' : '') + '" data-flag-part="' + i + '"' : ''; }
    var outl = ' stroke="' + (interactive ? '#B9CBE0' : 'none') + '" stroke-width="' + (interactive ? '2' : '0') + '"';
    if (layout === 'solid') {
      s += '<rect x="0" y="0" width="300" height="200" fill="' + col(0) + '"' + partAttr(0) + '/>';
    } else if (layout === 'h2') {
      s += '<rect x="0" y="0" width="300" height="100" fill="' + col(0) + '"' + partAttr(0) + '/>';
      s += '<rect x="0" y="100" width="300" height="100" fill="' + col(1) + '"' + partAttr(1) + '/>';
    } else if (layout === 'h3') {
      for (var i = 0; i < 3; i++) s += '<rect x="0" y="' + (i * 66.67).toFixed(1) + '" width="300" height="66.7" fill="' + col(i) + '"' + partAttr(i) + '/>';
    } else if (layout === 'h3w') {
      s += '<rect x="0" y="0" width="300" height="50" fill="' + col(0) + '"' + partAttr(0) + '/>';
      s += '<rect x="0" y="50" width="300" height="100" fill="' + col(1) + '"' + partAttr(1) + '/>';
      s += '<rect x="0" y="150" width="300" height="50" fill="' + col(2) + '"' + partAttr(2) + '/>';
    } else if (layout === 'h3t') {
      /* 2:1:1 — wide top stripe (e.g. Colombia: yellow 1/2, blue 1/4, red 1/4) */
      s += '<rect x="0" y="0" width="300" height="100" fill="' + col(0) + '"' + partAttr(0) + '/>';
      s += '<rect x="0" y="100" width="300" height="50" fill="' + col(1) + '"' + partAttr(1) + '/>';
      s += '<rect x="0" y="150" width="300" height="50" fill="' + col(2) + '"' + partAttr(2) + '/>';
    } else if (layout === 'h5') {
      for (var j = 0; j < 5; j++) s += '<rect x="0" y="' + (j * 40) + '" width="300" height="40" fill="' + col(j) + '"' + partAttr(j) + '/>';
    } else if (layout === 'v3') {
      for (var k = 0; k < 3; k++) s += '<rect x="' + (k * 100) + '" y="0" width="100" height="200" fill="' + col(k) + '"' + partAttr(k) + '/>';
    } else if (layout === 'cross') {
      s += '<rect x="0" y="0" width="300" height="200" fill="' + col(0) + '"' + partAttr(0) + '/>';
      s += '<path d="M96 0 H136 V74 H300 V124 H136 V200 H96 V124 H0 V74 H96 Z" fill="' + col(1) + '"' + partAttr(1) + '/>';
    }
    if (cfg.symbol && cfg.symbol !== 'none') {
      var sym = '<g' + (interactive ? ' class="flag-part flag-symbol' + (sel === 'symbol' ? ' is-sel' : '') + '" data-flag-part="symbol"' : '') + '>';
      sym += symbolInner(cfg.symbol, cfg.symbolColor || null) + '</g>';
      s += sym;
    }
    s += '</g>';
    if (interactive) s += '<rect x="0" y="0" width="300" height="200" rx="16" fill="none" stroke="#DCE7F3" stroke-width="4"/>';
    s += '</svg>';
    return s;
  }

  function layoutsFor(band) {
    var seen = [], out = [];
    BAND_COUNTRIES[band].forEach(function (id) {
      var l = COUNTRIES[id].layout;
      if (seen.indexOf(l) === -1 && l !== 'cross') { seen.push(l); out.push(l); }
    });
    if (BAND_COUNTRIES[band].some(function (id) { return COUNTRIES[id].layout === 'cross'; })) out.push('cross');
    return out;
  }
  function symsFor(band) { return BAND_SYMBOLS[band]; }

  function layoutIcon(layout) {
    var s = '<svg viewBox="0 0 36 24" width="34" height="24" aria-hidden="true"><rect x="1" y="1" width="34" height="22" rx="4" fill="#EDF2F8"/>';
    if (layout === 'solid') s += '<rect x="3" y="3" width="30" height="18" rx="3" fill="#B9CBE0"/>';
    if (layout === 'h2') s += '<rect x="3" y="3" width="30" height="9" fill="#B9CBE0"/><rect x="3" y="12" width="30" height="9" fill="#8FB0D1"/>';
    if (layout === 'h3') s += '<rect x="3" y="3" width="30" height="6" fill="#B9CBE0"/><rect x="3" y="9" width="30" height="6" fill="#FFFFFF"/><rect x="3" y="15" width="30" height="6" fill="#8FB0D1"/>';
    if (layout === 'h3w') s += '<rect x="3" y="3" width="30" height="4.5" fill="#B9CBE0"/><rect x="3" y="7.5" width="30" height="9" fill="#FFE08A"/><rect x="3" y="16.5" width="30" height="4.5" fill="#8FB0D1"/>';
    if (layout === 'h3t') s += '<rect x="3" y="3" width="30" height="9" fill="#FFE08A"/><rect x="3" y="12" width="30" height="4.5" fill="#8FB0D1"/><rect x="3" y="16.5" width="30" height="4.5" fill="#B9CBE0"/>';
    if (layout === 'h5') s += '<rect x="3" y="3" width="30" height="3.6" fill="#B9CBE0"/><rect x="3" y="6.6" width="30" height="3.6" fill="#FFFFFF"/><rect x="3" y="10.2" width="30" height="3.6" fill="#8FB0D1"/><rect x="3" y="13.8" width="30" height="3.6" fill="#FFFFFF"/><rect x="3" y="17.4" width="30" height="3.6" fill="#B9CBE0"/>';
    if (layout === 'v3') s += '<rect x="3" y="3" width="10" height="18" fill="#B9CBE0"/><rect x="13" y="3" width="10" height="18" fill="#FFFFFF"/><rect x="23" y="3" width="10" height="18" fill="#8FB0D1"/>';
    if (layout === 'cross') s += '<rect x="3" y="3" width="30" height="18" fill="#B9CBE0"/><rect x="14" y="3" width="6" height="18" fill="#FFD54F"/><rect x="3" y="9" width="30" height="6" fill="#FFD54F"/>';
    return s + '</svg>';
  }

  window.W5BGame.boot({
    id: 'flag-country-studio', no: '06', world: 'world', title: 'Flag & Country Studio',
    mascot: 'char-bemong.jpg', mascotName: 'Bemong',
    kicker: 'AROUND THE WORLD · FLAGS · CAPITALS · GREETINGS',
    sub: 'Choose a layout, paint each stripe, add a symbol — build the flag and unlock the country card.',
    mascotLine: '“Look at the model flag, then paint your own flag part by part: layout → colors → symbol. Every finished flag opens a country card!”',
    bandNotes: {
      baby: 'Solid & 2–3 stripes · color + circle symbol',
      kids: '5 stripes · Nordic cross · star symbol',
      junior: 'Crosses · maple leaf · circle symbol · capitals',
      explorer: 'Mixed 5-stripe · symbol + color combos · new countries'
    },
    howTo: [
      'Tap a layout (solid, stripes, vertical bands or cross). Then tap a part of your flag — or a part button — to choose what to paint.',
      'Tap a color chip to paint the selected part. Repeat for every stripe.',
      'Add a symbol (none, circle, star, cross, leaf) and paint it too if needed.',
      'Press ✅ Check flag. Correct → country card with capital, greeting and a fact. Not yet → a hint shows which part to check.'
    ],
    factNote: 'Flag fact: every part of a flag — layout, colors, symbol — has a meaning chosen by that country.',
    badge: 'Flag Artist',
    completeFact: function () { return 'You composed 5 national flags from layouts, colors and symbols — and met 5 capitals and greetings!'; },
    rounds: function (band) {
      return BAND_COUNTRIES[band].map(function (id, i) {
        var c = COUNTRIES[id];
        return {
          qaId: 'fcs-' + band + '-0' + (i + 1),
          countryId: id, country: c.name,
          target: { layout: c.layout, colors: c.colors.slice(), symbol: c.symbol, symbolColor: c.symbolColor },
          capital: c.capital, greeting: c.greeting, roman: c.roman, lang: c.lang, continent: c.continent, fact: c.fact,
          prompt: 'Build the flag of ' + c.name + '!',
          hint: 'Layout: ' + LAYOUT_NAME[c.layout] + '. ' + partNames(c.layout).map(function (pn, idx) {
            return pn + ' = ' + COLOR_NAME[c.colors[idx]];
          }).join(', ') + '.' + (c.symbol !== 'none' ? ' Symbol: ' + c.symbol + ' (' + COLOR_NAME[c.symbolColor] + ').' : ' No symbol.')
        };
      });
    },
    render: function (ctx) {
      var round = ctx.round;
      var target = round.target;
      var layout = null;
      var colors = [];
      var symbol = 'none';
      var symbolColor = null;
      var sel = null;
      var solved = false;
      var band = ctx.band;
      var layouts = layoutsFor(band);
      var symbols = symsFor(band);

      ctx.stage.innerHTML =
        '<div class="flag-wrap">' +
          '<div class="flag-model">' +
            '<p class="flag-model-title">🔎 Model flag: <b>' + ctx.esc(round.country) + '</b></p>' +
            flagSvg(target, { clipId: 'modelClip', aria: 'Model flag of ' + round.country }) +
          '</div>' +
          '<div class="flag-studio">' +
            '<p class="blueprint-label">🎨 Your flag</p>' +
            '<div id="flagCanvas">' + flagSvg({ layout: layout, colors: colors, symbol: symbol, symbolColor: symbolColor }, { interactive: true, sel: sel, clipId: 'liveClip', aria: 'Your flag' }) + '</div>' +
            '<div class="flag-row" id="layoutRow" role="group" aria-label="Flag layout"></div>' +
            '<div class="flag-parts" id="partRow" role="group" aria-label="Flag parts"></div>' +
            '<div class="flag-colors" id="colorRow" role="group" aria-label="Colors"></div>' +
            '<div class="flag-row" id="symbolRow" role="group" aria-label="Symbol"></div>' +
            '<div class="flag-actions">' +
              '<button class="ctrl-btn ctrl-btn--primary" type="button" id="checkFlagBtn">✅ Check flag</button>' +
            '</div>' +
          '</div>' +
          '<div class="flag-card" id="flagCard" hidden></div>' +
        '</div>';

      var canvas = document.getElementById('flagCanvas');
      var layoutRow = document.getElementById('layoutRow');
      var partRow = document.getElementById('partRow');
      var colorRow = document.getElementById('colorRow');
      var symbolRow = document.getElementById('symbolRow');
      var cardEl = document.getElementById('flagCard');

      function redraw() {
        canvas.innerHTML = flagSvg({ layout: layout, colors: colors, symbol: symbol, symbolColor: symbolColor }, { interactive: true, sel: sel, clipId: 'liveClip', aria: 'Your flag' });
        Array.prototype.forEach.call(canvas.querySelectorAll('[data-flag-part]'), function (el) {
          el.addEventListener('click', function (ev) {
            ev.stopPropagation();
            if (solved || !layout) return;
            var p = el.getAttribute('data-flag-part');
            sel = (p === 'symbol') ? 'symbol' : parseInt(p, 10);
            ctx.sfx('tap');
            redraw(); renderParts();
          });
        });
      }

      function renderLayouts() {
        var html = '';
        layouts.forEach(function (l) {
          html += '<button class="chip-btn layout-btn' + (layout === l ? ' is-on' : '') + '" type="button" data-layout="' + l + '" aria-pressed="' + (layout === l ? 'true' : 'false') + '">' +
            layoutIcon(l) + '<span>' + LAYOUT_NAME[l] + '</span></button>';
        });
        layoutRow.innerHTML = html;
        Array.prototype.forEach.call(layoutRow.querySelectorAll('.layout-btn'), function (b) {
          b.addEventListener('click', function () {
            if (solved) return;
            var l = b.getAttribute('data-layout');
            if (l !== layout) {
              layout = l;
              colors = [];
              for (var i = 0; i < partCount(l); i++) colors.push(null);
              sel = 0;
              if (symbol !== 'none' && symbolColor === null) symbolColor = 'white';
            }
            ctx.sfx('tap');
            redraw(); renderLayouts(); renderParts(); renderColors(); renderSymbols();
          });
        });
      }

      function renderParts() {
        if (!layout) { partRow.innerHTML = '<span class="flag-tip">First choose a layout ↑</span>'; return; }
        var names = partNames(layout);
        var html = '';
        names.forEach(function (n, i) {
          html += '<button class="chip-btn part-btn' + (sel === i ? ' is-on' : '') + '" type="button" data-part="' + i + '" aria-pressed="' + (sel === i ? 'true' : 'false') + '">' + ctx.esc(n) + '</button>';
        });
        if (symbol !== 'none') {
          html += '<button class="chip-btn part-btn' + (sel === 'symbol' ? ' is-on' : '') + '" type="button" data-part="symbol" aria-pressed="' + (sel === 'symbol' ? 'true' : 'false') + '">Symbol</button>';
        }
        partRow.innerHTML = html;
        Array.prototype.forEach.call(partRow.querySelectorAll('.part-btn'), function (b) {
          b.addEventListener('click', function () {
            if (solved) return;
            var p = b.getAttribute('data-part');
            sel = p === 'symbol' ? 'symbol' : parseInt(p, 10);
            ctx.sfx('tap');
            redraw(); renderParts();
          });
        });
      }

      function renderColors() {
        var html = '';
        ALL_COLORS.forEach(function (c) {
          html += '<button class="color-chip" type="button" data-color="' + c + '" aria-label="Paint ' + COLOR_NAME[c] + '" title="' + COLOR_NAME[c] + '" style="background:' + COLOR_HEX[c] + '"></button>';
        });
        colorRow.innerHTML = html;
        Array.prototype.forEach.call(colorRow.querySelectorAll('.color-chip'), function (b) {
          b.addEventListener('click', function () {
            if (solved) return;
            var c = b.getAttribute('data-color');
            if (!layout) { ctx.note('Choose a flag layout first!'); return; }
            if (sel === null) { ctx.note('Tap a part of the flag first, then pick a color.'); return; }
            if (sel === 'symbol') {
              if (symbol === 'none') { ctx.note('Add a symbol first!'); return; }
              symbolColor = c;
            } else {
              colors[sel] = c;
            }
            ctx.sfx('pop');
            redraw(); renderColors();
          });
        });
      }

      function symIcon(sym) {
        return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">' + (function () {
          if (sym === 'none') return '<circle cx="12" cy="12" r="8" fill="none" stroke="#B9CBE0" stroke-width="3"/><path d="M7 17 L17 7" stroke="#B9CBE0" stroke-width="3" stroke-linecap="round"/>';
          if (sym === 'circle') return '<circle cx="12" cy="12" r="8" fill="#5A6C85"/>';
          if (sym === 'star') return '<polygon points="12,2 15,9 22,9 16,13 18,21 12,16 6,21 8,13 2,9 9,9" fill="#5A6C85"/>';
          if (sym === 'cross') return '<path d="M10 3 H14 V10 H21 V14 H14 V21 H10 V14 H3 V10 H10 Z" fill="#5A6C85"/>';
          if (sym === 'leaf') return '<path d="M12 22 C5 16 6 6 12 2 C18 6 19 16 12 22 Z" fill="#5A6C85"/>';
          return '';
        })() + '</svg>';
      }

      function renderSymbols() {
        if (!layout) { symbolRow.innerHTML = ''; return; }
        var html = '<span class="flag-tip">Symbol:</span>';
        symbols.forEach(function (s) {
          html += '<button class="chip-btn sym-btn' + (symbol === s ? ' is-on' : '') + '" type="button" data-symbol="' + s + '" aria-pressed="' + (symbol === s ? 'true' : 'false') + '">' + symIcon(s) + '<span>' + (s === 'none' ? 'None' : s.charAt(0).toUpperCase() + s.slice(1)) + '</span></button>';
        });
        symbolRow.innerHTML = html;
        Array.prototype.forEach.call(symbolRow.querySelectorAll('.sym-btn'), function (b) {
          b.addEventListener('click', function () {
            if (solved) return;
            symbol = b.getAttribute('data-symbol');
            if (symbol === 'none') { symbolColor = null; if (sel === 'symbol') sel = 0; }
            else if (symbolColor === null) { symbolColor = 'white'; if (sel === null) sel = 'symbol'; }
            ctx.sfx('tap');
            redraw(); renderParts(); renderSymbols();
          });
        });
      }

      function sameList(a, b) {
        if (a.length !== b.length) return false;
        for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
        return true;
      }

      document.getElementById('checkFlagBtn').addEventListener('click', function () {
        if (solved) return;
        if (!layout) { ctx.oops('Choose a flag layout first — look at the model flag: how are the stripes arranged?'); return; }
        if (layout !== target.layout) {
          ctx.oops('Not yet! Look at the model flag: the layout is different. Try another layout.');
          return;
        }
        if (!sameList(colors, target.colors)) {
          for (var i = 0; i < colors.length; i++) {
            if (colors[i] !== target.colors[i]) {
              ctx.oops('Almost! Check the ' + partNames(layout)[i].toLowerCase() + ' — its color is not right yet.');
              return;
            }
          }
        }
        if (symbol !== target.symbol) {
          ctx.oops('The stripes are right! Now check the symbol: is there a symbol on the model flag?');
          return;
        }
        if (symbol !== 'none' && symbolColor !== target.symbolColor) {
          ctx.oops('So close! Check the color of the symbol.');
          return;
        }
        // success
        solved = true;
        ctx.sfx('correct');
        cardEl.hidden = false;
        cardEl.innerHTML =
          '<p class="flag-card-kicker">🎉 ' + ctx.esc(round.country) + ' — flag complete!</p>' +
          '<div class="flag-card-body">' +
            flagSvg(target, { clipId: 'cardClip', aria: round.country + ' flag' }) +
            '<div class="flag-facts">' +
              '<p><b>Capital:</b> ' + ctx.esc(round.capital) + '</p>' +
              '<p><b>Continent:</b> ' + ctx.esc(round.continent) + '</p>' +
              '<p><b>Greeting:</b> ' + ctx.esc(round.greeting) + ' <span class="roman">(' + ctx.esc(round.roman) + ')</span></p>' +
              '<button class="btn-blue hear-btn" type="button" id="greetBtn">🔊 Hear greeting</button>' +
              '<p class="flag-fact">💡 ' + ctx.esc(round.fact) + '</p>' +
            '</div>' +
          '</div>' +
          '<button class="ctrl-btn ctrl-btn--primary" type="button" id="nextFlagBtn">' + (ctx.roundNo + 1 < ctx.total ? 'Next flag ▶' : 'Finish studio ▶') + '</button>';
        document.getElementById('greetBtn').addEventListener('click', function () {
          ctx.say(round.greeting, round.lang); ctx.sfx('tap');
        });
        document.getElementById('nextFlagBtn').addEventListener('click', function () {
          ctx.complete({ praise: round.country + ' flag complete! 🎉', delay: 500 });
        });
        cardEl.scrollIntoView({ block: 'nearest' });
      });

      renderLayouts(); renderParts(); renderColors(); renderSymbols(); redraw();

      window.W5_QA = {
        solution: function () {
          return { layout: target.layout, colors: target.colors.slice(), symbol: target.symbol, symbolColor: target.symbolColor, parts: partNames(target.layout) };
        }
      };
    }
  });
})();
