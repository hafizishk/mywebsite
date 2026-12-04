/* FAS — header and hero mocks: the content.
   A snapshot of fas.org.sg and spl.sg taken on Wednesday 2 December 2026. Every headline, date, score, price and link
   is theirs (docs/SOURCES.md). Hero titles are FAS's own headlines, two of them shortened to fit a hero; the full
   headline is kept beside each. Anything not published is left out or written [LIKE THIS], never made up. */
var TOP = {
  asOf: '2026-12-02T12:00:00+08:00',

  // ---- the sites that become one platform (the switcher beside the crest) --------------------------------------
  sites: [
    { t: 'Football Association of Singapore', h: '#top', here: true },
    { t: 'AIA Singapore Premier League', h: 'https://spl.sg/' },
    { t: 'Singapore Cup', h: 'https://sgcup.spl.sg/' },
    { t: 'Unleash The Roar!', h: 'https://www.unleashtheroar.com.sg/' }
  ],

  // ---- menus: Badri's eight areas, in the Football Australia shape -----------------------------------------------
  // ---- menus: every area, grouped. [title, address]; no address = a page the new site adds -----------------------
  about: { t: 'About', groups: [
    ['The association', [['About FAS', 'https://fas.org.sg/about-fas/'], ['Mission statement', 'https://fas.org.sg/about-fas/mission-statement/'], ['Council and committees', 'https://fas.org.sg/about-fas/council-committees/'], ['Members', 'https://fas.org.sg/about-fas/fas-members/'], ['Club membership', 'membership.html'], ['Annual reports', 'https://fas.org.sg/about-fas/fas-annual-reports/'], ['Partners', null], ['Community and charities', 'https://fas.org.sg/about-fas/charities/'], ['Club licensing', 'https://fas.org.sg/fas-club-licensing-administration/']]],
    ['Documents', [['Documents library', 'documents.html'], ['Constitution and statutes', 'https://fas.org.sg/resources/'], ['Competition regulations', 'https://fas.org.sg/resources/'], ['Laws of the Game', 'https://fas.org.sg/referees/laws-of-the-game/'], ['Policies', 'https://fas.org.sg/resources/'], ['Calendars', 'https://fas.org.sg/resources/']]],
    ['Integrity', [['Safe Sport', 'https://fas.org.sg/about-fas/fas-safe-sport-policy/'], ['Report a concern', null], ['Disciplinary matters', 'https://fas.org.sg/news/disciplinary-matters/'], ['Anti-doping', 'https://fas.org.sg/football-science/anti-doping-in-sport/'], ['RESPECT', 'https://fas.org.sg/about-fas/respect/'], ['Stadium code of conduct', 'https://fas.org.sg/about-fas/stadium-code-of-conduct/']]],
    ['Work with us', [['Careers', 'https://fas.org.sg/about-fas/careers/'], ['Tenders', 'https://fas.org.sg/about-fas/tenders/'], ['Press room', 'https://fas.org.sg/press-room/'], ['Help and contact', 'https://fas.org.sg/contact-us/']]]
  ] },
  nav: [
    { t: 'News', groups: [
      ['Latest', [['All news', 'news.html'], ['Lions', 'https://fas.org.sg/news/national-team-lions/'], ['Lionesses', 'https://fas.org.sg/news/national-team-lionesses/'], ['Age-group teams', 'https://fas.org.sg/news/national-teams-age-group/'], ['Coaching', 'https://fas.org.sg/news/coaching/']]],
      ['Watch', [['FAS TV', 'https://www.youtube.com/c/FASTVSingapore/videos/'], ['Match highlights', null], ['Lions Unrestricted', null]]]
    ] },
    { t: 'National Teams', groups: [
      ['Teams', [['Lions', 'lions.html'], ['Lionesses', 'lionesses.html'], ['Men’s Under-23', 'https://fas.org.sg/team/mens-u23-national-team/'], ['Women’s Under-19', 'https://fas.org.sg/team/womens-u19-national-team/'], ['Age-group teams', null]]],
      ['Follow', [['Fixtures and results', null], ['Players and squads', null], ['Road to Riyadh: Asian Cup 2027', 'https://fas.org.sg/road-to-riyadh/'], ['ASEAN Championship', null], ['SEA Games', null]]],
      ['Heritage', [['History and records', null], ['Honours', null], ['Caps and goalscorers', null]]]
    ] },
    { t: 'Competitions', groups: [
      ['Professional', [['AIA Singapore Premier League', 'https://spl.sg/'], ['Singapore Cup', 'https://sgcup.spl.sg/'], ['Singapore Premier League 2', 'https://fas.org.sg/singapore-premier-league-2-2026-27']]],
      ['Amateur', [['Singapore Football League 1', 'sfl1.html'], ['Singapore Football League 2', 'https://fas.org.sg/singapore-football-league-2-2026-27/#results'], ['Island Wide League', 'https://fas.org.sg/island-wide-league-2026/#results'], ['FA Cup', 'https://fas.org.sg/fa-cup/#results']]],
      ['Women’s and youth', [['Women’s Premier League', 'https://fas.org.sg/womens-premier-league/#results'], ['Women’s National League', 'https://fas.org.sg/woman-national-league/#results'], ['COE Under-17 and Under-15', 'https://fas.org.sg/competition/centre-of-excellence-under-17-league/'], ['Singapore Youth League', 'https://syl.sg/']]],
      ['Match centre', [['All fixtures and results', null], ['Tables', null], ['Matchday guide', null], ['Tickets', 'tickets.html']]]
    ] },
    { t: 'Get Involved', groups: [
      ['Play', [['Find a club or academy', null], ['Women’s and girls’ football', 'https://fas.org.sg/women/'], ['Youth and the pathway', 'https://fas.org.sg/youth/'], ['Unleash The Roar!', 'https://www.unleashtheroar.com.sg/'], ['More ways to play', null]]],
      ['Coach', [['Coach education', 'coaching.html'], ['Courses and dates', 'courses.html'], ['Coaching resources', 'https://fas.org.sg/coach-education/coaching-resources/'], ['Academy accreditation', 'https://fas.org.sg/academy-accreditation/']]],
      ['Referee', [['Referees', 'referees.html'], ['Refereeing Basic Course', 'https://fas.org.sg/referees/referees-basic-course/'], ['Get a referee', 'https://fas.org.sg/referees/get-a-referee/'], ['Registered referees', 'https://fas.org.sg/referees/our-registered-referees/']]],
      ['Supporters', [['Volunteer', 'https://fas.org.sg/about-fas/volunteers/'], ['Your FAS account', null], ['Fan zone', null], ['Membership', 'members.html'], ['Matchday quiz', 'quiz.html']]]
    ] }
  ],
  tickets: 'https://fas.org.sg/tickets/',
  shop: 'https://shopee.sg/fas.sg',
  shopKits: 'https://www.adidas.com.sg/fa_singapore', // adidas's FA Singapore page (Hafiz, 2 Dec); it blocks automated reading, so its contents are not checked here
  social: [['Facebook', 'https://www.facebook.com/singaporefootball/'], ['X', 'https://twitter.com/fasingapore'], ['Instagram', 'https://www.instagram.com/fasingapore/'], ['YouTube', 'https://www.youtube.com/c/FASTVSingapore/videos/']],

  // ---- the hero's four stories ----------------------------------------------------------------------------------
  // pos: where the subject sits in the photo (object-position), so a tall slice still shows a face.
  stories: [
    { id: 'lionesses', team: 'lionesses', tab: ['Lionesses', 'Sat 5 Dec'], kicker: 'Lionesses v Bangladesh · Saturday 5 December, 7.30pm · Jalan Besar Stadium',
      title: 'Umairah Hamdan named Lioness captain for Bangladesh friendlies',
      full: 'Umairah Hamdan named Lioness captain as squad announced for Bangladesh friendlies',
      text: 'Head Coach Mihoko Ishida has called up 28 players for the Lionesses’ international ‘A’ friendlies against Bangladesh. Tickets for Saturday are $15 for adults and $7.50 for concession, online only.',
      img: 'lionesses.jpg', pos: '50% 38%', date: '2026-11-20',
      cta: ['Buy tickets', 'tickets.html'], cta2: ['Squad and story', 'https://fas.org.sg/umairah-hamdan-named-lioness-captain-as-squad-announced-for-bangladesh-friendlies/'] },
    { id: 'lions', team: 'lions', tab: ['Lions', 'v Brazil'], kicker: 'Lions · Mizuho Blue Challenge',
      title: 'Lessons learnt as Lions fall short against Brazil',
      text: 'The Singapore Men’s National Team concluded the November FIFA window with a 7-0 defeat to Brazil in their second match of the Mizuho Blue Challenge at the National Stadium on Tuesday, 17 November 2026.',
      img: 'lions-brazil.jpg', pos: '62% 40%', date: '2026-11-18',
      cta: ['Read the report', 'https://fas.org.sg/lessons-learnt-as-lions-fall-short-against-brazil/'] },
    { id: 'spl', team: 'spl', tab: ['AIA SPL', 'Back 22 Jan'], kicker: 'AIA Singapore Premier League',
      title: 'SPL restart moved up to 22 January 2027',
      full: 'SPL 2026/27 restart moved up to 22 January 2027 following postponement of AFC Asian Cup',
      text: 'The 2026/27 season will resume on 22 January 2027, earlier than originally scheduled. The first match will see FC Jurong take on Balestier Khalsa FC at Jurong East Stadium at 7.30pm.',
      img: 'spl-geylang.jpg', pos: '44% 35%', date: '2026-11-20',
      cta: ['Read more', 'https://spl.sg/news/spl-2026-27-restart-moved-up-to-22-january-2027-following-postponement-of-afc-asian-cup/'] },
    { id: 'coach', team: 'coach', tab: ['Coaching', '‘C’ Diploma'], kicker: 'Coach education · Register interest by 31 December',
      title: 'FAS/AFC ‘C’ Diploma Coaching Course',
      text: 'The official start to the advanced coaching pathway. Registration of interest has opened and will close on Thursday, 31 December 2026.',
      img: 'coaching.jpg', pos: '80% 45%', date: '2026-12-02',
      cta: ['Course details', 'https://fas.org.sg/explainer-fas-afc-c-diploma-coaching-course/'] }
  ],

  // ---- matches: h/a = [code, name, picture]. score null = not played, or played and not yet published -----------
  matches: [
    { team: 'lions', label: 'Lions', comp: 'Mizuho Blue Challenge', h: ['SGP', 'Singapore', 'flags/SGP.png'], a: ['PAR', 'Paraguay', 'flags/PAR.png'], date: '2026-11-13', time: '20:00', venue: 'National Stadium', score: [1, 4], url: 'article.html', report: true },
    { team: 'lions', label: 'Lions', comp: 'Mizuho Blue Challenge', h: ['SGP', 'Singapore', 'flags/SGP.png'], a: ['BRA', 'Brazil', 'flags/BRA.png'], date: '2026-11-17', time: '18:00', venue: 'National Stadium', score: [0, 7], url: 'https://fas.org.sg/lessons-learnt-as-lions-fall-short-against-brazil/', report: true },
    { team: 'spl', label: 'AIA SPL', comp: 'Matchweek 8', h: ['TAM', 'Tampines Rovers', 'crests/TAM.png'], a: ['JUR', 'FC Jurong', 'crests/JUR.png'], date: '2026-11-29', time: '19:30', venue: 'Our Tampines Hub', score: [1, 0], url: 'https://spl.sg/news/2026-27-singapore-premier-league-matchweek-8-roundup/', report: true },
    { team: 'spl', label: 'AIA SPL', comp: 'Matchweek 8', h: ['YLS', 'Young Lions', 'crests/YLS.png'], a: ['LCS', 'Lion City Sailors', 'crests/LCS.png'], date: '2026-11-29', time: '19:30', venue: 'Jalan Besar Stadium', score: [1, 2], url: 'https://spl.sg/news/2026-27-singapore-premier-league-matchweek-8-roundup/', report: true },
    { team: 'lionesses', label: 'Lionesses', comp: 'International ‘A’ friendly', h: ['SGP', 'Singapore', 'flags/SGP.png'], a: ['BAN', 'Bangladesh', 'flags/BAN.png'], date: '2026-12-01', time: '19:30', venue: 'Bishan Stadium', score: [1, 5], url: 'https://www.youtube.com/watch?v=u6YTiCAUcEM', go: 'Highlights' },
    { team: 'lionesses', label: 'Lionesses', comp: 'International ‘A’ friendly', h: ['SGP', 'Singapore', 'flags/SGP.png'], a: ['BAN', 'Bangladesh', 'flags/BAN.png'], date: '2026-12-05', time: '19:30', venue: 'Jalan Besar Stadium', score: null, url: 'https://fas.org.sg/lionesses-to-host-bangladesh-in-two-international-a-friendlies-at-home/', tickets: 'https://premier.ticketek.com.sg/shows/Show.aspx?sh=WFSGVBAN26', price: 'From $7.50' },
    { team: 'sfl', label: 'SFL 1', comp: 'Singapore Football League 1', h: ['BBX', 'Bishan Barx FC', 'crests/sfl/BBX.png'], a: ['SKA', 'Singapore Khalsa Association', 'crests/sfl/SKA.png'], date: '2026-12-13', time: '17:00', venue: 'Our Tampines Hub', score: null, url: 'https://fas.org.sg/singapore-football-league-1-2026-27/#results' },
    { team: 'sfl', label: 'SFL 1', comp: 'Singapore Football League 1', h: ['TEN', 'Tengah FC', 'crests/sfl/TEN.png'], a: ['JPF', 'Jungfrau Punggol FC', 'crests/sfl/JPF.png'], date: '2026-12-20', time: '19:30', venue: 'Our Tampines Hub', score: null, url: 'https://fas.org.sg/singapore-football-league-1-2026-27/#results' },
    { team: 'spl', label: 'AIA SPL', comp: 'The league resumes', h: ['JUR', 'FC Jurong', 'crests/JUR.png'], a: ['BKF', 'Balestier Khalsa', 'crests/BKF.png'], date: '2027-01-22', time: '19:30', venue: 'Jurong East Stadium', score: null, url: 'https://spl.sg/fixtures/' },
    { team: 'spl', label: 'AIA SPL', comp: 'AIA Singapore Premier League', h: ['GEY', 'Geylang International', 'crests/GEY.png'], a: ['YLS', 'Young Lions', 'crests/YLS.png'], date: '2027-01-23', time: '19:30', venue: null, score: null, url: 'https://spl.sg/fixtures/' },
    { team: 'spl', label: 'AIA SPL', comp: 'AIA Singapore Premier League', h: ['TPU', 'Tanjong Pagar United', 'crests/TPU.png'], a: ['LCS', 'Lion City Sailors', 'crests/LCS.png'], date: '2027-01-24', time: '19:30', venue: null, score: null, url: 'https://spl.sg/fixtures/' },
    { team: 'spl', label: 'AIA SPL', comp: 'AIA Singapore Premier League', h: ['TAM', 'Tampines Rovers', 'crests/TAM.png'], a: ['HGU', 'Hougang United', 'crests/HGU.png'], date: '2027-01-24', time: '19:30', venue: null, score: null, url: 'https://spl.sg/fixtures/' }
  ],

  // ---- the account: what a supporter can follow (strategy: alerts, ticket reminders, news by team) --------------
  follow: [
    { id: 'lions', t: 'Lions', pic: 'flags/SGP.png' }, { id: 'lionesses', t: 'Lionesses', pic: 'flags/SGP.png' },
    { id: 'spl', t: 'AIA SPL', pic: null }, { id: 'sfl', t: 'Amateur leagues', pic: null }, { id: 'coach', t: 'Coaching', pic: null }
  ],
  clubs: [['LCS', 'Sailors'], ['TAM', 'Tampines'], ['GEY', 'Geylang'], ['JUR', 'Jurong'], ['TPU', 'Tanjong Pagar'], ['BKF', 'Balestier'], ['YLS', 'Young Lions'], ['HGU', 'Hougang']],
  alerts: [['match', 'Match alerts', 'Kick-off, changes and advisories'], ['tickets', 'Ticket reminders', 'When sales open, and before they close'], ['news', 'News', 'Stories about your teams']]
};

