/* ============================================================
   05 · Lemonade Startup Sim — Future Lab
   Real mechanic: read the weather, set the price and how many cups to make,
   then open the shop for the day. A transparent demand formula decides sales;
   the player sees revenue, cost, profit and leftover cups. No timer, no penalty.
   ============================================================ */
(function () {
  'use strict';

  var WEATHER = {
    hot: { icon: '☀️', label: 'Hot & Sunny', base: 14 },
    warm: { icon: '🌤️', label: 'Warm & Bright', base: 11 },
    cool: { icon: '☁️', label: 'Cool & Cloudy', base: 8 },
    rainy: { icon: '🌧️', label: 'Rainy Day', base: 5 }
  };
  var PRICE_FACTOR = { 100: 1.0, 150: 0.85, 200: 0.7, 250: 0.55, 300: 0.45, 350: 0.35, 400: 0.3 };
  var COST_PER_CUP = 50;

  function money(cents) { return '$' + (cents / 100).toFixed(2); }

  var ROUNDS = {
    baby: [
      { w: 'hot', mod: 0, maxCups: 12, prices: [100], prompt: 'Day 1 ☀️ Hot & Sunny! How many cups will you make?', hint: 'Hot days sell lots! Make about 10 cups.' },
      { w: 'warm', mod: 0, maxCups: 12, prices: [100], prompt: 'Day 2 🌤️ Warm & Bright! How many cups will you make?', hint: 'Warm weather: about 10 cups is a safe plan.' },
      { w: 'cool', mod: 0, maxCups: 12, prices: [100], prompt: 'Day 3 ☁️ Cool & Cloudy. How many cups will you make?', hint: 'Cool days sell fewer cups. Make about 8.' },
      { w: 'hot', mod: 2, maxCups: 12, prices: [100], prompt: 'Day 4 ☀️ Very hot! Make lots of cups!', hint: 'Super hot day — make the maximum 12 cups!' },
      { w: 'rainy', mod: 0, maxCups: 12, prices: [100], prompt: 'Day 5 🌧️ Rainy Day. How many cups will you make?', hint: 'Rainy days are slow — make only about 5 cups to avoid leftovers.' }
    ],
    kids: [
      { w: 'hot', mod: 0, maxCups: 16, prices: [100, 200], prompt: 'Day 1 ☀️ Hot & Sunny! Pick a price and make cups.', hint: 'At $1 cups sell fast; at $2 you earn more per cup but fewer people buy.' },
      { w: 'warm', mod: 0, maxCups: 16, prices: [100, 200], prompt: 'Day 2 🌤️ Warm & Bright! Pick a price and make cups.', hint: 'Warm day: $1 sells about 11 cups, $2 sells about 8.' },
      { w: 'cool', mod: 0, maxCups: 16, prices: [100, 200], prompt: 'Day 3 ☁️ Cool & Cloudy. Plan your day.', hint: 'Cool days need a low price. Try $1 and about 8 cups.' },
      { w: 'hot', mod: 1, maxCups: 16, prices: [100, 200], prompt: 'Day 4 ☀️ Hot & Sunny — customers are thirsty!', hint: '$2 still sells well on hot days. Make about 11 cups at $2.' },
      { w: 'rainy', mod: 0, maxCups: 16, prices: [100, 200], prompt: 'Day 5 🌧️ Rainy Day. Plan carefully!', hint: 'Rain: $1 sells about 5 cups. Make only 5 cups.' }
    ],
    junior: [
      { w: 'hot', mod: 0, maxCups: 20, prices: [100, 150, 200, 250, 300], prompt: 'Day 1 ☀️ Hot & Sunny! Set a price and make cups.', hint: 'Try $1.50 or $2.00 — higher price means fewer sales per dollar.' },
      { w: 'warm', mod: 0, maxCups: 20, prices: [100, 150, 200, 250, 300], prompt: 'Day 2 🌤️ Warm & Bright. Plan your day.', hint: 'At $2, demand is about 8 cups. Make 8 cups to sell out.' },
      { w: 'cool', mod: 0, maxCups: 20, prices: [100, 150, 200, 250, 300], prompt: 'Day 3 ☁️ Cool & Cloudy. Set a price and make cups.', hint: 'Cool day: $1.50 sells about 7 cups. Make 7.' },
      { w: 'hot', mod: 1, maxCups: 20, prices: [100, 150, 200, 250, 300], prompt: 'Day 4 ☀️ Hot & Sunny — a busy day!', hint: 'At $2, hot demand is about 10 cups. Make 10 cups.' },
      { w: 'rainy', mod: 0, maxCups: 20, prices: [100, 150, 200, 250, 300], prompt: 'Day 5 🌧️ Rainy Day. Plan carefully.', hint: 'Rainy day: $1 sells about 5 cups. Make 5 cups ($1).' }
    ],
    explorer: [
      { w: 'hot', mod: 0, maxCups: 24, prices: [100, 150, 200, 250, 300, 350, 400], prompt: 'Day 1 ☀️ Hot & Sunny! Maximize profit: choose price and cups.', hint: 'Cost is $0.50 per cup. At $1.50 on a hot day demand is about 12 cups.' },
      { w: 'warm', mod: 1, maxCups: 24, prices: [100, 150, 200, 250, 300, 350, 400], prompt: 'Day 2 🌤️ Warm & Bright. Choose price and cups.', hint: 'Warm+1 day: $2 sells about 8 cups; $1.50 sells about 9.' },
      { w: 'cool', mod: 0, maxCups: 24, prices: [100, 150, 200, 250, 300, 350, 400], prompt: 'Day 3 ☁️ Cool & Cloudy. Choose price and cups.', hint: '$1.50 sells about 7 cups on a cool day.' },
      { w: 'hot', mod: 2, maxCups: 24, prices: [100, 150, 200, 250, 300, 350, 400], prompt: 'Day 4 ☀️ Very hot! Maximize profit.', hint: 'At $2, very hot demand is about 11 cups. Try 11 cups at $2.' },
      { w: 'rainy', mod: 0, maxCups: 24, prices: [100, 150, 200, 250, 300, 350, 400], prompt: 'Day 5 🌧️ Rainy Day — last day! Make a smart plan.', hint: 'Rainy: $1 sells about 5 cups. Don’t make more than you can sell!' }
    ]
  };

  function compute(day, price, cups) {
    var w = WEATHER[day.w];
    var demand = Math.max(0, Math.round(w.base * PRICE_FACTOR[price]) + day.mod);
    var sold = Math.min(cups, demand);
    var revenue = sold * price;
    var cost = cups * COST_PER_CUP;
    var profit = revenue - cost;
    return { demand: demand, sold: sold, revenue: revenue, cost: cost, profit: profit, leftover: cups - sold };
  }

  function cupSvg() {
    return '<svg viewBox="0 0 120 140" width="112" height="130" aria-hidden="true">' +
      '<path d="M22 34 H98 L86 122 a8 8 0 0 1 -8 7 H42 a8 8 0 0 1 -8 -7 Z" fill="#FFF3C4" stroke="#F0C24B" stroke-width="5"/>' +
      '<path d="M22 34 H98 L94 62 H26 Z" fill="#FFE27A"/>' +
      '<circle cx="52" cy="82" r="11" fill="#FFD54F" stroke="#E9B949" stroke-width="3"/><path d="M52 72 V92 M42 82 H62" stroke="#E9B949" stroke-width="3"/>' +
      '<circle cx="74" cy="98" r="7" fill="#FFE27A"/>' +
      '<path d="M64 22 L88 6" stroke="#FF91B5" stroke-width="7" stroke-linecap="round"/>' +
      '<rect x="98" y="30" width="20" height="44" rx="6" fill="#FFFFFF" stroke="#64B5F6" stroke-width="4"/><path d="M104 38 H112 M104 46 H112" stroke="#64B5F6" stroke-width="4" stroke-linecap="round"/>' +
      '</svg>';
  }

  window.W5BGame.boot({
    id: 'lemonade-startup-sim', no: '05', world: 'future', title: 'Lemonade Startup Sim',
    mascot: 'char-rocco.jpg', mascotName: 'Rocco',
    kicker: 'FUTURE LAB · ENTREPRENEURSHIP · PRICE + WEATHER + PROFIT',
    sub: 'Run a 5-day lemonade stand: read the weather, set a price, make cups and check the profit.',
    mascotLine: '“Welcome, boss! Every cup costs you $0.50 to make. Hot days bring more customers. Price it right and make a profit!”',
    bandNotes: {
      baby: 'Fixed $1 price · choose cups per day',
      kids: '$1 or $2 price · up to 16 cups',
      junior: '$1–$3 in 50¢ steps · up to 20 cups',
      explorer: '$1–$4 · 24 cups · biggest profit challenge'
    },
    howTo: [
      'Read the weather — hot and sunny days bring more customers than rainy days.',
      'Use − and + to choose the number of cups to make. Each cup costs $0.50 to make.',
      'When price buttons are shown, set the price per cup too. Higher price = fewer customers.',
      'Press 🏪 Open Shop! See revenue, cost, profit and leftover cups, then move to the next day.'
    ],
    factNote: 'Business fact: Profit = money from sales − money spent on ingredients.',
    badge: 'Lemonade Boss',
    completeFact: function () { return 'You ran a real business week: weather, price, costs and profit. Small choices change the profit!'; },
    rounds: function (band) {
      return ROUNDS[band].map(function (d, i) {
        return {
          qaId: 'lss-' + band + '-0' + (i + 1),
          w: d.w, mod: d.mod, maxCups: d.maxCups, prices: d.prices.slice(),
          prompt: d.prompt, hint: d.hint
        };
      });
    },
    render: function (ctx) {
      var day = ctx.round;
      var price = day.prices[0];
      var cups = 0;
      var sold = false;

      ctx.stage.innerHTML =
        '<div class="lemon-wrap">' +
          '<div class="lemon-scene">' +
            '<div class="lemon-weather" id="lemonWeather">' + WEATHER[day.w].icon + ' ' + WEATHER[day.w].label + '</div>' +
            '<div class="lemon-art">' + cupSvg() + '</div>' +
            '<div class="lemon-customers" id="lemonCustomers" aria-live="polite"></div>' +
          '</div>' +
          '<div class="lemon-panel" id="lemonPanel">' +
            '<div class="lemon-row">' +
              '<span class="lemon-label">🏷️ Price per cup</span>' +
              '<div class="lemon-stepper">' +
                '<button class="ctrl-btn step-btn" type="button" data-act="price-minus" aria-label="Lower price">−</button>' +
                '<span class="lemon-value" id="priceVal">' + money(price) + '</span>' +
                '<button class="ctrl-btn step-btn" type="button" data-act="price-plus" aria-label="Raise price">+</button>' +
              '</div>' +
            '</div>' +
            '<div class="lemon-row">' +
              '<span class="lemon-label">🥤 Cups to make</span>' +
              '<div class="lemon-stepper">' +
                '<button class="ctrl-btn step-btn" type="button" data-act="cups-minus" aria-label="One fewer cup">−</button>' +
                '<span class="lemon-value" id="cupsVal">0</span>' +
                '<button class="ctrl-btn step-btn" type="button" data-act="cups-plus" aria-label="One more cup">+</button>' +
              '</div>' +
            '</div>' +
            '<p class="lemon-math" id="lemonMath"></p>' +
            '<button class="ctrl-btn ctrl-btn--primary" type="button" id="openBtn">🏪 Open Shop!</button>' +
          '</div>' +
          '<div class="lemon-result" id="resultPanel" hidden></div>' +
        '</div>';

      var panel = document.getElementById('lemonPanel');
      var priceVal = document.getElementById('priceVal');
      var cupsVal = document.getElementById('cupsVal');
      var mathEl = document.getElementById('lemonMath');
      var openBtn = document.getElementById('openBtn');
      var resultEl = document.getElementById('resultPanel');
      var customersEl = document.getElementById('lemonCustomers');

      var priceMinus = ctx.stage.querySelector('[data-act="price-minus"]');
      var pricePlus = ctx.stage.querySelector('[data-act="price-plus"]');
      var cupsMinus = ctx.stage.querySelector('[data-act="cups-minus"]');
      var cupsPlus = ctx.stage.querySelector('[data-act="cups-plus"]');

      function priceIndex() { return day.prices.indexOf(price); }

      function renderPlan() {
        priceVal.textContent = money(price);
        cupsVal.textContent = String(cups);
        var fixedPrice = day.prices.length <= 1;
        priceMinus.style.visibility = fixedPrice ? 'hidden' : 'visible';
        pricePlus.style.visibility = fixedPrice ? 'hidden' : 'visible';
        priceMinus.disabled = priceIndex() <= 0;
        pricePlus.disabled = priceIndex() >= day.prices.length - 1;
        cupsMinus.disabled = cups <= 0;
        cupsPlus.disabled = cups >= day.maxCups;
        var cost = cups * COST_PER_CUP;
        var bestRev = cups * price;
        mathEl.innerHTML = cups > 0
          ? ('Cost: ' + cups + ' cups × $0.50 = <b>' + money(cost) + '</b> · If all sell: ' + money(bestRev) + ' → profit <b>' + money(bestRev - cost) + '</b>')
          : 'Choose how many cups to make. Each cup costs $0.50.';
        openBtn.disabled = cups <= 0;
      }

      priceMinus.addEventListener('click', function () {
        if (sold) return;
        var i = priceIndex();
        if (i > 0) { price = day.prices[i - 1]; ctx.sfx('tap'); renderPlan(); }
      });
      pricePlus.addEventListener('click', function () {
        if (sold) return;
        var i = priceIndex();
        if (i < day.prices.length - 1) { price = day.prices[i + 1]; ctx.sfx('tap'); renderPlan(); }
      });
      cupsMinus.addEventListener('click', function () {
        if (sold) return;
        if (cups > 0) { cups -= 1; ctx.sfx('tap'); renderPlan(); }
      });
      cupsPlus.addEventListener('click', function () {
        if (sold) return;
        if (cups < day.maxCups) { cups += 1; ctx.sfx('pop'); renderPlan(); }
      });

      openBtn.addEventListener('click', function () {
        if (sold || cups <= 0) return;
        sold = true;
        var r = compute(day, price, cups);
        ctx.sfx('coin');
        // customer row
        var people = '';
        for (var i = 0; i < Math.min(r.sold, 16); i++) people += '<span class="cust anim-pop">🧑</span>';
        customersEl.innerHTML = people || '<span class="cust-none">No customers…</span>';

        var profitClass = r.profit >= 0 ? 'profit-good' : 'profit-bad';
        var tip = '';
        if (r.leftover > 2) tip = 'Too many leftover cups! Next time make fewer cups.';
        else if (r.sold < r.demand) tip = 'Sell-out! You could have made more cups.';
        else if (r.profit > 0) tip = 'You sold every cup — great plan!';
        else tip = 'Try a lower price or fewer cups tomorrow.';

        var html = '<p class="lemon-result-title">📊 Day results</p>' +
          '<div class="lemon-stats">' +
            '<div class="lemon-stat"><span>Cups made</span><b>' + cups + '</b></div>' +
            '<div class="lemon-stat"><span>Customers wanted</span><b>' + r.demand + '</b></div>' +
            '<div class="lemon-stat"><span>Sold</span><b>' + r.sold + '</b></div>' +
            '<div class="lemon-stat"><span>Leftover</span><b>' + r.leftover + '</b></div>' +
            '<div class="lemon-stat"><span>Revenue</span><b>' + money(r.revenue) + '</b></div>' +
            '<div class="lemon-stat"><span>Cost</span><b>' + money(r.cost) + '</b></div>' +
            '<div class="lemon-stat lemon-stat--big ' + profitClass + '"><span>Profit</span><b>' + money(r.profit) + '</b></div>' +
          '</div>' +
          '<p class="lemon-eq">Revenue ' + money(r.revenue) + ' − Cost ' + money(r.cost) + ' = Profit <b>' + money(r.profit) + '</b></p>' +
          '<p class="lemon-tip" id="lemonTip">💡 ' + ctx.esc(tip) + '</p>' +
          '<button class="ctrl-btn ctrl-btn--primary" type="button" id="nextDayBtn">' + (ctx.roundNo + 1 < ctx.total ? 'Next day ▶' : 'See my week ▶') + '</button>';
        resultEl.innerHTML = html;
        resultEl.hidden = false;
        panel.classList.add('is-closed');
        var nextBtn = document.getElementById('nextDayBtn');
        nextBtn.addEventListener('click', function () {
          ctx.sfx('tap');
          ctx.complete({ praise: r.profit >= 0 ? 'Profit: ' + money(r.profit) + ' 🎉' : 'Good try! Next day is a new chance ✨', delay: 900 });
        });
        resultEl.scrollIntoView({ block: 'nearest' });
      });

      renderPlan();

      // QA plan: simple valid actions (price option index, cups)
      window.W5_QA = {
        solution: function () {
          return { priceIndex: Math.min(1, day.prices.length - 1), cups: Math.min(day.maxCups, 8), maxCups: day.maxCups, prices: day.prices.slice() };
        }
      };
    }
  });
})();
