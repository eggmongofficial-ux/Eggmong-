/* 19. Supermarket Adventure — config (deck: data/supermarket_deck.js)
   Theme 10 · Food & Daily Life vocabulary from the EGGMONG English 768 missions.
   Rule-based tap-and-listen game. No microphone, no network. */
(function () {
  'use strict';
  window.EWGame.boot({
    id: 'supermarket-adventure',
    no: 19,
    kicker: 'EGGMONG ENGLISH WORLD · GAME 19 · THEME 10 · FOOD & DAILY LIFE',
    parents: {
      about: 'Supermarket Adventure is a grocery-shopping review game built on the vocabulary and phrases of EGGMONG Theme 10 — Food & Daily Life (the 768-mission English data set: food words, meals, tableware and polite shopping talk). Question sentences are newly written for the shopping genre. No timer, no penalty, no ads, and nothing is uploaded — stars and level stay in this device\'s localStorage only.',
      books: [
        {
          title: 'EGGMONG Theme 10 — Food & Daily Life Workbook (80 pages · ages 3–7)',
          meta: 'Etsy listing 4645601661 · 10 songs (A1–A10) · food words, meals, tableware',
          href: 'https://www.etsy.com/listing/4645601661/eggmong-food-and-daily-life-workbook-for',
          linkLabel: 'Open on Etsy'
        }
      ],
      free: [
        {
          title: 'Theme 10 — free 2-page sample (PDF)',
          meta: 'Theme10_IceCream_FreeSample_2p.pdf · local copy in assets/samples/',
          href: '../../assets/samples/Theme10_IceCream_FreeSample_2p.pdf',
          linkLabel: 'Open the free sample'
        },
        {
          title: '12-Theme Fun Free Sampler',
          meta: 'eggmong.net free worksheets — one page from every theme',
          href: 'https://eggmong.net/#sample',
          linkLabel: 'Free worksheet sampler'
        }
      ],
      tips: [
        'Say the word together before tapping: “Apple — apple!” Hearing it twice helps.',
        'A wrong tap is never a penalty: the game shows a hint, then glows the answer on the second try so every round ends with a win.',
        'Levels are a guide only. Move between BABY, KIDS, JUNIOR and EXPLORER freely — no birthday is asked.',
        'One round is 5 missions. Let your child stop after one round or play again for the next 5.'
      ]
    }
  });
})();
