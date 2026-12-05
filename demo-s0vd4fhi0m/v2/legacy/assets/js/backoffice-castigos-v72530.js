/* PULZZO v72.5.30 · Castigos de crédito (demo local).
   - Permiso aparte «Castigar crédito» (writeOffCredit): por omisión solo Admin.
   - Solo créditos con 90 días o más de atraso (mismo rango 90+ del Resumen: el día 90 ya es vencido).
   - Motivo obligatorio y un paso de confirmación antes de aplicar.
   - Queda en el historial del expediente y en la bitácora: quién, cuándo, motivo y saldo castigado. No se borra nada.
   - No mueve dinero: no cambia cuotas, saldos ni la prelación de pagos. Es un estado del crédito más un evento.
   - El crédito castigado sale de la cartera vigente (cartera total, vencida, IMOR, reservas) y sigue en cobranza;
     lo que pague después cuenta como «recuperación de castigados». */
(function (g) {
  'use strict';
  var CAP = 'writeOffCredit';
  var MOTIVO_MAX = 1000;
  function has(name) { return typeof g[name] === 'function'; }
  function num(v, d) { var n = Number(v); return Number.isFinite(n) ? n : d; }
  function cents(n) { return has('roundToCents') ? g.roundToCents(n) : Math.round((Number(n) || 0) * 100) / 100; }
  function esc(v) { return has('escapeHtml') ? g.escapeHtml(String(v == null ? '' : v)) : String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function iso(v) { return has('portfolioDate') ? g.portfolioDate(v) : String(v || '').slice(0, 10); }
  function today() { return has('portfolioToday') ? g.portfolioToday() : new Date().toISOString().slice(0, 10); }
  function money(n) { return has('portfolioFormatMoney') ? g.portfolioFormatMoney(n) : '$' + cents(n).toFixed(2); }
  function dmy(d) { return has('portfolioFormatDate') ? g.portfolioFormatDate(d) : String(d || ''); }
  function minDays() {
    try { var spec = g.PulzzoBI && g.PulzzoBI.agingSpec ? g.PulzzoBI.agingSpec() : null; var last = spec && spec[spec.length - 1]; if (last && Number.isFinite(last.min)) return last.min; } catch (e) { try { console.error('Pulzzo', e); } catch (_) {} }
    return 90;
  }
  function canApply() { try { return has('can') && g.can(CAP); } catch (e) { return false; } }
  function patients() { return typeof g.db !== 'undefined' && g.db && Array.isArray(g.db.patients) ? g.db.patients : (typeof db !== 'undefined' && db && Array.isArray(db.patients) ? db.patients : []); }
  function database() { return typeof g.db !== 'undefined' && g.db ? g.db : (typeof db !== 'undefined' ? db : null); }
  function castigoOf(item) { return has('portfolioCastigoOf') ? g.portfolioCastigoOf(item) : null; }
  function creditOf(id) { try { return has('portfolioCredits') ? g.portfolioCredits().find(function (c) { return c.id === id; }) || null : null; } catch (e) { return null; } }
  function dpdOf(credit, date) { return has('portfolioCreditDpd') ? g.portfolioCreditDpd(credit, date) : 0; }

  /* Pagos vigentes del expediente (sin pagos revertidos ni sus reversos; misma regla que PulzzoBI). */
  function liveReceipts(rec) {
    var list = Array.isArray(rec && rec.payments) ? rec.payments : [];
    var reversed = {};
    list.forEach(function (p) { if (p && p.reversalOf) reversed[p.reversalOf] = true; });
    return list.filter(function (p) { return p && !p.reversalOf && p.paymentType !== 'reversal' && !(p.receiptId && reversed[p.receiptId]); });
  }
  /* Recuperación: lo recibido después del castigo, hasta el corte. Al castigar se guardan los recibos que ya existían;
     cuenta todo recibo vigente nuevo (no revertido) con fecha hasta el corte. */
  function recoveredOf(rec, castigo, cut) {
    if (!castigo) return 0;
    var before = {}; (Array.isArray(castigo.receiptsBefore) ? castigo.receiptsBefore : []).forEach(function (id) { before[String(id)] = true; });
    cut = iso(cut) || today();
    return cents(liveReceipts(rec).reduce(function (s, p) {
      var d = iso(p.effectiveDate || p.date || p.createdAt);
      if (!p.receiptId || before[String(p.receiptId)] || !d || d > cut) return s;
      return s + num(p.amountReceived != null ? p.amountReceived : p.amount, 0);
    }, 0));
  }

  function eligibility(credit, date) {
    date = iso(date) || today();
    var min = minDays();
    if (!credit) return { ok: false, reason: 'No se encontró el crédito.' };
    if (castigoOf(credit)) return { ok: false, reason: 'Este crédito ya está castigado.', castigado: true };
    if (credit.settled) return { ok: false, reason: 'El crédito está liquidado; no se castiga.' };
    var capital = cents(num(credit.outstanding, 0));
    if (!(capital > 0)) return { ok: false, reason: 'El crédito no tiene saldo de capital.' };
    var dpd = dpdOf(credit, date);
    if (!(dpd >= min)) return { ok: false, reason: 'Solo se castigan créditos con ' + min + ' días o más de atraso. Este tiene ' + dpd + ' día' + (dpd === 1 ? '' : 's') + '.', dpd: dpd, min: min };
    return { ok: true, dpd: dpd, min: min, saldoCapital: capital, exigible: cents(num(credit.overdue, 0)), date: date };
  }

  function actorName() {
    try { var s = has('staffCurrentSession') ? g.staffCurrentSession() : null; if (s) return { id: s.id || s.userId || '', name: s.name || s.email || 'Usuario', email: s.email || '' }; } catch (e) { try { console.error('Pulzzo', e); } catch (_) {} }
    var ss = typeof session !== 'undefined' ? session : null;
    return { id: ss && ss.id || '', name: ss && (ss.name || ss.email) || 'Usuario', email: ss && ss.email || '' };
  }

  /* Aplica el castigo. Pide input.confirmed === true (segundo paso). */
  function apply(id, input) {
    input = input || {};
    if (!canApply()) return { ok: false, error: 'Sin permiso para castigar créditos.' };
    var rec = patients().find(function (p) { return p && p.id === id; });
    var credit = creditOf(id);
    if (!rec || !credit) return { ok: false, error: 'No se encontró el crédito.' };
    var date = today(), check = eligibility(credit, date);
    if (!check.ok) return { ok: false, error: check.reason };
    var motivo = String(input.motivo == null ? '' : input.motivo).trim();
    if (!motivo) return { ok: false, error: 'Escribe el motivo del castigo.' };
    if (motivo.length > MOTIVO_MAX) return { ok: false, error: 'El motivo puede tener hasta 1,000 caracteres.' };
    var code = has('dispersionApplicationCode') ? g.dispersionApplicationCode(rec) : rec.id;
    var preview = { id: rec.id, code: code, name: credit.name, date: date, dpd: check.dpd, saldoCapital: check.saldoCapital, exigible: check.exigible, motivo: motivo };
    if (input.confirmed !== true) return { ok: false, needsConfirmation: true, preview: preview };
    var actor = actorName(), at = new Date().toISOString();
    var castigo = { date: date, at: at, actorId: actor.id, by: actor.name, email: actor.email, motivo: motivo, dpd: check.dpd, saldoCapital: check.saldoCapital, exigible: check.exigible, receiptsBefore: (Array.isArray(rec.payments) ? rec.payments : []).map(function (p) { return p && p.receiptId; }).filter(Boolean) };
    var app = rec.application || (rec.application = {});
    app.castigo = castigo;
    var comment = 'Castigado el ' + dmy(date) + ' con ' + check.dpd + ' días de atraso · saldo de capital castigado ' + money(check.saldoCapital) + ' · motivo: ' + motivo;
    (rec.timeline || (rec.timeline = [])).unshift({ action: 'Crédito castigado', at: at, createdAt: at, comment: comment, entity: rec.id, entityKind: 'patient', user: actor.email || actor.name });
    var saved = false;
    if (has('addAudit')) {
      try { saved = g.addAudit('Crédito castigado', rec.id, code + ' · ' + comment, 'patient', { estado: 'En cartera vigente' }, { estado: 'Castigado', fecha: dmy(date), 'días de atraso': check.dpd, 'saldo de capital castigado': money(check.saldoCapital), motivo: motivo }) !== false; } catch (e) { try { console.error('Pulzzo', e); } catch (_) {} }
    }
    if (!saved && has('persist')) { try { g.persist(); } catch (e) { try { console.error('Pulzzo', e); } catch (_) {} } }
    return { ok: true, castigo: castigo, preview: preview };
  }

  /* Castigos al corte y su recuperación. */
  function resumen(credits, cut) {
    cut = iso(cut) || today();
    var rows = [];
    (credits || []).forEach(function (c) {
      var k = castigoOf(c); if (!k || iso(k.date) > cut) return;
      var rec = c.record || c;
      rows.push({ id: c.id || rec.id, code: c.code || (has('dispersionApplicationCode') ? g.dispersionApplicationCode(rec) : rec.id), name: c.name || '', date: iso(k.date), dpd: num(k.dpd, 0), capital: cents(num(k.saldoCapital, 0)), recovered: recoveredOf(rec, k, cut), by: k.by || '', motivo: k.motivo || '' });
    });
    rows.sort(function (a, b) { return b.date.localeCompare(a.date) || String(a.code).localeCompare(String(b.code)); });
    var capital = cents(rows.reduce(function (s, r) { return s + r.capital; }, 0)), recovered = cents(rows.reduce(function (s, r) { return s + r.recovered; }, 0));
    return { cut: cut, count: rows.length, capital: capital, recovered: recovered, pct: capital > 0 ? Math.round(recovered / capital * 1000) / 10 : null, rows: rows };
  }

  /* ---------- presentación: bloque en el crédito (Cartera) ---------- */
  function blockHtml(req) {
    if (!req || !req.id) return '';
    var k = castigoOf(req), id = esc(req.id);
    if (k) {
      var rec = recoveredOf(req, k, today());
      return '<div class="cartera-profile-block" data-castigo="castigado"><h4>Crédito castigado</h4><p>Castigado el ' + esc(dmy(k.date)) + ' por ' + esc(k.by || 'Usuario') + ', con ' + esc(String(num(k.dpd, 0))) + ' días de atraso. Saldo de capital castigado: ' + money(k.saldoCapital) + '.</p><p>Motivo: ' + esc(k.motivo || '') + '</p><p>Ya no cuenta en la cartera vigente ni en el IMOR. Sigue en cobranza: lo que pague cuenta como recuperación de castigados (' + money(rec) + ' hasta hoy).</p></div>';
    }
    if (!canApply()) return '';
    var credit = creditOf(req.id);
    if (!credit || credit.settled) return '';
    var check = eligibility(credit, today());
    if (check.ok) return '<div class="cartera-profile-block" data-castigo="disponible"><h4>Castigo</h4><p>Tiene ' + check.dpd + ' días de atraso. Castigar lo saca de la cartera vigente; no borra nada ni cambia las cuotas.</p><button type="button" class="btn btn-sm btn-secondary" data-castigo-action="open" data-castigo-id="' + id + '">Castigar crédito</button></div>';
    return '<div class="cartera-profile-block" data-castigo="no-disponible"><h4>Castigo</h4><p>' + esc(check.reason) + '</p></div>';
  }

  /* ---------- modal: motivo y confirmación ---------- */
  var pending = null;
  function head(title, sub) { return '<div class="modal-head"><div><h3>' + esc(title) + '</h3><p>' + esc(sub) + '</p></div><button class="x" type="button" data-castigo-action="close" aria-label="Cerrar">×</button></div>'; }
  function summaryList(p) { return '<ul class="cartera-profile-list"><li><span><strong>Días de atraso</strong></span><span>' + esc(String(p.dpd)) + '</span></li><li><span><strong>Saldo de capital a castigar</strong></span><span>' + money(p.saldoCapital) + '</span></li><li><span><strong>Fecha del castigo</strong></span><span>' + esc(dmy(p.date)) + '</span></li></ul>'; }
  function formHtml(p, error) {
    return head('Castigar crédito', p.code + ' · ' + p.name) + '<div class="modal-body">' + summaryList(p) +
      '<label class="field" for="castigoMotivo">Motivo del castigo (obligatorio)<textarea id="castigoMotivo" maxlength="' + MOTIVO_MAX + '" rows="4">' + esc(p.motivo || '') + '</textarea></label>' +
      '<p id="castigoEstado" role="status" aria-live="polite">' + esc(error || '') + '</p>' +
      '<div class="modal-actions"><button class="btn btn-secondary" type="button" data-castigo-action="close">Cancelar</button><button class="btn btn-primary" type="button" data-castigo-action="review">Revisar castigo</button></div></div>';
  }
  function confirmHtml(p) {
    return head('Confirma el castigo', p.code + ' · ' + p.name) + '<div class="modal-body">' + summaryList(p) +
      '<p>Motivo: ' + esc(p.motivo) + '</p><p>El crédito sale de la cartera vigente y del IMOR. No se borra nada ni cambian las cuotas ni los saldos. Sigue en cobranza y lo que pague cuenta como recuperación de castigados.</p>' +
      '<p id="castigoEstado" role="status" aria-live="polite"></p>' +
      '<div class="modal-actions"><button class="btn btn-secondary" type="button" data-castigo-action="back">Regresar</button><button class="btn btn-primary" type="button" data-castigo-action="confirm">Confirmar castigo</button></div></div>';
  }
  function show(html) { if (has('modal')) g.modal(html); }
  function open(id) {
    if (!canApply()) { if (has('toast')) g.toast('Sin permiso para castigar créditos.'); return false; }
    var credit = creditOf(id), check = eligibility(credit, today());
    if (!check.ok) { if (has('toast')) g.toast(check.reason); return false; }
    var rec = credit.record || {};
    pending = { id: id, code: has('dispersionApplicationCode') ? g.dispersionApplicationCode(rec) : id, name: credit.name, date: check.date, dpd: check.dpd, saldoCapital: check.saldoCapital, motivo: '' };
    show(formHtml(pending));
    var doc = g.document, field = doc && doc.getElementById && doc.getElementById('castigoMotivo');
    if (field && field.focus) field.focus();
    return true;
  }
  function review() {
    if (!pending) return false;
    var doc = g.document, field = doc && doc.getElementById && doc.getElementById('castigoMotivo');
    var motivo = String(field ? field.value : pending.motivo || '').trim();
    pending.motivo = motivo;
    var result = apply(pending.id, { motivo: motivo });
    if (!result.needsConfirmation) { show(formHtml(pending, result.error || 'Revisa los datos.')); return false; }
    show(confirmHtml(pending));
    return true;
  }
  function rerender() {
    var name = has('render') ? 'render' : 'renderPortfolio';
    if (has(name)) { try { g[name](); } catch (e) { try { console.error('Pulzzo', e); } catch (_) {} } }
  }
  function confirm() {
    if (!pending) return false;
    var result = apply(pending.id, { motivo: pending.motivo, confirmed: true });
    if (!result.ok) {
      var doc = g.document, status = doc && doc.getElementById && doc.getElementById('castigoEstado');
      if (status) status.textContent = result.error;
      if (has('toast')) g.toast(result.error);
      return false;
    }
    pending = null;
    if (has('closeModal')) { try { g.closeModal(); } catch (e) { try { console.error('Pulzzo', e); } catch (_) {} } }
    rerender();
    if (has('toast')) g.toast('Crédito castigado. Quedó en el historial y en la bitácora.');
    return true;
  }
  function onClick(ev) {
    var t = ev && ev.target, btn = t && t.closest ? t.closest('[data-castigo-action]') : null;
    if (!btn) return;
    var action = btn.getAttribute ? btn.getAttribute('data-castigo-action') : '';
    if (ev.preventDefault) ev.preventDefault();
    if (action === 'open') open(btn.getAttribute('data-castigo-id'));
    else if (action === 'review') review();
    else if (action === 'back') { if (pending) show(formHtml(pending)); }
    else if (action === 'confirm') confirm();
    else if (action === 'close') { pending = null; if (has('closeModal')) g.closeModal(); }
  }
  if (!g.__pulzzoCastigosInstalled && g.document && typeof g.document.addEventListener === 'function') { g.__pulzzoCastigosInstalled = true; g.document.addEventListener('click', onClick); }

  g.PulzzoCastigos = { cap: CAP, minDays: minDays, canApply: canApply, eligibility: eligibility, apply: apply, resumen: resumen, recoveredOf: recoveredOf, blockHtml: blockHtml, open: open, review: review, confirm: confirm };
})(typeof globalThis !== 'undefined' ? globalThis : window);