/* ================= the rest of the homepage ================= */
// ---- news: fas.org.sg/news and spl.sg, newest first. min = reading time from the article's own length ----------
TOP.cats = { lions: 'Lions', lionesses: 'Lionesses', youth: 'Age-group', spl: 'AIA SPL', coach: 'Coaching', fas: 'FAS' };
TOP.news = [
  { cat: 'coach', date: '2026-12-02', min: 3, img: 'top/coaching.jpg', pos: '80% 45%', hero: 1, t: 'FAS/AFC ‘C’ Diploma Coaching Course', h: 'https://fas.org.sg/explainer-fas-afc-c-diploma-coaching-course/' },
  { cat: 'spl', date: '2026-11-30', min: null, img: 'home/spl-mw8.jpg', pos: '50% 40%', t: 'Matchweek 8 roundup: Sailors and Tampines stay unbeaten into the break', full: '2026/27 Singapore Premier League Matchweek 8: Roundup', h: 'https://spl.sg/news/2026-27-singapore-premier-league-matchweek-8-roundup/' },
  { cat: 'coach', date: '2026-11-30', min: 3, img: 'home/icc.jpg', pos: '50% 50%', t: 'FAS Introductory Coaching Course (ICC)', h: 'https://fas.org.sg/explainer-fas-introductory-coaching-course/' },
  { cat: 'lionesses', date: '2026-11-25', min: 2, img: 'home/rosnani.jpg', pos: '22% 30%', t: 'Rosnani Azman retires from international football after distinguished service to the Lionesses', h: 'https://fas.org.sg/rosnani-azman-retires-from-international-football-after-distinguished-service-to-the-lionesses/' },
  { cat: 'coach', date: '2026-11-24', min: 3, img: 'home/gk.jpg', pos: '50% 50%', t: 'FAS Goalkeeping ‘C’ Certificate Course', h: 'https://fas.org.sg/registration-open-for-2025-fas-goalkeeping-c-certificate-course/' },
  { cat: 'youth', date: '2026-11-23', min: 7, img: 'home/u17.jpg', pos: '45% 45%', t: 'U17s conclude AFC Under-17 Asian Cup qualifiers', h: 'https://fas.org.sg/u17s-conclude-afc-under-17-asian-cup-qualifiers/' },
  { cat: 'spl', date: '2026-11-20', min: null, img: 'home/spl-restart.jpg', pos: '50% 40%', t: 'SPL restart moved up to 22 January 2027 after the Asian Cup is postponed', full: 'SPL 2026/27 restart moved up to 22 January 2027 following postponement of AFC Asian Cup', h: 'https://spl.sg/news/spl-2026-27-restart-moved-up-to-22-january-2027-following-postponement-of-afc-asian-cup/' },
  { cat: 'lionesses', date: '2026-11-20', min: 6, img: 'home/squadlist.jpg', pos: '50% 50%', hero: 1, t: 'Umairah Hamdan named Lioness captain as squad announced for Bangladesh friendlies', h: 'https://fas.org.sg/umairah-hamdan-named-lioness-captain-as-squad-announced-for-bangladesh-friendlies/' },
  { cat: 'coach', date: '2026-11-20', min: 3, img: 'home/icc-women.jpg', pos: '50% 40%', t: 'FAS Introductory Coaching Course (ICC) Women’s', h: 'https://fas.org.sg/fas-introductory-coaching-course-icc-womens/' },
  { cat: 'fas', date: '2026-11-19', min: 4, img: 'home/aff-vp.jpg', pos: '40% 30%', t: 'FAS Deputy President Desmond Ong elected AFF Vice President', h: 'https://fas.org.sg/fas-deputy-president-desmond-ong-elected-aff-vice-president-strengthening-singapores-voice-in-regional-football/' },
  { cat: 'lions', date: '2026-11-18', min: 3, img: 'top/lions-brazil.jpg', pos: '62% 40%', hero: 1, t: 'Lessons learnt as Lions fall short against Brazil', h: 'https://fas.org.sg/lessons-learnt-as-lions-fall-short-against-brazil/' },
  { cat: 'lions', date: '2026-11-16', min: 2, img: 'home/lions-training.jpg', pos: '45% 40%', t: 'Lions aim to build on Paraguay lessons against Brazil', h: 'https://fas.org.sg/lions-aim-to-build-on-paraguay-lessons-against-brazil/' },
  { cat: 'lions', date: '2026-11-14', min: 3, img: 'home/paraguay.jpg', pos: '50% 45%', t: 'Lions take valuable lessons from Paraguay test despite defeat', h: 'https://fas.org.sg/lions-take-valuable-lessons-from-paraguay-test-despite-defeat/' },
  { cat: 'lionesses', date: '2026-11-12', min: 2, img: 'home/sgpvban.jpg', pos: '50% 40%', t: 'Lionesses to host Bangladesh in two international ‘A’ friendlies at home', h: 'https://fas.org.sg/lionesses-to-host-bangladesh-in-two-international-a-friendlies-at-home/' },
  { cat: 'lions', date: '2026-11-12', min: 2, img: 'home/lions-pre.jpg', pos: '55% 45%', t: 'Lions relish Paraguay test as Mizuho Blue Challenge kicks off at National Stadium', h: 'https://fas.org.sg/lions-relish-paraguay-test-as-mizuho-blue-challenge-kicks-off-at-national-stadium/' }
];

