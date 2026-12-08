/* The mock's live link: what one screen does reaches the others in a second or two.
   It carries the matchday quiz (phones to the big screen) and match advisories (the admin to every open page).
   Messages pass through the SPL app's Supabase project as Realtime broadcasts (Hafiz, 7 Dec): nothing is stored, no table
   is read or written, and the pilot's store is not touched. The address and key are the public ones in the SPL app.
   In the real build this is FAS's own database. If the link is down, every page still works on its own. */
var FASLIVE = (function () {
  var subs = {}, ready = false, wait = [], ch = null;
  function on(ev, fn) { (subs[ev] = subs[ev] || []).push(fn); }
  function fire(ev, p) { (subs[ev] || []).forEach(function (f) { try { f(p); } catch (e) {} }); }
  function send(ev, p) { if (!ch) return; if (!ready) { wait.push([ev, p]); return; } ch.send({ type: 'broadcast', event: ev, payload: p || {} }); }
  try {
    var sb = supabase.createClient('https://ujnqikixcfeztrfizohz.supabase.co', 'sb_publishable_Lm5tbvj2cZmGxaVYYiZvVQ_jZo-0b71', { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
    ch = sb.channel('fas-mock', { config: { broadcast: { self: false } } });
    ['quiz', 'quiz?', 'adv', 'adv?', 'alert', 'alert?'].forEach(function (ev) { ch.on('broadcast', { event: ev }, function (m) { fire(ev, m.payload || {}); }); });
    ch.subscribe(function (s) { if (s === 'SUBSCRIBED') { ready = true; wait.splice(0).forEach(function (x) { send(x[0], x[1]); }); fire('up'); } else if (s === 'CLOSED' || s === 'CHANNEL_ERROR' || s === 'TIMED_OUT') ready = false; });
  } catch (e) { ch = null; }

  /* ---- match advisories: the office writes one in the admin; it shows on every open page of the site and the app ---- */
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var ADMIN = /admin\.html/.test(location.pathname), QUIZ = /quiz\.html/.test(location.pathname), last = null;
  function show(a) {
    if (!a || !a.text || QUIZ) return; last = a;
    var el = document.getElementById('fasAdv'); if (!el) { el = document.createElement('div'); el.id = 'fasAdv'; el.setAttribute('role', 'alert'); document.body.appendChild(el);
      var st = document.createElement('style'); st.textContent = '#fasAdv{position:fixed;z-index:9999;left:50%;top:calc(12px + env(safe-area-inset-top,0px));transform:translate(-50%,-140%);width:min(680px,calc(100vw - 24px));display:flex;gap:14px;align-items:flex-start;padding:16px 18px;border-radius:14px;background:#fff;color:#0B0C3C;border-left:6px solid #E0251B;box-shadow:0 14px 44px rgba(6,7,46,.35);font:400 17px/1.4 "Source Sans 3","Segoe UI",Arial,sans-serif;transition:transform .45s cubic-bezier(.2,.8,.2,1)}#fasAdv.on{transform:translate(-50%,0)}#fasAdv b{display:block;font-weight:700;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#E0251B;margin-bottom:3px}#fasAdv p{margin:0;font-weight:600}#fasAdv small{display:block;margin-top:4px;color:#5C5F82;font-size:14px}#fasAdv button{margin-left:auto;flex:none;width:36px;height:36px;border:0;border-radius:50%;background:#EEF0F6;color:#0B0C3C;font-size:20px;line-height:1;cursor:pointer}@media (prefers-reduced-motion:reduce){#fasAdv{transition:none}}'; document.head.appendChild(st); }
    var t = new Date(a.at || Date.now()), hm = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Singapore', hour: 'numeric', minute: '2-digit', hour12: false }).format(t);
    el.innerHTML = '<div><b>Match advisory</b><p>' + esc(a.text) + '</p><small>From FAS · ' + hm + '</small></div><button aria-label="Close">×</button>';
    el.querySelector('button').onclick = function () { el.classList.remove('on'); try { sessionStorage.setItem('fas-adv-seen', a.id); } catch (e) {} };
    setTimeout(function () { el.classList.add('on'); }, 30);
    try { if (navigator.vibrate) navigator.vibrate([120, 60, 120]); } catch (e) {}
  }
  if (!ADMIN) {
    on('adv', function (a) { var seen = null; try { seen = sessionStorage.getItem('fas-adv-seen'); } catch (e) {} if (a.clear) { var el = document.getElementById('fasAdv'); if (el) el.classList.remove('on'); return; } if (a.id !== seen || a.fresh) show(a); });
    on('up', function () { send('adv?'); });
  }
  return { on: on, send: send, ok: function () { return ready; }, advisory: show };
})();
