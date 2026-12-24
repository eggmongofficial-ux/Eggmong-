/* EGGMONG 5 Worlds Batch 3A · 13 Science World — Plant Needs Garden
   Mechanic: three sliders (sunlight, water, soil). Match the care needs for each growth
   stage and the seedling grows sprout → bud → bloom. Live plant feedback shows what is
   missing (too little or too much). Based on BBC Bitesize: plants need light, water and
   nutrients from soil — the right amount of each. No timer, no penalty. */
(function () {
  'use strict';
  var W = window.W53A;

  var SLIDERS = [
    { id: 'sun', label: 'Sunlight', icon: '☀️', low: 'too shady', high: 'too hot' },
    { id: 'water', label: 'Water', icon: '💧', low: 'too dry', high: 'too soggy' },
    { id: 'soil', label: 'Soil', icon: '🌱', low: 'soil is poor', high: 'soil is crowded' }
  ];

  var FLOWERS = ['#FF91B5', '#FFD54F', '#B6A0F5', '#FF8A80', '#64B5F6'];
  var STAGE_NAMES = ['Sprout', 'Bud', 'Bloom'];

  var BAND_CFG = {
    baby: { stages: 2, tol: 1, showTarget: true },
    kids: { stages: 3, tol: 1, showTarget: true },
    junior: { stages: 3, tol: 0, showTarget: true },
    explorer: { stages: 3, tol: 0, showTarget: false }
  };

  function buildRound(band, i) {
    var cfg = BAND_CFG[band] || BAND_CFG.kids;
    var rnd = W.rng(7600 + i * 137 + band.length * 29);
    var stages = [];
    var prev = null;
    for (var s = 0; s < cfg.stages; s++) {
      var sun, water, soil, guard = 0;
      do {
        sun = 2 + Math.floor(rnd() * 4);      // 2..5
        water = 1 + Math.floor(rnd() * 3);    // 1..3
        soil = 2 + Math.floor(rnd() * 3);     // 2..4
        guard += 1;
      } while (prev && guard < 30 && Math.abs(prev.sun - sun) + Math.abs(prev.water - water) + Math.abs(prev.soil - soil) < 3);
      prev = { sun: sun, water: water, soil: soil };
      stages.push({ sun: sun, water: water, soil: soil, label: STAGE_NAMES[cfg.stages === 2 ? (s === 0 ? 0 : 2) : s] });
    }
    return {
      qaId: 'png-' + band + '-0' + (i + 1),
      stages: stages,
      tol: cfg.tol,
      showTarget: cfg.showTarget,
      flower: FLOWERS[i % FLOWERS.length],
      prompt: 'Move the sunlight, water and soil sliders to help the seedling grow!',
      speech: 'Move the sunlight, water and soil sliders. When the seedling has just what it needs, it grows from sprout to bud to bloom.'
    };
  }

  function buildRounds(band) {
    var out = [];
    for (var i = 0; i < 5; i++) out.push(buildRound(band, i));
    return out;
  }

  function plantSvg(stage, flower, mood) {
    var stemTop = stage === 0 ? 70 : (stage === 1 ? 52 : 40);
    var bloom = stage === 2;
    var bud = stage === 1;
    var leaves = '';
    if (stage >= 0) {
      leaves += '<path d="M60 ' + (stemTop + 26) + ' C42 ' + (stemTop + 22) + ' 34 ' + (stemTop + 14) + ' 36 ' + (stemTop + 8) + ' C48 ' + (stemTop + 10) + ' 56 ' + (stemTop + 16) + ' 60 ' + (stemTop + 24) + ' Z" fill="#75DCC1"/>';
      leaves += '<path d="M60 ' + (stemTop + 34) + ' C78 ' + (stemTop + 30) + ' 86 ' + (stemTop + 22) + ' 84 ' + (stemTop + 16) + ' C72 ' + (stemTop + 18) + ' 64 ' + (stemTop + 24) + ' 60 ' + (stemTop + 32) + ' Z" fill="#5BC98D"/>';
    }
    var head = '';
    if (bloom) {
      head = '<g class="png-bloom">' +
        '<circle cx="60" cy="24" r="9" fill="#FFD54F"/>' +
        '<g fill="' + flower + '">' +
          '<circle cx="60" cy="9" r="8"/><circle cx="75" cy="17" r="8"/><circle cx="71" cy="35" r="8"/><circle cx="49" cy="35" r="8"/><circle cx="45" cy="17" r="8"/>' +
        '</g>' +
        '<circle cx="60" cy="24" r="6" fill="#FFD54F"/></g>';
    } else if (bud) {
      head = '<g class="png-bud"><ellipse cx="60" cy="' + (stemTop - 2) + '" rx="8" ry="11" fill="' + flower + '"/><path d="M54 ' + (stemTop + 2) + ' Q60 ' + (stemTop + 10) + ' 66 ' + (stemTop + 2) + '" fill="#5BC98D"/></g>';
    } else {
      head = '<g class="png-sprout"><ellipse cx="60" cy="' + (stemTop - 2) + '" rx="6" ry="8" fill="#75DCC1"/></g>';
    }
    var droop = mood === 'droop' ? ' transform="rotate(8 60 110)"' : '';
    return '<svg viewBox="0 0 120 130" class="png-plant-svg" aria-hidden="true">' +
      '<rect x="0" y="100" width="120" height="30" rx="10" fill="#E8D8C0"/>' +
      '<g' + droop + '>' +
        '<rect x="56" y="' + stemTop + '" width="8" height="' + (100 - stemTop) + '" rx="4" fill="#5BC98D"/>' +
        leaves + head +
      '</g>' +
      '<path d="M30 100 h60 l-8 26 a6 6 0 0 1 -6 4 h-32 a6 6 0 0 1 -6 -4 z" fill="#FFB477" stroke="#E09A5C" stroke-width="3"/>' +
      '</svg>';
  }

  function render(ctx) {
    var r = ctx.round;
    var tol = r.tol;
    var state = { stage: 0, vals: { sun: 0, water: 5, soil: 0 }, solved: false, advancing: false };

    function targetOf(stageIdx) { return r.stages[Math.min(stageIdx, r.stages.length - 1)]; }

    ctx.stage.innerHTML =
      '<div class="png-wrap">' +
        '<div class="png-scene">' +
          '<span class="png-sun" aria-hidden="true">☀️</span>' +
          '<div class="png-plant" id="pngPlant"></div>' +
          '<div class="png-stageinfo">' +
            '<p class="png-grownum" id="pngGrowNum">Growth stage 1 / ' + r.stages.length + '</p>' +
            '<p class="png-stagename" id="pngStageName">' + ctx.esc(r.stages[0].label) + '</p>' +
            '<p class="png-sub" id="pngCareNeed">Tend the seedling so it can grow.</p>' +
          '</div>' +
        '</div>' +
        '<div class="png-sliders" id="pngSliders"></div>' +
        '<p class="png-status" id="pngStatus" role="status">Move the sliders and watch the plant.</p>' +
      '</div>';

    var slidersEl = document.getElementById('pngSliders');
    var plantEl = document.getElementById('pngPlant');
    var stageNameEl = document.getElementById('pngStageName');
    var growNumEl = document.getElementById('pngGrowNum');
    var careNeed = document.getElementById('pngCareNeed');
    var statusEl = document.getElementById('pngStatus');

    var slHtml = '';
    SLIDERS.forEach(function (s) {
      slHtml += '<div class="png-row" data-slider-row="' + s.id + '">' +
        '<div class="png-row-head"><label class="png-label" for="pngRange-' + s.id + '">' + s.icon + ' ' + ctx.esc(s.label) + '</label>' +
        '<span class="png-val" id="pngVal-' + s.id + '">' + state.vals[s.id] + '</span>' +
        '<span class="png-target" id="pngTarget-' + s.id + '"></span></div>' +
        '<div class="png-controls">' +
          '<button class="ctrl-btn png-step" type="button" data-slider="' + s.id + '" data-step="-1" aria-label="Less ' + ctx.esc(s.label) + '">−</button>' +
          '<input class="png-range" type="range" id="pngRange-' + s.id + '" min="0" max="5" step="1" value="' + state.vals[s.id] + '" aria-label="' + ctx.esc(s.label) + ' amount">' +
          '<button class="ctrl-btn png-step" type="button" data-slider="' + s.id + '" data-step="1" aria-label="More ' + ctx.esc(s.label) + '">＋</button>' +
        '</div>' +
      '</div>';
    });
    slidersEl.innerHTML = slHtml;

    function paintTargets() {
      SLIDERS.forEach(function (s) {
        var el = document.getElementById('pngTarget-' + s.id);
        if (!el) return;
        if (!r.showTarget) { el.textContent = '🔍 Plant clue'; return; }
        var t = targetOf(state.stage)[s.id];
        el.textContent = tol > 0 ? ('Good: ' + Math.max(0, t - tol) + '–' + Math.min(5, t + tol)) : ('Good: ' + t);
      });
    }

    function matches() {
      var t = targetOf(state.stage);
      return SLIDERS.every(function (s) { return Math.abs(state.vals[s.id] - t[s.id]) <= tol; });
    }

    function feedback() {
      var t = targetOf(state.stage);
      var msgs = [];
      SLIDERS.forEach(function (s) {
        var v = state.vals[s.id], tv = t[s.id];
        var d = v - tv;
        if (Math.abs(d) <= tol) {
          msgs.push(s.icon + ' ' + s.label + ' feels just right.');
        } else if (d < 0) {
          msgs.push(s.icon + ' The plant needs MORE ' + s.label.toLowerCase() + ' (' + s.low + ').');
        } else {
          msgs.push(s.icon + ' Too much ' + s.label.toLowerCase() + ' (' + s.high + ').');
        }
      });
      return msgs;
    }

    function paintPlant() {
      plantEl.innerHTML = plantSvg(state.stage, r.flower, matches() ? 'happy' : 'droop');
      plantEl.classList.toggle('is-happy', matches());
      stageNameEl.textContent = targetOf(state.stage).label;
      growNumEl.textContent = 'Growth stage ' + (state.stage + 1) + ' / ' + r.stages.length;
      ctx.stage.setAttribute('data-grow', String(state.stage));
      ctx.stage.setAttribute('data-grow-total', String(r.stages.length));
      var need = targetOf(state.stage).label;
      careNeed.textContent = (state.stage + 1 < r.stages.length)
        ? ('Now: ' + need + ' — give it just what it needs to grow.')
        : ('Final step: help it reach full bloom!');
    }

    function paintVals() {
      SLIDERS.forEach(function (s) {
        var vEl = document.getElementById('pngVal-' + s.id);
        var rEl = document.getElementById('pngRange-' + s.id);
        if (vEl) vEl.textContent = String(state.vals[s.id]);
        if (rEl && Number(rEl.value) !== state.vals[s.id]) rEl.value = String(state.vals[s.id]);
      });
    }

    function check() {
      paintVals();
      paintPlant();
      if (state.solved || ctx.isDone()) return;
      var msgs = feedback();
      if (matches()) {
        if (state.advancing) return;
        state.advancing = true;
        statusEl.textContent = 'Just right! The seedling is growing…';
        ctx.sfx('pop');
        ctx.later(function () {
          state.advancing = false;
          if (state.solved || ctx.isDone()) return;
          if (state.stage + 1 < r.stages.length) {
            state.stage += 1;
            paintTargets();
            paintPlant();
            statusEl.textContent = 'It grew into a ' + targetOf(state.stage).label.toLowerCase() + '! Now find what it needs next.';
            ctx.sfx('correct');
          } else {
            state.solved = true;
            statusEl.textContent = 'In full bloom! Sunlight, water and soil were just right.';
            ctx.complete({ praise: 'Your plant is in full bloom! 🌸 Sunlight, water and soil were just right.', delay: 950 });
          }
        }, 420);
      } else {
        statusEl.textContent = msgs.join('  ');
      }
    }

    function setVal(id, v) {
      if (state.solved || ctx.isDone()) return;
      v = Math.max(0, Math.min(5, v));
      if (state.vals[id] === v) return;
      state.vals[id] = v;
      ctx.sfx('slide');
      check();
    }

    Array.prototype.forEach.call(slidersEl.querySelectorAll('.png-step'), function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-slider');
        setVal(id, state.vals[id] + Number(b.getAttribute('data-step')));
      });
    });
    SLIDERS.forEach(function (s) {
      var inp = document.getElementById('pngRange-' + s.id);
      if (inp) inp.addEventListener('input', function () { setVal(s.id, Number(inp.value)); });
    });

    paintTargets();
    paintVals();
    paintPlant();
    statusEl.textContent = feedback().join('  ');

    window.W5_QA = {
      solution: function () {
        return {
          stage: state.stage,
          totalStages: r.stages.length,
          tol: tol,
          stages: r.stages.map(function (st) { return { sun: st.sun, water: st.water, soil: st.soil, label: st.label }; }),
          vals: { sun: state.vals.sun, water: state.vals.water, soil: state.vals.soil }
        };
      }
    };
  }

  window.EGG_3A_CONFIG = {
    id: 'plant-needs-garden',
    no: '13', world: 'science',
    title: 'Plant Needs Garden',
    kicker: 'SCIENCE WORLD · 13 · PLANTS',
    sub: 'Slide sunlight, water and soil to the right amounts and grow a seedling from sprout to bud to bloom.',
    mascot: 'char-raramong.jpg', mascotName: 'Raramong',
    mascotLine: 'Plants need just the right amount of light, water and soil nutrients. Let us tend the garden!',
    howTo: [
      'Look at the plant and read what it needs: more sunlight, water or soil.',
      'Slide the three sliders or use the − and ＋ buttons.',
      'Each time the amounts are just right, the seedling grows one stage: sprout → bud → bloom.'
    ],
    bandNotes: {
      baby: '2 growth stages · wide Good zones shown (±1)',
      kids: '3 growth stages · wide Good zones shown (±1)',
      junior: '3 growth stages · exact Good amount shown',
      explorer: '3 growth stages · no numbers — read the plant clues only'
    },
    factNote: 'Plants need light, water and nutrients from soil in the right amounts. Too little or too much can make a plant wilt (BBC Bitesize).',
    badge: 'Garden Grower',
    rounds: buildRounds,
    render: render
  };

  window.W53AGame.boot(window.EGG_3A_CONFIG);
})();
