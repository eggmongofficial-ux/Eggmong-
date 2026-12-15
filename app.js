/* ============================================================
   EGGMONG — free homepage prototype (single page, no network)
   ------------------------------------------------------------
   LINKS      edit the shop / social addresses here
   ROADMAP    12 themes and their draft one-liners
   FRIENDS    9 characters and their draft one-liners
   FREE CLUB  sign-ups are posted to a Google Form and also kept in this mini-app's storage
   ============================================================ */

const LINKS = {
  etsy: 'https://eggmongshop.etsy.com',
  amazon: 'https://www.amazon.com/dp/B0GYD49DDT',
  instagram: 'https://www.instagram.com/eggmongtv/',
  linktree: 'https://linktr.ee/eggmongtv',
  email: 'eggmong.official@gmail.com'
};

/* Sign-up unlock. Set to false to let everyone download the 2-page sample. */
const GATE_SAMPLE = true;

/* Free club member list. Sign-ups are posted to this Google Form, so every new
   member lands in eggmong.official@gmail.com (free, no server needed).
   The form is 'EGGMONG Free Club Sign-Up' in that account's Google Forms —
   open it there to read responses or add a question. */
const CLUB_FORM = {
  action: 'https://docs.google.com/forms/d/e/1FAIpQLSfFLwrgyg5H4PAAqBV8shDyk4GaAiDWLLqgdai1_f5_a7lDKg/formResponse',
  entries: { email: 'entry.749384017', role: 'entry.127415508', age: 'entry.950604698' }
};

const ROADMAP = [
  { n: '01', title: 'Hello Eggmong + ABC', status: 'now', sub: 'Theme 1 · the whole alphabet',
    body: '26 letters in uppercase and lowercase, stroke order, 28 flashcards, 8 talk cards, a progress chart and a certificate — with 10 songs.' },
  { n: '02', title: 'ABC Phonics', status: 'next', sub: 'Letter sounds & first words',
    body: 'The bridge from letter names to reading: sound-by-sound pages and the first CVC words, sung slowly enough to copy.' },
  { n: '03', title: 'Numbers & Counting', sub: '1–100',
    body: 'Counting, number tracing and simple sums, with a counting song for every group of ten.' },
  { n: '04', title: 'Colors & Shapes', sub: 'Colors, shapes, patterns',
    body: 'Color words and shape hunting — coloring pages built around the friends’ planet.' },
  { n: '05', title: 'Family & Friends', sub: 'People around me',
    body: 'Mother, father, sister, brother, teacher, friend — naming the people a child sees every day.' },
  { n: '06', title: 'Animals Around Us', sub: 'Pets, farm, wild',
    body: 'Animal names, sounds and movement words, with a chant that gets the whole room moving.' },
  { n: '07', title: 'Transportation & Travel', sub: 'Tamong’s flying bus',
    body: 'Buses, trains, bikes and planes — and where the friends go when a new theme begins.' },
  { n: '08', title: 'My Body & Movement', sub: 'Body parts & action verbs',
    body: 'Head, shoulders, hands and feet, plus the verbs that go with them: clap, jump, wave, dance.' },
  { n: '09', title: 'Feelings & Emotions', sub: 'How do I feel?',
    body: 'Happy, sad, angry, sleepy, excited — the words for big feelings, with cards to point at.' },
  { n: '10', title: 'Food & Daily Life', sub: 'Meals & routines',
    body: 'Fruit, snacks and meals, and the small sentences of a day: I’m hungry. Let’s eat.' },
  { n: '11', title: 'Seasons, Weather & Nature', sub: 'Sky, rain, snow',
    body: 'Sunny, rainy, windy, snowy — and the flowers, trees and stars that come with each one.' },
  { n: '12', title: 'Places & Community', sub: 'Around the neighborhood',
    body: 'School, library, park, market — the last theme, and the friends’ first trip outside.' }
];

