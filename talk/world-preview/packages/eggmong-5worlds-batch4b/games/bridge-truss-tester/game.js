/* ============================================================
   17 · Bridge Truss Tester — Future Lab
   Real mechanic: place Wood / Steel / Arch pieces into the span slots
   across a river gap under a coin budget, then run the toy-truck weight
   test. Every slot must support the truck weight:
     Wood = 2, Steel = 5, Arch = 3 and adds +1 to each neighbour slot.
   No timer, no penalty.
   ============================================================ */
(function () {
  'use strict';

  var PIECES = [
    { id: 'wood', name: 'Wood', strength: 2, cost: 1, note: '2 support · 1 coin' },
    { id: 'steel', name: 'Steel', strength: 5, cost: 2, note: '5 support · 2 coins' },
    { id: 'arch', name: 'Arch', strength: 3, cost: 2, note: '3 support +1 to neighbors · 2 coins' }
  ];
  var BY_ID = {};
  PIECES.forEach(function (p) { BY_ID[p.id] = p; });

  /* slots / truck weight / coin budget per round (solutions verified by brute force below) */
  var BAND_ROUNDS = {
    baby: [{ n: 4, w: 2, b: 4 }, { n: 4, w: 2, b: 5 }, { n: 4, w: 2, b: 5 }, { n: 4, w: 2, b: 6 }, { n: 4, w: 2, b: 6 }],
    kids: [{ n: 4, w: 3, b: 6 }, { n: 4, w: 3, b: 6 }, { n: 4, w: 3, b: 7 }, { n: 4, w: 3, b: 7 }, { n: 4, w: 3, b: 7 }],
    junior: [{ n: 5, w: 4, b: 9 }, { n: 5, w: 4, b: 10 }, { n: 5, w: 4, b: 10 }, { n: 5, w: 4, b: 9 }, { n: 5, w: 4, b: 10 }],
    explorer: [{ n: 6, w: 4, b: 11 }, { n: 6, w: 4, b: 12 }, { n: 6, w: 4, b: 11 }, { n: 6, w: 5, b: 12 }, { n: 6, w: 4, b: 12 }]
  };

  function strengthAt(pieces, i) {
    var id = pieces[i];
    if (!id) return 0;
    var v = BY_ID[id].strength;
    if (i > 0 && pieces[i - 1] === 'arch') v += 1;
    if (i < pieces.length - 1 && pieces[i + 1] === 'arch') v += 1;
    return v;
  }
  function costOf(pieces) {
    var t = 0;
    for (var i = 0; i < pieces.length; i++) if (pieces[i]) t += BY_ID[pieces[i]].cost;
    return t;
  }
  function allSolutions(n, w, b) {
    var out = [];
    var ids = ['wood', 'steel', 'arch'];
    var total = Math.pow(3, n);
    for (var mask = 0; mask < total; mask++) {
      var m = mask, p = [];
      for (var i = 0; i < n; i++) { p.push(ids[m % 3]); m = Math.floor(m / 3); }
      if (costOf(p) > b) continue;
      var ok = true;
      for (var j = 0; j < n; j++) if (strengthAt(p, j) < w) { ok = false; break; }
      if (ok) out.push(p);
    }
    return out;
  }
  function seededPick(arr, seed) {
    var s = (seed >>> 0) || 1;
    s = (s * 1664525 + 1013904223) >>> 0;
    return arr[s % arr.length];
  }

  function buildRound(band, idx) {
    var t = BAND_ROUNDS[band][idx];
    var sols = allSolutions(t.n, t.w, t.b);
    var sol = seededPick(sols, 5000 + idx * 131 + t.n * 7 + t.w);
    return {
      qaId: 'btt-' + band + '-0' + (idx + 1),
      n: t.n, weight: t.w, budget: t.b, solution: sol,
      prompt: 'Build a bridge that holds the toy truck! Fill all ' + t.n + ' gaps with ' + t.b + ' coins or fewer, and every slot needs ' + t.w + ' support.',
      hint: 'Wood = 2 support (1 coin). Steel = 5 support (2 coins). Arch = 3 support (2 coins) and gives +1 to the slots beside it. Watch the shield number on each slot!'
    };
  }

  var ROUNDS = {};
  ['baby', 'kids', 'junior', 'explorer'].forEach(function (b) {
    ROUNDS[b] = [];
    for (var i = 0; i < 5; i++) ROUNDS[b].push(buildRound(b, i));
  });

  /* ---------- SVG art ---------- */
  function pieceSvg(id) {
    if (id === 'wood') {
      return '<svg viewBox="0 0 64 40" class="btt-art" aria-hidden="true">' +
        '<rect x="4" y="10" width="56" height="20" rx="7" fill="#D9A46B"/>' +
        '<path d="M12 17 H52 M12 23 H52" stroke="#C28A4F" stroke-width="2.4" stroke-linecap="round"/>' +
        '<circle cx="52" cy="20" r="2.4" fill="#C28A4F"/></svg>';
    }
    if (id === 'steel') {
      return '<svg viewBox="0 0 64 40" class="btt-art" aria-hidden="true">' +
        '<rect x="4" y="8" width="56" height="24" rx="5" fill="#8AA6C8"/>' +
        '<rect x="4" y="8" width="56" height="6" rx="3" fill="#A9C0DC"/>' +
        '<rect x="4" y="26" width="56" height="6" rx="3" fill="#A9C0DC"/>' +
        '<circle cx="14" cy="20" r="2.2" fill="#FFFFFF"/><circle cx="32" cy="20" r="2.2" fill="#FFFFFF"/><circle cx="50" cy="20" r="2.2" fill="#FFFFFF"/></svg>';
    }
    return '<svg viewBox="0 0 64 40" class="btt-art" aria-hidden="true">' +
      '<path d="M6 34 Q10 10 32 8 Q54 10 58 34 L48 34 Q45 20 32 19 Q19 20 16 34 Z" fill="#F0C98F"/>' +
      '<path d="M16 34 Q19 20 32 19 Q45 20 48 34" fill="none" stroke="#DDB071" stroke-width="2.6"/>' +
      '<path d="M2 35 H62" stroke="#C99A5E" stroke-width="3" stroke-linecap="round"/></svg>';
  }
  function truckSvg() {
    return '<svg viewBox="0 0 84 46" class="btt-truck-art" aria-hidden="true">' +
      '<rect x="4" y="12" width="40" height="22" rx="5" fill="#FFD54F"/>' +
      '<path d="M44 18 H62 L72 28 V34 H44 Z" fill="#64B5F6"/>' +
      '<rect x="49" y="21" width="10" height="7" rx="2" fill="#E8F6FF"/>' +
      '<circle cx="20" cy="36" r="7" fill="#5A6C85"/><circle cx="20" cy="36" r="2.6" fill="#FFFFFF"/>' +
      '<circle cx="58" cy="36" r="7" fill="#5A6C85"/><circle cx="58" cy="36" r="2.6" fill="#FFFFFF"/></svg>';
  }
  function waterSvg() {
    return '<svg viewBox="0 0 400 60" preserveAspectRatio="none" class="btt-water-art" aria-hidden="true">' +
      '<path d="M0 18 Q25 6 50 18 T100 18 T150 18 T200 18 T250 18 T300 18 T350 18 T400 18 V60 H0 Z" fill="#BFE4FA"/>' +
      '<path d="M0 36 Q25 24 50 36 T100 36 T150 36 T200 36 T250 36 T300 36 T350 36 T400 36 V60 H0 Z" fill="#9BD3F5"/>' +
      '</svg>';
  }
  function grassSvg() {
    return '<svg viewBox="0 0 60 70" class="btt-bank-art" aria-hidden="true">' +
      '<rect x="0" y="16" width="60" height="54" rx="8" fill="#CDE7C4"/>' +
      '<path d="M6 30 Q14 20 20 28 M24 26 Q32 16 38 26 M40 32 Q48 22 54 30" fill="none" stroke="#A9D49B" stroke-width="3" stroke-linecap="round"/></svg>';
  }

  window.W4BGame.boot({
    id: 'bridge-truss-tester', no: '17', world: 'future', title: 'Bridge Truss Tester',
    mascot: 'char-bemong.jpg', mascotName: 'Bemong',
    kicker: 'FUTURE LAB · BRIDGE ENGINEERING · WEIGHT TEST',
    sub: 'Place wooden planks, steel beams and arch supports across the river gap, then run the toy-truck weight test to see if your bridge holds.',
    mascotLine: '“Every bridge slot must hold the truck’s weight! An arch helps the slots next to it, and steel is super strong — but watch the coin budget!”',
    bandNotes: {
      baby: '4 slots · truck weight 2 · 4–6 coins',
      kids: '4 slots · truck weight 3 · 6–7 coins',
      junior: '5 slots · truck weight 4 · 9–10 coins',
      explorer: '6 slots · truck weight 4–5 · 11–12 coins'
    },
    howTo: [
      'Pick a piece: Wood (2 support, 1 coin), Steel (5 support, 2 coins) or Arch (3 support + 1 to each neighbor, 2 coins).',
      'Tap a gap in the bridge to place it. Tap another piece to swap it.',
      'Watch the shield number on each slot — it must reach the truck weight.',
      'Stay inside the coin budget and tap 🚚 Test the bridge. A weak slot only bends a little — no penalty!'
    ],
    factNote: 'Bridge fact: a beam bridge is the oldest and simplest bridge. Trusses use triangles, and arches push the load outward into the banks.',
    badge: 'Bridge Builder',
    completeFact: function () { return 'Bridges hold weight by spreading it out: beams bend, arches push the load into the banks, and trusses use triangles to become much stronger.'; },
    rounds: function (band) { return ROUNDS[band]; },
    render: function (ctx) {
      var round = ctx.round;
      var pieces = [];
      for (var z = 0; z < round.n; z++) pieces.push(null);
      var selected = 'wood';
      var solved = false;
      var testing = false;

      var slotsHtml = '';
      for (var i = 0; i < round.n; i++) slotsHtml += slotHtml(i);
      function slotHtml(i) {
        var id = pieces[i];
        var inner = id ? pieceSvg(id) : '<span class="btt-plus" aria-hidden="true">+</span>';
        var st = strengthAt(pieces, i);
        var badge = id ? '<span class="btt-strength ' + (st >= round.weight ? 'is-ok' : 'is-low') + '">🛡 ' + st + '</span>' : '';
        return '<button type="button" class="btt-slot' + (id ? ' is-filled' : '') + '" data-slot="' + i + '" aria-label="Bridge gap ' + (i + 1) + (id ? ', ' + BY_ID[id].name + ', support ' + st : ', empty') + '">' + inner + badge + '</button>';
      }
      var toolsHtml = PIECES.map(function (p) {
        return '<button type="button" class="btt-tool' + (p.id === selected ? ' is-on' : '') + '" data-piece="' + p.id + '" aria-pressed="' + (p.id === selected ? 'true' : 'false') + '">' +
          pieceSvg(p.id) + '<span class="btt-tool-name">' + p.name + '</span><span class="btt-tool-note">' + p.note + '</span></button>';
      }).join('');

      ctx.stage.innerHTML =
        '<div class="btt-wrap">' +
          '<div class="btt-head">' +
            '<span class="btt-gauge">🪙 Coins <b id="bttCoins">0</b> / ' + round.budget + '</span>' +
            '<span class="btt-weight">🚚 Truck weight <b>' + round.weight + '</b></span>' +
          '</div>' +
          '<div class="btt-scene" id="bttScene">' +
            '<div class="btt-bank btt-bank--left">' + grassSvg() + '</div>' +
            '<div class="btt-water" aria-hidden="true">' + waterSvg() + '</div>' +
            '<div class="btt-deck" id="bttDeck" role="group" aria-label="Bridge gaps" style="--n:' + round.n + '">' + slotsHtml + '</div>' +
            '<div class="btt-bank btt-bank--right">' + grassSvg() + '</div>' +
            '<div class="btt-truck" id="bttTruck" aria-hidden="true">' + truckSvg() + '</div>' +
          '</div>' +
          '<div class="btt-tools" role="group" aria-label="Bridge pieces">' + toolsHtml + '</div>' +
          '<div class="btt-btns">' +
            '<button type="button" class="ctrl-btn" id="bttClearBtn">🧹 Clear</button>' +
            '<button type="button" class="ctrl-btn ctrl-btn--primary" id="bttTestBtn">🚚 Test the bridge</button>' +
          '</div>' +
          '<p class="sr-status" id="bttStatus" role="status">Pick a piece and tap the gaps to build the bridge.</p>' +
        '</div>';

      var deckEl = document.getElementById('bttDeck');
      var coinsEl = document.getElementById('bttCoins');
      var statusEl = document.getElementById('bttStatus');
      var truckEl = document.getElementById('bttTruck');
      var sceneEl = document.getElementById('bttScene');

      function paint() {
        var h = '';
        for (var i = 0; i < round.n; i++) h += slotHtml(i);
        deckEl.innerHTML = h;
        coinsEl.textContent = String(costOf(pieces));
        coinsEl.parentNode.classList.toggle('is-over', costOf(pieces) > round.budget);
        Array.prototype.forEach.call(ctx.stage.querySelectorAll('.btt-tool'), function (b) {
          var on = b.getAttribute('data-piece') === selected;
          b.classList.toggle('is-on', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
      }
      function clearMarks() {
        sceneEl.classList.remove('is-testing', 'is-fail');
        Array.prototype.forEach.call(deckEl.querySelectorAll('.btt-slot'), function (s) { s.classList.remove('is-weak'); });
        truckEl.style.left = '';
      }

      ctx.stage.addEventListener('click', function (ev) {
        if (solved || ctx.isLocked()) return;
        var t = ev.target;
        var toolBtn = t.closest ? t.closest('.btt-tool') : null;
        if (toolBtn) {
          selected = toolBtn.getAttribute('data-piece');
          ctx.sfx('tap');
          paint();
          statusEl.textContent = BY_ID[selected].name + ' selected — tap a gap to place it.';
          return;
        }
        var slotBtn = t.closest ? t.closest('.btt-slot') : null;
        if (slotBtn) {
          if (testing) return;
          var idx = parseInt(slotBtn.getAttribute('data-slot'), 10);
          pieces[idx] = selected;
          clearMarks();
          ctx.sfx('pop');
          paint();
          var st = strengthAt(pieces, idx);
          var msg = BY_ID[selected].name + ' placed in gap ' + (idx + 1) + '. Support here: ' + st;
          if (st < round.weight) msg += ' — needs ' + round.weight + '.';
          msg += ' Coins: ' + costOf(pieces) + ' / ' + round.budget + '.';
          statusEl.textContent = msg;
          return;
        }
        var clearBtn = t.closest ? t.closest('#bttClearBtn') : null;
        if (clearBtn) {
          if (testing) return;
          for (var c = 0; c < round.n; c++) pieces[c] = null;
          clearMarks();
          ctx.sfx('slide');
          paint();
          statusEl.textContent = 'Bridge cleared. Pick a piece and build again.';
          return;
        }
        var testBtn = t.closest ? t.closest('#bttTestBtn') : null;
        if (testBtn) {
          if (testing) return;
          var empty = [];
          for (var e = 0; e < round.n; e++) if (!pieces[e]) empty.push(e + 1);
          if (empty.length) {
            ctx.oops('Fill every gap first! Empty gap' + (empty.length > 1 ? 's' : '') + ': ' + empty.join(', ') + '.');
            return;
          }
          var cost = costOf(pieces);
          if (cost > round.budget) {
            ctx.note('This design uses ' + cost + ' coins, but the budget is ' + round.budget + '. Swap a piece for a cheaper one, then test again.');
            return;
          }
          var fail = -1;
          for (var s = 0; s < round.n; s++) if (strengthAt(pieces, s) < round.weight) { fail = s; break; }
          if (fail >= 0) {
            var slotEl = deckEl.querySelector('.btt-slot[data-slot="' + fail + '"]');
            if (slotEl) slotEl.classList.add('is-weak');
            sceneEl.classList.add('is-fail');
            truckEl.style.left = (Math.round((16 + (fail + 0.5) / round.n * 68) * 10) / 10) + '%';
            ctx.sfx('oops');
            ctx.oops('Creak! Gap ' + (fail + 1) + ' bends under the truck. It holds ' + strengthAt(pieces, fail) + ' but the truck weighs ' + round.weight + '. Add steel or an arch beside it!');
            return;
          }
          /* pass */
          testing = true;
          sceneEl.classList.add('is-testing');
          ctx.sfx('pop');
          statusEl.textContent = 'The truck rolls across… the bridge holds!';
          ctx.complete({ praise: 'The bridge holds! 🚚', delay: 1100 });
        }
      });

      paint();
      truckEl.style.left = '16%';

      window.W4B_QA = {
        solution: function () { return round.solution.slice(); },
        state: function () { return { pieces: pieces.slice(), cost: costOf(pieces), strengths: pieces.map(function (_, i) { return strengthAt(pieces, i); }) }; }
      };
    }
  });
})();