// ---- the next home match and its ground ------------------------------------------------------------------------
TOP.matchday = {
  ground: 'Jalan Besar Stadium', address: '100 Tyrwhitt Road, Singapore 207542',
  mrt: [['Lavender', 'EW11', '#009645'], ['Bendemeer', 'DT23', '#005EC4']],
  facts: [['Tickets', '$15 adults, $7.50 concession. Online only: no box office or sales at the ground on matchday.'], ['Gates', '[GATES OPEN: FAS TO CONFIRM]'], ['Parking', '[PARKING: FAS TO CONFIRM]'], ['Rules', 'Stadium code of conduct', 'https://fas.org.sg/about-fas/stadium-code-of-conduct/']],
  video: ['This is Jalan Besar Stadium', 'https://www.youtube.com/watch?v=Xsv_K24yo8w'],
  grounds: ['National Stadium', 'Jalan Besar Stadium', 'Bishan Stadium', 'Our Tampines Hub', 'Jurong East Stadium']
};

// ---- national teams -------------------------------------------------------------------------------------------
TOP.teams = [
  { id: 'lions', t: 'Lions', s: 'Men’s National Team', img: 'img/lions-anthem.jpg', pos: '50% 38%', coach: 'Gavin Lee', line: 'Last: Brazil 0–7, 17 Nov', h: 'lions.html' },
  { id: 'lionesses', t: 'Lionesses', s: 'Women’s National Team', img: 'top/lionesses.jpg', pos: '50% 40%', coach: 'Mihoko Ishida', line: 'Next: Bangladesh, Sat 5 Dec', h: 'lionesses.html' },
  { id: 'u23', t: 'Under-23', s: 'Men’s age-group', img: 'home/u23.jpg', pos: '50% 50%', coach: 'Firdaus Kassim', line: 'Gia Lai VTV Cup, 10–14 Nov', h: 'https://fas.org.sg/team/mens-u23-national-team/' },
  { id: 'u17', t: 'Under-17', s: 'Boys’ age-group', img: 'home/u17-b.jpg', pos: '35% 50%', coach: 'Ashraf Ariffin', line: 'Asian Cup qualifiers: fourth in Group E', h: 'https://fas.org.sg/u17s-conclude-afc-under-17-asian-cup-qualifiers/' },
  { id: 'u15', t: 'Under-15', s: 'Boys’ age-group', img: 'home/u15.jpg', pos: '50% 50%', coach: null, line: 'FIFA U-15 World Cup and Festival, Baku', h: 'https://fas.org.sg/singapore-u15-boys-conclude-inaugural-fifa-u-15-world-cup-and-festival-2026/' }
];
TOP.riyadh = { h: 'https://fas.org.sg/road-to-riyadh/', results: [['25 Mar 2025', 'Hong Kong, China', 'H', '0–0'], ['10 Jun 2025', 'Bangladesh', 'A', '2–1'], ['9 Oct 2025', 'India', 'H', '1–1'], ['14 Oct 2025', 'India', 'A', '2–1'], ['18 Nov 2025', 'Hong Kong, China', 'A', '2–1'], ['31 Mar 2026', 'Bangladesh', 'H', '1–0']] };
// squads as fas.org.sg lists them: [name, club]
TOP.squads = {
  lions: { asof: '5 November 2026', h: 'https://fas.org.sg/team/mens-national-team/#players', g: [
    ['Goalkeepers', [['Izwan Mahbud', 'Young Lions'], ['Ridhuan Barudin', 'Hougang United'], ['Syazwan Buhari', 'Tampines Rovers']]],
    ['Defenders', [['Hariss Harun', 'Lion City Sailors'], ['Joshua Pereira', 'Geylang International'], ['Raoul Suhaimi', 'Tampines Rovers'], ['Safuwan Baharudin', 'Selangor FC'], ['Ryhan Stewart', 'Lion City Sailors'], ['Lionel Tan', 'Lion City Sailors'], ['Darren Teh', 'Geylang International']]],
    ['Midfielders', [['Joel Chew', 'Young Lions'], ['Farhan Zulkifli', 'Lion City Sailors'], ['Hami Syahin', 'Lion City Sailors'], ['Haziq Kamarudin', 'FC Jurong'], ['Glenn Kweh', 'Lion City Sailors'], ['Nathan Mao', 'Young Lions'], ['Jacob Mahler', 'Tampines Rovers'], ['Kyoga Nakamura', 'Lion City Sailors'], ['Saifullah Akbar', 'Hougang United'], ['Shah Shahiran', 'Tampines Rovers'], ['Song Uiyoung', 'Lion City Sailors'], ['Harhys Stewart', 'Chiangrai United'], ['Woo Chun Wei', 'Balestier Khalsa']]],
    ['Forwards', [['Ilhan Fandi', 'Lion City Sailors'], ['Shawal Anuar', 'Lion City Sailors']]] ] },
  lionesses: { asof: '7 July 2026', h: 'https://fas.org.sg/team/womens-national-team/#players', g: [
    ['Goalkeepers', [['Izairida Shakira', 'Lion City Sailors'], ['Lamasan Chantale', 'IMG Academy'], ['Alysha Nasrina', 'Lion City Sailors']]],
    ['Defenders', [['Rosnani Azman', 'Albirex Niigata (S)'], ['Yasmine Zaharin', 'IMG Academy'], ['Umairah Hamdan', 'Lion City Sailors'], ['Irsalina Irwan', 'Lion City Sailors'], ['Qarissa Putri', 'Frenz Circuit GDT'], ['Seri Nurinsyirah', 'IMG Academy'], ['Dhaniyah Qasimah', 'Lion City Sailors']]],
    ['Midfielders', [['Mulan Ayliffe', 'Partizan Belgrade'], ['Venetia Lim', 'Lion City Sailors'], ['Kyra Taylor', 'University of St Andrews'], ['Syazwani Ruzi', 'Lion City Sailors'], ['Lim Li Xian', 'Tiong Bahru'], ['Ain Salleh', 'Lion City Sailors'], ['Sarah Zu’risqha', 'Lion City Sailors'], ['Yuvika Suresh', 'IMG Academy']]],
    ['Forwards', [['Danelle Tan', 'Nippon TV Tokyo Verdy Beleza'], ['Farhanah Ruhaizat', 'Geylang International'], ['Farah Nurzahirah', 'Lion City Sailors'], ['Naureen Qadriyah', 'Geylang International'], ['Raeka Ee', 'Lion City Sailors']]] ] }
};

