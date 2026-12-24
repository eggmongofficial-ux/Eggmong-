/* ============================================================
   EGGMONG WORLD PASS · Lock UI preview — demo state switch only.
   This page has NO real auth, NO session, NO payment, NO storage.
   State 2 ("Subscribed — Simulated active") is simulated in the
   browser with a data attribute on <body>; nothing leaves the page.
   Optional deep link: ?state=active  (also saved with history.replaceState)
   ============================================================ */
(function () {
  'use strict';

  var body = document.body;
  var btnLocked = document.getElementById('btnLocked');
  var btnActive = document.getElementById('btnActive');
  var statusEl = document.getElementById('demoStatus');
  var unlockDialog = document.getElementById('unlockDialog');
  var unlockWorld = document.getElementById('unlockWorld');
  var safetyDialog = document.getElementById('safetyDialog');
  var toast = document.getElementById('toast');
  var grid = document.getElementById('worldGrid');

  var STATUS = {
    locked: 'State 1 — Not subscribed (Logged out / Free): 3 free worlds open · 4 World Pass worlds locked · 1 safety-review world locked.',
    active: 'State 2 — Subscribed (Simulated active): 4 World Pass worlds unlocked (simulated) · 3 free worlds open · 1 safety-review world still locked.'
  };

  var toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove('is-show'); }, 2600);
  }

  function setState(state, opts) {
    if (state !== 'active') state = 'locked';
    body.setAttribute('data-demo-state', state);
    btnLocked.classList.toggle('is-on', state === 'locked');
    btnActive.classList.toggle('is-on', state === 'active');
    btnLocked.setAttribute('aria-pressed', state === 'locked' ? 'true' : 'false');
    btnActive.setAttribute('aria-pressed', state === 'active' ? 'true' : 'false');
    statusEl.textContent = STATUS[state];

    if (!opts || opts.url !== false) {
      try {
        var u = new URL(window.location.href);
        if (state === 'active') { u.searchParams.set('state', 'active'); }
        else { u.searchParams.delete('state'); }
        var qs = u.searchParams.toString();
        window.history.replaceState(null, '', u.pathname + (qs ? '?' + qs : '') + u.hash);
      } catch (e) { /* ignore */ }
    }
  }

  btnLocked.addEventListener('click', function () { setState('locked'); });
  btnActive.addEventListener('click', function () { setState('active'); });

  // initial state from ?state=active (deep link for review / screenshots)
  try {
    var params = new URLSearchParams(window.location.search);
    if (params.get('state') === 'active') setState('active', { url: false });
  } catch (e) { /* ignore */ }

  function openDialog(dlg) {
    if (!dlg) return;
    if (typeof dlg.showModal === 'function') {
      if (!dlg.open) dlg.showModal();
    } else {
      dlg.setAttribute('open', '');
    }
  }
  function closeDialog(dlg) {
    if (!dlg) return;
    if (typeof dlg.close === 'function' && dlg.open) dlg.close();
    else dlg.removeAttribute('open');
  }

  function worldName(card) {
    var nm = card ? card.querySelector('.wc-title') : null;
    return nm ? nm.textContent.trim() : 'This world';
  }

  grid.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;

    if (t.closest('[data-safety]')) { openDialog(safetyDialog); return; }

    var unlockBtn = t.closest('[data-unlock]');
    if (unlockBtn) {
      unlockWorld.textContent = unlockBtn.getAttribute('data-unlock') + ' is a WORLD PASS world.';
      openDialog(unlockDialog);
      return;
    }

    var playBtn = t.closest('[data-sim-play]');
    if (playBtn) {
      showToast('Simulated: ' + playBtn.getAttribute('data-sim-play') + ' would open now — demo only, no real sign-in.');
      return;
    }

    var card = t.closest('.wcard');
    if (card && card.classList.contains('is-pass')) {
      if (body.getAttribute('data-demo-state') === 'locked') {
        unlockWorld.textContent = worldName(card) + ' is a WORLD PASS world.';
        openDialog(unlockDialog);
      } else {
        showToast('Simulated: ' + worldName(card) + ' would open now — demo only, no real sign-in.');
      }
      return;
    }

    if (card && card.classList.contains('is-safety')) { openDialog(safetyDialog); }
  });

  // close: ✕ / Close button / backdrop click (Esc is native to <dialog>)
  Array.prototype.forEach.call(document.querySelectorAll('.wp-dialog'), function (dlg) {
    dlg.addEventListener('click', function (ev) {
      if (ev.target === dlg) closeDialog(dlg);
      if (ev.target && ev.target.closest && ev.target.closest('[data-close-dialog]')) closeDialog(dlg);
    });
  });
})();
