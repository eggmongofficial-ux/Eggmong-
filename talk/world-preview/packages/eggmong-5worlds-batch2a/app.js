/* EGGMONG 5 Worlds Batch 2A — launcher app: renders 15 cards, world panels and matrix */
(function () {
  'use strict';
  var R = window.EGG_ROSTER;
  var D = window.EGG_DETAILS || {};
  if (!R) return;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  var WORLD_EMOJI = { brain: '🧠', science: '🔬', life: '🏠' };
  var grid = document.getElementById('rosterGrid');

  function cardHtml(g) {
    var d = D[g.slug] || {};
    return '<article class="game-card" data-world="' + esc(g.world) + '" data-slug="' + esc(g.slug) + '" data-no="' + esc(g.no) + '">' +
      '<div class="card-top"><span class="num">' + esc(g.no) + '</span><span class="chip">' + WORLD_EMOJI[g.world] + ' ' + esc(g.worldLabel) + '</span></div>' +
      '<h3>' + esc(g.title) + '</h3>' +
      '<p class="theme">' + esc(g.subtitle) + '</p>' +
      '<p class="blurb">' + esc(g.desc) + '</p>' +
      '<p class="mechanic"><b>Play</b> ' + esc(d.mechanic || '') + '</p>' +
      '<p class="meta"><b>Learn</b> ' + esc(d.goal || '') + ' · <b>Source</b> ' + esc(d.source || '') + '</p>' +
      '<a class="go-btn" href="' + esc(g.href) + '" aria-label="' + esc(g.title) + ' Play">▶ Play →</a>' +
      '</article>';
  }
  grid.innerHTML = R.games.map(cardHtml).join('');

  /* stats */
  var statGames = document.getElementById('statGames');
  if (statGames) statGames.textContent = String(R.games.length);

  /* filters */
  var filterBtns = document.querySelectorAll('.filter-btn');
  Array.prototype.forEach.call(filterBtns, function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      Array.prototype.forEach.call(filterBtns, function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      Array.prototype.forEach.call(grid.querySelectorAll('.game-card'), function (c) {
        c.hidden = !(f === 'all' || c.getAttribute('data-world') === f);
      });
    });
  });

  /* world panels */
  var worldGrid = document.getElementById('worldGrid');
  if (worldGrid) {
    worldGrid.innerHTML = R.worlds.map(function (w) {
      var titles = R.games.filter(function (g) { return g.world === w.id; }).map(function (g) { return g.no + ' ' + g.title; });
      return '<article class="world-card" data-world="' + esc(w.id) + '" style="border-top:8px solid ' + esc(w.tint) + '">' +
        '<span class="world-tag" style="background:' + esc(w.tint) + ';color:' + esc(w.ink) + '">' + WORLD_EMOJI[w.id] + ' ' + esc(w.label) + ' · ' + esc(w.short || '') + '</span>' +
        '<h3>' + esc(w.label) + ' — 5 games</h3>' +
        '<p>' + esc(w.desc) + '</p>' +
        '<ul>' + titles.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
        '</article>';
    }).join('');
  }

  /* matrix */
  var body = document.getElementById('matrixBody');
  if (body) {
    body.innerHTML = R.games.map(function (g) {
      var d = D[g.slug] || {};
      return '<tr data-world="' + esc(g.world) + '" data-slug="' + esc(g.slug) + '">' +
        '<td>' + esc(g.no) + '</td>' +
        '<td><span class="pill ' + esc(g.world) + '">' + esc(g.worldLabel) + '</span></td>' +
        '<td><b>' + esc(g.title) + '</b><br><span class="meta">' + esc(g.subtitle) + '</span></td>' +
        '<td>' + esc(d.mechanic || '') + '</td>' +
        '<td>' + esc(d.goal || '') + '</td>' +
        '<td>' + esc(d.source || '') + '</td>' +
        '</tr>';
    }).join('');
  }

  window.EGG_LAUNCHER = { counts: { games: R.games.length, worlds: R.worlds.length } };
})();