// ---- competitions: the league table as spl.sg shows it after Matchweek 8 ----------------------------------------
TOP.table = [['LCS', 'Lion City Sailors', 7, 6, 1, 0, 23, 19], ['TAM', 'Tampines Rovers', 7, 6, 1, 0, 16, 19], ['GEY', 'Geylang International', 8, 5, 2, 1, 10, 17], ['JUR', 'FC Jurong', 8, 3, 1, 4, 2, 10], ['TPU', 'Tanjong Pagar United', 8, 3, 1, 4, -12, 10], ['BKF', 'Balestier Khalsa', 8, 2, 2, 4, -6, 8], ['YLS', 'Young Lions', 8, 1, 0, 7, -18, 3], ['HGU', 'Hougang United', 8, 0, 2, 6, -15, 2]];
TOP.comps = [
  ['Professional', [['AIA Singapore Premier League', 'Resumes Fri 22 Jan', 'https://spl.sg/'], ['Singapore Cup', '2027 season', 'https://sgcup.spl.sg/'], ['Singapore Premier League 2', '', 'https://fas.org.sg/singapore-premier-league-2-2026-27']]],
  ['Amateur', [['Singapore Football League 1', 'Next: Sun 13 Dec', 'https://fas.org.sg/singapore-football-league-1-2026-27/#results'], ['Singapore Football League 2', '', 'https://fas.org.sg/singapore-football-league-2-2026-27/#results'], ['Island Wide League', '', 'https://fas.org.sg/island-wide-league-2026/#results'], ['FA Cup', '', 'https://fas.org.sg/fa-cup/#results']]],
  ['Women’s', [['Women’s Premier League', '', 'https://fas.org.sg/womens-premier-league/#results'], ['Women’s National League', '', 'https://fas.org.sg/woman-national-league/#results']]],
  ['Youth', [['COE Under-17 League', '', 'https://fas.org.sg/competition/centre-of-excellence-under-17-league/'], ['COE Under-15 League', '', 'https://fas.org.sg/competition/centre-of-excellence-under-15-league/'], ['Singapore Youth League', 'syl.sg', 'https://syl.sg/']]]
];

// ---- FAS TV: the channel's newest videos (its public feed, 2 December 2026) -------------------------------------
TOP.videos = [
  ['u6YTiCAUcEM', 'Women’s ‘A’ International Friendly Highlights | Singapore 1-5 Bangladesh', '2026-12-02'],
  ['Kn9-eyKSBF0', 'AFC Under-17 Women’s Asian Cup China 2027 Qualifier Highlights | Bahrain 0-4 Singapore', '2026-10-09'],
  ['D6sEMXt7wj8', 'AFC Under-17 Women’s Asian Cup China 2027 Qualifier Highlights | Singapore 1-0 Saudi Arabia', '2026-10-06'],
  ['iDk23lKilqo', 'Lions Unrestricted: Matchday – Singapore vs Indonesia | ASEAN Championship Hyundai Cup 2026', '2026-08-11'],
  ['yt8Mo-zP9SU', 'AFF Women’s Cup 2026 | Third place play-offs: Cambodia 1-1 Singapore', '2026-08-04'],
  ['Itk8VH-3e6g', 'Lions Unrestricted: Away at Vietnam | ASEAN Championship Hyundai Cup 2026', '2026-08-03']
];

// ---- get involved ----------------------------------------------------------------------------------------------
TOP.involve = [
  ['Play', 'Amateur leagues for men and women, and how to enter a team.', 'https://fas.org.sg/singapore-football-league-1-2026-27/', 'play'],
  ['Coach', 'Start with the Introductory Coaching Course, then the ‘C’ Diploma.', 'coaching.html', 'coach'],
  ['Referee', 'The Refereeing Basic Course is the first step. Clubs can also book a referee.', 'https://fas.org.sg/referees/', 'ref'],
  ['Volunteer', 'Matchdays, events and the national teams.', 'https://fas.org.sg/about-fas/volunteers/', 'vol']
];
TOP.doors = [
  ['Women’s and girls’ football', 'Two leagues, a cup and national teams at every age group.', 'home/icc-women.jpg', '50% 45%', 'https://fas.org.sg/women/'],
  ['Youth and the pathway', 'Academies, youth leagues and talent identification, from first kick to the Lions.', 'home/u15.jpg', '50% 45%', 'https://fas.org.sg/youth/']
];
TOP.courses = [
  { date: '2026-12-14', what: 'Registration closes', t: 'Introductory Coaching Course', s: 'January intake, online and at Kallang Football Hub. $400. The women’s intake is free.', h: 'https://fas.org.sg/explainer-fas-introductory-coaching-course/' },
  { date: '2026-12-21', what: 'Pre-course briefing', t: 'Goalkeeping ‘C’ Certificate', s: 'Block 1 runs 15 to 18 February 2027.', h: 'https://fas.org.sg/registration-open-for-2025-fas-goalkeeping-c-certificate-course/' },
  { date: '2026-12-31', what: 'Registration of interest closes', t: 'FAS/AFC ‘C’ Diploma', s: 'Block 1 runs 29 March to 1 April 2027. $1,600.', h: 'https://fas.org.sg/explainer-fas-afc-c-diploma-coaching-course/' },
  { date: null, what: 'Next intake', t: 'Refereeing Basic Course', s: 'Eight sessions. $350, or $250 for under-21s. [NEXT INTAKE DATE]', h: 'https://fas.org.sg/referees/referees-basic-course/' }
];

// ---- shop: FAS's official store on Shopee, as listed on 9 November 2026 ------------------------------------------
TOP.products = [['home', 'Singapore 26/27 Home Replica Jersey', '99', '50% 50%'], ['away', 'Singapore 26/27 Away Replica Jersey', '99', '50% 50%'], ['third', 'Singapore 26/27 Goalkeeper Home Replica Jersey', '99', '50% 50%'], ['asean2012', 'Singapore 2012 ASEAN Champions Jersey', '45', '60% 30%'], ['asean2004', 'Singapore 2004 ASEAN Champions Jersey', '35', '44% 40%'], ['cap', 'The Lions Fan Cap', '12', '60% 50%'], ['keychain', 'The Lions Blindbox Keychain', '10', '50% 60%']];

// ---- history: each line checked against FIFA, the AFC, the ASEAN federation or the National Heritage Board ----------
TOP.history = [['1892', 'The association is founded, among the oldest in Asia.'], ['1952', 'Singapore joins FIFA.'], ['1984', 'Singapore hosts the AFC Asian Cup.'], ['1998', 'ASEAN champions for the first time.'], ['2004', 'A second ASEAN title.'], ['2007', 'Champions again, back to back.'], ['2012', 'The first nation to win four ASEAN titles.'], ['2025', 'The Lions qualify for the Asian Cup on merit for the first time.']];

// ---- the app (Stackform's SPL app, in pilot) and what comes next --------------------------------------------------
TOP.app = [['Live match centre', 'Line-ups, goals and cards as they happen.'], ['Alerts for your club', 'Kick-off, goals and full time, on a locked phone.'], ['Fans’ Player of the Match', 'Vote from the 75th minute. The result at the final whistle.']];
TOP.docs = [['Constitution and statutes', 2], ['Legal', 10], ['Football integrity', 2], ['Calendars', 3], ['Competition regulations', 5], ['Laws of the Game', 1], ['Disciplinary matters', 3], ['Policies and other documents', 16]];
TOP.partners = [['Sportradar', 'sportradar.png'], ['MSIG', 'msig.png'], ['Polar', 'polar.png'], ['Tote Board and Singapore Pools', 'tote-board.png'], ['Hudl', 'hudl.png'], ['Sport Singapore', 'sport-singapore.png'], ['adidas', 'adidas.png'], ['Playback', 'playback.png'], ['Westpoint', 'westpoint.jpg']];
TOP.foot = [['Club membership', 'membership.html'], ['Help and contact', 'https://fas.org.sg/contact-us/'], ['Press room', 'https://fas.org.sg/press-room/'], ['Careers', 'https://fas.org.sg/about-fas/careers/'], ['Tenders', 'https://fas.org.sg/about-fas/tenders/'], ['Report a concern', null]];
// what the national teams have ahead, where no fixture is published yet (from FAS's own stories)
TOP.ahead = [['Apr 2027', 'ASEAN Women’s Championship', 'Lionesses'], ['Sep 2027', 'SEA Games, Malaysia', 'Lionesses'], ['Dec 2027', 'AFC Asian Cup Saudi Arabia', 'Lions']];

