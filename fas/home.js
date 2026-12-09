/* FAS — the homepage so far (header, supporter account, hero, match strip): the behaviour. One file, no framework.
   Reads TOP (top-data.js). The account is a working mock: nothing typed is sent anywhere; choices stay in this browser only.
   ?at=2026-12-02T12:00 pins the clock, for screenshots. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var root = document.documentElement, q = new URLSearchParams(location.search);
  // ---- what people do, counted (Hafiz, 9 Dec): fas-log = [[time, kind, what]], the newest 3,000. No name, email or device goes in:
  // the dashboard's Insights pages show counts only. Kinds: view (page), story (headline), pview and ptap (partner), alert,
  // mopen and mclick (email), tix (what sent them to buy), coupon, survey, incident, signup. ----
  var LOG = window.FASLOG = function (k, d) { try { var L = JSON.parse(localStorage.getItem('fas-log') || '[]'); if (!Array.isArray(L)) L = []; L.push([Date.now(), String(k), String(d == null ? '' : d).replace(/\s+/g, ' ').trim().slice(0, 90)]); if (L.length > 3000) L = L.slice(-3000); localStorage.setItem('fas-log', JSON.stringify(L)); } catch (e) {} };
  var SRC = function (v) { try { if (v) sessionStorage.setItem('fas-src', v); return sessionStorage.getItem('fas-src') || ''; } catch (e) { return ''; } };
  (function () { var pg = (location.pathname.split('/').pop() || 'home.html').replace(/\.html$/, '') || 'home'; if (pg === 'index') pg = 'home'; if (q.has('embed') || q.has('inframe')) return; LOG('view', pg);
    addEventListener('load', function () { setTimeout(function () { if (/^(article|story)$/.test(pg)) { var t = $('#pg h1') || $('h1'); if (t && t.textContent.trim()) LOG('story', t.textContent); }
      var seen = {}; $$('.slot img[alt], .film').forEach(function (x) { var n = x.classList.contains('film') ? 'MSIG' : x.alt; if (n && !seen[n]) { seen[n] = 1; LOG('pview', n); } }); if ($('#partners') && TOP.partners) TOP.partners.forEach(function (p) { if (!seen[p[0]]) { seen[p[0]] = 1; LOG('pview', p[0]); } }); }, 1200); });
    document.addEventListener('click', function (e) { var a = e.target.closest('a[href]'), s = e.target.closest('.slot, .film, #partners span, #partners a');
      if (s) { var im = s.matches('.film') || s.closest('.film') ? null : $('img[alt]', s) || (e.target.alt ? e.target : null); LOG('ptap', im ? im.alt : 'MSIG'); }
      if (a && (/^\s*Buy tickets/i.test(a.textContent) || /ticketek/i.test(a.href))) LOG('tix', SRC() || 'Website: ' + pg + ' page'); }, true); })();
  var tvx = 'a';
  var bv = 'b';
  // ---- the MSIG partner film (on fas.org.sg's homepage today): three places to put it ----
  var flv = 'a'; // signed off: with the partners
  function film() {
    var F = TOP.film, yt = 'https://www.youtube.com/watch?v=' + F.id, playI = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
    $$('.film').forEach(function (e) { e.remove(); });
    if (flv === 'a' && $('#partners h2')) {
      $('#partners').insertAdjacentHTML('afterbegin', '<div class="film film-a"><a class="fv" href="' + yt + '" target="_blank" rel="noopener" aria-label="Play: ' + esc(F.t) + '"><img src="assets/yt/' + F.id + '.jpg" alt="" loading="lazy"><i>' + playI + '</i></a><div><img class="lg" src="assets/partners/msig.png" alt="MSIG"><h3>' + esc(F.h) + '</h3><p>' + esc(F.s) + '</p><a class="btn navy sm" href="' + yt + '" target="_blank" rel="noopener" data-play>Watch the film ' + I.arrow + '</a></div></div>');
      $$('.film-a .fv, .film-a [data-play]').forEach(function (a) { a.addEventListener('click', function (e) { if (/claude/.test(location.hostname)) return; e.preventDefault(); var v = $('.film-a .fv'); v.outerHTML = '<div class="fv"><iframe src="https://www.youtube-nocookie.com/embed/' + F.id + '?autoplay=1&rel=0" title="' + esc(F.t) + '" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>'; }); });
    } else if (flv === 'b' && $('#watch .wl')) {
      $('#watch .wl').insertAdjacentHTML('beforeend', '<a class="film film-b" href="' + yt + '" target="_blank" rel="noopener"><span class="th"><img src="assets/yt/' + F.id + '.jpg" alt="" loading="lazy"><i>' + playI + '</i></span><span><b>' + esc(F.t) + '</b><small>Partner film · MSIG</small></span></a>');
    } else if (flv === 'c' && $('#riyadh')) {
      $('#riyadh').insertAdjacentHTML('afterend', '<a class="film film-c" href="' + yt + '" target="_blank" rel="noopener"><span class="th"><img src="assets/yt/' + F.id + '.jpg" alt="" loading="lazy"><i>' + playI + '</i></span><img class="lg" src="assets/partners/msig.png" alt="MSIG"><b>' + esc(F.h) + '</b><span class="go">Watch the film ' + I.arrow + '</span></a>');
    }
  }   // the match band: option B, chosen 3 December
  var PG = document.body.dataset.page || '', ART = !!PG, inner = function () { if (PG === 'article') article(); if (PG === 'tickets') tickets(); if (PG === 'lions' || PG === 'lionesses') teamPage(PG); if (PG === 'news') newsPage(); if (PG === 'shop') shopPage(); if (PG === 'getref') getrefPage(); if (PG === 'sfl1') compPage(); if (PG === 'referees') refPage(); if (PG === 'coaching') coachPage(); if (PG === 'apply') applyPage(); if (PG === 'course') coursePage(); if (PG === 'documents') docsPage(); if (PG === 'courses') datesPage(); if (PG === 'membership') memberPage(); if (PG === 'members') fanMemberPage(); if (PG === 'player') playerPage(); if (PG === 'about') aboutPage(); if (PG === 'competitions') compsPage(); if (PG === 'survey') surveyPage(); if (PG === 'report') reportPage(); if (PG === 'refportal') refPortal(); if (PG === 'my') myPage(); if (PG === 'story') storyPage(); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var phone = matchMedia('(max-width: 860px)');

  // ---- the clock (Singapore time; an old snapshot runs from the day it was taken) -------------------------------
  var SGT = 'Asia/Singapore', asOf = new Date(TOP.asOf), t0 = Date.now();
  // the mock bar's Match week view keeps a past date across pages, so the next-match band and the tickets page can be shown
  var atS = q.get('at'); if (!atS) { try { atS = localStorage.getItem('fas-at'); } catch (e) {} }
  var pin = atS ? new Date(atS + (atS.length <= 16 ? ':00+08:00' : '')) : null;
  var stale = !pin && (Date.now() - asOf.getTime()) > 14 * 864e5;
  function now() { return pin ? new Date(pin.getTime() + Date.now() - t0) : stale ? new Date(asOf.getTime() + Date.now() - t0) : new Date(); }
  function at(d, t) { return new Date(d + 'T' + (t || '12:00') + ':00+08:00'); }
  TOP.stories = TOP.stories.filter(function (s) { return (!s.from || now() >= at(s.from, '00:00')) && (!s.to || now() < at(s.to, '00:00')); });
  // the dashboard's Homepage page (fas-home {order: [panel titles], hide: {title: 1}, off: {section: 1}}): the order of the
  // top panels, which ones show, and which sections of the home page are switched off
  var HM = (function () { try { var h = JSON.parse(localStorage.getItem('fas-home')); return h && typeof h === 'object' ? h : {}; } catch (e) { return {}; } })();
  (function () { var O = Array.isArray(HM.order) ? HM.order : [], H = HM.hide || {}, pos = function (s) { var i = O.indexOf(s.title); return i < 0 ? 999 : i; };
    TOP.stories = TOP.stories.concat(TOP.addedPanels(HM, TOP.stories));   // stories the office added to the top from Latest news
    var L = TOP.stories.map(function (s, i) { return [s, i]; }).sort(function (a, b) { return pos(a[0]) - pos(b[0]) || a[1] - b[1]; }).map(function (x) { return x[0]; }), shown = L.filter(function (s) { return !H[s.title]; });
    TOP.stories = shown.length ? shown : L.slice(0, 1);
    var SEL = { matchday: '#matchday', riyadh: '#riyadh', watch: '#watch', shop: '#shop', history: '#history', app: '#app', film: '.film' }, off = Object.keys(HM.off || {}).filter(function (k) { return HM.off[k] && SEL[k]; });
    if (off.length) { var st = document.createElement('style'); st.textContent = off.map(function (k) { return SEL[k]; }).join(',') + '{display:none!important}'; document.head.appendChild(st); } })();
  TOP.news = TOP.news.filter(function (n) { return now() >= at(n.date, '00:00'); });
  // What the office posts from the dashboard (fas-posts, newest first): a picture and caption, or a written story with its
  // photographs in place (blocks). Each joins the news here and opens on story.html.
  var OWN = (function () { try { var L = JSON.parse(localStorage.getItem('fas-posts')) || []; return Array.isArray(L) ? L.filter(function (p) { return p && p.id && p.dest && p.dest.web && typeof p.img === 'string' && /^data:image\//.test(p.img) && typeof p.t === 'string' && typeof p.at === 'string'; }) : []; } catch (e) { return []; } })();
  TOP.news = OWN.map(function (p) { return { cat: TOP.cats[p.cat] ? p.cat : 'fas', date: p.at.slice(0, 10), img: p.img, t: p.blocks ? p.t : (p.t.length > 110 ? p.t.slice(0, 108).replace(/\s+\S*$/, '') + '…' : p.t), h: 'story.html?id=' + encodeURIComponent(p.id), own: 1 }; }).concat(TOP.news);
  document.addEventListener('click', function (e) { if (e.target.id !== 'mkAt') return; e.preventDefault(); try { if (pin) localStorage.removeItem('fas-at'); else localStorage.setItem('fas-at', '2026-12-04T12:00'); } catch (x) {} location.href = location.pathname; });
  function parts(d) { var p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: SGT, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: false }).formatToParts(d).forEach(function (x) { p[x.type] = x.value; }); return p; }
  function day(d) { var p = parts(d); return p.weekday + ' ' + p.day + ' ' + p.month; }
  function time(d) { var p = parts(d), h = +p.hour, ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + (p.minute === '00' ? '' : '.' + p.minute) + ap; }
  function key(d) { var p = parts(d); return new Date(p.day + ' ' + p.month + ' ' + p.year + ' 00:00 UTC'); }
  function daysTo(d) { return Math.round((key(d) - key(now())) / 864e5); }
  function rel(d) { var n = daysTo(d); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n > 1 && n <= 14 ? 'In ' + n + ' days' : ''; }

  // ---- icons ----------------------------------------------------------------------------------------------------
  var I = {
    arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    ext: '<svg viewBox="0 0 24 24"><path d="M9 7h8v8M17 7 7 17"/></svg>',
    chev: '<svg class="chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
    bell: '<svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16zM10 20a2 2 0 0 0 4 0"/></svg>',
    ticket: '<svg viewBox="0 0 24 24"><path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V8z"/><path d="M14 6v12" stroke-dasharray="2 2.6"/></svg>',
    news: '<svg viewBox="0 0 24 24"><path d="M5 5h11v14H7a2 2 0 0 1-2-2V5zM16 9h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5"/></svg>',
    tick: '<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    home: '<svg viewBox="0 0 24 24"><path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1v-8z"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="3.4"/><path d="M5.5 19.2c1.2-3 3.6-4.4 6.5-4.4s5.3 1.4 6.5 4.4"/><circle cx="12" cy="12" r="10"/></svg>'
  };
  var SOC = {
    Facebook: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-1.6 19.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.2c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 12 2z"/></svg>',
    X: '<svg viewBox="0 0 24 24"><path d="M17.5 3h3l-6.8 7.8L21.7 21h-6.2l-4.9-6.4L5 21H2l7.3-8.3L1.6 3H8l4.4 5.8L17.5 3zm-1.1 16.2h1.7L7 4.7H5.2l11.2 14.5z"/></svg>',
    Instagram: '<svg viewBox="0 0 24 24"><path d="M12 7.3a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm5.3-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM12 3.8c2.7 0 3 0 4 .1 1 0 1.5.2 1.9.3.5.2.8.4 1.2.8.4.4.6.7.8 1.2.1.4.3.9.3 1.9.1 1 .1 1.3.1 4s0 3-.1 4c0 1-.2 1.5-.3 1.9-.2.5-.4.8-.8 1.2-.4.4-.7.6-1.2.8-.4.1-.9.3-1.9.3-1 .1-1.3.1-4 .1s-3 0-4-.1c-1 0-1.5-.2-1.9-.3-.5-.2-.8-.4-1.2-.8-.4-.4-.6-.7-.8-1.2-.1-.4-.3-.9-.3-1.9-.1-1-.1-1.3-.1-4s0-3 .1-4c0-1 .2-1.5.3-1.9.2-.5.4-.8.8-1.2.4-.4.7-.6 1.2-.8.4-.1.9-.3 1.9-.3 1-.1 1.3-.1 4-.1M12 2c-2.7 0-3.1 0-4.1.1-1.1 0-1.8.2-2.4.5-.7.2-1.2.6-1.8 1.1-.5.6-.9 1.1-1.1 1.8-.3.6-.5 1.3-.5 2.4C2 8.9 2 9.3 2 12s0 3.1.1 4.1c0 1.1.2 1.8.5 2.4.2.7.6 1.2 1.1 1.8.6.5 1.1.9 1.8 1.1.6.3 1.3.5 2.4.5 1 .1 1.4.1 4.1.1s3.1 0 4.1-.1c1.1 0 1.8-.2 2.4-.5.7-.2 1.2-.6 1.8-1.1.5-.6.9-1.1 1.1-1.8.3-.6.5-1.3.5-2.4.1-1 .1-1.4.1-4.1s0-3.1-.1-4.1c0-1.1-.2-1.8-.5-2.4-.2-.7-.6-1.2-1.1-1.8-.6-.5-1.1-.9-1.8-1.1-.6-.3-1.3-.5-2.4-.5C15.1 2 14.7 2 12 2z"/></svg>',
    YouTube: '<svg viewBox="0 0 24 24"><path d="M23 12s0-3.4-.4-5c-.2-.9-.9-1.6-1.8-1.8C19.2 4.8 12 4.8 12 4.8s-7.2 0-8.8.4C2.3 5.4 1.6 6.1 1.4 7 1 8.6 1 12 1 12s0 3.4.4 5c.2.9.9 1.6 1.8 1.8 1.6.4 8.8.4 8.8.4s7.2 0 8.8-.4c.9-.2 1.6-.9 1.8-1.8.4-1.6.4-5 .4-5zM9.8 15.1V8.9l5.8 3.1-5.8 3.1z"/></svg>'
  };

  // ---- state ----------------------------------------------------------------------------------------------------
  var cur = 0, DUR = 7000;
  var acct = { in: false, initial: 'S', teams: [], alerts: { match: true, tickets: true, news: false, email: true, app: false, cal: false }, step: 1 };
  try { var saved = JSON.parse(localStorage.getItem('fas-acct') || 'null'); if (saved && typeof saved === 'object') { acct.in = !!saved.in; acct.initial = String(saved.initial || 'S').slice(0, 1); acct.teams = Array.isArray(saved.teams) ? saved.teams.map(String) : []; if (saved.alerts) ['match', 'tickets', 'news', 'email', 'app', 'cal'].forEach(function (k) { if (!(k in saved.alerts)) saved.alerts[k] = acct.alerts[k]; }), ['match', 'tickets', 'news', 'email', 'app', 'cal'].forEach(function (k) { acct.alerts[k] = !!saved.alerts[k]; }); } } catch (e) {}
  try { acct.email = sessionStorage.getItem('fas-email') || ''; acct.name = sessionStorage.getItem('fas-name') || ''; } catch (e) {}
  function save() { try { localStorage.setItem('fas-acct', JSON.stringify({ in: acct.in, initial: acct.initial, teams: acct.teams, alerts: acct.alerts })); } catch (e) {} }

  // ---- matches --------------------------------------------------------------------------------------------------
  function ko(m) { return at(m.date, m.time); }
  function state(m) { if (m.score && !(pin && now() < ko(m))) return 'ft'; var n = now(), k = ko(m); return n < k ? 'up' : n - k < 115 * 6e4 ? 'live' : 'wait'; }
  function upcoming() { return TOP.matches.filter(function (m) { var s = state(m); return s === 'up' || s === 'live'; }).sort(function (a, b) { return ko(a) - ko(b); }); }
  function results() { return TOP.matches.filter(function (m) { return m.score; }).sort(function (a, b) { return ko(a) - ko(b); }); }
  function mine(m) { return acct.in && (acct.teams.indexOf(m.team) >= 0 || acct.teams.indexOf(m.h[0]) >= 0 || acct.teams.indexOf(m.a[0]) >= 0); }
  function pic(t) { return t[2] ? '<img' + (t[2].indexOf('flags/') === 0 ? ' class="fl"' : '') + ' src="assets/' + t[2] + '" alt="">' : '<span class="code">' + esc(t[0]) + '</span>'; }
  function tags(m) { var r = state(m) === 'live' ? '<span class="tag live">Live</span>' : rel(ko(m)) ? '<span class="tag">' + rel(ko(m)) + '</span>' : ''; return r + (mine(m) ? '<span class="tag you">Your team</span>' : ''); }

  // a link: an address opens the live FAS page; none means a page the new site adds
  function link(t, u, cls) { return u ? '<a' + (cls ? ' class="' + cls + '"' : '') + ' href="' + esc(u) + '"' + (/^http/.test(u) ? ' target="_blank" rel="noopener"' : '') + '>' + esc(t) + '</a>' : '<a' + (cls ? ' class="' + cls + '"' : '') + ' href="#" data-new="' + esc(t) + '">' + esc(t) + '<i class="new">New</i></a>'; }
  function groupsHtml(gs) { return gs.map(function (g) { return '<div class="mgp"><span class="note">' + esc(g[0]) + '</span>' + g[1].map(function (l) { return link(l[0], l[1]); }).join('') + '</div>'; }).join(''); }
  document.addEventListener('click', function (e) { var a = e.target.closest('[data-new]'); if (!a) return; e.preventDefault(); toast('New page, not built in this mock: ' + a.dataset.new); });

  // ---- header ---------------------------------------------------------------------------------------------------
  function header() {
    $('#soc').innerHTML = TOP.social.map(function (s) { return '<a href="' + esc(s[1]) + '" target="_blank" rel="noopener" aria-label="' + esc(s[0]) + '">' + SOC[s[0]] + '</a>'; }).join('');
    $('#aboutPop').innerHTML = groupsHtml(TOP.about.groups); $('#aboutPop').className = 'pop mega c' + TOP.about.groups.length;
    $('#mainnav').innerHTML = TOP.nav.map(function (n) { return '<li><button aria-expanded="false" aria-haspopup="true">' + esc(n.t) + '</button><div class="pop mega c' + n.groups.length + '">' + groupsHtml(n.groups) + '</div></li>'; }).join('');
    $('#shopLink').href = 'shop.html'; $('#ticketsLink').href = 'tickets.html';

    // small menus: hover or click, close on outside click or Esc
    var hold;
    function shut() { $$('.dd.open, .mainnav li.open').forEach(function (e) { e.classList.remove('open'); var b = $('button', e); if (b) b.setAttribute('aria-expanded', 'false'); }); }
    function open(e) { clearTimeout(hold); shut(); e.classList.add('open'); var b = $('button', e); if (b) b.setAttribute('aria-expanded', 'true'); }
    $$('.dd, .mainnav li').forEach(function (e) {
      if (!$('.pop', e)) return;
      e.addEventListener('mouseenter', function () { if (!phone.matches) open(e); });
      e.addEventListener('mouseleave', function () { hold = setTimeout(shut, 160); });
      $('button', e).addEventListener('click', function (ev) { ev.stopPropagation(); e.classList.contains('open') ? shut() : open(e); });
    });
    document.addEventListener('click', function (ev) { if (!ev.target.closest('.pop')) shut(); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { shut(); sheet(null); } });

    $('#swBtn').addEventListener('click', function () { sheet(openId === 'sheetSites' ? null : 'sheetSites'); });
    $('#acctBtn').addEventListener('click', function () { sheet(openId === 'sheetAcct' ? null : 'sheetAcct'); });
    $('#signupBtn').addEventListener('click', function () { acct.step = 1; acct.mode = 'create'; sheet('sheetAcct'); });
    $('#menuBtn').addEventListener('click', function () { sheet(openId === 'sheetMenu' ? null : 'sheetMenu'); });
    $('#scrim').addEventListener('click', function () { sheet(null); });
    $$('[data-close]').forEach(function (b) { b.addEventListener('click', function () { sheet(null); }); });
    signed();
  }
  function signed() {
    $('.bar').classList.toggle('signed', acct.in);
    $('#av').innerHTML = acct.in ? esc(acct.initial.toUpperCase()) : I.user;
    $('#acctBtn').setAttribute('aria-label', acct.in ? 'My account, signed in' : 'My account');
  }

  // ---- sheets ---------------------------------------------------------------------------------------------------
  var openId = null;
  function sheet(id) {
    if (openId === id) return;
    if (openId) { var old = $('#' + openId); old.classList.remove('on'); (function (o) { setTimeout(function () { if (openId !== o.id) o.hidden = true; }, 520); })(old); }
    openId = id;
    $('#swBtn').setAttribute('aria-expanded', id === 'sheetSites');
    $('#acctBtn').setAttribute('aria-expanded', id === 'sheetAcct');
    $('#menuBtn').setAttribute('aria-expanded', id === 'sheetMenu');
    $('#scrim').classList.toggle('on', !!id);
    document.body.style.overflow = id ? 'hidden' : '';
    if (id) {
      if (id === 'sheetSites') sitesView(); if (id === 'sheetAcct') acctView(); if (id === 'sheetMenu') menuView();
      var s = $('#' + id); s.hidden = false; void s.offsetHeight; s.classList.add('on');
      hold(true);
    } else hold(false);
  }
  function sitesView() {
    $('#sitesIn').innerHTML = '<ul>' + TOP.sites.map(function (s) {
      return '<li><a class="' + (s.here ? 'here' : '') + '" href="' + esc(s.h) + '"' + (s.here ? ' data-close-link' : ' target="_blank" rel="noopener"') + '>' + esc(s.t) + (s.here ? '' : I.ext) + '</a></li>';
    }).join('') + '</ul><p>One platform: every FAS site from one menu, with one account.</p>';
    var here = $('[data-close-link]', $('#sitesIn')); if (here) here.addEventListener('click', function (e) { e.preventDefault(); sheet(null); });
  }
  function teamChips() {
    return '<div class="chips">' + TOP.follow.map(function (f) { var on = acct.teams.indexOf(f.id) >= 0; return '<button class="chip' + (on ? ' on' : '') + '" data-team="' + f.id + '" aria-pressed="' + on + '">' + (f.pic ? '<img src="assets/' + f.pic + '" alt="">' : '<i>' + I.tick + '</i>') + esc(f.t) + '</button>'; }).join('') + '</div>' +
      '<div class="sub">Your club</div><div class="chips">' + TOP.clubs.map(function (c) { var on = acct.teams.indexOf(c[0]) >= 0; return '<button class="chip' + (on ? ' on' : '') + '" data-team="' + c[0] + '" aria-pressed="' + on + '"><img src="assets/crests/' + c[0] + '.png" alt="">' + esc(c[1]) + '</button>'; }).join('') + '</div>';
  }
  function alertTogs() {
    return TOP.alerts.map(function (a) { return '<button class="tog" data-alert="' + a[0] + '" aria-pressed="' + !!acct.alerts[a[0]] + '"><span><b>' + esc(a[1]) + '</b><small>' + esc(a[2]) + '</small></span><span class="sw"></span></button>'; }).join('');
  }
  // how the alerts reach a supporter: email now, the app when it is out, and the fixtures in their own calendar
  function chanTogs() {
    var C = [['email', 'Email', acct.email ? 'To ' + acct.email : 'To the address on your account'], ['app', 'The FAS app', 'On your phone, even when it is locked. [APP STORE AND GOOGLE PLAY DATE]'], ['cal', 'My calendar', 'Your teams’ fixtures in your phone’s calendar. They move when a match moves.']];
    return '<div class="sub">How</div>' + C.map(function (a) { return '<button class="tog" data-alert="' + a[0] + '" aria-pressed="' + !!acct.alerts[a[0]] + '"><span><b>' + a[1] + '</b><small>' + esc(a[2]) + '</small></span><span class="sw"></span></button>'; }).join('');
  }
  function calFile() {
    var M = upcoming().filter(mine), z = function (d) { return d.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'; };
    if (!M.length) { toast('No match in the diary for your teams yet. Your calendar fills in when one is announced.'); return; }
    var ics = 'BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//FAS//Fixtures//EN\r\n' + M.map(function (m) { var k = ko(m); return 'BEGIN:VEVENT\r\nUID:' + z(k) + '-' + m.h[1].replace(/\W/g, '') + '@fas.org.sg\r\nDTSTAMP:' + z(new Date()) + '\r\nDTSTART:' + z(k) + '\r\nDTEND:' + z(new Date(+k + 2 * 3600e3)) + '\r\nSUMMARY:' + m.h[1] + ' v ' + m.a[1] + '\r\nLOCATION:' + (m.venue || '') + '\r\nDESCRIPTION:' + m.comp + '\r\nEND:VEVENT\r\n'; }).join('') + 'END:VCALENDAR\r\n';
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'fas-my-matches.ics'; a.click(); toast(M.length + (M.length === 1 ? ' match' : ' matches') + ' saved. Open the file to add ' + (M.length === 1 ? 'it' : 'them') + ' to your calendar.');
  }
  function listNames() {
    var n = acct.teams.map(function (id) { var f = TOP.follow.filter(function (x) { return x.id === id; })[0]; if (f) return f.t; var c = TOP.clubs.filter(function (x) { return x[0] === id; })[0]; return c ? c[1] : null; }).filter(Boolean);
    return n.length > 1 ? n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1] : n[0] || '';
  }
  function acctView() {
    var box = $('#acctIn'), left, right;
    var pitch = '<div><p class="eyebrow">Your FAS account</p><h2>Follow your teams. Never miss a match.</h2><ul class="bens">' +
      '<li><i>' + I.bell + '</i><div><b>Match alerts and advisories</b><span>Kick-off times, changes and matchday information for the teams you follow.</span></div></li>' +
      '<li><i>' + I.ticket + '</i><div><b>Ticket reminders</b><span>Know when sales open, and before they close.</span></div></li>' +
      '<li><i>' + I.news + '</i><div><b>News that is yours</b><span>Stories about your teams first.</span></div></li></ul>' +
      '<p class="later">Next phase: membership, on the same account. <a class="tlink" href="members.html">See the proposal</a></p></div>';
    if (!acct.in && acct.step !== 2) {
      var cr = acct.mode !== 'in', fl = function (id, label, type, auto, v) { return '<label class="fl" for="' + id + '"><span>' + label + '</span><input id="' + id + '" type="' + type + '" autocomplete="' + auto + '"' + (type === 'email' ? ' inputmode="email"' : '') + ' value="' + esc(v || '') + '"></label>'; };
      left = pitch;
      right = '<div class="form si"><div class="si-seg" role="tablist"><button type="button" role="tab" data-seg="in" aria-selected="' + !cr + '">Sign in</button><button type="button" role="tab" data-seg="create" aria-selected="' + cr + '">Create account</button></div>' +
        '<form id="f1" novalidate>' + (cr ? fl('siName', 'Name', 'text', 'name', acct.name) : '') + fl('email', 'Email', 'email', 'email', acct.email) + fl('siPass', 'Password', 'password', cr ? 'new-password' : 'current-password') +
        (cr ? '<label class="si-tk"><input id="siTerms" type="checkbox"><span>I agree to the <a href="app/terms.html" target="_blank" rel="noopener">Terms of use</a> and FAS’s <a href="' + esc(TOP.member.privacy) + '" target="_blank" rel="noopener">Personal Data Protection Policy</a></span></label>' : '<p class="si-fg"><button type="button" class="linkbtn" id="forgot">Forgot your password?</button></p>') +
        '<p class="ap-err" id="siE" hidden></p><button class="btn navy si-go" type="submit">' + (cr ? 'Create account' : 'Sign in') + '</button></form>' +
        '<p class="si-or"><span>or</span></p><button type="button" class="btn line si-go" id="siG"><img src="assets/brands/google-g.png" alt="" width="18" height="18">Continue with Google</button>' +
        '<p class="fine"><b>This is a mock.</b> Nothing is checked, kept or sent. Continue with Google is for show; FAS has not agreed it.</p></div>';
    } else if (!acct.in) {
      left = pitch;
      right = '<div class="form"><h3>Who do you follow?</h3><p>' + (acct.email ? 'Signing up as <b>' + esc(acct.email) + '</b>. ' : '') + 'Pick any. You can change this later.</p>' + teamChips() + '<div class="sub">Send me</div>' + alertTogs() + chanTogs() +
        '<div class="row"><button class="btn navy" id="finish">Finish ' + I.arrow + '</button><button class="linkbtn" id="back">Back</button></div></div>';
    } else {
      var m = upcoming().filter(mine)[0], k = m && ko(m);
      left = '<div><p class="eyebrow">Your FAS account</p><h2>' + (acct.teams.length ? 'You follow ' + esc(listNames()) + '.' : 'Pick the teams you follow.') + '</h2>' +
        (m ? '<div class="yours"><span class="lbl">Your next match' + (rel(k) ? ' · ' + rel(k) : '') + '</span><div class="vs">' + pic(m.h) + esc(m.h[1]) + ' <em>v</em> ' + pic(m.a) + esc(m.a[1]) + '</div><p>' + esc(m.label) + ' · ' + esc(m.comp) + '<br>' + day(k) + ', ' + time(k) + (m.venue ? ' · ' + esc(m.venue) : '') + '</p><div class="row">' +
          (m.tickets ? '<a class="btn red sm" href="tickets.html">Buy tickets' + (m.price ? ' · ' + esc(m.price.toLowerCase()) : '') + '</a>' : '') + '<a class="btn ghost sm" href="' + esc(m.url) + '" target="_blank" rel="noopener">Match details</a></div></div>'
          : '<div class="yours"><span class="lbl">Your next match</span><p style="margin-top:10px">' + (acct.teams.length ? 'No match in the diary for your teams yet. We will tell you when there is.' : 'Follow a team and its next match shows here.') + '</p></div>') +
        '<p style="margin-top:18px"><a class="btn navy" href="my.html">Open My FAS ' + I.arrow + '</a></p><p class="later">Next phase: membership, on the same account. <a class="tlink" href="members.html">See the proposal</a></p></div>';
      right = '<div class="form"><h3>Your teams</h3>' + teamChips() + '<div class="sub">Send me</div>' + alertTogs() + chanTogs() + '<div class="row">' + (acct.alerts.cal ? '<button class="btn navy sm" id="calBtn">Add my matches to my calendar</button>' : '') + '<button class="linkbtn" id="out">Sign out</button></div><p class="fine"><b>This is a mock.</b> Your choices stay in this browser and go nowhere.</p></div>';
    }
    box.innerHTML = left + right;
    var keepF = function () { var e = $('#email'), n = $('#siName'); if (e) acct.email = e.value.trim(); if (n) acct.name = n.value.trim(); };
    var enter = function () { try { sessionStorage.setItem('fas-email', acct.email || ''); sessionStorage.setItem('fas-name', acct.name || ''); var W0 = JSON.parse(localStorage.getItem('fas-acct-who') || 'null') || {}; if (!W0.at) LOG('signup', ''); localStorage.setItem('fas-acct-who', JSON.stringify({ name: String(acct.name || W0.name || '').slice(0, 60), email: String(acct.email || W0.email || '').slice(0, 120), at: W0.at || new Date().toISOString() })); } catch (x) {} acct.initial = ((acct.name || acct.email || 'S').match(/[a-z]/i) || ['S'])[0]; };
    $$('[data-seg]', box).forEach(function (b) { b.addEventListener('click', function () { keepF(); acct.mode = b.dataset.seg; acctView(); }); });
    var f1 = $('#f1'); if (f1) f1.addEventListener('submit', function (e) { e.preventDefault(); keepF(); var cr = acct.mode !== 'in', E = $('#siE'), bad = function (m, i) { E.textContent = m; E.hidden = false; if (i) i.focus(); };
      if (cr && !acct.name) return bad('Enter your name', $('#siName')); if (!/^\S+@\S+\.\S+$/.test(acct.email)) return bad('Enter your email', $('#email')); if (!$('#siPass').value) return bad(cr ? 'Choose a password' : 'Enter your password', $('#siPass')); if (cr && !$('#siTerms').checked) return bad('Tick the box to carry on', $('#siTerms'));
      enter(); if (cr) { acct.step = 2; acctView(); return; } acct.in = true; if (!acct.teams.length) acct.teams = ['lionesses', 'lions']; save(); location.href = 'my.html'; });
    var sg = $('#siG'); if (sg) sg.addEventListener('click', function () { acct.in = true; if (!acct.teams.length) acct.teams = ['lionesses', 'lions']; save(); location.href = 'my.html'; });
    var fg = $('#forgot'); if (fg) fg.addEventListener('click', function () { toast('In the live site: a link to choose a new password goes to your email.'); });
    var fin = $('#finish'); if (fin) fin.addEventListener('click', function () { acct.in = true; save(); location.href = 'my.html'; });
    var cb = $('#calBtn'); if (cb) cb.addEventListener('click', calFile);
    var back = $('#back'); if (back) back.addEventListener('click', function () { acct.step = 1; acctView(); });
    var out = $('#out'); if (out) out.addEventListener('click', function () { acct.in = false; acct.step = 1; save(); refresh(); acctView(); toast('Signed out.'); });
    $$('[data-team]', box).forEach(function (b) { b.addEventListener('click', function () { var id = b.dataset.team, i = acct.teams.indexOf(id); if (i >= 0) acct.teams.splice(i, 1); else acct.teams.push(id); if (acct.in) { save(); refresh(); } acctView(); }); });
    $$('[data-alert]', box).forEach(function (b) { b.addEventListener('click', function () { var id = b.dataset.alert; acct.alerts[id] = !acct.alerts[id]; b.setAttribute('aria-pressed', acct.alerts[id]); if (acct.in) save(); }); });
  }
  function menuView() {
    $('#menuIn').innerHTML = TOP.nav.concat([TOP.about]).map(function (n) {
      return '<div class="mgrp"><button aria-expanded="false">' + esc(n.t) + I.chev + '</button><div class="mg">' + groupsHtml(n.groups) + '</div></div>';
    }).join('') + '<div class="mrow"><a class="btn red sm" href="' + esc(TOP.tickets) + '" target="_blank" rel="noopener">Tickets</a><a class="btn line sm" href="' + esc(TOP.shop) + '" target="_blank" rel="noopener">Shop</a><button class="btn line sm" id="mAcct">' + (acct.in ? 'My FAS' : 'Sign up') + '</button></div>';
    $$('.mgrp > button', $('#menuIn')).forEach(function (b) { b.addEventListener('click', function () { var g = b.parentNode; g.classList.toggle('open'); b.setAttribute('aria-expanded', g.classList.contains('open')); }); });
    $('#mAcct').addEventListener('click', function () { if (acct.in) { location.href = 'my.html'; return; } sheet('sheetAcct'); });
  }

  // ---- the hero -------------------------------------------------------------------------------------------------
  function ctas(s) { return '<div class="cta"><a class="btn ' + (/ticket/i.test(s.cta[0]) ? 'red' : 'sky') + '" href="' + esc(s.cta[1]) + '"' + (/^http/.test(s.cta[1]) ? ' target="_blank" rel="noopener"' : '') + '>' + esc(s.cta[0]) + ' ' + I.arrow + '</a>' + (s.cta2 ? '<a class="btn ghost" href="' + esc(s.cta2[1]) + '" target="_blank" rel="noopener">' + esc(s.cta2[0]) + '</a>' : '') + '</div>'; }
  function fxy(s) { var p = s.pos.split(' '); return '--fx:' + p[0] + ';--fy:' + p[1]; }
  function panels(list) {
    return '<div class="panels">' + list.map(function (s, i) {
      return '<article class="panel" data-i="' + i + '" style="' + fxy(s) + '" tabindex="0" aria-label="' + esc(s.title) + '"><img src="' + (/^(https?:|data:)/.test(s.img) ? '' : 'assets/top/') + s.img + '" alt=""' + (i ? ' loading="lazy"' : ' fetchpriority="high"') + '><div class="shade"></div>' +
        '<span class="pl"><b>' + esc(s.tab[0]) + '</b><span>' + esc(s.tab[1]) + '</span></span><div class="pc"><p class="kick">' + esc(s.kicker) + '</p><h2>' + esc(s.title) + '</h2>' + ctas(s) + '</div><i class="pp"></i></article>';
    }).join('') + '</div>';
  }
  var count = 4;
  function stage() {
    var el = $('#stage');
    count = TOP.stories.length;
    el.innerHTML = panels(TOP.stories);
    $$('.panel', el).forEach(function (p) {
      p.addEventListener('click', function (e) { if (p.classList.contains('on') || e.target.closest('a')) return; go(+p.dataset.i); });
      p.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target === p && !p.classList.contains('on')) { e.preventDefault(); go(+p.dataset.i); } });
    });
    measure();
    if (cur >= count) cur = 0;
    go(cur);
  }
  // phone: the open story sits on top and the others are strips under it, in their usual order; each strip's slot is --k
  function slots() { var k = 0; $$('#stage .panel').forEach(function (e) { e.style.setProperty('--k', e.classList.contains('on') ? 0 : k++); }); }
  function measure() {
    var p = $('.panels'); if (!p) return; slots();
    var n = $$('.panel', p).length;
    if (phone.matches) p.style.setProperty('--ph', (p.clientHeight - (n - 1) * 62 + 2) + 'px');
    else p.style.setProperty('--pw', Math.ceil(p.clientWidth * 6.2 / (6.2 + (n - 1) * 1.15) + 2) + 'px');
  }
  var tmr, started = 0, left = DUR, held = false;
  function rerun(el) { if (!el) return; el.classList.remove('run'); void el.offsetWidth; el.classList.add('run'); }
  function go(i) {
    if (ART) return;
    cur = (i + count) % count;
    $$('#stage .panel').forEach(function (e) { var on = +e.dataset.i === cur; e.classList.toggle('on', on); e.setAttribute('aria-current', on); });
    slots();
    $$('#stage .panel.on .pp').forEach(rerun); rerun($('#timerRun'));
    clearTimeout(tmr); left = DUR; started = Date.now();
    if (!reduce && !held) tmr = setTimeout(function () { go(cur + 1); }, DUR);
  }
  function hold(on) {
    if (on === held) return; held = on;
    $('#hero').classList.toggle('paused', on);
    if (on) { clearTimeout(tmr); left = Math.max(600, left - (Date.now() - started)); }
    else if (!reduce) { started = Date.now(); tmr = setTimeout(function () { go(cur + 1); }, left); }
  }

  // ---- results and fixtures under the hero ----------------------------------------------------------------------
  function card(m) {
    var k = ko(m), s = state(m), mid, foot, go;
    if (s === 'ft') { mid = '<div class="sc">' + m.score[0] + ' – ' + m.score[1] + '</div>'; go = '<a class="go" href="' + esc(m.url) + '" target="_blank" rel="noopener">' + (m.go || 'Match report') + '</a>'; }
    else { mid = '<div class="sc t">' + (s === 'live' ? 'Live' : time(k)) + '<small>' + (rel(k) || day(k)) + '</small></div>'; go = m.tickets ? '<a class="go red" href="tickets.html">Buy tickets' + (m.price ? ' · ' + esc(m.price.toLowerCase()) : '') + '</a>' : '<a class="go" href="' + esc(m.url) + '" target="_blank" rel="noopener">Match details</a>'; }
    foot = day(k) + (m.venue ? ' · ' + esc(m.venue) : '');
    return '<div class="mc"><div class="top2"><div class="who">' + esc(m.label) + (mine(m) ? '<span class="tag you">Your team</span>' : '') + '</div><div class="cp">' + esc(m.comp) + '</div></div>' +
      '<div class="mid"><div class="side h">' + pic(m.h) + esc(m.h[0]) + '</div>' + mid + '<div class="side a">' + esc(m.a[0]) + pic(m.a) + '</div></div><div class="ft2">' + foot + '</div>' + go + '</div>';
  }
  var xv = 'b'; // signed off: next match with two lists, national teams only
  function strip() {
    var nat = function (m) { return m.team === 'lions' || m.team === 'lionesses'; }, AH = TOP.ahead;
    var el = $('#strip'), R = results().filter(nat), U = upcoming().filter(nat), nm = function (t) { return '<span>' + esc(t[1]) + '</span>'; };
    var sc = function (m) { return m.score[0] + '–' + m.score[1]; }, dm = function (m) { var p = parts(ko(m)); return p.day + ' ' + p.month; };
    el.className = 'strip x' + xv;
    if (xv === 'a') {
      el.innerHTML = '<div class="sbar"><div class="sb-h"><b>National teams</b><a href="#" data-new="Fixtures and results for every national team">All fixtures</a></div><div class="sb-s">' + R.slice(-3).concat(U.slice(0, 7)).map(function (m) {
        var k = ko(m), ft = !!m.score, hw = ft && m.score[0] > m.score[1], aw = ft && m.score[1] > m.score[0];
        return '<a class="sm2" href="' + esc(m.tickets || m.url) + '" target="_blank" rel="noopener"><span class="c">' + esc(m.label) + ' · ' + (ft ? 'Full time, ' + dm(m) : day(k)) + (mine(m) ? ' · your team' : '') + '</span>' +
          '<span class="r' + (aw ? ' lose' : '') + '">' + pic(m.h) + nm(m.h) + '</span>' + (ft ? '<b class="s' + (aw ? ' lose' : '') + '">' + m.score[0] + '</b>' : '<span class="t">' + time(k) + (m.tickets ? '<small>Tickets</small>' : '') + '</span>') +
          '<span class="r' + (hw ? ' lose' : '') + '">' + pic(m.a) + nm(m.a) + '</span>' + (ft ? '<b class="s' + (hw ? ' lose' : '') + '">' + m.score[1] + '</b>' : '') + '</a>';
      }).join('') + AH.map(function (x) { return '<span class="sm2 ah"><span class="c">' + x[2] + ' · ' + x[0] + '</span><span class="r">' + esc(x[1]) + '</span></span>'; }).join('') + '</div></div>';
    } else if (xv === 'b') {
      var n = U.filter(function (m) { return m.tickets; })[0] || U[0], k = n && ko(n);
      var row = function (m) { var u = m.tickets || m.url; return '<a href="' + esc(u) + '"' + (/^http/.test(u) ? ' target="_blank" rel="noopener"' : '') + '><span class="d">' + dm(m) + '</span><span class="w">' + '<span class="vs2">' + pic(m.h) + esc(m.h[1]) + (m.score ? ' <b>' + sc(m) + '</b> ' : ' <em>v</em> ') + esc(m.a[1]) + pic(m.a) + '</span><small>' + esc(m.label) + (m.venue ? ' · ' + esc(m.venue) : '') + '</small></span><b>' + (m.score ? '' : time(ko(m))) + '</b></a>'; };
      el.innerHTML = '<div class="wrap xbg">' + 
        '<div class="xl"><h4>Results</h4>' + R.slice(-3).reverse().map(row).join('') + '</div><div class="xl"><h4>Coming up</h4>' + U.slice(0, 3).map(row).join('') + AH.map(function (x) { return '<a href="#" data-new="Tournament hub: ' + esc(x[1]) + '"><span class="d">' + x[0] + '</span><span class="w">' + esc(x[1]) + '<small>' + x[2] + ' · fixtures to follow</small></span><b></b></a>'; }).join('') + '<a class="all" href="#" data-new="Fixtures and results for every national team">All national team fixtures and results</a></div></div>';
    } else if (xv === 'c') {
      var L = R.slice(-3).concat(U.slice(0, 7)), days = [], by = {};
      L.forEach(function (m) { if (!by[m.date]) { by[m.date] = []; days.push(m.date); } by[m.date].push(m); });
      var first = U[0] && U[0].date;
      el.innerHTML = '<div class="wrap"><div class="cal">' + days.map(function (d) {
        var p = parts(at(d)), past = !!by[d][0].score;
        return '<div class="cd2' + (d === first ? ' next' : '') + (past ? ' past' : '') + '"><b>' + p.day + '</b><span>' + p.weekday + ' · ' + p.month + (d === first ? ' · next' : '') + '</span>' + by[d].map(function (m) {
          return '<a class="cl2" href="' + esc(m.tickets || m.url) + '" target="_blank" rel="noopener">' + esc(m.h[1]) + (m.score ? ' <em>' + sc(m) + '</em> ' : ' v ') + esc(m.a[1]) + '<small>' + esc(m.label) + (m.score ? '' : ' · ' + time(ko(m))) + (m.tickets ? ' · <i>Tickets ' + esc((m.price || '').toLowerCase()) + '</i>' : '') + '</small></a>';
        }).join('') + '</div>';
      }).join('') + AH.map(function (x) { var p = x[0].split(' '); return '<div class="cd2"><b>' + p[0] + '</b><span>' + p[1] + '</span><span class="cl2">' + esc(x[1]) + '<small>' + x[2] + ' · fixtures to follow</small></span></div>'; }).join('') + '</div></div>';
    } else {
      el.innerHTML = '<div class="strip-in"><div class="grp"><h3>Recent results</h3><div class="cards">' + R.slice(-2).map(card).join('') + '</div></div><div class="grp"><h3>Fixtures</h3><div class="cards">' + U.slice(0, 7).map(card).join('') + '</div></div></div>';
    }
  }


  // ================= the rest of the homepage =================
  function img(p, pos, eager) { return '<img src="' + (/^data:image\//.test(p) ? esc(p) : 'assets/' + p) + '" alt=""' + (pos ? ' style="object-position:' + pos + '"' : '') + (eager ? '' : ' loading="lazy"') + '>'; }
  function dshort(s) { var p = parts(at(s)); return p.day + ' ' + p.month; }

  // ---- news: photo tiles and a dated wire ------------------------------------------------------------------------
  var ncat = 'all';
  function news() {
    var cats = ['all'].concat(acct.in && acct.teams.length ? ['you'] : []).concat(Object.keys(TOP.cats));
    if (cats.indexOf(ncat) < 0) ncat = 'all';
    $('#newsChips').innerHTML = cats.map(function (c) { return '<button class="chip2' + (c === ncat ? ' on' : '') + '" data-c="' + c + '" role="tab" aria-selected="' + (c === ncat) + '">' + (c === 'all' ? 'All' : c === 'you' ? 'Your teams' : esc(TOP.cats[c])) + '</button>'; }).join('');
    var list = TOP.news.filter(function (s) { return ncat === 'all' || (ncat === 'you' ? acct.teams.indexOf(s.cat) >= 0 : s.cat === ncat); });
    // on All, stories already in the hero and course notices come after the rest, so the page does not repeat itself
    var first = ncat === 'all' ? list.filter(function (s) { return !s.hero && s.cat !== 'coach'; }) : list;
    var L = first.concat(list.filter(function (s) { return first.indexOf(s) < 0; }));
    var A = function (s, cls, inner) { return '<a class="' + cls + '" href="' + esc(s.h) + '" target="_blank" rel="noopener">' + inner + '</a>'; };
    var slot = TOP.partners[1], out, g = $('#newsBody');
    if (!L.length) { g.innerHTML = '<p class="none">No stories here yet.</p>'; }
    else {
      var tiles = L.slice(0, 4), rest = L.slice(4, 9);
      g.innerHTML = '<div class="newsgrid"><div class="mosaic n' + tiles.length + '">' + tiles.map(function (s) {
        return A(s, 'tile', img(s.img, s.pos) + '<span class="tx"><span class="cat">' + esc(TOP.cats[s.cat]) + '</span><b>' + esc(s.t) + '</b><span class="meta">' + dshort(s.date) + (s.min ? ' · ' + s.min + ' min read' : '') + '</span></span>');
      }).join('') + '</div><aside class="wire">' + (rest.length ? '<h3>Newswire</h3>' : '') + rest.map(function (s) {
        return A(s, 'wi', '<span><small><b>' + dshort(s.date) + '</b> ' + esc(TOP.cats[s.cat]) + '</small>' + esc(s.t) + '</span>' + img(s.img, s.pos));
      }).join('') + '<div class="slot"><small>Partner slot</small><img src="assets/partners/' + slot[1] + '" alt="' + esc(slot[0]) + '" loading="lazy"><span>A named place for one partner beside the news, sold by the season.</span></div></aside></div>';
    }
    $$('#newsChips .chip2').forEach(function (b) { b.addEventListener('click', function () { ncat = b.dataset.c; news(); }); });
  }

  // ---- the next home match, and how to get there -----------------------------------------------------------------
  var mdTick;
  function matchday() {
    var m = upcoming().filter(function (x) { return x.tickets; })[0], M = TOP.matchday, el = $('#matchday');
    clearInterval(mdTick);
    if (!m) { el.hidden = true; return; }
    var k = ko(m);
    var mrt = '<p class="mrt">' + M.mrt.map(function (s) { return '<span><i style="background:' + s[2] + '">' + s[1] + '</i>' + esc(s[0]) + '</span>'; }).join('') + '</p>';
    var side = function (t) { return '<span class="sd">' + pic(t) + '<b>' + esc(t[1]) + '</b></span>'; };
    var nat = function (x) { return x.team === 'lions' || x.team === 'lionesses'; }, dm = function (x) { var p = parts(ko(x)); return p.day + ' ' + p.month; };
    var lrow = function (x) { var u = x.tickets || x.url; return '<a href="' + esc(u) + '"' + (/^http/.test(u) ? ' target="_blank" rel="noopener"' : '') + '><span class="d">' + dm(x) + '</span><span class="w"><span class="vs3">' + pic(x.h) + esc(x.h[1]) + (x.score ? ' <b>' + x.score[0] + '–' + x.score[1] + '</b> ' : ' <em>v</em> ') + esc(x.a[1]) + pic(x.a) + '</span><small>' + esc(x.label) + (x.venue ? ' · ' + esc(x.venue) : '') + (x.score ? '' : ' · ' + time(ko(x))) + '</small></span></a>'; };
    var RR = results().filter(nat).slice(-3).map(lrow), UU = upcoming().filter(nat).filter(function (x) { return x !== m; }).slice(0, 2).map(lrow).concat(TOP.ahead.map(function (x) { return '<a href="#" data-new="Tournament hub: ' + esc(x[1]) + '"><span class="d">' + x[0] + '</span><span class="w"><span class="vs3">' + esc(x[1]) + '</span><small>' + x[2] + ' · fixtures to follow</small></span></a>'; }));
    var all = '<a class="all" href="#" data-new="Fixtures and results for every national team">All national team fixtures and results</a>';
    var head = '<p class="eyebrow">Next home match' + (mine(m) ? ' · your team' : '') + ' · ' + esc(m.label) + ' · ' + esc(m.comp) + '</p><h2>' + side(m.h) + '<em>v</em>' + side(m.a) + '</h2><p class="md-w"><b>' + day(k) + ', ' + time(k) + '</b> · ' + esc(m.venue || M.ground) + '</p><div class="cta"><a class="btn red" href="tickets.html">Buy tickets ' + I.arrow + '</a><a class="btn ghost" href="#" data-new="Matchday guide">Matchday guide</a></div>';
    var ck = '<div class="clock" id="mdClock" aria-label="Time to kick-off"></div>';
    var facts = '<div class="mb-facts slim"><div>' + mrt + '<span>' + esc(M.address) + '</span></div><a class="tlink" href="tickets.html">Prices, gates and ground rules</a></div>';
    var body = bv === 'b' ? '<div class="mb-top"><div>' + head + '</div>' + ck + '</div><div class="mb-line">' + RR.concat(UU).join('') + '</div><p class="mb-all">' + all + '</p>'
      : bv === 'c' ? '<div class="mb-top"><div class="mb-list"><h3>Results</h3>' + RR.slice().reverse().join('') + '</div><div class="mb-mid">' + head + ck + '</div><div class="mb-list"><h3>Coming up</h3>' + UU.join('') + all + '</div></div>'
      : '<div class="mb-top"><div>' + head + ck + '</div><div class="mb-list"><h3>Results and fixtures</h3>' + RR.concat(UU).join('') + all + '</div></div>';
    el.className = 'matchday md-b bv-' + bv ;
    el.innerHTML = '<img class="mb-bg" src="assets/' + (m.team === 'lions' ? 'home/lions-huddle.jpg' : 'top/lionesses.jpg') + '" alt="" loading="lazy"><div class="wrap mb">' + body + '</div>';
    var clock = function () { var ms = Math.max(0, k - now()), u = [['days', 864e5], ['hours', 36e5], ['min', 6e4], ['sec', 1e3]]; $('#mdClock').innerHTML = u.map(function (x) { var v = Math.floor(ms / x[1]); ms -= v * x[1]; return '<span><b>' + (v < 10 ? '0' : '') + v + '</b>' + x[0] + '</span>'; }).join(''); };
    clock(); if (!reduce) mdTick = setInterval(clock, 1000);
  }

  // ---- our teams, the road to Riyadh, the squads -----------------------------------------------------------------
  var sq = 'lions';
  function teams() {
    var you = function (t) { return acct.in && acct.teams.indexOf(t.id) >= 0 ? '<span class="tag you">Your team</span>' : ''; };
    var row = $('#teamrow'), T = TOP.teams, R = TOP.riyadh, w = R.results.filter(function (r) { var s = r[3].split('–'); return +s[0] > +s[1]; }).length, d = R.results.length - w;
    var sub = function (t) { return (t.coach ? 'Head coach ' + esc(t.coach) + ' · ' : '') + esc(t.line); }, ri = $('#riyadh');
    if (tvx === 'b') {
      row.className = 'tl2';
      row.innerHTML = '<ul>' + T.map(function (t, i) { return '<li><a href="' + esc(t.h) + '"' + (/^http/.test(t.h) ? ' target="_blank" rel="noopener"' : '') + ' data-i="' + i + '"' + (i ? '' : ' class="on"') + '><b>' + esc(t.t) + '</b><span>' + esc(t.s) + '<br>' + sub(t) + '</span>' + I.arrow + '</a></li>'; }).join('') + '</ul><figure>' + T.map(function (t, i) { return '<img src="assets/' + t.img + '" alt="" loading="lazy" style="object-position:' + t.pos + '"' + (i ? '' : ' class="on"') + '>'; }).join('') + '</figure>';
      $$('a', row).forEach(function (a) { var f = function () { $$('.on', row).forEach(function (x) { x.classList.remove('on'); }); a.classList.add('on'); $$('figure img', row)[+a.dataset.i].classList.add('on'); }; a.addEventListener('mouseenter', f); a.addEventListener('focus', f); });
      ri.className = 'ri2';
      ri.innerHTML = '<div><h3>Road to Riyadh</h3><p>The Lions are going to the AFC Asian Cup Saudi Arabia 2027, unbeaten through qualifying. It is the first time Singapore has qualified on merit.</p><a class="tlink" href="' + esc(R.h) + '" target="_blank" rel="noopener">Follow the road to Riyadh</a></div><ol>' + R.results.map(function (r) { return '<li><b>' + esc(r[3]) + '</b><span>' + esc(r[1]) + ', ' + (r[2] === 'H' ? 'home' : 'away') + '</span><small>' + esc(r[0]) + '</small></li>'; }).join('') + '</ol>';
    } else if (tvx === 'c') {
      row.className = 'tp';
      row.innerHTML = T.slice(0, 2).map(function (t) { return '<a href="' + esc(t.h) + '"' + (/^http/.test(t.h) ? ' target="_blank" rel="noopener"' : '') + '><span class="ph">' + img(t.img, t.pos) + you(t) + '</span><b>' + esc(t.t) + '</b><span>' + esc(t.s) + ' · ' + sub(t) + '</span></a>'; }).join('') +
        '<p class="also"><span>Age-group teams</span>' + T.slice(2).map(function (t) { return link(t.t, t.h); }).join('') + link('All national teams', null) + '</p>';
      ri.className = 'ri3';
      ri.innerHTML = '<img src="assets/img/lions-paraguay.jpg" alt="" loading="lazy"><div><h3>The Lions are going to the AFC Asian Cup.</h3><p>Saudi Arabia, December 2027. The first time Singapore has qualified on merit.</p><dl><div><dd>' + R.results.length + '</dd><dt>played</dt></div><div><dd>' + w + '</dd><dt>won</dt></div><div><dd>' + d + '</dd><dt>drawn</dt></div><div><dd>0</dd><dt>lost</dt></div></dl><a class="btn sky" href="' + esc(R.h) + '" target="_blank" rel="noopener">Road to Riyadh ' + I.arrow + '</a></div>';
    } else {
      row.className = 'teamrow tv-c';
      row.innerHTML = T.map(function (t, i) {
        return '<a class="tc' + (i < 2 ? ' big' : '') + '" href="' + esc(t.h) + '"' + (/^http/.test(t.h) ? ' target="_blank" rel="noopener"' : '') + '>' + img(t.img, t.pos) + you(t) + '<span class="tx"><small>' + esc(t.s) + '</small><b>' + esc(t.t) + '</b>' + (i < 2 ? '<span>' + sub(t) + '</span>' : '') + '</span><i>' + I.arrow + '</i></a>';
      }).join('');
      ri.className = 'riyadh';
      ri.innerHTML = '<div class="ri-l"><p class="eyebrow">Road to Riyadh</p><h3>The Lions are going to the AFC Asian Cup Saudi Arabia 2027.</h3><p>Unbeaten through qualifying: ' + w + ' wins and ' + d + ' draws. It is the first time Singapore has qualified on merit. The tournament is set for December 2027.</p><a class="btn sky sm" href="' + esc(R.h) + '" target="_blank" rel="noopener">Road to Riyadh ' + I.arrow + '</a></div>' +
        '<ol class="ri-r">' + R.results.map(function (r) { var s = r[3].split('–'); return '<li class="' + (+s[0] > +s[1] ? 'w' : 'd') + '"><small>' + esc(r[0]) + '</small><b>' + esc(r[3]) + '</b><span>' + esc(r[1]) + ' <i>' + r[2] + '</i></span></li>'; }).join('') + '</ol>';
    }
    squad(); film();
  }
  function squad() {
    var S = { asof: TOP.squadAsof(sq), g: TOP.squadView(sq).map(function (g) { return [g[0], g[1].map(function (p) { return [p.name, p.club]; })]; }) };
    $('#squad').innerHTML = '<div class="sq-h"><h3>Squads</h3><div class="seg">' + [['lions', 'Lions'], ['lionesses', 'Lionesses']].map(function (x) { return '<button class="' + (x[0] === sq ? 'on' : '') + '" data-sq="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><span>Squad list as of ' + esc(S.asof) + '</span><a class="more" href="#" data-new="Player profiles">Player profiles</a></div>' +
      '<div class="sq-g">' + S.g.map(function (g) { return '<div><h4>' + esc(g[0]) + '</h4><ul>' + g[1].map(function (p) { return '<li><a href="#" data-new="Player profile: ' + esc(p[0]) + '"><b>' + esc(p[0]) + '</b><small>' + esc(p[1]) + '</small></a></li>'; }).join('') + '</ul></div>'; }).join('') + '</div>';
    $$('#squad [data-sq]').forEach(function (b) { b.addEventListener('click', function () { sq = b.dataset.sq; squad(); }); });
  }

  // ---- competitions ----------------------------------------------------------------------------------------------
  var cv = 'a', CV = { a: 'Table beside a directory', b: 'Match centre with tabs', c: 'Dark band: table, next matches, directory' }, ctab = 0;
  try { cv = localStorage.getItem('fas-comps') || 'a'; } catch (e) {}
  if (CV[q.get('comps')]) cv = q.get('comps');
  if (!CV[cv]) cv = 'a';
  function comps() {
    var table = '<p class="eyebrow">AIA Singapore Premier League · after Matchweek 8</p><table class="tbl"><thead><tr><th></th><th>Club</th><th>P</th><th class="hm">W</th><th class="hm">D</th><th class="hm">L</th><th>GD</th><th>Pts</th></tr></thead><tbody>' +
      TOP.table.map(function (r, i) { var you = acct.in && acct.teams.indexOf(r[0]) >= 0; return '<tr' + (you ? ' class="you"' : '') + '><td>' + (i + 1) + '</td><td class="cl"><img src="assets/crests/' + r[0] + '.png" alt="">' + esc(r[1]) + '</td><td>' + r[2] + '</td><td class="hm">' + r[3] + '</td><td class="hm">' + r[4] + '</td><td class="hm">' + r[5] + '</td><td>' + (r[6] > 0 ? '+' : '') + r[6] + '</td><td class="pts">' + r[7] + '</td></tr>'; }).join('') +
      '</tbody></table><p class="src">Table from spl.sg. On the new platform it updates itself from the Genius Sports feed.</p>';
    var dir = '<div class="dir">' + TOP.comps.map(function (g) { return '<div class="dg"><h3>' + esc(g[0]) + '</h3>' + g[1].map(function (c) { return '<a href="' + esc(c[2]) + '" target="_blank" rel="noopener"><b>' + esc(c[0]) + '</b>' + (c[1] ? '<small>' + esc(c[1]) + '</small>' : '') + I.arrow + '</a>'; }).join('') + '</div>'; }).join('') + '</div>';
    var of = function (team) { return upcoming().filter(function (m) { return m.team === team; }); };
    var rowFx = function (m) { var k = ko(m); return '<a class="fxr" href="' + esc(m.url) + '" target="_blank" rel="noopener"><span class="d"><b>' + day(k) + '</b>' + time(k) + '</span><span class="t h">' + esc(m.h[1]) + pic(m.h) + '</span><i>v</i><span class="t">' + pic(m.a) + esc(m.a[1]) + '</span><span class="v">' + esc(m.venue || 'Ground to follow') + '</span></a>'; };
    var cardFx = function (m) { var k = ko(m); return '<a class="nm" href="' + esc(m.url) + '" target="_blank" rel="noopener"><small>' + esc(m.label) + '</small><span class="vs">' + pic(m.h) + '<i>:</i>' + pic(m.a) + '</span><b>' + esc(m.h[1]) + '<br>' + esc(m.a[1]) + '</b><span class="w">' + day(k) + ' · ' + time(k) + '<br>' + esc(m.comp) + (m.venue ? '<br>' + esc(m.venue) : '') + '</span><span class="ob">Match details</span></a>'; };
    var el = $('#compBody'); el.className = 'cv-' + cv; $('#comps').className = 'sec' + (cv === 'c' ? ' cdark' : '');
    if (cv === 'a') el.innerHTML = '<div class="compgrid"><div>' + table + '</div>' + dir + '</div>';
    else if (cv === 'b') {
      var tabs = ['AIA Singapore Premier League', 'Singapore Football League 1', 'All competitions'];
      var pane = ctab === 0 ? '<div class="compgrid"><div>' + table + '</div><div><p class="eyebrow">Next fixtures · the league resumes 22 January</p>' + of('spl').map(rowFx).join('') + '<a class="more" style="margin-top:18px" href="https://spl.sg/fixtures/" target="_blank" rel="noopener">All SPL fixtures</a></div></div>'
        : ctab === 1 ? '<p class="eyebrow">Next fixtures</p><div class="fxw">' + of('sfl').map(rowFx).join('') + '</div><a class="more" style="margin-top:18px" href="https://fas.org.sg/singapore-football-league-1-2026-27/#results" target="_blank" rel="noopener">SFL 1 fixtures, results and table</a>' : dir;
      el.innerHTML = '<div class="tt" role="tablist">' + tabs.map(function (t, i) { return '<button role="tab" class="' + (i === ctab ? 'on' : '') + '" data-ct="' + i + '">' + esc(t) + '</button>'; }).join('') + '</div>' + pane;
      $$('#compBody [data-ct]').forEach(function (b) { b.addEventListener('click', function () { ctab = +b.dataset.ct; comps(); }); });
    } else el.innerHTML = '<div class="compgrid"><div>' + table + '</div><div><p class="eyebrow">Next matches</p><div class="nms">' + of('spl').slice(0, 2).concat(of('sfl').slice(0, 1)).map(cardFx).join('') + '</div></div></div>' + dir;
  }

  // ---- FAS TV ----------------------------------------------------------------------------------------------------
  function watch() {
    var V = TOP.videos, f = V[0], yt = 'https://www.youtube.com/watch?v=', playI = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
    $('#watch').innerHTML = '<a class="wf" href="' + yt + f[0] + '" target="_blank" rel="noopener"><img src="assets/yt/' + f[0] + '.jpg" alt="" loading="lazy"><span class="wf-t"><span class="play">' + playI + '</span><em>Watch video</em><b>' + esc(f[1]) + '</b><small>' + fmtLong(f[2]) + '</small></span></a>' +
      '<div class="wl"><p class="eyebrow">More from FAS TV</p>' + V.slice(1, 6).map(function (v) { return '<a href="' + yt + v[0] + '" target="_blank" rel="noopener"><span class="th"><img src="assets/yt/' + v[0] + '.jpg" alt="" loading="lazy"><i>' + playI + '</i></span><span><b>' + esc(v[1]) + '</b><small>' + fmtLong(v[2]) + '</small></span></a>'; }).join('') + '<a class="btn ghost" href="https://www.youtube.com/c/FASTVSingapore/videos/" target="_blank" rel="noopener">Visit FAS TV</a></div>';
    film();
  }
  function fmtLong(s) { var p = parts(at(s)); return p.day + ' ' + new Intl.DateTimeFormat('en-GB', { timeZone: SGT, month: 'long' }).format(at(s)) + ' ' + p.year; }

  // ---- get involved ----------------------------------------------------------------------------------------------
  var GI = { play: '<circle cx="12" cy="12" r="9"/><path d="M12 7.6l4.2 3-1.6 4.9H9.4l-1.6-4.9z"/>', coach: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>', ref: '<circle cx="9" cy="14" r="5.5"/><path d="M13.5 10.5 21 8v4l-6 1.5M9 8.5V6h3"/>', vol: '<path d="M12 20.5s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 8a4.3 4.3 0 0 1 7.5 2.5c0 5.400-7.5 10-7.5 10z"/>' };
  var gv = 'b', gtab = 0; // signed off: four photo doors
  function involve() {
    var PH = ['home/youth.jpg', 'top/coaching.jpg', 'img/referee.jpg', 'img/referees-connect.jpg'];
    var formIn = '<select id="fWho" aria-label="Who is playing"><option>Boys</option><option>Girls</option><option>Men</option><option>Women</option></select><select id="fAge" aria-label="Age"><option>Under 8</option><option>Under 12</option><option>Under 16</option><option>Under 21</option><option>Adult</option></select><button class="btn sky sm" type="submit">Find a place to play ' + I.arrow + '</button>';
    var bar = '<form class="findbar" id="findF"><b>Find a club or academy</b>' + formIn + '</form>';
    var utr = '<a class="utr" href="https://www.unleashtheroar.com.sg/" target="_blank" rel="noopener"><img src="assets/home/utr.jpg" alt="Unleash The Roar!" loading="lazy"><span><small>The national project to lift Singapore football, from school football academies to overseas scholarships.</small></span><span class="btn ghost sm">Visit Unleash The Roar! ' + I.ext + '</span></a>';
    var cli = function (c) { var d = c.date && at(c.date), p = d && parts(d), n = d ? daysTo(d) : null; return '<li><a href="' + esc(c.h) + '" target="_blank" rel="noopener"><span class="cd">' + (d ? p.day + ' ' + p.month : 'To follow') + '</span><span class="ct"><b>' + esc(c.t) + '</b><span>' + esc(c.s) + '</span></span><span class="cs">' + esc(c.what) + (n !== null && n >= 0 ? ' in ' + n + ' days' : '') + '</span>' + I.arrow + '</a></li>'; };
    var inv = $('#inv'); inv.className = 'inv gv-' + gv;
    if (gv === 'a') {
      inv.innerHTML = '<div class="find"><p class="eyebrow">Find football near you</p><h3>Find a club or academy</h3><p>Search FAS’s member clubs and accredited academies by area and age.</p><form id="findF">' + formIn + '</form></div>' +
        TOP.involve.map(function (t) { return '<a class="it" href="' + esc(t[2]) + '" target="_blank" rel="noopener"><i><svg viewBox="0 0 24 24">' + GI[t[3]] + '</svg></i><b>' + esc(t[0]) + '</b><span>' + esc(t[1]) + '</span></a>'; }).join('') + utr;
    } else if (gv === 'b') {
      inv.innerHTML = '<div class="pd">' + TOP.involve.map(function (t, i) { return '<a class="pdt" href="' + esc(t[2]) + '" target="_blank" rel="noopener">' + img(PH[i], '50% 40%') + '<span class="tx"><b>' + esc(t[0]) + '</b><span>' + esc(t[1]) + '</span></span><i>' + I.arrow + '</i></a>'; }).join('') + '</div>' + bar + utr;
    } else {
      var t = TOP.involve[gtab], g = TOP.nav[3].groups[gtab], cs = gtab === 1 ? TOP.courses.slice(0, 3) : gtab === 2 ? TOP.courses.slice(3) : [];
      inv.innerHTML = '<div class="tt" role="tablist">' + TOP.involve.map(function (x, i) { return '<button role="tab" class="' + (i === gtab ? 'on' : '') + '" data-gt="' + i + '">' + esc(x[0]) + '</button>'; }).join('') + '</div>' +
        '<div class="gp' + (cs.length ? '' : ' two') + '"><span class="ph">' + img(PH[gtab], '50% 40%') + '</span><div class="gp-i"><h3>' + esc(t[0]) + '</h3><p>' + esc(t[1]) + '</p>' + (gtab === 0 ? bar : '') + '<ul class="gl">' + g[1].map(function (l) { return '<li>' + link(l[0], l[1]) + '</li>'; }).join('') + '</ul></div>' +
        (cs.length ? '<div class="gp-c"><p class="eyebrow">Courses and dates</p><div class="courses one"><ul>' + cs.map(cli).join('') + '</ul></div></div>' : '') + '</div>' + utr;
      $$('#inv [data-gt]').forEach(function (b) { b.addEventListener('click', function () { gtab = +b.dataset.gt; involve(); }); });
    }
    var ff = $('#findF'); if (ff) ff.addEventListener('submit', function (e) { e.preventDefault(); toast('New tool, not built in this mock: clubs and academies for ' + $('#fWho').value.toLowerCase() + ', ' + $('#fAge').value.toLowerCase() + '.'); });
    $('#doors').innerHTML = TOP.doors.map(function (d) { return '<a class="door" href="' + esc(d[4]) + '" target="_blank" rel="noopener">' + img(d[2], d[3]) + '<span><b>' + esc(d[0]) + '</b><small>' + esc(d[1]) + '</small></span></a>'; }).join('');
    $('#courses').hidden = gv === 'c';
    $('#courses').innerHTML = '<div class="sq-h"><h3>Courses and dates</h3><a class="more" href="courses.html">Full calendar</a></div><ul>' + TOP.courses.map(cli).join('') + '</ul>';
  }

  // ---- shop, history, the app, sign-up, documents, partners, footer ------------------------------------------------
  var sv = 'd'; // signed off: campaign banner with three kits
  function shop() {
    var P = TOP.products, u = esc(TOP.shop), A = '<a target="_blank" rel="noopener" href="' + u + '" class="', el = $('#shop');
    var card = function (p) { return A + 'prod"><span class="ph">' + img('shop/' + p[0] + '.jpg', p[3]) + '</span><span class="pn"><b>' + esc(p[1]) + '</b><small>$' + p[2] + '</small></span><span class="bar2">Shop now' + I.arrow + '</span></a>'; };
    var body;
    if (sv === 'a') body = '<div class="prow">' + P.map(card).join('') + '</div>';
    else if (sv === 'b') body = '<div class="sb">' + A + 'sb-f"><span class="tx"><small>The 26/27 home kit</small><b>' + esc(P[0][1]) + '</b><em>$' + P[0][2] + '</em><span class="btn navy">Shop now ' + I.arrow + '</span></span>' + img('shop/' + P[0][0] + '.jpg', '50% 15%') + '</a><div class="sb-g">' + P.slice(1, 5).map(card).join('') + '</div></div>';
    else if (sv === 'd') body = '<div class="sd-b">' + img('home/lions-huddle.jpg', '50% 38%') + '</div><div class="sd-g">' + P.slice(0, 3).map(function (p) { return '<a class="sdc" target="_blank" rel="noopener" href="' + esc(TOP.shopKits) + '"><span class="ph">' + img('shop/' + p[0] + '.jpg', p[3]) + '</span><b>' + esc(p[1]) + '</b><small>' + (/^\d/.test(p[2]) ? '$' + p[2] + '.00' : esc(p[2])) + '</small></a>'; }).join('') + '</div>';
    else body = '<div class="sc2">' + P.slice(0, 2).map(function (p) { return A + 'kt">' + img('shop/' + p[0] + '.jpg', '50% 12%') + '<span class="tx"><span><b>' + esc(p[1]) + '</b><small>$' + p[2] + '</small></span><i>' + I.arrow + '</i></span></a>'; }).join('') + '</div><div class="sc-r">' + P.slice(2).map(function (p) { return A + 'smi">' + img('shop/' + p[0] + '.jpg', p[3]) + '<span><b>' + esc(p[1]) + '</b><small>$' + p[2] + '</small></span></a>'; }).join('') + '</div>';
    el.className = 'shop sv-' + sv;
    el.innerHTML = '<div class="wrap"><div class="sh"><div><h2>Official shop</h2><p>The 26/27 kits and the Lions range, from FAS’s official store.</p></div><a class="more" href="' + esc(TOP.shopKits) + '" target="_blank" rel="noopener">Explore shop</a></div>' + body + '</div>';
  }
  var hv = 'a', HV = { a: 'Timeline', b: 'Honours in big numbers', c: 'One year at a time' }, hsel = TOP.history.length - 1;
  try { hv = localStorage.getItem('fas-hist') || 'a'; } catch (e) {}
  if (HV[q.get('hist')]) hv = q.get('hist');
  if (!HV[hv]) hv = 'a';
  function history() {
    var H = TOP.history, el = $('#histBody');
    $('#history').className = 'sec' + (hv === 'b' ? ' cdark' : hv === 'c' ? ' paper' : '');
    if (hv === 'a') el.innerHTML = '<ol class="timeline">' + H.map(function (y) { return '<li><b>' + y[0] + '</b><span>' + esc(y[1]) + '</span></li>'; }).join('') + '</ol>';
    else if (hv === 'b') el.innerHTML = '<div class="hn">' + [['1892', 'Founded', 'Among the oldest football associations in Asia.'], ['4', 'AFF titles', '1998 · 2004 · 2007 · 2012'], ['1984', 'Asian Cup hosts', 'Singapore stages the AFC Asian Cup.'], ['2027', 'Asian Cup', 'Reached on merit for the first time, unbeaten in qualifying.']].map(function (x) { return '<div><b>' + x[0] + '</b><small>' + x[1] + '</small><span>' + x[2] + '</span></div>'; }).join('') + '</div>';
    else {
      el.innerHTML = '<div class="hy-big"><b>' + H[hsel][0] + '</b><p>' + esc(H[hsel][1]) + '</p></div><div class="hy-row" role="tablist">' + H.map(function (y, i) { return '<button role="tab" class="' + (i === hsel ? 'on' : '') + '" data-hy="' + i + '">' + y[0] + '</button>'; }).join('') + '</div>';
      $$('#histBody [data-hy]').forEach(function (b) { b.addEventListener('click', function () { hsel = +b.dataset.hy; history(); }); });
    }
  }
  var av = 'a', AV = { a: 'Text beside three phones', b: 'Dark band, one phone and its features', c: 'Three feature cards' };
  try { av = localStorage.getItem('fas-app') || 'a'; } catch (e) {}
  if (AV[q.get('app')]) av = q.get('app');
  if (!AV[av]) av = 'a';
  // the app band (Hafiz, 8 December, as the SPL site has it): what the app is, the two store badges, a QR to open it on a phone
  // and a way in from the browser, beside three screens of the app itself. The badges are Google's and Apple's own files and
  // lead nowhere yet: the app is not in the stores. The three options this replaced are in the history.
  function app() {
    var el = $('#app'), ph = function (s) { return '<span class="phone"><img src="assets/app/web-' + s + '.jpg" alt="" loading="lazy"></span>'; };
    el.className = 'appsec';
    el.innerHTML = '<div class="wrap"><div class="apb"><div class="apb-t"><p class="apb-k">On Android and iPhone</p><h2>The FAS app</h2>' +
      '<p class="apb-p">News, fixtures and results for the Lions and the Lionesses, with tickets, the shop and your membership card. Follow your teams and the app keeps up with them.</p>' +
      '<p class="apb-b"><a href="app/" aria-label="Get it on Google Play"><img src="assets/brands/google-play-badge.png" alt="Get it on Google Play" class="b-play" style="height:78px;width:auto;margin:-13px -11px"></a><a href="app/" aria-label="Download on the App Store"><img src="assets/brands/app-store-badge.svg" alt="Download on the App Store" class="b-apple" style="height:52px;width:auto"></a></p>' +
      '<div class="apb-q"><img src="assets/app/qr-app.png" alt="QR code: open the app on your phone" width="120" height="120"><p>Scan with your phone to open the app.<a href="app/">Or try it in the browser</a><a href="fas.apk" download="FAS.apk">Download the Android app</a></p></div></div>' +
      '<div class="apb-ph" aria-hidden="true">' + ['shop', 'home', 'card'].map(ph).join('') + '</div></div></div>';
  }
  var jv = 'a'; // signed off: dark band with the membership panel
  function join() {
    var m = upcoming().filter(function (x) { return x.tickets; })[0], k = m && ko(m), el = $('#join');
    var h = acct.in ? 'You are on the list' : 'Never miss a match';
    var p = acct.in ? 'Alerts are on for ' + esc(listNames() || 'no teams yet') + '.' : 'Match alerts, ticket reminders and news for the teams you follow.';
    var form = function (dark) { return acct.in ? '<button class="btn ' + (dark ? 'sky' : 'navy') + '" data-acct>Manage your alerts</button>' : '<form class="field' + (dark ? ' dark' : '') + '" id="joinF"><input id="joinE" type="email" autocomplete="off" placeholder="Your email" aria-label="Your email"><button class="btn ' + (dark ? 'sky' : 'navy') + ' sm" type="submit">Sign up ' + I.arrow + '</button></form>'; };
    el.className = 'join jv-' + jv;
    if (jv === 'a') el.innerHTML = '<div class="wrap jn"><i class="bell">' + I.bell + '</i><h2>' + h + '</h2><p>' + p + '</p>' + form(true) +
      (m ? '<div class="mem"><div class="mem-t"><span>Upcoming match · ' + esc(m.h[1]) + ' v ' + esc(m.a[1]) + ', ' + esc(m.venue) + '</span><span><b>' + day(k) + ', ' + time(k) + '</b></span></div><div class="mem-b"><div><p class="eyebrow">Next phase · membership</p><h3>Priority access to football</h3><p>Presale windows, member pricing and members’ events, on the same account. Nothing here is on sale yet: benefits and price are FAS’s to set.</p></div><a class="btn red" href="' + esc(m.tickets) + '" target="_blank" rel="noopener">Tickets for Saturday ' + I.arrow + '</a></div></div>' : '') + '</div>';
    else if (jv === 'b') el.innerHTML = '<div class="wrap jb"><div><p class="eyebrow">Your FAS account</p><h2>' + h + '</h2><p>' + p + '</p>' + form(false) + '<p class="fine">Free to join. Membership and loyalty come next, on the same account.</p></div>' +
      (m ? '<div class="yours"><span class="lbl">Upcoming match' + (rel(k) ? ' · ' + rel(k) : '') + '</span><div class="vs">' + pic(m.h) + esc(m.h[1]) + ' <em>v</em> ' + pic(m.a) + esc(m.a[1]) + '</div><p>' + esc(m.label) + ' · ' + esc(m.comp) + '<br>' + day(k) + ', ' + time(k) + ' · ' + esc(m.venue) + '</p><div class="row"><a class="btn red sm" href="tickets.html">Buy tickets' + (m.price ? ' · ' + esc(m.price.toLowerCase()) : '') + '</a></div></div>' : '') + '</div>';
    else el.innerHTML = '<div class="wrap jc"><div><h2>' + h + '</h2><p>' + p + '</p></div>' + form(true) + '</div>';
    var f = $('#joinF'); if (f) f.addEventListener('submit', function (e) { e.preventDefault(); var v = $('#joinE').value.trim(); if (/^\S+@\S+\.\S+$/.test(v)) { acct.email = v; try { sessionStorage.setItem('fas-email', v); } catch (x) {} acct.mode = 'create'; } acct.step = 1; sheet('sheetAcct'); if (!v) setTimeout(function () { var i = $('#email'); if (i) i.focus(); }, 400); });
    $$('#join [data-acct]').forEach(function (b) { b.addEventListener('click', function () { sheet('sheetAcct'); }); });
  }
  var fv = 'b'; // signed off: moving partner strip, full site map footer
  function foot() {
    var total = TOP.docs.reduce(function (a, d) { return a + d[1]; }, 0);
    $('#docs').innerHTML = '<div class="wrap dc"><div><p class="eyebrow">Documents</p><h3>Rules, regulations and policies</h3><p>' + total + ' documents on fas.org.sg today, in one searchable library.</p><form class="field" id="docF"><input id="docQ" type="search" placeholder="Search documents" aria-label="Search documents"><button class="btn navy sm" type="submit">Search</button></form></div><ul>' +
      TOP.docs.map(function (d) { return '<li><a href="https://fas.org.sg/resources/" target="_blank" rel="noopener"><span>' + esc(d[0]) + '</span><b>' + d[1] + '</b></a></li>'; }).join('') + '</ul></div>';
    $('#docF').addEventListener('submit', function (e) { e.preventDefault(); toast('New tool, not built in this mock: document search' + ($('#docQ').value ? ' for “' + $('#docQ').value + '”' : '') + '.'); });
    var logos = TOP.partners.map(function (p) { return '<span><img src="assets/partners/' + p[1] + '" alt="' + esc(p[0]) + '" loading="lazy"></span>'; }).join('');
    $('#partners').innerHTML = '<h2>Partners of the Football Association of Singapore</h2><div class="tick"><div class="track">' + logos + logos.replace(/alt="[^"]*"/g, 'alt=""') + '</div></div>'; film();
    $('#foot').innerHTML = '<div class="wrap"><p class="safe"><b>Football should be safe for everyone.</b> ' + link('Safe Sport policy', 'https://fas.org.sg/about-fas/fas-safe-sport-policy/') + link('Report a concern', null) + link('Disciplinary matters', 'https://fas.org.sg/news/disciplinary-matters/') + link('Anti-doping', 'https://fas.org.sg/football-science/anti-doping-in-sport/') + '</p>' +
      '<div class="fmain"><ul>' + TOP.foot.map(function (l) { return '<li>' + link(l[0], l[1]) + '</li>'; }).join('') + '</ul><div class="fr"><img src="assets/fas-crest.png" alt="" width="72" height="72"><div class="soc">' + TOP.social.map(function (s) { return '<a href="' + esc(s[1]) + '" target="_blank" rel="noopener" aria-label="' + esc(s[0]) + '">' + SOC[s[0]] + '</a>'; }).join('') + '</div></div></div>' +
      '<div class="legal"><span>© 2026 Football Association of Singapore · Jalan Besar Stadium, 100 Tyrwhitt Road, Singapore 207542 · 6880 3199</span><span>' + link('Privacy', null) + link('Site map', null) + '</span></div>' +
      '<p class="mocknote">A mock by Stackform Studios. Content is FAS’s own, taken from fas.org.sg, spl.sg and FAS TV, last checked on 4 December 2026. Links marked New are pages the new site adds. Text in [BRACKETS] is for FAS to confirm.</p></div>';
  }
  function footMore() {
    var F = $('#foot'), g = function (s) { var e = $(s, F); return e ? e.outerHTML : ''; }, safe = g('.safe'), legal = g('.legal'), note = g('.mocknote'), soc = g('.soc');
    $('#docs').hidden = fv !== 'a'; $('#partners').className = 'partners' + (fv === 'c' ? ' still' : '');
    if (fv === 'b') F.innerHTML = '<div class="wrap">' + safe + '<div class="fmap">' + TOP.nav.concat([TOP.about]).map(function (n) { var all = []; n.groups.forEach(function (x) { all = all.concat(x[1]); }); return '<div><h4>' + esc(n.t) + '</h4>' + all.slice(0, 9).map(function (l) { return link(l[0], l[1]); }).join('') + '</div>'; }).join('') + '</div><div class="fbar"><img src="assets/fas-crest.png" alt="" width="64" height="64">' + soc + '</div>' + legal + note + '</div>';
    if (fv === 'c') {
      F.innerHTML = '<div class="wrap"><div class="fline"><img src="assets/fas-crest.png" alt="" width="56" height="56">' + TOP.foot.map(function (l) { return link(l[0], l[1]); }).join('') + soc + '</div>' + legal + note + '</div>';
      $('#partners .track').innerHTML = TOP.partners.map(function (p) { return '<span><img src="assets/partners/' + p[1] + '" alt="' + esc(p[0]) + '" loading="lazy"></span>'; }).join('');
    }
  }
  // ---- the article page --------------------------------------------------------------------------------------------
  function article() {
    var m = upcoming().filter(function (x) { return x.tickets; })[0], k = m && ko(m);
    $('#artSide').innerHTML = (m ? '<h4>Next match</h4><a class="nm2" href="tickets.html"><b>' + pic(m.h) + esc(m.h[1]) + ' <em>v</em> ' + esc(m.a[1]) + pic(m.a) + '</b><span>' + esc(m.label) + ' · ' + day(k) + ', ' + time(k) + '<br>' + esc(m.venue) + '</span><u>Buy tickets</u></a>' : '') +
      '<h4>More on the Lions</h4>' + TOP.news.filter(function (s) { return s.cat === 'lions'; }).map(function (s) { return '<a class="wi" href="' + esc(s.h) + '" target="_blank" rel="noopener"><span><small><b>' + dshort(s.date) + '</b></small>' + esc(s.t) + '</span>' + img(s.img, s.pos) + '</a>'; }).join('') +
      '<a class="wi" href="https://fas.org.sg/road-to-riyadh/" target="_blank" rel="noopener"><span><small><b>Road to Riyadh</b></small>The Lions are going to the AFC Asian Cup Saudi Arabia 2027</span></a>';
    $('#artMore').innerHTML = TOP.news.filter(function (s) { return s.cat !== 'coach'; }).slice(0, 3).map(function (s) { return '<a class="tile" href="' + esc(s.h) + '" target="_blank" rel="noopener">' + img(s.img, s.pos) + '<span class="tx"><span class="cat">' + esc(TOP.cats[s.cat]) + '</span><b>' + esc(s.t) + '</b><span class="meta">' + dshort(s.date) + (s.min ? ' · ' + s.min + ' min read' : '') + '</span></span></a>'; }).join('');
    var c = $('#copyLink'); if (c && !c.dataset.on) { c.dataset.on = 1; c.addEventListener('click', function () { var u = 'https://fas.org.sg/lions-take-valuable-lessons-from-paraguay-test-despite-defeat/'; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { toast('Link copied.'); }, function () { toast(u); }); });
      addEventListener('scroll', function () { var h = document.documentElement.scrollHeight - innerHeight; $('#readbar').style.width = (h > 0 ? Math.min(100, scrollY / h * 100) : 0) + '%'; }, { passive: true }); }
  }
  document.addEventListener('click', function (e) { var a = e.target.closest('[data-home]'); if (!a) return; if (document.referrer && history.length > 1) { e.preventDefault(); history.back(); } });
  // ---- the tickets page --------------------------------------------------------------------------------------------
  function tickets() {
    var m = upcoming().filter(function (x) { return x.tickets; })[0], M = TOP.matchday, k = m && ko(m), el = $('#tk');
    var mrt = M.mrt.map(function (s) { return '<span><i style="background:' + s[2] + '">' + s[1] + '</i>' + esc(s[0]) + '</span>'; }).join('');
    var poster = m && m.team === 'lionesses' && m.a[0] === 'BAN';
    var later = TOP.ahead.map(function (x) { return '<li><span class="d">' + x[0] + '</span><span class="w"><b>' + esc(x[1]) + '</b><small>' + x[2] + ' · fixtures and tickets to follow</small></span><button class="btn line sm" data-alert>Tell me when tickets go on sale</button></li>'; }).join('');
    el.innerHTML = '<div class="wrap"><p class="crumb"><a href="home.html">Home</a> / Tickets</p><h1>Tickets</h1>' +
      (m ? '<section class="tk-on"><h2>On sale now</h2><div class="tk-m' + (poster ? '' : ' np') + '">' + (poster ? '<a class="tk-p" href="' + esc(m.tickets) + '" target="_blank" rel="noopener"><img src="assets/img/lionesses-bangladesh.jpg" alt="Women’s ‘A’ International: Singapore v Bangladesh, Saturday 5 December, 7.30pm, Jalan Besar Stadium"></a>' : '') +
        '<div class="tk-i"><p class="tk-c">' + esc(m.label) + ' · ' + esc(m.comp) + (rel(k) ? ' · ' + rel(k) : '') + '</p><h3>' + pic(m.h) + esc(m.h[1]) + ' <em>v</em> ' + esc(m.a[1]) + pic(m.a) + '</h3><p class="tk-w"><b>' + day(k) + ', ' + time(k) + '</b><br>' + esc(m.venue || M.ground) + '</p>' +
        (m.set ? (m.adult || m.conc ? '<dl class="tk-pr">' + (m.adult ? '<div><dt>Adult</dt><dd>' + esc(m.adult) + '</dd></div>' : '') + (m.conc ? '<div><dt>Concession</dt><dd>' + esc(m.conc) + '</dd></div>' : '') + '</dl>' : '') : '<dl class="tk-pr"><div><dt>Adult</dt><dd>$15</dd></div><div><dt>Concession</dt><dd>$7.50</dd></div></dl>') +
        '<a class="btn red" href="' + esc(m.tickets) + '" target="_blank" rel="noopener">Buy tickets' + (/ticketek/i.test(m.tickets) ? ' on Ticketek ' : ' ') + I.ext + '</a>' +
        '<p class="tk-n">Tickets are sold online only. There is no box office and no sales at the ground on matchday.</p></div></div></section>' +
        '<section class="tk-go"><h2>Before you go</h2><div class="tk-f"><div><h3>Getting there</h3><p class="mrt">' + mrt + '</p><p>' + esc(M.ground) + '<br>' + esc(M.address) + '</p></div>' + M.facts.slice(1).map(function (f) { return '<div><h3>' + esc(f[0]) + '</h3><p>' + (f[2] ? link(f[1], f[2]) : esc(f[1])) + '</p></div>'; }).join('') + '<div><h3>The ground</h3><p>' + link(M.video[0], M.video[1]) + '</p></div></div></section>' : '') +
      '<section class="tk-next"><h2>Coming up</h2><ul>' + later + '<li><span class="d">22 Jan</span><span class="w"><b>AIA Singapore Premier League restarts</b><small>League tickets are sold by the league</small></span><a class="btn line sm" href="https://spl-sg-site.vercel.app/site.html" target="_blank" rel="noopener">Go to spl.sg ' + I.ext + '</a></li></ul></section>' +
      '<section class="tk-help"><h2>Good to know</h2><dl><div><dt>Where do I buy?</dt><dd>On Ticketek, through the Buy tickets button on this page. FAS does not sell tickets anywhere else.</dd></div><div><dt>Can I buy at the stadium?</dt><dd>No. Sales are online only, including on matchday.</dd></div><div><dt>Who can buy a concession ticket?</dt><dd>[CONCESSION RULES: FAS TO CONFIRM]</dd></div><div><dt>Refunds, accessible seating and group bookings</dt><dd>[FAS TO CONFIRM]</dd></div></dl></section></div>';
    $$('[data-alert]', el).forEach(function (b) { b.addEventListener('click', function () { if (acct.in) { toast('You will get an email when tickets go on sale.'); return; } acct.step = 1; acct.email = ''; sheet('sheetAcct'); }); });
  }
  // ---- inner pages: a national team, a competition, referees, documents ---------------------------------------------
  var FL = { 'Cambodia': 'KHM', 'Indonesia': 'IDN', 'Laos': 'LAO', 'Seychelles': 'SEY', 'Saudi Arabia': 'KSA', 'Lebanon': 'LBN', 'Jordan': 'JOR', 'Islamic Republic of Iran': 'IRN', 'Bhutan': 'BHU', 'Singapore': 'SGP', 'Bangladesh': 'BAN', 'Brazil': 'BRA', 'Paraguay': 'PAR', 'Hong Kong, China': 'HKG', 'India': 'IND', 'Thailand': 'THA', 'Myanmar': 'MYA', 'Malaysia': 'MAS', 'Maldives': 'MDV', 'Nepal': 'NEP' };
  function flag(n) { return FL[n] ? '<img src="assets/flags/' + FL[n] + '.png" alt="">' : ''; }
  function pres() { var p = (TOP.pres || {})[PG]; return p ? '<p class="pres"><span>' + p[0] + '</span><img src="assets/partners/' + p[1] + '" alt="' + p[2] + '"></p>' : ''; }
  function pgHead(crumbs, h1, sub, tabs) {
    return '<p class="crumb"><a href="home.html">Home</a> / ' + crumbs + '</p><h1>' + esc(h1) + '</h1>' + (sub ? '<p class="pg-sub">' + sub + '</p>' : '') + pres() +
      (tabs ? '<nav class="subnav" aria-label="On this page">' + tabs.map(function (t) { return '<a href="#' + t.toLowerCase().replace(/[^a-z]+/g, '-') + '">' + t + '</a>'; }).join('') + '</nav>' : '');
  }
  function alertBtn(el, msg) { $$('[data-alert]', el).forEach(function (b) { b.addEventListener('click', function () { if (acct.in) { toast(msg); return; } acct.step = 1; acct.email = ''; sheet('sheetAcct'); }); }); }
  function jump(el) { $$('.subnav a', el).forEach(function (a) { a.addEventListener('click', function (e) { var t = document.getElementById(a.getAttribute('href').slice(1)); if (!t) return; e.preventDefault(); scrollTo({ top: t.getBoundingClientRect().top + scrollY - 130, behavior: reduce ? 'auto' : 'smooth' }); }); }); }

  // ---- a team's results (three ways while Hafiz chooses) and a course's modules (three ways) ----
  var tv = 'a'; // membership tiers: four cards (Hafiz, 4 Dec, option A). The next-match band stays as it was.
  var rsv = 'a', cmv = 'a', spv = 'a'; // picked by Hafiz, 3 Dec: results A (no played/won/drawn/lost line), course modules A, shop A
  function resList(R) {
    var out = function (r) { var h = r[1] === 'Singapore', f = h ? r[2][0] : r[2][1], a = h ? r[2][1] : r[2][0]; return f > a ? 'W' : f < a ? 'L' : 'D'; };
    var word = { W: 'Won', D: 'Drew', L: 'Lost' }, chip = function (o) { return '<i class="o o-' + o + '" title="' + word[o] + '">' + o + '</i>'; };
    var wrap = function (r, inner) { return r[5] ? '<li><a href="' + esc(r[5]) + '"' + (/^http/.test(r[5]) ? ' target="_blank" rel="noopener"' : '') + '>' + inner + '</a></li>' : '<li><span>' + inner + '</span></li>'; };
    var n = { W: 0, D: 0, L: 0 }; R.forEach(function (r) { n[out(r)]++; });
    var sum = '<p class="rs-sum"><b>' + R.length + '</b> played<b>' + n.W + '</b> won<b>' + n.D + '</b> drawn<b>' + n.L + '</b> lost</p>';
    var years = []; R.forEach(function (r) { var y = r[0].slice(-4); if (years.indexOf(y) < 0) years.push(y); });
    var by = function (fn, cls) { return years.map(function (y) { return '<h3 class="rs-y">' + y + '</h3><ul class="' + cls + '">' + R.filter(function (r) { return r[0].slice(-4) === y; }).map(fn).join('') + '</ul>'; }).join(''); };
    var dm = function (r) { return r[0].slice(0, -5); };
    if (rsv === 'b') return '<div class="rs-form"><span>Last five</span>' + R.slice(0, 5).map(function (r) { return chip(out(r)); }).join('') + '</div>' + sum + '<ul class="rsb">' + R.map(function (r) {
      var h = r[1] === 'Singapore', opp = h ? r[3] : r[1], o = out(r);
      return wrap(r, chip(o) + '<span class="op">' + flag(opp) + esc(opp) + '</span><b class="sc">' + (h ? r[2][0] : r[2][1]) + '–' + (h ? r[2][1] : r[2][0]) + '</b><span class="c">' + esc(r[4]) + '</span><span class="d">' + r[0] + '</span>'); }).join('') + '</ul><p class="pg-note">Singapore’s score is shown first.</p>';
    if (rsv === 'c') return sum + by(function (r) { var o = out(r), hw = r[2][0] > r[2][1], aw = r[2][1] > r[2][0];
      return wrap(r, '<small>' + dm(r) + ' · ' + esc(r[4]) + '</small><span class="t' + (hw ? ' w' : '') + '">' + flag(r[1]) + esc(r[1]) + '<b>' + r[2][0] + '</b></span><span class="t' + (aw ? ' w' : '') + '">' + flag(r[3]) + esc(r[3]) + '<b>' + r[2][1] + '</b></span>' + chip(o)); }, 'rsc');
    return by(function (r) { return wrap(r, '<span class="d">' + dm(r) + '</span><span class="h' + (r[1] === 'Singapore' ? ' me' : '') + '">' + esc(r[1]) + flag(r[1]) + '</span><b class="sc">' + r[2][0] + '–' + r[2][1] + '</b><span class="a' + (r[3] === 'Singapore' ? ' me' : '') + '">' + flag(r[3]) + esc(r[3]) + '</span><span class="c">' + esc(r[4]) + '</span>' + chip(out(r))); }, 'rsa');
  }
  function modList(cap, heads, cols) {
    var li = function (c) { return c.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join(''); }, h3 = cap ? '<h3>' + esc(cap) + '</h3>' : '';
    if (cmv === 'b') return '<div class="cm cm-b">' + h3 + heads.map(function (h, i) { return '<div class="r"><h4>' + esc(h) + '<small>' + cols[i].length + '</small></h4><ul' + (cols[i].length > 4 ? ' class="two"' : '') + '>' + li(cols[i]) + '</ul></div>'; }).join('') + '</div>';
    if (cmv === 'c') return '<div class="cm cm-c">' + h3 + '<div class="seg" role="tablist">' + heads.map(function (h, i) { return '<button role="tab" aria-selected="' + (i ? 'false' : 'true') + '" data-mt="' + i + '">' + esc(h) + '<small>' + cols[i].length + '</small></button>'; }).join('') + '</div>' + heads.map(function (h, i) { return '<ul class="' + (cols[i].length > 4 ? 'two' : '') + '"' + (i ? ' hidden' : '') + '>' + li(cols[i]) + '</ul>'; }).join('') + '</div>';
    return '<div class="cm cm-a">' + h3 + '<div class="g n' + Math.min(heads.length, 4) + '">' + heads.map(function (h, i) { return '<div class="pn"><h4>' + esc(h) + '<small>' + cols[i].length + '</small></h4><ul>' + li(cols[i]) + '</ul></div>'; }).join('') + '</div></div>';
  }

  // the squad as interactive cards (Hafiz chose A, 3 Dec): on hover or tap the photo changes to the player's own pose
  // and the card shows caps, goals and debut. Those three come from the admin's Squads module; unset ones show in brackets.
  function squadPics(S, k) {
    return '<div class="plc">' + S.g.map(function (g) { return '<h3>' + esc(g[0]) + '</h3><ul>' + g[1].map(function (p) {
      var st = '<span class="st"><span><em>Caps</em>' + esc(p.caps || '[CAPS]') + '</span><span><em>Goals</em>' + esc(p.goals || '[GOALS]') + '</span><span><em>Debut</em>' + esc(p.debut || '[DEBUT]') + '</span></span>';
      var name = '<span class="tx">' + (p.num ? '<i>' + esc(p.num) + '</i>' : '') + '<b>' + esc(p.name) + '</b><small>' + esc(p.club) + '</small>' + st + '</span>';
      return '<li><a class="card' + (p.photo ? '' : ' none') + '" href="player.html?team=' + (k || 'lions') + '&id=' + esc(p.id) + '" aria-label="' + esc(p.name) + '"><span class="f">' + (p.photo ? '<img src="' + esc(p.photo) + '" alt="" loading="lazy">' + (p.pose ? '<img class="alt" src="' + esc(p.pose) + '" alt="" loading="lazy">' : '') : '<img class="cr" src="assets/fas-crest.png" alt="">') + name + '</span></a></li>'; }).join('') + '</ul>'; }).join('') + '</div>';
  }
  // ---- a player: the portrait, the facts FAS holds, stories that name them, and the rest of their line ----
  function playerPage() {
    var k = q.get('team') === 'lionesses' ? 'lionesses' : 'lions', W = k === 'lionesses', T = TOP.teams[W ? 1 : 0], L = TOP.squadList(k).filter(function (p) { return p.show; }), el = $('#pg');
    var p = L.filter(function (x) { return x.id === q.get('id'); })[0] || L.filter(function (x) { return x.photo; })[0] || L[0];
    var one = { Goalkeepers: 'Goalkeeper', Defenders: 'Defender', Midfielders: 'Midfielder', Forwards: 'Forward' }[p.pos] || p.pos, last = p.name.split(' ').slice(-1)[0];
    var news = TOP.news.filter(function (s) { return s.t.indexOf(p.name) >= 0 || (last.length > 4 && s.t.indexOf(last) >= 0); }).slice(0, 3);
    var same = L.filter(function (x) { return x.pos === p.pos && x !== p; });
    var fact = function (a, b) { return '<div><dt>' + a + '</dt><dd>' + b + '</dd></div>'; };
    document.title = p.name + ' · FAS';
    el.innerHTML = '<div class="wrap"><p class="crumb"><a href="home.html">Home</a> / National Teams / <a href="' + k + '.html#squad">' + T.t + '</a></p>' +
      '<div class="ply"><div class="ply-p">' + (p.photo ? '<img src="' + esc(p.photo) + '" alt="' + esc(p.name) + '">' + (p.pose ? '<img class="alt" src="' + esc(p.pose) + '" alt="">' : '') : '<img class="cr" src="assets/fas-crest.png" alt="">') + '</div>' +
      '<div class="ply-t">' + (p.num ? '<span class="ply-n">' + esc(p.num) + '</span>' : '') + '<h1>' + esc(p.name) + '</h1><p class="pg-sub">' + one + ' · ' + esc(p.club) + '</p>' +
      '<dl class="ply-s">' + fact('Caps', esc(p.caps || '[CAPS]')) + fact('Goals', esc(p.goals || '[GOALS]')) + fact('Debut', esc(p.debut || '[DEBUT]')) + '</dl>' +
      '<dl class="pg-facts col">' + fact('Team', '<a href="' + k + '.html">' + T.t + '</a>') + fact('Position', one) + fact('Club', esc(p.club)) + (p.num ? fact('Shirt number', esc(p.num)) : '') + fact('Born', '[DATE AND PLACE OF BIRTH]') + '</dl>' +
      '<p class="bt"><button class="btn red" data-alert>Follow ' + esc(p.name.split(' ')[0]) + '</button><a class="btn ghost dk" href="shop.html">Shop the kit</a></p></div></div>' +
      (news.length ? '<section id="news"><h2>In the news</h2><div class="rel">' + news.map(function (s) { return '<a class="tile" href="' + esc(s.h) + '" target="_blank" rel="noopener">' + img(s.img, s.pos) + '<span class="tx"><b>' + esc(s.t) + '</b><span class="meta">' + dshort(s.date) + '</span></span></a>'; }).join('') + '</div></section>' : '') +
      (same.length ? '<section id="more"><h2>More ' + p.pos.toLowerCase() + '</h2>' + squadPics({ g: [[p.pos, same]] }, k).replace(/<h3>[^<]*<\/h3>/, '') + '</section>' : '') +
      '<p class="pg-note"><a class="tlink" href="' + k + '.html#squad">The full ' + T.t + ' squad</a></p></div>';
    alertBtn(el, 'You will get news and match alerts about ' + p.name + '.');
  }
  // ---- after the match: a five-question survey, sent by email and alert at full time (FAS strategy: the supporter journey) ----
  function surveyPage() {
    var el = $('#pg'), m = TOP.matches.filter(function (x) { return x.score && (x.team === 'lions' || x.team === 'lionesses'); }).sort(function (a, b) { return ko(b) - ko(a); })[0], A = {}, done = false;
    var Qs = [['overall', 'How was your matchday?'], ['entry', 'Getting into the ground'], ['food', 'Food and drink'], ['mood', 'The atmosphere']];
    var stars = function (k) { return '<div class="sv-s" role="radiogroup" aria-label="' + k + '">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" data-k="' + k + '" data-n="' + n + '" aria-pressed="' + (A[k] === n) + '" class="' + (A[k] >= n ? 'on' : '') + '">' + n + '</button>'; }).join('') + '</div>'; };
    var draw = function () {
      var p = m ? parts(ko(m)) : null, head = '<p class="crumb"><a href="home.html">Home</a> / <a href="tickets.html">Tickets</a></p><h1>How was it?</h1><p class="pg-sub">' + (m ? esc(m.h[1]) + ' ' + m.score[0] + '–' + m.score[1] + ' ' + esc(m.a[1]) + ' · ' + p.day + ' ' + p.month + (m.venue ? ' · ' + esc(m.venue) : '') : 'Your last match') + '</p>';
      if (done) { el.innerHTML = '<div class="wrap sv">' + head + '<div class="ap-done"><p class="big">Thank you. That goes straight to the people who run matchday.</p><p class="lead">Your answers are read with everyone else’s after each match.</p><p style="margin-top:22px"><a class="btn red" href="tickets.html">See the next match</a><a class="btn ghost dk" href="home.html">Back to FAS</a></p></div></div>'; return; }
      el.innerHTML = '<div class="wrap sv">' + head + '<form class="sv-f" id="svF" novalidate><p class="lead">Five questions. Under a minute. 1 is poor, 5 is excellent.</p>' + Qs.map(function (x) { return '<div class="sv-q"><b>' + x[1] + '</b>' + stars(x[0]) + '</div>'; }).join('') +
        '<div class="sv-q"><b>Would you come again?</b><div class="sv-s yn">' + ['Yes', 'Maybe', 'No'].map(function (v) { return '<button type="button" data-k="again" data-n="' + v + '" class="' + (A.again === v ? 'on' : '') + '">' + v + '</button>'; }).join('') + '</div></div>' +
        '<label class="fl wide" for="svT"><span>One thing we should fix <i>optional</i></span><textarea id="svT" rows="3" maxlength="400">' + esc(A.text || '') + '</textarea></label>' +
        '<p class="ap-err" id="svE" hidden>Please answer the first question.</p><div class="ap-nav"><span></span><button class="btn navy">Send</button></div><p class="fine"><b>This is a mock.</b> Your scores are kept in this browser, without your name, so the dashboard can count them. What you type is not kept.</p></form></div>';
      $$('.sv-s button', el).forEach(function (b) { b.addEventListener('click', function () { A.text = $('#svT').value; A[b.dataset.k] = isNaN(+b.dataset.n) ? b.dataset.n : +b.dataset.n; draw(); }); });
      $('#svF').addEventListener('submit', function (e) { e.preventDefault(); if (!A.overall) { $('#svE').hidden = false; return; } try { var SL = JSON.parse(localStorage.getItem('fas-surveys') || '[]'); if (!Array.isArray(SL)) SL = []; SL.push({ at: Date.now(), match: m ? m.h[1] + ' v ' + m.a[1] : '', overall: A.overall, entry: A.entry || 0, food: A.food || 0, mood: A.mood || 0, again: A.again || '' }); localStorage.setItem('fas-surveys', JSON.stringify(SL.slice(-500))); } catch (x) {} LOG('survey', m ? m.h[1] + ' v ' + m.a[1] : ''); done = true; draw(); scrollTo(0, 0); });
    };
    draw();
  }
  // ---- report an incident at a ground: reaches the control room during a match (FAS strategy: Security) ----
  function reportPage() {
    var el = $('#pg'), G = TOP.matchday.grounds, T = ['Someone needs medical help', 'Something unsafe', 'Abuse or discrimination', 'A lost child or person', 'Lost property', 'Something else'], ref = null;
    var draw = function () {
      var head = '<p class="crumb"><a href="home.html">Home</a> / Matchday</p><h1>Report an incident</h1>';
      if (ref) { el.innerHTML = '<div class="wrap sv">' + head + '<div class="ap-done"><p class="big">Received. Your reference is ' + ref + '.</p><p class="lead">On a matchday this goes to the control room at the ground, and a steward is sent if one is needed. [RESPONSE TIMES: FAS TO CONFIRM]</p><dl><div><dt>What</dt><dd>' + esc(F.type) + '</dd></div><div><dt>Where</dt><dd>' + esc(F.ground) + (F.where ? ', ' + esc(F.where) : '') + '</dd></div></dl><p><a class="btn ghost dk" href="home.html">Back to FAS</a></p></div></div>'; return; }
      el.innerHTML = '<div class="wrap sv">' + head + '<p class="pg-sub">At a match or a FAS ground. Tell us what you saw and where.</p><p class="sv-999"><b>In an emergency call 995 for an ambulance or 999 for the police.</b> Then tell the nearest steward.</p>' +
        '<form class="sv-f" id="rpF" novalidate><div class="fg"><label class="fl wide" for="rpT"><span>What is happening?</span><select id="rpT" required><option value="">Choose</option>' + T.map(function (t) { return '<option>' + t + '</option>'; }).join('') + '</select></label>' +
        '<label class="fl" for="rpG"><span>Ground</span><select id="rpG" required>' + G.map(function (g) { return '<option' + (g === TOP.matchday.ground ? ' selected' : '') + '>' + esc(g) + '</option>'; }).join('') + '</select></label>' +
        '<label class="fl" for="rpW"><span>Where in the ground</span><input id="rpW" placeholder="Stand, block, row or gate" maxlength="80"></label>' +
        '<label class="fl wide" for="rpD"><span>What did you see?</span><textarea id="rpD" rows="4" maxlength="600" required></textarea></label>' +
        '<label class="fl wide" for="rpP"><span>A photo <i>optional</i></span><input id="rpP" type="file" accept="image/*"></label>' +
        '<label class="fl wide" for="rpC"><span>Your mobile number <i>optional</i></span><input id="rpC" type="tel" inputmode="tel" autocomplete="off" maxlength="20"><small>Only so a steward can find you. Leave it empty to report without your name.</small></label></div>' +
        '<p class="ap-err" id="rpE" hidden>Please say what is happening and what you saw.</p><div class="ap-nav"><span></span><button class="btn red">Send report</button></div><p class="fine"><b>This is a mock.</b> Only the kind of incident and the ground are kept, in this browser, so the dashboard can count them. Nothing else you type is sent or saved.</p></form></div>';
      $('#rpF').addEventListener('submit', function (e) { e.preventDefault(); F = { type: $('#rpT').value, ground: $('#rpG').value, where: $('#rpW').value.trim() }; if (!F.type || !$('#rpD').value.trim()) { $('#rpE').hidden = false; return; } ref = 'FAS-' + String(Date.now()).slice(-6); try { var IL = JSON.parse(localStorage.getItem('fas-incidents') || '[]'); if (!Array.isArray(IL)) IL = []; IL.push({ at: Date.now(), ref: ref, type: F.type, ground: F.ground }); localStorage.setItem('fas-incidents', JSON.stringify(IL.slice(-500))); } catch (x) {} LOG('incident', F.type); draw(); scrollTo(0, 0); });
    };
    var F = {}; draw();
  }
  // ---- every competition on one page: what is built here opens here, the rest opens where it lives today ----
  function compsPage() {
    var el = $('#pg'), key = { 'sfl1.html': TOP.sfl }, iso = new Date(now().getTime() + 8 * 36e5).toISOString().slice(0, 10);
    Object.keys(TOP.leagues).forEach(function (k) { key['sfl1.html?c=' + k] = TOP.leagues[k]; });
    var card = function (c) {
      var L = key[c[2]], top, line = c[1] || '';
      if (L) { var rows = L.table && L.table.length ? L.table : null, fx = L.games.filter(function (g) { return !g.s && g.d >= iso; }).length, rs = L.games.filter(function (g) { return g.s; }).length;
        top = rows ? esc(L.clubs[rows[0][0]]) + (fx ? ' lead on ' : ' finished top on ') + rows[0][8] + ' points' : L.groups ? Object.keys(L.groups).length + ' tables' : 'Knockout';
        line = top + ' · ' + rs + ' results' + (fx ? ' · ' + fx + ' fixtures to come' : ''); }
      return '<li><a href="' + esc(c[2]) + '"' + (/^http/.test(c[2]) ? ' target="_blank" rel="noopener"' : '') + '><span class="vs2">' + esc(c[0]) + '</span><span class="c">' + (L ? line : (line ? esc(line) + ' · ' : '') + 'Opens on ' + c[2].replace(/^https?:\/\/(www\.)?/, '').split('/')[0]) + '</span></a></li>'; };
    el.innerHTML = '<div class="wrap">' + pgHead('Competitions', 'Competitions', 'Every league and cup FAS runs, with tables, fixtures and results.', TOP.comps.map(function (g) { return g[0]; })) +
      TOP.comps.map(function (g) { return '<section id="' + g[0].toLowerCase().replace(/[^a-z]+/g, '-') + '"><h2>' + esc(g[0]) + '</h2><ul class="rows links">' + g[1].map(card).join('') + '</ul></section>'; }).join('') +
      '<p class="pg-note">Tables and results as fas.org.sg showed them on 4 December 2026. Live, they come from the data provider’s feed.</p></div>';
    jump(el);
  }
  // ---- about FAS: who it is, what it is for, who governs it, its members and its reports, as FAS publishes them ----
  function aboutPage() {
    var el = $('#pg'), C = TOP.corp, f = 'https://fas.org.sg/', M = C.council.members, role = function (r) { return M.filter(function (m) { return m.role === r; }); };
    var ppl = function (L) { return '<ul class="ab-p">' + L.map(function (m) { return '<li><b>' + esc(m.name) + '</b><span>' + esc(m.role) + '</span></li>'; }).join('') + '</ul>'; };
    var R = C.reports, more = [['Careers', f + 'about-fas/careers/'], ['Tenders', f + 'about-fas/tenders/'], ['Safe Sport', f + 'about-fas/fas-safe-sport-policy/'], ['RESPECT', f + 'about-fas/respect/'], ['Community and charities', f + 'about-fas/charities/'], ['Stadium code of conduct', f + 'about-fas/stadium-code-of-conduct/'], ['Press room', f + 'press-room/']];
    var first = C.intro.split('. ')[0] + '.', rest = C.intro.split('. ').slice(1).join('. ');
    var tabs = ['Who we are', 'Vision and mission', 'History', 'Council', 'Members', 'Annual reports', 'Contact'];
    var does = [['National teams', 'assets/img/lions-anthem.jpg', 'lions.html'], ['Competitions', 'assets/home/fa-cup-final.jpg', 'sfl1.html'], ['Coaching', 'assets/top/coaching.jpg', 'coaching.html'], ['Refereeing', 'assets/img/referees-run.jpg', 'referees.html'], ['Youth development', 'assets/home/youth.jpg', f + 'youth/']];
    el.innerHTML = '<header class="abx-h"><img src="assets/home/lions-huddle.jpg" alt=""><div class="wrap"><p class="crumb"><a href="home.html">Home</a> / About</p><h1>About FAS</h1><p class="abx-l">' + esc(first) + '</p>' +
      '<dl class="abx-f"><div><dd>1892</dd><dt>Founded</dt></div><div><dd>1952</dd><dt>Joined FIFA</dt></div><div><dd>' + (C.affiliates.ordinary_members.length + C.affiliates.associate_members.length) + '</dd><dt>Member clubs and organisations</dt></div><div><dd>Jalan Besar</dd><dt>Home stadium</dt></div></dl></div></header>' +
      '<div class="wrap"><nav class="subnav" aria-label="On this page">' + tabs.map(function (t) { return '<a href="#' + t.toLowerCase().replace(/[^a-z]+/g, '-') + '">' + t + '</a>'; }).join('') + '</nav>' +
      '<section id="who-we-are"><h2>Who we are</h2><p class="abx-i">' + esc(rest) + '</p>' +
      '<div class="abx-w">' + does.map(function (d) { var out = /^http/.test(d[2]); return '<a href="' + d[2] + '"' + (out ? ' target="_blank" rel="noopener"' : '') + '><img src="' + d[1] + '" alt="" loading="lazy"><b>' + d[0] + '</b></a>'; }).join('') + '</div></section>' +
      '<section id="vision-and-mission"><h2>Vision and mission</h2><div class="abx-v"><img src="assets/img/lions-anthem.jpg" alt="" loading="lazy"><div><h3>Vision</h3><p class="v">' + esc(C.vision) + '</p><h3>Mission</h3><p class="m">' + esc(C.mission) + '</p></div></div>' +
      '<h3 class="ab-h">Values</h3><p class="abx-vl">' + C.values.map(function (v) { return '<span>' + esc(v) + '</span>'; }).join('') + '</p>' +
      '<h3 class="ab-h">Key pillars</h3><ol class="abx-k">' + C.key_pillars.map(function (p, i) { var x = p.split(' – '); return '<li><i>0' + (i + 1) + '</i><b>' + esc(x[0]) + '</b><span>' + esc(x[1] || '') + '</span></li>'; }).join('') + '</ol></section>' +
      '<section id="history"><h2>History</h2><ol class="abx-t">' + TOP.history.map(function (h) { return '<li><b>' + esc(h[0]) + '</b><span>' + esc(h[1]) + '</span></li>'; }).join('') + '</ol></section>' +
      '<section id="council"><h2>Council</h2><p class="pg-note t0">' + esc(C.council.statement) + '</p>' + ppl(role('President').concat(role('Deputy President'), role('Vice President'))).replace('ab-p', 'ab-p abx-lead') + ppl(role('Member')) + ppl(role('General Secretary').concat(role('Honorary Treasurer'))) +
      '<p class="pg-note"><a class="tlink" href="documents.html">Constitution and statutes</a></p></section>' +
      '<section id="members"><h2>Members</h2><p class="pg-note t0">The clubs and organisations that make up the association. <a class="tlink" href="membership.html">Renew or apply for associate and affiliate membership</a></p><div class="ab-m"><div><h3>Ordinary members <i>' + C.affiliates.ordinary_members.length + '</i></h3><ul>' + C.affiliates.ordinary_members.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul></div><div><h3>Associate members <i>' + C.affiliates.associate_members.length + '</i></h3><ul>' + C.affiliates.associate_members.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul></div></div></section>' +
      '<section id="annual-reports"><h2>Annual reports</h2><ul class="rows links dl2">' + R.map(function (r, i) { return '<li' + (i > 4 ? ' hidden data-more' : '') + '><a href="' + esc(r.url) + '" target="_blank" rel="noopener"><span class="vs2">' + esc(r.title.replace(/^FAS /, '')) + '</span><span class="c">PDF</span></a></li>'; }).join('') + '</ul>' + (R.length > 5 ? '<button class="btn line sm" id="abAll">Show all ' + R.length + '</button>' : '') + '</section>' +
      '<section id="contact"><h2>Contact</h2><dl class="pg-facts"><div><dt>Address</dt><dd>' + esc(C.contact.address) + '</dd></div><div><dt>Telephone</dt><dd>' + esc(C.contact.phone) + '</dd></div><div><dt>Enquiries</dt><dd><a href="' + f + 'contact-us/" target="_blank" rel="noopener">Help and contact</a></dd></div><div><dt>At a match</dt><dd><a href="report.html">Report an incident</a></dd></div></dl></section>' +
      '<section><h2>Also under About</h2><p class="pg-links">' + [['Documents library', 'documents.html'], ['Associate and affiliate membership', 'membership.html']].concat(more).map(function (l) { return link(l[0], l[1]); }).join('') + '</p></section></div>';
    var ab = $('#abAll'); if (ab) ab.addEventListener('click', function () { $$('#annual-reports [data-more]').forEach(function (x) { x.hidden = false; }); ab.remove(); });
    jump(el);
  }
  function squadLive(el) { $$('.plc .card', el).forEach(function (b) { b.addEventListener('click', function () { b.classList.toggle('on'); }); }); }
  function teamPage(k) {
    var W = k === 'lionesses', el = $('#pg'), T = TOP.teams[W ? 1 : 0], S = { asof: TOP.squadAsof(k), g: TOP.squadView(k) }, site = W ? 'https://fas.org.sg/team/womens-national-team/' : 'https://fas.org.sg/team/mens-national-team/';
    var comp = function (c) { return c.replace(/Asian Football Confederation \(AFC\) Asian Cup Saudi Arabia 2027™ Qualifier/, 'AFC Asian Cup 2027 qualifier').replace(/International 'A' Friendly/, 'International ‘A’ friendly').replace(/Women's 'A' International/, 'International ‘A’ friendly').replace(/'/g, '’').replace(/™/g, ''); };
    var R = results().filter(function (m) { return m.team === k; }).reverse().map(function (m) { var p = parts(ko(m)); return [p.day + ' ' + p.month + ' ' + p.year, m.h[1], m.score, m.a[1], m.comp, m.url]; })
      .concat((W ? TOP.lionessesRes : TOP.lionsRes).map(function (r) { var d = r[0].match(/(\w+) (\d+), (\d+)/); return [(+d[2]) + ' ' + d[1] + ' ' + d[3], r[1], r[2], r[3], comp(r[4])]; }));
    var row = function (r) { var inner = '<span class="d">' + r[0] + '</span><span class="vs2">' + flag(r[1]) + esc(r[1]) + ' <b>' + r[2][0] + '–' + r[2][1] + '</b> ' + esc(r[3]) + flag(r[3]) + '</span><span class="c">' + esc(r[4]) + '</span>'; return r[5] ? '<li><a href="' + esc(r[5]) + '"' + (/^http/.test(r[5]) ? ' target="_blank" rel="noopener"' : '') + '>' + inner + '</a></li>' : '<li><span>' + inner + '</span></li>'; };
    var news = TOP.news.filter(function (s) { return s.cat === k; }).slice(0, 3), kit = '<div><dt>Kit</dt><dd><a href="' + esc(TOP.shopKits) + '" target="_blank" rel="noopener">26/27 home, by adidas</a></dd></div>';
    var facts = W ? '<div><dt>Head coach</dt><dd>' + esc(T.coach) + '</dd></div><div><dt>Last match</dt><dd>Singapore 1–5 Bangladesh</dd></div><div><dt>Next match</dt><dd>Bangladesh, Sat 5 Dec</dd></div>' + kit
      : '<div><dt>Head coach</dt><dd>' + esc(T.coach) + '</dd></div><div><dt>Last match</dt><dd>Singapore 0–7 Brazil</dd></div><div><dt>Next tournament</dt><dd>AFC Asian Cup Saudi Arabia, December 2027</dd></div>' + kit;
    var fx = W ? '<ul class="rows"><li><a href="tickets.html"><span class="d">Sat 5 Dec 2026</span><span class="vs2">' + flag('Singapore') + 'Singapore v Bangladesh' + flag('Bangladesh') + '</span><span class="c">International ‘A’ friendly · 7.30pm, Jalan Besar Stadium · Tickets</span></a></li>' + TOP.ahead.filter(function (a) { return a[2] === 'Lionesses'; }).map(function (a) { return '<li><span><span class="d">' + a[0] + '</span><span class="vs2">' + esc(a[1]) + '</span><span class="c">Fixtures to follow</span></span></li>'; }).join('') + '</ul><p class="pg-note"><button class="tlink" data-alert>Tell me when a match is announced</button></p>'
      : '<ul class="rows">' + upcoming().filter(function (m) { return m.team === 'lions'; }).map(function (m) { var q = parts(ko(m)); return '<li><a href="tickets.html"><span class="d">' + q.weekday + ' ' + q.day + ' ' + q.month + ' ' + q.year + '</span><span class="vs2">' + flag(m.h[1]) + esc(m.h[1] + ' v ' + m.a[1]) + flag(m.a[1]) + '</span><span class="c">' + esc(m.comp) + ' · ' + time(ko(m)) + ', ' + esc(m.venue) + (m.tickets ? ' · Tickets' : '') + '</span></a></li>'; }).join('') + '<li><span><span class="d">Dec 2027</span><span class="vs2">AFC Asian Cup Saudi Arabia</span><span class="c">Fixtures to follow</span></span></li></ul><p class="pg-note">No other fixtures are published yet. <button class="tlink" data-alert>Tell me when a match is announced</button> · <a class="tlink" href="https://fas.org.sg/road-to-riyadh/" target="_blank" rel="noopener">Road to Riyadh</a></p>';
    el.innerHTML = '<div class="wrap">' + pgHead('National Teams / ' + T.t, T.t, T.s, ['Fixtures', 'Results', 'Squad', 'News']) +
      '<figure class="pg-lead"><img src="assets/' + (W ? 'img/lionesses-team.jpg' : T.img) + '" alt="" style="object-position:' + (W ? '50% 35%' : T.pos) + '"></figure><dl class="pg-facts">' + facts + '</dl>' +
      '<section id="fixtures"><h2>Fixtures</h2>' + fx + '</section>' +
      '<section id="results"><h2>Results</h2>' + resList(R) + '<p class="pg-note">2025 and 2026, as fas.org.sg lists them. <a class="tlink" href="' + site + '#results" target="_blank" rel="noopener">Earlier years</a></p></section>' +
      '<section id="squad"><h2>Squad</h2><p class="pg-note t0">As listed on ' + esc(S.asof) + '.</p>' + (S.g.some(function (g) { return g[1].some(function (p) { return p.photo; }); }) ? squadPics(S, k) : '<div class="sq">' + S.g.map(function (g) { return '<div><h3>' + esc(g[0]) + '</h3><ul>' + g[1].map(function (p) { return '<li><b>' + esc(p.name) + '</b><span>' + esc(p.club) + '</span></li>'; }).join('') + '</ul></div>'; }).join('') + '</div>') + '</section>' +
      (news.length ? '<section id="news"><h2>News</h2><div class="rel">' + news.map(function (s) { return '<a class="tile" href="' + esc(s.h) + '" target="_blank" rel="noopener">' + img(s.img, s.pos) + '<span class="tx"><b>' + esc(s.t) + '</b><span class="meta">' + dshort(s.date) + (s.min ? ' · ' + s.min + ' min read' : '') + '</span></span></a>'; }).join('') + '</div></section>' : '') + '</div>';
    alertBtn(el, 'You will get an email when the next ' + T.t + ' match is announced.'); jump(el); squadLive(el);
  }

  // ---- all news: the lead story, then every story, filtered by category ----
  function newsPage() {
    var el = $('#pg'), N = TOP.news.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }), cat = q.get('cat') || '', cats = Object.keys(TOP.cats).filter(function (c) { return N.some(function (n) { return n.cat === c; }); });
    var href = function (n) { return n.h === 'article.html' || !/^http/.test(n.h) ? esc(n.h) + '"' : esc(n.h) + '" target="_blank" rel="noopener"'; };
    var draw = function () { var L = N.filter(function (n) { return !cat || n.cat === cat; }), f = L[0], rest = L.slice(1);
      $('#nlist').innerHTML = (f ? '<a class="nl-f" href="' + href(f) + '><span class="ph">' + img(f.img, f.pos, 1) + '</span><span class="tx"><span class="kick">' + esc(TOP.cats[f.cat]) + '</span><b>' + esc(f.full || f.t) + '</b><span class="meta">' + fmtLong(f.date) + (f.min ? ' · ' + f.min + ' min read' : '') + '</span></span></a>' : '<p class="pg-note">No stories here yet.</p>') +
        '<ul class="nl">' + rest.map(function (n) { return '<li><a href="' + href(n) + '><span class="ph">' + img(n.img, n.pos) + '</span><span class="tx"><span class="kick">' + esc(TOP.cats[n.cat]) + '</span><b>' + esc(n.full || n.t) + '</b><span class="meta">' + fmtLong(n.date) + (n.min ? ' · ' + n.min + ' min read' : '') + '</span></span></a></li>'; }).join('') + '</ul>'; };
    el.innerHTML = '<div class="wrap">' + pgHead('News', 'News') + '<div class="fchips nchips" id="ncats"><button data-c=""' + (cat ? '' : ' class="on"') + '>All</button>' + cats.map(function (c) { return '<button data-c="' + c + '"' + (cat === c ? ' class="on"' : '') + '>' + esc(TOP.cats[c]) + '</button>'; }).join('') + '</div><div id="nlist"></div>' +
      '<p class="pg-note">Older stories stay in the archive. <a class="tlink" href="https://fas.org.sg/news/" target="_blank" rel="noopener">Stories before November 2026</a></p></div>';
    $$('#ncats button').forEach(function (b) { b.addEventListener('click', function () { cat = b.dataset.c; $$('#ncats button').forEach(function (x) { x.classList.toggle('on', x === b); }); draw(); }); });
    draw();
  }

  // ---- the shop: FAS's own products, each one bought on FAS's official Shopee store ----
  function shopPage() {
    var el = $('#pg'), P = TOP.products, F = 'assets/film/satu-nada', K = P.slice(0, 3), H = P.slice(3, 5), G = P.slice(5);
    var card = function (p, big) { return '<a class="spc' + (big ? ' big' : '') + '" href="' + esc(big ? TOP.shopKits : TOP.shop) + '" target="_blank" rel="noopener"><span class="ph">' + img('shop/' + p[0] + '.jpg', big ? '50% 20%' : p[3]) + '</span><b>' + esc(p[1]) + '</b><small>$' + p[2] + '.00</small><span class="go">Buy on Shopee ' + I.arrow + '</span></a>'; };
    var film = '<video class="flm" src="' + F + '.mp4" poster="' + F + '.jpg" controls playsinline preload="none"></video>', cap = 'The launch film for Singapore’s new national kit, made with adidas.';
    var kit = '<section id="the-26-27-kit"><h2>The 26/27 kit</h2><div class="spg k">' + K.map(function (p) { return card(p, 1); }).join('') + '</div></section>';
    var rest = '<section id="heritage-and-gear"><h2>Heritage and gear</h2><div class="spg">' + P.slice(3).map(function (p) { return card(p); }).join('') + '</div></section>';
    var store = '<section><p class="pg-note"><a class="btn navy" href="' + esc(TOP.shop) + '" target="_blank" rel="noopener">Visit the official store ' + I.arrow + '</a></p></section>';
    if (spv === 'a') {
      var tile = function (t, n, im, pos, id) { return '<a href="#' + id + '">' + img('shop/' + im + '.jpg', pos) + '<span><b>' + t + '</b><small>' + n + '</small></span></a>'; };
      el.innerHTML = '<div class="sph"><video src="' + F + '.mp4" poster="' + F + '.jpg" muted loop autoplay playsinline></video><div class="wrap"><p class="eyebrow">The 26/27 kit</p><h1>Satu Nada.<br>Satu Singapura.</h1><p>' + cap + '</p><p class="bt"><a class="btn red" href="#the-26-27-kit">Shop the kit</a><button class="btn ghost" id="snd">Watch with sound</button></p></div></div>' +
        '<div class="wrap"><nav class="spt" aria-label="Shop by">' + tile('The 26/27 kit', K.length + ' jerseys', 'away', '50% 20%', 'the-26-27-kit') + tile('Heritage', H.length + ' jerseys', 'asean2012', '60% 30%', 'heritage-and-gear') + tile('Supporters’ gear', G.length + ' items', 'cap', '60% 50%', 'heritage-and-gear') + '</nav>' + kit + rest + store + '</div>';
      $('#snd').addEventListener('click', function () { var v = $('.sph video'), on = v.muted; v.muted = !on; if (on) { v.currentTime = 0; v.play(); } this.textContent = on ? 'Mute' : 'Watch with sound'; });
      $$('.spt a, .sph .btn.red', el).forEach(function (a) { a.addEventListener('click', function (e) { var t = document.getElementById(a.getAttribute('href').slice(1)); if (!t) return; e.preventDefault(); scrollTo({ top: t.getBoundingClientRect().top + scrollY - 130, behavior: reduce ? 'auto' : 'smooth' }); }); });
      return;
    }
    if (spv === 'b') {
      var cats = [['all', 'All', P], ['kit', 'The 26/27 kit', K], ['her', 'Heritage', H], ['gear', 'Supporters’ gear', G]], cur = 'all', lead = K[0];
      el.innerHTML = '<div class="wrap">' + pgHead('Shop', 'Shop', 'Official Singapore kit and supporters’ gear.') +
        '<div class="spb"><figure>' + film + '<figcaption><b>Satu Nada. Satu Singapura.</b> ' + cap + '</figcaption></figure><a class="spb-k" href="' + esc(TOP.shopKits) + '" target="_blank" rel="noopener">' + img('shop/' + lead[0] + '.jpg', '50% 20%', 1) + '<span><small>New</small><b>' + esc(lead[1]) + '</b><i>$' + lead[2] + '.00</i><em class="btn red sm">Buy on Shopee</em></span></a></div>' +
        '<section id="all"><div class="cdf spf" id="spf">' + cats.map(function (c) { return '<button data-c="' + c[0] + '">' + c[1] + ' <small>' + c[2].length + '</small></button>'; }).join('') + '</div><div class="spg" id="spall"></div></section>' + store + '</div>';
      var draw = function () { var c = cats.filter(function (x) { return x[0] === cur; })[0]; $('#spall').innerHTML = c[2].map(function (p) { return card(p); }).join(''); $$('#spf button').forEach(function (b) { b.classList.toggle('on', b.dataset.c === cur); }); };
      $('#spf').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { cur = b.dataset.c; draw(); } }); draw();
      return;
    }
    el.innerHTML = '<div class="wrap">' + pgHead('Shop', 'Shop', 'Official Singapore kit and supporters’ gear.', ['The 26/27 kit', 'The film', 'Heritage and gear']) + kit + '</div>' +
      '<div class="spm" id="the-film"><div class="wrap">' + film + '<div><p class="eyebrow">The film</p><h2>Satu Nada. Satu Singapura.</h2><p>' + cap + '</p><p class="cr">[FILM CREDIT: FAS TO CONFIRM]</p></div></div></div><div class="wrap">' + rest + store + '</div>';
    jump(el);
  }

  // ---- Get a referee: the request form on fas.org.sg/referees/get-a-referee, kept on FAS's own site ----
  function getrefPage() {
    var el = $('#pg'), done = null, min = (function () { var d = new Date(), n = 0; while (n < 5) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) n++; } return d.toISOString().slice(0, 10); })();
    var f = function (k, label, o) { o = o || {}; return '<label class="fl' + (o.wide ? ' wide' : '') + '" for="g-' + k + '"><span>' + label + (o.opt ? ' <i>optional</i>' : '') + '</span>' + (o.sel ? '<select id="g-' + k + '" name="' + k + '" required>' + o.sel.map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select>' : o.area ? '<textarea id="g-' + k + '" name="' + k + '" rows="3"' + (o.opt ? '' : ' required') + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + '></textarea>' : '<input id="g-' + k + '" name="' + k + '" type="' + (o.type || 'text') + '"' + (o.opt ? '' : ' required') + (o.attr || '') + '>') + (o.help ? '<small>' + o.help + '</small>' : '') + '</label>'; };
    var ck = function (k, t) { return '<label class="ck wide"><input type="checkbox" name="' + k + '" required><span>' + t + '</span></label>'; };
    var draw = function () {
      if (done) { el.innerHTML = '<div class="wrap">' + pgHead('Get Involved / <a href="referees.html">Referees</a> / Get a referee', 'Request received') + '<div class="ap-done"><p class="big">Thank you, ' + esc(done.first) + '. The Referees Department will get in touch with you within 3 working days.</p><dl><div><dt>Reference</dt><dd>' + done.ref + '</dd></div><div><dt>Match</dt><dd>' + esc(done.teamA + ' v ' + done.teamB) + '</dd></div><div><dt>When and where</dt><dd>' + esc(done.date + ', ' + done.time + ', ' + done.venue) + '</dd></div><div><dt>Match officials</dt><dd>' + done.officials + ', $' + (70 * done.officials) + ' in all, paid to the officials</dd></div></dl><p><a class="btn navy" href="referees.html">Back to Referees ' + I.arrow + '</a> <a class="btn line" href="admin.html#referees">See it arrive in the admin</a></p></div></div>'; scrollTo(0, 0); return; }
      el.innerHTML = '<div class="wrap">' + pgHead('Get Involved / <a href="referees.html">Referees</a> / Get a referee', 'Get a referee') + '<div class="ap"><div class="gr-side"><p><b>$70</b> per match official, per match.</p><p>For 11-a-side friendly matches between two amateur local teams. Send your request at least 5 working days ahead.</p><p>For carnivals, futsal and tournaments, email <a href="mailto:referees@fas.org.sg">referees@fas.org.sg</a> at least 4 weeks ahead.</p></div>' +
        '<form class="ap-f" id="grF" novalidate><h2>The match</h2><div class="fg">' + f('teamA', 'Team A') + f('teamB', 'Team B') + f('date', 'Date', { type: 'date', attr: ' min="' + min + '"', help: 'At least 5 working days from today.' }) + f('time', 'Kick-off', { type: 'time' }) + f('venue', 'Venue', { wide: 1 }) + f('officials', 'Match officials needed', { sel: ['1', '2', '3', '4'], help: 'Most friendlies need one referee. $70 each. <span id="grFee">$70 in all.</span>' }) + f('mins', 'Length of match', { sel: ['90 minutes', '80 minutes', '70 minutes', '60 minutes'] }) + f('remarks', 'Remarks', { area: 1, wide: 1, opt: 1, ph: 'e.g. team colours' }) + '</div>' +
        '<h3>Your details</h3><div class="fg">' + f('first', 'First name') + f('last', 'Last name') + f('mobile', 'Contact number', { type: 'tel' }) + f('email', 'Email', { type: 'email' }) + '</div>' +
        '<h3>Terms</h3><div class="fg">' + ck('t1', 'Any cancellation of referees must be made at least 3 hours before the kick-off time in the appointment list.') + ck('t2', 'Full payment is to be made to the referees, even if the match does not start.') + ck('t3', 'We will give FAS the details or contacts it asks for if the game falls into disrepute, such as a mass confrontation or affray.') + '</div>' +
        '<p class="ap-err" id="grErr" role="alert" hidden></p><div class="ap-nav"><span></span><button class="btn red">Send request</button></div></form></div></div>';
      var F = $('#grF'); $('#g-officials').addEventListener('change', function (e) { $('#grFee').textContent = '$' + 70 * e.target.value + ' in all.'; });
      F.addEventListener('submit', function (e) { e.preventDefault(); var err = $('#grErr'), bad = $$('input,select,textarea', F).filter(function (i) { return !i.checkValidity(); })[0];
        if (bad) { err.textContent = bad.type === 'checkbox' ? 'Please tick all three terms to continue.' : bad.id === 'g-date' && bad.value ? 'The date must be at least 5 working days from today.' : bad.validity.valueMissing ? 'Please fill in every field that is not marked optional.' : 'Please check the highlighted field.'; err.hidden = false; $$('.bad', F).forEach(function (x) { x.classList.remove('bad'); }); bad.closest('label').classList.add('bad'); bad.focus(); return; }
        var r = { ref: 'FAS-M-' + String(Date.now()).slice(-6), at: new Date().toISOString(), status: 'new' }; $$('input,select,textarea', F).forEach(function (i) { if (i.type !== 'checkbox') r[i.name] = i.value.trim(); }); r.officials = +r.officials;
        try { var L = JSON.parse(localStorage.getItem('fas-refreq') || '[]'); L.unshift(r); localStorage.setItem('fas-refreq', JSON.stringify(L)); } catch (x) {}
        done = r; draw(); });
    };
    draw();
  }

  function compPage() {
    var LK = q.get('c'), OTH = !!(LK && TOP.leagues && TOP.leagues[LK]), el = $('#pg'), C = OTH ? TOP.leagues[LK] : TOP.sfl, today = parts(now()), key2 = function (d) { return d; }, iso = (function () { var n = now(), p = parts(n), m = ('0' + (n.getUTCMonth() + 1)).slice(-2); return new Date(n.getTime() + 8 * 36e5).toISOString().slice(0, 10); })();
    var crest = function (c) { return OTH ? '' : '<img src="assets/crests/sfl/' + c + '.png" alt="" loading="lazy">'; };
    var NC = Object.keys(C.clubs).length, GR = C.groups ? Object.keys(C.groups) : [], hasT = (C.table && C.table.length) || GR.length, NAME = OTH ? C.name.replace(/'/g, '’') : 'Singapore Football League 1', WOM = /Women/.test(NAME);
    var tbl = function (rows) { return '<div class="tbl"><table><thead><tr><th></th><th class="l">Club</th><th>P</th><th>W</th><th>D</th><th>L</th><th>F</th><th>A</th><th>GD</th><th>Pts</th></tr></thead><tbody>' + rows.map(function (r, i) { return '<tr><td>' + (i + 1) + '</td><td class="l">' + crest(r[0]) + esc(C.clubs[r[0]]) + '</td>' + r.slice(1, 7).map(function (v) { return '<td>' + v + '</td>'; }).join('') + '<td>' + (r[7] > 0 ? '+' : '') + r[7] + '</td><td><b>' + r[8] + '</b></td></tr>'; }).join('') + '</tbody></table></div>'; };
    var fix = C.games.filter(function (g) { return !g.s && g.d >= iso; }).sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : ((a.t || '') < (b.t || '') ? -1 : 1); });
    var res = C.games.filter(function (g) { return g.s || g.d < iso; }).sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; });
    var tm = function (t) { var h = +t.slice(0, 2), m = t.slice(3); return (h % 12 || 12) + (m === '00' ? '' : '.' + m) + (h >= 12 ? 'pm' : 'am'); };
    var cl = q.get('club') || '', mine = function (L) { return cl ? L.filter(function (g) { return g.h === cl || g.a === cl; }) : L; };
    var wdl = function (g) { if (!cl || !g.s) return ''; var f = g.h === cl ? g.s[0] : g.s[1], a = g.h === cl ? g.s[1] : g.s[0], o = f > a ? 'W' : f < a ? 'L' : 'D'; return '<i class="o o-' + o + '">' + o + '</i>'; };
    var group = function (L, open) { if (!L.length) return '<p class="pg-note t0">Nothing to show.</p>'; var days = [], by = {}; L.forEach(function (g) { if (!by[g.d]) { by[g.d] = []; days.push(g.d); } by[g.d].push(g); });
      return days.map(function (d, i) { var p = parts(at(d)); return '<div class="gd"' + (i >= open ? ' hidden data-more' : '') + '><h3>' + p.weekday + ' ' + p.day + ' ' + p.month + (p.year !== today.year ? ' ' + p.year : '') + '</h3><ul class="gm">' + by[d].map(function (g) {
        return '<li><span class="h">' + esc(C.clubs[g.h]) + crest(g.h) + '</span><b' + (g.s ? '' : ' class="t"') + '>' + (g.s ? g.s[0] + '–' + g.s[1] : g.d < iso || !g.t ? '[RESULT NOT PUBLISHED]' : tm(g.t)) + '</b><span class="a">' + crest(g.a) + esc(C.clubs[g.a]) + '</span>' + wdl(g) + '<span class="v">' + esc(g.v || '') + scorers(g) + '</span></li>'; }).join('') + '</ul></div>'; }).join('') +
        (days.length > open ? '<button class="btn line sm" data-all>Show all ' + L.length + '</button>' : ''); };
    var scorers = function (g) { var G = (g.ev || []).filter(function (x) { return x[0] === 'goal' && x[2]; }); return G.length ? '<small class="gsc">' + G.map(function (x) { return esc(x[2]) + (x[3] ? ' ' + esc(x[3]) + '’' : '') + (x[4] ? ' (og)' : '') + ' <i>' + esc(x[1] === 'home' ? g.h : g.a) + '</i>'; }).join(', ') + '</small>' : ''; };
    var reg = TOP.docList.filter(function (d) { return /Singapore Football League Regulations/.test(d[0]); })[0];
    el.innerHTML = '<div class="wrap">' + pgHead('<a href="competitions.html">Competitions</a> / ' + (WOM ? 'Women’s' : 'Amateur'), NAME, (OTH ? esc(C.season) : '2026/27') + ' season. ' + NC + ' clubs.', (hasT ? ['Table'] : []).concat(['Fixtures', 'Results', 'Rules'])) +
      (hasT ? '<section id="table"><h2>Table' + (GR.length ? 's' : '') + '</h2>' + (GR.length ? GR.map(function (g) { return '<h3 class="tb-g">' + esc(g) + '</h3>' + tbl(C.groups[g]); }).join('') : tbl(C.table)) + '<p class="pg-note">As fas.org.sg showed it on ' + (OTH ? '4' : '2') + ' December 2026' + (C.entered ? ', with ' + C.entered + (C.entered === 1 ? ' result' : ' results') + ' entered by the office since' : '') + '.</p></section>' : '') +
      (NC > 12 ? '<label class="fl clubsel" for="clubs"><span>Club</span><select id="clubs"><option value="">All clubs</option>' + Object.keys(C.clubs).sort(function (a, b) { return C.clubs[a] < C.clubs[b] ? -1 : 1; }).map(function (k) { return '<option value="' + k + '"' + (cl === k ? ' selected' : '') + '>' + esc(C.clubs[k]) + '</option>'; }).join('') + '</select></label><div hidden>' : '') + '<div class="fchips clubf" id="clubf"><button data-c=""' + (cl ? '' : ' class="on"') + '>All clubs</button>' + Object.keys(C.clubs).sort(function (a, b) { return C.clubs[a] < C.clubs[b] ? -1 : 1; }).map(function (k) { return '<button data-c="' + k + '"' + (cl === k ? ' class="on"' : '') + '>' + crest(k) + esc(C.clubs[k]) + '</button>'; }).join('') + '</div>' + (NC > 12 ? '</div>' : '') + '<div class="two" id="games"></div>' +
      '<section id="rules"><h2>Rules and discipline</h2><ul class="rows links dl2">' + (reg ? '<li><a href="' + esc(reg[2]) + '" target="_blank" rel="noopener"><span class="vs2">' + esc(reg[0]) + '</span><span class="c">PDF</span></a></li>' : '') + TOP.docList.filter(function (d) { return d[1] === 'Disciplinary Matters'; }).slice(0, 2).map(function (d) { return '<li><a href="' + esc(d[2]) + '" target="_blank" rel="noopener"><span class="vs2">' + esc(d[0]) + '</span><span class="c">PDF</span></a></li>'; }).join('') + '</ul></section>' +
      '<p class="pg-note"><a class="tlink" href="competitions.html">All competitions</a></p></div>';
    var draw = function () { var n = cl ? 99 : 3; $('#games').innerHTML = '<section id="fixtures"><h2>Fixtures</h2>' + group(mine(fix), n) + '</section><section id="results"><h2>Results</h2>' + group(mine(res), n) + '</section>';
      $$('[data-all]', el).forEach(function (b) { b.addEventListener('click', function () { $$('[data-more]', b.parentNode).forEach(function (x) { x.hidden = false; }); b.remove(); }); }); };
    $$('#clubf button').forEach(function (b) { b.addEventListener('click', function () { cl = b.dataset.c; $$('#clubf button').forEach(function (x) { x.classList.toggle('on', x === b); }); draw(); }); });
    var cs = $('#clubs'); if (cs) cs.addEventListener('change', function () { cl = cs.value; draw(); });
    if (OTH) document.title = NAME + ' · FAS';
    draw(); jump(el);
  }

  function refPage() {
    var el = $('#pg');
    var ways = [['Become a referee', 'The Refereeing Basic Course is where everyone starts.', '#the-course'], ['Referee progression pathway', 'From grassroots matches to the FIFA list.', '#the-pathway'], ['Get a referee', 'Ask FAS for match officials for your game.', 'getref.html'], ['Registered referees for 2026', 'The list of referees registered with FAS this year.', '#registered-referees'], ['Laws of the Game 2026/27', 'The IFAB laws, as a PDF.', 'https://fas.org.sg/wp-content/uploads/2026/06/Laws-of-the-Game-2026_27.pdf'], ['Referee portal', 'For registered referees: appointments, availability, match reports and fees.', 'refportal.html']];
    var stage = [['1974', 'George Suppiah', 'Referee, FIFA World Cup, West Germany'], ['2002', 'K. Visvanathan', 'Assistant referee, FIFA World Cup, Korea/Japan'], ['2006', 'Shamsul Maidin', 'Referee, FIFA World Cup, Germany'], ['2010', 'Jeffrey Goh', 'Assistant referee, FIFA World Cup, South Africa'], ['2015', 'Abirami Naidu', 'Referee, FIFA Women’s World Cup, Canada'], ['2017', 'Muhammad Taqi, Ronnie Koh and Edwin Lee', 'FIFA Under-17 World Cup, India'], ['2018', 'Rohaidah Nasir', 'Assistant referee, Asian Games women’s football final'], ['2018', 'M. Ganesan', 'FIFA Fitness Instructor, preparing Asia’s match officials for the FIFA World Cup, Russia'], ['2019', 'Muhammad Taqi, Ronnie Koh and Edwin Lee', 'AFC Asian Cup, United Arab Emirates'], ['2019', 'Muhammad Taqi, Ronnie Koh and Abdul Hannan', 'FIFA Under-20 World Cup, Poland']];
    var news = [['30 Jan 2026', 'Referee Coach Seminar 2026: Building consistency, capacity and a stronger refereeing fraternity', 'https://fas.org.sg/referee-coach-seminar-2026-building-consistency-capacity-and-a-stronger-refereeing-fraternity/'], ['16 Jan 2026', 'Referees Connect 2026: strengthening community, professionalism and officiating standards in the Singapore refereeing fraternity', 'https://fas.org.sg/referees-connect-2026-strengthening-community-professionalism-and-officiating-standards-in-the-singapore-refereeing-fraternity/'], ['14 Jul 2024', '2nd Referees Basic Course of 2024 open for registration', 'https://fas.org.sg/referees-basic-course/'], ['2 Mar 2024', 'Registration for first Referees Basic Course of 2024 is now open till 15 March', 'https://fas.org.sg/registration-for-first-referees-basic-course-of-2024-is-now-open-till-15-march/'], ['11 Jan 2024', 'FAS Referees come together for the fourth annual Referees Connect', 'https://fas.org.sg/fas-referees-come-together-for-the-fourth-annual-referees-connect/'], ['26 Jun 2023', 'FAS hosts inaugural VAR study tour for FAM, MFL and Astro representatives', 'https://fas.org.sg/fas-hosts-inaugural-var-study-tour-for-fam-mfl-and-astro-representatives/']];
    var REG = TOP.refReg || [];
    // FAS's Referee Progression Pathway, in its own words (fas.org.sg/referees/referee-progression-pathway)
    var path = [['Grassroots Referee', 'Foundational level of officiating in football matches after completing the Refereeing Basic Course.', 'Junior youth matches, grassroots and recreational matches and leagues, small-sided games, school tournaments.', 'Completion of the Refereeing Basic Course, positive assessments, active match experience, continued education.'],
      ['Class 3 Referee', 'First step in the national referee structure.', 'Senior youth competitions, amateur leagues.', 'Completion of Refereeing Intermediate Course, positive assessments, Laws of the Game test, active match experience, continued education, passing fitness test.'],
      ['Class 2 Referee', 'Intermediate referees with growing experience.', 'Senior amateur leagues, semi-professional matches.', 'Completion of Refereeing Advanced Course, consistent match performance, active match experience, continued education, passing fitness test, passing refereeing technical theory test.'],
      ['Class 1 Referee', 'Elite domestic match officials.', 'Top-tier national league.', 'High assessment scores, advanced training, meeting fitness benchmarks and passing fitness test, continued education, passing refereeing technical theory test.'],
      ['FIFA Match Official', 'International match officials representing the FAS.', 'FIFA/AFC/AFF tournaments, World Cup Qualifiers, international club and youth competitions.', 'Nomination by FAS, frequent involvement in top-level domestic league, meeting criteria set by FIFA/AFC.']];
    el.innerHTML = '<div class="wrap">' + pgHead('Get Involved / Referee', 'Referees', null, ['Start here', 'The course', 'The pathway', 'Registered referees', 'On the world stage', 'News']) +
      '<div class="pg-intro"><figure class="pg-lead"><img src="assets/img/referees-connect.jpg" alt=""></figure><div><p class="big">Referees perform a vital role in games to ensure that the rules are interpreted and applied with absolute consistency wherever and whenever they are played.</p><p>The FAS Referees Department conducts regular fitness and analysis training sessions, and organises workshops with experienced referees and instructors from the region and beyond throughout the year.</p><p>There are currently about 200 registered referees in Singapore and a clear development pathway is in place to help all aspiring referees achieve their goals.</p><p>The Referees Department aims to increase the number of qualified referees, particularly female referees.</p></div></div>' +
      '<section id="start-here"><h2>Start here</h2><ul class="rows links">' + ways.map(function (w) { var inner = '<span class="vs2">' + esc(w[0]) + (w[2] ? '' : '<i class="new">New</i>') + '</span><span class="c">' + esc(w[1]) + '</span>' + I.arrow; return '<li>' + (w[2] ? '<a href="' + esc(w[2]) + '"' + (/^http/.test(w[2]) ? ' target="_blank" rel="noopener"' : /^#/.test(w[2]) ? ' data-jump' : '') + '>' : '<a href="#" data-new="Referee portal">') + inner + '</a></li>'; }).join('') + '</ul></section>' +
      '<section id="the-course" class="crs"><h2>The Refereeing Basic Course</h2><div class="crs-in"><div><dl class="pg-facts col"><div><dt>Length</dt><dd>8 days</dd><p>Six weekday evenings, 7.30pm to 10.30pm, and two Saturdays of field training, 8am to 5pm.</p></div><div><dt>Fee</dt><dd>$350</dd><p>$250 for under-21s. Paid by PayNow. Not SkillsFuture claimable.</p></div><div><dt>Next intake</dt><dd>[DATE: FAS TO CONFIRM]</dd><p>The last intake ran on 1 to 4 and 8 to 11 July 2026.</p></div></dl>' + (TOP.courseOpen(TOP.refCourse) ? '<a class="btn red" href="apply.html?type=ref">Apply for the course ' + I.arrow + '</a>' : '<button class="btn red" data-alert>Tell me when registration opens</button>') + ' <a class="btn line" href="course.html?id=rbc">Full course details</a></div>' +
        '<div><h3>Who can apply</h3><ul class="ticks"><li>Singapore Citizen or Singapore Permanent Resident</li><li>Minimum 15 years old at the time of registration</li><li>Applicants above 35 years old must obtain medical clearance</li><li>Applicants below 21 years old must obtain parental consent</li><li>Good written and spoken English proficiency</li><li>No disciplinary record with FAS, AFC, FIFA, or any relevant partner agency</li><li>Physically fit</li></ul><h3>To pass</h3><ul class="ticks"><li>Course attendance: 100%</li><li>Theory test: minimum 85% pass mark</li><li>Practical assessment: achieved competency status</li></ul></div></div></section>' +
      '<section id="the-pathway"><h2>The pathway</h2><p class="pg-note t0">A clear route for aspiring referees, from grassroots football to the international stage.</p><ol class="rpw">' + path.map(function (s, i) { return '<li><span class="n">' + (i + 1) + '</span><div><b>' + s[0] + '</b><p>' + s[1] + '</p><dl><div><dt>Matches</dt><dd>' + s[2] + '</dd></div><div><dt>To qualify</dt><dd>' + s[3] + '</dd></div></dl></div></li>'; }).join('') + '</ol></section>' +
      '<section id="registered-referees"><h2>Registered referees for 2026</h2><p class="pg-note t0">' + REG.length + ' referees are registered with FAS this year. Choose a classification to see the names.</p><div class="rreg">' + (TOP.refClasses || []).filter(function (c) { return REG.some(function (r) { return r[2] === c; }); }).map(function (c) { var L = REG.filter(function (r) { return r[2] === c; }); return '<details><summary><b>' + esc(c) + '</b><span>' + L.length + '</span></summary><ul>' + L.map(function (r) { return '<li><span>' + esc(r[0]) + '</span><small>Since ' + esc(r[1]) + '</small></li>'; }).join('') + '</ul></details>'; }).join('') + '</div></section>' +
      '<section id="on-the-world-stage"><h2>On the world stage</h2><ul class="rows">' + stage.map(function (s) { return '<li><span><span class="d">' + s[0] + '</span><span class="vs2">' + esc(s[1]) + '</span><span class="c">' + esc(s[2]) + '</span></span></li>'; }).join('') + '</ul></section>' +
      '<section id="news"><h2>News</h2><ul class="rows">' + news.map(function (n) { return '<li><a href="' + esc(n[2]) + '" target="_blank" rel="noopener"><span class="d">' + n[0] + '</span><span class="vs2 sm">' + esc(n[1]) + '</span>' + I.arrow + '</a></li>'; }).join('') + '</ul></section></div>';
    alertBtn(el, 'You will get an email when registration opens.'); jump(el);
    $$('[data-jump]', el).forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); var t = document.getElementById(a.getAttribute('href').slice(1)); scrollTo({ top: t.getBoundingClientRect().top + scrollY - 130, behavior: reduce ? 'auto' : 'smooth' }); }); });
  }

  function coachPage() {
    var el = $('#pg'), f = 'https://fas.org.sg/';
    var core = [['FAS Introductory Coaching Course', 'The first step'], ['FAS/AFC ‘C’ Diploma', ''], ['FAS/AFC ‘B’ Diploma', ''], ['FAS/AFC ‘A’ Diploma', ''], ['FAS/AFC ‘Pro’ Diploma', 'The top licence']];
    var side = [['Goalkeeping', 'Open after the ‘C’ Diploma', ['FAS Goalkeeping ‘C’ Certificate', 'FAS/AFC Goalkeeping ‘B’ Diploma', 'FAS/AFC Goalkeeping ‘A’ Diploma']], ['Fitness', 'Open after the ‘B’ Diploma', ['AFC Fitness Level 1', 'AFC Fitness Level 2']], ['Futsal', 'No pre-requisite', ['AFC Futsal Level 1', 'AFC Futsal Level 2', 'AFC Futsal ‘Pro’ Diploma']], ['Grassroots', 'No pre-requisite', ['FAS Grassroots']]];
    var C = TOP.coachCourses;
    var more = [['Career opportunities in coaching', f + 'coaching/career-opportunities-in-coaching/'], ['Criteria for coaches interested in overseas courses', f + 'coaching/criteria-for-coaches-interested-in-overseas-courses/'], ['Meet the team', f + 'coaching/meet-the-team/'], ['Code of conduct', f + 'coach-education/code-of-conduct/'], ['Coaching resources', f + 'coach-education/coaching-resources/']];
    var news = [['2 Dec 2026', 'FAS/AFC ‘C’ Diploma Coaching Course', 'fas-afc-c-diploma-coaching-course'], ['30 Nov 2026', 'FAS Introductory Coaching Course (ICC)', 'fas-introductory-coaching-course'], ['24 Nov 2026', 'FAS Goalkeeping ‘C’ Certificate Course', 'registration-open-for-2025-fas-goalkeeping-c-certificate-course'], ['20 Nov 2026', 'FAS Introductory Coaching Course (ICC) Womens', 'fas-introductory-coaching-course-icc-womens'], ['26 Jun 2026', 'FAS hosts FIFA Elite Youth Coaches and Goalkeeper Coaches Workshops', 'fas-hosts-fifa-elite-youth-coaches-and-goalkeeper-coaches-workshops'], ['16 Apr 2026', 'Explainer: FAS/AFC ‘B’ Diploma Coaching Course', 'afc-fas-b-diploma-coaching-course'], ['3 Feb 2026', 'Hasney Aljofree concludes tenure with FAS after strengthening Singapore’s coach education pathway', 'hasney-aljofree-concludes-tenure-with-fas-after-strengthening-singapores-coach-education-pathway'], ['10 May 2025', 'Explainer: FAS Grassroots Coaching Course', 'fas-grassroots-coaching-course']];
    el.innerHTML = '<div class="wrap">' + pgHead('Get Involved / Coach', 'Coach education', null, ['The pathway', 'Courses', 'For coaches', 'News']) +
      '<div class="pg-intro"><figure class="pg-lead"><img src="assets/top/coaching.jpg" alt=""></figure><div><p class="big">Coaches play a key role in nurturing players, teams and the game at all levels.</p><p>The Coach Education and Development Department facilitates learning by harnessing coaching knowledge, application of skills and demonstration of values and habits.</p><p>Participants come from diverse backgrounds, although they do have to be at least 18 years of age: former and current national players, players from the Singapore Premier League and amateur clubs, academy and grassroots coaches, educators, volunteer coaches and parent volunteers.</p></div></div>' +
      '<section id="the-pathway"><h2>The pathway</h2><div class="cpw"><ol class="cpw-core">' + core.map(function (c, i) { return '<li><span class="n">' + (i + 1) + '</span><b>' + esc(c[0]) + '</b>' + (c[1] ? '<small>' + c[1] + '</small>' : '') + '</li>'; }).join('') + '</ol><div class="cpw-side">' + side.map(function (s) { return '<div><h3>' + s[0] + '</h3><p>' + s[1] + '</p><ol>' + s[2].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></div>'; }).join('') + '</div></div></section>' +
      '<section id="courses"><h2>Courses</h2><p class="pg-note t0">The courses are usually held once or twice a year, and the slots fill up quickly. <a class="tlink" href="courses.html">See every date in one list</a></p><ul class="rows links crsl">' + C.map(function (c) { var op = TOP.courseOpen(c); return '<li><a href="course.html?id=' + c.id + '"><span class="vs2 sm">' + esc(c.t) + '</span><span class="c">' + esc(c.s) + '</span><span class="st' + (op ? ' open' : '') + '">' + esc(op && !c.open ? 'Applications open' : !op && c.open ? 'Applications closed' : c.st) + '</span>' + (op ? '<span class="btn red sm">Apply</span>' : I.arrow) + '</a></li>'; }).join('') + '</ul><p class="cask"><button class="btn red" data-alert>Tell me when a course opens</button><span>Questions about a course: <a href="mailto:coachingcourses@fas.org.sg">coachingcourses@fas.org.sg</a></span></p></section>' +
      '<section id="for-coaches"><h2>For coaches</h2><ul class="rows links">' + more.map(function (m) { return '<li><a href="' + esc(m[1]) + '" target="_blank" rel="noopener"><span class="vs2 sm">' + esc(m[0]) + '</span>' + I.arrow + '</a></li>'; }).join('') + '<li><a href="#" data-new="Coach portal"><span class="vs2 sm">Coach portal<i class="new">New</i></span><span class="c">Your licences, courses and renewals. [WHAT THE PORTAL HOLDS: FAS TO CONFIRM]</span>' + I.arrow + '</a></li></ul></section>' +
      '<section id="news"><h2>News</h2><ul class="rows">' + news.map(function (n) { return '<li><a href="' + f + n[2] + '/" target="_blank" rel="noopener"><span class="d">' + n[0] + '</span><span class="vs2 sm">' + esc(n[1]) + '</span>' + I.arrow + '</a></li>'; }).join('') + '</ul></section></div>';
    alertBtn(el, 'You will get an email when registration opens.'); jump(el);
  }

  // ---- the course application form: what Classcard's form asks today, in four steps, kept on FAS's own site ----
  function applyPage() {
    var REF = q.get('type') === 'ref', MIN = REF ? 15 : 18, CR = REF ? 'Get Involved / <a href="referees.html">Referees</a> / Apply' : 'Get Involved / <a href="coaching.html">Coach</a> / Apply';
    var el = $('#pg'), C = REF ? [TOP.refCourse] : TOP.coachCourses, open = C.filter(TOP.courseOpen), step = 0, done = null;
    var F = { course: REF ? 'rbc' : q.get('course') || '', med: 'No', coaching: '', member: '' };
    var STEPS = ['Course', 'About you', 'Contact', 'Health and kit'], SZ = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'];
    var fld = function (k, label, o) { o = o || {}; var v = esc(F[k] || ''), req = o.opt ? '' : ' required', id = 'f-' + k, inner;
      if (o.sel) inner = '<select id="' + id + '" name="' + k + '"' + req + '><option value="">Choose</option>' + o.sel.map(function (s) { return '<option value="' + esc(s) + '"' + (F[k] === s ? ' selected' : '') + '>' + esc(s) + '</option>'; }).join('') + '</select>';
      else if (o.area) inner = '<textarea id="' + id + '" name="' + k + '" rows="3"' + req + '>' + v + '</textarea>';
      else inner = '<input id="' + id + '" name="' + k + '" type="' + (o.type || 'text') + '" value="' + v + '"' + req + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + (o.max ? ' maxlength="' + o.max + '"' : '') + (o.auto ? ' autocomplete="' + o.auto + '"' : '') + (o.attr || '') + '>';
      return '<label class="fl' + (o.wide ? ' wide' : '') + '" for="' + id + '"><span>' + label + (o.opt ? ' <i>optional</i>' : '') + '</span>' + inner + (o.help ? '<small>' + o.help + '</small>' : '') + '</label>'; };
    var chk = function (k, label) { return '<label class="ck wide"><input type="checkbox" name="' + k + '" required' + (F[k] ? ' checked' : '') + '><span>' + label + '</span></label>'; };
    var ageOf = function (s) { if (!s) return null; var b = new Date(s), n = new Date(), a = n.getFullYear() - b.getFullYear(); if (n.getMonth() < b.getMonth() || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())) a--; return a; };
    var body = function () {
      if (step === 0) return '<h2>Which course?</h2><p class="lead">All applicants are screened to make sure they meet the course’s criteria. Sending this form does not confirm a place.</p><div class="pick">' + (open.length ? open.map(function (c) { return '<label class="pk"><input type="radio" name="course" value="' + c.id + '" required' + (F.course === c.id ? ' checked' : '') + '><span><b>' + esc(c.t) + '</b><small>' + esc(c.s) + '</small><em>' + esc(c.st) + '</em></span></label>'; }).join('') : '<p class="lead">' + (REF ? 'The next intake is not open yet. <a href="referees.html">Back to Referees</a>' : 'No course is taking applications right now.') + '</p>') + '</div>' + (REF ? '' : '<p class="hint">Other courses open later. <a href="coaching.html">See every course and its dates</a></p>') + '';
      if (step === 1) return '<h2>About you</h2><div class="fg">' + fld('first', 'First name', { auto: 'given-name' }) + fld('last', 'Last name', { auto: 'family-name' }) + fld('gender', 'Gender', { sel: ['Female', 'Male'] }) + fld('dob', 'Date of birth', { type: 'date', help: 'You must be ' + MIN + ' or older.' }) + fld('birthCountry', 'Country of birth') + fld('nationality', 'Nationality') +
        (REF ? fld('resident', 'Residency', { sel: ['Singapore Citizen', 'Singapore Permanent Resident'], help: 'The course is open to Singapore Citizens and Permanent Residents.' }) + fld('idno', 'NRIC, last 3 digits and letter', { ph: 'e.g. 567A', max: 4 }) + fld('occupation', 'Occupation') + fld('played', 'Football you play or have played', { opt: 1, ph: 'e.g. school, club, social' }) + chk('english', 'I have good written and spoken English.') + chk('fit', 'I am physically fit.') + chk('record', 'I have no disciplinary record with FAS, the AFC, FIFA or any relevant partner agency.')
        : fld('idno', 'NRIC, last 3 digits and letter', { ph: 'e.g. 567A', max: 20, help: 'If you are not a Singapore Citizen or PR, give your full passport number instead.' }) + fld('occupation', 'Occupation') +
        fld('coaching', 'Are you coaching now?', { sel: ['Yes', 'No'] }) + fld('member', 'Are you an FAS Ordinary or Associate member?', { sel: ['Yes', 'No'] }) + fld('club', 'Club or academy you coach at', { opt: 1 }) + fld('ageGroup', 'Age group you coach', { opt: 1, ph: 'e.g. Under-12' }) + chk('english', 'I confirm that I am able to speak English, the official language of Singapore.')) + '</div>';
      if (step === 2) return '<h2>How to reach you</h2><div class="fg">' + fld('email', 'Personal email', { type: 'email', auto: 'email', wide: 1, help: 'Not a work address. Yahoo, Ymail and Rocketmail addresses are not reaching us at the moment, so please use another.' }) + fld('mobile', 'Mobile number', { type: 'tel', auto: 'tel' }) + fld('postal', 'Postal code', { auto: 'postal-code', max: 10 }) + fld('street', 'Street address', { auto: 'street-address', wide: 1 }) + fld('country', 'Country', { auto: 'country-name' }) + fld('city', 'City', { opt: 1 }) + '</div>' +
        '<h3>' + (REF && ageOf(F.dob) < 21 ? 'Parent or guardian' : 'Next of kin') + '</h3><div class="fg">' + fld('kFirst', 'First name') + fld('kLast', 'Last name') + fld('kRel', 'Relationship', { opt: 1 }) + fld('kPhone', 'Phone', { type: 'tel', opt: 1 }) + fld('kEmail', 'Email', { type: 'email', wide: 1 }) + (REF && ageOf(F.dob) < 21 ? chk('consent', 'My parent or guardian consents to my taking this course. Applicants below 21 need parental consent.') : '') + '</div>';
      return '<h2>Health and kit</h2><div class="fg">' + fld('med', 'Any allergies or medical conditions?', { sel: ['No', 'Yes'], help: 'This helps keep everyone safe on the course.' }) + (F.med === 'Yes' ? fld('medNote', 'Tell us about it', { area: 1, wide: 1 }) + chk('memo', 'I confirm that I am able to produce a doctor’s memo clearing me to take part in this course.') : '') + (REF && ageOf(F.dob) > 35 ? chk('clear', 'I will obtain medical clearance before the course. Applicants above 35 must do so.') : '') + '</div>' +
        (REF ? '' : '<h3>Course kit</h3><div class="fg">' + fld('jersey', 'Jersey size', { sel: SZ }) + fld('shorts', 'Shorts size', { sel: SZ }) + '<p class="hint wide">[SIZE CHART: FAS TO SUPPLY]</p></div>') +
        '<p class="priv">Your details are stored securely and used only to organise, manage and deliver FAS ' + (REF ? 'refereeing' : 'coaching') + ' courses. FAS will not share them with third parties without your consent.</p>';
    };
    var draw = function () {
      if (done) { el.innerHTML = '<div class="wrap">' + pgHead(CR, 'Application received') + '<div class="ap-done"><p class="big">Thank you, ' + esc(done.first) + '. Your application for the ' + esc(done.courseT) + ' is with the ' + (REF ? 'Referees Department' : 'Coach Education team') + '.</p><dl><div><dt>Reference</dt><dd>' + done.ref + '</dd></div><div><dt>Sent to</dt><dd>' + esc(done.email) + '</dd></div><div><dt>What happens next</dt><dd>The team checks that you meet the course’s criteria, then emails you an offer, a waitlist place or the reason you were not selected.</dd></div></dl><p><a class="btn navy" href="' + (REF ? 'referees.html">Back to Referees ' : 'coaching.html">Back to coach education ') + I.arrow + '</a> <a class="btn line" href="admin.html#' + (REF ? 'referees' : 'coaching') + '">See it arrive in the admin</a></p></div></div>'; scrollTo(0, 0); return; }
      el.innerHTML = '<div class="wrap">' + pgHead(CR, REF ? 'Apply for the Refereeing Basic Course' : 'Apply for a coaching course') + '<div class="ap"><ol class="ap-steps">' + STEPS.map(function (s, i) { return '<li class="' + (i === step ? 'on' : i < step ? 'ok' : '') + '"><span>' + (i + 1) + '</span>' + s + '</li>'; }).join('') + '</ol><form class="ap-f" id="apF" novalidate>' + body() + '<p class="ap-err" id="apErr" role="alert" hidden></p><div class="ap-nav">' + (step ? '<button type="button" class="btn line" id="apBack">Back</button>' : '<span></span>') + '<button class="btn ' + (step === 3 ? 'red' : 'navy') + '">' + (step === 3 ? 'Send application' : 'Continue ' + I.arrow) + '</button></div></form></div></div>';
      var f = $('#apF'), read = function () { $$('input,select,textarea', f).forEach(function (i) { if (i.type === 'radio') { if (i.checked) F[i.name] = i.value; } else if (i.type === 'checkbox') F[i.name] = i.checked; else F[i.name] = i.value.trim(); }); };
      var m = $('#f-med'); if (m) m.addEventListener('change', function () { read(); draw(); });
      var bk = $('#apBack'); if (bk) bk.addEventListener('click', function () { read(); step--; draw(); scrollTo(0, 0); });
      f.addEventListener('submit', function (e) { e.preventDefault(); read(); var err = $('#apErr'), bad = $$('input,select,textarea', f).filter(function (i) { return !i.checkValidity(); })[0], msg = '';
        if (bad) { msg = bad.type === 'radio' ? 'Choose a course to continue.' : bad.type === 'checkbox' ? 'Please tick the confirmation to continue.' : bad.validity.valueMissing ? 'Please fill in every field that is not marked optional.' : 'Please check the ' + (bad.type === 'email' ? 'email address' : 'highlighted field') + '.'; }
        else if (step === 1 && ageOf(F.dob) < MIN) { msg = 'You must be ' + MIN + ' or older to take this course.'; bad = $('#f-dob'); }
        else if (step === 2 && /@(yahoo|ymail|rocketmail)\./i.test(F.email)) { msg = 'Yahoo, Ymail and Rocketmail addresses are not reaching us at the moment. Please use another email address.'; bad = $('#f-email'); }
        if (msg) { err.textContent = msg; err.hidden = false; $$('.bad', f).forEach(function (x) { x.classList.remove('bad'); }); if (bad.closest('label')) bad.closest('label').classList.add('bad'); bad.focus(); return; }
        if (step < 3) { step++; draw(); scrollTo(0, 0); return; }
        var c = C.filter(function (x) { return x.id === F.course; })[0], rec = {}; Object.keys(F).forEach(function (k) { rec[k] = F[k]; });
        rec.dept = REF ? 'ref' : 'coach'; rec.ref = (REF ? 'FAS-R-' : 'FAS-C-') + String(Date.now()).slice(-6); rec.at = new Date().toISOString(); rec.status = 'new'; rec.age = ageOf(F.dob); rec.courseT = c ? c.t : '';
        try { var L = JSON.parse(localStorage.getItem('fas-apps') || '[]'); L.unshift(rec); localStorage.setItem('fas-apps', JSON.stringify(L)); } catch (x) {}
        done = rec; draw(); });
    };
    draw();
  }

  // ---- one course: FAS's own course page, block by block, with Apply beside it ----
  // ---- courses and dates: every published course date in one list, by month or by course ----
  function datesPage() {
    var el = $('#pg'), all = TOP.coachCourses.concat([TOP.refCourse]), by = {}, D = TOP.courseDates, view = 'date', pick = q.get('course') || '';
    all.forEach(function (c) { by[c.id] = c; });
    var MO = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    var rng = function (x) { var a = parts(at(x.d)), b = x.e && parts(at(x.e)); return b ? (a.month === b.month ? a.day + ' to ' + b.day + ' ' + b.month : a.day + ' ' + a.month + ' to ' + b.day + ' ' + b.month) : a.weekday + ' ' + a.day + ' ' + a.month; };
    var left = function (x) { return daysTo(at(x.e || x.d)); };
    var state = function (x) { var n = left(x), c = by[x.c]; if (n < 0) return '<span class="s done">Past</span>'; if (x.k === 'close') return '<span class="s red">' + (n === 0 ? 'Closes today' : n === 1 ? '1 day left' : n + ' days left') + '</span>' + (TOP.courseOpen(c) ? '<a class="btn red sm" href="apply.html?course=' + c.id + '">Apply</a>' : ''); return '<button class="tlink" data-ics="' + D.indexOf(x) + '">Add to calendar</button>'; };
    var row = function (x, name) { return '<li class="k-' + x.k + (left(x) < 0 ? ' past' : '') + '"><span class="d">' + rng(x) + '</span><span class="w"><b>' + esc(x.w) + '</b>' + (name ? '<a href="course.html?id=' + x.c + '">' + esc(by[x.c].t) + '</a>' : '') + '</span><span class="n">' + esc(x.n) + '</span><span class="a">' + state(x) + '</span></li>'; };
    var soon = D.filter(function (x) { return (x.k === 'close' || x.k === 'brief') && left(x) >= 0; }).slice(0, 4);
    var ids = all.filter(function (c) { return D.some(function (x) { return x.c === c.id; }); });
    var short = function (t) { return t.replace(/^FAS(\/AFC)? /, '').replace(' Coaching Course', ''); };
    function list() {
      var L = D.filter(function (x) { return !pick || x.c === pick; }), out = '';
      if (view === 'date') { var m = {}; L.forEach(function (x) { var k = x.d.slice(0, 7); (m[k] = m[k] || []).push(x); }); out = Object.keys(m).map(function (k) { return '<h3>' + MO[+k.slice(5) - 1] + ' ' + k.slice(0, 4) + '</h3><ul class="cdl">' + m[k].map(function (x) { return row(x, true); }).join('') + '</ul>'; }).join(''); }
      else out = ids.filter(function (c) { return !pick || c.id === pick; }).map(function (c) { return '<h3><a href="course.html?id=' + c.id + '">' + esc(c.t) + '</a><small>' + esc(c.s) + '</small></h3><ul class="cdl">' + L.filter(function (x) { return x.c === c.id; }).map(function (x) { return row(x, false); }).join('') + '</ul>'; }).join('');
      $('#cdlist').innerHTML = out;
      $$('#cdf button').forEach(function (b) { b.classList.toggle('on', b.dataset.c === pick); }); $$('#cdv button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === view); });
    }
    el.innerHTML = '<div class="wrap">' + pgHead('Get Involved / <a href="coaching.html">Coach</a>', 'Courses and dates', 'Every coaching course date FAS has published, in one list. Dates and locations can change or be cancelled.', ['Closing soon', 'All dates', 'Dates to follow']) +
      '<section id="closing-soon"><h2>Closing soon</h2><dl class="pg-facts cdn">' + soon.map(function (x) { var n = left(x), c = by[x.c]; return '<div><dt>' + esc(x.w) + '</dt><dd>' + parts(at(x.d)).day + ' ' + parts(at(x.d)).month + '<i>' + (n === 0 ? 'today' : n === 1 ? 'in 1 day' : 'in ' + n + ' days') + '</i></dd><p><a href="course.html?id=' + c.id + '">' + esc(short(c.t)) + '</a></p></div>'; }).join('') + '</dl></section>' +
      '<section id="all-dates"><h2>All dates</h2><div class="cdbar"><div class="cdf" id="cdf"><button data-c="">All courses</button>' + ids.map(function (c) { return '<button data-c="' + c.id + '">' + esc(short(c.t)) + '</button>'; }).join('') + '</div><div class="seg" id="cdv"><button data-v="date">By month</button><button data-v="course">By course</button></div></div><div id="cdlist"></div></section>' +
      '<section id="dates-to-follow"><h2>Dates to follow</h2><p class="pg-note t0">These courses have no day published yet.</p><ul class="rows links crsl">' + TOP.courseLater.map(function (l) { var c = by[l[0]]; return '<li><a href="course.html?id=' + c.id + '"><span class="vs2 sm">' + esc(c.t) + '</span><span class="c">' + esc(l[2]) + '</span><span class="st">' + esc(l[1]) + '</span>' + I.arrow + '</a></li>'; }).join('') + '</ul><p class="cask"><button class="btn red" data-alert>Tell me when a course opens</button><span>Questions about a course: <a href="mailto:coachingcourses@fas.org.sg">coachingcourses@fas.org.sg</a></span></p></section></div>';
    list(); alertBtn(el, 'You will get an email when a course opens.');
    el.addEventListener('click', function (e) {
      var b = e.target.closest('#cdf button'); if (b) { pick = b.dataset.c; list(); return; }
      b = e.target.closest('#cdv button'); if (b) { view = b.dataset.v; list(); return; }
      b = e.target.closest('[data-ics]'); if (!b) return;
      var x = D[+b.dataset.ics], z = function (s, add) { var t = new Date(s + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + add); return t.toISOString().slice(0, 10).replace(/-/g, ''); };
      var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//FAS//Courses//EN', 'BEGIN:VEVENT', 'UID:' + x.c + '-' + x.d + '@fas.org.sg', 'DTSTAMP:' + z(x.d, 0) + 'T000000Z', 'DTSTART;VALUE=DATE:' + z(x.d, 0), 'DTEND;VALUE=DATE:' + z(x.e || x.d, 1), 'SUMMARY:' + by[x.c].t + ': ' + x.w, 'DESCRIPTION:' + x.n.replace(/,/g, '\\,'), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = x.c + '-' + x.d + '.ics'; a.click(); toast('Saved to your downloads. Open it to add the date to your calendar.');
    });
  }

  // matchday games and badges on the membership proposal: the SPL app's games, carried to the national teams
  function fanGames(el) {
    var M = TOP.fanMember, m = upcoming().filter(function (x) { return x.tickets; })[0] || upcoming()[0], k = m && ko(m), key = m ? k.toISOString().slice(0, 10) : '';
    var get = function (n) { try { return JSON.parse(localStorage.getItem(n) || '{}'); } catch (e) { return {}; } }, put = function (n, o) { try { localStorage.setItem(n, JSON.stringify(o)); } catch (e) {} };
    var P = get('fas-predict'), C = get('fas-crowd'), sc = P[key] ? P[key].slice() : [1, 0], qi = 0, qa = null, qs = 0, Q = M.quiz, yrs = TOP.history.map(function (h) { return h[0]; });
    var opts = function (y) { var i = yrs.indexOf(y), o = [y]; [1, -1, 2, -2, 3].forEach(function (d) { var v = yrs[i + d]; if (v && o.length < 4) o.push(v); }); return o.sort(); };
    function draw() {
      var done = !!P[key], cd = C[key];
      $('#fg').innerHTML = (m ? '<div class="fg-c"><p class="eyebrow">Before kick-off</p><h3>Predict the score</h3><p class="fg-m">' + esc(m.label) + ' · ' + day(k) + ', ' + time(k) + '</p>' +
        '<div class="fg-s' + (done ? ' done' : '') + '">' + [m.h, m.a].map(function (t, i) { return '<div><span>' + pic(t) + esc(t[1]) + '</span><span class="st"><button data-st="' + i + ',-1" aria-label="One fewer"' + (done ? ' disabled' : '') + '>−</button><b>' + sc[i] + '</b><button data-st="' + i + ',1" aria-label="One more"' + (done ? ' disabled' : '') + '>+</button></span></div>'; }).join('') + '</div>' +
        (done ? '<p class="fg-ok">Locked in: ' + esc(m.h[1]) + ' ' + sc[0] + '–' + sc[1] + ' ' + esc(m.a[1]) + '. <button class="linkbtn" data-fg="unp">Change</button></p>' : '<button class="btn navy sm" data-fg="pred">Lock it in</button>') + '<p class="fine">Exact score 3 points. Right result 1 point.</p></div>' +
        '<div class="fg-c"><p class="eyebrow">At the ground, before half time</p><h3>Guess the crowd</h3><p class="fg-m">' + esc(m.venue || TOP.matchday.ground) + ' holds about 6,000.</p>' +
        (cd ? '<p class="fg-big">' + (+cd).toLocaleString('en-SG') + '</p><p class="fg-ok">Your guess is in. <button class="linkbtn" data-fg="unc">Change</button></p>' : '<form class="field" id="fgc"><input inputmode="numeric" maxlength="5" placeholder="Your guess" aria-label="Your guess of the crowd"><button class="btn navy sm" type="submit">Guess</button></form>') +
        '<p class="fine">The closest guess wins [PRIZE]. The official attendance is announced at half time.</p></div>' : '') +
        '<div class="fg-c"><p class="eyebrow">From the 75th minute</p><h3>Fans’ Player of the Match</h3><p class="fg-m">Four nominees. One vote each. The result at the final whistle.</p><ol class="fg-n"><li>Voting opens at 75 minutes, with an alert.</li><li>It closes at the final whistle.</li><li>The winner is named on the big screen and in the match report.</li></ol><p class="fine">Already in the Singapore Premier League app.</p></div>' +
        '<div class="fg-c"><p class="eyebrow">Any day</p><h3>History quiz</h3>' + (qi < Q.length ? '<p class="fg-m">Question ' + (qi + 1) + ' of ' + Q.length + '</p><p class="fg-q">' + esc(Q[qi][0]) + '</p><div class="fg-o">' + opts(Q[qi][1]).map(function (y) { return '<button data-q="' + y + '"' + (qa ? ' disabled' : '') + ' class="' + (qa && y === Q[qi][1] ? 'ok' : qa === y ? 'no' : '') + '">' + y + '</button>'; }).join('') + '</div>' + (qa ? '<button class="btn navy sm" data-fg="qn">' + (qi + 1 < Q.length ? 'Next question' : 'See my score') + '</button>' : '') : '<p class="fg-big">' + qs + ' of ' + Q.length + '</p><p class="fg-ok">' + (qs === Q.length ? 'Full marks.' : 'Done.') + ' <button class="linkbtn" data-fg="qr">Play again</button></p>') + '<p class="fine">Answers are from the history on this site.</p></div>';
    }
    draw();
    $('#fg').addEventListener('click', function (e) {
      var b = e.target.closest('[data-st]'), a = e.target.closest('[data-fg]');
      var qb = e.target.closest('[data-q]'); if (qb && !qa) { qa = qb.dataset.q; if (qa === Q[qi][1]) qs++; draw(); return; }
      if (b) { var x = b.dataset.st.split(','); sc[+x[0]] = Math.max(0, Math.min(15, sc[+x[0]] + +x[1])); draw(); }
      if (!a) return; var w = a.dataset.fg;
      if (w === 'pred') { P[key] = sc.slice(); put('fas-predict', P); toast('Prediction saved in this browser.'); } if (w === 'unp') { delete P[key]; put('fas-predict', P); } if (w === 'unc') { delete C[key]; put('fas-crowd', C); } if (w === 'qn') { qi++; qa = null; } if (w === 'qr') { qi = 0; qa = null; qs = 0; } draw();
    });
    $('#fg').addEventListener('submit', function (e) { e.preventDefault(); var v = parseInt(($('#fgc input').value || '').replace(/\D/g, ''), 10); if (!v) { toast('Type a number.'); return; } C[key] = v; put('fas-crowd', C); draw(); });
    var bd = $('#fb'), show = function (i) { var b = M.badges[i]; $$('button', bd).forEach(function (x, j) { x.classList.toggle('on', j === i); }); $('#fbi').innerHTML = '<b>' + esc(b[1]) + '</b>' + esc(b[2]) + (b[3] ? ' <i>In the example</i>' : ''); };
    bd.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) show(+b.dataset.i); }); show(0);
  }

  // the four-tier shape (4 Dec), three ways: a side by side, b the queue for a big night, c Member first
  function tiers2() {
    var T = TOP.fanMember.tiers2, Q = TOP.fanMember.queue, tick = '<i class="y">' + I.tick + '</i>', h = '<section id="the-tiers" class="t2"><h2>The tiers</h2>';
    if (tv === 'a') return h + '<div class="t2a">' + T.map(function (t, i) { return '<div class="' + (i === 1 ? 'hl' : '') + '"><b>' + t[0] + '</b><span>' + t[1] + '</span><small>' + t[2] + '</small><ul>' + t[3].map(function (x) { return '<li>' + tick + esc(x) + '</li>'; }).join('') + '</ul></div>'; }).join('') + '</div></section>';
    if (tv === 'b') return h + '<p class="t2q">A semi-final goes on sale. Who buys first?</p><ol class="t2b">' + Q.map(function (r, i) { return '<li class="q' + (i + 1) + '"><b>' + (i + 1) + '</b><span class="n">' + r[0] + '</span><span class="w">' + r[1] + '</span><span class="p">' + r[2] + '</span></li>'; }).join('') + '</ol></section>';
    return h + '<div class="t2c"><div class="tm"><p>The one to join</p><b>' + T[1][0] + '</b><span>' + T[1][1] + '<small> · ' + T[1][2] + '</small></span><ul>' + T[1][3].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div><div class="tr">' + [T[0], T[2], T[3]].map(function (t) { return '<div><div><b>' + t[0] + '</b><span>' + t[1] + '</span><small>' + t[2] + '</small></div><p>' + esc(t[3].join('. ')) + '.</p></div>'; }).join('') + '</div></div></section>';
  }

  // ---- supporters' membership: Stackform's proposal (FAS has none today). Prices and amounts are FAS's to set. ----
  function fanMemberPage() {
    var el = $('#pg'), M = TOP.fanMember, T = M.tiers, yes = '<i class="y">' + I.tick + '</i>', no = '<i class="n">–</i>';
    var who = acct.in ? acct.initial : 'S', caps = 7, next = M.caps.filter(function (c) { return c[0] > caps; })[0];
    el.innerHTML = '<div class="wrap">' + pgHead('Get Involved / Supporters', 'Membership', 'A proposal. FAS has no supporters’ membership today; this is what it could be.', ['The tiers', 'Caps', 'Your card']) +
      '<div class="fm-h"><div><p class="eyebrow">Proposal · the next phase of the FAS account</p><h2>One membership for everyone who follows Singapore.</h2><p>It sits on the account supporters already have. Free to start, with a paid tier for the people who turn up.</p><p class="bt"><button class="btn red" data-alert>Tell me when membership opens</button><a class="btn ghost" href="#the-tiers">See the tiers</a></p></div>' +
      '<div class="fm-card" id="your-card-top"><div class="fc"><span class="fc-t"><img src="assets/fas-crest.png" alt=""><b>Member</b><span class="fc-p"><img src="assets/partners/msig.png" alt="MSIG"></span></span><span class="fc-n">' + (acct.in && acct.email ? esc(acct.email.split('@')[0]) : '[MEMBER NAME]') + '</span><span class="fc-r"><span><small>Member since</small>2027</span><span><small>Caps</small>' + caps + '</span><span><small>No.</small>[000000]</span></span></div></div></div>' +
      (tv ? tiers2() : '<section id="the-tiers"><h2>The tiers</h2><div class="fm-t"><table><thead><tr><th></th>' + T.map(function (t, i) { return '<th' + (i === 1 ? ' class="hl"' : '') + '><b>' + t[0] + '</b><span>' + t[1] + '</span><small>' + t[2] + '</small></th>'; }).join('') + '</tr></thead><tbody>' +
      M.rows.map(function (r) { return '<tr><th>' + esc(r[0]) + (r[2] ? '<small>' + esc(r[2]) + '</small>' : '') + '</th>' + r[1].split('').map(function (c, i) { return '<td' + (i === 1 ? ' class="hl"' : '') + '>' + (c === '1' ? yes : no) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></section>') +
      '<section id="caps"><h2>Caps</h2><div class="fm-c"><div><p class="big">Players earn a cap for every match they play for Singapore. Members earn one for every match they attend, home or away.</p><p>The ticket is scanned at the gate and the cap lands on the account. Caps never expire, and they are the same for the Lions, the Lionesses and the age-group teams.</p><p>When a match is oversubscribed, the members with the most caps buy first.</p></div><ol>' + M.caps.map(function (c) { return '<li class="' + (c[0] <= caps ? 'got' : '') + '"><b>' + c[0] + '</b><span>' + esc(c[1]) + '<small>' + esc(c[2]) + '</small></span></li>'; }).join('') + '</ol></div></section>' +
      '<section id="your-card"><h2>Your card</h2><div class="fm-y"><div class="fc lg"><span class="fc-t"><img src="assets/fas-crest.png" alt=""><b>Member</b><span class="fc-p"><img src="assets/partners/msig.png" alt="MSIG"></span></span><span class="fc-n">' + (acct.in && acct.email ? esc(acct.email.split('@')[0]) : '[MEMBER NAME]') + '</span><span class="fc-r"><span><small>Member since</small>2027</span><span><small>Caps</small>' + caps + '</span><span><small>No.</small>[000000]</span></span></div>' +
      '<ul class="fm-l"><li><b>In the account and the app</b>No plastic card needed. It opens from My account, and works offline.</li><li><b>Shown at the gate and the shop</b>A code on the card is scanned for the member price.</li><li><b>' + (next ? next[0] - caps + ' more to ' + esc(next[1]) : 'Every milestone reached') + '</b>The card shows the next milestone. The example here has ' + caps + ' caps.</li></ul></div></section>' +
      '<p class="pg-note">Clubs and organisations renew a different membership. <a class="tlink" href="membership.html">Associate and affiliate membership</a></p></div>';
    alertBtn(el, 'You will get an email when membership opens.'); jump(el);
  }

  // ---- membership: the way in to FAS's membership portal for clubs and organisations ----
  function memberPage() {
    var el = $('#pg'), M = TOP.member, out = function (t, cls) { return '<a class="' + cls + '" href="' + M.url + '" target="_blank" rel="noopener">' + t + '</a>'; };
    el.innerHTML = '<div class="wrap">' + pgHead('About / <a href="https://fas.org.sg/about-fas/fas-members/" target="_blank" rel="noopener">Members</a>', 'Associate and affiliate membership', 'For clubs and organisations affiliated to the Football Association of Singapore.', ['How it works', 'What to have ready', 'After you submit', 'Help']) +
      '<div class="mbh"><div><p class="eyebrow">Membership ' + M.year + '</p><h2>Join or renew your membership</h2><p>The membership runs from 1 January to 31 December ' + M.year + '.</p><p class="bt">' + out('Create an account', 'btn red') + out('Sign in', 'btn ghost') + '</p></div>' +
      '<aside><b>This is a new membership site.</b><p>Old logins do not carry over, so every member creates a new account, even if you renewed before. Your organisation’s record is kept. You link it with your UEN in the next step.</p><p>Any colleague can create their own account and link to the same UEN.</p></aside></div>' +
      '<section id="how-it-works"><h2>How it works</h2><ol class="mbs">' + M.steps.map(function (s, i) { return '<li><span class="n">' + (i + 1) + '</span><b>' + esc(s[0]) + '</b><p>' + esc(s[1]) + '</p></li>'; }).join('') + '</ol></section>' +
      '<section id="what-to-have-ready"><h2>What to have ready</h2><div class="mbn">' + M.need.map(function (n) { return '<div><h3>' + esc(n[0]) + '</h3><ul>' + n[1].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>'; }).join('') + '</div><p class="pg-note">If a document does not apply to your organisation, the form lets you say why.</p></section>' +
      '<section id="after-you-submit"><h2>After you submit</h2><ol class="mbt">' + M.track.map(function (t) { return '<li><i></i><b>' + esc(t[0]) + '</b><p>' + esc(t[1]) + '</p></li>'; }).join('') + '</ol><dl class="pg-facts mbf"><div><dt>Fee</dt><dd>[FEE BY MEMBER TYPE]</dd><p>Shown in the portal before you pay, with GST.</p></div><div><dt>Certificate</dt><dd>PDF download</dd><p>Your Certificate of Membership ' + M.year + ' sits in the portal once the membership is active.</p></div><div><dt>Your record</dt><dd>In the portal</dd><p>What you submitted, your documents and every step taken, with dates.</p></div></dl></section>' +
      '<section id="help"><h2>Help</h2><ul class="rows links"><li><a href="mailto:' + M.mail + '"><span class="vs2 sm">Questions about membership</span><span class="c">' + M.mail + '</span>' + I.arrow + '</a></li><li><a href="https://fas.org.sg/about-fas/fas-members/" target="_blank" rel="noopener"><span class="vs2 sm">Current members</span><span class="c">The clubs and organisations affiliated to FAS</span>' + I.arrow + '</a></li><li><a href="' + M.privacy + '" target="_blank" rel="noopener"><span class="vs2 sm">Privacy notice</span><span class="c">PDF</span>' + I.arrow + '</a></li></ul><p class="pg-note">The membership portal has its own sign-in for organisations. It is separate from a supporter’s FAS account.</p></section></div>';
  }

  function coursePage() {
    var el = $('#pg'), id = q.get('id') || 'c-dip', REF = id === 'rbc', c = REF ? TOP.refCourse : TOP.coachCourses.filter(function (x) { return x.id === id; })[0] || TOP.coachCourses[0], B = (TOP.courseInfo || {})[c.id] || [], op = TOP.courseOpen(c);
    var cell = function (x) { return x.join ? '<ul>' + x.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>' : esc(x); };
    var heads = B.filter(function (b) { return b.h; }).map(function (b) { return b.h; }), slug = function (t) { return t.toLowerCase().replace(/[^a-z]+/g, '-'); };
    var body = B.map(function (b) {
      if (b.h) return '<h2 id="' + slug(b.h) + '">' + esc(b.h) + '</h2>';
      if (b.p) return '<p>' + esc(b.p) + '</p>';
      if (b.ul) return '<ul class="ticks">' + b.ul.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>';
      var R = b.table, n = Math.max.apply(null, R.map(function (r) { return r.length; })), cap = R[0].length === 1 && n > 1 ? R[0][0] : '', rows = cap ? R.slice(1) : R;
      if (rows.length === 2 && rows[1].every(function (x) { return x.join; })) return modList(cap, rows[0], rows[1]);
      return '<div class="ctw"><table class="ctb">' + (cap ? '<caption>' + esc(cap) + '</caption>' : '') + '<thead><tr>' + rows[0].map(function (h) { return '<th>' + cell(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.slice(1).map(function (r) { return '<tr>' + r.map(function (x, i) { return '<td' + (r.length === 1 && n > 1 ? ' colspan="' + n + '"' : '') + ' data-l="' + esc(rows[0][i] && !rows[0][i].join ? rows[0][i] : '') + '">' + cell(x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    }).join('');
    el.innerHTML = '<div class="wrap">' + pgHead(REF ? 'Get Involved / <a href="referees.html">Referees</a> / Course' : 'Get Involved / <a href="coaching.html">Coach</a> / Course', c.t, null) +
      '<div class="cz"><aside class="cz-a"><p class="st' + (op ? ' open' : '') + '">' + esc(op && !c.open ? 'Applications open' : !op && c.open ? 'Applications closed' : c.st) + '</p>' + (c.s ? '<p>' + esc(c.s) + '</p>' : '') +
      (op ? '<a class="btn red" href="apply.html?' + (REF ? 'type=ref' : 'course=' + c.id) + '">Apply ' + I.arrow + '</a>' : '<button class="btn red" data-alert>Tell me when it opens</button><p class="hint">This page describes the most recent intake. Dates for the next one will be posted here.</p>') +
      (heads.length > 2 ? '<nav aria-label="On this page">' + heads.map(function (h) { return '<a href="#' + slug(h) + '">' + esc(h) + '</a>'; }).join('') + '</nav>' : '') + '</aside><div class="cz-b">' + (body || '<p>Details to follow.</p>') +
      '<p class="pg-note">Questions: <a class="tlink" href="mailto:' + (REF ? 'referees' : 'coachingcourses') + '@fas.org.sg">' + (REF ? 'referees' : 'coachingcourses') + '@fas.org.sg</a></p></div></div></div>';
    alertBtn(el, 'You will get an email when registration opens.');
    $$('.cm-c', el).forEach(function (m) { $$('[data-mt]', m).forEach(function (b) { b.addEventListener('click', function () { $$('[data-mt]', m).forEach(function (x) { x.setAttribute('aria-selected', x === b); }); $$('ul', m).forEach(function (u, i) { u.hidden = i !== +b.dataset.mt; }); }); }); });
    $$('.cz-a nav a', el).forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); var t = document.getElementById(a.getAttribute('href').slice(1)); scrollTo({ top: t.getBoundingClientRect().top + scrollY - 130, behavior: reduce ? 'auto' : 'smooth' }); }); });
  }

  function docsPage() {
    var el = $('#pg'), D = TOP.docList, cats = [], q = '', cat = '';
    D.forEach(function (d) { if (cats.indexOf(d[1]) < 0) cats.push(d[1]); });
    el.innerHTML = '<div class="wrap">' + pgHead('About / Documents', 'Documents', 'The constitution, regulations, policies and calendars. ' + D.length + ' documents.') +
      '<div class="dfind"><label class="dq"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg><input id="dq" type="search" placeholder="Search documents" autocomplete="off"></label><div class="fchips" id="dcats"><button class="on" data-c="">All</button>' + cats.map(function (c) { return '<button data-c="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') + '</div></div>' +
      '<p class="pg-note t0" id="dcount"></p><ul class="rows links dl" id="dlist"></ul>' +
      '<section><h2>Also under About</h2><p class="pg-links">' + [['Annual reports', 'https://fas.org.sg/about-fas/fas-annual-reports/'], ['Council and committees', 'https://fas.org.sg/about-fas/council-committees/'], ['Safe Sport', 'https://fas.org.sg/about-fas/fas-safe-sport-policy/'], ['Tenders', 'https://fas.org.sg/about-fas/tenders/'], ['Disciplinary matters', 'https://fas.org.sg/news/disciplinary-matters/']].map(function (l) { return link(l[0], l[1]); }).join('') + '</p></section></div>';
    var draw = function () { var L = D.filter(function (d) { return (!cat || d[1] === cat) && (!q || d[0].toLowerCase().indexOf(q) >= 0); });
      $('#dcount').textContent = L.length === D.length ? '' : L.length + (L.length === 1 ? ' document' : ' documents');
      $('#dlist').innerHTML = L.length ? L.map(function (d) { return '<li><a href="' + esc(d[2]) + '" target="_blank" rel="noopener"><span class="vs2 sm">' + esc(d[0]) + '</span><span class="c">' + esc(d[1]) + '</span><span class="pdf">PDF</span></a></li>'; }).join('') : '<li><span><span class="c">No documents match. Try a shorter word.</span></span></li>'; };
    $('#dq').addEventListener('input', function (e) { q = e.target.value.trim().toLowerCase(); draw(); });
    $$('#dcats button').forEach(function (b) { b.addEventListener('click', function () { cat = b.dataset.c; $$('#dcats button').forEach(function (x) { x.classList.toggle('on', x === b); }); draw(); }); });
    draw();
  }
  function page() { news(); matchday(); teams(); comps(); watch(); involve(); shop(); history(); app(); join(); foot(); footMore(); }

  // ---- the mock's own controls ----------------------------------------------------------------------------------
  function opt(l, k, v) { return '<span class="sep"></span><span class="nm">' + l + '</span>' + ['a', 'b', 'c'].map(function (x) { return '<button class="ob' + (x === v ? ' on' : '') + '" data-k="' + k + '" data-v="' + x + '">' + x.toUpperCase() + '</button>'; }).join(''); }
  // ---- the referee portal (7 Dec): what a registered referee sees after signing in. Fixtures are real; the appointments on them are examples ----
  function refPortal() {
    var el = $('#pg'), LS = function (k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, SV = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
    var up = TOP.matches.filter(function (m) { return !m.score && (m.team === 'sfl' || m.team === 'spl'); }).slice(0, 3), roles = ['Referee', 'Fourth official', 'Assistant referee 1'];
    // appointments the office sent to this account from the dashboard's Referees page (fas-refasg); until there is one, three examples
    var ASG = LS('fas-refasg', {}), REFS = LS('fas-refs', []), mine = [], rname = function (id) { var r = (Array.isArray(REFS) ? REFS : []).filter(function (x) { return x && x.id === id; })[0]; return r ? String(r.name || '') : ''; };
    var VW = String(LS('fas-refview', '') || TOP.refDemo || ''), vr = (Array.isArray(REFS) ? REFS : []).filter(function (x) { return x && x.id === VW; })[0]; if (!vr && /^f\d+$/.test(VW) && TOP.refReg[+VW.slice(1)]) { var rr = TOP.refReg[+VW.slice(1)]; vr = { id: VW, name: rr[0], g: rr[2], since: rr[1] }; }   // the referee the office chose to view the portal as
    TOP.refFixtures().forEach(function (m) { var a = ASG[m.k]; if (!a || !a.sent) return; TOP.refRoles.forEach(function (r) { if (VW && a[r[0]] === VW && a.sent[r[0]] === VW) mine.push({ k: m.k, date: m.date, time: m.time || '[TIME]', h: m.h, a: m.a, label: m.comp, venue: m.venue, role: r[1], crew: TOP.refRoles.filter(function (x) { return x[0] !== r[0] && a[x[0]] && a.sent[x[0]] === a[x[0]]; }).map(function (x) { return rname(a[x[0]]) + ' (' + x[1].toLowerCase() + ')'; }).join(', ') }); }); });
    var real = mine.length > 0; if (real) up = mine;
    var ans = LS('fas-refappt', {}), off = LS('fas-refoff', {}), sent = LS('fas-refrep', []), rep = null, key = function (m) { return m.k || m.date + m.h[0]; };
    var day = function (m) { if (!m.k) return day0(m); var x = new Date(m.date + 'T00:00:00Z'); return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][x.getUTCDay()] + ' ' + x.getUTCDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][x.getUTCMonth()]; };
    var day0 = function (m) { var p = parts(ko(m)); return p.weekday + ' ' + p.day + ' ' + p.month; };
    var appts = function () {
      return '<ul class="rp-a">' + up.map(function (m, i) { var k = key(m), a = ans[k];
        return '<li><div class="rp-d"><b>' + day(m) + '</b><span>' + esc(m.time) + '</span></div><div class="rp-m"><b>' + esc(m.h[1]) + ' v ' + esc(m.a[1]) + '</b><span>' + esc(m.label) + ' · ' + (m.venue ? esc(m.venue) : '[GROUND]') + '</span><span class="rp-r">' + esc(m.role || roles[i]) + ' · Crew: ' + (m.k ? esc(m.crew) || 'to be named' : '[NAMES]') + '</span></div>' +
          '<div class="rp-b">' + (a ? '<span class="rp-st ' + (a === 'yes' ? 'ok' : 'no') + '">' + (a === 'yes' ? 'Accepted' : 'Declined') + '</span><button class="lk" data-rpa="' + k + '" data-v="">Change</button>' : '<button class="btn navy sm" data-rpa="' + k + '" data-v="yes">Accept</button><button class="btn ghost dk sm" data-rpa="' + k + '" data-v="no">Decline</button>') + '</div></li>'; }).join('') + '</ul>';
    };
    var cal = function (y, mo) {
      var first = new Date(Date.UTC(y, mo, 1)), n = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate(), pad = (first.getUTCDay() + 6) % 7, h = '<div class="rp-c"><b>' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][mo] + ' ' + y + '</b><div class="rp-g">' + ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(function (d) { return '<i>' + d + '</i>'; }).join('');
      for (var i = 0; i < pad; i++) h += '<span></span>';
      for (var d = 1; d <= n; d++) { var iso = y + '-' + ('0' + (mo + 1)).slice(-2) + '-' + ('0' + d).slice(-2), ap = up.some(function (m) { return m.date === iso; });
        h += ap ? '<span class="rp-ap" title="Appointment">' + d + '</span>' : '<button type="button" data-rpd="' + iso + '" aria-pressed="' + !!off[iso] + '" aria-label="' + d + (off[iso] ? ', not available' : ', available') + '">' + d + '</button>'; }
      return h + '</div></div>';
    };
    // the report being written: RF. Who enters a competition's result is the office's choice (fas-resmode: {league: 'office'}); a friendly has no table to update
    var RF = { k: '', hs: 0, as: 0, ev: [], text: '', inj: '' }, RT = { goal: 'Goal', og: 'Own goal', yellow: 'Caution', red: 'Send-off' };
    var rmode = function (m) { var lg = String(m.k || '').split('|')[0]; if (!m.k || !TOP.lgs || !TOP.lgs[lg]) return 'own'; return LS('fas-resmode', {})[lg] === 'office' ? 'office' : 'ref'; };
    var rkeep = function () { var g = function (id) { var x = $(id); return x ? x.value : null; }; if (g('#rpH') != null) { RF.hs = +g('#rpH') || 0; RF.as = +g('#rpA') || 0; } if (g('#rpT') != null) { RF.text = g('#rpT'); RF.inj = g('#rpI'); } $$('[data-rpe]', el).forEach(function (i) { var d = i.dataset.rpe.split(':'), e = RF.ev[+d[1]]; if (e) e[d[0]] = i.value.trim().slice(0, 40); }); };
    var form = function () {
      if (rep) return '<div class="ap-done"><p class="big">Report sent. Reference ' + esc(rep.ref) + '.</p><p class="lead">The Referees Department reads it with the match commissioner’s report. Your fee for this match is released once it is in.</p><p style="margin-top:22px"><button class="btn navy" id="rpNew">Write another</button></p></div>';
      if (!up.length) return '<p class="pg-note t0">No appointment to report on yet.</p>';
      var m = up.filter(function (x) { return key(x) === RF.k; })[0] || up[0], md = rmode(m); RF.k = key(m);
      var num = function (id, l, v) { return '<label class="fl" for="' + id + '"><span>' + l + '</span><input id="' + id + '" type="number" inputmode="numeric" min="0" max="30" value="' + (+v || 0) + '"></label>'; };
      var rows = RF.ev.map(function (e, i) { return '<div class="rp-ev"><b class="rp-k ' + e.t + '">' + RT[e.t] + '</b><select data-rpe="side:' + i + '" aria-label="Team"><option value="home"' + (e.side === 'home' ? ' selected' : '') + '>' + esc(m.h[1]) + '</option><option value="away"' + (e.side === 'away' ? ' selected' : '') + '>' + esc(m.a[1]) + '</option></select><input data-rpe="n:' + i + '" maxlength="40" placeholder="Shirt number or name" value="' + esc(e.n) + '" aria-label="Player"><input data-rpe="m:' + i + '" inputmode="numeric" maxlength="5" placeholder="Min" value="' + esc(e.m) + '" aria-label="Minute"><button type="button" class="lk" data-rpx="' + i + '" aria-label="Remove">×</button></div>'; }).join('');
      return '<form class="rp-f" id="rpF" novalidate><label class="fl wide" for="rpM"><span>Match</span><select id="rpM">' + up.map(function (x) { return '<option value="' + key(x) + '"' + (key(x) === RF.k ? ' selected' : '') + '>' + esc(x.h[1]) + ' v ' + esc(x.a[1]) + ' · ' + day(x) + '</option>'; }).join('') + '</select></label>' +
        (md === 'office' ? '<p class="rp-md">For this competition the match commissioner enters the result. Give them your report at the ground as usual; record only send-offs and incidents here.</p>' :
          '<div class="rp-4 rp-2">' + num('rpH', esc(m.h[1]) + ' goals', RF.hs) + num('rpA', esc(m.a[1]) + ' goals', RF.as) + '</div>' +
          '<div class="rp-evs"><span class="rp-evh">Goals, cautions and send-offs <i>a shirt number is enough</i></span>' + (rows || '<p class="rp-none">Nothing added yet.</p>') + '<div class="rp-add"><button type="button" data-rpn="goal">+ Goal</button><button type="button" data-rpn="og">+ Own goal</button><button type="button" data-rpn="yellow">+ Caution</button><button type="button" data-rpn="red">+ Send-off</button></div></div>' +
          (md === 'ref' ? '<p class="rp-md">The office checks your report against both squad lists and approves it. The result then shows on the website and in the table.</p>' : '')) +
        '<label class="fl wide" for="rpT"><span>Send-offs and serious incidents <i>who, which minute, what happened</i></span><textarea id="rpT" rows="4" maxlength="1200">' + esc(RF.text) + '</textarea></label>' +
        '<label class="fl wide" for="rpI"><span>Injuries and stoppages <i>optional</i></span><textarea id="rpI" rows="2" maxlength="600">' + esc(RF.inj) + '</textarea></label>' +
        '<label class="fl wide" for="rpP"><span>Pitch and facilities</span><select id="rpP"><option>Good</option><option>Fair</option><option>Poor</option></select></label>' +
        '<p class="ap-err" id="rpE" hidden></p><div class="ap-nav"><span></span><button class="btn navy">Send the report</button></div><p class="fine"><b>This is a mock.</b> The report stays on this device and shows in the admin’s Needs attention list.</p></form>';
    };
    var fees = function () {
      return '<div class="tbl rp-t"><table><thead><tr><th class="l">Match</th><th class="l">Role</th><th>Fee</th><th class="l">Status</th></tr></thead><tbody>' + up.map(function (m, i) { var k = key(m), got = sent.some(function (r) { return r.k === k; });
        return '<tr><td class="l">' + esc(m.h[0] || m.h[1]) + ' v ' + esc(m.a[0] || m.a[1]) + ' · ' + day(m) + '</td><td class="l" style="font:500 16px/1 var(--text)">' + esc(m.role || roles[i]) + '</td><td>[FEE]</td><td class="l" style="font:500 16px/1 var(--text)">' + (got ? 'Report in: paid by [DATE]' : ans[k] === 'no' ? 'Declined' : 'After the match report') + '</td></tr>'; }).join('') + '</tbody></table></div>';
    };
    // the sign-in in front of the portal (Hafiz, 9 Dec). A mock: any email and password open it; fas-ref-in remembers it on this browser.
    var signIn = function () {
      el.innerHTML = '<div class="wrap rp">' + pgHead('Get Involved / <a href="referees.html">Referees</a>', 'Referee portal', 'For referees registered with FAS.') +
        '<div class="rp-in"><form id="rpIn" novalidate><h2>Sign in</h2><label><span>Email</span><input type="email" id="rpEm" autocomplete="username"></label><label><span>Password</span><input type="password" id="rpPw" autocomplete="current-password"></label>' +
        '<p class="ap-err" id="rpIe" role="alert" hidden>That email and password do not match. Use the mock sign-in below.</p><button class="btn red">Sign in ' + I.arrow + '</button>' +
        '<p class="rp-in-n">First time, or forgot your password? Email <a href="mailto:referees@fas.org.sg">referees@fas.org.sg</a> from the address on your registration and the Referees Department will send you a link.</p>' +
        '<p class="rp-in-m">Mock sign-in: <b>referee@fas.org.sg</b>, password <b>referee2026</b>. In the live site each registered referee has their own.</p></form>' +
        '<div class="rp-in-s"><h3>Inside</h3><ul class="ticks"><li>Your appointments, to accept or decline</li><li>The days you cannot take a match</li><li>The match report, sent from the ground</li><li>Your fees and your registration</li></ul><h3>Not a referee yet?</h3><p>Everyone starts with the Refereeing Basic Course. <a class="tlink" href="course.html?id=rbc">See the course</a></p><h3>Need a referee for your match?</h3><p><a class="tlink" href="getref.html">Get a referee</a></p></div></div></div>';
    };
    var draw = function () {
      if (!LS('fas-ref-in', 0)) return signIn();
      el.innerHTML = '<div class="wrap rp">' + pgHead('Get Involved / <a href="referees.html">Referees</a>', 'Referee portal', 'For referees registered with FAS. Shown as a referee who has signed in.', ['Appointments', 'Availability', 'Match report', 'Fees', 'Registration']) +
        '<div class="rp-me"><span class="av">' + (vr ? esc(vr.name.charAt(0)) : 'R') + '</span><div><b>' + (vr ? esc(vr.name) : '[REFEREE NAME]') + '</b><span>' + (vr ? esc(vr.g || '') : '[GRADE]') + ' · Registered for 2026' + (vr && vr.since ? ' · With FAS since ' + esc(vr.since) : '') + '</span></div><em>' + (LS('fas-refview', '') ? 'As the office chose to view' : 'Mock sign-in') + '</em><button class="btn line sm" id="rpOut">Sign out</button></div>' +
        '<section id="appointments"><h2>Appointments</h2>' + (function () { var L = LS('fas-refaway', []), t = new Date().toISOString().slice(0, 10), d = function (x) { var q = new Date(x + 'T00:00:00Z'); return q.getUTCDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][q.getUTCMonth()]; }; return (Array.isArray(L) ? L : []).filter(function (x) { return x && x.ref === VW && x.to >= t; }).map(function (x) { return '<p class="rp-aw"><b>' + (x.to2 ? 'Released to ' + esc(x.to2) : 'Away') + (x.why ? ': ' + esc(x.why) : '') + '</b> ' + d(x.from) + (x.to !== x.from ? ' to ' + d(x.to) : '') + '. FAS will not appoint you to a match on these days.</p>'; }).join(''); })() + appts() + '<p class="pg-note">' + (real ? 'Sent to this account by the Referees Department from the dashboard. Your answer shows there straight away.' : 'The fixtures are real. The appointments on them are examples: the Referees Department makes the real ones from the dashboard.') + ' An appointment is offered here and by alert; accept or decline within [HOURS].</p></section>' +
        '<section id="availability"><h2>Availability</h2><p class="lead">Tap the days you cannot take a match. The appointments team sees this before they assign.</p><div class="rp-cs">' + cal(2026, 11) + cal(2027, 0) + '</div><p class="rp-k"><i class="a"></i>Appointment<i class="o"></i>Not available</p></section>' +
        '<section id="match-report"><h2>Match report</h2><p class="lead">Sent from your phone at the ground, in place of the paper form.</p>' + form() + '</section>' +
        '<section id="fees"><h2>Fees</h2>' + fees() + '<p class="pg-note">Match fees go to the bank account on your registration. Nothing is paid on this site. [RATES AND PAY DATES: FAS TO CONFIRM]</p></section>' +
        '<section id="registration"><h2>Registration</h2><dl class="pg-facts"><div><dt>Registration 2026</dt><dd>[STATUS]</dd><p>Renewal for 2027 opens [DATE].</p></div><div><dt>Fitness test</dt><dd>[DATE]</dd><p>[RESULT AND NEXT TEST]</p></div><div><dt>Laws of the Game</dt><dd><a href="https://fas.org.sg/wp-content/uploads/2026/06/Laws-of-the-Game-2026_27.pdf" target="_blank" rel="noopener">2026/27</a></dd><p>The IFAB laws, as a PDF.</p></div><div><dt>Training</dt><dd>[NEXT SESSION]</dd><p>Fitness and analysis sessions from the Referees Department.</p></div></dl></section></div>';
    };
    el.addEventListener('click', function (e) {
      var a = e.target.closest('[data-rpa]'), d = e.target.closest('[data-rpd]');
      if (a) { if (a.dataset.v) ans[a.dataset.rpa] = a.dataset.v; else delete ans[a.dataset.rpa]; SV('fas-refappt', ans); draw(); }
      if (d) { if (off[d.dataset.rpd]) delete off[d.dataset.rpd]; else off[d.dataset.rpd] = 1; SV('fas-refoff', off); d.setAttribute('aria-pressed', !!off[d.dataset.rpd]); }
      if (e.target.id === 'rpNew') { rep = null; RF = { k: '', hs: 0, as: 0, ev: [], text: '', inj: '' }; draw(); }
      var nw = e.target.closest('[data-rpn]'), rx = e.target.closest('[data-rpx]');
      if (nw || rx) { rkeep(); if (nw && RF.ev.length < 30) RF.ev.push({ t: nw.dataset.rpn, side: 'home', n: '', m: '' }); if (rx) RF.ev.splice(+rx.dataset.rpx, 1); draw(); var fs = $('#match-report'); if (fs) fs.scrollIntoView(); if (nw) { var ins = $$('[data-rpe^="n:"]', el), li = ins[ins.length - 1]; if (li) li.focus(); } }
      if (e.target.id === 'rpOut') { SV('fas-ref-in', 0); draw(); scrollTo(0, 0); }
    });
    el.addEventListener('change', function (e) { if (e.target.id === 'rpM') { rkeep(); RF.k = e.target.value; RF.ev = []; draw(); var fs = $('#match-report'); if (fs) fs.scrollIntoView(); } });
    el.addEventListener('submit', function (e) {
      if (e.target.id === 'rpIn') { e.preventDefault(); if ($('#rpEm').value.trim().toLowerCase() !== 'referee@fas.org.sg' || $('#rpPw').value !== 'referee2026') { $('#rpIe').hidden = false; return; } SV('fas-ref-in', 1); draw(); scrollTo(0, 0); return; }
      if (e.target.id !== 'rpF') return; e.preventDefault();
      rkeep(); var k = RF.k, m = up.filter(function (x) { return key(x) === k; })[0], md = rmode(m), er = $('#rpE'), fail = function (t) { er.textContent = t; er.hidden = false; er.scrollIntoView({ block: 'center' }); };
      var ev = md === 'office' ? [] : RF.ev.filter(function (x) { return x.n; }), cnt = function (side) { return ev.filter(function (x) { return (x.t === 'goal' && x.side === side) || (x.t === 'og' && x.side !== side); }).length; }, reds = ev.filter(function (x) { return x.t === 'red'; }).length;
      if (md !== 'office' && RF.ev.some(function (x) { return !x.n; })) return fail('Each line needs a shirt number or a name. Remove the empty ones.');
      if (md === 'ref' && (cnt('home') !== RF.hs || cnt('away') !== RF.as)) return fail('The score says ' + RF.hs + '–' + RF.as + ' but the goals listed make it ' + cnt('home') + '–' + cnt('away') + '. Add each goal, or correct the score.');
      if (reds && !RF.text.trim()) return fail('A send-off needs a line on what happened.');
      rep = { ref: 'RR-' + m.date.slice(0, 4) + '-' + String(Date.now()).slice(-4), k: k, mode: md, match: m.h[1] + ' v ' + m.a[1], score: md === 'office' ? null : [RF.hs, RF.as], ev: ev.map(function (x) { return [x.t === 'og' ? 'goal' : x.t, x.side, x.n, x.m.replace(/[^0-9+]/g, ''), x.t === 'og' ? 1 : 0]; }), y: ev.filter(function (x) { return x.t === 'yellow'; }).length, r: reds, text: RF.text.trim().slice(0, 1200), inj: RF.inj.trim().slice(0, 600), by: vr ? vr.name : '', at: Date.now(), status: 'new' };
      sent.unshift(rep); SV('fas-refrep', sent); draw(); var s = $('#match-report'); if (s) s.scrollIntoView();
    });
    draw();
  }

  // ---- Follow a supporter (7 Dec): the supporter journey from FAS's strategy, walked through the mock in six steps ----
  // ---- My FAS (9 Dec): the supporter's account, in the order of the app's Me, Your card and Rewards screens.
  // The example supporter, the coupons and the quests are the app's (fas/app/level.js, rewards.js), copied here so the two
  // agree: 930 Points, a level every 200, 7 caps. It reads the app's stores: fas-coupons (issued from the admin),
  // fas-coupons-demo (used on this device), fas-predict (score picks). Nothing is agreed with any partner.
  function myPage() {
    var el = $('#pg'), LS = function (k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, SV = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, sure = false, buy = null, bt = 0, tab = 'mine';
    var FM = TOP.fanMember, CAPS = 7, PER = 200, TOTAL = 930, LEVEL = 1 + Math.floor(TOTAL / PER), INTO = TOTAL % PER, TOGO = PER - INTO, EXM = '2026-12-05', NX = FM.caps.filter(function (x) { return x[0] > CAPS; })[0];
    var ph = function (s) { return esc(s).replace(/\[[^\]]+\]/g, '<span class="fill">$&</span>'); }, low = function (s) { return s.charAt(0).toLowerCase() + s.slice(1); };
    var BUY = [['Member', 'S$40', 'a year', 'For supporters aged 16 and over'], ['Junior Member', 'S$15', 'a year', 'Under 16, held on a parent’s account']];
    var ACT = [['Mon 7 Dec', 'Opened the app', '', 10], ['Sat 5 Dec', 'Checked in at the ground', 'Jalan Besar Stadium', null, 1], ['Sat 5 Dec', 'Locked in a score', 'Singapore v Bangladesh', null], ['Fri 4 Dec', 'Said “I’m going”', 'Singapore v Bangladesh', null], ['Tue 1 Dec', 'Turned match alerts on', 'Lionesses', 15], ['Tue 1 Dec', 'Followed a team', 'Lionesses', 20]];
    var PART = { adidas: 'adidas.png', hudl: 'hudl.png', msig: 'msig.png', playback: 'playback.png', polar: 'polar.png', sportsg: 'sport-singapore.png', westpoint: 'westpoint.jpg' };
    var TINT = { msig: ['#1B1464', '#fff'], playback: ['#000', '#fff'], adidas: ['#000', '#fff'], hudl: ['#FF6400', '#1C1E29'], westpoint: ['#F7F7F7', '#1C1E29'], polar: ['#0375B7', '#fff'], sportsg: ['#fff', '#1C1E29'] };
    var HOLD = [
      { id: 'rw-msig', p: 'msig', w: 'home', lv: 2, t: '[OFFER]', cond: '[CONDITION]', use: 'code', expires: '2026-12-27' },
      { id: 'rw-playback', p: 'playback', w: 'home', lv: 3, t: '[OFFER]', cond: '[CONDITION]', use: 'code', expires: '2027-01-03' },
      { id: 'rw-draw', p: 'fas', w: 'any', lv: 8, t: 'Entry to the draw for a signed jersey', cond: 'One entry for each supporter', use: 'code', expires: '2027-03-31', terms: 'One entry for each supporter. The draw is made by FAS on [DATE].' },
      { id: 'rw-ticket', p: 'fas', w: 'online', lv: 3, t: '10% off one ticket', cond: 'One ticket to one home match', use: 'code', expires: '2026-12-27', terms: 'One ticket to one home match.' },
      { id: 'rw-adidas', p: 'adidas', w: 'online', lv: 6, t: '15% off the 26/27 jersey', cond: 'Online or in store', use: 'code', expires: '2027-01-31', terms: 'The 26/27 jersey, online or in store.' },
      { id: 'rw-hudl', p: 'hudl', w: 'online', lv: 4, t: '[OFFER]', cond: '[CONDITION]', use: 'code', expires: '2027-01-03', used: 1 },
      { id: 'rw-westpoint', p: 'westpoint', w: 'online', lv: 5, t: '[OFFER]', cond: '[CONDITION]', use: 'code', expires: '2027-01-31' },
      { id: 'rw-friend', p: 'fas', w: 'ground', lv: 5, t: 'Bring a friend: two tickets for one', cond: 'One home match', expires: '2027-03-31', terms: 'One home match of the Lions or the Lionesses. Subject to tickets being available.' },
      { id: 'rw-polar', p: 'polar', w: 'ground', lv: 2, t: '[OFFER]', cond: '[CONDITION]', expires: '2026-12-27' },
      { id: 'rw-sportsg', p: 'sportsg', w: 'ground', lv: 4, t: '[OFFER]', cond: 'Not a discount', expires: '2027-01-31', terms: 'Sport Singapore gives no discount. [WHAT IT GIVES]' },
      { id: 'rw-pitch', p: 'fas', w: 'ground', lv: 10, t: 'Pitchside for the warm-up', cond: 'One home match', expires: '2027-03-31', terms: 'One home match of the Lions or the Lionesses. [HOW MANY PLACES]' }];
    HOLD.forEach(function (c) { c.who = c.p === 'fas' ? 'FAS' : ((TOP.partners || []).filter(function (x) { return x[1] === PART[c.p]; })[0] || ['[PARTNER]'])[0]; c.src = 'Level ' + c.lv; });
    var QUESTS = [
      { t: 'Play the half-time quiz', d: 'At half time on matchday', pts: null, w: 'home' }, { t: 'Vote for player of the match', d: 'From the 75th minute', pts: 50, w: 'home' }, { t: 'Read the match report', d: 'After the final whistle', pts: null, w: 'home' },
      { t: 'Predict the score', d: 'Before kick-off', pts: null, w: 'home', done: 1 }, { t: 'Say “I’m going”', d: 'In your tickets', pts: null, w: 'home', done: 1 },
      { t: 'Follow a team', d: 'Five teams at most', pts: 20, w: 'home', done: 1, href: '#teams' }, { t: 'Turn match alerts on', d: 'For a team you follow', pts: 15, w: 'home', done: 1, href: '#alerts' },
      { t: 'Check in at the ground', d: 'Home matches, from two hours before kick-off', pts: null, w: 'ground', done: 1, cap: 1 }];
    var WHERE = { home: 'At home', online: 'Online', ground: 'At the ground', any: 'Anywhere' }, TABS = [['mine', 'My rewards'], ['coupons', 'Coupons'], ['quests', 'Quests']];
    var mem = function () { var m = LS('fas-mem', null); return m && m.tier ? m : null; }, tier = function () { var m = mem(); return m ? [m.tier, m.price + ' a year'] : ['Supporter', 'Free']; };
    var sgDay = function (d) { return new Intl.DateTimeFormat('en-CA', { timeZone: SGT }).format(d); }, dmy = function (iso) { var p = parts(new Date(iso + 'T12:00:00+08:00')); return p.day + ' ' + p.month + ' ' + p.year; };
    var all = function () {
      var T = tier()[0], L = LS('fas-coupons', []);
      L = (Array.isArray(L) ? L : []).filter(function (c) { return c && c.id && c.title && (c.who === 'level' ? +c.level <= LEVEL : c.who === 'tier' ? c.tier === T : c.who === 'match' ? c.matchInfo && c.matchInfo.date === EXM : false); })
        .map(function (c) { var m = c.matchInfo; return { id: String(c.id), live: 1, p: 'fas', lv: 0, w: c.use === 'scan' ? 'ground' : 'online', who: String(c.from || 'FAS'), t: String(c.title), gives: String(c.gives || ''), use: c.use === 'scan' ? 'scan' : 'code', expires: /^\d{4}-\d\d-\d\d$/.test(c.expires) ? c.expires : '',
          src: c.who === 'level' ? 'Level ' + (+c.level) : c.who === 'tier' ? String(c.tier) : 'Matchday', why: c.who === 'level' ? 'For reaching level ' + (+c.level) : c.who === 'tier' ? 'For ' + c.tier + 's' : 'For being at ' + m.label + ' v ' + m.opp, cond: String(c.gives || '') }; });
      return L.concat(HOLD);
    };
    var usedAt = function (c) { return LS('fas-coupons-demo', {})[c.id]; };
    var state = function (c) { return c.lv > LEVEL ? 'lock' : usedAt(c) || c.used ? 'used' : c.expires && c.expires < sgDay(now()) ? 'expired' : 'ready'; };
    var left = function (c) { if (!c.expires) return '[DATE]'; var d = Math.round((new Date(c.expires + 'T12:00:00+08:00') - new Date(sgDay(now()) + 'T12:00:00+08:00')) / 864e5); return d < 0 ? 'Ended' : d === 0 ? 'Ends today' : d === 1 ? '1 day left' : d < 14 ? d + ' days left' : d < 63 ? Math.floor(d / 7) + ' weeks left' : Math.floor(d / 30.4) + ' months left'; };
    var pill = function (c) { var s = state(c); return s === 'lock' ? 'Level ' + c.lv : s === 'used' ? 'Used' : s === 'expired' ? 'Ended' : left(c); };
    var logo = function (c) { return '<span class="my-lg">' + (PART[c.p] ? '<img src="assets/partners/' + PART[c.p] + '" alt="' + esc(c.who) + '">' : '<img class="f" src="assets/fas-crest.png" alt="FAS">') + '</span>'; };
    var nextUp = HOLD.filter(function (c) { return c.lv > LEVEL; }).sort(function (a, b) { return a.lv - b.lv; })[0];
    var ring = function (pc) { var r = 46, c = 2 * Math.PI * r; return '<svg class="my-ring" viewBox="0 0 104 104" aria-hidden="true"><circle cx="52" cy="52" r="' + r + '"/><circle class="on" cx="52" cy="52" r="' + r + '" stroke-dasharray="' + (c * pc).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 52 52)"/></svg>'; };

    // ---- your card: tier, caps, level, then what earned the Points ----
    var join = function () {
      var M = mem(), B = BUY[bt];
      return M ? '<p>Paid ' + esc(M.price) + ' on ' + esc(M.on) + '. It runs for a year; the receipt went to your email. <button class="linkbtn" id="memOff">Reset this demo</button></p>'
        : buy === 'pick' ? '<div class="my-pick">' + BUY.map(function (b, i) { return '<button data-bt="' + i + '" aria-pressed="' + (bt === i) + '"><b>' + b[0] + '</b><span>' + b[1] + ' ' + b[2] + '</span><small>' + b[3] + '</small></button>'; }).join('') + '</div><p class="my-go"><button class="btn navy sm" id="memNext">Continue ' + I.arrow + '</button><button class="linkbtn" id="memBack">Not now</button></p><p class="fine">S$40 and S$15 are prices we propose. FAS sets the price.</p>'
        : buy === 'pay' ? '<dl class="my-sum"><div><dt>' + B[0] + ', one year</dt><dd>' + B[1] + '</dd></div><div><dt>Renews</dt><dd>Only if you say so. We write before it ends.</dd></div><div><dt>Pay with</dt><dd>[PAYMENT METHODS: FAS’S PAYMENT PROVIDER]</dd></div></dl><p class="my-go"><button class="btn red sm" id="memPay">Pay ' + B[1] + '</button><button class="linkbtn" id="memBack">Back</button></p><p class="fine"><b>This is a mock.</b> No payment is taken and no card details are asked for.</p>'
        : '<p>Members buy tickets before the public sale and pay the member price.</p><p class="my-go"><button class="btn red sm" id="memBuy">Become a member · S$40 a year</button><a class="tlink" href="members.html">What each tier gets</a></p>';
    };
    var card = function () {
      var T = tier(), name = acct.name ? esc(acct.name) : '[NAME]';
      return '<div class="my-tc"><div class="myc tier' + (mem() ? ' m' : '') + '"><p class="k">Tier</p><p class="t"><img src="assets/fas-crest.png" alt="" width="36" height="36">' + esc(T[0]) + '<span>' + ph(T[1]) + '</span></p><p class="n">' + name + '</p><p class="no">No. [NUMBER]</p></div>' +
        '<div class="myc"><p class="k">Caps <span>for home matches attended</span></p><div class="ycp"><b>' + CAPS + '</b><p>' + (NX ? '<strong>' + (NX[0] - CAPS) + ' more to ' + esc(low(NX[1])) + '</strong>' + esc(NX[2]) : '') + '</p></div><ol aria-label="Caps milestones">' + FM.caps.map(function (x) { return '<li class="' + (x[0] <= CAPS ? 'got' : x === NX ? 'nxt' : '') + '"><i></i>' + x[0] + '</li>'; }).join('') + '</ol></div>' +
        '<div class="myc"><p class="k">Level <span>for taking part in the app</span></p><div class="ylv"><span class="r">' + ring(INTO / PER) + '<b>' + LEVEL + '</b></span><p><strong>' + INTO + ' of ' + PER + ' Points</strong>' + TOGO + ' Points to level ' + (LEVEL + 1) + (nextUp ? '<a href="#rewards">Level ' + nextUp.lv + ' unlocks ' + ph(nextUp.t) + '</a>' : '') + '</p></div></div></div>' +
        '<div class="my-join" id="myMem">' + join() + '</div>' +
        '<h3 class="my-h3">What earned your Points <span>Proposed values</span></h3><ol class="my-act">' + ACT.map(function (a) { return '<li><span><b>' + esc(a[1]) + '</b><small>' + a[0] + (a[2] ? ' · ' + esc(a[2]) : '') + '</small></span><em' + (a[3] == null ? ' class="tbd"' : '') + '>+' + (a[3] == null ? '[POINTS]' : a[3]) + (a[4] ? ' · 1 cap' : '') + '</em></li>'; }).join('') + '</ol>' +
        '<p class="pg-note">The card is an example. Membership, caps and levels are a proposal FAS has not approved; a check-in earns a cap as well as Points.</p>';
    };

    // ---- rewards: My rewards, Coupons, Quests ----
    var rwMine = function () {
      var C = all(), m = C.filter(function (c) { return state(c) === 'ready'; }), T = tier();
      return '<div class="my-pts"><p>Points</p><strong>' + TOTAL + '</strong><div class="my-bar"><i style="width:' + Math.round(INTO / PER * 100) + '%"></i></div><p class="l"><span>Level ' + LEVEL + '</span><span>' + TOGO + ' Points to level ' + (LEVEL + 1) + '</span></p></div>' +
        '<div class="my-3c"><a href="#your-card"><strong>' + LEVEL + '</strong><b>Level</b><small>From home or the ground</small></a><a href="#your-card"><strong>' + CAPS + '</strong><b>Caps</b><small>' + (NX ? (NX[0] - CAPS) + ' more to ' + esc(low(NX[1])) : 'For the stadium') + '</small></a><a href="#your-card"><strong><img src="assets/fas-crest.png" alt="" width="40" height="40"></strong><b>' + esc(T[0]) + '</b><small>' + ph(T[1]) + '</small></a></div>' +
        '<div class="my-sh"><h3>My coupons</h3><button class="tlink" data-tab="coupons">See all</button></div>' +
        (m.length ? '<ul class="my-cl">' + m.slice(0, 3).map(function (c) { return '<li><button data-c="' + esc(c.id) + '">' + logo(c) + '<span><b>' + ph(c.t) + '</b><small>' + WHERE[c.w] + ' · ' + esc(left(c)) + '</small></span>' + I.arrow + '</button></li>'; }).join('') + '</ul>' : '<p class="pg-note">No coupons yet. They come with each level.</p>');
    };
    var rwCoupons = function () {
      var C = all(), n = 0, tile = function (c) { var s = state(c), k = TINT[c.p] || (n++ % 2 ? ['#B8D8E8', '#0A0C4A'] : ['#161A78', '#fff']);
        return '<button class="my-t ' + s + '" style="--bg:' + k[0] + ';--fg:' + k[1] + '" data-c="' + esc(c.id) + '">' + logo(c) + '<b>' + ph(c.t) + '</b><span class="c">' + ph(c.cond) + '</span><span class="p">' + esc(pill(c)) + '</span></button>'; };
      var grid = function (h, sub, list) { return list.length ? '<h3 class="my-ag">' + h + '<span>' + sub + '</span></h3><div class="my-g">' + list.map(tile).join('') + '</div>' : ''; };
      return grid('From FAS', 'Sent to you', C.filter(function (c) { return c.live; })) + [['home', 'At home', 'A code to type in when you order'], ['online', 'Online', 'A code for the website'], ['ground', 'At the ground', 'Shown on your phone']].map(function (g) {
        return grid(g[1], g[2], C.filter(function (c) { return !c.live && (c.w === g[0] || (c.w === 'any' && g[0] === 'home')); })); }).join('');
    };
    var rwQuests = function () {
      var row = function (x) { var inner = '<i>' + (x.done ? I.tick : '') + '</i><span><b>' + esc(x.t) + '</b><small>' + WHERE[x.w] + ' · ' + esc(x.d) + '</small></span><em>' + (x.pts == null ? '<span class="fill">[POINTS]</span>' : '+' + x.pts) + (x.cap ? '<u>and a cap</u>' : '') + (x.href ? '' : '<s>In the app</s>') + '</em>';
        return '<li class="' + (x.done ? 'done' : 'todo') + '">' + (x.href ? '<a href="' + x.href + '">' + inner + '</a>' : '<div>' + inner + '</div>') + '</li>'; };
      var todo = QUESTS.filter(function (x) { return !x.done; }), done = QUESTS.filter(function (x) { return x.done; });
      return '<p class="lead">Quests earn Points, and Points raise your level. Seven of the eight can be done from home; checking in at the ground also earns a cap.</p><h3 class="my-ag">To do<span>' + todo.length + '</span></h3><ul class="my-q">' + todo.map(row).join('') + '</ul><h3 class="my-ag">Done<span>' + done.length + '</span></h3><ul class="my-q">' + done.map(row).join('') + '</ul><p class="pg-note">Points shown as figures are proposed values.</p>';
    };
    var rewards = function () {
      return '<div class="my-tabs" role="tablist" aria-label="Rewards">' + TABS.map(function (t) { return '<button role="tab" aria-selected="' + (t[0] === tab) + '" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div><div class="my-rwb">' + (tab === 'coupons' ? rwCoupons() : tab === 'quests' ? rwQuests() : rwMine()) + '</div>' +
        '<p class="pg-note">Example. Nothing here is agreed with any partner.' + (Object.keys(LS('fas-coupons-demo', {})).length ? ' <button class="linkbtn" id="rwReset">Start again</button>' : '') + '</p>';
    };
    var panel = function (c) {
      var s = state(c), code = c.use === 'code', lock = s === 'lock', away = lock ? (c.lv - LEVEL - 1) * PER + TOGO : 0;
      return '<button class="x" data-shut aria-label="Close">×</button>' + logo(c) + '<small>From ' + ph(c.who) + ' · ' + esc(c.src) + ' · ' + WHERE[c.w] + '</small><b>' + ph(c.t) + '</b>' +
        (c.live ? (c.gives ? '<p>' + ph(c.gives) + '</p>' : '') + '<p>' + esc(c.why) + '. One use.</p>' : '<p>' + ph(c.terms || '[TERMS]') + '</p>') + '<p class="e">' + (s === 'used' ? 'Used' : c.expires ? (s === 'expired' ? 'Ended ' : 'Ends ') + dmy(c.expires) : 'Ends [DATE]') + '</p>' +
        '<div class="cd">' + (lock ? '<b>Unlocks at level ' + c.lv + '</b><span>' + away + ' Points to go</span>' : '<span>' + (code ? 'Your code' : 'Show this at the ground') + '</span><b>' + (code ? '[CODE]' : '[QR]') + '</b>') + '</div>' +
        (lock ? '<p class="f">Points come from taking part, at home or at the ground. See Quests.</p>' : s === 'ready' ? '<button class="btn navy" data-use="' + esc(c.id) + '">Use now</button><p class="f">' + (code ? 'Type the code in when you order, then press Use now. A coupon is used once.' : 'Press Use now in front of the staff. A coupon is used once.') + '</p>' : '<p class="f">' + (s === 'used' ? 'It cannot be used again.' : 'This coupon ended before it was used.') + '</p>');
    };
    var predictions = function () {
      var P = LS('fas-predict', {}), L = TOP.matches.filter(function (m) { var p = P[ko(m).toISOString().slice(0, 10)]; return (m.team === 'lions' || m.team === 'lionesses') && p && p.length === 2; }).sort(function (a, b) { return ko(b) - ko(a); });
      return L.length ? '<ul class="rp-a my-fx">' + L.map(function (m) { var p = P[ko(m).toISOString().slice(0, 10)], s = m.score; return '<li><div class="rp-d"><b>' + day(ko(m)) + '</b><span>' + esc(m.label) + '</span></div><div class="rp-m"><b>' + esc(m.h[1]) + ' ' + (+p[0] || 0) + '–' + (+p[1] || 0) + ' ' + esc(m.a[1]) + '</b><span>' + (s ? 'Finished ' + esc(s[0]) + '–' + esc(s[1]) : 'Locked in. Not played yet.') + '</span></div><div class="rp-b"></div></li>'; }).join('') + '</ul>'
        : '<p class="lead">You have not locked in a score yet. Predictions open in the app before each national-team match.</p><p class="pg-note"><a class="tlink" href="app/">Open the app</a></p>';
    };

    var bind = function () {
      var on = function (id, f) { var b = $('#' + id); if (b) b.addEventListener('click', f); }, reC = function () { $('#myCard').innerHTML = card(); bind2(); }, reR = function () { $('#myRw').innerHTML = rewards(); bind2(); };
      var bind2 = function () {
        on('memBuy', function () { buy = 'pick'; reC(); }); on('memBack', function () { buy = buy === 'pay' ? 'pick' : null; reC(); }); on('memNext', function () { buy = 'pay'; reC(); });
        on('memPay', function () { var B = BUY[bt], p = parts(now()); SV('fas-mem', { tier: B[0], price: B[1], on: p.day + ' ' + p.month + ' ' + p.year }); buy = null; reC(); reR(); toast('You are a ' + B[0] + '. The receipt is on its way to your email.'); });
        on('memOff', function () { try { localStorage.removeItem('fas-mem'); } catch (e) {} reC(); reR(); });
        on('rwReset', function () { try { localStorage.removeItem('fas-coupons-demo'); } catch (e) {} reR(); });
        $$('[data-bt]', el).forEach(function (b) { b.onclick = function () { bt = +b.dataset.bt; reC(); }; });
        $$('#myRw [data-tab]').forEach(function (b) { b.onclick = function () { tab = b.dataset.tab; reR(); }; });
        $$('#myRw [data-c]').forEach(function (b) { b.onclick = function () { var c = all().filter(function (x) { return x.id === b.dataset.c; })[0], d = $('#cpD'); if (!c) return; d.innerHTML = panel(c); if (d.showModal) d.showModal(); else d.setAttribute('open', '');
          $('[data-shut]', d).onclick = function () { d.close(); }; var u = $('[data-use]', d); if (u) u.onclick = function () { var U = LS('fas-coupons-demo', {}); U[c.id] = Date.now(); SV('fas-coupons-demo', U); LOG('coupon', c.title || c.t || c.id); d.close(); reR(); toast('Used. A coupon is used once.'); }; }; });
      };
      bind2(); myPage.re = function () { if ($('#myRw')) reR(); };
    };
    // Messages: the emails the office sends from the dashboard (fas-mails) that this account asked for. Opening one and pressing its
    // button are noted in fas-mailstat {id: {open, click}}, which the dashboard's Sent table reads.
    var mkey = function () { var a = LS('fas-acct', {}), w = LS('fas-acct-who', {}), D = { hafiz: 'hafiz@example.com', navin: 'navin.nambiar@example.com' }; return D[a.who] || (a.who === 'me' && a.me && a.me.email ? String(a.me.email).toLowerCase() : /^\S+@\S+\.\S+$/.test(w.email || acct.email || '') ? String(w.email || acct.email).toLowerCase() : 'acct'); };
    var mine = function () { var L = LS('fas-mails', []), k = mkey(); return (Array.isArray(L) ? L : []).filter(function (m) { if (!m || !m.id || !acct.alerts.email) return false; if (String(m.team).slice(0, 2) === 'g:') return Array.isArray(m.keys) && m.keys.indexOf(k) >= 0; return acct.alerts[m.topic] && (m.team === 'all' || acct.teams.indexOf(m.team) >= 0); }); };
    var murl = function (u) { u = String(u || ''); return /^https:\/\/[^\s"'<>]+$/i.test(u) || /^[a-z0-9-]+\.html(#[\w-]*)?$/i.test(u) ? u : ''; };
    var msgs = function () { var L = mine(), ST = LS('fas-mailstat', {}); if (!L.length) return '<p class="pg-note t0">' + (acct.alerts.email ? 'No messages yet. News, ticket reminders and match alerts you asked for by email show here too.' : 'Email is switched off in your alerts, so FAS sends you nothing.') + '</p>';
      return L.map(function (m) { var st = ST[m.id] || {}; return '<details class="my-msg' + (st.open ? '' : ' new') + '" data-mid="' + esc(m.id) + '"><summary><b>' + esc(m.subj) + '</b><span>' + esc(m.day || '') + (st.open ? '' : ' · New') + '</span></summary><div><p>' + esc(m.body).replace(/\n/g, '<br>') + '</p>' + (m.btn && murl(m.url) ? '<p><a class="btn navy sm" data-mclick="' + esc(m.id) + '" href="' + esc(murl(m.url)) + '"' + (/^https:/i.test(m.url) ? ' target="_blank" rel="noopener"' : '') + '>' + esc(m.btn) + '</a></p>' : '') + '<small>Sent to your email as well. You get this because of the alerts you chose.</small></div></details>'; }).join(''); };
    var mnote = function (id, k) { var ST = LS('fas-mailstat', {}), mm = mine().filter(function (x) { return x.id === id; })[0], sj = mm ? mm.subj : ''; if (!ST[id]) ST[id] = {}; if (!ST[id].open) LOG('mopen', sj); if (k === 'click' && !ST[id].click) { LOG('mclick', sj); SRC('Email: ' + sj); } if (!ST[id].open) ST[id].open = Date.now(); if (k === 'click' && !ST[id].click) ST[id].click = Date.now(); SV('fas-mailstat', ST); };
    el.addEventListener('toggle', function (e) { var d = e.target; if (d.classList && d.classList.contains('my-msg') && d.open) { mnote(d.dataset.mid, 'open'); d.classList.remove('new'); var sp = $('summary span', d); if (sp) sp.textContent = sp.textContent.replace(' · New', ''); } }, true);
    el.addEventListener('click', function (e) { var a = e.target.closest('[data-mclick]'); if (a) mnote(a.dataset.mclick, 'click'); });
    addEventListener('storage', function (e) { if (e.key === 'fas-mails' && $('#myMsg')) $('#myMsg').innerHTML = msgs(); });
    var draw = function () {
      if (!acct.in) {
        el.innerHTML = '<div class="wrap rp my">' + pgHead('My FAS', 'Your account', 'Your card, your rewards, your teams and your alerts, in one place.') + '<div class="ap-done" style="margin-top:28px"><p class="big">Sign in to see your card, your caps and your level.</p><p style="margin-top:22px"><button class="btn navy" id="myNew">Create account</button><button class="btn line" id="myIn">Sign in</button></p></div></div>';
        $('#myIn').addEventListener('click', function () { acct.step = 1; acct.mode = 'in'; sheet('sheetAcct'); }); $('#myNew').addEventListener('click', function () { acct.step = 1; acct.mode = 'create'; sheet('sheetAcct'); }); return;
      }
      var A = LS('fas-apps', []);
      el.innerHTML = '<div class="wrap rp my">' + pgHead('My FAS', 'Your account', acct.teams.length ? 'Following ' + esc(listNames()) + '.' : 'No team followed yet. Choose yours below.', ['Your card', 'Messages', 'Rewards', 'Teams', 'Alerts', 'Predictions', 'More', 'Details']) +
        '<div class="rp-me"><span class="av">' + esc(acct.initial.toUpperCase()) + '</span><div><b>' + (acct.name ? esc(acct.name) : '[NAME]') + '</b><span>' + esc(acct.email || '[EMAIL]') + '</span></div><em>Signed in</em></div>' +
        '<section id="your-card"><h2>Your card</h2><div id="myCard">' + card() + '</div></section>' +
        '<section id="messages"><h2>Messages</h2><div id="myMsg">' + msgs() + '</div></section>' +
        '<section id="rewards"><h2>Rewards</h2><div id="myRw">' + rewards() + '</div><dialog id="cpD" class="my-d"></dialog></section>' +
        '<section id="teams"><h2>Teams you follow</h2><div class="my-tm">' + teamChips() + '</div></section>' +
        '<section id="alerts"><h2>Alerts</h2><p class="lead">' + (acct.teams.length ? 'For ' + esc(listNames()) + '.' : 'For the teams you follow.') + '</p><div class="my-al1">' + alertTogs() + chanTogs() + '</div></section>' +
        '<section id="predictions"><h2>Predictions</h2>' + predictions() + '</section>' +
        '<section id="more"><h2>More on this account</h2><dl class="pg-facts my-3"><div><dt>Courses</dt><dd>' + (A.length ? A.length + (A.length === 1 ? ' application' : ' applications') : 'No applications yet') + '</dd>' + (A.length ? A.slice(0, 3).map(function (r) { return '<p><b>' + esc(r.courseT || 'Course') + '</b><br>' + esc(r.ref || '') + ' · Received</p>'; }).join('') : '<p>Coaching and referee courses you apply for show here, with their status.</p>') + '<p><a class="tlink" href="courses.html">Courses and dates</a></p></div>' +
          '<div><dt>Referees</dt><dd>Referee portal</dd><p>For referees registered with FAS, the same sign-in opens appointments, availability and match reports.</p><p><a class="tlink" href="refportal.html">Open the portal</a></p></div>' +
          '<div><dt>The app</dt><dd>The same account</dd><p>Sign in to the FAS app with the same email. Your card, Points and coupons are there too.</p><p><a class="tlink" href="app/">Open the app</a></p></div></dl></section>' +
        '<section id="details"><h2>Your details</h2><dl class="pg-facts my-3"><div><dt>Email</dt><dd>' + esc(acct.email || '[EMAIL]') + '</dd><p><button class="tlink" id="myMail">Change email</button></p></div><div><dt>Signing in</dt><dd>Email and password</dd><p>The same on the website and in the app.</p><p><button class="tlink" id="myPass">Change password</button></p></div><div><dt>Your data</dt><dd>Yours to take or delete</dd><p>FAS keeps your name, your email, the teams you follow and your alert choices. [PRIVACY WORDING: FAS]</p><p><button class="tlink" id="myData">Download my data</button></p></div></dl>' +
        '<div class="my-end"><button class="btn line sm" id="myOut">Sign out</button><button class="linkbtn" id="myDel">' + (sure ? 'Yes, delete my account and everything in it' : 'Delete my account') + '</button></div><p class="fine"><b>This is a mock.</b> Your choices stay in this browser and go nowhere.</p></section></div>';
      jump(el); bind();
      $$('[data-team]', el).forEach(function (b) { b.addEventListener('click', function () { var id = b.dataset.team, i = acct.teams.indexOf(id); if (i >= 0) acct.teams.splice(i, 1); else acct.teams.push(id); save(); draw(); }); });
      $$('[data-alert]', el).forEach(function (b) { b.addEventListener('click', function () { var id = b.dataset.alert; acct.alerts[id] = !acct.alerts[id]; b.setAttribute('aria-pressed', acct.alerts[id]); save(); }); });
      $('#myMail').addEventListener('click', function () { toast('In the live site: type the new address, then confirm it from a link sent there.'); });
      $('#myPass').addEventListener('click', function () { toast('In the live site: type your current password, then the new one.'); });
      $('#myData').addEventListener('click', function () { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ name: acct.name || null, email: acct.email || null, follows: acct.teams, alerts: acct.alerts }, null, 2)], { type: 'application/json' })); a.download = 'my-fas-data.json'; a.click(); toast('Saved: everything this account holds, in one file.'); });
      $('#myOut').addEventListener('click', function () { acct.in = false; acct.step = 1; save(); location.href = 'home.html'; });
      $('#myDel').addEventListener('click', function () { if (!sure) { sure = true; draw(); return; } try { localStorage.removeItem('fas-acct'); localStorage.removeItem('fas-mem'); localStorage.removeItem('fas-acct-who'); sessionStorage.removeItem('fas-email'); sessionStorage.removeItem('fas-name'); } catch (e) {} location.href = 'home.html'; });
    };
    draw();
    if (!myPage.live) { myPage.live = 1; addEventListener('storage', function (e) { if ((e.key === 'fas-coupons' || e.key === 'fas-coupons-demo') && myPage.re) myPage.re(); }); }
  }
  document.addEventListener('click', function (e) { var a = e.target.closest('a[href^="story.html"]'); if (a) a.removeAttribute('target'); }, true);   // our own stories open in the same tab
  // ---- alerts sent from the dashboard (fas-alerts): the newest one this visitor has not seen shows once, as the toast.
  // A team's alert shows only to a supporter who follows that team; scheduled ones wait for their time. ----
  function ownAlert() { try { var L = JSON.parse(localStorage.getItem('fas-alerts')) || [], seen = +localStorage.getItem('fas-alerts-web') || 0, n = Date.now();
    var a = (Array.isArray(L) ? L : []).filter(function (x) { return x && x.title && +x.at <= n && +x.at > seen && n - x.at < 864e5 && (x.aud === 'all' || !x.aud || (acct.in && acct.teams.indexOf(x.aud) >= 0)); }).sort(function (x, y) { return y.at - x.at; })[0];
    if (a) { LOG('alert', a.title); SRC('Alert: ' + a.title); localStorage.setItem('fas-alerts-web', a.at); toast(a.title + (a.body ? ' · ' + a.body : '')); } } catch (e) {} }
  setTimeout(ownAlert, 1200); addEventListener('storage', function (e) { if (e.key === 'fas-alerts') ownAlert(); });
  // ---- a story or post from the dashboard: the headline, then its words and photographs in the order the office set ----
  function storyPage() {
    var el = $('#pg'), id = q.get('id'), p = OWN.filter(function (x) { return x.id === id; })[0];
    if (!p) { el.innerHTML = '<div class="wrap">' + pgHead('<a href="news.html">News</a>', 'This story is not here', 'It may have been removed, or it was written in another browser. In the live system stories are kept on the server.') + '<p style="margin-top:24px"><a class="btn navy" href="news.html">All news ' + I.arrow + '</a></p></div>'; return; }
    var B = Array.isArray(p.blocks) ? p.blocks.slice() : [['img', p.img, ''], ['p', p.t]], lead = B[0] && B[0][0] === 'img' ? B.shift() : null, cat = TOP.cats[p.cat] ? p.cat : 'fas';
    var words = B.filter(function (b) { return b[0] === 'p'; }).map(function (b) { return b[1]; }).join(' ').split(/\s+/).length;
    el.innerHTML = '<article class="art st"><p class="crumb"><a href="home.html">Home</a> / <a href="news.html">News</a> / <a href="news.html?cat=' + cat + '">' + esc(TOP.cats[cat]) + '</a></p>' +
      (p.blocks ? '<h1>' + esc(p.t) + '</h1>' : '') + '<div class="ameta"><span>' + day(at(p.at.slice(0, 10))) + '</span>' + (p.blocks ? '<span>' + Math.max(1, Math.round(words / 220)) + ' min read</span>' : '') + '</div>' +
      (lead ? '<figure class="lead"><img src="' + esc(lead[1]) + '" alt="">' + (lead[2] ? '<figcaption>' + esc(lead[2]) + '</figcaption>' : '') + '</figure>' : '') +
      '<div class="abody"><div class="prose">' + B.map(function (b) { return b[0] === 'img' && /^data:image\//.test(b[1]) ? '<figure><img src="' + esc(b[1]) + '" alt="" loading="lazy">' + (b[2] ? '<figcaption>' + esc(b[2]) + '</figcaption>' : '') + '</figure>' : b[0] === 'p' ? '<p>' + esc(b[1]) + '</p>' : ''; }).join('') +
      '<p class="tags"><a href="news.html?cat=' + cat + '">' + esc(TOP.cats[cat]) + '</a><a href="news.html">All news</a></p></div></div></article>';
  }
  var TOUR = [
    ['One sign-up', 'A supporter signs up once, picks the Lions and turns on ticket alerts. The same account works for tickets, the shop and the app.', 'home.html#join', 0, 1],
    ['Tickets are on sale', 'The alert opens the match. Seats are bought on Ticketek, and the account remembers which match.', 'tickets.html', 1, 1],
    ['Match week', 'The home page turns to the match: kick-off, gates, how to get there and where to park.', 'home.html#matchday', 1, 1],
    ['At the ground', 'The quiz runs on the big screen before kick-off. During the match the control room reaches every phone, and a supporter can report a problem from their seat.', 'report.html', 1, 1, 1],
    ['Full time', 'Five questions, under a minute, sent at the final whistle.', 'survey.html', 1, 0],
    ['The next day', 'The home page leads with their team: the report, the highlights and the next match.', 'home.html', 1, 0]];
  function tourGo(i) {
    try {
      if (i == null || i < 0 || i >= TOUR.length) { localStorage.removeItem('fas-tour'); localStorage.removeItem('fas-at'); location.href = 'home.html'; return; }
      var s = TOUR[i]; localStorage.setItem('fas-tour', String(i)); acct.in = !!s[3]; save();
      if (s[4]) localStorage.setItem('fas-at', '2026-12-04T12:00'); else localStorage.removeItem('fas-at');
      var file = location.pathname.split('/').pop() || 'home.html'; location.href = s[2]; if (s[2].split('#')[0] === file) location.reload();
    } catch (e) {}
  }
  function tour() {
    var i = null; try { i = localStorage.getItem('fas-tour'); } catch (e) {} if (i == null || !TOUR[+i]) return; i = +i; var s = TOUR[i];
    var el = document.createElement('div'); el.id = 'tour'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Supporter journey');
    el.innerHTML = '<div class="tr-h"><span>Supporter journey</span><span class="tr-n">' + TOUR.map(function (x, j) { return '<i class="' + (j <= i ? 'on' : '') + '"></i>'; }).join('') + '</span><button id="trX" aria-label="End the journey">×</button></div><b>' + (i + 1) + '. ' + s[0] + '</b><p>' + s[1] + '</p>' +
      '<div class="tr-b">' + (s[5] ? '<a class="tr-l" href="quiz.html" target="_blank" rel="noopener">Open the quiz</a><button class="tr-l" id="trA">Show an advisory</button>' : '') + '<span></span>' + (i ? '<button class="tr-k" id="trP">Back</button>' : '') + '<button class="tr-g" id="trN">' + (i === TOUR.length - 1 ? 'Finish' : 'Next') + '</button></div>';
    document.body.appendChild(el);
    $('#trX').onclick = function () { tourGo(null); }; $('#trN').onclick = function () { tourGo(i + 1); }; if (i) $('#trP').onclick = function () { tourGo(i - 1); };
    if (s[5]) $('#trA').onclick = function () { if (window.FASLIVE) FASLIVE.advisory({ id: 'tour', text: 'Heavy rain: kick-off is delayed by 30 minutes. Please stay under cover.', at: Date.now() }); };
  }
  document.addEventListener('click', function (e) { if (e.target.id !== 'mkTour') return; e.preventDefault(); tourGo(0); });

  function mockbar() {
    $('#mockbar').innerHTML = '<span class="l">Mock</span>' + [['', 'Home', 'home.html'], ['article', 'Article', 'article.html'], ['tickets', 'Tickets', 'tickets.html'], ['news', 'News', 'news.html'], ['lions', 'Team', 'lions.html'], ['shop', 'Shop', 'shop.html'], ['sfl1', 'Competition', 'sfl1.html'], ['referees', 'Referees', 'referees.html'], ['refportal', 'Ref portal', 'refportal.html'], ['my', 'My FAS', 'my.html'], ['coaching', 'Coaching', 'coaching.html'], ['courses', 'Dates', 'courses.html'], ['apply', 'Form', 'apply.html'], ['members', 'Membership', 'members.html'], ['membership', 'Clubs', 'membership.html'], ['documents', 'Docs', 'documents.html'], ['quiz', 'Quiz', 'quiz.html?screen'], ['admin', 'Admin', 'admin.html']].map(function (p) { return p[0] === PG ? '<b class="nm">' + p[1] + '</b>' : '<a class="nm" href="' + p[2] + '">' + p[1] + '</a>'; }).join('') + '<span class="sep"></span><a class="nm" href="#" id="mkAt">' + (pin ? 'Match week: back to today' : 'Match week') + '</a><span class="sep"></span><a class="nm" href="#" id="mkTour">Follow a supporter</a><span class="sep"></span><button class="si" id="siBtn" aria-pressed="' + acct.in + '"><span class="sw"></span>Signed in</button>';
    $$('#mockbar .ob').forEach(function (b) { b.addEventListener('click', function () { localStorage.setItem('fas-' + b.dataset.k, b.dataset.v); var u = new URL(location.href); u.searchParams.set(b.dataset.k, b.dataset.v); location.href = u; }); });
    $('#siBtn').addEventListener('click', function () {
      acct.in = !acct.in; if (acct.in && !acct.teams.length) acct.teams = ['lionesses', 'lions'];
      acct.step = 1; save(); refresh(); if (openId === 'sheetAcct') acctView();
      toast(acct.in ? 'Signed in: following ' + listNames() + '.' : 'Signed out.');
    });
  }
  function refresh() { signed(); mockbar(); join(); if (ART) { inner(); return; } stage(); strip(); news(); matchday(); teams(); comps(); }
  var tt;
  function toast(m) { var t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('on'); }, 3600); }

  // ---- go -------------------------------------------------------------------------------------------------------
  header(); mockbar(); tour();
  if (ART) { inner(); join(); foot(); footMore(); } else { stage(); strip(); page(); }
  addEventListener('resize', measure);
  document.addEventListener('visibilitychange', function () { if (!openId) hold(document.hidden); });
  document.addEventListener('keydown', function (e) { if (e.target.closest('input')) return; if (e.key === 'ArrowRight') go(cur + 1); if (e.key === 'ArrowLeft') go(cur - 1); });
})();
