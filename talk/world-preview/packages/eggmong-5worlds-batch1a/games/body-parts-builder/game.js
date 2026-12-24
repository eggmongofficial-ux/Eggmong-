/* EGGMONG 5 Worlds Batch 1A · 10 Science World — Body Parts Builder
   Mechanic: match body-part cards to the right place on the figure; simple sensory / movement function only. */
(function () {
  'use strict';
  var EGG = window.EGG5W;
  var esc = EGG.esc;

  var PARTS = {
    eyes: { emoji: '👀', ko: '눈', func: '눈으로 봐요.', x: 50, y: 17.4 },
    ears: { emoji: '👂', ko: '귀', func: '귀로 들어요.', x: 77.3, y: 22.8 },
    nose: { emoji: '👃', ko: '코', func: '냄새를 맡아요.', x: 50, y: 27.8 },
    mouth: { emoji: '👄', ko: '입', func: '먹고 말해요.', x: 50, y: 36.1 },
    arm: { emoji: '💪', ko: '팔', func: '팔을 뻗어요.', x: 21.7, y: 57.6 },
    hand: { emoji: '🖐️', ko: '손', func: '만지고 잡아요.', x: 16, y: 69.1 },
    leg: { emoji: '🦵', ko: '다리', func: '몸을 지탱해요.', x: 60, y: 78.3 },
    foot: { emoji: '🦶', ko: '발', func: '걷고 뛰어요.', x: 61.7, y: 90.9 }
  };
  var ORDERS = {
    baby: ['eyes', 'ears', 'nose', 'mouth'],
    kids: ['eyes', 'ears', 'nose', 'mouth', 'hand', 'foot'],
    junior: ['eyes', 'ears', 'nose', 'mouth', 'arm', 'hand', 'leg', 'foot'],
    explorer: ['eyes', 'ears', 'nose', 'mouth', 'arm', 'hand', 'leg', 'foot']
  };

  function buildTasks(band) {
    var ids = ORDERS[band] || ORDERS.kids;
    var out = [];
    for (var i = 0; i < 6; i++) {
      /* rotate the order so every round feels a little different */
      var rot = ids.slice(i % ids.length).concat(ids.slice(0, i % ids.length));
      out.push({
        id: 'body-' + band + '-' + i,
        parts: rot.slice(),
        instruction: band === 'explorer' ? '설명을 읽고 알맞은 몸의 자리에 놓아요!' : '몸의 부위를 알맞은 자리에 놓아요!',
        hint: band === 'explorer' ? '그 기능을 하는 몸의 부위가 어디인지 생각해 봐요.' : '부위 이름과 몸의 자리를 하나씩 맞춰 봐요.',
        speak: band === 'explorer' ? '설명을 읽고 알맞은 몸의 자리에 놓아요.' : '몸의 부위를 알맞은 자리에 놓아요.'
      });
    }
    return out;
  }

  var BODY_SVG = '<svg viewBox="0 0 300 460" aria-hidden="true">' +
    '<ellipse cx="150" cy="446" rx="70" ry="10" fill="#E3ECF6"/>' +
    '<line x1="112" y1="220" x2="62" y2="300" stroke="#FFE0B2" stroke-width="22" stroke-linecap="round"/>' +
    '<line x1="188" y1="220" x2="238" y2="300" stroke="#FFE0B2" stroke-width="22" stroke-linecap="round"/>' +
    '<circle cx="52" cy="315" r="16" fill="#FFE0B2"/>' +
    '<circle cx="248" cy="315" r="16" fill="#FFE0B2"/>' +
    '<rect x="108" y="187" width="84" height="130" rx="30" fill="#B6E3F5"/>' +
    '<line x1="132" y1="317" x2="128" y2="400" stroke="#FFE0B2" stroke-width="24" stroke-linecap="round"/>' +
    '<line x1="168" y1="317" x2="172" y2="400" stroke="#FFE0B2" stroke-width="24" stroke-linecap="round"/>' +
    '<ellipse cx="118" cy="414" rx="22" ry="10" fill="#FFE0B2"/>' +
    '<ellipse cx="182" cy="414" rx="22" ry="10" fill="#FFE0B2"/>' +
    '<ellipse cx="66" cy="105" rx="12" ry="18" fill="#FFE0B2"/>' +
    '<ellipse cx="234" cy="105" rx="12" ry="18" fill="#FFE0B2"/>' +
    '<circle cx="150" cy="105" r="82" fill="#FFE9C9"/>' +
    '<path d="M74 84 Q150 8 226 84 Q150 44 74 84 Z" fill="#8D6E63"/>' +
    '</svg>';

  function renderTask(task, env) {
    var band = env.band;
    var explorer = band === 'explorer';
    var slotsHtml = task.parts.map(function (id) {
      var p = PARTS[id];
      return '<button class="body-slot" type="button" data-slot="' + id + '" style="left:' + p.x + '%;top:' + p.y + '%" aria-label="몸의 자리">?</button>';
    }).join('');
    var cardsHtml = task.parts.map(function (id) {
      var p = PARTS[id];
      if (explorer) {
        return '<button class="body-part" type="button" data-part="' + id + '">' +
          '<span class="bp-label">' + esc(p.func) + '</span></button>';
      }
      return '<button class="body-part" type="button" data-part="' + id + '">' +
        '<span class="bp-emoji" aria-hidden="true">' + p.emoji + '</span>' +
        '<span class="bp-label">' + esc(p.ko) + '</span></button>';
    }).join('');

    env.stage.innerHTML = '<div class="bp-wrap">' +
      '<div class="bp-figure" id="bpFigure">' + BODY_SVG + slotsHtml + '</div>' +
      '<p class="bp-func" id="bpFunc">' + (explorer ? '기능 설명을 보고 알맞은 자리를 찾아요.' : '부위를 고르고 몸의 자리를 눌러요.') + '</p>' +
      '<div class="bp-parts" id="bpParts">' + cardsHtml + '</div>' +
      '</div>';

    var partsEl = document.getElementById('bpParts');
    var figure = document.getElementById('bpFigure');
    var funcEl = document.getElementById('bpFunc');
    var selected = null;
    var placed = 0;

    function clearGlow() {
      Array.prototype.forEach.call(env.stage.querySelectorAll('.is-glow'), function (el) { el.classList.remove('is-glow'); });
    }
    env.onGlow(function () {
      clearGlow();
      if (!selected) {
        var first = partsEl.querySelector('.body-part:not(.is-used)');
        if (first) { selected = first.getAttribute('data-part'); first.classList.add('is-selected'); }
      }
      if (!selected) return;
      var card = partsEl.querySelector('.body-part[data-part="' + selected + '"]');
      var slot = figure.querySelector('.body-slot[data-slot="' + selected + '"]');
      if (card) card.classList.add('is-glow');
      if (slot) slot.classList.add('is-glow');
      window.setTimeout(clearGlow, 2600);
    });

    partsEl.addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('.body-part') : null;
      if (!btn || btn.classList.contains('is-used')) return;
      clearGlow();
      Array.prototype.forEach.call(partsEl.querySelectorAll('.body-part'), function (el) { el.classList.remove('is-selected'); });
      if (selected === btn.getAttribute('data-part')) { selected = null; return; }
      selected = btn.getAttribute('data-part');
      btn.classList.add('is-selected');
      EGG.SFX.tap();
      env.setHint('이제 몸에서 알맞은 자리를 눌러요.', 'good');
    });

    figure.addEventListener('click', function (ev) {
      var slot = ev.target.closest ? ev.target.closest('.body-slot') : null;
      if (!slot || slot.classList.contains('is-filled')) return;
      if (!selected) { env.miss('먼저 아래에서 몸의 부위를 하나 골라요.'); return; }
      var sid = slot.getAttribute('data-slot');
      if (sid === selected) {
        var p = PARTS[selected];
        clearGlow();
        slot.classList.add('is-filled');
        slot.textContent = p.emoji;
        var card = partsEl.querySelector('.body-part[data-part="' + selected + '"]');
        if (card) { card.classList.remove('is-selected'); card.classList.add('is-used'); }
        selected = null;
        placed += 1;
        EGG.SFX.pop();
        if (funcEl) funcEl.textContent = p.emoji + ' ' + p.ko + ' — ' + p.func;
        if (placed === task.parts.length) {
          env.solve('몸의 부위를 모두 제자리에 놓았어요! 몸 박사!');
        }
      } else {
        slot.classList.add('is-shake');
        window.setTimeout(function () { slot.classList.remove('is-shake'); }, 420);
        env.miss('이 자리가 아니에요. 어느 부위가 들어갈 자리인지 다시 생각해 봐요.');
      }
    });
  }

  window.EGG_GAME_CONFIG = {
    id: 'body-parts-builder', no: '10', world: 'science', worldLabel: 'Science World',
    title: 'Body Parts Builder', subtitle: '신체 부위 맞추기 · 부위를 알맞은 자리에 놓고 하는 일을 알아요',
    kicker: 'SCIENCE WORLD · 10 · OUR BODY',
    mascot: { img: '../../assets/chars/char-eggmong.jpg', name: '에그몽', line: '눈, 코, 입, 손, 발은 어디에 있고 무엇을 할까요?' },
    howTo: [
      '아래에서 몸의 부위 카드를 하나 눌러요.',
      '몸 그림에서 알맞은 자리를 누르면 쏙 들어가요.',
      '놓은 부위가 하는 간단한 일을 알려줘요. 틀려도 벌점은 없어요.'
    ],
    bandNotes: {
      baby: '얼굴 4부위 (눈·귀·코·입)',
      kids: '6부위 (+손·발)',
      junior: '8부위 (+팔·다리) · 이름으로 맞추기',
      explorer: '8부위 · 기능 설명만 보고 맞추기'
    },
    learning: [
      '눈·귀·코·입이 감각을 느낀다는 간단한 기능을 배워요.',
      '손·발·팔·다리의 간단한 움직임 기능을 배워요.',
      'EXPLORER는 기능 설명을 읽고 부위를 추론해요.'
    ],
    sources: [
      { label: '우리 몸의 감각과 움직임', text: '눈(보기), 귀(듣기), 코(냄새), 입(먹기·말하기), 손(만지기·잡기), 발(걷기·뛰기) 같은 기본 감각·움직임 기능은 초등 과학 교육과정의 공통 내용을 어린이 눈높이로 요약.' },
      { label: '안내', text: '이 놀이는 의료 진단·치료·처방을 위한 것이 아니며, 몸의 간단한 기능만 다루는 교육용 놀이입니다. 몸에 대해 궁금하거나 아픈 곳이 있으면 보호자·선생님과 이야기해요.' }
    ],
    about: '몸 부위 카드를 몸 그림의 알맞은 자리에 놓는 놀이입니다. 각 부위가 하는 간단한 감각·움직임 기능을 한 문장으로 알려줘요.',
    badge: { emoji: '🫀', title: '몸 박사', line: '몸의 부위를 모두 제자리에 놓았어요! 몸 박사 칭호를 받았어요.', speech: '와, 몸의 부위를 모두 맞췄어요! 몸 박사 칭호를 받았어요.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGGEngine.boot(window.EGG_GAME_CONFIG);
})();
