/* EGGMONG 5 Worlds Batch 2A · 07 Science World — States of Matter Lab
   Mechanic: drag the temperature slider for water — particles and state change live
   (solid ice below 0°C, liquid water 0–99°C, gas steam 100°C+). Match the mission and confirm. */
(function () {
  'use strict';
  var EGG = window.EGG5W2A;
  var esc = EGG.esc;

  var STATE = {
    solid: { id: 'solid', ko: 'Solid (ice)', emoji: '❄️', big: '❄️' },
    liquid: { id: 'liquid', ko: 'Liquid (water)', emoji: '💧', big: '💧' },
    gas: { id: 'gas', ko: 'Gas (steam)', emoji: '♨️', big: '♨️' }
  };

  function stateOf(t) {
    if (t < 0) return 'solid';
    if (t < 100) return 'liquid';
    return 'gas';
  }

  var BAND = {
    baby: { min: -10, max: 110, step: 30 },
    kids: { min: -10, max: 110, step: 20 },
    junior: { min: -10, max: 110, step: 5 },
    explorer: { min: -10, max: 110, step: 1 }
  };

  var EXPLORER_MISSIONS = [
    { state: 'solid', exact: -8 }, { state: 'liquid', exact: 25 }, { state: 'gas', exact: 110 },
    { state: 'solid', exact: -2 }, { state: 'liquid', exact: 65 }, { state: 'gas', exact: 103 }
  ];
  var STATE_SEQ = ['solid', 'liquid', 'gas', 'liquid', 'solid', 'gas'];

  function instructionFor(targetState, exact) {
    if (exact !== null && exact !== undefined) {
      return 'Set the water to ' + exact + '°C! (' + STATE[targetState].ko + ')';
    }
    if (targetState === 'solid') return 'Make the water ice (solid)! Move the slider to the cold side.';
    if (targetState === 'liquid') return 'Make the water liquid! Move the slider between 0°C and 100°C.';
    return 'Make the water steam (gas)! Move the slider to very hot.';
  }

  function buildTasks(band) {
    var cfg = BAND[band] || BAND.kids;
    var list = [];
    for (var i = 0; i < 6; i++) {
      var exact = null;
      var target;
      if (band === 'explorer') {
        exact = EXPLORER_MISSIONS[i].exact;
        target = EXPLORER_MISSIONS[i].state;
      } else {
        target = STATE_SEQ[i];
      }
      // collect every slider value that satisfies the mission
      var ok = [];
      for (var t = cfg.min; t <= cfg.max; t += cfg.step) {
        if (exact !== null) { if (t === exact) ok.push(t); }
        else if (stateOf(t) === target) ok.push(t);
      }
      var solveTemp = exact !== null ? exact : ok[Math.floor(ok.length / 2)];
      var startTemp = target === 'liquid' ? (i % 2 === 0 ? cfg.min : cfg.max) : 50;
      if (startTemp === solveTemp) startTemp = cfg.min;
      if (stateOf(startTemp) === target && exact === null) startTemp = cfg.max;
      list.push({
        id: 'matter-' + band + '-' + i,
        min: cfg.min, max: cfg.max, step: cfg.step,
        startTemp: startTemp,
        targetState: target,
        exactTemp: exact,
        range: [ok[0], ok[ok.length - 1]],
        solveTemp: solveTemp,
        instruction: instructionFor(target, exact),
        hint: target === 'solid'
          ? 'Solid water must be colder than 0°C. Move the slider to the far left.'
          : (target === 'liquid'
            ? 'Liquid water is 0°C or more and below 100°C. Move the slider to the middle.'
            : 'Gas (steam) is 100°C or more. Move the slider to the far right.'),
        speak: instructionFor(target, exact)
      });
    }
    return list;
  }

  function renderTask(task, env) {
    var min = task.min, max = task.max, step = task.step;
    var temp = task.startTemp;

    env.stage.innerHTML =
      '<div class="sm-wrap">' +
        '<p class="sm-goal" id="smGoal">Goal: ' + STATE[task.targetState].emoji + ' ' + esc(STATE[task.targetState].ko) +
          (task.exactTemp !== null ? ' · ' + task.exactTemp + '°C' : '') + '</p>' +
        '<div class="sm-lab">' +
          '<div class="sm-beaker" id="smBeaker">' +
            '<div class="sm-particles" id="smParticles" aria-hidden="true"></div>' +
            '<span class="sm-big" id="smBig" aria-hidden="true">💧</span>' +
          '</div>' +
          '<div class="sm-thermo">' +
            '<div class="sm-tempval" id="smTempVal">' + temp + '°C</div>' +
            '<div class="sm-statebadge" id="smState">💧 Liquid (water)</div>' +
          '</div>' +
        '</div>' +
        '<div class="sm-sliderwrap">' +
          '<input id="tempSlider" type="range" min="' + min + '" max="' + max + '" step="' + step + '" value="' + temp + '" aria-label="Temperature slider">' +
          '<div class="sm-scale"><span>❄️ ' + min + '°C</span><span>0°C · 100°C</span><span>' + max + '°C ♨️</span></div>' +
        '</div>' +
        '<button class="btn-gold" id="checkState" type="button">✅ Make it this</button>' +
      '</div>';

    var slider = document.getElementById('tempSlider');
    var tempVal = document.getElementById('smTempVal');
    var stateEl = document.getElementById('smState');
    var bigEl = document.getElementById('smBig');
    var partWrap = document.getElementById('smParticles');

    var dots = '';
    for (var i = 0; i < 12; i++) dots += '<i class="sm-p" data-p="' + i + '"></i>';
    partWrap.innerHTML = dots;
    var parts = partWrap.querySelectorAll('.sm-p');

    function layoutFor(st) {
      var out = [];
      for (var i = 0; i < 12; i++) {
        if (st === 'solid') {
          out.push({ x: 30 + (i % 4) * 14, y: 42 + Math.floor(i / 4) * 13 });
        } else if (st === 'liquid') {
          out.push({ x: 14 + ((i * 29) % 70), y: 64 + ((i * 17) % 28) });
        } else {
          out.push({ x: 8 + ((i * 41) % 84), y: 6 + ((i * 31) % 80) });
        }
      }
      return out;
    }
    var layouts = { solid: layoutFor('solid'), liquid: layoutFor('liquid'), gas: layoutFor('gas') };

    function update(t) {
      temp = t;
      var st = stateOf(t);
      if (tempVal) tempVal.textContent = t + '°C';
      if (stateEl) stateEl.textContent = STATE[st].emoji + ' ' + STATE[st].ko;
      if (bigEl) bigEl.textContent = STATE[st].big;
      var L = layouts[st];
      for (var i = 0; i < 12; i++) {
        parts[i].style.left = L[i].x + '%';
        parts[i].style.top = L[i].y + '%';
      }
    }

    function clearGlow() {
      Array.prototype.forEach.call(env.stage.querySelectorAll('.is-glow'), function (el) { el.classList.remove('is-glow'); });
    }
    env.onGlow(function () {
      clearGlow();
      slider.classList.add('is-glow');
      window.setTimeout(clearGlow, 2800);
    });

    slider.addEventListener('input', function () {
      update(Number(slider.value));
    });

    document.getElementById('checkState').addEventListener('click', function () {
      if (window.EGG2A_GAME.state.locked) return;
      var nowSt = stateOf(temp);
      var ok;
      if (task.exactTemp !== null) ok = (temp === task.exactTemp);
      else ok = (nowSt === task.targetState);
      if (ok) {
        env.solve('States of matter experiment complete! Temperature Scientist!');
        return;
      }
      EGG.SFX.wrong();
      if (task.exactTemp !== null) {
        var dir = temp < task.exactTemp ? 'to the right (warmer)' : 'to the left (colder)';
        env.miss('Now it is ' + temp + '°C. The goal is ' + task.exactTemp + '°C. Move the slider ' + dir + ' little by little.');
      } else {
        var order = { solid: 0, liquid: 1, gas: 2 };
        var dir2 = order[nowSt] < order[task.targetState] ? 'warmer to the right' : 'colder to the left';
        env.miss('Now it is ' + STATE[nowSt].ko + '. The goal is ' + STATE[task.targetState].ko + '. Move the slider ' + dir2 + ' and try again.');
      }
    });

    update(temp);
  }

  window.EGG_GAME_CONFIG = {
    id: 'states-of-matter-lab', no: '07', world: 'science', worldLabel: 'Science World',
    title: 'States of Matter Lab', subtitle: 'Temperature Lab · Solid, Liquid, Gas',
    kicker: 'SCIENCE WORLD · 07 · MATTER',
    mascot: { img: '../../assets/chars/char-bemong.jpg', name: 'Bemong', line: 'When you change the temperature, water can become ice or steam! Watch the particles.' },
    howTo: [
      'Move the temperature slider left and right. The state of the water and its particles change right away.',
      'Match the goal state shown at the top (solid, liquid or gas), or the goal temperature.',
      'Tap "✅ Make it this" to check. There is no penalty — you can move the slider again.'
    ],
    bandNotes: {
      baby: '30°C steps · feel big changes',
      kids: '20°C steps · tell the states apart',
      junior: '5°C steps · melting and boiling boundaries',
      explorer: '1°C steps · exact target temperature missions'
    },
    learning: [
      'Water colder than 0°C is solid (ice), from 0°C to below 100°C it is liquid (water), and at 100°C or more it is gas (steam).',
      'Solid particles are packed in a regular pattern, liquid particles flow, and gas particles spread out and move fast.',
      'See with your own eyes that changing the temperature changes the state.'
    ],
    sources: [
      { label: 'BBC Bitesize — Solids, liquids and gases', text: 'bbc.co.uk/bitesize/articles/z726m39 (search result checked 2026-12-23). In a solid, particles are packed close in a regular pattern and vibrate; in a liquid they are close but move randomly and flow; in a gas they are far apart and move fast. Heating and cooling cause changes of state (melting, freezing, evaporating, boiling, condensing).' },
      { label: 'BBC Bitesize — Changes of state (KS3)', text: 'bbc.co.uk/bitesize/articles/zvh44xs (search result checked 2026-12-23). Water melts at 0°C and boils at 100°C; particle explanation of changes of state.' },
      { label: 'Simplification', text: 'The particle picture is a classroom model reduced to 12 dots. In real life ice and water can exist together at 0°C, and evaporation happens below the boiling point — noted in the Parents Corner.' }
    ],
    about: 'An experiment game where you move a temperature slider to make water colder or hotter and watch the particle arrangement change for solid (ice), liquid (water) and gas (steam).',
    badge: { emoji: '🌡️', title: 'Temperature Scientist', line: 'You experimented with all three states of water!', speech: 'Wow, you completed the states of matter experiment! You earned the Temperature Scientist badge.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGG2AEngine.boot(window.EGG_GAME_CONFIG);
})();
