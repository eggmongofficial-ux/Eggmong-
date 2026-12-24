/* EGGMONG 5 Worlds Batch 4A — hub launcher script (no network, no storage writes) */
(function () {
  'use strict';
  var R = window.B4A_ROSTER;
  if (!R) return;

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  R.worlds.forEach(function (world) {
    var grid = document.querySelector('[data-grid="' + world.id + '"]');
    if (!grid) return;
    grid.innerHTML = world.games.map(function (g) {
      return '<article class="game-card" data-game="' + esc(g.id) + '" data-world="' + esc(world.id) + '">' +
        '<div class="game-card-head"><span class="game-no">' + esc(g.no) + '</span><h4>' + esc(g.game) + '</h4></div>' +
        '<p class="game-blurb">' + esc(g.blurb) + '</p>' +
        '<p class="game-mech">🔧 ' + esc(g.mechanic) + '</p>' +
        '<p class="game-bands">👶👧🧒🧑 ' + esc(g.bandSummary) + '</p>' +
        '<a class="btn-gold" href="games/' + esc(g.id) + '/index.html" data-play="' + esc(g.id) + '">▶ Play ' + esc(g.game) + '</a>' +
        '</article>';
    }).join('');
  });

  var body = document.getElementById('matrixBody');
  if (body) {
    body.innerHTML = R.matrix.map(function (row) {
      return '<tr data-matrix="' + esc(row.no) + '"><td>' + esc(row.no) + '</td><td><b>' + esc(row.game) + '</b></td><td>' + esc(row.world) +
        '</td><td>' + esc(row.mechanic) + '</td><td>' + esc(row.bands) + '</td><td>' + esc(row.dedupe) + '</td></tr>';
    }).join('');
  }

  var buttons = Array.prototype.slice.call(document.querySelectorAll('.filter-btn'));
  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      Array.prototype.forEach.call(document.querySelectorAll('[data-world-block]'), function (block) {
        var show = (f === 'all' || block.getAttribute('data-world-block') === f);
        block.hidden = !show;
        block.style.display = show ? '' : 'none';
      });
    });
  });

  window.B4A_HUB = {
    counts: R.counts,
    cards: document.querySelectorAll('.game-card').length,
    matrixRows: document.querySelectorAll('#matrixBody tr').length
  };
})();
