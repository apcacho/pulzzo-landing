/* PULZZO v2 · v72.5.36 · Resumen ordenado como tablero (BI).
   Solo acomoda lo que ya dibujan renderDashboard y sus capas (BI v72.5.28/29, insights, CRM/cobranza):
   - Mueve cada bloque, sin copiarlo ni volver a calcularlo, a «Hoy», «Periodo» o «Análisis».
   - Las tarjetas compactas de «Análisis» muestran su cifra clave y de 3 a 5 renglones; el bloque completo
     (todas sus tablas, notas y botones) se mueve a su ventana «Ver detalle».
   - En «Ver detalle»: encabezado fijo, columnas ordenables, búsqueda y «Descargar CSV».
   No cambia reglas, cálculos, dinero, permisos ni textos legales. Si algo no se reconoce, se muestra completo
   al final de «Periodo»: ningún bloque desaparece. */
(function (g) {
  'use strict';
  if (g.__pulzzoResumenBiInstalled) return;
  g.__pulzzoResumenBiInstalled = true;
  var doc = g.document;
  var has = function (n) { return typeof g[n] === 'function'; };
  // dashboardFilters y db son «let» del backoffice: se leen por nombre, no como propiedades de window.
  function filters() { try { return typeof dashboardFilters !== 'undefined' && dashboardFilters ? dashboardFilters : {}; } catch (e) { return {}; } }
  function patientsRaw() { try { return typeof db !== 'undefined' && db && Array.isArray(db.patients) ? db.patients : []; } catch (e) { return []; } }
  function patientsAll() { var a = patientsRaw(); return fOn() ? a.filter(fMatchPatient) : a; }

  var state = { tab: 'hoy', open: '', sort: {}, search: {}, drill: null, seg: {} };
  var moved = [];
  var building = false;

  /* ---------- utilidades ---------- */
  function T(n) { return String((n && n.textContent) || '').replace(/\s+/g, ' ').trim(); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function el(tag, cls, html) { var e = doc.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function visible(n) { return !!n && !n.closest('.dashboard-hidden') && !n.classList.contains('dashboard-hidden'); }
  function mv(node, target) {
    if (!node || !node.parentNode || !target) return null;
    var ph = doc.createComment('rbi');
    node.parentNode.insertBefore(ph, node);
    moved.push([node, ph, node.id || '']);
    target.appendChild(node);
    return node;
  }
  function unwrap(host, root) {
    for (var i = moved.length - 1; i >= 0; i--) {
      var n = moved[i][0], ph = moved[i][1], id = moved[i][2];
      var cur = n.isConnected ? n : (id ? doc.getElementById(id) : null);
      if (ph.parentNode) { if (cur) ph.parentNode.replaceChild(cur, ph); else ph.parentNode.removeChild(ph); }
    }
    moved = [];
    if (root && root.parentNode) root.parentNode.removeChild(root);
  }
  function today() { try { return has('pulzzoBusinessDateMX') ? g.pulzzoBusinessDateMX() : new Date().toISOString().slice(0, 10); } catch (e) { return new Date().toISOString().slice(0, 10); } }
  function dmy(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); return m ? m[3] + '/' + m[2] + '/' + m[1] : String(iso || ''); }
  function money(v) { try { if (has('fmtMoney')) return g.fmtMoney(v); } catch (e) {} var n = Math.round(Number(v || 0) * 100) / 100; return (n < 0 ? '-$' : '$') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function slug(s) { return String(s || 'resumen').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'resumen'; }
  // Celda → número (montos, %, enteros). Las fechas y textos quedan como texto.
  function parseCell(s) {
    s = String(s || '').replace(/\s+/g, ' ').trim();
    if (!s || s === '—' || s === '-') return { k: 'empty', v: '' };
    var m = /^(-?)\$\s?([\d,]+(?:\.\d+)?)$/.exec(s);
    if (m) return { k: 'money', v: (m[1] ? '-' : '') + m[2].replace(/,/g, ''), n: Number((m[1] ? '-' : '') + m[2].replace(/,/g, '')) };
    m = /^(-?[\d,]*\.?\d+)\s?%$/.exec(s);
    if (m) return { k: 'pct', v: m[1].replace(/,/g, ''), n: Number(m[1].replace(/,/g, '')) };
    m = /^-?\d{1,3}(,\d{3})*(\.\d+)?$|^-?\d+(\.\d+)?$/.exec(s);
    if (m && !/^0\d/.test(s)) return { k: 'num', v: s.replace(/,/g, ''), n: Number(s.replace(/,/g, '')) };
    return { k: 'text', v: s };
  }
  function canExport() { try { return has('insightsCanExport') ? !!g.insightsCanExport() : true; } catch (e) { return false; } }

  /* ---------- tablas: lectura ---------- */
  function headers(table) { return Array.prototype.map.call(table.querySelectorAll('thead th'), function (th) { return T(th.querySelector('.rbi-sort-label') || th); }); }
  function bodyRows(table) { return Array.prototype.slice.call(table.querySelectorAll('tbody tr')).filter(function (tr) { return tr.children.length > 1 || !tr.querySelector('[colspan]'); }); }
  function cellText(td) {
    var c = td.cloneNode(true);
    Array.prototype.forEach.call(c.querySelectorAll('button,.pz-info,details'), function (b) { b.remove(); });
    return T(c);
  }
  function tableByCaption(root, text) {
    var list = root ? root.querySelectorAll('table') : [];
    for (var i = 0; i < list.length; i++) { var cap = list[i].querySelector('caption'); if (cap && T(cap) === text) return list[i]; }
    return null;
  }
  function kpiParts(k) {
    if (!k) return null;
    var label = k.querySelector('.bi-kpi-label, small, span'), value = k.querySelector('strong');
    var note = Array.prototype.filter.call(k.children, function (c) { return c !== label && c !== value && c.tagName !== 'BUTTON'; }).map(T).filter(Boolean).join(' · ');
    return { label: T(label), value: T(value), note: note };
  }
  function findKpi(root, sel, label) {
    var list = root ? root.querySelectorAll(sel) : [];
    for (var i = 0; i < list.length; i++) { var p = kpiParts(list[i]); if (p && p.label.indexOf(label) === 0) return p; }
    return null;
  }

  /* ---------- piezas de la pantalla ---------- */
  var SCOPE = { periodo: 'Periodo', corte: 'Al corte de hoy', cartera: 'Toda la cartera' };
  function scopeChip(s) { return '<span class="rbi-scope rbi-scope-' + s + '">' + SCOPE[s] + '</span>'; }
  function periodText() {
    try { var f = filters(); return dmy(f.from) + ' a ' + dmy(f.visibleTo || (has('dashboardLastVisibleDay') ? g.dashboardLastVisibleDay(f.to) : f.to)); } catch (e) { return ''; }
  }
  function cardHead(title, scope, key, extra) {
    return '<header class="rbi-card-head"><div class="rbi-card-title"><h3>' + esc(title) + '</h3>' + scopeChip(scope) + '</div>' +
      (key ? '<button type="button" class="rbi-detail-btn" data-rbi-open="' + key + '" aria-haspopup="dialog">Ver detalle</button>' : '') + (extra || '') + '</header>';
  }
  function emptyState(text) { return '<div class="rbi-empty" role="status"><span class="rbi-empty-icon" aria-hidden="true"></span><p>' + esc(text) + '</p></div>'; }
  function miniRows(rows, opts) {
    opts = opts || {};
    if (!rows.length) return emptyState(opts.empty || 'Sin datos para mostrar.');
    var max = 0; if (opts.bar != null) rows.forEach(function (r) { var p = parseCell(r[opts.bar]); if (p.n > max) max = p.n; });
    var nv = rows.reduce(function (m, r) { return Math.max(m, r.length - 1); }, 0);
    var head = opts.cols && opts.cols.length ? opts.cols : null;
    var cols = 1 + nv + (opts.bar != null ? 1 : 0);
    var html = '<div class="rbi-rows rbi-rows-grid' + (opts.bar != null ? ' rbi-rows-bars' : '') + '" style="--rbi-cols:' + cols + '">';
    if (head) html += '<div class="rbi-rows-head-row"><span class="rbi-row-label">' + esc(head[0]) + '</span>' + head.slice(1).map(function (h) { return '<span class="rbi-row-val">' + esc(h) + '</span>'; }).join('') + (opts.bar != null ? '<span class="rbi-bar-spacer" aria-hidden="true"></span>' : '') + '</div>';
    html += rows.map(function (r) {
      var bar = '';
      if (opts.bar != null) { var p = parseCell(r[opts.bar]); var w = max > 0 && p.n > 0 ? Math.max(3, Math.round(p.n / max * 100)) : 0; bar = '<span class="rbi-bar" aria-hidden="true"><i style="width:' + w + '%"></i></span>'; }
      var label = r[0];
      if (r.sub) label = '<span class="rbi-row-name">' + esc(r[0]) + '</span><small class="rbi-row-sub">' + esc(r.sub) + '</small>';
      var dr = opts.drill ? ' role="button" tabindex="0" data-rbi-drill="' + esc(opts.drill + '|' + r[0]) + '" aria-label="Ver detalle de ' + esc(r[0]) + '"' : '';
      return '<div class="rbi-rows-row"' + dr + '><span class="rbi-row-label">' + label + '</span>' + r.slice(1).map(function (v) { return '<span class="rbi-row-val">' + esc(v) + '</span>'; }).join('') + bar + '</div>';
    }).join('') + '</div>';
    return html;
  }
  // v72.5.36.2 · encabezados de las mini tablas (el renglón dice de qué se trata cada columna).
  function miniHead(cols) {
    if (!cols || !cols.length) return '';
    return '<div class="rbi-rows rbi-rows-head" aria-hidden="true"><div class="rbi-rows-head-row"><span class="rbi-row-label">' + esc(cols[0]) + '</span>' + cols.slice(1).map(function (h) { return '<span class="rbi-row-val">' + esc(h) + '</span>'; }).join('') + '</div></div>';
  }
  // v72.5.36.2 · la primera celda puede traer una etiqueta debajo del nombre (p. ej. «Vinculado al directorio»): se separan.
  function cellParts(table, cols) {
    if (!table) return [];
    return bodyRows(table).map(function (tr) {
      var cells = tr.children; if (cells.length < cols.length) return null;
      var out = cols.map(function (c) { return cells[c] == null ? '' : cellText(cells[c]); });
      var first = cells[cols[0]], small = first && first.querySelector('small'), strong = first && first.querySelector('strong');
      if (small && strong) { out[0] = T(strong); Object.defineProperty(out, 'sub', { value: T(small), enumerable: false }); }
      return out;
    }).filter(Boolean);
  }
  function pickParts(table, cols, limit, fromEnd) {
    var rows = cellParts(table, cols);
    return fromEnd ? rows.slice(-limit) : rows.slice(0, limit);
  }
  function pickRows(table, cols, limit, fromEnd) {
    if (!table) return [];
    var rows = bodyRows(table).map(function (tr) { return Array.prototype.map.call(tr.children, cellText); }).filter(function (r) { return r.length >= cols.length; });
    rows = fromEnd ? rows.slice(-limit) : rows.slice(0, limit);
    return rows.map(function (r) { return cols.map(function (c) { return r[c] == null ? '' : r[c]; }); });
  }
  function keyFigure(p, fallback) {
    if (!p) return fallback ? '<div class="rbi-key"><strong>' + esc(fallback) + '</strong></div>' : '';
    return '<div class="rbi-key"><span class="rbi-key-label">' + esc(p.label) + '</span><strong>' + esc(p.value) + '</strong>' + (p.note ? '<span class="rbi-key-note">' + esc(p.note) + '</span>' : '') + '</div>';
  }

  // v72.5.38 · todos los indicadores del bloque (los mismos que main mostraba) en una línea bajo la cifra principal.
  function kpiMini(src, key1, sel) {
    if (!src || !sel) return '';
    var items = Array.prototype.map.call(src.querySelectorAll(sel), kpiParts).filter(function (p) { return p && p.label && (!key1 || p.label !== key1.label); });
    if (!items.length) return '';
    return '<dl class="rbi-kpi-mini">' + items.map(function (p) { return '<div><dt>' + esc(p.label) + '</dt><dd title="' + esc(p.value) + '">' + esc(p.value) + '</dd></div>'; }).join('') + '</dl>';
  }
  // v72.5.38 · selector «Ver por» dentro de la tarjeta: muestra completa (todos los renglones) la tabla ya calculada del corte elegido.
  function segPick(key, src, opts) {
    var segs = opts.segs.filter(function (x) { return tableByCaption(src, x[1]); });
    if (!segs.length) return { rows: [], cols: opts.cols, bar: '' };
    var i = state.seg[key]; if (i == null || !segs[i]) i = Math.min(opts.segDefault || 0, segs.length - 1);
    var sgx = segs[i], t = tableByCaption(src, sgx[1]), cols = sgx[2] || opts.segCols, h = headers(t);
    var bar = '<div class="rbi-segs" role="group" aria-label="Ver por">' + '<span class="rbi-segs-label">Ver por</span>' + segs.map(function (x, j) { return '<button type="button" class="rbi-seg" data-rbi-seg="' + esc(key + '|' + j) + '" aria-pressed="' + (j === i) + '">' + esc(x[0]) + '</button>'; }).join('') + '</div>';
    return { rows: pickParts(t, cols, 999), cols: [h[cols[0]] || sgx[0]].concat(sgx[3] || opts.segHeads), bar: bar };
  }

  /* ---------- variación contra el periodo anterior (mismas funciones de Resumen, otro rango) ---------- */
  function previousRange() {
    var f = filters(), from = has('dashboardDate') ? g.dashboardDate(f.from) : null, to = has('dashboardDate') ? g.dashboardDate(f.to) : null;
    if (!from || !to) return null;
    var pf, pt = from, label;
    if (f.period === 'month') { pf = new Date(from.getFullYear(), from.getMonth() - 1, 1, 12); label = 'el mes anterior'; }
    else if (f.period === 'year') { pf = new Date(from.getFullYear() - 1, 0, 1, 12); label = 'el año anterior'; }
    else { var days = Math.round((to - from) / 86400000); pf = g.dashboardAddDays(from, -days); label = f.period === 'today' ? 'ayer' : f.period === 'week' ? 'la semana anterior' : 'los ' + days + ' días anteriores'; }
    return { from: pf, to: pt, label: label };
  }
  function previousRequested() {
    try {
      var r = previousRange(); if (!r || !has('dashboardFinancials') || !has('dashboardEntityDate')) return null;
      var rows = patientsAll().filter(function (p) { var d = g.dashboardEntityDate(p); return d && d >= r.from && d < r.to; });
      return { amount: g.dashboardFinancials(rows).requested, count: rows.length, label: r.label };
    } catch (e) { return null; }
  }
  function delta(cur, prev) {
    if (prev == null) return '';
    if (!(prev > 0)) return '<span class="rbi-delta rbi-delta-flat">Sin base en el periodo anterior</span>';
    var pct = Math.round((cur - prev) / prev * 1000) / 10;
    var cls = pct > 0 ? 'up' : pct < 0 ? 'down' : 'flat';
    return '<span class="rbi-delta rbi-delta-' + cls + '">' + (pct > 0 ? '+' : '') + pct.toFixed(1) + '%</span>';
  }

  /* ---------- colocación por mes (función de BI, cortes al fin de cada mes) ---------- */
  function colocacionSerie() {
    try {
      if (!g.PulzzoBI || typeof g.PulzzoBI.colocacion !== 'function' || !has('portfolioCredits')) return [];
      var credits = g.portfolioCredits() || [], cut = today(), y = +cut.slice(0, 4), m = +cut.slice(5, 7), out = [];
      for (var i = 5; i >= 0; i--) {
        var d = new Date(y, m - 1 - i + 1, 0, 12), end = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        var c = g.PulzzoBI.colocacion(credits, end < cut ? end : cut).current;
        out.push({ label: c.label, amount: c.amount, count: c.count });
      }
      return out;
    } catch (e) { return []; }
  }
  /* ---------- gráficas pequeñas en los indicadores (v72.5.37): solo con cifras que Resumen ya calcula ---------- */
  function sparkSvg(vals, label) {
    if (!vals || vals.length < 2) return '';
    var max = Math.max.apply(null, vals), min = Math.min.apply(null, vals), span = max - min || 1;
    var pts = vals.map(function (v, i) { return (i / (vals.length - 1) * 100).toFixed(1) + ',' + (24 - (v - min) / span * 22).toFixed(1); }).join(' ');
    return '<svg class="rbi-kpi-spark" viewBox="0 0 100 26" preserveAspectRatio="none" role="img" aria-label="' + esc(label) + '"><title>' + esc(label) + '</title><polyline points="' + pts + '"/></svg>';
  }
  function requestedSerie() {
    try {
      if (!has('dashboardFinancials') || !has('dashboardEntityDate')) return null;
      var cut = today(), y = +cut.slice(0, 4), m = +cut.slice(5, 7) - 1, all = patientsAll(), out = [], labs = [];
      for (var i = 5; i >= 0; i--) {
        var from = new Date(y, m - i, 1, 12), to = new Date(y, m - i + 1, 1, 12);
        var rows = all.filter(function (p) { var d = g.dashboardEntityDate(p); return d && d >= from && d < to; });
        out.push(Number(g.dashboardFinancials(rows).requested) || 0); labs.push(money(out[out.length - 1]));
      }
      return { vals: out, label: 'Monto solicitado por mes, últimos 6 meses: ' + labs.join(' · ') };
    } catch (e) { return null; }
  }
  // Lista de los créditos colocados en cada uno de los últimos 6 meses (mismas fechas y montos que usa la gráfica de colocación).
  function coloLista(serie) {
    try {
      if (!serie.length || !has('portfolioCredits') || !has('portfolioRecordDispersionDate')) return null;
      var credits = g.portfolioCredits() || [], cut = today(), y = +cut.slice(0, 4), m = +cut.slice(5, 7), rows = '';
      for (var i = 5, k = 0; i >= 0; i--, k++) {
        var d = new Date(y, m - 1 - i, 1, 12), ym = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'), lab = serie[k] ? serie[k].label : ym;
        var list = credits.filter(function (c) { var f = g.portfolioRecordDispersionDate(c.record) || ''; return f && f.slice(0, 7) === ym && f <= cut; });
        list.sort(function (a, b) { return String(g.portfolioRecordDispersionDate(b.record)).localeCompare(String(g.portfolioRecordDispersionDate(a.record))); });
        var tot = 0;
        list.forEach(function (c) {
          var t = c.terms || {}, amt = Math.round((Number(t.totalFinancedAmount || 0) || Number(t.approvedAmount || 0) || 0) * 100) / 100; tot += amt;
          rows += '<tr><td>' + esc(lab) + '</td><td>' + esc(c.code || c.id || '') + '</td><td>' + esc(c.name || '') + '</td><td>' + esc(dmy(g.portfolioRecordDispersionDate(c.record))) + '</td><td class="num">' + esc(money(amt)) + '</td><td>' + esc(t.termMonths ? t.termMonths + ' meses' : 'Sin plazo') + '</td></tr>';
        });
        if (!list.length) rows += '<tr class="rbi-empty-row"><td>' + esc(lab) + '</td><td colspan="5">Sin créditos colocados</td></tr>';
        rows += '<tr class="rbi-total-row"><td>Total ' + esc(lab) + '</td><td>' + list.length + ' créditos</td><td></td><td></td><td class="num">' + esc(money(Math.round(tot * 100) / 100)) + '</td><td></td></tr>';
      }
      var wrap = el('div', 'rbi-coloc-list', '<table><caption>Créditos colocados por mes</caption><thead><tr><th>Mes</th><th>Crédito</th><th>Paciente</th><th>Fecha de dispersión</th><th class="num">Monto</th><th>Plazo</th></tr></thead><tbody>' + rows + '</tbody></table>');
      return wrap;
    } catch (e) { return null; }
  }
  // Lista de las solicitudes del embudo (las mismas que cuenta cada paso, con las mismas reglas de insightsFunnelStep / insightsReached),
  // para que un clic en un paso abra solo las solicitudes que llegaron a ese paso.
  function embudoLista() {
    try {
      if (!has('dashboardFilteredPatients') || !has('insightsFunnelStep') || !has('insightsReached')) return null;
      var steps = typeof INSIGHTS_STEPS !== 'undefined' ? INSIGHTS_STEPS : null; if (!steps) return null;
      var list = g.dashboardFilteredPatients() || []; if (!list.length) return null;
      var rows = list.map(function (p) {
        var st = g.insightsFunnelStep(p), reached = steps.filter(function (x) { return g.insightsReached(x[0]).indexOf(st) >= 0; }).map(function (x) { return x[1]; });
        var cur = (steps.filter(function (x) { return x[0] === st; })[0] || [])[1] || (st === 'rechazada' ? 'No aprobada por Pulzzo' : st === 'oferta_rechazada' ? 'Oferta rechazada por el cliente' : st);
        return { code: has('insightsCode') ? g.insightsCode(p) : (p.code || p.id), name: has('insightsPatientName') ? g.insightsPatientName(p) : (p.name || ''), reached: reached, cur: cur, stage: has('insightsStageLabel') ? g.insightsStageLabel(p) : '', amount: has('insightsRequested') ? g.insightsRequested(p) : 0 };
      });
      var tr = rows.map(function (r) { return '<tr data-reached="|' + esc(r.reached.join('|')) + '|"><td>' + esc(r.code) + '</td><td>' + esc(r.name) + '</td><td>' + esc(r.cur) + '</td><td>' + esc(r.stage) + '</td><td class="num">' + esc(money(r.amount)) + '</td></tr>'; }).join('');
      return el('div', 'rbi-step-list', '<table><caption>Solicitudes del embudo</caption><thead><tr><th>Solicitud</th><th>Paciente</th><th>Paso actual</th><th>Etapa</th><th class="num">Monto solicitado</th></tr></thead><tbody>' + tr + '</tbody></table>');
    } catch (e) { try { console.error('Pulzzo embudoLista', e); } catch (_) {} return null; }
  }
  // v72.5.38.1 · cifra corta para etiquetas angostas (el valor completo queda en el title y en la tabla).
  function moneyShort(v) {
    var n = Number(v || 0), a = Math.abs(n), sg = n < 0 ? '-$' : '$';
    if (a >= 1e6) return sg + (a / 1e6).toFixed(2) + ' M';
    if (a >= 1e5) return sg + Math.round(a / 1000).toLocaleString('en-US') + ' mil';
    if (a >= 1e4) return sg + (Math.round(a / 100) / 10).toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' mil';
    return money(n);
  }
  function columnChart(serie, title) {
    if (!serie.length) return '';
    var max = Math.max.apply(null, serie.map(function (s) { return s.amount; }).concat([0]));
    return '<figure class="rbi-cols" aria-label="' + esc(title) + '"><figcaption>' + esc(title) + '</figcaption><div class="rbi-cols-grid">' + serie.map(function (s) {
      var h = max > 0 && s.amount > 0 ? Math.max(4, Math.round(s.amount / max * 100)) : 0;
      return '<div class="rbi-col" role="button" tabindex="0" data-rbi-drill="' + esc('colocacion|' + s.label) + '" title="' + esc(s.label + ': ' + money(s.amount) + ' · ' + s.count + ' créditos') + '"><span class="rbi-col-val">' + esc(moneyShort(s.amount)) + '</span><span class="rbi-col-track"><i style="height:' + h + '%"></i></span><span class="rbi-col-label">' + esc(s.label) + '</span></div>';
    }).join('') + '</div></figure>';
  }

  /* ---------- ventanas «Ver detalle» ---------- */
  function modalShell(key, title, scope, sub) {
    var m = el('div', 'rbi-modal');
    m.setAttribute('data-rbi-modal', key); m.hidden = true;
    m.innerHTML = '<div class="rbi-modal-panel" role="dialog" aria-modal="true" aria-labelledby="rbiModalTitle-' + key + '">' +
      '<header class="rbi-modal-head"><div><h2 id="rbiModalTitle-' + key + '">' + esc(title) + '</h2><p>' + scopeChip(scope) + (sub ? ' <span class="rbi-modal-sub">' + esc(sub) + '</span>' : '') + '</p></div>' +
      '<button type="button" class="rbi-close" data-rbi-close="' + key + '" aria-label="Cerrar">×</button></header>' +
      '<div class="rbi-modal-tools"></div><div class="rbi-modal-body"></div></div>';
    return m;
  }
  function enhanceModalTables(m, key, title) {
    var tables = m.querySelectorAll('.rbi-modal-body table');
    var total = 0;
    Array.prototype.forEach.call(tables, function (t, ti) {
      total += bodyRows(t).length;
      var hs = t.querySelectorAll('thead th');
      Array.prototype.forEach.call(hs, function (th, ci) {
        if (th.querySelector('.rbi-sort') || !T(th)) return;
        var label = th.innerHTML;
        th.innerHTML = '<button type="button" class="rbi-sort" data-rbi-sort="' + key + '|' + ti + '|' + ci + '"><span class="rbi-sort-label">' + label + '</span><span class="rbi-sort-icon" aria-hidden="true"></span></button>';
        th.setAttribute('aria-sort', 'none');
      });
      // Una barra por tabla: título (para el nombre del archivo) y «Descargar CSV».
      if (canExport() && hs.length) {
        var cap = t.querySelector('caption'), name = cap ? T(cap) : title;
        var holder = t.closest('.bi-scroll,.crm-ind-scroll,.insights-table-wrap,.table-wrap') || t;
        if (!(holder.previousElementSibling && holder.previousElementSibling.classList.contains('rbi-table-tools'))) {
          var bar = el('div', 'rbi-table-tools');
          bar.innerHTML = '<button type="button" class="rbi-csv" data-rbi-csv="' + key + '|' + ti + '" data-rbi-name="' + esc(name) + '">Descargar CSV</button>';
          holder.parentNode.insertBefore(bar, holder);
        }
      }
      var s = state.sort[key + '|' + ti]; if (s) sortTable(t, s.col, s.dir);
    });
    var tools = m.querySelector('.rbi-modal-tools');
    if (canExport() && LISTS[key] && tools && !tools.querySelector('[data-rbi-list]')) {
      tools.insertAdjacentHTML('beforeend', LISTS[key].map(function (l, i) { return l.rows().length ? '<button type="button" class="rbi-csv" data-rbi-list="' + key + '|' + i + '" data-rbi-name="' + esc(l.name) + '">Descargar CSV · ' + esc(l.name) + '</button>' : ''; }).join(''));
    }
    if (total > 8 && tools && !tools.querySelector('.rbi-search')) {
      tools.insertAdjacentHTML('afterbegin', '<label class="rbi-search-wrap"><span class="rbi-sr">Buscar en ' + esc(title) + '</span><input type="search" class="rbi-search" data-rbi-search="' + key + '" placeholder="Buscar en esta ventana" autocomplete="off"></label><span class="rbi-count" role="status" aria-live="polite"></span>');
      var q = state.search[key]; if (q) { tools.querySelector('.rbi-search').value = q; filterModal(m, q); }
    }
  }
  function sortTable(t, col, dir) {
    var tb = t.querySelector('tbody'); if (!tb) return;
    var rows = bodyRows(t);
    if (rows.length < 2) return;
    var keyed = rows.map(function (tr, i) { return { tr: tr, i: i, p: parseCell(cellText(tr.children[col] || tr)) }; });
    keyed.sort(function (a, b) {
      var r;
      if (a.p.n != null && b.p.n != null) r = a.p.n - b.p.n;
      else if (a.p.n != null) r = -1; else if (b.p.n != null) r = 1;
      else r = String(a.p.v).localeCompare(String(b.p.v), 'es', { numeric: true, sensitivity: 'base' });
      return (r || a.i - b.i) * (dir === 'desc' ? -1 : 1);
    });
    keyed.forEach(function (k) { tb.appendChild(k.tr); });
    Array.prototype.forEach.call(t.querySelectorAll('thead th'), function (th, ci) { th.setAttribute('aria-sort', ci === col ? (dir === 'desc' ? 'descending' : 'ascending') : 'none'); });
  }
  function filterModal(m, q) {
    var drill = state.drill && state.drill.key === m.getAttribute('data-rbi-modal') ? state.drill : null, st = !!(drill && drill.step);
    if (st && q === drill.q) q = '';
    var n = String(q || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(), shown = 0, all = 0;
    Array.prototype.forEach.call(m.querySelectorAll('.rbi-modal-body table'), function (t) {
      bodyRows(t).forEach(function (tr) {
        all++;
        var ok = !n || T(tr).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').indexOf(n) >= 0;
        if (ok && st && tr.hasAttribute('data-reached')) ok = tr.getAttribute('data-reached').indexOf('|' + drill.q + '|') >= 0;
        if (ok) tr.removeAttribute('hidden'); else tr.setAttribute('hidden', '');
        // Los renglones de «Total del mes» y «Sin créditos colocados» no son créditos: se muestran u ocultan igual, pero no se cuentan.
        if (tr.classList.contains('rbi-total-row') || tr.classList.contains('rbi-empty-row')) { all--; return; }
        if (ok) shown++;
      });
    });
    var c = m.querySelector('.rbi-count'); if (!c && (n || st)) { var tl = m.querySelector('.rbi-modal-tools'); if (tl) { c = el('span', 'rbi-count'); c.setAttribute('role', 'status'); c.setAttribute('aria-live', 'polite'); tl.appendChild(c); } }
    if (c) c.textContent = (n || st) ? shown + ' de ' + all + (m.getAttribute('data-rbi-modal') === 'colocacion' ? ' créditos' : ' renglones') : '';
  }
  function csvFor(t) { return csvFrom(headers(t), bodyRows(t).map(function (tr) { return Array.prototype.map.call(tr.children, cellText); })); }
  // Listas sin tabla (embudo, distribución): mismos datos que muestran sus renglones.
  function leafTexts(n) { return n ? Array.prototype.filter.call(n.querySelectorAll('*'), function (x) { return !x.children.length && T(x); }).map(T) : []; }
  var LISTS = {
    embudo: [
      { name: 'Embudo de solicitudes por paso', headers: ['Paso', 'Avance contra el paso anterior', 'Solicitudes', '% de las solicitudes', 'Monto', 'Detenidas'], rows: function () {
        return Array.prototype.map.call(doc.querySelectorAll('#dashboard .insights-funnel-row'), function (r) {
          var l = leafTexts(r.querySelector('.insights-funnel-label')), v = leafTexts(r.querySelector('.insights-funnel-value')), st = leafTexts(r.querySelector('.insights-funnel-stall'));
          var pm = String(v[1] || '').split('·').map(function (x) { return x.trim(); });
          return [l[0] || '', l.slice(1).join(' '), v[0] || '', pm[0] || '', pm[1] || '', st.join(' · ')];
        }); } },
      { name: 'Embudo de pacientes', headers: ['Etapa', 'Solicitudes', '%'], rows: function () {
        return Array.prototype.map.call(doc.querySelectorAll('#dashboard .funnel-row'), function (r) { var pv = T(r.querySelector('.funnel-percent')).split('·').map(function (x) { return x.trim(); }); return [T(r.querySelector('.chart-bar-label')), pv[0] || '', pv[1] || '']; });
      } }
    ],
    distribucion: [
      { name: 'Distribución por doctor', headers: function () { var sels = doc.querySelectorAll('#dashboard .provider-chart select'), sel = sels[sels.length - 1]; return ['Doctor / clínica', 'Tipo', sel && sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].text : 'Valor']; }, rows: function () {
        return Array.prototype.map.call(doc.querySelectorAll('#dashboard .chart-provider-row'), function (r) { var l = leafTexts(r.querySelector('.chart-bar-label')); return [l[0] || '', l[1] || '', T(r.querySelector('.chart-bar-value'))]; });
      } }
    ]
  };
  // Tabla de «Ver detalle» de Distribución por doctor: mismos renglones que muestra la gráfica en ese momento (se refresca al abrir).
  function distTable() {
    var L = LISTS.distribucion[0], hs = L.headers();
    return '<table><caption>Distribución por doctor</caption><thead><tr>' + hs.map(function (h, i) { return '<th' + (i === 2 ? ' class="num"' : '') + '>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + distRows() + '</tbody></table>';
  }
  function distRows() {
    var rows = LISTS.distribucion[0].rows();
    return rows.length ? rows.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td><td class="num">' + esc(r[2]) + '</td></tr>'; }).join('') : '<tr><td colspan="3">No hay médicos o clínicas para este filtro.</td></tr>';
  }
  function csvFrom(hs, rows) {
    var keep = hs.map(function (h, i) {
      if (/ciec/i.test(h)) return false;
      if (!h) return false;
      return rows.some(function (r) { return r[i]; });
    });
    var kinds = hs.map(function (h, i) { var ks = rows.map(function (r) { return parseCell(r[i]).k; }).filter(function (k) { return k !== 'empty'; }); return ks.length && ks.every(function (k) { return k === 'pct'; }) ? 'pct' : ''; });
    var cell = function (v) { var s = String(v == null ? '' : v); if (/^[=+@\t\r]/.test(s) || /^-[^\d$]/.test(s)) s = "'" + s; return /[",\r\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    var head = hs.map(function (h, i) { return kinds[i] === 'pct' && h.indexOf('%') < 0 ? h + ' (%)' : h; }).filter(function (h, i) { return keep[i]; });
    var lines = [head.map(cell).join(',')].concat(rows.map(function (r) {
      return r.filter(function (v, i) { return keep[i]; }).map(function (v) { var p = parseCell(v); return cell(p.k === 'text' || p.k === 'empty' ? p.v : p.v); }).join(',');
    }));
    return { content: '\ufeff' + lines.join('\r\n') + '\r\n', rows: rows.length };
  }
  function download(t, name, list) {
    if (!canExport()) { if (has('toast')) g.toast('Tu sesión o tus permisos no permiten exportar esta información.'); return false; }
    var file = list ? csvFrom(typeof list.headers === 'function' ? list.headers() : list.headers, list.rows()) : csvFor(t), fname = slug(name) + '-' + dmy(today()).replace(/\//g, '-') + '.csv';
    try {
      var url = URL.createObjectURL(new Blob([file.content], { type: 'text/csv;charset=utf-8' })), a = doc.createElement('a');
      a.href = url; a.download = fname; a.rel = 'noopener'; doc.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    } catch (e) { if (has('toast')) g.toast('No se pudo preparar la descarga en este navegador.'); return false; }
    try { if (has('addAudit')) g.addAudit('Exportación de Resumen · ' + name, fname, file.rows + ' renglones · CSV'); } catch (e) {}
    if (has('toast')) g.toast(name + ': ' + file.rows + ' renglones exportados (CSV).');
    g.__pulzzoResumenLastCsv = { name: fname, content: file.content };
    return true;
  }

  /* ---------- armado ---------- */
  /* ---------- filtros globales de Resumen (v72.5.37) ----------
     KAM, doctor/clínica y producto. Solo reducen los datos que leen las mismas funciones de siempre (créditos, solicitudes,
     doctores) mientras Resumen está en pantalla; no cambian reglas ni cálculos, no escriben nada y desaparecen al quitar el filtro. */
  var FILT = { kam: '', doctor: '', product: '' };
  var FIELDS = [['kam', 'KAM'], ['doctor', 'Doctor / clínica'], ['product', 'Producto']];
  var fMemo = null;
  function fActive() { return !!(FILT.kam || FILT.doctor || FILT.product); }
  function fOn() {
    try { return fActive() && g.__pzResumenActive !== false && typeof currentView !== 'undefined' && currentView === 'dashboard'; } catch (e) { return false; }
  }
  function fCtx() {
    if (!fMemo) {
      fMemo = { snap: null, kam: {}, doc: {}, prod: {} };
      try { fMemo.snap = has('insightsCrmSnapshot') ? g.insightsCrmSnapshot() : null; } catch (e) {}
      setTimeout(function () { fMemo = null; }, 0);
    }
    return fMemo;
  }
  function kamOf(p) {
    var c = fCtx(), id = p && p.id;
    if (c.kam[id] === undefined) { var k = ''; try { k = (g.insightsKamOf(p, c.snap) || {}).id || ''; } catch (e) {} c.kam[id] = k; }
    return c.kam[id];
  }
  function docKeys(p) {
    var c = fCtx(), id = p && p.id;
    if (c.doc[id] === undefined) { var k = []; try { k = g.insightsDoctorKeys(p).map(function (x) { return x.key; }); } catch (e) {} c.doc[id] = k; }
    return c.doc[id];
  }
  function prodOf(p) { try { return g.normalizeInterestCalculationBase(p) === 'global' ? 'Global' : 'Insoluto'; } catch (e) { return 'Insoluto'; } }
  function fMatchPatient(p) {
    if (!p) return false;
    if (FILT.kam && kamOf(p) !== (FILT.kam === '-' ? '' : FILT.kam)) return false;
    if (FILT.doctor && docKeys(p).indexOf(FILT.doctor) < 0) return false;
    if (FILT.product && prodOf(p) !== FILT.product) return false;
    return true;
  }
  // Doctores y clínicas no tienen KAM ni producto: solo el filtro de doctor los reduce.
  function fMatchProvider(v) { return !FILT.doctor || FILT.doctor === 'provider:' + (v && v.id); }
  function fWrap(name, fn) {
    if (!has(name) || g[name].__rbiFiltered) return;
    var o = g[name];
    var w = function () { var r = o.apply(this, arguments); return fOn() && Array.isArray(r) ? fn(r) : r; };
    w.__rbiFiltered = true; w.__rbiOrig = o; g[name] = w;
  }
  function fInstall() {
    fWrap('portfolioCredits', function (r) { return r.filter(function (c) { return fMatchPatient(c && c.record); }); });
    fWrap('dashboardFilteredPatients', function (r) { return r.filter(fMatchPatient); });
    fWrap('dashboardFilteredProviders', function (r) { return FILT.doctor ? r.filter(fMatchProvider) : r; });
    fWrap('insightsPanelAll', function (r) { return r.filter(fMatchPatient); });
    // Lista de solicitudes que usan agenda e indicadores de cobranza (backoffice-crm-cobranza.js).
    g.pzResumenPacientes = function () { return patientsAll(); };
    g.pzResumenFiltroActivo = function () { return fOn(); };
  }
  function fOptions() {
    var raw = patientsRaw(), kams = {}, docs = {}, roster = [];
    try { roster = has('insightsKamRoster') ? g.insightsKamRoster() : []; } catch (e) {}
    var snap = null; try { snap = has('insightsCrmSnapshot') ? g.insightsCrmSnapshot() : null; } catch (e) {}
    var noKam = false;
    raw.forEach(function (p) {
      try { var k = (g.insightsKamOf(p, snap) || {}).id || ''; if (k) kams[k] = 1; else noKam = true; } catch (e) {}
      try { g.insightsDoctorKeys(p).forEach(function (d) { if (!docs[d.key]) docs[d.key] = d.label; }); } catch (e) {}
    });
    var kamList = Object.keys(kams).map(function (id) { var r = roster.filter(function (x) { return x.id === id; })[0]; return [id, r ? r.name : id]; }).sort(function (a, b) { return a[1].localeCompare(b[1], 'es'); });
    if (noKam) kamList.push(['-', 'Sin KAM asignado']);
    var docList = Object.keys(docs).map(function (k) { return [k, docs[k]]; }).sort(function (a, b) { return a[1].localeCompare(b[1], 'es'); });
    return { kam: kamList, doctor: docList, product: [['Global', 'Global'], ['Insoluto', 'Insoluto']] };
  }
  function fLabel(field, value) {
    var o = fOptions()[field] || [], m = o.filter(function (x) { return x[0] === value; })[0];
    return m ? m[1] : value;
  }
  function filterBarHtml() {
    var o = fOptions();
    var sels = FIELDS.map(function (f) {
      return '<label class="rbi-fsel"><span>' + esc(f[1]) + '</span><select data-rbi-filter="' + f[0] + '" aria-label="Filtrar Resumen por ' + esc(f[1]) + '"><option value="">Todos</option>' +
        o[f[0]].map(function (x) { return '<option value="' + esc(x[0]) + '"' + (FILT[f[0]] === x[0] ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select></label>';
    }).join('');
    var chips = FIELDS.filter(function (f) { return FILT[f[0]]; }).map(function (f) {
      var lab = fLabel(f[0], FILT[f[0]]);
      return '<span class="rbi-chip"><span class="rbi-chip-text"><b>' + esc(f[1]) + ':</b> ' + esc(lab) + '</span><button type="button" class="rbi-chip-x" data-rbi-chip-x="' + f[0] + '" aria-label="Quitar filtro ' + esc(f[1]) + ': ' + esc(lab) + '">×</button></span>';
    }).join('');
    return '<span class="rbi-filters-title">Filtros</span><div class="rbi-fsels">' + sels + '</div>' +
      (chips ? '<div class="rbi-chips" role="list" aria-label="Filtros activos">' + chips + '<button type="button" class="rbi-chip-clear" data-rbi-chip-x="all">Quitar todos</button></div>' +
        '<p class="rbi-filters-hint">Aplican a toda la pantalla; los bloques que no tienen ese dato lo indican con «No aplica el filtro».</p>' : '');
  }
  // Bloques cuyos datos no traen alguno de los campos: 'none' no tiene ninguno; 'prov' solo doctor; 'mixed' tiene solicitudes y doctores.
  var FSCOPE = { 'Actividad reciente': 'none', 'Doctores y clínicas': 'prov', 'Prioridad operativa': 'mixed' };
  function markFilterScope(root) {
    if (!fActive()) return;
    Array.prototype.forEach.call(root.querySelectorAll('.rbi-card'), function (c) {
      var t = '', h = c.querySelector('.rbi-card-title h3'), sc = c.querySelector('.rbi-card-scope[aria-label]');
      if (h) t = T(h); else if (sc) t = String(sc.getAttribute('aria-label') || '').replace(/^Alcance de /, '');
      var kind = FSCOPE[t] || 'all', miss = [];
      if (kind === 'none') miss = ['KAM', 'doctor', 'producto'].filter(function (x, i) { return FILT[['kam', 'doctor', 'product'][i]]; });
      else if (kind === 'prov' || kind === 'mixed') miss = ['KAM', 'producto'].filter(function (x, i) { return FILT[['kam', 'product'][i]]; });
      if (!miss.length) return;
      var all = kind === 'none' || (kind === 'prov' && !FILT.doctor);
      var host = c.querySelector('.rbi-card-title') || c.querySelector('.rbi-card-scope') || c;
      var txt = kind === 'mixed' ? 'Doctores y clínicas: no aplica el filtro de ' + miss.join(' ni ') : (all ? 'No aplica el filtro' : 'No aplica el filtro de ' + miss.join(' ni '));
      host.appendChild(el('span', 'rbi-fnote', esc(txt)));
      c.setAttribute('data-rbi-fscope', kind);
    });
  }
  /* ---------- estado vacío por bloque e indicador (v72.5.37.1) ---------- */
  // 'req' = solicitudes del periodo, 'pat' = solicitudes (sin periodo), 'cred' = créditos de la cartera. Solo se marca vacío cuando el conjunto filtrado de esa base no tiene nada.
  var EMPTYBASE = { 'Tiempo objetivo de atención': 'req', 'Montos del periodo': 'req', 'Embudo de solicitudes': 'req', 'Conversión operativa': 'req', 'Tendencias operativas': 'req', 'Pacientes': 'req', 'Desempeño por doctor y KAM': 'req', 'Distribución por doctor': 'req',
    'Agenda de seguimiento': 'pat', 'Indicadores de cobranza': 'pat', 'Colocación del mes': 'cred', 'Rentabilidad': 'cred', 'Margen financiero neto': 'cred', 'Quién paga mejor': 'cred', 'Tramo de atraso': 'cred', 'Tablero por KAM': 'cred' };
  function emptyHtml(sub) { return '<div class="rbi-empty" role="status"><strong>Sin datos para estos filtros</strong>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '<button type="button" class="rbi-empty-btn" data-rbi-chip-x="all">Quitar filtros</button></div>'; }
  function markEmpty(root) {
    if (!fOn()) return;
    var none = {};
    try { none.req = !(g.dashboardFilteredPatients() || []).length; none.pat = !patientsAll().length; none.cred = !(g.portfolioCredits() || []).length; } catch (e) { return; }
    if (!none.req && !none.pat && !none.cred) return;
    var periodHint = none.req && !none.pat ? 'Hay solicitudes con estos filtros en otro periodo.' : '';
    Array.prototype.forEach.call(root.querySelectorAll('.rbi-kpi'), function (k) {
      var l = k.querySelector('.rbi-kpi-label'), t = l ? T(l) : '', base = t === 'Monto solicitado' ? 'req' : 'cred';
      if (!none[base]) return;
      k.classList.add('rbi-is-empty'); k.insertAdjacentHTML('beforeend', emptyHtml(base === 'req' ? periodHint : ''));
    });
    Array.prototype.forEach.call(root.querySelectorAll('.rbi-card'), function (c) {
      var t = '', h = c.querySelector('.rbi-card-title h3'), sc = c.querySelector('.rbi-card-scope[aria-label]');
      if (h) t = T(h); else if (sc) t = String(sc.getAttribute('aria-label') || '').replace(/^Alcance de /, '');
      var base = EMPTYBASE[t]; if (!base || !none[base]) return;
      c.classList.add('rbi-is-empty'); c.insertAdjacentHTML('beforeend', emptyHtml(base === 'req' ? periodHint : ''));
    });
  }
  // Notas extra con filtro: dato fijo («Tiempo prom. en evaluación») y alcance de la agenda.
  function markFilterExtras(root) {
    if (!fOn()) return;
    Array.prototype.forEach.call(root.querySelectorAll('.insight-sla-row'), function (r) {
      var l = r.querySelector('.insight-compact-label'); if (!l || T(l).indexOf('Tiempo prom') !== 0) return;
      if (!r.querySelector('.rbi-fnote')) r.appendChild(el('span', 'rbi-fnote', 'No aplica el filtro'));
    });
    Array.prototype.forEach.call(root.querySelectorAll('.rbi-card'), function (c) {
      var sc = c.querySelector('.rbi-card-scope[aria-label]'); if (!sc || String(sc.getAttribute('aria-label')) !== 'Alcance de Agenda de seguimiento') return;
      if (!sc.querySelector('.rbi-fnote')) sc.appendChild(el('span', 'rbi-fnote', 'Con filtro: solo acciones de las solicitudes que lo cumplen'));
    });
  }
  function fApply() { try { g.renderDashboard(); } catch (e) { try { console.error('Pulzzo', e); } catch (_) {} } }
  function onFilterChange(ev) {
    var t = ev.target; if (!t || !t.matches || !t.matches('[data-rbi-filter]')) return;
    FILT[t.getAttribute('data-rbi-filter')] = t.value; fApply();
  }
  function fClear(which) { if (which === 'all') { FILT.kam = ''; FILT.doctor = ''; FILT.product = ''; } else FILT[which] = ''; fApply(); }

  function build(host) {
    var raw = Array.prototype.slice.call(host.children);
    var root = el('div', 'rbi-root');
    var stash = el('div', 'rbi-stash'); stash.hidden = true;
    host.appendChild(root);
    raw.forEach(function (c) { mv(c, stash); });
    root.appendChild(stash);
    var q = function (s) { return stash.querySelector(s); };
    var qa = function (s) { return Array.prototype.slice.call(stash.querySelectorAll(s)); };
    var byTitle = function (list, text) { return list.filter(function (n) { var h = n.querySelector('h3,h4'); return h && T(h).indexOf(text) === 0; })[0] || null; };

    var hist = q('.workflow-secondary'), toolbar = q('.dashboard-toolbar');
    var finBlock = q('.financial-grid') ? q('.financial-grid').closest('.dashboard-block') : null; if (!visible(finBlock)) finBlock = null;
    var bi = q('#biInicio'), biCard = function (k) { return bi ? bi.querySelector('[data-bi="' + k + '"]') : null; };
    var charts = q('.dashboard-charts'), chartCards = charts ? Array.prototype.slice.call(charts.querySelectorAll('.chart-card')) : [];
    var evol = byTitle(chartCards, 'Evolución de solicitudes'), embPac = byTitle(chartCards, 'Embudo de pacientes'), prov = charts ? charts.querySelector('.provider-chart') : null;
    var funnel = q('#insightsFunnel'), fCards = funnel ? Array.prototype.slice.call(funnel.querySelectorAll('.chart-card')) : [];
    var fMain = byTitle(fCards, 'Conversión por paso') || fCards[0] || null, fStall = byTitle(fCards, 'Dónde se detienen') || fCards[1] || null;
    var metrics = q('#insightsMetrics');
    var insCards = qa('.dashboard-insights-grid .insight-card'), conv = byTitle(insCards, 'Conversión operativa'), sla = byTitle(insCards, 'Tiempo objetivo');
    var patCard = q('.metric-card:not(.provider-metrics)'), provCard = q('.metric-card.provider-metrics');
    if (!visible(patCard)) patCard = null; if (!visible(provCard)) provCard = null;
    var gridCards = qa('.grid-2 > section.card'), prio = byTitle(gridCards, 'Prioridad operativa'), act = byTitle(gridCards, 'Actividad reciente');
    var agenda = q('#crmAgenda'), cob = q('#crmCobranzaIndicators'), kam = q('#crmKamBoard');
    var cobPanels = cob ? Array.prototype.slice.call(cob.querySelectorAll('.crm-ind-panel')) : [];
    var tramo = byTitle(cobPanels, 'Tramo de atraso');

    /* encabezado: periodo, vista e historial */
    var head = el('div', 'rbi-top');
    if (toolbar) mv(toolbar, head);
    if (hist) mv(hist, head);
    root.insertBefore(head, stash);
    var fbar = el('section', 'rbi-filters', filterBarHtml()); fbar.setAttribute('aria-label', 'Filtros globales de Resumen'); if (fActive()) fbar.classList.add('rbi-filters-on'); root.insertBefore(fbar, stash);

    /* indicadores principales (3–5), leídos de los bloques ya dibujados */
    var kpis = [];
    if (finBlock) {
      var req = findKpi(finBlock, '.kpi', 'Monto solicitado'), prev = previousRequested();
      var count = has('dashboardFilteredPatients') ? (g.dashboardFilteredPatients() || []).length : null;
      var reqNum = req ? parseCell(req.value.split(' ')[0]).n : null;
      if (req) kpis.push({ label: 'Monto solicitado', value: req.value, scope: 'periodo', note: (count != null ? count + ' solicitudes' : '') + (prev ? ' · vs ' + prev.label + ' ' + money(prev.amount) : ''), delta: prev ? delta(reqNum, prev.amount) : '' });
    }
    var coloc = biCard('colocacion');
    if (coloc) {
      var c0 = coloc.querySelector('.bi-kpi'), cp = kpiParts(c0);
      if (cp) { kpis.push({ label: 'Colocación del mes', value: cp.value, scope: 'corte', note: cp.note.replace(/ · -?\d+(?:\.\d+)?% contra .+$/, '') }); }  // sin insignia de variación: el % contra el mes anterior sigue en la tarjeta «Colocación del mes»
    }
    if (kam) { var sk = findKpi(kam, '.crm-ind-stat', 'Saldo de cartera'), ak = findKpi(kam, '.crm-ind-stat', 'Créditos asignados'); if (sk) kpis.push({ label: 'Saldo de cartera', value: sk.value, scope: 'cartera', note: ak ? ak.value + ' créditos asignados' : '' }); }
    if (cob) { var mk = findKpi(cob, '.crm-ind-stat', 'Total en mora'); if (mk) kpis.push({ label: 'Total en mora', value: mk.value, scope: 'corte', note: mk.note, tone: parseCell(mk.value).n > 0 ? 'warn' : 'ok' }); }
    var margen = biCard('margen');
    if (margen) { var mg = kpiParts(margen.querySelector('.bi-kpi')); if (mg) kpis.push({ label: mg.label, value: mg.value, scope: 'cartera', note: mg.note }); }
    kpis.forEach(function (k) {
      try {
        if (k.label === 'Monto solicitado') { var rs = requestedSerie(); if (rs) { k.spark = rs.vals; k.sparkLabel = rs.label; } }
        else if (k.label === 'Colocación del mes') { var cs = colocacionSerie(); if (cs.length > 1) { k.spark = cs.map(function (x) { return x.amount; }); k.sparkLabel = 'Colocación por mes, últimos 6 meses: ' + cs.map(function (x) { return x.label + ' ' + money(x.amount); }).join(' · '); } }
        else if (/^Margen/.test(k.label) && margen) {
          var mrows = pickRows(tableByCaption(margen, 'Margen financiero neto por mes'), [0, 6], 6, true);
          var mv2 = mrows.map(function (r) { return parseCell(r[1]).n; });
          if (mv2.length > 1 && mv2.every(function (x) { return typeof x === 'number' && isFinite(x); })) { k.spark = mv2; k.sparkLabel = 'Margen neto por mes: ' + mrows.map(function (r) { return r[0] + ' ' + r[1]; }).join(' · '); }
        }
      } catch (e) { }
    });
    if (kpis.length) {
      var strip = el('section', 'rbi-kpis');
      strip.setAttribute('aria-label', 'Indicadores principales');
      strip.innerHTML = kpis.slice(0, 5).map(function (k) {
        return '<article class="rbi-kpi' + (k.tone ? ' rbi-tone-' + k.tone : '') + '"><div class="rbi-kpi-top"><span class="rbi-kpi-label">' + esc(k.label) + '</span>' + scopeChip(k.scope) + '</div><strong class="rbi-kpi-value">' + esc(k.value) + '</strong>' + (k.spark ? sparkSvg(k.spark, k.sparkLabel) : '') + '<div class="rbi-kpi-foot">' + (k.delta || '') + '<span class="rbi-kpi-note">' + esc(k.note || '') + '</span></div></article>';
      }).join('');
      root.insertBefore(strip, stash);
    }

    /* pestañas */
    var tabs = [['hoy', 'Hoy'], ['periodo', 'Periodo'], ['analisis', 'Análisis']];
    var nav = el('div', 'rbi-tabs');
    nav.setAttribute('role', 'tablist'); nav.setAttribute('aria-label', 'Secciones de Resumen');
    nav.innerHTML = tabs.map(function (t) { var on = state.tab === t[0]; return '<button type="button" role="tab" id="rbiTab-' + t[0] + '" class="rbi-tab' + (on ? ' active' : '') + '" aria-selected="' + on + '" aria-controls="rbiPanel-' + t[0] + '" data-rbi-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('') +
      '<span class="rbi-tabs-note">Periodo: ' + esc(periodText()) + ' · Fechas de Ciudad de México</span>';
    root.insertBefore(nav, stash);
    var panels = {};
    tabs.forEach(function (t) {
      var p = el('section', 'rbi-panel rbi-grid');
      p.id = 'rbiPanel-' + t[0]; p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', 'rbiTab-' + t[0]);
      p.hidden = state.tab !== t[0];
      panels[t[0]] = p; root.insertBefore(p, stash);
    });
    var modals = el('div', 'rbi-modals'); root.insertBefore(modals, stash);

    function card(panel, span, cls, html) { var c = el('article', 'rbi-card rbi-span-' + span + (cls ? ' ' + cls : ''), html || ''); panels[panel].appendChild(c); return c; }
    function body(c) { var b = el('div', 'rbi-card-body'); c.appendChild(b); return b; }
    function modal(key, title, scope, sub, nodes) {
      var m = modalShell(key, title, scope, sub), b = m.querySelector('.rbi-modal-body');
      nodes.forEach(function (n) { if (n) { if (n.parentNode) mv(n, b); else b.appendChild(n); } });
      modals.appendChild(m);
      return m;
    }
    // Bloque completo: conserva su propio título y sus (i); arriba solo se indica el alcance.
    function full(panel, span, title, scope, node, cls, note) { if (!node) return null; var c = card(panel, span, 'rbi-full ' + (cls || ''), '<div class="rbi-card-scope" aria-label="Alcance de ' + esc(title) + '">' + scopeChip(scope) + (note ? '<span class="rbi-head-note">' + esc(note) + '</span>' : '') + '</div>'); mv(node, body(c)); return c; }

    /* HOY */
    full('hoy', 6, 'Prioridad operativa', 'periodo', prio, 'rbi-plain');
    full('hoy', 6, 'Tiempo objetivo de atención', 'periodo', sla, 'rbi-plain');
    full('hoy', 12, 'Agenda de seguimiento', 'corte', agenda, 'rbi-plain');
    full('hoy', 8, 'Indicadores de cobranza', 'corte', cob, 'rbi-plain', 'Gestiones del periodo: periodo seleccionado');
    // v72.5.38.1 · «Casos por tramo»: el texto corrido («1-30 días: 5 · 31-60 días: 3 · …») se ve también como barras.
    // El texto original se conserva (para lectores de pantalla y la exportación); solo se oculta a la vista.
    if (cob) Array.prototype.forEach.call(cob.querySelectorAll('.crm-ind-stat'), function (st) {
      var lb = st.querySelector('span'), sm = st.querySelector('small');
      if (!lb || !sm || T(lb) !== 'Casos por tramo' || st.querySelector('.rbi-tramo-bars')) return;
      var parts = T(sm).split(' · ').map(function (x) { var m = /^(.*):\s*(\d+)$/.exec(x); return m ? [m[1], Number(m[2])] : null; });
      if (!parts.length || parts.some(function (x) { return !x; })) return;
      var mx = Math.max.apply(null, parts.map(function (x) { return x[1]; }).concat([1]));
      sm.classList.add('rbi-sr-only');
      st.appendChild(el('ul', 'rbi-tramo-bars', parts.map(function (x) { return '<li><span class="rbi-tb-l">' + esc(x[0]) + '</span><span class="rbi-tb-bar" aria-hidden="true"><i class="rbi-w' + Math.round(x[1] / mx * 20) * 5 + '"></i></span><span class="rbi-tb-n">' + x[1] + '</span></li>'; }).join('')));
      st.lastChild.setAttribute('aria-hidden', 'true'); st.classList.add('rbi-has-tramo-bars');
    });
    full('hoy', cob ? 4 : 12, 'Actividad reciente', 'periodo', act, 'rbi-plain');

    /* PERIODO */
    if (finBlock) full('periodo', 12, 'Montos del periodo', 'periodo', finBlock, 'rbi-plain');
    var embBi = biCard('embudo');
    if (fMain || embBi || embPac) {
      var ec = card('periodo', 7, 'rbi-funnel', cardHead('Embudo de solicitudes', 'periodo', 'embudo'));
      var eb = body(ec);
      eb.appendChild(el('p', 'rbi-def-note', '<strong>Periodo seleccionado.</strong> «Aprobada» cuenta toda solicitud que llegó a oferta aprobada, aunque después el cliente la haya aceptado o se haya dispersado (cada paso incluye a los siguientes).'));
      if (embBi && embBi.querySelector('.bi-kpis')) mv(embBi.querySelector('.bi-kpis'), eb);
      if (fMain) mv(fMain, eb); else if (embPac) mv(embPac, eb);
      Array.prototype.forEach.call(eb.querySelectorAll('.insights-funnel-row'), function (r) { var lb = r.querySelector('.insights-funnel-label strong'); r.setAttribute('role', 'button'); r.setAttribute('tabindex', '0'); r.setAttribute('data-rbi-drill', 'embudo|' + (lb ? T(lb) : '')); r.setAttribute('title', 'Ver las solicitudes de este paso'); });
      modal('embudo', 'Embudo de solicitudes', 'periodo', periodText(), [embudoLista(), funnel, embBi]);
    }
    full('periodo', 5, 'Conversión operativa', 'periodo', conv, 'rbi-plain');
    // v72.5.38 · de vuelta en la pantalla, como en main (antes solo en «Ver detalle» del embudo).
    if (fStall) full('periodo', fMain && embPac ? 6 : 12, 'Dónde se detienen', 'periodo', fStall, 'rbi-plain rbi-stall');
    if (fMain && embPac) full('periodo', fStall ? 6 : 12, 'Embudo de pacientes', 'periodo', embPac, 'rbi-plain');
    if (coloc) {
      var lc = full('periodo', 12, 'Colocación del mes', 'corte', coloc, 'rbi-plain rbi-coloc');
      var lb = lc.querySelector('.rbi-card-body');
      var serie = colocacionSerie(); if (serie.length) lb.appendChild(el('div', 'rbi-chart-wrap', columnChart(serie, 'Colocación por mes (últimos 6 meses)')));
      var colList = coloLista(serie); if (colList) { var cm = modal('colocacion', 'Créditos colocados por mes', 'corte', '', []); cm.querySelector('.rbi-modal-body').appendChild(colList); lb.appendChild(el('div', 'rbi-chart-tools', '<button type="button" class="rbi-detail-btn" data-rbi-open="colocacion" aria-haspopup="dialog">Ver créditos colocados</button>')); }
      // v72.5.36.2 · el recuadro del mes en curso ya no muestra el «-x% contra …» (Alfred): se cambia por «Mes en curso · se compara al cierre del mes».
      // El dato no se borra: el texto completo con su etiqueta va en la tabla «Comparación con el mes anterior», visible en la misma tarjeta.
      var first = coloc.querySelector('.bi-kpi'), noteEl = first && first.querySelector('.bi-kpi-note');
      if (noteEl && /contra/.test(noteEl.textContent)) {
        var parts = noteEl.textContent.split(' · '), keep = parts.filter(function (x) { return !/-?\d+(\.\d+)?% contra /.test(x); });
        var comp = parts.filter(function (x) { return /-?\d+(\.\d+)?% contra /.test(x); })[0] || '';
        var enCurso = /mes en curso/.test(first.querySelector('.bi-kpi-label').textContent);
        noteEl.textContent = keep.concat(enCurso ? ['Mes en curso · se compara al cierre del mes'] : []).join(' · ');
        if (comp && !lb.querySelector('.rbi-coloc-cmp')) {
          var mm = /^(-?\d+(?:\.\d+)?)% contra (.+)$/.exec(comp.trim());
          var cur = first.querySelector('.bi-kpi-value'), lab = first.querySelector('.bi-kpi-label');
          lb.appendChild(el('div', 'rbi-coloc-cmp', '<table class="rbi-cmp-table"><caption>Comparación con el mes anterior</caption><thead><tr><th>Mes</th><th class="num">Colocación</th><th>Contra</th><th class="num">Variación</th></tr></thead><tbody><tr>' +
            '<td>' + esc(T(lab).replace(/Colocación /, '').replace(/ \(mes en curso\)/, '') + (enCurso ? ' (mes en curso)' : '')) + '</td><td class="num">' + esc(T(cur)) + '</td><td>' + esc(mm ? mm[2] : '') + '</td><td class="num">' + esc(mm ? (Number(mm[1]) > 0 ? '+' : '') + mm[1] + '%' : comp.trim()) + '</td></tr></tbody></table>'));
        }
      }
    }
    // v72.5.36.2 · la nota de qué cuenta «Aprobadas» se ve en texto debajo de las barras. La (i) del encabezado sigue igual
    // (si el pulido la movió ahí, se queda; si no, se agrega una (i) con la misma nota), así que el tooltip se conserva.
    var evolNota = '<strong>Periodo seleccionado.</strong> «Aprobadas» aquí cuenta solo las solicitudes cuya oferta ya aceptó el cliente (o con contrato pendiente o firmado). Las ofertas enviadas que siguen por aceptar se cuentan en «Aprobada» del embudo.';
    if (evol) {
      var evolBody = evol.querySelector('.chart-body');
      if (evolBody && !evolBody.querySelector('.rbi-def-visible')) { var np = el('p', 'rbi-def-note rbi-def-visible', evolNota); evolBody.appendChild(np); }
      var hasInfo = [].some.call(evol.querySelectorAll('.chart-card-head details.pz-info'), function (d) { return /cuenta solo las solicitudes/.test(d.textContent); });
      if (!hasInfo && !evol.querySelector('.rbi-def-added-info')) {
        var dz = doc.createElement('details'); dz.className = 'pz-info rbi-def-added-info';
        dz.innerHTML = '<summary class="pz-info-btn" aria-label="Más información"><span aria-hidden="true">i</span></summary><div class="pz-info-panel"><p class="rbi-def-note">' + evolNota + '</p></div>';
        (evol.querySelector('.chart-card-head h3') || evol.querySelector('.chart-card-head') || evol).appendChild(dz);
      }
    }
    if (charts && (evol || charts.querySelector('.dashboard-block-head'))) {
      if (evol || !prov) full('periodo', 4, 'Tendencias operativas', 'periodo', charts, 'rbi-plain');
    }
    var restIns = q('.dashboard-insights-grid'); if (restIns && !restIns.querySelector('.insight-card')) restIns = null;
    if (patCard) full('periodo', provCard ? 4 : 8, 'Pacientes', 'periodo', patCard, 'rbi-plain');
    if (provCard) full('periodo', patCard ? 4 : 8, 'Doctores y clínicas', 'periodo', provCard, 'rbi-plain');

    /* ANÁLISIS */
    if (bi && bi.querySelector('.bi-head')) {
      var ah = el('div', 'rbi-panel-head rbi-span-12'); mv(bi.querySelector('.bi-head'), ah); panels.analisis.appendChild(ah);
    }
    function compact(key, title, scope, src, key1, rows, opts, modalNodes, sub) {
      if (!src) return null;
      var c = card('analisis', (opts && opts.span) || 4, 'rbi-compact' + (opts && opts.segs ? ' rbi-has-segs' : ''), cardHead(title, scope, key));
      var b = body(c);
      b.setAttribute('data-rbi-gen', '1');
      if (opts && opts.segs) { var sg = segPick(key, src, opts); rows = sg.rows; opts = Object.assign({}, opts, { cols: sg.cols, before: (opts.before || '') + sg.bar }); }
      var tall = opts && (opts.segs || opts.tall) ? '<div class="rbi-rows-scroll">' : '', tallEnd = tall ? '</div>' : '';
      b.innerHTML = keyFigure(key1, opts && opts.fallback) + kpiMini(src, key1, opts && opts.kpiSel) + (opts && opts.before || '') + tall + miniRows(rows, Object.assign({}, opts || {}, { drill: key })) + tallEnd + (opts && opts.after || '');
      modal(key, title, scope, sub || '', modalNodes || [src]);
      return c;
    }
    var rent = biCard('rentabilidad');
    if (rent) compact('rentabilidad', 'Rentabilidad', 'cartera', rent, findKpi(rent, '.bi-kpi', 'Total cobrado'), [],
      { kpiSel: '.bi-kpi', segCols: [0, 1, 4], segHeads: ['Créditos', 'Total cobrado'], segDefault: 2,
        segs: [['Tipo', 'Rentabilidad por tipo'], ['Plazo', 'Rentabilidad por plazo'], ['Monto', 'Rentabilidad por rango de monto'], ['Especialidad', 'Rentabilidad por especialidad'], ['Clínica', 'Rentabilidad por clínica'], ['Doctor', 'Rentabilidad por doctor']] });
    if (margen) compact('margen', 'Margen financiero neto', 'cartera', margen, kpiParts(margen.querySelector('.bi-kpi')), [],
      { kpiSel: '.bi-kpi', segCols: [0, 5, 6], segHeads: ['Margen neto', 'Margen anual'], segDefault: 0,
        segs: [['Mes', 'Margen financiero neto por mes', [0, 6, 7]], ['Tipo', 'Margen neto por tipo'], ['Plazo', 'Margen neto por plazo'], ['Monto', 'Margen neto por rango de monto'], ['Especialidad', 'Margen neto por especialidad'], ['Clínica', 'Margen neto por clínica'], ['Doctor', 'Margen neto por doctor']] });
    var quien = biCard('quien-paga');
    if (quien) compact('quien', 'Quién paga mejor', 'corte', quien, findKpi(quien, '.bi-kpi', 'Al corriente'),
      [], { kpiSel: '.bi-kpi', segCols: [0, 1, 2, 3], segHeads: ['Créditos', '% al corriente', 'Días de atraso prom.'], segDefault: 0,
        segs: [['Sexo', 'Quién paga mejor por sexo (CURP)'], ['Edad', 'Quién paga mejor por rango de edad (CURP)'], ['Especialidad', 'Quién paga mejor por especialidad'], ['Clínica', 'Quién paga mejor por clínica'], ['Plazo', 'Quién paga mejor por plazo'], ['Monto', 'Quién paga mejor por rango de monto']], after: quien.querySelector('.bi-disclaimer') ? '<p class="rbi-disclaimer">' + esc(T(quien.querySelector('.bi-disclaimer'))) + '</p>' : '' });
    if (metrics) {
      var mt = metrics.querySelector('table'), mh = mt ? headers(mt) : [], isKam = mh[0] && /KAM/.test(mh[0]);
      var nRows = mt ? bodyRows(mt).length : 0;
      compact('desempeno', 'Desempeño por doctor y KAM', 'periodo', metrics, { label: isKam ? 'KAM con actividad' : 'Doctores y clínicas con pacientes', value: String(nRows), note: '' },
        pickParts(mt, [0, 1, 2], 999), { tall: 1, cols: mh.length ? [mh[0], mh[1], mh[2]] : null, empty: 'Sin pacientes referidos en el periodo.' });
    }
    if (tramo) {
      var tk = findKpi(cob, '.crm-ind-stat', 'Total en mora');
      compact('tramo', 'Tramo de atraso', 'corte', tramo, tk, pickRows(tramo.querySelector('table'), [0, 1, 2], 999), { cols: ['Tramo de atraso', 'Créditos', 'Monto en mora'] });
    }
    if (kam) {
      var kt = kam.querySelector('table');
      compact('kam', 'Tablero por KAM', 'cartera', kam, findKpi(kam, '.crm-ind-stat', 'Saldo de cartera'), pickRows(kt, [0, 2, 6], 999), { tall: 1, cols: ['KAM', 'Saldo de cartera', 'Monto en mora'] });
    }
    if (prov) {
      // v72.5.38.1 · la gráfica completa de main (buscador, tipo, métrica y «Ver detalle» por renglón) vuelve a la pantalla; el nodo es el mismo, no una copia.
      var dh = charts && !evol && charts.parentNode === stash ? charts.querySelector('.dashboard-block-head') : null;
      var dc = full('analisis', 12, 'Distribución por doctor', 'periodo', prov, 'rbi-plain rbi-dist');
      if (dc) {
        if (dh) { var dbody = dc.querySelector('.rbi-card-body'); dbody.insertBefore(dh, dbody.firstChild); }
        dc.querySelector('.rbi-card-scope').insertAdjacentHTML('beforeend', '<button type="button" class="rbi-detail-btn" data-rbi-open="distribucion" aria-haspopup="dialog">Ver detalle</button>');
        modal('distribucion', 'Distribución por doctor', 'periodo', '', [el('div', 'rbi-dist-wrap', distTable())]);
      }
    }

    /* Lo que no se reconoció se muestra completo al final de «Periodo» (nada se pierde). */
    Array.prototype.slice.call(stash.children).forEach(function (n) {
      if (n.matches('.dashboard-toolbar,.workflow-secondary')) return;
      var empty = !T(n) || n.matches('.dashboard-hidden') || !Array.prototype.some.call(n.querySelectorAll('*'), function (x) { return !x.children.length && T(x) && !x.closest('.dashboard-hidden'); });
      if (!empty) full('periodo', 12, T(n.querySelector('h3,h2,h4')) || 'Más indicadores', 'periodo', n, 'rbi-plain');
    });

    /* estados vacíos por sección (rol o «Vista») */
    tabs.forEach(function (t) {
      if (!panels[t[0]].querySelector('.rbi-card')) panels[t[0]].insertAdjacentHTML('beforeend', '<div class="rbi-span-12">' + emptyState(t[0] === 'analisis' ? 'No hay análisis disponibles para tu rol o para la vista seleccionada.' : 'No hay información para tu rol o para la vista seleccionada en esta sección.') + '</div>');
    });

    Array.prototype.forEach.call(modals.querySelectorAll('.rbi-modal'), function (m) { var k = m.getAttribute('data-rbi-modal'); enhanceModalTables(m, k, T(m.querySelector('h2'))); });
    if (state.open) { var om = modals.querySelector('[data-rbi-modal="' + state.open + '"]'); if (om) { om.hidden = false; if (state.drill && state.drill.key === state.open) { filterModal(om, state.drill.q); drillBar(om, state.drill.q); } } else { state.open = ''; state.drill = null; } }
    root.classList.toggle('rbi-has-modal', !!state.open);
    try { markFilterScope(root); markFilterExtras(root); markEmpty(root); } catch (e) { try { console.error('Pulzzo', e); } catch (_) {} }
    return root;
  }

  function apply() {
    if (building) return;
    var host = doc.getElementById('dashboard'); if (!host) return;
    var root = host.querySelector(':scope > .rbi-root');
    var raw = Array.prototype.filter.call(host.children, function (c) { return c !== root; });
    if (!raw.length) return;
    building = true;
    try {
      if (root) unwrap(host, root); else moved = [];
      build(host);
    } catch (e) { try { console.error('Pulzzo', e); } catch (_) {} }
    finally { building = false; }
  }
  // Tarjetas compactas: si un bloque se vuelve a dibujar solo (p. ej. «Por KAM»), se rehace el armado completo.
  function refreshLater() { if (refreshLater.t) return; refreshLater.t = 1; Promise.resolve().then(function () { refreshLater.t = 0; var r = doc.querySelector('#dashboard > .rbi-root'); if (r) { var host = r.parentNode; building = true; try { unwrap(host, r); build(host); } catch (e) { try { console.error('Pulzzo', e); } catch (_) {} } finally { building = false; } } }); }

  /* ---------- acciones ---------- */
  function openModal(key) {
    var m = doc.querySelector('[data-rbi-modal="' + key + '"]'); if (!m) return;
    if (key === 'distribucion') { var tbd = m.querySelector('tbody'); if (tbd) tbd.innerHTML = distRows(); }
    state.open = key; m.hidden = false;
    var r = m.closest('.rbi-root'); if (r) r.classList.add('rbi-has-modal');
    var b = m.querySelector('.rbi-close'); try { b && b.focus({ preventScroll: true }); } catch (e) {}
  }
  function closeModal() {
    var key = state.open; state.open = '';
    if (state.drill && state.drill.key === key) drillClear(key);
    Array.prototype.forEach.call(doc.querySelectorAll('.rbi-modal'), function (m) { m.hidden = true; });
    var r = doc.querySelector('#dashboard > .rbi-root'); if (r) r.classList.remove('rbi-has-modal');
    var opener = key && doc.querySelector('[data-rbi-open="' + key + '"]'); try { opener && opener.focus({ preventScroll: true }); } catch (e) {}
  }
  function drillBar(m, q) {
    var old = m.querySelector('.rbi-drillbar'); if (old) old.parentNode.removeChild(old);
    var body = m.querySelector('.rbi-modal-body'); if (!body) return;
    var stepOnly = !!(q && state.drill && state.drill.step && state.drill.key === m.getAttribute('data-rbi-modal'));
    body.classList.toggle('rbi-step-only', stepOnly); if (!q) return;
    var bar = el('div', 'rbi-drillbar', '<span>Mostrando solo: <b>' + esc(q) + '</b>' + (stepOnly ? ' · solicitudes que llegaron a este paso (el paso actual de cada una está en la tabla)' : '') + '</span><button type="button" data-rbi-drill-clear="' + esc(m.getAttribute('data-rbi-modal')) + '">Quitar</button>');
    body.insertBefore(bar, body.firstChild);
  }
  function drillOpen(spec) {
    var i = spec.indexOf('|'), key = spec.slice(0, i), q = spec.slice(i + 1);
    openModal(key);
    var m = doc.querySelector('[data-rbi-modal="' + key + '"]'); if (!m) return;
    var isStep = key === 'embudo' && !!q && !!m.querySelector('tr[data-reached]');
    state.drill = q ? { key: key, q: q, step: isStep } : null; state.search[key] = isStep ? '' : (q || '');
    var inp = m.querySelector('.rbi-search'); if (inp) inp.value = isStep ? '' : (q || '');
    filterModal(m, isStep ? q : (q || '')); drillBar(m, q || '');
  }
  function drillClear(key) {
    var m = doc.querySelector('[data-rbi-modal="' + key + '"]'); if (!m) return;
    if (state.drill && state.drill.key === key) state.drill = null; state.search[key] = '';
    var inp = m.querySelector('.rbi-search'); if (inp) inp.value = '';
    filterModal(m, ''); drillBar(m, '');
  }
  function onClick(ev) {
    var t = ev.target; if (!t || !t.closest) return;
    if (!t.closest('#dashboard')) return;
    var b;
    if ((b = t.closest('[data-rbi-drill-clear]'))) { drillClear(b.getAttribute('data-rbi-drill-clear')); return; }
    if ((b = t.closest('[data-rbi-drill]'))) { var inner = t.closest('button,a,select,input,label'); if (!inner || inner === b) { drillOpen(b.getAttribute('data-rbi-drill')); return; } }
    if ((b = t.closest('[data-rbi-chip-x]'))) { fClear(b.getAttribute('data-rbi-chip-x')); return; }
    if ((b = t.closest('[data-rbi-tab]'))) {
      state.tab = b.getAttribute('data-rbi-tab');
      Array.prototype.forEach.call(doc.querySelectorAll('#dashboard .rbi-tab'), function (x) { var on = x === b; x.classList.toggle('active', on); x.setAttribute('aria-selected', String(on)); });
      Array.prototype.forEach.call(doc.querySelectorAll('#dashboard .rbi-panel'), function (p) { p.hidden = p.id !== 'rbiPanel-' + state.tab; });
      return;
    }
    if ((b = t.closest('[data-rbi-seg]'))) { var sv = b.getAttribute('data-rbi-seg').split('|'); state.seg[sv[0]] = Number(sv[1]); refreshLater(); return; }
    if ((b = t.closest('[data-rbi-open]'))) { openModal(b.getAttribute('data-rbi-open')); return; }
    if ((b = t.closest('[data-rbi-close]'))) { closeModal(); return; }
    if (t.classList && t.classList.contains('rbi-modal')) { closeModal(); return; }
    if ((b = t.closest('[data-rbi-sort]'))) {
      var parts = b.getAttribute('data-rbi-sort').split('|'), key = parts[0] + '|' + parts[1], col = +parts[2];
      var cur = state.sort[key], dir = cur && cur.col === col && cur.dir === 'asc' ? 'desc' : 'asc';
      state.sort[key] = { col: col, dir: dir };
      var table = b.closest('table'); if (table) sortTable(table, col, dir);
      return;
    }
    if ((b = t.closest('[data-rbi-list]'))) {
      var p3 = b.getAttribute('data-rbi-list').split('|'), spec = LISTS[p3[0]] && LISTS[p3[0]][+p3[1]];
      if (spec) download(null, spec.name, spec);
      return;
    }
    if ((b = t.closest('[data-rbi-csv]'))) {
      var p2 = b.getAttribute('data-rbi-csv').split('|'), m = b.closest('.rbi-modal'), tb = m ? m.querySelectorAll('.rbi-modal-body table')[+p2[1]] : null;
      if (tb) download(tb, b.getAttribute('data-rbi-name') || p2[0]);
    }
  }
  function onInput(ev) {
    var t = ev.target; if (!t || !t.matches || !t.matches('.rbi-search')) return;
    var key = t.getAttribute('data-rbi-search'); state.search[key] = t.value;
    var m = t.closest('.rbi-modal'); if (m) filterModal(m, t.value);
  }
  function onKey(ev) { if (ev.key === 'Escape' && state.open && ev.target && ev.target.closest && ev.target.closest('#dashboard')) closeModal(); }

  function install() {
    if (!has('renderDashboard')) return false;
    var original = g.renderDashboard;
    g.renderDashboard = function () { var out = original.apply(this, arguments); try { if (out !== false) apply(); } catch (e) { try { console.error('Pulzzo', e); } catch (_) {} } return out; };
    doc.addEventListener('click', onClick);
    doc.addEventListener('input', onInput);
    doc.addEventListener('change', onFilterChange);
    fInstall();
    doc.addEventListener('keydown', onKey);
    // Capas que agregan o vuelven a dibujar un bloque fuera de renderDashboard.
    var watch = function () {
      var host = doc.getElementById('dashboard'); if (!host || host.__rbiWatch) return;
      host.__rbiWatch = new MutationObserver(function (list) {
        if (building) return;
        var direct = false, inner = false;
        list.forEach(function (m) {
          if (m.target === host) { Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1 && !n.classList.contains('rbi-root')) direct = true; }); }
          else if (m.type === 'childList' && m.target.closest && !m.target.closest('[data-rbi-gen]') && m.target.closest('.rbi-modal-body') && Array.prototype.some.call(m.addedNodes, function (n) { return n.nodeType === 1 && (n.id === 'insightsMetrics' || n.id === 'crmKamBoard'); })) inner = true;
        });
        if (direct) apply(); else if (inner) refreshLater();
      });
      host.__rbiWatch.observe(host, { childList: true, subtree: true });
    };
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', watch); else watch();
    g.PulzzoResumenBI = { resetFilters: function () { if (fActive()) { FILT.kam = ''; FILT.doctor = ''; FILT.product = ''; fApply(); } }, filters: FILT, match: fMatchPatient, lists: LISTS, csvFrom: csvFrom, apply: apply, state: state, parseCell: parseCell, csvFor: csvFor, download: download, previousRange: previousRange, colocacionSerie: colocacionSerie, open: openModal, close: closeModal };
    return true;
  }
  if (doc && doc.readyState) install();
})(typeof globalThis !== 'undefined' ? globalThis : window);
