/* ============================================================
   EGGMONG · Magic Camera — Why World
   Scripted, on-device demo guide (no AI vision, no upload, no external calls).
   ============================================================ */
'use strict';

const AGE_BANDS = [
  { id: 'baby', label: 'BABY', range: '2\u20134' },
  { id: 'kids', label: 'KIDS', range: '4\u20136' },
  { id: 'junior', label: 'JUNIOR', range: '6\u20138' },
  { id: 'explorer', label: 'EXPLORER', range: '8\u201312' }
];

const SCENES = [
  { id: 'leaf', name: 'Leaf', scene: 'sc-leaf', journey: 'leaf', alt: 'A bright green leaf with veins and little dewdrops' },
  { id: 'apple', name: 'Apple', scene: 'sc-apple', journey: 'apple', alt: 'A shiny red apple with a green leaf' },
  { id: 'car', name: 'Toy Car', scene: 'sc-car', journey: 'car', alt: 'A bright red toy car with round wheels' },
  { id: 'rainbow', name: 'Rainbow', scene: 'sc-rainbow', journey: 'rainbow', alt: 'A colorful rainbow arching between two fluffy clouds' },
  { id: 'drop', name: 'Raindrop', scene: 'sc-drop', journey: 'drop', alt: 'A big blue raindrop falling from a cloud with a splash' },
  { id: 'ant', name: 'Ant', scene: 'sc-ant', journey: 'ant', alt: 'A cute dark ant with six legs and two antennae on grass' }
];

const CATEGORIES = [
  { id: 'plant', label: 'Plant / Leaf', emoji: '\uD83C\uDF3F', journey: 'photo-plant' },
  { id: 'food', label: 'Food', emoji: '\uD83C\uDF4E', journey: 'photo-food' },
  { id: 'toy', label: 'Toy', emoji: '\uD83E\uDDF8', journey: 'photo-toy' },
  { id: 'animal', label: 'Animal / Bug', emoji: '\uD83D\uDC1E', journey: 'photo-animal' },
  { id: 'sky', label: 'Sky / Weather', emoji: '\u2601\uFE0F', journey: 'photo-sky' },
  { id: 'everyday', label: 'Everyday Thing', emoji: '\uD83D\uDD0E', journey: 'photo-everyday' }
];

