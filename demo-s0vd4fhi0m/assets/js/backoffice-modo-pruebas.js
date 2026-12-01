// v72.4.9 · PZ-037: Modo pruebas en Configuración (solo Admin).
// Al prenderlo, lo que se crea se marca con esPrueba:true. «Borrar pruebas» solo quita
// esos registros y sus dependientes. Los datos sembrados (APP-PUL-*, APP-PRUEBA, MED-00*,
// usuarios con demoSeed) nunca se marcan ni se borran. No limpia localStorage/IndexedDB.
(function(){
 const FLAG='esPrueba';
 const STORE='pulzzo.modoPruebas.v1';
 const STAFF_KEY='pulzzo.staff.directory.v1';
 const NOTE_KEY='pulzzo.backoffice.collectionNotes.v1';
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
  try{localStorage.setItem(STORE,JSON.stringify({enabled:!!state.enabled,changedAt:state.changedAt||'',changedBy:state.changedBy||''}));}catch(e){}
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
   try{modoPruebasStampNew();}catch(e){}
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
  if(typeof renderSettings==='function')try{renderSettings();}catch(e){}
  if(typeof toast==='function')toast(on?'Modo pruebas prendido. Lo nuevo se marcará como prueba.':'Modo pruebas apagado.');
  return {ok:true,enabled:on};
 }

 function countTargets(){
  const counts={solicitudes:0,doctores:0,correcciones:0,usuarios:0,kams:0,pagos:0,notas:0,eventos:0,staff:0};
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
  }catch(e){}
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
   row('pagos ligados a esas pruebas',counts.pagos),
   row('notas de gestión',counts.notas),
   row('eventos de su historial',counts.eventos)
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
  }catch(e){}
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
  const comment=`Se borraron ${removed.solicitudes.length} solicitudes o créditos, ${removed.doctores.length} doctores o clínicas, ${removed.correcciones.length} correcciones, ${removed.staff.length} usuarios, ${removed.eventos} eventos de historial y ${removed.notas} notas. No se tocó ningún dato inicial ni casos APP-PRUEBA.`;
  logHistory('Pruebas de registro borradas',comment,before);
  if(typeof closeModal==='function')try{closeModal();}catch(e){}
  persistOffice();
  if(typeof renderSettings==='function')try{renderSettings();}catch(e){}
  if(typeof render==='function')try{render();}catch(e){}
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
  const wrapped=function(){const r=fn.apply(this,arguments);try{decorateLists();}catch(e){}return r;};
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
<p class="cfg-helper">Préndelo cuando quieras crear registros de prueba. Todo lo que se cree queda marcado y se ve con la etiqueta «Prueba». Al apagarlo, lo nuevo ya no se marca; lo ya marcado sigue como prueba hasta que lo borres. Los datos iniciales y los casos de ejemplo APP-PRUEBA no se marcan ni se pueden borrar con este botón.</p>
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

 Object.assign(globalThis,{
  modoPruebasActivo,modoPruebasState:modoState,modoPruebasSet,modoPruebasBorrar,
  modoPruebasConfirmBorrar,modoPruebasResumenBorrado,esRegistroPrueba,isSeedRecord,
  modoPruebasStampNew,modoPruebasTagHtml,modoPruebasCardHtml,modoPruebasHistoryHtml,
  modoPruebasDecorateLists:decorateLists
 });

 hookPersist();
 hookToast();
 ['render','renderPatientList','renderPatientProfiles','renderProviders','renderProviderList','renderPortfolioBody','renderStaffAdministration','renderSettings'].forEach(hookRender);
 rememberUnmarked();
 writeMirror(modoState());
 wrapCard();
})();
