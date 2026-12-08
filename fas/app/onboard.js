/* FAS supporters' app: the splash and the first run (option C, picked 4 December: pick your team first).
   Content is home-data.js (TOP): the partners, the teams and their photographs, the alerts and their words.
   Choices are kept in the website's own account store (fas-acct: {in, initial, teams, alerts}), so both share them.
   ?step=0 splash · 1 teams · 2 alerts and account.  &hold=1 keeps the splash up.
   &teams=lions,lionesses presets the teams followed. */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search), app = document.getElementById('app');
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var A = '../assets/', TEAMS = TOP.teams, IDS = TEAMS.map(function (t) { return t.id; });
  // each team's own photograph (TOP.teams), with the point a tall crop keeps in view. The Lions' anthem line-up is
  // too wide to stand tall, so their tile takes the huddle (home/lions-huddle.jpg); the anthem is behind step 2.
  var TALL = { lions: ['home/lions-huddle.jpg', '40% 50%'], lionesses: [0, '50% 50%'], u23: [0, '46% 50%'], u17: [0, '38% 50%'], u15: [0, '45% 50%'] };

  // ---- the account: the website's key and shape ----
  var acct = { in: false, initial: 'S', teams: [], alerts: {} };
  TOP.alerts.forEach(function (a) { acct.alerts[a[0]] = a[0] !== 'news'; });   // the website's defaults: match and tickets on, news off
  try {
    var s = JSON.parse(localStorage.getItem('fas-acct') || 'null');
    if (s && typeof s === 'object') {
      acct.in = !!s.in; acct.initial = String(s.initial || 'S').slice(0, 1);
      acct.teams = Array.isArray(s.teams) ? s.teams.map(String) : [];
      if (s.alerts) TOP.alerts.forEach(function (a) { acct.alerts[a[0]] = !!s.alerts[a[0]]; });
    }
  } catch (e) {}
  if (q.has('teams')) acct.teams = q.get('teams').split(',').filter(function (id) { return IDS.indexOf(id) >= 0; });
  function save() { try { var old = {}; try { old = JSON.parse(localStorage.getItem('fas-acct')) || {}; } catch (e2) {} old.in = acct.in; old.initial = acct.initial; old.teams = acct.teams; old.alerts = acct.alerts; localStorage.setItem('fas-acct', JSON.stringify(old)); } catch (e) {} }
  // the national teams followed here, in the app's order; anything else followed on the website (a club) is kept
  function mine() { return IDS.filter(function (id) { return acct.teams.indexOf(id) >= 0; }); }
  function names() { var n = mine().map(function (id) { return TEAMS[IDS.indexOf(id)].t; }); return n.length > 1 ? n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1] : n[0] || ''; }

  var I = {
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    tick: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
  };
  var crest = '<img class="crest" src="' + A + 'fas-crest.png" alt="Football Association of Singapore" width="600" height="600">';
  var step = Math.max(0, Math.min(2, parseInt(q.get('step') || '0', 10) || 0)), hold = q.get('hold'), timer, email = '', at = 0;

  function top(n) {
    return '<header class="top">' + (n === 1 ? crest : '<button class="rb" data-go="1" aria-label="Back">' + I.back + '</button>') +
      '<div class="prog" role="img" aria-label="Step ' + n + ' of 2"><i class="on"></i><i' + (n === 2 ? ' class="on"' : '') + '></i></div><span>' + n + ' of 2</span></header>';
  }

  // ---- 0: the crest, then the partners ----
  // one screen, after the Belgian FA's: the crest, with adidas and MSIG beneath it in white (Hafiz, 4 December)
  // ---- 0: the opening (opening.js), over a plain navy screen; then the teams ----
  function splash() {
    app.innerHTML = '<section class="scr splash"></section>';
    FASOpening.seen();
    FASOpening.play(function () { go(1); }, hold);
  }

  // ---- 1: the teams ----
  function label() { var n = mine().length; return n ? 'Continue with ' + n + (n === 1 ? ' team' : ' teams') : 'Follow a team to continue'; }
  function teams() {
    var m = mine();
    app.innerHTML = '<section class="scr s1">' + top(1) + '<h1>Which teams do you follow?</h1>' +
      '<p class="sub"><span>Swipe across. Follow one or more.</span><button class="txt" id="all"></button></p>' +
      '<div class="row" id="row">' + TEAMS.map(function (t, i) {
        var on = m.indexOf(t.id) >= 0, tall = TALL[t.id] || [0, t.pos];
        return '<article class="tile' + (on ? ' on' : '') + '" data-id="' + esc(t.id) + '"><img src="' + A + esc(tall[0] || t.img) + '" style="object-position:' + esc(tall[1]) + '" alt="">' +
          '<span class="n">' + (i + 1) + ' of ' + TEAMS.length + '</span><div class="f"><h2>' + esc(t.t) + '</h2><p class="s">' + esc(t.s) + '</p>' +
          '<button class="fol" data-follow="' + esc(t.id) + '" aria-pressed="' + on + '">' + I.tick + '<span>' + (on ? 'Following' : 'Follow') + '</span></button></div></article>';
      }).join('') + '</div><div class="foot"><button class="pill" id="next"></button></div></section>';
    var row = document.getElementById('row'); row.scrollLeft = at;
    row.addEventListener('scroll', function () { at = row.scrollLeft; }, { passive: true });
    foot();
  }
  function foot() {
    var n = mine().length, b = document.getElementById('next');
    b.textContent = label(); b.disabled = !n;
    document.getElementById('all').textContent = n === TEAMS.length ? 'Unfollow all' : 'Follow all';
  }
  function follow(id, on) {
    var i = acct.teams.indexOf(id);
    if (on && i < 0) acct.teams.push(id); else if (!on && i >= 0) acct.teams.splice(i, 1);
    var t = app.querySelector('.tile[data-id="' + id + '"]'), b = t.querySelector('.fol');
    t.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.lastChild.textContent = on ? 'Following' : 'Follow';
  }

  // ---- 2: alerts and the account ----
  function last() {
    var t = TEAMS[IDS.indexOf(mine()[0])] || TEAMS[0];
    app.innerHTML = '<section class="scr s2"><img class="ph" src="' + A + esc(t.img) + '" style="object-position:' + esc(t.pos) + '" alt="">' + top(2) +
      '<div class="body"><h1>Your alerts</h1><p class="for">' + (names() ? 'For ' + esc(names()) + '.' : 'For the teams you follow.') + '</p>' +
      '<div class="togs">' + TOP.alerts.map(function (a) { return '<button class="tog" data-alert="' + esc(a[0]) + '" aria-pressed="' + !!acct.alerts[a[0]] + '"><span><b>' + esc(a[1]) + '</b><small>' + esc(a[2]) + '</small></span><span class="sw"></span></button>'; }).join('') + '</div>' +
      '<div class="pf"><button type="button" class="su" data-signup>Sign up</button><h2>Or open a profile</h2>' + [FASwho.id === 'hafiz' ? FASwho : FASwho.other, FASwho.id === 'navin' ? FASwho : FASwho.other].map(function (p) {
        return '<button type="button" data-profile="' + p.id + '"><i>' + esc(p.initial) + '</i><span><b>' + esc(p.name) + '</b><small>' + esc(TOP.fanMember.tiers[p.tier][0]) + '</small></span>' + I.back + '</button>'; }).join('') +
      '<button type="button" class="txt gs" data-guest>Skip and enter as guest</button><button type="button" class="txt inst" id="inst">Install the app</button></div></div></section>';
    document.getElementById('inst').addEventListener('click', function () { FASwho.install(); });
  }
  function done(who) {
    save(); if (who) FASwho.set(who);   // who.js keeps which of the two example supporters is in use
    try { sessionStorage.setItem('fas-onb', '1'); localStorage.setItem('fas-first', '1'); } catch (e) {}
    var k = new URLSearchParams();
    ['at', 'look'].forEach(function (p) { if (q.get(p)) k.set(p, q.get(p)); });
    location.href = 'index.html' + (String(k) ? '?' + k : '');
  }

  function show() { clearTimeout(timer); if (step === 0) splash(); else if (step === 1) teams(); else last(); }
  function go(n) {
    step = n; hold = null; q.set('step', n); q.delete('hold'); q.delete('teams');
    try { history.pushState({ step: n }, '', '?' + q); } catch (e) {}
    show();
  }
  window.addEventListener('popstate', function (e) { step = e.state && e.state.step != null ? e.state.step : Math.max(0, Math.min(2, parseInt(new URLSearchParams(location.search).get('step') || '0', 10) || 0)); show(); });

  app.addEventListener('click', function (e) {
    var t = e.target, b;
    if ((b = t.closest('[data-skip]'))) { go(1); return; }
    if (t.closest('[data-signup]')) { acct.in = false; save(); var jk = new URLSearchParams(); ['at', 'look'].forEach(function (p) { if (q.get(p)) jk.set(p, q.get(p)); }); jk.set('from', 'onb'); location.href = 'join.html?' + jk; return; }
    if (t.closest('[data-guest]')) { acct.in = false; done(); return; }
    if ((b = t.closest('[data-profile]'))) { acct.in = true; acct.initial = b.querySelector('i').textContent; done(b.dataset.profile); return; }
    if ((b = t.closest('[data-follow]'))) { follow(b.dataset.follow, b.getAttribute('aria-pressed') !== 'true'); foot(); return; }
    if ((b = t.closest('[data-alert]'))) { var id = b.dataset.alert; acct.alerts[id] = !acct.alerts[id]; if (acct.alerts[id]) try { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission(); } catch (er) {} b.setAttribute('aria-pressed', acct.alerts[id]); return; }
    if ((b = t.closest('[data-go]'))) { go(+b.dataset.go); return; }
    if (t.closest('#all')) { var all = mine().length < TEAMS.length; IDS.forEach(function (id) { follow(id, all); }); foot(); return; }
    if (t.closest('#next') && mine().length) { save(); go(2); }
  });
  show();
})();
