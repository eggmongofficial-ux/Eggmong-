/* 10 · Magic Clock — mechanic: analog clock. Read mode (preset clock + hand glow) and
   Set mode (turn the hour/minute hands with buttons, then Check). Book 7 Telling Time. */
(function () {
  'use strict';
  var MW = window.MW, MWD = window.MWD, esc = MW.esc;
  var st = { mode: 'read', h: 12, m: 0, targetH: 12, targetM: 0, stage: null, q: null, api: null };

  function fmtTime(h, m) {
    var hh = h % 12; if (hh === 0) hh = 12;
    return hh + ':' + (m < 10 ? '0' + m : String(m));
  }

  function render() {
    var stageEl = st.stage, q = st.q, viz = q.viz || {};
    var html = '';
    if (st.mode === 'set') {
      html += '<div class="clock-wrap">' + MWD.clock(st.h, st.m, 210) +
        '<div style="display:flex;flex-direction:column;gap:8px;align-items:center;">' +
          '<span class="clock-digital" id="clockDigital">' + fmtTime(st.h, st.m) + '</span>' +
          '<div class="stage-controls">' +
            '<button class="ctrl-btn" type="button" data-clock="hour-minus" aria-label="One hour back">◀ 1h</button>' +
            '<button class="ctrl-btn" type="button" data-clock="hour-plus" aria-label="One hour forward">1h ▶</button>' +
          '</div>' +
          '<div class="stage-controls">' +
            '<button class="ctrl-btn" type="button" data-clock="min-minus" aria-label="Five minutes back">◀ 5m</button>' +
            '<button class="ctrl-btn" type="button" data-clock="min-plus" aria-label="Five minutes forward">5m ▶</button>' +
          '</div>' +
          '<button class="ctrl-btn ctrl-btn--check" id="checkBtn" type="button">✅ Check</button>' +
        '</div></div>' +
        '<p class="stage-caption">Turn the hour hand (dark) and the minute hand (pink) to the time, then tap Check!</p>';
    } else if (viz.kind === 'elapsed') {
      html += '<div class="clock-wrap">' +
        '<div style="text-align:center;">' + MWD.clock(viz.fromH, viz.fromM, 150) + '<div class="ctrl-readout">Start ' + fmtTime(viz.fromH, viz.fromM) + '</div></div>' +
        '<span class="clock-digital" aria-hidden="true">➡</span>' +
        '<div style="text-align:center;">' + MWD.clock(viz.toH, viz.toM, 150) + '<div class="ctrl-readout">End ' + fmtTime(viz.toH, viz.toM) + '</div></div>' +
        '</div>' +
        '<p class="stage-caption">Look at both clocks. How many minutes went by?</p>';
    } else {
      var h = viz.hour != null ? viz.hour : 12;
      var m = viz.minute != null ? viz.minute : 0;
      html += '<div class="clock-wrap">' + MWD.clock(h, m, 210) +
        '<div style="display:flex;flex-direction:column;gap:8px;align-items:center;">' +
          '<span class="clock-digital" id="clockDigital">' + fmtTime(h, m) + '</span>' +
          '<div class="stage-controls">' +
            '<button class="ctrl-btn" type="button" data-clock="glow-hour">Dark hand = hour</button>' +
            '<button class="ctrl-btn" type="button" data-clock="glow-minute">Pink hand = minutes</button>' +
          '</div>' +
        '</div></div>' +
        '<p class="stage-caption">The dark hand shows the hour. The pink hand shows the minutes.</p>';
    }
    stageEl.innerHTML = html;

    if (st.mode === 'set') {
      function upd() {
        var svgBox = stageEl.querySelector('svg.clock-svg');
        if (svgBox) svgBox.outerHTML = MWD.clock(st.h, st.m, 210);
        var d = stageEl.querySelector('#clockDigital');
        if (d) d.textContent = fmtTime(st.h, st.m);
      }
      Array.prototype.forEach.call(stageEl.querySelectorAll('[data-clock]'), function (btn) {
        btn.addEventListener('click', function () {
          if (st.api.isLocked()) return;
          var k = btn.getAttribute('data-clock');
          if (k === 'hour-plus') st.h = st.h % 12 + 1;
          if (k === 'hour-minus') st.h = st.h === 1 ? 12 : st.h - 1;
          if (k === 'min-plus') st.m = (st.m + 5) % 60;
          if (k === 'min-minus') st.m = (st.m + 55) % 60;
          st.api.sound('step');
          upd();
        });
      });
      var cb = stageEl.querySelector('#checkBtn');
      if (cb) cb.addEventListener('click', function () { if (!st.api.isLocked()) st.api.answer(fmtTime(st.h, st.m)); });
    } else {
      Array.prototype.forEach.call(stageEl.querySelectorAll('[data-clock^="glow"]'), function (btn) {
        btn.addEventListener('click', function () {
          var k = btn.getAttribute('data-clock');
          var hh = stageEl.querySelector('.hand-hour');
          var mm = stageEl.querySelector('.hand-minute');
          if (k === 'glow-hour' && hh) { hh.style.filter = hh.style.filter ? '' : 'drop-shadow(0 0 6px #FFD54F)'; }
          if (k === 'glow-minute' && mm) { mm.style.filter = mm.style.filter ? '' : 'drop-shadow(0 0 6px #FF91B5)'; }
          st.api.sound('tap');
        });
      });
    }
  }

  var mech = {
    mountStage: function (stageEl, q, api) {
      var viz = q.viz || {};
      st.stage = stageEl; st.q = q; st.api = api;
      st.mode = viz.kind === 'set' ? 'set' : 'read';
      st.h = 12; st.m = 0;
      if (viz.kind === 'set') { st.targetH = viz.hour; st.targetM = viz.minute; }
      stageEl._mwShowCorrect = function () {
        if (st.mode === 'set') { st.h = st.targetH; st.m = st.targetM; }
        render();
      };
      render();
    },
    choiceHtml: function (v, q) {
      var sk = q.skill;
      if (sk === 'clock_read' || sk === 'time') {
        return '<span class="opt-mini-svg">' + MWD.clock(Number(v) || 12, 0, 50) + '</span><span class="opt-label opt-time">' + esc(v) + ':00</span><span class="opt-sub">o\'clock</span>';
      }
      if (sk === 'half_past' || sk === 'quarter' || sk === 'clock_minute' || sk === 'elapsed') {
        return '<span class="opt-big">' + esc(v) + '</span><span class="opt-sub">minutes</span>';
      }
      return '<span class="opt-big">' + esc(v) + '</span><span class="opt-sub">answer</span>';
    },
    showCorrect: function () { if (st.stage && st.stage._mwShowCorrect) st.stage._mwShowCorrect(); },
    onCorrect: function (stageEl) {
      var cb = stageEl.querySelector('#checkBtn');
      if (cb) { cb.disabled = true; cb.textContent = '🎉 Set!'; }
    }
  };

  window.MW_GAME = { id: 'magic-clock', no: 10, mech: mech };
  window.MWGame.boot(window.MW_GAME);
})();
