/* ============================================================
   EGGMONG — eggmong.net (single page, no framework)
   ------------------------------------------------------------
   LINKS      shop / social addresses
   ROADMAP    12 themes, what is available now and what is planned
   FRIENDS    the nine characters
   FREE CLUB  adult signup posted to a Google Form; the two PDFs are
              plain files in files/ and are linked directly
   ============================================================ */

const LINKS = {
  etsy: 'https://www.etsy.com/shop/EggmongShop',
  amazon: 'https://www.amazon.com/dp/B0HWNDBHZT',
  instagram: 'https://www.instagram.com/eggmongtv/',
  linktree: 'https://linktr.ee/eggmongtv',
  email: 'eggmong.official@gmail.com'
};

/* Free club signup. Each entry lands in a Google Form owned by
   eggmong.official@gmail.com — the full member list lives in that Google
   account, never in this page. Signups are for adults (18+) only; the page
   never asks for anything about a child. */
const CLUB_FORM = {
  action: 'https://docs.google.com/forms/d/e/1FAIpQLSfFLwrgyg5H4PAAqBV8shDyk4GaAiDWLLqgdai1_f5_a7lDKg/formResponse',
  entries: { email: 'entry.749384017', role: 'entry.127415508' }
};

/* Free downloads. Both a real file in files/ (plain web) and the same PDF
   inside downloads.js as base64 (a mini-app cannot serve PDF files, so it
   hands over a blob instead). */
const FILE_INFO = {
  sample: { href: 'files/eggmong-abc-free-2p.pdf', name: 'EGGMONG-ABC-free-2-pages.pdf' },
  stickers: { href: 'files/qumong-reward-stickers.pdf', name: 'EGGMONG-Qumong-reward-stickers.pdf' }
};

const ROADMAP = [
  { n: '01', title: 'Hello Eggmong + ABC', status: 'now', sub: '26 letters · 10 original songs',
    body: 'An 80-page workbook: 52 letter pages in uppercase and lowercase with stroke order, 28 flashcards, 8 talk cards, a progress chart and a certificate — with 10 songs.' },
  { n: '02', title: 'ABC Phonics', status: 'ready', sub: 'Letter sounds & first words',
    meta: 'Workbook ready · 58 pages · 26 sounds · 19 word families',
    body: 'A 58-page workbook: one letter sound at a time, then 19 word families blended in order — c + a + t = cat — with a read-and-match review after every unit.' },
  { n: '03', title: 'Numbers & Counting', status: 'ready', sub: '0 to 100, one number at a time',
    meta: 'Workbook ready · 80 pages · 10 songs · certificate',
    body: 'An 80-page workbook: 0 to 10 one number at a time, then 11–20, then the tens up to one hundred, with ten frames, first math, games and an answer key.' },
  { n: '04', title: 'Colors & Shapes', status: 'ready', sub: 'Colors, mixing, shapes & patterns',
    meta: 'Workbook ready · 80 pages · 10 songs · color + B&W',
    body: 'An 80-page workbook: six first colors and mixing, then circles, squares, triangles, stars and more — every page marked COLOR or B&W PRINT.' },
  { n: '05', title: 'Family & Friends', status: 'ready', sub: 'Family words, friends & kind words',
    meta: 'Workbook ready · 80 pages · 10 songs · certificate',
    body: 'An 80-page workbook: mom, dad, baby, me — say, trace, find — then grandma, grandpa, brother and sister, a family tree, friends, sharing, home routines and kind words, with 10 songs.' },
  { n: '06', title: 'Animals', status: 'ready', sub: 'Pets, farm, wild & animal sounds',
    meta: 'Workbook ready · 80 pages · 10 songs · certificate',
    body: 'An 80-page workbook: pets and backyard animals, farm animals and their sounds, wild animals, big and small, sea and sky — with 10 animal songs.' },
  { n: '07', title: 'Transportation & Travel', status: 'ready', sub: 'On the road, tracks, air & water',
    meta: 'Workbook ready · 80 pages · 10 songs · certificate',
    body: 'An 80-page workbook: cars, buses and bicycles on the road, trains on the tracks, planes in the air and boats on the water — with land, air or water sorting, vehicle sounds, 10 songs and a certificate.' },
  { n: '08', title: 'Body & Movement', status: 'ready', sub: 'Body parts & action words',
    meta: 'Workbook ready · 80 pages · 10 songs · certificate',
    body: 'An 80-page workbook: my head and face, my arms and hands, my legs and feet, then move your body — clap, wave, stomp, jump and run — with 10 songs, games and a certificate.' },
  { n: '09', title: 'Feelings & Emotions', status: 'ready', sub: 'How do I feel?',
    meta: 'Workbook ready · 80 pages · 10 songs · on sale next',
    body: 'An 80-page workbook: fifteen feeling words to say, trace and find, faces to match and cut out, a feelings board game, calm-down steps, ten songs with listening pages and a full answer key. Finished — the Etsy and Amazon listings go up next.' },
  { n: '10', title: 'Food & Daily Life', status: 'ready', sub: 'Meals & routines',
    meta: 'Workbook ready · 80 pages · 10 songs · on sale next',
    body: 'An 80-page workbook: first food words, a food basket to cut and paste, healthy versus sometimes, meals and daily routines, ten songs and a certificate. Finished — the Etsy and Amazon listings go up next.' },
  { n: '11', title: 'Seasons, Weather & Nature', status: 'ready', sub: 'Sky, rain, snow',
    meta: 'Workbook ready · 80 pages · 10 songs · on sale next',
    body: 'An 80-page workbook: the four seasons, weather words, the sky above us, plants and what we wear — with tracing, matching, counting, a nature trail, ten songs with listening pages and a full answer key. Finished — the Etsy and Amazon listings go up next.' },
  { n: '12', title: 'Places & Community', status: 'ready', sub: 'Around the neighborhood',
    meta: 'Workbook ready · 80 pages · 10 songs · on sale next',
    body: 'An 80-page workbook: places around town — home, school, park, store, hospital, library — the helpers who work there and how we help each other, with ten songs with listening pages, a community trail, games and a full answer key. Finished — the Etsy and Amazon listings go up next.' }
];

