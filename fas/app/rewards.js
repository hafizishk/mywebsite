/* FAS supporters' app: Rewards. Three tabs under a navy head: My rewards, Coupons, Quests (Hafiz's pick of
   8 December: option A's head, coupons and quests, option C's My rewards).
   My rewards: Points as one white card with the way to the next level, then level, caps and tier as three small cards,
   three shortcuts and the first coupons that are ready. Coupons: flat tiles, edge to edge, two across, each in its
   partner's own colour (sampled from the official logo; FAS's own are navy-2 and sky), grouped by where they are used.
   Coupons issued from the dashboard (fas-coupons) come first; the examples follow. Quests: what earns Points; a quest
   the app can already do is a link to it, one it cannot do yet is marked Soon.
   The example supporter, the coupons, the header, the bar and the sheet's workings are level.js; a coupon opens as a
   card and "Use now" tears its lower half (kept in fas-coupons-demo). Back goes to your card.
   Partners' logos are the official files (assets/partners/), untouched, on a light chip. No betting name gives a coupon.
   ?tab=coupons|quests · ?open=<coupon id> · ?in=1 · ?look=light · ?at=2026-12-06T09:00 */
(function () {
  'use strict';
  var L = FASL, esc = L.esc, I = L.I, q = new URLSearchParams(location.search), A = '../assets/';
  var ph = function (s) { return esc(s).replace(/\[[^\]]+\]/g, '<span class="fill">$&</span>'); };
  function now() { var d = q.get('at') ? new Date(q.get('at') + ':00+08:00') : new Date(); return isNaN(d) ? new Date() : d; }
  function sgDay(d) { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Singapore' }).format(d); }

  I.card = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="2.6"/><path d="M3.5 10h17M7 14.5h4"/></svg>';
  I.games = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.500"/><path d="M12 8.200l3.600 2.600-1.400 4.200H9.800l-1.400-4.200zM12 3.500v4.700M20 10l-4.400.800M17 19l-2.800-4M7 19l2.800-4M4 10l4.400.800"/></svg>';
  I.ticket = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.500 8.500a2 2 0 012-2h13a2 2 0 012 2V10a2 2 0 000 4v1.500a2 2 0 01-2 2h-13a2 2 0 01-2-2V14a2 2 0 000-4z"/><path d="M14.500 9v1.200M14.500 11.400v1.200M14.500 13.800V15"/></svg>';

  // ---- the partners' marks: the official file, cropped to the mark by its measured box, never redrawn ----
  // id: [file, width, height, the mark's box x0 y0 x1 y1, the file's own ground where it has one]
  var MARK = {
    adidas: ['adidas.png', 400, 300, 57, 63, 337, 240],
    hudl: ['hudl.png', 400, 300, 20, 88, 380, 207],
    msig: ['msig.png', 400, 300, 19, 81, 381, 219],
    playback: ['playback.png', 1200, 164, 0, 10, 1200, 155],
    polar: ['polar.png', 400, 300, 7, 38, 391, 258, 'own'],
    sportsg: ['sport-singapore.png', 400, 300, 52, 72, 356, 252],
    westpoint: ['westpoint.jpg', 640, 53, 109, 5, 534, 48, '#F7F7F7']
  };
  // a mark on its chip, at most h tall and w wide inside the chip's padding
  function logo(c, h, w, cls) {
    var m = MARK[c.p];
    if (!m) return '<span class="lg fas' + (cls ? ' ' + cls : '') + '"><img src="' + A + 'fas-crest.png" alt="FAS" style="height:' + (h + 14) + 'px;width:auto"></span>';
    var bw = m[5] - m[3], bh = m[6] - m[4], own = m[7] === 'own', ar = bw / bh, hh = h * (ar < 2.2 ? 1.7 : ar < 4 ? 1.3 : 1), k = Math.min(hh / bh, w / bw), pad = own ? 0 : Math.round(h * (ar < 2.2 ? .2 : .28));
    return '<span class="lg' + (own ? ' own' : '') + (cls ? ' ' + cls : '') + '" style="' + (m[7] && !own ? 'background:' + m[7] + ';' : '') + 'padding:' + pad + 'px ' + Math.round(pad * 1.25) + 'px">' +
      '<span style="width:' + (bw * k).toFixed(1) + 'px;height:' + (bh * k).toFixed(1) + 'px"><img src="' + A + 'partners/' + m[0] + '" alt="' + esc(c.who) + '" style="width:' + (m[1] * k).toFixed(1) + 'px;height:' + (m[2] * k).toFixed(1) + 'px;margin:-' + (m[4] * k).toFixed(1) + 'px 0 0 -' + (m[3] * k).toFixed(1) + 'px"></span></span>';
  }

  // ---- the coupons ----
  var WHERE = { home: 'At home', online: 'Online', ground: 'At the ground', any: 'Anywhere' };
  // "3 weeks left", from the last day
  function left(c) {
    if (!c.expires) return '[DATE]';
    var d = Math.round((new Date(c.expires + 'T12:00:00+08:00') - new Date(sgDay(now()) + 'T12:00:00+08:00')) / 864e5);
    if (d < 0) return 'Ended'; if (d === 0) return 'Ends today'; if (d === 1) return '1 day left';
    if (d < 14) return d + ' days left';
    if (d < 63) return Math.floor(d / 7) + ' weeks left';
    return Math.floor(d / 30.4) + ' months left';
  }
  // the small pill on a tile: the time left, or what stands in its way
  function pill(c) { var s = L.state(c); return s === 'lock' ? 'Level ' + c.lv : s === 'mem' ? 'Members only' : s === 'used' ? 'Used' : s === 'expired' ? 'Ended' : left(c); }
  // a partner's ground and ink, sampled from its logo file. Sport Singapore's mark is on white, as it is drawn.
  var TINT = { msig: 'k-msig', playback: 'k-black', adidas: 'k-black', hudl: 'k-hudl', westpoint: 'k-pale', polar: 'k-polar', sportsg: 'k-white' };
  var fasN = 0;
  function tile(c) {
    var s = L.state(c), k = TINT[c.p] || (fasN++ % 2 ? 'k-sky' : 'k-navy');
    return '<button class="t ' + k + ' ' + s + '" data-c="' + esc(c.id) + '">' + logo(c, 20, 104) +
      '<b>' + ph(c.t) + '</b><span class="t-c">' + ph(c.cond) + '</span>' +
      '<span class="t-p">' + (s === 'lock' || s === 'mem' ? I.lock : '') + esc(pill(c)) + '</span></button>';
  }

  // ---- quests: what earns Points. The figures are the SPL app's (docs/GAMIFICATION.md 3.2), proposed; the rest are for Hafiz to set.
  // Done or to do is the example supporter's, as "What earned your Points" on the card (level.js).
  // href: where the app already does it. Without one the app cannot do it yet, and the row says Soon.
  var QUESTS = [
    { t: 'Play the half-time quiz', r: 'match', d: 'At half time on matchday', pts: 30, w: 'home' },
    { t: 'Vote for player of the match', r: 'match', d: 'From the 75th minute', pts: 50, w: 'home' },
    { t: 'Read the match report', r: 'match', d: 'After the final whistle', pts: 10, w: 'home' },
    { t: 'Predict the score', r: 'match', d: 'Before kick-off', pts: 25, w: 'home', done: 1, href: 'index.html', at: '#predict' },
    { t: 'Get the score right', r: 'match', d: 'Added at full time', pts: 100, w: 'home', done: 1, href: 'index.html', at: '#predict' },
    { t: 'Open the app', r: 'day', d: 'Once a day', pts: 10, w: 'home', done: 1, href: 'index.html' },
    { t: 'Follow a team', r: 'once', d: 'Each team, five at most', pts: 20, w: 'home', done: 1, href: 'settings.html', at: '#st-teams' },
    { t: 'Turn match alerts on', r: 'once', d: 'Each team you follow', pts: 15, w: 'home', done: 1, href: 'settings.html' },
    { t: 'Check in at the ground', r: 'match', d: 'Two hours before kick-off', pts: 100, w: 'ground', done: 1, cap: 1, href: 'tickets.html' }
  ];
  if (window.FASwho && !FASwho.pts) QUESTS.forEach(function (x) { x.done = 0; });
  var NUM = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];

  // ---- the screen ----
  var TABS = [['mine', 'My rewards'], ['coupons', 'Coupons'], ['quests', 'Quests']];
  var tab = TABS.some(function (t) { return t[0] === q.get('tab'); }) ? q.get('tab') : 'mine';
  function head() {
    return '<div class="ah">' + L.head('card.html', 'your card') + '<h1>Rewards</h1><div class="at" role="tablist" aria-label="Rewards">' + TABS.map(function (t) {
      return '<button role="tab" aria-selected="' + (t[0] === tab) + '" data-tab="' + t[0] + '"' + (t[0] === tab ? ' class="on"' : '') + '>' + t[1] + '</button>'; }).join('') + '</div></div>';
  }
  var SHORT = [['card.html', '', I.card, 'Your card'], ['index.html', '#predict', I.games, 'Matchday games'], ['tickets.html', '', I.ticket, 'Your tickets']];
  function mine() {
    var n = L.capNext, m = L.coupons.filter(function (c) { return L.state(c) === 'ready'; });
    return '<section class="cm">' +
      '<a class="cm-p" href="points.html' + L.keep() + '" aria-label="Points history"><p>Points<span>History' + I.go + '</span></p><strong>' + ((L.level - 1) * L.per + L.into) + '</strong>' +
        '<div class="cm-b"><i style="width:' + Math.round(L.into / L.per * 100) + '%"></i></div>' +
        '<p class="cm-l"><span>Level ' + L.level + '</span><span>' + L.toGo + ' Points to level ' + (L.level + 1) + '</span></p></a>' +
      '<div class="cm-3">' +
        '<a class="lv" href="card.html' + L.keep() + '"><strong>' + L.level + '</strong><b>Level</b><small>From home or the ground</small></a>' +
        '<a href="card.html' + L.keep() + '"><strong>' + L.caps + '</strong><b>Caps</b><small>' + (!FASwho.tier ? Math.max(0, 10 - L.caps) + ' more to a year as a Member' : n ? (n[0] - L.caps) + ' more to ' + esc(L.lower(n[1])) : 'For the stadium') + '</small></a>' +
        '<a class="tr" href="card.html' + L.keep() + '"><strong><img src="' + A + 'fas-crest.png" alt="" width="40" height="40"></strong><b>' + esc(L.tier[0]) + '</b><small>' + ph(L.tier[1]) + '</small></a>' +
      '</div>' +
      '<div class="rs">' + SHORT.map(function (s) { return '<a href="' + s[0] + L.keep() + s[1] + '"><i>' + s[2] + '</i>' + s[3] + '</a>'; }).join('') + '</div>' +
      '<div class="sh"><h2>My coupons</h2><button data-tab="coupons">See all</button></div>' +
      (m.length ? '<ul class="cm-c">' + m.slice(0, 3).map(function (c) {
        return '<li><button class="w-' + c.w + '" data-c="' + esc(c.id) + '"><span class="r-l">' + logo(c, 14, 62) + '</span><span class="r-t"><b>' + ph(c.t) + '</b><small>' + WHERE[c.w] + ' · ' + esc(left(c)) + '</small></span>' + I.go + '</button></li>'; }).join('') + '</ul>'
        : L.held().length ? '<ul class="cm-c held">' + L.held().slice(0, 3).map(function (c) {
          return '<li><button class="w-' + c.w + '" data-c="' + esc(c.id) + '"><span class="r-l">' + logo(c, 14, 62) + '</span><span class="r-t"><b>' + ph(c.t) + '</b><small>Members only · Level ' + c.lv + '</small></span>' + I.lock + '</button></li>'; }).join('') + '</ul>' +
          '<a class="cm-j" href="' + L.join() + '"><b>Join as a Member</b><span>to use what your level unlocks</span>' + I.go + '</a>'
        : '<p class="cm-0">No coupons yet. They come with each level.</p>') + '</section>';
  }
  function coupons() {
    fasN = 0;
    var G = [['home', 'At home', 'A code to type in when you order'], ['online', 'Online', 'A code for the website'], ['ground', 'At the ground', 'Shown on your phone']];
    var grid = function (h, sub, list) { return list.length ? '<h2 class="ag">' + h + '<span>' + sub + '</span></h2><div class="g' + (list.length % 2 ? ' odd' : '') + '">' + list.map(tile).join('') + '</div>' : ''; };
    return '<section class="ac">' + grid('From FAS', 'Sent to you', L.coupons.filter(function (c) { return c.live; })) + G.map(function (g) {
      return grid(g[1], g[2], L.coupons.filter(function (c) { return !c.live && (c.w === g[0] || (c.w === 'any' && g[0] === 'home')); }));
    }).join('') + '</section>';
  }
  function quests() {
    var row = function (x) {
      var soon = !x.href;
      var inner = '<i>' + (x.done ? I.tick : '') + '</i><span><b>' + esc(x.t) + '</b><small>' + WHERE[x.w] + ' · ' + esc(x.d) + '</small></span>' +
        '<em>' + (x.pts == null ? '<span class="fill">[POINTS]</span>' : '+' + x.pts) + (x.cap ? '<u>and a cap</u>' : '') + (soon ? '<s>Soon</s>' : '') + '</em>' + (soon ? '' : I.go);
      return '<li class="' + (x.done ? 'done' : 'todo') + (soon ? ' soon' : '') + '">' + (soon ? '<div>' + inner + '</div>' : '<a href="' + x.href + L.keep() + (x.at || '') + '">' + inner + '</a>') + '</li>';
    };
    // most quests repeat (Hafiz, 8 December): grouped by how often, and a tick means done for this match or for today
    var G = [['match', 'Every match', 'Ticks clear for the next match'], ['day', 'Every day', 'Ticks clear tomorrow'], ['once', 'Once', '']];
    return '<section class="aq"><p class="aq-i">Quests earn Points, and Points raise your level. Most can be done again, at every match or every day. Checking in at the ground also earns a cap.</p>' +
      G.map(function (g) { var L2 = QUESTS.filter(function (x) { return x.r === g[0]; }); return '<h2 class="ag">' + g[1] + '<span>' + g[2] + '</span></h2><ul>' + L2.map(row).join('') + '</ul>'; }).join('') +
      '<p class="aq-n">Points shown as figures are proposed values.</p></section>';
  }
  // the one quiet line; once a coupon has been used on this phone, the way to put the demonstration back
  function note() {
    var used = L.coupons.some(function (c) { return L.usedAt(c); });
    return '<p class="note">Example. Nothing here is agreed with any partner.' + (used ? ' <button data-reset>Start again</button>' : '') + '</p>';
  }

  // ---- a coupon, opened: the card that tears, with the mark at its head ----
  // an example code, made from the coupon's own id so it stays the same each time
  function code4(id) { var h = 0; String(id).split('').forEach(function (ch) { h = (h * 31 + ch.charCodeAt(0)) >>> 0; }); return 'FAS-' + ('00000' + h.toString(36).toUpperCase()).slice(-5); }
  var WORD = { ready: 'Ready', used: 'Used', expired: 'Expired' };
  function panel(c) {
    var s = L.state(c), code = c.use === 'code', mem = s === 'mem', lock = s === 'lock', away = lock ? (c.lv - L.level - 1) * L.per + L.toGo : 0;
    return '<div class="sc ' + s + (code ? ' code' : '') + '" role="dialog" aria-modal="true" aria-label="Coupon"><button class="sh-x" data-shut aria-label="Close">' + I.x + '</button>' +
      '<div class="sc-a">' + logo(c, 22, 120, 'sc-l') + '<small>' + ph(c.by) + (c.src ? ' · ' + esc(c.src) : '') + ' · ' + WHERE[c.w] + '</small><b>' + ph(c.t) + '</b>' +
        (c.live ? (c.gives ? '<p class="g">' + ph(c.gives) + '</p>' : '') + '<p>' + esc(c.why) + '. One use.</p>' : '<p>' + ph(c.terms || '[TERMS]') + '</p>') +
        '<p class="e">' + ph(L.line(c)) + '</p></div>' +
      '<div class="sc-b">' + (mem ? '<p class="sc-lk">' + I.lock + '<b>Members only</b><span>Your level has unlocked it</span></p>' : lock ? '<p class="sc-lk">' + I.lock + '<b>Unlocks at level ' + c.lv + '</b><span>' + away + ' Points to go</span></p>'
        : (code ? '<p class="sc-k">Your code</p>' : L.qr()) + '<p class="sc-c">' + esc(code4(c.id)) + '</p>' + (s !== 'ready' ? '<em>' + WORD[s] + '</em>' : '')) + '</div>' +
      (mem ? '<a class="btn" href="' + L.join() + '">Join as a Member</a><p class="sc-f">A level\'s rewards are for Members. Yours are kept for you.</p>'
        : lock ? '<p class="sc-f">Points come from taking part, at home or at the ground. See Quests.</p>'
        : s === 'ready' ? '<button class="btn" data-use>Use now</button><p class="sc-f">' + (code ? 'Type the code in when you order, then press Use now. A coupon is used once.' : c.live ? 'Show this at the counter. Staff scan it once.' : 'Press Use now in front of the staff. A coupon is used once.') + '</p>'
        : '<p class="sc-f done">' + (s === 'used' ? esc(L.line(c)) + '. It cannot be used again.' : 'This coupon ended before it was used.') + '</p>') + '</div>';
  }

  var pg = document.getElementById('pg');
  function render() {
    pg.innerHTML = L.signedIn ? head() + (tab === 'coupons' ? coupons() : tab === 'quests' ? quests() : mine()) + note()
      : L.out('card.html', 'your card', 'Rewards', 'Sign up to see your rewards and coupons.');
  }
  render();
  document.getElementById('bar').innerHTML = L.bar();
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-tab]'); if (!el) return;
    tab = el.dataset.tab;
    var u = new URLSearchParams(location.search); u.set('tab', tab); u.delete('open'); try { history.replaceState(history.state, '', '?' + u); } catch (x) {}
    render(); window.scrollTo(0, 0);
    var t = pg.querySelector('[role=tab][aria-selected=true]'); if (t) t.focus({ preventScroll: true });
  });
  L.wire(panel, function () { var y = window.scrollY; render(); window.scrollTo(0, y); });
})();