const JOURNEYS = {
  /* ---------- 6 sample-picture journeys ---------- */
  leaf: {
    name: 'Leaf',
    scene: 'sc-leaf',
    alt: 'A bright green leaf with veins and little dewdrops',
    sub: 'A little green leaf with lines, edges, and dewdrops.',
    word: { term: 'vein', meaning: 'a tiny tube inside a leaf that carries water and food.' },
    observe: [
      { emoji: '\uD83D\uDD0D', title: 'Edges', text: 'Look at the edge of the leaf. Is it smooth, bumpy, or wavy?' },
      { emoji: '\uD83C\uDF3F', title: 'Lines', text: 'See the tiny lines? They branch out from the middle like little roads.' },
      { emoji: '\uD83D\uDCA7', title: 'Dewdrop', text: 'A shiny drop of water sits on the leaf and catches the light.' }
    ],
    think: {
      q: 'Why do you think a leaf has lines on it?',
      options: [
        { text: 'To carry water and food around the leaf', reply: 'Yes! Smart thinking. Those lines are like tiny highways for water and food.' },
        { text: 'To look pretty for the bugs', reply: 'What a lovely idea! Leaves do look pretty. Let\u2019s find out what the lines really do.' },
        { text: 'To help it run fast', reply: 'Haha, a zooming leaf would be fun! Let\u2019s discover the real job of those lines.' }
      ]
    },
    explain: {
      baby: 'A leaf is a little green food kitchen. The sun helps the leaf make food. The lines carry water, like tiny straws!',
      kids: 'Leaves make food from sunlight, air, and water. The lines you see are veins \u2014 tiny tube highways that carry water and food all around the leaf.',
      junior: 'Inside a leaf, tiny veins carry water up from the roots and send sugar out to the rest of the plant. Using sunlight, leaves turn air and water into food \u2014 that is called photosynthesis.',
      explorer: 'Leaves are solar-powered factories. Veins carry water in and sugar out, like roads in a city. In photosynthesis, leaf cells use sunlight to turn carbon dioxide and water into sugar and oxygen.'
    },
    quiz: [
      { q: 'What do leaves use to make food?', options: ['Sunlight, water, and air', 'Candlelight only', 'Sand and rocks'], answer: 0 },
      { q: 'What are the lines inside a leaf called?', options: ['Veins', 'Strings', 'Roads'], answer: 0 },
      { q: 'Which gas do leaves give us to breathe?', options: ['Oxygen', 'Smoke', 'Sand'], answer: 0 }
    ]
  },

  apple: {
    name: 'Apple',
    scene: 'sc-apple',
    alt: 'A shiny red apple with a green leaf',
    sub: 'A shiny red apple with a stem and a leaf.',
    word: { term: 'blossom', meaning: 'the flower on a fruit tree that turns into a fruit.' },
    observe: [
      { emoji: '\uD83C\uDF4E', title: 'Shape', text: 'Round and smooth, with a little dip at the top.' },
      { emoji: '\u2728', title: 'Shine', text: 'The red skin shines when light bounces off it.' },
      { emoji: '\uD83C\uDF43', title: 'Stem and leaf', text: 'A little brown stem and a green leaf sit on top.' }
    ],
    think: {
      q: 'Where does an apple get its sweet taste?',
      options: [
        { text: 'From the tree, using sunshine and water', reply: 'Yes! The tree makes sugar with sunshine and water, and stores it in the fruit.' },
        { text: 'From sugar added in a factory', reply: 'Good guess! Apples are sweet even before they are picked. Let\u2019s see how the tree does it.' },
        { text: 'From its bright red color', reply: 'What a colorful idea! Let\u2019s find out where the sweetness really comes from.' }
      ]
    },
    explain: {
      baby: 'An apple is a yummy fruit. It grows on a tree. The tree makes it sweet with sunshine and rain!',
      kids: 'An apple grows on a tree from a flower. The tree turns sunlight, water, and air into sweet juice inside the apple.',
      junior: 'Apples grow on trees from blossoms. The tree uses sunlight to make sugar, which is stored in the fruit \u2014 that is why apples taste sweet.',
      explorer: 'Apples form from tree blossoms after pollination. Photosynthesis lets the tree make sugars from sunlight, water, and carbon dioxide, and it packs those sugars into the fruit to attract animals \u2014 which helps spread the seeds.'
    },
    quiz: [
      { q: 'Where does an apple grow?', options: ['On a tree', 'In the sand', 'Under water'], answer: 0 },
      { q: 'What makes an apple sweet?', options: ['Sugar made by the tree', 'Red paint', 'Cold wind'], answer: 0 },
      { q: 'What is hidden inside an apple?', options: ['Seeds', 'Coins', 'Pebbles'], answer: 0 }
    ]
  },

  car: {
    name: 'Toy Car',
    scene: 'sc-car',
    alt: 'A bright red toy car with round wheels',
    sub: 'A bright red toy car with round wheels and shiny windows.',
    word: { term: 'wheel', meaning: 'a round part that turns so things can roll.' },
    observe: [
      { emoji: '\uD83D\uDEDE', title: 'Wheels', text: 'Count them! Four round wheels touch the ground.' },
      { emoji: '\uD83E\uDE9F', title: 'Windows', text: 'Light blue windows let you peek inside.' },
      { emoji: '\uD83D\uDCA8', title: 'Motion lines', text: 'The little lines behind the car show it can zoom!' }
    ],
    think: {
      q: 'How does a toy car roll so fast?',
      options: [
        { text: 'Its round wheels spin', reply: 'Yes! Round wheels turn easily, so the car rolls along.' },
        { text: 'It has tiny invisible feet', reply: 'Haha, imagine a car with running shoes! Let\u2019s check what really makes it roll.' },
        { text: 'It slides on ice', reply: 'Fun idea! A toy car can roll on a table too. Let\u2019s find out why.' }
      ]
    },
    explain: {
      baby: 'Vroom! A toy car has round wheels. Wheels roll round and round. Push it, and away it goes!',
      kids: 'A toy car moves when its wheels turn. Round wheels roll easily because only a tiny bit of the wheel touches the ground at a time.',
      junior: 'When you push a toy car, your push gives it energy. The wheels spin and grip the floor, turning a push into rolling motion. Round wheels meet the ground in just one small spot, so they roll with less friction.',
      explorer: 'A push gives the car kinetic energy. Round wheels reduce rolling resistance and convert forward motion into rotation. Friction between the wheels and the floor gives grip, while friction and air drag slowly slow the car down.'
    },
    quiz: [
      { q: 'Which part helps a toy car roll?', options: ['Wheels', 'Windows', 'Headlights'], answer: 0 },
      { q: 'Which shape rolls best?', options: ['Round', 'Square', 'Triangle'], answer: 0 },
      { q: 'What makes a toy car start moving?', options: ['A push', 'A nap', 'Its color'], answer: 0 }
    ]
  },

  rainbow: {
    name: 'Rainbow',
    scene: 'sc-rainbow',
    alt: 'A colorful rainbow arching between two fluffy clouds',
    sub: 'A colorful arch of light after the rain.',
    word: { term: 'refract', meaning: 'to bend light as it passes from one thing into another.' },
    observe: [
      { emoji: '\uD83C\uDF08', title: 'Colors', text: 'Count the colors: red, orange, yellow, green, blue, purple.' },
      { emoji: '\u2601\uFE0F', title: 'Clouds', text: 'Puffy clouds sit at both ends of the arch.' },
      { emoji: '\u2600\uFE0F', title: 'Sun', text: 'The sun is peeking out \u2014 rainbows love sunshine after rain.' }
    ],
    think: {
      q: 'Where do a rainbow\u2019s colors come from?',
      options: [
        { text: 'From sunlight, split by tiny raindrops', reply: 'Yes! Sunlight is made of many colors, and raindrops bend it apart.' },
        { text: 'From paint in the sky', reply: 'A sky full of paint would be messy! Let\u2019s see where the colors really come from.' },
        { text: 'From a giant crayon', reply: 'What a fun idea! Let\u2019s find out how the sky makes a rainbow.' }
      ]
    },
    explain: {
      baby: 'After the rain, the sun shines on tiny drops of water. The drops split the light into pretty colors \u2014 a rainbow!',
      kids: 'Sunlight looks white, but it is made of many colors. Tiny raindrops bend the light and split it apart into red, orange, yellow, green, blue, and purple.',
      junior: 'Raindrops act like tiny prisms. Sunlight enters a drop, bends, reflects off the back, and bends again as it leaves. Each color bends a little differently, so the colors fan out into an arc.',
      explorer: 'Sunlight refracts when it enters raindrops, reflects inside, and refracts again on the way out. Each wavelength bends at a slightly different angle \u2014 that is dispersion \u2014 creating the spectrum. You see a rainbow when the sun is behind you and rain is in front of you.'
    },
    quiz: [
      { q: 'What do raindrops do to sunlight?', options: ['Split it into colors', 'Paint it black', 'Eat it'], answer: 0 },
      { q: 'When can you often see a rainbow?', options: ['After rain, when the sun shines', 'At midnight with no moon', 'In a dark closet'], answer: 0 },
      { q: 'Which color is on the outside of a rainbow?', options: ['Red', 'Purple', 'Green'], answer: 0 }
    ]
  },

  drop: {
    name: 'Raindrop',
    scene: 'sc-drop',
    alt: 'A big blue raindrop falling from a cloud with a splash',
    sub: 'A tiny drop of water falling from a cloud.',
    word: { term: 'water cycle', meaning: 'the journey water takes from the ground, up to the clouds, and back down as rain.' },
    observe: [
      { emoji: '\uD83D\uDCA7', title: 'Shape', text: 'Round at the bottom with a pointy top \u2014 like a tiny water balloon.' },
      { emoji: '\u2728', title: 'Shine', text: 'Light passes through the clear drop and makes a bright streak.' },
      { emoji: '\uD83C\uDF27\uFE0F', title: 'Splash', text: 'When a drop lands, it makes ripples that spread out in rings.' }
    ],
    think: {
      q: 'Where does rain come from?',
      options: [
        { text: 'Water that rises into clouds and falls back down', reply: 'Yes! Water travels up to the clouds and comes back down as rain.' },
        { text: 'Clouds crying like people', reply: 'Sweet idea! Clouds are actually made of tiny water drops. Let\u2019s find out how they form.' },
        { text: 'The sun drops water', reply: 'The sun does help! But in a different way. Let\u2019s discover its trick.' }
      ]
    },
    explain: {
      baby: 'A raindrop is a tiny bit of water. Water falls from the clouds to give the earth a big drink!',
      kids: 'Water on the ground warms up and rises as invisible vapor. Up high it gets cold and turns into tiny drops in a cloud. When there are too many drops, they fall as rain!',
      junior: 'Raindrops form when water vapor cools high in the sky and condenses around tiny dust specks. Millions of tiny drops join together, get heavy, and fall. Then water travels back to rivers, soil, and plants \u2014 that is the water cycle.',
      explorer: 'Water evaporates from surfaces, rises, and cools; condensation forms cloud droplets around tiny particles. These droplets collide and merge until gravity pulls them down as rain. A falling raindrop is squashed into a rounded, bun-like shape \u2014 not a teardrop.'
    },
    quiz: [
      { q: 'What is a raindrop made of?', options: ['Water', 'Sugar', 'Sand'], answer: 0 },
      { q: 'Where do rain clouds come from?', options: ['Cooled water vapor', 'Smoke from cars', 'Trees'], answer: 0 },
      { q: 'What is water falling from clouds called?', options: ['Rain', 'Wind', 'Light'], answer: 0 }
    ]
  },

  ant: {
    name: 'Ant',
    scene: 'sc-ant',
    alt: 'A cute dark ant with six legs and two antennae on grass',
    sub: 'A tiny busy insect with six legs and two antennae.',
    word: { term: 'colony', meaning: 'a big group of insects that live and work together.' },
    observe: [
      { emoji: '\uD83E\uDDB5', title: 'Legs', text: 'Count them! An ant has six legs \u2014 three on each side.' },
      { emoji: '\uD83D\uDCE1', title: 'Antennae', text: 'Two feelers on its head wiggle to smell and feel the way.' },
      { emoji: '\uD83C\uDF43', title: 'Home', text: 'Ants live on the ground, under leaves, and in tunnels.' }
    ],
    think: {
      q: 'Why do you think ants work in teams?',
      options: [
        { text: 'Teamwork helps them find food and stay safe', reply: 'Yes! Working together, ants can do big things.' },
        { text: 'Because they like to dance together', reply: 'Ants marching in a line is a bit like a dance! Let\u2019s find out why they team up.' },
        { text: 'Because they are afraid of the dark', reply: 'Good guess! Ants live in dark tunnels happily. Let\u2019s see why teamwork matters.' }
      ]
    },
    explain: {
      baby: 'Ants are tiny and very busy! They have six little legs and feel things with their antennae. They work together to find food!',
      kids: 'Ants live in big groups called colonies. They work together: some find food, some care for babies, and they smell trails to know where to go.',
      junior: 'Ants are insects with six legs and three body parts: head, middle, and abdomen. They leave invisible smell trails called pheromones for each other. Each ant has a job in the colony.',
      explorer: 'Ants communicate with pheromone trails that fade over time, creating flexible paths to food. A colony works together like one superorganism to gather resources, raise young, and protect the queen.'
    },
    quiz: [
      { q: 'How many legs does an ant have?', options: ['Six', 'Eight', 'Four'], answer: 0 },
      { q: 'What do ants use to follow each other?', options: ['Smell trails', 'Paint', 'Music'], answer: 0 },
      { q: 'Where do ants live?', options: ['In a colony', 'Alone on clouds', 'Inside rocks only'], answer: 0 }
    ]
  },

  /* ---------- 6 own-photo category journeys ---------- */
  'photo-plant': {
    name: 'Plant or Leaf',
    sub: 'Let\u2019s explore your plant or leaf photo like a scientist.',
    word: { term: 'photosynthesis', meaning: 'how plants turn sunlight, water, and air into food.' },
    observe: [
      { emoji: '\uD83D\uDD0D', title: 'Shape and edges', text: 'Look at your photo. Are the edges smooth, bumpy, or wavy?' },
      { emoji: '\uD83C\uDF3F', title: 'Lines and spots', text: 'Find any lines, veins, spots, or tiny hairs you can see.' },
      { emoji: '\u2600\uFE0F', title: 'Light', text: 'Which side of the plant is facing the light?' }
    ],
    think: {
      q: 'What do you think a plant needs to grow?',
      options: [
        { text: 'Sunlight, water, and air', reply: 'Yes! Plants use sunlight, water, and air to make their own food.' },
        { text: 'Only candy and cookies', reply: 'Haha, a candy garden would be sweet! Let\u2019s find out what plants really need.' },
        { text: 'Only a cozy blanket', reply: 'Cozy plants sound nice! Let\u2019s discover the real recipe for growing.' }
      ]
    },
    explain: {
      baby: 'Plants are living friends. They drink water and soak up sunshine to grow big and strong!',
      kids: 'Plants use sunlight, water, and air to make their own food. Roots drink water from the soil, and leaves catch sunshine.',
      junior: 'Plants make food in their leaves through photosynthesis. Roots take in water and minerals, stems carry them up, and sunlight powers the food factory.',
      explorer: 'Plants convert light energy into chemical energy through photosynthesis, using water from roots and carbon dioxide from air, and they release oxygen. Veins called xylem and phloem transport water up and sugars down.'
    },
    quiz: [
      { q: 'What do plants need to make food?', options: ['Sunlight, water, and air', 'A dark cave', 'Only candy'], answer: 0 },
      { q: 'Which part of a plant usually takes in water?', options: ['Roots', 'Petals', 'Leaves'], answer: 0 },
      { q: 'What do plants release that we breathe?', options: ['Oxygen', 'Smoke', 'Paint'], answer: 0 }
    ]
  },

  'photo-food': {
    name: 'Food',
    sub: 'Let\u2019s explore your food photo like a scientist.',
    word: { term: 'nutrient', meaning: 'something in food that your body needs to work and grow.' },
    observe: [
      { emoji: '\uD83C\uDFA8', title: 'Color and shape', text: 'What colors and shapes do you see in your food?' },
      { emoji: '\uD83D\uDE0B', title: 'Size', text: 'Is it a big bite, a small bite, or a whole meal?' },
      { emoji: '\uD83D\uDCA7', title: 'Texture', text: 'Does it look crunchy, soft, juicy, or squishy?' }
    ],
    think: {
      q: 'Why does your body need food?',
      options: [
        { text: 'For energy to play and grow', reply: 'Yes! Food gives your body energy and helps it grow.' },
        { text: 'Only to make us sleepy', reply: 'Haha, some meals do make us cozy! But food does even more. Let\u2019s check.' },
        { text: 'Food is just for fun', reply: 'Food is fun! It also has an important job. Let\u2019s find out what it is.' }
      ]
    },
    explain: {
      baby: 'Food gives you energy to play and grow. Yummy food helps you feel strong!',
      kids: 'Your body uses food for energy, to grow, and to stay healthy. Different foods do different jobs \u2014 fruits and veggies, grains, protein, and water all help.',
      junior: 'Food gives your body energy. Nutrients help build muscles, strong bones, and a healthy brain. Eating many colors keeps your body happy.',
      explorer: 'Digestion breaks food into nutrients: carbohydrates and fats supply energy, proteins build and repair tissues, and vitamins and minerals support body systems. A balanced mix of whole foods supports growth and health.'
    },
    quiz: [
      { q: 'What does food give your body?', options: ['Energy to play and grow', 'Nothing at all', 'Only sleep'], answer: 0 },
      { q: 'Which food group helps build strong muscles?', options: ['Protein', 'Paper', 'Sand'], answer: 0 },
      { q: 'What makes a meal balanced?', options: ['Many kinds of food', 'Only sweets', 'Only one color'], answer: 0 }
    ]
  },

  'photo-toy': {
    name: 'Toy',
    sub: 'Let\u2019s explore your toy photo like a scientist.',
    word: { term: 'material', meaning: 'the stuff something is made of, like wood, plastic, or fabric.' },
    observe: [
      { emoji: '\uD83D\uDD0D', title: 'Shape', text: 'What shape is your toy? Does it have wheels, handles, or buttons?' },
      { emoji: '\uD83C\uDFA8', title: 'Color', text: 'What colors and patterns can you find on it?' },
      { emoji: '\uD83D\uDD90\uFE0F', title: 'Feel', text: 'Does it look hard, soft, bendy, or smooth?' }
    ],
    think: {
      q: 'What do you think makes a toy fun to play with?',
      options: [
        { text: 'You can push, pull, spin, or build with it', reply: 'Yes! Toys are made to move and play in lots of ways.' },
        { text: 'It is very, very quiet', reply: 'Quiet toys can be cozy! Let\u2019s see what makes toys fun.' },
        { text: 'It is too heavy to lift', reply: 'Haha, a giant toy! Let\u2019s think about what really makes a toy fun.' }
      ]
    },
    explain: {
      baby: 'A toy is made to play! You can push, pull, spin, or hug your toy.',
      kids: 'Toys are made from materials like wood, plastic, or fabric. Each material feels different and is good for different kinds of play.',
      junior: 'Engineers design toys so they are safe, sturdy, and fun. Shapes, wheels, and moving parts use simple machines like wheels, axles, and levers.',
      explorer: 'Toys combine materials science and simple machines. Wheels and axles reduce friction, levers multiply force, and springs store elastic energy. Designers also test for safety \u2014 smooth edges, sturdy joints, and safe materials.'
    },
    quiz: [
      { q: 'What simple machine is a wheel part of?', options: ['Wheel and axle', 'A magnet', 'A mirror'], answer: 0 },
      { q: 'What might a toy be made of?', options: ['Wood, plastic, or fabric', 'Only clouds', 'Only water'], answer: 0 },
      { q: 'Why do designers test toys?', options: ['To make sure they are safe and sturdy', 'To make them smell nice', 'To make them disappear'], answer: 0 }
    ]
  },

  'photo-animal': {
    name: 'Animal or Bug',
    sub: 'Let\u2019s explore your animal or bug photo like a scientist.',
    word: { term: 'insect', meaning: 'a small animal with six legs and three body parts.' },
    observe: [
      { emoji: '\uD83E\uDDB5', title: 'Legs', text: 'Can you count the legs? Six legs means it is an insect!' },
      { emoji: '\uD83D\uDC40', title: 'Eyes and feelers', text: 'Look for eyes, antennae, wings, or a shell.' },
      { emoji: '\uD83D\uDC3E', title: 'Where it lives', text: 'Is it on a leaf, on the ground, in the air, or in water?' }
    ],
    think: {
      q: 'Why do you think bugs have so many legs?',
      options: [
        { text: 'Legs help them walk, climb, and grip', reply: 'Yes! Legs are great for moving in lots of places.' },
        { text: 'They use them to wave hello', reply: 'A waving bug would be cute! Let\u2019s find out what legs are really for.' },
        { text: 'They collect them like stickers', reply: 'Haha, a sticker collection of legs! Let\u2019s see why bugs need them.' }
      ]
    },
    explain: {
      baby: 'Bugs are tiny animals with six legs. They crawl, fly, and wiggle. Be gentle when you look!',
      kids: 'Insects have six legs and three body parts. Spiders have eight legs. Bugs use legs for walking, climbing, and feeling their way.',
      junior: 'Insects\u2019 six legs help them walk, climb, and grip. Their antennae smell and feel the world, and many have wings for flying. Every bug has a special job in nature.',
      explorer: 'Arthropods have jointed legs and an exoskeleton. Insects carry six legs and three body sections: head, thorax, and abdomen. Legs and antennae are packed with sensors that detect touch and chemicals, and many species pollinate plants.'
    },
    quiz: [
      { q: 'How many legs does an insect have?', options: ['Six', 'Ten', 'Four'], answer: 0 },
      { q: 'How many legs does a spider have?', options: ['Eight', 'Six', 'Two'], answer: 0 },
      { q: 'What do antennae help bugs do?', options: ['Smell and feel', 'Dance only', 'Sleep'], answer: 0 }
    ]
  },

  'photo-sky': {
    name: 'Sky or Weather',
    sub: 'Let\u2019s explore your sky or weather photo like a scientist.',
    word: { term: 'evaporation', meaning: 'when water heats up and turns into invisible vapor that rises.' },
    observe: [
      { emoji: '\u2601\uFE0F', title: 'Clouds', text: 'What shapes do the clouds make? Are they fluffy or flat?' },
      { emoji: '\u2600\uFE0F', title: 'Light', text: 'Is the sky bright, blue, pink, or gray? Where is the light coming from?' },
      { emoji: '\uD83C\uDF2C\uFE0F', title: 'Wind', text: 'Do the clouds look still, or do they seem to be moving?' }
    ],
    think: {
      q: 'Where do clouds come from?',
      options: [
        { text: 'From water vapor that rises and cools in the sky', reply: 'Yes! Water rises as invisible vapor, cools, and forms clouds.' },
        { text: 'From giant balls of cotton', reply: 'Fluffy clouds do look like cotton! Let\u2019s find out what they are really made of.' },
        { text: 'From far-away mountains', reply: 'Good guess! Let\u2019s see where clouds really come from.' }
      ]
    },
    explain: {
      baby: 'The sky is full of surprises! Clouds are made of tiny water drops. Sometimes they drop rain to give plants a drink.',
      kids: 'The sun heats water on the ground, and the water turns into invisible vapor and floats up. High in the sky it cools and forms clouds. When drops get heavy, rain falls!',
      junior: 'This is the water cycle: evaporation, condensation, and precipitation. The sun powers it, and wind moves clouds and weather around the planet.',
      explorer: 'Solar energy evaporates water into vapor, which rises, cools, and condenses on tiny particles to form cloud droplets. Droplets merge until they fall as precipitation, returning water to rivers, soil, and oceans. Air pressure and temperature drive wind patterns.'
    },
    quiz: [
      { q: 'What are clouds made of?', options: ['Tiny water drops', 'Cotton candy', 'Rocks'], answer: 0 },
      { q: 'What makes water evaporate and rise?', options: ['The sun\u2019s heat', 'A blanket', 'The moon'], answer: 0 },
      { q: 'What is falling water called?', options: ['Precipitation', 'Rocks', 'Leaves'], answer: 0 }
    ]
  },

  'photo-everyday': {
    name: 'Everyday Thing',
    sub: 'Let\u2019s explore your everyday thing photo like a scientist.',
    word: { term: 'property', meaning: 'something about a material, like being hard, soft, shiny, or bendy.' },
    observe: [
      { emoji: '\uD83D\uDD0D', title: 'Shape and size', text: 'What shape is it? Is it big, small, long, or round?' },
      { emoji: '\uD83D\uDD90\uFE0F', title: 'Hard or soft', text: 'Does it look hard, soft, bendy, or squishy?' },
      { emoji: '\u2728', title: 'Surface', text: 'Does it shine or look see-through? Is it heavy or light?' }
    ],
    think: {
      q: 'What do you think it is made of?',
      options: [
        { text: 'A material chosen for the job it does', reply: 'Yes! People pick materials that work best for each thing.' },
        { text: 'It is made of magic', reply: 'Magic would be fun! Let\u2019s look at the real materials people use.' },
        { text: 'It is made of clouds', reply: 'A cloud chair would be bouncy! Let\u2019s discover what everyday things are made of.' }
      ]
    },
    explain: {
      baby: 'Everything around you is made of something! Wood, metal, plastic, and glass are materials you can see and touch.',
      kids: 'Materials have different jobs. Glass is clear, metal is strong, wood comes from trees, and rubber is bendy. We choose the best material for each thing.',
      junior: 'People pick materials by their properties: strength, weight, flexibility, and whether they let light or electricity through. That is engineering \u2014 choosing the right stuff for the job.',
      explorer: 'Materials are chosen for their physical properties: density, strength, hardness, conductivity, and transparency. Natural materials like wood and cotton come from living things; synthetic materials like plastic and steel are made by people to fit specific needs.'
    },
    quiz: [
      { q: 'Where does wood come from?', options: ['Trees', 'Rocks', 'Glass'], answer: 0 },
      { q: 'Which material is clear and see-through?', options: ['Glass', 'Rubber', 'Wood'], answer: 0 },
      { q: 'Why do we pick different materials?', options: ['For different jobs and properties', 'To be confusing', 'By accident'], answer: 0 }
    ]
  }
};

