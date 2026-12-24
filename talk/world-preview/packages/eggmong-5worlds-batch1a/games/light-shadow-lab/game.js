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
        instruction: '손전등을 조절해서 그림자 길이를 ' + tLen + '칸에 맞춰요!',
        hint: '손전등이 낮으면 그림자가 길어지고, 높으면 그림자가 짧아져요.',
        speak: '손전등을 조절해서 그림자 길이를 ' + tLen + '칸에 맞춰요.'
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
      '<p class="ls-readout">그림자 길이: <b id="lsLen">' + shadowOf(level) + '</b>칸 · 목표 <b id="lsTargetLen">' + task.targetLen + '</b>칸</p>' +
      '<div class="ls-controls">' +
        '<button class="ls-btn" type="button" id="lightMinus" aria-label="손전등 낮추기">− 낮게</button>' +
        '<input type="range" id="lightSlider" min="1" max="' + levels + '" step="1" value="' + level + '" aria-label="손전등 높이">' +
        '<button class="ls-btn" type="button" id="lightPlus" aria-label="손전등 높이기">+ 높게</button>' +
      '</div>' +
      '<p class="ls-scale">낮음 = 그림자 길어요 · 높음 = 그림자 짧아요</p>' +
      '<button class="btn-gold" type="button" id="checkShadow">🔎 그림자 맞는지 확인</button>' +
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
      slider.setAttribute('aria-valuetext', '손전등 높이 ' + level + ' / ' + levels);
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
        env.solve('그림자 길이를 딱 맞췄어요! 빛 박사!');
      } else if (level < task.targetLevel) {
        env.miss('손전등을 조금 더 높여 보세요. 그림자가 짧아져요.');
      } else {
        env.miss('손전등을 조금 더 낮춰 보세요. 그림자가 길어져요.');
      }
    });

    refresh();
  }

  window.EGG_GAME_CONFIG = {
    id: 'light-shadow-lab', no: '09', world: 'science', worldLabel: 'Science World',
    title: 'Light & Shadow Lab', subtitle: '빛과 그림자 실험실 · 손전등 높이로 그림자 길이를 맞춰요',
    kicker: 'SCIENCE WORLD · 09 · LIGHT',
    mascot: { img: '../../assets/chars/char-rocco.jpg', name: '로코', line: '손전등을 높이면 그림자는 어떻게 될까요? 실험해 봐요!' },
    howTo: [
      '손전등을 − 낮게 / + 높게 버튼이나 슬라이더로 움직여요.',
      '손전등이 낮으면 그림자가 길어지고, 높으면 짧아져요.',
      '그림자 길이가 목표와 같아지면 확인 버튼을 눌러요.'
    ],
    bandNotes: {
      baby: '3단계 높이 · 목표 그림자',
      kids: '4단계 높이',
      junior: '6단계 높이',
      explorer: '8단계 높이 (세밀하게 조절)'
    },
    learning: [
      '빛의 방향(높이)에 따라 그림자 길이가 달라짐을 실험으로 배워요.',
      '목표 길이와 현재 길이를 비교하며 측정·조절하는 경험을 해요.',
      '빛과 그림자의 인과 관계를 예측해요.'
    ],
    sources: [
      { label: '빛과 그림자', text: '물체에 빛이 닿으면 뒤에 그림자가 생기고, 빛의 방향이 낮을수록(기울수록) 그림자가 길어지며 빛이 머리 위에 가까울수록 짧아진다는 초등 과학 기본 개념(BBC Bitesize "Light and shadows" 공개 설명, 2026-12-23 확인)을 놀이로 단순화.' },
      { label: '단순화 안내', text: '그림자 길이는 1–8칸의 놀이용 눈금이며 실제 거리·각도 비율을 정확히 계산한 것이 아닙니다.' }
    ],
    about: '손전등의 높낮이를 조절해 물체 뒤에 생기는 그림자의 길이를 목표 눈금에 맞추는 빛 실험 놀이입니다.',
    badge: { emoji: '🔦', title: '빛 실험 박사', line: '그림자 길이를 모두 맞췄어요! 빛 실험 박사 칭호를 받았어요.', speech: '와, 그림자 길이를 모두 맞췄어요! 빛 실험 박사 칭호를 받았어요.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGGEngine.boot(window.EGG_GAME_CONFIG);
})();
