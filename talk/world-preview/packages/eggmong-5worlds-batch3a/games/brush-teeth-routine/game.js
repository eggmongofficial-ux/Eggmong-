/* EGGMONG 5 Worlds Batch 3A · 11 Life World — Brush Teeth Routine
   Mechanic: scrub the tooth zones in order (top, bottom, left, right, front) with
   repeated taps, then finish with a rinse. A gentle 2-minute habit checklist — no
   punishing countdown timer. Based on CDC oral health tips: brush twice a day.
   Educational only — no dental diagnosis or treatment advice. */
(function () {
  'use strict';
  var W = window.W53A;

  var ZONES = {
    top: { label: 'Top teeth', short: 'Top', left: 50, top: 14 },
    bottom: { label: 'Bottom teeth', short: 'Bottom', left: 50, top: 86 },
    left: { label: 'Left side teeth', short: 'Left', left: 12, top: 50 },
    right: { label: 'Right side teeth', short: 'Right', left: 88, top: 50 },
    front: { label: 'Front teeth', short: 'Front', left: 50, top: 50 }
  };

  var BAND_CFG = {
    baby: { zones: ['top', 'bottom'], taps: 2 },
    kids: { zones: ['top', 'bottom', 'front'], taps: 3 },
    junior: { zones: ['top', 'bottom', 'left', 'right', 'front'], taps: 3 },
    explorer: { zones: ['top', 'bottom', 'left', 'right', 'front'], taps: 4 }
  };

  function rotate(arr, k) { return arr.slice(k % arr.length).concat(arr.slice(0, k % arr.length)); }

  function buildRounds(band) {
    var cfg = BAND_CFG[band] || BAND_CFG.kids;
    var out = [];
    for (var i = 0; i < 5; i++) {
      var order = rotate(cfg.zones, i);
      var orderText = order.map(function (z) { return ZONES[z].label.toLowerCase(); }).join(', then ');
      out.push({
        qaId: 'btr-' + band + '-0' + (i + 1),
        order: order,
        taps: cfg.taps,
        prompt: 'Scrub each tooth zone the right number of times, then tap Rinse!',
        speech: 'Brush ' + orderText + ', then rinse. Tap each tooth zone to scrub it clean.'
      });
    }
    return out;
  }

  function render(ctx) {
    var r = ctx.round;
    var state = { step: 0, scrub: 0, done: {}, rinsed: false, solved: false };

    function stepsTotal() { return r.order.length + 1; }
    function curZone() { return state.step < r.order.length ? r.order[state.step] : 'rinse'; }

    ctx.stage.innerHTML =
      '<div class="btr-wrap">' +
        '<div class="btr-badge-row">' +
          '<span class="btr-habit">⏱ About 2 minutes · twice a day</span>' +
          '<span class="btr-count" id="btrCount">Step 1 / ' + stepsTotal() + '</span>' +
        '</div>' +
        '<div class="btr-board" id="btrBoard">' +
          '<svg viewBox="0 0 100 64" class="btr-mouth-svg" aria-hidden="true">' +
            '<path d="M8 32 C8 8 30 3 50 3 C70 3 92 8 92 32 C92 56 70 61 50 61 C30 61 8 56 8 32 Z" fill="#FFD9E4" stroke="#FF9DB8" stroke-width="2.4"/>' +
            '<path d="M19 26 C19 13 34 10 50 10 C66 10 81 13 81 26 C81 30 66 31 50 31 C34 31 19 30 19 26 Z" fill="#FFFFFF"/>' +
            '<path d="M19 38 C19 34 34 33 50 33 C66 33 81 34 81 38 C81 51 66 54 50 54 C34 54 19 51 19 38 Z" fill="#FFFFFF"/>' +
            '<path d="M26 26v5M36 24v7M46 24v7M56 24v7M66 24v7M76 26v5M26 38v5M36 36v7M46 36v7M56 36v7M66 36v7M76 38v5" stroke="#E3ECF5" stroke-width="1.4" stroke-linecap="round"/>' +
            '<circle id="btrFoam1" class="btr-foam" cx="30" cy="18" r="4" fill="#E6F7FF" opacity="0"/>' +
            '<circle id="btrFoam2" class="btr-foam" cx="70" cy="20" r="5" fill="#E6F7FF" opacity="0"/>' +
            '<circle id="btrFoam3" class="btr-foam" cx="50" cy="44" r="5" fill="#E6F7FF" opacity="0"/>' +
          '</svg>' +
          '<div class="btr-zones" id="btrZones"></div>' +
        '</div>' +
        '<p class="btr-status" id="btrStatus" role="status">Tap the glowing tooth zone to start brushing.</p>' +
        '<div class="btr-checklist" id="btrChecklist" aria-label="Brushing checklist"></div>' +
        '<button class="ctrl-btn ctrl-btn--primary btr-rinse" id="rinseBtn" type="button">💧 Rinse</button>' +
        '<p class="btr-safety" id="btrSafety" role="note">🛡️ In real life, brush twice a day with fluoride toothpaste. Children under 6 should have a grown-up help and use only a pea-sized amount, then spit it out — do not swallow. This game is a habit reminder, not dental advice.</p>' +
      '</div>';

    var zonesEl = document.getElementById('btrZones');
    var statusEl = document.getElementById('btrStatus');
    var checklist = document.getElementById('btrChecklist');
    var countEl = document.getElementById('btrCount');

    function paintZones() {
      var html = '';
      r.order.forEach(function (z, idx) {
        // only zones in this round use their own position
      });
      Object.keys(ZONES).forEach(function (z) {
        if (r.order.indexOf(z) === -1) return;
        var zn = ZONES[z];
        var isCur = curZone() === z;
        var isDone = state.done[z];
        var cls = 'btr-zone' + (isCur ? ' is-next' : '') + (isDone ? ' is-done' : '');
        var prog = isCur ? (state.scrub + ' / ' + r.taps) : (isDone ? '✓' : '');
        html += '<button class="' + cls + '" type="button" data-zone="' + z + '" style="left:' + zn.left + '%;top:' + zn.top + '%" aria-label="Brush the ' + ctx.esc(zn.label) + '">' +
          '<span class="btr-zone-name">' + ctx.esc(zn.short) + '</span>' +
          '<span class="btr-zone-prog">' + prog + '</span>' +
          '</button>';
      });
      zonesEl.innerHTML = html;
      Array.prototype.forEach.call(zonesEl.querySelectorAll('.btr-zone'), function (b) {
        b.addEventListener('click', function () { scrub(b.getAttribute('data-zone')); });
      });
    }

    function paintChecklist() {
      var html = '';
      r.order.forEach(function (z, idx) {
        var done = !!state.done[z];
        var cur = idx === state.step;
        html += '<span class="btr-check' + (done ? ' is-done' : '') + (cur ? ' is-cur' : '') + '">' + (done ? '✓ ' : (idx + 1) + '. ') + ctx.esc(ZONES[z].short) + '</span>';
      });
      var rinseDone = state.rinsed;
      var rinseCur = curZone() === 'rinse';
      html += '<span class="btr-check' + (rinseDone ? ' is-done' : '') + (rinseCur ? ' is-cur' : '') + '">' + (rinseDone ? '✓ ' : (r.order.length + 1) + '. ') + 'Rinse</span>';
      checklist.innerHTML = html;
      countEl.textContent = 'Step ' + Math.min(state.step + 1, stepsTotal()) + ' / ' + stepsTotal();
      ctx.stage.setAttribute('data-step', String(state.step));
      ctx.stage.setAttribute('data-taps', String(r.taps));
    }

    function paintFoam() {
      var frac = Object.keys(state.done).length / r.order.length;
      var foam = ctx.stage.querySelectorAll('.btr-foam');
      Array.prototype.forEach.call(foam, function (f, i) {
        f.setAttribute('opacity', frac > (i + 0.3) / 3 ? '0.95' : '0');
      });
    }

    function scrub(z) {
      if (state.solved || ctx.isDone()) return;
      var want = curZone();
      if (want === 'rinse') {
        ctx.note('All tooth zones are brushed! Tap the 💧 Rinse button below.');
        return;
      }
      if (z !== want) {
        ctx.oops('Let us brush the ' + ZONES[want].label.toLowerCase() + ' first. Look for the glowing zone!', false);
        return;
      }
      state.scrub += 1;
      ctx.sfx('scrub');
      if (state.scrub >= r.taps) {
        state.done[z] = true;
        state.step += 1;
        state.scrub = 0;
        ctx.sfx('pop');
        paintFoam();
        if (state.step >= r.order.length) {
          statusEl.textContent = 'All tooth zones are brushed! Now tap 💧 Rinse.';
        } else {
          statusEl.textContent = ZONES[z].label + ' are clean! Next: ' + ZONES[curZone()].label.toLowerCase() + '.';
        }
      } else {
        statusEl.textContent = 'Scrub, scrub! ' + ZONES[z].label + ': ' + state.scrub + ' of ' + r.taps + ' scrubs.';
      }
      paintZones();
      paintChecklist();
    }

    document.getElementById('rinseBtn').addEventListener('click', function () {
      if (state.solved || ctx.isDone()) return;
      if (curZone() !== 'rinse') {
        ctx.note('Almost! Brush every tooth zone first — ' + ZONES[curZone()].label.toLowerCase() + ' still needs scrubbing.');
        return;
      }
      state.rinsed = true;
      state.solved = true;
      ctx.sfx('splash');
      paintChecklist();
      statusEl.textContent = 'Rinse and spit! Sparkling clean teeth! ✨';
      ctx.complete({ praise: 'Sparkling smile! Every tooth zone is clean and rinsed. 🦷', delay: 900 });
    });

    paintZones();
    paintChecklist();
    paintFoam();

    window.W5_QA = {
      solution: function () {
        return { order: r.order.slice(), taps: r.taps, step: state.step, done: Object.keys(state.done), rinse: true };
      }
    };
  }

  window.EGG_3A_CONFIG = {
    id: 'brush-teeth-routine', no: '11', world: 'life',
    title: 'Brush Teeth Routine',
    kicker: 'LIFE WORLD · 11 · ORAL HYGIENE HABIT',
    sub: 'Scrub each tooth zone in order, then rinse — a gentle 2-minute brushing checklist.',
    mascot: 'char-bemong.jpg', mascotName: 'Bemong',
    mascotLine: 'Let us brush every tooth zone in order — top, bottom, sides, front — and finish with a big rinse!',
    howTo: [
      'Look for the glowing tooth zone. Tap it again and again to scrub it clean.',
      'When a zone is done, a checklist tick appears. The order changes each round — follow the glow.',
      'After every zone, tap 💧 Rinse. This is a habit checklist, not a timed race.',
      'In real life, a grown-up helps children under 6 brush and uses only a pea-sized amount of fluoride toothpaste — spit it out, do not swallow.'
    ],
    bandNotes: {
      baby: '2 zones (top, bottom) · 2 scrubs each',
      kids: '3 zones (top, bottom, front) · 3 scrubs each',
      junior: '5 zones (top, bottom, left, right, front) · 3 scrubs each',
      explorer: '5 zones in a different order each round · 4 scrubs each'
    },
    factNote: 'Dentists and the CDC suggest brushing twice a day for about 2 minutes. This game has no countdown timer — the 2-minute note is a gentle habit reminder. Children under 6 should be supervised and use a pea-sized amount of fluoride toothpaste.',
    badge: 'Brushing Star',
    rounds: buildRounds,
    render: render
  };

  window.W53AGame.boot(window.EGG_3A_CONFIG);
})();