const STEP_LABELS = ['Observe', 'Think', 'Learn', 'Hear it', 'Quiz'];
const STEP_SECTIONS = ['stepObserve', 'stepThink', 'stepLearn', 'stepHear', 'stepQuiz'];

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
  journey: null,
  photoMode: false,
  photoURL: null,
  step: 0,
  maxStep: 0,
  quizIndex: 0,
  quizStars: 0,
  quizLocked: false,
  speaking: false,
  thinkOrder: [],
  quizOrders: []
};

/* ---------- element refs ---------- */
const homeView = $('#homeView');
const journeyView = $('#journeyView');
const sceneGrid = $('#sceneGrid');
const catGrid = $('#catGrid');
const photoInput = $('#photoInput');
const photoBtn = $('#photoBtn');
const photoPreviewWrap = $('#photoPreviewWrap');
const photoImg = $('#photoImg');
const clearPhotoBtn = $('#clearPhotoBtn');
const liveStatus = $('#liveStatus');
const journeyArt = $('#journeyArt');
const journeyChip = $('#journeyChip');
const journeyTitle = $('#journeyTitle');
const journeySub = $('#journeySub');
const journeyPhotoNote = $('#journeyPhotoNote');
const stepper = $('#stepper');
const observeList = $('#observeList');
const thinkQ = $('#thinkQ');
const thinkOptions = $('#thinkOptions');
const thinkReplyWrap = $('#thinkReplyWrap');
const thinkReply = $('#thinkReply');
const thinkHint = $('#thinkHint');
const learnBandChip = $('#learnBandChip');
const learnText = $('#learnText');
const learnWord = $('#learnWord');
const hearBandChip = $('#hearBandChip');
const hearText = $('#hearText');
const hearBtn = $('#hearBtn');
const voiceNote = $('#voiceNote');
const quizCount = $('#quizCount');
const quizStars = $('#quizStars');
const quizProgress = $('#quizProgress');
const quizQ = $('#quizQ');
const quizOptions = $('#quizOptions');
const quizFeedback = $('#quizFeedback');
const quizNextBtn = $('#quizNextBtn');
const celebrateDialog = $('#celebrateDialog');
const celebrateStars = $('#celebrateStars');
const celebrateLine = $('#celebrateLine');

