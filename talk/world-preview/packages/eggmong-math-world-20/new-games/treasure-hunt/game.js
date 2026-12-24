/* 09 · Treasure Hunt — mechanic: walk the stepping-stone map to the treasure chest */
(function () {
  'use strict';
  var MW = window.MW, esc = MW.esc;
  var st = { step: 0, stage: null, q: null, api: null };

  function mapSvg(step) {
    var out = '<svg viewBox="0 0 340 120" width="320" height="112" aria-label="Treasure map path">' +
      '<rect x="0" y="0" width="340" height="120" rx="20" fill="#FFF2C5"/>';
    for (var i = 0; i < 5; i++) {
      var x = 30 + i * 60, y = 70 - (i % 2) * 28;
      out += '<ellipse cx="' + x + '" cy="' + (y + 18) + '" rx="24" ry="14" fill="' + (i <= step ? '#75DCC1' : '#FFFFFF') + '" stroke="#E6E3D5" stroke-width="2"/>';
    }
    var rx = 30 + step * 60, ry = 70 - (step % 2) * 28;
    out += '<text x="' + rx + '" y="' + (ry + 6) + '" text-anchor="middle" font-size="24" aria-hidden="true">🧑‍🚀</text>';
    out += '<text x="312" y="44" text-anchor="middle" font-size="28" aria-hidden="true">' + (step >= 4 ? '🏆' : '🧰') + '</text></svg>';
    return out;
  }

  function render() {
    var q = st.q, viz = q.viz || {};
    var expr = viz.expr || q.prompt;
    var stageEl = st.stage;
    var html = mapSvg(st.step) + '<div class="stage-controls"><span class="bond-card">' + esc(expr) + '</span></div>';
    if (viz.numbers && viz.numbers.length) {
      html += '<div class="stage-controls">' + viz.numbers.map(function (n) { return '<span class="clue-chip">' + esc(n) + '</span>'; }).join('') + '</div>';
    }
    html += '<div class="stage-controls"><button class="ctrl-btn" id="stepBtn" type="button">👣 Next step</button>' +
      '<span class="ctrl-readout" id="stepReadout">Stone ' + (st.step + 1) + ' of 5</span></div>' +
      '<p class="stage-caption">Walk the path to the chest, then tap the chest with the missing number!</p>';
    stageEl.innerHTML = html;
    var btn = stageEl.querySelector('#stepBtn');
    if (btn) btn.addEventListener('click', function () {
      if (st.api.isLocked()) return;
      st.step = (st.step + 1) % 5;
      st.api.sound('step');
      render();
    });
  }

  var mech = {
    mountStage: function (stageEl, q, api) { st.stage = stageEl; st.q = q; st.api = api; st.step = 0; render(); },
    choiceHtml: function (v) {
      return '<svg viewBox="0 0 88 78" width="70" height="62" aria-hidden="true">' +
        '<rect x="8" y="26" width="72" height="46" rx="10" fill="#FFB477"/>' +
        '<path d="M8 34 C 8 8, 80 8, 80 34 Z" fill="#FFD54F"/>' +
        '<rect x="6" y="32" width="76" height="7" rx="3" fill="#E9A400" opacity="0.55"/>' +
        '<rect x="20" y="42" width="48" height="26" rx="9" fill="#FFFFFF"/>' +
        '<text x="44" y="62" text-anchor="middle" font-size="21" font-weight="700" fill="#34445C" font-family="Arial, sans-serif">' + esc(v) + '</text></svg>' +
        '<span class="opt-sub">treasure</span>';
    },
    onChoiceTap: function () { st.step = 4; render(); },
    showCorrect: function () { st.step = 4; render(); }
  };

  window.MW_GAME = { id: 'treasure-hunt', no: 9, mech: mech };
  window.MWGame.boot(window.MW_GAME);
})();
