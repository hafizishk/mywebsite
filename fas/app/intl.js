/* FAS supporters' app: international tournaments (option B, picked 7 December). Data: asean-data.js (TOP.asean); sources: docs/ASEAN.md.
   ?t=fifa opens the FIFA ASEAN Cup · ?at= ?in=1 ?look=light as the other screens. */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search), app = document.getElementById('app');
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var A = '../assets/', PAGE = location.pathname.split('/').pop();
  // the look, the sign-in state and the pinned clock travel between screens
  var KEEP = (function () { var k = new URLSearchParams(); ['look', 'in', 'at'].forEach(function (n) { if (q.has(n)) k.set(n, q.get(n)); }); var s = k.toString(); return s ? '?' + esc(s) : ''; })();
  var load = function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  if (q.has('look') ? q.get('look') === 'light' : (function () { try { return localStorage.getItem('fas-look') === 'light'; } catch (e) { return false; } })()) app.dataset.look = 'light';

  // ---- dates: Singapore time, written as the other screens write them ----
  var SGT = 'Asia/Singapore';
  function at(d) { return new Date(d + 'T12:00:00+08:00'); }
  function parts(d) { var p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: SGT, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).formatToParts(d).forEach(function (x) { p[x.type] = x.value; }); return p; }
  function day(d) { var p = parts(at(d)); return p.weekday + ' ' + p.day + ' ' + p.month; }
  function dm(d) { var p = parts(at(d)); return p.day + ' ' + p.month; }
  var NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  var word = function (n) { return NUM[n] || String(n); };
  var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  var ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth'];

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
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-6.500 8 6.500v8.500h-5.500V14h-5v5.500H4z"/></svg>',
    matches: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.500" width="16" height="14.500" rx="2.500"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4"/></svg>',
    teams: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.500l7.500 2.500v6c0 4.300-3 7.300-7.500 8.800C7.500 19.300 4.500 16.300 4.500 12V6z"/></svg>',
    shop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.500 8.500h13l1 11.500h-15z"/><path d="M9 8.500V7a3 3 0 016 0v1.500"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8v5.500a4 4 0 01-8 0z"/><path d="M8 5.500H4.800v1.300A3.200 3.200 0 008 10M16 5.500h3.200v1.300A3.200 3.200 0 0116 10M12 13.500V17M8.500 20h7M9.500 17h5v3h-5z"/></svg>'
  };

  // ---- the tournaments: asean-data.js (TOP.asean), sources in docs/ASEAN.md ----
  var C = {}, SG = 'SGP', LIST = ['ahc26', 'fac26'];
  TOP.asean.comps.forEach(function (c) { C[c.id] = c; c.T = {}; c.teams.forEach(function (t) { c.T[t.id] = t; }); });
  var S = { c: q.get('t') === 'fifa' ? 'fac26' : 'ahc26' };
  var name = function (c, id) { return c.T[id] ? c.T[id].name : id; };
  // a flag is the official file, untouched; a nation with no file yet shows its three-letter code in a plain chip
  function fl(c, id, cls) { var t = c.T[id]; return t && t.flag ? '<img class="fl' + (cls ? ' ' + cls : '') + '" src="' + A + esc(t.flag) + '" alt="" width="160" height="107" loading="lazy">' : '<span class="cc' + (cls ? ' ' + cls : '') + '">' + esc(id) + '</span>'; }
  var has = function (m, id) { return m.home === id || m.away === id; };
  var sgMatches = function (c) { return c.matches.filter(function (m) { return has(m, SG); }); };
  function place(c, id) { var out = null; c.tables.forEach(function (t) { t.rows.forEach(function (r, i) { if (r[0] === id) out = { t: t, n: i + 1, r: r }; }); }); return out; }
  // rounds in the order played: the matchdays, then the knockout rounds
  function rounds(c) { var out = [], by = {}; c.matches.forEach(function (m) { if (!by[m.round]) { by[m.round] = { name: m.round, ms: [], ko: !!m.tie }; out.push(by[m.round]); } by[m.round].ms.push(m); });
    out.forEach(function (r) { var a = r.ms[0].date, b = r.ms[r.ms.length - 1].date; r.when = a === b ? day(a) : dm(a) + ' to ' + dm(b); }); return out; }
  // a knockout tie: one match, or two legs added up; level after that, the shoot-out decides
  function ties(c) { var out = [], by = {};
    c.matches.forEach(function (m) { if (!m.tie) return; var t = by[m.tie]; if (!t) { t = by[m.tie] = { id: m.tie, round: m.round, a: m.home, b: m.away, legs: [], agg: [0, 0] }; out.push(t); }
      var f = m.home === t.a; t.legs.push(m); t.agg[0] += m.score[f ? 0 : 1]; t.agg[1] += m.score[f ? 1 : 0]; if (m.pens) t.pens = f ? m.pens : [m.pens[1], m.pens[0]]; if (m.aet) t.aet = true; });
    out.forEach(function (t) { var d = t.agg[0] - t.agg[1] || (t.pens ? t.pens[0] - t.pens[1] : 0); t.w = d > 0 ? t.a : d < 0 ? t.b : null; t.l = t.w === t.a ? t.b : t.a; t.two = t.legs.length > 1; });
    return out; }
  var tieOf = function (c, k) { return ties(c).filter(function (t) { return t.id === k; })[0]; };
  var roundOne = function (r) { return r === 'Semi-finals' ? 'semi-final' : r.toLowerCase(); };
  function how(t) { var hi = Math.max(t.agg[0], t.agg[1]), lo = Math.min(t.agg[0], t.agg[1]); return t.pens ? hi + '–' + lo + ', ' + Math.max(t.pens[0], t.pens[1]) + '–' + Math.min(t.pens[0], t.pens[1]) + ' on penalties' : hi + '–' + lo + (t.two ? ' on aggregate' : ''); }
  // Singapore's side of a match
  function mine(m) { var h = m.home === SG, f = m.score[h ? 0 : 1], a = m.score[h ? 1 : 0]; return { opp: h ? m.away : m.home, home: h, f: f, a: a, res: f > a ? 'Won' : f < a ? 'Lost' : 'Drew', k: f > a ? 'w' : f < a ? 'l' : 'd' }; }
  function stage(m) { return m.tie ? cap(roundOne(m.round)) + (m.leg ? ', ' + ORD[m.leg] + ' leg' : '') : m.group + ', ' + m.round.toLowerCase(); }
  // how far Singapore went, counted from the table and the ties
  function lions(c) {
    var p = place(c, SG), ms = sgMatches(c), last = ms[ms.length - 1], t = last && last.tie ? tieOf(c, last.tie) : null, r = p.r;
    var grp = cap(ORD[p.n]) + ' in ' + p.t.name + ' with ' + word(r[8]) + ' points from ' + word(r[1]) + ' matches' + (r[4] === 0 ? ', unbeaten' : '') + '.';
    if (!t) return { far: 'Group stage', line: grp + ' Out at the group stage.', grp: grp, p: p };
    var s = t.a === SG ? t.agg : [t.agg[1], t.agg[0]];
    return { far: t.round, grp: grp, p: p, t: t, line: grp + ' ' + (t.w === SG ? 'Won' : 'Lost') + ' the ' + roundOne(t.round) + (t.w === SG ? ' against ' : ' to ') + name(c, t.w === SG ? t.l : t.w) + ' ' + s[0] + '–' + s[1] + (t.two ? ' on aggregate' : '') + '.' };
  }
  function champLine(c) { var f = tieOf(c, 'f'); return name(c, f.w) + ' won the final ' + how(f) + ' against ' + name(c, f.l) + (f.aet ? ' after extra time' : '') + '.'; }
  var span = function (c) { return dm(c.from) + ' to ' + dm(c.to) + ' ' + c.season; };

  // ---- one match: home on the left, the score in the middle, away on the right; Singapore's are marked ----
  function match(c, m, o) {
    o = o || {};
    var side = function (id, k) { return '<span class="cm-t ' + k + (id === SG ? ' sg' : '') + '">' + (k === 'h' ? '<em>' + esc(name(c, id)) + '</em>' + fl(c, id) : fl(c, id) + '<em>' + esc(name(c, id)) + '</em>') + '</span>'; };
    var note = [o.date ? day(m.date) : '', o.stage ? stage(m) : (o.group && m.group ? m.group : ''), m.venue].filter(Boolean).join(' · ');
    if (m.pens) note = esc(name(c, m.pens[0] > m.pens[1] ? m.home : m.away)) + ' won ' + Math.max(m.pens[0], m.pens[1]) + '–' + Math.min(m.pens[0], m.pens[1]) + ' on penalties after extra time<br>' + esc(note); else note = esc(note);
    return '<li class="cm' + (has(m, SG) ? ' mk' : '') + '"><div class="cm-l">' + side(m.home, 'h') + '<b class="cm-s">' + m.score[0] + '–' + m.score[1] + '</b>' + side(m.away, 'a') + '</div><small>' + note + '</small></li>';
  }
  function list(c, ms, o) { return '<ul class="cms">' + ms.map(function (m) { return match(c, m, o); }).join('') + '</ul>'; }
  function days(c, ms, o) { var out = '', cur; ms.forEach(function (m) { if (cur !== m.date) { if (cur) out += '</ul>'; cur = m.date; out += '<h3 class="dh">' + day(m.date) + '</h3><ul class="cms">'; } out += match(c, m, o); }); return out + (cur ? '</ul>' : ''); }

  // ---- a group table: P W D L GD Pts fit a 360 phone; Singapore's row is picked out; a rule under the places that went through ----
  function table(c, t) {
    return '<div class="gt" role="table" aria-label="' + esc(t.name) + '"><div class="gt-h" role="row"><span></span><span></span><span role="columnheader">Nation</span>' +
      ['P', 'W', 'D', 'L', 'GD', 'Pts'].map(function (x) { return '<span role="columnheader">' + x + '</span>'; }).join('') + '</div>' +
      t.rows.map(function (r, i) {
        return '<div class="gt-r' + (r[0] === SG ? ' sg' : '') + (i + 1 === t.through ? ' cut' : '') + '" role="row"><i>' + (i + 1) + '</i>' + fl(c, r[0]) + '<em>' + esc(name(c, r[0])) + '</em>' +
          [r[1], r[2], r[3], r[4], (r[7] > 0 ? '+' : r[7] < 0 ? '−' : '') + Math.abs(r[7])].map(function (v) { return '<span>' + v + '</span>'; }).join('') + '<b>' + r[8] + '</b></div>';
      }).join('') + '</div>';
  }
  function through(c) { var n = c.tables[0].through; return (n === 1 ? 'The winner' : 'The top ' + word(n)) + ' of each group went through, above the line.'; }
  var KEYT = 'P played · W won · D drawn · L lost · GD goal difference · Pts points.';
  // where it was read: the organisers' pages; the match-by-match figures still to be checked against them (docs/ASEAN.md)
  function source(c) { return '<p class="key">Read on 7 December 2026. <a href="' + esc(c.page) + '">' + (c.id === 'ahc26' ? 'The tournament on aseanutdfc.com' : 'The tournament on fifa.com') + '</a><br>Next edition: [NEXT EDITION: NOT YET ANNOUNCED]</p>'; }

  // ---- a tie, as the FA Cup's tree draws one: the two nations, the aggregate, the winner in bold; the legs beneath ----
  function tie(c, t, o) {
    o = o || {};
    var row = function (id, g, p) { return '<div class="' + (t.w === id ? 'w' : 'lo') + (id === SG ? ' sg' : '') + '">' + fl(c, id) + '<em>' + esc(name(c, id)) + '</em>' + (p != null ? '<small>' + p + ' pens</small>' : '') + '<b>' + g + '</b></div>'; };
    var legs = !o.legs ? '' : '<ul class="tie-l">' + t.legs.map(function (m) {
      return '<li><span>' + (t.two ? cap(ORD[m.leg]) + ' leg · ' : '') + day(m.date) + '</span>' + esc(name(c, m.home)) + ' ' + m.score[0] + '–' + m.score[1] + ' ' + esc(name(c, m.away)) + (m.aet ? ', after extra time' : '') + '<span>' + esc(m.venue) + '</span></li>'; }).join('') + '</ul>';
    var short = !o.short ? '' : '<p class="tie-s">' + (t.two ? t.legs.map(function (m) { var f = m.home === t.a; return m.score[f ? 0 : 1] + '–' + m.score[f ? 1 : 0]; }).join(' and ') + ' over two legs' : (t.aet ? 'After extra time · ' : '') + day(t.legs[0].date)) + '</p>';
    return '<div class="tw' + (t.a === SG || t.b === SG ? ' mk' : '') + '"><div class="tie">' + row(t.a, t.agg[0], t.pens ? t.pens[0] : null) + row(t.b, t.agg[1], t.pens ? t.pens[1] : null) + '</div>' + legs + short + '</div>';
  }

  // ---- the header, the switch between the two tournaments, and the bar: Home · Matches · Store · Leagues · Teams ----
  function header() {
    return '<header class="top"><a class="crest" href="index.html' + KEEP + '" aria-label="Football Association of Singapore"><img src="' + A + 'fas-crest.png" alt="" width="48" height="48"></a>' +
      '<span class="top-b"><a class="rb" href="alerts.html' + KEEP + '" aria-label="Alerts">' + I.bell + '</a>' +
      '<a class="rb' + (ME.in ? ' me' : '') + '" href="me.html' + KEEP + '" aria-label="' + (ME.in ? 'Your account' : 'Sign in') + '">' + (ME.in ? esc(ME.initial) : I.me) + '</a></span></header>';
  }
  function sw() {
    return '<div class="sw two" role="tablist" aria-label="Tournament">' + LIST.map(function (id) { var on = S.c === id;
      return '<button role="tab" data-act="comp" data-v="' + id + '" aria-selected="' + on + '"' + (on ? ' class="on"' : '') + '>' + esc(C[id].short) + '</button>'; }).join('') + '</div>';
  }
  function bar() {
    var it = function (on, label, icon, href) { return '<a class="nav' + (on ? ' on' : '') + '" href="' + href + '"' + (on ? ' aria-current="page"' : '') + '>' + icon + label + '</a>'; };
    return it(0, 'Home', I.home, 'index.html' + KEEP) + it(0, 'Matches', I.matches, 'matches.html' + KEEP) +
      '<a class="nav mid" href="tickets.html' + KEEP + '"><span class="orb">' + I.shop + '</span>Store</a>' +
      it(1, 'Leagues', I.trophy, 'leagues.html' + KEEP) + it(0, 'Teams', I.teams, 'teams.html' + KEEP);
  }
  function put(sel, html) { var el = $(sel); if (el && el.innerHTML !== html) el.innerHTML = html; }
  function taps(ACT) { document.addEventListener('click', function (e) { var el = e.target.closest('[data-act]'); if (el && ACT[el.dataset.act]) { e.preventDefault(); ACT[el.dataset.act](el); } }); }

  // ================= option B: the tournament first, as the Leagues screen lays out a league: Groups | Matches | Knockout.
  // ?t=fifa · ?tab=matches|knockout · ?r=sg or 0..n picks a round on Matches.
  S.tab = { matches: 1, knockout: 1 }[q.get('tab')] ? q.get('tab') : 'groups'; S.r = q.has('r') ? q.get('r') : '0';
  var seg = function (act, items, cur, cls, label) {
    return '<div class="' + cls + '" role="tablist" aria-label="' + label + '">' + items.map(function (x) { var on = String(x[0]) === String(cur);
      return '<button role="tab" data-act="' + act + '" data-v="' + x[0] + '" aria-selected="' + on + '"' + (on ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>';
  };
  function head() { var c = C[S.c];
    return header() + '<h1 class="hh"><a href="leagues.html' + KEEP + '">Leagues</a><span>International</span></h1>' + sw() + '<div class="ln"><h2>' + esc(c.name) + '</h2><p>' + span(c) + ' · ' + cap(word(c.teams.length)) + ' nations · ' + esc(name(c, c.champion)) + ' champions</p></div>' +
      seg('tab', [['groups', 'Groups'], ['matches', 'Matches'], ['knockout', 'Knockout']], S.tab, 'tb2', 'Groups, matches or knockout');
  }
  function panel() { var c = C[S.c], R = rounds(c), T = ties(c), L = lions(c);
    if (S.tab === 'groups') return c.tables.map(function (t) { return '<h3 class="dh gh">' + esc(t.name) + (t === L.p.t ? '<span>Singapore’s group</span>' : '') + '</h3><div class="glass tbc">' + table(c, t) + '</div>'; }).join('') +
      '<p class="key">' + through(c) + '<br>' + KEYT + '</p><p class="key">' + esc(c.format) + '</p>' + source(c);
    if (S.tab === 'matches') { var r = R[+S.r], sg = S.r === 'sg' || !r;
      return seg('round', [['sg', 'Singapore']].concat(R.map(function (x, i) { return [i, esc(x.name)]; })), sg ? 'sg' : S.r, 'rp', 'Round') +
        (sg ? '<p class="key lead">' + esc(L.line) + '</p>' + days(c, sgMatches(c), { stage: true }) : days(c, r.ms, { group: true })) +
        '<p class="key"><span class="dot"></span>Singapore’s matches</p>' + source(c); }
    var f = tieOf(c, 'f'), rest = R.filter(function (x) { return x.ko && x.name !== 'Final'; }).reverse();
    return '<article class="ch"><span class="ch-f">' + fl(c, f.w) + '</span><div><p class="ch-k">' + I.trophy + esc(c.name) + ' champions</p><h2>' + esc(name(c, f.w)) + '</h2><p class="ch-l">Beat ' + esc(name(c, f.l)) + ' ' + how(f) + ' in the final' + (f.aet ? ', after extra time' : '') + '.</p></div></article>' +
      '<h3 class="dh">Final<span>' + R[R.length - 1].when + '</span></h3>' + tie(c, f, { legs: true }) +
      rest.map(function (x) { return '<h3 class="dh">' + esc(x.name) + '<span>' + x.when + '</span></h3>' + T.filter(function (t) { return t.round === x.name; }).map(function (t) { return tie(c, t, { legs: true }); }).join(''); }).join('') +
      '<p class="key">' + (T.some(function (t) { return t.a === SG || t.b === SG; }) ? 'Singapore’s tie is outlined. ' : 'Singapore went out at the group stage. ') + esc(c.format) + '</p>' + source(c);
  }
  function render() { put('#cx', '<div class="lh" id="lh">' + head() + '</div><div class="bd" id="pn">' + panel() + '</div>'); put('#bar', bar()); var on = $('.rp .on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' }); }
  taps({
    comp: function (el) { S.c = el.dataset.v; S.r = '0'; render(); window.scrollTo(0, 0); },
    tab: function (el) { S.tab = el.dataset.v; render(); },
    round: function (el) { S.r = el.dataset.v; render(); }
  });
  render();
})();
