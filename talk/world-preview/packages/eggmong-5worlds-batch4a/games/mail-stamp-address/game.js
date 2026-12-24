/* EGGMONG 5 Worlds Batch 4A · 18 Life World — Mail Stamp & Address
   Mechanic: assemble a friendly pretend postcard — pick a greeting and put it in the message
   space, put the stamp in the top-right stamp box, write To: in the center, add a pretend town
   and a From: name. Then tap Mail it! Pretend names only — NO real addresses or personal data. */
(function () {
  'use strict';

  var GREETINGS = ['Hello!', 'Happy Birthday!', 'Thank you!', 'Have a nice day!'];
  var STAMP_COLORS = [
    { id: 'stamp-0', label: 'Star stamp', color: '#FFD54F', art: 'star' },
    { id: 'stamp-1', label: 'Flower stamp', color: '#FFB7C9', art: 'flower' },
    { id: 'stamp-2', label: 'Sun stamp', color: '#8EC5FF', art: 'sun' }
  ];
  var TO_NAMES = ['To: Grandma', 'To: Grandpa', 'To: My Friend', 'To: Teacher', 'To: Neighbor'];
  var TOWNS = ['Sunny Town', 'Maple Park', 'River City', 'Star Hill'];
  var FROM_NAME = 'From: Eggmong';

  var ZONE_LABEL = { message: 'Message', stamp: 'Stamp box', to: 'To:', town: 'Town', from: 'From:' };
  var STEP_BY_BAND = {
    baby: ['message', 'stamp', 'to'],
    kids: ['message', 'stamp', 'to', 'from'],
    junior: ['message', 'stamp', 'to', 'town', 'from'],
    explorer: ['message', 'stamp', 'to', 'town', 'from']
  };
  var ZONE_ORDER = ['from', 'message', 'stamp', 'to', 'town'];

  function rotate(arr, n) {
    var a = arr.slice();
    var out = [];
    for (var i = 0; i < a.length; i++) out.push(a[(i + n) % a.length]);
    return out;
  }

  function buildRounds(band) {
    var steps = STEP_BY_BAND[band] || STEP_BY_BAND.kids;
    var out = [];
    for (var i = 0; i < 5; i++) {
      var cards = [];
      var g = GREETINGS[i % GREETINGS.length];
      cards.push({ id: 'message-0', type: 'message', label: g, sub: 'Greeting card' });
      if (band === 'explorer') {
        cards.push({ id: 'message-1', type: 'message', label: GREETINGS[(i + 1) % GREETINGS.length], sub: 'Greeting card' });
      }
      var st = STAMP_COLORS[(i + (band === 'explorer' ? 1 : 0)) % STAMP_COLORS.length];
      cards.push({ id: st.id, type: 'stamp', label: st.label, sub: 'Stamp', color: st.color, art: st.art });
      if (band !== 'baby') {
        var st2 = STAMP_COLORS[(i + 1) % STAMP_COLORS.length];
        if (st2.id !== st.id) cards.push({ id: st2.id, type: 'stamp', label: st2.label, sub: 'Stamp', color: st2.color, art: st2.art });
      }
      var tos = rotate(TO_NAMES, i).slice(0, band === 'baby' ? 2 : 3);
      tos.forEach(function (t, k) { cards.push({ id: 'to-' + k, type: 'to', label: t, sub: 'Name card' }); });
      if (steps.indexOf('town') !== -1) {
        rotate(TOWNS, i).slice(0, 3).forEach(function (t, k) { cards.push({ id: 'town-' + k, type: 'town', label: t, sub: 'Town card' }); });
      }
      cards.push({ id: 'from-0', type: 'from', label: FROM_NAME, sub: 'From card' });
      // deterministic shuffle
      var s = 3 + i * 29 + band.length;
      var arr = cards.slice();
      for (var x = arr.length - 1; x > 0; x--) {
        s = (s * 1664525 + 1013904223) >>> 0;
        var y = Math.floor((s / 4294967296) * (x + 1));
        var tmp = arr[x]; arr[x] = arr[y]; arr[y] = tmp;
      }
      out.push({
        qaId: 'ms-' + band + '-0' + (i + 1),
        steps: steps.slice(), cards: arr,
        prompt: 'Build the pretend postcard: a greeting in the message space, a stamp in the top-right corner, the name in the middle, and a From: name.',
        speech: 'Build the pretend postcard. Pick a greeting card for the message space, put a stamp in the top right corner, pick the To name in the middle, and add a town and a From name. Then tap Mail it.'
      });
    }
    return out;
  }

  function stampArt(art, color) {
    if (art === 'star') return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="#FFFFFF"/></svg>';
    if (art === 'flower') return '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="#FFFFFF"><circle cx="12" cy="6.5" r="3.4"/><circle cx="17.2" cy="10.5" r="3.4"/><circle cx="15.2" cy="16.4" r="3.4"/><circle cx="8.8" cy="16.4" r="3.4"/><circle cx="6.8" cy="10.5" r="3.4"/></g><circle cx="12" cy="12" r="3" fill="#FFD54F"/></svg>';
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.6" fill="#FFFFFF"/><g stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"><path d="M12 2.6v2.4M12 19v2.4M2.6 12h2.4M19 12h2.4"/></g></svg>';
  }

  function render(ctx) {
    var r = ctx.round;
    var placed = {};
    var selected = null;
    var sent = false;

    function cardById(id) {
      for (var i = 0; i < r.cards.length; i++) if (r.cards[i].id === id) return r.cards[i];
      return null;
    }
    function stepDone(z) { return !!placed[z]; }

    function zoneText(z) {
      if (placed[z]) return placed[z].label;
      return '';
    }

    function postcardHtml() {
      function zone(z, cls) {
        var done = placed[z];
        return '<button class="ms-zone ms-zone--' + z + (done ? ' is-filled' : '') + '" type="button" data-zone="' + z + '" aria-label="' + ZONE_LABEL[z] + (done ? ': ' + ctx.esc(done.label) : ' (empty)') + '">' +
          '<span class="ms-zone-label">' + ZONE_LABEL[z] + '</span>' +
          (done ? (done.type === 'stamp'
            ? '<span class="ms-stamp" style="background:' + done.color + '">' + stampArt(done.art) + '</span>'
            : '<span class="ms-zone-text">' + ctx.esc(done.label) + '</span>') : '') +
          '</button>';
      }
      return '<div class="ms-card' + (sent ? ' is-sent' : '') + '" id="msCard">' +
        '<div class="ms-left">' +
          (r.steps.indexOf('from') !== -1 ? zone('from') : '') +
          '<div class="ms-message">' + zone('message') + '<p class="ms-lines" aria-hidden="true">— — — — — — —</p><p class="ms-lines" aria-hidden="true">— — — — —</p></div>' +
        '</div>' +
        '<div class="ms-divider" aria-hidden="true"></div>' +
        '<div class="ms-right">' +
          zone('stamp') +
          zone('to') +
          (r.steps.indexOf('town') !== -1 ? zone('town') : '') +
          '<div class="ms-mailbox" aria-hidden="true"><span>📮</span></div>' +
        '</div>' +
      '</div>';
    }

    function trayHtml() {
      return '<div class="ms-tray" role="group" aria-label="Postcard cards">' +
        r.cards.map(function (c) {
          var used = false;
          for (var k in placed) if (placed[k].id === c.id) used = true;
          var inner;
          if (c.type === 'stamp') inner = '<span class="ms-stamp ms-stamp--mini" style="background:' + c.color + '">' + stampArt(c.art) + '</span>';
          else inner = '<span class="ms-card-text">' + ctx.esc(c.label) + '</span>';
          var typeTag = c.type === 'message' ? 'Greeting' : (c.type === 'stamp' ? 'Stamp' : (c.type === 'to' ? 'To' : (c.type === 'town' ? 'Town' : 'From')));
          return '<button class="ms-cardbtn ms-cardbtn--' + c.type + (selected === c.id ? ' is-sel' : '') + (used ? ' is-used' : '') + '" type="button" data-card="' + c.id + '"' +
            (used ? ' disabled' : '') + ' aria-pressed="' + (selected === c.id) + '">' +
            '<span class="ms-type">' + typeTag + '</span>' + inner + '</button>';
        }).join('') +
      '</div>';
    }

    function statusText() {
      if (sent) return 'Your postcard is on its way! 🎉';
      var missing = r.steps.filter(function (z) { return !placed[z]; });
      if (!missing.length) return 'The postcard is ready! Tap 📮 Mail it!';
      if (!selected) return missing.length + ' part' + (missing.length === 1 ? '' : 's') + ' to go. Tap a card, then tap its spot on the postcard.';
      var c = cardById(selected);
      return 'Picked up: ' + c.label + '. Tap where it belongs on the postcard.';
    }

    function paint() {
      var w = document.getElementById('msMain');
      if (w) w.innerHTML = postcardHtml() + trayHtml();
      var s = document.getElementById('msStatus'); if (s) s.textContent = statusText();
      var doneCount = r.steps.filter(function (z) { return placed[z]; }).length;
      var c = document.getElementById('msCount'); if (c) c.textContent = doneCount + ' / ' + r.steps.length;
      wire();
    }

    function wire() {
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-card]'), function (b) {
        b.addEventListener('click', function () {
          if (ctx.isDone() || sent) return;
          selected = b.getAttribute('data-card');
          ctx.sfx('tap');
          paint();
          var c = cardById(selected);
          if (c) ctx.speak(c.label);
        });
      });
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-zone]'), function (b) {
        b.addEventListener('click', function () { place(b.getAttribute('data-zone')); });
      });
    }

    function place(zone) {
      if (ctx.isDone() || sent) return;
      if (placed[zone]) { ctx.note('That spot is already filled.'); return; }
      if (!selected) { ctx.note('Pick a card first, then tap its spot on the postcard.'); ctx.sfx('oops'); return; }
      var c = cardById(selected);
      if (!c) return;
      if (c.type === zone) {
        placed[zone] = c;
        selected = null;
        ctx.sfx('pop');
        paint();
        if (r.steps.every(function (z) { return placed[z]; })) {
          ctx.speak('The postcard is ready. Tap Mail it!');
        } else {
          ctx.speak('Nice! ' + c.label);
        }
      } else {
        var tip = zone === 'stamp' ? 'The stamp belongs in the stamp box at the top-right corner!'
          : zone === 'message' ? 'The greeting belongs in the message space on the left!'
          : zone === 'to' ? 'The name belongs on the To: line in the middle!'
          : zone === 'town' ? 'The town belongs on the Town: line under the name!'
          : 'The From: name belongs in the top-left corner!';
        ctx.oops('Not this spot. ' + tip);
        var el = ctx.stage.querySelector('[data-zone="' + zone + '"]');
        if (el) { el.classList.add('is-shake'); window.setTimeout(function () { el.classList.remove('is-shake'); }, 400); }
      }
    }

    function send() {
      if (ctx.isDone() || sent) return;
      var missing = r.steps.filter(function (z) { return !placed[z]; });
      if (missing.length) {
        ctx.oops('Wait! The postcard still needs: ' + missing.map(function (z) { return ZONE_LABEL[z]; }).join(', ') + '.');
        return;
      }
      sent = true;
      ctx.sfx('win');
      paint();
      ctx.speak('Off it goes to the mailbox!');
      ctx.later(function () {
        ctx.complete({ praise: 'Postcard sent! Stamp top-right, name in the middle. 📮', delay: 700 });
      }, 1000);
    }

    ctx.stage.innerHTML =
      '<div class="ms-wrap">' +
        '<div class="ms-head"><span class="ms-chip">Postcard parts: <b id="msCount">0 / ' + r.steps.length + '</b></span><span class="ms-chip">✉️ Pretend postcard</span></div>' +
        '<div id="msMain"></div>' +
        '<div class="ms-actions"><button class="ctrl-btn ctrl-btn--primary" type="button" id="msSendBtn">📮 Mail it!</button></div>' +
        '<p class="ms-status" id="msStatus" role="status">' + ctx.esc(statusText()) + '</p>' +
        '<p class="ms-note">Pretend postcard only! Never write your real home address or full name online — use a pretend name like these.</p>' +
      '</div>';
    document.getElementById('msSendBtn').addEventListener('click', send);
    paint();

    window.W54A_QA = {
      solution: function () {
        var plan = [];
        r.steps.forEach(function (z) {
          if (placed[z]) return;
          for (var i = 0; i < r.cards.length; i++) {
            var c = r.cards[i];
            var used = false;
            for (var k in placed) if (placed[k].id === c.id) used = true;
            if (c.type === z && !used) { plan.push({ zone: z, card: c.id }); break; }
          }
        });
        var wrongCard = null, wrongZone = null;
        for (var i = 0; i < r.cards.length; i++) {
          var c = r.cards[i];
          if (c.type === 'stamp') {
            var used = false;
            for (var k in placed) if (placed[k].id === c.id) used = true;
            if (!used) { wrongCard = c.id; wrongZone = 'message'; break; }
          }
        }
        return {
          steps: r.steps.slice(), placedZones: Object.keys(placed), plan: plan,
          missing: r.steps.filter(function (z) { return !placed[z]; }),
          sent: sent, wrongCard: wrongCard, wrongZone: wrongZone, selected: selected
        };
      }
    };
  }

  window.EGG_4A_CONFIG = {
    id: 'mail-stamp-address', no: '18', world: 'life',
    title: 'Mail Stamp & Address',
    kicker: 'LIFE WORLD · 18 · HOW MAIL WORKS',
    sub: 'Assemble a friendly pretend postcard: greeting in the message space, stamp in the top-right corner, name in the middle.',
    mascot: 'char-rocco.jpg', mascotName: 'Rocco',
    mascotLine: 'A real postcard has three important parts: the message, the stamp corner and the address in the middle.',
    howTo: [
      'Tap a card from the tray, then tap its spot on the postcard.',
      'Put the greeting in the message space, the stamp in the top-right stamp box, and the name on the To: line.',
      'When every part is placed, tap 📮 Mail it! Wrong spots only wiggle and explain — no penalty.'
    ],
    bandNotes: {
      baby: '3 parts: message · stamp · To',
      kids: '4 parts: + From',
      junior: '5 parts: + Town',
      explorer: '5 parts · extra greeting and stamp choices'
    },
    factNote: 'A stamp shows the mail service that payment was made. Mail carriers read the address in the middle and deliver the card to that home.',
    badge: 'Postcard Sender',
    completeFact: function () { return 'You built a postcard: message, stamp in the top-right corner and the name in the middle — that is how mail is sent!'; },
    rounds: buildRounds,
    render: render
  };

  window.W54AGame.boot(window.EGG_4A_CONFIG);
})();
