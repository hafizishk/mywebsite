/* FAS supporters' app: the two example supporters for the demonstration (Hafiz, 8 December).
   Hafiz holds the Supporter tier, the account as it is today; Navin holds the paid Member tier.
   The one in use is kept in fas-acct.who; ?who=hafiz or ?who=navin sets it; a [data-who-switch] control swaps them.
   Loaded first on every screen, so the initial in the round button follows on all of them. */
window.FASwho = (function () {
  'use strict';
  var P = { hafiz: { id: 'hafiz', name: 'Hafiz', first: 'Hafiz', email: 'hafiz@example.com', initial: 'H', tier: 0 },
            navin: { id: 'navin', name: 'Navin Nambiar', first: 'Navin', email: 'navin.nambiar@example.com', initial: 'N', tier: 1 } };
  function read() { try { var a = JSON.parse(localStorage.getItem('fas-acct')); return a && typeof a === 'object' ? a : {}; } catch (e) { return {}; } }
  function keep(id) { var a = read(); a.who = id; a.initial = P[id].initial; try { localStorage.setItem('fas-acct', JSON.stringify(a)); } catch (e) {} }
  var a = read(), q = new URLSearchParams(location.search).get('who');
  var id = P[q] ? q : P[a.who] ? a.who : 'navin';
  if (a.who !== id || a.initial !== P[id].initial) keep(id);
  var w = P[id]; w.other = P[id === 'navin' ? 'hafiz' : 'navin'];
  w.swap = function () { keep(w.other.id); var u = new URL(location.href); u.searchParams.delete('who'); location.replace(u.href); };
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-who-switch]')) { e.preventDefault(); w.swap(); } });
  document.addEventListener('DOMContentLoaded', function () {
    [].forEach.call(document.querySelectorAll('[data-who-email]'), function (el) { el.textContent = w.email; });
    [].forEach.call(document.querySelectorAll('[data-who-other]'), function (el) { el.textContent = w.other.name; });
  });
  return w;
})();
