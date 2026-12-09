/* FAS supporters' app: the combined tab (option B, picked 7 December). One tab named "Store" with a three-part switch at the top,
   Tickets | Shop | Membership. Tickets is the side that opens; ?tab=shop and ?tab=member open the others. Nothing new is kept
   in the browser.
   The Membership side (8 December) is one scrolling page: a photograph card for each tier, then the tiers compared row by
   row. All of it is TOP.fanMember, a proposal; Join and Renew are for show: FAS's membership site (TOP.member.url) is its portal for clubs, not supporters.
   The Shop side is option A of the in-app shop (picked 8 December): the Store header, pill filters by the real groups, a tall
   photograph for each of this season's kits, product rows, and a product page that stays in the app. Buy opens the seller's
   own page in the app's website panel (#web, from nav.js); the app itself sells nothing.
   ?g=kits|champ|store a group · ?item=<id> a product · ?view=web with ?item, the seller's page (for captures).
   The bar is Home · Matches · this tab (raised) · Leagues · Teams; Leagues is leagues.html.
   ?at=2026-12-04T12:00 a match on sale · ?in=1 signed in · ?look=light Daylight · ?going= ?kids= ?checked= as tickets.js. */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search), app = document.getElementById('app');
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var A = '../assets/';
  // the look, the sign-in state and the pinned clock travel between screens; a product or a filter in the address does not
  var KEEP = (function () { var k = new URLSearchParams(location.search); ['item', 'view', 'g'].forEach(function (n) { k.delete(n); }); k = k.toString(); return k ? esc('?' + k) : ''; })();
  var load = function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  var save = function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var num = function (name, lo, hi) { return Math.max(lo, Math.min(hi, parseInt(q.get(name), 10) || 0)); };
  var calm = function () { return matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'; };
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
  function time(d) { var p = parts(d), h = +p.hour % 24, ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + (p.minute === '00' ? '' : '.' + p.minute) + ap; }
  function ko(m) { return at(m.date, m.time); }

  // ---- the match on sale: the next national-team match with a ticket link, as the website's tickets page finds it ----
  // (mock) a result already in the data does not take a match off sale while the pinned clock is still before its kick-off
  var NAT = { lions: 1, lionesses: 1 };
  var m = TOP.matches.filter(function (x) { return NAT[x.team] && x.tickets && (!x.score || ko(x) > now()) && ko(x).getTime() + 2 * 36e5 > now().getTime(); }).sort(function (a, b) { return ko(a) - ko(b); })[0];
  var k = m && ko(m), key = m ? m.date + '-' + m.a[0] : '', md = TOP.matchday, M = FASwho.mock(TOP.fanMember);
  var OPENS = 2 * 36e5;                 // check-in opens two hours before kick-off
  var WORD = ['no', 'one', 'two', 'three', 'four'];

  // ---- the state ----
  var S = {
    in: false, initial: 'N',            // the supporter's account: the website's key
    caps: window.FASwho && FASwho.caps != null ? FASwho.caps : 7,                            // the example supporter in the membership proposal (members.html)
    n: 0,                               // tickets the supporter says they bought for this match
    ci: null,                           // the check-in: {match, who: [ids], at}
    alerts: load('fas-tix-alert') || {},
    kids: q.has('kids') ? num('kids', 0, 4) : FASwho.fam().jr,   // the Junior cards bought in the join flow (who.js)
    people: [],                         // the cards on the account: the supporter, then the Junior Members
    picking: false,                     // the 1 to 6 row is showing
    sheet: false, sel: [],              // "Who is with you?" and who is ticked
    open: null,                         // the product showing in its sheet
    tab: q.get('tab') === 'shop' || q.has('item') ? 'shop' : q.get('tab') === 'member' ? 'member' : 'tickets',
    g: 'all',                           // the Shop side's filter: all, or one of the groups
    torn: false                         // true for the one render in which the stub tears
  };
  (function () {
    var a = load('fas-acct'), t = load('fas-tix'), c = load('fas-checkin');
    if (a && typeof a === 'object') { S.in = !!a.in; S.initial = FASwho.initial; }
    if (q.has('in')) S.in = q.get('in') !== '0';
    if (t && t.match === key && t.n >= 1 && t.n <= 6) S.n = Math.round(t.n);
    if (q.has('going')) S.n = num('going', 0, 6);
    if (c && c.match === key && Array.isArray(c.who)) S.ci = c;
    S.people = [{ id: 'me', name: FASwho.name, tier: M.tiers[FASwho.tier][0] }];
    if (FASwho.fam().ad) S.people.push({ id: 'a2', name: 'Second adult', tier: M.tiers[1][0], ad: 1, caps: 3 });
    for (var i = 1; i <= S.kids; i++) S.people.push({ id: 'c' + i, name: 'Junior ' + i, tier: M.tiers[2][0], jr: 1, caps: Math.max(0, 3 - i) });
    if (q.get('checked') === '1' && m && S.in) { S.n = S.n || 1; S.ci = { match: key, who: S.people.slice(0, S.n).map(function (p) { return p.id; }), at: now().toISOString() }; }
  })();

  var I = {
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16.5V11a6 6 0 0112 0v5.5l1.5 2h-15z"/><path d="M10 21h4"/></svg>',
    me: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20.5c1-4 4-5.5 7.5-5.5s6.5 1.5 7.5 5.5"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    ext: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 16L18 6M10 6h8v8"/></svg>',
    tick: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    out: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 16L17 7M9.500 7H17v7.500"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.500h8v5.500a4 4 0 01-8 0z"/><path d="M8 6.500H5v1a3 3 0 003 3M16 6.500h3v1a3 3 0 01-3 3M12 14v3.500M8.500 20h7M9.500 17.500h5"/></svg>',
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-6.5 8 6.5v8.5h-5.5V14h-5v5.5H4z"/></svg>',
    matches: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.500v4M15.500 3.500v4"/></svg>',
    ticket: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8.500a2 2 0 012-2h14a2 2 0 012 2v1.400a2.100 2.100 0 000 4.200v1.400a2 2 0 01-2 2H5a2 2 0 01-2-2v-1.400a2.100 2.100 0 000-4.200z"/><path d="M14.500 9.200v1.300M14.500 13.500v1.300"/></svg>',
    teams: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.500l7.500 2.500v6c0 4.300-3 7.300-7.500 8.800C7.500 19.300 4.500 16.300 4.500 12V6z"/></svg>',
    shop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.500 8.500h13l1 11.500h-15z"/><path d="M9 8.500V7a3 3 0 016 0v1.500"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.500 5.500L8 12l6.500 6.500"/></svg>',
    go: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>'
  };
  var flag = function (t) { return '<img class="fl" src="' + A + esc(t[2]) + '" alt="" width="160" height="107">'; };
  var lower = function (s) { return s.charAt(0).toLowerCase() + s.slice(1); };

  // ---- the products: [id, name, price, the photograph's focal point], as the website reads them ----
  // The groups are read from the names: this season's kits carry "26/27", the champions' jerseys "ASEAN Champions".
  // The kits are sold at TOP.shopKits (adidas), everything else at TOP.shop (FAS's official store on Shopee).
  var SEASON = /\b\d\d\/\d\d\b/, CHAMP = /ASEAN Champions/;
  // the shop a link belongs to, named from its own address
  function shopName(u) { var h = String(u).replace(/^https?:\/\/(www\.)?/, '').split(/[./]/)[0]; return h === 'adidas' ? 'adidas' : h.charAt(0).toUpperCase() + h.slice(1); }
  var P = (TOP.products || []).map(function (p, i) {
    var kit = SEASON.test(p[1]), u = kit ? TOP.shopKits : TOP.shop;
    return { i: i, id: p[0], name: p[1], price: /^\d/.test(String(p[2] || '')) ? '$' + p[2] : '', pos: p[3] || '50% 50%', img: A + 'shop/' + p[0] + '.jpg',
      kit: kit, champ: !kit && CHAMP.test(p[1]), url: u, shop: shopName(u), host: String(u).replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''),
      seller: kit ? shopName(u) : 'FAS’s official store on ' + shopName(u), season: kit ? p[1].match(SEASON)[0] : '' };
  });
  var KITS = P.filter(function (p) { return p.kit; }), CH = P.filter(function (p) { return p.champ; }), SHOPEE = P.filter(function (p) { return !p.kit; });
  var GROUPS = [];
  if (KITS.length) GROUPS.push({ k: 'kits', pill: KITS[0].season + ' kits', t: 'The ' + KITS[0].season + ' kits', list: KITS, unit: ['jersey', 'jerseys'] });
  if (CH.length) GROUPS.push({ k: 'champ', pill: 'Champions’ jerseys', t: 'ASEAN champions’ jerseys', list: CH, unit: ['jersey', 'jerseys'] });
  if (SHOPEE.length) GROUPS.push({ k: 'store', pill: 'Official store', t: 'The official store', list: SHOPEE, unit: ['item', 'items'] });
  if (GROUPS.some(function (g) { return g.k === q.get('g'); })) S.g = q.get('g');
  var find = function (k) { return P.filter(function (p) { return p.id === k; })[0] || null; };
  var groupOf = function (p) { return p.kit ? 'The ' + p.season + ' kits' : p.champ ? 'ASEAN champions’ jerseys' : 'The official store'; };
  var howMany = function (n, u) { return n + ' ' + u[n === 1 ? 0 : 1]; };
  // what each photograph shows (looked at, one by one)
  var ALT = { home: 'A model in the red home jersey, a ball under his arm', away: 'A model in the sky blue away jersey, a ball at his hip', third: 'A model in the black goalkeeper jersey',
    asean2012: 'Two supporters in the 2012 jersey beside a goal', asean2004: 'A man in the 2004 jersey on the pitch at the National Stadium', cap: 'Two caps, maroon and black, on a red railing', keychain: 'Seven small figures in a line on the grass' };
  function ph(p, pos) { return '<img src="' + esc(p.img) + '" style="object-position:' + esc(pos || p.pos) + '" alt="' + esc(ALT[p.id] || p.name) + '" loading="lazy">'; }

  // ================= the Shop side: the store front =================
  // a product card: the photograph on its pale ground, the price in bold, the name beneath
  var tagOf = function (p) { return p.kit ? p.season : p.champ ? 'Champions' : ''; };
  function card(p, tag) {
    return '<li class="pc"><button class="pc-o" data-item="' + esc(p.id) + '"><span class="pc-i">' + ph(p) + (tag ? '<span class="pc-tag">' + esc(tag) + '</span>' : '') + '</span>' +
      (p.price ? '<b>' + esc(p.price) + '</b>' : '') + '<span class="pc-n">' + esc(p.name) + '</span></button></li>';
  }
  function pills() {
    var b = function (k, t) { return '<button aria-pressed="' + (S.g === k) + '" data-g="' + k + '">' + esc(t) + '</button>'; };
    return '<div class="fp" role="group" aria-label="Show">' + b('all', 'All') + GROUPS.map(function (g) { return b(g.k, g.pill); }).join('') + '</div>';
  }
  // the lead: this season's kits, one tall photograph each, swiped sideways. It sits in the page's own flow, under the
  // header, the switch and the pills, so nothing lies over the model's face.
  function hero() {
    var L = KITS.length ? KITS : P.slice(0, 1);
    return '<section class="hr" aria-label="' + esc(groupOf(L[0])) + '"><ul class="hr-w" id="hr-w">' + L.map(function (p) {
      return '<li><img src="' + esc(p.img) + '" alt="' + esc(ALT[p.id] || '') + '"><div class="hr-t"><p class="hr-k">' + esc(groupOf(p)) + '</p><h2>' + esc(p.name) + '</h2>' +
        '<p class="hr-s">' + esc(p.price || '') + '</p><button class="btn wide" data-item="' + esc(p.id) + '">' + (p.kit || p.champ ? 'See the jersey' : 'See it') + '</button></div></li>';
    }).join('') + '</ul>' + (L.length > 1 ? '<p class="hr-d" aria-hidden="true">' + L.map(function (p, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('') + '</p>' : '') + '</section>';
  }
  // who sells: each seller named once, from the links in the data
  function soldBy() {
    var n = []; P.forEach(function (p) { var s = p.kit ? p.shop : 'FAS’s store on ' + p.shop; if (n.indexOf(s) < 0) n.push(s); });
    return 'Sold by ' + n.join(' and by ') + '. You pay on their page.';
  }
  function front() {
    var h = hero(), k = KITS, s = SHOPEE;
    if (s.length) h += '<section class="sec"><h2 class="gh">From the official store</h2><p class="gk">' + howMany(s.length, ['item', 'items']) + '</p>' +
      '<ul class="row hs">' + s.map(function (p) { return card(p, tagOf(p)); }).join('') + '</ul></section>';
    if (k.length > 1) h += '<button class="wt" data-g="kits"><img src="' + esc(k[1].img) + '" alt="' + esc(ALT[k[1].id] || '') + '" loading="lazy"><span><b>' + esc(groupOf(k[0])) + '</b><small>' + howMany(k.length, ['jersey', 'jerseys']) + ' at ' + esc(k[0].shop) + '</small></span>' + I.go + '</button>';
    return h;
  }
  function category(g) {
    return '<section class="cat"><h2 class="gh">' + esc(g.t) + '</h2><p class="gk">' + howMany(g.list.length, g.unit) + '</p>' +
      '<ul class="g2">' + g.list.map(function (p) { return card(p, g.k === 'store' ? tagOf(p) : ''); }).join('') + '</ul></section>';
  }
  // the header of the Shop side: the crest and the buttons where the Tickets side has them, with the tab's name between
  function storeTop() {
    return '<header class="top s-top"><a class="crest" href="../home.html" aria-label="Football Association of Singapore"><img src="' + A + 'fas-crest.png" alt="" width="48" height="48"></a>' +
      '<h1 class="s-h">Store</h1><span class="top-b"><a class="rb" href="alerts.html' + KEEP + '" aria-label="Alerts">' + I.bell + '</a>' +
      '<a class="rb' + (S.in ? ' me' : '') + '" href="me.html' + KEEP + '" aria-label="' + (S.in ? 'Your account' : 'Sign in') + '">' + (S.in ? esc(S.initial) : I.me) + '</a></span></header>';
  }
  function shop() {
    var g = GROUPS.filter(function (x) { return x.k === S.g; })[0];
    if (!P.length) return storeTop() + seg() + '<div role="tabpanel" aria-labelledby="seg-shop"><p class="tx-none">Nothing is listed yet.</p></div>';
    return storeTop() + seg() + '<div role="tabpanel" aria-labelledby="seg-shop">' + pills() + (g ? category(g) : front()) +
      '</div>';
  }

  // ================= the Membership side: the tiers as cards, then the tiers compared =================
  // Everything is TOP.fanMember, the proposal: the tiers, what each gives, the caps. Amounts FAS has not set stay in
  // [BRACKETS]. The adult cards carry FAS's own photographs; the Junior card is navy with the crest.
  var fill = function (s) { return esc(s).replace(/\[[^\]]+\]/g, function (x) { return '<span class="ph-f">' + x + '</span>'; }); };
  var gets = function (r, i) { return r[1].charAt(i) === '1'; };
  var MPH = [['img/lions-huddle-2.jpg', '50% 50%', 'The Lions in a huddle before kick-off, the stand full behind them', 100],
    ['img/lions-anthem.jpg', '42% 50%', 'The Lions lined up for the anthem behind the flag', 120]];   // the last figure enlarges the photograph from its top edge, so the players stand clear of the words above them
  // the first tier carries no price and no line of its own here: its line is the first thing it gives
  var MT = M.tiers.map(function (t, i) { return { i: i, name: t[0], price: i ? t[1] : '', line: i ? t[2] : (M.rows.filter(function (r) { return gets(r, 0); })[0] || [''])[0], ph: MPH[i] || null }; });
  // the tier the example supporter holds, as the card and rewards screens have it (level.js); nobody holds one signed out
  var HELD = S.in ? M.tiers[FASwho.tier][0] : '';
  var MSITE = { url: TOP.member.url, host: String(TOP.member.url).replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''), shop: 'FAS', img: A + 'fas-crest.png' };
  var an = function (n) { return (/^[AEIOU]/.test(n) ? 'an ' : 'a ') + n; };
  function joinBtn(t, cls) {
    var mine = t.name === HELD;
    return '<button class="btn ' + cls + '" data-join="' + t.i + '" aria-label="' + (mine ? 'Renew your membership' : 'Join as ' + esc(an(t.name))) + '">' + (mine ? 'Renew' : 'Join') + '</button>';
  }
  function tierCard(t) {
    var mine = t.name === HELD;
    return '<li><article class="tc' + (t.ph ? '' : ' navy') + (mine ? ' held' : '') + '" aria-label="' + esc(t.name) + '">' +
      (t.ph ? '<img class="tc-i" src="' + A + t.ph[0] + '" style="object-position:' + t.ph[1] + ';height:' + t.ph[3] + '%" alt="' + esc(t.ph[2]) + '">' : '<img class="tc-c" src="' + A + 'fas-crest.png" alt="">') +
      '<div class="tc-t">' + (mine ? '<em>Your tier</em>' : '') + '<h3>' + esc(t.name) + '</h3><p>' + esc(t.line) + '</p></div>' +
      '<div class="tc-f">' + (t.i ? '<b>' + fill(t.price) + '</b>' + joinBtn(t, '') : S.in ? '' : '<a class="btn" href="join.html' + KEEP + '">Sign up</a>') + '</div></article></li>';
  }
  function compare() {
    var short = function (t) { return t.name.replace(/ Member$/, ''); };
    return '<div class="cmp" role="table" aria-label="The tiers compared"><div class="cmp-h" role="row"><span role="columnheader">What you get</span>' + MT.map(function (t) {
      var mine = t.name === HELD;
      return '<span role="columnheader" class="' + (mine ? 'on' : '') + '" aria-label="' + esc(t.name) + (mine ? ', your tier' : '') + '">' + (mine ? '<em>Your tier</em>' : '') + '<b>' + esc(short(t)) + '</b><small>' + (t.i ? fill(t.price.split(' ')[0]) : '&nbsp;') + '</small></span>'; }).join('') + '</div>' +
      M.rows.map(function (r) {
        return '<div class="cmp-r" role="row"><span role="rowheader">' + esc(r[0]) + (r[2] ? '<small>' + fill(r[2]) + '</small>' : '') + '</span>' + MT.map(function (t) {
          var y = gets(r, t.i); return '<span role="cell" class="' + (t.name === HELD ? 'on' : '') + '" aria-label="' + (y ? 'Yes' : 'No') + '">' + (y ? I.tick : '<i></i>') + '</span>'; }).join('') + '</div>';
      }).join('') + '</div>';
  }
  function member() {
    var paid = MT.filter(function (t) { return t.i; });
    return storeTop() + seg() + '<div role="tabpanel" aria-labelledby="seg-member" class="mb">' +
      '<div class="mb-h"><h2>Membership</h2><p>Tickets before the public sale, member prices, a digital card, and a cap for every match you attend, home or away.</p></div>' +
      '<ul class="tcs">' + MT.map(tierCard).join('') + '</ul>' +
      '<section class="mb-c"><h2 class="gh">What each tier gives</h2>' + compare() + '</section>' +
      '<dl class="how"><div><dt>Caps</dt><dd>A cap for every match you attend, home or away. A cap to wear at ' + esc(M.caps.map(function (c) { return c[0]; }).join(', ').replace(/, (\d+)$/, ' and $1')) + ' caps.</dd></div>' +
      '<div><dt>Levels</dt><dd>What you do in the app adds up to levels, and each level unlocks a reward.</dd></div></dl>' +
      '<ul class="jn">' + paid.map(function (t) { return '<li><span><b>' + esc(t.name) + '</b><small>' + fill(t.price) + '</small></span>' + joinBtn(t, 'sky') + '</li>'; }).join('') +
        (M.family ? '<li><span><b>' + esc(M.family[0]) + '</b><small>' + fill(M.family[1]) + ' · ' + esc(M.family[2].charAt(0).toLowerCase() + M.family[2].slice(1)) + '</small></span><button class="btn sky" data-join="f" aria-label="Join as a family">Join</button></li>' : '') + '</ul>' +
      '<p class="quiet prop">This is a proposal, not yet agreed by FAS. The prices are proposed; they, the discounts and the dates are FAS’s to set.</p></div>';
  }

  // ================= a product: a page over the screen, inside the app =================
  // Only what the data holds: the photograph, the name, the price, the seller. Sizes, stock and delivery are the seller's.
  function product(p) {
    var more = P.filter(function (x) { return x.id !== p.id && x.kit === p.kit; });
    return '<article class="pp" role="dialog" aria-modal="true" aria-labelledby="pp-n"><div class="pp-top"><button class="rb" data-close aria-label="Back to the store">' + I.back + '</button></div>' +
      '<div class="pp-ph' + (p.kit ? '' : ' wide') + '"><img src="' + esc(p.img) + '" style="object-position:' + esc(p.kit ? '50% 20%' : p.pos) + '" alt="' + esc(ALT[p.id] || p.name) + '"></div>' +
      '<div class="pp-b"><p class="pp-k">' + esc(groupOf(p)) + '</p><h1 id="pp-n">' + esc(p.name) + '</h1>' + (p.price ? '<p class="pp-p">' + esc(p.price) + '</p>' : '') + '</div>' +
      '<ul class="pp-r"><li><span class="rk">Sold by</span><span class="rv">' + esc(p.seller) + '<small>' + esc(p.host) + '</small></span></li></ul>' +
      (more.length ? '<section class="sec"><h2 class="gh sm">' + (p.kit ? 'The other kits' : 'More from the store') + '</h2><ul class="row hs">' + more.map(function (x) { return card(x, tagOf(x)); }).join('') + '</ul></section>' : '') +
      '<div class="pp-foot"><button class="btn sky wide" data-buy="' + esc(p.id) + '">Buy at ' + esc(p.shop) + I.out + '</button>' +
      '<p class="quiet">Sizes, stock and delivery are on ' + esc(p.shop) + '’s page.</p></div></article>';
  }
  var from = null;
  function openItem(k, el2) {
    var p = find(k), el = $('#pd'); if (!p) return;
    if (el.hidden) from = el2 || null;
    S.open = p.id;
    el.innerHTML = product(p); el.hidden = false; el.scrollTop = 0;
    $('#tix').inert = true; $('#bar').inert = true; document.documentElement.classList.add('lock');
    $('.pp-top .rb').focus({ preventScroll: true });
  }
  function closeItem() {
    var el = $('#pd'); if (el.hidden) return;
    el.hidden = true; el.innerHTML = ''; S.open = null;
    $('#tix').inert = false; $('#bar').inert = false; document.documentElement.classList.remove('lock');
    if (from && document.contains(from)) from.focus({ preventScroll: true });
  }

  // ================= the seller's page, inside the app =================
  // The app's own website panel (#web, made by nav.js): its close button, Escape and the phone's back swipe shut it.
  // A page cannot tell from the inside whether another site has let itself be framed, so:
  //   - a seller known to refuse is not tried; the panel says the page opens in the browser, with a button that opens it;
  //   - any other seller is tried, with the same button under the page; if nothing has loaded after four seconds the
  //     panel changes to the same message. It is never a dead blank.
  // shopee.sg: answers with "Content-Security-Policy: frame-ancestors" naming only Shopee's own sites (read 8 December 2026).
  // adidas.com.sg: answers 403 to anything automated, so its rule could not be read; treated as refusing until it is
  // checked on a phone. A phone build opens both in the phone's in-app browser instead.
  // memberships.fas.org.sg: answers with "X-Frame-Options: SAMEORIGIN" and "frame-ancestors 'self'" (read 8 December 2026).
  var NOFRAME = /(^|\.)(shopee\.sg|adidas\.com\.sg|memberships\.fas\.org\.sg)$/, webTimer = 0, webFrom = null;
  function webNo(p) {
    return '<div class="wv-no"><img src="' + esc(p.img) + '" alt=""><h2>This page opens in your browser</h2>' +
      '<p>The page at ' + esc(p.shop) + ' cannot be shown inside the app here. It opens in a new tab, and the app stays as you left it.</p>' +
      '<a class="wv-go" href="' + esc(p.url) + '" target="_blank" rel="noopener">Open ' + esc(p.host.split('/')[0]) + I.out + '</a></div>';
  }
  function openWeb(p, opener) {
    var web = document.getElementById('web'); if (!web) { window.open(p.url, '_blank', 'noopener'); return; }
    if (NOFRAME.test(p.host.split('/')[0])) { window.open(p.url, '_blank', 'noopener'); return; }   // no panel to explain it: straight to the seller (Hafiz dislikes explaining)
    var host = p.host.split('/')[0], tryIt = !NOFRAME.test(host);
    clearTimeout(webTimer); webFrom = opener || null;
    web.innerHTML = '<header><button type="button" aria-label="Back to the app"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      '<b>' + esc(p.shop) + '<small>' + esc(p.host) + '</small></b></header>' +
      (tryIt ? '<iframe src="' + esc(p.url) + '" title="' + esc(p.shop) + '" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe>' +
        '<p class="wv-f">Page not showing? <a href="' + esc(p.url) + '" target="_blank" rel="noopener">Open it in your browser</a></p>' : webNo(p));
    web.dataset.seller = '1'; web.hidden = false; web.querySelector('button').focus();
    if (!tryIt) return;
    var fr = web.querySelector('iframe'), ok = false;
    fr.addEventListener('load', function () { ok = true; });
    webTimer = setTimeout(function () {
      if (ok || !document.contains(fr)) return;
      var f = web.querySelector('.wv-f'); if (f) f.remove();
      fr.insertAdjacentHTML('afterend', webNo(p)); fr.remove();
    }, 4000);
  }
  // nav.js shuts the panel; when it does, the Buy button has the focus again
  window.addEventListener('DOMContentLoaded', function () {
    var web = document.getElementById('web'); if (!web) return;
    new MutationObserver(function () {
      if (!web.hidden || !web.dataset.seller) return;
      delete web.dataset.seller; clearTimeout(webTimer);
      if (webFrom && document.contains(webFrom)) webFrom.focus({ preventScroll: true });
      webFrom = null;
    }).observe(web, { attributes: true, attributeFilter: ['hidden'] });
  });


  function open() { return !!m && now().getTime() >= k.getTime() - OPENS; }   // from two hours before kick-off until the match drops off
  function going() { return S.in && S.n > 0; }
  function isIn(id) { return !!S.ci && S.ci.who.indexOf(id) >= 0; }
  function who() { return S.people.filter(function (p) { return isIn(p.id); }); }
  function caps() { return S.caps + (isIn('me') ? 1 : 0); }
  function toGo() {
    var s = Math.floor((k - now()) / 1000); if (s <= 0) return 'Under way';
    var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), mi = Math.max(1, Math.floor(s % 3600 / 60));
    var pl = function (v, w) { return v + ' ' + w + (v === 1 ? '' : 's'); };
    return 'Kick-off in ' + (d ? pl(d, 'day') + (h ? ', ' + pl(h, 'hour') : '') : h ? pl(h, 'hour') + (mi > 1 ? ', ' + mi + ' min' : '') : mi + ' min');
  }

  // ================= the sections, top to bottom =================
  function header() {
    return '<header class="top"><a class="crest" href="../home.html" aria-label="Football Association of Singapore"><img src="' + A + 'fas-crest.png" alt="" width="48" height="48"></a>' +
      '<span class="top-b"><a class="rb" href="alerts.html' + KEEP + '" aria-label="Alerts">' + I.bell + '</a>' +
      '<a class="rb' + (S.in ? ' me' : '') + '" href="me.html' + KEEP + '" aria-label="' + (S.in ? 'Your account' : 'Sign in') + '">' + (S.in ? esc(S.initial) : I.me) + '</a></span></header>';
  }

  // the 1 to 6 row: under the ticket, or in the stub on matchday
  function picker() {
    return '<div class="pick" role="group" aria-label="How many tickets did you buy?"><p><b>How many tickets?</b><button class="lk" data-pick="x">Cancel</button></p><div>' +
      [1, 2, 3, 4, 5, 6].map(function (v) { return '<button data-n="' + v + '"' + (v === S.n ? ' class="on" aria-pressed="true"' : '') + '>' + v + '</button>'; }).join('') + '</div></div>';
  }

  // the stub: what it says depends on where the supporter is with this match
  function stub() {
    var opens = new Date(k.getTime() - OPENS), isOpen = open();
    var count = function (v, w) { return '<div class="st-n"><b' + (S.torn ? ' class="bump"' : '') + '>' + v + '</b>' + w + '</div>'; };
    var tk = '<a class="btn tkb' + (isOpen || S.ci ? ' line' : '') + '" href="' + esc(m.tickets) + '" target="_blank" rel="noopener">Open your tickets' + I.ext + '</a>';
    if (S.in && S.ci) {
      var W = who();
      return '<div class="st-go"><div><b>Checked in</b><span>' + (S.ci.at ? time(new Date(S.ci.at)) + ', ' : '') + esc(m.venue) + '</span></div>' + count(W.length, W.length === 1 ? 'cap' : 'caps') + '</div>' +
        '<ul class="st-w">' + W.map(function (p) { return '<li>' + I.tick + esc(p.name) + '</li>'; }).join('') + '</ul>' + tk +
        '<p class="st-q">' + (W.length === 1 ? 'Your cap is on the card below.' : 'A cap each, on the cards below.') + ' <button class="lk" data-undo>Undo check-in</button></p>';
    }
    if (going()) {
      var head = '<div class="st-go"><div><b>You’re going</b><span>' + toGo() + '</span></div>' + count(S.n, S.n === 1 ? 'ticket' : 'tickets') + '</div>';
      if (isOpen) return head + '<button class="btn tkb" data-ci>Check in at the ground</button>' + tk +
        '<p class="st-q">Show your tickets at the gate, then scan the code inside for your caps.</p>';
      return head + tk + '<p class="st-q">Your tickets stay with the ticket seller. Check-in opens here at ' + time(opens) + ' on ' + day(opens) + ', with a cap for ' + (S.n === 1 ? 'you' : 'each of you') + '.</p>';
    }
    if (S.in && isOpen) {   // matchday, signed in, has not said they are going: the stub leads to check-in
      return '<div class="st-go one"><div><b>Matchday</b><span>' + toGo() + '</span></div></div>' +
        (S.picking ? picker() : '<button class="btn tkb" data-pick="1">I’ve bought my tickets</button>') +
        '<a class="btn tkb line" href="../tickets.html">Buy tickets' + I.arrow + '</a>' +
        '<p class="st-q">Say how many tickets you have, then tick who is with you: a cap for each of you.</p>';
    }
    var f = md.facts[0][1].split('. ');
    if (m.adult && m.conc) f[0] = m.adult + ' adults, ' + m.conc + ' concession';   // this match's own prices, where it has them
    return '<div class="st-p"><b>' + esc(m.price || '') + '</b><span>' + esc(f[0]) + '.</span></div>' +
      '<a class="btn red" href="../tickets.html">Buy tickets' + I.arrow + '</a>' +
      '<p class="st-q">' + esc(f.slice(1).join('. ')) + '</p>';
  }

  // the photograph is the team's own (TOP.teams), so a Lions match shows the Lions (Hafiz, 9 December)
  var TPH = (m && TOP.teams.filter(function (t) { return t.id === m.team; })[0]) || { img: 'top/lionesses.jpg', pos: '50% 50%' };
  function ticket() {
    if (!m) return '<p class="tx-none">No national-team match is on sale at the moment.</p>';
    var isOpen = open(), sheets = going() && !S.ci ? S.n - 1 : 0, s = '';
    for (var j = sheets; j >= 1; j--) s += '<i style="--i:' + j + '"></i>';
    var tag = S.ci ? '' : S.in && isOpen ? '<span class="tag sky">Check-in is open</span>' : going() ? '' : '<span class="tag">On sale now</span>';
    return '<article class="tk' + (S.ci ? ' torn' : '') + (S.torn ? ' tearing' : '') + (isOpen && going() && !S.ci ? ' ready' : '') + '" style="--n:' + sheets + '" aria-label="' + esc(m.h[1] + ' v ' + m.a[1]) + '">' +
      (s ? '<span class="tk-stack" aria-hidden="true">' + s + '</span>' : '') +
      '<div class="tk-main"><div class="tk-ph"><img src="' + A + esc(TPH.img) + '" style="object-position:' + esc(TPH.pos) + '" alt="The ' + esc(m.label) + '">' + tag +
      '<div class="tk-t"><p>' + esc(m.label) + ' · ' + esc(m.comp) + '</p>' +
      '<h2><span>' + flag(m.h) + esc(m.h[1]) + '<i>v</i></span><span>' + flag(m.a) + esc(m.a[1]) + '</span></h2></div></div>' +
      '<dl class="tk-f"><div><dt>Date</dt><dd>' + day(k) + '</dd></div><div><dt>Kick-off</dt><dd>' + time(k) + '</dd></div><div><dt>Ground</dt><dd>' + esc(m.venue) + '</dd></div></dl></div>' +
      '<div class="tk-stub" id="stub">' + stub() + '</div></article>';
  }

  // under the ticket: the one quiet thing for this state
  function under() {
    if (!m) return '';
    if (!S.in) return '<p class="quiet un"><a href="join.html' + KEEP + '">Sign up</a> and the app remembers that you are going and checks you in at the ground.</p>';
    if (S.ci) return '';
    if (!S.n && open()) return '';   // the stub is asking
    if (S.picking) return picker();
    if (!S.n) return '<button class="btn ghost wide" data-pick="1">I’ve bought my tickets</button>' +
      '<p class="quiet un c">On the day, check in at the ground from two hours before kick-off.</p>';
    return '<p class="un lks"><button class="lk" data-pick="1">Change the number</button><button class="lk" data-n="0">I’m not going</button><a class="lk" href="../tickets.html">Buy more</a></p>';
  }

  // the cards: the supporter's, and a swipe away the Junior cards held on the same account
  function cardOf(p, i) {
    var kid = !!p.jr, held = i > 0, plus = isIn(p.id) ? '<em' + (S.torn ? ' class="bump"' : '') + '>+1 today</em>' : '';
    return '<article class="mc' + (kid ? ' jr' : '') + '" aria-label="' + esc(p.tier) + ' card, ' + esc(p.name) + '">' +
      '<img class="mc-w" src="' + A + 'fas-crest.png" alt="">' +
      '<span class="mc-t"><img src="' + A + 'fas-crest.png" alt="" width="40" height="40">' + esc(p.tier) + '</span>' +
      '<span class="mc-r"><span class="mc-id"><span class="mc-n">' + esc(p.name) + '</span><span class="mc-no">' + (held ? 'On ' + esc(FASwho.first) + '’s account' : 'No. ' + esc(FASwho.no || '000000')) + '</span></span>' +
      (held ? '<span class="mc-c">' + plus + '<b>' + (p.caps + (isIn(p.id) ? 1 : 0)) + '</b>caps</span>'
        : '<span class="mc-c">' + plus + '<b' + (S.torn && plus ? ' class="bump"' : '') + '>' + caps() + '</b>caps</span>') +
      '</span></article>';
  }
  function pagerLabel(i) {
    var ad = FASwho.fam().ad, n = S.people.length - 1;
    if (i === 0) return 'Your card · swipe for ' + (ad ? 'the ' + WORD[n] + ' other' + (n === 1 ? '' : 's') + ' on your account' : S.kids === 1 ? 'the Junior card' : 'the ' + WORD[S.kids] + ' Junior cards');
    return S.people[i] && S.people[i].ad ? 'The second adult' : 'Junior card ' + (i - ad) + ' of ' + S.kids;
  }
  function milestone() {
    var c = caps(), nx = M.caps.filter(function (x) { return x[0] > c; })[0];
    if (window.FASwho && !FASwho.tier) return '<div class="ms"><p><b>' + Math.max(0, 10 - c) + ' more to a year as a Member</b>Reach 10 caps in a year and the next 12 months are at no charge.</p>' +
      '<div class="cpb" role="img" aria-label="' + c + ' of 10 caps">' + [1,2,3,4,5,6,7,8,9,10].map(function (k) { return '<i' + (k <= c ? ' class="on"' : '') + '></i>'; }).join('') + '</div></div>';
    if (!nx) return '';
    return '<div class="ms"><p><b>' + (nx[0] - c) + ' more to ' + esc(lower(nx[1])) + '</b>' + esc(nx[2]) + '</p>' +
      '<ol aria-label="Caps">' + M.caps.map(function (x) { return '<li class="' + (x[0] <= c ? 'got' : x === nx ? 'nx' : '') + '"><i></i>' + x[0] + '</li>'; }).join('') + '</ol></div>';
  }
  function cards() {
    if (!S.in || S.people.length < 2) return '';   // your own card is a tap away on the account button (Hafiz, 9 December); the row is for the other cards on the account
    var P = S.people, many = P.length > 1;
    return '<section class="mine"><div class="sh"><h2>Your card' + (many ? 's' : '') + '</h2><a href="../members.html">Membership</a></div>' +
      '<div class="hs crow' + (many ? '' : ' one') + '" id="row"' + (many ? ' tabindex="0" aria-label="The cards on your account"' : '') + '>' + P.map(cardOf).join('') + '</div>' +
      (many ? '<div class="pg"><span class="pg-d">' + P.map(function (p, i) { return '<button data-go="' + i + '"' + (i === 0 ? ' class="on"' : '') + ' aria-label="' + esc(p.tier + ' card, ' + p.name) + '"><i></i></button>'; }).join('') + '</span><span id="pgl">' + pagerLabel(0) + '</span></div>' : '') +
      milestone() +
      '<p class="quiet more"><a href="card.html' + esc((function () { var q = new URLSearchParams(location.search), k = new URLSearchParams(); ['look', 'in', 'at'].forEach(function (n) { if (q.has(n)) k.set(n, q.get(n)); }); k = k.toString(); return k ? '?' + k : ''; })()) + '">Your card in full, with your level and rewards</a></p>' +
      '<p class="quiet note">' + esc(M.rows[2][0]) + '. The card' + (many ? 's are examples' : ' is an example') + ': membership is a proposal FAS has not approved.</p></section>';
  }

  function before() {
    if (!m || m.venue !== md.ground) return '';
    return '<section class="bf"><div class="sh"><h2>Before you go</h2></div><dl class="rows">' +
      '<div><dt>Getting there</dt><dd><span class="mrt">' + md.mrt.map(function (s) { return '<span><em style="background:' + esc(s[2]) + '">' + esc(s[1]) + '</em>' + esc(s[0]) + '</span>'; }).join('') + '</span>' + esc(md.address) + '</dd></div>' +
      md.facts.map(function (f) { return '<div><dt>' + esc(f[0]) + '</dt><dd>' + (f[2] ? '<a href="' + esc(f[2]) + '" target="_blank" rel="noopener">' + esc(f[1]) + '</a>' : esc(f[1])) + '</dd></div>'; }).join('') +
      (md.video ? '<div><dt>The ground</dt><dd><a href="' + esc(md.video[1]) + '" target="_blank" rel="noopener">' + esc(md.video[0]) + '</a>, a film on FAS TV</dd></div>' : '') +
      '</dl></section>';
  }

  // coming up: one switch for all of them, kept under each competition's name in fas-tix-alert
  function alertOn() { return TOP.ahead.length > 0 && TOP.ahead.every(function (a) { return S.alerts[a[1]]; }); }
  function alertNote() {
    return alertOn() ? 'Kept on this phone. ' + (S.in ? 'You will be told when tickets go on sale.' : 'Sign up to get the alert.')
      : 'Fixtures for these are still to be announced. Tickets for every home international are sold by the match organiser’s ticket seller.';
  }
  function ahead() {
    if (!TOP.ahead.length) return '';
    return '<section class="up"><div class="sh"><h2>Coming up</h2></div><ul class="rows">' +
      TOP.ahead.map(function (a) { return '<li><span class="up-d">' + esc(a[0]) + '</span><b>' + esc(a[1]) + '</b><span class="up-t">' + esc(a[2]) + '</span></li>'; }).join('') +
      '</ul><div class="up-a"><span id="up-l">Tell me when tickets go on sale</span><button class="sw" role="switch" aria-checked="' + alertOn() + '" aria-labelledby="up-l" data-alert><i></i></button></div>' +
      '<p class="quiet note" id="up-n" aria-live="polite">' + alertNote() + '</p></section>';
  }

  // the bar: Home · Matches · Store (raised, and where we are) · Competitions · Teams
  function bar() {
    return '<a class="nav" href="index.html' + KEEP + '" data-nav="home">' + I.home + 'Home</a>' +
      '<a class="nav" href="matches.html' + KEEP + '" data-nav="matches">' + I.matches + 'Matches</a>' +
      '<a class="nav mid on" href="' + esc(location.pathname.split('/').pop()) + KEEP + '" data-nav="store" aria-current="page"><span class="orb">' + I.shop + '</span>Store</a>' +
      '<a class="nav" href="leagues.html' + KEEP + '" data-nav="leagues">' + I.trophy + 'Leagues</a>' +
      '<a class="nav" href="teams.html' + KEEP + '" data-nav="teams">' + I.teams + 'Teams</a>';
  }

  // the switch: the three sides of the tab. A red dot on Tickets while a match is on sale.
  function seg() {
    var t = function (k, label) { return '<button role="tab" id="seg-' + k + '" aria-selected="' + (S.tab === k) + '" data-tab="' + k + '">' + label + (k === 'tickets' && m && S.tab !== k ? '<i aria-label="a match is on sale"></i>' : '') + '</button>'; };
    return '<div class="seg" role="tablist" aria-label="Tickets, shop or membership">' + t('tickets', 'Tickets') + t('shop', 'Shop') + t('member', 'Membership') + '</div>';
  }
  // check-in: who is with you
  function sheet() {
    var c = S.sel.length;
    // step two: the code FAS shows inside the ground (the big screen, the gates), new for every match; the phone's place is checked too
    if (S.scan) return '<div class="sh-bg" data-close></div><div class="sh-p" role="dialog" aria-modal="true" aria-labelledby="sh-h"><span class="sh-g" aria-hidden="true"></span>' +
      '<div class="sh-t"><h2 id="sh-h">' + (S.scan === 2 ? 'Code read' : 'Scan the code at the ground') + '</h2><button class="sh-x" data-close aria-label="Close">×</button></div>' +
      '<p class="quiet">' + (S.scan === 2 ? esc(m.h[1]) + ' v ' + esc(m.a[1]) + ' · ' + esc(m.venue) + '.' : 'It is on the big screen and at the gates. Point your camera at it.') + '</p>' +
      '<div class="scn' + (S.scan === 2 ? ' ok' : '') + '" aria-hidden="true"><i></i><i></i><i></i><i></i>' + (S.scan === 2 ? '<b>' + I.tick + '</b>' : '<span></span>') + '</div>' +
      '<p class="quiet sm">A new code for every match, and the app checks that your phone is at the ground.</p></div>';
    return '<div class="sh-bg" data-close></div><div class="sh-p" role="dialog" aria-modal="true" aria-labelledby="sh-h"><span class="sh-g" aria-hidden="true"></span>' +
      '<div class="sh-t"><h2 id="sh-h">Who is with you?</h2><button class="sh-x" data-close aria-label="Close">×</button></div>' +
      '<p class="quiet">' + esc(m.h[1]) + ' v ' + esc(m.a[1]) + ' · ' + esc(m.venue) + '. Everyone you tick gets a cap.</p>' +
      '<ul>' + S.people.map(function (p, i) { var on = S.sel.indexOf(p.id) >= 0; return '<li><button role="checkbox" aria-checked="' + on + '" data-who="' + p.id + '"><i>' + I.tick + '</i><b>' + esc(p.name) + '</b><span>' + (i ? esc(p.tier) : 'You · ' + esc(p.tier)) + '</span></button></li>'; }).join('') + '</ul>' +
      '<button class="btn wide go" data-tear' + (c ? '' : ' disabled') + '>' + (c ? 'Next: scan the code' : 'Tick who is here') + '</button>' +
      '<p class="quiet sm">Caps go to the members on your account' + (S.n > S.people.length ? '; you have ' + S.n + ' tickets' : '') + '. A cap each once the code is read.</p></div>';
  }

  // ================= draw =================
  function foot() { return '<p class="foot"><img src="' + A + 'fas-crest.png" alt="" width="28" height="28">Football Association of Singapore</p>'; }
  function put(sel, html) { var el = $(sel); if (el && el.innerHTML !== html) el.innerHTML = html; }
  function render() {
    var row = $('#row'), x = row ? row.scrollLeft : 0;
    put('#tix', S.tab === 'shop' ? shop() : S.tab === 'member' ? member() + foot() : header() + seg() + '<div role="tabpanel" aria-labelledby="seg-tickets">' + ticket() + '<div id="under">' + under() + '</div>' + cards() + before() + ahead() + '</div>' +
      foot());
    app.dataset.tab = S.tab;
    put('#bar', bar());
    row = $('#row');
    if (row) { row.scrollLeft = x; row.onscroll = onRow; onRow(); }
    var hw = $('#hr-w');   // the kits in the lead: the dots follow the swipe
    if (hw) hw.onscroll = function () { var n = Math.round(hw.scrollLeft / hw.clientWidth), d = document.querySelectorAll('.hr-d i'); for (var j = 0; j < d.length; j++) d[j].className = j === n ? 'on' : ''; };
    last = m ? stub() : '';
  }
  function current() { var row = $('#row'), c = row && row.children[1]; return c ? Math.round(row.scrollLeft / (c.offsetLeft - row.children[0].offsetLeft)) : 0; }
  function onRow() {
    var i = current(), d = document.querySelectorAll('.pg-d button');
    for (var j = 0; j < d.length; j++) d[j].classList.toggle('on', j === i);
    var l = $('#pgl'); if (l) l.textContent = pagerLabel(i);
  }
  var back = null;
  function drawSheet() {
    var el = $('#sheet');
    el.hidden = !S.sheet; el.innerHTML = S.sheet ? sheet() : '';
    document.body.classList.toggle('lock', S.sheet);
  }
  function openSheet() { S.scan = 0; clearTimeout(S.scanT);
    S.sel = S.people.slice(0, Math.max(1, S.n)).map(function (p) { return p.id; });
    back = document.activeElement; S.sheet = true; drawSheet();
    var f = $('.sh-x'); if (f) f.focus();
  }
  function closeSheet() { S.scan = 0; clearTimeout(S.scanT);
    S.sheet = false; drawSheet();
    if (back && back.focus && document.contains(back)) back.focus();
  }
  function intoView(el, room) {   // bring a control clear of the bar
    if (!el) return;
    var r = el.getBoundingClientRect();
    if (r.bottom > innerHeight - room) window.scrollTo({ top: scrollY + r.bottom - innerHeight + room + 10, behavior: calm() });
  }

  var ACT = {
    pick: function (el) {
      S.picking = el.dataset.pick === '1'; render();
      var f = $('.pick button[data-n]') || $('[data-pick]'); if (f) f.focus({ preventScroll: true });
      intoView($('.pick'), 120);
    },
    n: function (el) {
      var was = S.n;
      S.n = +el.dataset.n; S.picking = false;
      save('fas-tix', S.n ? { match: key, n: S.n } : null);
      render();
      if (!was && S.n && open()) openSheet();   // on matchday the number leads straight to check-in
    },
    ci: function () { openSheet(); },
    who: function (el) {
      var id = el.dataset.who, x = S.sel.indexOf(id);
      if (x >= 0) S.sel.splice(x, 1); else S.sel.push(id);
      drawSheet();
      var b = $('[data-who="' + id + '"]'); if (b) b.focus();
    },
    tear: function () {
      if (!S.sel.length) return;
      if (!S.scan) { S.scan = 1; drawSheet(); clearTimeout(S.scanT); S.scanT = setTimeout(function () { if (S.scan !== 1) return; S.scan = 2; drawSheet(); S.scanT = setTimeout(function () { if (S.scan === 2) ACT.tear(); }, 900); }, 1900); return; }
      S.scan = 0;
      S.ci = { match: key, who: S.sel.slice(), at: now().toISOString() }; save('fas-checkin', S.ci);
      closeSheet(); S.torn = true; render(); S.torn = false;
      var el = $('#stub'), r = el && el.getBoundingClientRect();
      if (r && (r.top < 70 || r.bottom > innerHeight - 110)) window.scrollTo({ top: scrollY + r.top - 260, behavior: calm() });
    },
    close: function () { if (S.open) closeItem(); else closeSheet(); },
    item: function (el) { openItem(el.dataset.item, el); },
    buy: function (el) { var p = find(el.dataset.buy); if (p) openWeb(p, el); },
    join: function (el) { var k = new URLSearchParams(location.search); ['item', 'view', 'g', 'tab'].forEach(function (n) { k.delete(n); }); k.set('tier', el.dataset.join); location.href = 'join.html?' + k.toString(); },   // for show: there is no supporters' membership to join yet
    g: function (el) {
      S.g = el.dataset.g; render(); window.scrollTo(0, 0);
      var b = $('.fp [aria-pressed=true]'); if (b) b.focus({ preventScroll: true });
    },
    tab: function (el) {
      if (S.tab === el.dataset.tab) return;
      S.tab = el.dataset.tab; S.g = 'all'; render(); window.scrollTo(0, 0);
      var u = new URL(location.href); if (S.tab !== 'tickets') u.searchParams.set('tab', S.tab); else u.searchParams.delete('tab');
      history.replaceState(history.state, '', u);
      var b = $('#seg-' + S.tab); if (b) b.focus({ preventScroll: true });
    },
    undo: function () { S.ci = null; save('fas-checkin', null); render(); },
    alert: function (el) {
      var on = !alertOn();
      TOP.ahead.forEach(function (a) { if (on) S.alerts[a[1]] = true; else delete S.alerts[a[1]]; });
      save('fas-tix-alert', S.alerts);
      el.setAttribute('aria-checked', on); put('#up-n', alertNote());
    },
    go: function (el) { var row = $('#row'), c = row.children[+el.dataset.go]; row.scrollTo({ left: c.offsetLeft - row.children[0].offsetLeft, behavior: calm() }); },
    nav: function (el, e) {
      if (el.dataset.nav === 'competitions') { e.preventDefault(); return; }   // nothing behind it yet
      if (el.dataset.nav !== 'store') return;   // already here: back to the top
      e.preventDefault(); window.scrollTo({ top: 0, behavior: calm() });
    }
  };
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-pick],[data-n],[data-ci],[data-who],[data-tear],[data-close],[data-undo],[data-alert],[data-go],[data-nav],[data-item],[data-tab],[data-buy],[data-g],[data-join]');
    if (!el) return;
    for (var a in ACT) if (el.dataset[a] != null) { ACT[a](el, e); return; }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && S.sheet) closeSheet();
    if (!S.open) return;
    if (e.key === 'Escape') closeItem();
    var web = document.getElementById('web');
    if (e.key === 'Tab' && !(web && !web.hidden)) {   // the product page keeps the focus while it is open
      var f = $('#pd').querySelectorAll('button,a[href]'), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });

  var last = '', wasOpen = open();
  render();
  // a product named in the address opens straight away; the address is then left clean, so going back does not reopen it
  (function () {
    var it = find(q.get('item')); if (!q.has('item') && !q.has('view') && !q.has('g')) return;
    var u = new URL(location.href); ['item', 'view', 'g'].forEach(function (n) { u.searchParams.delete(n); });
    if (S.tab === 'shop') u.searchParams.set('tab', 'shop');
    history.replaceState(history.state, '', u);
    if (!it) return;
    openItem(it.id);
    if (q.get('view') === 'web') window.addEventListener('DOMContentLoaded', function () { openWeb(it, $('[data-buy]')); });
  })();
  // the clock moves the stub on: the countdown each minute, and check-in opening two hours before kick-off
  setInterval(function () {
    if (!m || S.sheet || S.picking || S.open || S.tab !== 'tickets') return;
    var o = open();
    if (o !== wasOpen) { wasOpen = o; render(); return; }
    var h = stub(); if (h !== last) { last = h; put('#stub', h); }
  }, 15000);
})();
