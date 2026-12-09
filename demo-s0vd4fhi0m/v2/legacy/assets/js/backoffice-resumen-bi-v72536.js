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
  function patientsAll() { try { return typeof db !== 'undefined' && db && Array.isArray(db.patients) ? db.patients : []; } catch (e) { return []; } }

  var state = { tab: 'hoy', open: '', sort: {}, search: {} };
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
      return '<div class="rbi-rows-row"><span class="rbi-row-label">' + label + '</span>' + r.slice(1).map(function (v) { return '<span class="rbi-row-val">' + esc(v) + '</span>'; }).join('') + bar + '</div>';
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
  function columnChart(serie, title) {
    if (!serie.length) return '';
    var max = Math.max.apply(null, serie.map(function (s) { return s.amount; }).concat([0]));
    return '<figure class="rbi-cols" aria-label="' + esc(title) + '"><figcaption>' + esc(title) + '</figcaption><div class="rbi-cols-grid">' + serie.map(function (s) {
      var h = max > 0 && s.amount > 0 ? Math.max(4, Math.round(s.amount / max * 100)) : 0;
      return '<div class="rbi-col" title="' + esc(s.label + ': ' + money(s.amount) + ' · ' + s.count + ' créditos') + '"><span class="rbi-col-val">' + esc(money(s.amount)) + '</span><span class="rbi-col-track"><i style="height:' + h + '%"></i></span><span class="rbi-col-label">' + esc(s.label) + '</span></div>';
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
    var n = String(q || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(), shown = 0, all = 0;
    Array.prototype.forEach.call(m.querySelectorAll('.rbi-modal-body table'), function (t) {
      bodyRows(t).forEach(function (tr) {
        all++;
        var ok = !n || T(tr).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').indexOf(n) >= 0;
        if (ok) { tr.removeAttribute('hidden'); shown++; } else tr.setAttribute('hidden', '');
      });
    });
    var c = m.querySelector('.rbi-count'); if (c) c.textContent = n ? shown + ' de ' + all + ' renglones' : '';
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
    if (kpis.length) {
      var strip = el('section', 'rbi-kpis');
      strip.setAttribute('aria-label', 'Indicadores principales');
      strip.innerHTML = kpis.slice(0, 5).map(function (k) {
        return '<article class="rbi-kpi' + (k.tone ? ' rbi-tone-' + k.tone : '') + '"><div class="rbi-kpi-top"><span class="rbi-kpi-label">' + esc(k.label) + '</span>' + scopeChip(k.scope) + '</div><strong class="rbi-kpi-value">' + esc(k.value) + '</strong><div class="rbi-kpi-foot">' + (k.delta || '') + '<span class="rbi-kpi-note">' + esc(k.note || '') + '</span></div></article>';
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
      nodes.forEach(function (n) { if (n) mv(n, b); });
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
      modal('embudo', 'Embudo de solicitudes', 'periodo', periodText(), [funnel, embBi, fStall, fMain ? embPac : null]);
    }
    full('periodo', 5, 'Conversión operativa', 'periodo', conv, 'rbi-plain');
    if (coloc) {
      var lc = full('periodo', 12, 'Colocación del mes', 'corte', coloc, 'rbi-plain rbi-coloc');
      var lb = lc.querySelector('.rbi-card-body');
      var serie = colocacionSerie(); if (serie.length) lb.appendChild(el('div', 'rbi-chart-wrap', columnChart(serie, 'Colocación por mes (últimos 6 meses)')));
      // v72.5.36.2 · el recuadro del mes en curso ya no muestra el «-x% contra …» (Alfred): se cambia por «Mes en curso · se compara al cierre del mes».
      // El dato no se borra: el texto completo con su etiqueta va en la tabla «Comparación con el mes anterior», visible en la misma tarjeta.
      var first = coloc.querySelector('.bi-kpi'), noteEl = first && first.querySelector('.bi-kpi-note');
      if (noteEl && /contra/.test(noteEl.textContent)) {
        var orig = noteEl.textContent, parts = noteEl.textContent.split(' · '), keep = parts.filter(function (x) { return !/-?\d+(\.\d+)?% contra /.test(x); });
        var comp = parts.filter(function (x) { return /-?\d+(\.\d+)?% contra /.test(x); })[0] || '';
        var enCurso = /mes en curso/.test(first.querySelector('.bi-kpi-label').textContent);
        noteEl.textContent = keep.concat(enCurso ? ['Mes en curso · se compara al cierre del mes'] : []).join(' · ');
        if (comp && !lb.querySelector('.rbi-coloc-cmp')) {
          var mm = /^(-?\d+(?:\.\d+)?)% contra (.+)$/.exec(comp.trim());
          var cur = first.querySelector('.bi-kpi-value'), lab = first.querySelector('.bi-kpi-label');
          lb.appendChild(el('div', 'rbi-coloc-cmp', '<table class="rbi-cmp-table"><caption>Comparación con el mes anterior</caption><thead><tr><th>Mes</th><th class="num">Colocación</th><th>Contra</th><th class="num">Variación</th></tr></thead><tbody><tr>' +
            '<td>' + esc(T(lab).replace(/Colocación /, '').replace(/ \(mes en curso\)/, '') + (enCurso ? ' (mes en curso)' : '')) + '</td><td class="num">' + esc(T(cur)) + '</td><td>' + esc(mm ? mm[2] : '') + '</td><td class="num">' + esc(mm ? (Number(mm[1]) > 0 ? '+' : '') + mm[1] + '%' : comp.trim()) + '</td></tr></tbody></table><p class="rbi-cmp-orig"><span>Texto original del recuadro:</span> <span class="rbi-cmp-orig-t">' + esc(orig.trim()) + '</span></p>'));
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
      var c = card('analisis', 4, 'rbi-compact', cardHead(title, scope, key));
      var b = body(c);
      b.setAttribute('data-rbi-gen', '1');
      b.innerHTML = keyFigure(key1, opts && opts.fallback) + (opts && opts.before || '') + miniRows(rows, opts) + (opts && opts.after || '');
      modal(key, title, scope, sub || '', modalNodes || [src]);
      return c;
    }
    var rent = biCard('rentabilidad');
    if (rent) compact('rentabilidad', 'Rentabilidad', 'cartera', rent, findKpi(rent, '.bi-kpi', 'Total cobrado'),
      pickRows(tableByCaption(rent, 'Rentabilidad por rango de monto'), [0, 1, 4], 5), { cols: ['Rango de monto', 'Créditos', 'Total cobrado'] });
    if (margen) compact('margen', 'Margen financiero neto', 'cartera', margen, kpiParts(margen.querySelector('.bi-kpi')),
      pickRows(tableByCaption(margen, 'Margen financiero neto por mes'), [0, 6, 7], 5, true), { cols: ['Mes', 'Margen neto', 'Margen anual'] });
    var quien = biCard('quien-paga');
    if (quien) compact('quien', 'Quién paga mejor', 'corte', quien, findKpi(quien, '.bi-kpi', 'Al corriente'),
      pickRows(tableByCaption(quien, 'Quién paga mejor por plazo'), [0, 2, 3], 5), { cols: ['Plazo', '% al corriente', 'Días de atraso prom.'], after: quien.querySelector('.bi-disclaimer') ? '<p class="rbi-disclaimer">' + esc(T(quien.querySelector('.bi-disclaimer'))) + '</p>' : '' });
    if (metrics) {
      var mt = metrics.querySelector('table'), mh = mt ? headers(mt) : [], isKam = mh[0] && /KAM/.test(mh[0]);
      var nRows = mt ? bodyRows(mt).length : 0;
      compact('desempeno', 'Desempeño por doctor y KAM', 'periodo', metrics, { label: isKam ? 'KAM con actividad' : 'Doctores y clínicas con pacientes', value: String(nRows), note: '' },
        pickParts(mt, [0, 1, 2], 5), { cols: mh.length ? [mh[0], mh[1], mh[2]] : null, empty: 'Sin pacientes referidos en el periodo.' });
    }
    if (tramo) {
      var tk = findKpi(cob, '.crm-ind-stat', 'Total en mora');
      compact('tramo', 'Tramo de atraso', 'corte', tramo, tk, pickRows(tramo.querySelector('table'), [0, 1, 2], 5), { cols: ['Tramo de atraso', 'Créditos', 'Monto en mora'] });
    }
    if (kam) {
      var kt = kam.querySelector('table');
      compact('kam', 'Tablero por KAM', 'cartera', kam, findKpi(kam, '.crm-ind-stat', 'Saldo de cartera'), pickRows(kt, [0, 2, 6], 5), { cols: ['KAM', 'Saldo de cartera', 'Monto en mora'] });
    }
    if (prov) {
      var pr = Array.prototype.slice.call(prov.querySelectorAll('.chart-provider-row')).slice(0, 5).map(function (r) { return [T(r.querySelector('.chart-bar-label strong')) || T(r.querySelector('.chart-bar-label')), T(r.querySelector('.chart-bar-value'))]; });
      var sels = prov.querySelectorAll('select'), sel = sels[sels.length - 1], metricLabel = sel && sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].text : '';
      compact('distribucion', 'Distribución por doctor', 'periodo', prov, { label: metricLabel || 'Métrica', value: pr.length ? pr[0][0] : '—', note: pr.length ? 'Primer lugar · ' + pr[0][1] : '' }, pr, { bar: 1, cols: ['Doctor / clínica', metricLabel || 'Valor'], empty: 'No hay médicos o clínicas para este filtro.' });
      if (charts && !evol && charts.parentNode === stash) { /* bloque sin otras gráficas: su encabezado va con la distribución */ mv(charts, doc.querySelector('[data-rbi-modal="distribucion"] .rbi-modal-body')); }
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
    if (state.open) { var om = modals.querySelector('[data-rbi-modal="' + state.open + '"]'); if (om) om.hidden = false; else state.open = ''; }
    root.classList.toggle('rbi-has-modal', !!state.open);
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
    state.open = key; m.hidden = false;
    var r = m.closest('.rbi-root'); if (r) r.classList.add('rbi-has-modal');
    var b = m.querySelector('.rbi-close'); try { b && b.focus({ preventScroll: true }); } catch (e) {}
  }
  function closeModal() {
    var key = state.open; state.open = '';
    Array.prototype.forEach.call(doc.querySelectorAll('.rbi-modal'), function (m) { m.hidden = true; });
    var r = doc.querySelector('#dashboard > .rbi-root'); if (r) r.classList.remove('rbi-has-modal');
    var opener = key && doc.querySelector('[data-rbi-open="' + key + '"]'); try { opener && opener.focus({ preventScroll: true }); } catch (e) {}
  }
  function onClick(ev) {
    var t = ev.target; if (!t || !t.closest) return;
    if (!t.closest('#dashboard')) return;
    var b;
    if ((b = t.closest('[data-rbi-tab]'))) {
      state.tab = b.getAttribute('data-rbi-tab');
      Array.prototype.forEach.call(doc.querySelectorAll('#dashboard .rbi-tab'), function (x) { var on = x === b; x.classList.toggle('active', on); x.setAttribute('aria-selected', String(on)); });
      Array.prototype.forEach.call(doc.querySelectorAll('#dashboard .rbi-panel'), function (p) { p.hidden = p.id !== 'rbiPanel-' + state.tab; });
      return;
    }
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
    g.PulzzoResumenBI = { lists: LISTS, csvFrom: csvFrom, apply: apply, state: state, parseCell: parseCell, csvFor: csvFor, download: download, previousRange: previousRange, colocacionSerie: colocacionSerie, open: openModal, close: closeModal };
    return true;
  }
  if (doc && doc.readyState) install();
})(typeof globalThis !== 'undefined' ? globalThis : window);
