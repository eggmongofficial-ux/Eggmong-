/* EGGMONG 5 Worlds Batch 1A · 10 Science World — Body Parts Builder
   Mechanic: match body-part cards to the right place on the figure; simple sensory / movement function only. */
(function () {
  'use strict';
  var EGG = window.EGG5W;
  var esc = EGG.esc;

  var PARTS = {
    eyes: { emoji: '👀', ko: 'Eye', func: 'We see with our eyes.', x: 50, y: 17.4 },
    ears: { emoji: '👂', ko: 'Ear', func: 'We hear with our ears.', x: 77.3, y: 22.8 },
    nose: { emoji: '👃', ko: 'Nose', func: 'We smell with our nose.', x: 50, y: 27.8 },
    mouth: { emoji: '👄', ko: 'Mouth', func: 'We eat and talk with our mouth.', x: 50, y: 36.1 },
    arm: { emoji: '💪', ko: 'Arm', func: 'We reach with our arms.', x: 21.7, y: 57.6 },
    hand: { emoji: '🖐️', ko: 'Hand', func: 'We touch and hold with our hands.', x: 16, y: 69.1 },
    leg: { emoji: '🦵', ko: 'Leg', func: 'Our legs support our body.', x: 60, y: 78.3 },
    foot: { emoji: '🦶', ko: 'Foot', func: 'We walk and run with our feet.', x: 61.7, y: 90.9 }
  };
  var ORDERS = {
    baby: ['eyes', 'ears', 'nose', 'mouth'],
    kids: ['eyes', 'ears', 'nose', 'mouth', 'hand', 'foot'],
    junior: ['eyes', 'ears', 'nose', 'mouth', 'arm', 'hand', 'leg', 'foot'],
    explorer: ['eyes', 'ears', 'nose', 'mouth', 'arm', 'hand', 'leg', 'foot']
  };

  function buildTasks(band) {
    var ids = ORDERS[band] || ORDERS.kids;
    var out = [];
    for (var i = 0; i < 6; i++) {
      /* rotate the order so every round feels a little different */
      var rot = ids.slice(i % ids.length).concat(ids.slice(0, i % ids.length));
      out.push({
        id: 'body-' + band + '-' + i,
        parts: rot.slice(),
        instruction: band === 'explorer' ? 'Read the description and place it on the right part of the body!' : 'Place each body part in the right spot!',
        hint: band === 'explorer' ? 'Think about which body part does that job.' : 'Match each body part name to its place on the body.',
        speak: band === 'explorer' ? 'Read the description and place it on the right part of the body.' : 'Place each body part in the right spot.'
      });
    }
    return out;
  }

  var BODY_SVG = '<svg viewBox="0 0 300 460" aria-hidden="true">' +
    '<ellipse cx="150" cy="446" rx="70" ry="10" fill="#E3ECF6"/>' +
    '<line x1="112" y1="220" x2="62" y2="300" stroke="#FFE0B2" stroke-width="22" stroke-linecap="round"/>' +
    '<line x1="188" y1="220" x2="238" y2="300" stroke="#FFE0B2" stroke-width="22" stroke-linecap="round"/>' +
    '<circle cx="52" cy="315" r="16" fill="#FFE0B2"/>' +
    '<circle cx="248" cy="315" r="16" fill="#FFE0B2"/>' +
    '<rect x="108" y="187" width="84" height="130" rx="30" fill="#B6E3F5"/>' +
    '<line x1="132" y1="317" x2="128" y2="400" stroke="#FFE0B2" stroke-width="24" stroke-linecap="round"/>' +
    '<line x1="168" y1="317" x2="172" y2="400" stroke="#FFE0B2" stroke-width="24" stroke-linecap="round"/>' +
    '<ellipse cx="118" cy="414" rx="22" ry="10" fill="#FFE0B2"/>' +
    '<ellipse cx="182" cy="414" rx="22" ry="10" fill="#FFE0B2"/>' +
    '<ellipse cx="66" cy="105" rx="12" ry="18" fill="#FFE0B2"/>' +
    '<ellipse cx="234" cy="105" rx="12" ry="18" fill="#FFE0B2"/>' +
    '<circle cx="150" cy="105" r="82" fill="#FFE9C9"/>' +
    '<path d="M74 84 Q150 8 226 84 Q150 44 74 84 Z" fill="#8D6E63"/>' +
    '</svg>';

  function renderTask(task, env) {
    var band = env.band;
    var explorer = band === 'explorer';
    var slotsHtml = task.parts.map(function (id) {
      var p = PARTS[id];
      return '<button class="body-slot" type="button" data-slot="' + id + '" style="left:' + p.x + '%;top:' + p.y + '%" aria-label="Body spot">?</button>';
    }).join('');
    var cardsHtml = task.parts.map(function (id) {
      var p = PARTS[id];
      if (explorer) {
        return '<button class="body-part" type="button" data-part="' + id + '">' +
          '<span class="bp-label">' + esc(p.func) + '</span></button>';
      }
      return '<button class="body-part" type="button" data-part="' + id + '">' +
        '<span class="bp-emoji" aria-hidden="true">' + p.emoji + '</span>' +
        '<span class="bp-label">' + esc(p.ko) + '</span></button>';
    }).join('');

    env.stage.innerHTML = '<div class="bp-wrap">' +
      '<div class="bp-figure" id="bpFigure">' + BODY_SVG + slotsHtml + '</div>' +
      '<p class="bp-func" id="bpFunc">' + (explorer ? 'Read the job description and find the right spot.' : 'Pick a body part, then tap its spot on the body.') + '</p>' +
      '<div class="bp-parts" id="bpParts">' + cardsHtml + '</div>' +
      '</div>';

    var partsEl = document.getElementById('bpParts');
    var figure = document.getElementById('bpFigure');
    var funcEl = document.getElementById('bpFunc');
    var selected = null;
    var placed = 0;

    function clearGlow() {
      Array.prototype.forEach.call(env.stage.querySelectorAll('.is-glow'), function (el) { el.classList.remove('is-glow'); });
    }
    env.onGlow(function () {
      clearGlow();
      if (!selected) {
        var first = partsEl.querySelector('.body-part:not(.is-used)');
        if (first) { selected = first.getAttribute('data-part'); first.classList.add('is-selected'); }
      }
      if (!selected) return;
      var card = partsEl.querySelector('.body-part[data-part="' + selected + '"]');
      var slot = figure.querySelector('.body-slot[data-slot="' + selected + '"]');
      if (card) card.classList.add('is-glow');
      if (slot) slot.classList.add('is-glow');
      window.setTimeout(clearGlow, 2600);
    });

    partsEl.addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('.body-part') : null;
      if (!btn || btn.classList.contains('is-used')) return;
      clearGlow();
      Array.prototype.forEach.call(partsEl.querySelectorAll('.body-part'), function (el) { el.classList.remove('is-selected'); });
      if (selected === btn.getAttribute('data-part')) { selected = null; return; }
      selected = btn.getAttribute('data-part');
      btn.classList.add('is-selected');
      EGG.SFX.tap();
      env.setHint('Now tap the right spot on the body.', 'good');
    });

    figure.addEventListener('click', function (ev) {
      var slot = ev.target.closest ? ev.target.closest('.body-slot') : null;
      if (!slot || slot.classList.contains('is-filled')) return;
      if (!selected) { env.miss('First pick a body part from below.'); return; }
      var sid = slot.getAttribute('data-slot');
      if (sid === selected) {
        var p = PARTS[selected];
        clearGlow();
        slot.classList.add('is-filled');
        slot.textContent = p.emoji;
        var card = partsEl.querySelector('.body-part[data-part="' + selected + '"]');
        if (card) { card.classList.remove('is-selected'); card.classList.add('is-used'); }
        selected = null;
        placed += 1;
        EGG.SFX.pop();
        if (funcEl) funcEl.textContent = p.emoji + ' ' + p.ko + ' — ' + p.func;
        if (placed === task.parts.length) {
          env.solve('You placed every body part in its spot! Body Doctor!');
        }
      } else {
        slot.classList.add('is-shake');
        window.setTimeout(function () { slot.classList.remove('is-shake'); }, 420);
        env.miss('That spot is not right. Think again about which part goes there.');
      }
    });
  }

  window.EGG_GAME_CONFIG = {
    id: 'body-parts-builder', no: '10', world: 'science', worldLabel: 'Science World',
    title: 'Body Parts Builder', subtitle: 'Match the body parts · Place each part and learn what it does',
    kicker: 'SCIENCE WORLD · 10 · OUR BODY',
    mascot: { img: '../../assets/chars/char-eggmong.jpg', name: 'Eggmong', line: 'Where are our eyes, nose, mouth, hands and feet, and what do they do?' },
    howTo: [
      'Tap one body part card below.',
      'Tap the right spot on the body picture and it fits right in.',
      'It tells you the simple job that part does. No penalty for wrong tries.'
    ],
    bandNotes: {
      baby: '4 face parts (eyes·ears·nose·mouth)',
      kids: '6 parts (+hands·feet)',
      junior: '8 parts (+arms·legs) · match by name',
      explorer: '8 parts · match from the job description only'
    },
    learning: [
      'Learns the simple jobs of the eyes, ears, nose and mouth for the senses.',
      'Learns the simple movement jobs of the hands, feet, arms and legs.',
      'EXPLORER reads the job description and works out the body part.'
    ],
    sources: [
      { label: 'Our body\'s senses and movement', text: 'Original child-friendly summary of the common elementary science curriculum content on basic senses and movement: eyes (seeing), ears (hearing), nose (smelling), mouth (eating·talking), hands (touching·holding), feet (walking·running).' },
      { label: 'Note', text: 'This game is not for medical diagnosis, treatment or prescription. It is an educational game about the simple jobs of the body. If you have questions about your body or something hurts, talk with a parent or teacher.' }
    ],
    about: 'A game where you place body part cards in the right spot on a body picture. It tells you the simple sense or movement job of each part in one sentence.',
    badge: { emoji: '🫀', title: 'Body Doctor', line: 'You placed every body part in its spot! You earned the Body Doctor badge.', speech: 'Wow, you matched every body part! You earned the Body Doctor badge.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGGEngine.boot(window.EGG_GAME_CONFIG);
})();
