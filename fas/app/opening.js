/* 8 December: the photograph now fills the page for the whole opening (Hafiz); the crest sits above the huddle and the two partners beneath, over a light shade.
   FAS supporters' app: the opening (every open, Hafiz 4 December; the Lions' huddle photograph Hafiz sent, 7 December).
   The photograph, graded (assets/app/splash.jpg, made by docs/posters/splash.html?o=f), comes up out of the dark
   under a passing light, holds, then sinks into navy; the crest rises with adidas and MSIG beneath it. A tap skips it. Reduce-motion gets the still. Content is home-data.js (TOP).
   FASOpening.play(done, hold) covers the screen, plays, then calls done.
   FASOpening.fresh() is true once per app open: the first page of a session (sessionStorage), never a pinned-clock capture. */
(function () {
  'use strict';
  var CSS = '.op{position:fixed;inset:0;z-index:999;overflow:hidden;background:#03041c;cursor:pointer}' +
    '.op.out{opacity:0;transition:opacity .35s ease}' +
    '.op-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:53% 50%;animation:op-bg 5.2s cubic-bezier(.2,.6,.2,1) both}' +
    '.op-veil{position:absolute;inset:0;background:linear-gradient(180deg,rgba(3,4,28,.78),rgba(3,4,28,.3) 26%,rgba(3,4,28,0) 42%,rgba(3,4,28,0) 66%,rgba(3,4,28,.82));animation:op-veil 5.2s ease both}' +
    '.op-tint{position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,7,46,.72),rgba(6,7,46,.58) 45%,rgba(6,7,46,.86));animation:op-fade .9s 2.2s ease both}' +
    '.op-sweep{position:absolute;top:-20%;bottom:-20%;left:-60%;width:55%;background:linear-gradient(100deg,transparent,rgba(184,216,232,.22) 45%,rgba(255,255,255,.3) 50%,rgba(184,216,232,.22) 55%,transparent);filter:blur(18px);transform:skewX(-14deg);animation:op-sweep 2.2s .5s cubic-bezier(.4,0,.2,1) both}' +
    '.op-crest{position:absolute;left:50%;top:calc(max(15.5vh,104px) + env(safe-area-inset-top));width:104px;height:104px;margin:-52px 0 0 -52px;filter:drop-shadow(0 6px 18px rgba(0,0,12,.5));animation:op-rise 1s 2s cubic-bezier(.2,.7,.2,1) both}' +
    '.op-marks{position:absolute;left:0;right:0;bottom:calc(64px + env(safe-area-inset-bottom));display:flex;justify-content:center;align-items:center;gap:34px;animation:op-fade .8s 2.6s ease both}' +
    '.op-marks img{height:73px;width:97px;object-fit:contain;filter:brightness(0) invert(1)}' +
    '@keyframes op-bg{0%{opacity:0;transform:scale(1.2)}16%{opacity:1}100%{opacity:1;transform:scale(1.02)}}' +
    '@keyframes op-veil{0%,30%{opacity:0}56%,100%{opacity:1}}' +
    '@keyframes op-sweep{to{left:120%}}' +
    '@keyframes op-rise{from{opacity:0;transform:scale(.9) translateY(10px)}to{opacity:1;transform:none}}' +
    '@keyframes op-fade{from{opacity:0}to{opacity:1}}' +
    '@media (prefers-reduced-motion:reduce){.op *{animation:none!important}.op-sweep{display:none}}';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var A = '../assets/';

  // the dashboard's Post page can put another photograph here (fas-splash, kept whole); FAS's own is the file
  function splash() {
    try { var s = JSON.parse(localStorage.getItem('fas-splash') || 'null'); if (typeof s === 'string' && /^data:image\//.test(s)) return esc(s); } catch (e) {}
    return A + 'app/splash-huddle.jpg';
  }

  function play(done, hold) {
    if (!document.getElementById('op-css')) { var st = document.createElement('style'); st.id = 'op-css'; st.textContent = CSS; document.head.appendChild(st); }
    var keep = ['adidas', 'MSIG'].map(function (n) { return (TOP.partners || []).filter(function (p) { return p[0] === n; })[0]; }).filter(Boolean);
    var el = document.createElement('div'); el.className = 'op';
    el.innerHTML = '<img class="op-bg" src="' + splash() + '" alt="">' + '<i class="op-veil"></i><i class="op-sweep"></i><i class="op-tint"></i>' +
      '<img class="op-crest" src="' + A + 'fas-crest.png" alt="Football Association of Singapore">' +
      '<div class="op-marks">' + keep.map(function (p) { return '<img src="' + A + 'partners/' + esc(p[1]) + '" alt="' + esc(p[0]) + '">'; }).join('') + '</div>';
    document.body.appendChild(el);
    var over = false, timer;
    function end() {
      if (over) return; over = true; clearTimeout(timer);
      if (done) done();
      el.classList.add('out'); setTimeout(function () { el.remove(); }, 380);
    }
    el.addEventListener('click', end);
    if (!hold) timer = setTimeout(end, matchMedia('(prefers-reduced-motion: reduce)').matches ? 1800 : 5200);
  }

  function fresh() {
    if (/(^|[?&])at=/.test(location.search)) return false;
    try { if (sessionStorage.getItem('fas-open')) return false; sessionStorage.setItem('fas-open', '1'); return true; } catch (e) { return false; }
  }
  function seen() { try { sessionStorage.setItem('fas-open', '1'); } catch (e) {} }

  window.FASOpening = { play: play, fresh: fresh, seen: seen };
})();
