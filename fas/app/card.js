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
    return '<svg class="ring" viewBox="0 0 104 104" aria-hidden="true"><circle cx="52" cy="52" r="' + r + '"/><circle class="on" cx="52" cy="52" r="' + r + '" stroke-dasharray="' + (c * pc).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 52 52)"/></svg>';
  }
  function card() {
    var n = L.capNext;
    return '<article class="tc' + (FASwho.tier ? '' : ' sup') + '" aria-label="Your card">' +
      '<section class="tc-s tier"><img class="tc-w" src="../assets/fas-crest.png" alt="">' +
        '<p class="tc-k">Tier</p><p class="tc-t"><img src="../assets/fas-crest.png" alt="" width="36" height="36">' + esc(L.tier[0]) + '<span>' + ph(L.tier[1]) + '</span></p>' +
        '<p class="tc-n">' + esc(FASwho.name) + '</p><p class="tc-no">No. ' + esc(FASwho.no || '000000') + '</p>' + (FASwho.tier ? '' : '<a class="tc-j" href="' + L.join() + '">Become a Member' + I.go + '</a>') + '</section>' +
      '<section class="tc-s caps"><p class="tc-k">Caps <span>for home matches attended</span></p>' +
        (FASwho.tier ? '<div class="cp"><b>' + L.caps + '</b><p>' + (n ? '<strong>' + (n[0] - L.caps) + ' more to ' + esc(L.lower(n[1])) + '</strong>' + esc(n[2]) : '') + '</p></div>' +
        '<ul class="cps" aria-label="The cap given at each milestone">' + L.M.caps.map(function (x) { var got = x[0] <= L.caps; return '<li class="' + (got ? 'got' : '') + '"><span><img src="../assets/app/cap-' + x[0] + '.png" alt="The ' + x[0] + '-cap edition" loading="lazy"></span><b>' + x[0] + ' caps</b><small>' + (got ? 'Yours' : (x[0] - L.caps) + ' to go') + '</small></li>'; }).join('') + '</ul>' +
        '<ol aria-label="Caps milestones">' + L.M.caps.map(function (x) { return '<li class="' + (x[0] <= L.caps ? 'got' : x === n ? 'nx' : '') + '"><i></i>' + x[0] + '</li>'; }).join('') + '</ol></section>' :
          '<div class="cp"><b>' + L.caps + '</b><p><strong>' + Math.max(0, 10 - L.caps) + ' more to a year as a Member</strong>Reach 10 caps in a year and the next 12 months are at no charge.</p></div>' +
          '<div class="cpb" role="img" aria-label="' + L.caps + ' of 10 caps">' + [1,2,3,4,5,6,7,8,9,10].map(function (k) { return '<i' + (k <= L.caps ? ' class="on"' : '') + '></i>'; }).join('') + '</div></section>') +
      '<section class="tc-s lvl"><p class="tc-k">Level <span>for taking part in the app</span></p>' +
        '<div class="lv"><span class="lv-r">' + ring(L.into / L.per) + '<b>' + L.level + '</b></span>' +
        '<p><strong>' + L.into + ' of ' + L.per + ' ' + U + '</strong>' + L.toGo + ' ' + U + ' to level ' + (L.level + 1) +
        (L.next ? '<a href="rewards.html' + L.keep() + '">Level ' + L.next.lv + ' unlocks ' + ph(L.next.t) + I.go + '</a>' : '') + '</p></div>' +
        (L.act.length ? '<h2>What earned your ' + U + ' <span>Proposed values</span></h2>' : '') +
        '<ol class="tl">' + L.act.map(function (a) {
          return '<li><i></i><span class="tl-t"><b>' + esc(a[1]) + '</b><small>' + esc(a[0]) + (a[2] ? ' · ' + esc(a[2]) : '') + '</small></span>' +
            '<em' + (a[3] == null ? ' class="tbd"' : '') + '>+' + (a[3] == null ? '[POINTS]' : a[3]) + '</em></li>';
        }).join('') + '</ol></section></article>';
  }
  function page() {
    var r = L.ready();
    return L.head(BACK[0], BACK[1]) + '<h1 class="h">Your card</h1>' + card() +
      '<a class="rw how" href="rewards.html' + L.keep() + (L.keep() ? '&' : '?') + 'tab=quests"><b>How to earn ' + U + '</b><span>Nine ways</span>' + I.go + '</a>' +
      '<a class="rw" href="rewards.html' + L.keep() + '"><b>Rewards</b><span>' + (!FASwho.tier && L.held().length ? L.held().length + ' for Members' : r + ' ready to use') + '</span>' + I.go + '</a>' +
      '<a class="rw" href="settings.html' + L.keep() + '"><b>Settings</b><span>Teams, alerts, account</span>' + I.go + '</a>' +
      '<p class="note">The card is an example. Membership, caps and levels are a proposal FAS has not approved; a check-in earns a cap as well as ' + U + '.</p>';
  }
  document.getElementById('pg').innerHTML = L.signedIn ? page() : L.out(BACK[0], BACK[1], 'Your card', 'Sign up to see your card, your caps and your level.');
  document.getElementById('bar').innerHTML = L.bar();
})();
