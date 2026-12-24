/* EGGMONG 5 Worlds Batch 4A · 16 Brain World — Tangram Shape Fit
   Mechanic: rotate geometric tiles (90° steps) and place them on the matching
   cells of a target silhouette (house, boat, fish, cat, rocket). No timer, no penalty. */
(function () {
  'use strict';

  var NUM = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
  var COLORS = ['#8EC5FF', '#FFB7C9', '#FFD54F', '#8FE0C4', '#C3AEFF', '#FFC08A', '#7FD6E8'];

  var MAPS = {
    baby: [
      { name: 'house', rows: ['..A..', '.AAA.', 'AAAAA', '.BBB.', '.BBB.'] },
      { name: 'boat', rows: ['..A..', '.AAA.', 'AAAAA', 'BBBBB', 'BBBBB'] },
      { name: 'fish', rows: ['.AAAA.', 'AAAAAA', 'BBBBBC', '.BBBBC'] },
      { name: 'cat', rows: ['.A.A.', '.AAA.', 'AAAAA', '.BBB.', '.BBB.'] },
      { name: 'rocket', rows: ['..A..', '..A..', '.AAA.', 'AAAAA', 'BBBBB', '..B..'] }
    ],
    kids: [
      { name: 'house', rows: ['..A..', '.AAA.', 'AAAAA', '.BBC.', '.BBC.'] },
      { name: 'boat', rows: ['..A..', '.AAA.', 'AAAAA', 'BBCCC', 'BBCCC'] },
      { name: 'fish', rows: ['.AAAA.', 'AABBCC', 'AABBCC', '.DDDD.'] },
      { name: 'cat', rows: ['.A.A.', '.AAA.', 'AAAAA', '.BCD.', '.BCD.'] },
      { name: 'rocket', rows: ['..A..', '..A..', '.AAA.', 'BBBBB', 'BBCBB', '..C..'] }
    ],
    junior: [
      { name: 'house', rows: ['..AA..', '.AAAA.', 'AAAAAA', '.BCDD.', '.BCDD.'] },
      { name: 'boat', rows: ['..A..', '.AAA.', 'AAAAA', 'BBCCD', 'BBCCD'] },
      { name: 'fish', rows: ['.AABB.', 'AABBCC', 'DDDDFC', '.DDFF.'] },
      { name: 'cat', rows: ['.A.A.', 'BAAAC', 'BDDCC', '.EEFF', '.EEFF'] },
      { name: 'rocket', rows: ['..A..', '..A..', '.AAA.', 'BBCCC', 'BBCCC', '..DD.'] }
    ],
    explorer: [
      { name: 'house', rows: ['..AA..', '.AAAA.', 'AAAAAA', '.BBCDD', '.BBCEE'] },
      { name: 'boat', rows: ['...A..', '..AAA.', '.AAAAA', 'BCCDDE', 'BCCDDE'] },
      { name: 'fish', rows: ['.AABB.', 'AABBCC', 'DDEEFC', '.DDFF.'] },
      { name: 'cat', rows: ['.A.A.', 'BAAAC', 'BDDCC', '.FGG.', '.FFG.'] },
      { name: 'rocket', rows: ['..A..', '..A..', '.BBB.', 'CCCCC', 'CCDDD', '..EE.'] }
    ]
  };

  function cellKey(cells) {
    return cells.map(function (p) { return p[0] + ',' + p[1]; }).sort().join(';');
  }
  function normalize(cells) {
    var minR = 99, minC = 99;
    cells.forEach(function (p) { if (p[0] < minR) minR = p[0]; if (p[1] < minC) minC = p[1]; });
    var out = cells.map(function (p) { return [p[0] - minR, p[1] - minC]; });
    out.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    return out;
  }
  function rotCells(cells, steps) {
    var cur = cells.map(function (p) { return [p[0], p[1]]; });
    for (var k = 0; k < (steps % 4 + 4) % 4; k++) {
      cur = cur.map(function (p) { return [p[1], -p[0]]; });
      cur = normalize(cur);
    }
    return normalize(cur);
  }
  function startRot(band, idx) {
    if (band === 'baby') return 0;
    if (band === 'kids') return idx % 2 === 1 ? 1 : 0;
    if (band === 'junior') return [0, 1, 3, 1, 2, 3, 0][idx % 7];
    return 1 + (idx % 3);
  }

  function buildRounds(band) {
    var maps = MAPS[band] || MAPS.kids;
    return maps.map(function (m, i) {
      var rows = m.rows, H = rows.length, W = rows[0].length;
      var byLetter = {};
      var sil = {};
      for (var r = 0; r < H; r++) {
        for (var c = 0; c < W; c++) {
          var ch = rows[r].charAt(c);
          if (ch === '.') continue;
          if (!byLetter[ch]) byLetter[ch] = [];
          byLetter[ch].push([r, c]);
          sil[r + ',' + c] = true;
        }
      }
      var letters = Object.keys(byLetter).sort();
      var pieces = letters.map(function (ch, idx) {
        var cells = normalize(byLetter[ch]);
        var anchor = null;
        var minR = 99, minC = 99;
        byLetter[ch].forEach(function (p) { if (p[0] < minR) minR = p[0]; if (p[1] < minC) minC = p[1]; });
        anchor = [minR, minC];
        return {
          id: ch, cells: cells, anchor: anchor, color: COLORS[idx % COLORS.length],
          rot: startRot(band, idx)
        };
      });
      return {
        qaId: 'tg-' + band + '-0' + (i + 1),
        rows: rows, H: H, W: W, sil: sil, pieces: pieces, shape: m.name,
        prompt: 'Fit all the tiles into the ' + m.name + ' shape. Pick a tile, turn it, then tap where it goes.',
        speech: 'Fit all the tiles into the ' + m.name + ' shape. Tap a tile to pick it up. Tap turn to rotate it. Then tap the shape where the tile goes.'
      };
    });
  }

  function miniSvg(piece) {
    var cells = rotCells(piece.cells, piece.rot);
    var maxR = 0, maxC = 0;
    cells.forEach(function (p) { maxR = Math.max(maxR, p[0]); maxC = Math.max(maxC, p[1]); });
    var w = maxC + 1, h = maxR + 1;
    var rects = cells.map(function (p) {
      return '<rect x="' + (p[1] * 10 + 0.6) + '" y="' + (p[0] * 10 + 0.6) + '" width="8.8" height="8.8" rx="2.2" fill="' + piece.color + '"/>';
    }).join('');
    return '<svg viewBox="0 0 ' + (w * 10) + ' ' + (h * 10) + '" aria-hidden="true" style="width:' + Math.min(52, w * 14) + 'px;height:' + Math.min(52, h * 14) + 'px">' + rects + '</svg>';
  }

  function render(ctx) {
    var r = ctx.round;
    var occupied = {};
    var remaining = r.pieces.map(function (p) { return { id: p.id, cells: p.cells, anchor: p.anchor, color: p.color, rot: p.rot, def: p }; });
    var selected = null;
    var placedCount = 0;

    function occupiedCount() { return Object.keys(occupied).length; }

    function boardHtml() {
      var out = '<div class="tg-board" id="tgBoard" role="group" aria-label="Puzzle board" style="--cols:' + r.W + '">';
      for (var rr = 0; rr < r.H; rr++) {
        for (var cc = 0; cc < r.W; cc++) {
          var k = rr + ',' + cc;
          var isSil = !!r.sil[k];
          var isOcc = !!occupied[k];
          var cls = 'tg-cell' + (isSil ? ' is-sil' : ' is-space') + (isOcc ? ' is-placed' : '');
          var style = isOcc ? ' style="background:' + occupied[k] + '"' : '';
          out += '<button class="' + cls + '" type="button" data-cell="' + k + '"' + style + ' aria-label="' +
            (isSil ? 'shape cell ' : 'empty spot ') + (rr + 1) + ',' + (cc + 1) + '">' +
            (isOcc ? '<span class="tg-tick" aria-hidden="true">✓</span>' : '') + '</button>';
        }
      }
      out += '</div>';
      return out;
    }

    function trayHtml() {
      if (!remaining.length) return '<p class="tg-done">All tiles placed! 🎉</p>';
      var out = '<div class="tg-tray" role="group" aria-label="Tile tray">';
      remaining.forEach(function (p) {
        out += '<button class="tg-piece' + (selected === p.id ? ' is-sel' : '') + '" type="button" data-piece="' + ctx.esc(p.id) + '" aria-pressed="' + (selected === p.id) + '">' +
          miniSvg(p) + '<span class="tg-piece-name">Tile ' + ctx.esc(p.id) + '</span></button>';
      });
      out += '</div>';
      return out;
    }

    function statusHtml() {
      var msg;
      if (!remaining.length) msg = 'All tiles placed!';
      else if (!selected) msg = 'Tap a tile to pick it up. ' + remaining.length + ' tile' + (remaining.length === 1 ? '' : 's') + ' left.';
      else msg = 'Tile ' + selected + ' is picked up. Turn it with the button, then tap a spot on the shape.';
      return '<p class="tg-status" id="tgStatus" role="status">' + ctx.esc(msg) + '</p>';
    }

    function paint() {
      var board = document.getElementById('tgBoard');
      board.outerHTML = boardHtml();
      var tray = document.getElementById('tgTrayWrap');
      tray.innerHTML = trayHtml();
      var st = document.getElementById('tgStatus');
      st.outerHTML = statusHtml();
      var rem = document.getElementById('tgRemain');
      if (rem) rem.textContent = String(remaining.length);
      var selLabel = document.getElementById('tgSel');
      if (selLabel) selLabel.textContent = selected ? ('Tile ' + selected) : 'none';
      var rotBtn = document.getElementById('tgRotateBtn');
      if (rotBtn) rotBtn.disabled = !selected;
      wire();
    }

    function wire() {
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-piece]'), function (b) {
        b.addEventListener('click', function () {
          if (ctx.isDone()) return;
          selected = b.getAttribute('data-piece');
          ctx.sfx('tap');
          paint();
          ctx.speak('Tile ' + selected + ' picked up.');
        });
      });
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-cell]'), function (b) {
        b.addEventListener('click', function () { tryPlace(b.getAttribute('data-cell')); });
      });
    }

    function tryPlace(key) {
      if (ctx.isDone()) return;
      if (!selected) { ctx.note('Pick a tile first, then tap the shape where it goes.'); ctx.sfx('oops'); return; }
      var idx = -1;
      for (var i = 0; i < remaining.length; i++) if (remaining[i].id === selected) idx = i;
      if (idx < 0) return;
      var p = remaining[idx];
      var parts = key.split(',');
      var ar = Number(parts[0]), ac = Number(parts[1]);
      var cells = rotCells(p.cells, p.rot).map(function (q) { return [ar + q[0], ac + q[1]]; });
      var ok = true;
      for (var j = 0; j < cells.length; j++) {
        var k = cells[j][0] + ',' + cells[j][1];
        if (!r.sil[k] || occupied[k]) { ok = false; break; }
      }
      if (!ok) {
        ctx.oops('That doesn\u2019t fit there. Turn the tile or find a matching spot on the shape.');
        var el = ctx.stage.querySelector('[data-cell="' + key + '"]');
        if (el) { el.classList.add('is-shake'); window.setTimeout(function () { el.classList.remove('is-shake'); }, 400); }
        return;
      }
      cells.forEach(function (q) { occupied[q[0] + ',' + q[1]] = p.color; });
      remaining.splice(idx, 1);
      selected = null;
      placedCount += 1;
      ctx.sfx('pop');
      paint();
      if (!remaining.length) {
        ctx.complete({ praise: 'Shape fit! The ' + r.shape + ' is complete. ✨', delay: 900 });
      } else {
        ctx.speak('Nice fit!');
      }
    }

    ctx.stage.innerHTML =
      '<div class="tg-wrap">' +
        '<div class="tg-head"><span class="tg-chip">Shape: ' + ctx.esc(r.shape) + '</span>' +
          '<span class="tg-chip">Tiles left: <b id="tgRemain">' + remaining.length + '</b></span>' +
          '<span class="tg-chip">Picked: <b id="tgSel">none</b></span></div>' +
        boardHtml() +
        '<div class="tg-controls">' +
          '<button class="ctrl-btn ctrl-btn--primary" type="button" id="tgRotateBtn" disabled>↻ Turn tile</button>' +
        '</div>' +
        '<div id="tgTrayWrap">' + trayHtml() + '</div>' +
        statusHtml() +
      '</div>';

    document.getElementById('tgRotateBtn').addEventListener('click', function () {
      if (ctx.isDone() || !selected) return;
      var p = remaining.filter(function (x) { return x.id === selected; })[0];
      if (!p) return;
      p.rot = (p.rot + 1) % 4;
      ctx.sfx('turn');
      paint();
    });

    paint();

    window.W54A_QA = {
      solution: function () {
        var rem = remaining.map(function (p) {
          var turns = 0;
          for (var t = 0; t < 4; t++) {
            if (cellKey(rotCells(p.cells, (p.rot + t) % 4)) === cellKey(p.cells)) { turns = t; break; }
          }
          return { id: p.id, anchor: p.anchor, turns: turns, rot: p.rot };
        });
        var wrong = null;
        if (remaining.length) {
          var rcells = rotCells(remaining[0].cells, remaining[0].rot);
          for (var rr = 0; rr < r.H && !wrong; rr++) {
            for (var cc = 0; cc < r.W && !wrong; cc++) {
              var fits = true;
              for (var q = 0; q < rcells.length; q++) {
                var cr = rr + rcells[q][0], ccc = cc + rcells[q][1];
                var kk = cr + ',' + ccc;
                if (cr < 0 || cr >= r.H || ccc < 0 || ccc >= r.W || !r.sil[kk] || occupied[kk]) { fits = false; break; }
              }
              if (!fits) wrong = rr + ',' + cc;
            }
          }
        }
        return {
          shape: r.shape, rows: r.H, cols: r.W, remaining: rem, selected: selected,
          placed: placedCount, occupied: occupiedCount(), wrongCell: wrong || '0,0'
        };
      }
    };
  }

  window.EGG_4A_CONFIG = {
    id: 'tangram-shape-fit', no: '16', world: 'brain',
    title: 'Tangram Shape Fit',
    kicker: 'BRAIN WORLD · 16 · SPATIAL PUZZLE',
    sub: 'Turn and place geometric tiles to fill a target silhouette: house, boat, fish, cat and rocket.',
    mascot: 'char-tamong.jpg', mascotName: 'Tamong',
    mascotLine: 'Pick a tile, turn it with ↻, then tap the shape where it fits!',
    howTo: [
      'Look at the big shape made of empty square spots.',
      'Tap a tile in the tray to pick it up, then tap ↻ Turn tile to rotate it.',
      'Tap a spot on the shape to place the tile. If it does not fit, nothing is lost — just turn and try again.'
    ],
    bandNotes: {
      baby: '2–3 large tiles · no turning needed',
      kids: '3–4 tiles · some tiles start turned once',
      junior: '4–6 tiles · mixed starting turns',
      explorer: '5–6 tiles · every tile starts turned'
    },
    factNote: 'Tangram puzzles are ancient shape puzzles: a few small pieces can fit together in many different pictures.',
    badge: 'Shape Fitter',
    completeFact: function () { return 'You fit tile shapes into a picture — that is spatial thinking!'; },
    rounds: buildRounds,
    render: render
  };

  window.W54AGame.boot(window.EGG_4A_CONFIG);
})();
