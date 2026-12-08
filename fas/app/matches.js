/* FAS supporters' app: Matches (option A, picked 4 December; after the Scotland app's matches screen).
   A photograph fills the top; a sheet rises over it with two tabs, Fixtures and Results.
   Content is home-data.js (TOP), the file the website reads. Nothing on screen is typed in here except labels.
   Shape as app.js: the state S, functions that return HTML strings, one render(), one click handler on data-*.
   ?team=lions|lionesses|age presets the filter · ?tab=results presets the tab
   ?at=2026-12-04T12:00 pins the clock · ?in=1 signed in · ?look=light Daylight. */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search), app = document.getElementById('app');
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var A = '../assets/';
  // the look, the sign-in state and the pinned clock travel between screens
  var KEEP = (function () { var k = new URLSearchParams(); ['look', 'in', 'at'].forEach(function (n) { if (q.has(n)) k.set(n, q.get(n)); }); var s = k.toString(); return s ? '?' + esc(s) : ''; })();
  var load = function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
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
  function dm(d) { var p = parts(d); return p.day + ' ' + p.month; }
  function time(d) { var p = parts(d), h = +p.hour % 24, ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + (p.minute === '00' ? '' : '.' + p.minute) + ap; }
  function ymd(d) { return new Intl.DateTimeFormat('en-CA', { timeZone: SGT, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d); }
  function ko(m) { return at(m.date, m.time); }

  // ---- flags: the official files only. A country with no file shows its name alone. ----
  var FL = { 'Singapore': 'SGP', 'Bangladesh': 'BAN', 'Bhutan': 'BHU', 'Brazil': 'BRA', 'Hong Kong, China': 'HKG', 'Indonesia': 'IDN', 'India': 'IND', 'Islamic Republic of Iran': 'IRN', 'Jordan': 'JOR', 'Cambodia': 'KHM', 'Saudi Arabia': 'KSA', 'Laos': 'LAO', 'Lebanon': 'LBN', 'Malaysia': 'MAS', 'Maldives': 'MDV', 'Myanmar': 'MYA', 'Nepal': 'NEP', 'Paraguay': 'PAR', 'Seychelles': 'SEY', 'Thailand': 'THA' };
  var flag = function (n) { return FL[n] ? '<img class="fl" src="' + A + 'flags/' + FL[n] + '.png" alt="" width="160" height="107">' : ''; };

  // ---- fixtures: the national teams' matches not yet played, as the website's match band reads them ----
  var NAT = { lions: 'Lions', lionesses: 'Lionesses' };
  var nat = TOP.matches.filter(function (m) { return NAT[m.team]; });
  function upcoming() { var n = now(); return nat.filter(function (m) { return !m.score && ko(m).getTime() + 2 * 36e5 > n.getTime(); }).sort(function (a, b) { return ko(a) - ko(b); }); }

  // ---- results: every one in the data, as one list, newest first ----
  // from the home's match strip (TOP.matches), fas.org.sg's lists for 2025 and 2026 (TOP.lionsRes, TOP.lionessesRes);
  // the Road to Riyadh qualifiers (TOP.riyadh) are the same matches as six of the Lions', so they mark those rows.
  var MON = { Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06', Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12' };
  var comp = function (c) { return c.replace(/Asian Football Confederation \(AFC\) Asian Cup Saudi Arabia 2027™ Qualifier/, 'AFC Asian Cup 2027 qualifier').replace(/International 'A' Friendly/, 'International ‘A’ friendly').replace(/Women's 'A' International/, 'International ‘A’ friendly').replace(/'/g, '’').replace(/™/g, ''); };
  var site = { lions: 'https://fas.org.sg/team/mens-national-team/#results', lionesses: 'https://fas.org.sg/team/womens-national-team/#results' };
  var RES = (function () {
    var L = nat.filter(function (m) { return m.score; }).map(function (m) {
      return { team: m.team, d: m.date, h: m.h[1], a: m.a[1], s: m.score, comp: m.comp, venue: m.venue,
        link: m.url ? [m.go || (m.report ? 'Match report' : 'More'), /^https?:/.test(m.url) ? m.url : '../' + m.url] : null };
    });
    var riyadh = {};
    TOP.riyadh.results.forEach(function (r) { var x = r[0].split(' '); riyadh[x[2] + '-' + MON[x[1]] + '-' + ('0' + x[0]).slice(-2)] = r[1]; });
    [['lions', TOP.lionsRes], ['lionesses', TOP.lionessesRes]].forEach(function (t) {
      t[1].forEach(function (r) {
        var x = r[0].match(/(\w+) (\d+), (\d+)/), d = x[3] + '-' + MON[x[1]] + '-' + x[2];
        var o = { team: t[0], d: d, h: r[1], a: r[3], s: r[2], comp: comp(r[4]), venue: null, link: null };
        if (t[0] === 'lions' && riyadh[d] && (riyadh[d] === o.h || riyadh[d] === o.a)) o.link = ['Road to Riyadh', TOP.riyadh.h];
        L.push(o);
      });
    });
    // a film on FAS TV, only when the title names both teams and the score and went up within three weeks of the match
    L.forEach(function (o) {
      if (o.link) return;
      TOP.videos.some(function (v) {
        if (/Under-/.test(v[1])) return false;
        var gap = (at(v[2]) - at(o.d)) / 864e5;
        var hit = gap >= 0 && gap <= 21 && (v[1].indexOf(o.h + ' ' + o.s[0] + '-' + o.s[1] + ' ' + o.a) >= 0 || v[1].indexOf(o.a + ' ' + o.s[1] + '-' + o.s[0] + ' ' + o.h) >= 0);
        if (hit) o.link = ['On FAS TV', 'https://www.youtube.com/watch?v=' + v[0]];
        return hit;
      });
    });
    return L.sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; });
  })();
  // age groups: the data holds no fixtures or results, only FAS TV's highlights films
  var FILMS = TOP.videos.filter(function (v) { return /Under-/.test(v[1]); }).map(function (v) { var p = v[1].split(' | '); return { id: v[0], k: p[0], t: p[1] || '', d: v[2] }; });

  // ---- the state ----
  var TEAMS = { all: 1, lions: 1, lionesses: 1, age: 1 };
  var S = { team: TEAMS[q.get('team')] ? q.get('team') : 'all', tab: q.get('tab') === 'results' ? 'results' : 'fixtures', in: false, initial: 'S' };
  (function () {
    var a = load('fas-acct');
    if (a && typeof a === 'object') { S.in = !!a.in; S.initial = String(a.initial || 'S').slice(0, 1); }
    if (q.has('in')) S.in = q.get('in') !== '0';
  })();

  var I = {
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16.5V11a6 6 0 0112 0v5.5l1.5 2h-15z"/><path d="M10 21h4"/></svg>',
    me: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20.5c1-4 4-5.5 7.5-5.5s6.5 1.5 7.5 5.5"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    go: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="f" d="M9 6.5v11l9-5.5z"/></svg>',
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-6.5 8 6.5v8.5h-5.5V14h-5v5.5H4z"/></svg>',
    matches: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.500v4M15.500 3.500v4"/></svg>',
    ticket: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8.500a2 2 0 012-2h14a2 2 0 012 2v1.400a2.100 2.100 0 000 4.200v1.400a2 2 0 01-2 2H5a2 2 0 01-2-2v-1.400a2.100 2.100 0 000-4.200z"/><path d="M14.500 9.200v1.300M14.500 13.500v1.300"/></svg>',
    teams: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.500l7.500 2.500v6c0 4.300-3 7.300-7.500 8.800C7.500 19.300 4.500 16.300 4.500 12V6z"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.500h8v5.500a4 4 0 01-8 0z"/><path d="M8 6.500H5v1a3 3 0 003 3M16 6.500h3v1a3 3 0 01-3 3M12 14v3.500M8.500 20h7M9.500 17.500h5"/></svg>',
    shop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.500 8.500h13l1 11.500h-15z"/><path d="M9 8.500V7a3 3 0 016 0v1.500"/></svg>'
  };
  var lower = function (s) { return s.charAt(0).toLowerCase() + s.slice(1); };

  // ================= the photograph, with the header, the filter and the title over it =================
  var FILTERS = [['all', 'All'], ['lions', 'Lions'], ['lionesses', 'Lionesses'], ['age', 'Age groups']];
  // one photograph per filter, all FAS's own: [file, crop, what it shows, the small line over the title]
  var TM = {}; TOP.teams.forEach(function (t) { TM[t.id] = t; });
  var PH = {
    all: ['img/lions-anthem.jpg', '50% 50%', 'The Lions line up for the national anthem', 'National teams'],
    lions: ['home/lions-huddle.jpg', '58% 50%', 'The Lions in a huddle before kick-off', TM.lions.s],
    lionesses: ['top/lionesses.jpg', '50% 40%', 'The Lionesses line up before a match', TM.lionesses.s],
    age: ['home/u17.jpg', '50% 50%', 'The Under-17s in a huddle on the pitch', 'Age-group national teams']
  };

  function header() {
    return '<header class="top"><a class="crest" href="../home.html" aria-label="Football Association of Singapore"><img src="' + A + 'fas-crest.png" alt="" width="48" height="48"></a>' +
      '<span class="top-b"><a class="rb" href="alerts.html' + KEEP + '" aria-label="Alerts">' + I.bell + '</a>' +
      '<a class="rb' + (S.in ? ' me' : '') + '" href="me.html' + KEEP + '" aria-label="' + (S.in ? 'Your account' : 'Sign in') + '">' + (S.in ? esc(S.initial) : I.me) + '</a></span></header>';
  }
  function filter() {
    return FILTERS.map(function (f) {
      var on = f[0] === S.team;
      return '<button role="tab" data-team="' + f[0] + '" aria-selected="' + on + '"' + (on ? ' class="on"' : '') + '>' + f[1] + '</button>';
    }).join('');
  }
  function pics() { return Object.keys(PH).map(function (k) { var p = PH[k]; return '<img class="mh-ph' + (k === S.team ? ' on' : '') + '" data-ph="' + k + '" src="' + A + p[0] + '" style="object-position:' + p[1] + '" alt="' + (k === S.team ? esc(p[2]) : '') + '"' + (k === S.team ? '' : ' loading="lazy"') + '>'; }).join(''); }
  function title() { return '<p>' + esc(S.team === 'all' ? PH.all[3] : S.team === 'age' ? PH.age[3] : TM[S.team].t + ' · ' + PH[S.team][3]) + '</p><h1>Fixtures and results</h1>'; }
  function hero() {
    return '<section class="mh"><div class="mh-pics">' + pics() + '</div>' + header() +
      '<div class="pills" role="tablist" aria-label="Team">' + filter() + '</div><div class="mh-t" id="mh-t">' + title() + '</div></section>';
  }

  // ================= the sheet =================
  function tabs() {
    return [['fixtures', 'Fixtures'], ['results', 'Results']].map(function (t) {
      var on = t[0] === S.tab;
      return '<button role="tab" data-tab="' + t[0] + '" aria-selected="' + on + '"' + (on ? ' class="on"' : '') + '>' + t[1] + '</button>';
    }).join('');
  }

  // the next match: one strong row
  function nextRow(m) {
    var k = ko(m), gap = Math.round((at(m.date) - at(ymd(now()))) / 864e5), when = gap === 0 ? 'Today' : gap === 1 ? 'Tomorrow' : '';
    return '<article class="nx"><p class="nx-k">Next match' + (S.team === 'all' ? ' · ' + esc(m.label) : '') + (when ? ' · ' + when : '') + '</p>' +
      '<div class="nx-m"><h2>' + [m.h, m.a].map(function (t) { return '<span>' + flag(t[1]) + esc(t[1]) + '</span>'; }).join('') + '</h2>' +
      '<p class="nx-w"><b>' + time(k) + '</b>' + day(k) + '</p></div>' +
      '<p class="nx-c">' + esc(m.comp) + (m.venue ? ' · ' + esc(m.venue) : '') + '</p>' +
      '<p class="nx-a"><a class="btn red" href="tickets.html' + KEEP + '">Tickets' + I.arrow + '</a>' + (m.price ? '<span>' + esc(m.price) + '</span>' : '') + '</p></article>';
  }

  function fixtures() {
    if (S.team === 'age') {
      var T = TOP.teams.filter(function (t) { return !NAT[t.id]; });
      return '<p class="none">No age-group fixtures are published here yet.</p>' +
        '<h2 class="sub">The age-group teams</h2><ul class="tl">' + T.map(function (t) {
          return '<li><a href="' + esc(t.h) + '"><b>' + esc(t.t) + '</b><span>' + esc(t.line) + '</span>' + I.go + '</a></li>'; }).join('') + '</ul>';
    }
    var ok = function (t) { return S.team === 'all' || t === S.team; };
    var up = upcoming().filter(function (m) { return ok(m.team); });
    var ahead = TOP.ahead.filter(function (a) { return ok(a[2].toLowerCase()); });
    var later = up.slice(1).map(function (m) { var k = ko(m); return '<li><b>' + dm(k) + '</b><span><strong>' + esc(m.h[1]) + ' v ' + esc(m.a[1]) + '</strong>' + (S.team === 'all' ? esc(m.label) + ' · ' : '') + time(k) + (m.venue ? ' · ' + esc(m.venue) : '') + '</span></li>'; }).join('');
    return (up[0] ? nextRow(up[0]) : '<p class="none">No ' + (S.team === 'all' ? '' : esc(NAT[S.team]) + ' ') + 'match is published yet.</p>') +
      (ahead.length || later ? '<h2 class="sub">To come</h2><ul class="ah2">' + later + ahead.map(function (a) {
        var x = a[0].split(' ');
        return '<li><b>' + esc(x[0]) + '<i>' + esc(x[1] || '') + '</i></b><span><strong>' + esc(a[1]) + '</strong>' + (S.team === 'all' ? esc(a[2]) + ' · ' : '') + 'Fixtures to follow</span></li>'; }).join('') + '</ul>' : '');
  }

  // a result, as Hafiz picked on the website: flag, name, score, name, flag on one line; the rest small underneath
  function resRow(r) {
    var side = function (n, c) { return '<span class="' + c + (n === 'Singapore' ? ' sg' : '') + '">' + (c === 'h' ? flag(n) : '') + '<em>' + esc(n) + '</em>' + (c === 'a' ? flag(n) : '') + '</span>'; };
    var inner = '<span class="rs-l">' + side(r.h, 'h') + '<b>' + esc(r.s[0]) + '–' + esc(r.s[1]) + '</b>' + side(r.a, 'a') + '</span>' +
      '<small>' + (S.team === 'all' ? '<i>' + esc(NAT[r.team]) + '</i> · ' : '') + dm(at(r.d)) + ' · ' + esc(r.comp) + (r.venue ? ' · ' + esc(r.venue) : '') + '</small>' +
      (r.link ? '<span class="rs-go">' + esc(r.link[0]) + I.go + '</span>' : '');
    return '<li>' + (r.link ? '<a href="' + esc(r.link[1]) + '">' + inner + '</a>' : '<div>' + inner + '</div>') + '</li>';
  }
  function results() {
    if (S.team === 'age') {
      return '<p class="none">No age-group results are published here yet.</p>' +
        (FILMS.length ? '<h2 class="sub">Highlights on FAS TV</h2><ul class="fm">' + FILMS.map(function (f) {
          return '<li><a href="https://www.youtube.com/watch?v=' + esc(f.id) + '"><span class="fm-i"><img src="' + A + 'yt/' + esc(f.id) + '.jpg" alt="" loading="lazy"><i>' + I.play + '</i></span>' +
            '<span class="fm-t"><b>' + esc(f.t) + '</b>' + esc(f.k) + '<small>' + dm(at(f.d)) + '</small></span></a></li>'; }).join('') + '</ul>' : '');
    }
    var R = RES.filter(function (r) { return S.team === 'all' || r.team === S.team; }), years = [];
    R.forEach(function (r) { var y = r.d.slice(0, 4); if (years.indexOf(y) < 0) years.push(y); });
    var more = (S.team === 'all' ? ['lions', 'lionesses'] : [S.team]).map(function (t) { return '<a href="' + site[t] + '">' + (S.team === 'all' ? NAT[t] : 'Earlier years') + '</a>'; }).join(' · ');
    return years.map(function (y) {
      return '<h2 class="yr">' + y + '</h2><ul class="rs">' + R.filter(function (r) { return r.d.slice(0, 4) === y; }).map(resRow).join('') + '</ul>';
    }).join('') + '<p class="rs-n">2025 and 2026, as fas.org.sg lists them. ' + (S.team === 'all' ? 'Earlier years: ' : '') + more + '</p>';
  }
  function panel() { return S.tab === 'results' ? results() : fixtures(); }

  // the bar: Home · Matches · Tickets (raised) · Teams · Shop. Teams and Shop have no screen yet.
  function bar() {
    var item = function (label, icon) { return '<button class="nav" data-nav="' + lower(label) + '">' + icon + label + '</button>'; };
    return '<a class="nav" href="index.html' + KEEP + '">' + I.home + 'Home</a>' +
      '<a class="nav on" href="' + esc(location.pathname.split('/').pop() || 'matches.html') + KEEP + '" data-nav="matches" aria-current="page">' + I.matches + 'Matches</a>' +
      '<a class="nav mid" href="tickets.html' + KEEP + '"><span class="orb">' + I.shop + '</span>Store</a>' +
      '<a class="nav" href="leagues.html' + KEEP + '" data-nav="leagues">' + I.trophy + 'Leagues</a>' +
      '<a class="nav" href="teams.html' + KEEP + '" data-nav="teams">' + I.teams + 'Teams</a>';
  }

  // ================= draw =================
  function put(sel, html) { var el = $(sel); if (el && el.innerHTML !== html) el.innerHTML = html; }
  function render() {
    put('#mx', hero() + '<section class="sheet"><i id="pin"></i><div class="tabs" id="tabs" role="tablist" aria-label="Fixtures or results">' + tabs() + '</div>' +
      '<div class="pn" id="pn" data-tab="' + S.tab + '">' + panel() + '</div></section>');
    put('#bar', bar());
  }
  function redraw() {
    put('#tabs', tabs());
    $('#pn').dataset.tab = S.tab;
    put('#pn', panel());
    var sh = $('.sheet'), top = sh.getBoundingClientRect().top;
    if (top < 0) window.scrollTo(0, window.scrollY + top);   // a new list starts at its top, under the tabs
  }

  var ACT = {
    team: function (el) {
      S.team = el.dataset.team;
      put('.pills', filter());
      document.querySelectorAll('.mh-ph').forEach(function (i) { var on = i.dataset.ph === S.team; i.classList.toggle('on', on); i.alt = on ? PH[S.team][2] : ''; });
      put('#mh-t', title());
      redraw();
      var b = $('[data-team="' + S.team + '"]'); if (b) b.focus();
    },
    tab: function (el) {
      S.tab = el.dataset.tab;
      redraw();
      var b = $('[data-tab="' + S.tab + '"]'); if (b) b.focus();
    },
    nav: function (el, e) {
      if (el.dataset.nav !== 'matches') return;   // already here: back to the top
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  };
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-team],[data-tab],[data-nav]');
    if (!el) return;
    for (var k in ACT) if (el.dataset[k] != null) { ACT[k](el, e); return; }
  });

  render();
  // the tabs stay at the top of the screen while a list scrolls; square their corners once they are there
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { $('#tabs').classList.toggle('stuck', !en[0].isIntersecting && en[0].boundingClientRect.top < 0); }).observe($('#pin'));
})();
