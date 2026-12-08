/* FAS supporters' app: the stories reel at the top of Home (option C, picked 8 December).
   app.js draws the slides from home-data.js; this file only moves them.
   Six seconds a slide; a tap on the right goes on, on the left goes back; press and hold pauses; a swipe and the arrow keys work.
   It waits while the opening plays, while the tab is hidden, while anything is open over Home, and once scrolled out of view.
   Reduce-motion: no moving on by itself, no drift. One slide: no bars, nothing moves.
   FASReel.mount(el) starts the reel drawn inside el (again after a redraw) · FASReel.wait(true|false) holds it for the opening. */
(function () {
  'use strict';
  var CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LEN = 6000, OVER = ['po', 'rd', 'ex', 'sheet', 'pl', 'pd', 'web'];
  var box = null, hero = null, slides = [], bars = [], N = 0, i = 0, done = 0, lastT = 0, held = false, seen = true, waiting = false, raf = 0, io = null;

  function covered() {
    if (document.documentElement.classList.contains('lock')) return true;
    for (var k = 0; k < OVER.length; k++) { var x = document.getElementById(OVER[k]); if (x && !x.hidden) return true; }
    return false;
  }
  function running() { return N > 1 && !CALM && !held && !waiting && seen && !document.hidden && !covered(); }
  function paint() { for (var j = 0; j < bars.length; j++) bars[j].style.transform = 'scaleX(' + (j < i ? 1 : j > i ? 0 : Math.min(1, done / LEN).toFixed(4)) + ')'; }
  function still(on) { if (hero) hero.classList.toggle('paused', !!on || CALM); }
  function go(n) {
    if (N < 2) return;
    i = (n + N) % N; done = 0;
    for (var j = 0; j < N; j++) { slides[j].classList.toggle('on', j === i); slides[j].inert = j !== i; }
    paint(); fit();
  }
  function frame(t) {
    raf = requestAnimationFrame(frame);
    var d = lastT ? t - lastT : 0; lastT = t;
    var run = running();
    if (hero && hero._run !== run) { hero._run = run; still(!run); }
    if (!run) return;
    done += Math.min(d, 100);
    if (done >= LEN) go(i + 1); else paint();
  }
  // a line of type that would overrun its width is set smaller until it fits (a long country name at 360 wide)
  function fit() {
    if (!hero) return;
    hero.querySelectorAll('.rl-s.on [data-fit]').forEach(function (el) {
      el.style.fontSize = '';
      var max = parseFloat(getComputedStyle(el).fontSize), n = 0;
      while (el.scrollWidth > el.clientWidth && max > 20 && n++ < 60) { max -= 1; el.style.fontSize = max + 'px'; }
    });
  }

  function mount(el) {
    box = el; hero = el.querySelector('.rl');
    slides = hero ? [].slice.call(hero.querySelectorAll('.rl-s')) : []; bars = hero ? [].slice.call(hero.querySelectorAll('.rl-bars b')) : [];
    N = slides.length; i = 0; done = 0; held = false;
    if (io) { io.disconnect(); io = null; }
    if (!hero) return;
    if ('IntersectionObserver' in window) { io = new IntersectionObserver(function (en) { seen = en[en.length - 1].intersectionRatio > .35; }, { threshold: [0, .35, .6] }); io.observe(hero); }
    still(false); paint(); fit(); solid();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

    // touch and mouse: up-and-down movement is the page's (touch-action: pan-y), so a scroll is never caught here
    var x0 = 0, y0 = 0, down = false, holdT = 0;
    function drop() { down = false; clearTimeout(holdT); held = false; }
    hero.addEventListener('pointerdown', function (e) {
      if (e.button || e.target.closest('a,button')) return;
      down = true; x0 = e.clientX; y0 = e.clientY;
      holdT = setTimeout(function () { held = true; }, 220);
    });
    hero.addEventListener('pointerup', function (e) {
      if (!down) return;
      var was = held, dx = e.clientX - x0, dy = e.clientY - y0; drop();
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.3) { go(i + (dx < 0 ? 1 : -1)); return; }
      if (was || Math.abs(dy) > 12 || Math.abs(dx) > 12) return;
      var r = hero.getBoundingClientRect();
      go(i + (e.clientX - r.left < r.width * .5 ? -1 : 1));
    });
    hero.addEventListener('pointercancel', drop);
    hero.addEventListener('pointerleave', function () { if (down) drop(); });
    hero.addEventListener('contextmenu', function (e) { if (!e.target.closest('a,button')) e.preventDefault(); });
    hero.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { go(i + 1); e.preventDefault(); } else if (e.key === 'ArrowLeft') { go(i - 1); e.preventDefault(); }
    });
    if (!raf) raf = requestAnimationFrame(frame);
  }

  // the header has no bar on the picture; it turns solid as soon as the slide's words would pass beneath it
  var busy = false;
  function solid() { busy = false; var t = box && box.querySelector('.rl-top'); if (t) t.classList.toggle('solid', window.scrollY > 28); }
  window.addEventListener('scroll', function () { if (!busy) { busy = true; requestAnimationFrame(solid); } }, { passive: true });
  var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(fit, 120); });

  window.FASReel = {
    mount: mount,
    wait: function (on) { waiting = !!on; if (!on) { done = 0; paint(); } },
    go: function (n) { go(n); }, at: function () { return i; }, count: function () { return N; }, running: running
  };
})();
