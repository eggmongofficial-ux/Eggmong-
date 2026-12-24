/* ============================================================
   07 · Dress for Climate — Around the World
   Real mechanic: read the climate clue, pick hat / top / bottom / shoes /
   accessory in the wardrobe and watch the traveler's 5 comfort rules and the
   scene. When all 5 rules pass, the traveler is ready. No timer, no penalty.
   ============================================================ */
(function () {
  'use strict';

  var SLOTS = ['hat', 'top', 'bottom', 'shoes', 'acc'];
  var SLOT_LABEL = { hat: 'Hat', top: 'Top', bottom: 'Bottom', shoes: 'Shoes', acc: 'Accessory' };
  var ATTR_LABEL = { warm: 'Warmth', rain: 'Rain-proof', sun: 'Sun-safe' };

  /* attrs: warm / rain / sun each 0-3 */
  var ITEMS = {
    // hats
    sunhat: { slot: 'hat', name: 'Sun Hat', color: '#FFD54F', warm: 0, rain: 0, sun: 2 },
    cap: { slot: 'hat', name: 'Baseball Cap', color: '#64B5F6', warm: 1, rain: 0, sun: 1 },
    beanie: { slot: 'hat', name: 'Wool Beanie', color: '#FF91B5', warm: 2, rain: 0, sun: 0 },
    rainhat: { slot: 'hat', name: 'Rain Hat', color: '#75DCC1', warm: 0, rain: 2, sun: 1 },
    explorerhat: { slot: 'hat', name: 'Explorer Hat', color: '#D4A843', warm: 1, rain: 0, sun: 1 },
    // tops
    tshirt: { slot: 'top', name: 'T-Shirt', color: '#FFD54F', warm: 0, rain: 0, sun: 1 },
    hoodie: { slot: 'top', name: 'Warm Hoodie', color: '#FFB477', warm: 2, rain: 0, sun: 0 },
    rainshell: { slot: 'top', name: 'Rain Shell', color: '#75DCC1', warm: 1, rain: 2, sun: 0 },
    parka: { slot: 'top', name: 'Puffy Parka', color: '#C96A1B', warm: 3, rain: 1, sun: 0 },
    safari: { slot: 'top', name: 'Safari Shirt', color: '#E0C27A', warm: 1, rain: 0, sun: 2 },
    // bottoms
    shorts: { slot: 'bottom', name: 'Shorts', color: '#64B5F6', warm: 0, rain: 0, sun: 1 },
    pants: { slot: 'bottom', name: 'Long Pants', color: '#8FA6C0', warm: 1, rain: 0, sun: 0 },
    snowpants: { slot: 'bottom', name: 'Snow Pants', color: '#B6A0F5', warm: 3, rain: 1, sun: 0 },
    rainpants: { slot: 'bottom', name: 'Rain Pants', color: '#4AA3E8', warm: 0, rain: 2, sun: 0 },
    hiking: { slot: 'bottom', name: 'Hiking Pants', color: '#A5B98A', warm: 1, rain: 0, sun: 1 },
    // shoes
    sandals: { slot: 'shoes', name: 'Sandals', color: '#FFB477', warm: 0, rain: 0, sun: 1 },
    sneakers: { slot: 'shoes', name: 'Sneakers', color: '#B8C4D2', warm: 1, rain: 0, sun: 0 },
    snowboots: { slot: 'shoes', name: 'Snow Boots', color: '#9B6A3F', warm: 3, rain: 1, sun: 0 },
    rainboots: { slot: 'shoes', name: 'Rain Boots', color: '#FFD54F', warm: 0, rain: 2, sun: 0 },
    trailboots: { slot: 'shoes', name: 'Trail Boots', color: '#8B6B4A', warm: 1, rain: 1, sun: 0 },
    // accessories
    waterbottle: { slot: 'acc', name: 'Water Bottle', color: '#4AA3E8', warm: 0, rain: 0, sun: 1 },
    sunglasses: { slot: 'acc', name: 'Sunglasses', color: '#34445C', warm: 0, rain: 0, sun: 2 },
    scarf: { slot: 'acc', name: 'Warm Scarf', color: '#FF91B5', warm: 2, rain: 0, sun: 0 },
    umbrella: { slot: 'acc', name: 'Umbrella', color: '#B6A0F5', warm: 0, rain: 2, sun: 0 },
    backpack: { slot: 'acc', name: 'Backpack', color: '#C98B5A', warm: 1, rain: 0, sun: 1 }
  };
  var BY_SLOT = {};
  SLOTS.forEach(function (s) { BY_SLOT[s] = Object.keys(ITEMS).filter(function (k) { return ITEMS[k].slot === s; }); });

  var CLIMATES = {
    desert: {
      name: 'Desert', place: 'Sahara Desert, Africa', scene: 'desert',
      clue: 'Very hot and sunny in the day, cool at night, almost no rain.',
      rules: [{ slot: 'hat', attr: 'sun', min: 2 }, { slot: 'top', attr: 'sun', min: 1 }, { slot: 'bottom', attr: 'sun', min: 1 }, { slot: 'shoes', attr: 'sun', min: 1 }, { slot: 'acc', attr: 'sun', min: 1 }],
      fact: 'In a hot desert, light clothes and a wide hat protect from strong sun, and a water bottle helps you drink.'
    },
    rainforest: {
      name: 'Tropical Rainforest', place: 'Amazon, South America', scene: 'rainforest',
      clue: 'Hot, humid and it rains almost every day. The ground is wet and muddy.',
      rules: [{ slot: 'hat', attr: 'rain', min: 1 }, { slot: 'top', attr: 'rain', min: 2 }, { slot: 'bottom', attr: 'rain', min: 1 }, { slot: 'shoes', attr: 'rain', min: 2 }, { slot: 'acc', attr: 'rain', min: 2 }],
      fact: 'In a rainy rainforest, rain-proof clothes, boots and an umbrella keep you dry while you explore.'
    },
    arctic: {
      name: 'Arctic', place: 'Far north — Arctic', scene: 'arctic',
      clue: 'Freezing cold, icy wind and snow. The sun is low and the sea is frozen.',
      rules: [{ slot: 'hat', attr: 'warm', min: 2 }, { slot: 'top', attr: 'warm', min: 3 }, { slot: 'bottom', attr: 'warm', min: 3 }, { slot: 'shoes', attr: 'warm', min: 3 }, { slot: 'acc', attr: 'warm', min: 2 }],
      fact: 'In the Arctic, thick layers trap body heat: a parka, snow pants, snow boots, a beanie and a scarf.'
    },
    mountain: {
      name: 'High Mountain', place: 'Himalaya, Asia', scene: 'mountain',
      clue: 'Windy mountain trail: sunny at the top, cold shade, rocky paths and a chance of showers.',
      rules: [{ slot: 'hat', attr: 'warm', min: 1 }, { slot: 'top', attr: 'warm', min: 2 }, { slot: 'bottom', attr: 'warm', min: 1 }, { slot: 'shoes', attr: 'rain', min: 1 }, { slot: 'acc', attr: 'sun', min: 1 }],
      fact: 'Mountain weather changes fast: warm layers, sturdy boots and a backpack with sun protection.'
    },
    temperate: {
      name: 'Temperate Town', place: 'Western Europe', scene: 'temperate',
      clue: 'Mild spring day with cool breezes and sudden rain showers.',
      rules: [{ slot: 'hat', attr: 'sun', min: 1 }, { slot: 'top', attr: 'warm', min: 1 }, { slot: 'bottom', attr: 'warm', min: 1 }, { slot: 'shoes', attr: 'warm', min: 1 }, { slot: 'acc', attr: 'rain', min: 2 }],
      fact: 'In a mild, changeable climate, a warm layer and an umbrella are handy when a shower surprises you.'
    },
    coast: {
      name: 'Sunny Coast', place: 'Mediterranean Coast', scene: 'coast',
      clue: 'Bright beach sun, sea breeze and a splash of rain in the afternoon.',
      rules: [{ slot: 'hat', attr: 'sun', min: 1 }, { slot: 'top', attr: 'rain', min: 1 }, { slot: 'bottom', attr: 'sun', min: 1 }, { slot: 'shoes', attr: 'sun', min: 1 }, { slot: 'acc', attr: 'sun', min: 1 }],
      fact: 'On a sunny coast, light clothes, sandals and sunglasses keep you comfy — and a light rain shell helps if a shower comes.'
    }
  };

  var ROUNDS = {
    baby: [
      { c: 'desert', sol: { hat: 'sunhat', top: 'tshirt', bottom: 'shorts', shoes: 'sandals', acc: 'sunglasses' } },
      { c: 'arctic', sol: { hat: 'beanie', top: 'parka', bottom: 'snowpants', shoes: 'snowboots', acc: 'scarf' } },
      { c: 'coast', sol: { hat: 'sunhat', top: 'rainshell', bottom: 'shorts', shoes: 'sandals', acc: 'waterbottle' } },
      { c: 'rainforest', sol: { hat: 'rainhat', top: 'rainshell', bottom: 'rainpants', shoes: 'rainboots', acc: 'umbrella' } },
      { c: 'temperate', sol: { hat: 'cap', top: 'hoodie', bottom: 'hiking', shoes: 'sneakers', acc: 'umbrella' } }
    ],
    kids: [
      { c: 'arctic', sol: { hat: 'beanie', top: 'parka', bottom: 'snowpants', shoes: 'snowboots', acc: 'scarf' } },
      { c: 'desert', sol: { hat: 'sunhat', top: 'tshirt', bottom: 'shorts', shoes: 'sandals', acc: 'sunglasses' } },
      { c: 'rainforest', sol: { hat: 'rainhat', top: 'rainshell', bottom: 'rainpants', shoes: 'rainboots', acc: 'umbrella' } },
      { c: 'mountain', sol: { hat: 'explorerhat', top: 'hoodie', bottom: 'pants', shoes: 'trailboots', acc: 'backpack' } },
      { c: 'coast', sol: { hat: 'sunhat', top: 'rainshell', bottom: 'shorts', shoes: 'sandals', acc: 'waterbottle' } }
    ],
    junior: [
      { c: 'rainforest', sol: { hat: 'rainhat', top: 'rainshell', bottom: 'rainpants', shoes: 'rainboots', acc: 'umbrella' } },
      { c: 'mountain', sol: { hat: 'explorerhat', top: 'hoodie', bottom: 'pants', shoes: 'trailboots', acc: 'backpack' } },
      { c: 'temperate', sol: { hat: 'cap', top: 'hoodie', bottom: 'hiking', shoes: 'sneakers', acc: 'umbrella' } },
      { c: 'desert', sol: { hat: 'sunhat', top: 'tshirt', bottom: 'shorts', shoes: 'sandals', acc: 'sunglasses' } },
      { c: 'arctic', sol: { hat: 'beanie', top: 'parka', bottom: 'snowpants', shoes: 'snowboots', acc: 'scarf' } }
    ],
    explorer: [
      { c: 'coast', extra: [{ slot: 'top', attr: 'warm', min: 1 }], sol: { hat: 'sunhat', top: 'rainshell', bottom: 'shorts', shoes: 'sandals', acc: 'sunglasses' } },
      { c: 'temperate', extra: [{ slot: 'shoes', attr: 'rain', min: 1 }], sol: { hat: 'cap', top: 'hoodie', bottom: 'hiking', shoes: 'trailboots', acc: 'umbrella' } },
      { c: 'mountain', extra: [{ slot: 'top', attr: 'rain', min: 1 }], sol: { hat: 'explorerhat', top: 'parka', bottom: 'pants', shoes: 'trailboots', acc: 'backpack' } },
      { c: 'rainforest', extra: [{ slot: 'hat', attr: 'rain', min: 2 }], sol: { hat: 'rainhat', top: 'rainshell', bottom: 'rainpants', shoes: 'rainboots', acc: 'umbrella' } },
      { c: 'desert', extra: [{ slot: 'acc', attr: 'sun', min: 2 }], sol: { hat: 'sunhat', top: 'tshirt', bottom: 'shorts', shoes: 'sandals', acc: 'sunglasses' } }
    ]
  };

  /* ---------- SVG scene + doll ---------- */
  function sceneSvg(kind) {
    var base = '<svg viewBox="0 0 360 110" class="drc-scene-svg" aria-hidden="true">';
    if (kind === 'desert') return base + '<rect width="360" height="110" fill="#FFF3D6"/><circle cx="300" cy="26" r="18" fill="#FFD54F"/><path d="M0 110c40-40 80-40 120 0z" fill="#F2C777"/><path d="M100 110c50-52 100-50 140 0z" fill="#E8B86A"/><path d="M220 110c40-36 90-38 140 0z" fill="#F2C777"/><rect x="58" y="58" width="10" height="34" rx="5" fill="#5BC98D"/><rect x="44" y="64" width="8" height="16" rx="4" fill="#5BC98D"/><rect x="74" y="64" width="8" height="16" rx="4" fill="#5BC98D"/></svg>';
    if (kind === 'rainforest') return base + '<rect width="360" height="110" fill="#E4F7EA"/><g fill="#34A96B"><circle cx="40" cy="46" r="26"/><circle cx="86" cy="40" r="22"/><circle cx="300" cy="44" r="26"/><circle cx="256" cy="40" r="20"/></g><g fill="#5BC98D"><circle cx="64" cy="70" r="20"/><circle cx="280" cy="68" r="22"/></g><g stroke="#64B5F6" stroke-width="3" stroke-linecap="round"><line x1="130" y1="18" x2="126" y2="30"/><line x1="160" y1="24" x2="156" y2="36"/><line x1="190" y1="16" x2="186" y2="28"/><line x1="214" y1="28" x2="210" y2="40"/></g><rect y="92" width="360" height="18" fill="#8FD9A8"/></svg>';
    if (kind === 'arctic') return base + '<rect width="360" height="110" fill="#E8F6FF"/><path d="M0 90c60-30 110-10 160-22s110-22 200 6v36H0z" fill="#FFFFFF"/><path d="M0 90c60-30 110-10 160-22s110-22 200 6" stroke="#B9E4FF" stroke-width="4" fill="none"/><path d="M30 78l24-38 24 38z" fill="#DCE9F5"/><path d="M54 40l10 16-20 0z" fill="#FFFFFF"/><g fill="#7FC8F8" opacity=".8"><circle cx="150" cy="30" r="3"/><circle cx="200" cy="44" r="2.5"/><circle cx="300" cy="30" r="3"/><circle cx="250" cy="20" r="2"/></g></svg>';
    if (kind === 'mountain') return base + '<rect width="360" height="110" fill="#EAF4FF"/><path d="M0 110l90-80 70 60 50-44 90 64z" fill="#9FB3C8"/><path d="M60 50l30-20 22 20-14-4-8 10-10-10z" fill="#FFFFFF"/><path d="M210 46l20-16 18 14-10-2-8 8-8-8z" fill="#FFFFFF"/><rect y="96" width="360" height="14" fill="#8FD9A8"/></svg>';
    if (kind === 'temperate') return base + '<rect width="360" height="110" fill="#EAF7FF"/><circle cx="60" cy="26" r="14" fill="#FFE082"/><ellipse cx="240" cy="26" rx="34" ry="14" fill="#DCE9F5"/><g fill="#5BC98D"><circle cx="80" cy="72" r="18"/><circle cx="280" cy="70" r="20"/></g><rect x="77" y="76" width="6" height="24" fill="#9B6A3F"/><rect x="277" y="74" width="6" height="26" fill="#9B6A3F"/><rect y="96" width="360" height="14" fill="#8FD9A8"/></svg>';
    return base + '<rect width="360" height="110" fill="#E8F6FF"/><circle cx="290" cy="28" r="17" fill="#FFD54F"/><rect y="66" width="360" height="26" fill="#7FC8F8"/><path d="M0 92c40-10 80-10 120 0s80 10 120 0 80-10 120 0v18H0z" fill="#F5E3B8"/><path d="M40 74c8-6 16-6 24 0M140 80c8-6 16-6 24 0" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
  }

  function dollSvg(o) {
    var hat = o.hat ? ITEMS[o.hat] : null, top = o.top ? ITEMS[o.top] : null, bottom = o.bottom ? ITEMS[o.bottom] : null, shoes = o.shoes ? ITEMS[o.shoes] : null, acc = o.acc ? ITEMS[o.acc] : null;
    var s = '<svg viewBox="0 0 220 290" class="drc-doll-svg" aria-hidden="true">';
    // ground shadow
    s += '<ellipse cx="110" cy="272" rx="62" ry="10" fill="#E3ECF5"/>';
    // base body (undershirt + arms) so the traveler looks complete before dressing
    s += '<rect x="84" y="98" width="52" height="48" rx="16" fill="#F6EDE3"/><rect x="72" y="102" width="14" height="44" rx="7" fill="#F4C9A8"/><rect x="134" y="102" width="14" height="44" rx="7" fill="#F4C9A8"/>';
    // legs
    s += '<rect x="92" y="170" width="14" height="66" rx="6" fill="#F4C9A8"/><rect x="114" y="170" width="14" height="66" rx="6" fill="#F4C9A8"/>';
    // bottom
    if (o.bottom === 'shorts') s += '<path d="M84 138h52v30l-8 14h-14l-4-16-4 16h-14l-8-14z" fill="' + bottom.color + '"/>';
    else if (o.bottom === 'snowpants') s += '<rect x="82" y="136" width="56" height="40" rx="12" fill="' + bottom.color + '"/><rect x="86" y="168" width="22" height="62" rx="10" fill="' + bottom.color + '"/><rect x="112" y="168" width="22" height="62" rx="10" fill="' + bottom.color + '"/>';
    else if (o.bottom === 'rainpants') s += '<rect x="84" y="136" width="52" height="30" rx="10" fill="' + bottom.color + '"/><rect x="88" y="160" width="20" height="56" rx="8" fill="' + bottom.color + '"/><rect x="112" y="160" width="20" height="56" rx="8" fill="' + bottom.color + '"/>';
    else if (o.bottom) s += '<rect x="84" y="136" width="52" height="28" rx="10" fill="' + bottom.color + '"/><rect x="88" y="158" width="20" height="50" rx="8" fill="' + bottom.color + '"/><rect x="112" y="158" width="20" height="50" rx="8" fill="' + bottom.color + '"/>';
    // shoes
    if (o.shoes === 'sandals') s += '<rect x="84" y="242" width="26" height="8" rx="4" fill="' + shoes.color + '"/><rect x="110" y="242" width="26" height="8" rx="4" fill="' + shoes.color + '"/><rect x="92" y="234" width="4" height="10" fill="' + shoes.color + '"/><rect x="100" y="234" width="4" height="10" fill="' + shoes.color + '"/><rect x="118" y="234" width="4" height="10" fill="' + shoes.color + '"/><rect x="126" y="234" width="4" height="10" fill="' + shoes.color + '"/>';
    else if (o.shoes === 'snowboots' || o.shoes === 'rainboots' || o.shoes === 'trailboots') s += '<rect x="86" y="214" width="22" height="34" rx="8" fill="' + shoes.color + '"/><rect x="112" y="214" width="22" height="34" rx="8" fill="' + shoes.color + '"/><rect x="82" y="242" width="30" height="10" rx="5" fill="' + shoes.color + '"/><rect x="108" y="242" width="30" height="10" rx="5" fill="' + shoes.color + '"/>';
    else if (o.shoes) s += '<rect x="86" y="236" width="24" height="16" rx="7" fill="' + shoes.color + '"/><rect x="112" y="236" width="24" height="16" rx="7" fill="' + shoes.color + '"/>';
    // torso / top
    if (o.top === 'parka') s += '<rect x="76" y="92" width="68" height="76" rx="18" fill="' + top.color + '"/><rect x="64" y="98" width="18" height="58" rx="9" fill="' + top.color + '"/><rect x="138" y="98" width="18" height="58" rx="9" fill="' + top.color + '"/><rect x="104" y="92" width="12" height="70" rx="4" fill="#2E86C8" opacity=".5"/>';
    else if (o.top === 'rainshell') s += '<rect x="80" y="96" width="60" height="58" rx="16" fill="' + top.color + '"/><rect x="68" y="100" width="16" height="52" rx="8" fill="' + top.color + '"/><rect x="136" y="100" width="16" height="52" rx="8" fill="' + top.color + '"/><path d="M88 96c6-8 38-8 44 0z" fill="' + top.color + '"/>';
    else if (o.top === 'hoodie') s += '<rect x="80" y="96" width="60" height="56" rx="14" fill="' + top.color + '"/><rect x="66" y="100" width="18" height="54" rx="9" fill="' + top.color + '"/><rect x="136" y="100" width="18" height="54" rx="9" fill="' + top.color + '"/><path d="M86 96c8-10 40-10 48 0z" fill="#FFD54F"/>';
    else if (o.top === 'safari') s += '<rect x="80" y="96" width="60" height="54" rx="12" fill="' + top.color + '"/><rect x="68" y="100" width="14" height="34" rx="7" fill="' + top.color + '"/><rect x="138" y="100" width="14" height="34" rx="7" fill="' + top.color + '"/><rect x="104" y="96" width="12" height="52" fill="#FFFFFF" opacity=".45"/>';
    else if (o.top) s += '<rect x="80" y="98" width="60" height="46" rx="12" fill="' + top.color + '"/><rect x="68" y="100" width="14" height="30" rx="7" fill="' + top.color + '"/><rect x="138" y="100" width="14" height="30" rx="7" fill="' + top.color + '"/>';
    // head
    s += '<circle cx="110" cy="66" r="26" fill="#F4C9A8"/><path d="M84 62c0-18 52-18 52 0-8-10-44-10-52 0z" fill="#6B4A2F"/><circle cx="100" cy="68" r="3" fill="#34445C"/><circle cx="120" cy="68" r="3" fill="#34445C"/><path d="M102 78c5 5 11 5 16 0" stroke="#34445C" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
    // hat
    if (o.hat === 'sunhat') s += '<ellipse cx="110" cy="44" rx="42" ry="8" fill="' + hat.color + '"/><path d="M84 44c2-22 50-22 52 0z" fill="' + hat.color + '"/><rect x="82" y="40" width="56" height="6" rx="3" fill="#FF91B5"/>';
    else if (o.hat === 'beanie') s += '<path d="M84 46c0-24 52-24 52 0z" fill="' + hat.color + '"/><rect x="82" y="42" width="56" height="10" rx="5" fill="#FFD54F"/><circle cx="110" cy="20" r="7" fill="#FFD54F"/>';
    else if (o.hat === 'rainhat') s += '<path d="M70 46c10-30 70-30 80 0z" fill="' + hat.color + '"/><rect x="62" y="42" width="96" height="8" rx="4" fill="' + hat.color + '"/>';
    else if (o.hat === 'explorerhat') s += '<ellipse cx="110" cy="44" rx="40" ry="7" fill="' + hat.color + '"/><path d="M86 44c2-20 46-20 48 0z" fill="' + hat.color + '"/><rect x="84" y="36" width="52" height="6" rx="3" fill="#8B6B4A"/>';
    else if (o.hat) s += '<path d="M86 46c0-22 48-22 48 0z" fill="' + hat.color + '"/><path d="M134 44h22c2 4 0 6-4 6h-18z" fill="' + hat.color + '"/>';
    // accessory
    if (o.acc === 'sunglasses') s += '<rect x="90" y="62" width="16" height="10" rx="4" fill="#34445C"/><rect x="114" y="62" width="16" height="10" rx="4" fill="#34445C"/><rect x="106" y="65" width="8" height="3" fill="#34445C"/>';
    else if (o.acc === 'scarf') s += '<rect x="88" y="88" width="44" height="12" rx="6" fill="' + acc.color + '"/><rect x="118" y="94" width="12" height="34" rx="6" fill="' + acc.color + '"/>';
    else if (o.acc === 'umbrella') s += '<rect x="166" y="40" width="5" height="120" rx="2" fill="#9B6A3F"/><path d="M128 46c10-28 70-28 80 0z" fill="' + acc.color + '"/><path d="M168 46v10" stroke="' + acc.color + '" stroke-width="4"/>';
    else if (o.acc === 'backpack') s += '<rect x="56" y="102" width="26" height="44" rx="10" fill="' + acc.color + '"/><rect x="62" y="114" width="14" height="12" rx="4" fill="#FFE082"/>';
    else if (o.acc === 'waterbottle') s += '<rect x="152" y="152" width="20" height="42" rx="8" fill="' + acc.color + '"/><rect x="157" y="144" width="10" height="10" rx="3" fill="#2E86C8"/><rect x="152" y="168" width="20" height="6" fill="#FFFFFF" opacity=".6"/>';
    s += '</svg>';
    return s;
  }

  function itemIcon(id) {
    var it = ITEMS[id];
    if (it.slot === 'hat') return '<svg viewBox="0 0 64 40" class="drc-item-svg" aria-hidden="true"><ellipse cx="32" cy="30" rx="26" ry="6" fill="' + it.color + '"/><path d="M16 30c2-18 30-18 32 0z" fill="' + it.color + '"/></svg>';
    if (it.slot === 'top') return '<svg viewBox="0 0 64 48" class="drc-item-svg" aria-hidden="true"><rect x="16" y="10" width="32" height="34" rx="8" fill="' + it.color + '"/><rect x="6" y="12" width="12" height="22" rx="6" fill="' + it.color + '"/><rect x="46" y="12" width="12" height="22" rx="6" fill="' + it.color + '"/></svg>';
    if (it.slot === 'bottom') return '<svg viewBox="0 0 64 48" class="drc-item-svg" aria-hidden="true"><rect x="16" y="8" width="32" height="14" rx="6" fill="' + it.color + '"/><rect x="18" y="18" width="12" height="24" rx="5" fill="' + it.color + '"/><rect x="34" y="18" width="12" height="24" rx="5" fill="' + it.color + '"/></svg>';
    if (it.slot === 'shoes') return '<svg viewBox="0 0 64 40" class="drc-item-svg" aria-hidden="true"><rect x="8" y="14" width="20" height="20" rx="6" fill="' + it.color + '"/><rect x="36" y="14" width="20" height="20" rx="6" fill="' + it.color + '"/><rect x="6" y="26" width="24" height="6" rx="3" fill="' + it.color + '"/><rect x="34" y="26" width="24" height="6" rx="3" fill="' + it.color + '"/></svg>';
    if (id === 'sunglasses') return '<svg viewBox="0 0 64 40" class="drc-item-svg" aria-hidden="true"><rect x="8" y="12" width="20" height="14" rx="6" fill="' + it.color + '"/><rect x="36" y="12" width="20" height="14" rx="6" fill="' + it.color + '"/><rect x="28" y="16" width="8" height="4" fill="' + it.color + '"/></svg>';
    if (id === 'umbrella') return '<svg viewBox="0 0 64 56" class="drc-item-svg" aria-hidden="true"><path d="M6 30c6-22 46-22 52 0z" fill="' + it.color + '"/><rect x="30" y="30" width="4" height="22" rx="2" fill="#9B6A3F"/></svg>';
    if (id === 'backpack') return '<svg viewBox="0 0 64 56" class="drc-item-svg" aria-hidden="true"><rect x="14" y="14" width="36" height="36" rx="12" fill="' + it.color + '"/><rect x="22" y="28" width="20" height="14" rx="5" fill="#FFE082"/></svg>';
    if (id === 'scarf') return '<svg viewBox="0 0 64 50" class="drc-item-svg" aria-hidden="true"><rect x="10" y="10" width="44" height="14" rx="7" fill="' + it.color + '"/><rect x="34" y="20" width="14" height="26" rx="7" fill="' + it.color + '"/></svg>';
    return '<svg viewBox="0 0 64 56" class="drc-item-svg" aria-hidden="true"><rect x="22" y="10" width="20" height="42" rx="8" fill="' + it.color + '"/><rect x="27" y="4" width="10" height="10" rx="3" fill="#2E86C8"/><rect x="22" y="26" width="20" height="6" fill="#FFFFFF" opacity=".6"/></svg>';
  }

  window.W5BGame.boot({
    id: 'dress-for-climate', no: '07', world: 'world', title: 'Dress for Climate',
    mascot: 'char-shumong.jpg', mascotName: 'Shumong',
    kicker: 'AROUND THE WORLD · CLIMATE · WARDROBE',
    sub: 'Read the climate clue, then dress the traveler with the right hat, top, bottom, shoes and accessory.',
    mascotLine: '“Every place on Earth has its own climate! Desert sun, rainforest rain, Arctic cold and mountain wind all need different clothes.”',
    bandNotes: {
      baby: '5 climates · 5 simple rules',
      kids: '5 climates · 5 rules · more choices',
      junior: '5 climates · all six in the mix',
      explorer: '5 climates · a bonus rule on each'
    },
    howTo: [
      'Read the climate clue: is it hot, cold, rainy, sunny or windy?',
      'Tap a wardrobe slot (Hat, Top, Bottom, Shoes, Accessory), then tap an item to wear it.',
      'The 5 comfort rules show what the traveler needs. A ✓ means that rule is happy.',
      'Change any item as often as you like. When all 5 rules pass, the traveler is ready for the climate!'
    ],
    factNote: 'Climate fact: near the equator it is hot and rainy; near the poles it is freezing; high mountains are cold and windy; coasts are mild and breezy.',
    badge: 'Climate Stylist',
    completeFact: function () { return 'Dressing for the weather is a smart skill: know the climate, pick the right layers and protection!'; },
    rounds: function (band) {
      return ROUNDS[band].map(function (r, i) {
        var cl = CLIMATES[r.c];
        var rules = cl.rules.concat(r.extra || []);
        return {
          qaId: 'drc-' + band + '-0' + (i + 1),
          climate: r.c, rules: rules, sol: r.sol,
          prompt: cl.name + ' — ' + cl.clue,
          hint: cl.fact + ' Try: ' + SLOTS.map(function (s) { return ITEMS[r.sol[s]].name; }).join(', ') + '.'
        };
      });
    },
    render: function (ctx) {
      var round = ctx.round;
      var cl = CLIMATES[round.climate];
      var outfit = {};
      SLOTS.forEach(function (s) { outfit[s] = null; });
      var slot = 'hat';
      var solved = false;

      ctx.stage.innerHTML =
        '<div class="drc-wrap">' +
          '<div class="drc-climate">' +
            sceneSvg(cl.scene) +
            '<div class="drc-climate-info"><b>' + ctx.esc(cl.name) + '</b><span>' + ctx.esc(cl.place) + '</span></div>' +
          '</div>' +
          '<div class="drc-layout">' +
            '<div class="drc-doll card-flat" id="drcDoll" aria-label="Traveler"></div>' +
            '<div class="drc-panel">' +
              '<div class="drc-rules" id="drcRules" aria-live="polite"></div>' +
              '<div class="drc-slots" id="drcSlots" role="group" aria-label="Wardrobe slots"></div>' +
              '<div class="drc-items" id="drcItems" role="group" aria-label="Wardrobe items"></div>' +
            '</div>' +
          '</div>' +
          '<p class="drc-status" id="drcStatus" role="status"></p>' +
        '</div>';

      var dollEl = document.getElementById('drcDoll');
      var rulesEl = document.getElementById('drcRules');
      var slotsEl = document.getElementById('drcSlots');
      var itemsEl = document.getElementById('drcItems');
      var statusEl = document.getElementById('drcStatus');

      function rulePass(rule) {
        var id = outfit[rule.slot];
        return id ? ITEMS[id][rule.attr] >= rule.min : false;
      }

      function renderDoll() { dollEl.innerHTML = dollSvg(outfit); }

      function renderRules() {
        var html = '';
        round.rules.forEach(function (rule, i) {
          var id = outfit[rule.slot];
          var val = id ? ITEMS[id][rule.attr] : 0;
          var ok = rulePass(rule);
          html += '<span class="drc-rule' + (ok ? ' is-ok' : '') + '" data-rule="' + i + '">' + (ok ? '✓' : '○') + ' ' + SLOT_LABEL[rule.slot] + ': ' + ATTR_LABEL[rule.attr] + ' ' + val + ' / ' + rule.min + '</span>';
        });
        rulesEl.innerHTML = html;
      }

      function renderSlots() {
        var html = '';
        SLOTS.forEach(function (s) {
          var worn = outfit[s];
          html += '<button class="drc-slot' + (slot === s ? ' is-on' : '') + '" type="button" data-slot="' + s + '" aria-pressed="' + (slot === s ? 'true' : 'false') + '">' +
            '<span class="drc-slot-art" aria-hidden="true">' + (worn ? itemIcon(worn) : '<span class="drc-slot-empty">＋</span>') + '</span>' +
            '<span class="drc-slot-name">' + SLOT_LABEL[s] + '</span></button>';
        });
        slotsEl.innerHTML = html;
        Array.prototype.forEach.call(slotsEl.querySelectorAll('.drc-slot'), function (b) {
          b.addEventListener('click', function () {
            if (solved) return;
            slot = b.getAttribute('data-slot');
            ctx.sfx('tap');
            renderSlots(); renderItems();
          });
        });
      }

      function renderItems() {
        var html = '';
        BY_SLOT[slot].forEach(function (id) {
          var it = ITEMS[id];
          var on = outfit[slot] === id;
          html += '<button class="drc-item' + (on ? ' is-on' : '') + '" type="button" data-item="' + id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
            '<span class="drc-item-art" aria-hidden="true">' + itemIcon(id) + '</span>' +
            '<span class="drc-item-name">' + ctx.esc(it.name) + '</span>' +
            '<span class="drc-item-attrs">Warm ' + it.warm + ' · Rain ' + it.rain + ' · Sun ' + it.sun + '</span></button>';
        });
        itemsEl.innerHTML = html;
        Array.prototype.forEach.call(itemsEl.querySelectorAll('.drc-item'), function (b) {
          b.addEventListener('click', function () {
            if (solved) return;
            var id = b.getAttribute('data-item');
            outfit[slot] = id;
            ctx.sfx('pop');
            renderDoll(); renderRules(); renderSlots(); renderItems();
            checkWin();
          });
        });
      }

      function checkWin() {
        var all = round.rules.every(rulePass);
        var dressed = SLOTS.every(function (s) { return !!outfit[s]; });
        if (all && dressed) {
          solved = true;
          statusEl.textContent = '✅ Ready for ' + cl.name + '!';
          ctx.stage.classList.add('is-done');
          ctx.sfx('correct');
          ctx.complete({ praise: 'Ready for ' + cl.name + '! 🧥', delay: 1000 });
        } else {
          var missing = round.rules.filter(function (r) { return !rulePass(r); }).length;
          statusEl.textContent = missing ? missing + ' comfort rule' + (missing > 1 ? 's' : '') + ' still need' + (missing > 1 ? '' : 's') + ' a better item.' : '';
        }
      }

      renderDoll(); renderRules(); renderSlots(); renderItems();

      window.W5_QA = {
        solution: function () { return Object.assign({}, round.sol); }
      };
    }
  });
})();
