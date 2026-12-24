/* ============================================================
   EGGMONG Math World 20 — shared inline-SVG drawers (no images, no network)
   Inline SVG only: coins, analog clock, pizza slice paths, balloons, blocks.
   ============================================================ */
(function () {
  'use strict';

  var COIN_COLORS = { penny: '#FFB477', nickel: '#B6A0F5', dime: '#64B5F6', quarter: '#75DCC1' };

  function coin(name, value, size) {
    var s = size || 46;
    var c = COIN_COLORS[name] || '#FFD54F';
    var letter = (name || '?').charAt(0).toUpperCase();
    return '<svg class="coin-svg" viewBox="0 0 60 60" width="' + s + '" height="' + s + '" aria-hidden="true">' +
      '<circle cx="30" cy="30" r="27" fill="' + c + '"/>' +
      '<circle cx="30" cy="30" r="21" fill="#FFFFFF" opacity="0.35"/>' +
      '<text x="30" y="37" text-anchor="middle" font-size="22" font-weight="700" fill="#34445C" font-family="Arial, sans-serif">' + letter + '</text>' +
      '<text x="30" y="52" text-anchor="middle" font-size="11" font-weight="700" fill="#34445C" font-family="Arial, sans-serif">' + value + '¢</text>' +
      '</svg>';
  }

  function clock(hour, minute, size) {
    var s = size || 200;
    var c = 110;
    var r = 96;
    var h = ((hour % 12) + 12) % 12;
    var hourAngle = (h + (minute || 0) / 60) * 30;
    var minAngle = (minute || 0) * 6;
    var nums = '';
    for (var n = 1; n <= 12; n++) {
      var a = (n * 30 - 90) * Math.PI / 180;
      var x = c + Math.cos(a) * 72;
      var y = c + Math.sin(a) * 72 + 7;
      nums += '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="middle" font-size="18" font-weight="700" fill="#34445C" font-family="Arial, sans-serif">' + n + '</text>';
    }
    var ticks = '';
    for (var t = 0; t < 60; t++) {
      var ta = (t * 6 - 90) * Math.PI / 180;
      var r1 = t % 5 === 0 ? 88 : 92;
      ticks += '<line x1="' + (c + Math.cos(ta) * r1).toFixed(1) + '" y1="' + (c + Math.sin(ta) * r1).toFixed(1) +
        '" x2="' + (c + Math.cos(ta) * r).toFixed(1) + '" y2="' + (c + Math.sin(ta) * r).toFixed(1) +
        '" stroke="#D9E2EC" stroke-width="' + (t % 5 === 0 ? 2.5 : 1.2) + '"/>';
    }
    return '<svg class="clock-svg" viewBox="0 0 220 220" width="' + s + '" height="' + s + '" role="img" aria-label="Analog clock">' +
      '<circle cx="110" cy="110" r="104" fill="#FFF2C5"/>' +
      '<circle cx="110" cy="110" r="96" fill="#FFFFFF"/>' +
      ticks + nums +
      '<g class="hand-hour" transform="rotate(' + hourAngle.toFixed(1) + ' 110 110)">' +
        '<line x1="110" y1="110" x2="110" y2="56" stroke="#34445C" stroke-width="8" stroke-linecap="round"/>' +
      '</g>' +
      '<g class="hand-minute" transform="rotate(' + minAngle.toFixed(1) + ' 110 110)">' +
        '<line x1="110" y1="110" x2="110" y2="30" stroke="#FF91B5" stroke-width="5" stroke-linecap="round"/>' +
      '</g>' +
      '<circle cx="110" cy="110" r="7" fill="#34445C"/>' +
      '</svg>';
  }

  function polar(cx, cy, r, deg) {
    var a = (deg - 90) * Math.PI / 180;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  }

  function slicePath(cx, cy, r, a0, a1) {
    var p0 = polar(cx, cy, r, a0);
    var p1 = polar(cx, cy, r, a1);
    var large = (a1 - a0) > 180 ? 1 : 0;
    return 'M ' + cx + ' ' + cy + ' L ' + p0[0].toFixed(2) + ' ' + p0[1].toFixed(2) +
      ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + p1[0].toFixed(2) + ' ' + p1[1].toFixed(2) + ' Z';
  }

  function sliceMid(cx, cy, r, a0, a1) {
    return polar(cx, cy, r * 0.62, (a0 + a1) / 2);
  }

  function balloon(label, color) {
    var c = color || '#FF91B5';
    return '<svg viewBox="0 0 90 130" width="76" height="110" aria-hidden="true">' +
      '<ellipse cx="45" cy="48" rx="36" ry="42" fill="' + c + '"/>' +
      '<ellipse cx="33" cy="34" rx="11" ry="15" fill="#FFFFFF" opacity="0.35"/>' +
      '<polygon points="45,90 39,100 51,100" fill="' + c + '"/>' +
      '<path d="M45 100 C 52 110, 38 116, 45 128" stroke="#34445C" stroke-width="2" fill="none"/>' +
      '<text x="45" y="57" text-anchor="middle" font-size="26" font-weight="700" fill="#34445C" font-family="Arial, sans-serif">' + label + '</text>' +
      '</svg>';
  }

  window.MWD = { coin: coin, clock: clock, slicePath: slicePath, sliceMid: sliceMid, balloon: balloon, polar: polar };
})();
