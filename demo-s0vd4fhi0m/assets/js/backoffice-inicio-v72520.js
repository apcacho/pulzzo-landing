/* v72.5.20: arranque vacío en el cliente real, limpieza inicial de datos de negocio (una vez)
   y detección de entorno de pruebas automáticas. No toca staff, configuración ni la bitácora. */
(function (root) {
  var LIMPIEZA_KEY = 'pulzzo.limpiezaInicial.v72520';
  var DEMO_KEY = 'pulzzo_backoffice_demo';
  var DEMO_VERSION_KEY = 'pulzzo_backoffice_demo_version';
  var KEEP_KEYS = {
    'pulzzo.staff.directory.v1': 1,
    'pulzzo.staff.session.v1': 1,
    'pulzzo_backoffice_configuration_v1': 1,
    'pulzzo.modoPruebas.v1': 1,
    'pulzzo.cartera.concentracion.v1': 1,
    'pulzzo.paymentOptions.v1': 1,
    'pulzzo.limpiezaInicial.v72520': 1
  };
  var WIPE_KEYS = [
    'pulzzo.backoffice.collectionNotes.v1',
    'pulzzo.manualTransfers',
    'pulzzo_cartera_cobranza_v1',
    'pulzzo_crm_assisted_demo_v1',
    'pulzzo_crm_campaigns_demo_v1',
    'pulzzo_crm_campaign_drafts_v1',
    'pulzzo_demo_accounts_v1',
    'pulzzo_v1_ops_v1',
    'pulzzo.kam.goals.v1',
    'pulzzo.doctorReferral.v1',
    'pulzzo_v1_doctor_referrals_v1',
    'pulzzo_v1_pending_redistribute',
    'pulzzo_demo_mailboxes_v1',
    'pulzzo_crm_onboarding_context_v1',
    'pulzzo_crm_onboarding_staff_v1',
    'pulzzo_crm_holder_demo_session'
  ];
  var THEME_PREFIX = 'pulzzo.backoffice.tema.';
  var RENAME = {
    'Ana · KAM demo': 'Ana',
    'Luis · KAM demo': 'Luis',
    'Líder KAM demo': 'Líder KAM'
  };

  function pulzzoIsLiveClient() {
    try {
      if (typeof testStaffSession === 'function') return false;
      if (typeof root !== 'undefined' && root && root.__PULZZO_KEEP_SEED__) return false;
      var loc = (typeof root !== 'undefined' && root.location) || (typeof location !== 'undefined' && location);
      if (!loc) return false;
      var href = String(loc.href || '');
      if (/demo\.example\.test/i.test(href)) return false;
      if (loc.protocol !== 'http:' && loc.protocol !== 'https:') return false;
      if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return false;
      var ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
      if (/jsdom|Node\.js/i.test(ua)) return false;
      if (typeof process !== 'undefined' && process.versions && process.versions.node && !process.versions.chrome) return false;
      return true;
    } catch (e) {
      return false;
    }
  }

  function storage() {
    try { return root.localStorage || localStorage; } catch (e) { return null; }
  }

  function readJson(key) {
    var ls = storage();
    if (!ls) return null;
    try { return JSON.parse(ls.getItem(key) || 'null'); } catch (e) { return null; }
  }

  function writeJson(key, value) {
    var ls = storage();
    if (!ls) return;
    try { ls.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore quota */ }
  }

  function describeWipe(report) {
    var parts = [];
    var labels = {
      solicitudes: 'solicitudes y créditos',
      doctores: 'doctores y clínicas',
      correcciones: 'correcciones',
      notasCobranza: 'notas de cobranza',
      transferencias: 'transferencias',
      crm: 'registros de CRM',
      cuentas: 'cuentas de pacientes',
      operaciones: 'operaciones de fases',
      metasKam: 'metas KAM',
      otros: 'otros almacenes de negocio'
    };
    Object.keys(labels).forEach(function (k) {
      if (report[k] > 0) parts.push(report[k] + ' ' + labels[k]);
    });
    if (!parts.length) return 'No había datos de negocio que limpiar.';
    return 'Se limpiaron: ' + parts.join(', ') + '. Se conservaron usuarios, permisos, configuración y la bitácora.';
  }

  function auditEntry(comment) {
    var stamp = new Date();
    return {
      actorId: 'system',
      actorRoles: [],
      actorName: 'sistema',
      at: stamp.toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' }),
      createdAt: stamp.toISOString(),
      user: 'sistema',
      role: 'sistema',
      action: 'Limpieza inicial de datos',
      entity: 'Configuración',
      entityKind: 'configuracion',
      comment: comment
    };
  }

  function countMap(obj) {
    if (!obj || typeof obj !== 'object') return 0;
    if (Array.isArray(obj)) return obj.length;
    return Object.keys(obj).length;
  }

  function wipeOfficeBusiness(stored, report) {
    if (!stored || typeof stored !== 'object') return stored;
    report.solicitudes = Array.isArray(stored.patients) ? stored.patients.length : 0;
    report.doctores = Array.isArray(stored.providers) ? stored.providers.length : 0;
    report.correcciones = Array.isArray(stored.corrections) ? stored.corrections.length : 0;
    stored.patients = [];
    stored.providers = [];
    stored.corrections = [];
    return stored;
  }

  function pulzzoLimpiezaInicial() {
    var ls = storage();
    if (!ls || !pulzzoIsLiveClient()) return { ran: false };
    if (ls.getItem(LIMPIEZA_KEY)) return { ran: false, already: true };
    var report = { solicitudes: 0, doctores: 0, correcciones: 0, notasCobranza: 0, transferencias: 0, crm: 0, cuentas: 0, operaciones: 0, metasKam: 0, otros: 0 };
    var stored = readJson(DEMO_KEY);
    if (stored && typeof stored === 'object') {
      wipeOfficeBusiness(stored, report);
      if (!Array.isArray(stored.audit)) stored.audit = [];
      stored.audit.unshift(auditEntry(describeWipe(report)));
      /* se reescribe abajo, después de contar el resto, con el comentario completo */
    }

    function take(key, field) {
      var raw = ls.getItem(key);
      if (raw == null || raw === '') return;
      var data = null;
      try { data = JSON.parse(raw); } catch (e) { data = raw; }
      report[field] = (report[field] || 0) + (typeof data === 'string' ? 1 : countMap(data));
      ls.removeItem(key);
    }
    take('pulzzo.backoffice.collectionNotes.v1', 'notasCobranza');
    take('pulzzo.manualTransfers', 'transferencias');
    var crm = readJson('pulzzo_crm_assisted_demo_v1');
    if (crm && typeof crm === 'object') {
      report.crm = countMap(crm.contacts) + countMap(crm.expedients) + countMap(crm.tasks) + countMap(crm.activities);
      /* Conserva la bitácora del CRM; borra contactos, expedientes, tareas y actividades. */
      crm.contacts = {};
      crm.expedients = {};
      crm.tasks = {};
      crm.activities = {};
      crm.invitations = {};
      crm.referrals = {};
      writeJson('pulzzo_crm_assisted_demo_v1', crm);
    }
    take('pulzzo_crm_campaigns_demo_v1', 'crm');
    take('pulzzo_crm_campaign_drafts_v1', 'crm');
    take('pulzzo_demo_accounts_v1', 'cuentas');
    take('pulzzo_v1_ops_v1', 'operaciones');
    take('pulzzo.kam.goals.v1', 'metasKam');
    take('pulzzo.doctorReferral.v1', 'otros');
    take('pulzzo_v1_doctor_referrals_v1', 'otros');
    take('pulzzo_v1_pending_redistribute', 'otros');
    take('pulzzo_demo_mailboxes_v1', 'otros');
    take('pulzzo_crm_onboarding_context_v1', 'otros');
    take('pulzzo_crm_onboarding_staff_v1', 'otros');
    take('pulzzo_crm_holder_demo_session', 'otros');
    take('pulzzo_cartera_cobranza_v1', 'otros');

    var comment = describeWipe(report);
    if (!stored || typeof stored !== 'object') {
      stored = { patients: [], providers: [], audit: [], corrections: [] };
    }
    if (!Array.isArray(stored.audit)) stored.audit = [];
    if (!stored.audit.length || stored.audit[0].action !== 'Limpieza inicial de datos') {
      stored.audit.unshift(auditEntry(comment));
    } else {
      stored.audit[0].comment = comment;
    }
    writeJson(DEMO_KEY, stored);
    try { ls.setItem(LIMPIEZA_KEY, new Date().toISOString()); } catch (e2) { /* ignore */ }
    return { ran: true, report: report, comment: comment };
  }

  function pulzzoRelabelStaffDemoNames() {
    if (!pulzzoIsLiveClient()) return 0;
    var state = readJson('pulzzo.staff.directory.v1');
    if (!state || !state.users || typeof state.users !== 'object') return 0;
    var n = 0;
    Object.keys(state.users).forEach(function (id) {
      var user = state.users[id];
      if (!user || !user.name) return;
      if (RENAME[user.name]) { user.name = RENAME[user.name]; n++; }
    });
    if (n) writeJson('pulzzo.staff.directory.v1', state);
    return n;
  }

  function emptyOfficeState() {
    return { patients: [], providers: [], audit: [], corrections: [] };
  }

  var api = {
    pulzzoIsLiveClient: pulzzoIsLiveClient,
    pulzzoLimpiezaInicial: pulzzoLimpiezaInicial,
    pulzzoRelabelStaffDemoNames: pulzzoRelabelStaffDemoNames,
    emptyOfficeState: emptyOfficeState,
    LIMPIEZA_KEY: LIMPIEZA_KEY
  };
  if (root) {
    root.PulzzoInicioV72520 = api;
    root.pulzzoIsLiveClient = pulzzoIsLiveClient;
    root.emptyOfficeState = emptyOfficeState;
  }
  if (typeof globalThis !== 'undefined') {
    globalThis.PulzzoInicioV72520 = api;
    globalThis.pulzzoIsLiveClient = pulzzoIsLiveClient;
    globalThis.emptyOfficeState = emptyOfficeState;
  }
  try { pulzzoLimpiezaInicial(); } catch (e) { /* no bloquear el arranque */ }
  try { pulzzoRelabelStaffDemoNames(); } catch (e2) { /* ignore */ }
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : this);
