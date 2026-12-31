/* ============================================================
   EGGMONG Play Feed — finite card list (staging prototype)
   ------------------------------------------------------------
   2026-12-30 · 8 public, HTTP 200, home-listed games only.
   Internal prototypes (mazes, world-preview) and WORLD PASS
   cards are deliberately excluded.

   - url   : the existing game path, unchanged (opened in an iframe)
   - shot  : real screen capture of that game (390x844, WebP)
   - char  : existing public character photo, reused as a sticker
   - theme : one of the live pastel world palettes
   ============================================================ */
window.EGGMONG_PLAY_FEED = {
  build: "play-feed-staging-2026-12-30",
  total: 8,
  cards: [
    {
      id: "math-race",
      title: "Math Race",
      desc: "Answer, zoom, and win!",
      caption: "MATH \u00b7 FREE",
      url: "/talk/math-race/",
      shot: "shots/01-math-race.webp",
      shotAlt: "Math Race game screen: a track with a race car and a 3 + 4 question",
      char: "/img/char-eggmong.jpg",
      theme: "yellow"
    },
    {
      id: "princess",
      title: "Princess Room",
      desc: "Find 8 royal treasures!",
      caption: "FANTASY \u00b7 FREE",
      url: "/talk/princess/",
      shot: "shots/02-princess-room.webp",
      shotAlt: "Princess Room game screen: a pink room with eight labelled treasures",
      char: "/img/char-qumong.jpg",
      theme: "pink"
    },
    {
      id: "art-studio",
      title: "Art Studio",
      desc: "Color, trace, and draw!",
      caption: "ART \u00b7 FREE",
      url: "/talk/art-studio/",
      shot: "shots/03-art-studio.webp",
      shotAlt: "Art Studio game screen: pick an art buddy and a coloring book, free draw or trace page",
      char: "/img/char-bemong.jpg",
      theme: "purple"
    },
    {
      id: "magic-drawing",
      title: "Magic Drawing",
      desc: "Make your drawing move!",
      caption: "ART \u00b7 FREE",
      url: "/talk/future-wave1a/magic-drawing/",
      shot: "/img/games/thumbs/magic-drawing.webp",
      shotAlt: "Eggmong tapping a child's crayon drawing of a rocket as part of the drawing starts to move with sparkles.",
      wide: true,
      char: "/img/char-shumong.jpg",
      theme: "pink"
    },
    {
      id: "abc-race",
      title: "ABC Race",
      desc: "Letters, phonics, and words!",
      caption: "ENGLISH \u00b7 FREE",
      url: "/talk/abc-race/",
      shot: "shots/05-abc-race.webp",
      shotAlt: "ABC Race game screen: pick a buddy and a letter level",
      char: "/img/char-bemong.jpg",
      theme: "blue"
    },
    {
      id: "talk-sound",
      title: "Talk & Sound",
      desc: "Tap a picture and say it!",
      caption: "SPEAKING \u00b7 FREE",
      url: "/talk/talk-sound/",
      shot: "shots/06-talk-sound.webp",
      shotAlt: "Talk & Sound game screen: fruit, vehicle, animal and instrument picture topics",
      char: "/img/char-raramong.jpg",
      theme: "mint"
    },
    {
      id: "words",
      title: "Word Builder",
      desc: "48 picture words and flashcards!",
      caption: "ENGLISH \u00b7 FREE",
      url: "/talk/words/",
      shot: "shots/07-word-builder.webp",
      shotAlt: "Word Builder game screen: pick a buddy and a picture word deck",
      char: "/img/char-tamong.jpg",
      theme: "yellow"
    },
    {
      id: "ocean",
      title: "Ocean World",
      desc: "Dive in and meet 6 sea friends!",
      caption: "ANIMALS \u00b7 FREE",
      url: "/talk/ocean/",
      shot: "shots/08-ocean-world.webp",
      shotAlt: "Ocean World game screen: pick an ocean buddy to dive in with",
      char: "/img/char-rocco.jpg",
      theme: "blue"
    }
  ]
};