const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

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

function buildSceneGrid() {
  sceneGrid.innerHTML = SCENES.map((s) =>
    '<button class="scene-card" type="button" data-journey="' + s.journey + '">' +
    '<span class="scene-thumb"><svg viewBox="0 0 320 220" role="img" aria-label="' + s.alt + '"><use href="#' + s.scene + '"></use></svg></span>' +
    '<span class="scene-name">' + s.name + '</span>' +
    '<span class="scene-go">Explore \u2192</span></button>'
  ).join('');
}

function buildCatGrid() {
  catGrid.innerHTML = CATEGORIES.map((c) =>
    '<button class="cat-btn" type="button" data-cat="' + c.id + '">' +
    '<span class="cat-emoji" aria-hidden="true">' + c.emoji + '</span><span>' + c.label + '</span></button>'
  ).join('');
}

/* ---------- age band ---------- */
function bandLabel(id) {
  const b = AGE_BANDS.find((x) => x.id === id) || AGE_BANDS[1];
  return b.label + ' ' + b.range;
}

function updateAgeViews() {
  document.querySelectorAll('.age-pill').forEach((p) => {
    p.setAttribute('aria-pressed', String(p.dataset.age === state.age));
  });
  if (!state.journey) return;
  const j = state.journey;
  const label = bandLabel(state.age);
  learnBandChip.textContent = label;
  hearBandChip.textContent = label;
  learnText.textContent = j.explain[state.age];
  hearText.textContent = j.explain[state.age];
  learnWord.hidden = state.age === 'baby';
  learnWord.innerHTML = '<strong>Word power:</strong> ' + j.word.term + ' \u2014 ' + j.word.meaning;
}

