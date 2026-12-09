/* FAS app: how it works. Four panels a supporter swipes through after signing up (join.js), and again from their
   account (me.js): the card, Points, caps, rewards. Every figure is the app's own: the profile's caps and Points
   (who.js), the quests' proposed values (rewards.js), the caps to wear and the tiers (TOP.fanMember).
   The words follow the tier: a Supporter is told what a Member has. ?look=light · ?at= · ?step=0..3 (for captures) */
(function () {
  'use strict';
  var W = window.FASwho, M = TOP.fanMember, q = new URLSearchParams(location.search), app = document.getElementById('app'), box = document.getElementById('gd');
  var look = q.get('look'); try { look = look || localStorage.getItem('fas-look'); } catch (e) {}
  app.dataset.look = look === 'light' ? 'light' : 'glass';
  function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var keep = (function () { var b = new URLSearchParams(); ['look', 'at'].forEach(function (n) { if (q.has(n)) b.set(n, q.get(n)); }); b = b.toString(); return b ? '?' + b : ''; })();
  var and = function (p) { return keep ? keep + '&' + p : '?' + p; };
  var mem = W.tier > 0, PER = 300, pts = W.pts || 0, lv = 1 + Math.floor(pts / PER), into = pts % PER, caps = W.caps || 0;
  var I = { go: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
            lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5.5" y="10.5" width="13" height="9.5" rx="2.2"/><path d="M8.5 10.5V8a3.5 3.5 0 017 0v2.500"/></svg>' };
  function ring(pc) { var r = 30, c = 2 * Math.PI * r; return '<svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="' + r + '"/><circle class="on" cx="36" cy="36" r="' + r + '" stroke-dasharray="' + (c * pc).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 36 36)"/></svg>'; }
  var price = (String(M.tiers[1][1]).match(/\$\s?\d+/) || [''])[0];

  var P = [
    { h: 'Your card', p: 'Three things sit on it, and each grows in its own way.',
      v: '<div class="gd-card' + (mem ? ' mem' : '') + '"><p class="gd-t"><img src="../assets/fas-crest.png" alt="" width="30" height="30">' + esc(M.tiers[mem ? 1 : 0][0]) + '</p><p class="gd-n">' + esc(W.name) + '</p>' +
           '<div class="gd-2"><span><b>' + caps + '</b>caps</span><span class="gd-r">' + ring(into / PER) + '<b>' + lv + '</b></span></div></div>' +
         '<dl class="gd-dl"><div><dt>Tier</dt><dd>' + (mem ? 'Member, ' + esc(price) + ' a year' : 'Supporter, at no charge') + '</dd></div>' +
           '<div><dt>Caps</dt><dd>One for every match you attend, home or away</dd></div><div><dt>Level</dt><dd>For taking part in the app</dd></div></dl>' },
    { h: 'Earn Points', p: 'Taking part earns Points, from home or at the ground. Every ' + PER + ' Points is a level.',
      v: '<ul class="gd-q"><li><span><b>Predict the score</b><small>Before kick-off</small></span><em>+25</em></li>' +
           '<li><span><b>Get the score right</b><small>Added at full time</small></span><em>+100</em></li>' +
           '<li><span><b>Follow a team</b><small>Five teams at most</small></span><em>+20</em></li>' +
           '<li><span><b>Turn match alerts on</b><small>For a team you follow</small></span><em>+15</em></li></ul>' +
         '<a class="gd-a" href="rewards.html' + and('tab=quests') + '">All nine ways' + I.go + '</a>' },
    { h: 'Earn caps', p: 'Check in at the ground on matchday. Every match you attend, home or away, is a cap.',
      v: '<ul class="gd-q"><li><span><b>Check in at the ground</b><small>From two hours before kick-off</small></span><em>+100<u>and a cap</u></em></li></ul>' +
         (mem ? '<ul class="gd-caps">' + M.caps.map(function (x) { return '<li><span><img src="../assets/app/cap-' + x[0] + '.png" alt="The ' + x[0] + '-cap edition"></span><b>' + x[0] + ' caps</b></li>'; }).join('') + '</ul><p class="gd-s">A cap to wear at ' + M.caps.map(function (x) { return x[0]; }).join(', ').replace(/, (\d+)$/, ' and $1') + ' caps.</p>'
           : '<div class="gd-ten" role="img" aria-label="' + caps + ' of 10 caps">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (k) { return '<i' + (k <= caps ? ' class="on"' : '') + '></i>'; }).join('') + '</div><p class="gd-s">Reach 10 caps in a year and the next 12 months as a Member are at no charge. Members also get a cap to wear at 5, 25 and 50 caps.</p>') },
    { h: mem ? 'Use your rewards' : 'Rewards', p: mem ? 'Each level unlocks a reward. Open it and press Use now.' : 'Each level unlocks a reward. Rewards are for Members; yours are kept until you join.',
      v: '<div class="gd-g"><div class="gd-tile sky"><img src="../assets/fas-crest.png" alt="FAS" width="34" height="34"><b>10% off one ticket</b><span>One ticket to one home match</span><i>' + (mem ? 'Level 3' : I.lock + 'Members only') + '</i></div>' +
           '<div class="gd-tile"><img src="../assets/fas-crest.png" alt="FAS" width="34" height="34"><b>Bring a friend: two tickets for one</b><span>One home match</span><i>' + (mem ? 'Level 5' : I.lock + 'Members only') + '</i></div></div>' +
         '<a class="gd-a" href="rewards.html' + and('tab=coupons') + '">See every reward' + I.go + '</a>' +
         (mem ? '' : '<a class="gd-j" href="join.html' + and('tier=1') + '">Become a Member' + I.go + '</a>') }
  ];
  var N = P.length;
  box.innerHTML = '<header class="gd-top"><ol class="gd-d" aria-hidden="true">' + P.map(function () { return '<li></li>'; }).join('') + '</ol><a class="gd-x" href="index.html' + esc(keep) + '">Skip</a></header>' +
    '<div class="gd-row" id="gdr" tabindex="0" aria-label="How it works, ' + N + ' parts">' + P.map(function (s, i) {
      return '<section class="gd-p" aria-label="' + (i + 1) + ' of ' + N + '"><p class="gd-k">' + (i + 1) + ' of ' + N + '</p><h1>' + esc(s.h) + '</h1><p class="gd-l">' + esc(s.p) + '</p>' + s.v + '</section>'; }).join('') + '</div>' +
    '<div class="gd-f"><button class="gd-btn" id="gdn" type="button">Next</button></div>';
  var row = document.getElementById('gdr'), btn = document.getElementById('gdn'), dots = box.querySelectorAll('.gd-d li'), at = -1;
  function cur() { return Math.max(0, Math.min(N - 1, Math.round(row.scrollLeft / row.clientWidth))); }
  function mark() { var i = cur(); if (i === at) return; at = i; [].forEach.call(dots, function (d, k) { d.className = k === i ? 'on' : k < i ? 'did' : ''; }); btn.textContent = i === N - 1 ? 'Go to Home' : 'Next'; }
  row.addEventListener('scroll', mark, { passive: true });
  btn.addEventListener('click', function () { var i = cur(); if (i === N - 1) location.href = 'index.html' + keep; else row.scrollTo({ left: (i + 1) * row.clientWidth, behavior: 'smooth' }); });
  var s0 = Math.max(0, Math.min(N - 1, +q.get('step') || 0)); if (s0) row.scrollTo({ left: s0 * row.clientWidth, behavior: 'instant' });
  mark();
})();
