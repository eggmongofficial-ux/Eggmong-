/* 19 · Decimal Dash — mechanic: move the runner along a number line in exact steps (tenths / hundredths) */
(function () {
  'use strict';
  var MW = window.MW, esc = MW.esc;
  var st = { max: 1, step: 0.1, decimals: 1, pos: 0, target: 0.5, stage: null, api: null, q: null };

  function clean(v) { return Math.round(v / st.step) * st.step; }
  function fmt(v) {
    var r = clean(v);
    if (Math.abs(r - Math.round(r)) < 1e-9) return String(Math.round(r));
    return r.toFixed(st.decimals);
  }

  function lineSvg() {
    var W = 620, H = 120, x0 = 34, x1 = W - 34, y = 74;
    var ticks = Math.round(st.max / st.step);
    var xOf = function (v) { return x0 + (v / st.max) * (x1 - x0); };
    var out = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="120" role="img" aria-label="Number line from 0 to ' + st.max + '">' +
      '<line x1="' + x0 + '" y1="' + y + '" x2="' + x1 + '" y2="' + y + '" stroke="#34445C" stroke-width="4" stroke-linecap="round"/>';
    for (var i = 0; i <= ticks; i++) {
      var v = clean(i * st.step);
      var x = xOf(v);
      var major = st.decimals === 1 ? true : (i % 10 === 0);
      out += '<line x1="' + x.toFixed(1) + '" y1="' + y + '" x2="' + x.toFixed(1) + '" y2="' + (y + (major ? 16 : 8)) + '" stroke="#34445C" stroke-width="' + (major ? 3 : 1.2) + '" opacity="' + (major ? 1 : 0.5) + '"/>';
      if (major) {
        var label = st.decimals === 1 ? fmt(v) : (i % 10 === 0 ? fmt(v) : '');
        if (label !== '') out += '<text x="' + x.toFixed(1) + '" y="' + (y + 40) + '" text-anchor="middle" font-size="15" font-weight="700" fill="#34445C" font-family="Arial, sans-serif">' + label + '</text>';
      }
      if (st.decimals === 2 && i % 10 !== 0 && i % 5 === 0) {
        out += '<line x1="' + x.toFixed(1) + '" y1="' + y + '" x2="' + x.toFixed(1) + '" y2="' + (y + 12) + '" stroke="#64B5F6" stroke-width="1.5"/>';
      }
    }
    var rx = xOf(clean(st.pos));
    out += '<polygon points="' + rx.toFixed(1) + ',' + (y - 12) + ' ' + (rx - 12).toFixed(1) + ',' + (y - 34) + ' ' + (rx + 12).toFixed(1) + ',' + (y - 34) + '" fill="#FF91B5"/>' +
      '<circle cx="' + rx.toFixed(1) + '" cy="' + y + '" r="7" fill="#FF91B5"/>' +
      '<text x="' + rx.toFixed(1) + '" y="' + (y - 38) + '" text-anchor="middle" font-size="18" aria-hidden="true">🏃</text>' +
      '</svg>';
    return out;
  }

  function render() {
    var stageEl = st.stage;
    var stageLabel = st.decimals === 2 ? 'hundredths' : st.decimals === 1 ? 'tenths' : 'half steps';
    stageEl.innerHTML =
      '<div class="line-wrap">' + lineSvg() + '</div>' +
      '<div class="line-slider-row">' +
        '<button class="ctrl-btn" type="button" data-line="minus" aria-label="Move back one step">◀ −' + esc(fmt(st.step)) + '</button>' +
        '<span class="line-readout" id="lineReadout">' + esc(fmt(st.pos)) + '</span>' +
        '<button class="ctrl-btn" type="button" data-line="plus" aria-label="Move forward one step">+' + esc(fmt(st.step)) + ' ▶</button>' +
      '</div>' +
      '<div class="stage-controls">' +
        '<button class="ctrl-btn" type="button" id="resetBtn">🔄 Back to 0</button>' +
        '<button class="ctrl-btn ctrl-btn--check" id="checkBtn" type="button">✅ Check</button>' +
      '</div>' +
      '<p class="stage-caption">Each step is ' + esc(fmt(st.step)) + ' (' + stageLabel + '). Move the runner to the number, then tap Check!</p>';

    Array.prototype.forEach.call(stageEl.querySelectorAll('[data-line]'), function (btn) {
      btn.addEventListener('click', function () {
        if (st.api.isLocked()) return;
        var dir = btn.getAttribute('data-line') === 'plus' ? 1 : -1;
        var next = clean(st.pos + dir * st.step);
        if (next < 0 || next > st.max + 1e-9) { st.api.sound('wrong'); return; }
        st.pos = next; st.api.sound('step'); render();
      });
    });
    var reset = stageEl.querySelector('#resetBtn');
    if (reset) reset.addEventListener('click', function () {
      if (st.api.isLocked()) return;
      st.pos = 0; st.api.sound('tap'); render();
    });
    var cb = stageEl.querySelector('#checkBtn');
    if (cb) cb.addEventListener('click', function () { if (!st.api.isLocked()) st.api.answer(fmt(st.pos)); });
  }

  var mech = {
    selfAnswer: true,
    mountStage: function (stageEl, q, api) {
      var viz = q.viz || {};
      st.stage = stageEl; st.api = api; st.q = q;
      st.max = viz.max || 1; st.step = viz.step || 0.1; st.decimals = viz.decimals != null ? viz.decimals : 1;
      st.target = viz.target != null ? viz.target : 0.5;
      st.pos = 0;
      stageEl._mwShowCorrect = function () { st.pos = st.target; render(); };
      render();
    },
    showCorrect: function (stageEl) { if (stageEl._mwShowCorrect) stageEl._mwShowCorrect(); },
    onCorrect: function (stageEl) {
      var cb = stageEl.querySelector('#checkBtn');
      if (cb) { cb.disabled = true; cb.textContent = '🎉 Exact spot!'; }
    }
  };

  window.MW_GAME = { id: 'decimal-dash', no: 19, mech: mech };
  window.MWGame.boot(window.MW_GAME);
})();
