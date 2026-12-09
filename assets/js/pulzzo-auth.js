/* Contraseñas y códigos de verificación de las páginas públicas (doctor y paciente).
 * Todo ocurre en este navegador: no hay servidor, correo ni SMS.
 * - La contraseña nunca se guarda: solo un hash SHA-256 con sal aleatoria por cuenta.
 * - El código de verificación es aleatorio de 6 dígitos, vale 10 minutos y permite 5 intentos.
 *   Solo se guarda su hash; como no se envía por correo ni SMS, se muestra en pantalla como código de prueba. */
(function (root, factory) {
  var api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.PulzzoAuth = api;
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
  'use strict';
  var MIN_PASSWORD = 8, CODE_TTL_MS = 10 * 60 * 1000, MAX_ATTEMPTS = 5, ALGO = 'SHA-256';
  var BAD_LOGIN = 'Correo/celular o contraseña incorrectos';

  function cryptoObj() { return root.crypto || null; }
  function available() { var c = cryptoObj(); return !!(c && c.subtle && c.getRandomValues); }
  function toHex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function randomHex(bytes) { var a = new Uint8Array(bytes); cryptoObj().getRandomValues(a); return toHex(a); }
  function utf8(s) { return new TextEncoder().encode(String(s)); }
  function normEmail(v) { return String(v || '').trim().toLowerCase(); }
  function normPhone(v) { return String(v || '').replace(/\D/g, ''); }
  function parse(raw) { try { return raw ? JSON.parse(raw) : null; } catch (e) { return null; } }
  function sameText(a, b) { a = String(a); b = String(b); if (a.length !== b.length) return false; var d = 0; for (var i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }

  /* ---------- Contraseña ---------- */
  function passwordProblem(password) {
    if (!password) return 'Escribe tu contraseña.';
    if (String(password).length < MIN_PASSWORD) return 'La contraseña debe tener mínimo ' + MIN_PASSWORD + ' caracteres.';
    return '';
  }
  function hashWithSalt(password, saltHex) {
    var salt = new Uint8Array((saltHex.match(/../g) || []).map(function (h) { return parseInt(h, 16); }));
    var pw = utf8(password), joined = new Uint8Array(salt.length + pw.length);
    joined.set(salt, 0); joined.set(pw, salt.length);
    return cryptoObj().subtle.digest(ALGO, joined).then(toHex);
  }
  function createCredential(password, who) {
    var problem = passwordProblem(password);
    if (problem) return Promise.reject(new Error(problem));
    var salt = randomHex(16);
    return hashWithSalt(password, salt).then(function (hash) {
      who = who || {};
      return { v: 1, algo: ALGO, salt: salt, hash: hash, email: normEmail(who.email), phone: normPhone(who.phone), createdAt: new Date().toISOString() };
    });
  }
  function checkPassword(password, cred) {
    if (!cred || typeof cred.salt !== 'string' || typeof cred.hash !== 'string' || !password) return Promise.resolve(false);
    return hashWithSalt(password, cred.salt).then(function (h) { return sameText(h, cred.hash); });
  }
  function credentialMatches(cred, identity, isEmail) {
    if (!cred) return false;
    return isEmail ? (!!cred.email && cred.email === normEmail(identity)) : (!!cred.phone && cred.phone === normPhone(identity));
  }

  /* ---------- Código de verificación ---------- */
  function randomCode() {
    var limit = Math.floor(4294967296 / 1000000) * 1000000, a = new Uint32Array(1);
    do { cryptoObj().getRandomValues(a); } while (a[0] >= limit);
    return ('000000' + (a[0] % 1000000)).slice(-6);
  }
  function issueCode(store, key, who, now, session) {
    now = now == null ? Date.now() : now;
    var code = randomCode(), salt = randomHex(16);
    return hashWithSalt(code, salt).then(function (hash) {
      var rec = { v: 1, id: normEmail(who), salt: salt, hash: hash, issuedAt: now, expiresAt: now + CODE_TTL_MS, attempts: 0, max: MAX_ATTEMPTS };
      store.setItem(key, JSON.stringify(rec));
      if (session) { try { session.setItem(key + ':hint', code); } catch (e) {} }
      return { code: code, expiresAt: rec.expiresAt };
    });
  }
  function codeStatus(store, key, who, now) {
    now = now == null ? Date.now() : now;
    var rec = parse(store.getItem(key));
    if (!rec || rec.id !== normEmail(who) || !rec.hash) return { state: 'none' };
    if (rec.attempts >= rec.max) return { state: 'locked', attemptsLeft: 0, msLeft: Math.max(0, rec.expiresAt - now) };
    if (now > rec.expiresAt) return { state: 'expired', attemptsLeft: rec.max - rec.attempts, msLeft: 0 };
    return { state: 'active', attemptsLeft: rec.max - rec.attempts, msLeft: rec.expiresAt - now };
  }
  function checkCode(store, key, who, input, now) {
    now = now == null ? Date.now() : now;
    var rec = parse(store.getItem(key));
    if (!rec || rec.id !== normEmail(who) || !rec.hash) return Promise.resolve({ ok: false, reason: 'missing' });
    if (rec.attempts >= rec.max) return Promise.resolve({ ok: false, reason: 'locked', attemptsLeft: 0 });
    if (now > rec.expiresAt) return Promise.resolve({ ok: false, reason: 'expired' });
    var digits = String(input || '');
    if (!/^\d{6}$/.test(digits)) return Promise.resolve({ ok: false, reason: 'format' });
    return hashWithSalt(digits, rec.salt).then(function (h) {
      if (sameText(h, rec.hash)) { store.removeItem(key); return { ok: true }; }
      rec.attempts += 1; store.setItem(key, JSON.stringify(rec));
      var left = rec.max - rec.attempts;
      return left <= 0 ? { ok: false, reason: 'locked', attemptsLeft: 0 } : { ok: false, reason: 'wrong', attemptsLeft: left };
    });
  }
  function clock(ms) { var s = Math.max(0, Math.ceil(ms / 1000)); return ('0' + Math.floor(s / 60)).slice(-2) + ':' + ('0' + (s % 60)).slice(-2); }

  /* ---------- Pantalla de verificación (solo navegador) ---------- */
  function mountVerification(opts) {
    var doc = root.document, store = root.localStorage, session = root.sessionStorage;
    var code = doc.getElementById('code'), btn = doc.getElementById('verify-btn'), msg = doc.getElementById('message'),
        resend = doc.getElementById('resend'), copy = doc.getElementById('verify-copy'), form = doc.getElementById('verify-form');
    var who = opts.who();
    function say(kind, text) { msg.className = 'toast ' + kind; msg.textContent = text; }
    var box = doc.createElement('div');
    box.id = 'test-code-box'; box.setAttribute('role', 'status');
    box.style.cssText = 'margin:0 0 16px;padding:10px 14px;border:1px dashed #CBD5E1;border-radius:12px;background:#F8FAFC;color:#475569;font-size:13px;line-height:1.5;';
    box.innerHTML = '<span id="test-code-text"></span> <span id="test-code-timer" style="display:block;font-size:12px;color:#64748B"></span>';
    form.parentNode.insertBefore(box, form);
    var text = doc.getElementById('test-code-text'), timer = doc.getElementById('test-code-timer');
    if (opts.copyText) copy.textContent = opts.copyText;
    resend.textContent = 'Enviar nuevo código';
    resend.disabled = false;

    function showHint(state) {
      var hint = session.getItem(opts.codeKey + ':hint');
      if (state === 'active' && hint) { text.innerHTML = 'Código de prueba: <strong style="font-weight:600;letter-spacing:.12em;color:#07142F">' + hint + '</strong>'; }
      else if (state === 'active') { text.textContent = 'Este código se mostró en otra pestaña. Envía uno nuevo para verlo aquí.'; }
      else { text.textContent = 'Envía un nuevo código para continuar.'; }
    }
    function tick() {
      var s = codeStatus(store, opts.codeKey, who);
      if (s.state === 'active') timer.textContent = 'Vence en ' + clock(s.msLeft);
      else if (s.state === 'expired') { timer.textContent = 'El código venció.'; showHint('expired'); }
      else if (s.state === 'locked') { timer.textContent = 'Se agotaron los intentos.'; showHint('locked'); }
      else timer.textContent = '';
    }
    function issue(note) {
      return issueCode(store, opts.codeKey, who, Date.now(), session).then(function () {
        code.value = ''; btn.disabled = true; showHint('active'); tick();
        if (note) say('ok', note);
      });
    }
    if (!who) {
      text.textContent = 'No encontramos un registro en este navegador.';
      say('err', opts.noAccountMessage);
      code.disabled = true; btn.disabled = true; resend.disabled = true;
      return Promise.resolve();
    }
    if (!available()) {
      say('err', 'Tu navegador no permite generar el código de forma segura. Abre la página en un navegador actualizado.');
      code.disabled = true; btn.disabled = true; resend.disabled = true;
      return Promise.resolve();
    }
    code.addEventListener('input', function () { code.value = code.value.replace(/\D/g, '').slice(0, 6); btn.disabled = code.value.length !== 6; });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (code.value.length !== 6 || btn.dataset.busy === '1') return;
      btn.dataset.busy = '1';
      checkCode(store, opts.codeKey, who, code.value).then(function (r) {
        btn.dataset.busy = '';
        if (r.ok) {
          try { session.removeItem(opts.codeKey + ':hint'); } catch (e2) {}
          say('ok', opts.successMessage); btn.disabled = true; code.disabled = true;
          opts.onVerified();
          return;
        }
        if (r.reason === 'wrong') say('err', 'Código incorrecto. Te ' + (r.attemptsLeft === 1 ? 'queda 1 intento' : 'quedan ' + r.attemptsLeft + ' intentos') + '.');
        else if (r.reason === 'expired') say('err', 'El código venció. Envía uno nuevo para continuar.');
        else if (r.reason === 'locked') say('err', 'Demasiados intentos. Envía un nuevo código para intentarlo de nuevo.');
        else if (r.reason === 'missing') say('err', 'No hay un código activo. Envía uno nuevo para continuar.');
        else say('err', 'Escribe los 6 dígitos del código.');
        tick();
        code.value = ''; btn.disabled = true;
        if (r.reason === 'locked' || r.reason === 'expired' || r.reason === 'missing') resend.focus(); else code.focus();
      });
    });
    resend.addEventListener('click', function () { issue('Generamos un nuevo código. Vale 10 minutos y tienes 5 intentos.'); });
    setInterval(tick, 1000);
    var s = codeStatus(store, opts.codeKey, who);
    if (s.state === 'none') return issue('');
    showHint(s.state); tick();
    if (s.state === 'expired') say('err', 'El código venció. Envía uno nuevo para continuar.');
    if (s.state === 'locked') say('err', 'Demasiados intentos. Envía un nuevo código para intentarlo de nuevo.');
    return Promise.resolve();
  }

  /* ---------- Crear contraseña para cuentas anteriores (solo navegador) ---------- */
  function enterCreateMode(form, identityInput, passwordInput, button, messageEl) {
    var doc = root.document, field = passwordInput.closest('.field'), label = field.querySelector('label');
    identityInput.readOnly = true;
    label.textContent = 'Crea tu contraseña';
    passwordInput.value = ''; passwordInput.placeholder = 'Mínimo ' + MIN_PASSWORD + ' caracteres'; passwordInput.autocomplete = 'new-password';
    var field2 = field.cloneNode(true), input2 = field2.querySelector('input');
    input2.id = 'password_confirm'; input2.name = 'password_confirm'; input2.value = ''; input2.placeholder = 'Repite tu contraseña';
    field2.querySelector('label').setAttribute('for', 'password_confirm'); field2.querySelector('label').textContent = 'Confirma tu contraseña';
    field.parentNode.insertBefore(field2, field.nextSibling);
    button.textContent = 'Guardar contraseña y continuar';
    messageEl.style.color = '#475569';
    messageEl.textContent = 'Tu cuenta se creó antes de que pidiéramos contraseña. Crea una para continuar.';
    passwordInput.focus();
    return input2;
  }

  return {
    MIN_PASSWORD: MIN_PASSWORD, CODE_TTL_MS: CODE_TTL_MS, MAX_ATTEMPTS: MAX_ATTEMPTS, BAD_LOGIN: BAD_LOGIN,
    available: available, passwordProblem: passwordProblem, createCredential: createCredential, checkPassword: checkPassword,
    credentialMatches: credentialMatches, randomCode: randomCode, issueCode: issueCode, codeStatus: codeStatus, checkCode: checkCode,
    mountVerification: mountVerification, enterCreateMode: enterCreateMode
  };
});
