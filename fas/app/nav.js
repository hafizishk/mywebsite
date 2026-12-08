/* FAS supporters' app: getting about, on every screen (loaded last).
   1. The phone's back swipe closes whatever is open over the screen (a story, a post, a player, a product, a ticket sheet,
      a website panel) instead of leaving the screen or the app.
   2. A link never drops the supporter onto the website with no way back: a website page that has an app screen opens that
      screen; any other website page opens in a panel with a close button; another site opens outside the app. */
(function () {
  'use strict';
  var IDS = ['po', 'rd', 'ex', 'sheet', 'pl', 'pd', 'web'], pushed = 0, skip = 0;
  var el = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  // ---- the website panel ----
  var css = document.createElement('style');
  css.textContent = '#web{position:fixed;z-index:90;inset:0;display:flex;flex-direction:column;background:#06072E}' +
    '#web[hidden]{display:none}' +
    '#web header{flex:none;display:flex;align-items:center;gap:12px;padding:calc(10px + env(safe-area-inset-top)) 14px 10px;background:#0A0C4A;color:#fff}' +
    '#web button{flex:none;display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.12);color:#fff;cursor:pointer}' +
    '#web button svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}' +
    '#web b{flex:1;min-width:0;font:600 15px/1.2 system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#web iframe{flex:1;width:100%;border:0;background:#fff}';
  document.head.appendChild(css);
  var web = document.createElement('div'); web.id = 'web'; web.hidden = true; document.body.appendChild(web);
  var last = null;
  function openWeb(u, a) {
    last = a || null;
    web.innerHTML = '<header><button type="button" aria-label="Close">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><b>The FAS website</b></header>' +
      '<iframe src="' + esc(u.href) + '" title="The FAS website"></iframe>';
    web.hidden = false; web.querySelector('button').focus();
  }
  function shutWeb() { if (web.hidden) return false; web.hidden = true; web.innerHTML = ''; if (last && last.focus) last.focus(); return true; }
  web.addEventListener('click', function (e) { if (e.target.closest('button')) shutWeb(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && shutWeb()) e.stopImmediatePropagation(); }, true);

  // ---- links ----
  var SCREEN = { 'home.html': 'index.html', 'index.html': 'index.html', 'tickets.html': 'tickets.html', 'shop.html': 'shop.html', 'members.html': 'me.html' };
  function keep() { var q = new URLSearchParams(location.search), k = new URLSearchParams(); ['look', 'in', 'at'].forEach(function (n) { if (q.has(n)) k.set(n, q.get(n)); }); k = k.toString(); return k ? '?' + k : ''; }
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var a = e.target.closest && e.target.closest('a[href]'), u; if (!a || web.contains(a)) return;
    try { u = new URL(a.getAttribute('href'), location.href); } catch (x) { return; }
    if (!/^https?:$/.test(u.protocol)) return;
    if (u.origin !== location.origin) { a.target = '_blank'; a.rel = 'noopener'; return; }   // another site: outside the app
    if (/\/app\/[^/]*$/.test(u.pathname)) return;                                            // one of the app's own screens
    e.preventDefault();
    var page = u.pathname.split('/').pop(), here = location.pathname.split('/').pop() || 'index.html', to = SCREEN[page];
    if (to && to !== here && !a.hasAttribute('data-web')) location.href = to + keep(); else openWeb(u, a);
  });

  // ---- the back swipe ----
  function open() { return IDS.filter(function (id) { var x = el(id); return x && !x.hidden; }).length; }
  function sync() {
    var n = open();
    while (pushed < n) { pushed++; history.pushState({ fasOver: pushed }, ''); }
    if (pushed > n) { var d = pushed - n; pushed = n; skip++; history.go(-d); }
  }
  window.addEventListener('popstate', function () {
    if (skip) { skip--; return; }
    if (!pushed) return;
    pushed--;
    if (shutWeb()) { setTimeout(sync, 0); return; }
    // a story opened from the All news list goes back to the list first
    var list = document.querySelector('#rd:not([hidden]) .st-x[data-list]'), ex = el('ex');
    if (list && (!ex || ex.hidden)) list.click();
    else document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    setTimeout(sync, 0);
  });
  var mo = new MutationObserver(sync);
  IDS.forEach(function (id) { var x = el(id); if (x) mo.observe(x, { attributes: true, attributeFilter: ['hidden'] }); });
  sync();
})();
// the alert banner (push.js): what the dashboard sends drops in at the top of every screen that has the bar
(function () { if (window.FASPush || document.querySelector('script[src^="push.js"]')) return; var s = document.createElement('script'); s.src = 'push.js'; document.body.appendChild(s); })();
