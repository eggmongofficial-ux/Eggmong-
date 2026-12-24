/* EGGMONG 5 Worlds Batch 2A · 07 Brain World — Sequence Story Order
   Mechanic: tap two scene cards to swap their places, then check the time order. */
(function () {
  'use strict';
  var EGG = window.EGG5W2A;
  var esc = EGG.esc;

  var STORIES = {
    baby: [
      { title: 'Planting a Flower', cards: [
        { id: 'a', emoji: '🕳️', cap: 'Dig a hole in the soil' }, { id: 'b', emoji: '🌱', cap: 'Plant the seed' }, { id: 'c', emoji: '🌷', cap: 'The flower blooms' } ] },
      { title: 'A Rainy Day', cards: [
        { id: 'a', emoji: '☁️', cap: 'Clouds roll in' }, { id: 'b', emoji: '🌧️', cap: 'It starts to rain' }, { id: 'c', emoji: '☂️', cap: 'Open the umbrella' } ] },
      { title: 'Paper Boat', cards: [
        { id: 'a', emoji: '📄', cap: 'Fold the paper' }, { id: 'b', emoji: '⛵', cap: 'Float it on water' }, { id: 'c', emoji: '🌊', cap: 'The boat floats away' } ] },
      { title: 'Bath Time', cards: [
        { id: 'a', emoji: '🛁', cap: 'Fill the tub with water' }, { id: 'b', emoji: '🧼', cap: 'Wash with soap' }, { id: 'c', emoji: '🧸', cap: 'All clean!' } ] },
      { title: 'Sandwich', cards: [
        { id: 'a', emoji: '🍞', cap: 'Take out the bread' }, { id: 'b', emoji: '🥪', cap: 'Add the filling' }, { id: 'c', emoji: '😋', cap: 'Eat it happily' } ] },
      { title: 'Drawing', cards: [
        { id: 'a', emoji: '🖍️', cap: 'Take out the crayons' }, { id: 'b', emoji: '🎨', cap: 'Draw a picture' }, { id: 'c', emoji: '🖼️', cap: 'Hang it on the wall' } ] }
    ],
    kids: [
      { title: 'Growing a Plant', cards: [
        { id: 'a', emoji: '🌱', cap: 'Plant the seed' }, { id: 'b', emoji: '💧', cap: 'Water it' }, { id: 'c', emoji: '🌿', cap: 'A sprout appears' }, { id: 'd', emoji: '🌻', cap: 'The flower opens' } ] },
      { title: 'Popcorn', cards: [
        { id: 'a', emoji: '🌽', cap: 'Get the corn ready' }, { id: 'b', emoji: '🍳', cap: 'Put it in the pan' }, { id: 'c', emoji: '🍿', cap: 'Pop, pop, pop!' }, { id: 'd', emoji: '🥣', cap: 'Put it in a bowl' } ] },
      { title: 'A Letter', cards: [
        { id: 'a', emoji: '✍️', cap: 'Write a letter' }, { id: 'b', emoji: '✉️', cap: 'Put it in an envelope' }, { id: 'c', emoji: '📮', cap: 'Drop it in the mailbox' }, { id: 'd', emoji: '📬', cap: 'A reply arrives' } ] },
      { title: 'Snowman', cards: [
        { id: 'a', emoji: '❄️', cap: 'Gather the snow' }, { id: 'b', emoji: '⚪', cap: 'Roll a big snowball' }, { id: 'c', emoji: '⚪', cap: 'Stack a small snowball on top' }, { id: 'd', emoji: '🥕', cap: 'Make a face' } ] },
      { title: 'Birthday Party', cards: [
        { id: 'a', emoji: '🎈', cap: 'Blow up the balloons' }, { id: 'b', emoji: '🎂', cap: 'Get the cake ready' }, { id: 'c', emoji: '🕯️', cap: 'Blow out the candles' }, { id: 'd', emoji: '🎁', cap: 'Open the presents' } ] },
      { title: 'The Library', cards: [
        { id: 'a', emoji: '📚', cap: 'Pick a book' }, { id: 'b', emoji: '🪪', cap: 'Make a library card' }, { id: 'c', emoji: '📖', cap: 'Read the book' }, { id: 'd', emoji: '🔄', cap: 'Return the book' } ] }
    ],
    junior: [
      { title: 'Baking Bread', cards: [
        { id: 'a', emoji: '🥣', cap: 'Add the flour' }, { id: 'b', emoji: '🥖', cap: 'Knead the dough' }, { id: 'c', emoji: '⏳', cap: 'Let the dough rise' }, { id: 'd', emoji: '🔥', cap: 'Bake it in the oven' }, { id: 'e', emoji: '🍞', cap: 'Cool it and eat' } ] },
      { title: 'Growing a Garden', cards: [
        { id: 'a', emoji: '🌱', cap: 'Plant the seed' }, { id: 'b', emoji: '💧', cap: 'Water it' }, { id: 'c', emoji: '🌿', cap: 'Pull the weeds' }, { id: 'd', emoji: '🌼', cap: 'The flowers bloom' }, { id: 'e', emoji: '🍅', cap: 'Harvest the vegetables' } ] },
      { title: 'Cooking Ramen', cards: [
        { id: 'a', emoji: '🍲', cap: 'Boil water in the pot' }, { id: 'b', emoji: '🍜', cap: 'Add the noodles and soup base' }, { id: 'c', emoji: '⏳', cap: 'Wait 3 minutes' }, { id: 'd', emoji: '🥢', cap: 'Put it in a bowl' }, { id: 'e', emoji: '😋', cap: 'Eat it happily' } ] },
      { title: 'Art Show', cards: [
        { id: 'a', emoji: '📄', cap: 'Get the drawing paper ready' }, { id: 'b', emoji: '✏️', cap: 'Sketch the outline' }, { id: 'c', emoji: '🎨', cap: 'Color it in' }, { id: 'd', emoji: '🖼️', cap: 'Put it in a frame' }, { id: 'e', emoji: '📌', cap: 'Hang it on the wall' } ] },
      { title: 'A Walk in the Park', cards: [
        { id: 'a', emoji: '🥤', cap: 'Pack a water bottle' }, { id: 'b', emoji: '🚪', cap: 'Leave the house' }, { id: 'c', emoji: '🌳', cap: 'Arrive at the park' }, { id: 'd', emoji: '🛝', cap: 'Swing on the swing' }, { id: 'e', emoji: '🏠', cap: 'Go back home' } ] },
      { title: 'Caring for a Puppy', cards: [
        { id: 'a', emoji: '🍖', cap: 'Give it food' }, { id: 'b', emoji: '💧', cap: 'Water it' }, { id: 'c', emoji: '🦮', cap: 'Take a walk' }, { id: 'd', emoji: '🧼', cap: 'Wash its paws' }, { id: 'e', emoji: '😴', cap: 'Puppy falls asleep' } ] }
    ],
    explorer: [
      { title: 'A Plant\'s Life Cycle', cards: [
        { id: 'a', emoji: '🌰', cap: 'Plant the seed' }, { id: 'b', emoji: '🪴', cap: 'Roots grow' }, { id: 'c', emoji: '🌱', cap: 'A sprout comes up' }, { id: 'd', emoji: '🌿', cap: 'More leaves grow' }, { id: 'e', emoji: '🌸', cap: 'The flower opens' }, { id: 'f', emoji: '🍎', cap: 'It makes fruit' } ] },
      { title: 'How a Book Is Made', cards: [
        { id: 'a', emoji: '✍️', cap: 'The author writes the story' }, { id: 'b', emoji: '📝', cap: 'The editor polishes it' }, { id: 'c', emoji: '🎨', cap: 'Draw a picture' }, { id: 'd', emoji: '🖨️', cap: 'The printer prints it' }, { id: 'e', emoji: '📚', cap: 'The book is bound' }, { id: 'f', emoji: '🏬', cap: 'It arrives at the bookstore' } ] },
      { title: 'Making Pottery', cards: [
        { id: 'a', emoji: '⛏️', cap: 'Dig the clay' }, { id: 'b', emoji: '🏺', cap: 'Shape the bowl' }, { id: 'c', emoji: '🔥', cap: 'First firing in the kiln' }, { id: 'd', emoji: '🖌️', cap: 'Apply the glaze' }, { id: 'e', emoji: '✨', cap: 'Finished!' } ] },
      { title: 'Bread Delivery', cards: [
        { id: 'a', emoji: '🍞', cap: 'Bake the bread' }, { id: 'b', emoji: '📦', cap: 'Pack it in boxes' }, { id: 'c', emoji: '🚚', cap: 'Load it on the delivery truck' }, { id: 'd', emoji: '🏪', cap: 'Arrive at the bakery' }, { id: 'e', emoji: '🧺', cap: 'Put it on the shelf' } ] },
      { title: 'A Rainy Day Plan', cards: [
        { id: 'a', emoji: '📺', cap: 'Check the weather forecast' }, { id: 'b', emoji: '☂️', cap: 'Pack an umbrella' }, { id: 'c', emoji: '🚌', cap: 'Take the bus' }, { id: 'd', emoji: '🏛️', cap: 'Arrive at the library' }, { id: 'e', emoji: '📖', cap: 'Borrow a book' } ] },
      { title: 'Getting Ready for Hibernation', cards: [
        { id: 'a', emoji: '🌰', cap: 'Gather acorns' }, { id: 'b', emoji: '🕳️', cap: 'Go into the den' }, { id: 'c', emoji: '🍂', cap: 'Cover with fallen leaves' }, { id: 'd', emoji: '❄️', cap: 'Winter comes' }, { id: 'e', emoji: '🌷', cap: 'Wake up in spring' } ] }
    ]
  };

  var BAND_SIZE = { baby: 3, kids: 4, junior: 5, explorer: 5 };

  function shuffleDifferent(ids, seed) {
    var rnd = EGG.rng(seed);
    var a = ids.slice();
    for (var tries = 0; tries < 20; tries++) {
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(rnd() * (i + 1));
        var t = a[i]; a[i] = a[j]; a[j] = t;
      }
      var same = true;
      for (var k = 0; k < a.length; k++) if (a[k] !== ids[k]) { same = false; break; }
      if (!same) break;
    }
    return a;
  }

  function buildTasks(band) {
    var sets = STORIES[band] || STORIES.kids;
    var list = [];
    for (var i = 0; i < 6; i++) {
      var st = sets[i % sets.length];
      var order = st.cards.map(function (c) { return c.id; });
      var byId = {};
      st.cards.forEach(function (c) { byId[c.id] = c; });
      list.push({
        id: 'story-' + band + '-' + i,
        title: st.title,
        order: order,
        cards: st.cards.map(function (c) { return { id: c.id, emoji: c.emoji, cap: c.cap }; }),
        startOrder: shuffleDifferent(order, 1000 + i * 37 + band.length),
        instruction: 'Put the scene cards in order! Tap two cards to swap their places.',
        hint: 'The first scene is "' + st.cards[0].cap + '". Tap two cards to swap them.',
        speak: 'Put the scene cards in time order. Tap two cards to swap their places.'
      });
    }
    return list;
  }

  function renderTask(task, env) {
    var cards = task.cards;
    var byId = {};
    cards.forEach(function (c) { byId[c.id] = c; });
    var cur = task.startOrder.slice();
    var selectedPos = null;

    env.stage.innerHTML =
      '<div class="so-wrap">' +
        '<p class="so-count" id="soCount">' + esc(task.title) + ' · ' + cur.length + ' cards</p>' +
        '<div class="so-strip" id="soStrip" role="list"></div>' +
        '<div class="so-actions"><button class="btn-gold" id="soCheck" type="button">✅ Check order</button></div>' +
        '<p class="lg-note">Tap two cards one after the other to swap them. No penalty for wrong tries.</p>' +
      '</div>';

    var strip = document.getElementById('soStrip');

    function draw() {
      strip.innerHTML = cur.map(function (id, i) {
        var c = byId[id];
        return '<button class="so-card" type="button" role="listitem" data-id="' + id + '" data-pos="' + i + '">' +
          '<span class="so-pos">' + (i + 1) + '</span>' +
          '<span class="so-emoji" aria-hidden="true">' + c.emoji + '</span>' +
          '<span class="so-cap">' + esc(c.cap) + '</span>' +
          '</button>';
      }).join('');
      var sel = strip.querySelector('.so-card[data-pos="' + selectedPos + '"]');
      if (sel) sel.classList.add('is-selected');
    }

    function clearGlow() {
      Array.prototype.forEach.call(env.stage.querySelectorAll('.is-glow'), function (el) { el.classList.remove('is-glow'); });
    }

    env.onGlow(function () {
      clearGlow();
      var idx = -1;
      for (var i = 0; i < cur.length; i++) if (cur[i] !== task.order[i]) { idx = i; break; }
      if (idx === -1) return;
      var want = task.order[idx];
      var el = strip.querySelector('.so-card[data-id="' + want + '"]');
      if (el) el.classList.add('is-glow');
      window.setTimeout(clearGlow, 2800);
    });

    strip.addEventListener('click', function (ev) {
      var card = ev.target.closest ? ev.target.closest('.so-card') : null;
      if (!card || env.locked || window.EGG2A_GAME.state.locked) return;
      var pos = Number(card.getAttribute('data-pos'));
      Array.prototype.forEach.call(strip.querySelectorAll('.is-wrong'), function (el) { el.classList.remove('is-wrong'); });
      if (selectedPos === null) {
        selectedPos = pos;
        clearGlow();
        EGG.SFX.tap();
        draw();
        env.setHint('Now tap another card to swap with.', 'good');
        return;
      }
      if (selectedPos === pos) {
        selectedPos = null;
        draw();
        return;
      }
      var tmp = cur[selectedPos];
      cur[selectedPos] = cur[pos];
      cur[pos] = tmp;
      selectedPos = null;
      EGG.SFX.flip();
      draw();
      env.setHint('Swapped! When everything is in order, tap "Check order".', 'good');
    });

    document.getElementById('soCheck').addEventListener('click', function () {
      if (window.EGG2A_GAME.state.locked) return;
      var wrongIdx = -1;
      for (var i = 0; i < cur.length; i++) if (cur[i] !== task.order[i]) { wrongIdx = i; break; }
      if (wrongIdx === -1) {
        env.solve('You got the story order just right! Story Writer!');
        return;
      }
      var el = strip.querySelector('.so-card[data-pos="' + wrongIdx + '"]');
      if (el) { el.classList.add('is-wrong'); window.setTimeout(function () { el.classList.remove('is-wrong'); }, 450); }
      EGG.SFX.wrong();
      env.miss('The time order is a little off. Which scene should be #' + (wrongIdx + 1) + '?');
    });

    draw();
  }

  window.EGG_GAME_CONFIG = {
    id: 'sequence-story-order', no: '07', world: 'brain', worldLabel: 'Brain World',
    title: 'Sequence Story Order', subtitle: 'Sort Scene Cards in Time Order · Story Order',
    kicker: 'BRAIN WORLD · 07 · SEQUENCE',
    mascot: { img: '../../assets/chars/char-rocco.jpg', name: 'Rocco', line: 'What happened first? Put the scene cards in order!' },
    howTo: [
      'Look at the mixed-up scene cards (numbered from 1).',
      'Tap two cards one after the other to swap them.',
      'Tap "✅ Check order" to see if the time order is right. If not, no penalty — swap again.'
    ],
    bandNotes: {
      baby: '3 cards · everyday stories (easiest order)',
      kids: '4 cards · process stories',
      junior: '5 cards · multi-step processes',
      explorer: '5–6 cards · long process stories'
    },
    learning: [
      'Organize the story by thinking of the time flow "first → next → last".',
      'Link cause and effect to infer which thing must happen first.',
      'Learn the steps of everyday processes (growing a plant, cooking, writing a letter).'
    ],
    sources: [
      { label: 'Original production', text: 'All scene card pictures (emoji) and sentences were newly written for this prototype. No outside pictures or stories copied.' }
    ],
    about: 'A game where you tap pairs of mixed-up scene cards to swap them and put the story in time order. The number of scenes and steps grows with age.',
    badge: { emoji: '📖', title: 'Story Writer', line: 'You put the time order together so well! Shall we make up your own story now?', speech: 'Wow, you got the whole story order right! You earned the Story Writer badge.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGG2AEngine.boot(window.EGG_GAME_CONFIG);
})();
