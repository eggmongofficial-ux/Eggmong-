/* ============================================================
   EGGMONG · AI Life Coach — Happy Daily Habits
   Scripted, on-device wellness story guide (no medical advice, no shaming,
   no external AI calls, no real child data collection).
   ============================================================ */
'use strict';

const AGE_BANDS = [
  { id: 'baby', label: 'BABY', range: '2\u20134' },
  { id: 'kids', label: 'KIDS', range: '4\u20136' },
  { id: 'junior', label: 'JUNIOR', range: '6\u20138' },
  { id: 'explorer', label: 'EXPLORER', range: '8\u201312' }
];

const STORE_KEY = 'eggmong.lifecoach.v1';

/* ---------- inline stage animations (no external assets) ---------- */
const ANIM = {
  teeth:
    '<svg viewBox="0 0 200 120" class="anim-svg" aria-hidden="true">' +
      '<ellipse cx="100" cy="108" rx="80" ry="7" fill="#1E293B" opacity=".08"/>' +
      '<path d="M66 24 C 54 14 34 20 34 42 C 34 60 42 78 48 98 C 50 104 56 104 58 98 L 66 74 L 74 98 C 76 104 82 104 84 98 C 90 78 98 60 98 42 C 98 20 78 14 66 24 Z" fill="#FFFFFF" stroke="#3A7CA5" stroke-width="4" stroke-linejoin="round"/>' +
      '<circle cx="56" cy="48" r="4" fill="#1E293B"/><circle cx="76" cy="48" r="4" fill="#1E293B"/>' +
      '<path d="M56 62 q10 8 20 0" fill="none" stroke="#3A7CA5" stroke-width="4" stroke-linecap="round"/>' +
      '<g class="anim-brush">' +
        '<rect x="124" y="46" width="62" height="13" rx="6.5" fill="#4FD6C8" stroke="#127E74" stroke-width="3.5"/>' +
        '<rect x="112" y="44" width="16" height="17" rx="4" fill="#FFFFFF" stroke="#127E74" stroke-width="3"/>' +
        '<path d="M116 44 v17 M121 44 v17 M126 44 v17" stroke="#127E74" stroke-width="2.5" stroke-linecap="round"/>' +
      '</g>' +
      '<g class="anim-twinkle"><path d="M110 18 l3 6 6 3 -6 3 -3 6 -3 -6 -6 -3 6 -3z" fill="#FFC93C"/></g>' +
      '<g class="anim-twinkle t2"><path d="M150 86 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="#FFC93C"/></g>' +
      '<g class="anim-twinkle t3"><path d="M150 16 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#4FD6C8"/></g>' +
    '</svg>',
  sleep:
    '<svg viewBox="0 0 200 120" class="anim-svg" aria-hidden="true">' +
      '<ellipse cx="100" cy="110" rx="80" ry="6" fill="#1E293B" opacity=".07"/>' +
      '<path d="M124 16 A 38 38 0 1 0 154 84 A 30 30 0 0 1 124 16 Z" fill="#FFD966" stroke="#9A7B00" stroke-width="4" stroke-linejoin="round"/>' +
      '<g class="anim-twinkle"><path d="M44 22 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill="#FFC93C"/></g>' +
      '<g class="anim-twinkle t2"><path d="M70 54 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z" fill="#FFC93C"/></g>' +
      '<g class="anim-twinkle t3"><path d="M34 76 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#9775FA"/></g>' +
      '<g class="anim-zzz">' +
        '<path d="M158 30 h14 l-14 16 h14" fill="none" stroke="#6C5CE7" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M176 12 h10 l-10 12 h10" fill="none" stroke="#9775FA" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</g>' +
    '</svg>',
  candy:
    '<svg viewBox="0 0 200 120" class="anim-svg" aria-hidden="true">' +
      '<ellipse cx="100" cy="108" rx="70" ry="6" fill="#1E293B" opacity=".08"/>' +
      '<g class="anim-bob">' +
        '<path d="M46 40 L68 60 L46 80 Z" fill="#FFB3C7" stroke="#C2456B" stroke-width="4" stroke-linejoin="round"/>' +
        '<path d="M154 40 L132 60 L154 80 Z" fill="#FFB3C7" stroke="#C2456B" stroke-width="4" stroke-linejoin="round"/>' +
        '<circle cx="100" cy="60" r="30" fill="#FF9C93" stroke="#C2456B" stroke-width="4"/>' +
        '<path d="M80 46 C 94 56 104 68 112 78 M120 44 C 106 54 94 66 86 74" fill="none" stroke="#FFF0F0" stroke-width="5" stroke-linecap="round"/>' +
        '<circle cx="92" cy="52" r="4" fill="#FFFFFF" opacity=".8"/>' +
      '</g>' +
      '<g class="anim-twinkle"><path d="M166 24 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="#FFC93C"/></g>' +
      '<g class="anim-twinkle t2"><path d="M26 26 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z" fill="#4FD6C8"/></g>' +
    '</svg>',
  veggie:
    '<svg viewBox="0 0 200 120" class="anim-svg" aria-hidden="true">' +
      '<g fill="none" stroke-width="10" stroke-linecap="round">' +
        '<path d="M28 100 A 72 72 0 0 1 172 100" stroke="#FF6B6B"/>' +
        '<path d="M42 100 A 58 58 0 0 1 158 100" stroke="#FFA94D"/>' +
        '<path d="M56 100 A 44 44 0 0 1 144 100" stroke="#FFD43B"/>' +
        '<path d="M70 100 A 30 30 0 0 1 130 100" stroke="#69DB7C"/>' +
      '</g>' +
      '<g class="anim-bob">' +
        '<path d="M56 88 L 80 66 L 88 72 L 66 98 Z" fill="#FFA94D" stroke="#B35F00" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M78 68 C 80 58 88 56 92 60 C 88 66 84 70 80 72 Z" fill="#69DB7C" stroke="#2F7D4A" stroke-width="3" stroke-linejoin="round"/>' +
        '<circle cx="106" cy="84" r="12" fill="#FF6B6B" stroke="#A9262F" stroke-width="3"/>' +
        '<path d="M100 73 q6 6 12 0" fill="none" stroke="#2F7D4A" stroke-width="3.5" stroke-linecap="round"/>' +
        '<circle cx="138" cy="86" r="9" fill="#69DB7C" stroke="#2F7D4A" stroke-width="3"/>' +
        '<circle cx="150" cy="90" r="7" fill="#69DB7C" stroke="#2F7D4A" stroke-width="3"/>' +
      '</g>' +
    '</svg>',
  plate:
    '<svg viewBox="0 0 200 120" class="anim-svg" aria-hidden="true">' +
      '<circle cx="100" cy="62" r="50" fill="#FFFFFF" stroke="#B47B00" stroke-width="5"/>' +
      '<circle cx="100" cy="62" r="36" fill="#FFF9EC" stroke="#E5C77A" stroke-width="3"/>' +
      '<g class="anim-pop"><circle cx="82" cy="54" r="10" fill="#69DB7C" stroke="#2F7D4A" stroke-width="3"/></g>' +
      '<g class="anim-pop p2"><circle cx="118" cy="54" r="10" fill="#FFA94D" stroke="#B35F00" stroke-width="3"/></g>' +
      '<g class="anim-pop p3"><circle cx="82" cy="78" r="10" fill="#FF8A7A" stroke="#A9262F" stroke-width="3"/></g>' +
      '<g class="anim-pop p4"><circle cx="118" cy="78" r="10" fill="#FFD43B" stroke="#9A7B00" stroke-width="3"/></g>' +
      '<g class="anim-pop p5"><path d="M100 46 q7 10 0 15 t-7 -4 q0 -5 7 -11z" fill="#4DABF7" stroke="#1D6FC0" stroke-width="3"/></g>' +
    '</svg>',
  move:
    '<svg viewBox="0 0 200 120" class="anim-svg" aria-hidden="true">' +
      '<g class="anim-notes">' +
        '<g class="anim-note"><path d="M52 34 L 80 26 V 62" fill="none" stroke="#127E74" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M52 34 V 72" fill="none" stroke="#127E74" stroke-width="5" stroke-linecap="round"/>' +
          '<ellipse cx="43" cy="73" rx="11" ry="9" fill="#4FD6C8" stroke="#127E74" stroke-width="4"/>' +
          '<ellipse cx="71" cy="64" rx="11" ry="9" fill="#4FD6C8" stroke="#127E74" stroke-width="4"/></g>' +
        '<g class="anim-note n2"><path d="M116 44 L 140 38 V 66" fill="none" stroke="#9775FA" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M116 44 V 74" fill="none" stroke="#9775FA" stroke-width="5" stroke-linecap="round"/>' +
          '<ellipse cx="108" cy="79" rx="10" ry="8" fill="#B39CFF" stroke="#6C5CE7" stroke-width="4"/>' +
          '<ellipse cx="132" cy="70" rx="10" ry="8" fill="#B39CFF" stroke="#6C5CE7" stroke-width="4"/></g>' +
        '<g class="anim-note n3"><path d="M158 28 L 180 22 V 48" fill="none" stroke="#B47B00" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M158 28 V 58" fill="none" stroke="#B47B00" stroke-width="5" stroke-linecap="round"/>' +
          '<ellipse cx="151" cy="64" rx="9" ry="7" fill="#FFD966" stroke="#B47B00" stroke-width="4"/>' +
          '<ellipse cx="173" cy="55" rx="9" ry="7" fill="#FFD966" stroke="#B47B00" stroke-width="4"/></g>' +
      '</g>' +
      '<path d="M22 98 q16 -12 32 0 q16 12 32 0" fill="none" stroke="#FFC93C" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="100" cy="106" r="5" fill="#FF9C93"/>' +
    '</svg>'
};

