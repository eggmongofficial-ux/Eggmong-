/* EGGMONG 5 Worlds Batch 1A · 09 Science World — Light & Shadow Lab
   Mechanic: raise/lower the flashlight (slider + steppers) to make the shadow match a target length. */
(function () {
  'use strict';
  var EGG = window.EGG5W;
  var esc = EGG.esc;

  var LEVELS = { baby: 3, kids: 4, junior: 6, explorer: 8 };

  function buildTasks(band) {
    var levels = LEVELS[band] || 4;
    var out = [];
    var targets = [2, 1, 3, levels, Math.max(1, levels - 2), Math.max(2, Math.round(levels / 2))];
    for (var i = 0; i < 6; i++) {
      var tLen = Math.min(levels, Math.max(1, targets[i % targets.length]));
      if (i > 0 && tLen === targets[(i - 1) % targets.length] && levels > 1) tLen = (tLen % levels) + 1;
      var tLevel = levels + 1 - tLen;
      out.push({
        id: 'shadow-' + band + '-' + i,
        levels: levels,
        targetLen: tLen,
        targetLevel: tLevel,
        instruction: 'Adjust the flashlight to make the shadow ' + tLen + ' steps long!',
        hint: 'A low flashlight makes a long shadow. A high flashlight makes a short shadow.',
        speak: 'Adjust the flashlight to make the shadow ' + tLen + ' steps long.'
      });
    }
    return out;
  }

  function renderTask(task, env) {
    var levels = task.levels;
    var level = 1;
    var shadowOf = function (lv) { return levels + 1 - lv; };
    var widthOf = function (len) { return (10 + len * (58 / levels)).toFixed(1) + '%'; };

    env.stage.innerHTML = '<div class="ls-wrap">' +
      '<div class="ls-scene" id="lsScene" data-level="' + level + '">' +
        '<div class="ls-flash" id="lsFlash" aria-hidden="true">🔦</div>' +
        '<div class="ls-object" aria-hidden="true">🥚</div>' +
        '<div class="ls-target" id="lsTarget" style="width:' + widthOf(task.targetLen) + '"></div>' +
        '<div class="ls-shadow" id="lsShadow" style="width:' + widthOf(shadowOf(level)) + '"></div>' +
      '</div>' +
      '<p class="ls-readout">Shadow length: <b id="lsLen">' + shadowOf(level) + '</b> steps · Target <b id="lsTargetLen">' + task.targetLen + '</b> steps</p>' +
      '<div class="ls-controls">' +
        '<button class="ls-btn" type="button" id="lightMinus" aria-label="Lower the flashlight">− Lower</button>' +
        '<input type="range" id="lightSlider" min="1" max="' + levels + '" step="1" value="' + level + '" aria-label="Flashlight height">' +
        '<button class="ls-btn" type="button" id="lightPlus" aria-label="Raise the flashlight">+ Raise</button>' +
      '</div>' +
      '<p class="ls-scale">Low = long shadow · High = short shadow</p>' +
      '<button class="btn-gold" type="button" id="checkShadow">🔎 Check the shadow</button>' +
      '</div>';

    var scene = document.getElementById('lsScene');
    var flash = document.getElementById('lsFlash');
    var shadow = document.getElementById('lsShadow');
    var lenEl = document.getElementById('lsLen');
    var slider = document.getElementById('lightSlider');
    var minus = document.getElementById('lightMinus');
    var plus = document.getElementById('lightPlus');

    function refresh() {
      scene.setAttribute('data-level', String(level));
      slider.value = String(level);
      slider.setAttribute('aria-valuetext', 'Flashlight height ' + level + ' / ' + levels);
      var bottom = levels > 1 ? 30 + (level - 1) * (110 / (levels - 1)) : 80;
      flash.style.bottom = bottom.toFixed(0) + 'px';
      var len = shadowOf(level);
      shadow.style.width = widthOf(len);
      lenEl.textContent = String(len);
    }

    function clearGlow() {
      minus.classList.remove('is-glow');
      plus.classList.remove('is-glow');
    }
    env.onGlow(function () {
      clearGlow();
      if (level < task.targetLevel) plus.classList.add('is-glow');
      else if (level > task.targetLevel) minus.classList.add('is-glow');
      window.setTimeout(clearGlow, 2600);
    });

    function setLevel(v) {
      v = Math.max(1, Math.min(levels, v));
      if (v === level) return;
      level = v;
      EGG.SFX.tap();
      clearGlow();
      refresh();
    }
    minus.addEventListener('click', function () { setLevel(level - 1); });
    plus.addEventListener('click', function () { setLevel(level + 1); });
    slider.addEventListener('input', function () { setLevel(Number(slider.value)); });

    document.getElementById('checkShadow').addEventListener('click', function () {
      if (level === task.targetLevel) {
        env.solve('You matched the shadow length exactly! Light Doctor!');
      } else if (level < task.targetLevel) {
        env.miss('Raise the flashlight a little more. The shadow gets shorter.');
      } else {
        env.miss('Lower the flashlight a little more. The shadow gets longer.');
      }
    });

    refresh();
  }

  window.EGG_GAME_CONFIG = {
    id: 'light-shadow-lab', no: '09', world: 'science', worldLabel: 'Science World',
    title: 'Light & Shadow Lab', subtitle: 'Light and shadow lab · Match the shadow length with the flashlight\'s height',
    kicker: 'SCIENCE WORLD · 09 · LIGHT',
    mascot: { img: '../../assets/chars/char-rocco.jpg', name: 'Rocco', line: 'What happens to the shadow when you raise the flashlight? Let us test!' },
    howTo: [
      'Move the flashlight with the − Lower / + Raise buttons or the slider.',
      'A low flashlight makes a long shadow. A high flashlight makes a short one.',
      'When the shadow length matches the target, tap the Check button.'
    ],
    bandNotes: {
      baby: '3 height levels · target shadow',
      kids: '4 height levels',
      junior: '6 height levels',
      explorer: '8 height levels (fine adjustment)'
    },
    learning: [
      'Learns by experiment that shadow length changes with the direction (height) of the light.',
      'Compares the target length with the current length to practice measuring and adjusting.',
      'Predicts cause and effect between light and shadow.'
    ],
    sources: [
      { label: 'Light and shadows', text: 'Simplified for play from the basic elementary science concept that light hitting an object makes a shadow behind it, the lower (more slanted) the light the longer the shadow, and the closer the light is to overhead the shorter the shadow (BBC Bitesize "Light and shadows" public description, checked 2026-12-23).' },
      { label: 'Simplification note', text: 'Shadow length uses a 1–8 step play scale and is not an exact calculation of real distance or angle.' }
    ],
    about: 'A light experiment game where you adjust the flashlight\'s height to match the shadow length behind an object to a target mark.',
    badge: { emoji: '🔦', title: 'Light Lab Doctor', line: 'You matched every shadow length! You earned the Light Lab Doctor badge.', speech: 'Wow, you matched every shadow length! You earned the Light Lab Doctor badge.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGGEngine.boot(window.EGG_GAME_CONFIG);
})();
