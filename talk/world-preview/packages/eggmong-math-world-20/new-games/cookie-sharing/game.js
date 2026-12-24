/* 16 · Cookie Sharing — mechanic: share cookies one round at a time onto equal plates,
   then Check how many are on each plate (interactive_mechanic, Book 6 division). */
(function () {
  'use strict';
  var MW = window.MW, esc = MW.esc;
  var st = { total: 10, plates: 2, each: 5, counts: [], pool: 10, stage: null, api: null, q: null };

  function render() {
    var stageEl = st.stage;
    var html = '<div class="share-wrap" id="plateRow">';
    for (var p = 0; p < st.plates; p++) {
      var c = st.counts[p] || 0;
      html += '<div class="plate" data-plate="' + p + '">' +
        '<div class="plate-cookies" aria-label="Plate ' + (p + 1) + ' has ' + c + ' cookies">' + '🍪'.repeat(c) + '</div>' +
        '<span class="plate-count">Plate ' + (p + 1) + ': ' + c + '</span></div>';
    }
    html += '</div>';
    html += '<div class="cookie-pool" id="cookiePool" aria-label="Cookies left to share">' + (st.pool > 0 ? '🍪'.repeat(st.pool) : '—') + '</div>';
    html += '<div class="stage-controls">' +
      '<span class="ctrl-readout" id="poolReadout">Left to share: ' + st.pool + '</span>' +
      '<span class="ctrl-readout" id="eachReadout">On each plate: ' + (st.counts.length ? Math.min.apply(null, st.counts) : 0) + '</span></div>';
    html += '<div class="stage-controls">' +
      '<button class="ctrl-btn" id="shareBtn" type="button" ' + (st.pool < st.plates ? 'disabled' : '') + '>🍪 Give 1 to each plate</button>' +
      '<button class="ctrl-btn" id="resetBtn" type="button">🔄 Reset</button>' +
      '<button class="ctrl-btn ctrl-btn--check" id="checkBtn" type="button">✅ Check</button></div>' +
      '<p class="stage-caption">Tap “Give 1 to each plate” until every cookie is shared. Then tap Check!</p>';
    stageEl.innerHTML = html;

    var share = stageEl.querySelector('#shareBtn');
    if (share) share.addEventListener('click', function () {
      if (st.api.isLocked() || st.pool < st.plates) return;
      for (var i = 0; i < st.plates; i++) { st.counts[i] += 1; st.pool -= 1; }
      st.api.sound('tap'); render();
    });
    var reset = stageEl.querySelector('#resetBtn');
    if (reset) reset.addEventListener('click', function () {
      if (st.api.isLocked()) return;
      st.counts = []; st.pool = st.total; for (var i = 0; i < st.plates; i++) st.counts.push(0);
      st.api.sound('tap'); render();
    });
    var cb = stageEl.querySelector('#checkBtn');
    if (cb) cb.addEventListener('click', function () {
      if (st.api.isLocked()) return;
      var allSame = st.counts.every(function (x) { return x === st.counts[0]; });
      st.api.answer(st.pool === 0 && allSame ? st.counts[0] : 'uneven');
    });
  }

  var mech = {
    selfAnswer: true,
    mountStage: function (stageEl, q, api) {
      var viz = q.viz || {};
      st.stage = stageEl; st.api = api; st.q = q;
      st.total = viz.total || 6; st.plates = viz.plates || 2; st.each = viz.each || 3;
      st.counts = []; for (var i = 0; i < st.plates; i++) st.counts.push(0);
      st.pool = st.total;
      stageEl._mwShowCorrect = function () {
        st.counts = []; for (var i = 0; i < st.plates; i++) st.counts.push(st.each);
        st.pool = 0; render();
      };
      render();
    },
    showCorrect: function (stageEl) { if (stageEl._mwShowCorrect) stageEl._mwShowCorrect(); },
    onCorrect: function (stageEl) {
      var cb = stageEl.querySelector('#checkBtn');
      if (cb) { cb.disabled = true; cb.textContent = '🎉 Fair share!'; }
    }
  };

  window.MW_GAME = { id: 'cookie-sharing', no: 16, mech: mech };
  window.MWGame.boot(window.MW_GAME);
})();
