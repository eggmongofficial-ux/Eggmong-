/* 20 · Math Champion — mechanic: stadium podium ladder + champion medal cards (mixed challenge) */
(function () {
  'use strict';
  var MW = window.MW, esc = MW.esc;
  var st = { shine: false, step: 0, total: 5, q: null, stage: null, api: null };

  function podiumSvg(step) {
    var out = '<svg viewBox="0 0 340 130" width="320" height="122" aria-label="Podium progress">' +
      '<rect x="0" y="0" width="340" height="130" rx="20" fill="#FFF2C5"/>' +
      '<rect x="18" y="92" width="96" height="26" rx="8" fill="#FFB477"/>' +
      '<rect x="122" y="78" width="96" height="40" rx="8" fill="#64B5F6"/>' +
      '<rect x="226" y="64" width="96" height="54" rx="8" fill="#B6A0F5"/>';
    for (var i = 0; i < 5; i++) {
      var x = 30 + i * 46;
      out += '<circle cx="' + x + '" cy="34" r="15" fill="' + (i < step ? '#FFD54F' : '#FFFFFF') + '" stroke="#E9B949" stroke-width="2"/>' +
        '<text x="' + x + '" y="40" text-anchor="middle" font-size="15" font-family="Arial, sans-serif">' + (i < step ? '🏅' : '·') + '</text>';
    }
    out += '<text x="292" y="48" text-anchor="middle" font-size="40" aria-hidden="true">🏆</text></svg>';
    return out;
  }

  function render() {
    var q = st.q, viz = q.viz || {};
    var expr = viz.expr || '';
    var html = podiumSvg(st.step);
    html += '<div class="stage-controls">' +
      (expr ? '<span class="bond-card">' + esc(expr) + ' = ?</span>' : '<span class="ctrl-readout">Mixed challenge</span>') +
      '<button class="ctrl-btn" type="button" id="shineBtn">🏆 ' + (st.shine ? 'Go champion!' : 'Tap the trophy') + '</button></div>';
    if (viz.numbers && viz.numbers.length) {
      html += '<div class="stage-controls">' + viz.numbers.map(function (n) { return '<span class="clue-chip">' + esc(n) + '</span>'; }).join('') + '</div>';
    }
    html += '<p class="stage-caption">Question ' + (st.step + 1) + ' of 5 · tap the medal card with the answer!</p>';
    st.stage.innerHTML = html;
    var sb = st.stage.querySelector('#shineBtn');
    if (sb) sb.addEventListener('click', function () {
      if (st.api.isLocked()) return;
      st.shine = !st.shine; st.api.sound('tap'); render();
    });
  }

  var COLORS = ['#FFD54F', '#64B5F6', '#FF91B5', '#75DCC1', '#B6A0F5'];
  var mech = {
    mountStage: function (stageEl, q, api) {
      st.stage = stageEl; st.q = q; st.api = api; st.shine = false;
      st.step = (window.MW_GAME_INSTANCE && window.MW_GAME_INSTANCE.state.idx) || 0;
      render();
    },
    choiceHtml: function (v) {
      var c = COLORS[Math.abs(Number(v)) % COLORS.length];
      return '<svg viewBox="0 0 70 74" width="58" height="60" aria-hidden="true">' +
        '<path d="M22 8 L48 8 L56 22 L35 66 L14 22 Z" fill="' + c + '"/>' +
        '<circle cx="35" cy="26" r="14" fill="#FFFFFF"/>' +
        '<text x="35" y="32" text-anchor="middle" font-size="17" font-weight="700" fill="#34445C" font-family="Arial, sans-serif">' + esc(v) + '</text></svg>' +
        '<span class="opt-sub">medal</span>';
    },
    showCorrect: function () {}
  };

  window.MW_GAME = { id: 'math-champion', no: 20, mech: mech };
  window.MWGame.boot(window.MW_GAME);
})();
