/* ============================================================
   09 · Animal Habitat Globe — Around the World
   Real mechanic: the tray shows 3 animals that share one home. Tap an animal,
   then tap the habitat card where it lives. Correct animals settle onto the card;
   a wrong card only shakes (no penalty). After 3 matches, read the habitat
   feature tabs (Climate · Home & food · Fun fact). No timer.
   ============================================================ */
(function () {
  'use strict';

  var HABITATS = {
    amazon: {
      name: 'Amazon Rainforest', continent: 'South America', place: 'Amazon basin, South America',
      clue: 'Hot and rainy all year, near the equator. Tall trees make a green roof with many layers.',
      climate: 'Tropical — hot, wet and humid every day. It rains almost every afternoon.',
      home: 'Most animals live high in the canopy (tree tops) where fruit, leaves and insects are easy to find.',
      fact: 'The Amazon is the world’s largest tropical rainforest and holds billions of trees — one in ten known species lives there.',
      animals: ['jaguar', 'toucan', 'sloth'], scene: 'rainforest'
    },
    savanna: {
      name: 'African Savanna', continent: 'Africa', place: 'Grasslands of East Africa',
      clue: 'Warm all year with dry and rainy seasons. Wide grasslands with a few flat-topped trees.',
      climate: 'Tropical grassland — hot and dry for much of the year, then a rainy season when grass grows fast.',
      home: 'Big grass-eating herds live on the open plain; lions rest in shade and hunt near water holes.',
      fact: 'Savanna grass grows deep roots to survive long dry seasons, and huge herds follow the rains.',
      animals: ['lion', 'elephant', 'giraffe'], scene: 'savanna'
    },
    arctic: {
      name: 'Arctic (Polar Region)', continent: 'Around the North Pole', place: 'Arctic Ocean and icy coasts',
      clue: 'Freezing cold, sea ice and snow. The sun stays low and winter nights are long.',
      climate: 'Polar — very cold, windy and icy. Ocean water stays near freezing all year.',
      home: 'Animals have thick fur or blubber (fat) and hunt on sea ice or swim in cold water.',
      fact: 'Arctic animals are often white or pale so they blend in with snow and ice — great camouflage.',
      animals: ['polarbear', 'walrus', 'arcticfox'], scene: 'arctic'
    },
    sahara: {
      name: 'Sahara Desert', continent: 'Africa', place: 'North Africa',
      clue: 'Very hot days, cool nights and almost no rain. Sand dunes and rocky hills.',
      climate: 'Hot desert — daytime sun is fierce and rain is very rare.',
      home: 'Animals rest in burrows by day, come out at night, and get water from plants or from seeds and insects.',
      fact: 'The Sahara is the largest hot desert in the world — about the size of the United States.',
      animals: ['camel', 'fennec', 'jerboa'], scene: 'desert'
    },
    reef: {
      name: 'Great Barrier Reef', continent: 'Oceania (Australia)', place: 'Coral Sea, off Australia',
      clue: 'Warm, shallow sea water with colourful coral. It is the biggest coral reef on Earth.',
      climate: 'Tropical ocean — warm water all year, with bright sunlight reaching the shallow sea floor.',
      home: 'Coral builds a safe home with many hiding places for fish, sea turtles and dolphins nearby.',
      fact: 'The Great Barrier Reef is made of billions of tiny coral animals called polyps and is visible from space.',
      animals: ['clownfish', 'turtle', 'dolphin'], scene: 'ocean'
    },
    bamboo: {
      name: 'Asian Bamboo Mountains', continent: 'Asia', place: 'Mountains of south-west China and the Himalaya',
      clue: 'Cool misty mountains covered with bamboo forests. Sometimes snow high up.',
      climate: 'Mountain forest — cool and misty, with mild summers and cold snowy winters.',
      home: 'Bamboo forests are full of tasty bamboo shoots, and rocky slopes give shelter from wind and snow.',
      fact: 'Giant pandas eat bamboo for many hours every day because bamboo has very little energy.',
      animals: ['panda', 'redpanda', 'snowleopard'], scene: 'bamboo'
    }
  };

  var ANIMALS = {
    jaguar: { name: 'Jaguar', habitat: 'amazon', bg: '#FFF1D6', svg: '<circle cx="32" cy="36" r="20" fill="#FFD54F"/><circle cx="16" cy="20" r="8" fill="#FFD54F"/><circle cx="48" cy="20" r="8" fill="#FFD54F"/><circle cx="16" cy="20" r="4" fill="#FFB477"/><circle cx="48" cy="20" r="4" fill="#FFB477"/><g fill="#C98B5A"><circle cx="22" cy="28" r="2.5"/><circle cx="40" cy="26" r="2.5"/><circle cx="30" cy="46" r="2.5"/><circle cx="44" cy="42" r="2.5"/><circle cx="20" cy="40" r="2.5"/></g><circle cx="24" cy="34" r="3" fill="#34445C"/><circle cx="40" cy="34" r="3" fill="#34445C"/><path d="M28 42c3 3 5 3 8 0" stroke="#34445C" stroke-width="2" fill="none" stroke-linecap="round"/>' },
    toucan: { name: 'Toucan', habitat: 'amazon', bg: '#E4F7EA', svg: '<ellipse cx="30" cy="36" rx="18" ry="20" fill="#34445C"/><circle cx="28" cy="30" r="10" fill="#FFFFFF"/><circle cx="30" cy="28" r="3" fill="#34445C"/><path d="M36 30c12-6 22-2 24 4-8 6-18 6-24 0z" fill="#FFB477"/><path d="M58 34l4 2-4 2z" fill="#FFD54F"/><rect x="24" y="52" width="4" height="8" rx="2" fill="#FFB477"/><rect x="34" y="52" width="4" height="8" rx="2" fill="#FFB477"/>' },
    sloth: { name: 'Sloth', habitat: 'amazon', bg: '#F1F6FB', svg: '<circle cx="32" cy="34" r="21" fill="#C98B5A"/><ellipse cx="23" cy="32" rx="7" ry="8" fill="#FFE9C7"/><ellipse cx="41" cy="32" rx="7" ry="8" fill="#FFE9C7"/><circle cx="24" cy="33" r="3" fill="#34445C"/><circle cx="40" cy="33" r="3" fill="#34445C"/><ellipse cx="32" cy="42" rx="5" ry="4" fill="#8B6B4A"/><path d="M27 47c3 3 7 3 10 0" stroke="#34445C" stroke-width="2" fill="none" stroke-linecap="round"/>' },
    lion: { name: 'Lion', habitat: 'savanna', bg: '#FFF1D6', svg: '<circle cx="32" cy="34" r="24" fill="#C98B5A"/><circle cx="32" cy="36" r="16" fill="#FFD54F"/><circle cx="24" cy="28" r="6" fill="#C98B5A"/><circle cx="40" cy="28" r="6" fill="#C98B5A"/><circle cx="25" cy="34" r="3" fill="#34445C"/><circle cx="39" cy="34" r="3" fill="#34445C"/><path d="M29 42h6l-3 4z" fill="#8B6B4A"/><path d="M26 47c3 3 9 3 12 0" stroke="#34445C" stroke-width="2" fill="none" stroke-linecap="round"/>' },
    elephant: { name: 'Elephant', habitat: 'savanna', bg: '#EEF3F8', svg: '<ellipse cx="14" cy="34" rx="11" ry="15" fill="#B8C4D2"/><ellipse cx="50" cy="34" rx="11" ry="15" fill="#B8C4D2"/><circle cx="32" cy="34" r="18" fill="#9FB3C8"/><path d="M32 46c0 10-2 14-6 16" stroke="#9FB3C8" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="24" cy="30" r="3" fill="#34445C"/><circle cx="40" cy="30" r="3" fill="#34445C"/>' },
    giraffe: { name: 'Giraffe', habitat: 'savanna', bg: '#FFF1D6', svg: '<rect x="26" y="26" width="14" height="32" rx="7" fill="#FFD54F"/><circle cx="33" cy="22" r="13" fill="#FFD54F"/><rect x="24" y="6" width="4" height="10" rx="2" fill="#C98B5A"/><rect x="38" y="6" width="4" height="10" rx="2" fill="#C98B5A"/><circle cx="24" cy="5" r="3" fill="#C98B5A"/><circle cx="42" cy="5" r="3" fill="#C98B5A"/><g fill="#C98B5A"><circle cx="27" cy="34" r="3"/><circle cx="38" cy="42" r="3"/><circle cx="30" cy="50" r="3"/></g><circle cx="28" cy="20" r="2.5" fill="#34445C"/><circle cx="39" cy="20" r="2.5" fill="#34445C"/><ellipse cx="33" cy="28" rx="4" ry="3" fill="#FFB477"/>' },
    polarbear: { name: 'Polar Bear', habitat: 'arctic', bg: '#E8F6FF', svg: '<circle cx="16" cy="18" r="8" fill="#FFFFFF"/><circle cx="48" cy="18" r="8" fill="#FFFFFF"/><circle cx="32" cy="36" r="21" fill="#FFFFFF"/><circle cx="16" cy="18" r="4" fill="#DCE9F5"/><circle cx="48" cy="18" r="4" fill="#DCE9F5"/><circle cx="24" cy="32" r="3" fill="#34445C"/><circle cx="40" cy="32" r="3" fill="#34445C"/><ellipse cx="32" cy="42" rx="5" ry="4" fill="#34445C"/><path d="M28 48c3 2 5 2 8 0" stroke="#34445C" stroke-width="2" fill="none" stroke-linecap="round"/>' },
    walrus: { name: 'Walrus', habitat: 'arctic', bg: '#E8F6FF', svg: '<circle cx="32" cy="32" r="21" fill="#B8A6A0"/><circle cx="23" cy="27" r="3" fill="#34445C"/><circle cx="41" cy="27" r="3" fill="#34445C"/><ellipse cx="32" cy="38" rx="12" ry="8" fill="#D9C7BC"/><rect x="25" y="42" width="4" height="14" rx="2" fill="#FFFFFF"/><rect x="35" y="42" width="4" height="14" rx="2" fill="#FFFFFF"/><g stroke="#8B7B74" stroke-width="1.6"><line x1="20" y1="38" x2="26" y2="39"/><line x1="20" y1="42" x2="26" y2="42"/><line x1="44" y1="38" x2="38" y2="39"/><line x1="44" y1="42" x2="38" y2="42"/></g>' },
    arcticfox: { name: 'Arctic Fox', habitat: 'arctic', bg: '#E8F6FF', svg: '<path d="M12 10l10 14h-8zM52 10L42 24h8z" fill="#FFFFFF"/><circle cx="16" cy="24" r="8" fill="#FFFFFF"/><circle cx="48" cy="24" r="8" fill="#FFFFFF"/><circle cx="32" cy="38" r="19" fill="#FFFFFF"/><circle cx="24" cy="34" r="3" fill="#34445C"/><circle cx="40" cy="34" r="3" fill="#34445C"/><ellipse cx="32" cy="44" rx="4" ry="3" fill="#34445C"/><path d="M27 49c3 2 7 2 10 0" stroke="#34445C" stroke-width="2" fill="none" stroke-linecap="round"/>' },
    camel: { name: 'Camel', habitat: 'sahara', bg: '#FFF1D6', svg: '<path d="M8 44c6-18 14-26 22-26 6 0 8 6 12 8 4 2 8 0 10 4 2 6 0 20-4 30H10z" fill="#E0B97A"/><circle cx="46" cy="24" r="10" fill="#E0B97A"/><circle cx="48" cy="22" r="3" fill="#34445C"/><ellipse cx="54" cy="28" rx="4" ry="3" fill="#C98B5A"/><rect x="16" y="46" width="6" height="14" rx="3" fill="#C98B5A"/><rect x="34" y="46" width="6" height="14" rx="3" fill="#C98B5A"/>' },
    fennec: { name: 'Fennec Fox', habitat: 'sahara', bg: '#FFF1D6', svg: '<path d="M6 8c8 4 14 14 14 26zM58 8c-8 4-14 14-14 26z" fill="#FFD3A1"/><circle cx="32" cy="40" r="17" fill="#FFD3A1"/><circle cx="24" cy="38" r="3" fill="#34445C"/><circle cx="40" cy="38" r="3" fill="#34445C"/><ellipse cx="32" cy="46" rx="4" ry="3" fill="#34445C"/><path d="M27 51c3 2 7 2 10 0" stroke="#34445C" stroke-width="2" fill="none" stroke-linecap="round"/>' },
    jerboa: { name: 'Jerboa', habitat: 'sahara', bg: '#FFF1D6', svg: '<circle cx="30" cy="40" r="16" fill="#E8C79A"/><circle cx="20" cy="40" r="7" fill="#E8C79A"/><path d="M24 22c0-10 4-12 8-10-2 4-4 8-4 12zM40 22c2-10 8-12 12-8-4 2-8 6-8 10z" fill="#E8C79A"/><circle cx="25" cy="38" r="3" fill="#34445C"/><circle cx="37" cy="34" r="3" fill="#34445C"/><ellipse cx="22" cy="46" rx="3" ry="2" fill="#FF91B5"/><path d="M44 54c10 2 14 6 14 8" stroke="#C98B5A" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="58" cy="62" r="4" fill="#C98B5A"/>' },
    clownfish: { name: 'Clownfish', habitat: 'reef', bg: '#E8F6FF', svg: '<ellipse cx="30" cy="34" rx="22" ry="13" fill="#FFB477"/><path d="M50 34l12-10v20z" fill="#FFB477"/><path d="M16 26v16M30 22v24M42 26v16" stroke="#FFFFFF" stroke-width="5"/><circle cx="20" cy="32" r="3.5" fill="#34445C"/><circle cx="19" cy="31" r="1.3" fill="#FFFFFF"/><path d="M14 40c2 4 8 6 14 6" stroke="#C96A1B" stroke-width="2.4" fill="none" stroke-linecap="round"/>' },
    turtle: { name: 'Sea Turtle', habitat: 'reef', bg: '#E4F7EA', svg: '<ellipse cx="32" cy="36" rx="20" ry="16" fill="#5BC98D"/><ellipse cx="32" cy="36" rx="12" ry="9" fill="#3C9F72"/><circle cx="52" cy="28" r="8" fill="#8FD9A8"/><circle cx="54" cy="26" r="2" fill="#34445C"/><ellipse cx="10" cy="28" rx="7" ry="4" fill="#5BC98D"/><ellipse cx="10" cy="46" rx="7" ry="4" fill="#5BC98D"/><ellipse cx="24" cy="54" rx="5" ry="4" fill="#5BC98D"/><ellipse cx="42" cy="16" rx="4" ry="6" fill="#5BC98D"/>' },
    dolphin: { name: 'Dolphin', habitat: 'reef', bg: '#E8F6FF', svg: '<path d="M6 36c10-12 26-16 40-10 6 2 10 6 12 8-4 2-8 6-14 8-14 6-30 2-38-6z" fill="#64B5F6"/><path d="M30 22c4-8 10-10 14-8-2 4-4 8-6 10z" fill="#4AA3E8"/><path d="M22 42c4 8 12 10 20 8-6-2-10-6-12-10z" fill="#4AA3E8"/><circle cx="16" cy="34" r="3" fill="#34445C"/><path d="M10 38c4 3 8 3 12 1" stroke="#2E86C8" stroke-width="2" fill="none" stroke-linecap="round"/>' },
    panda: { name: 'Giant Panda', habitat: 'bamboo', bg: '#E4F7EA', svg: '<circle cx="16" cy="16" r="8" fill="#34445C"/><circle cx="48" cy="16" r="8" fill="#34445C"/><circle cx="32" cy="36" r="21" fill="#FFFFFF"/><ellipse cx="22" cy="32" rx="7" ry="9" fill="#34445C"/><ellipse cx="42" cy="32" rx="7" ry="9" fill="#34445C"/><circle cx="23" cy="32" r="2.4" fill="#FFFFFF"/><circle cx="41" cy="32" r="2.4" fill="#FFFFFF"/><ellipse cx="32" cy="44" rx="4" ry="3" fill="#34445C"/><path d="M27 49c3 2 7 2 10 0" stroke="#34445C" stroke-width="2" fill="none" stroke-linecap="round"/>' },
    redpanda: { name: 'Red Panda', habitat: 'bamboo', bg: '#FFF1D6', svg: '<path d="M12 12l8 14h-8zM52 12l-8 14h8z" fill="#C96A1B"/><circle cx="32" cy="36" r="20" fill="#C96A1B"/><ellipse cx="22" cy="40" rx="9" ry="8" fill="#FFFFFF"/><ellipse cx="42" cy="40" rx="9" ry="8" fill="#FFFFFF"/><circle cx="24" cy="32" r="3" fill="#34445C"/><circle cx="40" cy="32" r="3" fill="#34445C"/><ellipse cx="32" cy="44" rx="4" ry="3" fill="#34445C"/><path d="M26 50c4 2 8 2 12 0" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round"/>' },
    snowleopard: { name: 'Snow Leopard', habitat: 'bamboo', bg: '#EEF3F8', svg: '<circle cx="16" cy="18" r="8" fill="#DCE9F5"/><circle cx="48" cy="18" r="8" fill="#DCE9F5"/><circle cx="32" cy="36" r="20" fill="#DCE9F5"/><g fill="#9FB3C8"><circle cx="22" cy="28" r="2.4"/><circle cx="42" cy="28" r="2.4"/><circle cx="30" cy="46" r="2.4"/><circle cx="44" cy="42" r="2.4"/><circle cx="20" cy="42" r="2.4"/></g><circle cx="25" cy="35" r="2.6" fill="#34445C"/><circle cx="39" cy="35" r="2.6" fill="#34445C"/><path d="M28 43c3 3 5 3 8 0" stroke="#34445C" stroke-width="2" fill="none" stroke-linecap="round"/>' }
  };

  var SPEC = {
    baby: { seq: ['amazon', 'arctic', 'savanna', 'reef', 'sahara'], tray: 3, contText: true },
    kids: { seq: ['savanna', 'amazon', 'arctic', 'sahara', 'bamboo'], tray: 4, contText: true },
    junior: { seq: ['reef', 'bamboo', 'sahara', 'amazon', 'arctic'], tray: 5, contText: false },
    explorer: { seq: ['bamboo', 'reef', 'sahara', 'savanna', 'amazon'], tray: 6, contText: false }
  };
  var HAB_ORDER = ['amazon', 'savanna', 'arctic', 'sahara', 'reef', 'bamboo'];

  function rng(seed) {
    var s = (seed >>> 0) || 1;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function shuffle(arr, rnd) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function trayAnimals(habId, size, rnd) {
    var correct = HABITATS[habId].animals.slice();
    var others = [];
    HAB_ORDER.forEach(function (h) { if (h !== habId) others = others.concat(HABITATS[h].animals); });
    others = shuffle(others, rnd);
    return shuffle(correct.concat(others.slice(0, size - 3)), rnd);
  }

  function makeRound(band, i) {
    var spec = SPEC[band];
    var hab = spec.seq[i];
    var rnd = rng(3100 + band.length * 71 + (band.charCodeAt(0) || 0) * 11 + i * 173 + 5);
    return {
      qaId: 'ahg-' + band + '-0' + (i + 1),
      habitat: hab, tray: trayAnimals(hab, spec.tray, rnd),
      prompt: 'These animals share one home. Tap an animal, then tap the habitat card where it lives!',
      hint: 'Clue: ' + HABITATS[hab].clue + ' That place is the ' + HABITATS[hab].name + '.'
    };
  }

  var ROUNDS = {};
  Object.keys(SPEC).forEach(function (band) {
    ROUNDS[band] = [];
    for (var i = 0; i < 5; i++) ROUNDS[band].push(makeRound(band, i));
  });

  function sceneSvg(kind) {
    var s = '<svg viewBox="0 0 200 92" class="ahg-scene-svg" aria-hidden="true">';
    if (kind === 'rainforest') s += '<rect width="200" height="92" fill="#E4F7EA"/><g fill="#34A96B"><circle cx="30" cy="34" r="24"/><circle cx="86" cy="28" r="20"/><circle cx="120" cy="34" r="18"/><circle cx="178" cy="30" r="22"/></g><g fill="#5BC98D"><circle cx="56" cy="52" r="18"/><circle cx="150" cy="54" r="18"/></g><rect y="76" width="200" height="16" fill="#8FD9A8"/><g stroke="#64B5F6" stroke-width="2.5" stroke-linecap="round"><line x1="100" y1="8" x2="96" y2="20"/><line x1="140" y1="10" x2="136" y2="22"/></g>';
    else if (kind === 'savanna') s += '<rect width="200" height="92" fill="#FFF3D6"/><circle cx="166" cy="22" r="14" fill="#FFD54F"/><rect y="62" width="200" height="30" fill="#E8C777"/><path d="M22 62V38c14-8 30-8 44 0v24z" fill="#C98B5A"/><rect x="42" y="56" width="6" height="14" fill="#8B6B4A"/><path d="M120 62V44c10-6 24-6 34 0v18z" fill="#B5C98D"/>';
    else if (kind === 'arctic') s += '<rect width="200" height="92" fill="#E8F6FF"/><path d="M0 70c40-16 80-4 110-14s60-14 90 2v34H0z" fill="#FFFFFF"/><path d="M0 70c40-16 80-4 110-14s60-14 90 2" stroke="#B9E4FF" stroke-width="3" fill="none"/><path d="M44 56l16-28 16 28z" fill="#DCE9F5"/><path d="M60 28l8 12h-16z" fill="#FFFFFF"/>';
    else if (kind === 'desert') s += '<rect width="200" height="92" fill="#FFF3D6"/><circle cx="164" cy="22" r="14" fill="#FFD54F"/><path d="M0 92c28-30 60-30 88 0z" fill="#F2C777"/><path d="M84 92c34-36 70-34 116 0z" fill="#E8B86A"/><rect x="24" y="52" width="8" height="26" rx="4" fill="#5BC98D"/><rect x="14" y="56" width="6" height="14" rx="3" fill="#5BC98D"/><rect x="36" y="56" width="6" height="14" rx="3" fill="#5BC98D"/>';
    else if (kind === 'ocean') s += '<rect width="200" height="92" fill="#DDF1FF"/><path d="M0 40c30-6 50 6 80 0s50-8 120-2v54H0z" fill="#7FC8F8"/><g fill="#FF91B5"><circle cx="40" cy="70" r="8"/><circle cx="152" cy="64" r="10"/></g><g fill="#FFD54F"><circle cx="96" cy="72" r="7"/><circle cx="120" cy="62" r="5"/></g><g fill="#5BC98D"><circle cx="70" cy="30" r="3"/><circle cx="130" cy="24" r="2.5"/></g>';
    else s += '<rect width="200" height="92" fill="#EAF7FF"/><path d="M0 92l60-52 44 34 32-24 64 42z" fill="#9FB3C8"/><path d="M44 54l16-14 14 14z" fill="#FFFFFF"/><g stroke="#5BC98D" stroke-width="5" stroke-linecap="round"><line x1="24" y1="92" x2="26" y2="54"/><line x1="40" y1="92" x2="42" y2="58"/><line x1="160" y1="92" x2="158" y2="52"/><line x1="176" y1="92" x2="174" y2="58"/></g>';
    return s + '</svg>';
  }
  function globeSvg() {
    return '<svg viewBox="0 0 64 64" class="ahg-globe-svg" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="#BEE6FF"/><path d="M8 32h48M32 6c14 12 14 40 0 52M32 6c-14 12-14 40 0 52" stroke="#FFFFFF" stroke-width="2.5" fill="none"/><path d="M16 22c6-6 14-4 18 0 4 4 0 8-6 8s-10 2-12-8zM36 40c6-4 14-4 18 2 4 4-6 10-14 6s-4-8-4-8z" fill="#5BC98D"/></svg>';
  }

  window.W5BGame.boot({
    id: 'animal-habitat-globe', no: '09', world: 'world', title: 'Animal Habitat Globe',
    mascot: 'char-raramong.jpg', mascotName: 'Raramong',
    kicker: 'AROUND THE WORLD · HABITATS · ANIMALS',
    sub: 'Three animals share one home. Tap each animal and place it on the right habitat card around the globe, then read the habitat card.',
    mascotLine: '“Every animal is built for its home! Thick fur for the Arctic, big ears for the desert, and webbed feet for the reef — where do these three live?”',
    bandNotes: {
      baby: '3 animals · no extras · 5 habitats',
      kids: '3 animals + 1 extra card',
      junior: '3 animals + 2 extra cards · 6 habitats',
      explorer: '3 animals + 3 extra cards · all 6 habitats'
    },
    howTo: [
      'Look at the three animals in the tray. Which habitat do they all share?',
      'Tap an animal, then tap the habitat card where it lives. A wrong card only shakes.',
      'When all three animals are placed, read the habitat feature tabs: Climate, Home & food, Fun fact.',
      'Press ▶ Next habitat when you are ready. Nothing is lost if you try another card!'
    ],
    factNote: 'Habitat fact: a habitat gives animals food, water, shelter and space — and animals have body features that fit that home.',
    badge: 'Habitat Explorer',
    completeFact: function () { return 'From desert to coral reef, every habitat has its own climate and its own specially adapted animals!'; },
    rounds: function (band) { return ROUNDS[band]; },
    render: function (ctx) {
      var round = ctx.round;
      var target = HABITATS[round.habitat];
      var placed = [];
      var selected = null;
      var solved = false;
      var activeTab = 'climate';

      ctx.stage.innerHTML =
        '<div class="ahg-wrap">' +
          '<div class="ahg-head">' + globeSvg() + '<span class="ahg-head-text">Where do these animals live?</span><span class="ahg-progress" id="ahgProgress">0 / 3 placed</span></div>' +
          '<div class="ahg-tray" id="ahgTray" role="group" aria-label="Animal cards"></div>' +
          '<div class="ahg-habitats" id="ahgHabitats" role="group" aria-label="Habitat cards"></div>' +
          '<div class="ahg-card" id="habitatCard" hidden></div>' +
          '<p class="ahg-status" id="ahgStatus" role="status"></p>' +
        '</div>';

      var trayEl = document.getElementById('ahgTray');
      var habEl = document.getElementById('ahgHabitats');
      var cardEl = document.getElementById('habitatCard');
      var statusEl = document.getElementById('ahgStatus');
      var progressEl = document.getElementById('ahgProgress');

      function animalSvg(id) {
        var a = ANIMALS[id];
        return '<svg viewBox="0 0 64 72" class="ahg-animal-svg" aria-hidden="true"><rect x="0" y="8" width="64" height="60" rx="16" fill="' + a.bg + '"/>' + a.svg + '</svg>';
      }

      function renderTray() {
        var html = '';
        round.tray.forEach(function (id) {
          var a = ANIMALS[id];
          var done = placed.indexOf(id) !== -1;
          html += '<button class="ahg-animal' + (selected === id ? ' is-sel' : '') + (done ? ' is-placed' : '') + '" type="button" data-animal="' + id + '" aria-pressed="' + (selected === id ? 'true' : 'false') + '"' + (done ? ' aria-disabled="true"' : '') + '>' +
            '<span class="ahg-animal-art" aria-hidden="true">' + animalSvg(id) + '</span>' +
            '<span class="ahg-animal-name">' + ctx.esc(a.name) + '</span>' +
            (done ? '<span class="ahg-animal-done" aria-hidden="true">✓</span>' : '') + '</button>';
        });
        trayEl.innerHTML = html;
        Array.prototype.forEach.call(trayEl.querySelectorAll('.ahg-animal'), function (b) {
          b.addEventListener('click', function () {
            if (solved) return;
            var id = b.getAttribute('data-animal');
            if (placed.indexOf(id) !== -1) return;
            selected = id;
            ctx.sfx('tap');
            statusEl.textContent = ANIMALS[id].name + ' selected — now tap the habitat card where it lives.';
            renderTray();
          });
        });
      }

      function renderHabitats() {
        var html = '';
        HAB_ORDER.forEach(function (hid) {
          var h = HABITATS[hid];
          var mine = placed.filter(function (a) { return ANIMALS[a].habitat === hid; });
          html += '<button class="ahg-hab' + (mine.length ? ' has-animals' : '') + '" type="button" data-habitat="' + hid + '">' +
            '<span class="ahg-hab-scene" aria-hidden="true">' + sceneSvg(h.scene) + '</span>' +
            '<span class="ahg-hab-name">' + ctx.esc(h.name) + '</span>' +
            '<span class="ahg-hab-animals">' + mine.map(function (a) { return '<span class="ahg-mini" title="' + ctx.esc(ANIMALS[a].name) + '">' + animalSvg(a) + '</span>'; }).join('') + '</span>' +
          '</button>';
        });
        habEl.innerHTML = html;
        Array.prototype.forEach.call(habEl.querySelectorAll('.ahg-hab'), function (b) {
          b.addEventListener('click', function () {
            if (solved) return;
            var hid = b.getAttribute('data-habitat');
            if (!selected) { ctx.note('First tap an animal in the tray above.'); return; }
            if (ANIMALS[selected].habitat === hid && hid === round.habitat) {
              placed.push(selected);
              ctx.sfx('pop');
              selected = null;
              progressEl.textContent = placed.length + ' / 3 placed';
              statusEl.textContent = placed.length < 3 ? 'Great! Tap the next animal and find its home.' : 'All 3 animals found their home!';
              renderTray(); renderHabitats();
              if (placed.length === 3) showCard();
            } else if (ANIMALS[selected].habitat === hid) {
              ctx.oops('Yes, the ' + ANIMALS[selected].name + ' lives in the ' + HABITATS[hid].name + ' — but not with the other two animals here. Find the home that all three animals share!');
            } else {
              b.classList.add('is-wrong');
              var card = b;
              ctx.later(function () { card.classList.remove('is-wrong'); }, 450);
              ctx.oops('Hmm — the ' + ANIMALS[selected].name + ' does not live in the ' + HABITATS[hid].name + '. Try another habitat card!');
            }
          });
        });
      }

      function showCard() {
        cardEl.hidden = false;
        cardEl.innerHTML =
          '<p class="ahg-card-kicker">🏠 ' + ctx.esc(target.name) + ' · ' + ctx.esc(target.continent) + '</p>' +
          '<div class="ahg-tabs" role="tablist" aria-label="Habitat features">' +
            '<button class="ahg-tab is-on" type="button" role="tab" data-tab="climate" aria-selected="true">Climate</button>' +
            '<button class="ahg-tab" type="button" role="tab" data-tab="home" aria-selected="false">Home &amp; food</button>' +
            '<button class="ahg-tab" type="button" role="tab" data-tab="fact" aria-selected="false">Fun fact</button>' +
          '</div>' +
          '<p class="ahg-tab-text" id="ahgTabText">💡 ' + ctx.esc(target.climate) + '</p>' +
          '<div class="ahg-card-actions">' +
            '<button class="ctrl-btn ctrl-btn--primary" type="button" id="nextHabitatBtn">' + (ctx.roundNo + 1 < ctx.total ? 'Next habitat ▶' : 'Finish globe ▶') + '</button>' +
          '</div>';
        var texts = { climate: target.climate, home: target.home, fact: target.fact };
        var icons = { climate: '🌡️ ', home: '🍃 ', fact: '✨ ' };
        Array.prototype.forEach.call(cardEl.querySelectorAll('.ahg-tab'), function (tb) {
          tb.addEventListener('click', function () {
            activeTab = tb.getAttribute('data-tab');
            ctx.sfx('tap');
            Array.prototype.forEach.call(cardEl.querySelectorAll('.ahg-tab'), function (x) {
              var on = x === tb;
              x.classList.toggle('is-on', on);
              x.setAttribute('aria-selected', on ? 'true' : 'false');
            });
            document.getElementById('ahgTabText').textContent = icons[activeTab] + texts[activeTab];
            ctx.speak(texts[activeTab]);
          });
        });
        document.getElementById('nextHabitatBtn').addEventListener('click', function () {
          solved = true;
          ctx.complete({ praise: 'Habitat match! ' + target.name + ' 🏠', delay: 500 });
        });
        cardEl.scrollIntoView({ block: 'nearest' });
      }

      renderTray(); renderHabitats();

      window.W5_QA = {
        solution: function () { return { habitat: round.habitat, animals: target.animals.slice() }; }
      };
    }
  });
})();
