/* PULZZO v71 · reglas aprobadas 27/10/2026. Demo local: sin servicios reales (correo, WhatsApp, Buró, firmas ni dispersión).
   Moratorios (2 × tasa ordinaria anual, diario /360, solo sobre capital vencido, sin interés sobre interés),
   condonaciones con tope de gerente, extensión como herramienta única (la prórroga queda solo como historial),
   datos del portal del paciente y migración del doctor demo. PULZZO no es una SOFOM. */
'use strict';
if(!globalThis.__pulzzoReglasV71&&typeof dispersionBuildSchedule==='function'){
globalThis.__pulzzoReglasV71=true;

var V71_VERSION='v71';
var V71_FIXED_CASE=/^APP-PRUEBA-/; // casos de prueba con cifras fijas: no devengan (ver REPORTE-v71).
var V71_DOCTOR={prefix:'Dr.',name:'Mateo Ríos Demo',full:'Dr. Mateo Ríos Demo',phone:'55 0000 0003',phoneDigits:'5500000003'};
// Valores anteriores del doctor demo (nombre ficticio). Se comparan sin acentos y sin mayúsculas.
var V71_DOCTOR_OLD=['miguel bonillas','miguel bonilla','dr. miguel bonillas','dr. miguel bonilla','dr miguel bonillas','dr miguel bonilla'];
var V71_DOCTOR_OLD_PHONES=['5512345678','55 2222 3333','5522223333','58 3475 9385','5834759385'];

function v71Num(v,f){return typeof dispersionNumber==='function'?dispersionNumber(v,f||0):(Number.isFinite(Number(v))?Number(v):(f||0));}
function v71Round(v){return typeof roundToCents==='function'?roundToCents(v):Math.round((Number(v)+Number.EPSILON)*100)/100;}
function v71Money(v){return typeof fmtMoney==='function'?fmtMoney(v):Number(v||0).toLocaleString('es-MX',{style:'currency',currency:'MXN',minimumFractionDigits:2,maximumFractionDigits:2});}
function v71Dmy(v){return String(v||'').slice(0,10).replace(/^(\d{4})-(\d{2})-(\d{2})$/,'$3/$2/$1');}
function v71Esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function v71Date(v){return String(v||'').slice(0,10);}
function v71Days(from,to){const a=Date.parse(v71Date(from)+'T00:00:00Z'),b=Date.parse(v71Date(to)+'T00:00:00Z');return Number.isFinite(a)&&Number.isFinite(b)?Math.round((b-a)/86400000):0;}
function v71RealToday(){try{return typeof today==='function'?today():new Date().toISOString().slice(0,10);}catch(error){return new Date().toISOString().slice(0,10);}}
// Fecha de devengo: nunca adelanta un corte demo futuro (no se guarda mora que aún no ocurre).
function v71AccrualDate(){const real=v71RealToday();let cut=real;try{if(typeof dispersionBusinessDateMX==='function')cut=dispersionBusinessDateMX();}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}return cut&&cut<real?cut:real;}
function v71Rules(p,date){let rules=null;try{if(typeof carteraRules==='function')rules=carteraRules(p,date);}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}if(!rules){try{if(typeof configResolveRules==='function')rules=configResolveRules(p,date);}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}}if(!rules)rules={ivaEnabled:true,ivaRate:.16,ivaInterestEnabled:true,ivaMoratoryEnabled:true,moratoryRateMultiplier:2};if(typeof PulzzoMoney!=='undefined'&&PulzzoMoney.pulzzoApplyIvaSnapshotToRules)return PulzzoMoney.pulzzoApplyIvaSnapshotToRules(p,rules);return rules;}
function v71MoraIvaFactor(rules){if(typeof carteraIvaMoratoryFactor==='function')return carteraIvaMoratoryFactor(rules);if(rules&&(rules.ivaEnabled===false||rules.ivaMoratoryEnabled===false))return 0;const r=Number(rules&&rules.ivaRate);return Number.isFinite(r)?r:.16;}
function v71OrdinaryRate(p){try{if(typeof normalizeOrdinaryAnnualRate==='function'){const r=Number(normalizeOrdinaryAnnualRate(p));if(Number.isFinite(r)&&r>0)return r;}}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}return .6;}
// Tasa moratoria anual = multiplicador vigente (Admin, versionado con vigencia) × tasa ordinaria anual del crédito.
function v71MoraRate(p,date){const rules=v71Rules(p,date||v71AccrualDate()),m=Number(rules&&rules.moratoryRateMultiplier),multiplier=Number.isFinite(m)&&m>0?m:2,ordinary=v71OrdinaryRate(p);return {multiplier,ordinary,annual:multiplier*ordinary,versionId:rules&&rules.versionId||''};}
function v71Pct(rate){const v=Math.round(Number(rate||0)*10000)/100;return (Number.isInteger(v)?String(v):v.toFixed(2).replace(/0+$/,'').replace(/\.$/,'')).replace('.',',')+'%';}
function v71MoraLabel(p,date){return 'Moratorio '+v71Pct(v71MoraRate(p,date).annual)+' anual';}
// Cálculo puro: capital vencido × tasa anual / 360 × días; IVA según el interruptor de moratorios.
function v71MoraQuote(capital,annualRate,days,ivaFactor){const interest=v71Round(Math.max(v71Num(capital),0)*Math.max(v71Num(annualRate),0)/360*Math.max(Math.floor(v71Num(days)),0));const iva=v71Round(interest*Math.max(v71Num(ivaFactor),0));return {interest,iva,total:v71Round(interest+iva)};}

function v71RowDue(row){return v71Date(row&&(row.currentDueDate||row.dueDate||row.scheduledDate));}
function v71RowClosed(row){try{if(typeof dispersionExtensionIsClosedRow==='function'&&dispersionExtensionIsClosedRow(row))return true;}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}try{if(typeof dispersionIsClosedPaymentStatus==='function'&&dispersionIsClosedPaymentStatus(row.status))return true;}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}return false;}
function v71RowCapitalPending(row){const pending=row&&row.capitalPending!==undefined?v71Num(row.capitalPending):v71Num(row&&row.capital)-v71Num(row&&row.capitalPaid);return Math.max(v71Round(pending),0);}
function v71Eligible(p){return !!(p&&p.id&&!V71_FIXED_CASE.test(String(p.id))&&Array.isArray(p.paymentSchedule)&&p.paymentSchedule.length&&!(typeof dispersionIsCreditLiquidated==='function'&&(()=>{try{return dispersionIsCreditLiquidated(p);}catch(error){return false;}})()));}

// Devengo incremental por fila. Estado en application.v71MoraAccrual[rowId] = {raw, booked, bookedIva, through}.
// raw acumula capital vencido × tasa diaria por cada tramo; solo se agrega la diferencia contra lo ya registrado,
// de modo que los moratorios condonados o pagados no se vuelven a cobrar ni generan interés sobre interés.
function v71AccrueCredit(p,date){
 if(!v71Eligible(p))return {changed:false,delta:0};
 const app=p.application||(p.application={}),asOf=v71Date(date||v71AccrualDate());
 if(!app.v71MoraSince)app.v71MoraSince=asOf; // migración: nunca retroactivo para créditos vistos por primera vez.
 const state=app.v71MoraAccrual||(app.v71MoraAccrual={}),freeze=v71Date(app.preventiveMoraFreezeUntil);
 let changed=false,delta=0;
 for(const row of p.paymentSchedule){
  if(!row||!row.id)continue;
  const due=v71RowDue(row);if(!due||due>=asOf)continue;
  const st=state[row.id]||{raw:0,booked:0,bookedIva:0,through:''};
  let from=[due,v71Date(app.v71MoraSince),freeze,st.through].filter(Boolean).sort().pop();
  if(v71RowClosed(row)||v71RowCapitalPending(row)<=0){if(st.through!==asOf&&from<asOf){st.through=asOf;state[row.id]=st;changed=true;}continue;}
  const days=v71Days(from,asOf);if(days<=0)continue;
  const rate=v71MoraRate(p,from);
  st.raw=Math.round((v71Num(st.raw)+v71RowCapitalPending(row)*rate.annual/360*days)*1e6)/1e6;st.through=asOf;
  const factor=v71MoraIvaFactor(v71Rules(p,due));
  const booked=v71Round(st.raw),bookedIva=v71Round(booked*factor);
  const dMora=v71Round(booked-v71Num(st.booked)),dIva=v71Round(bookedIva-v71Num(st.bookedIva));
  st.booked=booked;st.bookedIva=bookedIva;st.label=v71MoraLabel(p,from);state[row.id]=st;changed=true;
  if(dMora||dIva){
   row.moratory=v71Round(v71Num(row.moratory)+dMora);row.interesMora=row.moratory;
   row.moratoryIva=v71Round(v71Num(row.moratoryIva)+dIva);row.ivaMora=row.moratoryIva;
   row.totalPayment=v71Round(v71Num(row.totalPayment)+dMora+dIva);
   row.v71MoraLabel=st.label;
   if(typeof dispersionRecalculateRowTotals==='function')dispersionRecalculateRowTotals(row);
   delta=v71Round(delta+dMora+dIva);
  }
 }
 return {changed,delta};
}
function v71AccrueAll(date){
 if(typeof db==='undefined'||!db||!Array.isArray(db.patients))return {changed:false,credits:0};
 const asOf=v71Date(date||v71AccrualDate());
 if(!db.v71||typeof db.v71!=='object')db.v71={migratedOn:asOf,version:1};
 let changed=false,credits=0;
 for(const p of db.patients){try{const r=v71AccrueCredit(p,asOf);if(r.changed)changed=true;if(r.delta)credits++;}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}}
 if(changed&&typeof carteraResave==='function')carteraResave();
 return {changed,credits};
}

