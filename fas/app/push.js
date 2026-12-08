/* FAS supporters' app: the alert banner (a mock of a push notification).
   The dashboard keeps what the office sends in this browser: alerts in fas-alerts ([{id, at, title, body, aud}]) and
   stories and posts in fas-posts (those with dest.app). When one arrives, or comes due, a banner drops from the top of the
   app the way a phone shows one; a tap opens it. It reaches the app only in the browser the dashboard is open in.
   A real build sends the same thing through Firebase to phones that are locked. Seen up to: fas-push-seen (ms). */
(function () {
  'use strict';
  if (window.FASPush) return; window.FASPush = 1;
  var load = function (k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  var save = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var CAT = { lions: 'Lions', lionesses: 'Lionesses', youth: 'Age-group', referees: 'Referees', fas: 'FAS' };
  var keep = function () { var q = new URLSearchParams(location.search), k = new URLSearchParams(); ['look', 'in', 'at', 'full', 'embed'].forEach(function (x) { if (q.has(x)) k.set(x, q.get(x)); }); k = k.toString(); return k ? '?' + k : ''; };
  var mine = function (aud) { if (!aud || aud === 'all') return true; var a = load('fas-acct', {}) || {}; return !a.teams || !a.teams.length || a.teams.indexOf(aud) >= 0; };
  var first = function (B) { var x = (B || []).filter(function (b) { return b && b[0] === 'p' && b[1]; })[0]; return x ? String(x[1]) : 'Tap to read the story.'; };
  function items() {
    var L = [], A = load('fas-alerts', []), P = load('fas-posts', []);
    if (Array.isArray(A)) A.forEach(function (a) { if (a && a.id && a.title && +a.at && mine(a.aud)) L.push({ id: 'a:' + a.id, at: +a.at, k: 'FAS', t: String(a.title), b: String(a.body || ''), href: 'alerts.html' + keep() }); });
    if (Array.isArray(P)) P.forEach(function (p) {
      if (!p || !p.id || !p.dest || !p.dest.app || typeof p.at !== 'string' || typeof p.t !== 'string') return;
      var at = +new Date(p.at + (p.at.length <= 16 ? ':00+08:00' : '')); if (!at) return;
      L.push({ id: 'p:' + p.id, at: at, k: (CAT[p.cat] || 'FAS') + ' news', t: p.blocks ? p.t : (CAT[p.cat] || 'FAS') + ' news', b: p.blocks ? first(p.blocks) : p.t, img: /^data:image\//.test(p.img || '') ? p.img : '', href: 'index.html' + keep() + '#post-' + encodeURIComponent(p.id) });
    });
    return L.sort(function (a, b) { return a.at - b.at; });
  }
  var el, hideT, dueT;
  function css() {
    if (document.getElementById('fpush-css')) return;
    var s = document.createElement('style'); s.id = 'fpush-css';
    s.textContent = '.fpush{position:fixed;z-index:99999;left:10px;right:10px;top:10px;max-width:420px;margin:0 auto;display:flex;gap:14px;align-items:center;padding:14px 16px;border-radius:26px;background:rgba(22,26,30,.86);-webkit-backdrop-filter:blur(26px) saturate(1.5);backdrop-filter:blur(26px) saturate(1.5);border:1px solid rgba(255,255,255,.09);color:#fff;box-shadow:0 14px 40px rgba(0,0,0,.5);font:400 15px/1.32 "Source Sans 3",Roboto,system-ui,sans-serif;text-decoration:none;transform:translateY(-150%);transition:transform .42s cubic-bezier(.2,.9,.25,1);cursor:pointer}' +
      '.fpush.on{transform:none}.fpush .ic{flex:none;width:38px;height:38px;border-radius:11px;background:#fff url(../assets/fas-crest.png) 50%/31px no-repeat}' +
      '.fpush .tx{flex:1;min-width:0}.fpush .tp{display:flex;justify-content:space-between;align-items:baseline;gap:10px}' +
      '.fpush b{font-weight:700;font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fpush .wn{flex:none;font-size:13px;color:rgba(255,255,255,.6)}' +
      '.fpush .bd{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;color:rgba(255,255,255,.92)}' +
      '.fpush img{flex:none;width:46px;height:46px;border-radius:8px;object-fit:cover}' +
      '@media (prefers-reduced-motion:reduce){.fpush{transition:none}}';
    document.head.appendChild(s);
  }
  function show(x) {
    css(); if (el) el.remove(); clearTimeout(hideT);
    el = document.createElement('a'); el.className = 'fpush'; el.href = x.href; el.setAttribute('role', 'status');
    var ic = document.createElement('span'); ic.className = 'ic'; el.appendChild(ic);
    var tx = document.createElement('span'); tx.className = 'tx';
    var tp = document.createElement('span'); tp.className = 'tp'; var t = document.createElement('b'); t.textContent = x.t; var n = document.createElement('span'); n.className = 'wn'; n.textContent = 'now'; tp.appendChild(t); tp.appendChild(n); tx.appendChild(tp);
    if (x.b) { var b = document.createElement('span'); b.className = 'bd'; b.textContent = x.b; tx.appendChild(b); }
    el.appendChild(tx);
    if (x.img) { var im = document.createElement('img'); im.src = x.img; im.alt = ''; el.appendChild(im); }
    document.body.appendChild(el);
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('on'); }); });
    try { if (navigator.vibrate) navigator.vibrate(120); } catch (e) {}
    var me = el; hideT = setTimeout(function () { me.classList.remove('on'); setTimeout(function () { me.remove(); }, 500); }, 7000);
  }
  // show the newest one that has come due and has not been shown; ones due later wait for their minute.
  // fas-push-seen: {from: ms the app first looked, ids: what has been shown}. Stories are timed to the minute, so they are
  // told apart by id, not by time.
  function check(first) {
    var now = Date.now(), st = load('fas-push-seen', null), L = items();
    if (!st || typeof st !== 'object' || !Array.isArray(st.ids)) st = { from: now - 10 * 6e4, ids: [] };
    var due = L.filter(function (x) { return x.at <= now + 6e4 && x.at >= st.from - 6e4 && st.ids.indexOf(x.id) < 0 && now - x.at < (first ? 10 * 6e4 : 864e5); });
    if (due.length) { due.forEach(function (x) { st.ids.push(x.id); }); st.ids = st.ids.slice(-200); show(due[due.length - 1]); }
    save('fas-push-seen', st);
    clearTimeout(dueT); var next = L.filter(function (x) { return x.at > now + 6e4; })[0];
    if (next) dueT = setTimeout(function () { check(false); }, Math.min(next.at - now - 6e4 + 300, 2147e6));
  }
  window.addEventListener('storage', function (e) { if (e.key === 'fas-alerts' || e.key === 'fas-posts') check(false); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(function () { check(true); }, 900); }); else setTimeout(function () { check(true); }, 900);
})();
