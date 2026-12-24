/* 20. English Conversation — config (deck: data/conversation_deck.js)
   Polite daily talk drawn from Theme 05 · 10 · 12 vocabulary in the EGGMONG English 768 missions.
   Rule-based tap-and-listen game. No microphone, no network. */
(function () {
  'use strict';
  window.EWGame.boot({
    id: 'english-conversation',
    no: 20,
    kicker: 'EGGMONG ENGLISH WORLD · GAME 20 · THEME 05 · 10 · 12 · POLITE DAILY TALK',
    parents: {
      about: 'English Conversation practises polite daily phrases — please, thank you, sorry, hello, good morning and short replies — using words and sentences from EGGMONG Theme 05 Family & Friends, Theme 10 Food & Daily Life and Theme 12 Places & Community (the 768-mission English data set). It is a scripted, rule-based talking game: the device says the line with its English speech voice and your child chooses the polite reply by tapping. No microphone is used, no speech is recorded or sent anywhere.',
      books: [
        {
          title: 'EGGMONG Theme 05 — Family & Friends Workbook (80 pages · ages 3–7)',
          meta: 'Etsy listing 4643391022 · please, thank you, sorry, family words',
          href: 'https://www.etsy.com/listing/4643391022/eggmong-family-friends-workbook-80-page',
          linkLabel: 'Open Theme 5 on Etsy'
        },
        {
          title: 'EGGMONG Theme 10 — Food & Daily Life Workbook (80 pages · ages 3–7)',
          meta: 'Etsy listing 4645601661 · meals, table manners, Let\'s eat!',
          href: 'https://www.etsy.com/listing/4645601661/eggmong-food-and-daily-life-workbook-for',
          linkLabel: 'Open Theme 10 on Etsy'
        },
        {
          title: 'EGGMONG Theme 12 — Places & Community Workbook (80 pages · ages 3–7)',
          meta: 'Etsy listing 4645597952 · helpers, places, asking and answering',
          href: 'https://www.etsy.com/listing/4645597952/eggmong-places-and-community-workbook',
          linkLabel: 'Open Theme 12 on Etsy'
        }
      ],
      free: [
        {
          title: 'Theme 05 — free 2-page sample (PDF)',
          meta: 'Theme05_MyHappyHouse_FreeSample_2p.pdf · local copy in assets/samples/',
          href: '../../assets/samples/Theme05_MyHappyHouse_FreeSample_2p.pdf',
          linkLabel: 'Open the free sample'
        },
        {
          title: 'Theme 10 — free 2-page sample (PDF)',
          meta: 'Theme10_IceCream_FreeSample_2p.pdf · local copy in assets/samples/',
          href: '../../assets/samples/Theme10_IceCream_FreeSample_2p.pdf',
          linkLabel: 'Open the free sample'
        },
        {
          title: 'Theme 12 — free 2-page sample (PDF)',
          meta: 'Theme12_EggmongTown_FreeSample_2p.pdf · local copy in assets/samples/',
          href: '../../assets/samples/Theme12_EggmongTown_FreeSample_2p.pdf',
          linkLabel: 'Open the free sample'
        }
      ],
      tips: [
        'Model the phrase out loud and let your child repeat it: “Please — thank you!”',
        'Ask “What do you say?” before tapping. There is no wrong feeling and no penalty — a wrong tap shows a hint and the answer glows on the second try.',
        'This is scripted speech practice with the device voice, not a microphone or AI talk partner.',
        'One round is 5 missions. Try a new level (BABY, KIDS, JUNIOR, EXPLORER) whenever it feels right.'
      ]
    }
  });
})();
