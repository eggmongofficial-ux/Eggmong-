/* EGGMONG 5 Worlds Batch 3A · 15 Brain World — Balance Scale Logic
   Mechanic: place unit weights on the right pan until the beam levels out.
   The beam tilts with the difference (visual tilt physics). No timer, no penalty. */
(function () {
  'use strict';

  var BAND_CFG = {
    baby: { weights: [1], rounds: [{ left: 2, start: 0 }, { left: 3, start: 0 }, { left: 4, start: 0 }, { left: 2, start: 1 }, { left: 3, start: 1 }] },
    kids: { weights: [1], rounds: [{ left: 4, start: 1 }, { left: 5, start: 2 }, { left: 6, start: 0 }, { left: 4, start: 2 }, { left: 5, start: 1 }] },
    junior: { weights: [1, 2], rounds: [{ left: 6, start: 1 }, { left: 7, start: 2 }, { left: 8, start: 0 }, { left: 9, start: 2 }, { left: 6, start: 2 }] },
    explorer: { weights: [1, 2, 3], rounds: [{ left: 8, start: 2 }, { left: 9, start: 3 }, { left: 10, start: 1 }, { left: 11, start: 2 }, { left: 12, start: 3 }] }
  };

  function buildRounds(band) {
    var cfg = BAND_CFG[band] || BAND_CFG.kids;
    var out = [];
    for (var i = 0; i < 5; i++) {
      var rd = cfg.rounds[i % cfg.rounds.length];
      out.push({
        qaId: 'bsl-' + band + '-0' + (i + 1),
        left: rd.left,
        start: rd.start,
        weights: cfg.weights.slice(),
        prompt: 'Add weights to the right pan until both sides are level!',
        speech: 'The left pan has ' + rd.left + ' unit weights. Add weights to the right pan until the beam is level.'
      });
    }
    return out;
  }

  function chips(n, cls) {
    var s = '';
    var fill = cls === 'is-left' ? '#FFD54F' : '#75DCC1';
    var edge = cls === 'is-left' ? '#E0B030' : '#45BFA0';
    for (var i = 0; i < n; i++) s += '<svg class="bsl-chip ' + cls + '" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="6" fill="' + fill + '" stroke="' + edge + '" stroke-width="2"/><rect x="6" y="8" width="6" height="4" rx="2" fill="#FFFFFF" opacity="0.55"/></svg>';
    return s;
  }

  function render(ctx) {
    var r = ctx.round;
    var state = { right: r.start, solved: false };

    ctx.stage.innerHTML =
      '<div class="bsl-wrap">' +
        '<div class="bsl-readout" id="bslReadout" role="status">Left ' + r.left + ' · Right ' + r.start + '</div>' +
        '<div class="bsl-scene" aria-hidden="true">' +
          '<div class="bsl-beam-wrap">' +
            '<div class="bsl-beam" id="bslBeam">' +
              '<div class="bsl-pan bsl-pan--left"><div class="bsl-pan-plate"><div class="bsl-chips" id="bslLeft">' + chips(r.left, 'is-left') + '</div></div><span class="bsl-pan-label">' + r.left + '</span></div>' +
              '<div class="bsl-pan bsl-pan--right"><div class="bsl-pan-plate"><div class="bsl-chips" id="bslRight"></div></div><span class="bsl-pan-label" id="bslRightLabel">' + r.start + '</span></div>' +
            '</div>' +
            '<div class="bsl-pivot"><svg viewBox="0 0 40 40" class="bsl-pivot-svg"><path d="M20 4 L38 36 H2 Z" fill="#B6A0F5"/><rect x="12" y="36" width="16" height="4" rx="2" fill="#8E77D6"/></svg></div>' +
          '</div>' +
        '</div>' +
        '<p class="bsl-eq" id="bslEq">' + r.left + ' = ' + r.start + ' + ?</p>' +
        '<div class="bsl-tray" role="group" aria-label="Weight tray">' +
          r.weights.map(function (w) {
            return '<button class="ctrl-btn bsl-weight" type="button" data-weight="' + w + '" aria-label="Add a weight of ' + w + ' to the right pan">＋ ' + w + '</button>';
          }).join('') +
          '<button class="ctrl-btn bsl-remove" type="button" id="bslRemoveBtn" aria-label="Remove one weight from the right pan">− Remove 1</button>' +
        '</div>' +
        '<p class="bsl-status" id="bslStatus" role="status">Tap a weight to put it on the right pan. Tap Remove to take one off.</p>' +
      '</div>';

    var beam = document.getElementById('bslBeam');
    var rightChips = document.getElementById('bslRight');
    var rightLabel = document.getElementById('bslRightLabel');
    var readout = document.getElementById('bslReadout');
    var eq = document.getElementById('bslEq');
    var statusEl = document.getElementById('bslStatus');

    function angle() {
      var diff = state.right - r.left;
      var a = diff * 3.2;
      if (a > 15) a = 15;
      if (a < -15) a = -15;
      return a;
    }

    function paint() {
      rightChips.innerHTML = chips(state.right, 'is-right');
      rightLabel.textContent = String(state.right);
      beam.style.transform = 'rotate(' + angle() + 'deg)';
      var balanced = state.right === r.left;
      ctx.stage.setAttribute('data-balanced', balanced ? 'true' : 'false');
      readout.textContent = 'Left ' + r.left + ' · Right ' + state.right + (balanced ? ' · Balanced!' : (state.right > r.left ? ' · Right is heavier' : ' · Left is heavier'));
      eq.textContent = balanced ? (r.left + ' = ' + state.right + ' ✓') : (state.right < r.left ? r.left + ' = ' + state.right + ' + ?' : r.left + ' < ' + state.right);
    }

    function add(w) {
      if (state.solved || ctx.isDone()) return;
      state.right += w;
      ctx.sfx('slide');
      paint();
      if (state.right === r.left) {
        state.solved = true;
        statusEl.textContent = 'Balanced! Both sides have ' + r.left + ' unit weights.';
        ctx.complete({ praise: 'Balanced! ' + r.left + ' = ' + r.left + ' — the beam is level! ⚖️', delay: 900 });
      } else if (state.right > r.left) {
        statusEl.textContent = 'Now the right pan is heavier. Remove a weight to make it level again.';
        ctx.note('Too heavy on the right! Take a weight off and try again.');
      } else {
        statusEl.textContent = 'Good — keep adding until both pans match.';
      }
    }

    function removeOne() {
      if (state.solved || ctx.isDone()) return;
      if (state.right <= 0) {
        ctx.note('The right pan is already empty.');
        return;
      }
      state.right -= 1;
      ctx.sfx('tap');
      paint();
      statusEl.textContent = 'Took one weight off the right pan.';
    }

    Array.prototype.forEach.call(ctx.stage.querySelectorAll('.bsl-weight'), function (b) {
      b.addEventListener('click', function () { add(Number(b.getAttribute('data-weight'))); });
    });
    document.getElementById('bslRemoveBtn').addEventListener('click', removeOne);

    paint();

    window.W5_QA = {
      solution: function () {
        return { left: r.left, right: state.right, weights: r.weights.slice() };
      }
    };
  }

  window.EGG_3A_CONFIG = {
    id: 'balance-scale-logic', no: '15', world: 'brain',
    title: 'Balance Scale Logic',
    kicker: 'BRAIN WORLD · 15 · BALANCE & EQUALITY',
    sub: 'Put unit weights on the right pan until the balance beam levels out.',
    mascot: 'char-shumong.jpg', mascotName: 'Shumong',
    mascotLine: 'The left pan is heavier! How many weights does the right pan need to make it level?',
    howTo: [
      'Count the unit weights on the left pan.',
      'Tap ＋ weight buttons to drop weights on the right pan. Watch the beam tilt.',
      'When both pans hold the same amount, the beam levels out. Tap Remove 1 to take a weight back.'
    ],
    bandNotes: {
      baby: 'Left 2–4 · 1-weights only · start 0–1',
      kids: 'Left 4–6 · 1-weights only · start 0–2',
      junior: 'Left 6–9 · 1 and 2 weights · start 0–2',
      explorer: 'Left 8–12 · 1, 2 and 3 weights · start 1–3'
    },
    factNote: 'This is a simplified balance model: equal unit weights on both pans make the beam level.',
    badge: 'Balance Master',
    rounds: buildRounds,
    render: render
  };

  window.W53AGame.boot(window.EGG_3A_CONFIG);
})();
