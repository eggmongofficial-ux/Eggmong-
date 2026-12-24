/* 04 · Ice Cream Math Shop — mechanic: coin tray + scoop stack (money_count / change / coin_value)
   Deck: data/deck.js (Math 800 bank linked + small coin generator). No network. */
(function () {
  'use strict';
  var MW = window.MW, MWD = window.MWD, esc = MW.esc;
  var COIN_NAMES = { penny: 'penny', nickel: 'nickel', dime: 'dime', quarter: 'quarter' };

  function coneSvg(stack) {
    var scoops = '';
    for (var i = 0; i < stack.length; i++) {
      var colors = ['#FF91B5', '#75DCC1', '#B6A0F5', '#FFD54F'];
      var cy = 96 - i * 34;
      scoops += '<circle cx="100" cy="' + cy + '" r="30" fill="' + colors[i % colors.length] + '"/>' +
        '<text x="100" y="' + (cy + 8) + '" text-anchor="middle" font-size="22" font-weight="700" fill="#34445C" font-family="Arial, sans-serif">' + esc(stack[i]) + '</text>';
    }
    return '<svg viewBox="0 0 200 230" width="140" height="160" aria-label="Ice cream cone">' +
      '<polygon points="62,104 138,104 100,220" fill="#FFB477"/>' +
      '<polygon points="72,116 88,150 78,160" fill="#FFD54F" opacity="0.7"/>' +
      '<polygon points="112,120 128,160 112,176" fill="#FFD54F" opacity="0.7"/>' +
      scoops +
      '<ellipse cx="100" cy="104" rx="40" ry="12" fill="#FFD54F"/>' +
      '</svg>';
  }

  var stack = [];
  var stageRef = null;

  function render(stageEl, q, api) {
    var viz = q.viz || {};
    var coins = [];
    if (viz.coins && viz.coins.length) {
      viz.coins.forEach(function (c) { for (var i = 0; i < c.count; i++) coins.push(c); });
    }
    var html = '';
    html += '<div class="ice-layout" style="display:flex;flex-wrap:wrap;gap:14px;justify-content:center;align-items:center;">';
    html += '<div id="coneBox">' + coneSvg(stack) + '</div>';
    html += '<div style="display:flex;flex-direction:column;gap:8px;align-items:center;">';
    if (viz.price != null) html += '<span class="ctrl-readout">Price: ' + esc(viz.price) + '¢</span>';
    if (viz.have != null) html += '<span class="ctrl-readout">You have: ' + esc(viz.have) + '¢</span>';
    if (viz.item) html += '<span class="ctrl-readout">Item: ' + esc(viz.item) + '</span>';
    if (coins.length) {
      html += '<div class="count-grid" id="coinTray" role="group" aria-label="Coins to count">';
      coins.forEach(function (c, i) {
        html += '<button class="tap-coin count-item" type="button" data-coin-index="' + i + '" data-value="' + c.value + '" aria-label="' + esc(c.name) + ' coin, ' + c.value + ' cents">' +
          MWD.coin(c.name, c.value, 46) + '<span class="tap-count-badge" hidden></span></button>';
      });
      html += '</div>';
      html += '<span class="ctrl-readout" id="coinReadout">Counted: 0¢</span>';
    } else if (viz.numbers && viz.numbers.length) {
      html += '<div class="stage-controls">' + viz.numbers.map(function (n) { return '<span class="clue-chip">' + esc(n) + '¢</span>'; }).join('') + '</div>';
    }
    html += '</div></div>';
    html += '<p class="stage-caption">Tap each coin to count it, then tap the scoop with the right answer!</p>';
    stageEl.innerHTML = html;

    var counted = 0;
    var tray = stageEl.querySelector('#coinTray');
    if (tray) {
      Array.prototype.forEach.call(tray.querySelectorAll('.tap-coin'), function (btn) {
        btn.addEventListener('click', function () {
          if (api.isLocked()) return;
          var badge = btn.querySelector('.tap-count-badge');
          if (btn.classList.contains('counted')) {
            btn.classList.remove('counted'); badge.hidden = true; counted -= 1;
          } else {
            btn.classList.add('counted'); badge.hidden = false; badge.textContent = String(counted + 1); counted += 1;
            api.sound('coin');
          }
          var r = stageEl.querySelector('#coinReadout');
          if (r) r.textContent = 'Counted: ' + counted + ' coins';
        });
      });
    }
  }

  var mech = {
    mountStage: function (stageEl, q, api) { stack = []; stageRef = stageEl; render(stageEl, q, api); },
    choiceHtml: function (v) {
      return '<svg viewBox="0 0 90 84" width="64" height="60" aria-hidden="true">' +
        '<circle cx="45" cy="34" r="28" fill="#FF91B5"/><path d="M20 44h50l-25 38z" fill="#FFB477"/>' +
        '<text x="45" y="42" text-anchor="middle" font-size="24" font-weight="700" fill="#34445C" font-family="Arial, sans-serif">' + esc(v) + '</text></svg>' +
        '<span class="opt-sub">cents</span>';
    },
    onChoiceTap: function (btn, value) {
      stack.push(value);
      var box = stageRef && stageRef.querySelector('#coneBox');
      if (box) box.innerHTML = coneSvg(stack.slice(-4));
    },
    showCorrect: function () {}
  };

  window.MW_GAME = { id: 'ice-cream-math-shop', no: 4, mech: mech };
  window.MWGame.boot(window.MW_GAME);
})();
