/* ============================================================
   10 · Festival Lantern Maker — Around the World
   Real mechanic: a festival lantern / lamp / piñata / banner / mask canvas
   shows a model pattern on its LEFT half. Pick a colour and fill the RIGHT
   half so it mirrors the left (symmetry). Every correct cell locks in; a wrong
   colour only shakes. When the mirror is complete the festival item lights up
   and a festival card appears. No timer, no penalty.
   ============================================================ */
(function () {
  'use strict';

  var COLORS = {
    gold: { name: 'Gold', hex: '#FFD54F' },
    red: { name: 'Red', hex: '#FF7A6B' },
    teal: { name: 'Teal', hex: '#4FC3A1' },
    blue: { name: 'Blue', hex: '#64B5F6' },
    purple: { name: 'Purple', hex: '#B6A0F5' },
    pink: { name: 'Pink', hex: '#FF91B5' },
    orange: { name: 'Orange', hex: '#FFB477' }
  };

  var FESTIVALS = {
    seollal: {
      name: 'Seollal Lantern', item: 'Cheongsachorong lantern', place: 'South Korea', when: 'Seollal — Korean Lunar New Year (Jan–Feb)',
      meaning: 'Families hang red-and-blue silk lanterns at New Year, visit elders and share rice-cake soup.',
      palette: ['red', 'gold', 'teal'], shape: 'lantern',
      pattern: function (r, cc) { return cc === 0 ? 'gold' : (r % 2 === 0 ? 'red' : 'teal'); }
    },
    diwali: {
      name: 'Diwali Diya', item: 'Diya oil lamp', place: 'India', when: 'Diwali — Festival of Lights (Oct–Nov)',
      meaning: 'Small clay lamps filled with oil are lit to welcome light and goodness; families share sweets and decorate with rangoli.',
      palette: ['orange', 'gold', 'purple'], shape: 'diya',
      pattern: function (r, cc) { return cc === 0 ? 'gold' : (r % 2 === 0 ? 'orange' : 'purple'); }
    },
    posadas: {
      name: 'Piñata', item: 'Piñata', place: 'Mexico', when: 'Las Posadas (December)',
      meaning: 'At Christmas posadas, children break a decorated piñata filled with sweets and fruit while everyone sings.',
      palette: ['pink', 'gold', 'teal', 'purple'], shape: 'pinata',
      pattern: function (r, cc) { return (r % 2 === 0) ? (cc % 2 === 0 ? 'pink' : 'gold') : (cc % 2 === 0 ? 'teal' : 'purple'); }
    },
    papel: {
      name: 'Papel Picado', item: 'Papel picado banner', place: 'Mexico', when: 'Día de los Muertos & other fiestas (Nov 1–2)',
      meaning: 'Thin coloured paper is cut with scissors or chisels into banners with holes, hanging in the streets and at home.',
      palette: ['purple', 'pink', 'teal', 'gold'], shape: 'banner',
      pattern: function (r, cc, rows) { if (r === 0 || r === rows - 1) return cc === 0 ? 'gold' : (cc % 2 === 0 ? 'teal' : 'pink'); return (r + cc) % 2 === 0 ? 'purple' : 'pink'; }
    },
    carnival: {
      name: 'Carnival Mask', item: 'Carnival mask', place: 'Brazil', when: 'Carnival (February)',
      meaning: 'During Brazil’s carnival people wear bright masks and costumes, dance samba and parade together.',
      palette: ['purple', 'gold', 'teal', 'pink'], shape: 'mask',
      pattern: function (r, cc) { return cc === 0 ? (r % 2 === 0 ? 'purple' : 'pink') : ((r + cc) % 2 === 0 ? 'gold' : 'teal'); }
    },
    yipeng: {
      name: 'Sky Lantern', item: 'Yi Peng sky lantern', place: 'Thailand', when: 'Loi Krathong / Yi Peng (November)',
      meaning: 'At the Yi Peng festival in northern Thailand, people release glowing sky lanterns into the night sky.',
      palette: ['orange', 'gold', 'blue'], shape: 'skylamp',
      pattern: function (r, cc) { return r === 0 ? 'gold' : (cc % 2 === 0 ? 'orange' : 'blue'); }
    }
  };

  var SPEC = {
    baby: { rows: 2, cols: 4, seq: ['seollal', 'diwali', 'posadas', 'carnival', 'papel'] },
    kids: { rows: 3, cols: 4, seq: ['diwali', 'seollal', 'papel', 'carnival', 'yipeng'] },
    junior: { rows: 4, cols: 6, seq: ['papel', 'posadas', 'yipeng', 'diwali', 'seollal'] },
    explorer: { rows: 4, cols: 6, seq: ['carnival', 'yipeng', 'papel', 'posadas', 'seollal'] }
  };

  function makeRound(band, i) {
    var spec = SPEC[band];
    var fid = spec.seq[i];
    var f = FESTIVALS[fid];
    var rows = spec.rows, cols = spec.cols, half = cols / 2;
    var matrix = [];
    for (var r = 0; r < rows; r++) {
      matrix.push([]);
      for (var c = 0; c < cols; c++) {
        var cc = Math.min(c, cols - 1 - c);
        matrix[r].push(f.pattern(r, cc, rows));
      }
    }
    var used = {};
    matrix.forEach(function (row) { row.forEach(function (c) { used[c] = true; }); });
    var usedColors = f.palette.filter(function (c) { return used[c]; });
    return {
      qaId: 'flm-' + band + '-0' + (i + 1),
      festival: fid, rows: rows, cols: cols, half: half, matrix: matrix, palette: usedColors,
      prompt: f.name + '! Copy the pattern by mirror: fill the right half so it matches the left half.',
      hint: 'Look at the mirror twin on the left: each square on the right gets the SAME colour as its twin across the middle. ' + f.name + ' is from ' + f.place + '.'
    };
  }

  var ROUNDS = {};
  Object.keys(SPEC).forEach(function (band) {
    ROUNDS[band] = [];
    for (var i = 0; i < 5; i++) ROUNDS[band].push(makeRound(band, i));
  });

  /* ---------- festival shape artwork ---------- */
  function shapeSvg(kind) {
    var s = '<svg viewBox="0 0 320 130" class="flm-shape-svg" aria-hidden="true">';
    if (kind === 'lantern') s += '<rect x="8" y="8" width="304" height="114" rx="24" fill="#FFF6EA"/><rect x="132" y="14" width="56" height="8" rx="4" fill="#C98B5A"/><path d="M110 34c0-14 100-14 100 0v50c0 14-100 14-100 0z" fill="#FF7A6B"/><path d="M160 22v74" stroke="#FFD54F" stroke-width="4"/><ellipse cx="110" cy="58" rx="10" ry="26" fill="#FFD54F"/><ellipse cx="210" cy="58" rx="10" ry="26" fill="#FFD54F"/><rect x="150" y="96" width="20" height="8" rx="4" fill="#C98B5A"/><path d="M160 104v14M154 110v8M166 110v8" stroke="#FF91B5" stroke-width="4" stroke-linecap="round"/>';
    else if (kind === 'diya') s += '<rect x="8" y="8" width="304" height="114" rx="24" fill="#FFF6EA"/><path d="M86 78c20 26 128 26 148 0-16 14-132 14-148 0z" fill="#E0A974"/><path d="M78 76h164c-8 28-164 28-164 0z" fill="#C98B5A"/><path d="M160 20c14 16 22 26 22 36a22 22 0 0 1-44 0c0-10 8-20 22-36z" fill="#FFB477"/><path d="M160 40c7 8 11 14 11 20a11 11 0 0 1-22 0c0-6 4-12 11-20z" fill="#FFD54F"/>';
    else if (kind === 'pinata') s += '<rect x="8" y="8" width="304" height="114" rx="24" fill="#FFF1E0"/><rect x="96" y="36" width="128" height="52" rx="22" fill="#FF91B5"/><rect x="112" y="24" width="20" height="24" rx="8" fill="#B6A0F5"/><rect x="86" y="84" width="18" height="26" rx="6" fill="#FFD54F"/><rect x="216" y="84" width="18" height="26" rx="6" fill="#FFD54F"/><g fill="#FFD54F"><circle cx="140" cy="54" r="5"/><circle cx="160" cy="62" r="5"/><circle cx="180" cy="54" r="5"/><circle cx="160" cy="44" r="5"/></g><path d="M224 36l16 10-2 16" stroke="#C98B5A" stroke-width="5" fill="none" stroke-linecap="round"/>';
    else if (kind === 'banner') s += '<rect x="8" y="8" width="304" height="114" rx="24" fill="#F5F0FF"/><path d="M28 20c30 14 64 14 90 0l-8 60c-24 14-52 14-74 0z" fill="#FF91B5"/><path d="M128 20c30 14 64 14 90 0l-8 60c-24 14-52 14-74 0z" fill="#4FC3A1"/><path d="M228 20c26 12 48 12 66 0l-8 60c-20 12-38 12-50 0z" fill="#B6A0F5"/><g fill="#FFFFFF"><circle cx="72" cy="46" r="6"/><circle cx="172" cy="46" r="6"/><circle cx="262" cy="46" r="6"/><circle cx="72" cy="62" r="4"/><circle cx="172" cy="62" r="4"/></g>';
    else if (kind === 'mask') s += '<rect x="8" y="8" width="304" height="114" rx="24" fill="#F5F0FF"/><path d="M60 30c0-14 200-14 200 0 0 44-30 78-100 78S60 74 60 30z" fill="#B6A0F5"/><ellipse cx="118" cy="54" rx="24" ry="16" fill="#FFF6EA"/><ellipse cx="202" cy="54" rx="24" ry="16" fill="#FFF6EA"/><path d="M150 88c8 8 12 8 20 0" stroke="#FFD54F" stroke-width="5" fill="none" stroke-linecap="round"/><g fill="#FFD54F"><circle cx="160" cy="26" r="7"/><circle cx="88" cy="30" r="5"/><circle cx="232" cy="30" r="5"/></g>';
    else s += '<rect x="8" y="8" width="304" height="114" rx="24" fill="#EEF4FF"/><path d="M104 30c0-8 112-8 112 0v60c0 10-112 10-112 0z" fill="#FFB477"/><path d="M104 30c0 8 112 8 112 0" stroke="#FFD54F" stroke-width="6" fill="none"/><rect x="150" y="96" width="20" height="8" rx="4" fill="#C98B5A"/><path d="M160 104c4 8 2 14 0 18-2-4-4-10 0-18z" fill="#FFD54F"/><g fill="#FFF6EA"><circle cx="236" cy="30" r="3"/><circle cx="262" cy="52" r="3"/><circle cx="64" cy="36" r="3"/><circle cx="86" cy="74" r="2.5"/></g>';
    return s + '</svg>';
  }

  window.W5BGame.boot({
    id: 'festival-lantern-maker', no: '10', world: 'world', title: 'Festival Lantern Maker',
    mascot: 'char-jjamong.jpg', mascotName: 'Jjamong',
    kicker: 'AROUND THE WORLD · FESTIVALS · MIRROR PATTERNS',
    sub: 'Decorate a festival lantern, lamp, piñata, banner or mask: mirror the model pattern from the left half onto the right half, then light it up.',
    mascotLine: '“Festivals light up the world! Copy the pattern on the left half onto the right half — a mirror pattern is the same on both sides.”',
    bandNotes: {
      baby: '2×4 squares · 3 colours',
      kids: '3×4 squares · 3–4 colours',
      junior: '4×6 squares · 4 colours',
      explorer: '4×6 squares · 4 colours · trickier patterns'
    },
    howTo: [
      'Look at the left half of the canvas: it shows the model pattern.',
      'Pick a colour below, then tap a square on the blank right half. It must match its mirror twin on the left.',
      'A correct square locks in. A wrong colour only shakes — look at the mirror twin and try again.',
      'When the right half mirrors the left half, your festival item lights up and you can read its festival card.'
    ],
    factNote: 'Festival fact: light, colour and pattern are shared across cultures — Korean lanterns, Indian diyas, Mexican piñatas and banners, Brazilian masks and Thai sky lanterns.',
    badge: 'Festival Lantern Maker',
    completeFact: function () { return 'A mirror pattern (line symmetry) is the same on both sides of a middle line — you just made one on a festival lantern!'; },
    rounds: function (band) { return ROUNDS[band]; },
    render: function (ctx) {
      var round = ctx.round;
      var f = FESTIVALS[round.festival];
      var filled = {};
      var color = round.palette[0];
      var solved = false;

      ctx.stage.innerHTML =
        '<div class="flm-wrap">' +
          '<div class="flm-scene">' +
            '<div class="flm-shape" id="flmShape">' + shapeSvg(f.shape) + '</div>' +
            '<div class="flm-grid" id="flmGrid" style="--cols:' + round.cols + '" aria-label="Pattern canvas ' + round.rows + ' rows by ' + round.cols + ' columns"></div>' +
          '</div>' +
          '<div class="flm-palette" id="flmPalette" role="group" aria-label="Colours"></div>' +
          '<p class="flm-status" id="flmStatus" role="status"></p>' +
          '<div class="flm-card" id="flmCard" hidden></div>' +
        '</div>';

      var gridEl = document.getElementById('flmGrid');
      var palEl = document.getElementById('flmPalette');
      var statusEl = document.getElementById('flmStatus');
      var cardEl = document.getElementById('flmCard');

      function cellHtml(r, c) {
        var isLeft = c < round.half;
        var expected = round.matrix[r][c];
        var key = r + ',' + c;
        if (isLeft) {
          return '<div class="flm-cell is-model" role="img" aria-label="Model colour ' + COLORS[expected].name + '" style="background:' + COLORS[expected].hex + '"></div>';
        }
        var have = filled[key];
        if (have) {
          return '<div class="flm-cell is-filled anim-pop" role="img" data-cell="' + r + ',' + c + '" aria-label="Mirror square, filled ' + COLORS[have].name + '" style="background:' + COLORS[have].hex + '"></div>';
        }
        return '<button class="flm-cell is-blank" type="button" data-cell="' + r + ',' + c + '" aria-label="Blank mirror square, row ' + (r + 1) + ' column ' + (c + 1) + '">＋</button>';
      }

      function renderGrid() {
        var html = '';
        for (var r = 0; r < round.rows; r++) {
          for (var c = 0; c < round.cols; c++) html += cellHtml(r, c);
        }
        gridEl.innerHTML = html;
        Array.prototype.forEach.call(gridEl.querySelectorAll('button.flm-cell'), function (b) {
          b.addEventListener('click', function () {
            if (solved) return;
            var p = b.getAttribute('data-cell').split(',');
            tapCell(parseInt(p[0], 10), parseInt(p[1], 10), b);
          });
        });
      }

      function renderPalette() {
        var html = '';
        round.palette.forEach(function (id) {
          html += '<button class="flm-color' + (color === id ? ' is-on' : '') + '" type="button" data-color="' + id + '" aria-pressed="' + (color === id ? 'true' : 'false') + '" aria-label="' + COLORS[id].name + '">' +
            '<span class="flm-swatch" style="background:' + COLORS[id].hex + '" aria-hidden="true"></span><span class="flm-color-name">' + COLORS[id].name + '</span></button>';
        });
        palEl.innerHTML = html;
        Array.prototype.forEach.call(palEl.querySelectorAll('.flm-color'), function (b) {
          b.addEventListener('click', function () {
            if (solved) return;
            color = b.getAttribute('data-color');
            ctx.sfx('tap');
            renderPalette();
          });
        });
      }

      function tapCell(r, c, btn) {
        var expected = round.matrix[r][c];
        if (color === expected) {
          filled[r + ',' + c] = color;
          ctx.sfx('pop');
          renderGrid();
          var total = 0, done = 0;
          for (var rr = 0; rr < round.rows; rr++) for (var cc = round.half; cc < round.cols; cc++) { total++; if (filled[rr + ',' + cc]) done++; }
          statusEl.textContent = done + ' / ' + total + ' mirror squares done';
          if (done === total) finish();
        } else {
          btn.classList.add('is-bad');
          var el = btn;
          ctx.later(function () { if (el) el.classList.remove('is-bad'); }, 420);
          var twin = COLORS[expected].name;
          ctx.oops('Look at the mirror twin across the middle — it is ' + twin + '. Tap the ' + twin + ' colour, then this square!');
        }
      }

      function finish() {
        solved = true;
        document.getElementById('flmShape').classList.add('is-lit');
        statusEl.textContent = '✨ The ' + f.item + ' lit up!';
        ctx.stage.classList.add('is-done');
        ctx.sfx('correct');
        cardEl.hidden = false;
        cardEl.innerHTML =
          '<p class="flm-card-kicker">✨ ' + ctx.esc(f.name) + ' · ' + ctx.esc(f.place) + '</p>' +
          '<p class="flm-card-when">When: ' + ctx.esc(f.when) + '</p>' +
          '<p class="flm-card-fact">💡 ' + ctx.esc(f.meaning) + '</p>' +
          '<div class="flm-card-actions">' +
            '<button class="ctrl-btn ctrl-btn--primary" type="button" id="nextFestivalBtn">' + (ctx.roundNo + 1 < ctx.total ? 'Next festival ▶' : 'Finish festival ▶') + '</button>' +
          '</div>';
        document.getElementById('nextFestivalBtn').addEventListener('click', function () {
          ctx.complete({ praise: f.name + ' lit up! ✨', delay: 500 });
        });
        cardEl.scrollIntoView({ block: 'nearest' });
      }

      renderGrid(); renderPalette();

      window.W5_QA = {
        solution: function () {
          var out = [];
          for (var r = 0; r < round.rows; r++) {
            for (var c = round.half; c < round.cols; c++) out.push({ r: r, c: c, color: round.matrix[r][c] });
          }
          return out;
        }
      };
    }
  });
})();
