/* FAS: joining or renewing a membership, a mock (Hafiz, 8 December). Three steps on one screen: your details, payment, done.
   What is asked and what is charged follow the tier chosen on Membership (?tier=0|1|2|f) and the profile in use (who.js):
   the first tier costs nothing and skips payment; a tier you already hold is a renewal and skips the details.
   Tiers and prices are TOP.fanMember, FAS's proposal. Nothing is sent anywhere and nothing is charged. */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search), M = TOP.fanMember, W = window.FASwho, app = document.getElementById('app'), box = document.getElementById('jn');
  var look = q.get('look'); try { look = look || localStorage.getItem('fas-look'); } catch (e) {}
  app.dataset.look = look === 'light' ? 'light' : 'glass';
  function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var k = q.get('tier'), fam = k === 'f' && M.family, T = fam ? M.family : M.tiers[+k] || M.tiers[1], ti = fam ? 1 : M.tiers.indexOf(T);
  var price = (String(T[1]).match(/\$\s?\d+/) || [''])[0], paid = !!price, junior = !fam && ti === 2;
  var renew = !fam && !junior && ti === W.tier && paid;
  var now = q.get('at') ? new Date(q.get('at')) : new Date(), until = new Date(now); until.setFullYear(until.getFullYear() + 1);
  var day = function (d) { return d.getDate() + ' ' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][d.getMonth()] + ' ' + d.getFullYear(); };
  var back = (function () { var b = new URLSearchParams(location.search); b.delete('tier'); b.set('tab', 'member'); return 'tickets.html?' + b.toString(); })();
  var keep = (function () { var b = new URLSearchParams(location.search); b.delete('tier'); b = b.toString(); return b ? '?' + b : ''; })();
  var STEPS = (renew ? [] : ['details']).concat(paid ? ['pay'] : [], ['done']), S = { at: 0, how: 'card', busy: false, f: { name: W.name, email: W.email, mobile: '', dob: '', jdob: '', ok: false }, bad: {} };
  var I = { back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
            tick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 12.5l4.3 4.3L18.5 7.8"/></svg>' };
  var NAME = { details: 'Your details', pay: 'Payment', done: 'Done' };

  function fd(id, label, type, extra) { return '<div class="jn-fd"><label for="' + id + '">' + label + '</label><input class="jn-in' + (S.bad[id] ? ' bad' : '') + '" id="' + id + '" type="' + type + '" value="' + esc(S.f[id] || '') + '" ' + (extra || '') + '></div>'; }
  function summary() {
    return '<div class="jn-sum"><img src="../assets/fas-crest.png" alt="" width="44" height="44"><span><b>' + esc(T[0]) + '</b><small>' + (paid ? 'One year, to ' + day(until) : esc(M.rows[0][0])) + '</small></span><strong>' + (paid ? esc(price) : 'No charge') + '</strong></div>';
  }
  function details() {
    return summary() + '<form class="jn-f" novalidate>' +
      fd('name', 'Full name', 'text', 'autocomplete="name"') + fd('email', 'Email', 'email', 'autocomplete="email" inputmode="email"') +
      fd('mobile', 'Mobile number', 'tel', 'autocomplete="tel" inputmode="tel"') + fd('dob', 'Date of birth', 'date', 'autocomplete="bday"') +
      (junior ? '<h2 class="jn-h">The junior</h2>' + fd('jdob', 'Their date of birth', 'date') + '<p class="jn-n">' + esc(T[2]) + '. You hold their card on your account.</p>' : '') +
      (fam ? '<p class="jn-n">' + esc(T[2]) + '. You add them after you join.</p>' : '') +
      '<label class="jn-tk"><input type="checkbox" id="ok"' + (S.f.ok ? ' checked' : '') + (S.bad.ok ? ' class="bad"' : '') + '><span>I agree to the <a href="terms.html' + esc(keep) + '">terms of use</a></span></label>' +
      '<button class="jn-btn" type="submit">' + (paid ? 'Continue to payment' : 'Join') + '</button></form>';
  }
  function pay() {
    var m = function (id, t) { return '<button type="button" role="radio" aria-checked="' + (S.how === id) + '" data-how="' + id + '">' + t + '</button>'; };
    return summary() + '<form class="jn-f" novalidate><div class="jn-how" role="radiogroup" aria-label="How to pay">' + m('card', 'Card') + m('paynow', 'PayNow') + '</div>' +
      (S.how === 'card' ?
        '<div class="jn-fd"><label for="cn">Card number</label><input class="jn-in" id="cn" inputmode="numeric" autocomplete="cc-number" placeholder="0000 0000 0000 0000" maxlength="19"></div>' +
        '<div class="jn-2"><div class="jn-fd"><label for="ce">Expiry</label><input class="jn-in" id="ce" inputmode="numeric" autocomplete="cc-exp" placeholder="MM / YY" maxlength="7"></div>' +
        '<div class="jn-fd"><label for="cc">Security code</label><input class="jn-in" id="cc" inputmode="numeric" autocomplete="cc-csc" placeholder="CVC" maxlength="4"></div></div>' +
        '<div class="jn-fd"><label for="ch">Name on card</label><input class="jn-in" id="ch" autocomplete="cc-name" value="' + esc(S.f.name) + '"></div>'
        : '<div class="jn-qr"><i>[PAYNOW QR]</i><p>Scan with your bank’s app and pay ' + esc(price) + ' to the Football Association of Singapore.</p></div>') +
      '<dl class="jn-tot"><div><dt>' + esc(T[0]) + ', one year</dt><dd>' + esc(price) + '</dd></div><div><dt>To pay today</dt><dd>' + esc(price) + '</dd></div></dl>' +
      '<button class="jn-btn" type="submit"' + (S.busy ? ' disabled' : '') + '>' + (S.busy ? '<i class="jn-sp"></i>Paying' : S.how === 'card' ? 'Pay ' + esc(price) : 'I have paid') + '</button>' +
      '<p class="jn-n c">' + (renew ? 'Your membership runs on from the day it ends.' : 'Your membership starts today.') + '</p></form>';
  }
  function done() {
    var mine = !junior;
    return '<div class="jn-done"><span class="jn-ok">' + I.tick + '</span><h2>' + (renew ? 'Renewed' : junior ? 'Junior Member added' : fam ? 'Your family is in' : 'You are ' + (/^[aeiou]/i.test(T[0]) ? 'an ' : 'a ') + esc(T[0])) + '</h2>' +
      '<p>' + esc(S.f.name) + (paid ? ' · to ' + day(until) : '') + '</p></div>' +
      '<dl class="jn-rc">' + (paid ? '<div><dt>Paid</dt><dd>' + esc(price) + ' by ' + (S.how === 'card' ? 'card' : 'PayNow') + '</dd></div>' : '') +
        '<div><dt>' + (paid ? 'Receipt' : 'Confirmation') + '</dt><dd>' + esc(S.f.email) + '</dd></div>' +
        (paid ? '<div><dt>Next payment</dt><dd>' + day(until) + '</dd></div>' : '') + '</dl>' +
      (mine ? '<a class="jn-btn" href="card.html' + esc(keep) + '">See your card</a>' : '') +
      '<a class="jn-btn two" href="' + esc(back) + '">Back to Membership</a>';
  }
  function draw() {
    var s = STEPS[S.at], n = STEPS.length - 1;
    box.innerHTML = '<header class="jn-top">' + (s === 'done' ? '<span class="jn-bk"></span>' : '<a class="jn-bk" href="' + esc(back) + '" data-back aria-label="Back">' + I.back + '</a>') +
        '<h1>' + (s === 'done' ? 'Membership' : renew ? 'Renew' : 'Join') + '</h1><span class="jn-bk"></span></header>' +
      (s === 'done' ? '' : '<ol class="jn-st" aria-label="Step ' + (S.at + 1) + ' of ' + n + '">' + STEPS.slice(0, n).map(function (x, i) { return '<li class="' + (i < S.at ? 'did' : i === S.at ? 'on' : '') + '"><i>' + (i < S.at ? I.tick : i + 1) + '</i>' + NAME[x] + '</li>'; }).join('') + '</ol>') +
      '<div class="jn-b">' + (s === 'details' ? details() : s === 'pay' ? pay() : done()) + '</div>';
    scrollTo(0, 0);
  }
  function read() { ['name', 'email', 'mobile', 'dob', 'jdob'].forEach(function (id) { var el = document.getElementById(id); if (el) S.f[id] = el.value.trim(); }); var o = document.getElementById('ok'); if (o) S.f.ok = o.checked; }
  function finish() { if (!junior && ti !== W.tier) W.join(ti); S.at = STEPS.length - 1; S.busy = false; draw(); }
  box.addEventListener('submit', function (e) {
    e.preventDefault(); var s = STEPS[S.at];
    if (s === 'details') {
      read(); S.bad = { name: !S.f.name, email: !/^\S+@\S+\.\S+$/.test(S.f.email), ok: !S.f.ok };
      if (S.bad.name || S.bad.email || S.bad.ok) { draw(); var b = box.querySelector('.bad'); if (b) b.focus(); return; }
      S.bad = {}; if (paid) { S.at++; draw(); } else finish();
    } else if (s === 'pay' && !S.busy) { S.busy = true; draw(); setTimeout(finish, 1300); }
  });
  box.addEventListener('click', function (e) {
    var h = e.target.closest('[data-how]'); if (h && !S.busy) { S.how = h.dataset.how; draw(); return; }
    if (e.target.closest('[data-back]') && S.at > 0 && !S.busy) { e.preventDefault(); S.at--; draw(); }
  });
  box.addEventListener('input', function (e) {
    var t = e.target; if (t.id === 'cn') t.value = t.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})(?=.)/g, '$1 ');
    else if (t.id === 'ce') { var v = t.value.replace(/\D/g, '').slice(0, 4); t.value = v.length > 2 ? v.slice(0, 2) + ' / ' + v.slice(2) : v; }
    else if (t.id === 'cc') t.value = t.value.replace(/\D/g, '').slice(0, 4);
  });
  draw();
})();
