/* 08 · Supermarket Math — mechanic: tap shelf items to fill the cart (price tags + running cart total) */
(function () {
  'use strict';
  var MW = window.MW, esc = MW.esc;
  var st = {};

  function cartSvg(count) {
    var items = '';
    for (var i = 0; i < Math.min(count, 6); i++) items += '<circle cx="' + (48 + i * 13) + '" cy="40" r="7" fill="#75DCC1"/>';
    return '<svg viewBox="0 0 140 110" width="128" height="100" aria-hidden="true">' +
      '<path d="M14 22 L26 22 L40 78 L112 78 L124 36 L34 36" fill="none" stroke="#34445C" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>' +
      items +
      '<circle cx="48" cy="94" r="8" fill="#34445C"/><circle cx="104" cy="94" r="8" fill="#34445C"/>' +
      '</svg>';
  }

  function render(stageEl, q, api) {
    var viz = q.viz || {};
    var items = viz.items || [];
    var html = '<div style="display:flex;flex-wrap:wrap;gap:14px;justify-content:center;align-items:center;">' + cartSvg(items.length) + '<div style="display:flex;flex-direction:column;gap:10px;align-items:center;">';
    if (items.length) {
      html += '<div class="stage-controls" id="shelf" role="group" aria-label="Items on the shelf">';
      items.forEach(function (it, i) {
        var p = it.price;
        html += '<button class="tap-item ctrl-btn" type="button" data-item-index="' + i + '" data-price="' + p + '" aria-label="' + esc(it.name) + ', ' + p + ' cents">' +
          '<span aria-hidden="true">' + esc(it.emoji || '🛍️') + '</span><span>' + esc(it.name) + '</span><span class="clue-chip">' + p + '¢' + (it.count ? ' × ' + it.count : '') + '</span></button>';
      });
      html += '</div>';
      html += '<span class="ctrl-readout" id="cartReadout">In cart: 0¢</span>';
      if (viz.have != null) html += '<span class="ctrl-readout">You have: ' + esc(viz.have) + '¢</span>';
    } else if (viz.numbers && viz.numbers.length) {
      html += '<div class="stage-controls">' + viz.numbers.map(function (n) { return '<span class="clue-chip">' + esc(n) + '</span>'; }).join('') + '</div>';
    } else {
      html += '<span class="ctrl-readout">🛒 Ready to shop!</span>';
    }
    html += '</div></div><p class="stage-caption">Tap the items to put them in the cart. Then tap the receipt with the right answer!</p>';
    stageEl.innerHTML = html;

    var total = 0;
    Array.prototype.forEach.call(stageEl.querySelectorAll('.tap-item'), function (btn) {
      btn.addEventListener('click', function () {
        if (api.isLocked()) return;
        var p = Number(btn.getAttribute('data-price'));
        if (btn.classList.contains('is-counted')) {
          btn.classList.remove('is-counted'); total -= p;
        } else {
          btn.classList.add('is-counted'); total += p;
          api.sound('coin');
        }
        var r = stageEl.querySelector('#cartReadout');
        if (r) r.textContent = 'In cart: ' + total + '¢';
      });
    });
  }

  var mech = {
    mountStage: function (stageEl, q, api) { st.stage = stageEl; render(stageEl, q, api); },
    choiceHtml: function (v) {
      return '<svg viewBox="0 0 86 76" width="66" height="58" aria-hidden="true">' +
        '<rect x="10" y="6" width="66" height="62" rx="12" fill="#FFFFFF" stroke="#FFB477" stroke-width="3"/>' +
        '<line x1="22" y1="19" x2="64" y2="19" stroke="#FFB477" stroke-width="3" stroke-linecap="round" opacity="0.55"/>' +
        '<text x="43" y="51" text-anchor="middle" font-size="25" font-weight="700" fill="#34445C" font-family="Arial, sans-serif">' + esc(v) + '</text>' +
        '<line x1="24" y1="60" x2="62" y2="60" stroke="#FFB477" stroke-width="3" stroke-linecap="round" stroke-dasharray="4 4" opacity="0.7"/></svg>' +
        '<span class="opt-sub">cents · receipt</span>';
    },
    showCorrect: function () {}
  };

  window.MW_GAME = { id: 'supermarket-math', no: 8, mech: mech };
  window.MWGame.boot(window.MW_GAME);
})();
