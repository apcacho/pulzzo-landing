/* Adaptador local demo → backend. APAGADO por omisión.
 * Se prende solo en local con ?api=local o localStorage pulzzo.backend.api=local.
 * En github.io nunca se prende, aunque alguien ponga el flag o el query.
 * Con el flag apagado, el ciclo de la demo no cambia.
 */
(function (global) {
  var STORAGE_FLAG = 'pulzzo.backend.api';
  var STORAGE_URL = 'pulzzo.backend.url';
  var STORAGE_ACTOR = 'pulzzo.backend.actor';
  var STORAGE_LINKS = 'pulzzo.backend.links';
  var DEFAULT_URL = 'http://127.0.0.1:3000';

  function search() {
    try { return String((global.location && global.location.search) || ''); } catch (e) { return ''; }
  }

  function queryParam(name) {
    var raw = search().replace(/^\?/, '');
    if (!raw) return null;
    var parts = raw.split('&');
    for (var i = 0; i < parts.length; i++) {
      var eq = parts[i].indexOf('=');
      var key = eq === -1 ? parts[i] : parts[i].slice(0, eq);
      var val = eq === -1 ? '' : parts[i].slice(eq + 1);
      try { key = decodeURIComponent(key); val = decodeURIComponent(val); } catch (e) { /* keep raw */ }
      if (key === name) return val;
    }
    return null;
  }

  function hostname() {
    try { return String((global.location && global.location.hostname) || ''); } catch (e) { return ''; }
  }
  function onPublishedPages() {
    return /\.github\.io$/i.test(hostname());
  }
  function enabled() {
    try {
      if (onPublishedPages()) return false;
      var api = queryParam('api');
      if (api === 'off' || api === 'demo') return false;
      if (api === 'local') return true;
      if (global.localStorage && global.localStorage.getItem(STORAGE_FLAG) === 'local') return true;
    } catch (e) { /* apagado */ }
    return false;
  }

  function baseUrl() {
    try {
      var fromQuery = queryParam('apiBase');
      if (fromQuery) return String(fromQuery).replace(/\/$/, '');
      if (global.localStorage) {
        var stored = global.localStorage.getItem(STORAGE_URL);
        if (stored) return String(stored).replace(/\/$/, '');
      }
    } catch (e) { /* default */ }
    return DEFAULT_URL;
  }

  function actorHeader() {
    try {
      var raw = global.localStorage && global.localStorage.getItem(STORAGE_ACTOR);
      if (raw) return raw;
    } catch (e) { /* default admin local */ }
    return JSON.stringify({ id: 'admin', roles: ['admin'] });
  }

  function loadLinks() {
    try { return JSON.parse(global.localStorage.getItem(STORAGE_LINKS) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveLinks(map) {
    try { global.localStorage.setItem(STORAGE_LINKS, JSON.stringify(map)); } catch (e) { /* ignore */ }
  }

  function request(method, path, body, extraHeaders) {
    var xhr = new XMLHttpRequest();
    xhr.open(method, baseUrl() + path, false);
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.setRequestHeader('x-pulzzo-actor', actorHeader());
    if (extraHeaders) {
      Object.keys(extraHeaders).forEach(function (k) { xhr.setRequestHeader(k, extraHeaders[k]); });
    }
    xhr.send(body == null ? null : JSON.stringify(body));
    var parsed = null;
    try { parsed = xhr.responseText ? JSON.parse(xhr.responseText) : null; } catch (e) { parsed = { raw: xhr.responseText }; }
    return { status: xhr.status, body: parsed };
  }

  var client = {
    createPatient: function (body) { return request('POST', '/patients', body); },
    createSolicitud: function (body) { return request('POST', '/solicitudes', body); },
    createOffer: function (body) { return request('POST', '/ofertas', body); },
    acceptOffer: function (id) { return request('POST', '/ofertas/' + encodeURIComponent(id) + '/aceptar', {}); },
    disburse: function (body) { return request('POST', '/dispersiones', body); },
    pay: function (creditId, body) { return request('POST', '/creditos/' + encodeURIComponent(creditId) + '/pagos', body); },
    reconcile: function (paymentId) { return request('POST', '/pagos/' + encodeURIComponent(paymentId) + '/conciliar', {}); }
  };

  function toastSafe(msg) {
    if (typeof global.toast === 'function') global.toast(msg);
  }

  function wrap(name, afterOriginal, beforeOriginal) {
    var orig = global[name];
    if (typeof orig !== 'function' || orig.__pulzzoBackendWrap) return false;
    var wrapped = function () {
      var args = arguments;
      if (typeof beforeOriginal === 'function') {
        var gate = beforeOriginal.call(this, args, orig);
        if (gate && gate.skip) return gate.result;
      }
      var result = orig.apply(this, args);
      if (result !== false && typeof afterOriginal === 'function') {
        try { afterOriginal.call(this, args, result); } catch (e) { toastSafe('Backend local: ' + (e && e.message ? e.message : 'no se pudo sincronizar')); }
      }
      return result;
    };
    wrapped.__pulzzoBackendWrap = true;
    wrapped.__pulzzoBackendOriginal = orig;
    global[name] = wrapped;
    return true;
  }

  function ymd(value) {
    var s = String(value || '').slice(0, 10);
    return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : new Date().toISOString().slice(0, 10);
  }

  function ensurePatient(p) {
    var links = loadLinks();
    var slot = links[p.id] || {};
    if (slot.patientId) return slot;
    var created = client.createPatient({ fullName: p.name || p.fullName || p.id, email: p.email, phone: p.phone });
    if (created.status >= 400) throw new Error((created.body && created.body.error) || 'no se pudo crear el paciente');
    slot.patientId = created.body.id;
    links[p.id] = slot;
    saveLinks(links);
    return slot;
  }

  function install() {
    if (global.__pulzzoBackendInstalled) return;
    wrap('commitOfferChange', function (args) {
      var candidate = args[0];
      if (!candidate || !candidate.offer) return;
      var slot = ensurePatient(candidate);
      if (!slot.solicitudId) {
        var amount = Number(candidate.offer.amount || candidate.application && candidate.application.requestedAmount || 0);
        var term = Number(candidate.offer.termMonths || candidate.application && candidate.application.termMonths || 12);
        var sol = client.createSolicitud({ patientId: slot.patientId, amount: amount || 1, termMonths: term || 12 });
        if (sol.status >= 400) throw new Error((sol.body && sol.body.error) || 'no se pudo crear la solicitud');
        slot.solicitudId = sol.body.id;
      }
      if (!slot.offerId && candidate.offer.amount) {
        var offer = client.createOffer({
          solicitudId: slot.solicitudId,
          base: candidate.offer.base === 'outstanding_balance' || candidate.offer.interestBase === 'outstanding_balance' ? 'outstanding_balance' : 'global',
          frequency: candidate.offer.frequency === 'biweekly' || candidate.offer.paymentFrequency === 'biweekly' ? 'biweekly' : 'monthly',
          paymentDayOption: String(candidate.offer.paymentDayOption || candidate.offer.day || '15'),
          annual: Number(candidate.offer.annual || candidate.offer.annualRate || 0.28),
          amount: Number(candidate.offer.amount),
          termMonths: Number(candidate.offer.termMonths || 12),
          dispersionDate: ymd(candidate.offer.dispersionDate || candidate.application && candidate.application.requestedDisbursementDate)
        });
        if (offer.status >= 400) throw new Error((offer.body && offer.body.error) || 'no se pudo guardar la oferta');
        slot.offerId = offer.body.id;
      }
      var links = loadLinks();
      links[candidate.id] = slot;
      saveLinks(links);
    });

    wrap('markOffer', function (args, result) {
      if (args[1] !== 'aceptada' || result === false) return;
      var id = args[0];
      var links = loadLinks();
      var slot = links[id];
      if (!slot || !slot.offerId || slot.accepted) return;
      var acc = client.acceptOffer(slot.offerId);
      if (acc.status >= 400) throw new Error((acc.body && acc.body.error) || 'no se pudo aceptar la oferta');
      slot.accepted = true;
      if (acc.body && acc.body.creditId) slot.creditId = acc.body.creditId;
      links[id] = slot;
      saveLinks(links);
    });

    wrap('contractSaveSignedDocument', function (args, result) {
      if (result === false) return;
      var p = typeof global.contractSelectedPatient === 'function' ? global.contractSelectedPatient() : null;
      if (!p) return;
      var links = loadLinks();
      var slot = links[p.id];
      if (!slot || !slot.offerId || slot.accepted) return;
      var acc = client.acceptOffer(slot.offerId);
      if (acc.status >= 400) throw new Error((acc.body && acc.body.error) || 'no se pudo firmar en el backend');
      slot.accepted = true;
      links[p.id] = slot;
      saveLinks(links);
    });

    wrap('dispersionMarkDispersed', function (args, result) {
      if (result === false) return;
      var p = (typeof global.selectedPatientId !== 'undefined' && global.db && global.db.patients)
        ? global.db.patients.find(function (x) { return x.id === global.selectedPatientId; })
        : null;
      if (!p) return;
      var links = loadLinks();
      var slot = links[p.id] || {};
      if (!slot.offerId || slot.creditId) return;
      var amount = Number((p.offer && p.offer.amount) || (p.application && p.application.requestedAmount) || 0);
      var date = ymd(p.application && (p.application.disbursementDate || p.application.dispersionDate));
      var reference = String((p.application && (p.application.disbursementReference || p.application.dispersionReference)) || 'DEMO-' + p.id);
      var dis = client.disburse({ offerId: slot.offerId, occurredOn: date, amount: amount || 1, bankReference: reference });
      if (dis.status >= 400) throw new Error((dis.body && dis.body.error) || 'no se pudo registrar la dispersión');
      slot.creditId = dis.body.creditId;
      links[p.id] = slot;
      saveLinks(links);
    });

    wrap('dispersionApplyPayment', function (args, result) {
      if (result === false) return;
      var input = args[0] || {};
      var creditLocalId = input.creditId || input.id;
      if (!creditLocalId) return;
      var links = loadLinks();
      var slot = links[creditLocalId];
      if (!slot || !slot.creditId) return;
      var kind = 'ordinario';
      if (input.type === 'advance' || input.type === 'anticipo') kind = 'anticipo';
      if (input.type === 'reduce_cuota' || input.target === 'reduce_cuota') kind = 'reduce_cuota';
      if (input.type === 'reduce_plazo' || input.target === 'reduce_plazo') kind = 'reduce_plazo';
      var pay = client.pay(slot.creditId, {
        kind: kind,
        occurredOn: ymd(input.date),
        amount: Number(input.amount || 0),
        bankReference: String(input.reference || 'DEMO-PAGO')
      });
      if (pay.status >= 400) throw new Error((pay.body && pay.body.error) || 'no se pudo registrar el pago');
      if (pay.body && pay.body.paymentId) {
        slot.lastPaymentId = pay.body.paymentId;
        links[creditLocalId] = slot;
        saveLinks(links);
      }
    });

    wrap('carteraReconcilePayment', function (args, result) {
      if (result === false) return;
      var patientId = args[0];
      var links = loadLinks();
      var slot = links[patientId];
      if (!slot || !slot.lastPaymentId) return;
      var rec = client.reconcile(slot.lastPaymentId);
      if (rec.status >= 400) throw new Error((rec.body && rec.body.error) || 'no se pudo conciliar');
    });

    global.__pulzzoBackendInstalled = true;
  }

  var api = {
    enabled: enabled(),
    isEnabled: enabled,
    baseUrl: baseUrl,
    client: client,
    install: install
  };

  if (enabled()) install();
  global.PulzzoBackendAdapter = api;
})(typeof window !== 'undefined' ? window : globalThis);