const FRIENDS = [
  { img: 'char-eggmong.jpg', name: 'Eggmong', role: 'Blue suit, purple bow tie',
    body: 'A friendly leader who loves saying hello and welcoming new friends.' },
  { img: 'char-bemong.jpg', name: 'Bemong', role: 'Rainbow scarf',
    body: 'A gentle friend who encourages children to learn at their own pace.' },
  { img: 'char-qumong.jpg', name: 'Qumong', role: 'Pink bow, pearl collar',
    body: 'A cheerful friend who celebrates small learning achievements.' },
  { img: 'char-jjamong.jpg', name: 'Jjamong', role: 'Propeller cap, overalls',
    body: 'A curious builder who loves exploring letters, shapes and patterns.' },
  { img: 'char-shumong.jpg', name: 'Shumong', role: 'Flying robot, star wand',
    body: 'A flying robot who helps children practise letter sounds.' },
  { img: 'char-raramong.jpg', name: 'Raramong', role: 'Purple fairy, heart wand',
    body: 'A musical fairy who brings learning to life through melodies.' },
  { img: 'char-rocco.jpg', name: 'Rocco', role: 'Smiley robot',
    body: 'A patient robot friend who encourages children to try again.' },
  { img: 'char-byeolsarang.jpg', name: 'Byeolsarang', role: 'Star wand, rainbow skirt',
    body: 'A star-loving friend who celebrates progress and imagination.' },
  { img: 'char-tamong.jpg', name: 'Tamong', role: 'The flying night bus',
    body: 'A magical flying bus that takes the friends on learning adventures.' }
];

/* ------------------------------------------------------------------ */
document.documentElement.classList.add('js');

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* storage that never throws (a view-only link may sandbox it) */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (_) {} },
  remove(k) { try { localStorage.removeItem(k); } catch (_) {} }
};

/* ---------- brand protection ----------
   EGGMONG, EGGMONG EDUCATION, Humpty Band and the nine friends keep their
   own spelling in any language, so text this file renders gets the same
   class="notranslate" wrapper the static HTML carries. */
const BRAND_NAMES = ['EGGMONG EDUCATION', 'EGGMONG ENGLISH', 'Humpty Band',
  'Eggmong', 'Bemong', 'Qumong', 'Jjamong', 'Shumong', 'Raramong',
  'Byeolsarang', 'Tamong', 'Rocco']
  .sort((a, b) => b.length - a.length)
  .map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const BRAND_RE = new RegExp('(^|[^A-Za-z])( ?)(' + BRAND_NAMES.join('|') + ')([\u2019]s)?( ?)(?![A-Za-z])', 'g');
