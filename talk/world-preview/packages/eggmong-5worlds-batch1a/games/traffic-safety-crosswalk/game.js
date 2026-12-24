/* EGGMONG 5 Worlds Batch 1A · 12 Life World — Traffic Safety Crosswalk
   Mechanic: request the signal, wait for green, look left/right, then tap to walk across (no forced timer). */
(function () {
  'use strict';
  var EGG = window.EGG5W;
  var esc = EGG.esc;

  var VEHICLES = [
    { emoji: '🚗', ko: '자동차' }, { emoji: '🚌', ko: '버스' }, { emoji: '🚲', ko: '자전거' },
    { emoji: '🚕', ko: '택시' }, { emoji: '🚚', ko: '트럭' }, { emoji: '🏍️', ko: '오토바이' }
  ];
  var VARIANT = { baby: 'signal', kids: 'look', junior: 'unsignal', explorer: 'unsignal' };
  var CROSS = { baby: 3, kids: 3, junior: 3, explorer: 4 };

  function buildTasks(band) {
    var variant = VARIANT[band] || 'cash';
    var crossSteps = CROSS[band] || 3;
    var out = [];
    for (var i = 0; i < 6; i++) {
      var v = VEHICLES[i % VEHICLES.length];
      var instruction, hint, speak;
      if (variant === 'signal') {
        instruction = '신호를 요청하고, 초록불이 되면 건너요!';
        hint = '빨간불일 때는 기다려요. 초록불이 되면 건너기 버튼을 눌러요.';
        speak = '신호를 요청하고, 초록불이 되면 건너요.';
      } else if (variant === 'look') {
        instruction = '신호를 요청하고, 초록불이 되면 왼쪽·오른쪽을 살핀 뒤 건너요!';
        hint = '초록불이어도 왼쪽 보기와 오른쪽 보기로 차를 확인해요.';
        speak = '신호를 요청하고, 초록불이 되면 왼쪽과 오른쪽을 살핀 뒤 건너요.';
      } else {
        instruction = '신호등이 없어요. 왼쪽 → 오른쪽 → 다시 왼쪽을 살피고, 차가 멈추면 건너요!';
        hint = '왼쪽 보기 → 오른쪽 보기 → 다시 왼쪽 보기 순서로 살펴요.';
        speak = '신호등이 없어요. 왼쪽, 오른쪽, 다시 왼쪽을 살피고 차가 멈추면 건너요.';
      }
      out.push({
        id: 'cross-' + band + '-' + i,
        variant: variant,
        crossSteps: crossSteps,
        vehicle: v.emoji,
        vehicleKo: v.ko,
        instruction: instruction,
        hint: hint,
        speak: speak
      });
    }
    return out;
  }

  function renderTask(task, env) {
    var variant = task.variant;
    var crossSteps = task.crossSteps;
    var st = {
      signal: variant === 'signal' || variant === 'look' ? 'red' : 'off',
      signalGreen: false,
      waiting: false,
      lookedL: false,
      lookedR: false,
      lookIdx: 0,
      carStopped: variant === 'signal' || variant === 'look' ? true : false,
      step: 0
    };

    var chips = [];
    if (variant === 'signal') chips = ['신호 요청', '초록불', '건너기'];
    else if (variant === 'look') chips = ['신호 요청', '초록불', '좌우 살피기', '건너기'];
    else chips = ['왼쪽 보기', '오른쪽 보기', '다시 왼쪽 보기', '차가 멈춤', '건너기'];

    var chipsHtml = chips.map(function (c, i) {
      return '<span class="ts-step" data-chip="' + i + '">' + esc(c) + '</span>';
    }).join('');

    var lightHidden = (variant === 'unsignal') ? ' hidden' : '';
    env.stage.innerHTML = '<div class="ts-wrap">' +
      '<div class="ts-scene" id="tsScene" data-light="' + st.signal + '" data-step="0" data-variant="' + variant + '">' +
        '<div class="ts-stripes"></div>' +
        '<div class="ts-car" id="tsCar">' + task.vehicle + '</div>' +
        '<div class="ts-light" id="tsLight" data-light="' + st.signal + '"' + lightHidden + '>' +
          '<span class="ts-bulb red"></span><span class="ts-bulb green"></span>' +
          '<span class="ts-light-label" id="tsLightLabel">' + (st.signal === 'red' ? '빨간불' : '') + '</span>' +
        '</div>' +
        '<div class="ts-hero" id="tsHero" style="left:6%"><img src="../../assets/chars/char-eggmong.jpg" alt="에그몽"></div>' +
        '<div class="ts-goal" aria-hidden="true">🏫</div>' +
      '</div>' +
      '<div class="ts-steps" id="tsSteps">' + chipsHtml + '</div>' +
      '<div class="ts-controls">' +
        '<button class="btn-gold" type="button" id="askSignal"' + (variant === 'unsignal' ? ' hidden' : '') + '>🚦 신호 요청</button>' +
        '<button class="btn-blue" type="button" id="lookLeft"' + (variant === 'signal' ? ' hidden' : '') + '>⬅️ 왼쪽 보기</button>' +
        '<button class="btn-blue" type="button" id="lookRight"' + (variant === 'signal' ? ' hidden' : '') + '>➡️ 오른쪽 보기</button>' +
        '<button class="btn-gold" type="button" id="crossBtn">🚶 건너기</button>' +
      '</div>' +
      '</div>';

    var scene = document.getElementById('tsScene');
    var light = document.getElementById('tsLight');
    var lightLabel = document.getElementById('tsLightLabel');
    var hero = document.getElementById('tsHero');
    var car = document.getElementById('tsCar');
    var askBtn = document.getElementById('askSignal');
    var lookLeft = document.getElementById('lookLeft');
    var lookRight = document.getElementById('lookRight');
    var crossBtn = document.getElementById('crossBtn');

    function chip(i, text) {
      var el = scene.parentNode.querySelector('.ts-step[data-chip="' + i + '"]');
      if (el) {
        el.classList.add('is-done');
        if (text) el.textContent = text;
      }
    }
    function clearGlow() {
      Array.prototype.forEach.call(env.stage.querySelectorAll('.is-glow'), function (el) { el.classList.remove('is-glow'); });
    }
    function setLight(kind, label) {
      st.signal = kind;
      scene.setAttribute('data-light', kind);
      light.setAttribute('data-light', kind);
      if (lightLabel) lightLabel.textContent = label || '';
    }

    env.onGlow(function () {
      clearGlow();
      var target = null;
      if (variant !== 'unsignal' && !st.signalGreen) target = askBtn;
      else if (variant === 'look' && !(st.lookedL && st.lookedR)) target = st.lookedL ? lookRight : lookLeft;
      else if (variant === 'unsignal' && !st.carStopped) target = (st.lookIdx === 1) ? lookRight : lookLeft;
      else target = crossBtn;
      if (target && !target.hidden) target.classList.add('is-glow');
    });

    askBtn.addEventListener('click', function () {
      if (variant === 'unsignal' || st.signalGreen || st.waiting) return;
      clearGlow();
      st.waiting = true;
      setLight('wait', '빨간불 · 기다려요');
      scene.classList.add('miss-flash');
      window.setTimeout(function () { scene.classList.remove('miss-flash'); }, 400);
      chip(0);
      EGG.SFX.tap();
      env.setHint('빨간불이에요. 차가 멈출 때까지 기다려요…', 'try');
      window.setTimeout(function () {
        st.waiting = false;
        st.signalGreen = true;
        setLight('green', '초록불 · 건너요');
        chip(1);
        EGG.SFX.pop();
        if (variant === 'look') env.setHint('초록불이에요! 이제 왼쪽과 오른쪽을 살펴요.', 'good');
        else env.setHint('초록불이에요! 이제 건너도 좋아요.', 'good');
      }, 900);
    });

    lookLeft.addEventListener('click', function () {
      if (variant === 'signal') return;
      clearGlow();
      if (variant === 'look') {
        st.lookedL = true;
        EGG.SFX.tap();
        if (st.lookedL && st.lookedR) chip(2);
        else env.setHint('왼쪽을 봤어요. 이제 오른쪽을 살펴요.', 'good');
        return;
      }
      /* unsignal: left -> right -> left */
      if (st.lookIdx === 0) { st.lookIdx = 1; chip(0); EGG.SFX.tap(); env.setHint('왼쪽에 차가 없나요? 이제 오른쪽을 살펴요.', 'good'); }
      else if (st.lookIdx === 2) {
        st.lookIdx = 3; st.carStopped = true; car.classList.add('is-stopped'); chip(2); chip(3);
        EGG.SFX.pop();
        env.setHint('차가 멈췄어요! 이제 안전하게 건너요.', 'good');
      } else if (st.lookIdx === 1) {
        env.miss('이제는 오른쪽을 살펴볼 차례예요.');
      } else {
        env.setHint('이미 다 살폈어요. 건너기 버튼을 눌러요.', 'good');
      }
    });

    lookRight.addEventListener('click', function () {
      if (variant === 'signal') return;
      clearGlow();
      if (variant === 'look') {
        st.lookedR = true;
        EGG.SFX.tap();
        if (st.lookedL && st.lookedR) chip(2);
        else env.setHint('오른쪽을 봤어요. 이제 왼쪽을 살펴요.', 'good');
        return;
      }
      if (st.lookIdx === 1) { st.lookIdx = 2; chip(1); EGG.SFX.tap(); env.setHint('오른쪽에 차가 없나요? 다시 왼쪽을 한 번 더 살펴요.', 'good'); }
      else if (st.lookIdx === 0) {
        env.miss('왼쪽부터 살펴봐요. 왼쪽 → 오른쪽 → 다시 왼쪽!');
      } else {
        env.setHint('이제 왼쪽을 한 번 더 살펴요.', 'good');
      }
    });

    crossBtn.addEventListener('click', function () {
      clearGlow();
      if (variant === 'signal' || variant === 'look') {
        if (!st.signalGreen) {
          env.miss('빨간불이에요! 초록불이 될 때까지 기다려요.');
          return;
        }
        if (variant === 'look' && !(st.lookedL && st.lookedR)) {
          env.miss('초록불이어도 왼쪽과 오른쪽을 먼저 살펴요.');
          return;
        }
      } else if (!st.carStopped) {
        env.miss('차가 오는지 좌우를 먼저 살펴요. 왼쪽 → 오른쪽 → 다시 왼쪽!');
        return;
      }
      st.step += 1;
      scene.setAttribute('data-step', String(st.step));
      var pct = 6 + st.step * (80 / crossSteps);
      hero.style.left = pct.toFixed(1) + '%';
      EGG.SFX.tap();
      var lastChip = chips.length - 1;
      chip(lastChip, '건너기 ' + st.step + '/' + crossSteps);
      if (st.step >= crossSteps) {
        env.solve('안전하게 건너갔어요! 교통안전 지킴이!');
      }
    });
  }

  window.EGG_GAME_CONFIG = {
    id: 'traffic-safety-crosswalk', no: '12', world: 'life', worldLabel: 'Life World',
    title: 'Traffic Safety Crosswalk', subtitle: '안전한 횡단보도 · 신호등을 기다리고 좌우를 살핀 뒤 건너요',
    kicker: 'LIFE WORLD · 12 · TRAFFIC SAFETY',
    mascot: { img: '../../assets/chars/char-eggmong.jpg', name: '에그몽', line: '횡단보도에서는 멈추고, 보고, 건너요!' },
    howTo: [
      '🚦 신호 요청을 누르고 빨간불 동안 기다려요.',
      '초록불이 되면 왼쪽·오른쪽을 살펴요 (신호등이 없으면 왼쪽→오른쪽→다시 왼쪽).',
      '차가 멈추면 🚶 건너기 버튼을 여러 번 눌러 반대편까지 건너요.'
    ],
    bandNotes: {
      baby: '신호등 · 초록불에 건너기 (3걸음)',
      kids: '신호등 + 왼쪽·오른쪽 살피기 (3걸음)',
      junior: '신호등 없음 · 왼쪽→오른쪽→다시 왼쪽 (3걸음)',
      explorer: '신호등 없음 · 좌우 확인 후 4걸음'
    },
    learning: [
      '빨간불에는 멈추고 초록불에 건너는 규칙을 익혀요.',
      '건너기 전에 왼쪽·오른쪽을 살피는 습관을 배워요.',
      '신호등이 없는 곳에서 차가 멈추는지 확인하는 순서를 익혀요.'
    ],
    sources: [
      { label: 'NHTSA — Pedestrian Safety', text: '미국 NHTSA(National Highway Traffic Safety Administration) 보행자 안전 안내의 기본 수칙(신호 지키기, 좌우 살피기, 운전자와 눈 맞추기)을 어린이 놀이에 맞게 요약 (https://www.nhtsa.gov/road-safety/pedestrian-safety, 2026-12-23 확인). 신호등이 없는 곳은 "왼쪽 → 오른쪽 → 다시 왼쪽" 확인 순서로 단순화.' },
      { label: '안내', text: '자동차 애니메이션은 놀이용이며 실제 도로 상황의 판단을 대신하지 않습니다. 실제 길에서는 보호자와 함께 손을 잡고 건너요.' }
    ],
    about: '신호등을 요청해 기다리고, 초록불이 되면 좌우를 살핀 뒤 건너기 버튼으로 횡단보도를 건너는 교통안전 시뮬레이션입니다.',
    badge: { emoji: '🚸', title: '교통안전 지킴이', line: '횡단보도를 안전하게 다 건넜어요! 교통안전 지킴이 칭호를 받았어요.', speech: '와, 안전하게 건너갔어요! 교통안전 지킴이 칭호를 받았어요.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGGEngine.boot(window.EGG_GAME_CONFIG);
})();
