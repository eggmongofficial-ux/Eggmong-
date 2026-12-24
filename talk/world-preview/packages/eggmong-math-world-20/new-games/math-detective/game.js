/* 18 · Math Detective — mechanic: tap clue chips under the magnifying glass */
(function () {
  'use strict';
  var MW = window.MW, esc = MW.esc;
  var st = { revealed: false, stage: null, q: null, api: null };

  function clueNumbers(q) {
    var viz = q.viz || {};
    if (viz.numbers && viz.numbers.length) return viz.numbers;
    var m = String(q.prompt).match(/\d+/g);
    return m ? m.map(Number) : [];
  }

  function render() {
    var q = st.q, viz = q.viz || {};
    var nums = clueNumbers(q);
    var html = '<div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center;align-items:center;">' +
      '<svg viewBox="0 0 100 100" width="78" height="78" aria-hidden="true">' +
      '<circle cx="42" cy="42" r="28" fill="#EAF4FF" stroke="#64B5F6" stroke-width="7"/>' +
      '<line x1="63" y1="63" x2="90" y2="90" stroke="#64B5F6" stroke-width="9" stroke-linecap="round"/>' +
      '<text x="42" y="50" text-anchor="middle" font-size="22" aria-hidden="true">🔍</text></svg>' +
      '<div class="stage-controls" id="clueRow">';
    if (nums.length) {
      nums.forEach(function (n, i) {
        html += '<button class="clue-chip ctrl-btn" type="button" data-clue="' + i + '" aria-label="Clue number ' + n + '">' + esc(n) + '</button>';
        if (i < nums.length - 1 && viz.op) html += '<span class="clue-chip" aria-hidden="true">' + esc(viz.op.charAt(0)) + '</span>';
      });
    } else {
      html += '<span class="ctrl-readout">Read the story for clues</span>';
    }
    html += '</div></div>';
    if (st.revealed && nums.length) {
      html += '<div class="stage-controls"><span class="bond-card">' + esc(viz.op === '×' ? nums[0] + ' × ' + nums[1] : nums.join(viz.op === '+-' ? ' , ' : ' ' + (viz.op || '?') + ' ')) + ' = ?</span></div>';
    }
    html += '<div class="stage-controls"><button class="ctrl-btn" id="scanBtn" type="button">🔎 ' + (st.revealed ? 'Hide clues' : 'Line up the clues') + '</button></div>' +
      '<p class="stage-caption">Tap the clue chips to read them, then tap the case file with the answer!</p>';
    st.stage.innerHTML = html;

    Array.prototype.forEach.call(st.stage.querySelectorAll('[data-clue]'), function (btn) {
      btn.addEventListener('click', function () {
        if (st.api.isLocked()) return;
        btn.classList.toggle('is-used');
        st.api.sound('tap');
      });
    });
    var sb = st.stage.querySelector('#scanBtn');
    if (sb) sb.addEventListener('click', function () {
      if (st.api.isLocked()) return;
      st.revealed = !st.revealed; st.api.sound('tap'); render();
    });
  }

  var mech = {
    mountStage: function (stageEl, q, api) { st.stage = stageEl; st.q = q; st.api = api; st.revealed = false; render(); },
    choiceHtml: function (v) {
      return '<svg viewBox="0 0 70 62" width="58" height="52" aria-hidden="true">' +
        '<rect x="8" y="6" width="54" height="50" rx="10" fill="#FFF2C5" stroke="#64B5F6" stroke-width="3"/>' +
        '<rect x="15" y="14" width="40" height="6" rx="3" fill="#64B5F6" opacity="0.5"/>' +
        '<text x="35" y="46" text-anchor="middle" font-size="22" font-weight="700" fill="#34445C" font-family="Arial, sans-serif">' + esc(v) + '</text></svg>' +
        '<span class="opt-sub">case file</span>';
    },
    showCorrect: function () { st.revealed = true; render(); }
  };

  window.MW_GAME = { id: 'math-detective', no: 18, mech: mech };
  window.MWGame.boot(window.MW_GAME);
})();
