/* 05 · Pizza Fraction — mechanic: tap pizza slices to color a fraction (interactive_mechanic, Book 6 equal parts) */
(function () {
  'use strict';
  var MW = window.MW, MWD = window.MWD, esc = MW.esc;
  var st = { on: [], parts: 2, shaded: 1, stage: null, q: null, api: null };

  function pizzaSvg() {
    var parts = st.parts, cx = 120, cy = 120, r = 100;
    var out = '<svg viewBox="0 0 240 240" width="230" height="230" role="group" aria-label="Pizza with ' + parts + ' equal slices">' +
      '<circle cx="120" cy="120" r="106" fill="#FFB477"/>' +
      '<circle cx="120" cy="120" r="100" fill="#FFF7E0"/>';
    for (var i = 0; i < parts; i++) {
      var a0 = i * 360 / parts, a1 = (i + 1) * 360 / parts;
      var on = st.on[i] ? ' is-on' : '';
      var mid = MWD.sliceMid(cx, cy, r, a0, a1);
      out += '<g class="pizza-slice' + on + '" data-index="' + i + '" role="button" tabindex="0" aria-pressed="' + (st.on[i] ? 'true' : 'false') + '" aria-label="Slice ' + (i + 1) + '">' +
        '<path class="slice-fill" d="' + MWD.slicePath(cx, cy, r, a0, a1) + '" stroke="#FFFFFF" stroke-width="4"/>' +
        '<circle class="slice-top" cx="' + mid[0].toFixed(1) + '" cy="' + mid[1].toFixed(1) + '" r="' + Math.max(5, Math.min(11, 60 / parts)) + '"/>' +
        '</g>';
    }
    out += '</svg>';
    return out;
  }

  function render() {
    var stageEl = st.stage;
    var colored = st.on.filter(Boolean).length;
    stageEl.innerHTML =
      '<div class="pizza-wrap">' + pizzaSvg() +
      '<div style="display:flex;flex-direction:column;gap:8px;align-items:center;">' +
        '<span class="ctrl-readout" id="pizzaReadout">Colored: ' + colored + ' of ' + st.parts + '</span>' +
        '<span class="ctrl-readout" id="pizzaFraction">' + (colored > 0 ? colored + '/' + st.parts : '0/' + st.parts) + '</span>' +
        '<button class="ctrl-btn ctrl-btn--check" id="checkBtn" type="button">✅ Check</button>' +
      '</div></div>' +
      '<p class="stage-caption">Tap the slices to color them. Then tap Check!</p>';

    Array.prototype.forEach.call(stageEl.querySelectorAll('.pizza-slice'), function (g) {
      function toggle() {
        if (st.api.isLocked()) return;
        var i = Number(g.getAttribute('data-index'));
        st.on[i] = !st.on[i];
        st.api.sound('tap');
        render();
      }
      g.addEventListener('click', toggle);
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    });
    var cb = stageEl.querySelector('#checkBtn');
    if (cb) cb.addEventListener('click', function () {
      if (st.api.isLocked()) return;
      var coloredNow = st.on.filter(Boolean).length;
      st.api.answer(coloredNow + '/' + st.parts);
    });
  }

  var mech = {
    selfAnswer: true,
    mountStage: function (stageEl, q, api) {
      var viz = q.viz || {};
      st.stage = stageEl; st.q = q; st.api = api;
      st.parts = viz.parts || 4;
      st.shaded = viz.shaded || 1;
      st.on = [];
      for (var i = 0; i < st.parts; i++) st.on.push(false);
      stageEl._mwShowCorrect = function () {
        for (var i = 0; i < st.parts; i++) st.on[i] = i < st.shaded;
        render();
      };
      render();
    },
    showCorrect: function (stageEl) { if (stageEl._mwShowCorrect) stageEl._mwShowCorrect(); },
    onCorrect: function (stageEl) {
      var cb = stageEl.querySelector('#checkBtn');
      if (cb) { cb.disabled = true; cb.textContent = '🎉 Great!'; }
    }
  };

  window.MW_GAME = { id: 'pizza-fraction', no: 5, mech: mech };
  window.MWGame.boot(window.MW_GAME);
})();