/* ---------- Doctor demo: migración de datos guardados ---------- */
function v71Norm(v){return String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();}
function v71IsOldDoctor(v){return V71_DOCTOR_OLD.includes(v71Norm(v));}
function v71IsOldDoctorPhone(v){return V71_DOCTOR_OLD_PHONES.includes(String(v||'').trim());}
function v71RenameDoctorIn(node,depth){
 if(!node||typeof node!=='object'||depth>8)return 0;let count=0;
 if(Array.isArray(node)){for(const item of node)count+=v71RenameDoctorIn(item,depth+1);return count;}
 const renamedHere=Object.keys(node).some(k=>typeof node[k]==='string'&&v71IsOldDoctor(node[k]));
 for(const key of Object.keys(node)){
  const v=node[key];
  if(typeof v==='string'&&v71IsOldDoctor(v)){node[key]=/^dr\.?\s/i.test(v)?V71_DOCTOR.full:V71_DOCTOR.name;count++;}
  else if(v&&typeof v==='object')count+=v71RenameDoctorIn(v,depth+1);
 }
 // Teléfono del doctor demo (y de la persona de referencia con el mismo nombre) en el mismo objeto.
 if(renamedHere)for(const key of ['phone','doctorWhatsApp','providerPhone','whatsapp','telefono']){if(typeof node[key]==='string'&&v71IsOldDoctorPhone(node[key])){node[key]=/^\d+$/.test(node[key])?V71_DOCTOR.phoneDigits:V71_DOCTOR.phone;count++;}}
 if(typeof node.doctorWhatsApp==='string'&&v71IsOldDoctorPhone(node.doctorWhatsApp)&&(v71Norm(node.doctorName).includes('mateo rios demo'))){node.doctorWhatsApp=/^\d+$/.test(node.doctorWhatsApp)?V71_DOCTOR.phoneDigits:V71_DOCTOR.phone;count++;}
 return count;
}
function v71MigrateDoctor(){
 if(typeof db==='undefined'||!db||!Array.isArray(db.patients))return 0;
 if(db.v71&&db.v71.doctorMigrated)return 0;
 let count=0;
 for(const p of db.patients){if(p&&(p.application||p.offer||p.references))count+=v71RenameDoctorIn({application:p.application,offer:p.offer,references:p.references,patient:p.patient},0);}
 if(Array.isArray(db.providers))count+=v71RenameDoctorIn(db.providers,0);
 db.v71=Object.assign(db.v71||{migratedOn:v71AccrualDate(),version:1},{doctorMigrated:true});
 if(typeof carteraResave==='function')carteraResave();
 return count;
}
// v71.1: APP-PUL-1001 traía un campo duplicado en la semilla («Dra. Laura Méndez», 55 1000 2000) que ganaba al nombre
// del doctor ficticio. Migración acotada a ese id: datos guardados con el valor viejo pasan a «Dr. Mateo Ríos Demo» / 55 0000 0003.
// No borra almacenamiento ni toca otros créditos (la doctora demo de otros casos sigue igual).
var V711_1001_OLD={name:'Dra. Laura Méndez',phone:'55 1000 2000'};
function v711Fix1001(p){
 if(!p||p.id!=='APP-PUL-1001')return 0;
 let count=0;const a=p.application||{},full=V71_DOCTOR.full,phone=V71_DOCTOR.phone;
 const swapName=v=>v===V711_1001_OLD.name?(count++,full):v,swapPhone=v=>String(v||'').replace(/\D/g,'')==='5510002000'?(count++,phone):v;
 for(const target of [a,p.offer||{}]){
  for(const key of ['doctorName','providerName','clinicName'])if(key in target)target[key]=swapName(target[key]);
  // El nombre corto de v71 («Mateo Ríos Demo» sin tratamiento) también se muestra completo en el expediente.
  if(target.doctorName===V71_DOCTOR.name){target.doctorName=full;count++;}
  if('doctorWhatsApp' in target){target.doctorWhatsApp=swapPhone(target.doctorWhatsApp);if(target.doctorWhatsApp===V71_DOCTOR.phoneDigits){target.doctorWhatsApp=phone;count++;}}
  for(const map of ['procedureProviderAssignments'])if(target[map]&&typeof target[map]==='object')for(const k of Object.keys(target[map]))target[map][k]=swapName(target[map][k]);
  if(target.procedureProviderContacts&&typeof target.procedureProviderContacts==='object')for(const k of Object.keys(target.procedureProviderContacts))target.procedureProviderContacts[k]=swapPhone(target.procedureProviderContacts[k]);
  for(const list of ['providerDispersions','procedureProviders'])if(Array.isArray(target[list]))target[list].forEach(row=>{if(row&&typeof row==='object'){if('provider' in row)row.provider=swapName(row.provider);if('providerName' in row)row.providerName=swapName(row.providerName);}});
 }
 return count;
}
function v711Migrate1001(){
 if(typeof db==='undefined'||!db||!Array.isArray(db.patients))return 0;
 if(db.v71&&db.v71.doctor1001Migrated)return 0;
 let count=0;for(const p of db.patients)count+=v711Fix1001(p);
 db.v71=Object.assign(db.v71||{migratedOn:v71AccrualDate(),version:1},{doctor1001Migrated:true});
 if(typeof carteraResave==='function')carteraResave();
 return count;
}

/* ---------- Nota de IVA de apertura: se retira el bloque informativo ---------- */
// Los créditos históricos conservan su comisión registrada; solo se quita el aviso «requiere revisión fiscal».
// Una inconsistencia real (financialTermsReviewPending) sigue mostrándose y bloqueando cobros.
if(typeof openingFeeTaxNotice==='function'&&!openingFeeTaxNotice.__v71){
 const v71OriginalOpeningFeeTaxNotice=openingFeeTaxNotice;
 openingFeeTaxNotice=function(p){
  try{const b=normalizeFinancialBreakdown(p);if(!b.financialTermsReviewPending&&b.openingFeeTaxReviewPending)return '';}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
  return v71OriginalOpeningFeeTaxNotice.apply(this,arguments);
 };
 openingFeeTaxNotice.__v71=true;
}

/* ---------- Extensión: herramienta única; la prórroga por cuota queda como historial ---------- */
if(typeof dispersionExtensionSectionHtml==='function'&&!dispersionExtensionSectionHtml.__v71){
 const v71OriginalExtensionSection=dispersionExtensionSectionHtml;
 dispersionExtensionSectionHtml=function(p,row){
  try{if(typeof dispersionIsExtensionActiveRow==='function'&&dispersionIsExtensionActiveRow(row))return v71OriginalExtensionSection.apply(this,arguments);}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
  const id=v71Esc(p&&p.id||'');
  return `<section class="amortization-manage-section v71-extension-note" data-v71-extension><h4>Extensión</h4><div class="extension-manage-card"><div class="extension-manage-note">La prórroga por cuota se retiró. Usa la extensión: «${v71Esc((typeof carteraCortaLabel==='function'?carteraCortaLabel(p):'Corta, 30 días'))}» (recomendada) o «Al final». Máximo 3 por crédito y nunca en mora. Las prórrogas anteriores siguen visibles en su cuota.</div><div class="modal-actions"><button class="btn btn-secondary btn-sm" type="button" onclick="v71OpenExtension('${id}')">Abrir extensión</button></div></div></section>`;
 };
 dispersionExtensionSectionHtml.__v71=true;
}
function v71OpenExtension(id){if(typeof closeModal==='function')closeModal();if(typeof carteraOpenPayment==='function'){const p=(typeof db!=='undefined'&&db.patients||[]).find(x=>x&&x.id===id);const modality=(typeof carteraExtensionDefaultModality==='function'?carteraExtensionDefaultModality(p):'COLA_FINAL')||'COLA_FINAL';return carteraOpenPayment(id,{action:'extension',modality});}return false;}

