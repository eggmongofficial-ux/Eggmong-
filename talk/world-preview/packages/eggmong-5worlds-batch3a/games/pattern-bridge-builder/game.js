/* EGGMONG 5 Worlds Batch 3A · 11 Brain World — Pattern Bridge Builder
   Mechanic: bridge slots are filled left to right by tapping the tile that continues
   the two-attribute (colour + shape) repeating rule: AB / AAB / ABC / ABBC.
   The rule unit is shown as a ribbon. Wrong tile = gentle hint, no penalty. */
(function () {
  'use strict';
  var W = window.W53A;

  var COLORS = {
    coral: { fill: '#FF8A80', dark: '#E06A60' },
    sky: { fill: '#64B5F6', dark: '#3F93D6' },
    sunny: { fill: '#FFD54F', dark: '#E0B030' },
    mint: { fill: '#75DCC1', dark: '#45BFA0' },
    grape: { fill: '#B6A0F5', dark: '#8E77D6' }
  };
  var SHAPES = ['circle', 'square', 'triangle', 'star'];

  function tileSvg(t, px) {
    var c = COLORS[t.color] || COLORS.coral;
    var size = px || 40;
    var inner = '';
    if (t.shape === 'circle') inner = '<circle cx="24" cy="24" r="15" fill="' + c.fill + '" stroke="' + c.dark + '" stroke-width="3"/>';
    else if (t.shape === 'square') inner = '<rect x="10" y="10" width="28" height="28" rx="6" fill="' + c.fill + '" stroke="' + c.dark + '" stroke-width="3"/>';
    else if (t.shape === 'triangle') inner = '<path d="M24 8 L42 40 H6 Z" fill="' + c.fill + '" stroke="' + c.dark + '" stroke-width="3" stroke-linejoin="round"/>';
    else inner = '<path d="M24 6l5.3 11.2 12.2 1.6-8.9 8.6 2.2 12.2L24 33.8 13.2 39.6l2.2-12.2-8.9-8.6 12.2-1.6z" fill="' + c.fill + '" stroke="' + c.dark + '" stroke-width="3" stroke-linejoin="round"/>';
    return '<svg class="pbb-tile-svg" viewBox="0 0 48 48" width="' + size + '" height="' + size + '" aria-hidden="true">' +
      '<rect x="2" y="2" width="44" height="44" rx="12" fill="#FFFFFF"/>' + inner + '</svg>';
  }

  function key(t) { return t.color + '|' + t.shape; }
  function same(a, b) { return a.color === b.color && a.shape === b.shape; }
  function clone(t) { return { color: t.color, shape: t.shape }; }

  var PALS = [
    ['coral', 'sky', 'sunny'],
    ['mint', 'grape', 'coral'],
    ['sky', 'sunny', 'mint'],
    ['grape', 'coral', 'sky'],
    ['sunny', 'mint', 'grape']
  ];
  var SHAPE_SETS = [
    ['circle', 'square', 'triangle'],
    ['triangle', 'star', 'circle'],
    ['square', 'circle', 'star'],
    ['star', 'triangle', 'square'],
    ['circle', 'triangle', 'square']
  ];

  var UNIT = {
    AB: { name: 'AB', letters: ['A', 'B'], desc: 'A B · A B' },
    AAB: { name: 'AAB', letters: ['A', 'A', 'B'], desc: 'A A B · A A B' },
    ABC: { name: 'ABC', letters: ['A', 'B', 'C'], desc: 'A B C · A B C' },
    ABBC: { name: 'ABBC', letters: ['A', 'B', 'B', 'C'], desc: 'A B B C · A B B C' }
  };

  function makeUnitTiles(unitName, pal, shapes) {
    var letters = UNIT[unitName].letters;
    var map = {};
    var idx = 0;
    return letters.map(function (L) {
      if (!map[L]) {
        map[L] = { color: pal[idx % pal.length], shape: shapes[idx % shapes.length] };
        idx += 1;
      }
      return clone(map[L]);
    });
  }

  var BAND_CFG = {
    baby: { units: ['AB'], len: 4, shown: 2 },
    kids: { units: ['AB', 'AAB'], len: 5, shown: 2 },
    junior: { units: ['ABC', 'ABBC'], len: 6, shown: 2 },
    explorer: { units: ['ABBC', 'ABC', 'AAB'], len: 8, shown: 3 }
  };

  function buildRounds(band) {
    var cfg = BAND_CFG[band] || BAND_CFG.kids;
    var out = [];
    for (var i = 0; i < 5; i++) {
      var unitName = cfg.units[i % cfg.units.length];
      var unitTiles = makeUnitTiles(unitName, PALS[i % PALS.length], SHAPE_SETS[i % SHAPE_SETS.length]);
      var seq = [];
      for (var k = 0; k < cfg.len; k++) seq.push(clone(unitTiles[k % unitTiles.length]));
      var solution = [];
      for (var j = cfg.shown; j < cfg.len; j++) solution.push(key(seq[j]));
      var firstGap = cfg.shown;
      var correct = seq[firstGap];
      var pool = [];
      function add(t) {
        if (!t) return;
        var kk = key(t);
        if (kk === key(correct)) return;
        for (var m = 0; m < pool.length; m++) if (key(pool[m]) === kk) return;
        pool.push(clone(t));
      }
      var pal = PALS[i % PALS.length];
      var otherColors = pal.filter(function (c) { return c !== correct.color; });
      add({ color: correct.color, shape: SHAPES[(SHAPES.indexOf(correct.shape) + 1) % SHAPES.length] });
      add({ color: otherColors[0], shape: correct.shape });
      add({ color: otherColors[1] || otherColors[0], shape: SHAPES[(SHAPES.indexOf(correct.shape) + 2) % SHAPES.length] });
      if (band === 'junior' || band === 'explorer') {
        add({ color: correct.color, shape: SHAPES[(SHAPES.indexOf(correct.shape) + 3) % SHAPES.length] });
      }
      var tray = [clone(correct)].concat(pool).slice(0, band === 'baby' ? 3 : (band === 'kids' ? 3 : 4));
      tray = W.seededShuffle(tray, 900 + i * 37 + band.length * 11);
      var ruleText = unitTiles.map(function (t) { return t.color + ' ' + t.shape; }).join(' → ');
      out.push({
        qaId: 'pbb-' + band + '-0' + (i + 1),
        unitName: unitName,
        unitTiles: unitTiles,
        seq: seq,
        len: cfg.len,
        shown: cfg.shown,
        solution: solution,
        pal: pal,
        shapes: SHAPE_SETS[i % SHAPE_SETS.length],
        prompt: 'Look at the rule. Tap the next tile to build the bridge!',
        speech: 'Look at the pattern rule. Tap the tile that comes next on the bridge.',
        hint: 'Look at the rule ribbon: ' + UNIT[unitName].desc + '. Find the tile that continues the pattern.'
      });
    }
    return out;
  }

  function trayFor(r, filled, band) {
    var correct = r.seq[filled];
    var pool = [];
    function add(t) {
      if (!t) return;
      var kk = key(t);
      if (kk === key(correct)) return;
      if (pool.indexOf(kk) === -1) pool.push(kk);
    }
    var shapeIdx = r.shapes.indexOf(correct.shape);
    var otherColors = r.pal.filter(function (c) { return c !== correct.color; });
    add({ color: correct.color, shape: r.shapes[(shapeIdx + 1) % r.shapes.length] });
    add({ color: otherColors[0], shape: correct.shape });
    add({ color: otherColors[1] || otherColors[0], shape: r.shapes[(shapeIdx + 2) % r.shapes.length] });
    if (band === 'junior' || band === 'explorer') {
      add({ color: correct.color, shape: r.shapes[(shapeIdx + 3) % r.shapes.length] });
    }
    var tray = [key(correct)].concat(pool).slice(0, (band === 'baby' || band === 'kids') ? 3 : 4);
    return W.seededShuffle(tray, 900 + filled * 37 + band.length * 11);
  }

  function render(ctx) {
    var r = ctx.round;
    var state = { filled: r.shown, solved: false, wrong: 0, tray: trayFor(r, r.shown, ctx.band) };
    var unitDesc = UNIT[r.unitName].desc;

    ctx.stage.innerHTML =
      '<div class="pbb-wrap">' +
        '<div class="pbb-rule">' +
          '<p class="pbb-rule-label">Pattern rule · <b>' + ctx.esc(r.unitName) + '</b> <span class="pbb-rule-desc">' + ctx.esc(unitDesc) + '</span></p>' +
          '<div class="pbb-rule-tiles" id="pbbRule" aria-label="Rule unit">' +
            r.unitTiles.map(function (t, i) {
              return '<span class="pbb-rule-chip">' + tileSvg(t, 34) + '<em>' + ctx.esc(UNIT[r.unitName].letters[i]) + '</em></span>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div class="pbb-scene">' +
          '<div class="pbb-sky" aria-hidden="true"><span class="pbb-cloud">☁️</span><span class="pbb-cloud pbb-cloud--b">☁️</span></div>' +
          '<img class="pbb-egg" id="pbbEgg" src="../../assets/chars/char-eggmong.jpg" alt="Eggmong" width="46" height="46">' +
          '<div class="pbb-bridge" id="pbbBridge" role="group" aria-label="Pattern bridge slots"></div>' +
          '<div class="pbb-water" aria-hidden="true"></div>' +
        '</div>' +
        '<p class="pbb-progress" id="pbbProgress" role="status">Bridge ' + r.shown + ' / ' + r.len + ' tiles</p>' +
        '<div class="pbb-tray" id="pbbTray" role="group" aria-label="Tile tray"></div>' +
        '<p class="pbb-note">The tile goes on the next empty spot from the left.</p>' +
      '</div>';

    var bridge = document.getElementById('pbbBridge');
    var tray = document.getElementById('pbbTray');
    var prog = document.getElementById('pbbProgress');
    var egg = document.getElementById('pbbEgg');

    function paintBridge() {
      var html = '';
      for (var i = 0; i < r.len; i++) {
        if (i < state.filled) {
          html += '<span class="pbb-slot is-filled" data-slot="' + i + '" data-key="' + ctx.esc(key(r.seq[i])) + '">' + tileSvg(r.seq[i], 36) + '</span>';
        } else if (i === state.filled) {
          html += '<span class="pbb-slot is-next" data-slot="' + i + '">?</span>';
        } else {
          html += '<span class="pbb-slot" data-slot="' + i + '"></span>';
        }
      }
      bridge.innerHTML = html;
      var placed = state.filled - r.shown;
      var total = r.len - r.shown;
      var pct = total > 0 ? (placed / total) : 0;
      egg.style.left = (4 + pct * 82) + '%';
      prog.textContent = 'Bridge ' + state.filled + ' / ' + r.len + ' tiles';
    }

    function paintTray() {
      var html = '';
      state.tray.forEach(function (tk) {
        var parts = tk.split('|');
        var t = { color: parts[0], shape: parts[1] };
        html += '<button class="pbb-tile" type="button" data-tile="' + ctx.esc(tk) + '" aria-label="' + ctx.esc(t.color + ' ' + t.shape + ' tile') + '">' +
          tileSvg(t, 46) + '<span class="pbb-tile-name">' + ctx.esc(t.color + ' ' + t.shape) + '</span></button>';
      });
      tray.innerHTML = html;
      Array.prototype.forEach.call(tray.querySelectorAll('.pbb-tile'), function (b) {
        b.addEventListener('click', onTile);
      });
    }

    function glowCorrect() {
      var want = key(r.seq[state.filled]);
      var b = tray.querySelector('.pbb-tile[data-tile="' + want + '"]');
      if (b) b.classList.add('is-glow');
    }

    function onTile(ev) {
      if (state.solved || ctx.isDone()) return;
      var btn = ev.currentTarget;
      var tk = btn.getAttribute('data-tile');
      var want = key(r.seq[state.filled]);
      if (tk === want) {
        state.filled += 1;
        ctx.sfx('pop');
        paintBridge();
        if (state.filled >= r.len) {
          state.solved = true;
          egg.classList.add('is-cheer');
          paintTray();
          ctx.complete({ praise: 'Bridge complete! Eggmong crossed the river! 🌉', delay: 900 });
        } else {
          state.wrong = 0;
          state.tray = trayFor(r, state.filled, ctx.band);
          paintTray();
          var next = key(r.seq[state.filled]);
          var nb = tray.querySelector('.pbb-tile[data-tile="' + next + '"]');
          if (nb) nb.classList.add('is-next');
        }
      } else {
        state.wrong += 1;
        btn.classList.add('is-wrong');
        var el = btn;
        ctx.later(function () { el.classList.remove('is-wrong'); }, 420);
        var nextT = r.seq[state.filled];
        ctx.oops('Not that one. Look at the rule — the next tile should be ' + nextT.color + ' ' + nextT.shape + '.', true);
        if (state.wrong >= 2) glowCorrect();
      }
    }

    paintBridge();
    paintTray();
    var nb0 = tray.querySelector('.pbb-tile[data-tile="' + key(r.seq[state.filled]) + '"]');
    if (nb0) nb0.classList.add('is-next');

    window.W5_QA = {
      solution: function () {
        return { tiles: r.solution.slice(), next: state.filled < r.len ? key(r.seq[state.filled]) : null, filled: state.filled, total: r.len };
      }
    };
  }

  window.EGG_3A_CONFIG = {
    id: 'pattern-bridge-builder', no: '11', world: 'brain',
    title: 'Pattern Bridge Builder',
    kicker: 'BRAIN WORLD · 11 · PATTERN RULE',
    sub: 'Complete the bridge by continuing the colour-and-shape rule.',
    mascot: 'char-eggmong.jpg', mascotName: 'Eggmong',
    mascotLine: 'Look at the rule ribbon, then tap the tile that comes next so I can cross the bridge!',
    howTo: [
      'Look at the rule ribbon — it shows the colour-and-shape unit that repeats.',
      'Tap the tile in the tray that continues the pattern. It drops onto the next bridge spot.',
      'A wrong tile only shakes and gives a hint. Tap a tile again — there is no penalty.'
    ],
    bandNotes: {
      baby: 'AB rule · 4-tile bridge · 2 tiles to place · 3 choices',
      kids: 'AB & AAB rules · 5-tile bridge · 3 tiles to place',
      junior: 'ABC & ABBC rules · 6-tile bridge · 4 tiles to place · 4 choices',
      explorer: 'ABC, ABBC & AAB rules · 8-tile bridge · 5 tiles to place'
    },
    factNote: 'Pattern rules in this game are brand-new colour + shape sequences made for this prototype.',
    badge: 'Pattern Bridge Builder',
    rounds: buildRounds,
    render: render
  };

  window.W53AGame.boot(window.EGG_3A_CONFIG);
})();