// ---- inner pages: Singapore Football League 1, the documents library and the Lions results, read from fas.org.sg on 2 December 2026 ----
TOP.sfl = { clubs: {"SCC": "Singapore Cricket Club", "PSA": "Police SA", "JPF": "Jungfrau Punggol FC", "PVO": "Project Vaults Oxley SC", "TEN": "Tengah FC", "SAS": "South Avenue SC", "BBX": "Bishan Barx FC", "SKA": "Singapore Khalsa Association"},
  table: [["SCC", 8, 6, 1, 1, 28, 10, 18, 19], ["PSA", 8, 6, 1, 1, 20, 8, 12, 19], ["JPF", 6, 4, 0, 2, 13, 5, 8, 12], ["PVO", 8, 3, 2, 3, 11, 11, 0, 11], ["TEN", 7, 3, 1, 3, 9, 7, 2, 10], ["SAS", 7, 2, 1, 4, 17, 21, -4, 7], ["BBX", 7, 2, 0, 5, 8, 14, -6, 6], ["SKA", 7, 0, 0, 7, 6, 36, -30, 0]],
  games: [{"d": "2027-01-31", "h": "TEN", "a": "SAS", "v": "Bedok Stadium", "t": "17:00"}, {"d": "2027-01-31", "h": "BBX", "a": "PVO", "v": "Bedok Stadium", "t": "19:30"}, {"d": "2027-01-31", "h": "JPF", "a": "PSA", "v": "Bukit Gombak Stadium", "t": "17:00"}, {"d": "2027-01-29", "h": "SCC", "a": "SKA", "v": "Our Tampines Hub", "t": "21:30"}, {"d": "2027-01-24", "h": "PVO", "a": "TEN", "v": "Bedok Stadium", "t": "19:30"}, {"d": "2027-01-24", "h": "PSA", "a": "SCC", "v": "Bukit Gombak Stadium", "t": "17:00"}, {"d": "2027-01-24", "h": "SKA", "a": "BBX", "v": "Bedok Stadium", "t": "17:00"}, {"d": "2027-01-22", "h": "JPF", "a": "SAS", "v": "Our Tampines Hub", "t": "21:30"}, {"d": "2027-01-17", "h": "SCC", "a": "JPF", "v": "Bukit Gombak Stadium", "t": "17:00"}, {"d": "2027-01-17", "h": "SAS", "a": "PVO", "v": "Bedok Stadium", "t": "19:30"}, {"d": "2027-01-17", "h": "TEN", "a": "SKA", "v": "Bedok Stadium", "t": "17:00"}, {"d": "2027-01-15", "h": "BBX", "a": "PSA", "v": "Our Tampines Hub", "t": "21:30"}, {"d": "2027-01-10", "h": "SKA", "a": "PVO", "v": "Our Tampines Hub", "t": "19:30"}, {"d": "2027-01-10", "h": "TEN", "a": "PSA", "v": "Bedok Stadium", "t": "17:00"}, {"d": "2027-01-10", "h": "SCC", "a": "SAS", "v": "Our Tampines Hub", "t": "17:00"}, {"d": "2027-01-10", "h": "JPF", "a": "BBX", "v": "Jurong East Stadium", "t": "19:30"}, {"d": "2026-12-20", "h": "TEN", "a": "JPF", "v": "Our Tampines Hub", "t": "19:30"}, {"d": "2026-12-13", "h": "BBX", "a": "SKA", "v": "Our Tampines Hub", "t": "17:00"}, {"d": "2026-11-29", "h": "JPF", "a": "TEN", "v": "Punggol Stadium", "s": [2, 1]}, {"d": "2026-11-29", "h": "PSA", "a": "PVO", "v": "Jurong East Stadium", "s": [2, 1]}, {"d": "2026-11-29", "h": "SCC", "a": "BBX", "v": "Bedok Stadium", "s": [6, 1]}, {"d": "2026-11-29", "h": "SAS", "a": "SKA", "v": "Bedok Stadium", "s": [7, 2]}, {"d": "2026-11-22", "h": "SKA", "a": "PSA", "v": "Bedok Stadium", "s": [0, 5]}, {"d": "2026-11-22", "h": "SCC", "a": "TEN", "v": "Our Tampines Hub", "s": [2, 0]}, {"d": "2026-11-22", "h": "SAS", "a": "BBX", "v": "Bedok Stadium", "s": [0, 4]}, {"d": "2026-11-20", "h": "JPF", "a": "PVO", "v": "Our Tampines Hub", "s": [4, 0]}, {"d": "2026-11-15", "h": "JPF", "a": "SKA", "v": "Bedok Stadium", "s": [4, 0]}, {"d": "2026-11-15", "h": "SAS", "a": "PSA", "v": "Our Tampines Hub", "s": [2, 3]}, {"d": "2026-11-15", "h": "SCC", "a": "PVO", "v": "Bedok Stadium", "s": [2, 2]}, {"d": "2026-11-13", "h": "BBX", "a": "TEN", "v": "Our Tampines Hub", "s": [0, 2]}, {"d": "2026-11-01", "h": "TEN", "a": "SAS", "v": "Jurong East Stadium", "s": [2, 0]}, {"d": "2026-11-01", "h": "PVO", "a": "BBX", "v": "Bedok Stadium", "s": [1, 0]}, {"d": "2026-11-01", "h": "PSA", "a": "JPF", "v": "Bedok Stadium", "s": [1, 2]}, {"d": "2026-10-30", "h": "SKA", "a": "SCC", "v": "Our Tampines Hub", "s": [0, 8]}, {"d": "2026-10-25", "h": "TEN", "a": "PVO", "v": "Our Tampines Hub", "s": [0, 3]}, {"d": "2026-10-25", "h": "SCC", "a": "PSA", "v": "Bedok Stadium", "s": [1, 4]}, {"d": "2026-10-25", "h": "SAS", "a": "JPF", "v": "Bedok Stadium", "t": "17:00"}, {"d": "2026-10-11", "h": "PSA", "a": "BBX", "v": "Bedok Stadium", "s": [4, 2]}, {"d": "2026-10-11", "h": "SKA", "a": "TEN", "v": "Bedok Stadium", "s": [0, 4]}, {"d": "2026-10-11", "h": "JPF", "a": "SCC", "v": "Choa Chu Kang Stadium", "s": [1, 2]}, {"d": "2026-10-09", "h": "PVO", "a": "SAS", "v": "Our Tampines Hub", "s": [1, 1]}, {"d": "2026-09-27", "h": "PVO", "a": "SKA", "v": "Bukit Gombak Stadium", "s": [3, 1]}, {"d": "2026-09-27", "h": "BBX", "a": "JPF", "v": "Jurong East Stadium", "s": [1, 0]}, {"d": "2026-09-27", "h": "PSA", "a": "TEN", "v": "Jurong East Stadium", "s": [0, 0]}, {"d": "2026-09-27", "h": "SAS", "a": "SCC", "v": "Bukit Gombak Stadium", "s": [2, 6]}, {"d": "2026-09-20", "h": "BBX", "a": "SCC", "v": "Jurong East Stadium", "s": [0, 1]}, {"d": "2026-09-20", "h": "SKA", "a": "SAS", "v": "Our Tampines Hub", "s": [3, 5]}, {"d": "2026-09-20", "h": "PVO", "a": "PSA", "v": "Our Tampines Hub", "s": [0, 1]}] };
