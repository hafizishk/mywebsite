/* FAS app: Points history. Everything that earned Points, newest first, by day; it adds up to the total on the card
   and on Rewards. The rows are level.js's (the example's); the values are proposed. Back goes to the card. */
(function () {
  'use strict';
  var L = FASL, esc = L.esc, days = [], by = {}, BACK = L.from(['rewards', 'card'], 'card.html', 'your card');
  L.hist.forEach(function (a) { if (!by[a[0]]) { by[a[0]] = []; days.push(a[0]); } by[a[0]].push(a); });
  function page() {
    return L.head(BACK[0], BACK[1]) + '<h1 class="h">Points history</h1>' +
      '<div class="pt-t"><p>Points</p><strong>' + L.total + '</strong><span>Level ' + L.level + ' · ' + L.toGo + ' Points to level ' + (L.level + 1) + '</span></div>' +
      (days.length ? days.map(function (d) {
        return '<h2 class="pt-d">' + esc(d) + '</h2><ul class="pt-l">' + by[d].map(function (a) {
          return '<li><span><b>' + esc(a[1]) + '</b>' + (a[2] ? '<small>' + esc(a[2]) + '</small>' : '') + '</span><em>+' + a[3] + (a[4] ? '<u>and a cap</u>' : '') + '</em></li>'; }).join('') + '</ul>'; }).join('')
        : '<p class="pt-0">Nothing yet. <a href="rewards.html' + L.keep() + (L.keep() ? '&' : '?') + 'tab=quests">See how to earn Points</a>.</p>') +
      '<p class="note">An example. The values are proposed.</p>';
  }
  document.getElementById('pg').innerHTML = L.signedIn ? page() : L.out('index.html', 'Home', 'Points history', 'Sign up to earn Points.');
  document.getElementById('bar').innerHTML = L.bar();
})();
