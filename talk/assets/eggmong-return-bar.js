/* ============================================================
   EGGMONG common return bar — P0 mobile patch (2026-12-30)
   - Creates <nav id="eggmong-return-bar"> (Home · More Games · My World)
     on pages that do not have one yet (Magic Drawing, Art Studio).
   - Upgrades the older 2-link bar (Math Race, Princess Room) to the same
     compact 3-link layout without touching their inline <nav> markup.
   - Home returns through history.back() when the visitor came from
     another eggmong.net page, so the home list keeps its scroll position
     (bfcache); direct visits still go to "/".
   ============================================================ */
(function () {
  'use strict';
  var BAR_ID = 'eggmong-return-bar';
  var HOME_TEXT = '\u2190 Home';
  var MORE_TEXT = 'More Games';
  var MY_TEXT = 'My World';

  function makeLink(id, href, text) {
    var a = document.createElement('a');
    a.id = id;
    a.href = href;
    a.textContent = text;
    return a;
  }
  function makeSep() {
    var s = document.createElement('span');
    s.className = 'eggmong-return-sep';
    s.setAttribute('aria-hidden', 'true');
    s.textContent = '\u00b7';
    return s;
  }
  function buildBar() {
    var nav = document.createElement('nav');
    nav.id = BAR_ID;
    nav.setAttribute('data-testid', 'return-bar');
    nav.setAttribute('aria-label', 'EGGMONG site navigation');
    nav.appendChild(makeLink('eggmong-return-home', '/', HOME_TEXT));
    nav.appendChild(makeSep());
    nav.appendChild(makeLink('eggmong-return-moregames', '/#home-games', MORE_TEXT));
    nav.appendChild(makeSep());
    nav.appendChild(makeLink('eggmong-return-myworld', '/talk/my-world/', MY_TEXT));
    var host = document.querySelector('.app') || document.body.firstChild;
    if (host && host.parentNode) host.parentNode.insertBefore(nav, host);
    else document.body.insertBefore(nav, document.body.firstChild);
    return nav;
  }
  function upgrade() {
    var nav = document.getElementById(BAR_ID) || buildBar();
    var home = document.getElementById('eggmong-return-home');
    var my = document.getElementById('eggmong-return-myworld');
    var more = document.getElementById('eggmong-return-moregames');

    if (home) home.textContent = HOME_TEXT;
    if (my) my.textContent = MY_TEXT;

    if (!more) {
      more = makeLink('eggmong-return-moregames', '/#home-games', MORE_TEXT);
      if (home && home.parentNode) {
        home.parentNode.insertBefore(makeSep(), home.nextSibling);
        home.parentNode.insertBefore(more, home.nextSibling.nextSibling);
      } else {
        nav.appendChild(more);
      }
    } else {
      more.textContent = MORE_TEXT;
    }

    if (home && !home.getAttribute('data-return-home-bound')) {
      home.setAttribute('data-return-home-bound', '1');
      home.addEventListener('click', function (e) {
        var same = false;
        try {
          same = !!(document.referrer && new URL(document.referrer).origin === location.origin);
        } catch (_) { same = false; }
        if (same && window.history.length > 1) {
          e.preventDefault();
          window.history.back();
        }
      });
    }
    nav.setAttribute('data-return-bar', 'ready');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', upgrade);
  else upgrade();
})();
