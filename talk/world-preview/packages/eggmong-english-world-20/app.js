/* EGGMONG English World 20 — launcher app (renders the roster, safety gate and matrix) */
(function () {
  'use strict';
  var R = window.EW_ROSTER;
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
      go = '<a class="go-btn go-local" href="' + esc(s.href) + '" aria-label="Play ' + esc(s.game) + ' here">▶ Play here →</a>';
    }
    return '<article class="game-card" data-status="' + esc(s.status) + '" data-id="' + esc(s.id) + '" data-no="' + esc(s.no) + '">' +
      '<div class="card-top"><span class="num">' + esc(s.no) + '</span><span class="chip chip-' + esc(s.status) + '">' + esc(s.chip) + '</span></div>' +
      '<h3>' + esc(s.game) + '</h3>' +
      '<p class="theme">' + esc(s.theme) + '</p>' +
      '<p class="blurb">' + esc(s.blurb) + '</p>' +
      '<p class="meta"><b>Source</b> ' + esc(s.source) + '</p>' +
      '<p class="meta"><b>768</b> ' + esc(s.reuse) + '</p>' +
      go +
      '</article>';
  }

  grid.innerHTML = R.slots.map(cardHtml).join('');

  /* counts in the stat block */
  var nExisting = R.slots.filter(function (s) { return s.status === 'existing'; }).length;
  var nReady = R.slots.filter(function (s) { return s.status === 'ready'; }).length;
  var nBuilt = R.slots.filter(function (s) { return s.status === 'built'; }).length;
  var nPublic = R.slots.length;
  var elP = document.getElementById('statPublic');
  var elG = document.getElementById('statGate');
  if (elP) elP.textContent = String(nPublic);
  if (elG) elG.textContent = String(R.gate ? 1 : 0);

  /* filters */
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

  /* safety gate card — no play button, no game link */
  var gate = R.gate;
  var gateCard = document.getElementById('gateCard');
  if (gate && gateCard) {
    gateCard.innerHTML =
      '<span class="lock" aria-hidden="true">🔒</span>' +
      '<div>' +
        '<div class="card-top"><span class="num">' + esc(gate.no) + '</span><span class="chip chip-gate">' + esc(gate.chip) + '</span></div>' +
        '<h3>' + esc(gate.game) + '</h3>' +
        '<p class="gate-id">' + esc(gate.gateId) + '</p>' +
        '<p>' + esc(gate.blurb) + '</p>' +
        '<p class="meta"><b>Source (not copied):</b> ' + esc(gate.source) + '</p>' +
        '<p class="meta">Execution blocked · no play button · separate 21st card, not counted in the 20 playable games (roster slot 18 is Space Race).</p>' +
        '<a class="notice-link" href="' + esc(gate.notice) + '">Read the safety gate notice →</a>' +
      '</div>';
  }

  /* matrix table */
  var body = document.getElementById('matrixBody');
  if (body) {
    var rows = R.slots.map(function (s) {
      return '<tr data-status="' + esc(s.status) + '">' +
        '<td>' + esc(s.no) + '</td>' +
        '<td><b>' + esc(s.game) + '</b></td>' +
        '<td><span class="pill ' + esc(s.status) + '">' + esc(s.chip) + '</span></td>' +
        '<td>' + esc(s.theme) + '</td>' +
        '<td>' + esc(s.source) + '</td>' +
        '<td>' + esc(s.reuse) + '</td>' +
        '</tr>';
    });
    if (gate) {
      rows.push('<tr class="gate-row" data-status="gate">' +
        '<td>' + esc(gate.no) + '</td>' +
        '<td><b>' + esc(gate.game) + '</b></td>' +
        '<td><span class="pill gate">' + esc(gate.chip) + '</span></td>' +
        '<td>' + esc(gate.theme) + '</td>' +
        '<td>' + esc(gate.source) + '</td>' +
        '<td>Theme 09 · 64 missions (not copied · blocked)</td>' +
        '</tr>');
    }
    body.innerHTML = rows.join('');
  }

  /* expose for QA */
  window.EW_LAUNCHER = {
    counts: { publicReady: nPublic, playable: nPublic, cards: nPublic + (R.gate ? 1 : 0), existing: nExisting, ready: nReady, built: nBuilt, safetyGate: R.gate ? 1 : 0 }
  };
})();
