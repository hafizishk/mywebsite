/* FAS: notifications in the app. An alert the office sends from the dashboard's Alerts page arrives here over the live link
   (../fas-live.js) while the app is open: a banner drops from the top of whichever screen is showing, the phone buzzes, and
   the alert is kept (fas-alerts) so the Alerts screen lists it. With the phone's permission it also shows as a system
   notification when the app is in the background. An app that was closed asks, on opening, for the last day's alerts.
   Alerts with the app fully closed need the server and the phone builds. Loaded by who.js on every screen. */
(function () {
  'use strict';
  if (window.top !== window && /desktop\.html/.test(document.referrer || '')) { /* inside the laptop frame: still shows */ }
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  var CSS = '#fasN{position:fixed;z-index:9998;left:50%;top:calc(10px + env(safe-area-inset-top,0px));width:min(calc(100% - 20px),410px);transform:translate(-50%,-160%);transition:transform .42s cubic-bezier(.2,.8,.2,1);' +
    'display:flex;gap:12px;align-items:flex-start;padding:13px 14px;border-radius:22px;background:rgba(244,247,250,.97);color:#0B0C3C;box-shadow:0 18px 44px rgba(0,0,20,.5);text-align:left;font:400 15.5px/1.3 "Source Sans 3",system-ui,sans-serif;text-decoration:none;-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}' +
    '#fasN.on{transform:translate(-50%,0)}#fasN img{flex:none;width:40px;height:40px;border-radius:10px;background:#0A0C4A;padding:4px}' +
    '#fasN span{flex:1;min-width:0}#fasN small{display:flex;justify-content:space-between;font-size:13px;color:rgba(11,12,60,.6)}' +
    '#fasN b{display:block;margin-top:1px;font:700 16px/1.22 Head,"Helvetica Neue",Arial,sans-serif;letter-spacing:-.012em}#fasN em{display:block;margin-top:2px;font-style:normal;color:rgba(11,12,60,.8)}';
  var hide = 0;
  function banner(a) {
    var el = document.getElementById('fasN');
    if (!el) { var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); el = document.createElement('a'); el.id = 'fasN'; el.setAttribute('role', 'alert'); document.body.appendChild(el); }
    var k = new URLSearchParams(location.search), keep = new URLSearchParams(); ['look', 'in', 'at'].forEach(function (n) { if (k.has(n)) keep.set(n, k.get(n)); });
    el.href = 'alerts.html' + (String(keep) ? '?' + keep : '');
    el.innerHTML = '<img src="../assets/fas-crest.png" alt=""><span><small><i style="font-style:normal">FAS</i><i style="font-style:normal">now</i></small><b>' + esc(a.title) + '</b>' + (a.body ? '<em>' + esc(a.body) + '</em>' : '') + '</span>';
    clearTimeout(hide); setTimeout(function () { el.classList.add('on'); }, 30); hide = setTimeout(function () { el.classList.remove('on'); }, 7000);
    try { if (navigator.vibrate) navigator.vibrate([120, 60, 120]); } catch (e) {}
  }
  function system(a) {
    try {
      if (!('Notification' in window) || Notification.permission !== 'granted' || !navigator.serviceWorker) return;
      navigator.serviceWorker.ready.then(function (r) { r.showNotification(a.title, { body: a.body || '', icon: '../assets/app/icon-192.png', badge: '../assets/app/icon-192.png', tag: a.id, data: 'alerts.html' }); });
    } catch (e) {}
  }
  function got(a) {
    if (!a || !a.id || !a.title) return;
    var acct = load('fas-acct', {}), teams = Array.isArray(acct.teams) ? acct.teams : [];
    if (a.aud && a.aud !== 'all' && teams.indexOf(a.aud) < 0) return;          // for another team's followers
    var L = load('fas-alerts', []); if (!Array.isArray(L)) L = [];
    if (L.some(function (x) { return x && x.id === a.id; })) return;            // already here
    L.unshift({ id: a.id, at: +a.at || Date.now(), title: String(a.title), body: String(a.body || ''), aud: a.aud || 'all', live: 1 }); save('fas-alerts', L.slice(0, 40));
    if (!a.fresh && Date.now() - (+a.at || 0) > 12e4) return;                  // caught up on an older one: listed, not announced
    if (document.hidden) system(a); else banner(a);
    if (/alerts\.html/.test(location.pathname)) setTimeout(function () { location.reload(); }, 2600);
  }
  // the phone's own notifications: asked for once, on a tap that switches an alert on
  window.FASnotify = { ask: function () { try { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission(); } catch (e) {} }, test: banner };
  function add(src, next) { var s = document.createElement('script'); s.src = src; s.onload = next; s.onerror = function () {}; document.head.appendChild(s); }
  function start() { if (!window.FASLIVE) return; FASLIVE.on('alert', got); FASLIVE.on('up', function () { FASLIVE.send('alert?'); }); if (FASLIVE.ok()) FASLIVE.send('alert?'); }
  if (window.FASLIVE) start(); else add('../assets/vendor/supabase.js', function () { add('../fas-live.js', start); });
})();
