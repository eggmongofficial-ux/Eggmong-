/* EGGMONG 5 Worlds Batch 4A · 16 Science World — Volcano Layers Lab
   Mechanic: stack Earth's inside layers in order (crust → mantle → outer core → inner core),
   then set the pressure gauge into the gentle zone and press Erupt for a cartoon volcano.
   A simplified pretend model — not real volcano prediction. No penalty. */
(function () {
  'use strict';

  var LAYERS = [
    { id: 'crust', name: 'Crust', color: '#9BD48B', edge: '#6DB55E', clue: 'thin outer skin', depth: '0 km', fact: 'The crust is Earth\u2019s thin outer skin — land and ocean floor.' },
    { id: 'mantle', name: 'Mantle', color: '#FFA45C', edge: '#E0803A', clue: 'thick hot rock', depth: 'about 35 km', fact: 'The mantle is thick hot rock that moves very slowly.' },
    { id: 'outercore', name: 'Outer core', color: '#FFC94D', edge: '#E0A320', clue: 'liquid metal', depth: 'about 2,900 km', fact: 'The outer core is liquid iron and nickel.' },
    { id: 'innercore', name: 'Inner core', color: '#FFE98A', edge: '#E6C64B', clue: 'solid metal ball', depth: 'about 5,150 km', fact: 'The inner core is a solid ball of iron and nickel.' }
  ];
  var ORDER = ['crust', 'mantle', 'outercore', 'innercore'];

  var CFG = {
    baby: { half: 20, centers: [50, 40, 60, 50, 70], starts: [10, 70, 20, 0, 30] },
    kids: { half: 15, centers: [50, 60, 40, 50, 70], starts: [10, 80, 20, 0, 30] },
    junior: { half: 10, centers: [50, 60, 40, 70, 30], starts: [0, 80, 20, 100, 10] },
    explorer: { half: 5, centers: [55, 45, 65, 35, 50], starts: [0, 90, 10, 80, 20] }
  };

  function layerById(id) {
    for (var i = 0; i < LAYERS.length; i++) if (LAYERS[i].id === id) return LAYERS[i];
    return LAYERS[0];
  }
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
    var c = CFG[band] || CFG.kids;
    var out = [];
    for (var i = 0; i < 5; i++) {
      var center = c.centers[i], half = c.half;
      var lo = Math.max(0, center - half), hi = Math.min(100, center + half);
      out.push({
        qaId: 'vl-' + band + '-0' + (i + 1),
        order: ORDER.slice(), tray: shuffle(ORDER, 7 + i * 13 + band.length),
        lo: lo, hi: hi, start: c.starts[i],
        prompt: 'Build Earth\u2019s layers from the outside in: crust, mantle, outer core, inner core. Then set the pressure to the gentle zone.',
        speech: 'Build Earth\u2019s layers from the outside in. Tap a layer, then tap the slot where it belongs. When the four layers are stacked, set the pressure to the gentle zone and tap Erupt.'
      });
    }
    return out;
  }

  function render(ctx) {
    var r = ctx.round;
    var placed = [null, null, null, null];
    var filled = 0;
    var pressure = r.start;
    var phase = 'stack';
    var erupting = false;
    var wrongTries = 0;

    function slotClue(i) {
      if (ctx.band === 'baby') return LAYERS[i].name;
      if (ctx.band === 'kids') return LAYERS[i].clue;
      if (ctx.band === 'junior') return LAYERS[i].depth;
      return '';
    }

    function stackHtml() {
      var out = '<div class="vl-stack" role="group" aria-label="Earth layer slots">';
      for (var i = 0; i < 4; i++) {
        var l = placed[i] ? layerById(placed[i]) : null;
        var clue = slotClue(i);
        out += '<button class="vl-slot' + (l ? ' is-filled' : '') + '" type="button" data-slot="' + i + '"' +
          (l ? ' style="background:' + l.color + ';border-color:' + l.edge + '"' : '') +
          ' aria-label="' + (l ? l.name + ' placed' : 'Layer slot ' + (i + 1)) + '">' +
          '<span class="vl-slot-no">' + (i + 1) + '</span>' +
          '<span class="vl-slot-name">' + (l ? ctx.esc(l.name) : ctx.esc(clue || '?')) + '</span>' +
          (l ? '<span class="vl-slot-depth">' + ctx.esc(l.depth) + '</span>' : '') +
          '</button>';
      }
      out += '</div>';
      return out;
    }

    function trayHtml() {
      var out = '<div class="vl-tray" role="group" aria-label="Layer cards">';
      r.tray.forEach(function (id) {
        var l = layerById(id);
        var used = placed.indexOf(id) !== -1;
        out += '<button class="vl-card' + (used ? ' is-used' : '') + '" type="button" data-layer="' + l.id + '"' + (used ? ' disabled' : '') +
          ' aria-label="' + ctx.esc(l.name) + ' layer card"><span class="vl-swatch" style="background:' + l.color + ';border-color:' + l.edge + '"></span>' +
          '<span class="vl-card-name">' + ctx.esc(l.name) + '</span></button>';
      });
      out += '</div>';
      return out;
    }

    function volcanoHtml() {
      var pct = pressure;
      var pClass = pressure >= r.lo && pressure <= r.hi ? ' is-in' : '';
      return '<div class="vl-scene' + (erupting ? ' is-erupting' : '') + '">' +
        '<svg class="vl-volcano" viewBox="0 0 200 130" aria-hidden="true">' +
          '<rect x="0" y="0" width="200" height="130" rx="16" fill="#DFF3FF"/>' +
          '<circle cx="164" cy="24" r="12" fill="#FFD54F"/>' +
          '<ellipse cx="46" cy="30" rx="18" ry="8" fill="#FFFFFF" opacity=".9"/><ellipse cx="70" cy="38" rx="14" ry="6" fill="#FFFFFF" opacity=".8"/>' +
          '<path d="M0 104 Q50 92 100 100 T200 100 V130 H0 Z" fill="#8FD18B"/>' +
          '<path d="M28 118 L74 52 Q100 40 126 52 L172 118 Z" fill="#9C7B6B"/>' +
          '<path d="M74 52 Q100 40 126 52 L118 62 Q100 54 82 62 Z" fill="#FF8A65"/>' +
          '<path d="M62 74 Q80 66 92 74 T116 74" stroke="#B59584" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>' +
          '<g class="vl-lava">' +
            '<path d="M86 56 Q100 30 114 56 Q108 44 100 46 Q92 44 86 56 Z" fill="#FF7043"/>' +
            '<circle class="vl-blob vl-blob--a" cx="92" cy="44" r="6" fill="#FFB74D"/>' +
            '<circle class="vl-blob vl-blob--b" cx="108" cy="38" r="5" fill="#FF8A65"/>' +
            '<circle class="vl-blob vl-blob--c" cx="100" cy="26" r="4" fill="#FFD54F"/>' +
          '</g>' +
          '<g class="vl-magma" opacity=".9">' +
            '<circle class="vl-bubble" cx="92" cy="96" r="5" fill="#FFD54F"/><circle class="vl-bubble" cx="108" cy="106" r="6" fill="#FFB74D"/>' +
          '</g>' +
        '</svg>' +
        (phase === 'stack' ? '' : '<div class="vl-gauge' + pClass + '">' +
          '<p class="vl-gauge-title">Pressure <b id="vlPVal">' + pct + '</b></p>' +
          '<div class="vl-gauge-track" aria-hidden="true">' +
            '<span class="vl-gauge-zone" style="left:' + r.lo + '%;width:' + (r.hi - r.lo) + '%"></span>' +
            '<span class="vl-gauge-fill" style="width:' + pct + '%"></span>' +
          '</div>' +
          '<div class="vl-gauge-btns">' +
            '<button class="ctrl-btn vl-pbtn" type="button" data-p="-10" aria-label="Lower pressure by 10">−10</button>' +
            '<button class="ctrl-btn vl-pbtn" type="button" data-p="10" aria-label="Raise pressure by 10">+10</button>' +
          '</div>' +
          '<p class="vl-gauge-note">Gentle zone: ' + r.lo + '–' + r.hi + '</p>' +
          '<button class="ctrl-btn ctrl-btn--primary vl-erupt" type="button" id="vlEruptBtn">🌋 Erupt</button>' +
        '</div>') +
      '</div>';
    }

    function statusText() {
      if (phase === 'done') return 'Gentle eruption! You built Earth\u2019s layers and set the pressure just right.';
      if (phase === 'stack') return filled === 0 ? 'Tap a layer card, then tap the matching slot from the top (outside) down.' : 'Layer ' + filled + ' of 4 stacked. Keep going from the outside in!';
      if (pressure < r.lo) return 'Pressure is low. Tap +10 to add a little more.';
      if (pressure > r.hi) return 'Pressure is high. Tap −10 to ease it down.';
      return 'The gauge is in the gentle zone! Tap Erupt.';
    }

    function paint() {
      var wrap = document.getElementById('vlWrap');
      if (wrap) wrap.innerHTML = volcanoHtml() + (phase === 'stack' ? '<div id="vlTrayWrap">' + trayHtml() + '</div>' : '') + '<div id="vlStackWrap">' + stackHtml() + '</div>';
      var s = document.getElementById('vlStatus'); if (s) s.textContent = statusText();
      var c = document.getElementById('vlCount'); if (c) c.textContent = filled + ' / 4';
      wire();
    }

    function wire() {
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-layer]'), function (b) {
        b.addEventListener('click', function () {
          if (ctx.isDone() || phase !== 'stack') return;
          selected = b.getAttribute('data-layer');
          ctx.sfx('tap');
          paintSelection();
        });
      });
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-slot]'), function (b) {
        b.addEventListener('click', function () { tapSlot(Number(b.getAttribute('data-slot'))); });
      });
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-p]'), function (b) {
        b.addEventListener('click', function () { changePressure(Number(b.getAttribute('data-p'))); });
      });
      var eb = document.getElementById('vlEruptBtn');
      if (eb) eb.addEventListener('click', erupt);
    }

    function paintSelection() {
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-layer]'), function (b) {
        b.classList.toggle('is-sel', b.getAttribute('data-layer') === selected);
      });
      ctx.speak(layerById(selected).name);
    }

    var selected = null;

    function tapSlot(i) {
      if (ctx.isDone() || phase !== 'stack') return;
      if (placed[i]) { ctx.note('That slot is already filled.'); return; }
      if (!selected) { ctx.note('Pick a layer card first, then tap its slot.'); ctx.sfx('oops'); return; }
      if (selected === r.order[i]) {
        placed[i] = selected;
        filled += 1;
        selected = null;
        wrongTries = 0;
        ctx.sfx('pop');
        if (filled === 4) {
          phase = 'pressure';
          ctx.speak('All four layers are stacked! Now set the pressure to the gentle zone.');
        }
        paint();
      } else {
        wrongTries += 1;
        ctx.oops('Not that layer here. Earth\u2019s layers go from the thin outer skin to the deep solid core.');
        var el = ctx.stage.querySelector('[data-slot="' + i + '"]');
        if (el) { el.classList.add('is-shake'); window.setTimeout(function () { el.classList.remove('is-shake'); }, 400); }
        if (wrongTries >= 2) ctx.note('Hint: slot 1 is the crust (thin outer skin), then mantle, outer core, inner core.');
      }
    }

    function changePressure(delta) {
      if (ctx.isDone() || phase !== 'pressure' || erupting) return;
      pressure = Math.max(0, Math.min(100, pressure + delta));
      ctx.sfx('slide');
      paint();
    }

    function erupt() {
      if (ctx.isDone() || phase !== 'pressure' || erupting) return;
      if (pressure < r.lo) { ctx.oops('Too gentle — the pressure is low. Tap +10 to add a little more.'); return; }
      if (pressure > r.hi) { ctx.oops('Careful — the pressure is too high. Tap −10 to ease it down.'); return; }
      erupting = true;
      phase = 'done';
      ctx.sfx('win');
      paint();
      ctx.speak('Whoosh! A gentle cartoon eruption.');
      ctx.later(function () {
        ctx.complete({ praise: 'Layers stacked and gentle eruption! 🌋', delay: 700 });
      }, 1100);
    }

    ctx.stage.innerHTML =
      '<div class="vl-wrap" id="vlWrap"></div>' +
      '<div class="vl-foot">' +
        '<span class="vl-chip">Stacked: <b id="vlCount">0 / 4</b></span>' +
        '<span class="vl-chip">Round order: crust → mantle → outer core → inner core</span>' +
      '</div>' +
      '<p class="vl-status" id="vlStatus" role="status">' + ctx.esc(statusText()) + '</p>' +
      '<p class="vl-note">This is a pretend cartoon model for learning. Real volcanoes are studied by scientists with sensors and maps. In real life, never go near an active volcano — wait for official warnings from scientists and emergency teams.</p>';
    paint();

    window.W54A_QA = {
      solution: function () {
        var remaining = r.tray.filter(function (id) { return placed.indexOf(id) === -1; });
        var wrong = null;
        for (var i = 0; i < r.tray.length; i++) if (r.tray[i] !== r.order[0] && remaining.indexOf(r.tray[i]) !== -1) { wrong = r.tray[i]; break; }
        return {
          order: r.order, placed: placed.slice(), filled: filled, remaining: remaining,
          phase: phase, pressure: pressure, lo: r.lo, hi: r.hi, erupting: erupting, wrong: wrong,
          nextSlot: filled < 4 ? filled : -1, nextLayer: filled < 4 ? r.order[filled] : null
        };
      }
    };
  }

  window.EGG_4A_CONFIG = {
    id: 'volcano-layers-lab', no: '16', world: 'science',
    title: 'Volcano Layers Lab',
    kicker: 'SCIENCE WORLD · 16 · EARTH LAYERS',
    sub: 'Stack Earth\u2019s inside layers in order — crust, mantle, outer core, inner core — then set the pressure gauge and press Erupt.',
    mascot: 'char-qumong.jpg', mascotName: 'Qumong',
    mascotLine: 'Earth is like a layered ball: thin crust outside, hot rock, liquid metal, then a solid metal core!',
    howTo: [
      'Tap a layer card, then tap the matching slot from the top (outside) down.',
      'When all four layers are stacked, move the pressure gauge into the gentle zone with −10 and +10.',
      'Tap 🌋 Erupt for a gentle cartoon eruption. Wrong layers or pressure only give a hint — no penalty.'
    ],
    bandNotes: {
      baby: 'Slot names shown · wide gentle zone',
      kids: 'Clue words · medium gentle zone',
      junior: 'Depth numbers · narrower zone',
      explorer: 'No clues · narrow 10-point zone'
    },
    factNote: 'Earth has four main layers: crust, mantle, outer core and inner core. The crust is only a thin skin compared with the layers inside. In real life, never go near an active volcano — wait for official warnings.',
    badge: 'Layer Builder',
    completeFact: function () { return 'You stacked Earth\u2019s layers from the outside in: crust → mantle → outer core → inner core.'; },
    rounds: buildRounds,
    render: render
  };

  window.W54AGame.boot(window.EGG_4A_CONFIG);
})();