const FRIENDS = [
  { img: 'char-eggmong.jpg', name: 'Eggmong', role: 'Blue suit, purple bow tie',
    body: 'The hello-first friend. Eggmong waves from every cover and starts every song — and he never forgets a name.' },
  { img: 'char-bemong.jpg', name: 'Bemong', role: 'Rainbow scarf',
    body: 'The soft one. Bemong is who a shy child sits next to, and the voice that says “take your time”.' },
  { img: 'char-qumong.jpg', name: 'Qumong', role: 'Pink bow, pearl collar',
    body: 'The cheerleader. Qumong turns every finished page into a sticker and every sticker into a small parade.' },
  { img: 'char-jjamong.jpg', name: 'Jjamong', role: 'Propeller cap, overalls',
    body: 'The builder. Jjamong stacks letters like blocks, takes them apart and laughs when they fall.' },
  { img: 'char-shumong.jpg', name: 'Shumong', role: 'Flying robot, star wand',
    body: 'The little robot who flies beside the page and says each sound slowly, one more time, without ever being tired.' },
  { img: 'char-raramong.jpg', name: 'Raramong', role: 'Purple fairy, heart wand',
    body: 'The song fairy. Raramong makes a melody feel like a magic trick: you hum it once and it is yours.' },
  { img: 'char-rocco.jpg', name: 'Rocco', role: 'Smiley robot',
    body: 'The patient one. Rocco has a screen for a face and endless room for “again!” — the friends’ robot of the future.' },
  { img: 'char-byeolsarang.jpg', name: 'Byeolsarang', role: 'Star wand, rainbow skirt',
    body: 'The star girl. Byeolsarang keeps the wish list and pins a star on every page a child finishes.' },
  { img: 'char-tamong.jpg', name: 'Tamong', role: 'The flying night bus',
    body: 'The ride. Tamong glows in the dark and carries all nine friends to wherever the next theme begins.' }
];

/* ------------------------------------------------------------------ */
document.documentElement.classList.add('js');

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* storage that never throws (a view-only link may sandbox it) */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (_) {} },
  remove(k) { try { localStorage.removeItem(k); } catch (_) {} },
  keys() { try { return Object.keys(localStorage); } catch (_) { return []; } }
};

/* ---------- roadmap ---------- */
const rmList = $('#roadmapList');
if (rmList) {
  rmList.innerHTML = ROADMAP.map(t => `
    <li>
      <button class="rm${t.status === 'now' ? ' now-card' : ''}" type="button" aria-expanded="false">
        <span class="rm-top">
          <span class="rm-num">${t.n}</span>
          <span class="st ${t.status || ''}">${t.status === 'now' ? 'Available now' : t.status === 'next' ? 'Coming next' : 'Planned'}</span>
        </span>
        <span class="rm-t">${t.title}<small>${t.sub}</small></span>
        <span class="rm-songs">10 songs · workbook · sheets · talk cards</span>
        <span class="rm-body">${t.body}</span>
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
        <img src="img/${f.img}" alt="${f.name}" loading="lazy">
        <b>${f.name}</b>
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
  mpTitle.textContent = current.dataset.title;
  mpTrack.textContent = current.dataset.track + ' · FREE SAMPLE';
  icon(mpToggle, true);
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
  icon(mpToggle, false);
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

/* ---------- downloads: a PDF the page carries, handed over as a blob ---------- */
function saveFile(key, filename) {
  const data = (typeof FILES !== 'undefined' && FILES[key]) || '';
  if (!data) { toast('This file is missing.'); return; }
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
  } catch (err) {
    toast('This device blocked the save. Open the page in a browser instead.');
  }
}

document.addEventListener('click', e => {
  const a = e.target.closest('a[data-pdf]');
  if (!a) return;
  e.preventDefault();
  saveFile(a.dataset.pdf, a.dataset.name);
});

/* ---------- free club ---------- */
const form = $('#clubForm'), gift = $('#clubGift'), err = $('#formErr');
const emailEl = $('#email'), roleEl = $('#role'), ageEl = $('#age');
const sampleBtn = $('#sampleBtn'), sampleHint = $('#sampleHint');
const KEY_MEMBER = 'club.member.';
const KEY_UNLOCKED = 'club.unlocked';

function members() {
  const out = [];
  store.keys().forEach(k => {
    if (!k.startsWith(KEY_MEMBER)) return;
    try { out.push({ key: k, ...JSON.parse(store.get(k)) }); } catch (_) {}
  });
  return out.sort((a, b) => (b.at || '').localeCompare(a.at || ''));
}

function unlockUI(email) {
  const wrap = $('#sampleBtnWrap');
  if (wrap) {
    wrap.innerHTML = (GATE_SAMPLE && !email)
      ? '<a class="btn btn-gold" id="sampleBtn" href="#club">Get the 2 free pages</a>'
      : '<a class="btn btn-gold" id="sampleBtn" href="#" data-pdf="sample" data-name="EGGMONG-ABC-free-2-pages.pdf">Download the 2 free pages</a>';
  }
  if (sampleHint) {
    sampleHint.textContent = email
      ? 'Unlocked. The Qumong sticker sheet is in your free club gifts too.'
      : 'Joining the free club unlocks this download and the Qumong sticker sheet.';
  }
  // club form / gifts
  if (email) {
    form.hidden = true;
    gift.hidden = false;
    const h = $('.gift-h');
    if (h) h.textContent = `You’re in, ${email.split('@')[0]}! Both gifts are ready.`;
  } else {
    form.hidden = false;
    gift.hidden = true;
  }
}

form.addEventListener('submit', e => {
  e.preventDefault();
  const email = (emailEl.value || '').trim();
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  if (!ok) { err.hidden = false; emailEl.focus(); return; }
  err.hidden = true;
  const entry = { email, role: roleEl.value, age: ageEl.value || '', at: new Date().toISOString() };
  sendToGoogleForm(entry);
  store.set(KEY_MEMBER + entry.at, JSON.stringify(entry));
  store.set(KEY_UNLOCKED, email);
  unlockUI(email);
  renderMembers();
  toast('Unlocked — both downloads are ready.');
  gift.scrollIntoView({ block: 'center', behavior: 'smooth' });
});

/* Send the sign-up to the Google Form too. no-cors: the response is opaque and
   Google sends no CORS headers, so nothing waits on it — the gifts unlock anyway. */
function sendToGoogleForm(entry) {
  if (!CLUB_FORM.action) return;
  const body = new FormData();
  body.append(CLUB_FORM.entries.email, entry.email);
  body.append(CLUB_FORM.entries.role, entry.role || '');
  body.append(CLUB_FORM.entries.age, entry.age === 'class' ? 'Classroom' : (entry.age || ''));
  try {
    fetch(CLUB_FORM.action, { method: 'POST', mode: 'no-cors', body, keepalive: true })
      .catch(() => {});
  } catch (_) {}
}

$('#again').addEventListener('click', e => {
  e.preventDefault();
  store.remove(KEY_UNLOCKED);
  form.hidden = false; gift.hidden = true;
  emailEl.value = ''; ageEl.value = '';
  unlockUI(null);
  emailEl.focus();
});

/* ---------- owner panel ---------- */
const owner = $('#owner'), ownerOpen = $('#ownerOpen'), ownerClose = $('#ownerClose'),
      memberRows = $('#memberRows'), memberCount = $('#memberCount'),
      ownerEmpty = $('#ownerEmpty'), showEmails = $('#showEmails');

function mask(em) {
  const [u, d] = em.split('@');
  if (!d) return em;
  return u.slice(0, 2) + '***@' + d;
}

function renderMembers() {
  const list = members();
  memberCount.textContent = list.length;
  ownerEmpty.hidden = list.length > 0;
  memberRows.innerHTML = list.map((m, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${showEmails.checked ? m.email : mask(m.email)}</td>
      <td>${m.role || '—'}</td>
      <td>${m.age || '—'}</td>
      <td>${(m.at || '').replace('T', ' ').slice(0, 16)}</td>
    </tr>`).join('');
}

