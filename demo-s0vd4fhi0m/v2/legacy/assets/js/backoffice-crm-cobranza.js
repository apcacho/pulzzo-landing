/* PULZZO v72.5.6 · Completa el CRM ya montado en el backoffice (no lo reconstruye).
 * Ficha en una sola línea de tiempo, agenda de seguimiento, tramos de atraso
 * configurables, bitácora con resultado y promesa de pago, tablero por KAM.
 * No envía correos ni WhatsApp. No cambia el dinero de créditos existentes.
 */
'use strict';

const CRM_AGING_DEFAULT_BREAKS=[7,30,60,90];
const CRM_PAYMENT_TITLES={
  pago:'Pago registrado',payment:'Pago registrado',normal:'Pago registrado',
  prepago:'Abono a capital',reduce_cuota:'Abono a capital (reducir cuota)',reduce_plazo:'Abono a capital (reducir plazo)',
  liquidacion:'Liquidación',liquidacion_total:'Liquidación',
  extension:'Extensión',restructure:'Reestructura',reestructura:'Reestructura',
  condonacion:'Condonación',forgiveness:'Condonación'
};

function crmEsc(v){return typeof insightsEsc==='function'?insightsEsc(v):String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function crmMoney(v){return typeof insightsMoney==='function'?insightsMoney(v):Number(v||0).toLocaleString('es-MX',{style:'currency',currency:'MXN',minimumFractionDigits:2,maximumFractionDigits:2});}
function crmDMY(v){return typeof insightsDMY==='function'?insightsDMY(v):(function(){const s=String(v||'').slice(0,10);return /^\d{4}-\d{2}-\d{2}$/.test(s)?s.slice(8,10)+'/'+s.slice(5,7)+'/'+s.slice(0,4):'';})();}
function crmIso(v){if(typeof insightsIsoDay==='function')return insightsIsoDay(v);const s=String(v||'');const m=s.match(/^(\d{4}-\d{2}-\d{2})/);return m?m[1]:'';}
function crmToday(){return typeof insightsToday==='function'?insightsToday():(typeof pulzzoBusinessDateMX==='function'?pulzzoBusinessDateMX():new Date().toISOString().slice(0,10));}
/* v72.5.37: solicitudes que ven la agenda y los indicadores; con un filtro global de Resumen activo, solo las que cumplen el filtro (Resumen lo define; sin filtro, todas). */
function crmDashPatients(){try{if(typeof window!=='undefined'&&typeof window.pzResumenPacientes==='function')return window.pzResumenPacientes();}catch(e){}return typeof db!=='undefined'&&db&&Array.isArray(db.patients)?db.patients:[];}
function crmDashFilterOn(){try{return typeof window!=='undefined'&&typeof window.pzResumenFiltroActivo==='function'&&!!window.pzResumenFiltroActivo();}catch(e){return false;}}
function crmStamp(v){return typeof insightsStamp==='function'?insightsStamp(v):(crmDMY(v)||'');}
function crmCan(cap){return typeof can==='function'&&can(cap);}
function crmSession(){return typeof staffCurrentSession==='function'?staffCurrentSession():(typeof session!=='undefined'?session:null);}
function crmActorId(){const s=crmSession();return s&&s.id||'';}
function crmActorName(){const s=crmSession();return (s&&(s.name||s.email))||'';}
function crmDisplayUser(name){const n=String(name||'').trim();if(!n||/^(sistema-demo|system_demo|demo)$/i.test(n))return 'Sistema';return n.replace(/\s*\(demo\)\s*/ig,' ').trim()||'Sistema';}

/* ---------- tramos de atraso (mismos días que el moratorio / carteraCreditFacts) ---------- */
function pulzzoAgingBreaks(){
  const raw=typeof carteraCobranzaRead==='function'?(carteraCobranzaRead().days||{}).agingBreaks:null;
  const arr=Array.isArray(raw)?raw.map(Number):CRM_AGING_DEFAULT_BREAKS.slice();
  if(arr.length===4&&arr.every((n,i)=>Number.isInteger(n)&&n>0&&n<=365&&(i===0||n>arr[i-1])))return arr;
  return CRM_AGING_DEFAULT_BREAKS.slice();
}
function pulzzoAgingSpec(){
  if(typeof PulzzoMoney!=='undefined'&&PulzzoMoney.agingCobranzaSpec)return PulzzoMoney.agingCobranzaSpec(pulzzoAgingBreaks());
  return [
    {id:'current',label:'Al corriente',min:0,max:0},
    {id:'d30',label:'1–30',min:1,max:30,breakdown:(function(){
    const fallback=[7,30,60,90];
    const arr=Array.isArray(pulzzoAgingBreaks())?pulzzoAgingBreaks().map(Number):fallback;
    const ok=arr.length===4&&arr.every((n,i)=>Number.isInteger(n)&&n>0&&n<=365&&(i===0||n>arr[i-1]));
    const source=ok?arr:fallback;
    const cuts=[];
    for(const n of source){if(n>=1&&n<30&&!cuts.includes(n))cuts.push(n);}
    cuts.sort((a,b)=>a-b);
    const pieces=[];let start=1;const ids=['d7','d8','d8b','d8c'];
    for(const cut of cuts){pieces.push({id:ids[pieces.length]||('d8x'+pieces.length),label:start+'–'+cut,min:start,max:cut});start=cut+1;}
    if(start<=30)pieces.push({id:ids[pieces.length]||('d8x'+pieces.length),label:start+'–30',min:start,max:30});
    return pieces;
  })()},
    {id:'d60',label:'31–60',min:31,max:60},
    {id:'d89',label:'61–89',min:61,max:89},
    {id:'d90',label:'90+',min:90,max:Infinity}
  ];
}
function pulzzoAgingId(dpd){
  const n=Number(dpd)||0;
  const spec=pulzzoAgingSpec().find(s=>n>=s.min&&n<=s.max);
  return spec?spec.id:(n<=0?'current':'d90');
}
function pulzzoAgingOptions(){
  if(typeof PulzzoMoney!=='undefined'&&PulzzoMoney.agingFilterOptions)return PulzzoMoney.agingFilterOptions(pulzzoAgingSpec());
  const options=[['all','Todos']];
  for(const s of pulzzoAgingSpec()){
    options.push([s.id,s.id==='current'?s.label+' (0)':s.label]);
    for(const child of s.breakdown||[])options.push([child.id,'· '+child.label]);
  }
  return options;
}
function pulzzoAgingOverdueBuckets(){
  const out=[];
  for(const s of pulzzoAgingSpec().filter(s=>s.min>0)){
    out.push({id:s.max===Infinity?'>'+(s.min-1):s.min+'-'+s.max,label:s.max===Infinity?'Más de '+(s.min-1)+' días':s.min+' a '+s.max+' días',min:s.min,max:s.max,count:0,amount:0,breakdown:[]});
    for(const child of s.breakdown||[])out[out.length-1].breakdown.push({id:child.min+'-'+child.max,label:child.min+' a '+child.max+' días',min:child.min,max:child.max,count:0,amount:0});
  }
  return out;
}

/* ---------- línea de tiempo de la ficha ---------- */
function crmPaymentTitle(pay){
  const t=String(pay&&(pay.paymentType||pay.option||pay.target||'')||'').toLowerCase();
  return CRM_PAYMENT_TITLES[t]||( /condon/i.test(t)?'Condonación':/extens|pr[oó]rroga/i.test(t)?'Extensión':/reestruct/i.test(t)?'Reestructura':'Pago registrado');
}
function crmLifecycleEvents(p){
  const out=[],a=p&&p.application||{},o=p&&p.offer||{};
  const push=(at,title,text,kind)=>{if(!at&&!title)return;out.push({at:at||'',kind:kind||'system',title,text:text||'',user:'Sistema',source:'Expediente',lifecycle:true});};
  const amount=o.approvedAmount||a.approvedAmount||a.requestedAmount||a.amount||0;
  push(p.applicationDate||a.applicationDate||a.createdAt||p.createdAt,'Solicitud','Folio '+(typeof insightsCode==='function'?insightsCode(p):p.id)+(amount?' · '+crmMoney(amount):''));
  if(o.sentAt||a.offerSentAt||a.offerStatus==='enviada'||a.stage==='Oferta enviada')push(o.sentAt||a.offerSentAt||p.applicationDate,'Oferta enviada',amount?crmMoney(amount)+' · '+(a.termMonths||o.termMonths||'')+' meses':'');
  if(a.offerAccepted||a.offerAcceptedAt||['offer_accepted','contract_pending_signature','contract_signed'].includes(a.applicationStatus))push(a.offerAcceptedAt||a.acceptedAt||o.acceptedAt,'Oferta aceptada',amount?crmMoney(amount):'');
  if(a.offerRejected||a.offerRejectedAt)push(a.offerRejectedAt,'Oferta rechazada',a.offerRejectedReason||'');
  if(a.contractSigned||a.signatureStatus==='signed'||a.signedAt||a.contractSignedAt)push(a.signedAt||a.contractSignedAt,'Firma del contrato','');
  const rows=Array.isArray(a.providerDispersions)?a.providerDispersions:[];
  if(rows.length)rows.forEach(r=>{if(!r)return;push(r.dispersionDate||r.date,r.status==='Dispersada'||r.dispersionDate?'Dispersión registrada':'Dispersión',[r.provider,r.amount!=null?crmMoney(r.amount):'',r.reference?'Ref. '+r.reference:''].filter(Boolean).join(' · '));});
  else if(a.dispersionDate||a.disbursedAt)push(a.dispersionDate||a.disbursedAt,'Dispersión registrada',crmMoney(typeof insightsDispersedAmount==='function'?insightsDispersedAmount(p):a.amountToDisperse||0));
  (Array.isArray(p.payments)?p.payments:[]).forEach(pay=>{
    if(!pay||pay.paymentType==='reversal'||pay.reversalOf)return;
    const rec=typeof paymentReconciliationStatus==='function'?paymentReconciliationStatus(pay):(pay.reconciliationStatus==='Conciliado'?'Conciliado':'Registrado');
    const amt=pay.amountReceived!=null?pay.amountReceived:pay.amount;
    push(pay.effectiveDate||pay.date||pay.createdAt,crmPaymentTitle(pay),[amt!=null?crmMoney(amt):'',rec,pay.reference?'Ref. '+pay.reference:''].filter(Boolean).join(' · '));
  });
  (Array.isArray(a.v71ForgivenessRequests)?a.v71ForgivenessRequests:[]).forEach(req=>{
    if(!req)return;
    push(req.appliedAt||req.requestedAt,req.status==='aplicada'||req.status==='applied'?'Condonación aplicada':'Solicitud de condonación',[req.concept,req.amount!=null?crmMoney(req.amount):'',req.reason].filter(Boolean).join(' · '));
  });
  (Array.isArray(a.carteraAgreements)?a.carteraAgreements:[]).forEach(ag=>{
    if(!ag||ag.type==='status')return;
    push(ag.createdAt||ag.agreementDate,'Acuerdo / promesa de pago',[ag.amount!=null?crmMoney(ag.amount):'',ag.compromiseDate?'para el '+crmDMY(ag.compromiseDate):''].filter(Boolean).join(' · '));
  });
  return out;
}
let crmOriginalActivity=null;
function crmMergeTimeline(p,options){
  const base=typeof crmOriginalActivity==='function'?crmOriginalActivity(p,options):[];
  const extra=crmLifecycleEvents(p);
  const key=e=>{
    const day=crmIso(e.at)||String(e.at||'');
    const title=String(e.title||'').toLowerCase().replace(/\s+/g,' ').trim();
    return day+'|'+title;
  };
  const seen=new Set(base.map(key));
  const merged=base.slice();
  extra.forEach(e=>{const k=key(e);if(seen.has(k))return;seen.add(k);merged.push(e);});
  const time=v=>{
    const s=String(v||'');
    if(/^\d{4}-\d{2}-\d{2}T/.test(s))return Date.parse(s)||0;
    const iso=crmIso(s);
    if(iso)return Date.parse(iso+'T12:00:00-06:00')||0;
    return 0;
  };
  return merged.map(x=>Object.assign({},x,{when:x.when||crmStamp(x.at),user:crmDisplayUser(x.user),ts:x.ts||time(x.at)})).sort((a,b)=>b.ts-a.ts);
}
function crmFichaTimeline(p,options){return crmMergeTimeline(p,options);}

function crmActivityFormFields(p){
  const today=crmToday();
  return `<label class="field"><span>Resultado</span><select id="insightsActivityResult"><option value="">Sin resultado</option><option value="contactado">Contactado</option><option value="no_contesto">No contestó</option><option value="promesa">Promesa de pago</option><option value="reagendo">Reagendó</option><option value="no_localizado">No localizado</option></select></label>
    <label class="field"><span>Promesa de pago · fecha</span><input id="insightsActivityPromiseDate" type="date" lang="es-MX" min="${today}"></label>
    <label class="field"><span>Promesa de pago · monto</span><input id="insightsActivityPromiseAmount" inputmode="decimal" placeholder="$0.00"></label>
    <label class="field insights-activity-text"><span>Siguiente paso</span><input id="insightsActivityNextStep" maxlength="200" placeholder="Ej. Llamar para confirmar el pago"></label>
    <label class="field"><span>Fecha del siguiente paso</span><input id="insightsActivityNextDate" type="date" lang="es-MX" min="${today}"></label>
    <p class="insights-muted">Solo registra el contacto; el sistema no envía correos ni WhatsApp. Una promesa de pago crea o reutiliza el acuerdo de Cartera. Cumplida o incumplida se calcula solo con los pagos. No cambia saldos.</p>`;
}

/* ---------- agenda de seguimiento ---------- */
let crmAgendaFilter='proximas';
let crmAgendaOwner='all';
let crmAgendaShowAll=false;
const CRM_AGENDA_PAGE=10;
function crmAgendaSources(){
  const items=[],today=crmToday(),patients=crmDashPatients();
  // v72.5.37.1: con un filtro global de Resumen activo, la agenda es la misma de siempre pero solo con las acciones ligadas a solicitudes que cumplen el filtro
  // (antes las notas de cobranza de otras solicitudes se quedaban y, al no encontrar su solicitud en la lista filtrada, salían con el código en vez del nombre).
  const ids=crmDashFilterOn()?new Set(patients.map(x=>x.id)):null;
  const notes=(typeof portfolioReadNotes==='function'?portfolioReadNotes().notes:[])||[];
  notes.forEach(n=>{
    if(!n||!n.nextDate)return;
    if(ids&&!ids.has(n.creditId))return;
    const p=patients.find(x=>x.id===n.creditId);
    items.push({date:crmIso(n.nextDate),title:n.nextAction||'Siguiente paso de cobranza',text:n.note||'',owner:n.actor||'',patientId:n.creditId,client:p?((p.patient&&p.patient.fullName)||p.name||p.id):n.creditId,amount:0,kind:'siguiente',source:'Cobranza'});
  });
  patients.forEach(p=>{
    const name=(p.patient&&p.patient.fullName)||p.name||p.id;
    const live=typeof carteraDeriveAgreement==='function'?carteraDeriveAgreement(p,today):null;
    if(live&&live.status!=='cumplido'&&live.compromiseDate){
      const label=typeof carteraAgreementLabel==='function'?carteraAgreementLabel(live):(live.status||'');
      items.push({date:crmIso(live.compromiseDate),title:'Promesa / acuerdo de pago',text:label,owner:live.actor||'',patientId:p.id,client:name,amount:Number(live.amount)||0,kind:'promesa',source:'Cartera'});
    }
    (Array.isArray(p.timeline)?p.timeline:[]).forEach(ev=>{
      const date=crmIso(ev&&ev.nextDate)||crmIso(ev&&ev.promiseDate);
      if(!ev||!date)return;
      if(ev.promiseDate&&items.some(it=>it.patientId===p.id&&it.kind==='promesa'&&it.date===crmIso(ev.promiseDate)))return;
      items.push({date,title:ev.promiseDate?'Promesa de pago':(ev.nextStep||'Siguiente paso'),text:ev.comment||ev.text||ev.nextStep||'',owner:ev.user||ev.actor||'',patientId:p.id,client:name,amount:Number(ev.promiseAmount)||0,kind:ev.promiseDate?'promesa':'siguiente',source:'Bitácora'});
    });
  });
  crmListOpenTasks().forEach(t=>{
    const patientId=crmPatientIdForContact(t.contactId)||t.patientId||'';
    if(ids&&!(patientId&&ids.has(patientId)))return;
    items.push({date:crmIso(t.dueAt),title:t.title||'Tarea CRM',text:'',owner:t.createdBy||t.owner||t.assignedTo||'',patientId,contactId:t.contactId||'',client:t.contactName||crmContactName(t.contactId)||t.contactId||'CRM',amount:0,kind:'tarea',source:'CRM'});
  });
  return items.map(it=>Object.assign(it,{overdue:it.date&&it.date<today,upcoming:it.date&&it.date>=today})).sort((a,b)=>String(a.date).localeCompare(String(b.date))||a.client.localeCompare(b.client,'es'));
}
// Responsable: el valor guardado puede ser un id de usuario (kam_ana), un correo (ana.kam@pulzzo.mx), un correo armado con el id
// (kam_ana@pulzzo.mx) o el actor interno del CRM (bo_admin). Se muestra el nombre de la persona cuando se reconoce; si no, el valor.
function crmStaffDirectory(){
  const out=[];
  try{
    const s=(typeof staffAccess!=='undefined'&&staffAccess)||(typeof window!=='undefined'&&window.PulzzoStaffAccess)||null;
    const add=u=>{if(u&&u.id&&!out.some(x=>x.id===String(u.id)))out.push({id:String(u.id),name:String(u.name||''),email:String(u.email||''),roles:Array.isArray(u.roles)?u.roles:[]});};
    if(s&&typeof s.listUsers==='function'&&crmCan('users')){try{(s.listUsers(crmSession())||[]).forEach(add);}catch(_){}}
    if(s&&typeof s.listDemoUsers==='function')(s.listDemoUsers()||[]).forEach(add);
    if(s&&typeof s.listKamRoster==='function')(s.listKamRoster()||[]).forEach(u=>{if(u&&u.id&&!out.some(x=>x.id===String(u.id)))out.push({id:String(u.id),name:String(u.name||''),email:'',roles:Array.isArray(u.roles)?u.roles:['kam']});});
  }catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
  return out;
}
function crmOwnerPerson(owner,dir){
  const o=String(owner||'').trim();
  if(!o)return null;
  dir=dir||crmStaffDirectory();
  const low=o.toLowerCase();
  let hit=dir.find(u=>u.id===o)||dir.find(u=>u.email&&u.email.toLowerCase()===low);
  if(!hit&&low.includes('@'))hit=dir.find(u=>u.id.toLowerCase()===low.split('@')[0]);
  if(!hit&&/^bo_/.test(low)){const role=low.slice(3);hit=dir.find(u=>u.id.toLowerCase()===role)||dir.find(u=>u.roles.includes(role)&&u.id.toLowerCase().startsWith(role));}
  return hit&&hit.name?hit:null;
}
function crmOwnerKey(owner,dir){const u=crmOwnerPerson(owner,dir);return u?'user:'+u.id:String(owner||'').trim();}
function crmOwnerLabel(owner,dir){const u=crmOwnerPerson(owner,dir);return u?u.name:crmDisplayUser(owner);}
function crmAgendaItems(filter,owner){
  filter=filter||crmAgendaFilter;owner=owner==null?crmAgendaOwner:owner;
  let rows=crmAgendaSources();
  if(!crmCan('viewKamPerformance')&&crmCan('crmView')){
    const id=crmActorId(),name=crmActorName();
    rows=rows.filter(it=>crmOwnerMatches(it.owner,id,name));
  }
  if(filter==='vencidas')rows=rows.filter(it=>it.overdue);
  else if(filter==='proximas')rows=rows.filter(it=>it.upcoming);
  if(owner&&owner!=='all'){const dir=crmStaffDirectory();rows=rows.filter(it=>crmOwnerMatches(it.owner,owner,owner)||crmOwnerKey(it.owner,dir)===owner);}
  return rows;
}
function crmAgendaOwners(items){
  const map=new Map(),dir=crmStaffDirectory();
  (items||crmAgendaSources()).forEach(it=>{if(it.owner){const k=crmOwnerKey(it.owner,dir);if(!map.has(k))map.set(k,crmOwnerLabel(it.owner,dir));}});
  return [...map.entries()].map(([key,label])=>({key,label})).sort((a,b)=>a.label.localeCompare(b.label,'es'));
}
function crmAgendaHtml(){
  if(!(crmCan('notes')||crmCan('manageCollections')||crmCan('crmView')||crmCan('viewPortfolio')))return '';
  const scoped=crmAgendaItems('todas','all');
  const rows=crmAgendaItems();
  const owners=crmAgendaOwners(scoped);
  const filters=[['proximas','Próximas'],['vencidas','Vencidas'],['todas','Todas']];
  const empty=rows.length?'':`<div class="pz-empty crm-agenda-empty" role="status">${crmAgendaFilter==='vencidas'?'No hay acciones vencidas.':crmAgendaFilter==='proximas'?'No hay acciones próximas.':'No hay acciones de seguimiento.'}</div>`;
  const dir=crmStaffDirectory();
  const shown=crmAgendaShowAll?rows:rows.slice(0,CRM_AGENDA_PAGE);
  // Expediente: el del paciente; si la tarea es de un prospecto del CRM sin expediente, se abre su ficha en el CRM.
  // v72.5.41: las cuentas sin permiso de CRM (operaciones, riesgo, cartera, proveedores, solo lectura) no ven el botón «Abrir en CRM».
  const openCell=it=>it.patientId?`<button type="button" class="btn btn-sm btn-secondary" onclick="crmAgendaOpen('${crmEsc(it.patientId)}')">Abrir expediente</button>`:(it.contactId?(crmCan('crmView')?`<button type="button" class="btn btn-sm btn-secondary" onclick="crmAgendaOpenContact('${crmEsc(it.contactId)}')">Abrir en CRM</button>`:'<span class="muted">Prospecto del CRM</span>'):'<span class="muted">Sin expediente</span>');
  const body=shown.map(it=>`<tr class="${it.overdue?'is-overdue':''}"><td>${crmEsc(crmDMY(it.date)||'Sin fecha')}</td><td>${crmEsc(it.client)}</td><td>${crmEsc(it.title)}${it.text?`<small>${crmEsc(it.text)}</small>`:''}</td><td class="insights-num">${it.amount?crmMoney(it.amount):'—'}</td><td>${crmEsc(it.owner?crmOwnerLabel(it.owner,dir):'Sin responsable')}</td><td>${it.overdue?'Vencida':'Pendiente'}</td><td>${openCell(it)}</td></tr>`).join('');
  const more=rows.length>CRM_AGENDA_PAGE?`<div class="crm-agenda-more"><span class="muted">Mostrando ${shown.length} de ${rows.length} acciones.</span> <button type="button" class="btn btn-sm btn-secondary" onclick="crmAgendaToggleAll()">${crmAgendaShowAll?'Ver menos':'Ver todas ('+rows.length+')'}</button></div>`:'';
  return `<section class="dashboard-block insights-block crm-agenda" id="crmAgenda" aria-labelledby="crmAgendaTitle">
    <div class="dashboard-block-head"><div><h3 id="crmAgendaTitle">Agenda de seguimiento</h3><p>Próximas acciones, vencidas y por responsable. Un clic abre el expediente. Fechas en DD/MM/AAAA (Ciudad de México). El sistema no envía recordatorios.</p></div>
      <div class="insights-actions"><div class="period-tabs" role="tablist" aria-label="Filtro de agenda">${filters.map(([id,label])=>`<button type="button" role="tab" class="period-btn ${crmAgendaFilter===id?'active':''}" aria-selected="${crmAgendaFilter===id}" onclick="crmAgendaSetFilter('${id}')">${label}</button>`).join('')}</div>
      <label class="field crm-agenda-owner"><span>Responsable</span><select onchange="crmAgendaSetOwner(this.value)"><option value="all">Todos</option>${owners.map(o=>`<option value="${crmEsc(o.key)}" ${crmAgendaOwner===o.key?'selected':''}>${crmEsc(o.label)}</option>`).join('')}</select></label></div></div>
    <div class="table-wrap insights-table-wrap">${rows.length?`<table class="table insights-table"><thead><tr><th>Fecha</th><th>Cliente</th><th>Acción</th><th class="insights-num">Monto</th><th>Responsable</th><th>Estado</th><th>Expediente</th></tr></thead><tbody>${body}</tbody></table>${more}`:empty}</div>
  </section>`;
}
function crmAgendaOpen(id){
  id=String(id||'').trim();
  if(!id)return false;
  try{
    // Igual que los demás «Ver» de Resumen: cambia a Solicitudes de pacientes y abre el expediente (antes se quedaba en la vista actual).
    if(typeof openDashboardRecord==='function')return openDashboardRecord('patient',id)!==false;
    if(typeof openPatientRequestDetail==='function'){if(typeof setView==='function')setView('patients');openPatientRequestDetail(id);return true;}
    if(typeof selectedPatientId!=='undefined')selectedPatientId=id;
    if(typeof setView==='function')setView('patients');
    if(typeof patientRequestMode!=='undefined')patientRequestMode='detail';
    if(typeof patientTab!=='undefined')patientTab='resumen';
    if(typeof renderPatients==='function')renderPatients();
    return true;
  }catch(e){if(typeof toast==='function')toast('No se pudo abrir el expediente.');return false;}
}
function crmOwnerMatches(owner,id,name){
  const o=String(owner||'').trim();
  if(!o)return false;
  const a=String(id||'').trim(),b=String(name||'').trim();
  return (!!a&&o===a)||(!!b&&o===b);
}
function crmPatientIdForContact(contactId){
  if(!contactId)return '';
  const patients=crmDashPatients();
  const hit=patients.find(p=>p&&((p.crmIntake&&p.crmIntake.contactId===contactId)||p.crmContactId===contactId||p.contactId===contactId));
  return hit?hit.id:'';
}
function crmContactName(contactId){
  if(!contactId)return '';
  try{
    const tasks=crmListOpenTasks();
    const hit=tasks.find(t=>t&&t.contactId===contactId&&t.contactName);
    if(hit)return hit.contactName;
  }catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
  try{
    const key=(typeof PulzzoCRMStore!=='undefined'&&PulzzoCRMStore.STORAGE_KEY)||'pulzzo_crm_assisted_demo_v1';
    const raw=typeof localStorage!=='undefined'&&localStorage.getItem(key);
    const state=raw?JSON.parse(raw):null;
    const c=state&&state.contacts&&state.contacts[contactId];
    if(c&&c.name)return c.name;
  }catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
  return '';
}
function crmListOpenTasks(){
  const out=[];
  const take=list=>{(Array.isArray(list)?list:[]).forEach(t=>{if(!t||(t.status&&t.status!=='open')||!t.dueAt)return;out.push(t);});};
  try{
    const app=typeof window!=='undefined'&&(window.crmDemoApp||(window.PulzzoCRMUI&&window.PulzzoCRMUI.app));
    const store=app&&(app.store||(app.state&&app.state.store));
    if(store&&typeof store.listTasks==='function'){take(store.listTasks({status:'open'})||store.listTasks()||[]);if(out.length)return out;}
  }catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
  try{
    const api=typeof window!=='undefined'?window.PulzzoCRMStore:(typeof PulzzoCRMStore!=='undefined'?PulzzoCRMStore:null);
    if(api&&typeof api.createStore==='function'&&typeof localStorage!=='undefined'){
      const sess=crmSession()||{};
      const roles=Array.isArray(sess.roles)?sess.roles:[];
      const role=['admin','kam','leader'].includes(sess.role)?sess.role:(roles.includes('admin')?'admin':roles.includes('leader')?'leader':roles.includes('kam')?'kam':'admin');
      const store=api.createStore({storage:localStorage,actor:{id:crmActorId()||'admin_demo',role},staffAccess:typeof window!=='undefined'?window.PulzzoStaffAccess:undefined,staffSession:sess,isCurrent:()=>true});
      if(store&&typeof store.listTasks==='function')take(store.listTasks({status:'open'})||[]);
      if(out.length)return out;
    }
  }catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
  try{
    const key=(typeof PulzzoCRMStore!=='undefined'&&PulzzoCRMStore.STORAGE_KEY)||'pulzzo_crm_assisted_demo_v1';
    const raw=typeof localStorage!=='undefined'&&localStorage.getItem(key);
    const state=raw?JSON.parse(raw):null;
    const tasks=state&&state.tasks?Object.values(state.tasks):[];
    take(tasks);
  }catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
  return out;
}
function crmAgendaSetFilter(id){crmAgendaFilter=id==='vencidas'?'vencidas':id==='todas'?'todas':'proximas';crmAgendaShowAll=false;crmAgendaRefresh();}
function crmAgendaSetOwner(id){crmAgendaOwner=id||'all';crmAgendaShowAll=false;crmAgendaRefresh();}
function crmAgendaToggleAll(){crmAgendaShowAll=!crmAgendaShowAll;crmAgendaRefresh();}
function crmAgendaOpenContact(contactId){
  contactId=String(contactId||'').trim();
  if(!contactId||typeof location==='undefined')return false;
  // Misma ruta que los avisos del CRM. Si el backoffice está dentro de otra página del mismo sitio, la dirección se cambia en esa página.
  const hash='#crm/patient/contacts/'+encodeURIComponent(contactId);
  let target=location;
  try{if(typeof window!=='undefined'&&window.top&&window.top!==window&&window.top.location&&window.top.location.origin===location.origin)target=window.top.location;}catch(_){target=location;}
  target.hash=hash;
  return true;
}
function crmAgendaRefresh(){const el=typeof document!=='undefined'&&document.getElementById('crmAgenda');if(el)el.outerHTML=crmAgendaHtml();}

/* ---------- tablero por KAM ---------- */
// creditMap (opcional): créditos de Cartera por id, armados una sola vez por tablero (portfolioCredits() arma toda la cartera).
function crmCreditMap(){const m=new Map();try{if(typeof portfolioCredits==='function')(portfolioCredits()||[]).forEach(c=>{if(c&&!m.has(c.id))m.set(c.id,c);});}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}return m;}
function crmKamFacts(p,today,creditMap){
  const credit=creditMap?(creditMap.get(p.id)||null):(typeof portfolioCredits==='function'?(portfolioCredits().find(c=>c.id===p.id)||null):null);
  const facts=typeof carteraCreditFacts==='function'?carteraCreditFacts(credit||p,today):{dpd:0,amount:0,balance:0};
  const outstanding=credit&&!credit.settled?Number(credit.outstanding||facts.balance||0)||0:0;
  const disbursed=typeof insightsDisbursed==='function'?insightsDisbursed(p):!!(p.application&&p.application.dispersionDate);
  // v72.5.30: el crédito castigado sale de la cartera vigente (Cartera total); sigue contando en mora y cobranza.
  const castigado=typeof portfolioIsCastigado==='function'&&!!portfolioIsCastigado(credit||p,today);
  return {dpd:facts.dpd||0,overdue:Number(facts.amount)||0,outstanding,disbursed,settled:!!(credit&&credit.settled),castigado};
}
function crmKamBoardRows(patients,options){
  options=options||{};
  const today=crmToday();
  const snapshot=options.snapshot===undefined?(typeof insightsCrmSnapshot==='function'?insightsCrmSnapshot():null):options.snapshot;
  const roster=options.roster||(typeof insightsKamRoster==='function'?insightsKamRoster():[]);
  const list=patients||crmDashPatients();
  const map=new Map();
  const ensure=id=>{
    const name=typeof insightsKamName==='function'?insightsKamName(id,roster):(roster.find(r=>r.id===id)||{}).name||id||'Sin KAM asignado';
    if(!map.has(id||''))map.set(id||'',{id:id||'',label:id?name:'Sin KAM asignado',assigned:0,assignedAmount:0,prospects:0,referred:0,disbursed:0,mora:0,moraAmount:0});
    return map.get(id||'');
  };
  roster.forEach(r=>ensure(r.id));
  const creditMap=crmCreditMap();
  list.forEach(p=>{
    const kam=typeof insightsKamOf==='function'?insightsKamOf(p,snapshot):{id:''};
    const row=ensure(kam.id||'');
    row.referred+=1;
    const facts=crmKamFacts(p,today,creditMap);
    const step=typeof insightsFunnelStep==='function'?insightsFunnelStep(p):'';
    if(!facts.disbursed&&!facts.settled)row.prospects+=1;
    if(facts.disbursed||facts.settled){
      row.disbursed+=1;
      row.assigned+=1;
      if(!facts.castigado)row.assignedAmount+=facts.outstanding;
      if(facts.dpd>0){row.mora+=1;row.moraAmount+=facts.overdue;}
    }
    void step;
  });
  let rows=[...map.values()].map(r=>Object.assign(r,{
    assignedAmount:Math.round(r.assignedAmount*100)/100,
    moraAmount:Math.round(r.moraAmount*100)/100,
    conversion:r.referred?Math.round(r.disbursed/r.referred*1000)/10:null
  }));
  if(!crmCan('viewKamPerformance')){
    const id=crmActorId();
    rows=rows.filter(r=>r.id===id);
  }
  return rows.sort((a,b)=>(a.id?0:1)-(b.id?0:1)||b.assignedAmount-a.assignedAmount||a.label.localeCompare(b.label,'es'));
}
function crmIndEmpty(text){return `<div class="pz-empty crm-ind-empty" role="status">${crmEsc(text)}</div>`;}
function crmIndTable(head,body){return `<div class="crm-ind-scroll"><table class="table insights-table crm-ind-table"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;}
function crmKamBoardHtml(patients,options){
  if(!(crmCan('viewKamPerformance')||crmCan('crmView')))return '';
  const rows=crmKamBoardRows(patients,options);
  const tot=rows.reduce((a,r)=>({assigned:a.assigned+r.assigned,assignedAmount:a.assignedAmount+r.assignedAmount,prospects:a.prospects+r.prospects,mora:a.mora+r.mora,moraAmount:a.moraAmount+r.moraAmount}),{assigned:0,assignedAmount:0,prospects:0,mora:0,moraAmount:0});
  const summary=rows.length?`<div class="crm-ind-summary" aria-label="Resumen del tablero por KAM">
      <article class="crm-ind-stat"><span>Créditos asignados</span><strong>${tot.assigned}</strong></article>
      <article class="crm-ind-stat"><span>Saldo de cartera</span><strong>${crmMoney(tot.assignedAmount)}</strong></article>
      <article class="crm-ind-stat"><span>En mora</span><strong>${crmMoney(tot.moraAmount)}</strong><small>${tot.mora} crédito${tot.mora===1?'':'s'}</small></article>
      <article class="crm-ind-stat"><span>Prospectos</span><strong>${tot.prospects}</strong></article>
    </div>`:'';
  const body=rows.map(r=>`<tr><td><strong>${crmEsc(r.label)}</strong></td><td class="insights-num">${r.assigned}</td><td class="insights-num">${crmMoney(r.assignedAmount)}</td><td class="insights-num">${r.prospects}</td><td class="insights-num">${r.conversion==null?'Sin base':r.conversion.toLocaleString('es-MX',{maximumFractionDigits:1})+'%'}</td><td class="insights-num">${r.mora}</td><td class="insights-num">${crmMoney(r.moraAmount)}</td></tr>`).join('');
  const scope=crmCan('viewKamPerformance')?'Todos los KAM. El KAM solo ve la suya cuando no tiene este permiso.':'Solo tu cartera asignada.';
  return `<section class="dashboard-block insights-block crm-kam-board" id="crmKamBoard" aria-labelledby="crmKamBoardTitle">
    <div class="dashboard-block-head"><div><h3 id="crmKamBoardTitle">Tablero por KAM</h3><p>Cartera asignada, prospectos, conversión a crédito dispersado y mora. ${crmEsc(scope)} Los importes coinciden con Cartera.${options&&options.alCorte?` Al corte de hoy (${crmEsc(crmDMY(crmToday()))}): toda la cartera, sin el periodo de arriba.`:''}</p></div></div>
    ${summary}${rows.length?crmIndTable('<th>KAM</th><th class="insights-num">Créditos asignados</th><th class="insights-num">Saldo de cartera</th><th class="insights-num">Prospectos</th><th class="insights-num">Conversión</th><th class="insights-num">En mora</th><th class="insights-num">Monto en mora</th>',body):crmIndEmpty('Sin cartera asignada en esta vista.')}
  </section>`;
}

function crmScopePatients(patients){
  patients=Array.isArray(patients)?patients:crmDashPatients();
  if(!crmCan('viewKamPerformance')&&crmCan('crmView')){
    const id=crmActorId(),name=crmActorName(),creditMap=crmCreditMap();
    patients=patients.filter(p=>{
      const facts=typeof crmKamFacts==='function'?crmKamFacts(p,undefined,creditMap):{};
      const owner=facts.id||(p.application&&(p.application.kamId||p.application.assignedKam))||p.assignedKam||'';
      const label=facts.label||(p.application&&p.application.kamName)||'';
      return crmOwnerMatches(owner,id,name)||crmOwnerMatches(label,id,name);
    });
  }
  return patients;
}
function crmCobranzaIndicators(patients,options){
  options=options||{};
  const today=crmToday();
  const inPeriod=typeof options.inPeriod==='function'?options.inPeriod:null;
  patients=crmScopePatients(patients);
  const tramos=pulzzoAgingSpec().map(s=>({id:s.id,label:s.label,min:s.min,max:s.max,count:0,amount:0}));
  let promises=0,kept=0;
  const gestiones=new Map();
  const creditMap=crmCreditMap();
  patients.forEach(p=>{
    const credit=creditMap.get(p.id)||null;
    const facts=typeof carteraCreditFacts==='function'?carteraCreditFacts(credit||p,today):(typeof carteraFactsForPatient==='function'?carteraFactsForPatient(p,today):{dpd:0,amount:0});
    const dpd=Number(facts.dpd)||0;
    const amount=Number(facts.amount)||0;
    const bucket=tramos.find(s=>dpd>=s.min&&dpd<=s.max);
    if(bucket){bucket.count+=1;bucket.amount=typeof roundToCents==='function'?roundToCents(bucket.amount+amount):bucket.amount+amount;}
    const ags=((p.application||{}).carteraAgreements||[]).filter(a=>a&&a.type==='created'&&a.compromiseDate);
    ags.forEach(ag=>{
      promises+=1;
      if(typeof PulzzoBI==='object'&&PulzzoBI&&typeof PulzzoBI.promiseStatus==='function'?PulzzoBI.promiseStatus(p,ag,today)==='cumplido':(typeof carteraAgreementCovered==='function'&&carteraAgreementCovered(p,ag)))kept+=1;
    });
    const kam=typeof crmKamFacts==='function'?crmKamFacts(p,undefined,creditMap):{};
    const owner=kam.id||kam.label||(p.application&&(p.application.kamId||p.application.assignedKam))||'Sin KAM';
    const label=kam.label||owner;
    const acts=(p.timeline||[]).filter(ev=>ev&&(ev.kind==='activity'||ev.channel||ev.result||ev.promiseDate||/nota|llamada|actividad|promesa|acuerdo/i.test(String(ev.action||ev.title||'')))&&(!inPeriod||inPeriod(ev.at||ev.createdAt||ev.date)));
    const cur=gestiones.get(owner)||{id:owner,label,count:0};
    cur.count+=acts.length;
    gestiones.set(owner,cur);
  });
  return {tramos,promises,kept,rate:promises?Math.round(kept/promises*1000)/10:null,gestiones:[...gestiones.values()].sort((a,b)=>b.count-a.count||String(a.label).localeCompare(String(b.label),'es'))};
}
function crmCobranzaIndicatorsHtml(patients,options){
  if(!(crmCan('notes')||crmCan('manageCollections')||crmCan('crmView')||crmCan('viewPortfolio')||crmCan('viewKamPerformance')))return '';
  options=options||{};
  const data=crmCobranzaIndicators(patients,options);
  const overdue=data.tramos.filter(s=>s.min>0);
  const moraCount=overdue.reduce((n,s)=>n+s.count,0);
  const moraAmount=overdue.reduce((n,s)=>n+(Number(s.amount)||0),0);
  const rate=data.rate==null?'Sin promesas':data.rate.toLocaleString('es-MX',{maximumFractionDigits:1})+'%';
  const gestTotal=data.gestiones.reduce((n,g)=>n+g.count,0);
  const tramosZero=data.tramos.every(s=>!s.count&&!(Number(s.amount)>0));
  const overdueZero=overdue.every(s=>!s.count&&!(Number(s.amount)>0));
  const promisesZero=!data.promises;
  const gestZero=!data.gestiones.length||data.gestiones.every(g=>!g.count);
  const current=data.tramos.find(s=>s.min===0);
  const tramoDetail=overdueZero?('Sin casos en atraso'+(current?' · Al corriente: '+current.count:'')):overdue.map(s=>crmEsc(s.label)+': '+s.count).join(' · ')+(current?' · Al corriente: '+current.count:'');
  const tramosBody=data.tramos.map(s=>`<tr><td>${crmEsc(s.label)}</td><td class="insights-num">${s.count}</td><td class="insights-num">${s.amount?crmMoney(s.amount):'—'}</td></tr>`).join('');
  const staffDir=crmStaffDirectory();
  const gest=data.gestiones.map(g=>`<tr><td>${crmEsc(crmOwnerLabel(g.label,staffDir)||g.label)}</td><td class="insights-num">${g.count}</td></tr>`).join('');
  const scope=(crmCan('viewKamPerformance')?'Toda la cartera visible.':'Solo tu cartera asignada.')+(options.inPeriod?' Al corte de hoy ('+crmDMY(crmToday())+'): mora, tramos y promesas. Periodo: gestiones del periodo seleccionado arriba.':'');
  const allQuiet=tramosZero&&gestZero;
  const detail=allQuiet?`<div class="pz-empty crm-ind-empty-state" role="status">Sin casos en atraso, promesas ni gestiones en esta vista.</div>`:(
    (tramosZero?'':`<div class="crm-ind-panel"><h4>Tramo de atraso</h4>${crmIndTable('<th>Tramo de atraso</th><th class="insights-num">Créditos</th><th class="insights-num">Monto en mora</th>',tramosBody)}</div>`)+
    (gestZero?'':`<div class="crm-ind-panel"><h4>Gestiones por KAM</h4>${crmIndTable('<th>KAM</th><th class="insights-num">Gestiones</th>',gest)}</div>`)
  );
  return `<section class="dashboard-block insights-block crm-cobranza-indicators" id="crmCobranzaIndicators" aria-labelledby="crmCobranzaIndicatorsTitle">
    <div class="dashboard-block-head"><div><h3 id="crmCobranzaIndicatorsTitle">Indicadores de cobranza</h3><p>Mora por tramo, promesas cumplidas (solo con pagos) y gestiones por KAM. ${crmEsc(scope)} No cambia saldos.</p></div></div>
    <div class="crm-ind-summary" aria-label="Resumen de cobranza">
      <article class="crm-ind-stat"><span>Total en mora</span><strong>${crmMoney(moraAmount)}</strong><small>${moraCount} crédito${moraCount===1?'':'s'}</small></article>
      <article class="crm-ind-stat"><span>Promesas cumplidas</span><strong>${crmEsc(rate)}</strong><small>${data.kept} / ${data.promises}</small></article>
      <article class="crm-ind-stat"><span>Gestiones del periodo</span><strong>${gestTotal}</strong><small>${gestTotal?data.gestiones.length+' KAM':'Sin gestiones'}</small></article>
      <article class="crm-ind-stat"><span>Casos por tramo</span><strong>${moraCount}</strong><small>${tramoDetail}</small></article>
    </div>
    <div class="crm-ind-detail${allQuiet?' is-empty':''}">${detail}</div>
  </section>`;
}

/* ---------- montaje: envuelve lo que ya existe, no lo reemplaza ---------- */
function crmReadActivityExtras(input){
  input=input||{};
  const val=id=>{const n=typeof document!=='undefined'&&document.getElementById(id);return n?String(n.value||'').trim():'';};
  const rawAmount=input.promiseAmount!=null&&input.promiseAmount!==''?input.promiseAmount:val('insightsActivityPromiseAmount');
  let promiseAmount=0;
  if(rawAmount!==''&&rawAmount!=null){
    const n=typeof insightsParseAmount==='function'?insightsParseAmount(rawAmount):Number(String(rawAmount).replace(/[$,\s]/g,''));
    promiseAmount=Number.isFinite(n)?n:0;
  }
  return {
    result:input.result||val('insightsActivityResult')||'',
    promiseDate:input.promiseDate||val('insightsActivityPromiseDate')||'',
    promiseAmount,
    nextStep:input.nextStep||val('insightsActivityNextStep')||'',
    nextDate:input.nextDate||val('insightsActivityNextDate')||''
  };
}
function crmUpsertPromiseAgreement(p,extras){
  if(!p||!extras||!/^\d{4}-\d{2}-\d{2}$/.test(String(extras.promiseDate||'')))return null;
  const today=crmToday();
  const date=String(extras.promiseDate);
  const live=typeof carteraDeriveAgreement==='function'?carteraDeriveAgreement(p,today):null;
  const app=p.application||(p.application={});
  const list=app.carteraAgreements||(app.carteraAgreements=[]);
  const amount=Number(extras.promiseAmount)>0?Number(extras.promiseAmount):(live&&Number(live.amount)>0?Number(live.amount):0);
  if(live&&live.status!=='cumplido'&&live.id){
    const base=list.find(x=>x&&x.type==='created'&&x.id===live.id)||list.filter(x=>x&&x.type==='created').pop();
    if(base){
      base.compromiseDate=date;
      if(amount>0)base.amount=typeof roundToCents==='function'?roundToCents(amount):amount;
      return base;
    }
  }
  if(!(amount>0))return null;
  const entry={id:'ACU-'+Date.now().toString(36),type:'created',agreementDate:today,compromiseDate:date,amount:typeof roundToCents==='function'?roundToCents(amount):amount,forgiveness:'none',forgivenessAmount:0,installmentId:'',installmentNumber:'',originalDue:'',createdAt:new Date().toISOString(),actor:crmActorName()||crmActorId()||'',source:'bitacora'};
  list.push(entry);
  return entry;
}
function crmAttachActivityExtras(patientId,input){
  const p=(typeof db!=='undefined'&&db.patients||[]).find(x=>x.id===patientId);if(!p||!Array.isArray(p.timeline)||!p.timeline[0])return false;
  const ev=p.timeline[0];
  const extras=crmReadActivityExtras(input);
  if(extras.result)ev.result=extras.result;
  if(extras.promiseDate&&/^\d{4}-\d{2}-\d{2}$/.test(extras.promiseDate)){ev.promiseDate=extras.promiseDate;ev.promiseAmount=extras.promiseAmount;}
  if(extras.nextStep)ev.nextStep=extras.nextStep;
  if(extras.nextDate&&/^\d{4}-\d{2}-\d{2}$/.test(extras.nextDate))ev.nextDate=extras.nextDate;
  if(extras.promiseDate&&/^\d{4}-\d{2}-\d{2}$/.test(extras.promiseDate))crmUpsertPromiseAgreement(p,extras);
  if(typeof persist==='function')persist();
  else if(typeof carteraResave==='function')carteraResave();
  return true;
}
function crmInstall(){
  if(typeof window!=='undefined'&&window.__pulzzoCrmCobranzaInstalled)return false;
  if(typeof window!=='undefined')window.__pulzzoCrmCobranzaInstalled=true;
  if(typeof globalThis!=='undefined')globalThis.__pulzzoCrmCobranzaInstalled=true;
  const pub=(name,fn)=>{if(typeof fn!=='function')return;if(typeof globalThis!=='undefined')globalThis[name]=fn;if(typeof window!=='undefined')window[name]=fn;};
  if(typeof INSIGHTS_CHANNELS==='object'&&INSIGHTS_CHANNELS&&!INSIGHTS_CHANNELS.visit){
    INSIGHTS_CHANNELS.visit='Visita';
    if(typeof INSIGHTS_KIND_LABELS==='object')INSIGHTS_KIND_LABELS.visit='Visita';
  }
  if(typeof portfolioAgingId==='function'){
    portfolioAgingId=function(dpd){return pulzzoAgingId(dpd);};pub('portfolioAgingId',portfolioAgingId);
  }
  if(typeof portfolioAgingOptions==='function'){
    portfolioAgingOptions=function(){return pulzzoAgingOptions();};pub('portfolioAgingOptions',portfolioAgingOptions);
  }
  if(typeof portfolioAgingBuckets==='function'){
    const original=portfolioAgingBuckets;
    portfolioAgingBuckets=function(credits,today){
      const defs=pulzzoAgingSpec().map(s=>({id:s.id,label:s.label,color:s.id==='current'||s.id==='settled'?'#20C7D4':'#DC2626'})).concat([{id:'settled',label:'Liquidado',color:'#20C7D4'}]);
      const map=Object.fromEntries(defs.map(item=>[item.id,Object.assign({},item,{capital:0,count:0})]));
      for(const credit of credits||[]){
        const id=credit.settled?'settled':pulzzoAgingId(typeof portfolioCreditDpd==='function'?portfolioCreditDpd(credit,today):credit.dpd||0);
        const bucket=map[id]||map.d90;
        bucket.count+=1;
        bucket.capital+=credit.settled?0:(typeof dispersionNumber==='function'?dispersionNumber(credit.outstanding,0):Number(credit.outstanding)||0);
      }
      return defs.map(item=>{const bucket=map[item.id];if(typeof roundToCents==='function')bucket.capital=roundToCents(bucket.capital);return bucket;});
    };
    pub('portfolioAgingBuckets',portfolioAgingBuckets);
    void original;
  }
  if(typeof carteraAging==='function'){
    carteraAging=function(credits){
      const buckets=pulzzoAgingOverdueBuckets();
      (credits||[]).filter(credit=>!credit.settled).forEach(credit=>{
        const facts=typeof carteraCreditFacts==='function'?carteraCreditFacts(credit):{dpd:0,amount:0};
        if(!(facts.dpd>0))return;
        const bucket=buckets.find(item=>facts.dpd>=item.min&&facts.dpd<=item.max);
        if(!bucket)return;
        bucket.count+=1;
        bucket.amount=typeof roundToCents==='function'?roundToCents(bucket.amount+facts.amount):bucket.amount+facts.amount;
      });
      return buckets;
    };
    pub('carteraAging',carteraAging);
  }
  if(typeof insightsActivity==='function'&&!crmOriginalActivity){
    crmOriginalActivity=insightsActivity;
    insightsActivity=function(p,options){return crmMergeTimeline(p,options);};pub('insightsActivity',insightsActivity);
  }
  if(typeof insightsActivityHtml==='function'){
    const original=insightsActivityHtml;
    insightsActivityHtml=function(p){
      let html=original(p);
      if(html&&html.indexOf('insightsActivityResult')<0&&html.indexOf('insightsActivityForm')>=0){
        html=html.replace('</button><p class="insights-muted">','</button>'+crmActivityFormFields(p)+'<p class="insights-muted" hidden>');
      }
      html=html.replace(/esta demo no envía correos ni WhatsApp/g,'el sistema no envía correos ni WhatsApp');
      return html;
    };
  }
  if(typeof insightsRegisterActivity==='function'){
    const original=insightsRegisterActivity;
    insightsRegisterActivity=function(patientId,input){
      const extras=crmReadActivityExtras(input);
      const ok=original(patientId,input);
      if(ok!==false)crmAttachActivityExtras(patientId,Object.assign({},input||{},extras));
      return ok;
    };
  }
  if(typeof insightsSubmitActivity==='function'){
    const original=insightsSubmitActivity;
    insightsSubmitActivity=function(patientId){
      return original(patientId);
    };
  }
  // Resumen · Doctores y clínicas: un perfil sin fecha de alta (p. ej. los cargados como ejemplo) quedaba fuera de cualquier periodo.
  // Si no trae fecha propia, cuenta la fecha en que se aprobó o la primera de su historial. Los pacientes no cambian.
  if(typeof dashboardFilteredProviders==='function'&&typeof dashboardEntityDate==='function'&&typeof dashboardDate==='function'&&typeof isWithinDashboardRange==='function'){
    const providerDate=pr=>{
      const own=dashboardEntityDate(pr);if(own)return own;
      const approved=dashboardDate(pr&&pr.onboarding&&pr.onboarding.approvedAt);if(approved)return approved;
      return (Array.isArray(pr&&pr.timeline)?pr.timeline:[]).map(ev=>dashboardDate(ev&&ev.at)).filter(Boolean).sort((a,b)=>a-b)[0]||null;
    };
    dashboardFilteredProviders=function(){return ((typeof db!=='undefined'&&db&&db.providers)||[]).filter(pr=>isWithinDashboardRange(providerDate(pr)));};
    pub('dashboardFilteredProviders',dashboardFilteredProviders);
  }
  if(typeof renderDashboard==='function'){
    const original=renderDashboard;
    renderDashboard=function(){
      const result=original.apply(this,arguments);
      try{
        const host=typeof document!=='undefined'&&document.getElementById('dashboard');
        if(host&&result!==false){
          if(!host.querySelector('#crmAgenda'))host.insertAdjacentHTML('beforeend',crmAgendaHtml());
          // Cobranza y tablero por KAM son de cartera (al corte de hoy, como dicen sus textos y como Cartera): toda la cartera
          // visible, sin el filtro de fechas de solicitud. Solo «Gestiones del periodo» usa el periodo seleccionado.
          const patients=crmDashPatients();
          const inPeriod=typeof isWithinDashboardRange==='function'?(v=>isWithinDashboardRange(v)):null;
          const ind=crmCobranzaIndicatorsHtml(patients,{inPeriod}),indEl=host.querySelector('#crmCobranzaIndicators');
          if(indEl)indEl.outerHTML=ind;else if(ind)host.insertAdjacentHTML('beforeend',ind);
          const kam=crmCan('viewKamPerformance')||crmCan('crmView')?crmKamBoardHtml(patients,{alCorte:true}):'',kamEl=host.querySelector('#crmKamBoard');
          if(kamEl){if(kam)kamEl.outerHTML=kam;else kamEl.remove();}
          else if(kam)host.insertAdjacentHTML('beforeend',kam);
        }
      }catch(e){if(typeof console!=='undefined')console.error(e);}
      return result;
    };
  }
  if(typeof insightsMetricsHtml==='function'){
    const original=insightsMetricsHtml;
    insightsMetricsHtml=function(patients,allPatients,options){
      const html=original(patients,allPatients,options);
      if((options&&options.panel)||(typeof insightsMetricsTab!=='undefined'&&insightsMetricsTab==='kam')){
        return html+crmKamBoardHtml(allPatients||patients,options);
      }
      return html;
    };
  }
  const placeCrmChrome=()=>{
    try{
      const host=typeof document!=='undefined'&&document.getElementById('crm');
      if(!host)return;
      if(!host.querySelector('#crmBackofficeChrome')){
        const chrome=`<div id="crmBackofficeChrome">${crmCan('crmView')||crmCan('viewKamPerformance')?crmKamBoardHtml():''}${crmAgendaHtml()}</div>`;
        host.insertAdjacentHTML('afterbegin',chrome);
      }
    }catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
  };
  if(typeof document!=='undefined'){
    const mount=()=>placeCrmChrome();
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);
    else mount();
    if(typeof window!=='undefined')window.addEventListener('hashchange',mount);
  }
  pub('insightsActivityHtml',insightsActivityHtml);
  pub('insightsSubmitActivity',insightsSubmitActivity);
  pub('insightsRegisterActivity',insightsRegisterActivity);
  pub('insightsMetricsHtml',insightsMetricsHtml);
  pub('renderDashboard',renderDashboard);
  return true;
}

const PulzzoCrmCobranza=Object.freeze({
  agingBreaks:pulzzoAgingBreaks,agingSpec:pulzzoAgingSpec,agingId:pulzzoAgingId,agingOptions:pulzzoAgingOptions,
  timeline:crmFichaTimeline,lifecycle:crmLifecycleEvents,
  agenda:crmAgendaItems,agendaHtml:crmAgendaHtml,agendaSources:crmAgendaSources,agendaOpen:crmAgendaOpen,indicators:crmCobranzaIndicators,
  kamBoard:crmKamBoardRows,kamBoardHtml:crmKamBoardHtml,kamFacts:crmKamFacts,
  displayUser:crmDisplayUser,install:crmInstall
});
const crmExports={pulzzoAgingBreaks,pulzzoAgingSpec,pulzzoAgingId,pulzzoAgingOptions,pulzzoAgingOverdueBuckets,crmFichaTimeline,crmLifecycleEvents,crmAgendaItems,crmAgendaHtml,crmAgendaSetFilter,crmAgendaSetOwner,crmAgendaSources,crmAgendaOpen,crmKamBoardRows,crmKamBoardHtml,crmKamFacts,crmCobranzaIndicators,crmCobranzaIndicatorsHtml,crmDisplayUser,crmInstall,crmActivityFormFields,crmAttachActivityExtras,crmReadActivityExtras,crmUpsertPromiseAgreement,crmListOpenTasks,PulzzoCrmCobranza};
if(typeof globalThis!=='undefined')Object.assign(globalThis,crmExports);
if(typeof window!=='undefined'){window.PulzzoCrmCobranza=PulzzoCrmCobranza;Object.assign(window,crmExports);}
if(typeof document!=='undefined'&&document.readyState)crmInstall();
