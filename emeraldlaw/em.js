/* Emerald Law demo: shared state. Example data only; nothing leaves the browser. */
var EM = (function () {
  var KEY = 'em-demo';
  var FACTS = { est: '1987', award: "The Straits Times, Singapore's Best Law Firms 2027", reviews: '94', consult: '[FIRM TO CONFIRM]', office: '6226 0439', civil: '8182 2380', family: '9711 8078' };
  var SITES = ['Emerald Law LLC', 'Family Lawyer Singapore', 'Syariah Lawyer SG', 'Muslim Law Singapore', 'Corporate Lawyer Singapore', 'Civil Lawyer SG'];
  var AREAS = [
    { id: 'family', name: 'Divorce and family', team: 'Family', site: 'Family Lawyer Singapore', helps: ['Divorce, contested or by agreement', 'Children: care, access and maintenance', 'Dividing the home and other assets'] },
    { id: 'syariah', name: 'Syariah matters', team: 'Family', site: 'Syariah Lawyer SG', helps: ['Divorce in the Syariah Court', 'Nafkah iddah, mutaah and children', 'Faraid and inheritance'] },
    { id: 'debt', name: 'Someone owes me money', team: 'Civil', site: 'Civil Lawyer SG', helps: ['Letters of demand', 'Claims in court', 'Enforcing a judgment'] },
    { id: 'criminal', name: 'I have been charged', team: 'Criminal', site: 'Emerald Law LLC', helps: ['Advice before a police interview', 'Bail and court mentions', 'Representation at trial or in a plea'] },
    { id: 'business', name: 'My business', team: 'Corporate', site: 'Corporate Lawyer Singapore', helps: ['Contracts and agreements', 'Shareholder and director disputes', 'Buying or selling a business'] },
    { id: 'wills', name: 'Wills and estates', team: 'Family', site: 'Emerald Law LLC', helps: ['Writing a will', 'Probate and letters of administration', 'Lasting power of attorney'] },
    { id: 'property', name: 'Property', team: 'Civil', site: 'Emerald Law LLC', helps: ['Buying and selling', 'Tenancy disputes', 'Disputes between co-owners'] }
  ];
  var CASE = ['Engagement letter signed', 'Papers filed in court', 'Papers served on the other party', 'Mediation', 'Hearing', 'Final judgment'];
  function blank() { return { facts: {}, enq: [], docs: {}, step: 3, paid: false, signed: false, book: null, asst: {} }; }
  function load() {
    var s = blank();
    try {
      var r = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (r && typeof r === 'object') {
        if (r.facts && typeof r.facts === 'object') for (var k in FACTS) if (typeof r.facts[k] === 'string') s.facts[k] = r.facts[k].slice(0, 80);
        if (Array.isArray(r.enq)) s.enq = r.enq.filter(function (e) { return e && typeof e === 'object'; }).slice(0, 30);
        if (r.docs && typeof r.docs === 'object') s.docs = { cpf: !!r.docs.cpf, pay: !!r.docs.pay };
        if (typeof r.step === 'number' && r.step >= 0 && r.step <= CASE.length) s.step = Math.floor(r.step);
        s.paid = !!r.paid; s.signed = !!r.signed;
        if (r.book && typeof r.book === 'object') s.book = r.book;
        if (r.asst && typeof r.asst === 'object') for (var id in r.asst) if (/^[a-z-]{1,20}$/.test(id) && (r.asst[id] === 'ok' || r.asst[id] === 'no')) s.asst[id] = r.asst[id];
      }
    } catch (e) {}
    return s;
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function reset() { try { localStorage.removeItem(KEY); } catch (e) {} }
  function facts(s) { var f = {}; for (var k in FACTS) f[k] = (s.facts[k] != null && s.facts[k] !== '') ? s.facts[k] : FACTS[k]; return f; }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function area(id) { for (var i = 0; i < AREAS.length; i++) if (AREAS[i].id === id) return AREAS[i]; return null; }
  var D = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function days(n) { var out = [], d = new Date(); while (out.length < n) { d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) out.push(d); } return out; }
  function ago(n) { var d = new Date(); d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); return d.getDate() + ' ' + M[d.getMonth()] + ' ' + d.getFullYear(); }
  function dstr(d) { return D[d.getDay()] + ' ' + d.getDate() + ' ' + M[d.getMonth()]; }
  return { FACTS: FACTS, SITES: SITES, AREAS: AREAS, CASE: CASE, load: load, save: save, reset: reset, facts: facts, esc: esc, area: area, days: days, ago: ago, dstr: dstr, D: D };
})();
