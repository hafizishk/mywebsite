/* FAS supporters' app: the two example supporters for the demonstration (Hafiz, 8 December).
   Navin holds the Supporter tier at level 5, to show what a Supporter is missing; Hafiz holds the paid Member tier (Hafiz, 8 December).
   The one in use is kept in fas-acct.who; ?who=hafiz or ?who=navin sets it; a [data-who-switch] control swaps them.
   Loaded first on every screen, so the initial in the round button follows on all of them. */
window.FASwho = (function () {
  'use strict';
  var P = { hafiz: { id: 'hafiz', name: 'Hafiz', first: 'Hafiz', email: 'hafiz@example.com', initial: 'H', tier: 1, caps: 5, pts: 870, no: '004512' },
            navin: { id: 'navin', name: 'Navin Nambiar', first: 'Navin', email: 'navin.nambiar@example.com', initial: 'N', tier: 0, caps: 7, pts: 1470, no: '018207' } };
  function read() { try { var a = JSON.parse(localStorage.getItem('fas-acct')); return a && typeof a === 'object' ? a : {}; } catch (e) { return {}; } }
  function keep(id) { var a = read(); a.who = id; a.initial = P[id].initial; try { localStorage.setItem('fas-acct', JSON.stringify(a)); } catch (e) {} }
  var a = read(), q = new URLSearchParams(location.search).get('who');
  // someone who signed up in the join flow (join.js): their own name and email, kept in fas-acct.me
  if (a.me && a.me.name) P.me = { id: 'me', name: String(a.me.name), first: String(a.me.name).split(' ')[0], email: String(a.me.email || ''), initial: String(a.me.name).charAt(0).toUpperCase(), tier: +a.me.tier || 0, caps: 0, pts: 0, no: '031946' };
  var id = P[q] ? q : P[a.who] ? a.who : 'navin';
  if (a.who !== id || a.initial !== P[id].initial) keep(id);
  var w = P[id]; w.other = P[id === 'navin' ? 'hafiz' : 'navin'];
  w.signup = function (name, email) { var x = read(); x.me = { name: name, email: email, tier: 0 }; x.who = 'me'; x.in = true; x.initial = String(name).charAt(0).toUpperCase(); try { localStorage.setItem('fas-acct', JSON.stringify(x)); } catch (e) {} };
  w.enter = function (pid) { var x = read(); x.who = pid; x.in = true; x.initial = P[pid].initial; try { localStorage.setItem('fas-acct', JSON.stringify(x)); } catch (e) {} };
  // a membership bought in the join flow (join.js) lasts for this visit only, so the demonstration starts again next time
  function held() { try { var t = JSON.parse(sessionStorage.getItem('fas-tier')); return t && typeof t === 'object' ? t : {}; } catch (e) { return {}; } }
  w.base = w.tier; if (held()[id] != null) w.tier = +held()[id];
  // a Supporter's screens carry no gold except on the ways to join: app.css reads this class
  document.documentElement.classList.toggle('t-sup', !w.tier);
  w.join = function (t, pid) { pid = pid || id; if (pid === 'me') { var x = read(); if (x.me) { x.me.tier = t; try { localStorage.setItem('fas-acct', JSON.stringify(x)); } catch (e) {} } w.tier = t; return; } var h = held(); h[pid] = t; try { sessionStorage.setItem('fas-tier', JSON.stringify(h)); } catch (e) {} w.tier = t; };
  // the other cards bought in the join flow (a Junior Member, or a Family's second adult and two juniors): this visit only, as the tier
  function fams() { try { var t = JSON.parse(sessionStorage.getItem('fas-fam')); return t && typeof t === 'object' ? t : {}; } catch (e) { return {}; } }
  w.fam = function (pid) { var f = fams()[pid || id] || {}; return { jr: Math.min(4, +f.jr || 0), ad: f.ad ? 1 : 0 }; };
  w.addFam = function (pid, jr, ad) { var all = fams(), f = w.fam(pid); f.jr = Math.min(4, f.jr + (jr || 0)); if (ad) f.ad = 1; all[pid || id] = f; try { sessionStorage.setItem('fas-fam', JSON.stringify(all)); } catch (e) {} };
  // the figures FAS has yet to set, filled with examples so the screens read whole (Hafiz, 8 December: mock the placeholders).
  // They are Stackform's, not FAS's; home-data.js keeps the brackets, and the website shows those.
  var MOCK = { '[HOW MANY DAYS BEFORE]': 'Three days before', '[DISCOUNT]': '', '[CONTENTS]': 'A scarf and a pin badge', '[FAS TO CONFIRM]': '' };
  w.mock = function (M) { if (M && M.rows && !M.mocked) { M.mocked = 1; var d = 0; M.rows.forEach(function (r) { if (r[2] === '[DISCOUNT]') r[2] = d++ ? '10% off' : '20% off'; else if (r[2] in MOCK) r[2] = MOCK[r[2]]; }); } return M; };
  w.swap = function () { keep(w.other.id); var u = new URL(location.href); u.searchParams.delete('who'); location.replace(u.href); };
  w.set = function (id) { if (P[id]) keep(id); };
  // installing: the manifest and the (empty) service worker a phone needs before it offers the app; FASwho.install() asks, where the phone allows
  w.app = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true || /FASApp/.test(navigator.userAgent);
  (function () {
    var sb = document.createElement('style'); sb.textContent = 'html,body{scrollbar-width:none}::-webkit-scrollbar{width:0;height:0;display:none}'; document.head.appendChild(sb); // no scrollbar inside the laptop's phone frame
    if (!/onboard\.html|desktop\.html/.test(location.pathname)) { var nf = document.createElement('script'); nf.src = 'notify.js'; document.head.appendChild(nf); }   // alerts from the dashboard, on every screen
    var l = document.createElement('link'); l.rel = 'manifest'; l.href = 'manifest.json'; document.head.appendChild(l);
    var i = document.createElement('link'); i.rel = 'apple-touch-icon'; i.href = '../assets/app/icon-192.png'; document.head.appendChild(i);
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(function () {});
    var ask = null;
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); ask = e; document.documentElement.classList.add('can-install'); });
    window.addEventListener('appinstalled', function () { ask = null; document.documentElement.classList.remove('can-install'); });
    w.install = function () { if (!ask) return false; ask.prompt(); ask = null; document.documentElement.classList.remove('can-install'); return true; };
  })();
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-who-switch]')) { e.preventDefault(); w.swap(); } });
  document.addEventListener('DOMContentLoaded', function () {
    [].forEach.call(document.querySelectorAll('[data-who-email]'), function (el) { el.textContent = w.email; });
    [].forEach.call(document.querySelectorAll('[data-who-other]'), function (el) { el.textContent = w.other.name; });
  });
  return w;
})();

