// v72.4.9 · PZ-037: Modo pruebas en Configuración (solo Admin).
// Al prenderlo, lo que se crea se marca con esPrueba:true. «Borrar pruebas» solo quita
// esos registros y sus dependientes. Los datos sembrados (APP-PUL-*, APP-PRUEBA, MED-00*,
// usuarios con demoSeed) nunca se marcan ni se borran. No limpia localStorage/IndexedDB.
(function(){
 const FLAG='esPrueba';
 const STORE='pulzzo.modoPruebas.v1';
 const STAFF_KEY='pulzzo.staff.directory.v1';
 const NOTE_KEY='pulzzo.backoffice.collectionNotes.v1';
 const CRM_STORE_KEY='pulzzo_crm_assisted_demo_v1';
 const CRM_MAPS=['contacts','expedients','invitations','referrals','tasks','activities','audit','events'];
 const SEED_PATIENT=/^APP-PUL-/;
 const SEED_PROVIDER=/^MED-00/;
 const PREFIX_PRUEBA=/^APP-PRUEBA-/;

 function isAdmin(){return typeof can==='function'&&can('settings');}
 function deny(){if(typeof toast==='function')toast('Solo el administrador puede cambiar el modo pruebas.');return {ok:false,error:'Solo el administrador puede cambiar el modo pruebas.'};}
 function esc(s){return typeof configEscape==='function'?configEscape(String(s||'')):String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
 function dmy(iso){const v=String(iso||'');return /^\d{4}-\d{2}-\d{2}/.test(v)?v.slice(8,10)+'/'+v.slice(5,7)+'/'+v.slice(0,4):v;}
 function nowIso(){return new Date().toISOString();}
 function actorEmail(){try{return (typeof session!=='undefined'&&session&&session.email)||'';}catch(e){return '';}}

 function isSeedRecord(record){
  if(!record||typeof record!=='object')return false;
  if(record.demoSeed===true||record.casoPrueba||record.application&&record.application.casoPrueba)return true;
  const id=String(record.id||record.creditId||record.application?.applicationId||'');
  if(PREFIX_PRUEBA.test(id)||SEED_PATIENT.test(id)||SEED_PROVIDER.test(id))return true;
  if(typeof isCasoPrueba==='function'&&isCasoPrueba(record))return true;
  return false;
 }
 function esRegistroPrueba(record){
  return !!(record&&record[FLAG]===true)&&!isSeedRecord(record);
 }

 function readMirror(){
  try{const raw=localStorage.getItem(STORE);if(!raw)return null;const s=JSON.parse(raw);return s&&typeof s==='object'?s:null;}catch(e){return null;}
 }
 function writeMirror(state){
  try{localStorage.setItem(STORE,JSON.stringify({enabled:!!state.enabled,changedAt:state.changedAt||'',changedBy:state.changedBy||''}));}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
 }
 function modoState(){
  const s=(typeof db!=='undefined'&&db&&db.modoPruebas&&typeof db.modoPruebas==='object')?db.modoPruebas:{};
  const enabled=s.enabled===true;
  return {enabled,changedAt:s.changedAt||'',changedBy:s.changedBy||'',history:Array.isArray(s.history)?s.history:[]};
 }
 function modoPruebasActivo(){return modoState().enabled;}
 function ensureState(){
  if(typeof db==='undefined'||!db)return modoState();
  if(!db.modoPruebas||typeof db.modoPruebas!=='object')db.modoPruebas={enabled:false,changedAt:'',changedBy:'',history:[]};
  if(!Array.isArray(db.modoPruebas.history))db.modoPruebas.history=[];
  return modoState();
 }
 function persistOffice(){if(typeof persist==='function')persist();}

 function collections(){
  if(typeof db==='undefined'||!db)return [];
  const list=[];
  if(Array.isArray(db.patients))list.push(['solicitudes',db.patients,'Solicitudes y créditos']);
  if(Array.isArray(db.providers))list.push(['doctores',db.providers,'Doctores y clínicas']);
  if(Array.isArray(db.corrections))list.push(['correcciones',db.corrections,'Correcciones']);
  if(Array.isArray(db.users))list.push(['usuarios',db.users,'Usuarios']);
  if(Array.isArray(db.kams))list.push(['kams',db.kams,'KAMs']);
  return list;
 }
 function allOfficeRecords(){
  const out=[];
  collections().forEach(([kind,arr])=>arr.forEach(rec=>{if(rec&&rec.id)out.push({kind,rec});}));
  return out;
 }

 const protectedIds=new Set();
 function rememberUnmarked(){
  allOfficeRecords().forEach(({rec})=>{
   if(!esRegistroPrueba(rec)&&rec.id)protectedIds.add(String(rec.id));
  });
  readStaffUsers().forEach(u=>{if(u&&u.id&&(u.demoSeed||u[FLAG]!==true))protectedIds.add('staff:'+u.id);});
 }
 function isProtected(record,kind){
  if(!record)return true;
  if(isSeedRecord(record))return true;
  const id=String(record.id||'');
  if(!id)return true;
  if(kind==='staff')return protectedIds.has('staff:'+id)||record.demoSeed===true;
  return protectedIds.has(id);
 }

 function stampRecord(record){
  if(!record||typeof record!=='object')return false;
  if(isSeedRecord(record)||esRegistroPrueba(record))return false;
  if(isProtected(record))return false;
  record[FLAG]=true;
  return true;
 }
 function modoPruebasStampNew(){
  if(!modoPruebasActivo()){
   rememberUnmarked();
   return {stamped:0};
  }
  let stamped=0;
  allOfficeRecords().forEach(({rec})=>{
   if(stampRecord(rec))stamped++;
  });
  stamped+=stampStaffNew();
  return {stamped};
 }

 function readStaffUsers(){
  try{
   const raw=localStorage.getItem(STAFF_KEY);
   if(!raw)return [];
   const state=JSON.parse(raw);
   if(!state||!state.users||typeof state.users!=='object')return [];
   return Object.values(state.users);
  }catch(e){return [];}
 }
 function writeStaffUsers(mutate){
  try{
   const raw=localStorage.getItem(STAFF_KEY);
   if(!raw)return {changed:0};
   const state=JSON.parse(raw);
   if(!state||!state.users||typeof state.users!=='object')return {changed:0};
   const n=mutate(state);
   if(n)localStorage.setItem(STAFF_KEY,JSON.stringify(state));
   return {changed:n||0,state};
  }catch(e){return {changed:0};}
 }
 function stampStaffNew(){
  if(!modoPruebasActivo())return 0;
  let n=0;
  writeStaffUsers(state=>{
   Object.values(state.users).forEach(u=>{
    if(!u||!u.id||u.demoSeed||u[FLAG]===true)return;
    if(protectedIds.has('staff:'+u.id))return;
    u[FLAG]=true;n++;
   });
   return n;
  });
  return n;
 }

 function hookPersist(){
  if(typeof persist!=='function'||persist._pzModoPruebas)return;
  const original=persist;
  persist=function(...args){
   try{modoPruebasStampNew();}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
   return original.apply(this,args);
  };
  Object.keys(original).forEach(k=>{persist[k]=original[k];});
  persist._pzModoPruebas=true;
 }

 function logHistory(action,comment,counts){
  const entry={action,comment,counts:counts||null,user:actorEmail(),at:nowIso()};
  const st=ensureState();
  db.modoPruebas.history.unshift(entry);
  if(typeof addAudit==='function')addAudit(action,'Configuración',comment,'configuracion');
  else if(typeof db!=='undefined'&&db){
   if(!Array.isArray(db.audit))db.audit=[];
   const stamp=new Date();
   db.audit.unshift({actorId:'system',actorRoles:[],actorName:actorEmail()||'Admin',at:stamp.toLocaleString('es-MX',{dateStyle:'medium',timeStyle:'short'}),createdAt:stamp.toISOString(),user:actorEmail()||'sistema',role:'Admin',action,entity:'Configuración',entityKind:'configuracion',comment});
  }
  return entry;
 }

 function modoPruebasSet(enabled){
  if(!isAdmin())return deny();
  const on=!!enabled;
  const prev=ensureState();
  if(prev.enabled===on)return {ok:true,enabled:on,unchanged:true};
  db.modoPruebas.enabled=on;
  db.modoPruebas.changedAt=nowIso();
  db.modoPruebas.changedBy=actorEmail();
  writeMirror(db.modoPruebas);
  const action=on?'Modo pruebas prendido':'Modo pruebas apagado';
  const comment=on
   ?'Desde ahora, lo que se cree queda marcado como prueba y se muestra con la etiqueta «Prueba». Los datos iniciales y los casos APP-PRUEBA no cambian.'
   :'Se dejó de marcar lo nuevo como prueba. Los registros ya marcados siguen como prueba hasta que se borren.';
  logHistory(action,comment);
  if(on)modoPruebasStampNew();
  else rememberUnmarked();
  persistOffice();
  if(typeof renderSettings==='function')try{renderSettings();}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
  if(typeof toast==='function')toast(on?'Modo pruebas prendido. Lo nuevo se marcará como prueba.':'Modo pruebas apagado.');
  return {ok:true,enabled:on};
 }


 function rowLinksTestIds(row,ids){
  if(!row||typeof row!=='object')return false;
  if(row.esPrueba===true||row[FLAG]===true)return true;
  const keys=['id','creditId','applicationId','patientId','entity','entityId','contactId','expedientId','doctorId','providerId'];
  for(const k of keys){if(ids.has(String(row[k]||'')))return true;}
  try{
   const blob=JSON.stringify(row);
   for(const id of ids){if(id&&blob.includes(id))return true;}
  }catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
  return false;
 }
 function readCrmStore(){
  try{const raw=localStorage.getItem(CRM_STORE_KEY);if(!raw)return null;const s=JSON.parse(raw);return s&&typeof s==='object'?s:null;}catch(e){return null;}
 }
 function countCrmLinked(ids){
  const counts={tareas:0,actividades:0,contactos:0,promesas:0};
  const store=readCrmStore();
  if(store){
   const tasks=store.tasks&&typeof store.tasks==='object'?store.tasks:{};
   const acts=store.activities&&typeof store.activities==='object'?store.activities:{};
   const contacts=store.contacts&&typeof store.contacts==='object'?store.contacts:{};
   Object.values(tasks).forEach(row=>{if(rowLinksTestIds(row,ids))counts.tareas++;});
   Object.values(acts).forEach(row=>{if(rowLinksTestIds(row,ids)){counts.actividades++;if(row.promiseAmount||row.promesa||row.promiseDate)counts.promesas++;}});
   Object.values(contacts).forEach(row=>{if(rowLinksTestIds(row,ids))counts.contactos++;});
  }
  // Promesas y extras de bitácora guardados en el expediente de prueba (timeline).
  if(typeof db!=='undefined'&&db&&Array.isArray(db.patients)){
   db.patients.forEach(p=>{
    if(!esRegistroPrueba(p))return;
    const evs=[].concat(p.timeline||[],p.application&&p.application.insightsExtras||[],p.insightsActivity||[]);
    evs.forEach(e=>{if(e&&(e.promiseAmount||e.promesa||e.promiseDate||e.nextStep))counts.promesas++;});
   });
  }
  return counts;
 }
 function purgeCrmLinked(ids){
  const removed={tareas:0,actividades:0,contactos:0,expedientes:0,eventosCrm:0};
  const store=readCrmStore();
  if(!store)return removed;
  const drop=key=>{
   const map=store[key];if(!map||typeof map!=='object'||Array.isArray(map))return 0;
   let n=0;Object.keys(map).forEach(id=>{if(rowLinksTestIds(map[id],ids)){delete map[id];n++;}});return n;
  };
  removed.contactos=drop('contacts');
  removed.expedientes=drop('expedients');
  removed.tareas=drop('tasks');
  removed.actividades=drop('activities');
  drop('invitations');drop('referrals');
  removed.eventosCrm=drop('audit')+drop('events');
  try{localStorage.setItem(CRM_STORE_KEY,JSON.stringify(store));}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
  return removed;
 }

 function countTargets(){
  const counts={solicitudes:0,doctores:0,correcciones:0,usuarios:0,kams:0,pagos:0,notas:0,eventos:0,staff:0,tareasCrm:0,bitacoraCrm:0,promesas:0,contactosCrm:0};
  allOfficeRecords().forEach(({kind,rec})=>{
   if(!esRegistroPrueba(rec))return;
   if(counts[kind]===undefined)counts[kind]=0;
   counts[kind]++;
   if(kind==='solicitudes'){
    const pays=Array.isArray(rec.payments)?rec.payments.length:0;
    const sched=Array.isArray(rec.paymentSchedule)?rec.paymentSchedule.filter(x=>x&&(x.paid||x.status==='pagada'||Number(x.paidAmount)>0)).length:0;
    counts.pagos+=pays||sched;
    counts.notas+=(Array.isArray(rec.notes)?rec.notes.length:0);
   }
  });
  if(Array.isArray(db&&db.audit)){
   const ids=new Set(allOfficeRecords().filter(({rec})=>esRegistroPrueba(rec)).map(({rec})=>String(rec.id)));
   counts.eventos=db.audit.filter(e=>e&&ids.has(String(e.entity||e.creditId||''))&&e.entityKind!=='configuracion').length;
  }
  readStaffUsers().forEach(u=>{if(u&&u[FLAG]===true&&!u.demoSeed&&!protectedIds.has('staff:'+u.id))counts.staff++;});
  try{
   const notes=JSON.parse(localStorage.getItem(NOTE_KEY)||'[]');
   if(Array.isArray(notes)){
    const ids=new Set(allOfficeRecords().filter(({rec})=>esRegistroPrueba(rec)).map(({rec})=>String(rec.id)));
    counts.notas+=notes.filter(n=>n&&ids.has(String(n.creditId||n.id||''))).length;
   }
  }catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
  const ids=new Set(allOfficeRecords().filter(({rec})=>esRegistroPrueba(rec)).map(({rec})=>String(rec.id)));
  const crm=countCrmLinked(ids);
  counts.tareasCrm=crm.tareas;
  counts.bitacoraCrm=crm.actividades;
  counts.promesas=crm.promesas;
  counts.contactosCrm=crm.contactos;
  return counts;
 }

 function modoPruebasResumenBorrado(){return countTargets();}

 function modoPruebasConfirmBorrar(){
  if(!isAdmin())return deny();
  const counts=countTargets();
  const total=counts.solicitudes+counts.doctores+counts.correcciones+counts.usuarios+counts.kams+counts.staff;
  if(typeof modal!=='function')return {ok:false,counts,total};
  const row=(label,n)=>n?`<li><strong>${n}</strong> ${label}</li>`:'';
  const list=[
   row('solicitudes o créditos',counts.solicitudes),
   row('doctores o clínicas',counts.doctores),
   row('correcciones',counts.correcciones),
   row('usuarios del directorio',counts.staff||counts.usuarios),
   row('KAMs',counts.kams),
   row('pagos, conciliaciones, condonaciones, extensiones o reestructuras ligados a esas pruebas',counts.pagos),
   row('notas de cobranza o gestión',counts.notas),
   row('eventos de su historial',counts.eventos),
   row('contactos de CRM de prueba',counts.contactosCrm),
   row('tareas o agenda de CRM',counts.tareasCrm),
   row('entradas de bitácora CRM',counts.bitacoraCrm),
   row('promesas de pago de prueba',counts.promesas)
  ].filter(Boolean).join('')||'<li>No hay registros marcados como prueba.</li>';
  modal(`<div class="modal-head"><div><h3>¿Borrar las pruebas?</h3><p>Modo pruebas · solo Admin</p></div><button class="x" onclick="closeModal()" aria-label="Cerrar">×</button></div><div class="modal-body"><p>Se borrarán solo los registros creados con el modo pruebas prendido:</p><ul>${list}</ul><p class="cfg-helper">No se tocan los datos iniciales ni los casos de ejemplo APP-PRUEBA. El borrado queda en el historial.</p></div><div class="modal-actions"><button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button><button type="button" class="btn btn-danger" id="modoPruebasBorrarConfirm" onclick="modoPruebasBorrar({confirmed:true})" ${total?'':'disabled'}>Borrar pruebas</button></div>`);
  return {ok:true,counts,total};
 }

 function modoPruebasBorrar(options={}){
  if(!isAdmin())return deny();
  if(!options.confirmed)return {ok:false,error:'Se necesita confirmación.'};
  const before=countTargets();
  const removed={solicitudes:[],doctores:[],correcciones:[],usuarios:[],kams:[],staff:[],eventos:0,notas:0};
  const ids=new Set();
  collections().forEach(([kind,arr])=>{
   const keep=[];
   arr.forEach(rec=>{
    if(esRegistroPrueba(rec)&&!isProtected(rec)){
     ids.add(String(rec.id));
     (removed[kind]||(removed[kind]=[])).push(rec.id);
    }else keep.push(rec);
   });
   arr.length=0;arr.push(...keep);
  });
  if(Array.isArray(db.casosPruebaArchivo)){
   db.casosPruebaArchivo=db.casosPruebaArchivo.filter(rec=>!esRegistroPrueba(rec));
  }
  if(Array.isArray(db.audit)){
   const next=[];
   db.audit.forEach(e=>{
    if(e&&ids.has(String(e.entity||e.creditId||''))&&e.entityKind!=='configuracion'){removed.eventos++;return;}
    next.push(e);
   });
   db.audit=next;
  }
  try{
   const notes=JSON.parse(localStorage.getItem(NOTE_KEY)||'[]');
   if(Array.isArray(notes)){
    const kept=notes.filter(n=>{
     if(n&&ids.has(String(n.creditId||n.id||''))){removed.notas++;return false;}
     return true;
    });
    localStorage.setItem(NOTE_KEY,JSON.stringify(kept));
  }
  }catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
  const crmRemoved=purgeCrmLinked(ids);
  writeStaffUsers(state=>{
   let n=0;
   Object.keys(state.users).forEach(id=>{
    const u=state.users[id];
    if(u&&u[FLAG]===true&&!u.demoSeed&&!protectedIds.has('staff:'+id)){
     delete state.users[id];removed.staff.push(id);n++;
    }
   });
   if(n&&Array.isArray(state.audit)){
    state.audit.push({id:'modo_pruebas_borrar_'+Date.now(),actorId:actorEmail()||'admin',action:'pruebas_borradas',at:nowIso(),before:{ids:removed.staff}});
   }
   return n;
  });
  removed.crm=crmRemoved;
  const comment=`Se borraron ${removed.solicitudes.length} solicitudes o créditos, ${removed.doctores.length} doctores o clínicas, ${removed.correcciones.length} correcciones, ${removed.staff.length} usuarios, ${removed.eventos} eventos de historial, ${removed.notas} notas, ${crmRemoved.tareas} tareas de CRM y ${crmRemoved.actividades} entradas de bitácora CRM. No se tocó ningún dato inicial ni casos APP-PRUEBA.`;
  logHistory('Pruebas de registro borradas',comment,before);
  if(typeof closeModal==='function')try{closeModal();}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
  persistOffice();
  if(typeof renderSettings==='function')try{renderSettings();}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
  if(typeof render==='function')try{render();}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
  if(typeof toast==='function')toast('Pruebas borradas. Los datos iniciales no se tocaron.');
  return {ok:true,removed,counts:before};
 }

 function modoPruebasTagHtml(record){
  if(!esRegistroPrueba(record))return '';
  return '<span class="pill pz-prueba-tag">Prueba</span>';
 }

 function decorateLists(){
  if(typeof document==='undefined'||!document.querySelectorAll)return;
  const rows=document.querySelectorAll('.pz-dt-row[data-id], .cartera-row[data-id], [data-credit-id]');
  rows.forEach(row=>{
   if(row.querySelector('.pz-prueba-tag'))return;
   const id=row.getAttribute('data-id')||row.getAttribute('data-credit-id')||'';
   if(!id||typeof db==='undefined')return;
   const rec=(db.patients||[]).find(x=>x&&String(x.id)===String(id))||(db.providers||[]).find(x=>x&&String(x.id)===String(id));
   if(!esRegistroPrueba(rec))return;
   const name=row.querySelector('.pz-dt-name, .cartera-row-name, .request-title-name, .patient-profile-name');
   if(name)name.insertAdjacentHTML('beforeend',' '+modoPruebasTagHtml(rec));
   else row.insertAdjacentHTML('beforeend',modoPruebasTagHtml(rec));
  });
  // Perfiles de paciente (la fila no siempre trae data-id del crédito).
  document.querySelectorAll('.patient-profile-row').forEach(row=>{
   if(row.querySelector('.pz-prueba-tag'))return;
   const btn=row.querySelector('[data-patient-key]');
   const key=btn&&(btn.getAttribute('data-patient-key')||'');
   if(!key||typeof db==='undefined')return;
   const rec=(db.patients||[]).find(p=>p&&(p.id===key||(p.patient&&(p.patient.curp===key||p.patient.email===key))||String(p.patient&&p.patient.fullName)===key));
   const any=(db.patients||[]).find(p=>esRegistroPrueba(p)&&(p.id===key||String(p.patient&&p.patient.fullName)===key));
   const hit=esRegistroPrueba(rec)?rec:any;
   if(!hit)return;
   const name=row.querySelector('.pz-dt-name, .patient-profile-name');
   if(name)name.insertAdjacentHTML('beforeend',' '+modoPruebasTagHtml(hit));
  });
 }

 function hookRender(name){
  const fn=globalThis[name];
  if(typeof fn!=='function'||fn._pzModoPruebas)return;
  const wrapped=function(){const r=fn.apply(this,arguments);try{decorateLists();}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}return r;};
  wrapped._pzModoPruebas=true;
  globalThis[name]=wrapped;
 }

 function hookToast(){
  if(typeof toast!=='function'||toast._pzModoPruebas)return;
  const original=toast;
  toast=function(msg){
   if(msg==='Demo reiniciada')msg='Datos restablecidos';
   return original.call(this,msg);
  };
  toast._pzModoPruebas=true;
 }

 function modoPruebasCardHtml(){
  if(!isAdmin())return '';
  const st=modoState();
  const counts=countTargets();
  const total=counts.solicitudes+counts.doctores+counts.correcciones+counts.usuarios+counts.kams+counts.staff;
  const last=st.history[0];
  const lastText=last?`Último cambio: ${esc(last.action)} · ${esc(last.user||'')} · ${esc(dmy(String(last.at||'').slice(0,10)))}`:'Sin cambios de este modo registrados.';
  return `<section class="cfg-area-card casos-modo-card modo-pruebas-card" aria-label="Modo pruebas"><h3>Modo pruebas</h3>
<p class="cfg-helper">Préndelo para probar. Con el modo prendido puedes cargar datos de ejemplo o capturar registros; todo lo que se cree queda marcado y se ve con la etiqueta «Prueba». Al apagarlo, lo nuevo ya no se marca; lo ya marcado sigue como prueba hasta que lo borres. «Borrar pruebas» solo quita esos registros de prueba. Los registros reales creados con el modo apagado no se tocan.</p>
<label class="pz-switch" for="modoPruebasSwitch"><input id="modoPruebasSwitch" type="checkbox" role="switch"${st.enabled?' checked':''} onchange="modoPruebasSet(this.checked)"><span class="pz-switch-track" aria-hidden="true"></span><span class="pz-switch-text">${st.enabled?'Modo pruebas prendido':'Modo pruebas apagado'}</span></label>
<p class="cfg-helper" id="modoPruebasEstado">${st.enabled?'El modo está prendido: lo nuevo se marcará como prueba.':'El modo está apagado: lo nuevo no se marca como prueba.'} Hay ${total} registro${total===1?'':'s'} de prueba listo${total===1?'':'s'} para borrar.</p>
<div class="casos-modo-actions"><button type="button" class="btn btn-danger btn-sm" id="modoPruebasBorrar" onclick="modoPruebasConfirmBorrar()"${total?'':' disabled aria-disabled="true"'}>Borrar pruebas</button></div>
<p class="cfg-helper casos-modo-log">${lastText}</p></section>`;
 }

 function modoPruebasHistoryHtml(){
  const st=modoState();
  if(!st.history.length)return '';
  return `<section class="cfg-area-card"><h3>Historial de modo pruebas</h3><ul>${st.history.slice(0,30).map(h=>`<li><strong>${esc(h.action)}</strong> · ${esc(h.user||'')} · ${esc(dmy(String(h.at||'').slice(0,10)))}${h.comment?`<br><span class="cfg-helper">${esc(h.comment)}</span>`:''}</li>`).join('')}</ul></section>`;
 }

 // Envuelve la tarjeta de casos APP-PRUEBA (v69) y antepone el modo nuevo.
 function wrapCard(){
  const prev=typeof carteraModoPruebasCard==='function'?carteraModoPruebasCard:function(){return '';};
  if(prev._pzModoPruebas)return;
  function wrapped(){
   if(!isAdmin())return '';
   return modoPruebasCardHtml()+(typeof prev==='function'?prev():'');
  }
  wrapped._pzModoPruebas=true;
  globalThis.carteraModoPruebasCard=wrapped;
 }


 function modoPruebasNewId(){
  const base='APP-CICLO-';
  const used=new Set((typeof db!=='undefined'&&db.patients||[]).map(x=>String(x&&x.id||'')));
  for(let i=0;i<50;i++){
   const id=base+Date.now().toString(36).toUpperCase()+(i?String(i):'')+Math.floor(Math.random()*36).toString(36).toUpperCase();
   if(!used.has(id))return id;
  }
  return base+String(Date.now());
 }
 function modoPruebasOpenNuevaSolicitud(){
  if(typeof can==='function'&&!can('approveCredit')){if(typeof toast==='function')toast('Sin permiso para crear una solicitud de prueba.');return false;}
  if(!modoPruebasActivo()){if(typeof toast==='function')toast('Prende el modo pruebas en Configuración › Producto para crear una solicitud de prueba.');return false;}
  const providers=(typeof db!=='undefined'&&Array.isArray(db.providers)?db.providers:[]).filter(x=>x&&x.profile);
  const doctorOptions=providers.length?providers.slice(0,20).map(x=>{
   const name=String((x.profile.prefix||'Dr.')+' '+(x.profile.name||'')).trim();
   return '<option value="'+esc(x.id)+'">'+esc(name)+'</option>';
  }).join(''):'<option value="">Dr. de prueba</option>';
  const today=typeof dispersionBusinessDateMX==='function'?dispersionBusinessDateMX():new Date().toISOString().slice(0,10);
  if(typeof modal!=='function'){if(typeof toast==='function')toast('No se pudo abrir el formulario de solicitud de prueba.');return false;}
  modal(`<div class="modal-head"><div><h3>Nueva solicitud de prueba</h3><p>Crea un expediente sin titular vinculado, ya aprobado para oferta, para recorrer el ciclo en el backoffice. Queda etiquetado como «Prueba».</p></div><button class="x" type="button" onclick="closeModal()">×</button></div>
<div class="modal-body">
<label class="field">Nombre del titular de prueba<input id="pruebaSolicitudNombre" type="text" value="Titular de prueba" maxlength="80"></label>
<label class="field">Procedimiento<input id="pruebaSolicitudProcedimiento" type="text" value="Procedimiento de prueba" maxlength="80"></label>
<label class="field">Monto del procedimiento<input id="pruebaSolicitudMonto" type="number" min="1" step="0.01" value="30000"></label>
<label class="field">Modalidad<select id="pruebaSolicitudBase"><option value="global" selected>Saldos globales</option><option value="outstanding_balance">Saldos insolutos</option></select></label>
<label class="field">Frecuencia<select id="pruebaSolicitudFreq"><option value="monthly" selected>Mensual</option><option value="biweekly">Quincenal</option></select></label>
<label class="field">Plazo (meses)<input id="pruebaSolicitudPlazo" type="number" min="1" max="48" value="12"></label>
<label class="field">Día de pago<select id="pruebaSolicitudDia"><option value="15" selected>Día 15</option><option value="1">Día 1</option><option value="15_last_day">Día 15 y último del mes</option></select></label>
<label class="field">Doctor o clínica<select id="pruebaSolicitudDoctor">${doctorOptions}</select></label>
<p class="cfg-helper">Se agregan dos referencias de prueba y cero pagos iniciales, para que puedas firmar y registrar la dispersión enseguida. El sistema no envía correos ni dispara un SPEI.</p>
</div>
<div class="modal-actions"><button class="btn btn-secondary" type="button" onclick="closeModal()">Cancelar</button><button class="btn btn-primary" type="button" id="pruebaSolicitudCrearBtn" onclick="const r=modoPruebasCreateSolicitud({nombre:document.getElementById('pruebaSolicitudNombre')&&document.getElementById('pruebaSolicitudNombre').value,procedimiento:document.getElementById('pruebaSolicitudProcedimiento')&&document.getElementById('pruebaSolicitudProcedimiento').value,monto:document.getElementById('pruebaSolicitudMonto')&&document.getElementById('pruebaSolicitudMonto').value,base:document.getElementById('pruebaSolicitudBase')&&document.getElementById('pruebaSolicitudBase').value,frequency:document.getElementById('pruebaSolicitudFreq')&&document.getElementById('pruebaSolicitudFreq').value,termMonths:document.getElementById('pruebaSolicitudPlazo')&&document.getElementById('pruebaSolicitudPlazo').value,paymentDayOption:document.getElementById('pruebaSolicitudDia')&&document.getElementById('pruebaSolicitudDia').value,doctorId:document.getElementById('pruebaSolicitudDoctor')&&document.getElementById('pruebaSolicitudDoctor').value});if(r&&r.ok)closeModal();">Crear y abrir oferta</button></div>`);
  return true;
 }
 function modoPruebasCreateSolicitud(input){
  input=input||{};
  if(typeof can==='function'&&!can('approveCredit')){if(typeof toast==='function')toast('Sin permiso para crear una solicitud de prueba.');return {ok:false,error:'Sin permiso para crear una solicitud de prueba.'};}
  if(!modoPruebasActivo()){if(typeof toast==='function')toast('Prende el modo pruebas en Configuración para crear una solicitud de prueba.');return {ok:false,error:'Modo pruebas apagado'};}
  if(typeof db==='undefined'||!db)return {ok:false,error:'No hay expediente cargado.'};
  const nombre=String(input.nombre||input.fullName||'Titular de prueba').trim()||'Titular de prueba';
  const procedimiento=String(input.procedimiento||input.procedure||'Procedimiento de prueba').trim()||'Procedimiento de prueba';
  const monto=Math.round(Number(String(input.monto||input.amount||0).replace(/,/g,''))*100)/100;
  if(!(monto>0)){if(typeof toast==='function')toast('Captura un monto mayor a cero.');return {ok:false,error:'Monto inválido'};}
  const base=input.base==='outstanding_balance'?'outstanding_balance':'global';
  const frequency=input.frequency==='biweekly'||String(input.frequency||'').toLowerCase().indexOf('quinc')>=0?'biweekly':'monthly';
  const termMonths=Math.max(1,Math.min(48,parseInt(input.termMonths,10)||12));
  let paymentDayOption=String(input.paymentDayOption|| (frequency==='biweekly'?'15_last_day':'15'));
  if(frequency==='biweekly'&&paymentDayOption!=='15_last_day'&&paymentDayOption!=='1_15')paymentDayOption='15_last_day';
  if(frequency==='monthly'&&paymentDayOption==='15_last_day')paymentDayOption='15';
  const today=typeof dispersionBusinessDateMX==='function'?dispersionBusinessDateMX():new Date().toISOString().slice(0,10);
  const providers=(Array.isArray(db.providers)?db.providers:[]);
  const doctor=providers.find(x=>x&&x.id===input.doctorId)||providers.find(x=>x&&x.profile)||null;
  const doctorName=doctor&&doctor.profile?String((doctor.profile.prefix||'Dr.')+' '+(doctor.profile.name||'')).trim():'Dr. de prueba';
  const doctorPhone=doctor&&(doctor.profile&&(doctor.profile.whatsapp||doctor.profile.phone)||doctor.phone)||'5500000003';
  const id=String(input.id||modoPruebasNewId());
  if((db.patients||[]).some(x=>x&&x.id===id)){if(typeof toast==='function')toast('Ya existe un expediente con ese folio.');return {ok:false,error:'Folio duplicado'};}
  const p={
   id,esPrueba:true,applicationDate:today,
   patient:{fullName:nombre,email:id.toLowerCase().replace(/[^a-z0-9]+/g,'.')+'@prueba.pulzzo.mx',phone:'5500000099',curp:'PRUE850101HDFRRN09',rfc:'PRUE850101AA1',address:'Calle de prueba 100, CDMX',housingStatus:'Propia',incomeMonthly:80000,incomeType:'Nómina'},
   application:{
    applicationId:id,applicationStatus:'aprobada_para_oferta',stage:'Aprobada para oferta',
    procedure:procedimiento,procedures:[procedimiento],specialties:['Prueba'],
    requestedAmount:monto,procedureCost:monto,procedureAmount:monto,patientProcedureAmount:monto,providerBaseAmount:monto,amount:monto,
    procedureCosts:{[procedimiento]:monto},
    doctorName,doctorWhatsApp:doctorPhone,doctorSource:'own',doctorId:doctor&&doctor.id||'',
    procedureProviders:[{procedure:procedimiento,provider:doctorName,phone:doctorPhone,cost:monto,useMainProvider:true}],
    procedureProviderAssignments:{[procedimiento]:doctorName},
    procedureProviderContacts:{[procedimiento]:doctorPhone},
    forWhom:'Titular',geoDone:true,identityDone:true,incomeDone:true,documentsDone:true,
    creditAuthConfirmed:true,bureauAuthorizationStatus:'authorized',referencesSaved:true,
    offerReady:false,offerAccepted:false,offerRejected:false,contractReady:false,contractSigned:false,
    initialPaymentsRequired:0,initialInstallments:0,initialPaymentRequired:false,
    paymentFrequency:frequency,paymentDayOption,preferredPaymentDay:paymentDayOption==='1'?1:15,
    interestCalculationBase:base,termMonths,beneficiaryPlans:{},providerDispersions:[],
    when:'En 30 días'
   },
   offer:{status:'borrador',sent:false,accepted:false,rejected:false,providerDispersions:[],procedureName:procedimiento,providerName:doctorName,interestCalculationBase:base,paymentFrequency:frequency,paymentDayOption,termMonths,interestRateType:'equivalente'},
   references:[{fullName:'Referencia de prueba uno',phone:'5511111111',relationship:'Madre'},{fullName:'Referencia de prueba dos',phone:'5522222222',relationship:'Pareja'}],
   documents:[],payments:[],notes:[],timeline:[],contract:{}
  };
  if(!Array.isArray(db.patients))db.patients=[];
  db.patients.push(p);
  stampRecord(p);
  if(typeof configStampProductRules==='function')configStampProductRules(p,today);
  if(typeof v72525StampNewCredit==='function')v72525StampNewCredit(p);
  if(typeof addEntityEvent==='function')addEntityEvent(p,'Solicitud de prueba creada','Expediente sin titular vinculado, aprobado para oferta. No acredita un trámite real.');
  if(typeof persist==='function')persist();
  if(typeof selectedPatientId!=='undefined')selectedPatientId=id;
  if(typeof patientTab!=='undefined')patientTab='oferta';
  if(typeof currentView!=='undefined')currentView='patients';
  if(typeof patientRequestMode!=='undefined')patientRequestMode='detail';
  if(typeof persist==='function')persist();
  if(typeof render==='function')try{render();}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
  if(typeof renderPatientDetail==='function')try{renderPatientDetail();}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
  if(typeof toast==='function')toast('Solicitud de prueba creada. Continúa en la pestaña Oferta.');
  return {ok:true,id,patient:p};
 }
 Object.assign(globalThis,{
  modoPruebasActivo,modoPruebasState:modoState,modoPruebasSet,modoPruebasBorrar,
  modoPruebasConfirmBorrar,modoPruebasResumenBorrado,esRegistroPrueba,isSeedRecord,
  modoPruebasStampNew,modoPruebasTagHtml,modoPruebasCardHtml,modoPruebasHistoryHtml,
  modoPruebasDecorateLists:decorateLists,
  modoPruebasOpenNuevaSolicitud,modoPruebasCreateSolicitud
 });

 hookPersist();
 hookToast();
 ['render','renderPatients','renderPatientList','renderPatientDetail','renderPatientProfiles','renderProviders','renderProviderList','renderPortfolioBody','renderStaffAdministration','renderSettings','renderDashboard'].forEach(hookRender);
 rememberUnmarked();
 writeMirror(modoState());
 wrapCard();
})();
