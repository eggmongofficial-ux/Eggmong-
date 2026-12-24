/* EGGMONG 5 Worlds Batch 4A · 18 Science World — Butterfly Life Cycle
   Mechanic: put the 4 metamorphosis stages in order (egg → caterpillar → chrysalis → butterfly),
   then act out each stage: look at the egg, feed the caterpillar, wait by the chrysalis and
   offer a flower to the butterfly. No penalty. */
(function () {
  'use strict';

  var STAGES = [
    { id: 'egg', name: 'Egg', action: 'leaf', actionLabel: '👀 Look at the leaf', taps: { baby: 1, kids: 1, junior: 1, explorer: 1 } },
    { id: 'caterpillar', name: 'Caterpillar', action: 'feed', actionLabel: '🍃 Feed a leaf', taps: { baby: 1, kids: 2, junior: 3, explorer: 4 } },
    { id: 'chrysalis', name: 'Chrysalis', action: 'wait', actionLabel: '⏳ Wait and watch', taps: { baby: 1, kids: 2, junior: 2, explorer: 3 } },
    { id: 'butterfly', name: 'Butterfly', action: 'nectar', actionLabel: '🌸 Offer a flower', taps: { baby: 1, kids: 2, junior: 2, explorer: 3 } }
  ];
  var ORDER = ['egg', 'caterpillar', 'chrysalis', 'butterfly'];
  var EXTRA = {
    baby: [], kids: [],
    junior: [{ id: 'ladybug', name: 'Ladybug', hint: 'A ladybug is a different insect — it is not a butterfly stage.' }],
    explorer: [{ id: 'ladybug', name: 'Ladybug', hint: 'A ladybug is a different insect — it is not a butterfly stage.' }, { id: 'beetle', name: 'Beetle', hint: 'A beetle is a different insect — it is not a butterfly stage.' }]
  };

  function stageName(id) {
    for (var i = 0; i < STAGES.length; i++) if (STAGES[i].id === id) return STAGES[i].name;
    for (var j = 0; j < EXTRA.explorer.length; j++) if (EXTRA.explorer[j].id === id) return EXTRA.explorer[j].name;
    return id;
  }
  function shuffle(arr, seed) {
    var a = arr.slice(), s = (seed >>> 0) || 1;
    for (var i = a.length - 1; i > 0; i--) {
      s = (s * 1664525 + 1013904223) >>> 0;
      var j = Math.floor((s / 4294967296) * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function buildRounds(band) {
    var out = [];
    for (var i = 0; i < 5; i++) {
      var cards = ORDER.concat((EXTRA[band] || []).map(function (x) { return x.id; }));
      out.push({
        qaId: 'bf-' + band + '-0' + (i + 1),
        order: ORDER.slice(), cards: shuffle(cards, 11 + i * 17 + band.length),
        prompt: 'Put the butterfly life-cycle stages in order: first, next, then, last.',
        speech: 'Put the butterfly life cycle stages in order: first, next, then, last. Tap a card, then tap its slot.'
      });
    }
    return out;
  }

  function artSvg(stage, tapPct) {
    var base = '<rect x="0" y="0" width="220" height="150" rx="18" fill="#EAF8EE"/>';
    if (stage === 'egg') {
      return '<svg class="bf-svg" viewBox="0 0 220 150" role="img" aria-label="Tiny egg on a leaf">' + base +
        '<path d="M40 118 Q110 70 180 118 Q110 132 40 118 Z" fill="#8BD98F"/>' +
        '<path d="M110 74 V122" stroke="#5FAF66" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="104" cy="96" r="6" fill="#FFF3B0" stroke="#E6C64B" stroke-width="2"/><circle cx="116" cy="102" r="5" fill="#FFF3B0" stroke="#E6C64B" stroke-width="2"/>' +
        '<text x="150" y="40" font-size="16" text-anchor="middle">🔍</text></svg>';
    }
    if (stage === 'caterpillar') {
      var body = '';
      for (var i = 0; i < 6; i++) {
        body += '<circle cx="' + (52 + i * 22) + '" cy="' + (86 + (i % 2) * 6) + '" r="14" fill="' + (i === 5 ? '#7BD389' : '#9BE39C') + '"/>';
      }
      return '<svg class="bf-svg" viewBox="0 0 220 150" role="img" aria-label="Hungry caterpillar on a leaf">' + base +
        '<path d="M24 122 Q110 84 196 122 Q110 140 24 122 Z" fill="#8BD98F"/>' +
        '<path d="M30 96 L54 108 L40 124 Z" fill="#8BD98F" opacity=".8"/>' +
        body +
        '<circle cx="172" cy="80" r="3" fill="#34445C"/><circle cx="180" cy="76" r="3" fill="#34445C"/>' +
        '<path d="M176 68 q4 -10 12 -12 M170 68 q-4 -10 -12 -12" stroke="#5FAF66" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
        '</svg>';
    }
    if (stage === 'chrysalis') {
      return '<svg class="bf-svg" viewBox="0 0 220 150" role="img" aria-label="Chrysalis hanging from a branch">' + base +
        '<path d="M20 46 Q110 30 200 46" stroke="#B58A5E" stroke-width="8" fill="none" stroke-linecap="round"/>' +
        '<path d="M100 44 q-6 22 2 34" stroke="#B58A5E" stroke-width="3" fill="none"/>' +
        '<ellipse cx="104" cy="98" rx="20" ry="30" fill="#A8E0B4" stroke="#7BC18A" stroke-width="3"/>' +
        '<path d="M92 86 q12 8 24 0 M90 100 q14 8 28 0 M92 114 q12 8 24 0" stroke="#7BC18A" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
        '<circle cx="104" cy="70" r="6" fill="#7BC18A"/>' +
        (tapPct > 0 ? '<circle cx="104" cy="98" r="40" fill="none" stroke="#FFD54F" stroke-width="5" stroke-dasharray="' + Math.round(tapPct * 2.5) + ' 260"/>' : '') +
        '</svg>';
    }
    return '<svg class="bf-svg" viewBox="0 0 220 150" role="img" aria-label="Butterfly with open wings">' + base +
      '<g>' +
        '<path d="M110 74 C70 26 22 40 44 82 C58 106 92 100 110 84 Z" fill="#FF9EC1"/>' +
        '<path d="M110 74 C150 26 198 40 176 82 C162 106 128 100 110 84 Z" fill="#FFB7D3"/>' +
        '<path d="M108 88 C78 112 40 116 56 132 C74 142 100 118 108 96 Z" fill="#B6A0F5"/>' +
        '<path d="M112 88 C142 112 180 116 164 132 C146 142 120 118 112 96 Z" fill="#C8B7FF"/>' +
        '<ellipse cx="110" cy="86" rx="5" ry="18" fill="#5C4B8A"/>' +
        '<path d="M108 68 q-8 -14 -18 -16 M112 68 q8 -14 18 -16" stroke="#5C4B8A" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
        '<circle cx="70" cy="66" r="5" fill="#FFFFFF" opacity=".85"/><circle cx="150" cy="66" r="5" fill="#FFFFFF" opacity=".85"/>' +
      '</g>' +
      '<text x="186" y="132" font-size="18" text-anchor="middle">🌸</text></svg>';
  }

  function cardIcon(id) {
    if (id === 'egg') return '<svg viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="22" rx="9" ry="12" fill="#FFF3B0" stroke="#E6C64B" stroke-width="2.4"/></svg>';
    if (id === 'caterpillar') return '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="10" cy="24" r="6" fill="#9BE39C"/><circle cx="19" cy="20" r="6" fill="#9BE39C"/><circle cx="28" cy="22" r="7" fill="#7BD389"/><circle cx="30" cy="20" r="1.6" fill="#34445C"/></svg>';
    if (id === 'chrysalis') return '<svg viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="24" rx="8" ry="12" fill="#A8E0B4" stroke="#7BC18A" stroke-width="2.4"/><path d="M20 12 V6" stroke="#B58A5E" stroke-width="3"/></svg>';
    if (id === 'butterfly') return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 20C12 8 2 12 8 22C11 27 17 25 20 22Z" fill="#FF9EC1"/><path d="M20 20C28 8 38 12 32 22C29 27 23 25 20 22Z" fill="#FFB7D3"/><ellipse cx="20" cy="22" rx="2" ry="6" fill="#5C4B8A"/></svg>';
    if (id === 'ladybug') return '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="22" r="12" fill="#FF6B6B"/><circle cx="20" cy="12" r="6" fill="#34445C"/><circle cx="15" cy="22" r="2.2" fill="#34445C"/><circle cx="25" cy="24" r="2.2" fill="#34445C"/><path d="M20 10 V34" stroke="#34445C" stroke-width="2"/></svg>';
    return '<svg viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="22" rx="12" ry="9" fill="#8E9BB5"/><circle cx="20" cy="12" r="5" fill="#5F6B82"/><path d="M20 13 V31" stroke="#5F6B82" stroke-width="2"/></svg>';
  }

  function render(ctx) {
    var r = ctx.round;
    var placed = [null, null, null, null];
    var selected = null;
    var phase = 'order';
    var growIdx = 0;
    var tapsDone = 0;

    function needTaps() { return STAGES[growIdx].taps[ctx.band] || 1; }

    function orderHtml() {
      var slots = '';
      for (var i = 0; i < 4; i++) {
        var id = placed[i];
        slots += '<button class="bf-slot' + (id ? ' is-filled' : '') + '" type="button" data-slot="' + i + '" aria-label="' +
          (id ? stageName(id) + ' placed' : 'Stage slot ' + (i + 1)) + '">' +
          '<span class="bf-slot-no">' + ['First', 'Next', 'Then', 'Last'][i] + '</span>' +
          '<span class="bf-slot-art">' + (id ? cardIcon(id) : '<span class="bf-q">?</span>') + '</span>' +
          '<span class="bf-slot-name">' + (id ? ctx.esc(stageName(id)) : (ctx.band === 'baby' ? 'Tap a card' : '?')) + '</span>' +
          '</button>';
      }
      var tray = r.cards.filter(function (id) { return placed.indexOf(id) === -1; }).map(function (id) {
        return '<button class="bf-card' + (selected === id ? ' is-sel' : '') + '" type="button" data-stage="' + id + '" aria-pressed="' + (selected === id) + '">' +
          cardIcon(id) + '<span>' + ctx.esc(stageName(id)) + '</span></button>';
      }).join('');
      return '<div class="bf-order">' +
        '<div class="bf-slots" role="group" aria-label="Life cycle order slots">' + slots + '</div>' +
        '<p class="bf-tray-title">Stage cards</p>' +
        '<div class="bf-tray" role="group" aria-label="Stage cards">' + tray + '</div>' +
      '</div>';
    }

    function growHtml() {
      var st = STAGES[growIdx];
      var need = needTaps();
      var dots = '';
      for (var i = 0; i < need; i++) dots += '<span class="bf-dot' + (i < tapsDone ? ' is-done' : '') + '"></span>';
      var pct = need ? tapsDone / need : 1;
      return '<div class="bf-grow">' +
        '<div class="bf-stage-art">' + artSvg(st.id, pct) + '</div>' +
        '<p class="bf-stage-title">' + ctx.esc(st.name) + ' <span class="bf-step">' + (growIdx + 1) + ' / 4</span></p>' +
        '<div class="bf-dots" aria-hidden="true">' + dots + '</div>' +
        '<button class="ctrl-btn ctrl-btn--primary bf-action" type="button" id="bfActionBtn" data-action="' + st.action + '">' + st.actionLabel + ' (' + Math.max(0, need - tapsDone) + ')</button>' +
      '</div>';
    }

    function statusText() {
      if (phase === 'order') {
        if (!selected) return 'Tap a stage card, then tap its place in the life cycle.';
        return 'Card picked up: ' + stageName(selected) + '. Where does it go?';
      }
      var st = STAGES[growIdx];
      if (st.id === 'egg') return 'A tiny egg sits on a leaf. Look closely!';
      if (st.id === 'caterpillar') return 'The caterpillar munches leaves and grows bigger. Feed it!';
      if (st.id === 'chrysalis') return 'Inside the chrysalis, big changes happen. Wait and watch!';
      return 'The butterfly is here! Offer it a flower for nectar.';
    }

    function paint() {
      var w = document.getElementById('bfMain');
      if (w) w.innerHTML = phase === 'order' ? orderHtml() : growHtml();
      var s = document.getElementById('bfStatus'); if (s) s.textContent = statusText();
      wire();
    }

    function wire() {
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-stage]'), function (b) {
        b.addEventListener('click', function () {
          if (ctx.isDone() || phase !== 'order') return;
          selected = b.getAttribute('data-stage');
          ctx.sfx('tap');
          paint();
          ctx.speak(stageName(selected));
        });
      });
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-slot]'), function (b) {
        b.addEventListener('click', function () { placeSlot(Number(b.getAttribute('data-slot'))); });
      });
      var ab = document.getElementById('bfActionBtn');
      if (ab) ab.addEventListener('click', function () { doAction(); });
    }

    function placeSlot(i) {
      if (ctx.isDone() || phase !== 'order') return;
      if (placed[i]) { ctx.note('That stage is already placed.'); return; }
      if (!selected) { ctx.note('Pick a stage card first, then tap its slot.'); ctx.sfx('oops'); return; }
      if (selected === r.order[i]) {
        placed[i] = selected;
        selected = null;
        ctx.sfx('pop');
        if (placed.filter(Boolean).length === 4) {
          phase = 'grow';
          growIdx = 0;
          tapsDone = 0;
          ctx.speak('Great! Now watch the butterfly grow. ' + statusText());
        }
        paint();
      } else {
        var extra = (EXTRA.explorer || []).concat(EXTRA.junior || []).filter(function (x) { return x.id === selected; })[0];
        var msg = extra ? extra.hint : (selected === r.order[i] ? '' : 'Think about where a butterfly starts: a tiny egg on a leaf comes first!');
        ctx.oops(msg);
        var el = ctx.stage.querySelector('[data-slot="' + i + '"]');
        if (el) { el.classList.add('is-shake'); window.setTimeout(function () { el.classList.remove('is-shake'); }, 400); }
      }
    }

    function doAction() {
      if (ctx.isDone() || phase !== 'grow') return;
      var st = STAGES[growIdx];
      tapsDone += 1;
      ctx.sfx(st.id === 'caterpillar' ? 'scrub' : (st.id === 'butterfly' ? 'pop' : 'tap'));
      if (tapsDone >= needTaps()) {
        if (growIdx >= 3) {
          phase = 'done';
          paint();
          ctx.complete({ praise: 'Butterfly life cycle complete! Egg → caterpillar → chrysalis → butterfly. 🦋', delay: 950 });
          return;
        }
        growIdx += 1;
        tapsDone = 0;
        ctx.speak(STAGES[growIdx].name + '! ' + statusText());
        paint();
      } else {
        paint();
      }
    }

    ctx.stage.innerHTML =
      '<div class="bf-wrap">' +
        '<div id="bfMain"></div>' +
        '<p class="bf-status" id="bfStatus" role="status">' + ctx.esc(statusText()) + '</p>' +
      '</div>';
    paint();

    window.W54A_QA = {
      solution: function () {
        var nextEmpty = -1;
        for (var i = 0; i < 4; i++) if (!placed[i]) { nextEmpty = i; break; }
        var wrong = null;
        for (var j = 0; j < r.cards.length; j++) {
          var c = r.cards[j];
          if (placed.indexOf(c) === -1 && c !== r.order[0]) { wrong = c; break; }
        }
        return {
          phase: phase, order: r.order.slice(), placed: placed.slice(), selected: selected,
          nextEmpty: nextEmpty, nextCard: nextEmpty >= 0 ? r.order[nextEmpty] : null,
          wrongCard: wrong, growIdx: growIdx, tapsDone: tapsDone, needTaps: phase === 'grow' ? needTaps() : 0,
          action: phase === 'grow' ? STAGES[growIdx].action : null, actionLabel: phase === 'grow' ? STAGES[growIdx].actionLabel : null
        };
      }
    };
  }

  window.EGG_4A_CONFIG = {
    id: 'butterfly-life-cycle', no: '18', world: 'science',
    title: 'Butterfly Life Cycle',
    kicker: 'SCIENCE WORLD · 18 · METAMORPHOSIS',
    sub: 'Sequence and watch the four stages of a butterfly: egg → caterpillar → chrysalis → butterfly.',
    mascot: 'char-qumong.jpg', mascotName: 'Qumong',
    mascotLine: 'A butterfly changes shape four times in its life! That big change is called metamorphosis.',
    howTo: [
      'Tap a stage card, then tap its place in the life cycle: first, next, then, last.',
      'When the order is right, act out each stage: look at the egg, feed the caterpillar, wait by the chrysalis and offer a flower.',
      'Wrong cards or out-of-order taps only wiggle and hint — no penalty.'
    ],
    bandNotes: {
      baby: '4 cards · 1 tap per stage',
      kids: '4 cards · 2 taps per stage',
      junior: '4 cards + 1 extra insect card · more taps',
      explorer: '4 cards + 2 extra insect cards · most taps'
    },
    factNote: 'A butterfly goes through four stages: egg, larva (caterpillar), pupa (chrysalis) and adult. Caterpillars eat leaves; butterflies sip nectar.',
    badge: 'Metamorphosis Explorer',
    completeFact: function () { return 'Egg → caterpillar → chrysalis → butterfly: four stages, one amazing change!'; },
    rounds: buildRounds,
    render: render
  };

  window.W54AGame.boot(window.EGG_4A_CONFIG);
})();