/* On a laptop there is no finger: press and drag with the mouse moves the screen, up and down and along the rows. */
(function () {
  if (!window.matchMedia || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  var d = null, stop = false;
  function scroller(el, ax) {
    for (; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
      var s = getComputedStyle(el), o = ax === 'x' ? s.overflowX : s.overflowY;
      if ((o === 'auto' || o === 'scroll') && (ax === 'x' ? el.scrollWidth > el.clientWidth + 1 : el.scrollHeight > el.clientHeight + 1)) return el;
    }
    return null;
  }
  document.addEventListener('mousedown', function (e) {
    if (e.button || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    d = { x: e.clientX, y: e.clientY, sx: scroller(e.target, 'x'), sy: scroller(e.target, 'y'), on: false, ax: '' };
  }, true);
  document.addEventListener('mousemove', function (e) {
    if (!d) return;
    if (!(e.buttons & 1)) { end(); return; }
    var dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.on) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      d.on = true; d.ax = d.sx && Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (d.ax === 'x') { d.snap = d.sx.style.scrollSnapType; d.sx.style.scrollSnapType = 'none'; }
      document.documentElement.style.userSelect = 'none';
    }
    e.preventDefault();
    if (d.ax === 'x') d.sx.scrollLeft -= dx; else if (d.sy) d.sy.scrollTop -= dy; else window.scrollBy(0, -dy);
    d.x = e.clientX; d.y = e.clientY;
  }, true);
  function end() {
    if (!d) return;
    if (d.on) { stop = true; setTimeout(function () { stop = false; }, 0); if (d.ax === 'x') d.sx.style.scrollSnapType = d.snap || ''; document.documentElement.style.userSelect = ''; }
    d = null;
  }
  document.addEventListener('mouseup', end, true);
  document.addEventListener('click', function (e) { if (stop) { e.preventDefault(); e.stopPropagation(); } }, true);
  document.addEventListener('dragstart', function (e) { if (d) e.preventDefault(); }, true);
})();

