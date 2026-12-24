/* 12 · Animal Number Match — mechanic: tap-to-count animal meadow + number cards */
(function () {
  'use strict';
  var MW = window.MW, esc = MW.esc;
  var st = {};

  function groupHtml(n, emoji, id) {
    var h = '<div class="count-grid" id="' + id + '" role="group" aria-label="Animals to count">';
    for (var i = 0; i < n; i++) {
      h += '<button class="count-item tap-coin animal-tap" type="button" data-count-item="' + i + '" aria-label="' + esc(emoji) + ' ' + (i + 1) + '">' + emoji + '<span class="tap-count-badge" hidden></span></button>';
    }
    return h + '</div>';
  }

  function render(stageEl, q, api) {
    var viz = q.viz || {};
    var html = '<div style="display:flex;flex-wrap:wrap;gap:14px;justify-content:center;align-items:center;">';
    if (viz.kind === 'count') {
      html += '<div style="display:flex;flex-direction:column;gap:10px;align-items:center;">' + groupHtml(viz.count || 5, viz.emoji || '🐾', 'animalGrid') +
        '<span class="ctrl-readout" id="animalReadout">Counted: 0</span></div>';
    } else if (viz.kind === 'compare' && viz.a && viz.b) {
      html += '<div class="stage-controls">' + groupHtml(viz.a, '🐶', 'groupA') + groupHtml(viz.b, '🐱', 'groupB') + '</div><span class="ctrl-readout">Which group has more?</span>';
    } else if (viz.numbers && viz.numbers.length) {
      html += '<div class="stage-controls">' + viz.numbers.map(function (n) { return '<span class="clue-chip">' + esc(n) + '</span>'; }).join('') + '</div>';
    } else {
      html += '<span class="ctrl-readout">🐾 Animal clue</span>';
    }
    if (viz.kind !== 'count' && viz.kind !== 'compare') {
      html += '<svg viewBox="0 0 120 60" width="120" height="60" aria-hidden="true"><text x="12" y="42" font-size="30">🐾</text><text x="52" y="42" font-size="30">🐾</text><text x="92" y="42" font-size="30">🐾</text></svg>';
    }
    var cap = viz.kind === 'count' ? 'Tap the animals to count them, then match the number card!' : 'Look at the clue, then tap the number card that matches!';
    html += '</div><p class="stage-caption">' + cap + '</p>';
    stageEl.innerHTML = html;

    Array.prototype.forEach.call(stageEl.querySelectorAll('.animal-tap'), function (btn) {
      btn.addEventListener('click', function () {
        if (api.isLocked()) return;
        var grid = btn.parentNode;
        var badge = btn.querySelector('.tap-count-badge');
        var countedNow = grid.querySelectorAll('.is-counted').length;
        if (btn.classList.contains('is-counted')) {
          btn.classList.remove('is-counted'); badge.hidden = true;
        } else {
          btn.classList.add('is-counted'); badge.hidden = false; badge.textContent = String(countedNow + 1);
          api.sound('tap');
        }
        var r = stageEl.querySelector('#animalReadout');
        if (r) r.textContent = 'Counted: ' + grid.querySelectorAll('.is-counted').length;
      });
    });
  }

  var mech = {
    mountStage: function (stageEl, q, api) { st.stage = stageEl; render(stageEl, q, api); },
    choiceHtml: function (v) {
      return '<span class="opt-emoji" aria-hidden="true">🐾</span><span class="opt-big">' + esc(v) + '</span><span class="opt-sub">animals</span>';
    },
    showCorrect: function () {}
  };

  window.MW_GAME = { id: 'animal-number-match', no: 12, mech: mech };
  window.MWGame.boot(window.MW_GAME);
})();
