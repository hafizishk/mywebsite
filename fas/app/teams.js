/* FAS supporters' app: Teams (option A, picked 4 December; after the Scotland app's squad screen).
   One team at a time, chosen with the pill row. The team's photograph fills the top with its name over it;
   a sheet rises over the photograph with two tabs, Squad and Matches. A tapped player opens a bottom sheet.
   Content is home-data.js (TOP), the file the website reads; squads are the dashboard's (TOP.squadView).
   Followed teams are kept in the website's account store (fas-acct.teams), as onboard.js keeps them.
   Shape as matches.js: the state S, functions that return HTML strings, one render(), one click handler on data-*.
   ?team=lions|lionesses|u23|u17|u15 · ?tab=matches · ?player=<id> opens a player · ?teams=lions,u23 presets the teams followed
   ?at=2026-12-04T12:00 pins the clock · ?in=1 signed in · ?look=light Daylight. */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search), app = document.getElementById('app');
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var A = '../assets/';
  var KEEP = (function () { var k = new URLSearchParams(); ['look', 'in', 'at'].forEach(function (n) { if (q.has(n)) k.set(n, q.get(n)); }); return k.toString(); })();
  var keep = function (first) { return KEEP ? (first ? '?' : '&amp;') + esc(KEEP) : ''; };
  var load = function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  var out = function (h) { return /^https?:/.test(h) ? h : '../' + h; };   // the website's pages sit one folder up
  if (q.has('look') ? q.get('look') === 'light' : (function () { try { return localStorage.getItem('fas-look') === 'light'; } catch (e) { return false; } })()) app.dataset.look = 'light';   // the look chosen on the Me screen is kept on this phone (fas-look); ?look= overrides it

  // ---- the clock: Singapore time, as app.js keeps it ----
  var SGT = 'Asia/Singapore', TODAY = new Date('2026-12-04T12:00:00+08:00'), t0 = Date.now();
  var pin = q.get('at') ? new Date(q.get('at') + (q.get('at').length <= 16 ? ':00+08:00' : '')) : null;
  if (pin && isNaN(pin)) pin = null;
  var stale = !pin && (Date.now() - new Date(TOP.asOf).getTime()) > 14 * 864e5;
  function now() { return pin ? new Date(pin.getTime() + Date.now() - t0) : stale ? new Date(TODAY.getTime() + Date.now() - t0) : new Date(); }
  function at(d, t) { return new Date(d + 'T' + (t || '12:00') + ':00+08:00'); }
  function parts(d) { var p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: SGT, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: false }).formatToParts(d).forEach(function (x) { p[x.type] = x.value; }); return p; }
  function day(d) { var p = parts(d); return p.weekday + ' ' + p.day + ' ' + p.month; }
  function dmy(d) { var p = parts(d); return p.day + ' ' + p.month + ' ' + p.year; }
  function time(d) { var p = parts(d), h = +p.hour % 24, ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + (p.minute === '00' ? '' : '.' + p.minute) + ap; }
  function ymd(d) { return new Intl.DateTimeFormat('en-CA', { timeZone: SGT, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d); }
  function ko(m) { return at(m.date, m.time); }

  // ---- flags: the official files only. A country with no file shows its name alone. ----
  var FL = { 'Singapore': 'SGP', 'Bangladesh': 'BAN', 'Bhutan': 'BHU', 'Brazil': 'BRA', 'Hong Kong, China': 'HKG', 'Indonesia': 'IDN', 'India': 'IND', 'Islamic Republic of Iran': 'IRN', 'Jordan': 'JOR', 'Cambodia': 'KHM', 'Saudi Arabia': 'KSA', 'Laos': 'LAO', 'Lebanon': 'LBN', 'Malaysia': 'MAS', 'Maldives': 'MDV', 'Myanmar': 'MYA', 'Nepal': 'NEP', 'Paraguay': 'PAR', 'Seychelles': 'SEY', 'Thailand': 'THA' };
  var flag = function (n) { return FL[n] ? '<img class="fl" src="' + A + 'flags/' + FL[n] + '.png" alt="" width="160" height="107">' : ''; };

  // ---- the teams, and each one's matches as matches.js reads them ----
  var TEAMS = TOP.teams, TM = {}, IDS = TEAMS.map(function (t) { TM[t.id] = t; return t.id; });
  var NAT = { lions: 1, lionesses: 1 };   // the two teams the data holds fixtures and results for
  var MON = { Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06', Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12' };
  var comp = function (c) { return c.replace(/Asian Football Confederation \(AFC\) Asian Cup Saudi Arabia 2027™ Qualifier/, 'AFC Asian Cup 2027 qualifier').replace(/International 'A' Friendly/, 'International ‘A’ friendly').replace(/Women's 'A' International/, 'International ‘A’ friendly').replace(/'/g, '’').replace(/™/g, ''); };
  function upcoming(id) { var n = now(); return TOP.matches.filter(function (m) { return m.team === id && !m.score && ko(m).getTime() + 2 * 36e5 > n.getTime(); }).sort(function (a, b) { return ko(a) - ko(b); }); }
  function played(id) {
    var L = TOP.matches.filter(function (m) { return m.team === id && m.score; }).map(function (m) { return { d: m.date, h: m.h[1], a: m.a[1], s: m.score, comp: m.comp }; });
    (id === 'lions' ? TOP.lionsRes : id === 'lionesses' ? TOP.lionessesRes : []).forEach(function (r) {
      var x = r[0].match(/(\w+) (\d+), (\d+)/);
      L.push({ d: x[3] + '-' + MON[x[1]] + '-' + ('0' + x[2]).slice(-2), h: r[1], a: r[3], s: r[2], comp: comp(r[4]) });
    });
    return L.sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; });
  }
  // an age group's films on FAS TV: the ones whose title names the team (the women's and girls' films are other teams)
  function films(t) { return TOP.videos.filter(function (v) { return v[1].indexOf(t.t) >= 0 && !/Women|Girls/.test(v[1]); }).map(function (v) { var p = v[1].split(' | '); return { id: v[0], k: p[0], t: p[1] || '', d: v[2] }; }); }

  // ---- the state ----
  var S = { team: TM[q.get('team')] ? q.get('team') : 'lions', tab: q.get('tab') === 'matches' ? 'matches' : 'squad', in: false, initial: 'S', follows: [], open: null };
  (function () {
    var a = load('fas-acct');
    if (a && typeof a === 'object') { S.in = !!a.in; S.initial = String(a.initial || 'S').slice(0, 1); S.follows = Array.isArray(a.teams) ? a.teams.map(String) : []; }
    if (q.has('in')) S.in = q.get('in') !== '0';
    if (q.has('teams')) S.follows = q.get('teams').split(',').filter(function (id) { return TM[id]; });   // for captures, as onboard.js
  })();
  // follow or unfollow: the same store the website and the welcome screens keep; everything else in it is left as it is
  function follow(id, on) {
    var a = load('fas-acct'); if (!a || typeof a !== 'object') a = { in: false, initial: 'S', teams: [], alerts: {} };
    var T = Array.isArray(a.teams) ? a.teams.map(String) : [], i = T.indexOf(id);
    if (on && i < 0) T.push(id); else if (!on && i >= 0) T.splice(i, 1);
    a.teams = T; S.follows = T;
    try { localStorage.setItem('fas-acct', JSON.stringify(a)); } catch (e) {}
  }
  var followed = function (id) { return S.follows.indexOf(id) >= 0; };

  var I = {
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16.5V11a6 6 0 0112 0v5.5l1.5 2h-15z"/><path d="M10 21h4"/></svg>',
    me: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20.5c1-4 4-5.5 7.5-5.5s6.500 1.500 7.500 5.500"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    go: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5.5v13M5.500 12h13"/></svg>',
    tick: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="f" d="M9 6.5v11l9-5.5z"/></svg>',
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-6.5 8 6.5v8.5h-5.5V14h-5v5.5H4z"/></svg>',
    matches: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4"/></svg>',
    ticket: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8.500a2 2 0 012-2h14a2 2 0 012 2v1.400a2.100 2.100 0 000 4.200v1.400a2 2 0 01-2 2H5a2 2 0 01-2-2v-1.400a2.100 2.100 0 000-4.200z"/><path d="M14.500 9.200v1.300M14.500 13.500v1.300"/></svg>',
    teams: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.500l7.500 2.500v6c0 4.300-3 7.300-7.500 8.800C7.500 19.300 4.500 16.300 4.500 12V6z"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.500h8v5.500a4 4 0 01-8 0z"/><path d="M8 6.500H5v1a3 3 0 003 3M16 6.500h3v1a3 3 0 01-3 3M12 14v3.500M8.500 20h7M9.500 17.500h5"/></svg>',
    shop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.500 8.500h13l1 11.500h-15z"/><path d="M9 8.500V7a3 3 0 016 0v1.500"/></svg>'
  };

  // ================= the photograph, with the header, the team switch and the name over it =================
  // what each team's own photograph (TOP.teams) shows
  var ALT = { lions: 'The Lions line up for the national anthem', lionesses: 'The Lionesses line up before a match', u23: 'The Under-23s', u17: 'The Under-17s', u15: 'The Under-15s' };
  function header() {
    return '<header class="top"><a class="crest" href="../home.html" aria-label="Football Association of Singapore"><img src="' + A + 'fas-crest.png" alt="" width="48" height="48"></a>' +
      '<span class="top-b"><a class="rb" href="alerts.html' + keep(1) + '" aria-label="Alerts">' + I.bell + '</a>' +
      '<a class="rb' + (S.in ? ' me' : '') + '" href="me.html' + keep(1) + '" aria-label="' + (S.in ? 'Your account' : 'Sign in') + '">' + (S.in ? esc(S.initial) : I.me) + '</a></span></header>';
  }
  function pills() {
    return TEAMS.map(function (t) {
      var on = t.id === S.team, f = followed(t.id);
      return '<button role="tab" data-team="' + t.id + '" aria-selected="' + on + '" class="' + (on ? 'on' : '') + (f ? ' fw' : '') + '">' + esc(t.t) + (f ? '<i>' + I.tick + '</i><span class="vh">, following</span>' : '') + '</button>';
    }).join('');
  }
  function pics() { return TEAMS.map(function (t) { var on = t.id === S.team; return '<img class="th-ph' + (on ? ' on' : '') + '" data-ph="' + t.id + '" src="' + A + esc(t.img) + '" style="object-position:' + esc(t.pos) + '" alt="' + (on ? esc(ALT[t.id] || t.t) : '') + '"' + (on ? '' : ' loading="lazy"') + '>'; }).join(''); }
  function title() {
    var t = TM[S.team], f = followed(t.id);
    return '<p class="th-k">' + esc(t.s) + '</p><h1>' + esc(t.t) + '</h1>' +
      '<div class="th-r"><p class="th-c">' + (t.coach ? 'Coach <b>' + esc(t.coach) + '</b>' : '') + '</p>' +
      '<button class="fo' + (f ? ' on' : '') + '" data-follow="' + t.id + '" aria-pressed="' + f + '">' + (f ? I.tick + 'Following' : I.plus + 'Follow') + '</button></div>';
  }
  function hero() {
    return '<section class="th"><div class="th-pics">' + pics() + '</div>' + header() +
      '<div class="pills" role="tablist" aria-label="Team">' + pills() + '</div><div class="th-t" id="th-t">' + title() + '</div></section>';
  }

  // ================= the sheet =================
  function tabs() {
    return [['squad', 'Squad'], ['matches', 'Matches']].map(function (t) {
      var on = t[0] === S.tab;
      return '<button role="tab" data-tab="' + t[0] + '" aria-selected="' + on + '"' + (on ? ' class="on"' : '') + '>' + t[1] + '</button>';
    }).join('');
  }

  // ---- squad: portrait tiles by position; a player with no portrait is a line in the list under the group ----
  var pic = function (p) { return p ? out(p) : ''; };
  function tile(p, kind) {
    return '<li class="' + kind + '"><button class="pt" data-player="' + esc(p.id) + '"><span class="pt-i"><img src="' + esc(pic(p.photo)) + '" alt="" loading="lazy" width="600" height="750">' +
      (p.num && kind !== 'wide' ? '<i>' + esc(p.num) + '</i>' : '') + '</span>' +
      '<span class="pt-t">' + (p.num && kind === 'wide' ? '<i>' + esc(p.num) + '</i>' : '') + '<b>' + esc(p.name) + '</b>' + esc(p.club) + '</span></button></li>';
  }
  function group(g, first) {
    var withPic = g[1].filter(function (p) { return p.photo; }), plain = g[1].filter(function (p) { return !p.photo; });
    var h = '<h2 class="gh">' + esc(g[0]) + '<span>' + g[1].length + '</span></h2>';
    if (withPic.length) {
      // the goalkeepers: a row of larger tiles that slides. The rest: two columns, an odd one out lying across both.
      if (first && withPic.length > 1) h += '<ul class="gk hs">' + withPic.map(function (p) { return tile(p, 'big'); }).join('') + '</ul>';
      else h += '<ul class="gr">' + withPic.map(function (p, i) { return tile(p, withPic.length % 2 && i === withPic.length - 1 ? 'wide' : ''); }).join('') + '</ul>';
    }
    if (plain.length) h += '<ul class="ls' + (withPic.length ? ' after' : '') + '">' + plain.map(function (p) {
      return '<li><button data-player="' + esc(p.id) + '">' + (p.num ? '<i>' + esc(p.num) + '</i>' : '') + '<b>' + esc(p.name) + '</b><span>' + esc(p.club) + '</span></button></li>'; }).join('') + '</ul>';
    return '<section class="g">' + h + '</section>';
  }
  function squad() {
    var t = TM[S.team], G = TOP.squadView(t.id), asof = TOP.squadAsof(t.id), n = 0;
    if (!G.length) return '<p class="none">No ' + esc(t.t) + ' squad is published here yet.</p>' +
      '<p class="more"><a href="' + esc(out(t.h)) + '">More on the ' + esc(t.t) + 's' + I.go + '</a></p>';
    G.forEach(function (g) { n += g[1].length; });
    return '<p class="sq-k">' + n + ' players' + (asof ? ' · as of ' + esc(asof) : '') + '</p>' +
      G.map(function (g, i) { return group(g, i === 0 && g[0] === 'Goalkeepers'); }).join('');
  }

  // ---- matches: the next one, or what is to come; the latest results; the way to the Matches screen ----
  function nextRow(m) {
    var k = ko(m), gap = Math.round((at(m.date) - at(ymd(now()))) / 864e5), when = gap === 0 ? 'Today' : gap === 1 ? 'Tomorrow' : '';
    return '<article class="nx"><p class="nx-k">Next match' + (when ? ' · ' + when : '') + '</p>' +
      '<div class="nx-m"><h2>' + [m.h, m.a].map(function (t) { return '<span>' + flag(t[1]) + esc(t[1]) + '</span>'; }).join('') + '</h2>' +
      '<p class="nx-w"><b>' + time(k) + '</b>' + day(k) + '</p></div>' +
      '<p class="nx-c">' + esc(m.comp) + (m.venue ? ' · ' + esc(m.venue) : '') + '</p>' +
      '<p class="nx-a"><a class="btn red" href="tickets.html' + keep(1) + '">Tickets' + I.arrow + '</a>' + (m.price ? '<span>' + esc(m.price) + '</span>' : '') + '</p></article>';
  }
  function resRow(r) {
    var side = function (n, c) { return '<span class="' + c + (n === 'Singapore' ? ' sg' : '') + '">' + (c === 'h' ? flag(n) : '') + '<em>' + esc(n) + '</em>' + (c === 'a' ? flag(n) : '') + '</span>'; };
    return '<li><span class="rs-l">' + side(r.h, 'h') + '<b>' + esc(r.s[0]) + '–' + esc(r.s[1]) + '</b>' + side(r.a, 'a') + '</span><small>' + dmy(at(r.d)) + ' · ' + esc(r.comp) + '</small></li>';
  }
  function matches() {
    var t = TM[S.team], all = function (label, team) { return '<p class="all"><a class="btn" href="matches.html?team=' + team + keep(0) + '">' + label + I.arrow + '</a></p>'; };
    if (!NAT[t.id]) {
      var F = films(t);
      return '<p class="none">No ' + esc(t.t) + ' fixtures or results are published here yet.</p>' +
        '<h2 class="sub">Latest</h2><ul class="tl"><li><a href="' + esc(out(t.h)) + '"><b>' + esc(t.line) + '</b><span>fas.org.sg</span>' + I.go + '</a></li></ul>' +
        (F.length ? '<h2 class="sub">On FAS TV</h2><ul class="fm">' + F.map(function (f) {
          return '<li><a href="https://www.youtube.com/watch?v=' + esc(f.id) + '"><span class="fm-i"><img src="' + A + 'yt/' + esc(f.id) + '.jpg" alt="" loading="lazy"><i>' + I.play + '</i></span>' +
            '<span class="fm-t"><b>' + esc(f.t) + '</b>' + esc(f.k) + '</span></a></li>'; }).join('') + '</ul>' : '') +
        all('Age-group matches', 'age');
    }
    var up = upcoming(t.id), R = played(t.id).slice(0, 3), ahead = TOP.ahead.filter(function (a) { return a[2].toLowerCase() === t.id; });
    return (up[0] ? nextRow(up[0]) : '<p class="none">No ' + esc(t.t) + ' match is published yet.</p>') +
      (!up[0] && ahead.length ? '<ul class="ah2">' + ahead.map(function (a) { var x = a[0].split(' ');
        return '<li><b>' + esc(x[0]) + '<i>' + esc(x[1] || '') + '</i></b><span><strong>' + esc(a[1]) + '</strong>Fixtures to follow</span></li>'; }).join('') + '</ul>' : '') +
      (R.length ? '<h2 class="sub">Latest results</h2><ul class="rs">' + R.map(resRow).join('') + '</ul>' : '') +
      all('All ' + esc(t.t) + ' matches', t.id);
  }
  function panel() { return S.tab === 'matches' ? matches() : squad(); }

  // ================= a player: what the squad list holds for them, and the larger portrait where there is one =================
  var ONE = { Goalkeepers: 'Goalkeeper', Defenders: 'Defender', Midfielders: 'Midfielder', Forwards: 'Forward' };
  function find(id) { var hit = null; TOP.squadView(S.team).forEach(function (g) { g[1].forEach(function (p) { if (p.id === id) hit = p; }); }); return hit; }
  // caps, goals and age across the foot of the portrait (option B, picked 4 December). The dashboard's squad list holds
  // caps, goals and the date of birth the age is worked out from; until FAS fills them they show as placeholders.
  function age(p) { if (!p.dob) return ''; var d = new Date(p.dob), n = now(); if (isNaN(d)) return ''; var y = n.getFullYear() - d.getFullYear(); if (n.getMonth() < d.getMonth() || (n.getMonth() === d.getMonth() && n.getDate() < d.getDate())) y--; return y >= 0 && y < 100 ? String(y) : ''; }
  function figs(p) { return [['Caps', p.caps, '[CAPS]'], ['Goals', p.goals, '[GOALS]'], ['Age', age(p), '[AGE]']].map(function (f) { var has = f[1] !== '' && f[1] != null; return [f[0], has ? String(f[1]) : f[2], !has]; }); }
  function player(p) {
    var t = TM[S.team], img = p.pose || p.photo;
    var trio = '<ul class="pl-f">' + figs(p).map(function (f) { return '<li><b' + (f[2] ? ' class="ph"' : '') + '>' + esc(f[1]) + '</b><span>' + f[0] + '</span></li>'; }).join('') + '</ul>';
    var rows = [['Club', p.club], ['Number', p.num], ['Debut', p.debut]].filter(function (r) { return r[1] !== '' && r[1] != null; });
    return '<div class="pl-bg" data-close></div><section class="pl-s' + (img ? '' : ' bare') + '" role="dialog" aria-modal="true" aria-labelledby="pl-n">' +
      '<button class="rb pl-x" data-close aria-label="Close">' + I.x + '</button>' +
      (img ? '<div class="pl-i"><img src="' + esc(pic(img)) + '" alt="' + esc(p.name) + '" width="600" height="750">' + (p.num ? '<i>' + esc(p.num) + '</i>' : '') + trio + '</div>' : '') +
      '<div class="pl-b"><p class="pl-k">' + esc(ONE[p.pos] || p.pos) + ' · ' + esc(t.t) + '</p><h2 id="pl-n">' + esc(p.name) + '</h2>' + (img ? '' : trio) +
      '<dl>' + rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl></div></section>';
  }
  var last = null;
  function openPlayer(id, from) {
    var p = find(id), el = $('#pl'); if (!p) return;
    last = from || null; S.open = id;
    el.innerHTML = player(p); el.hidden = false;
    $('#tx').inert = true; $('#bar').inert = true; document.documentElement.classList.add('lock');
    requestAnimationFrame(function () { el.classList.add('in'); });
    $('.pl-x').focus();
  }
  function closePlayer() {
    var el = $('#pl'); if (el.hidden) return;
    el.classList.remove('in'); el.hidden = true; el.innerHTML = ''; S.open = null;
    $('#tx').inert = false; $('#bar').inert = false; document.documentElement.classList.remove('lock');
    if (last && document.contains(last)) last.focus();
  }

  // the bar: Home · Matches · Tickets (raised) · Teams · Shop. Shop has no screen yet.
  function bar() {
    return '<a class="nav" href="index.html' + keep(1) + '">' + I.home + 'Home</a>' +
      '<a class="nav" href="matches.html' + keep(1) + '">' + I.matches + 'Matches</a>' +
      '<a class="nav mid" href="tickets.html' + keep(1) + '"><span class="orb">' + I.shop + '</span>Store</a>' +
      '<a class="nav" href="leagues.html' + keep(1) + '" data-nav="leagues">' + I.trophy + 'Leagues</a>' +
      '<a class="nav on" href="' + esc(location.pathname.split('/').pop() || 'teams.html') + keep(1) + '" data-nav="teams" aria-current="page">' + I.teams + 'Teams</a>';
  }

  // ================= draw =================
  function put(sel, html) { var el = $(sel); if (el && el.innerHTML !== html) el.innerHTML = html; }
  function render() {
    put('#tx', hero() + '<section class="sheet"><i id="pin"></i><div class="tabs" id="tabs" role="tablist" aria-label="Squad or matches">' + tabs() + '</div>' +
      '<div class="pn" id="pn" data-tab="' + S.tab + '">' + panel() + '</div></section>');
    put('#bar', bar());
  }
  function redraw() {
    put('#tabs', tabs());
    $('#pn').dataset.tab = S.tab;
    put('#pn', panel());
    var sh = $('.sheet'), top = sh.getBoundingClientRect().top;
    if (top < 0) window.scrollTo(0, window.scrollY + top);
  }
  function showPill() { var b = $('.pills .on'), r = b && b.parentNode; if (r) r.scrollLeft = Math.max(0, b.offsetLeft - (r.clientWidth - b.offsetWidth) / 2); }
  function address() { try { var u = new URLSearchParams(location.search); u.set('team', S.team); if (S.tab === 'matches') u.set('tab', 'matches'); else u.delete('tab'); u.delete('player'); history.replaceState(null, '', '?' + u.toString()); } catch (e) {} }

  var ACT = {
    close: function () { closePlayer(); },
    player: function (el) { openPlayer(el.dataset.player, el); },
    follow: function (el) {
      follow(el.dataset.follow, !followed(el.dataset.follow));
      var x = $('.pills').scrollLeft; put('.pills', pills()); $('.pills').scrollLeft = x;
      put('#th-t', title());
      var b = $('[data-follow]'); if (b) b.focus();
    },
    team: function (el) {
      S.team = el.dataset.team;
      var x = $('.pills').scrollLeft; put('.pills', pills()); $('.pills').scrollLeft = x; showPill();
      document.querySelectorAll('.th-ph').forEach(function (i) { var on = i.dataset.ph === S.team; i.classList.toggle('on', on); i.alt = on ? (ALT[S.team] || '') : ''; });
      put('#th-t', title());
      redraw(); address();
      var b = $('[data-team="' + S.team + '"]'); if (b) b.focus({ preventScroll: true });
    },
    tab: function (el) {
      S.tab = el.dataset.tab;
      redraw(); address();
      var b = $('[data-tab="' + S.tab + '"]'); if (b) b.focus();
    },
    nav: function (el, e) {
      if (el.dataset.nav !== 'teams') return;   // already here: back to the top
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  };
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-close],[data-player],[data-follow],[data-team],[data-tab],[data-nav]');
    if (!el) return;
    for (var k in ACT) if (el.dataset[k] != null) { ACT[k](el, e); return; }
  });
  document.addEventListener('keydown', function (e) {
    if (!S.open) return;
    if (e.key === 'Escape') closePlayer();
    if (e.key === 'Tab') { e.preventDefault(); $('.pl-x').focus(); }   // the sheet has one control
  });

  render(); showPill();
  if (q.get('player')) openPlayer(q.get('player'));
  // the tabs stay at the top of the screen while the squad scrolls; square their corners once they are there
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { $('#tabs').classList.toggle('stuck', !en[0].isIntersecting && en[0].boundingClientRect.top < 0); }).observe($('#pin'));
})();