TOP.docList = [["FAS Constitution", "Mission & Statutes", "https://fas.org.sg/wp-content/uploads/2025/07/FAS-Constitution-As-of-16-Sept-2024.pdf"], ["FAS Electoral Code 2021", "Mission & Statutes", "https://fas.org.sg/wp-content/uploads/2023/08/FAS-Electoral-Code-2021.pdf"], ["AFC Disciplinary and Ethics Code 2019", "Legal", "https://fas.org.sg/wp-content/uploads/2020/07/afc-disciplinary-and-ethics-code-2019-edition.pdf"], ["AFC Regulations Governing International Matches 2019", "Legal", "https://fas.org.sg/wp-content/uploads/2023/02/AFC-Regulations-Governing-International-Matches-2019-Edition.pdf"], ["FIFA Regulations of Status and Transfer of Players (2025)", "Legal", "https://fas.org.sg/wp-content/uploads/2025/01/Regulations-on-the-Status-and-Transfer-of-Players-January-2025-edition.pdf"], ["FIFA Regulations of Status and Transfer of Players (2027)", "Legal", "https://fas.org.sg/wp-content/uploads/2026/09/FIFA-RSTP_January-2027_EN.pdf"], ["FIFA Clearing House Regulations (2025)", "Legal", "https://fas.org.sg/wp-content/uploads/2025/01/Clearing-House-Regulations-2025.pdf"], ["Explanatory Notes on FIFA Clearing House Regulations (2022)", "Legal", "https://fas.org.sg/wp-content/uploads/2024/05/Explanatory-notes-on-the-FIFA-Clearing-House-regulations.pdf"], ["FIFA Disciplinary Code (2025)", "Legal", "https://fas.org.sg/wp-content/uploads/2025/05/FIFA-Disciplinary-Code-2025_EN.pdf"], ["FIFA Disciplinary Code (2027)", "Legal", "https://fas.org.sg/wp-content/uploads/2026/09/FIFA-Disciplinary-Code_January-2027_EN.pdf"], ["FIFA Governance Regulations (July 2026)", "Legal", "https://fas.org.sg/wp-content/uploads/2026/09/FIFA-Governance-Regulations_July-2026_EN.pdf"], ["FIFA Procedural Rules: Governing the Football Tribunal (2027)", "Legal", "https://fas.org.sg/wp-content/uploads/2026/09/Procedural-Rules-Governing-the-Football-Tribunal_-January-2027_EN.pdf"], ["AFC Match Fixing Booklet", "Football Integrity", "https://fas.org.sg/wp-content/uploads/2019/04/AFC-Match-Fixing-Booklet.pdf"], ["AFC Integrity Action Plan", "Football Integrity", "https://fas.org.sg/wp-content/uploads/2020/07/afc-integrity-action-plan.pdf"], ["FIFA International Calendar (Men’s)", "Calendars", "https://fas.org.sg/wp-content/uploads/2024/07/Mens-International-Match-Calendar-2023-2030_EN-19122023.pdf"], ["FIFA International Calendar (Women’s) – 2026 to 2029", "Calendars", "https://fas.org.sg/wp-content/uploads/2024/07/Womens-International-Match-Calendar-2026-2029_EN.pdf"], ["AFC Competitions Calendar (July 2026 – June 2027)", "Calendars", "https://fas.org.sg/wp-content/uploads/2026/09/AFC-Competitions-Calendar-Jul-2026-Jun-2027-upd-21-Aug.pdf"], ["Singapore Premier League 2026/27 Regulations", "Tournament Regulations", "https://fas.org.sg/wp-content/uploads/2026/09/Singapore-Premier-League-2026-27-Regulations-.pdf"], ["Women’s Premier League Regulations 2026", "Tournament Regulations", "https://fas.org.sg/wp-content/uploads/2026/01/Womens-Premier-League-Regulations-2026-caa-23-January-2026.pdf"], ["Women’s National League Regulations 2026", "Tournament Regulations", "https://fas.org.sg/wp-content/uploads/2026/03/Womens-National-League-WNL-Regulations-2026.pdf"], ["Island Wide League Regulations 2026", "Tournament Regulations", "https://fas.org.sg/wp-content/uploads/2026/09/Island-Wide-League-2026-Regulations.pdf"], ["Singapore Football League Regulations 2026/27", "Tournament Regulations", "https://fas.org.sg/wp-content/uploads/2026/09/SFL_2026-27_Regulations.pdf"], ["IFAB Laws of the Game 2026/27", "Laws", "https://fas.org.sg/wp-content/uploads/2026/06/Laws-of-the-Game-2026_27.pdf"], ["FAS List of Suspended Players & Officials with Outstanding Fines (correct as of 15 May 2026)", "Disciplinary Matters", "https://fas.org.sg/wp-content/uploads/2026/05/FAS-List-of-Suspended-Players-Officials-Outstanding-Fines-correct-as-a-15-May-2026.pdf"], ["FAS List of Banned Individuals (correct as of 15 January 2025)", "Disciplinary Matters", "https://fas.org.sg/wp-content/uploads/2025/01/List-of-Banned-Players-Individuals-correct-as-at-15-Jan-2025.pdf"], ["FAS Disciplinary Cases – 1996 to 2025 (correct as of 3 March 2025)", "Disciplinary Matters", "https://fas.org.sg/wp-content/uploads/2025/03/FAS-Disciplinary-Cases-1996-to-2025-caa-3-Mar-2025.pdf"], ["FIFA Anti-Doping Regulations 2021", "Miscellaneous", "https://fas.org.sg/wp-content/uploads/2020/07/New-FIFA-Anti-Doping-Regulations_EN.pdf"], ["AFC Anti-Doping Regulations 2021", "Miscellaneous", "https://fas.org.sg/wp-content/uploads/2021/05/AFC-Anti-Doping-Regulations-2021-Edition.pdf"], ["FIFA Football Agent Regulations", "Miscellaneous", "https://fas.org.sg/wp-content/uploads/2025/01/FIFA-Football-Agent-Regulations-caa-Dec-2024.pdf"], ["FIFA Football Agent Regulations FAQs", "Miscellaneous", "https://fas.org.sg/wp-content/uploads/2023/03/FIFA-Football-Agent-Regulations-FAQs-MAR-2023-EN-002.pdf"], ["FIFA Reform Regulatory Framework for Agents", "Miscellaneous", "https://fas.org.sg/wp-content/uploads/2023/03/FIFA-Reform-Regulatory-Framework-for-Agents_March-2023.pdf"], ["AFC Competition Operations Manual (2026 Edition)", "Miscellaneous", "https://fas.org.sg/wp-content/uploads/2026/09/AFC-Competition-Operations-Manual-Edition-2026-7Mayupd.pdf.pdf"], ["AFC Safety and Security Regulations 2021 Edition", "Miscellaneous", "https://fas.org.sg/wp-content/uploads/2023/02/afc-safety-and-security-regulations-edition-2021.pdf"], ["AFC Stadium Regulations (2026 Edition)", "Miscellaneous", "https://fas.org.sg/wp-content/uploads/2026/09/AFC-Stadium-Regulations-Edition-2026-.pdf"], ["AFC Entry Regulations (2026 Edition)", "Miscellaneous", "https://fas.org.sg/wp-content/uploads/2026/09/AFC-Club-Competitions-Entry-Regulations-Edition-2026-.pdf"], ["WADA International Standard Prohibited List 2026", "Miscellaneous", "https://fas.org.sg/wp-content/uploads/2026/09/WADA-International-Standard-Prohibited-List-2026.pdf"], ["Stadium Code of Conduct (caa 5 August 2026)", "Miscellaneous", "https://fas.org.sg/wp-content/uploads/2026/09/Stadium-Code-of-Conduct-as-of-5-August-2026.pdf"], ["FAS National Teams Code of Conduct 2025", "Miscellaneous", "https://fas.org.sg/wp-content/uploads/2025/12/FAS-National-Teams-Code-of-Conduct-2025.pdf"], ["FAS Personal Data Protection Policy 2026", "Miscellaneous", "https://fas.org.sg/wp-content/uploads/2026/09/FAS-Privacy-Policy-caa-9-September-2026.pdf"], ["FAS Whistleblowing Policy", "Miscellaneous", "https://fas.org.sg/wp-content/uploads/2026/09/FAS-whistleblowing-policy.pdf"]];
TOP.lionsRes = [["Mar 31, 2026", "Singapore", [1, 0], "Bangladesh", "Asian Football Confederation (AFC) Asian Cup Saudi Arabia 2027™ Qualifier"], ["Nov 18, 2025", "Hong Kong, China", [1, 2], "Singapore", "Asian Football Confederation (AFC) Asian Cup Saudi Arabia 2027™ Qualifier"], ["Nov 13, 2025", "Thailand", [3, 2], "Singapore", "International 'A' Friendly"], ["Oct 14, 2025", "India", [1, 2], "Singapore", "Asian Football Confederation (AFC) Asian Cup Saudi Arabia 2027™ Qualifier"], ["Oct 09, 2025", "Singapore", [1, 1], "India", "Asian Football Confederation (AFC) Asian Cup Saudi Arabia 2027™ Qualifier"], ["Sep 09, 2025", "Singapore", [1, 1], "Myanmar", "International 'A' Friendly"], ["Sep 04, 2025", "Malaysia", [2, 1], "Singapore", "International 'A' Friendly"], ["Jun 10, 2025", "Bangladesh", [1, 2], "Singapore", "Asian Football Confederation (AFC) Asian Cup Saudi Arabia 2027™ Qualifier"], ["Jun 05, 2025", "Singapore", [3, 1], "Maldives", "International 'A' Friendly"], ["Mar 25, 2025", "Singapore", [0, 0], "Hong Kong, China", "Asian Football Confederation (AFC) Asian Cup Saudi Arabia 2027™ Qualifier"], ["Mar 21, 2025", "Singapore", [0, 1], "Nepal", "International 'A' Friendly"]];

// the partner film embedded on fas.org.sg's homepage today (MSIG's own YouTube channel, 31 seconds)
TOP.film = { id: 'SJaQCwX3eQA', t: 'MSIG x FAS Partnership', h: 'MSIG proudly supports Singapore football', s: 'A short film from MSIG Insurance (Singapore), a partner of the Football Association of Singapore.' };

// ---- coaching courses: one list for the coach education page, the application form and the admin ----------------
// st: what the page says. open: taking applications now (the admin can switch this). From fas.org.sg/coaching, 3 Dec 2026.
TOP.coachCourses = [
  { id: 'icc', t: 'FAS Introductory Coaching Course', s: 'January intake, online and at Kallang Football Hub. $400.', st: 'Registration closes 14 Dec', open: 1, h: 'https://fas.org.sg/fas-introductory-coaching-course/' },
  { id: 'icc-w', t: 'FAS Introductory Coaching Course (Women’s)', s: 'The women’s intake is free.', st: 'Registration closes 14 Dec', open: 1, h: 'https://fas.org.sg/fas-introductory-coaching-course-icc-womens/' },
  { id: 'gk-c', t: 'FAS Goalkeeping ‘C’ Certificate', s: 'Block 1 runs 15 to 18 February 2027.', st: 'Pre-course briefing 21 Dec', open: 1, h: 'https://fas.org.sg/registration-open-for-2025-fas-goalkeeping-c-certificate-course/' },
  { id: 'c-dip', t: 'FAS/AFC ‘C’ Diploma', s: 'Block 1 runs 29 March to 1 April 2027. $1,600.', st: 'Register interest by 31 Dec', open: 1, h: 'https://fas.org.sg/fas-afc-c-diploma-coaching-course/' },
  { id: 'b-dip', t: 'FAS/AFC ‘B’ Diploma', s: 'Next course June 2027.', st: 'Registration opens January 2027', open: 0, h: 'https://fas.org.sg/afc-fas-b-diploma-coaching-course/' },
  { id: 'a-dip', t: 'FAS/AFC ‘A’ Diploma', s: 'Next course September 2027.', st: 'Registration opens May 2027', open: 0, h: 'https://fas.org.sg/fas-afc-a-diploma-coaching-course/' },
  { id: 'grass', t: 'FAS Grassroots', s: 'No pre-requisite.', st: 'To be advised', open: 0, h: 'https://fas.org.sg/fas-grassroots-coaching-course/' },
  { id: 'analyst', t: 'FAS Football Analyst (Level 1)', s: '', st: 'To be advised', open: 0, h: 'https://fas.org.sg/coaching/fas-football-analyst-level-1/' },
  { id: 'fit-1a', t: 'Fitness 1A Coaching Course', s: '', st: '[NEXT COURSE: FAS TO CONFIRM]', open: 0, h: 'https://fas.org.sg/coaching/fitness-1a-coaching-course/' }
];
// what the admin has switched (this browser, until the database is in): { courseId: 0|1 }
TOP.courseOpen = function (c) { try { var o = JSON.parse(localStorage.getItem('fas-courses') || '{}'); if (c.id in o) return !!o[c.id]; } catch (e) {} return !!c.open; };

