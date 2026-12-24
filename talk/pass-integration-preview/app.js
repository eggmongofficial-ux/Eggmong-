/* ============================================================
   EGGMONG · WORLD PASS — Sign-up & FREE / WORLD PASS separation
   private integration preview — /talk/pass-integration-preview/
   ------------------------------------------------------------
   Live mode : talks to https://api-staging.eggmong.net with
               fetch(url, { credentials: 'include' }) using the
               real Worker contract:
                 GET  /api/me
                 POST /api/auth/magic-link  { email }
                 POST /api/logout
                 POST /api/subscribe        { plan }
                 POST /api/portal
                 GET  /api/my-world/profiles
                 GET  /api/my-world/progress/:childId
   Preview   : when the staging API does not answer (not deployed
               yet), the page switches to a local simulator so the
               3 states can be reviewed. Nothing is sent or saved.
   ============================================================ */
(function () {
  'use strict';

  var API_BASE = 'https://api-staging.eggmong.net';
  var PROBE_TIMEOUT_MS = 3500;

  var body = document.body;

  var state = {
    connection: 'boot', // boot | preview | live
    phase: 'guest',     // guest | free | active
    me: null,
    liveProfiles: null,
    liveProgress: null,
    liveMwNote: '',
    submitting: false
  };

  /* Preview simulator sample data — never uploaded. */
  var SIM = {
    email: 'parent@example.com',
    consentAt: 1798000000,
    consentVersion: '2026-12-23',
    planInterval: 'monthly',
    periodEnd: 0,
    cancelAtPeriodEnd: false,
    child: { nickname: 'Mina', ageBand: 'Junior', buddy: 'Qumong' },
    progress: { stars: 42, badges: 3, missions: 5 }
  };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---------- helpers ---------- */

  var toastTimer = null;
  function showToast(msg) {
    var t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('is-show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { t.classList.remove('is-show'); }, 3200);
  }

  function isValidEmail(v) {
    if (typeof v !== 'string') return false;
    if (v.length > 254) return false;
    return /^[A-Za-z0-9._%+'-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(v);
  }

  function maskEmail(email) {
    if (!email) return '';
    var at = email.indexOf('@');
    if (at <= 0) return email;
    return email.charAt(0) + '***' + email.slice(at);
  }

  function fmtDate(sec) {
    if (!sec) return '—';
    var d = new Date(sec * 1000);
    if (isNaN(d.getTime())) return '—';
    try {
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch (e) {
      return d.toDateString();
    }
  }

  function planLabel(interval) {
    if (interval === 'monthly') return '$4.99 / month';
    if (interval === 'annual') return '$39.99 / year';
    return 'WORLD PASS';
  }

  function setMsg(el, text, kind) {
    if (!el) return;
    el.textContent = text || '';
    el.classList.remove('is-error', 'is-ok');
    if (kind === 'error') el.classList.add('is-error');
    if (kind === 'ok') el.classList.add('is-ok');
  }

  /* ---------- API client (real contract) ---------- */

  function apiFetch(method, path, payload, opts) {
    opts = opts || {};
    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = null;
    if (ctrl) timer = window.setTimeout(function () { ctrl.abort(); }, opts.timeout || PROBE_TIMEOUT_MS);
    var init = {
      method: method,
      credentials: 'include',
      cache: 'no-store',
      headers: {}
    };
    if (ctrl) init.signal = ctrl.signal;
    if (payload !== undefined && payload !== null) {
      init.headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(payload);
    }
    return window.fetch(API_BASE + path, init).then(function (res) {
      if (timer) window.clearTimeout(timer);
      var ct = '';
      try { ct = res.headers.get('content-type') || ''; } catch (e) { ct = ''; }
      if (ct.indexOf('application/json') === -1) {
        /* e.g. GitHub Pages wildcard 404 HTML while api-staging is not deployed */
        return { ok: false, status: res.status, data: null, notJson: true };
      }
      return res.json().then(function (data) {
        return { ok: res.ok, status: res.status, data: data };
      });
    }, function (err) {
      if (timer) window.clearTimeout(timer);
      throw err;
    });
  }

  /* GET /api/me — detection probe. Resolves {connected:true, me} or {connected:false}. */
  function probeStaging() {
    return apiFetch('GET', '/api/me', null, { timeout: PROBE_TIMEOUT_MS }).then(function (r) {
      if (r && r.data && r.data.ok === true) return { connected: true, me: r.data };
      return { connected: false };
    }).catch(function () {
      return { connected: false };
    });
  }

  /* ---------- phase / connection ---------- */

  function phaseFromMe(me) {
    if (!me || !me.signedIn) return 'guest';
    return me.entitled ? 'active' : 'free';
  }

  function enterPreview() {
    state.connection = 'preview';
    state.me = null;
    state.liveProfiles = null;
    state.liveProgress = null;
    state.liveMwNote = '';
    var deep = 'guest';
    try {
      var q = new URLSearchParams(window.location.search).get('state');
      if (q === 'free' || q === 'active' || q === 'guest') deep = q;
    } catch (e) { /* ignore */ }
    if (deep === 'free' || deep === 'active') {
      if (!SIM.periodEnd) SIM.periodEnd = Math.floor(Date.now() / 1000) + 30 * 86400;
    }
    state.phase = deep;
    var pc = $('#previewControls');
    if (pc) pc.hidden = false;
    renderAll();
  }

  function enterLive(me) {
    state.connection = 'live';
    state.me = me;
    state.phase = phaseFromMe(me);
    var pc = $('#previewControls');
    if (pc) pc.hidden = true;
    renderAll();
    if (state.phase !== 'guest') loadLiveMyWorld();
  }

  function setPhase(phase, opts) {
    if (phase !== 'guest' && phase !== 'free' && phase !== 'active') phase = 'guest';
    state.phase = phase;
    if (opts && opts.url) {
      try {
        var u = new URL(window.location.href);
        if (phase === 'guest') u.searchParams.delete('state');
        else u.searchParams.set('state', phase);
        var qs = u.searchParams.toString();
        window.history.replaceState(null, '', u.pathname + (qs ? '?' + qs : '') + u.hash);
      } catch (e) { /* ignore */ }
    }
    renderAll();
  }

  /* ---------- render ---------- */

  function currentEmail() {
    if (state.connection === 'live') {
      return (state.me && state.me.email) ? state.me.email : '—';
    }
    return state.phase === 'guest' ? '' : maskEmail(SIM.email);
  }

  function consentText() {
    if (state.connection === 'live') {
      var c = state.me && state.me.consent;
      if (!c || !c.given) return 'Not recorded yet';
      return 'Given ' + fmtDate(c.at) + ' · v' + (c.version || '—');
    }
    return 'Given ' + fmtDate(SIM.consentAt) + ' · v' + SIM.consentVersion + ' (sample)';
  }

  function renderBanner() {
    var b = $('#apiBanner');
    if (!b) return;
    var cls = state.connection === 'live' ? 'is-live' : (state.connection === 'preview' ? 'is-preview' : 'is-boot');
    b.className = 'api-banner ' + cls;
    var title = $('#apiBannerTitle');
    var sub = $('#apiBannerSub');
    if (state.connection === 'live') {
      title.textContent = 'Staging API 연결됨 · api-staging.eggmong.net';
      sub.textContent = 'Live mode — state comes from GET /api/me (credentials: include) · billingLive: ' +
        String(Boolean(state.me && state.me.billingLive)) + '.';
    } else if (state.connection === 'preview') {
      title.textContent = 'Staging API 미연결 — UI 미리보기 모드 (실제 가입·결제 안 됨)';
      sub.textContent = 'api-staging.eggmong.net is not responding yet. This page is running on the local preview simulator: no email is sent, no payment happens, nothing is uploaded.';
    } else {
      title.textContent = 'Checking staging API… (GET https://api-staging.eggmong.net/api/me)';
      sub.textContent = 'If api-staging.eggmong.net is not deployed yet, this page switches to the local preview simulator automatically.';
    }
  }

  function renderHeader() {
    var hs = $('#heroSignin');
    if (hs) hs.hidden = state.phase !== 'guest';
    var pill = $('#statePill');
    if (pill) {
      pill.setAttribute('data-state-pill', state.phase);
      pill.textContent = state.phase === 'guest' ? 'Guest' : (state.phase === 'free' ? 'Free Member' : 'WORLD PASS · Active');
    }
    var auth = $('#headerAuth');
    if (!auth) return;
    auth.textContent = '';
    if (state.phase === 'guest') {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn btn-pink btn-sm';
      b.setAttribute('data-open-signin', '');
      b.textContent = 'Sign in / Join free';
      auth.appendChild(b);
    } else {
      var sp = document.createElement('span');
      sp.className = 'auth-email';
      sp.textContent = currentEmail();
      sp.title = 'Signed in';
      auth.appendChild(sp);
      var lo = document.createElement('button');
      lo.type = 'button';
      lo.className = 'btn btn-white btn-sm';
      lo.setAttribute('data-action', 'logout');
      lo.textContent = 'Log out';
      auth.appendChild(lo);
    }
  }

  function renderMatrix() {
    $$('[data-state-row]').forEach(function (row) {
      row.classList.toggle('is-current', row.getAttribute('data-state-row') === state.phase);
    });
  }

  function renderSimControls() {
    $$('[data-set-state]').forEach(function (btn) {
      var on = btn.getAttribute('data-set-state') === state.phase;
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var st = $('#simStatus');
    if (!st) return;
    if (state.phase === 'guest') {
      st.textContent = 'Simulated state: Guest — FREE games open · My World shows a sign-in prompt · WORLD PASS locked · safety locks 3 locked.';
    } else if (state.phase === 'free') {
      st.textContent = 'Simulated state: Free Member — FREE games open · My World synced · WORLD PASS still locked · safety locks 3 locked.';
    } else {
      st.textContent = 'Simulated state: WORLD PASS Active — premium cards unlocked · Manage subscription shown · safety locks 3 STILL locked.';
    }
  }

  function renderPass() {
    var open = state.phase === 'active';
    $$('[data-pass-card]').forEach(function (card) {
      card.classList.toggle('is-open', open);
      card.classList.toggle('is-locked', !open);
      var chip = $('[data-lock-chip]', card);
      if (chip) chip.textContent = open ? '✓ WORLD PASS · OPEN' : '🔒 WORLD PASS';
    });
    var sum = $('#passSummary');
    if (sum) {
      if (open) sum.innerHTML = 'WORLD PASS: <strong>12 packages · unlocked</strong> — entitlement active, premium cards open.';
      else if (state.phase === 'free') sum.innerHTML = 'WORLD PASS: <strong>12 packages · locked</strong> — Free Member, upgrade to unlock.';
      else sum.innerHTML = 'WORLD PASS: <strong>12 packages · locked</strong> — sign in with a WORLD PASS account to unlock.';
    }
  }

  function renderSafety() {
    /* Safety locks never unlock — the class is only ever added, never removed. */
    $$('[data-safety-card]').forEach(function (card) {
      card.classList.add('is-locked');
      card.classList.toggle('is-highlight', state.phase === 'active');
    });
  }

  function renderMyWorld() {
    var member = state.phase !== 'guest';
    var g = $('#mwGuest');
    var m = $('#mwMember');
    if (g) g.hidden = member;
    if (m) m.hidden = !member;
    if (!member) return;

    var emailEl = $('#mwEmail');
    if (emailEl) emailEl.textContent = currentEmail();

    var stars = $('#mwStars'), badges = $('#mwBadges'), missions = $('#mwMissions');
    var sync = $('#mwSyncStatus'), note = $('#mwPreviewNote');

    if (state.connection === 'live') {
      var prof = (state.liveProfiles && state.liveProfiles.length) ? state.liveProfiles[0] : null;
      var pr = state.liveProgress;
      if (stars) stars.textContent = pr ? String(pr.stars) : '0';
      if (badges) badges.textContent = pr ? String(pr.badges) : '0';
      if (missions) missions.textContent = pr ? String(pr.missions) : '0';
      if (sync) sync.textContent = state.liveMwNote || (prof ? ('Child: ' + prof.nickname) : 'No child profiles yet.');
      if (note) note.textContent = 'Live data from GET /api/my-world/profiles + GET /api/my-world/progress/:childId.';
    } else {
      if (stars) stars.textContent = String(SIM.progress.stars);
      if (badges) badges.textContent = String(SIM.progress.badges);
      if (missions) missions.textContent = String(SIM.progress.missions);
      if (sync) sync.textContent = 'Preview sample — ' + SIM.child.nickname + ' (' + SIM.child.ageBand + ' · ' + SIM.child.buddy + ') synced to the parent account.';
      if (note) note.textContent = 'Preview sample data — nothing is uploaded. In live mode this area reads GET /api/my-world/profiles + GET /api/my-world/progress/:childId.';
    }
  }

  function renderAccount() {
    var phase = state.phase;
    var g = $('#acctGuest'), f = $('#acctFree'), a = $('#acctActive');
    if (g) g.hidden = phase !== 'guest';
    if (f) f.hidden = phase !== 'free';
    if (a) a.hidden = phase !== 'active';

    if (phase === 'free') {
      var fe = $('#acctFreeEmail'); if (fe) fe.textContent = currentEmail();
      var fc = $('#acctFreeConsent'); if (fc) fc.textContent = consentText();
      var fp = $('#acctFreePlan');
      if (fp) fp.textContent = 'Not active · 12 packages locked (7 extension packages + 95 new games)';
      if (state.connection === 'live') {
        var fm = $('#acctFreeMsg');
        if (fm && !fm.textContent) fm.textContent = 'Billing is OFF on staging (BILLING_LIVE=false): "Start WORLD PASS" would answer 503 billing_not_live.';
      }
    }

    if (phase === 'active') {
      var ae = $('#acctActiveEmail');
      var ap = $('#acctActivePlan');
      var as = $('#acctActiveStatus');
      var aend = $('#acctActiveEnd');
      var ac = $('#acctActiveConsent');
      if (ae) ae.textContent = currentEmail();
      if (ac) ac.textContent = consentText();
      if (state.connection === 'live') {
        var me = state.me || {};
        var iv = me.plan_interval || 'unknown';
        if (ap) ap.textContent = planLabel(iv) + (iv === 'unknown' ? '' : '');
        if (as) as.textContent = (me.status || 'active') + (me.cancelAtPeriodEnd ? ' · cancels at period end' : ' · renews automatically');
        if (aend) aend.textContent = me.cancelAtPeriodEnd
          ? ('Ends ' + fmtDate(me.currentPeriodEnd) + ' (access continues until then)')
          : ('Next billing ' + fmtDate(me.currentPeriodEnd));
      } else {
        if (ap) ap.textContent = planLabel(SIM.planInterval) + ' (simulated)';
        if (as) as.textContent = 'active (simulated) · renews automatically';
        if (aend) aend.textContent = 'Next billing ' + fmtDate(SIM.periodEnd || (Math.floor(Date.now() / 1000) + 30 * 86400));
      }
    }
  }

  function renderApiPanel() {
    var cd = $('#connDetail');
    if (cd) {
      if (state.connection === 'live') {
        var me = state.me || {};
        cd.textContent = 'Connected — GET /api/me → signedIn: ' + Boolean(me.signedIn) + ' · entitled: ' + Boolean(me.entitled) +
          ' · billingLive: ' + Boolean(me.billingLive) + ' · status: ' + (me.status || '—');
      } else if (state.connection === 'preview') {
        cd.textContent = 'Not connected — preview simulator (api-staging.eggmong.net did not answer).';
      } else {
        cd.textContent = 'Checking…';
      }
    }
    var live = state.connection === 'live';
    var map = {
      epMe: live ? ('live — signedIn: ' + Boolean(state.me && state.me.signedIn) + ' · entitled: ' + Boolean(state.me && state.me.entitled)) : 'probe → not connected → preview simulator',
      epMagic: live ? 'live — POST /api/auth/magic-link' : 'simulated — no email sent',
      epMw: live ? 'live — GET /api/my-world/*' : 'sample child record',
      epSub: live ? 'live — 503 billing_not_live while billing is OFF' : 'simulated upgrade',
      epPortal: live ? 'live — 503 billing_not_live while billing is OFF' : 'simulated',
      epLogout: live ? 'live — POST /api/logout' : 'simulated'
    };
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.textContent = map[id];
    });
  }

  function renderAll() {
    body.setAttribute('data-connection', state.connection);
    body.setAttribute('data-state', state.phase);
    renderBanner();
    renderHeader();
    renderMatrix();
    renderSimControls();
    renderPass();
    renderSafety();
    renderMyWorld();
    renderAccount();
    renderApiPanel();
  }

  /* ---------- live My World ---------- */

  function summarizeProgress(p) {
    if (!p) return { stars: 0, badges: 0, missions: 0 };
    var badges = Array.isArray(p.badges) ? p.badges.length : (p.badges && typeof p.badges === 'object' ? Object.keys(p.badges).length : 0);
    var missions = 0;
    if (p.completed && typeof p.completed === 'object') {
      if (Array.isArray(p.completed)) missions = p.completed.length;
      else missions = Object.keys(p.completed).length;
    }
    return { stars: typeof p.stars === 'number' ? p.stars : 0, badges: badges, missions: missions };
  }

  function loadLiveMyWorld() {
    if (state.connection !== 'live' || state.phase === 'guest') return;
    state.liveMwNote = 'Syncing…';
    var s = $('#mwSyncStatus');
    if (s) s.textContent = 'Syncing…';
    return apiFetch('GET', '/api/my-world/profiles', null, { timeout: 6000 }).then(function (r) {
      if (r.ok && r.data && r.data.ok) {
        state.liveProfiles = r.data.profiles || [];
        if (!state.liveProfiles.length) {
          state.liveProgress = null;
          state.liveMwNote = 'No child profiles yet — add one from My World (talk/my-world).';
          return null;
        }
        var id = state.liveProfiles[0].id;
        return apiFetch('GET', '/api/my-world/progress/' + encodeURIComponent(id), null, { timeout: 6000 }).then(function (r2) {
          if (r2.ok && r2.data && r2.data.ok) {
            state.liveProgress = summarizeProgress(r2.data.progress);
            state.liveMwNote = state.liveProfiles.length + ' child profile' + (state.liveProfiles.length > 1 ? 's' : '') +
              ' · synced to your parent account.';
          } else {
            state.liveMwNote = 'Profile found — progress could not be read (' + (r2.data && r2.data.error || ('HTTP ' + r2.status)) + ').';
          }
        });
      }
      if (r.status === 401) {
        state.phase = 'guest';
        state.liveMwNote = 'Session ended — please sign in again.';
        return null;
      }
      state.liveMwNote = 'Could not load My World (' + ((r.data && r.data.error) || ('HTTP ' + r.status)) + ').';
      return null;
    }).catch(function () {
      state.liveMwNote = 'My World sync request failed — staging API unreachable.';
    }).then(function () {
      renderMyWorld();
    });
  }

  /* ---------- actions ---------- */

  function doLogout() {
    if (state.connection === 'live') {
      apiFetch('POST', '/api/logout', {}, { timeout: 6000 }).catch(function () { /* ignore */ }).then(function () {
        state.me = null;
        state.liveProfiles = null;
        state.liveProgress = null;
        state.liveMwNote = '';
        state.phase = 'guest';
        renderAll();
        showToast('Signed out.');
      });
    } else {
      state.phase = 'guest';
      renderAll();
      showToast('Preview: signed out (simulated).');
    }
  }

  function doSubscribe(plan) {
    var msgEl = $('#acctFreeMsg');
    if (state.connection === 'live') {
      setMsg(msgEl, 'Opening Stripe Checkout…', '');
      apiFetch('POST', '/api/subscribe', { plan: plan }, { timeout: 8000 }).then(function (r) {
        if (r.ok && r.data && r.data.ok && r.data.url) {
          window.location.href = r.data.url;
          return;
        }
        if (r.status === 503 && r.data && r.data.error === 'billing_not_live') {
          setMsg(msgEl, 'Billing is not live yet on staging (BILLING_LIVE=false). No payment was taken.', '');
          return;
        }
        if (r.status === 401) {
          setMsg(msgEl, 'Your session ended. Please sign in again.', 'error');
          return;
        }
        setMsg(msgEl, 'Could not start checkout (' + ((r.data && r.data.error) || ('HTTP ' + r.status)) + ').', 'error');
      }).catch(function () {
        setMsg(msgEl, 'Could not reach the staging API. Please try again.', 'error');
      });
    } else {
      SIM.planInterval = plan === 'annual' ? 'annual' : 'monthly';
      SIM.periodEnd = Math.floor(Date.now() / 1000) + (SIM.planInterval === 'annual' ? 365 : 30) * 86400;
      setMsg(msgEl, '', '');
      state.phase = 'active';
      renderAll();
      showToast('Preview: WORLD PASS activated (' + SIM.planInterval + ', simulated — no charge).');
    }
  }

  function doPortal() {
    var msgEl = $('#acctActiveMsg');
    if (state.connection === 'live') {
      setMsg(msgEl, 'Opening the billing portal…', '');
      apiFetch('POST', '/api/portal', {}, { timeout: 8000 }).then(function (r) {
        if (r.ok && r.data && r.data.ok && r.data.url) {
          window.location.href = r.data.url;
          return;
        }
        if (r.status === 503) {
          setMsg(msgEl, 'Billing is not live yet on staging (BILLING_LIVE=false). The billing portal is not connected yet. No payment was taken.', '');
          return;
        }
        if (r.status === 409) {
          setMsg(msgEl, 'No billing customer yet — there is no paid subscription to manage.', '');
          return;
        }
        if (r.status === 401) {
          setMsg(msgEl, 'Your session ended. Please sign in again.', 'error');
          return;
        }
        setMsg(msgEl, 'Could not open the billing portal (' + ((r.data && r.data.error) || ('HTTP ' + r.status)) + ').', 'error');
      }).catch(function () {
        setMsg(msgEl, 'Could not reach the staging API. Please try again.', 'error');
      });
    } else {
      setMsg(msgEl, 'Preview mode — POST /api/portal is not called. In live mode this button opens the Stripe Customer Portal (503 billing_not_live while BILLING_LIVE=false).', '');
      showToast('Preview: billing portal simulated (no call).');
    }
  }

  function onPassLockedClick() {
    if (state.connection === 'preview') {
      showToast('Preview: switch to ③ WORLD PASS Active to see this unlock.');
      return;
    }
    if (state.phase === 'guest') {
      openSignin();
      return;
    }
    showToast('Your account is a Free Member — WORLD PASS is not active.');
  }

  function recheckConnection() {
    var btn = $('#btnRecheck');
    if (btn) { btn.disabled = true; btn.textContent = 'Checking…'; }
    probeStaging().then(function (r) {
      if (btn) { btn.disabled = false; btn.textContent = 'Re-check connection'; }
      if (r.connected) {
        enterLive(r.me);
        showToast('Staging API connected — live mode.');
      } else if (state.connection === 'preview') {
        renderAll();
        showToast('Still not connected — preview simulator.');
      } else {
        enterPreview();
      }
    });
  }

  /* ---------- magic-link dialog ---------- */

  function dialogEl() { return $('#signinDialog'); }
  function openDialog() {
    var d = dialogEl();
    if (!d) return;
    if (typeof d.showModal === 'function') {
      if (!d.open) d.showModal();
    } else {
      d.setAttribute('open', '');
    }
  }
  function closeDialog() {
    var d = dialogEl();
    if (!d) return;
    if (typeof d.close === 'function' && d.open) d.close();
    else d.removeAttribute('open');
  }

  function resetSignin() {
    var s1 = $('#signinStep1'), s2 = $('#signinStep2');
    if (s1) s1.hidden = false;
    if (s2) s2.hidden = true;
    var err = $('#signinError');
    if (err) err.textContent = '';
    var inp = $('#signinEmail');
    if (inp) { inp.value = ''; inp.removeAttribute('aria-invalid'); }
    var pv = $('#signinPreviewBox');
    if (pv) pv.hidden = state.connection !== 'preview';
    var btn = $('#signinSubmit');
    if (btn) { btn.disabled = false; btn.textContent = 'Send magic link'; }
    state.submitting = false;
  }

  function openSignin() {
    resetSignin();
    openDialog();
    window.setTimeout(function () {
      var inp = $('#signinEmail');
      if (inp) { try { inp.focus(); } catch (e) { /* ignore */ } }
    }, 40);
  }

  function showSent(email, message) {
    var s1 = $('#signinStep1'), s2 = $('#signinStep2');
    if (s1) s1.hidden = true;
    if (s2) s2.hidden = false;
    var msg = $('#signinSentMsg');
    if (msg) msg.textContent = message || 'If that email can receive mail, a sign-in link is on its way.';
    var se = $('#signinSentEmail');
    if (se) se.textContent = maskEmail(email);
    var pv = $('#signinPreviewBox');
    if (pv) pv.hidden = state.connection !== 'preview';
  }

  function submitSignin(ev) {
    if (ev) ev.preventDefault();
    if (state.submitting) return;
    var inp = $('#signinEmail');
    var err = $('#signinError');
    var email = inp ? inp.value.trim() : '';
    if (err) err.textContent = '';
    if (!isValidEmail(email)) {
      if (err) err.textContent = 'Please enter a valid email address.';
      if (inp) { inp.setAttribute('aria-invalid', 'true'); try { inp.focus(); } catch (e) { /* ignore */ } }
      return;
    }
    if (inp) inp.removeAttribute('aria-invalid');
    state.submitting = true;
    var btn = $('#signinSubmit');
    if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }

    if (state.connection === 'live') {
      apiFetch('POST', '/api/auth/magic-link', { email: email }, { timeout: 8000 }).then(function (r) {
        state.submitting = false;
        if (btn) { btn.disabled = false; btn.textContent = 'Send magic link'; }
        if (r.ok && r.data && r.data.ok) {
          showSent(email, r.data.message);
          return;
        }
        if (r.status === 400 && r.data && r.data.error === 'invalid_email') {
          if (err) err.textContent = 'Please enter a valid email address.';
          return;
        }
        if (err) err.textContent = 'The staging API answered ' + r.status + (r.data && r.data.error ? ' (' + r.data.error + ')' : '') + '. Please try again.';
      }).catch(function () {
        state.submitting = false;
        if (btn) { btn.disabled = false; btn.textContent = 'Send magic link'; }
        if (err) err.textContent = 'Could not reach the staging API. Check the connection and try again.';
      });
    } else {
      window.setTimeout(function () {
        state.submitting = false;
        if (btn) { btn.disabled = false; btn.textContent = 'Send magic link'; }
        showSent(email, 'If that email can receive mail, a sign-in link is on its way.');
      }, 250);
    }
  }

  function simulateVerify() {
    if (state.connection !== 'preview') return;
    closeDialog();
    setPhase('free', { url: true });
    showToast('Preview: signed in as Free Member (simulated — no email, no session).');
  }

  /* ---------- events ---------- */

  function bind() {
    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;

      var openBtn = t.closest('[data-open-signin]');
      if (openBtn) { ev.preventDefault(); openSignin(); return; }

      var logoutBtn = t.closest('[data-action="logout"]');
      if (logoutBtn) { ev.preventDefault(); doLogout(); return; }

      var seg = t.closest('[data-set-state]');
      if (seg) {
        if (state.connection !== 'preview') return;
        setPhase(seg.getAttribute('data-set-state'), { url: true });
        return;
      }

      var sub = t.closest('[data-subscribe]');
      if (sub) { ev.preventDefault(); doSubscribe(sub.getAttribute('data-subscribe')); return; }

      var locked = t.closest('[data-pass-locked]');
      if (locked) { ev.preventDefault(); onPassLockedClick(); return; }

      if (t.closest('#btnPortal')) { ev.preventDefault(); doPortal(); return; }
      if (t.closest('#btnRecheck')) { ev.preventDefault(); recheckConnection(); return; }
      if (t.closest('#btnMwRefresh')) {
        ev.preventDefault();
        if (state.connection === 'live') loadLiveMyWorld();
        else { renderMyWorld(); showToast('Preview: sample sync refreshed (not uploaded).'); }
        return;
      }
      if (t.closest('#btnSimulateVerify')) { ev.preventDefault(); simulateVerify(); return; }
      if (t.closest('#signinClose') || t.closest('#signinCancel') || t.closest('#signinDone')) {
        ev.preventDefault(); closeDialog(); return;
      }
    });

    var form = $('#signinForm');
    if (form) form.addEventListener('submit', submitSignin);

    var inp = $('#signinEmail');
    if (inp) {
      inp.addEventListener('input', function () {
        var err = $('#signinError');
        if (err && err.textContent) err.textContent = '';
        inp.removeAttribute('aria-invalid');
      });
    }

    var d = dialogEl();
    if (d) {
      d.addEventListener('click', function (ev) {
        if (ev.target === d) closeDialog(); /* backdrop click */
      });
    }
  }

  /* ---------- boot ---------- */

  function init() {
    bind();
    renderAll();
    probeStaging().then(function (r) {
      if (r.connected) enterLive(r.me);
      else enterPreview();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
