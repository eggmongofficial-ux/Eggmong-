/* EGGMONG WORLD · home-v2 — simple accordion for the 6 world cards.
   No storage, no network calls, no third-party code. */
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
    if (!target || !target.classList.contains('world')) return;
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
})();
