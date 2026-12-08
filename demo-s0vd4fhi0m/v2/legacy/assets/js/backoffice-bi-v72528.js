/* v72.5.28 · Indicadores de negocio (Inicio), de Cartera (Resumen) y de Cobranza.
   Solo lectura: trabaja sobre copias y sobre los mismos cálculos de Cartera (DPD, rangos 1–30, 31–60,
   61–89 y 90+; el día 90 ya es vencido). No guarda nada, no cambia montos ni funciones existentes. */
(function (root) {
  'use strict';
  var g = root;
  function has(name) { return typeof g[name] === 'function'; }
  function num(v, d) { return has('dispersionNumber') ? g.dispersionNumber(v, d == null ? 0 : d) : (Number.isFinite(Number(v)) ? Number(v) : (d || 0)); }
  function cents(v) { return has('roundToCents') ? g.roundToCents(v) : Math.round((Number(v) || 0) * 100) / 100; }
  function iso(v) { return has('portfolioDate') ? g.portfolioDate(v) : String(v || '').slice(0, 10); }
  function today() { return has('portfolioToday') ? g.portfolioToday() : new Date().toISOString().slice(0, 10); }
  function money(v) { return has('portfolioFormatMoney') ? g.portfolioFormatMoney(v) : '$' + (Number(v) || 0).toFixed(2); }
  function dmy(v) { var s = iso(v); if (!s) return ''; var p = s.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  function esc(v) { return has('escapeHtml') ? g.escapeHtml(String(v == null ? '' : v)) : String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pct(part, whole) { return whole > 0 ? Math.round(part / whole * 1000) / 10 : null; }
  function pctText(v) { return v == null ? '—' : Number(v).toLocaleString('es-MX', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%'; }
  function days(from, to) { var a = iso(from), b = iso(to); if (!a || !b) return null; return Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 86400000); }
  function addDays(date, n) { var d = new Date(iso(date) + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function shiftMonth(ym, k) { var p = String(ym).split('-'); var d = new Date(Date.UTC(Number(p[0]), Number(p[1]) - 1 + k, 1)); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0'); }
  function monthEnd(ym) { var p = ym.split('-').map(Number); return ym + '-' + String(new Date(Date.UTC(p[0], p[1], 0)).getUTCDate()).padStart(2, '0'); }
  var MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  function monthLabel(ym) { var p = String(ym).split('-'); return MONTHS[Number(p[1]) - 1] + ' ' + p[0]; }
  function clone(v) { return JSON.parse(JSON.stringify(v == null ? null : v)); }

  /* ---------- rangos de atraso: los mismos del Resumen de Cartera (v72.5.24) ---------- */
  function agingSpec() {
    if (has('portfolioDashboardAgingSpec')) return g.portfolioDashboardAgingSpec().map(function (s) { return { id: s.id, label: s.label, min: s.min, max: s.max }; });
    return [{ id: 'current', label: 'Al corriente', min: 0, max: 0 }, { id: 'd30', label: '1–30', min: 1, max: 30 }, { id: 'd60', label: '31–60', min: 31, max: 60 }, { id: 'd89', label: '61–89', min: 61, max: 89 }, { id: 'd90', label: '90+', min: 90, max: Infinity }];
  }
  function agingIndex(dpd) { var n = Number(dpd) || 0, spec = agingSpec(); for (var i = 0; i < spec.length; i++) if (n >= spec[i].min && n <= spec[i].max) return i; return n <= 0 ? 0 : spec.length - 1; }
  function dpdOf(credit, date) { return has('portfolioCreditDpd') ? g.portfolioCreditDpd(credit, date) : 0; }

  /* ---------- datos por crédito ---------- */
  function terms(credit) { return credit && credit.terms || {}; }
  function record(credit) { return credit && credit.record || {}; }
  function productType(credit) { var t = terms(credit), base = String(t.interestCalculationBase || (record(credit).application || {}).interestCalculationBase || ''); return base === 'global' ? 'Global' : 'Insoluto'; }
  function termMonths(credit) { var n = Math.round(num(terms(credit).termMonths, 0)); return n > 0 ? n : null; }
  function termLabel(credit) { var n = termMonths(credit); return n ? n + (n === 1 ? ' mes' : ' meses') : 'Sin plazo'; }
  function creditAmount(credit) { var t = terms(credit); return cents(num(t.totalFinancedAmount, 0) || num(t.approvedAmount, 0)); }
  var AMOUNT_RANGES = [[0, 25000, 'Hasta $25,000.00'], [25000.005, 50000, '$25,000.01 a $50,000.00'], [50000.005, 100000, '$50,000.01 a $100,000.00'], [100000.005, Infinity, 'Más de $100,000.00']];
  function amountRange(credit) { var a = creditAmount(credit); for (var i = 0; i < AMOUNT_RANGES.length; i++) if (a >= AMOUNT_RANGES[i][0] && a <= AMOUNT_RANGES[i][1]) return AMOUNT_RANGES[i][2]; return 'Sin monto'; }
  function specialty(credit) { var a = record(credit).application || {}; var s = String(a.specialty || (Array.isArray(a.specialties) && a.specialties[0]) || '').trim(); return s || 'Sin especialidad'; }
  function providerName(credit) { return has('portfolioProviderKey') ? g.portfolioProviderKey(credit) : String(terms(credit).provider || 'Sin doctor o clínica'); }
  function providerRecord(name) {
    var store = typeof db !== 'undefined' ? db : null;
    var list = store && Array.isArray(store.providers) ? store.providers : [];
    var key = String(name || '').trim().toLowerCase();
    for (var i = 0; i < list.length; i++) { var p = list[i].profile || {}; var full = ((p.prefix ? p.prefix + ' ' : '') + (p.name || '')).trim().toLowerCase(); if (key && (full === key || String(p.name || '').trim().toLowerCase() === key)) return list[i]; }
    return null;
  }
  function providerIsClinic(name) {
    var rec = providerRecord(name);
    if (rec) { var t = String((rec.profile || {}).accountType || (rec.profile || {}).establishmentType || ''); return /cl[ií]nica|hospital/i.test(t); }
    if (/^(dr|dra)\.?\s/i.test(String(name || '').trim())) return false;
    return !!String(name || '').trim() && name !== 'Sin doctor o clínica';
  }
  function clinicOf(credit) { var a = record(credit).application || {}; var explicit = String(a.clinicName || a.hospitalName || '').trim(); if (explicit) return explicit; var n = providerName(credit); return providerIsClinic(n) ? n : 'Sin clínica (doctor independiente)'; }
  function doctorOf(credit) { var n = providerName(credit); return providerIsClinic(n) ? 'Sin doctor (pago a clínica)' : n; }

  /* CURP: posición 11 = sexo (H, M o X); posiciones 5 a 10 = fecha de nacimiento AAMMDD; posición 17 = siglo. */
  function curpFacts(curp, at) {
    var c = String(curp || '').trim().toUpperCase();
    if (!/^[A-Z][AEIOUX][A-Z]{2}\d{6}[HMX][A-Z]{2}[B-DF-HJ-NP-TV-Z]{3}[A-Z\d]\d$/.test(c) || /^XEXX010101/.test(c)) return { sex: 'Sin dato', age: null };
    var yy = Number(c.slice(4, 6)), mm = Number(c.slice(6, 8)), dd = Number(c.slice(8, 10));
    var year = (/\d/.test(c[16]) ? 1900 : 2000) + yy;
    var birth = year + '-' + String(mm).padStart(2, '0') + '-' + String(dd).padStart(2, '0');
    var check = new Date(birth + 'T12:00:00Z');
    var sex = c[10] === 'H' ? 'Hombre' : c[10] === 'M' ? 'Mujer' : 'No binario';
    if (isNaN(check) || check.toISOString().slice(0, 10) !== birth) return { sex: sex, age: null };
    var ref = iso(at) || today(), ry = Number(ref.slice(0, 4)), rmd = ref.slice(5);
    var age = ry - year - (rmd < birth.slice(5) ? 1 : 0);
    return { sex: sex, age: age >= 0 && age < 120 ? age : null };
  }
  function ageRange(age) { if (age == null) return 'Sin dato'; if (age < 30) return '18 a 29 años'; if (age < 40) return '30 a 39 años'; if (age < 50) return '40 a 49 años'; if (age < 60) return '50 a 59 años'; return '60 años o más'; }

  function liveReceipts(rec) {
    var list = Array.isArray(rec.payments) ? rec.payments : [];
    var reversed = {};
    list.forEach(function (p) { if (p && p.reversalOf) reversed[p.reversalOf] = true; });
    return list.filter(function (p) { return p && !p.reversalOf && p.paymentType !== 'reversal' && !(p.receiptId && reversed[p.receiptId]); });
  }
  /* Pagos que cubren cuotas: sin apertura por adelantado, extensiones ni reestructuras. */
  var NOT_INSTALLMENT = ['opening_fee_upfront', 'commission_upfront', 'preventive_extension', 'restructure'];

  /* Rentabilidad: intereses y comisiones cobrados, sin IVA. */
  function collectedOf(credit) {
    var rows = (credit.installments || []).map(function (i) { return i.row || {}; });
    var interest = 0, commission = 0;
    rows.forEach(function (r) { interest += num(r.interestPaid, 0) + num(r.moratoryPaid, 0); commission += num(r.commissionPaid, 0); });
    var rec = record(credit), t = terms(credit);
    var fee = num(t.openingFeeAmount, 0), feeBase = num(t.openingFeeBaseAmount, 0) || fee;
    var feePaid = has('dispersionUpfrontOpeningFeePaidAmount') ? num(g.dispersionUpfrontOpeningFeePaidAmount(clone(rec), fee), 0) : 0;
    var aperturaSinIva = fee > 0 ? cents(feePaid * feeBase / fee) : 0;
    var extension = 0;
    liveReceipts(rec).forEach(function (p) { if (p.paymentType === 'preventive_extension') extension += num(p.fee, 0); });
    commission += aperturaSinIva + extension;
    return { interest: cents(interest), commission: cents(commission), apertura: aperturaSinIva, extension: cents(extension) };
  }

  function groupRows(items, keyFn, valueFn, finalize) {
    var map = new Map();
    items.forEach(function (it) { var k = keyFn(it); var cur = map.get(k) || { label: k, items: [] }; cur.items.push(it); map.set(k, cur); });
    return Array.from(map.values()).map(function (gr) { return finalize(gr.label, gr.items); }).sort(function (a, b) { return (b.sortKey || 0) - (a.sortKey || 0) || String(a.label).localeCompare(String(b.label), 'es'); });
  }
  var DIMENSIONS = [
    ['tipo', 'Por tipo', productType],
    ['plazo', 'Por plazo', termLabel],
    ['monto', 'Por rango de monto', amountRange],
    ['especialidad', 'Por especialidad', specialty],
    ['clinica', 'Por clínica', clinicOf],
    ['doctor', 'Por doctor', doctorOf]
  ];

  function rentabilidad(credits) {
    var items = credits.map(function (c) { return { credit: c, got: collectedOf(c) }; });
    function fin(label, list) {
      var interest = cents(list.reduce(function (s, i) { return s + i.got.interest; }, 0)), commission = cents(list.reduce(function (s, i) { return s + i.got.commission; }, 0)), total = cents(interest + commission);
      return { label: label, count: list.length, interest: interest, commission: commission, total: total, average: list.length ? cents(total / list.length) : 0, sortKey: total };
    }
    return { total: fin('Total', items), dims: DIMENSIONS.map(function (d) { return { id: d[0], label: d[1], rows: groupRows(items, function (i) { return d[2](i.credit); }, null, fin) }; }) };
  }

  function quienPaga(credits, cut) {
    var dims = [['sexo', 'Por sexo (CURP)', function (i) { return i.curp.sex; }], ['edad', 'Por rango de edad (CURP)', function (i) { return ageRange(i.curp.age); }]].concat(DIMENSIONS.filter(function (d) { return d[0] !== 'tipo' && d[0] !== 'doctor'; }).map(function (d) { return [d[0], d[1], function (i) { return d[2](i.credit); }]; }));
    var items = credits.filter(function (c) { return !c.settled && (c.installments || []).some(function (r) { return r.date && r.date <= cut; }); }).map(function (c) {
      return { credit: c, dpd: dpdOf(c, cut), curp: curpFacts((record(c).patient || {}).curp, cut) };
    });
    function fin(label, list) {
      var current = list.filter(function (i) { return i.dpd <= 0; }).length;
      return { label: label, count: list.length, current: current, currentPct: pct(current, list.length), avgDpd: list.length ? Math.round(list.reduce(function (s, i) { return s + i.dpd; }, 0) / list.length * 10) / 10 : null, sortKey: list.length };
    }
    return { base: items.length, total: fin('Total', items), dims: dims.map(function (d) { return { id: d[0], label: d[1], rows: groupRows(items, d[2], null, fin) }; }) };
  }

  function embudo(patients) {
    var list = Array.isArray(patients) ? patients : [];
    if (!has('insightsFunnel')) return null;
    var f = g.insightsFunnel(clone(list));
    function step(k) { return (f.steps || []).find(function (s) { return s.key === k; }) || { count: 0, amount: 0 }; }
    var s = step('solicitud'), a = step('aprobada'), d = step('dispersada');
    return { solicitudes: s.count, aprobadas: a.count, dispersadas: d.count, montoSolicitado: cents(s.amount), montoAprobado: cents(a.amount), montoDispersado: cents(d.amount), aprobadasPct: pct(a.count, s.count), dispersadasDeAprobadasPct: pct(d.count, a.count), dispersadasPct: pct(d.count, s.count) };
  }

  function colocacion(credits, cut) {
    var month = cut.slice(0, 7), prev = shiftMonth(month, -1);
    function of(ym) {
      var list = credits.filter(function (c) { var d = has('portfolioRecordDispersionDate') ? g.portfolioRecordDispersionDate(record(c)) : ''; return d && d.slice(0, 7) === ym && d <= cut; });
      var amount = cents(list.reduce(function (s, c) { return s + creditAmount(c); }, 0));
      var withTerm = list.filter(function (c) { return termMonths(c); });
      return { month: ym, label: monthLabel(ym), count: list.length, amount: amount, ticket: list.length ? cents(amount / list.length) : 0, avgTerm: withTerm.length ? Math.round(withTerm.reduce(function (s, c) { return s + termMonths(c); }, 0) / withTerm.length * 10) / 10 : null };
    }
    var cur = of(month), before = of(prev);
    return { current: cur, previous: before, change: before.amount > 0 ? Math.round((cur.amount - before.amount) / before.amount * 1000) / 10 : null, cut: cut };
  }

  /* ---------- historia: cartera reconstruida al cierre de cada mes ---------- */
  function bookAt(credits, date, cache) {
    if (cache && cache[date]) return cache[date];
    var out;
    if (date >= today()) out = { credits: credits, notes: [] };
    else if (has('portfolioReplayBook')) out = g.portfolioReplayBook(credits, date);
    else out = { credits: [], notes: ['No se pudo reconstruir la cartera a esta fecha.'] };
    if (cache) cache[date] = out;
    return out;
  }
  function monthPoints(cut, n) {
    var m = cut.slice(0, 7), out = [];
    for (var i = n - 1; i >= 0; i--) { var ym = shiftMonth(m, -i); var end = monthEnd(ym); out.push({ month: ym, label: monthLabel(ym), end: end < cut ? end : cut }); }
    return out;
  }
  /* v72.5.30: un crédito castigado al corte ya no es cartera vigente (no cuenta en IMOR ni en el rodamiento). */
  function castigado(c, date) { return has('portfolioIsCastigado') ? !!g.portfolioIsCastigado(c, date) : false; }
  function imor(credits, cut, cache) {
    var notes = [];
    var series = monthPoints(cut, 6).map(function (pt) {
      var book = bookAt(credits, pt.end, cache); notes = notes.concat(book.notes || []);
      var active = book.credits.filter(function (c) { return !c.settled && !castigado(c, pt.end); });
      var principal = cents(active.reduce(function (s, c) { return s + num(c.outstanding, 0); }, 0));
      var vencida = active.filter(function (c) { return dpdOf(c, pt.end) >= 90; });
      var capital = cents(vencida.reduce(function (s, c) { return s + num(c.outstanding, 0); }, 0));
      return { month: pt.month, label: pt.label, date: pt.end, principal: principal, vencida: capital, count: vencida.length, index: principal > 0 ? Math.round(capital / principal * 1000) / 10 : 0 };
    });
    return { series: series, notes: Array.from(new Set(notes)) };
  }

  /* Mayor atraso alcanzado por crédito, hasta el corte, con la fecha en que cada cuota quedó pagada. */
  function maxDpd(credit, cut) {
    var rows = (credit.installments || []).filter(function (r) { return r.date; }).slice().sort(function (a, b) { return a.date.localeCompare(b.date); });
    var receipts = liveReceipts(record(credit)).filter(function (p) { var d = iso(p.effectiveDate || p.date || p.createdAt); return d && d <= cut; });
    var allocDate = {};
    receipts.forEach(function (p) { var d = iso(p.effectiveDate || p.date || p.createdAt); (p.allocations || []).forEach(function (a) { var id = String(a.rowId || a.installmentId || a.id || ''); if (id && (!allocDate[id] || d > allocDate[id])) allocDate[id] = d; }); });
    var pool = receipts.filter(function (p) { return !(Array.isArray(p.allocations) && p.allocations.length) && NOT_INSTALLMENT.indexOf(String(p.paymentType || p.type || p.target || '')) < 0 && num(p.amountReceived != null ? p.amountReceived : p.amount, 0) > 0; })
      .map(function (p) { return { date: iso(p.effectiveDate || p.date || p.createdAt), left: num(p.amountReceived != null ? p.amountReceived : p.amount, 0) }; })
      .sort(function (a, b) { return a.date.localeCompare(b.date); });
    var worst = 0, unknown = false;
    rows.forEach(function (r) {
      var row = r.row || {}, paid = num(row.paidAmount, 0), id = String(r.id);
      var paidOn = '';
      if (r.pending > 0.009) paidOn = '';
      else if (allocDate[id]) paidOn = allocDate[id];
      else if (paid > 0.009) {
        var need = paid;
        while (need > 0.009 && pool.length) { var take = Math.min(need, pool[0].left); need -= take; pool[0].left -= take; paidOn = pool[0].date; if (pool[0].left <= 0.009) pool.shift(); }
        if (need > 0.009) { unknown = true; paidOn = cut; }
      } else return;
      var end = paidOn && paidOn <= cut ? paidOn : cut;
      if (r.date < end) worst = Math.max(worst, days(r.date, end) || 0);
    });
    return { dpd: worst, unknown: unknown, firstDue: rows.length ? rows[0].date : '' };
  }
  function cosechas(credits, cut) {
    var map = new Map(), unknown = 0;
    credits.forEach(function (c) {
      var d = has('portfolioRecordDispersionDate') ? g.portfolioRecordDispersionDate(record(c)) : '';
      if (!d || d > cut) return;
      var m = maxDpd(c, cut); if (m.unknown) unknown++;
      var ym = d.slice(0, 7), cur = map.get(ym) || { month: ym, label: monthLabel(ym), count: 0, amount: 0, t: { 30: [0, 0], 60: [0, 0], 90: [0, 0] } };
      cur.count++; cur.amount = cents(cur.amount + creditAmount(c));
      [30, 60, 90].forEach(function (n) { if (m.firstDue && addDays(m.firstDue, n) <= cut) { cur.t[n][0]++; if (m.dpd >= n) cur.t[n][1]++; } });
      map.set(ym, cur);
    });
    var rows = Array.from(map.values()).sort(function (a, b) { return b.month.localeCompare(a.month); }).map(function (r) {
      return { month: r.month, label: r.label, count: r.count, amount: r.amount, exposed30: r.t[30][0], reached30: r.t[30][1], pct30: pct(r.t[30][1], r.t[30][0]), exposed60: r.t[60][0], reached60: r.t[60][1], pct60: pct(r.t[60][1], r.t[60][0]), exposed90: r.t[90][0], reached90: r.t[90][1], pct90: pct(r.t[90][1], r.t[90][0]) };
    });
    return { rows: rows, unknown: unknown };
  }
  function idMap(book) { var m = {}; (book.credits || []).forEach(function (c) { m[c.id] = c; }); return m; }
  function rollRates(credits, cut, cache) {
    var spec = agingSpec(), pts = monthPoints(cut, 6), notes = [];
    var months = pts.map(function (pt) {
      var startDate = monthEnd(shiftMonth(pt.month, -1));
      var b0 = bookAt(credits, startDate, cache), b1 = bookAt(credits, pt.end, cache), after = idMap(b1);
      notes = notes.concat(b0.notes || [], b1.notes || []);
      var trans = spec.slice(0, -1).map(function (s, i) { return { from: s.label, to: spec[i + 1].label, base: 0, moved: 0 }; });
      var back = { base: 0, returned: 0 };
      (b0.credits || []).forEach(function (c) {
        if (c.settled || castigado(c, startDate)) return;
        var i0 = agingIndex(dpdOf(c, startDate)), c1 = after[c.id];
        var i1 = !c1 ? i0 : c1.settled ? -1 : castigado(c1, pt.end) ? spec.length - 1 : agingIndex(dpdOf(c1, pt.end));
        if (i0 < spec.length - 1) { trans[i0].base++; if (i1 > i0) trans[i0].moved++; }
        if (i0 > 0) { back.base++; if (i1 <= 0) back.returned++; }
      });
      trans.forEach(function (t) { t.pct = pct(t.moved, t.base); });
      return { month: pt.month, label: pt.label, from: startDate, to: pt.end, transitions: trans, back: { base: back.base, returned: back.returned, pct: pct(back.returned, back.base) } };
    });
    return { months: months, notes: Array.from(new Set(notes)) };
  }

  /* ---------- cobranza ---------- */
  function receivedBetween(credit, from, to) {
    return cents(liveReceipts(record(credit)).filter(function (p) { return ['opening_fee_upfront', 'commission_upfront'].indexOf(String(p.paymentType || p.type || p.target || '')) < 0; }).reduce(function (s, p) { var d = iso(p.effectiveDate || p.date || p.createdAt); return d && d > from && d <= to ? s + num(p.amountReceived != null ? p.amountReceived : p.amount, 0) : s; }, 0));
  }
  function recuperacion(credits, cut, cache) {
    var spec = agingSpec(), start = monthEnd(shiftMonth(cut.slice(0, 7), -1)), b0 = bookAt(credits, start, cache), now = idMap({ credits: credits });
    var rows = spec.map(function (s) { return { id: s.id, label: s.label, count: 0, exigible: 0, cobrado: 0 }; });
    (b0.credits || []).forEach(function (c) {
      if (c.settled) return;
      var i = agingIndex(dpdOf(c, start));
      var exigible = cents((c.installments || []).filter(function (r) { return r.pending > 0 && r.date && r.date <= cut; }).reduce(function (s, r) { return s + num(r.pending, 0); }, 0));
      if (!(exigible > 0)) return;
      var source = now[c.id] || c;
      var cobrado = Math.min(exigible, receivedBetween(source, start, cut));
      rows[i].count++; rows[i].exigible = cents(rows[i].exigible + exigible); rows[i].cobrado = cents(rows[i].cobrado + cobrado);
    });
    rows.forEach(function (r) { r.pct = pct(r.cobrado, r.exigible); });
    var tot = rows.reduce(function (t, r) { return { count: t.count + r.count, exigible: cents(t.exigible + r.exigible), cobrado: cents(t.cobrado + r.cobrado) }; }, { count: 0, exigible: 0, cobrado: 0 });
    tot.pct = pct(tot.cobrado, tot.exigible);
    return { from: start, to: cut, rows: rows, total: tot, notes: b0.notes || [] };
  }
  /* Misma regla de Cobranza (carteraAgreementCovered): lo pagado entre la fecha del acuerdo y la de compromiso cubre el monto. */
  function agreementCovered(rec, ag) {
    var amount = cents(num(ag.amount, 0));
    var paid = (Array.isArray(rec.payments) ? rec.payments : []).filter(function (p) { var d = String(p && (p.date || p.createdAt) || '').slice(0, 10); return p && p.paymentType !== 'reversal' && d >= ag.agreementDate && d <= ag.compromiseDate; }).reduce(function (s, p) { return s + num(p.amountReceived != null ? p.amountReceived : p.amount, 0); }, 0);
    return cents(paid) + 0.009 >= amount && amount > 0;
  }
  /* Estado de una promesa: el cumplido/incumplido que alguien marcó manda; si no, cumplida si lo pagado cubre el monto; si ya pasó la fecha, incumplida; si no, vigente. Inicio › «Indicadores de cobranza» usa esta misma regla. */
  function promiseStatus(rec, ag, cut) {
    var events = ((rec && rec.application || {}).carteraAgreements) || [];
    var updates = events.filter(function (e) { return e && e.type === 'status' && e.agreementId === ag.id && (e.status === 'cumplido' || e.status === 'incumplido'); });
    var explicit = updates.length ? updates[updates.length - 1].status : '';
    return explicit || (agreementCovered(rec || {}, ag) ? 'cumplido' : ag.compromiseDate < cut ? 'incumplido' : 'vigente');
  }
  function promesas(credits, cut) {
    var out = { total: 0, cumplidas: 0, incumplidas: 0, vigentes: 0, montoCumplido: 0, montoIncumplido: 0, montoVigente: 0 };
    credits.forEach(function (c) {
      var rec = record(c), events = ((rec.application || {}).carteraAgreements) || [];
      events.filter(function (e) { return e && e.type === 'created' && e.compromiseDate && iso(e.agreementDate || e.createdAt) <= cut; }).forEach(function (ag) {
        var status = promiseStatus(rec, ag, cut);
        var amount = cents(num(ag.amount, 0));
        out.total++;
        if (status === 'cumplido') { out.cumplidas++; out.montoCumplido = cents(out.montoCumplido + amount); }
        else if (status === 'incumplido') { out.incumplidas++; out.montoIncumplido = cents(out.montoIncumplido + amount); }
        else { out.vigentes++; out.montoVigente = cents(out.montoVigente + amount); }
      });
    });
    out.pct = pct(out.cumplidas, out.cumplidas + out.incumplidas);
    return out;
  }
  function prioridad(credits, cut) {
    var spec = agingSpec();
    return credits.filter(function (c) { return !c.settled; }).map(function (c) {
      var dpd = dpdOf(c, cut);
      var vencido = cents((c.installments || []).filter(function (r) { return r.pending > 0 && r.date && r.date < cut; }).reduce(function (s, r) { return s + num(r.pending, 0); }, 0));
      return { id: c.id, code: c.code, name: c.name, dpd: dpd, vencido: vencido, outstanding: cents(num(c.outstanding, 0)), range: spec[agingIndex(dpd)].label };
    }).filter(function (r) { return r.dpd > 0 && r.vencido > 0; }).sort(function (a, b) { return b.dpd - a.dpd || b.vencido - a.vencido || String(a.code).localeCompare(String(b.code), 'es'); });
  }

  function inicio(input) {
    var cut = iso(input && input.today) || today(), credits = input && input.credits || [];
    return { cut: cut, rentabilidad: rentabilidad(credits), quienPaga: quienPaga(credits, cut), embudo: embudo(input && input.patients), colocacion: colocacion(credits, cut) };
  }
  function cartera(input) {
    var cut = iso(input && input.cut) || today(), credits = input && input.credits || [], cache = {};
    return { cut: cut, imor: imor(credits, cut, cache), cosechas: cosechas(credits, cut), rolls: rollRates(credits, cut, cache) };
  }
  function cobranza(input) {
    var cut = iso(input && input.cut) || today(), credits = input && input.credits || [], cache = {};
    var rolls = rollRates(credits, cut, cache);
    return { cut: cut, recuperacion: recuperacion(credits, cut, cache), regresan: rolls.months.map(function (m) { return { month: m.month, label: m.label, from: m.from, to: m.to, base: m.back.base, returned: m.back.returned, pct: m.back.pct }; }), promesas: promesas(credits, cut), prioridad: prioridad(credits, cut), notes: rolls.notes };
  }

  /* ---------- presentación ---------- */
  function table(caption, headers, rows, empty) {
    return '<div class="bi-scroll" tabindex="0" role="region" aria-label="' + esc(caption) + '"><table class="bi-table"><caption class="bi-caption">' + esc(caption) + '</caption><thead><tr>' + headers.map(function (h, i) { return '<th scope="col"' + (i ? ' class="bi-num"' : '') + '>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      (rows.length ? rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return i ? '<td class="bi-num">' + c + '</td>' : '<th scope="row">' + c + '</th>'; }).join('') + '</tr>'; }).join('') : '<tr><td class="bi-empty" colspan="' + headers.length + '">' + esc(empty || 'Sin datos todavía.') + '</td></tr>') + '</tbody></table></div>';
  }
  function kpi(label, value, note) { return '<div class="bi-kpi"><span class="bi-kpi-label">' + esc(label) + '</span><strong class="bi-kpi-value">' + value + '</strong>' + (note ? '<span class="bi-kpi-note">' + note + '</span>' : '') + '</div>'; }
  function card(id, title, help, body) { return '<article class="bi-card" data-bi="' + id + '"><h4 class="bi-card-title">' + esc(title) + '</h4>' + (help ? '<p class="bi-help">' + help + '</p>' : '') + body + '</article>'; }
  function section(id, title, sub, body) { return '<section class="bi-section" id="' + id + '" aria-labelledby="' + id + 'Title"><div class="bi-head"><h3 id="' + id + 'Title">' + esc(title) + '</h3><p class="bi-sub">' + sub + '</p></div>' + body + '</section>'; }
  function notesHtml(list) { list = Array.from(new Set((list || []).filter(Boolean))); return list.length ? '<ul class="bi-notes">' + list.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' : ''; }

  function inicioHtml(data) {
    var r = data.rentabilidad, q = data.quienPaga, e = data.embudo, c = data.colocacion;
    var rent = '<div class="bi-kpis">' + kpi('Intereses cobrados', money(r.total.interest)) + kpi('Comisiones cobradas', money(r.total.commission)) + kpi('Total cobrado', money(r.total.total), r.total.count + ' crédito' + (r.total.count === 1 ? '' : 's') + ' dispersado' + (r.total.count === 1 ? '' : 's')) + '</div><div class="bi-tables">' +
      r.dims.map(function (d) { return table('Rentabilidad ' + d.label.replace(/^Por/, 'por'), [d.label.replace(/^Por /, '').replace(/^./, function (x) { return x.toUpperCase(); }), 'Créditos', 'Intereses', 'Comisiones', 'Total', 'Promedio por crédito'], d.rows.map(function (x) { return [esc(x.label), String(x.count), money(x.interest), money(x.commission), money(x.total), money(x.average)]; }), 'Sin créditos dispersados.'); }).join('') + '</div>';
    var paga = '<p class="bi-disclaimer">Solo para análisis. No se usa para aprobar ni negar créditos.</p><div class="bi-kpis">' + kpi('Créditos analizados', String(q.base)) + kpi('Al corriente', pctText(q.total.currentPct), q.total.current + ' de ' + q.total.count) + kpi('Días de atraso promedio', q.total.avgDpd == null ? '—' : String(q.total.avgDpd)) + '</div><div class="bi-tables">' +
      q.dims.map(function (d) { return table('Quién paga mejor ' + d.label.replace(/^Por/, 'por'), [d.label.replace(/^Por /, '').replace(/ \(CURP\)$/, '').replace(/^./, function (x) { return x.toUpperCase(); }), 'Créditos', '% al corriente', 'Días de atraso promedio'], d.rows.map(function (x) { return [esc(x.label), String(x.count), pctText(x.currentPct), x.avgDpd == null ? '—' : Number(x.avgDpd).toLocaleString('es-MX', { minimumFractionDigits: 1, maximumFractionDigits: 1 })]; }), 'Sin créditos con cuotas exigibles.'); }).join('') + '</div>';
    var funnel = e ? '<div class="bi-kpis">' + kpi('Solicitudes', String(e.solicitudes), money(e.montoSolicitado)) + kpi('Aprobadas', String(e.aprobadas), pctText(e.aprobadasPct) + ' de las solicitudes') + kpi('Dispersadas', String(e.dispersadas), pctText(e.dispersadasDeAprobadasPct) + ' de las aprobadas · ' + pctText(e.dispersadasPct) + ' de las solicitudes') + '</div>' : '<p class="bi-empty">No disponible en esta pantalla.</p>';
    // Mes en curso: solo se rotula (cuenta del día 1 a hoy contra el mes anterior completo); el cálculo no cambia.
    var enCurso = monthEnd(c.current.month) > c.cut;
    var periodo = typeof dashboardFilters !== 'undefined' && dashboardFilters && dashboardFilters.from ? dmy(dashboardFilters.from) + ' a ' + dmy(dashboardFilters.visibleTo || addDays(dashboardFilters.to, -1)) : '';
    var col = '<div class="bi-kpis">' + kpi('Colocación ' + c.current.label + (enCurso ? ' (mes en curso)' : ''), money(c.current.amount), c.current.count + ' crédito' + (c.current.count === 1 ? '' : 's') + (enCurso ? ' al ' + dmy(c.cut) : '') + (c.change == null ? '' : ' · ' + (c.change >= 0 ? '+' : '') + pctText(c.change) + ' contra ' + c.previous.label + (enCurso ? ' completo' : ''))) + kpi('Colocación ' + c.previous.label, money(c.previous.amount), c.previous.count + ' crédito' + (c.previous.count === 1 ? '' : 's')) + kpi('Ticket promedio ' + c.current.label, money(c.current.ticket), 'Mes anterior ' + money(c.previous.ticket)) + kpi('Plazo promedio ' + c.current.label, c.current.avgTerm == null ? '—' : c.current.avgTerm + ' meses', 'Mes anterior ' + (c.previous.avgTerm == null ? '—' : c.previous.avgTerm + ' meses')) + '</div>';
    return section('biInicio', 'Indicadores de negocio', 'Al ' + esc(dmy(data.cut)) + ' · importes en MXN.',
      '<div class="bi-grid">' +
      card('rentabilidad', 'Rentabilidad por operación', 'Toda la cartera: intereses (ordinarios y moratorios) y comisiones (apertura y extensiones) cobrados hasta hoy, sin IVA, de todos los créditos dispersados.', rent) +
      card('quien-paga', 'Quién paga mejor', 'Al corte de hoy: créditos activos con al menos una cuota exigible. Sexo y edad se leen de la CURP.', paga) +
      card('embudo', 'Embudo', 'Periodo' + (periodo ? ' (' + esc(periodo) + ')' : '') + ': solicitudes creadas en el periodo seleccionado arriba y cuántas de ellas llegaron a aprobarse y a dispersarse.', funnel) +
      card('colocacion', 'Colocación del mes', 'Al corte de hoy: monto de los créditos dispersados en el mes calendario, contra el mes anterior completo.' + (enCurso ? ' ' + esc(c.current.label) + ' es mes en curso: cuenta del ' + esc(dmy(c.current.month + '-01')) + ' al ' + esc(dmy(c.cut)) + '.' : ''), col) +
      '</div>');
  }
  function carteraHtml(data) {
    var im = data.imor, co = data.cosechas, ro = data.rolls, last = im.series[im.series.length - 1] || { index: 0, vencida: 0, principal: 0 };
    var imorBody = '<div class="bi-kpis">' + kpi('IMOR al ' + dmy(last.date), pctText(last.index), money(last.vencida) + ' vencido 90+ de ' + money(last.principal)) + '</div>' +
      table('Tendencia mensual del IMOR', ['Mes', 'Corte', 'Cartera total', 'Vencida 90+', 'IMOR'], im.series.map(function (s) { return [esc(s.label), esc(dmy(s.date)), money(s.principal), money(s.vencida), pctText(s.index)]; }));
    var cosBody = table('Cosechas por mes de originación', ['Mes de dispersión', 'Créditos', 'Monto', 'Llegó a 30+', 'Llegó a 60+', 'Llegó a 90+'], co.rows.map(function (r) {
      function cell(p, reached, exposed) { return exposed ? pctText(p) + ' <span class="bi-muted">(' + reached + ' de ' + exposed + ')</span>' : '<span class="bi-muted">Aún sin plazo</span>'; }
      return [esc(r.label), String(r.count), money(r.amount), cell(r.pct30, r.reached30, r.exposed30), cell(r.pct60, r.reached60, r.exposed60), cell(r.pct90, r.reached90, r.exposed90)];
    }), 'Sin créditos dispersados.') + (co.unknown ? '<p class="bi-note">' + co.unknown + ' crédito' + (co.unknown === 1 ? '' : 's') + ' con cuotas pagadas sin un pago registrado que las cubra; para esas cuotas se toma la fecha de corte.</p>' : '');
    var spec = agingSpec();
    var rollBody = table('Movimiento entre rangos de atraso', ['Mes'].concat(spec.slice(0, -1).map(function (s, i) { return s.label + ' → ' + spec[i + 1].label; })), ro.months.map(function (m) {
      return [esc(m.label)].concat(m.transitions.map(function (t) { return t.base ? pctText(t.pct) + ' <span class="bi-muted">(' + t.moved + ' de ' + t.base + ')</span>' : '—'; }));
    }));
    return section('biCartera', 'Indicadores de riesgo de cartera', 'Al ' + esc(dmy(data.cut)) + '. Mismos rangos del Resumen: al corriente, 1–30, 31–60, 61–89 y 90+ (el día 90 ya es vencido).',
      '<div class="bi-grid">' +
      card('imor', 'IMOR', 'Cartera vencida 90+ entre cartera total, al cierre de cada mes.', imorBody) +
      card('cosechas', 'Cosechas', 'Por mes de dispersión, qué porcentaje de créditos llegó alguna vez a 30, 60 y 90 días de atraso. Solo cuentan los créditos que ya tuvieron tiempo de llegar.', cosBody) +
      card('rodamiento', 'Movimiento entre rangos', 'De los créditos en cada rango al cierre del mes anterior, qué porcentaje pasó a un rango de más atraso al cierre del mes.', rollBody) +
      '</div>' + notesHtml(im.notes.concat(ro.notes)));
  }
  function cobranzaHtml(data) {
    var rc = data.recuperacion, pr = data.promesas, list = data.prioridad;
    var rec = table('Recuperación por rango de atraso', ['Rango al ' + dmy(rc.from), 'Créditos', 'Exigible', 'Cobrado', '% recuperado'], rc.rows.map(function (r) { return [esc(r.label), String(r.count), money(r.exigible), money(r.cobrado), pctText(r.pct)]; }).concat([['Total', String(rc.total.count), money(rc.total.exigible), money(rc.total.cobrado), pctText(rc.total.pct)]]));
    var back = table('Regresan al corriente', ['Mes', 'Con atraso al inicio', 'Regresaron al corriente', '%'], data.regresan.map(function (m) { return [esc(m.label), String(m.base), String(m.returned), pctText(m.pct)]; }));
    var prom = pr.total ? '<div class="bi-kpis">' + kpi('Promesas cumplidas', pctText(pr.pct), pr.cumplidas + ' de ' + (pr.cumplidas + pr.incumplidas) + ' con fecha vencida') + kpi('Cumplidas', String(pr.cumplidas), money(pr.montoCumplido)) + kpi('Incumplidas', String(pr.incumplidas), money(pr.montoIncumplido)) + kpi('En curso', String(pr.vigentes), money(pr.montoVigente)) + '</div>' : '<p class="bi-empty">Todavía no hay promesas de pago registradas.</p>';
    var pri = table('Quién cobrar primero', ['Cliente / crédito', 'Días de atraso', 'Monto vencido', 'Rango', 'Saldo de capital'], list.map(function (r) { return ['<button type="button" class="portfolio-link" data-credit="' + esc(r.id) + '" data-action="detail">' + esc(r.name) + '</button><small class="bi-code">' + esc(r.code) + '</small>', String(r.dpd), money(r.vencido), esc(r.range), money(r.outstanding)]; }), 'Sin créditos con atraso.');
    return section('biCobranza', 'Indicadores de cobranza', 'Al ' + esc(dmy(data.cut)) + ' · importes en MXN.',
      '<div class="bi-grid">' +
      card('recuperacion', 'Recuperación por rango', 'Del ' + esc(dmy(addDays(rc.from, 1))) + ' al ' + esc(dmy(rc.to)) + ': lo cobrado contra lo exigible de cada crédito, según su rango de atraso al cierre del mes anterior. Lo cobrado de más (adelantos) no cuenta.', rec) +
      card('regresan', 'Cuántos regresan al corriente', 'Créditos con atraso al cierre del mes anterior que quedaron al corriente o liquidados al cierre del mes.', back) +
      card('promesas', 'Promesas de pago cumplidas', 'Acuerdos de pago registrados en Cobranza. Cumplida: lo pagado entre la fecha del acuerdo y la fecha de compromiso cubre el monto.', prom) +
      card('prioridad', 'Quién cobrar primero', 'Créditos con atraso, primero los de más días y, con los mismos días, los de mayor monto vencido.', pri) +
      '</div>' + notesHtml(rc.notes.concat(data.notes)));
  }

  /* ---------- montaje ---------- */
  function canSee() { return typeof g.can === 'function' && g.can('viewPortfolio') && g.can('viewPatients'); }
  function allCredits() { try { return has('portfolioCredits') ? g.portfolioCredits() : []; } catch (e) { return []; } }
  function mountInicio() {
    var host = g.document && g.document.getElementById && g.document.getElementById('dashboard');
    if (!host || typeof host.querySelector !== 'function') return '';
    var old = host.querySelector('#biInicio'); if (old && old.remove) old.remove();
    var view = typeof dashboardFilters !== 'undefined' && dashboardFilters && dashboardFilters.view || 'general';
    if (!canSee() || (view !== 'general' && view !== 'patients')) return '';
    var html = inicioHtml(inicio({ credits: allCredits(), patients: has('dashboardFilteredPatients') ? g.dashboardFilteredPatients() : [], today: today() }));
    var anchor = host.querySelector('.dashboard-block');
    if (anchor && anchor.insertAdjacentHTML) anchor.insertAdjacentHTML('afterend', html); else host.insertAdjacentHTML('beforeend', html);
    return html;
  }
  function mountPortfolio() {
    var target = g.document && g.document.getElementById && g.document.getElementById('portfolioContent');
    if (!target || typeof target.querySelector !== 'function' || !canSee()) return '';
    var tab = typeof portfolioState !== 'undefined' && portfolioState ? portfolioState.tab : '';
    if (tab !== 'summary' && tab !== 'collections') return '';
    if (tab === 'summary' && target.querySelector('.portfolio-warning[role="alert"]') && !target.querySelector('.portfolio-sheet-dashboard')) return '';
    var credits = allCredits().filter(function (c) { return has('portfolioMatches') ? g.portfolioMatches(c) : true; });
    var cut = has('portfolioAsOf') ? g.portfolioAsOf() : today();
    if (tab === 'summary') { var h = carteraHtml(cartera({ credits: credits, cut: cut })); target.insertAdjacentHTML('beforeend', h); return h; }
    var html = cobranzaHtml(cobranza({ credits: credits, cut: today() }));
    var bar = target.querySelector('.insights-export');
    if (bar && bar.insertAdjacentHTML) bar.insertAdjacentHTML('afterend', html); else target.insertAdjacentHTML('afterbegin', html);
    return html;
  }
  function install() {
    if (g.__pulzzoBiInstalled) return false;
    g.__pulzzoBiInstalled = true;
    if (has('renderDashboard')) { var d = g.renderDashboard; g.renderDashboard = function () { var out = d.apply(this, arguments); try { if (out !== false) mountInicio(); } catch (e) { try { console.error('Pulzzo', e); } catch (_) {} } return out; }; }
    if (has('renderPortfolioBody')) { var p = g.renderPortfolioBody; g.renderPortfolioBody = function () { var out = p.apply(this, arguments); try { mountPortfolio(); } catch (e) { try { console.error('Pulzzo', e); } catch (_) {} } return out; }; }
    return true;
  }

  var api = { rentabilidad: rentabilidad, quienPaga: quienPaga, embudo: embudo, colocacion: colocacion, imor: imor, cosechas: cosechas, rollRates: rollRates, recuperacion: recuperacion, promesas: promesas, promiseStatus: promiseStatus, prioridad: prioridad, inicio: inicio, cartera: cartera, cobranza: cobranza, inicioHtml: inicioHtml, carteraHtml: carteraHtml, cobranzaHtml: cobranzaHtml, curpFacts: curpFacts, ageRange: ageRange, maxDpd: maxDpd, collectedOf: collectedOf, agingSpec: agingSpec, install: install, mountInicio: mountInicio, mountPortfolio: mountPortfolio };
  g.PulzzoBI = api;
  if (g.document && g.document.readyState) install();
})(typeof globalThis !== 'undefined' ? globalThis : window);
