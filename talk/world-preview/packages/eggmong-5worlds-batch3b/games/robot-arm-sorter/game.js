/* ============================================================
   12 · Robot Arm Sorter — Future Lab
   Real mechanic: build a short program with Left / Right / Grab / Drop command
   buttons, then press ▶ Run and watch the 2D robot arm travel along the belt,
   grab each recycling box and drop it into its matching bin.
   Wrong moves only stop the run with a gentle hint (no penalty).
   ============================================================ */
(function () {
  'use strict';

  var TYPES = ['paper', 'plastic', 'metal', 'glass'];
  var BIN_LABEL = { paper: 'Paper', plastic: 'Plastic', metal: 'Metal', glass: 'Glass' };
  var ITEM_NAME = { paper: 'paper sheet', plastic: 'plastic bottle', metal: 'metal can', glass: 'glass jar' };
  var CMDS = {
    left: { label: '← Left', text: 'Left' },
    right: { label: 'Right →', text: 'Right' },
    grab: { label: '▲ Grab', text: 'Grab' },
    drop: { label: '▼ Drop', text: 'Drop' }
  };
  var SPEED = (typeof window.location !== 'undefined' && window.location.search.indexOf('qaspeed=1') !== -1) ? 0.12 : 1;
  function waitMs(ms) { return Math.max(8, Math.round(ms * SPEED)); }

  function otherPos(len, exclude, seed) {
    var avail = [];
    for (var i = 0; i < len; i++) if (exclude.indexOf(i) === -1) avail.push(i);
    return avail[((seed % avail.length) + avail.length) % avail.length];
  }

  function buildRound(band, idx) {
    var r = { qaId: 'ras-' + band + '-0' + (idx + 1), band: band };
    if (band === 'baby') {
      r.len = 4;
      var ip = 1 + (idx % 3);
      var ty = TYPES[idx % 4];
      r.items = [{ pos: ip, type: ty }];
      r.bins = [{ pos: otherPos(4, [ip], idx), type: ty }];
    } else if (band === 'kids') {
      r.len = 5;
      var kip = 1 + (idx % 3);
      var kty = TYPES[(idx + 1) % 4];
      var kb = otherPos(5, [kip], idx);
      r.items = [{ pos: kip, type: kty }];
      r.bins = [{ pos: kb, type: kty }, { pos: otherPos(5, [kip, kb], idx), type: TYPES[(idx + 2) % 4] }];
    } else if (band === 'junior') {
      r.len = 5;
      var p1 = 1 + (idx % 2), p2 = 3 + ((idx + 1) % 2);
      var t1 = TYPES[idx % 4], t2 = TYPES[(idx + 2) % 4];
      var b1 = otherPos(5, [p1, p2], idx), b2 = otherPos(5, [p1, p2, b1], idx + 1);
      r.items = [{ pos: p1, type: t1 }, { pos: p2, type: t2 }];
      r.bins = [{ pos: b1, type: t1 }, { pos: b2, type: t2 }];
    } else {
      r.len = 6;
      var q1 = 1 + (idx % 2), q2 = 4 + (idx % 2);
      var s1 = TYPES[idx % 4], s2 = TYPES[(idx + 2) % 4];
      var c1 = otherPos(6, [q1, q2], idx), c2 = otherPos(6, [q1, q2, c1], idx + 1);
      var dp = otherPos(6, [q1, q2, c1, c2], idx);
      r.items = [{ pos: q1, type: s1 }, { pos: q2, type: s2 }];
      r.bins = [{ pos: c1, type: s1 }, { pos: c2, type: s2 }, { pos: dp, type: TYPES[(idx + 1) % 4] }];
    }
    r.items.forEach(function (it) { it.name = ITEM_NAME[it.type]; });
    r.prompt = 'Program the robot arm: move to the ' + r.items[0].name + ', Grab it, move to its bin, and Drop it!';
    r.hint = 'Use ← Left / Right → to reach the box, press ▲ Grab, then move to the matching ' + BIN_LABEL[r.items[0].type] + ' bin and press ▼ Drop. Press ▶ Run to test.';
    return r;
  }

  var ROUNDS = {};
  ['baby', 'kids', 'junior', 'explorer'].forEach(function (b) {
    ROUNDS[b] = [];
    for (var i = 0; i < 5; i++) ROUNDS[b].push(buildRound(b, i));
  });

  function planCommands(round) {
    var cmds = [], pos = 0;
    var sorted = round.items.slice().sort(function (a, b) { return a.pos - b.pos; });
    sorted.forEach(function (it) {
      while (pos < it.pos) { cmds.push('right'); pos++; }
      while (pos > it.pos) { cmds.push('left'); pos--; }
      cmds.push('grab');
      var bin = null;
      for (var i = 0; i < round.bins.length; i++) if (round.bins[i].type === it.type) bin = round.bins[i];
      while (pos < bin.pos) { cmds.push('right'); pos++; }
      while (pos > bin.pos) { cmds.push('left'); pos--; }
      cmds.push('drop');
    });
    return cmds;
  }

  /* ---------- SVG art ---------- */
  function itemSvg(type) {
    var s = '<svg viewBox="0 0 48 48" class="ras-item-svg" aria-hidden="true">';
    if (type === 'paper') {
      s += '<rect x="10" y="7" width="28" height="34" rx="4" fill="#F4F8FD" stroke="#9FB7CE" stroke-width="2.4"/>' +
        '<path d="M15 15 H33 M15 22 H33 M15 29 H28" stroke="#9FB7CE" stroke-width="2.4" stroke-linecap="round"/>';
    } else if (type === 'plastic') {
      s += '<rect x="19" y="5" width="10" height="7" rx="2" fill="#4AA3DF"/>' +
        '<path d="M17 12 H31 L34 20 V38 a4 4 0 0 1 -4 4 H18 a4 4 0 0 1 -4 -4 V20 Z" fill="#CFEAFB" stroke="#4AA3DF" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<path d="M17 26 H31" stroke="#4AA3DF" stroke-width="2.4"/>';
    } else if (type === 'metal') {
      s += '<rect x="14" y="10" width="20" height="30" rx="5" fill="#E3E9EF" stroke="#8FA3B8" stroke-width="2.4"/>' +
        '<ellipse cx="24" cy="11" rx="10" ry="3.6" fill="#F4F8FD" stroke="#8FA3B8" stroke-width="2.2"/>' +
        '<path d="M14 22 Q24 27 34 22" fill="none" stroke="#8FA3B8" stroke-width="2.4"/>';
    } else {
      s += '<rect x="16" y="5" width="16" height="6" rx="2" fill="#B79BE8"/>' +
        '<path d="M14 12 Q24 8 34 12 L36 38 a4 4 0 0 1 -4 4 H16 a4 4 0 0 1 -4 -4 Z" fill="#E8E0FA" stroke="#9B7FD8" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<path d="M17 24 H31" stroke="#9B7FD8" stroke-width="2.4"/>';
    }
    return s + '</svg>';
  }
  function binSvg(type) {
    var col = { paper: '#4A8FD6', plastic: '#D9A400', metal: '#2E9E6B', glass: '#8367C7' }[type];
    return '<svg viewBox="0 0 48 40" aria-hidden="true">' +
      '<path d="M8 13 H40 L36 36 a3 3 0 0 1 -3 2.6 H15 a3 3 0 0 1 -3 -2.6 Z" fill="#FFFFFF" stroke="' + col + '" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<rect x="5" y="8" width="38" height="6" rx="3" fill="' + col + '"/>' +
      '<path d="M18 21 V32 M24 21 V32 M30 21 V32" stroke="' + col + '" stroke-width="2.2" stroke-linecap="round" opacity=".5"/></svg>';
  }
  function armSvg(carrying) {
    var s = '<svg viewBox="0 0 60 60" class="ras-arm-svg" aria-hidden="true">';
    s += '<rect x="6" y="46" width="20" height="12" rx="4" fill="#8FB4D6"/>';
    s += '<path d="M12 48 V14 Q12 8 18 8 H34" fill="none" stroke="#5B8DB8" stroke-width="6" stroke-linecap="round"/>';
    s += '<rect x="30" y="3" width="16" height="10" rx="4" fill="#FFD54F"/>';
    s += '<path d="M36 13 V22 M42 13 V22" stroke="#5B8DB8" stroke-width="4" stroke-linecap="round"/>';
    if (carrying) s += '<rect x="30" y="22" width="18" height="18" rx="4" fill="#FFFFFF" stroke="#FFB477" stroke-width="2.4"/>';
    s += '</svg>';
    return s;
  }

  window.W3BGame.boot({
    id: 'robot-arm-sorter', no: '12', world: 'future', title: 'Robot Arm Sorter',
    mascot: 'char-qumong.jpg', mascotName: 'Qumong',
    kicker: 'FUTURE LAB · ROBOT PROGRAMMING · RECYCLING',
    sub: 'Build a short command program — Left, Right, Grab, Drop — and run the robot arm to sort each box into its matching bin.',
    mascotLine: '“A robot only does what its program says! Plan each step, press Run, and watch how the arm moves.”',
    bandNotes: {
      baby: '4 belt spots · 1 box · 1 bin',
      kids: '5 spots · 1 box · 2 bins (1 is a decoy)',
      junior: '5 spots · 2 boxes · 2 bins',
      explorer: '6 spots · 2 boxes · 3 bins (1 decoy)'
    },
    howTo: [
      'Look at the box on the belt and find its matching bin color.',
      'Tap the command buttons to build your program: ← Left, Right →, ▲ Grab, ▼ Drop.',
      'Press ▶ Run to watch the arm follow your program step by step.',
      'If it stops, read the hint, change your program (⌫ Undo / Clear) and run again.'
    ],
    factNote: 'Recycling fact sheet: paper, plastic, metal and glass are each recycled in their own way — sorting them correctly helps factories turn them into new things.',
    badge: 'Sorting Coder',
    completeFact: function () { return 'A program is a list of steps in order. Robots follow each step exactly — so the order of Left, Grab, Right and Drop matters!'; },
    rounds: function (band) { return ROUNDS[band]; },
    render: function (ctx) {
      var round = ctx.round;
      var program = [];
      var pos = 0, carried = null;
      var items = round.items.map(function (it, i) { return { id: 'it' + i, pos: it.pos, type: it.type, name: it.name, sorted: false }; });
      var running = false, solved = false, activeIdx = -1;
      var timers = [];
      function later(fn, ms) { var t = window.setTimeout(fn, waitMs(ms)); timers.push(t); return t; }

      function binAt(p) {
        for (var i = 0; i < round.bins.length; i++) if (round.bins[i].pos === p) return round.bins[i];
        return null;
      }
      function itemAt(p) {
        for (var i = 0; i < items.length; i++) if (items[i].pos === p && !items[i].sorted && items[i].id !== (carried && carried.id)) return items[i];
        return null;
      }

      function beltHtml() {
        var h = '';
        for (var i = 0; i < round.len; i++) {
          var it = itemAt(i);
          var b = binAt(i);
          h += '<div class="ras-slot">' +
            '<div class="ras-armspace" data-armspace="' + i + '">' + (pos === i ? armSvg(!!carried) : '') + '</div>' +
            '<div class="ras-box' + (it ? ' has-item' : '') + '" data-box="' + i + '">' + (it ? itemSvg(it.type) : '') + '</div>' +
            '<div class="ras-bin' + (b ? ' is-' + b.type : ' is-empty') + '" data-bin="' + i + '">' + (b ? binSvg(b.type) + '<span>' + BIN_LABEL[b.type] + '</span>' : '<span>belt</span>') + '</div>' +
            '</div>';
        }
        return h;
      }
      function progHtml() {
        if (!program.length) return '<span class="ras-empty-prog">No commands yet — tap a button below.</span>';
        return program.map(function (c, i) {
          return '<span class="ras-cmd ras-cmd--' + c + (i === activeIdx ? ' is-active' : '') + '"><span class="ras-cmd-no">' + (i + 1) + '</span>' + CMDS[c].label + '</span>';
        }).join('');
      }

      ctx.stage.innerHTML =
        '<div class="ras-wrap">' +
          '<div class="ras-belt" id="rasBelt" role="group" aria-label="Conveyor belt">' + beltHtml() + '</div>' +
          '<p class="ras-prog-label">Your program</p>' +
          '<div class="ras-prog" id="rasProg">' + progHtml() + '</div>' +
          '<div class="ras-palette" role="group" aria-label="Program commands">' +
            '<button class="ras-pbtn" type="button" data-add="left" aria-label="Add Left command">← Left</button>' +
            '<button class="ras-pbtn" type="button" data-add="right" aria-label="Add Right command">Right →</button>' +
            '<button class="ras-pbtn" type="button" data-add="grab" aria-label="Add Grab command">▲ Grab</button>' +
            '<button class="ras-pbtn" type="button" data-add="drop" aria-label="Add Drop command">▼ Drop</button>' +
            '<button class="ras-pbtn ras-pbtn--ghost" type="button" id="undoArmBtn" aria-label="Undo last command">⌫ Undo</button>' +
            '<button class="ras-pbtn ras-pbtn--ghost" type="button" id="clearArmBtn" aria-label="Clear program">✖ Clear</button>' +
            '<button class="ras-pbtn ras-pbtn--run" type="button" id="runArmBtn" aria-label="Run the robot arm program">▶ Run</button>' +
          '</div>' +
          '<p class="sr-status" id="rasStatus" role="status"></p>' +
        '</div>';

      var beltEl = document.getElementById('rasBelt');
      var progEl = document.getElementById('rasProg');
      var statusEl = document.getElementById('rasStatus');
      var runBtn = document.getElementById('runArmBtn');

      function repaint() {
        beltEl.innerHTML = beltHtml();
        progEl.innerHTML = progHtml();
      }
      function setStatus(t) { statusEl.textContent = t; }

      function addCmd(c) {
        if (running || solved) return;
        if (program.length >= 20) { ctx.note('That is a long program! Try Clear and make it shorter.'); return; }
        program.push(c);
        ctx.sfx('tap');
        repaint();
        setStatus('Added ' + CMDS[c].text + '. Program length: ' + program.length + '.');
      }
      function resetArm() {
        pos = 0; carried = null; activeIdx = -1;
        items.forEach(function (it) { it.sorted = false; });
      }

      function failRun(msg) {
        running = false;
        ctx.unlock();
        activeIdx = -1;
        repaint();
        setStatus('The robot arm stopped.');
        ctx.oops(msg);
        later(function () {
          if (solved) return;
          resetArm();
          repaint();
          setStatus('Program reset — edit it and press ▶ Run again.');
        }, 900);
      }

      function winRun() {
        running = false; solved = true;
        activeIdx = -1;
        repaint();
        setStatus('All boxes sorted! ♻️');
        ctx.sfx('correct');
        ctx.complete({ praise: 'Perfectly sorted! ♻️', delay: 1000 });
      }

      function execStep(i) {
        if (i >= program.length) {
          running = false;
          ctx.unlock();
          var left = items.filter(function (it) { return !it.sorted; }).length;
          if (left === 0) { winRun(); return; }
          repaint();
          setStatus('Program finished, but ' + left + ' box' + (left === 1 ? '' : 'es') + ' still on the belt.');
          ctx.oops('The program ended before every box was sorted. Add more commands and run again.');
          later(function () {
            if (solved) return;
            resetArm(); repaint();
            setStatus('Program reset — edit it and press ▶ Run again.');
          }, 900);
          return;
        }
        activeIdx = i;
        var cmd = program[i];
        repaint();
        if (cmd === 'left' || cmd === 'right') {
          var d = cmd === 'left' ? -1 : 1;
          if (pos + d < 0 || pos + d >= round.len) {
            failRun('The arm reached the end of the belt. Check your Left / Right steps.');
            return;
          }
          pos += d;
          ctx.sfx('step');
          later(function () { execStep(i + 1); }, 380);
          return;
        }
        if (cmd === 'grab') {
          if (carried) { failRun('The arm is already holding a box. Drop it before you grab another one.'); return; }
          var it = itemAt(pos);
          if (!it) { failRun('There is no box at spot ' + (pos + 1) + ' to grab.'); return; }
          carried = it;
          ctx.sfx('pop');
          later(function () { execStep(i + 1); }, 380);
          return;
        }
        /* drop */
        if (!carried) { failRun('The arm is not holding anything to drop. Grab a box first.'); return; }
        var b = binAt(pos);
        if (!b) { failRun('There is no bin at spot ' + (pos + 1) + '. Move the box to its matching bin.'); return; }
        if (b.type !== carried.type) {
          failRun('Oops! The ' + carried.name + ' belongs in the ' + BIN_LABEL[carried.type] + ' bin, not the ' + BIN_LABEL[b.type] + ' bin.');
          return;
        }
        carried.sorted = true;
        carried = null;
        ctx.sfx('coin');
        later(function () { execStep(i + 1); }, 420);
      }

      function run() {
        if (running || solved) return;
        if (!program.length) {
          ctx.note('Your program is empty. Add commands first: move to the box, Grab, move to its bin, then Drop.');
          return;
        }
        running = true;
        ctx.lock();
        resetArm();
        repaint();
        setStatus('Running your program…');
        execStep(0);
      }

      ctx.stage.addEventListener('click', function (ev) {
        var addBtn = ev.target.closest ? ev.target.closest('[data-add]') : null;
        if (addBtn) { addCmd(addBtn.getAttribute('data-add')); return; }
        if (ev.target.closest && ev.target.closest('#undoArmBtn')) {
          if (running || solved) return;
          program.pop(); ctx.sfx('tap'); repaint(); setStatus('Removed the last command.');
          return;
        }
        if (ev.target.closest && ev.target.closest('#clearArmBtn')) {
          if (running || solved) return;
          program = []; ctx.sfx('slide'); repaint(); setStatus('Program cleared.');
          return;
        }
        if (ev.target.closest && ev.target.closest('#runArmBtn')) { run(); return; }
      });

      repaint();
      setStatus('Build your program with the command buttons, then press ▶ Run.');

      var solCommands = planCommands(round);
      window.W3B_QA = {
        solution: function () { return { commands: solCommands.slice(), len: round.len, items: round.items.length }; },
        programLength: function () { return program.length; }
      };
      void runBtn;
    }
  });
})();
