/* FAS admin. One IIFE: state A, page functions returning HTML, one render(), one delegated click handler on data-*.
   Until the database is in, applications and course switches live in this browser (localStorage), shared with the site. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var E = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var get = function (k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  var set = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var A = { page: (location.hash || '#overview').slice(1), tab: 'apps', status: 'all', course: '', sel: null, q: '', look: get('fas-admin-look', 'dark') };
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

  var IC = { squads: '<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.400"/><path d="M2.500 19c.7-3.200 2.800-4.800 5.500-4.800s4.800 1.600 5.500 4.800M15 14.300c2.600-.3 5 1.100 6 4.200"/>', overview: '<path d="M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-3H4zM14 7h6V4h-6z"/>', news: '<path d="M5 5h11v14H5zM16 9h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5"/>', matches: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8.2l3.6 2.6-1.4 4.2H9.800l-1.400-4.200z"/>', home: '<path d="M4 11l8-6.500 8 6.500v8.500H4zM10 19.500v-5h4v5"/>', docs: '<path d="M7 3.500h7l4 4v13H7zM14 3.500v4h4M10 12h5M10 16h5"/>', partners: '<path d="M8 12l3 3 5-6M4 6h16v12H4z"/>', coaching: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>', referees: '<circle cx="9" cy="14" r="5"/><path d="M13.500 10.500L20 8v4l-5.500 1.500"/>', clubs: '<path d="M12 3.500l7 2.500v6c0 4-3 7-7 8.500-4-1.500-7-4.500-7-8.500V6z"/>', comps: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3M12 13v4M9 20h6"/>', fans: '<circle cx="9" cy="9" r="3.200"/><path d="M3.500 19c.8-3 2.800-4.500 5.500-4.500s4.700 1.500 5.500 4.500M16 6.200a3 3 0 0 1 0 5.600M17.500 14.800c1.600.6 2.600 2 3 4.200"/>', tickets: '<path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z"/>', alerts: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20.500h4"/>', settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M5.600 18.400l2.100-2.100M16.300 7.700l2.100-2.100"/>' };
  var icon = function (k) { return '<svg viewBox="0 0 24 24">' + IC[k] + '</svg>'; };
  var NAV = [['', ['overview']], ['Website', ['home', 'news', 'matches', 'docs', 'partners']], ['Football', ['squads', 'coaching', 'referees', 'comps', 'clubs']], ['Supporters', ['fans', 'tickets', 'alerts']], ['Office', ['settings']]];
  var head = function (t, p, right) { return '<div class="h"><div><h2>' + t + '</h2>' + (p ? '<p>' + p + '</p>' : '') + '</div>' + (right || '') + '</div>'; };

  // ---- pages ----
  function overview() {
    var L = apps(), nw = L.filter(function (a) { return a.status === 'new'; }).length, op = C.filter(isOpen), nx = TOP.matches.filter(function (m) { return !m.score && m.team !== 'spl' && m.date >= '2026-12-03'; })[0], lead = TOP.news[0];
    var todo = [];
    if (nw) todo.push(['', nw + ' new course application' + (nw > 1 ? 's' : '') + ' to screen', 'Coaching and Referees', 'coaching']);
    var rq = get('fas-refreq', []).filter(function (r) { return r.status === 'new'; }).length; if (rq) todo.push(['', rq + ' request' + (rq > 1 ? 's' : '') + ' for a referee', 'Referees', 'referees']);
    var rr = get('fas-refrep', []).filter(function (r) { return r.status === 'new'; }); if (rr.length) todo.push(['', rr.length + ' referee match report' + (rr.length > 1 ? 's' : '') + ' to read', rr[0].match + ' · ' + rr[0].ref, 'referees']);
    op.forEach(function (c) { if (/closes|by /.test(c.st)) todo.push(['a', c.t, c.st, 'coaching']); });
    [['Gate times and parking for Saturday’s match', 'Matches'], ['Next Refereeing Basic Course date', 'Referees'], ['Kit size chart for the course form', 'Coaching']].forEach(function (x) { todo.push(['g', x[0], 'FAS to confirm · ' + x[1], null]); });
    return '<div class="stats"><button class="st g" data-page="coaching"><small>New applications</small><b>' + nw + '</b><span>' + L.length + ' in all</span></button><button class="st g" data-page="coaching" data-tab="courses"><small>Courses taking applications</small><b>' + op.length + '</b><span>of ' + C.length + ' courses</span></button>' +
      '<div class="st g"><small>Next match</small><b class="t">' + (nx ? E(nx.h[1] + ' v ' + nx.a[1]) : 'None listed') + '</b><span>' + (nx ? E(nx.label) + ' · ' + when(nx.date) + ' · ' + E(nx.venue) : '') + '</span></div><div class="st g"><small>Lead story</small><b class="t">' + E(lead.t) + '</b><span>' + when(lead.date) + '</span></div></div>' +
      advCard() +
      '<div class="two"><div class="g pad">' + head('Needs attention') + '<ul class="todo">' + todo.map(function (t) { return '<li><i class="dot ' + t[0] + '"></i><span><b>' + E(t[1]) + '</b><small>' + E(t[2]) + '</small></span>' + (t[3] ? '<button class="btn line sm" data-page="' + t[3] + '">Open</button>' : '') + '</li>'; }).join('') + '</ul></div>' +
      '<div class="g pad">' + head('Modules', 'What this dashboard runs.') + '<div class="mods">' + [['coaching', 'Coaching', 'Courses and applications. Built.'], ['referees', 'Referees', 'Course and match requests. Built.'], ['news', 'News', 'Stories on the site. Listed.'], ['docs', 'Documents', 'The library. Listed.'], ['tickets', 'Tickets', 'Matches on sale. Next.'], ['fans', 'Supporters', 'Accounts and alerts. Next.']].map(function (m) { return '<button class="mod" data-page="' + m[0] + '"><b>' + m[1] + '</b><small>' + m[2] + '</small></button>'; }).join('') + '</div></div></div>';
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
    var tabs = '<div class="tabs"><button class="tab' + (A.tab === 'apps' ? ' on' : '') + '" data-tab="apps">Applications<span>' + L.length + '</span></button><button class="tab' + (A.tab === 'courses' ? ' on' : '') + '" data-tab="courses">' + (RF ? 'Course' : 'Courses') + '<span>' + C.length + '</span></button>' + (RF ? '<button class="tab" data-tab="req">Match requests<span>' + RQ.length + '</span></button>' : '') + '</div>';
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
    var tabs = '<div class="tabs"><button class="tab" data-tab="apps">Applications<span>' + L.length + '</span></button><button class="tab" data-tab="courses">Course<span>1</span></button><button class="tab on" data-tab="req">Match requests<span>' + RQ.length + '</span></button></div>';
    var ST = { 'new': ['New', 'new'], ok: ['Confirmed', 'offer'], no: ['Declined', 'no'] };
    return '<div class="g pad">' + head('Referees', 'Requests sent from Get a referee on the website. $70 per match official, paid to the officials.', tabs) +
      (RQ.length ? '<table><thead><tr><th>Match</th><th>When and where</th><th>Officials</th><th>Requested by</th><th>Status</th><th></th></tr></thead><tbody>' + RQ.map(function (r) { return '<tr><td><b>' + E(r.teamA + ' v ' + r.teamB) + '</b><small>' + E(r.ref) + ' · ' + E(r.mins) + (r.remarks ? ' · ' + E(r.remarks) : '') + '</small></td><td>' + E(when(r.date)) + ', ' + E(r.time) + '<small>' + E(r.venue) + '</small></td><td>' + r.officials + '<small>$' + 70 * r.officials + '</small></td><td>' + E(r.first + ' ' + r.last) + '<small>' + E(r.mobile) + ' · ' + E(r.email) + '</small></td><td><span class="tag ' + ST[r.status][1] + '">' + ST[r.status][0] + '</span></td><td style="white-space:nowrap">' + (r.status === 'new' ? '<button class="btn sm" data-rq="' + E(r.ref) + '" data-to="ok">Confirm</button> <button class="btn line sm" data-rq="' + E(r.ref) + '" data-to="no">Decline</button>' : '') + '</td></tr>'; }).join('') + '</tbody></table>' : '<p class="empty">No requests yet. <a href="getref.html" target="_blank">Open Get a referee</a> and send one to see it arrive.</p>') +
      '<p class="note" style="margin-top:14px">Next: assigning named referees from the registered list, and the referee’s own sign-in to accept an appointment. [WHAT THE PORTAL HOLDS: FAS TO CONFIRM]</p></div>';
  }

  function news() { return '<div class="g pad">' + head('News', 'The stories on the website now. Writing and editing here comes in the next phase.') + '<table><thead><tr><th>Date</th><th>Story</th><th>Category</th><th></th></tr></thead><tbody>' + TOP.news.map(function (n, i) { return '<tr><td>' + when(n.date) + '</td><td><b>' + E(n.t) + '</b></td><td>' + E(TOP.cats[n.cat] || n.cat) + '</td><td>' + (i === 0 ? '<span class="tag offer">Lead story</span>' : '') + '</td></tr>'; }).join('') + '</tbody></table></div>'; }
  function docs() { var D = TOP.docList; return '<div class="g pad">' + head('Documents', D.length + ' documents in the website’s library. Uploading and replacing files comes in the next phase.') + '<table><thead><tr><th>Document</th><th>Category</th><th></th></tr></thead><tbody>' + D.map(function (d) { return '<tr><td><b>' + E(d[0]) + '</b></td><td>' + E(d[1]) + '</td><td><a class="btn line sm" href="' + E(d[2]) + '" target="_blank" rel="noopener">Open PDF</a></td></tr>'; }).join('') + '</tbody></table></div>'; }
  function partners() { return '<div class="g pad">' + head('Partners', 'The logos in the website’s partner band, in order.') + '<div class="logos">' + TOP.partners.map(function (p) { return '<div><img src="assets/partners/' + E(p[1]) + '" alt="' + E(p[0]) + '"></div>'; }).join('') + '</div></div>'; }
  var SOON = {
    home: ['Homepage', 'Choose the stories in the top panels, the match in the band and the banners.', ['Order of the hero panels', 'Which match the band shows', 'Banners: Unleash The Roar, the shop, partner film']],
    matches: ['Matches', 'National team fixtures and results as the website shows them.', ['Add or move a fixture', 'Enter a result', 'Gate times, parking and advisories per match']],
    comps: ['Competitions', 'Amateur leagues and cups.', ['Fixtures, results and tables per competition', 'Team entries and registration', 'Disciplinary notices']],
    clubs: ['Clubs and academies', 'Member clubs and accredited academies, for Find a club.', ['Club and academy directory', 'Accreditation status', 'Club licensing documents']],
    fans: ['Supporters', 'The accounts behind Sign up and My account.', ['Who follows which team', 'Email and alert choices', 'Membership, when FAS sets it']],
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
      '<h4>On the card</h4><div class="ff f3">' + f('caps', 'Caps', ' inputmode="numeric" maxlength="3"') + f('goals', 'Goals', ' inputmode="numeric" maxlength="3"') + f('debut', 'Debut', ' placeholder="e.g. 12 Jun 2019"') + '</div><p class="note">Shown when a supporter hovers over or taps the card. Left empty, the card shows a bracketed placeholder.</p>' +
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

  var PAGES = { overview: ['Overview', overview], home: ['Homepage'], news: ['News', news], matches: ['Matches'], docs: ['Documents', docs], partners: ['Partners', partners], coaching: ['Coaching', function () { return people('coach'); }], referees: ['Referees', function () { return people('ref'); }], squads: ['Squads', squads], comps: ['Competitions'], clubs: ['Clubs and academies'], fans: ['Supporters'], tickets: ['Tickets'], alerts: ['Alerts'], settings: ['Settings'] };

  function render() {
    if (!PAGES[A.page]) A.page = 'overview';
    document.body.dataset.look = A.look;
    var nw = apps().filter(function (a) { return a.status === 'new' && a.dept !== 'ref'; }).length, nr = apps().filter(function (a) { return a.status === 'new' && a.dept === 'ref'; }).length + get('fas-refreq', []).filter(function (r) { return r.status === 'new'; }).length, P = PAGES[A.page], y = scrollY;
    $('#adm').innerHTML = '<div class="glow"></div><aside class="side g"><div class="brand"><img src="assets/fas-crest.png" alt=""><span><b>FAS Admin</b><small>Football Association of Singapore</small></span></div><nav>' +
      NAV.map(function (g) { return (g[0] ? '<div class="sec">' + g[0] + '</div>' : '') + g[1].map(function (k) { return '<button class="nv' + (A.page === k ? ' on' : '') + '" data-page="' + k + '">' + icon(k) + '<span>' + PAGES[k][0] + '</span>' + (k === 'coaching' && nw ? '<b>' + nw + '</b>' : k === 'referees' && nr ? '<b>' + nr + '</b>' : PAGES[k][1] ? '' : '<i>Next</i>') + '</button>'; }).join(''); }).join('') +
      '</nav><div class="sfoot">A mock by Stackform Studios. Data stays in this browser until the database is connected.<br><a href="home.html">Open the website</a></div></aside>' +
      '<div class="col"><header class="top g"><div class="tt"><b>' + P[0] + '</b><span>Thursday 3 December 2026</span></div><label class="srch"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.500"/><path d="M20 20l-4.200-4.200"/></svg><input id="srch" placeholder="Search applicants" value="' + E(A.q) + '"></label>' +
      '<button class="ib" data-look aria-label="Light or dark"><svg viewBox="0 0 24 24"><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600l1.400 1.400M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400"/><circle cx="12" cy="12" r="4"/></svg></button><a class="btn" href="apply.html" target="_blank">Course form</a><span class="me" title="Signed in as staff">F</span></header>' +
      '<main class="main">' + (P[1] ? P[1]() : soon(A.page)) + '</main></div><div class="toast" id="toast"></div>';
    scrollTo(0, y);
  }
  var tt, toast = function (m) { var t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('on'); }, 3800); };

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-page],[data-tab],[data-status],[data-app],[data-set],[data-sw],[data-course],[data-close],[data-csv],[data-clear],[data-look],[data-rq]'); if (!t) return; var d = t.dataset, msg;
    if (d.rq) { var RQ = get('fas-refreq', []); RQ.forEach(function (r) { if (r.ref === d.rq) r.status = d.to; }); set('fas-refreq', RQ); msg = d.to === 'ok' ? 'Confirmed. In the live system the requester gets an email and the referees get the appointment.' : 'Declined. In the live system the requester gets an email.'; render(); toast(msg); return; }
    if ('look' in d) { A.look = A.look === 'light' ? 'dark' : 'light'; set('fas-admin-look', A.look); }
    else if (d.page) { A.page = d.page; A.sel = null; A.tab = d.tab || 'apps'; A.status = 'all'; A.course = ''; history.replaceState(null, '', '#' + A.page); scrollTo(0, 0); }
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
  addEventListener('storage', render); addEventListener('hashchange', function () { A.page = location.hash.slice(1); render(); });
  render();
})();
