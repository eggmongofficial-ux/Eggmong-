/* EGGMONG · Simple Home (eggmong.net /) interactions.
   - Parent-note dialog (no storage, no network).
   - Legacy hash compatibility for links printed before the 2026-12-24 home
     update (#sample QR codes, #books, #math, #music, #world-pass ...).
   The DS1 top interactions (6-world cards, deep links, mobile menu, toast)
   come from the shared /ds1-app.js. */
(function () {
  'use strict';

  /* ---------- parent-note dialog ---------- */
  var dlg = document.getElementById('parentsDialog');
  var openBtn = document.getElementById('parentsOpen');
  var closeBtn = document.getElementById('parentsClose');
  if (dlg && openBtn) {
    (function () {
      function open() {
        if (typeof dlg.showModal === 'function') {
          if (!dlg.open) dlg.showModal();
        } else {
          dlg.setAttribute('open', '');
        }
        if (closeBtn) closeBtn.focus();
      }
      function close() {
        if (typeof dlg.close === 'function') {
          if (dlg.open) dlg.close();
        } else {
          dlg.removeAttribute('open');
        }
      }
      openBtn.addEventListener('click', open);
      if (closeBtn) closeBtn.addEventListener('click', close);
      dlg.addEventListener('click', function (e) {
        if (e.target === dlg) close();
      });
    })();
  }

  /* ---------- legacy hash compatibility ---------- */
  var REDIRECT = {
    '#books': 'books/#english',
    '#math': 'books/#math',
    '#bundle': 'books/#bundles',
    '#theme1': 'books/#english',
    '#math-bundle': 'books/#bundles',
    '#shop': 'books/'
  };
  var SCROLL = {
    '#club': 'free',
    '#about': 'for-grown-ups',
    '#friends': 'for-grown-ups',
    '#roadmap': 'next-games'
  };
  var NATIVE = ['sample', 'world-pass', 'pass', 'parents', 'free', 'book-shop',
                'for-grown-ups', 'worlds', 'my-world', 'next-games'];

  function prefersReduced() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  function scrollToEl(el) {
    if (!el) return;
    setTimeout(function () {
      try {
        el.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'start' });
      } catch (e) { el.scrollIntoView(); }
    }, 60);
  }
  function handle() {
    var h = (window.location.hash || '').toLowerCase();
    if (!h || h === '#top') return;
    if (REDIRECT[h]) { window.location.replace(REDIRECT[h]); return; }
    if (h === '#music' || h === '#audio' || h === '#music-world') {
      var card = document.getElementById('card-music-world');
      var panel = document.getElementById('panel-music-world');
      if (!card || !panel) return;
      if (panel.hidden) card.click();
      scrollToEl(card);
      return;
    }
    var id = h.slice(1);
    if (NATIVE.indexOf(id) !== -1) {
      scrollToEl(document.getElementById(id));
      return;
    }
    if (SCROLL[h]) scrollToEl(document.getElementById(SCROLL[h]));
  }
  window.addEventListener('hashchange', function () { handle(); });
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { handle(); });
  } else {
    handle();
  }
})();