function setAge(id) {
  if (!AGE_BANDS.some((b) => b.id === id)) return;
  state.age = id;
  updateAgeViews();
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
  const j = state.journey;
  if (!j) return;
  STEP_SECTIONS.forEach((id, i) => { $('#' + id).hidden = i !== state.step; });
  renderStepper();
  if (state.step === 0) renderObserve();
  if (state.step === 1) renderThink();
  if (state.step === 2) updateAgeViews();
  if (state.step === 3) { updateAgeViews(); resetVoiceUI(); }
  if (state.step === 4) renderQuizQuestion();
  liveStatus.textContent = 'Step ' + (state.step + 1) + ' of 5: ' + STEP_LABELS[state.step];
}

function goStep(n) {
  if (!state.journey) return;
  stopSpeak();
  state.step = n;
  if (n > state.maxStep) state.maxStep = n;
  renderStep();
  const sec = $('#' + STEP_SECTIONS[n]);
  if (sec && sec.scrollIntoView) sec.scrollIntoView({ block: 'start', behavior: 'smooth' });
}

/* ---------- journey open / close ---------- */
function openJourney(j, opts) {
  stopSpeak();
  state.journey = j;
  state.photoMode = !!(opts && opts.photo);
  state.step = 0;
  state.maxStep = 0;
  state.quizIndex = 0;
  state.quizStars = 0;
  state.quizLocked = false;
  state.thinkOrder = shuffleIdx(j.think.options.length);
  state.quizOrders = j.quiz.map((q) => shuffleIdx(q.options.length));

  if (state.photoMode && state.photoURL) {
    journeyArt.innerHTML = '<img class="journey-photo" src="' + state.photoURL + '" alt="Your photo — shown only on this device">';
    journeyChip.textContent = 'Your photo';
    journeyPhotoNote.hidden = false;
  } else {
    journeyArt.innerHTML = '<svg viewBox="0 0 320 220" role="img" aria-label="' + j.alt + '"><use href="#' + j.scene + '"></use></svg>';
    journeyChip.textContent = 'Sample picture';
    journeyPhotoNote.hidden = true;
  }
  journeyTitle.textContent = j.name;
  journeySub.textContent = j.sub;

  homeView.hidden = true;
  journeyView.hidden = false;
  renderStep();
  window.scrollTo(0, 0);
  liveStatus.textContent = 'Curiosity journey: ' + j.name + '. Step 1 of 5: Observe.';
}

