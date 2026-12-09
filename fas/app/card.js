/* FAS supporters' app: your card. One tall card in three parts, top to bottom: tier (what you pay for), caps (home
   matches attended), level (taking part in the app, shown as a ring), then what earned the points lately as a timeline.
   The level's points are called "Points". The example supporter, the header and the bar are level.js.
   Back goes to the screen the supporter came from (Me, Home or the Store), otherwise Me. */
(function () {
  'use strict';
  var L = FASL, esc = L.esc, I = L.I, U = 'Points', BACK = L.from(['me', 'index', 'tickets'], 'index.html', 'Home');
  var ph = function (s) { return esc(s).replace(/\[[^\]]+\]/g, '<span class="fill">$&</span>'); };
  function ring(pc) {
    var r = 46, c = 2 * Math.PI * r;
    return '<svg class="ring" viewBox="0 0 104 104" aria-hidden="true"><defs><linearGradient id="lv-g" x1="0" y1="0" x2="1" y2="1">' + (FASwho.tier ? '<stop offset="0" stop-color="#FFE7A3"/><stop offset="1" stop-color="#B9852A"/>' : '<stop offset="0" stop-color="#E6F3FA"/><stop offset="1" stop-color="#5FA8D3"/>') + '</linearGradient></defs><circle cx="52" cy="52" r="' + r + '"/><circle class="on" stroke="url(#lv-g)" stroke-linecap="round" cx="52" cy="52" r="' + r + '" stroke-dasharray="' + (c * pc).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 52 52)"/></svg>';
  }
  var SH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5.5c0 4.5-3 8-7 9.5-4-1.5-7-5-7-9.5V6z"/><path class="tk" d="M8.8 12.2l2.2 2.2 4.3-4.4"/></svg>';
  var QI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2M20 14v6h-4M14 18v2"/></svg>';
  function road() {
    var c = Math.min(10, L.caps), left = Math.max(0, 10 - c);
    return '<div class="rd-top"><p class="tc-k">A year as a Member</p><span class="rd-tag">Home and away</span></div>' +
      '<p class="rd-h">' + c + ' of 10 caps</p><p class="rd-s">' + (left ? left + (left === 1 ? ' more match' : ' more matches') + ' and the next 12 months are at no charge.' : 'Your next 12 months are at no charge.') + '</p>' +
      '<ol class="rd-g" aria-label="' + c + ' of 10 caps">' + [1,2,3,4,5,6,7,8,9,10].map(function (k) { return '<li' + (k <= c ? ' class="on"' : '') + '>' + SH + k + '</li>'; }).join('') + '</ol>' +
      '<p class="rd-f"><span>Rather not wait?</span><a href="' + L.join() + '">Become a Member' + I.go + '</a></p>';
  }
  // a drawn pattern in the shape of a scan code, the same for the same card number. It encodes nothing yet.
  function code(no) {
    var seed = 0, r = '', i;
    for (i = 0; i < no.length; i++) seed = (seed * 31 + no.charCodeAt(i)) % 233280;
    var rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    var F = function (x, y) { r += '<rect x="' + (x + 1.2) + '" y="' + (y + 1.2) + '" width="11.6" height="11.6" rx="3" fill="none" stroke="#0A0C4A" stroke-width="2.4"/><rect x="' + (x + 4.5) + '" y="' + (y + 4.5) + '" width="5" height="5" rx="1.2"/>'; };
    F(0, 0); F(30, 0); F(0, 30);
    for (var y = 0; y < 43; y += 3.4) for (var x = 0; x < 43; x += 3.4) {
      if ((x < 16 && y < 16) || (x > 27 && y < 16) || (x < 16 && y > 27) || (x > 17 && x < 26 && y > 18 && y < 25)) continue;
      if (rnd() > .5) r += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="2.6" height="2.6" rx=".6"/>';
    }
    // drawn as a picture, so the app's own styles for icons cannot reach it
    var sv = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 47 47" fill="#0A0C4A">' + r + '<rect x="17.5" y="18.5" width="8" height="6" rx="1.4" fill="#E0251B"/></svg>';
    return '<img alt="Your pass" src="data:image/svg+xml;base64,' + btoa(sv) + '">';
  }
  function back() {
    return '<section class="tc-s tier pass" data-flip hidden><div class="ps"><div class="ps-q">' + code(FASwho.no || '000000') + '</div><div><p class="tc-k">Your pass</p><p class="ps-n">' + esc(FASwho.name) + '</p><p class="ps-no">' + esc(L.tier[0]) + ' · No. ' + esc(FASwho.no || '000000') + '</p>' +
      '<button type="button" class="ps-w" data-wallet>Add to wallet</button></div></div><p class="ps-f">For your cap at the ground and at FAS’s shop. Tap the card to turn it back.</p></section>';
  }
  function card() {
    var n = L.capNext;
    return '<article class="tc' + (FASwho.tier ? '' : ' sup') + '" aria-label="Your card">' +
      '<section class="tc-s tier"><img class="tc-w" src="../assets/fas-crest.png" alt="">' +
        '<p class="tc-k">Tier</p><p class="tc-t"><img src="../assets/fas-crest.png" alt="" width="36" height="36">' + esc(L.tier[0]) + '<span>' + ph(L.tier[1]) + '</span></p>' +
        '<p class="tc-n">' + esc(FASwho.name) + '</p><p class="tc-no">No. ' + esc(FASwho.no || '000000') + '</p>' + '<button type="button" class="pv" data-flip>' + QI + 'Show pass</button></section>' + back() +
      '<section class="tc-s caps">' + (FASwho.tier ? '<p class="tc-k">Caps <span>for matches attended, home and away</span></p>' : '') +
        (FASwho.tier ? '<div class="cp"><b>' + L.caps + '</b><p>' + (n ? '<strong>' + (n[0] - L.caps) + ' more to ' + esc(L.lower(n[1])) + '</strong>' + esc(n[2]) : '') + '</p></div>' +
        '<ul class="cps" aria-label="The cap given at each milestone">' + L.M.caps.map(function (x) { var got = x[0] <= L.caps; return '<li class="' + (got ? 'got' : '') + '"><span><img src="../assets/app/cap-' + x[0] + '.png" alt="The ' + x[0] + '-cap edition" loading="lazy"></span><b>' + x[0] + ' caps</b><small>' + (got ? 'Yours' : (x[0] - L.caps) + ' to go') + '</small></li>'; }).join('') + '</ul>' +
        '<ol aria-label="Caps milestones">' + L.M.caps.map(function (x) { return '<li class="' + (x[0] <= L.caps ? 'got' : x === n ? 'nx' : '') + '"><i></i>' + x[0] + '</li>'; }).join('') + '</ol></section>' :
          road() + '</section>') +
      '<section class="tc-s lvl"><p class="tc-k">Level <span>for taking part in the app</span></p>' +
        '<div class="lv"><span class="lv-r">' + ring(L.into / L.per) + '<b>' + L.level + '</b></span>' +
        '<p><strong>' + L.total + ' ' + U + '</strong>' + L.toGo + ' ' + U + ' to level ' + (L.level + 1) +
        (L.next ? '<a href="rewards.html' + L.keep() + '">Level ' + L.next.lv + ' unlocks ' + ph(L.lower(L.next.t)) + I.go + '</a>' : '') + '</p></div></section></article>';
  }
  function page() {
    var r = L.ready();
    return L.head(BACK[0], BACK[1]) + '<h1 class="h">Your card</h1>' + card() +
      '<a class="rw" href="points.html' + L.keep() + '"><b>' + U + ' history</b><span>' + L.total + ' ' + U + '</span>' + I.go + '</a>' +
      '<a class="rw how" href="rewards.html' + L.keep() + (L.keep() ? '&' : '?') + 'tab=quests"><b>How to earn ' + U + '</b><span>Nine ways</span>' + I.go + '</a>' +
      '<a class="rw" href="rewards.html' + L.keep() + '"><b>Rewards</b><span>' + (!FASwho.tier && L.held().length ? L.held().length + ' for Members' : r + ' ready to use') + '</span>' + I.go + '</a>' +
      '<a class="rw" href="settings.html' + L.keep() + '"><b>Settings</b><span>Teams, alerts, account</span>' + I.go + '</a>' +
      '<p class="note">The card is an example. Membership, caps and levels are a proposal FAS has not approved; a check-in earns a cap as well as ' + U + '.</p>';
  }
  document.getElementById('pg').innerHTML = L.signedIn ? page() : L.out(BACK[0], BACK[1], 'Your card', 'Sign up to see your card, your caps and your level.');
  document.getElementById('bar').innerHTML = L.bar();
  // Show pass turns the top of the card over; a tap on the pass turns it back
  document.addEventListener('click', function (e) {
    var w = e.target.closest('[data-wallet]');
    if (w) { w.textContent = 'Added to wallet'; w.classList.add('done'); return; }
    if (!e.target.closest('[data-flip]')) return;
    var front = document.querySelector('.tc-s.tier:not(.pass)'), pass = document.querySelector('.tc-s.pass');
    if (!front || !pass) return;
    var show = pass.hidden; pass.hidden = !show; front.hidden = show;
    (show ? pass : front).classList.remove('turn'); void (show ? pass : front).offsetWidth; (show ? pass : front).classList.add('turn');
  });
})();
