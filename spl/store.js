/* What FAS's office sets in the admin (admin.html) and the app reads: news, the lead story, notifications,
   the live match console, the votes and the sponsor slots. In the demo it lives in this browser's
   localStorage under one key, so the admin and the app (on the same origin) share it; in the real build it is
   Supabase (cloud.js keeps the two in step). Saved state is never trusted: every field is checked against the defaults' shape on read.
   Loaded after data.js, before app.js / admin.js. */
var SPLSTORE = (function () {
  'use strict';
  // news pictures: the league's own (spl.sg's photo for each story, 9 Nov). A story without one takes its spl.sg photo by id.
  const IMG = { 'bn-DERBY': 'assets/news/eastern-derby-poster.png', 'bn-SAILORS': 'assets/news/sailors-celebration.png',
    'ph-MW6R': 'assets/news/mw6-roundup.jpg', 'ph-MW6P': 'assets/news/mw6-preview.jpg', 'ph-MW5R': 'assets/news/mw5-roundup.jpg', 'ph-MW5P': 'assets/news/mw5-preview.jpg',
    'ph-MW4R': 'assets/news/mw4-roundup.jpg', 'ph-MW4P': 'assets/news/mw4-preview.jpg', 'ph-MW3R': 'assets/news/mw3-roundup.jpg', 'ph-SPL': 'assets/news/spl-notice.jpg',
    'R6-1': 'assets/news/mw6r-1.jpg', 'R6-2': 'assets/news/mw6r-2.jpg', 'R6-3': 'assets/news/mw6r-3.jpg', 'R6-4': 'assets/news/mw6r-4.jpg', 'R6-5': 'assets/news/mw6r-5.jpg', 'R6-6': 'assets/news/mw6r-6.jpg', 'R6-7': 'assets/news/mw6r-7.jpg', 'R6-8': 'assets/news/mw6r-8.jpg', 'R7-1': 'assets/news/mw7r-1.jpg', 'R7-2': 'assets/news/mw7r-2.jpg', 'R7-3': 'assets/news/mw7r-3.jpg', 'R7-4': 'assets/news/mw7r-4.jpg', 'R7-5': 'assets/news/mw7r-5.jpg', 'R7-6': 'assets/news/mw7r-6.jpg', 'R7-7': 'assets/news/mw7r-7.jpg', 'R8-1': 'assets/news/mw8r-1.jpg', 'R8-2': 'assets/news/mw8r-2.jpg', 'R8-3': 'assets/news/mw8r-3.jpg', 'R8-4': 'assets/news/mw8r-4.jpg', 'R8-5': 'assets/news/mw8r-5.jpg', 'R8-6': 'assets/news/mw8r-6.jpg', 'R8-7': 'assets/news/mw8r-7.jpg', 'ph-MW7R': 'assets/news/mw7-roundup.jpg', 'ph-MW8R': 'assets/news/mw8-roundup.jpg', 'ph-MW7P': 'assets/news/mw7-preview.jpg', 'ph-MW8P': 'assets/news/mw8-preview.jpg', 'ph-RESTART': 'assets/news/restart.jpg' };
  // shop photos (FAS's Shopee Mall listings, 9 Nov 2026), as library keys 'shop:<name>'
  ['ball', 'home', 'away', 'fanjersey', 'asean2004', 'retro94', 'retro94b', 'lions1998', 'asean2012', 'tiger2007', 'tiger2007b', 'teeroar', 'cap', 'capb', 'keychain', 'hgu-home', 'lcs-away', 'lcs-awayb', 'yls-home', 'gey-home', 'lcs-home', 'tam-home'].forEach(k => { IMG['shop:' + k] = 'assets/shop/' + k + '.jpg'; });
  // a story's photos (Hafiz, 9 Nov): up to 6, each a library key or an uploaded picture (a data URL until the backend's storage is on)
  const plPic = k => { const m = /^pl:(LCS|TAM|GEY|JUR):(\d{1,3})$/.exec(k || ''); return m ? `assets/players/${m[1]}/${m[2]}.png` : ''; };
  // an uploaded picture is only ever a whole data URL of a JPEG, PNG or WebP: nothing may follow the base64 (security review, 21 Dec)
  const dataImg = (x, max) => typeof x === 'string' && x.length < (max || 700000) && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(x);
  const photos = a => Array.isArray(a) ? a.filter(x => typeof x === 'string' && (IMG[x] || plPic(x) || dataImg(x))).slice(0, 12) : [];
  // a spl.sg story's photo, saved on the site by tools/spl-feeds.mjs (Hafiz, 21 Dec)
  const sgPic = k => /^assets\/news\/sg\/[a-z0-9-]{8,120}\.jpg$/.test(k || '') ? k : '';
  const picUrl = k => IMG[k] || plPic(k) || sgPic(k) || (dataImg(k) ? k : '');
  // a story is in the app once published, or once its scheduled time has come
  const isOut = (n, now) => n.status === 'live' || (n.status === 'scheduled' && n.at && n.at <= (now || Date.now()));
  const picsOf = n => { const a = (n.imgs || []).filter(picUrl); return a.length ? a : (n.img && picUrl(n.img) ? [n.img] : []); };
  const NEWS_IMG = { n10: 'ph-MW6R', n3: 'ph-MW4R', n4: 'ph-MW4R', n5: 'ph-MW3R', n7: 'ph-SPL', n8: 'ph-MW5P', n9: 'ph-MW4P', n6: 'ph-SPL' };
  const KEY = 'spl-admin', EVK = 'spl-events';
  const GROUNDS = [...new Set(SPL.matches.map(m => m[5]))]; // a moved game can only go to a ground the league uses
  const C = SPL.clubs, sh = k => C[k].short;
  const sc = m => `${m[4][0]}–${m[4][1]}`;
  const goals = (m, k) => (m[6] || []).filter(g => g[2] === k).map(g => `${g[0]} ${g[1]}'`).join(', ');
  // a matchweek's results, written out from the results themselves
  const roundup = mw => SPL.matches.filter(m => m[0] === mw && m[4]).map(m => {
    const h = goals(m, m[2]), a = goals(m, m[3]);
    return `${C[m[2]].name} ${sc(m)} ${C[m[3]].name}, ${m[5]}.` + (h || a ? ` ${[h && sh(m[2]) + ': ' + h, a && sh(m[3]) + ': ' + a].filter(Boolean).join('. ')}.` : ' No goals.');
  }).join('\n\n');
  const preview6 = () => {
    const pos = k => { const i = SPL.table.findIndex(r => r[0] === k), r = SPL.table[i]; return `${i + 1}${['st', 'nd', 'rd'][i] || 'th'}, ${r[2] * 3 + r[3]} pts`; };
    return SPL.matches.filter(m => m[0] === 6 && !m[4]).map(m => `${C[m[2]].name} (${pos(m[2])}) v ${C[m[3]].name} (${pos(m[3])}) · ${m[5]}, ${m[7]}.`).join('\n\n') +
      '\n\nGeylang lead on 13 points with Tampines a point behind having played a game fewer. Earlier in the round Tanjong Pagar and Jurong drew 1–1 and the Young Lions won 2–0 at Hougang, Hisatoshi Nishido scoring both.';
  };
  const seedNews = () => [
    // spl.sg's stories of 20–30 Nov (read 8 Dec; data/notes.md): the MW7 and MW8 previews and roundups and the restart notice
    { id: "n15", tag: "Roundup", date: "2026-11-30", title: "2026/27 Singapore Premier League Matchweek 8: Roundup", dek: "The Sailors and Tampines stay unbeaten and level at the top going into the two-month break; Geylang hit Tanjong Pagar for five.", body: "SINGAPORE, 30 NOVEMBER – Lion City Sailors and Tampines Rovers claimed narrow victories over Young Lions and FC Jurong respectively to remain unbeaten and occupy the top two spots in the 2026/27 Singapore Premier League (SPL) standings heading into a two-month break. Elsewhere, Geylang International swept aside Tanjong Pagar United to return to winning ways, while Balestier Khalsa and Hougang United played out a goalless draw. We recap all the action here…\n\nEagles romp to dominant victory\n\nGeylang 5-0 Tanjong Pagar | Our Tampines Hub | 27 November\n\nDejan Racic 43’, Yang Hyeonju 49’, 85’, Ryoya Taniguchi 53’, Kim Taeuk 90+4’\n\n[PHOTO]\n\nHaving come agonisingly close moments earlier, Racic was not to be denied, giving Geylang the lead with an instinctive volley from inside the area just before the break, with the floodgates opening after the restart.\n\nYang doubled Geylang’s advantage in the 49th minute with a fine finish into the bottom corner before Taniguchi’s powerful strike from Kim’s pass made it 3-0 four minutes later.\n\nYang then grabbed his second of the night, tapping home after Racic’s effort fell into his path five minutes from time. Kim added a fifth with a well-placed header in second-half stoppage time as the Eagles bounced back from a 5-0 defeat to the Sailors last time out.\n\nFacts\n\nGeylang kept their fifth clean sheet of the 2026/27 SPL season, and 16-year-old forward Putera Nur Muhammad Irfan made his professional debut.\n\nSpoils shared between wasteful Hougang and 10-man Balestier\n\nBalestier 0-0 Hougang | Bishan | 28 November\n\n[PHOTO]\n\nClear chances were at a premium in the first half, with Tin Matic’s early goal ruled out for offside in the build-up before Jordan Emaviwe fired into the side netting.\n\nThe game opened up after the restart, with Natthakit Phosri’s effort deflected over by Mario Mustapic before Balestier were reduced to 10 men in the 54th minute. Winger Daniel Goh’s yellow card was upgraded to red following an on-field VAR review for striking Washington Jaramillo in the face.\n\n[PHOTO]\n\nHougang looked to capitalise on their numerical advantage, but Emaviwe headed wide twice. Balestier substitute Azim Akbar nearly scored an own goal in the 83rd minute, while Takahiro Koga produced a late double save to deny Hiro Mizuguchi and preserve the draw.\n\nFacts\n\nRed card – Daniel Goh (Balestier) 54’\n\nStags edge White Swans in tight contest\n\nTampines 1-0 Jurong | Our Tampines Hub | 29 November\n\nShah Shahiran 58’\n\n[PHOTO]\n\nIn a scrappy encounter at Our Tampines Hub, Tampines nearly took the lead after just 20 seconds through Naberu Yoshitaka Furusawa, but the forward’s snapshot was kept out by Hassan Sunny.\n\nThe breakthrough came just before the hour mark against the run of play, as Shah dispossessed Syed Firdaus Hassan before calmly finishing past Hassan.\n\n[PHOTO]\n\nThe Stags nearly doubled their lead in the 77th minute, but Hassan denied Faris Ramli. Tampines have collected 19 points from their opening seven SPL matches, five more than at the same stage of the 2025/26 season.\n\nSailors earn hard-fought win over Young Lions\n\nYoung Lions 1-2 Sailors | Jalan Besar | 29 November\n\nKai Whitmore pen. 83’ | Shawal Anuar 47’, Bobby Adekanye 68’\n\n[PHOTO]\n\nShawal put the Sailors ahead shortly after the restart, pouncing on a loose ball after the Young Lions failed to clear Ryhan Stewart’s cross. Miyu Sato saw his effort ruled out for offside in the 57th minute, before Adekanye doubled the Sailors’ lead four minutes after coming on.\n\n[PHOTO]\n\nWhitmore won a penalty after being brought down by Hariss Harun and converted it in the 83rd minute. With Hugo Gomes sent off in the closing stages, the Sailors dug deep to secure all three points. Matthias Phaeton was also shown a red card after the final whistle.\n\nFacts\n\nRed cards – Hugo Gomes (Sailors) 90+2’, Matthias Phaeton (Sailors)", img: "ph-MW8R", imgs: ['ph-MW8R', 'R8-1', 'R8-2', 'R8-3', 'R8-4', 'R8-5', 'R8-6', 'R8-7'], status: "live" },
    { id: "n14", tag: "Preview", date: "2026-11-27", title: "SPL 2026/27 Matchweek 8: Teams aim to enter mid-season break on a high", dek: "All eight sides play their last league games before the break; the Sailors look to keep top spot at Young Lions.", body: "Matchweek 8 of the 2026/27 Singapore Premier League (SPL) season gets underway on Friday, with all eight sides playing their final league fixtures before the mid-season break.\n\nGeylang International vs Tanjong Pagar United | Friday, 27 November | 7:30pm | Our Tampines Hub\n\nGeylang look for a response to their 5-0 defeat to the Sailors, their first league defeat of the season. The Eagles have won their last five competitive meetings with Tanjong Pagar.\n\nBalestier Khalsa vs Hougang United | Saturday, 28 November | 7:30pm | Bishan Stadium\n\nThe Tigers have suffered back-to-back defeats, while Hougang remain winless after seven league matches and have lost their last six.\n\nTampines Rovers vs FC Jurong | Sunday, 29 November | 7:30pm | Our Tampines Hub\n\nA 5-0 win over Hougang extended the Stags’ unbeaten start to six league matches. Hide Higashikawa scored four times to take his league tally to nine.\n\nYoung Lions vs Lion City Sailors | Sunday, 29 November | 7:30pm | Jalan Besar Stadium\n\nThe Sailors’ five-match league winning run has brought 23 goals and one conceded. Matthias Phaëton has five goals in the opening six league matches.", img: "ph-MW8P", imgs: [], status: "live" },
    { id: "n13", tag: "Roundup", date: "2026-11-23", title: "2026/27 Singapore Premier League Matchweek 7: Roundup", dek: "The Sailors end Geylang’s unbeaten start with five, and Higashikawa scores four as Tampines rout Hougang.", body: "SINGAPORE, 23 NOVEMBER – Lion City Sailors reclaimed top spot in the 2026/27 Singapore Premier League (SPL) with an emphatic win over Geylang International, while Tampines Rovers moved into second place on goal difference after romping past Hougang United. Elsewhere, FC Jurong and Tanjong Pagar United also came away with wins against Balestier Khalsa and Young Lions. We recap all the action here…\n\nJurong prevail in five-goal thriller\n\nJurong 3-2 Balestier | Jurong East | 20 November\n\nSeo Seung-woo 45+3’, Lee Jaeyong 53’, Kodai Dohi 74’ | Daniel Goh 34’, 71’\n\n[PHOTO]\n\nAfter Goh fired Balestier ahead in the 34th minute, Jurong drew level in first-half stoppage time when Seo capitalised on Balestier’s failure to clear Seiya Satsukida’s corner. Lee then rose highest to head home Satsukida’s delivery eight minutes after the restart.\n\nGoh restored parity in the 71st minute, but Jurong had the final say four minutes later as Dohi broke the offside trap and finished confidently to secure all three points.\n\nJaguars win the battle of the cats\n\nYoung Lions 2-4 Tanjong Pagar | Jalan Besar | 21 November\n\nMiyu Sato 17’, Toi Kagami 38’ | Naqiuddin Eunos 25’, Riku Fukashiro 30’, Boris Kopitovic pen. 45+2’, Masahiro Sugita 68’\n\n[PHOTO]\n\nSato opened the scoring for the Young Lions before Naqiuddin and Fukashiro turned the game around. Kagami drew the hosts level, but Kopitovic restored Tanjong Pagar’s lead from the penalty spot in first-half stoppage time after an on-field VAR review.\n\n[PHOTO]\n\nSugita sealed the win for the Jaguars in the 68th minute, driving through the middle before unleashing a shot that Izwan Mahbud could only push into his own net.\n\nRuthless Sailors end Geylang’s unbeaten start\n\nSailors 5-0 Geylang | Jalan Besar | 22 November\n\nToni Datkovic 45’, Matthias Phaeton 48’, Lennart Thy pen. 53’, 60’, Ilhan Fandi 79’\n\n[PHOTO]\n\nThe Sailors took the lead on the stroke of half-time through Datkovic’s header, with Phaeton doubling their advantage shortly after the restart. Thy converted a penalty after being brought down by Kim Taeuk and struck again with a header from Diogo Costa’s cross.\n\n[PHOTO]\n\nSubstitutes Bart Ramselaar and Ilhan Fandi then combined for the fifth. Geylang suffered their first defeat of the season after four wins and two draws.\n\nHigashikawa inspires Tampines in Hougang rout\n\nHougang 0-5 Tampines | Bishan | 22 November\n\nHide Higashikawa 6’, pen. 65’, 81’, 83’, Shodai Yokoyama 54’\n\n[PHOTO]\n\nHigashikawa opened the scoring in the sixth minute. Substitute Yokoyama, on the pitch for less than a minute, doubled the lead with a deflected effort before Higashikawa scored from the spot.\n\n[PHOTO]\n\nTwo goals in two minutes from Higashikawa completed his four-goal haul. Hougang remain winless in the SPL this season, with one draw and six defeats.", img: "ph-MW7R", imgs: ['ph-MW7R', 'R7-1', 'R7-2', 'R7-3', 'R7-4', 'R7-5', 'R7-6', 'R7-7'], status: "live" },
    { id: "n12", tag: "Announcement", date: "2026-11-20", title: "SPL 2026/27 restart moved up to 22 January 2027", dek: "The AFC Asian Cup’s postponement brings two rounds forward: the league resumes on Friday 22 January.", body: "SINGAPORE, 20 NOVEMBER 2026 – The Singapore Premier League (SPL) 2026/27 season will resume on 22 January 2027, earlier than originally scheduled, following the postponement of the AFC Asian Cup Saudi Arabia 2027.\n\nThe Asian Football Confederation announced on 3 November that the tournament will now take place from 22 December 2027 to 21 January 2028, instead of 7 January to 5 February 2027.\n\nTo facilitate the earlier resumption, two matchweeks have been brought forward. The round originally scheduled for 12 to 14 March 2027 will now be played from 22 January 2027, starting with FC Jurong against Balestier Khalsa at Jurong East Stadium at 7.30pm. The round originally scheduled for 2 to 4 April 2027 will now be played from 29 January 2027, starting with Tanjong Pagar United against Hougang United at Jurong East Stadium at 7.30pm.\n\nAll other fixtures remain on their originally scheduled dates. The updated fixture list is on the Fixtures page.", img: "ph-RESTART", imgs: [], status: "live" },
    { id: "n11", tag: "Preview", date: "2026-11-20", title: "SPL 2026/27 Matchweek 7: Geylang and Sailors lock horns in clash of the week", dek: "The season resumes after the international break with first against second at Jalan Besar.", body: "The 2026/27 Singapore Premier League (SPL) season resumes this weekend following the November international break, with a top-of-the-table clash between Geylang International and Lion City Sailors headlining the action.\n\nFC Jurong vs Balestier Khalsa | Friday, 20 November | 7:30pm | Jurong East Stadium\n\nFourth-placed Jurong and fifth-placed Balestier are level on points. Jurong will be without Shunsuke Ono after his red card against Tanjong Pagar, while Balestier welcome back Bill Mamadou after a four-match suspension.\n\nYoung Lions vs Tanjong Pagar United | Saturday, 21 November | 7:30pm | Jalan Besar Stadium\n\nYoung Lions ended a 10-match winless run with a 2-0 win over Hougang but will be without Garv Sahoo, ruled out with an ACL injury. Tanjong Pagar are without the suspended Jared Gallagher.\n\nLion City Sailors vs Geylang International | Sunday, 22 November | 7:30pm | Jalan Besar Stadium\n\nSeparated by one point and both unbeaten, the leaders meet at Jalan Besar. The Sailors have won the last three league meetings.\n\nHougang United vs Tampines Rovers | Sunday, 22 November | 7:30pm | Bishan Stadium\n\nThe Stags’ four-match winning run ended with a goalless draw in the Eastern Derby; they come into this on the back of a 3-2 Shopee Cup win over Ratchaburi.", img: "ph-MW7P", imgs: [], status: "live" },
    { id: 'n10', tag: 'Roundup', date: '2026-11-02', title: '2026/27 Singapore Premier League Matchweek 6: Roundup', dek: 'A goalless Eastern Derby keeps Geylang top, the Sailors become the first side to 20 goals, and Young Lions finally win.', body: "SINGAPORE, 2 NOVEMBER 2026 – Tanjong Pagar United and FC Jurong shared the points in a 1-1 draw, while Young Lions picked up a first victory of the season against Hougang United. Lion City Sailors beat Balestier Khalsa 4-0, while Tampines Rovers and Geylang International played out a goalless stalemate in the Eastern Derby. We recap all the action here…\n\nJaguars and White Swans share the spoils\n\nTanjong Pagar 1-1 Jurong | Jurong East | 30 October\n\nLee Jaeyong O.G. 90+10’ | Seiya Satsukida 49’\n\n[PHOTO]\n\nTanjong Pagar United and FC Jurong drew 1-1 at Jurong East Stadium, with the equaliser coming deep into stoppage time.\n\nSeiya Satsukida put Jurong ahead in the 49th minute.\n\n[PHOTO]\n\nJurong had Shunsuke Ono sent off in the 81st minute, and in the tenth minute of stoppage time Lee Jaeyong turned the ball into his own net to draw Tanjong Pagar level.\n\nFacts\n\nRed Card – Shunsuke Ono (Jurong) 81’\n\nYoung Lions claim first win of the season\n\nHougang 0-2 Young Lions | Bishan | 31 October\n\nHisatoshi Nishido 5’, 73’\n\n[PHOTO]\n\nHisatoshi Nishido scored twice as Young Lions beat Hougang United 2-0 at Bishan Stadium for their first win of the season.\n\nNishido put Young Lions ahead in the fifth minute.\n\n[PHOTO]\n\nNishido doubled the lead in the 73rd minute.\n\nHougang had two goals ruled out after VAR reviews, and Miyu Sato missed a penalty for Young Lions.\n\nSailors run riot against Tigers\n\nBalestier 0-4 Sailors | Bishan | 1 November\n\nShawal Anuar 31’, Antonio Mance pen. 37’, Matthias Phaëton 81’, Lennart Thy 85’\n\n[PHOTO]\n\nShawal Anuar opened the scoring as Lion City Sailors beat Balestier Khalsa 4-0 at Bishan Stadium.\n\nShawal put the Sailors ahead in the 31st minute.\n\n[PHOTO]\n\nAntonio Mance doubled the lead from the penalty spot six minutes later.\n\nMatthias Phaëton made it 3-0 in the 81st minute, and Lennart Thy added a fourth four minutes later as the Sailors became the first side to reach 20 league goals this season.\n\nEastern Derby ends all square\n\nTampines 0-0 Geylang | Our Tampines Hub | 1 November\n\n[PHOTO]\n\nTampines Rovers and Geylang International drew 0-0 at Our Tampines Hub in the Eastern Derby.\n\nRyoya Taniguchi had a goal ruled out for offside in the 36th minute.\n\nGeylang go into the international break top of the table, having played a game more than the Sailors and Tampines.", img: 'R6-7', imgs: ['R6-7', 'R6-1', 'R6-2', 'R6-3', 'R6-4', 'R6-5', 'R6-6', 'R6-8'], status: 'live' },
    { id: 'n1', tag: 'Preview', date: '2026-10-31', title: 'SPL 2026/27 Matchweek 6: Eastern Derby takes centre stage', dek: 'Tampines host Geylang with top spot on the line; Sailors go to Bishan to face Balestier.', body: preview6(), img: 'bn-DERBY', status: 'live' },
    { id: 'n2', tag: 'Roundup', date: '2026-10-26', title: 'Matchweek 5: Sailors six, Stags stay perfect, Eagles keep the lead', dek: 'Six without reply at Jalan Besar; Higashikawa moves to six for the season at Jurong East.', body: roundup(5), img: 'bn-SAILORS', status: 'live' },
    { id: 'n3', tag: 'Review', date: '2026-10-20', title: 'Five lessons from Matchweek 4 of the Singapore Premier League', dek: 'The Jurong East hoodoo is over, and the Young Lions problem is a finishing problem.', body: '[FULL ARTICLE FROM SPL.SG]', img: '', status: 'live' },
    { id: 'n4', tag: 'Roundup', date: '2026-10-19', title: 'Matchweek 4: Sailors end eight-match Jurong East wait', dek: 'Haag from the spot and Shawal late; Tampines come from behind to beat the Young Lions 4–1.', body: roundup(4), img: '', status: 'live' },
    { id: 'n5', tag: 'Roundup', date: '2026-10-14', title: 'Matchweek 3: Geylang go top after seeing off Jurong', dek: 'Sahil and Racic turn it around at Our Tampines Hub; Jackson wins his first in charge of the Sailors.', body: roundup(3), img: '', status: 'live' },
    { id: "n7", tag: "Announcement", date: "2026-10-16", title: "FAS haze advisory: FA Cup final off", dek: "The FA Cup final and third-place play-off were called off because of haze, and FAS set out the limits for SPL matches.", body: "The FAS\u2013SPL Haze Management Protocol, drawn up with SportSG, decides whether matches go ahead based on the one-hour PM2.5 reading for each zone. SPL, Singapore Cup, SPL2 and international matches can be played up to a reading of 200 and are suspended or postponed above it.\n\nProfessional matches are checked from 12 hours before kick-off, with a final check 30 minutes before. For the SPL, Jalan Besar and Our Tampines Hub count as East, Jurong East as West and Bishan as Central.\n\nAmateur and youth football has stricter limits. With the West's PSI above 200, the FA Cup final and third-place play-off at Jurong East Stadium on 17 October did not go ahead and will be rescheduled.", img: '', status: 'live' },
    { id: "n8", tag: "Preview", date: "2026-10-23", title: "Matchweek 5: Top three look to extend unbeaten starts", dek: "Geylang, Tampines and the Sailors are all unbeaten going into the weekend.", body: "Tampines, the only side with a perfect record, visited FC Jurong, who had lost their last two. Hide Higashikawa led the scoring chart with four goals.\n\nThe Sailors hosted Tanjong Pagar, who had lost their last 20 competitive meetings with them. Bottom side Young Lions, on a four-game losing run, hosted Balestier, and Geylang closed the round against winless Hougang on Monday night.", img: '', status: 'live' },
    { id: "n9", tag: "Preview", date: "2026-10-15", title: "Matchweek 4: Jurong v Sailors headlines the weekend", dek: "Two title-chasing sides meet at Jurong East, and leaders Geylang go to Balestier.", body: "FC Jurong hosted the Sailors after their eight-game SPL winning run was ended by Geylang. The Sailors came in off a 1\u20130 ACL Two win at Tai Po but were without left-back Nur Adam Abdullah, who has a cruciate ligament injury.\n\nGeylang, perfect after three games, went to Balestier. The last five meetings between the two produced 32 goals. Tampines hosted Young Lions, having won their last five meetings, and Tanjong Pagar played Hougang on Friday.", img: '', status: 'live' },
    { id: 'n6', tag: 'Fixtures', date: '2026-10-01', title: 'Fixture update: Lion City Sailors v Tampines Rovers', dek: 'The Matchweek 2 meeting moves to Thursday 4 February 2027 because of AFC commitments.', body: 'The Matchweek 2 fixture between Lion City Sailors and Tampines Rovers at Jalan Besar Stadium has been rescheduled to Thursday 4 February 2027 because of both clubs\' AFC commitments.', img: '', status: 'live' }
  ];
  // Goal of the Month — October 2026 shortlist, from the roundups; vote counts are the demo's placeholders
  const seedGotm = () => ({ month: 'October', closes: '2026-11-09', open: true, winner: '', goals: [
    { id: 'g1', player: 'Hide Higashikawa', team: 'TAM', match: 'Tampines 4–1 Young Lions', min: "90+7'", how: 'Curled first-time finish from the edge of the box to seal the comeback.' },
    { id: 'g2', player: 'Matthias Phaeton', team: 'LCS', match: 'Sailors 6–1 Young Lions', min: "83'", how: 'Solo run from halfway, two beaten, slotted low.' },
    { id: 'g3', player: 'Yang Hyeonju', team: 'GEY', match: 'Geylang 3–0 Hougang', min: "90+1'", how: 'Volleyed from Ogawa\'s cross on the stretch.' },
    { id: 'g4', player: 'Hariss Harun', team: 'LCS', match: 'Sailors 6–0 Tanjong Pagar', min: "90+5'", how: 'The captain, from thirty yards, into the top corner.' },
    { id: 'g5', player: 'Seiya Satsukida', team: 'JUR', match: 'Jurong 2–3 Tampines', min: "47'", how: 'Chest and half-volley straight from the restart.' }
  ], base: { g1: 412, g2: 388, g3: 301, g4: 527, g5: 164 }, previous: [{ month: 'September', player: 'Lazar Vujanic', team: 'TPU', match: 'Balestier 3–4 Tanjong Pagar' }] });
  // Monthly awards (Hafiz, 5 Nov): a card per month, worked through shortlist, clips and write-ups, vote, announce.
  // October's shortlists are the ones in the app (top scorers from the results; goals from the roundups); clips are the SPL
  // channel's highlights of those matches, start and end times still to be set by FAS. Vote counts are the demo's placeholders.
  const seedPotm = () => ({ month: 'October', mkey: '2026-10', closes: '2026-11-09', open: true, winner: '', list: [
    { id: 'p1', name: 'Hide Higashikawa', team: 'TAM', n: 25, line: '4 goals', how: "Tanjong Pagar 0–4 Tampines 63'; Tampines 4–1 Young Lions 73', 90+7'; Jurong 2–3 Tampines 41'" },
    { id: 'p2', name: 'Matthias Phaeton', team: 'LCS', n: 23, line: '3 goals', how: "Sailors 6–1 Young Lions 74', 83'; Sailors 6–0 Tanjong Pagar 60'" },
    { id: 'p3', name: 'Hugo Gomes', team: 'LCS', n: 3, line: '2 goals', how: "Sailors 6–1 Young Lions 37'; Sailors 6–0 Tanjong Pagar 37'" },
    { id: 'p4', name: 'Giovanni Haag', team: 'LCS', n: 24, line: '2 goals', how: "Jurong 0–2 Sailors 41'; Sailors 6–0 Tanjong Pagar 87'" },
    { id: 'p5', name: 'Yang Hyeonju', team: 'GEY', n: 18, line: '2 goals', how: "Geylang 3–0 Hougang 45+2', 90+1'" }
  ], base: { p1: 1840, p2: 1312, p3: 655, p4: 590, p5: 702 } });
  const OCT_CLIPS = { g1: '5xO_KqatlIs', g2: '', g3: 'LPIRSVkUwSU', g4: '1Fkaos7SD_I', g5: 'xnJWW1HOpKo' };
  const seedAwards = () => ({ months: [
    { key: '2026-09', month: 'September', stage: 'announced', opens: '', closes: '', potm: { picks: [], winner: '' },
      gotm: { picks: [{ id: 'gs1', player: 'Lazar Vujanic', team: 'TPU', match: 'Balestier 3–4 Tanjong Pagar', min: '', how: '', clip: '', from: '', to: '' }], winner: 'gs1' } },
    { key: '2026-10', month: 'October', stage: 'voting', opens: '2026-11-02T10:00', closes: '2026-11-09T23:59',
      potm: { picks: seedPotm().list.map(x => Object.assign({ write: '' }, x)), winner: '' },
      gotm: { picks: seedGotm().goals.map(g => Object.assign({ clip: OCT_CLIPS[g.id] ? 'https://youtu.be/' + OCT_CLIPS[g.id] : '', from: '', to: '' }, g)), winner: '' } }] });
  // the section sponsor slots the app carries; empty partner shows [PARTNER]
  const SLOTS = { gotm: 'Goal of the Month', potm: 'Player of the Match', stats: 'Player stats', moments: 'Moments', live: 'Live match centre' };
  const seedSponsors = () => { const o = {}; Object.keys(SLOTS).forEach(k => { o[k] = { partner: '', from: '', to: '' }; }); return o; };
  // the partners screen after the splash: AIA as title partner, then the league's official partners in the order the
  // SPL's own partner strip lists them (supplied by the owner, 4 Nov 2026; logos cut from it into assets/partners/)
  // h: the height each mark is drawn at, so they read as the same size (a tall lockup gets more, a long wordmark less)
  const PL = [['Singapore Pools', 'singapore-pools', 60], ['adidas', 'adidas', 44], ['Trip.com', 'trip-com', 32], ['Dongfeng by Volt Auto', 'dongfeng', 42], ['MSIG', 'msig', 44], ['Polar', 'polar', 34], ['Playback', 'playback', 15], ['Pan Pacific Leasing Group', 'pan-pacific', 36]];
  const seedPartners = () => [{ name: 'AIA', tier: 'Title partner', logo: 'aia' }].concat(PL.map(([name, f, h]) => ({ name, tier: 'Official partner', logo: `assets/partners/${f}.png`, h })));
  const withClips = g => { g.goals.forEach(x => { x.clip = OCT_CLIPS[x.id] ? 'https://youtu.be/' + OCT_CLIPS[x.id] : ''; x.from = ''; x.to = ''; }); return g; };
  // the Shop (Hafiz, 9 Nov, option A): the office pastes each product's Shopee link and adds its photos; Buy opens that link.
  // Seed: FAS's Shopee Mall store as listed on 9 Nov 2026. A product's photos: the first is its tile, the second its sheet.
  const SHOP_URL = 'https://shopee.sg/search?keyword=football%20association%20of%20singapore';
  const seedShop = () => [
    ['ball', 'adidas TIRO Singapore Premier League Ball', 'league', 'gear', '75.00', 0, '58% 50%', '', 0],
    ['home', 'Singapore 26/27 Home Replica Jersey', 'lions', 'jersey', '99.00', 0, '50% 12%', '4.9', 768],
    ['away', 'Singapore 26/27 Away Replica Jersey', 'lions', 'jersey', '99.00', 0, '50% 12%', '5.0', 128],
    ['fanjersey', 'Fan Jersey', 'lions', 'jersey', '14.90', 40, '50% 35%', '4.9', 419],
    ['asean2004', 'Singapore 2004 ASEAN Champions Jersey', 'lions', 'retro', '35.00', 0, '44% 50%', '4.9', 305],
    ['retro94', 'Singapore 1994 Double Commemorative Jersey', 'lions', 'retro', '35.00', 0, '50% 35%', '4.9', 327, 0, 'retro94b'],
    ['lions1998', '1998 Inspired Limited Edition Jersey', 'lions', 'retro', '35.00', 0, '55% 45%', '4.9', 422],
    ['asean2012', 'Singapore 2012 ASEAN Champions Jersey', 'lions', 'retro', '45.00', 0, '62% 40%', '5.0', 171],
    ['tiger2007', 'Singapore 2007 Tiger Cup Champions Jersey', 'lions', 'retro', '35.00', 0, '50% 30%', '5.0', 71, 0, 'tiger2007b'],
    ['teeroar', 'The Lions Fan Tee, Roar & Rise', 'lions', 'gear', '14.90', 40, '52% 50%', '5.0', 222],
    ['', 'The Lions Fan Tee, Classic Crest', 'lions', 'gear', '14.90', 40, '', '5.0', 108],
    ['cap', 'The Lions Fan Cap', 'lions', 'gear', '12.00', 20, '62% 50%', '4.9', 145, 0, 'capb'],
    ['keychain', 'The Lions Blindbox Keychain', 'lions', 'gear', '10.00', 0, '50% 60%', '4.9', 241],
    ['', 'The Lions Kids Fan Tee, Roar & Rise', 'lions', 'gear', '20.00', 0, '', '5.0', 68],
    ['', 'The Lions Kids Fan Tee, Classic Crest', 'lions', 'gear', '20.00', 0, '', '4.9', 57],
    ['', 'Singapore Fan Scarf', 'lions', 'gear', '15.00', 0, '', '4.8', 217, 1],
    ['', 'Singapore Home Stadium Jersey 2024', 'lions', 'jersey', '115.00', 0, '', '5.0', 46, 1],
    ['hgu-home', 'KELME x Hougang United, Men\'s Player Home Regular Fit', 'clubs', 'jersey', '49.90', 0, '50% 45%', '', 0, 0, '', 'HGU'],
    ['lcs-home', 'Lion City Sailors 26/27 Home Jersey, Stripes Of Home', 'clubs', 'jersey', '99.00', 0, '50% 30%', '', 0, 0, '', 'LCS'],
    ['lcs-away', 'Lion City Sailors 26/27 Away Jersey, Charting The Course', 'clubs', 'jersey', '99.00', 0, '50% 30%', '', 0, 0, 'lcs-awayb', 'LCS'],
    ['tam-home', 'BG Tampines Rovers FC 2024/25 Home Jersey', 'clubs', 'jersey', '60.00', 0, '50% 50%', '', 0, 0, '', 'TAM'],
    ['gey-home', 'FBT x GIFC 2026 Jersey, Unisex Home (Green/White)', 'clubs', 'jersey', '60.00', 0, '50% 50%', '', 0, 0, '', 'GEY'],
    ['yls-home', 'Young Lions Adult 2026/27 Home Jersey', 'clubs', 'jersey', '89.00', 0, '50% 30%', '', 0, 0, '', 'YLS'],
    ['', 'Lion City Sailors Varsity Tee, The Varsity Edit', 'clubs', 'gear', '59.00', 0, '', '', 0, 0, '', 'LCS', 'lcs-varsity']
  ].map((p, j) => ({ id: p[12] || p[0] || 'p' + (j + 1), name: p[1], tab: p[2], club: p[11] || '', kind: p[3], price: p[4], off: p[5], pos: p[6] || '50% 50%', rating: p[7], sold: p[8], out: !!p[9], url: '',
    imgs: [p[0], p[10]].filter(Boolean).map(k => 'shop:' + k) }));
  // a Shopee address: the product page, a short link, or the store
  // a product address as pasted (apostrophes, accents and all), cleaned to a safe https URL, or ''
  const webUrl = u => { if (typeof u !== 'string' || !u.trim()) return ''; try { const t = u.trim(), x = new URL(/^[a-z][a-z0-9+.-]*:/i.test(t) ? t : 'https://' + t); return x.protocol === 'https:' && /\./.test(x.hostname) ? x.href.replace(/'/g, '%27').replace(/"/g, '%22').slice(0, 600) : ''; } catch (e) { return ''; } };
  const shopeeUrl = u => { const w = webUrl(u); return w && /^(shopee\.sg|s\.shopee\.sg|shp\.ee|sg\.shp\.ee)$/.test(new URL(w).hostname) ? w : ''; };
  const shopLink = webUrl;
  // where a link sells from, for the Buy button: Shopee, adidas or the shop's own name
  const shopWhere = u => { const m = /^https:\/\/([^/]+)/.exec(u || ''); if (!m) return ''; const h = m[1].toLowerCase(); return shopeeUrl(u) ? 'Shopee' : /(^|\.)adidas\./.test(h) ? 'adidas' : ''; };
  // Fans' Player of the Match (Hafiz, 10 Nov): four nominees, from either side, suggested from what the match
  // record holds up to a minute: goals (3), assists (2), a clean-sheet goalkeeper (2), a goal VAR ruled out (1), the captain
  // (0.5). A 0-0 still gives four: both keepers, anyone with a goal ruled out, the captains. ev rows are the console's
  // [half, minute, added, type, team, shirt, assist, note]; gk optionally names each side's keeper by shirt (from a line-up).
  function potmSuggest(i, ev, upto, gk) {
    const m = SPL.matches[i]; if (!m) return []; const sides = [m[2], m[3]], pts = {}, sq = k => SPL.squads[k] || [];
    const add = (k, n, v) => { if (!n || !sq(k).some(p => p[0] === n)) return; const id = k + ':' + n; pts[id] = (pts[id] || 0) + v; };
    const conceded = { [m[2]]: 0, [m[3]]: 0 };
    (ev || []).filter(e => e[0] === 1 || +e[1] <= (upto || 999)).forEach(e => {
      if (e[3] === 'G') { const other = e[4] === m[2] ? m[3] : m[2]; conceded[other]++; if (e[7] !== 'og') { add(e[4], e[5], 3); add(e[4], e[6], 2); } }
      else if (e[3] === 'D') add(e[4], e[5], 1); });
    sides.forEach(k => { const g = (gk && gk[k]) || (sq(k).find(p => p[2] === 'GK') || [])[0]; if (!conceded[k]) add(k, g, 2);
      const cap = C[k] && C[k].cap, c = sq(k).find(p => p[1] === cap); if (c) add(k, c[0], 0.5); });
    const ranked = Object.keys(pts).sort((a, b) => pts[b] - pts[a]), pick = [];
    ranked.forEach(id => { if (pick.length < 4 && !pick.includes(id)) pick.push(id); });
    sides.forEach(k => sq(k).forEach(p => { if (pick.length < 4 && !pick.includes(k + ':' + p[0]) && p[2] !== 'GK') pick.push(k + ':' + p[0]); }));
    return pick.slice(0, 4).sort((a, b) => (pts[b] || 0) - (pts[a] || 0)).map(id => { const [k, n] = id.split(':'); return [sq(k).find(p => p[0] === +n)[1], k]; });
  }
  const DEF = () => ({ shop: seedShop(), shopUrl: SHOP_URL, news: seedNews(), lead: 'n15', pushes: [], live: {}, gotm: withClips(seedGotm()), sponsors: seedSponsors(), partners: seedPartners(), partnerLook: 'light', staff: [], awards: seedAwards(), potm: seedPotm(), crowd: {} });

  const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
  const str = (x, d) => typeof x === 'string' ? x.slice(0, 4000) : d;
  // ids and keys end up in attributes and lookups: letters, digits, _ : . - only
  const idc = (x, d) => typeof x === 'string' && x.replace(/[^\w:.-]/g, '') ? x.replace(/[^\w:.-]/g, '').slice(0, 60) : d;
  function clean(d) {
    const def = DEF(), out = {};
    out.news = Array.isArray(d.news) ? d.news.filter(isObj).map(n => ({ id: idc(n.id, 'n' + Math.random().toString(36).slice(2, 8)), tag: str(n.tag, 'News'), date: str(n.date, ''), title: str(n.title, ''), dek: str(n.dek, ''), body: str(n.body, ''), img: (picUrl(str(n.img, '')) ? str(n.img, '') : '') || NEWS_IMG[str(n.id, '')] || '', imgs: photos(n.imgs), pos: Array.isArray(n.pos) ? n.pos.slice(0, 12).map(v => typeof v === 'string' && /^\d{1,3}% \d{1,3}%$/.test(v) ? v : '') : [], match: Number.isInteger(n.match) && SPL.matches[n.match] ? n.match : null, at: Number.isFinite(+n.at) ? +n.at : 0, alert: !!n.alert, status: n.status === 'draft' || n.status === 'scheduled' ? n.status : 'live' })) : def.news.map(n => Object.assign({}, n, { img: n.img || NEWS_IMG[n.id] || '' }));
    // the MW6 roundup in spl.sg's format with the round's photos (9 Nov) replaces the first version in saved stores
    { const nw = def.news.find(x => x.id === 'n10'), o = out.news.find(x => x.id === 'n10'); if (nw && o && !/\[PHOTO\]/.test(o.body)) Object.assign(o, { title: nw.title, dek: nw.dek, body: nw.body, img: nw.img, imgs: nw.imgs.slice() }); }
    { const have = new Set(out.news.map(n => n.id)); if (Array.isArray(d.news)) def.news.filter(n => ['n11', 'n12', 'n13', 'n14', 'n15'].includes(n.id) && !have.has(n.id)).forEach(n => out.news.push(Object.assign({}, n))); }
    out.lead = idc(d.lead, def.lead); if (out.lead === 'n10' && out.news.some(n => n.id === 'n15')) out.lead = 'n15';
    out.pushes = Array.isArray(d.pushes) ? d.pushes.filter(isObj).slice(-200).map(p => ({ id: idc(p.id, ''), at: +p.at || 0, title: str(p.title, ''), body: str(p.body, ''), aud: str(p.aud, 'all'), kind: str(p.kind, 'manual'), story: idc(p.story, ''), match: Number.isInteger(p.match) ? p.match : null })) : [];
    // a game's line-ups, entered by the official from the team sheets (Hafiz, 14 Nov): per club, the starters and the bench,
    // each a squad shirt number, or [number, name] for a player who isn't in the app's squad list yet
    const lineEnt = x => Number.isInteger(x) && x > 0 && x < 1000 ? x : Array.isArray(x) && typeof x[1] === 'string' && x[1].trim() ? [Number.isInteger(x[0]) && x[0] > 0 && x[0] < 1000 ? x[0] : 0, x[1].trim().slice(0, 40)] : null;
    const sheetOf = (X, m) => { const o = {}; if (isObj(X)) [m[2], m[3]].forEach(k => { const t = X[k]; if (!isObj(t) || !Array.isArray(t.xi)) return;
      const xi = t.xi.map(lineEnt).filter(x => x !== null).slice(0, 11), bench = (Array.isArray(t.bench) ? t.bench : []).map(lineEnt).filter(x => x !== null).slice(0, 14); if (xi.length) o[k] = { xi, bench }; }); return o; };
    // a console event, field by field (security review, 21 Dec): [half, minute, added, kind, club, player no., assist no., 'pen'|'og', og player's club, VAR reason]
    const int = (v, lo, hi, d) => Number.isInteger(+v) && +v >= lo && +v <= hi ? +v : d;
    const evClean = e => { const o = [int(e[0], 1, 2, 1), int(e[1], 0, 130, 0), int(e[2], 0, 30, 0), e[3]]; if (e.length > 4) o.push(SPL.clubs[e[4]] ? e[4] : null);
      if (e.length > 5) o.push(e[5] == null ? null : int(e[5], 0, 999, 0)); if (e.length > 6) o.push(e[6] == null ? null : int(e[6], 0, 999, 0));
      if (e.length > 7) o.push(['pen', 'og'].includes(e[7]) ? e[7] : 0); if (e.length > 8) o.push(e[8] != null && SPL.clubs[e[8]] ? e[8] : null);
      if (e.length > 9) o.push(e[9] == null ? null : String(e[9]).replace(/[<>]/g, '').slice(0, 40)); return o; };
    out.live = {};
    if (isObj(d.live)) Object.keys(d.live).forEach(k => { const L = d.live[k], i = +k; if (!isObj(L) || !SPL.matches[i]) return;
      out.live[i] = { phase: ['pre', '1H', 'HT', '2H', 'FT'].includes(L.phase) ? L.phase : 'pre', t0: +L.t0 || 0, base: +L.base || 0, sheet: !!L.sheet, xi: sheetOf(L.xi, SPL.matches[i]),
        notes: Array.isArray(L.notes) ? L.notes.filter(x => Array.isArray(x) && typeof x[1] === 'string').slice(0, 40).map(x => [String(x[0] || '').slice(0, 8), x[1].slice(0, 240)].concat(Array.isArray(x[2]) ? [x[2].filter(t => typeof t === 'string' && /^(\?[a-z'-]{1,30}(\|[A-Z]{3}:\d{1,3}){2,4}|[A-Z]{3}:\d{1,3})$/.test(t)).slice(0, 8)] : [])) : [],
        potm: Array.isArray(L.potm) ? L.potm.filter(x => Array.isArray(x) && typeof x[0] === 'string' && C[x[1]]).slice(0, 5).map(x => [x[0].slice(0, 60), x[1]]) : [], potmOpen: !!L.potmOpen,
        ev: Array.isArray(L.ev) ? L.ev.filter(e => Array.isArray(e) && ['G', 'D', 'Y', 'R', 'S', 'HT', 'FT'].includes(e[3]) && (['HT', 'FT'].includes(e[3]) || [SPL.matches[i][2], SPL.matches[i][3]].includes(e[4]))).slice(0, 80).map(e => evClean(e)) : [] }; });
    const g = isObj(d.gotm) ? d.gotm : {};
    out.gotm = { month: str(g.month, def.gotm.month), closes: str(g.closes, def.gotm.closes), open: g.open !== false, winner: idc(g.winner, ''),
      goals: Array.isArray(g.goals) && g.goals.length ? g.goals.filter(isObj).slice(0, 8).map((x, j) => ({ id: idc(x.id, 'g' + (j + 1)), player: str(x.player, ''), team: C[x.team] ? x.team : 'TAM', match: str(x.match, ''), min: str(x.min, ''), how: str(x.how, '') , clip: str(x.clip, '').slice(0, 200), from: str(x.from, '').slice(0, 8), to: str(x.to, '').slice(0, 8)})) : def.gotm.goals,
      base: isObj(g.base) ? g.base : def.gotm.base, previous: Array.isArray(g.previous) ? g.previous.filter(isObj) : def.gotm.previous };
    out.sponsors = seedSponsors();
    if (isObj(d.sponsors)) Object.keys(SLOTS).forEach(k => { const s = d.sponsors[k]; if (isObj(s)) out.sponsors[k] = { partner: str(s.partner, '').slice(0, 60), from: str(s.from, ''), to: str(s.to, '') }; });
    // a logo is the built-in AIA mark or an image the admin uploaded (a data: URL of a PNG, JPEG or SVG, capped)
    const logoOk = x => x === 'aia' || (typeof x === 'string' && /^assets\/partners\/(colour\/)?[a-z-]+\.png$/.test(x)) || (typeof x === 'string' && /^data:image\/(png|jpeg|svg\+xml|webp);base64,[A-Za-z0-9+/=]+$/.test(x) && x.length < 400000);
    out.partners = Array.isArray(d.partners) ? d.partners.filter(isObj).slice(0, 13).map(x => ({ name: str(x.name, '').slice(0, 60), tier: str(x.tier, 'Official partner').slice(0, 40), logo: logoOk(x.logo) ? x.logo : '', h: Math.min(80, Math.max(12, +x.h || 34)) })) : def.partners;
    // 'light' (default): each partner's own colours on a white page; 'mono': white marks on the navy, as the SPL's strip;
    // 'colour': colour marks on white tiles over the navy
    out.partnerLook = ['colour', 'light'].includes(d.partnerLook) ? d.partnerLook : 'light';
    out.staff = Array.isArray(d.staff) ? d.staff.filter(isObj).slice(0, 40) : [];
    // monthly awards: kept as the admin wrote them, with every text field capped; the app reads potm and gotm, which the admin keeps in step
    const pick = x => { const o = {}; Object.keys(x).slice(0, 16).forEach(k => { const v = x[k]; if (typeof v === 'string') o[k] = k === 'id' ? idc(v, '') : v.slice(0, 600); else if (typeof v === 'number') o[k] = v; }); return o; };
    const aw = isObj(d.awards) && Array.isArray(d.awards.months) ? d.awards : def.awards;
    // the newsroom writes each game's preview the evening before, for FAS to approve (Hafiz, 9 Nov)
    out.autoPreview = d.autoPreview === true;
    // player photos the office uploads (Hafiz, 10 Nov), by club and shirt number ('TPU:9'): used wherever that player shows
    out.playerPhotos = {}; if (isObj(d.playerPhotos)) Object.keys(d.playerPhotos).slice(0, 400).forEach(k => { const v = d.playerPhotos[k];
      if (/^[A-Z]{3}:\d{1,3}$/.test(k) && C[k.slice(0, 3)] && dataImg(v, 200000)) out.playerPhotos[k] = v; });
    out.awards = { months: aw.months.filter(isObj).slice(-24).map(m => ({ key: idc(m.key, ''), month: str(m.month, ''), stage: ['shortlist', 'voting', 'announced'].includes(m.stage) ? m.stage : 'shortlist', opens: str(m.opens, ''), closes: str(m.closes, ''),
      potm: { picks: isObj(m.potm) && Array.isArray(m.potm.picks) ? m.potm.picks.filter(isObj).slice(0, 8).map(pick) : [], winner: isObj(m.potm) ? idc(m.potm.winner, '') : '' },
      gotm: { picks: isObj(m.gotm) && Array.isArray(m.gotm.picks) ? m.gotm.picks.filter(isObj).slice(0, 8).map(pick) : [], winner: isObj(m.gotm) ? idc(m.gotm.winner, '') : '' } })) };
    // Guess the crowd and attendance, per match: open for guesses, the prize, the official attendance and the winner
    out.crowd = {}; if (isObj(d.crowd)) Object.keys(d.crowd).forEach(k => { const x = d.crowd[k], i = +k; if (!isObj(x) || !SPL.matches[i]) return;
      const w = isObj(x.winner) ? { name: str(x.winner.name, '').slice(0, 24), guess: +x.winner.guess || 0, off: +x.winner.off || 0 } : null;
      out.crowd[i] = { open: !!x.open, prize: str(x.prize, '').slice(0, 80), attendance: Number.isInteger(x.attendance) ? x.attendance : null, guesses: +x.guesses || 0, winner: w, at: +x.at || 0 }; });
    const pm = isObj(d.potm) ? d.potm : def.potm;
    out.potm = { month: str(pm.month, def.potm.month), mkey: idc(pm.mkey, def.potm.mkey), closes: str(pm.closes, ''), open: pm.open !== false, winner: idc(pm.winner, ''),
      list: Array.isArray(pm.list) ? pm.list.filter(isObj).slice(0, 8).map(x => ({ id: idc(x.id, ''), name: str(x.name, ''), team: C[x.team] ? x.team : 'TAM', n: +x.n || 0, line: str(x.line, ''), how: str(x.how, '') })) : def.potm.list, base: isObj(pm.base) ? pm.base : {} };
    const shopImg = x => typeof x === 'string' && (IMG[x] || dataImg(x, 500000));
    // moved and postponed games (Hafiz, 11 Nov, option B): { i: { status: 'post'|'moved', date, time, venue, reason, from } }
    out.moves = {}; if (isObj(d.moves)) Object.keys(d.moves).forEach(k => { const x = d.moves[k], i = +k; if (!isObj(x) || !SPL.matches[i] || !['post', 'moved'].includes(x.status)) return;
      const date = /^\d{4}-\d{2}-\d{2}$/.test(x.date) ? x.date : '', time = /^\d{1,2}\.\d{2}(AM|PM)$/.test(x.time) ? x.time : '';
      if (x.status === 'moved' && (!date || !time)) return;
      out.moves[i] = { status: x.status, date, time, venue: GROUNDS.includes(str(x.venue, '')) ? str(x.venue, '') : '', reason: str(x.reason, '').slice(0, 140), at: +x.at || 0 }; });
    out.demo = isObj(d.demo) && Number.isInteger(d.demo.i) && SPL.matches[d.demo.i] && Number.isFinite(+d.demo.at) && +d.demo.at > 0 ? { i: d.demo.i, at: +d.demo.at } : null;
    out.shop = Array.isArray(d.shop) ? d.shop.filter(isObj).slice(0, 60).map((x, j) => ({ id: idc(x.id, 'p' + j).slice(0, 40), name: str(x.name, '').slice(0, 120),
      tab: ['league', 'lions', 'clubs'].includes(x.tab) ? x.tab : 'lions', club: x.tab === 'clubs' && C[x.club] ? x.club : '', kind: ['jersey', 'retro', 'gear'].includes(x.kind) ? x.kind : 'gear',
      price: /^\d{1,4}\.\d{2}$/.test(x.price) ? x.price : '', off: Math.min(90, Math.max(0, Math.round(+x.off) || 0)), pos: /^\d{1,3}% \d{1,3}%$/.test(x.pos) ? x.pos : '50% 50%',
      rating: /^[0-5]\.\d$/.test(x.rating) ? x.rating : '', sold: Math.max(0, Math.round(+x.sold) || 0), out: !!x.out, url: shopLink(x.url),
      imgs: Array.isArray(x.imgs) ? x.imgs.filter(shopImg).slice(0, 4) : [] })).map(x => x.id === 'ball' && !x.price ? Object.assign(x, { name: def.shop[0].name, price: def.shop[0].price }) : x) : def.shop;
    // kit and photos added to the seed reach saved stores too: a missing seed product is added, and a seed product saved
    // before its photo or price arrived takes them from the seed
    def.shop.forEach(x => { const y = out.shop.find(z => z.id === x.id); if (!y) { if (x.tab === 'clubs') out.shop.push(x); return; }
      if (!y.imgs.length && x.imgs.length) { y.imgs = x.imgs.slice(); y.pos = x.pos; } if (!y.price && x.price) y.price = x.price; });
    out.shopUrl = shopeeUrl(d.shopUrl) || SHOP_URL;
    return out;
  }
  function read() { let d = {}; try { d = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {} const o = clean(isObj(d) ? d : {}); applyDemo(o.demo, o.moves); return o; }
  // the real date (Hafiz, 10 Nov): the app and the admin run on today. A demo game (set in the console) plays one fixture
  // at a chosen time, say the FAS meeting: its date and kick-off move there in memory, everything else keeps its date,
  // and the app says what the real fixture is (demoOf).
  const z2 = n => String(n).padStart(2, '0'), isoOf = t => { const d = new Date(t); return `${d.getFullYear()}-${z2(d.getMonth() + 1)}-${z2(d.getDate())}`; };
  const today = () => isoOf(Date.now());
  const ORIG = SPL.matches.map(m => [m[1], m[7], m[5]]);
  let DEMO = null, MOVES = {};
  const dayW = iso => new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short' });
  function applyDemo(dm, mv) {
    // every fixture back to its schedule, then the office's moves, then the demo game on top
    SPL.matches.forEach((m, i) => { m[1] = ORIG[i][0]; m[7] = ORIG[i][1]; m[5] = ORIG[i][2]; });
    MOVES = mv || {};
    Object.keys(MOVES).forEach(k => { const x = MOVES[k], m = SPL.matches[+k]; if (!m || m[4]) return;
      if (x.status === 'post') m[7] = 'Postponed · TBC'; else { m[1] = x.date; m[7] = `${dayW(x.date)} ${x.time}`; } if (x.venue) m[5] = x.venue; });
    DEMO = dm && SPL.matches[dm.i] && !SPL.matches[dm.i][4] ? dm : null; if (!DEMO) return;
    const d = new Date(DEMO.at), h = d.getHours();
    SPL.matches[DEMO.i][1] = isoOf(DEMO.at); SPL.matches[DEMO.i][7] = `${d.toLocaleDateString('en-GB', { weekday: 'short' })} ${h % 12 || 12}.${z2(d.getMinutes())}${h < 12 ? 'AM' : 'PM'}`;
  }
  const demoOf = i => DEMO && DEMO.i === i ? { date: ORIG[i][0], status: ORIG[i][1] } : null;
  // a moved or postponed game: what changed, with its original date and kick-off
  const moveOf = i => MOVES[i] ? Object.assign({ was: ORIG[i][0], wasStatus: ORIG[i][1], wasVenue: ORIG[i][2] }, MOVES[i]) : null;
  // the round in play: the earliest matchweek with a fixture still to come today or later (postponed games aside)
  const roundOf = day => { if (DEMO && SPL.matches[DEMO.i][1] >= day) return SPL.matches[DEMO.i][0]; const up = SPL.matches.filter(m => !m[4] && m[1] >= day && !String(m[7] || '').startsWith('Postponed')); return up.length ? Math.min(...up.map(m => m[0])) : Math.max(...SPL.matches.map(m => m[0])); };
  // saved here, and to the backend when FAS staff are signed in (cloud.js; a no-op in demo mode or for fans)
  function write(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} if (window.SPLCLOUD) SPLCLOUD.save(d); }
  function update(fn) { const d = read(); fn(d); write(d); applyDemo(d.demo, d.moves); return d; }
  function reset() { try { localStorage.removeItem(KEY); localStorage.removeItem(EVK); } catch (e) {} }
  // analytics: the app records each screen it shows, each tap and each sponsor slot seen; the admin counts them
  function track(kind, name) { if (window.SPLCLOUD) SPLCLOUD.log(kind, name); try { const a = JSON.parse(localStorage.getItem(EVK) || '[]'); a.push([Date.now(), String(kind).slice(0, 20), String(name).slice(0, 60)]); if (a.length > 4000) a.splice(0, a.length - 4000); localStorage.setItem(EVK, JSON.stringify(a)); } catch (e) {} }
  function events() { try { const a = JSON.parse(localStorage.getItem(EVK) || '[]'); return Array.isArray(a) ? a.filter(e => Array.isArray(e) && e.length === 3) : []; } catch (e) { return []; } }
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  // a story photo's focus point (Hafiz, 10 Nov: frame it), '' = the photo's default
  const posOf = (n, j) => (n && Array.isArray(n.pos) && n.pos[j]) || '';
  const seed = () => clean({});
  return { KEY, EVK, SLOTS, IMG, seed, today, roundOf, demoOf, moveOf, applyDemo, posOf, potmSuggest, shopeeUrl, shopLink, shopWhere, picUrl, isOut, picsOf, read, write, update, reset, track, events, esc };
})();
