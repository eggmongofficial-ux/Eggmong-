/* EGGMONG WORLD · home-v2 — interaction script.
   - World accordion (single-open), deep-link from hash (#english-world ...)
   - Mobile header menu (native <details>, closed on outside tap / Escape)
   - Instant tap feedback (.is-pressing) + lightweight "Opening…" toast
   - No storage, no network calls, no third-party code.
   (Optional local prefs/rewards live in music-bridge.js → window.EggmongWorldBridge) */
(function () {
  'use strict';

  var heads = Array.prototype.slice.call(document.querySelectorAll('.world-head'));

  function setOpen(head, open) {
    var panelId = head.getAttribute('aria-controls');
    var panel = panelId ? document.getElementById(panelId) : null;
    head.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (panel) panel.hidden = !open;
    var world = head.closest ? head.closest('.world') : null;
    if (world) world.classList.toggle('is-open', !!open);
  }

  function closeAll(except) {
    heads.forEach(function (head) {
      if (head !== except) setOpen(head, false);
    });
  }

  heads.forEach(function (head) {
    head.addEventListener('click', function () {
      var isOpen = head.getAttribute('aria-expanded') === 'true';
      closeAll(head);
      setOpen(head, !isOpen);
    });
  });

  /* Deep link: /talk/home-v2/#english-world opens that world card. */
  function openFromHash() {
    var hash = (window.location.hash || '').replace('#', '');
    if (!hash) return;
    var target = document.getElementById(hash);
    if (!target || !target.classList || !target.classList.contains('world')) return;
    var head = target.querySelector('.world-head');
    if (!head) return;
    closeAll(head);
    setOpen(head, true);
  }

  window.addEventListener('hashchange', openFromHash);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', openFromHash);
  } else {
    openFromHash();
  }

  /* ---------- Mobile menu (<details class="navmenu">) ---------- */
  var menu = document.querySelector('.navmenu');
  if (menu) {
    document.addEventListener('click', function (e) {
      if (menu.open && !menu.contains(e.target)) menu.open = false;
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.open) {
        menu.open = false;
        var s = menu.querySelector('summary');
        if (s) s.focus();
      }
    });
  }

  /* ---------- Toast (navigation / loading / offline feedback) ---------- */
  var toast = document.getElementById('toast');
  var toastTimer = null;

  function showToast(msg, ms) {
    if (!toast || !msg) return;
    toast.textContent = msg;
    toast.classList.add('is-show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('is-show');
    }, ms || 1500);
  }

  /* ---------- Instant press feedback ---------- */
  function press(el, on) {
    if (!el || !el.classList) return;
    el.classList.toggle('is-pressing', !!on);
  }

  document.addEventListener('pointerdown', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('a, button, summary') : null;
    if (el) press(el, true);
  }, true);

  ['pointerup', 'pointercancel', 'pointerleave', 'dragend'].forEach(function (evt) {
    document.addEventListener(evt, function (e) {
      var el = e.target && e.target.closest ? e.target.closest('.is-pressing') : null;
      if (!el) {
        var all = document.querySelectorAll('.is-pressing');
        Array.prototype.forEach.call(all, function (n) {
          setTimeout(function () { press(n, false); }, 120);
        });
        return;
      }
      setTimeout(function () { press(el, false); }, 140);
    }, true);
  });

  /* ---------- "Opening…" feedback on tap ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#') return; /* in-page jump: instant, no toast */
    var isExternal = /^https?:\/\//i.test(href);
    var label = a.getAttribute('data-toast') || (isExternal ? 'Opening external link…' : 'Opening…');
    showToast(label, 1400);
    if (menu && menu.open) menu.open = false;
  }, true);

  window.addEventListener('offline', function () {
    showToast('You seem to be offline. Check the connection and try again.', 2600);
  });
  window.addEventListener('online', function () {
    showToast('Back online.', 1200);
  });

  /* ---------- Floating Back/Top button: visible once the page is scrolled ---------- */
  var toTop = document.querySelector('.to-top');
  function updateToTop() {
    if (!toTop) return;
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    toTop.classList.toggle('is-on', y > 480);
  }
  if (toTop) {
    window.addEventListener('scroll', updateToTop, { passive: true });
    window.addEventListener('resize', updateToTop);
    updateToTop();
  }
})();