/* ---------- Condonaciones ---------- */
var V71_FORGIVE_CONCEPTS={
 moratory:{label:'Moratorios (con su IVA)',parts:[['moratory','moratoryPaid','moratoryPending','interesMora'],['moratoryIva','ivaMoratorioPaid','ivaMoratorioPending','ivaMora']]},
 commission:{label:'Comisiones',parts:[['commission','commissionPaid','commissionPending']]},
 interest:{label:'Interés ordinario (con su IVA) · solo Administración',parts:[['interest','interestPaid','interestPending'],['interestIva','ivaInteresPaid','ivaInteresPending']]}
};
function v71StaffApi(){return typeof PulzzoStaffAccess!=='undefined'?PulzzoStaffAccess:(typeof window!=='undefined'?window.PulzzoStaffAccess:null);}
function v71PartPending(row,part){return Math.max(v71Round(v71Num(row[part[0]])-v71Num(row[part[1]])),0);}
function v71ForgivableRows(p){return (p&&Array.isArray(p.paymentSchedule)?p.paymentSchedule:[]).filter(row=>row&&!v71RowClosed(row));}
function v71ForgivenessPending(p,concept){const def=V71_FORGIVE_CONCEPTS[concept];if(!def)return 0;return v71Round(v71ForgivableRows(p).reduce((sum,row)=>sum+def.parts.reduce((s,part)=>s+v71PartPending(row,part),0),0));}
function v71ProductForgivenessRules(p){
 let cap=2000;
 try{const api=v71StaffApi();if(api&&typeof api.getForgivenessLimits==='function'&&typeof session!=='undefined'){const lim=api.getForgivenessLimits(session);if(Number.isFinite(Number(lim.leader)))cap=Number(lim.leader);}}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
 try{
  const rules=typeof carteraRules==='function'?carteraRules(p):(typeof configResolveRules==='function'?configResolveRules(p):null);
  const date=(typeof today==='function'?today():'');
  const useProduct=typeof configUsesNewProductDefaults==='function'?configUsesNewProductDefaults(p,date):false;
  if(rules){
   if(useProduct&&Number.isFinite(Number(rules.gerenteCondonacionTope)))cap=Number(rules.gerenteCondonacionTope);
   return {fromStart:rules.gerenteCondonacionDesdeInicio!==false,cap,includesIva:rules.gerenteCondonacionTopeIncluyeIva!==false,kamCan:rules.kamPuedeCondonar===true,iva:rules.__pulzzoIva527&&rules.ivaEnabled===false?0:(Number.isFinite(Number(rules.ivaRate))?Number(rules.ivaRate):.16)};
  }
 }catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
 return {fromStart:true,cap,includesIva:true,kamCan:false,iva:.16};
}
function v71ForgivenessComparable(amount,concept,rules){
 if(rules.includesIva||concept==='commission')return amount;
 const iva=Number(rules.iva)||0;
 return v71Round(amount/(1+iva));
}
function v71ForgivenessGate(amount,concept,p){
 if(concept==='capital')return {allowed:false,escalateTo:null,reason:'El capital nunca se condona.'};
 const rules=v71ProductForgivenessRules(p);
 const roles=typeof session!=='undefined'&&session&&session.roles||[];
 const comparable=v71ForgivenessComparable(amount,concept,rules);
 if(roles.includes('admin'))return {allowed:true,level:'admin',cap:null,escalateTo:null};
 if(concept==='interest')return {allowed:false,level:roles.includes('leader')?'leader':null,cap:rules.cap,escalateTo:'admin',reason:'El interés ordinario solo lo condona Administración.'};
 if(roles.includes('leader')){
  if(!rules.fromStart)return {allowed:false,level:'leader',cap:rules.cap,escalateTo:'admin',reason:'En este crédito el gerente no condona desde el inicio; se escala a Administración.'};
  return comparable<=rules.cap+1e-9?{allowed:true,level:'leader',cap:rules.cap,escalateTo:null}:{allowed:false,level:'leader',cap:rules.cap,escalateTo:'admin',reason:'El monto supera el tope del gerente; se escala a Administración.'};
 }
 if(roles.includes('kam')){
  if(rules.kamCan)return comparable<=rules.cap+1e-9?{allowed:true,level:'kam',cap:rules.cap,escalateTo:null}:{allowed:false,level:'kam',cap:rules.cap,escalateTo:'admin',reason:'El monto supera el tope; se escala a Administración.'};
  return {allowed:false,level:null,cap:rules.cap,escalateTo:'admin',reason:'Un KAM nunca condona. Requiere autorización de Administración.'};
 }
 const api=v71StaffApi();
 if(api&&typeof api.checkForgivenessApproval==='function'&&typeof session!=='undefined'){try{return api.checkForgivenessApproval(session,{amount,concept});}catch(error){return {allowed:false,escalateTo:null,reason:error.message||'No se pudo validar la condonación.'};}}
 return {allowed:false,escalateTo:'admin',reason:'La condonación la autoriza un gerente (hasta su tope) o Administración.'};
}
function v71Actor(){return typeof session!=='undefined'&&session&&(session.email||session.name)||'demo';}
function v71Log(p,action,comment,before,after){
 const pair=(typeof PulzzoAuditDiff!=='undefined'&&PulzzoAuditDiff.pair)?PulzzoAuditDiff.pair(before,after):((before!=null||after!=null)?{before,after}:null);
 const ev={action,at:new Date().toISOString(),comment,entity:p.id,user:v71Actor()};
 if(pair){if(pair.before!==undefined)ev.before=pair.before;if(pair.after!==undefined)ev.after=pair.after;}
 (p.timeline||(p.timeline=[])).unshift(ev);
 try{if(typeof addAudit==='function')addAudit(action,p.id,comment,'patient',before,after);}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
}
function v71EscalateForgiveness(p,input){
 if(!p)return null;const app=p.application||(p.application={});
 const beforeEsc={solicitudesPendientes:(app.v71ForgivenessRequests||[]).length};
 const request={id:'V71-CON-'+Date.now().toString(36)+'-'+((app.v71ForgivenessRequests||[]).length+1),concept:input.concept,amount:v71Round(input.amount),reason:String(input.reason||'').slice(0,300),rowId:input.rowId||'',source:input.source||'condonacion',status:'pendiente_admin',requestedBy:v71Actor(),requestedAt:new Date().toISOString()};
 (app.v71ForgivenessRequests||(app.v71ForgivenessRequests=[])).push(request);
 v71Log(p,'Condonación escalada a Administración',(V71_FORGIVE_CONCEPTS[request.concept]?.label||request.concept)+' por '+v71Money(request.amount)+'. Supera el tope del gerente o requiere Administración.',beforeEsc,{solicitudesPendientes:app.v71ForgivenessRequests.length,solicitudEstatus:request.status,concepto:request.concept,monto:request.amount,solicitudId:request.id});
 if(typeof carteraResave==='function')carteraResave();
 return request;
}
function v71ApplyForgiveness(id,input={}){
 const p=(typeof db!=='undefined'&&db&&db.patients||[]).find(item=>item&&item.id===id);if(!p)return {ok:false,error:'No se encontró el crédito.'};
 try{if(typeof can==='function'&&!can('forgiveMoratory'))return {ok:false,error:'Sin permiso para condonar moratorios.'};}catch(error){return {ok:false,error:'Sin permiso para condonar moratorios.'};}
 const concept=String(input.concept||'');
 if(concept==='capital')return {ok:false,error:'El capital nunca se condona.'};
 const def=V71_FORGIVE_CONCEPTS[concept];if(!def)return {ok:false,error:'Elige moratorios, comisiones o interés ordinario.'};
 const amount=v71Round(Number(input.amount));if(!(amount>0))return {ok:false,error:'Captura un monto válido.'};
 const reason=String(input.reason||'').trim();if(!reason)return {ok:false,error:'Indica el motivo de la condonación.'};
 const app=p.application||(p.application={});
 let request=null;
 if(input.requestId){request=(app.v71ForgivenessRequests||[]).find(r=>r.id===input.requestId&&r.status==='pendiente_admin');if(!request)return {ok:false,error:'La solicitud ya no está pendiente.'};}
 if(typeof v71AccrueCredit==='function'){try{v71AccrueCredit(p);}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}}
 const available=v71ForgivenessPending(p,concept);
 if(amount>available+0.001)return {ok:false,error:'El monto supera lo pendiente de '+def.label.toLowerCase()+' ('+v71Money(available)+').'};
 const gate=v71ForgivenessGate(amount,concept,p);
 if(!gate.allowed){
  if(gate.escalateTo==='admin'&&!request){const escalated=v71EscalateForgiveness(p,{concept,amount,reason});return {ok:false,escalated:true,requestId:escalated&&escalated.id,error:(gate.reason||'Requiere Administración.')+' Solicitud enviada a Administración.'};}
  return {ok:false,error:gate.reason||'Sin autorización para condonar.'};
 }
 const capitalBefore=(p.paymentSchedule||[]).map(row=>v71Num(row.capital));
 const pendingBefore={moratoriosPendientes:v71ForgivenessPending(p,'moratory'),comisionesPendientes:v71ForgivenessPending(p,'commission'),interesPendiente:v71ForgivenessPending(p,'interest')};
 if(request)pendingBefore.solicitudEstatus=request.status;
 let left=amount;const applied=[];
 for(const row of v71ForgivableRows(p)){
  if(left<=0.004)break;
  const pend=def.parts.map(part=>v71PartPending(row,part)),rowTotal=v71Round(pend.reduce((a,b)=>a+b,0));if(rowTotal<=0)continue;
  const take=Math.min(left,rowTotal);let assigned=0;const cuts=[];
  def.parts.forEach((part,i)=>{const cut=i===def.parts.length-1?v71Round(Math.min(take-assigned,pend[i])):v71Round(take*pend[i]/rowTotal);assigned=v71Round(assigned+cut);cuts.push(cut);row[part[0]]=v71Round(v71Num(row[part[0]])-cut);if(part[3])row[part[3]]=row[part[0]];});
  row.totalPayment=v71Round(v71Num(row.totalPayment)-take);
  (row.v71Condonations||(row.v71Condonations=[])).push({concept,amount:v71Round(take),at:new Date().toISOString(),by:v71Actor()});
  if(typeof dispersionRecalculateRowTotals==='function')dispersionRecalculateRowTotals(row);
  applied.push({rowId:row.id,number:row.number,amount:v71Round(take)});left=v71Round(left-take);
 }
 if((p.paymentSchedule||[]).some((row,i)=>v71Num(row.capital)!==capitalBefore[i]))return {ok:false,error:'La condonación intentó modificar capital.'};
 const entry={id:'V71-CONDONACION-'+((app.v71Forgiveness||[]).length+1),concept,amount,reason,rows:applied,at:new Date().toISOString(),by:v71Actor(),level:gate.level||'',requestId:request&&request.id||''};
 (app.v71Forgiveness||(app.v71Forgiveness=[])).push(entry);
 if(request){request.status='aprobada';request.approvedBy=v71Actor();request.approvedAt=entry.at;}
 const pendingAfter={moratoriosPendientes:v71ForgivenessPending(p,'moratory'),comisionesPendientes:v71ForgivenessPending(p,'commission'),interesPendiente:v71ForgivenessPending(p,'interest')};
 if(request)pendingAfter.solicitudEstatus=request.status;
 v71Log(p,'Condonación aplicada',def.label+' por '+v71Money(amount)+(request?' (solicitud '+request.id+' aprobada por Administración)':'')+'. Motivo: '+reason+'. Capital intacto.',pendingBefore,pendingAfter);
 if(typeof carteraResave==='function')carteraResave();
 return {ok:true,amount,concept,rows:applied,entry};
}
function v71RejectForgiveness(id,requestId){
 const p=(db.patients||[]).find(item=>item.id===id);if(!p)return {ok:false,error:'No se encontró el crédito.'};
 const roles=typeof session!=='undefined'&&session&&session.roles||[];if(!roles.includes('admin'))return {ok:false,error:'Solo Administración resuelve solicitudes escaladas.'};
 const r=(p.application&&p.application.v71ForgivenessRequests||[]).find(x=>x.id===requestId&&x.status==='pendiente_admin');if(!r)return {ok:false,error:'La solicitud ya no está pendiente.'};
 const beforeRej={solicitudEstatus:r.status,solicitudId:r.id,concepto:r.concept,monto:r.amount};
 r.status='rechazada';r.resolvedBy=v71Actor();r.resolvedAt=new Date().toISOString();
 v71Log(p,'Condonación rechazada por Administración',(V71_FORGIVE_CONCEPTS[r.concept]?.label||r.concept)+' por '+v71Money(r.amount)+'.',beforeRej,{solicitudEstatus:r.status,solicitudId:r.id,concepto:r.concept,monto:r.amount});
 if(typeof carteraResave==='function')carteraResave();return {ok:true};
}
var v71ForgivenessDraft={concept:'moratory'};
function v71ChooseForgiveness(concept){v71ForgivenessDraft.concept=concept;document.querySelectorAll('[data-v71-forgive]').forEach(b=>b.setAttribute('aria-pressed',String(b.getAttribute('data-v71-forgive')===concept)));const input=document.getElementById('v71CondonacionMonto');if(input&&!input.value)input.placeholder='Hasta '+v71Money(v71ForgivenessPending((db.patients||[]).find(p=>p.id===v71ForgivenessDraft.id),concept));}
function v71CapText(p){const roles=typeof session!=='undefined'&&session&&session.roles||[];if(roles.includes('admin'))return 'Administración: sin tope.';const rules=v71ProductForgivenessRules(p||(v71ForgivenessDraft&&v71ForgivenessDraft.id&&typeof db!=='undefined'?(db.patients||[]).find(x=>x.id===v71ForgivenessDraft.id):null));const cap=rules.cap,ivaTxt=rules.includesIva?' (incluye moratorio e IVA)':' (el IVA va por separado)';if(roles.includes('leader'))return 'Tu tope como gerente: '+v71Money(cap)+ivaTxt+'. Arriba del tope se envía a Administración.';if(roles.includes('kam')&&rules.kamCan)return 'Tu tope: '+v71Money(cap)+ivaTxt+'. Arriba del tope se envía a Administración.';return 'Tu rol no condona; la solicitud se envía a Administración.';}
function v71CanForgive(){try{return typeof can==='function'&&can('forgiveMoratory');}catch(error){return false;}}
function v71OpenForgiveness(id){
 if(!v71CanForgive()){if(typeof toast==='function')toast('Sin permiso para condonar moratorios.');return false;}
 const p=(db.patients||[]).find(item=>item.id===id);if(!p)return false;
 try{v71AccrueCredit(p);}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
 v71ForgivenessDraft={concept:'moratory',id};
 const isAdmin=(typeof session!=='undefined'&&session&&session.roles||[]).includes('admin');
 const pend=k=>v71Money(v71ForgivenessPending(p,k));
 const requests=(p.application&&p.application.v71ForgivenessRequests||[]).filter(r=>r.status==='pendiente_admin');
 const reqHtml=requests.length?`<div class="v71-requests"><h4>Solicitudes escaladas a Administración</h4><ul>${requests.map(r=>`<li><span>${v71Esc(V71_FORGIVE_CONCEPTS[r.concept]?.label||r.concept)} · ${v71Esc(v71Money(r.amount))} · ${v71Esc(r.requestedBy)} · ${v71Esc(v71Dmy(r.requestedAt))}${r.reason?' · '+v71Esc(r.reason):''}</span>${isAdmin?`<span class="v71-request-actions"><button type="button" class="btn btn-primary btn-sm" onclick="v71ApproveForgivenessUi('${v71Esc(id)}','${v71Esc(r.id)}')">Aprobar y aplicar</button><button type="button" class="btn btn-secondary btn-sm" onclick="v71RejectForgivenessUi('${v71Esc(id)}','${v71Esc(r.id)}')">Rechazar</button></span>`:'<span class="pill pill-gray">Pendiente de Administración</span>'}</li>`).join('')}</ul></div>`:'';
 const html=`<div class="modal-head"><div><h3>Condonar cargos</h3><p>${v71Esc(p.patient&&p.patient.fullName||p.id)} · ${v71Esc(p.code||p.id)}</p></div><button class="x" type="button" onclick="closeModal()">×</button></div><div class="modal-body v71-forgive"><dl class="v71-forgive-pending"><div><dt>Moratorios + IVA</dt><dd>${v71Esc(pend('moratory'))}</dd></div><div><dt>Comisiones</dt><dd>${v71Esc(pend('commission'))}</dd></div><div><dt>Interés ordinario + IVA</dt><dd>${v71Esc(pend('interest'))}</dd></div><div><dt>Capital</dt><dd>No se condona</dd></div></dl><div class="cartera-choices cartera-choices-sub" role="group" aria-label="Concepto a condonar"><button type="button" class="cartera-choice" data-v71-forgive="moratory" aria-pressed="true" onclick="v71ChooseForgiveness('moratory')">Moratorios</button><button type="button" class="cartera-choice" data-v71-forgive="commission" aria-pressed="false" onclick="v71ChooseForgiveness('commission')">Comisiones</button><button type="button" class="cartera-choice" data-v71-forgive="interest" aria-pressed="false" onclick="v71ChooseForgiveness('interest')"${isAdmin?'':' disabled aria-disabled="true" title="Solo Administración"'}>Interés ordinario</button></div><div class="cartera-form cartera-form-stack"><label class="field">Monto a condonar (MXN)<input id="v71CondonacionMonto" type="number" min="0" step="0.01" inputmode="decimal" placeholder="Hasta ${v71Esc(pend('moratory'))}"></label><label class="field">Motivo<input id="v71CondonacionMotivo" type="text" maxlength="300" placeholder="Ej. acuerdo de pago cumplido"></label></div><p class="v71-cap" data-v71-cap>${v71Esc(v71CapText())}</p><p class="cfg-helper">Interés ordinario: solo Administración. KAM: nunca. Capital: nunca. Todo queda en el historial.</p><p id="v71CondonacionEstado" role="status" aria-live="polite"></p>${reqHtml}</div><div class="modal-actions"><button type="button" class="btn btn-secondary" onclick="closeModal()">Cerrar</button><button type="button" class="btn btn-primary" onclick="v71SubmitForgiveness('${v71Esc(id)}')">Condonar</button></div>`;
 if(typeof modal==='function')modal(html);
 const box=document.getElementById&&document.getElementById('modal');
 // v71: un gerente con manageCollections pero sin otras capacidades de escritura es readonly() para la UI general;
 // la condonación valida sus propios permisos en v71ApplyForgiveness, así que el formulario se muestra sin la máscara de solo lectura.
 try{if(box&&typeof readonly==='function'&&readonly()&&v71CanForgive()){box.innerHTML=html;if(typeof modalSetupAccessibility==='function')modalSetupAccessibility();}}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
 if(box)box.className='modal cartera-agreement-modal v71-forgive-modal';
 return true;
}
function v71ForgivenessFeedback(result){
 const status=document.getElementById('v71CondonacionEstado');
 const text=result.ok?'Condonación aplicada: '+v71Money(result.amount)+'.':result.error;
 if(status){status.textContent=text;status.className=result.ok?'v71-ok':result.escalated?'v71-escalated':'v71-error';}
 if(typeof toast==='function')toast(text);
}
function v71SubmitForgiveness(id){
 const amount=typeof carteraParseAmountInput==='function'?carteraParseAmountInput(document.getElementById('v71CondonacionMonto').value):Number(document.getElementById('v71CondonacionMonto').value);
 const result=v71ApplyForgiveness(id,{concept:v71ForgivenessDraft.concept,amount,reason:document.getElementById('v71CondonacionMotivo').value});
 if(result.ok||result.escalated){v71OpenForgiveness(id);}
 v71ForgivenessFeedback(result);
 if(result.ok||result.escalated){try{if(typeof carteraRefreshSurface==='function')carteraRefreshSurface();}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}}
 return result;
}
function v71ApproveForgivenessUi(id,requestId){
 const p=(db.patients||[]).find(item=>item.id===id),r=(p&&p.application&&p.application.v71ForgivenessRequests||[]).find(x=>x.id===requestId);
 if(!r)return false;const result=v71ApplyForgiveness(id,{concept:r.concept,amount:r.amount,reason:r.reason||'Solicitud escalada',requestId});
 v71OpenForgiveness(id);v71ForgivenessFeedback(result);return result;
}
function v71RejectForgivenessUi(id,requestId){const result=v71RejectForgiveness(id,requestId);v71OpenForgiveness(id);v71ForgivenessFeedback(result.ok?{ok:false,error:'Solicitud rechazada.'}:result);return result;}
// Configuración › Mora y cobranza: tope del gerente (solo Admin).
function v71ForgivenessCapCard(){
 const api=v71StaffApi();let cap=2000;try{cap=api.getForgivenessLimits(session).leader;}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
 const isAdmin=(typeof session!=='undefined'&&session&&session.roles||[]).includes('admin');
 return `<section class="cfg-policy cfg-rules-card v71-cap-card" data-v71-cap-card><div class="cfg-rules-head"><div><h3>Condonaciones</h3><p class="cfg-helper">El gerente condona moratorios y comisiones hasta este tope. Arriba del tope se envía a Administración. Interés ordinario: solo Administración. KAM: nunca. Capital: nunca.</p></div></div><dl class="cfg-current"><div><dt>Tope del gerente por condonación</dt><dd id="v71CapActual">${v71Esc(v71Money(cap))}</dd></div></dl>${isAdmin?`<div class="cartera-form"><label class="field" for="v71CapInput"><span>Nuevo tope (MXN)</span><input id="v71CapInput" type="number" min="0" step="0.01" inputmode="decimal" value="${v71Esc(cap)}"></label><button type="button" class="btn btn-primary btn-sm" onclick="v71SaveForgivenessCap()">Guardar tope</button></div><p id="v71CapEstado" role="status" aria-live="polite"></p>`:'<p class="pill pill-gray">Solo consulta</p>'}</section>`;
}
function v71SaveForgivenessCap(){
 const api=v71StaffApi(),input=document.getElementById('v71CapInput'),status=document.getElementById('v71CapEstado');
 let value;
 try{
  if(typeof configParseNumber==='function')value=configParseNumber(input&&input.value,{label:'el tope de condonación',min:0,max:1e9});
  else{
   const parsed=typeof carteraParseAmountInput==='function'?carteraParseAmountInput(input&&input.value):Number(input&&input.value);
   value=Number(parsed);if(!Number.isFinite(value)||parsed===''||String(input&&input.value||'').trim()===''||/[eE]/.test(String(input&&input.value||'')))throw Error('Escribe el tope de condonación con números, sin notación científica (por ejemplo, no uses 1e3).');
  }
  const next=api.setForgivenessLimits(session,{leader:Number(value)});const text='Tope guardado: '+v71Money(next.leader)+'. Queda en el historial.';if(status)status.textContent=text;const cur=document.getElementById('v71CapActual');if(cur)cur.textContent=v71Money(next.leader);if(typeof toast==='function')toast(text);return {ok:true,leader:next.leader};}
 catch(error){if(status)status.textContent=error.message;if(typeof toast==='function')toast(error.message);return {ok:false,error:error.message};}
}

