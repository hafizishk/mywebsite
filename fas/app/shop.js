/* FAS supporters' app: Shop (option A, picked 4 December; after the Scotland app's shop screen, and this app's Matches and Teams).
   The newest kit (the first product in the data) fills the top: its photograph, its name, its price and one Buy pill.
   A sheet rises over the photograph with the 26/27 kits as a row of tall tiles, then the rest two to a row.
   A tapped product opens a bottom sheet with the larger photograph and the Buy button.
   Content is TOP.products in home-data.js, the list the website's shop page reads. The app does not sell:
   Buy goes where the website sends it, the 26/27 kits to TOP.shopKits and everything else to TOP.shop.
   The data holds no categories, sizes or stock, so there are no filters; the groups come from the product names alone.
   ?item=<id or index> opens a product · ?in=1 signed in · ?look=light Daylight · ?at= is carried to the other screens. */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search), app = document.getElementById('app');
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var A = '../assets/';
  var KEEP = (function () { var k = new URLSearchParams(); ['look', 'in', 'at'].forEach(function (n) { if (q.has(n)) k.set(n, q.get(n)); }); return k.toString(); })();
  var keep = function () { return KEEP ? '?' + esc(KEEP) : ''; };
  var load = function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  if (q.has('look') ? q.get('look') === 'light' : (function () { try { return localStorage.getItem('fas-look') === 'light'; } catch (e) { return false; } })()) app.dataset.look = 'light';   // the look chosen on the Me screen is kept on this phone (fas-look); ?look= overrides it

  var S = { in: false, initial: 'S', open: null };
  (function () {
    var a = load('fas-acct');
    if (a && typeof a === 'object') { S.in = !!a.in; S.initial = String(a.initial || 'S').slice(0, 1); }
    if (q.has('in')) S.in = q.get('in') !== '0';
  })();

  // ---- the products: [id, name, price, the photograph's focal point], as the website reads them ----
  // The groups are read from the names: this season's kits carry "26/27", the champions' jerseys "ASEAN Champions".
  var SEASON = /\b\d\d\/\d\d\b/, CHAMP = /ASEAN Champions/;
  // the shop a link belongs to, named from its own address
  function shopName(u) { var h = String(u).replace(/^https?:\/\/(www\.)?/, '').split(/[./]/)[0]; return h === 'adidas' ? 'adidas' : h.charAt(0).toUpperCase() + h.slice(1); }
  var P = (TOP.products || []).map(function (p, i) {
    var kit = SEASON.test(p[1]), u = kit ? TOP.shopKits : TOP.shop;
    return { i: i, id: p[0], name: p[1], price: /^\d/.test(String(p[2] || '')) ? '$' + p[2] : '', pos: p[3] || '50% 50%', img: A + 'shop/' + p[0] + '.jpg',
      kit: kit, champ: !kit && CHAMP.test(p[1]), url: u, shop: shopName(u), season: kit ? p[1].match(SEASON)[0] : '' };
  });
  var KITS = P.filter(function (p) { return p.kit; }), CH = P.filter(function (p) { return p.champ; }), REST = P.filter(function (p) { return !p.kit && !p.champ; });
  var find = function (k) { return P.filter(function (p) { return p.id === k || String(p.i) === String(k); })[0] || null; };
  // what each photograph shows (looked at, one by one)
  var ALT = { home: 'A model in the red home jersey, a ball under his arm', away: 'A model in the sky blue away jersey, a ball at his hip', third: 'A model in the black goalkeeper jersey',
    asean2012: 'Two supporters in the 2012 jersey beside a goal', asean2004: 'A man in the 2004 jersey on the pitch at the National Stadium', cap: 'Two caps, maroon and black, on a red railing', keychain: 'Seven small figures in a line on the grass' };

  var I = {
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16.5V11a6 6 0 0112 0v5.5l1.5 2h-15z"/><path d="M10 21h4"/></svg>',
    me: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20.5c1-4 4-5.5 7.5-5.5s6.500 1.500 7.500 5.500"/></svg>',
    out: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 16L17 7M9.500 7H17v7.500"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/></svg>',
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-6.5 8 6.5v8.5h-5.5V14h-5v5.5H4z"/></svg>',
    matches: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4"/></svg>',
    ticket: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8.500a2 2 0 012-2h14a2 2 0 012 2v1.400a2.100 2.100 0 000 4.200v1.400a2 2 0 01-2 2H5a2 2 0 01-2-2v-1.400a2.100 2.100 0 000-4.200z"/><path d="M14.500 9.200v1.300M14.500 13.500v1.300"/></svg>',
    teams: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.500l7.500 2.500v6c0 4.300-3 7.300-7.500 8.800C7.500 19.300 4.500 16.300 4.500 12V6z"/></svg>',
    shop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.500 8.500h13l1 11.500h-15z"/><path d="M9 8.500V7a3 3 0 016 0v1.500"/></svg>'
  };
  var buy = function (p, cls, short) { return '<a class="btn ' + cls + '" href="' + esc(p.url) + '" target="_blank" rel="noopener"' + (short ? ' aria-label="Buy at ' + esc(p.shop) + ', opens the shop"' : '') + '>' + (short ? 'Buy' : 'Buy at ' + esc(p.shop)) + I.out + '</a>'; };

  // ================= the lead: the first product in the data =================
  function header() {
    return '<header class="top"><a class="crest" href="../home.html" aria-label="Football Association of Singapore"><img src="' + A + 'fas-crest.png" alt="" width="48" height="48"></a>' +
      '<span class="top-b"><a class="rb" href="alerts.html' + keep() + '" aria-label="Alerts">' + I.bell + '</a>' +
      '<a class="rb' + (S.in ? ' me' : '') + '" href="me.html' + keep(1) + '" aria-label="' + (S.in ? 'Your account' : 'Sign in') + '">' + (S.in ? esc(S.initial) : I.me) + '</a></span></header>';
  }
  function lead() {
    var p = P[0];
    if (!p) return '<section class="ld none">' + header() + '<div class="ld-t"><p class="ld-k">Shop</p><h1>Nothing is listed yet</h1></div></section>';
    return '<section class="ld"><button class="ld-ph" data-item="' + esc(p.id) + '" aria-label="' + esc(p.name) + ', more"><img src="' + esc(p.img) + '" alt="' + esc(ALT[p.id] || '') + '" width="1100" height="1100"></button>' + header() +
      '<div class="ld-t"><p class="ld-k">Shop</p><h1>' + esc(p.name) + '</h1>' +
      '<div class="ld-r">' + (p.price ? '<b>' + esc(p.price) + '</b>' : '<b></b>') + buy(p, 'sky', 1) + '</div></div></section>';
  }

  // ================= the sheet =================
  function tile(p, cls) {
    return '<li><button class="pt ' + cls + '" data-item="' + esc(p.id) + '"><span class="pt-i"><img src="' + esc(p.img) + '" style="object-position:' + esc(cls === 'tall' ? '50% 50%' : p.pos) + '" alt="' + esc(ALT[p.id] || '') + '" loading="lazy"></span>' +
      '<b>' + esc(p.name) + '</b>' + (p.price ? '<small>' + esc(p.price) + '</small>' : '') + '</button></li>';
  }
  var head = function (t, n, where) { return '<h2 class="gh">' + t + '</h2><p class="gk">' + n + (where ? ' · sold at ' + esc(where) : '') + '</p>'; };
  var count = function (n, one, many) { return n + ' ' + (n === 1 ? one : many); };
  function sheet() {
    if (!P.length) return '';
    var h = '';
    if (KITS.length) h += '<section class="g first">' + head('The ' + esc(KITS[0].season) + ' kits', count(KITS.length, 'jersey', 'jerseys'), KITS[0].shop) + '<ul class="kr hs">' + KITS.map(function (p) { return tile(p, 'tall'); }).join('') + '</ul></section>';
    if (CH.length) h += '<section class="g">' + head('ASEAN champions’ jerseys', count(CH.length, 'jersey', 'jerseys'), CH[0].shop) + '<ul class="gr">' + CH.map(function (p) { return tile(p, 'port'); }).join('') + '</ul></section>';
    if (REST.length) h += '<section class="g">' + head(CH.length || KITS.length ? 'More from the store' : 'From the store', count(REST.length, 'item', 'items'), REST[0].shop) + '<ul class="gr">' + REST.map(function (p) { return tile(p, 'land'); }).join('') + '</ul></section>';
    // the membership proposal: one line, and only if it gives members something at the store
    var m = ((TOP.fanMember || {}).rows || []).filter(function (r) { return /store|shop/i.test(r[0]); })[0];
    h += '<div class="ft"><a class="btn line" href="' + esc(TOP.shop) + '" target="_blank" rel="noopener">Visit the official store on ' + esc(shopName(TOP.shop)) + I.out + '</a>' +
      '<p class="quiet">The app does not sell. Buy opens the shop’s own page, where sizes, stock and delivery are shown.</p>' +
      (m ? '<p class="quiet">Proposed, not yet approved by FAS: ' + esc(m[0].charAt(0).toLowerCase() + m[0].slice(1)) + (m[2] ? ' ' + esc(m[2]) : '') + '.</p>' : '') + '</div>';
    return '<section class="sheet">' + h + '</section>';
  }

  // ================= a product: a sheet from the foot of the screen =================
  function product(p) {
    return '<div class="pd-bg" data-close></div><section class="pd-s" role="dialog" aria-modal="true" aria-labelledby="pd-n">' +
      '<button class="rb pd-x" data-close aria-label="Close">' + I.x + '</button>' +
      '<div class="pd-i' + (p.kit ? ' sq' : '') + '"><img src="' + esc(p.img) + '" alt="' + esc(ALT[p.id] || p.name) + '"></div>' +
      '<div class="pd-b"><p class="pd-k">' + (p.kit ? 'The ' + esc(p.season) + ' kits' : p.champ ? 'ASEAN champions’ jerseys' : 'The official store') + '</p><h2 id="pd-n">' + esc(p.name) + '</h2>' +
      (p.price ? '<p class="pd-p">' + esc(p.price) + '</p>' : '') + buy(p, 'sky wide') +
      '<p class="quiet">Opens ' + esc(p.shop) + ', outside the app. Sizes, stock and delivery are shown there.</p></div></section>';
  }
  var last = null;
  function openItem(k, from) {
    var p = find(k), el = $('#pd'); if (!p) return;
    last = from || null; S.open = p.id;
    el.innerHTML = product(p); el.hidden = false;
    $('#sx').inert = true; $('#bar').inert = true; document.documentElement.classList.add('lock');
    requestAnimationFrame(function () { el.classList.add('in'); });
    $('.pd-x').focus();
  }
  function closeItem() {
    var el = $('#pd'); if (el.hidden) return;
    el.classList.remove('in'); el.hidden = true; el.innerHTML = ''; S.open = null;
    $('#sx').inert = false; $('#bar').inert = false; document.documentElement.classList.remove('lock');
    if (last && document.contains(last)) last.focus();
  }

  // the bar: Home · Matches · Tickets (raised) · Teams · Shop
  function bar() {
    return '<a class="nav" href="index.html' + keep() + '">' + I.home + 'Home</a>' +
      '<a class="nav" href="matches.html' + keep() + '">' + I.matches + 'Matches</a>' +
      '<a class="nav mid" href="tickets.html' + keep() + '"><span class="orb">' + I.ticket + '</span>Tickets</a>' +
      '<a class="nav" href="teams.html' + keep() + '">' + I.teams + 'Teams</a>' +
      '<a class="nav on" href="' + esc(location.pathname.split('/').pop() || 'shop.html') + keep() + '" data-nav="shop" aria-current="page">' + I.shop + 'Shop</a>';
  }

  $('#sx').innerHTML = lead() + sheet();
  $('#bar').innerHTML = bar();

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-close],[data-item],[data-nav]');
    if (!el) return;
    if (el.dataset.close != null) closeItem();
    else if (el.dataset.item != null) openItem(el.dataset.item, el);
    else if (el.dataset.nav === 'shop') { e.preventDefault(); window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  });
  document.addEventListener('keydown', function (e) {
    if (!S.open) return;
    if (e.key === 'Escape') closeItem();
    if (e.key === 'Tab') {   // the sheet has two controls: Close and Buy
      var x = $('.pd-x'), b = $('.pd-b .btn'); e.preventDefault();
      (document.activeElement === x ? b : x).focus();
    }
  });
  if (q.get('item')) openItem(q.get('item'));
})();
