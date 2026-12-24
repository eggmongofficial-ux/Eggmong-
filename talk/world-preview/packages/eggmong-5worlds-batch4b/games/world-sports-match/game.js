/* ============================================================
   20 · World Sports Match — Around the World
   Real mechanic: place iconic sports equipment onto its matching
   simplified arena / court zone on a sports park board.
   Every correct placement shows an origin fun fact.
   Wrong zones only wiggle + hint. No timer, no penalty.
   ============================================================ */
(function () {
  'use strict';

  var ZONES = {
    badminton: { name: 'Badminton Court', x: 18, y: 25, art: 'badminton' },
    soccer: { name: 'Soccer Pitch', x: 50, y: 25, art: 'soccer' },
    cricket: { name: 'Cricket Oval', x: 82, y: 25, art: 'cricket' },
    baseball: { name: 'Baseball Diamond', x: 18, y: 76, art: 'baseball' },
    dojang: { name: 'Taekwondo Dojang', x: 50, y: 76, art: 'dojang' },
    slope: { name: 'Ski Slope', x: 82, y: 76, art: 'slope' }
  };
  var ZONE_IDS = ['badminton', 'soccer', 'cricket', 'baseball', 'dojang', 'slope'];

  var PIECES = {
    shuttlecock: {
      name: 'Shuttlecock', zone: 'badminton',
      clue: 'This flies over a net in a racket game.',
      fact: 'Badminton grew from a game called battledore and shuttlecock. British officers in India played a net version called “poona” in the 1870s, and the game took its name from Badminton House in England.'
    },
    'soccer-ball': {
      name: 'Soccer ball', zone: 'soccer',
      clue: 'This ball is kicked into a goal on a grass pitch.',
      fact: 'Modern soccer (football) began in England: the Football Association wrote its rules in 1863. Today it is the world’s most popular sport.'
    },
    'baseball-glove': {
      name: 'Baseball glove', zone: 'baseball',
      clue: 'This catches balls on a diamond with four bases.',
      fact: 'Baseball grew from older bat-and-ball games like rounders. The New York Knickerbockers wrote the rules of the modern game in 1845.'
    },
    'cricket-bat': {
      name: 'Cricket bat', zone: 'cricket',
      clue: 'This bats on a long pitch inside an oval field.',
      fact: 'Cricket was first recorded in southeast England, and the first written Laws of Cricket were drawn up in 1744. The game spread to India, Australia, the Caribbean and beyond.'
    },
    'taekwondo-belt': {
      name: 'Taekwondo belt', zone: 'dojang',
      clue: 'This is tied around a martial arts uniform on a padded mat.',
      fact: 'Taekwondo is a Korean martial art. It became an official Olympic medal sport at the Sydney 2000 Olympic Games.'
    },
    'ski-poles': {
      name: 'Ski poles', zone: 'slope',
      clue: 'These help you balance as you slide down a snowy hill.',
      fact: 'Skiing began long ago as a way to travel over snow: a 4,000-year-old rock carving of a skier was found in Norway. Cross-country skiing was in the first Winter Olympics in 1924; downhill (alpine) skiing joined in 1948.'
    }
  };
  var PIECE_IDS = ['shuttlecock', 'soccer-ball', 'baseball-glove', 'cricket-bat', 'taekwondo-belt', 'ski-poles'];

  var BAND_CFG = {
    baby: { zones: 3, rounds: [['shuttlecock'], ['soccer-ball'], ['baseball-glove'], ['taekwondo-belt'], ['ski-poles']], seed: 9101 },
    kids: { zones: 5, rounds: [['cricket-bat'], ['shuttlecock'], ['soccer-ball'], ['ski-poles'], ['baseball-glove']], seed: 9201 },
    junior: { zones: 6, rounds: [['shuttlecock', 'cricket-bat'], ['soccer-ball', 'baseball-glove'], ['taekwondo-belt', 'ski-poles'], ['cricket-bat', 'baseball-glove'], ['shuttlecock', 'ski-poles']], seed: 9301 },
    explorer: { zones: 6, rounds: [['shuttlecock', 'soccer-ball', 'taekwondo-belt'], ['baseball-glove', 'cricket-bat', 'ski-poles'], ['shuttlecock', 'soccer-ball'], ['cricket-bat', 'taekwondo-belt'], ['baseball-glove', 'ski-poles', 'shuttlecock']], seed: 9401 }
  };

  function gens(seed) {
    var s = (seed >>> 0) || 1;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function shuffleWith(arr, rnd) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function buildRound(band, idx) {
    var cfg = BAND_CFG[band];
    var pieces = cfg.rounds[idx];
    var rnd = gens(cfg.seed + idx * 53);
    var need = [];
    pieces.forEach(function (p) { if (need.indexOf(PIECES[p].zone) === -1) need.push(PIECES[p].zone); });
    var others = shuffleWith(ZONE_IDS.filter(function (z) { return need.indexOf(z) === -1; }), rnd);
    var zones = shuffleWith(need.concat(others.slice(0, Math.max(0, cfg.zones - need.length))), rnd);
    var names = pieces.map(function (p) { return PIECES[p].name; }).join(' and ');
    return {
      qaId: 'wsm-' + band + '-0' + (idx + 1),
      pieces: pieces.slice(), zones: zones,
      prompt: 'World Sports Park! Place the ' + names + ' on the right arena zone.',
      hint: 'Shuttlecock → badminton court (net) · Soccer ball → soccer pitch (goal) · Baseball glove → baseball diamond (four bases) · Cricket bat → cricket oval (long pitch) · Taekwondo belt → taekwondo dojang (mat) · Ski poles → ski slope (snow).'
    };
  }

  var ROUNDS = {};
  ['baby', 'kids', 'junior', 'explorer'].forEach(function (b) {
    ROUNDS[b] = [];
    for (var i = 0; i < 5; i++) ROUNDS[b].push(buildRound(b, i));
  });

  /* ---------- SVG art ---------- */
  function pieceSvg(id) {
    var s = '<svg viewBox="0 0 64 64" class="wsm-piece-svg" aria-hidden="true">';
    switch (id) {
      case 'shuttlecock':
        s += '<path d="M18 48 L28 14 L40 12 L36 46 Z" fill="#FFFFFF" stroke="#C9D8EA" stroke-width="2.6"/><path d="M24 28 L40 24 M22 38 L38 34 M28 14 L36 46" stroke="#C9D8EA" stroke-width="2"/>' +
          '<circle cx="26" cy="48" r="9" fill="#FFB477" stroke="#C96A1B" stroke-width="2.6"/>';
        break;
      case 'soccer-ball':
        s += '<circle cx="32" cy="32" r="24" fill="#FFFFFF" stroke="#9FB4CC" stroke-width="2.8"/>' +
          '<path d="M32 18 L40 24 L37 34 H27 L24 24 Z" fill="#34445C"/><path d="M12 30 L18 36 M52 30 L46 36 M24 48 L30 42 M40 48 L34 42" stroke="#34445C" stroke-width="3" stroke-linecap="round"/>';
        break;
      case 'baseball-glove':
        s += '<path d="M12 34 Q10 14 26 16 Q30 22 32 16 Q48 12 52 30 Q54 50 32 52 Q12 52 12 34 Z" fill="#C98B5A" stroke="#8A5A3A" stroke-width="2.8"/>' +
          '<path d="M22 22 L26 34 M32 20 L32 34 M42 22 L38 34 M20 40 Q32 46 44 40" fill="none" stroke="#8A5A3A" stroke-width="2.4" stroke-linecap="round"/>' +
          '<circle cx="32" cy="42" r="4" fill="#FFFFFF"/>';
        break;
      case 'cricket-bat':
        s += '<rect x="20" y="8" width="12" height="26" rx="5" fill="#E8C79B" stroke="#B9814A" stroke-width="2.6"/>' +
          '<rect x="23" y="34" width="6" height="22" rx="3" fill="#8A5A3A"/><circle cx="46" cy="48" r="7" fill="#D9534F" stroke="#A93E3B" stroke-width="2.2"/>' +
          '<path d="M42 44 Q46 48 50 46" fill="none" stroke="#FFFFFF" stroke-width="1.8"/>';
        break;
      case 'taekwondo-belt':
        s += '<path d="M10 18 H44 Q56 18 54 32 Q52 46 40 44 H10 V34 H40 Q44 34 44 32 Q44 28 40 28 H10 Z" fill="#FFFFFF" stroke="#C9D8EA" stroke-width="2.6"/>' +
          '<rect x="8" y="32" width="26" height="12" rx="4" fill="#34445C"/><path d="M30 38 L44 52 M30 38 L22 54" stroke="#34445C" stroke-width="5" stroke-linecap="round"/>';
        break;
      default:
        s += '<path d="M18 8 L30 56 M46 8 L36 56" stroke="#64B5F6" stroke-width="4.4" stroke-linecap="round"/>' +
          '<circle cx="29" cy="48" r="7" fill="none" stroke="#2E86C8" stroke-width="3"/><circle cx="37" cy="50" r="7" fill="none" stroke="#2E86C8" stroke-width="3"/>' +
          '<path d="M14 16 H22 M42 16 H50" stroke="#34445C" stroke-width="4" stroke-linecap="round"/>';
    }
    return s + '</svg>';
  }
  function zoneArt(kind) {
    var s = '<svg viewBox="0 0 100 76" class="wsm-zone-svg" aria-hidden="true">';
    switch (kind) {
      case 'badminton':
        s += '<rect x="6" y="8" width="88" height="60" rx="10" fill="#E8F6FF"/><rect x="14" y="14" width="72" height="48" rx="5" fill="#CDEBD3" stroke="#FFFFFF" stroke-width="2.4"/>' +
          '<path d="M14 38 H86" stroke="#FFFFFF" stroke-width="2.4"/><path d="M50 12 V64" stroke="#8FA3B8" stroke-width="2.4"/><path d="M50 20 H50.1 M50 30 H50.1 M50 46 H50.1 M50 56 H50.1" stroke="#8FA3B8" stroke-width="4" stroke-linecap="round"/>' +
          '<path d="M46 24 L54 26 M46 34 L54 32" stroke="#FFFFFF" stroke-width="1.6"/>';
        break;
      case 'soccer':
        s += '<rect x="4" y="8" width="92" height="60" rx="10" fill="#BFE3C6"/><rect x="10" y="14" width="80" height="48" rx="4" fill="#9BD9A8" stroke="#FFFFFF" stroke-width="2.4"/>' +
          '<path d="M50 14 V62" stroke="#FFFFFF" stroke-width="2.4"/><circle cx="50" cy="38" r="9" fill="none" stroke="#FFFFFF" stroke-width="2.4"/>' +
          '<rect x="10" y="28" width="8" height="20" fill="none" stroke="#FFFFFF" stroke-width="2.4"/><rect x="82" y="28" width="8" height="20" fill="none" stroke="#FFFFFF" stroke-width="2.4"/>';
        break;
      case 'cricket':
        s += '<rect x="4" y="8" width="92" height="60" rx="30" fill="#CDE7C4" stroke="#A9D49B" stroke-width="2.6"/><ellipse cx="50" cy="38" rx="38" ry="22" fill="#9BD9A8" stroke="#FFFFFF" stroke-width="2.4"/>' +
          '<rect x="44" y="26" width="12" height="24" rx="2" fill="#E8C79B" stroke="#B9814A" stroke-width="1.8"/><path d="M48 28 V48 M52 28 V48" stroke="#FFFFFF" stroke-width="1.4"/>';
        break;
      case 'baseball':
        s += '<rect x="4" y="8" width="92" height="60" rx="10" fill="#E8F6FF"/><path d="M50 62 L86 38 L50 14 L14 38 Z" fill="#CDE7C4" stroke="#A9D49B" stroke-width="2.6"/>' +
          '<path d="M50 50 L64 40 L50 30 L36 40 Z" fill="#FFFFFF" stroke="#D9C3A8" stroke-width="2"/><circle cx="50" cy="40" r="2.6" fill="#C98B5A"/>' +
          '<rect x="47" y="56" width="6" height="4" rx="1" fill="#FFFFFF"/><rect x="61" y="38" width="6" height="4" rx="1" fill="#FFFFFF"/><rect x="47" y="28" width="6" height="4" rx="1" fill="#FFFFFF"/><rect x="33" y="38" width="6" height="4" rx="1" fill="#FFFFFF"/>';
        break;
      case 'dojang':
        s += '<rect x="4" y="8" width="92" height="60" rx="10" fill="#FFF3DF"/><rect x="10" y="14" width="80" height="48" rx="6" fill="#F6E7CF" stroke="#D9B98F" stroke-width="2.4"/>' +
          '<rect x="16" y="20" width="68" height="36" rx="4" fill="#E8DCEF" stroke="#FFFFFF" stroke-width="2"/>' +
          '<circle cx="34" cy="38" r="9" fill="#FF91B5" opacity="0.6"/><circle cx="66" cy="38" r="9" fill="#64B5F6" opacity="0.6"/>';
        break;
      default:
        s += '<rect x="4" y="8" width="92" height="60" rx="10" fill="#E8F6FF"/><path d="M4 34 Q30 18 52 30 Q76 42 96 26 V68 H4 Z" fill="#FFFFFF" stroke="#C9E2F5" stroke-width="2.4"/>' +
          '<path d="M22 44 L30 34 M38 52 L46 42" stroke="#B9D8F2" stroke-width="2.6" stroke-linecap="round"/>' +
          '<path d="M70 22 L78 36 H62 Z" fill="#7CCB8E"/><rect x="68" y="36" width="4" height="8" fill="#8A5A3A"/><path d="M82 30 L90 42 H74 Z" fill="#7CCB8E"/><rect x="80" y="42" width="4" height="7" fill="#8A5A3A"/>';
    }
    return s + '</svg>';
  }
  function parkSvg() {
    return '<svg viewBox="0 0 400 300" class="wsm-map" aria-hidden="true">' +
      '<rect x="0" y="0" width="400" height="300" rx="24" fill="#EAF7EE"/>' +
      '<path d="M0 150 Q100 136 200 150 T400 150" fill="none" stroke="#FFF7E2" stroke-width="26"/>' +
      '<path d="M200 0 V300" stroke="#FFF7E2" stroke-width="22"/>' +
      '<circle cx="200" cy="150" r="26" fill="#FFE8D6"/><path d="M200 132 L208 148 L224 150 L212 162 L216 178 L200 170 L184 178 L188 162 L176 150 L192 148 Z" fill="#FFD54F"/>' +
      '</svg>';
  }

  window.W4BGame.boot({
    id: 'world-sports-match', no: '20', world: 'world', title: 'World Sports Match',
    mascot: 'char-tamong.jpg', mascotName: 'Tamong',
    kicker: 'AROUND THE WORLD · WORLD SPORTS · ARENA ZONES',
    sub: 'Place each piece of sports equipment — shuttlecock, soccer ball, baseball glove, cricket bat, Taekwondo belt, ski poles — on its matching arena zone.',
    mascotLine: '“Every sport has its own home field! Put the shuttlecock on the net court, the soccer ball on the pitch, and the ski poles on the snowy slope!”',
    bandNotes: {
      baby: '1 piece · 3 zones',
      kids: '1 piece · 5 zones',
      junior: '2 pieces · 6 zones',
      explorer: '2–3 pieces · 6 zones'
    },
    howTo: [
      'Look at the equipment card in the tray and think about which sport uses it.',
      'Tap the equipment card to pick it up.',
      'Tap the matching arena zone on the sports park board.',
      'A wrong zone only wiggles and gives a clue. Each right placement shares a fun fact about where that sport began!'
    ],
    factNote: 'Sports fact: badminton, soccer, baseball, cricket, Taekwondo and skiing all grew from older games and local traditions into the sports we know today.',
    badge: 'World Sports Guide',
    completeFact: function () { return 'Sports travel the world: badminton grew from a game played in India and England, soccer codified in England in 1863, baseball in New York in 1845, cricket in England with laws from 1744, Taekwondo in Korea (Olympic in 2000) and skiing in Norway.'; },
    rounds: function (band) { return ROUNDS[band]; },
    render: function (ctx) {
      var round = ctx.round;
      var tray = round.pieces.slice();
      var placed = {}; /* piece id -> zone id */
      var selected = null;
      var solved = false;

      function zoneHtml(z) {
        var zz = ZONES[z];
        var inside = Object.keys(placed).filter(function (p) { return placed[p] === z; });
        return '<button type="button" class="wsm-zone' + (inside.length ? ' has-piece' : '') + '" data-zone="' + z + '" style="left:' + zz.x + '%;top:' + zz.y + '%" aria-label="' + zz.name + (inside.length ? ', holds ' + inside.map(function (p) { return PIECES[p].name; }).join(', ') : '') + '">' +
          zoneArt(zz.art) + '<span class="wsm-zname">' + zz.name + '</span>' +
          (inside.length ? '<span class="wsm-inside">' + inside.map(function (p) { return pieceSvg(p); }).join('') + '</span>' : '') +
          '</button>';
      }
      function trayHtml() {
        if (!tray.length) return '<span class="wsm-done">✓ All equipment placed!</span>';
        return tray.map(function (id) {
          return '<button type="button" class="wsm-piece' + (selected === id ? ' is-on' : '') + '" data-piece="' + id + '" aria-pressed="' + (selected === id ? 'true' : 'false') + '" aria-label="' + PIECES[id].name + '">' +
            pieceSvg(id) + '<span class="wsm-pname">' + PIECES[id].name + '</span></button>';
        }).join('');
      }
      ctx.stage.innerHTML =
        '<div class="wsm-wrap">' +
          '<div class="wsm-head">' +
            '<span class="wsm-title">🏟️ World Sports Park</span>' +
            '<span class="wsm-count" id="wsmCount">Placed 0 / ' + round.pieces.length + '</span>' +
          '</div>' +
          '<div class="wsm-board" id="wsmBoard">' + parkSvg() + '<div class="wsm-zones" id="wsmZones">' + round.zones.map(zoneHtml).join('') + '</div></div>' +
          '<div class="wsm-tray" id="wsmTray" role="group" aria-label="Sports equipment">' + trayHtml() + '</div>' +
          '<p class="sr-status" id="wsmStatus" role="status">Tap a piece of equipment, then tap its arena zone.</p>' +
        '</div>';

      var zonesEl = document.getElementById('wsmZones');
      var trayEl = document.getElementById('wsmTray');
      var countEl = document.getElementById('wsmCount');
      var statusEl = document.getElementById('wsmStatus');

      function paint() {
        zonesEl.innerHTML = round.zones.map(zoneHtml).join('');
        trayEl.innerHTML = trayHtml();
        countEl.textContent = 'Placed ' + Object.keys(placed).length + ' / ' + round.pieces.length;
      }

      ctx.stage.addEventListener('click', function (ev) {
        if (solved || ctx.isLocked()) return;
        var t = ev.target;
        var pBtn = t.closest ? t.closest('.wsm-piece') : null;
        if (pBtn) {
          var id = pBtn.getAttribute('data-piece');
          selected = selected === id ? null : id;
          ctx.sfx('tap');
          paint();
          statusEl.textContent = selected ? PIECES[selected].name + ' picked up — which arena zone does it belong to?' : 'Tap a piece of equipment, then tap its arena zone.';
          return;
        }
        var zBtn = t.closest ? t.closest('.wsm-zone') : null;
        if (zBtn) {
          var z = zBtn.getAttribute('data-zone');
          if (!selected) { ctx.note('Pick a piece of equipment from the tray first, then tap its arena zone.'); return; }
          var p = PIECES[selected];
          if (p.zone !== z) {
            ctx.oops(p.clue + ' That zone is the ' + ZONES[z].name + ' — try another zone!');
            return;
          }
          placed[selected] = z;
          tray = tray.filter(function (x) { return x !== selected; });
          var done = PIECES[selected];
          selected = null;
          ctx.sfx('pop');
          paint();
          statusEl.textContent = '✓ ' + done.name + ' → ' + ZONES[z].name + '. ' + done.fact;
          if (tray.length === 0) {
            solved = true;
            ctx.sfx('correct');
            ctx.complete({ praise: 'All sports matched! 🏅', delay: 1400 });
          }
          return;
        }
      });

      paint();

      window.W4B_QA = {
        solution: function () {
          return round.pieces.map(function (p) { return { piece: p, zone: PIECES[p].zone }; });
        },
        state: function () { return { placed: Object.keys(placed), tray: tray.slice() }; }
      };
    }
  });
})();
