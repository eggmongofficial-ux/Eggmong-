/* EGGMONG · Simple Home preview — tiny helper for the parent-note dialog.
   No storage, no network calls. The DS1 top interactions (6-world cards,
   deep links, mobile menu, toast) come from the shared /ds1-app.js. */
(function () {
  'use strict';

  var dlg = document.getElementById('parentsDialog');
  var openBtn = document.getElementById('parentsOpen');
  var closeBtn = document.getElementById('parentsClose');
  if (!dlg || !openBtn) return;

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
