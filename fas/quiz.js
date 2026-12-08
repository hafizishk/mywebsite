/* The matchday quiz for the big screen at the ground.
   One page, two views: quiz.html?screen is the stadium screen, quiz.html is the supporter's phone.
   No server in the mock. The screen picks a start time; the four-digit game code carries it; every phone works out
   which question is showing from its own clock. Live, the table and the number playing come from the database.
   A mix (Hafiz, 5 Dec): general knowledge, and harder ones for the die-hards (who scored, debuts, milestones).
   General questions are from TOP.history in home-data.js. Scorers, debuts and records are in docs/quiz-facts.json with
   their sources, mostly Wikipedia read on 5 December 2026: FAS to verify against its own records before a real match.
   Live, the admin drafts each match's questions from the match records and an editor approves them. */
(function () {
  var Q = [
    ['In which year was the Football Association of Singapore founded?', ['1882', '1892', '1902', '1912'], 1, 'Founded in 1892, among the oldest associations in Asia.'],
    ['How many AFF titles have the Lions won?', ['Two', 'Three', 'Four', 'Five'], 2, 'Four: 1998, 2004, 2007 and 2012.'],
    ['Who scored the winner against Bangladesh in March 2026?', ['Ikhsan Fandi', 'Harhys Stewart', 'Song Ui-young', 'Shawal Anuar'], 1, 'Harhys Stewart, in the 31st minute. It was his first goal for Singapore.'],
    ['Who is the Lions’ all-time top scorer?', ['Aleksandar Duric', 'Indra Sahdan', 'Noh Alam Shah', 'Fandi Ahmad'], 3, 'Fandi Ahmad, with 55 goals.'],
    ['Who scored for the Lions against Paraguay last month?', ['Song Ui-young', 'Ilhan Fandi', 'Safuwan Baharudin', 'Ikhsan Fandi'], 0, 'Song Ui-young, in the 30th minute.'],
    ['In which year did this ground, Jalan Besar Stadium, open?', ['1949', '1965', '1929', '1973'], 2, 'Jalan Besar Stadium opened on 26 December 1929.'],
    ['Hong Kong, November 2025. Whose goal sent the Lions to the Asian Cup?', ['Shawal Anuar', 'Song Ui-young', 'Ikhsan Fandi', 'Ilhan Fandi'], 3, 'Ilhan Fandi, in the 68th minute, four minutes after Shawal Anuar’s equaliser.'],
    ['Where will the Lions play the AFC Asian Cup?', ['Qatar', 'Japan', 'Saudi Arabia', 'Australia'], 2, 'Saudi Arabia. The Lions are in Group D with Australia, Tajikistan and Iraq.'],
    ['Hariss Harun became the most-capped Lion here in May. Whose record did he pass?', ['Daniel Bennett', 'Shahril Ishak', 'Baihakki Khaizan', 'Aide Iskandar'], 0, 'Daniel Bennett’s. Hariss won his 148th cap against Mongolia at Jalan Besar.'],
    ['Who made his Lions debut against Bangladesh in March 2026?', ['Jacob Mahler', 'Kyoga Nakamura', 'Nathan Mao', 'Harhys Stewart'], 2, 'Nathan Mao, on 31 March 2026.']
  ];
  var READ = 5, ASK = 15, SHOW = 6, BOARD = 8, SLOT = READ + ASK + SHOW + BOARD, LEN = Q.length * SLOT, L = 'ABCD';
  var q = new URLSearchParams(location.search), SCREEN = q.has('screen'), root = document.getElementById('q'), bar = document.getElementById('qbar');
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  // Phones and the screen do not agree on the time (a laptop can be seconds out), so both take the server's clock:
  // ask for the page's headers until the Date header ticks over to a new second, and keep the difference.
  var off = 0, now = function () { return (Date.now() + off) / 1000; };
  (function () { var prev = null, n = 0, step = function () { var t0 = Date.now(); fetch(location.pathname + '?_=' + t0 + n, { method: 'HEAD', cache: 'no-store' }).then(function (r) { var d = Date.parse(r.headers.get('date')), t1 = Date.now(); if (!d) return; if (prev !== null && d !== prev) { off = d - (t0 + t1) / 2; return; } if (prev === null) off = d + 500 - t1; prev = d; if (++n < 30) setTimeout(step, 50); }).catch(function () {}); }; step(); })();
  // The mock's other players: 20 made-up supporters (Hafiz, 7 Dec: twenty average fans, then the room joins on its own phones) whose answers follow from the game's start time, so the screen and
  // every phone work out the same table. Live, these are the real phones.
  var BOTS = ['Aisyah', 'Wei Jie', 'Kumar', 'Farhan', 'Mei Ling', 'Danial', 'Priya', 'Jun Hao', 'Nurul', 'Ethan', 'Siti', 'Arjun', 'Hui Min', 'Irfan', 'Chloe', 'Syafiq', 'Kavitha', 'Zhi Hao', 'Amirah', 'Ryan'];
  var rnd = function (a) { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  var bots = function (T, upto) { return BOTS.map(function (nm, b) { var skill = .35 + .55 * rnd(T + b * 7919), s = 0; for (var i = 0; i < upto; i++) if (rnd(T + b * 104729 + i * 31) < skill) s += Math.round(500 + 500 * rnd(T + b * 1299709 + i * 17)); return { id: 'bot' + b, name: nm, score: s }; }); };
  var revealed = function (w) { return w.s === 'end' ? Q.length : w.s === 'show' || w.s === 'board' ? w.i + 1 : w.i || 0; };
  var pad = function (n) { return ('000' + n).slice(-4); };
  // the code is the start time in ten-second steps, last four digits; a phone finds the start nearest to now
  var codeOf = function (t) { return pad(Math.round(t / 10) % 10000); };
  var timeOf = function (code) { var n = Math.round(now() / 10), base = n - (n % 10000) + (+code), best = base; [base - 10000, base + 10000].forEach(function (c) { if (Math.abs(c - n) < Math.abs(best - n)) best = c; }); return best * 10; };
  var where = function (T) { var d = now() - T; if (d < 0) return { s: 'lobby', left: -d }; if (d >= LEN) return { s: 'end', over: d - LEN }; var i = Math.floor(d / SLOT), p = d - i * SLOT; return p < READ ? { s: 'read', i: i, left: READ - p } : p < READ + ASK ? { s: 'ask', i: i, left: READ + ASK - p } : p < READ + ASK + SHOW ? { s: 'show', i: i, left: READ + ASK + SHOW - p } : { s: 'board', i: i, left: SLOT - p }; };
  var mmss = function (s) { s = Math.ceil(s); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); };
  // real phones reach the screen, and each other, over the live link (fas-live.js)
  var LIVE = typeof FASLIVE !== 'undefined' ? FASLIVE : { on: function () {}, send: function () {} };
  var PART = ['Stackform Studios', 'assets/partners/stackform.png'], by = '<span class="qp">Sponsored by <i><img src="' + PART[1] + '" alt=""><b>' + PART[0] + '</b></i></span>'; // Hafiz, 5 Dec
  var crest = '<img class="qc" src="assets/fas-crest.png" alt="Football Association of Singapore">';
  var tiles = function (i, st, pick) { return '<div class="qa">' + Q[i][1].map(function (a, k) { var c = st === 'show' ? (k === Q[i][2] ? ' ok' : ' dim') : ''; return (SCREEN ? '<div' : '<button data-a="' + k + '"' + (pick != null || st === 'show' ? ' disabled' : '')) + ' class="qt' + c + (pick === k ? ' on' : '') + '"><b>' + L[k] + '</b><span>' + esc(a) + '</span>' + (SCREEN ? '</div>' : '</button>'); }).join('') + '</div>'; };

  /* ---------------- the stadium screen: a 1920 by 1080 stage, scaled to whatever shows it ---------------- */
  if (SCREEN) {
    document.body.className = 'scr';
    var T = +q.get('t') || 0, players = {}, last = '';
    var fit = function () { var s = Math.min(innerWidth / 1920, (innerHeight - bar.offsetHeight) / 1080); root.style.transform = 'translate(-50%,0) scale(' + s + ')'; root.style.top = bar.offsetHeight + Math.max(0, (innerHeight - bar.offsetHeight - 1080 * s) / 2) + 'px'; };
    addEventListener('resize', fit);
    // stadium sound, on the screen only. Browsers allow sound after the first click, so the operator's button unlocks it.
    var SND = {}, sndOn = true, vol = { crowd: .3, drum: .9, whistle: .8, horn: .7, cheer: .8, fulltime: .9 }, lastSec = -1;
    Object.keys(vol).forEach(function (k) { var a = new Audio('assets/quiz/' + k + '.mp3'); a.preload = 'auto'; a.volume = vol[k]; SND[k] = a; }); SND.crowd.loop = true;
    var play = function (k) { if (!sndOn) return; var a = SND[k]; try { a.currentTime = 0; var p = a.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} };
    var hush = function (k) { try { SND[k].pause(); } catch (e) {} };
    // Music under the emcee while the questions run: assets/quiz/game-music.mp3 if FAS supplies a track, else the bed made for it.
    var gameA = new Audio('assets/quiz/game-bed.mp3'); gameA.loop = true; gameA.preload = 'auto';
    // The opening track plays while the QR code is up (Hafiz, 5 Dec). The operator picks the file on this computer with
    // the Opening music button; it is kept in this browser only and never uploaded. A hosted assets/quiz/intro-music.mp3 also works.
    var lobbyA = new Audio(), hasLobby = false, mBtn = null; lobbyA.preload = 'auto';
    var setLobby = function (url, name) { lobbyA.src = url; hasLobby = true; if (mBtn) mBtn.textContent = 'Opening music: ' + name; };
    var idb = function (fn) { try { var r = indexedDB.open('fas-quiz', 1); r.onupgradeneeded = function () { r.result.createObjectStore('music'); }; r.onsuccess = function () { fn(r.result); }; } catch (e) {} };
    idb(function (db) { var g = db.transaction('music').objectStore('music').get('lobby'); g.onsuccess = function () { if (g.result && g.result.blob) setLobby(URL.createObjectURL(g.result.blob), g.result.name); }; });
    fetch('assets/quiz/intro-music.mp3', { method: 'HEAD' }).then(function (r) { if (!hasLobby && r.ok && /audio/.test(r.headers.get('content-type') || '')) setLobby('assets/quiz/intro-music.mp3', 'set'); }).catch(function () {});
    fetch('assets/quiz/game-music.mp3', { method: 'HEAD' }).then(function (r) { if (r.ok && /audio/.test(r.headers.get('content-type') || '')) gameA.src = 'assets/quiz/game-music.mp3'; }).catch(function () {});
    var fadeOut = function (a) { var n = 0, f = setInterval(function () { a.volume = Math.max(0, a.volume - .08); if (++n >= 14 || a.volume <= 0) { clearInterval(f); a.pause(); } }, 120); };
    var cue = function (s) {
      if (s === 'lobby' && hasLobby) { hush('crowd'); if (sndOn && lobbyA.paused) { try { lobbyA.currentTime = 0; lobbyA.volume = 1; var lp = lobbyA.play(); if (lp && lp.catch) lp.catch(function () {}); } catch (e) {} } }
      else if (s === 'lobby') { if (sndOn && SND.crowd.paused) play('crowd'); } else { hush('crowd'); if (!lobbyA.paused) { if (s === 'idle') lobbyA.pause(); else fadeOut(lobbyA); } }
      if (s !== 'lobby' && s !== 'idle' && !introA.paused) fadeOut(introA);
      if (s === 'read' || s === 'ask' || s === 'show' || s === 'board') { gameA.volume = s === 'show' || s === 'board' ? .12 : .3; if (sndOn && gameA.paused) { var p = gameA.play(); if (p && p.catch) p.catch(function () {}); } } else gameA.pause(); if (s === 'read') play('whistle'); if (s === 'show') play('cheer'); if (s === 'end') play('fulltime'); };
    var go = function (s) { T = Math.ceil((now() + s) / 10) * 10; players = {}; history.replaceState(null, '', '?screen&t=' + T); last = ''; draw(); LIVE.send('quiz?', { t: T }); };
    bar.innerHTML = '<b>Mock</b><span>Stadium screen</span><button data-i="60">Countdown, then the intro</button><button data-i="0">Intro now</button><button data-s="90">Open the quiz, start in 90 seconds</button><button data-s="20">Start in 20 seconds</button><button data-s="0">New game</button><button data-f>Full screen</button><button data-m aria-pressed="true">Sound on</button><button data-u>Opening music: choose a file</button><input type="file" id="mFile" accept="audio/*" hidden><a href="quiz.html" target="_blank" rel="noopener">Open the phone view</a><i>Mock: 20 supporters are simulated. Phones that join are real and appear on this table.</i>';
    mBtn = bar.querySelector('[data-u]'); if (hasLobby) mBtn.textContent = 'Opening music: set';
    document.getElementById('mFile').addEventListener('change', function (e) { var f = e.target.files[0]; if (!f) return; setLobby(URL.createObjectURL(f), f.name); idb(function (db) { db.transaction('music', 'readwrite').objectStore('music').put({ blob: f, name: f.name }, 'lobby'); }); });
    bar.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.u != null) { document.getElementById('mFile').click(); return; } if (b.dataset.i != null) { if (+b.dataset.i) countdown(+b.dataset.i); else intro(); return; } if (introOn) endIntro(true); if (b.dataset.m != null) { sndOn = !sndOn; b.textContent = sndOn ? 'Sound on' : 'Sound off'; b.setAttribute('aria-pressed', sndOn); if (!sndOn) { Object.keys(SND).forEach(hush); introA.pause(); gameA.pause(); lobbyA.pause(); } else if (T && where(T).s === 'lobby') play('crowd'); return; } if (b.dataset.f != null) { (document.documentElement.requestFullscreen || function () {}).call(document.documentElement); return; } if (b.dataset.s === '0') { T = 0; players = {}; history.replaceState(null, '', '?screen'); last = ''; Object.keys(SND).forEach(hush); draw(); } else { go(+b.dataset.s); play('horn'); } });
    if (q.has('intro')) setTimeout(function () { if (+q.get('intro')) countdown(+q.get('intro')); else intro(); }, 300);
    document.addEventListener('fullscreenchange', function () { bar.hidden = !!document.fullscreenElement; fit(); });
    LIVE.on('quiz', function (m) { if (m && m.t === T && m.id && QUIZNAME.ok(m.name)) { players[m.id] = { id: m.id, name: QUIZNAME.tidy(m.name), score: Math.max(0, Math.min(10000, +m.score || 0)) }; last = ''; } });
    LIVE.on('up', function () { if (T) LIVE.send('quiz?', { t: T }); });
    var qr = function (url) { var c = qrcode(0, 'M'); c.addData(url); c.make(); return c.createSvgTag({ cellSize: 8, margin: 0, scalable: true }); };
    var link = function () { return location.origin + location.pathname + (T ? '?pin=' + codeOf(T) : ''); };
    var table = function (n) { var p = Object.keys(players).map(function (k) { return players[k]; }).concat(bots(T, revealed(where(T)))).sort(function (a, b) { return b.score - a.score; }).slice(0, n); return p.length ? '<ol class="qlb">' + p.map(function (x, i) { return '<li><i>' + (i + 1) + '</i><b>' + esc(x.name) + '</b><span>' + x.score + '</span></li>'; }).join('') + '</ol>' : '<p class="qph">[TOP ' + (n === 10 ? 'TEN' : 'FIVE') + ': NAMES AND POINTS, LIVE FROM THE PHONES]</p>'; };
    var count = function () { var n = Object.keys(players).length + BOTS.length; return n ? n + (n === 1 ? ' supporter' : ' supporters') + ' in' : '[NUMBER] supporters in'; };
    var head = function (r) { return '<header class="qh">' + crest + '<b>Matchday quiz</b>' + by + '<span>' + r + '</span></header>'; };
    // The intro: 45 seconds on the big screen before the quiz opens, then the lobby with 90 seconds to join.
    // Music: assets/quiz/intro-music.mp3 if FAS supplies a licensed track; otherwise the bed made for it.
    var introOn = false, introTo = 0, introA = new Audio('assets/quiz/intro-bed.mp3'); introA.preload = 'auto';
    var sc = function (t, d, cls, h, bg) { return (bg ? '<div class="in-bg" style="--t:' + t + 's;--d:' + d + 's;background-image:url(' + bg + ')"></div>' : '') + '<div class="in-s ' + cls + '" style="--t:' + t + 's;--d:' + d + 's">' + h + '</div>'; };
    var prize = function (t, d, n, what, pic) { return sc(t, d, 'in-p', '<b class="in-n">' + n + '</b><div><p class="qk">' + n + ' place</p><h1>' + what + '</h1></div>' + pic); };
    var adi = '<i class="in-l"><img src="assets/partners/adidas.png" alt="adidas"></i>';
    var intro = function () {
      Object.keys(SND).forEach(hush); lobbyA.pause(); introOn = true; T = 0; players = {}; last = ''; clearTimeout(introTo);
      root.innerHTML = '<div class="in">'
        + sc(.5, 5, 'in-c', crest + '<p class="qk">Jalan Besar Stadium</p><h1>Fifteen minutes<br>to kick-off.</h1>')
        + sc(6, 5.5, '', '<h1>Before the Lions<br>walk out,<br>it’s your turn.</h1>', 'assets/img/lions-anthem.jpg')
        + sc(12, 4.5, '', '<p class="qk">The matchday quiz</p><h1>Ten questions<br>on the Lions.</h1>', 'assets/home/lions-huddle.jpg')
        + sc(17, 3.5, '', '<h1>Six minutes.</h1>', 'assets/top/lions-brazil.jpg')
        + sc(21, 3.5, 'in-c in-x', '<h1>Three winners.</h1>')
        + sc(25, 8.5, 'in-2', '<div><p class="in-r"><b class="in-n">2nd</b><span>S$50 adidas voucher</span></p><p class="in-r" style="--t:29.5s"><b class="in-n">3rd</b><span>S$50 adidas voucher</span></p></div>' + adi)
        + prize(34, 5.5, '1st', 'A signed<br>jersey', '<i class="in-j"></i>')
        + sc(40, 5, 'in-c', '<h1>Phones out.</h1><p class="in-e">Scan the code. Play from your seat.</p>' + by)
        + '<span class="in-lb"></span><span class="in-lb b"></span></div>';
      fit(); if (sndOn) { try { introA.currentTime = 0; introA.volume = 1; var p = introA.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
      introTo = setTimeout(function () { endIntro(); go(90); play('horn'); }, 45000);
    };
    // Before the intro: a minute on the clock to get people to their seats (Hafiz, 5 Dec). Wall-clock, so it cannot drift.
    var cdTo = 0, countdown = function (secs) {
      Object.keys(SND).forEach(hush); introA.pause(); lobbyA.pause(); clearTimeout(introTo); clearInterval(cdTo); introOn = true; T = 0; players = {}; last = '';
      var end = Date.now() + secs * 1000, was = -1;
      root.innerHTML = '<div class="in"><div class="in-s in-c in-t" style="--t:0s;--d:9999s">' + crest + '<p class="qk">Jalan Besar Stadium</p><h1>Take your seats.</h1><b class="in-k" id="ick"></b><p class="in-e">The matchday quiz is about to begin.</p>' + by + '</div><span class="in-lb"></span><span class="in-lb b"></span></div>';
      fit(); play('crowd');
      var tick = function () { var left = Math.ceil((end - Date.now()) / 1000); if (left <= 0) { clearInterval(cdTo); intro(); return; } if (left !== was) { was = left; document.getElementById('ick').textContent = mmss(left); if (left <= 5) play('drum'); } };
      tick(); cdTo = setInterval(tick, 100);
    };
    var endIntro = function (cut) { clearTimeout(introTo); clearInterval(cdTo); introOn = false; last = ''; var n = 0, f = setInterval(function () { introA.volume = Math.max(0, 1 - ++n / 12); if (n >= 12) { clearInterval(f); introA.pause(); } }, cut ? 20 : 120); };
    var draw = function () {
      if (introOn) return;
      var w = T ? where(T) : { s: 'idle' }, key = w.s + (w.i == null ? '' : w.i), h;
      if (key !== last) {
        last = key;
        if (w.s === 'idle' || w.s === 'lobby') h = head('Jalan Besar Stadium') + '<div class="ql"><div><p class="qk">Before kick-off</p><h1>Ten questions on the Lions.<br>Six minutes.<br>Play from your seat.</h1><p class="qs">' + (T ? 'Starts in <b id="cd"></b> · ' + count() : 'The quiz opens 15 minutes before kick-off. Scan the code to be ready.') + '</p><p class="qpz">1st: a signed jersey · 2nd and 3rd: a S$50 adidas voucher</p></div><div class="qj"><div class="qq">' + qr(link()) + '</div>' + (T ? '<p>or go to <b>fas.org.sg/quiz</b> and enter</p><strong>' + codeOf(T).split('').join(' ') + '</strong>' : '<p>The game code appears here when the quiz opens</p>') + '</div></div>';
        else if (w.s === 'read') h = head('Question ' + (w.i + 1) + ' of ' + Q.length) + '<div class="qm qrd"><h2>' + esc(Q[w.i][0]) + '</h2><p class="qs">Answers in <b id="cd"></b></p></div>';
        else if (w.s === 'ask' || w.s === 'show') h = head('Question ' + (w.i + 1) + ' of ' + Q.length) + '<div class="qm"><h2>' + esc(Q[w.i][0]) + '</h2>' + tiles(w.i, w.s) + (w.s === 'ask' ? '<div class="qtm"><b id="cd"></b><div><i id="tb"></i></div></div>' : '<div class="qf"><p>' + esc(Q[w.i][3]) + '</p></div>') + '</div>';
        else if (w.s === 'board') h = head('After question ' + (w.i + 1) + ' of ' + Q.length) + '<div class="qb"><h2>Top ten</h2>' + table(10) + '</div>';
        else h = head('Full time') + '<div class="qe"><div><p class="qk">That’s the quiz</p><h1>Well played,<br>Jalan Besar.</h1><p class="qpz">1st: a signed jersey · 2nd and 3rd: a S$50 adidas voucher</p><p class="qs">Your score is on your phone. Kick-off is next.</p></div>' + table(5) + '</div>';
        root.innerHTML = h; fit(); cue(w.s);
      }
      var sec = Math.ceil(w.left || 0); if ((w.s === 'ask' || w.s === 'lobby') && sec <= 5 && sec >= 1 && sec !== lastSec) play('drum'); lastSec = sec;
      var cd = document.getElementById('cd'), tb = document.getElementById('tb');
      if (cd) cd.textContent = w.s === 'lobby' ? mmss(w.left) : Math.ceil(w.left);
      if (tb) tb.style.width = (w.left / ASK * 100) + '%';
    };
    draw(); setInterval(draw, 200);
    return;
  }

  /* ---------------- the phone ---------------- */
  document.body.className = 'ph'; bar.hidden = true;
  var pin = (q.get('pin') || '').replace(/\D/g, '').slice(0, 4), T2 = pin.length === 4 ? timeOf(pin) : 0, me = null, lastK = '';
  var load = function () { try { me = JSON.parse(localStorage.getItem('fas-quiz-' + T2)); } catch (e) { me = null; } };
  var save = function () { try { localStorage.setItem('fas-quiz-' + T2, JSON.stringify(me)); } catch (e) {} tell(); };
  var others = {}, tell = function () { if (me) LIVE.send('quiz', { t: T2, id: me.id, name: me.name, score: me.score }); };
  LIVE.on('quiz', function (m) { if (m && m.t === T2 && m.id && (!me || m.id !== me.id) && QUIZNAME.ok(m.name)) { others[m.id] = +m.score || 0; } });
  LIVE.on('quiz?', function (m) { if (m && m.t === T2) tell(); });
  LIVE.on('up', function () { tell(); if (T2) LIVE.send('quiz?', { t: T2 }); });
  var field = function () { return BOTS.length + 1 + Object.keys(others).length; };
  var top = '<header class="ph-h">' + crest + '<b>Matchday quiz</b>' + by + '</header>';
  var place = function (w) { return 1 + bots(T2, revealed(w)).filter(function (x) { return x.score > me.score; }).length + Object.keys(others).filter(function (k) { return others[k] > me.score; }).length; };
  var right = function () { var n = 0; for (var k in me.ans) if (me.ans[k][1] > 0) n++; return n; };
  var drawP = function () {
    var w = T2 ? where(T2) : { s: 'code' };
    if (w.s === 'board') w.s = 'show';
    if (w.s === 'end' && w.over > 1800 && !me) w = { s: 'code', old: 1 };
    else if (T2 && !me && w.s !== 'code') w = { s: 'name', w: w };
    var a = me && w.i != null ? me.ans[w.i] : null, key = w.s + (w.i == null ? '' : w.i) + (a ? 'x' : ''), h;
    if (key !== lastK) {
      lastK = key;
      if (w.s === 'code') h = top + '<form class="ph-b" id="fc"><h1>Enter the game code</h1><p>' + (w.old ? 'That game has finished. ' : '') + 'It is on the big screen, under the QR code.</p><input id="pin" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" placeholder="0000" aria-label="Game code"><button class="ph-go">Join</button><p class="ph-n">Mock: <a href="quiz.html?screen" target="_blank" rel="noopener">open the stadium screen</a> in another window to start a game.</p></form>';
      else if (w.s === 'name') h = top + '<form class="ph-b" id="fn"><h1>You’re in.</h1><p>What should the big screen call you?</p><input id="nm" maxlength="14" autocomplete="nickname" placeholder="Your name" aria-label="Your name"><p class="ph-e" id="nmE" role="alert" hidden>That name can’t go on the big screen. Try another.</p><button class="ph-go">Play</button><p class="ph-n">Letters only, up to 14. Names are checked before they reach the screen.</p></form>';
      else if (w.s === 'lobby') h = top + '<div class="ph-b ph-w"><p class="ph-k">' + esc(me.name) + ', you’re in</p><h1>Starts in <span id="cd"></span></h1><p>Ten questions. Five seconds to read, fifteen to answer. Faster answers score more.</p></div>';
      else if (w.s === 'read') h = top + '<div class="ph-b"><p class="ph-k">Question ' + (w.i + 1) + ' of ' + Q.length + '</p><h2>' + esc(Q[w.i][0]) + '</h2><p class="ph-lk">Answers in <span id="cd"></span></p></div>';
      else if (w.s === 'ask') h = top + '<div class="ph-b"><p class="ph-k">Question ' + (w.i + 1) + ' of ' + Q.length + ' · <span id="cd"></span></p><div class="ph-tb"><i id="tb"></i></div><h2>' + esc(Q[w.i][0]) + '</h2>' + tiles(w.i, 'ask', a ? a[0] : null) + (a ? '<p class="ph-lk">Answer in. Eyes on the big screen.</p>' : '') + '</div>';
      else if (w.s === 'show') h = top + '<div class="ph-b"><p class="ph-k">Question ' + (w.i + 1) + ' of ' + Q.length + '</p><div class="ph-r ' + (a && a[1] ? 'y' : 'n') + '"><h1>' + (a ? (a[1] ? 'Correct' : 'Not this time') : 'Too slow') + '</h1><p>' + (a && a[1] ? '+' + a[1] + ' points' : esc(Q[w.i][3])) + '</p></div><dl class="ph-s"><div><dt>Score</dt><dd>' + me.score + '</dd></div><div><dt>Place</dt><dd>' + place(w) + '<small> of ' + field() + '</small></dd></div><div><dt>Right so far</dt><dd>' + right() + '</dd></div></dl></div>';
      else h = top + '<div class="ph-b ph-w"><p class="ph-k">Full time</p><h1>' + me.score + ' points</h1><p>' + esc(me.name) + ', you got ' + right() + ' of ' + Q.length + ' right and finished ' + place(w) + ' of ' + field() + '.</p><p class="ph-pz">Prizes: a signed jersey for 1st, a S$50 adidas voucher for 2nd and 3rd. The top three are named on the big screen.</p><a class="ph-go" href="home.html">Back to FAS</a></div>';
      root.innerHTML = h;
      var f = document.getElementById('pin') || document.getElementById('nm'); if (f) f.focus();
    }
    var cd = document.getElementById('cd'), tb = document.getElementById('tb');
    if (cd) cd.textContent = w.s === 'lobby' ? mmss(w.left) : Math.ceil(w.left) + (w.s === 'read' ? '' : ' s');
    if (tb) tb.style.width = (w.left / ASK * 100) + '%';
  };
  root.addEventListener('submit', function (e) {
    e.preventDefault();
    if (e.target.id === 'fc') { var v = document.getElementById('pin').value.replace(/\D/g, ''); if (v.length === 4) location.search = '?pin=' + v; }
    if (e.target.id === 'fn') { var f = document.getElementById('nm'), n = QUIZNAME.tidy(f.value), er = document.getElementById('nmE'); if (!n || !QUIZNAME.ok(n)) { er.hidden = false; f.value = ''; f.focus(); return; } me = { id: Math.random().toString(36).slice(2), name: n, score: 0, ans: {} }; save(); lastK = ''; drawP(); }
  });
  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b || !me) return;
    var w = where(T2); if (w.s !== 'ask' || me.ans[w.i]) return;
    var k = +b.dataset.a, ok = k === Q[w.i][2];
    me.ans[w.i] = [k, ok ? Math.round(500 + 500 * w.left / ASK) : 0]; me.score += me.ans[w.i][1]; save(); drawP();
  });
  if (T2) load();
  tell();
  drawP(); setInterval(drawP, 200);
})();