// ---- Lionesses: results in 2025 and 2026, as fas.org.sg/team/womens-national-team lists them (read 3 Dec 2026) ----
TOP.lionessesRes = [["Jul 22, 2026", "Singapore", [1, 1], "Cambodia", "AFF Women's Cup 2026, third-place play-off (Singapore won 4-3 on penalties)"], ["Jul 19, 2026", "Singapore", [0, 2], "Indonesia", "AFF Women's Cup 2026, semi-final"], ["Jul 16, 2026", "Malaysia", [1, 3], "Singapore", "AFF Women's Cup 2026, group stage"], ["Jul 13, 2026", "Singapore", [1, 1], "Laos", "AFF Women's Cup 2026, group stage"], ["Jun 06, 2026", "Cambodia", [5, 0], "Singapore", "Women's 'A' International"], ["Jun 03, 2026", "Indonesia", [0, 2], "Singapore", "Women's 'A' International"], ["Dec 10, 2025", "Thailand", [2, 0], "Singapore", "33rd SEA Games 2025"], ["Dec 07, 2025", "Singapore", [1, 3], "Indonesia", "33rd SEA Games 2025"], ["Nov 28, 2025", "Singapore", [7, 0], "Seychelles", "Women's 'A' International"], ["Nov 25, 2025", "Singapore", [9, 0], "Seychelles", "Women's 'A' International"], ["Oct 29, 2025", "Saudi Arabia", [5, 0], "Singapore", "Women's 'A' International"], ["Oct 25, 2025", "Saudi Arabia", [1, 0], "Singapore", "Women's 'A' International"], ["Jul 19, 2025", "Singapore", [0, 1], "Lebanon", "AFC Women’s Asian Cup Australia 2026 qualifier"], ["Jul 13, 2025", "Jordan", [5, 0], "Singapore", "AFC Women’s Asian Cup Australia 2026 qualifier"], ["Jul 10, 2025", "Singapore", [0, 4], "Islamic Republic of Iran", "AFC Women’s Asian Cup Australia 2026 qualifier"], ["Jul 07, 2025", "Bhutan", [3, 2], "Singapore", "AFC Women’s Asian Cup Australia 2026 qualifier"]];
// the referees' course, switched on from the admin when FAS sets the next intake
TOP.refCourse = { id: 'rbc', t: 'Refereeing Basic Course', s: 'Eight sessions. $350, or $250 for under-21s.', st: '[NEXT INTAKE: FAS TO CONFIRM]', open: 0, h: 'https://fas.org.sg/referees/referees-basic-course/' };

// The Lions' studio portraits, from the folder Hafiz shared on 3 Dec 2026: name -> [file, shirt number as worn in the photo].
// Players on fas.org.sg's list with no portrait in the folder have no entry. Three portraits are held back because the
// list has no such name (folders MOHAMMAD IRFAN no. 2, MUHAMMAD FARIS no. 10, MUHAMMAD NUR ADAM no. 4).
TOP.playerPics = {'Izwan Mahbud': ['izwan-mahbud', 1], 'Ridhuan Barudin': ['ridhuan-barudin', 23], 'Syazwan Buhari': ['syazwan-buhari', 12], 'Hariss Harun': ['hariss-harun', 14], 'Raoul Suhaimi': ['raoul-suhaimi', 5], 'Safuwan Baharudin': ['safuwan-baharudin', 21], 'Ryhan Stewart': ['ryhan-stewart', 3], 'Lionel Tan': ['lionel-tan', 15], 'Joel Chew': ['joel-chew', 22], 'Farhan Zulkifli': ['farhan-zulkifli', 9], 'Hami Syahin': ['hami-syahin', 16], 'Haziq Kamarudin': ['haziq-kamarudin', 17], 'Glenn Kweh': ['glenn-kweh', 11], 'Jacob Mahler': ['jacob-mahler', 18], 'Kyoga Nakamura': ['kyoga-nakamura', 6], 'Shah Shahiran': ['shah-shahiran', 8], 'Song Uiyoung': ['song-uiyoung', 7], 'Harhys Stewart': ['harhys-stewart', 13], 'Ilhan Fandi': ['ilhan-fandi', 19], 'Shawal Anuar': ['shawal-anuar', 20]};

// ---- squads as the office keeps them in the admin's Squads module. Until the database is in they live in this browser
// (fas-squads: {team: [player]}); with nothing saved, the list is fas.org.sg's with the studio portraits attached. ----
TOP.squadTeams = TOP.teams.map(function (t) { return [t.id, t.t]; });
TOP.squadList = function (k) {
  var st = {}; try { st = JSON.parse(localStorage.getItem('fas-squads')) || {}; } catch (e) {}
  if (st[k]) return st[k];
  var S = TOP.squads[k], out = []; if (!S) return out;
  S.g.forEach(function (g) { g[1].forEach(function (p) { var x = k === 'lions' && TOP.playerPics[p[0]], f = x ? 'assets/players/' + x[0] : '';
    out.push({ id: p[0].toLowerCase().replace(/[^a-z]+/g, '-'), name: p[0], club: p[1], pos: g[0], num: x ? String(x[1]) : '', photo: x ? f + '.jpg' : '', pose: x ? f + '-pose.jpg' : '', caps: '', goals: '', debut: '', show: 1 }); }); });
  return out;
};
TOP.squadView = function (k) { var L = TOP.squadList(k).filter(function (p) { return p.show; }); return ['Goalkeepers', 'Defenders', 'Midfielders', 'Forwards'].map(function (g) { return [g, L.filter(function (p) { return p.pos === g; })]; }).filter(function (g) { return g[1].length; }); };
TOP.squadAsof = function (k) { var dt = {}; try { dt = JSON.parse(localStorage.getItem('fas-squads-asof')) || {}; } catch (e) {} return dt[k] || (TOP.squads[k] || {}).asof || ''; };

// ---- every course date FAS has published, from the course pages on fas.org.sg (read 3 December 2026) ----------------
// c: course id. d, e: first and last day. k: 'close' a deadline, 'brief' a briefing, 'block' teaching days, 'assess' an assessment window.
TOP.courseDates = [
  { c: 'icc', d: '2026-12-14', k: 'close', w: 'Registration closes', n: 'Intake I2701 w. The interest form is open.' },
  { c: 'icc-w', d: '2026-12-14', k: 'close', w: 'Registration closes', n: 'Intake I2703 (women’s). The interest form is open.' },
  { c: 'gk-c', d: '2026-12-21', k: 'brief', w: 'Pre-course briefing', n: 'Intake GKC2701' },
  { c: 'c-dip', d: '2026-12-31', k: 'close', w: 'Registration of interest closes', n: 'Intake C2702' },
  { c: 'icc-w', d: '2027-01-04', e: '2027-01-05', k: 'block', w: 'Online sessions', n: 'Mon and Tue, 8pm to 10pm · Online' },
  { c: 'icc', d: '2027-01-05', e: '2027-01-06', k: 'block', w: 'Online sessions', n: 'Tue and Wed, 8pm to 10pm · Online' },
  { c: 'icc', d: '2027-01-23', e: '2027-01-24', k: 'block', w: 'Practical days', n: 'Sat and Sun, 8am to 5pm · Kallang Football Hub' },
  { c: 'icc-w', d: '2027-01-23', e: '2027-01-24', k: 'block', w: 'Practical days', n: 'Sat and Sun, 8am to 5pm · Kallang Football Hub' },
  { c: 'gk-c', d: '2027-02-15', e: '2027-02-18', k: 'block', w: 'Block 1', n: 'Mon to Thu, 8am to 6pm' },
  { c: 'c-dip', d: '2027-03-04', k: 'brief', w: 'Pre-course briefing', n: 'Thu, 8pm to 9.30pm' },
  { c: 'c-dip', d: '2027-03-29', e: '2027-04-01', k: 'block', w: 'Block 1', n: 'Mon to Thu, 8am to 5pm' },
  { c: 'gk-c', d: '2027-04-11', e: '2027-04-14', k: 'block', w: 'Block 2', n: 'Sun to Wed, 8am to 6pm' },
  { c: 'c-dip', d: '2027-05-10', e: '2027-05-14', k: 'assess', w: 'Assessment window', n: 'After Block 1' },
  { c: 'c-dip', d: '2027-06-14', e: '2027-06-17', k: 'block', w: 'Block 2', n: 'Mon to Thu, 8am to 5pm' },
  { c: 'c-dip', d: '2027-07-12', e: '2027-07-16', k: 'assess', w: 'Assessment window', n: 'After Block 2' },
  { c: 'c-dip', d: '2027-09-20', e: '2027-09-22', k: 'block', w: 'Block 3', n: 'Mon to Wed, 8am to 5pm' }
];
// courses with no day published yet: what the course page says instead
TOP.courseLater = [['b-dip', 'Next course June 2027', 'Registration opens January 2027'], ['a-dip', 'Next course September 2027', 'Registration opens May 2027'], ['grass', 'To be advised', ''], ['analyst', 'To be advised', ''], ['fit-1a', '[NEXT COURSE: FAS TO CONFIRM]', ''], ['rbc', '[NEXT INTAKE: FAS TO CONFIRM]', 'The last intake ran 1 to 11 July 2026']];

