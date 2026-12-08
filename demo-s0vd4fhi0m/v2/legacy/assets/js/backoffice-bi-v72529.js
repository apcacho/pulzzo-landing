/* v72.5.29 · Cuatro indicadores más y dos valores nuevos de Configuración (AP, 05/12/2026:
   «El fondeo igual ponlo en configuración para que se pueda determinar ahorita pon un 12%»).
   - Margen financiero neto (Inicio, junto a la rentabilidad por operación), por mes y por segmento.
   - Pérdida esperada y reservas por rango de atraso, Primer pago no pagado e IMOR ajustado (Cartera › Resumen).
   - Costo de fondeo y % de reserva por rango: valores de Configuración que solo usa este módulo.
   Los indicadores son de solo lectura: no cambian créditos, pagos, cuotas, tasas ni el motor de dinero.
   Lo único que se guarda es la versión de Configuración que crea un administrador, en el mismo historial
   de versiones de siempre (configSaveChange, alcance «solo créditos nuevos», vigencia hoy). */
(function (root) {
  'use strict';
  var g = root;
  function has(name) { return typeof g[name] === 'function'; }
  function bi() { return g.PulzzoBI || null; }
  function num(v, d) { return has('dispersionNumber') ? g.dispersionNumber(v, d == null ? 0 : d) : (Number.isFinite(Number(v)) ? Number(v) : (d || 0)); }
  function cents(v) { return has('roundToCents') ? g.roundToCents(v) : Math.round((Number(v) || 0) * 100) / 100; }
  function iso(v) { return has('portfolioDate') ? g.portfolioDate(v) : String(v || '').slice(0, 10); }
  function today() { return has('portfolioToday') ? g.portfolioToday() : new Date().toISOString().slice(0, 10); }
  function money(v) { return has('portfolioFormatMoney') ? g.portfolioFormatMoney(v) : '$' + (Number(v) || 0).toFixed(2); }
  function dmy(v) { var s = iso(v); if (!s) return ''; var p = s.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  function esc(v) { return has('escapeHtml') ? g.escapeHtml(String(v == null ? '' : v)) : String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pct(part, whole) { return whole > 0 ? Math.round(part / whole * 1000) / 10 : null; }
  function pctText(v) { return v == null ? '—' : Number(v).toLocaleString('es-MX', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%'; }
  function rateText(fraction) { return has('configShiftDecimal') ? g.configShiftDecimal(fraction, 2) + '%' : (Math.round(fraction * 10000) / 100) + '%'; }
  function days(from, to) { var a = iso(from), b = iso(to); if (!a || !b) return null; return Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 86400000); }
  function addDays(date, n) { var d = new Date(iso(date) + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function shiftMonth(ym, k) { var p = String(ym).split('-'); var d = new Date(Date.UTC(Number(p[0]), Number(p[1]) - 1 + k, 1)); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0'); }
  function monthEnd(ym) { var p = ym.split('-').map(Number); return ym + '-' + String(new Date(Date.UTC(p[0], p[1], 0)).getUTCDate()).padStart(2, '0'); }
  var MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  function monthLabel(ym) { var p = String(ym).split('-'); return MONTHS[Number(p[1]) - 1] + ' ' + p[0]; }
  function terms(credit) { return credit && credit.terms || {}; }
  function record(credit) { return credit && credit.record || {}; }

  /* ---------- valores de Configuración (solo para indicadores) ---------- */
  var FUNDING_KEY = 'fundingCostAnnualRate';
  var RESERVE_KEYS = ['reserveCurrentRate', 'reserveD30Rate', 'reserveD60Rate', 'reserveD89Rate', 'reserveD90Rate'];
  var KEYS = [FUNDING_KEY].concat(RESERVE_KEYS);
  var FALLBACK = { fundingCostAnnualRate: 0.12, reserveCurrentRate: 0.02, reserveD30Rate: 0.1, reserveD60Rate: 0.45, reserveD89Rate: 0.65, reserveD90Rate: 1 };
  function baseValue(key) { return typeof CONFIG_BASE !== 'undefined' && CONFIG_BASE && Object.prototype.hasOwnProperty.call(CONFIG_BASE, key) ? CONFIG_BASE[key] : FALLBACK[key]; }
  /* Valores vigentes a una fecha (versiones de Configuración con vigencia hasta esa fecha). */
  function settings(date) {
    var out = { error: '' };
    var rules = null;
    try { if (has('configResolveRules')) rules = g.configResolveRules(null, iso(date) || today()); } catch (e) { out.error = 'No se pudo leer la Configuración; se usan los valores por omisión.'; }
    KEYS.forEach(function (k) { var v = rules && typeof rules[k] === 'number' && Number.isFinite(rules[k]) ? rules[k] : baseValue(k); out[k] = v; });
    return out;
  }

  /* ---------- copias de las dimensiones de v72.5.28 (mismos nombres de segmento) ---------- */
  function productType(c) { return String(terms(c).interestCalculationBase || (record(c).application || {}).interestCalculationBase || '') === 'global' ? 'Global' : 'Insoluto'; }
  function termMonths(c) { var n = Math.round(num(terms(c).termMonths, 0)); return n > 0 ? n : null; }
  function termLabel(c) { var n = termMonths(c); return n ? n + (n === 1 ? ' mes' : ' meses') : 'Sin plazo'; }
  function creditAmount(c) { var t = terms(c); return cents(num(t.totalFinancedAmount, 0) || num(t.approvedAmount, 0)); }
  var AMOUNT_RANGES = [[0, 25000, 'Hasta $25,000.00'], [25000.005, 50000, '$25,000.01 a $50,000.00'], [50000.005, 100000, '$50,000.01 a $100,000.00'], [100000.005, Infinity, 'Más de $100,000.00']];
  function amountRange(c) { var a = creditAmount(c); for (var i = 0; i < AMOUNT_RANGES.length; i++) if (a >= AMOUNT_RANGES[i][0] && a <= AMOUNT_RANGES[i][1]) return AMOUNT_RANGES[i][2]; return 'Sin monto'; }
  function specialty(c) { var a = record(c).application || {}; var s = String(a.specialty || (Array.isArray(a.specialties) && a.specialties[0]) || '').trim(); return s || 'Sin especialidad'; }
  function providerName(c) { return has('portfolioProviderKey') ? g.portfolioProviderKey(c) : String(terms(c).provider || 'Sin doctor o clínica'); }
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
  function clinicOf(c) { var a = record(c).application || {}; var explicit = String(a.clinicName || a.hospitalName || '').trim(); if (explicit) return explicit; var n = providerName(c); return providerIsClinic(n) ? n : 'Sin clínica (doctor independiente)'; }
  function doctorOf(c) { var n = providerName(c); return providerIsClinic(n) ? 'Sin doctor (pago a clínica)' : n; }
  var DIMENSIONS = [['tipo', 'Por tipo', productType], ['plazo', 'Por plazo', termLabel], ['monto', 'Por rango de monto', amountRange], ['especialidad', 'Por especialidad', specialty], ['clinica', 'Por clínica', clinicOf], ['doctor', 'Por doctor', doctorOf]];

  function dpdOf(c, date) { return has('portfolioCreditDpd') ? g.portfolioCreditDpd(c, date) : 0; }
  function agingSpec() { var B = bi(); return B && B.agingSpec ? B.agingSpec() : []; }
  function agingIndex(dpd, spec) { var n = Number(dpd) || 0; for (var i = 0; i < spec.length; i++) if (n >= spec[i].min && n <= spec[i].max) return i; return n <= 0 ? 0 : spec.length - 1; }
  function dispersionDate(c) { return has('portfolioRecordDispersionDate') ? g.portfolioRecordDispersionDate(record(c)) : ''; }

  /* Cartera reconstruida al cierre de una fecha: mismo método que el IMOR de v72.5.28. */
  function bookAt(credits, date, cache) {
    if (cache && cache[date]) return cache[date];
    var out;
    if (date >= today()) out = { credits: credits, notes: [] };
    else if (has('portfolioReplayBook')) out = g.portfolioReplayBook(credits, date);
    else out = { credits: [], notes: ['No se pudo reconstruir la cartera a esta fecha.'] };
    if (cache) cache[date] = out;
    return out;
  }
  /* v72.5.30: un crédito castigado a la fecha ya no tiene saldo en la cartera vigente. */
  function castigado(c, date) { return has('portfolioIsCastigado') ? !!g.portfolioIsCastigado(c, date) : false; }
  function capitalOf(c, date) { return c && !c.settled && !(date && castigado(c, date)) ? cents(num(c.outstanding, 0)) : 0; }
  function collectedTotal(c) { var B = bi(); if (!c || !B || !B.collectedOf) return { interest: 0, commission: 0 }; var x = B.collectedOf(c); return { interest: x.interest, commission: x.commission }; }

  /* ---------- 2) Margen financiero neto ----------
     Por crédito y por mes:
       cobrado del mes  = intereses y comisiones cobrados (sin IVA, igual que Rentabilidad) al cierre del mes
                          menos lo cobrado al cierre del mes anterior;
       saldo promedio   = (saldo de capital al cierre del mes anterior + saldo de capital al cierre del mes) ÷ 2;
       costo de fondeo  = saldo promedio × tasa anual de Configuración vigente al cierre del mes × días del mes ÷ 360;
       margen neto      = cobrado del mes − costo de fondeo.
     El mes en curso llega hasta el corte. Todo se redondea al centavo por crédito y mes, así los totales
     por mes y por segmento suman lo mismo. */
  function margen(credits, cut, cache, months) {
    cut = iso(cut) || today(); months = months || 6; cache = cache || {};
    var notes = [], items = [], pts = [];
    for (var i = months - 1; i >= 0; i--) { var ym = shiftMonth(cut.slice(0, 7), -i), end = monthEnd(ym); pts.push({ month: ym, label: monthLabel(ym), from: monthEnd(shiftMonth(ym, -1)), to: end < cut ? end : cut }); }
    var series = pts.map(function (pt) {
      var b0 = bookAt(credits, pt.from, cache), b1 = bookAt(credits, pt.to, cache);
      notes = notes.concat(b0.notes || [], b1.notes || []);
      var before = {}; (b0.credits || []).forEach(function (c) { before[c.id] = c; });
      var rate = settings(pt.to)[FUNDING_KEY], n = days(pt.from, pt.to) || 0;
      var row = { month: pt.month, label: pt.label, from: pt.from, to: pt.to, days: n, rate: rate, interest: 0, commission: 0, collected: 0, average: 0, funding: 0, margin: 0, count: 0 };
      (b1.credits || []).forEach(function (c1) {
        var c0 = before[c1.id] || null, got1 = collectedTotal(c1), got0 = c0 ? collectedTotal(c0) : { interest: 0, commission: 0 };
        var interest = cents(got1.interest - got0.interest), commission = cents(got1.commission - got0.commission);
        var average = cents((capitalOf(c0, pt.from) + capitalOf(c1, pt.to)) / 2);
        if (!(average > 0) && !interest && !commission) return;
        var funding = cents(average * rate * n / 360);
        var it = { credit: c1, month: pt.month, days: n, interest: interest, commission: commission, collected: cents(interest + commission), average: average, funding: funding, margin: cents(interest + commission - funding) };
        items.push(it);
        row.count++; row.interest = cents(row.interest + interest); row.commission = cents(row.commission + commission); row.average = cents(row.average + average); row.funding = cents(row.funding + funding);
      });
      row.collected = cents(row.interest + row.commission); row.margin = cents(row.collected - row.funding);
      row.marginPct = row.average > 0 && n > 0 ? Math.round(row.margin / row.average * 360 / n * 1000) / 10 : null;
      return row;
    });
    var totalDays = pts.length ? days(pts[0].from, pts[pts.length - 1].to) : 0;
    function fin(label, list) {
      var ids = {}; list.forEach(function (i) { ids[i.credit.id] = true; });
      var collected = cents(list.reduce(function (s, i) { return s + i.collected; }, 0)), funding = cents(list.reduce(function (s, i) { return s + i.funding; }, 0));
      var average = totalDays > 0 ? cents(list.reduce(function (s, i) { return s + i.average * i.days; }, 0) / totalDays) : 0;
      var margin = cents(collected - funding);
      return { label: label, count: Object.keys(ids).length, collected: collected, funding: funding, average: average, margin: margin, marginPct: average > 0 && totalDays > 0 ? Math.round(margin / average * 360 / totalDays * 1000) / 10 : null, sortKey: margin };
    }
    function group(keyFn) {
      var map = new Map();
      items.forEach(function (it) { var k = keyFn(it.credit); if (!map.has(k)) map.set(k, []); map.get(k).push(it); });
      return Array.from(map.entries()).map(function (e) { return fin(e[0], e[1]); }).sort(function (a, b) { return b.sortKey - a.sortKey || String(a.label).localeCompare(String(b.label), 'es'); });
    }
    return { cut: cut, from: pts.length ? pts[0].from : cut, to: cut, days: totalDays, rate: settings(cut)[FUNDING_KEY], series: series, total: fin('Total', items), dims: DIMENSIONS.map(function (d) { return { id: d[0], label: d[1], rows: group(d[2]) }; }), notes: Array.from(new Set(notes)) };
  }

  /* ---------- 3) Pérdida esperada y reservas por rango ----------
     Saldo de capital de los créditos activos al corte, por rango de atraso (los mismos del Resumen),
     por el % de reserva de Configuración vigente al corte. No incluye intereses ni IVA por cobrar. */
  function reservas(credits, cut, cache) {
    cut = iso(cut) || today();
    var spec = agingSpec(), set = settings(cut), book = bookAt(credits, cut, cache || {});
    if (spec.length !== RESERVE_KEYS.length) return { cut: cut, computable: false, rows: [], notes: ['Los rangos de atraso no coinciden con los porcentajes de reserva; no se calculó.'] };
    var rows = spec.map(function (s, i) { return { id: s.id, label: s.label, key: RESERVE_KEYS[i], rate: set[RESERVE_KEYS[i]], count: 0, capital: 0, reserve: 0 }; });
    (book.credits || []).forEach(function (c) { if (c.settled || castigado(c, cut) || !(num(c.outstanding, 0) > 0)) return; var r = rows[agingIndex(dpdOf(c, cut), spec)]; r.count++; r.capital = cents(r.capital + capitalOf(c, cut)); });
    rows.forEach(function (r) { r.reserve = cents(r.capital * r.rate); });
    var capital = cents(rows.reduce(function (s, r) { return s + r.capital; }, 0)), reserve = cents(rows.reduce(function (s, r) { return s + r.reserve; }, 0));
    var vencida = rows[rows.length - 1].capital;
    return { cut: cut, computable: true, rows: rows, count: rows.reduce(function (s, r) { return s + r.count; }, 0), capital: capital, reserve: reserve, reservePct: pct(reserve, capital), vencida: vencida, coverage: pct(reserve, vencida), notes: (book.notes || []).concat(set.error ? [set.error] : []) };
  }

  /* ---------- 4) Primer pago no pagado (30 días) ----------
     Créditos dispersados al corte cuya primera cuota ya tuvo 30 días para pagarse.
     Llegó a 30 días: la primera cuota se pagó con 30 días de atraso o más, o sigue sin pagarse con 30 días o más.
     Se usa la misma fecha real de pago por cuota que las Cosechas (PulzzoBI.maxDpd, solo con la primera cuota). */
  function primerPago(credits, cut) {
    cut = iso(cut) || today();
    var B = bi(), items = [], unknown = 0, waiting = 0;
    credits.forEach(function (c) {
      var d = dispersionDate(c); if (!d || d > cut) return;
      var rows = (c.installments || []).filter(function (r) { return r && r.date; }).slice().sort(function (a, b) { return a.date.localeCompare(b.date); });
      if (!rows.length) return;
      var first = rows[0];
      if (addDays(first.date, 30) > cut) { waiting++; return; }
      var m = B && B.maxDpd ? B.maxDpd(Object.assign({}, c, { installments: [first] }), cut) : { dpd: 0, unknown: true };
      if (m.unknown) unknown++;
      items.push({ credit: c, month: d.slice(0, 7), firstDue: first.date, dpd: m.dpd, reached: m.dpd >= 30 });
    });
    function fin(label, list, extra) { var r = list.filter(function (i) { return i.reached; }).length; return Object.assign({ label: label, exposed: list.length, reached: r, pct: pct(r, list.length), sortKey: list.length }, extra || {}); }
    function group(keyFn, sortByMonth) {
      var map = new Map(); items.forEach(function (it) { var k = keyFn(it); if (!map.has(k)) map.set(k, []); map.get(k).push(it); });
      var out = Array.from(map.entries()).map(function (e) { return fin(sortByMonth ? monthLabel(e[0]) : e[0], e[1], sortByMonth ? { month: e[0] } : null); });
      return out.sort(sortByMonth ? function (a, b) { return b.month.localeCompare(a.month); } : function (a, b) { return (b.pct || 0) - (a.pct || 0) || b.exposed - a.exposed || String(a.label).localeCompare(String(b.label), 'es'); });
    }
    return { cut: cut, total: fin('Total', items), waiting: waiting, unknown: unknown, cosechas: group(function (i) { return i.month; }, true), clinicas: group(function (i) { return clinicOf(i.credit); }), doctores: group(function (i) { return doctorOf(i.credit); }) };
  }

  /* ---------- 5) IMOR ajustado (v72.5.30) ----------
     Al cierre de cada mes (los últimos 6, el mes en curso hasta el corte):
       cartera total = saldo de capital de los créditos activos no castigados (igual que el IMOR);
       vencida 90+   = de esa cartera, el saldo de los créditos con 90 días o más de atraso;
       castigos      = saldo de capital castigado con fecha de castigo en los 12 meses anteriores al cierre
                       (después del mismo día del año anterior y hasta el cierre);
       IMOR ajustado = (vencida 90+ + castigos) ÷ (cartera total + castigos).
     Sin castigos en esos 12 meses es igual al IMOR. */
  function yearBefore(date) { var p = String(date).split('-'); return (Number(p[0]) - 1) + '-' + p[1] + '-' + p[2]; }
  function castigosBetween(credits, from, to) {
    var total = 0, count = 0;
    (credits || []).forEach(function (c) {
      var k = has('portfolioCastigoOf') ? g.portfolioCastigoOf(c) : null; if (!k) return;
      var d = iso(k.date); if (!d || d <= from || d > to) return;
      count++; total += num(k.saldoCapital, 0);
    });
    return { count: count, capital: cents(total) };
  }
  function imorAjustado(credits, cut, cache) {
    cut = iso(cut) || today(); cache = cache || {};
    var notes = [], pts = [];
    for (var i = 5; i >= 0; i--) { var ym = shiftMonth(cut.slice(0, 7), -i), end = monthEnd(ym); pts.push({ month: ym, label: monthLabel(ym), end: end < cut ? end : cut }); }
    var series = pts.map(function (pt) {
      var book = bookAt(credits || [], pt.end, cache); notes = notes.concat(book.notes || []);
      var active = (book.credits || []).filter(function (c) { return !c.settled && !castigado(c, pt.end); });
      var principal = cents(active.reduce(function (s, c) { return s + num(c.outstanding, 0); }, 0));
      var vencida = cents(active.filter(function (c) { return dpdOf(c, pt.end) >= 90; }).reduce(function (s, c) { return s + num(c.outstanding, 0); }, 0));
      var k = castigosBetween(credits, yearBefore(pt.end), pt.end);
      var adjusted = pct(vencida + k.capital, principal + k.capital);
      return { month: pt.month, label: pt.label, date: pt.end, principal: principal, vencida: vencida, castigos: k.capital, castigosCount: k.count, imor: principal > 0 ? Math.round(vencida / principal * 1000) / 10 : 0, index: adjusted == null ? 0 : adjusted };
    });
    var last = series[series.length - 1];
    return { computable: true, cut: cut, series: series, last: last, sinCastigos: !(last && last.castigos > 0), notes: Array.from(new Set(notes)) };
  }

  /* ---------- presentación ---------- */
  function table(caption, headers, rows, empty) {
    return '<div class="bi-scroll" tabindex="0" role="region" aria-label="' + esc(caption) + '"><table class="bi-table"><caption class="bi-caption">' + esc(caption) + '</caption><thead><tr>' + headers.map(function (h, i) { return '<th scope="col"' + (i ? ' class="bi-num"' : '') + '>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      (rows.length ? rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return i ? '<td class="bi-num">' + c + '</td>' : '<th scope="row">' + c + '</th>'; }).join('') + '</tr>'; }).join('') : '<tr><td class="bi-empty" colspan="' + headers.length + '">' + esc(empty || 'Sin datos todavía.') + '</td></tr>') + '</tbody></table></div>';
  }
  function kpi(label, value, note) { return '<div class="bi-kpi"><span class="bi-kpi-label">' + esc(label) + '</span><strong class="bi-kpi-value">' + value + '</strong>' + (note ? '<span class="bi-kpi-note">' + note + '</span>' : '') + '</div>'; }
  function card(id, title, help, body) { return '<article class="bi-card" data-bi="' + id + '"><h4 class="bi-card-title">' + esc(title) + '</h4>' + (help ? '<p class="bi-help">' + help + '</p>' : '') + body + '</article>'; }
  function notesHtml(list) { list = Array.from(new Set((list || []).filter(Boolean))); return list.length ? '<ul class="bi-notes">' + list.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' : ''; }

  function margenHtml(m) {
    var t = m.total;
    var head = '<div class="bi-kpis">' + kpi('Margen neto · últimos 6 meses', money(t.margin), pctText(t.marginPct) + ' anual sobre el saldo promedio') + kpi('Cobrado (intereses y comisiones)', money(t.collected), 'Del ' + esc(dmy(addDays(m.from, 1))) + ' al ' + esc(dmy(m.to))) + kpi('Costo de fondeo', money(t.funding), 'Tasa vigente ' + esc(rateText(m.rate)) + ' anual') + kpi('Saldo promedio', money(t.average), 'Saldo de capital promedio del periodo') + '</div>';
    var byMonth = table('Margen financiero neto por mes', ['Mes', 'Días', 'Tasa de fondeo', 'Saldo promedio', 'Cobrado', 'Costo de fondeo', 'Margen neto', 'Margen anual'], m.series.map(function (s) { return [esc(s.label), String(s.days), esc(rateText(s.rate)), money(s.average), money(s.collected), money(s.funding), money(s.margin), pctText(s.marginPct)]; }));
    var bySeg = '<div class="bi-tables">' + m.dims.map(function (d) { return table('Margen neto ' + d.label.replace(/^Por/, 'por'), [d.label.replace(/^Por /, '').replace(/^./, function (x) { return x.toUpperCase(); }), 'Créditos', 'Saldo promedio', 'Cobrado', 'Costo de fondeo', 'Margen neto', 'Margen anual'], d.rows.map(function (x) { return [esc(x.label), String(x.count), money(x.average), money(x.collected), money(x.funding), money(x.margin), pctText(x.marginPct)]; }), 'Sin créditos con saldo o cobros en el periodo.'); }).join('') + '</div>';
    return card('margen', 'Margen financiero neto', 'Toda la cartera: intereses (ordinarios y moratorios) y comisiones cobrados, sin IVA, menos el costo de fondeo. Saldo promedio del mes: saldo de capital al cierre del mes anterior más saldo de capital al cierre del mes, entre 2. Costo de fondeo: saldo promedio × tasa anual de Configuración × días del mes ÷ 360. El mes en curso llega hasta hoy. Margen anual: margen entre saldo promedio, llevado a 360 días.', head + byMonth + bySeg + notesHtml(m.notes));
  }
  function imorAjustadoHtml(x) {
    var help = 'Cartera vencida 90+ más castigos de los últimos 12 meses, entre cartera total más esos castigos.';
    if (!x || !x.computable || !x.last) return card('imor-ajustado', 'IMOR ajustado', help, '<p class="bi-empty">No se puede calcular.</p>');
    var l = x.last;
    var head = '<div class="bi-kpis">' + kpi('IMOR ajustado al ' + esc(dmy(l.date)), pctText(l.index), '(' + money(l.vencida) + ' vencido 90+ + ' + money(l.castigos) + ' castigado) de ' + money(cents(l.principal + l.castigos))) + kpi('IMOR al ' + esc(dmy(l.date)), pctText(l.imor), money(l.vencida) + ' vencido 90+ de ' + money(l.principal)) + '</div>';
    var same = x.sinCastigos ? '<p class="bi-note">Sin castigos en los últimos 12 meses: el IMOR ajustado es igual al IMOR.</p>' : '';
    var trend = table('Tendencia mensual del IMOR ajustado', ['Mes', 'Corte', 'Cartera total', 'Vencida 90+', 'Castigos 12 meses', 'IMOR', 'IMOR ajustado'], x.series.map(function (s) { return [esc(s.label), esc(dmy(s.date)), money(s.principal), money(s.vencida), money(s.castigos), pctText(s.imor), pctText(s.index)]; }));
    return card('imor-ajustado', 'IMOR ajustado', help, head + same + trend + notesHtml(x.notes));
  }
  function castigosHtml(r) {
    var help = 'Créditos dados de baja como pérdida (90 días o más de atraso). Ya no cuentan en la cartera vigente; siguen en cobranza y lo que pagan después del castigo es recuperación.';
    if (!r) return card('castigos', 'Castigos y recuperación', help, '<p class="bi-empty">No se puede calcular.</p>');
    var head = '<div class="bi-kpis">' + kpi('Total castigado', money(r.capital), r.count + ' crédito' + (r.count === 1 ? '' : 's') + ' al ' + esc(dmy(r.cut))) + kpi('Recuperación de castigados', money(r.recovered), r.pct == null ? 'Sin castigos' : pctText(r.pct) + ' de lo castigado') + '</div>';
    var rows = r.rows.map(function (x) { return [esc(x.code), esc(dmy(x.date)), String(x.dpd), money(x.capital), money(x.recovered)]; });
    return card('castigos', 'Castigos y recuperación', help, head + table('Créditos castigados', ['Crédito', 'Fecha de castigo', 'Días de atraso', 'Saldo castigado', 'Recuperado'], rows, 'Sin créditos castigados.'));
  }
  function primerPagoHtml(p) {
    function cell(x) { return x.exposed ? pctText(x.pct) + ' <span class="bi-muted">(' + x.reached + ' de ' + x.exposed + ')</span>' : '—'; }
    var head = '<div class="bi-kpis">' + kpi('Primer pago no pagado a 30 días', pctText(p.total.pct), p.total.reached + ' de ' + p.total.exposed + ' créditos') + kpi('Aún sin 30 días', String(p.waiting), 'Créditos cuya primera cuota no cumple 30 días') + '</div>';
    var rows = function (list) { return list.map(function (x) { return [esc(x.label), String(x.exposed), String(x.reached), cell(x)]; }); };
    var heads = function (first) { return [first, 'Créditos', 'Llegaron a 30 días', '%']; };
    var body = head + '<div class="bi-tables">' + table('Primer pago no pagado por cosecha', heads('Mes de dispersión'), rows(p.cosechas), 'Sin créditos con primera cuota de 30 días o más.') + table('Primer pago no pagado por clínica', heads('Clínica'), rows(p.clinicas), 'Sin créditos con primera cuota de 30 días o más.') + table('Primer pago no pagado por doctor', heads('Doctor'), rows(p.doctores), 'Sin créditos con primera cuota de 30 días o más.') + '</div>' +
      (p.unknown ? '<p class="bi-note">' + p.unknown + ' crédito' + (p.unknown === 1 ? '' : 's') + ' con la primera cuota pagada sin un pago registrado que la cubra; se toma la fecha de corte.</p>' : '');
    return card('primer-pago', 'Primer pago no pagado', 'De los créditos cuya primera cuota venció hace 30 días o más, qué porcentaje la pagó con 30 días de atraso o más, o todavía no la paga.', body);
  }
  function reservasHtml(r) {
    if (!r.computable) return card('reservas', 'Pérdida esperada y reservas', '', '<p class="bi-empty">No se puede calcular.</p>' + notesHtml(r.notes));
    var head = '<div class="bi-kpis">' + kpi('Pérdida esperada (reserva)', money(r.reserve), pctText(r.reservePct) + ' de la cartera de ' + money(r.capital)) + kpi('Cobertura de vencida 90+', pctText(r.coverage), 'Reserva entre ' + money(r.vencida) + ' vencido 90+') + '</div>';
    var rows = r.rows.map(function (x) { return [esc(x.label), String(x.count), money(x.capital), esc(rateText(x.rate)), money(x.reserve)]; }).concat([['Total', String(r.count), money(r.capital), pctText(r.reservePct), money(r.reserve)]]);
    return card('reservas', 'Pérdida esperada y reservas', 'Saldo de capital al ' + esc(dmy(r.cut)) + ' de cada rango de atraso por su % de reserva de Configuración. No incluye intereses ni IVA por cobrar.', '<p class="bi-disclaimer">Estimación interna; debe validarla el contador.</p>' + head + table('Reservas por rango de atraso', ['Rango', 'Créditos', 'Saldo de capital', '% de reserva', 'Reserva estimada'], rows) + notesHtml(r.notes));
  }

  /* ---------- Configuración › Cartera › Indicadores ---------- */
  var LABELS = { fundingCostAnnualRate: 'Costo de fondeo (tasa anual)', reserveCurrentRate: 'Reserva · al corriente', reserveD30Rate: 'Reserva · 1–30 días', reserveD60Rate: 'Reserva · 31–60 días', reserveD89Rate: 'Reserva · 61–89 días', reserveD90Rate: 'Reserva · 90+ días' };
  function canEdit() { return typeof g.can === 'function' && g.can('settings'); }
  function configCard() {
    var s = settings(today()), admin = canEdit();
    var current = '<dl class="cfg-current">' + KEYS.map(function (k) { return '<div><dt>' + esc(LABELS[k]) + '</dt><dd>' + esc(rateText(s[k])) + '</dd></div>'; }).join('') + '</dl>';
    var fields = KEYS.map(function (k) { var id = 'bi2-' + k; var v = has('configShiftDecimal') ? g.configShiftDecimal(s[k], 2) : String(Math.round(s[k] * 10000) / 100); return '<label class="field" for="' + id + '"><span>' + esc(LABELS[k]) + '</span><span class="cfg-unit-input"><input id="' + id + '" type="number" inputmode="decimal" min="0" max="100" step="any" value="' + esc(v) + '" required' + (admin ? '' : ' disabled') + '><span class="cfg-unit" aria-hidden="true">%</span></span></label>'; }).join('');
    var editor = admin ? '<div class="bi2-config-fields">' + fields + '</div><div class="bi2-config-actions"><button type="button" class="btn btn-primary btn-sm" data-bi2-action="save-config">Guardar valores</button></div><p id="bi2ConfigEstado" class="cfg-helper" role="status" aria-live="polite"></p>' : '<p class="pill pill-gray">Solo consulta. Solo el administrador puede cambiar estos valores.</p>';
    return '<section class="cfg-policy cfg-rules-card" data-bi2-config><div class="cfg-rules-head"><div><h3>Valores para indicadores</h3><p class="cfg-helper">Solo se usan en los indicadores de Inicio y de Cartera › Resumen. No cambian cuotas, tasas ni ningún monto de los créditos. Cada cambio crea una versión en el Historial de configuración, con vigencia desde hoy.</p></div></div>' + current +
      '<p class="cfg-helper">Costo de fondeo: lo que cuesta por año el dinero con el que se otorgan los créditos. Se usa en el Margen financiero neto.</p><p class="cfg-helper">Reservas: % del saldo de capital de cada rango de atraso que se espera perder. Se usa en Pérdida esperada y reservas. Estimación interna; debe validarla el contador.</p>' + editor + '</section>';
  }
  /* Guarda con el mismo mecanismo de versiones de Configuración (historial con autor, fecha, vigencia y valor anterior). */
  function saveSettings(values) {
    if (!canEdit()) return { ok: false, error: 'Solo el administrador puede cambiar estos valores.' };
    if (!has('configPreviewChange') || !has('configSaveChange')) return { ok: false, error: 'La Configuración no está disponible.' };
    var now = settings(today()), patch = {};
    KEYS.forEach(function (k) { if (values && Object.prototype.hasOwnProperty.call(values, k) && values[k] !== now[k]) patch[k] = values[k]; });
    if (!Object.keys(patch).length) return { ok: true, unchanged: true };
    var input = { patch: patch, scope: 'newonly', effectiveDate: has('today') ? g.today() : today(), selectedIds: [], authorized: false, authorizationReference: '' };
    var preview;
    try { preview = g.configPreviewChange(input); } catch (e) { return { ok: false, error: e && e.message || 'Revisa los valores.' }; }
    var result = g.configSaveChange(input, preview.revision, preview.token);
    if (!result || !result.ok) return result || { ok: false, error: 'No se pudo guardar.' };
    if (has('addAudit')) {
      var before = {}, after = {};
      Object.keys(patch).forEach(function (k) { before[LABELS[k]] = rateText(now[k]); after[LABELS[k]] = rateText(patch[k]); });
      try { g.addAudit('Valores para indicadores actualizados', 'Configuración', Object.keys(patch).map(function (k) { return LABELS[k] + ': ' + rateText(now[k]) + ' → ' + rateText(patch[k]); }).join(' · ') + ' · versión ' + result.versionId, 'configuracion', before, after); } catch (e) { try { console.error('Pulzzo', e); } catch (_) {} }
    }
    return { ok: true, versionId: result.versionId, patch: patch };
  }
  function readForm() {
    var doc = g.document, out = {};
    KEYS.forEach(function (k) {
      var node = doc && doc.getElementById && doc.getElementById('bi2-' + k);
      var raw = node ? node.value : '';
      var label = LABELS[k].toLowerCase();
      if (has('configParseNumber')) g.configParseNumber(raw, { label: label, percent: true, min: 0, max: 100 });
      var text = String(raw == null ? '' : raw).trim().replace(/\s+/g, '').replace(/,/g, '');
      var n = has('configShiftDecimal') ? Number(g.configShiftDecimal(text, -2)) : Number(text) / 100;
      if (!Number.isFinite(n) || n < 0 || n > 1) throw Error('Escribe ' + label + ' en porcentaje, de 0 a 100.');
      out[k] = n;
    });
    return out;
  }
  function submitForm() {
    var status = g.document && g.document.getElementById && g.document.getElementById('bi2ConfigEstado'), text, result;
    try { result = saveSettings(readForm()); } catch (e) { result = { ok: false, error: e && e.message || 'Revisa los valores.' }; }
    text = !result.ok ? result.error : result.unchanged ? 'Los valores no cambiaron.' : 'Valores guardados en la versión ' + result.versionId + '. Quedan en el Historial de configuración.';
    if (result.ok && !result.unchanged && has('renderSettings')) { try { g.renderSettings(); } catch (e) { try { console.error('Pulzzo', e); } catch (_) {} } status = g.document && g.document.getElementById && g.document.getElementById('bi2ConfigEstado'); }
    if (status) status.textContent = text;
    if (has('toast')) g.toast(text);
    return result;
  }

  /* ---------- montaje: dentro de las secciones de v72.5.28 ---------- */
  function canSee() { return typeof g.can === 'function' && g.can('viewPortfolio') && g.can('viewPatients'); }
  function allCredits() { try { return has('portfolioCredits') ? g.portfolioCredits() : []; } catch (e) { return []; } }
  function place(host, afterSel, id, html) {
    if (!host || typeof host.querySelector !== 'function') return false;
    var old = host.querySelector('[data-bi="' + id + '"]'); if (old && old.remove) old.remove();
    var anchor = host.querySelector(afterSel);
    if (anchor && anchor.insertAdjacentHTML) { anchor.insertAdjacentHTML('afterend', html); return true; }
    var grid = host.querySelector('.bi-grid'); if (grid && grid.insertAdjacentHTML) { grid.insertAdjacentHTML('beforeend', html); return true; }
    return false;
  }
  function mountInicio() {
    var doc = g.document; if (!doc || !doc.getElementById || !canSee()) return '';
    var host = doc.getElementById('biInicio'); if (!host) return '';
    var html = margenHtml(margen(allCredits(), today(), {}));
    place(host, '[data-bi="rentabilidad"]', 'margen', html);
    return html;
  }
  function mountPortfolio() {
    var doc = g.document; if (!doc || !doc.getElementById || !canSee()) return '';
    var tab = typeof portfolioState !== 'undefined' && portfolioState ? portfolioState.tab : '';
    if (tab !== 'summary') return '';
    var host = doc.getElementById('biCartera'); if (!host) return '';
    var credits = allCredits().filter(function (c) { return has('portfolioMatches') ? g.portfolioMatches(c) : true; });
    var cut = has('portfolioAsOf') ? g.portfolioAsOf() : today(), cache = {};
    var a = imorAjustadoHtml(imorAjustado(credits, cut, cache)), k = castigosHtml(g.PulzzoCastigos && g.PulzzoCastigos.resumen ? g.PulzzoCastigos.resumen(credits, cut) : null), b = primerPagoHtml(primerPago(credits, cut)), c = reservasHtml(reservas(credits, cut, cache));
    place(host, '[data-bi="imor"]', 'imor-ajustado', a);
    place(host, '[data-bi="imor-ajustado"]', 'castigos', k);
    place(host, '[data-bi="cosechas"]', 'primer-pago', b);
    place(host, '[data-bi="rodamiento"]', 'reservas', c);
    return a + k + b + c;
  }
  function onClick(ev) {
    var t = ev && ev.target, btn = t && t.closest ? t.closest('[data-bi2-action="save-config"]') : null;
    if (!btn) return;
    if (ev.preventDefault) ev.preventDefault();
    submitForm();
  }
  function install() {
    if (g.__pulzzoBi2Installed) return false;
    g.__pulzzoBi2Installed = true;
    if (has('renderDashboard')) { var d = g.renderDashboard; g.renderDashboard = function () { var out = d.apply(this, arguments); try { if (out !== false) mountInicio(); } catch (e) { try { console.error('Pulzzo', e); } catch (_) {} } return out; }; }
    if (has('renderPortfolioBody')) { var p = g.renderPortfolioBody; g.renderPortfolioBody = function () { var out = p.apply(this, arguments); try { mountPortfolio(); } catch (e) { try { console.error('Pulzzo', e); } catch (_) {} } return out; }; }
    if (g.document && typeof g.document.addEventListener === 'function') g.document.addEventListener('click', onClick);
    return true;
  }

  g.PulzzoBI2 = { keys: KEYS, reserveKeys: RESERVE_KEYS, settings: settings, margen: margen, reservas: reservas, primerPago: primerPago, imorAjustado: imorAjustado, margenHtml: margenHtml, reservasHtml: reservasHtml, primerPagoHtml: primerPagoHtml, imorAjustadoHtml: imorAjustadoHtml, castigosHtml: castigosHtml, configCard: configCard, saveSettings: saveSettings, readForm: readForm, submitForm: submitForm, mountInicio: mountInicio, mountPortfolio: mountPortfolio, install: install };
  if (g.document && g.document.readyState) install();
})(typeof globalThis !== 'undefined' ? globalThis : window);