function goHome() {
  stopSpeak();
  state.journey = null;
  state.photoMode = false;
  state.step = 0;
  state.maxStep = 0;
  state.quizIndex = 0;
  state.quizStars = 0;
  state.quizLocked = false;
  journeyView.hidden = true;
  homeView.hidden = false;
  window.scrollTo(0, 0);
  liveStatus.textContent = 'Back to pictures. Pick another picture to explore.';
}

/* ---------- observe ---------- */
function renderObserve() {
  const j = state.journey;
  observeList.innerHTML = j.observe.map((o) =>
    '<div class="observe-card"><span class="observe-emoji" aria-hidden="true">' + o.emoji + '</span>' +
    '<div><h3>' + o.title + '</h3><p>' + o.text + '</p></div></div>'
  ).join('');
}

/* ---------- think ---------- */
function renderThink() {
  const j = state.journey;
  if (!state.thinkOrder || state.thinkOrder.length !== j.think.options.length) {
    state.thinkOrder = shuffleIdx(j.think.options.length);
  }
  thinkQ.textContent = j.think.q;
  thinkOptions.innerHTML = state.thinkOrder.map((orig, pos) =>
    '<button class="choice-btn" type="button" data-idx="' + orig + '">' +
    '<span class="choice-letter" aria-hidden="true">' + 'ABCDEF'[pos] + '</span><span>' + j.think.options[orig].text + '</span></button>'
  ).join('');
  thinkReplyWrap.hidden = true;
  thinkReply.textContent = '';
  thinkHint.hidden = false;
}