/* ---------- 6 required habits ---------- */
const HABITS = [
  {
    id: 'teeth',
    name: 'Sparkle Smile',
    topic: 'Brushing Teeth',
    buddy: 'qumong',
    buddyName: 'Qumong',
    buddyAlt: 'Qumong, the EGGMONG buddy with a pink bow',
    iconAlt: 'Tooth with sparkles icon',
    story: 'Qumong loves a sparkly smile! Every morning and night, Qumong brushes round and round, humming a happy song. Bye-bye, sugar bugs \u2014 hello, sparkle smile!',
    choice: {
      q: 'It\u2019s brushing time! What will you do?',
      options: [
        { text: 'Brush all around \u2014 top, bottom, and back!', ok: true, reply: 'Yes! A full brush makes every tooth shine. Sparkle smile, here we come!' },
        { text: 'Skip brushing today and hide the toothbrush', ok: false, reply: 'Oh! Let\u2019s try again \u2014 your teeth love a happy brush.' },
        { text: 'Brush just one tiny tooth', ok: false, reply: 'Almost! Every tooth likes a turn. Let\u2019s try again.' }
      ]
    },
    tips: {
      baby: 'Grown-ups brush with you. Say \u201cahh\u201d and \u201ceeh\u201d for a happy, sparkly smile!',
      kids: 'Brush twice a day for two minutes. Use a pea-sized dot of toothpaste, and be gentle on your gums.',
      junior: 'Brush in small circles on every tooth \u2014 front, back, and chewing sides. A timer helps you reach two whole minutes.',
      explorer: 'Plaque is a sticky layer of bacteria that turns sugar into acid, which can hurt tooth enamel over time. Brushing twice daily with fluoride toothpaste removes plaque and helps keep teeth strong.'
    },
    mission: {
      type: 'timer',
      title: 'Mini Brush-Along',
      intro: 'Brush along with Qumong for 8 seconds. At home, keep brushing for 2 whole minutes!',
      cta: '\u25B6 Start brushing',
      seconds: 8,
      doneMsg: 'Great brushing! 8 seconds of shine done. Sparkle smile!'
    }
  },
  {
    id: 'sleep',
    name: 'Cozy Starlight Sleep',
    topic: 'Sleep & Bedtime',
    buddy: 'byeolsarang',
    buddyName: 'Byeolsarang',
    buddyAlt: 'Byeolsarang, the EGGMONG star friend',
    iconAlt: 'Crescent moon and stars icon',
    story: 'Byeolsarang twinkles goodnight! Yawn\u2026 time to put the screens away, snuggle into bed, and say hello to the moon. Sweet dreams help your body grow strong!',
    choice: {
      q: 'Nighttime is here! What helps your body rest well?',
      options: [
        { text: 'Put screens away and snuggle into bed', ok: true, reply: 'Yes! A calm, screen-free bedtime helps your body fall asleep.' },
        { text: 'Play loud games under the blanket all night', ok: false, reply: 'That sounds fun \u2014 but your body needs rest! Let\u2019s try again.' },
        { text: 'Drink a giant cup of sugar pop before bed', ok: false, reply: 'Hmm, that might make it hard to sleep! Let\u2019s pick a cozy choice.' }
      ]
    },
    tips: {
      baby: 'A cozy routine helps you sleep: bath, story, bed. Your grown-up picks a regular bedtime just for you!',
      kids: 'Try to sleep about 10 to 11 hours a night. Turn off screens before bed and make your room dark and quiet.',
      junior: 'A regular bedtime routine \u2014 like reading a book or dimming the lights \u2014 tells your brain it\u2019s time to rest. Aim for 9 to 11 hours of sleep.',
      explorer: 'During sleep your body repairs muscles, boosts immunity, and your brain sorts memories. A steady sleep routine and dim, screen-free evenings help your body\u2019s natural sleep hormone, melatonin, do its job.'
    },
    mission: {
      type: 'breath',
      title: 'Three Cozy Breaths',
      intro: 'Breathe in and out with the star three times, nice and slow.',
      cta: '\u2728 Start breathing',
      cycles: 3,
      doneMsg: 'Cozy! Three slow breaths and a little starlight. Sweet dreams!'
    }
  },
  {
    id: 'candy',
    name: 'Sweet Treat Balance',
    topic: 'Candy & Teeth',
    buddy: 'jjamong',
    buddyName: 'Jjamong',
    buddyAlt: 'Jjamong, the EGGMONG curious builder',
    iconAlt: 'Wrapped candy icon',
    story: 'Jjamong loves a sweet treat! Candy is a fun sometimes-food. After a treat, Jjamong rinses with water and brushes later \u2014 happy smile, happy Jjamong!',
    choice: {
      q: 'You enjoy a sweet candy! What is a smart and fun next step?',
      options: [
        { text: 'Yum! Then rinse with water and brush later', ok: true, reply: 'Yes! Enjoy the treat, rinse with water, and keep brushing twice a day.' },
        { text: 'Eat candy all day long and never brush', ok: false, reply: 'Candy is for sometimes! Let\u2019s find a balanced way that keeps your smile happy.' },
        { text: 'Hide the candy under the pillow forever', ok: false, reply: 'Haha! Candy can be a fun treat sometimes. Let\u2019s try a balanced choice.' }
      ]
    },
    tips: {
      baby: 'Candy is a fun treat! Enjoy it, drink some water after, and brush with your grown-up.',
      kids: 'Treats are fine sometimes! Eat them with a meal, rinse with water after, and brush your teeth twice a day.',
      junior: 'Sugary treats feed mouth bacteria that make acid. Enjoy sweets at meal times instead of all day, rinse with water, and keep brushing twice daily.',
      explorer: 'Mouth bacteria turn sugars into acid that can wear away tooth enamel over time. Limiting sweet snacks between meals, rinsing with water, using fluoride toothpaste, and regular dental check-ups all help. Candy is okay sometimes \u2014 balance is the key.'
    },
    mission: {
      type: 'chain',
      title: 'Sweet \u2192 Rinse \u2192 Brush',
      intro: 'Tap each step in order and see how a smart treat routine works!',
      steps: ['Yum! Enjoy the treat', 'Rinse with water', 'Brush your teeth'],
      emojis: ['\uD83C\uDF6C', '\uD83D\uDCA7', '\uD83E\uDEA5'],
      messages: ['Yum! Sweet treat enjoyed.', 'Rinse, rinse \u2014 water helps wash sugar away.', 'Brush, brush \u2014 sparkle sparkle!'],
      doneMsg: 'Sweet, rinse, brush \u2014 balanced and sparkly!'
    }
  },
  {
    id: 'veggie',
    name: 'Rainbow Veggie Power',
    topic: 'Veggies',
    buddy: 'bemong',
    buddyName: 'Bemong',
    buddyAlt: 'Bemong, the EGGMONG buddy with a rainbow scarf',
    iconAlt: 'Carrot with green leaves icon',
    story: 'Bemong ate a rainbow of veggies \u2014 crunchy carrot, sunny corn, leafy greens. \u201cColorful foods give my body lots of power!\u201d Tasting new foods is an adventure.',
    choice: {
      q: 'Let\u2019s build a colorful plate! Which choice adds more colors?',
      options: [
        { text: 'Try a new veggie \u2014 red, orange, or green!', ok: true, reply: 'Yes! Trying a colorful veggie is a tasty adventure.' },
        { text: 'Only beige crackers forever', ok: false, reply: 'Crackers are yummy, and colors are yummy too! Let\u2019s try again.' },
        { text: 'Make the veggies run away', ok: false, reply: 'Haha, quick veggies! Let\u2019s invite them onto the plate instead.' }
      ]
    },
    tips: {
      baby: 'Crunchy veggies come in pretty colors. Want to try a tiny bite and see what it is like?',
      kids: 'Veggies have vitamins that help you grow and see. Try lots of colors \u2014 red, orange, yellow, and green!',
      junior: 'Different colored vegetables give different nutrients. Orange ones like carrots have vitamin A for your eyes, leafy greens have iron, and red ones have vitamin C. Eat a rainbow!',
      explorer: 'Vegetables deliver fiber, vitamins, and minerals: orange produce is rich in beta-carotene, leafy greens in folate and vitamin K, and red ones in vitamin C and antioxidants. A variety of colors offers a wider range of nutrients. Tasting is a no-pressure discovery \u2014 it\u2019s okay not to like something yet.'
    },
    mission: {
      type: 'pick',
      title: 'Build a Rainbow Plate',
      intro: 'Tap all 4 colorful veggies to fill the plate!',
      items: [
        { emoji: '\uD83C\uDF45', label: 'Red tomato' },
        { emoji: '\uD83E\uDD55', label: 'Orange carrot' },
        { emoji: '\uD83C\uDF3D', label: 'Yellow corn' },
        { emoji: '\uD83E\uDD66', label: 'Green broccoli' }
      ],
      doneMsg: 'What a rainbow plate! Every color brings a different superpower.'
    }
  },
  {
    id: 'plate',
    name: 'Happy Plate Builder',
    topic: 'Balanced Meal',
    buddy: 'eggmong',
    buddyName: 'Eggmong',
    buddyAlt: 'Eggmong, the EGGMONG friendly leader',
    iconAlt: 'Happy balanced plate icon',
    story: 'Eggmong packs a happy plate: grains, protein, fruit, veggies, and a cup of water. Yum! A balanced plate gives your body steady power all day.',
    choice: {
      q: 'Time to build a happy plate! Which plate looks balanced?',
      options: [
        { text: 'Half fruits and veggies, plus grains, protein, and water', ok: true, reply: 'Yes! A happy plate has every food group working together.' },
        { text: 'A tall tower of cookies only', ok: false, reply: 'Cookies are a fun treat! Let\u2019s add foods that give your body more power.' },
        { text: 'One grape and a napkin', ok: false, reply: 'That\u2019s a tiny snack! Let\u2019s build a plate that fills you up. Try again.' }
      ]
    },
    tips: {
      baby: 'A happy plate has different foods: some grains, some protein, and some fruits or veggies. Yummy!',
      kids: 'Try a happy plate: half fruits and veggies, a quarter grains, a quarter protein, plus water. Every food has a job!',
      junior: 'A balanced plate has food groups that work together: grains for energy, protein for growing and repairing, fruits and veggies for vitamins and fiber, and water to stay hydrated.',
      explorer: 'Think of your plate as a fuel mix: carbohydrates supply steady energy, proteins provide amino acids for growth and repair, fats support cells and vitamin absorption, and fruits and vegetables add vitamins, minerals, and fiber. Water is essential for nearly every body process.'
    },
    mission: {
      type: 'pick',
      title: 'Happy Plate Builder',
      intro: 'Add all 5 happy-plate parts: grains, protein, fruit, veggies, and water!',
      items: [
        { emoji: '\uD83C\uDF5A', label: 'Grains' },
        { emoji: '\uD83E\uDD5A', label: 'Protein' },
        { emoji: '\uD83C\uDF4E', label: 'Fruit' },
        { emoji: '\uD83E\uDD66', label: 'Veggies' },
        { emoji: '\uD83D\uDCA7', label: 'Water' }
      ],
      doneMsg: 'A happy, balanced plate! Every food group has an important job.'
    }
  },
  {
    id: 'move',
    name: 'Energy Dance & Move',
    topic: 'Exercise & Movement',
    buddy: 'raramong',
    buddyName: 'Raramong',
    buddyAlt: 'Raramong, the EGGMONG music fairy',
    iconAlt: 'Musical notes icon',
    story: 'Raramong turns on a happy song! \u201cWiggle, jump, and dance! Moving makes our bodies feel strong and our hearts sing!\u201d',
    choice: {
      q: 'Your body has wiggles to spend! What is a fun way to move?',
      options: [
        { text: 'Dance, stretch, or run and play!', ok: true, reply: 'Yes! Moving your body is fun and makes you feel strong.' },
        { text: 'Sit like a statue all day long', ok: false, reply: 'Statues are fun for a minute! Your body loves to move too. Let\u2019s try again.' },
        { text: 'Only move one tiny pinky finger', ok: false, reply: 'Haha, a pinky wiggle! Let\u2019s try a bigger move.' }
      ]
    },
    tips: {
      baby: 'Wiggle, clap, and dance with your grown-up. Moving your body is fun!',
      kids: 'Try to move and play for about 60 minutes every day. Dancing, jumping, and stretching all count!',
      junior: 'Stretch and move your body every day. Get your heart pumping with running, dancing, or playing \u2014 and remember to warm up and drink water.',
      explorer: 'Physical activity strengthens muscles and bones, boosts heart and lung fitness, and lifts your mood by releasing feel-good brain chemicals called endorphins. Aim for about an hour of active fun daily, and stretch before and after big play.'
    },
    mission: {
      type: 'dance',
      title: 'Energy Dance',
      intro: 'Tap Start and move along with Raramong! Follow each move.',
      cta: '\uD83C\uDFB5 Start the music!',
      moves: ['\uD83D\uDE46 Reach up!', '\u3030\uFE0F Wiggle!', '\u2B06\uFE0F Jump!', '\uD83D\uDC4F Clap!'],
      doneMsg: 'Wiggle, jump, clap! Your body feels strong and happy.'
    }
  }
];

