/* ============================================================
   EGGMONG · WORLD PASS — preview page behaviour (demo only)
   ------------------------------------------------------------
   No network calls, no payments, no storage. The "Preview Member
   States" toggle only changes what is shown on this page so grown-ups
   can see how access, the status pill and the Manage / Cancel button
   behave in each state.
   ============================================================ */
(function () {
  'use strict';

  var STATES = {
    free: {
      pill: 'Free Guest',
      pillClass: 'is-free',
      miniClass: 'is-free',
      paidOpen: false,
      manageDisabled: true,
      manageLabel: 'Manage / Cancel Subscription',
      manageNote: 'Free Guest — no subscription yet. After subscribing, parents sign in with an email link to manage billing.',
      hint: 'Ocean World and City & Vehicles are always free. World Pass worlds show a lock.',
      renew: '—',
      issue: false
    },
    active: {
      pill: 'Active Pass',
      pillClass: 'is-active',
      miniClass: 'is-active',
      paidOpen: true,
      manageDisabled: false,
      manageLabel: 'Manage / Cancel Subscription',
      manageNote: 'Active World Pass — opens the Stripe Customer Portal preview (update payment, view receipts, or cancel anytime).',
      hint: 'All four worlds are open. The status pill shows Active Pass and the Manage / Cancel button is ready.',
      renew: 'Monthly · cancel anytime',
      issue: false
    },
    payment_issue: {
      pill: 'Payment Issue',
      pillClass: 'is-warn',
      miniClass: 'is-warn',
      paidOpen: false,
      manageDisabled: false,
      manageLabel: 'Update Payment Method',
      manageNote: 'Payment issue — parents can update their card in the Stripe Customer Portal preview to restore access.',
      hint: 'World Pass worlds pause until the payment method is updated. The button switches to Update Payment Method.',
      renew: 'Paused until payment is updated',
      issue: true
    },
    canceled: {
      pill: 'Canceled',
      pillClass: 'is-canceled',
      miniClass: 'is-canceled',
      paidOpen: false,
      manageDisabled: true,
      manageLabel: 'Subscription Canceled',
      manageNote: 'Pass ended — Free Preview worlds stay open, and parents can resubscribe anytime.',
      hint: 'World Pass worlds are locked again. Free Preview worlds stay open.',
      renew: 'Canceled — no future charges',
      issue: false
    }
  };

  var current = 'free';
  var lastFocus = null;
  var toastTimer = null;

  function $(id) { return document.getElementById(id); }

  var statusPill = $('statusPill');
  var stateHint = $('stateHint');
  var stateToggle = $('stateToggle');
  var stateBtns = stateToggle ? Array.prototype.slice.call(stateToggle.querySelectorAll('[data-state]')) : [];
  var manageBtn = $('manageBtn');
  var manageNote = $('manageNote');
  var paidLinks = Array.prototype.slice.call(document.querySelectorAll('a.world-link[data-paid="true"]'));

  function applyState(next) {
    if (!STATES[next]) return;
    current = next;
    var st = STATES[next];

    if (statusPill) {
      statusPill.textContent = st.pill;
      statusPill.className = 'status-pill ' + st.pillClass;
      statusPill.setAttribute('data-state', next);
    }

    stateBtns.forEach(function (b) {
      var on = b.getAttribute('data-state') === next;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    if (stateHint) stateHint.textContent = st.hint;

    if (manageBtn) {
      manageBtn.disabled = st.manageDisabled;
      manageBtn.textContent = st.manageLabel;
    }
    if (manageNote) manageNote.textContent = st.manageNote;

    paidLinks.forEach(function (a) {
      var locked = !st.paidOpen;
      a.classList.toggle('is-locked', locked);
      var world = a.getAttribute('data-world');
      var label = world === 'princess' ? 'World 3: Princess Room' : 'World 4: Ice Cream & Color Land';
      a.setAttribute('aria-label', label + ' — World Pass (' + (locked ? 'locked' : 'open') + ')');
    });

    syncPortal();
  }

  /* ---------- modals ---------- */
  function openModal(modal) {
    if (!modal) return;
    var open = document.querySelectorAll('.modal:not([hidden])');
    Array.prototype.forEach.call(open, function (m) { if (m !== modal) m.hidden = true; });
    if (!modal.hidden) return;
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('modal-open');
    var focusTarget = modal.querySelector('.modal-x') || modal.querySelector('button');
    if (focusTarget) focusTarget.focus();
  }

  function closeModal(modal) {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    if (modal.id === 'signinModal') resetSignin();
    var anyOpen = document.querySelector('.modal:not([hidden])');
    if (!anyOpen) document.body.classList.remove('modal-open');
    if (lastFocus && typeof lastFocus.focus === 'function') {
      try { lastFocus.focus(); } catch (e) {}
    }
    lastFocus = null;
  }

  function closeAllModals() {
    var open = document.querySelectorAll('.modal:not([hidden])');
    Array.prototype.forEach.call(open, function (m) { closeModal(m); });
  }

  document.addEventListener('click', function (e) {
    var closer = e.target.closest ? e.target.closest('[data-close]') : null;
    if (closer) {
      var modal = closer.closest('.modal');
      if (modal) closeModal(modal);
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' || e.key === 'Esc') {
      var open = document.querySelectorAll('.modal:not([hidden])');
      if (open.length) {
        e.preventDefault();
        closeModal(open[open.length - 1]);
      }
    }
  });

  /* ---------- toast ---------- */
  function toast(message) {
    var el = $('toast');
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 3200);
  }

  /* ---------- state toggle ---------- */
  stateBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      applyState(b.getAttribute('data-state'));
    });
  });

  /* ---------- subscribe (checkout preview) ---------- */
  var checkoutModal = $('checkoutModal');
  var subscribeBtn = $('subscribeBtn');
  if (subscribeBtn) subscribeBtn.addEventListener('click', function () { openModal(checkoutModal); });

  var checkoutSigninBtn = $('checkoutSigninBtn');
  if (checkoutSigninBtn) checkoutSigninBtn.addEventListener('click', function () {
    if (checkoutModal) checkoutModal.hidden = true;
    openModal($('signinModal'));
  });

  /* ---------- parent sign-in preview (magic link demo) ---------- */
  var signinModal = $('signinModal');
  var signinBtn = $('signinBtn');
  var sendLinkBtn = $('sendLinkBtn');
  var magicSent = $('magicSent');
  var signinEmail = $('signinEmail');

  function resetSignin() {
    if (magicSent) magicSent.hidden = true;
    if (signinEmail) signinEmail.value = ''; /* cleared without ever reading or storing it */
  }

  if (signinBtn) signinBtn.addEventListener('click', function () {
    resetSignin();
    openModal(signinModal);
  });

  if (sendLinkBtn) sendLinkBtn.addEventListener('click', function () {
    /* Demo only: the field is never read, sent, or saved. */
    if (signinEmail) signinEmail.value = '';
    if (magicSent) magicSent.hidden = false;
  });

  /* ---------- manage / cancel subscription preview ---------- */
  var portalModal = $('portalModal');
  var portalStatus = $('portalStatus');
  var portalRenew = $('portalRenew');
  var portalIssue = $('portalIssue');
  var portalUpdateBtn = $('portalUpdateBtn');
  var portalCancelBtn = $('portalCancelBtn');

  function syncPortal() {
    var st = STATES[current];
    if (portalStatus) {
      portalStatus.textContent = st.pill;
      portalStatus.className = 'mini-pill ' + st.miniClass;
    }
    if (portalRenew) portalRenew.textContent = st.renew;
    if (portalIssue) portalIssue.hidden = !st.issue;
    var ended = current === 'canceled';
    if (portalUpdateBtn) {
      portalUpdateBtn.hidden = ended;
      portalUpdateBtn.disabled = ended;
    }
    if (portalCancelBtn) {
      portalCancelBtn.hidden = ended;
      portalCancelBtn.disabled = ended;
    }
  }

  if (manageBtn) manageBtn.addEventListener('click', function () {
    if (manageBtn.disabled) return;
    syncPortal();
    openModal(portalModal);
  });

  if (portalUpdateBtn) portalUpdateBtn.addEventListener('click', function () {
    applyState('active');
    toast('Preview: payment method updated — pass is Active again (demo only).');
  });

  if (portalCancelBtn) portalCancelBtn.addEventListener('click', function () {
    applyState('canceled');
    toast('Preview: pass canceled (demo only — no billing changes).');
  });

  /* ---------- locked world notice ---------- */
  var lockModal = $('lockModal');
  var lockTitle = $('lockTitle');
  paidLinks.forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (STATES[current].paidOpen) return; /* open in Active Pass — follow the link */
      e.preventDefault();
      var world = a.getAttribute('data-world');
      if (lockTitle) {
        lockTitle.textContent = (world === 'princess' ? 'Princess Room' : 'Ice Cream & Color Land') + ' · World Pass';
      }
      openModal(lockModal);
    });
  });

  /* ---------- init ---------- */
  applyState('free');
})();
