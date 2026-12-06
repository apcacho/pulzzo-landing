/* Etapa 6b · Solicitudes de doctores y clínicas: variables globales que la versión actual declara en su script
 * principal (inline-1.js: «let session=null», «let db=loadPulzzoDemoState()», «function can(cap)») y que usan sus
 * módulos doctor-publication-backoffice.js (insignia «Publicado · demo local» / «Sin publicar») y
 * crm-office-adapter.js (permiso para mostrar «Altas en captura»). El armazón de la v2 no carga inline-1.js, así que
 * aquí se declaran igual (mismo ámbito léxico global de los scripts clásicos) y siguen la misma sesión del personal
 * (pulzzo.staff.session.v1, staff-access) y el mismo estado guardado (pulzzo_backoffice_demo).
 * No se declaran currentView ni providerMode: esos módulos solo los leen con «typeof …==='undefined'». */
// Etapa 6b · Solicitudes de pacientes: backoffice-insights.js se carga solo por su barra «Exportar CSV/Excel»;
// su montaje (búsqueda global y botón «Desempeño y metas KAM» de la barra superior) no se instala aquí, porque
// el armazón ya tiene esa barra. insightsInstall() no hace nada si esta marca está puesta.
window.__pulzzoInsightsInstalled = true;
let session = null;
let db = null;
function pzLegacyGlobalsStaff() {
  return (typeof window !== 'undefined' && window.PulzzoStaffAccess) || null;
}
// Igual que staffCurrentSession() de la versión actual: la sesión en memoria se actualiza con la resuelta, o se anula.
function staffCurrentSession() {
  let current = null;
  try {
    const staffAccess = pzLegacyGlobalsStaff();
    current = session && staffAccess?.resolveSession(session);
    const active = current && staffAccess.getSession();
    if (!active || active.sessionId !== current.sessionId) current = null;
  } catch (error) { try { console.error('Pulzzo', error); } catch (_log) {} }
  if (!current && session) { session = null; }
  else if (current) { Object.keys(session).forEach(key => delete session[key]); Object.assign(session, current); current = session; }
  return current;
}
function can(cap) { const current = staffCurrentSession(); return !!(current && pzLegacyGlobalsStaff()?.can(current, cap)); }
// La sesión del armazón es la misma sesión guardada del personal.
function pzLegacyGlobalsSyncSession() {
  try {
    const staffAccess = pzLegacyGlobalsStaff();
    const active = staffAccess && staffAccess.getSession();
    session = active || null;
  } catch (_) { session = null; }
}
// db: el estado guardado (igual al db en memoria de la copia). Se relee cuando cambia el texto guardado.
let pzLegacyGlobalsDbRaw = null;
function pzLegacyGlobalsSyncDb() {
  let raw = null;
  try { raw = localStorage.getItem('pulzzo_backoffice_demo'); } catch (_) { raw = null; }
  if (db && raw === pzLegacyGlobalsDbRaw) return;
  pzLegacyGlobalsDbRaw = raw;
  try {
    const s = raw ? JSON.parse(raw) : null;
    db = s && typeof s === 'object' ? s : { patients: [], providers: [], audit: [], corrections: [] };
  } catch (_) { db = { patients: [], providers: [], audit: [], corrections: [] }; }
}
// Igual que la versión actual (inline-1.js): versión del estado que leyó esta página y comprobación de sesión/datos
// que usa crm-office-adapter.js. Si otra pestaña cambió los datos, lanza el mismo error.
const DEMO_STORAGE_KEY = 'pulzzo_backoffice_demo';
var dispersionLedgerStorageVersion = localStorage.getItem(DEMO_STORAGE_KEY);
function servicingOfficeAssertCurrent() {
  if (!staffCurrentSession()) throw Error('La sesión de personal cambió o ya no está activa. Inicia sesión nuevamente.');
  if (localStorage.getItem(DEMO_STORAGE_KEY) !== dispersionLedgerStorageVersion) throw Error('Los datos cambiaron en otra pestaña. Recarga antes de continuar.');
  return true;
}
var operationalAuditBaseline;
function servicingOfficeText(value){return typeof value==='string'?value:typeof value==='number'&&Number.isFinite(value)?String(value):'';}
function servicingOfficeId(value){return servicingOfficeText(value).trim();}
function servicingOfficeAccount(kind,id){
  id=servicingOfficeId(id);
  const registry=JSON.parse(localStorage.getItem('pulzzo_demo_accounts_v1')||'{}');
  if(!id||!registry||typeof registry!=='object'||!registry[kind]||!Object.prototype.hasOwnProperty.call(registry[kind],id)||!registry[kind][id]||typeof registry[kind][id]!=='object')throw Error('Selecciona una cuenta de prueba registrada mediante su ID.');
  return id;
}
function servicingOfficeRequire(cap){if(!can(cap))throw Error('Tu rol no permite esta acción del portal demo.');}
pzLegacyGlobalsSyncSession();
pzLegacyGlobalsSyncDb();
if (typeof setInterval === 'function') setInterval(() => { pzLegacyGlobalsSyncSession(); pzLegacyGlobalsSyncDb(); }, 1000);
if (typeof window.addEventListener === 'function') {
  window.addEventListener('storage', () => { pzLegacyGlobalsSyncSession(); pzLegacyGlobalsSyncDb(); });
  window.addEventListener('focus', () => { pzLegacyGlobalsSyncSession(); pzLegacyGlobalsSyncDb(); });
}
