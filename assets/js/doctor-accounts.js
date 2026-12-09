/* Varias cuentas de doctor en un mismo navegador.
 * La cuenta activa sigue en las mismas llaves de siempre (las que lee el perfil médico).
 * Las demás se guardan completas en «pulzzo_doctor_accounts_v1» y se activan al iniciar sesión.
 * Todo es local en este navegador: no hay servidor ni autenticación real. */
(function (root) {
  'use strict';
  var REG = 'pulzzo_doctor_accounts_v1';
  var KEYS = [
    'pulzzo_doctor',
    'pulzzo_doctor_verified',
    'pulzzo_doctor_verification',
    'pulzzo_doctor_auth_v1',
    'pulzzoDoctorOnboardingCleanV3',
    'pulzzoDoctorOnboardingCleanV3Status',
    'pulzzoDoctorAccountType',
    'pulzzoDoctorSpecialties'
  ];
  var ls = root.localStorage;

  function parse(raw) { try { return raw ? JSON.parse(raw) : null; } catch (e) { return null; } }
  function plain(o) { return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; }
  function normEmail(v) { return String(v || '').trim().toLowerCase(); }
  function normPhone(v) { return String(v || '').replace(/\D/g, ''); }
  function readRegistry() { return plain(parse(ls.getItem(REG))); }
  function writeRegistry(reg) { ls.setItem(REG, JSON.stringify(reg)); }

  function identityOfSnapshot(snap) {
    var d = plain(parse(snap.pulzzo_doctor));
    var p = plain(parse(snap.pulzzoDoctorOnboardingCleanV3));
    var prof = plain(p.profile), contact = plain(p.contact);
    return {
      email: normEmail(d.correo || prof.email),
      phone: normPhone(d.celular || contact.registered)
    };
  }
  function activeSnapshot() {
    var snap = {};
    KEYS.forEach(function (k) { var v = ls.getItem(k); if (v !== null) snap[k] = v; });
    return snap;
  }
  function hasActive() { return Object.keys(activeSnapshot()).length > 0 && !!(ls.getItem('pulzzo_doctor') || ls.getItem('pulzzoDoctorOnboardingCleanV3')); }
  function clearActive() { KEYS.forEach(function (k) { ls.removeItem(k); }); }
  function restoreActive(snap) { clearActive(); Object.keys(snap).forEach(function (k) { ls.setItem(k, snap[k]); }); }
  function matches(id, email, phone) {
    return (!!email && id.email === email) || (!!phone && id.phone === phone);
  }
  function registryKeyFor(id, reg) {
    var base = id.email || id.phone || 'sin-identificar';
    var key = base, n = 2;
    while (reg[key]) { key = base + '#' + n++; }
    return key;
  }

  /* ¿Ya existe un doctor (activo o guardado) con este correo o celular? */
  function exists(email, phone) {
    var e = normEmail(email), p = normPhone(phone);
    if (hasActive() && matches(identityOfSnapshot(activeSnapshot()), e, p)) return true;
    var reg = readRegistry();
    return Object.keys(reg).some(function (k) { return matches(identityOfSnapshot(plain(reg[k])), e, p); });
  }

  /* Guarda la cuenta activa en el registro y deja libres las llaves para una cuenta nueva. */
  function stashActive() {
    if (!hasActive()) return true;
    var snap = activeSnapshot(), reg = readRegistry(), before = JSON.stringify(reg);
    reg[registryKeyFor(identityOfSnapshot(snap), reg)] = snap;
    try {
      clearActive();
      writeRegistry(reg);
      return true;
    } catch (err) {
      try { restoreActive(snap); ls.setItem(REG, before); } catch (e2) {}
      return false;
    }
  }

  /* Busca una cuenta por correo o celular, sin cambiar nada.
   * Devuelve { where: 'active' | llave del registro, snap: llaves de esa cuenta } o null. */
  function find(identity, isEmail) {
    var e = isEmail ? normEmail(identity) : '', p = isEmail ? '' : normPhone(identity);
    if (!e && !p) return null;
    if (hasActive()) {
      var cur = activeSnapshot();
      if (matches(identityOfSnapshot(cur), e, p)) return { where: 'active', snap: cur };
    }
    var reg = readRegistry(), found = null;
    Object.keys(reg).some(function (k) {
      if (matches(identityOfSnapshot(plain(reg[k])), e, p)) { found = { where: k, snap: plain(reg[k]) }; return true; }
      return false;
    });
    return found;
  }

  /* Vuelve activa la cuenta encontrada por find(); la que estaba activa pasa al registro. */
  function activate(where) {
    if (where === 'active') return true;
    var reg = readRegistry();
    if (!reg[where]) return false;
    var target = plain(reg[where]), current = hasActive() ? activeSnapshot() : null, before = JSON.stringify(reg);
    delete reg[where];
    if (current) reg[registryKeyFor(identityOfSnapshot(current), reg)] = current;
    try {
      clearActive();
      writeRegistry(reg);
      Object.keys(target).forEach(function (k) { if (KEYS.indexOf(k) >= 0) ls.setItem(k, target[k]); });
      return true;
    } catch (err) {
      try { restoreActive(current || {}); ls.setItem(REG, before); } catch (e2) {}
      return false;
    }
  }

  /* Inicio de sesión: si el correo o celular es de una cuenta guardada, la vuelve la activa.
   * Devuelve true si la cuenta activa (la que ya estaba o la que se activó) coincide. */
  function switchTo(identity, isEmail) {
    var hit = find(identity, isEmail);
    return !!hit && activate(hit.where);
  }

  root.PulzzoDoctorAccounts = { exists: exists, stashActive: stashActive, find: find, activate: activate, switchTo: switchTo, KEYS: KEYS.slice() };
})(window);
