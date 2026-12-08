/* FAS supporters' app: Home.
   Content is home-data.js (TOP), the same file the website reads; the account is the website's own (fas-acct).
   Nothing on screen is typed in here except labels.
   Shape: one IIFE, the state S, functions that return HTML strings, one render(), one click handler on data-*.
   ?at=2026-12-04T12:00 pins the clock · ?in=1 signed in · ?look=light Daylight. */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search), app = document.getElementById('app');
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var A = '../assets/';                 // the website's photographs, crest and flags
  var KEEP = esc(location.search);      // the look, the sign-in state and the pinned clock travel between screens
  var load = function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  var save = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  if (q.has('look') ? q.get('look') === 'light' : (function () { try { return localStorage.getItem('fas-look') === 'light'; } catch (e) { return false; } })()) app.dataset.look = 'light';   // the look chosen on the Me screen is kept on this phone (fas-look); ?look= overrides it

  // ---- the clock: Singapore time, as home.js keeps it. An old snapshot runs from Friday 4 December, noon. ----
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

  // ---- matches: the national teams, as the website's match band reads them ----
  var NAT = { lions: 1, lionesses: 1 };
  var nat = TOP.matches.filter(function (m) { return NAT[m.team]; });
  function upcoming() { var n = now(); return nat.filter(function (m) { return !m.score && ko(m).getTime() + 2 * 36e5 > n.getTime(); }).sort(function (a, b) { return ko(a) - ko(b); }); }
  function results() { return nat.filter(function (m) { return m.score; }).sort(function (a, b) { return ko(b) - ko(a); }); }
  var next = upcoming()[0], nextKey = next ? ko(next).toISOString().slice(0, 10) : ''   /* the website's key */;
  // the day before a match, or on the day: Home leads with that team's news
  function matchdayTeam() { if (!next) return ''; var t = ymd(now()); return t === next.date || t === ymd(new Date(ko(next).getTime() - 864e5)) ? next.team : ''; }

  // ---- the state ----
  var S = {
    team: 'all',                        // the filter under the header
    in: false, initial: 'N',            // the supporter's account: the website's key
    caps: 7,                            // the example supporter in the membership proposal (members.html)
    picks: load('fas-predict') || {},   // score predictions: the website's own store, so a pick made there shows here
    score: [1, 0]
  };
  (function () {
    var a = load('fas-acct');
    if (a && typeof a === 'object') { S.in = !!a.in; S.initial = 'N'; }
    if (q.has('in')) S.in = q.get('in') !== '0';
    var p = S.picks[nextKey];
    if (p && p.length === 2) S.score = [+p[0] || 0, +p[1] || 0];
  })();

  var I = {
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.2 5.3L10.5 3.1L13.5 3.1L13.8 5.3L15.4 6L17.2 4.7L19.3 6.8L18 8.6L18.7 10.2L20.9 10.5L20.9 13.5L18.7 13.8L18 15.4L19.3 17.2L17.2 19.3L15.4 18L13.8 18.7L13.5 20.9L10.5 20.9L10.2 18.7L8.6 18L6.8 19.3L4.7 17.2L6 15.4L5.3 13.8L3.1 13.5L3.1 10.500L5.3 10.2L6 8.6L4.7 6.8L6.8 4.7L8.6 6z"/><circle cx="12" cy="12" r="2.9"/></svg>',
    bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16.5V11a6 6 0 0112 0v5.5l1.5 2h-15z"/><path d="M10 21h4"/></svg>',
    me: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20.5c1-4 4-5.5 7.5-5.5s6.5 1.5 7.5 5.5"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    go: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    tick: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="f" d="M9 6.5v11l9-5.5z"/></svg>',
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-6.5 8 6.5v8.5h-5.5V14h-5v5.5H4z"/></svg>',
    matches: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.500v4M15.500 3.500v4"/></svg>',
    ticket: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8.500a2 2 0 012-2h14a2 2 0 012 2v1.400a2.100 2.100 0 000 4.2v1.400a2 2 0 01-2 2H5a2 2 0 01-2-2v-1.400a2.100 2.100 0 000-4.2z"/><path d="M14.500 9.2v1.3M14.500 13.500v1.3"/></svg>',
    teams: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.500l7.500 2.500v6c0 4.300-3 7.300-7.500 8.800C7.500 19.300 4.500 16.300 4.500 12V6z"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.500h8v5.500a4 4 0 01-8 0z"/><path d="M8 6.500H5v1a3 3 0 003 3M16 6.500h3v1a3 3 0 01-3 3M12 14v3.500M8.500 20h7M9.500 17.500h5"/></svg>',
    shop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.500 8.500h13l1 11.500h-15z"/><path d="M9 8.500V7a3 3 0 016 0v1.500"/></svg>'
  };
  var flag = function (t) { return '<img class="fl" src="' + A + esc(t[2]) + '" alt="" width="160" height="107">'; };
  var src = function (s) { return /^data:image\//.test(s) ? esc(s) : A + esc(s); };   // a picture posted from the dashboard is kept whole (fas-posts); the rest are files
  var photo = function (s, pos) { return '<img src="' + src(s) + '"' + (pos ? ' style="object-position:' + esc(pos) + '"' : '') + ' alt="" loading="lazy">'; };
  var lower = function (s) { return s.charAt(0).toLowerCase() + s.slice(1); };

  // ================= the sections, top to bottom =================
  var FILTERS = [['all', 'All'], ['lions', 'Lions'], ['lionesses', 'Lionesses'], ['age', 'Age groups']];
  var CAT = { lions: ['lions'], lionesses: ['lionesses'], age: ['youth'] };   // the filter, in the news desk's categories

  // the header floats on the reel: no bar until the page is scrolled (reel.js turns it solid)
  function header() {
    return '<header class="rl-top"><a class="rl-crest" href="../home.html" aria-label="Football Association of Singapore"><img src="' + A + 'fas-crest.png" alt="" width="48" height="48"></a>' +
      '<span class="rl-rbs"><a class="rl-rb" href="alerts.html' + KEEP + '" aria-label="Alerts">' + I.bell + '</a>' +
      '<a class="rl-rb" href="settings.html' + KEEP + '" aria-label="Settings">' + I.gear + '</a>' +
      '<a class="rl-rb' + (S.in ? ' me' : '') + '" href="me.html' + KEEP + '" aria-label="' + (S.in ? 'Your account' : 'Sign in') + '">' + (S.in ? esc(S.initial) : I.me) + '</a></span></header>';
  }

  function filter() {
    return '<div class="pills" role="tablist" aria-label="Team">' + FILTERS.map(function (f) {
      var on = f[0] === S.team;
      return '<button role="tab" data-team="' + f[0] + '" aria-selected="' + on + '"' + (on ? ' class="on"' : '') + '>' + f[1] + '</button>';
    }).join('') + '</div>';
  }

  // the team filter leads the page beneath the reel
  function top() { return '<section class="tp">' + filter() + '</section>'; }

  function countdown() {
    if (!next) return '';
    var s = Math.floor((ko(next) - now()) / 1000);
    if (s <= 0) return '<p class="rl-cdl">' + (s > -2 * 3600 ? 'Kick-off' : '') + '</p>';
    var v = [[Math.floor(s / 86400), 'days'], [Math.floor(s % 86400 / 3600), 'hours'], [Math.floor(s % 3600 / 60), 'min'], [s % 60, 'sec']];
    if (v[0][0] === 1) v[0][1] = 'day';
    return v.map(function (x) { return '<span><b>' + (x[0] < 10 ? '0' : '') + x[0] + '</b><i>' + x[1] + '</i></span>'; }).join('');
  }

  function account() { return ''; }   // the tickets-and-card row came off Home (Hafiz, 8 December); the card is on Me and in the Store

  function allPosts() {
    var saved = load('fas-posts');
    saved = Array.isArray(saved) ? saved.filter(function (p) { return p && p.id && p.dest && p.dest.app && typeof p.at === 'string' && typeof p.img === 'string'; }) : [];
    return saved.concat(TOP.posts || []);
  }
  // ---- Latest news: tall cards to swipe (option D, picked 7 December), then a list as Hafiz's reference has it ----
  // each picture's own shape, width over height, measured from the files in assets/
  var RATIO = { 'top/coaching.jpg': 1.33, 'home/spl-mw8.jpg': 1.5, 'home/icc.jpg': 1.78, 'home/rosnani.jpg': 1.78, 'home/gk.jpg': 1.33, 'home/u17.jpg': 1.5, 'home/spl-restart.jpg': 1.9,
    'home/squadlist.jpg': 1.5, 'home/icc-women.jpg': 1.5, 'home/aff-vp.jpg': 1.5, 'top/lions-brazil.jpg': 1.5, 'home/lions-training.jpg': 1.5, 'home/paraguay.jpg': 1.5, 'home/sgpvban.jpg': 1.44,
    'home/lions-pre.jpg': 1.5, 'social/full-time.jpg': .77, 'social/half-time.jpg': .81, 'social/starting-xi.jpg': .78, 'social/matchday.jpg': .79, 'social/training.jpg': 2.24,
    'social/sold-out.jpg': .78, 'social/fan-advisory.jpg': .97 };
  // a story's picture keeps the shape recorded with the story itself (TOP.stories: ['img', file, width / height])
  var lead = function (n) { var b = ((TOP.stories || {})[n.h] || []).filter(function (b) { return b[0] === 'img' && b[1] === n.img; })[0]; return b ? +b[2] : 0; };
  var ratio = function (n) { return RATIO[n.img] || lead(n) || (n.so ? .8 : 1.5); };
  // a picture whose shape is not recorded is measured once it has loaded; if that changes how it should sit, Home is drawn again
  var asked = {};
  function measure(n) {
    if (RATIO[n.img] || asked[n.img] || /^data:/.test(n.img)) return; asked[n.img] = 1;
    var was = whole(n), im = new Image();
    im.onload = function () { if (!im.naturalHeight) return; RATIO[n.img] = im.naturalWidth / im.naturalHeight; if (whole(n) !== was) render(); };
    im.src = A + n.img;
  }
  var clampR = function (r) { return Math.max(.8, Math.min(1.78, r)); };
  // a picture in a frame of shape f: it fills the frame when its own shape is within a seventh of it (a gentle trim at most);
  // otherwise it is shown whole, over a soft copy of itself
  function pic(n, f) {
    var fit = Math.abs(ratio(n) / f - 1) > .14, s = src(n.img);
    return '<span class="ph' + (fit ? ' fit' : '') + '" style="aspect-ratio:' + f + '">' + (fit ? '<img class="bk" src="' + s + '" alt="" aria-hidden="true" loading="lazy">' : '') +
      '<img src="' + s + '"' + (!fit && n.pos ? ' style="object-position:' + esc(n.pos) + '"' : '') + ' alt="" loading="lazy"></span>';
  }
  // stories and FAS's own posts in one list, newest first; a post comes first when the times tie. On a matchday that team's newest item leads.
  function feed() {
    var ok = function (x) { return S.team === 'all' || CAT[S.team].indexOf(x.cat) >= 0; };
    var st = TOP.news.filter(ok).slice(0, 8).map(function (n) { return { cat: n.cat, at: n.date, img: n.img, pos: n.pos, t: n.t, h: n.h, min: n.min }; });
    var po = allPosts().filter(ok).map(function (p) { return { so: 1, key: p.id || p.at, cat: p.cat, at: p.at, img: p.img, t: p.t }; });
    var F = po.concat(st).sort(function (x, y) { return x.at < y.at ? 1 : x.at > y.at ? -1 : 0; });
    var playing = matchdayTeam(), i = -1;
    if (playing) F.some(function (n, j) { if (n.cat === playing) { i = j; return true; } });
    if (i > 0) F.unshift(F.splice(i, 1)[0]);
    return F;
  }
  var stamp = function (n) { return new Date(n.at + ':00+08:00'); };
  var when = function (n) { return n.so ? day(stamp(n)) + ', ' + time(stamp(n)) : dm(at(n.at)); };
  var meta = function (n, long) { return '<span class="meta">' + esc(TOP.cats[n.cat] || 'FAS') + ' · ' + when(n) + (long && n.min ? ' · ' + esc(n.min) + ' min read' : '') + '</span>'; };
  // a post has no headline: its first sentence, in FAS's words, stands in; the whole post is in the sheet
  var head = function (n) { if (!n.so) return n.t; var m = String(n.t).match(/^[\s\S]*?[.!?…](?=\s|$)/); return (m ? m[0] : n.t).replace(/([^.])\.$/, '$1'); };
  var item = function (n, cls, inner) { return n.so ? '<button class="' + cls + '" data-post="' + esc(n.key) + '">' + inner + '</button>' : '<a class="' + cls + '" href="' + esc(n.h) + '">' + inner + '</a>'; };
  var SH = '<div class="sh"><h2>Latest news</h2><a href="../news.html">All news</a></div>', NONE = '<p class="none pad">No news in this group yet.</p>';
  // D, the tall cards: a sideways run of tall rounded cards, the next one showing at the right edge. The picture takes the
  // upper two thirds and fades into a solid base that carries the headline, the opening words, the label and a button.
  // A picture with lettering on it (a squad list, a matchday poster) is shown whole; only a plain photograph is trimmed.
  // FAS's posts are lettered graphics unless listed as plain; stories are plain unless listed as lettered. [THE DASHBOARD SHOULD HOLD THIS]
  var LETTERED = { 'home/squadlist.jpg': 1, 'home/sgpvban.jpg': 1, 'home/rosnani.jpg': 1 }, PLAIN = { 'social/training.jpg': 1 };
  function whole(n) { var r = ratio(n); return (n.so ? !PLAIN[n.img] : !!LETTERED[n.img]) || r < .85 || r > 1.55; }
  // the opening words: a story's first paragraph, or what a post says after its first sentence
  function opening(n) {
    if (n.so) return String(n.t).slice(String(n.t).indexOf(head(n)) + head(n).length).replace(/^[.\s]+/, '');
    var p = ((TOP.stories || {})[n.h] || []).filter(function (b) { return b[0] === 'p'; })[0];
    return p ? p[1].replace(/⟦([^|⟧]*)\|[^⟧]*⟧/g, '$1').replace(/^[A-Z][A-Z ]+, \d{1,2} [A-Z]+ \d{4}\s*[–—-]\s*/, '') : '';   // without the dateline
  }
  function news() {
    var ALL = feed(), F = ALL.slice(0, 6), M = ALL.slice(6, 11);
    return '<section class="news nd"><div class="sh"><h2>Latest news</h2></div>' + (F.length ? '<div class="nd-c">' + F.map(function (n) {
      measure(n);
      var w = whole(n), s = src(n.img);
      return item(n, 'nd-s' + (w ? ' g' : ''), '<span class="nd-p">' + (w ? '<img class="bk" src="' + s + '" alt="" aria-hidden="true">' : '<img src="' + s + '"' + (n.pos ? ' style="object-position:' + esc(n.pos) + '"' : '') + ' alt="">') + '</span>' +
        (w ? '<span class="nd-f"><img src="' + s + '" alt=""></span>' : '') +
        '<span class="nd-t"><b>' + esc(head(n)) + '</b><span class="nd-o">' + (esc(opening(n)) || '&nbsp;') + '</span>' + meta(n) + '<span class="nd-b">' + (n.so ? 'See the post' : 'Read') + '</span></span>');
    }).join('') + '<i class="nd-e" aria-hidden="true"></i></div>' : NONE) +
      '<div class="nd-f2">' + (F.length > 1 ? '<span class="nd-d" aria-hidden="true">' + F.map(function (n, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('') + '</span>' : '<span></span>') + '<a href="../news.html">All news' + I.arrow + '</a></div>' +
      (M.length ? '<div class="nl">' + M.map(function (n, i) {
        return item(n, i ? 'nl-r' : 'nl-b', pic(n, i ? 1 : clampR(ratio(n))) + '<span class="nl-t"><b>' + esc(head(n)) + '</b>' + meta(n, 1) + '</span>'); }).join('') + '</div>' : '') + '</section>';
  }
  document.addEventListener('scroll', function (e) {
    var c = e.target; if (!c.classList || !c.classList.contains('nd-c')) return;
    var s = c.querySelectorAll('.nd-s'), best = 0, d = document.querySelectorAll('.nd-d i');
    for (var i = 0; i < s.length; i++) if (Math.abs(s[i].offsetLeft - s[0].offsetLeft - c.scrollLeft) < Math.abs(s[best].offsetLeft - s[0].offsetLeft - c.scrollLeft)) best = i;
    for (var j = 0; j < d.length; j++) d[j].classList.toggle('on', j === best);
  }, true);

  function matchRow(m) {
    var k = ko(m), s = m.score, w = s ? (s[0] > s[1] ? 0 : s[1] > s[0] ? 1 : -1) : -1, ext = /^https?:/.test(m.url);
    return '<a class="mr" href="' + (s ? esc(ext ? m.url : '../' + m.url) : '../tickets.html') + '">' +
      '<span class="mr-w"><b>' + day(k) + '</b>' + esc(m.label) + '<br>' + esc(m.venue || '') + '</span>' +
      '<span class="mr-t">' + [m.h, m.a].map(function (t, i) { return '<span' + (s && w !== i && w !== -1 ? ' class="lo"' : '') + '>' + flag(t) + '<em>' + esc(t[1]) + '</em>' + (s ? '<b>' + esc(s[i]) + '</b>' : '') + '</span>'; }).join('') + '</span>' +
      (s ? '' : '<span class="mr-k"><b>' + time(k) + '</b><i>Tickets</i></span>') + '</a>';
  }

  // results and fixtures: the panel's own two headings introduce it
  function matches() {
    var ok = function (m) { return S.team === 'all' || m.team === S.team; };
    var up = upcoming().filter(ok), res = results().filter(ok);
    var ahead = TOP.ahead.filter(function (a) { return S.team === 'all' || a[2].toLowerCase() === S.team; });
    return '<section class="mt" aria-label="Results and fixtures"><div class="glass mt-p">' +
      (up.length || ahead.length ? '<h2>Coming up</h2>' + up.map(matchRow).join('') +
        (ahead.length ? '<ul class="ah">' + ahead.map(function (a) { return '<li><b>' + esc(a[0]) + '</b><span>' + esc(a[1]) + '</span><i>' + esc(a[2]) + '</i></li>'; }).join('') + '</ul>' : '') : '') +
      (res.length ? '<h2>Results</h2>' + res.map(matchRow).join('') : '') +
      (!up.length && !ahead.length && !res.length ? '<p class="none">No age-group fixtures or results are published here yet.</p>' : '') +
      '</div></section>';
  }

  function byTeam() { return news(); }   // Coming up and Results came off Home on 7 December (Hafiz); they live on Matches

  function predict() {
    if (!next) return '';
    var m = next, k = ko(m), done = !!S.picks[nextKey], sc = S.score;
    return '<h2 class="pr-h">Predict the score</h2>' +
      '<div class="glass pr' + (done ? ' done' : '') + '"><p class="meta">' + esc(m.label) + ' · ' + day(k) + ', ' + time(k) + '</p>' +
      '<div class="pr-s">' + [m.h, m.a].map(function (t, i) {
        return '<div class="pr-t"><span class="pr-n">' + flag(t) + esc(t[1]) + '</span><span class="st">' +
          '<button data-step="' + i + ',-1" aria-label="One fewer for ' + esc(t[1]) + '"' + (done || !sc[i] ? ' disabled' : '') + '>−</button><b aria-live="polite">' + sc[i] + '</b>' +
          '<button data-step="' + i + ',1" aria-label="One more for ' + esc(t[1]) + '"' + (done ? ' disabled' : '') + '>+</button></span></div>';
      }).join('') + '</div>' +
      (done ? '<p class="pr-ok">' + I.tick + '<span>Locked in: ' + esc(m.h[1]) + ' ' + sc[0] + '–' + sc[1] + ' ' + esc(m.a[1]) + '.</span><button class="lk" data-pick="change">Change</button></p>'
        : '<p class="pr-a"><button class="btn" data-pick="lock">Lock it in</button><span class="quiet">Exact score 3 points. Right result 1 point.</span></p>') +
      '</div>';
  }

  // FAS TV: the name sits on the newest film; the rest follow in a row
  function tv() {
    var V = TOP.videos.map(function (v) { var p = v[1].split(' | '); return { id: v[0], t: p[1] || p[0], k: p[1] ? p[0] : '', d: dm(at(v[2])) }; });
    if (!V.length) return '';
    var href = function (v) { return 'https://www.youtube.com/watch?v=' + esc(v.id); }, f = V[0];
    var meta = function (v) { return '<span class="meta">' + (v.k ? esc(v.k) + ' · ' : '') + v.d + '</span>'; };
    return '<section class="tv"><a class="v1" href="' + href(f) + '"><span class="v-i">' + photo('yt/' + f.id + '.jpg') + '<i>' + I.play + '</i></span>' +
      '<h2>FAS TV</h2><b>' + esc(f.t) + '</b>' + meta(f) + '</a>' +
      '<div class="hs">' + V.slice(1).map(function (v) { return '<a class="v" href="' + href(v) + '"><span class="v-i">' + photo('yt/' + v.id + '.jpg') + '<i>' + I.play + '</i></span><b>' + esc(v.t) + '</b>' + meta(v) + '</a>'; }).join('') +
      '<a class="v-all" href="' + esc(TOP.social[3][1]) + '"><span>All videos on YouTube</span>' + I.arrow + '</a></div></section>';
  }

  function shop() {
    var K = TOP.products.filter(function (p) { return /Jersey/.test(p[1]); });
    return '<section class="shop"><div class="sh"><h2>Official shop</h2><a href="../shop.html">All items</a></div><div class="hs">' +
      K.map(function (p) { return '<a class="k" href="../shop.html">' + photo('shop/' + p[0] + '.jpg', p[3]) + '<b>' + esc(p[1].replace(/^Singapore /, '')) + '</b><span class="meta">$' + esc(p[2]) + '</span></a>'; }).join('') +
      '</div></section>';
  }

  function involve() {
    var by = {}; TOP.involve.forEach(function (x) { by[x[0]] = x; });
    var L = [['Coach', '../coaching.html'], ['Referee', '../referees.html'], ['Play', by.Play && by.Play[2]]].filter(function (l) { return by[l[0]] && l[1]; });
    return '<section class="inv"><h2>Get involved</h2><div class="inv-l">' +
      L.map(function (l) { return '<a href="' + esc(l[1]) + '"><b>' + l[0] + '</b><span>' + esc(by[l[0]][1]) + '</span>' + I.go + '</a>'; }).join('') +
      '</div><p class="foot"><img src="' + A + 'fas-crest.png" alt="" width="28" height="28">Football Association of Singapore</p></section>';
  }

  function foot() { return '<section class="inv"><p class="foot"><img src="' + A + 'fas-crest.png" alt="" width="28" height="28">Football Association of Singapore</p></section>'; }

  // the bar: Home · Matches · Tickets (raised) · Teams · Shop. Matches, Teams and Shop have no screen yet.
  function bar() {
    var item = function (label, icon) { return '<button class="nav" data-nav="' + lower(label) + '">' + icon + label + '</button>'; };
    return '<a class="nav on" href="index.html' + KEEP + '" data-nav="home" aria-current="page">' + I.home + 'Home</a>' +
      '<a class="nav" href="matches.html' + KEEP + '" data-nav="matches">' + I.matches + 'Matches</a>' +
      '<a class="nav mid" href="tickets.html' + KEEP + '"><span class="orb">' + I.shop + '</span>Store</a>' +
      '<a class="nav" href="leagues.html' + KEEP + '" data-nav="leagues">' + I.trophy + 'Leagues</a>' +
      '<a class="nav" href="teams.html' + KEEP + '" data-nav="teams">' + I.teams + 'Teams</a>';
  }

  // a social post opens here, in the app: a sheet from the foot of the screen (Hafiz, 7 December)
  var X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>', lastPost = null;
  // a story written in the dashboard carries its words and photographs in order (blocks); the first photograph is already at the top
  var story = function (p) { if (!Array.isArray(p.blocks)) return ''; var B = p.blocks.slice(); if (B[0] && B[0][0] === 'img' && B[0][1] === p.img) B.shift();
    return B.map(function (b) { return b[0] === 'img' && /^data:image\//.test(b[1]) ? '<figure class="po-f"><img src="' + esc(b[1]) + '" alt="">' + (b[2] ? '<figcaption>' + esc(b[2]) + '</figcaption>' : '') + '</figure>' : b[0] === 'p' ? '<p class="po-p">' + esc(b[1]) + '</p>' : ''; }).join(''); };
  function openPost(key, from) {
    var p = allPosts().filter(function (x) { return (x.id || x.at) === key; })[0], el = $('#po'); if (!p) return;
    var d = new Date(p.at + ':00+08:00');
    lastPost = from || null;
    el.innerHTML = '<div class="po-bg" data-shut></div><section class="po-s" role="dialog" aria-modal="true" aria-label="Post">' +
      '<button class="rb po-x" data-shut aria-label="Close">' + X + '</button>' +
      '<img src="' + src(p.img) + '" alt="">' +
      '<div class="po-b"><span class="meta">' + esc(TOP.cats[p.cat] || 'FAS') + ' · ' + day(d) + ', ' + time(d) + '</span><p' + (p.blocks ? ' class="po-h"' : '') + '>' + esc(p.t) + '</p>' + story(p) + '</div></section>';
    el.hidden = false; $('#home').inert = true; $('#bar').inert = true; document.documentElement.classList.add('lock');
    requestAnimationFrame(function () { el.classList.add('in'); });
    $('.po-x').focus();
  }
  function shutPost() {
    var el = $('#po'); if (!el || el.hidden) return;
    el.classList.remove('in'); el.hidden = true; el.innerHTML = '';
    $('#home').inert = false; $('#bar').inert = false; document.documentElement.classList.remove('lock');
    if (lastPost && document.contains(lastPost)) lastPost.focus();
  }
  // a news story opens here too, as the app's own screen: its words and pictures are in news-data.js (TOP.stories), from
  // FAS's pages. Never the website in a frame (Hafiz, 7 December). "All news" is a list in the same screen.
  var lastRead = null, readY = 0;
  function rich(t) { return esc(t).replace(/⟦([^|⟧]*)\|([^⟧]*)⟧/g, function (m, w, h) { return '<a href="' + h + '" target="_blank" rel="noopener">' + w + '</a>'; }); }
  function nmeta(n) { return '<span class="meta">' + esc(TOP.cats[n.cat]) + ' · ' + day(at(n.date)) + (n.min ? ' · ' + esc(n.min) + ' min read' : '') + '</span>'; }
  function story(n) {
    var B = ((TOP.stories || {})[n.h] || []).slice(), hero = B.length && B[0][0] === 'img' ? B.shift() : null;
    return '<div class="st-i">' + (hero ? '<img src="' + A + esc(hero[1]) + '" alt="">' : photo(n.img, n.pos)) + '</div>' +
      '<article class="st-b">' + nmeta(n) + '<h1>' + esc(n.full || n.t) + '</h1>' +
      (B.length ? B.map(function (b) {
        return b[0] === 'p' ? '<p>' + rich(b[1]) + '</p>' : b[0] === 'h' ? '<h2>' + rich(b[1]) + '</h2>' : b[0] === 'q' ? '<blockquote>' + rich(b[1]) + '</blockquote>' :
          b[0] === 'img' ? '<img src="' + A + esc(b[1]) + '" alt="" loading="lazy" style="aspect-ratio:' + (+b[2] || 1.5) + '">' :
          b[0] === 'ul' ? '<ul>' + b[1].map(function (x) { return '<li>' + rich(x) + '</li>'; }).join('') + '</ul>' :
          b[0] === 't' ? '<div class="st-t"><table>' + b[1].map(function (r, i) { return '<tr>' + r.map(function (c) { return (i ? '<td>' : '<th>') + rich(c) + (i ? '</td>' : '</th>'); }).join('') + '</tr>'; }).join('') + '</table></div>' : '';
      }).join('') : '<p class="quiet">[STORY TEXT]</p>') + '</article>';
  }
  function allNews() {
    return '<div class="st-l"><h1>News</h1>' + TOP.news.map(function (n, i) {
      return '<button class="st-r" data-story="' + i + '">' + photo(n.img, n.pos) + '<span>' + nmeta(n) + '<b>' + esc(n.t) + '</b></span></button>'; }).join('') + '</div>';
  }
  function openRead(html, from, back) {
    var el = $('#rd'), was = !el.hidden;
    if (!was) lastRead = from || null;
    el.innerHTML = '<button class="rb st-x" ' + (back ? 'data-list aria-label="Back to all news"' : 'data-shut aria-label="Close"') + '>' + (back ? BACK : X) + '</button><div class="st-s">' + html + '</div>';
    el.hidden = false; $('#home').inert = true; $('#bar').inert = true; document.documentElement.classList.add('lock');
    requestAnimationFrame(function () { el.classList.add('in'); });
    el.querySelector('button').focus();
  }
  function shutRead() {
    var el = $('#rd'); if (!el || el.hidden) return false;
    el.classList.remove('in'); el.hidden = true; el.innerHTML = '';
    $('#home').inert = false; $('#bar').inert = false; document.documentElement.classList.remove('lock');
    if (lastRead && document.contains(lastRead)) lastRead.focus();
    return true;
  }
  // a link inside a story (a sign-up form, a ticket page) belongs to another service: it opens in a panel over the story,
  // with a close button back to the story and a way out to the browser if the service refuses to show in a panel
  function openOut(a) {
    var el = $('#ex'), u = new URL(a.href);
    el.innerHTML = '<header class="ex-h"><button class="rb" data-out aria-label="Close">' + X + '</button><b>' + esc(u.hostname.replace(/^www\./, '')) + '</b>' +
      '<a href="' + esc(u.href) + '" target="_blank" rel="noopener">Open in browser</a></header><p class="ex-w">Loading</p><iframe src="' + esc(u.href) + '" title="' + esc(a.textContent) + '" onload="this.style.background=\'#fff\'"></iframe>';
    el.hidden = false; requestAnimationFrame(function () { el.classList.add('in'); });
    el.querySelector('button').focus();
  }
  function shutOut() { var el = $('#ex'); if (!el || el.hidden) return false; el.classList.remove('in'); el.hidden = true; el.innerHTML = ''; return true; }
  var BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg>';
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { shutOut() || shutRead() || shutPost(); } });

  // ================= the stories reel: Home's top (option C, picked 8 December). reel.js moves it; reel.css dresses it =================
  // Slide 1, the lead story: the newest Lions or Lionesses story whose picture is a plain photograph, one that can fill
  // the screen (whole() says which pictures are lettered or the wrong shape). [THE DASHBOARD SHOULD HOLD THIS]
  // A picture whose shape is not recorded is measured first; one that will not load is passed over.
  var BAD = {}, sizing = {}, reelKey = null, reelT0 = Date.now(), reelLate = 0;
  function shaped(n) { return RATIO[n.img] || lead(n); }
  function size(n) {
    if (sizing[n.img]) return; sizing[n.img] = 1;
    var im = new Image();
    im.onload = function () { if (im.naturalHeight) RATIO[n.img] = im.naturalWidth / im.naturalHeight; else BAD[n.img] = 1; drawReel(); };
    im.onerror = function () { BAD[n.img] = 1; drawReel(); };
    im.src = A + n.img;
  }
  function leadStory() {
    var pick = null, wait = false;
    TOP.news.some(function (n) {
      if (!NAT[n.cat] || !n.img || BAD[n.img] || /^data:/.test(n.img)) return false;
      if (!shaped(n)) { wait = true; size(n); return false; }
      if (whole(n)) return false;
      pick = n; return true;
    });
    return { n: pick, wait: wait };
  }
  // each national team's photograph for a match slide. [THE DASHBOARD SHOULD HOLD THIS]  [file, where the subject sits, px to lift it clear of the words]
  var TEAMPH = { lionesses: ['top/lionesses.jpg', '50% 0', 40], lions: ['img/lions-huddle-2.jpg', '42% 50%', 0] };
  var rflag = function (t) { return '<img class="rl-fl" src="' + A + esc(t[2]) + '" alt="" width="160" height="107">'; };
  var rbtn = function (attrs, label, cls) { var a = /^href/.test(attrs); return '<' + (a ? 'a' : 'button type="button"') + ' class="rl-btn' + (cls ? ' ' + cls : '') + '" ' + attrs + '>' + label + I.arrow + '</' + (a ? 'a' : 'button') + '>'; };
  var and = function (extra) { var k = new URLSearchParams(); ['look', 'in', 'at'].forEach(function (x) { if (q.has(x)) k.set(x, q.get(x)); }); k = k.toString(); return esc('?' + extra + (k ? '&' + k : '')); };
  function slides(L) {
    var S2 = [], m, k;
    if (L) S2.push({ id: 's:' + L.h, name: 'Top story', ph: [L.img, L.pos], body:
      '<p class="rl-k">' + esc(TOP.cats[L.cat] || 'FAS') + ' · ' + dm(at(L.date)) + (L.min ? ' · ' + esc(L.min) + ' min read' : '') + '</p><h2 class="rl-h' + (L.t.length > 56 ? ' long' : '') + '">' + esc(L.t) + '</h2>' +
      '<p class="rl-act">' + rbtn('data-read="' + TOP.news.indexOf(L) + '"', 'Read') + '</p>' });
    if (next) { m = next; k = ko(m);
      S2.push({ id: 'n:' + nextKey, name: 'Next match', ph: TEAMPH[m.team], body:
        '<p class="rl-k">Next match · ' + esc(m.label) + ' · ' + esc(m.comp) + '</p>' +
        '<h2 class="rl-vs"><span data-fit>' + rflag(m.h) + esc(m.h[1]) + '<i>v</i></span><span data-fit>' + rflag(m.a) + esc(m.a[1]) + '</span></h2>' +
        '<p class="rl-w"><b>' + day(k) + ', ' + time(k) + '</b>' + (m.venue ? ' · ' + esc(m.venue) : '') + '</p>' +
        '<div class="rl-cd" id="cd" role="timer" aria-label="Time to kick-off">' + countdown() + '</div>' +
        '<p class="rl-act">' + rbtn('href="tickets.html' + KEEP + '"', 'Tickets', 'red') + (m.price ? '<span>' + esc(m.price) + '</span>' : '') + '</p>' });
    } else if ((m = results()[0])) { k = ko(m);
      // the way on from a result: FAS's report if the news desk has it, else FAS's own post from that night, else the match centre
      var rep = m.report ? TOP.news.map(function (n) { return n.h; }).indexOf(m.url) : -1;
      var po = allPosts().filter(function (p) { return p.cat === m.team && p.at.slice(0, 10) === m.date && new Date(p.at + ':00+08:00') > k; }).sort(function (a, b) { return a.at < b.at ? 1 : -1; })[0];
      S2.push({ id: 'r:' + m.date + m.team, name: 'Latest result', ph: TEAMPH[m.team], body:
        '<p class="rl-k">Latest result · ' + esc(m.label) + ' · ' + esc(m.comp) + '</p>' +
        '<h2 class="rl-vs rl-res">' + [m.h, m.a].map(function (t, i) { return '<span>' + rflag(t) + '<em data-fit>' + esc(t[1]) + '</em><b>' + esc(m.score[i]) + '</b></span>'; }).join('') + '</h2>' +
        '<p class="rl-w"><b>' + day(k) + '</b>' + (m.venue ? ' · ' + esc(m.venue) : '') + '</p>' +
        '<p class="rl-act">' + (rep >= 0 ? rbtn('data-read="' + rep + '"', 'Read the report') : po ? rbtn('data-post="' + esc(po.id || po.at) + '"', 'See the post') : rbtn('href="matches.html' + KEEP + '"', 'Match centre')) + '</p>' });
    }
    var kit = TOP.products.filter(function (p) { return p[0] === 'home'; })[0];
    if (kit) S2.push({ id: 'k:' + kit[1] + kit[2], name: 'The home jersey', ph: ['shop/home.jpg', '50% 0'], body:
      '<p class="rl-k">Official shop</p><h2 class="rl-h">' + esc(kit[1]) + '</h2><p class="rl-w"><b>$' + esc(kit[2]) + '</b></p>' +
      '<p class="rl-act">' + rbtn('href="tickets.html' + and('tab=shop&item=home') + '"', 'See the jersey') + '</p>' });
    // membership is a proposal: the tier's name and price are read from the data, so a price put there shows here by itself
    var FM = TOP.fanMember || {}, tier = (FM.tiers || [])[1], row = (FM.rows || []).filter(function (r) { return /cap/i.test(r[0]); })[0] || (FM.rows || [])[0];
    if (tier && row) S2.push({ id: 'm:' + tier.join('|') + row[0], name: 'Membership', ph: ['img/lions-anthem.jpg', '46% 50%'], body:
      '<p class="rl-k">Membership</p><h2 class="rl-h">' + esc(row[0]) + '</h2><p class="rl-w"><b>' + esc(tier[0]) + '</b> · ' + esc(tier[1]) + '</p>' +
      '<p class="rl-act">' + rbtn('href="tickets.html' + and('tab=member') + '"', 'See membership') + '</p>' });
    return S2.filter(function (s) { return s.ph && s.ph[0]; });
  }
  function drawReel() {
    var el = $('#reel'); if (!el) return;
    var L = leadStory();
    // a lead picture still being measured: the reel's place is kept (reel.css) and it is drawn as soon as the shape is known
    if (L.wait && reelKey === null && Date.now() - reelT0 < 1500) { if (!reelLate) reelLate = setTimeout(drawReel, 1500 - (Date.now() - reelT0)); return; }
    var S2 = slides(L.n), key = (S.in ? S.initial : '') + '|' + S2.map(function (s) { return s.id; }).join('|');
    if (key === reelKey) return; reelKey = key;
    el.classList.toggle('none', !S2.length);
    el.innerHTML = header() + (S2.length ? '<section class="rl" role="region" aria-roledescription="carousel" aria-label="Stories"' + (S2.length > 1 ? ' tabindex="0"' : '') + '>' +
      (S2.length > 1 ? '<div class="rl-bars" aria-hidden="true">' + S2.map(function () { return '<i><b></b></i>'; }).join('') + '</div>' : '') +
      S2.map(function (s, i) {
        return '<div class="rl-s' + (i ? '' : ' on') + '" role="group" aria-roledescription="slide" aria-label="' + (i + 1) + ' of ' + S2.length + ': ' + s.name + '"' + (i ? ' inert' : '') + '>' +
          '<div class="rl-pic"' + (s.ph[2] ? ' style="--lift:' + (+s.ph[2]) + 'px"' : '') + '><img class="rl-ph" src="' + src(s.ph[0]) + '" style="object-position:' + esc(s.ph[1] || '50% 50%') + '" alt=""' + (i ? '' : ' fetchpriority="high"') + '></div>' +
          '<i class="rl-scrim"></i><div class="rl-body">' + s.body + '</div></div>'; }).join('') + '</section>' : '');
    if (window.FASReel) FASReel.mount(el);
  }

  // ================= draw =================
  function put(sel, html) { var el = $(sel); if (el && el.innerHTML !== html) el.innerHTML = html; }
  function render() {
    put('#home', top() + account() + '<div id="by-team">' + byTeam() + '</div><section class="pred" id="predict">' + predict() + '</section>' + tv() + shop() + foot());   // Get involved came off Home on 7 December (Hafiz): it only led to the website
    put('#bar', bar());
    drawReel();
  }

  var ACT = {
    team: function (el) {
      S.team = el.dataset.team;
      put('.pills', filter().replace(/^<div[^>]*>|<\/div>$/g, ''));
      put('#by-team', byTeam());
      var b = $('[data-team="' + S.team + '"]'); if (b) b.focus();
    },
    step: function (el) {
      var x = el.dataset.step.split(','), i = +x[0];
      S.score[i] = Math.max(0, Math.min(15, S.score[i] + +x[1]));
      put('#predict', predict());
      var b = $('[data-step="' + el.dataset.step + '"]'); if (b && !b.disabled) b.focus();
    },
    pick: function (el) {
      if (el.dataset.pick === 'lock') S.picks[nextKey] = S.score.slice(); else delete S.picks[nextKey];
      save('fas-predict', S.picks);
      put('#predict', predict());
    },
    post: function (el) { openPost(el.dataset.post, el); },
    read: function (el) { var n = TOP.news[+el.dataset.read]; if (n) openRead(story(n), el); },
    shut: function () { shutRead() || shutPost(); },
    out: function () { shutOut(); },
    story: function (el) { readY = $('.st-s').scrollTop; openRead(story(TOP.news[+el.dataset.story]), null, true); },
    list: function () { openRead(allNews()); $('.st-s').scrollTop = readY; },
    nav: function (el, e) {
      if (el.dataset.nav !== 'home') return;   // already here: back to the top
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  };
  document.addEventListener('click', function (e) {
    var out = e.target.closest('.st-b a');
    if (out) { e.preventDefault(); openOut(out); return; }
    var link = e.target.closest('.news a');
    if (link) {
      e.preventDefault();
      var hit = TOP.news.filter(function (n) { return n.h === link.getAttribute('href'); })[0];
      openRead(hit ? story(hit) : allNews(), link); return;
    }
    var el = e.target.closest('[data-team],[data-step],[data-pick],[data-nav],[data-post],[data-read],[data-shut],[data-story],[data-list],[data-out]');
    if (!el) return;
    for (var k in ACT) if (el.dataset[k] != null) { ACT[k](el, e); return; }
  });

  render();
  // an alert links straight to its story or post; Rewards links straight to the score predictor
  (function () { var h = decodeURIComponent(location.hash.slice(1)), n;
    if (h.indexOf('story-') === 0 && (n = TOP.news[+h.slice(6)])) openRead(story(n));
    else if (h.indexOf('post-') === 0) openPost(h.slice(5));
    else if (h === 'predict') { n = function () { $('#predict').scrollIntoView(); }; n(); window.addEventListener('load', n); }
    if (h) history.replaceState(null, '', location.pathname + location.search); })();
  setInterval(function () { put('#cd', countdown()); }, 1000);
})();