const STEP_LABELS = ['Story', 'Choose', 'Tip', 'Mission'];
const STEP_SECTIONS = ['stepStory', 'stepChoose', 'stepTip', 'stepMission'];

const $ = (sel, root) => (root || document).querySelector(sel);

function shuffleIdx(n) {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

const state = {
  age: 'kids',
  habit: null,
  step: 0,
  maxStep: 0,
  choiceDone: false,
  stars: new Set(),
  speakingBtn: null,
  choiceOrder: []
};

let missionTimers = [];

/* ---------- element refs ---------- */
const homeView = $('#homeView');
const habitView = $('#habitView');
const habitGrid = $('#habitGrid');
const starTotal = $('#starTotal');
const resetBtn = $('#resetBtn');
const resetNote = $('#resetNote');
const liveStatus = $('#liveStatus');
const habitHeadArt = $('#habitHeadArt');
const habitChip = $('#habitChip');
const habitName = $('#habitName');
const habitTopic = $('#habitTopic');
const habitStarBadge = $('#habitStarBadge');
const stepper = $('#stepper');
const storyBuddyImg = $('#storyBuddyImg');
const storyAnim = $('#storyAnim');
const storyText = $('#storyText');
const storyHearBtn = $('#storyHearBtn');
const voiceNote = $('#voiceNote');
const choiceQ = $('#choiceQ');
const choiceOptions = $('#choiceOptions');
const choiceReplyWrap = $('#choiceReplyWrap');
const choiceReply = $('#choiceReply');
const toTipBtn = $('#toTipBtn');
const tipBandChip = $('#tipBandChip');
const tipText = $('#tipText');
const tipHearBtn = $('#tipHearBtn');
const missionTitle = $('#missionTitle');
const missionIntro = $('#missionIntro');
const missionStage = $('#missionStage');
const missionStatus = $('#missionStatus');
const triedBtn = $('#triedBtn');
const celebrateDialog = $('#celebrateDialog');
const celebrateBuddy = $('#celebrateBuddy');
const celebrateTitle = $('#celebrateTitle');
const celebrateLine = $('#celebrateLine');
const celebrateTotal = $('#celebrateTotal');

const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

/* ---------- storage (habit stars only, on this device) ---------- */
function loadStars() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.filter((id) => HABITS.some((h) => h.id === id));
  } catch (e) {
    return [];
  }
}

