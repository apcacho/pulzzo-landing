/* Bandeja de transferencias manuales: registro con comprobante, referencia y origen; validación dual. */
(function (root) {
  'use strict';
  var STORE = 'pulzzo.manualTransfers';

  function actorId(actor) {
    if (!actor) return '';
    return String(actor.id || actor.actorId || '');
  }

  function canRegister(actor, kind) {
    if (!actor) return false;
    var can = typeof root.can === 'function' ? function (cap) { return root.can(cap); } : function (cap) {
      var roles = actor.roles || [];
      if (roles.indexOf('admin') >= 0) return true;
      if (cap === 'authorizeDisbursement') return roles.indexOf('admin') >= 0;
      if (cap === 'registerPayments') return roles.indexOf('operations') >= 0 || roles.indexOf('portfolio') >= 0 || roles.indexOf('admin') >= 0;
      return false;
    };
    return kind === 'dispersion' ? can('authorizeDisbursement') : can('registerPayments');
  }

  function readStore() {
    try {
      var raw = root.localStorage && root.localStorage.getItem(STORE);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function writeStore(rows) {
    if (root.localStorage) root.localStorage.setItem(STORE, JSON.stringify(rows));
  }

  function registerTransfer(input, actor) {
    if (!canRegister(actor, input && input.kind)) throw new Error('Sin permiso para registrar esta transferencia');
    var ref = String((input && input.bankReference) || '').trim();
    var origin = String((input && input.origin) || '').trim();
    var receiptRef = String((input && input.receiptRef) || '').trim();
    var amount = Number(input && input.amount);
    var occurredOn = String((input && input.occurredOn) || '').trim();
    if (!ref) throw new Error('Falta la referencia bancaria');
    if (!origin) throw new Error('Falta el origen de la transferencia');
    if (!receiptRef) throw new Error('Falta el folio o nombre del comprobante');
    if (!(amount > 0)) throw new Error('El monto debe ser mayor a cero');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(occurredOn)) throw new Error('La fecha debe ser AAAA-MM-DD');
    if (input.kind === 'dispersion' && !input.offerId) throw new Error('La dispersión exige una oferta');
    if (input.kind === 'pago') {
      if (!input.creditId) throw new Error('El pago exige un crédito');
      if (!input.paymentKind) throw new Error('Falta el tipo de pago');
    }
    var row = {
      id: 'TRF-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8),
      kind: input.kind,
      offerId: input.kind === 'dispersion' ? input.offerId : null,
      creditId: input.kind === 'pago' ? input.creditId : null,
      paymentKind: input.kind === 'pago' ? input.paymentKind : null,
      occurredOn: occurredOn,
      amount: Math.round(amount * 100) / 100,
      bankReference: ref,
      origin: origin,
      receiptRef: receiptRef,
      receiptNote: String((input && input.receiptNote) || '').trim() || '',
      status: 'pendiente',
      createdBy: actorId(actor),
      createdAt: new Date().toISOString(),
      validatedBy: null,
      validatedAt: null,
      appliedId: null
    };
    var rows = readStore();
    rows.push(row);
    writeStore(rows);
    if (typeof root.addAudit === 'function') root.addAudit('transfer.register', row.id, 'Registro en bandeja, sin aplicar dinero', 'transferencias', null, {estatus: row.status, tipo: row.kind, monto: row.amount, referencia: row.bankReference, origen: row.origin, oferta: row.offerId, credito: row.creditId, tipoPago: row.paymentKind});
    return row;
  }

  function listTransfers(status) {
    var rows = readStore();
    if (status) return rows.filter(function (row) { return row.status === status; });
    return rows.slice();
  }

  function find(id) {
    return readStore().find(function (row) { return row.id === id; }) || null;
  }

  function update(id, patch) {
    var rows = readStore();
    var next = rows.map(function (row) { return row.id === id ? Object.assign({}, row, patch) : row; });
    writeStore(next);
    return next.find(function (row) { return row.id === id; });
  }

  function validateTransfer(id, actor, hooks) {
    var row = find(id);
    if (!row) throw new Error('No se encontró la transferencia');
    if (row.status !== 'pendiente') throw new Error('Esta transferencia ya no está pendiente');
    if (!canRegister(actor, row.kind)) throw new Error('Sin permiso para validar esta transferencia');
    if (actorId(actor) === row.createdBy) throw new Error('Quien registró no puede validar');
    hooks = hooks || {};
    var appliedId = null;
    if (row.kind === 'dispersion') {
      if (typeof hooks.disburse === 'function') appliedId = hooks.disburse(row);
      else if (typeof root.dispersionMarkDispersed === 'function') appliedId = root.dispersionMarkDispersed(row.offerId, { occurredOn: row.occurredOn, amount: row.amount, bankReference: row.bankReference, origin: row.origin, receiptRef: row.receiptRef, fromInbox: true });
    } else if (typeof hooks.pay === 'function') {
      appliedId = hooks.pay(row);
    } else if (typeof root.dispersionApplyPayment === 'function') {
      appliedId = root.dispersionApplyPayment(row.creditId, { kind: row.paymentKind, occurredOn: row.occurredOn, amount: row.amount, bankReference: row.bankReference, origin: row.origin, receiptRef: row.receiptRef, fromInbox: true });
    }
    var beforeVal = { estatus: row.status, validadoPor: row.validatedBy, aplicadoId: row.appliedId };
    var saved = update(id, { status: 'validado', validatedBy: actorId(actor), validatedAt: new Date().toISOString(), appliedId: appliedId || ('APLICADO-' + id) });
    if (typeof root.addAudit === 'function') root.addAudit('transfer.validate', id, 'Validación dual; se aplica el movimiento existente', 'transferencias', beforeVal, { estatus: saved.status, validadoPor: saved.validatedBy, aplicadoId: saved.appliedId });
    return saved;
  }

  function rejectTransfer(id, actor, reason) {
    var row = find(id);
    if (!row) throw new Error('No se encontró la transferencia');
    if (row.status !== 'pendiente') throw new Error('Esta transferencia ya no está pendiente');
    if (!canRegister(actor, row.kind)) throw new Error('Sin permiso para rechazar esta transferencia');
    if (actorId(actor) === row.createdBy) throw new Error('Quien registró no puede rechazar');
    var beforeRej = { estatus: row.status, rechazadoPor: row.rejectedBy, motivoRechazo: row.rejectReason };
    var saved = update(id, { status: 'rechazado', rejectedBy: actorId(actor), rejectedAt: new Date().toISOString(), rejectReason: String(reason || '').trim() || 'Rechazada' });
    if (typeof root.addAudit === 'function') root.addAudit('transfer.reject', id, saved.rejectReason, 'transferencias', beforeRej, { estatus: saved.status, rechazadoPor: saved.rejectedBy, motivoRechazo: saved.rejectReason });
    return saved;
  }

  function mount() {
    var nav = root.document && root.document.getElementById('nav');
    var content = root.document && (root.document.querySelector('.content') || root.document.getElementById('content'));
    if (!nav || !content || root.document.getElementById('navTransfers')) return;
    var btn = root.document.createElement('button');
    btn.type = 'button';
    btn.className = 'nav-btn';
    btn.id = 'navTransfers';
    btn.setAttribute('data-id', 'transfers');
    btn.setAttribute('aria-label', 'Transferencias');
    btn.innerHTML = '<span class="nav-icon">⇄</span><span>Transferencias</span>';
    btn.addEventListener('click', function () {
      if (typeof root.showView === 'function') root.showView('transfers');
      else showPanel();
    });
    nav.appendChild(btn);
    var view = root.document.createElement('section');
    view.id = 'transfers';
    view.className = 'view';
    view.innerHTML = '<div class="section-head"><div><h2>Bandeja de transferencias</h2><p>Dispersiones y pagos manuales con referencia, origen y comprobante. Quien registra no puede validar.</p></div></div><div id="transfersInbox" class="card card-body"></div>';
    content.appendChild(view);
  }

  function showPanel() {
    var box = root.document && root.document.getElementById('transfersInbox');
    if (!box) return;
    var rows = listTransfers();
    if (!rows.length) {
      box.innerHTML = '<p class="muted">No hay transferencias en la bandeja.</p>';
      return;
    }
    box.innerHTML = '<table class="pz-dt"><thead><tr><th>Folio</th><th>Tipo</th><th>Monto</th><th>Referencia</th><th>Origen</th><th>Comprobante</th><th>Estado</th><th>Registró</th></tr></thead><tbody>' +
      rows.map(function (row) {
        return '<tr><td>' + row.id + '</td><td>' + (row.kind === 'dispersion' ? 'Dispersión' : 'Pago') + '</td><td>' + row.amount.toFixed(2) + '</td><td>' + row.bankReference + '</td><td>' + row.origin + '</td><td>' + row.receiptRef + '</td><td>' + row.status + '</td><td>' + row.createdBy + '</td></tr>';
      }).join('') + '</tbody></table>';
  }

  var api = { registerTransfer: registerTransfer, validateTransfer: validateTransfer, rejectTransfer: rejectTransfer, listTransfers: listTransfers, mount: mount, render: showPanel, STORE: STORE };
  root.PulzzoManualTransfers = api;
  if (root.document && (root.document.readyState === 'complete' || root.document.readyState === 'interactive')) {
    try { mount(); } catch (err) { /* el montaje es opcional en pruebas */ }
  } else if (root.document) {
    root.document.addEventListener('DOMContentLoaded', function () { try { mount(); } catch (err) { /* ignore */ } });
  }
})(typeof window !== 'undefined' ? window : globalThis);
