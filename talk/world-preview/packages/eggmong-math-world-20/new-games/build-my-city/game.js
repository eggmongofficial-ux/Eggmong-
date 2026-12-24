/* 17 · Build My City — mechanic: stack hundreds / tens rods / ones cubes to build a number */
(function () {
  'use strict';
  var MW = window.MW, esc = MW.esc;
  var st = { h: 0, t: 0, o: 0, target: 1, stage: null, api: null, q: null, showHundreds: false };

  function built() { return st.h * 100 + st.t * 10 + st.o; }

  function towerHtml() {
    var out = '';
    for (var i = 0; i < Math.min(st.h, 3); i++) out += '<span class="blk blk-h" aria-hidden="true">100</span>';
    for (var j = 0; j < Math.min(st.t, 12); j++) out += '<span class="blk blk-t" aria-hidden="true"></span>';
    for (var k = 0; k < Math.min(st.o, 12); k++) out += '<span class="blk blk-o" aria-hidden="true"></span>';
    if (st.h > 3) out += '<span class="clue-chip">+' + (st.h - 3) + ' hundreds</span>';
    if (st.t > 12) out += '<span class="clue-chip">+' + (st.t - 12) + ' tens</span>';
    if (st.o > 12) out += '<span class="clue-chip">+' + (st.o - 12) + ' ones</span>';
    return out || '<span class="stage-caption">Empty lot — add some blocks!</span>';
  }

  function render() {
    var stageEl = st.stage;
    var html = '<div class="build-wrap">' +
      '<div class="build-tower" id="buildTower">' + towerHtml() + '</div>' +
      '<div style="display:flex;flex-direction:column;gap:8px;align-items:center;">' +
        '<span class="ctrl-readout" id="buildReadout">Built: ' + built() + '</span>' +
        '<span class="stage-caption" id="buildParts">' + (st.showHundreds ? st.h + ' hundred + ' : '') + st.t + ' tens + ' + st.o + ' ones</span>' +
      '</div></div>' +
      '<div class="stage-controls">' +
        (st.showHundreds ? '<button class="ctrl-btn" type="button" data-build="hundred">+100</button>' : '') +
        '<button class="ctrl-btn" type="button" data-build="ten">+10</button>' +
        '<button class="ctrl-btn" type="button" data-build="one">+1</button>' +
        '<button class="ctrl-btn" type="button" id="resetBtn">🔄 Reset</button>' +
        (st.q.selfAnswer ? '<button class="ctrl-btn ctrl-btn--check" id="checkBtn" type="button">✅ Check</button>' : '') +
      '</div>' +
      '<p class="stage-caption">Tap +10 and +1 to build the number with blocks' + (st.q.selfAnswer ? ', then tap Check!' : ', then tap the number card!') + '</p>';
    stageEl.innerHTML = html;

    Array.prototype.forEach.call(stageEl.querySelectorAll('[data-build]'), function (btn) {
      btn.addEventListener('click', function () {
        if (st.api.isLocked()) return;
        var k = btn.getAttribute('data-build');
        if (k === 'hundred') st.h += 1;
        if (k === 'ten') st.t += 1;
        if (k === 'one') st.o += 1;
        st.api.sound('tap'); render();
      });
    });
    var reset = stageEl.querySelector('#resetBtn');
    if (reset) reset.addEventListener('click', function () {
      if (st.api.isLocked()) return;
      st.h = 0; st.t = 0; st.o = 0; st.api.sound('tap'); render();
    });
    var cb = stageEl.querySelector('#checkBtn');
    if (cb) cb.addEventListener('click', function () { if (!st.api.isLocked()) st.api.answer(built()); });
  }

  function setFromNumber(n) {
    st.h = Math.floor(n / 100); st.t = Math.floor((n % 100) / 10); st.o = n % 10;
  }

  var mech = {
    mountStage: function (stageEl, q, api) {
      var viz = q.viz || {};
      st.stage = stageEl; st.api = api; st.q = q;
      st.h = 0; st.t = 0; st.o = 0;
      var tgt = viz.target != null ? viz.target : (typeof q.answer === 'number' ? q.answer : Number(q.answer) || 1);
      st.target = tgt;
      st.showHundreds = tgt >= 100;
      stageEl._mwShowCorrect = function () { setFromNumber(st.target); render(); };
      render();
    },
    choiceHtml: function (v) {
      return '<svg viewBox="0 0 70 62" width="58" height="52" aria-hidden="true">' +
        '<rect x="6" y="18" width="58" height="38" rx="10" fill="#75DCC1"/>' +
        '<rect x="6" y="8" width="58" height="16" rx="8" fill="#64B5F6"/>' +
        '<text x="35" y="46" text-anchor="middle" font-size="21" font-weight="700" fill="#FFFFFF" font-family="Arial, sans-serif">' + esc(v) + '</text></svg>' +
        '<span class="opt-sub">number</span>';
    },
    showCorrect: function (stageEl) { if (stageEl._mwShowCorrect) stageEl._mwShowCorrect(); },
    onCorrect: function (stageEl) {
      var cb = stageEl.querySelector('#checkBtn');
      if (cb) { cb.disabled = true; cb.textContent = '🎉 Built!'; }
    }
  };

  window.MW_GAME = { id: 'build-my-city', no: 17, mech: mech };
  window.MWGame.boot(window.MW_GAME);
})();
