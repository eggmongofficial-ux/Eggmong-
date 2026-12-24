/* ============================================================
   03 · Invention Mixer — Future Lab
   Real mechanic: tap 2-3 parts onto the inventing table and press Invent!
   Deterministic recipe book returns the invention + a science principle card.
   Unknown mixes become a "brand-new idea" card (never a penalty).
   ============================================================ */
(function () {
  'use strict';

  var PARTS = {
    wheel: { name: 'Wheel', fn: 'wheels roll to carry things' },
    motor: { name: 'Motor', fn: 'the motor spins and makes power to move' },
    wing: { name: 'Wing', fn: 'wings lift a machine into the air' },
    propeller: { name: 'Propeller', fn: 'the propeller pushes air back to move forward' },
    sun: { name: 'Solar Panel', fn: 'a solar panel turns sunlight into electricity' },
    bulb: { name: 'Light Bulb', fn: 'the bulb glows when electricity flows through it' },
    battery: { name: 'Battery', fn: 'the battery stores electricity' },
    gear: { name: 'Gear', fn: 'gears change the speed and direction of a spin' },
    button: { name: 'Button', fn: 'the button closes the circuit to start the machine' },
    camera: { name: 'Camera', fn: 'the camera captures pictures' },
    screen: { name: 'Screen', fn: 'the screen shows information' },
    arm: { name: 'Robot Arm', fn: 'the arm can reach, lift and carry things' }
  };

  function partSvg(id) {
    switch (id) {
      case 'wheel': return '<circle cx="32" cy="32" r="22" fill="#E9EFF6" stroke="#5A6C85" stroke-width="8"/><circle cx="32" cy="32" r="7" fill="#64B5F6"/><path d="M32 14 V50 M14 32 H50" stroke="#A9B8CB" stroke-width="4"/>';
      case 'motor': return '<rect x="8" y="18" width="36" height="28" rx="8" fill="#FFB477"/><rect x="44" y="27" width="12" height="10" rx="3" fill="#9AA9BC"/><path d="M24 23 l-6 10 h8 l-4 11" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
      case 'wing': return '<path d="M6 40 Q20 12 58 16 Q44 30 30 44 Q18 48 6 40 Z" fill="#B6A0F5"/>';
      case 'propeller': return '<circle cx="32" cy="32" r="8" fill="#5A6C85"/><ellipse cx="32" cy="14" rx="7" ry="14" fill="#75DCC1"/><ellipse cx="48" cy="42" rx="7" ry="14" transform="rotate(120 48 42)" fill="#75DCC1"/><ellipse cx="16" cy="42" rx="7" ry="14" transform="rotate(240 16 42)" fill="#75DCC1"/>';
      case 'sun': return '<circle cx="32" cy="32" r="13" fill="#FFD54F"/><path d="M32 8 V14 M32 50 V56 M8 32 H14 M50 32 H56 M15 15 l4 4 M49 49 l4 4 M49 15 l-4 4 M15 49 l4 -4" stroke="#F0B429" stroke-width="4" stroke-linecap="round"/>';
      case 'bulb': return '<circle cx="32" cy="26" r="14" fill="#FFD54F"/><path d="M24 40 h16 v5 a8 8 0 0 1 -16 0 z" fill="#C9D3DF"/><path d="M26 24 q6 -6 12 0" fill="none" stroke="#F0B429" stroke-width="3"/>';
      case 'battery': return '<rect x="10" y="16" width="40" height="32" rx="8" fill="#34C77B"/><rect x="50" y="24" width="6" height="16" rx="3" fill="#34C77B"/><rect x="17" y="23" width="8" height="18" rx="2" fill="#FFFFFF"/><rect x="29" y="23" width="8" height="18" rx="2" fill="#FFFFFF"/><rect x="41" y="23" width="4" height="18" rx="2" fill="#FFFFFF" opacity=".6"/>';
      case 'gear': return '<circle cx="32" cy="32" r="17" fill="#9AA9BC"/><g fill="#9AA9BC"><rect x="28" y="6" width="8" height="12" rx="3"/><rect x="28" y="46" width="8" height="12" rx="3"/><rect x="6" y="28" width="12" height="8" rx="3"/><rect x="46" y="28" width="12" height="8" rx="3"/><rect x="26" y="8" width="12" height="8" rx="3" transform="rotate(45 32 32)"/><rect x="26" y="48" width="12" height="8" rx="3" transform="rotate(45 32 32)"/><rect x="8" y="26" width="8" height="12" rx="3" transform="rotate(45 32 32)"/><rect x="48" y="26" width="8" height="12" rx="3" transform="rotate(45 32 32)"/></g><circle cx="32" cy="32" r="8" fill="#FFFFFF"/><circle cx="32" cy="32" r="3" fill="#5A6C85"/>';
      case 'button': return '<circle cx="32" cy="34" r="18" fill="#FF6F9C"/><circle cx="32" cy="34" r="11" fill="#FF9DBD"/><circle cx="32" cy="32" r="4" fill="#FFFFFF" opacity=".8"/>';
      case 'camera': return '<rect x="8" y="18" width="48" height="32" rx="10" fill="#5A6C85"/><circle cx="32" cy="34" r="11" fill="#64B5F6"/><circle cx="32" cy="34" r="5" fill="#34445C"/><rect x="22" y="12" width="14" height="8" rx="3" fill="#5A6C85"/>';
      case 'screen': return '<rect x="6" y="12" width="52" height="36" rx="8" fill="#5A6C85"/><rect x="12" y="18" width="40" height="24" rx="4" fill="#BFE3FF"/><path d="M18 32 l6 -6 l5 5 l8 -8" fill="none" stroke="#2E86C8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
      case 'arm': return '<rect x="10" y="38" width="28" height="10" rx="5" fill="#FFB477"/><rect x="30" y="16" width="10" height="26" rx="5" fill="#FFB477"/><circle cx="12" cy="43" r="8" fill="#FFD54F"/><path d="M40 18 l10 -4 M40 24 l12 2" stroke="#5A6C85" stroke-width="4" stroke-linecap="round"/>';
      default: return '<circle cx="32" cy="32" r="20" fill="#E9EFF6"/>';
    }
  }

  /* Recipes: key = sorted part ids joined by '+'. slot count is part of the recipe. */
  var RECIPES = {
    'motor+wheel': { name: 'Rolling Car', how: 'A motor spins the wheels, and round wheels roll the car forward.' },
    'propeller+wing': { name: 'Flying Glider', how: 'The propeller pushes air backward, and the wings lift the glider up.' },
    'bulb+sun': { name: 'Solar Lamp', how: 'The solar panel turns sunlight into electricity that lights the bulb.' },
    'battery+button': { name: 'Beeping Buzzer', how: 'Pressing the button closes the circuit, so battery power makes a beep.' },
    'bulb+button': { name: 'Push-Button Lamp', how: 'The button completes the circuit and the bulb lights up.' },

    'motor+propeller+wing': { name: 'Mini Drone', how: 'The motor spins the propeller fast. Fast-moving air over the wings gives lift so the drone flies up.' },
    'battery+motor+wheel': { name: 'Electric Car', how: 'Battery → motor → wheels: stored electricity spins the motor, and the motor turns the wheels.' },
    'battery+bulb+motor': { name: 'Spinning Beacon', how: 'The motor slowly rotates the glowing bulb, so the light sweeps all around.' },
    'battery+motor+propeller': { name: 'Mini Fan', how: 'The motor turns the propeller blades, pushing air to make a cool breeze.' },
    'gear+motor+wheel': { name: 'Geared Scooter', how: 'Gears change how fast the motor turns the wheels — small gear for speed, big gear for pushing power.' },

    'battery+bulb+sun': { name: 'Solar Lantern', how: 'During the day the solar panel charges the battery; at night the battery lights the bulb.' },
    'battery+button+camera': { name: 'Instant Camera', how: 'The button triggers the shutter, and the battery powers the camera sensor to save a picture.' },
    'camera+gear+motor': { name: '360° Camera Spinner', how: 'Motor power turns the gear, and the gear slowly turns the camera to film in every direction.' },
    'motor+propeller+sun': { name: 'Solar Fan', how: 'The solar panel turns sunlight straight into electricity that spins the motor and propeller.' },

    'battery+screen+sun': { name: 'Solar Power Bank', how: 'The solar panel charges the battery, and the screen shows how much energy is stored.' },
    'arm+camera+motor': { name: 'Robot Inspector', how: 'The motor moves the robot arm so the camera can look inside pipes and machines.' },
    'arm+motor+wheel': { name: 'Delivery Robot', how: 'The motor drives the wheels, and the robot arm lifts and carries parcels.' },
    'propeller+sun+wing': { name: 'Solar Glider', how: 'Solar cells on the wings power the propeller, and the wings lift the glider on warm air.' },
    'battery+button+screen': { name: 'Smart Remote', how: 'The button sends a signal, the screen shows what you chose, and the battery keeps it running.' }
  };

  /* 20 missions (5 per band) */
  var ROUNDS = {
    baby: [
      { mission: 'Invent something that ROLLS on land!', prompt: 'Mission: Invent a Rolling Car! Pick 2 parts.', parts: ['wheel', 'motor'], hint: 'Try Wheel + Motor. Wheels roll!' },
      { mission: 'Invent something that FLIES in the sky!', prompt: 'Mission: Invent a Flying Glider! Pick 2 parts.', parts: ['wing', 'propeller'], hint: 'Try Wing + Propeller.' },
      { mission: 'Invent something that uses SUNSHINE to glow!', prompt: 'Mission: Invent a Solar Lamp! Pick 2 parts.', parts: ['sun', 'bulb'], hint: 'Try Solar Panel + Light Bulb.' },
      { mission: 'Invent something that BEEPS when you press it!', prompt: 'Mission: Invent a Beeping Buzzer! Pick 2 parts.', parts: ['battery', 'button'], hint: 'Try Battery + Button.' },
      { mission: 'Invent a lamp that turns on with a PRESS!', prompt: 'Mission: Invent a Push-Button Lamp! Pick 2 parts.', parts: ['bulb', 'button'], hint: 'Try Light Bulb + Button.' }
    ],
    kids: [
      { mission: 'Invent something that FLIES without a pilot!', prompt: 'Mission: Invent a Mini Drone! Pick 3 parts.', parts: ['wing', 'propeller', 'motor'], hint: 'Try Wing + Propeller + Motor.' },
      { mission: 'Invent something that ROLLS and carries people!', prompt: 'Mission: Invent an Electric Car! Pick 3 parts.', parts: ['wheel', 'motor', 'battery'], hint: 'Try Wheel + Motor + Battery.' },
      { mission: 'Invent a light that SPINS around!', prompt: 'Mission: Invent a Spinning Beacon! Pick 3 parts.', parts: ['bulb', 'battery', 'motor'], hint: 'Try Light Bulb + Battery + Motor.' },
      { mission: 'Invent something that makes a COOL BREEZE!', prompt: 'Mission: Invent a Mini Fan! Pick 3 parts.', parts: ['propeller', 'motor', 'battery'], hint: 'Try Propeller + Motor + Battery.' },
      { mission: 'Invent a bike that uses GEARS to go faster!', prompt: 'Mission: Invent a Geared Scooter! Pick 3 parts.', parts: ['wheel', 'gear', 'motor'], hint: 'Try Wheel + Gear + Motor.' }
    ],
    junior: [
      { mission: 'Invent a light that works at NIGHT after a sunny day!', prompt: 'Mission: Invent a Solar Lantern! Pick 3 parts.', parts: ['sun', 'battery', 'bulb'], hint: 'Try Solar Panel + Battery + Light Bulb.' },
      { mission: 'Invent a camera that takes a photo when you press!', prompt: 'Mission: Invent an Instant Camera! Pick 3 parts.', parts: ['camera', 'battery', 'button'], hint: 'Try Camera + Battery + Button.' },
      { mission: 'Invent a scooter that changes SPEED with gears!', prompt: 'Mission: Invent a Geared Scooter! Pick 3 parts.', parts: ['wheel', 'gear', 'motor'], hint: 'Try Wheel + Gear + Motor.' },
      { mission: 'Invent a cool breeze powered by SUNSHINE!', prompt: 'Mission: Invent a Solar Fan! Pick 3 parts.', parts: ['sun', 'motor', 'propeller'], hint: 'Try Solar Panel + Motor + Propeller.' },
      { mission: 'Invent a camera that spins all the way around!', prompt: 'Mission: Invent a 360° Camera Spinner! Pick 3 parts.', parts: ['camera', 'gear', 'motor'], hint: 'Try Camera + Gear + Motor.' }
    ],
    explorer: [
      { mission: 'Invent a charger that SHOWS its energy level!', prompt: 'Mission: Invent a Solar Power Bank! Pick 3 parts.', parts: ['sun', 'battery', 'screen'], hint: 'Try Solar Panel + Battery + Screen.' },
      { mission: 'Invent a machine that peeks inside PIPES!', prompt: 'Mission: Invent a Robot Inspector! Pick 3 parts.', parts: ['camera', 'arm', 'motor'], hint: 'Try Camera + Robot Arm + Motor.' },
      { mission: 'Invent something that CARRIES parcels on wheels!', prompt: 'Mission: Invent a Delivery Robot! Pick 3 parts.', parts: ['wheel', 'motor', 'arm'], hint: 'Try Wheel + Motor + Robot Arm.' },
      { mission: 'Invent a glider that flies with ONLY sunlight!', prompt: 'Mission: Invent a Solar Glider! Pick 3 parts.', parts: ['propeller', 'wing', 'sun'], hint: 'Try Propeller + Wing + Solar Panel.' },
      { mission: 'Invent a remote that SHOWS what you pressed!', prompt: 'Mission: Invent a Smart Remote! Pick 3 parts.', parts: ['screen', 'button', 'battery'], hint: 'Try Screen + Button + Battery.' }
    ]
  };

  var BAND_PARTS = {
    baby: ['wheel', 'motor', 'wing', 'propeller', 'sun', 'bulb', 'battery', 'button'],
    kids: ['wheel', 'motor', 'wing', 'propeller', 'battery', 'bulb', 'gear'],
    junior: ['wheel', 'motor', 'wing', 'propeller', 'battery', 'bulb', 'gear', 'sun', 'camera', 'button'],
    explorer: ['wheel', 'motor', 'wing', 'propeller', 'battery', 'bulb', 'gear', 'sun', 'camera', 'screen', 'arm', 'button']
  };

  function keyOf(list) { return list.slice().sort().join('+'); }

  window.W5BGame.boot({
    id: 'invention-mixer', no: '03', world: 'future', title: 'Invention Mixer',
    mascot: 'char-jjamong.jpg', mascotName: 'Jjamong',
    kicker: 'FUTURE LAB · ENGINEERING · MIX PARTS INTO INVENTIONS',
    sub: 'Tap parts onto the inventing table, press Invent, and discover how the machine works.',
    mascotLine: '“Mix two or three parts on the bench! Every invention comes with a science card telling you how it works.”',
    bandNotes: {
      baby: '2 parts · 8-part tray · 5 missions',
      kids: '3 parts · 7-part tray · 5 missions',
      junior: '3 parts · 10-part tray · 5 missions',
      explorer: '3 parts · 12-part tray · 5 missions'
    },
    howTo: [
      'Tap a part in the tray to place it on the inventing table. Tap a placed part to put it back.',
      'Fill every slot, then press ⚡ Invent! to see what your machine can do.',
      'If the mission is not solved yet, nothing is broken — swap a part and invent again.',
      'Solve all 5 missions to earn 5 stars and the Inventor badge.'
    ],
    factNote: 'Engineering fact: real inventors test many combinations before they find one that works.',
    badge: 'Junior Inventor',
    completeFact: function () { return 'Every invention combines simple parts — wheels, motors, energy and light — into a machine with a job to do.'; },
    rounds: function (band) {
      return ROUNDS[band].map(function (r, i) {
        return {
          qaId: 'im-' + band + '-0' + (i + 1),
          mission: r.mission, prompt: r.prompt, hint: r.hint,
          target: r.parts.slice(), targetName: (RECIPES[keyOf(r.parts)] || {}).name || ''
        };
      });
    },
    render: function (ctx) {
      var round = ctx.round;
      var partPool = BAND_PARTS[ctx.band].slice();
      var slotCount = ctx.band === 'baby' ? 2 : 3;
      var slots = [];
      for (var s = 0; s < slotCount; s++) slots.push(null);
      var attempts = 0;
      var solved = false;

      ctx.stage.innerHTML =
        '<div class="mix-wrap">' +
          '<p class="mix-mission" id="mixMission">🎯 ' + ctx.esc(round.mission) + '</p>' +
          '<div class="mix-bench" id="mixBench" aria-label="Inventing table">' +
            '<div class="mix-slots" id="mixSlots"></div>' +
            '<span class="mix-plus" aria-hidden="true">+</span>' +
            '<span class="mix-plus" aria-hidden="true">=</span>' +
            '<span class="mix-q" aria-hidden="true">❓</span>' +
          '</div>' +
          '<div class="mix-tray" id="mixTray" aria-label="Parts tray"></div>' +
          '<div class="mix-actions">' +
            '<button class="ctrl-btn ctrl-btn--primary" type="button" id="inventBtn" disabled>⚡ Invent!</button>' +
            '<button class="ctrl-btn" type="button" id="mixClearBtn">🧹 Clear</button>' +
          '</div>' +
          '<div class="mix-result" id="resultCard" hidden></div>' +
        '</div>';

      var slotsEl = document.getElementById('mixSlots');
      var trayEl = document.getElementById('mixTray');
      var inventBtn = document.getElementById('inventBtn');
      var resultEl = document.getElementById('resultCard');

      function renderSlots() {
        var html = '';
        for (var i = 0; i < slotCount; i++) {
          var p = slots[i];
          html += '<button class="mix-slot' + (p ? ' has-part' : '') + '" type="button" data-slot="' + i + '" aria-label="' + (p ? 'Remove ' + PARTS[p].name : 'Empty slot ' + (i + 1)) + '">' +
            (p ? '<svg viewBox="0 0 64 64" width="52" height="52" aria-hidden="true">' + partSvg(p) + '</svg><span class="slot-name">' + ctx.esc(PARTS[p].name) + '</span>'
               : '<span class="slot-empty">＋</span><span class="slot-name">Part ' + (i + 1) + '</span>') +
            '</button>';
        }
        slotsEl.innerHTML = html;
        Array.prototype.forEach.call(slotsEl.querySelectorAll('.mix-slot'), function (b) {
          b.addEventListener('click', function () {
            if (solved) return;
            var i = parseInt(b.getAttribute('data-slot'), 10);
            if (slots[i]) { slots[i] = null; ctx.sfx('tap'); renderSlots(); renderTray(); updateBtn(); }
          });
        });
      }

      function renderTray() {
        var html = '';
        partPool.forEach(function (id) {
          var used = slots.indexOf(id) !== -1;
          html += '<button class="part-btn' + (used ? ' is-used' : '') + '" type="button" data-part="' + id + '" aria-label="' + ctx.esc(PARTS[id].name) + '" aria-pressed="' + (used ? 'true' : 'false') + '">' +
            '<svg viewBox="0 0 64 64" width="42" height="42" aria-hidden="true">' + partSvg(id) + '</svg>' +
            '<span class="part-name">' + ctx.esc(PARTS[id].name) + '</span>' +
            '</button>';
        });
        trayEl.innerHTML = html;
        Array.prototype.forEach.call(trayEl.querySelectorAll('.part-btn'), function (b) {
          b.addEventListener('click', function () {
            if (solved) return;
            var id = b.getAttribute('data-part');
            if (slots.indexOf(id) !== -1) return;
            var free = slots.indexOf(null);
            if (free === -1) { ctx.note('The table is full! Tap a placed part to take it off.'); return; }
            slots[free] = id;
            ctx.sfx('pop');
            renderSlots(); renderTray(); updateBtn();
          });
        });
      }

      function updateBtn() {
        inventBtn.disabled = slots.indexOf(null) !== -1 || solved;
      }

      function partsRow(list) {
        return '<div class="mix-parts-row">' + list.map(function (id) {
          return '<span class="mix-part-mini"><svg viewBox="0 0 64 64" width="34" height="34" aria-hidden="true">' + partSvg(id) + '</svg>' + ctx.esc(PARTS[id].name) + '</span>';
        }).join('<span class="mix-op">+</span>') + '</div>';
      }

      inventBtn.addEventListener('click', function () {
        if (solved || slots.indexOf(null) !== -1) return;
        attempts += 1;
        var chosen = slots.filter(Boolean);
        var key = keyOf(chosen);
        var recipe = RECIPES[key];
        var isTarget = key === keyOf(round.target);
        var html = '';

        if (recipe) {
          html += '<p class="mix-result-kicker">' + (isTarget ? '🎉 MISSION COMPLETE!' : '💡 Invention discovered') + '</p>' +
            '<h3 class="mix-result-name">' + ctx.esc(recipe.name) + '</h3>' +
            partsRow(chosen) +
            '<p class="mix-how"><b>How it works:</b> ' + ctx.esc(recipe.how) + '</p>';
          if (!isTarget) {
            html += '<p class="mix-note">Cool invention! But the mission asks for: ' + ctx.esc(round.mission.replace(/^Invent /, '')) + ' Try changing one part.</p>';
          }
        } else {
          html += '<p class="mix-result-kicker">✨ Brand-new idea!</p>' +
            '<h3 class="mix-result-name">Maker’s Gadget</h3>' +
            partsRow(chosen) +
            '<p class="mix-how"><b>Your idea:</b> ' + ctx.esc(chosen.map(function (id) { return PARTS[id].fn; }).join('; ') + '.') + '</p>' +
            '<p class="mix-note">You invented a brand-new machine! It is not the mission invention yet — keep mixing.</p>';
        }
        resultEl.innerHTML = html;
        resultEl.hidden = false;
        if (isTarget) {
          solved = true;
          inventBtn.disabled = true;
          resultEl.classList.add('is-win');
          ctx.sfx('correct');
          ctx.complete({ praise: recipe.name + ' invented! 🎉', delay: 1600 });
        } else {
          ctx.sfx('pop');
          ctx.note('Not the mission machine yet — swap a part and press Invent again!');
        }
      });

      document.getElementById('mixClearBtn').addEventListener('click', function () {
        if (solved) return;
        slots = slots.map(function () { return null; });
        ctx.sfx('tap');
        resultEl.hidden = true; resultEl.innerHTML = '';
        renderSlots(); renderTray(); updateBtn();
      });

      renderSlots(); renderTray(); updateBtn();

      window.W5_QA = {
        solution: function () { return round.target.slice(); },
        slotCount: function () { return slotCount; }
      };
    }
  });
})();
