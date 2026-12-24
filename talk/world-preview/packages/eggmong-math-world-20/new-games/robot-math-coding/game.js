/* 11 · Robot Math Coding — mechanic: arrow-key grid navigation on a number chart (1..N×N) */
(function () {
  'use strict';
  var MW = window.MW, esc = MW.esc;
  var st = { size: 3, robot: { r: 0, c: 0 }, start: { r: 0, c: 0 }, target: { r: 0, c: 0 }, moves: [], path: [], stage: null, api: null, q: null, done: false };

  function cellNum(r, c) { return r * st.size + c + 1; }

  function render() {
    var stageEl = st.stage;
    var html = '<div class="grid-wrap" id="robotGrid" style="grid-template-columns: repeat(' + st.size + ', auto);" role="group" aria-label="Number grid">';
    for (var r = 0; r < st.size; r++) {
      for (var c = 0; c < st.size; c++) {
        var isRobot = st.robot.r === r && st.robot.c === c;
        var cls = 'grid-cell';
        if (r === st.start.r && c === st.start.c) cls += ' is-start';
        if (isRobot) cls += ' is-robot';
        if (st.path.some(function (p) { return p.r === r && p.c === c; })) cls += ' is-path';
        html += '<button class="' + cls + '" type="button" data-cell="' + r + '-' + c + '" data-num="' + cellNum(r, c) + '" aria-label="Number ' + cellNum(r, c) + (isRobot ? ', robot is here' : '') + '">' +
          (isRobot ? '🤖' : '') + '<span>' + cellNum(r, c) + '</span></button>';
      }
    }
    html += '</div>';
    html += '<div class="stage-controls">' +
      '<button class="ctrl-btn" type="button" data-move="U" aria-label="Move up">⬆</button>' +
      '<button class="ctrl-btn" type="button" data-move="L" aria-label="Move left">⬅</button>' +
      '<button class="ctrl-btn" type="button" data-move="reset" aria-label="Back to start">🔄</button>' +
      '<button class="ctrl-btn" type="button" data-move="R" aria-label="Move right">➡</button>' +
      '<button class="ctrl-btn" type="button" data-move="D" aria-label="Move down">⬇</button>' +
      '</div>';
    html += '<div class="stage-controls"><span class="ctrl-readout" id="robotReadout">Robot at ' + cellNum(st.robot.r, st.robot.c) + '</span>' +
      '<button class="ctrl-btn ctrl-btn--check" id="checkBtn" type="button">✅ Check</button></div>' +
      '<p class="stage-caption">Tap the arrows to move the robot. Stop on the right number and tap Check!</p>';
    stageEl.innerHTML = html;

    Array.prototype.forEach.call(stageEl.querySelectorAll('[data-move]'), function (btn) {
      btn.addEventListener('click', function () {
        if (st.api.isLocked()) return;
        var k = btn.getAttribute('data-move');
        if (k === 'reset') { st.robot = { r: st.start.r, c: st.start.c }; st.path = []; st.api.sound('tap'); render(); return; }
        var dr = k === 'D' ? 1 : k === 'U' ? -1 : 0;
        var dc = k === 'R' ? 1 : k === 'L' ? -1 : 0;
        var nr = st.robot.r + dr, nc = st.robot.c + dc;
        if (nr < 0 || nc < 0 || nr >= st.size || nc >= st.size) { st.api.sound('wrong'); return; }
        st.robot = { r: nr, c: nc };
        st.path.push({ r: nr, c: nc });
        st.api.sound('step');
        render();
      });
    });
    var cb = stageEl.querySelector('#checkBtn');
    if (cb) cb.addEventListener('click', function () { if (!st.api.isLocked()) st.api.answer(cellNum(st.robot.r, st.robot.c)); });
  }

  var mech = {
    selfAnswer: true,
    mountStage: function (stageEl, q, api) {
      var viz = q.viz || {};
      st.stage = stageEl; st.q = q; st.api = api;
      st.size = viz.size || 3;
      st.start = viz.start || { r: 0, c: 0 };
      st.target = viz.target || { r: 0, c: 0 };
      st.moves = viz.moves || [];
      st.robot = { r: st.start.r, c: st.start.c };
      st.path = [];
      stageEl._mwShowCorrect = function () {
        st.robot = { r: st.target.r, c: st.target.c };
        st.path = st.path.concat([{ r: st.target.r, c: st.target.c }]);
        render();
      };
      render();
    },
    showCorrect: function (stageEl) { if (stageEl._mwShowCorrect) stageEl._mwShowCorrect(); },
    onCorrect: function (stageEl) {
      var cb = stageEl.querySelector('#checkBtn');
      if (cb) { cb.disabled = true; cb.textContent = '🎉 Found it!'; }
      var cell = stageEl.querySelector('.grid-cell.is-robot');
      if (cell) cell.innerHTML = '🤖⭐<span>' + cell.getAttribute('data-num') + '</span>';
    }
  };

  window.MW_GAME = { id: 'robot-math-coding', no: 11, mech: mech };
  window.MWGame.boot(window.MW_GAME);
})();
