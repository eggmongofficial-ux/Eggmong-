/* ============================================================
   EGGMONG · AR World — Interactive 3D Explorer (Preview)
   Interactive 3D View · Device AR Preview
   Small hand-built 3D renderer on Canvas 2D. No external libraries,
   no external AI, no uploads, no camera. Real AR is checked honestly.
   ============================================================ */
(function () {
  'use strict';

  var BANDS = [
    { id: 'baby', name: 'BABY', range: '2–4' },
    { id: 'kids', name: 'KIDS', range: '4–6' },
    { id: 'junior', name: 'JUNIOR', range: '6–8' },
    { id: 'explorer', name: 'EXPLORER', range: '8–12' }
  ];

  var BAND_LABEL = {
    baby: 'BABY 2–4',
    kids: 'KIDS 4–6',
    junior: 'JUNIOR 6–8',
    explorer: 'EXPLORER 8–12'
  };

  var THEMES = [
    {
      id: 'ocean',
      name: 'Ocean',
      title: 'Coral Reef & Sea Friends',
      subtitle: 'Dive into a coral reef, spin around it, and meet its sea friends.',
      icon: 'aw-ocean',
      view: { yaw: 0.18, pitch: 0.3, zoom: 1 },
      hotspots: [
        {
          id: 'coral', label: 'Coral', title: 'Coral', icon: '🪸',
          facts: {
            baby: 'Coral looks like colorful rocks, but it is a home for tiny sea animals!',
            kids: 'Coral is made of thousands of tiny animals called polyps. Many sea friends hide around it.',
            junior: 'Corals are animals called polyps. They build hard homes from minerals in the water and form a reef.',
            explorer: 'Coral polyps are tiny animals that build calcium carbonate skeletons. Together they create a reef that shelters about a quarter of ocean species.'
          }
        },
        {
          id: 'clownfish', label: 'Clownfish', title: 'Clownfish', icon: '🐠',
          facts: {
            baby: 'Clownfish are orange with white stripes. They swim near coral and sea anemones.',
            kids: 'Clownfish hide inside sea anemones. The anemone\'s stinging tentacles do not hurt them.',
            junior: 'A clownfish lives inside a sea anemone. The anemone protects it, and the clownfish keeps the anemone clean.',
            explorer: 'Clownfish and sea anemones are partners: the anemone\'s stinging tentacles shield the fish, while the fish chases away predators and cleans the anemone.'
          }
        },
        {
          id: 'turtle', label: 'Sea Turtle', title: 'Sea Turtle', icon: '🐢',
          facts: {
            baby: 'A sea turtle swims with big flippers. It comes up to breathe air.',
            kids: 'Sea turtles have hard shells and strong flippers. They swim far and come up to breathe air.',
            junior: 'Sea turtles spend their lives in the ocean but breathe air. They use flippers like paddles and eat sea grass and jellyfish.',
            explorer: 'Sea turtles are reptiles adapted to ocean life: streamlined shells, long front flippers for swimming, and lungs that bring them to the surface to breathe.'
          }
        },
        {
          id: 'jellyfish', label: 'Jellyfish', title: 'Jellyfish', icon: '🪼',
          facts: {
            baby: 'Jellyfish float like soft umbrellas. They bob up and down in the water.',
            kids: 'A jellyfish has a soft bell and trailing tentacles. It drifts with the water and catches tiny food.',
            junior: 'Jellyfish are animals with no bones. Their tentacles can sting small prey, and they pulse to move through the water.',
            explorer: 'Jellyfish are invertebrates made mostly of water. They drift with currents, trap prey with stinging tentacles, and pulse their bell to travel.'
          }
        }
      ],
      quiz: [
        { q: 'Where do clownfish hide for protection?', options: ['In sea anemones', 'On the beach', 'In a sea shell'], answerIndex: 0 },
        { q: 'What is coral made of?', options: ['Tiny animals called polyps', 'Wood from trees', 'Only sand'], answerIndex: 0 }
      ]
    },
    {
      id: 'space',
      name: 'Space',
      title: 'Solar System Orbit',
      subtitle: 'Fly around the Sun and visit the planets on their orbits.',
      icon: 'aw-space',
      view: { yaw: 0.12, pitch: 0.62, zoom: 1 },
      hotspots: [
        {
          id: 'sun', label: 'Sun', title: 'The Sun', icon: '☀️',
          facts: {
            baby: 'The Sun is a big bright star. It gives Earth light and warmth.',
            kids: 'The Sun is a star at the center of our solar system. It gives us light and heat.',
            junior: 'The Sun is a huge ball of hot gas. Its gravity keeps the planets in orbit around it.',
            explorer: 'The Sun contains most of the solar system\'s mass. Nuclear fusion in its core releases the light and heat that power Earth.'
          }
        },
        {
          id: 'earth', label: 'Earth', title: 'Earth', icon: '🌍',
          facts: {
            baby: 'Earth is our home. It is blue with water and green with land.',
            kids: 'Earth is the planet we live on. It has water, air, and life.',
            junior: 'Earth is the third planet from the Sun. It takes about 365 days to orbit the Sun once.',
            explorer: 'Earth orbits the Sun at about 150 million kilometers. Its tilt creates the seasons, and its atmosphere protects life.'
          }
        },
        {
          id: 'mars', label: 'Mars', title: 'Mars', icon: '🔴',
          facts: {
            baby: 'Mars is a red, rocky planet. It is smaller than Earth.',
            kids: 'Mars is called the Red Planet because its soil is rusty red. It has the tallest volcano we know.',
            junior: 'Mars is the fourth planet from the Sun. It is cold and rocky, and it has two small moons.',
            explorer: 'Mars is a cold desert world with a thin carbon dioxide atmosphere, polar ice, and Olympus Mons, the tallest volcano in the solar system.'
          }
        },
        {
          id: 'saturn', label: 'Saturn', title: 'Saturn', icon: '🪐',
          facts: {
            baby: 'Saturn is a big planet with bright rings around it.',
            kids: 'Saturn is a giant gas planet. Its rings are made of ice and rock.',
            junior: 'Saturn is the sixth planet from the Sun. Its wide rings are made of countless pieces of ice and rock.',
            explorer: 'Saturn is a gas giant made mostly of hydrogen and helium. Its rings are billions of icy particles spread across thousands of kilometers.'
          }
        }
      ],
      quiz: [
        { q: 'What is at the center of our solar system?', options: ['The Sun', 'Earth', 'The Moon'], answerIndex: 0 },
        { q: 'Which planet is famous for its bright rings?', options: ['Saturn', 'Mars', 'Mercury'], answerIndex: 0 }
      ]
    },
    {
      id: 'body',
      name: 'Human Body',
      title: 'Heartbeat & Lungs',
      subtitle: 'Watch the heart beat and the lungs breathe — a gentle learning view.',
      icon: 'aw-body',
      view: { yaw: 0.0, pitch: 0.12, zoom: 1 },
      hotspots: [
        {
          id: 'heart', label: 'Heart', title: 'Heart', icon: '❤️',
          facts: {
            baby: 'Your heart goes thump, thump. It pushes blood all around your body.',
            kids: 'Your heart is a strong muscle. It pumps blood to every part of your body, day and night.',
            junior: 'Your heart has four chambers. It pumps blood to the lungs to pick up oxygen, then sends it around the body.',
            explorer: 'The heart is a muscular pump with four chambers. It moves oxygen-rich blood through arteries to the body and sends oxygen-poor blood to the lungs.'
          }
        },
        {
          id: 'lungs', label: 'Lungs', title: 'Lungs', icon: '🫁',
          facts: {
            baby: 'Your lungs fill with air when you breathe in. They get bigger and smaller as you breathe.',
            kids: 'Your lungs take in oxygen from the air when you breathe in, and push out carbon dioxide when you breathe out.',
            junior: 'Your lungs are two soft organs filled with tiny air sacs. Oxygen passes from the air into your blood there.',
            explorer: 'Inside the lungs, millions of alveoli exchange oxygen for carbon dioxide with the bloodstream through thin walls and capillaries.'
          }
        },
        {
          id: 'trachea', label: 'Trachea', title: 'Trachea (Windpipe)', icon: '🌬️',
          facts: {
            baby: 'The windpipe is a tube that carries air to your lungs.',
            kids: 'Your trachea, or windpipe, is the tube in your neck that carries air down to your lungs.',
            junior: 'The trachea is a tube held open by rings of cartilage. It splits into two bronchi, one for each lung.',
            explorer: 'The trachea is lined with cilia that sweep mucus and dust upward, and it branches into bronchi that deliver air into each lung.'
          }
        },
        {
          id: 'diaphragm', label: 'Diaphragm', title: 'Diaphragm', icon: '⬇️',
          facts: {
            baby: 'A muscle under your lungs moves down and up to help you breathe.',
            kids: 'Your diaphragm is a dome-shaped muscle under your lungs. It moves down when you breathe in and up when you breathe out.',
            junior: 'The diaphragm is a sheet of muscle below the lungs. When it contracts and moves down, air rushes into the lungs.',
            explorer: 'The diaphragm contracts and flattens to increase the chest cavity, lowering pressure so air flows into the lungs; it relaxes to push air out.'
          }
        }
      ],
      quiz: [
        { q: 'What pumps blood all around your body?', options: ['Heart', 'Lungs', 'Trachea'], answerIndex: 0 },
        { q: 'What do your lungs take in when you breathe in?', options: ['Oxygen from the air', 'Water', 'Food'], answerIndex: 0 }
      ]
    },
    {
      id: 'science',
      name: 'Science',
      title: 'Plant Growth & Water Cycle',
      subtitle: 'Follow a plant grow and trace water all around the cycle.',
      icon: 'aw-science',
      view: { yaw: 0.14, pitch: 0.26, zoom: 1 },
      hotspots: [
        {
          id: 'sun', label: 'Sun', title: 'The Sun', icon: '☀️',
          facts: {
            baby: 'The Sun gives warm light. Plants love light.',
            kids: 'The Sun gives plants the light energy they need to make food.',
            junior: 'Sunlight is the energy source for photosynthesis, which lets plants make food.',
            explorer: 'Plants capture sunlight in chloroplasts and convert it into chemical energy during photosynthesis.'
          }
        },
        {
          id: 'cloud', label: 'Cloud', title: 'Cloud', icon: '☁️',
          facts: {
            baby: 'Clouds are made of tiny water drops.',
            kids: 'A cloud is made of many tiny drops of water floating in the sky.',
            junior: 'When water vapor cools high in the air, it turns back into tiny drops that form clouds.',
            explorer: 'Clouds form when rising water vapor cools and condenses around tiny particles into droplets or ice crystals.'
          }
        },
        {
          id: 'rain', label: 'Rain', title: 'Rain', icon: '🌧️',
          facts: {
            baby: 'Rain drops fall from clouds and water the plants.',
            kids: 'Rain falls from clouds and gives water to plants, animals, and ponds.',
            junior: 'When cloud drops join and get heavy, they fall as rain and return water to the ground.',
            explorer: 'Precipitation happens when condensed droplets join into heavier drops and fall back to Earth, completing the water cycle.'
          }
        },
        {
          id: 'pond', label: 'Pond', title: 'Pond', icon: '💧',
          facts: {
            baby: 'The pond holds water for plants and animals.',
            kids: 'Water in the pond rises into the air as tiny pieces called vapor when the sun warms it.',
            junior: 'Warm water from the pond evaporates into invisible vapor and rises toward the sky.',
            explorer: 'Evaporation turns liquid water into vapor; solar heat powers this step of the water cycle.'
          }
        },
        {
          id: 'plant', label: 'Plant', title: 'Plant', icon: '🌱',
          facts: {
            baby: 'A plant drinks water and grows with sunshine.',
            kids: 'Plants take in water at the roots and use sunlight and air to make food and grow.',
            junior: 'Roots take in water and minerals. Leaves use sunlight, water, and air to make food and grow.',
            explorer: 'Roots absorb water and minerals; leaves combine them with sunlight and carbon dioxide to grow through photosynthesis.'
          }
        }
      ],
      quiz: [
        { q: 'What gives plants the energy to make food?', options: ['Sunlight', 'Candy', 'Sand'], answerIndex: 0 },
        { q: 'What happens when water in a pond is warmed by the sun?', options: ['It evaporates into the air', 'It freezes into ice', 'It turns into rocks'], answerIndex: 0 }
      ]
    }
  ];

  var state = {
    band: 'kids',
    theme: null,
    yaw: 0,
    pitch: 0.3,
    zoom: 1,
    activeHotspot: null,
    inspected: {},
    quiz: { idx: 0, stars: 0, answered: false, done: false, tries: {} },
    time: 0
  };

  var view = { canvas: null, ctx: null, w: 0, h: 0, dpr: 1, running: false, raf: 0 };
  var sceneAnchors = {};
  var drag = { active: false, lastX: 0, lastY: 0 };

  function $(id) { return document.getElementById(id); }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function announce(msg) {
    var live = $('liveStatus');
    if (live) { live.textContent = ''; window.setTimeout(function () { live.textContent = msg; }, 30); }
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  /* ---------- Age bands ---------- */
  function renderAgeGrids() {
    var wraps = document.querySelectorAll('.age-grid[data-age-role]');
    for (var w = 0; w < wraps.length; w++) {
      wraps[w].innerHTML = '';
      for (var i = 0; i < BANDS.length; i++) {
        (function (b) {
          var btn = el('button', 'age-pill');
          btn.type = 'button';
          btn.setAttribute('data-age', b.id);
          btn.setAttribute('aria-pressed', b.id === state.band ? 'true' : 'false');
          btn.appendChild(el('span', 'age-name', b.name));
          btn.appendChild(el('span', 'age-range', b.range));
          btn.addEventListener('click', function () { setBand(b.id); });
          wraps[w].appendChild(btn);
        })(BANDS[i]);
      }
    }
  }

  function setBand(id) {
    state.band = id;
    var pills = document.querySelectorAll('.age-pill');
    for (var i = 0; i < pills.length; i++) {
      pills[i].setAttribute('aria-pressed', pills[i].getAttribute('data-age') === id ? 'true' : 'false');
    }
    if (state.activeHotspot) renderInspectFact();
    announce('Age band set to ' + BAND_LABEL[id]);
  }

  /* ---------- Home: theme cards ---------- */
  function renderThemes() {
    var grid = $('themeGrid');
    grid.innerHTML = '';
    for (var i = 0; i < THEMES.length; i++) {
      (function (th) {
        var card = el('button', 'theme-card');
        card.type = 'button';
        card.setAttribute('data-theme', th.id);

        var thumb = el('span', 'theme-thumb');
        thumb.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true"><use href="#' + th.icon + '"></use></svg>';
        card.appendChild(thumb);

        var txt = el('span', 'theme-text');
        txt.appendChild(el('span', 'theme-chip', th.name));
        txt.appendChild(el('span', 'theme-name', th.title));
        txt.appendChild(el('span', 'theme-meta', th.hotspots.length + ' hotspots · Interactive 3D · 2-question check'));
        card.appendChild(txt);
        card.appendChild(el('span', 'theme-arrow', '›'));

        card.addEventListener('click', function () { openTheme(th); });
        grid.appendChild(card);
      })(THEMES[i]);
    }
  }

  /* ---------- Honest Real AR check ---------- */
  function checkArSupport() {
    var btn = $('arCheckBtn');
    var res = $('arResult');
    btn.disabled = true;
    btn.textContent = 'Checking...';

    var done = false;
    function finish(supported) {
      if (done) return;
      done = true;
      renderArResult(supported);
      btn.disabled = false;
      btn.textContent = '📱 Check Real AR Support';
      announce('Real AR support check finished. This page is using Interactive 3D Mode.');
    }

    try {
      if (navigator.xr && typeof navigator.xr.isSessionSupported === 'function') {
        navigator.xr.isSessionSupported('immersive-ar').then(function (ok) {
          finish(!!ok);
        }).catch(function () {
          finish(false);
        });
        window.setTimeout(function () { finish(false); }, 2500);
      } else {
        finish(false);
      }
    } catch (e) {
      finish(false);
    }

    function renderArResult(supported) {
      var ua = navigator.userAgent || '';
      var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      var isAndroid = /Android/i.test(ua);
      res.innerHTML = '';
      res.hidden = false;

      var main = el('p', 'ar-main');
      main.textContent = 'Your browser is using Interactive 3D Mode — real room-scale AR needs WebXR/ARCore/ARKit with GLB/USDZ models.';
      res.appendChild(main);

      var sub = el('p', 'ar-sub');
      sub.textContent = supported
        ? 'This browser reports WebXR immersive-ar support, but this preview still stays in Interactive 3D Mode because no GLB or USDZ AR models are bundled yet.'
        : 'WebXR immersive-ar is not available on this device or browser right now, so this page stays in Interactive 3D Mode.';
      res.appendChild(sub);

      var ul = el('ul', 'ar-list');
      var lines = [
        'WebXR immersive-ar: ' + (supported ? 'supported on this browser' : 'not supported here'),
        isIOS ? 'iPhone / iPad found: real AR would use ARKit QuickLook with a USDZ model.' : 'iPhone / iPad QuickLook AR: not detected on this device.',
        isAndroid ? 'Android found: real AR would use ARCore Scene Viewer with a GLB model.' : 'Android ARCore / Scene Viewer: not detected on this device.',
        'This preview bundles no GLB or USDZ AR models yet.'
      ];
      for (var i = 0; i < lines.length; i++) {
        var li = document.createElement('li');
        li.textContent = lines[i];
        ul.appendChild(li);
      }
      res.appendChild(ul);

      res.appendChild(el('p', 'ar-foot',
        'No camera was opened, and no camera overlay is faked. WebXR, ARCore, and ARKit describe what a device can do; 3D AR models and an approved AR design would be the next step.'));
    }
  }

  /* ============================================================
     3D projection helpers
     ============================================================ */
  var FOCAL = 700;

  function makeProjection(w, h, yaw, pitch, zoom) {
    var unit = Math.min(w, h) / 250;
    var cx = w / 2;
    var cy = h * 0.52;
    var cyw = Math.cos(yaw), syw = Math.sin(yaw);
    var cp = Math.cos(pitch), sp = Math.sin(pitch);
    return function project(x, y, z) {
      var rx = x * cyw + z * syw;
      var rz = -x * syw + z * cyw;
      var ry = y * cp - rz * sp;
      var rz2 = y * sp + rz * cp;
      var s = zoom * unit * FOCAL / (FOCAL + rz2);
      return { x: cx + rx * s, y: cy + ry * s, s: s, z: rz2 };
    };
  }

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawEllipse3D(ctx, P, cx, cy, cz, radius, fillStyle, strokeStyle, lw) {
    ctx.beginPath();
    for (var a = 0; a <= 48; a++) {
      var ang = a / 48 * Math.PI * 2;
      var pt = P(cx + Math.cos(ang) * radius, cy, cz + Math.sin(ang) * radius);
      if (a === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
    }
    ctx.closePath();
    if (fillStyle) { ctx.fillStyle = fillStyle; ctx.fill(); }
    if (strokeStyle) { ctx.strokeStyle = strokeStyle; ctx.lineWidth = lw || 1.5; ctx.stroke(); }
  }

  /* ============================================================
     OCEAN SCENE
     ============================================================ */
  function drawOcean(ctx, w, h, t, P, anchors) {
    var bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#8ADFF8');
    bg.addColorStop(0.5, '#2E9CD8');
    bg.addColorStop(1, '#0A4A78');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // light shafts
    for (var i = 0; i < 4; i++) {
      var x0 = w * (0.08 + i * 0.24) + Math.sin(t * 0.4 + i) * 10;
      ctx.beginPath();
      ctx.moveTo(x0, 0);
      ctx.lineTo(x0 + w * 0.06, 0);
      ctx.lineTo(x0 + w * 0.22, h);
      ctx.lineTo(x0 - w * 0.05, h);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255,255,255,' + (0.055 + 0.025 * Math.sin(t * 0.8 + i)).toFixed(3) + ')';
      ctx.fill();
    }

    // seabed
    var sg = ctx.createLinearGradient(0, h * 0.5, 0, h);
    sg.addColorStop(0, '#F6E2B0');
    sg.addColorStop(1, '#D0AC6A');
    drawEllipse3D(ctx, P, 0, 84, 0, 175, sg);
    // sand ripples
    ctx.strokeStyle = 'rgba(160,120,60,.25)';
    ctx.lineWidth = 1.2;
    var rip = [[-70, 92, 30], [40, 100, 40], [-15, 112, 34]];
    for (var r = 0; r < rip.length; r++) {
      var rp = P(rip[r][0], 85, rip[r][1]);
      ctx.beginPath();
      ctx.ellipse(rp.x, rp.y, rip[r][2] * rp.s, 5 * rp.s, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    var items = [];
    function add3(x, y, z, fn) {
      var p = P(x, y, z);
      items.push({ z: p.z, p: p, fn: fn });
    }

    // seashell + starfish on the sand
    add3(-26, 84, 44, function (p) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.s, p.s);
      ctx.fillStyle = '#FFB24D'; ctx.strokeStyle = '#B36A00'; ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (var s = 0; s < 5; s++) {
        var a = -Math.PI / 2 + s * Math.PI * 2 / 5;
        var a2 = a + Math.PI / 5;
        var px1 = Math.cos(a) * 11, py1 = Math.sin(a) * 11;
        var px2 = Math.cos(a2) * 4.5, py2 = Math.sin(a2) * 4.5;
        if (s === 0) ctx.moveTo(px1, py1); else ctx.lineTo(px1, py1);
        ctx.lineTo(px2, py2);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    });
    add3(38, 86, 52, function (p) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.s, p.s);
      ctx.fillStyle = '#FFE3EA'; ctx.strokeStyle = '#C4647E'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(0, 0, 8, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(0, 8); ctx.lineTo(8, 0); ctx.stroke();
      ctx.restore();
    });

    // corals
    var coralDefs = [
      { x: -70, y: 80, z: 0, type: 'branch', sway: Math.sin(t * 1.1) * 1.6 },
      { x: 62, y: 80, z: 12, type: 'fan', sway: Math.sin(t * 1.0 + 1) * 1.8 },
      { x: 4, y: 84, z: 52, type: 'tubes', sway: 0 },
      { x: -112, y: 82, z: 32, type: 'bush', sway: 0 }
    ];
    for (var c = 0; c < coralDefs.length; c++) {
      (function (cd) {
        add3(cd.x, cd.y, cd.z, function (p) { drawCoral(ctx, p, cd.type, cd.sway); });
      })(coralDefs[c]);
    }
    // seaweed
    var weedDefs = [[-92, 84, 8, 0], [-52, 86, 24, 1.4], [84, 86, 30, 2.6], [110, 84, -12, 3.8], [-132, 84, -8, 5.1]];
    for (var wd = 0; wd < weedDefs.length; wd++) {
      (function (wdef) {
        add3(wdef[0], wdef[1], wdef[2], function (p) { drawSeaweed(ctx, p, t, wdef[3]); });
      })(weedDefs[wd]);
    }

    anchors.coral = [-70, 40, 0];

    // fishes
    var fishes = [
      { id: 'clownfish', R: 64, y: 16, sp: 0.55, ph: 0.4, len: 19, body: '#FF8A3D', fin: '#FFB23F', stripe: '#FFFFFF', stripes: 2, kind: 'clown' },
      { id: 'blue', R: 92, y: -14, sp: -0.36, ph: 1.6, len: 15, body: '#4D8BFF', fin: '#FFD43B', stripe: '#1E3F8F', stripes: 0, kind: 'tang' },
      { id: 'puffer', R: 46, y: -36, sp: 0.82, ph: 2.8, len: 13, body: '#FFD43B', fin: '#FFA94D', stripe: '#E8A600', stripes: 0, kind: 'puffer' },
      { id: 'pink', R: 104, y: 32, sp: 0.26, ph: 4.4, len: 14, body: '#FF9CC8', fin: '#FFC2E2', stripe: '#D65B93', stripes: 1, kind: 'fish' },
      { id: 'green', R: 78, y: -44, sp: -0.5, ph: 5.4, len: 12, body: '#69DB7C', fin: '#A9E8A0', stripe: '#2F7D4A', stripes: 1, kind: 'fish' }
    ];
    for (var f = 0; f < fishes.length; f++) {
      (function (fish) {
        var ang = t * fish.sp + fish.ph;
        var fx = fish.R * Math.cos(ang);
        var fz = fish.R * Math.sin(ang);
        var fy = fish.y + Math.sin(t * 1.8 + fish.ph) * 6;
        var nxt = ang + 0.08 * (fish.sp >= 0 ? 1 : -1);
        var curP = P(fx, fy, fz);
        var nextP = P(fish.R * Math.cos(nxt), fy, fish.R * Math.sin(nxt));
        var dir = nextP.x >= curP.x ? 1 : -1;
        add3(fx, fy, fz, function (p) { drawFishLocal(ctx, p, fish, dir, t); });
        if (fish.id === 'clownfish') anchors.clownfish = [fx, fy - 19, fz];
      })(fishes[f]);
    }

    // sea turtle
    var tAng = t * 0.28 + 0.9;
    var tx = 42 * Math.cos(tAng), tz = 42 * Math.sin(tAng), ty = -16 + Math.sin(t * 1.1) * 6;
    var tCur = P(tx, ty, tz);
    var tNext = P(42 * Math.cos(tAng + 0.08), ty, 42 * Math.sin(tAng + 0.08));
    var tDir = tNext.x >= tCur.x ? 1 : -1;
    add3(tx, ty, tz, function (p) { drawTurtleLocal(ctx, p, tDir, t); });
    anchors.turtle = [tx, ty - 20, tz];

    // jellyfish
    var jx = 84 + Math.sin(t * 0.6) * 10;
    var jy = -30 + Math.sin(t * 1.3) * 10;
    var jz = -26;
    add3(jx, jy, jz, function (p) { drawJellyLocal(ctx, p, t); });
    anchors.jellyfish = [jx, jy - 21, jz];

    // bubbles
    var bub = [
      [-64, 4, 0.10, 0], [-46, 16, 0.13, 1], [-80, -8, 0.11, 2], [58, 8, 0.09, 3], [70, 26, 0.14, 4],
      [2, 50, 0.12, 5], [-110, 30, 0.10, 6], [26, 44, 0.15, 7], [96, -10, 0.11, 8], [-20, 24, 0.13, 9]
    ];
    for (var b = 0; b < bub.length; b++) {
      (function (bb, idx) {
        var prog = (t * bb[2] + idx * 0.17) % 1;
        var by = 78 - prog * 165;
        var bx = bb[0] + Math.sin(t * 1.6 + idx) * 4;
        add3(bx, by, bb[1], function (p) {
          var rad = Math.max(1.2, (2.2 + (idx % 3) * 1.1) * p.s);
          ctx.beginPath();
          ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(255,255,255,.7)';
          ctx.lineWidth = Math.max(1, p.s * 0.5);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(p.x - rad * 0.3, p.y - rad * 0.3, rad * 0.25, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,255,255,.8)';
          ctx.fill();
        });
      })(bub[b], b);
    }

    items.sort(function (a, b) { return b.z - a.z; });
    for (var k = 0; k < items.length; k++) items[k].fn(items[k].p);
  }

  function drawCoral(ctx, p, type, sway) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(p.s, p.s);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (type === 'branch') {
      ctx.strokeStyle = '#D94F70';
      ctx.lineWidth = 6.5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-3 + sway, -10, sway * 1.5, -22); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -8); ctx.quadraticCurveTo(-8, -13, -14, -24); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-1, -12); ctx.quadraticCurveTo(8, -17, 13, -28); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -16); ctx.quadraticCurveTo(2 + sway, -22, -2 + sway, -30); ctx.stroke();
      ctx.strokeStyle = '#FF9FB4';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(0, -2); ctx.quadraticCurveTo(-2 + sway, -10, sway * 1.3, -20); ctx.stroke();
      ctx.fillStyle = '#FFC2CF';
      var tips = [[-14, -24], [13, -28], [sway * 1.5, -31], [-2 + sway, -30]];
      for (var i = 0; i < tips.length; i++) {
        ctx.beginPath(); ctx.arc(tips[i][0], tips[i][1], 3.6, 0, Math.PI * 2); ctx.fill();
      }
    } else if (type === 'fan') {
      for (var j = -3; j <= 3; j++) {
        var ang = -Math.PI / 2 + j * 0.28;
        var len = 24 - Math.abs(j) * 2;
        ctx.strokeStyle = '#D97B0E';
        ctx.lineWidth = 4.2;
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(Math.cos(ang) * len * 0.5, Math.sin(ang) * len * 0.55, Math.cos(ang) * len + sway * 2, Math.sin(ang) * len);
        ctx.stroke();
      }
      for (var j2 = -2; j2 <= 2; j2++) {
        var a2 = -Math.PI / 2 + j2 * 0.4;
        ctx.strokeStyle = '#FFA94D';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, -2);
        ctx.quadraticCurveTo(Math.cos(a2) * 14, Math.sin(a2) * 8, Math.cos(a2) * 22 + sway * 2, Math.sin(a2) * 22);
        ctx.stroke();
      }
    } else if (type === 'tubes') {
      var tubes = [[-10, 15, '#8E7BFF'], [-2, 24, '#A99BFF'], [7, 17, '#7A66EE']];
      for (var k = 0; k < tubes.length; k++) {
        var tb = tubes[k];
        ctx.fillStyle = tb[2];
        ctx.strokeStyle = '#5B47C7';
        ctx.lineWidth = 2;
        rr(ctx, tb[0] - 4.5, -tb[1], 9, tb[1] + 2, 4);
        ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(tb[0], -tb[1], 4.5, 2.4, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#4B39B0'; ctx.fill();
      }
    } else if (type === 'bush') {
      var blobs = [[-8, 0, 9], [-2, -7, 8], [5, -4, 9], [8, 2, 8], [0, 2, 9]];
      ctx.fillStyle = '#3FB7C9';
      ctx.strokeStyle = '#1D7F8F';
      ctx.lineWidth = 2;
      for (var m = 0; m < blobs.length; m++) {
        ctx.beginPath(); ctx.arc(blobs[m][0], blobs[m][1] - 2, blobs[m][2], 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      ctx.beginPath(); ctx.arc(-4, -9, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawSeaweed(ctx, p, t, ph) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(p.s, p.s);
    ctx.lineCap = 'round';
    var sway = Math.sin(t * 1.4 + ph) * 5;
    ctx.strokeStyle = '#2E8F5A';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(sway, -14, -sway, -26, sway * 0.6, -40); ctx.stroke();
    ctx.strokeStyle = '#57C080';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(0, -2); ctx.bezierCurveTo(sway, -14, -sway, -26, sway * 0.6, -40); ctx.stroke();
    ctx.restore();
  }

  function drawFishLocal(ctx, p, o, dir, t) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(p.s * dir, p.s);
    var L = o.len / 2;
    ctx.rotate(Math.sin(t * 5 + (o.ph || 0)) * 0.12);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.2;
    // tail
    ctx.beginPath();
    ctx.moveTo(-L * 0.8, 0);
    ctx.lineTo(-L * 1.7, -L * 0.62);
    ctx.quadraticCurveTo(-L * 1.35, 0, -L * 1.7, L * 0.62);
    ctx.closePath();
    ctx.fillStyle = o.fin; ctx.fill();
    ctx.strokeStyle = 'rgba(30,41,59,.45)'; ctx.stroke();
    // top fin
    ctx.beginPath();
    ctx.moveTo(-L * 0.3, -L * 0.55);
    ctx.quadraticCurveTo(0, -L * 1.05, L * 0.35, -L * 0.5);
    ctx.closePath();
    ctx.fillStyle = o.fin; ctx.fill(); ctx.stroke();
    // body
    ctx.beginPath();
    if (o.kind === 'puffer') ctx.arc(0, 0, L * 1.05, 0, Math.PI * 2);
    else ctx.ellipse(0, 0, L, L * 0.62, 0, 0, Math.PI * 2);
    ctx.fillStyle = o.body; ctx.fill(); ctx.stroke();
    // stripes
    if (o.stripes) {
      ctx.save();
      ctx.beginPath();
      if (o.kind === 'puffer') ctx.arc(0, 0, L * 1.05, 0, Math.PI * 2);
      else ctx.ellipse(0, 0, L, L * 0.62, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = o.stripe;
      for (var i = 0; i < o.stripes; i++) {
        var sx = -L * 0.35 + i * L * 0.6;
        ctx.beginPath(); ctx.rect(sx, -L * 1.3, L * 0.18, L * 2.6); ctx.fill();
      }
      ctx.restore();
    }
    if (o.kind === 'puffer') {
      ctx.strokeStyle = o.stripe;
      ctx.lineWidth = 1.2;
      for (var s = 0; s < 10; s++) {
        var a = s / 10 * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * L * 1.02, Math.sin(a) * L * 1.02);
        ctx.lineTo(Math.cos(a) * L * 1.22, Math.sin(a) * L * 1.22);
        ctx.stroke();
      }
      ctx.beginPath(); ctx.ellipse(0, L * 0.2, L * 0.6, L * 0.3, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fill();
    }
    if (o.kind === 'clown') {
      ctx.strokeStyle = 'rgba(30,41,59,.35)'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.ellipse(0, 0, L, L * 0.62, 0, 0, Math.PI * 2); ctx.stroke();
    }
    // eye
    ctx.beginPath(); ctx.arc(L * 0.45, -L * 0.16, Math.max(1.1, L * 0.14), 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF'; ctx.fill();
    ctx.beginPath(); ctx.arc(L * 0.48, -L * 0.16, Math.max(0.7, L * 0.075), 0, Math.PI * 2);
    ctx.fillStyle = '#1E293B'; ctx.fill();
    ctx.restore();
  }

  function drawTurtleLocal(ctx, p, dir, t) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(p.s * dir, p.s);
    var flap = Math.sin(t * 3) * 0.25;
    ctx.strokeStyle = '#2E6B3A';
    ctx.lineWidth = 1.5;
    ctx.lineJoin = 'round';
    // back flipper
    ctx.fillStyle = '#8ED46F';
    ctx.beginPath(); ctx.ellipse(-16, 8, 8, 4, 0.5 - flap, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // front flipper
    ctx.beginPath(); ctx.ellipse(8, 9, 11, 4.5, 0.7 + flap, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // head
    ctx.beginPath(); ctx.ellipse(21, -2, 7, 5.5, 0.15, 0, Math.PI * 2); ctx.fillStyle = '#9CD97A'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(23, -4, 1.5, 0, Math.PI * 2); ctx.fillStyle = '#1E293B'; ctx.fill();
    // shell
    ctx.beginPath(); ctx.ellipse(0, 0, 18, 13, 0, 0, Math.PI * 2); ctx.fillStyle = '#4E9A57'; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#A6DE8C';
    ctx.beginPath(); ctx.ellipse(0, 0, 11, 7.5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(11, 0); ctx.moveTo(0, -7.5); ctx.lineTo(0, 7.5); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-5, -5, 6, 3, -0.4, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fill();
    ctx.restore();
  }

  function drawJellyLocal(ctx, p, t) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(p.s, p.s);
    // tentacles
    ctx.lineCap = 'round';
    for (var i = 0; i < 5; i++) {
      var tx = -10 + i * 5;
      ctx.beginPath();
      ctx.moveTo(tx, 2);
      ctx.bezierCurveTo(tx + Math.sin(t * 2.5 + i) * 4, 10, tx - Math.sin(t * 2.2 + i) * 4, 20, tx + Math.sin(t * 2 + i) * 3, 30);
      ctx.strokeStyle = 'rgba(214,166,255,.9)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    // dome
    var g = ctx.createLinearGradient(0, -16, 0, 6);
    g.addColorStop(0, '#FFD6F5');
    g.addColorStop(1, '#C79BFF');
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 14, 0, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = '#8E5BC4'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.7)';
    ctx.beginPath(); ctx.arc(-5, -6, 3, 0, Math.PI * 2); ctx.arc(5, -8, 2, 0, Math.PI * 2); ctx.arc(2, -2, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  /* ============================================================
     SPACE SCENE
     ============================================================ */
  var STARS = (function () {
    var seed = 11;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    var arr = [];
    for (var i = 0; i < 110; i++) {
      arr.push({
        u: rnd(), v: rnd(), r: 0.6 + rnd() * 1.5,
        a: 0.35 + rnd() * 0.65, ph: rnd() * 6.28,
        c: rnd() > 0.82 ? '#FFE9A8' : '#EAF2FF'
      });
    }
    return arr;
  })();

  var ORBITS = [
    { id: 'mercury', R: 40, rad: 4, sp: 0.85, ph: 1.0, c: ['#F7E3C6', '#C9A27A', '#8A6A4A'] },
    { id: 'venus', R: 58, rad: 5.5, sp: 0.62, ph: 4.2, c: ['#FFF0C4', '#F0B85A', '#B77A24'] },
    { id: 'earth', R: 78, rad: 6.8, sp: 0.45, ph: 2.1, c: ['#C8F0FF', '#3E8FE0', '#174F9E'] },
    { id: 'mars', R: 100, rad: 5.2, sp: 0.34, ph: 5.3, c: ['#FFC0A8', '#D9603E', '#8E2F18'] },
    { id: 'saturn', R: 126, rad: 9, sp: 0.22, ph: 0.5, c: ['#FFF3CF', '#E7C27A', '#A57A36'] }
  ];

  function drawSpace(ctx, w, h, t, P, anchors) {
    var bg = ctx.createRadialGradient(w * 0.5, h * 0.48, 10, w * 0.5, h * 0.48, Math.max(w, h) * 0.78);
    bg.addColorStop(0, '#263F95');
    bg.addColorStop(0.6, '#111C57');
    bg.addColorStop(1, '#070D2B');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    var starScale = Math.max(0.7, w / 360);
    for (var i = 0; i < STARS.length; i++) {
      var st = STARS[i];
      ctx.globalAlpha = st.a * (0.55 + 0.45 * Math.sin(t * 1.5 + st.ph));
      ctx.fillStyle = st.c;
      ctx.beginPath();
      ctx.arc(st.u * w, st.v * h, st.r * starScale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // orbit rings
    for (var o = 0; o < ORBITS.length; o++) {
      var orb = ORBITS[o];
      ctx.beginPath();
      for (var a = 0; a <= 64; a++) {
        var ang = a / 64 * Math.PI * 2;
        var pt = P(Math.cos(ang) * orb.R, 0, Math.sin(ang) * orb.R);
        if (a === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
      }
      ctx.strokeStyle = 'rgba(160,190,255,.28)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // sun glow
    var sp = P(0, 0, 0);
    var glow = ctx.createRadialGradient(sp.x, sp.y, sp.s * 16, sp.x, sp.y, sp.s * 78);
    glow.addColorStop(0, 'rgba(255,225,130,.85)');
    glow.addColorStop(0.35, 'rgba(255,180,70,.3)');
    glow.addColorStop(1, 'rgba(255,180,70,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(sp.x, sp.y, sp.s * 78, 0, Math.PI * 2); ctx.fill();

    var items = [];
    function add3(x, y, z, fn) { var p = P(x, y, z); items.push({ z: p.z, p: p, fn: fn }); }

    add3(0, 0, 0, function (p) {
      drawPlanet(ctx, p, { id: 'sun', rad: 23, c: ['#FFF8D8', '#FFD15C', '#F09A1E'] }, t);
    });
    anchors.sun = [0, -31, 0];

    for (var k = 0; k < ORBITS.length; k++) {
      (function (pl) {
        var ang = t * pl.sp + pl.ph;
        var px = pl.R * Math.cos(ang), pz = pl.R * Math.sin(ang);
        add3(px, 0, pz, function (p) { drawPlanet(ctx, p, pl, t); });
        if (pl.id === 'earth') {
          var mang = t * 2.4;
          var mx = px + 14 * Math.cos(mang), mz = pz + 14 * Math.sin(mang);
          add3(mx, -3, mz, function (p) {
            ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.s, p.s);
            var mg = ctx.createRadialGradient(-2, -2, 0.5, 0, 0, 3);
            mg.addColorStop(0, '#FFFFFF'); mg.addColorStop(1, '#B7BFD6');
            ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fillStyle = mg; ctx.fill();
            ctx.restore();
          });
          anchors.earth = [px, -13, pz];
        }
        if (pl.id === 'mars') anchors.mars = [px, -11, pz];
        if (pl.id === 'saturn') anchors.saturn = [px, -19, pz];
      })(ORBITS[k]);
    }

    items.sort(function (a, b) { return b.z - a.z; });
    for (var m = 0; m < items.length; m++) items[m].fn(items[m].p);
  }

  function drawPlanet(ctx, p, pl, t) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(p.s, p.s);
    var r = pl.rad;
    if (pl.id === 'sun') {
      ctx.save();
      ctx.rotate(t * 0.12);
      ctx.strokeStyle = 'rgba(255,214,102,.8)';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      for (var i = 0; i < 12; i++) {
        var a = i / 12 * Math.PI * 2;
        var len = r + 7 + Math.sin(t * 2 + i) * 2.5;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (r + 3), Math.sin(a) * (r + 3));
        ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (pl.id === 'saturn') {
      ctx.strokeStyle = 'rgba(255,233,170,.9)';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.9, r * 0.62, -0.35, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(200,160,90,.7)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.55, r * 0.48, -0.35, 0, Math.PI * 2); ctx.stroke();
    }
    var g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
    g.addColorStop(0, pl.c[0]);
    g.addColorStop(0.55, pl.c[1]);
    g.addColorStop(1, pl.c[2]);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(15,23,50,.35)'; ctx.lineWidth = Math.max(0.6, r * 0.06); ctx.stroke();

    if (pl.id === 'earth') {
      ctx.save();
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = '#5FBF6E';
      ctx.beginPath(); ctx.ellipse(-r * 0.25, -r * 0.15, r * 0.42, r * 0.28, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(r * 0.35, r * 0.3, r * 0.34, r * 0.24, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(r * 0.2, -r * 0.5, r * 0.26, r * 0.15, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath(); ctx.ellipse(-r * 0.2, r * 0.45, r * 0.4, r * 0.14, 0.1, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (pl.id === 'mars' || pl.id === 'venus') {
      ctx.save();
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = pl.id === 'mars' ? 'rgba(255,225,210,.45)' : 'rgba(255,255,255,.35)';
      ctx.beginPath(); ctx.ellipse(-r * 0.1, -r * 0.15, r * 0.55, r * 0.2, 0.1, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(r * 0.15, r * 0.35, r * 0.42, r * 0.16, -0.1, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (pl.id === 'saturn') {
      ctx.save();
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = 'rgba(180,140,80,.35)';
      ctx.fillRect(-r, -r * 0.25, r * 2, r * 0.16);
      ctx.fillRect(-r, r * 0.2, r * 2, r * 0.14);
      ctx.restore();
    } else if (pl.id === 'sun') {
      ctx.fillStyle = 'rgba(255,255,255,.5)';
      ctx.beginPath(); ctx.ellipse(-r * 0.25, -r * 0.3, r * 0.4, r * 0.28, -0.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  /* ============================================================
     HUMAN BODY SCENE
     ============================================================ */
  function drawBody(ctx, w, h, t, P, anchors) {
    var bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 10, w * 0.5, h * 0.45, Math.max(w, h) * 0.78);
    bg.addColorStop(0, '#FFFDF5');
    bg.addColorStop(0.55, '#EAF6FF');
    bg.addColorStop(1, '#D5EAFF');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // soft ground glow
    var gp = P(0, 92, 0);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(gp.x, gp.y, 70 * gp.s, 12 * gp.s, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(120,160,210,.12)';
    ctx.fill();
    ctx.restore();

    // faint torso backdrop
    var tp = P(0, 6, 0);
    ctx.save();
    ctx.translate(tp.x, tp.y);
    ctx.scale(tp.s, tp.s);
    ctx.beginPath();
    ctx.moveTo(-34, -78); ctx.quadraticCurveTo(0, -92, 34, -78);
    ctx.quadraticCurveTo(46, -40, 42, 10); ctx.quadraticCurveTo(40, 58, 0, 74);
    ctx.quadraticCurveTo(-40, 58, -42, 10); ctx.quadraticCurveTo(-46, -40, -34, -78);
    ctx.closePath();
    ctx.fillStyle = 'rgba(140,185,235,.10)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(110,160,215,.30)';
    ctx.lineWidth = 1.3;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.restore();

    var breath = (Math.sin(t * 1.6) + 1) / 2;               // 0..1 inhale
    var bp = (t % 1.05) / 1.05;                             // heartbeat cycle
    var beat = Math.exp(-bp * 9) + 0.55 * Math.exp(-Math.pow(bp - 0.22, 2) * 140);

    var items = [];
    function add3(x, y, z, fn) { var p = P(x, y, z); items.push({ z: p.z, p: p, fn: fn }); }

    // trachea
    add3(0, -44, 0, function (p) { drawTracheaLocal(ctx, p); });
    anchors.trachea = [0, -61, 0];

    // lungs
    add3(-26, 6, 0, function (p) { drawLungLocal(ctx, p, -1, breath); });
    add3(26, 6, 0, function (p) { drawLungLocal(ctx, p, 1, breath); });
    anchors.lungs = [26, -22, 0];

    // diaphragm (moves down on inhale)
    var diaY = 58 + breath * 8;
    add3(0, diaY, 0, function (p) { drawDiaphragmLocal(ctx, p); });
    anchors.diaphragm = [0, 66, 0];

    // heart
    add3(-2, 16, 16, function (p) { drawHeartLocal(ctx, p, beat); });
    anchors.heart = [-2, -12, 16];

    // blood & oxygen particles on two loops
    for (var i = 0; i < 10; i++) {
      (function (idx) {
        var a1 = t * 1.05 + idx * Math.PI * 2 / 10;
        var x1 = Math.cos(a1) * 48, y1 = 12 + Math.sin(a1) * 34, z1 = 8 + Math.sin(a1) * 8;
        add3(x1, y1, z1, function (p) {
          ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1.4, 2.4 * p.s), 0, Math.PI * 2);
          ctx.fillStyle = '#E8455A'; ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = Math.max(0.6, p.s * 0.5); ctx.stroke();
        });
        var a2 = -t * 0.9 + idx * Math.PI * 2 / 10 + 0.5;
        var x2 = Math.cos(a2) * 34, y2 = 8 + Math.sin(a2) * 26, z2 = -12 + Math.sin(a2) * 8;
        add3(x2, y2, z2, function (p) {
          ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1.4, 2.2 * p.s), 0, Math.PI * 2);
          ctx.fillStyle = '#4D8BDF'; ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = Math.max(0.6, p.s * 0.5); ctx.stroke();
        });
      })(i);
    }

    items.sort(function (a, b) { return b.z - a.z; });
    for (var k = 0; k < items.length; k++) items[k].fn(items[k].p);
  }

  function drawTracheaLocal(ctx, p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(p.s, p.s);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#8FB8DD';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(0, 12); ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(0, 10); ctx.quadraticCurveTo(-10, 15, -16, 24); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 10); ctx.quadraticCurveTo(10, 15, 16, 24); ctx.stroke();
    ctx.strokeStyle = '#D8EEFF';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(0, 12); ctx.stroke();
    ctx.strokeStyle = 'rgba(70,120,170,.5)';
    ctx.lineWidth = 1.2;
    for (var i = -12; i <= 6; i += 5) {
      ctx.beginPath(); ctx.moveTo(-3.4, i); ctx.lineTo(3.4, i); ctx.stroke();
    }
    ctx.restore();
  }

  function drawLungLocal(ctx, p, side, breath) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(p.s * side * (1 + breath * 0.05), p.s * (1 + breath * 0.05));
    var g = ctx.createLinearGradient(-10, -28, 18, 32);
    g.addColorStop(0, '#FFD3DE');
    g.addColorStop(0.6, '#FF9CB4');
    g.addColorStop(1, '#E76C8A');
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.bezierCurveTo(16, -24, 26, -8, 24, 10);
    ctx.bezierCurveTo(22, 26, 12, 32, 2, 28);
    ctx.bezierCurveTo(-8, 24, -8, 12, -6, 2);
    ctx.bezierCurveTo(-4, -8, -4, -18, 0, -26);
    ctx.closePath();
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = '#C24E6E'; ctx.lineWidth = 1.6; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.65)';
    ctx.lineWidth = 1.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(2, -10); ctx.quadraticCurveTo(8, 0, 14, 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -2); ctx.quadraticCurveTo(10, 10, 6, 18); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(8, -12, 5, 9, 0.3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill();
    ctx.restore();
  }

  function drawHeartLocal(ctx, p, beat) {
    var sc = 1 + beat * 0.085;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(p.s * sc, p.s * sc);
    ctx.beginPath(); ctx.arc(0, 2, 30, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,120,120,.16)'; ctx.fill();
    var g = ctx.createRadialGradient(-8, -10, 3, 0, 0, 26);
    g.addColorStop(0, '#FFA0A0');
    g.addColorStop(0.55, '#E8455A');
    g.addColorStop(1, '#A61E36');
    ctx.beginPath();
    ctx.moveTo(0, 22);
    ctx.bezierCurveTo(-24, 4, -24, -16, -10, -18);
    ctx.bezierCurveTo(-3, -19, 0, -14, 0, -10);
    ctx.bezierCurveTo(0, -14, 3, -19, 10, -18);
    ctx.bezierCurveTo(24, -16, 24, 4, 0, 22);
    ctx.closePath();
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = '#8C1830'; ctx.lineWidth = 1.6; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-10, -8, 4.5, 7, 0.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill();
    ctx.strokeStyle = '#D9384F'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(4, -14); ctx.quadraticCurveTo(8, -30, 18, -26); ctx.stroke();
    ctx.strokeStyle = '#FFB0B0'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(4, -14); ctx.quadraticCurveTo(8, -30, 18, -26); ctx.stroke();
    ctx.restore();
  }

  function drawDiaphragmLocal(ctx, p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(p.s, p.s);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#F28AA6';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-46, 2); ctx.quadraticCurveTo(0, -16, 46, 2); ctx.stroke();
    ctx.strokeStyle = '#FFD0DC';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-40, 2); ctx.quadraticCurveTo(0, -10, 40, 2); ctx.stroke();
    ctx.restore();
  }

  /* ============================================================
     SCIENCE SCENE
     ============================================================ */
  function drawScience(ctx, w, h, t, P, anchors) {
    var bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#9BD9FF');
    bg.addColorStop(0.62, '#E6F7FF');
    bg.addColorStop(1, '#FFF7D6');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // soft clouds in the background
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.beginPath();
    ctx.ellipse(w * 0.18 + Math.sin(t * 0.2) * 10, h * 0.22, w * 0.14, h * 0.045, 0, 0, Math.PI * 2);
    ctx.ellipse(w * 0.78 + Math.cos(t * 0.18) * 12, h * 0.14, w * 0.12, h * 0.04, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // ground
    var gg = ctx.createLinearGradient(0, h * 0.55, 0, h);
    gg.addColorStop(0, '#A9E08A');
    gg.addColorStop(1, '#6FBF66');
    drawEllipse3D(ctx, P, 0, 86, 0, 175, gg);

    // water cycle dotted path hints
    ctx.save();
    ctx.setLineDash([2, 6]);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = 'rgba(255,255,255,.75)';
    ctx.beginPath();
    for (var e = 0; e <= 20; e++) {
      var pe = e / 20;
      var ex = -54 + pe * 112;
      var ey = 78 - pe * 130 - Math.sin(pe * Math.PI) * 26;
      var ept = P(ex, ey, 18 - pe * 10);
      if (e === 0) ctx.moveTo(ept.x, ept.y); else ctx.lineTo(ept.x, ept.y);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(77,171,247,.55)';
    ctx.beginPath();
    for (var d = 0; d <= 14; d++) {
      var pd = d / 14;
      var dx = 64 - pd * 26;
      var dy = -40 + pd * 112 + Math.sin(pd * Math.PI) * 16;
      var dpt = P(dx, dy, 10);
      if (d === 0) ctx.moveTo(dpt.x, dpt.y); else ctx.lineTo(dpt.x, dpt.y);
    }
    ctx.stroke();
    ctx.restore();

    var items = [];
    function add3(x, y, z, fn) { var p = P(x, y, z); items.push({ z: p.z, p: p, fn: fn }); }

    // sun
    add3(-88, -66, -30, function (p) {
      drawPlanet(ctx, p, { id: 'sun', rad: 20, c: ['#FFF8D8', '#FFD15C', '#F09A1E'] }, t);
    });
    anchors.sun = [-88, -90, -30];

    // cloud
    var cloudX = 66, cloudY = -64 + Math.sin(t * 0.7) * 4, cloudZ = 6;
    add3(cloudX, cloudY, cloudZ, function (p) { drawCloudLocal(ctx, p); });
    anchors.cloud = [cloudX, cloudY - 22, cloudZ];

    // rain drops
    for (var r = 0; r < 8; r++) {
      (function (idx) {
        var prog = (t * 0.38 + idx * 0.125) % 1;
        var rx = 64 + (idx - 3.5) * 7;
        var ry = -34 + prog * 112;
        var rz = 4 + (idx % 3) * 6;
        add3(rx, ry, rz, function (p) { drawRainDropLocal(ctx, p); });
      })(r);
    }
    anchors.rain = [62, 20, 8];

    // pond
    var pondP = P(-56, 86, 26);
    (function () {
      var grad = ctx.createLinearGradient(pondP.x - 40 * pondP.s, pondP.y - 10 * pondP.s, pondP.x + 40 * pondP.s, pondP.y + 12 * pondP.s);
      grad.addColorStop(0, '#8EDBFF');
      grad.addColorStop(1, '#2E8FE0');
      drawEllipse3D(ctx, P, -56, 86, 26, 34, grad, '#1D6FB8', 1.8);
      // ripples
      for (var rip = 0; rip < 3; rip++) {
        var rr1 = 8 + rip * 8 + Math.sin(t * 1.5 + rip) * 2;
        ctx.beginPath();
        for (var a = 0; a <= 30; a++) {
          var ang = a / 30 * Math.PI * 2;
          var pt = P(-56 + Math.cos(ang) * rr1, 86, 26 + Math.sin(ang) * rr1 * 0.8);
          if (a === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
        }
        ctx.closePath();
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.55 - rip * 0.13) + ')';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    })();
    anchors.pond = [-56, 62, 26];

    // evaporation wisps
    for (var v = 0; v < 7; v++) {
      (function (idx) {
        var prog = (t * 0.22 + idx / 7) % 1;
        var vx = -56 + prog * 112 + Math.sin(prog * Math.PI * 2 + idx) * 8;
        var vy = 76 - prog * 126 - Math.sin(prog * Math.PI) * 16;
        var vz = 24 - prog * 16;
        add3(vx, vy, vz, function (p) {
          var alpha = Math.sin(prog * Math.PI) * 0.75;
          if (alpha <= 0.02) return;
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(1.2, (2.4 + (idx % 3)) * p.s), 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,255,255,' + alpha.toFixed(3) + ')';
          ctx.fill();
          ctx.strokeStyle = 'rgba(150,210,255,' + (alpha * 0.8).toFixed(3) + ')';
          ctx.lineWidth = 1;
          ctx.stroke();
        });
      })(v);
    }

    // plant
    add3(0, 84, 8, function (p) { drawPlantLocal(ctx, p, t); });
    anchors.plant = [0, 12, 8];

    // grass tufts
    var tufts = [[-96, 86, 44], [58, 88, 40], [108, 86, -2], [-8, 88, 56], [36, 88, -24]];
    for (var g = 0; g < tufts.length; g++) {
      (function (tf) {
        add3(tf[0], tf[1], tf[2], function (p) {
          ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.s, p.s);
          ctx.strokeStyle = '#2F8F4A'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-4, -8, -7, -13); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(0, -10, 1, -15); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(4, -8, 8, -12); ctx.stroke();
          ctx.restore();
        });
      })(tufts[g]);
    }

    items.sort(function (a, b) { return b.z - a.z; });
    for (var k = 0; k < items.length; k++) items[k].fn(items[k].p);
  }

  function drawCloudLocal(ctx, p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(p.s, p.s);
    var blobs = [[0, 0, 18], [-20, 4, 13], [21, 4, 14], [-8, -10, 14], [11, -8, 15]];
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#B9DAEC';
    ctx.lineWidth = 1.7;
    for (var i = 0; i < blobs.length; i++) {
      ctx.beginPath();
      ctx.arc(blobs[i][0], blobs[i][1], blobs[i][2], 0, Math.PI * 2);
      ctx.fill();
    }
    for (var j = 0; j < blobs.length; j++) {
      ctx.beginPath();
      ctx.arc(blobs[j][0], blobs[j][1], blobs[j][2], 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(190,220,240,.45)';
    ctx.beginPath(); ctx.ellipse(0, 12, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawRainDropLocal(ctx, p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(p.s * 1.25, p.s * 1.25);
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.bezierCurveTo(4, 0, 3.6, 4.4, 0, 4.6);
    ctx.bezierCurveTo(-3.6, 4.4, -4, 0, 0, -6);
    ctx.closePath();
    ctx.fillStyle = '#4DABF7';
    ctx.fill();
    ctx.strokeStyle = '#2E7CC4';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.beginPath(); ctx.arc(-1, 1.4, 1, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fill();
    ctx.restore();
  }

  function drawPlantLocal(ctx, p, t) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(p.s, p.s);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // soil mound
    ctx.beginPath();
    ctx.ellipse(0, 4, 32, 9, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#B97B47'; ctx.fill();
    ctx.strokeStyle = '#8A5A2B'; ctx.lineWidth = 1.6; ctx.stroke();
    // roots
    ctx.strokeStyle = 'rgba(255,235,205,.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-8, 5, -16, 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(9, 4, 17, 5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 7); ctx.stroke();
    // stem
    var sway = Math.sin(t * 1.2) * 3;
    ctx.strokeStyle = '#2F7D4A';
    ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.bezierCurveTo(sway * 0.5, -20, -sway * 0.5, -38, sway, -58);
    ctx.stroke();
    ctx.strokeStyle = '#5BC474';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(0, -2);
    ctx.bezierCurveTo(sway * 0.5, -20, -sway * 0.5, -38, sway, -58);
    ctx.stroke();
    // leaves
    ctx.fillStyle = '#69DB7C';
    ctx.strokeStyle = '#2F7D4A';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(sway * 0.4, -26);
    ctx.bezierCurveTo(-14, -30, -27, -24, -31, -13);
    ctx.bezierCurveTo(-19, -10, -6, -15, sway * 0.4, -26);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(sway * 0.4, -36);
    ctx.bezierCurveTo(14, -40, 28, -34, 32, -23);
    ctx.bezierCurveTo(20, -20, 6, -25, sway * 0.4, -36);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // flower
    var fx = sway, fy = -62;
    ctx.fillStyle = '#FF9CC8';
    ctx.strokeStyle = '#C2457E';
    ctx.lineWidth = 1.4;
    for (var i = 0; i < 5; i++) {
      var a = -Math.PI / 2 + i * Math.PI * 2 / 5;
      ctx.beginPath();
      ctx.ellipse(fx + Math.cos(a) * 8, fy + Math.sin(a) * 8, 6.5, 4.2, a, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(fx, fy, 5.2, 0, Math.PI * 2);
    ctx.fillStyle = '#FFD43B'; ctx.fill();
    ctx.strokeStyle = '#C48800'; ctx.stroke();
    ctx.restore();
  }

  /* ============================================================
     Render loop & interaction
     ============================================================ */
  function readSize() {
    var stage = $('stage');
    var rect = stage.getBoundingClientRect();
    return {
      w: Math.max(1, Math.round(rect.width)),
      h: Math.max(1, Math.round(rect.height))
    };
  }

  function resizeCanvas() {
    if (!state.theme) return;
    var size = readSize();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    view.w = size.w;
    view.h = size.h;
    view.dpr = dpr;
    view.canvas.width = Math.round(view.w * dpr);
    view.canvas.height = Math.round(view.h * dpr);
  }

  function renderFrame(ts) {
    if (!view.running) return;
    var t = (ts || 0) / 1000;
    state.time = t;
    var ctx = view.ctx;
    ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    ctx.clearRect(0, 0, view.w, view.h);

    var P = makeProjection(view.w, view.h, state.yaw, state.pitch, state.zoom);
    sceneAnchors = {};
    if (state.theme) {
      if (state.theme.id === 'ocean') drawOcean(ctx, view.w, view.h, t, P, sceneAnchors);
      else if (state.theme.id === 'space') drawSpace(ctx, view.w, view.h, t, P, sceneAnchors);
      else if (state.theme.id === 'body') drawBody(ctx, view.w, view.h, t, P, sceneAnchors);
      else if (state.theme.id === 'science') drawScience(ctx, view.w, view.h, t, P, sceneAnchors);

      // update hotspot dot positions
      var dots = document.querySelectorAll('.hotspot-dot');
      for (var i = 0; i < dots.length; i++) {
        var hid = dots[i].getAttribute('data-hotspot');
        var a = sceneAnchors[hid];
        if (!a) { dots[i].style.display = 'none'; continue; }
        var pt = P(a[0], a[1], a[2]);
        var inside = pt.x > -8 && pt.x < view.w + 8 && pt.y > -8 && pt.y < view.h + 8;
        dots[i].style.display = inside ? 'grid' : 'none';
        dots[i].style.left = pt.x.toFixed(1) + 'px';
        dots[i].style.top = pt.y.toFixed(1) + 'px';
      }
    }

    var canvas = view.canvas;
    canvas.dataset.yaw = state.yaw.toFixed(3);
    canvas.dataset.pitch = state.pitch.toFixed(3);
    canvas.dataset.zoom = state.zoom.toFixed(2);
    canvas.dataset.theme = state.theme ? state.theme.id : '';
    canvas.dataset.frame = String(Number(canvas.dataset.frame || 0) + 1);
    view.raf = window.requestAnimationFrame(renderFrame);
  }

  function startLoop() {
    if (view.running) return;
    view.running = true;
    view.raf = window.requestAnimationFrame(renderFrame);
  }

  function stopLoop() {
    view.running = false;
    if (view.raf) window.cancelAnimationFrame(view.raf);
    view.raf = 0;
  }

  function setZoom(z) {
    state.zoom = Math.max(0.75, Math.min(1.75, Math.round(z * 100) / 100));
    if (view.canvas) view.canvas.dataset.zoom = state.zoom.toFixed(2);
  }

  function resetView() {
    if (!state.theme) return;
    state.yaw = state.theme.view.yaw;
    state.pitch = state.theme.view.pitch;
    setZoom(state.theme.view.zoom);
    announce('View reset.');
  }

  /* ---------- Theme open / close ---------- */
  function openTheme(theme) {
    state.theme = theme;
    state.activeHotspot = null;
    state.inspected = {};
    state.quiz = { idx: 0, stars: 0, answered: false, done: false, tries: {} };

    $('themeChip').textContent = theme.name;
    $('themeTitle').textContent = theme.title;
    $('themeSub').textContent = theme.subtitle + ' · ' + theme.hotspots.length + ' hotspots · 2-question check';

    buildHotspots(theme);
    $('inspectPanel').hidden = true;
    $('inspectIcon').textContent = '✨';
    $('inspectTitle').textContent = 'Tap a glowing dot';
    $('inspectFact').textContent = '';
    $('inspectBandChip').textContent = BAND_LABEL[state.band];
    $('healthNote').hidden = theme.id !== 'body';
    $('voiceNote').textContent = 'Uses your device\u2019s built-in voice — nothing is recorded or sent.';
    $('inspectHearBtn').setAttribute('aria-pressed', 'false');

    resetQuizUi();

    $('homeView').hidden = true;
    $('exploreView').hidden = false;
    window.scrollTo(0, 0);

    // canvas must be visible before measuring
    window.requestAnimationFrame(function () {
      resizeCanvas();
      resetView();
      startLoop();
    });
    announce('Opening ' + theme.title + '. Interactive 3D view.');
  }

  function closeTheme() {
    stopLoop();
    stopSpeech();
    $('exploreView').hidden = true;
    $('homeView').hidden = false;
    state.theme = null;
    state.activeHotspot = null;
    window.scrollTo(0, 0);
    announce('Back to all worlds.');
  }

  /* ---------- Hotspots ---------- */
  function buildHotspots(theme) {
    var wrap = $('hotspots');
    wrap.innerHTML = '';
    var list = $('hotspotList');
    list.innerHTML = '';
    for (var i = 0; i < theme.hotspots.length; i++) {
      (function (hs) {
        var dot = el('button', 'hotspot-dot');
        dot.type = 'button';
        dot.setAttribute('data-hotspot', hs.id);
        dot.setAttribute('aria-label', 'Inspect ' + hs.title);
        dot.setAttribute('aria-pressed', 'false');
        dot.appendChild(el('span', 'hotspot-pulse'));
        dot.addEventListener('click', function (ev) {
          ev.stopPropagation();
          inspectHotspot(hs.id);
        });
        wrap.appendChild(dot);

        var chip = el('button', 'hotspot-chip', hs.icon + ' ' + hs.label);
        chip.type = 'button';
        chip.setAttribute('data-hotspot-chip', hs.id);
        chip.setAttribute('aria-pressed', 'false');
        chip.addEventListener('click', function () { inspectHotspot(hs.id); });
        list.appendChild(chip);
      })(theme.hotspots[i]);
    }
  }

  function findHotspot(id) {
    if (!state.theme) return null;
    for (var i = 0; i < state.theme.hotspots.length; i++) {
      if (state.theme.hotspots[i].id === id) return state.theme.hotspots[i];
    }
    return null;
  }

  function inspectHotspot(id) {
    var hs = findHotspot(id);
    if (!hs) return;
    state.activeHotspot = id;
    state.inspected[id] = true;

    var dots = document.querySelectorAll('.hotspot-dot');
    for (var i = 0; i < dots.length; i++) {
      var on = dots[i].getAttribute('data-hotspot') === id;
      dots[i].classList.toggle('is-active', on);
      dots[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    var chips = document.querySelectorAll('.hotspot-chip');
    for (var j = 0; j < chips.length; j++) {
      chips[j].setAttribute('aria-pressed', chips[j].getAttribute('data-hotspot-chip') === id ? 'true' : 'false');
    }

    $('inspectPanel').hidden = false;
    $('inspectIcon').textContent = hs.icon;
    $('inspectTitle').textContent = hs.title;
    $('healthNote').hidden = state.theme.id !== 'body';
    $('inspectHearBtn').setAttribute('aria-pressed', 'false');
    $('voiceNote').textContent = 'Uses your device\u2019s built-in voice — nothing is recorded or sent.';
    renderInspectFact();
    if ($('inspectPanel').scrollIntoView) $('inspectPanel').scrollIntoView({ block: 'nearest' });
    announce('Inspecting ' + hs.title + '.');
  }

  function renderInspectFact() {
    var hs = findHotspot(state.activeHotspot);
    if (!hs) return;
    $('inspectBandChip').textContent = BAND_LABEL[state.band];
    $('inspectFact').textContent = hs.facts[state.band];
  }

  /* ---------- Quiz ---------- */
  function resetQuizUi() {
    $('quizCount').textContent = 'Question 1 of 2';
    $('quizStars').textContent = '0 / 2 ⭐';
    $('quizFeedback').textContent = '';
    $('quizFeedback').className = 'quiz-feedback';
    $('quizNextBtn').hidden = true;
    renderQuizQuestion();
  }

  function renderQuizQuestion() {
    if (!state.theme) return;
    var q = state.theme.quiz[state.quiz.idx];
    state.quiz.answered = false;
    state.quiz.tries = {};
    $('quizCount').textContent = 'Question ' + (state.quiz.idx + 1) + ' of 2';
    $('quizStars').textContent = state.quiz.stars + ' / 2 ⭐';
    var prog = $('quizProgress');
    prog.innerHTML = '';
    for (var p = 0; p < 2; p++) {
      var seg = el('span', p <= state.quiz.idx ? 'is-on' : '');
      prog.appendChild(seg);
    }
    $('quizQ').textContent = q.q;
    $('quizFeedback').textContent = '';
    $('quizFeedback').className = 'quiz-feedback';
    $('quizNextBtn').hidden = true;

    var wrap = $('quizOptions');
    wrap.innerHTML = '';
    var order = shuffle(q.options.map(function (_, i) { return i; }));
    for (var k = 0; k < order.length; k++) {
      (function (origIdx, letterIdx) {
        var btn = el('button', 'choice-btn');
        btn.type = 'button';
        btn.setAttribute('data-idx', String(origIdx));
        btn.appendChild(el('span', 'choice-letter', String.fromCharCode(65 + letterIdx)));
        btn.appendChild(el('span', 'choice-text', q.options[origIdx]));
        btn.addEventListener('click', function () { answerQuiz(origIdx, btn); });
        wrap.appendChild(btn);
      })(order[k], k);
    }
  }

  function answerQuiz(idx, btn) {
    if (!state.theme) return;
    var q = state.theme.quiz[state.quiz.idx];
    if (state.quiz.answered || state.quiz.done) return;
    if (btn.disabled) return;

    if (idx === q.answerIndex) {
      state.quiz.answered = true;
      state.quiz.stars++;
      btn.classList.add('is-correct');
      var opts = document.querySelectorAll('#quizOptions .choice-btn');
      for (var i = 0; i < opts.length; i++) opts[i].disabled = true;
      $('quizStars').textContent = state.quiz.stars + ' / 2 ⭐';
      $('quizFeedback').textContent = 'Yes! You got it. ⭐';
      $('quizFeedback').className = 'quiz-feedback';
      $('quizNextBtn').hidden = false;
      $('quizNextBtn').textContent = state.quiz.idx === 1 ? 'Finish check →' : 'Next question →';
      announce('Correct! You earned a star.');
    } else {
      btn.classList.add('is-wrong');
      btn.disabled = true;
      $('quizFeedback').textContent = 'Almost — try again! Look at the world and tap the best answer.';
      $('quizFeedback').className = 'quiz-feedback is-retry';
      announce('Almost. Try again.');
    }
  }

  function nextQuiz() {
    if (!state.theme) return;
    if (state.quiz.idx < 1) {
      state.quiz.idx++;
      renderQuizQuestion();
      var panel = $('checkTitle');
      if (panel && panel.scrollIntoView) panel.scrollIntoView({ block: 'nearest' });
    } else {
      finishQuiz();
    }
  }

  function finishQuiz() {
    state.quiz.done = true;
    $('quizNextBtn').hidden = true;
    $('quizFeedback').textContent = 'You finished the explorer check with ' + state.quiz.stars + ' of 2 stars!';
    $('quizFeedback').className = 'quiz-feedback';
    $('celebrateStars').textContent = state.quiz.stars >= 2 ? '⭐⭐' : (state.quiz.stars === 1 ? '⭐' : '—');
    $('celebrateLine').textContent = 'You answered ' + state.quiz.stars + ' of 2 explorer questions about ' + state.theme.title + '.';
    var dlg = $('celebrateDialog');
    try {
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', 'open');
    } catch (e) { dlg.setAttribute('open', 'open'); }
  }

  function closeDialog() {
    var dlg = $('celebrateDialog');
    try { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); } catch (e) { dlg.removeAttribute('open'); }
  }

  /* ---------- Speech ---------- */
  var voiceFallback = 'Your device voice is not available — read it together aloud!';

  function stopSpeech() {
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* noop */ }
  }

  function speakFact() {
    var hs = findHotspot(state.activeHotspot);
    if (!hs) return;
    var text = hs.facts[state.band];
    var btn = $('inspectHearBtn');
    var note = $('voiceNote');
    var synth = window.speechSynthesis;
    if (!synth || typeof window.SpeechSynthesisUtterance !== 'function') {
      note.textContent = voiceFallback;
      return;
    }
    try {
      synth.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = 0.95;
      u.pitch = 1.05;
      btn.setAttribute('aria-pressed', 'true');
      u.onend = function () { btn.setAttribute('aria-pressed', 'false'); };
      u.onerror = function () { btn.setAttribute('aria-pressed', 'false'); note.textContent = voiceFallback; };
      synth.speak(u);
    } catch (e) {
      btn.setAttribute('aria-pressed', 'false');
      note.textContent = voiceFallback;
    }
  }

  /* ---------- Events ---------- */
  function bindEvents() {
    $('arCheckBtn').addEventListener('click', checkArSupport);
    $('zoomInBtn').addEventListener('click', function () { setZoom(state.zoom + 0.15); });
    $('zoomOutBtn').addEventListener('click', function () { setZoom(state.zoom - 0.15); });
    $('resetViewBtn').addEventListener('click', resetView);
    $('backHomeBtn').addEventListener('click', closeTheme);
    $('inspectHearBtn').addEventListener('click', speakFact);
    $('quizNextBtn').addEventListener('click', nextQuiz);
    $('anotherBtn').addEventListener('click', function () { closeDialog(); closeTheme(); });
    $('celebrateCloseBtn').addEventListener('click', closeDialog);
    $('celebrateClose').addEventListener('click', closeDialog);

    // drag to rotate on the canvas
    var canvas = view.canvas;
    var stage = $('stage');

    canvas.addEventListener('pointerdown', function (ev) {
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      drag.active = true;
      drag.lastX = ev.clientX;
      drag.lastY = ev.clientY;
      stage.classList.add('is-dragging');
      try { canvas.setPointerCapture(ev.pointerId); } catch (e) { /* noop */ }
    });
    canvas.addEventListener('pointermove', function (ev) {
      if (!drag.active) return;
      var dx = ev.clientX - drag.lastX;
      var dy = ev.clientY - drag.lastY;
      drag.lastX = ev.clientX;
      drag.lastY = ev.clientY;
      state.yaw += dx * 0.011;
      state.pitch = Math.max(-0.35, Math.min(0.95, state.pitch - dy * 0.007));
    });
    function endDrag(ev) {
      if (!drag.active) return;
      drag.active = false;
      stage.classList.remove('is-dragging');
      try { canvas.releasePointerCapture(ev.pointerId); } catch (e) { /* noop */ }
    }
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('lostpointercapture', function () {
      drag.active = false;
      stage.classList.remove('is-dragging');
    });
    canvas.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      setZoom(state.zoom + (ev.deltaY < 0 ? 0.1 : -0.1));
    }, { passive: false });

    window.addEventListener('resize', function () {
      if (state.theme && $('exploreView') && !$('exploreView').hidden) {
        resizeCanvas();
      }
    });
        if (typeof ResizeObserver !== 'undefined') {
      try {
        var ro = new ResizeObserver(function () {
          if (state.theme && $('exploreView') && !$('exploreView').hidden) resizeCanvas();
        });
        ro.observe($('stage'));
      } catch (e) { /* noop */ }
    }

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') {
        var dlg = $('celebrateDialog');
        if (dlg.open) closeDialog();
      }
    });
  }

  function init() {
    view.canvas = $('scene');
    view.ctx = view.canvas.getContext('2d');
    renderAgeGrids();
    renderThemes();
    bindEvents();
    setBand('kids');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
