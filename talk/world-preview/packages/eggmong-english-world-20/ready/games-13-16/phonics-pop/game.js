/* 14. Phonics Pop — Theme 02 ABC Phonics (64 missions reused verbatim)
   Listening + tap only: Web Audio sounds + speechSynthesis TTS.
   No microphone, no speech recognition, no recording. */
(function () {
  'use strict';
  var EG = window.EG;
  var esc = EG.escapeHtml;

  // Picture cues for the concrete words used by the Theme 02 mission pack.
  var PIC = {
    ball: '⚽', pig: '🐷', moon: '🌙', tiger: '🐯', sun: '☀️', cat: '🐱', dog: '🐶', hat: '🎩',
    fish: '🐟', apple: '🍎', egg: '🥚', nest: '🪺', goat: '🐐', lion: '🦁', rabbit: '🐰', octopus: '🐙',
    kite: '🪁', whale: '🐳', jam: '🍯', cap: '🧢', can: '🥫', ham: '🍖', hen: '🐔', bug: '🐛',
    bat: '🦇', pin: '📌', pen: '🖊️', pan: '🍳', pot: '🍲', mop: '🧹', map: '🗺️', mug: '☕',
    jet: '✈️', bag: '👜', box: '📦', bus: '🚌', bed: '🛏️', net: '🥅', jog: '🏃', van: '🚐',
    dad: '👨', son: '👦', pet: '🐶', pug: '🐶', big: '🐘', cot: '🛏️', cut: '✂️',
    three: '3️⃣', two: '2️⃣', four: '4️⃣'
  };

  // Custom little SVG for "igloo" (no emoji exists for it).
  var IGLOO_SVG =
    '<span class="opt-svg" aria-hidden="true"><svg viewBox="0 0 100 100" focusable="false">' +
      '<rect x="4" y="4" width="92" height="92" rx="20" fill="#DDEEFF"/>' +
      '<path d="M16 84 A34 34 0 0 1 84 84 Z" fill="#F8FAFC" stroke="#475569" stroke-width="3.5"/>' +
      '<path d="M40 84 A10 10 0 0 1 60 84 Z" fill="#334155"/>' +
      '<path d="M21 70 H79 M28 57 H72 M44 53 V84 M56 53 V84 M33 70 V84 M67 70 V84" stroke="#94A3B8" stroke-width="2.5" fill="none"/>' +
    '</svg></span>';

  function pictureHtml(word) {
    if (word === 'igloo') return IGLOO_SVG;
    var em = PIC[word];
    if (em) return '<span class="opt-emoji" aria-hidden="true">' + em + '</span>';
    return '';
  }

  function optionHtml(mission, choice, band) {
    var word = String(choice);
    var lower = word.toLowerCase();

    if (mission.choiceType === 'picture_word') {
      // BABY: picture only (screenText false — no reading needed). KIDS: picture + word.
      if (mission.screenText === false) {
        return pictureHtml(lower);
      }
      return pictureHtml(lower) + '<span class="opt-label">' + esc(word) + '</span>';
    }

    // "short u" / "short a" ... → big vowel letter + small text
    var mVowel = /^short ([aeiou])$/i.exec(word);
    if (mVowel) {
      return '<span class="opt-label" style="font-size:40px;line-height:1">' + esc(mVowel[1].toLowerCase()) + '</span>' +
        '<span class="opt-sub">' + esc(word) + '</span>';
    }

    // Word / letter-team choices (JUNIOR + EXPLORER)
    return pictureHtml(lower) + '<span class="opt-label">' + esc(word) + '</span>';
  }

  var parents = {
    about:
      'Phonics Pop uses the 64 missions of EGGMONG <b>Theme 02 — ABC Phonics</b> (4 age levels × 16 missions), reused verbatim from the Theme 02 mission pack. ' +
      'Children hear a letter sound and tap the matching picture (BABY), pick the picture that begins with a sound (KIDS), blend sounds into a word (JUNIOR), ' +
      'or reason about short vowels, rhymes and letter teams (EXPLORER).',
    aboutKo:
      '에그몽 Theme 02 ABC Phonics 미션 팩(4연령×16=64미션)을 원문 그대로 사용합니다. 듣고 그림 찾기 → 첫소리 찾기 → 소리 합치기 → 짧은 모음·라임 추론 순서입니다. 실제 음성 인식은 없고, 기기 영어 TTS와 합성 효과음만 사용합니다.',
    levels: [
      { band: 'BABY 2–3', focus: 'Listen to b, b, ball — tap the right picture. 2 picture choices, no reading needed.' },
      { band: 'KIDS 4–5', focus: 'Which picture begins with the sound? 3 picture+word choices.' },
      { band: 'JUNIOR 6–7', focus: 'Blend c-a-t and choose the word; word families (-at, -ig, -un).' },
      { band: 'EXPLORER 8–11', focus: 'Short vowel sounds, rhymes, c & k / qu / x letter teams, reasoning.' }
    ],
    books: [
      {
        title: 'EGGMONG Theme 02 — ABC Phonics Workbook (58 pages · ages 4–7)',
        meta: 'Etsy live · US $2.99 (KR $3.29 incl. VAT) · Etsy listing 4643397233',
        ko: '에그몽 ABC 파닉스 워크북 58쪽 — Etsy 판매 중',
        links: [{ label: 'Open on Etsy ↗', href: 'https://www.etsy.com/listing/4643397233/eggmong-abc-phonics-workbook-58-page' }]
      }
    ],
    free: [
      {
        title: '12-Theme Fun Free Sampler (PDF · 13 pages)',
        meta: 'eggmong.net free worksheets — one page per theme, including the Theme 02 page',
        ko: '12주제 무료 샘플러(주제별 1쪽) — Theme 02 무료 쪽 포함',
        links: [{ label: 'Free worksheet sampler ↗', href: 'https://eggmong.net/#sample' }]
      },
      {
        title: 'Theme 02 Phonics Pop — 2-page free sample',
        meta: 'Theme02_PhonicsPop_FreeSample_2p.pdf · local file in work/eggmong-english12-wave3a/ (no public URL yet)',
        ko: 'Theme 02 무료 2쪽 샘플 PDF — 로컬 파일(아직 공개 링크 없음)',
        links: []
      },
      {
        title: 'Theme 02 chant scripts (10 original written chants)',
        meta: 'phonics-pop/data/theme02_chant_scripts.md · scripts only — Theme 02 has no audio album',
        ko: '자체 제작 챈트 대본 10종(글 대본만, 음원 없음)',
        links: []
      }
    ],
    tips: [
      'Say the sound together before tapping: “b, b, ball!” The script says the letter <i>sound</i> (/b/), not the letter name.',
      'If a word is new, point to the picture and name it slowly. Second tries show a hint; third tries glow the answer so it is always finished with success.',
      'No timer and no score — let your child stop after one 5-mission round or play again for the next 5 missions.',
      'Levels are free to switch: move down for easier or up for a challenge.'
    ]
  };

  EG.GAMES = EG.GAMES || {};
  var game = window.EGG.startMissionGame({
    id: 'phonics-pop',
    no: 14,
    title: 'Phonics Pop',
    subtitle: 'Listen, pop, and find the sound!',
    themeNo: '02',
    unit: 'missions',
    unitLabel: 'Mission',
    perSession: 5,
    defaultBand: 'kids',
    pack: window.EGGMONG_PACK_T02,
    mascot: {
      img: '../../../../../assets/chars/char-eggmong.jpg',
      name: 'Eggmong',
      line: "Hi! I'm Eggmong! Listen to the sound, then tap the right picture or word. Let's pop!"
    },
    badge: {
      emoji: '🎉',
      title: 'Phonics Pop Star',
      line: 'You popped every sound!',
      speech: 'Hooray! You finished Phonics Pop! You are a Phonics Pop Star!'
    },
    bandHints: { baby: 'Listen & tap pictures', kids: 'First sounds', junior: 'Blend & word families', explorer: 'Vowel sounds & logic' },
    bandNotes: {
      baby: 'BABY 2–3 · listen to the sound and tap the picture. No reading needed.',
      kids: 'KIDS 4–5 · hear the first sound and pick the picture that begins with it.',
      junior: 'JUNIOR 6–7 · blend c-a-t into a word and find word families.',
      explorer: 'EXPLORER 8–11 · short vowels, rhymes and letter teams.'
    },
    optionHtml: optionHtml,
    parents: parents
  });
  window.EGGMONG_GAME = game;
})();
