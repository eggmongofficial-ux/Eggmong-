/* ============================================================
   10 · Landmark Builder — Around the World
   Real mechanic: a landmark is a vertical stack of K block shapes (3-6 depending on age band).
   Tap a silhouette block in the tray, then tap the matching outline slot on the construction site.
   Wrong fits only wiggle (no penalty). Complete the stack to read the landmark history card.
   ============================================================ */
(function () {
  'use strict';

  /* 6-block full recipes, bottom → top. Lower bands merge middle blocks to 3/4/5 blocks. */
  var LANDMARKS = {
    eiffel: {
      name: 'Eiffel Tower', place: 'Paris, France', year: '1889', emoji: '🗼',
      blocks: [
        { w: 220, h: 52, kind: 'arch', color: '#B07A4F', name: 'Base arch' },
        { w: 160, h: 16, kind: 'rect', color: '#8C5E3C', name: 'First platform' },
        { w: 108, h: 66, kind: 'trap', color: '#B07A4F', name: 'Middle tower' },
        { w: 76, h: 14, kind: 'rect', color: '#8C5E3C', name: 'Second platform' },
        { w: 52, h: 58, kind: 'trap', color: '#B07A4F', name: 'Upper tower' },
        { w: 26, h: 56, kind: 'tri', color: '#8C5E3C', name: 'Spire' }
      ],
      facts: ['The Eiffel Tower is made of wrought iron and is 330 m tall with its antenna.', 'It was built for the 1889 World’s Fair in Paris.']
    },
    pyramid: {
      name: 'Great Pyramid of Giza', place: 'Giza, Egypt', year: 'about 2560 BC', emoji: '🏜️',
      blocks: [
        { w: 230, h: 40, kind: 'trap', color: '#D9AE62', name: 'Bottom stones' },
        { w: 196, h: 40, kind: 'trap', color: '#E3B96B', name: 'Stone row 2' },
        { w: 162, h: 40, kind: 'trap', color: '#D9AE62', name: 'Stone row 3' },
        { w: 128, h: 38, kind: 'trap', color: '#E3B96B', name: 'Stone row 4' },
        { w: 94, h: 36, kind: 'trap', color: '#D9AE62', name: 'Stone row 5' },
        { w: 60, h: 42, kind: 'tri', color: '#F0D28C', name: 'Cap stone' }
      ],
      facts: ['The Great Pyramid was built as a tomb for the pharaoh Khufu around 2560 BC.', 'It was the tallest human-made structure for about 3,800 years.']
    },
    liberty: {
      name: 'Statue of Liberty', place: 'New York, USA', year: '1886', emoji: '🗽',
      blocks: [
        { w: 150, h: 20, kind: 'rect', color: '#B9BEC7', name: 'Base' },
        { w: 116, h: 46, kind: 'trap', color: '#CBCFD6', name: 'Pedestal' },
        { w: 74, h: 78, kind: 'trap', color: '#74C3AE', name: 'Robe' },
        { w: 124, h: 20, kind: 'rect', color: '#5FB29C', name: 'Shoulders & arms' },
        { w: 48, h: 38, kind: 'rect', color: '#74C3AE', name: 'Crown & head' },
        { w: 22, h: 50, kind: 'tri', color: '#FFD54F', name: 'Golden torch' }
      ],
      facts: ['The Statue of Liberty was a gift from France to the United States in 1886.', 'It is 93 m tall from the ground to the top of the torch.']
    },
    gyeongbokgung: {
      name: 'Gwanghwamun Gate', place: 'Seoul, South Korea', year: '1395 (rebuilt 2010)', emoji: '🏯',
      blocks: [
        { w: 220, h: 66, kind: 'arch', color: '#C9C4BC', name: 'Stone base with arches' },
        { w: 190, h: 28, kind: 'rect', color: '#B5654A', name: 'Wooden pillars' },
        { w: 232, h: 28, kind: 'trap', color: '#4E7D8C', name: 'Lower roof' },
        { w: 182, h: 30, kind: 'trap', color: '#3F6E7E', name: 'Upper roof' },
        { w: 120, h: 14, kind: 'rect', color: '#C9A44C', name: 'Ridge' },
        { w: 16, h: 28, kind: 'tri', color: '#C9A44C', name: 'Top ornament' }
      ],
      facts: ['Gwanghwamun is the main gate of Gyeongbokgung Palace, first built in 1395 during the Joseon Dynasty.', 'Its name means “gate of shining light”.']
    },
    colosseum: {
      name: 'Colosseum', place: 'Rome, Italy', year: 'AD 80', emoji: '🏛️',
      blocks: [
        { w: 230, h: 48, kind: 'rect', color: '#D8B98C', name: 'Lower tier' },
        { w: 222, h: 44, kind: 'rect', color: '#CFAF80', name: 'Second tier' },
        { w: 214, h: 40, kind: 'rect', color: '#C6A476', name: 'Third tier' },
        { w: 206, h: 24, kind: 'rect', color: '#BD9A6C', name: 'Top wall' },
        { w: 142, h: 22, kind: 'rect', color: '#D8B98C', name: 'Broken rim' },
        { w: 88, h: 18, kind: 'rect', color: '#E3C79C', name: 'Inner rim' }
      ],
      facts: ['The Colosseum was completed in AD 80 under the Roman emperor Titus.', 'It could hold about 50,000 spectators for gladiator games.']
    },
    taj: {
      name: 'Taj Mahal', place: 'Agra, India', year: '1653', emoji: '🕌',
      blocks: [
        { w: 240, h: 14, kind: 'rect', color: '#CFC6B5', name: 'Stone base' },
        { w: 220, h: 16, kind: 'rect', color: '#E9E4DA', name: 'Marble platform' },
        { w: 152, h: 62, kind: 'rect', color: '#F5F0E6', name: 'Main building' },
        { w: 136, h: 16, kind: 'rect', color: '#EFE9DD', name: 'Dome base' },
        { w: 122, h: 70, kind: 'dome', color: '#FFFFFF', name: 'Big dome' },
        { w: 14, h: 30, kind: 'tri', color: '#D9C9A1', name: 'Finial' }
      ],
      facts: ['The Taj Mahal was completed in 1653 as a white marble mausoleum in Agra, India.', 'The Mughal emperor Shah Jahan built it in memory of his wife Mumtaz Mahal.']
    },
    bigben: {
      name: 'Big Ben (Elizabeth Tower)', place: 'London, United Kingdom', year: '1859', emoji: '🕰️',
      blocks: [
        { w: 96, h: 56, kind: 'rect', color: '#C9A56B', name: 'Tower base' },
        { w: 86, h: 84, kind: 'rect', color: '#D3B27C', name: 'Clock tower shaft' },
        { w: 104, h: 46, kind: 'clock', color: '#EAD9B5', name: 'Clock section' },
        { w: 98, h: 14, kind: 'rect', color: '#B8955C', name: 'Stone band' },
        { w: 100, h: 32, kind: 'trap', color: '#6E7B86', name: 'Roof' },
        { w: 22, h: 36, kind: 'tri', color: '#6E7B86', name: 'Spire' }
      ],
      facts: ['Big Ben is the nickname for the great bell inside the Elizabeth Tower in London, completed in 1859.', 'The clock tower is 96 m tall.']
    },
    sydney: {
      name: 'Sydney Opera House', place: 'Sydney, Australia', year: '1973', emoji: '🎭',
      blocks: [
        { w: 230, h: 20, kind: 'rect', color: '#D9D2C5', name: 'Podium' },
        { w: 150, h: 58, kind: 'shell', color: '#FFFFFF', name: 'Shell 1' },
        { w: 126, h: 52, kind: 'shell', color: '#F1F5F9', name: 'Shell 2' },
        { w: 104, h: 44, kind: 'shell', color: '#FFFFFF', name: 'Shell 3' },
        { w: 80, h: 36, kind: 'shell', color: '#F1F5F9', name: 'Shell 4' },
        { w: 30, h: 34, kind: 'tri', color: '#E2E8F0', name: 'Sail tip' }
      ],
      facts: ['The Sydney Opera House opened in 1973 and its roof looks like white sails.', 'It was designed by Danish architect Jørn Utzon.']
    },
    christ: {
      name: 'Christ the Redeemer', place: 'Rio de Janeiro, Brazil', year: '1931', emoji: '⛰️',
      blocks: [
        { w: 150, h: 20, kind: 'rect', color: '#B9BEC7', name: 'Base' },
        { w: 96, h: 42, kind: 'trap', color: '#CBCFD6', name: 'Pedestal' },
        { w: 80, h: 78, kind: 'trap', color: '#E8E3D8', name: 'Robe body' },
        { w: 104, h: 16, kind: 'rect', color: '#DDD7CB', name: 'Shoulders' },
        { w: 224, h: 24, kind: 'rect', color: '#E8E3D8', name: 'Outstretched arms' },
        { w: 40, h: 34, kind: 'rect', color: '#EFEADF', name: 'Head' }
      ],
      facts: ['Christ the Redeemer was completed in 1931 on Mount Corcovado in Rio de Janeiro.', 'The statue is 30 m tall and its arms stretch 28 m wide.']
    },
    greatwall: {
      name: 'Great Wall of China', place: 'north of Beijing, China', year: 'Ming rebuild 1368–1644', emoji: '🧱',
      blocks: [
        { w: 230, h: 24, kind: 'rect', color: '#B9A88E', name: 'Stone foundation' },
        { w: 220, h: 52, kind: 'rect', color: '#C9B79A', name: 'Wall' },
        { w: 222, h: 16, kind: 'rect', color: '#D8C7AB', name: 'Battlements' },
        { w: 96, h: 52, kind: 'rect', color: '#B39B7C', name: 'Watchtower' },
        { w: 112, h: 16, kind: 'rect', color: '#C9B79A', name: 'Tower roof' },
        { w: 88, h: 26, kind: 'trap', color: '#7E8A76', name: 'Tower cap' }
      ],
      facts: ['The Great Wall of China stretches more than 20,000 km with all its branches.', 'Its best-known sections were built during the Ming Dynasty (1368–1644).']
    },
    moai: {
      name: 'Moai of Easter Island', place: 'Rapa Nui (Easter Island), Chile', year: 'about 1250–1500', emoji: '🗿',
      blocks: [
        { w: 190, h: 18, kind: 'rect', color: '#B9C4A7', name: 'Stone platform' },
        { w: 122, h: 84, kind: 'trap', color: '#9AA38C', name: 'Body' },
        { w: 136, h: 14, kind: 'rect', color: '#8A937C', name: 'Arms' },
        { w: 98, h: 68, kind: 'trap', color: '#A4AD95', name: 'Head' },
        { w: 24, h: 34, kind: 'tri', color: '#8A937C', name: 'Nose' },
        { w: 74, h: 20, kind: 'rect', color: '#7C8570', name: 'Topknot' }
      ],
      facts: ['The Moai are giant stone statues on Rapa Nui (Easter Island), carved by the Rapa Nui people.', 'Nearly 900 moai are known; they stand on stone platforms called ahu.']
    }
  };

  var BAND_SETS = {
    baby: { k: 3, ids: ['eiffel', 'pyramid', 'bigben', 'sydney', 'gyeongbokgung'] },
    kids: { k: 4, ids: ['liberty', 'taj', 'colosseum', 'greatwall', 'moai'] },
    junior: { k: 5, ids: ['eiffel', 'pyramid', 'liberty', 'taj', 'gyeongbokgung'] },
    explorer: { k: 6, ids: ['colosseum', 'bigben', 'sydney', 'greatwall', 'moai'] }
  };

  /** Merge adjacent middle blocks until K blocks remain. */
  function adapt(blocks, K) {
    var list = blocks.map(function (b) { return { w: b.w, h: b.h, kind: b.kind, color: b.color, name: b.name }; });
    while (list.length > K && list.length > 2) {
      var bestI = 1, bestCost = Infinity;
      for (var i = 1; i < list.length - 1; i++) {
        var cost = Math.abs(list[i].w - list[i + 1].w) - (list[i].color === list[i + 1].color ? 6 : 0);
        if (cost < bestCost) { bestCost = cost; bestI = i; }
      }
      var lo = list[bestI], hi = list[bestI + 1];
      var merged = { w: Math.max(lo.w, hi.w), h: lo.h + hi.h, kind: lo.kind, color: lo.color, name: lo.name + ' + ' + hi.name.toLowerCase() };
      list.splice(bestI, 2, merged);
    }
    return list;
  }

  function blockShape(b, x, y, w, h, opts) {
    var o = opts || {};
    var fill = o.fill || b.color;
    var stroke = o.stroke || 'none';
    var sw = o.strokeWidth || 0;
    var dash = o.dash ? ' stroke-dasharray="6 5"' : '';
    var attrs = ' fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw + '"' + dash + ' stroke-linejoin="round"';
    var cx = x + w / 2;
    if (b.kind === 'rect' || b.kind === 'arch' || b.kind === 'clock') {
      var r = Math.min(8, h / 4);
      var s = '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="' + r.toFixed(1) + '"' + attrs + '/>';
      if (b.kind === 'arch' && !o.outline) {
        var ar = Math.min(w * 0.11, h * 0.34);
        var ax = cx - ar, ay = y + h;
        s += '<path d="M' + ax.toFixed(1) + ' ' + ay.toFixed(1) + ' V' + (ay - ar).toFixed(1) + ' A' + ar.toFixed(1) + ' ' + ar.toFixed(1) + ' 0 0 1 ' + (cx + ar).toFixed(1) + ' ' + (ay - ar).toFixed(1) + ' V' + ay.toFixed(1) + ' Z" fill="#F1F6FB"/>';
        var ar2 = ar * 0.8;
        s += '<path d="M' + (cx - w * 0.3 - ar2).toFixed(1) + ' ' + ay.toFixed(1) + ' V' + (ay - ar2).toFixed(1) + ' A' + ar2.toFixed(1) + ' ' + ar2.toFixed(1) + ' 0 0 1 ' + (cx - w * 0.3 + ar2).toFixed(1) + ' ' + (ay - ar2).toFixed(1) + ' V' + ay.toFixed(1) + ' Z" fill="#F1F6FB"/>';
        s += '<path d="M' + (cx + w * 0.3 - ar2).toFixed(1) + ' ' + ay.toFixed(1) + ' V' + (ay - ar2).toFixed(1) + ' A' + ar2.toFixed(1) + ' ' + ar2.toFixed(1) + ' 0 0 1 ' + (cx + w * 0.3 + ar2).toFixed(1) + ' ' + (ay - ar2).toFixed(1) + ' V' + ay.toFixed(1) + ' Z" fill="#F1F6FB"/>';
      }
      if (b.kind === 'clock' && !o.outline) {
        s += '<circle cx="' + cx.toFixed(1) + '" cy="' + (y + h / 2).toFixed(1) + '" r="' + (h * 0.36).toFixed(1) + '" fill="#FFFFFF" stroke="#8C7A56" stroke-width="2"/>';
        s += '<path d="M' + cx.toFixed(1) + ' ' + (y + h / 2).toFixed(1) + ' V' + (y + h * 0.26).toFixed(1) + ' M' + cx.toFixed(1) + ' ' + (y + h / 2).toFixed(1) + ' L' + (cx + h * 0.2).toFixed(1) + ' ' + (y + h / 2).toFixed(1) + '" stroke="#34445C" stroke-width="3" stroke-linecap="round"/>';
      }
      return s;
    }
    if (b.kind === 'trap') {
      var tw = w * 0.78;
      var pts = [x.toFixed(1) + ',' + (y + h).toFixed(1), (x + w).toFixed(1) + ',' + (y + h).toFixed(1), (cx + tw / 2).toFixed(1) + ',' + y.toFixed(1), (cx - tw / 2).toFixed(1) + ',' + y.toFixed(1)].join(' ');
      return '<polygon points="' + pts + '"' + attrs + '/>';
    }
    if (b.kind === 'tri') {
      var pts2 = [x.toFixed(1) + ',' + (y + h).toFixed(1), (x + w).toFixed(1) + ',' + (y + h).toFixed(1), cx.toFixed(1) + ',' + y.toFixed(1)].join(' ');
      return '<polygon points="' + pts2 + '"' + attrs + '/>';
    }
    if (b.kind === 'dome') {
      return '<path d="M' + x.toFixed(1) + ' ' + (y + h).toFixed(1) + ' A' + (w / 2).toFixed(1) + ' ' + h.toFixed(1) + ' 0 0 1 ' + (x + w).toFixed(1) + ' ' + (y + h).toFixed(1) + ' Z"' + attrs + '/>';
    }
    if (b.kind === 'shell') {
      return '<path d="M' + x.toFixed(1) + ' ' + (y + h).toFixed(1) + ' L' + cx.toFixed(1) + ' ' + y.toFixed(1) + ' Q' + (x + w).toFixed(1) + ' ' + (y + h * 0.35).toFixed(1) + ' ' + (x + w).toFixed(1) + ' ' + (y + h).toFixed(1) + ' Z"' + attrs + '/>';
    }
    return '';
  }

  function miniSvg(b, size) {
    var W = 72, H = 44;
    var s = Math.min((W - 8) / b.w, (H - 8) / b.h, 1);
    var w = b.w * s, h = b.h * s;
    var x = (W - w) / 2, y = (H - h) / 2;
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + size + '" height="' + Math.round(size * H / W) + '" aria-hidden="true">' + blockShape(b, x, y, w, h, { fill: b.color }) + '</svg>';
  }

  window.W5BGame.boot({
    id: 'landmark-builder', no: '10', world: 'world', title: 'Landmark Builder',
    mascot: 'char-eggmong.jpg', mascotName: 'Eggmong',
    kicker: 'AROUND THE WORLD · LANDMARKS · BLOCK BY BLOCK',
    sub: 'Fit silhouette blocks onto the construction site to build famous landmarks, then read their history card.',
    mascotLine: '“Architect Eggmong! Look at the shape of each block, tap it, then tap its outline slot. Build from the bottom up and the landmark appears!”',
    bandNotes: {
      baby: '3 blocks · 5 famous landmarks',
      kids: '4 blocks · 5 different landmarks',
      junior: '5 blocks · taller stacks',
      explorer: '6 blocks · full landmark stacks'
    },
    howTo: [
      'Tap a block in the tray — look at its shape.',
      'Tap the outline slot on the construction site where that block fits. Correct fit snaps in.',
      'A wrong fit just wiggles and tells you to compare the shapes — nothing is lost.',
      'Finish the stack to see the landmark, its location, its year and two facts.'
    ],
    factNote: 'History fact: landmarks are built from simple shapes stacked together — a base, a body and a top.',
    badge: 'Master Builder',
    completeFact: function () { return 'You built 5 world landmarks from the bottom up — shape by shape, just like an architect!'; },
    rounds: function (band) {
      var set = BAND_SETS[band];
      return set.ids.map(function (id, i) {
        var lm = LANDMARKS[id];
        var blocks = adapt(lm.blocks, set.k);
        return {
          qaId: 'lb-' + band + '-0' + (i + 1),
          landmarkId: id, name: lm.name, place: lm.place, year: lm.year, emoji: lm.emoji,
          facts: lm.facts.slice(), blocks: blocks,
          prompt: 'Build the ' + lm.name + '! Tap a block, then tap its slot.',
          hint: 'Start at the bottom: look for the block shaped like “' + blocks[0].name + '”.'
        };
      });
    },
    render: function (ctx) {
      var round = ctx.round;
      var blocks = round.blocks;
      var K = blocks.length;
      var placed = [];
      var placedCount = 0;
      var sel = null;
      var solved = false;
      var order = window.W5B.seededShuffle(blocks.map(function (_, i) { return i; }), 13 + ctx.roundNo * 7 + K);

      var qaPlan = [];
      for (var z = 0; z < order.length; z++) qaPlan.push({ block: order[z], slot: order[z] });

      ctx.stage.innerHTML =
        '<div class="build-wrap">' +
          '<div class="build-site card-flat" id="buildSite" aria-label="Construction site"></div>' +
          '<div class="build-panel">' +
            '<p class="build-label">🧱 Block tray — tap a block, then tap its outline slot</p>' +
            '<div class="build-tray" id="buildTray"></div>' +
          '</div>' +
          '<div class="landmark-card" id="landmarkCard" hidden></div>' +
        '</div>';

      var siteEl = document.getElementById('buildSite');
      var trayEl = document.getElementById('buildTray');
      var cardEl = document.getElementById('landmarkCard');

      function geometry() {
        var maxW = Math.max.apply(null, blocks.map(function (b) { return b.w; }));
        var totalH = blocks.reduce(function (s, b) { return s + b.h; }, 0);
        var s = Math.min(232 / maxW, 288 / totalH);
        return { s: s, bottom: 306 };
      }

      function renderSite() {
        var g = geometry();
        var s = g.s;
        var yBottom = g.bottom;
        var svg = '<svg class="build-svg" id="buildSvg" viewBox="0 0 260 320" role="img" aria-label="Landmark construction site">';
        // ground
        svg += '<rect x="6" y="306" width="248" height="8" rx="4" fill="#DCE7F3"/>';
        for (var i = 0; i < K; i++) {
          var b = blocks[i];
          var w = b.w * s, h = b.h * s;
          var x = 130 - w / 2;
          var y = yBottom - h;
          if (placed[i]) {
            svg += '<g class="build-block is-placed anim-pop">' + blockShape(b, x, y, w, h, { fill: b.color, stroke: '#FFFFFF', strokeWidth: 1.5 }) + '</g>';
          } else if (i === 0 && placedCount === 0) {
            // bottom slot pulses softly as a starting cue
            svg += '<g class="build-slot is-first' + (sel !== null ? ' is-ready' : '') + '" data-slot="' + i + '" role="button" tabindex="0" aria-label="Outline slot ' + (i + 1) + '">' +
              blockShape(b, x, y, w, h, { fill: 'rgba(255,213,79,0.18)', stroke: '#F0B429', strokeWidth: 2.5, dash: true, outline: true }) +
              '<text x="130" y="' + (y + h / 2 + 5) + '" text-anchor="middle" font-size="18" font-weight="700" fill="#B06500">' + (i + 1) + '</text></g>';
          } else {
            svg += '<g class="build-slot" data-slot="' + i + '" role="button" tabindex="0" aria-label="Outline slot ' + (i + 1) + '">' +
              blockShape(b, x, y, w, h, { fill: '#EEF5FC', stroke: '#B9CBE0', strokeWidth: 2, dash: true, outline: true }) +
              '<text x="130" y="' + (y + h / 2 + 5) + '" text-anchor="middle" font-size="16" font-weight="700" fill="#8FA6BE">' + (i + 1) + '</text></g>';
          }
          yBottom -= h;
        }
        svg += '</svg>';
        siteEl.innerHTML = svg;
        Array.prototype.forEach.call(siteEl.querySelectorAll('.build-slot'), function (el) {
          function hit(ev) {
            ev.preventDefault();
            if (solved) return;
            var slot = parseInt(el.getAttribute('data-slot'), 10);
            tryFit(slot);
          }
          el.addEventListener('click', hit);
          el.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') hit(ev); });
        });
      }

      function renderTray() {
        var html = '';
        order.forEach(function (idx) {
          var b = blocks[idx];
          if (placed[idx]) return;
          html += '<button class="block-chip' + (sel === idx ? ' is-on' : '') + '" type="button" data-block="' + idx + '" aria-pressed="' + (sel === idx ? 'true' : 'false') + '" aria-label="' + ctx.esc(b.name) + ' block">' +
            miniSvg(b, 66) + '<span class="block-name">' + ctx.esc(b.name) + '</span></button>';
        });
        trayEl.innerHTML = html;
        Array.prototype.forEach.call(trayEl.querySelectorAll('.block-chip'), function (b) {
          b.addEventListener('click', function () {
            if (solved) return;
            var idx = parseInt(b.getAttribute('data-block'), 10);
            sel = sel === idx ? null : idx;
            ctx.sfx('tap');
            renderTray(); renderSite();
          });
        });
      }

      function tryFit(slot) {
        if (solved) return;
        if (placed[slot]) return;
        if (sel === null) { ctx.note('Tap a block in the tray first, then tap this slot.'); return; }
        if (sel === slot) {
          placed[slot] = true;
          placedCount += 1;
          sel = null;
          ctx.sfx('pop');
          renderTray(); renderSite();
          if (placedCount === K) finish();
        } else {
          ctx.oops('That block doesn’t fit here — compare its shape with the outline slot!');
          ctx.sfx('oops');
        }
      }

      function finish() {
        solved = true;
        ctx.sfx('correct');
        cardEl.hidden = false;
        cardEl.innerHTML =
          '<p class="landmark-title">' + round.emoji + ' ' + ctx.esc(round.name) + ' — built!</p>' +
          '<p class="landmark-meta">📍 ' + ctx.esc(round.place) + ' · 🗓️ ' + ctx.esc(round.year) + '</p>' +
          '<ul class="landmark-facts">' + round.facts.map(function (f) { return '<li>' + ctx.esc(f) + '</li>'; }).join('') + '</ul>' +
          '<button class="ctrl-btn ctrl-btn--primary" type="button" id="nextLandmarkBtn">' + (ctx.roundNo + 1 < ctx.total ? 'Next landmark ▶' : 'Finish builder ▶') + '</button>';
        document.getElementById('nextLandmarkBtn').addEventListener('click', function () {
          ctx.complete({ praise: round.name + ' built! 🎉', delay: 500 });
        });
        cardEl.scrollIntoView({ block: 'nearest' });
      }

      renderTray(); renderSite();

      window.W5_QA = {
        solution: function () { return qaPlan.slice(); },
        blocks: function () { return blocks.map(function (b) { return b.name; }); }
      };
    }
  });
})();