function chooseThink(idx, btn) {
  const j = state.journey;
  const opt = j.think.options[idx];
  if (!opt) return;
  thinkOptions.querySelectorAll('.choice-btn').forEach((b) => {
    b.classList.toggle('is-picked', b === btn);
  });
  thinkReply.textContent = opt.reply;
  thinkReplyWrap.hidden = false;
  thinkHint.hidden = true;
  liveStatus.textContent = opt.reply;
}

/* ---------- speech (device TTS) ---------- */
function resetVoiceUI() {
  state.speaking = false;
  hearBtn.textContent = '\uD83D\uDD0A Hear it';
  hearBtn.setAttribute('aria-pressed', 'false');
  voiceNote.textContent = canSpeak
    ? 'Uses your device\u2019s built-in voice \u2014 nothing is recorded or sent.'
    : 'Voice reading isn\u2019t available on this device \u2014 read it together!';
}

function stopSpeak() {
  if (canSpeak) {
    try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  }
  state.speaking = false;
  if (hearBtn) {
    hearBtn.textContent = '\uD83D\uDD0A Hear it';
    hearBtn.setAttribute('aria-pressed', 'false');
  }
  if (voiceNote && state.journey) {
    voiceNote.textContent = canSpeak
      ? 'Uses your device\u2019s built-in voice \u2014 nothing is recorded or sent.'
      : 'Voice reading isn\u2019t available on this device \u2014 read it together!';
  }
}

function toggleSpeak() {
  if (!state.journey) return;
  if (state.speaking) { stopSpeak(); return; }
  if (!canSpeak) {
    voiceNote.textContent = 'Voice reading isn\u2019t available on this device \u2014 read it together!';
    return;
  }
  const j = state.journey;
  const text = j.explain[state.age] + ' Word power: ' + j.word.term + '. ' + j.word.meaning;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 0.92;
    u.pitch = 1.06;
    const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    const en = voices.find((v) => /^en/i.test(v.lang || ''));
    if (en) u.voice = en;
    const done = () => {
      state.speaking = false;
      hearBtn.textContent = '\uD83D\uDD0A Hear it';
      hearBtn.setAttribute('aria-pressed', 'false');
      voiceNote.textContent = 'Uses your device\u2019s built-in voice \u2014 nothing is recorded or sent.';
    };
    u.onend = done;
    u.onerror = done;
    state.speaking = true;
    hearBtn.textContent = '\u23F9 Stop';
    hearBtn.setAttribute('aria-pressed', 'true');
    voiceNote.textContent = 'Reading aloud\u2026 tap Stop to finish.';
    window.speechSynthesis.speak(u);
  } catch (e) {
    state.speaking = false;
    voiceNote.textContent = 'Voice reading isn\u2019t available on this device \u2014 read it together!';
  }
}

/* ---------- quiz ---------- */
function renderQuizQuestion() {
  const j = state.journey;
  const total = j.quiz.length;
  const q = j.quiz[state.quizIndex];
  state.quizLocked = false;

  quizCount.textContent = 'Question ' + (state.quizIndex + 1) + ' of ' + total;
  quizStars.textContent = state.quizStars + ' / ' + total + ' \u2B50';
  quizProgress.innerHTML = j.quiz.map((_, i) => {
    const cls = i < state.quizIndex ? 'is-done' : (i === state.quizIndex ? 'is-current' : '');
    return '<span class="qp-dot ' + cls + '"></span>';
  }).join('');
  quizQ.textContent = q.q;
  const order = state.quizOrders[state.quizIndex] || shuffleIdx(q.options.length);
  quizOptions.innerHTML = order.map((orig, pos) =>
    '<button class="choice-btn" type="button" data-idx="' + orig + '">' +
    '<span class="choice-letter" aria-hidden="true">' + 'ABC'[pos] + '</span><span>' + q.options[orig] + '</span></button>'
  ).join('');
  quizFeedback.textContent = '';
  quizFeedback.classList.remove('is-wrong');
  quizNextBtn.hidden = true;
  liveStatus.textContent = 'Question ' + (state.quizIndex + 1) + ' of ' + total + '. ' + q.q;
}