/* The round account button, on every screen: a ring for the level (how far to the next one) and the level's number,
   after the SPL app's Me button (Hafiz, 8 December). A Member's ring and number are gold; a Supporter's are white.
   The figures are the profile's own (caps and Points, above), as level.js. */
(function () {
  var W = window.FASwho, LV = 1 + Math.floor((W.pts || 0) / 300), INTO = ((W.pts || 0) % 300) / 300, R = 24, C = 2 * Math.PI * R;
  var st = document.createElement('style');
  st.textContent = '.lvr{position:relative;overflow:visible!important;margin-left:6px;box-shadow:none!important}' +
    '.lvr>svg.lvr-r{position:absolute;left:50%;top:50%;width:56px;height:56px;margin:-28px 0 0 -28px;z-index:-1;transform:rotate(-90deg);pointer-events:none}' +
    '.lvr>b.lvr-n{position:absolute;right:-7px;bottom:-6px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;display:grid;place-items:center;font:700 12px/1 Head,"Helvetica Neue",Arial,sans-serif;letter-spacing:0;background:#fff;color:#0A0C4A;box-shadow:0 0 0 2px #0A0C4A}' +
    '.lvr.mem>b.lvr-n{background:#E2BD63}.lvr{isolation:isolate}';
  document.head.appendChild(st);
  function dress() {
    // the account button opens the card at once (Hafiz, 8 December); teams and the account's rows are in Settings
    [].forEach.call(document.querySelectorAll('a.me[href^="me.html"]'), function (a) { a.setAttribute('href', a.getAttribute('href').replace(/^me\.html/, 'card.html')); });
    [].forEach.call(document.querySelectorAll('a.rb.me:not(.lvr),a.rl-rb.me:not(.lvr)'), function (a) {
      var mem = W.tier > 0, col = mem ? '#E2BD63' : '#fff';
      a.classList.add('lvr'); if (mem) a.classList.add('mem');
      a.setAttribute('aria-label', 'Your account, ' + (mem ? 'Member' : 'Supporter') + ', level ' + LV);
      a.insertAdjacentHTML('beforeend', '<svg class="lvr-r" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="24.5" style="fill:none;stroke:#0A0C4A;stroke-width:7"/><circle cx="28" cy="28" r="' + R + '" style="fill:none;stroke:rgba(255,255,255,.22);stroke-width:3"/>' +
        '<circle cx="28" cy="28" r="' + R + '" style="fill:none;stroke:' + col + ';stroke-width:3;stroke-linecap:round;stroke-dasharray:' + (C * INTO).toFixed(1) + ' ' + C.toFixed(1) + '"/></svg><b class="lvr-n">' + LV + '</b>');
    });
  }
  document.addEventListener('DOMContentLoaded', function () { dress(); new MutationObserver(dress).observe(document.body, { childList: true, subtree: true }); });
})();
