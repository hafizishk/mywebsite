/* Names for the matchday quiz: what may go on the big screen.
   QUIZNAME.ok(name) is true when a name can be shown. The phone checks before joining and the screen checks again
   before it draws a name, so a changed phone page cannot get one through.
   Lists are English, Malay, Hokkien and Singlish, Mandarin in pinyin, and Tamil, as heard at grounds in Singapore.
   No list catches everything: live, the operator can also hide a name from the screen with one tap. */
var QUIZNAME = (function () {
  // blocked wherever they appear, even inside a longer name or spread out with spaces, dots or numbers
  var ANY = ['fuck', 'fuk', 'fcuk', 'phuck', 'motherf', 'cunt', 'pussy', 'bitch', 'bastard', 'asshole', 'arsehole', 'dumbass', 'jackass', 'dickhead', 'cocksuck', 'bullshit', 'shithead', 'shitty', 'eatshit',
    'slut', 'whore', 'nigger', 'nigga', 'faggot', 'retard', 'rapist', 'porno', 'penis', 'vagina', 'boob', 'wanker', 'twat', 'hitler', 'chink', 'keling', 'apuneh',
    'puki', 'pukimak', 'kimak', 'babi', 'bodoh', 'bodo', 'sial', 'celaka', 'pantat', 'kontol', 'butoh', 'butuh', 'pepek', 'burit', 'jubur', 'konek', 'anjing', 'bangsat', 'haramjadah', 'jadah', 'makkau', 'makau', 'makhang',
    'bapakkau', 'bapakau', 'bapaklu', 'pundek', 'pundak', 'sundal', 'pelacur', 'lahanat', 'laknat', 'tetek', 'mampus', 'bangang', 'bengap', 'anakgampang', 'palat', 'kepalabutoh', 'lancau', 'lanciau', 'pukima',
    'cibai', 'chibai', 'cheebai', 'cheebye', 'chibye', 'kanina', 'kannina', 'kaninabu', 'lanjiao', 'lancheow', 'lanpa', 'nabei', 'nabeh', 'nahbei', 'sohai', 'pukimai', 'kanasai',
    'caonima', 'shabi', 'tamade', 'jiba', 'ganniniang', 'gannina',
    'pundai', 'punda', 'thevidiya', 'thevdiya', 'koothi', 'mayiru', 'myiru', 'poolu', 'ommala', 'otha'];
  // short words that sit inside ordinary names (Hassan, Dickson, Nazir, Pornthip, Akshit): blocked only as a whole word
  var WORD = ['ass', 'arse', 'sex', 'sexy', 'cock', 'dick', 'cum', 'shit', 'tit', 'tits', 'hoe', 'fag', 'anal', 'rape', 'porn', 'nazi', 'wank', 'kote', 'diao', 'sb', 'cb', 'ccb', 'knn', 'knnb', 'kns', 'cnm', 'nmsl', 'tmd', 'fk', 'fck', 'fu', 'wtf', 'stfu', 'pkm', 'lj'];
  // real names that contain a blocked word
  var FINE = ['babita', 'sialkot', 'othaman', 'kotha'];
  var LEET = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '8': 'b', '@': 'a', '$': 's', '!': 'i' };
  var squash = function (s) { return s.replace(/(.)\1+/g, '$1'); };          // puuukiii -> puki
  var ANY2 = ANY.map(squash), WORD2 = WORD.map(squash);
  function bad(words) {
    var all = words.join(''), all2 = squash(all), i, whole = words.concat([all]);
    for (i = 0; i < ANY.length; i++) if (all.indexOf(ANY[i]) >= 0 || (ANY2[i].length >= 4 && all2.indexOf(ANY2[i]) >= 0)) return true;
    for (i = 0; i < whole.length; i++) if (WORD.indexOf(whole[i]) >= 0 || WORD.indexOf(whole[i].replace(/(.)\1{2,}/g, '$1$1')) >= 0 || (squash(whole[i]).length >= 3 && WORD2.indexOf(squash(whole[i])) >= 0)) return true;
    return false;
  }
  function ok(name) {
    var s = String(name || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[0134578@$!]/g, function (c) { return LEET[c] || c; });
    var words = s.split(/[^a-z]+/).filter(Boolean), check = words.filter(function (w) { return FINE.indexOf(w) < 0; });
    if (words.join('').length < 2) return false;
    // also with v read as u (pvki)
    return !bad(check) && !bad(check.map(function (w) { return w.replace(/v/g, 'u'); }));
  }
  // letters, spaces, hyphens and apostrophes only, so no phone numbers or links either
  function tidy(name) { return String(name || '').replace(/[^\p{L} '’-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14); }
  return { ok: ok, tidy: tidy };
})();
if (typeof module !== 'undefined') module.exports = QUIZNAME;
