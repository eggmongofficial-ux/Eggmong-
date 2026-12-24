/* ============================================================
   11 · World Landmark Puzzle — Around the World
   Real mechanic: a landmark picture is cut into 4–12 square tiles and shuffled.
   Tap a tile in the tray, then tap the matching spot on the ghost board.
   Wrong spots only wiggle (no penalty). Completing the picture reveals a
   verified fact card about the landmark.
   ============================================================ */
(function () {
  'use strict';

  var LANDMARKS = {
    eiffel: {
      name: 'Eiffel Tower', place: 'Paris, France', icon: '🗼',
      fact: 'The Eiffel Tower was built for the 1889 World’s Fair. With its antenna it is about 330 m (1,083 ft) tall — once the tallest structure in the world.'
    },
    gyeongbokgung: {
      name: 'Gyeongbokgung Palace', place: 'Seoul, South Korea', icon: '🏯',
      fact: 'Gyeongbokgung was built in 1395 as the main royal palace of the Joseon Dynasty. Its name means “Palace of Great Blessing.” It is a protected national historic site in Seoul.'
    },
    liberty: {
      name: 'Statue of Liberty', place: 'New York Harbor, USA', icon: '🗽',
      fact: 'The Statue of Liberty was a gift from France, dedicated in 1886. It stands on Liberty Island and was the first thing many immigrants saw arriving in New York.'
    },
    pyramids: {
      name: 'Pyramids of Giza', place: 'Giza, Egypt', icon: '🏜️',
      fact: 'The Great Pyramid of Giza was built about 4,500 years ago as a tomb for the pharaoh Khufu. It is the only one of the Seven Wonders of the Ancient World still standing.'
    },
    machu: {
      name: 'Machu Picchu', place: 'Andes Mountains, Peru', icon: '⛰️',
      fact: 'Machu Picchu is a 15th-century Inca citadel high in the Andes Mountains, about 2,430 m (7,970 ft) above sea level. It is a UNESCO World Heritage site.'
    },
    opera: {
      name: 'Sydney Opera House', place: 'Sydney, Australia', icon: '🎭',
      fact: 'The Sydney Opera House opened in 1973. Its famous roof shells were designed by Danish architect Jørn Utzon, and it is a UNESCO World Heritage site.'
    }
  };
  var ORDER = ['eiffel', 'gyeongbokgung', 'liberty', 'pyramids', 'machu', 'opera'];
  var GRID = { baby: [2, 2], kids: [3, 2], junior: [3, 3], explorer: [4, 3] };

  function buildRound(band, idx) {
    var rot = { baby: 0, kids: 1, junior: 2, explorer: 3 }[band];
    var id = ORDER[(rot + idx) % ORDER.length];
    var g = GRID[band];
    return {
      qaId: 'wlp-' + band + '-0' + (idx + 1),
      id: id, cols: g[0], rows: g[1],
      prompt: 'A famous landmark is hiding! Put all ' + (g[0] * g[1]) + ' pieces in the right spots to reveal it.',
      hint: 'Look at the pale ghost picture on the board. Tap a piece in the tray, then tap the spot where that piece belongs.'
    };
  }

  var ROUNDS = {};
  ['baby', 'kids', 'junior', 'explorer'].forEach(function (b) {
    ROUNDS[b] = [];
    for (var i = 0; i < 5; i++) ROUNDS[b].push(buildRound(b, i));
  });

  function seededShuffle(arr, seed) {
    var a = arr.slice();
    var s = (seed >>> 0) || 1;
    function rnd() { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* ---------- landmark artwork (300 x 240 canvas, inline SVG) ---------- */
  function art(id) {
    var s = '';
    if (id === 'eiffel') {
      s += '<rect width="300" height="240" fill="#D6EDFF"/>';
      s += '<circle cx="248" cy="44" r="22" fill="#FFD54F"/>';
      s += '<ellipse cx="70" cy="50" rx="34" ry="13" fill="#FFFFFF"/><ellipse cx="94" cy="44" rx="20" ry="10" fill="#FFFFFF"/>';
      s += '<rect y="196" width="300" height="44" fill="#A9DCA9"/>';
      s += '<path d="M30 208 Q90 178 150 204 Q210 226 270 200 L300 240 L0 240 Z" fill="#8BCC92"/>';
      s += '<path d="M112 224 Q134 150 146 62 L154 62 Q166 150 188 224 L172 224 Q161 165 150 118 Q139 165 128 224 Z" fill="#A9774F"/>';
      s += '<rect x="122" y="150" width="56" height="10" rx="3" fill="#7C5433"/>';
      s += '<rect x="134" y="100" width="32" height="8" rx="3" fill="#7C5433"/>';
      s += '<rect x="146" y="30" width="8" height="34" rx="3" fill="#7C5433"/>';
      s += '<path d="M118 224 Q150 160 182 224" fill="none" stroke="#C99A6B" stroke-width="5"/>';
    } else if (id === 'gyeongbokgung') {
      s += '<rect width="300" height="240" fill="#FFE9C9"/>';
      s += '<circle cx="54" cy="48" r="20" fill="#FFD54F"/>';
      s += '<path d="M0 150 Q60 104 120 140 Q170 100 230 132 Q268 112 300 140 L300 200 L0 200 Z" fill="#BFD9C4"/>';
      s += '<rect y="196" width="300" height="44" fill="#D8CFB8"/>';
      s += '<rect x="46" y="164" width="208" height="20" rx="4" fill="#CFC6B2"/>';
      s += '<rect x="70" y="112" width="160" height="54" fill="#C0583E"/>';
      s += '<rect x="86" y="118" width="10" height="48" fill="#8C3D2B"/><rect x="122" y="118" width="10" height="48" fill="#8C3D2B"/><rect x="168" y="118" width="10" height="48" fill="#8C3D2B"/><rect x="204" y="118" width="10" height="48" fill="#8C3D2B"/>';
      s += '<rect x="138" y="126" width="24" height="40" rx="4" fill="#5A8D5A"/>';
      s += '<path d="M38 112 Q150 62 262 112 L242 124 Q150 88 58 124 Z" fill="#4E5A52"/>';
      s += '<path d="M96 92 Q150 66 204 92 L192 100 Q150 80 108 100 Z" fill="#5E6B62"/>';
      s += '<rect x="146" y="72" width="8" height="16" rx="2" fill="#4E5A52"/>';
      s += '<path d="M40 112 L30 124 M260 112 L270 124" stroke="#4E5A52" stroke-width="6" stroke-linecap="round"/>';
    } else if (id === 'liberty') {
      s += '<rect width="300" height="240" fill="#D6EDFF"/>';
      s += '<circle cx="52" cy="44" r="20" fill="#FFD54F"/>';
      s += '<ellipse cx="238" cy="54" rx="32" ry="12" fill="#FFFFFF"/>';
      s += '<rect y="198" width="300" height="42" fill="#8FD3F2"/>';
      s += '<ellipse cx="150" cy="212" rx="86" ry="20" fill="#A9DCA9"/>';
      s += '<rect x="118" y="156" width="64" height="52" rx="4" fill="#CFBFA6"/>';
      s += '<rect x="108" y="146" width="84" height="14" rx="4" fill="#B8A88E"/>';
      s += '<path d="M132 146 L128 88 Q150 74 172 88 L168 146 Z" fill="#79BFA8"/>';
      s += '<circle cx="150" cy="74" r="13" fill="#79BFA8"/>';
      s += '<path d="M138 66 L134 48 M142 62 L140 44 M150 60 L150 42 M158 62 L160 44 M162 66 L166 48" stroke="#79BFA8" stroke-width="4" stroke-linecap="round"/>';
      s += '<path d="M170 94 L186 58" stroke="#79BFA8" stroke-width="10" stroke-linecap="round"/>';
      s += '<circle cx="188" cy="50" r="9" fill="#FFD54F"/><circle cx="188" cy="42" r="5" fill="#FFB477"/>';
      s += '<rect x="120" y="102" width="13" height="28" rx="3" fill="#C9D6D0"/>';
      s += '<path d="M128 138 H152 M128 146 H148" stroke="#5E9E8A" stroke-width="3" stroke-linecap="round"/>';
    } else if (id === 'pyramids') {
      s += '<rect width="300" height="240" fill="#FFE6B8"/>';
      s += '<circle cx="242" cy="48" r="24" fill="#FFB477"/>';
      s += '<rect y="186" width="300" height="54" fill="#EBCB8E"/>';
      s += '<path d="M60 200 L210 200 L135 84 Z" fill="#E0B96E"/>';
      s += '<path d="M135 84 L210 200 L162 200 Z" fill="#C99E55"/>';
      s += '<path d="M198 200 L268 200 L233 140 Z" fill="#E6C27C"/>';
      s += '<path d="M233 140 L268 200 L248 200 Z" fill="#CFA65F"/>';
      s += '<path d="M18 202 L82 202 L50 146 Z" fill="#E6C27C"/>';
      s += '<path d="M50 146 L82 202 L64 202 Z" fill="#CFA65F"/>';
      s += '<path d="M126 118 L144 118 M118 146 L152 146 M108 176 L162 176" stroke="#C7934A" stroke-width="2.4" opacity=".6"/>';
      s += '<path d="M16 206 Q60 196 104 206 Q150 216 196 206 Q240 196 286 206" fill="none" stroke="#D9B673" stroke-width="4" stroke-linecap="round"/>';
    } else if (id === 'machu') {
      s += '<rect width="300" height="240" fill="#D6EDFF"/>';
      s += '<ellipse cx="58" cy="46" rx="30" ry="12" fill="#FFFFFF"/>';
      s += '<path d="M0 130 Q54 70 112 116 Q150 60 200 108 Q248 66 300 118 L300 240 L0 240 Z" fill="#8CC47F"/>';
      s += '<path d="M0 150 Q70 112 140 146 Q210 110 300 150 L300 240 L0 240 Z" fill="#6FAF6B"/>';
      s += '<path d="M46 206 L86 186 L126 206 L166 186 L206 206 L246 186 L280 204 L280 230 L46 230 Z" fill="#C9C2A8"/>';
      s += '<path d="M56 206 L86 190 L116 206 M136 206 L166 190 L196 206 M216 206 L246 190 L270 204" fill="none" stroke="#9F9A7F" stroke-width="3" stroke-linecap="round"/>';
      s += '<rect x="94" y="150" width="44" height="26" fill="#BDB59A"/><path d="M88 152 L116 134 L144 152 Z" fill="#A79F83"/>';
      s += '<rect x="168" y="158" width="36" height="22" fill="#BDB59A"/><path d="M162 160 L186 144 L210 160 Z" fill="#A79F83"/>';
      s += '<rect x="104" y="160" width="8" height="12" fill="#7E7760"/><rect x="122" y="160" width="8" height="12" fill="#7E7760"/>';
      s += '<rect x="178" y="166" width="7" height="10" fill="#7E7760"/>';
      s += '<path d="M24 214 Q14 190 30 174 M30 214 Q28 190 44 180 M270 214 Q282 192 266 176" fill="none" stroke="#4E8F55" stroke-width="5" stroke-linecap="round"/>';
    } else {
      s += '<rect width="300" height="240" fill="#D6EDFF"/>';
      s += '<circle cx="54" cy="44" r="20" fill="#FFD54F"/>';
      s += '<ellipse cx="244" cy="50" rx="30" ry="12" fill="#FFFFFF"/>';
      s += '<rect y="176" width="300" height="64" fill="#7CC6F2"/>';
      s += '<path d="M20 196 Q70 184 120 196 M180 210 Q240 198 286 210" fill="none" stroke="#A9DDF8" stroke-width="5" stroke-linecap="round"/>';
      s += '<rect x="58" y="156" width="184" height="26" rx="5" fill="#E8E2D4"/>';
      s += '<path d="M72 156 Q92 70 142 108 Q120 124 116 156 Z" fill="#FFFFFF" stroke="#D7E3EF" stroke-width="3"/>';
      s += '<path d="M126 156 Q150 58 202 104 Q176 122 170 156 Z" fill="#FFFFFF" stroke="#D7E3EF" stroke-width="3"/>';
      s += '<path d="M176 156 Q200 86 242 118 Q220 132 216 156 Z" fill="#FFFFFF" stroke="#D7E3EF" stroke-width="3"/>';
      s += '<path d="M104 150 Q132 106 168 146 M150 148 Q176 100 212 140" fill="none" stroke="#D7E3EF" stroke-width="2.4"/>';
      s += '<rect x="128" y="162" width="18" height="16" rx="2" fill="#B8C8DA"/><rect x="160" y="162" width="18" height="16" rx="2" fill="#B8C8DA"/>';
    }
    return s;
  }

  function tileSvg(id, cols, rows, i, cls) {
    var tw = 300 / cols, th = 240 / rows;
    var c = i % cols, r = Math.floor(i / cols);
    return '<svg viewBox="' + (c * tw).toFixed(2) + ' ' + (r * th).toFixed(2) + ' ' + tw.toFixed(2) + ' ' + th.toFixed(2) + '" preserveAspectRatio="xMidYMid slice"' + (cls ? ' class="' + cls + '"' : '') + ' aria-hidden="true">' + art(id) + '</svg>';
  }

  window.W3BGame.boot({
    id: 'world-landmark-puzzle', no: '11', world: 'world', title: 'World Landmark Puzzle',
    mascot: 'char-raramong.jpg', mascotName: 'Raramong',
    kicker: 'AROUND THE WORLD · LANDMARKS · WORLD HERITAGE',
    sub: 'Piece together six famous landmarks from around the world and unlock a true fact card for each one.',
    mascotLine: '“Every landmark has a story! Put the picture back together and I’ll tell you something amazing about it.”',
    bandNotes: {
      baby: '2×2 puzzle · 4 pieces',
      kids: '3×2 puzzle · 6 pieces',
      junior: '3×3 puzzle · 9 pieces',
      explorer: '4×3 puzzle · 12 pieces'
    },
    howTo: [
      'Look at the pale ghost picture on the board — that is the finished landmark.',
      'Tap a piece in the tray to pick it up.',
      'Tap the spot on the board where the piece belongs. If it does not fit, try another spot.',
      'When the picture is complete, read the fact card and tap “Next landmark”.'
    ],
    factNote: 'Landmark fact: UNESCO’s World Heritage List names places of special cultural or natural importance — Machu Picchu, the Pyramids of Giza and the Sydney Opera House are UNESCO World Heritage sites, and Gyeongbokgung is a protected national historic site in Korea.',
    badge: 'Landmark Restorer',
    completeFact: function () { return 'The Eiffel Tower (Paris), the Great Pyramid (Giza), Machu Picchu (Peru), the Statue of Liberty (New York), Gyeongbokgung (Seoul) and the Sydney Opera House (Australia) are landmarks on five continents.'; },
    rounds: function (band) { return ROUNDS[band]; },
    render: function (ctx) {
      var round = ctx.round;
      var lm = LANDMARKS[round.id];
      var total = round.cols * round.rows;
      var trayOrder = seededShuffle((function () { var a = []; for (var i = 0; i < total; i++) a.push(i); return a; })(), 7700 + round.qaId.length * 31 + round.cols * 7 + round.rows);
      var placed = {};  /* slot index -> piece index */
      var used = {};    /* piece index -> true */
      var selected = null;
      var solved = false;

      function boardHtml() {
        var h = '';
        for (var i = 0; i < total; i++) {
          var filled = Object.prototype.hasOwnProperty.call(placed, i);
          h += '<button class="wlp-slot' + (filled ? ' is-filled' : '') + '" type="button" data-slot="' + i + '" aria-label="Board spot ' + (i + 1) + (filled ? ', filled' : ', empty') + '">' +
            (filled ? tileSvg(round.id, round.cols, round.rows, placed[i]) : '<span class="wlp-ghost">' + tileSvg(round.id, round.cols, round.rows, i) + '</span><span class="wlp-slot-no">' + (i + 1) + '</span>') +
            '</button>';
        }
        return h;
      }
      function trayHtml() {
        return trayOrder.map(function (i) {
          return '<button class="wlp-piece' + (selected === i ? ' is-sel' : '') + (used[i] ? ' is-used' : '') + '" type="button" data-piece="' + i + '" aria-label="Puzzle piece ' + (i + 1) + '">' + tileSvg(round.id, round.cols, round.rows, i) + '</button>';
        }).join('');
      }

      ctx.stage.innerHTML =
        '<div class="wlp-wrap">' +
          '<p class="wlp-title" id="wlpTitle">🧩 Mystery landmark — ' + total + ' pieces</p>' +
          '<div class="wlp-board" id="wlpBoard" role="group" aria-label="Puzzle board" style="--cols:' + round.cols + '">' + boardHtml() + '</div>' +
          '<div class="wlp-tray" id="wlpTray" role="group" aria-label="Puzzle pieces" style="--traycols:' + round.cols + '">' + trayHtml() + '</div>' +
          '<div id="wlpFact"></div>' +
          '<p class="sr-status" id="wlpStatus" role="status"></p>' +
        '</div>';

      var boardEl = document.getElementById('wlpBoard');
      var trayEl = document.getElementById('wlpTray');
      var factEl = document.getElementById('wlpFact');
      var statusEl = document.getElementById('wlpStatus');
      var titleEl = document.getElementById('wlpTitle');

      function repaint() {
        boardEl.innerHTML = boardHtml();
        trayEl.innerHTML = trayHtml();
      }

      function showFact() {
        solved = true;
        titleEl.textContent = lm.icon + ' ' + lm.name;
        factEl.innerHTML =
          '<div class="wlp-fact" id="wlpFactCard">' +
            '<h3>' + lm.icon + ' ' + lm.name + '</h3>' +
            '<p class="wlp-where">📍 ' + lm.place + '</p>' +
            '<p>' + lm.fact + '</p>' +
            '<button class="btn-gold" type="button" id="nextLandmarkBtn">Next landmark →</button>' +
          '</div>';
        statusEl.textContent = 'Puzzle complete! Read the fact card, then go to the next landmark.';
        ctx.sfx('correct');
        ctx.say(lm.name + '. ' + lm.fact);
        var next = document.getElementById('nextLandmarkBtn');
        if (next) next.addEventListener('click', function () {
          ctx.sfx('tap');
          ctx.complete({ praise: lm.name + ' complete! ' + lm.icon, delay: 900 });
        });
      }

      ctx.stage.addEventListener('click', function (ev) {
        if (solved || ctx.isLocked()) return;
        var pieceBtn = ev.target.closest ? ev.target.closest('.wlp-piece') : null;
        if (pieceBtn) {
          var pi = parseInt(pieceBtn.getAttribute('data-piece'), 10);
          if (used[pi]) return;
          selected = pi;
          ctx.sfx('tap');
          repaint();
          statusEl.textContent = 'Piece picked up. Now tap the spot where it belongs.';
          return;
        }
        var slotBtn = ev.target.closest ? ev.target.closest('.wlp-slot') : null;
        if (slotBtn) {
          var si = parseInt(slotBtn.getAttribute('data-slot'), 10);
          if (Object.prototype.hasOwnProperty.call(placed, si)) {
            ctx.note('That spot is already filled. Pick another spot.');
            return;
          }
          if (selected === null) {
            ctx.note('Tap a puzzle piece in the tray first, then tap its spot on the board.');
            return;
          }
          if (selected !== si) {
            slotBtn.classList.add('is-bad');
            window.setTimeout(function () { slotBtn.classList.remove('is-bad'); }, 420);
            ctx.oops('That piece does not fit here. Look at the ghost picture and try another spot.');
            return;
          }
          placed[si] = selected;
          used[selected] = true;
          selected = null;
          ctx.sfx('pop');
          repaint();
          statusEl.textContent = 'Snap! ' + Object.keys(placed).length + ' of ' + total + ' pieces placed.';
          if (Object.keys(placed).length === total) showFact();
          return;
        }
      });

      statusEl.textContent = 'Tap a piece in the tray, then tap its spot on the board.';

      window.W3B_QA = {
        solution: function () {
          var pieces = [];
          for (var i = 0; i < total; i++) pieces.push({ piece: i, slot: i });
          return { pieces: pieces, total: total };
        },
        placedCount: function () { return Object.keys(placed).length; }
      };
    }
  });
})();
