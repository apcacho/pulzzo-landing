/* Varias cuentas de paciente en un mismo navegador.
 * La cuenta activa sigue en las mismas llaves de siempre (las que leen la verificación, la solicitud y el portal).
 * Las demás se guardan completas en «pulzzo_patient_accounts_v1» y se activan al iniciar sesión.
 * Todo es local en este navegador: no hay servidor ni autenticación real. */
(function (root) {
  'use strict';
  var REG = 'pulzzo_patient_accounts_v1';
  var KEYS = [
    'pulzzo_patient',
    'pulzzo_verified',
    'pulzzo_patient_auth_v1',
    'pulzzo_patient_code_v1',
    'pulzzo_application',
    'pulzzo_register_backend_payload',
    'pulzzo_verification_backend_payload',
    'pulzzo_backend_payload'
  ];
  var ls = root.localStorage;

  function parse(raw) { try { return raw ? JSON.parse(raw) : null; } catch (e) { return null; } }
  function plain(o) { return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; }
  function normEmail(v) { return String(v || '').trim().toLowerCase(); }
  function normPhone(v) { return String(v || '').replace(/\D/g, ''); }
  function readRegistry() { return plain(parse(ls.getItem(REG))); }
  function writeRegistry(reg) { ls.setItem(REG, JSON.stringify(reg)); }

  function identityOfSnapshot(snap) {
    var p = plain(parse(snap.pulzzo_patient));
    var c = plain(parse(snap.pulzzo_patient_auth_v1));
    return {
      email: normEmail(p.correo || p.email || c.email),
      phone: normPhone(p.celular || p.phone || c.phone)
    };
  }
  function activeSnapshot() {
    var snap = {};
    KEYS.forEach(function (k) { var v = ls.getItem(k); if (v !== null) snap[k] = v; });
    return snap;
  }
  function hasActive() { return !!(ls.getItem('pulzzo_patient') || ls.getItem('pulzzo_patient_auth_v1')); }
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

  /* ¿Ya existe un paciente (activo o guardado) con este correo o celular? */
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
      writeRegistry(reg);
      clearActive();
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
      writeRegistry(reg);
      clearActive();
      Object.keys(target).forEach(function (k) { if (KEYS.indexOf(k) >= 0) ls.setItem(k, target[k]); });
      return true;
    } catch (err) {
      try { restoreActive(current || {}); ls.setItem(REG, before); } catch (e2) {}
      return false;
    }
  }

  root.PulzzoPatientAccounts = { exists: exists, stashActive: stashActive, find: find, activate: activate, KEYS: KEYS.slice() };
})(window);
