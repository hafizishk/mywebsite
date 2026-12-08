/* FAS: signing up and joining, a mock (Hafiz, 8 December). Three steps on one screen, then done:
   1 your details (or Google), 2 the membership tier, 3 payment. Someone already signed in starts at 2; a renewal starts at 3;
   a tier with no price skips 3. Onboarding's "Sign up" and every member feature a guest taps lead here.
   Tiers and prices are TOP.fanMember, FAS's proposal. Nothing is sent anywhere and nothing is charged. */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search), M = TOP.fanMember, W = window.FASwho, app = document.getElementById('app'), box = document.getElementById('jn');
  var look = q.get('look'); try { look = look || localStorage.getItem('fas-look'); } catch (e) {}
  app.dataset.look = look === 'light' ? 'light' : 'glass';
  function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var acct = {}; try { acct = JSON.parse(localStorage.getItem('fas-acct')) || {}; } catch (e) {}
  var inn = q.has('in') ? q.get('in') !== '0' : !!acct.in, onb = q.get('from') === 'onb';
  var OPT = M.tiers.map(function (t, i) { return { k: String(i), t: t, ti: i }; }); if (M.family) OPT.push({ k: 'f', t: M.family, ti: 1 });
  var cost = function (o) { return (String(o.t[1]).match(/\$\s?\d+/) || [''])[0]; };
  var k0 = q.get('tier'), first = OPT.filter(function (o) { return o.k === k0; })[0];
  var renew = !!(inn && first && first.k !== 'f' && first.ti === W.tier && cost(first));
  var now = q.get('at') ? new Date(q.get('at')) : new Date(), until = new Date(now); until.setFullYear(until.getFullYear() + 1);
  var day = function (d) { return d.getDate() + ' ' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][d.getMonth()] + ' ' + d.getFullYear(); };
  var keep = (function () { var b = new URLSearchParams(location.search); ['tier', 'from', 'in', 'who'].forEach(function (n) { b.delete(n); }); b = b.toString(); return b ? '?' + b : ''; })();
  var back = onb ? 'onboard.html' + (keep ? keep + '&' : '?') + 'step=2' : 'tickets.html' + (keep ? keep + '&' : '?') + 'tab=member';
  var STEPS = ['details', 'tier', 'pay', 'done'], START = renew ? 2 : inn ? 1 : 0;
  var S = { at: START, k: first ? first.k : '1', how: 'card', busy: false, google: false, f: { name: inn ? W.name : '', email: inn ? W.email : '', mobile: '', dob: '', jdob: '', ok: false }, bad: {} };
  var T, ti, price, paid, junior, fam;
  function choose(k) { var o = OPT.filter(function (x) { return x.k === k; })[0] || OPT[1]; S.k = o.k; T = o.t; ti = o.ti; price = cost(o); paid = !!price; fam = o.k === 'f'; junior = o.k === '2'; }
  choose(S.k);
  var I = { back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
            tick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 12.5l4.3 4.3L18.5 7.8"/></svg>' };
  var NAME = { details: 'Details', tier: 'Membership', pay: 'Payment' };

  function fd(id, label, type, extra) { return '<div class="jn-fd"><label for="' + id + '">' + label + '</label><input class="jn-in' + (S.bad[id] ? ' bad' : '') + '" id="' + id + '" type="' + type + '" value="' + esc(S.f[id] || '') + '" ' + (extra || '') + '></div>'; }
  function summary() {
    return '<div class="jn-sum"><img src="../assets/fas-crest.png" alt="" width="44" height="44"><span><b>' + esc(T[0]) + '</b><small>' + (paid ? 'One year, to ' + day(until) : esc(M.rows[0][0])) + '</small></span><strong>' + (paid ? esc(price) : 'No charge') + '</strong></div>';
  }
  function details() {
    return '<div class="jn-hd"><h2>Create your account</h2><p>One account for the app, tickets and the store.</p></div>' +
      '<button type="button" class="jn-g" data-google' + (S.busy ? ' disabled' : '') + '><img src="../assets/brands/google-g.png" alt="" width="22" height="22">Continue with Google</button><p class="jn-or">or</p>' +
      '<form class="jn-f" novalidate>' +
      fd('name', 'Full name', 'text', 'autocomplete="name"') + fd('email', 'Email', 'email', 'autocomplete="email" inputmode="email"') +
      fd('mobile', 'Mobile number', 'tel', 'autocomplete="tel" inputmode="tel"') + fd('dob', 'Date of birth', 'date', 'autocomplete="bday"') +
      '<label class="jn-tk"><input type="checkbox" id="ok"' + (S.f.ok ? ' checked' : '') + (S.bad.ok ? ' class="bad"' : '') + '><span>I agree to the <a href="terms.html' + esc(keep) + '">terms of use</a></span></label>' +
      '<button class="jn-btn" type="submit">Continue</button></form>' +
      '<p class="jn-n c">Have an account? <a href="me.html' + esc(keep ? keep + '&' : '?') + 'sign=in">Sign in</a></p>';
  }
  // the chart from the Membership screen (tickets.js compare()): every row of TOP.fanMember, the chosen tier's column lit
  function chart() {
    var ph = function (x) { return esc(x).replace(/\[[^\]]+\]/g, function (y) { return '<span class="ph-f">' + y + '</span>'; }); };
    return '<h2 class="jn-h">What each tier gives</h2><div class="cmp" role="table" aria-label="The tiers compared"><div class="cmp-h" role="row"><span role="columnheader">What you get</span>' + M.tiers.map(function (t, i) {
        return '<span role="columnheader" class="' + (i === ti ? 'on' : '') + '"><b>' + esc(t[0].replace(/ Member$/, '')) + '</b><small>' + (i ? esc(String(t[1]).split(' ')[0]) : '&nbsp;') + '</small></span>'; }).join('') + '</div>' +
      M.rows.map(function (r) { return '<div class="cmp-r" role="row"><span role="rowheader">' + esc(r[0]) + (r[2] ? '<small>' + ph(r[2]) + '</small>' : '') + '</span>' + M.tiers.map(function (t, i) {
        var y = r[1].charAt(i) === '1'; return '<span role="cell" class="' + (i === ti ? 'on' : '') + '" aria-label="' + (y ? 'Yes' : 'No') + '">' + (y ? I.tick : '<i></i>') + '</span>'; }).join('') + '</div>'; }).join('') + '</div>';
  }
  function tier() {
    return '<div class="jn-hd"><h2>Choose your membership</h2><p>You can change it later.</p></div><form class="jn-f t" novalidate><div class="jn-ts" role="radiogroup" aria-label="Membership">' +
      OPT.map(function (o) { var on = o.k === S.k, mine = inn && o.k !== 'f' && o.ti === W.tier, c = cost(o);
        return '<button type="button" role="radio" aria-checked="' + on + '" data-tier="' + o.k + '"><i>' + I.tick + '</i><span><b>' + esc(o.t[0]) + (mine ? '<em>Your tier</em>' : '') + '</b><small>' + esc(c ? o.t[2] : M.rows[0][0]) + '</small></span><strong>' + (c ? esc(c) + '<small>a year</small>' : 'No charge') + '</strong></button>'; }).join('') + '</div>' + chart() +
      (junior ? '<h2 class="jn-h">The junior</h2>' + fd('jdob', 'Their date of birth', 'date') + '<p class="jn-n">You hold their card on your account.</p>' : '') +
      '<button class="jn-btn" type="submit"' + (S.busy ? ' disabled' : '') + '>' + (paid ? 'Continue to payment' : inn && ti === W.tier ? 'Done' : 'Join') + '</button></form>';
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
    return '<div class="jn-done"><span class="jn-ok">' + I.tick + '</span><h2>' + (renew ? 'Renewed' : !paid && !inn ? 'You are in' : junior ? 'Junior Member added' : fam ? 'Your family is in' : 'You are ' + (/^[aeiou]/i.test(T[0]) ? 'an ' : 'a ') + esc(T[0])) + '</h2>' +
      '<p>' + esc(S.f.name) + (paid ? ' · to ' + day(until) : '') + '</p></div>' +
      '<dl class="jn-rc">' + (paid ? '<div><dt>Paid</dt><dd>' + esc(price) + ' by ' + (S.how === 'card' ? 'card' : 'PayNow') + '</dd></div>' : '') +
        '<div><dt>' + (paid ? 'Receipt' : 'Confirmation') + '</dt><dd>' + esc(S.f.email) + '</dd></div>' +
        (paid ? '<div><dt>Next payment</dt><dd>' + day(until) + '</dd></div>' : '') + '</dl>' +
      '<a class="jn-btn" href="card.html' + esc(keep) + '">See your card</a>' +
      '<a class="jn-btn two" href="index.html' + esc(keep) + '">Go to Home</a>';
  }
  function draw() {
    var s = STEPS[S.at];
    box.innerHTML = '<header class="jn-top">' + (s === 'done' ? '<span class="jn-bk"></span>' : '<a class="jn-bk" href="' + esc(back) + '" data-back aria-label="Back">' + I.back + '</a>') +
        '<h1>' + (s === 'done' ? 'Membership' : renew ? 'Renew' : inn ? 'Join' : 'Sign up') + '</h1><span class="jn-bk"></span></header>' +
      (s === 'done' ? '' : '<ol class="jn-st" aria-label="Step ' + (S.at + 1) + ' of 3">' + STEPS.slice(0, 3).map(function (x, i) { return '<li class="' + (i < S.at ? 'did' : i === S.at ? 'on' : '') + '"><i>' + (i < S.at ? I.tick : i + 1) + '</i>' + NAME[x] + '</li>'; }).join('') + '</ol>') +
      '<div class="jn-b">' + (s === 'details' ? details() : s === 'tier' ? tier() : s === 'pay' ? pay() : done()) + '</div>';
    scrollTo(0, 0);
  }
  function read() { ['name', 'email', 'mobile', 'dob', 'jdob'].forEach(function (id) { var el = document.getElementById(id); if (el) S.f[id] = el.value.trim(); }); var o = document.getElementById('ok'); if (o) S.f.ok = o.checked; }
  function finish() {
    var pid = W.id;
    if (!inn) { if (S.google) { W.enter('hafiz'); pid = 'hafiz'; } else { W.signup(S.f.name, S.f.email); pid = 'me'; } }
    if (!junior && (!inn || ti !== W.tier)) W.join(ti, pid);
    try { sessionStorage.setItem('fas-onb', '1'); } catch (e) {}
    S.at = 3; S.busy = false; draw();
  }
  box.addEventListener('submit', function (e) {
    e.preventDefault(); var s = STEPS[S.at]; if (S.busy) return;
    if (s === 'details') {
      read(); S.bad = { name: !S.f.name, email: !/^\S+@\S+\.\S+$/.test(S.f.email), ok: !S.f.ok };
      if (S.bad.name || S.bad.email || S.bad.ok) { draw(); var b = box.querySelector('.bad'); if (b) b.focus(); return; }
      S.bad = {}; S.at = 1; draw();
    } else if (s === 'tier') { read(); if (paid) { S.at = 2; draw(); } else finish(); }
    else if (s === 'pay') { S.busy = true; draw(); setTimeout(finish, 1300); }
  });
  box.addEventListener('click', function (e) {
    if (S.busy) { if (e.target.closest('[data-back]')) e.preventDefault(); return; }
    var h = e.target.closest('[data-how]'); if (h) { S.how = h.dataset.how; draw(); return; }
    var t = e.target.closest('[data-tier]'); if (t) { read(); choose(t.dataset.tier); var y = scrollY; draw(); scrollTo(0, y); return; }
    if (e.target.closest('[data-google]')) { S.google = true; S.busy = true; S.f.name = 'Hafiz'; S.f.email = 'hafiz@example.com'; draw(); setTimeout(function () { S.busy = false; S.at = 1; draw(); }, 900); return; }
    if (e.target.closest('[data-back]') && S.at > START) { e.preventDefault(); S.at--; draw(); }
  });
  box.addEventListener('input', function (e) {
    var t = e.target; if (t.id === 'cn') t.value = t.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})(?=.)/g, '$1 ');
    else if (t.id === 'ce') { var v = t.value.replace(/\D/g, '').slice(0, 4); t.value = v.length > 2 ? v.slice(0, 2) + ' / ' + v.slice(2) : v; }
    else if (t.id === 'cc') t.value = t.value.replace(/\D/g, '').slice(0, 4);
  });
  draw();
})();
