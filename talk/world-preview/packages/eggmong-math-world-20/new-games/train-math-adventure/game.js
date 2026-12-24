/* 14 · Train Math Adventure — mechanic: number-sequence train with a missing car + "find the jump" helper */
(function () {
  'use strict';
  var MW = window.MW, esc = MW.esc;
  var st = { showJumps: false, stage: null, q: null, api: null };

  function trainSvg() {
    var viz = st.q.viz || {};
    var seq = viz.seq || [];
    var step = viz.step != null ? viz.step : null;
    var cars = seq.length + 1;
    var w = 340;
    var out = '<svg viewBox="0 0 ' + w + ' 130" width="330" height="126" aria-label="Number train">';
    // locomotive
    out += '<rect x="4" y="46" width="58" height="46" rx="12" fill="#34445C"/>' +
      '<rect x="16" y="28" width="26" height="24" rx="6" fill="#64B5F6"/>' +
      '<circle cx="20" cy="96" r="10" fill="#34445C"/><circle cx="50" cy="96" r="10" fill="#34445C"/>' +
      '<text x="33" y="76" text-anchor="middle" font-size="16" fill="#FFD54F" font-family="Arial, sans-serif">🚂</text>';
    for (var i = 0; i < cars; i++) {
      var x = 68 + i * 58;
      var isMissing = i === seq.length;
      out += '<line x1="' + (x - 6) + '" y1="70" x2="' + x + '" y2="70" stroke="#34445C" stroke-width="4"/>';
      out += '<rect x="' + x + '" y="48" width="50" height="42" rx="10" fill="' + (isMissing ? '#FFF2C5' : '#FFFFFF') + '" stroke="#FFB477" stroke-width="3"/>';
      out += '<text x="' + (x + 25) + '" y="76" text-anchor="middle" font-size="20" font-weight="700" fill="#34445C" font-family="Arial, sans-serif">' + (isMissing ? '?' : esc(seq[i])) + '</text>';
      out += '<circle cx="' + (x + 14) + '" cy="96" r="7" fill="#34445C"/><circle cx="' + (x + 36) + '" cy="96" r="7" fill="#34445C"/>';
      if (!isMissing && step != null && st.showJumps && i < seq.length - 1) {
        out += '<text x="' + (x + 54) + '" y="40" text-anchor="middle" font-size="14" font-weight="700" fill="#1E8E5A" font-family="Arial, sans-serif">+' + step + '</text>';
      }
      if (isMissing && step != null && st.showJumps) {
        out += '<text x="' + (x - 2) + '" y="40" text-anchor="middle" font-size="14" font-weight="700" fill="#1E8E5A" font-family="Arial, sans-serif">+' + step + '</text>';
      }
    }
    out += '</svg>';
    return out;
  }

  function render() {
    var q = st.q, viz = q.viz || {};
    var html = '';
    if (viz.kind === 'seq') {
      html += '<div style="overflow-x:auto;max-width:100%;">' + trainSvg() + '</div>';
      html += '<div class="stage-controls"><button class="ctrl-btn" id="jumpBtn" type="button">🔎 ' + (st.showJumps ? 'Hide the jump' : 'Find the jump') + '</button></div>';
    } else if (viz.numbers && viz.numbers.length) {
      html += '<div class="stage-controls">' + viz.numbers.map(function (n) { return '<span class="clue-chip">' + esc(n) + '</span>'; }).join('') + '</div>' +
        '<div class="stage-controls"><button class="ctrl-btn" type="button" id="jumpBtn">🚉 Train clue</button></div>';
    } else {
      html += '<div class="stage-controls"><span class="ctrl-readout">🚂 Train clue</span></div>';
    }
    html += '<p class="stage-caption">Look at the number cars, then couple the right car onto the train!</p>';
    st.stage.innerHTML = html;
    var jb = st.stage.querySelector('#jumpBtn');
    if (jb) jb.addEventListener('click', function () {
      if (st.api.isLocked()) return;
      st.showJumps = !st.showJumps; st.api.sound('tap'); render();
    });
  }

  var mech = {
    mountStage: function (stageEl, q, api) { st.stage = stageEl; st.q = q; st.api = api; st.showJumps = false; render(); },
    choiceHtml: function (v) {
      return '<svg viewBox="0 0 70 52" width="66" height="48" aria-hidden="true">' +
        '<rect x="4" y="4" width="62" height="34" rx="10" fill="#FFF2C5" stroke="#FFB477" stroke-width="3"/>' +
        '<text x="35" y="29" text-anchor="middle" font-size="21" font-weight="700" fill="#34445C" font-family="Arial, sans-serif">' + esc(v) + '</text>' +
        '<circle cx="20" cy="44" r="6" fill="#34445C"/><circle cx="50" cy="44" r="6" fill="#34445C"/></svg>' +
        '<span class="opt-sub">car</span>';
    },
    showCorrect: function () { st.showJumps = true; render(); }
  };

  window.MW_GAME = { id: 'train-math-adventure', no: 14, mech: mech };
  window.MWGame.boot(window.MW_GAME);
})();
