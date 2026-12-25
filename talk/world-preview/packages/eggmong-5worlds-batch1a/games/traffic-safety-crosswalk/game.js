/* EGGMONG 5 Worlds Batch 1A · 12 Life World — Traffic Safety Crosswalk
   Mechanic: request the signal, wait for green, look left/right, then tap to walk across (no forced timer). */
(function () {
  'use strict';
  var EGG = window.EGG5W;
  var esc = EGG.esc;

  var VEHICLES = [
    { emoji: '🚗', ko: 'Car' }, { emoji: '🚌', ko: 'Bus' }, { emoji: '🚲', ko: 'Bicycle' },
    { emoji: '🚕', ko: 'Taxi' }, { emoji: '🚚', ko: 'Truck' }, { emoji: '🏍️', ko: 'Motorcycle' }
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
        instruction = 'Ask for the signal, and cross when the light turns green!';
        hint = 'Wait while the light is red. When it turns green, tap the Cross button.';
        speak = 'Ask for the signal, and cross when the light turns green.';
      } else if (variant === 'look') {
        instruction = 'Ask for the signal, and when it turns green look left and right, then cross!';
        hint = 'Even on green, look left and right to check for cars.';
        speak = 'Ask for the signal, and when it turns green look left and right, then cross.';
      } else {
        instruction = 'No traffic light here. Look left → right → left again, and cross when the car stops!';
        hint = 'Look in order: left → right → left again.';
        speak = 'No traffic light here. Look left, right and left again, and cross when the car stops.';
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
    if (variant === 'signal') chips = ['Ask for signal', 'Green light', 'Cross'];
    else if (variant === 'look') chips = ['Ask for signal', 'Green light', 'Look both ways', 'Cross'];
    else chips = ['Look left', 'Look right', 'Look left again', 'Car stops', 'Cross'];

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
          '<span class="ts-light-label" id="tsLightLabel">' + (st.signal === 'red' ? 'Red light' : '') + '</span>' +
        '</div>' +
        '<div class="ts-hero" id="tsHero" style="left:6%"><img src="../../assets/chars/char-eggmong.jpg" alt="Eggmong"></div>' +
        '<div class="ts-goal" aria-hidden="true">🏫</div>' +
      '</div>' +
      '<div class="ts-steps" id="tsSteps">' + chipsHtml + '</div>' +
      '<div class="ts-controls">' +
        '<button class="btn-gold" type="button" id="askSignal"' + (variant === 'unsignal' ? ' hidden' : '') + '>🚦 Ask for signal</button>' +
        '<button class="btn-blue" type="button" id="lookLeft"' + (variant === 'signal' ? ' hidden' : '') + '>⬅️ Look left</button>' +
        '<button class="btn-blue" type="button" id="lookRight"' + (variant === 'signal' ? ' hidden' : '') + '>➡️ Look right</button>' +
        '<button class="btn-gold" type="button" id="crossBtn">🚶 Cross</button>' +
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
      setLight('wait', 'Red light · Wait');
      scene.classList.add('miss-flash');
      window.setTimeout(function () { scene.classList.remove('miss-flash'); }, 400);
      chip(0);
      EGG.SFX.tap();
      env.setHint('The light is red. Wait until the car stops…', 'try');
      window.setTimeout(function () {
        st.waiting = false;
        st.signalGreen = true;
        setLight('green', 'Green light · Go');
        chip(1);
        EGG.SFX.pop();
        if (variant === 'look') env.setHint('Green light! Now look left and right.', 'good');
        else env.setHint('Green light! It is safe to cross now.', 'good');
      }, 900);
    });

    lookLeft.addEventListener('click', function () {
      if (variant === 'signal') return;
      clearGlow();
      if (variant === 'look') {
        st.lookedL = true;
        EGG.SFX.tap();
        if (st.lookedL && st.lookedR) chip(2);
        else env.setHint('You looked left. Now look right.', 'good');
        return;
      }
      /* unsignal: left -> right -> left */
      if (st.lookIdx === 0) { st.lookIdx = 1; chip(0); EGG.SFX.tap(); env.setHint('No cars on the left? Now look right.', 'good'); }
      else if (st.lookIdx === 2) {
        st.lookIdx = 3; st.carStopped = true; car.classList.add('is-stopped'); chip(2); chip(3);
        EGG.SFX.pop();
        env.setHint('The car stopped! Now cross safely.', 'good');
      } else if (st.lookIdx === 1) {
        env.miss('It is time to look right now.');
      } else {
        env.setHint('You already looked both ways. Tap the Cross button.', 'good');
      }
    });

    lookRight.addEventListener('click', function () {
      if (variant === 'signal') return;
      clearGlow();
      if (variant === 'look') {
        st.lookedR = true;
        EGG.SFX.tap();
        if (st.lookedL && st.lookedR) chip(2);
        else env.setHint('You looked right. Now look left.', 'good');
        return;
      }
      if (st.lookIdx === 1) { st.lookIdx = 2; chip(1); EGG.SFX.tap(); env.setHint('No cars on the right? Look left one more time.', 'good'); }
      else if (st.lookIdx === 0) {
        env.miss('Start on the left: left → right → left again!');
      } else {
        env.setHint('Now look left one more time.', 'good');
      }
    });

    crossBtn.addEventListener('click', function () {
      clearGlow();
      if (variant === 'signal' || variant === 'look') {
        if (!st.signalGreen) {
          env.miss('The light is red! Wait until it turns green.');
          return;
        }
        if (variant === 'look' && !(st.lookedL && st.lookedR)) {
          env.miss('Even on green, look left and right first.');
          return;
        }
      } else if (!st.carStopped) {
        env.miss('Look both ways for cars first: left → right → left again!');
        return;
      }
      st.step += 1;
      scene.setAttribute('data-step', String(st.step));
      var pct = 6 + st.step * (80 / crossSteps);
      hero.style.left = pct.toFixed(1) + '%';
      EGG.SFX.tap();
      var lastChip = chips.length - 1;
      chip(lastChip, 'Step ' + st.step + '/' + crossSteps);
      if (st.step >= crossSteps) {
        env.solve('You crossed safely! Traffic Safety Helper!');
      }
    });
  }

  window.EGG_GAME_CONFIG = {
    id: 'traffic-safety-crosswalk', no: '12', world: 'life', worldLabel: 'Life World',
    title: 'Traffic Safety Crosswalk', subtitle: 'Safe crosswalk · Wait for the light and look both ways, then cross',
    kicker: 'LIFE WORLD · 12 · TRAFFIC SAFETY',
    mascot: { img: '../../assets/chars/char-eggmong.jpg', name: 'Eggmong', line: 'At the crosswalk: stop, look, and cross!' },
    howTo: [
      'Tap 🚦 Ask for signal, and wait while the light is red.',
      'When it turns green, look left and right (with no traffic light: left→right→left again).',
      'When the car stops, tap 🚶 Cross several times to walk across.'
    ],
    bandNotes: {
      baby: 'Traffic light · cross on green (3 steps)',
      kids: 'Traffic light + look left and right (3 steps)',
      junior: 'No traffic light · left→right→left again (3 steps)',
      explorer: 'No traffic light · look both ways, then 4 steps'
    },
    learning: [
      'Learns the rule: stop on red, cross on green.',
      'Builds the habit of looking left and right before crossing.',
      'Learns the order for checking whether cars stop where there is no traffic light.'
    ],
    sources: [
      { label: 'NHTSA — Pedestrian Safety', text: 'Child-friendly summary of the basic pedestrian safety rules from the US NHTSA (National Highway Traffic Safety Administration): obey signals, look both ways, and make eye contact with drivers (https://www.nhtsa.gov/road-safety/pedestrian-safety, checked 2026-12-23). Places with no traffic light are simplified to the "left → right → left again" check order.' },
      { label: 'Note', text: 'The car animation is for play and does not replace judging real road situations. On real streets, hold a grown-up\'s hand and cross together.' }
    ],
    about: 'A traffic safety simulation: ask for the signal and wait, look both ways when it turns green, then tap Cross to walk across the crosswalk.',
    badge: { emoji: '🚸', title: 'Traffic Safety Helper', line: 'You crossed the crosswalk safely! You earned the Traffic Safety Helper badge.', speech: 'Wow, you crossed safely! You earned the Traffic Safety Helper badge.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGGEngine.boot(window.EGG_GAME_CONFIG);
})();
