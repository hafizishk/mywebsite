/* FAS supporters' app: what the card (card.html), rewards (rewards.html) and the "Your card" row on Me share: the
   example supporter, the header, the bar and the coupon sheet. Tier and caps are the membership proposal's
   (TOP.fanMember); the level is the SPL app's rule (a level every 200, docs/GAMIFICATION.md 1.2) with the SPL values
   where SPL has one and [POINTS] where it has none. Nothing here is approved by FAS.
     fas-acct            the account, as every screen (read only here)
     fas-coupons         the coupons issued from the dashboard's Rewards page (read only here). Each is
                         {id, title, gives, from, who: 'level'|'tier'|'match', level | tier | matchInfo {date, label, opp, venue},
                          limit, expires: 'YYYY-MM-DD', use: 'code'|'scan', issued, sent, used}
     fas-coupons-demo    {coupon id: time used}: the coupons used on this phone
   The example coupons that follow the issued ones are here too, so the card, the shop and Rewards count the same ones.
   ?in=1 signed in · ?look=light Daylight · ?at=2026-12-07T12:00 pins the clock · ?open=<coupon id> opens a coupon (for captures) */
window.FASL = (function () {
  'use strict';
  var q = new URLSearchParams(location.search), app = document.getElementById('app');
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var load = function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  var save = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  // the look, the sign-in state and the pinned clock travel between screens, as on Me
  var K = {}; ['look', 'in', 'at'].forEach(function (n) { if (q.has(n)) K[n] = q.get(n); });
  if (!q.has('look')) try { if (localStorage.getItem('fas-look') === 'light') K.look = 'light'; } catch (e) {}
  function keep() { var k = new URLSearchParams(K).toString(); return k ? '?' + esc(k) : ''; }
  if (K.look === 'light') { app.dataset.look = 'light'; var mt = document.querySelector('meta[name=theme-color]'); if (mt) mt.content = '#F3F5F8'; }
  var acct = load('fas-acct') || {}, signedIn = q.has('in') ? q.get('in') !== '0' : !!acct.in;
  function now() { var d = q.get('at') ? new Date(q.get('at') + ':00+08:00') : new Date(); return isNaN(d) ? new Date() : d; }
  function when(d) {
    var p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Singapore', weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
    return p.weekday + ' ' + p.day + ' ' + p.month + ', ' + p.hour + ':' + p.minute;
  }

  var I = {
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg>',
    go: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    tick: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5.5" y="10.5" width="13" height="9.5" rx="2.2"/><path d="M8.5 10.5V8a3.5 3.5 0 017 0v2.5"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>',
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-6.5 8 6.5v8.5h-5.5V14h-5v5.5H4z"/></svg>',
    matches: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/></svg>',
    teams: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l7.5 2.5v6c0 4.3-3 7.3-7.5 8.8C7.5 19.3 4.5 16.3 4.5 12V6z"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.5h8V10a4 4 0 01-8 0z"/><path d="M8 6.5H5v1a3 3 0 003 3M16 6.5h3v1a3 3 0 01-3 3M12 14v3.5M8.5 20h7M9.500 17.5h5"/></svg>',
    shop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 8.5h13l1 11.5h-15z"/><path d="M9 8.5V7a3 3 0 016 0v1.5"/></svg>'
  };
  // the real bar. These screens sit behind the account button, so nothing is lit.
  function bar() {
    return '<a class="nav" href="index.html' + keep() + '">' + I.home + 'Home</a>' +
      '<a class="nav" href="matches.html' + keep() + '">' + I.matches + 'Matches</a>' +
      '<a class="nav mid" href="tickets.html' + keep() + '"><span class="orb">' + I.shop + '</span>Store</a>' +
      '<a class="nav" href="leagues.html' + keep() + '">' + I.trophy + 'Leagues</a>' +
      '<a class="nav" href="teams.html' + keep() + '">' + I.teams + 'Teams</a>';
  }
  // the way back: the screen the supporter came from when it is one of these, otherwise the one given
  function from(list, href, label) {
    var m = /\/app\/([a-z]+)\.html/.exec(document.referrer || ''), N = { index: 'Home', tickets: 'the Store', me: 'your account', card: 'your card', rewards: 'Rewards' };
    return m && list.indexOf(m[1]) >= 0 ? [m[1] + '.html', N[m[1]]] : [href, label];
  }
  function head(href, label) {
    return '<header class="ltop"><a class="rb" href="' + href + keep() + '" aria-label="Back to ' + esc(label) + '">' + I.back + '</a>' +
      '<a class="crest" href="../home.html" aria-label="Football Association of Singapore"><img src="../assets/fas-crest.png" alt="" width="44" height="44"></a></header>';
  }
  function out(href, label, title, line) {
    return head(href, label) + '<section class="lout"><h1>' + esc(title) + '</h1><p>' + esc(line) + '</p><a class="btn" href="join.html' + keep() + '">Sign up</a></section>';
  }

  // ---- the example supporter ----
  var M = TOP.fanMember, W = window.FASwho || {}, CAPS = W.caps == null ? 7 : W.caps, PER = 300, TOTAL = W.pts == null ? 1470 : W.pts;   // each profile's own figures (who.js): Navin 7 caps and level 5, Hafiz 3 caps and level 2, both 270 into the level: the six things listed below add up to the 270 (Hafiz, 8 December)
  var nx = M.caps.filter(function (x) { return x[0] > CAPS; })[0];
  var match = TOP.matches.filter(function (m) { return m.date === '2026-12-05' && m.team === 'lionesses'; })[0] || { h: [0, 'Singapore'], a: [0, 'Bangladesh'], venue: 'Jalan Besar Stadium', score: [1, 1] };
  var fx = match.h[1] + ' v ' + match.a[1];
  // what earned the points lately: only things the app does today. [day, what, detail, value, a cap as well]
  var ACT = [
    ['Mon 7 Dec', 'Opened the app', '', 10],
    ['Sat 5 Dec', 'Checked in at the ground', match.venue, 100, 1],
    ['Sat 5 Dec', 'Got the score right', fx + ', ' + match.score.join('-'), 100],
    ['Sat 5 Dec', 'Locked in a score', fx, 25],
    ['Tue 1 Dec', 'Turned match alerts on', 'Lionesses', 15],
    ['Tue 1 Dec', 'Followed a team', 'Lionesses', 20]
  ];
  if (!TOTAL) ACT = [];
  // the whole history, so it adds up to the total (Hafiz, 8 December): the six above are the 270 into this level; each level
  // before it is 300 from one earlier matchday a fortnight apart. Earlier rows name no match: none is invented.
  var HIST = ACT.slice();
  (function () {
    var f = function (d) { var p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Singapore', weekday: 'short', day: 'numeric', month: 'short' }).formatToParts(d).forEach(function (x) { p[x.type] = x.value; }); return p.weekday + ' ' + p.day + ' ' + p.month; };
    for (var b = 0; b < Math.floor(TOTAL / PER) && TOTAL >= 270; b++) {
      var D = new Date(Date.UTC(2026, 10, 21, 4) - b * 14 * 864e5), at = function (n) { return f(new Date(D.getTime() - n * 864e5)); };
      HIST.push([at(0), 'Checked in at the ground', '', 100, 1], [at(0), 'Got the score right', '', 100], [at(0), 'Locked in a score', '', 25], [at(0), 'Opened the app', '', 10],
        [at(2), 'Opened the app', '', 10], [at(4), 'Opened the app', '', 10], [at(6), 'Opened the app', '', 10], [at(7), 'Locked in a score', '', 25], [at(8), 'Opened the app', '', 10]);
    }
  })();
  // The example coupons, shown after those FAS issues from the dashboard. Nothing is agreed with any partner: an offer is
  // worded only where it is evident (adidas and the jersey, FAS's own); otherwise [OFFER]. No betting name gives a coupon.
  // p: whose it is (a partner in TOP.partners by its logo file, or fas). w: where it is used (home, online, ground, any).
  // lv: the level that unlocks it. use: 'code' is a code to type in; otherwise it is shown at the ground.
  var PART = { adidas: 'adidas.png', hudl: 'hudl.png', msig: 'msig.png', playback: 'playback.png', polar: 'polar.png', sportsg: 'sport-singapore.png', westpoint: 'westpoint.jpg' };
  var HOLD = [
    { id: 'rw-msig', p: 'msig', w: 'home', lv: 2, t: '', cond: 'For Members', use: 'code', expires: '2026-12-27' },
    { id: 'rw-playback', p: 'playback', w: 'home', lv: 3, t: '', cond: 'For Members', use: 'code', expires: '2027-01-03' },
    { id: 'rw-draw', p: 'fas', w: 'any', lv: 8, t: 'Entry to the draw for a signed jersey', cond: 'One entry for each supporter', use: 'code', expires: '2027-03-31', terms: 'One entry for each supporter. The draw is made by FAS on 31 March 2027.' },
    { id: 'rw-ticket', p: 'fas', w: 'online', lv: 3, t: '10% off one ticket', cond: 'One ticket to one home match', use: 'code', expires: '2026-12-27', terms: 'One ticket to one home match.' },
    { id: 'rw-adidas', p: 'adidas', w: 'online', lv: 6, t: '15% off the 26/27 jersey', cond: 'Online or in store', use: 'code', expires: '2027-01-31', terms: 'The 26/27 jersey, online or in store.' },
    { id: 'rw-hudl', p: 'hudl', w: 'online', lv: 4, t: '', cond: 'For Members', use: 'code', expires: '2027-01-03', used: 1 },
    { id: 'rw-westpoint', p: 'westpoint', w: 'online', lv: 5, t: '', cond: 'For Members', use: 'code', expires: '2027-01-31' },
    { id: 'rw-friend', p: 'fas', w: 'ground', lv: 5, t: 'Bring a friend: two tickets for one', cond: 'One home match', expires: '2027-03-31', terms: 'One home match of the Lions or the Lionesses. Subject to tickets being available.' },
    { id: 'rw-polar', p: 'polar', w: 'ground', lv: 2, t: '', cond: 'For Members', expires: '2026-12-27' },
    { id: 'rw-sportsg', p: 'sportsg', w: 'ground', lv: 4, t: '', cond: 'Not a discount', expires: '2027-01-31', terms: 'Sport Singapore gives no discount.' },
    { id: 'rw-pitch', p: 'fas', w: 'ground', lv: 10, t: 'Pitchside for the warm-up', cond: 'One home match', expires: '2027-03-31', terms: 'One home match of the Lions or the Lionesses. Ten places a match.' }
  ];
  HOLD.forEach(function (c) {
    c.who = c.p === 'fas' ? 'FAS' : (TOP.partners.filter(function (x) { return x[1] === PART[c.p]; })[0] || ['[PARTNER]'])[0];
    if (!c.t) c.t = 'An offer from ' + c.who;   // a partner's offer is the partner's to word: none is invented here
    if (!c.terms) c.terms = 'One use for each Member.';
    c.by = 'From ' + c.who; c.src = 'Level ' + c.lv;
  });
  var LEVEL = 1 + Math.floor(TOTAL / PER), TIER = window.FASwho && !FASwho.tier ? [M.tiers[0][0], ''] : M.tiers[1];   // who.js: Hafiz holds the first tier, which carries no price
  function sgDay(d) { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Singapore' }).format(d); }
  function dmy(iso) { var d = new Date(iso + 'T12:00:00+08:00'); return isNaN(d) ? '[DATE]' : new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Singapore', day: 'numeric', month: 'short', year: 'numeric' }).format(d); }
  // an issued coupon reaches this supporter by level, by tier, or by a match the example checked in at
  function mine(c) {
    if (!c || typeof c !== 'object' || !c.id || !c.title) return false;
    return c.who === 'level' ? +c.level <= LEVEL : c.who === 'tier' ? c.tier === TIER[0] : c.who === 'match' ? !!c.matchInfo && c.matchInfo.date === match.date : false;
  }
  function issued() {
    var L = load('fas-coupons');
    return (Array.isArray(L) ? L : []).filter(mine).map(function (c) {
      var m = c.matchInfo;
      return { id: String(c.id), live: 1, p: 'fas', lv: 0, w: c.use === 'scan' ? 'ground' : 'online', who: String(c.from || 'FAS'),
        t: String(c.title), gives: String(c.gives || ''), by: 'From ' + (c.from || 'FAS'), use: c.use === 'scan' ? 'scan' : 'code', expires: /^\d{4}-\d\d-\d\d$/.test(c.expires) ? c.expires : '',
        src: c.who === 'level' ? 'Level ' + (+c.level) : c.who === 'tier' ? String(c.tier) : 'Matchday',
        why: c.who === 'level' ? 'For reaching level ' + (+c.level) : c.who === 'tier' ? 'For ' + c.tier + 's' : 'For being at ' + m.label + ' v ' + m.opp + ', ' + dmy(m.date) };
    }).map(function (c) { c.cond = c.gives || c.why; return c; });
  }
  var COUPONS = issued().concat(HOLD);
  function usedAt(c) { var u = load('fas-coupons-demo') || {}; return u[c.id] ? new Date(u[c.id]) : null; }
  // lock (its level is not reached), ready, used or expired
  // mem: the level is reached, but a level's rewards are a Member's (Hafiz, 8 December)
  function state(c) { return c.lv > LEVEL ? 'lock' : !c.live && !W.tier ? 'mem' : usedAt(c) || c.used ? 'used' : c.ended || (c.expires && c.expires < sgDay(now())) ? 'expired' : 'ready'; }
  function line(c) { var s = state(c), u = usedAt(c), d = c.expires ? dmy(c.expires) : '[DATE]'; return s === 'lock' ? 'Unlocks at level ' + c.lv : s === 'mem' ? 'For Members' : s === 'ready' ? 'Ends ' + d : s === 'expired' ? 'Ended ' + d : u ? 'Used ' + when(u) : 'Used'; }
  function byId(id) { return COUPONS.filter(function (c) { return c.id === id; })[0]; }

  // a neutral pattern in the place of a QR code: it is not a code and cannot be scanned
  function qr() { return '<div class="qr" role="img" aria-label="Where the QR code goes"><i></i><i></i><i></i></div>'; }

  // ---- the coupon sheet: the option draws the panel; opening, closing, using and the demonstration's reset are here ----
  var sheet = document.getElementById('sheet'), cur = null, opener = null, panel = null, redraw = null;
  function draw() { sheet.innerHTML = '<div class="sh-bg" data-shut></div>' + panel(byId(cur)); }
  function open(id, el) { if (!byId(id)) return; cur = id; opener = el || null; draw(); sheet.hidden = false; var b = sheet.querySelector('button[data-shut]'); if (b) b.focus(); }
  function shut() { if (sheet.hidden) return; sheet.hidden = true; sheet.innerHTML = ''; cur = null; if (opener && document.contains(opener)) opener.focus(); else { var b = opener && document.querySelector('[data-c="' + opener.dataset.c + '"]'); if (b) b.focus(); } }
  function wire(p, r) {
    panel = p; redraw = r;
    document.addEventListener('click', function (e) {
      var el = e.target.closest('[data-c],[data-use],[data-shut],[data-reset]'); if (!el) return;
      if (el.dataset.use != null) { var u = load('fas-coupons-demo') || {}; u[cur] = now().toISOString(); save('fas-coupons-demo', u); redraw(); draw(); var b = sheet.querySelector('button[data-shut]'); if (b) b.focus(); }
      else if (el.dataset.shut != null) shut();
      else if (el.dataset.reset != null) { try { localStorage.removeItem('fas-coupons-demo'); } catch (x) {} redraw(); }
      else open(el.dataset.c, el);
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });
    if (signedIn && q.get('open')) open(q.get('open'));
  }

  var lv = LEVEL, into = TOTAL % PER;
  return { esc: esc, keep: keep, I: I, bar: bar, head: head, from: from, out: out, signedIn: signedIn, initial: String(acct.initial || 'S').slice(0, 1),
    M: M, tier: TIER, caps: CAPS, capNext: nx, per: PER, level: lv, into: into, toGo: PER - into, act: ACT, hist: HIST, total: TOTAL, coupons: COUPONS,
    next: HOLD.filter(function (c) { return c.lv > lv; }).sort(function (a, b) { return a.lv - b.lv; })[0], state: state, line: line, usedAt: usedAt, when: when, qr: qr, wire: wire,
    ready: function () { return COUPONS.filter(function (c) { return state(c) === 'ready'; }).length; },
    held: function () { return COUPONS.filter(function (c) { return state(c) === 'mem'; }); },
    join: function () { var k = keep(); return 'join.html' + k + (k ? '&' : '?') + 'tier=1'; },
    lower: function (s) { return s.charAt(0).toLowerCase() + s.slice(1); } };
})();
