/* ============================================================
   14 · Compass Map Explorer — Around the World
   Real mechanic: follow a list of North / East / South / West compass clues on a
   treasure-island grid. Each tap of the compass D-pad moves the explorer one square.
   Sea, rocks and the edge of the map gently stop the move (no penalty).
   Reach the lighthouse to finish.
   ============================================================ */
(function () {
  'use strict';

  var DIR = { N: [-1, 0], E: [0, 1], S: [1, 0], W: [0, -1] };
  var DIR_NAME = { N: 'North', E: 'East', S: 'South', W: 'West' };
  var ARROW = { N: '⬆', E: '➡', S: '⬇', W: '⬅' };

  var DESIGN = {
    baby: {
      rows: 4, cols: 4, rocks: 0,
      rounds: [
        { start: [3, 0], clues: [['N', 2], ['E', 2]] },
        { start: [0, 0], clues: [['S', 2], ['E', 3]] },
        { start: [3, 3], clues: [['N', 3], ['W', 2]] },
        { start: [0, 3], clues: [['S', 2], ['W', 3]] },
        { start: [3, 1], clues: [['N', 2], ['E', 2]] }
      ]
    },
    kids: {
      rows: 5, cols: 5, rocks: 1,
      rounds: [
        { start: [4, 0], clues: [['N', 2], ['E', 3], ['N', 1]] },
        { start: [0, 0], clues: [['E', 2], ['S', 3], ['E', 1]] },
        { start: [4, 4], clues: [['N', 3], ['W', 2], ['S', 1]] },
        { start: [0, 4], clues: [['S', 2], ['W', 3], ['S', 1]] },
        { start: [4, 2], clues: [['W', 2], ['N', 3], ['E', 3]] }
      ]
    },
    junior: {
      rows: 6, cols: 5, rocks: 2,
      rounds: [
        { start: [5, 0], clues: [['N', 2], ['E', 3], ['N', 2], ['W', 1]] },
        { start: [0, 0], clues: [['E', 2], ['S', 3], ['W', 1], ['S', 2]] },
        { start: [5, 4], clues: [['N', 3], ['W', 2], ['N', 1], ['E', 2]] },
        { start: [0, 4], clues: [['S', 2], ['W', 3], ['S', 2], ['E', 1]] },
        { start: [5, 2], clues: [['W', 2], ['N', 3], ['E', 3], ['N', 1]] }
      ]
    },
    explorer: {
      rows: 7, cols: 6, rocks: 3,
      rounds: [
        { start: [6, 0], clues: [['N', 2], ['E', 4], ['N', 2], ['W', 1], ['N', 1]] },
        { start: [0, 0], clues: [['E', 3], ['S', 4], ['W', 2], ['S', 1], ['E', 2]] },
        { start: [6, 5], clues: [['N', 3], ['W', 2], ['N', 2], ['E', 2], ['S', 1]] },
        { start: [0, 5], clues: [['S', 2], ['W', 3], ['S', 2], ['E', 2], ['S', 1]] },
        { start: [6, 2], clues: [['W', 2], ['N', 3], ['E', 4], ['N', 2], ['W', 1]] }
      ]
    }
  };

  function key(r, c) { return r + ',' + c; }

  function buildRound(band, idx) {
    var d = DESIGN[band];
    var spec = d.rounds[idx];
    var path = [[spec.start[0], spec.start[1]]];
    var clueEnds = [];
    spec.clues.forEach(function (cl) {
      var dir = DIR[cl[0]];
      for (var s = 0; s < cl[1]; s++) {
        var last = path[path.length - 1];
        path.push([last[0] + dir[0], last[1] + dir[1]]);
      }
      clueEnds.push(path.length - 1);
    });
    var onPath = {};
    path.forEach(function (p) { onPath[key(p[0], p[1])] = true; });
    var last = path[path.length - 1];
    var goal = [last[0], last[1]];
    /* land = path + every 4-neighbour of a path cell; the rest is sea */
    var land = {};
    path.forEach(function (p) {
      land[key(p[0], p[1])] = true;
      Object.keys(DIR).forEach(function (dk) {
        var nr = p[0] + DIR[dk][0], nc = p[1] + DIR[dk][1];
        if (nr >= 0 && nc >= 0 && nr < d.rows && nc < d.cols) land[key(nr, nc)] = true;
      });
    });
    /* rocks: deterministic pick from land cells not on the path */
    var rockCandidates = [];
    for (var r = 0; r < d.rows; r++) {
      for (var c = 0; c < d.cols; c++) {
        var k = key(r, c);
        if (land[k] && !onPath[k]) rockCandidates.push([r, c]);
      }
    }
    var rocks = [];
    var startRock = (idx * 3 + 1) % Math.max(1, rockCandidates.length);
    for (var i = 0; i < d.rocks && rockCandidates.length; i++) {
      var rc = rockCandidates[(startRock + i * 2) % rockCandidates.length];
      if (rocks.some(function (x) { return x[0] === rc[0] && x[1] === rc[1]; })) continue;
      rocks.push(rc);
    }
    var clueText = spec.clues.map(function (cl) { return cl[1] + ' step' + (cl[1] === 1 ? '' : 's') + ' ' + DIR_NAME[cl[0]]; }).join(', then ');
    return {
      qaId: 'cme-' + band + '-0' + (idx + 1),
      rows: d.rows, cols: d.cols, start: spec.start.slice(), goal: goal,
      clues: spec.clues.map(function (cl) { return { dir: cl[0], n: cl[1] }; }),
      clueEnds: clueEnds, path: path, rocks: rocks, land: land,
      prompt: 'Follow the compass clues to the lighthouse: ' + clueText + '!',
      hint: 'North is up, East is right, South is down, West is left. Start with clue 1: go ' + spec.clues[0][1] + ' step' + (spec.clues[0][1] === 1 ? '' : 's') + ' ' + DIR_NAME[spec.clues[0][0]] + '.'
    };
  }

  var ROUNDS = {};
  ['baby', 'kids', 'junior', 'explorer'].forEach(function (b) {
    ROUNDS[b] = [];
    for (var i = 0; i < 5; i++) ROUNDS[b].push(buildRound(b, i));
  });

  /* ---------- SVG art ---------- */
  function lighthouseSvg() {
    return '<svg viewBox="0 0 48 48" class="cme-art" aria-hidden="true">' +
      '<path d="M18 42 L21 16 H27 L30 42 Z" fill="#FFFFFF" stroke="#D7E3EF" stroke-width="2"/>' +
      '<path d="M19.5 34 H28.5 L27.6 26 H20.4 Z" fill="#E8554E"/>' +
      '<rect x="18" y="10" width="12" height="7" rx="2" fill="#FFD54F"/>' +
      '<path d="M17 10 L24 4 L31 10 Z" fill="#4E5A52"/>' +
      '<path d="M12 42 H36" stroke="#8FA3B8" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M14 12 L8 8 M34 12 L40 8" stroke="#FFD54F" stroke-width="2.4" stroke-linecap="round"/></svg>';
  }
  function boatSvg() {
    return '<svg viewBox="0 0 48 48" class="cme-art" aria-hidden="true">' +
      '<path d="M8 30 H40 L34 40 H14 Z" fill="#E8B86B" stroke="#C9934A" stroke-width="2"/>' +
      '<path d="M24 8 V30" stroke="#8FA3B8" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M24 10 L36 26 H24 Z" fill="#FFF6DF" stroke="#D7C8A8" stroke-width="2"/></svg>';
  }
  function explorerSvg() {
    return '<svg viewBox="0 0 48 48" aria-hidden="true">' +
      '<circle cx="24" cy="24" r="13" fill="#FFD54F" stroke="#FFFFFF" stroke-width="3"/>' +
      '<circle cx="24" cy="26" r="6" fill="#FFE0B8"/>' +
      '<path d="M12 20 Q24 8 36 20 Z" fill="#C9855A"/>' +
      '<circle cx="21" cy="26" r="1.5" fill="#34445C"/><circle cx="27" cy="26" r="1.5" fill="#34445C"/></svg>';
  }
  function rockSvg() {
    return '<svg viewBox="0 0 48 48" class="cme-art" aria-hidden="true">' +
      '<path d="M8 38 L16 20 L24 12 L34 18 L40 38 Z" fill="#B8C4D0"/>' +
      '<path d="M16 20 L24 12 L28 24 L19 30 Z" fill="#D7E0E9"/></svg>';
  }
  function compassSvg() {
    return '<svg viewBox="0 0 100 100" class="cme-compass" aria-hidden="true">' +
      '<circle cx="50" cy="50" r="44" fill="#FFFFFF" stroke="#DCE9F5" stroke-width="5"/>' +
      '<circle cx="50" cy="50" r="34" fill="#EAF7FF"/>' +
      '<path d="M50 12 L58 50 L50 88 L42 50 Z" fill="#E8554E"/>' +
      '<path d="M50 12 L58 50 L42 50 Z" fill="#FF91B5"/>' +
      '<path d="M12 50 L50 42 L88 50 L50 58 Z" fill="#64B5F6"/>' +
      '<circle cx="50" cy="50" r="5" fill="#34445C"/>' +
      '</svg>';
  }
  function arrowSvg(dir) {
    var rot = { N: 0, E: 90, S: 180, W: 270 }[dir];
    return '<svg viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(' + rot + 'deg)"><path d="M12 3 L19 20 L12 16 L5 20 Z" fill="#5B8DB8"/></svg>';
  }

  window.W3BGame.boot({
    id: 'compass-map-explorer', no: '14', world: 'world', title: 'Compass Map Explorer',
    mascot: 'char-bemong.jpg', mascotName: 'Bemong',
    kicker: 'AROUND THE WORLD · COMPASS DIRECTIONS · MAPS',
    sub: 'Read the compass clues and tap the compass D-pad to walk across the treasure island to the harbor lighthouse.',
    mascotLine: '“North is up, East is right, South is down, West is left! Follow each clue one step at a time and we’ll find the lighthouse.”',
    bandNotes: {
      baby: '4×4 island · 2 clues',
      kids: '5×5 island · 3 clues · 1 rock',
      junior: '6×5 island · 4 clues · 2 rocks',
      explorer: '7×6 island · 5 clues · 3 rocks'
    },
    howTo: [
      'Read the clue list from left to right. Each clue tells you a direction and how many steps to go.',
      'Tap the compass D-pad: N (up), E (right), S (down), W (left) — one tap moves one square.',
      'Sea, rocks and the edge of the map stop you safely. Tap ↺ Start over if you get lost.',
      'When the clues end at the lighthouse, the treasure map is solved!'
    ],
    factNote: 'Compass fact: a compass needle always points to magnetic north. On maps, North is usually drawn at the top — that is why “up” is North.',
    badge: 'Island Navigator',
    completeFact: function () { return 'A compass has four main directions: North, East, South and West. East is 90° clockwise from North, and South is the opposite of North.'; },
    rounds: function (band) { return ROUNDS[band]; },
    render: function (ctx) {
      var round = ctx.round;
      var pos = [round.start[0], round.start[1]];
      var progressIdx = 0;
      var solved = false;
      var rockAt = {};
      round.rocks.forEach(function (r) { rockAt[key(r[0], r[1])] = true; });

      function pathIndexAt(r, c) {
        for (var i = 0; i < round.path.length; i++) if (round.path[i][0] === r && round.path[i][1] === c) return i;
        return -1;
      }
      function currentClue() {
        for (var i = 0; i < round.clueEnds.length; i++) if (progressIdx < round.clueEnds[i]) return i;
        return round.clueEnds.length - 1;
      }
      function cluesHtml() {
        var cur = currentClue();
        return round.clues.map(function (cl, i) {
          var done = progressIdx >= round.clueEnds[i];
          var cls = 'cme-clue' + (done ? ' is-done' : (i === cur ? ' is-current' : ''));
          return '<span class="' + cls + '">' + ARROW[cl.dir] + ' ' + cl.n + ' ' + DIR_NAME[cl.dir] + (done ? ' ✓' : '') + '</span>';
        }).join('');
      }
      function cellHtml(r, c) {
        var k = key(r, c);
        var isSea = !round.land[k];
        var isRock = !!rockAt[k];
        var isGoal = r === round.goal[0] && c === round.goal[1];
        var isStart = r === round.start[0] && c === round.start[1];
        var isHere = pos[0] === r && pos[1] === c;
        var cls = 'cme-cell' + (isSea ? ' is-sea' : '') + (isRock ? ' is-rock' : '') + (isGoal ? ' is-target' : '') + (isHere ? ' is-here' : '');
        var art = '';
        if (isHere) art = '<span class="cme-here-dot">' + explorerSvg() + '</span>';
        else if (isGoal) art = lighthouseSvg();
        else if (isRock) art = rockSvg();
        else if (isStart) art = boatSvg();
        return '<div class="' + cls + '" data-mapcell="' + k + '" aria-label="' + (isSea ? 'Sea' : isRock ? 'Rock' : isGoal ? 'Lighthouse' : 'Island') + ' row ' + (r + 1) + ' column ' + (c + 1) + '">' + art + '</div>';
      }
      function gridHtml() {
        var h = '';
        for (var r = 0; r < round.rows; r++) for (var c = 0; c < round.cols; c++) h += cellHtml(r, c);
        return h;
      }
      function padHtml() {
        var b = function (dir, cls) {
          return '<button class="cme-move cme-move--' + cls + '" type="button" data-move="' + dir + '" aria-label="Move one step ' + DIR_NAME[dir] + '">' + arrowSvg(dir) + '<span>' + dir + '</span></button>';
        };
        return '<div class="cme-pad" role="group" aria-label="Compass movement pad">' +
          b('N', 'n') + b('W', 'w') +
          '<div class="cme-pad-center">' + compassSvg() + '</div>' +
          b('E', 'e') + b('S', 's') + '</div>';
      }

      ctx.stage.innerHTML =
        '<div class="cme-wrap">' +
          '<div class="cme-clues" id="cmeClues" aria-label="Compass clues">' + cluesHtml() + '</div>' +
          '<div class="cme-grid" id="cmeGrid" role="group" aria-label="Treasure island map" style="--cols:' + round.cols + '">' + gridHtml() + '</div>' +
          '<div class="cme-pad-area">' + padHtml() +
            '<div style="display:flex;flex-direction:column;gap:8px;align-items:center">' +
              '<button class="cme-reset" type="button" id="cmeResetBtn">↺ Start over</button>' +
            '</div>' +
          '</div>' +
          '<p class="sr-status" id="cmeStatus" role="status"></p>' +
        '</div>';

      var cluesEl = document.getElementById('cmeClues');
      var gridEl = document.getElementById('cmeGrid');
      var statusEl = document.getElementById('cmeStatus');

      function repaint() {
        cluesEl.innerHTML = cluesHtml();
        gridEl.innerHTML = gridHtml();
      }

      function win() {
        if (solved) return;
        solved = true;
        statusEl.textContent = 'You reached the harbor lighthouse! 🗼';
        ctx.sfx('correct');
        ctx.complete({ praise: 'Lighthouse reached! 🗼', delay: 1100 });
      }

      function move(dir) {
        if (solved || ctx.isLocked()) return;
        var nr = pos[0] + DIR[dir][0], nc = pos[1] + DIR[dir][1];
        if (nr < 0 || nc < 0 || nr >= round.rows || nc >= round.cols) {
          ctx.note('That way is the open ocean! Check the next clue and try another direction.');
          return;
        }
        var k = key(nr, nc);
        if (!round.land[k]) {
          ctx.note('Splash! That is the sea — stay on the island and follow the clues.');
          return;
        }
        if (rockAt[k]) {
          ctx.note('A big rock blocks the way! Try another direction.');
          return;
        }
        pos = [nr, nc];
        ctx.sfx('step');
        var idx = pathIndexAt(nr, nc);
        if (idx === round.path.length - 1) {
          repaint();
          win();
          return;
        }
        if (idx === progressIdx + 1) {
          progressIdx = idx;
        } else if (idx === progressIdx - 1) {
          progressIdx = idx;
        } else if (idx >= 0) {
          progressIdx = idx;
          repaint();
          ctx.note('Hmm, check the clues! The next clue is: ' + round.clues[currentClue()].n + ' step' + (round.clues[currentClue()].n === 1 ? '' : 's') + ' ' + DIR_NAME[round.clues[currentClue()].dir] + '.');
          return;
        } else {
          repaint();
          ctx.note('You stepped off the clue trail. Tap ↺ Start over, or walk back to the trail and read the clues again.');
          return;
        }
        repaint();
        statusEl.textContent = 'Good move! ' + (progressIdx >= round.clueEnds[currentClue()] ? 'Clue done — next clue!' : 'Keep following clue ' + (currentClue() + 1) + '.');
      }

      ctx.stage.addEventListener('click', function (ev) {
        if (solved || ctx.isLocked()) return;
        var mb = ev.target.closest ? ev.target.closest('[data-move]') : null;
        if (mb) { move(mb.getAttribute('data-move')); return; }
        if (ev.target.closest && ev.target.closest('#cmeResetBtn')) {
          pos = [round.start[0], round.start[1]];
          progressIdx = 0;
          ctx.sfx('slide');
          repaint();
          statusEl.textContent = 'Back at the start. Read clue 1 again!';
        }
      });

      repaint();
      statusEl.textContent = 'Read the clue list, then tap the compass buttons to move one step at a time.';

      window.W3B_QA = {
        solution: function () {
          var steps = [];
          round.clues.forEach(function (cl) { for (var i = 0; i < cl.n; i++) steps.push(cl.dir); });
          return { steps: steps, start: round.start.slice(), goal: round.goal.slice(), rocks: round.rocks.map(function (r) { return r.slice(); }) };
        },
        state: function () { return { pos: pos.slice(), progressIdx: progressIdx }; }
      };
    }
  });
})();
