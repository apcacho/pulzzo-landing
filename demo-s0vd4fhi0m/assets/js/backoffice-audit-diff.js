/* v72.5.19: compara valores antes y después para la bitácora. No migra registros viejos. */
(function (root) {
  var SECRET = /ciec|password|passwd|secret|token|apikey|api[_-]?key|verifier|authorization|bearer/i;

  function maskScalar(value) {
    if (value == null || value === '') return value;
    var s = String(value);
    s = s.replace(/\bCIECdemo\d+\b/gi, '••••');
    s = s.replace(/(ciec\s*[^:·]*[:]\s*)([^\s·;,]+)/gi, '$1••••');
    return s;
  }

  function maskAny(value, key) {
    if (value == null || value === '') return value;
    if (key && SECRET.test(String(key))) return '••••';
    if (typeof value === 'number' || typeof value === 'boolean') return value;
    if (Array.isArray(value)) return value.map(function (item) { return maskAny(item); });
    if (typeof value === 'object') {
      var out = {};
      Object.keys(value).forEach(function (k) { out[k] = maskAny(value[k], k); });
      return out;
    }
    return maskScalar(value);
  }

  function equal(a, b) {
    if (a === b) return true;
    if (a == null && b == null) return true;
    try { return JSON.stringify(a) === JSON.stringify(b); } catch (e) { return false; }
  }

  function empty(value) {
    if (value == null) return true;
    if (typeof value === 'object' && !Array.isArray(value) && !Object.keys(value).length) return true;
    if (Array.isArray(value) && !value.length) return true;
    return false;
  }

  function changed(before, after) {
    var beforeObj = before && typeof before === 'object' && !Array.isArray(before) ? before : null;
    var afterObj = after && typeof after === 'object' && !Array.isArray(after) ? after : null;
    var left = {};
    var right = {};
    if (beforeObj || afterObj) {
      var keys = {};
      Object.keys(beforeObj || {}).forEach(function (k) { keys[k] = true; });
      Object.keys(afterObj || {}).forEach(function (k) { keys[k] = true; });
      Object.keys(keys).forEach(function (k) {
        var bv = beforeObj ? beforeObj[k] : undefined;
        var av = afterObj ? afterObj[k] : undefined;
        if (equal(bv, av)) return;
        if (bv !== undefined && bv !== null) left[k] = maskAny(bv, k);
        if (av !== undefined) right[k] = maskAny(av, k);
      });
    } else {
      if (equal(before, after)) return null;
      if (before !== undefined && before !== null) left = maskAny(before);
      if (after !== undefined && after !== null) right = maskAny(after);
    }
    if (empty(left) && empty(right)) return null;
    var pair = {};
    if (!empty(left)) pair.before = left;
    if (!empty(right)) pair.after = right;
    return pair;
  }

  function personalSnapshot(p) {
    p = p || {};
    var a = p.application || {};
    var rec = p.patient || {};
    var addr = a.address || {};
    var recp = a.patientRecipient || {};
    return {
      nombre: rec.fullName || '',
      correo: rec.email || '',
      celular: rec.phone || '',
      curp: rec.curp || '',
      rfc: rec.rfc || '',
      fechaNacimiento: rec.birthDate || '',
      solicitante: a.borrowerName || '',
      beneficiario: recp.patientName || '',
      parentesco: recp.relationship || '',
      detalleParentesco: recp.relationshipDetail || '',
      vivienda: a.housingStatus || '',
      pagoVivienda: a.housingPayment || '',
      calle: addr.street || '',
      numExterior: addr.exteriorNumber || '',
      numInterior: addr.interiorNumber || '',
      colonia: addr.neighborhood || '',
      municipio: addr.municipality || '',
      estado: addr.state || '',
      cp: addr.zip || '',
      tipoIngreso: a.incomeType || rec.incomeType || '',
      ingresoMensual: a.monthlyIncome || rec.incomeMonthly || '',
      pagoComodo: a.comfortableMonthlyPayment || '',
      ocupacion: a.occupation || '',
      empresa: a.company || '',
      antiguedad: a.seniority || '',
      ciecCompartida: a.ciecChoice || '',
      ciec: a.ciecPassword || ''
    };
  }

  function procedureSnapshot(p) {
    var a = (p && p.application) || {};
    var recp = a.patientRecipient || {};
    return {
      paraSolicitante: a.isForApplicant,
      solicitante: a.borrowerName || recp.borrowerName || '',
      beneficiario: a.patientName || recp.patientName || '',
      parentesco: a.patientRelationship || recp.relationship || '',
      especialidad: a.specialty || '',
      procedimientos: Array.isArray(a.procedures) ? a.procedures.slice() : [],
      montoSolicitado: a.requestedAmount != null ? a.requestedAmount : a.amount,
      doctor: a.doctorName || '',
      doctorId: a.doctorId || '',
      cuando: a.when || '',
      costoProcedimientos: a.procedureCost
    };
  }

  function referencesSnapshot(p) {
    var refs = (p && p.references) || [];
    var out = {};
    for (var i = 0; i < refs.length; i++) {
      var n = i + 1;
      var r = refs[i] || {};
      out['referencia' + n + 'Nombre'] = r.fullName || '';
      out['referencia' + n + 'Telefono'] = r.phone || '';
      out['referencia' + n + 'Parentesco'] = r.relationship === 'Otro' ? (r.relationshipOther || 'Otro') : (r.relationship || '');
    }
    return out;
  }

  var api = { maskAny: maskAny, changed: changed, pair: changed, personalSnapshot: personalSnapshot, procedureSnapshot: procedureSnapshot, referencesSnapshot: referencesSnapshot };
  root.PulzzoAuditDiff = api;
  if (typeof globalThis !== 'undefined') globalThis.PulzzoAuditDiff = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : this);
