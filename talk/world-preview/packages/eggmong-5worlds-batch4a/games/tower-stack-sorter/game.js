/* EGGMONG 5 Worlds Batch 4A · 20 Brain World — Tower Stack Sorter
   Mechanic: move colored rings between three pegs, one ring at a time, never putting
   a bigger ring on a smaller one, until the whole stack sits on the star peg.
   Hanoi-lite visual puzzle, no timer, no penalty. */
(function () {
  'use strict';

  var RING_COLORS = ['#FF8A80', '#FFB477', '#FFD54F', '#8FE0C4', '#8EC5FF', '#C3AEFF'];

  var LEVELS = {
    baby: [
      { n: 3, start: [[3, 2, 1], [], []], goal: 2 },
      { n: 3, start: [[3, 2, 1], [], []], goal: 1 },
      { n: 3, start: [[], [3, 2, 1], []], goal: 2 },
      { n: 3, start: [[], [], [3, 2, 1]], goal: 0 },
      { n: 3, start: [[3], [2, 1], []], goal: 2 }
    ],
    kids: [
      { n: 4, start: [[4, 3, 2, 1], [], []], goal: 2 },
      { n: 4, start: [[4, 3, 2, 1], [], []], goal: 1 },
      { n: 4, start: [[], [4, 3, 2, 1], []], goal: 2 },
      { n: 4, start: [[4, 3], [2, 1], []], goal: 2 },
      { n: 4, start: [[4], [3, 2, 1], []], goal: 2 }
    ],
    junior: [
      { n: 4, start: [[4, 3, 2, 1], [], []], goal: 1 },
      { n: 4, start: [[4, 3], [2, 1], []], goal: 2 },
      { n: 4, start: [[4, 3], [2], [1]], goal: 2 },
      { n: 4, start: [[4], [3], [2, 1]], goal: 2 },
      { n: 4, start: [[4, 3, 2], [1], []], goal: 1 }
    ],
    explorer: [
      { n: 5, start: [[5, 4, 3, 2, 1], [], []], goal: 2 },
      { n: 5, start: [[5, 4, 3, 2, 1], [], []], goal: 1 },
      { n: 5, start: [[5, 4], [3, 2, 1], []], goal: 2 },
      { n: 5, start: [[5, 4, 3], [2], [1]], goal: 2 },
      { n: 5, start: [[5], [4, 3, 2, 1], []], goal: 0 }
    ]
  };

  function buildRounds(band) {
    var lv = LEVELS[band] || LEVELS.kids;
    return lv.map(function (L, i) {
      return {
        qaId: 'tss-' + band + '-0' + (i + 1),
        n: L.n, start: L.start.map(function (p) { return p.slice(); }), goal: L.goal,
        prompt: 'Move the whole ring tower to the ⭐ star peg. Big rings go under small rings — one ring at a time.',
        speech: 'Move the whole ring tower to the star peg. Only the top ring can move, and a bigger ring can never sit on a smaller ring.'
      };
    });
  }

  function keyOf(pegs) { return pegs.map(function (p) { return p.join('.'); }).join('|'); }

  function starSvg() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#FFD54F" d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>';
  }
  function towerSvg() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="11" y="3.5" width="2" height="15" rx="1" fill="#C8A97E"/><rect x="5" y="17" width="14" height="3.4" rx="1.7" fill="#FFB477"/><rect x="7" y="12.5" width="10" height="3.4" rx="1.7" fill="#8EC5FF"/><rect x="9" y="8" width="6" height="3.4" rx="1.7" fill="#FFD54F"/></svg>';
  }

  function bfsNext(pegs, goal, n) {
    if (pegs[goal].length === n) return null;
    var seen = {};
    seen[keyOf(pegs)] = true;
    var q = [{ pegs: pegs.map(function (p) { return p.slice(); }), first: null }];
    while (q.length) {
      var cur = q.shift();
      for (var i = 0; i < 3; i++) {
        var pi = cur.pegs[i];
        if (!pi.length) continue;
        var ring = pi[pi.length - 1];
        for (var j = 0; j < 3; j++) {
          if (j === i) continue;
          var pj = cur.pegs[j];
          if (pj.length && pj[pj.length - 1] < ring) continue;
          var np = cur.pegs.map(function (p) { return p.slice(); });
          np[i].pop(); np[j].push(ring);
          var k = keyOf(np);
          if (seen[k]) continue;
          var first = cur.first || [i, j];
          if (np[goal].length === n) return first;
          seen[k] = true;
          q.push({ pegs: np, first: first });
        }
      }
    }
    return null;
  }

  function render(ctx) {
    var r = ctx.round;
    var pegs = r.start.map(function (p) { return p.slice(); });
    var selected = null;
    var moves = 0;
    var wobble = null;

    function paintWobble(sel) {
      wobble = sel;
      window.setTimeout(function () { wobble = null; }, 420);
    }

    function ringWidth(size) { return Math.round(42 + size * 11); }

    function pegsHtml() {
      var out = '<div class="tss-board" id="tssBoard">';
      for (var p = 0; p < 3; p++) {
        var stack = pegs[p];
        var ringHtml = '';
        for (var i = stack.length - 1; i >= 0; i--) {
          var size = stack[i];
          var isTop = i === stack.length - 1;
          var cls = 'tss-ring' + (isTop ? ' is-top' : '') + (selected === p && isTop ? ' is-picked' : '');
          ringHtml += '<div class="' + cls + '" role="button" tabindex="0" data-ring="' + p + ':' + i + '" data-size="' + size + '" ' +
            'aria-label="Ring size ' + size + ' on peg ' + (p + 1) + (isTop ? ', top ring' : ', not on top') + '" ' +
            'style="width:' + ringWidth(size) + '%;background:' + RING_COLORS[size - 1] + '">' +
            '<span>' + size + '</span></div>';
        }
        var label = p === r.goal ? '⭐ Goal peg ' + (p + 1) : 'Peg ' + (p + 1);
        out += '<div class="tss-peg' + (p === r.goal ? ' is-goal' : '') + '" data-pegbox="' + p + '">' +
          '<span class="tss-goalmark" aria-hidden="true">' + (p === r.goal ? starSvg() : '') + '</span>' +
          '<button class="tss-peg-btn" type="button" data-peg="' + p + '" aria-label="' + label + ' — ' + stack.length + ' ring' + (stack.length === 1 ? '' : 's') + '">' +
            '<span class="tss-rod" aria-hidden="true"></span></button>' +
          '<div class="tss-rings" data-pegrings="' + p + '">' + ringHtml + '</div>' +
          '<span class="tss-base" aria-hidden="true"></span>' +
        '</div>';
      }
      out += '</div>';
      return out;
    }

    function statusText() {
      if (pegs[r.goal].length === r.n) return 'Tower complete on the star peg!';
      if (selected === null) return 'Pick a top ring, then tap another peg to move it. Moves: ' + moves;
      return 'Ring picked up from peg ' + (selected + 1) + '. Tap a peg to drop it there (never on a smaller ring).';
    }

    function paint() {
      var b = document.getElementById('tssBoard');
      if (b) b.outerHTML = pegsHtml();
      var s = document.getElementById('tssStatus'); if (s) s.textContent = statusText();
      var m = document.getElementById('tssMoves'); if (m) m.textContent = String(moves);
      var c = document.getElementById('tssCount'); if (c) c.textContent = pegs[r.goal].length + ' / ' + r.n;
      wire();
    }

    function wire() {
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-peg]'), function (b) {
        b.addEventListener('click', function () { tapPeg(Number(b.getAttribute('data-peg'))); });
      });
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-ring]'), function (el) {
        el.addEventListener('click', function (ev) {
          ev.stopPropagation();
          var parts = el.getAttribute('data-ring').split(':');
          tapRing(Number(parts[0]), Number(parts[1]));
        });
        el.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            ev.stopPropagation();
            var parts = el.getAttribute('data-ring').split(':');
            tapRing(Number(parts[0]), Number(parts[1]));
          }
        });
      });
    }

    function tapRing(p, i) {
      if (ctx.isDone()) return;
      var stack = pegs[p];
      if (selected === null) {
        if (i !== stack.length - 1) {
          ctx.oops('Only the top ring can move. Take the ring on top first!');
          return;
        }
        selected = p;
        ctx.sfx('tap');
        paint();
      } else if (selected === p) {
        selected = null;
        ctx.sfx('tap');
        paint();
      } else {
        tapPeg(p);
      }
    }

    function tapPeg(p) {
      if (ctx.isDone()) return;
      if (selected === null) {
        if (!pegs[p].length) { ctx.note('This peg is empty. Tap a peg that has rings on top.'); ctx.sfx('oops'); return; }
        selected = p;
        ctx.sfx('tap');
        paint();
        return;
      }
      if (selected === p) { selected = null; ctx.sfx('tap'); paint(); return; }
      var from = selected;
      var ring = pegs[from][pegs[from].length - 1];
      var dest = pegs[p];
      if (dest.length && dest[dest.length - 1] < ring) {
        selected = null;
        ctx.oops('A bigger ring cannot sit on a smaller ring. Try another peg.');
        paintWobble(p);
        paint();
        var pegEl = ctx.stage.querySelector('[data-pegbox="' + p + '"]');
        if (pegEl) { pegEl.classList.add('is-shake'); window.setTimeout(function () { pegEl.classList.remove('is-shake'); }, 420); }
        return;
      }
      pegs[from].pop();
      pegs[p].push(ring);
      moves += 1;
      selected = null;
      ctx.sfx('pop');
      paint();
      if (pegs[r.goal].length === r.n) {
        ctx.complete({ praise: 'Tower sorted! The whole stack sits on the star peg. ⭐', delay: 950 });
      } else if (r.n >= 4 && moves % 6 === 0) {
        ctx.speak('Nice move!');
      }
    }

    ctx.stage.innerHTML =
      '<div class="tss-wrap">' +
        '<div class="tss-head">' +
          '<span class="tss-chip">' + towerSvg() + ' Ring tower</span>' +
          '<span class="tss-chip">On star peg: <b id="tssCount">' + pegs[r.goal].length + ' / ' + r.n + '</b></span>' +
          '<span class="tss-chip">Moves: <b id="tssMoves">0</b></span>' +
        '</div>' +
        pegsHtml() +
        '<p class="tss-status" id="tssStatus" role="status">' + ctx.esc(statusText()) + '</p>' +
        '<p class="tss-rule">Rule: one ring at a time · small rings go on top of big rings.</p>' +
      '</div>';
    wire();

    window.W54A_QA = {
      solution: function () {
        var nonTop = null;
        for (var p = 0; p < 3 && nonTop === null; p++) {
          if (pegs[p].length >= 2) nonTop = p + ':0';
        }
        return {
          n: r.n, goal: r.goal, pegs: pegs.map(function (p) { return p.slice(); }),
          selected: selected, moves: moves, next: bfsNext(pegs, r.goal, r.n), nonTop: nonTop,
          solved: pegs[r.goal].length === r.n
        };
      }
    };
  }

  window.EGG_4A_CONFIG = {
    id: 'tower-stack-sorter', no: '20', world: 'brain',
    title: 'Tower Stack Sorter',
    kicker: 'BRAIN WORLD · 20 · SIZE-ORDER PUZZLE',
    sub: 'Move the colored rings between three pegs, one ring at a time, never putting a bigger ring on a smaller one.',
    mascot: 'char-tamong.jpg', mascotName: 'Tamong',
    mascotLine: 'Plan your moves! The smallest ring is the easiest one to move around.',
    howTo: [
      'Tap a top ring (or a peg) to pick it up.',
      'Tap another peg to drop the ring there. A big ring can never sit on a smaller ring.',
      'Keep going until the whole tower sits on the ⭐ star peg. Wrong drops only wiggle and hint — no penalty.'
    ],
    bandNotes: {
      baby: '3 rings · full tower start',
      kids: '4 rings · full tower start',
      junior: '4 rings · some rings start apart',
      explorer: '5 rings · split starts too'
    },
    factNote: 'This is a mini Tower of Hanoi, a classic math puzzle invented by Édouard Lucas in 1883. With 3 rings it takes at least 7 moves!',
    badge: 'Tower Sorter',
    completeFact: function () { return 'You solved a mini Tower of Hanoi — planning each move before you make it is real problem solving!'; },
    rounds: buildRounds,
    render: render
  };

  window.W54AGame.boot(window.EGG_4A_CONFIG);
})();
