// the app, with whatever the link carried (?match=…, ?live, #…), marked as framed so it doesn't send itself here again
(function () {
  var q = location.search.replace(/^\?/, ''), f = document.getElementById('app');
  var src = 'index.html?inframe' + (q ? '&' + q : '') + location.hash, t = document.getElementById('tap');
  // the app starts on a click, so the browser lets the splash roar (sound needs a click on the page first)
  t.onclick = function () { f.src = src; t.remove(); };
  // the phone shrinks to fit a short window
  var w = document.getElementById('wrap');
  function fit() { var k = Math.min(1, (innerHeight - 48) / 868); w.style.transform = 'scale(' + k + ')'; w.style.margin = (868 * (k - 1) / 2) + 'px ' + (414 * (k - 1) / 2) + 'px'; }
  fit(); addEventListener('resize', fit);
  function tick() { var d = new Date(); document.getElementById('clock').textContent = d.getHours() % 12 || 12; document.getElementById('clock').textContent += ':' + String(d.getMinutes()).padStart(2, '0'); }
  tick(); setInterval(tick, 15000);
  // the Android download shows only where the site hosts the APK
  fetch('spl.apk', { method: 'HEAD' }).then(function (r) { if (r.ok) document.getElementById('apk').hidden = false; }).catch(function () {});
})();