ownerOpen.addEventListener('click', () => {
  owner.hidden = !owner.hidden;
  ownerOpen.setAttribute('aria-expanded', String(!owner.hidden));
  if (!owner.hidden) { renderMembers(); owner.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
});
ownerClose.addEventListener('click', () => { owner.hidden = true; ownerOpen.setAttribute('aria-expanded', 'false'); });
showEmails.addEventListener('change', renderMembers);

$('#copyEmails').addEventListener('click', () => {
  const list = members();
  const box = $('#copyBox'), ta = $('#copyText');
  if (!list.length) { toast('No sign-ups yet.'); return; }
  ta.value = list.map(m => `${m.email}\t${m.role}\t${m.age}\t${m.at}`).join('\n');
  box.hidden = false;
  ta.focus();
  ta.setSelectionRange(0, ta.value.length);
  toast('Press and hold the text to copy.');
});

let clearArmed = null;
$('#clearMembers').addEventListener('click', e => {
  const b = e.currentTarget;
  if (!clearArmed) {
    b.textContent = 'Tap again to clear';
    clearArmed = setTimeout(() => { clearArmed = null; b.textContent = 'Clear test data'; }, 4000);
    return;
  }
  clearTimeout(clearArmed); clearArmed = null; b.textContent = 'Clear test data';
  members().forEach(m => store.remove(m.key));
  store.remove(KEY_UNLOCKED);
  renderMembers();
  $('#copyBox').hidden = true;
  unlockUI(null);
  toast('Test data cleared.');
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
unlockUI(store.get(KEY_UNLOCKED) || null);
renderMembers();

/* ---------- reveal on scroll ---------- */
const targets = $$('.sec-head, .theme-grid, .sample-grid, .club-card, .roadmap li, .friends li, .shop-card, .contact-grid, .school-list');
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
