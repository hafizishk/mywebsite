/* FAS supporters' app: rewards. The coupons you hold as a row of cards to swipe, as in a wallet, then the levels as
   tiles, two across. A coupon opens as a card in the middle of the screen; "Use now" tears its lower half.
   Coupons issued from the dashboard's Rewards page (fas-coupons) that this supporter qualifies for come first, with
   their title, what they give, their last day and how they are used (a code, or scanned at a counter); the placeholders
   follow. The level's points are called "Points". The example supporter and the sheet's workings are level.js;
   coupons used on this phone are kept in fas-coupons-demo. Back goes to your card. */
(function () {
  'use strict';
  var L = FASL, esc = L.esc, I = L.I, U = 'Points', WORD = { ready: 'Ready', used: 'Used', expired: 'Expired' };
  var ph = function (s) { return esc(s).replace(/\[[^\]]+\]/g, '<span class="fill">$&</span>'); };
  function coupons() {
    return '<section class="cs"><div class="sh"><h2>Your coupons</h2><span class="cnt">' + L.ready() + ' ready</span></div><div class="hs cr">' + L.coupons.map(function (c) {
      var s = L.state(c);
      return '<button class="cp ' + s + '" data-c="' + esc(c.id) + '"><span class="cp-k">' + esc(c.src) + '<em>' + WORD[s] + '</em></span><b>' + ph(c.t) + '</b>' +
        (c.gives ? '<span class="cp-g">' + ph(c.gives) + '</span>' : '') +
        '<span class="cp-f"><small>' + ph(c.at || c.by) + '</small><small>' + ph(L.line(c)) + '</small></span></button>';
    }).join('') + '</div></section>';
  }
  function levels() {
    var seg = 8, on = Math.round(L.into / L.per * seg);
    return '<section class="lv"><div class="sh"><h2>Levels</h2><span class="cnt">You are at level ' + L.level + '</span></div><ol>' + L.rungs.map(function (r) {
      var s = r.lv <= L.level ? 'got' : r === L.next ? 'nx' : 'lock';
      return '<li class="' + s + '"><span class="lv-k">Level ' + r.lv + (s === 'got' ? I.tick : s === 'lock' ? I.lock : '') + '</span><b>' + ph(r.t) + '</b><small>' + ph(r.by) + '</small>' +
        (s === 'nx' ? '<span class="lv-b">' + Array.apply(null, Array(seg)).map(function (_, i) { return '<i' + (i < on ? ' class="on"' : '') + '></i>'; }).join('') + '</span><small class="go">' + L.toGo + ' ' + U + ' to go</small>' : '') + '</li>';
    }).join('') + '</ol></section>';
  }
  function panel(c) {
    var s = L.state(c), code = c.use === 'code';
    return '<div class="sc ' + s + (code ? ' code' : '') + '" role="dialog" aria-modal="true" aria-label="Coupon"><button class="sh-x" data-shut aria-label="Close">' + I.x + '</button>' +
      '<div class="sc-a"><small>' + ph(c.by) + ' · ' + esc(c.src) + '</small><b>' + ph(c.t) + '</b>' +
        (c.live ? (c.gives ? '<p class="g">' + ph(c.gives) + '</p>' : '') + '<p>' + esc(c.why) + '. One use.</p>' : '<p>' + ph(c.terms || '[TERMS]') + '</p>') +
        '<p class="e">' + ph(L.line(c)) + '</p></div>' +
      '<div class="sc-b">' + (code ? '<p class="sc-k">Your code</p>' : L.qr()) + '<p class="sc-c">[CODE]</p>' + (s !== 'ready' ? '<em>' + WORD[s] + '</em>' : '') + '</div>' +
      (s === 'ready' ? '<button class="btn" data-use>Use now</button><p class="sc-f">' + (code ? 'Type the code in when you order, then press Use now. A coupon is used once.' : c.live ? 'Show this at the counter. Staff scan it once.' : 'Press Use now in front of the staff. A coupon is used once.') + '</p>'
        : '<p class="sc-f done">' + (s === 'used' ? esc(L.line(c)) + '. It cannot be used again.' : 'This coupon ended before it was used.') + '</p>') + '</div>';
  }
  function page() {
    var live = L.coupons.some(function (c) { return c.live; });
    return L.head('card.html', 'your card') + '<h1 class="h">Rewards</h1>' + coupons() + levels() +
      '<p class="note">' + (L.eg ? 'These offers are examples to show what the levels could hold. None is agreed with FAS or with any partner. <button data-reset>Start the demonstration again</button></p>' : '') + (L.eg ? '' : '<p class="note">' + (live ? 'Coupons issued by FAS come first. Every other reward here' : 'Every reward here') + ' is a placeholder for FAS to fill, and the levels they sit at are examples. Nothing is offered by any partner. <button data-reset>Start the demonstration again</button></p>');
  }
  function render() { document.getElementById('pg').innerHTML = L.signedIn ? page() : L.out('card.html', 'your card', 'Rewards', 'Sign in to see your rewards and coupons.'); }
  render();
  document.getElementById('bar').innerHTML = L.bar();
  L.wire(panel, function () { var r = document.querySelector('.cr'), x = r ? r.scrollLeft : 0; render(); r = document.querySelector('.cr'); if (r) r.scrollLeft = x; });
})();
