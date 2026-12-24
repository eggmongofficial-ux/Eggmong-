/* ============================================================
   18 · Ocean Voyage Route — Around the World
   Real mechanic: hop a ship across simplified sea zones on an ocean chart.
   Tap a sea zone that shares a dashed sea lane with the current sea.
   Visit the requested port pins in order (Atlantic, Pacific, Indian,
   Arctic and Southern oceans). Wrong taps only explain. No timer, no penalty.
   ============================================================ */
(function () {
  'use strict';

  var ZONES = {
    arctic: { name: 'Arctic', x: 50, y: 11, port: 'Reykjavik' },
    npac: { name: 'North Pacific', x: 12, y: 37, port: 'Honolulu' },
    natl: { name: 'North Atlantic', x: 38, y: 37, port: 'New York' },
    eatl: { name: 'East Atlantic', x: 63, y: 37, port: 'Lisbon' },
    wpac: { name: 'West Pacific', x: 88, y: 37, port: 'Tokyo' },
    spac: { name: 'South Pacific', x: 12, y: 63, port: 'Lima' },
    satl: { name: 'South Atlantic', x: 38, y: 63, port: 'Rio de Janeiro' },
    indian: { name: 'Indian', x: 63, y: 63, port: 'Mumbai' },
    southern: { name: 'Southern', x: 50, y: 88, port: 'Antarctic Station' }
  };
  var ZONE_IDS = ['arctic', 'npac', 'natl', 'eatl', 'wpac', 'spac', 'satl', 'indian', 'southern'];
  var EDGES = [
    ['arctic', 'npac'], ['arctic', 'natl'], ['arctic', 'wpac'],
    ['npac', 'spac'], ['npac', 'wpac'],
    ['spac', 'southern'],
    ['natl', 'eatl'], ['natl', 'satl'],
    ['eatl', 'satl'], ['eatl', 'indian'],
    ['satl', 'southern'],
    ['indian', 'southern'], ['indian', 'wpac']
  ];
  var ADJ = {};
  ZONE_IDS.forEach(function (z) { ADJ[z] = []; });
  EDGES.forEach(function (e) { ADJ[e[0]].push(e[1]); ADJ[e[1]].push(e[0]); });
  var PORT_ZONE = {};
  ZONE_IDS.forEach(function (z) { PORT_ZONE[ZONES[z].port] = z; });

  /* routes: start port, then stops (port names in order) */
  var BAND_ROUTES = {
    baby: [
      ['New York', ['Lisbon']],
      ['Lisbon', ['Mumbai']],
      ['Tokyo', ['Honolulu']],
      ['Lima', ['Honolulu']],
      ['Rio de Janeiro', ['New York', 'Reykjavik']]
    ],
    kids: [
      ['New York', ['Lisbon', 'Mumbai']],
      ['Tokyo', ['Honolulu', 'New York']],
      ['Mumbai', ['Tokyo', 'Honolulu']],
      ['Rio de Janeiro', ['New York', 'Reykjavik']],
      ['Lima', ['Honolulu', 'Tokyo']]
    ],
    junior: [
      ['Lisbon', ['New York', 'Reykjavik', 'Tokyo']],
      ['Rio de Janeiro', ['Reykjavik', 'Mumbai']],
      ['Lima', ['Honolulu', 'Tokyo']],
      ['Rio de Janeiro', ['Antarctic Station', 'Lima']],
      ['Tokyo', ['Mumbai', 'Lisbon']]
    ],
    explorer: [
      ['Lisbon', ['Reykjavik', 'Honolulu', 'Tokyo']],
      ['New York', ['Lisbon', 'Mumbai', 'Tokyo']],
      ['Rio de Janeiro', ['Antarctic Station', 'Lima', 'Honolulu']],
      ['Tokyo', ['Mumbai', 'Lisbon', 'New York']],
      ['Lima', ['Honolulu', 'Tokyo', 'Mumbai']]
    ]
  };

  function bfsPath(from, to) {
    if (from === to) return [];
    var prev = {}, seen = {};
    var q = [from]; seen[from] = true;
    while (q.length) {
      var cur = q.shift();
      for (var i = 0; i < ADJ[cur].length; i++) {
        var nxt = ADJ[cur][i];
        if (seen[nxt]) continue;
        seen[nxt] = true; prev[nxt] = cur;
        if (nxt === to) {
          var path = [], n = to;
          while (n !== from) { path.unshift(n); n = prev[n]; }
          return path;
        }
        q.push(nxt);
      }
    }
    return [];
  }

  function buildRound(band, idx) {
    var r = BAND_ROUTES[band][idx];
    var startPort = r[0];
    var stops = r[1].map(function (p) { return { port: p, zone: PORT_ZONE[p] }; });
    var hops = [];
    var fromZone = PORT_ZONE[startPort];
    stops.forEach(function (s) {
      hops = hops.concat(bfsPath(fromZone, s.zone));
      fromZone = s.zone;
    });
    var routeTxt = [startPort].concat(r[1]).join(' → ');
    return {
      qaId: 'ovr-' + band + '-0' + (idx + 1),
      startPort: startPort, startZone: PORT_ZONE[startPort], stops: stops, hops: hops,
      prompt: 'Sail the ocean! Follow the sea lanes and visit the ports in order: ' + routeTxt + '.',
      hint: 'The ship can only sail to a sea zone joined by a dashed sea lane. " ' + routeTxt + ' " — plan which ocean lanes connect them.'
    };
  }

  var ROUNDS = {};
  ['baby', 'kids', 'junior', 'explorer'].forEach(function (b) {
    ROUNDS[b] = [];
    for (var i = 0; i < 5; i++) ROUNDS[b].push(buildRound(b, i));
  });

  /* ---------- SVG art ---------- */
  function lanesSvg() {
    var s = '<svg viewBox="0 0 400 300" class="ovr-map" aria-hidden="true">' +
      '<rect x="0" y="0" width="400" height="300" rx="24" fill="#DFF2FF"/>' +
      '<path d="M20 28 Q60 16 100 28 T180 28 T260 28 T340 28 T400 28" fill="none" stroke="#BFE4FA" stroke-width="3"/>' +
      '<path d="M0 128 Q40 116 80 128 T160 128 T240 128 T320 128 T400 128" fill="none" stroke="#CBEAFB" stroke-width="3"/>' +
      '<path d="M0 204 Q40 192 80 204 T160 204 T240 204 T320 204 T400 204" fill="none" stroke="#BFE4FA" stroke-width="3"/>' +
      '<path d="M0 268 Q40 256 80 268 T160 268 T240 268 T320 268 T400 268" fill="none" stroke="#CBEAFB" stroke-width="3"/>';
    EDGES.forEach(function (e) {
      var a = ZONES[e[0]], b = ZONES[e[1]];
      s += '<line x1="' + a.x * 4 + '" y1="' + a.y * 3 + '" x2="' + b.x * 4 + '" y2="' + b.y * 3 + '" stroke="#8FCDEF" stroke-width="3.4" stroke-dasharray="6 7" stroke-linecap="round"/>';
    });
    /* compass rose */
    s += '<g transform="translate(364 262)" opacity="0.85"><circle r="26" fill="#FFFFFF" stroke="#B9D8F2" stroke-width="2.4"/>' +
      '<path d="M0 -20 L5 0 L0 20 L-5 0 Z" fill="#FFB477"/><path d="M-20 0 L0 5 L20 0 L0 -5 Z" fill="#8FCDEF"/>' +
      '<text x="0" y="-9" text-anchor="middle" font-size="9" font-weight="700" fill="#34445C" font-family="JuaLatin, Arial, sans-serif">N</text></g>';
    return s + '</svg>';
  }
  function shipSvg() {
    return '<svg viewBox="0 0 28 28" class="ovr-ship-svg" aria-hidden="true"><path d="M3 18 H25 L21 24 H7 Z" fill="#C96A1B"/>' +
      '<path d="M14 3 V18" stroke="#8A5A3A" stroke-width="2.4" stroke-linecap="round"/><path d="M14 5 L23 15 H14 Z" fill="#FFFFFF" stroke="#C9D8EA" stroke-width="1.6"/>' +
      '<path d="M14 8 L6 15 H14 Z" fill="#FFD54F"/></svg>';
  }
  function pinSvg(done) {
    return '<svg viewBox="0 0 20 20" class="ovr-pin" aria-hidden="true"><path d="M10 2 Q16 2 16 8 Q16 13 10 18 Q4 13 4 8 Q4 2 10 2 Z" fill="' + (done ? '#34C77B' : '#FF91B5') + '"/><circle cx="10" cy="8" r="2.6" fill="#FFFFFF"/></svg>';
  }

  window.W4BGame.boot({
    id: 'ocean-voyage-route', no: '18', world: 'world', title: 'Ocean Voyage Route',
    mascot: 'char-jjamong.jpg', mascotName: 'Jjamong',
    kicker: 'AROUND THE WORLD · FIVE OCEANS · SEA LANES',
    sub: 'Sail your ship across simplified sea zones — Atlantic, Pacific, Indian, Arctic and Southern — to visit the requested port pins in order.',
    mascotLine: '“The ocean is one big world ocean, divided into five main oceans! Follow the dashed sea lanes and visit each port in order.”',
    bandNotes: {
      baby: '1–2 ports · short sea lanes',
      kids: '2 ports · longer crossings',
      junior: '2–3 ports · Arctic & Southern routes',
      explorer: '3 ports · the longest ocean voyages'
    },
    howTo: [
      'Look at the route list: visit the ports in order, starting from the ship’s port.',
      'Tap a sea zone that is connected to your current sea by a dashed sea lane.',
      'When the ship reaches a port on the list, the pin turns green ✓.',
      'A zone with no sea lane only explains itself — no penalty. Use ↺ Back to start to restart the voyage.'
    ],
    factNote: 'Ocean fact: Earth’s ocean is one connected body of water. Oceanographers divide it into five main oceans: Pacific, Atlantic, Indian, Arctic and Southern.',
    badge: 'Ocean Navigator',
    completeFact: function () { return 'The five oceans are the Pacific (the largest), Atlantic, Indian, Arctic and Southern. National Geographic officially added the Southern Ocean around Antarctica in 2021.'; },
    rounds: function (band) { return ROUNDS[band]; },
    render: function (ctx) {
      var round = ctx.round;
      var here = round.startZone;
      var visited = 0; /* count of stops visited */
      var solved = false;

      function zoneBtn(z) {
        var zz = ZONES[z];
        var stopIdx = -1;
        for (var i = 0; i < round.stops.length; i++) if (round.stops[i].zone === z) stopIdx = i;
        var isStop = stopIdx >= 0;
        var isDone = isStop && stopIdx < visited;
        var isNext = isStop && stopIdx === visited;
        var cls = 'ovr-zone' + (here === z ? ' is-here' : '') + (isStop ? ' is-stop' : '') + (isDone ? ' is-done' : '') + (isNext ? ' is-next' : '');
        return '<button type="button" class="' + cls + '" data-zone="' + z + '" style="left:' + zz.x + '%;top:' + zz.y + '%" aria-label="' + zz.name + ' Ocean zone, port ' + zz.port + (isStop ? (isDone ? ', visited' : ', on your route') : '') + (here === z ? ', ship is here' : '') + '">' +
          '<span class="ovr-zname">' + zz.name + '</span>' +
          '<span class="ovr-port">' + pinSvg(isDone) + '<span>' + zz.port + '</span></span>' +
          (here === z ? '<span class="ovr-ship-badge">' + shipSvg() + '</span>' : '') +
          '</button>';
      }
      function routeHtml() {
        var parts = ['<span class="ovr-rstep is-done">✓ ' + round.startPort + '</span>'];
        round.stops.forEach(function (s, i) {
          parts.push('<span class="ovr-rstep' + (i < visited ? ' is-done' : (i === visited ? ' is-next' : '')) + '">' + (i < visited ? '✓ ' : '') + s.port + '</span>');
        });
        return parts.join('<span class="ovr-arrow" aria-hidden="true">→</span>');
      }
      ctx.stage.innerHTML =
        '<div class="ovr-wrap">' +
          '<div class="ovr-head">' +
            '<span class="ovr-here" id="ovrHere">⛵ At: <b>' + ZONES[here].port + '</b> (' + ZONES[here].name + ')</span>' +
            '<span class="ovr-count" id="ovrCount">Ports ' + visited + ' / ' + round.stops.length + '</span>' +
          '</div>' +
          '<div class="ovr-route" id="ovrRoute" aria-label="Route to visit">' + routeHtml() + '</div>' +
          '<div class="ovr-board" id="ovrBoard">' + lanesSvg() + '<div class="ovr-zones" id="ovrZones">' + ZONE_IDS.map(zoneBtn).join('') + '</div></div>' +
          '<div class="ovr-btns"><button type="button" class="ctrl-btn" id="ovrResetBtn">↺ Back to start</button></div>' +
          '<p class="sr-status" id="ovrStatus" role="status">Tap a sea zone connected by a dashed sea lane.</p>' +
        '</div>';

      var zonesEl = document.getElementById('ovrZones');
      var hereEl = document.getElementById('ovrHere');
      var countEl = document.getElementById('ovrCount');
      var routeEl = document.getElementById('ovrRoute');
      var statusEl = document.getElementById('ovrStatus');

      function paint() {
        zonesEl.innerHTML = ZONE_IDS.map(zoneBtn).join('');
        hereEl.innerHTML = '⛵ At: <b>' + ZONES[here].port + '</b> (' + ZONES[here].name + ')';
        countEl.textContent = 'Ports ' + visited + ' / ' + round.stops.length;
        routeEl.innerHTML = routeHtml();
      }

      ctx.stage.addEventListener('click', function (ev) {
        if (solved || ctx.isLocked()) return;
        var t = ev.target;
        var zbtn = t.closest ? t.closest('.ovr-zone') : null;
        if (zbtn) {
          var z = zbtn.getAttribute('data-zone');
          if (z === here) { ctx.note('The ship is already in the ' + ZONES[here].name + ' zone. Pick a neighboring sea zone!'); return; }
          if (ADJ[here].indexOf(z) === -1) {
            ctx.oops('No sea lane from the ' + ZONES[here].name + ' to the ' + ZONES[z].name + '! Tap a sea zone that touches yours along a dashed sea lane.');
            return;
          }
          here = z;
          ctx.sfx('slide');
          var gotPort = false;
          for (var i = 0; i < round.stops.length; i++) {
            if (round.stops[i].zone === z && i === visited) { visited += 1; gotPort = true; break; }
          }
          paint();
          if (gotPort) {
            ctx.sfx('coin');
            statusEl.textContent = '⚓ Arrived at ' + ZONES[z].port + '! (' + visited + ' of ' + round.stops.length + ' ports visited)';
            if (visited >= round.stops.length) {
              solved = true;
              ctx.sfx('correct');
              ctx.complete({ praise: 'Voyage complete! ⚓', delay: 1300 });
            }
          } else {
            var nextStop = round.stops[visited];
            statusEl.textContent = 'Now sailing the ' + ZONES[z].name + ' zone. Next port: ' + nextStop.port + ' (' + ZONES[nextStop.zone].name + ').';
          }
          return;
        }
        var resetBtn = t.closest ? t.closest('#ovrResetBtn') : null;
        if (resetBtn) {
          here = round.startZone;
          visited = 0;
          ctx.sfx('slide');
          paint();
          statusEl.textContent = 'Back at ' + round.startPort + '. Plan a new voyage!';
        }
      });

      paint();

      window.W4B_QA = {
        solution: function () { return round.hops.slice(); },
        state: function () { return { here: here, visited: visited, adj: ADJ[here].slice() }; }
      };
    }
  });
})();
