/* EGGMONG 5 Worlds Batch 4A · 19 Science World — Cloud Type Sky
   Mechanic: adjust altitude and moisture sliders (1–4) and watch the sky cloud change:
   low + dry = stratus, low/mid + moist = fluffy cumulus, high = wispy cirrus,
   lots of moisture = rainy cumulonimbus. Match the cloud on the target card. No penalty. */
(function () {
  'use strict';

  var TYPES = {
    stratus: { name: 'Stratus', desc: 'Low, flat and gray-blue — like a blanket over the sky.', sky: 'Low altitude · little moisture' },
    cumulus: { name: 'Cumulus', desc: 'Fluffy white cotton puffs, low to middle in the sky.', sky: 'Low or middle altitude · moist air' },
    cirrus: { name: 'Cirrus', desc: 'High, thin and wispy — tiny ice crystals.', sky: 'High altitude · dry air' },
    cumulonimbus: { name: 'Cumulonimbus', desc: 'A tall rain cloud with lots of moisture.', sky: 'Lots of moisture · any height' }
  };
  var ALT_LABEL = { 1: 'Low', 2: 'Middle', 3: 'High', 4: 'Very high' };
  var MOIST_LABEL = { 1: 'Dry', 2: 'Light', 3: 'Moist', 4: 'Very wet' };

  function typeAt(alt, moist) {
    if (moist === 4) return alt === 4 ? 'cirrus' : 'cumulonimbus';
    if (alt === 4) return 'cirrus';
    if (alt === 3) return 'cirrus';
    if (alt === 1) return moist === 3 ? 'cumulus' : 'stratus';
    return moist === 1 ? 'stratus' : 'cumulus';
  }
  function cellsOf(target) {
    var out = [];
    for (var a = 1; a <= 4; a++) for (var m = 1; m <= 4; m++) if (typeAt(a, m) === target) out.push([a, m]);
    return out;
  }

  var ROUNDS = {
    baby: [
      { target: 'stratus', start: [2, 2] }, { target: 'cumulus', start: [1, 1] },
      { target: 'cirrus', start: [2, 2] }, { target: 'cumulonimbus', start: [2, 1] },
      { target: 'stratus', start: [3, 2] }
    ],
    kids: [
      { target: 'cumulus', start: [1, 1] }, { target: 'cumulonimbus', start: [2, 2] },
      { target: 'cirrus', start: [1, 3] }, { target: 'stratus', start: [3, 2] },
      { target: 'cumulus', start: [4, 1] }
    ],
    junior: [
      { target: 'cirrus', start: [2, 2] }, { target: 'cumulus', start: [1, 1] },
      { target: 'cumulonimbus', start: [3, 2] }, { target: 'stratus', start: [2, 3] },
      { target: 'cumulus', start: [4, 4] }
    ],
    explorer: [
      { target: 'cumulonimbus', start: [4, 1] }, { target: 'cirrus', start: [2, 3] },
      { target: 'stratus', start: [3, 3] }, { target: 'cumulus', start: [2, 1] },
      { target: 'cumulonimbus', start: [1, 2] }
    ]
  };

  function buildRounds(band) {
    var list = ROUNDS[band] || ROUNDS.kids;
    return list.map(function (item, i) {
      return {
        qaId: 'ct-' + band + '-0' + (i + 1),
        target: item.target, start: item.start.slice(), goalCells: cellsOf(item.target),
        prompt: 'Make a ' + TYPES[item.target].name + ' cloud: ' + TYPES[item.target].desc,
        speech: 'Make a ' + TYPES[item.target].name + ' cloud. ' + TYPES[item.target].desc + ' Slide the altitude and moisture to match.'
      };
    });
  }

  function cloudSvg(type, alt, moist) {
    var y = 104 - (alt - 1) * 20;
    var skyA = moist >= 4 ? '#BFD4E6' : (moist === 3 ? '#CBE8FA' : '#D8F0FF');
    var skyB = moist >= 4 ? '#DCE7F0' : '#F2FBFF';
    var art = '';
    if (type === 'stratus') {
      art = '<g class="ct-cloud ct-cloud--stratus"><rect x="52" y="' + (y - 14) + '" width="136" height="20" rx="10" fill="#C7D3E2"/><rect x="76" y="' + (y - 22) + '" width="96" height="18" rx="9" fill="#D6E0EC"/><rect x="66" y="' + (y - 4) + '" width="112" height="16" rx="8" fill="#B7C5D6"/></g>';
    } else if (type === 'cumulus') {
      art = '<g class="ct-cloud ct-cloud--cumulus"><ellipse cx="120" cy="' + (y - 4) + '" rx="50" ry="16" fill="#FFFFFF"/><circle cx="88" cy="' + (y - 12) + '" r="20" fill="#FFFFFF"/><circle cx="122" cy="' + (y - 22) + '" r="26" fill="#FFFFFF"/><circle cx="154" cy="' + (y - 10) + '" r="18" fill="#FFFFFF"/><ellipse cx="120" cy="' + (y - 2) + '" rx="46" ry="12" fill="#F4FAFF"/></g>';
    } else if (type === 'cirrus') {
      art = '<g class="ct-cloud ct-cloud--cirrus" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"><path d="M60 ' + (y - 10) + ' q22 -14 44 -2 q18 10 34 -6"/><path d="M96 ' + (y - 24) + ' q26 -12 52 2 q16 8 30 -2"/><path d="M70 ' + (y + 4) + ' q28 -10 56 0 q20 8 40 -4"/></g>';
    } else {
      art = '<g class="ct-cloud ct-cloud--cumulonimbus"><ellipse cx="120" cy="' + (y - 2) + '" rx="54" ry="18" fill="#A9B8CC"/><circle cx="86" cy="' + (y - 14) + '" r="22" fill="#B7C5D8"/><circle cx="120" cy="' + (y - 30) + '" r="28" fill="#C3D0E1"/><circle cx="156" cy="' + (y - 12) + '" r="20" fill="#B7C5D8"/><g stroke="#6FA8DC" stroke-width="3" stroke-linecap="round"><path d="M92 ' + (y + 20) + ' l-6 16"/><path d="M112 ' + (y + 22) + ' l-6 16"/><path d="M132 ' + (y + 20) + ' l-6 16"/><path d="M150 ' + (y + 20) + ' l-6 14"/></g></g>';
    }
    return '<svg class="ct-svg" viewBox="0 0 240 150" role="img" aria-label="' + TYPES[type].name + ' cloud"><defs><linearGradient id="ctSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + skyA + '"/><stop offset="1" stop-color="' + skyB + '"/></linearGradient></defs>' +
      '<rect x="0" y="0" width="240" height="150" rx="18" fill="url(#ctSky)"/>' +
      '<circle cx="204" cy="26" r="14" fill="#FFE27A"/>' +
      '<rect x="0" y="126" width="240" height="24" fill="#A8DB96"/>' +
      '<path d="M0 126 Q60 114 120 124 T240 122 V130 H0 Z" fill="#8FD18B"/>' +
      art +
      '<g opacity=".55"><path d="M24 ' + (104 - (alt - 1) * 20 + 16) + ' H216" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="4 6"/></g>' +
    '</svg>';
  }

  function render(ctx) {
    var r = ctx.round;
    var alt = r.start[0], moist = r.start[1];
    var done = false;

    function repaintSky() {
      var box = document.getElementById('ctSkyBox');
      var type = typeAt(alt, moist);
      if (box) box.innerHTML = cloudSvg(type, alt, moist);
      var a = document.getElementById('ctAltVal'); if (a) a.textContent = ALT_LABEL[alt] + ' (' + alt + ')';
      var m = document.getElementById('ctMoistVal'); if (m) m.textContent = MOIST_LABEL[moist] + ' (' + moist + ')';
      var n = document.getElementById('ctNow'); if (n) n.textContent = TYPES[type].name;
      var p = document.getElementById('ctPreview'); if (p) p.style.background = cloudBadgeColor(type);
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-alt]'), function (b) {
        var d = Number(b.getAttribute('data-alt'));
        b.disabled = (d < 0 && alt === 1) || (d > 0 && alt === 4);
      });
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-moist]'), function (b) {
        var d = Number(b.getAttribute('data-moist'));
        b.disabled = (d < 0 && moist === 1) || (d > 0 && moist === 4);
      });
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('.ct-seg'), function (s) {
        s.classList.toggle('is-on', Number(s.getAttribute('data-seg')) <= (s.dataset.kind === 'alt' ? alt : moist));
      });
    }
    function cloudBadgeColor(type) {
      if (type === 'stratus') return '#B7C5D6';
      if (type === 'cumulus') return '#FFFFFF';
      if (type === 'cirrus') return '#DCEBFA';
      return '#8FA3BD';
    }

    function markHtml(kind, values) {
      if (ctx.band !== 'baby') return '';
      var out = '';
      values.forEach(function (v) {
        out += '<span class="ct-mark" data-mark="' + kind + '" style="left:' + ((v - 0.5) / 4 * 100) + '%"></span>';
      });
      return out;
    }

    function sliderHtml(kind, label, valTextId, curVal, labelSet) {
      var segs = '';
      for (var i = 1; i <= 4; i++) segs += '<span class="ct-seg" data-kind="' + kind + '" data-seg="' + i + '"></span>';
      return '<div class="ct-slider">' +
        '<p class="ct-slider-title">' + label + ': <b id="' + valTextId + '">' + labelSet[curVal] + ' (' + curVal + ')</b></p>' +
        '<div class="ct-track"><div class="ct-segs">' + segs + '</div><div class="ct-marks" id="ctMarks-' + kind + '">' + '</div></div>' +
        '<div class="ct-btns">' +
          '<button class="ctrl-btn ct-step" type="button" data-' + kind + '="-1" aria-label="Lower ' + kind + '">−</button>' +
          '<button class="ctrl-btn ct-step" type="button" data-' + kind + '="1" aria-label="Raise ' + kind + '">+</button>' +
        '</div>' +
      '</div>';
    }

    function check() {
      if (done || ctx.isDone()) return;
      var type = typeAt(alt, moist);
      if (type === r.target) {
        done = true;
        ctx.sfx('correct');
        ctx.complete({ praise: 'Sky match! You made a ' + TYPES[r.target].name + ' cloud. ☁️', delay: 950 });
      }
    }

    function adjust(kind, delta) {
      if (done || ctx.isDone()) return;
      if (kind === 'alt') alt = Math.max(1, Math.min(4, alt + delta));
      else moist = Math.max(1, Math.min(4, moist + delta));
      ctx.sfx('slide');
      repaintSky();
      var type = typeAt(alt, moist);
      var s = document.getElementById('ctStatus');
      if (s && type !== r.target) {
        s.textContent = 'Right now the sky shows a ' + TYPES[type].name + '. Keep adjusting to match ' + TYPES[r.target].name + '.';
      }
      check();
    }

    ctx.stage.innerHTML =
      '<div class="ct-wrap">' +
        '<div class="ct-top">' +
          '<div class="ct-sky" id="ctSkyBox"></div>' +
          '<div class="ct-card">' +
            '<p class="ct-card-label">Target cloud</p>' +
            '<p class="ct-card-name">' + ctx.esc(TYPES[r.target].name) + '</p>' +
            '<p class="ct-card-desc">' + ctx.esc(TYPES[r.target].desc) + '</p>' +
            '<p class="ct-now">Now showing: <b id="ctNow">' + ctx.esc(TYPES[typeAt(alt, moist)].name) + '</b></p>' +
          '</div>' +
        '</div>' +
        sliderHtml('alt', 'Altitude', 'ctAltVal', alt, ALT_LABEL) +
        sliderHtml('moist', 'Moisture', 'ctMoistVal', moist, MOIST_LABEL) +
        '<p class="ct-status" id="ctStatus" role="status">Slide altitude and moisture until the sky cloud matches the target card. A wrong mix just shows another cloud!</p>' +
        '<p class="ct-note">Cloud shapes are simplified for learning. Real clouds come in many shapes and heights!</p>' +
      '</div>';

    Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-alt]'), function (b) {
      b.addEventListener('click', function () { adjust('alt', Number(b.getAttribute('data-alt'))); });
    });
    Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-moist]'), function (b) {
      b.addEventListener('click', function () { adjust('moist', Number(b.getAttribute('data-moist'))); });
    });
    if (ctx.band === 'baby') {
      var cells = r.goalCells;
      var alts = [], moists = [];
      cells.forEach(function (c) { if (alts.indexOf(c[0]) === -1) alts.push(c[0]); if (moists.indexOf(c[1]) === -1) moists.push(c[1]); });
      var ma = document.getElementById('ctMarks-alt'), mm = document.getElementById('ctMarks-moist');
      if (ma) ma.innerHTML = markHtml('alt', alts);
      if (mm) mm.innerHTML = markHtml('moist', moists);
    }
    repaintSky();

    window.W54A_QA = {
      solution: function () {
        var cur = [alt, moist];
        var best = r.goalCells[0], bestD = 99;
        r.goalCells.forEach(function (c) {
          var d = Math.abs(c[0] - alt) + Math.abs(c[1] - moist);
          if (d < bestD) { bestD = d; best = c; }
        });
        var wrongStep = null;
        var opts = [];
        if (alt > 1) opts.push(['alt', -1]); if (alt < 4) opts.push(['alt', 1]);
        if (moist > 1) opts.push(['moist', -1]); if (moist < 4) opts.push(['moist', 1]);
        for (var i = 0; i < opts.length; i++) {
          var o = opts[i];
          var na = alt + (o[0] === 'alt' ? o[1] : 0), nm = moist + (o[0] === 'moist' ? o[1] : 0);
          if (typeAt(na, nm) !== r.target) { wrongStep = o; break; }
        }
        return {
          target: r.target, cur: cur, typeNow: typeAt(alt, moist), goal: best, goalCells: r.goalCells.slice(),
          done: done, wrongStep: wrongStep
        };
      }
    };
  }

  window.EGG_4A_CONFIG = {
    id: 'cloud-type-sky', no: '19', world: 'science',
    title: 'Cloud Type Sky',
    kicker: 'SCIENCE WORLD · 19 · WEATHER WATCH',
    sub: 'Slide altitude and moisture to grow four sky clouds: flat stratus, fluffy cumulus, wispy cirrus and rainy cumulonimbus.',
    mascot: 'char-qumong.jpg', mascotName: 'Qumong',
    mascotLine: 'Clouds tell a story about the sky: how high they are and how wet the air is!',
    howTo: [
      'Read the target cloud card.',
      'Use the − and + buttons to change altitude and moisture. Watch the sky cloud change shape.',
      'When the sky shows the target cloud, it locks in with a cheer. Any other cloud is just a step on the way!'
    ],
    bandNotes: {
      baby: '2 clouds in the sky · target markers shown',
      kids: '4 cloud types · no markers',
      junior: '4 cloud types · trickier starts',
      explorer: '4 cloud types · hardest starts'
    },
    factNote: 'A cloud is tiny water drops or ice crystals floating in the air. Stratus are flat sheets, cumulus are fluffy heaps, cirrus are high wisps and cumulonimbus bring rain.',
    badge: 'Cloud Watcher',
    completeFact: function () { return 'You matched the sky: stratus = low flat, cumulus = fluffy, cirrus = high wispy, cumulonimbus = rainy!'; },
    rounds: buildRounds,
    render: render
  };

  window.W54AGame.boot(window.EGG_4A_CONFIG);
})();
