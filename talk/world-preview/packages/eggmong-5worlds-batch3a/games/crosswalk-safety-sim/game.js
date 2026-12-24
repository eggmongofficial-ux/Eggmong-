/* EGGMONG 5 Worlds Batch 3A · 12 Life World — Crosswalk Safety Sim
   Mechanic: press the walk button and wait for the walk signal, look left-right-left,
   then hold a grown-up's hand and walk across. Explorer rounds add an unmarked
   crosswalk (look left-right-left, no signal).
   Based on NHTSA pedestrian safety: use crosswalks, look left-right-left, and children
   under 10 should walk with an adult. No timer, no penalty. Always hold a trusted
   adult's hand in real life. */
(function () {
  'use strict';

  var STEP_LABEL = {
    call: 'Press the walk button',
    left: 'Look left',
    right: 'Look right',
    walk: 'Hold a grown-up’s hand & walk'
  };

  var BAND_CFG = {
    baby: { steps: ['call', 'walk'], marked: true },
    kids: { steps: ['call', 'left', 'right', 'walk'], marked: true },
    junior: { steps: ['call', 'left', 'right', 'left', 'walk'], marked: true },
    explorer: { steps: ['call', 'left', 'right', 'left', 'walk'], marked: true, unmarkedRounds: [3, 4] }
  };
  var UNMARKED_STEPS = ['left', 'right', 'left', 'walk'];

  function buildRounds(band) {
    var cfg = BAND_CFG[band] || BAND_CFG.kids;
    var out = [];
    for (var i = 0; i < 5; i++) {
      var unmarked = !!cfg.unmarkedRounds && cfg.unmarkedRounds.indexOf(i) !== -1;
      var steps = unmarked ? UNMARKED_STEPS.slice() : cfg.steps.slice();
      var text = steps.map(function (s) { return STEP_LABEL[s]; }).join(', then ');
      out.push({
        qaId: 'cws-' + band + '-0' + (i + 1),
        steps: steps,
        marked: !unmarked,
        prompt: unmarked ? 'No signal here. Look left, look right, look left again, then walk safely.' : 'Press the walk button, wait for the walk signal, look left-right-left, then walk!',
        speech: (unmarked ? 'There is no signal at this crosswalk. ' : 'Press the walk button and wait for the walk signal. Then ') + 'Remember: ' + text + '.'
      });
    }
    return out;
  }

  function render(ctx) {
    var r = ctx.round;
    var state = { idx: 0, phase: 'idle', crossing: false, solved: false };

    function curStep() { return state.idx < r.steps.length ? r.steps[state.idx] : null; }

    ctx.stage.innerHTML =
      '<div class="cws-wrap">' +
        '<div class="cws-scene" id="cwsScene" data-phase="idle">' +
          '<svg viewBox="0 0 120 76" class="cws-bg-svg" aria-hidden="true">' +
            '<rect x="0" y="0" width="120" height="34" fill="#DFF1FF"/>' +
            '<circle cx="18" cy="10" r="6" fill="#FFD54F"/><ellipse cx="82" cy="10" rx="10" ry="4.5" fill="#FFFFFF"/>' +
            '<rect x="0" y="34" width="120" height="6" fill="#E3ECF5"/>' +
            '<rect x="0" y="40" width="120" height="30" fill="#8D99AB"/>' +
            '<g fill="#FFFFFF" opacity="0.92"><rect x="38" y="42" width="6" height="26" rx="1.5"/><rect x="50" y="42" width="6" height="26" rx="1.5"/><rect x="62" y="42" width="6" height="26" rx="1.5"/><rect x="74" y="42" width="6" height="26" rx="1.5"/></g>' +
            '<rect x="0" y="70" width="120" height="6" fill="#E3ECF5"/>' +
          '</svg>' +
          '<div class="cws-car" id="cwsCar" aria-hidden="true"><span>🚗</span></div>' +
          '<div class="cws-light" id="cwsLight" data-state="wait" aria-hidden="true">' +
            '<span class="cws-lamp cws-lamp--red" id="cwsLampRed"></span>' +
            '<span class="cws-lamp cws-lamp--green" id="cwsLampGreen"></span>' +
            '<span class="cws-light-label" id="cwsLightLabel">' + (r.marked ? 'WAIT' : 'NO SIGNAL') + '</span>' +
          '</div>' +
          '<img class="cws-egg" id="cwsEgg" src="../../assets/chars/char-eggmong.jpg" alt="Eggmong" width="40" height="40">' +
          '<div class="cws-eyes" id="cwsEyes" aria-hidden="true"></div>' +
        '</div>' +
        '<div class="cws-checklist" id="cwsChecklist" aria-label="Crossing checklist"></div>' +
        '<p class="cws-status" id="cwsStatus" role="status"></p>' +
        '<div class="cws-controls" role="group" aria-label="Crossing actions">' +
          (r.marked ? '<button class="ctrl-btn cws-btn" type="button" id="callBtn" data-act="call">🚦 Press walk button</button>' : '') +
          '<button class="ctrl-btn cws-btn" type="button" id="lookLeftBtn" data-act="left">👀 Look left</button>' +
          '<button class="ctrl-btn cws-btn" type="button" id="lookRightBtn" data-act="right">👀 Look right</button>' +
          '<button class="ctrl-btn ctrl-btn--primary cws-btn" type="button" id="walkBtn" data-act="walk">🚶 Hold hand &amp; walk</button>' +
        '</div>' +
        '<p class="cws-safety" role="note">🛡️ Safety note: in real life, always hold a trusted adult’s hand, stop at the curb, and look left-right-left before you cross.</p>' +
      '</div>';

    var scene = document.getElementById('cwsScene');
    var checklist = document.getElementById('cwsChecklist');
    var statusEl = document.getElementById('cwsStatus');
    var lightLabel = document.getElementById('cwsLightLabel');
    var eyes = document.getElementById('cwsEyes');

    function paintScene() {
      scene.setAttribute('data-phase', state.phase);
      ctx.stage.setAttribute('data-step', String(state.idx));
      ctx.stage.setAttribute('data-phase', state.phase);
      if (r.marked) {
        lightLabel.textContent = state.phase === 'ready' || state.phase === 'crossing' || state.phase === 'done' ? 'WALK' : 'WAIT';
        scene.querySelector('#cwsLight').setAttribute('data-state', (state.phase === 'ready' || state.phase === 'crossing' || state.phase === 'done') ? 'walk' : 'wait');
      } else {
        lightLabel.textContent = 'NO SIGNAL';
        scene.querySelector('#cwsLight').setAttribute('data-state', 'off');
      }
      var egg = document.getElementById('cwsEgg');
      egg.classList.toggle('is-crossing', state.crossing);
    }

    function paintChecklist() {
      var html = '';
      r.steps.forEach(function (s, i) {
        var done = i < state.idx;
        var cur = i === state.idx;
        html += '<span class="cws-check' + (done ? ' is-done' : '') + (cur ? ' is-cur' : '') + '">' + (done ? '✓ ' : (i + 1) + '. ') + ctx.esc(STEP_LABEL[s]) + '</span>';
      });
      checklist.innerHTML = html;
    }

    function setStatus(text) { statusEl.textContent = text; }

    function advance() {
      state.idx += 1;
      paintChecklist();
      paintScene();
    }

    function startWalk() {
      state.phase = 'crossing';
      state.crossing = true;
      ctx.sfx('step');
      paintScene();
      setStatus('Hold the grown-up’s hand. Look both ways once more — and walk!');
      ctx.later(function () {
        state.phase = 'done';
        state.crossing = true;
        paintScene();
        setStatus('You crossed safely! Great job.');
        state.solved = true;
        ctx.complete({ praise: 'You crossed safely! Wait, look left-right-left, then walk. 🚸', delay: 950 });
      }, 950);
    }

    function pressCall() {
      if (state.solved || ctx.isDone()) return;
      if (curStep() !== 'call') {
        if (curStep() === 'walk') { ctx.note('The walk signal is already on. Look both ways, then walk!'); return; }
        ctx.note('You already pressed the button. Follow the checklist!');
        return;
      }
      advance();
      state.phase = 'waiting';
      paintScene();
      setStatus('Wait for the walk signal… 🚦');
      ctx.sfx('tap');
      ctx.later(function () {
        if (state.solved || ctx.isDone()) return;
        state.phase = 'ready';
        paintScene();
        ctx.sfx('correct');
        var next = curStep();
        setStatus('The walk signal is on! Now: ' + STEP_LABEL[next] + '.');
      }, 700);
    }

    function pressLook(which) {
      if (state.solved || ctx.isDone()) return;
      var cur = curStep();
      if (cur === 'call') {
        ctx.oops('First press the walk button and wait for the walk signal.', true);
        return;
      }
      if (state.phase === 'waiting') {
        ctx.oops('The signal still says WAIT. Wait for the walk signal before you look and cross.', true);
        return;
      }
      if (cur === 'walk') {
        ctx.note('You already checked both ways. Now hold a grown-up’s hand and walk!');
        return;
      }
      if (cur !== which) {
        ctx.oops('Look ' + cur + ' first — the checklist shows the next step. Follow it in order.', false);
        return;
      }
      eyes.textContent = which === 'left' ? '👀 ⬅' : '👀 ➡';
      ctx.sfx('tap');
      advance();
      var next = curStep();
      if (next === 'walk') {
        setStatus('All clear! Hold a grown-up’s hand and tap Walk.');
      } else {
        setStatus('Good. Now ' + STEP_LABEL[next] + '.');
      }
    }

    function pressWalk() {
      if (state.solved || ctx.isDone()) return;
      var cur = curStep();
      if (cur !== 'walk') {
        if (state.phase === 'waiting') {
          ctx.oops('Wait for the walk signal! It is not safe to walk yet.', true);
        } else if (cur === 'call') {
          ctx.oops('Press the walk button and wait for the walk signal first.', true);
        } else {
          ctx.oops('Not yet! ' + STEP_LABEL[cur] + ' first. The checklist shows the order.', true);
        }
        return;
      }
      if (state.phase === 'waiting') {
        ctx.oops('Wait for the walk signal! It is not safe to walk yet.', true);
        return;
      }
      advance();
      startWalk();
    }

    var callBtn = document.getElementById('callBtn');
    if (callBtn) callBtn.addEventListener('click', pressCall);
    document.getElementById('lookLeftBtn').addEventListener('click', function () { pressLook('left'); });
    document.getElementById('lookRightBtn').addEventListener('click', function () { pressLook('right'); });
    document.getElementById('walkBtn').addEventListener('click', pressWalk);

    paintChecklist();
    paintScene();
    setStatus(r.marked ? 'Start at step 1: press the walk button.' : 'No signal here. Start at step 1: look left.');

    window.W5_QA = {
      solution: function () {
        return { steps: r.steps.slice(), marked: r.marked, phase: state.phase, step: state.idx };
      }
    };
  }

  window.EGG_3A_CONFIG = {
    id: 'crosswalk-safety-sim', no: '12', world: 'life',
    title: 'Crosswalk Safety Sim',
    kicker: 'LIFE WORLD · 12 · PEDESTRIAN SAFETY',
    sub: 'Wait for the walk signal, look left-right-left, hold a grown-up’s hand and walk across safely.',
    mascot: 'char-eggmong.jpg', mascotName: 'Eggmong',
    mascotLine: 'Stop. Look. Listen. And always hold a trusted adult’s hand before you cross!',
    howTo: [
      'Press 🚦 the walk button and wait until the signal shows WALK.',
      'Tap 👀 Look left, then right (and left again for JUNIOR and EXPLORER).',
      'Tap 🚶 Hold hand & walk to cross safely. There is no timer and no penalty.'
    ],
    bandNotes: {
      baby: 'Signal crossing · press, wait, walk',
      kids: 'Signal crossing · press, look left, look right, walk',
      junior: 'Signal crossing · press, look left-right-left, walk',
      explorer: 'Signal rounds + 2 unmarked crosswalks (look left-right-left)'
    },
    factNote: 'NHTSA: use marked crosswalks, look left-right-left before crossing, and children under 10 should cross with an adult. This is a practice simulation, not real traffic guidance.',
    badge: 'Safe Walker',
    rounds: buildRounds,
    render: render
  };

  window.W53AGame.boot(window.EGG_3A_CONFIG);
})();