function saveStars() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(Array.from(state.stars)));
  } catch (e) { /* private mode or storage blocked: keep stars in memory for this visit */ }
}

/* ---------- build UI ---------- */
function buildAgeGrids() {
  document.querySelectorAll('.age-grid').forEach((grid) => {
    grid.innerHTML = AGE_BANDS.map((b) =>
      '<button class="age-pill" type="button" data-age="' + b.id + '" aria-pressed="false">' +
      '<span class="age-name">' + b.label + '</span>' +
      '<span class="age-range">' + b.range + '</span></button>'
    ).join('');
  });
}

function renderHabitGrid() {
  habitGrid.innerHTML = HABITS.map((h) => {
    const done = state.stars.has(h.id);
    return '<button class="habit-card ' + (done ? 'is-done' : '') + '" type="button" data-habit="' + h.id + '" aria-label="' + h.name + ' \u2014 ' + h.topic + (done ? ' \u2014 star earned' : '') + '">' +
      '<span class="habit-icon"><svg viewBox="0 0 120 120" role="img" aria-label="' + h.iconAlt + '"><use href="#hc-' + h.id + '"></use></svg></span>' +
      '<span class="habit-card-text"><span class="habit-card-name">' + h.name + '</span><span class="habit-card-topic">' + h.topic + '</span></span>' +
      '<span class="habit-card-star" aria-hidden="true">' + (done ? '\u2B50' : '\u2606') + '</span></button>';
  }).join('');
  starTotal.textContent = '\u2B50 ' + state.stars.size + ' / ' + HABITS.length;
}

