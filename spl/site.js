/* The league's site (Hafiz, 12 Nov: the Premier League's structure in the Daylight look, option A). One IIFE like app.js:
   a page per query (?news, ?article=id, ?fixtures=7, ?table, ?stats, ?clubs, ?club=LCS, ?watch; none = Home), rendered from
   data.js and the office's store (news and the lead story, the awards, a console game's score, moved fixtures, the
   partners, the shop link). It re-renders when the store changes: the admin on this browser, or the backend over
   cloud.js. What the current spl.sg carries (12 Nov captures) is here in the same places: next match, the round's
   fixtures, latest news, standings, highlights, follow, the app, the official partners, the footer's columns. */
(function () {
  'use strict';
  const C = SPL.clubs, E = SPLSTORE.esc, el = document.getElementById('site');
  let D = SPLSTORE.read();
  const q = new URLSearchParams(location.search);
  const PAGE = ['article', 'news', 'fixtures', 'table', 'stats', 'clubs', 'club', 'watch', 'match', 'spl2'].find(k => q.has(k)) || 'home';
  const TODAY = SPLSTORE.today(), MW = SPLSTORE.roundOf(TODAY);
  const TRIP = 'https://sg.trip.com/sale/w/25538/singapore-premier-league-tickets.html?locale=en-SG';
  const YT = 'https://www.youtube.com/@sgpremierleague';
  const FORM = { W: '#3DD68C', D: '#A9A6C9', L: '#E8363D' };
  // each club's colour, deep enough to read on the paper (the app's Daylight accents in spl.css)
  const TINT = { GEY: '#00753A', TAM: '#8F7000', LCS: '#1E50C8', JUR: '#C9540F', BKF: '#C8161D', TPU: '#8A5A1E', HGU: '#B86200', YLS: '#C4102A' };
  // the SPL channel's highlights (youtube.com/@sgpremierleague), the app's list (SPLVID in app.js); local thumbnails where the league's were supplied
  // newest first; 29 Nov's from spl.sg's homepage (8 Dec)
  const VID = [['dr5QdmONbbQ', 31, 'Relentless defending on display!', '6:23'], ['_x3n88ucQis', 30, 'Shah Shahiran seals the win for Stags!', '4:54'], ['rHatnXZ0vR8', 29, 'Defences come out on top!', '6:08'], ['IA-ciWyIxLQ', 28, 'Eagles dominated the Jaguars!', '7:43'], ['2jwDrwxJ_vg', 27, 'Sailors spark a second-half riot!', '6:20'], ['eW2CQKHAAs0', 26, 'Unstoppable Stags on fire!', '5:30'], ['M-evG2KENFM', 25, 'Jaguars overpower Young Lions in a thriller!', '5:13'], ['s7TfKG_7aPE', 24, 'Daniel Goh brace in vain as FC Jurong edge thriller!', '5:33'], ['q5OX72Mnf58', 22, 'Sailors run riot with a four goal clean sheet!'], ['x53eqDIec5o', 23, 'An eastern derby draw to remember!'], ['A32RF61a_5E', 21, 'Hisatoshi brace seals first win of the season!', '8:53'], ['btP7W9bbTsw', 20, 'Chaos and offside drama in stoppage time!', '7:16'], ['LPIRSVkUwSU', 19, 'Yang Hyeonju brace secures 3-0 victory!', '5:26'], ['xnJWW1HOpKo', 18, 'Stags’ first-half surge secures away points!', '5:36'], ['1Fkaos7SD_I', 17, 'Sailors cruise to 6-0 rout over the Jaguars', '7:43'], ['rj12dhsw2VM', 16, 'Balestier’s early double seals away win!'], ['ISYuWFhrCVQ', 15, 'Sailors clean sheet on away ground!'], ['5xO_KqatlIs', 14, 'The Stags put 4 goals past Young Lions!'], ['Nv1N4147FNM', 13, 'Blown chances lead to stalemate!'], ['Qc9SQMgN0Vk', 12, 'Fukashiro & Masogo secure home win!'], ['Zw4hvcP_cwM', 11, 'Balestier’s defense and keeper deny Hougang']];
  // each game's post-match interviews on the SPL channel (the app's SPLVID; Matchweeks 7–8 read 21 Dec)
  const PM = { 18: 'a-UGepWO0ZE', 19: 'mE_rmKjzrBo', 20: 'jPw4dvqIWrM', 21: 'oJzXdWWK4ds', 22: '4rPzpywyiSc', 23: 'uOw34URcnck', 24: 'QaKUmjAuSF4', 25: 'e2Ixnh7q-64', 26: 'SLvF35tkc9M', 27: 'Eu_I1qFrVZ0', 28: 'N-Do9Ig_oZ4', 29: '2-xPZF9GRL0', 30: '8_eK1tUqTZs', 31: '8A2sbOxC90s' };
  // Home's Highlights row, in spl.sg's own order (their homepage, read 21 Dec): [YouTube id, game or null, title, length, kind]
  const LATEST = [['_-qrRNkheMk', null, 'Off-Pitch Cuts: Episode 05 ft. Oakley Cannonier', '9:44', 'Off-Pitch Cuts · Hougang'], ['8A2sbOxC90s', 31, 'Post-match: Young Lions v Lion City Sailors', '5:56', 'Post-match'],
    ['dr5QdmONbbQ', 31, 'Relentless defending on display!', '6:23', 'Highlights'], ['8_eK1tUqTZs', 30, 'Post-match: Tampines Rovers v FC Jurong', '4:03', 'Post-match'], ['_x3n88ucQis', 30, 'Shah Shahiran seals the win for Stags!', '4:54', 'Highlights']];
  const OFFPITCH = [['_-qrRNkheMk', 'Episode 05 ft. Oakley Cannonier', 'HGU', '9:44']];
  const POST = [['8A2sbOxC90s', 31], ['8_eK1tUqTZs', 30], ['4rPzpywyiSc', 22], ['uOw34URcnck', 23], ['oJzXdWWK4ds', 21], ['jPw4dvqIWrM', 20], ['mE_rmKjzrBo', 19], ['a-UGepWO0ZE', 18]];
  const TH = { 21: 'hgu-0-2-yls', 18: 'jur-2-3-tam', 19: 'gey-3-0-hgu', 20: 'tpu-1-1-jur', 17: 'lcs-6-0-tpu' };
  const thumb = (id, mi) => TH[mi] ? `assets/thumbnails/${TH[mi]}.png` : `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  const PIC = { 'bn-DERBY': 'assets/news/eastern-derby-poster.png', 'bn-SAILORS': 'assets/news/sailors-celebration.png' };
  const ICON = {
    play: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
    bag: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5.5 8h13l-1.2 12.5H6.7z"/><path d="M9 8a3 3 0 016 0"/></svg>',
    phone: '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18h3"/></svg>',
    yt: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M23 7.2a3 3 0 00-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 001 7.2 31 31 0 00.5 12a31 31 0 00.5 4.8 3 3 0 002.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 002.1-2.1 31 31 0 00.5-4.8 31 31 0 00-.5-4.8zM9.7 15.1V8.9l6 3.1z"/></svg>',
    ig: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    fb: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M14 8h3V4h-3a4 4 0 00-4 4v2H7v4h3v8h4v-8h3l1-4h-4V8z"/></svg>',
    tt: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M16 3c.3 2.3 1.7 3.8 4 4v3.4c-1.5 0-2.9-.5-4-1.3V15a6 6 0 11-6-6v3.4a2.6 2.6 0 102.6 2.6V3H16z"/></svg>'
  };

  // ---------- helpers ----------
  const crest = (k, px) => `<span class="crest cr-${k}" style="width:${px}px;height:${px}px" role="img" aria-label="${C[k].name}"></span>`;
  const short = k => C[k].short;
  const fmt = (iso, o) => new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', o || { weekday: 'short', day: 'numeric', month: 'short' });
  const ko = m => String(m[7] || '').replace(/^\w+ /, '').replace('PM', 'pm').replace('AM', 'am');
  const sname = (k, n) => (SPL.squads[k].find(p => p[0] === n) || [n, '#' + n])[1];
  const FAM1 = ['Kim', 'Yang', 'Cho', 'Lee', 'Seo', 'Song', 'Park', 'Woo', 'Xia'];
  const BACK = { 'Shawal Anuar': 'Shawal', 'Hariss Harun': 'Hariss', 'Faris Ramli': 'Faris', 'Sahil Suhaimi': 'Sahil', 'Tajeli Salamat': 'Tajeli', 'Fairuz Fazli': 'Fairuz', 'Shah Shahiran': 'Shahiran', 'Amirul Adli': 'Amirul', 'Azim Akbar': 'Azim', 'Ilhan Fandi': 'Ilhan' };
  const back = n => { const b = n.replace(/ \((og|pen)\)/, ''); if (BACK[b]) return BACK[b]; const w = b.split(' '); return w.length < 2 ? b : FAM1.includes(w[0]) ? w[0] : w[w.length - 1]; };
  const mark = n => / \(og\)/.test(n) ? ' (og)' : / \(pen\)/.test(n) ? ' (pen)' : '';
  const evSort = (a, b) => (a[0] - b[0]) || (a[1] - b[1]) || ((a[2] || 0) - (b[2] || 0));
  const minLabel = e => e[2] ? `${e[1]}+${e[2]}` : String(e[1]);
  const goalOf = e => [sname(e[8] || e[4], e[5]) + (e[7] === 'og' ? ' (og)' : e[7] === 'pen' ? ' (pen)' : ''), minLabel(e), e[4], e[6] && e[7] !== 'og' ? sname(e[4], e[6]) : ''];
  const fromEvents = (m, ev) => { const sc = [0, 0], goals = []; ev.slice().sort(evSort).forEach(e => { if (e[3] === 'G') { sc[e[4] === m[2] ? 0 : 1]++; goals.push(goalOf(e)); } }); return { sc, goals }; };
  // a game's result: FAS's console first (a game it is running or has finished), then MW6's sourced Sunday timelines, then data.js
  function resultOf(i) {
    const m = SPL.matches[i], A = D.live[i];
    // a finished game with an official result (data.js, from spl.sg's roundups) shows that; the console wins while a game is on or has no official result
    if (A && A.phase && A.phase !== 'pre' && !(A.phase === 'FT' && m[4]) && !(A.phase !== 'FT' && A.t0 && Date.now() - A.t0 > 4 * 36e5)) {
      const ft = A.phase === 'FT'; let clock = 'HT';
      if (A.phase === '1H' || A.phase === '2H') { const n = A.base + Math.floor(Math.max(0, Date.now() - A.t0) / 60000) + 1, cap = A.phase === '1H' ? 45 : 90; clock = n > cap ? `${cap}+${n - cap}'` : `${n}'`; } else if (ft) clock = 'FT';
      return Object.assign(fromEvents(m, A.ev), { ft, clock, live: !ft, console: true });
    }
    if (SPL.feeds[i]) return Object.assign(fromEvents(m, SPL.feeds[i]), { ft: true, clock: 'FT', live: false });
    return m[4] ? { sc: m[4], goals: (m[6] || []).map(g => [g[0], g[1], g[2], '']), ft: true, clock: 'FT', live: false } : null;
  }
  const played = () => SPL.matches.map((m, i) => ({ m, i, r: resultOf(i) })).filter(x => x.r && x.r.ft);
  const anyLive = () => SPL.matches.some((m, i) => { const r = resultOf(i); return r && r.live; });
  const formL = k => played().filter(x => x.m[2] === k || x.m[3] === k).slice(-5).map(({ m, r }) => { const h = m[2] === k, gf = h ? r.sc[0] : r.sc[1], ga = h ? r.sc[1] : r.sc[0]; return gf > ga ? 'W' : gf < ga ? 'L' : 'D'; });
  function table() {
    const t = SPL.table.map(r => r.slice()), base = SPL.table.map(r => r[0]);
    SPL.matches.forEach((m, i) => { if (i < 22) return; const r = resultOf(i); if (!r) return; const H = t.find(x => x[0] === m[2]), A = t.find(x => x[0] === m[3]); [[H, r.sc[0], r.sc[1]], [A, r.sc[1], r.sc[0]]].forEach(([x, f, g]) => { x[1]++; x[5] += f; x[6] += g; if (f > g) x[2]++; else if (f === g) x[3]++; else x[4]++; }); });
    const pts = r => r[2] * 3 + r[3];
    t.sort((x, y) => pts(y) - pts(x) || (y[5] - y[6]) - (x[5] - x[6]) || y[5] - x[5] || base.indexOf(x[0]) - base.indexOf(y[0]));
    return t.map((r, i) => ({ pos: i + 1, code: r[0], name: short(r[0]), p: r[1], w: r[2], d: r[3], l: r[4], gf: r[5], ga: r[6], gd: (r[5] - r[6] > 0 ? '+' : '') + (r[5] - r[6]), pts: pts(r), form: formL(r[0]), move: base.indexOf(r[0]) - i, live: !!SPL.matches.find((m, j) => (m[2] === r[0] || m[3] === r[0]) && (resultOf(j) || {}).live) }));
  }
  const posOf = (T, k) => { const r = T.find(x => x.code === k); return `${r.pos}${['st', 'nd', 'rd'][r.pos - 1] || 'th'} · ${r.pts} pts`; };
  // scorers and assists: spl.sg's list (data.js) plus the goals of games it does not yet hold: MW6's Sunday games and the console's
  const tally = (list, add) => { const m = new Map(list.map(([n, k, g]) => [n, [n, k, g]])); add.forEach(([n, k]) => { if (!n) return; const r = m.get(n) || [n, k, 0]; r[2]++; m.set(n, r); }); return [...m.values()].sort((a, b) => b[2] - a[2]); };
  // spl.sg's lists (data.js) count every game up to SPL.statsFrom; later games add their goals from the console or data.js
  const extra = () => SPL.matches.flatMap((m, i) => i < (SPL.statsFrom || 1e9) ? [] : (resultOf(i) || { goals: [] }).goals);
  const scorers = () => tally(SPL.scorers, extra().filter(g => !/\(og\)/.test(g[0])).map(g => [g[0].replace(' (pen)', ''), g[2]]));
  const assists = () => tally(SPL.assists, extra().map(g => [g[3], g[2]]));
  const NEWS = () => D.news.filter(n => SPLSTORE.isOut(n)).sort((a, b) => b.date.localeCompare(a.date));
  const LEAD = () => D.news.find(n => n.id === D.lead && SPLSTORE.isOut(n)) || NEWS()[0];
  const pic = n => { const a = SPLSTORE.picsOf(n).map(SPLSTORE.picUrl).filter(Boolean); return a[0] || PIC[n.img] || ''; };
  const plPic = (k, n) => ({ TAM: [25], GEY: [18], JUR: [7] }[k] || []).includes(n) || k === 'LCS' ? `assets/players/${k}/${n}.png` : '';
  const byMw = mw => SPL.matches.map((m, i) => [m, i]).filter(([m]) => m[0] === mw);
  const upcoming = () => SPL.matches.map((m, i) => [m, i]).filter(([m, i]) => !resultOf(i) && m[1] >= TODAY && !/^Postponed/.test(m[7] || '')).sort((a, b) => a[0][1].localeCompare(b[0][1]) || a[1] - b[1]);
  const nextUp = () => { const live = SPL.matches.map((m, i) => [m, i]).find(([m, i]) => (resultOf(i) || {}).live); return live || upcoming()[0]; };
  const lastRound = () => { const p = played(); return p.length ? Math.max(...p.map(x => x.m[0])) : 1; };
  const href = (k, v) => `site.html?${k}${v !== undefined ? '=' + v : ''}`;
  const matchHref = i => `site.html?match=${i}`;
  const appHref = i => `index.html?match=${i}`;

  // ---------- pieces ----------
  const NAV = [['Home', 'site.html'], ['News', href('news')], ['Fixtures', href('fixtures')], ['Table', href('table')], ['Stats', href('stats')], ['Clubs', href('clubs')], ['Watch', href('watch')], ['SPL 2', href('spl2')]];
  const navOn = { home: 'Home', news: 'News', article: 'News', fixtures: 'Fixtures', table: 'Table', stats: 'Stats', clubs: 'Clubs', club: 'Clubs', watch: 'Watch', match: 'Fixtures', spl2: 'SPL 2' }[PAGE];
  const main = h => pTop() + `<main class="p-main">${h}</main>` + pFoot();
  const title = (t, k) => `<div class="p-title"><small>${k || 'AIA Singapore Premier League 2026/27'}</small><h1 class="p-h1">${t}</h1></div>`;
  const FL = { W: 'Win', D: 'Draw', L: 'Loss' };
  const resOf = (k, m, r) => { if (!r || !r.ft) return ''; const h = m[2] === k, f = h ? r.sc[0] : r.sc[1], a = h ? r.sc[1] : r.sc[0]; return f > a ? 'W' : f < a ? 'L' : 'D'; };
  // a side's scorers, grouped by player the way spl.sg writes them: Nishido 5', 73' · Mance 37' (pen)
  const scorerList = (r, k) => { const by = new Map(); r.goals.filter(g => g[2] === k).forEach(g => { const n = back(g[0]) + mark(g[0]).replace(' (pen)', ''), x = by.get(n) || []; x.push(g[1] + "'" + (/\(pen\)/.test(g[0]) ? ' (pen)' : '')); by.set(n, x); });
    return [...by].map(([n, mins]) => `${E(n)} ${mins.join(', ')}`).join('<br>'); };
  // a fixture or result row: crests and names either side, the score or kick-off in the middle, the ground and tickets under it
  const fixRow = ([m, i], k) => { const r = resultOf(i), mv = SPLSTORE.moveOf(i), post = /^Postponed/.test(m[7] || ''), res = k ? resOf(k, m, r) : '';
    return `<a class="p-fr" href="${matchHref(i)}"><span class="p-ft">${short(m[2])}${crest(m[2], 30)}</span><span class="p-fm${r && r.live ? ' live' : ''}">${post ? '<b class="p-pp">Postponed</b>' : r ? `<b>${r.sc[0]}–${r.sc[1]}</b>` : `<b class="p-ko">${ko(m)}</b>`}<small>${post ? 'Date to follow' : r ? (r.live ? `Live · ${r.clock}` : 'Full time') : fmt(m[1])}</small></span><span class="p-ft r">${crest(m[3], 30)}${short(m[3])}</span>
      ${r && r.goals.length ? `<span class="p-fsc"><span>${scorerList(r, m[2])}</span><i></i><span>${scorerList(r, m[3])}</span></span>` : ''}
      <small class="p-fv">${res ? `<i class="p-res p-${res}">${FL[res]}</i>` : ''}${E(m[5])}${mv && !post ? ` · <em>Moved from ${fmt(mv.was)}</em>` : ''}${!r && !post && !k ? ' · <span>Tickets on Trip.com</span>' : ''}</small></a>`; };
  const tableCard = (T, n) => `<div class="p-card p-tab"><div class="p-sec"><h3>Table</h3><a href="${href('table')}">Full table</a></div><div class="p-tr p-h"><span>Pos</span><span>Club</span><span>Pl</span><span>GD</span><span>Pts</span></div>${T.slice(0, n).map(r => `<a class="p-tr" href="${href('club', r.code)}"><span class="p-ps">${String(r.pos).padStart(2, '0')}<i class="${r.move > 0 ? 'up' : r.move < 0 ? 'dn' : 'lv'}"></i></span><span class="p-cl">${crest(r.code, 26)}${r.name}</span><span>${r.p}</span><span>${r.gd}</span><b>${r.pts}</b></a>`).join('')}</div>`;
  const nextCard = () => { const nx = nextUp(); if (!nx) return ''; const [m, i] = nx, r = resultOf(i), T = table();
    return `<div class="p-card p-next"><div class="p-sec"><h3>${r && r.live ? 'Live now' : 'Next match'}</h3><small>Matchweek ${m[0]}</small></div>
      <div class="p-nx"><span>${crest(m[2], 60)}<b>${short(m[2])}</b><small>${posOf(T, m[2])}</small></span><span class="p-nk">${r ? `<b>${r.sc[0]}–${r.sc[1]}</b><small>${r.live ? r.clock : 'Full time'}</small>` : `<b>${ko(m)}</b><small>${fmt(m[1], { weekday: 'long', day: 'numeric', month: 'short' })}</small>`}</span><span>${crest(m[3], 60)}<b>${short(m[3])}</b><small>${posOf(T, m[3])}</small></span></div>
      <small class="p-nv">${E(m[5])}</small><div class="p-row"><a class="p-b1" href="${matchHref(i)}">Match centre</a>${r ? '' : `<a class="p-b2" href="${TRIP}" target="_blank" rel="noopener">Tickets</a>`}</div></div>`; };

  // ---------- pages ----------
  function news() {
    const list = NEWS(), L = LEAD();
    return main(title('News') + `<a class="p-card p-lead p-wide" href="${href('article', E(L.id))}"><span class="p-im" style="${pic(L) ? `background-image:url(${pic(L)})` : ''}"></span><span class="p-lt"><small>${E(L.tag)} · ${fmt(L.date)}</small><b>${E(L.title)}</b><span>${E(L.dek)}</span></span></a>
      <div class="p-grid4">${list.filter(n => n.id !== L.id).map(n => pNews(n, 170)).join('')}</div>`);
  }
  function article() {
    const n = D.news.find(x => x.id === q.get('article') && SPLSTORE.isOut(x));
    if (!n) return main(title('This story has been taken down', 'News') + `<a class="p-b2" href="${href('news')}" style="align-self:flex-start">All news</a>`);
    const ph = SPLSTORE.picsOf(n).map(SPLSTORE.picUrl); let k = 0;
    const body = E(n.body).split(/\n\s*\n/).map(p => { const t = p.trim();
      if (t === '[PHOTO]') { k++; return ph[k] ? `<img src="${ph[k]}" alt="">` : ''; }
      if (/ \| /.test(t) && /\d-\d/.test(t)) return `<p class="p-asc">${t.replace(/ \| /g, ' · ')}</p>`;
      if (/’/.test(t) && !/[.!?]$/.test(t)) return `<p class="p-agl">${t}</p>`;
      if (t.length < 70 && !/[.!?…]$/.test(t) && !/^SINGAPORE/.test(t)) return `<h3>${t}</h3>`;
      return `<p>${p.replace(/\n/g, '<br>')}</p>`; }).join('');
    const more = NEWS().filter(x => x.id !== n.id).slice(0, 3);
    return main(`<div class="p-cols2"><article class="p-art"><small class="p-tag">${E(n.tag)} · ${fmt(n.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</small><h1>${E(n.title)}</h1><p class="p-dek">${E(n.dek)}</p>
      ${pic(n) ? `<img class="p-hero" src="${pic(n)}" alt="">` : ''}<div class="p-body">${body}</div><small>Football Association of Singapore</small>
      ${n.match !== null && SPL.matches[n.match] ? `<a class="p-b2" href="${matchHref(n.match)}">Match centre: ${short(SPL.matches[n.match][2])} v ${short(SPL.matches[n.match][3])}</a>` : ''}</article>
      <aside class="p-side">${more.length ? `<div>${pSec('More news', 'All news', href('news'))}<div class="p-stack">${more.map(x => pNews(x, 150)).join('')}</div></div>` : ''}${tableCard(table(), 8)}</aside></div>`);
  }
  // fixtures (Hafiz, 12 Nov: the 22-round strip was too long): one round named with its dates, arrows to step, every round in a menu
  function fixtures() {
    const mws = [...new Set(SPL.matches.map(m => m[0]))].sort((a, b) => a - b), want = +q.get('fixtures') || MW, mw = mws.includes(want) ? want : MW;
    const list = byMw(mw).sort((a, b) => a[0][1].localeCompare(b[0][1])), days = [...new Set(list.map(([m]) => m[1]))].sort(), j = mws.indexOf(mw), lr = lastRound();
    const span = d => fmt(d, { weekday: 'short', day: 'numeric', month: 'short' }), dates = days.length ? (days.length > 1 ? `${span(days[0])} – ${span(days[days.length - 1])}` : span(days[0])) : '';
    const step = (n, l, a) => n ? `<a class="p-arrow" href="${href('fixtures', n)}" aria-label="${l}">${a}</a>` : `<span class="p-arrow off">${a}</span>`;
    return main(title('Fixtures & results') + `<div class="p-pick">${step(mws[j - 1], 'Previous matchweek', '‹')}
        <details class="p-mwm"><summary><b>Matchweek ${mw}</b><small>${dates}${mw === MW ? ' · the round in play' : mw <= lr ? ' · played' : ''}</small></summary>
          <div class="p-card p-mwg"><small>Jump to a matchweek</small><div>${mws.map(n => `<a class="${n === mw ? 'on' : n <= lr ? 'done' : ''}" href="${href('fixtures', n)}">${n}</a>`).join('')}</div></div></details>
        ${step(mws[j + 1], 'Next matchweek', '›')}</div>
      <div class="p-cols2"><div class="p-card p-fl">${days.map(d => `<small class="p-day">${fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })}</small>` + list.filter(([m]) => m[1] === d).map(x => fixRow(x)).join('')).join('')}</div>
      <aside class="p-side">${nextCard()}${tableCard(table(), 8)}</aside></div>`);
  }
  function tablePage() {
    const T = table(), lr = lastRound();
    return main(title('Table') + `<div class="p-card p-full"><div class="p-sec"><h3>After Matchweek ${lr}</h3><small>Form: last five, oldest first</small></div>
      <div class="p-tr p-h"><span>#</span><span>Club</span><span>P</span><span>W</span><span>D</span><span>L</span><span>GF</span><span>GA</span><span>GD</span><span>Pts</span><span class="p-fo">Form</span></div>
      ${T.map(r => `<a class="p-tr" href="${href('club', r.code)}"><span>${r.pos}</span><span class="p-cl">${crest(r.code, 24)}<b>${E(C[r.code].name)}</b><i>${r.name}</i></span><span>${r.p}</span><span>${r.w}</span><span>${r.d}</span><span>${r.l}</span><span>${r.gf}</span><span>${r.ga}</span><span>${r.gd}</span><b>${r.pts}</b><span class="p-fo">${r.form.map(c => `<i class="p-res p-${c}">${c}</i>`).join('')}</span></a>`).join('')}</div>
      <p class="p-note">Points, then goal difference, then goals scored. The table matches spl.sg's after Matchweek ${lr}.</p>`);
  }
  // SPL 2 (Hafiz, 21 Dec): the reserve league, which spl.sg sends to fas.org.sg. Every game and the table from FAS's competition
  // page (spl2.js, written by tools/pull-spl2.py): the table counted from the results, the latest results as ticker cards, the
  // next games, then the whole season by month. Scores only: FAS publishes no scorers or line-ups for SPL 2.
  const TWO = window.SPL2 || null;
  function two2Table() {
    const t = {}; Object.keys(C).forEach(k => t[k] = { code: k, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, form: [] });
    TWO.matches.filter(m => m[3]).forEach(m => [[m[1], m[3][0], m[3][1]], [m[2], m[3][1], m[3][0]]].forEach(([k, f, a]) => { const r = t[k]; r.p++; r.gf += f; r.ga += a; if (f > a) r.w++; else if (f < a) r.l++; else r.d++; r.form.push(f > a ? 'W' : f < a ? 'L' : 'D'); }));
    return Object.values(t).map(r => Object.assign(r, { gdn: r.gf - r.ga, pts: r.w * 3 + r.d, form: r.form.slice(-5) })).sort((a, b) => b.pts - a.pts || b.gdn - a.gdn || b.gf - a.gf).map((r, i) => Object.assign(r, { pos: i + 1, gd: (r.gdn > 0 ? '+' : '') + r.gdn }));
  }
  const twoFix = m => `<div class="p-2f">${crest(m[1], 24)}<b>${short(m[1])}</b><span>${m[3] ? `<i>${m[3][0]}–${m[3][1]}</i>` : E(m[4].replace(':', '.'))}</span><b>${short(m[2])}</b>${crest(m[2], 24)}<small>${E(m[5].replace(/ Stadium$/, ''))}</small></div>`;
  const twoDays = list => [...new Set(list.map(m => m[0]))].map(d => `<small class="p-day">${fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })}</small>` + list.filter(m => m[0] === d).map(twoFix).join('')).join('');
  function spl2() {
    if (!TWO) return main(title('SPL 2') + '<p class="p-note">[SPL 2 DATA]</p>');
    const T = two2Table(), done = TWO.matches.filter(m => m[3]), todo = TWO.matches.filter(m => !m[3]), next = todo.slice(0, 8);
    const months = [...new Set(TWO.matches.map(m => m[0].slice(0, 7)))], want = q.get('spl2'), now = new Date().toISOString().slice(0, 7), mo = months.includes(want) ? want : months.includes(now) ? now : months.filter(k => k <= now).pop() || months[0];
    const mname = k => new Date(k + '-15T12:00:00').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    return main(title('Singapore Premier League 2') + `<p class="p-lede2">The eight clubs' second sides. ${done.length} of ${TWO.matches.length} games played; ${T[0] ? E(C[T[0].code].name) : ''} lead on ${T[0].pts} points. Scores and fixtures from fas.org.sg, read ${fmt(TWO.read, { day: 'numeric', month: 'long' })}.</p>
      <div class="p-card p-full"><div class="p-sec"><h3>Table</h3><small>Form: last five, oldest first</small></div>
      <div class="p-tr p-h"><span>#</span><span>Club</span><span>P</span><span>W</span><span>D</span><span>L</span><span>GF</span><span>GA</span><span>GD</span><span>Pts</span><span class="p-fo">Form</span></div>
      ${T.map(r => `<a class="p-tr" href="${href('club', r.code)}"><span>${r.pos}</span><span class="p-cl">${crest(r.code, 24)}<b>${E(C[r.code].name)}</b><i>${r.code}</i></span><span>${r.p}</span><span>${r.w}</span><span>${r.d}</span><span>${r.l}</span><span>${r.gf}</span><span>${r.ga}</span><span>${r.gd}</span><b>${r.pts}</b><span class="p-fo">${r.form.map(c => `<i class="p-res p-${c}">${c}</i>`).join('')}</span></a>`).join('')}</div>
      <p class="p-note">Points, then goal difference, then goals scored. Counted from the results; it matched FAS's own table on ${fmt(TWO.read, { day: 'numeric', month: 'long' })}.</p>
      <section class="p-band">${pSec('Latest results')}<div class="p-fds">${done.slice(-8).reverse().map(m => resRow({ st: 'FT', date: fmt(m[0]), ground: m[5], h: m[1], a: m[2], sc: m[3], by: ['', ''] })).join('')}</div></section>
      <section>${pSec('Next up')}<div class="p-card p-fl p-2l">${twoDays(next)}</div></section>
      <section id="season">${pSec('The season')}<div class="p-2m">${months.map(k => `<a class="${k === mo ? 'on' : ''}" href="${href('spl2', k)}#season">${new Date(k + '-15T12:00:00').toLocaleDateString('en-GB', { month: 'short' })}</a>`).join('')}</div>
        ${mo ? `<div class="p-card p-fl p-2l"><small class="p-day p-2h">${mname(mo)}</small>${twoDays(TWO.matches.filter(m => m[0].slice(0, 7) === mo))}</div>` : '<p class="p-note">Pick a month for every game in it.</p>'}</section>`);
  }
  // a result as an FC menu card (Hafiz, 21 Dec, option D, after EA FC's category cards): the two clubs' colours as a wash
  // with light streaks, the clubs and score top left, both crests in the middle split by a thin rule, scorers per side,
  // then date and ground as label and value. The newest card wears the white "selected" border. SPL 2 has no scorers.
  // each played game's highlights on the SPL channel (21 Dec): the card's play button opens the video; the card opens the match
  const HL = Object.fromEntries(VID.filter(v => v[1] != null).map(v => [v[1], [v[0], v[3] || '']]));
  const FDC = { TAM: '#C9A400', TPU: '#4A1822', HGU: '#E0831A', JUR: '#E0601A' }, fdc = k => FDC[k] || C[k].c;
  const resRow = g => { const by = g.by[0] || g.by[1], hl = g.i != null && HL[g.i];
    return `<div class="p-fd" style="--h:${fdc(g.h)};--a:${fdc(g.a)}">${g.href ? `<a class="p-fd-a" href="${g.href}" aria-label="${short(g.h)} v ${short(g.a)}: match centre"></a>` : ''}${hl ? `<a class="p-fd-hl" href="https://www.youtube.com/watch?v=${hl[0]}" target="_blank" rel="noopener"><i></i>Highlights <small>${hl[1]}</small></a>` : ''}<span class="p-fd-h">${short(g.h)} /<br>${short(g.a)}</span><span class="p-fd-l">${g.st === 'FT' ? 'Full time' : g.st}</span><span class="p-fd-v">${g.sc[0]} – ${g.sc[1]}</span>
      <span class="p-fd-m">${crest(g.h, 84)}<s></s>${crest(g.a, 84)}</span>${by ? `<span class="p-fd-g"><span>${g.by[0] || '–'}</span><span>${g.by[1] || '–'}</span></span>` : ''}<span class="p-fd-f"><span>Date</span><span>Ground</span><b>${g.date}</b><b>${E(g.ground.replace(/ Stadium$/, ''))}</b></span></div>`; };
  // Home's SPL 2 row: the last four results and where the table stands
  function twoHome() {
    if (!TWO) return '';
    const done = TWO.matches.filter(m => m[3]); if (!done.length) return '';
    return `<section class="p-band p-band2">${pSec('SPL 2 · latest results', 'Table and fixtures', href('spl2'))}<div class="p-fds">${done.slice(-4).reverse().map(m => resRow({ st: 'FT', date: fmt(m[0]), ground: m[5], h: m[1], a: m[2], sc: m[3], by: ['', ''] })).join('')}</div></section>`;
  }

  function clubs() {
    const T = table();
    return main(title('Clubs') + `<div class="p-grid4">${T.map(r => `<a class="p-card p-club" href="${href('club', r.code)}" style="--cc:${C[r.code].c}">${crest(r.code, 92)}<b>${E(C[r.code].name)}</b><small>${E(C[r.code].nick)} · ${E(C[r.code].stadium)}</small><span>${posOf(T, r.code)}</span></a>`).join('')}</div>`);
  }
  function club() {
    const k = q.get('club'); if (!C[k]) return clubs();
    const c = C[k], H = SPL.honours[k] || {}, T = table();
    const games = SPL.matches.map((m, i) => [m, i]).filter(([m]) => m[2] === k || m[3] === k).sort((a, b) => a[0][1].localeCompare(b[0][1])), done = games.filter(([m, i]) => (resultOf(i) || {}).ft);
    const rec = done.reduce((o, [m, i]) => { const r = resultOf(i), h = m[2] === k, gf = h ? r.sc[0] : r.sc[1], ga = h ? r.sc[1] : r.sc[0]; o.gf += gf; o.ga += ga; o[gf > ga ? 'w' : gf < ga ? 'l' : 'd']++; return o; }, { gf: 0, ga: 0, w: 0, d: 0, l: 0 });
    const tile = (v, l) => `<div class="p-card p-tile"><b>${v}</b><small>${l}</small></div>`;
    const banner = k === 'TPU' ? `background:${c.c} url(assets/mascots/TPU.png) right 40px bottom/auto 120% no-repeat` : `background:#0B0F2E url(assets/banners/${k}.png) 78% center/cover no-repeat`;
    const pos = { GK: 'Goalkeepers', DF: 'Defenders', MF: 'Midfielders', FW: 'Forwards' };
    return main(`<div class="p-card p-chero" style="${banner}"><div class="p-chin">${crest(k, 104)}<div><small>${E(c.nick)} · founded ${c.founded} · ${E(c.stadium)}</small><h1>${E(c.name)}</h1><small>${posOf(T, k)} after Matchweek ${lastRound()}</small></div></div></div>
      <div class="p-grid4">${tile(E(c.coach), 'Head coach')}${tile(E(c.cap), 'Captain')}${tile(E(c.kit), 'Kit')}${tile(E(c.stadium), 'Home ground')}</div>
      <div class="p-cols2"><div class="p-stack">
        <div>${pSec('This season', 'All fixtures', href('fixtures', MW))}<div class="p-grid6">${tile(done.length, 'Played')}${tile(rec.w, 'Wins')}${tile(rec.d, 'Draws')}${tile(rec.l, 'Losses')}${tile(rec.gf, 'Goals')}${tile(rec.ga, 'Conceded')}</div>
          <div class="p-card p-fl">${games.map(x => fixRow(x, k)).join('')}</div></div>
        <div>${pSec('Squad')}<div class="p-grid4">${Object.keys(pos).map(p => `<div class="p-card p-squad"><small style="color:${TINT[k]}">${pos[p]}</small>${SPL.squads[k].filter(x => x[2] === p).map(x => `<span><i>${x[0]}</i>${E(x[1])}</span>`).join('')}</div>`).join('')}</div></div>
      </div><aside class="p-side">
        ${H.about ? `<div class="p-card p-txt"><h3>About</h3><p>${E(H.about)}</p></div>` : ''}
        <div class="p-card p-txt"><h3>Honours</h3>${(H.honours || []).length ? H.honours.map(h => `<div class="p-hon"><span><b>${E(h.t)}</b><small>${E(h.y)}</small></span><strong>${h.n}</strong></div>`).join('') : '<p>A developmental side: no domestic trophies.</p>'}</div>
        ${(H.history || []).length ? `<div class="p-card p-txt"><h3>History</h3>${H.history.map(h => `<p class="p-hi">${E(h)}</p>`).join('')}</div>` : ''}
      </aside></div>`);
  }
  function watch() {
    const card = (id, mi, t, post) => { const m = SPL.matches[mi], r = resultOf(mi); return `<a class="p-card p-news" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener"><span class="p-im p-vid" style="height:170px;background-image:url(${thumb(id, mi)})"><i>${ICON.play}</i></span><span class="p-tx"><b>${post ? `Post-match: ${short(m[2])} v ${short(m[3])}` : E(t)}</b><small>${short(m[2])} ${r ? `${r.sc[0]}–${r.sc[1]}` : 'v'} ${short(m[3])} · ${fmt(m[1])}</small></span></a>`; };
    return main(title('Watch', 'Highlights and post-match on the SPL channel') + `<section>${pSec('Must-see moments', 'Shorts on YouTube', YT + '/shorts')}<div class="p-reel">${SHORTS.map(([id, ch, t]) => `<a class="p-short" href="https://www.youtube.com/shorts/${id}" target="_blank" rel="noopener" style="background-image:url(https://i.ytimg.com/vi/${id}/oardefault.jpg)">${ch === 'SPL' ? '' : `<i class="p-ch">${crest(ch, 24)}</i>`}<span>${E(t)}</span></a>`).join('')}</div></section>
      <section>${pSec('Highlights')}<div class="p-grid4">${VID.map(v => card(v[0], v[1], v[2])).join('')}</div></section>
      <section>${pSec('Post-match')}<div class="p-grid4">${POST.map(v => card(v[0], v[1], '', true)).join('')}</div></section>
      <section>${pSec('Off-Pitch Cuts')}<div class="p-grid4">${OFFPITCH.map(([id, t, k, len]) => `<a class="p-card p-news" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener"><span class="p-im p-vid" style="height:170px;background-image:url(https://i.ytimg.com/vi/${id}/maxresdefault.jpg)"><i>${ICON.play}</i><em class="p-len">${len}</em></span><span class="p-tx"><b>${E(t)}</b><small>${C[k].name}</small></span></a>`).join('')}</div></section>
      <a class="p-b2" href="${YT}/videos" target="_blank" rel="noopener" style="align-self:flex-start">All videos on the SPL channel</a>`);
  }


  // a match (Hafiz, 12 Nov: "if I click on it I want to see stats"): the result with scorers, the timeline where a sourced
  // one exists (MW6's Sunday games, the console's games), and the match stats from Sofascore once supplied (SPL.mstats)
  // Sofascore's own colours for a player rating
  const rateC = r => r >= 7 ? '#1BA34E' : r >= 6.5 ? '#C9A300' : '#E07A10';
  const card = c => c ? `<i class="p-card-${c}"></i>` : '';
  function match() {
    const i = +q.get('match'), m = SPL.matches[i]; if (!m) return fixtures();
    const r = resultOf(i), T = table(), st = (SPL.mstats || {})[i], v = VID.find(x => x[1] === i), A = D.live[i];
    const ev = (A && A.phase && A.phase !== 'pre' ? A.ev : SPL.feeds[i] || (st && st.ev) || []).slice().sort(evSort);
    const name = (k, n) => { const x = sname(k, n), p = x[0] === '#' && st && st.sides && st.sides[k] && [...st.sides[k].xi.flat(), ...st.sides[k].subs].find(y => y[0] === n); return p ? back(p[1]) : back(x); };
    const line = e => { const t = e[3], k = e[4], h = k === m[2];
      const what = t === 'G' ? `<b>${E(name(e[8] || k, e[5]))}</b>${e[7] === 'pen' ? ' (pen)' : e[7] === 'og' ? ' (og)' : ''}${e[6] && e[7] !== 'og' ? `<small>Assist: ${E(name(k, e[6]))}</small>` : ''}`
        : t === 'D' ? `<b><s>${E(name(e[8] || k, e[5]))}</s></b><small>Goal ruled out${e[9] ? ': ' + E(e[9]) : ''}</small>`
        : t === 'S' ? `<b>${E(name(k, e[5]))}</b> on<small>${E(name(k, e[6]))} off</small>` : t === 'Y' ? `<b>${E(name(k, e[5]))}</b><small>Yellow card</small>` : t === 'R' ? `<b>${E(name(k, e[5]))}</b><small>Red card</small>` : '';
      if (t === 'HT' || t === 'FT') return `<div class="p-tl p-tlm"><span>${t === 'HT' ? 'Half time' : 'Full time'}</span></div>`;
      const ic = { G: '⚽', D: 'VAR', S: '⇄', Y: '▮', R: '▮' }[t] || '';
      return `<div class="p-tl ${h ? 'h' : 'a'}"><span class="p-tlt">${h ? what : ''}</span><span class="p-tlc"><i class="p-ic p-ic-${t}">${ic}</i><em>${minLabel(e)}'</em></span><span class="p-tlt">${h ? '' : what}</span></div>`; };
    const bar = ([l, h, a, u]) => { const tot = (+h + +a) || 1, hw = Math.round(100 * h / tot); return `<div class="p-stl"><span class="${+h > +a ? 'lead' : ''}">${h}${u || ''}</span><b>${l}</b><span class="${+a > +h ? 'lead' : ''}">${a}${u || ''}</span><div class="p-sb"><i style="width:${hw}%;background:${+h >= +a ? C[m[2]].c : 'rgba(0,0,0,.12)'}"></i><i style="width:${100 - hw}%;background:${+a >= +h ? C[m[3]].c : 'rgba(0,0,0,.12)'}"></i></div></div>`; };
    const sides = st && st.sides, pl = (x, k) => `<span class="p-pl"><b style="background:${C[k].c}">${x[0]}</b><em>${E(x[1])}</em><i class="p-rt" style="background:${rateC(x[2])}">${x[2].toFixed(1)}</i>${card(x[3])}</span>`;
    const lineups = sides ? `<div>${pSec('Line-ups', 'Ratings: Sofascore')}<div class="p-card p-lu">
        <div class="p-luh"><span>${crest(m[2], 26)}<b>${E(short(m[2]))}</b><small>${sides[m[2]].f}</small><i class="p-rt" style="background:${rateC(sides[m[2]].rating)}">${sides[m[2]].rating.toFixed(2)}</i></span><span><i class="p-rt" style="background:${rateC(sides[m[3]].rating)}">${sides[m[3]].rating.toFixed(2)}</i><small>${sides[m[3]].f}</small><b>${E(short(m[3]))}</b>${crest(m[3], 26)}</span></div>
        <div class="p-pitch"><div class="p-half">${sides[m[2]].xi.map(ln => `<div class="p-line">${ln.map(x => pl(x, m[2])).join('')}</div>`).join('')}</div><div class="p-half a">${sides[m[3]].xi.map(ln => `<div class="p-line">${ln.map(x => pl(x, m[3])).join('')}</div>`).join('')}</div></div>
        <div class="p-subs">${[m[2], m[3]].map(k => `<div><small>Coach</small><b class="p-coach">${E(sides[k].coach)}</b><small>Substitutes</small>${sides[k].subs.map(x => `<span class="p-sub"><i>${x[0]}</i><span><b>${E(x[1])}</b>${card(x[5])}<small>${x[3]}' for ${E(x[4])}</small></span><i class="p-rt" style="background:${rateC(x[2])}">${x[2].toFixed(1)}</i></span>`).join('')}<small>Unused</small><p>${sides[k].bench.map(x => `${x[0]} ${E(x[1])}`).join(' · ')}</p></div>`).join('')}</div></div></div>` : '';
    return main(`<a class="p-backl" href="${href('fixtures', m[0])}">‹ Matchweek ${m[0]}</a>
      <div class="p-card p-mh" style="--hc:${C[m[2]].c};--ac:${C[m[3]].c}"><small>AIA Singapore Premier League · Matchweek ${m[0]} · ${fmt(m[1], { weekday: 'long', day: 'numeric', month: 'long' })}</small>
        <div class="p-mhr"><a class="p-mhc" href="${href('club', m[2])}">${crest(m[2], 84)}<b>${E(C[m[2]].name)}</b><small>${posOf(T, m[2])}</small></a>
          <div class="p-mhs">${r ? `<b class="${r.live ? 'live' : ''}">${r.sc[0]}<i>–</i>${r.sc[1]}</b><span class="${r.live ? 'live' : ''}">${r.live ? 'Live · ' + r.clock : 'Full time'}</span>` : `<b class="p-ko">${ko(m) || 'TBC'}</b><span>${/^Postponed/.test(m[7] || '') ? 'Postponed · date to follow' : 'Kick-off'}</span>`}</div>
          <a class="p-mhc" href="${href('club', m[3])}">${crest(m[3], 84)}<b>${E(C[m[3]].name)}</b><small>${posOf(T, m[3])}</small></a></div>
        ${r && r.goals.length ? `<div class="p-mhg"><span>${scorerList(r, m[2])}</span><span>⚽</span><span>${scorerList(r, m[3])}</span></div>` : ''}
        <small class="p-mhv">${E(m[5])}</small>
        <div class="p-row p-mhb">${v ? `<a class="p-b1" href="https://www.youtube.com/watch?v=${v[0]}" target="_blank" rel="noopener">${ICON.play.replace('<svg', '<svg width="12" height="12"')} Highlights</a>` : ''}${r ? '' : `<a class="p-b1" href="${TRIP}" target="_blank" rel="noopener">Tickets</a>`}<a class="p-b2" href="${appHref(i)}">Open in the app</a></div></div>
      ${v ? `<section class="p-mhl">${pSec('Highlights', PM[i] ? 'Post-match interviews' : '', PM[i] ? 'https://www.youtube.com/watch?v=' + PM[i] : '')}<div class="p-mhl-v"><iframe src="https://www.youtube-nocookie.com/embed/${v[0]}?rel=0" title="${E(v[2])}" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div><p class="p-mhl-t"><b>${E(v[2])}</b>${v[3] ? ` · ${v[3]}` : ''} · SPL channel</p></section>` : ''}
      <div class="p-cols2"><div class="p-stack">
        <div>${pSec('Match stats', st ? 'Source: ' + E(st.src) : '')}<div class="p-card p-stats">${st ? st.groups.map(([g, rows]) => `<h4>${E(g)}</h4>` + rows.map(bar).join('')).join('') : `<p class="p-note2">${r ? '[MATCH STATS FROM SOFASCORE] Possession, shots, xG, corners, fouls, cards and passes for this game go here once supplied.' : 'Stats appear here once the game kicks off.'}</p>`}</div></div>
        ${lineups}
        ${ev.length ? `<div>${pSec('Timeline', A && A.phase && A.phase !== 'pre' ? '' : SPL.feeds[i] ? 'From the official Matchweek 6 roundup' : st && st.ev ? 'Source: ' + E(st.src) : '')}<div class="p-card p-tlw">${ev.map(line).join('')}</div></div>` : ''}
      </div><aside class="p-side">${v ? `<a class="p-card p-news" href="https://www.youtube.com/watch?v=${v[0]}" target="_blank" rel="noopener"><span class="p-im p-vid" style="height:190px;background-image:url(${thumb(v[0], i)})"><i>${ICON.play}</i></span><span class="p-tx"><b>${E(v[2])}</b><small>The SPL channel</small></span></a>` : ''}${tableCard(T, 8)}</aside></div>`);
  }

  // the hero (Hafiz, 12 Nov: spl.sg's slider, option B, inside the page as a rounded card): the league's three slides from spl.sg
  // crossfading slowly. Thin bars mark the slide and fill while it shows; arrows appear on hover; still with reduced motion.
  const HERO = [['ball', 'The adidas match ball of the Singapore Premier League'], ['mascots', "Born in '96, reimagined for '26: the clubs' mascots"], ['players', 'Thirty years of professional football']];
  function heroC() {
    const card = '';
    return `<section class="h-hero" data-hero><div class="h-slides">${HERO.map(([f, alt], j) => `<div class="h-sl${j ? '' : ' on'}" role="img" aria-label="${E(alt)}" style="background-image:url(assets/hero/${f}.jpg)"></div>`).join('')}</div>
      <div class="h-in"><div class="h-bars">${HERO.map((_, j) => `<button aria-label="Slide ${j + 1}" data-slide="${j}" class="${j ? '' : 'on'}"><i></i></button>`).join('')}</div>${card}</div>
      <button class="h-ar l" data-step="-1" aria-label="Previous slide">‹</button><button class="h-ar r" data-step="1" aria-label="Next slide">›</button></section>`;
  }
  let heroT = null, heroJ = 0;
  function heroGo(j) { const h = el.querySelector('[data-hero]'); if (!h) return; heroJ = (j + HERO.length) % HERO.length;
    h.querySelectorAll('.h-sl').forEach((x, k) => x.classList.toggle('on', k === heroJ)); h.querySelectorAll('.h-bars button').forEach((x, k) => { x.classList.remove('on'); void x.offsetWidth; x.classList.toggle('on', k === heroJ); x.classList.toggle('done', k < heroJ); }); }
  function heroRun() { clearInterval(heroT); if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; heroT = setInterval(() => heroGo(heroJ + 1), 6500); }
  // FAS's network menu: the tab and the Close tab toggle it; Escape closes it
  const fasSet = open => { const bar = el.querySelector('[data-fas]'); if (!bar) return; bar.classList.toggle('open', open); bar.querySelector('.fas-net').hidden = !open; bar.querySelector('.fas-tab').setAttribute('aria-expanded', open); };
  el.addEventListener('click', e => { if (e.target.closest('[data-fasnet]')) fasSet(!el.querySelector('[data-fas]').classList.contains('open')); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') fasSet(false); });
  el.addEventListener('click', e => { const b = e.target.closest('[data-slide],[data-step]'); if (!b) return; heroGo(b.dataset.slide !== undefined ? +b.dataset.slide : heroJ + +b.dataset.step); heroRun(); });

  // the hero (Hafiz, 12 Nov, option A after klickframe's): the league's adidas match ball film full screen under the header, silent
  // and looping (assets/hero/ball.*, from the league's reel), drifting slowly behind a dark veil; the headline from spl.sg's own
  // "30 years of professional football" slide. The poster shows until it plays, and instead of it under reduced motion.
  function heroV() {
    return `<section class="v-hero"><video class="v-film" muted loop playsinline preload="metadata" poster="assets/hero/ball-poster.jpg" aria-hidden="true" tabindex="-1"><source src="assets/hero/ball.webm" type="video/webm"><source src="assets/hero/ball.mp4" type="video/mp4"></video><span class="v-veil"></span>
      <div class="v-in"><small>AIA Singapore Premier League ${'2026/27'}</small><h1><span><i>Thirty years</i></span><span><i>of the SPL.</i></span></h1>
        <div class="v-ft"><p>The adidas match ball of the 2026/27 season. Matchweek ${MW} ${(() => { const x = byMw(MW).map(([m]) => m[1]).sort()[0]; return x ? 'kicks off ' + fmt(x, { weekday: 'long', day: 'numeric', month: 'long' }) : 'is next'; })()}.</p>
        <div class="p-row"><a class="v-b1" href="${href('fixtures', MW)}">Matchweek ${MW} fixtures</a><a class="v-b2" href="#getapp">Get the app</a></div></div></div></section>`;
  }
  // ---------- the Premier League's structure (Hafiz, 12 Nov: their Home and Stats as the reference) ----------
  // the league's latest Instagram posts (Hafiz, 21 Dec: in place of the Shorts row on Home). Images saved from the
  // profile's own embed into assets/ig/, captions as posted, hashtags dropped. Sources in data/notes.md.
  const IGU = 'https://www.instagram.com/sgpremierleague/';
  const IG = [['DhMl0a0R160', 'Post', '21 Dec', 'Leading the charts! Yang Hyeonju tops the SPL charts with 22 shots on target so far this season.'],
    ['DhCRTBZEdgG', 'Carousel', '17 Dec', 'Throwback Thursday: the 2006 S.League clash between Geylang United and Albirex Niigata at Jalan Besar Stadium.'],
    ['Dg_sy1fEe8A', 'Carousel', '16 Dec', 'Which home kit stands out the most this season? All eight SPL teams\u2019 home kits.'],
    ['Dg9xSvIx4k1', 'Post', '15 Dec', 'Balestier Khalsa lead the SPL in passes completed so far this season!'],
    ['Dg6oWRjxuxi', 'Post', '14 Dec', 'Winning the battles! Geylang International lead the SPL with the most defensive duels won so far this season.'],
    ['Dgy7UmWxSaW', 'Reel', '11 Dec', 'Off-Pitch Cuts: Hougang United\u2019s Oakley Cannonier drops by The Cut Collective for a fresh trim.']];
  const SHORTS = [['8J5pLADuETo', 'LCS', 'The assist. The goal.'], ['Pls5Y9OsEAM', 'SPL', 'What a goal. What a celebration.'], ['5ILg9Aao5ZU', 'LCS', 'Corner covered.'], ['1RA8SUl-Kes', 'SPL', 'Opening his goal account with a banger.'], ['XXQvsTv55sM', 'LCS', 'A Rui-ly stunning first Sailors goal'], ['LL_DQO4Xhws', 'SPL', 'Hougang thought they were about to score. Rio Sakuma said no.'], ['ONU7Epj7cOM', 'LCS', 'Lenny from the spot for his 14th SPL goal of the season.'], ['FFjB160GcNM', 'SPL', 'Outrageous assist from Ryoya.'], ['D90YnZa_SI8', 'LCS', 'What a goal from a lovely assist.']];
  // FAS's own top bar (Hafiz, 8 Dec, option A: as on fas.org.sg): socials, the FAS tab hanging into the header, About and My account.
  // The FAS mark is the association's own file (assets/league/fas.png). Links that FAS has to supply read [LINK].
  const DN = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 9l6 6 6-6"/></svg>';
  const XI = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M17.8 3h3.1l-6.8 7.8L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.5z"/></svg>';
  // the tab opens FAS's network menu (Hafiz, 8 Dec: "look properly"): every FAS site from one menu, this one marked You are here,
  // the rest opening in a new tab; a Close tab hangs under the panel. Links FAS has to supply read [LINK].
  const NET = [['Football Association of Singapore', 'https://www.stackformstudios.com/fas'], ['AIA Singapore Premier League', '', true], ['Singapore Cup', 'cup.html'], ['Unleash the Roar!', '#']];
  const ARR = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M7 17L17 7M9 7h8v8"/></svg>';
  const USR = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="10" r="3.2"/><path d="M6 18.5a7 7 0 0112 0"/></svg>';
  const fasBar = () => `<div class="fas-bar" data-fas><div class="fas-in"><span class="fas-soc"><a href="#" aria-label="Facebook [LINK]">${ICON.fb}</a><a href="#" aria-label="X [LINK]">${XI}</a><a href="#" aria-label="Instagram [LINK]">${ICON.ig}</a><a href="${YT}" target="_blank" rel="noopener" aria-label="YouTube">${ICON.yt}</a></span>
    <button class="fas-tab" data-fasnet aria-expanded="false" aria-controls="fasnet"><img src="assets/league/fas.png" alt=""><b>Football Association<br>of Singapore</b><i class="fas-chev">${DN}</i></button>
    <span class="fas-rt"><a href="https://www.fas.org.sg" target="_blank" rel="noopener">About ${DN}</a><a href="#">Sign up</a><a href="#" class="fas-acc">${USR}My account</a></span></div>
    <div class="fas-net" id="fasnet" hidden><nav>${NET.map(([t, u, here]) => here ? `<span class="here">${E(t)}<em>You are here</em></span>` : `<a href="${u}"${u.startsWith('http') ? ' target="_blank" rel="noopener"' : u === '#' ? ` aria-label="${E(t)} [LINK]"` : ''}>${E(t)}${ARR}</a>`).join('')}</nav>
      <small>One platform: every FAS site from one menu, with one account.</small><button class="fas-close" data-fasnet>Close ${DN}</button></div></div>`;
  const pTop = () => fasBar() + `<header class="p-top"><div class="p-in"><a href="site.html" class="spl-h p-logo" role="img" aria-label="Singapore Premier League"></a><span class="aia p-aia" role="img" aria-label="AIA, title partner"></span>
    <nav class="p-nav">${NAV.map(([t, u]) => `<a class="${t === navOn ? 'on' : ''}" href="${u}">${t}</a>`).join('')}</nav>
    <div class="p-r"><a class="p-b2" href="${TRIP}" target="_blank" rel="noopener">Tickets</a><a class="p-b2" href="${E(D.shopUrl)}" target="_blank" rel="noopener">Shop</a><a class="p-b1" href="#getapp">Get the app</a></div></div>
    <div class="p-strip"><div class="p-in">${(() => { const r = byMw(MW); return `<span class="p-mw">Matchweek ${MW}</span>` + r.map(([m, i]) => { const x = resultOf(i); return `<a class="p-fx" href="${matchHref(i)}">${crest(m[2], 22)}<b>${m[2]}</b><span class="p-k">${x ? `${x.sc[0]}–${x.sc[1]}` : ko(m)}</span><b>${m[3]}</b>${crest(m[3], 22)}<small>${fmt(m[1], { weekday: 'short', day: 'numeric' })}</small></a>`; }).join('') + `<a class="p-all" href="${href('fixtures', MW)}">All fixtures</a>`; })()}</div></div></header>`;
  const pSec = (t, more, u) => `<div class="p-sec"><h2>${t}</h2>${more ? `<a href="${u || '#'}">${more}</a>` : ''}</div>`;
  const pNews = (n, h) => `<a class="p-card p-news" href="${href('article', E(n.id))}"><span class="p-im" style="height:${h}px;${pic(n) ? `background-image:url(${pic(n)})` : ''}"></span><span class="p-tx"><b>${E(n.title)}</b><small>${E(n.tag)}</small></span></a>`;
  const pFoot = () => `<footer class="p-foot"><div class="p-in">
    <section class="p-app" id="getapp"><div class="p-app-t"><small>Free on Android and iPhone</small><h2>The SPL app</h2><p>Goal alerts for your club, the match centre live, Fans' Player of the Match and the monthly votes. Pick your club and the app takes its colours.</p>
      <div class="p-stores"><a class="p-store" href="#" aria-label="Get it on Google Play [STORE LINK]"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3.6 1.8l10.9 10.2L3.6 22.2c-.4-.2-.6-.6-.6-1.1V2.9c0-.5.2-.9.6-1.1zm12 9.1l2.9-2.7 3.1 1.8c.9.5.9 1.8 0 2.3l-3.1 1.8-2.9-2.7v-.5zm-1.2 1.1l2.6 2.4-11.2 6.6 8.6-9zm0-.1L5.8 2.9 17 9.5l-2.6 2.4z"/></svg><span><small>Get it on</small><b>Google Play</b></span></a>
        <a class="p-store" href="#" aria-label="Download on the App Store [STORE LINK]"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.4.8c1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.7-1-2.7-4.1zM13.8 4.9c.7-.8 1.2-2 1-3.1-1 0-2.2.7-3 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.3-.6 3-1.4z"/></svg><span><small>Download on the</small><b>App Store</b></span></a>
        <a class="p-store p-apk" id="apk" href="spl.apk" download hidden><span><small>Android, direct</small><b>Download the APK</b></span></a></div>
      <div class="p-row p-tryq"><img class="p-qr" src="assets/league/qr-app.png" alt="QR code: the app"><span>Scan with your phone to open the app.<br><a href="desktop.html">Or try it in the browser</a></span></div></div>
      <div class="p-phones"><img src="assets/app/match.jpg" alt="The match centre in the SPL app: Balestier 0–4 Sailors"><img src="assets/app/home.jpg" alt="Home in the SPL app"><img src="assets/app/table.jpg" alt="The table in the SPL app"></div></section>
    <div class="p-cols"><div><b>Competitions</b><a href="${href('spl2')}">SPL 2</a><a href="https://fas.org.sg/womens-premier-league/" target="_blank" rel="noopener">WPL</a><a href="https://spyl.sg/" target="_blank" rel="noopener">SPYL</a></div><div><b>Information</b><a href="${href('fixtures')}">Fixtures</a><a href="${href('fixtures')}">Results</a><a href="${href('stats')}">Stats</a></div><div><b>Fan zone</b><a href="${href('clubs')}">Clubs</a><a href="${TRIP}" target="_blank" rel="noopener">Tickets</a><a href="${E(D.shopUrl)}" target="_blank" rel="noopener">Shop</a></div><div><b>Contact</b><span>Football Association of Singapore</span><span>100 Tyrwhitt Road, Singapore 207542</span><a href="mailto:profootball@fas.org.sg">profootball@fas.org.sg</a></div></div>
    <div class="p-legal"><span>© 2026 Singapore Premier League</span><a href="privacy.html">Privacy</a><span class="p-soc"><a href="${YT}" target="_blank" rel="noopener" aria-label="YouTube">${ICON.yt}</a><a href="#" aria-label="Instagram [LINK]">${ICON.ig}</a><a href="#" aria-label="Facebook [LINK]">${ICON.fb}</a><a href="#" aria-label="TikTok [LINK]">${ICON.tt}</a></span></div></div></footer>`;
  // partners as a pitchside board (Hafiz, 21 Dec, option B): the league's partners in white on a dark LED board between
  // red edges, running right to left; the title partner gets a red panel with the league's name. The set runs twice so the
  // loop is seamless; the copy is hidden from screen readers. Still for reduced motion, paused on hover.
  const pPartners = () => { const P = D.partners.filter(p => p.logo), t = P.find(p => p.tier === 'Title partner');
    const one = P.map(p => p.logo === 'aia' ? `<span class="t"><img src="assets/league/aia.png" alt="${E(p.name)}">AIA Singapore<br>Premier League</span>` : `<span><img src="${E(p.logo)}" alt="${E(p.name)}"></span>`).join('');
    return `<section class="p-led">${pSec('Our partners')}${t ? `<small class="p-led-t">Title partner ${E(t.name)}</small>` : ''}<div class="p-ledb"><div class="p-run" style="animation-duration:${P.length * 5}s">${one}</div><div class="p-run" aria-hidden="true" style="animation-duration:${P.length * 5}s">${one}</div></div></section>`; };
  function homePL() {
    const T = table(), L = LEAD(), others = NEWS().filter(n => n.id !== L.id), lr = lastRound();
    return pTop() + heroV() + `<main class="p-main">
      <section class="p-top3">
        <a class="p-card p-lead" href="${href('article', E(L.id))}"><span class="p-im" style="${pic(L) ? `background-image:url(${pic(L)})` : ''}"></span><span class="p-lt"><small>${E(L.tag)} · ${fmt(L.date)}</small><b>${E(L.title)}</b><span>${E(L.dek)}</span></span></a>
        <div class="p-card p-list">${others.slice(0, 5).map(n => `<a href="${href('article', E(n.id))}"><span class="p-tx"><b>${E(n.title)}</b><small>${E(n.tag)}</small></span><span class="p-th" style="${pic(n) ? `background-image:url(${pic(n)})` : ''}"></span></a>`).join('')}</div>
        <div class="p-card p-tab"><div class="p-sec"><h3>Table</h3><a href="${href('table')}">Full table</a></div><div class="p-tr p-h"><span>Pos</span><span>Club</span><span>Pl</span><span>GD</span><span>Pts</span></div>${T.map(r => `<a class="p-tr" href="${href('club', r.code)}"><span class="p-ps">${String(r.pos).padStart(2, '0')}<i class="${r.move > 0 ? 'up' : r.move < 0 ? 'dn' : 'lv'}"></i></span><span class="p-cl">${crest(r.code, 26)}${r.name}</span><span>${r.p}</span><span>${r.gd}</span><b>${r.pts}</b></a>`).join('')}</div>
      </section>
      ${pPartners()}
      <section>${pSec('On Instagram', '@sgpremierleague', IGU)}<div class="p-ig">${IG.map(([sc, kind, date, t]) => `<a class="p-igt" href="${IGU}p/${sc}/" target="_blank" rel="noopener"><span class="p-igi" style="background-image:url(assets/ig/${sc}.jpg)">${kind === 'Post' ? '' : `<i>${kind}</i>`}</span><small>${date}</small><span>${E(t)}</span></a>`).join('')}</div></section>
      <section>${pSec('Latest news', 'View more', href('news'))}<div class="p-grid5 p-mosaic">${others.slice(0, 5).map(n => pNews(n, 150)).join('')}</div></section>
      <section class="p-band">${pSec(`Matchweek ${lr} results`, 'All results', href('fixtures', lr))}<div class="p-fds">${byMw(lr).filter(([m, i]) => resultOf(i)).map(([m, i]) => { const r = resultOf(i);
        return resRow({ i, href: matchHref(i), st: r.live ? `<em>${r.clock}</em>` : 'FT', date: fmt(m[1]), ground: m[5], h: m[2], a: m[3], sc: r.sc, by: [0, 1].map(s => (scorerList(r, m[2 + s]) || '').replace(/<br>/g, ', ')) }); }).join('')}</div></section>
      ${twoHome()}
      <section class="p-two"><div>${pSec(`Dongfeng Player of the Month · ${E(D.potm.month)}`, 'Vote in the app', '#getapp')}<div class="p-card p-noms">${D.potm.list.map(p => `<span class="p-nom"><span class="p-ph" style="background-color:${C[p.team].c};${plPic(p.team, p.n) ? `background-image:url(${plPic(p.team, p.n)})` : ''}">${crest(p.team, 20)}</span><b>${E(back(p.name))}</b><small>${E(p.line)}</small></span>`).join('')}</div></div>
        <div>${pSec('Top scorers', 'All stats', href('stats'))}<div class="p-card p-board">${SPL.leaders.goals.slice(0, 5).map((r, j) => pRow(r, j, SPL.leaders.goals)).join('')}</div></div></section>
      <section class="p-band">${pSec('Highlights', 'View all', href('watch'))}<div class="p-grid5 p-mosaic">${LATEST.map(([id, mi, t, len, kind]) => { const m = mi == null ? null : SPL.matches[mi], r = m ? resultOf(mi) : null;
        return `<a class="p-card p-news" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener"><span class="p-im p-vid" style="height:150px;background-image:url(https://i.ytimg.com/vi/${id}/maxresdefault.jpg)"><i>${ICON.play}</i>${len ? `<em class="p-len">${len}</em>` : ''}</span><span class="p-tx"><b>${E(t)}</b><small>${E(kind)}${m && r ? ` · ${short(m[2])} ${r.sc[0]}–${r.sc[1]} ${short(m[3])}` : ''}</small></span></a>`; }).join('')}</div></section>
    </main>` + pFoot();
  }
  // a leaderboard row, the Premier League's way: shared ranks for ties, photo where the club supplied one, else the crest
  const rankOf = (list, j) => { let k = j; while (k > 0 && list[k - 1][2] === list[j][2]) k--; return k + 1; };
  const pRow = (r, j, list, unit) => { const ph = r[1] && r[3] ? plPic(r[1], r[3]) : '';
    return `<a class="p-lr" href="${r[1] ? href('club', r[1]) : '#'}"><span class="p-rk">${rankOf(list, j)}</span><span class="p-av" style="${r[1] ? `background-color:${C[r[1]].c};` : ''}${ph ? `background-image:url(${ph})` : ''}">${!ph && r[1] ? crest(r[1], 26) : ''}</span><span class="p-nm"><b>${E(r[0])}</b><small>${r[1] ? crest(r[1], 13) + short(r[1]) : '[CLUB]'}</small></span><strong>${r[2]}</strong></a>`; };
  function clubBoards() {
    const rows = Object.keys(C).map(k => { const g = played().filter(x => x.m[2] === k || x.m[3] === k); let gf = 0, ga = 0, cs = 0, w = 0;
      g.forEach(({ m, r }) => { const h = m[2] === k, f = h ? r.sc[0] : r.sc[1], a = h ? r.sc[1] : r.sc[0]; gf += f; ga += a; if (!a) cs++; if (f > a) w++; }); return { k, gf, ga, cs, w }; });
    const board = (t, key, asc) => { const l = rows.slice().sort((a, b) => asc ? a[key] - b[key] : b[key] - a[key]).map(x => [C[x.k].short, x.k, x[key], 0]);
      return `<div class="p-card p-board"><div class="p-sec"><h3>${t}</h3></div>${l.map((r, j) => `<a class="p-lr" href="${href('club', r[1])}"><span class="p-rk">${rankOf(l, j)}</span><span class="p-av p-cr">${crest(r[1], 30)}</span><span class="p-nm"><b>${E(r[0])}</b></span><strong>${r[2]}</strong></a>`).join('')}</div>`; };
    return board('Goals', 'gf') + board('Clean sheets', 'cs') + board('Fewest conceded', 'ga', true) + board('Wins', 'w');
  }
  function statsPL() {
    const B = [['Goals', 'goals'], ['Assists', 'assists'], ['Shots on target', 'shots'], ['Touches in the box', 'box'], ['Total passes', 'passes'], ['Successful passes', 'good'], ['Defensive duels won', 'duels'], ['Fouls', 'fouls']];
    return pTop() + `<main class="p-main"><h1 class="p-h1">Singapore Premier League 2026/27 player stats</h1>
      <div class="p-grid4">${B.map(([t, k]) => `<div class="p-card p-board"><div class="p-sec"><h3>${t}</h3></div>${SPL.leaders[k].map((r, j) => pRow(r, j, SPL.leaders[k])).join('')}</div>`).join('')}</div>
      <p class="p-note">From spl.sg's player leaderboard, 12 November. Passes, touches and duels come from the league's data provider.</p>
      <h1 class="p-h1">Club stats</h1><div class="p-grid4">${clubBoards()}</div>
      <p class="p-note">Counted from every result so far, after Matchweek ${lastRound()}.</p></main>` + pFoot();
  }
  const PAGES = { home: homePL, news, article, fixtures, table: tablePage, stats: statsPL, clubs, club, watch, match, spl2 };

  function render() {
    // a page that throws on odd office data shows a plain message, never a blank screen; the error goes to the console
    try { el.innerHTML = PAGES[PAGE](); } catch (err) { console.error(err); el.innerHTML = pTop() + `<main class="p-main"><div class="p-card" style="padding:28px"><h3 style="margin:0 0 8px">This page could not load</h3><p style="margin:0;color:#77736A">Something in the latest data stopped it. <a href="site.html" style="text-decoration:underline">Back to Home</a></p></div></main>`; }
    if (el.querySelector('[data-hero]')) { heroGo(heroJ); heroRun(); }
    const film = el.querySelector('.v-film'); if (film && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const go = () => film.play().catch(() => {}); go(); document.addEventListener('visibilitychange', () => document.hidden ? film.pause() : go()); }
    // the Android download shows only where the site hosts the APK (as desktop.html does)
    fetch('spl.apk', { method: 'HEAD' }).then(r => { const a = document.getElementById('apk'); if (r.ok && a) a.hidden = false; }).catch(() => {});
  }
  render();
  SPLSTORE.track('view', 'web:' + PAGE);
  window.addEventListener('storage', () => { D = SPLSTORE.read(); render(); });
  setInterval(() => { if (anyLive()) render(); }, 30000);
})();