// ---- membership: FAS's own portal for clubs and organisations, memberships.fas.org.sg (read 3 December 2026) ---------
TOP.member = { url: 'https://memberships.fas.org.sg/', mail: 'memberships@fas.org.sg', privacy: 'https://fas.org.sg/wp-content/uploads/2026/09/FAS-Privacy-Policy-caa-9-September-2026.pdf', year: '2027',
  steps: [['Create an account', 'Use an email address your organisation can access.'], ['Enter your UEN', 'Existing members see their details pre-filled.'], ['Review, submit and pay', 'We email you at every step.']],
  track: [['Submitted', 'Your organisation sends the form.'], ['GSO review', 'The General Secretary’s Office checks it.'], ['GS approval', 'The General Secretary approves. Payment instructions are emailed.'], ['Payment', 'You pay and send proof of payment. PayNow is accepted.'], ['Active', 'Payment is verified. Your certificate is ready to download.']],
  need: [['Organisation', ['UEN', 'Registered address', 'Dates formed, affiliated and registered']], ['Contacts and committee', ['A main contact, with email and phone', 'President and Vice-President', 'Honorary Secretary and Treasurer']], ['Signatories and declaration', ['President or Chairman', 'A declaration from the President or Vice-President', 'A declaration from the Honorary Secretary']], ['Documents', ['Latest legally valid constitution and regulations', 'Minutes of the last congress or constitutional meeting', 'Latest audited financial statements', 'Annual returns', 'Organisation logo']]] };

// ---- supporters' membership: a proposal by Stackform (3 Dec). Nothing here exists at FAS yet; amounts are in [BRACKETS]. ----
// rows: [benefit, which tiers get it (Supporter, Member, Junior), a note]
TOP.fanMember = {
  tiers: [['Supporter', 'Free', 'The account as it is today'], ['Member', '[PRICE] a year', 'For supporters aged 16 and over'], ['Junior Member', '[PRICE] a year', 'Under 16, held on a parent’s account']],
  rows: [['Match alerts, ticket reminders and news', '111'], ['Votes: Player of the Match and Goal of the Month', '111'], ['A cap for every home match attended', '011'], ['Tickets before the public sale', '011', '[HOW MANY DAYS BEFORE]'], ['Member price for home internationals', '011', '[DISCOUNT]'], ['Member price at the official store', '011', '[DISCOUNT]'], ['Digital membership card', '011'], ['Welcome pack', '011', '[CONTENTS]'], ['An open training session each season', '011', '[FAS TO CONFIRM]'], ['Ballot to walk out with the team', '001'], ['First call on holiday clinics', '001']],
  caps: [[1, 'First cap', 'Your debut. It goes on the card.'], [5, 'Regular', 'A place at an open training session.'], [10, 'Ten caps', 'Entry to the ballot to carry the flag out.'], [25, 'Twenty-five caps', 'A signed jersey.'], [50, 'Half-century', 'Presented on the pitch at half time.']],
  // badges: [mark, name, how it is earned, earned in the example card (7 caps)]
  badges: [['1', 'Debut', 'Your first home match as a member.', 1], ['5', 'Regular', 'Five caps.', 1], ['2', 'Both teams', 'A Lions match and a Lionesses match in the same season.', 1], ['3', 'Hat-trick', 'Three home matches in a row.', 1], ['3–0', 'Spot on', 'An exact score predicted.', 0], ['00', 'Crowd reader', 'A crowd guess within 100 of the attendance.', 0], ['75', 'Voter', 'A vote in five Fans’ Player of the Match polls.', 0], ['U', 'Next generation', 'An age-group international attended.', 0], ['AW', 'Away day', 'A match attended away from Singapore. [HOW FAS CONFIRMS IT]', 0], ['All', 'Ever-present', 'Every home international in a season.', 0], ['10', 'Ten caps', 'Ten caps.', 0], ['K', 'Kit day', 'The new jersey bought from the official store in its first month.', 0]],
  // the four-tier shape (4 Dec). S$40 and S$15 are Stackform's proposed prices; the rest is FAS's to set.
  tiers2: [['Supporter', 'Free', 'Automatic with your first ticket', ['Alerts, ticket reminders and news', 'Matchday games and votes', 'Buys after members for the big nights']],
    ['Member', 'S$40 a year', 'Junior S$15 · proposed', ['Guaranteed right to buy for semi-finals, finals and deciders', 'Caps set your place in the queue', 'Juniors free at friendlies with a paying adult', 'Digital card, badges and rewards']],
    ['Campaign pass', 'S$40 a campaign', 'Proposed · for members, on top of membership', ['A seat at every home group match: three at S$15 would be S$45', 'First call on the knockout rounds', 'One price, paid once']],
    ['Patron', 'S$600 a year', 'Proposed · limited to 150 places', ['Best seats at every home international', 'Lounge on matchday', 'A session with the head coach each season', 'Buys first for everything']]],
  queue: [['Patrons', 'Seats held automatically', 'S$600 a year · 150 places'], ['Campaign pass holders', 'First call on the knockout rounds', 'S$40 a campaign'], ['Members, most caps first', 'Guaranteed right to buy', 'S$40 a year · Junior S$15'], ['Supporters', 'What is left, before the public', 'Free'], ['Everyone else', 'Public sale', '']],
  quiz: [['In which year was the association founded?', '1892'], ['In which year did Singapore join FIFA?', '1952'], ['In which year did Singapore host the AFC Asian Cup?', '1984'], ['In which year did Singapore first win the ASEAN title?', '1998']],
  // other associations' schemes, from their own pages (4 Dec 2026). Ireland's pages could not be read, so it is left out.
  others: [['England', 'England Supporters Travel Club', '£85 adult, £35 junior, for two years', 'Caps: two for each match attended. They decide who gets away and tournament tickets.'],
    ['United States', 'U.S. Soccer Insiders', 'Free, then $45, $85 for a family, $185', 'Points for voting, picking the eleven, attending and spending, exchanged for experiences.'],
    ['Germany', 'Fan Club Nationalmannschaft', '€30 a year; €10 for teens and children', 'A presale and 20% off the shop. A free tier, Fanbase, gets a 24-hour presale.'],
    ['Scotland', 'Scotland Supporters Club', '£65 adult, £25 junior, for two years', 'Points: one for a home match, two for an away match. Free tickets to women’s and youth games.'],
    ['Netherlands', 'Oranje ClubCard', '€19.50 a season', 'Points for each match weight the draw for tournament tickets.'],
    ['Australia', 'FA+', 'A$99 a year', '15% off home tickets, a presale and a members’ bay at open training. No games or points.'],
    ['Wales', 'Red Wall', '£30 adult, £15 junior, for a campaign', 'The only way to buy away tickets. A digital card.'],
    ['Japan', 'JFA Passport', 'Free app', 'Check-in at events, quizzes, Player of the Match and a log of what you attended.']],
  took: [['A free tier that leads to a paid one', 'As Germany, the United States and England do.'], ['Caps for turning up', 'England’s idea, used here for home matches, where a small association’s supporters actually are.'], ['Experiences as rewards', 'The United States scheme gives training sessions and meet-and-greets in place of more merchandise.'], ['Games between matches', 'Japan and the United States keep supporters busy when there is no match. Singapore has few home internationals a year, so this matters more here.']],
  decide: [['Matchday games', 'Prizes for Guess the crowd and the members’ table, and who presents them'], ['Prices', 'The four prices shown are our proposal, not FAS’s: Member S$40, Junior S$15, Campaign pass S$40, Patron S$600 for 150 places. Whether there is a family price. For scale: Netherlands €19.50 a season, Germany €30 a year, Australia A$99 a year'], ['The presale', 'How many days before the public sale, and how Ticketek recognises a member'], ['Member prices', 'The discount on tickets and at the store'], ['The welcome pack', 'What is in it, and who supplies it'], ['Rewards for caps', 'Whether the reward at each milestone is right'], ['Partners', 'Whether partners add offers for members'], ['The name', 'Membership, or a name of its own']] };
