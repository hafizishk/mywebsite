/* FAS supporters' app: the three Settings mocks (settings-a, settings-b, settings-c). One file for all three.
   The rows are written out in each page; this file fills in the notification switches from TOP.alerts (home-data.js),
   keeps them in the supporter's account exactly as me.js does (fas-acct.alerts), switches the look (data-look on #app
   and fas-look on this phone, as me.js) and, in option A, shows one page at a time.
   Every handler sits on its own control: there is no click handler on the whole document.
   The partner-offers switch is kept only while the page is open; FAS has no store for it yet.
   ?in=1 signed in · ?look=light Daylight · ?open=notifications|look|offers|account|help|about (A) · ?at= is carried on. */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search), app = document.getElementById('app');
  var all = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var one = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var load = function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  var store = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var ALERTS = (window.TOP && TOP.alerts) || [];

  // ---- what travels between screens: the look, the sign-in state, the pinned clock ----
  var K = {}; ['look', 'in', 'at'].forEach(function (n) { if (q.has(n)) K[n] = q.get(n); });
  if (!q.has('look')) try { if (localStorage.getItem('fas-look') === 'light') K.look = 'light'; } catch (e) {}
  var links = all('a[data-keep]').map(function (a) { return [a, a.getAttribute('href')]; });
  function keep() {
    links.forEach(function (l) {
      var u = l[1].split('?'), k = new URLSearchParams(u[1] || '');
      Object.keys(K).forEach(function (n) { k.set(n, K[n]); });
      l[0].setAttribute('href', u[0] + (String(k) ? '?' + k : ''));
    });
  }
  function address(open) {
    var k = new URLSearchParams(K); if (open && open !== 'list') k.set('open', open);
    return location.pathname + (String(k) ? '?' + k : '');
  }

  // ---- the account: the website's key and shape, with its defaults (match and tickets on, news off), as me.js ----
  function account() { var a = load('fas-acct'); return a && typeof a === 'object' ? a : { in: false, initial: 'N', teams: [], alerts: {} }; }
  var S = { in: false, alerts: {}, offers: false, was: null };
  (function () {
    var a = account(); S.in = !!a.in;
    ALERTS.forEach(function (x) { S.alerts[x[0]] = a.alerts && x[0] in a.alerts ? !!a.alerts[x[0]] : x[0] !== 'news'; });
    S.offers = !!a.offers;
    if (q.has('in')) S.in = q.get('in') !== '0';
  })();
  function saveAlerts() { var a = account(); a.alerts = {}; ALERTS.forEach(function (x) { a.alerts[x[0]] = !!S.alerts[x[0]]; }); store('fas-acct', a); }
  function count() { return ALERTS.filter(function (x) { return S.alerts[x[0]]; }).length; }

  // ---- teams you follow: the same store and the same rule as teams.js and me.js (fas-acct.teams) ----
  var TEAMS = (window.TOP && TOP.teams) || [], tbox = one('[data-st-teams]');
  function teams() {
    if (!tbox) return;
    var a = account(), T = Array.isArray(a.teams) ? a.teams.map(String) : [];
    tbox.innerHTML = TEAMS.map(function (t) {
      var on = T.indexOf(t.id) >= 0;
      return '<div class="st-row st-tm"><img src="../assets/' + esc(t.img) + '" style="object-position:' + esc(t.pos) + '" alt="" loading="lazy"><span class="st-tx"><b>' + esc(t.t) + '</b><small>' + esc(t.s) + '</small></span>' +
        '<button type="button" class="st-fo' + (on ? ' on' : '') + '" data-st-follow="' + esc(t.id) + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Following ' : 'Follow ') + esc(t.t) + '">' + (on ? 'Following' : 'Follow') + '</button></div>';
    }).join('');
    all('[data-st-follow]', tbox).forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-st-follow'), a = account(), T = Array.isArray(a.teams) ? a.teams.map(String) : [], i = T.indexOf(id);
        if (i < 0) T.push(id); else T.splice(i, 1);
        a.teams = T; store('fas-acct', a); teams();
        var n = one('[data-st-follow="' + id + '"]', tbox); if (n) n.focus();
      });
    });
  }
  teams();

  // ---- the look ----
  function look() { return K.look === 'light' ? 'light' : 'glass'; }
  var looks = all('[data-st-look]');
  function dress() {
    if (look() === 'light') app.dataset.look = 'light'; else delete app.dataset.look;
    looks.forEach(function (b) { var on = b.getAttribute('data-st-look') === look(); b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
  }
  function setLook(l, from) {
    if (l === 'light') K.look = 'light'; else if (q.has('look') || K.look) K.look = 'glass';
    if (K.look === 'glass' && !q.has('look')) delete K.look;
    try { localStorage.setItem('fas-look', l === 'light' ? 'light' : 'glass'); } catch (e) {}
    dress(); keep(); states();
    try { history.replaceState(history.state, '', address(cur)); } catch (e) {}
    var group = from && from.parentNode, b = group && one('[data-st-look="' + l + '"]', group); if (b) b.focus();
  }
  looks.forEach(function (b) {
    b.addEventListener('click', function () { setLook(b.getAttribute('data-st-look'), b); });
    b.addEventListener('keydown', function (e) {   // the two looks behave as one radio group
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].indexOf(e.key) < 0) return;
      e.preventDefault(); setLook(b.getAttribute('data-st-look') === 'light' ? 'glass' : 'light', b);
    });
  });

  // ---- the notification switches: TOP.alerts, with its own labels ----
  all('[data-st-alerts]').forEach(function (box) {
    var full = box.getAttribute('data-st-alerts') === 'full';
    box.innerHTML = ALERTS.map(function (a) {
      return '<button class="st-row st-tog" type="button" role="switch" aria-checked="' + !!S.alerts[a[0]] + '" data-st-alert="' + esc(a[0]) + '"><span class="st-tx"><b>' + esc(a[1]) + '</b>' +
        (full ? '<small>' + esc(a[2]) + '</small>' : '') + '</span><span class="st-sw" aria-hidden="true"></span></button>';
    }).join('');
  });
  var switches = all('[data-st-alert]'), master = one('[data-st-master]'), sub = one('#st-sub');
  function states() {
    switches.forEach(function (b) { b.setAttribute('aria-checked', !!S.alerts[b.getAttribute('data-st-alert')]); });
    if (master) { master.setAttribute('aria-checked', count() > 0); master.setAttribute('aria-expanded', count() > 0); if (sub) sub.hidden = !count(); }
    all('[data-st-offers]').forEach(function (b) { b.setAttribute('aria-checked', S.offers); });
    all('[data-st-state]').forEach(function (el) {
      var k = el.getAttribute('data-st-state');
      el.textContent = k === 'alerts' ? (count() ? count() + ' on' : 'Off') : k === 'look' ? (look() === 'light' ? 'Daylight' : 'Glass') : (S.offers ? 'On' : 'Off');
    });
    all('[data-st-in]').forEach(function (el) { el.hidden = !S.in; });
    all('[data-st-out]').forEach(function (el) { el.hidden = S.in; });
  }
  switches.forEach(function (b) {
    b.addEventListener('click', function () { var id = b.getAttribute('data-st-alert'); S.alerts[id] = !S.alerts[id]; saveAlerts(); states(); });
  });
  // C: one switch for them all. Off remembers what was on; on brings it back (or the defaults).
  if (master) master.addEventListener('click', function () {
    if (count()) { S.was = JSON.parse(JSON.stringify(S.alerts)); ALERTS.forEach(function (x) { S.alerts[x[0]] = false; }); }
    else ALERTS.forEach(function (x) { S.alerts[x[0]] = S.was ? !!S.was[x[0]] : x[0] !== 'news'; });
    saveAlerts(); states();
  });
  all('[data-st-offers]').forEach(function (b) { b.addEventListener('click', function () { S.offers = !S.offers; var a = account(); a.offers = S.offers; store('fas-acct', a); states(); }); });
  all('[data-st-signout]').forEach(function (b) {
    b.addEventListener('click', function () {   // as me.js: the teams and alerts stay
      var a = account(); a.in = false; store('fas-acct', a); S.in = false; delete K.in; keep(); states();
      if (views.length) show('list', true, true); else try { history.replaceState(history.state, '', address()); } catch (e) {}
      window.scrollTo(0, 0);
    });
  });

  // ---- A: one page at a time ----
  var views = all('[data-st-view]'), cur = '', h = document.getElementById('st-h'), back = document.getElementById('st-back'), title = document.title;
  function show(name, focus, replace) {
    var v = views.filter(function (x) { return x.getAttribute('data-st-view') === name; })[0];
    if (!v || (name === 'account' && !S.in)) { name = 'list'; v = views[0]; }
    views.forEach(function (x) { x.hidden = x !== v; });
    cur = name; h.textContent = v.getAttribute('data-title');
    document.title = name === 'list' ? title : v.getAttribute('data-title') + ': ' + title;
    back.setAttribute('aria-label', name === 'list' ? 'Back to Home' : 'Back to Settings');
    if (replace) try { history.replaceState({ st: name }, '', address(name)); } catch (e) {}
    window.scrollTo(0, 0);
    if (focus) h.focus();
  }
  if (views.length) {
    all('[data-st-open]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault(); var name = a.getAttribute('data-st-open');
        try { history.pushState({ st: name, from: 1 }, '', address(name)); } catch (er) {}
        show(name, true);
      });
    });
    back.addEventListener('click', function (e) {
      if (cur === 'list') return;   // on the list it is a plain link to Home
      e.preventDefault();
      if (history.state && history.state.from) history.back(); else show('list', true, true);
    });
    window.addEventListener('popstate', function () { show(new URLSearchParams(location.search).get('open') || 'list', true); });
  }

  dress(); keep(); states();
  if (views.length) show(q.get('open') || 'list');
  var tc = one('meta[name=theme-color]'); if (tc) tc.content = '#0A0C4A';
})();
