/* 13. Shape & Color Match — match pairs of shapes and colours.
   Board game built on the Theme 04 colour + shape vocabulary
   (32 own boards: 4 age levels × 8, 4 boards per play).
   Tap two cards; there is no timer and no penalty. */
(function () {
  'use strict';
  var EG = window.EG;
  var esc = EG.escapeHtml;
  var DATA = window.EGGMONG_SCM_ROUNDS;
  var PRAISES = ['Match! Great looking!', 'Yes! A match!', 'Wonderful! You found it!', 'Super match!', 'Great job!'];
  var app = document.getElementById('app');

  var BANDS = window.EGG.BANDS;
  var config = {
    id: 'shape-color-match',
    no: 13,
    title: 'Shape & Color Match',
    subtitle: 'Look, match, discover!',
    themeNo: '04',
    unit: 'boards',
    unitLabel: 'Board',
    perSession: DATA.roundsPerPlay || 4,
    mascot: {
      img: '../../../../../assets/chars/char-byeolsarang.jpg',
      name: 'Byeolsarang',
      line: "Hello, shape detectives! I'm Byeolsarang! Look closely at the shapes and colours. Let's match pairs!"
    },
    badge: {
      emoji: '🔍',
      title: 'Shape Detective',
      line: 'You matched shapes and colours like a detective!',
      speech: 'Hooray! You finished Shape and Color Match! You are a Shape Detective!'
    },
    bandHints: { baby: 'Find pairs (face up)', kids: 'Memory pairs', junior: 'Same shape or color', explorer: 'Rule switch · 5 pairs' },
    bandNotes: {
      baby: 'BABY 2–3 · cards stay face up. Tap two that are the same.',
      kids: 'KIDS 4–5 · cards are face down. Remember and find matching pairs.',
      junior: 'JUNIOR 6–7 · the rule changes: match the same SHAPE or the same COLOR.',
      explorer: 'EXPLORER 8–11 · 5 pairs, rule switches every board — read the clue first!'
    }
  };

  var parents = {
    about:
      'Shape &amp; Color Match is a pair-matching game built on the <b>Theme 04 — Colors &amp; Shapes</b> vocabulary (8 colours · 6 shapes: circle, square, triangle, star, rectangle, heart). ' +
      'BABY matches identical face-up cards (3 pairs), KIDS plays a face-down memory game (4 pairs), JUNIOR and EXPLORER switch rules between “same shape” and “same color” (4–5 pairs). ' +
      'The 32 boards are new for this game; no Theme 04 mission prompt is duplicated.',
    aboutKo:
      '에그몽 Theme 04의 색 8종·도형 6종 어휘로 만든 짝 맞추기 게임입니다. BABY는 앞면이 보이는 3쌍, KIDS는 뒤집힌 4쌍 기억 맞추기, JUNIOR·EXPLORER는 “같은 모양”과 “같은 색” 규칙이 보드마다 바뀝니다(4~5쌍). 32개 보드는 이 게임용 새 보드이며 Theme 04 미션 문장과 겹치지 않습니다.',
    levels: [
      { band: 'BABY 2–3', focus: 'Face-up cards, 3 identical pairs. “Find two that are the same.”' },
      { band: 'KIDS 4–5', focus: 'Face-down memory game, 4 identical pairs.' },
      { band: 'JUNIOR 6–7', focus: 'Face-down, 4 pairs; rules switch: same SHAPE (colours differ) / same COLOR (shapes differ).' },
      { band: 'EXPLORER 8–11', focus: 'Face-down, 5 pairs; rule switches every board — read and listen to the clue.' }
    ],
    books: [
      {
        title: 'EGGMONG Theme 04 — Colors & Shapes Workbook (80 pages · ages 3–7)',
        meta: 'Etsy live · US $4.99 (KR $5.49 incl. VAT) · Etsy listing 4643390172 · colours p.10–18, shapes p.29–43, patterns p.45–51',
        ko: '에그몽 색깔·모양 워크북 80쪽 — Etsy 판매 중 (색 p.10–18, 도형 p.29–43, 패턴 p.45–51)',
        links: [{ label: 'Open on Etsy ↗', href: 'https://www.etsy.com/listing/4643390172/eggmong-colors-shapes-workbook-80-page' }]
      }
    ],
    free: [
      {
        title: '12-Theme Fun Free Sampler (PDF · 13 pages)',
        meta: 'eggmong.net free worksheets — one page per theme, including the Theme 04 Colour by Number page',
        ko: '12주제 무료 샘플러(주제별 1쪽) — Theme 04 무료 쪽 포함',
        links: [{ label: 'Free worksheet sampler ↗', href: 'https://eggmong.net/#sample' }]
      },
      {
        title: 'Theme 04 Shape Factory — 2-page free sample',
        meta: 'Theme04_ShapeFactory_FreeSample_2p.pdf · local file in work/eggmong-english12-wave3a/ (no public URL yet)',
        ko: 'Theme 04 무료 2쪽 샘플 PDF — 로컬 파일(아직 공개 링크 없음)',
        links: []
      },
      {
        title: 'Math Book 01 — My First Math Adventure, Part 7 Shapes & Patterns (p.59–66)',
        meta: 'Companion shapes-and-patterns practice · not yet listed for sale (no public link yet)',
        ko: '수학 Book 01 Part 7 도형·패턴(p.59–66) — 아직 판매 게시 전, 링크 없음',
        links: []
      }
    ],
    tips: [
      'For BABY, say each card out loud as it is tapped: “red circle… blue star!”',
      'For KIDS+, let your child say the positions out loud (“the top-left card is a red heart”) — naming helps memory.',
      'JUNIOR and EXPLORER boards change the rule: same SHAPE (colours may differ) or same COLOR (shapes may differ). Read the clue banner before the first tap.',
      'After two un-matches a tapped card shows its glowing partner for a moment, so no board gets stuck.'
    ]
  };

  var state = {
    screen: 'home',
    band: 'kids',
    session: [],
    idx: 0,
    firstPick: null,
    matched: 0,
    attempts: 0,
    helped: 0,
    busy: false
  };

  var last = EG.getLast(config.id);
  if (BANDS.some(function (b) { return b.id === last.band; })) state.band = last.band;

  window.EGG.mountChrome(config, parents);

  function roundsFor(band) {
    return DATA.rounds.filter(function (r) { return r.level === band; });
  }

  function renderHome() {
    state.screen = 'home';
    app.innerHTML = window.EGG.homeHtml(config, state, { perSession: config.perSession, unit: config.unit });
    app.querySelectorAll('.band-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.band = btn.getAttribute('data-band');
        EG.setLast(config.id, { band: state.band });
        EG.play('pop');
        EG.speak(window.EGG.bandById(state.band).full);
        renderHome();
      });
    });
    var play = document.getElementById('playNow');
    if (play) play.addEventListener('click', function () { EG.play('click'); startSession(); });
    var pBtn = document.getElementById('parentsBtn');
    if (pBtn) pBtn.addEventListener('click', function () { EG.play('click'); EG.openModal('parentsModal'); });
    window.scrollTo(0, 0);
  }

  function startSession() {
    var pool = roundsFor(state.band);
    var lastNow = EG.getLast(config.id);
    var cursors = Object.assign({}, lastNow.cursors || {});
    var startAt = (typeof cursors[state.band] === 'number') ? cursors[state.band] : 0;
    var session = [];
    for (var i = 0; i < config.perSession; i++) session.push(pool[(startAt + i) % pool.length]);
    cursors[state.band] = (startAt + config.perSession) % pool.length;
    EG.setLast(config.id, { band: state.band, cursors: cursors });

    state.session = session;
    state.idx = 0;
    state.helped = 0;
    state.matched = 0;
    state.firstPick = null;
    state.attempts = 0;
    state.busy = false;
    state.screen = 'play';
    renderPlay();
  }

  function progressHtml() {
    var dots = '';
    for (var i = 0; i < state.session.length; i++) {
      var cls = i < state.idx ? 'dot is-done' : (i === state.idx ? 'dot is-current' : 'dot');
      dots += '<span class="' + cls + '" data-dot="' + i + '" aria-hidden="true">' + (i < state.idx ? '★' : (i + 1)) + '</span>';
    }
    return '<div class="progress" role="group" aria-label="Progress">' + dots +
      '<span class="progress-label">Board ' + Math.min(state.idx + 1, state.session.length) + ' / ' + state.session.length + '</span></div>';
  }

  function cardHtml(card, i, faceUp) {
    var showLabel = true;
    return '<button class="mcard' + (faceUp ? ' is-faceup' : '') + '" type="button" data-idx="' + i + '" data-pair="' + esc(card.pairKey) + '" aria-label="Card ' + (i + 1) + (faceUp ? ': ' + esc(card.label) : ', face down') + '">' +
      '<span class="mcard-inner">' +
        '<span class="mface mback" aria-hidden="true">★</span>' +
        '<span class="mface mfront">' + EG.shapeSvg(card.shape, card.hex, {}) + (showLabel ? '<span class="m-label">' + esc(card.label) + '</span>' : '') + '</span>' +
      '</span>' +
    '</button>';
  }

  function renderPlay() {
    var round = state.session[state.idx];
    var band = window.EGG.bandById(state.band);
    var cardsHtml = round.cards.map(function (c, i) { return cardHtml(c, i, !!round.faceUp); }).join('');

    app.innerHTML =
      '<section class="screen play" data-screen="play">' +
        '<div class="play-top">' + progressHtml() +
          '<div class="play-tools">' +
            '<button class="tool-btn" id="hearBtn" type="button" aria-label="Hear the rule again">🔊 Hear the rule</button>' +
            '<button class="tool-btn" id="changeBtn" type="button" aria-label="Change age level">↩ Change level</button>' +
          '</div>' +
        '</div>' +
        '<div class="mission-card">' +
          '<div class="rules-card">' +
            '<span class="rule-emoji" aria-hidden="true">' + (round.rule === 'identical' ? '🔍' : (round.rule === 'same_shape' ? '🔷' : '🎨')) + '</span>' +
            '<div><div class="rule-text" id="ruleText" lang="en">' + esc(round.ruleText) + '</div>' +
            '<span class="rule-short">' + esc(DATA.rules[round.rule].ruleShort) + '</span></div>' +
          '</div>' +
          '<div class="board" id="board" style="--cols:' + round.gridCols + '" role="group" aria-label="Matching cards">' + cardsHtml + '</div>' +
        '</div>' +
        '<div class="hint-card" id="hintCard" role="status" aria-live="polite" hidden><span class="hint-emoji">💡</span><span id="hintText"></span></div>' +
        '<div class="praise-chip" id="praiseChip" role="status" aria-live="polite" hidden></div>' +
        '<p class="done-summary" style="text-align:center" id="boardInfo">' + band.full + ' · Board ' + (state.idx + 1) + ' of ' + state.session.length + ' · ' + round.pairs + ' pairs · take your time!</p>' +
      '</section>';

    document.getElementById('hearBtn').addEventListener('click', function () {
      EG.play('pop');
      EG.speak(round.ruleSpeech);
    });
    document.getElementById('changeBtn').addEventListener('click', function () {
      EG.play('click');
      renderHome();
    });
    var board = document.getElementById('board');
    board.querySelectorAll('.mcard').forEach(function (el) {
      el.addEventListener('click', function () { onCardClick(Number(el.getAttribute('data-idx'))); });
    });
    window.scrollTo(0, 0);
    setTimeout(function () { EG.speak(round.ruleSpeech); }, 260);
  }

  function cardEl(idx) {
    return document.querySelector('#board .mcard[data-idx="' + idx + '"]');
  }

  function labelFor(el, card, flipped) {
    var n = Number(el.getAttribute('data-idx')) + 1;
    el.setAttribute('aria-label', 'Card ' + n + (flipped ? ': ' + card.label : ', face down'));
  }

  function showHint(text) {
    var card = document.getElementById('hintCard');
    var txt = document.getElementById('hintText');
    if (!card || !txt) return;
    card.hidden = false;
    txt.innerHTML = text;
  }

  function peekPartner(round) {
    if (state.firstPick === null) return;
    var first = round.cards[state.firstPick];
    for (var i = 0; i < round.cards.length; i++) {
      if (i === state.firstPick) continue;
      var el = cardEl(i);
      if (!el || el.classList.contains('is-matched')) continue;
      if (round.cards[i].pairKey === first.pairKey) {
        el.classList.add('is-hint');
        (function (partnerEl, partnerCard) {
          setTimeout(function () {
            if (partnerEl && !partnerEl.classList.contains('is-matched')) {
              partnerEl.classList.remove('is-hint');
              labelFor(partnerEl, partnerCard, false);
            }
          }, 1900);
        })(el, round.cards[i]);
        showHint('<b>Look!</b> This card matches your first card. Tap its glowing partner!');
        break;
      }
    }
  }

  function onCardClick(idx) {
    if (state.busy || state.screen !== 'play') return;
    var round = state.session[state.idx];
    var card = round.cards[idx];
    var el = cardEl(idx);
    if (!el) return;
    if (el.classList.contains('is-matched')) return;
    if (state.firstPick === idx) return; // tapping the same card again does nothing

    if (state.firstPick === null) {
      state.firstPick = idx;
      el.classList.add('is-flipped');
      labelFor(el, card, true);
      EG.play('flip');
      if (state.attempts >= 2) peekPartner(round);
      return;
    }

    var firstIdx = state.firstPick;
    var firstCard = round.cards[firstIdx];
    var firstEl = cardEl(firstIdx);
    el.classList.add('is-flipped');
    labelFor(el, card, true);

    if (firstCard.pairKey === card.pairKey) {
      // ---- match! ----
      state.busy = true;
      el.classList.add('is-matched');
      firstEl.classList.add('is-matched');
      el.classList.remove('is-hint');
      firstEl.classList.remove('is-hint');
      state.matched++;
      state.firstPick = null;
      state.attempts = 0;
      EG.play('match');
      var praise = EG.pick(PRAISES);
      EG.speak(praise);
      var chip = document.getElementById('praiseChip');
      if (chip) { chip.hidden = false; chip.textContent = '⭐ ' + praise; }
      var hc = document.getElementById('hintCard');
      if (hc) hc.hidden = true;
      if (state.matched >= round.pairs) {
        var curDot = document.querySelector('.dot.is-current');
        if (curDot) { curDot.classList.remove('is-current'); curDot.classList.add('is-done'); curDot.textContent = '★'; }
        var info = document.getElementById('boardInfo');
        if (info) info.textContent = 'Board ' + (state.idx + 1) + ' complete! 🎉';
        setTimeout(function () { nextRound(); }, 1000);
      } else {
        state.busy = false;
      }
      return;
    }

    // ---- not a match: gentle retry, no penalty ----
    state.busy = true;
    state.attempts++;
    el.classList.add('is-wrong');
    firstEl.classList.add('is-wrong');
    EG.play('retry');
    var hintText = esc(round.hint);
    if (state.attempts >= 3) {
      hintText += ' <br><small>Tap any card and its matching partner will glow for you.</small>';
      EG.speak(round.hint + ' Tap any card and its matching partner will glow.');
    } else {
      EG.speak(round.hint);
    }
    showHint(hintText);

    setTimeout(function () {
      el.classList.remove('is-wrong');
      firstEl.classList.remove('is-wrong');
      if (!round.faceUp) {
        el.classList.remove('is-flipped');
        firstEl.classList.remove('is-flipped');
        labelFor(el, card, false);
        labelFor(firstEl, firstCard, false);
      } else {
        // face-up board (BABY): cards stay visible, just let them go
        firstEl.classList.remove('is-flipped');
        el.classList.remove('is-flipped');
      }
      state.firstPick = null;
      state.busy = false;
    }, 850);
  }

  function nextRound() {
    state.idx++;
    state.firstPick = null;
    state.attempts = 0;
    state.matched = 0;
    state.busy = false;
    if (state.idx >= state.session.length) { finish(); return; }
    renderPlay();
  }

  function finish() {
    state.screen = 'done';
    var earned = EG.awardBadge(config.id, { helped: state.helped });
    app.innerHTML = window.EGG.doneHtml(config, { count: state.session.length, unit: config.unit, helped: state.helped, plays: earned.plays });
    document.getElementById('playAgain').addEventListener('click', function () { EG.play('click'); startSession(); });
    document.getElementById('doneParents').addEventListener('click', function () { EG.play('click'); EG.openModal('parentsModal'); });
    EG.play('badge');
    EG.speak(config.badge.speech);
    EG.confetti(52);
    window.scrollTo(0, 0);
  }

  renderHome();

  window.EGGMONG_GAME = {
    config: config,
    state: state,
    getState: function () {
      var r = state.session[state.idx] || null;
      return {
        id: config.id, screen: state.screen, band: state.band, idx: state.idx,
        total: state.session.length, firstPick: state.firstPick, matched: state.matched,
        attempts: state.attempts, busy: state.busy, currentId: r ? r.id : null
      };
    },
    getRound: function () {
      var r = state.session[state.idx] || null;
      if (!r) return null;
      return {
        id: r.id, level: r.level, rule: r.rule, ruleText: r.ruleText, ruleSpeech: r.ruleSpeech,
        hint: r.hint, faceUp: r.faceUp, pairs: r.pairs, gridCols: r.gridCols,
        cards: r.cards.map(function (c) { return { id: c.id, shape: c.shape, color: c.color, hex: c.hex, label: c.label, pairKey: c.pairKey }; })
      };
    },
    start: startSession,
    goHome: renderHome
  };
})();
