/* 07 · Dinosaur Counting — mechanic: tap-to-count dino eggs with numbered footprints */
(function () {
  'use strict';
  var MW = window.MW, esc = MW.esc;
  var st = {};

  function dinoSvg() {
    return '<svg viewBox="0 0 150 120" width="120" height="96" aria-hidden="true">' +
      '<path d="M22 96 C 20 70, 44 58, 62 66 C 74 44, 104 38, 122 54 C 136 66, 134 92, 116 100 L 34 100 Z" fill="#75DCC1"/>' +
      '<circle cx="112" cy="58" r="5" fill="#34445C"/>' +
      '<path d="M34 100 L26 112 M62 100 L62 112 M100 100 L104 112" stroke="#34445C" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M24 78 C 8 70, 6 88, 20 90" fill="#75DCC1"/>' +
      '</svg>';
  }

  function render(stageEl, q, api) {
    var viz = q.viz || {};
    var html = '<div style="display:flex;flex-wrap:wrap;gap:14px;justify-content:center;align-items:center;">' + dinoSvg() + '<div style="display:flex;flex-direction:column;gap:10px;align-items:center;">';
    if (viz.kind === 'count') {
      var emoji = viz.emoji || '🥚';
      html += '<div class="count-grid" id="dinoGrid" role="group" aria-label="Dino items to count">';
      for (var i = 0; i < (viz.count || 5); i++) {
        html += '<button class="count-item tap-coin" type="button" data-count-item="' + i + '" aria-label="Item ' + (i + 1) + '">' + emoji + '<span class="tap-count-badge" hidden></span></button>';
      }
      html += '</div><span class="ctrl-readout" id="dinoReadout">Counted: 0</span>';
    } else if (viz.kind === 'compare' && viz.a && viz.b) {
      html += '<div class="stage-controls"><span class="clue-chip">' + esc(viz.a) + '</span><span class="clue-chip">' + esc(viz.b) + '</span></div><span class="ctrl-readout">Compare the two groups</span>';
    } else if (viz.numbers && viz.numbers.length) {
      html += '<div class="stage-controls">' + viz.numbers.map(function (n) { return '<span class="clue-chip">' + esc(n) + '</span>'; }).join('') + '</div>';
    }
    var cap = viz.kind === 'count' ? 'Tap each one to count it, then tap the egg with the right number!' : 'Use the clue and the dino friends, then tap the egg with the right number!';
    html += '</div></div><p class="stage-caption">' + cap + '</p>';
    stageEl.innerHTML = html;

    var counted = 0;
    Array.prototype.forEach.call(stageEl.querySelectorAll('.count-item'), function (btn) {
      btn.addEventListener('click', function () {
        if (api.isLocked()) return;
        var badge = btn.querySelector('.tap-count-badge');
        if (btn.classList.contains('is-counted')) {
          btn.classList.remove('is-counted'); badge.hidden = true; counted -= 1;
        } else {
          btn.classList.add('is-counted'); badge.hidden = false; badge.textContent = String(counted + 1); counted += 1;
          api.sound('tap');
        }
        var r = stageEl.querySelector('#dinoReadout');
        if (r) r.textContent = 'Counted: ' + counted;
      });
    });
  }

  var mech = {
    mountStage: function (stageEl, q, api) { st.stage = stageEl; render(stageEl, q, api); },
    choiceHtml: function (v) {
      return '<svg viewBox="0 0 70 86" width="56" height="68" aria-hidden="true">' +
        '<ellipse cx="35" cy="46" rx="26" ry="34" fill="#FFF2C5" stroke="#75DCC1" stroke-width="4"/>' +
        '<circle cx="26" cy="40" r="4" fill="#75DCC1"/><circle cx="44" cy="52" r="5" fill="#75DCC1"/>' +
        '<text x="35" y="54" text-anchor="middle" font-size="24" font-weight="700" fill="#34445C" font-family="Arial, sans-serif">' + esc(v) + '</text></svg>' +
        '<span class="opt-sub">eggs</span>';
    },
    showCorrect: function () {}
  };

  window.MW_GAME = { id: 'dinosaur-counting', no: 7, mech: mech };
  window.MWGame.boot(window.MW_GAME);
})();