/* ---------- age band ---------- */
function bandLabel(id) {
  const b = AGE_BANDS.find((x) => x.id === id) || AGE_BANDS[1];
  return b.label + ' ' + b.range;
}

function syncAgePills() {
  document.querySelectorAll('.age-pill').forEach((p) => {
    p.setAttribute('aria-pressed', String(p.dataset.age === state.age));
  });
}

function updateTipView() {
  syncAgePills();
  const h = state.habit;
  if (!h) return;
  tipBandChip.textContent = bandLabel(state.age);
  tipText.textContent = h.tips[state.age];
}

function setAge(id) {
  if (!AGE_BANDS.some((b) => b.id === id)) return;
  if (state.age !== id) stopSpeak();
  state.age = id;
  updateTipView();
  liveStatus.textContent = 'Age band: ' + bandLabel(id);
}

/* ---------- steps ---------- */
function renderStepper() {
  stepper.innerHTML = STEP_LABELS.map((label, i) => {
    const cls = i === state.step ? 'is-current' : (i < state.step ? 'is-done' : '');
    const disabled = i > state.maxStep ? ' disabled' : '';
    return '<li class="stepper-item ' + cls + '">' +
      '<button class="stepper-btn" type="button" data-step="' + i + '"' + disabled + ' aria-current="' + (i === state.step ? 'step' : 'false') + '">' +
      '<span class="stepper-num">' + (i + 1) + '</span><span class="stepper-label">' + label + '</span></button></li>';
  }).join('');
}

function renderStep() {
  const h = state.habit;
  if (!h) return;
  STEP_SECTIONS.forEach((id, i) => { $('#' + id).hidden = i !== state.step; });
  renderStepper();
  if (state.step === 0) renderStory();
  if (state.step === 1) renderChoice();
  if (state.step === 2) updateTipView();
  if (state.step === 3) renderMission();
  liveStatus.textContent = 'Step ' + (state.step + 1) + ' of 4: ' + STEP_LABELS[state.step];
}

