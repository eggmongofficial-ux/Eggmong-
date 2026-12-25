/* EGGMONG 5 Worlds Batch 1A · 04 Brain World — Memory Change Detective (slug: spot-the-difference)
   Mechanic: MEMORY CHANGE DETECTION (not side-by-side comparison).
   1) Study Picture A (no timer) -> tap "Ready" and Picture A hides.
   2) Picture B appears. Tap the spots that CHANGED from Picture A, using memory.
   3) "Peek at Picture A" shows Picture A for about 2 seconds (after two misses it peeks and glows one spot).
   Different from Batch 4A "Spot the Difference Room" (two room pictures side by side, tap either picture). */
(function () {
  'use strict';
  var EGG = window.EGG5W;
  var esc = EGG.esc;

  /* Each element: { hot:[x,y], what, base: svg, alt: svg } — drawn in array order.
     For a task, D elements are marked "changed" (alt is drawn in Picture B). */
  var SCENES = {
    garden: {
      name: 'Garden',
      bg: '<rect x="0" y="0" width="400" height="180" fill="#DDF0FF"/><rect x="0" y="180" width="400" height="80" fill="#CDEFD6"/>' +
          '<circle cx="60" cy="200" r="16" fill="#B9E4C9"/><circle cx="360" cy="214" r="22" fill="#B9E4C9"/>',
      elements: [
        { hot: [335, 42], what: 'The sun changed color.',
          base: '<circle cx="335" cy="42" r="22" fill="#FFD54F"/>',
          alt: '<circle cx="335" cy="42" r="22" fill="#FFA726"/>' },
        { hot: [98, 42], what: 'A cloud is missing.',
          base: '<g fill="#FFFFFF"><ellipse cx="70" cy="44" rx="26" ry="14"/><ellipse cx="92" cy="38" rx="18" ry="12"/><ellipse cx="150" cy="36" rx="22" ry="12"/><ellipse cx="170" cy="42" rx="16" ry="10"/></g>',
          alt: '<g fill="#FFFFFF"><ellipse cx="70" cy="44" rx="26" ry="14"/><ellipse cx="92" cy="38" rx="18" ry="12"/></g>' },
        { hot: [201, 98], what: 'The roof changed color.',
          base: '<polygon points="138,124 264,124 201,68" fill="#FF8A80"/>',
          alt: '<polygon points="138,124 264,124 201,68" fill="#64B5F6"/>' },
        { hot: [206, 172], what: 'The door changed color.',
          base: '<rect x="190" y="150" width="32" height="46" rx="4" fill="#A1887F"/><circle cx="215" cy="174" r="3" fill="#FFD54F"/>',
          alt: '<rect x="190" y="150" width="32" height="46" rx="4" fill="#66BB6A"/><circle cx="215" cy="174" r="3" fill="#FFD54F"/>' },
        { hot: [242, 144], what: 'A window is missing.',
          base: '<rect x="158" y="132" width="22" height="22" rx="4" fill="#90CAF9"/><rect x="232" y="132" width="22" height="22" rx="4" fill="#90CAF9"/>',
          alt: '<rect x="158" y="132" width="22" height="22" rx="4" fill="#90CAF9"/>' },
        { hot: [92, 214], what: 'A flower is missing.',
          base: '<g><circle cx="52" cy="210" r="7" fill="#FF91B5"/><circle cx="82" cy="214" r="7" fill="#FFD54F"/><circle cx="112" cy="210" r="7" fill="#B6A0F5"/></g>',
          alt: '<g><circle cx="52" cy="210" r="7" fill="#FF91B5"/><circle cx="82" cy="214" r="7" fill="#FFD54F"/></g>' },
        { hot: [318, 78], what: 'A new bird appeared.',
          base: '<path d="M292 68 q8 -8 16 0 q8 -8 16 0" fill="none" stroke="#5A6C85" stroke-width="3" stroke-linecap="round"/>',
          alt: '<path d="M292 68 q8 -8 16 0 q8 -8 16 0" fill="none" stroke="#5A6C85" stroke-width="3" stroke-linecap="round"/><path d="M330 92 q7 -7 14 0 q7 -7 14 0" fill="none" stroke="#5A6C85" stroke-width="3" stroke-linecap="round"/>' },
        { hot: [38, 148], what: 'An apple is missing from the tree.',
          base: '<rect x="36" y="150" width="12" height="46" rx="4" fill="#8D6E63"/><circle cx="40" cy="128" r="30" fill="#8BD3A0"/><circle cx="28" cy="122" r="5" fill="#FF6B7A"/><circle cx="50" cy="126" r="5" fill="#FF6B7A"/><circle cx="38" cy="142" r="5" fill="#FF6B7A"/>',
          alt: '<rect x="36" y="150" width="12" height="46" rx="4" fill="#8D6E63"/><circle cx="40" cy="128" r="30" fill="#8BD3A0"/><circle cx="28" cy="122" r="5" fill="#FF6B7A"/><circle cx="50" cy="126" r="5" fill="#FF6B7A"/>' },
        { hot: [308, 198], what: 'A fence post is missing.',
          base: '<g fill="#E6C79C"><rect x="272" y="184" width="10" height="32" rx="3"/><rect x="290" y="184" width="10" height="32" rx="3"/><rect x="308" y="184" width="10" height="32" rx="3"/><rect x="326" y="184" width="10" height="32" rx="3"/></g>',
          alt: '<g fill="#E6C79C"><rect x="272" y="184" width="10" height="32" rx="3"/><rect x="290" y="184" width="10" height="32" rx="3"/><rect x="308" y="184" width="10" height="32" rx="3"/></g>' },
        { hot: [232, 78], what: 'The chimney smoke is gone.',
          base: '<rect x="225" y="92" width="14" height="24" fill="#C59B6D"/><circle cx="232" cy="80" r="8" fill="#E3ECF6"/><circle cx="238" cy="64" r="6" fill="#E3ECF6"/>',
          alt: '<rect x="225" y="92" width="14" height="24" fill="#C59B6D"/>' }
      ],
      house: '<rect x="150" y="124" width="112" height="72" fill="#FFF3E0"/>'
    },
    room: {
      name: 'Room',
      bg: '<rect x="0" y="0" width="400" height="260" fill="#FFF6E5"/><rect x="0" y="190" width="400" height="70" fill="#E8D9C5"/>',
      elements: [
        { hot: [102, 170], what: 'A sofa cushion changed color.',
          base: '<rect x="36" y="146" width="128" height="46" rx="14" fill="#FFCCBC"/><rect x="52" y="140" width="44" height="24" rx="10" fill="#FFAB91"/><rect x="104" y="140" width="44" height="24" rx="10" fill="#FFAB91"/>',
          alt: '<rect x="36" y="146" width="128" height="46" rx="14" fill="#FFCCBC"/><rect x="52" y="140" width="44" height="24" rx="10" fill="#90CAF9"/><rect x="104" y="140" width="44" height="24" rx="10" fill="#FFAB91"/>' },
        { hot: [306, 86], what: 'The lamp changed color.',
          base: '<rect x="302" y="118" width="8" height="42" fill="#C59B6D"/><polygon points="278,118 334,118 318,78 294,78" fill="#FFD54F"/>',
          alt: '<rect x="302" y="118" width="8" height="42" fill="#C59B6D"/><polygon points="278,118 334,118 318,78 294,78" fill="#FF8A80"/>' },
        { hot: [200, 62], what: 'The clock hand moved.',
          base: '<circle cx="200" cy="62" r="24" fill="#FFFFFF"/><circle cx="200" cy="62" r="24" fill="none" stroke="#B9CDE3" stroke-width="3"/><line x1="200" y1="62" x2="200" y2="44" stroke="#34445C" stroke-width="4" stroke-linecap="round"/>',
          alt: '<circle cx="200" cy="62" r="24" fill="#FFFFFF"/><circle cx="200" cy="62" r="24" fill="none" stroke="#B9CDE3" stroke-width="3"/><line x1="200" y1="62" x2="218" y2="62" stroke="#34445C" stroke-width="4" stroke-linecap="round"/>' },
        { hot: [126, 66], what: 'A picture frame is missing.',
          base: '<rect x="62" y="44" width="36" height="44" rx="4" fill="#B39DDB"/><rect x="112" y="44" width="36" height="44" rx="4" fill="#FFB477"/>',
          alt: '<rect x="62" y="44" width="36" height="44" rx="4" fill="#B39DDB"/>' },
        { hot: [76, 104], what: 'A book is missing.',
          base: '<rect x="30" y="118" width="112" height="8" rx="3" fill="#C59B6D"/><g><rect x="42" y="96" width="10" height="22" fill="#64B5F6"/><rect x="56" y="92" width="10" height="26" fill="#FF91B5"/><rect x="70" y="98" width="10" height="20" fill="#FFD54F"/><rect x="84" y="94" width="10" height="24" fill="#75DCC1"/></g>',
          alt: '<rect x="30" y="118" width="112" height="8" rx="3" fill="#C59B6D"/><g><rect x="42" y="96" width="10" height="22" fill="#64B5F6"/><rect x="56" y="92" width="10" height="26" fill="#FF91B5"/><rect x="70" y="98" width="10" height="20" fill="#FFD54F"/></g>' },
        { hot: [252, 186], what: 'The flower pot changed color.',
          base: '<rect x="236" y="176" width="34" height="28" rx="6" fill="#A1887F"/><circle cx="253" cy="164" r="14" fill="#8BD3A0"/><circle cx="242" cy="158" r="8" fill="#8BD3A0"/>',
          alt: '<rect x="236" y="176" width="34" height="28" rx="6" fill="#81C784"/><circle cx="253" cy="164" r="14" fill="#8BD3A0"/><circle cx="242" cy="158" r="8" fill="#8BD3A0"/>' },
        { hot: [200, 228], what: 'A stripe on the rug is missing.',
          base: '<rect x="128" y="208" width="148" height="36" rx="10" fill="#DDE6F5"/><rect x="140" y="218" width="124" height="6" rx="3" fill="#FFB477"/><rect x="140" y="228" width="124" height="6" rx="3" fill="#FFB477"/>',
          alt: '<rect x="128" y="208" width="148" height="36" rx="10" fill="#DDE6F5"/><rect x="140" y="218" width="124" height="6" rx="3" fill="#FFB477"/>' },
        { hot: [340, 142], what: 'The curtains changed color.',
          base: '<rect x="318" y="126" width="46" height="56" rx="4" fill="#CDEBFF"/><rect x="310" y="122" width="12" height="64" rx="4" fill="#FFB4D1"/><rect x="360" y="122" width="12" height="64" rx="4" fill="#FFB4D1"/>',
          alt: '<rect x="318" y="126" width="46" height="56" rx="4" fill="#CDEBFF"/><rect x="310" y="122" width="12" height="64" rx="4" fill="#75DCC1"/><rect x="360" y="122" width="12" height="64" rx="4" fill="#75DCC1"/>' },
        { hot: [334, 200], what: 'The cup is missing.',
          base: '<ellipse cx="334" cy="214" rx="30" ry="8" fill="#E3D5BE"/><rect x="326" y="190" width="18" height="20" rx="4" fill="#64B5F6"/>',
          alt: '<ellipse cx="334" cy="214" rx="30" ry="8" fill="#E3D5BE"/>' }
      ],
      house: ''
    },
    space: {
      name: 'Space',
      bg: '<rect x="0" y="0" width="400" height="260" fill="#46578F"/><rect x="0" y="230" width="400" height="30" fill="#3B4A7C"/>',
      elements: [
        { hot: [60, 44], what: 'A star is missing.',
          base: '<g fill="#FFF3C4"><circle cx="60" cy="44" r="4"/><circle cx="120" cy="28" r="3"/><circle cx="180" cy="46" r="4"/><circle cx="260" cy="30" r="3"/><circle cx="380" cy="40" r="4"/></g>',
          alt: '<g fill="#FFF3C4"><circle cx="120" cy="28" r="3"/><circle cx="180" cy="46" r="4"/><circle cx="260" cy="30" r="3"/><circle cx="380" cy="40" r="4"/></g>' },
        { hot: [122, 122], what: 'Saturn lost its ring.',
          base: '<circle cx="122" cy="122" r="30" fill="#FFD9A0"/><ellipse cx="122" cy="122" rx="48" ry="12" fill="none" stroke="#FFE9C4" stroke-width="5"/>',
          alt: '<circle cx="122" cy="122" r="30" fill="#FFD9A0"/>' },
        { hot: [236, 84], what: 'A planet changed color.',
          base: '<circle cx="236" cy="84" r="22" fill="#FF91B5"/><circle cx="228" cy="78" r="6" fill="#FFB4D1"/>',
          alt: '<circle cx="236" cy="84" r="22" fill="#75DCC1"/><circle cx="228" cy="78" r="6" fill="#A8F0DE"/>' },
        { hot: [308, 172], what: 'A rocket window is missing.',
          base: '<polygon points="286,150 330,150 344,192 272,192" fill="#E6ECFA"/><polygon points="286,150 330,150 320,122 296,122" fill="#FF8A80"/><circle cx="300" cy="164" r="7" fill="#64B5F6"/><circle cx="318" cy="164" r="7" fill="#64B5F6"/>',
          alt: '<polygon points="286,150 330,150 344,192 272,192" fill="#E6ECFA"/><polygon points="286,150 330,150 320,122 296,122" fill="#FF8A80"/><circle cx="300" cy="164" r="7" fill="#64B5F6"/>' },
        { hot: [346, 62], what: 'A moon crater is missing.',
          base: '<circle cx="346" cy="62" r="20" fill="#E3ECF6"/><circle cx="340" cy="56" r="5" fill="#C4D5E8"/><circle cx="352" cy="68" r="4" fill="#C4D5E8"/>',
          alt: '<circle cx="346" cy="62" r="20" fill="#E3ECF6"/><circle cx="340" cy="56" r="5" fill="#C4D5E8"/>' },
        { hot: [80, 200], what: 'A meteor is missing.',
          base: '<g fill="#B6A0F5"><circle cx="60" cy="198" r="10"/><circle cx="86" cy="210" r="7"/><circle cx="104" cy="196" r="6"/></g>',
          alt: '<g fill="#B6A0F5"><circle cx="60" cy="198" r="10"/><circle cx="86" cy="210" r="7"/></g>' },
        { hot: [200, 218], what: 'The flag changed color.',
          base: '<line x1="196" y1="188" x2="196" y2="232" stroke="#E6ECFA" stroke-width="4"/><polygon points="196,188 232,198 196,208" fill="#FF8A80"/>',
          alt: '<line x1="196" y1="188" x2="196" y2="232" stroke="#E6ECFA" stroke-width="4"/><polygon points="196,188 232,198 196,208" fill="#64B5F6"/>' },
        { hot: [252, 208], what: 'The comet is gone.',
          base: '<circle cx="252" cy="208" r="8" fill="#FFD54F"/><polygon points="252,200 300,196 260,214" fill="#FFE9A8" opacity="0.8"/>',
          alt: '' },
        { hot: [176, 28], what: 'A star changed color.',
          base: '<rect x="168" y="20" width="16" height="16" fill="#FFD54F" transform="rotate(45 176 28)"/>',
          alt: '<rect x="168" y="20" width="16" height="16" fill="#FF91B5" transform="rotate(45 176 28)"/>' }
      ],
      house: ''
    }
  };

  var CHANGE_COUNT = { baby: 3, kids: 4, junior: 5, explorer: 6 };
  var ORDER = ['garden', 'room', 'space', 'garden', 'room', 'space'];
  var MIN_GAP = 46; /* hotspots closer than this (in 400x260 scene units) would overlap on screen */

  function sceneById(id) { return SCENES[id] || SCENES.garden; }

  function pickChanges(sc, D, offset) {
    var n = sc.elements.length;
    var picked = [];
    for (var step = 0; step < n * 2 && picked.length < D; step++) {
      var i = (offset + step) % n;
      if (picked.indexOf(i) !== -1) continue;
      var h = sc.elements[i].hot;
      var far = picked.every(function (j) {
        var o = sc.elements[j].hot;
        return Math.sqrt((h[0] - o[0]) * (h[0] - o[0]) + (h[1] - o[1]) * (h[1] - o[1])) >= MIN_GAP;
      });
      if (far) picked.push(i);
    }
    /* fallback: if spacing left us short, fill with the nearest remaining elements */
    for (var k = 0; k < n && picked.length < D; k++) {
      var j2 = (offset + k) % n;
      if (picked.indexOf(j2) === -1) picked.push(j2);
    }
    return picked;
  }

  function buildTasks(band) {
    var D = CHANGE_COUNT[band] || 4;
    return ORDER.map(function (sceneId, idx) {
      var sc = sceneById(sceneId);
      var ids = pickChanges(sc, D, (idx * 3) % sc.elements.length);
      var changes = ids.map(function (i) {
        return { i: i, hot: sc.elements[i].hot, what: sc.elements[i].what };
      });
      return {
        id: 'spot-' + band + '-' + idx,
        sceneId: sceneId,
        sceneName: sc.name,
        changeCount: D,
        changes: changes,
        instruction: 'Study Picture A. When you remember it, tap Ready!',
        hint: 'Think of the colors, counts and things in Picture A.',
        speak: 'Study Picture A. When you remember it, tap Ready. Then find what changed.'
      };
    });
  }

  function sceneSvg(sceneId, changedSet) {
    var sc = sceneById(sceneId);
    var s = '<svg viewBox="0 0 400 260" role="img" aria-label="' + esc(sc.name) + ' scene">' + sc.bg;
    sc.elements.forEach(function (el, i) {
      s += (changedSet && changedSet[i]) ? el.alt : el.base;
    });
    s += '</svg>';
    return s;
  }

  function renderTask(task, env) {
    var sc = sceneById(task.sceneId);
    var D = task.changeCount;
    var changedSet = {};
    task.changes.forEach(function (c) { changedSet[c.i] = true; });
    var found = {};
    var foundCount = 0;
    var phase = 'study';
    var solved = false;
    var peekTimer = null;
    var glowTimer = null;

    env.stage.innerHTML =
      '<div class="mcd-wrap" id="mcdWrap" data-scene="' + esc(task.sceneId) + '" data-phase="study">' +
        '<div class="mcd-head">' +
          '<span class="mcd-chip" id="mcdPhase">1 · Study Picture A</span>' +
          '<span class="mcd-chip">Changes to find: <b id="mcdCount">0 / ' + D + '</b></span>' +
        '</div>' +
        '<div class="mcd-scene" id="mcdScene" data-side="A">' +
          '<span class="mcd-scene-label" id="mcdSceneLabel">Picture A</span>' +
          '<div id="mcdArt">' + sceneSvg(task.sceneId, null) + '</div>' +
        '</div>' +
        '<div class="mcd-actions" id="mcdActions">' +
          '<button class="btn-gold" id="mcdReady" type="button">✅ Ready — hide Picture A</button>' +
        '</div>' +
        '<p class="mcd-status" id="mcdStatus" role="status">Look closely: colors, counts, and what is there.</p>' +
        '<div class="mcd-peek" id="mcdPeek" hidden>' +
          '<span class="mcd-peek-label">Picture A (peek)</span>' +
          sceneSvg(task.sceneId, null) +
        '</div>' +
      '</div>';

    var wrap = document.getElementById('mcdWrap');
    var sceneEl = document.getElementById('mcdScene');
    var artEl = document.getElementById('mcdArt');
    var actionsEl = document.getElementById('mcdActions');
    var statusEl = document.getElementById('mcdStatus');
    var phaseEl = document.getElementById('mcdPhase');
    var countEl = document.getElementById('mcdCount');
    var peekEl = document.getElementById('mcdPeek');
    var promptEl = document.getElementById('promptText');

    function hidePeek() {
      if (peekTimer) { window.clearTimeout(peekTimer); peekTimer = null; }
      if (peekEl) peekEl.hidden = true;
    }
    function peek() {
      if (!peekEl || phase !== 'recall' || solved) return;
      peekEl.hidden = false;
      if (peekTimer) window.clearTimeout(peekTimer);
      peekTimer = window.setTimeout(function () { peekEl.hidden = true; peekTimer = null; }, 2200);
    }

    function clearGlow() {
      Array.prototype.forEach.call(env.stage.querySelectorAll('.mcd-hot.is-glow'), function (el) { el.classList.remove('is-glow'); });
      if (glowTimer) { window.clearTimeout(glowTimer); glowTimer = null; }
    }

    env.onGlow(function () {
      if (phase !== 'recall' || solved) return;
      clearGlow();
      peek();
      var next = null;
      for (var i = 0; i < task.changes.length; i++) {
        if (!found[task.changes[i].i]) { next = task.changes[i]; break; }
      }
      if (!next) return;
      var el = env.stage.querySelector('.mcd-hot[data-idx="' + next.i + '"]');
      if (el) {
        el.classList.add('is-glow');
        glowTimer = window.setTimeout(clearGlow, 4200);
      }
    });

    function enterRecall() {
      if (phase !== 'study') return;
      phase = 'recall';
      hidePeek();
      wrap.setAttribute('data-phase', 'recall');
      sceneEl.setAttribute('data-side', 'B');
      document.getElementById('mcdSceneLabel').textContent = 'Picture B';
      if (phaseEl) phaseEl.textContent = '2 · What changed?';
      var hotHtml = '';
      task.changes.forEach(function (c, k) {
        var left = (c.hot[0] / 400 * 100).toFixed(2);
        var top = (c.hot[1] / 260 * 100).toFixed(2);
        hotHtml += '<button class="mcd-hot" type="button" data-idx="' + c.i + '" style="left:' + left + '%;top:' + top + '%" aria-label="Changed spot ' + (k + 1) + '">✓</button>';
      });
      artEl.innerHTML = sceneSvg(task.sceneId, changedSet) + hotHtml;
      if (actionsEl) {
        actionsEl.innerHTML = '<button class="btn-soft btn-mini" id="mcdPeekBtn" type="button">👀 Peek at Picture A</button>';
        var pb = document.getElementById('mcdPeekBtn');
        if (pb) pb.addEventListener('click', function () { EGG.SFX.tap(); peek(); });
      }
      if (statusEl) statusEl.textContent = 'Picture A is hidden. What changed? Tap a spot in Picture B.';
      if (promptEl) promptEl.textContent = 'What changed? Tap the spots in Picture B that are different from Picture A.';
      env.setHint('Picture A is hidden. What changed? Tap a spot in Picture B.', 'good');
      EGG.speak('What changed? Tap the spots in Picture B that are different from Picture A.');
    }

    var readyBtn = document.getElementById('mcdReady');
    if (readyBtn) readyBtn.addEventListener('click', function () { EGG.SFX.tap(); enterRecall(); });

    env.stage.addEventListener('click', function (ev) {
      if (phase !== 'recall' || solved) return;
      var t = ev.target;
      var hot = t.closest ? t.closest('.mcd-hot') : null;
      if (hot) {
        var idx = Number(hot.getAttribute('data-idx'));
        var change = null;
        for (var i = 0; i < task.changes.length; i++) if (task.changes[i].i === idx) change = task.changes[i];
        if (!change || found[idx]) return;
        found[idx] = true;
        foundCount += 1;
        hidePeek();
        clearGlow();
        hot.classList.add('is-found');
        EGG.SFX.pop();
        if (countEl) countEl.textContent = foundCount + ' / ' + D;
        if (statusEl) statusEl.textContent = 'Found ' + foundCount + ' of ' + D + ' — ' + change.what;
        if (foundCount >= D) {
          solved = true;
          env.solve('You spotted every change! Memory Detective!');
        } else {
          env.setHint('Found ' + foundCount + ' of ' + D + ' — ' + change.what, 'good');
          EGG.speak(change.what);
        }
        return;
      }
      if (t.closest && t.closest('.mcd-scene')) {
        env.miss('That spot looks the same as before. Think about what changed in Picture A.');
      }
    });

    if (promptEl) promptEl.textContent = task.instruction;
  }

  window.EGG_GAME_CONFIG = {
    id: 'spot-the-difference', no: '04', world: 'brain', worldLabel: 'Brain World',
    title: 'Memory Change Detective', subtitle: 'Study the scene, then spot what changed · Memory change detection',
    kicker: 'BRAIN WORLD · 04 · MEMORY & CHANGE DETECTION',
    mascot: { img: '../../assets/chars/char-qumong.jpg', name: 'Qumong', line: 'Look at Picture A, then Picture A hides! Can you remember what changed?' },
    howTo: [
      'Study Picture A carefully. There is no timer, so look as long as you like.',
      'Tap "✅ Ready — hide Picture A". Picture A hides and Picture B appears.',
      'Tap the spots in Picture B that changed from Picture A, using your memory.',
      'Stuck? Tap "👀 Peek at Picture A" for a quick 2-second look. No penalty for wrong tries.'
    ],
    bandNotes: {
      baby: '3 changes · Garden, Room, Space',
      kids: '4 changes · Garden, Room, Space',
      junior: '5 changes · Garden, Room, Space',
      explorer: '6 changes · Garden, Room, Space'
    },
    learning: [
      'Holds a picture in mind and notices what changed — working memory and change detection.',
      'Puts changes into words: color changed, something missing, something new (counting and describing).',
      'Builds careful observation and focus, and tries again with no penalty.'
    ],
    sources: [
      { label: 'Scene pictures', text: 'Garden, Room and Space scenes are made only of inline SVG shapes drawn for this game. No outside images or photos are used.' }
    ],
    about: 'A memory change-detection game. The child studies Picture A, taps Ready to hide it, then finds the spots in Picture B that changed from memory. A peek button shows Picture A briefly. All scenes are original inline SVG shapes, and the changes are color, count (missing or new) and absence.',
    badge: { emoji: '🕵️', title: 'Memory Detective', line: 'You remembered and found every change! Nothing gets past your memory.', speech: 'Wow, you found every change from memory! You earned the Memory Detective badge.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGGEngine.boot(window.EGG_GAME_CONFIG);
})();
