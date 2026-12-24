/* EGGMONG WORLD · Design System 1.0 — interaction script for eggmong.net (scoped to .ds1 markup; promoted from talk/home-v3-design).
   - 6-world card grid → one shared panel opens below the grid (single open)
   - Deep links (#english-world, #math-world, ... ) open that world's panel
   - Mobile header menu (native <details>, closed on outside tap / Escape)
   - Instant press feedback (.is-pressing) + lightweight "Opening…" toast
   - Floating Back/Top button
   No storage, no network calls, no third-party code. */
(function () {
  'use strict';

  var cards = Array.prototype.slice.call(document.querySelectorAll('.world-card'));

  function panelFor(worldId) {
    return document.getElementById('panel-' + worldId);
  }
  function cardFor(worldId) {
    return document.getElementById('card-' + worldId);
  }
  function prefersReduced() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function stripHashIf(worldId) {
    if ((window.location.hash || '') === '#' + worldId) {
      try {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch (e) { /* file:// or sandboxed — ignore */ }
    }
  }

  function setPanel(worldId, open) {
    var card = cardFor(worldId);
    var panel = panelFor(worldId);
    if (!card || !panel) return;
    card.setAttribute('aria-expanded', open ? 'true' : 'false');
    panel.hidden = !open;
    if (open) {
      try {
        if ((window.location.hash || '') !== '#' + worldId) {
          history.replaceState(null, '', '#' + worldId);
        }
      } catch (e) { /* ignore */ }
    } else {
      stripHashIf(worldId);
    }
  }

  function closeAll(exceptId) {
    cards.forEach(function (card) {
      var id = card.getAttribute('data-world');
      if (id && id !== exceptId) setPanel(id, false);
    });
  }

  function openWorld(worldId, scroll) {
    if (!cardFor(worldId) || !panelFor(worldId)) return;
    closeAll(worldId);
    setPanel(worldId, true);
    if (scroll) {
      var panel = panelFor(worldId);
      requestAnimationFrame(function () {
        if (!panel || panel.hidden) return;
        var r = panel.getBoundingClientRect();
        if (r.top < 72 || r.bottom > window.innerHeight) {
          panel.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'nearest' });
        }
      });
    }
  }

  cards.forEach(function (card) {
    card.addEventListener('click', function () {
      var id = card.getAttribute('data-world');
      var isOpen = card.getAttribute('aria-expanded') === 'true';
      if (isOpen) {
        setPanel(id, false);
      } else {
        openWorld(id, true);
      }
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll('.panel-close'), function (btn) {
    btn.addEventListener('click', function () {
      var panel = btn.closest ? btn.closest('.world-panel') : null;
      if (!panel) return;
      var id = panel.id.replace(/^panel-/, '');
      setPanel(id, false);
      var card = cardFor(id);
      if (card) card.focus();
    });
  });

  /* Deep links: /talk/home-v3-design/#english-world opens that world's panel.
     #music is a short alias for the Music & Rhythm World panel (#music-world). */
  var HASH_ALIAS = { music: 'music-world' };
  function openFromHash() {
    var hash = (window.location.hash || '').replace('#', '');
    if (!hash) return;
    if (HASH_ALIAS[hash]) hash = HASH_ALIAS[hash];
    if (!cardFor(hash) || !panelFor(hash)) return;
    openWorld(hash, false);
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
  }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (menu && menu.open) {
      menu.open = false;
      var s = menu.querySelector('summary');
      if (s) s.focus();
      return;
    }
    var openCard = document.querySelector('.world-card[aria-expanded="true"]');
    if (openCard) {
      var id = openCard.getAttribute('data-world');
      setPanel(id, false);
      openCard.focus();
    }
  });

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
    document.addEventListener(evt, function () {
      var all = document.querySelectorAll('.is-pressing');
      Array.prototype.forEach.call(all, function (n) {
        setTimeout(function () { press(n, false); }, 140);
      });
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