/* ---------- Portal del paciente: datos de la extensión y del adelanto (solo lectura) ---------- */
function v71ExtensionOptions(p){
 const rules=v71Rules(p,v71AccrualDate()),max=Number(rules.preventiveExtensionMax)||3,used=typeof carteraExtensionCount==='function'?carteraExtensionCount(p):(p.application&&p.application.preventiveExtensions||[]).length;
 const options=[];
 for(const modality of ['CORTA','COLA_FINAL']){
  let preview=null;try{preview=carteraPreviewExtension(p,{modality});}catch(error){preview={ok:false,error:error.message};}
  // v71.1: «Recomendada» solo si la opción está disponible (después de una Corta solo queda «Al final»).
  if(!preview||!preview.ok){options.push({modality,label:modality==='CORTA'?(typeof carteraCortaLabel==='function'?carteraCortaLabel(p):'Corta, 30 días'):'Al final',recommended:false,available:false,code:String(preview&&preview.code||''),reason:String(preview&&preview.error||'No disponible')});continue;}
  const a=preview.audit||{};let nextAmount=null;
  if(modality==='CORTA'){if(typeof a.nextAmountAfter==='number')nextAmount=v71Round(a.nextAmountAfter);else{const next=(p.paymentSchedule||[]).find(row=>row.id===a.nextRowId);if(next)nextAmount=v71Round(Math.max(v71Num(next.pendingAmount,v71Num(next.totalPayment)),0)+v71Num(preview.capitalDeferred));}}
  // v71.1: datos para explicar la opción en español sencillo (última cuota, cuotas recalculadas, interés que sigue en su fecha).
  const insoluto=!!preview.insoluto,plan=preview.insolutoPlan||null;
  options.push({modality,label:modality==='CORTA'?(typeof carteraCortaLabel==='function'?carteraCortaLabel(p):'Corta, 30 días'):'Al final',recommended:modality==='CORTA',available:true,base:insoluto?'insoluto':'global',lastCuota:!!preview.lastCuota,amountToday:v71Round(preview.total),originalDue:preview.originalDue||'',extendedDue:preview.extendedDue||'',nextDue:a.nextDue||'',nextAmount,nextExtra:v71Round(v71Num(a.nextExtraInterest)+v71Num(a.nextExtraIva)),lastDue:a.lastDue||(preview.newCuota&&preview.newCuota.dueDate)||'',lastAmount:typeof a.lastAmountAfter==='number'?v71Round(a.lastAmountAfter):(preview.newCuota?v71Round(preview.newCuota.payment):null),regularPayment:plan&&typeof plan.regularPayment==='number'?v71Round(plan.regularPayment):null,interestStillDue:insoluto&&modality!=='CORTA'?v71Round(v71Num(a.originalInterest)+v71Num(a.originalInterestIva)):0,capitalDeferred:v71Round(preview.capitalDeferred||0),fee:v71Round(preview.fee||0),feeVat:v71Round(preview.feeVat||0)});
 }
 return {used,max,options};
}
function v71PortalData(p){
 const out={version:V71_VERSION,moratorioLabel:v71MoraLabel(p),extension:null,advance:null,receipts:[]};
 try{out.extension=v71ExtensionOptions(p);}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
 try{if(typeof carteraAdvanceTarget==='function'){const row=carteraAdvanceTarget(p,typeof dispersionBusinessDateMX==='function'?dispersionBusinessDateMX():v71AccrualDate());if(row)out.advance={number:Number(row.number)||0,dueDate:v71RowDue(row),pending:v71Round(Math.max(v71Num(row.pendingAmount),0))};}}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
 const receipts=(p.application&&Array.isArray(p.application.carteraReceipts)?p.application.carteraReceipts:Array.isArray(p.carteraReceipts)?p.carteraReceipts:[]);
 const titles={extension:'Recibo de extensión',anticipo:'Recibo de cuota por adelantado',reestructura:'Comprobante de reestructura',prepago:'Recibo de prepago',liquidacion:'Recibo de liquidación',pago:'Recibo de pago'};
 out.receipts=receipts.slice().reverse().map(r=>({folio:String(r.folio||r.id||''),date:v71Date(r.date||r.appliedAt||r.at),title:String(titles[r.action]||r.title||'Recibo'),detail:r.action==='extension'&&r.extensionDetail&&/corta-30-v1$/.test(String(r.extensionDetail.rule||''))?(typeof carteraCortaLabel==='function'?carteraCortaLabel(p):'Corta, 30 días'):'',amount:v71Round(v71Num(r.amount||r.total))})).filter(r=>r.folio||r.amount);
 return out;
}
function v71WrapProjection(){
 const office=typeof window!=='undefined'&&window.PulzzoServicingOffice;
 if(!office||typeof office.patientProjection!=='function'||office.patientProjection.__v71)return false;
 const original=office.patientProjection;
 const wrapped=function(record){const projection=original.apply(this,arguments);try{const p=(db.patients||[]).find(item=>item.id===(record&&record.id||record));if(p&&projection)projection.v71=v71PortalData(JSON.parse(JSON.stringify(p)));}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}return projection;};
 wrapped.__v71=true;office.patientProjection=wrapped;return true;
}