function goStep(n) {
  if (!state.habit) return;
  stopSpeak();
  clearMissionTimers();
  state.step = n;
  if (n > state.maxStep) state.maxStep = n;
  renderStep();
  const sec = $('#' + STEP_SECTIONS[n]);
  if (sec && sec.scrollIntoView) sec.scrollIntoView({ block: 'start', behavior: 'smooth' });
}

/* ---------- habit open / close ---------- */
function openHabit(h) {
  stopSpeak();
  clearMissionTimers();
  const idx = HABITS.findIndex((x) => x.id === h.id);
  state.habit = h;
  state.step = 0;
  state.maxStep = 0;
  state.choiceDone = false;

  habitHeadArt.innerHTML = '<svg viewBox="0 0 120 120" role="img" aria-label="' + h.iconAlt + '"><use href="#hc-' + h.id + '"></use></svg>';
  habitChip.textContent = 'Habit ' + (idx + 1) + ' of ' + HABITS.length;
  habitName.textContent = h.name;
  habitTopic.textContent = h.topic;
  habitStarBadge.hidden = !state.stars.has(h.id);

  homeView.hidden = true;
  habitView.hidden = false;
  renderStep();
  window.scrollTo(0, 0);
  liveStatus.textContent = 'Habit story: ' + h.name + ', ' + h.topic + '. Step 1 of 4: Story.';
}

function goHome() {
  stopSpeak();
  clearMissionTimers();
  state.habit = null;
  state.step = 0;
  state.maxStep = 0;
  state.choiceDone = false;
  habitView.hidden = true;
  homeView.hidden = false;
  renderHabitGrid();
  window.scrollTo(0, 0);
  liveStatus.textContent = 'Back to habits. Pick a habit story.';
}

/* ---------- story ---------- */
function renderStory() {
  const h = state.habit;
  storyBuddyImg.src = '../../img/char-' + h.buddy + '.jpg';
  storyBuddyImg.alt = h.buddyAlt;
  storyAnim.innerHTML = ANIM[h.id] || '';
  storyText.textContent = h.story;
  stopSpeak();
  storyHearBtn.textContent = '\uD83D\uDD0A Hear it';
  storyHearBtn.setAttribute('aria-pressed', 'false');
  voiceNote.textContent = canSpeak
    ? 'Uses your device\u2019s built-in voice \u2014 nothing is recorded or sent.'
    : 'Voice reading isn\u2019t available on this device \u2014 read it together!';
}

/* ---------- choose ---------- */
function renderChoice() {
  const h = state.habit;
  state.choiceOrder = shuffleIdx(h.choice.options.length);
  choiceQ.textContent = h.choice.q;
  choiceOptions.innerHTML = state.choiceOrder.map((orig, pos) =>
    '<button class="choice-btn" type="button" data-idx="' + orig + '">' +
    '<span class="choice-letter" aria-hidden="true">' + 'ABC'[pos] + '</span><span>' + h.choice.options[orig].text + '</span></button>'
  ).join('');
  choiceReplyWrap.hidden = true;
  choiceReply.textContent = '';
  toTipBtn.hidden = true;
  state.choiceDone = false;
}

function chooseOption(idx, btn) {
  const h = state.habit;
  const opt = h.choice.options[idx];
  if (!opt) return;
  choiceReply.textContent = opt.reply;
  choiceReplyWrap.hidden = false;
  if (opt.ok) {
    state.choiceDone = true;
    choiceOptions.querySelectorAll('.choice-btn').forEach((b) => {
      b.disabled = true;
      b.classList.remove('is-wrong');
    });
    btn.classList.add('is-correct');
    toTipBtn.hidden = false;
    liveStatus.textContent = opt.reply;
  } else {
    btn.classList.add('is-wrong');
    btn.disabled = true;
    toTipBtn.hidden = true;
    liveStatus.textContent = opt.reply;
  }
}

/* ---------- speech (device TTS) ---------- */
function stopSpeak() {
  if (canSpeak) {
    try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  }
  if (state.speakingBtn) {
    state.speakingBtn.textContent = '\uD83D\uDD0A Hear it';
    state.speakingBtn.setAttribute('aria-pressed', 'false');
    state.speakingBtn = null;
  }
  if (voiceNote && canSpeak) {
    voiceNote.textContent = 'Uses your device\u2019s built-in voice \u2014 nothing is recorded or sent.';
  }
}

function speak(text, btn) {
  if (!text || !btn) return;
  if (state.speakingBtn === btn) { stopSpeak(); return; }
  stopSpeak();
  if (!canSpeak) {
    if (btn === storyHearBtn) voiceNote.textContent = 'Voice reading isn\u2019t available on this device \u2014 read it together!';
    return;
  }
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 0.92;
    u.pitch = 1.06;
    const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    const en = voices.find((v) => /^en/i.test(v.lang || ''));
    if (en) u.voice = en;
    const done = () => {
      if (state.speakingBtn === btn) {
        btn.textContent = '\uD83D\uDD0A Hear it';
        btn.setAttribute('aria-pressed', 'false');
        state.speakingBtn = null;
      }
    };
    u.onend = done;
    u.onerror = done;
    state.speakingBtn = btn;
    btn.textContent = '\u23F9 Stop';
    btn.setAttribute('aria-pressed', 'true');
    if (btn === storyHearBtn) voiceNote.textContent = 'Reading aloud\u2026 tap Stop to finish.';
    window.speechSynthesis.speak(u);
  } catch (e) {
    state.speakingBtn = null;
    if (btn === storyHearBtn) voiceNote.textContent = 'Voice reading isn\u2019t available on this device \u2014 read it together.';
  }
}

/* ---------- mission ---------- */
function clearMissionTimers() {
  missionTimers.forEach((t) => { clearTimeout(t); clearInterval(t); });
  missionTimers = [];
}

function completeMission(msg) {
  missionStatus.textContent = msg;
  triedBtn.disabled = false;
  liveStatus.textContent = msg + ' Tap I tried it to earn your star.';
}

