/* EGGMONG 5 Worlds Batch 4A · 19 Brain World — Spot the Difference Room
   Mechanic: compare two side-by-side pastel room scenes and tap the exact visual
   differences (colour change, missing item, swapped shape, day/night). Tap either picture. */
(function () {
  'use strict';

  var ITEMS = [
    { id: 'window', x: 36, y: 36, hw: 30, hh: 24, def: { variant: 'day' } },
    { id: 'frame', x: 98, y: 34, hw: 19, hh: 16, def: { variant: 'circle' } },
    { id: 'clock', x: 154, y: 26, hw: 17, hh: 17, def: { variant: '3' } },
    { id: 'rug', x: 92, y: 128, hw: 43, hh: 11, def: { color: 'pink' } },
    { id: 'ball', x: 54, y: 119, hw: 12, hh: 12, def: { color: 'yellow' } },
    { id: 'cushion', x: 141, y: 116, hw: 18, hh: 13, def: { color: 'purple' } },
    { id: 'teddy', x: 110, y: 111, hw: 16, hh: 17, def: { present: true } },
    { id: 'toybox', x: 22, y: 112, hw: 21, hh: 16, def: { color: 'blue' } },
    { id: 'plant', x: 179, y: 107, hw: 15, hh: 21, def: { bloom: false } }
  ];
  var DIFF = {
    window: { variant: 'night', desc: 'The window shows night instead of day.' },
    frame: { variant: 'star', desc: 'The picture shape changed.' },
    clock: { variant: '6', desc: 'The clock hands moved.' },
    rug: { color: 'mint', desc: 'The rug changed color.' },
    ball: { color: 'blue', desc: 'The ball changed color.' },
    cushion: { color: 'peach', desc: 'The cushion changed color.' },
    teddy: { present: false, desc: 'Teddy is missing.' },
    toybox: { color: 'yellow', desc: 'The toy box changed color.' },
    plant: { bloom: true, desc: 'A flower appeared on the plant.' }
  };
  var SAFE_ORDER = ['window', 'frame', 'clock', 'plant', 'toybox', 'teddy', 'cushion', 'ball', 'rug'];
  var DIFF_COUNT = { baby: 2, kids: 3, junior: 4, explorer: 5 };
  var SCENES = { baby: ['living room', 'play room', 'bedroom', 'reading nook', 'sun room'] };

  function starPath(cx, cy, r) {
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5;
      var rr = i % 2 === 0 ? r : r * 0.45;
      pts.push((cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1));
    }
    return 'M' + pts.join(' L') + ' Z';
  }

  function itemArt(it, state) {
    var s = state;
    if (it.id === 'window') {
      var night = s.variant === 'night';
      return '<rect x="' + (it.x - 26) + '" y="' + (it.y - 20) + '" width="52" height="40" rx="8" fill="' + (night ? '#31406E' : '#BFE6FF') + '" stroke="#FFFFFF" stroke-width="3"/>' +
        (night
          ? '<path d="M' + (it.x + 8) + ' ' + (it.y - 11) + 'a7 7 0 1 0 4 12 8 8 0 0 1-4-12z" fill="#FFF0B8"/><circle cx="' + (it.x - 12) + '" cy="' + (it.y - 10) + '" r="1.6" fill="#FFFFFF"/><circle cx="' + (it.x - 4) + '" cy="' + (it.y + 4) + '" r="1.3" fill="#FFFFFF"/><circle cx="' + (it.x + 14) + '" cy="' + (it.y + 8) + '" r="1.3" fill="#FFFFFF"/>'
          : '<circle cx="' + (it.x + 11) + '" cy="' + (it.y - 9) + '" r="6" fill="#FFD54F"/><circle cx="' + (it.x - 10) + '" cy="' + (it.y + 5) + '" r="5" fill="#FFFFFF" opacity=".85"/><circle cx="' + (it.x - 4) + '" cy="' + (it.y + 7) + '" r="5.5" fill="#FFFFFF" opacity=".85"/>') +
        '<path d="M' + it.x + ' ' + (it.y - 20) + 'V' + (it.y + 20) + 'M' + (it.x - 26) + ' ' + it.y + 'H' + (it.x + 26) + '" stroke="#FFFFFF" stroke-width="3"/>';
    }
    if (it.id === 'frame') {
      var inner = s.variant === 'star'
        ? '<path d="' + starPath(it.x, it.y, 9) + '" fill="#FFD54F"/>'
        : (s.variant === 'triangle'
          ? '<path d="M' + it.x + ' ' + (it.y - 8) + 'L' + (it.x + 9) + ' ' + (it.y + 8) + 'H' + (it.x - 9) + 'Z" fill="#75DCC1"/>'
          : '<circle cx="' + it.x + '" cy="' + it.y + '" r="8" fill="#FF9E80"/>');
      return '<rect x="' + (it.x - 16) + '" y="' + (it.y - 13) + '" width="32" height="26" rx="5" fill="#FFFDF5" stroke="#D8C9A8" stroke-width="3"/>' + inner;
    }
    if (it.id === 'clock') {
      var hand = s.variant === '6'
        ? 'M' + it.x + ' ' + it.y + 'V' + (it.y + 10)
        : 'M' + it.x + ' ' + it.y + 'H' + (it.x + 10);
      return '<circle cx="' + it.x + '" cy="' + it.y + '" r="14" fill="#FFFFFF" stroke="#B6A0F5" stroke-width="3"/>' +
        '<path d="M' + it.x + ' ' + it.y + 'V' + (it.y - 8) + '" stroke="#6C7A93" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="' + hand + '" stroke="#FF6B6B" stroke-width="2.6" stroke-linecap="round"/><circle cx="' + it.x + '" cy="' + it.y + '" r="1.8" fill="#34445C"/>';
    }
    if (it.id === 'rug') {
      var rc = s.color === 'mint' ? '#8FE0C4' : '#FFB7C9';
      return '<ellipse cx="' + it.x + '" cy="' + it.y + '" rx="42" ry="10.5" fill="' + rc + '"/><ellipse cx="' + it.x + '" cy="' + it.y + '" rx="30" ry="6.5" fill="#FFFFFF" opacity=".45"/>';
    }
    if (it.id === 'ball') {
      var bc = s.color === 'blue' ? '#64B5F6' : '#FFD54F';
      return '<circle cx="' + it.x + '" cy="' + it.y + '" r="10" fill="' + bc + '"/><path d="M' + (it.x - 9) + ' ' + (it.y - 3) + 'q9 6 18 0" stroke="#FFFFFF" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    }
    if (it.id === 'cushion') {
      var cc = s.color === 'peach' ? '#FFC08A' : '#C3AEFF';
      return '<rect x="' + (it.x - 15) + '" y="' + (it.y - 11) + '" width="30" height="22" rx="9" fill="' + cc + '" transform="rotate(-6 ' + it.x + ' ' + it.y + ')"/><circle cx="' + it.x + '" cy="' + it.y + '" r="2.6" fill="#FFFFFF"/>';
    }
    if (it.id === 'teddy') {
      if (s.present === false) return '';
      return '<circle cx="' + (it.x - 8) + '" cy="' + (it.y - 11) + '" r="4.5" fill="#C89B6A"/><circle cx="' + (it.x + 8) + '" cy="' + (it.y - 11) + '" r="4.5" fill="#C89B6A"/>' +
        '<circle cx="' + it.x + '" cy="' + (it.y - 4) + '" r="10" fill="#D3A877"/><circle cx="' + it.x + '" cy="' + (it.y + 11) + '" r="10.5" fill="#C89B6A"/>' +
        '<circle cx="' + (it.x - 3.5) + '" cy="' + (it.y - 5) + '" r="1.5" fill="#4A3625"/><circle cx="' + (it.x + 3.5) + '" cy="' + (it.y - 5) + '" r="1.5" fill="#4A3625"/>' +
        '<circle cx="' + it.x + '" cy="' + (it.y - 1) + '" r="3" fill="#F3D9BC"/>';
    }
    if (it.id === 'toybox') {
      var tc = s.color === 'yellow' ? '#FFD54F' : '#8EC5FF';
      return '<rect x="' + (it.x - 17) + '" y="' + (it.y - 8) + '" width="34" height="24" rx="6" fill="' + tc + '"/><rect x="' + (it.x - 19) + '" y="' + (it.y - 14) + '" width="38" height="8" rx="4" fill="#FFFFFF" opacity=".7"/>' +
        '<path d="' + starPath(it.x, it.y + 2, 6.5) + '" fill="#FFFFFF" opacity=".85"/>';
    }
    if (it.id === 'plant') {
      return '<path d="M' + (it.x - 10) + ' ' + (it.y + 2) + 'h20l-3 16h-14z" fill="#E8A07A"/>' +
        '<path d="M' + it.x + ' ' + (it.y + 2) + 'V' + (it.y - 10) + '" stroke="#6FBF7A" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M' + it.x + ' ' + (it.y - 4) + 'q-10-3-12-12q10 1 12 12z" fill="#8BD98F"/><path d="M' + it.x + ' ' + (it.y - 7) + 'q10-3 12-12q-10 1-12 12z" fill="#7BD389"/>' +
        (s.bloom ? '<g><circle cx="' + it.x + '" cy="' + (it.y - 15) + '" r="6" fill="#FFB7C9"/><circle cx="' + it.x + '" cy="' + (it.y - 15) + '" r="2.6" fill="#FFD54F"/></g>' : '');
    }
    return '';
  }

  function sceneSvg(round, side, attrs, found, label) {
    var parts = [];
    parts.push('<rect x="0" y="0" width="200" height="94" rx="0" fill="#F7F0FF"/>');
    parts.push('<rect x="0" y="94" width="200" height="46" fill="#F3E2CB"/>');
    parts.push('<rect x="0" y="92" width="200" height="5" fill="#FFFFFF" opacity=".75"/>');
    ITEMS.forEach(function (it) {
      parts.push('<g class="std-item' + (found[it.id] ? ' is-found' : '') + '" data-item="' + it.id + '">' + itemArt(it, attrs[it.id]) + '</g>');
    });
    ITEMS.forEach(function (it) {
      parts.push('<rect class="std-hit" data-hit="' + side + ':' + it.id + '" x="' + (it.x - it.hw) + '" y="' + (it.y - it.hh) + '" width="' + (it.hw * 2) + '" height="' + (it.hh * 2) + '" fill="transparent" pointer-events="all"/>');
      if (found[it.id]) {
        parts.push('<rect class="std-ring" x="' + (it.x - it.hw) + '" y="' + (it.y - it.hh) + '" width="' + (it.hw * 2) + '" height="' + (it.hh * 2) + '" rx="10" fill="none" stroke="#34C77B" stroke-width="3" stroke-dasharray="6 4"/>');
      }
    });
    return '<figure class="std-scene"><svg class="std-svg" viewBox="0 0 200 140" role="img" aria-label="' + label + '">' + parts.join('') + '</svg><figcaption>' + label + '</figcaption></figure>';
  }

  function buildRounds(band) {
    var k = DIFF_COUNT[band] || 3;
    var names = SCENES.baby;
    var out = [];
    for (var i = 0; i < 5; i++) {
      var offset = i * 2;
      var diffIds = [];
      for (var j = 0; j < k; j++) diffIds.push(SAFE_ORDER[(offset + j) % SAFE_ORDER.length]);
      var leftAttrs = {}, rightAttrs = {};
      ITEMS.forEach(function (it) {
        leftAttrs[it.id] = JSON.parse(JSON.stringify(it.def));
        rightAttrs[it.id] = JSON.parse(JSON.stringify(it.def));
      });
      diffIds.forEach(function (id) {
        var d = DIFF[id];
        for (var key in d) if (key !== 'desc') rightAttrs[id][key] = d[key];
      });
      out.push({
        qaId: 'std-' + band + '-0' + (i + 1),
        room: names[0] ? ['Sunny play room', 'Cozy bedroom', 'Reading nook', 'Living room', 'Toy room'][i] : 'room',
        diffIds: diffIds, leftAttrs: leftAttrs, rightAttrs: rightAttrs,
        prompt: 'Find ' + k + ' differences between the two pictures. Tap a difference in either picture.',
        speech: 'Look at the two pictures. Find ' + k + ' differences. Tap a difference in either picture.'
      });
    }
    return out;
  }

  function render(ctx) {
    var r = ctx.round;
    var found = {};
    var foundCount = 0;

    function hintLine() {
      return 'Found ' + foundCount + ' of ' + r.diffIds.length + (foundCount >= r.diffIds.length ? ' — great looking!' : '. Look closely at colors, missing things and shapes.');
    }

    function paint() {
      var w = document.getElementById('stdSceneWrap');
      if (w) w.innerHTML = sceneSvg(r, 'left', r.leftAttrs, found, 'Picture A') + sceneSvg(r, 'right', r.rightAttrs, found, 'Picture B');
      var c = document.getElementById('stdCount'); if (c) c.textContent = foundCount + ' / ' + r.diffIds.length;
      var s = document.getElementById('stdStatus'); if (s) s.textContent = hintLine();
      wire();
    }

    function wire() {
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-hit]'), function (el) {
        el.addEventListener('click', function () { tap(el.getAttribute('data-hit')); });
      });
    }

    function tap(hit) {
      if (ctx.isDone()) return;
      var id = hit.split(':')[1];
      var isDiff = r.diffIds.indexOf(id) !== -1;
      if (!isDiff) {
        ctx.oops('That looks the same in both pictures. Keep looking!');
        return;
      }
      if (found[id]) { ctx.note('You already found that one!'); return; }
      found[id] = true;
      foundCount += 1;
      ctx.sfx('pop');
      paint();
      if (foundCount >= r.diffIds.length) {
        ctx.complete({ praise: 'Spot on! You found all ' + r.diffIds.length + ' differences. 🔍', delay: 900 });
      } else {
        ctx.speak('Found one! ' + foundCount + ' of ' + r.diffIds.length);
      }
    }

    ctx.stage.innerHTML =
      '<div class="std-wrap">' +
        '<div class="std-head"><span class="std-chip">Room: ' + ctx.esc(r.room) + '</span><span class="std-chip">Differences found: <b id="stdCount">0 / ' + r.diffIds.length + '</b></span></div>' +
        '<div class="std-scenes" id="stdSceneWrap"></div>' +
        '<p class="std-status" id="stdStatus" role="status">' + ctx.esc(hintLine()) + '</p>' +
      '</div>';
    paint();

    window.W54A_QA = {
      solution: function () {
        var remaining = r.diffIds.filter(function (id) { return !found[id]; });
        var nonDiff = null;
        for (var i = 0; i < SAFE_ORDER.length; i++) {
          if (r.diffIds.indexOf(SAFE_ORDER[i]) === -1) { nonDiff = SAFE_ORDER[i]; break; }
        }
        return {
          room: r.room, diffIds: r.diffIds.slice(), found: Object.keys(found), remaining: remaining,
          total: r.diffIds.length, nonDiff: nonDiff
        };
      }
    };
  }

  window.EGG_4A_CONFIG = {
    id: 'spot-the-difference-room', no: '19', world: 'brain',
    title: 'Spot the Difference Room',
    kicker: 'BRAIN WORLD · 19 · VISUAL COMPARISON',
    sub: 'Compare two pastel room scenes side by side and tap the exact differences: colors, missing things and swapped shapes.',
    mascot: 'char-tamong.jpg', mascotName: 'Tamong',
    mascotLine: 'Slow eyes win! Check colors first, then shapes, then look for something missing.',
    howTo: [
      'Look at Picture A and Picture B. They are almost the same.',
      'Tap a difference in either picture: a changed color, a missing item or a swapped shape.',
      'A tap on something that is the same only gives a gentle nudge — keep looking, nothing is lost.'
    ],
    bandNotes: {
      baby: '2 differences',
      kids: '3 differences',
      junior: '4 differences',
      explorer: '5 differences'
    },
    factNote: 'Noticing small details is called visual discrimination — it helps with reading letters and noticing patterns.',
    badge: 'Sharp Eye',
    completeFact: function () { return 'You compared two pictures carefully and found every change — that is a sharp eye!'; },
    rounds: buildRounds,
    render: render
  };

  window.W54AGame.boot(window.EGG_4A_CONFIG);
})();