/* ---------- Etiqueta del moratorio en Aplicar pago ---------- */
function v71WrapOpenPayment(){
 if(typeof carteraOpenPayment!=='function'||carteraOpenPayment.__v71)return;
 const original=carteraOpenPayment;
 carteraOpenPayment=function(id){
  try{const p=(db.patients||[]).find(item=>item&&item.id===id);if(p){const r=v71AccrueCredit(p);if(r.changed&&typeof carteraResave==='function')carteraResave();}}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
  const result=original.apply(this,arguments);
  try{const p=(db.patients||[]).find(item=>item&&item.id===id);const body=document.querySelector&&document.querySelector('#modal .modal-body');if(p&&body&&body.insertAdjacentHTML&&!(body.querySelector&&body.querySelector('[data-v71-mora]')))body.insertAdjacentHTML('afterbegin',`<p class="cfg-helper v71-mora-label" data-v71-mora>${v71Esc(v71MoraLabel(p))} · se calcula por día sobre el capital vencido (días/360), sin interés sobre interés.</p>`);}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
  return result;
 };
 carteraOpenPayment.__v71=true;
}

/* ---------- Estilos v71 (reutilizan tokens y componentes existentes) ---------- */
function v71InjectStyles(){
 if(typeof document==='undefined'||!document.head||!document.createElement||document.getElementById&&document.getElementById('v71-styles'))return;
 const style=document.createElement('style');style.id='v71-styles';
 style.textContent='.financial-breakdown-note:empty{display:none}.cfg-legacy{margin:0 0 14px;border:1px dashed var(--line,#d9dde3);border-radius:12px;padding:8px 12px;background:var(--surface-2,#fafbfc)}.cfg-legacy>summary{cursor:pointer;font-weight:600;color:var(--muted,#5b6472)}.v71-forgive-pending{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin:0 0 12px}.v71-forgive-pending div{border:1px solid var(--line,#d9dde3);border-radius:10px;padding:8px 10px}.v71-forgive-pending dt{font-size:12px;color:var(--muted,#5b6472)}.v71-forgive-pending dd{margin:2px 0 0;font-weight:600}.v71-cap{font-weight:600}.v71-requests ul{list-style:none;padding:0;margin:6px 0;display:grid;gap:6px}.v71-requests li{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;border:1px solid var(--line,#d9dde3);border-radius:10px;padding:8px 10px}.v71-request-actions{display:flex;gap:6px}.v71-escalated{color:var(--warning,#9a6700);font-weight:600}.v71-error{color:var(--danger,#b42318);font-weight:600}.v71-ok{color:var(--success,#1a7f37);font-weight:600}.v71-cap-card{margin-top:16px}.v71-cap-card .cartera-form{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end}';
 document.head.appendChild(style);
}