function missionTimerHTML(h) {
  return '<div class="mission-center">' +
    '<div class="timer-ring" id="timerRing" style="--p:0%"><span class="timer-face"><b class="timer-num" id="timerNum">' + h.mission.seconds + '</b><span class="timer-unit">sec</span></span></div>' +
    '<div class="mission-anim" id="missionAnim">' + ANIM.teeth + '</div>' +
    '<div class="timer-bar"><span id="timerBarFill"></span></div>' +
    '<button class="btn btn-amber big" id="missionStartBtn" type="button">' + h.mission.cta + '</button>' +
    '</div>';
}

function updateTimerUI(left, total) {
  const num = $('#timerNum'), ring = $('#timerRing'), fill = $('#timerBarFill');
  if (num) num.textContent = String(Math.max(0, left));
  const pct = Math.round(((total - left) / total) * 100);
  if (ring) ring.style.setProperty('--p', pct + '%');
  if (fill) fill.style.width = pct + '%';
}

function startTimer(seconds) {
  const startBtn = $('#missionStartBtn');
  if (!startBtn || startBtn.disabled) return;
  startBtn.disabled = true;
  startBtn.textContent = 'Brushing\u2026';
  missionStage.classList.add('is-running');
  let left = seconds;
  updateTimerUI(left, seconds);
  missionStatus.textContent = 'Brush, brush, brush\u2026';
  const iv = setInterval(() => {
    left -= 1;
    updateTimerUI(left, seconds);
    if (left <= 0) {
      clearInterval(iv);
      missionStage.classList.remove('is-running');
      startBtn.hidden = true;
      completeMission(state.habit.mission.doneMsg);
    }
  }, 1000);
  missionTimers.push(iv);
}

function startBreath(cycles) {
  const startBtn = $('#missionStartBtn');
  if (!startBtn || startBtn.disabled) return;
  startBtn.disabled = true;
  startBtn.textContent = 'Breathing\u2026';
  const circle = $('#breathCircle'), text = $('#breathText');
  let n = 0;
  const step = () => {
    if (n >= cycles) {
      circle.classList.remove('is-in', 'is-out');
      text.textContent = 'All done!';
      startBtn.hidden = true;
      completeMission(state.habit.mission.doneMsg);
      return;
    }
    circle.classList.remove('is-out');
    circle.classList.add('is-in');
    text.textContent = 'Breathe in\u2026';
    missionTimers.push(setTimeout(() => {
      circle.classList.remove('is-in');
      circle.classList.add('is-out');
      text.textContent = 'Breathe out\u2026';
      missionTimers.push(setTimeout(() => { n += 1; step(); }, 1500));
    }, 1300));
  };
  step();
}

function bindChain(h) {
  const row = $('#chainRow');
  if (!row) return;
  const btns = Array.from(row.querySelectorAll('.chain-btn'));
  let progress = 0;
  const refresh = () => {
    btns.forEach((b, i) => {
      b.disabled = i !== progress;
      b.classList.toggle('is-done', i < progress);
      b.classList.toggle('is-next', i === progress);
    });
  };
  refresh();
  row.addEventListener('click', (e) => {
    const b = e.target.closest('.chain-btn');
    if (!b || b.disabled) return;
    const i = Number(b.dataset.chain);
    if (i !== progress) return;
    progress += 1;
    refresh();
    missionStatus.textContent = h.mission.messages[i] || '';
    if (progress >= btns.length) completeMission(h.mission.doneMsg);
  });
}

function bindPick(h) {
  const grid = $('#pickGrid');
  if (!grid) return;
  const plate = $('#pickPlate');
  const total = h.mission.items.length;
  let count = 0;
  grid.addEventListener('click', (e) => {
    const b = e.target.closest('.pick-btn');
    if (!b || b.disabled) return;
    b.disabled = true;
    b.classList.add('is-picked');
    const it = h.mission.items[Number(b.dataset.pick)];
    const hint = plate.querySelector('.plate-hint');
    if (hint) hint.remove();
    const span = document.createElement('span');
    span.className = 'pick-item';
    span.setAttribute('aria-hidden', 'true');
    span.textContent = it.emoji;
    plate.appendChild(span);
    count += 1;
    missionStatus.textContent = it.label + ' added! (' + count + ' of ' + total + ')';
    if (count >= total) completeMission(h.mission.doneMsg);
  });
}

function startDance(h) {
  const startBtn = $('#missionStartBtn');
  if (!startBtn || startBtn.disabled) return;
  startBtn.disabled = true;
  startBtn.textContent = 'Dancing\u2026';
  missionStage.classList.add('is-dancing');
  const moveEl = $('#danceMove');
  const moves = h.mission.moves;
  let i = 0;
  const show = () => {
    if (i >= moves.length) {
      missionStage.classList.remove('is-dancing');
      startBtn.hidden = true;
      completeMission(h.mission.doneMsg);
      return;
    }
    moveEl.textContent = moves[i];
    moveEl.classList.remove('is-pop');
    void moveEl.offsetWidth;
    moveEl.classList.add('is-pop');
    missionStatus.textContent = 'Move ' + (i + 1) + ' of ' + moves.length + ' \u2014 ' + moves[i];
    i += 1;
    missionTimers.push(setTimeout(show, 1400));
  };
  show();
}

