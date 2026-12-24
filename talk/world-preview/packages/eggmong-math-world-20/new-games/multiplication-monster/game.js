/* 15 · Multiplication Monster — mechanic: monster treat array (tap rows to count groups) */
(function () {
  'use strict';
  var MW = window.MW, esc = MW.esc;
  var st = {};

  function monsterSvg() {
    return '<svg viewBox="0 0 120 110" width="100" height="92" aria-hidden="true">' +
      '<ellipse cx="60" cy="58" rx="44" ry="40" fill="#B6A0F5"/>' +
      '<circle cx="44" cy="48" r="11" fill="#FFFFFF"/><circle cx="76" cy="48" r="11" fill="#FFFFFF"/>' +
      '<circle cx="46" cy="50" r="5" fill="#34445C"/><circle cx="74" cy="50" r="5" fill="#34445C"/>' +
      '<path d="M40 74 C 52 88, 68 88, 80 74 Z" fill="#34445C"/>' +
      '<path d="M30 30 L24 16 L40 24 Z M90 30 L96 16 L80 24 Z" fill="#B6A0F5"/>' +
      '</svg>';
  }

  function render(stageEl, q, api) {
    var viz = q.viz || {};
    var html = '<div style="display:flex;flex-wrap:wrap;gap:14px;justify-content:center;align-items:center;">' + monsterSvg() + '<div style="display:flex;flex-direction:column;gap:10px;align-items:center;">';
    if (viz.kind === 'array' && viz.a && viz.b) {
      var rows = Math.max(viz.a, viz.b), cols = Math.min(viz.a, viz.b);
      if (rows * cols <= 60) {
        html += '<div id="arrayBox" style="display:flex;flex-direction:column;gap:6px;" role="group" aria-label="Treat array">';
        for (var r = 0; r < rows; r++) {
          html += '<button class="ctrl-btn array-row" type="button" data-row="' + r + '" data-cols="' + cols + '" aria-label="Row ' + (r + 1) + ' with ' + cols + ' treats" style="justify-content:flex-start;gap:4px;">' + '🍪'.repeat(cols) + '</button>';
        }
        html += '</div><span class="ctrl-readout" id="monsterReadout">Rows counted: 0</span>';
      } else {
        html += '<div class="stage-controls"><span class="clue-chip">' + viz.a + ' groups</span><span class="clue-chip">× ' + viz.b + ' each</span></div>';
      }
    } else if (viz.kind === 'groups' && viz.groups && viz.each) {
      html += '<div class="stage-controls" id="groupBox">';
      for (var g = 0; g < viz.groups; g++) {
        html += '<button class="ctrl-btn group-box" type="button" data-group="' + g + '" data-each="' + viz.each + '" aria-label="Group ' + (g + 1) + ' with ' + viz.each + ' treats">' + '🍪'.repeat(Math.min(viz.each, 12)) + '</button>';
      }
      html += '</div><span class="ctrl-readout" id="monsterReadout">Groups counted: 0</span>';
    } else {
      html += '<span class="ctrl-readout">👾 Monster is hungry!</span>';
    }
    html += '</div></div><p class="stage-caption">Tap each row or group to count the treats, then feed the monster the right number!</p>';
    stageEl.innerHTML = html;

    Array.prototype.forEach.call(stageEl.querySelectorAll('.array-row'), function (btn) {
      btn.addEventListener('click', function () {
        if (api.isLocked()) return;
        btn.classList.toggle('is-used');
        btn.classList.toggle('is-counted');
        api.sound('tap');
        var k = stageEl.querySelectorAll('.array-row.is-counted').length;
        var r = stageEl.querySelector('#monsterReadout');
        if (r) r.textContent = 'Rows counted: ' + k + (k ? ' (' + k + ' × ' + btn.getAttribute('data-cols') + ')' : '');
      });
    });
    Array.prototype.forEach.call(stageEl.querySelectorAll('.group-box'), function (btn) {
      btn.addEventListener('click', function () {
        if (api.isLocked()) return;
        btn.classList.toggle('is-used');
        btn.classList.toggle('is-counted');
        api.sound('tap');
        var k = stageEl.querySelectorAll('.group-box.is-counted').length;
        var r = stageEl.querySelector('#monsterReadout');
        if (r) r.textContent = 'Groups counted: ' + k + (k ? ' (' + k + ' × ' + btn.getAttribute('data-each') + ')' : '');
      });
    });
  }

  var mech = {
    mountStage: function (stageEl, q, api) { st.stage = stageEl; render(stageEl, q, api); },
    choiceHtml: function (v) {
      return '<svg viewBox="0 0 70 70" width="58" height="58" aria-hidden="true">' +
        '<circle cx="35" cy="35" r="31" fill="#FFB477"/>' +
        '<circle cx="19" cy="17" r="3.5" fill="#8A4B00"/><circle cx="51" cy="17" r="3.5" fill="#8A4B00"/>' +
        '<circle cx="19" cy="53" r="3.5" fill="#8A4B00"/><circle cx="51" cy="53" r="3.5" fill="#8A4B00"/>' +
        '<ellipse cx="35" cy="35" rx="22" ry="16" fill="#FFFFFF" opacity="0.85"/>' +
        '<text x="35" y="43" text-anchor="middle" font-size="22" font-weight="700" fill="#34445C" font-family="Arial, sans-serif">' + esc(v) + '</text></svg>' +
        '<span class="opt-sub">treats</span>';
    },
    showCorrect: function () {}
  };

  window.MW_GAME = { id: 'multiplication-monster', no: 15, mech: mech };
  window.MWGame.boot(window.MW_GAME);
})();
