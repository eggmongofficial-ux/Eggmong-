/* EGGMONG 5 Worlds Batch 4A · 20 Life World — Bedtime Wind-Down Steps
   Mechanic: put the calm evening steps in order (clean up toys → warm bath → pajamas →
   brush teeth → story time → lights out) and then switch off the lamp for a gentle night scene.
   No timer, no penalty. */
(function () {
  'use strict';

  var STEPS = {
    toys: { id: 'toys', name: 'Clean up toys', emoji: '🧸', tip: 'First, put the toys away.' },
    bath: { id: 'bath', name: 'Warm bath', emoji: '🛁', tip: 'After toys comes a warm bath.' },
    pajamas: { id: 'pajamas', name: 'Pajamas on', emoji: '🩳', tip: 'After the bath, pajamas go on.' },
    teeth: { id: 'teeth', name: 'Brush teeth', emoji: '🪥', tip: 'After pajamas, brush those teeth!' },
    story: { id: 'story', name: 'Story time', emoji: '📖', tip: 'After teeth, story time is next.' },
    lights: { id: 'lights', name: 'Lights out', emoji: '💡', tip: 'Lights out is the very last step.' },
    screen: { id: 'screen', name: 'Loud video game', emoji: '📺', tip: 'Loud video games wake your brain up — they are not a calm bedtime step!' }
  };
  var FULL = ['toys', 'bath', 'pajamas', 'teeth', 'story', 'lights'];
  var ORDER_BY_BAND = {
    baby: ['toys', 'bath', 'pajamas', 'lights'],
    kids: ['toys', 'bath', 'pajamas', 'teeth', 'lights'],
    junior: FULL.slice(),
    explorer: FULL.slice()
  };

  function buildRounds(band) {
    var order = ORDER_BY_BAND[band] || ORDER_BY_BAND.kids;
    var out = [];
    for (var i = 0; i < 5; i++) {
      var cards = order.slice();
      if (band === 'explorer') cards.push('screen');
      // deterministic shuffle
      var s = 5 + i * 23 + band.length;
      var arr = cards.slice();
      for (var x = arr.length - 1; x > 0; x--) {
        s = (s * 1664525 + 1013904223) >>> 0;
        var y = Math.floor((s / 4294967296) * (x + 1));
        var tmp = arr[x]; arr[x] = arr[y]; arr[y] = tmp;
      }
      out.push({
        qaId: 'bd-' + band + '-0' + (i + 1),
        order: order.slice(), cards: arr,
        prompt: 'Put the calm bedtime steps in order: clean up toys first, then what? Finish with lights out.',
        speech: 'Put the calm bedtime steps in order. Tap a step card, then tap its place in the evening. Finish with lights out.'
      });
    }
    return out;
  }

  function nightSvg(lit) {
    return '<svg class="bd-svg" viewBox="0 0 240 150" role="img" aria-label="Bedtime room at night">' +
      '<rect x="0" y="0" width="240" height="150" rx="18" fill="' + (lit ? '#F3ECFF' : '#2E315C') + '"/>' +
      (lit ? '' : '<circle cx="204" cy="28" r="12" fill="#FFF0B8"/><circle cx="34" cy="26" r="1.6" fill="#FFFFFF"/><circle cx="74" cy="18" r="1.3" fill="#FFFFFF"/><circle cx="120" cy="26" r="1.5" fill="#FFFFFF"/><circle cx="160" cy="16" r="1.2" fill="#FFFFFF"/>') +
      '<rect x="16" y="100" width="208" height="42" rx="10" fill="' + (lit ? '#E7D7FF' : '#3D4275') + '"/>' +
      '<rect x="26" y="62" width="92" height="46" rx="10" fill="' + (lit ? '#FFFFFF' : '#7B84C4') + '"/>' +
      '<rect x="34" y="70" width="34" height="20" rx="8" fill="' + (lit ? '#CFE4FF' : '#59619E') + '"/>' +
      '<path d="M132 108 q26 -26 52 0 z" fill="' + (lit ? '#FFD54F' : '#8E96D6') + '"/>' +
      '<rect x="150" y="106" width="44" height="16" rx="8" fill="' + (lit ? '#FFB7C9' : '#6C74B8') + '"/>' +
      '<rect x="40" y="40" width="36" height="10" rx="5" fill="' + (lit ? '#FFE9A8' : '#4B5088') + '"/>' +
      '<circle cx="58" cy="58" r="10" fill="' + (lit ? '#FFD54F' : '#FFF0B8') + '" class="bd-lamp"/>' +
      '<path d="M58 68 V96" stroke="' + (lit ? '#B6A0F5' : '#4B5088') + '" stroke-width="5" stroke-linecap="round"/>' +
      '<text x="214" y="120" font-size="18" text-anchor="middle">🌙</text>' +
    '</svg>';
  }

  function render(ctx) {
    var r = ctx.round;
    var placed = r.order.map(function () { return null; });
    var selected = null;
    var phase = 'order';
    var lightsOut = false;

    function remainingCards() { return r.cards.filter(function (id) { return placed.indexOf(id) === -1; }); }
    function nextEmpty() {
      for (var i = 0; i < placed.length; i++) if (!placed[i]) return i;
      return -1;
    }

    function orderHtml() {
      var slots = '';
      for (var i = 0; i < r.order.length; i++) {
        var id = placed[i];
        var st = id ? STEPS[id] : null;
        slots += '<button class="bd-slot' + (id ? ' is-filled' : '') + '" type="button" data-slot="' + i + '" aria-label="' +
          (id ? 'Step ' + (i + 1) + ': ' + st.name : 'Evening step ' + (i + 1)) + '">' +
          '<span class="bd-slot-no">' + (i + 1) + '</span>' +
          '<span class="bd-slot-emoji" aria-hidden="true">' + (st ? st.emoji : '') + '</span>' +
          '<span class="bd-slot-name">' + (st ? ctx.esc(st.name) : (ctx.band === 'baby' ? 'Tap a card' : '')) + '</span>' +
          '</button>';
      }
      var tray = remainingCards().map(function (id) {
        var st = STEPS[id];
        return '<button class="bd-card' + (selected === id ? ' is-sel' : '') + (id === 'screen' ? ' is-distract' : '') + '" type="button" data-step="' + id + '" aria-pressed="' + (selected === id) + '">' +
          '<span class="bd-card-emoji" aria-hidden="true">' + st.emoji + '</span><span>' + ctx.esc(st.name) + '</span></button>';
      }).join('');
      return '<div class="bd-order">' +
        '<div class="bd-room">' + nightSvg(true) + '</div>' +
        '<div class="bd-slots" role="group" aria-label="Evening step slots">' + slots + '</div>' +
        '<p class="bd-tray-title">Step cards</p>' +
        '<div class="bd-tray" role="group" aria-label="Step cards">' + tray + '</div>' +
      '</div>';
    }

    function lightsHtml() {
      return '<div class="bd-lights">' +
        '<div class="bd-room' + (lightsOut ? ' is-night' : '') + '">' + nightSvg(!lightsOut) + '</div>' +
        '<button class="ctrl-btn ctrl-btn--primary bd-lampbtn" type="button" id="bdLightsBtn"' + (lightsOut ? ' disabled' : '') + '>💡 Lights out</button>' +
        '<p class="bd-lights-note">' + (lightsOut ? 'Good night! The room is calm and dark. 🌙' : 'All the steps are done. Tap the lamp to say good night!') + '</p>' +
      '</div>';
    }

    function statusText() {
      if (phase === 'lights') return lightsOut ? 'Good night! Sleep tight. 🌙' : 'Every step is in order! Last step: tap 💡 Lights out.';
      if (!selected) return nextEmpty() + ' of ' + r.order.length + ' steps placed. Tap a card, then tap its place in the evening.';
      return 'Picked up: ' + STEPS[selected].name + '. Where does it go?';
    }

    function paint() {
      var w = document.getElementById('bdMain');
      if (w) w.innerHTML = phase === 'order' ? orderHtml() : lightsHtml();
      var s = document.getElementById('bdStatus'); if (s) s.textContent = statusText();
      var c = document.getElementById('bdCount'); if (c) c.textContent = placed.filter(Boolean).length + ' / ' + r.order.length;
      wire();
    }

    function wire() {
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-step]'), function (b) {
        b.addEventListener('click', function () {
          if (ctx.isDone() || phase !== 'order') return;
          selected = b.getAttribute('data-step');
          ctx.sfx('tap');
          paint();
          ctx.speak(STEPS[selected].name);
        });
      });
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-slot]'), function (b) {
        b.addEventListener('click', function () { place(Number(b.getAttribute('data-slot'))); });
      });
      var lb = document.getElementById('bdLightsBtn');
      if (lb) lb.addEventListener('click', function () {
        if (ctx.isDone() || lightsOut) return;
        lightsOut = true;
        ctx.sfx('tap');
        paint();
        ctx.speak('Lights out. Good night!');
        ctx.later(function () {
          ctx.complete({ praise: 'Bedtime routine done — lights out, good night! 🌙', delay: 700 });
        }, 900);
      });
    }

    function place(i) {
      if (ctx.isDone() || phase !== 'order') return;
      if (placed[i]) { ctx.note('That spot is already filled.'); return; }
      if (!selected) { ctx.note('Pick a step card first, then tap its place.'); ctx.sfx('oops'); return; }
      if (selected === 'screen') {
        ctx.oops(STEPS.screen.tip);
        return;
      }
      if (selected === r.order[i]) {
        placed[i] = selected;
        selected = null;
        ctx.sfx('pop');
        if (nextEmpty() === -1) {
          phase = 'lights';
          ctx.speak('The evening steps are in order. Tap Lights out!');
        }
        paint();
      } else {
        ctx.oops('Not this spot. Hint: ' + STEPS[r.order[i]].tip);
        var el = ctx.stage.querySelector('[data-slot="' + i + '"]');
        if (el) { el.classList.add('is-shake'); window.setTimeout(function () { el.classList.remove('is-shake'); }, 400); }
      }
    }

    ctx.stage.innerHTML =
      '<div class="bd-wrap">' +
        '<div class="bd-head"><span class="bd-chip">Steps in order: <b id="bdCount">0 / ' + r.order.length + '</b></span><span class="bd-chip">🌙 Calm evening</span></div>' +
        '<div id="bdMain"></div>' +
        '<p class="bd-status" id="bdStatus" role="status">' + ctx.esc(statusText()) + '</p>' +
        '<p class="bd-note">A calm routine helps your body know it is time to sleep. Sweet dreams!</p>' +
      '</div>';
    paint();

    window.W54A_QA = {
      solution: function () {
        var ne = nextEmpty();
        var wrong = null;
        for (var i = 0; i < r.cards.length; i++) {
          var c = r.cards[i];
          if (placed.indexOf(c) === -1 && c !== r.order[0]) { wrong = c; break; }
        }
        return {
          order: r.order.slice(), placed: placed.slice(), selected: selected, phase: phase,
          lightsOut: lightsOut, nextEmpty: ne, nextCard: ne >= 0 ? r.order[ne] : null,
          wrongCard: wrong, cards: r.cards.slice()
        };
      }
    };
  }

  window.EGG_4A_CONFIG = {
    id: 'bedtime-winddown-steps', no: '20', world: 'life',
    title: 'Bedtime Wind-Down Steps',
    kicker: 'LIFE WORLD · 20 · EVENING ROUTINE',
    sub: 'Put the calm evening steps in order — clean up toys → warm bath → pajamas → brush teeth → story time → lights out.',
    mascot: 'char-rocco.jpg', mascotName: 'Rocco',
    mascotLine: 'A calm routine tells your body: time to rest! What comes first?',
    howTo: [
      'Tap a step card, then tap its place in the evening: 1, 2, 3 and so on.',
      'When all the steps are in order, tap 💡 Lights out for a calm night room.',
      'Wrong cards or out-of-order taps only wiggle and hint — no penalty, no timer.'
    ],
    bandNotes: {
      baby: '4 steps · toys → bath → pajamas → lights',
      kids: '5 steps · adds brush teeth',
      junior: 'All 6 steps',
      explorer: 'All 6 steps + 1 not-calm card to spot'
    },
    factNote: 'Doing the same calm steps every night helps children fall asleep faster. Bedtime routines work best without screens.',
    badge: 'Calm Bedtime Star',
    completeFact: function () { return 'You ordered the whole evening routine and switched off the light — a calm end to the day!'; },
    rounds: buildRounds,
    render: render
  };

  window.W54AGame.boot(window.EGG_4A_CONFIG);
})();