/* the neighbouring space moves inside the wrapper: Google Translate trims the
   edges of what it translates, and this keeps a gap around the name */
const nt = s => String(s).replace(BRAND_RE,
  (m, pre, sp1, name, poss, sp2) =>
    `${pre}<span class="notranslate">${sp1}${name}${poss || ''}${sp2}</span>`);

/* ---------- roadmap ---------- */
const rmList = $('#roadmapList');
if (rmList) {
  rmList.innerHTML = ROADMAP.map(t => `
    <li>
      <button class="rm${t.status === 'now' ? ' now-card' : ''}" type="button" aria-expanded="false">
        <span class="rm-top">
          <span class="rm-num">${t.n}</span>
          <span class="st ${t.status || ''}">${t.status === 'now' ? 'Theme 1 ready' : t.status === 'ready' ? 'Workbook ready' : t.status === 'next' ? 'Coming next' : 'Planned'}</span>
        </span>
        <span class="rm-t">${nt(t.title)}<small>${nt(t.sub)}</small></span>
        <span class="rm-songs">${t.meta ? nt(t.meta) : (t.status === 'now' ? '10 songs' : '10 planned songs') + ' · workbook · sheets · talk cards'}</span>
        <span class="rm-body">${nt(t.body)}</span>
      </button>
    </li>`).join('');
  rmList.addEventListener('click', e => {
    const b = e.target.closest('.rm');
    if (!b) return;
    const open = b.classList.contains('open');
    $$('.rm', rmList).forEach(x => { x.classList.remove('open'); x.setAttribute('aria-expanded', 'false'); });
    if (!open) { b.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
  });
}

/* ---------- friends ---------- */
const frList = $('#friendList');
if (frList) {
  frList.innerHTML = FRIENDS.map(f => `
    <li>
      <button class="fr" type="button" aria-expanded="false">
        <img src="img/${f.img}" class="notranslate" alt="${f.name}" loading="lazy">
        <b class="notranslate">${f.name}</b>
        <span>${f.role}</span>
        <p>${f.body}</p>
      </button>
    </li>`).join('');
  frList.addEventListener('click', e => {
    const b = e.target.closest('.fr');
    if (!b) return;
    const open = b.classList.contains('open');
    $$('.fr', frList).forEach(x => { x.classList.remove('open'); x.setAttribute('aria-expanded', 'false'); });
    if (!open) { b.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
  });
}

/* ---------- audio ---------- */
const audio = new Audio();
audio.preload = 'none';
let current = null;

const minibar = $('#minibar'), mpTitle = $('#mpTitle'), mpTrack = $('#mpTrack'),
      mpFill = $('#mpFill'), mpToggle = $('#mpToggle'), mpClose = $('#mpClose');

function fmt(s) {
  if (!isFinite(s)) return '0:00';
  return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
}

function icon(el, playing) {
  el.innerHTML = playing
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5h3v14H8zM13 5h3v14h-3z"/></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true" style="margin-left:2px"><path d="M8 5.5v13l11-6.5z"/></svg>';
}

function resetTracks() {
  $$('.track').forEach(t => {
    t.classList.remove('playing');
    const i = $('.tbar i', t); if (i) i.style.width = '0%';
    $('.ttime', t).textContent = '0:00';
    icon($('.tp', t), false);
    $('.tp', t).setAttribute('aria-label', 'Play ' + t.dataset.title + ' sample');
  });
}

function playTrack(track) {
  if (current === track && !audio.paused) { audio.pause(); return; }
  if (current !== track) {
    audio.src = track.dataset.src;
    current = track;
    resetTracks();
  }
  audio.play().catch(() => {});
}

$$('.track').forEach(track => {
  const btn = $('.tp', track);
  btn.addEventListener('click', () => playTrack(track));
});

audio.addEventListener('play', () => {
  if (!current) return;
  resetTracksKeep(current);
  current.classList.add('playing');
  icon($('.tp', current), true);
  $('.tp', current).setAttribute('aria-label', 'Pause ' + current.dataset.title + ' sample');
  minibar.hidden = false;
  mpTitle.innerHTML = nt(current.dataset.title);
  mpTrack.textContent = current.dataset.track + ' · FREE SAMPLE';
  icon(mpToggle, true);
  mpToggle.setAttribute('aria-label', 'Pause');
});
function resetTracksKeep(keep) {
  $$('.track').forEach(t => {
    if (t === keep) return;
    t.classList.remove('playing');
    const i = $('.tbar i', t); if (i) i.style.width = '0%';
    icon($('.tp', t), false);
  });
}
audio.addEventListener('pause', () => {
  if (!current) return;
  current.classList.remove('playing');
  icon($('.tp', current), false);
  $('.tp', current).setAttribute('aria-label', 'Play ' + current.dataset.title + ' sample');
  icon(mpToggle, false);
  mpToggle.setAttribute('aria-label', 'Play');
});
audio.addEventListener('timeupdate', () => {
  if (!current) return;
  const p = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
  const bar = $('.tbar i', current);
  if (bar) bar.style.width = p + '%';
  $('.ttime', current).textContent = fmt(audio.currentTime);
  mpFill.style.width = p + '%';
});
audio.addEventListener('ended', () => {
  resetTracks();
  mpFill.style.width = '0%';
});

mpToggle.addEventListener('click', () => {
  if (audio.paused) audio.play().catch(() => {}); else audio.pause();
});
mpClose.addEventListener('click', () => {
  audio.pause();
  audio.removeAttribute('src');
  audio.load();
  current = null;
  resetTracks();
  minibar.hidden = true;
});

/* ---------- books: stage filter + look-inside dialog ---------- */
const bookDialog = $('#bookDialog'), bdContent = $('#bdContent');
const bookGrid = $('#bookgrid');
if (bookGrid && bookDialog && bdContent) {
  const cards = $$('.bk', bookGrid);
  const total = cards.length;
  const chips = $$('.fchip');
  const count = $('#filterCount');
  const NAMES = { letters: 'Letters & Sounds', numbers: 'Numbers & Colors', world: 'Family & Animals', travel: 'Travel & Body', feelings: 'Feelings & Food', community: 'Nature & Community' };

  function filterBooks(key) {
    let shown = 0;
    cards.forEach(c => {
      const on = key === 'all' || c.dataset.stage === key;
      c.hidden = !on;
      if (on) shown++;
    });
    chips.forEach(b => {
      const on = b.dataset.filter === key;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (count) {
      count.textContent = key === 'all'
        ? 'Showing all ' + total + ' books'
        : 'Showing ' + shown + ' of ' + total + ' books · ' + NAMES[key];
    }
  }
  chips.forEach(b => b.addEventListener('click', () => filterBooks(b.dataset.filter)));

  let lastHit = null;
  function openLookInside(e) {
    const hit = e.target.closest('.bk-hit');
    if (!hit) return;
    const card = hit.closest('.bk');
    const tpl = card && $('template', card);
    if (!tpl) return;
    lastHit = hit;
    bdContent.innerHTML = tpl.innerHTML;
    const title = $('.bd-title', bdContent);
    if (title) title.id = 'bdTitle';
    if (typeof bookDialog.showModal === 'function') bookDialog.showModal();
    else bookDialog.setAttribute('open', '');
    const closeBtn = $('#bdClose');
    if (closeBtn) closeBtn.focus();
  }
  bookGrid.addEventListener('click', openLookInside);
  const mathGrid = $('#mathgrid');
  if (mathGrid) mathGrid.addEventListener('click', openLookInside);
  const bdClose = $('#bdClose');
  if (bdClose) bdClose.addEventListener('click', () => {
    if (typeof bookDialog.close === 'function') bookDialog.close();
    else bookDialog.removeAttribute('open');
  });
  bookDialog.addEventListener('click', e => {
    if (e.target === bookDialog) {
      if (typeof bookDialog.close === 'function') bookDialog.close();
      else bookDialog.removeAttribute('open');
    }
  });
  bookDialog.addEventListener('close', () => { if (lastHit) lastHit.focus(); });
}

/* ---------- 6-world filter pills (kid zone) ---------- */
(function worldFilter() {
  const list = document.getElementById('worldList');
  const pills = $$('.hfilter[data-world-filter]');
  const count = document.getElementById('hubCount');
  if (!list || !pills.length) return;
  const cards = $$('.wcard', list);
  const total = cards.length;
  const NAMES = { all: 'all', english: 'English', math: 'Math', art: 'Art', talk: 'Talk', music: 'Music', future: 'Future Lab' };

  function apply(key) {
    let shown = 0;
    cards.forEach(c => {
      const on = key === 'all' || c.dataset.world === key;
      c.hidden = !on;
      if (on) shown++;
    });
    pills.forEach(p => {
      const on = p.dataset.worldFilter === key;
      p.classList.toggle('is-on', on);
      p.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (count) {
      count.textContent = key === 'all'
        ? 'Showing all ' + total + ' worlds'
        : 'Showing ' + shown + ' of ' + total + ' worlds · ' + NAMES[key];
    }
  }
  pills.forEach(p => p.addEventListener('click', () => apply(p.dataset.worldFilter)));

  /* a header world link (#english-world …) shows that world even if a filter hides it */
  $$('a[href^="#"]').forEach(a => {
    const id = a.getAttribute('href').slice(1);
    const target = id && document.getElementById(id);
    if (target && target.classList.contains('wcard')) {
      a.addEventListener('click', () => apply('all'));
    }
  });
})();

/* ---------- free downloads ---------- */
/* downloads.js carries the two PDFs as base64 for the mini-app, which cannot
   serve PDF files. It is loaded only when a download is actually asked for, so
   a normal browser keeps the page light and, if the script never arrives, the
   plain files/*.pdf link is used. */
let filesPromise = null;
function loadFiles() {
  if (typeof FILES !== 'undefined' && FILES) return Promise.resolve(true);
  if (filesPromise) return filesPromise;
  filesPromise = new Promise(resolve => {
    const s = document.createElement('script');
    s.src = 'downloads.js';
    s.onload = () => resolve(typeof FILES !== 'undefined');
    s.onerror = () => resolve(false);
    document.head.appendChild(s);
  });
  return filesPromise;
}

function saveFile(key, filename) {
  const data = (typeof FILES !== 'undefined' && FILES && FILES[key]) || '';
  if (!data) return false;
  try {
    const bin = atob(data.slice(data.indexOf(',') + 1));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || 'eggmong.pdf';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    toast('Saving ' + (filename || 'your file') + '…');
    return true;
  } catch (err) {
    return false;
  }
}

document.addEventListener('click', e => {
  const a = e.target.closest('a[data-pdf]');
  if (!a) return;
  e.preventDefault();
  const key = a.dataset.pdf, name = a.dataset.name, href = a.getAttribute('href');
  loadFiles().then(ok => {
    if (!ok || !saveFile(key, name)) location.href = href;
  });
});

/* ---------- free club signup ---------- */
const form = $('#clubForm'), gift = $('#clubGift'), err = $('#formErr'), errNet = $('#formErrNet');
const emailEl = $('#email'), roleEl = $('#role'), sendBtn = $('#formSend');
const sampleHint = $('#sampleHint');

/* typing clears a previous error so it does not sit under a fixed email */
[emailEl, roleEl].forEach(el => el && el.addEventListener('input', () => {
  err.hidden = true;
  errNet.hidden = true;
}));
/* only remembers that this browser already unlocked the downloads — no email is kept */
const KEY_UNLOCKED = 'club.unlocked';

function unlockUI(unlocked) {
  const wrap = $('#sampleBtnWrap');
  if (wrap) {
    wrap.innerHTML = unlocked
      ? `<a class="btn btn-gold" id="sampleBtn" href="${FILE_INFO.sample.href}" download="${FILE_INFO.sample.name}" data-pdf="sample" data-name="${FILE_INFO.sample.name}">Download the 2 free pages</a>`
      : '<a class="btn btn-gold" id="sampleBtn" href="#club">Get the 2 free pages</a>';
  }
  if (sampleHint) {
    sampleHint.innerHTML = nt(unlocked
      ? 'Unlocked. The Qumong sticker sheet is in your free club gifts too.'
      : 'Signing up unlocks this download and the Qumong sticker sheet.');
  }
  if (unlocked) {
    form.hidden = true;
    gift.hidden = false;
  } else {
    form.hidden = false;
    gift.hidden = true;
  }
}

function validEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
}

/* Post to the Google Form. no-cors means the response is opaque, so "sent"
   means the request reached Google; a network failure rejects instead. */
function sendToGoogleForm(entry) {
  const body = new FormData();
  body.append(CLUB_FORM.entries.email, entry.email);
  body.append(CLUB_FORM.entries.role, entry.role || '');
  return fetch(CLUB_FORM.action, { method: 'POST', mode: 'no-cors', body, keepalive: true });
}

form.addEventListener('submit', e => {
  e.preventDefault();
  err.hidden = true;
  errNet.hidden = true;
  const email = (emailEl.value || '').trim();
  if (!validEmail(email)) {
    err.hidden = false;
    emailEl.focus();
    return;
  }
  if (navigator.onLine === false) {
    errNet.hidden = false;
    return;
  }
  sendBtn.disabled = true;
  sendBtn.textContent = 'Sending…';
  sendToGoogleForm({ email, role: roleEl.value || '' })
    .then(() => {
      store.set(KEY_UNLOCKED, '1');
      unlockUI(true);
      toast('Your free gifts are ready.');
      gift.scrollIntoView({ block: 'center', behavior: 'smooth' });
    })
    .catch(() => {
      errNet.hidden = false;
    })
    .then(() => {
      sendBtn.disabled = false;
      sendBtn.textContent = 'Get the free downloads';
    });
});

const again = $('#again');
if (again) {
  again.addEventListener('click', e => {
    e.preventDefault();
    store.remove(KEY_UNLOCKED);
    emailEl.value = '';
    unlockUI(false);
    err.hidden = true;
    errNet.hidden = true;
    emailEl.focus();
  });
}

/* ---------- legal links: open the matching footer block ---------- */
$$('[data-open]').forEach(a => {
  a.addEventListener('click', () => {
    const d = document.getElementById(a.dataset.open);
    if (!d) return;
    d.open = true;
    d.scrollIntoView({ block: 'center', behavior: 'smooth' });
  });
});

/* ---------- toast ---------- */
let toastEl = null, toastT = null;
function toast(msg) {
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.style.cssText = 'position:fixed;left:50%;top:calc(78px + env(safe-area-inset-top));transform:translateX(-50%);background:#1E293B;color:#FFF9EC;font:700 13px/1.4 system-ui;padding:10px 16px;border-radius:999px;z-index:90;box-shadow:0 10px 24px -8px rgba(0,0,0,.5);max-width:90vw;text-align:center';
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = msg;
  toastEl.style.opacity = '1';
  clearTimeout(toastT);
  toastT = setTimeout(() => { toastEl.style.opacity = '0'; }, 2600);
}

/* ---------- restore saved state ---------- */
unlockUI(store.get(KEY_UNLOCKED) === '1');

/* ---------- reveal on scroll ----------
   Only the legacy #parents zone (books / math / audio / shop …).
   The home-v2 area at the top (.hv2) must never be hidden or faded. */
const revealScope = document.getElementById('parents') || document;
const targets = $$('.sec-head, .livebook, .series, .audio-grid, .sample-grid, .club-card, .roadmap li, .friends li, .shop-card, .contact-grid, .school-list', revealScope);
targets.forEach(el => el.classList.add('rv'));
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
  targets.forEach(el => io.observe(el));
} else {
  targets.forEach(el => el.classList.add('in'));
}
/* safety net: never leave content hidden if the observer stays quiet */
setTimeout(() => targets.forEach(el => el.classList.add('in')), 2500);

/* ============================================================
   LANGUAGE SWITCHER  (🌐 EN ▾ in the header)
   ------------------------------------------------------------
   English is the only version this page loads by itself. The Google
   Translate website element is fetched only after someone picks a
   language from the menu, so a first visit is 100% English with no
   third-party script and no auto-translation. The choice is remembered
   for that browser only (localStorage plus the googtrans cookie Google
   itself uses), and "English" in the menu always restores the original.
   ============================================================ */

const LANG = {
  key: 'eggmong-lang',
  gt: { en: 'en', ko: 'ko', es: 'es', ja: 'ja', zh: 'zh-CN' },
  tag: { en: 'EN', ko: 'KO', es: 'ES', ja: 'JA', zh: 'ZH' },
  label: { en: 'English', ko: 'Korean', es: 'Spanish', ja: 'Japanese', zh: 'Chinese' }
};

/* Google stores the pair as "/en/ko"; read back just the target */
function gtCookie() {
  const m = document.cookie.match(/(?:^|;\s*)googtrans=([^;]*)/);
  return m ? decodeURIComponent(m[1]).replace(/^\/+/, '') : '';
}

function setGoogTrans(to) {                 // '' forgets the choice
  const kill = 'googtrans=;expires=Thu, 01 Jan 1970 00:00:00 GMT';
  /* Google writes its own cookie for this domain, so clear both the plain
     and the domain-scoped copy before writing, or the old language wins */
  document.cookie = kill + ';path=/';
  document.cookie = kill + ';path=/;domain=' + location.hostname;
  document.cookie = kill + ';path=/;domain=.' + location.hostname;
  if (to) document.cookie = 'googtrans=/en/' + to + ';path=/';
}

const isTranslated = () => /(^|\s)translated-(ltr|rtl)/.test(document.documentElement.className);

let gtLoad = null;
function loadGT() {
  if (gtLoad) return gtLoad;
  gtLoad = new Promise((resolve, reject) => {
    let settled = false;
    const fail = () => { if (!settled) { settled = true; reject(new Error('translate element did not load')); } };
    window.googleTranslateElementInit = () => {
      try {
        new google.translate.TranslateElement({
          pageLanguage: 'en',
          includedLanguages: 'en,ko,es,ja,zh-CN',
          autoDisplay: false,
          layout: google.translate.TranslateElement.InlineLayout.SIMPLE
        }, 'google_translate_element');
        settled = true;
        resolve();
      } catch (e) { fail(); }
    };
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    s.onerror = fail;
    document.head.appendChild(s);
    setTimeout(fail, 9000);
  });
  return gtLoad;
}

function paintLang(lang) {
  const code = $('#langCode'), btn = $('#langBtn');
  if (code) code.textContent = LANG.tag[lang] || 'EN';
  if (btn) btn.setAttribute('aria-label', 'Language — ' + (LANG.label[lang] || 'English'));
  $$('.lang-opt').forEach(b => b.setAttribute('aria-selected', String(b.dataset.lang === lang)));
}

/* what the page is showing right now, as far as Google reports it */
function activeLang() {
  const l = (document.documentElement.lang || 'en').toLowerCase();
  return Object.keys(LANG.gt).find(k => LANG.gt[k].toLowerCase() === l) || 'en';
}

/* Switching reloads the page with the googtrans cookie in place: that is the
   path Google Translate always honours, and it keeps one code path for the
   first choice, later changes and the way back to English. */
function useLang(lang) {
  store.set(LANG.key, lang);
  paintLang(lang);

  if (lang === 'en') {
    setGoogTrans('');
    if (!isTranslated()) return;          // the original page is already showing
    location.reload();
    return;
  }

  if (isTranslated() && activeLang() === lang) return;
  setGoogTrans(LANG.gt[lang]);
  location.reload();
}

(function languageSwitcher() {
  const wrap = $('#langSwitch'), btn = $('#langBtn'), menu = $('#langMenu');
  if (!wrap || !btn || !menu) return;

  const remembered = store.get(LANG.key);
  const fromCookie = Object.keys(LANG.gt).find(k => LANG.gt[k] === gtCookie().split('/')[1]) || '';
  let lang = remembered || fromCookie || 'en';
  if (!LANG.gt[lang]) lang = 'en';
  paintLang(lang);

  const close = () => { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
  btn.addEventListener('click', e => {
    e.stopPropagation();
    if (!menu.hidden) { close(); return; }
    menu.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    const sel = $('.lang-opt[aria-selected="true"]', menu) || $('.lang-opt', menu);
    if (sel) sel.focus();
  });
  document.addEventListener('click', e => { if (!wrap.contains(e.target)) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { close(); btn.focus(); } });
  menu.addEventListener('click', e => {
    const opt = e.target.closest('.lang-opt');
    if (!opt) return;
    close();
    useLang(opt.dataset.lang);
  });

  /* a language chosen earlier in this browser: the English page arrives first
     and the element then renders the page in that language from the cookie,
     so a first visit runs none of this */
  if (lang !== 'en') {
    /* our own choice wins over anything Google left on the domain */
    setGoogTrans(LANG.gt[lang]);
    loadGT().catch(() => {
      /* Google is unreachable, so the page really is English */
      store.remove(LANG.key);
      setGoogTrans('');
      paintLang('en');
    });
  }
})();
