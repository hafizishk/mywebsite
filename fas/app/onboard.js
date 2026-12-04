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
  function save() { try { localStorage.setItem('fas-acct', JSON.stringify({ in: acct.in, initial: acct.initial, teams: acct.teams, alerts: acct.alerts })); } catch (e) {} }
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
  // The opening (option A, picked 4 December): the Lions' anthem line-up comes up out of the dark under a passing light,
  // sinks into navy, and the crest rises with adidas and MSIG. A tap skips it. It plays on the first open only: the
  // installed app sends later opens straight to the home (android-app/launch.html).
  function splash() {
    clearTimeout(timer);
    var keep = ['adidas', 'MSIG'].map(function (n) { return TOP.partners.filter(function (p) { return p[0] === n; })[0]; }).filter(Boolean);
    var t = TEAMS[IDS.indexOf('lions')];
    app.innerHTML = '<section class="scr splash one film" data-skip="go">' +
      '<img class="bg" src="' + A + esc(t.img) + '" style="object-position:' + esc(t.pos) + '" alt=""><i class="veil"></i><i class="sweep"></i>' + crest +
      '<div class="spl">' + keep.map(function (p) { return '<img src="' + A + 'partners/' + esc(p[1]) + '" alt="' + esc(p[0]) + '">'; }).join('') + '</div></section>';
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!hold) timer = setTimeout(function () { go(1); }, still ? 1800 : 4200);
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
      '<form class="acct" id="f" novalidate><label for="email">An account keeps your teams and alerts on this app and the FAS website.</label>' +
      '<input id="email" type="email" inputmode="email" autocomplete="off" placeholder="Your email" value="' + esc(email) + '">' +
      '<button class="pill" type="submit">Create an account</button><button class="txt" type="button" id="skip">Continue without an account</button>' +
      '<p class="fine">This is a mock. Nothing you type is sent or saved.</p></form></div></section>';
    var f = document.getElementById('f'), e = document.getElementById('email');
    e.addEventListener('input', function () { email = e.value; e.classList.remove('bad'); });
    f.addEventListener('submit', function (ev) {
      ev.preventDefault(); var v = e.value.trim();
      if (!/\S+@\S+/.test(v)) { e.classList.add('bad'); e.placeholder = 'Enter your email'; e.focus(); return; }
      acct.in = true; acct.initial = (v.match(/[a-z]/i) || ['S'])[0]; done();
    });
    document.getElementById('skip').addEventListener('click', function () { acct.in = false; done(); });
  }
  function done() {
    save(); var k = new URLSearchParams();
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
    if ((b = t.closest('[data-follow]'))) { follow(b.dataset.follow, b.getAttribute('aria-pressed') !== 'true'); foot(); return; }
    if ((b = t.closest('[data-alert]'))) { var id = b.dataset.alert; acct.alerts[id] = !acct.alerts[id]; b.setAttribute('aria-pressed', acct.alerts[id]); return; }
    if ((b = t.closest('[data-go]'))) { go(+b.dataset.go); return; }
    if (t.closest('#all')) { var all = mine().length < TEAMS.length; IDS.forEach(function (id) { follow(id, all); }); foot(); return; }
    if (t.closest('#next') && mine().length) { save(); go(2); }
  });
  show();
})();
