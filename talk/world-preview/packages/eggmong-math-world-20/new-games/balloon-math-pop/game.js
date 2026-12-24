/* 13 · Balloon Math Pop — mechanic: ten-frame counter + floating balloon answer choices that pop */
(function () {
  'use strict';
  var MW = window.MW, MWD = window.MWD, esc = MW.esc;
  var st = {};

  function parseExpr(expr) {
    var m = /^(\d+)\s*([+\-−×÷])\s*(\d+)(?:\s*([+\-−])\s*(\d+))?/.exec(String(expr || '').trim());
    if (!m) return null;
    return { a: Number(m[1]), op: m[2], b: Number(m[3]), op2: m[4] || null, c: m[5] ? Number(m[5]) : null };
  }

  function tenFrames(p) {
    var dots = [];
    if (p.op === '+' || p.op === '−' || p.op === '-') {
      var total = p.op === '+' ? p.a + p.b : p.a;
      if (total > 20) return '';
      for (var i = 0; i < total; i++) {
        var kind = (p.op !== '+' && i >= p.a - p.b) ? 'sub' : (i < p.a ? 'a' : 'b');
        dots.push(kind);
      }
    } else {
      return '';
    }
    var frames = Math.ceil(Math.max(dots.length, 10) / 10);
    var out = '<div class="stage-controls" id="tenFrames" role="group" aria-label="Ten frames to count">';
    for (var f = 0; f < frames; f++) {
      out += '<svg viewBox="0 0 170 170" width="128" height="128" aria-label="Ten frame">' +
        '<rect x="2" y="2" width="166" height="166" rx="18" fill="#FFF2C5"/>';
      for (var k = 0; k < 10; k++) {
        var col = k % 5, row = Math.floor(k / 5);
        var x = 14 + col * 30, y = 14 + row * 78;
        out += '<rect x="' + x + '" y="' + y + '" width="26" height="66" rx="10" fill="#FFFFFF"/>';
        var idx = f * 10 + k;
        if (idx < dots.length) {
          var color = dots[idx] === 'a' ? '#64B5F6' : dots[idx] === 'b' ? '#FFD54F' : '#FF91B5';
          out += '<circle class="frame-dot" cx="' + (x + 13) + '" cy="' + (y + 33) + '" r="10" fill="' + color + '" data-dot="' + idx + '"/>';
        }
      }
      out += '</svg>';
    }
    return out + '</div>';
  }

  function render(stageEl, q, api) {
    var viz = q.viz || {};
    var expr = viz.expr || q.prompt.replace(' = ?', '');
    var p = parseExpr(expr);
    var html = '<div style="width:100%;text-align:center;">' +
      '<svg viewBox="0 0 360 90" width="320" height="80" aria-hidden="true">' +
      '<ellipse cx="80" cy="46" rx="66" ry="28" fill="#EAF4FF"/><ellipse cx="140" cy="40" rx="60" ry="32" fill="#EAF4FF"/>' +
      '<ellipse cx="280" cy="50" rx="62" ry="26" fill="#EAF4FF"/><ellipse cx="230" cy="44" rx="48" ry="24" fill="#EAF4FF"/>' +
      '<text x="180" y="58" text-anchor="middle" font-size="30" font-weight="700" fill="#34445C" font-family="JuaLatin, Arial, sans-serif">' + esc(expr) + ' = ?</text>' +
      '</svg></div>';
    html += p ? tenFrames(p) : '';
    if (!p && viz.numbers && viz.numbers.length) {
      html += '<div class="stage-controls">' + viz.numbers.map(function (n) { return '<span class="clue-chip">' + esc(n) + '</span>'; }).join('') + '</div>';
    }
    html += '<p class="stage-caption">Count the dots if it helps, then pop the right balloon!</p>';
    stageEl.innerHTML = html;

    Array.prototype.forEach.call(stageEl.querySelectorAll('.frame-dot'), function (dot) {
      dot.addEventListener('click', function () {
        if (api.isLocked()) return;
        dot.setAttribute('r', dot.getAttribute('r') === '13' ? '10' : '13');
        api.sound('tap');
      });
    });
  }

  var BALLOON_COLORS = ['#FF91B5', '#64B5F6', '#75DCC1', '#B6A0F5', '#FFB477', '#FFD54F'];

  var mech = {
    mountStage: function (stageEl, q, api) { st.stage = stageEl; render(stageEl, q, api); },
    choiceHtml: function (v) {
      var c = BALLOON_COLORS[Math.abs(Number(v)) % BALLOON_COLORS.length];
      return MWD.balloon(String(v), c);
    },
    choiceClass: function () { return 'option--balloon'; },
    onChoiceTap: function (btn, value, q) {
      if (String(value) === String(q.answer)) MW.SFX.pop();
    },
    showCorrect: function () {}
  };

  window.MW_GAME = { id: 'balloon-math-pop', no: 13, mech: mech };
  window.MWGame.boot(window.MW_GAME);
})();
