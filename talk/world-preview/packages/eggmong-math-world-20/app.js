/* EGGMONG Math World 20 — launcher app (renders the 20-slot roster + matrix) */
(function () {
  'use strict';
  var R = window.MW_ROSTER;
  if (!R) return;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  var grid = document.getElementById('rosterGrid');

  function cardHtml(s) {
    var go;
    if (s.linkKind === 'live') {
      go = '<a class="go-btn go-live" href="' + esc(s.href) + '" target="_blank" rel="noopener" aria-label="Open ' + esc(s.game) + ' on eggmong.net (live)">Open live ↗</a>';
    } else {
      go = '<a class="go-btn" href="' + esc(s.href) + '" aria-label="Play ' + esc(s.game) + ' here">▶ Play here →</a>';
    }
    return '<article class="game-card" data-status="' + esc(s.status) + '" data-id="' + esc(s.id) + '" data-no="' + esc(s.no) + '">' +
      '<div class="card-top"><span class="num">' + esc(s.no) + '</span><span class="chip chip-' + esc(s.status) + '">' + esc(s.chip) + '</span></div>' +
      '<h3>' + esc(s.game) + '</h3>' +
      '<p class="theme">' + esc(s.theme) + '</p>' +
      '<p class="blurb">' + esc(s.blurb) + '</p>' +
      '<p class="meta"><b>Source</b> ' + esc(s.source) + '</p>' +
      '<p class="meta"><b>Math 800</b> ' + esc(s.reuse) + '</p>' +
      '<p class="meta"><b>Mechanic</b> ' + esc(s.mechanic) + '</p>' +
      go +
      '</article>';
  }

  grid.innerHTML = R.slots.map(cardHtml).join('');

  var nExisting = R.slots.filter(function (s) { return s.status === 'existing'; }).length;
  var nReady = R.slots.filter(function (s) { return s.status === 'ready'; }).length;
  var nBuilt = R.slots.filter(function (s) { return s.status === 'built'; }).length;
  var elP = document.getElementById('statPublic');
  var elB = document.getElementById('statBank');
  var elD = document.getElementById('statDup');
  if (elP) elP.textContent = String(R.slots.length);
  if (elB) elB.textContent = String(R.counts.linkedBank);
  var elBN = document.getElementById('statBankNote');
  if (elBN) elBN.textContent = 'Math 800 bank questions linked (of 800; the 200 Math Race questions stay in game #1) + ' + R.counts.generated + ' interactive-mechanic items';
  if (elD) elD.textContent = String(R.counts.duplicateLinkedIds);

  var filterBtns = document.querySelectorAll('.filter-btn');
  Array.prototype.forEach.call(filterBtns, function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      Array.prototype.forEach.call(filterBtns, function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      var cards = grid.querySelectorAll('.game-card');
      Array.prototype.forEach.call(cards, function (c) {
        c.hidden = !(f === 'all' || c.getAttribute('data-status') === f);
      });
    });
  });

  var body = document.getElementById('matrixBody');
  if (body) {
    body.innerHTML = R.slots.map(function (s) {
      return '<tr data-status="' + esc(s.status) + '">' +
        '<td>' + esc(s.no) + '</td>' +
        '<td><b>' + esc(s.game) + '</b></td>' +
        '<td><span class="pill ' + esc(s.status) + '">' + esc(s.chip) + '</span></td>' +
        '<td>' + esc(s.books) + '</td>' +
        '<td><code>' + esc(s.source) + '</code></td>' +
        '<td>' + esc(s.reuse) + '</td>' +
        '<td>' + esc(s.mechanic) + '</td>' +
        '</tr>';
    }).join('');
  }

  window.MW_LAUNCHER = {
    counts: { total: R.slots.length, existing: nExisting, ready: nReady, built: nBuilt,
              linkedBank: R.counts.linkedBank, generated: R.counts.generated, duplicateLinkedIds: R.counts.duplicateLinkedIds }
  };
})();