function renderMission() {
  const h = state.habit;
  const m = h.mission;
  clearMissionTimers();
  missionTitle.textContent = '\u2B50 ' + m.title;
  missionIntro.textContent = m.intro;
  missionStatus.textContent = '';
  triedBtn.disabled = true;
  triedBtn.hidden = false;
  triedBtn.textContent = '\u2B50 I tried it!';
  missionStage.className = 'mission-stage';

  if (m.type === 'timer') {
    missionStage.innerHTML = missionTimerHTML(h);
    $('#missionStartBtn').addEventListener('click', () => startTimer(m.seconds));
  } else if (m.type === 'breath') {
    missionStage.innerHTML =
      '<div class="mission-center">' +
      '<div class="mission-anim">' + ANIM.sleep + '</div>' +
      '<div class="breath-wrap"><div class="breath-circle" id="breathCircle"><span id="breathText">Ready?</span></div></div>' +
      '<button class="btn btn-amber big" id="missionStartBtn" type="button">' + m.cta + '</button>' +
      '</div>';
    $('#missionStartBtn').addEventListener('click', () => startBreath(m.cycles));
  } else if (m.type === 'chain') {
    missionStage.innerHTML =
      '<div class="chain-row" id="chainRow">' +
      m.steps.map((label, i) =>
        '<button class="chain-btn" type="button" data-chain="' + i + '" disabled>' +
        '<span class="chain-emoji" aria-hidden="true">' + m.emojis[i] + '</span><span>' + label + '</span></button>'
      ).join('') +
      '</div>' +
      '<div class="mission-anim" style="margin-top:10px">' + ANIM.candy + '</div>';
    bindChain(h);
  } else if (m.type === 'pick') {
    missionStage.innerHTML =
      '<div class="pick-stage">' +
      '<div class="pick-plate" id="pickPlate"><span class="plate-hint">Tap a card to add it!</span></div>' +
      '<div class="pick-grid" id="pickGrid">' +
      m.items.map((it, i) =>
        '<button class="pick-btn" type="button" data-pick="' + i + '"><span class="pick-emoji" aria-hidden="true">' + it.emoji + '</span><span>' + it.label + '</span></button>'
      ).join('') +
      '</div></div>';
    bindPick(h);
  } else if (m.type === 'dance') {
    missionStage.innerHTML =
      '<div class="mission-center">' +
      '<div class="mission-anim">' + ANIM.move + '</div>' +
      '<div class="dance-move" id="danceMove">Ready?</div>' +
      '<button class="btn btn-amber big" id="missionStartBtn" type="button">' + m.cta + '</button>' +
      '</div>';
    $('#missionStartBtn').addEventListener('click', () => startDance(h));
  }
  liveStatus.textContent = 'Mini mission: ' + m.title + '. ' + m.intro;
}

/* ---------- celebration ---------- */
function openCelebrate() {
  const h = state.habit;
  if (!h) return;
  stopSpeak();
  celebrateBuddy.src = '../../img/char-' + h.buddy + '.jpg';
  celebrateBuddy.alt = h.buddyAlt + ', celebrating';
  celebrateTitle.textContent = '\u2B50 ' + h.name + '!';
  celebrateLine.textContent = h.buddyName + ' is so proud of you! You tried: ' + h.mission.title + '.';
  celebrateTotal.textContent = 'Habit stars: ' + state.stars.size + ' / ' + HABITS.length;
  habitStarBadge.hidden = !state.stars.has(h.id);
  if (typeof celebrateDialog.showModal === 'function') {
    if (!celebrateDialog.open) celebrateDialog.showModal();
  } else {
    celebrateDialog.setAttribute('open', '');
  }
  liveStatus.textContent = 'Habit star earned! ' + h.name + '. Habit stars: ' + state.stars.size + ' of ' + HABITS.length + '.';
}

function closeCelebrate() {
  if (typeof celebrateDialog.close === 'function' && celebrateDialog.open) celebrateDialog.close();
  else celebrateDialog.removeAttribute('open');
}

/* ---------- events ---------- */
document.addEventListener('click', (e) => {
  const pill = e.target.closest ? e.target.closest('.age-pill') : null;
  if (pill) setAge(pill.dataset.age);
});

habitGrid.addEventListener('click', (e) => {
  const card = e.target.closest('.habit-card');
  if (!card) return;
  const h = HABITS.find((x) => x.id === card.dataset.habit);
  if (h) openHabit(h);
});

$('#backHomeBtn').addEventListener('click', goHome);
$('#toChooseBtn').addEventListener('click', () => goStep(1));
$('#toTipBtn').addEventListener('click', () => goStep(2));
$('#toMissionBtn').addEventListener('click', () => goStep(3));
storyHearBtn.addEventListener('click', () => speak(storyText.textContent, storyHearBtn));
tipHearBtn.addEventListener('click', () => speak(tipText.textContent, tipHearBtn));

stepper.addEventListener('click', (e) => {
  const btn = e.target.closest('.stepper-btn');
  if (!btn || btn.disabled) return;
  goStep(Number(btn.dataset.step));
});

choiceOptions.addEventListener('click', (e) => {
  const btn = e.target.closest('.choice-btn');
  if (!btn || btn.disabled) return;
  chooseOption(Number(btn.dataset.idx), btn);
});

triedBtn.addEventListener('click', () => {
  const h = state.habit;
  if (!h || triedBtn.disabled) return;
  clearMissionTimers();
  state.stars.add(h.id);
  saveStars();
  renderHabitGrid();
  habitStarBadge.hidden = false;
  triedBtn.disabled = true;
  triedBtn.textContent = '\u2B50 Star earned!';
  openCelebrate();
});

resetBtn.addEventListener('click', () => {
  state.stars.clear();
  saveStars();
  renderHabitGrid();
  resetNote.textContent = 'Habit stars reset on this device.';
  liveStatus.textContent = 'Habit stars reset on this device.';
});

$('#celebrateBackBtn').addEventListener('click', () => { closeCelebrate(); goHome(); });
$('#celebrateCloseBtn').addEventListener('click', closeCelebrate);
$('#celebrateClose').addEventListener('click', closeCelebrate);

window.addEventListener('pagehide', () => {
  clearMissionTimers();
  stopSpeak();
});

/* ---------- init ---------- */
buildAgeGrids();
state.stars = new Set(loadStars());
syncAgePills();
renderHabitGrid();
