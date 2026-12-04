// v72.5.12 · Datos de ejemplo en Configuración (solo Admin).
// «Cargar datos de ejemplo» agrega 6 clientes ficticios (APP-EJEMPLO-*) con 2 doctores o clínicas (MED-EJ-*),
// repartidos entre dos KAM. Los créditos se arman con el mismo motor de cartera que usa el resto de la demo
// (carteraBuildDemoCredit, dispersionBuildSchedule, applyFinancialBreakdownToPatient). Todo queda marcado con
// esEjemplo:true y esPrueba:true (etiqueta «Prueba»). Nunca borra ni sobrescribe nada que ya exista, y si se
// vuelve a pulsar no duplica. «Borrar datos de ejemplo» quita solo lo marcado esEjemplo:true.
// No toca localStorage/IndexedDB en bloque.
(function(){
 const FLAG='esEjemplo';
 const PRUEBA='esPrueba';
 const NOTE_KEY='pulzzo.backoffice.collectionNotes.v1';
 const VERSION='v72.5.12';

 function isAdmin(){return typeof can==='function'&&can('settings');}
 function deny(){if(typeof toast==='function')toast('Solo el administrador puede cargar o borrar datos de ejemplo.');return {ok:false,error:'Solo el administrador puede cargar o borrar datos de ejemplo.'};}
 function esc(s){return typeof configEscape==='function'?configEscape(String(s==null?'':s)):String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
 function actorEmail(){try{return (typeof session!=='undefined'&&session&&session.email)||'';}catch(e){return '';}}
 function today(){return dispersionBusinessDateMX();}
 function addDays(iso,n){return dispersionAddDaysToDateString(iso,n);}
 function keepOnly(arr,keep){const k=arr.filter(keep);arr.length=0;arr.push(...k);}
 function isEjemplo(rec){return !!rec&&typeof rec==='object'&&rec[FLAG]===true;}

 // CURP ficticia con dígito verificador inválido (misma idea que los casos de prueba v68).
 function curpFicticia(n){
  const dic='0123456789ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
  const valid=c=>{let s=0;for(let i=0;i<17;i++)s+=dic.indexOf(c[i])*(18-i);return String((10-s%10)%10)===c[17];};
  let curp='XEXX010101HNEXXX'+n;
  if(!valid(curp))return curp;
  for(const k of 'ZWVTSRQ'){const t=curp.slice(0,15)+k+curp.slice(16);if(!valid(t))return t;}
  return curp;
 }

 function kams(){
  let roster=[];
  try{const s=typeof staffAccess!=='undefined'?staffAccess:null;if(s&&typeof s.listKamRoster==='function')roster=s.listKamRoster().map(u=>({id:u.id,name:u.name}));}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
  const pick=(id,fallbackName)=>roster.find(u=>u.id===id)||roster.find(u=>String(u.id).includes(id.replace('kam_','')))||{id,name:fallbackName};
  return [pick('kam_ana','Ana · KAM'),pick('kam_luis','Luis · KAM')];
 }

 const DOCTORES=[
  {id:'MED-EJ-01',prefix:'Dra.',name:'Valeria Cordero Ejemplo',accountType:'Doctor independiente',establishmentType:'Consultorio',state:'CDMX',city:'Ciudad de México',phone:'55 0000 0701',procedures:['Rinoplastia','Lipoescultura','Blefaroplastia'],kam:0},
  {id:'MED-EJ-02',prefix:'',name:'Clínica Santa Elena Ejemplo',accountType:'Clínica',establishmentType:'Clínica',state:'Jalisco',city:'Guadalajara',phone:'33 0000 0702',procedures:['Ortodoncia invisible','Abdominoplastia','Artroscopia'],kam:1}
 ];

 // kind: prospecto | oferta | dispersado | corriente | mora | liquidado
 const CLIENTES=[
  {n:1,id:'APP-EJEMPLO-01',kind:'prospecto',name:'Lucía Aranda Ejemplo',doc:0,kam:0,procedure:'Rinoplastia',amount:60000,base:'global',frequency:'monthly',offset:-2,ago:2,term:null,est:'Prospecto nuevo'},
  {n:2,id:'APP-EJEMPLO-02',kind:'oferta',name:'Marco Delgado Ejemplo',doc:1,kam:1,procedure:'Ortodoncia invisible',amount:45000,base:'global',frequency:'monthly',offset:-2,ago:6,est:'Con oferta enviada'},
  {n:3,id:'APP-EJEMPLO-03',kind:'dispersado',name:'Fernanda Ibarra Ejemplo',doc:0,kam:0,procedure:'Lipoescultura',amount:72000,base:'global',frequency:'monthly',offset:-3,est:'Firmado y dispersado'},
  {n:4,id:'APP-EJEMPLO-04',kind:'corriente',name:'Ricardo Montaño Ejemplo',doc:1,kam:1,procedure:'Abdominoplastia',amount:96000,base:'outstanding_balance',frequency:'monthly',offset:-120,payPast:true,est:'Al corriente con pagos'},
  {n:5,id:'APP-EJEMPLO-05',kind:'mora',name:'Patricia Villaseñor Ejemplo',doc:0,kam:0,procedure:'Blefaroplastia',amount:64000,base:'global',frequency:'monthly',offset:-150,mora:true,est:'En mora con promesa de pago'},
  {n:6,id:'APP-EJEMPLO-06',kind:'liquidado',name:'Héctor Salgado Ejemplo',doc:1,kam:1,procedure:'Artroscopia',amount:30000,base:'global',frequency:'monthly',offset:-300,payPast:true,est:'Liquidado'}
 ];

 function buildProvider(spec,kamList){
  const kam=kamList[spec.kam];
  return {
   id:spec.id,status:'aprobado',[FLAG]:true,[PRUEBA]:true,assignedKam:kam.id,
   profile:{name:spec.name,prefix:spec.prefix,accountType:spec.accountType,establishmentType:spec.establishmentType,state:spec.state,city:spec.city},
   files:[],fiscal:{rfc:'XEXX0101010'+String(70+spec.kam),banco:'Banco de ejemplo',clabe:'000000000000000000',titular:spec.name},
   contact:{registered:spec.phone,officePhone:spec.phone,officeWhats:spec.phone,visible:true},
   links:{website:'',instagram:'',facebook:'',doctoralia:'',linkedin:'',other:''},
   profileData:{consultationCost:1200,virtualConsults:'Sí',virtualCost:900,consultDays:'Lunes a viernes',consultHours:'10:00 a 18:00',extraConsultPlaces:'',procedureHospital:'',clinicDays:'',clinicHours:'',clinicVirtualConsults:''},
   procedures:spec.procedures.slice(),medval:{procedureType:'Quirúrgico',curp:curpFicticia('7'+spec.kam),medicalLicenseNumber:'0000000',specialtyLicenseNumber:'0000000'},clinicDocs:{},
   timeline:[{at:new Date().toISOString(),user:actorEmail()||'admin',role:'Admin',action:'Perfil de ejemplo cargado',entity:spec.id,comment:'Doctor o clínica ficticia. Datos inventados.'}],
   notes:[],onboarding:{approved:true,approvedAt:new Date().toISOString(),source:'datos_ejemplo'}
  };
 }

 function regress(p,spec,doctor){
  // Parte del crédito armado por el motor y lo regresa a la etapa previa a la firma (sin dispersión ni pagos).
  const a=p.application,t=today(),sentAt=addDays(t,-spec.ago)+'T12:00:00.000Z';
  ['dispersionDate','disbursedAt','signedAt','contractSignedAt','amortizationStatus','carteraDemoState','signatureStatus'].forEach(k=>{delete a[k];});
  a.contractSigned=false;a.contractReady=false;a.offerAccepted=false;a.offerRejected=false;a.amortizationReady=false;
  a.providerDispersions=[];p.paymentSchedule=[];p.payments=[];p.contract={};
  p.applicationDate=addDays(t,-spec.ago);
  a.applicationCreatedAt=sentAt;a.applicationSubmittedAt=sentAt;a.createdAt=sentAt;a.submittedAt=sentAt;
  a.specialties=['Ejemplo'];a.procedures=[spec.procedure];a.when='En 30 días';a.doctorSource='Ya tengo doctor';a.forWhom='Titular';
  a.identityDone=true;a.incomeDone=true;a.documentsDone=spec.kind==='oferta';a.referencesSaved=spec.kind==='oferta';
  if(spec.kind==='oferta'){
   a.applicationStatus='oferta_enviada';a.stage='Oferta enviada';a.offerReady=true;
   p.offer=Object.assign({},p.offer,{status:'enviada',sent:true,accepted:false,sentAt,approvedAmount:a.approvedAmount||spec.amount,termMonths:a.termMonths,providerName:doctor.profile.name,procedureName:spec.procedure});
  }else{
   a.applicationStatus='en_evaluacion';a.stage='Evaluación';a.offerReady=false;
   p.offer={status:'borrador',sent:false,accepted:false,rejected:false,procedureName:spec.procedure,providerName:doctor.profile.name};
  }
  p.timeline=[{action:spec.kind==='oferta'?'Oferta enviada':'Solicitud creada',at:sentAt,comment:'Cliente de ejemplo para la presentación. Datos inventados.',user:actorEmail()||'admin'}];
 }

 function buildCliente(spec,doctor,kam){
  const id=spec.id,n=String(spec.n).padStart(2,'0');
  const p=carteraBuildDemoCredit({
   id,name:spec.name,state:spec.est,base:spec.base,frequency:spec.frequency,offset:spec.offset,payPast:!!spec.payPast,mora:!!spec.mora,
   amount:spec.amount,procedure:spec.procedure,doctor:doctor.profile.name,phone:'55 0000 07'+n,curp:curpFicticia(n),rfc:'XEXX0101010'+n,
   email:'ejemplo.'+id.toLowerCase().replace('app-ejemplo-','cliente')+'@example.test'
  });
  p[FLAG]=true;p[PRUEBA]=true;
  p.patient.address='Calle Ejemplo 100, Ciudad de México';
  const a=p.application;
  a.kamId=kam.id;a.kamName=kam.name;a.assignedKam=kam.id;
  a.doctorId=doctor.id;a.providerId=doctor.id;a.procedureProviderIds={[spec.procedure]:doctor.id};
  a.procedures=[spec.procedure];a.doctorState=doctor.profile.state;a.doctorWhatsApp=doctor.contact.registered;
  (a.providerDispersions||[]).forEach(r=>{if(r){r.provider=doctor.profile.name;r.providerId=doctor.id;}});
  p.timeline=(p.timeline||[]).map(t=>Object.assign({},t,{comment:'Crédito de ejemplo para la presentación. Datos inventados.'}));
  (p.payments||[]).forEach(pay=>{pay.reference=String(pay.reference||'').replace(/^DEMO-/,'EJEMPLO-');pay.receiptId=String(pay.receiptId||'').replace('CARTERA-SEED-','EJEMPLO-');pay.actor='ejemplo@pulzzo.mx';});
  if(spec.kind==='prospecto'||spec.kind==='oferta')regress(p,spec,doctor);
  return p;
 }

 // Promesa de pago, contactos de cobranza y nota de gestión del cliente en mora (mismas estructuras que Cartera).
 function addMoraGestion(p,kam){
  const t=today();
  const rows=typeof dispersionBuildSchedule==='function'?dispersionBuildSchedule(p):(p.paymentSchedule||[]);
  const open=rows.find(r=>dispersionNumber(r.pendingAmount,0)>0)||{};
  const createdAt=new Date().toISOString();
  const a=p.application;
  a.carteraAgreements=[{id:'ACU-'+p.id,type:'created',agreementDate:t,compromiseDate:addDays(t,5),amount:roundToCents(dispersionNumber(open.pendingAmount,0))||1000,forgiveness:'none',forgivenessAmount:0,installmentId:open.id||'',installmentNumber:open.number||'',originalDue:open.originalDueDate||open.currentDueDate||open.dueDate||t,frozenAt:createdAt,createdAt,actor:actorEmail()||'admin'}];
  a.carteraContacts=[
   {at:addDays(t,-6)+'T16:00:00.000Z',channel:'llamada',note:'Primera llamada de cobranza. La clienta pidió unos días por un gasto imprevisto.',actor:'ana.kam@pulzzo.mx'},
   {at:addDays(t,-1)+'T17:30:00.000Z',channel:'llamada',note:'Segunda llamada. Quedó en pagar la cuota vencida en cinco días.',actor:'ana.kam@pulzzo.mx'}
  ];
  p.timeline=[
   {action:'Acuerdo registrado',at:createdAt,comment:'Promesa de pago de la clienta de ejemplo.',entity:p.id,user:actorEmail()||'admin'},
   {action:'Llamada registrada',at:addDays(t,-1)+'T17:30:00.000Z',comment:'Segunda llamada de cobranza. Quedó en pagar en cinco días.',entity:p.id,user:'ana.kam@pulzzo.mx',channel:'call',kind:'activity'},
   {action:'Llamada registrada',at:addDays(t,-6)+'T16:00:00.000Z',comment:'Primera llamada de cobranza. Pidió unos días.',entity:p.id,user:'ana.kam@pulzzo.mx',channel:'call',kind:'activity'}
  ].concat(p.timeline||[]);
  return {creditId:p.id,note:'La clienta prometió pagar la cuota vencida. Se le dará seguimiento.',nextAction:'Llamar para confirmar el pago',nextDate:addDays(t,5),actor:'ana.kam@pulzzo.mx',actorId:kam.id,createdAt};
 }

 function readNotes(){
  try{const raw=localStorage.getItem(NOTE_KEY);if(!raw)return {ok:true,notes:[]};const v=JSON.parse(raw);return Array.isArray(v)?{ok:true,notes:v}:{ok:false,notes:[]};}catch(e){return {ok:false,notes:[]};}
 }
 function ready(){
  return typeof db!=='undefined'&&db&&Array.isArray(db.patients)&&typeof carteraBuildDemoCredit==='function'&&typeof dispersionBusinessDateMX==='function'&&typeof dispersionAddDaysToDateString==='function'&&typeof roundToCents==='function';
 }
 function existing(){
  const ids=new Set();
  (db.patients||[]).forEach(p=>{if(p&&p.id)ids.add(String(p.id));});
  (db.providers||[]).forEach(p=>{if(p&&p.id)ids.add(String(p.id));});
  return ids;
 }
 function counts(){
  const pac=(db.patients||[]).filter(isEjemplo).length,doc=(db.providers||[]).filter(isEjemplo).length;
  return {clientes:pac,doctores:doc,total:pac+doc};
 }

 function datosEjemploCargar(){
  if(!isAdmin())return deny();
  if(typeof modoPruebasActivo==='function'&&!modoPruebasActivo()){
   if(typeof toast==='function')toast('Prende el modo pruebas en Configuración para cargar datos de ejemplo.');
   return {ok:false,error:'Modo pruebas apagado'};
  }
  if(!ready()){if(typeof toast==='function')toast('Los datos de ejemplo no están disponibles en esta pantalla.');return {ok:false,error:'Motor no disponible.'};}
  if(!Array.isArray(db.providers))db.providers=[];
  const used=existing(),kamList=kams();
  const addedProviders=[],addedPatients=[];
  let note=null;
  try{
   DOCTORES.forEach(spec=>{if(used.has(spec.id))return;const rec=buildProvider(spec,kamList);db.providers.push(rec);addedProviders.push(rec);used.add(spec.id);});
   CLIENTES.forEach(spec=>{
    if(used.has(spec.id))return;
    const doctor=db.providers.find(x=>x&&x.id===DOCTORES[spec.doc].id);
    const p=buildCliente(spec,doctor,kamList[spec.kam]);
    db.patients.push(p);addedPatients.push(p);used.add(spec.id);
    if(typeof v72525StampNewCredit==='function')v72525StampNewCredit(p);
    if(spec.kind==='mora')note=addMoraGestion(p,kamList[spec.kam]);
   });
   if(note){const saved=readNotes();if(saved.ok)localStorage.setItem(NOTE_KEY,JSON.stringify(saved.notes.concat([note])));}
  }catch(error){
   // Si algo falla, se deshace solo lo agregado en esta pulsación.
   const gone=new Set(addedPatients.map(x=>x.id).concat(addedProviders.map(x=>x.id)));
   keepOnly(db.patients,x=>!gone.has(x&&x.id));keepOnly(db.providers,x=>!gone.has(x&&x.id));
   if(typeof toast==='function')toast('No se pudieron cargar los datos de ejemplo. No se cambió nada.');
   return {ok:false,error:String(error&&error.message||error)};
  }
  if(!addedPatients.length&&!addedProviders.length){
   if(typeof toast==='function')toast('Los datos de ejemplo ya están cargados.');
   return {ok:true,added:0,unchanged:true};
  }
  if(typeof addAudit==='function')addAudit('Datos de ejemplo cargados','Configuración',`Se agregaron ${addedPatients.length} clientes y ${addedProviders.length} doctores o clínicas de ejemplo.`,'configuracion');
  try{if(typeof carteraResave==='function')carteraResave();}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
  if(typeof persist==='function')persist();
  if(typeof renderSettings==='function')try{renderSettings();}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
  if(typeof render==='function')try{render();}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
  if(typeof toast==='function')toast(`Datos de ejemplo cargados: ${addedPatients.length} clientes y ${addedProviders.length} doctores o clínicas.`);
  return {ok:true,added:addedPatients.length,providers:addedProviders.length};
 }

 function datosEjemploConfirmBorrar(){
  if(!isAdmin())return deny();
  const c=counts();
  if(typeof modal!=='function')return {ok:true,counts:c};
  const list=c.total?`<li><strong>${c.clientes}</strong> clientes de ejemplo, con sus pagos, promesas y notas</li><li><strong>${c.doctores}</strong> doctores o clínicas de ejemplo</li>`:'<li>No hay datos de ejemplo cargados.</li>';
  modal(`<div class="modal-head"><div><h3>¿Borrar los datos de ejemplo?</h3><p>Configuración · solo Admin</p></div><button class="x" onclick="closeModal()" aria-label="Cerrar">×</button></div><div class="modal-body"><p>Se borrarán solo los datos marcados como ejemplo:</p><ul>${list}</ul><p class="cfg-helper">No se toca ningún otro dato.</p><div class="modal-actions" style="display:flex;gap:10px;justify-content:flex-end;margin-top:14px"><button type="button" class="btn btn-secondary" style="min-height:44px" onclick="closeModal()">Cancelar</button><button type="button" class="btn btn-danger" style="min-height:44px" id="datosEjemploBorrarOk" onclick="datosEjemploBorrar({confirmed:true})"${c.total?'':' disabled aria-disabled="true"'}>Borrar datos de ejemplo</button></div></div>`);
  return {ok:true,counts:c};
 }

 function datosEjemploBorrar(options){
  if(!isAdmin())return deny();
  if(!options||options.confirmed!==true)return {ok:false,error:'Se necesita confirmación.'};
  const before=counts();
  const ids=new Set();
  keepOnly(db.patients,p=>{if(isEjemplo(p)){ids.add(String(p.id));return false;}return true;});
  if(Array.isArray(db.providers))keepOnly(db.providers,p=>{if(isEjemplo(p)){ids.add(String(p.id));return false;}return true;});
  if(Array.isArray(db.audit))keepOnly(db.audit,e=>!(e&&ids.has(String(e.entity||e.creditId||''))&&e.entityKind!=='configuracion'));
  let notas=0;
  try{
   const saved=readNotes();
   if(saved.ok){const kept=saved.notes.filter(n=>{if(n&&ids.has(String(n.creditId||''))){notas++;return false;}return true;});if(kept.length!==saved.notes.length)localStorage.setItem(NOTE_KEY,JSON.stringify(kept));}
  }catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
  if(typeof selectedPatientId!=='undefined'&&ids.has(String(selectedPatientId))){try{selectedPatientId=null;}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}}
  if(typeof addAudit==='function')addAudit('Datos de ejemplo borrados','Configuración',`Se borraron ${before.clientes} clientes y ${before.doctores} doctores o clínicas de ejemplo.`,'configuracion');
  try{if(typeof carteraResave==='function')carteraResave();}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
  if(typeof closeModal==='function')try{closeModal();}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
  if(typeof persist==='function')persist();
  if(typeof renderSettings==='function')try{renderSettings();}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
  if(typeof render==='function')try{render();}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
  if(typeof toast==='function')toast('Datos de ejemplo borrados. No se tocó ningún otro dato.');
  return {ok:true,removed:before,notas};
 }

 function datosEjemploCardHtml(){
  if(!isAdmin())return '';
  const c=counts();
  const estado=c.total?`Hay ${c.clientes} clientes y ${c.doctores} doctores o clínicas de ejemplo cargados.`:'Todavía no hay datos de ejemplo cargados.';
  return `<section class="cfg-area-card datos-ejemplo-card" aria-label="Datos de ejemplo"><h3>Datos de ejemplo</h3>
<p class="cfg-helper">Con el modo pruebas prendido, agrega 6 clientes ficticios con sus doctores o clínicas, repartidos entre dos KAM: un prospecto nuevo, uno con oferta, uno firmado y dispersado, uno al corriente con pagos, uno en mora con promesa de pago y bitácora, y uno liquidado. Se ven con la etiqueta «Prueba». No borra ni cambia nada de lo que ya tienes y, si lo vuelves a pulsar, no se duplica.</p>
<div class="casos-modo-actions" style="display:flex;flex-wrap:wrap;gap:10px"><button type="button" class="btn btn-primary" style="min-height:44px" id="datosEjemploCargar" onclick="datosEjemploCargar()"${(typeof modoPruebasActivo==='function'&&!modoPruebasActivo())?' disabled aria-disabled="true"':''}>Cargar datos de ejemplo</button><button type="button" class="btn btn-danger" style="min-height:44px" id="datosEjemploBorrar" onclick="datosEjemploConfirmBorrar()">Borrar datos de ejemplo</button></div>
<p class="cfg-helper" id="datosEjemploEstado">${esc(estado)}</p></section>`;
 }

 function wrapCard(){
  const prev=typeof carteraModoPruebasCard==='function'?carteraModoPruebasCard:function(){return '';};
  if(prev._pzDatosEjemplo)return;
  function wrapped(){
   if(!isAdmin())return '';
   return datosEjemploCardHtml()+(typeof prev==='function'?prev():'');
  }
  wrapped._pzDatosEjemplo=true;
  globalThis.carteraModoPruebasCard=wrapped;
 }

 Object.assign(globalThis,{datosEjemploCargar,datosEjemploBorrar,datosEjemploConfirmBorrar,datosEjemploCardHtml,datosEjemploCounts:counts});
 wrapCard();
})();