function onQuizOption(idx, btn) {
  const j = state.journey;
  if (!j || state.quizLocked) return;
  const q = j.quiz[state.quizIndex];
  const total = j.quiz.length;

  if (idx === q.answer) {
    state.quizLocked = true;
    state.quizStars += 1;
    quizOptions.querySelectorAll('.choice-btn').forEach((b) => {
      b.disabled = true;
      b.classList.remove('is-wrong');
    });
    btn.classList.add('is-correct');
    quizFeedback.classList.remove('is-wrong');
    quizFeedback.textContent = 'Yes! That\u2019s right! \u2B50';
    quizStars.textContent = state.quizStars + ' / ' + total + ' \u2B50';
    quizNextBtn.hidden = false;
    quizNextBtn.textContent = state.quizIndex >= total - 1 ? 'See my stars! \u2B50' : 'Next question \u2192';
    liveStatus.textContent = 'Yes! That\u2019s right! Star earned.';
  } else {
    btn.classList.add('is-wrong');
    btn.disabled = true;
    quizFeedback.classList.add('is-wrong');
    quizFeedback.textContent = 'Almost! Try another one \u2014 you\u2019ve got this.';
    liveStatus.textContent = 'Almost! Try another one.';
  }
}

function openCelebrate() {
  stopSpeak();
  const j = state.journey;
  if (!j) return;
  const total = j.quiz.length;
  const stars = state.quizStars;
  celebrateStars.textContent = '\u2B50'.repeat(stars) + '\u2606'.repeat(Math.max(0, total - stars));
  celebrateLine.textContent = 'You earned ' + stars + ' of ' + total + ' stars exploring ' + j.name.toLowerCase() + '!';
  celebrateDialog.dataset.total = String(total);
  if (typeof celebrateDialog.showModal === 'function') {
    if (!celebrateDialog.open) celebrateDialog.showModal();
  } else {
    celebrateDialog.setAttribute('open', '');
  }
  liveStatus.textContent = 'Curiosity celebration! You earned ' + stars + ' of ' + total + ' stars.';
}

/* ---------- own photo ---------- */
function clearPhoto(announce) {
  if (state.photoURL) {
    try { URL.revokeObjectURL(state.photoURL); } catch (e) { /* ignore */ }
  }
  state.photoURL = null;
  photoImg.removeAttribute('src');
  photoPreviewWrap.hidden = true;
  photoBtn.textContent = '\uD83D\uDCF7 Use my own photo';
  photoInput.value = '';
  if (announce) liveStatus.textContent = 'Photo cleared. Your photo is no longer in this page.';
}

photoInput.addEventListener('change', () => {
  const file = photoInput.files && photoInput.files[0];
  if (!file) return;
  if (file.type && !file.type.startsWith('image/')) {
    liveStatus.textContent = 'Please pick a picture file.';
    photoInput.value = '';
    return;
  }
  clearPhoto(false);
  state.photoURL = URL.createObjectURL(file);
  photoImg.src = state.photoURL;
  photoPreviewWrap.hidden = false;
  photoBtn.textContent = '\uD83D\uDCF7 Choose a different photo';
  photoInput.value = '';
  liveStatus.textContent = 'Photo loaded on this device only. Your photo stays only on this phone.';
  if (photoPreviewWrap.scrollIntoView) photoPreviewWrap.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
});

/* ---------- events ---------- */
document.addEventListener('click', (e) => {
  const pill = e.target.closest ? e.target.closest('.age-pill') : null;
  if (pill) setAge(pill.dataset.age);
});

sceneGrid.addEventListener('click', (e) => {
  const card = e.target.closest('.scene-card');
  if (!card) return;
  const j = JOURNEYS[card.dataset.journey];
  if (j) openJourney(j, null);
});

photoBtn.addEventListener('click', () => photoInput.click());
clearPhotoBtn.addEventListener('click', () => clearPhoto(true));

catGrid.addEventListener('click', (e) => {
  const btn = e.target.closest('.cat-btn');
  if (!btn) return;
  if (!state.photoURL) {
    liveStatus.textContent = 'Pick a photo first, then choose what kind of thing it is.';
    return;
  }
  const cat = CATEGORIES.find((c) => c.id === btn.dataset.cat);
  if (cat && JOURNEYS[cat.journey]) openJourney(JOURNEYS[cat.journey], { photo: true });
});

$('#backHomeBtn').addEventListener('click', goHome);
$('#toThinkBtn').addEventListener('click', () => goStep(1));
$('#toLearnBtn').addEventListener('click', () => goStep(2));
$('#toHearBtn').addEventListener('click', () => goStep(3));
$('#toQuizBtn').addEventListener('click', () => goStep(4));
hearBtn.addEventListener('click', toggleSpeak);

stepper.addEventListener('click', (e) => {
  const btn = e.target.closest('.stepper-btn');
  if (!btn || btn.disabled) return;
  goStep(Number(btn.dataset.step));
});

thinkOptions.addEventListener('click', (e) => {
  const btn = e.target.closest('.choice-btn');
  if (!btn) return;
  chooseThink(Number(btn.dataset.idx), btn);
});

quizOptions.addEventListener('click', (e) => {
  const btn = e.target.closest('.choice-btn');
  if (!btn || btn.disabled) return;
  onQuizOption(Number(btn.dataset.idx), btn);
});

quizNextBtn.addEventListener('click', () => {
  if (!state.journey) return;
  if (state.quizIndex >= state.journey.quiz.length - 1) {
    openCelebrate();
    return;
  }
  state.quizIndex += 1;
  renderQuizQuestion();
});

$('#anotherBtn').addEventListener('click', () => {
  if (celebrateDialog.open) celebrateDialog.close(); else goHome();
});
$('#celebrateBackBtn').addEventListener('click', () => {
  if (celebrateDialog.open) celebrateDialog.close(); else goHome();
});
$('#celebrateClose').addEventListener('click', () => {
  if (celebrateDialog.open) celebrateDialog.close(); else goHome();
});
celebrateDialog.addEventListener('close', () => {
  if (state.journey) goHome();
});

window.addEventListener('pagehide', () => {
  if (state.photoURL) clearPhoto(false);
  stopSpeak();
});

/* ---------- init ---------- */
buildAgeGrids();
buildSceneGrid();
buildCatGrid();
updateAgeViews();
