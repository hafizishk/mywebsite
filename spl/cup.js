// The Singapore Cup's site (cup.html): the job spl.sg/sgcup does today, rendered from cup-data.js (CUP) with the SPL's
// data.js for the clubs' honours and the league's next games. A hybrid of the two Stackform sites (Hafiz, 9 Dec): FAS's
// round-2 header (white bar, the mark in a notch, the sites behind its arrow) and its hero of tall story panels with a
// timing line, over the SPL site's Daylight cards, ticker results and tables. The cup's own colours: the logo's indigo
// and red, and the three-colour stripe from spl.sg's fixture cards. Pages by query: ?fixtures ?group ?stats ?news
// ?article=id ?match=id ?watch ?history. Real data only; links FAS has to supply read [LINK].
(function () {
  const el = document.getElementById('cup');
  const C = CUP.clubs, M = CUP.matches, N = CUP.news;
  const L = window.SPL || null;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const q = new URLSearchParams(location.search);
  const page = ['fixtures', 'group', 'stats', 'news', 'article', 'match', 'watch', 'history'].find(k => q.has(k)) || 'home';
  const href = (k, v) => 'cup.html?' + k + (v != null ? '=' + encodeURIComponent(v) : '');
  const fmt = (d, o) => new Date(d + 'T12:00:00').toLocaleDateString('en-GB', o || { day: 'numeric', month: 'short', year: 'numeric' });
  const day = d => fmt(d, { weekday: 'short', day: 'numeric', month: 'short' });
  const crest = (k, px) => `<img class="cr" src="${C[k].crest}" width="${px}" height="${px}" alt="${E(C[k].name)}" loading="lazy">`;
  const byId = id => M.find(m => m[0] === id);
  const art = id => N.find(n => n.id === id);
  const ground = m => CUP.grounds[m[6]];
  const X = m => m[9] || {};
  const winner = m => m[5][0] > m[5][1] ? 0 : m[5][1] > m[5][0] ? 1 : -1;

  const I = {
    arr: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    out: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M7 17L17 7M9 7h8v8"/></svg>',
    dn: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 9l6 6 6-6"/></svg>',
    play: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>',
    tk: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 8a2 2 0 002-2h14a2 2 0 002 2v2a2 2 0 000 4v2a2 2 0 00-2 2H5a2 2 0 00-2-2v-2a2 2 0 000-4z"/><path d="M14 6v12" stroke-dasharray="2 2"/></svg>',
    usr: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="10" r="3.2"/><path d="M6 18.5a7 7 0 0112 0"/></svg>',
    fb: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v9h4v-9h3l.5-4h-3.5V8.8c0-.5.3-.8.5-.8z"/></svg>',
    x: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M17.8 3h3.1l-6.8 7.8L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.5z"/></svg>',
    ig: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    yt: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M22 8.2a3 3 0 00-2.1-2.1C18 5.6 12 5.6 12 5.6s-6 0-7.9.5A3 3 0 002 8.2 31 31 0 001.6 12 31 31 0 002 15.8a3 3 0 002.1 2.1c1.9.5 7.9.5 7.9.5s6 0 7.9-.5a3 3 0 002.1-2.1 31 31 0 00.4-3.8 31 31 0 00-.4-3.8zM10 15V9l5.2 3z"/></svg>'
  };
  const YT = 'https://www.youtube.com/@sgpremierleague';

  // ---------- numbers, all counted from the games ----------
  function table() {
    const t = {};
    M.filter(m => m[1] === 'G').forEach(m => {
      [0, 1].forEach(s => { const k = m[3 + s]; t[k] = t[k] || { k, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, form: [] }; });
      const [a, b] = m[5], h = t[m[3]], w = t[m[4]];
      h.p++; w.p++; h.gf += a; h.ga += b; w.gf += b; w.ga += a;
      if (a > b) { h.w++; w.l++; h.form.push('W'); w.form.push('L'); } else if (a < b) { w.w++; h.l++; h.form.push('L'); w.form.push('W'); } else { h.d++; w.d++; h.form.push('D'); w.form.push('D'); }
    });
    return Object.values(t).map(r => Object.assign(r, { gd: r.gf - r.ga, pts: r.w * 3 + r.d })).sort((x, y) => y.pts - x.pts || y.gd - x.gd || y.gf - x.gf);
  }
  function scorers() {
    const s = {};
    M.forEach(m => m[7].forEach(([p, , side]) => { const k = p + '|' + m[3 + side]; s[k] = s[k] || { p, k: m[3 + side], n: 0 }; s[k].n++; }));
    return Object.values(s).sort((a, b) => b.n - a.n || a.p.localeCompare(b.p));
  }
  const goals = scorers().reduce((a, x) => a + x.n, 0);

  // ---------- pieces ----------
  const NET = [['Football Association of Singapore', 'https://www.stackformstudios.com/fas'], ['AIA Singapore Premier League', 'site.html'], ['Singapore Cup', '', true], ['Unleash the Roar!', '#']];
  const NAV = [['Home', 'cup.html', 'home'], ['Fixtures & results', href('fixtures'), 'fixtures'], ['Group', href('group'), 'group'], ['Stats', href('stats'), 'stats'], ['News', href('news'), 'news'], ['Watch', href('watch'), 'watch'], ['History', href('history'), 'history']];
  const navOn = page === 'article' ? 'news' : page === 'match' ? 'fixtures' : page;
  const top = () => `<div class="k-bar" data-net><div class="k-in"><span class="k-soc"><a href="#" aria-label="Facebook [LINK]">${I.fb}</a><a href="#" aria-label="X [LINK]">${I.x}</a><a href="#" aria-label="Instagram [LINK]">${I.ig}</a><a href="${YT}" target="_blank" rel="noopener" aria-label="YouTube">${I.yt}</a></span>
      <button class="k-notch" data-nettoggle aria-expanded="false" aria-controls="knet"><img src="assets/league/fas.png" alt=""><b>Football Association<br>of Singapore</b><i class="k-sites">${I.dn}</i></button>
      <span class="k-rt"><a href="https://www.fas.org.sg" target="_blank" rel="noopener" class="k-fas">About ${I.dn}</a><a href="#">Sign up</a><a href="#" class="k-acc">${I.usr}<span>My account</span></a></span></div>
    <div class="k-net" id="knet" hidden><small>Football Association of Singapore</small><nav>${NET.map(([t, u, here]) => here ? `<span class="here">${E(t)}<em>You are here</em></span>` : `<a href="${u}"${u.startsWith('http') ? ' target="_blank" rel="noopener"' : u === '#' ? ` aria-label="${E(t)} [LINK]"` : ''}>${E(t)}${I.out}</a>`).join('')}</nav><p>One platform: every FAS site from one menu, with one account.</p></div></div>`;
  const nav = over => `<nav class="k-nav${over ? ' over' : ''}"><div class="k-in"><a href="cup.html" class="k-mark"><img src="assets/cup/brand/logo.png" alt="Singapore Cup"></a><div class="k-links">${NAV.map(([t, u, k]) => `<a href="${u}" class="${k === navOn ? 'on' : ''}">${t}</a>`).join('')}</div>
      <div class="k-act"><a class="k-pill ghost" href="site.html">AIA SPL ${I.out}</a><a class="k-pill red" href="${href('article', 'tickets')}">${I.tk}Tickets</a></div></div></nav>`;
  const sec = (t, more, u, dark) => `<div class="k-sec${dark ? ' dk' : ''}"><h2>${t}</h2>${more ? `<a href="${u}">${more}${I.arr}</a>` : ''}</div>`;
  const stripe = '<i class="k-stripe" aria-hidden="true"><b></b><b></b><b></b></i>';

  // a result as the SPL site's ticker card: two lines, winner in ink, loser greyed, scorers under each club
  function tick(m, wide) {
    const w = winner(m);
    const line = s => { const k = m[3 + s], g = m[7].filter(x => x[2] === s); return `<div class="k-tl${w === 1 - s ? ' lo' : ''}">${crest(k, 26)}<b>${C[k].name}</b><span class="k-sc">${m[5][s]}</span></div>${g.length ? `<p class="k-gs">${g.map(x => `${E(x[0])} ${x[1]}`).join(', ')}</p>` : ''}`; };
    const x = X(m);
    return `<a class="k-tk${wide ? ' wide' : ''}" href="${href('match', m[0])}"><div class="k-tkh"><span>${day(m[2])} · ${ground(m)}</span><em>${x.awarded ? 'Awarded' : x.agg ? 'Agg ' + x.agg[0] + '–' + x.agg[1] : 'FT'}</em></div>${line(0)}${line(1)}</a>`;
  }
  // the knockout strip (FAS's results-and-fixtures strip, England Football's reference) under the hero
  function strip() {
    const ko = M.filter(m => m[1] !== 'G');
    return `<div class="k-strip"><div class="k-in"><span class="k-stt">Knockout<br>rounds</span><div class="k-sts">${ko.map(m => { const x = X(m); return `<a href="${href('match', m[0])}" class="k-st${m[1] === 'F' ? ' fin' : ''}"><small>${m[1] === 'F' ? 'Final' : (m[1] === 'S1' ? 'SF leg 1' : 'SF leg 2')} · ${fmt(m[2], { day: 'numeric', month: 'short' })}</small>
        <span>${crest(m[3], 20)}<b>${m[3] === 'TAM' ? 'BGT' : m[3]}</b><i>${m[5][0]}</i></span><span>${crest(m[4], 20)}<b>${m[4] === 'TAM' ? 'BGT' : m[4]}</b><i>${m[5][1]}</i></span><em>${x.awarded ? 'Awarded · 2–0 aet' : x.agg ? 'Agg ' + x.agg.join('–') : 'Leg 1'}</em></a>`; }).join('')}</div>
      <a class="k-stall" href="${href('fixtures')}">All ${M.length} results ${I.arr}</a></div></div>`;
  }

  // ---------- the hero: FAS's tall story panels with a timing line ----------
  const HERO = [
    { img: 'assets/cup/news/c1.jpg', kick: 'Final · Saturday 10 January 2026 · Jalan Besar Stadium', title: 'Three in a row for the Sailors', sub: 'Hami Syahin and Anderson Lopes off the bench in extra time; the Sailors keep the Singapore Cup for a third straight edition.', a: [['The final', href('match', 'F')], ['Read the report', href('article', 'final')]], tab: 'Final', tabs: 'Sailors 3–0 BG Tampines' },
    { img: 'assets/cup/news/c4.jpg', kick: 'Final · Ruling of 15 January 2026', title: 'Sailors awarded the final 3–0', sub: 'BG Tampines Rovers fielded fewer than four Singaporeans from the 81st minute. The 2–0 on the pitch became a 3–0 forfeit.', a: [['Read the ruling', href('article', 'forfeit')]], tab: 'Ruling', tabs: 'Article 19.2' },
    { img: 'assets/cup/news/c8.jpg', kick: 'Semi-finals · 14 and 20 December 2025', title: 'Stags hold off the White Swans', sub: 'Four goals at Jurong East, then a 3–1 scare at Our Tampines Hub: BG Tampines through 5–3 on aggregate.', a: [['Leg 2', href('match', 'S2b')], ['Semi-final story', href('article', 'sf2')]], tab: 'Semi-finals', tabs: 'BG Tampines 5–3 agg' }
  ];
  function hero() {
    return `<section class="k-hero" data-hero style="--n:${HERO.length}">${nav(true)}
      <div class="k-hs">${HERO.map((h, j) => `<article class="k-hsl${j ? '' : ' on'}" aria-hidden="${j ? 'true' : 'false'}"><img src="${h.img}" alt="" class="k-him"${j ? ' loading="lazy"' : ''}><span class="k-veil"></span>
        <div class="k-hc"><small>${E(h.kick)}</small><h1>${E(h.title)}</h1><p>${E(h.sub)}</p><div class="k-row">${h.a.map(([t, u], i) => `<a class="k-btn ${i ? 'glass' : 'red'}" href="${u}">${t}${i ? '' : I.arr}</a>`).join('')}</div></div></article>`).join('')}</div>
      <div class="k-pan">${HERO.map((h, j) => `<button class="k-pn${j ? '' : ' on'}" data-slide="${j}" style="background-image:url(${h.img})"><span><b>${E(h.tab)}</b><small>${E(h.tabs)}</small></span><i></i></button>`).join('')}</div></section>${strip()}`;
  }
  let hj = 0, ht = 0;
  function heroGo(j) {
    const h = el.querySelector('[data-hero]'); if (!h) return; hj = (j + HERO.length) % HERO.length;
    h.querySelectorAll('.k-hsl').forEach((x, k) => { x.classList.toggle('on', k === hj); x.setAttribute('aria-hidden', k !== hj); });
    h.querySelectorAll('.k-pn').forEach((x, k) => { x.classList.remove('on'); void x.offsetWidth; x.classList.toggle('on', k === hj); });
  }
  function heroRun() { clearInterval(ht); if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; ht = setInterval(() => heroGo(hj + 1), 7000); }

  // ---------- the road to Jalan Besar: group → semi-finals → final, as one bracket ----------
  function road() {
    const t = table();
    const tie = (a, b) => { const l1 = byId(a), l2 = byId(b), x = X(l2).agg; const k1 = l2[3], k2 = l2[4];
      return `<div class="k-tie"><div class="k-tr${x[0] > x[1] ? '' : ' lo'}">${crest(k1, 26)}<b>${C[k1].name}</b><span>${l1[5][l1[3] === k1 ? 0 : 1]}</span><span>${l2[5][0]}</span><em>${x[0]}</em></div>
        <div class="k-tr${x[1] > x[0] ? '' : ' lo'}">${crest(k2, 26)}<b>${C[k2].name}</b><span>${l1[5][l1[3] === k2 ? 0 : 1]}</span><span>${l2[5][1]}</span><em>${x[1]}</em></div>
        <div class="k-tf"><a href="${href('match', a)}">Leg 1 · ${fmt(l1[2], { day: 'numeric', month: 'short' })}</a><a href="${href('match', b)}">Leg 2 · ${fmt(l2[2], { day: 'numeric', month: 'short' })}</a><span>Agg</span></div></div>`; };
    const f = byId('F');
    return `<section class="k-wrap">${sec('The road to Jalan Besar', 'Fixtures & results', href('fixtures'))}
      <p class="k-lede">${E(CUP.format)}</p>
      <div class="k-road">
        <div class="k-col"><h3><span>1</span>Group stage <small>1 Nov – 7 Dec</small></h3><div class="k-card k-mini">
          <div class="k-mh"><span>Club</span><span>P</span><span>GD</span><span>Pts</span></div>
          ${t.map((r, i) => `<a href="${href('group')}" class="k-mr${i < 2 ? ' q' : ''}"><span class="k-pos">${i + 1}</span>${crest(r.k, 22)}<b>${C[r.k].short}</b><span>${r.p}</span><span>${r.gd > 0 ? '+' : ''}${r.gd}</span><strong>${r.pts}</strong></a>`).join('')}
          <p class="k-note"><i></i>Top two to the semi-finals</p></div>
          <div class="k-bye"><b>Straight to the semi-finals</b><span>${crest('LCS', 22)}Lion City Sailors</span><span>${crest('TAM', 22)}BG Tampines Rovers</span><small>Last season's finalists</small></div></div>
        <div class="k-col"><h3><span>2</span>Semi-finals <small>14 & 20 Dec</small></h3>${tie('S1a', 'S2a')}${tie('S1b', 'S2b')}</div>
        <div class="k-col"><h3><span>3</span>Final <small>10 Jan</small></h3>
          <a class="k-final" href="${href('match', 'F')}" style="background-image:url(assets/cup/news/c1.jpg)"><span class="k-fv"></span>${stripe}
            <small>Jalan Besar Stadium · ${X(f).ko}</small>
            <div class="k-fs">${crest('LCS', 64)}<strong>${f[5][0]}<i>–</i>${f[5][1]}</strong>${crest('TAM', 64)}</div>
            <p><b>Lion City Sailors</b> are the ${CUP.season} champions</p><em>Awarded · 2–0 after extra time on the pitch</em></a></div>
      </div></section>`;
  }

  // ---------- news: FAS's layout, one big story, two beside it, the newswire ----------
  const card = (n, cls) => `<a class="k-nc ${cls || ''}" href="${href('article', n.id)}"><img src="${n.img}" alt="" loading="lazy"><span class="k-nv"></span><span class="k-nt"><em>${E(n.tag)}</em><b>${E(n.title)}</b><small>${fmt(n.date)}</small></span></a>`;
  function newsBlock() {
    return `<section class="k-wrap">${sec('Latest news', 'All news', href('news'))}<div class="k-news">${card(N[0], 'big')}${card(N[1])}${card(N[2])}
      <aside class="k-wire"><h3>Newswire</h3>${N.slice(3).map(n => `<a href="${href('article', n.id)}"><span><small>${fmt(n.date, { day: 'numeric', month: 'short' })} · ${E(n.tag)}</small><b>${E(n.title)}</b></span><img src="${n.img}" alt="" loading="lazy"></a>`).join('')}</aside></div></section>`;
  }
  function scorersBlock(n) {
    const s = scorers(), top = s[0].n;
    return `<div class="k-card k-sco"><h3>Top scorers</h3><ol>${s.slice(0, n).map((x, i) => `<li class="${x.n === top ? 'top' : ''}"><span class="k-pos">${s.findIndex(y => y.n === x.n) + 1}</span>${crest(x.k, 28)}<span><b>${E(x.p)}</b><small>${C[x.k].name}</small></span><i style="--w:${x.n / top * 100}%"></i><strong>${x.n}</strong></li>`).join('')}</ol>
      <a class="k-more" href="${href('stats')}">All ${s.length} scorers ${I.arr}</a></div>`;
  }
  function finalsBlock() {
    return `<div class="k-card k-fin"><h3>The last three finals</h3>${CUP.finals.map(([y, a, b, sc, note]) => `<div class="k-fr"><small>${y}</small><span>${crest(a, 28)}<b>${C[a].short}</b></span><strong>${sc}</strong><span class="r"><b>${C[b].short}</b>${crest(b, 28)}</span>${note ? `<em>${note}</em>` : ''}</div>`).join('')}
      <a class="k-more" href="${href('history')}">Every club's Singapore Cups ${I.arr}</a></div>`;
  }
  function videos() {
    const [v0, ...rest] = CUP.videos;
    return `<section class="k-tv"><div class="k-in">${sec('Highlights', 'SPL on YouTube', YT, true)}<div class="k-tvg">
      <a class="k-tvm" href="https://www.youtube.com/watch?v=${v0[0]}" target="_blank" rel="noopener"><img src="assets/cup/yt/${v0[0]}.jpg" alt="" loading="lazy"><span class="k-nv"></span><span class="k-tvt"><i>${I.play}</i><b>${E(v0[1])}</b><small>${v0[2]}</small></span></a>
      <div class="k-tvl">${rest.map(v => `<a href="https://www.youtube.com/watch?v=${v[0]}" target="_blank" rel="noopener"><span class="k-vth"><img src="assets/cup/yt/${v[0]}.jpg" alt="" loading="lazy"><i>${I.play}</i><em>${v[2]}</em></span><b>${E(v[1])}</b></a>`).join('')}</div></div></div></section>`;
  }
  function watchOn() {
    return `<section class="k-wrap k-on"><div class="k-card"><h3>Every Singapore Cup game, live</h3><div class="k-logos">${CUP.broadcast.map(([t, s]) => `<img src="${s}" alt="${E(t)}" loading="lazy">`).join('')}</div></div>
      <div class="k-card"><h3>Partners and sponsors</h3><div class="k-logos">${CUP.partners.map(([t, s]) => `<img src="${s}" alt="${E(t)}" loading="lazy">`).join('')}</div></div></section>`;
  }
  // one platform: the league's next games, from the SPL's own data, and the next edition of the cup
  function nextUp() {
    let spl = '';
    if (L) {
      const today = new Date().toISOString().slice(0, 10);
      const up = L.matches.filter(m => !m[4] && m[1] >= today).sort((a, b) => a[1] < b[1] ? -1 : 1).slice(0, 3);
      if (up.length) spl = `<div class="k-nx"><small>AIA Singapore Premier League · next up</small><h3>The league is back on ${fmt(up[0][1], { weekday: 'long', day: 'numeric', month: 'long' })}</h3>
        <div class="k-nxl">${up.map(m => `<a href="site.html?match=${L.matches.indexOf(m)}"><span><img class="cr" src="assets/crests/${m[2]}.png" alt="" width="24" height="24">${L.clubs[m[2]].short}</span><em>${day(m[1])}</em><span>${L.clubs[m[3]].short}<img class="cr" src="assets/crests/${m[3]}.png" alt="" width="24" height="24"></span></a>`).join('')}</div>
        <a class="k-btn navy sm" href="site.html">Go to the AIA SPL ${I.out}</a></div>`;
    }
    return `<section class="k-wrap k-next"><div class="k-nx dk">${stripe}<small>Singapore Cup ${CUP.next}</small><h3>Dates and format to follow</h3><p>FAS has not yet announced the ${CUP.next} edition. Sign up once and the draw, the fixtures and the ticket sales come to you.</p><a class="k-btn red sm" href="#">Sign up for cup alerts ${I.arr}</a></div>${spl}</section>`;
  }
  const foot = () => `<footer class="k-foot"><div class="k-in"><div class="k-fl"><img src="assets/cup/brand/logo.png" alt="Singapore Cup"><p>The Singapore Cup is organised by the Football Association of Singapore.</p></div>
    <div><h4>Competitions</h4><a href="site.html">AIA SPL</a><a href="#">SPL 2 [LINK]</a><a href="#">WPL [LINK]</a><a href="#">YPL [LINK]</a></div>
    <div><h4>Singapore Cup</h4><a href="${href('fixtures')}">Fixtures & results</a><a href="${href('group')}">Group</a><a href="${href('stats')}">Stats</a><a href="${href('history')}">History</a></div>
    <div><h4>Fan zone</h4><a href="${href('article', 'tickets')}">Tickets</a><a href="${href('watch')}">Watch</a><a href="#">Shop [LINK]</a></div>
    <div><h4>Contact</h4><p>Football Association of Singapore<br>100 Tyrwhitt Road, Singapore 207542<br><a href="mailto:profootball@fas.org.sg">profootball@fas.org.sg</a></p></div></div>
    <div class="k-in k-copy"><span>© 2026 Football Association of Singapore</span><span>Stackform Studios mock · data from spl.sg</span></div></footer>`;

  // ---------- pages ----------
  function home() {
    return hero() + road() + newsBlock() +
      `<section class="k-wrap">${sec('Group stage results', 'Full group table', href('group'))}<div class="k-tks">${M.filter(m => m[1] === 'G').slice().reverse().map(m => tick(m)).join('')}</div></section>` +
      `<section class="k-wrap k-two">${scorersBlock(6)}${finalsBlock()}</section>` + videos() + nextUp() + watchOn();
  }
  const head = (t, sub, img) => `<header class="k-ph${img ? ' im' : ''}"${img ? ` style="background-image:url(${img})"` : ''}>${nav(false)}<div class="k-in"><small>Singapore Cup ${CUP.season}</small><h1>${t}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${stripe}</header>`;
  function fixtures() {
    const order = ['F', 'S2', 'S1', 'G'];
    return head('Fixtures & results', `${M.length} games, ${goals} goals, 1 November 2025 to 10 January 2026.`) +
      `<section class="k-wrap"><div class="k-chips">${order.map(r => `<a href="#r-${r}">${CUP.rounds[r]}</a>`).join('')}</div>${order.map(r => `<div class="k-round" id="r-${r}"><h2>${CUP.rounds[r]}</h2><div class="k-tks${r === 'F' ? ' one' : ''}">${M.filter(m => m[1] === r).slice().reverse().map(m => tick(m, r === 'F')).join('')}</div></div>`).join('')}</section>` + nextUp();
  }
  function groupPage() {
    const t = table();
    return head('Group stage', 'Five clubs, one round-robin, four games each. The top two went through to the semi-finals.') +
      `<section class="k-wrap"><div class="k-card k-tab"><div class="k-th"><span>Pos</span><span>Club</span><span>P</span><span>W</span><span>D</span><span>L</span><span>GF</span><span>GA</span><span>GD</span><span>Pts</span><span>Form</span></div>
      ${t.map((r, i) => `<div class="k-trw${i < 2 ? ' q' : ''}"><span class="k-pos">${String(i + 1).padStart(2, '0')}</span><span class="k-cl">${crest(r.k, 30)}<b>${C[r.k].name}</b></span><span>${r.p}</span><span>${r.w}</span><span>${r.d}</span><span>${r.l}</span><span>${r.gf}</span><span>${r.ga}</span><span>${r.gd > 0 ? '+' : ''}${r.gd}</span><strong>${r.pts}</strong><span class="k-form">${r.form.map(f => `<i class="${f}">${f}</i>`).join('')}</span></div>`).join('')}
      <p class="k-note"><i></i>Semi-finals. Balestier Khalsa finish above Hougang United on goals scored (10 to 8), level on points and goal difference.</p></div></section>
      <section class="k-wrap">${sec('Results')}<div class="k-tks">${M.filter(m => m[1] === 'G').map(m => tick(m)).join('')}</div></section>`;
  }
  function stats() {
    const s = scorers(), t = table();
    const reds = M.reduce((a, m) => a + cards(m).length, 0);
    const big = M.slice().sort((a, b) => (b[5][0] + b[5][1]) - (a[5][0] + a[5][1]))[0];
    const tiles = [[goals, 'goals in ' + M.length + ' games'], [(goals / M.length).toFixed(2), 'goals a game'], [reds, 'red cards'], [s[0].n, 'goals: Tin Matic and Shingo Nakano, the top scorers']];
    return head('Stats', 'Counted from every game of the ' + CUP.season + ' edition. The final counts as played: 2–0 after extra time.') +
      `<section class="k-wrap"><div class="k-tiles">${tiles.map(([n, t]) => `<div class="k-card"><strong>${n}</strong><span>${t}</span></div>`).join('')}</div></section>
      <section class="k-wrap k-two">${(() => { const top = s[0].n; return `<div class="k-card k-sco"><h3>Goals</h3><ol>${s.map(x => `<li class="${x.n === top ? 'top' : ''}"><span class="k-pos">${s.findIndex(y => y.n === x.n) + 1}</span>${crest(x.k, 28)}<span><b>${E(x.p)}</b><small>${C[x.k].name}</small></span><i style="--w:${x.n / top * 100}%"></i><strong>${x.n}</strong></li>`).join('')}</ol></div>`; })()}
      <div><div class="k-card k-sco"><h3>Goals by club</h3><ol>${(() => { const g = {}; M.forEach(m => m[7].forEach(x => { const k = m[3 + x[2]]; g[k] = (g[k] || 0) + 1; })); const r = Object.entries(g).sort((a, b) => b[1] - a[1]); return r.map(([k, n]) => `<li><span class="k-pos"></span>${crest(k, 28)}<span><b>${C[k].name}</b><small>${M.filter(m => m[3] === k || m[4] === k).length} games</small></span><i style="--w:${n / r[0][1] * 100}%"></i><strong>${n}</strong></li>`).join(''); })()}</ol></div>
      <div class="k-card k-sco"><h3>Sent off</h3><ol>${M.flatMap(m => cards(m).map(r => [r, m])).map(([r, m]) => `<li><span class="k-pos"></span>${crest(m[3 + r[2]], 28)}<span><b>${E(r[0])} <small class="in">${r[1]}</small></b><small>v ${C[m[4 - r[2]]].short} · ${fmt(m[2], { day: 'numeric', month: 'short' })}</small></span><i></i><strong class="rc"></strong></li>`).join('')}</ol></div>
      <div class="k-card k-big"><small>Most goals in a game</small><b>${C[big[3]].short} ${big[5][0]}–${big[5][1]} ${C[big[4]].short}</b><span>${day(big[2])} · ${ground(big)}: 0–2 down, then three Geylang goals from the 83rd minute.</span><a href="${href('match', big[0])}">The game ${I.arr}</a></div></div></section>`;
  }
  function newsPage() {
    return head('News', 'Every Singapore Cup story of the ' + CUP.season + ' edition, from spl.sg.') +
      `<section class="k-wrap"><div class="k-news all">${N.map((n, i) => card(n, i ? '' : 'big')).join('')}</div></section>`;
  }
  function article() {
    const n = art(q.get('article')) || N[0];
    const body = n.body.map(p => {
      if (/^\(.*\)$/.test(p)) return `<p class="k-scl">${E(p)}</p>`;
      if (/\|/.test(p) && p.length < 120) return `<p class="k-fx">${E(p)}</p>`;
      if (/^Unused subs/.test(p)) return `<p class="k-xi">${E(p)}</p>`;
      if (/^(Unused subs|[A-Z][A-Za-z .()]+ ?(\(S\))?): .+,/.test(p) && p.split(',').length > 4) return `<p class="k-xi">${E(p)}</p>`;
      if (p.length < 70 && !/[.”"’]$/.test(p)) return `<h3>${E(p)}</h3>`;
      return `<p>${E(p)}</p>`;
    }).join('');
    const m = n.match && byId(n.match);
    return `<header class="k-ah">${nav(false)}</header><article class="k-art"><div class="k-ahd"><a class="k-bk" href="${href('news')}">← News</a><em>${E(n.tag)}</em><h1>${E(n.title)}</h1><small>${fmt(n.date, { day: 'numeric', month: 'long', year: 'numeric' })} · Singapore Cup ${CUP.season}</small></div>
      <img class="k-aim" src="${n.img}" alt=""><div class="k-abd">${body}${m ? `<div class="k-arel"><small>The game</small>${tick(m, true)}</div>` : ''}<p class="k-src">First published on spl.sg.</p></div></article>
      <section class="k-wrap">${sec('More from the cup', 'All news', href('news'))}<div class="k-news three">${N.filter(x => x.id !== n.id).slice(0, 3).map(x => card(x)).join('')}</div></section>`;
  }
  function match() {
    const m = byId(q.get('match')) || byId('F'), x = X(m), h = m[3], a = m[4];
    const list = [...m[7].map(g => ({ t: 'g', p: g[0], min: g[1], s: g[2] })), ...cards(m).map(r => ({ t: 'r', p: r[0], min: r[1], s: r[2] }))]
      .sort((p, r) => mins(p.min) - mins(r.min));
    const side = s => list.filter(e => e.s === s).map(e => `<span>${e.t === 'r' ? '<i class="rc"></i>' : ''}${E(e.p)} ${e.min}</span>`).join('');
    const rd = m[1] === 'G' ? 'Group stage · Matchday ' + (M.filter(y => y[1] === 'G').indexOf(m) < 4 ? M.filter(y => y[1] === 'G').indexOf(m) + 1 : '') : CUP.rounds[m[1]];
    const facts = [['Ground', ground(m)], ['Date', fmt(m[2], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + (x.ko ? ', ' + x.ko : '')], x.ref && ['Referee', x.ref], x.motm && ['Player of the match', x.motm], x.att && ['Attendance', x.att.toLocaleString('en-GB')], x.agg && ['Aggregate', `${C[h].short} ${x.agg[0]}–${x.agg[1]} ${C[a].short}`]].filter(Boolean);
    return `<header class="k-mhd">${nav(false)}<div class="k-in"><a class="k-bk" href="${href('fixtures')}">← Fixtures & results</a><small>Singapore Cup ${CUP.season} · ${m[1] === 'G' ? 'Group stage' : CUP.rounds[m[1]]}</small>
        <div class="k-msc"><a>${crest(h, 84)}<b>${C[h].name}</b></a><div class="k-mn"><strong>${m[5][0]}<i>–</i>${m[5][1]}</strong><em>${x.awarded ? 'Awarded' : x.aet ? 'AET' : 'Full time'}</em>${x.pitch ? `<small>${x.pitch.join('–')} after extra time on the pitch</small>` : ''}${x.agg ? `<small>${x.agg.join('–')} on aggregate</small>` : ''}</div><a>${crest(a, 84)}<b>${C[a].name}</b></a></div>
        <div class="k-mev"><div>${side(0)}</div><div>${side(1)}</div></div></div>${stripe}</header>
      <section class="k-wrap k-mgrid"><div>${x.note ? `<div class="k-card k-warn"><b>Result awarded</b><p>${E(x.note)}</p><a href="${href('article', 'forfeit')}">The ruling ${I.arr}</a></div>` : ''}
        <div class="k-card k-tml"><h3>Timeline</h3>${list.length ? list.map(e => `<div class="k-te ${e.s ? 'a' : 'h'}"><span class="k-tm">${e.min.replace(' pen', '')}</span><i class="${e.t === 'r' ? 'rc' : 'gl'}"></i><span><b>${E(e.p)}</b><small>${e.t === 'r' ? 'Sent off' : 'Goal' + (/pen/.test(e.min) ? ' · penalty' : '')} · ${C[e.s ? a : h].short}</small></span></div>`).join('') : '<p class="k-dim">No goals.</p>'}</div>
        ${x.xi ? `<div class="k-card k-xis"><h3>Line-ups</h3><div class="k-xg">${[0, 1].map(s => `<div><h4>${crest(s ? a : h, 26)}${C[s ? a : h].name}</h4><ol>${x.xi[s].map(p => { const mm = p.match(/^(.*?) \((?!C\))(.+)\)$/); return mm ? `<li>${E(mm[1])}<small>↔ ${E(mm[2])}</small></li>` : `<li>${E(p)}</li>`; }).join('')}</ol><p><b>Unused</b> ${x.subs[s].map(E).join(', ')}</p></div>`).join('')}</div><p class="k-dim">As published on spl.sg.</p></div>` : `<div class="k-card"><h3>Line-ups</h3><p class="k-dim">${m[1] === 'G' ? 'spl.sg did not publish team sheets for the group stage.' : '[LINE-UPS FROM FAS]'}</p></div>`}</div>
        <aside><div class="k-card k-facts">${facts.map(([k, v]) => `<div><small>${k}</small><b>${E(v)}</b></div>`).join('')}</div>
        ${x.report ? `<h3 class="k-sm">The story</h3>${card(art(x.report))}` : ''}
        ${m[0] === 'F' ? `<h3 class="k-sm">Watch</h3><div class="k-tvl lite">${CUP.videos.slice(0, 2).map(v => `<a href="https://www.youtube.com/watch?v=${v[0]}" target="_blank" rel="noopener"><span class="k-vth"><img src="assets/cup/yt/${v[0]}.jpg" alt=""><i>${I.play}</i><em>${v[2]}</em></span><b>${E(v[1])}</b></a>`).join('')}</div>` : ''}</aside></section>`;
  }
  function cards(m) { return m[8] || []; }
  function mins(s) { const r = String(s).match(/(\d+)(?:\+(\d+))?/); return +r[1] + (r[2] ? +r[2] / 100 : 0); }
  function watch() {
    return head('Watch', 'Every Singapore Cup game is live on Singtel TV, StarHub TV, meWATCH and the SPL\'s YouTube channel.') + videos() + watchOn();
  }
  function history() {
    const rows = L ? Object.entries(L.honours).map(([k, h]) => { const c = (h.honours || []).find(x => x.t === 'Singapore Cup'); return c && [k, c]; }).filter(Boolean).sort((a, b) => b[1].n - a[1].n) : [];
    const nm = k => (C[k] || (L && L.clubs[k]) || { name: k }).name;
    const cr = k => C[k] ? C[k].crest : 'assets/crests/' + k + '.png';
    const max = rows.length ? rows[0][1].n : 1;
    return head('History', 'The Singapore Cup since 1998. Wins by today\'s clubs, from the clubs\' honours on spl.sg.') +
      `<section class="k-wrap k-two"><div class="k-card k-hon"><h3>Singapore Cups by club</h3>${rows.map(([k, c]) => `<div class="k-hr"><img class="cr" src="${cr(k)}" width="36" height="36" alt=""><span><b>${E(nm(k === 'JUR' ? 'JUR' : k))}${k === 'JUR' ? ' <small class="in">as Albirex Niigata (S)</small>' : ''}</b><small>${E(c.y)}</small></span><i style="--w:${c.n / max * 100}%"></i><strong>${c.n}</strong></div>`).join('')}</div>${finalsBlock()}</section>`;
  }

  function render() {
    const P = { home, fixtures, group: groupPage, stats, news: newsPage, article, match, watch, history };
    try { el.innerHTML = top() + `<main class="k-main p-${page}">` + P[page]() + '</main>' + foot(); }
    catch (err) { console.error(err); el.innerHTML = top() + `<main class="k-main"><section class="k-wrap"><h2>This page could not load.</h2><p><a href="cup.html">Back to the Singapore Cup</a></p></section></main>`; }
    document.title = (page === 'home' ? '' : (el.querySelector('h1') || {}).textContent + ' · ') + 'Singapore Cup';
    if (page === 'home') heroRun();
  }
  const netSet = open => { const b = el.querySelector('[data-net]'); if (!b) return; b.classList.toggle('open', open); b.querySelector('.k-net').hidden = !open; b.querySelector('.k-notch').setAttribute('aria-expanded', open); };
  el.addEventListener('click', e => {
    if (e.target.closest('[data-nettoggle]')) return netSet(!el.querySelector('[data-net]').classList.contains('open'));
    const s = e.target.closest('[data-slide]'); if (s) { heroGo(+s.dataset.slide); heroRun(); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') netSet(false); });
  render();
})();
