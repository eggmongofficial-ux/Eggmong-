/* ============================================================
   08 · World Food Kitchen — Around the World
   Real mechanic: read the dish order, then tap the right 2-3 ingredients
   in the kitchen tray to fill the plate. Wrong ingredients do not stick (no penalty).
   Correct plates unlock a country dish card (capital · greeting · food fact).
   ============================================================ */
(function () {
  'use strict';

  var ING = {
    rice: { name: 'Rice', emoji: '🍚' },
    noodles: { name: 'Noodles', emoji: '🍜' },
    pasta: { name: 'Pasta', emoji: '🍝' },
    bread: { name: 'Dough', emoji: '🍞' },
    flour: { name: 'Flour', emoji: '🌾' },
    corn: { name: 'Corn', emoji: '🌽' },
    potato: { name: 'Potato', emoji: '🥔' },
    fish: { name: 'Fish', emoji: '🐟' },
    shrimp: { name: 'Shrimp', emoji: '🍤' },
    beef: { name: 'Beef', emoji: '🥩' },
    chicken: { name: 'Chicken', emoji: '🍗' },
    egg: { name: 'Egg', emoji: '🥚' },
    cheese: { name: 'Cheese', emoji: '🧀' },
    milk: { name: 'Milk', emoji: '🥛' },
    butter: { name: 'Butter', emoji: '🧈' },
    tomato: { name: 'Tomato', emoji: '🍅' },
    onion: { name: 'Onion', emoji: '🧅' },
    cabbage: { name: 'Cabbage', emoji: '🥬' },
    seaweed: { name: 'Seaweed', emoji: '🌿' },
    herbs: { name: 'Herbs', emoji: '🌱' },
    chili: { name: 'Chili', emoji: '🌶️' },
    cucumber: { name: 'Cucumber', emoji: '🥒' },
    avocado: { name: 'Avocado', emoji: '🥑' },
    lime: { name: 'Lime', emoji: '🍋' },
    coconut: { name: 'Coconut', emoji: '🥥' },
    mango: { name: 'Mango', emoji: '🥭' },
    spices: { name: 'Spices', emoji: '🧂' },
    carrot: { name: 'Carrot', emoji: '🥕' },
    tortilla: { name: 'Tortilla', emoji: '🥙' },
    couscous: { name: 'Couscous', emoji: '🍲' }
  };
  var POOL_SIZE = { baby: 5, kids: 7, junior: 9, explorer: 11 };

  var ROUNDS = {
    baby: [
      { country: 'Japan', dish: 'Onigiri', dishEmoji: '🍙', ing: ['rice', 'seaweed'], capital: 'Tokyo', greeting: 'こんにちは', roman: 'Konnichiwa', lang: 'ja-JP',
        fact: 'Onigiri is a rice ball wrapped in nori seaweed — a popular snack in Japan.',
        prompt: 'Order: Japan — Onigiri 🍙! Pick 2 ingredients for the plate.', hint: 'Onigiri is made of rice 🍚 and seaweed 🌿.' },
      { country: 'Italy', dish: 'Cheese Pizza', dishEmoji: '🍕', ing: ['bread', 'cheese'], capital: 'Rome', greeting: 'Ciao', roman: 'chow', lang: 'it-IT',
        fact: 'Pizza comes from Italy — dough topped with tomato and cheese and baked in a hot oven.',
        prompt: 'Order: Italy — Cheese Pizza 🍕! Pick 2 ingredients.', hint: 'Pizza needs dough 🍞 and cheese 🧀.' },
      { country: 'Mexico', dish: 'Tacos', dishEmoji: '🌮', ing: ['tortilla', 'beef'], capital: 'Mexico City', greeting: '¡Hola!', roman: 'OH-lah', lang: 'es-MX',
        fact: 'Tacos are tortillas folded around a filling — a favorite food in Mexico.',
        prompt: 'Order: Mexico — Tacos 🌮! Pick 2 ingredients.', hint: 'Tacos use a tortilla 🥙 and beef 🥩.' },
      { country: 'South Korea', dish: 'Kimchi Rice', dishEmoji: '🍚', ing: ['rice', 'cabbage'], capital: 'Seoul', greeting: '안녕하세요', roman: 'Annyeonghaseyo', lang: 'ko-KR',
        fact: 'Kimchi is fermented cabbage and is served with many Korean meals.',
        prompt: 'Order: South Korea — Kimchi Rice! Pick 2 ingredients.', hint: 'Kimchi rice uses rice 🍚 and cabbage (kimchi) 🥬.' },
      { country: 'USA', dish: 'Burger', dishEmoji: '🍔', ing: ['bread', 'beef'], capital: 'Washington, D.C.', greeting: 'Hello', roman: 'heh-LOH', lang: 'en-US',
        fact: 'The hamburger became popular in the United States in the late 1800s.',
        prompt: 'Order: USA — Burger 🍔! Pick 2 ingredients.', hint: 'A burger needs a bun (dough 🍞) and beef 🥩.' }
    ],
    kids: [
      { country: 'Japan', dish: 'Sushi', dishEmoji: '🍣', ing: ['rice', 'fish', 'seaweed'], capital: 'Tokyo', greeting: 'こんにちは', roman: 'Konnichiwa', lang: 'ja-JP',
        fact: 'Sushi is vinegared rice with fish and sometimes seaweed — famous around the world.',
        prompt: 'Order: Japan — Sushi 🍣! Pick 3 ingredients.', hint: 'Sushi = rice 🍚 + fish 🐟 + seaweed 🌿.' },
      { country: 'Italy', dish: 'Spaghetti', dishEmoji: '🍝', ing: ['pasta', 'tomato', 'cheese'], capital: 'Rome', greeting: 'Ciao', roman: 'chow', lang: 'it-IT',
        fact: 'Spaghetti is long pasta; the word means “little strings” in Italian.',
        prompt: 'Order: Italy — Spaghetti 🍝! Pick 3 ingredients.', hint: 'Spaghetti = pasta 🍝 + tomato 🍅 + cheese 🧀.' },
      { country: 'Mexico', dish: 'Tacos', dishEmoji: '🌮', ing: ['tortilla', 'beef', 'tomato'], capital: 'Mexico City', greeting: '¡Hola!', roman: 'OH-lah', lang: 'es-MX',
        fact: 'Tacos are tortillas folded around a filling — a favorite street food in Mexico.',
        prompt: 'Order: Mexico — Tacos 🌮! Pick 3 ingredients.', hint: 'Tacos = tortilla 🥙 + beef 🥩 + tomato 🍅.' },
      { country: 'South Korea', dish: 'Bibimbap', dishEmoji: '🍚', ing: ['rice', 'egg', 'cabbage'], capital: 'Seoul', greeting: '안녕하세요', roman: 'Annyeonghaseyo', lang: 'ko-KR',
        fact: 'Bibimbap means “mixed rice” — rice topped with vegetables and a fried egg.',
        prompt: 'Order: South Korea — Bibimbap! Pick 3 ingredients.', hint: 'Bibimbap = rice 🍚 + egg 🥚 + vegetables (cabbage 🥬).' },
      { country: 'India', dish: 'Chicken Curry', dishEmoji: '🍛', ing: ['rice', 'chicken', 'spices'], capital: 'New Delhi', greeting: 'नमस्ते', roman: 'Namaste', lang: 'hi-IN',
        fact: 'Curry is a spiced dish from South Asia, often served with rice.',
        prompt: 'Order: India — Chicken Curry 🍛! Pick 3 ingredients.', hint: 'Curry = rice 🍚 + chicken 🍗 + spices 🧂.' }
    ],
    junior: [
      { country: 'Thailand', dish: 'Pad Thai', dishEmoji: '🍜', ing: ['noodles', 'shrimp', 'lime'], capital: 'Bangkok', greeting: 'สวัสดี', roman: 'Sawasdee', lang: 'th-TH',
        fact: 'Pad Thai is a stir-fried noodle dish sold at street stalls all over Thailand.',
        prompt: 'Order: Thailand — Pad Thai 🍜! Pick 3 ingredients.', hint: 'Pad Thai = noodles 🍜 + shrimp 🍤 + lime 🍋.' },
      { country: 'Vietnam', dish: 'Pho', dishEmoji: '🍜', ing: ['noodles', 'beef', 'herbs'], capital: 'Hanoi', greeting: 'Xin chào', roman: 'sin chow', lang: 'vi-VN',
        fact: 'Pho (say “fuh”) is a noodle soup with broth, meat and fresh herbs from Vietnam.',
        prompt: 'Order: Vietnam — Pho! Pick 3 ingredients.', hint: 'Pho = noodles 🍜 + beef 🥩 + herbs 🌱.' },
      { country: 'France', dish: 'Croissant', dishEmoji: '🥐', ing: ['flour', 'butter', 'milk'], capital: 'Paris', greeting: 'Bonjour', roman: 'bon-ZHOOR', lang: 'fr-FR',
        fact: 'A croissant is made from flour, butter and milk folded into many layers.',
        prompt: 'Order: France — Croissant 🥐! Pick 3 ingredients.', hint: 'Croissant = flour 🌾 + butter 🧈 + milk 🥛.' },
      { country: 'Greece', dish: 'Greek Salad', dishEmoji: '🥗', ing: ['tomato', 'cucumber', 'cheese'], capital: 'Athens', greeting: 'Γεια σου', roman: 'Yia sou', lang: 'el-GR',
        fact: 'A Greek salad is made with tomatoes, cucumber, cheese and olive oil.',
        prompt: 'Order: Greece — Greek Salad 🥗! Pick 3 ingredients.', hint: 'Greek salad = tomato 🍅 + cucumber 🥒 + cheese 🧀.' },
      { country: 'Spain', dish: 'Paella', dishEmoji: '🥘', ing: ['rice', 'shrimp', 'spices'], capital: 'Madrid', greeting: '¡Hola!', roman: 'OH-lah', lang: 'es-ES',
        fact: 'Paella is a rice dish that started in Valencia, on Spain’s east coast.',
        prompt: 'Order: Spain — Paella 🥘! Pick 3 ingredients.', hint: 'Paella = rice 🍚 + shrimp 🍤 + spices 🧂.' }
    ],
    explorer: [
      { country: 'Morocco', dish: 'Couscous', dishEmoji: '🍲', ing: ['couscous', 'carrot', 'spices'], capital: 'Rabat', greeting: 'السلام عليكم', roman: 'As-salaam alaykum', lang: 'ar-MA',
        fact: 'Couscous is made from tiny steamed grains and is served with vegetables and spices in North Africa.',
        prompt: 'Order: Morocco — Couscous 🍲! Pick 3 ingredients.', hint: 'Couscous = couscous 🍲 + carrot 🥕 + spices 🧂.' },
      { country: 'Peru', dish: 'Ceviche', dishEmoji: '🐟', ing: ['fish', 'lime', 'onion'], capital: 'Lima', greeting: '¡Hola!', roman: 'OH-lah', lang: 'es-PE',
        fact: 'Ceviche is fresh raw fish cured in lime juice — a classic dish of Peru.',
        prompt: 'Order: Peru — Ceviche! Pick 3 ingredients.', hint: 'Ceviche = fish 🐟 + lime 🍋 + onion 🧅.' },
      { country: 'Canada', dish: 'Pancakes', dishEmoji: '🥞', ing: ['flour', 'milk', 'egg'], capital: 'Ottawa', greeting: 'Hello', roman: 'heh-LOH', lang: 'en-CA',
        fact: 'Pancakes are flat cakes cooked on a griddle — in Canada they are often served with maple syrup.',
        prompt: 'Order: Canada — Pancakes 🥞! Pick 3 ingredients.', hint: 'Pancakes = flour 🌾 + milk 🥛 + egg 🥚.' },
      { country: 'Nigeria', dish: 'Jollof Rice', dishEmoji: '🍛', ing: ['rice', 'tomato', 'chili'], capital: 'Abuja', greeting: 'Hello', roman: 'heh-LOH', lang: 'en-NG',
        fact: 'Jollof rice is a popular West African rice dish cooked with tomatoes and peppers.',
        prompt: 'Order: Nigeria — Jollof Rice! Pick 3 ingredients.', hint: 'Jollof rice = rice 🍚 + tomato 🍅 + chili 🌶️.' },
      { country: 'USA · Hawaii', dish: 'Poke Bowl', dishEmoji: '🍚', ing: ['rice', 'fish', 'avocado'], capital: 'Honolulu', greeting: 'Aloha', roman: 'ah-LOH-hah', lang: 'en-US',
        fact: 'Poke (say “POH-kay”) is a Hawaiian dish of diced fish served with rice and avocado.',
        prompt: 'Order: Hawaii — Poke Bowl! Pick 3 ingredients.', hint: 'Poke bowl = rice 🍚 + fish 🐟 + avocado 🥑.' }
    ]
  };

  var ALL_ING = Object.keys(ING);
  var SEED = 0;

  function ingChip(id, on) {
    var i = ING[id];
    return '<button class="ing-btn' + (on ? ' is-used' : '') + '" type="button" data-ing="' + id + '" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="' + i.name + '">' +
      '<span class="ing-emoji" aria-hidden="true">' + i.emoji + '</span><span class="ing-name">' + i.name + '</span></button>';
  }

  window.W5BGame.boot({
    id: 'world-food-kitchen', no: '08', world: 'world', title: 'World Food Kitchen',
    mascot: 'char-shumong.jpg', mascotName: 'Shumong',
    kicker: 'AROUND THE WORLD · FOOD · INGREDIENTS · CULTURES',
    sub: 'Fill the plate with the right ingredients to finish a famous dish from around the world.',
    mascotLine: '“Chef Shumong here! Read the order, check the dish, and tap the right ingredients from the tray. No ingredient is wrong — some just don’t belong on this plate!”',
    bandNotes: {
      baby: '2 ingredients · 5 cards · simple dishes',
      kids: '3 ingredients · 7 cards',
      junior: '3 ingredients · 9 cards · world dishes',
      explorer: '3 ingredients · 11 cards · new countries'
    },
    howTo: [
      'Read the order: the country, the dish and how many ingredients you need.',
      'Tap ingredients from the kitchen tray. Correct ones jump onto the plate.',
      'A wrong ingredient just shakes and stays in the tray — try again, nothing is lost.',
      'Fill the plate to see the dish card with its capital, greeting and food fact.'
    ],
    factNote: 'Food fact: every culture combines local ingredients — rice, wheat, fish, vegetables and spices — into its own dishes.',
    badge: 'World Chef',
    completeFact: function () { return 'You cooked 5 dishes from 5 countries — food is a delicious way to learn about the world!'; },
    rounds: function (band) {
      SEED = 7;
      return ROUNDS[band].map(function (r, i) {
        var need = r.ing.length;
        var extras = [];
        var pool = ALL_ING.filter(function (id) { return r.ing.indexOf(id) === -1; });
        var sd = (i + 1) * 31 + ('babykidsjuniorexplorer'.indexOf(band) + 1) * 7 + 13;
        var sh = window.W5B.seededShuffle(pool, sd);
        for (var k = 0; k < POOL_SIZE[band] - need; k++) extras.push(sh[k]);
        var all = r.ing.concat(extras);
        return {
          qaId: 'wfk-' + band + '-0' + (i + 1),
          country: r.country, dish: r.dish, dishEmoji: r.dishEmoji, ing: r.ing.slice(),
          cards: window.W5B.seededShuffle(all, sd + 99),
          capital: r.capital, greeting: r.greeting, roman: r.roman, lang: r.lang, fact: r.fact,
          prompt: r.prompt, hint: r.hint
        };
      });
    },
    render: function (ctx) {
      var round = ctx.round;
      var need = round.ing.length;
      var placed = [];
      var found = false;

      ctx.stage.innerHTML =
        '<div class="food-wrap">' +
          '<p class="food-order" id="foodOrder">' + ctx.esc(round.country.split(' · ')[0]) + ' — <b>' + ctx.esc(round.dish) + '</b> ' + round.dishEmoji + '</p>' +
          '<div class="food-plate" id="foodPlate" aria-label="Plate with ' + need + ' slots"></div>' +
          '<div class="ing-tray" id="ingTray" aria-label="Kitchen tray"></div>' +
          '<div class="food-card" id="foodCard" hidden></div>' +
        '</div>';

      var plateEl = document.getElementById('foodPlate');
      var trayEl = document.getElementById('ingTray');
      var cardEl = document.getElementById('foodCard');

      function renderPlate() {
        var html = '';
        for (var i = 0; i < need; i++) {
          if (placed[i]) {
            html += '<span class="plate-slot is-filled anim-pop">' + ING[placed[i]].emoji + '<span class="sr-only">' + ING[placed[i]].name + '</span></span>';
          } else {
            html += '<span class="plate-slot"><span class="slot-num">' + (i + 1) + '</span></span>';
          }
        }
        plateEl.innerHTML = html;
      }

      function renderTray() {
        var html = '';
        round.cards.forEach(function (id) {
          html += ingChip(id, placed.indexOf(id) !== -1);
        });
        trayEl.innerHTML = html;
        Array.prototype.forEach.call(trayEl.querySelectorAll('.ing-btn'), function (b) {
          b.addEventListener('click', function () {
            if (found) return;
            var id = b.getAttribute('data-ing');
            if (placed.indexOf(id) !== -1) return;
            if (round.ing.indexOf(id) !== -1) {
              placed.push(id);
              ctx.sfx('pop');
              renderPlate(); renderTray();
              if (placed.length === need) finish();
            } else {
              b.classList.add('is-bad');
              var el = b;
              ctx.later(function () { el.classList.remove('is-bad'); }, 420);
              ctx.oops('Hmm — ' + ING[id].name + ' isn’t part of ' + round.dish + '. Try another ingredient!');
            }
          });
        });
      }

      function finish() {
        found = true;
        ctx.sfx('correct');
        cardEl.hidden = false;
        cardEl.innerHTML =
          '<p class="food-card-kicker">🍽️ ' + round.dishEmoji + ' ' + ctx.esc(round.dish) + ' — from ' + ctx.esc(round.country) + '!</p>' +
          '<p class="food-card-line"><b>Capital:</b> ' + ctx.esc(round.capital) + ' · <b>Greeting:</b> ' + ctx.esc(round.greeting) + ' <span class="roman">(' + ctx.esc(round.roman) + ')</span></p>' +
          '<p class="food-card-fact">💡 ' + ctx.esc(round.fact) + '</p>' +
          '<div class="food-card-actions">' +
            '<button class="btn-blue hear-btn" type="button" id="foodGreetBtn">🔊 Hear greeting</button>' +
            '<button class="ctrl-btn ctrl-btn--primary" type="button" id="nextDishBtn">' + (ctx.roundNo + 1 < ctx.total ? 'Next dish ▶' : 'Finish kitchen ▶') + '</button>' +
          '</div>';
        document.getElementById('foodGreetBtn').addEventListener('click', function () { ctx.say(round.greeting, round.lang); ctx.sfx('tap'); });
        document.getElementById('nextDishBtn').addEventListener('click', function () {
          ctx.complete({ praise: round.dish + ' is served! 🎉', delay: 500 });
        });
        cardEl.scrollIntoView({ block: 'nearest' });
      }

      renderPlate(); renderTray();

      window.W5_QA = {
        solution: function () { return round.ing.slice(); }
      };
    }
  });
})();
