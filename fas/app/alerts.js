/* FAS supporters' app: Alerts (option B: a full screen, grouped by day).
   The bell in the header opens this. What is coming sits first; then Today, Yesterday, This week and Earlier, each
   day a frosted card with the time down its left edge. A result is drawn as a scoreline with the flags; a story or
   a post carries its photograph.
   Everything is read from home-data.js (TOP): results and kick-offs from TOP.matches, ticket dates from TOP.ahead and
   the match on sale, stories and posts from TOP.news and TOP.posts, for the teams in fas-acct and the kinds switched on.
   ?at=2026-12-06T09:00 pins the clock · ?in=1 signed in · ?look=light Daylight
   ?teams=lions,u23 and ?alerts=match,tickets,news preset the account (for captures). */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search), app = document.getElementById('app');
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var A = '../assets/', TEAMS = TOP.teams, IDS = TEAMS.map(function (t) { return t.id; });
  var load = function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  var store = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  // the look, the sign-in state and the pinned clock travel between screens
  var K = {}; ['look', 'in', 'at'].forEach(function (n) { if (q.has(n)) K[n] = q.get(n); });
  if (!q.has('look')) try { if (localStorage.getItem('fas-look') === 'light') K.look = 'light'; } catch (e) {}
  function keep() { var k = new URLSearchParams(K).toString(); return k ? '?' + esc(k) : ''; }
  if (K.look === 'light') { app.dataset.look = 'light'; var tc = $('meta[name=theme-color]'); if (tc) tc.content = '#0A0C4A'; }

  // ---- the clock: Singapore time, as app.js keeps it ----
  var SGT = 'Asia/Singapore', TODAY = new Date('2026-12-04T12:00:00+08:00');
  var pin = q.get('at') ? new Date(q.get('at') + (q.get('at').length <= 16 ? ':00+08:00' : '')) : null;
  if (pin && isNaN(pin)) pin = null;
  var stale = !pin && (Date.now() - new Date(TOP.asOf).getTime()) > 14 * 864e5;
  var NOW = pin || (stale ? TODAY : new Date()), DAY = 864e5;
  function at(d, t) { return new Date(d + 'T' + (t || '12:00') + ':00+08:00'); }
  function parts(d) { var p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: SGT, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: false }).formatToParts(d).forEach(function (x) { p[x.type] = x.value; }); return p; }
  function day(d) { var p = parts(d); return p.weekday + ' ' + p.day + ' ' + p.month; }
  function dm(d) { var p = parts(d); return p.day + ' ' + p.month; }
  function time(d) { var p = parts(d), h = +p.hour % 24, ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + (p.minute === '00' ? '' : '.' + p.minute) + ap; }
  function ymd(d) { return new Intl.DateTimeFormat('en-CA', { timeZone: SGT, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d); }
  function dnum(d) { var s = ymd(d).split('-'); return Date.UTC(+s[0], s[1] - 1, +s[2]) / DAY; }
  function ago(d) { return dnum(NOW) - dnum(d); }          // whole days back, in Singapore
  function ko(m) { return at(m.date, m.time); }

  // ---- the account: the website's key and shape, with its defaults (match and tickets on, news off) ----
  var S = { in: false, initial: 'S', follows: [], on: {} };
  (function () {
    var a = load('fas-acct'); if (!a || typeof a !== 'object') a = {};
    S.in = !!a.in; S.initial = String(a.initial || 'S').slice(0, 1);
    S.follows = Array.isArray(a.teams) ? a.teams.map(String).filter(function (id) { return IDS.indexOf(id) >= 0; }) : [];
    if (q.has('in')) S.in = q.get('in') !== '0';
    if (q.has('teams')) S.follows = q.get('teams').split(',').filter(function (id) { return IDS.indexOf(id) >= 0; });
    // signed out nothing has been chosen, so every kind shows; ?alerts=match,news presets the kinds (for captures)
    TOP.alerts.forEach(function (x) { S.on[x[0]] = !S.in ? true : a.alerts && x[0] in a.alerts ? !!a.alerts[x[0]] : x[0] !== 'news'; });
    if (q.has('alerts')) TOP.alerts.forEach(function (x) { S.on[x[0]] = q.get('alerts').split(',').indexOf(x[0]) >= 0; });
  })();
  var OWN = S.in && S.follows.length > 0;                  // the supporter's own teams; otherwise the two national teams
  var MINE = OWN ? IDS.filter(function (id) { return S.follows.indexOf(id) >= 0; }) : ['lions', 'lionesses'];
  var CATOF = { lions: 'lions', lionesses: 'lionesses', u23: 'youth', u17: 'youth', u15: 'youth' };   // a team, in the news desk's categories
  var CATS = MINE.map(function (id) { return CATOF[id]; });
  function list(n) { return n.length > 1 ? n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1] : n[0] || ''; }
  var NAMES = list(MINE.map(function (id) { return TEAMS[IDS.indexOf(id)].t; }));
  var SETTINGS = 'me.html' + keep() + '#m-alerts', ME = 'me.html' + keep();
  var NOTE = 'Alerts reach you while the app is open. With the app closed they will come with the phone apps.';
  // which kinds are on, in words: "Match alerts and ticket reminders are on. News is off."
  var MANY = /(alerts|reminders)$/i;
  function kindsLine() {
    var on = TOP.alerts.filter(function (x) { return S.on[x[0]]; }).map(function (x) { return x[1]; }), off = TOP.alerts.filter(function (x) { return !S.on[x[0]]; }).map(function (x) { return x[1]; });
    var say = function (L, w) { L = L.map(function (s, i) { return i ? s.toLowerCase() : s; }); return L.length ? list(L) + (L.length > 1 || MANY.test(L[0]) ? ' are ' : ' is ') + w + '.' : ''; };
    return (say(on, 'on') + ' ' + say(off, 'off')).trim();
  }

  // ---- the alerts: everything is read from TOP; nothing is typed in here ----
  var seen = load('fas-alerts-seen'); seen = seen ? new Date(seen) : null; if (seen && isNaN(seen)) seen = null;
  function posts() {
    var saved = load('fas-posts');
    saved = Array.isArray(saved) ? saved.filter(function (p) { return p && p.id && p.dest && p.dest.app && typeof p.at === 'string' && typeof p.img === 'string'; }) : [];
    return saved.concat(TOP.posts || []);
  }
  // what has happened, newest first, a month back
  var ITEMS = (function () {
    var L = [];
    if (S.on.match) TOP.matches.forEach(function (m) {
      if (MINE.indexOf(m.team) < 0) return; var k = ko(m), h = 'matches.html' + keep();
      if (m.score) L.push({ kind: 'match', sub: 'result', when: new Date(k.getTime() + 2 * 36e5), m: m, team: m.label, k: 'Full time', t: m.h[1] + ' ' + m.score[0] + '–' + m.score[1] + ' ' + m.a[1], l: m.venue, href: h });
      if (ago(k) <= 7) L.push({ kind: 'match', sub: 'ko', when: k, clock: 1, m: m, team: m.label, k: 'Kick-off', t: m.h[1] + ' v ' + m.a[1], l: m.venue, href: h });
    });
    if (S.on.news) {
      TOP.news.forEach(function (n, i) {
        if (CATS.indexOf(n.cat) < 0) return;
        L.push({ kind: 'news', sub: 'story', when: at(n.date, '00:01'), n: n, team: TOP.cats[n.cat], k: 'Story', t: n.t, l: n.min ? n.min + ' min read' : '', img: n.img, pos: n.pos, href: 'index.html' + keep() + '#story-' + i });
      });
      posts().forEach(function (p) {
        if (CATS.indexOf(p.cat) < 0) return;
        L.push({ kind: 'news', sub: 'post', when: new Date(p.at + ':00+08:00'), clock: 1, team: TOP.cats[p.cat], k: 'Post', t: p.t, l: '', img: p.img, href: 'index.html' + keep() + '#post-' + encodeURIComponent(p.id || p.at) });
      });
    }
    // what the office sent from the dashboard's Alerts page (fas-alerts), to everyone or to one of this supporter's teams
    (function () { var A = load('fas-alerts'); if (Array.isArray(A)) A.forEach(function (x) { if (!x || !x.title || !+x.at || (x.aud && x.aud !== 'all' && MINE.indexOf(x.aud) < 0)) return; L.push({ kind: 'match', sub: 'alert', when: new Date(+x.at), clock: 1, team: 'FAS', k: 'From FAS', t: String(x.title), l: String(x.body || ''), href: 'alerts.html' + keep() }); }); })();
    L = L.filter(function (x) { return x.when <= NOW && ago(x.when) <= 30; }).sort(function (a, b) { return b.when - a.when; });
    L.forEach(function (x) { x.fresh = seen ? x.when > seen : NOW - x.when < DAY; });
    return L;
  })();
  store('fas-alerts-seen', NOW.toISOString());
  // what is coming: the next kick-offs, a match on sale, and the competitions whose ticket dates are still to come
  var AHEAD = (function () {
    var L = [], names = MINE.map(function (id) { return TEAMS[IDS.indexOf(id)].t; });
    TOP.matches.filter(function (m) { return MINE.indexOf(m.team) >= 0 && !m.score && ko(m) > NOW; }).sort(function (a, b) { return ko(a) - ko(b); }).forEach(function (m) {
      var k = ko(m), d = ago(k);
      if (S.on.match) L.push({ kind: 'match', sub: 'next', m: m, team: m.label, k: 'Kick-off', t: m.h[1] + ' v ' + m.a[1], w: (d === 0 ? 'Today' : d === -1 ? 'Tomorrow' : day(k)) + ', ' + time(k), l: m.venue, href: 'matches.html' + keep() });
      if (S.on.tickets && m.tickets) L.push({ kind: 'tickets', sub: 'sale', m: m, team: m.label, k: 'On sale now', t: m.h[1] + ' v ' + m.a[1], w: day(k), l: m.price || '', href: 'tickets.html' + keep() });
    });
    if (S.on.tickets) TOP.ahead.forEach(function (a) {
      if (names.indexOf(a[2]) >= 0) L.push({ kind: 'tickets', sub: 'ahead', team: a[2], k: 'Tickets', t: a[1], w: a[0], l: 'Not on sale yet', href: 'tickets.html' + keep() });
    });
    return L;
  })();
  // when, in a word: the time today, the day and time yesterday, otherwise the date
  function when(x) { var d = ago(x.when); return d === 0 ? (x.clock ? time(x.when) : 'Today') : d === 1 ? parts(x.when).weekday + (x.clock ? ' ' + time(x.when) : '') : dm(x.when); }
  function sub(x) { return [x.k, x.team, x.l].filter(Boolean).map(esc).join(' · '); }

  var I = {
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    me: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20.5c1-4 4-5.5 7.5-5.5s6.5 1.5 7.5 5.5"/></svg>',
    go: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16.5V11a6 6 0 0112 0v5.5l1.5 2h-15z"/><path d="M10 21h4"/></svg>',
    set: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/></svg>',
    news: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="4.5" width="15" height="15" rx="2.5"/><path d="M8 9h8M8 12.5h8M8 16h5"/></svg>',
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-6.5 8 6.5v8.5h-5.5V14h-5v5.5H4z"/></svg>',
    matches: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/></svg>',
    ticket: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8.5a2 2 0 012-2h14a2 2 0 012 2v1.4a2.1 2.1 0 000 4.2v1.4a2 2 0 01-2 2H5a2 2 0 01-2-2v-1.4a2.1 2.1 0 000-4.2z"/><path d="M14.5 9.2v1.3M14.5 13.5v1.3"/></svg>',
    teams: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l7.5 2.5v6c0 4.3-3 7.3-7.5 8.8C7.5 19.3 4.5 16.3 4.5 12V6z"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.500h8v5.500a4 4 0 01-8 0z"/><path d="M8 6.500H5v1a3 3 0 003 3M16 6.500h3v1a3 3 0 01-3 3M12 14v3.500M8.500 20h7M9.500 17.500h5"/></svg>',
    shop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 8.5h13l1 11.5h-15z"/><path d="M9 8.5V7a3 3 0 016 0v1.5"/></svg>'
  };
  var ICON = { match: I.matches, tickets: I.ticket, news: I.news };
  var flag = function (t) { return '<img class="fl" src="' + A + esc(t[2]) + '" alt="" width="160" height="107">'; };
  var src = function (s) { return /^data:image\//.test(s) ? esc(s) : A + esc(s); };
  var photo = function (s, pos) { return '<img src="' + src(s) + '"' + (pos ? ' style="object-position:' + esc(pos) + '"' : '') + ' alt="" loading="lazy">'; };

  // the screen the supporter came from, if it is one of the app's; otherwise Home
  var BACK = (function () {
    var m = /\/app\/(index|matches|tickets|teams|leagues|me)\.html/.exec(document.referrer || ''), N = { index: 'Home', matches: 'Matches', tickets: 'Store', teams: 'Teams', leagues: 'Leagues', me: 'your account' };
    return [(m ? m[1] : 'index') + '.html' + keep(), m ? N[m[1]] : 'Home'];
  })();
  // whose alerts these are, and the one quiet line for a supporter who has not chosen
  function whose() {
    if (!S.in) return 'Showing ' + esc(NAMES) + '. <a href="' + ME + '">Choose your teams and alerts</a> in your account.';
    return (OWN ? 'For ' + esc(NAMES) + '.' : 'No team followed yet, so this is ' + esc(NAMES) + '.') + ' ' + esc(kindsLine());
  }
  // the bar: Home · Matches · Tickets (raised) · Teams · Shop. Alerts is not in the bar, so nothing is lit.
  function bar() {
    return '<a class="nav" href="index.html' + keep() + '">' + I.home + 'Home</a>' +
      '<a class="nav" href="matches.html' + keep() + '">' + I.matches + 'Matches</a>' +
      '<a class="nav mid" href="tickets.html' + keep() + '"><span class="orb">' + I.shop + '</span>Store</a>' +
      '<a class="nav" href="leagues.html' + keep() + '" data-nav="leagues">' + I.trophy + 'Leagues</a>' +
      '<a class="nav" href="teams.html' + keep() + '">' + I.teams + 'Teams</a>';
  }
  function put(sel, html) { var el = $(sel); if (el && el.innerHTML !== html) el.innerHTML = html; }

  // ================= the screen: day by day =================
  function header() {
    return '<header class="al-top"><a class="rb" href="' + BACK[0] + '" aria-label="Back to ' + BACK[1] + '">' + I.back + '</a>' +
      '<span class="top-b"><a class="rb" href="' + SETTINGS + '" aria-label="Alert settings">' + I.set + '</a>' +
      '<a class="rb' + (S.in ? ' me' : '') + '" href="' + ME + '" aria-label="' + (S.in ? 'Your account' : 'Sign in') + '">' + (S.in ? esc(S.initial) : I.me) + '</a></span></header>';
  }
  // the left edge: the time on the day itself, "Full time" for a result, the date further back
  function edge(x, far) { return x.w ? esc(x.w) : far ? dm(x.when) : x.sub === 'result' ? 'Full time' : x.clock ? time(x.when) : ''; }
  function row(far) {
    return function (x) {
      var body;
      if (x.sub === 'result') {
        var m = x.m, hw = m.score[0] > m.score[1], aw = m.score[1] > m.score[0];
        body = '<small>' + (far ? 'Full time · ' : '') + esc(x.team) + ' · ' + esc(m.comp) + '</small>' +
          '<span class="al-sc"><span' + (aw ? ' class="lo"' : '') + '>' + flag(m.h) + '<em>' + esc(m.h[1]) + '</em><b>' + esc(m.score[0]) + '</b></span>' +
          '<span' + (hw ? ' class="lo"' : '') + '>' + flag(m.a) + '<em>' + esc(m.a[1]) + '</em><b>' + esc(m.score[1]) + '</b></span></span>';
      } else body = '<small>' + sub(x) + '</small><b>' + esc(x.t) + '</b>';
      return '<li><a class="al-r' + (x.img ? ' pic' : '') + '" href="' + x.href + '"><span class="al-e">' + edge(x, far) + (x.fresh ? '<i class="al-n"><span class="vh">New</span></i>' : '') + '</span>' +
        '<span class="al-t">' + body + '</span>' + (x.img ? photo(x.img, x.pos) : '') + '</a></li>';
    };
  }
  function group(name, note, L, far, cls) {
    return '<section class="al-d' + (cls ? ' ' + cls : '') + '"><h2>' + name + (note ? '<span>' + esc(note) + '</span>' : '') + '</h2>' +
      (L.length ? '<ul class="al-c">' + L.map(row(far)).join('') + '</ul>' : '<p class="al-none">Nothing new yet today.</p>') + '</section>';
  }
  function days() {
    var by = function (lo, hi) { return ITEMS.filter(function (x) { var d = ago(x.when); return d >= lo && d <= hi; }); };
    var t = by(0, 0), y = by(1, 1), w = by(2, 7), e = by(8, 30);
    return (AHEAD.length ? group('Coming up', '', AHEAD, false, 'up') : '') +
      group('Today', day(NOW), t) +
      (y.length ? group('Yesterday', day(new Date(NOW.getTime() - DAY)), y) : '') +
      (w.length ? group('This week', '', w, true) : '') +
      (e.length ? group('Earlier', '', e, true) : '') +
      (!ITEMS.length && !AHEAD.length ? '<p class="al-none pad">Nothing in the last month for ' + esc(NAMES) + '.</p>' : '');
  }
  function foot() {
    return '<div class="al-f"><a class="al-set" href="' + SETTINGS + '">' + I.set + '<b>Alert settings</b>' + I.go + '</a><p class="al-fine">' + NOTE + '</p></div>';
  }
  put('#al', '<div class="al-hd">' + header() + '<h1>Alerts</h1><p class="al-for">' + whose() + '</p></div>' + days() + foot());
  put('#bar', bar());
})();