// v72.4 (PZ-023): pago con fecha real anterior a la captura (pago retroactivo). La mora se calcula con la fecha real del pago:
// - fecha real igual o anterior al vencimiento: la mora devengada en esa cuota (como si no hubiera pago) se retira;
// - fecha real después del vencimiento: la mora se deja solo hasta la fecha real (se retiran los días entre el pago y la captura).
// Después del pago se vuelve a devengar solo sobre el capital que quede pendiente.
// v72.4.1 (PZ-024): si la cuota ya tenía abonos, la mora se reconstruye por tramos con la fecha real de cada abono
// (capital pendiente de cada tramo × tasa moratoria / 360 × días). No se toca y queda como antes solo si no se puede
// reconstruir con certeza: un abono de esa cuota con fecha real posterior a la del pago nuevo, abonos sin desglose,
// cambio de tasa dentro del periodo.
// v72.4.2 (PZ-025): si la condonación ya aplicada es mayor que la mora real, la condonación efectiva se topa en la mora real
// + IVA que faltaba por pagar (la mora queda en $0.00). El excedente no genera saldo a favor ni se aplica a interés o capital.
// El registro original se conserva; el ajuste se anota en la cuota y en la bitácora solo cuando el pago se aplica.
function v71RetroMoraRaw(row,events,annual,from,to){
 const capNow=v71RowCapitalPending(row);let raw=0;
 const cuts=[from,...events.map(e=>e.date).filter(d=>d>from&&d<to),to].filter((d,i,a)=>a.indexOf(d)===i).sort();
 for(let i=0;i<cuts.length-1;i++){const a=cuts[i],b=cuts[i+1],cap=capNow+events.filter(e=>e.date>a).reduce((t,e)=>t+e.amount,0);raw+=cap*annual/360*Math.max(v71Days(a,b),0);}
 return Math.round(raw*1e6)/1e6;
}
function v71RetroResetMora(p,date){
 const day=v71Date(date);
 if(!p||!/^\d{4}-\d{2}-\d{2}$/.test(day)||!(day<v71AccrualDate())||!v71Eligible(p))return null;
 const state=p.application&&p.application.v71MoraAccrual;if(!state)return null;
 const touched=[],adjustments=[];
 for(const row of p.paymentSchedule){
  if(!row||!row.id||v71RowClosed(row))continue;
  const due=v71RowDue(row),st=state[row.id];
  if(!due||!st||!(v71Num(st.booked)>0||v71Num(st.bookedIva)>0))continue;
  // v72.4.1: abonos ya registrados en esta cuota, con su fecha real.
  let allocated=false,later=false;const events=[];
  for(const m of (Array.isArray(p.payments)?p.payments:[])){
   const md=v71Date(m&&(m.effectiveDate||m.date));
   for(const a of (m&&Array.isArray(m.allocations)?m.allocations:[])){
    if(!a||a.rowId!==row.id)continue;allocated=true;if(!md||md>day)later=true;
    if(a.concept==='capital')events.push({date:md,amount:v71Num(a.amount)});
   }
  }
  if(later)continue;
  const capitalEvents=v71Round(events.reduce((t,e)=>t+e.amount,0));
  if(Math.abs(capitalEvents-v71Round(v71Num(row.capitalPaid)))>0.009)continue;
  if(!allocated&&v71Num(row.paidAmount)>0.009)continue;
  const app=p.application||{},from=[due,v71Date(app.v71MoraSince),v71Date(app.preventiveMoraFreezeUntil)].filter(Boolean).sort().pop();
  const rate=v71MoraRate(p,from),factor=v71MoraIvaFactor(v71Rules(p,due)),through=v71Date(st.through);
  if(!(through>=day))continue;
  if(v71Round(v71RetroMoraRaw(row,events,rate.annual,from,through))!==v71Round(v71Num(st.booked)))continue;
  const keepThrough=from>day?from:day,raw=v71RetroMoraRaw(row,events,rate.annual,from,keepThrough),booked=v71Round(raw);
  const keep={raw,booked,bookedIva:v71Round(booked*factor),through:keepThrough};if(st.label)keep.label=st.label;
  const dMora=v71Round(v71Num(st.booked)-keep.booked),dIva=v71Round(v71Num(st.bookedIva)-keep.bookedIva);
  if(!(dMora>0||dIva>0))continue;
  // condonaciones o moratorio ya pagado: la mora que queda no puede bajar de lo ya pagado ni quedar negativa.
  const newMora=v71Round(v71Num(row.moratory)-dMora),newIva=v71Round(v71Num(row.moratoryIva)-dIva);
  const paidM=v71Round(v71Num(row.moratoryPaid)),paidI=v71Round(v71Num(row.ivaMoratorioPaid));
  let setMora=newMora,setIva=newIva;
  if(newMora<-0.004||newIva<-0.004||newMora<paidM-0.004||newIva<paidI-0.004){
   // v72.4.2: condonación registrada en la cuota (condonaciones v71 de moratorios + condonación de acuerdo de pago).
   const condoned=v71Round((Array.isArray(row.v71Condonations)?row.v71Condonations:[]).filter(c=>c&&c.concept==='moratory').reduce((t,c)=>t+v71Num(c.amount),0)+v71Num(row.condonacionApplied));
   const gap=v71Round(v71Num(st.booked)+v71Num(st.bookedIva)-v71Num(row.moratory)-v71Num(row.moratoryIva));
   if(!(condoned>0.004)||Math.abs(condoned-gap)>0.011)continue; // la diferencia no se explica con condonaciones registradas: queda como antes
   const remaining=v71Round(Math.max(keep.booked+keep.bookedIva-paidM-paidI,0));
   if(condoned+0.004<remaining)continue;
   setMora=paidM;setIva=paidI;
   if(condoned>remaining+0.004)adjustments.push({rowId:row.id,number:Number(row.number)||0,from:condoned,to:remaining,realMora:keep.booked,realIva:keep.bookedIva,paid:v71Round(paidM+paidI),date:day});
  }
  const cutM=v71Round(v71Num(row.moratory)-setMora),cutI=v71Round(v71Num(row.moratoryIva)-setIva);
  row.moratory=v71Round(Math.max(setMora,0));row.interesMora=row.moratory;
  row.moratoryIva=v71Round(Math.max(setIva,0));row.ivaMora=row.moratoryIva;
  row.totalPayment=v71Round(v71Num(row.totalPayment)-cutM-cutI);
  state[row.id]=keep;
  if(typeof dispersionRecalculateRowTotals==='function')dispersionRecalculateRowTotals(row);
  touched.push(row.id);
 }
 touched.adjustments=adjustments;
 return touched;
}
// v72.4.2 (PZ-025): deja constancia del tope de la condonación (solo después de aplicar el pago). No borra el registro
// original: la cuota guarda el ajuste y la condonación efectiva, y cada condonación afectada guarda su monto efectivo.
function v71RecordCondonationAdjustments(p,adjustments){
 if(!p||!Array.isArray(adjustments)||!adjustments.length)return;
 const at=new Date().toISOString(),by=v71Actor(),app=p.application||(p.application={});
 for(const a of adjustments){
  const row=(p.paymentSchedule||[]).find(r=>r&&r.id===a.rowId);
  if(row){(row.v71CondonationAdjustments||(row.v71CondonationAdjustments=[])).push({from:a.from,to:a.to,realMora:a.realMora,realIva:a.realIva,paid:a.paid,paymentDate:a.date,at,by});row.v71CondonationEffective=a.to;}
  let cut=v71Round(a.from-a.to);
  for(const entry of (Array.isArray(app.v71Forgiveness)?app.v71Forgiveness:[]).slice().reverse()){
   if(cut<=0.004)break;
   if(!entry||entry.concept!=='moratory'||!Array.isArray(entry.rows))continue;
   const item=entry.rows.find(x=>x&&x.rowId===a.rowId);if(!item)continue;
   const current=v71Num(item.effectiveAmount!==undefined?item.effectiveAmount:item.amount),take=v71Round(Math.min(cut,current));
   item.effectiveAmount=v71Round(current-take);entry.effectiveAmount=v71Round(v71Num(entry.effectiveAmount!==undefined?entry.effectiveAmount:entry.amount)-take);cut=v71Round(cut-take);
  }
  v71Log(p,'Condonación ajustada','Cuota '+a.number+': la condonación de moratorios se ajustó de '+v71Money(a.from)+' a '+v71Money(a.to)+' porque la mora real era menor (pago con fecha real '+v71Dmy(a.date)+'; mora real '+v71Money(a.realMora)+' + IVA '+v71Money(a.realIva)+', ya pagado '+v71Money(a.paid)+'). El excedente no genera saldo a favor ni se aplica a interés o capital. El registro original se conserva.');
 }
}
function v71WrapRetroPayment(){
 const find=id=>(typeof db!=='undefined'&&db&&db.patients||[]).find(item=>item&&item.id===id);
 const snap=p=>JSON.stringify({s:p.paymentSchedule,a:p.application&&p.application.v71MoraAccrual||null});
 const restore=(p,saved)=>{if(!p)return;const x=JSON.parse(saved);p.paymentSchedule=x.s;p.application=p.application||{};if(x.a)p.application.v71MoraAccrual=x.a;else delete p.application.v71MoraAccrual;};
 if(typeof carteraPreviewOrdinary==='function'&&!carteraPreviewOrdinary.__v724){
  const originalPreview=carteraPreviewOrdinary;
  carteraPreviewOrdinary=function(p,input){
   const date=input&&input.date;let saved=null;
   try{if(p&&date&&Array.isArray(p.paymentSchedule)){const s=snap(p);const t=v71RetroResetMora(p,date);if(t&&t.length)saved=s;}}catch(error){saved=null;}
   try{return originalPreview.apply(this,arguments);}finally{if(saved)restore(p,saved);}
  };
  carteraPreviewOrdinary.__v724=true;
 }
 if(typeof dispersionApplyPayment==='function'&&!dispersionApplyPayment.__v724){
  const originalApply=dispersionApplyPayment;
  dispersionApplyPayment=function(input){
   const id=input&&input.creditId,date=input&&input.date,p=id&&find(id);
   if(!p||!date||(input.type&&input.type!=='ordinary')||!Array.isArray(p.paymentSchedule))return originalApply.apply(this,arguments);
   const saved=snap(p);let touched=null;
   try{touched=v71RetroResetMora(p,date);}catch(error){restore(p,saved);touched=null;}
   if(!touched||!touched.length)return originalApply.apply(this,arguments);
   let ok=false;
   try{ok=originalApply.apply(this,arguments);}
   finally{
    const q=find(id);
    if(!ok)restore(q,saved);
    else{try{v71RecordCondonationAdjustments(q,touched.adjustments);}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}try{v71AccrueCredit(q);}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}}
    if(typeof carteraResave==='function')try{carteraResave();}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
   }
   return ok;
  };
  dispersionApplyPayment.__v724=true;
 }
}
function v71Boot(){
 try{v71InjectStyles();}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
 try{v71MigrateDoctor();}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
 try{v711Migrate1001();}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
 try{v71AccrueAll();}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
 v71WrapProjection();
 v71WrapOpenPayment();
 v71WrapRetroPayment();
}
v71Boot();

