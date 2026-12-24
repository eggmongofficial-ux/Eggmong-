/* 16. My Happy House — Theme 05 Family & Friends (64 missions reused verbatim)
   Family, rooms, table words, feelings and kind words. Emoji cues + text. */
(function () {
  'use strict';
  var EG = window.EG;
  var esc = EG.escapeHtml;

  var PIC = {
    mom: '👩', dad: '👨', baby: '👶', me: '🙋', grandma: '👵', grandpa: '👴',
    brother: '👦', sister: '👧', friend: '👫',
    'living room': '🛋️', kitchen: '🍳', bedroom: '🛏️', bathroom: '🛁',
    spoon: '🥄', cup: '🥤', plate: '🍽️',
    please: '🙏', 'thank you': '💖', sorry: '😔', 'i am sorry': '😔',
    happy: '😊', sad: '😢', angry: '😠', scared: '😨', excited: '🤩', tired: '😴',
    share: '🤝', keep: '🔒', hide: '🙈', throw: '🤾', break: '💥', set: '🍽️',
    handshake: '🤝', wave: '👋', 'high five': '🙌', slide: '🛝', ball: '⚽', teddy: '🧸'
  };

  var SWING_SVG =
    '<span class="opt-svg" aria-hidden="true"><svg viewBox="0 0 100 100" focusable="false">' +
      '<rect x="4" y="4" width="92" height="92" rx="20" fill="#EAF7FF"/>' +
      '<path d="M16 84 L30 20 H70 L84 84" fill="none" stroke="#475569" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M26 20 H74" stroke="#475569" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M42 24 V62 M58 24 V62" stroke="#64748B" stroke-width="2.5"/>' +
      '<rect x="35" y="60" width="30" height="8" rx="3" fill="#F59E0B" stroke="#475569" stroke-width="2.5"/>' +
    '</svg></span>';

  function cue(word) {
    if (word === 'swing') return SWING_SVG;
    var em = PIC[word];
    return em ? '<span class="opt-emoji" aria-hidden="true">' + em + '</span>' : '';
  }

  function optionHtml(mission, choice, band) {
    var word = String(choice).toLowerCase();
    var showText = mission.screenText !== false;
    if (!showText) return cue(word); // BABY: picture cue only, no reading needed
    return cue(word) + '<span class="opt-label">' + esc(choice) + '</span>';
  }

  var parents = {
    about:
      'My Happy House uses the 64 missions of EGGMONG <b>Theme 05 — Family &amp; Friends</b> (4 age levels × 16 missions), reused verbatim from the Theme 05 mission pack. ' +
      'BABY finds family members, KIDS answers family, room, table-word and polite-word questions, JUNIOR completes sentences about feelings, kind words and helping at home, ' +
      'and EXPLORER solves family, room and playground riddles.',
    aboutKo:
      '에그몽 Theme 05 Family & Friends 미션 팩(4연령×16=64미션)을 원문 그대로 사용합니다. 가족 찾기 → 가족·방·식탁·예절 단어 → 감정·문장 완성·집안일 → 가족·방·놀이터 수수께끼 순서입니다.',
    levels: [
      { band: 'BABY 2–3', focus: 'Find mom, dad, baby… — 2 picture choices, no reading needed.' },
      { band: 'KIDS 4–5', focus: 'Family members, rooms, cup/plate/spoon, please & thank you.' },
      { band: 'JUNIOR 6–7', focus: 'Sentence completion: feelings, kind words, helping hands.' },
      { band: 'EXPLORER 8–11', focus: 'Riddles about rooms, family, feelings and the playground.' }
    ],
    books: [
      {
        title: 'EGGMONG Theme 05 — Family & Friends Workbook (80 pages · ages 3–7)',
        meta: 'Etsy live · US $4.99 (KR $5.49 incl. VAT) · Etsy listing 4643391022',
        ko: '에그몽 가족·친구 워크북 80쪽 — Etsy 판매 중',
        links: [{ label: 'Open on Etsy ↗', href: 'https://www.etsy.com/listing/4643391022/eggmong-family-friends-workbook-80-page' }]
      }
    ],
    free: [
      {
        title: '12-Theme Fun Free Sampler (PDF · 13 pages)',
        meta: 'eggmong.net free worksheets — one page per theme, including the Theme 05 page',
        ko: '12주제 무료 샘플러(주제별 1쪽) — Theme 05 무료 쪽 포함',
        links: [{ label: 'Free worksheet sampler ↗', href: 'https://eggmong.net/#sample' }]
      },
      {
        title: 'Theme 05 My Happy House — 2-page free sample',
        meta: 'Theme05_MyHappyHouse_FreeSample_2p.pdf · local file in work/eggmong-english12-wave3a/ (no public URL yet)',
        ko: 'Theme 05 무료 2쪽 샘플 PDF — 로컬 파일(아직 공개 링크 없음)',
        links: []
      }
    ],
    tips: [
      'Point to real people and rooms at home with the same words: “This is the kitchen. Where is our kitchen?”',
      'Practise polite words in the moment: “What do we say when someone helps you?” — “Thank you!”',
      'Feelings in this game are simple vocabulary (happy, sad, angry, scared, excited, tired) — not a test or a diagnosis. Name the feeling together and move on gently.',
      'Every mission is tap-only with a spoken prompt; “Hear it again” replays it as often as your child likes.'
    ]
  };

  var game = window.EGG.startMissionGame({
    id: 'my-happy-house',
    no: 16,
    title: 'My Happy House',
    subtitle: 'Family, rooms and kind words at home!',
    themeNo: '05',
    unit: 'missions',
    unitLabel: 'Mission',
    perSession: 5,
    defaultBand: 'kids',
    pack: window.EGGMONG_PACK_T05,
    mascot: {
      img: '../../../../../assets/chars/char-qumong.jpg',
      name: 'Qumong',
      line: "Hello, friends! I'm Qumong! Welcome to my happy house. Listen and tap the right picture or word!"
    },
    badge: {
      emoji: '🏠',
      title: 'Happy House Helper',
      line: 'You know your house, family and kind words!',
      speech: 'Hooray! You finished My Happy House! You are a Happy House Helper!'
    },
    bandHints: { baby: 'Find family faces', kids: 'Family, rooms & words', junior: 'Sentences & feelings', explorer: 'House riddles' },
    bandNotes: {
      baby: 'BABY 2–3 · hear the word and tap the family face. No reading needed.',
      kids: 'KIDS 4–5 · family, rooms, table words, please & thank you.',
      junior: 'JUNIOR 6–7 · finish sentences about feelings and kind words.',
      explorer: 'EXPLORER 8–11 · solve riddles about rooms, family and feelings.'
    },
    optionHtml: optionHtml,
    parents: parents
  });
  window.EGGMONG_GAME = game;
})();
