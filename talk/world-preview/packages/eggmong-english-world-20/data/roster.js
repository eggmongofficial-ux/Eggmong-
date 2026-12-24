/* EGGMONG English World 20 — roster data.
   20 playable slots (01–20: existing 11 + ready 7 + built 2) + 1 separate safety-lock card.
   The gate card is labelled GATE (legacy games 13–20 series number 18) — NOT roster slot 18 (Space Race).
   Total launcher cards: 21 = 20 playable + 1 safety lock.
   Built from the actual source comparison (docs/ENGLISH_20_MATRIX.md).
   status: existing | ready | built | gate  */
window.EW_ROSTER = {
  updated: '2026-12-23',
  counts: { total: 20, playable: 20, cards: 21, safetyGate: 1, existing: 11, ready: 7, built: 2 },
  slots: [
    {
      no: '01', id: 'abc-race', game: 'ABC Race', status: 'existing', chip: 'Existing',
      theme: 'Theme 01 · ABC Sing & Learn',
      blurb: 'Race through 5–15 letter, phonics and word questions.',
      source: 'work/eggmong-site/repo/talk/abc-race/ · live eggmong.net/talk/abc-race/',
      reuse: 'Live 96-question bank · Theme 01 64-mission pack submitted (not wired)',
      linkKind: 'live', href: 'https://eggmong.net/talk/abc-race/'
    },
    {
      no: '02', id: 'basketball-numbers', game: 'Basketball Numbers', status: 'existing', chip: 'Existing',
      theme: 'Theme 03 · Numbers & Counting',
      blurb: 'Count the basketballs and shoot into the right numbered hoop.',
      source: 'work/eggmong-site/repo/talk/basketball-numbers/ · live',
      reuse: 'Theme 03 · 64 missions reused (live) · shared with Math World — not rebuilt',
      linkKind: 'live', href: 'https://eggmong.net/talk/basketball-numbers/'
    },
    {
      no: '03', id: 'animal-world', game: 'Animal World', status: 'existing', chip: 'Existing',
      theme: 'Theme 06 · Animals',
      blurb: 'Meet 8 safari animals, hear their names and play Safari Sound & Find.',
      source: 'work/eggmong-site/repo/talk/animal/ · live',
      reuse: 'Live 8-animal safari (own) · Theme 06 64-mission pack not wired',
      linkKind: 'live', href: 'https://eggmong.net/talk/animal/'
    },
    {
      no: '04', id: 'city-vehicles', game: 'City & Vehicles', status: 'existing', chip: 'Existing',
      theme: 'Theme 07 · Transportation & Travel',
      blurb: 'Tap 6 city vehicles to hear English, then play Find the Vehicle.',
      source: 'work/eggmong-site/repo/talk/vehicles/ · live',
      reuse: 'Live 6-vehicle preview (own) · Theme 07 64-mission pack not wired',
      linkKind: 'live', href: 'https://eggmong.net/talk/vehicles/'
    },
    {
      no: '05', id: 'ice-cream-shop', game: 'Ice Cream Shop', status: 'existing', chip: 'Existing',
      theme: 'Theme 10 · Food & Daily Life',
      blurb: 'Take a customer’s order, stack scoops, add a topping and serve.',
      source: 'work/eggmong-site/repo/talk/ice-cream-shop/ · live',
      reuse: 'Theme 10 · 64 missions reused (live v3)',
      linkKind: 'live', href: 'https://eggmong.net/talk/ice-cream-shop/'
    },
    {
      no: '06', id: 'word-builder', game: 'Word Builder', status: 'existing', chip: 'Existing',
      theme: 'Bonus · vocabulary flashcards',
      blurb: '48 picture words, flashcards and a gentle 6-round memory quiz.',
      source: 'work/eggmong-site/repo/talk/words/ · live',
      reuse: 'Own 48-word bank (live)',
      linkKind: 'live', href: 'https://eggmong.net/talk/words/'
    },
    {
      no: '07', id: 'ocean-world', game: 'Ocean World', status: 'existing', chip: 'Existing',
      theme: 'Bonus · sea animals',
      blurb: 'Tap 6 sea animals to hear English, then play a mini quiz.',
      source: 'work/eggmong-site/repo/talk/ocean/ · live',
      reuse: 'Own sea-animal quiz (live)',
      linkKind: 'live', href: 'https://eggmong.net/talk/ocean/'
    },
    {
      no: '08', id: 'princess-room', game: 'Princess Room', status: 'existing', chip: 'Existing',
      theme: 'Bonus · princess treasures',
      blurb: 'Tap 8 princess treasures to hear English, then play a 4-round quiz.',
      source: 'work/eggmong-site/repo/talk/princess/ · live',
      reuse: 'Own 8-treasure quiz (live)',
      linkKind: 'live', href: 'https://eggmong.net/talk/princess/'
    },
    {
      no: '09', id: 'icecream-color-land', game: 'Ice Cream & Color Land', status: 'existing', chip: 'Existing',
      theme: 'Bonus · colours & treats',
      blurb: 'Tap 8 ice-cream treats to hear English, then play a 4-round quiz.',
      source: 'work/eggmong-site/repo/talk/icecream/ · live',
      reuse: 'Own 8-treat quiz (live)',
      linkKind: 'live', href: 'https://eggmong.net/talk/icecream/'
    },
    {
      no: '10', id: 'shape-color-match', game: 'Shape & Color Match', status: 'ready', chip: 'Ready',
      theme: 'Game 13 · Theme 04 Colors & Shapes',
      blurb: 'Memory match with 8 colours and 6 shapes — 32 boards, 4 age rules.',
      source: 'copied from work/eggmong-games-13-16/shape-color-match/',
      reuse: 'Theme 04 colour/shape vocabulary only (32 new boards)',
      linkKind: 'local', href: 'ready/games-13-16/shape-color-match/index.html'
    },
    {
      no: '11', id: 'phonics-pop', game: 'Phonics Pop', status: 'ready', chip: 'Ready',
      theme: 'Game 14 · Theme 02 ABC Phonics',
      blurb: 'Hear a letter sound and pop the matching picture or word.',
      source: 'copied from work/eggmong-games-13-16/phonics-pop/',
      reuse: 'Theme 02 · 64 missions reused verbatim',
      linkKind: 'local', href: 'ready/games-13-16/phonics-pop/index.html'
    },
    {
      no: '12', id: 'shape-factory', game: 'Shape Factory', status: 'ready', chip: 'Ready',
      theme: 'Game 15 · Theme 04 Colors & Shapes',
      blurb: 'Shapes, sides, patterns and colour mixing in small missions.',
      source: 'copied from work/eggmong-games-13-16/shape-factory/',
      reuse: 'Theme 04 · 64 missions reused verbatim',
      linkKind: 'local', href: 'ready/games-13-16/shape-factory/index.html'
    },
    {
      no: '13', id: 'my-happy-house', game: 'My Happy House', status: 'ready', chip: 'Ready',
      theme: 'Game 16 · Theme 05 Family & Friends',
      blurb: 'Family, rooms, table words and polite phrases at home.',
      source: 'copied from work/eggmong-games-13-16/my-happy-house/',
      reuse: 'Theme 05 · 64 missions reused verbatim',
      linkKind: 'local', href: 'ready/games-13-16/my-happy-house/index.html'
    },
    {
      no: '14', id: 'eggmong-says', game: 'Eggmong Says', status: 'ready', chip: 'Ready',
      theme: 'Game 17 · Theme 08 Body & Movement',
      blurb: 'Body parts and actions: listen, point and choose.',
      source: 'copied from work/eggmong-games-17-20/eggmong-says/',
      reuse: 'Theme 08 · 64 missions reused verbatim',
      linkKind: 'local', href: 'ready/games-17-20/eggmong-says/index.html'
    },
    {
      no: '15', id: 'weather-world', game: 'Weather World', status: 'ready', chip: 'Ready',
      theme: 'Game 19 · Theme 11 Seasons, Weather & Nature',
      blurb: 'Weather, seasons, clothes and nature clues.',
      source: 'copied from work/eggmong-games-17-20/weather-world/',
      reuse: 'Theme 11 · 64 missions reused verbatim',
      linkKind: 'local', href: 'ready/games-17-20/weather-world/index.html'
    },
    {
      no: '16', id: 'community-world', game: 'Community World', status: 'ready', chip: 'Ready',
      theme: 'Game 20 · Theme 12 Places & Community',
      blurb: 'Places, helpers and everyday life in town.',
      source: 'copied from work/eggmong-games-17-20/community-world/',
      reuse: 'Theme 12 · 64 missions reused verbatim',
      linkKind: 'local', href: 'ready/games-17-20/community-world/index.html'
    },
    {
      no: '17', id: 'dinosaur-world', game: 'Dinosaur World', status: 'existing', chip: 'Existing',
      theme: 'Live reuse · Future Lab (English vocabulary)',
      blurb: 'Explore Dino Island, tap 8 dinosaurs and hatch 4 dino eggs.',
      source: 'work/eggmong-site/repo/talk/dinosaur/ · live eggmong.net/talk/dinosaur/',
      reuse: 'Live public game reused (대표 후보 Dinosaur World) — not rebuilt',
      linkKind: 'live', href: 'https://eggmong.net/talk/dinosaur/'
    },
    {
      no: '18', id: 'space-race', game: 'Space Race', status: 'existing', chip: 'Existing',
      theme: 'Live reuse · Future Lab (Space Adventure)',
      blurb: 'Answer space questions to blast a rocket past the planets to the Moon.',
      source: 'work/eggmong-site/repo/talk/space-race/ · live eggmong.net/talk/space-race/',
      reuse: 'Live public game reused (대표 후보 Space Adventure = Space Race) — not rebuilt',
      linkKind: 'live', href: 'https://eggmong.net/talk/space-race/'
    },
    {
      no: '19', id: 'supermarket-adventure', game: 'Supermarket Adventure', status: 'built', chip: 'New',
      theme: 'NEW · Theme 10 Food & Daily Life',
      blurb: 'Grocery shopping English: listen, tap the right food, say please and thank you.',
      source: 'new-games/supermarket-adventure/ · 48 new items from Theme 10 mission data',
      reuse: '768-derived · Theme 10 vocabulary & phrases (44 mission-linked + 4 book-word)',
      linkKind: 'local', href: 'new-games/supermarket-adventure/index.html'
    },
    {
      no: '20', id: 'english-conversation', game: 'English Conversation', status: 'built', chip: 'New',
      theme: 'NEW · Theme 05 · 10 · 12 polite daily talk',
      blurb: 'What do you say? Choose the kind reply — hello, please, thank you, sorry and more.',
      source: 'new-games/english-conversation/ · 48 new items from Theme 05/10/12 mission data',
      reuse: '768-derived · Theme 05/10/12 phrases (46 mission-linked + 1 book-word + 1 new phrase)',
      linkKind: 'local', href: 'new-games/english-conversation/index.html'
    }
  ],
  gate: {
    no: 'GATE', legacyNo: '18', id: 'emotion-detective', game: 'Emotion Detective', status: 'gate', chip: 'Safety Gate',
    theme: 'Legacy game #18 (13–20 series) · Theme 09 Feelings & Emotions · not a roster slot',
    blurb: 'Feeling-word and situation practice. Holds EMO-GATE-01 and stays blocked until expert review.',
    source: 'work/eggmong-games-17-20/emotion-detective/ (NOT copied into this folder)',
    notice: 'safety-gate/emotion-detective/index.html',
    gateId: 'EMO-GATE-01 · BLOCKED_PENDING_EXPERT_REVIEW · NOT Medical/Counseling Advice'
  }
};
