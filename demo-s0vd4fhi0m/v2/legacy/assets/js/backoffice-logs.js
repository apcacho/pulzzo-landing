/* v72.5.18: vista Logs. Solo lectura. Une bitácoras locales existentes; no las migra ni las borra.
 * El adaptador de backend queda preparado y desconectado (no llama a /workspace/pulzzo-backend). */
(function (root, factory) {
  var api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.PulzzoLogs = api;
  if (typeof document !== 'undefined') {
    try { api.install(); } catch (e) { /* la vista se instala cuando el backoffice ya cargó */ }
  }
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  var STAFF_KEY = 'pulzzo.staff.directory.v1';
  var SECRET_KEY = /ciec|password|passwd|secret|token|apikey|api[_-]?key|verifier|authorization|bearer/i;
  var filters = { user: '', module: '', from: '', to: '' };
  var hooks = { download: null };

  function g(name) {
    try {
      if (typeof root !== 'undefined' && root && typeof root[name] !== 'undefined') return root[name];
    } catch (e) { /* ignore */ }
    try {
      if (typeof globalThis !== 'undefined' && typeof globalThis[name] !== 'undefined') return globalThis[name];
    } catch (e2) { /* ignore */ }
    /* let/const del programa en línea no cuelgan de window; un script clásico posterior sí los ve. */
    try {
      if (name === 'db' && typeof db !== 'undefined') return db;
      if (name === 'session' && typeof session !== 'undefined') return session;
      if (name === 'currentView' && typeof currentView !== 'undefined') return currentView;
      if (name === 'navItems' && typeof navItems !== 'undefined') return navItems;
      if (name === 'addAudit' && typeof addAudit !== 'undefined') return addAudit;
      if (name === 'staffCurrentSession' && typeof staffCurrentSession !== 'undefined') return staffCurrentSession;
      if (name === 'staffSynchronizeSession' && typeof staffSynchronizeSession !== 'undefined') return staffSynchronizeSession;
      if (name === 'staffCanView' && typeof staffCanView !== 'undefined') return staffCanView;
      if (name === 'setView' && typeof setView !== 'undefined') return setView;
      if (name === 'render' && typeof render !== 'undefined') return render;
      if (name === 'backofficeNavIcon' && typeof backofficeNavIcon !== 'undefined') return backofficeNavIcon;
      if (name === 'toast' && typeof toast !== 'undefined') return toast;
      if (name === 'persist' && typeof persist !== 'undefined') return persist;
      if (name === 'can' && typeof can !== 'undefined') return can;
    } catch (e3) { /* ignore */ }
    return undefined;
  }

  function canView() {
    try {
      var sessionFn = g('staffCurrentSession');
      var s = typeof sessionFn === 'function' ? sessionFn() : g('session');
      if (!s) return false;
      var roles = [].concat(s.roles || []);
      var id = String(s.roleId || s.role || '').toLowerCase();
      var label = String(s.label || '').toLowerCase();
      if (roles.indexOf('admin') >= 0 || roles.indexOf('risk') >= 0) return true;
      if (id === 'admin' || id === 'risk') return true;
      if (label === 'administrador' || label === 'riesgo') return true;
      return false;
    } catch (e) { return false; }
  }

  function storageGet(key) {
    try {
      var ls = g('localStorage');
      if (ls && typeof ls.getItem === 'function') return ls.getItem(key);
    } catch (e) { /* ignore */ }
    return null;
  }

  function readJson(key) {
    try { return JSON.parse(storageGet(key) || 'null'); } catch (e) { return null; }
  }

  function canViewCiec() {
    try {
      if (typeof staffCanViewCiec === 'function') return !!staffCanViewCiec();
      var sessionFn = g('staffCurrentSession');
      var s = typeof sessionFn === 'function' ? sessionFn() : g('session');
      var access = g('staffAccess') || (root && root.PulzzoStaffAccess);
      if (s && access && typeof access.canViewCiec === 'function') return !!access.canViewCiec(s);
      return canView();
    } catch (e) { return false; }
  }

  function isCiecKey(key) {
    return /ciec/i.test(String(key || ''));
  }

  function maskScalar(value, allowCiec) {
    if (value == null || value === '') return value;
    var s = String(value);
    if (!allowCiec) {
      s = s.replace(/\bCIECdemo\d+\b/gi, '••••');
      s = s.replace(/(ciec\s*[^:·]*[:]\s*)([^\s·;,]+)/gi, '$1••••');
    }
    return s;
  }

  function maskAny(value, key, allowCiec) {
    if (value == null || value === '') return value;
    if (key && SECRET_KEY.test(String(key))) {
      if (allowCiec && isCiecKey(key)) return value;
      return '••••';
    }
    if (Array.isArray(value)) return value.map(function (item) { return maskAny(item, null, allowCiec); });
    if (typeof value === 'object') {
      var out = {};
      Object.keys(value).forEach(function (k) { out[k] = maskAny(value[k], k, allowCiec); });
      return out;
    }
    return maskScalar(value, allowCiec);
  }

  function isEmpty(value) {
    if (value == null || value === '') return true;
    if (typeof value === 'object' && !Array.isArray(value) && !Object.keys(value).length) return true;
    if (Array.isArray(value) && !value.length) return true;
    return false;
  }

  function stringify(value) {
    if (value == null || value === '') return '—';
    if (typeof value === 'object') {
      try {
        return Object.keys(value).map(function (k) {
          var v = value[k];
          if (v != null && typeof v === 'object') {
            try { v = JSON.stringify(v); } catch (e) { v = String(v); }
          }
          return k + ': ' + v;
        }).join('; ');
      } catch (e2) { return String(value); }
    }
    return String(value);
  }

  function displayPair(ev) {
    var before = ev.before != null ? ev.before : ev.valorAnterior;
    var after = ev.after != null ? ev.after : ev.valorNuevo;
    var comment = String(ev.comment || ev.details || ev.detalle || '');
    var match = comment.match(/Valor anterior:\s*(.*?)\s*[·|]\s*Nuevo:\s*(.*)$/i);
    if (!match) match = comment.match(/de\s+(.+?)\s+a\s+(.+)$/i);
    if (before == null && match) before = match[1];
    if (after == null && match) after = match[2];
    var allowCiec = canViewCiec();
    before = maskAny(before, null, allowCiec);
    after = maskAny(after, null, allowCiec);
    if (isEmpty(before) && isEmpty(after)) return { before: '—', after: '—' };
    return {
      before: isEmpty(before) ? '—' : stringify(before),
      after: isEmpty(after) ? '—' : stringify(after)
    };
  }

  function eventDate(ev) {
    var candidates = [ev.createdAt, ev.at, ev.ts, ev.timestamp, ev.when, ev.date];
    for (var i = 0; i < candidates.length; i++) {
      var raw = candidates[i];
      if (raw == null || raw === '') continue;
      if (raw instanceof Date && !isNaN(raw.getTime())) return raw;
      var parsed = Date.parse(raw);
      if (!isNaN(parsed)) return new Date(parsed);
    }
    return null;
  }

  function formatWhen(date) {
    if (!date || isNaN(date.getTime())) return '—';
    var parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'America/Mexico_City',
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(date);
    function part(type) {
      for (var i = 0; i < parts.length; i++) if (parts[i].type === type) return parts[i].value;
      return '';
    }
    return part('day') + '/' + part('month') + '/' + part('year') + ' ' + part('hour') + ':' + part('minute');
  }

  function dayKey(date) {
    if (!date || isNaN(date.getTime())) return '';
    var parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Mexico_City',
      year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(date);
    function part(type) {
      for (var i = 0; i < parts.length; i++) if (parts[i].type === type) return parts[i].value;
      return '';
    }
    return part('year') + '-' + part('month') + '-' + part('day');
  }

  function inferModule(ev, source) {
    if (source === 'permisos') return 'Permisos';
    if (source === 'crm') return 'CRM';
    var kind = String(ev.entityKind || ev.kind || '');
    var action = String(ev.action || ev.evento || '');
    var entity = String(ev.entity || ev.subject || ev.referencia || '');
    var blob = (kind + ' ' + action + ' ' + entity).toLowerCase();
    if (kind === 'patient' || kind === 'provider' || /expediente|paciente|doctor|clínica|clinica/.test(blob)) return 'Expediente';
    if (/permiso|policy_|user_|rol |grupo |directory|invitaci/.test(blob)) return 'Permisos';
    if (/condona/.test(blob)) return 'Condonaciones';
    if (/transfer/.test(blob)) return 'Transferencias';
    if (/export/.test(blob)) return 'Exportaciones';
    if (/concentraci|cartera|l[ií]mite de concentraci/.test(blob) || kind === 'cartera' || entity === 'Cartera') return 'Cartera';
    if (/configura|ajustes|producto|regla|mora|aging|pausa|modo pruebas|datos de ejemplo/.test(blob) || kind === 'configuracion' || entity === 'Configuración') return 'Configuración';
    if (entity === 'Logs' || kind === 'logs') return 'Logs';
    if (/crm/.test(blob)) return 'CRM';
    return entity || 'Operaciones';
  }

  function normalize(ev, source) {
    ev = ev || {};
    var when = eventDate(ev);
    var pair = displayPair(ev);
    var user = ev.user || ev.actorName || ev.actorEmail || ev.email || ev.actorId || '';
    var role = ev.role || ev.actorRole || ev.actorRoles || '';
    if (Array.isArray(role)) role = role.join(', ');
    var action = ev.action || ev.evento || ev.type || 'Acción';
    var entity = ev.entity || ev.subject || ev.contactId || ev.referencia || '';
    var comment = maskScalar(String(ev.comment || ev.details || ev.detalle || ''), canViewCiec());
    return {
      id: ev.id || [source, ev.createdAt || ev.at || '', action, entity, user].join('|'),
      source: source,
      when: when,
      whenLabel: formatWhen(when),
      day: dayKey(when),
      user: maskScalar(user) || '—',
      role: role || '—',
      action: maskScalar(action),
      entity: maskScalar(String(entity || '—')),
      module: inferModule(ev, source),
      before: pair.before,
      after: pair.after,
      comment: comment,
      hasPair: pair.before !== '—' || pair.after !== '—'
    };
  }

  function fromDbAudit() {
    var db = g('db');
    var list = db && Array.isArray(db.audit) ? db.audit : [];
    return list.map(function (ev) { return normalize(ev, 'operativo'); });
  }

  function fromStaffDirectory() {
    var raw = readJson(STAFF_KEY);
    var list = raw && Array.isArray(raw.audit) ? raw.audit : [];
    return list.map(function (ev) { return normalize(ev, 'permisos'); });
  }

  function fromCrm() {
    var rows = [];
    try {
      var store = g('PulzzoCrmDemo') || (g('window') && g('window').PulzzoCrmDemo);
      if (store && store.store && typeof store.store.listAudit === 'function') {
        rows = store.store.listAudit() || [];
      }
    } catch (e) { rows = []; }
    return (rows || []).map(function (ev) { return normalize(ev, 'crm'); });
  }

  function collectLocal() {
    var all = fromDbAudit().concat(fromStaffDirectory()).concat(fromCrm());
    all.sort(function (a, b) {
      var at = a.when ? a.when.getTime() : 0;
      var bt = b.when ? b.when.getTime() : 0;
      return bt - at;
    });
    return all;
  }

  /* Reservado: cuando el backoffice se conecte a pulzzo-backend se leerá la bitácora real aquí.
   * Hoy no se llama a ninguna URL ni se enciende el adaptador existente. */
  function collectBackend() {
    return { ok: false, reason: 'not_connected', rows: [] };
  }

  function list() {
    return collectLocal();
  }

  function applyFilters(rows, query) {
    query = query || filters;
    return (rows || []).filter(function (row) {
      if (query.user && row.user !== query.user) return false;
      if (query.module && row.module !== query.module) return false;
      if (query.from && (!row.day || row.day < query.from)) return false;
      if (query.to && (!row.day || row.day > query.to)) return false;
      return true;
    });
  }

  function unique(rows, key) {
    var seen = {};
    var out = [];
    rows.forEach(function (row) {
      var value = row[key];
      if (!value || value === '—' || seen[value]) return;
      seen[value] = true;
      out.push(value);
    });
    out.sort(function (a, b) { return String(a).localeCompare(String(b), 'es'); });
    return out;
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function csvEscape(value) {
    var s = String(value == null ? '' : value);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    if (/[",\n\r]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function toCsv(rows) {
    var headers = ['Fecha', 'Usuario', 'Rol', 'Módulo', 'Acción', 'Entidad', 'Anterior', 'Nuevo', 'Comentario'];
    var lines = [headers.join(',')];
    (rows || []).forEach(function (row) {
      lines.push([
        csvEscape(row.whenLabel), csvEscape(row.user), csvEscape(row.role),
        csvEscape(row.module), csvEscape(row.action), csvEscape(row.entity),
        csvEscape(row.before), csvEscape(row.after), csvEscape(row.comment)
      ].join(','));
    });
    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  function recordExport(count) {
    var add = g('addAudit');
    var comment = String(count) + ' registros · CSV';
    if (typeof add === 'function') {
      try { add('Exportación de logs', 'Logs', comment, 'logs'); } catch (e) { /* no bloquea la descarga */ }
    }
    return comment;
  }

  function downloadCsv(filename, text) {
    if (typeof hooks.download === 'function') return hooks.download(filename, text);
    var blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      try { document.body.removeChild(a); URL.revokeObjectURL(url); } catch (e) { /* ignore */ }
    }, 0);
  }

  function exportFilename(now) {
    now = now || new Date();
    var parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Mexico_City',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(now);
    function part(type) {
      for (var i = 0; i < parts.length; i++) if (parts[i].type === type) return parts[i].value;
      return '00';
    }
    return 'pulzzo-logs-' + part('year') + part('month') + part('day') + '-' + part('hour') + part('minute') + '.csv';
  }

  function exportCsv(rows) {
    var filtered = rows || applyFilters(list(), filters);
    var csv = toCsv(filtered);
    recordExport(filtered.length);
    downloadCsv(exportFilename(), csv);
    return csv;
  }

  function optionList(values, selected) {
    return '<option value="">Todos</option>' + values.map(function (value) {
      return '<option value="' + escapeHtml(value) + '"' + (value === selected ? ' selected' : '') + '>' + escapeHtml(value) + '</option>';
    }).join('');
  }

  function render() {
    var host = typeof document !== 'undefined' ? document.getElementById('logs') : null;
    if (!host) return '';
    if (!canView()) {
      host.innerHTML = '<p class="pz-logs-empty">Sin acceso. Tu cuenta no tiene permiso para esta sección.</p>';
      return host.innerHTML;
    }
    var all = list();
    var rows = applyFilters(all, filters);
    var html = '';
    html += '<div class="pz-logs-toolbar" role="search">';
    html += '<div class="pz-logs-field"><label for="pzLogsUser">Usuario</label><select id="pzLogsUser">' + optionList(unique(all, 'user'), filters.user) + '</select></div>';
    html += '<div class="pz-logs-field"><label for="pzLogsModule">Módulo</label><select id="pzLogsModule">' + optionList(unique(all, 'module'), filters.module) + '</select></div>';
    html += '<div class="pz-logs-field"><label for="pzLogsFrom">Desde</label><input id="pzLogsFrom" type="date" value="' + escapeHtml(filters.from) + '"></div>';
    html += '<div class="pz-logs-field"><label for="pzLogsTo">Hasta</label><input id="pzLogsTo" type="date" value="' + escapeHtml(filters.to) + '"></div>';
    html += '<div class="pz-logs-actions"><button type="button" class="btn btn-secondary" id="pzLogsClear">Quitar filtros</button>';
    html += '<button type="button" class="btn btn-primary" id="pzLogsExport">Exportar CSV</button></div></div>';
    html += '<p class="pz-logs-meta" id="pzLogsMeta">' + rows.length + ' de ' + all.length + ' registros · solo lectura</p>';
    html += '<div class="pz-logs-wrap"><table class="pz-logs-table"><thead><tr>';
    html += '<th scope="col">Cuándo</th><th scope="col">Quién</th><th scope="col">Qué</th><th scope="col">Módulo</th><th scope="col">Antes → después</th>';
    html += '</tr></thead><tbody>';
    if (!rows.length) {
      html += '<tr><td class="pz-logs-empty" colspan="5">No hay registros con esos filtros.</td></tr>';
    } else {
      rows.forEach(function (row) {
        html += '<tr>';
        html += '<td class="pz-logs-when">' + escapeHtml(row.whenLabel) + '</td>';
        html += '<td>' + escapeHtml(row.user) + (row.role && row.role !== '—' ? '<br><span class="pz-logs-meta">' + escapeHtml(row.role) + '</span>' : '') + '</td>';
        html += '<td>' + escapeHtml(row.action) + (row.entity && row.entity !== '—' ? '<br><span class="pz-logs-meta">' + escapeHtml(row.entity) + '</span>' : '') + '</td>';
        html += '<td class="pz-logs-module">' + escapeHtml(row.module) + '</td>';
        html += '<td class="pz-logs-pair">' + escapeHtml(row.before) + '<span class="pz-logs-arrow">→</span>' + escapeHtml(row.after) + '</td>';
        html += '</tr>';
      });
    }
    html += '</tbody></table></div>';
    host.innerHTML = html;
    bind();
    return html;
  }

  function bind() {
    var user = document.getElementById('pzLogsUser');
    var module = document.getElementById('pzLogsModule');
    var from = document.getElementById('pzLogsFrom');
    var to = document.getElementById('pzLogsTo');
    var clear = document.getElementById('pzLogsClear');
    var exp = document.getElementById('pzLogsExport');
    function applyFromUi() {
      filters.user = user ? user.value : '';
      filters.module = module ? module.value : '';
      filters.from = from ? from.value : '';
      filters.to = to ? to.value : '';
      render();
    }
    if (user) user.addEventListener('change', applyFromUi);
    if (module) module.addEventListener('change', applyFromUi);
    if (from) from.addEventListener('change', applyFromUi);
    if (to) to.addEventListener('change', applyFromUi);
    if (clear) clear.addEventListener('click', function () {
      filters = { user: '', module: '', from: '', to: '' };
      render();
    });
    if (exp) exp.addEventListener('click', function () {
      exportCsv();
      render();
    });
  }

  function openView() {
    if (!canView()) {
      var sync = g('staffSynchronizeSession');
      if (typeof sync === 'function') sync();
      var toast = g('toast');
      if (typeof toast === 'function') toast('Sin acceso. Tu cuenta no tiene permiso para esta sección.');
      return false;
    }
    try { globalThis.currentView = 'logs'; } catch (e) { /* ignore */ }
    try { if (typeof currentView !== 'undefined') currentView = 'logs'; } catch (e2) { /* ignore */ }
    if (typeof document !== 'undefined') {
      document.querySelectorAll('.view').forEach(function (v) { v.classList.toggle('active', v.id === 'logs'); });
      document.querySelectorAll('.nav-btn').forEach(function (b) {
        var active = b.getAttribute('data-id') === 'logs';
        b.classList.toggle('active', active);
        b.setAttribute('aria-current', active ? 'page' : 'false');
      });
      var title = document.getElementById('pageTitle');
      var sub = document.getElementById('pageSub');
      if (title) title.textContent = 'Logs';
      if (sub) sub.textContent = 'Consulta de solo lectura de las bitácoras locales.';
    }
    render();
    var width = g('innerWidth');
    var closer = g('setSidebarOpen');
    if (typeof width === 'number' && width < 821 && typeof closer === 'function') closer(false, true);
    return true;
  }

  function wrapFn(name, wrapper) {
    var orig = g(name);
    if (typeof orig !== 'function' || orig.__pulzzoLogsWrap) return orig;
    var wrapped = wrapper(orig);
    wrapped.__pulzzoLogsWrap = true;
    wrapped.__pulzzoLogsOriginal = orig;
    try { globalThis[name] = wrapped; } catch (e) { /* ignore */ }
    try { if (root) root[name] = wrapped; } catch (e2) { /* ignore */ }
    return wrapped;
  }

  var installed = false;
  function install() {
    if (installed) return true;
    var items = g('navItems');
    if (Array.isArray(items) && !items.some(function (item) { return item && item.id === 'logs'; })) {
      var entry = { id: 'logs', label: 'Logs', icon: 'logs' };
      var idx = -1;
      for (var i = 0; i < items.length; i++) if (items[i] && items[i].id === 'settings') { idx = i; break; }
      if (idx >= 0) items.splice(idx, 0, entry);
      else items.push(entry);
    }
    wrapFn('backofficeNavIcon', function (orig) {
      return function (name) {
        if (name === 'logs') {
          return '<svg class="bo-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>';
        }
        return orig(name);
      };
    });
    wrapFn('staffCanView', function (orig) {
      return function (id) {
        if (id === 'logs') return canView();
        return orig.apply(this, arguments);
      };
    });
    wrapFn('setView', function (orig) {
      return function (id, options) {
        if (id === 'logs') return openView();
        return orig.apply(this, arguments);
      };
    });
    wrapFn('render', function (orig) {
      return function () {
        var view = g('currentView');
        if (view === 'logs') { render(); return; }
        return orig.apply(this, arguments);
      };
    });
    installed = true;
    return true;
  }

  var api = {
    canView: canView,
    list: list,
    collectLocal: collectLocal,
    collectBackend: collectBackend,
    filter: applyFilters,
    formatWhen: formatWhen,
    maskAny: maskAny,
    toCsv: toCsv,
    exportCsv: exportCsv,
    recordExport: recordExport,
    render: render,
    openView: openView,
    install: install,
    inferModule: inferModule,
    normalize: normalize,
    getFilters: function () { return filters; },
    setFilters: function (next) { filters = Object.assign({ user: '', module: '', from: '', to: '' }, next || {}); return filters; },
    get hooks(){ return hooks; }
  };
  return api;
});
