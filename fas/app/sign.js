/* FAS supporters' app: the sign-in sheet (option B, picked). It rises over the screen that asks for it:
   FASsign.open('in' | 'create', the button that asked, what to do once in).
   A demonstration: nothing is checked, kept or sent. "Continue with Google" is for show; FAS has not agreed it.
   The sheet is written once and only shown or hidden, so a field never loses what is typed in it. */
window.FASsign = (function () {
  'use strict';
  var PDPP = (window.TOP && TOP.member && TOP.member.privacy) || 'https://fas.org.sg/wp-content/uploads/2026/09/FAS-Privacy-Policy-caa-9-September-2026.pdf';   // FAS's own policy
  var app = document.getElementById('app'), sheet, dim, opener = null, done = null, cur = 'in';
  function all(s) { return Array.prototype.slice.call(sheet.querySelectorAll(s)); }
  function fd(id, label, type, auto, need, more) {
    var i = '<input class="si-in" id="' + id + '" type="' + type + '" autocomplete="' + auto + '" autocapitalize="' + (id === 'si-name' ? 'words' : 'none') + '" spellcheck="false" data-need="' + need + '"' + (type === 'email' ? ' inputmode="email"' : '') + '>';
    if (type === 'password') i = '<div class="si-pw">' + i + '<button class="si-sh" type="button" aria-controls="' + id + '" aria-pressed="false">Show</button></div>';
    return '<div class="si-fd"><label for="' + id + '">' + label + '</label>' + i + '<p class="si-er" id="' + id + '-er" role="alert" hidden></p></div>' + (more || '');
  }
  function build() {
    dim = document.createElement('div'); dim.className = 'si-dim'; dim.hidden = true;
    sheet = document.createElement('section'); sheet.className = 'si-sheet'; sheet.hidden = true;
    sheet.tabIndex = -1; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-labelledby', 'si-h');
    sheet.innerHTML = '<button class="si-grab" type="button" aria-label="Close"></button><h2 class="si-vh" id="si-h">Sign in</h2>' +
      '<div class="si-seg"><button type="button" data-seg="in">Sign in</button><button type="button" data-seg="create">Create account</button></div>' +
      '<form class="si-f" data-step="in" novalidate>' + fd('si-email', 'Email', 'email', 'email', 'Enter your email') + fd('si-pass', 'Password', 'password', 'current-password', 'Enter your password') +
        '<p class="si-fg"><button class="si-lk" type="button">Forgot your password?</button></p>' +   // for show: leads nowhere yet
        '<button class="si-btn" type="submit">Sign in</button></form>' +
      '<form class="si-f" data-step="create" novalidate hidden>' + fd('si-name', 'Name', 'text', 'name', 'Enter your name') + fd('si-email2', 'Email', 'email', 'email', 'Enter your email') + fd('si-pass2', 'Password', 'password', 'new-password', 'Choose a password') +
        '<label class="si-tk" for="si-terms"><input id="si-terms" type="checkbox" data-need="Tick the box to carry on"><span>I agree to the <button class="si-tl" type="button" data-terms>Terms of use</button> and FAS’s <a class="si-tl" href="' + PDPP + '" target="_blank" rel="noopener">Personal Data Protection Policy</a></span></label><p class="si-er" id="si-terms-er" role="alert" hidden></p>' +
        '<button class="si-btn" type="submit">Create account</button></form>' +
      '<div class="si-terms" hidden><h3>Terms of use</h3><ol><li>Your account</li><li>Tickets, the shop and membership</li><li>Points, levels and coupons</li><li>Matchday games</li><li>Conduct</li><li>Changes to these terms</li></ol>' +
        '<p>[TEXT FAS WILL SUPPLY]</p><button class="si-btn" type="button" data-terms-shut>Back</button></div>' +
      '<div class="si-alt"><p class="si-or">or</p><button class="si-g" type="button"><img src="../assets/brands/google-g.png" alt="">Continue with Google</button></div>';
    app.appendChild(dim); app.appendChild(sheet);

    function line(i) { return document.getElementById(i.id + '-er'); }
    function mark(i, msg) { var p = line(i); i.classList.toggle('si-bad', !!msg); if (msg) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); if (p) { p.hidden = !msg; p.textContent = msg || ''; } }
    all('input[data-need]').forEach(function (i) { i.addEventListener(i.type === 'checkbox' ? 'change' : 'input', function () { mark(i); }); });
    all('form').forEach(function (f) {
      f.addEventListener('submit', function (e) {
        e.preventDefault(); var wrong = null;
        Array.prototype.forEach.call(f.querySelectorAll('input[data-need]'), function (i) {
          var v = i.value.trim(), ok = i.type === 'checkbox' ? i.checked : i.type === 'email' ? /^\S+@\S+\.\S+$/.test(v) : v !== '';
          mark(i, ok ? '' : i.dataset.need); if (!ok) wrong = wrong || i;
        });
        if (wrong) { wrong.focus(); return; }
        var from = (f.querySelector('#si-name') || f.querySelector('input[type=email]')).value;
        finish((from.match(/[a-z]/i) || ['S'])[0].toUpperCase());
      });
    });
    all('.si-sh').forEach(function (b) {
      b.addEventListener('click', function () { var i = document.getElementById(b.getAttribute('aria-controls')), on = i.type === 'password'; i.type = on ? 'text' : 'password'; b.textContent = on ? 'Hide' : 'Show'; b.setAttribute('aria-pressed', on); i.focus(); });
    });
    function terms(on) {   // the terms take the sheet's place; Back returns to the form as it was
      all('form').forEach(function (f) { f.hidden = on || f.dataset.step !== cur; });
      sheet.querySelector('.si-seg').hidden = sheet.querySelector('.si-alt').hidden = on; sheet.querySelector('.si-terms').hidden = !on;
      sheet.scrollTop = 0; (on ? sheet : sheet.querySelector('[data-terms]')).focus({ preventScroll: true });
    }
    sheet.querySelector('[data-terms]').addEventListener('click', function (e) { e.preventDefault(); terms(true); });
    sheet.querySelector('[data-terms-shut]').addEventListener('click', function () { terms(false); });
    all('[data-seg]').forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.seg, true); }); });
    sheet.querySelector('.si-g').addEventListener('click', function () { finish('S'); });
    sheet.querySelector('.si-grab').addEventListener('click', shut); dim.addEventListener('click', shut);
    sheet.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); shut(); } });
    var vv = window.visualViewport;   // the sheet stays above the keyboard
    if (vv) { var fit = function () { sheet.style.setProperty('--kb', Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)) + 'px'); sheet.style.setProperty('--vvh', Math.round(vv.height) + 'px'); }; vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); fit(); }
  }
  function show(step, focus) {
    var a = sheet.querySelector('form[data-step="' + cur + '"] input[type=email]'), b = sheet.querySelector('form[data-step="' + step + '"] input[type=email]');
    if (a !== b && a.value && !b.value) b.value = a.value;   // the email already typed comes along
    cur = step;
    all('form').forEach(function (f) { f.hidden = f.dataset.step !== step; });
    all('[data-seg]').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.seg === step); });
    document.getElementById('si-h').textContent = step === 'create' ? 'Create account' : 'Sign in';
    if (focus) sheet.querySelector('form[data-step="' + step + '"] .si-in').focus();
  }
  function behind(on) { Array.prototype.forEach.call(app.children, function (c) { if (c !== sheet && c !== dim) c.inert = on; }); document.documentElement.classList.toggle('lock', on); }
  function open(step, from, then) {
    if (!sheet) build();
    opener = from || null; done = then || null;
    all('input').forEach(function (i) { if (i.type === 'checkbox') i.checked = false; else if (i.type !== 'email') i.value = ''; });
    sheet.hidden = dim.hidden = false; behind(true); sheet.querySelector('.si-terms').hidden = true; sheet.querySelector('.si-seg').hidden = sheet.querySelector('.si-alt').hidden = false; show(step === 'create' ? 'create' : 'in', false);
    sheet.scrollTop = 0; sheet.focus({ preventScroll: true });
  }
  function shut() { if (!sheet || sheet.hidden) return; sheet.hidden = dim.hidden = true; behind(false); if (opener && document.contains(opener)) opener.focus(); }
  function finish(initial) { var f = done; opener = null; shut(); if (f) f(initial); }
  return { open: open, shut: shut };
})();
