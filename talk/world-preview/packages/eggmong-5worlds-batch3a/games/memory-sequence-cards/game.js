/* EGGMONG 5 Worlds Batch 3A · 14 Brain World — Memory Sequence Cards
   Mechanic: a short sequence of cards glows one at a time; then the child taps the
   same cards in the exact same order. Wrong tap = replay + gentle hint, no penalty. */
(function () {
  'use strict';
  var W = window.W53A;

  var ICONS = {
    star: { name: 'star', bg: '#FFF3C4', svg: '<path d="M32 8l7 14.5 16 2.3-11.6 11.2 2.8 15.8L32 44.3 17.8 51.8l2.8-15.8L9 24.8l16-2.3z" fill="#FFD54F" stroke="#E0B030" stroke-width="2.5" stroke-linejoin="round"/>' },
    heart: { name: 'heart', bg: '#FFE1EA', svg: '<path d="M32 52S10 38 10 23a11 11 0 0 1 22-3 11 11 0 0 1 22 3c0 15-22 29-22 29z" fill="#FF91B5" stroke="#E06A90" stroke-width="2.5"/>' },
    moon: { name: 'moon', bg: '#E7E4FF', svg: '<path d="M42 10a22 22 0 1 0 12 36A18 18 0 0 1 42 10z" fill="#B6A0F5" stroke="#8E77D6" stroke-width="2.5" stroke-linejoin="round"/>' },
    leaf: { name: 'leaf', bg: '#E2F7EC', svg: '<path d="M52 10C30 12 12 24 12 44c0 3 2 6 4 8 18-2 36-16 36-42z" fill="#75DCC1" stroke="#45BFA0" stroke-width="2.5" stroke-linejoin="round"/><path d="M18 48L42 24" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>' },
    apple: { name: 'apple', bg: '#FFE7DC', svg: '<circle cx="32" cy="36" r="18" fill="#FF8A80" stroke="#E06A60" stroke-width="2.5"/><path d="M32 18c1-6 5-9 10-10" stroke="#8A5A00" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M34 18c5-5 11-5 14-2-4 4-9 4-14 2z" fill="#75DCC1"/>' },
    fish: { name: 'fish', bg: '#E1F2FF', svg: '<path d="M8 34l14-11v22z" fill="#64B5F6"/><ellipse cx="36" cy="34" rx="20" ry="13" fill="#64B5F6" stroke="#3F93D6" stroke-width="2.5"/><circle cx="46" cy="30" r="3" fill="#FFFFFF"/><circle cx="47" cy="30" r="1.4" fill="#34445C"/>' },
    key: { name: 'key', bg: '#FFF3C4', svg: '<circle cx="22" cy="32" r="10" fill="none" stroke="#E0A800" stroke-width="6"/><rect x="30" y="28" width="26" height="7" rx="3.5" fill="#FFD54F" stroke="#E0B030" stroke-width="2"/><rect x="44" y="34" width="6" height="11" rx="2" fill="#FFD54F" stroke="#E0B030" stroke-width="2"/>' },
    bell: { name: 'bell', bg: '#FFF0D6', svg: '<path d="M32 10c-10 0-16 8-16 18 0 8-3 12-6 15h44c-3-3-6-7-6-15 0-10-6-18-16-18z" fill="#FFB477" stroke="#D98B45" stroke-width="2.5" stroke-linejoin="round"/><circle cx="32" cy="50" r="5" fill="#D98B45"/>' },
    flower: { name: 'flower', bg: '#FFE1EA', svg: '<circle cx="32" cy="32" r="7" fill="#FFD54F"/><g fill="#FF91B5" stroke="#E06A90" stroke-width="2"><circle cx="32" cy="15" r="8"/><circle cx="48" cy="26" r="8"/><circle cx="42" cy="44" r="8"/><circle cx="22" cy="44" r="8"/><circle cx="16" cy="26" r="8"/></g>' }
  };
  var ICON_IDS = ['star', 'heart', 'moon', 'leaf', 'apple', 'fish', 'key', 'bell', 'flower'];

  var BAND_CFG = {
    baby: { cards: 4, len: [2, 2, 3, 2, 3], glow: 620 },
    kids: { cards: 6, len: [3, 3, 4, 3, 4], glow: 560 },
    junior: { cards: 6, len: [4, 4, 5, 4, 5], glow: 520 },
    explorer: { cards: 9, len: [5, 5, 6, 5, 6], glow: 480 }
  };

  function buildRounds(band) {
    var cfg = BAND_CFG[band] || BAND_CFG.kids;
    var out = [];
    for (var i = 0; i < 5; i++) {
      var rnd = W.rng(6200 + i * 311 + band.length * 17);
      var pool = W.seededShuffle(ICON_IDS.slice(), 400 + i * 53 + band.length * 7).slice(0, cfg.cards);
      var L = cfg.len[i % cfg.len.length];
      var seq = [];
      var prev = -1;
      for (var s = 0; s < L; s++) {
        var pick = Math.floor(rnd() * cfg.cards);
        var guard = 0;
        while (pick === prev && guard < 20) { pick = Math.floor(rnd() * cfg.cards); guard += 1; }
        seq.push(pick);
        prev = pick;
      }
      out.push({
        qaId: 'msq-' + band + '-0' + (i + 1),
        icons: pool,
        seq: seq,
        glow: cfg.glow,
        prompt: 'Watch the cards light up. Then tap them in the same order!',
        speech: 'Watch the cards light up one by one. Then tap the cards in the very same order.'
      });
    }
    return out;
  }

  function render(ctx) {
    var r = ctx.round;
    var L = r.seq.length;
    var state = { phase: 'show', step: 0, run: 0, solved: false };
    var cols = r.icons.length <= 4 ? 2 : (r.icons.length <= 6 ? 3 : 3);

    ctx.stage.innerHTML =
      '<div class="msq-wrap">' +
        '<p class="msq-status" id="msqStatus" role="status">Watch closely… the cards are lighting up.</p>' +
        '<div class="msq-steps" id="msqSteps" aria-hidden="true">' +
          r.seq.map(function () { return '<span class="msq-dot"></span>'; }).join('') +
        '</div>' +
        '<div class="msq-grid" id="msqGrid" style="--cols:' + cols + '" role="group" aria-label="Sequence cards"></div>' +
        '<p class="msq-hintline" id="msqHintline">Tap the cards in the same order you saw them glow.</p>' +
      '</div>';

    var grid = document.getElementById('msqGrid');
    var statusEl = document.getElementById('msqStatus');
    var stepsEl = document.getElementById('msqSteps');
    var hintline = document.getElementById('msqHintline');

    function cardHtml(i) {
      var ic = ICONS[r.icons[i]];
      return '<button class="msq-card" type="button" data-card="' + i + '" aria-label="Card ' + (i + 1) + ': ' + ic.name + '" style="--card-bg:' + ic.bg + '">' +
        '<svg viewBox="0 0 64 64" class="msq-svg" aria-hidden="true">' + ic.svg + '</svg>' +
        '</button>';
    }
    grid.innerHTML = r.icons.map(function (_, i) { return cardHtml(i); }).join('');
    var cardEls = grid.querySelectorAll('.msq-card');

    function setPhase(p) {
      state.phase = p;
      ctx.stage.setAttribute('data-phase', p);
    }

    function paintSteps() {
      Array.prototype.forEach.call(stepsEl.children, function (d, i) {
        d.classList.toggle('is-done', i < state.step);
        d.classList.toggle('is-now', state.phase === 'input' && i === state.step);
      });
    }

    function clearGlow() {
      Array.prototype.forEach.call(cardEls, function (c) { c.classList.remove('is-glow'); });
    }

    function playSequence() {
      var run = ++state.run;
      setPhase('show');
      state.step = 0;
      paintSteps();
      clearGlow();
      statusEl.textContent = 'Watch closely… the cards are lighting up.';
      hintline.textContent = 'Watch first — you will tap them next.';
      Array.prototype.forEach.call(cardEls, function (c) { c.disabled = false; });
      var i = 0;
      function next() {
        if (run !== state.run || state.solved || ctx.isDone()) return;
        clearGlow();
        if (i >= L) {
          setPhase('input');
          statusEl.textContent = 'Your turn! Tap the cards in the same order.';
          hintline.textContent = 'Tap the cards in the same order you saw them glow.';
          paintSteps();
          return;
        }
        var el = cardEls[r.seq[i]];
        if (el) {
          el.classList.add('is-glow');
          ctx.sfx('tap');
        }
        i += 1;
        ctx.later(next, r.glow);
      }
      ctx.later(next, 380);
    }

    function onCard(ev) {
      if (state.solved || ctx.isDone() || state.phase !== 'input') return;
      var btn = ev.currentTarget;
      var idx = Number(btn.getAttribute('data-card'));
      if (idx === r.seq[state.step]) {
        state.step += 1;
        ctx.sfx('pop');
        btn.classList.add('is-ok');
        var b = btn;
        ctx.later(function () { b.classList.remove('is-ok'); }, 340);
        paintSteps();
        if (state.step >= L) {
          state.solved = true;
          ctx.complete({ praise: 'Perfect order! You remembered all ' + L + ' cards! 🧠', delay: 800 });
        } else {
          statusEl.textContent = 'Great! ' + state.step + ' of ' + L + ' — keep going.';
        }
      } else {
        state.run += 1;
        ctx.oops('Almost! That card is not next. Watch the order again — no penalty.', true);
        playSequence();
      }
    }

    Array.prototype.forEach.call(cardEls, function (c) { c.addEventListener('click', onCard); });

    ctx.stage.setAttribute('data-phase', 'show');
    paintSteps();
    playSequence();

    window.W5_QA = {
      solution: function () {
        return { seq: r.seq.slice(), icons: r.icons.slice(), phase: state.phase, step: state.step, len: L };
      }
    };
  }

  window.EGG_3A_CONFIG = {
    id: 'memory-sequence-cards', no: '14', world: 'brain',
    title: 'Memory Sequence Cards',
    kicker: 'BRAIN WORLD · 14 · WORKING MEMORY',
    sub: 'Watch the cards glow, then tap them in the exact same order.',
    mascot: 'char-eggmong.jpg', mascotName: 'Eggmong',
    mascotLine: 'Ready? Watch the cards glow one at a time, then show me the order!',
    howTo: [
      'Watch the cards glow one by one — do not tap yet.',
      'When the cards glow together it is your turn: tap them in the same order.',
      'A wrong tap only replays the sequence with a hint. Watch again and try.'
    ],
    bandNotes: {
      baby: '4 cards · 2–3 card sequence',
      kids: '6 cards · 3–4 card sequence',
      junior: '6 cards · 4–5 card sequence',
      explorer: '9 cards · 5–6 card sequence'
    },
    factNote: 'A card sequence is shown, never timed — take as long as you need to tap the answer.',
    badge: 'Memory Master',
    rounds: buildRounds,
    render: render
  };

  window.W53AGame.boot(window.EGG_3A_CONFIG);
})();
