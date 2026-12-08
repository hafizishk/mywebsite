/* FAS supporters' app: Me, the supporter's account (option A: the supporter's card at the top).
   The photographs of the teams followed fill the top; a frosted card over them carries the initial, who is signed in
   and the way through to the card (card.html; tier, caps and level are level.js's example) and to tickets. Beneath it, calm grouped rows: teams, alerts, the look, predictions.
   Everything is read from the stores the other screens keep:
     fas-acct {in, initial, teams, alerts}  the website's account (onboard.js, teams.js)
     fas-predict {match day: [home, away]}  the score picks (app.js predict())
   The stores hold no name and no email, so those are placeholders. The look is the ?look= in the address, as on every
   screen; choosing one here rewrites the address and every link that leaves this screen.
   ?in=1 signed in · ?look=light Daylight · ?teams=lions,u23 presets the teams followed (for captures, as teams.js)
   ?at=2026-12-07T12:00 is carried to the other screens. */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search), app = document.getElementById('app');
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var A = '../assets/', TEAMS = TOP.teams, IDS = TEAMS.map(function (t) { return t.id; });
  var load = function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  var store = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  // the look, the sign-in state and the pinned clock travel between screens; the look and the sign-in can change here
  var K = {}; ['look', 'in', 'at'].forEach(function (n) { if (q.has(n)) K[n] = q.get(n); });
  var kept = !q.has('look');   // no ?look= in the address: the look is the one kept on this phone (fas-look)
  if (kept) try { if (localStorage.getItem('fas-look') === 'light') K.look = 'light'; } catch (e) {}
  function keep() { var k = new URLSearchParams(K).toString(); return k ? '?' + esc(k) : ''; }
  function address() {
    var k = new URLSearchParams(K); if (q.has('teams')) k.set('teams', q.get('teams'));
    try { history.replaceState(null, '', location.pathname + (String(k) ? '?' + k : '')); } catch (e) {}
  }
  function look() { return K.look === 'light' ? 'light' : 'glass'; }
  function dress() {
    if (look() === 'light') app.dataset.look = 'light'; else delete app.dataset.look;
    var m = $('meta[name=theme-color]'); if (m) m.content = look() === 'light' ? '#0A0C4A' : '#06072E';
  }
  dress();

  // ---- the account: the website's key and shape, with the website's defaults (match and tickets on, news off) ----
  function account() {
    var a = load('fas-acct'); if (!a || typeof a !== 'object') a = { in: false, initial: 'S', teams: [], alerts: {} };
    return a;
  }
  var S = { in: false, initial: 'S', follows: [], alerts: {}, caps: 7 /* the example supporter in the membership proposal, as app.js */, email: '', bad: false };
  (function () {
    var a = account();
    S.in = !!a.in; S.initial = String(a.initial || 'S').slice(0, 1);
    S.follows = Array.isArray(a.teams) ? a.teams.map(String) : [];
    TOP.alerts.forEach(function (x) { S.alerts[x[0]] = a.alerts && x[0] in a.alerts ? !!a.alerts[x[0]] : x[0] !== 'news'; });
    if (q.has('in')) S.in = q.get('in') !== '0';
    if (q.has('teams')) S.follows = q.get('teams').split(',').filter(function (id) { return IDS.indexOf(id) >= 0; });
  })();
  function mine() { return IDS.filter(function (id) { return S.follows.indexOf(id) >= 0; }); }
  function names() { var n = mine().map(function (id) { return TEAMS[IDS.indexOf(id)].t; }); return n.length > 1 ? n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1] : n[0] || ''; }
  // follow or unfollow, exactly as teams.js: everything else in the store is left as it is
  function follow(id, on) {
    var a = account(), T = Array.isArray(a.teams) ? a.teams.map(String) : [], i = T.indexOf(id);
    if (q.has('teams')) T = S.follows.slice(), i = T.indexOf(id);
    if (on && i < 0) T.push(id); else if (!on && i >= 0) T.splice(i, 1);
    a.teams = T; S.follows = T; store('fas-acct', a);
  }
  function toggle(id) {
    var a = account(); S.alerts[id] = !S.alerts[id];
    a.alerts = {}; TOP.alerts.forEach(function (x) { a.alerts[x[0]] = !!S.alerts[x[0]]; });
    store('fas-acct', a);
  }
  function sign(on, initial) {
    var a = account(); a.in = on; if (initial) a.initial = initial;
    if (!a.initial) a.initial = 'S'; if (!Array.isArray(a.teams)) a.teams = S.follows.slice();
    if (!a.alerts || typeof a.alerts !== 'object') a.alerts = {};
    TOP.alerts.forEach(function (x) { if (!(x[0] in a.alerts)) a.alerts[x[0]] = !!S.alerts[x[0]]; });
    store('fas-acct', a);
    S.in = on; S.initial = String(a.initial).slice(0, 1); delete K.in; address();   // the store now says who is signed in
  }

  // ---- dates, Singapore time ----
  var SGT = 'Asia/Singapore';
  function ko(m) { return new Date(m.date + 'T' + (m.time || '12:00') + ':00+08:00'); }
  function day(d) { var p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: SGT, weekday: 'short', day: 'numeric', month: 'short' }).formatToParts(d).forEach(function (x) { p[x.type] = x.value; }); return p.weekday + ' ' + p.day + ' ' + p.month; }

  var I = {
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg>',
    me: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20.5c1-4 4-5.5 7.5-5.5s6.5 1.5 7.5 5.5"/></svg>',
    go: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    tick: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5.5v13M5.5 12h13"/></svg>',
    bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16.5V11a6 6 0 0112 0v5.5l1.5 2h-15z"/><path d="M10 21h4"/></svg>',
    out: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 16L17 7M9.5 7H17v7.5"/></svg>',
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-6.5 8 6.5v8.5h-5.5V14h-5v5.5H4z"/></svg>',
    matches: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/></svg>',
    ticket: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8.5a2 2 0 012-2h14a2 2 0 012 2v1.4a2.1 2.1 0 000 4.2v1.4a2 2 0 01-2 2H5a2 2 0 01-2-2v-1.4a2.1 2.1 0 000-4.2z"/><path d="M14.5 9.2v1.3M14.5 13.5v1.3"/></svg>',
    teams: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l7.5 2.5v6c0 4.3-3 7.3-7.5 8.8C7.500 19.3 4.5 16.300 4.5 12V6z"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.500h8v5.500a4 4 0 01-8 0z"/><path d="M8 6.500H5v1a3 3 0 003 3M16 6.500h3v1a3 3 0 01-3 3M12 14v3.500M8.500 20h7M9.500 17.500h5"/></svg>',
    shop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 8.5h13l1 11.5h-15z"/><path d="M9 8.5V7a3 3 0 016 0v1.5"/></svg>'
  };

  // ================= the top: the photographs of the teams followed, and the card over them =================
  // the screen the supporter came from, if it is one of the app's; otherwise Home
  var BACK = (function () {
    var m = /\/app\/(index|matches|tickets|teams|leagues)\.html/.exec(document.referrer || '');
    return [m ? m[1] + '.html' : 'index.html', m ? { index: 'Home', matches: 'Matches', tickets: 'Store', teams: 'Teams', leagues: 'Leagues' }[m[1]] : 'Home'];
  })();
  // a tall slice needs the point each photograph keeps in view (looked at one by one, as onboard.js keeps them)
  var TALL = { lions: ['home/lions-huddle.jpg', '40% 50%'], lionesses: [0, '50% 50%'], u23: [0, '46% 50%'], u17: [0, '38% 50%'], u15: [0, '45% 50%'] };
  function photos() {
    var m = mine(), L = (m.length ? m : [IDS[0]]).map(function (id) { return TEAMS[IDS.indexOf(id)]; });
    return '<div class="ph n' + L.length + '" aria-hidden="true">' + L.map(function (t) {
      var x = L.length > 2 ? (TALL[t.id] || [0, t.pos]) : [0, t.pos];
      return '<img src="' + A + esc(x[0] || t.img) + '" style="object-position:' + esc(x[1]) + '" alt="">';
    }).join('') + '</div>';
  }
  function header() {
    return '<header class="mtop"><a class="rb" href="' + BACK[0] + keep() + '" aria-label="Back to ' + BACK[1] + '">' + I.back + '</a>' +
      '<a class="crest" href="../home.html" aria-label="Football Association of Singapore"><img src="' + A + 'fas-crest.png" alt="" width="44" height="44"></a></header>';
  }
  function card() {
    var n = names();
    if (S.in) return '<section class="card" aria-label="Your account">' +
      '<div class="who"><span class="ini" aria-hidden="true">' + esc(S.initial) + '</span><p><b>[NAME]</b><span>[EMAIL]</span></p></div>' +
      '<p class="fol">' + (n ? 'Following <b>' + esc(n) + '</b>' : 'No team followed yet. Choose yours below.') + '</p>' +
      '<a class="tix yc" href="card.html' + keep() + '"><b>Your card</b><span>' + esc(FASL.tier[0]) + ' · <strong>' + S.caps + '</strong> caps · Level <strong>' + FASL.level + '</strong></span>' + I.go + '</a>' +
      '<a class="tix" href="tickets.html' + keep() + '"><b>Your tickets</b>' + I.go + '</a></section>';
    return '<section class="card off" aria-labelledby="off-h"><div class="who"><span class="ini" aria-hidden="true">' + I.me + '</span><p><b id="off-h">Sign in</b><span>Or create an account with your email</span></p></div>' +
      '<form class="join" id="join" novalidate><label class="vh" for="email">Your email</label>' +
      '<input id="email" type="email" inputmode="email" autocomplete="off" placeholder="' + (S.bad ? 'Enter your email' : 'Your email') + '" value="' + esc(S.email) + '"' + (S.bad ? ' class="bad"' : '') + '>' +
      '<div class="two"><button class="pill" type="submit" value="new">Create account</button><button class="pill line" type="submit" value="in">Sign in</button></div>' +
      '<p class="fine">A demonstration. No password is asked for, and nothing you type is sent.</p></form></section>';
  }
  function top() { return '<section class="mh">' + photos() + header() + '<h1>Your account</h1></section>' + card(); }

  // ================= the rows =================
  function teams() {
    return '<h2 class="gh">Teams you follow</h2><ul class="grp">' + TEAMS.map(function (t) {
      var on = S.follows.indexOf(t.id) >= 0;
      return '<li class="row"><img src="' + A + esc(t.img) + '" style="object-position:' + esc(t.pos) + '" alt="" loading="lazy"><span class="rt"><b>' + esc(t.t) + '</b><small>' + esc(t.s) + '</small></span>' +
        '<button class="fo' + (on ? ' on' : '') + '" data-follow="' + esc(t.id) + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Following ' : 'Follow ') + esc(t.t) + '">' + (on ? I.tick + 'Following' : I.plus + 'Follow') + '</button></li>';
    }).join('') + '</ul>';
  }
  function alerts() {
    var n = names();
    return '<h2 class="gh">Alerts</h2><p class="gk">' + (n ? 'For ' + esc(n) + '.' : 'For the teams you follow.') + '</p><div class="grp">' + TOP.alerts.map(function (a) {
      return '<button class="row tog" data-alert="' + esc(a[0]) + '" aria-pressed="' + !!S.alerts[a[0]] + '"><span class="rt"><b>' + esc(a[1]) + '</b><small>' + esc(a[2]) + '</small></span><span class="sw"></span></button>';
    }).join('') + '</div>';
  }
  // the look: each choice is a small picture of itself
  function looks() {
    var mini = '<span class="mini" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
    return '<h2 class="gh">The look</h2><div class="lk2" role="radiogroup" aria-label="The look">' + [['glass', 'Glass', 'Dark'], ['light', 'Daylight', 'Light']].map(function (l) {
      var on = look() === l[0];
      return '<button class="lo ' + l[0] + (on ? ' on' : '') + '" role="radio" aria-checked="' + on + '" data-look="' + l[0] + '">' + mini + '<span class="lo-t"><b>' + l[1] + '</b><small>' + l[2] + '</small>' + (on ? I.tick : '') + '</span></button>';
    }).join('') + '</div>';
  }
  // the scores locked in on Home (fas-predict), newest first; the key is the one app.js makes
  function predictions() {
    var P = load('fas-predict') || {}, flag = function (t) { return '<img class="fl" src="' + A + esc(t[2]) + '" alt="" width="160" height="107">'; };
    var L = TOP.matches.filter(function (m) { var p = P[ko(m).toISOString().slice(0, 10)]; return (m.team === 'lions' || m.team === 'lionesses') && p && p.length === 2; })
      .sort(function (a, b) { return ko(b) - ko(a); });
    return '<h2 class="gh">Predictions</h2>' + (L.length ? '<ul class="grp">' + L.map(function (m) {
      var p = P[ko(m).toISOString().slice(0, 10)], s = m.score;
      return '<li class="row pk"><span class="rt"><small>' + esc(m.label) + ' · ' + day(ko(m)) + '</small>' +
        '<b>' + flag(m.h) + esc(m.h[1]) + '<em>' + (+p[0] || 0) + '–' + (+p[1] || 0) + '</em>' + esc(m.a[1]) + flag(m.a) + '</b>' +
        '<small>' + (s ? 'Finished ' + esc(s[0]) + '–' + esc(s[1]) : 'Locked in. Not played yet.') + '</small></span></li>';
    }).join('') + '</ul>' : '<p class="gk last">You have not locked in a score yet. Predictions open on <a href="index.html' + keep() + '">Home</a> before each national-team match.</p>');
  }
  function foot() {
    return (S.in ? '<div class="so"><button class="pill line" data-out>Sign out</button><p class="fine">Your teams and alerts stay on this phone.</p></div>' : '') +
      '<div class="sp"><a href="../members.html"><span><b>Membership</b><small>A proposal FAS has not approved</small></span>' + I.go + '</a>' +
      '<a href="../home.html" data-web><span><b>The FAS website</b><small>News, competitions and the association</small></span>' + I.out + '</a></div>' +
      '<p class="foot"><img src="' + A + 'fas-crest.png" alt="" width="28" height="28">Football Association of Singapore</p>';
  }

  // the bar: Home · Matches · Tickets (raised) · Teams · Shop. Me is not in the bar, so nothing is lit.
  function bar() {
    return '<a class="nav" href="index.html' + keep() + '">' + I.home + 'Home</a>' +
      '<a class="nav" href="matches.html' + keep() + '">' + I.matches + 'Matches</a>' +
      '<a class="nav mid" href="tickets.html' + keep() + '"><span class="orb">' + I.shop + '</span>Store</a>' +
      '<a class="nav" href="leagues.html' + keep() + '" data-nav="leagues">' + I.trophy + 'Leagues</a>' +
      '<a class="nav" href="teams.html' + keep() + '">' + I.teams + 'Teams</a>';
  }

  // ================= draw =================
  function put(sel, html) { var el = $(sel); if (el && el.innerHTML !== html) el.innerHTML = html; }
  function render() {
    put('#me', '<div id="m-top">' + top() + '</div>' +
      (S.in ? '<section class="g" id="m-teams">' + teams() + '</section><section class="g" id="m-alerts">' + alerts() + '</section>' : '') +
      '<section class="g" id="m-look">' + looks() + '</section>' +
      (S.in ? '<section class="g" id="m-pred">' + predictions() + '</section>' : '') +
      '<section class="g" id="m-foot">' + foot() + '</section>');
    put('#bar', bar());
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-follow],[data-alert],button[data-look],[data-out]'), b;
    if (!el) return;
    if (el.dataset.follow != null) {
      var id = el.dataset.follow; follow(id, S.follows.indexOf(id) < 0);
      put('#m-top', top()); put('#m-teams', teams()); put('#m-alerts', alerts());
      b = $('[data-follow="' + id + '"]'); if (b) b.focus();
    } else if (el.dataset.alert != null) {
      toggle(el.dataset.alert); el.setAttribute('aria-pressed', !!S.alerts[el.dataset.alert]);
    } else if (el.dataset.look != null) {
      if (el.dataset.look === 'light') K.look = 'light'; else delete K.look;
      try { localStorage.setItem('fas-look', el.dataset.look === 'light' ? 'light' : 'glass'); } catch (e) {}
      address(); dress(); render();
      b = $('[data-look="' + el.dataset.look + '"]'); if (b) b.focus();
    } else if (el.dataset.out != null) {
      sign(false); render(); window.scrollTo(0, 0);
    }
  });
  document.addEventListener('keydown', function (e) {   // the two looks behave as one radio group
    var el = e.target.closest && e.target.closest('button[data-look]');
    if (!el || ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].indexOf(e.key) < 0) return;
    e.preventDefault(); $('[data-look="' + (el.dataset.look === 'light' ? 'glass' : 'light') + '"]').click();
  });
  document.addEventListener('input', function (e) { if (e.target.id === 'email') { S.email = e.target.value; S.bad = false; e.target.classList.remove('bad'); } });
  // the mock sign-in, as onboard.js: an email is asked for, nothing is checked and nothing is sent
  document.addEventListener('submit', function (e) {
    if (e.target.id !== 'join') return;
    e.preventDefault(); var i = $('#email'), v = i.value.trim();
    if (!/\S+@\S+/.test(v)) { S.bad = true; i.classList.add('bad'); i.placeholder = 'Enter your email'; i.focus(); return; }
    S.email = ''; sign(true, (v.match(/[a-z]/i) || ['S'])[0]); render(); window.scrollTo(0, 0);
  });

  render();
})();