/* v72.5.25 (ítems 5 y 6, PIP-23). Solo créditos nuevos con moneyRulesVersion = 'v72.5.25'.
   No cambia el cálculo de créditos sin esa bandera. */
var V72525_RULES='v72.5.25';
var V72525_NOTE='Tu tabla final se calcula con la fecha en que se deposita el crédito. Puede variar unos pesos.';
function v72525RulesVersion(p){
 if(!p)return '';
 return String(p.moneyRulesVersion||(p.application&&p.application.moneyRulesVersion)||(p.offer&&p.offer.moneyRulesVersion)||'');
}
function v72525IsNewRules(p){const v=v72525RulesVersion(p);return v===V72525_RULES||v==='v72.5.27';}
function v72525StampNewCredit(p){
 if(!p)return p;
 const existing=v72525RulesVersion(p);
 if(existing===V72525_RULES||existing==='v72.5.27'){
  if(existing==='v72.5.27'&&typeof PulzzoMoney!=='undefined'&&PulzzoMoney.pulzzoCaptureIvaSnapshot)PulzzoMoney.pulzzoCaptureIvaSnapshot(p);
  return p;
 }
 const signed=p.contract&&p.contract.signedAt||p.application&&(p.application.signedAt||p.application.contractSignedAt||p.application.dispersionDate||p.application.disbursedAt)||(p.application&&p.application.contractSigned===true)||(p.contract&&p.contract.signatureStatus==='signed')||(p.application&&p.application.signatureStatus==='signed');
 const hasSchedule=Array.isArray(p.paymentSchedule)&&p.paymentSchedule.length;
 const hasPayments=Array.isArray(p.payments)&&p.payments.length;
 if(signed||hasSchedule||hasPayments)return p;
 p.moneyRulesVersion='v72.5.27';
 const a=p.application||(p.application={});
 a.moneyRulesVersion='v72.5.27';
 if(p.offer)p.offer.moneyRulesVersion='v72.5.27';
 if(typeof PulzzoMoney!=='undefined'&&PulzzoMoney.pulzzoCaptureIvaSnapshot)PulzzoMoney.pulzzoCaptureIvaSnapshot(p);
 return p;
}
function v72525DispersionDate(p){
 const a=p&&p.application||{};
 return v71Date(a.dispersionDate||a.disbursedAt||a.dispersedAt||'');
}
function v72525CapitalEvents(p,row){
 const events=[];
 for(const m of (Array.isArray(p.payments)?p.payments:[])){
  const md=v71Date(m&&(m.effectiveDate||m.date));
  for(const a of (m&&Array.isArray(m.allocations)?m.allocations:[])){
   if(!a||a.rowId!==row.id||a.concept!=='capital')continue;
   if(md)events.push({date:md,amount:v71Num(a.amount)});
  }
 }
 return events;
}
function v72525RateCuts(p,from,to){
 const cuts=[from];
 try{
  if(typeof configRead==='function'){
   for(const v of (configRead().versions||[])){
    const d=v71Date(v&&v.effectiveDate);
    if(d>from&&d<to&&typeof configVersionApplies==='function'&&configVersionApplies(v,p,d))cuts.push(d);
   }
  }
 }catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
 cuts.push(to);
 return cuts.filter((d,i,a)=>a.indexOf(d)===i).sort();
}
// Generaliza v71RetroMoraRaw: parte el tramo en abonos y en cambios de tasa vigentes.
function v72525MoraRaw(p,row,events,from,to){
 const capNow=v71RowCapitalPending(row);let raw=0;
 const cuts=[...v72525RateCuts(p,from,to),...events.map(e=>e.date).filter(d=>d>from&&d<to)].filter((d,i,a)=>a.indexOf(d)===i).sort();
 for(let i=0;i<cuts.length-1;i++){
  const a=cuts[i],b=cuts[i+1];
  const cap=capNow+events.filter(e=>e.date>a).reduce((t,e)=>t+e.amount,0);
  const annual=v71MoraRate(p,a).annual;
  raw+=cap*annual/360*Math.max(v71Days(a,b),0);
 }
 return Math.round(raw*1e6)/1e6;
}
function v72525AccrueCredit(p,date){
 if(!v71Eligible(p))return {changed:false,delta:0};
 const app=p.application||(p.application={}),asOf=v71Date(date||v71AccrualDate());
 const state=app.v71MoraAccrual||(app.v71MoraAccrual={}),freeze=v71Date(app.preventiveMoraFreezeUntil);
 let changed=false,delta=0;
 for(const row of p.paymentSchedule){
  if(!row||!row.id)continue;
  const due=v71RowDue(row);if(!due||due>=asOf)continue;
  const st=state[row.id]||{raw:0,booked:0,bookedIva:0,through:''};
  const from=[due,freeze].filter(Boolean).sort().pop();
  if(v71RowClosed(row)||v71RowCapitalPending(row)<=0){if(st.through!==asOf&&from<asOf){st.through=asOf;state[row.id]=st;changed=true;}continue;}
  if(!(from<asOf))continue;
  const events=v72525CapitalEvents(p,row);
  const raw=v72525MoraRaw(p,row,events,from,asOf);
  const factor=v71MoraIvaFactor(v71Rules(p,due));
  const booked=v71Round(raw),bookedIva=v71Round(booked*factor);
  const dMora=v71Round(booked-v71Num(st.booked)),dIva=v71Round(bookedIva-v71Num(st.bookedIva));
  st.raw=raw;st.through=asOf;st.booked=booked;st.bookedIva=bookedIva;st.label=v71MoraLabel(p,from);state[row.id]=st;changed=true;
  if(dMora||dIva){
   const nextM=v71Round(v71Num(row.moratory)+dMora),nextI=v71Round(v71Num(row.moratoryIva)+dIva);
   if(nextM<-0.004||nextI<-0.004)continue;
   row.moratory=nextM;row.interesMora=row.moratory;
   row.moratoryIva=nextI;row.ivaMora=row.moratoryIva;
   row.totalPayment=v71Round(v71Num(row.totalPayment)+dMora+dIva);
   row.v71MoraLabel=st.label;
   if(typeof dispersionRecalculateRowTotals==='function')dispersionRecalculateRowTotals(row);
   delta=v71Round(delta+dMora+dIva);
  }
 }
 return {changed,delta};
}
function v72525WrapAccrual(){
 if(typeof v71AccrueCredit!=='function'||v71AccrueCredit.__v72525)return;
 const original=v71AccrueCredit;
 v71AccrueCredit=function(p,date){
  if(v72525IsNewRules(p))return v72525AccrueCredit(p,date);
  return original.apply(this,arguments);
 };
 v71AccrueCredit.__v72525=true;
}
function v72525EstimatedRows(p){
 try{
  if(typeof dispersionBuildSchedule!=='function')return [];
  const candidate=JSON.parse(JSON.stringify(p));
  candidate.application={...(candidate.application||{}),contractSigned:true};
  candidate.contract={...(candidate.contract||{}),signedAt:(candidate.contract&&candidate.contract.signedAt)||(candidate.application&&candidate.application.signedAt)||dispersionBusinessDateMX()};
  candidate.paymentSchedule=[];
  const rows=dispersionBuildSchedule(candidate);
  return Array.isArray(rows)?rows:[];
 }catch(error){return [];}
}
function v72525EstimatedTableHtml(p){
 if(!v72525IsNewRules(p))return '';
 const rows=v72525EstimatedRows(p);
 const body=rows.map(r=>`<tr><td>${v71Esc(r.number||'')}</td><td>${v71Esc(v71Dmy(r.dueDate||r.currentDueDate))}</td><td>${v71Money(r.payment||r.totalPayment||0)}</td></tr>`).join('');
 // v72.5.39: total = suma, en centavos, de los mismos importes que se muestran en los renglones (no recalcula nada).
 const totalCents=rows.reduce((a,r)=>a+Math.round(Number(r.payment||r.totalPayment||0)*100),0);
 const foot=`<tfoot><tr><th scope="row" colspan="2">Total de los pagos</th><td>${v71Money(totalCents/100)}</td></tr></tfoot>`;
 return `<div class="v72525-estimated" data-v72525-estimated><h4>Tabla de amortización estimada</h4><p class="cfg-helper">${v71Esc(V72525_NOTE)}</p>${rows.length?`<table class="amortization-table"><thead><tr><th>#</th><th>Fecha</th><th>Pago</th></tr></thead><tbody>${body}</tbody>${foot}</table>`:'<p class="cfg-helper">La tabla estimada se muestra cuando la oferta tiene monto, plazo y calendario.</p>'}</div>`;
}
function v72525ScheduleBannerHtml(p){
 if(!v72525IsNewRules(p))return '';
 if(p.offer&&p.offer.finalScheduleFrozen)return '<div class="payment-prepay-note" data-v72525-final>Tabla final congelada con la fecha real de dispersión. Es la tabla que se cobra.</div>';
 return `<div class="payment-prepay-note" data-v72525-estimated><strong>estimada</strong> · ${v71Esc(V72525_NOTE)}</div>`;
}
function v72525WrapOfferPreview(){
 if(typeof renderOfferClientPreview!=='function'||renderOfferClientPreview.__v72525)return;
 const original=renderOfferClientPreview;
 renderOfferClientPreview=function(p,o,procedures){
  const html=original.apply(this,arguments);
  const extra=v72525EstimatedTableHtml(p);
  if(!extra)return html;
  const idx=html.lastIndexOf('</div>');
  if(idx<0)return html+extra;
  return html.slice(0,idx)+extra+html.slice(idx);
 };
 renderOfferClientPreview.__v72525=true;
}
function v72525LogSimulatedSend(p,date){
 const who=(typeof session!=='undefined'&&session&&(session.email||session.label))||'sistema-demo';
 const comment=`Envío simulado al paciente de la tabla final congelada. Folio ${p.id}. Fecha de dispersión ${v71Dmy(date)}. Sin envío real. Registrado por ${who}.`;
 // Sin persist(): la dispersión todavía no confirma el guardado y un persist intermedio la revierte.
 const ev={at:typeof now==='function'?now():new Date().toISOString(),createdAt:new Date().toISOString(),user:who,action:'Envío simulado de tabla final',entity:p.id,comment,simulated:true};
 if(!Array.isArray(p.timeline))p.timeline=[];
 p.timeline.unshift(ev);
 if(typeof db!=='undefined'&&db){if(!Array.isArray(db.audit))db.audit=[];db.audit.unshift({...ev,entityKind:'patient'});}
}
function v72525FreezeFinalSchedule(p){
 if(!v72525IsNewRules(p))return false;
 const o=p.offer||(p.offer={});
 if(o.finalScheduleFrozen)return false;
 const date=v72525DispersionDate(p);
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return false;
 let rows=Array.isArray(p.paymentSchedule)?JSON.parse(JSON.stringify(p.paymentSchedule)):[];
 try{
  const candidate=JSON.parse(JSON.stringify(p));
  candidate.application={...(candidate.application||{}),dispersionDate:date,disbursedAt:date,contractSigned:true};
  candidate.paymentSchedule=[];
  if(candidate.offer&&candidate.offer.disbursementSchedulePolicyVersion!==1){
   // Global y ofertas sin política v1: el calendario final nace de la fecha real de depósito.
   delete candidate.offer.contractedSchedule;
  }
  const built=dispersionBuildSchedule(candidate);
  if(Array.isArray(built)&&built.length)rows=JSON.parse(JSON.stringify(built));
 }catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
 if(!rows.length)return false;
 if(o.contractedSchedule&&!o.estimatedSchedule)o.estimatedSchedule=JSON.parse(JSON.stringify(o.contractedSchedule));
 const dueDates=rows.map(r=>v71Date(r.currentDueDate||r.dueDate)).filter(Boolean);
 const base=o.contractedSchedule&&typeof o.contractedSchedule==='object'?o.contractedSchedule:{};
 o.contractedSchedule=Object.assign({},base,{
  version:1,
  startDate:date,
  dueDates:dueDates.length?dueDates:base.dueDates,
  rows,
  frozenAtDispersion:true,
  frozenAt:new Date().toISOString()
 });
 o.finalScheduleFrozen=true;
 const hasPay=(Array.isArray(p.payments)?p.payments:[]).some(m=>m&&!['commission_upfront','reversal'].includes(m.paymentType));
 if(!hasPay)p.paymentSchedule=JSON.parse(JSON.stringify(rows));
 v72525LogSimulatedSend(p,date);
 return true;
}
function v72525WrapEnsureSchedule(){
 if(typeof dispersionEnsureSchedule!=='function'||dispersionEnsureSchedule.__v72525)return;
 const original=dispersionEnsureSchedule;
 dispersionEnsureSchedule=function(p){
  const rows=original.apply(this,arguments);
  try{v72525FreezeFinalSchedule(p);}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
  return rows;
 };
 dispersionEnsureSchedule.__v72525=true;
}
function v72525WrapBuildSchedule(){
 if(typeof dispersionBuildSchedule!=='function'||dispersionBuildSchedule.__v72525)return;
 const original=dispersionBuildSchedule;
 dispersionBuildSchedule=function(p){
  if(v72525IsNewRules(p)&&p.offer&&p.offer.finalScheduleFrozen){
   const existing=Array.isArray(p.paymentSchedule)?p.paymentSchedule:[];
   if(existing.length&&typeof dispersionRetainContractedRows==='function')return dispersionRetainContractedRows(existing);
   const frozen=p.offer.contractedSchedule&&p.offer.contractedSchedule.rows;
   if(Array.isArray(frozen)&&frozen.length)return JSON.parse(JSON.stringify(frozen));
  }
  return original.apply(this,arguments);
 };
 dispersionBuildSchedule.__v72525=true;
}
function v72525WrapDispersionTab(){
 if(typeof renderDispersionTab!=='function'||renderDispersionTab.__v72525)return;
 const original=renderDispersionTab;
 renderDispersionTab=function(p){
  const html=original.apply(this,arguments);
  const banner=v72525ScheduleBannerHtml(p);
  if(!banner||typeof html!=='string')return html;
  const needle='<h5>Tabla de amortización</h5>';
  if(!html.includes(needle)||html.includes('data-v72525-'))return html;
  return html.replace(needle,needle+banner);
 };
 renderDispersionTab.__v72525=true;
}
function v72525Boot(){
 if(globalThis.__pip26StampApprovedDemo){
  v72525StampNewCredit(globalThis.__pip26StampApprovedDemo);
  globalThis.__pip26StampApprovedDemo=null;
 }
 v72525WrapAccrual();
 v72525WrapEnsureSchedule();
 v72525WrapBuildSchedule();
 v72525WrapOfferPreview();
 v72525WrapDispersionTab();
}
v72525Boot();
Object.assign(globalThis,{V72525_NOTE,v72525RulesVersion,v72525IsNewRules,v72525StampNewCredit,v72525FreezeFinalSchedule,v72525EstimatedTableHtml,v72525ScheduleBannerHtml,v72525MoraRaw});
Object.assign(globalThis,{V71_DOCTOR,v71MoraRate,v71MoraLabel,v71MoraQuote,v71AccrueCredit,v71AccrueAll,v71AccrualDate,v71MigrateDoctor,v711Migrate1001,v711Fix1001,v71RenameDoctorIn,v71ProductForgivenessRules,v71ForgivenessGate,v71ForgivenessPending,v71ApplyForgiveness,v71EscalateForgiveness,v71RejectForgiveness,v71CanForgive,v71OpenForgiveness,v71SubmitForgiveness,v71ChooseForgiveness,v71ApproveForgivenessUi,v71RejectForgivenessUi,v71ForgivenessCapCard,v71SaveForgivenessCap,v71ExtensionOptions,v71PortalData,v71WrapProjection,v71OpenExtension});
}
