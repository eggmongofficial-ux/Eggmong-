/* EGGMONG 5 Worlds Batch 1A · 04 Brain World — Spot the Difference
   Mechanic: compare two SVG scenes and tap the places that differ. */
(function () {
  'use strict';
  var EGG = window.EGG5W;
  var esc = EGG.esc;

  /* Each element: { hot:[x,y], label, base: svg, alt: svg }
     Drawn in array order. The first N elements become the N differences. */
  var SCENES = {
    garden: {
      name: '정원',
      bg: '<rect x="0" y="0" width="400" height="180" fill="#DDF0FF"/><rect x="0" y="180" width="400" height="80" fill="#CDEFD6"/>' +
          '<circle cx="60" cy="200" r="16" fill="#B9E4C9"/><circle cx="360" cy="214" r="22" fill="#B9E4C9"/>' +
          '<rect x="150" y="124" width="112" height="72" fill="#FFF3E0"/>',
      elements: [
        { hot: [335, 42], label: '해 색깔',
          base: '<circle cx="335" cy="42" r="22" fill="#FFD54F"/>',
          alt: '<circle cx="335" cy="42" r="22" fill="#FFA726"/>' },
        { hot: [98, 42], label: '구름 수',
          base: '<g fill="#FFFFFF"><ellipse cx="70" cy="44" rx="26" ry="14"/><ellipse cx="92" cy="38" rx="18" ry="12"/><ellipse cx="150" cy="36" rx="22" ry="12"/><ellipse cx="170" cy="42" rx="16" ry="10"/></g>',
          alt: '<g fill="#FFFFFF"><ellipse cx="70" cy="44" rx="26" ry="14"/><ellipse cx="92" cy="38" rx="18" ry="12"/></g>' },
        { hot: [201, 98], label: '지붕 색깔',
          base: '<polygon points="138,124 264,124 201,68" fill="#FF8A80"/>',
          alt: '<polygon points="138,124 264,124 201,68" fill="#64B5F6"/>' },
        { hot: [206, 172], label: '문 색깔',
          base: '<rect x="190" y="150" width="32" height="46" rx="4" fill="#A1887F"/><circle cx="215" cy="174" r="3" fill="#FFD54F"/>',
          alt: '<rect x="190" y="150" width="32" height="46" rx="4" fill="#66BB6A"/><circle cx="215" cy="174" r="3" fill="#FFD54F"/>' },
        { hot: [242, 144], label: '창문 수',
          base: '<rect x="158" y="132" width="22" height="22" rx="4" fill="#90CAF9"/><rect x="232" y="132" width="22" height="22" rx="4" fill="#90CAF9"/>',
          alt: '<rect x="158" y="132" width="22" height="22" rx="4" fill="#90CAF9"/>' },
        { hot: [92, 214], label: '꽃 수',
          base: '<g><circle cx="52" cy="210" r="7" fill="#FF91B5"/><circle cx="82" cy="214" r="7" fill="#FFD54F"/><circle cx="112" cy="210" r="7" fill="#B6A0F5"/></g>',
          alt: '<g><circle cx="52" cy="210" r="7" fill="#FF91B5"/><circle cx="82" cy="214" r="7" fill="#FFD54F"/></g>' },
        { hot: [318, 78], label: '새 수',
          base: '<path d="M292 68 q8 -8 16 0 q8 -8 16 0" fill="none" stroke="#5A6C85" stroke-width="3" stroke-linecap="round"/>',
          alt: '<path d="M292 68 q8 -8 16 0 q8 -8 16 0" fill="none" stroke="#5A6C85" stroke-width="3" stroke-linecap="round"/><path d="M330 92 q7 -7 14 0 q7 -7 14 0" fill="none" stroke="#5A6C85" stroke-width="3" stroke-linecap="round"/>' },
        { hot: [38, 148], label: '사과 수',
          base: '<rect x="34" y="150" width="12" height="46" rx="4" fill="#A1887F"/><circle cx="40" cy="128" r="34" fill="#8BD3A0"/><circle cx="28" cy="122" r="5" fill="#FF6B7A"/><circle cx="50" cy="126" r="5" fill="#FF6B7A"/><circle cx="38" cy="142" r="5" fill="#FF6B7A"/>',
          alt: '<rect x="34" y="150" width="12" height="46" rx="4" fill="#A1887F"/><circle cx="40" cy="128" r="34" fill="#8BD3A0"/><circle cx="28" cy="122" r="5" fill="#FF6B7A"/><circle cx="50" cy="126" r="5" fill="#FF6B7A"/>' },
        { hot: [308, 198], label: '울타리 기둥 수',
          base: '<g fill="#E6C79C"><rect x="272" y="184" width="10" height="32" rx="3"/><rect x="290" y="184" width="10" height="32" rx="3"/><rect x="308" y="184" width="10" height="32" rx="3"/><rect x="326" y="184" width="10" height="32" rx="3"/></g>',
          alt: '<g fill="#E6C79C"><rect x="272" y="184" width="10" height="32" rx="3"/><rect x="290" y="184" width="10" height="32" rx="3"/><rect x="308" y="184" width="10" height="32" rx="3"/></g>' },
        { hot: [232, 78], label: '굴뚝 연기',
          base: '<rect x="225" y="92" width="14" height="24" fill="#C59B6D"/><circle cx="232" cy="80" r="8" fill="#E3ECF6"/><circle cx="238" cy="64" r="6" fill="#E3ECF6"/>',
          alt: '<rect x="225" y="92" width="14" height="24" fill="#C59B6D"/>' }
      ],
      body: '<rect x="150" y="124" width="112" height="72" fill="#FFF3E0"/><rect x="112" y="176" width="38" height="20" fill="#FFF3E0" opacity="0"/>',
      pre: '<rect x="150" y="124" width="112" height="72" fill="#FFF3E0"/>'
    },
    room: {
      name: '방',
      bg: '<rect x="0" y="0" width="400" height="260" fill="#FFF6E5"/><rect x="0" y="190" width="400" height="70" fill="#E8D9C5"/>',
      elements: [
        { hot: [102, 170], label: '소파 쿠션 색',
          base: '<rect x="36" y="146" width="128" height="46" rx="14" fill="#FFCCBC"/><rect x="52" y="140" width="44" height="24" rx="10" fill="#FFAB91"/><rect x="104" y="140" width="44" height="24" rx="10" fill="#FFAB91"/>',
          alt: '<rect x="36" y="146" width="128" height="46" rx="14" fill="#FFCCBC"/><rect x="52" y="140" width="44" height="24" rx="10" fill="#90CAF9"/><rect x="104" y="140" width="44" height="24" rx="10" fill="#FFAB91"/>' },
        { hot: [306, 86], label: '전등 색',
          base: '<rect x="302" y="118" width="8" height="42" fill="#C59B6D"/><polygon points="278,118 334,118 318,78 294,78" fill="#FFD54F"/>',
          alt: '<rect x="302" y="118" width="8" height="42" fill="#C59B6D"/><polygon points="278,118 334,118 318,78 294,78" fill="#FF8A80"/>' },
        { hot: [200, 62], label: '시계 바늘',
          base: '<circle cx="200" cy="62" r="24" fill="#FFFFFF"/><circle cx="200" cy="62" r="24" fill="none" stroke="#B9CDE3" stroke-width="3"/><line x1="200" y1="62" x2="200" y2="44" stroke="#34445C" stroke-width="4" stroke-linecap="round"/>',
          alt: '<circle cx="200" cy="62" r="24" fill="#FFFFFF"/><circle cx="200" cy="62" r="24" fill="none" stroke="#B9CDE3" stroke-width="3"/><line x1="200" y1="62" x2="218" y2="62" stroke="#34445C" stroke-width="4" stroke-linecap="round"/>' },
        { hot: [126, 66], label: '액자 수',
          base: '<rect x="62" y="44" width="36" height="44" rx="4" fill="#B39DDB"/><rect x="112" y="44" width="36" height="44" rx="4" fill="#FFB477"/>',
          alt: '<rect x="62" y="44" width="36" height="44" rx="4" fill="#B39DDB"/>' },
        { hot: [76, 104], label: '책 수',
          base: '<rect x="30" y="118" width="112" height="8" rx="3" fill="#C59B6D"/><g><rect x="42" y="96" width="10" height="22" fill="#64B5F6"/><rect x="56" y="92" width="10" height="26" fill="#FF91B5"/><rect x="70" y="98" width="10" height="20" fill="#FFD54F"/><rect x="84" y="94" width="10" height="24" fill="#75DCC1"/></g>',
          alt: '<rect x="30" y="118" width="112" height="8" rx="3" fill="#C59B6D"/><g><rect x="42" y="96" width="10" height="22" fill="#64B5F6"/><rect x="56" y="92" width="10" height="26" fill="#FF91B5"/><rect x="70" y="98" width="10" height="20" fill="#FFD54F"/></g>' },
        { hot: [252, 186], label: '화분 색',
          base: '<rect x="236" y="176" width="34" height="28" rx="6" fill="#A1887F"/><circle cx="253" cy="164" r="14" fill="#8BD3A0"/><circle cx="242" cy="158" r="8" fill="#8BD3A0"/>',
          alt: '<rect x="236" y="176" width="34" height="28" rx="6" fill="#81C784"/><circle cx="253" cy="164" r="14" fill="#8BD3A0"/><circle cx="242" cy="158" r="8" fill="#8BD3A0"/>' },
        { hot: [200, 228], label: '러그 줄무늬 수',
          base: '<rect x="128" y="208" width="148" height="36" rx="10" fill="#DDE6F5"/><rect x="140" y="218" width="124" height="6" rx="3" fill="#FFB477"/><rect x="140" y="228" width="124" height="6" rx="3" fill="#FFB477"/>',
          alt: '<rect x="128" y="208" width="148" height="36" rx="10" fill="#DDE6F5"/><rect x="140" y="218" width="124" height="6" rx="3" fill="#FFB477"/>' },
        { hot: [340, 142], label: '창문 커튼 색',
          base: '<rect x="318" y="126" width="46" height="56" rx="4" fill="#CDEBFF"/><rect x="310" y="122" width="12" height="64" rx="4" fill="#FFB4D1"/><rect x="360" y="122" width="12" height="64" rx="4" fill="#FFB4D1"/>',
          alt: '<rect x="318" y="126" width="46" height="56" rx="4" fill="#CDEBFF"/><rect x="310" y="122" width="12" height="64" rx="4" fill="#75DCC1"/><rect x="360" y="122" width="12" height="64" rx="4" fill="#75DCC1"/>' },
        { hot: [334, 200], label: '컵',
          base: '<ellipse cx="334" cy="214" rx="30" ry="8" fill="#E3D5BE"/><rect x="326" y="190" width="18" height="20" rx="4" fill="#64B5F6"/>',
          alt: '<ellipse cx="334" cy="214" rx="30" ry="8" fill="#E3D5BE"/>' }
      ],
      pre: ''
    },
    space: {
      name: '우주',
      bg: '<rect x="0" y="0" width="400" height="260" fill="#46578F"/><rect x="0" y="230" width="400" height="30" fill="#3B4A7C"/>',
      elements: [
        { hot: [60, 44], label: '별 하나',
          base: '<g fill="#FFF3C4"><circle cx="60" cy="44" r="4"/><circle cx="120" cy="28" r="3"/><circle cx="180" cy="46" r="4"/><circle cx="260" cy="30" r="3"/><circle cx="380" cy="40" r="4"/></g>',
          alt: '<g fill="#FFF3C4"><circle cx="120" cy="28" r="3"/><circle cx="180" cy="46" r="4"/><circle cx="260" cy="30" r="3"/><circle cx="380" cy="40" r="4"/></g>' },
        { hot: [122, 122], label: '토성의 고리',
          base: '<circle cx="122" cy="122" r="30" fill="#FFD9A0"/><ellipse cx="122" cy="122" rx="48" ry="12" fill="none" stroke="#FFE9C4" stroke-width="5"/>',
          alt: '<circle cx="122" cy="122" r="30" fill="#FFD9A0"/>' },
        { hot: [236, 84], label: '행성 색',
          base: '<circle cx="236" cy="84" r="22" fill="#FF91B5"/><circle cx="228" cy="78" r="6" fill="#FFB4D1"/>',
          alt: '<circle cx="236" cy="84" r="22" fill="#75DCC1"/><circle cx="228" cy="78" r="6" fill="#A8F0DE"/>' },
        { hot: [308, 172], label: '로켓 창문 수',
          base: '<polygon points="286,150 330,150 344,192 272,192" fill="#E6ECFA"/><polygon points="286,150 330,150 320,122 296,122" fill="#FF8A80"/><circle cx="300" cy="164" r="7" fill="#64B5F6"/><circle cx="318" cy="164" r="7" fill="#64B5F6"/>',
          alt: '<polygon points="286,150 330,150 344,192 272,192" fill="#E6ECFA"/><polygon points="286,150 330,150 320,122 296,122" fill="#FF8A80"/><circle cx="300" cy="164" r="7" fill="#64B5F6"/>' },
        { hot: [346, 62], label: '달 분화구 수',
          base: '<circle cx="346" cy="62" r="20" fill="#E3ECF6"/><circle cx="340" cy="56" r="5" fill="#C4D5E8"/><circle cx="352" cy="68" r="4" fill="#C4D5E8"/>',
          alt: '<circle cx="346" cy="62" r="20" fill="#E3ECF6"/><circle cx="340" cy="56" r="5" fill="#C4D5E8"/>' },
        { hot: [80, 200], label: '운석 수',
          base: '<g fill="#B6A0F5"><circle cx="60" cy="198" r="10"/><circle cx="86" cy="210" r="7"/><circle cx="104" cy="196" r="6"/></g>',
          alt: '<g fill="#B6A0F5"><circle cx="60" cy="198" r="10"/><circle cx="86" cy="210" r="7"/></g>' },
        { hot: [200, 218], label: '깃발 색',
          base: '<line x1="196" y1="188" x2="196" y2="232" stroke="#E6ECFA" stroke-width="4"/><polygon points="196,188 232,198 196,208" fill="#FF8A80"/>',
          alt: '<line x1="196" y1="188" x2="196" y2="232" stroke="#E6ECFA" stroke-width="4"/><polygon points="196,188 232,198 196,208" fill="#64B5F6"/>' },
        { hot: [252, 208], label: '혜성',
          base: '<circle cx="252" cy="208" r="8" fill="#FFD54F"/><polygon points="252,200 300,196 260,214" fill="#FFE9A8" opacity="0.8"/>',
          alt: '' },
        { hot: [176, 28], label: '별 색',
          base: '<rect x="168" y="20" width="16" height="16" fill="#FFD54F" transform="rotate(45 176 28)"/>',
          alt: '<rect x="168" y="20" width="16" height="16" fill="#FF91B5" transform="rotate(45 176 28)"/>' }
      ],
      pre: ''
    }
  };

  var DIFF_COUNT = { baby: 4, kids: 5, junior: 6, explorer: 7 };
  var ORDER = ['garden', 'room', 'space', 'garden', 'room', 'space'];

  function sceneById(id) { return SCENES[id] || SCENES.garden; }

  function buildTasks(band) {
    var D = DIFF_COUNT[band] || 5;
    return ORDER.map(function (sceneId, idx) {
      var sc = sceneById(sceneId);
      var diffs = [];
      for (var i = 0; i < D && i < sc.elements.length; i++) {
        diffs.push({ i: i, hot: sc.elements[i].hot, label: sc.elements[i].label });
      }
      return {
        id: 'spot-' + band + '-' + idx,
        sceneId: sceneId,
        sceneName: sc.name,
        diffCount: D,
        diffs: diffs,
        instruction: '두 그림을 비교해서 서로 다른 곳 ' + D + '군데를 찾아 눌러요!',
        hint: '색깔, 개수, 있고 없음을 하나씩 비교해 봐요.',
        speak: '두 그림을 비교해서 서로 다른 곳 ' + D + '군데를 찾아 눌러요.'
      };
    });
  }

  function sceneSvg(sceneId, changedSet) {
    var sc = sceneById(sceneId);
    var s = '<svg viewBox="0 0 400 260" role="img" aria-label="' + esc(sc.name) + ' 그림">' + sc.bg;
    sc.elements.forEach(function (el, i) {
      s += (changedSet && changedSet[i]) ? el.alt : el.base;
    });
    s += '</svg>';
    return s;
  }

  function renderTask(task, env) {
    var sc = sceneById(task.sceneId);
    var D = task.diffCount;
    var found = {};
    var foundCount = 0;

    function hotHtml(side) {
      var h = '';
      task.diffs.forEach(function (d) {
        var left = (d.hot[0] / 400 * 100).toFixed(2);
        var top = (d.hot[1] / 260 * 100).toFixed(2);
        h += '<button class="spot-hot" type="button" data-side="' + side + '" data-diff="' + d.i + '" style="left:' + left + '%;top:' + top + '%" aria-label="' + (side === 'A' ? '그림 A' : '그림 B') + ' 다른 곳 ' + (d.i + 1) + '">✓</button>';
      });
      return h;
    }

    function changedForB() {
      var set = {};
      for (var k = 0; k < D; k++) set[k] = true;
      return set;
    }

    env.stage.innerHTML =
      '<div class="spot-wrap">' +
        '<div class="spot-scene" data-side="A" data-scene="' + esc(task.sceneId) + '">' +
          '<span class="spot-scene-label">그림 A</span>' + sceneSvg(task.sceneId, null) + hotHtml('A') +
        '</div>' +
        '<div class="spot-scene" data-side="B" data-scene="' + esc(task.sceneId) + '">' +
          '<span class="spot-scene-label">그림 B</span>' + sceneSvg(task.sceneId, changedForB()) + hotHtml('B') +
        '</div>' +
      '</div>' +
      '<p class="spot-count" id="spotCount">찾은 곳 0 / ' + D + '</p>';

    function refreshB() {
      var b = env.stage.querySelector('.spot-scene[data-side="B"] svg');
      if (b) b.outerHTML = sceneSvg(task.sceneId, changedForB());
    }

    function clearGlow() {
      Array.prototype.forEach.call(env.stage.querySelectorAll('.spot-hot.is-glow'), function (el) { el.classList.remove('is-glow'); });
    }

    env.onGlow(function () {
      clearGlow();
      for (var i = 0; i < D; i++) {
        if (!found[i]) {
          var el = env.stage.querySelector('.spot-hot[data-side="B"][data-diff="' + i + '"]');
          if (el) el.classList.add('is-glow');
          window.setTimeout(clearGlow, 2600);
          break;
        }
      }
    });

    env.stage.addEventListener('click', function (ev) {
      var t = ev.target;
      var hot = t.closest ? t.closest('.spot-hot') : null;
      if (hot) {
        var di = hot.getAttribute('data-diff');
        if (found[di]) return;
        found[di] = true;
        foundCount += 1;
        clearGlow();
        EGG.SFX.pop();
        Array.prototype.forEach.call(env.stage.querySelectorAll('.spot-hot[data-diff="' + di + '"]'), function (el) {
          el.classList.add('is-found');
        });
        refreshB();
        var c = document.getElementById('spotCount');
        if (c) c.textContent = '찾은 곳 ' + foundCount + ' / ' + D;
        if (foundCount >= D) {
          env.solve('다른 곳을 모두 찾았어요! 관찰력 최고!');
        } else {
          env.setHint('잘 찾았어요! ' + (D - foundCount) + '군데 더 찾아봐요.', 'good');
        }
        return;
      }
      if (t.closest && t.closest('.spot-scene')) {
        env.miss('자세히 살펴봐요. 서로 다른 곳을 찾아 눌러요.');
      }
    });
  }

  window.EGG_GAME_CONFIG = {
    id: 'spot-the-difference', no: '04', world: 'brain', worldLabel: 'Brain World',
    title: 'Spot the Difference', subtitle: '다른 그림 찾기 · 두 장면에서 다른 곳을 찾아요',
    kicker: 'BRAIN WORLD · 04 · OBSERVATION',
    mascot: { img: '../../assets/chars/char-qumong.jpg', name: '쿠몽', line: '둘 중에 다른 곳이 몇 군데 있어요! 같이 찾아봐요.' },
    howTo: [
      '그림 A와 그림 B를 나란히 놓고 비교해요.',
      '서로 다른 곳을 찾아 누르면 초록색 ✓ 표시가 생겨요.',
      '두 그림 중 어느 쪽을 눌러도 괜찮아요. 틀려도 벌점은 없어요.'
    ],
    bandNotes: {
      baby: '정원 그림 · 다른 곳 4군데',
      kids: '정원/방/우주 · 다른 곳 5군데',
      junior: '정원/방/우주 · 다른 곳 6군데',
      explorer: '정원/방/우주 · 다른 곳 7군데'
    },
    learning: [
      '세부를 꼼꼼히 비교하는 관찰력과 집중력을 키워요.',
      '색·개수·있고 없음 같은 차이의 종류를 말로 표현해요.',
      '"찾은 곳/남은 곳"을 세며 수 감각도 함께 연습해요.'
    ],
    sources: [
      { label: '장면 그림', text: '정원·방·우주 장면은 이 놀이를 위해 직접 그린 인라인 SVG 도형으로만 만들었습니다. 외부 이미지·사진 사용 없음.' }
    ],
    about: '두 장면(그림 A·그림 B)을 비교해 서로 다른 곳을 찾아 누르는 관찰력 놀이입니다. 모든 장면은 직접 만든 SVG 도형이며, 차이는 색깔·개수·있고 없음으로 구성했습니다.',
    badge: { emoji: '🔍', title: '관찰 명탐정', line: '다른 곳을 모두 찾아냈어요! 작은 차이도 놓치지 않네요.', speech: '와, 다른 곳을 모두 찾았어요! 관찰 명탐정 칭호를 받았어요.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGGEngine.boot(window.EGG_GAME_CONFIG);
})();
