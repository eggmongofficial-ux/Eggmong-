/* EGGMONG 5 Worlds Batch 2A · 10 Brain World — Odd-One-Out Rule Lab
   Mechanic: sort with rule scanners (colour / shape / size), tap the odd one out,
   then scan the rule that shows the difference. */
(function () {
  'use strict';
  var EGG = window.EGG5W2A;
  var esc = EGG.esc;

  var COLORS = [
    { id: 'red', ko: 'Red', hue: '#FF8A80' },
    { id: 'blue', ko: 'Blue', hue: '#64B5F6' },
    { id: 'yellow', ko: 'Yellow', hue: '#FFD54F' },
    { id: 'green', ko: 'Green', hue: '#75DCC1' },
    { id: 'purple', ko: 'Purple', hue: '#B6A0F5' }
  ];
  var SHAPES = [
    { id: 'circle', ko: 'Circle', d: 'M50 14 A36 36 0 1 0 50 86 A36 36 0 1 0 50 14 Z' },
    { id: 'square', ko: 'Square', d: 'M16 16 H84 V84 H16 Z' },
    { id: 'triangle', ko: 'Triangle', d: 'M50 12 L88 84 H12 Z' },
    { id: 'star', ko: 'Star', d: 'M50 8 L62 38 L94 40 L70 60 L78 92 L50 74 L22 92 L30 60 L6 40 L38 38 Z' },
    { id: 'heart', ko: 'Heart', d: 'M50 88 C20 66 8 48 8 32 C8 18 20 10 32 10 C40 10 47 14 50 22 C53 14 60 10 68 10 C80 10 92 18 92 32 C92 48 80 66 50 88 Z' }
  ];
  var SIZES = [
    { id: 'big', ko: 'Big', px: 56 },
    { id: 'small', ko: 'Small', px: 34 }
  ];

  function colorOf(id) { return COLORS.filter(function (c) { return c.id === id; })[0]; }
  function shapeOf(id) { return SHAPES.filter(function (s) { return s.id === id; })[0]; }
  function sizeOf(id) { return SIZES.filter(function (s) { return s.id === id; })[0]; }

  function obj(shape, color, size) { return { shape: shape, color: color, size: size }; }

  var TASKS = {
    baby: [
      { objects: [obj('circle', 'red', 'big'), obj('circle', 'red', 'big'), obj('circle', 'blue', 'big')], rule: 'color', odd: 2 },
      { objects: [obj('square', 'yellow', 'big'), obj('square', 'green', 'big'), obj('square', 'yellow', 'big')], rule: 'color', odd: 1 },
      { objects: [obj('triangle', 'purple', 'big'), obj('triangle', 'purple', 'big'), obj('triangle', 'blue', 'big')], rule: 'color', odd: 2 },
      { objects: [obj('star', 'red', 'big'), obj('star', 'blue', 'big'), obj('star', 'blue', 'big')], rule: 'color', odd: 0 },
      { objects: [obj('heart', 'green', 'big'), obj('heart', 'green', 'big'), obj('heart', 'yellow', 'big')], rule: 'color', odd: 2 },
      { objects: [obj('circle', 'yellow', 'big'), obj('circle', 'purple', 'big'), obj('circle', 'purple', 'big')], rule: 'color', odd: 0 }
    ],
    kids: [
      { objects: [obj('circle', 'red', 'big'), obj('square', 'red', 'big'), obj('circle', 'red', 'big'), obj('circle', 'red', 'big')], rule: 'shape', odd: 1 },
      { objects: [obj('circle', 'blue', 'big'), obj('circle', 'blue', 'big'), obj('circle', 'blue', 'big'), obj('circle', 'yellow', 'big')], rule: 'color', odd: 3 },
      { objects: [obj('triangle', 'green', 'big'), obj('triangle', 'green', 'big'), obj('star', 'green', 'big'), obj('triangle', 'green', 'big')], rule: 'shape', odd: 2 },
      { objects: [obj('square', 'purple', 'big'), obj('square', 'red', 'big'), obj('square', 'purple', 'big'), obj('square', 'purple', 'big')], rule: 'color', odd: 1 },
      { objects: [obj('heart', 'yellow', 'big'), obj('star', 'yellow', 'big'), obj('heart', 'yellow', 'big'), obj('heart', 'yellow', 'big')], rule: 'shape', odd: 1 },
      { objects: [obj('circle', 'green', 'big'), obj('circle', 'green', 'big'), obj('circle', 'green', 'big'), obj('circle', 'blue', 'big')], rule: 'color', odd: 3 }
    ],
    junior: [
      { objects: [obj('circle', 'red', 'big'), obj('circle', 'red', 'small'), obj('square', 'red', 'big'), obj('triangle', 'red', 'small'), obj('circle', 'blue', 'big')], rule: 'color', odd: 4 },
      { objects: [obj('circle', 'red', 'big'), obj('circle', 'red', 'big'), obj('circle', 'blue', 'small'), obj('circle', 'yellow', 'small'), obj('square', 'green', 'big')], rule: 'shape', odd: 4 },
      { objects: [obj('circle', 'red', 'big'), obj('square', 'blue', 'big'), obj('circle', 'red', 'big'), obj('square', 'yellow', 'big'), obj('circle', 'green', 'small')], rule: 'size', odd: 4 },
      { objects: [obj('star', 'green', 'big'), obj('star', 'green', 'small'), obj('heart', 'green', 'big'), obj('star', 'green', 'small'), obj('star', 'yellow', 'big')], rule: 'color', odd: 4 },
      { objects: [obj('triangle', 'purple', 'big'), obj('triangle', 'purple', 'small'), obj('triangle', 'red', 'big'), obj('triangle', 'blue', 'small'), obj('star', 'green', 'big')], rule: 'shape', odd: 4 },
      { objects: [obj('square', 'yellow', 'big'), obj('circle', 'red', 'big'), obj('square', 'blue', 'big'), obj('heart', 'green', 'big'), obj('circle', 'purple', 'small')], rule: 'size', odd: 4 }
    ],
    explorer: [
      { objects: [obj('circle', 'red', 'big'), obj('circle', 'red', 'small'), obj('square', 'red', 'big'), obj('square', 'red', 'small'), obj('triangle', 'red', 'big'), obj('circle', 'blue', 'big')], rule: 'color', odd: 5 },
      { objects: [obj('circle', 'red', 'big'), obj('circle', 'red', 'small'), obj('circle', 'blue', 'big'), obj('circle', 'blue', 'small'), obj('circle', 'yellow', 'big'), obj('square', 'green', 'big')], rule: 'shape', odd: 5 },
      { objects: [obj('circle', 'red', 'big'), obj('circle', 'red', 'big'), obj('square', 'blue', 'big'), obj('square', 'blue', 'big'), obj('triangle', 'yellow', 'big'), obj('circle', 'green', 'small')], rule: 'size', odd: 5 },
      { objects: [obj('heart', 'green', 'big'), obj('heart', 'green', 'small'), obj('star', 'green', 'big'), obj('star', 'green', 'small'), obj('heart', 'green', 'big'), obj('star', 'red', 'big')], rule: 'color', odd: 5 },
      { objects: [obj('triangle', 'purple', 'big'), obj('triangle', 'purple', 'small'), obj('triangle', 'yellow', 'big'), obj('triangle', 'yellow', 'small'), obj('triangle', 'red', 'big'), obj('heart', 'blue', 'big')], rule: 'shape', odd: 5 },
      { objects: [obj('square', 'yellow', 'big'), obj('circle', 'red', 'big'), obj('square', 'blue', 'big'), obj('heart', 'green', 'big'), obj('circle', 'purple', 'big'), obj('triangle', 'blue', 'small')], rule: 'size', odd: 5 }
    ]
  };

  var RULE_LIST = {
    baby: ['color', 'shape'],
    kids: ['color', 'shape', 'size'],
    junior: ['color', 'shape', 'size'],
    explorer: ['color', 'shape', 'size']
  };
  var RULE_META = {
    color: { ko: 'Color', emoji: '🌈', btn: '🌈 Color rule' },
    shape: { ko: 'Shape', emoji: '🔷', btn: '🔷 Shape rule' },
    size: { ko: 'Size', emoji: '🔶', btn: '🔶 Size rule' }
  };

  function attrLabel(attr, val) {
    if (attr === 'color') return colorOf(val).ko;
    if (attr === 'shape') return shapeOf(val).ko;
    return sizeOf(val).ko;
  }

  function buildTasks(band) {
    var src = TASKS[band] || TASKS.kids;
    var rules = RULE_LIST[band] || RULE_LIST.kids;
    var list = [];
    for (var i = 0; i < 6; i++) {
      var t = src[i % src.length];
      var len = t.objects.length;
      var rot = (i * 2 + 1) % len;
      var rotated = t.objects.map(function (_, k) { return t.objects[(k + rot) % len]; });
      var oddRot = (t.odd - rot + len) % len;
      list.push({
        id: 'odd-' + band + '-' + i,
        objects: rotated.map(function (o) { return { shape: o.shape, color: o.color, size: o.size }; }),
        oddIndex: oddRot,
        rule: t.rule,
        rules: rules.slice(),
        instruction: 'Tap the one that is different, then tap the scanner to show which rule it is!',
        hint: 'Scan one rule at a time: look for a rule that splits the group into ' + (t.objects.length - 1) + ' and 1.',
        speak: 'Tap the one that is different, then tap the scanner to show which rule it is.'
      });
    }
    return list;
  }

  function svgFor(o, px) {
    var c = colorOf(o.color);
    var s = shapeOf(o.shape);
    return '<svg width="' + px + '" height="' + px + '" viewBox="0 0 100 100" aria-hidden="true" focusable="false">' +
      '<path d="' + s.d + '" fill="' + c.hue + '" stroke="rgba(52,68,92,0.18)" stroke-width="2" stroke-linejoin="round"/></svg>';
  }

  function renderTask(task, env) {
    var objs = task.objects;
    var picked = null;
    var scanRule = null;
    var solved = false;

    env.stage.innerHTML =
      '<div class="oo-wrap">' +
        '<p class="oo-scanline" id="ooScan">Tap a rule scanner to see how the group splits.</p>' +
        '<div class="oo-stage" id="ooStage"></div>' +
        '<div class="oo-rules" id="ooRules" role="group" aria-label="Rule scanners"></div>' +
        '<p class="lg-note">1) Tap the odd one out, 2) tap the right rule scanner. No penalty for wrong tries.</p>' +
      '</div>';

    var stageEl = document.getElementById('ooStage');
    var rulesEl = document.getElementById('ooRules');
    var scanEl = document.getElementById('ooScan');

    function objBtn(i) {
      var o = objs[i];
      var px = sizeOf(o.size).px;
      var label = attrLabel('color', o.color) + ' ' + attrLabel('shape', o.shape) + ' ' + attrLabel('size', o.size);
      return '<button class="oo-object' + (picked === i ? ' is-picked' : '') + '" type="button" data-i="' + i + '" aria-label="' + esc(label) + '" aria-pressed="' + (picked === i ? 'true' : 'false') + '">' + svgFor(o, px) + '</button>';
    }

    function groupsFor(attr) {
      var order = [];
      var map = {};
      objs.forEach(function (o, i) {
        var v = o[attr];
        if (!map[v]) { map[v] = []; order.push(v); }
        map[v].push(i);
      });
      return order.map(function (v) { return { value: v, label: attrLabel(attr, v), idx: map[v] }; });
    }

    function drawStage() {
      if (!scanRule) {
        stageEl.innerHTML = objs.map(function (_, i) { return objBtn(i); }).join('');
        return;
      }
      var groups = groupsFor(scanRule);
      stageEl.innerHTML = groups.map(function (g) {
        return '<div class="oo-group"><span class="oo-group-label">' + esc(g.label) + ' · ' + g.idx.length + '</span>' +
          '<div class="oo-group-items">' + g.idx.map(objBtn).join('') + '</div></div>';
      }).join('');
    }

    function drawRules() {
      rulesEl.innerHTML = task.rules.map(function (r) {
        var m = RULE_META[r];
        return '<button class="oo-rule' + (scanRule === r ? ' is-on' : '') + '" type="button" data-rule="' + r + '" aria-pressed="' + (scanRule === r ? 'true' : 'false') + '">' + m.btn + '</button>';
      }).join('');
    }

    function updateScanLine() {
      if (!scanRule) {
        scanEl.textContent = 'Tap a rule scanner to see how the group splits.';
        return;
      }
      var groups = groupsFor(scanRule);
      scanEl.textContent = RULE_META[scanRule].ko + ' split: ' + groups.map(function (g) { return g.label + ' ' + g.idx.length + ''; }).join(' · ');
    }

    function clearGlow() {
      Array.prototype.forEach.call(env.stage.querySelectorAll('.is-glow'), function (el) { el.classList.remove('is-glow'); });
    }

    env.onGlow(function () {
      clearGlow();
      var ob = stageEl.querySelector('.oo-object[data-i="' + task.oddIndex + '"]');
      if (ob) ob.classList.add('is-glow');
      var rb = rulesEl.querySelector('.oo-rule[data-rule="' + task.rule + '"]');
      if (rb) rb.classList.add('is-glow');
      window.setTimeout(clearGlow, 2800);
    });

    function checkSolved() {
      if (solved || window.EGG2A_GAME.state.locked) return;
      if (picked === task.oddIndex && scanRule === task.rule) {
        solved = true;
        env.solve('You found the rule! Rule Researcher!');
      }
    }

    function drawAll() {
      drawStage();
      drawRules();
      updateScanLine();
    }

    stageEl.addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('.oo-object') : null;
      if (!btn || solved || window.EGG2A_GAME.state.locked) return;
      var i = Number(btn.getAttribute('data-i'));
      clearGlow();
      if (picked === i) { picked = null; drawStage(); return; }
      if (i === task.oddIndex) {
        picked = i;
        EGG.SFX.pop();
        drawStage();
        env.setHint('Yes! Now tap the scanner for the rule that makes it different.', 'good');
        checkSolved();
      } else {
        EGG.SFX.wrong();
        env.miss('This friend follows the same rule as the rest. Use the scanners to split the group.');
      }
    });

    rulesEl.addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('.oo-rule') : null;
      if (!btn || solved || window.EGG2A_GAME.state.locked) return;
      var r = btn.getAttribute('data-rule');
      clearGlow();
      scanRule = r;
      drawAll();
      EGG.SFX.tap();
      if (picked === task.oddIndex && r !== task.rule) {
        EGG.SFX.wrong();
        env.miss('This rule does not single one friend out. Try scanning another rule.');
        return;
      }
      if (picked === null) {
        env.setHint('Scanned! Now tap the one friend that is different from the group.', 'good');
        return;
      }
      checkSolved();
    });

    drawAll();
  }

  window.EGG_GAME_CONFIG = {
    id: 'odd-one-out-rule-lab', no: '10', world: 'brain', worldLabel: 'Brain World',
    title: 'Odd-One-Out Rule Lab', subtitle: 'Find the Odd One Out with Rule Scanners · Rule Lab',
    kicker: 'BRAIN WORLD · 10 · RULE LAB',
    mascot: { img: '../../assets/chars/char-byeolsarang.jpg', name: 'Byeolsarang', line: 'Which rule makes just one friend different? Let us test with the scanners!' },
    howTo: [
      'Tap a rule scanner (🌈 Color · 🔷 Shape · 🔶 Size) to see how the group splits.',
      'Tap the friend that is different on its own.',
      'Tap the scanner for the rule that makes it different to finish! No penalty for wrong tries.'
    ],
    bandNotes: {
      baby: '3 objects · color rule (2 scanners)',
      kids: '4 objects · color or shape rule',
      junior: '5 objects · color, shape and size rules (mixed)',
      explorer: '6 objects · color, shape and size rules (mixed)'
    },
    learning: [
      'Discover the rule by comparing which attribute (color, shape or size) splits the group.',
      'Build observation and classification skills by finding "the one that is different among things that are mostly the same".',
      'Learn that the same objects can be grouped differently depending on the rule you look at.'
    ],
    sources: [
      { label: 'Original design', text: 'All shape, color and size combinations in this Rule Lab were newly made for this prototype. No outside questions or images copied.' }
    ],
    about: 'A rule-discovery game where you split groups with color, shape and size rule scanners and find the one that does not fit the rule.',
    badge: { emoji: '🔬', title: 'Rule Researcher', line: 'You found the hidden rule! Try other rules too.', speech: 'Wow, you found the hidden rule! You earned the Rule Researcher badge.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGG2AEngine.boot(window.EGG_GAME_CONFIG);
})();
