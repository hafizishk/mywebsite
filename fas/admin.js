/* FAS admin. One IIFE: state A, page functions returning HTML, one render(), one delegated click handler on data-*.
   Until the database is in, applications and course switches live in this browser (localStorage), shared with the site. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var E = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var get = function (k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  var set = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var A = { page: (location.hash || '#overview').slice(1), tab: 'apps', status: 'all', course: '', sel: null, q: '', look: get('fas-admin-look', 'dark') };
  if (A.page === 'referees') A.tab = 'asg';
  var C = TOP.coachCourses, ALLC = C.concat([TOP.refCourse]), courseT = function (id) { var c = ALLC.filter(function (x) { return x.id === id; })[0]; return c ? c.t : id; };
  var STAT = { 'new': ['New', 'new'], short: ['Shortlisted', 'short'], offer: ['Offered a place', 'offer'], wait: ['Waitlist', 'wait'], no: ['Not selected', 'no'] };

  // sample applications, so the screens can be seen before a real one arrives. Marked Sample; cleared with one button.
  if (!get('fas-apps-seeded', 0)) {
    var smp = function (n, course, o) { var r = { sample: 1, ref: 'FAS-C-S0' + n, first: 'Sample', last: 'Applicant ' + n, course: course, courseT: courseT(course), status: 'new', at: '2026-12-0' + n + 'T09:00:00.000Z', email: '[EMAIL]', mobile: '[MOBILE]', gender: '[GENDER]', nationality: '[NATIONALITY]', birthCountry: '[COUNTRY]', idno: '[ID]', occupation: '[OCCUPATION]', street: '[ADDRESS]', country: '[COUNTRY]', postal: '[POSTAL]', kFirst: '[NEXT OF KIN]', kLast: '', kEmail: '[EMAIL]', jersey: 'M', shorts: 'M', english: true, med: 'No', coaching: 'No', member: 'No', age: 0 }; Object.keys(o).forEach(function (k) { r[k] = o[k]; }); return r; };
    set('fas-apps', get('fas-apps', []).concat([smp(3, 'c-dip', { age: 31, coaching: 'Yes', club: '[CLUB]', ageGroup: 'Under-12' }), smp(2, 'icc', { age: 24 }), smp(1, 'icc-w', { age: 19, med: 'Yes', medNote: '[MEDICAL NOTE]', memo: true, status: 'short' })]));
    set('fas-apps-seeded', 1);
  }
  var apps = function () { return get('fas-apps', []); };
  var saveApp = function (ref, fn) { var L = apps(); L.forEach(function (a) { if (a.ref === ref) fn(a); }); set('fas-apps', L); };
  var isOpen = TOP.courseOpen, when = function (s) { var d = new Date(s); return d.getDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()] + ' ' + d.getFullYear(); };

  var IC = { cup: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5c0 2.700 1.300 4.200 3.300 4.500M16 6h3c0 2.700-1.300 4.200-3.300 4.500M12 13v4M8.500 20h7M10 17h4"/>', squads: '<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.400"/><path d="M2.500 19c.7-3.200 2.800-4.800 5.500-4.800s4.800 1.600 5.500 4.800M15 14.300c2.600-.3 5 1.100 6 4.200"/>', overview: '<path d="M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-3H4zM14 7h6V4h-6z"/>', news: '<path d="M5 5h11v14H5zM16 9h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5"/>', matches: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8.2l3.6 2.6-1.4 4.2H9.800l-1.400-4.200z"/>', home: '<path d="M4 11l8-6.500 8 6.500v8.500H4zM10 19.500v-5h4v5"/>', docs: '<path d="M7 3.500h7l4 4v13H7zM14 3.500v4h4M10 12h5M10 16h5"/>', partners: '<path d="M8 12l3 3 5-6M4 6h16v12H4z"/>', coaching: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>', referees: '<circle cx="9" cy="14" r="5"/><path d="M13.500 10.500L20 8v4l-5.500 1.500"/>', clubs: '<path d="M12 3.500l7 2.500v6c0 4-3 7-7 8.500-4-1.500-7-4.500-7-8.500V6z"/>', comps: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3M12 13v4M9 20h6"/>', post: '<path d="M20.500 3.500L3.500 10.500l6.500 3 3 6.500zM10 13.500l4.500-4.500"/>', rewards: '<path d="M4.500 11h15v9h-15zM3.500 7.500h17V11h-17zM12 7.500V20M12 7.500C10.500 4 6.500 4.200 7 7.500M12 7.500c1.500-3.500 5.500-3.300 5 0"/>', fans: '<circle cx="9" cy="9" r="3.200"/><path d="M3.500 19c.8-3 2.800-4.500 5.500-4.500s4.700 1.500 5.500 4.500M16 6.200a3 3 0 0 1 0 5.600M17.500 14.800c1.600.6 2.600 2 3 4.200"/>', tickets: '<path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z"/>', alerts: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20.500h4"/>', settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M5.600 18.400l2.100-2.100M16.300 7.700l2.100-2.100"/>' };
  var icon = function (k) { return '<svg viewBox="0 0 24 24">' + IC[k] + '</svg>'; };
  // each part of the office has its own colour (Hafiz, 8 Dec, option C): w Website, f Football, s Supporters, x Office, o Overview
  var secOf = function (k) { var r = 'o'; NAV.forEach(function (g) { if (g[1].indexOf(k) >= 0) r = ({ Website: 'w', Football: 'f', Supporters: 's', Office: 'x' })[g[0]] || 'o'; }); return r; };
  var tile = function (k) { return '<svg class="tile" viewBox="0 0 24 24">' + IC[k] + '</svg>'; };
  var src = function (u) { return !u ? '' : /^(https?:|data:|assets\/)/.test(u) ? u : 'assets/' + u; };
  var NAV = [['', ['overview']], ['Website', ['home', 'news', 'matches', 'docs', 'partners']], ['Football', ['squads', 'coaching', 'referees', 'comps', 'cup', 'clubs']], ['Supporters', ['post', 'rewards', 'fans', 'tickets', 'alerts']], ['Office', ['settings']]];
  var head = function (t, p, right) { return '<div class="h"><div><h2>' + t + '</h2>' + (p ? '<p>' + p + '</p>' : '') + '</div>' + (right || '') + '</div>'; };

  // ---- pages ----
  function overview() {
    var L = apps(), nw = L.filter(function (a) { return a.status === 'new'; }).length, op = C.filter(isOpen), nx = TOP.matches.filter(function (m) { return !m.score && m.team !== 'spl' && m.date >= '2026-12-03'; })[0], lead = TOP.news[0];
    var todo = [];
    if (nw) todo.push(['', nw + ' new course application' + (nw > 1 ? 's' : '') + ' to screen', 'Coaching and Referees', 'coaching']);
    var rq = get('fas-refreq', []).filter(function (r) { return r.status === 'new'; }).length; if (rq) todo.push(['', rq + ' request' + (rq > 1 ? 's' : '') + ' for a referee', 'Referees', 'referees']);
    var rdn = 0, rAS = get('fas-refasg', {}), rAN = get('fas-refappt', {}); Object.keys(rAS || {}).forEach(function (k) { var a = rAS[k] || {}; if (rAN[k] === 'no' && a.sent && ['r', 'a1', 'a2', 'f4'].some(function (r) { return a[r] === rfMe() && a.sent[r] === rfMe(); })) rdn++; }); if (rdn) todo.push(['', rdn + ' referee appointment' + (rdn > 1 ? 's' : '') + ' declined', 'Referees · choose another referee', 'referees']);
    var rna = rfRefs().filter(function (r) { return rfState(r)[0] !== 'Ready'; }).length; if (rna) todo.push(['a', rna + (rna === 1 ? ' referee needs' : ' referees need') + ' a renewal or a test', 'Referees · the register', 'referees']);
    var rr = get('fas-refrep', []).filter(function (r) { return r.status === 'new'; }); if (rr.length) todo.push(['', rr.length + ' referee match report' + (rr.length > 1 ? 's' : '') + ' to read', rr[0].match + ' · ' + rr[0].ref, 'referees']);
    op.forEach(function (c) { if (/closes|by /.test(c.st)) todo.push(['a', c.t, c.st, 'coaching']); });
    [['Gate times and parking for Saturday’s match', 'Matches'], ['Next Refereeing Basic Course date', 'Referees'], ['Kit size chart for the course form', 'Coaching']].forEach(function (x) { todo.push(['g', x[0], 'FAS to confirm · ' + x[1], null]); });
    return '<div class="stats"><button class="st g" data-s="f" data-page="coaching">' + tile('coaching') + '<small>New applications</small><b>' + nw + '</b><span>' + L.length + ' in all</span></button><button class="st g" data-s="f" data-page="coaching" data-tab="courses">' + tile('coaching') + '<small>Courses taking applications</small><b>' + op.length + '</b><span>of ' + C.length + ' courses</span></button>' +
      '<div class="st g" data-s="w"><small>Next match</small>' + (nx && nx.h[2] && nx.a[2] ? '<div class="fl"><img src="' + E(src(nx.h[2])) + '" alt=""><i>v</i><img src="' + E(src(nx.a[2])) + '" alt=""></div>' : '') + '<b class="t">' + (nx ? E(nx.h[1] + ' v ' + nx.a[1]) : 'None listed') + '</b><span>' + (nx ? E(nx.label) + ' · ' + when(nx.date) + ' · ' + E(nx.venue) : '') + '</span></div><div class="st g' + (lead.img ? ' pic' : '') + '" data-s="w"><small>Lead story</small><b class="t">' + E(lead.t) + '</b><span>' + when(lead.date) + '</span>' + (lead.img ? '<div class="ph" style="background-image:url(\'' + E(src(lead.img)) + '\')"></div>' : '') + '</div></div>' +
      advCard() +
      '<div class="two"><div class="g pad">' + head('Needs attention') + '<ul class="todo">' + todo.map(function (t) { return '<li><i class="dot ' + t[0] + '"></i><span><b>' + E(t[1]) + '</b><small>' + E(t[2]) + '</small></span>' + (t[3] ? '<button class="btn line sm" data-page="' + t[3] + '">Open</button>' : '') + '</li>'; }).join('') + '</ul></div>' +
      '<div class="g pad">' + head('Modules', 'What this dashboard runs.') + '<div class="mods">' + [['coaching', 'Coaching', 'Courses and applications.'], ['referees', 'Referees', 'Course and match requests.'], ['news', 'News', 'Stories on the site.'], ['docs', 'Documents', 'The library.'], ['tickets', 'Tickets', 'Matches on sale.'], ['fans', 'Supporters', 'Accounts and alerts.']].map(function (m) { return '<button class="mod" data-s="' + secOf(m[0]) + '" data-page="' + m[0] + '">' + tile(m[0]) + '<b>' + m[1] + '</b><small>' + m[2] + '</small></button>'; }).join('') + '</div></div></div>';
  }

  // ---- match advisory (7 Dec): one line from the office to every open page of the site and the app, over the live link ----
  var ADVP = ['Gates open at 5.30pm. Come early: bag checks at every gate.', 'Heavy rain: kick-off is delayed by 30 minutes. Please stay under cover.', 'Stadium MRT is crowded. Use Gate 3 for the shortest queue.', 'Car park B is full. Kallang Wave Mall still has spaces.'];
  var advD = '';
  function advNow() { var a = get('fas-adv', null); return a && a.text && Date.now() - a.at < 3 * 3600e3 ? a : null; }
  function advCard() {
    var a = advNow(), ok = window.FASLIVE && FASLIVE.ok();
    return '<div class="g pad adv">' + head('Match advisory', 'One line to every supporter with the site or the app open. It arrives in a second or two.') +
      '<div class="adv-r"><input id="advT" maxlength="140" placeholder="Type the advisory, or pick one below" value="' + E(advD) + '"><button class="btn red" id="advGo">Send now</button></div>' +
      '<div class="adv-p">' + ADVP.map(function (t, i) { return '<button class="chip" data-advp="' + i + '">' + E(t) + '</button>'; }).join('') + '</div>' +
      '<p class="adv-s">' + (a ? '<i class="dot"></i><span><b>Showing now:</b> ' + E(a.text) + '</span><button class="btn line sm" id="advOff">Take it down</button>' : '<i class="dot g"></i><span>Nothing is showing.</span>') + '<em class="' + (ok ? 'ok' : '') + '" id="advL">' + (ok ? 'Live link on' : 'Connecting…') + '</em></p></div>';
  }
  if (window.FASLIVE) {
    FASLIVE.on('up', function () { var l = $('#advL'); if (l) { l.textContent = 'Live link on'; l.className = 'ok'; } });
    FASLIVE.on('adv?', function () { var a = advNow(); if (a) FASLIVE.send('adv', a); });
  }
  document.addEventListener('click', function (e) {
    var p = e.target.closest('[data-advp]'); if (p) { advD = ADVP[+p.dataset.advp]; render(); return; }
    if (e.target.id === 'advGo') { var t = (advD || '').trim(); if (!t) { $('#advT').focus(); return; } advD = ''; var a = { id: 'a' + Date.now().toString(36), text: t.slice(0, 140), at: Date.now() }; set('fas-adv', a); if (window.FASLIVE) FASLIVE.send('adv', { id: a.id, text: a.text, at: a.at, fresh: 1 }); render(); }
    if (e.target.id === 'advOff') { set('fas-adv', null); if (window.FASLIVE) FASLIVE.send('adv', { clear: 1 }); render(); }
  });
  document.addEventListener('input', function (e) { if (e.target.id === 'advT') advD = e.target.value; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'advT') $('#advGo').click(); });

  function people(dept) {
    var RF = dept === 'ref', TT = RF ? 'Referees' : 'Coaching', C = RF ? [TOP.refCourse] : TOP.coachCourses, L = apps().filter(function (a) { return (a.dept || 'coach') === dept; }), RQ = get('fas-refreq', []);
    if (RF && A.tab === 'req') return requests(RQ, L);
    if (RF && /^(asg|reg|rep|path)$/.test(A.tab)) return refDesk(L, RQ);
    var tabs = RF ? rfTabs(L, RQ) : '<div class="tabs"><button class="tab' + (A.tab === 'apps' ? ' on' : '') + '" data-tab="apps">Applications<span>' + L.length + '</span></button><button class="tab' + (A.tab === 'courses' ? ' on' : '') + '" data-tab="courses">Courses<span>' + C.length + '</span></button></div>';
    if (A.tab === 'courses') return '<div class="g pad">' + head(TT, RF ? 'Switch the course on when the next intake is set. The Apply button appears on the website’s Referees page straight away.' : 'Switch a course on and the Apply button appears on the website’s coach education page straight away.', tabs) +
      '<table><thead><tr><th>Course</th><th>What the site says</th><th>Applications</th><th>Taking applications</th><th></th></tr></thead><tbody>' + C.map(function (c) { var n = L.filter(function (a) { return a.course === c.id; }).length, on = isOpen(c); return '<tr><td><b>' + E(c.t) + '</b><small>' + E(c.s) + '</small></td><td>' + E(on && !c.open ? 'Applications open' : !on && c.open ? 'Applications closed' : c.st) + '</td><td>' + (n ? '<button class="btn line sm" data-course="' + c.id + '">' + n + ' · View</button>' : '<span class="note">None yet</span>') + '</td><td><button class="sw' + (on ? ' on' : '') + '" data-sw="' + c.id + '" aria-pressed="' + on + '" aria-label="Taking applications for ' + E(c.t) + '"></button></td><td><a class="btn line sm" href="course.html?id=' + c.id + '" target="_blank">See on site</a></td></tr>'; }).join('') + '</tbody></table>' +
      '<p class="note" style="margin-top:14px">Dates, fees and capacity per course come next: [CAPACITY PER COURSE: FAS TO CONFIRM].</p></div>';
    var cnt = function (s) { return L.filter(function (a) { return (s === 'all' || a.status === s) && (!A.course || a.course === A.course); }).length; };
    var F = L.filter(function (a) { return (A.status === 'all' || a.status === A.status) && (!A.course || a.course === A.course) && (!A.q || (a.first + ' ' + a.last + ' ' + a.ref + ' ' + a.email).toLowerCase().indexOf(A.q) >= 0); });
    var sel = A.sel && L.filter(function (a) { return a.ref === A.sel; })[0];
    var list = '<div class="g pad">' + head(TT, 'Every application sent from the website’s course form lands here.', tabs) +
      '<div class="bar"><div class="tabs">' + [['all', 'All']].concat(Object.keys(STAT).map(function (k) { return [k, STAT[k][0]]; })).map(function (s) { return '<button class="tab' + (A.status === s[0] ? ' on' : '') + '" data-status="' + s[0] + '">' + s[1] + '<span>' + cnt(s[0]) + '</span></button>'; }).join('') + '</div><span class="sp"></span>' +
      '<select class="in" id="fCourse" aria-label="Course"><option value="">All courses</option>' + C.map(function (c) { return '<option value="' + c.id + '"' + (A.course === c.id ? ' selected' : '') + '>' + E(c.t) + '</option>'; }).join('') + '</select><button class="btn line sm" data-csv>Download CSV</button></div>' +
      (F.length ? '<table><thead><tr><th>Applicant</th><th>Course</th><th>Age</th><th>Coaching now</th><th>Received</th><th>Status</th></tr></thead><tbody>' + F.map(function (a) { return '<tr class="row' + (A.sel === a.ref ? ' sel' : '') + '" data-app="' + E(a.ref) + '" tabindex="0"><td><b>' + E(a.first + ' ' + a.last) + '</b>' + (a.sample ? ' <span class="tag">Sample</span>' : '') + '<small>' + E(a.ref) + '</small></td><td>' + E(a.courseT || courseT(a.course)) + '</td><td>' + E(a.age) + '</td><td>' + E(a.coaching) + (a.club ? '<small>' + E(a.club) + '</small>' : '') + '</td><td>' + when(a.at) + '</td><td><span class="tag ' + STAT[a.status][1] + '">' + STAT[a.status][0] + '</span></td></tr>'; }).join('') + '</tbody></table>' : '<p class="empty">No applications here yet. ' + (RF ? 'Switch the course on under Course, then <a href="apply.html?type=ref" target="_blank">open the course form</a>' : '<a href="apply.html" target="_blank">Open the course form</a>') + ' and send one to see it arrive.</p>') +
      (L.some(function (a) { return a.sample; }) ? '<p class="note" style="margin-top:14px">Rows marked Sample are placeholders for this mock. <a href="#" data-clear>Remove the samples</a></p>' : '') + '</div>';
    if (!sel) return '<div class="split one">' + list + '</div>';
    var row = function (k, v) { return v === '' || v == null ? '' : '<div><dt>' + k + '</dt><dd>' + E(v) + '</dd></div>'; };
    var checks = [[sel.age >= (RF ? 15 : 18), 'Aged ' + (RF ? 15 : 18) + ' or older (' + sel.age + ')'], [!!sel.english, RF ? 'Confirms good written and spoken English' : 'Confirms spoken English'], [sel.med !== 'Yes' || !!sel.memo, sel.med === 'Yes' ? 'Medical condition declared, doctor’s memo confirmed' : 'No medical condition declared'], [!/@(yahoo|ymail|rocketmail)\./i.test(sel.email || ''), 'Email address can receive FAS mail']];
    if (RF) { checks.push([!!sel.fit, 'Confirms physically fit'], [!!sel.record, 'Confirms no disciplinary record']); if (sel.age < 21) checks.push([!!sel.consent, 'Under 21: parental consent given']); if (sel.age > 35) checks.push([!!sel.clear, 'Above 35: will obtain medical clearance']); }
    return '<div class="split">' + list + '<aside class="g pad det"><div class="h"><div><h3>' + E(sel.first + ' ' + sel.last) + '</h3><p class="note" style="margin:4px 0 0">' + E(sel.ref) + ' · received ' + when(sel.at) + '</p></div><button class="ib" data-close aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<span class="tag ' + STAT[sel.status][1] + '">' + STAT[sel.status][0] + '</span><ul class="chk">' + checks.map(function (c) { return '<li class="' + (c[0] ? '' : 'x') + '"><i>' + (c[0] ? '✓' : '!') + '</i>' + E(c[1]) + '</li>'; }).join('') + '</ul>' +
      '<div class="acts"><button class="btn sm" data-set="short">Shortlist</button><button class="btn sm" data-set="offer">Offer a place</button><button class="btn line sm" data-set="wait">Waitlist</button><button class="btn line sm" data-set="no">Not selected</button></div>' +
      '<h4>Course</h4><dl>' + row('Course', sel.courseT || courseT(sel.course)) + '</dl>' +
      '<h4>About</h4><dl>' + row('Gender', sel.gender) + row('Date of birth', sel.dob) + row('Country of birth', sel.birthCountry) + row('Nationality', sel.nationality) + row('Residency', sel.resident) + row('Football played', sel.played) + row('NRIC or passport', sel.idno) + row('Occupation', sel.occupation) + row('Coaching now', sel.coaching) + row('FAS member', sel.member) + row('Club or academy', sel.club) + row('Age group', sel.ageGroup) + '</dl>' +
      '<h4>Contact</h4><dl>' + row('Email', sel.email) + row('Mobile', sel.mobile) + row('Address', [sel.street, sel.city, sel.country, sel.postal].filter(Boolean).join(', ')) + row('Next of kin', [sel.kFirst, sel.kLast].filter(Boolean).join(' ') + (sel.kRel ? ' (' + sel.kRel + ')' : '')) + row('Their email', sel.kEmail) + row('Their phone', sel.kPhone) + '</dl>' +
      '<h4>Health and kit</h4><dl>' + row('Medical', sel.med) + row('Details', sel.medNote) + row('Jersey', sel.jersey) + row('Shorts', sel.shorts) + '</dl>' +
      '<h4>Note for the team</h4><textarea class="in" id="appNote" rows="3" placeholder="Only staff see this.">' + E(sel.note || '') + '</textarea></aside></div>';
  }

  function requests(RQ, L) {
    var tabs = rfTabs(L, RQ);
    var ST = { 'new': ['New', 'new'], ok: ['Confirmed', 'offer'], no: ['Declined', 'no'] };
    return '<div class="g pad">' + head('Referees', 'Requests sent from Get a referee on the website. $70 per match official, paid to the officials.', tabs) +
      (RQ.length ? '<table><thead><tr><th>Match</th><th>When and where</th><th>Officials</th><th>Requested by</th><th>Status</th><th></th></tr></thead><tbody>' + RQ.map(function (r) { return '<tr><td><b>' + E(r.teamA + ' v ' + r.teamB) + '</b><small>' + E(r.ref) + ' · ' + E(r.mins) + (r.remarks ? ' · ' + E(r.remarks) : '') + '</small></td><td>' + E(when(r.date)) + ', ' + E(r.time) + '<small>' + E(r.venue) + '</small></td><td>' + r.officials + '<small>$' + 70 * r.officials + '</small></td><td>' + E(r.first + ' ' + r.last) + '<small>' + E(r.mobile) + ' · ' + E(r.email) + '</small></td><td><span class="tag ' + ST[r.status][1] + '">' + ST[r.status][0] + '</span></td><td style="white-space:nowrap">' + (r.status === 'new' ? '<button class="btn sm" data-rq="' + E(r.ref) + '" data-to="ok">Confirm</button> <button class="btn line sm" data-rq="' + E(r.ref) + '" data-to="no">Decline</button>' : '') + '</td></tr>'; }).join('') + '</tbody></table>' : '<p class="empty">No requests yet. <a href="getref.html" target="_blank">Open Get a referee</a> and send one to see it arrive.</p>') +
      '<p class="note" style="margin-top:14px">A confirmed request joins the Assignments tab, where named referees are put on it.</p></div>';
  }

  // ---- Referees: the register, assignments and match reports (Hafiz, 9 Dec) ----
  // fas-refs [{id, name, grade, mob, ex}] (id 'me' is the example account the referee portal signs in as); fas-refasg {match key:
  // {r, a1, a2, f4, sent: {role: id}}}; the portal's answers are fas-refappt {key: yes|no} and its days off fas-refoff {date: 1}.
  if (!get('fas-refs-seeded', 0)) { set('fas-refs', [{ id: 'me', name: '[REFEREE NAME]', grade: '[GRADE]', mob: '[MOBILE]', ex: 1 }].concat([1, 2, 3, 4, 5, 6, 7].map(function (n) { return { id: 'x' + n, name: '[REFEREE ' + (n + 1) + ']', grade: '[GRADE]', mob: '[MOBILE]', ex: 1 }; }))); set('fas-refs-seeded', 1); }
  // The full record (Hafiz, 9 Dec): g = grade level A, B or C (A highest; the names are placeholders until FAS gives its own), no = badge number,
  // exp = registered until, fit and law = the day each test was passed (good for a year in this mock), club = a club they may not officiate, st 'susp' = stood down.
  if (!get('fas-refs-v2', 0)) { var rv = get('fas-refs', []); if (Array.isArray(rv)) { var gi = 0, GS = ['A', 'A', 'B', 'A', 'B', 'C', 'B', 'C']; rv.forEach(function (r) { if (!r || r.g) return; if (r.ex) { r.g = GS[gi % 8]; r.grade = '[GRADE ' + r.g + ']'; r.no = '[NO.]'; r.exp = gi === 7 ? '2026-12-15' : '2027-12-31'; r.fit = gi === 5 ? '2025-10-01' : '2026-08-15'; r.law = '2026-08-15'; gi++; } else r.g = 'C'; }); set('fas-refs', rv); } set('fas-refs-v2', 1); }
  // Trainees: fas-reftrain [{id, name, ex, course, law, fit, ment (mentored matches, 0 to 3), done}]
  if (!get('fas-reftrain-seeded', 0)) { set('fas-reftrain', [{ id: 't1', name: '[TRAINEE 1]', ex: 1, course: 1, law: 1, fit: 1, ment: 2 }, { id: 't2', name: '[TRAINEE 2]', ex: 1, course: 1, law: 1, fit: 0, ment: 0 }, { id: 't3', name: '[TRAINEE 3]', ex: 1, course: 0, law: 0, fit: 0, ment: 0 }]); set('fas-reftrain-seeded', 1); }
  // no example account in the register (Hafiz, 9 Dec): the portal shows whichever referee the office picks, fas-refview = their id
  var rfMe = function () { return get('fas-refview', '') || TOP.refDemo || '~'; };
  A.rf = { win: '14', lg: '', sel: '', q: '', cls: '' };
  // FAS's own classifications and pathway (fas.org.sg/referees/referee-progression-pathway): Grassroots, Class 3, Class 2, Class 1, FIFA. The level each
  // match needs is our reading of the pathway's "Opportunities" lines, for FAS to confirm: SFL and FA Cup referee Class 2, other leagues Class 3, requests Grassroots; the other three places one step lower.
  var RFG = { 'Grassroots': 1, 'Class 3A': 2, 'Class 3': 2, 'Class 2': 3, 'Class 1': 4, 'Video Match Official': 4, 'FIFA Video Match Official': 5, 'FIFA Assistant Referee': 5, 'FIFA Referee': 5 }, RFC = TOP.refClasses || Object.keys(RFG);
  var RFLV = ['', 'Grassroots', 'Class 3', 'Class 2', 'Class 1', 'FIFA Referee'], rfNeed = function (m, role) { var b = m.lg === 'ext' ? (m.need || 1) : /^(sfl1|sfl2|facup)$/.test(m.lg) ? 3 : m.lg === 'rq' ? 1 : 2; if (role !== 'r' && m.lg !== 'ext') b = Math.max(1, b - 1); return RFLV[b]; };
  // where a match the office adds comes from (fas-refext)
  var RFSRC = ['FIFA, AFC or AFF appointment', 'International friendly', 'SPL club friendly', 'Schools and youth', 'Other'];
  var RFN = { 1: ['Class 3', 'Completion of Refereeing Intermediate Course, positive assessments, Laws of the Game test, active match experience, continued education, passing fitness test.'], 2: ['Class 2', 'Completion of Refereeing Advanced Course, consistent match performance, active match experience, continued education, passing fitness test, passing refereeing technical theory test.'], 3: ['Class 1', 'High assessment scores, advanced training, meeting fitness benchmarks and passing fitness test, continued education, passing refereeing technical theory test.'], 4: ['FIFA Match Official', 'Nomination by FAS, frequent involvement in top-level domestic league, meeting criteria set by FIFA/AFC.'] };
  // the register becomes FAS's published list (Hafiz, 9 Dec): the bracketed examples go, the portal's example account and anyone added by hand stay
  if (!get('fas-refs-v3', 0)) { var ov = get('fas-refs', []); ov = Array.isArray(ov) ? ov.filter(function (r) { return r && (r.id === 'me' || !r.ex); }) : []; if (!ov.some(function (r) { return r.id === 'me'; })) ov.unshift({ id: 'me', name: '[REFEREE NAME]', mob: '[MOBILE]', ex: 1 });
    ov.forEach(function (r) { if (!RFG[r.g]) r.g = r.id === 'me' ? 'Class 1' : 'Grassroots'; r.grade = r.g; if (r.id === 'me') { r.exp = ''; r.fit = ''; r.law = ''; r.no = ''; } });
    ov = ov.concat((TOP.refReg || []).map(function (x, i) { return { id: 'f' + i, name: x[0], since: x[1], g: x[2], grade: x[2], sex: x[3], fas: 1 }; })); set('fas-refs', ov);
    var keep = {}, oa = get('fas-refasg', {}); ov.forEach(function (r) { keep[r.id] = 1; }); Object.keys(oa || {}).forEach(function (k) { ['r', 'a1', 'a2', 'f4'].forEach(function (x) { if (oa[k] && oa[k][x] && !keep[oa[k][x]]) { delete oa[k][x]; if (oa[k].sent) delete oa[k].sent[x]; } }); }); set('fas-refasg', oa || {}); set('fas-refs-v3', 1); }
  if (!get('fas-refs-v4', 0)) { var r4 = get('fas-refs', []), a4 = get('fas-refasg', {}); set('fas-refs', (Array.isArray(r4) ? r4 : []).filter(function (r) { return r && r.id !== 'me'; })); Object.keys(a4 || {}).forEach(function (k) { ['r', 'a1', 'a2', 'f4'].forEach(function (x) { if (a4[k] && a4[k][x] === 'me') { delete a4[k][x]; if (a4[k].sent) delete a4[k].sent[x]; } }); }); set('fas-refasg', a4 || {}); set('fas-refs-v4', 1); }
  var rfDay = function () { return new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10); }, rfAdd = function (d, n) { return new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10); };
  // why a referee cannot take this place on this match; '' when they can
  // released and away (fas-refaway): [{id, ref, from, to, to2: who to, why}]; blocks the referee for every day in the range
  var rfAway = function (id, date) { var L = get('fas-refaway', []); return (Array.isArray(L) ? L : []).filter(function (x) { return x && x.ref === id && x.from <= date && date <= x.to; })[0]; };
  // one line of a fixtures list, however it is laid out, into a match; null when it is not one
  var rfLine = function (ln) { var p2 = function (x) { return ('0' + x).slice(-2); }, t = String(ln || ''), m, iso = '', tm = '', MON = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
    if ((m = /\b(\d{4})-(\d\d)-(\d\d)\b/.exec(t))) iso = m[1] + '-' + m[2] + '-' + m[3];
    else if ((m = /\b(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4}|\d{2})\b/.exec(t))) iso = (m[3].length === 2 ? '20' + m[3] : m[3]) + '-' + p2(m[2]) + '-' + p2(m[1]);
    else if ((m = /\b(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3})[a-z]*\.?,?\s+(\d{4})\b/.exec(t)) && MON.indexOf(m[2].toLowerCase()) >= 0) iso = m[3] + '-' + p2(MON.indexOf(m[2].toLowerCase()) + 1) + '-' + p2(m[1]);
    if (!iso || isNaN(Date.parse(iso + 'T00:00:00Z'))) return null; t = t.replace(m[0], ',');
    if ((m = /\b(\d{1,2})[:.](\d\d)\s*(am|pm)?\b/i.exec(t)) || (m = /\b([01]\d|2[0-3])([0-5]\d)\s*h(?:rs?)?\b/i.exec(t))) { var h = +m[1], ap = (m[3] || '').toLowerCase(); if (ap === 'pm' && h < 12) h += 12; if (ap === 'am' && h === 12) h = 0; if (h < 24 && +m[2] < 60) { tm = p2(h) + ':' + m[2]; t = t.replace(m[0], ','); } }
    var c = t.split(',').map(function (x) { return x.replace(/\s+/g, ' ').trim(); }).filter(function (x) { return x && !/^(mon|tue|wed|thu|fri|sat|sun)[a-z]*\.?$/i.test(x); }), vi = -1, A2, B2, V;
    c.forEach(function (x, i) { if (vi < 0 && /\s(?:v|vs\.?|versus)\s/i.test(x)) vi = i; });
    if (vi >= 0) { var vs = c[vi].split(/\s+(?:v|vs\.?|versus)\s+/i); A2 = vs[0]; B2 = vs.slice(1).join(' v '); V = c.slice(vi + 1).join(', '); } else if (c.length >= 2) { A2 = c[0]; B2 = c[1]; V = c.slice(2).join(', '); } else return null;
    if (A2.length < 2 || B2.length < 2) return null; return { date: iso, time: tm, teamA: A2.slice(0, 50), teamB: B2.slice(0, 50), venue: V.slice(0, 60) }; };
  // a file of fixtures into lines of text: CSV and text as they are, Excel (.xlsx) by unzipping it here, PDF through the reader in vendor/
  var rfUnzip = function (buf) { var d = new DataView(buf), u = new Uint8Array(buf), i = buf.byteLength - 22, out = {}; while (i >= 0 && d.getUint32(i, true) !== 0x06054b50) i--; if (i < 0) return Promise.reject(new Error('zip'));
    var n = d.getUint16(i + 10, true), o = d.getUint32(i + 16, true), jobs = [], dec = new TextDecoder();
    for (var j = 0; j < n && o + 46 <= buf.byteLength && d.getUint32(o, true) === 0x02014b50; j++) { var meth = d.getUint16(o + 10, true), cs = d.getUint32(o + 20, true), us = d.getUint32(o + 24, true), nl = d.getUint16(o + 28, true), el = d.getUint16(o + 30, true), cl = d.getUint16(o + 32, true), lo = d.getUint32(o + 42, true), name = dec.decode(u.subarray(o + 46, o + 46 + nl)); o += 46 + nl + el + cl;
      if (!/^xl\/(sharedStrings|worksheets\/sheet\d+)\.xml$/.test(name) || us > 2e7 || lo + 30 > buf.byteLength) continue; var st = lo + 30 + d.getUint16(lo + 26, true) + d.getUint16(lo + 28, true), raw = u.slice(st, st + cs);
      jobs.push((function (name, meth, raw) { return (meth === 8 ? new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : Promise.resolve(dec.decode(raw))).then(function (x) { out[name] = x; }); })(name, meth, raw)); }
    return Promise.all(jobs).then(function () { return out; }); };
  var rfXlsx = function (buf) { return rfUnzip(buf).then(function (F) { var P = new DOMParser(), tag = function (el, n) { return [].slice.call(el.getElementsByTagName(n)); }, SS = F['xl/sharedStrings.xml'] ? tag(P.parseFromString(F['xl/sharedStrings.xml'], 'application/xml'), 'si').map(function (si) { return tag(si, 't').map(function (x) { return x.textContent; }).join(''); }) : [];
    var sh = Object.keys(F).filter(function (k) { return /sheet\d+\.xml$/.test(k); }).sort()[0]; if (!sh) return [];
    return tag(P.parseFromString(F[sh], 'application/xml'), 'row').slice(0, 600).map(function (row) { return tag(row, 'c').map(function (c) { var ty = c.getAttribute('t'), v = (tag(c, 'v')[0] || {}).textContent || ''; if (ty === 's') return SS[+v] || ''; if (ty === 'inlineStr') return tag(c, 't').map(function (x) { return x.textContent; }).join(''); var n = +v; if (v === '' || isNaN(n) || ty === 'str') return v;
      var fr = n - Math.floor(n), mins = Math.round(fr * 1440), hm = ('0' + Math.floor(mins / 60) % 24).slice(-2) + ':' + ('0' + mins % 60).slice(-2); if (n > 30000 && n < 70000) return new Date(Date.UTC(1899, 11, 30) + Math.floor(n) * 864e5).toISOString().slice(0, 10) + (mins ? ', ' + hm : ''); if (n > 0 && n < 1) return hm; return v; }).filter(Boolean).join(', '); }); }); };
  var rfPdf = function (buf) { return import('./vendor/pdf.min.mjs').then(function (L) { L.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.mjs'; return L.getDocument({ data: buf, isEvalSupported: false, disableFontFace: true }).promise.then(function (doc) { var out = [], go = function (i) { if (i > Math.min(doc.numPages, 30)) return out; return doc.getPage(i).then(function (pg) { return pg.getTextContent(); }).then(function (tc) { var rows = {};
      tc.items.forEach(function (it) { if (!it.str || !it.str.trim()) return; var y = Math.round(it.transform[5] / 4); (rows[y] = rows[y] || []).push({ x: it.transform[4], w: it.width || 0, s: it.str }); });
      Object.keys(rows).sort(function (a, b) { return b - a; }).forEach(function (y) { var r = rows[y].sort(function (a, b) { return a.x - b.x; }), ln = '', end = null; r.forEach(function (it) { ln += (end == null ? '' : it.x - end > 12 ? ', ' : it.x - end > 1 ? ' ' : '') + it.s; end = it.x + it.w; }); out.push(ln); }); return go(i + 1); }); }; return go(1); }); }); };
  var rfFile = function (f) { var nm = f.name.toLowerCase(); if (f.size > 8e6) return Promise.reject(new Error('That file is over 8 MB.')); if (/\.xls$/.test(nm)) return Promise.reject(new Error('That is the old Excel format. Save it as .xlsx or CSV and choose it again.'));
    if (/\.xlsx$/.test(nm)) return f.arrayBuffer().then(rfXlsx); if (/\.pdf$/.test(nm)) return f.arrayBuffer().then(rfPdf); if (/\.(csv|txt|tsv)$/.test(nm)) return f.text().then(function (x) { return x.split(/\r?\n/).map(function (l) { return l.replace(/\t|;/g, ', ').replace(/"/g, ''); }); }); return Promise.reject(new Error('Choose a PDF, an Excel file (.xlsx) or a CSV.')); };
// a referee's report against the squads: the game a report is for, and the player a typed shirt number or name means
  var rfGame = function (k) { var q = String(k || '').split('|'), C = TOP.lgs && TOP.lgs[q[0]]; if (!C || !Array.isArray(C.games)) return null; var g = C.games.filter(function (x) { return TOP.resKey(q[0], x) === k; })[0]; return g ? { lg: q[0], C: C, g: g } : null; };
  var rfLev = function (a, b) { var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j; for (i = 1; i <= a.length; i++) { var d = [i]; for (j = 1; j <= b.length; j++) d[j] = Math.min(d[j - 1] + 1, p[j] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = d; } return p[b.length]; };
  var rfMatch = function (lg, code, txt) { var L = cmSqOf(lg, code).filter(cmOk), t = String(txt || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); if (!L.length || !t) return null;
    if (/^\d{1,2}$/.test(t)) { var bn = L.filter(function (p) { return String(p.num) === String(+t); }); return bn.length === 1 ? { name: bn[0].name, how: 'num' } : null; }
    var nm = function (p) { return String(p.name).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); }, ex = L.filter(function (p) { var q = nm(p); return q === t || (' ' + q + ' ').indexOf(' ' + t + ' ') >= 0; });
    if (ex.length === 1) return { name: ex[0].name, how: 'name' }; if (ex.length > 1) return null;
    var best = null, bd = 9, tie = false; L.forEach(function (p) { var q = nm(p), d = Math.min.apply(null, [rfLev(q, t)].concat(q.split(' ').filter(function (w) { return w.length > 3; }).map(function (w) { return rfLev(w, t); }))); if (d < bd) { bd = d; best = p; tie = false; } else if (d === bd) tie = true; });
    return best && !tie && bd <= (t.length > 6 ? 2 : 1) ? { name: best.name, how: 'close' } : null; };
  var rfElig = function (r, m, role) { if (r.st === 'susp') return 'stood down'; var aw = rfAway(r.id, m.date); if (aw) return 'released' + (aw.to2 ? ' to ' + aw.to2 : '') + ' until ' + when(aw.to); if (r.exp && r.exp < m.date) return 'registration ends before this match'; if (r.fit && rfAdd(r.fit, 365) < m.date) return 'fitness test out of date'; if (r.law && rfAdd(r.law, 365) < m.date) return 'Laws test out of date';
    var nd = rfNeed(m, role); if ((RFG[r.g] || 1) < RFG[nd]) return nd === 'FIFA Referee' ? 'needs the FIFA list' : 'needs ' + nd + ' or above'; if (r.club && (r.club === m.h[1] || r.club === m.a[1])) return 'declared interest in ' + r.club; return ''; };
  // where a referee stands today: [words, tag class]
  var rfState = function (r) { var t = rfDay(); return r.st === 'susp' ? ['Stood down', 'no'] : r.exp && r.exp < t ? ['Registration lapsed', 'new'] : (r.fit && rfAdd(r.fit, 365) < t) ? ['Fitness test out of date', 'new'] : (r.law && rfAdd(r.law, 365) < t) ? ['Laws test out of date', 'new'] : r.exp && r.exp < rfAdd(t, 60) ? ['Renewal due', 'short'] : ['Ready', 'offer']; };
  var rfTrain = function () { var L = get('fas-reftrain', []); return Array.isArray(L) ? L.filter(function (t) { return t && t.id; }) : []; };
  var rfD = function (d) { return d ? when(d) : '<span class="note">Not recorded</span>'; };
  var RFR = TOP.refRoles, rfRefs = function () { var L = get('fas-refs', []); return Array.isArray(L) ? L.filter(function (r) { return r && r.id && typeof r.name === 'string'; }) : []; }, rfAsg = function () { var o = get('fas-refasg', {}); return o && typeof o === 'object' ? o : {}; };
  var rfTabs = function (L, RQ) { var FX = TOP.refFixtures(), AS = rfAsg(), open = 0, RP = get('fas-refrep', []); FX.forEach(function (m) { var a = AS[m.k] || {}; if (!a.r) open++; });
    return '<div class="tabs">' + [['asg', 'Assignments', open || ''], ['reg', 'Referees', rfRefs().length], ['path', 'Trainees', rfTrain().filter(function (t) { return !t.done; }).length], ['rep', 'Match reports and fees', RP.length], ['req', 'Match requests', RQ.length], ['apps', 'Applications', L.length], ['courses', 'Course', 1]].map(function (t) { return '<button class="tab' + (A.tab === t[0] ? ' on' : '') + '" data-tab="' + t[0] + '">' + t[1] + (t[2] !== '' ? '<span>' + t[2] + '</span>' : '') + '</button>'; }).join('') + '</div>'; };
  var rfPlus = function (d, n) { return new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10); };
  // what stops a referee taking a slot: already on this match, another match that day, or a day they marked off
  var rfClash = function (id, m, role, FX, AS, off) { var a = AS[m.k] || {}; if (RFR.some(function (r) { return r[0] !== role && a[r[0]] === id; })) return 'same';
    if (id === rfMe() && off[m.date]) return 'off'; if (FX.some(function (x) { var b = AS[x.k] || {}; return x.k !== m.k && x.date === m.date && RFR.some(function (r) { return b[r[0]] === id; }); })) return 'day'; return ''; };
  function refDesk(L, RQ) {
    var S = A.rf, tabs = rfTabs(L, RQ), R = rfRefs(), AS = rfAsg(), FXA = TOP.refFixtures(), today = cmToday(), off = get('fas-refoff', {}), ans = get('fas-refappt', {}), EXS = (function (x) { return Array.isArray(x) ? x : []; })(get('fas-refext', [])), AW = (function (x) { return (Array.isArray(x) ? x : []).filter(function (a) { return a && a.to >= cmToday(); }).sort(function (a, b) { return a.from < b.from ? -1 : 1; }); })(get('fas-refaway', [])), nameOf = function (id) { var r = R.filter(function (x) { return x.id === id; })[0]; return r ? r.name : ''; };
    if (A.tab === 'reg') { var sel = R.filter(function (r) { return r.id === S.sel; })[0], clubs = {}, RPm = get('fas-refrep', []); Object.keys(TOP.lgs || {}).forEach(function (k) { var c = (TOP.lgs[k] || {}).clubs || {}; Object.keys(c).forEach(function (x) { clubs[c[x]] = 1; }); });
      var mine = function (r) { var o = []; FXA.forEach(function (m) { var a = AS[m.k] || {}; RFR.forEach(function (x) { if (a[x[0]] === r.id) o.push([m, x]); }); }); return o; };
      var card = ''; if (sel) { var mm = mine(sel), st = rfState(sel), mk = sel.id === rfMe() ? RPm.filter(function (x) { return +x.mark; }) : [], f = function (l, h) { return '<label><span>' + l + '</span>' + h + '</label>'; };
        card = '<div class="rf-p"><div class="rf-pf"><h3>' + E(sel.name) + ' <span class="tag ' + st[1] + '">' + st[0] + '</span></h3>' +
          f('Full name', '<input class="in" id="rfpName" maxlength="60" value="' + E(sel.name) + '">') + f('Badge number', '<input class="in" id="rfpNo" maxlength="12" value="' + E(sel.no || '') + '">') +
          f('Classification', '<select class="in" id="rfpG">' + RFC.map(function (g) { return '<option' + (sel.g === g ? ' selected' : '') + '>' + g + '</option>'; }).join('') + '</select>') + f('Mobile', '<input class="in" id="rfpMob" maxlength="16" value="' + E(sel.mob || '') + '">') +
          f('Registered until', '<input class="in" type="date" id="rfpExp" value="' + E(sel.exp || '') + '">') + f('Fitness test passed', '<input class="in" type="date" id="rfpFit" value="' + E(sel.fit || '') + '">') + f('Laws of the Game test passed', '<input class="in" type="date" id="rfpLaw" value="' + E(sel.law || '') + '">') +
          f('May not officiate', '<select class="in" id="rfpClub"><option value="">No club declared</option>' + Object.keys(clubs).sort().map(function (c) { return '<option' + (sel.club === c ? ' selected' : '') + '>' + E(c) + '</option>'; }).join('') + '</select>') +
          f('Standing', '<select class="in" id="rfpSt"><option value="">Active</option><option value="susp"' + (sel.st === 'susp' ? ' selected' : '') + '>Stood down</option></select>') +
          '<div class="rf-pb"><button class="btn" data-rf="psave:' + E(sel.id) + '">Save</button><button class="btn line" data-rf="pclose">Close</button><button class="btn line" data-rf="pview:' + E(sel.id) + '">See the portal as this referee</button></div></div>' +
          '<div class="rf-ph"><h4>Matches to come</h4>' + (mm.length ? '<ul>' + mm.map(function (x) { return '<li><b>' + E(x[0].h[1]) + ' v ' + E(x[0].a[1]) + '</b><small>' + cmDay(x[0].date) + ' · ' + x[1][1] + ' · ' + E(x[0].comp) + '</small></li>'; }).join('') + '</ul>' : '<p class="note">None yet.</p>') +
          '<h4>Reports and marks</h4><p class="note">' + (sel.id === rfMe() ? RPm.length + (RPm.length === 1 ? ' report' : ' reports') + ' sent' + (mk.length ? ' · average mark ' + (mk.reduce(function (t, x) { return t + +x.mark; }, 0) / mk.length).toFixed(1) : ' · no marks yet') : 'Reports arrive from the referee portal. Press “See the portal as this referee” to try it.') + '</p>' +
          (RFN[RFG[sel.g] || 1] ? '<h4>To reach ' + RFN[RFG[sel.g] || 1][0] + '</h4><p class="note">' + RFN[RFG[sel.g] || 1][1] + ' <i>From FAS’s Referee Progression Pathway.</i></p>' : '') + '</div></div>'; }
      var q = S.q.toLowerCase(), RV = R.filter(function (r) { return (!S.cls || r.g === S.cls) && (!q || r.name.toLowerCase().indexOf(q) >= 0); }), cn = {}; R.forEach(function (r) { cn[r.g] = (cn[r.g] || 0) + 1; });
      return '<div class="g pad">' + head('Referees', 'FAS’s registered referees for 2026, as fas.org.sg lists them, with what decides whether each can be put on a match.', tabs) + card +
        '<div class="fx-bar"><input class="in" data-rfq placeholder="Find a referee by name" value="' + E(S.q) + '" style="flex:1;min-width:200px"><select class="in" data-rfc><option value="">All classifications · ' + R.length + '</option>' + RFC.map(function (g) { return '<option value="' + g + '"' + (S.cls === g ? ' selected' : '') + '>' + g + ' · ' + (cn[g] || 0) + '</option>'; }).join('') + '</select></div>' +
        '<table class="rf-reg"><thead><tr><th>Name</th><th>Classification</th><th>Registered since</th><th>Fitness test</th><th>Laws test</th><th>Standing</th><th>Matches to come</th><th></th></tr></thead><tbody>' + RV.map(function (r) { var n = mine(r).length, st = rfState(r);
          return '<tr' + (r.id === S.sel ? ' class="on"' : '') + '><td><b>' + E(r.name) + '</b>' + (r.id === rfMe() ? ' <span class="tag short">Shown in the referee portal</span>' : r.ex ? ' <span class="tag">Example</span>' : '') + '<small>' + E(r.no || '') + (r.club ? ' · may not officiate ' + E(r.club) : '') + '</small></td><td>' + E(r.g || 'Grassroots') + '</td><td>' + (r.since ? E(r.since) : '<span class="note">Not recorded</span>') + '</td><td>' + rfD(r.fit) + '</td><td>' + rfD(r.law) + '</td><td><span class="tag ' + st[1] + '">' + st[0] + '</span></td><td>' + n + '</td><td class="r"><button class="btn line sm" data-rf="popen:' + E(r.id) + '">Open</button>' + ' <button class="lk d" data-rf="rrm:' + E(r.id) + '">Remove</button>' + '</td></tr>'; }).join('') + '</tbody></table>' +
        '<div class="cp-add rf-add"><input class="in" id="rfName" placeholder="Referee’s full name" maxlength="60"><select class="in" id="rfGrade">' + RFC.slice().reverse().map(function (g) { return '<option>' + g + '</option>'; }).join('') + '</select><input class="in" id="rfMob" placeholder="Mobile" inputmode="tel" maxlength="16"><button class="btn" data-rf="radd">Add referee</button></div>' +
        '<p class="note" style="margin-top:14px">Names, classifications and “registered since” are FAS’s published list for 2026. Test dates, mobile numbers and declared clubs are not published, so they are empty until the office fills them in. The rules in this mock, read from FAS’s pathway: the referee of an SFL or FA Cup match is Class 2 or above, of other leagues Class 3 or above, and the other three places one step lower; each test is good for a year; nobody officiates a club they have declared. [WHICH CLASS FOR WHICH COMPETITION, AND TEST PERIODS: FAS TO CONFIRM]</p></div>'; }
    if (A.tab === 'path') { var T = rfTrain(), live = T.filter(function (t) { return !t.done; }), step = function (t, k, l) { return '<button class="rf-st' + (t[k] ? ' on' : '') + '" data-rf="tg:' + E(t.id) + '~' + k + '" aria-pressed="' + !!t[k] + '"' + (t.done ? ' disabled' : '') + '>' + (t[k] ? l : 'Not yet') + '</button>'; };
      return '<div class="g pad">' + head('Referees', 'From the Refereeing Basic Course to the register. Tick each step as it is passed; when all are done, certify, and the referee joins the register.', tabs) +
        (T.length ? '<table class="rf-reg"><thead><tr><th>Trainee</th><th>Refereeing Basic Course, attended in full</th><th>Course assessments</th><th>Mentored matches</th><th></th></tr></thead><tbody>' + T.map(function (t) { var ok = t.course && t.law && (+t.ment || 0) >= 3;
          return '<tr><td><b>' + E(t.name) + '</b>' + (t.ex ? ' <span class="tag">Example</span>' : '') + '</td><td>' + step(t, 'course', 'Passed') + '</td><td>' + step(t, 'law', 'Passed') + '</td><td><span class="rf-mt">' + (+t.ment || 0) + ' of 3</span>' + (t.done || (+t.ment || 0) >= 3 ? '' : ' <button class="btn line sm" data-rf="ment:' + E(t.id) + '">Add one</button>') + '</td><td class="r">' + (t.done ? '<span class="tag offer">Certified</span>' : '<button class="btn sm" data-rf="cert:' + E(t.id) + '"' + (ok ? '' : ' disabled') + '>Certify</button>') + '</td></tr>'; }).join('') + '</tbody></table>' : '<p class="empty">No trainees yet.</p>') +
        '<div class="cp-add rf-add"><input class="in" id="rftName" placeholder="Trainee’s full name" maxlength="60"><button class="btn" data-rf="tadd">Add trainee</button></div>' +
        '<p class="note" style="margin-top:14px">An applicant offered a place on the course (Applications tab) is who goes here in the live system. FAS’s course page says only participants with 100% attendance sit the assessments. Certifying adds them to the register as a Grassroots referee, the first step on FAS’s pathway. Three mentored matches is this mock’s number. [STEPS AFTER THE COURSE: FAS TO CONFIRM]</p></div>'; }
    if (A.tab === 'rep') { var RP = get('fas-refrep', []), MD = get('fas-resmode', {}), RES = get('fas-results', {});
      var row = function (r) { var g = rfGame(r.k), ev = Array.isArray(r.ev) ? r.ev : [], canA = g && r.mode === 'ref' && Array.isArray(r.score), live = g && RES[r.k], mine = live && live.from === r.ref;
        var evs = ev.length ? '<ul class="rf-ev">' + ev.map(function (e) { var mt = g ? rfMatch(g.lg, e[1] === 'home' ? g.g.h : g.g.a, e[2]) : null, sq = g ? cmSqOf(g.lg, e[1] === 'home' ? g.g.h : g.g.a).filter(cmOk).length : 0;
            return '<li><i class="cp-k ' + E(e[0]) + '">' + (e[4] ? 'OG' : EVT[e[0]] || '') + '</i><span><b>' + E(mt ? mt.name : e[2]) + '</b> ' + E(g ? g.C.clubs[e[1] === 'home' ? g.g.h : g.g.a] : '') + (e[3] ? ' · ' + E(e[3]) + '’' : '') + '</span>' + (e[4] ? '' : mt ? '<span class="tag offer">' + (mt.how === 'num' ? 'Shirt ' + E(e[2]) + ' in the squad list' : mt.how === 'close' ? 'Typed “' + E(e[2]) + '”: closest in the squad list' : 'In the squad list') + '</span>' : sq ? '<span class="tag short">Typed “' + E(e[2]) + '”: not in the squad list</span>' : '<span class="tag no">No squad list for this club yet</span>') + '</li>'; }).join('') + '</ul>' : '';
        var st = !canA ? (r.status === 'new' ? '<button class="btn sm" data-rf="read:' + E(r.ref) + '">Mark as read</button>' : '<span class="tag offer">Read</span>') : mine ? '<span class="tag offer">Approved: on the website</span>' : live ? '<span class="tag wait">A result was already entered: ' + live.s[0] + '–' + live.s[1] + '</span> <button class="btn line sm" data-rf="rfix:' + E(r.ref) + '">Compare in Competitions</button>' : '<button class="btn sm" data-rf="rapp:' + E(r.ref) + '">Approve the result</button> <button class="btn line sm" data-rf="rfix:' + E(r.ref) + '">Correct it first</button>';
        return '<div class="rf-rp' + (r.status === 'new' ? ' new' : '') + '"><div class="rf-rh"><div><b>' + E(r.match) + '</b><small>' + E(r.ref) + ' · ' + when(r.at) + (r.by ? ' · from ' + E(r.by) : '') + (g ? ' · ' + E(g.C.name) : '') + '</small></div><div class="rf-rs">' + (Array.isArray(r.score) ? (+r.score[0] || 0) + '–' + (+r.score[1] || 0) : '<span class="note">Result from the match commissioner</span>') + '</div><div class="rf-ra">' + st + '</div></div>' + evs +
          (r.text ? '<p class="rf-rt"><b>Incidents</b> ' + E(r.text) + '</p>' : '') + (r.inj ? '<p class="rf-rt"><b>Injuries and stoppages</b> ' + E(r.inj) + '</p>' : '') +
          '<div class="rf-rf"><label>Assessor’s mark <select class="in rf-mk" data-rfmk="' + E(r.ref) + '"><option value="">No mark</option>' + [10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map(function (n) { return '<option' + (+r.mark === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label><span>Fee: ' + (r.status === 'new' ? '<span class="tag wait">After the report is ' + (canA ? 'approved' : 'read') + '</span>' : '<span class="tag offer">On the next payment run</span>') + '</span></div></div>'; };
      return '<div class="g pad">' + head('Referees', 'Match reports sent from the referee portal, in place of the paper form.', tabs) +
        '<div class="rf-md"><div><b>Who enters the result</b><span>Set it per competition. Either way the office has the last word: nothing reaches the website until someone here approves or saves it.</span></div>' + Object.keys(TOP.lgs || {}).filter(function (k) { return TOP.lgs[k] && Array.isArray(TOP.lgs[k].games); }).map(function (k) { return '<label><span>' + E(TOP.lgs[k].name) + '</span><select class="in" data-rfmd="' + k + '"><option value="ref">The referee, from the phone. The office approves</option><option value="office"' + (MD[k] === 'office' ? ' selected' : '') + '>The office, from the match commissioner’s report</option></select></label>'; }).join('') + '</div>' +
        (RP.length ? RP.map(row).join('') : '<p class="empty">No reports yet. <a href="refportal.html#match-report" target="_blank">Open the referee portal</a> and send one to see it arrive.</p>') +
        '<p class="note" style="margin-top:14px">A referee types a shirt number or a name; the dashboard finds the player in that club’s squad list. This mock matches by shirt number and by spelling; the live system reads it with AI, as it does the pasted report in Competitions. Approving puts the score, scorers and cards on the website, updates the table and puts the match fee on the month’s payment run for Finance; nothing is paid on the site. [FEE PER MATCH AND THE MARKING SCALE: FAS TO CONFIRM]</p></div>'; }
    var end = S.win === 'all' ? '9999' : rfPlus(today, +S.win), FX = FXA.filter(function (m) { return m.date <= end && (!S.lg || m.lg === S.lg); }), lgs = {}; FXA.forEach(function (m) { lgs[m.lg] = m.lg === 'ext' ? 'Added by the office' : m.comp; });
    var slots = function (m) { return m.n ? RFR.slice(0, Math.min(4, m.n)) : RFR; }, open = 0, full = 0, dec = 0, unsent = 0;
    FX.forEach(function (m) { var a = AS[m.k] || {}, sl = slots(m), n = sl.filter(function (r) { return a[r[0]]; }).length; open += sl.length - n; if (n === sl.length) full++; sl.forEach(function (r) { if (a[r[0]] && (!a.sent || a.sent[r[0]] !== a[r[0]])) unsent++; if (a[r[0]] === rfMe() && a.sent && a.sent[r[0]] === rfMe() && ans[m.k] === 'no') dec++; }); });
    var count = {}; FXA.forEach(function (m) { var a = AS[m.k] || {}; RFR.forEach(function (r) { if (a[r[0]]) count[a[r[0]]] = (count[a[r[0]]] || 0) + 1; }); });
    var cell = function (m, role) { var a = AS[m.k] || {}, id = a[role[0]] || '', sent = a.sent && a.sent[role[0]] === id && id, st = !id ? '' : !sent ? ['Not sent yet', ''] : id === rfMe() && ans[m.k] === 'yes' ? ['Accepted', 'offer'] : id === rfMe() && ans[m.k] === 'no' ? ['Declined: choose another', 'new'] : ['Offered', 'short'], cl = id ? rfClash(id, m, role[0], FXA, AS, off) : '';
      return '<label class="rf-s"><small>' + role[1] + '</small><select class="in" data-rfs="' + E(m.k) + '~' + role[0] + '"><option value="">Not assigned</option>' + (function () { var nl = RFG[rfNeed(m, role[0])], gs = {}; R.forEach(function (r) { if (r.id === id || (RFG[r.g] || 1) >= nl) (gs[r.g] = gs[r.g] || []).push(r); }); return RFC.filter(function (g) { return gs[g]; }).map(function (g) { return '<optgroup label="' + g + '">' + gs[g].map(function (r) { var c = r.id === id ? '' : rfClash(r.id, m, role[0], FXA, AS, off), el = r.id === id ? '' : rfElig(r, m, role[0]); return '<option value="' + E(r.id) + '"' + (r.id === id ? ' selected' : '') + (c === 'same' || el ? ' disabled' : '') + '>' + E(r.name) + (el ? ' · ' + el : c === 'off' ? ' · not available that day' : c === 'day' ? ' · has a match that day' : count[r.id] ? ' · ' + count[r.id] + (count[r.id] === 1 ? ' match' : ' matches') : '') + '</option>'; }).join('') + '</optgroup>'; }).join(''); })() + '</select>' +
        (st ? '<span class="tag ' + st[1] + '">' + st[0] + '</span>' : '') + (function () { var me = id && R.filter(function (r) { return r.id === id; })[0], el = me ? rfElig(me, m, role[0]) : ''; return el ? '<span class="tag new">Not eligible: ' + E(el) + '</span>' : ''; })() + (cl === 'off' ? '<span class="tag new">Marked not available</span>' : cl === 'day' ? '<span class="tag wait">Two matches this day</span>' : '') + '</label>'; };
    var last = '', rows = FX.map(function (m) { var hd = m.date !== last ? '<h4 class="rf-d">' + cmDay(m.date) + '</h4>' : ''; last = m.date;
      return hd + '<div class="rf-m"><div class="rf-mh"><b>' + E(m.h[1]) + ' v ' + E(m.a[1]) + '</b><span>' + (m.time ? E(m.time) + ' · ' : '') + E(m.comp) + (m.venue ? ' · ' + E(m.venue) : '') + '</span>' + (m.lg === 'ext' ? '<span class="rf-x"><span class="tag wait">' + E(m.src || 'Added by the office') + '</span><span class="tag">' + m.n + (m.n === 1 ? ' official' : ' officials') + ' · ' + (m.need < 5 ? RFLV[m.need] + ' or above' : 'FIFA list') + '</span><button class="lk" data-rf="xed:' + E(m.k.slice(3)) + '">Edit</button><button class="lk d" data-rf="xrm:' + E(m.k.slice(3)) + '">Remove</button></span>' : '') + (m.lg === 'rq' ? '<label class="rf-n"><small>Officials for this friendly</small><select class="in" data-rfn="' + E(m.k.slice(3)) + '">' + [1, 2, 3, 4].map(function (n) { return '<option value="' + n + '"' + ((m.n || 1) === n ? ' selected' : '') + '>' + (n === 1 ? 'Referee only' : n === 2 ? 'Referee and one assistant' : n === 3 ? 'Referee and two assistants' : 'All four') + '</option>'; }).join('') + '</select></label>' : '') + '</div><div class="rf-ss">' + slots(m).map(function (r) { return cell(m, r); }).join('') + '</div></div>'; }).join('');
    var busy = R.filter(function (r) { return count[r.id]; }).sort(function (a, b) { return count[b.id] - count[a.id]; });
    return '<div class="stats"><div class="st g" data-s="f"><small>Matches to cover</small><b>' + FX.length + '</b><span>' + (S.win === 'all' ? 'every fixture to come' : 'in the next ' + S.win + ' days') + '</span></div><div class="st g" data-s="f"><small>Fully covered</small><b>' + full + '</b><span>of ' + FX.length + '</span></div><div class="st g" data-s="f"><small>Places still open</small><b' + (open ? ' style="color:var(--red)"' : '') + '>' + open + '</b><span>across these matches</span></div><div class="st g" data-s="f"><small>Declined</small><b' + (dec ? ' style="color:var(--red)"' : '') + '>' + dec + '</b><span>need another referee</span></div></div>' +
      '<div class="g pad">' + head('Referees', 'Put referees on matches, then send the appointments. Each referee sees theirs in the referee portal and accepts or declines.', tabs) +
      '<div class="fx-bar"><div class="tabs sm">' + [['7', 'Next 7 days'], ['14', 'Next 14 days'], ['30', 'Next 30 days'], ['all', 'All to come']].map(function (w) { return '<button class="tab' + (S.win === w[0] ? ' on' : '') + '" data-rf="win:' + w[0] + '">' + w[1] + '</button>'; }).join('') + '</div><select class="in" data-rfl><option value="">All competitions</option>' + Object.keys(lgs).map(function (k) { return '<option value="' + k + '"' + (S.lg === k ? ' selected' : '') + '>' + E(lgs[k]) + '</option>'; }).join('') + '</select>' +
      '<span class="rf-bt"><button class="btn line sm" data-rf="xopen">' + (S.add ? 'Close' : 'Add matches') + '</button><button class="btn line sm" data-rf="aopen">' + (S.rel ? 'Close' : 'Released and away' + (AW.length ? ' ' + AW.length : '')) + '</button><button class="btn line sm" data-rf="fill"' + (open && R.length ? '' : ' disabled') + '>Fill the open places</button><button class="btn sm" data-rf="send"' + (unsent ? '' : ' disabled') + '>Send ' + (unsent || '') + (unsent === 1 ? ' appointment' : ' appointments') + '</button></span></div>' +
      (S.add ? (function () { var ed = S.ed && EXS.filter(function (x) { return x && x.id === S.ed; })[0] || null, val = function (k) { return ed ? ' value="' + E(ed[k] || '') + '"' : ''; }, opt = function (v, t, cur) { return '<option value="' + E(v) + '"' + (String(cur) === String(v) ? ' selected' : '') + '>' + t + '</option>'; };
        return '<div class="rf-p rf-xf"><div class="rf-pf"><h3>' + (ed ? 'Edit the match' : 'Add a match') + '</h3>' +
        '<label><span>Where it comes from</span><select class="in" id="rfxSrc">' + RFSRC.map(function (x) { return opt(x, x, ed ? ed.src : ''); }).join('') + '</select></label><label><span>Competition or event</span><input class="in" id="rfxComp" maxlength="60" placeholder="e.g. International friendly"' + val('comp') + '></label>' +
        '<label><span>Team A</span><input class="in" id="rfxA" maxlength="50"' + val('teamA') + '></label><label><span>Team B</span><input class="in" id="rfxB" maxlength="50"' + val('teamB') + '></label>' +
        '<label><span>Date</span><input class="in" type="date" id="rfxD"' + val('date') + '></label><label><span>Kick-off</span><input class="in" type="time" id="rfxT"' + val('time') + '></label>' +
        '<label><span>Ground</span><input class="in" id="rfxV" maxlength="60"' + val('venue') + '></label><label><span>Officials FAS provides</span><select class="in" id="rfxN">' + [[4, 'All four'], [3, 'Referee and two assistants'], [2, 'Referee and one assistant'], [1, 'Referee only']].map(function (x) { return opt(x[0], x[1], ed ? ed.n : 4); }).join('') + '</select></label>' +
        '<label><span>Lowest classification</span><select class="in" id="rfxL">' + RFLV.slice(1).map(function (x, i) { return opt(i + 1, i < 4 ? x + ' or above' : 'FIFA list only', ed ? ed.need : 1); }).join('') + '</select></label>' +
        '<div class="rf-pb"><button class="btn" data-rf="xadd">' + (ed ? 'Save the changes' : 'Add the match') + '</button></div></div>' +
        (ed ? '<div class="rf-ph"><h4>Editing</h4><p class="note">The referees already on this match stay on it. If you move the date or raise the classification, anyone who no longer fits is marked on the match.</p></div>' :
        '<div class="rf-ph"><h4>Or bring in a list</h4><p class="note">Choose the file FIFA, the AFC, the AFF or a club sent (PDF, Excel or CSV), or paste the list. Each match comes out as one line: date, kick-off, Team A v Team B, ground. Check the lines, then add them. The source, officials and classification on the left apply to every line.</p><p><label class="btn line sm rf-fl">Read a file<input type="file" id="rfxFile" accept=".pdf,.xlsx,.xls,.csv,.txt,.tsv" hidden></label> <span class="note" id="rfxFm"></span></p><textarea class="in" id="rfxList" rows="7" placeholder="20/12/2026, 19:30, [TEAM A] v [TEAM B], [GROUND]"></textarea><p style="margin-top:10px"><button class="btn line sm" data-rf="xlist">Add the list</button></p></div>') + '</div>'; })() : '') +
      (S.rel ? '<div class="rf-p rf-xf"><div class="rf-pf"><h3>Release a referee</h3>' +
        '<label class="w2"><span>Referee</span><select class="in" id="rfaR"><option value="">Choose</option>' + RFC.map(function (c) { var g = R.filter(function (r) { return r.g === c; }); return g.length ? '<optgroup label="' + E(c) + '">' + g.map(function (r) { return '<option value="' + E(r.id) + '">' + E(r.name) + '</option>'; }).join('') + '</optgroup>' : ''; }).join('') + '</select></label>' +
        '<label><span>Released to</span><select class="in" id="rfaTo"><option>FIFA</option><option>AFC</option><option>AFF</option><option>Another association</option><option value="">Not a release: away or unavailable</option></select></label><label><span>Event or reason</span><input class="in" id="rfaWhy" maxlength="60" placeholder="e.g. [TOURNAMENT]"></label>' +
        '<label><span>From</span><input class="in" type="date" id="rfaF"></label><label><span>To</span><input class="in" type="date" id="rfaT"></label>' +
        '<div class="rf-pb"><button class="btn" data-rf="aadd">Release for these dates</button></div></div>' +
        '<div class="rf-ph"><h4>Released and away now</h4>' + (AW.length ? '<ul class="rf-aw">' + AW.map(function (a) { return '<li><b>' + E(nameOf(a.ref) || '[REFEREE]') + '</b><span>' + (a.to2 ? 'Released to ' + E(a.to2) : 'Away') + (a.why ? ' · ' + E(a.why) : '') + '</span><span>' + when(a.from) + (a.to !== a.from ? ' to ' + when(a.to) : '') + '</span><button class="lk d" data-rf="arm:' + E(a.id) + '">End</button></li>'; }).join('') + '</ul>' : '<p class="note">Nobody is released or away.</p>') +
        '<p class="note" style="margin-top:10px">When FIFA, the AFC or the AFF names the officials for a match or a tournament, FAS does not assign: it releases them. A released referee cannot be put on any match here between the two dates, and is taken off the ones they were on.</p></div></div>' : '') +
      (FX.length ? rows : '<p class="empty">No matches in this window. Choose a longer one above.</p>') +
      '<p class="note" style="margin-top:14px">League and cup fixtures arrive here by themselves, and requests from Get a referee once confirmed. Anything else FAS must staff (a FIFA, AFC or AFF appointment, an international friendly, an SPL club’s friendly, a schools final) is added with “Add matches”, one at a time or as a list from a PDF, an Excel file or a paste. When a confederation names the officials itself, use “Released and away”. League and cup matches take four officials. A friendly asked for through Get a referee takes one referee unless more were asked for; change the number on the match if it is an SPL club’s friendly or needs a full crew. “Fill the open places” shares the matches out: the referee with the fewest matches first, never twice on one day, never on a day they marked not available, and only referees the rules allow for that match (classification, registration, tests, declared clubs). It leaves video match officials out and keeps FIFA assistant referees on the line. Check it, change any name, then send. In this mock one referee at a time can answer: open a referee in the Referees tab and press “See the portal as this referee”. In the live system every referee gets an alert and answers from their phone. <a href="refportal.html" target="_blank">Open the referee portal</a></p></div>' +
      (busy.length ? '<div class="g pad">' + head('Who has what', 'Matches to come for each referee, so the work is shared fairly.') + '<div class="rf-w">' + busy.map(function (r) { return '<span><b>' + E(r.name) + '</b><i>' + count[r.id] + '</i></span>'; }).join('') + '</div></div>' : '');
  }
  document.addEventListener('change', function (e) { var t = e.target; if (t.dataset && t.dataset.rfl != null) { A.rf.lg = t.value; render(); return; }
    if (t.id === 'rfxFile' && t.files[0]) { var fm = $('#rfxFm'), f = t.files[0]; fm.textContent = 'Reading ' + f.name + '…';
      rfFile(f).then(function (lines) { var got = [], n = 0; lines.forEach(function (ln) { if (!String(ln).trim()) return; n++; var q = rfLine(ln); if (q) got.push(q.date.slice(8) + '/' + q.date.slice(5, 7) + '/' + q.date.slice(0, 4) + ', ' + (q.time ? q.time + ', ' : '') + q.teamA + ' v ' + q.teamB + (q.venue ? ', ' + q.venue : '')); });
        var ta = $('#rfxList'); if (!ta) return; if (got.length) ta.value = (ta.value.trim() ? ta.value.trim() + '\n' : '') + got.join('\n'); fm.textContent = got.length ? got.length + (got.length === 1 ? ' match' : ' matches') + ' found in ' + n + ' lines. Check them below, then add the list.' : n ? 'No matches found in ' + n + ' lines. Paste the list instead.' : 'No text in that file. A scanned page cannot be read here; paste the list instead.'; })
        .catch(function (er) { fm.textContent = /^(That|Choose)/.test(er && er.message) ? er.message : 'That file could not be read. Paste the list instead.'; }); t.value = ''; return; }
    if (t.dataset && t.dataset.rfq != null) { A.rf.q = t.value.trim().slice(0, 40); render(); return; } if (t.dataset && t.dataset.rfc != null) { A.rf.cls = t.value; render(); return; }
    if (t.dataset && t.dataset.rfn) { var RQn = get('fas-refreq', []), nn = Math.max(1, Math.min(4, +t.value || 1)), ASn = rfAsg(), an = ASn['rq|' + t.dataset.rfn]; RQn.forEach(function (r) { if (r.ref === t.dataset.rfn) r.officials = nn; }); set('fas-refreq', RQn); if (an) { TOP.refRoles.slice(nn).forEach(function (r) { delete an[r[0]]; if (an.sent) delete an.sent[r[0]]; }); set('fas-refasg', ASn); } render(); return; }
    if (t.dataset && t.dataset.rfmd) { var MDs = get('fas-resmode', {}); if (t.value === 'office') MDs[t.dataset.rfmd] = 'office'; else delete MDs[t.dataset.rfmd]; set('fas-resmode', MDs); render(); toast(t.value === 'office' ? 'The office enters these results. Referees report incidents only.' : 'Referees send these results from the phone. The office approves.'); return; }
    if (t.dataset && t.dataset.rfmk) { var RPk = get('fas-refrep', []); RPk.forEach(function (r) { if (r.ref === t.dataset.rfmk) r.mark = Math.max(0, Math.min(10, +t.value || 0)); }); set('fas-refrep', RPk); render(); return; }
    if (!t.dataset || !t.dataset.rfs) return; var p = t.dataset.rfs.split('~'), AS = rfAsg(), a = AS[p[0]] || {}; if (t.value) a[p[1]] = t.value; else delete a[p[1]]; AS[p[0]] = a; set('fas-refasg', AS);
    if (p[1] && get('fas-refappt', {})[p[0]] && a.sent && a.sent[p[1]] !== t.value) { var an = get('fas-refappt', {}); delete an[p[0]]; set('fas-refappt', an); } render(); });
  document.addEventListener('click', function (e) { var t = e.target.closest('[data-rf]'); if (!t || t.disabled) return; var d = t.dataset.rf, i = d.indexOf(':'), k = i < 0 ? d : d.slice(0, i), v = i < 0 ? '' : d.slice(i + 1), msg = '', R = rfRefs(), AS = rfAsg();
    if (k === 'win') A.rf.win = v;
    else if (k === 'radd') { var nm = (($('#rfName') || {}).value || '').replace(/\s+/g, ' ').trim().slice(0, 60); if (nm.length < 2) msg = 'The referee needs a name.'; else { var gv = RFG[$('#rfGrade').value] ? $('#rfGrade').value : 'Grassroots'; R.push({ id: 'r' + Date.now().toString(36), name: nm, g: gv, grade: gv, mob: $('#rfMob').value.replace(/[^\d+ ]/g, '').trim().slice(0, 16) }); set('fas-refs', R); msg = nm + ' added. They can now be put on a match.'; } }
    else if (k === 'rrm') { set('fas-refs', R.filter(function (r) { return r.id !== v; })); Object.keys(AS).forEach(function (m) { TOP.refRoles.forEach(function (r) { if (AS[m][r[0]] === v) delete AS[m][r[0]]; }); }); set('fas-refasg', AS); msg = 'Removed, and taken off any match they were on.'; }
    else if (k === 'pview') { set('fas-refview', v); set('fas-refappt', {}); set('fas-ref-in', 1); window.open('refportal.html', '_blank'); msg = 'The referee portal now shows this referee’s appointments.'; }
    else if (k === 'xopen') { A.rf.add = !A.rf.add; A.rf.ed = ''; A.rf.rel = false; }
    else if (k === 'xed') { A.rf.add = true; A.rf.ed = v; A.rf.rel = false; window.scrollTo(0, 0); }
    else if (k === 'aopen') { A.rf.rel = !A.rf.rel; A.rf.add = false; A.rf.ed = ''; }
    else if (k === 'arm') { set('fas-refaway', get('fas-refaway', []).filter(function (x) { return x && x.id !== v; })); msg = 'Ended. The referee can be assigned again.'; }
    else if (k === 'aadd') { var ar = ($('#rfaR') || {}).value || '', af = ($('#rfaF') || {}).value || '', at = ($('#rfaT') || {}).value || af, ISO = /^\d{4}-\d\d-\d\d$/;
      if (!ar || !ISO.test(af) || !ISO.test(at) || at < af) msg = 'Choose the referee, and a first and last day.';
      else { var AWL = get('fas-refaway', []); if (!Array.isArray(AWL)) AWL = []; AWL.push({ id: 'a' + Date.now().toString(36), ref: ar, from: af, to: at, to2: String($('#rfaTo').value || '').slice(0, 30), why: String($('#rfaWhy').value || '').replace(/\s+/g, ' ').trim().slice(0, 60) }); set('fas-refaway', AWL);
        var off2 = 0; TOP.refFixtures().forEach(function (m) { if (m.date < af || m.date > at || !AS[m.k]) return; RFR.forEach(function (r) { if (AS[m.k][r[0]] === ar) { AS[m.k][r[0]] = ''; if (AS[m.k].sent) delete AS[m.k].sent[r[0]]; off2++; } }); }); if (off2) set('fas-refasg', AS);
        msg = 'Released.' + (off2 ? ' Taken off ' + off2 + (off2 === 1 ? ' match' : ' matches') + ' in those dates: fill the open places.' : ''); } }
    else if (k === 'xrm') { set('fas-refext', get('fas-refext', []).filter(function (x) { return x && x.id !== v; })); delete AS['ex|' + v]; set('fas-refasg', AS); msg = 'Match removed, with anyone who was on it.'; }
    else if (k === 'xadd' || k === 'xlist') { var EXL = get('fas-refext', []), tx = function (id, n) { return (($(id) || {}).value || '').replace(/\s+/g, ' ').trim().slice(0, n); }, base = { src: tx('#rfxSrc', 40), comp: tx('#rfxComp', 60), n: Math.max(1, Math.min(4, +$('#rfxN').value || 4)), need: Math.max(1, Math.min(5, +$('#rfxL').value || 1)) }, mk = function (o) { var r = { id: 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5) }; Object.keys(base).forEach(function (q) { r[q] = base[q]; }); Object.keys(o).forEach(function (q) { r[q] = o[q]; }); return r; }, added = 0, bad = 0;
      if (!Array.isArray(EXL)) EXL = [];
      if (k === 'xadd') { var xd = tx('#rfxD', 10); if (!/^\d{4}-\d\d-\d\d$/.test(xd) || tx('#rfxA', 50).length < 2 || tx('#rfxB', 50).length < 2) msg = 'A match needs a date and both teams.'; else { var nw = { date: xd, time: tx('#rfxT', 5), teamA: tx('#rfxA', 50), teamB: tx('#rfxB', 50), venue: tx('#rfxV', 60) }, old = A.rf.ed && EXL.filter(function (x) { return x && x.id === A.rf.ed; })[0]; if (old) { Object.keys(base).forEach(function (q) { old[q] = base[q]; }); Object.keys(nw).forEach(function (q) { old[q] = nw[q]; }); set('fas-refext', EXL); A.rf.add = false; A.rf.ed = ''; msg = 'Match updated.'; } else { EXL.push(mk(nw)); added = 1; } } }
      else (($('#rfxList') || {}).value || '').split(/\n/).forEach(function (ln) { if (!ln.trim()) return; var q = rfLine(ln); if (!q) { bad++; return; } EXL.push(mk(q)); added++; });
      if (added) { set('fas-refext', EXL); A.rf.add = false; A.rf.win = 'all'; msg = added + (added === 1 ? ' match' : ' matches') + ' added' + (bad ? ', ' + bad + (bad === 1 ? ' line' : ' lines') + ' not understood' : '') + '. Showing all matches to come.'; } else if (!msg && k === 'xlist') msg = bad ? 'No line was understood. Use: date, kick-off, Team A v Team B, ground.' : 'Paste the list first.'; }
    else if (k === 'popen') A.rf.sel = v; else if (k === 'pclose') A.rf.sel = '';
    else if (k === 'psave') { var dt = function (id) { var x = ($(id) || {}).value || ''; return /^\d{4}-\d\d-\d\d$/.test(x) ? x : ''; }, pn = (($('#rfpName') || {}).value || '').replace(/\s+/g, ' ').trim().slice(0, 60);
      if (pn.length < 2) msg = 'The referee needs a name.'; else { R.forEach(function (r) { if (r.id !== v) return; var g = $('#rfpG').value; r.name = pn; r.no = $('#rfpNo').value.trim().slice(0, 12); r.g = RFG[g] ? g : 'Grassroots'; r.grade = r.g; r.mob = $('#rfpMob').value.replace(/[^\d+ \[\]A-Z]/g, '').trim().slice(0, 16); r.exp = dt('#rfpExp'); r.fit = dt('#rfpFit'); r.law = dt('#rfpLaw'); r.club = $('#rfpClub').value.slice(0, 60); r.st = $('#rfpSt').value === 'susp' ? 'susp' : ''; }); set('fas-refs', R); msg = 'Saved. Assignments follows the new record.'; } }
    else if (k === 'tg' || k === 'ment' || k === 'cert' || k === 'tadd') { var T = rfTrain();
      if (k === 'tadd') { var tn = (($('#rftName') || {}).value || '').replace(/\s+/g, ' ').trim().slice(0, 60); if (tn.length < 2) msg = 'The trainee needs a name.'; else T.push({ id: 't' + Date.now().toString(36), name: tn, course: 0, law: 0, fit: 0, ment: 0 }); }
      else T.forEach(function (t) { var q = v.split('~'); if (t.id !== q[0] || t.done) return; if (k === 'tg' && /^(course|law|fit)$/.test(q[1])) t[q[1]] = t[q[1]] ? 0 : 1; else if (k === 'ment') t.ment = Math.min(3, (+t.ment || 0) + 1);
        else if (k === 'cert' && t.course && t.law && (+t.ment || 0) >= 3) { var td = rfDay(); t.done = 1; R.push({ id: 'r' + Date.now().toString(36), name: t.name, g: 'Grassroots', grade: 'Grassroots', mob: '', since: when(td).replace(/^\d+ /, ''), ex: t.ex ? 1 : 0 }); set('fas-refs', R); msg = t.name + ' is certified and on the register as a Grassroots referee.'; } });
      set('fas-reftrain', T); }
    else if (k === 'rapp' || k === 'rfix') { var RPa = get('fas-refrep', []), rr = RPa.filter(function (x) { return x.ref === v; })[0], gg = rr && rfGame(rr.k); if (rr && gg && Array.isArray(rr.score)) {
        var evm = (Array.isArray(rr.ev) ? rr.ev : []).map(function (e) { var mt = e[4] ? null : rfMatch(gg.lg, e[1] === 'home' ? gg.g.h : gg.g.a, e[2]); return [e[0], e[1], mt ? mt.name : /^\d{1,2}$/.test(e[2]) ? 'No. ' + e[2] : String(e[2]), String(e[3] || ''), e[4] ? 1 : 0]; });
        if (k === 'rfix') { var r0 = get('fas-results', {})[rr.k] || {}; A.page = 'comps'; A.cm.ov = false; A.cm.lg = gg.lg; A.cm.tab = 'scores'; A.cm.f = 'all'; A.cm.club = ''; A.cm.open = rr.k; A.cm.rep = ''; A.cm.d = { hs: +rr.score[0] || 0, as: +rr.score[1] || 0, ev: evm, warn: ['From the referee’s report ' + rr.ref + '. Saving it here puts it on the website.'], mom: r0.mom || '', yt: '', photo: '' }; history.replaceState(null, '', '#comps'); scrollTo(0, 0); }
        else { var RSa = get('fas-results', {}); RSa[rr.k] = { s: [+rr.score[0] || 0, +rr.score[1] || 0], ev: evm, at: Date.now(), by: (window.FASWHO || {}).name || '', from: rr.ref }; set('fas-results', RSa); TOP.applyResults(); rr.status = 'read'; set('fas-refrep', RPa); msg = gg.C.clubs[gg.g.h] + ' ' + rr.score[0] + '–' + rr.score[1] + ' ' + gg.C.clubs[gg.g.a] + ' approved. It is on the website and the table is updated.'; } } }
    else if (k === 'read') { var RP = get('fas-refrep', []); RP.forEach(function (r) { if (r.ref === v) r.status = 'read'; }); set('fas-refrep', RP); }
    else if (k === 'fill' || k === 'send') { var S = A.rf, FXA = TOP.refFixtures(), end = S.win === 'all' ? '9999' : rfPlus(cmToday(), +S.win), FX = FXA.filter(function (m) { return m.date <= end && (!S.lg || m.lg === S.lg); }), off = get('fas-refoff', {}), n = 0;
      if (k === 'fill') { var cnt = {}; FXA.forEach(function (m) { var a = AS[m.k] || {}; TOP.refRoles.forEach(function (r) { if (a[r[0]]) cnt[a[r[0]]] = (cnt[a[r[0]]] || 0) + 1; }); });
        FX.forEach(function (m) { var a = AS[m.k] = AS[m.k] || {}; (m.n ? TOP.refRoles.slice(0, Math.min(4, m.n)) : TOP.refRoles).forEach(function (r) { if (a[r[0]]) return; var pick = R.filter(function (x) { return !/Video/.test(x.g) && !(/Assistant/.test(x.g) && !/^a/.test(r[0])) && !(x.g === 'FIFA Referee' && /^a/.test(r[0])) && !rfClash(x.id, m, r[0], FXA, AS, off) && !rfElig(x, m, r[0]); }).sort(function (x, y) { return (cnt[x.id] || 0) - (cnt[y.id] || 0); })[0]; if (pick) { a[r[0]] = pick.id; cnt[pick.id] = (cnt[pick.id] || 0) + 1; n++; } }); });
        set('fas-refasg', AS); msg = n ? n + (n === 1 ? ' place' : ' places') + ' filled. Check the names, then send the appointments.' : 'No one is free for the open places. Add referees, or change a name by hand.'; }
      else { FX.forEach(function (m) { var a = AS[m.k]; if (!a) return; a.sent = a.sent || {}; TOP.refRoles.forEach(function (r) { if (a[r[0]] && a.sent[r[0]] !== a[r[0]]) { a.sent[r[0]] = a[r[0]]; n++; } else if (!a[r[0]]) delete a.sent[r[0]]; }); }); set('fas-refasg', AS); msg = n + (n === 1 ? ' appointment' : ' appointments') + ' sent. Each referee sees theirs in the portal. In the live system they also get an alert.'; } }
    render(); if (msg) toast(msg); });


  function news() { return newsPage(); }   // the story writer, further down with Post, whose store it shares
  // Documents: the website's library, plus what the office adds here (kept in this browser until the database is in)
  var CATS = TOP.docList.map(function (d) { return d[1]; }).filter(function (c, i, L) { return L.indexOf(c) === i; }), DOCMAX = 2 * 1024 * 1024;
  var added = function () { return get('fas-docs', []); };
  function docs() {
    var D = TOP.docList, M = added(), F = A.doc;
    var form = !F ? '' : '<div class="docf"><div class="docf-g"><label class="fl"><span>Title</span><input class="in" id="docT" value="' + E(F.t) + '" placeholder="e.g. FAS Constitution"></label>' +
      '<label class="fl"><span>Category</span><select class="in" id="docC">' + CATS.map(function (c) { return '<option' + (c === F.cat ? ' selected' : '') + '>' + E(c) + '</option>'; }).join('') + '</select></label></div>' +
      '<div class="docf-g"><label class="fl"><span>PDF from this computer, up to 2 MB</span><input class="in" id="docF" type="file" accept="application/pdf"></label>' +
      '<label class="fl"><span>Or a link to the PDF</span><input class="in" id="docU" value="' + E(F.url) + '" placeholder="https://"></label></div>' +
      (F.err ? '<p class="docf-e">' + E(F.err) + '</p>' : '') +
      '<div class="docf-b"><button class="btn" data-doc="save">Add to the library</button><button class="btn line" data-doc="cancel">Cancel</button><small>Kept in this browser until the database is in. A larger file goes in as a link.</small></div></div>';
    var row = function (d, i, mine) { return '<tr><td><b>' + E(d[0]) + '</b>' + (mine ? ' <span class="tag">Added ' + E(when(d[3])) + '</span>' : '') + '</td><td>' + E(d[1]) + '</td><td class="docs-a"><a class="btn line sm" href="' + E(d[2]) + '" target="_blank" rel="noopener"' + (mine && d[4] ? ' download="' + E(d[4]) + '"' : '') + '>Open PDF</a>' + (mine ? '<button class="btn line sm" data-doc="rm:' + i + '">Remove</button>' : '') + '</td></tr>'; };
    return '<div class="g pad">' + head('Documents', (D.length + M.length) + ' documents in the website’s library' + (M.length ? ', ' + M.length + ' added here.' : '.'), F ? '' : '<button class="btn" data-doc="new">Add a document</button>') + form +
      '<table><thead><tr><th>Document</th><th>Category</th><th></th></tr></thead><tbody>' + M.map(function (d, i) { return row(d, i, 1); }).join('') + D.map(function (d, i) { return row(d, i, 0); }).join('') + '</tbody></table></div>';
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-doc]'); if (!t) return; var k = t.dataset.doc;
    if (k === 'new') { A.doc = { t: '', cat: CATS[0], url: '', err: '' }; render(); $('#docT').focus(); return; }
    if (k === 'cancel') { A.doc = null; render(); return; }
    if (k.indexOf('rm:') === 0) { var L = added(); L.splice(+k.slice(3), 1); set('fas-docs', L); render(); return; }
    var F = A.doc, file = $('#docF').files[0]; F.t = $('#docT').value.trim(); F.cat = $('#docC').value; F.url = $('#docU').value.trim();
    var fail = function (m) { F.err = m; render(); };
    var done = function (href, name) { var L = added(); L.unshift([F.t, F.cat, href, new Date().toISOString(), name || '']); try { localStorage.setItem('fas-docs', JSON.stringify(L)); } catch (x) { return fail('This browser has no room left for the file. Add it as a link.'); } A.doc = null; render(); };
    if (!F.t) return fail('Give the document a title.');
    if (file) {
      if (file.type !== 'application/pdf') return fail('The file must be a PDF.');
      if (file.size > DOCMAX) return fail('That PDF is ' + (file.size / 1048576).toFixed(1) + ' MB. Up to 2 MB can be kept here for now; add it as a link.');
      var r = new FileReader(); r.onload = function () { done(r.result, file.name); }; r.onerror = function () { fail('The file could not be read.'); }; r.readAsDataURL(file); return;
    }
    if (!/^https?:\/\/\S+$/.test(F.url)) return fail('Choose a PDF or paste a link that starts with https://');
    done(F.url);
  });
  function partners() { return '<div class="g pad">' + head('Partners', 'The logos in the website’s partner band, in order.') + '<div class="logos">' + TOP.partners.map(function (p, i) { return '<figure><div><img src="assets/partners/' + E(p[1]) + '" alt=""></div><figcaption>' + (i + 1) + '. ' + E(p[0]) + '</figcaption></figure>'; }).join('') + '</div></div>'; }
  var SOON = {
    home: ['Homepage', 'Choose the stories in the top panels, the match in the band and the banners.', ['Order of the hero panels', 'Which match the band shows', 'Banners: Unleash The Roar, the shop, partner film']],
    matches: ['Matches', 'National team fixtures and results as the website shows them.', ['Add or move a fixture', 'Enter a result', 'Gate times, parking and advisories per match']],
    comps: ['Competitions', 'Amateur leagues and cups.', ['Fixtures, results and tables per competition', 'Team entries and registration', 'Disciplinary notices']],
    clubs: ['Clubs and academies', 'Member clubs and accredited academies, for Find a club.', ['Club and academy directory', 'Accreditation status', 'Club licensing documents']],
    fans: ['Supporters', 'Everyone FAS knows, one record each.', ['Who follows which team', 'Course applications and referee bookings on the same record', 'Notes, tags, saved groups, export']],
    tickets: ['Tickets', 'Matches on sale and where each Buy button goes.', ['On-sale dates and prices per match', 'Link to the ticketing partner', 'Sales figures from the partner']],
    alerts: ['Alerts', 'Email and push messages to supporters.', ['Match reminders', 'Ticket on-sale alerts', 'Course registration alerts']],
    settings: ['Settings', 'Staff and what each person can do.', ['Staff accounts and sign-in', 'Roles per department: Coaching sees only Coaching', 'A log of every change']]
  };
  function soon(k) { var s = SOON[k]; return '<div class="g pad soon">' + head(s[0], s[1], '<span class="tag">Next phase</span>') + '<p>Planned for this module:</p><ul>' + s[2].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>'; }
  // ---- Squads: who is in each national team, their photos, and who shows on the website ----
  var SQT = TOP.squadTeams, POS = ['Goalkeepers', 'Defenders', 'Midfielders', 'Forwards'], POS1 = { Goalkeepers: 'Goalkeeper', Defenders: 'Defender', Midfielders: 'Midfielder', Forwards: 'Forward' };
  A.team = 'lions'; A.pl = null;
  var sqSave = function (L) { var st = get('fas-squads', {}), dt = get('fas-squads-asof', {}); st[A.team] = L; dt[A.team] = '3 December 2026';
    try { localStorage.setItem('fas-squads', JSON.stringify(st)); localStorage.setItem('fas-squads-asof', JSON.stringify(dt)); return true; } catch (e) { return false; } };
  var sqEdit = function (id, fn) { var L = TOP.squadList(A.team); L.forEach(function (p) { if (p.id === id) fn(p); }); return sqSave(L); };
  var thumb = function (p, k) { return p[k] ? '<img src="' + E(p[k]) + '" alt="">' : '<span class="np">' + E((p.name || '?').split(' ').map(function (w) { return w[0]; }).slice(0, 2).join('')) + '</span>'; };
  function squads() {
    var L = TOP.squadList(A.team), T = SQT.filter(function (t) { return t[0] === A.team; })[0], edited = !!get('fas-squads', {})[A.team], sel = A.pl && L.filter(function (p) { return p.id === A.pl; })[0];
    var shown = L.filter(function (p) { return p.show; }).length, page = TOP.teams.filter(function (t) { return t.id === A.team; })[0];
    var list = '<div class="g pad">' + head('Squads', 'Add players and photos, and choose who shows on the website, for every national team and age group.', '<button class="btn" data-sq="add">Add a player</button>') +
      '<div class="bar"><div class="tabs">' + SQT.map(function (t) { var n = TOP.squadList(t[0]).length; return '<button class="tab' + (A.team === t[0] ? ' on' : '') + '" data-sq="team:' + t[0] + '">' + E(t[1]) + (n ? ' <span>' + n + '</span>' : '') + '</button>'; }).join('') + '</div></div>' +
      (L.length ? '<p class="note" style="margin:10px 0 4px">' + shown + ' of ' + L.length + ' showing on the website' + (page && /\.html$/.test(page.h) ? '. <a href="' + page.h + '#squad" target="_blank">See the ' + E(T[1]) + ' page</a>' : '. This team has no page on the new website yet; the squad is ready for when it does.') + (edited && TOP.squads[A.team] ? ' · <a href="#" data-sq="reset">Put back fas.org.sg’s list</a>' : '') + '</p>' +
        POS.map(function (g) { var R = L.filter(function (p) { return p.pos === g; }); return R.length ? '<h4 class="sqh">' + g + '</h4><table class="sqt"><tbody>' + R.map(function (p) { var n = ['photo', 'pose'].filter(function (k) { return p[k]; }).length;
          return '<tr class="row' + (A.pl === p.id ? ' on' : '') + (p.show ? '' : ' off') + '" data-sq="pick:' + E(p.id) + '" tabindex="0"><td class="ph">' + thumb(p, 'photo') + '</td><td class="nm">' + E(p.num) + '</td><td><b>' + E(p.name || '[NAME]') + '</b><small>' + E(p.club) + '</small></td><td class="pc">' + (n ? n + ' of 2 photos' : '<span class="tag new">No photo</span>') + '</td><td class="sx"><span>' + (p.show ? 'Showing' : 'Hidden') + '</span><button class="sw' + (p.show ? ' on' : '') + '" data-sq="show:' + E(p.id) + '" aria-label="Show ' + E(p.name) + ' on the website"></button></td></tr>'; }).join('') + '</tbody></table>' : ''; }).join('')
        : '<div class="empty">No players in the ' + E(T[1]) + ' squad yet.<br><button class="btn" style="margin-top:14px" data-sq="add">Add the first player</button></div>') + '</div>';
    if (!sel) return '<div class="split one">' + list + '</div>';
    var slot = function (k, l, hint) { return '<div class="slot"><span class="pv">' + (sel[k] ? '<img src="' + E(sel[k]) + '" alt="">' : '') + '</span><b>' + l + '</b><small>' + hint + '</small><label class="btn line sm">' + (sel[k] ? 'Replace' : 'Upload') + '<input type="file" accept="image/*" data-up="' + k + '" hidden></label>' + (sel[k] ? '<button class="lk" data-sq="rm:' + k + '">Remove</button>' : '') + '</div>'; };
    var f = function (k, l, extra) { return '<label class="fl"><span>' + l + '</span><input class="in" data-f="' + k + '" value="' + E(sel[k] || '') + '"' + (extra || '') + '></label>'; };
    return '<div class="split">' + list + '<aside class="g pad det"><div class="h"><div><h3>' + E(sel.name || 'New player') + '</h3><p class="note" style="margin:4px 0 0">' + E(T[1]) + ' · ' + POS1[sel.pos] + '</p></div><button class="ib x" data-sq="x" aria-label="Close">×</button></div>' +
      '<div class="swrow"><span><b>Show on the website</b><small>' + (sel.show ? 'In the squad on the ' + E(T[1]) + ' page.' : 'Kept here, hidden from the website.') + '</small></span><button class="sw' + (sel.show ? ' on' : '') + '" data-sq="show:' + E(sel.id) + '" aria-label="Show on the website"></button></div>' +
      '<h4>Details</h4><div class="ff">' + f('name', 'Name') + f('num', 'Shirt number', ' inputmode="numeric" maxlength="3"') + '<label class="fl"><span>Position</span><select class="in" data-f="pos">' + POS.map(function (g) { return '<option value="' + g + '"' + (sel.pos === g ? ' selected' : '') + '>' + POS1[g] + '</option>'; }).join('') + '</select></label>' + f('club', 'Club') + '</div>' +
      '<h4>On the card</h4><div class="ff f3">' + f('caps', 'Caps', ' inputmode="numeric" maxlength="3"') + f('goals', 'Goals', ' inputmode="numeric" maxlength="3"') + f('debut', 'Debut', ' placeholder="e.g. 12 Jun 2019"') + '</div><div class="ff f3">' + f('dob', 'Date of birth', ' placeholder="e.g. 19 Nov 1990"') + '</div><p class="note">Shown when a supporter hovers over or taps the card. Left empty, the card shows a bracketed placeholder. The app works out the age from the date of birth.</p>' +
      '<h4>Photos</h4><div class="slots">' + slot('photo', 'Card photo', 'Front on, home kit') + slot('pose', 'Pose', 'Shown on hover or tap') + '</div><p class="note">Any size works. Photos are cropped to 4 by 5, centred near the top.</p>' +
      '<div class="acts"><button class="btn line" data-sq="del">Remove from the squad</button></div></aside></div>';
  }
  var cropPhoto = function (file, done) { var r = new FileReader(); r.onload = function () { var im = new Image(); im.onload = function () { var W = 600, H = 750, c = document.createElement('canvas'); c.width = W; c.height = H; var s = Math.max(W / im.width, H / im.height), w = im.width * s, h = im.height * s; c.getContext('2d').drawImage(im, (W - w) / 2, (H - h) * .15, w, h); done(c.toDataURL('image/jpeg', .8)); }; im.onerror = function () { done(null); }; im.src = r.result; }; r.readAsDataURL(file); };
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-sq]'); if (!t) return; var a = t.dataset.sq.split(':'), k = a[0], v = a.slice(1).join(':'), msg, L;
    if (k === 'team') { A.team = v; A.pl = null; }
    else if (k === 'pick') { if (e.target.closest('.sw')) return; A.pl = v; }
    else if (k === 'x') A.pl = null;
    else if (k === 'show') { var nm, on; sqEdit(v, function (p) { p.show = p.show ? 0 : 1; nm = p.name || 'This player'; on = p.show; }); msg = nm + (on ? ' now shows on the website.' : ' is hidden from the website.'); e.stopPropagation(); }
    else if (k === 'add') { L = TOP.squadList(A.team); var id = 'p' + Date.now().toString(36); L.push({ id: id, name: '', club: '', pos: 'Midfielders', num: '', photo: '', pose: '', away: '', show: 0 }); sqSave(L); A.pl = id; msg = 'New player added, hidden until you switch them on.'; }
    else if (k === 'del') { L = TOP.squadList(A.team).filter(function (p) { return p.id !== A.pl; }); sqSave(L); A.pl = null; msg = 'Removed from the squad.'; }
    else if (k === 'rm') { sqEdit(A.pl, function (p) { p[v] = ''; }); msg = 'Photo removed.'; }
    else if (k === 'reset') { e.preventDefault(); var st = get('fas-squads', {}), dt = get('fas-squads-asof', {}); delete st[A.team]; delete dt[A.team]; set('fas-squads', st); set('fas-squads-asof', dt); A.pl = null; msg = 'Back to the list as fas.org.sg has it.'; }
    render(); if (msg) toast(msg);
    if (k === 'add') { var n = $('[data-f=name]'); if (n) n.focus(); }
  });
  document.addEventListener('change', function (e) { var t = e.target;
    if (t.dataset && t.dataset.f && A.pl) { var k = t.dataset.f, v = t.value.trim(); sqEdit(A.pl, function (p) { p[k] = /^(num|caps|goals)$/.test(k) ? v.replace(/\D/g, '') : v; }); render(); toast('Saved.'); }
    if (t.dataset && t.dataset.up && A.pl && t.files[0]) { var slot = t.dataset.up; cropPhoto(t.files[0], function (u) { if (!u) { toast('That file is not a photo this browser can read.'); return; } var ok = sqEdit(A.pl, function (p) { p[slot] = u; }); render(); toast(ok ? 'Photo added.' : 'This browser’s storage is full. In the live system photos go to the server.'); }); }
  });

  // ---- Post: one picture and caption, sent to the website, the app, Facebook and Instagram; and the app's opening photo ----
  // Saved posts live in fas-posts (newest first) and the app's Latest news row reads them. Facebook and Instagram wait for
  // Meta's approval: until then their switches are off, or shown as connected for a demonstration (fas-meta-demo). Nothing is
  // ever sent to Meta from here. Account names: FAS's own pages, as home-data.js lists them (facebook.com/singaporefootball,
  // instagram.com/fasingapore).
  var handle = function (n) { var s = TOP.social.filter(function (x) { return x[0] === n; })[0]; return s ? s[1].replace(/\/+$/, '').replace(/^.*\//, '') : ''; }, FBP = handle('Facebook'), IGA = handle('Instagram'), CAPMAX = 2200;
  var DEST = [['web', 'Website', 'Latest news', 'website'], ['app', 'App', 'Latest news row, at once', 'app'], ['fb', 'Facebook', 'Page: ' + FBP, 'Facebook'], ['ig', 'Instagram', 'Account: ' + IGA, 'Instagram']];
  var PCATS = ['lions', 'lionesses', 'youth', 'referees', 'fas'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var blank = function () { return { img: '', name: '', w: 0, h: 0, t: '', cat: 'fas', dest: { web: 0, app: 0, fb: 0, ig: 0 }, note: false, done: '' }; };
  A.np = blank();
  var demo = function () { return !!get('fas-meta-demo', 0); }, avail = function (k) { return k === 'web' || k === 'app' || demo(); }, SD = DEST.filter(function (d) { return d[0] === 'fb' || d[0] === 'ig'; });
  if (demo()) { A.np.dest.fb = 1; A.np.dest.ig = 1; }
  var chosen = function () { return SD.filter(function (d) { return avail(d[0]) && A.np.dest[d[0]]; }).map(function (d) { return d[0]; }); };
  var places = function (K) { if (K.length === 4) return 'all four'; var n = K.map(function (k) { return DEST.filter(function (d) { return d[0] === k; })[0][3]; });
    return (/^(web|app)$/.test(K[0]) ? 'the ' : '') + (n.length > 1 ? n.slice(0, -1).join(', ') + ' and ' : '') + n[n.length - 1]; };
  var posts = function () { var L = get('fas-posts', []); return Array.isArray(L) ? L.filter(function (p) { return p && p.id && p.dest; }) : []; };
  var store = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  var sgNow = function () { var p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Singapore', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; }); return p.year + '-' + p.month + '-' + p.day + 'T' + (p.hour === '24' ? '00' : p.hour) + ':' + p.minute; };
  // '2026-12-05T22:00' as "5 Dec 2026, 10pm" (the list) or "Sat 5 Dec, 10pm" (the app's own wording)
  var atWords = function (at, app) { var m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/.exec(at); if (!m) return ''; var h = +m[4], tm = (h % 12 || 12) + (m[5] === '00' ? '' : '.' + m[5]) + (h >= 12 ? 'pm' : 'am'), d = +m[3] + ' ' + MON[+m[2] - 1];
    return (app ? WD[new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay()] + ' ' + d : d + ' ' + m[1]) + ', ' + tm; };
  var shrink = function (file, max, q, done) { var r = new FileReader(); r.onerror = function () { done(null); }; r.onload = function () { var im = new Image(); im.onerror = function () { done(null); };
    im.onload = function () { var s = Math.min(1, max / im.width), w = Math.round(im.width * s), h = Math.round(im.height * s), c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(im, 0, 0, w, h); done(c.toDataURL('image/jpeg', q), w, h); }; im.src = r.result; }; r.readAsDataURL(file); };
  var NOCAP = 'The caption shows here as you type.';
  var capOut = function (tag) { return '<' + tag + ' data-c' + (A.np.t ? '' : ' class="nocap"') + '>' + E(A.np.t || NOCAP) + '</' + tag + '>'; };
  var pvImg = function (cls, style) { return A.np.img ? '<img class="' + cls + '" src="' + E(A.np.img) + '" alt=""' + (style ? ' style="' + style + '"' : '') + '>' : '<span class="' + cls + ' noimg"' + (style ? ' style="' + style + '"' : '') + '>No picture yet</span>'; };
  function sendBox() {
    var N = A.np, K = chosen(), ready = N.img && N.t.trim() && K.length, dm = demo() && (N.dest.fb || N.dest.ig);
    return '<button class="btn go" data-np="go"' + (ready ? '' : ' disabled') + '>' + (K.length ? 'Post to ' + places(K) : 'Choose where it goes') + '</button>' +
      (N.done ? '<p class="ok" role="status">' + E(N.done) + '</p>' : '<p>' + (!K.length ? 'Every switch is off.' : !N.img || !N.t.trim() ? 'Add a picture and a caption first.' : 'Goes out now to ' + places(K) + '.') + '</p>') +
      (dm && !N.done ? '<p>Demonstration: nothing is sent to Instagram or Facebook.</p>' : '');
  }
  function post(what) {
    var N = A.np, dm = demo(), K = chosen(), all = demo() && SD.every(function (d) { return N.dest[d[0]]; }), L = posts(), now = sgNow(), ratio = N.w ? N.h / N.w : 0;
    var on = function (k) { return avail(k) && N.dest[k]; };
    var tag = function (k) { return !avail(k) ? '<span class="tag short">Not connected yet</span>' : !N.dest[k] ? '<span class="tag">Off</span>' : k === 'fb' || k === 'ig' ? '<span class="tag short">Demo</span>' : '<span class="tag offer">Ready</span>'; };
    var cell = function (k, body) { return '<div class="pvc' + (on(k) ? '' : ' off') + '"><div class="pvh"><b>' + DEST.filter(function (d) { return d[0] === k; })[0][1] + '</b>' + tag(k) + '</div>' + body + '</div>'; };
    var cmp = '<section class="g pad cmp">' + head('New post', 'One picture and a caption, for Facebook and Instagram. Stories for the website and the app are written in News.') +
      '<span class="lab f">Picture</span>' +
      (N.img ? '<div class="pic"><img src="' + E(N.img) + '" alt=""><span><b>' + E(N.name) + '</b><small>' + N.w + ' by ' + N.h + '</small></span><label class="btn line sm">Replace<input type="file" accept="image/*" data-pf="post" hidden></label></div>'
        : '<div class="pic none"><span><b>No picture yet</b><small>A photograph or a match graphic.</small></span><label class="btn sm">Choose a picture<input type="file" accept="image/*" data-pf="post" hidden></label></div>') +
      '<label class="lab" for="npCap">Caption</label><div class="cap"><textarea class="in" id="npCap" rows="4" maxlength="' + CAPMAX + '" placeholder="What happened, in FAS’s own words.">' + E(N.t) + '</textarea><small><span id="npN">' + N.t.length + '</span> of 2,200</small></div>' +
      '<span class="lab">Team</span><div class="tabs sm">' + PCATS.map(function (c) { return '<button class="tab' + (N.cat === c ? ' on' : '') + '" data-np="cat:' + c + '">' + E(TOP.cats[c]) + '</button>'; }).join('') + '</div>' +
      '<span class="lab">Goes to</span><div class="dest"><div class="dr all"><span><b>Both</b><small>' + (dm ? 'Facebook and Instagram at once' : 'Once Meta is connected') + '</small></span><button class="sw' + (all ? ' on' : '') + '" data-np="all" aria-pressed="' + all + '" aria-label="Both"' + (dm ? '' : ' disabled') + '></button></div>' +
      SD.map(function (d) { var k = d[0], a = avail(k), meta = k === 'fb' || k === 'ig';
        return '<div class="dr"><span><b>' + d[1] + '</b><small>' + E(d[2]) + '</small></span>' + (meta ? '<span class="tag short">' + (a ? 'Demo' : 'Not connected yet') + '</span>' : '') +
          '<button class="sw' + (on(k) ? ' on' : '') + '" data-np="to:' + k + '" aria-pressed="' + !!on(k) + '" aria-label="' + d[1] + '"' + (a ? '' : ' disabled') + '></button></div>'; }).join('') + '</div>' +
      '<div class="meta-off">' + (dm ? '<b>Demonstration</b>Shown as it will be once FAS has signed in to Meta. Nothing is sent to Instagram or Facebook.'
        : '<b>Instagram and Facebook are not connected yet</b>Meta has to approve the link first. Until then nothing can be sent from this page. Switch on the demonstration below to see how it will work.<br><button class="btn sm" data-np="note" aria-expanded="' + N.note + '">Connect Instagram and Facebook</button>' +
          (N.note ? '<p class="mnote">FAS signs in to Meta once, with the account that runs its Facebook page and Instagram. Stackform sets this up with FAS when Meta’s approval is through. There is nothing to sign in to here yet.</p>' : '')) +
        '<div class="dm"><span>Show as connected, for demonstration</span><button class="sw' + (dm ? ' on' : '') + '" data-np="demo" aria-pressed="' + dm + '" aria-label="Show as connected, for demonstration"></button></div></div>' +
      '<div class="send" id="npSend">' + sendBox() + '</div></section>';
    var igr = !ratio ? '4/5' : ratio > 1.25 ? '4/5' : ratio < 1 / 1.91 ? '1.91/1' : N.w + '/' + N.h;
    var pv = '<section class="g pad">' + head('How it will look', 'The same post on Instagram and on Facebook. Each follows the picture and the caption as you type.') + '<div class="pv4 s2">' +
      cell('ig', '<div class="cardw ig"><div class="who"><img src="assets/fas-crest.png" alt=""><span><b>' + IGA + '</b></span></div>' + pvImg('ph', 'aspect-ratio:' + igr) + '<p><b>' + IGA + '</b> ' + capOut('span') + '</p></div>' +
        '<p class="pvn">' + (ratio > 1.25 ? 'Instagram trims tall pictures to 4 by 5. A little comes off the top and bottom of this one.' : ratio && ratio < 1 / 1.91 ? 'Instagram trims wide pictures. A little comes off the sides of this one.' : ratio ? 'Instagram shows the whole of this picture.' : 'Instagram trims tall pictures to 4 by 5.') + '</p>') +
      cell('fb', '<div class="cardw fbk"><div class="who"><img src="assets/fas-crest.png" alt=""><span><b>Football Association of Singapore</b><small>Just now</small></span></div>' + capOut('p') + pvImg('ph') + '</div><p class="pvn">Facebook shows the whole picture, with the caption above it.</p>') +
      '</div></section>';
    var sp = get('fas-splash', ''), si = get('fas-splash-info', null), src = sp || 'assets/app/splash.jpg', marks = ['adidas', 'MSIG'].map(function (n) { return TOP.partners.filter(function (p) { return p[0] === n; })[0]; }).filter(Boolean);
    var open = '<section class="g pad"><div class="opn"><div>' + head('Opening photo', 'The photograph supporters see each time the app opens. Change it for a match week, a tournament or a new kit.') +
      '<div class="cur"><img src="' + E(src) + '" alt=""><span><b>In use now</b><small>' + (sp ? E((si && si.name) || 'Your photograph') + (si && si.w ? ' · ' + si.w + ' by ' + si.h : '') : 'splash.jpg · 1170 by 2532') + '</small>' +
      (sp && si && si.w > si.h ? '<small>Wider than it is tall, so a phone cuts off the sides.</small>' : '') + '</span>' +
      '<span class="curb"><label class="btn">Change the photograph<input type="file" accept="image/*" data-pf="splash" hidden></label>' + (sp ? '<button class="lk" data-np="own">Use FAS’s own again</button>' : '') + '</span></div>' +
      '<ul class="steps"><li><span>What changes</span><b>The photograph only.</b></li><li><span>What stays the same</span><b>The animation, the FAS crest, and the adidas and MSIG marks.</b></li>' +
      '<li><span>Best picture</span><b>Upright, 1170 by 2532 or larger, with the players in the middle third.</b></li><li><span>When it shows</span><b>From the next time a supporter opens the app.</b></li></ul></div>' +
      '<div class="shots"><figure class="shot"><div class="phone s spl"><img class="bg" src="' + E(src) + '" alt=""></div><figcaption>The photograph comes up</figcaption></figure>' +
      '<figure class="shot"><div class="phone s spl"><img class="bg" src="' + E(src) + '" alt=""><i class="veil"></i><img class="crest" src="assets/fas-crest.png" alt=""><div class="marks">' + marks.map(function (p) { return '<img src="assets/partners/' + E(p[1]) + '" alt="' + E(p[0]) + '">'; }).join('') + '</div></div><figcaption>Then the crest and the partners</figcaption></figure></div></div></section>';
    if (what === 'open') return open;
    var SL = L.filter(function (p) { return !p.blocks && (p.dest.fb || p.dest.ig); }), srow = function (img, t, cat, at, tags, rm) { return '<tr><td class="pth"><img src="' + E(img) + '" alt="" loading="lazy"></td><td><b class="pcap">' + E(t) + '</b><small>' + E(TOP.cats[cat] || 'FAS') + ' · ' + atWords(at) + '</small></td><td class="pto">' + tags + '</td><td class="prm">' + rm + '</td></tr>'; };
    var list = '<section class="g pad">' + head('Posted', (SL.length ? SL.length + ' from this page, then the' : 'Nothing from this page yet. The') + ' seven FAS put on Facebook on 4 and 5 December, entered by hand.') +
      '<table class="plist"><thead><tr><th></th><th>Post</th><th>Went to</th><th></th></tr></thead><tbody>' +
      SL.map(function (p) { return srow(p.img, p.t, p.cat, p.at, SD.filter(function (d) { return p.dest[d[0]]; }).map(function (d) { return '<span class="tag short">' + d[1] + ', demo</span>'; }).join(' '), '<button class="btn line sm" data-np="rm:' + E(p.id) + '">Remove</button>'); }).join('') +
      TOP.posts.map(function (p) { return srow('assets/' + p.img, p.t, p.cat, p.at, '<span class="tag">Facebook, added by hand</span>', ''); }).join('') + '</tbody></table></section>';
    return '<div class="post">' + cmp + pv + '</div>' + list;
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-np]'); if (!t || t.disabled) return; var a = t.dataset.np.split(':'), k = a[0], v = a[1], N = A.np, msg;
    if (k !== 'go') N.done = '';
    if (k === 'cat') N.cat = v;
    else if (k === 'to') N.dest[v] = N.dest[v] ? 0 : 1;
    else if (k === 'all') { var on = !SD.every(function (d) { return N.dest[d[0]]; }); SD.forEach(function (d) { if (avail(d[0])) N.dest[d[0]] = on ? 1 : 0; }); }
    else if (k === 'note') N.note = !N.note;
    else if (k === 'demo') { var d = !demo(); set('fas-meta-demo', d ? 1 : 0); N.dest.fb = N.dest.ig = d ? 1 : 0; N.note = false; }
    else if (k === 'go') { var K = chosen(); if (!N.img || !N.t.trim() || !K.length) return;
      var p = { id: 'p' + Date.now().toString(36), at: sgNow(), cat: N.cat, img: N.img, t: N.t.trim(), dest: {}, demo: false }; DEST.forEach(function (x) { p.dest[x[0]] = K.indexOf(x[0]) >= 0; }); p.demo = !!(p.dest.fb || p.dest.ig);
      if (!store('fas-posts', [p].concat(posts()))) { toast('This browser’s storage is full. Remove an older post first. In the live system pictures go to the server.'); return; }
      A.np = blank(); if (demo()) { A.np.dest.fb = 1; A.np.dest.ig = 1; }
      A.np.done = 'Posted to ' + places(K) + '.' + (p.demo ? ' Demonstration: nothing was sent to Instagram or Facebook.' : ''); }
    else if (k === 'rm') { set('fas-posts', posts().filter(function (x) { return x.id !== v; })); msg = 'Post removed.'; }
    else if (k === 'own') { try { localStorage.removeItem('fas-splash'); localStorage.removeItem('fas-splash-info'); } catch (er) {} msg = 'Back to FAS’s own photograph.'; }
    render(); if (msg) toast(msg);
  });
  document.addEventListener('input', function (e) { if (e.target.id !== 'npCap') return; var N = A.np; N.t = e.target.value; N.done = '';
    [].forEach.call(document.querySelectorAll('[data-c]'), function (el) { el.textContent = N.t || NOCAP; el.classList.toggle('nocap', !N.t); });
    $('#npN').textContent = N.t.length; $('#npSend').innerHTML = sendBox(); });
  document.addEventListener('change', function (e) { var t = e.target, k = t.dataset && t.dataset.pf, f = k && t.files[0]; if (!f) return;
    if (k === 'post') shrink(f, 1000, .82, function (u, w, h) { if (!u) { toast('That file is not a picture this browser can read.'); return; } A.np.img = u; A.np.name = f.name; A.np.w = w; A.np.h = h; A.np.done = ''; render(); });
    else shrink(f, 1170, .8, function (u, w, h) { if (!u) { toast('That file is not a picture this browser can read.'); return; }
      var ok = store('fas-splash', u); if (ok) store('fas-splash-info', { name: f.name, w: w, h: h }); render(); toast(ok ? 'The app opens on this photograph from now on.' : 'This browser’s storage is full. In the live system photographs go to the server.'); });
  });

  // ---- News: write a story (Hafiz, 8 Dec). A headline, the words, and as many photographs as the story needs, each one
  // placed at the top or after the paragraph it belongs to. A published story is a post with blocks (fas-posts:
  // blocks [['p', text] | ['img', picture, caption]]); the website's news and story.html and the app's Latest news read it.
  var blankStory = function () { return { t: '', cat: 'fas', body: '', pics: [], done: '', id: '', dest: { web: 1, app: 1, fb: 0, ig: 0 }, top: true }; };   // a new story goes first in Top stories unless the switch is turned off
  var nsTo = function () { return DEST.filter(function (d) { return d[0] === 'web' || (avail(d[0]) && A.ns.dest[d[0]]); }).map(function (d) { return d[0]; }); };
  A.ns = blankStory();
  var paras = function () { return A.ns.body.split(/\n\s*\n/).map(function (x) { return x.replace(/\s+/g, ' ').trim(); }).filter(Boolean); };
  var nsBlocks = function () { var P = paras(), B = [], put = function (k) { A.ns.pics.forEach(function (x) { if (Math.min(x.after, P.length) === k) B.push(['img', x.img, x.cap.trim()]); }); };
    put(0); P.forEach(function (t, i) { B.push(['p', t]); put(i + 1); }); return B; };
  var nsRead = function () { var N = A.ns, B = nsBlocks(); if (!N.t.trim() && !B.length) return '<p class="ns-e">The story shows here as you write it.</p>';
    return '<span class="ns-c">' + E(TOP.cats[N.cat]) + ' · ' + atWords(sgNow()).split(',')[0] + '</span><h3>' + E(N.t || 'Headline') + '</h3>' +
      B.map(function (b) { return b[0] === 'p' ? '<p>' + E(b[1]) + '</p>' : '<figure><img src="' + E(b[1]) + '" alt="">' + (b[2] ? '<figcaption>' + E(b[2]) + '</figcaption>' : '') + '</figure>'; }).join(''); };
  var nsPlace = function () { var N = A.ns, P = paras(), h = '', slot = function (k) { return N.pics.map(function (x, i) { if (Math.min(x.after, P.length) !== k) return ''; var at = Math.min(x.after, P.length);
      return '<div class="ns-ph"><img src="' + E(x.img) + '" alt=""><span><b>' + E(x.name) + '</b><input class="in" data-nsc="' + i + '" maxlength="140" placeholder="Caption (optional)" value="' + E(x.cap) + '" aria-label="Caption"></span>' +
        '<button class="btn line sm" data-ns="up:' + i + '"' + (at <= 0 ? ' disabled' : '') + ' aria-label="Move this photograph up">Up</button><button class="btn line sm" data-ns="dn:' + i + '"' + (at >= P.length ? ' disabled' : '') + ' aria-label="Move this photograph down">Down</button><button class="btn line sm" data-ns="del:' + i + '">Remove</button></div>'; }).join(''); };
    if (!N.pics.length) return '<p class="ns-e">Add photographs, then move each one up or down to where it belongs in the story.</p>';
    h += slot(0); P.forEach(function (t, i) { h += '<p class="ns-pp"><i>Paragraph ' + (i + 1) + '</i>' + E(t.length > 110 ? t.slice(0, 110) + '…' : t) + '</p>' + slot(i + 1); });
    return h; };
  var nsSend = function () { var N = A.ns, ok = N.t.trim() && paras().length && N.pics.length;
    return '<button class="btn go" data-ns="go"' + (ok ? '' : ' disabled') + '>Publish to ' + places(nsTo()) + '</button>' +
      (N.done ? '<p class="ok" role="status">' + E(N.done) + ' <a href="story.html?id=' + E(N.id) + '" target="_blank" rel="noopener">See it on the website</a> · <a href="app/index.html?full" target="_blank" rel="noopener">See it in the app</a></p>'
        : '<p>' + (ok ? 'Goes out now, with ' + N.pics.length + (N.pics.length === 1 ? ' photograph.' : ' photographs.') + (N.top ? ' It also goes first in Top stories.' : '') + (demo() && (N.dest.fb || N.dest.ig) ? ' Demonstration: nothing is sent to Instagram or Facebook.' : '') : !N.t.trim() || !paras().length ? 'Write a headline and the story first.' : 'Add at least one photograph: it is the picture on the story’s card.') + '</p>'); };
  function newsPage() {
    var N = A.ns, L = posts().filter(function (p) { return p.blocks; });
    var cmp = '<section class="g pad cmp">' + head('Write a story', 'For the website and the app. Leave an empty line between paragraphs.') +
      '<label class="lab f" for="nsT">Headline</label><input class="in" id="nsT" maxlength="140" placeholder="What happened" value="' + E(N.t) + '">' +
      '<span class="lab">Team</span><div class="tabs sm">' + PCATS.map(function (c) { return '<button class="tab' + (N.cat === c ? ' on' : '') + '" data-ns="cat:' + c + '">' + E(TOP.cats[c]) + '</button>'; }).join('') + '</div>' +
      '<label class="lab" for="nsB">Story</label><textarea class="in ns-b" id="nsB" rows="12" placeholder="The first paragraph.&#10;&#10;The second paragraph.">' + E(N.body) + '</textarea>' +
      '<span class="lab">Photographs</span><div class="pic none"><span><b>' + (N.pics.length ? N.pics.length + (N.pics.length === 1 ? ' photograph' : ' photographs') + ' in this story' : 'No photographs yet') + '</b><small>Choose one or several at once. The first one is the picture on the story’s card.</small></span><label class="btn sm">Add photographs<input type="file" accept="image/*" multiple data-nsf hidden></label></div>' +
      '<span class="lab">Where the photographs go</span><div class="ns-pl" id="nsPl">' + nsPlace() + '</div>' +
      '<span class="lab">Goes to</span><div class="dest">' + DEST.filter(function (d) { return d[0] === 'web' || d[0] === 'app'; }).map(function (d) { var k = d[0], a = avail(k), meta = k === 'fb' || k === 'ig', on = k === 'web' || (a && N.dest[k]);
        return '<div class="dr"><span><b>' + d[1] + '</b><small>' + (meta ? 'The headline, the first photograph and a link to the story' : k === 'web' ? 'Latest news, and its own page' : 'Latest news row, at once') + '</small></span>' + (meta ? '<span class="tag short">' + (a ? 'Demo' : 'Not connected yet') + '</span>' : '') + '<button class="sw' + (on ? ' on' : '') + '" data-ns="to:' + k + '" aria-pressed="' + !!on + '" aria-label="' + d[1] + '"' + (a && k !== 'web' ? '' : ' disabled') + '></button></div>'; }).join('') +
        '<div class="dr"><span><b>Top stories</b><small>First at the top of the website and on the app’s Home. Change the order on the Homepage page.</small></span><button class="sw' + (N.top ? ' on' : '') + '" data-ns="top" aria-pressed="' + !!N.top + '" aria-label="Top stories"></button></div></div>' +
      '<div class="send" id="nsSend">' + nsSend() + '</div></section>';
    var pv = '<section class="g pad">' + head('How it reads', 'The story as supporters will see it, photographs in place.') + '<div class="ns-rd" id="nsRd">' + nsRead() + '</div></section>';
    var h = hmGet(), inTop = {}, all = hmNews(), F = A.nf || 'all'; hmRows(h).forEach(function (r) { if (r.n && (r.web || r.app)) inTop[r.n.h] = 1; });
    var went = function (p) { return DEST.filter(function (d) { return p.dest[d[0]]; }).map(function (d) { var m = d[0] === 'fb' || d[0] === 'ig'; return '<span class="tag' + (m && p.demo ? ' short' : '') + '">' + d[1] + (m && p.demo ? ', demo' : '') + '</span>'; }).join(' '); };
    var topB = function (u, ok) { var i = -1; all.forEach(function (n, j) { if (n.h === u && n.img) i = j; }); return inTop[u] ? '<span class="tag offer">In Top stories</span>' : i < 0 || !ok ? '' : '<button class="btn line sm" data-nw="top:' + i + '">Add to Top stories</button>'; };
    var prow = function (img, kind, t, cat, at, tags, act) { return '<tr><td class="pth">' + (img ? '<img src="' + E(img) + '" alt="" loading="lazy">' : '') + '</td><td><b class="pcap">' + E(t) + '</b><small>' + kind + ' · ' + E(TOP.cats[cat] || 'FAS') + ' · ' + at + '</small></td><td class="pto">' + tags + '</td><td class="prm">' + act + '</td></tr>'; };
    var own = posts().filter(function (p) { return p.dest.web || p.dest.app; }), rows = [];
    if (F === 'all' || F === 'own') own.forEach(function (p) { var u = 'story.html?id=' + encodeURIComponent(p.id); rows.push(prow(p.img, p.blocks ? 'Story' : 'Post', p.t, p.cat, atWords(p.at), went(p), topB(u, p.dest.web) + (p.dest.web ? ' <a class="lk" href="' + u + '" target="_blank" rel="noopener">Open</a>' : '') + ' <button class="lk d" data-' + (p.blocks ? 'ns' : 'np') + '="rm:' + E(p.id) + '">Remove</button>')); });
    if (F === 'all' || F === 'site') TOP.news.forEach(function (n) { rows.push(prow(n.img ? 'assets/' + n.img : '', 'Story', n.t, n.cat, when(n.date), '<span class="tag">Website</span> <span class="tag">App</span>', topB(n.h, 1))); });
    var list = '<section class="g pad">' + head('Everything published', own.length + ' written here and ' + TOP.news.length + ' from fas.org.sg. Posts for Facebook and Instagram are on the Socials page.') +
      '<div class="fx-bar"><div class="tabs sm">' + [['all', 'All', own.length + TOP.news.length], ['own', 'Written here', own.length], ['site', 'fas.org.sg', TOP.news.length]].map(function (f) { return '<button class="tab' + (F === f[0] ? ' on' : '') + '" data-nw="f:' + f[0] + '">' + f[1] + '<span>' + f[2] + '</span></button>'; }).join('') + '</div></div>' +
      (rows.length ? '<table class="plist nw"><thead><tr><th></th><th>What</th><th>Went to</th><th></th></tr></thead><tbody>' + rows.join('') + '</tbody></table>' : '<p class="cp-n"><span>Nothing written here yet. Write a story above.</span></p>') + '</section>';
    return '<div class="post ns">' + cmp + pv + '</div>' + list;
  }
  // put a story first in Top stories (website and app); the Homepage page orders the list
  var nwTop = function (u) { var n = hmNews().filter(function (x) { return x.h === u && x.img; })[0]; if (!n) return false; var h = hmGet(), R = hmRows(h); if (R.some(function (r) { return r.n && r.n.h === u; })) R.forEach(function (r) { if (r.n && r.n.h === u) { r.web = r.web || R.filter(function (y) { return y.web; }).length < 6; r.app = r.app || R.filter(function (y) { return y.app; }).length < 5; } });
    else R.unshift({ p: TOP.panelOf(n), n: n, virt: 1, web: R.filter(function (y) { return y.web; }).length < 6, app: R.filter(function (y) { return y.app; }).length < 5 }); hmCommit(h, R); return true; };
  document.addEventListener('click', function (e) { var t = e.target.closest('[data-nw]'); if (!t) return; var d = t.dataset.nw, k = d.slice(0, d.indexOf(':')), v = d.slice(d.indexOf(':') + 1);
    if (k === 'f') A.nf = v;
    else if (k === 'top') { var n = hmNews()[+v]; if (n && nwTop(n.h)) { render(); toast('Added to Top stories. Order it on the Homepage page.'); } return; }
    render(); });
  var nsFresh = function () { var a = $('#nsPl'), b = $('#nsRd'), c = $('#nsSend'); if (a) a.innerHTML = nsPlace(); if (b) b.innerHTML = nsRead(); if (c) c.innerHTML = nsSend(); };
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-ns]'); if (!t || t.disabled) return; var a = t.dataset.ns.split(':'), k = a[0], v = a[1], N = A.ns, P = paras(), x = N.pics[+v];
    if (k !== 'go') { N.done = ''; N.id = ''; }
    if (k === 'cat') { N.cat = v; render(); return; }
    if (k === 'to') { if (v !== 'web' && avail(v)) N.dest[v] = N.dest[v] ? 0 : 1; render(); return; }
    if (k === 'top') { N.top = !N.top; render(); return; }
    if (k === 'up' && x) x.after = Math.max(0, Math.min(x.after, P.length) - 1);
    else if (k === 'dn' && x) x.after = Math.min(P.length, x.after + 1);
    else if (k === 'del' && x) { N.pics.splice(+v, 1); render(); return; }
    else if (k === 'rm') { set('fas-posts', posts().filter(function (p) { return p.id !== v; })); render(); toast('Story removed. It is off the website and the app.'); return; }
    else if (k === 'go') { if (!N.t.trim() || !P.length || !N.pics.length) return; var B = nsBlocks(), first = B.filter(function (b) { return b[0] === 'img'; })[0];
      var p = { id: 's' + Date.now().toString(36), at: sgNow(), cat: N.cat, img: first ? first[1] : '', t: N.t.trim(), blocks: B, dest: {}, demo: false }, K = nsTo(), tp = N.top; DEST.forEach(function (d) { p.dest[d[0]] = K.indexOf(d[0]) >= 0; }); p.demo = !!(p.dest.fb || p.dest.ig);
      if (!store('fas-posts', [p].concat(posts()))) { toast('This browser’s storage is full. Remove an older story or post first. In the live system photographs go to the server.'); return; }
      if (tp) nwTop('story.html?id=' + encodeURIComponent(p.id));
      A.ns = blankStory(); A.ns.done = 'Published to ' + places(K) + '.' + (tp ? ' It is first in Top stories.' : '') + (p.demo ? ' Demonstration: nothing was sent to Instagram or Facebook.' : ''); A.ns.id = p.id; render(); return; }
    nsFresh();
  });
  document.addEventListener('input', function (e) { var t = e.target, N = A.ns;
    if (t.id === 'nsT') { N.t = t.value; N.done = ''; $('#nsRd').innerHTML = nsRead(); $('#nsSend').innerHTML = nsSend(); }
    else if (t.id === 'nsB') { N.body = t.value; N.done = ''; nsFresh(); }
    else if (t.dataset && t.dataset.nsc != null && N.pics[+t.dataset.nsc]) { N.pics[+t.dataset.nsc].cap = t.value; $('#nsRd').innerHTML = nsRead(); } });
  document.addEventListener('change', function (e) { var t = e.target; if (!t.dataset || t.dataset.nsf == null || !t.files.length) return; var F = [].slice.call(t.files), left = F.length, bad = 0, got = [];
    F.forEach(function (f, i) { shrink(f, 1400, .8, function (u) { if (u) got[i] = { img: u, name: f.name, cap: '', after: 0 }; else bad++;
      if (--left) return; got = got.filter(Boolean); var P = paras().length;
      // the first photograph of a story goes to the top; later ones go to the end, ready to be moved up
      got.forEach(function (x) { x.after = A.ns.pics.length ? P : 0; A.ns.pics.push(x); }); A.ns.done = ''; render();
      if (bad) toast(bad + (bad === 1 ? ' file was' : ' files were') + ' not a picture this browser can read.'); }); }); });

  // ---- Matches and Alerts (Hafiz, 8 Dec, after the SPL admin's Fixtures, Content calendar and Notifications) ----
  // Matches: the week as a calendar (games, stories and posts, alerts), then every fixture and result with filters.
  // Alerts: a title and one line, to everyone or one team's followers, now or later. Kept in fas-alerts
  // [{id, at (ms), title, body, aud}]; the app's Alerts screen and the website read them. No phone is buzzed from the mock.
  var alertsL = function () { var L = get('fas-alerts', []); return Array.isArray(L) ? L.filter(function (a) { return a && a.id && a.title && +a.at; }) : []; };
  var AUD = [['all', 'Everyone']].concat(TOP.follow.map(function (f) { return [f.id, f.t + ' followers']; })), audName = function (k) { var a = AUD.filter(function (x) { return x[0] === k; })[0]; return a ? a[1] : 'Everyone'; };
  var sgDay = function (ms) { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Singapore' }).format(new Date(ms)); };
  var sgTime = function (ms) { var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Singapore', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(ms)).replace(':00', '').replace(':', '.').replace(/\s/g, '').toLowerCase(); return p; };
  var koMs = function (m) { return Date.parse(m.date + 'T' + (m.time || '12:00') + ':00+08:00'); }, koWords = function (m) { return sgTime(koMs(m)); };
  var dWords = function (iso, long) { var d = new Date(iso + 'T12:00:00+08:00'); return new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Singapore', weekday: 'short', day: 'numeric', month: 'short' }).format(d).replace(',', ''); };
  A.mxF = 'all'; A.mxT = ''; A.calWk = 0; A.al = { title: '', body: '', aud: 'all', when: 'now', at: '', done: '' };
  function calendarBox() {
    var today = sgDay(Date.now()), base = new Date(today + 'T12:00:00+08:00'), mon = new Date(base.getTime() - ((base.getUTCDay() + 6) % 7) * 864e5 + A.calWk * 7 * 864e5);
    var days = [0, 1, 2, 3, 4, 5, 6].map(function (k) { return sgDay(mon.getTime() + k * 864e5); }), items = {}, add = function (d, t, h) { (items[d] = items[d] || []).push([t, h]); };
    TOP.matches.forEach(function (m) { if (days.indexOf(m.date) >= 0) add(m.date, koMs(m), '<span class="ci fx">' + E(m.h[1]) + ' v ' + E(m.a[1]) + '<small>' + (m.score ? m.score[0] + '–' + m.score[1] + ' · ' : koWords(m) + ' · ') + E(m.label) + '</small></span>'); });
    posts().forEach(function (p) { var ms = Date.parse(p.at + ':00+08:00'); add(p.at.slice(0, 10), ms, '<button class="ci sy" data-page="' + (p.blocks || p.dest.web ? 'news' : 'post') + '">' + E(p.t.length > 60 ? p.t.slice(0, 58) + '…' : p.t) + '<small>' + sgTime(ms) + ' · ' + (p.blocks ? 'story' : 'post') + '</small></button>'); });
    TOP.news.forEach(function (n) { if (days.indexOf(n.date) >= 0) add(n.date, Date.parse(n.date + 'T00:01:00+08:00'), '<span class="ci sy">' + E(n.t.length > 60 ? n.t.slice(0, 58) + '…' : n.t) + '<small>story · on the website</small></span>'); });
    alertsL().forEach(function (a) { add(sgDay(a.at), a.at, '<button class="ci al" data-page="alerts">' + E(a.title) + '<small>' + sgTime(a.at) + ' · alert' + (a.at > Date.now() ? ' · scheduled' : '') + '</small></button>'); });
    C.forEach(function (c) { var m = /(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/.exec(c.st || ''); if (!m || !isOpen(c)) return; var iso = (m[2] === 'Jan' ? '2027' : '2026') + '-' + ('0' + (MON.indexOf(m[2]) + 1)).slice(-2) + '-' + ('0' + m[1]).slice(-2); if (days.indexOf(iso) >= 0) add(iso, Date.parse(iso + 'T23:00:00+08:00'), '<button class="ci co" data-page="coaching">' + E(c.t) + '<small>' + E(c.st) + '</small></button>'); });
    return '<section class="g pad cal"><div class="h"><div><h2>This week</h2><p>' + dWords(days[0]) + ' to ' + dWords(days[6]) + '. Matches, stories, posts, alerts and course deadlines in one place.</p></div><span class="calb"><button class="btn line sm" data-mx="wk:-1" aria-label="The week before">‹</button><button class="btn line sm" data-mx="wk:0">This week</button><button class="btn line sm" data-mx="wk:1" aria-label="The week after">›</button></span></div>' +
      '<div class="cal-w">' + days.map(function (d) { return '<div class="cal-d' + (d === today ? ' today' : '') + '"><span class="cal-dh">' + dWords(d).replace(/ \w+$/, '') + '</span>' + (items[d] || []).sort(function (x, y) { return x[0] - y[0]; }).map(function (x) { return x[1]; }).join('') + '</div>'; }).join('') + '</div>' +
      '<p class="cal-k"><span class="fx">Match</span><span class="sy">Story or post</span><span class="al">Alert</span><span class="co">Course deadline</span></p></section>';
  }
  function matchesPage() {
    var f = A.mxF, t = A.mxT, now = Date.now(), teams = [], seen = {}; TOP.matches.forEach(function (m) { if (!seen[m.team]) { seen[m.team] = 1; teams.push([m.team, m.label]); } });
    var L = TOP.matches.map(function (m, i) { return [m, i]; }).filter(function (x) { var m = x[0]; return (!t || m.team === t) && (f === 'all' || (f === 'res' ? !!m.score : !m.score)); }).sort(function (a, b) { return koMs(a[0]) - koMs(b[0]); });
    var months = [], by = {}; L.forEach(function (x) { var k = x[0].date.slice(0, 7); if (!by[k]) { by[k] = []; months.push(k); } by[k].push(x); });
    var pic = function (x) { return x[2] ? '<img src="assets/' + E(x[2]) + '" alt="">' : ''; };
    var row = function (x) { var m = x[0], played = !!m.score, live = !played && koMs(m) <= now && now - koMs(m) < 2.5 * 36e5;
      return '<div class="fx-row"><span class="fx-d">' + dWords(m.date) + '</span><span class="fx-t r">' + E(m.h[1]) + pic(m.h) + '</span>' + (played ? '<b class="fx-sc">' + m.score[0] + '–' + m.score[1] + '</b>' : '<span class="fx-ko">' + koWords(m) + '</span>') + '<span class="fx-t">' + pic(m.a) + E(m.a[1]) + '</span>' +
        '<span class="fx-v"><b>' + E(m.label) + '</b>' + E(m.comp) + ' · ' + (m.venue ? E(m.venue) : 'Venue to follow') + '</span>' +
        '<span class="fx-a">' + (played ? '<span class="tag">Played</span>' : live ? '<span class="tag new">Live</span>' : '<span class="tag offer">Upcoming</span>') + (m.tickets && !played ? '<span class="tag short">On sale</span>' : '') + '<button class="btn line sm" data-mx="al:' + x[1] + '">' + (played ? 'Alert the result' : 'Send an alert') + '</button></span></div>'; };
    var mName = function (k) { return ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][+k.slice(5) - 1] + ' ' + k.slice(0, 4); };
    return calendarBox() + '<section class="g pad">' + head('Fixtures and results', TOP.matches.length + ' matches listed, ' + TOP.matches.filter(function (m) { return m.score; }).length + ' played. Adding, moving and postponing a match comes with the database.') +
      '<div class="fx-bar"><div class="tabs">' + [['all', 'All'], ['up', 'Upcoming'], ['res', 'Results']].map(function (x) { return '<button class="tab' + (f === x[0] ? ' on' : '') + '" data-mx="f:' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<select class="in" id="mxT" aria-label="Team"><option value="">Every team and league</option>' + teams.map(function (x) { return '<option value="' + E(x[0]) + '"' + (t === x[0] ? ' selected' : '') + '>' + E(x[1]) + '</option>'; }).join('') + '</select></div>' +
      (months.length ? months.map(function (k) { return '<h3 class="fx-m">' + mName(k) + '</h3>' + by[k].map(row).join(''); }).join('') : '<p class="ns-e">No matches fit.</p>') +
      (f !== 'res' ? '<h3 class="fx-m">To come</h3>' + TOP.ahead.filter(function (a) { return !t || a[2].toLowerCase() === t; }).map(function (a) { return '<div class="fx-row"><span class="fx-d">' + E(a[0]) + '</span><span class="fx-v w"><b>' + E(a[2]) + '</b>' + E(a[1]) + ' · fixtures to follow</span></div>'; }).join('') : '') + '</section>';
  }
  var alStart = function () { var S = [], nx = TOP.matches.filter(function (m) { return !m.score && koMs(m) > Date.now(); }).sort(function (a, b) { return koMs(a) - koMs(b); })[0], last = TOP.matches.filter(function (m) { return m.score && m.team !== 'spl'; }).sort(function (a, b) { return koMs(b) - koMs(a); })[0], lead = TOP.news[0];
    if (nx) S.push(['Next match', nx.h[1] + ' v ' + nx.a[1], dWords(nx.date) + ', ' + koWords(nx) + (nx.venue ? ' at ' + nx.venue : '') + '.', TOP.follow.some(function (f) { return f.id === nx.team; }) ? nx.team : 'all']);
    if (last) S.push(['Last result', 'Full time: ' + last.h[1] + ' ' + last.score[0] + '–' + last.score[1] + ' ' + last.a[1], last.comp + ', ' + last.venue + '.', TOP.follow.some(function (f) { return f.id === last.team; }) ? last.team : 'all']);
    if (lead) S.push(['Lead story', lead.t.length > 60 ? lead.t.slice(0, 58) + '…' : lead.t, 'Read it now on the website and in the app.', TOP.follow.some(function (f) { return f.id === lead.cat; }) ? lead.cat : 'all']);
    return S; };
  // an alert reaches every open app over the live link (fas-live.js), as a notification; a scheduled one goes when its time comes,
  // while a dashboard is open; an app that opens later asks for the last day's alerts ("alert?"). The live system sends them from the server.
  var alPush = function (x, fresh) { if (window.FASLIVE) FASLIVE.send('alert', { id: x.id, at: x.at, title: x.title, body: x.body || '', aud: x.aud || 'all', fresh: fresh ? 1 : 0 }); };
  if (window.FASLIVE) {
    FASLIVE.on('alert?', function () { var now = Date.now(); alertsL().filter(function (x) { return x.at <= now && now - x.at < 864e5; }).slice(0, 5).reverse().forEach(function (x) { alPush(x, 0); }); });
    setInterval(function () { var now = Date.now(), L = alertsL(), due = L.filter(function (x) { return !x.live && x.at <= now; }); if (!due.length) return; due.forEach(function (x) { x.live = 1; alPush(x, now - x.at < 6e5); }); set('fas-alerts', L); }, 15000);
  }
  var alSend = function () { var N = A.al; return '<button class="btn go" data-mx="send"' + (N.title.trim() ? '' : ' disabled') + '>' + (N.when === 'later' ? 'Schedule' : 'Send now') + '</button>' + (N.done ? '<p class="ok" role="status">' + E(N.done) + '</p>' : '<p>' + (N.title.trim() ? 'Goes to ' + audName(N.aud).toLowerCase() + ', in the app and on the website.' : 'An alert needs a title.') + '</p>'); };
  function alertsPage() {
    var N = A.al, L = alertsL().sort(function (a, b) { return b.at - a.at; }), now = Date.now(), S = alStart();
    var cmp = '<section class="g pad cmp">' + head('New alert', 'A short title, then one line that says what to do or where to look.') +
      '<span class="lab f">Start from</span><div class="tabs sm al-st">' + S.map(function (x, i) { return '<button class="tab" data-mx="st:' + i + '">' + E(x[0]) + '</button>'; }).join('') + '</div>' +
      '<label class="lab" for="alT">Title</label><input class="in" id="alT" maxlength="60" placeholder="Lions v [OPPONENT], tonight" value="' + E(N.title) + '">' +
      '<label class="lab" for="alB">Message</label><input class="in" id="alB" maxlength="140" placeholder="Gates open at 5.30pm. Kick-off 7.30pm at Jalan Besar." value="' + E(N.body) + '">' +
      '<div class="al-2"><div><label class="lab" for="alA">Who gets it</label><select class="in" id="alA">' + AUD.map(function (x) { return '<option value="' + x[0] + '"' + (N.aud === x[0] ? ' selected' : '') + '>' + E(x[1]) + '</option>'; }).join('') + '</select></div>' +
      '<div><label class="lab" for="alW">When</label><select class="in" id="alW"><option value="now">Now</option><option value="later"' + (N.when === 'later' ? ' selected' : '') + '>Later</option></select></div></div>' +
      (N.when === 'later' ? '<label class="lab" for="alAt">Send at (Singapore time)</label><input class="in" type="datetime-local" id="alAt" value="' + E(N.at) + '">' : '') +
      '<p class="al-n">Supporters choose which alerts they get. A team’s alert goes only to supporters who follow that team. In this mock it appears in the app’s Alerts screen and on the website; phones are buzzed once the app is in the stores.</p>' +
      '<div class="send" id="alSend">' + alSend() + '</div></section>';
    var pv = '<section class="g pad">' + head('On a locked phone', 'As it arrives.') + '<div class="lock"><span class="lk-d">' + new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Singapore', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date()) + '</span><span class="lk-t">' + new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Singapore', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()) + '</span>' +
      '<div class="lk-n"><img src="assets/fas-crest.png" alt=""><span><small>FAS · now</small><b id="lkT">' + E(N.title || 'Title') + '</b><i id="lkB">' + E(N.body || 'Message') + '</i></span></div></div></section>';
    var list = '<section class="g pad">' + head('Sent and scheduled', L.length ? L.length + (L.length === 1 ? ' alert' : ' alerts') + ' from this page.' : 'Nothing sent from this page yet.') + (L.length ? '<table><thead><tr><th>When</th><th>Alert</th><th>To</th><th></th><th></th></tr></thead><tbody>' +
      L.map(function (a) { return '<tr><td>' + dWords(sgDay(a.at)) + ', ' + sgTime(a.at) + '</td><td><b>' + E(a.title) + '</b><small>' + E(a.body) + '</small></td><td>' + E(audName(a.aud)) + '</td><td>' + (a.at > now ? '<span class="tag short">Scheduled</span>' : '<span class="tag offer">Sent</span>') + '</td><td><button class="btn line sm" data-mx="rm:' + E(a.id) + '">' + (a.at > now ? 'Cancel' : 'Remove') + '</button></td></tr>'; }).join('') + '</tbody></table>' : '') + '</section>';
    return '<div class="post">' + cmp + pv + '</div>' + list;
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-mx]'); if (!t || t.disabled) return; var a = t.dataset.mx.split(':'), k = a[0], v = a[1], N = A.al;
    if (k === 'wk') A.calWk = +v ? A.calWk + (+v) : 0;
    else if (k === 'f') A.mxF = v;
    else if (k === 'al') { var m = TOP.matches[+v]; if (!m) return; var fol = TOP.follow.some(function (f) { return f.id === m.team; });
      A.al = { title: m.score ? 'Full time: ' + m.h[1] + ' ' + m.score[0] + '–' + m.score[1] + ' ' + m.a[1] : m.h[1] + ' v ' + m.a[1], body: m.score ? m.comp + (m.venue ? ', ' + m.venue : '') + '.' : dWords(m.date) + ', ' + koWords(m) + (m.venue ? ' at ' + m.venue : '') + '.', aud: fol ? m.team : 'all', when: 'now', at: '', done: '' }; A.page = 'alerts'; location.hash = 'alerts'; }
    else if (k === 'st') { var x = alStart()[+v]; if (x) { N.title = x[1]; N.body = x[2]; N.aud = x[3]; N.done = ''; } }
    else if (k === 'send') { var title = N.title.trim(), at = Date.now(); if (!title) return;
      if (N.when === 'later') { at = Date.parse(N.at + ':00+08:00'); if (!N.at || !(at > Date.now())) { toast(N.at ? 'That time has passed. Pick a later one.' : 'Pick when to send it.'); return; } }
      var one = { id: 'a' + Date.now().toString(36), at: at, title: title, body: N.body.trim(), aud: N.aud }; if (at <= Date.now()) { one.live = 1; alPush(one, 1); }
      set('fas-alerts', [one].concat(alertsL()));
      A.al = { title: '', body: '', aud: 'all', when: 'now', at: '', done: at > Date.now() ? 'Scheduled for ' + dWords(sgDay(at)) + ', ' + sgTime(at) + '.' : 'Sent to ' + audName(N.aud).toLowerCase() + '.' }; }
    else if (k === 'rm') { set('fas-alerts', alertsL().filter(function (x) { return x.id !== v; })); }
    render();
  });
  document.addEventListener('input', function (e) { var t = e.target, N = A.al; if (t.id === 'alT') { N.title = t.value; N.done = ''; $('#lkT').textContent = N.title || 'Title'; $('#alSend').innerHTML = alSend(); } else if (t.id === 'alB') { N.body = t.value; $('#lkB').textContent = N.body || 'Message'; } else if (t.id === 'alAt') N.at = t.value; });
  document.addEventListener('change', function (e) { var t = e.target; if (t.id === 'mxT') { A.mxT = t.value; render(); } else if (t.id === 'alA') { A.al.aud = t.value; A.al.done = ''; $('#alSend').innerHTML = alSend(); } else if (t.id === 'alW') { A.al.when = t.value; render(); } });

  // ---- Homepage and Tickets (Hafiz, 8 Dec). Homepage: the order of the top panels, which show, and which sections of the
  // home page are on (fas-home; home.js reads it). Tickets: which matches are on sale, where Buy goes and the prices
  // (fas-tix; home-data.js reads it, so the website and the app take the same answer). ----
  // the app's Home story cards: the office's own list (h.app, story links in order), or what the app picks by itself
  var hmApp = function (h) { var by = function (u) { return hmNews().filter(function (n) { return n.img && n.h === u; })[0]; }, L = (Array.isArray(h.app) ? h.app : []).map(by).filter(Boolean); if (L.length) return L.slice(0, 5);
    var l0 = (h.appLead && by(h.appLead)) || TOP.news.filter(function (n) { return n.img && (n.cat === 'lions' || n.cat === 'lionesses'); })[0]; L = TOP.news.filter(function (n) { return n.img && n !== l0; }); if (l0) L.unshift(l0); return L.slice(0, 5); };
  var hmNews = function () { return TOP.ownNews().concat(TOP.news.filter(function (n) { return !n.own; })); };   // stories written here first, then Latest news
  var hmGet = function () { var h = get('fas-home', {}); if (!h || typeof h !== 'object') h = {}; h.order = Array.isArray(h.order) ? h.order : []; h.add = Array.isArray(h.add) ? h.add : []; h.hide = h.hide || {}; h.off = h.off || {}; return h; };
  var hmStories = function () { var d = sgDay(Date.now()), h = hmGet(), pos = function (x) { var i = h.order.indexOf(x.title); return i < 0 ? 999 : i; };
    var base = TOP.stories.filter(function (x) { return (!x.from || d >= x.from) && (!x.to || d < x.to); });
    return base.concat(TOP.addedPanels(h, base)).map(function (x, i) { return [x, i]; }).sort(function (a, b) { return pos(a[0]) - pos(b[0]) || a[1] - b[1]; }).map(function (x) { return x[0]; }); };
  // One list for the top of the website and the app's story cards (Hafiz, 8 Dec): the same order, a Website switch and an App switch each.
  // A row is a top panel (p) and, where there is one, its story in the news (n); only a story with a news item can be an app card.
  var hmRows = function (h) { var all = hmNews(), L = hmStories().map(function (x) { return { p: x, n: (x.added && all.filter(function (n) { return n.h === x.added; })[0]) || all.filter(function (n) { return n.img && (n.t === x.title || (x.full && n.full === x.full)); })[0] || null }; }), AP = hmApp(h), have = {}, on = {};
    L.forEach(function (r) { if (r.n) have[r.n.h] = 1; }); AP.forEach(function (n) { on[n.h] = 1; if (!have[n.h]) L.push({ p: TOP.panelOf(n), n: n, virt: 1 }); });
    L.forEach(function (r) { r.web = !r.virt && !h.hide[r.p.title]; r.app = !!(r.n && on[r.n.h]); }); return L; };
  var hmCommit = function (h, L) { L.forEach(function (r) { if (r.virt) { h.add.push(r.n.h); r.virt = 0; } if (r.web) delete h.hide[r.p.title]; else h.hide[r.p.title] = 1; });
    h.order = L.map(function (r) { return r.p.title; }); h.app = L.filter(function (r) { return r.app && r.n; }).map(function (r) { return r.n.h; }).slice(0, 5); h.appLead = h.app[0]; set('fas-home', h); };
  var HSEC = [['matchday', 'Match-week band', 'Shows by itself when a home match is on sale: kick-off, the countdown and how to get there.'], ['riyadh', 'Road to Riyadh', 'The Asian Cup banner under National teams.'], ['watch', 'FAS TV', 'Highlights and the Unrestricted series.'],
    ['shop', 'Shop', 'The kit banner.'], ['history', 'History', 'The timeline since 1892.'], ['app', 'The app', 'The section that introduces the supporters’ app.'], ['film', 'Partner film', 'MSIG’s film above the partners.']];
  function homePage() {
    var h = hmGet(), L = hmStories(), shown = L.filter(function (x) { return !h.hide[x.title]; }).length;
    var R = hmRows(h), nW = R.filter(function (r) { return r.web; }).length, nA = R.filter(function (r) { return r.app; }).length, custom = Array.isArray(h.app) && h.app.length, wi = 0, ai = 0;
    var ropts = hmNews().map(function (n, i) { return [n, i]; }).filter(function (x) { return x[0].img && !R.some(function (r) { return (r.n && r.n.h === x[0].h) || r.p.title === x[0].t; }); }).slice(0, 24);
    var panels = '<section class="g pad">' + head('Top stories: website and app', 'One list, one order. Each story has a switch for the top of the website and a switch for the app’s Home. ' + nW + ' on the website, ' + nA + ' in the app.', '<a class="btn line sm" href="app/" target="_blank" rel="noopener">Open the app</a>') + '<div class="hm-l">' +
      R.map(function (r, i) { var x = r.p; if (r.web) wi++; if (r.app) ai++;
        return '<div class="hm-r' + (r.web || r.app ? '' : ' off') + '"><i>' + (i + 1) + '</i><img src="' + (/^(https?:|data:)/.test(x.img) ? '' : 'assets/top/') + E(x.img) + '" alt=""><span><b>' + E(x.title) + '</b><small>' + E(x.kicker) + '</small></span>' +
          '<button class="btn line sm" data-hm="up:' + i + '"' + (i ? '' : ' disabled') + ' aria-label="Move up">Up</button><button class="btn line sm" data-hm="dn:' + i + '"' + (i < R.length - 1 ? '' : ' disabled') + ' aria-label="Move down">Down</button>' +
          '<span class="hm-sw"><small>Website' + (r.web ? ' ' + wi : '') + '</small><button class="sw' + (r.web ? ' on' : '') + '" data-hm="web:' + i + '" aria-pressed="' + r.web + '" aria-label="Show at the top of the website"></button></span>' +
          '<span class="hm-sw"><small>' + (r.n ? 'App' + (r.app ? ' ' + ai : '') : 'Web only') + '</small><button class="sw' + (r.app ? ' on' : '') + '" data-hm="app:' + i + '" aria-pressed="' + r.app + '" aria-label="Show on the app’s Home"' + (r.n ? '' : ' disabled title="This panel has no story in the news for the app to open."') + '></button></span>' +
          (x.added || r.virt ? '<button class="lk" data-hm="rm:' + i + '">Remove</button>' : '<span class="hm-nr"></span>') + '</div>'; }).join('') + '</div>' +
      '<div class="hm-add"><span class="lab">Add a story</span><div><select class="in" id="hmAdd">' + ropts.map(function (x) { return '<option value="' + x[1] + '">' + E(when(x[0].date)) + ' · ' + (x[0].own ? 'Written here · ' : '') + E(x[0].t) + '</option>'; }).join('') + '</select><button class="btn" data-hm="add"' + (ropts.length ? '' : ' disabled') + '>Add to the list</button></div></div>' +
      '<p class="al-n">' + (custom ? '<button class="btn line sm" data-hm="aauto">Let the app choose its own stories again</button>' : '') + '<span>The website shows up to six, the app up to five; the first one switched on leads. ' + (custom ? '' : 'Until you change something here, the app picks its own: its lead story, then the newest. ') + 'Stories come from Latest news and from the stories written in News here. A panel written for a date range joins and leaves this list by itself.</span></p></section>';
    var applead = '';
    var secs = '<section class="g pad">' + head('Sections', 'Switch a part of the home page off for a while, and back on.') + '<div class="dest">' + HSEC.map(function (x) { var on = !h.off[x[0]];
      return '<div class="dr"><span><b>' + x[1] + '</b><small>' + x[2] + '</small></span><button class="sw' + (on ? ' on' : '') + '" data-hm="sec:' + x[0] + '" aria-pressed="' + on + '" aria-label="' + x[1] + '"></button></div>'; }).join('') + '</div>' +
      '<p class="al-n"><button class="btn line sm" data-hm="reset">Put everything back as FAS set it</button></p></section>';
    var pv = '<section class="g pad">' + head('The home page now', 'As a supporter sees it on a laptop. It follows every change you make here.', '<a class="btn line sm" href="home.html" target="_blank" rel="noopener">Open it</a>') + '<div class="hm-pv"><iframe src="home.html?embed&_=' + Date.now() + '" title="The home page" loading="lazy"></iframe></div></section>';
    // the app beside the website (Hafiz, 8 Dec): the same phone-size app supporters open, so the office sees what a change here does there
    try { sessionStorage.setItem('fas-onb', '1'); } catch (e) {}
    var apv = '<section class="g pad">' + head('The app now', 'As a supporter sees it on a phone. It follows the lead story you choose and every story you publish.', '<a class="btn line sm" href="app/" target="_blank" rel="noopener">Open it</a>') + '<div class="hm-ph"><iframe src="app/index.html?embed=1&_=' + Date.now() + '" title="The app" loading="lazy"></iframe></div></section>';
    return '<div class="hm">' + '<div>' + panels + applead + secs + '</div><div>' + pv + apv + '</div></div>' + post('open');
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-hm]'); if (!t || t.disabled) return; var a = t.dataset.hm.split(':'), k = a[0], v = a[1], h = hmGet(), L = hmStories().map(function (x) { return x.title; }), i = +v;
    if (/^(up|dn|web|app|add|rm)$/.test(k)) { var R = hmRows(h), r = R[i], nW = R.filter(function (y) { return y.web; }).length, nA = R.filter(function (y) { return y.app; }).length, msg = '';
      if (k === 'up' || k === 'dn') { var j = k === 'up' ? i - 1 : i + 1; if (!r || j < 0 || j >= R.length) return; R[i] = R[j]; R[j] = r; }
      else if (k === 'web') { if (!r) return; if (r.web && nW < 2) msg = 'The website needs at least one story at the top.'; else { if (!r.web && nW >= 6) { var lw = R.filter(function (y) { return y.web; }).pop(); lw.web = false; msg = 'The website holds six, so “' + lw.p.title + '” came off to make room.'; } r.web = !r.web; } }
      else if (k === 'app') { if (!r || !r.n) return; if (r.app && nA < 2) msg = 'The app needs at least one story.'; else { if (!r.app && nA >= 5) { var la = R.filter(function (y) { return y.app; }).pop(); la.app = false; msg = 'The app holds five, so “' + la.p.title + '” came off to make room.'; } r.app = !r.app; } }
      else if (k === 'add') { var n = hmNews()[+($('#hmAdd') || {}).value]; if (!n) return; R.unshift({ p: TOP.panelOf(n), n: n, virt: 1, web: nW < 6, app: nA < 5 }); msg = 'Added first in the list' + (nW < 6 && nA < 5 ? ', on the website and in the app.' : nW < 6 ? ', on the website. The app is full: switch one off to show it there.' : nA < 5 ? ', in the app. The website is full: switch one off to show it there.' : '. Both are full: switch one off to show it.') + ' Move it Down if it should not lead.'; }
      else if (k === 'rm') { if (!r || !(r.p.added || r.virt)) return; if ((r.web && nW < 2) || (r.app && nA < 2)) msg = 'It is the only story showing. Switch another on first.'; else { R.splice(i, 1); if (r.p.added) h.add = h.add.filter(function (u) { return u !== r.p.added; }); delete h.hide[r.p.title]; msg = 'Removed from the list. The story stays in News.'; } }
      hmCommit(h, R); render(); if (msg) toast(msg); return; }
    else if (k === 'aauto') { delete h.app; delete h.appLead; set('fas-home', h); render(); toast('The app chooses its stories again.'); return; }
    else if (k === 'sec') { if (h.off[v]) delete h.off[v]; else h.off[v] = 1; }
    else if (k === 'reset') { try { localStorage.removeItem('fas-home'); } catch (er) {} render(); toast('The home page is back as FAS set it.'); return; }
    set('fas-home', h); render();
  });
  var tixGet = function () { var x = get('fas-tix', {}); return x && typeof x === 'object' ? x : {}; };
  function ticketsPage() {
    var X = tixGet(), now = Date.now(), U = TOP.matches.filter(function (m) { return !m.score && koMs(m) > now; }).sort(function (a, b) { return koMs(a) - koMs(b); });
    var pic = function (x) { return x[2] ? '<img src="assets/' + E(x[2]) + '" alt="">' : ''; }, n = 0;
    var rows = U.map(function (m) { var k = TOP.tixKey(m), x = X[k] || {}, league = m.team === 'spl', on = !league && (x.on === true || (x.on == null && !!m.tickets && !m.set)), url = x.url != null ? x.url : (m.set ? '' : m.tickets || ''); if (on) n++;
      return '<div class="tx-r' + (on ? ' on' : '') + '"><div class="tx-m"><span class="fx-d">' + dWords(m.date) + ', ' + koWords(m) + '</span><b>' + pic(m.h) + E(m.h[1]) + ' <em>v</em> ' + E(m.a[1]) + pic(m.a) + '</b><small>' + E(m.label) + ' · ' + E(m.comp) + ' · ' + (m.venue ? E(m.venue) : 'Venue to follow') + '</small></div>' +
        (league ? '<p class="tx-n">League tickets are sold by the league. The Buy button goes to spl.sg.</p>'
          : '<div class="tx-f"><label><span>Where Buy tickets goes</span><input class="in" data-tx="url:' + E(k) + '" placeholder="https://" value="' + E(url) + '" inputmode="url"></label><label><span>Adult</span><input class="in" data-tx="adult:' + E(k) + '" placeholder="$" maxlength="12" value="' + E(x.adult || '') + '"></label><label><span>Concession</span><input class="in" data-tx="conc:' + E(k) + '" placeholder="$" maxlength="12" value="' + E(x.conc || '') + '"></label>' +
            '<span class="tx-s"><span class="tag' + (on ? ' offer">On sale' : '">Not on sale') + '</span><button class="sw' + (on ? ' on' : '') + '" data-txs="' + E(k) + '" aria-pressed="' + on + '" aria-label="On sale"></button></span></div>') + '</div>'; }).join('');
    var last = TOP.matches.filter(function (m) { return m.score && m.tickets; }).sort(function (a, b) { return koMs(b) - koMs(a); })[0];
    return '<section class="g pad">' + head('Matches', n ? n + (n === 1 ? ' match is' : ' matches are') + ' on sale. The Buy tickets buttons on the website and in the app go where you set here.' : 'No match is on sale now. Switch one on and its Buy tickets buttons appear on the website and in the app.') +
      (rows || '<p class="ns-e">No upcoming match is listed.</p>') +
      '<h3 class="fx-m">To come</h3>' + TOP.ahead.map(function (a) { return '<div class="fx-row"><span class="fx-d">' + E(a[0]) + '</span><span class="fx-v w"><b>' + E(a[2]) + '</b>' + E(a[1]) + ' · fixtures and tickets to follow. Supporters can ask to be told when sales open.</span></div>'; }).join('') + '</section>' +
      '<div class="tx-2"><section class="g pad">' + head('Where the buttons show', 'One setting, every place.') + '<ul class="steps"><li><span>Website, home page</span><b>The match-week band and the match strip.</b></li><li><span>Website, Tickets page</span><b>On sale now, with the prices.</b></li><li><span>App</span><b>The Tickets screen and the match cards.</b></li><li><span>Alerts</span><b>Send “On sale now” from the Alerts page when you switch a match on.</b></li></ul></section>' +
      '<section class="g pad">' + head('Sales', 'Figures come from the ticketing partner.') + '<ul class="steps">' + (last ? '<li><span>Last match on sale</span><b>' + E(last.h[1]) + ' v ' + E(last.a[1]) + ', ' + dWords(last.date) + ', ' + E(last.venue) + '.</b></li>' : '') +
        '<li><span>Tickets sold</span><b>[FROM THE TICKETING PARTNER]</b></li><li><span>Sold by day</span><b>[FROM THE TICKETING PARTNER]</b></li><li><span>How it arrives</span><b>[FAS AND THE PARTNER TO CONFIRM: A REPORT OR A LIVE FEED]</b></li></ul></section></div>';
  }
  document.addEventListener('change', function (e) { var t = e.target, d = t.dataset && t.dataset.tx; if (!d) return; var i = d.indexOf(':'), f = d.slice(0, i), k = d.slice(i + 1), X = tixGet(), x = X[k] || {}, v = t.value.trim();
    if (f === 'url' && v && !/^https:\/\/\S+$/.test(v)) { toast('The link must start with https://'); t.focus(); return; }
    x[f] = v; if (f === 'url' && !v && x.on) x.on = false; X[k] = x; set('fas-tix', X); render(); toast('Saved.'); });
  document.addEventListener('click', function (e) { var t = e.target.closest('[data-txs]'); if (!t) return; var k = t.dataset.txs, X = tixGet(), x = X[k] || {}, m = TOP.matches.filter(function (y) { return TOP.tixKey(y) === k; })[0], on = t.classList.contains('on');
    if (!on) { if (x.url == null && m && m.tickets && !m.set) x.url = m.tickets; if (!/^https:\/\/\S+$/.test(x.url || '')) { toast('Add where Buy tickets goes first: the match’s page on the ticketing partner’s site.'); return; } }
    x.on = !on; X[k] = x; set('fas-tix', X); render(); toast(x.on ? 'On sale. The Buy tickets buttons are showing.' : 'Off sale. The Buy tickets buttons are gone.'); });

  // ---- Rewards (option A, picked 7 Dec): one page. The coupon is written on the left with the phone beside it; what has
  // been issued, then points and levels, sit below. Coupons go to fas-coupons (newest first; the app's rewards screen reads
  // them), points and levels to fas-levels. The app writes fas-coupons-demo {coupon id: time used} when Use now is pressed.
  var RNOW = (function () { var m = (location.search.match(/[?&]at=([^&]+)/) || [])[1], d = m ? new Date(decodeURIComponent(m)) : new Date(); return isNaN(d) ? new Date() : d; })();
  var rIso = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }, RTODAY = rIso(RNOW);
  var rDay = function (s, year) { var p = String(s).split('-'), d = new Date(+p[0], p[1] - 1, +p[2]); return isNaN(d) ? '[DATE]' : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()] + ' ' + d.getDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()] + (year === false ? '' : ' ' + d.getFullYear()); };
  var rNum = function (n) { return String(n).replace(/\B(?=(\d{3})+$)/g, ','); };
  // the real home internationals and the proposed tiers, both from home-data.js
  var RHOME = TOP.matches.filter(function (m) { return m.h[0] === 'SGP' && m.team !== 'spl' && m.team !== 'sfl'; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; }).map(function (m) { return { date: m.date, label: m.label, opp: m.a[1], venue: m.venue }; });
  var rMatch = function (m) { return m.label + ' v ' + m.opp; }, RTIERS = TOP.fanMember.tiers;
  var coupons = function () { var L = get('fas-coupons', []); return Array.isArray(L) ? L.filter(function (c) { return c && c.id; }) : []; };
  var LV0 = { per: 200,
    acts: [['Open the app, once a day', 10, 'spl'], ['Vote', 50, 'spl'], ['Follow a team', 20, 'spl'], ['Turn on a match’s alerts', 15, 'spl'], ['Add a match to the calendar', 15, 'spl'],
      ['Check in at the ground', '', 'new'], ['Lock in a prediction', '', 'new'], ['Guess the crowd', '', 'new'], ['Finish the quiz', '', 'new'], ['Answer a poll', '', 'new']].map(function (a) { return { t: a[0], pts: a[1], on: 1, src: a[2] }; }),
    rungs: [[2, 'Gold rim on the card and a level badge', 'FAS'], [6, '[REWARD]', '[FAS OR PARTNER]'], [10, '[REWARD]', '[FAS OR PARTNER]'], [15, '[REWARD]', '[FAS OR PARTNER]']].map(function (r) { return { lv: r[0], reward: r[1], from: r[2] }; }) };
  var LV = get('fas-levels', null); if (!LV || !Array.isArray(LV.acts) || !Array.isArray(LV.rungs)) LV = JSON.parse(JSON.stringify(LV0));
  var saveLV = function () { LV.rungs.sort(function (a, b) { return a.lv - b.lv; }); set('fas-levels', LV); };
  var RFROMS = ['FAS', '[PARTNER]', '[FAS OR PARTNER]'], RGIVES = { discount: '[DISCOUNT] off one order', reward: '[REWARD]' };
  A.cp = (function () { var d = new Date(RNOW); d.setDate(d.getDate() + 30); return { title: 'Official store offer', from: 'FAS', kind: 'discount', gives: RGIVES.discount, who: 'level', level: LV.rungs.length ? LV.rungs[0].lv : 2, tier: 'Member', match: 0, limit: '', expires: rIso(d), use: 'code', err: '', fresh: null }; })();
  var cpMatch = function (c) { return c.matchInfo || RHOME[c.match]; };
  var cpWho = function (c) { var m; return c.who === 'level' ? 'Level ' + c.level + ' and above' : c.who === 'tier' ? 'Every ' + c.tier : (m = cpMatch(c)) ? 'Everyone at ' + rMatch(m) + ', ' + rDay(m.date, false) : 'Everyone at a match'; };
  var cpLim = function (c) { return c.limit ? 'The first ' + rNum(c.limit) : 'Everyone who qualifies'; };
  var cpOver = function (c) { return c.expires < RTODAY; };
  // used: what the record holds, plus one if the supporter pressed Use now in the app on this browser
  var cpUsed = function (c) { var u = get('fas-coupons-demo', {}); return (+c.used || 0) + (u && u[c.id] ? 1 : 0); };
  // the coupon as the app shows it opened (app/rewards-b): the white card, then the half that is torn off when it is used.
  // The level's label is gold, as on the card; a tier is white and a match is sky.
  function cpPhone(c) {
    var ph = function (v, p) { return v ? E(v) : '<span class="ph0">' + p + '</span>'; };
    var src = c.who === 'level' ? '<em class="lv">Level ' + E(c.level) + '</em>' : c.who === 'tier' ? '<em>' + E(c.tier) + '</em>' : '<em class="md">Matchday</em>';
    return '<div class="rwph"><div class="rwph-h"><i><svg viewBox="0 0 24 24"><path d="M14.500 5.500L8 12l6.500 6.500"/></svg></i><img src="assets/fas-crest.png" alt=""></div><b class="rwph-t">Rewards</b><div class="rwph-v"></div>' +
      '<div class="rwc"><div class="rwc-a"><span class="rwc-k"><small>From ' + E(c.from) + '</small>' + src + '</span><b>' + ph(c.title.trim(), '[TITLE]') + '</b><p class="gv">' + ph(c.gives.trim(), '[REWARD]') + '</p><p>[TERMS]</p><p class="e">Ends ' + E(rDay(c.expires)) + '</p></div>' +
      '<div class="rwc-b">' + (c.use === 'scan' ? '<div class="rwqr"><i></i><i></i><i></i><b>[QR]</b></div><p class="rwc-c">[CODE]</p>' : '<p class="rwc-c big">[CODE]</p>') + '</div>' +
      '<span class="rwc-u">Use now</span><p class="rwc-f">' + (c.use === 'scan' ? 'Press Use now in front of the staff. ' : '') + 'A coupon is used once.</p></div></div>';
  }
  var cpSum = function () { var F = A.cp; return 'Goes to ' + cpWho(F).replace(/^E/, 'e').replace(/^L/, 'l') + '. ' + cpLim(F) + ', until ' + rDay(F.expires) + '.'; };
  var cpLive = function () { var p = $('#rwPv'), s = $('#rwSum'); if (p) p.innerHTML = cpPhone(A.cp); if (s) s.textContent = cpSum(); };
  function cpIssue() {
    var F = A.cp; F.title = F.title.trim(); F.gives = F.gives.trim(); F.limit = String(F.limit).trim();
    F.err = !F.title ? 'Give the coupon a title.' : !F.gives ? 'Say what the coupon gives.' : F.limit && !/^[1-9]\d*$/.test(F.limit) ? 'How many must be a whole number, or empty for everyone.' : !/^\d{4}-\d\d-\d\d$/.test(F.expires) ? 'Choose the day it expires.' : F.expires < RTODAY ? 'The expiry date has passed.' : F.who === 'match' && !RHOME[F.match] ? 'Choose a match.' : '';
    if (F.err) return false;
    var c = { id: 'cp' + Date.now().toString(36), title: F.title, gives: F.gives, from: F.from, who: F.who, limit: F.limit ? +F.limit : null, expires: F.expires, use: F.use, issued: RNOW.toISOString(), sent: 0, used: 0 };
    if (F.who === 'level') c.level = +F.level; else if (F.who === 'tier') c.tier = F.tier; else c.matchInfo = RHOME[F.match];
    set('fas-coupons', [c].concat(coupons())); F.fresh = c.id; return true;
  }
  function rewards() {
    var F = A.cp, L = coupons(), PROP = '<span class="tag short">Proposed</span>';
    var opt = function (v, t, sel) { return '<option value="' + E(v) + '"' + (String(v) === String(sel) ? ' selected' : '') + '>' + E(t) + '</option>'; };
    var lvs = []; for (var i = 2; i <= 20; i++) lvs.push(i);
    var who = F.who === 'level' ? '<span>Everyone at</span><select class="in" data-rwf="level" aria-label="Level">' + lvs.map(function (n) { return opt(n, 'Level ' + n + ' and above', F.level); }).join('') + '</select>'
      : F.who === 'tier' ? '<span>Every</span><select class="in" data-rwf="tier" aria-label="Tier">' + RTIERS.map(function (t) { return opt(t[0], t[0] + ' · ' + t[1], F.tier); }).join('') + '</select>'
      : '<span>Everyone at</span><select class="in" data-rwf="match" aria-label="Match">' + RHOME.map(function (m, i) { return opt(i, rMatch(m) + ' · ' + rDay(m.date) + ' · ' + m.venue, F.match); }).join('') + '</select>';
    var cmp = '<section class="g pad">' + head('New coupon', 'Fill it in here. The phone follows as you type.') +
      '<div class="rw-fg"><label class="fl"><span>Title</span><input class="in" data-rwf="title" maxlength="40" value="' + E(F.title) + '"></label><label class="fl"><span>From</span><select class="in" data-rwf="from">' + ['FAS', '[PARTNER]'].map(function (x) { return opt(x, x, F.from); }).join('') + '</select></label></div>' +
      '<span class="lab">What it gives</span><div class="tabs sm">' + [['discount', 'A discount'], ['reward', 'A reward']].map(function (k) { return '<button class="tab' + (F.kind === k[0] ? ' on' : '') + '" data-rw="kind:' + k[0] + '">' + k[1] + '</button>'; }).join('') + '</div><input class="in rw-w" data-rwf="gives" maxlength="40" value="' + E(F.gives) + '" aria-label="What it gives">' +
      '<span class="lab">Who gets it</span><div class="tabs sm">' + [['level', 'A level and above'], ['tier', 'A tier'], ['match', 'A match attended']].map(function (w) { return '<button class="tab' + (F.who === w[0] ? ' on' : '') + '" data-rw="who:' + w[0] + '">' + w[1] + '</button>'; }).join('') + '</div><div class="rw-who">' + who + '</div>' +
      '<div class="rw-fg eq"><label class="fl"><span>How many</span><input class="in" data-rwf="limit" inputmode="numeric" maxlength="7" placeholder="Everyone who qualifies" value="' + E(F.limit) + '"><small>Leave empty for everyone, or type a number for the first to claim.</small></label>' +
      '<label class="fl"><span>Expires</span><input class="in" type="date" data-rwf="expires" min="' + RTODAY + '" value="' + E(F.expires) + '"><small>The last day it can be used.</small></label></div>' +
      '<span class="lab">How it is used</span><div class="rw-chs">' + [['code', 'Shown as a code', 'The supporter copies a code and types it in at checkout.'], ['scan', 'Scanned at a counter', 'The supporter shows the coupon; staff scan it once.']].map(function (u) { return '<button class="rw-ch' + (F.use === u[0] ? ' on' : '') + '" data-rw="use:' + u[0] + '"><b>' + u[1] + '</b><small>' + u[2] + '</small></button>'; }).join('') + '</div>' +
      (F.err ? '<p class="rw-err">' + E(F.err) + '</p>' : '') +
      '<div class="rw-send"><button class="btn" data-rw="issue">Issue the coupon</button><p id="rwSum">' + E(cpSum()) + '</p></div></section>';
    var pv = '<section class="g pad rw-pvs">' + head('As the supporter sees it') + '<div id="rwPv">' + cpPhone(F) + '</div><p class="pvn">The coupon opened in the app’s Rewards screen.</p></section>';
    var sum = function (f) { return L.reduce(function (n, c) { return n + f(c); }, 0); };
    var nums = [[L.length, 'Coupons issued'], [sum(function (c) { return +c.sent || 0; }), 'Sent to supporters'], [sum(cpUsed), 'Used'], [L.filter(cpOver).length, 'Expired']];
    var issued = '<section class="g pad">' + head('Coupons issued', 'Each coupon issued from this page, newest first.') + '<div class="rw-nums">' + nums.map(function (k) { return '<div><b>' + k[0] + '</b><small>' + k[1] + '</small></div>'; }).join('') + '</div>' +
      (L.length ? '<table class="rw-iss"><thead><tr><th>Coupon</th><th>Who gets it</th><th>How many</th><th>Use by</th><th class="n">Sent</th><th class="n">Used</th><th></th></tr></thead><tbody>' + L.map(function (c) {
        return '<tr' + (c.id === F.fresh ? ' class="fresh"' : '') + '><td><b>' + E(c.title) + '</b><small>' + E(c.gives) + ' · from ' + E(c.from) + '</small></td><td>' + E(cpWho(c)) + '<small>' + (c.use === 'scan' ? 'Scanned at a counter' : 'Shown as a code') + '</small></td><td>' + cpLim(c) + '</td><td>' + rDay(c.expires) + '</td><td class="n">' + (+c.sent || 0) + '</td><td class="n">' + cpUsed(c) + '</td>' +
          '<td class="a">' + (cpOver(c) ? '<span class="tag no">Expired</span>' : '<span class="tag offer">Live</span>') + '<button class="lk" data-rw="rm:' + E(c.id) + '">Withdraw</button></td></tr>'; }).join('') + '</tbody></table>'
        : '<p class="empty">No coupon has been issued yet.</p>') + '</section>';
    var th = function (lv) { return rNum((lv - 1) * (+LV.per || 0)); };
    var points = '<section class="g pad">' + head('Points', 'What each action in the app earns. Caps are separate: they come only from being at a match.') + '<table class="rw-acts"><tbody>' + LV.acts.map(function (a, i) {
      return '<tr' + (a.on ? '' : ' class="off"') + '><td>' + E(a.t) + '</td><td class="p"><input class="in rw-pt" data-rwl="pts:' + i + '" inputmode="numeric" maxlength="4" placeholder="[POINTS]" value="' + E(a.pts) + '" aria-label="Points"></td><td class="g2">' + (a.src === 'spl' ? PROP : '<span class="tag no">To be set</span>') + '</td><td class="s"><button class="sw' + (a.on ? ' on' : '') + '" data-rw="on:' + i + '" aria-label="On or off"></button></td></tr>'; }).join('') + '</tbody></table></section>';
    var levels = '<section class="g pad">' + head('Levels', 'What a supporter unlocks on the way up.', '<button class="btn line sm" data-rw="radd">Add a level</button>') +
      '<div class="rw-per"><span><b>Points for each level</b><small>Every level costs the same. Levels are numbered and never reset.</small></span>' + PROP + '<input class="in rw-pt" data-rwl="per" inputmode="numeric" maxlength="5" value="' + E(LV.per) + '" aria-label="Points for each level"></div>' +
      LV.rungs.map(function (r, i) { var n = L.filter(function (c) { return c.who === 'level' && c.level === r.lv; }).length;
        return '<div class="rw-rr"><div class="rw-rr1"><label>Level<input class="in" data-rwl="rl:' + i + '" inputmode="numeric" maxlength="3" value="' + E(r.lv) + '" aria-label="Level"></label><span class="th">Reached at <span data-th="' + E(r.lv) + '">' + th(r.lv) + '</span> points</span><span class="cn">' + (n ? n + (n > 1 ? ' coupons' : ' coupon') + ' issued' : 'No coupon yet') + '</span><button class="lk" data-rw="rdel:' + i + '">Remove</button></div>' +
          '<div class="rw-rr2"><input class="in" data-rwl="rr:' + i + '" maxlength="60" value="' + E(r.reward) + '" aria-label="What it unlocks"><select class="in" data-rwl="rf:' + i + '" aria-label="From">' + RFROMS.map(function (x) { return opt(x, x, r.from); }).join('') + '</select></div></div>'; }).join('') + '</section>';
    return '<div class="rw">' + cmp + pv + '</div>' + issued + '<div class="rw-lv2">' + points + levels + '</div>' +
      '<p class="rw-demo">In this demo, a coupon you issue and any change to the levels are kept in this browser, where the supporters’ app can read them. The database is needed to send a coupon to every supporter who qualifies, to count sent and used across all of them, to hold a partner’s list of one-off codes and to record the scan at a counter. The points and levels are the SPL app’s figures, proposed; FAS has approved none of them.</p>';
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-rw]'); if (!t) return; var a = t.dataset.rw.split(':'), k = a[0], v = a[1], F = A.cp, msg;
    if (k === 'kind') { F.kind = v; F.gives = RGIVES[v]; }
    else if (k === 'who') F.who = v;
    else if (k === 'use') F.use = v;
    else if (k === 'rm') { set('fas-coupons', coupons().filter(function (c) { return c.id !== v; })); msg = 'Withdrawn. It is off the app.'; }
    else if (k === 'on') { LV.acts[+v].on = LV.acts[+v].on ? 0 : 1; saveLV(); }
    else if (k === 'radd') { LV.rungs.push({ lv: (LV.rungs.length ? LV.rungs[LV.rungs.length - 1].lv : 1) + 1, reward: '[REWARD]', from: '[FAS OR PARTNER]' }); saveLV(); }
    else if (k === 'rdel') { LV.rungs.splice(+v, 1); saveLV(); }
    else if (k === 'issue' && cpIssue()) msg = 'Issued. It is kept in this browser for the app to read.';
    render(); if (msg) toast(msg);
  });
  document.addEventListener('input', function (e) {
    var t = e.target, d = t.dataset || {};
    if (d.rwf) { A.cp[d.rwf] = t.value; cpLive(); return; }
    if (!d.rwl) return; var a = d.rwl.split(':'), k = a[0], i = +a[1];
    if (k === 'per') { LV.per = t.value.replace(/\D/g, ''); [].forEach.call(document.querySelectorAll('[data-th]'), function (s) { s.textContent = rNum((+s.dataset.th - 1) * (+LV.per || 0)); }); }
    else if (k === 'pts') LV.acts[i].pts = t.value.replace(/\D/g, '');
    else if (k === 'rr') LV.rungs[i].reward = t.value;
    else return;
    set('fas-levels', LV);
  });
  document.addEventListener('change', function (e) {
    var t = e.target, d = t.dataset || {}; if (!d.rwl) return; var a = d.rwl.split(':'), k = a[0], i = +a[1];
    if (k === 'per' || k === 'pts') { t.value = t.value.replace(/\D/g, ''); toast('Saved in this browser.'); }
    else if (k === 'rf') { LV.rungs[i].from = t.value; saveLV(); }
    else if (k === 'rl') { var n = parseInt(t.value, 10), r = LV.rungs[i];
      if (!(n >= 2 && n <= 99) || LV.rungs.some(function (x) { return x !== r && x.lv === n; })) { t.value = r.lv; toast('Choose a level from 2 to 99 that is not already on the list.'); return; }
      r.lv = n; saveLV(); render(); }
  });


  // ---- Supporters (8 Dec): the mailing list behind Sign up. Staff write one email and choose who it is for by team and by
  // what the supporter asked for; the website's My FAS shows it only to an account that matches. Emails go to fas-mails
  // (newest first). In this demo the list is the one account in this browser (fas-acct). No email is sent.
  var ML = { team: 'all', topic: 'news', subj: '', body: '' }, MTOP = { match: 'Match alerts', tickets: 'Ticket reminders', news: 'News' };
  var mails = function () { var L = get('fas-mails', []); return Array.isArray(L) ? L.filter(function (m) { return m && m.id; }) : []; };
  var mlSub = function () { var a = get('fas-acct', null); return a && a.in && Array.isArray(a.teams) && a.alerts ? a : null; };
  var MTEAMS = [['all', 'Everyone']].concat(TOP.follow.map(function (f) { return [f.id, f.t]; })).concat(TOP.clubs.map(function (c) { return [c[0], c[1]]; }));
  var mlName = function (id) { var t = MTEAMS.filter(function (x) { return x[0] === id; })[0]; return t ? t[1] : id; };
  var mlHit = function (m) { var s = mlSub(); return s && s.alerts.email && s.alerts[m.topic] && (m.team === 'all' || s.teams.indexOf(m.team) >= 0) ? 1 : 0; };
  var mlSum = function () { var s = mlSub(); return 'Goes to ' + (ML.team === 'all' ? 'every supporter' : 'supporters who follow ' + mlName(ML.team)) + ' who chose ' + MTOP[ML.topic] + ' by email. In this demo: ' + mlHit(ML) + ' of ' + (s ? 1 : 0) + '.'; };
  var mlPv = function () { return '<dl><div><dt>From</dt><dd>Football Association of Singapore · [SENDER ADDRESS]</dd></div><div><dt>Subject</dt><dd><b>' + (E(ML.subj) || '[SUBJECT]') + '</b></dd></div></dl><div class="ml-b"><img src="assets/fas-crest.png" alt=""><p>' + (E(ML.body).replace(/\n/g, '<br>') || '[MESSAGE]') + '</p><small>You get this because you chose ' + MTOP[ML.topic] + (ML.team === 'all' ? '' : ' for ' + E(mlName(ML.team))) + '. Change what we send you · Unsubscribe</small></div>'; };
  // ---- People (Hafiz, 9 Dec: the CRM in FAS's Phase 1). One record a person, joined by email across everything they have done
  // with FAS: the supporters' account (fas-acct, fas-acct-who), membership (fas-mem), course applications (fas-apps), Get a referee
  // requests (fas-refreq), score predictions (fas-predict), emails sent (fas-mails). Staff add tags and notes: fas-crm
  // {key: {tags: [], notes: [[iso, staff, text]]}}; saved views: fas-crm-seg [{id, name, q, rel, team, mk}]. ----
  var CRM = { tab: 'people', q: '', rel: '', team: '', mk: '', open: '' };
  // the two example supporters the app opens as (app/who.js keeps the same figures): shown here so the office sees the same people
  var CRDEMO = [{ id: 'hafiz', name: 'Hafiz', email: 'hafiz@example.com', tier: 1, caps: 5, pts: 870, no: '004512' }, { id: 'navin', name: 'Navin Nambiar', email: 'navin.nambiar@example.com', tier: 0, caps: 7, pts: 1470, no: '018207' }];
  var CREL = { sup: 'Supporter', mem: 'Member', coach: 'Coaching course', refc: 'Referee course', book: 'Booked a referee' };
  var crmStore = function () { var x = get('fas-crm', {}); return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; };
  var crmSegs = function () { var x = get('fas-crm-seg', []); return Array.isArray(x) ? x.filter(function (g) { return g && g.id; }) : []; };
  var crmPeople = function () { var M = {}, order = [], isE = function (e) { return /^\S+@\S+\.\S+$/.test(e || ''); }, at = function (key, name, email, mobile) { var p = M[key]; if (!p) { p = M[key] = { key: key, name: '', email: '', mobile: '', rel: {}, apps: [], reqs: [], ev: [] }; order.push(key); } if (name && !p.name) p.name = name; if (isE(email) && !p.email) p.email = email; if (mobile && !/^\[/.test(mobile) && !p.mobile) p.mobile = mobile; return p; };
    var a = mlSub(), w = get('fas-acct-who', null) || {}, me = null, RAW = get('fas-acct', null) || {};
    CRDEMO.forEach(function (d) { var p = at(d.email, d.name, d.email, ''); p.rel.sup = 1; p.app = d; p.demo = 1; p.acct = { teams: ['lions'], alerts: { match: true, tickets: true, news: true, email: true, app: true } }; if (d.tier) { p.rel.mem = 1; p.mem = { tier: 'Member', price: '[PRICE]', on: '[DATE]' }; }
      p.ev.push(['', 'Has a profile on the supporters’ app', 'Level ' + (1 + Math.floor(d.pts / 300)) + ' · ' + d.pts.toLocaleString('en-SG') + ' points · ' + d.caps + ' caps · card no. ' + d.no]); if (d.tier) p.ev.push(['', 'Is a paid Member', 'Card no. ' + d.no]); });
    var dm = CRDEMO.filter(function (d) { return d.id === RAW.who; })[0]; if (dm) w = { name: dm.name, email: dm.email, at: w.at }; else if (RAW.who === 'me' && RAW.me && RAW.me.name) w = { name: RAW.me.name, email: RAW.me.email, at: w.at };
    if (a) { me = at(isE(w.email) ? String(w.email).toLowerCase() : 'acct', String(w.name || ''), w.email, ''); me.acct = a; me.rel.sup = 1; if (!me.demo) me.ev.push([String(w.at || ''), 'Created a supporters’ account', a.teams.length ? 'Follows ' + a.teams.map(mlName).join(', ') : 'Follows no team yet']);
      var mem = get('fas-mem', null); if (mem && mem.tier) { me.mem = mem; me.rel.mem = 1; me.ev.push(['', 'Became a ' + mem.tier + ' member', mem.price + ' a year · ' + mem.on]); }
      var P = get('fas-predict', {}), pk = P && typeof P === 'object' ? Object.keys(P) : []; if (pk.length) me.ev.push([pk.sort().slice(-1)[0], 'Predicted the score of ' + pk.length + (pk.length === 1 ? ' match' : ' matches'), '']);
      mails().forEach(function (m) { if (mlHit(m)) me.ev.push(['', 'Was sent the email “' + m.subj + '”', m.day || '']); }); }
    apps().forEach(function (r) { if (!r || !r.ref) return; var p = at(isE(r.email) ? r.email.toLowerCase() : 'app:' + r.ref, ((r.first || '') + ' ' + (r.last || '')).trim(), r.email, r.mobile); p.apps.push(r); p.rel[r.dept === 'ref' ? 'refc' : 'coach'] = 1; if (r.sample) p.sample = 1; p.ev.push([String(r.at || ''), 'Applied for the ' + (r.courseT || 'course'), (STAT[r.status] || STAT['new'])[0] + ' · ' + r.ref]); });
    var RQ = get('fas-refreq', []); (Array.isArray(RQ) ? RQ : []).forEach(function (r) { if (!r || !r.ref) return; var p = at(isE(r.email) ? r.email.toLowerCase() : 'req:' + r.ref, ((r.first || '') + ' ' + (r.last || '')).trim(), r.email, r.mobile); p.reqs.push(r); p.rel.book = 1; p.ev.push([String(r.at || ''), 'Asked for a referee: ' + (r.teamA || '') + ' v ' + (r.teamB || ''), (r.date ? when(r.date) + ' · ' : '') + (r.status === 'ok' ? 'Confirmed' : r.status === 'no' ? 'Declined' : 'New') + ' · ' + r.ref]); });
    var ST = crmStore(); return order.map(function (k) { var p = M[k], x = ST[k] || {}; p.tags = Array.isArray(x.tags) ? x.tags.map(String) : []; p.notes = Array.isArray(x.notes) ? x.notes.filter(Array.isArray) : []; p.notes.forEach(function (n) { p.ev.push([String(n[0] || ''), 'Note by ' + (n[1] || 'staff'), String(n[2] || ''), 1]); });
      p.ev.sort(function (x, y) { return x[0] < y[0] ? 1 : x[0] > y[0] ? -1 : 0; }); p.last = (p.ev.filter(function (e) { return e[0]; })[0] || [''])[0]; p.mk = !!(p.acct && p.acct.alerts.email && p.email); return p; }); };
  var crmHit = function (p, F) { var q = (F.q || '').toLowerCase(); if (q && (p.name + ' ' + p.email + ' ' + p.mobile + ' ' + p.tags.join(' ')).toLowerCase().indexOf(q) < 0) return false; if (F.rel && !p.rel[F.rel]) return false; if (F.team && !(p.acct && p.acct.teams.indexOf(F.team) >= 0)) return false; if (F.mk === 'y' && !p.mk) return false; if (F.mk === 'n' && p.mk) return false; return true; };
  var crmDay = function (iso) { return /^\d{4}-\d\d-\d\d/.test(iso) ? when(iso.slice(0, 10)) : ''; };
  var crmName = function (p) { return p.name ? E(p.name) : '<span class="note">[NAME NOT GIVEN]</span>'; };
  var crmRels = function (p) { return Object.keys(CREL).filter(function (k) { return p.rel[k]; }).map(function (k) { return '<span class="tag' + (k === 'mem' ? ' offer' : '') + '">' + (k === 'mem' && p.mem && !/member/i.test(p.mem.tier) ? E(p.mem.tier) + ' member' : CREL[k]) + '</span>'; }).join(' ') + (p.sample ? ' <span class="tag no">Sample</span>' : '') + (p.demo ? ' <span class="tag no">Example</span>' : ''); };
  function crmPage(inner) { var P = crmPeople(); return '<section class="g pad">' + head('Supporters', 'Everyone FAS knows, one record each, and the emails that go to them.', '<div class="tabs">' + [['people', 'People ' + P.length], ['mail', 'Mailing list and email']].map(function (t) { return '<button class="tab' + (CRM.tab === t[0] ? ' on' : '') + '" data-crm="tab:' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>') + (CRM.tab === 'people' ? crmList(P) : '') + '</section>' + (CRM.tab === 'mail' ? inner() : ''); }
  function crmList(P) { var n = function (f) { return P.filter(f).length; }, L = P.filter(function (p) { return crmHit(p, CRM); }), SG = crmSegs(), o = function (v, t, cur) { return '<option value="' + E(v) + '"' + (cur === v ? ' selected' : '') + '>' + E(t) + '</option>'; }, cur = P.filter(function (p) { return p.key === CRM.open; })[0];
    var card = cur ? '<div class="rf-p cr-p"><div><h3 class="cr-h">' + crmName(cur) + '</h3><p class="cr-r">' + crmRels(cur) + '</p>' +
        '<dl class="cr-d"><div><dt>Email</dt><dd>' + (cur.email ? E(cur.email) : '<span class="note">Not given</span>') + '</dd></div><div><dt>Mobile</dt><dd>' + (cur.mobile ? E(cur.mobile) : '<span class="note">Not given</span>') + '</dd></div>' +
        '<div><dt>Follows</dt><dd>' + (cur.acct && cur.acct.teams.length ? cur.acct.teams.map(function (t) { return E(mlName(t)); }).join(', ') : '<span class="note">No team</span>') + '</dd></div>' +
        '<div><dt>Marketing email</dt><dd>' + (cur.mk ? 'Yes: ' + Object.keys(MTOP).filter(function (k) { return cur.acct.alerts[k]; }).map(function (k) { return MTOP[k]; }).join(', ') : cur.acct ? 'No. They switched email off.' : 'No. They did not sign up for it: write to them about their ' + (cur.reqs.length && !cur.apps.length ? 'request' : 'application') + ' only.') + '</dd></div>' +
        '<div><dt>App alerts</dt><dd>' + (cur.acct ? cur.acct.alerts.app ? 'On' : 'Off' : '<span class="note">No account</span>') + '</dd></div><div><dt>Membership</dt><dd>' + (cur.mem ? cur.demo ? 'Paid Member' : E(cur.mem.tier) + ' · ' + E(cur.mem.price) + ' a year · since ' + E(cur.mem.on) : '<span class="note">Not a member</span>') + '</dd></div>' + (cur.app ? '<div><dt>On the app</dt><dd>Level ' + (1 + Math.floor(cur.app.pts / 300)) + ' · ' + cur.app.pts.toLocaleString('en-SG') + ' points · ' + cur.app.caps + ' caps</dd></div><div><dt>Card number</dt><dd>' + E(cur.app.no) + '</dd></div>' : '') + '</dl>' +
        '<label class="fl"><span>Tags, separated by commas</span><input class="in" id="crTags" maxlength="120" value="' + E(cur.tags.join(', ')) + '" placeholder="e.g. Season ticket, School coach"></label>' +
        '<label class="fl" style="margin-top:12px"><span>Add a note</span><textarea class="in ml-t" id="crNote" rows="3" maxlength="400" placeholder="A call, a complaint, a promise made. Staff see it; the person does not."></textarea></label>' +
        '<div class="rf-pb" style="margin-top:12px"><button class="btn" data-crm="save">Save</button><button class="btn line" data-crm="open:">Close</button></div></div>' +
        '<div class="rf-ph"><h4>Everything they have done with FAS</h4>' + (cur.ev.length ? '<ol class="cr-tl">' + cur.ev.map(function (e, i) { return '<li' + (e[3] ? ' class="nt"' : '') + '><small>' + (crmDay(e[0]) || '&nbsp;') + '</small><b>' + E(e[1]) + '</b>' + (e[2] ? '<span>' + E(e[2]) + '</span>' : '') + '</li>'; }).join('') + '</ol>' : '<p class="note">Nothing yet.</p>') + '</div></div>' : '';
    return '<div class="rw-nums cr-n"><div><b>' + P.length + '</b><small>People</small></div><div><b>' + n(function (p) { return p.rel.sup; }) + '</b><small>Supporters’ accounts</small></div><div><b>' + n(function (p) { return p.rel.mem; }) + '</b><small>Members</small></div><div><b>' + n(function (p) { return p.rel.coach || p.rel.refc; }) + '</b><small>Course applicants</small></div><div><b>' + n(function (p) { return p.rel.book; }) + '</b><small>Booked a referee</small></div></div>' +
      '<div class="fx-bar"><input class="in" data-crf="q" placeholder="Find by name, email, mobile or tag" value="' + E(CRM.q) + '" style="flex:1;min-width:200px"><select class="in" data-crf="rel">' + o('', 'Everyone', CRM.rel) + Object.keys(CREL).map(function (k) { return o(k, CREL[k], CRM.rel); }).join('') + '</select><select class="in" data-crf="team">' + o('', 'Any team', CRM.team) + MTEAMS.slice(1).map(function (t) { return o(t[0], 'Follows ' + t[1], CRM.team); }).join('') + '</select><select class="in" data-crf="mk">' + o('', 'Email: any', CRM.mk) + o('y', 'Agreed to marketing email', CRM.mk) + o('n', 'Has not agreed', CRM.mk) + '</select><button class="btn line sm" data-crm="csv">Export ' + L.length + ' as CSV</button></div>' +
      '<div class="cr-sg"><span class="note">Saved groups</span>' + SG.map(function (g) { return '<span class="cr-g"><button class="tab sm" data-crm="seg:' + E(g.id) + '">' + E(g.name) + ' ' + P.filter(function (p) { return crmHit(p, g); }).length + '</button><button class="lk d" data-crm="segrm:' + E(g.id) + '" aria-label="Remove the group ' + E(g.name) + '">×</button></span>'; }).join('') + '<input class="in" id="crSeg" maxlength="30" placeholder="Name this view"><button class="btn line sm" data-crm="segadd">Save as a group</button></div>' + card +
      (L.length ? '<table class="cr-t"><thead><tr><th>Person</th><th>What they are to FAS</th><th>Follows</th><th>Marketing email</th><th>Last heard from</th><th></th></tr></thead><tbody>' + L.map(function (p) { return '<tr' + (p.key === CRM.open ? ' class="on"' : '') + '><td><b>' + crmName(p) + '</b><small>' + (p.email ? E(p.email) : 'No email given') + '</small></td><td>' + crmRels(p) + p.tags.map(function (t) { return ' <span class="tag wait">' + E(t) + '</span>'; }).join('') + '</td><td>' + (p.acct && p.acct.teams.length ? p.acct.teams.map(function (t) { return E(mlName(t)); }).join(', ') : '<span class="note">None</span>') + '</td><td>' + (p.mk ? 'Yes' : '<span class="note">No</span>') + '</td><td>' + (crmDay(p.last) || '<span class="note">Not dated</span>') + '</td><td class="r"><button class="lk" data-crm="open:' + E(p.key) + '">Open</button></td></tr>'; }).join('') + '</tbody></table>' : '<p class="empty">' + (P.length ? 'Nobody matches. Clear the filters.' : 'Nobody yet. A person appears here when they sign up, apply for a course or ask for a referee.') + '</p>') +
      '<p class="rw-demo" style="margin-top:14px">In this demo, people are the app’s two example supporters (Hafiz and Navin, with the same level, points and card number the app shows), and whoever has used this browser: the account signed up on the website, course applications (three are samples), and Get a referee requests. With the database it is everyone, joined by email, and ticket buyers and shop customers join the same record once FAS’s ticketing and shop are linked. [TICKETING AND SHOP LINKS: FAS TO CONFIRM]</p>'; }
  document.addEventListener('change', function (e) { var k = e.target.dataset && e.target.dataset.crf; if (!k) return; CRM[k] = k === 'q' ? e.target.value.trim().slice(0, 60) : e.target.value; render(); });
  document.addEventListener('click', function (e) { var t = e.target.closest('[data-crm]'); if (!t) return; var d = t.dataset.crm, i = d.indexOf(':'), k = i < 0 ? d : d.slice(0, i), v = i < 0 ? '' : d.slice(i + 1), msg = '';
    if (k === 'tab') CRM.tab = v; else if (k === 'open') { CRM.open = v; }
    else if (k === 'save') { var ST = crmStore(), x = ST[CRM.open] || {}, nt = ($('#crNote').value || '').replace(/\s+/g, ' ').trim().slice(0, 400), sw = who(); x.tags = ($('#crTags').value || '').split(',').map(function (y) { return y.replace(/\s+/g, ' ').trim().slice(0, 24); }).filter(Boolean).slice(0, 8); x.notes = Array.isArray(x.notes) ? x.notes : []; if (nt) x.notes.push([new Date().toISOString(), sw ? sw.name : 'Staff', nt]); ST[CRM.open] = x; set('fas-crm', ST); msg = nt ? 'Saved, with the note.' : 'Saved.'; }
    else if (k === 'segadd') { var nm = ($('#crSeg').value || '').replace(/\s+/g, ' ').trim().slice(0, 30); if (!nm) msg = 'Give the view a name first.'; else if (!CRM.q && !CRM.rel && !CRM.team && !CRM.mk) msg = 'Choose a filter first: a group is a saved filter.'; else { set('fas-crm-seg', crmSegs().concat([{ id: 'g' + Date.now().toString(36), name: nm, q: CRM.q, rel: CRM.rel, team: CRM.team, mk: CRM.mk }])); msg = 'Group saved. It keeps itself up to date.'; } }
    else if (k === 'seg') { var g = crmSegs().filter(function (y) { return y.id === v; })[0]; if (g) { CRM.q = g.q || ''; CRM.rel = g.rel || ''; CRM.team = g.team || ''; CRM.mk = g.mk || ''; } }
    else if (k === 'segrm') { set('fas-crm-seg', crmSegs().filter(function (y) { return y.id !== v; })); }
    else if (k === 'csv') { var q = function (y) { y = String(y == null ? '' : y); if (/^[=+\-@\t\r]/.test(y)) y = "'" + y; return '"' + y.replace(/"/g, '""') + '"'; }, rows = [['Name', 'Email', 'Mobile', 'Relationship', 'Follows', 'Marketing email', 'Tags', 'Last heard from']].concat(crmPeople().filter(function (p) { return crmHit(p, CRM); }).map(function (p) { return [p.name, p.email, p.mobile, Object.keys(CREL).filter(function (r) { return p.rel[r]; }).map(function (r) { return CREL[r]; }).join('; '), p.acct ? p.acct.teams.map(mlName).join('; ') : '', p.mk ? 'Yes' : 'No', p.tags.join('; '), p.last.slice(0, 10)]; }));
      cmDown(new Blob(['﻿' + rows.map(function (r) { return r.map(q).join(','); }).join('\r\n')], { type: 'text/csv' }), 'fas-people-' + cmToday() + '.csv'); msg = 'Downloaded ' + (rows.length - 1) + (rows.length === 2 ? ' person.' : ' people.'); }
    render(); if (msg) toast(msg); });
  function fans() { return crmPage(fansMail); }
  function fansMail() {
    var s = mlSub(), L = mails(), n = s ? 1 : 0, c = function (f) { return s && f(s) ? 1 : 0; };
    var opt = function (v, t, sel) { return '<option value="' + E(v) + '"' + (v === sel ? ' selected' : '') + '>' + E(t) + '</option>'; };
    var list = '<section class="g pad">' + head('The mailing list', 'Everyone who signed up on the website or the app, with what they asked for.') +
      '<div class="rw-nums"><div><b>' + n + '</b><small>Subscribers</small></div><div><b>' + c(function (a) { return a.alerts.email; }) + '</b><small>By email</small></div><div><b>' + c(function (a) { return a.alerts.app; }) + '</b><small>With app alerts</small></div><div><b>' + c(function (a) { return a.alerts.cal; }) + '</b><small>Calendar linked</small></div></div>' +
      '<table><thead><tr><th>Follows</th><th>Subscribers</th><th>Match alerts</th><th>Ticket reminders</th><th>News</th></tr></thead><tbody>' + TOP.follow.map(function (f) { var on = s && s.teams.indexOf(f.id) >= 0 ? 1 : 0; return '<tr><td><b>' + E(f.t) + '</b></td><td>' + on + '</td><td>' + (on && s.alerts.match ? 1 : 0) + '</td><td>' + (on && s.alerts.tickets ? 1 : 0) + '</td><td>' + (on && s.alerts.news ? 1 : 0) + '</td></tr>'; }).join('') + '</tbody></table>' +
      '<p class="rw-demo" style="margin-top:14px">In this demo the list is the one account in this browser' + (s ? '' : ', and nobody is signed in. Sign up on the website first') + '. With the database it is every supporter, and it can be exported or linked to FAS’s email service. [EMAIL SERVICE: FAS TO CHOOSE]</p></section>';
    var cmp = '<section class="g pad">' + head('Send an email', 'Write it once. It goes only to the supporters who asked for it.') +
      '<div class="rw-fg eq" style="margin-top:0"><label class="fl"><span>To supporters who follow</span><select class="in" data-mlf="team">' + MTEAMS.map(function (t) { return opt(t[0], t[1], ML.team); }).join('') + '</select></label><div><span class="lab f">And who asked for</span><div class="tabs sm">' + Object.keys(MTOP).map(function (k) { return '<button class="tab' + (ML.topic === k ? ' on' : '') + '" data-ml="topic:' + k + '">' + MTOP[k] + '</button>'; }).join('') + '</div></div></div>' +
      '<label class="fl" style="margin-top:14px"><span>Subject</span><input class="in" data-mlf="subj" maxlength="80" value="' + E(ML.subj) + '"></label>' +
      '<label class="fl" style="margin-top:14px"><span>Message</span><textarea class="in ml-t" data-mlf="body" rows="6" maxlength="1200">' + E(ML.body) + '</textarea></label>' +
      (ML.err ? '<p class="rw-err">' + E(ML.err) + '</p>' : '') +
      '<div class="rw-send"><button class="btn" data-ml="send">Send the email</button><p id="mlSum">' + E(mlSum()) + '</p></div></section>';
    var pv = '<section class="g pad">' + head('As the supporter sees it') + '<div class="ml-pv" id="mlPv">' + mlPv() + '</div></section>';
    var sent = '<section class="g pad">' + head('Sent', 'Newest first.') + (L.length ? '<table class="rw-iss"><thead><tr><th>Subject</th><th>To</th><th>Sent</th><th class="n">Reached</th><th></th></tr></thead><tbody>' + L.map(function (m) { return '<tr><td><b>' + E(m.subj) + '</b><small>' + E(String(m.body).slice(0, 90)) + '</small></td><td>' + E(m.team === 'all' ? 'Everyone' : mlName(m.team)) + '<small>' + MTOP[m.topic] + '</small></td><td>' + E(m.day) + '</td><td class="n">' + mlHit(m) + '</td><td class="a"><button class="lk" data-ml="rm:' + E(m.id) + '">Remove</button></td></tr>'; }).join('') + '</tbody></table>' : '<p class="empty">Nothing sent yet.</p>') + '</section>';
    var auto = '<section class="g pad">' + head('Sent without anyone pressing Send', 'The system sends these when something happens. Staff set the wording once.') + '<table><thead><tr><th>Email</th><th>When</th><th>Goes to</th></tr></thead><tbody>' +
      [['Reset your password', 'When a supporter asks', 'The supporter'], ['Welcome', 'Once, at sign-up', 'The new supporter'], ['Tickets are on sale', 'When sales open, and [HOURS] before they close', 'Followers of the team with Ticket reminders on'], ['Matchday guide', 'The day before a match', 'Followers of the team with Match alerts on'], ['A match has moved', 'When staff change the date in Matches', 'Followers of the team with Match alerts on'], ['How was it?', 'At full time', 'Supporters who were at the match'], ['Your week', 'Once a week, on [DAY]', 'Supporters with News on'], ['Membership receipt', 'When a supporter joins or renews', 'The member']].map(function (r) { return '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>'; }).join('') + '</tbody></table></section>';
    return list + '<div class="rw-lv2 ml-2">' + cmp + pv + '</div>' + sent + auto;
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-ml]'); if (!t) return; var a = t.dataset.ml.split(':'), msg; ML.err = '';
    if (a[0] === 'topic') ML.topic = a[1];
    else if (a[0] === 'rm') { set('fas-mails', mails().filter(function (m) { return m.id !== a[1]; })); msg = 'Removed. It is off the supporter’s page.'; }
    else if (a[0] === 'send') {
      if (!ML.subj.trim() || !ML.body.trim()) ML.err = 'Write a subject and a message first.';
      else { var hit = mlHit(ML); set('fas-mails', [{ id: 'm' + Date.now(), team: ML.team, topic: ML.topic, subj: ML.subj.trim().slice(0, 80), body: ML.body.trim().slice(0, 1200), day: rDay(RTODAY) }].concat(mails())); ML.subj = ''; ML.body = ''; msg = hit ? 'Sent. It is on the supporter’s My FAS page now. In the live system it is in their inbox too.' : 'Sent, but the account in this browser did not ask for this, so it does not get it.'; }
    }
    render(); if (msg) toast(msg);
  });
  function mlInput(e) { var k = e.target.dataset && e.target.dataset.mlf; if (!k) return; ML[k] = e.target.value; if (k === 'team') { render(); return; } var p = $('#mlPv'); if (p) p.innerHTML = mlPv(); }
  document.addEventListener('input', mlInput); document.addEventListener('change', function (e) { if (e.target.dataset && e.target.dataset.mlf === 'team') mlInput(e); });

  // ---- Competitions (Hafiz, 8 Dec): SFL 1 and SFL 2. Sub-modules: Manage scores (every fixture, a result entered by hand or read
  // from a pasted referee's report, as X-League does), Table, Club squads (clubs submit, the office approves, as D2D does).
  // Results: fas-results (see home-data.js). Squads: fas-club-squads = { 'sfl1|TEN': [{id, num, name, pos, st}] }. ----
  A.cm = { ov: true, lg: 'sfl1', tab: 'scores', f: null, club: '', open: null, rep: '', d: null, sq: '', as: 'office', st: 'all', ed: '', imp: null, slg: 'all' };
  var CPL = [['sfl1', 'SFL 1'], ['sfl2', 'SFL 2'], ['iwl', 'Island Wide League'], ['facup', 'FA Cup'], ['wpl', 'Women’s Premier League'], ['wnl', 'Women’s National League']], CPT = [['scores', 'Manage scores'], ['stats', 'Scorers and cards']], EVT = { goal: 'Goal', yellow: 'Yellow', red: 'Red' };
  var cmToday = function () { return new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10); };
  var cmDay = function (d) { var x = new Date(d + 'T00:00:00Z'); return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][x.getUTCDay()] + ' ' + x.getUTCDate() + ' ' + MON[x.getUTCMonth()] + (d.slice(0, 4) !== cmToday().slice(0, 4) ? ' ' + d.slice(0, 4) : ''); };
  var cmTime = function (t) { if (!t) return ''; var h = +t.slice(0, 2), m = t.slice(3); return (h % 12 || 12) + (m === '00' ? '' : '.' + m) + (h >= 12 ? 'pm' : 'am'); };
  var cmSq = function () { return get('fas-club-squads', {}); }, cmSqOf = function (lg, c) { var L = cmSq()[lg + '|' + c]; return Array.isArray(L) ? L : []; };
  var cmRx = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
  // the mock's reader for a typed report. The live system reads it with AI, typed or photographed, as X-League does.
  function cmRead(txt, C, g) {
    var hn = C.clubs[g.h], an = C.clubs[g.a], out = { hs: null, as: null, ev: [], warn: [] }, side = null, type = null, last = null;
    var has = function (l, name, code, word) { return l.indexOf(name.toLowerCase()) >= 0 || new RegExp('\\b' + code.toLowerCase() + '\\b').test(l) || new RegExp('\\b' + word + '\\b').test(l) || l.indexOf(name.toLowerCase().split(' ')[0] + ' ') === 0; };
    var strip = new RegExp('(' + [hn, an].map(cmRx).join('|') + '|\\b(' + g.h + '|' + g.a + ')\\b|goal ?scorers?|goals?|scorers?|scored|yellow cards?|red cards?|cautions?|cautioned|booked|sent off|dismissed|dismissals?|home|away|team|none|nil|n\\/a)', 'gi');
    String(txt).split(/\r?\n+/).forEach(function (raw) {
      var line = raw.trim(), l = line.toLowerCase(); if (!line) return;
      var h = has(l, hn, g.h, 'home'), a = has(l, an, g.a, 'away'), m = line.match(/(\d{1,2})\s*[-–—:]\s*(\d{1,2})/);
      if (m && out.hs == null && !/kick|k\.o\.|\bko\b|\b(am|pm)\b|date/.test(l) && ((h && a) || /score|full[ -]?time|\bft\b|result/.test(l))) { out.hs = +m[1]; out.as = +m[2]; return; }
      var t = /goal|scor/.test(l) ? 'goal' : /red card|sent off|dismiss|\breds?\b/.test(l) ? 'red' : /yellow|caution|booked/.test(l) ? 'yellow' : null;
      if (t) { type = t; side = null; last = null; }
      else if (/^[A-Za-z' ]{2,28}:/.test(line) && !h && !a) { type = null; return; }
      if (h !== a) side = h ? 'home' : 'away';
      if (!type) return;
      var body = line.replace(/^[^:]*:/, function (x) { return /\d/.test(x) ? x : ''; });
      body.split(/[,;]|\band\b|\s[-–—]\s/).forEach(function (part) {
        var og = /\(?\bo\.?g\.?\b\)?|own goal/i.test(part), mm = part.match(/(\d{1,3}(?:\s*\+\s*\d{1,2})?)\s*(?:'|’|′|mins?\b|m\b)?/), min = mm ? mm[1].replace(/\s/g, '') : '';
        var name = part.replace(/\(?\bo\.?g\.?\b\)?|own goal|\(?\bpen(alty)?\.?\b\)?/gi, ' ').replace(/\d{1,3}(\s*\+\s*\d{1,2})?\s*('|’|′|mins?\b|m\b)?/g, ' ').replace(strip, ' ').replace(/[()\[\]:#*•.]/g, ' ').replace(/\s+/g, ' ').replace(/^[-–\s]+|[-–\s]+$/g, '');
        if (!/[A-Za-z]{2}/.test(name)) { if (min && last) out.ev.push([type, last[1], last[2], min, last[4]]); return; }
        if (!side) { out.warn.push('Could not tell which club "' + name + '" plays for.'); return; }
        last = [type, side, name, min, og ? 1 : 0]; out.ev.push(last);
      });
    });
    var gh = out.ev.filter(function (x) { return x[0] === 'goal' && ((x[1] === 'home') !== !!x[4]); }).length, ga = out.ev.filter(function (x) { return x[0] === 'goal' && ((x[1] === 'away') !== !!x[4]); }).length;
    if (out.hs == null && (gh || ga)) { out.hs = gh; out.as = ga; out.warn.push('No score line found, so the score is counted from the goals.'); }
    else if (out.hs != null && (gh || ga) && (gh !== out.hs || ga !== out.as)) out.warn.push('The report gives ' + out.hs + '–' + out.as + ' but lists ' + gh + ' and ' + ga + ' scorers. Check before saving.');
    if (out.hs == null) out.warn.push('No score found. Type it in the boxes.');
    return out;
  }
  // --- spreadsheets, with no library: .xlsx is a zip of XML. Read with the browser's own inflate; written stored (no compression). ---
  var cmCrcT = null, cmCrc = function (d) { if (!cmCrcT) { cmCrcT = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; cmCrcT[n] = c >>> 0; } } var r = 0xFFFFFFFF; for (var i = 0; i < d.length; i++) r = cmCrcT[(r ^ d[i]) & 255] ^ (r >>> 8); return (r ^ 0xFFFFFFFF) >>> 0; };
  function cmZip(files) {
    var te = new TextEncoder(), parts = [], cen = [], off = 0, cs = 0;
    files.forEach(function (f) { var nm = te.encode(f[0]), d = te.encode(f[1]), c = cmCrc(d), h = new DataView(new ArrayBuffer(30)), e = new DataView(new ArrayBuffer(46));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(12, 33, true); h.setUint32(14, c, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, nm.length, true);
      e.setUint32(0, 0x02014b50, true); e.setUint16(4, 20, true); e.setUint16(6, 20, true); e.setUint16(14, 33, true); e.setUint32(16, c, true); e.setUint32(20, d.length, true); e.setUint32(24, d.length, true); e.setUint16(28, nm.length, true); e.setUint32(42, off, true);
      parts.push(h.buffer, nm, d); cen.push(e.buffer, nm); off += 30 + nm.length + d.length; cs += 46 + nm.length; });
    var end = new DataView(new ArrayBuffer(22)); end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, cs, true); end.setUint32(16, off, true);
    return new Blob(parts.concat(cen, [end.buffer]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  var cmXe = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  function cmXlsx(sheets) {   // [[sheet name, [[cell, ...], ...]]]
    var H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', M = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', RL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P = 'http://schemas.openxmlformats.org/package/2006/';
    var col = function (i) { return String.fromCharCode(65 + i); };
    var files = [['[Content_Types].xml', H + '<Types xmlns="' + P + 'content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' + sheets.map(function (s, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') + '</Types>'],
      ['_rels/.rels', H + '<Relationships xmlns="' + P + 'relationships"><Relationship Id="rId1" Type="' + RL + '/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', H + '<workbook xmlns="' + M + '" xmlns:r="' + RL + '"><sheets>' + sheets.map(function (s, i) { return '<sheet name="' + cmXe(s[0].replace(/[\\\/?*\[\]:]/g, ' ').slice(0, 31)) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels', H + '<Relationships xmlns="' + P + 'relationships">' + sheets.map(function (s, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="' + RL + '/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') + '</Relationships>']];
    sheets.forEach(function (s, i) { files.push(['xl/worksheets/sheet' + (i + 1) + '.xml', H + '<worksheet xmlns="' + M + '"><cols><col min="1" max="1" width="34" customWidth="1"/><col min="2" max="5" width="16" customWidth="1"/></cols><sheetData>' + s[1].map(function (r, y) { return '<row r="' + (y + 1) + '">' + r.map(function (v, x) { return '<c r="' + col(x) + (y + 1) + '" t="inlineStr"><is><t xml:space="preserve">' + cmXe(v) + '</t></is></c>'; }).join('') + '</row>'; }).join('') + '</sheetData></worksheet>']); });
    return cmZip(files);
  }
  async function cmXlsxRead(buf) {
    var u = new Uint8Array(buf), dv = new DataView(buf), i = u.length - 22, td = new TextDecoder(), F = {};
    while (i >= 0 && dv.getUint32(i, true) !== 0x06054b50) i--; if (i < 0) throw new Error('not a workbook');
    var n = dv.getUint16(i + 10, true), off = dv.getUint32(i + 16, true);
    for (var k = 0; k < n; k++) { var method = dv.getUint16(off + 10, true), csz = dv.getUint32(off + 20, true), nl = dv.getUint16(off + 28, true), el = dv.getUint16(off + 30, true), cl = dv.getUint16(off + 32, true), lo = dv.getUint32(off + 42, true), name = td.decode(u.subarray(off + 46, off + 46 + nl));
      if (/^xl\/(workbook\.xml|_rels\/workbook\.xml\.rels|sharedStrings\.xml|worksheets\/[^\/]+\.xml)$/.test(name)) { var st = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true), data = u.slice(st, st + csz);
        F[name] = method === 0 ? td.decode(data) : await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text(); }
      off += 46 + nl + el + cl; }
    var X = function (s) { return new DOMParser().parseFromString(s || '<x/>', 'application/xml'); }, all = function (d, t) { return Array.prototype.slice.call(d.getElementsByTagName(t)); };
    var SS = all(X(F['xl/sharedStrings.xml']), 'si').map(function (si) { return all(si, 't').map(function (t) { return t.textContent; }).join(''); }), rel = {};
    all(X(F['xl/_rels/workbook.xml.rels']), 'Relationship').forEach(function (r) { rel[r.getAttribute('Id')] = 'xl/' + r.getAttribute('Target').replace(/^\/?xl\//, '').replace(/^\//, ''); });
    return all(X(F['xl/workbook.xml']), 'sheet').map(function (s) { var doc = X(F[rel[s.getAttribute('r:id')]]);
      return { name: s.getAttribute('name'), rows: all(doc, 'row').map(function (r) { var out = []; all(r, 'c').forEach(function (c, j) { var ref = (c.getAttribute('r') || '').replace(/\d+/g, ''), x = j, t = c.getAttribute('t'), v = c.getElementsByTagName('v')[0];
        if (ref) { x = 0; for (var q = 0; q < ref.length; q++) x = x * 26 + ref.charCodeAt(q) - 64; x--; }
        out[x] = t === 's' ? SS[+(v ? v.textContent : 0)] || '' : t === 'inlineStr' ? all(c, 't').map(function (z) { return z.textContent; }).join('') : v ? v.textContent : ''; });
        for (var z = 0; z < out.length; z++) if (out[z] == null) out[z] = ''; return out; }) }; });
  }
  var cmCsv = function (txt) { var rows = [], row = [], cur = '', q = false; txt = txt.replace(/^\uFEFF/, '');
    for (var i = 0; i < txt.length; i++) { var c = txt[i]; if (q) { if (c === '"') { if (txt[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; } else if (c === '"') q = true; else if (c === ',') { row.push(cur); cur = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && txt[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; } else cur += c; }
    if (cur || row.length) { row.push(cur); rows.push(row); } return rows; };
  var cmDown = function (blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); };
  // dates of birth are kept as yyyy-mm-dd; a spreadsheet gives a day count, a typed one is day/month/year
  var cmDob = function (v) { v = String(v == null ? '' : v).trim(); if (!v) return ''; var p = function (n) { return (n < 10 ? '0' : '') + n; }, m;
    if (/^\d{4,5}(\.\d+)?$/.test(v) && +v > 3000) { var d = new Date(Date.UTC(1899, 11, 30) + Math.floor(+v) * 864e5); return d.getUTCFullYear() + '-' + p(d.getUTCMonth() + 1) + '-' + p(d.getUTCDate()); }
    if ((m = v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) return m[1] + '-' + p(+m[2]) + '-' + p(+m[3]);
    if ((m = v.match(/^(\d{1,2})[\/.\- ](\d{1,2})[\/.\- ](\d{2,4})$/))) { var y = +m[3]; if (y < 100) y += y > 30 ? 1900 : 2000; return +m[2] > 12 || +m[1] > 31 ? '' : y + '-' + p(+m[2]) + '-' + p(+m[1]); }
    return ''; };
  var cmDobS = function (d) { return d ? d.slice(8) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4) : ''; };
  var cmAge = function (d) { if (!d) return ''; var t = cmToday(), a = +t.slice(0, 4) - +d.slice(0, 4) - (t.slice(5) < d.slice(5) ? 1 : 0); return a >= 0 && a < 90 ? a : ''; };
  var PM = { gk: 'Goalkeeper', df: 'Defender', mf: 'Midfielder', fw: 'Forward', goalkeeper: 'Goalkeeper', keeper: 'Goalkeeper', defender: 'Defender', midfielder: 'Midfielder', forward: 'Forward', striker: 'Forward' }, CMPOS = ['Goalkeeper', 'Defender', 'Midfielder', 'Forward'];
  var cmNorm = function (s) { return String(s || '').toLowerCase().replace(/\b(fc|sc|sa|football club|sports club)\b/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim(); };
  var cmClubOf = function (C, label) { var n = cmNorm(label), up = String(label || '').trim().toUpperCase(); if (!n) return ''; if (C.clubs[up]) return up; var K = Object.keys(C.clubs);
    return K.filter(function (k) { return cmNorm(C.clubs[k]) === n; })[0] || K.filter(function (k) { var c = cmNorm(C.clubs[k]); return n.length > 3 && (c.indexOf(n) >= 0 || n.indexOf(c) >= 0); })[0] || ''; };
  // Clubs and academies (Hafiz, 8 Dec): every club in every league FAS runs, each with its registered squad. Squads are keyed 'league|club code'.
  var CLG = (function () { var o = {
      sfl1: { name: 'Singapore Football League 1', short: 'SFL 1', clubs: TOP.sfl.clubs, crest: 'assets/crests/sfl/' } };
    [['sfl2', 'SFL 2'], ['iwl', 'Island Wide League'], ['wpl', 'Women’s Premier League'], ['wnl', 'Women’s National League']].forEach(function (x) { var L = TOP.leagues[x[0]]; if (L && L.clubs) o[x[0]] = { name: L.name, short: x[1], clubs: L.clubs }; });
    return o; })(), CLK = Object.keys(CLG);
  var cmSl = function () { var p = String(A.cm.sq || '').split('|'); return CLG[p[0]] && CLG[p[0]].clubs[p[1]] ? p : null; };
  // a workbook or CSV becomes a list to check before anything is saved: one sheet a club, or one sheet with a team column
  function cmImport(sheets, file) {
    var S = A.cm, open = cmSl(), LG = open ? [open[0]] : S.slg === 'all' ? CLK : [S.slg], G = {}, order = [], unk = {};
    var find = function (label) { for (var i = 0; i < LG.length; i++) { var c = cmClubOf(CLG[LG[i]], label); if (c) return [LG[i], c]; } return null; };
    var HK = { name: /^(fullname|name|player|playername)$/, num: /^(kitnumber|kitno|number|no|shirt|shirtnumber|jersey|jerseynumber)$/, dob: /^(dob|dateofbirth|birthdate|birthday)$/, mob: /^(mobile|phone|contact|mobilenumber|contactnumber|hp)$/, pos: /^(position|pos)$/, team: /^(team|club|teamname)$/ };
    sheets.forEach(function (sh) { var rows = sh.rows.filter(function (r) { return r.some(function (v) { return String(v).trim(); }); }); if (!rows.length) return;
      var hd = rows[0].map(function (v) { return String(v).toLowerCase().replace(/[^a-z]/g, ''); }), map = {}; Object.keys(HK).forEach(function (k) { hd.forEach(function (h, i) { if (map[k] == null && HK[k].test(h)) map[k] = i; }); });
      if (map.name == null) map = { name: 0, num: 1, dob: 2, mob: 3 }; else rows = rows.slice(1);
      rows.forEach(function (r) { var name = String(r[map.name] || '').replace(/\s+/g, ' ').trim(); if (name.length < 2 || (/^\[?(player|full_?name|example)/i.test(name) && name.length < 12)) return;
        var label = map.team != null ? String(r[map.team] || '').trim() : sh.name, at = open && sheets.length === 1 && map.team == null ? open : find(label);
        if (!at) { unk[label || '(no team)'] = (unk[label || '(no team)'] || 0) + 1; return; }
        var key = at[0] + '|' + at[1]; if (!G[key]) { G[key] = { lg: at[0], club: at[1], label: label, rows: [], have: 0, dupN: 0 }; order.push(key); }
        var g = G[key], num = String(r[map.num] == null ? '' : r[map.num]).replace(/\D/g, '').slice(0, 3), L = cmSqOf(at[0], at[1]), nl = name.toLowerCase();
        if (L.some(function (p) { return p.name.toLowerCase() === nl; }) || g.rows.some(function (p) { return p.name.toLowerCase() === nl; })) { g.have++; return; }
        if (num && (L.some(function (p) { return p.num === num && p.st !== 'no'; }) || g.rows.some(function (p) { return p.num === num; }))) g.dupN++;
        g.rows.push({ name: name.slice(0, 60), num: num, dob: cmDob(r[map.dob]), mob: String(r[map.mob] == null ? '' : r[map.mob]).replace(/[^\d+ ]/g, '').trim().slice(0, 16), pos: PM[String(r[map.pos] || '').toLowerCase().trim()] || (map.pos != null && CMPOS.indexOf(String(r[map.pos]).trim()) >= 0 ? String(r[map.pos]).trim() : '') }); }); });
    S.imp = { file: file, groups: order.map(function (k) { return G[k]; }), unk: unk, n: order.reduce(function (a, k) { return a + G[k].rows.length; }, 0) };
  }
  function cmFile(f) {
    if (!f) return; var S = A.cm, done = function () { render(); if (S.imp && !S.imp.n && !S.imp.groups.length && !Object.keys(S.imp.unk).length) { S.imp = null; render(); toast('No players found in that file. Use the template’s columns.'); } }, fail = function () { S.imp = null; render(); toast('That file could not be read. Save it as .xlsx or .csv and try again.'); };
    if (f.size > 4e6) return toast('That file is too large. A squad list is a few kilobytes.');
    if (/\.csv$/i.test(f.name) || /csv|text\/plain/.test(f.type)) f.text().then(function (t) { cmImport([{ name: f.name.replace(/\.[a-z]+$/i, ''), rows: cmCsv(t) }], f.name); done(); }).catch(fail);
    else if (/\.xlsx$/i.test(f.name)) f.arrayBuffer().then(cmXlsxRead).then(function (sh) { cmImport(sh, f.name); done(); }).catch(fail);
    else toast('Use an Excel file (.xlsx) or a .csv. Older .xls files: open and save as .xlsx first.');
  }
  var cmByName = function (lg) { var c = CLG[lg].clubs; return Object.keys(c).sort(function (a, b) { return c[a] < c[b] ? -1 : 1; }); };
  var cmTemplate = function () { var S = A.cm, open = cmSl(), hd = ['full_name', 'kit_number', 'position', 'dob', 'mobile'];
    if (open) return cmDown(cmXlsx([[CLG[open[0]].clubs[open[1]], [hd]]]), 'FAS-' + open[1] + '-squad-template.xlsx');
    if (S.slg === 'all') return cmDown(cmXlsx([['Players', [['team'].concat(hd)]]]), 'FAS-squad-template.xlsx');
    cmDown(cmXlsx(cmByName(S.slg).map(function (k) { return [CLG[S.slg].clubs[k], [hd]]; })), 'FAS-' + S.slg.toUpperCase() + '-squad-template.xlsx'); };
  var cmExport = function () { var S = A.cm, open = cmSl(), q = function (v) { v = String(v == null ? '' : v); return /^\+[\d ]+$/.test(v) ? v : /^[=+\-@]/.test(v) ? '"\'' + v.replace(/"/g, '""') + '"' : /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }, rows = [['league', 'team', 'kit_number', 'full_name', 'position', 'dob', 'mobile', 'status']];
    (open ? [open[0]] : S.slg === 'all' ? CLK : [S.slg]).forEach(function (lg) { cmByName(lg).forEach(function (k) { if (open && k !== open[1]) return; cmSqOf(lg, k).slice().sort(function (a, b) { return (+a.num || 999) - (+b.num || 999); }).forEach(function (p) { rows.push([CLG[lg].name, CLG[lg].clubs[k], p.num, p.name, p.pos, cmDobS(p.dob), p.mob || '', STL[p.st] || STL.ok]); }); }); });
    if (rows.length < 2) return toast('No players to export yet.');
    cmDown(new Blob(['﻿' + rows.map(function (r) { return r.map(q).join(','); }).join('\r\n')], { type: 'text/csv' }), 'FAS-' + (open ? open[1] : S.slg === 'all' ? 'all-clubs' : S.slg.toUpperCase()) + '-players.csv'); toast((rows.length - 1) + ' players exported.'); };
  var STL = { ok: 'Registered', pending: 'Waiting for approval', no: 'Not approved' }, STC = { ok: 'offer', pending: 'short', no: 'no' };
  var cmOk = function (p) { return p.st !== 'pending' && p.st !== 'no'; };
  function cmInSquad(lg, g, e) { var L = cmSqOf(lg, e[1] === 'home' ? g.h : g.a).filter(cmOk); if (!L.length || e[4]) return ''; var n = String(e[2]).toLowerCase().trim(); if (!n) return ''; return L.some(function (p) { var q = p.name.toLowerCase(); return q === n || q.indexOf(n) >= 0 || n.indexOf(q) >= 0 || q.split(' ').pop() === n.split(' ').pop(); }) ? '' : '<span class="tag short">Not in the squad list</span>'; }
  var cmYt = function (v) { v = String(v || '').trim(); var m = v.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/) || v.match(/^([\w-]{11})$/); return m ? m[1] : ''; };
  // typing must never redraw the panel (the box in use would lose its place), so the line under the score is refreshed on its own
  function cmChk(D) { var cnt = function (side) { return D.ev.filter(function (x) { return x[0] === 'goal' && ((x[1] === side) !== !!x[4]); }).length; }, gh = cnt('home'), ga = cnt('away'), any = D.ev.some(function (x) { return x[0] === 'goal'; });
    return D.hs == null || D.as == null ? '' : !any ? '<span class="cp-ck">No scorers listed yet. The score can be saved without them.</span>' : gh === D.hs && ga === D.as ? '<span class="cp-ck ok">The scorers add up to ' + D.hs + '–' + D.as + '.</span>' : '<span class="cp-ck bad">The scorers add up to ' + gh + '–' + ga + ', the score says ' + D.hs + '–' + D.as + '.</span>'; }
  function cmPanel(C, g, key) {
    var D = A.cm.d, lg = A.cm.lg, R = get('fas-results', {})[key], hn = C.clubs[g.h], an = C.clubs[g.a];
    var chk = cmChk(D);
    var dl = function (side) { return '<datalist id="cmDl-' + side + '">' + cmSqOf(lg, side === 'home' ? g.h : g.a).filter(cmOk).sort(function (a, b) { return (+a.num || 999) - (+b.num || 999); }).map(function (p) { return '<option value="' + E(p.name) + '">' + (p.num ? '#' + E(p.num) + ' ' : '') + E(p.pos || '') + '</option>'; }).join('') + '</datalist>'; };
    var col = function (side, code, name) { var n = cmSqOf(lg, code).filter(cmOk).length, rows = D.ev.map(function (e, i) { return e[1] !== side || e[0] === 'mom' ? '' : '<div class="cp-e"><i class="cp-k ' + e[0] + '">' + EVT[e[0]] + '</i><input class="in" list="cmDl-' + side + '" data-cpi="n:' + i + '" placeholder="' + (n ? 'Pick from the squad, or type' : 'Player') + '" value="' + E(e[2]) + '"><input class="in m" data-cpi="m:' + i + '" placeholder="Min" inputmode="numeric" value="' + E(e[3]) + '">' +
        (e[0] === 'goal' ? '<label class="cp-og" title="Own goal: counts for the other side"><input type="checkbox" data-cpi="o:' + i + '"' + (e[4] ? ' checked' : '') + '>OG</label>' : '<span></span>') + '<button class="btn line sm" data-cp="evrm:' + i + '" aria-label="Remove">×</button>' + (e[2] ? cmInSquad(lg, g, e) : '') + '</div>'; }).join('');
      return '<div class="cp-side"><div class="cp-sh"><b>' + E(name) + '</b><span>' + (n ? n + ' registered' : 'No squad list yet') + '</span></div>' + (rows || '<p class="cp-none">No events yet.</p>') + dl(side) +
        '<div class="cp-pl"><button class="cp-add1 goal" data-cp="evadd:goal:' + side + '">+ Goal</button><button class="cp-add1 yellow" data-cp="evadd:yellow:' + side + '">+ Yellow</button><button class="cp-add1 red" data-cp="evadd:red:' + side + '">+ Red</button></div></div>'; };
    return '<div class="cp-p"><div class="cp-sc"><label><span>' + E(hn) + '</span><input class="in" inputmode="numeric" maxlength="2" data-cpi="hs" value="' + E(D.hs == null ? '' : D.hs) + '"></label><i>–</i><label><input class="in" inputmode="numeric" maxlength="2" data-cpi="as" value="' + E(D.as == null ? '' : D.as) + '"><span>' + E(an) + '</span></label></div>' + '<p class="cp-ckw">' + chk + '</p>' +
      (g.d > cmToday() && !g.s0 ? '<ul class="cp-w"><li>This match is listed for ' + cmDay(g.d) + ' and has not been played yet. Saving a result now shows it as played on the website. Use Remove this result to undo it.</li></ul>' : '') +
      '<div class="cp-rep"><div class="cp-rh"><div><b>Got the referee’s report?</b><span>Paste the message as it came in, or add a photo of the paper report. The score, scorers and cards are filled in for you to check. Nothing saves until you press Save result.</span></div>' +
        '<label class="btn line sm cp-ph">' + (D.photo ? 'Change the photo' : 'Add a photo') + '<input type="file" accept="image/*" id="cmPhoto" hidden></label></div>' +
        '<div class="cp-rb"><textarea class="in" rows="' + (A.cm.rep ? 8 : 4) + '" data-cpi="rep" placeholder="' + E(hn) + ' 2-1 ' + E(an) + '&#10;Goals: ' + E(hn) + ' - [PLAYER] 23\', [PLAYER] 67\'. ' + E(an) + ' - [PLAYER] 80\'&#10;Yellow cards: ' + E(an) + ' - [PLAYER] 55\'">' + E(A.cm.rep) + '</textarea>' + (D.photo ? '<figure class="cp-pv"><img src="' + E(D.photo) + '" alt="The report"><figcaption>Kept with this result. <button class="lk" data-cp="phrm">Remove</button></figcaption></figure>' : '') + '</div>' +
        '<p class="cp-n"><button class="btn sm" data-cp="read">Read the report</button><span>' + (D.photo ? 'The photo is kept as the record. This mock reads typed text only; the live system reads the photo too, with AI, against both squads.' : 'This mock reads typed text. The live system also reads a photo, with AI, against both squads.') + '</span></p>' +
        (D.warn.length ? '<ul class="cp-w">' + D.warn.map(function (w) { return '<li>' + E(w) + '</li>'; }).join('') + '</ul>' : '') + '</div>' +
      '<span class="lab">Match events</span><div class="cp-ev2">' + col('home', g.h, hn) + col('away', g.a, an) + '</div>' +
      '<div class="cp-x"><label><span class="lab">Player of the match</span><input class="in" list="cmDl-mom" data-cpi="mom" placeholder="Optional" value="' + E(D.mom || '') + '"><datalist id="cmDl-mom">' + [g.h, g.a].map(function (c) { return cmSqOf(lg, c).filter(cmOk).map(function (p) { return '<option value="' + E(p.name) + '">' + E(C.clubs[c]) + '</option>'; }).join(''); }).join('') + '</datalist></label>' +
        '<label><span class="lab">Highlights on YouTube</span><input class="in" data-cpi="yt" placeholder="Paste the video’s link. Leave empty until it is uploaded." value="' + E(D.yt || '') + '"></label></div>' +
      '<div class="cp-f"><button class="btn red" data-cp="save">Save result</button><button class="btn line" data-cp="close">Cancel</button>' + (R ? '<button class="btn line" data-cp="clear">Remove this result</button>' : '') + '<span>' + (R ? 'Entered here' + (R.by ? ' by ' + E(R.by) : '') + ' on ' + when(R.at) + '.' : g.s0 ? 'This score is as FAS published it. Saving replaces it.' : 'Saving puts the score on the website and the app, and updates the table.') + '</span></div></div>';
  }
  // scorers, cards and suspensions, counted from the results the office has entered (FAS's site lists scores only)
  function cmStats(C) {
    var S = A.cm, R = get('fas-results', {}), G = C.games.filter(function (g) { return R[TOP.resKey(S.lg, g)]; }).sort(function (a, b) { return a.d < b.d ? -1 : 1; }), P = {}, sus = [], today = cmToday();
    var one = function (name, code) { var k = code + '|' + name.toLowerCase().trim(); return P[k] || (P[k] = { name: name.trim(), club: code, g: 0, y: 0, r: 0, m: 0 }); };
    G.forEach(function (g) { var r = R[TOP.resKey(S.lg, g)]; (r.ev || []).forEach(function (e) { if (!String(e[2]).trim()) return; var code = e[1] === 'home' ? g.h : g.a, p = one(e[2], code);
        if (e[0] === 'goal' && !e[4]) p.g++; else if (e[0] === 'yellow') p.y++; else if (e[0] === 'red') { p.r++; var nx = C.games.filter(function (x) { return x.d > g.d && (x.h === code || x.a === code); }).sort(function (a, b) { return a.d < b.d ? -1 : 1; })[0]; sus.push([p.name, code, g, nx]); } });
      if (r.mom) { var c = cmSqOf(S.lg, g.a).some(function (p) { return p.name.toLowerCase() === r.mom.toLowerCase(); }) ? g.a : g.h; one(r.mom, c).m++; } });
    var L = Object.keys(P).map(function (k) { return P[k]; }), top = L.filter(function (p) { return p.g; }).sort(function (a, b) { return b.g - a.g || (a.name < b.name ? -1 : 1); }), cards = L.filter(function (p) { return p.y || p.r; }).sort(function (a, b) { return b.r - a.r || b.y - a.y; });
    if (!G.length) return '<p class="cp-n"><span>Nothing to count yet. Scorers and cards are counted from the results entered under Manage scores; FAS’s own site lists scores only.</span></p>';
    var live = sus.filter(function (s) { return s[3] && s[3].d >= today; });
    return '<p class="cp-n"><span>Counted from the ' + G.length + (G.length === 1 ? ' result' : ' results') + ' entered here. FAS’s own site lists scores only, so earlier matches are not included until their reports are entered.</span></p>' +
      (live.length ? '<div class="cp-sus"><b>Suspended for the next match</b>' + live.map(function (s) { return '<p><b>' + E(s[0]) + '</b>, ' + E(C.clubs[s[1]]) + ': sent off on ' + cmDay(s[2].d) + ', misses ' + E(C.clubs[s[3].h]) + ' v ' + E(C.clubs[s[3].a]) + ' on ' + cmDay(s[3].d) + '. <span>One match, unless the disciplinary committee adds more.</span></p>'; }).join('') + '</div>' : '') +
      '<div class="cp-st2"><div><span class="lab">Top scorers</span>' + (top.length ? '<table class="cp-t"><thead><tr><th></th><th>Player</th><th>Club</th><th>Goals</th></tr></thead><tbody>' + top.slice(0, 15).map(function (p, i) { return '<tr><td>' + (i + 1) + '</td><td><b>' + E(p.name) + '</b></td><td>' + E(C.clubs[p.club]) + '</td><td>' + p.g + '</td></tr>'; }).join('') + '</tbody></table>' : '<p class="cp-none">No scorers entered.</p>') + '</div>' +
      '<div><span class="lab">Cards</span>' + (cards.length ? '<table class="cp-t"><thead><tr><th></th><th>Player</th><th>Club</th><th>Yellow</th><th>Red</th></tr></thead><tbody>' + cards.slice(0, 15).map(function (p, i) { return '<tr><td>' + (i + 1) + '</td><td><b>' + E(p.name) + '</b></td><td>' + E(C.clubs[p.club]) + '</td><td>' + p.y + '</td><td>' + p.r + '</td></tr>'; }).join('') + '</tbody></table>' : '<p class="cp-none">No cards entered.</p>') + '</div></div>';
  }
  // Competitions opens on an overview of every league (Hafiz, 8 Dec): what is being played today, and which results are owed. Tables are not kept here; the website works them out.
  function cmOver() {
    var today = cmToday(), R = get('fas-results', {}), ALL = [], ent = 0;
    CPL.forEach(function (l) { var C = TOP.lgs[l[0]]; if (!C) return; ent += C.entered || 0; C.games.forEach(function (g) { ALL.push({ lg: l[0], g: g, C: C }); }); });
    var byD = function (a, b) { return a.g.d < b.g.d ? -1 : a.g.d > b.g.d ? 1 : (a.g.t || '') < (b.g.t || '') ? -1 : 1; };
    var tod = ALL.filter(function (x) { return x.g.d === today; }).sort(byD), owed = ALL.filter(function (x) { return !x.g.s && x.g.d < today; }).sort(byD), up = ALL.filter(function (x) { return !x.g.s && x.g.d > today; }).sort(byD);
    var nd = up[0] && up[0].g.d, next = up.filter(function (x) { return x.g.d === nd; }), wk = new Date(Date.parse(today + 'T00:00:00Z') + 7 * 864e5).toISOString().slice(0, 10), week = up.filter(function (x) { return x.g.d <= wk; }).length + tod.filter(function (x) { return !x.g.s; }).length;
    var ago = function (d) { var n = Math.round((Date.parse(today) - Date.parse(d)) / 864e5); return n === 1 ? 'yesterday' : n + ' days ago'; };
    var row = function (x, kind) { var g = x.g, C = x.C, key = TOP.resKey(x.lg, g), sn = CPL.filter(function (l) { return l[0] === x.lg; })[0][1];
      var mid = g.s ? '<b class="fx-sc">' + g.s[0] + '–' + g.s[1] + '</b>' : kind === 'owed' ? '<span class="tag new">No result</span>' : '<span class="fx-ko">' + (cmTime(g.t) || 'TBC') + '</span>';
      return '<div class="fx-row cp-r ov"><span class="fx-d">' + (kind === 'today' ? '<i class="tag">' + E(sn) + '</i>' : cmDay(g.d) + '<small>' + E(sn) + '</small>') + '</span><span class="fx-t r">' + E(C.clubs[g.h] || g.h) + '</span>' + mid + '<span class="fx-t">' + E(C.clubs[g.a] || g.a) + '</span><span class="fx-v">' + E(g.v || '') + (kind === 'owed' ? '<b class="late">Played ' + ago(g.d) + '</b>' : '') + '</span><span class="fx-a"><button class="btn ' + (kind === 'next' || g.s ? 'line ' : '') + 'sm" data-cp="go:' + x.lg + '~' + E(key) + '">' + (g.s ? 'Edit' : kind === 'next' ? 'Open' : 'Enter result') + '</button></span></div>'; };
    var cards = CPL.map(function (l) { var C = TOP.lgs[l[0]]; if (!C) return ''; var G = C.games, ow = G.filter(function (g) { return !g.s && g.d < today; }).length, dn = G.filter(function (g) { return g.s; }).length, nx = G.filter(function (g) { return !g.s && g.d >= today; }).sort(function (a, b) { return a.d < b.d ? -1 : 1; })[0];
      return '<button class="cp-lc" data-cp="lg:' + l[0] + '"><b>' + E(C.name) + '</b><span>' + dn + ' of ' + G.length + ' results in</span><span>' + (nx ? 'Next: ' + cmDay(nx.d) : 'All fixtures played') + '</span>' + (ow ? '<i class="tag new">' + ow + (ow === 1 ? ' result owed' : ' results owed') + '</i>' : '<i class="tag offer">Up to date</i>') + '</button>'; }).join('');
    return '<div class="stats"><div class="st g" data-s="f"><small>Playing today</small><b>' + tod.length + '</b><span>' + cmDay(today) + '</span></div><div class="st g" data-s="f"><small>Results owed</small><b' + (owed.length ? ' style="color:var(--red)"' : '') + '>' + owed.length + '</b><span>played, no score on the website</span></div><div class="st g" data-s="f"><small>In the next 7 days</small><b>' + week + '</b><span>' + (nd ? 'next ' + cmDay(nd) : 'nothing scheduled') + '</span></div><div class="st g" data-s="f"><small>Entered here</small><b>' + ent + '</b><span>by the office</span></div></div>' +
      '<section class="g pad">' + head('Competitions', 'Every league and cup FAS runs: what is on today and what still needs a result.') + cmBar() +
      '<h3 class="cp-h">Playing today <small>' + cmDay(today) + '</small></h3>' + (tod.length ? tod.map(function (x) { return row(x, 'today'); }).join('') : '<p class="cp-none">No matches today.</p>') +
      (!tod.length && next.length ? '<h3 class="cp-h">Next matchday <small>' + cmDay(nd) + ' · ' + next.length + (next.length === 1 ? ' match' : ' matches') + '</small></h3>' + next.map(function (x) { return row(x, 'next'); }).join('') : '') +
      '<h3 class="cp-h">Results owed <small>' + (owed.length ? owed.length + ' played with no score on the website, oldest first' : '') + '</small></h3>' + (owed.length ? owed.map(function (x) { return row(x, 'owed'); }).join('') : '<p class="cp-none">Every played match has its result.</p>') +
      '<h3 class="cp-h">Leagues and cups</h3><div class="cp-lcs">' + cards + '</div>' +
      '<p class="cp-n"><span>Fixtures and scores as fas.org.sg listed them, plus what the office enters here. The AIA Singapore Premier League is not on this page: its scores come from the league’s own match system.</span></p></section>';
  }
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.nv[data-page="comps"]')) { A.cm.ov = true; A.cm.open = null; if (A.page === 'comps') render(); } }, true);
  function cmBar() { var S = A.cm, today = cmToday();
    return '<div class="fx-bar"><div class="tabs"><button class="tab' + (S.ov ? ' on' : '') + '" data-cp="ov">Overview</button>' + CPL.map(function (l) { var C = TOP.lgs[l[0]]; if (!C) return ''; var ow = C.games.filter(function (g) { return !g.s && g.d < today; }).length; return '<button class="tab' + (!S.ov && S.lg === l[0] ? ' on' : '') + '" data-cp="lg:' + l[0] + '">' + l[1] + (ow ? '<span class="n">' + ow + '</span>' : '') + '</button>'; }).join('') + '</div></div>'; }
  function compsPage() {
    var S = A.cm; if (S.ov || !TOP.lgs[S.lg]) return cmOver();
    var C = TOP.lgs[S.lg], today = cmToday(), G = C.games.slice().sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : (a.t || '') < (b.t || '') ? -1 : 1; });
    var miss = G.filter(function (g) { return !g.s && g.d < today; }), done = G.filter(function (g) { return g.s; }), up = G.filter(function (g) { return !g.s && g.d >= today; });
    var F = S.f || (up.length ? 'up' : miss.length ? 'miss' : 'res');   // upcoming first; a finished competition opens on what is owed, then its results
    var sub = '<div class="fx-bar"><div class="tabs sm">' + CPT.map(function (t) { return '<button class="tab' + (S.tab === t[0] ? ' on' : '') + '" data-cp="tab:' + t[0] + '">' + t[1] + '</button>'; }).join('') + (CLG[S.lg] ? '<button class="tab" data-cp="gosq">Club squads</button>' : '') + '</div></div>';
    var hd = head(E(C.name), E(C.season || '2026/27') + ' season · ' + Object.keys(C.clubs).length + ' clubs · ' + G.length + ' fixtures listed by FAS', '<a class="btn line sm" href="sfl1.html' + (S.lg === 'sfl1' ? '' : '?c=' + S.lg) + '" target="_blank" rel="noopener">See it on the website</a>');
    if (S.tab === 'stats') return '<section class="g pad">' + hd + cmBar() + sub + cmStats(C) + '</section>';
    var L = (F === 'miss' ? miss : F === 'res' ? done.slice().reverse() : F === 'up' ? up : G).filter(function (g) { return !S.club || g.h === S.club || g.a === S.club; }), R = get('fas-results', {});
    return '<div class="stats"><div class="st g" data-s="f"><small>Results in</small><b>' + done.length + '</b><span>of ' + G.length + ' fixtures</span></div><button class="st g" data-s="f" data-cp="f:miss"><small>Results owed</small><b' + (miss.length ? ' style="color:var(--red)"' : '') + '>' + miss.length + '</b><span>played, no score on the website</span></button><div class="st g" data-s="f"><small>Still to play</small><b>' + up.length + '</b><span>' + (up[0] ? 'next ' + cmDay(up[0].d) : 'all fixtures played') + '</span></div><div class="st g" data-s="f"><small>Entered here</small><b>' + (C.entered || 0) + '</b><span>by the office</span></div></div>' +
      '<section class="g pad">' + hd + cmBar() + sub + '<div class="fx-bar"><div class="tabs sm">' + [['up', 'Upcoming', up.length], ['miss', 'Results owed', miss.length], ['res', 'Results', done.length], ['all', 'All', G.length]].map(function (f) { return '<button class="tab' + (F === f[0] ? ' on' : '') + '" data-cp="f:' + f[0] + '">' + f[1] + '<span>' + f[2] + '</span></button>'; }).join('') + '</div><select class="in" data-cpi="club"><option value="">All clubs</option>' + Object.keys(C.clubs).sort(function (a, b) { return C.clubs[a] < C.clubs[b] ? -1 : 1; }).map(function (k) { return '<option value="' + k + '"' + (S.club === k ? ' selected' : '') + '>' + E(C.clubs[k]) + '</option>'; }).join('') + '</select></div>' +
      (L.length ? L.map(function (g) { var key = TOP.resKey(S.lg, g), op = S.open === key, own = R[key], st = g.s ? '<b class="fx-sc">' + g.s[0] + '–' + g.s[1] + '</b>' : g.d < today ? '<span class="tag new">No result</span>' : '<span class="fx-ko">' + (cmTime(g.t) || 'TBC') + '</span>';
        var gl = (g.ev || []).filter(function (x) { return x[0] === 'goal'; }).map(function (x) { return E(x[2]) + (x[3] ? ' ' + E(x[3]) + '’' : '') + (x[4] ? ' (og)' : ''); }).join(', ');
        return '<div class="fx-row cp-r' + (op ? ' on' : '') + '"><span class="fx-d">' + cmDay(g.d) + '</span><span class="fx-t r">' + E(C.clubs[g.h] || g.h) + '</span>' + st + '<span class="fx-t">' + E(C.clubs[g.a] || g.a) + '</span><span class="fx-v">' + E(g.v || '') + (own ? '<b>Entered here' + (gl ? ' · ' + gl : '') + (own.photo ? ' · report on file' : '') + (own.yt ? ' · highlights' : '') + '</b>' : '') + '</span><span class="fx-a"><button class="btn ' + (g.s ? 'line' : '') + ' sm" data-cp="open:' + E(key) + '">' + (g.s ? 'Edit' : 'Enter result') + '</button></span></div>' + (op ? cmPanel(C, g, key) : ''); }).join('') : '<p class="cp-n"><span>' + (F === 'miss' ? 'Every played match has its result.' : F === 'up' ? 'No fixtures to come. Every listed match has been played.' : 'Nothing to show.') + '</span></p>') + '</section>';
  }
  function clubsPage() {
    var S = A.cm, I = S.imp, open = cmSl(), LG = S.slg === 'all' ? CLK : [S.slg];
    var tot = 0, pn = 0, nc = 0, none = 0; CLK.forEach(function (lg) { Object.keys(CLG[lg].clubs).forEach(function (k) { var L = cmSqOf(lg, k); nc++; if (!L.length) none++; L.forEach(function (p) { tot++; if (p.st === 'pending') pn++; }); }); });
    var stats = '<div class="stats"><div class="st g" data-s="f"><small>Clubs</small><b>' + nc + '</b><span>in ' + CLK.length + ' leagues</span></div><div class="st g" data-s="f"><small>Players registered</small><b>' + (tot - pn) + '</b><span>across every squad</span></div><div class="st g" data-s="f"><small>Waiting for approval</small><b' + (pn ? ' style="color:var(--red)"' : '') + '>' + pn + '</b><span>sent in by clubs</span></div><div class="st g" data-s="f"><small>No squad list yet</small><b>' + none + '</b><span>of ' + nc + ' clubs</span></div></div>';
    var drop = '<label class="cp-drop" id="cmDrop"><input type="file" id="cmFile" accept=".xlsx,.csv" hidden><i><svg viewBox="0 0 24 24"><path d="M7 3.500h7l4 4v13H7zM14 3.500v4h4M12 11v6M9 14h6"/></svg></i><b>Drop ' + (open ? E(CLG[open[0]].clubs[open[1]]) + '’s squad list here' : 'the squad lists here') + '</b><span>or click to choose a file. Excel (.xlsx) or .csv</span></label>';
    var prev = !I ? '' : '<div class="cp-imp"><div class="cp-rh"><div><b>' + E(I.file) + '</b><span>' + I.n + (I.n === 1 ? ' player' : ' players') + ' in ' + I.groups.length + (I.groups.length === 1 ? ' club' : ' clubs') + ' to add. Check it, then add them.</span></div></div>' +
      (I.groups.length ? '<table class="cp-t"><thead><tr><th></th><th>In the file</th><th>Club</th><th>New players</th><th>Notes</th></tr></thead><tbody>' + I.groups.map(function (g, i) { return '<tr><td>' + (i + 1) + '</td><td><b>' + E(g.label) + '</b></td><td>' + E(CLG[g.lg].clubs[g.club]) + ' <small>' + E(CLG[g.lg].short) + '</small></td><td>' + g.rows.length + '</td><td class="l">' + ([g.have ? g.have + ' already in the squad, left out' : '', g.dupN ? g.dupN + ' with a shirt number already taken' : '', g.rows.filter(function (p) { return !p.dob; }).length ? g.rows.filter(function (p) { return !p.dob; }).length + ' with no date of birth' : ''].filter(Boolean).join(' · ') || 'Nothing to flag') + '</td></tr>'; }).join('') + '</tbody></table>' : '') +
      (Object.keys(I.unk).length ? '<ul class="cp-w">' + Object.keys(I.unk).map(function (k) { return '<li>No club ' + (S.slg === 'all' ? 'in any league' : 'in ' + E(CLG[S.slg].name)) + ' is called “' + E(k) + '”. Its ' + I.unk[k] + (I.unk[k] === 1 ? ' player is' : ' players are') + ' left out. Rename the sheet to the club’s name and upload again.</li>'; }).join('') + '</ul>' : '') +
      '<div class="cp-f"><button class="btn red" data-cp="impok"' + (I.n ? '' : ' disabled') + '>Add ' + I.n + (I.n === 1 ? ' player' : ' players') + '</button><button class="btn line" data-cp="impno">Cancel</button><span>They are registered straight away.</span></div></div>';
    var fmt = '<div class="cp-fmt"><div><b>What the file should look like</b><p><b>One sheet for each club</b>, the sheet named after the club. Columns: <code>full_name</code> <code>kit_number</code> <code>position</code> <code>dob</code> <code>mobile</code>.</p><p><b>Or one sheet</b> with a <code>team</code> column. Only <code>full_name</code> is needed. Players already in a squad are left out, so the same file can be uploaded again.' + (!open && S.slg === 'all' ? ' A club that plays in more than one league: choose the league above first.' : '') + '</p></div><div class="cp-fb"><button class="btn line sm" data-cp="tpl">Download the Excel template</button><button class="btn line sm" data-cp="exp">Export ' + (open ? 'this squad' : S.slg === 'all' ? 'all players' : 'this league’s players') + ' (.csv)</button></div></div>';
    S.as = 'office'; var who = '';   // only FAS adds players (Hafiz, 9 Dec): the club-login switch is gone
    if (!open) {
      var card = function (lg, k) { var L = cmSqOf(lg, k), p2 = L.filter(function (p) { return p.st === 'pending'; }).length, cr = CLG[lg].crest; return '<button data-cp="sq:' + lg + '|' + k + '"' + (cr ? ' class="cr"' : '') + '>' + (cr ? '<img src="' + cr + k + '.png" alt="" loading="lazy">' : '') + '<b>' + E(CLG[lg].clubs[k]) + '</b><span>' + (L.length ? L.length + (L.length === 1 ? ' player' : ' players') : 'No squad list yet') + '</span>' + (p2 ? '<i class="tag new">' + p2 + ' to approve</i>' : '') + '</button>'; };
      return stats + '<section class="g pad">' + head('Clubs and academies', 'Every club in the leagues FAS runs. Open a club to see and manage its registered players.', '<input class="in" data-cpi="q" placeholder="Find a club" aria-label="Find a club" style="width:220px">') +
        '<div class="fx-bar"><div class="tabs sm">' + [['all', 'All leagues']].concat(CLK.map(function (k) { return [k, CLG[k].short]; })).map(function (t) { return '<button class="tab' + (S.slg === t[0] ? ' on' : '') + '" data-cp="slg:' + t[0] + '">' + E(t[1]) + '<span>' + (t[0] === 'all' ? nc : Object.keys(CLG[t[0]].clubs).length) + '</span></button>'; }).join('') + '</div>' + who + '</div>' +
        (prev || '<div class="cp-up">' + drop + fmt + '</div>') +
        LG.map(function (lg) { return '<div class="cl-g"><h3>' + E(CLG[lg].name) + ' <small>' + Object.keys(CLG[lg].clubs).length + ' clubs</small></h3><div class="cp-cl">' + cmByName(lg).map(function (k) { return card(lg, k); }).join('') + '</div></div>'; }).join('') +
        '<p class="cp-n"><span>Clubs as fas.org.sg lists them for the 2026/27 season. Only the FAS office adds and updates players. Scorers in a referee’s report are checked against these lists. Dates of birth and mobile numbers stay in the dashboard and never show on the website or the app. Academies join this list once FAS supplies its accredited academies.</span></p></section>'; }
    var lg = open[0], code = open[1], C = CLG[lg];
    var all = cmSqOf(lg, code), cnt = function (f) { return all.filter(function (p) { return f === 'all' || (f === 'ok' ? cmOk(p) : p.st === f); }).length; }, L = all.filter(function (p) { return S.st === 'all' || (S.st === 'ok' ? cmOk(p) : p.st === S.st); }).sort(function (a, b) { return (+a.num || 999) - (+b.num || 999) || (a.name < b.name ? -1 : 1); });
    var seen = {}, dups = []; all.filter(function (p) { return p.st !== 'no' && p.num; }).forEach(function (p) { if (seen[p.num]) { if (dups.indexOf(p.num) < 0) dups.push(p.num); } seen[p.num] = 1; });
    var row = function (p) { if (S.ed === p.id) return '<tr class="ed"><td><input class="in m" id="cmEn" maxlength="3" value="' + E(p.num) + '"></td><td><input class="in" id="cmEname" value="' + E(p.name) + '"></td><td><select class="in" id="cmEp"><option value="">Not given</option>' + CMPOS.map(function (x) { return '<option' + (p.pos === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></td><td><input class="in" type="date" id="cmEd" value="' + E(p.dob || '') + '"></td><td><input class="in" id="cmEm" inputmode="tel" value="' + E(p.mob || '') + '"></td><td></td><td class="r"><button class="btn sm" data-cp="psave:' + p.id + '">Save</button> <button class="btn line sm" data-cp="pedit:">Cancel</button></td></tr>';
      var age = cmAge(p.dob); return '<tr><td>' + (E(p.num) || '–') + (p.num && dups.indexOf(p.num) >= 0 && p.st !== 'no' ? ' <i class="cp-dup" title="Two players have this number">!</i>' : '') + '</td><td><b>' + E(p.name) + '</b></td><td>' + (E(p.pos) || '–') + '</td><td>' + (p.dob ? cmDobS(p.dob) + (age !== '' ? ' <small>(' + age + ')</small>' : '') : '–') + '</td><td>' + (E(p.mob) || '–') + '</td><td><span class="tag ' + (STC[p.st] || 'offer') + '">' + (STL[p.st] || STL.ok) + '</span></td><td class="r">' + (cmOk(p) ? '' : '<button class="btn sm" data-cp="pok:' + p.id + '">Approve</button> ') + '<button class="lk" data-cp="pedit:' + p.id + '">Edit</button> ' + (p.st === 'no' ? '' : '<button class="lk" data-cp="pno:' + p.id + '">Reject</button> ') + '<button class="lk d" data-cp="prm:' + p.id + '">Delete</button></td></tr>'; };
    return '<section class="g pad">' + head(E(C.clubs[code]), E(C.name) + ' · 2026/27 season · ' + all.length + (all.length === 1 ? ' player' : ' players'), '') +
      '<div class="fx-bar"><button class="btn line sm" data-cp="sq:">All clubs</button>' + who + '</div>' +
      '<div class="fx-bar"><div class="tabs sm">' + [['all', 'All'], ['ok', 'Registered'], ['pending', 'Waiting'], ['no', 'Not approved']].map(function (f) { return '<button class="tab' + (S.st === f[0] ? ' on' : '') + '" data-cp="st:' + f[0] + '">' + f[1] + '<span>' + cnt(f[0]) + '</span></button>'; }).join('') + '</div>' + (all.some(function (p) { return p.st === 'pending'; }) ? '<button class="btn sm" data-cp="pall">Approve all waiting</button>' : '') + '</div>' +
      (dups.length ? '<ul class="cp-w"><li>Shirt ' + (dups.length === 1 ? 'number ' : 'numbers ') + dups.map(E).join(', ') + (dups.length === 1 ? ' is' : ' are') + ' used by more than one player.</li></ul>' : '') +
      (L.length ? '<table class="cp-t sq"><thead><tr><th>No.</th><th>Player</th><th>Position</th><th>Born</th><th>Mobile</th><th>Status</th><th></th></tr></thead><tbody>' + L.map(row).join('') + '</tbody></table>' : '<p class="cp-n"><span>' + (all.length ? 'Nobody under this filter.' : 'No squad list yet. Upload the club’s list, or add players below.') + '</span></p>') +
      '<div class="cp-add"><input class="in m" id="cmNum" placeholder="No." maxlength="3" inputmode="numeric"><input class="in" id="cmName" placeholder="Player’s full name"><select class="in" id="cmPos"><option>Goalkeeper</option><option>Defender</option><option selected>Midfielder</option><option>Forward</option></select><input class="in" type="date" id="cmDobI" title="Date of birth"><input class="in" id="cmMob" placeholder="Mobile" inputmode="tel"><button class="btn" data-cp="padd">Add player</button></div>' +
      (prev || '<div class="cp-up">' + drop + fmt + '</div>') +
      '<details class="cp-ps"><summary>Or paste a list, one player a line</summary><textarea class="in" rows="5" id="cmList" placeholder="1 [PLAYER] GK&#10;4 [PLAYER] DF&#10;10 [PLAYER] MF"></textarea><p class="cp-n"><button class="btn line sm" data-cp="plist">Add the list</button><span>Players are registered straight away.</span></p></details></section>';
  }
  var cmSave = function (fn, key) { var all = cmSq(), k = key || A.cm.sq, L = Array.isArray(all[k]) ? all[k] : []; all[k] = fn(L) || L; set('fas-club-squads', all); };
  var cmNew = function (num, name, pos, dob, mob) { return { id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), num: String(num || '').replace(/\D/g, '').slice(0, 3), name: String(name).replace(/\s+/g, ' ').trim().slice(0, 60), pos: pos || '', dob: dob || '', mob: String(mob || '').replace(/[^\d+ ]/g, '').trim().slice(0, 16), st: A.cm.as === 'club' ? 'pending' : 'ok' }; };
  var cmField = function (el) { var S = A.cm, d = el.dataset.cpi, i = d.indexOf(':'), k = i < 0 ? d : d.slice(0, i), n = +d.slice(i + 1), D = S.d;
    if (k === 'club') { S.club = el.value; S.open = null; return true; }
    if (k === 'q') { var qv = el.value.toLowerCase().trim(); Array.prototype.forEach.call(document.querySelectorAll('.cp-cl button'), function (b) { b.hidden = !!qv && b.querySelector('b').textContent.toLowerCase().indexOf(qv) < 0; }); Array.prototype.forEach.call(document.querySelectorAll('.cl-g'), function (g) { g.hidden = !g.querySelector('.cp-cl button:not([hidden])'); }); return false; }
    if (!D) return false;
    if (k === 'hs' || k === 'as') { var v = el.value.replace(/\D/g, ''); D[k] = v === '' ? null : +v; var ck = $('.cp-ckw'); if (ck) ck.innerHTML = cmChk(D); }
    else if (k === 'rep') S.rep = el.value;
    else if (k === 'mom') D.mom = el.value.slice(0, 60);
    else if (k === 'yt') D.yt = el.value.slice(0, 120);
    else if (D.ev[n]) { if (k === 'n') D.ev[n][2] = el.value; if (k === 'm') D.ev[n][3] = el.value.replace(/[^\d+]/g, ''); if (k === 'o') { D.ev[n][4] = el.checked ? 1 : 0; return true; } }
    return false; };
  document.addEventListener('input', function (e) { if (e.target.dataset && e.target.dataset.cpi && e.target.tagName !== 'SELECT' && e.target.type !== 'checkbox') cmField(e.target); });
  document.addEventListener('change', function (e) { var t = e.target;
    if (t.id === 'cmFile') { cmFile(t.files[0]); return; }
    if (t.id === 'cmPhoto' && t.files[0] && A.cm.d) { var img = new Image(), u = URL.createObjectURL(t.files[0]); img.onload = function () { var k = Math.min(1, 1000 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); A.cm.d.photo = c.toDataURL('image/jpeg', .7); URL.revokeObjectURL(u); render(); toast('Photo added. It is kept with the result when you save.'); }; img.onerror = function () { toast('That photo could not be opened.'); }; img.src = u; return; }
    if (t.dataset && t.dataset.cpi && cmField(t)) render(); });
  document.addEventListener('dragover', function (e) { var z = e.target.closest && e.target.closest('#cmDrop'); if (z) { e.preventDefault(); z.classList.add('ov'); } });
  document.addEventListener('dragleave', function (e) { var z = e.target.closest && e.target.closest('#cmDrop'); if (z) z.classList.remove('ov'); });
  document.addEventListener('drop', function (e) { var z = e.target.closest && e.target.closest('#cmDrop'); if (z) { e.preventDefault(); cmFile(e.dataTransfer.files[0]); } });
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-cp]'); if (!t || t.disabled) return; var S = A.cm, d = t.dataset.cp, i = d.indexOf(':'), k = i < 0 ? d : d.slice(0, i), v = i < 0 ? '' : d.slice(i + 1), C = TOP.lgs[S.lg], msg;
    var g = S.open && C.games.filter(function (x) { return TOP.resKey(S.lg, x) === S.open; })[0];
    if (k === 'go') { var a0 = v.split('~'), g0; S.ov = false; S.lg = a0[0]; C = TOP.lgs[S.lg]; S.tab = 'scores'; S.club = ''; S.open = null; g0 = C.games.filter(function (y) { return TOP.resKey(S.lg, y) === a0[1]; })[0]; S.f = !g0 ? null : g0.s ? 'res' : g0.d < cmToday() ? 'miss' : 'up'; k = 'open'; v = a0[1]; g = null; }
    if (k === 'lg') { S.ov = false; S.lg = v; S.open = null; S.club = ''; S.f = null; S.tab = 'scores'; }
    else if (k === 'ov') { S.ov = true; S.open = null; }
    else if (k === 'gosq') { S.slg = S.lg; S.sq = ''; S.imp = null; location.hash = 'clubs'; return; }
    else if (k === 'slg') { S.slg = v; S.imp = null; }
    else if (k === 'tab') { S.tab = v; S.open = null; }
    else if (k === 'f') { S.f = v; S.open = null; S.tab = 'scores'; }
    else if (k === 'open') { if (S.open === v) S.open = null; else { S.open = v; var x = C.games.filter(function (y) { return TOP.resKey(S.lg, y) === v; })[0], r0 = get('fas-results', {})[v] || {}; S.rep = ''; S.d = { hs: x.s ? x.s[0] : null, as: x.s ? x.s[1] : null, ev: (x.ev || []).map(function (z) { return z.slice(); }), warn: [], mom: r0.mom || '', yt: r0.yt ? 'https://youtu.be/' + r0.yt : '', photo: r0.photo || '' }; } }
    else if (k === 'close') S.open = null;
    else if (k === 'read' && g) { if (S.rep.trim().length < 5) msg = S.d.photo ? 'This mock reads typed text only. Type or paste the report beside the photo.' : 'Paste the referee’s report first.'; else { var r = cmRead(S.rep, C, g); S.d.hs = r.hs; S.d.as = r.as; S.d.ev = r.ev; S.d.warn = r.warn; msg = 'Read: ' + (r.hs == null ? 'no score' : r.hs + '–' + r.as) + ', ' + r.ev.length + (r.ev.length === 1 ? ' entry' : ' entries') + '. Check it, then save.'; } }
    else if (k === 'evadd') { var a = v.split(':'); S.d.ev.push([a[0] || 'goal', a[1] || 'home', '', '', 0]); }
    else if (k === 'evrm') S.d.ev.splice(+v, 1);
    else if (k === 'phrm') S.d.photo = '';
    else if (k === 'save' && g) { if (S.d.hs == null || S.d.as == null) msg = 'Type both scores first.'; else { var R = get('fas-results', {}), one = { s: [S.d.hs, S.d.as], ev: S.d.ev.filter(function (z) { return String(z[2]).trim(); }), at: Date.now(), by: (window.FASWHO || {}).name || '' }; if (S.d.mom && S.d.mom.trim()) one.mom = S.d.mom.trim(); if (cmYt(S.d.yt)) one.yt = cmYt(S.d.yt); if (S.d.photo) one.photo = S.d.photo;
        R[S.open] = one; set('fas-results', R); if (!get('fas-results', {})[S.open]) { delete one.photo; R[S.open] = one; set('fas-results', R); } TOP.applyResults(); msg = C.clubs[g.h] + ' ' + S.d.hs + '–' + S.d.as + ' ' + C.clubs[g.a] + ' saved. It is on the website and the table is updated.'; S.open = null; } }
    else if (k === 'clear') { var R2 = get('fas-results', {}); delete R2[S.open]; set('fas-results', R2); TOP.applyResults(); S.open = null; msg = 'Result removed.'; }
    else if (k === 'sq') { S.sq = v; S.st = 'all'; S.ed = ''; S.imp = null; }
    else if (k === 'as') S.as = v;
    else if (k === 'st') S.st = v;
    else if (k === 'tpl') { cmTemplate(); msg = 'Template downloaded.'; }
    else if (k === 'exp') { cmExport(); return; }
    else if (k === 'impno') S.imp = null;
    else if (k === 'impok' && S.imp) { var n = 0; S.imp.groups.forEach(function (gr) { cmSave(function (L) { gr.rows.forEach(function (p) { L.push(cmNew(p.num, p.name, p.pos, p.dob, p.mob)); n++; }); }, gr.lg + '|' + gr.club); }); msg = n + (n === 1 ? ' player' : ' players') + (S.as === 'club' ? ' sent for approval.' : ' registered.'); S.imp = null; }
    else if (k === 'padd') { var nm = ($('#cmName') || {}).value || ''; if (nm.trim().length < 2) msg = 'Type the player’s name.'; else { var nu = $('#cmNum').value, po = $('#cmPos').value, db = $('#cmDobI').value, mb = $('#cmMob').value; cmSave(function (L) { L.push(cmNew(nu, nm, po, db, mb)); }); msg = S.as === 'club' ? nm.trim() + ' sent for approval.' : nm.trim() + ' registered.'; } }
    else if (k === 'plist') { var n2 = 0, rows = (($('#cmList') || {}).value || '').split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean);
      cmSave(function (L) { rows.forEach(function (x) { var m = x.match(/^#?(\d{1,3})?[\s.)-]*(.*?)[\s,;-]*\b(gk|df|mf|fw|goalkeeper|defender|midfielder|forward|striker)?\.?$/i); if (!m || m[2].trim().length < 2) return; L.push(cmNew(m[1], m[2].replace(/[,;]+$/, ''), PM[(m[3] || 'mf').toLowerCase()])); n2++; }); });
      msg = n2 ? n2 + (n2 === 1 ? ' player' : ' players') + (S.as === 'club' ? ' sent for approval.' : ' registered.') : 'Nothing to add. One player a line, for example: 10 Name MF'; }
    else if (k === 'pok') { cmSave(function (L) { L.forEach(function (p) { if (p.id === v) p.st = 'ok'; }); }); msg = 'Approved.'; }
    else if (k === 'pall') { var n3 = 0; cmSave(function (L) { L.forEach(function (p) { if (p.st === 'pending') { p.st = 'ok'; n3++; } }); }); msg = n3 + ' approved.'; }
    else if (k === 'pno') { cmSave(function (L) { L.forEach(function (p) { if (p.id === v) p.st = 'no'; }); }); msg = 'Not approved. The club sees this on its squad page.'; }
    else if (k === 'pedit') S.ed = v;
    else if (k === 'psave') { var en = ($('#cmEname') || {}).value || ''; if (en.trim().length < 2) msg = 'The player needs a name.'; else { cmSave(function (L) { L.forEach(function (p) { if (p.id === v) { p.name = en.replace(/\s+/g, ' ').trim().slice(0, 60); p.num = $('#cmEn').value.replace(/\D/g, '').slice(0, 3); p.pos = $('#cmEp').value; p.dob = $('#cmEd').value; p.mob = $('#cmEm').value.replace(/[^\d+ ]/g, '').trim().slice(0, 16); } }); }); S.ed = ''; msg = 'Saved.'; } }
    else if (k === 'prm') { cmSave(function (L) { return L.filter(function (p) { return p.id !== v; }); }); msg = 'Deleted.'; }
    render(); if (msg) toast(msg);
  });

  // FA Cup (Hafiz, 8 Dec): who comes in at which round, and the draw. "2026 as it ran" is FAS's fixtures page grouped by weekend;
  // FAS's page gives no round names, so the names here are ours. The simulator keeps its own draw in this browser ('fas-cup').
  var CUD = { '2026-08-22': 0, '2026-08-23': 0, '2026-08-30': 1, '2026-09-05': 2, '2026-09-06': 2, '2026-09-13': 3, '2026-10-04': 4, '2026-12-06': 5 };
  var CUO = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth'], CUM = ['sfl1', 'sfl2', 'iwl'], CUS = { sfl1: 'SFL 1', sfl2: 'SFL 2', iwl: 'IWL' };
  A.cu = { mode: 'ran', rd: 0, fresh: -1 };
  var cuN = function (s) { return String(s).toLowerCase().replace(/[’']/g, '').replace(/\b(fc|sc)\b/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim(); };
  var cuLg = (function () { var m = {}; CUM.forEach(function (k) { if (CLG[k]) Object.keys(CLG[k].clubs).forEach(function (c) { var n = cuN(CLG[k].clubs[c]); if (!m[n]) m[n] = k; }); }); return function (name) { return m[cuN(name)] || ''; }; })();
  var cuTag = function (name) { var l = cuLg(name); return l ? '<i class="cu-l" data-l="' + l + '">' + CUS[l] + '</i>' : ''; };
  var cuRd = function (i, n) { var e = n - 1 - i; return e === 0 ? 'Final' : e === 1 ? 'Semi-finals' : e === 2 ? 'Quarter-finals' : (CUO[i] || 'Round ' + (i + 1)) + ' round'; };
  function cuRan() {
    var C = TOP.lgs.facup, R = [[], [], [], [], [], []], ent = {};
    C.games.slice().sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : (a.t || '') < (b.t || '') ? -1 : 1; }).forEach(function (g) { var r = CUD[g.d]; if (r == null) return; R[r].push({ h: C.clubs[g.h] || g.h, a: C.clubs[g.a] || g.a, s: g.s, d: g.d, v: g.v, key: TOP.resKey('facup', g) }); });
    R.forEach(function (L, r) { var nx = {}; (R[r + 1] || []).forEach(function (t) { nx[t.h] = 1; nx[t.a] = 1; });
      L.forEach(function (t) { [t.h, t.a].forEach(function (n) { if (!(n in ent)) ent[n] = r; }); t.w = t.s && t.s[0] !== t.s[1] ? (t.s[0] > t.s[1] ? t.h : t.a) : nx[t.h] && !nx[t.a] ? t.h : nx[t.a] && !nx[t.h] ? t.a : ''; t.pk = !!(t.s && t.s[0] === t.s[1]); }); });
    var sw = {}; R[4].forEach(function (t) { if (t.w) sw[t.w] = 1; }); R[5].forEach(function (t) { t.third = !(sw[t.h] && sw[t.a]); }); R[5].sort(function (a, b) { return a.third - b.third; });
    return { ent: ent, ties: R };
  }
  var cuZ = function () { var Z = get('fas-cup', 0); if (!Z || typeof Z.ent !== 'object' || !Array.isArray(Z.ties)) Z = { ent: cuRan().ent, ties: [], sep: true }; return Z; };
  // the shape of the cup from the entries alone: who joins each round, how many come through, how many ties
  function cuPlan(ent) { var names = Object.keys(ent), mx = names.reduce(function (m, n) { return Math.max(m, ent[n]); }, 0), out = [], carry = 0, r;
    for (r = 0; r < 12; r++) { var ins = names.filter(function (n) { return ent[n] === r; }).sort(), n = carry + ins.length; if (r > mx && n <= 1) break; out.push({ ins: ins, carry: carry, n: n, ties: Math.floor(n / 2), bye: n % 2 }); carry = Math.ceil(n / 2); }
    return out; }
  var cuMix = function (L) { L = L.slice(); for (var i = L.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = L[i]; L[i] = L[j]; L[j] = x; } return L; };
  var cuWin = function (L) { return (L || []).filter(function (t) { return !t.third; }).map(function (t) { return t.w; }); };
  function cuDraw(Z, r) { var P = cuPlan(Z.ent), p = P[r], prev = r ? cuWin(Z.ties[r - 1]) : [], T = [], pair = function (L) { for (var i = 0; i + 1 < L.length; i += 2) T.push({ h: L[i], a: L[i + 1], w: '' }); return L.length % 2 ? L[L.length - 1] : ''; }, left;
    if (r === P.length - 1 && p.n === 2 && !p.ins.length) { var lo = (Z.ties[r - 1] || []).map(function (t) { return t.w === t.h ? t.a : t.h; }).filter(Boolean); pair(cuMix(prev)); if (lo.length === 2) T.push({ h: lo[0], a: lo[1], w: '', third: true }); }
    else if (Z.sep !== false && p.ins.length && prev.length) { var a = cuMix(p.ins), b = cuMix(prev), k = Math.min(a.length, b.length), i; for (i = 0; i < k; i++) T.push({ h: a[i], a: b[i], w: '' }); left = pair(a.slice(k).concat(b.slice(k))); }
    else left = pair(cuMix(prev.concat(p.ins)));
    if (left) T.push({ h: left, a: '', w: left });
    Z.ties = Z.ties.slice(0, r); Z.ties[r] = T; return Z; }
  function cupPage() {
    var S = A.cu, ran = S.mode === 'ran', M = ran ? cuRan() : cuZ(), P = cuPlan(M.ent), names = Object.keys(M.ent), nR = P.length, today = cmToday();
    if (S.rd >= nR) S.rd = Math.max(0, nR - 1);
    var by = {}; names.forEach(function (n) { var l = cuLg(n) || 'x'; by[l] = (by[l] || 0) + 1; });
    var mix = CUM.filter(function (k) { return by[k]; }).map(function (k) { return by[k] + ' ' + CUS[k]; }).concat(by.x ? [by.x + ' other'] : []).join(' · ');
    var fin = ran ? M.ties[5].filter(function (t) { return !t.third; })[0] : (M.ties[nR - 1] || []).filter(function (t) { return !t.third; })[0], drawn = M.ties.filter(function (L) { return L && L.length; }).length;
    var games = P.reduce(function (m, p) { return m + p.ties; }, 0) + (nR > 1 && P[nR - 1].n === 2 && P[nR - 2].ties === 2 ? 1 : 0);
    var stats = '<div class="stats"><div class="st g" data-s="f"><small>Clubs entered</small><b>' + names.length + '</b><span>' + (mix || 'none yet') + '</span></div><div class="st g" data-s="f"><small>Rounds</small><b>' + nR + '</b><span>' + games + ' matches' + (games > P.reduce(function (m, p) { return m + p.ties; }, 0) ? ', with the third-place match' : '') + '</span></div><div class="st g" data-s="f"><small>' + (ran ? 'Results in' : 'Rounds drawn') + '</small><b>' + (ran ? TOP.lgs.facup.games.filter(function (g) { return g.s; }).length : drawn) + '</b><span>of ' + (ran ? TOP.lgs.facup.games.length + ' matches' : nR + ' rounds') + '</span></div><div class="st g" data-s="f"><small>' + (fin && fin.w ? 'Winners' : 'Final') + '</small><b class="cu-w">' + (fin && fin.w ? E(fin.w) : fin ? E(fin.h) + ' v ' + E(fin.a) : 'Not drawn') + '</b><span>' + (fin && fin.w ? (ran ? '2026 FA Cup' : 'in this simulation') : fin && ran ? (fin.d < today ? 'played ' + cmDay(fin.d) + ', result owed' : cmDay(fin.d)) : fin ? 'click the winner' : 'draw the rounds first') + '</span></div></div>';
    var modes = '<div class="fx-bar"><div class="tabs"><button class="tab' + (ran ? ' on' : '') + '" data-cu="mode:ran">2026 as it ran</button><button class="tab' + (ran ? '' : ' on') + '" data-cu="mode:sim">Simulate the draw</button></div>' + (ran ? '' : '<span class="cu-r"><button class="btn line sm" data-cu="reset">Start again from 2026’s entries</button><button class="btn line sm" data-cu="empty">Clear every club</button></span>') + '</div>';
    // entries: a column for each round a club can come in at
    var cols = Math.max(3, P.filter(function (p, i) { return p.ins.length; }).length ? names.reduce(function (m, n) { return Math.max(m, M.ent[n] + 1); }, 0) : 0), ec = '', i;
    for (i = 0; i < (ran ? Math.min(cols, 3) : cols); i++) { var L = names.filter(function (n) { return M.ent[n] === i; }).sort();
      ec += '<div class="cu-c"><h3>Comes in at the ' + cuRd(i, Math.max(nR, 4)).toLowerCase() + '<small>' + L.length + (L.length === 1 ? ' club' : ' clubs') + '</small></h3><div class="cu-chips">' + (L.length ? L.map(function (n) { return '<span class="cu-ch">' + cuTag(n) + '<b>' + E(n) + '</b>' + (ran ? '' : '<button data-cu="mv:' + (i - 1) + ':' + E(n) + '" title="Move a round earlier"' + (i ? '' : ' disabled') + '>‹</button><button data-cu="mv:' + (i + 1) + ':' + E(n) + '" title="Move a round later"' + (i < cols - 1 ? '' : ' disabled') + '>›</button><button data-cu="rm:' + E(n) + '" title="Take out of the cup">×</button>') + '</span>'; }).join('') : '<p class="cu-no">No club comes in at this round.</p>') + '</div></div>'; }
    var free = CUM.map(function (k) { var o = Object.keys(CLG[k].clubs).map(function (c) { return CLG[k].clubs[c]; }).filter(function (n) { return !names.some(function (x) { return cuN(x) === cuN(n); }); }).sort(); return o.length ? '<optgroup label="' + E(CLG[k].name) + '">' + o.map(function (n) { return '<option>' + E(n) + '</option>'; }).join('') + '</optgroup>' : ''; }).join('');
    var add = ran ? '' : '<div class="cu-add"><select class="in" id="cuPick"><option value="">Choose a club</option>' + free + '</select><input class="in" id="cuName" placeholder="or type a club’s name" maxlength="50"><select class="in" id="cuAt">' + [0, 1, 2, 3].slice(0, Math.max(3, cols)).map(function (r) { return '<option value="' + r + '">' + cuRd(r, 7) + '</option>'; }).join('') + '</select><button class="btn" data-cu="add">Add to the cup</button><button class="btn line" data-cu="addlg">Add a whole league</button></div>';
    var sums = '<ol class="cu-sum">' + P.map(function (p, r) { return '<li' + (p.bye ? ' class="odd"' : '') + '><b>' + cuRd(r, nR) + '</b><span>' + (r ? p.carry + (p.carry === 1 ? ' winner' : ' winners') + (p.ins.length ? ' + ' + p.ins.length + ' joining' : '') + ' = ' : '') + p.n + ' clubs</span><span>' + p.ties + (p.ties === 1 ? ' tie' : ' ties') + (r === nR - 1 && games > P.reduce(function (m, q) { return m + q.ties; }, 0) ? ' + third place' : '') + (p.bye ? ' · 1 bye' : '') + '</span></li>'; }).join('') + '</ol>';
    var entries = '<section class="g pad">' + head('Who comes in, and when', ran ? 'Read from the fixtures FAS published: the round a club first played in. The holders, Warwick Knights FC, did not play on the first weekend. The eight SFL 1 clubs came in a round later and each met a club that had come through.' : 'Move a club a round earlier or later, take it out, or add one. Changing who is in clears the draw below.') + '<div class="cu-ent" style="--n:' + (ran ? Math.min(cols, 3) : cols) + '">' + ec + '</div>' + add + (names.length > 1 ? sums : '') + '</section>';
    // the draw, round by round
    var tabs = '<div class="fx-bar"><div class="tabs sm">' + P.map(function (p, r) { var T = M.ties[r], st = !T || !T.length ? '' : T.every(function (t) { return t.w; }) ? '✓' : String(T.length); return '<button class="tab' + (S.rd === r ? ' on' : '') + '" data-cu="rd:' + r + '">' + cuRd(r, nR) + (st ? '<span>' + st + '</span>' : '') + '</button>'; }).join('') + '</div>' + (ran ? '' : '<label class="cu-sep"><input type="checkbox" data-cu="sep"' + (M.sep !== false ? ' checked' : '') + '>Clubs joining a round are kept apart and drawn first, as in 2026</label>') + '</div>';
    var r = S.rd, p = P[r], T = M.ties[r] || [], prevDone = !r || ((M.ties[r - 1] || []).length && M.ties[r - 1].every(function (t) { return t.w; })), body = '';
    if (!p) body = '<p class="cp-n"><span>Add at least two clubs to make a cup.</span></p>';
    else if (ran) body = '<div class="cu-ts">' + T.map(function (t, j) { var own = t.s, sc = own ? '<span class="cu-s">' + t.s[0] + '–' + t.s[1] + '</span>' : '<span class="cu-s v">v</span>';
      return '<div class="cu-t"><span class="cu-n">' + (t.third ? '3rd' : r === nR - 1 ? 'Final' : j + 1) + '</span><span class="cu-h' + (t.w === t.h ? ' w' : '') + '">' + cuTag(t.h) + E(t.h) + '</span>' + sc + '<span class="cu-a' + (t.w === t.a ? ' w' : '') + '">' + E(t.a) + cuTag(t.a) + '</span><span class="cu-m">' + cmDay(t.d) + (t.v ? ' · ' + E(t.v) : '') + (t.pk && t.w ? '<b>' + E(t.w) + ' went through. FAS’s page gives no shoot-out score.</b>' : '') + (!t.s && t.d < today ? '<b class="late">Result owed</b>' : '') + '</span><span class="cu-x">' + (!t.s ? '<button class="btn sm" data-cu="res:' + E(t.key) + '">Enter result</button>' : '') + '</span></div>'; }).join('') + '</div>';
    else { var prev = r ? cuWin(M.ties[r - 1]) : [], hat = (prevDone ? prev : []).concat(p.ins), wait = r && !prevDone;
      body = (T.length ? '<div class="cu-ts' + (S.fresh === r ? ' fresh' : '') + '">' + T.map(function (t, j) { return t.a ? '<div class="cu-t sim" style="--i:' + j + '"><span class="cu-n">' + (t.third ? '3rd' : r === nR - 1 ? 'Final' : j + 1) + '</span><button class="cu-h' + (t.w === t.h ? ' w' : '') + '" data-cu="w:' + j + ':h">' + cuTag(t.h) + E(t.h) + '</button><span class="cu-s v">v</span><button class="cu-a' + (t.w === t.a ? ' w' : '') + '" data-cu="w:' + j + ':a">' + E(t.a) + cuTag(t.a) + '</button><span class="cu-m">' + (t.w ? '<b class="ok">' + E(t.w) + (t.third ? ' take third place' : r === nR - 1 ? ' win the cup' : ' go through') + '</b>' : 'Click the club that wins') + '</span><span class="cu-x"></span></div>' : '<div class="cu-t sim" style="--i:' + j + '"><span class="cu-n">' + (j + 1) + '</span><span class="cu-h w">' + cuTag(t.h) + E(t.h) + '</span><span class="cu-s v">bye</span><span class="cu-a"></span><span class="cu-m"><b class="ok">Goes through without playing</b></span><span class="cu-x"></span></div>'; }).join('') + '</div>' :
        '<div class="cu-hat"><b>' + (wait ? 'Waiting for the ' + cuRd(r - 1, nR).toLowerCase() : 'In the hat: ' + hat.length + ' clubs') + '</b><p>' + (wait ? 'Every tie in the ' + cuRd(r - 1, nR).toLowerCase() + ' needs a winner before this round can be drawn.' + (p.ins.length ? ' Joining here: ' + p.ins.map(E).join(', ') + '.' : '') : (r ? prev.length + ' came through' + (p.ins.length ? ', ' + p.ins.length + ' join here' : '') + '. ' : '') + (r === nR - 1 && p.n === 2 ? 'The two semi-final winners meet. The two losers play for third place.' : p.ins.length && prev.length && M.sep !== false ? 'Each club joining here is drawn against a club that came through.' : 'Every club goes in one pot.')) + '</p>' + (wait ? '' : '<div class="cu-chips">' + hat.sort().map(function (n) { return '<span class="cu-ch' + (p.ins.indexOf(n) >= 0 && r ? ' in' : '') + '">' + cuTag(n) + '<b>' + E(n) + '</b></span>'; }).join('') + '</div>') + '</div>') +
        '<div class="cp-f"><button class="btn red" data-cu="draw"' + (wait || p.n < 2 ? ' disabled' : '') + '>' + (T.length ? 'Draw this round again' : 'Draw the ' + cuRd(r, nR).toLowerCase()) + '</button>' + (T.length && T.some(function (t) { return !t.w; }) ? '<button class="btn line" data-cu="rand">Pick winners at random (to test)</button>' : '') + (T.length && r < nR - 1 && T.every(function (t) { return t.w; }) ? '<button class="btn" data-cu="rd:' + (r + 1) + '">On to the ' + cuRd(r + 1, nR).toLowerCase() + '</button>' : '') + '<span>' + (T.length ? 'A simulation. Nothing here goes to the website or the app.' : 'The draw is random each time.') + '</span></div>'; }
    var draw = '<section class="g pad">' + head(ran ? 'The 2026 FA Cup, round by round' : 'The draw', ran ? 'Fixtures and results as FAS published them, grouped by weekend. FAS’s page does not name the rounds, so the round names are ours.' : 'Draw a round, click the winner of each tie, then draw the next. In the live system a confirmed draw becomes that round’s fixtures in Competitions and the clubs are told; that step is not built in this mock.') + tabs + body + '</section>';
    S.fresh = -1;
    return stats + '<section class="g pad cu-top">' + modes + '</section>' + entries + draw;
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-cu]'); if (!t || t.disabled) return; var S = A.cu, d = t.dataset.cu, i = d.indexOf(':'), k = i < 0 ? d : d.slice(0, i), v = i < 0 ? '' : d.slice(i + 1), Z = cuZ(), msg, had = Z.ties.length, save = function (clr) { if (clr) Z.ties = []; set('fas-cup', Z); if (clr && had) msg = (msg ? msg + ' ' : '') + 'The draw was cleared, because who is in has changed.'; };
    if (k === 'mode') { S.mode = v; S.rd = 0; }
    else if (k === 'rd') S.rd = +v;
    else if (k === 'res') { A.cm.ov = false; A.cm.lg = 'facup'; A.cm.tab = 'scores'; A.cm.club = ''; A.cm.f = 'miss'; A.cm.open = null; location.hash = 'comps'; return; }
    else if (k === 'reset') { Z = { ent: cuRan().ent, ties: [], sep: true }; set('fas-cup', Z); S.rd = 0; msg = 'Back to the 39 clubs of 2026, with nothing drawn.'; }
    else if (k === 'empty') { Z.ent = {}; save(true); S.rd = 0; msg = 'Every club is out. Add the clubs for this cup.'; }
    else if (k === 'sep') { Z.sep = !!t.checked; set('fas-cup', Z); }
    else if (k === 'mv') { var j = v.indexOf(':'), to = +v.slice(0, j), n = v.slice(j + 1); if (n in Z.ent && to >= 0) { Z.ent[n] = to; msg = n + ' now comes in at the ' + cuRd(to, 7).toLowerCase() + '.'; save(true); } }
    else if (k === 'rm') { delete Z.ent[v]; msg = v + ' is out of the cup.'; save(true); }
    else if (k === 'add') { var nm = (($('#cuName') || {}).value || '').replace(/\s+/g, ' ').trim().slice(0, 50) || ($('#cuPick') || {}).value || '', at = +(($('#cuAt') || {}).value || 0);
      if (nm.length < 2) msg = 'Choose a club or type its name first.'; else if (Object.keys(Z.ent).some(function (x) { return cuN(x) === cuN(nm); })) msg = nm + ' is already in the cup.'; else { Z.ent[nm] = at; msg = nm + ' comes in at the ' + cuRd(at, 7).toLowerCase() + '.'; save(true); } }
    else if (k === 'addlg') { var pk = $('#cuPick'), og = pk && pk.selectedOptions[0] && pk.selectedOptions[0].parentNode, at2 = +(($('#cuAt') || {}).value || 0);
      if (!og || og.tagName !== 'OPTGROUP') msg = 'Choose any club from the league first. Every club of that league not yet in the cup is then added.'; else { var c = 0; [].forEach.call(og.children, function (o) { if (!(o.value in Z.ent)) { Z.ent[o.value] = at2; c++; } }); msg = c + ' clubs of the ' + og.label + ' come in at the ' + cuRd(at2, 7).toLowerCase() + '.'; save(true); } }
    else if (k === 'draw') { Z = cuDraw(Z, S.rd); set('fas-cup', Z); S.fresh = S.rd; msg = Z.ties[S.rd].length + (Z.ties[S.rd].length === 1 ? ' tie' : ' ties') + ' drawn.'; }
    else if (k === 'w') { var a = v.split(':'), tie = (Z.ties[S.rd] || [])[+a[0]]; if (tie) { var w = a[1] === 'h' ? tie.h : tie.a, later = Z.ties.length > S.rd + 1; if (tie.w !== w) { tie.w = w; Z.ties = Z.ties.slice(0, S.rd + 1); set('fas-cup', Z); if (later) msg = 'The later rounds were cleared, because a winner changed.'; } } }
    else if (k === 'rand') { (Z.ties[S.rd] || []).forEach(function (x) { if (!x.w) x.w = Math.random() < .5 ? x.h : x.a; }); Z.ties = Z.ties.slice(0, S.rd + 1); set('fas-cup', Z); msg = 'Winners picked at random, for testing only.'; }
    render(); if (msg) toast(msg);
  });

  var PAGES = { overview: ['Overview', overview], home: ['Homepage', function () { return homePage(); }], news: ['News', news], matches: ['Matches', function () { return matchesPage(); }], docs: ['Documents', docs], partners: ['Partners', partners], coaching: ['Coaching', function () { return people('coach'); }], referees: ['Referees', function () { return people('ref'); }], squads: ['Squads', squads], comps: ['Competitions', function () { return compsPage(); }], cup: ['FA Cup', function () { return cupPage(); }], clubs: ['Clubs and academies', function () { return clubsPage(); }], post: ['Socials', function () { return post(); }], rewards: ['Rewards', rewards], fans: ['Supporters', fans], tickets: ['Tickets', function () { return ticketsPage(); }], alerts: ['Alerts', function () { return alertsPage(); }], settings: ['Settings', function () { return settingsPage(); }] };

  // ---- sign-in and access (Hafiz, 8 Dec: as the SPL admin signs in; the access table as Flair's, seen by administrators only).
  // fas-staff = [{id, name, email, admin, mods: {group: 1}}]; fas-admin-who = the email signed in on this browser.
  // A mock: there is no password check until the database is in. The live system signs staff in against the database. ----
  var ACG = [['home', 'Homepage', ['home']], ['news', 'News and posts', ['news', 'post']], ['matches', 'Matches and tickets', ['matches', 'tickets']], ['alerts', 'Alerts', ['alerts']], ['squads', 'Squads', ['squads']], ['comps', 'Competitions', ['comps', 'cup', 'clubs']], ['coaching', 'Coaching', ['coaching']], ['referees', 'Referees', ['referees']], ['docs', 'Documents', ['docs']], ['partners', 'Partners', ['partners']], ['fans', 'Supporters and rewards', ['fans', 'rewards']]];
  var ACP = { all: ['Everything', ACG.map(function (g) { return g[0]; })], media: ['Media: homepage, news, alerts', ['home', 'news', 'alerts', 'partners']], comps: ['Competitions: scores, squads, referees', ['matches', 'comps', 'squads', 'referees']], coach: ['Coaching', ['coaching']], none: ['Nothing yet', []] };
  var staff = function () { var L = get('fas-staff', null); if (!Array.isArray(L) || !L.some(function (s) { return s && s.admin; })) { L = [{ id: 's1', name: 'Admin', email: 'admin@fas.org.sg', admin: 1, mods: {} }]; set('fas-staff', L); } return L; };
  var who = function () { var e = get('fas-admin-who', ''), L = staff(); return L.filter(function (s) { return s.email === e; })[0] || null; };
  var can = function (page) { var w = who(); if (!w) return false; if (w.admin || page === 'overview') return true; if (page === 'settings') return false; var g = ACG.filter(function (x) { return x[2].indexOf(page) >= 0; })[0]; return !!(g && w.mods && w.mods[g[0]]); };
  var siErr = '', siMail = '';
  function signIn() {
    document.body.dataset.look = A.look;
    $('#adm').innerHTML = '<div class="glow"></div><form class="si g" id="siF" novalidate><div class="si-b"><img src="assets/fas-crest.png" alt=""><span><b>Football Association of Singapore</b><small>Admin</small></span></div><h1>Sign in</h1>' +
      '<label><span>Email</span><input class="in" type="email" id="siE" autocomplete="username" value="' + E(siMail) + '"></label><label><span>Password</span><input class="in" type="password" id="siP" autocomplete="current-password"></label>' +
      (siErr ? '<p class="si-e">' + E(siErr) + '</p>' : '') + '<button class="btn red" type="submit">Sign in</button>' +
      '<p class="si-n">For Football Association of Singapore staff. Every change you save goes live on the website and the app.</p><p class="si-n d">Mock: sign in as admin@fas.org.sg with any password. Passwords are checked once the database is connected.</p></form><div class="toast" id="toast"></div>';
    var f = $(siMail ? '#siP' : '#siE'); if (f) f.focus();
  }
  document.addEventListener('submit', function (e) {
    if (e.target.id !== 'siF') return; e.preventDefault(); siMail = $('#siE').value.trim().toLowerCase(); var pw = $('#siP').value;
    var s = staff().filter(function (x) { return x.email === siMail; })[0];
    siErr = !siMail ? 'Type your email.' : !s ? 'That email has no access to this dashboard. Ask an administrator to add you.' : !pw ? 'Type your password.' : '';
    if (!siErr) { set('fas-admin-who', siMail); siMail = ''; if (!can(A.page)) A.page = 'overview'; }
    render();
  });
  function settingsPage() {
    var L = staff(), me = who();
    return '<section class="g pad">' + head('Sign-in and access', 'Who can sign in to this dashboard, and which modules each person sees. Only administrators see this page.') +
      '<div class="ac-w"><table class="ac"><thead><tr><th>Name</th>' + ACG.map(function (g) { return '<th>' + E(g[1]) + '</th>'; }).join('') + '<th></th></tr></thead><tbody>' +
      L.map(function (s) { return '<tr><td><b>' + E(s.name) + '</b><small>' + E(s.email) + '</small></td>' + ACG.map(function (g) { return '<td><input type="checkbox" data-ac="' + E(s.id) + ':' + g[0] + '"' + (s.admin || (s.mods && s.mods[g[0]]) ? ' checked' : '') + (s.admin ? ' disabled' : '') + ' aria-label="' + E(s.name + ': ' + g[1]) + '"></td>'; }).join('') +
        '<td class="r">' + (s.admin ? '<span class="ac-m">Manages access</span>' + (L.filter(function (x) { return x.admin; }).length > 1 && s.id !== me.id ? ' <button class="btn line sm" data-acx="unadmin:' + E(s.id) + '">Make staff</button>' : '') : '<button class="btn line sm" data-acx="admin:' + E(s.id) + '">Make admin</button> <button class="btn line sm" data-acx="rm:' + E(s.id) + '">Remove</button>') + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      '<div class="cp-add ac-add"><input class="in" id="acN" placeholder="Name"><input class="in" id="acE" type="email" placeholder="Email"><select class="in" id="acP">' + Object.keys(ACP).map(function (k) { return '<option value="' + k + '">' + E(ACP[k][0]) + '</option>'; }).join('') + '</select><button class="btn red" data-acx="add">Give access</button></div>' +
      '<p class="cp-n"><span>Everyone sees the Overview. A person without a tick does not see that module in the menu. To try it: give someone access, sign out, and sign in with their email.</span></p></section>';
  }
  document.addEventListener('change', function (e) { var d = e.target.dataset && e.target.dataset.ac; if (!d || !(who() || {}).admin) return; var p = d.split(':'), L = staff(); L.forEach(function (s) { if (s.id === p[0] && !s.admin) { s.mods = s.mods || {}; if (e.target.checked) s.mods[p[1]] = 1; else delete s.mods[p[1]]; } }); set('fas-staff', L); });
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-acx],[data-signout]'); if (!t) return; var msg;
    if ('signout' in t.dataset) { set('fas-admin-who', ''); siErr = ''; render(); return; }
    if (!(who() || {}).admin) return; var p = t.dataset.acx.split(':'), L = staff();
    if (p[0] === 'add') { var n = $('#acN').value.trim(), m = $('#acE').value.trim().toLowerCase(), pr = ACP[$('#acP').value];
      if (n.length < 2) msg = 'Type their name.'; else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)) msg = 'Type a full email address.'; else if (L.some(function (s) { return s.email === m; })) msg = 'That email already has access.';
      else { var mods = {}; pr[1].forEach(function (g) { mods[g] = 1; }); L.push({ id: 's' + Date.now().toString(36), name: n.slice(0, 60), email: m, admin: 0, mods: mods }); msg = n + ' can now sign in. In the live system they get an email to set a password.'; } }
    else if (p[0] === 'rm') { L = L.filter(function (s) { return s.id !== p[1] || s.admin; }); msg = 'Access removed.'; }
    else if (p[0] === 'admin') { L.forEach(function (s) { if (s.id === p[1]) s.admin = 1; }); msg = 'Now an administrator.'; }
    else if (p[0] === 'unadmin') { L.forEach(function (s) { if (s.id === p[1] && s.id !== who().id) { s.admin = 0; s.mods = s.mods || {}; ACG.forEach(function (g) { s.mods[g[0]] = 1; }); } }); msg = 'Now staff, with every module ticked.'; }
    set('fas-staff', L); render(); if (msg) toast(msg);
  });

  function render() {
    var ME = who(); window.FASWHO = ME; if (!ME) return signIn();
    if (!PAGES[A.page] || !can(A.page)) A.page = 'overview';
    document.body.dataset.look = A.look;
    var nw = apps().filter(function (a) { return a.status === 'new' && a.dept !== 'ref'; }).length, nr = apps().filter(function (a) { return a.status === 'new' && a.dept === 'ref'; }).length + get('fas-refreq', []).filter(function (r) { return r.status === 'new'; }).length, P = PAGES[A.page], y = scrollY;
    $('#adm').innerHTML = '<div class="glow"></div><aside class="side g"><div class="brand"><img src="assets/fas-crest.png" alt=""><span><b>FAS Admin</b><small>Football Association of Singapore</small></span></div><nav>' +
      NAV.map(function (g) { return [g[0], g[1].filter(can)]; }).filter(function (g) { return g[1].length; }).map(function (g) { return (g[0] ? '<div class="sec" data-s="' + secOf(g[1][0]) + '">' + g[0] + '</div>' : '') + g[1].map(function (k) { return '<button class="nv' + (A.page === k ? ' on' : '') + '" data-s="' + secOf(k) + '" data-page="' + k + '">' + icon(k) + '<span>' + PAGES[k][0] + '</span>' + (k === 'coaching' && nw ? '<b>' + nw + '</b>' : k === 'referees' && nr ? '<b>' + nr + '</b>' : PAGES[k][1] ? '' : '<i>Next</i>') + '</button>'; }).join(''); }).join('') +
      '</nav><div class="sfoot"><span class="sf-w"><b>' + E(ME.name) + '</b>' + (ME.admin ? ' · Administrator' : '') + '<button data-signout>Sign out</button></span>A mock by Stackform Studios. Data stays in this browser until the database is connected.<br><a href="home.html" target="_blank" rel="noopener">Open the website</a> · <a href="app/index.html" target="_blank" rel="noopener">Open the app</a></div></aside>' +
      '<div class="col"><header class="top g"><div class="tt"><b>' + P[0] + '</b><span>' + new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Singapore', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()).replace(',', '') + '</span></div><label class="srch"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.500"/><path d="M20 20l-4.200-4.200"/></svg><input id="srch" placeholder="Search applicants" value="' + E(A.q) + '"></label>' +
      '<button class="ib" data-look aria-label="Light or dark"><svg viewBox="0 0 24 24"><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600l1.400 1.400M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400"/><circle cx="12" cy="12" r="4"/></svg></button><a class="btn" href="apply.html" target="_blank">Course form</a><span class="me" title="Signed in as staff">F</span></header>' +
      '<main class="main">' + (P[1] ? P[1]() : soon(A.page)) + '</main></div><div class="toast" id="toast"></div>';
    scrollTo(0, y);
  }
  var tt, toast = function (m) { var t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('on'); }, 3800); };

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-page],[data-tab],[data-status],[data-app],[data-set],[data-sw],[data-course],[data-close],[data-csv],[data-clear],[data-look],[data-rq]'); if (!t || t === document.body || t === document.documentElement) return; var d = t.dataset, msg;
    if (d.rq) { var RQ = get('fas-refreq', []); RQ.forEach(function (r) { if (r.ref === d.rq) r.status = d.to; }); set('fas-refreq', RQ); msg = d.to === 'ok' ? 'Confirmed. In the live system the requester gets an email and the referees get the appointment.' : 'Declined. In the live system the requester gets an email.'; render(); toast(msg); return; }
    if ('look' in d) { A.look = A.look === 'light' ? 'dark' : 'light'; set('fas-admin-look', A.look); }
    else if (d.page) { A.page = d.page; A.sel = null; A.tab = d.tab || (d.page === 'referees' ? 'asg' : 'apps'); A.status = 'all'; A.course = ''; history.replaceState(null, '', '#' + A.page); scrollTo(0, 0); }
    else if (d.tab) { A.tab = d.tab; A.sel = null; }
    else if (d.status) { A.status = d.status; A.sel = null; }
    else if (d.app) A.sel = d.app;
    else if (d.course) { A.tab = 'apps'; A.course = d.course; A.status = 'all'; }
    else if ('close' in d) A.sel = null;
    else if (d.set) { var who; saveApp(A.sel, function (a) { a.status = d.set; who = a.first; }); msg = { short: who + ' is shortlisted.', offer: 'Offer recorded. In the live system ' + who + ' gets the offer email now.', wait: who + ' is on the waitlist.', no: 'Marked not selected. In the live system ' + who + ' gets an email.' }[d.set]; }
    else if (d.sw) { var o = get('fas-courses', {}), c = ALLC.filter(function (x) { return x.id === d.sw; })[0], on = !isOpen(c); o[c.id] = on ? 1 : 0; set('fas-courses', o); msg = c.t + (on ? ': now taking applications on the website.' : ': closed. The Apply button is off the website.'); }
    else if ('clear' in d) { e.preventDefault(); set('fas-apps', apps().filter(function (a) { return !a.sample; })); A.sel = null; msg = 'Samples removed.'; }
    else if ('csv' in d) { var K = ['ref', 'status', 'at', 'courseT', 'first', 'last', 'gender', 'dob', 'age', 'birthCountry', 'nationality', 'idno', 'occupation', 'coaching', 'member', 'club', 'ageGroup', 'email', 'mobile', 'street', 'city', 'country', 'postal', 'kFirst', 'kLast', 'kRel', 'kEmail', 'kPhone', 'med', 'medNote', 'jersey', 'shorts', 'note'];
      var csv = [K.join(',')].concat(apps().filter(function (a) { return ((a.dept || 'coach') === (A.page === 'referees' ? 'ref' : 'coach')) && (!A.course || a.course === A.course); }).map(function (a) { return K.map(function (k) { var v = String(a[k] == null ? '' : a[k]); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }).join(','); })).join('\n');
      var u = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })), l = document.createElement('a'); l.href = u; l.download = 'fas-coaching-applications.csv'; l.click(); URL.revokeObjectURL(u); return; }
    render(); if (msg) toast(msg);
  });
  document.addEventListener('change', function (e) { if (e.target.id === 'fCourse') { A.course = e.target.value; A.sel = null; render(); } if (e.target.id === 'appNote') saveApp(A.sel, function (a) { a.note = e.target.value; }); });
  document.addEventListener('input', function (e) { if (e.target.id === 'srch') { A.q = e.target.value.trim().toLowerCase(); if (A.page !== 'coaching') A.page = 'coaching'; A.tab = 'apps'; render(); var s = $('#srch'); s.focus(); s.setSelectionRange(s.value.length, s.value.length); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.matches && e.target.matches('tr.row')) { A.sel = e.target.dataset.app; render(); } });
  addEventListener('storage', function (e) { if (A.page === 'home' && e.key !== 'fas-home') return; if (A.page === 'comps' && A.cm.open) return; if (e.key === 'fas-results') TOP.applyResults(); render(); });   // the Homepage page frames the website, which keeps its own notes: those must not redraw it
  addEventListener('hashchange', function () { A.page = location.hash.slice(1); render(); });
  render();
})();
