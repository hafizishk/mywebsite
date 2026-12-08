/* FAS supporters' app: Leagues. A switch between the competitions; a league as Table, Results, Fixtures (option A);
   the FA Cup as the champions and a tree from the last eight to the final (option B). Picked by Hafiz, 7 December.
   Data is comps-data.js (TOP.leagues), read from FAS's own pages. Round names are worked out from dates, not FAS's.
   ?lg=facup opens the cup · ?tab=results|fixtures · ?at= ?in=1 ?look=light as the other screens. */

(function () {
  'use strict';
  var q = new URLSearchParams(location.search), app = document.getElementById('app');
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var A = '../assets/', PAGE = location.pathname.split('/').pop();
  // the look, the sign-in state and the pinned clock travel between screens
  var KEEP = (function () { var k = new URLSearchParams(); ['look', 'in', 'at'].forEach(function (n) { if (q.has(n)) k.set(n, q.get(n)); }); var s = k.toString(); return s ? '?' + esc(s) : ''; })();
  var AND = KEEP ? '&amp;' + KEEP.slice(1) : '';
  var load = function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  if (q.has('look') ? q.get('look') === 'light' : (function () { try { return localStorage.getItem('fas-look') === 'light'; } catch (e) { return false; } })()) app.dataset.look = 'light';

  // ---- dates: Singapore time, written as the other screens write them ----
  var SGT = 'Asia/Singapore';
  function at(d, t) { return new Date(d + 'T' + (t || '12:00') + ':00+08:00'); }
  function parts(d) { var p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: SGT, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: false }).formatToParts(d).forEach(function (x) { p[x.type] = x.value; }); return p; }
  function day(d) { var p = parts(at(d)); return p.weekday + ' ' + p.day + ' ' + p.month; }
  function dm(d) { var p = parts(at(d)); return p.day + ' ' + p.month; }
  function time(t) { var x = t.split(':'), h = +x[0], ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + (x[1] === '00' ? '' : '.' + x[1]) + ap; }
  var NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  var word = function (n) { return NUM[n] || String(n); };
  var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  var ord = function (n) { var s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };

  // ---- the supporter ----
  var ME = { in: false, initial: 'S' };
  (function () {
    var a = load('fas-acct');
    if (a && typeof a === 'object') { ME.in = !!a.in; ME.initial = String(a.initial || 'S').slice(0, 1); }
    if (q.has('in')) ME.in = q.get('in') !== '0';
  })();

  var I = {
    bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16.5V11a6 6 0 0112 0v5.5l1.5 2h-15z"/><path d="M10 21h4"/></svg>',
    me: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20.5c1-4 4-5.500 7.500-5.500s6.500 1.500 7.500 5.500"/></svg>',
    go: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-6.500 8 6.500v8.500h-5.500V14h-5v5.500H4z"/></svg>',
    matches: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.500" width="16" height="14.500" rx="2.500"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4"/></svg>',
    ticket: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8.500a2 2 0 012-2h14a2 2 0 012 2v1.400a2.100 2.100 0 000 4.200v1.400a2 2 0 01-2 2H5a2 2 0 01-2-2v-1.400a2.100 2.100 0 000-4.200z"/><path d="M14.500 9.200v1.300M14.500 13.500v1.300"/></svg>',
    teams: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.500l7.500 2.500v6c0 4.300-3 7.300-7.500 8.800C7.500 19.300 4.500 16.300 4.500 12V6z"/></svg>',
    shop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.500 8.500h13l1 11.500h-15z"/><path d="M9 8.500V7a3 3 0 016 0v1.500"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8v5.500a4 4 0 01-8 0z"/><path d="M8 5.500H4.800v1.300A3.200 3.200 0 008 10M16 5.500h3.200v1.300A3.200 3.200 0 0116 10M12 13.500V17M8.500 20h7M9.500 17h5v3h-5z"/></svg>'
  };

  // ---- the competitions: comps-data.js (TOP.leagues), read from FAS's own pages ----
  var LG = {};
  TOP.leagues.forEach(function (l) { if ({ sfl1: 1, sfl2: 1, iwl: 1, facup: 1 }[l.id]) { LG[l.id] = l; l.T = {}; l.teams.forEach(function (t) { l.T[t.id] = t; }); } });
  var SFL = LG.sfl1, CUP = LG.facup;
  var READ = 'Read from fas.org.sg on 7 December 2026';
  // a crest is FAS's official file, shown whole on a white chip; a club with no file shows its name alone
  function crest(l, id, cls) { var t = l.T[id]; return t && t.crest ? '<span class="cr' + (cls ? ' ' + cls : '') + '"><img src="' + A + esc(t.crest) + '" alt="" width="75" height="75" loading="lazy"></span>' : ''; }
  var name = function (l, id) { return l.T[id] ? l.T[id].name : id; };
  var played = function (l) { return l.matches.filter(function (m) { return m.score; }); };
  // today, in Singapore: ?at= pins it, as on the other screens. A match dated before today with no score is not a fixture:
  // FAS's page still lists it without a result, and it is shown as that.
  var TODAY = (function () { var p = q.get('at') ? new Date(q.get('at') + (q.get('at').length <= 16 ? ':00+08:00' : '')) : null; if (!p || isNaN(p)) p = new Date();
    return new Intl.DateTimeFormat('en-CA', { timeZone: SGT, year: 'numeric', month: '2-digit', day: '2-digit' }).format(p); })();
  var coming = function (l) { return l.matches.filter(function (m) { return !m.score && m.date >= TODAY; }); };
  var owed = function (l) { return l.matches.filter(function (m) { return !m.score && m.date < TODAY; }); };
  function byDate(list) { var out = [], cur; list.forEach(function (m) { if (!cur || cur[0] !== m.date) { cur = [m.date, []]; out.push(cur); } cur[1].push(m); }); return out; }
  function place(id) { var r = SFL.tables[0].rows, i; for (i = 0; i < r.length; i++) if (r[i][0] === id) return { n: i + 1, r: r[i] }; return null; }

  // ---- the FA Cup: the page gives one list and no round names, so the rounds are the dates the matches were played on ----
  // FAS's two stories on the final give the names used here and nothing else is named:
  //   "entering the competition in the First Round" (Gymkhana Gaulois, first match 23 Aug) · "entered the competition in the
  //   Third Round" (Police SA, first match 6 Sep) · the final and the third-place play-off, both on 6 Dec at Punggol Stadium.
  //   The round between the first and the third is called the second; the two after are named by the clubs left in.
  var STORY = 'https://fas.org.sg/gymkhana-gaulois-fc-crowned-2026-fa-cup-champions/';
  var RNAME = { '2026-08-22': 'First round', '2026-08-30': 'Second round', '2026-09-05': 'Third round' };
  function winner(m) {
    if (m.score[0] !== m.score[1]) return m.score[0] > m.score[1] ? m.home : m.away;
    var later = CUP.matches.filter(function (x) { return x.date > m.date; }), on = function (id) { return later.some(function (x) { return x.home === id || x.away === id; }); };
    return on(m.home) ? m.home : on(m.away) ? m.away : null;   // a draw: the club that played in the next round went through
  }
  var ROUNDS = (function () {
    var R = [], cur = null;
    CUP.matches.forEach(function (m) {
      if (!cur || (at(m.date) - at(cur.to)) / 864e5 > 1.5) { cur = { from: m.date, to: m.date, ms: [] }; R.push(cur); }
      cur.to = m.date; cur.ms.push(m);
    });
    var last = R[R.length - 1], won = R[R.length - 2].ms.map(winner);
    var fin = last.ms.filter(function (m) { return won.indexOf(m.home) >= 0 && won.indexOf(m.away) >= 0; })[0];
    if (fin && last.ms.length > 1) {
      R.pop();
      R.push({ from: last.from, to: last.to, ms: last.ms.filter(function (m) { return m !== fin; }), name: 'Third-place play-off', k: 'third' });
      R.push({ from: last.from, to: last.to, ms: [fin], name: 'Final', k: 'final' });
    }
    R.forEach(function (r, i) {
      r.i = i;
      if (!r.name) r.name = RNAME[r.from] || (r.ms.length === 4 ? 'Last eight' : r.ms.length === 2 ? 'Last four' : dm(r.from));
      r.when = r.from === r.to ? day(r.from) : dm(r.from).split(' ')[0] + ' and ' + dm(r.to);
    });
    return R;
  })();
  var FINAL = ROUNDS[ROUNDS.length - 1].ms[0], CHAMP = winner(FINAL);
  var RUN = (function () { var ms = CUP.matches.filter(function (m) { return m.home === CHAMP || m.away === CHAMP; }), f = 0, a = 0, w = 0;
    ms.forEach(function (m) { var h = m.home === CHAMP; f += m.score[h ? 0 : 1]; a += m.score[h ? 1 : 0]; if (winner(m) === CHAMP) w++; }); return { ms: ms, f: f, a: a, w: w }; })();
  // one line on the champions' run, counted from the results
  var runLine = cap(word(RUN.ms.length)) + ' matches, ' + word(RUN.w) + ' wins, ' + RUN.f + ' goals scored, ' + (RUN.a ? RUN.a : 'none') + ' conceded';
  function champ(cls) {
    var lost = FINAL.home === CHAMP ? FINAL.away : FINAL.home, s = FINAL.score.slice().sort(function (x, y) { return y - x; });
    return '<article class="ch' + (cls ? ' ' + cls : '') + '"><button class="ch-c" data-club="' + CHAMP + '" data-lg="facup" aria-label="' + esc(name(CUP, CHAMP)) + '">' + crest(CUP, CHAMP, 'xl') + '</button>' +
      '<div><p class="ch-k">' + I.trophy + 'FA Cup ' + esc(CUP.season) + ' champions</p><h2>' + esc(name(CUP, CHAMP)) + '</h2>' +
      '<p class="ch-l">Beat ' + esc(name(CUP, lost)) + ' ' + s[0] + '–' + s[1] + ' in the final at ' + esc(FINAL.venue) + ' on ' + day(FINAL.date) + '.</p>' +
      '<p class="ch-l">' + runLine + '.</p><a class="ch-a" href="' + STORY + '">FAS’s report' + I.go + '</a></div></article>';
  }

  // ---- one match: home on the left, the score or the kick-off in the middle, away on the right ----
  function match(l, m, o) {
    o = o || {};
    var cupTie = l === CUP, w = m.score && cupTie ? winner(m) : null, draw = m.score && m.score[0] === m.score[1];
    var side = function (id, c) { return '<button class="cm-t ' + c + (w && w !== id ? ' lo' : '') + '" data-club="' + id + '" data-lg="' + l.id + '">' + (c === 'h' ? '<em>' + esc(name(l, id)) + '</em>' + crest(l, id) : crest(l, id) + '<em>' + esc(name(l, id)) + '</em>') + '</button>'; };
    var mid = m.score ? '<b class="cm-s">' + m.score[0] + '–' + m.score[1] + '</b>' : '<b class="cm-s ko">' + (m.date < TODAY ? 'No score' : m.time ? time(m.time) : 'To come') + '</b>';
    var note = [o.date ? day(m.date) : '', m.venue || ''].filter(Boolean).join(' · ');
    if (cupTie && draw && w) note = esc(name(l, w)) + ' went through; the page gives no shoot-out score' + (note ? '<br>' + esc(note) : ''); else note = esc(note);
    return '<li class="cm' + (o.mark && (m.home === o.mark || m.away === o.mark) ? ' mk' : '') + '"><div class="cm-l">' + side(m.home, 'h') + mid + side(m.away, 'a') + '</div>' + (note ? '<small>' + note + '</small>' : '') + '</li>';
  }
  function list(l, ms, o) { return '<ul class="cms">' + ms.map(function (m) { return match(l, m, o); }).join('') + '</ul>'; }
  function fixtures(l, ms) { var c = ms || coming(l), w = owed(l);
    return (c.length ? days(l, c) : '<p class="quiet none">No fixtures to come.</p>') + (w.length ? '<h3 class="dh">No result given<span>listed on FAS’s page without a score</span></h3>' + list(l, w, { date: true }) : ''); }
  function days(l, ms, o) { return byDate(ms).map(function (g) { return '<h3 class="dh">' + day(g[0]) + '</h3>' + list(l, g[1], o); }).join(''); }

  // ---- the table: P W D L GD Pts fit a 360 phone without sideways scrolling ----
  function table(top) {
    var rows = SFL.tables[0].rows;
    return '<div class="tb" role="table" aria-label="' + esc(SFL.name) + ' table"><div class="tb-h" role="row"><span></span><span></span><span role="columnheader">Club</span>' +
      ['P', 'W', 'D', 'L', 'GD', 'Pts'].map(function (c) { return '<span role="columnheader">' + c + '</span>'; }).join('') + '</div>' +
      rows.slice(0, top || rows.length).map(function (r, i) {
        return '<button class="tb-r" role="row" data-club="' + r[0] + '" data-lg="sfl1"><i>' + (i + 1) + '</i>' + crest(SFL, r[0]) + '<em>' + esc(name(SFL, r[0])) + '</em>' +
          [r[1], r[2], r[3], r[4], (r[7] > 0 ? '+' : r[7] < 0 ? '−' : '') + Math.abs(r[7])].map(function (v) { return '<span>' + v + '</span>'; }).join('') + '<b>' + r[8] + '</b></button>';
      }).join('') + '</div>';
  }
  var tableKey = '<p class="key">P played · W won · D drawn · L lost · GD goal difference · Pts points.<br>' + READ + '. <a href="' + esc(SFL.page) + '">The league on fas.org.sg</a></p>';

  // ---- a club: its crest, its place in the table, its results and what it has to come ----
  function club(lid, id) {
    var l = LG[lid], p = place(id), inS = !!SFL.T[id], inC = !!CUP.T[id], h = '';
    var rows = function (L, ms) {
      return '<ul class="cl-r">' + ms.map(function (m) {
        var home = m.home === id, opp = home ? m.away : m.home, s = m.score, mine = s ? s[home ? 0 : 1] : 0, theirs = s ? s[home ? 1 : 0] : 0;
        var res = !s ? '' : mine > theirs ? 'Won' : mine < theirs ? 'Lost' : 'Drew';
        return '<li><span>' + day(m.date) + '</span><em>' + crest(L, opp) + esc(name(L, opp)) + ' <i>' + (home ? 'home' : 'away') + '</i></em>' +
          (s ? '<b>' + res + ' ' + mine + '–' + theirs + '</b>' : '<b class="ko">' + (m.date < TODAY ? 'No score' : m.time ? time(m.time) : '') + '</b>') + '</li>';
      }).join('') + '</ul>';
    };
    var of = function (L, ms) { return ms.filter(function (m) { return m.home === id || m.away === id; }); };
    if (inS) {
      var res = of(SFL, played(SFL)).reverse(), fx = of(SFL, owed(SFL).concat(coming(SFL)));
      h += '<h3>' + esc(SFL.short) + ' results</h3>' + (res.length ? rows(SFL, res) : '<p class="quiet">None yet.</p>');
      if (fx.length) h += '<h3>' + esc(SFL.short) + ' fixtures</h3>' + rows(SFL, fx);
    }
    if (inC) h = (lid === 'facup' ? '' : h) + '<h3>FA Cup ' + esc(CUP.season) + '</h3>' + rows(CUP, of(CUP, CUP.matches).reverse()) + (lid === 'facup' ? h : '');
    var line = [];
    if (p) line.push(ord(p.n) + ' in ' + SFL.short + ' · ' + p.r[8] + ' points from ' + p.r[1] + ' matches');
    if (id === CHAMP) line.push('FA Cup ' + CUP.season + ' champions');
    return '<div class="cl-s" role="dialog" aria-modal="true" aria-label="' + esc(name(l, id)) + '"><button class="cl-x" data-shut aria-label="Close">' + I.x + '</button>' +
      '<div class="cl-h">' + crest(l, id, 'xl') + '<div><h2>' + esc(name(l, id)) + '</h2>' + line.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + '</div></div>' + h + '</div>';
  }
  var over = document.createElement('div'); over.id = 'pl'; over.hidden = true; app.appendChild(over);
  function openClub(lid, id) { over.innerHTML = club(lid, id); over.hidden = false; document.documentElement.style.overflow = 'hidden'; over.querySelector('.cl-x').focus(); }
  function shut() { if (over.hidden) return false; over.hidden = true; over.innerHTML = ''; document.documentElement.style.overflow = ''; return true; }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });
  over.addEventListener('click', function (e) { if (e.target === over || e.target.closest('[data-shut]')) shut(); });

  // ---- the header and the bar: Home · Matches · Tickets · Leagues · Teams ----
  function header() {
    return '<header class="top"><a class="crest" href="index.html' + KEEP + '" aria-label="Football Association of Singapore"><img src="' + A + 'fas-crest.png" alt="" width="48" height="48"></a>' +
      '<span class="top-b"><a class="rb" href="alerts.html' + KEEP + '" aria-label="Alerts">' + I.bell + '</a>' +
      '<a class="rb' + (ME.in ? ' me' : '') + '" href="me.html' + KEEP + '" aria-label="' + (ME.in ? 'Your account' : 'Sign in') + '">' + (ME.in ? esc(ME.initial) : I.me) + '</a></span></header>';
  }
  function bar(on, links) {
    links = links || {};
    var it = function (k, label, icon, href) { return '<a class="nav' + (on === k ? ' on' : '') + '" href="' + (links[k] || href) + '"' + (on === k ? ' aria-current="page"' : '') + '>' + icon + label + '</a>'; };
    return it('home', 'Home', I.home, 'index.html' + KEEP) + it('matches', 'Matches', I.matches, 'matches.html' + KEEP) +
      '<a class="nav mid" href="tickets.html' + KEEP + '"><span class="orb">' + I.shop + '</span>Store</a>' +
      it('leagues', 'Leagues', I.trophy, PAGE + KEEP) + it('teams', 'Teams', I.teams, 'teams.html' + KEEP);
  }
  function put(sel, html) { var el = $(sel); if (el && el.innerHTML !== html) el.innerHTML = html; }
  // every screen: a tap on a club opens its sheet; the rest is the screen's own
  function taps(ACT) {
    document.addEventListener('click', function (e) {
      var c = e.target.closest('[data-club]');
      if (c) { e.preventDefault(); if (!over.hidden) shut(); openClub(c.dataset.lg, c.dataset.club); return; }
      var el = e.target.closest('[data-act]'); if (el && ACT[el.dataset.act]) { e.preventDefault(); ACT[el.dataset.act](el); }
    });
  }

  // ================= option A: a Leagues tab. A switch between the two competitions; the league as
  // Table | Results | Fixtures; the cup as a road to the final, one round at a time. ?lg=facup · ?tab=results|fixtures · ?round=0..6
  var S = { lg: { facup: 1, sfl2: 1, iwl: 1 }[q.get('lg')] ? q.get('lg') : 'sfl1', tab: { results: 1, fixtures: 1 }[q.get('tab')] ? q.get('tab') : 'table',
    round: q.has('round') && ROUNDS[+q.get('round')] ? +q.get('round') : ROUNDS.length - 1 };
  var seg = function (act, list, cur, cls, label) {
    return '<div class="' + cls + '" role="tablist" aria-label="' + label + '">' + list.map(function (x) { var on = String(x[0]) === String(cur);
      return '<button role="tab" data-act="' + act + '" data-v="' + x[0] + '" aria-selected="' + on + '"' + (on ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>';
  };
  var SOON = { sfl2: 1, iwl: 1 };   // on the switch, nothing beneath yet (Hafiz, 7 December)
  function head() {
    var l = LG[S.lg], soon = SOON[S.lg], done = soon ? 0 : played(l).length;
    return header() + '<h1 class="hh"><span>Leagues</span><a href="intl.html' + KEEP + '">International</a></h1>' + seg('lg', [['sfl1', SFL.short], ['sfl2', LG.sfl2.short], ['iwl', LG.iwl.short], ['facup', CUP.short]], S.lg, 'sw', 'Competition') +
      '<div class="ln"><h2>' + esc(l.name) + '</h2><p>' + esc(l.season) + (soon ? '' : ' · ' + l.teams.length + ' clubs · ' +
      (l.status === 'finished' ? 'finished ' + day(l.to) : done + ' of ' + l.matches.length + ' matches played')) + '</p></div>' +
      (S.lg === 'sfl1' ? seg('tab', [['table', 'Table'], ['results', 'Results'], ['fixtures', 'Fixtures']], S.tab, 'tb2', 'Table, results or fixtures') : '');
  }
  function tie(m, small) {
    var w = winner(m), s = function (id, g) { return '<button class="' + (w === id ? 'w' : 'lo') + '" data-club="' + id + '" data-lg="facup" aria-label="' + esc(name(CUP, id)) + ' ' + g + '">' + crest(CUP, id) + (small ? '' : '<em>' + esc(name(CUP, id)) + '</em>') + '<b>' + g + '</b></button>'; };
    return '<div class="tie' + (small ? ' sm' : '') + '">' + s(m.home, m.score[0]) + s(m.away, m.score[1]) + '</div>';
  }
  function tree() {
    var n = ROUNDS.length, r4 = ROUNDS[n - 3], r8 = ROUNDS[n - 4];
    var from = function (r, id) { return r.ms.filter(function (m) { return winner(m) === id; })[0]; };
    var semis = [from(r4, FINAL.home), from(r4, FINAL.away)], qs = [];
    semis.forEach(function (m) { qs.push(from(r8, m.home), from(r8, m.away)); });
    if (semis.concat(qs).some(function (m) { return !m; })) return '';
    var lab = function (r) { return '<p class="tr-k"><b>' + esc(r.name) + '</b> ' + r.when + '</p>'; };
    return '<div class="tr">' + lab(ROUNDS[n - 1]) + '<div class="tr-1">' + tie(FINAL) + '</div><div class="tr-j j2"><i></i></div>' + lab(r4) +
      '<div class="tr-2">' + semis.map(function (m) { return tie(m); }).join('') + '</div><div class="tr-j j4"><i></i><i></i></div>' + lab(r8) +
      '<div class="tr-4">' + qs.map(function (m) { return tie(m, true); }).join('') + '</div></div>';
  }
  function panel() {
    if (SOON[S.lg]) return '<p class="key soon">Table, results and fixtures to come.</p>';
    if (S.lg === 'sfl1') {
      if (S.tab === 'results') return days(SFL, played(SFL).reverse());
      if (S.tab === 'fixtures') return fixtures(SFL);
      var next = byDate(coming(SFL))[0];
      return '<div class="glass tbc">' + table() + '</div>' + (next ? '<h3 class="dh">Next match<span>' + day(next[0]) + '</span></h3>' + list(SFL, next[1]) : '') + tableKey;
    }
    // the FA Cup as option B drew it (picked 7 December): the champions, the last eight to the final as a tree, the rest folded
    var n = ROUNDS.length, third = ROUNDS[n - 2], early = ROUNDS.slice(0, n - 4).reverse();
    return champ() + '<h2 class="sec">The last eight to the final</h2>' + tree() + '<p class="key">Tap a crest for the club. The winner of each tie is in bold.</p>' +
      (third.k === 'third' ? '<h3 class="dh">' + esc(third.name) + '<span>' + third.when + '</span></h3>' + list(CUP, third.ms) : '') +
      '<h2 class="sec">Earlier rounds</h2>' + early.map(function (r, i) {
        return '<details class="er"' + (i === 0 ? ' open' : '') + '><summary><b>' + esc(r.name) + '</b><span>' + r.when + ' · ' + r.ms.length + ' matches</span>' + I.go + '</summary>' + list(CUP, r.ms, { date: r.from !== r.to }) + '</details>'; }).join('') +
      '<p class="key">' + READ + '. <a href="' + esc(CUP.page) + '">The cup on fas.org.sg</a></p>';
  }
  function render() { put('#cx', '<div class="lh" id="lh">' + head() + '</div><div class="bd" id="pn">' + panel() + '</div>'); put('#bar', bar('leagues')); }
  function redraw() { put('#lh', head()); put('#pn', panel()); var on = $('.rp .on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' }); }
  taps({
    lg: function (el) { S.lg = el.dataset.v; redraw(); window.scrollTo(0, 0); },
    tab: function (el) { S.tab = el.dataset.v; redraw(); },
    round: function (el) { S.round = +el.dataset.v; redraw(); }
  });
  render();
})();
