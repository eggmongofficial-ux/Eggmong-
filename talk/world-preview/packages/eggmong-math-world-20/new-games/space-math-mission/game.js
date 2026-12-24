/* 06 · Space Math Mission — mechanic: tap fuel stars to count + planet answer cards */
(function () {
  'use strict';
  var MW = window.MW, esc = MW.esc;
  var st = {};

  function rocketSvg() {
    return '<svg viewBox="0 0 120 150" width="92" height="115" aria-hidden="true">' +
      '<path d="M60 8 C 92 40, 92 88, 74 120 L46 120 C 28 88, 28 40, 60 8 Z" fill="#EAF4FF" stroke="#64B5F6" stroke-width="4"/>' +
      '<circle cx="60" cy="58" r="15" fill="#64B5F6"/>' +
      '<path d="M46 100 L22 128 L46 122 Z" fill="#FF91B5"/><path d="M74 100 L98 128 L74 122 Z" fill="#FF91B5"/>' +
      '<path d="M48 124 C 52 144, 68 144, 72 124 Z" fill="#FFB477"/>' +
      '<text x="60" y="62" text-anchor="middle" font-size="12" font-weight="700" fill="#FFFFFF" font-family="Arial, sans-serif">GO</text>' +
      '</svg>';
  }

  function itemsHtml(n, emoji) {
    var h = '<div class="count-grid" id="fuelGrid" role="group" aria-label="Fuel items to count">';
    for (var i = 0; i < n; i++) {
      h += '<button class="count-item tap-coin" type="button" data-count-item="' + i + '" aria-label="Fuel item ' + (i + 1) + '">' + emoji + '<span class="tap-count-badge" hidden></span></button>';
    }
    return h + '</div>' + '<span class="ctrl-readout" id="fuelReadout">Loaded: 0</span>';
  }

  function render(stageEl, q, api) {
    var viz = q.viz || {};
    var html = '<div style="display:flex;flex-wrap:wrap;gap:14px;justify-content:center;align-items:center;">' + rocketSvg() + '<div style="display:flex;flex-direction:column;gap:10px;align-items:center;">';
    if (viz.kind === 'count') {
      var emoji = viz.emoji || (viz.icon === 'fuel' ? '⭐' : '🪐');
      html += itemsHtml(viz.count || 5, emoji);
    } else if (viz.kind === 'compare' && viz.a && viz.b) {
      html += '<div class="stage-controls"><span class="clue-chip">' + '⭐'.repeat(Math.min(viz.a, 12)) + '</span><span class="clue-chip">' + '🪐'.repeat(Math.min(viz.b, 12)) + '</span></div>';
      html += '<span class="ctrl-readout">Which is bigger?</span>';
    } else if (viz.numbers && viz.numbers.length) {
      html += '<div class="stage-controls">' + viz.numbers.map(function (n) { return '<span class="clue-chip">' + esc(n) + '</span>'; }).join('') + '</div>';
      html += '<span class="ctrl-readout">Mission clue</span>';
    } else {
      html += '<span class="ctrl-readout">🚀 Mission clue</span>';
    }
    var cap = viz.kind === 'count' ? 'Tap each fuel star to load it, then pick the planet with the answer!' : 'Read the mission clue, then pick the planet with the answer!';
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
        var r = stageEl.querySelector('#fuelReadout');
        if (r) r.textContent = 'Loaded: ' + counted;
      });
    });
  }

  var mech = {
    mountStage: function (stageEl, q, api) { st.stage = stageEl; render(stageEl, q, api); },
    choiceHtml: function (v) {
      var colors = ['#B6A0F5', '#64B5F6', '#75DCC1', '#FF91B5'];
      var c = colors[Number(v) % colors.length];
      return '<svg viewBox="0 0 110 74" width="74" height="50" aria-hidden="true">' +
        '<ellipse cx="55" cy="40" rx="46" ry="12" fill="none" stroke="#FFD54F" stroke-width="4" transform="rotate(-18 55 40)"/>' +
        '<circle cx="55" cy="36" r="25" fill="' + c + '"/>' +
        '<text x="55" y="44" text-anchor="middle" font-size="22" font-weight="700" fill="#FFFFFF" font-family="Arial, sans-serif">' + esc(v) + '</text></svg>' +
        '<span class="opt-sub">planet</span>';
    },
    showCorrect: function () {}
  };

  window.MW_GAME = { id: 'space-math-mission', no: 6, mech: mech };
  window.MWGame.boot(window.MW_GAME);
})();
