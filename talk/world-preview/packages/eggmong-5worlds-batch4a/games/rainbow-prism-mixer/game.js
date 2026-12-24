/* EGGMONG 5 Worlds Batch 4A · 17 Science World — Rainbow Prism Mixer
   Mechanic: shine white light through a triangular prism to split the rainbow, then
   mix red + green + blue light beams to match a target color (additive color mixing). No penalty. */
(function () {
  'use strict';

  var NAMES = {
    '': 'No light', r: 'Red', g: 'Green', b: 'Blue',
    rg: 'Yellow', gb: 'Cyan', rb: 'Magenta', rgb: 'White'
  };
  var TARGET_LABEL = {
    r: 'Red light', g: 'Green light', b: 'Blue light',
    rg: 'Yellow light', gb: 'Cyan light', rb: 'Magenta light', rgb: 'White light', '': 'No light (dark)'
  };

  function comboKey(c) { return (c.r ? 'r' : '') + (c.g ? 'g' : '') + (c.b ? 'b' : ''); }
  function cssColor(key) {
    if (key === '') return '#22304A';
    return 'rgb(' + (key.indexOf('r') !== -1 ? 255 : 0) + ',' + (key.indexOf('g') !== -1 ? 255 : 0) + ',' + (key.indexOf('b') !== -1 ? 255 : 0) + ')';
  }

  var ROUNDS = {
    baby: [
      { target: 'r', start: {}, beams: ['r', 'g'] },
      { target: 'g', start: {}, beams: ['r', 'g'] },
      { target: 'rg', start: {}, beams: ['r', 'g'] },
      { target: 'g', start: {}, beams: ['r', 'g'] },
      { target: 'rg', start: {}, beams: ['r', 'g'] }
    ],
    kids: [
      { target: 'rg', start: {}, beams: ['r', 'g', 'b'] },
      { target: 'gb', start: {}, beams: ['r', 'g', 'b'] },
      { target: 'rb', start: {}, beams: ['r', 'g', 'b'] },
      { target: 'r', start: {}, beams: ['r', 'g', 'b'] },
      { target: 'b', start: {}, beams: ['r', 'g', 'b'] }
    ],
    junior: [
      { target: 'rgb', start: {}, beams: ['r', 'g', 'b'] },
      { target: 'rg', start: { g: true }, beams: ['r', 'g', 'b'] },
      { target: 'gb', start: { r: true }, beams: ['r', 'g', 'b'] },
      { target: 'rb', start: { g: true, r: true }, beams: ['r', 'g', 'b'] },
      { target: 'rgb', start: { r: true, b: true }, beams: ['r', 'g', 'b'] }
    ],
    explorer: [
      { target: 'rg', start: { b: true }, beams: ['r', 'g', 'b'] },
      { target: 'gb', start: { r: true, b: true }, beams: ['r', 'g', 'b'] },
      { target: '', start: { r: true, g: true, b: true }, beams: ['r', 'g', 'b'] },
      { target: 'rgb', start: { g: true }, beams: ['r', 'g', 'b'] },
      { target: 'rb', start: { r: true, g: true, b: true }, beams: ['r', 'g', 'b'] }
    ]
  };
  var BEAM_NAMES = { r: 'Red', g: 'Green', b: 'Blue' };

  function buildRounds(band) {
    var list = ROUNDS[band] || ROUNDS.kids;
    return list.map(function (item, i) {
      var t = { r: item.target.indexOf('r') !== -1, g: item.target.indexOf('g') !== -1, b: item.target.indexOf('b') !== -1 };
      var s = { r: !!item.start.r, g: !!item.start.g, b: !!item.start.b };
      return {
        qaId: 'pm-' + band + '-0' + (i + 1),
        target: item.target, start: s, beams: item.beams.slice(), targetOn: t,
        prompt: 'Shine white light through the prism, then mix the light beams to make ' + TARGET_LABEL[item.target] + '.',
        speech: 'Tap the prism to split the white light. Then turn the light beams on and off to mix ' + TARGET_LABEL[item.target] + '.'
      };
    });
  }

  function render(ctx) {
    var r = ctx.round;
    var cur = { r: r.start.r, g: r.start.g, b: r.start.b };
    var phase = 'prism';
    var prismOn = false;

    function matches() {
      return cur.r === r.targetOn.r && cur.g === r.targetOn.g && cur.b === r.targetOn.b;
    }

    function prismSvg() {
      return '<svg class="pm-prism-svg" viewBox="0 0 320 150" role="img" aria-label="Prism splitting white light">' +
        '<rect x="0" y="0" width="320" height="150" rx="18" fill="#EAF6FF"/>' +
        '<path class="pm-white" d="M18 74 H128" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" stroke-dasharray="10 6"/>' +
        '<path class="pm-white" d="M18 74 H128" stroke="#FFF2A8" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M128 100 L160 38 L192 100 Z" fill="#D7ECFF" stroke="#FFFFFF" stroke-width="5"/>' +
        '<path d="M128 100 L160 38 L192 100 Z" fill="none" stroke="#B6D9F2" stroke-width="2"/>' +
        '<g class="pm-fan">' +
          '<path d="M170 84 L286 40" stroke="#FF5A5A" stroke-width="6" stroke-linecap="round"/>' +
          '<path d="M172 88 L288 56" stroke="#FFB13B" stroke-width="6" stroke-linecap="round"/>' +
          '<path d="M173 92 L288 72" stroke="#FFE24D" stroke-width="6" stroke-linecap="round"/>' +
          '<path d="M173 96 L288 88" stroke="#52D273" stroke-width="6" stroke-linecap="round"/>' +
          '<path d="M172 100 L288 104" stroke="#4FA8FF" stroke-width="6" stroke-linecap="round"/>' +
          '<path d="M170 104 L288 120" stroke="#7C6BFF" stroke-width="6" stroke-linecap="round"/>' +
          '<path d="M168 108 L286 136" stroke="#B86BFF" stroke-width="6" stroke-linecap="round"/>' +
        '</g>' +
        '<rect x="288" y="30" width="14" height="112" rx="6" fill="#FFFFFF"/>' +
      '</svg>';
    }

    function mixerHtml() {
      var key = comboKey(cur);
      var available = r.beams;
      var beamsHtml = available.map(function (b) {
        var on = cur[b];
        return '<button class="pm-beam pm-beam--' + b + (on ? ' is-on' : '') + '" type="button" data-beam="' + b + '" aria-pressed="' + on + '" aria-label="' + BEAM_NAMES[b] + ' light ' + (on ? 'on' : 'off') + '">' +
          '<span class="pm-beam-dot" aria-hidden="true"></span><span>' + BEAM_NAMES[b] + ' light</span><b>' + (on ? 'ON' : 'OFF') + '</b></button>';
      }).join('');
      return '<div class="pm-mix">' +
        '<div class="pm-compare">' +
          '<div class="pm-lamp"><p class="pm-lamp-label">Your light mix</p>' +
            '<div class="pm-circle" id="pmPreview" style="background:' + cssColor(key) + '" role="img" aria-label="Mixed light color"></div>' +
            '<p class="pm-mix-name" id="pmMixName">' + ctx.esc(NAMES[key]) + '</p></div>' +
          '<div class="pm-lamp"><p class="pm-lamp-label">Target color</p>' +
            '<div class="pm-circle pm-circle--target" style="background:' + cssColor(r.target) + '"></div>' +
            '<p class="pm-target-name">' + ctx.esc(TARGET_LABEL[r.target]) + '</p></div>' +
        '</div>' +
        '<div class="pm-beams" role="group" aria-label="Light beam switches">' + beamsHtml + '</div>' +
        (ctx.band === 'baby' || ctx.band === 'kids' ? '<p class="pm-note">Light colors add together: red + green light looks yellow!</p>' : '') +
      '</div>';
    }

    function statusText() {
      if (phase === 'prism') return 'Tap the prism to shine white light through it.';
      if (matches()) return 'That is a match! ' + TARGET_LABEL[r.target] + '!';
      return 'Turn the light beams on and off to mix the target color.';
    }

    function paint() {
      var sc = document.getElementById('pmScene'); if (sc) sc.innerHTML = prismSvg();
      var mw = document.getElementById('pmMixWrap'); if (mw) mw.innerHTML = phase === 'mix' ? mixerHtml() : '';
      var sc2 = document.getElementById('pmSceneBox');
      if (sc2) sc2.classList.toggle('is-on', prismOn);
      var pbtn = document.getElementById('pmPrismBtn');
      if (pbtn) pbtn.disabled = prismOn;
      var s = document.getElementById('pmStatus'); if (s) s.textContent = statusText();
      wire();
    }

    function wire() {
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-beam]'), function (b) {
        b.addEventListener('click', function () { toggleBeam(b.getAttribute('data-beam')); });
      });
    }

    function shine() {
      if (ctx.isDone() || prismOn) return;
      prismOn = true;
      ctx.sfx('zap');
      ctx.speak('White light splits into the rainbow colors!');
      paint();
      ctx.later(function () {
        phase = 'mix';
        paint();
        ctx.speak('Now mix the light beams to make ' + TARGET_LABEL[r.target] + '.');
      }, 900);
    }

    function toggleBeam(b) {
      if (ctx.isDone() || phase !== 'mix' || r.beams.indexOf(b) === -1) return;
      cur[b] = !cur[b];
      ctx.sfx('flip');
      paint();
      if (matches()) {
        ctx.complete({ praise: 'Color mix! ' + TARGET_LABEL[r.target] + ' made with light. 🌈', delay: 900 });
      }
    }

    ctx.stage.innerHTML =
      '<div class="pm-wrap">' +
        '<div class="pm-scene' + '" id="pmSceneBox">' +
          '<div id="pmScene">' + prismSvg() + '</div>' +
          '<button class="ctrl-btn ctrl-btn--primary pm-prism-btn" type="button" id="pmPrismBtn">✨ Shine white light</button>' +
        '</div>' +
        '<div id="pmMixWrap"></div>' +
        '<p class="pm-status" id="pmStatus" role="status">' + ctx.esc(statusText()) + '</p>' +
      '</div>';

    document.getElementById('pmPrismBtn').addEventListener('click', shine);
    paint();

    window.W54A_QA = {
      solution: function () {
        var wrong = null;
        if (phase === 'mix') {
          var avail = r.beams;
          for (var i = 0; i < avail.length; i++) {
            var b = avail[i];
            var test = { r: cur.r, g: cur.g, b: cur.b };
            test[b] = !test[b];
            if (!(test.r === r.targetOn.r && test.g === r.targetOn.g && test.b === r.targetOn.b)) { wrong = b; break; }
          }
        }
        return {
          phase: phase, prismOn: prismOn, target: r.target, targetOn: r.targetOn,
          cur: { r: cur.r, g: cur.g, b: cur.b }, beams: r.beams.slice(), matches: matches(),
          wrongBeam: wrong, combo: comboKey(cur)
        };
      }
    };
  }

  window.EGG_4A_CONFIG = {
    id: 'rainbow-prism-mixer', no: '17', world: 'science',
    title: 'Rainbow Prism Mixer',
    kicker: 'SCIENCE WORLD · 17 · LIGHT & COLOR',
    sub: 'Shine white light through a triangular prism, then mix red, green and blue light beams to make new colors.',
    mascot: 'char-qumong.jpg', mascotName: 'Qumong',
    mascotLine: 'Light colors are different from paint! Red light + green light makes yellow light.',
    howTo: [
      'Tap ✨ Shine white light to see the prism split white light into a rainbow.',
      'Turn the Red, Green and Blue light switches on and off.',
      'Watch your light mix circle and match the target color. Wrong mixes just change the color — try again!'
    ],
    bandNotes: {
      baby: 'Red + Green beams · 3 mixes',
      kids: 'Red, Green, Blue · mixed colors',
      junior: 'All 8 mixes · some beams start on',
      explorer: 'All 8 mixes incl. White and No light · preset beams'
    },
    factNote: 'White light is made of many colors. A prism bends each color by a different amount, so the colors spread into a rainbow.',
    badge: 'Light Mixer',
    completeFact: function () { return 'Red, green and blue are the three light primaries: mixing them makes yellow, cyan, magenta and even white!'; },
    rounds: buildRounds,
    render: render
  };

  window.W54AGame.boot(window.EGG_4A_CONFIG);
})();
