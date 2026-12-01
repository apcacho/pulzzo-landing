/* PULZZO v72.5.3 · Completa el CRM ya montado en el backoffice (no lo reconstruye).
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
  const [a,b,c,d]=pulzzoAgingBreaks();
  return [
    {id:'current',label:'Al corriente',min:0,max:0},
    {id:'d7',label:'1–'+a,min:1,max:a},
    {id:'d8',label:(a+1)+'–'+b,min:a+1,max:b},
    {id:'d60',label:(b+1)+'–'+c,min:b+1,max:c},
    {id:'d90',label:(c+1)+'–'+d,min:c+1,max:d},
    {id:'d91',label:d+'+',min:d+1,max:Infinity}
  ];
}
function pulzzoAgingId(dpd){
  const n=Number(dpd)||0;
  const spec=pulzzoAgingSpec().find(s=>n>=s.min&&n<=s.max);
  return spec?spec.id:(n<=0?'current':'d91');
}
function pulzzoAgingOptions(){
  return [['all','Todos']].concat(pulzzoAgingSpec().map(s=>[s.id,s.id==='current'?s.label+' (0)':s.label]));
}
function pulzzoAgingOverdueBuckets(){
  return pulzzoAgingSpec().filter(s=>s.min>0).map(s=>({id:s.max===Infinity?'>'+(s.min-1):s.min+'-'+s.max,label:s.max===Infinity?'Más de '+(s.min-1)+' días':s.min+' a '+s.max+' días',min:s.min,max:s.max,count:0,amount:0}));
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
    <p class="insights-muted">Solo registra el contacto; el sistema no envía correos ni WhatsApp. Una promesa aquí no pausa la cobranza ni cambia saldos; el acuerdo formal se registra en Cartera.</p>`;
}

/* ---------- agenda de seguimiento ---------- */
let crmAgendaFilter='proximas';
let crmAgendaOwner='all';
function crmAgendaSources(){
  const items=[],today=crmToday(),patients=typeof db!=='undefined'&&db&&Array.isArray(db.patients)?db.patients:[];
  const notes=(typeof portfolioReadNotes==='function'?portfolioReadNotes().notes:[])||[];
  notes.forEach(n=>{
    if(!n||!n.nextDate)return;
    const p=patients.find(x=>x.id===n.creditId);
    items.push({date:crmIso(n.nextDate),title:n.nextAction||'Siguiente paso de cobranza',text:n.note||'',owner:n.actor||'',patientId:n.creditId,client:p?((p.patient&&p.patient.fullName)||p.name||p.id):n.creditId,amount:0,kind:'siguiente',source:'Cobranza'});
  });
  patients.forEach(p=>{
    const name=(p.patient&&p.patient.fullName)||p.name||p.id;
    (Array.isArray((p.application||{}).carteraAgreements)?p.application.carteraAgreements:[]).forEach(ag=>{
      if(!ag||ag.type==='status'||!ag.compromiseDate)return;
      const live=typeof carteraDeriveAgreement==='function'?carteraDeriveAgreement(p,ag):ag;
      if(live&&(live.status==='cumplido'))return;
      items.push({date:crmIso(ag.compromiseDate),title:'Promesa / acuerdo de pago',text:live&&live.status?String(live.status):'',owner:ag.actor||'',patientId:p.id,client:name,amount:Number(ag.amount)||0,kind:'promesa',source:'Cartera'});
    });
    (Array.isArray(p.timeline)?p.timeline:[]).forEach(ev=>{
      if(!ev||!ev.nextDate)return;
      items.push({date:crmIso(ev.nextDate),title:ev.nextStep||'Siguiente paso',text:ev.comment||ev.text||'',owner:ev.user||ev.actor||'',patientId:p.id,client:name,amount:Number(ev.promiseAmount)||0,kind:ev.promiseDate?'promesa':'siguiente',source:'Bitácora'});
    });
  });
  try{
    const store=typeof window!=='undefined'&&window.PulzzoCRMStore;
    if(store&&typeof store.listTasks==='function'){
      const tasks=store.listTasks({status:'open'})||store.listTasks()||[];
      (Array.isArray(tasks)?tasks:[]).forEach(t=>{
        if(!t||t.status&&t.status!=='open'||!t.dueAt)return;
        items.push({date:crmIso(t.dueAt),title:t.title||'Tarea CRM',text:'',owner:t.createdBy||t.owner||'',patientId:t.contactId||'',client:t.contactName||t.contactId||'CRM',amount:0,kind:'tarea',source:'CRM'});
      });
    }
  }catch(e){}
  return items.map(it=>Object.assign(it,{overdue:it.date&&it.date<today,upcoming:it.date&&it.date>=today})).sort((a,b)=>String(a.date).localeCompare(String(b.date))||a.client.localeCompare(b.client,'es'));
}
function crmAgendaItems(filter,owner){
  filter=filter||crmAgendaFilter;owner=owner==null?crmAgendaOwner:owner;
  let rows=crmAgendaSources();
  if(!crmCan('viewKamPerformance')&&crmCan('crmView')){
    const id=crmActorId(),name=crmActorName();
    rows=rows.filter(it=>!it.owner||it.owner===id||it.owner===name||String(it.owner).indexOf(id)>=0);
  }
  if(filter==='vencidas')rows=rows.filter(it=>it.overdue);
  else if(filter==='proximas')rows=rows.filter(it=>it.upcoming);
  if(owner&&owner!=='all')rows=rows.filter(it=>it.owner===owner);
  return rows;
}
function crmAgendaOwners(items){
  const map=new Map();
  (items||crmAgendaSources()).forEach(it=>{if(it.owner)map.set(it.owner,it.owner);});
  return [...map.keys()].sort((a,b)=>a.localeCompare(b,'es'));
}
function crmAgendaHtml(){
  if(!(crmCan('notes')||crmCan('manageCollections')||crmCan('crmView')||crmCan('viewPortfolio')))return '';
  const all=crmAgendaSources();
  const rows=crmAgendaItems();
  const owners=crmAgendaOwners(all);
  const filters=[['proximas','Próximas'],['vencidas','Vencidas'],['todas','Todas']];
  const empty=rows.length?'':`<p class="insights-muted crm-agenda-empty">${crmAgendaFilter==='vencidas'?'No hay acciones vencidas.':crmAgendaFilter==='proximas'?'No hay acciones próximas.':'No hay acciones de seguimiento.'}</p>`;
  const body=rows.map(it=>`<tr class="${it.overdue?'is-overdue':''}"><td>${crmEsc(crmDMY(it.date)||'Sin fecha')}</td><td>${crmEsc(it.client)}</td><td>${crmEsc(it.title)}${it.text?`<small>${crmEsc(it.text)}</small>`:''}</td><td class="insights-num">${it.amount?crmMoney(it.amount):'—'}</td><td>${crmEsc(crmDisplayUser(it.owner)||'Sin responsable')}</td><td>${it.overdue?'Vencida':'Pendiente'}</td></tr>`).join('');
  return `<section class="dashboard-block insights-block crm-agenda" id="crmAgenda" aria-labelledby="crmAgendaTitle">
    <div class="dashboard-block-head"><div><h3 id="crmAgendaTitle">Agenda de seguimiento</h3><p>Próximas acciones, vencidas y por responsable. Fechas en DD/MM/AAAA (Ciudad de México). El sistema no envía recordatorios.</p></div>
      <div class="insights-actions"><div class="period-tabs" role="tablist" aria-label="Filtro de agenda">${filters.map(([id,label])=>`<button type="button" role="tab" class="period-btn ${crmAgendaFilter===id?'active':''}" aria-selected="${crmAgendaFilter===id}" onclick="crmAgendaSetFilter('${id}')">${label}</button>`).join('')}</div>
      <label class="field crm-agenda-owner"><span>Responsable</span><select onchange="crmAgendaSetOwner(this.value)"><option value="all">Todos</option>${owners.map(o=>`<option value="${crmEsc(o)}" ${crmAgendaOwner===o?'selected':''}>${crmEsc(crmDisplayUser(o))}</option>`).join('')}</select></label></div></div>
    <div class="table-wrap insights-table-wrap">${rows.length?`<table class="table insights-table"><thead><tr><th>Fecha</th><th>Cliente</th><th>Acción</th><th class="insights-num">Monto</th><th>Responsable</th><th>Estado</th></tr></thead><tbody>${body}</tbody></table>`:empty}</div>
  </section>`;
}
function crmAgendaSetFilter(id){crmAgendaFilter=id==='vencidas'?'vencidas':id==='todas'?'todas':'proximas';crmAgendaRefresh();}
function crmAgendaSetOwner(id){crmAgendaOwner=id||'all';crmAgendaRefresh();}
function crmAgendaRefresh(){const el=typeof document!=='undefined'&&document.getElementById('crmAgenda');if(el)el.outerHTML=crmAgendaHtml();}

/* ---------- tablero por KAM ---------- */
function crmKamFacts(p,today){
  const credit=typeof portfolioCredits==='function'?(portfolioCredits().find(c=>c.id===p.id)||null):null;
  const facts=typeof carteraCreditFacts==='function'?carteraCreditFacts(credit||p,today):{dpd:0,amount:0,balance:0};
  const outstanding=credit&&!credit.settled?Number(credit.outstanding||facts.balance||0)||0:0;
  const disbursed=typeof insightsDisbursed==='function'?insightsDisbursed(p):!!(p.application&&p.application.dispersionDate);
  return {dpd:facts.dpd||0,overdue:Number(facts.amount)||0,outstanding,disbursed,settled:!!(credit&&credit.settled)};
}
function crmKamBoardRows(patients,options){
  options=options||{};
  const today=crmToday();
  const snapshot=options.snapshot===undefined?(typeof insightsCrmSnapshot==='function'?insightsCrmSnapshot():null):options.snapshot;
  const roster=options.roster||(typeof insightsKamRoster==='function'?insightsKamRoster():[]);
  const list=patients||(typeof db!=='undefined'&&db&&db.patients)||[];
  const map=new Map();
  const ensure=id=>{
    const name=typeof insightsKamName==='function'?insightsKamName(id,roster):(roster.find(r=>r.id===id)||{}).name||id||'Sin KAM asignado';
    if(!map.has(id||''))map.set(id||'',{id:id||'',label:id?name:'Sin KAM asignado',assigned:0,assignedAmount:0,prospects:0,referred:0,disbursed:0,mora:0,moraAmount:0});
    return map.get(id||'');
  };
  roster.forEach(r=>ensure(r.id));
  list.forEach(p=>{
    const kam=typeof insightsKamOf==='function'?insightsKamOf(p,snapshot):{id:''};
    const row=ensure(kam.id||'');
    row.referred+=1;
    const facts=crmKamFacts(p,today);
    const step=typeof insightsFunnelStep==='function'?insightsFunnelStep(p):'';
    if(!facts.disbursed&&!facts.settled)row.prospects+=1;
    if(facts.disbursed||facts.settled){
      row.disbursed+=1;
      row.assigned+=1;
      row.assignedAmount+=facts.outstanding;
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
function crmKamBoardHtml(patients,options){
  if(!(crmCan('viewKamPerformance')||crmCan('crmView')))return '';
  const rows=crmKamBoardRows(patients,options);
  const empty=rows.length?'':`<tr><td colspan="7" class="chart-empty">Sin cartera asignada en esta vista.</td></tr>`;
  const body=rows.map(r=>`<tr><td><strong>${crmEsc(r.label)}</strong></td><td class="insights-num">${r.assigned}</td><td class="insights-num">${crmMoney(r.assignedAmount)}</td><td class="insights-num">${r.prospects}</td><td class="insights-num">${r.conversion==null?'Sin base':r.conversion.toLocaleString('es-MX',{maximumFractionDigits:1})+'%'}</td><td class="insights-num">${r.mora}</td><td class="insights-num">${crmMoney(r.moraAmount)}</td></tr>`).join('');
  const scope=crmCan('viewKamPerformance')?'Todos los KAM. El KAM solo ve la suya cuando no tiene este permiso.':'Solo tu cartera asignada.';
  return `<section class="dashboard-block insights-block crm-kam-board" id="crmKamBoard" aria-labelledby="crmKamBoardTitle">
    <div class="dashboard-block-head"><div><h3 id="crmKamBoardTitle">Tablero por KAM</h3><p>Cartera asignada, prospectos, conversión a crédito dispersado y mora. ${crmEsc(scope)} Los importes coinciden con Cartera.</p></div></div>
    <div class="table-wrap insights-table-wrap"><table class="table insights-table"><thead><tr><th>KAM</th><th class="insights-num">Créditos asignados</th><th class="insights-num">Saldo de cartera</th><th class="insights-num">Prospectos</th><th class="insights-num">Conversión</th><th class="insights-num">En mora</th><th class="insights-num">Monto en mora</th></tr></thead><tbody>${body||empty}</tbody></table></div>
  </section>`;
}

/* ---------- montaje: envuelve lo que ya existe, no lo reemplaza ---------- */
function crmAttachActivityExtras(patientId){
  const p=(typeof db!=='undefined'&&db.patients||[]).find(x=>x.id===patientId);if(!p||!Array.isArray(p.timeline)||!p.timeline[0])return;
  const ev=p.timeline[0];
  const val=id=>{const n=typeof document!=='undefined'&&document.getElementById(id);return n?String(n.value||'').trim():'';};
  const result=val('insightsActivityResult'),promiseDate=val('insightsActivityPromiseDate'),nextStep=val('insightsActivityNextStep'),nextDate=val('insightsActivityNextDate');
  let promiseAmount=val('insightsActivityPromiseAmount');
  if(promiseAmount){
    const n=typeof insightsParseAmount==='function'?insightsParseAmount(promiseAmount):Number(String(promiseAmount).replace(/[$,\s]/g,''));
    promiseAmount=Number.isFinite(n)?n:0;
  }else promiseAmount=0;
  if(result)ev.result=result;
  if(promiseDate&&/^\d{4}-\d{2}-\d{2}$/.test(promiseDate)){ev.promiseDate=promiseDate;ev.promiseAmount=promiseAmount;}
  if(nextStep)ev.nextStep=nextStep;
  if(nextDate&&/^\d{4}-\d{2}-\d{2}$/.test(nextDate))ev.nextDate=nextDate;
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
        const bucket=map[id]||map.d91;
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
  if(typeof insightsSubmitActivity==='function'){
    const original=insightsSubmitActivity;
    insightsSubmitActivity=function(patientId){
      const ok=original(patientId);
      if(ok!==false)crmAttachActivityExtras(patientId);
      return ok;
    };
  }
  if(typeof insightsRegisterActivity==='function'){
    const original=insightsRegisterActivity;
    insightsRegisterActivity=function(patientId,input){
      const ok=original(patientId,input);
      if(ok!==false&&input){
        const p=(typeof db!=='undefined'&&db.patients||[]).find(x=>x.id===patientId);
        if(p&&p.timeline&&p.timeline[0]){
          const ev=p.timeline[0];
          if(input.result)ev.result=input.result;
          if(input.promiseDate){ev.promiseDate=input.promiseDate;ev.promiseAmount=Number(input.promiseAmount)||0;}
          if(input.nextStep)ev.nextStep=input.nextStep;
          if(input.nextDate)ev.nextDate=input.nextDate;
        }
      }
      return ok;
    };
  }
  if(typeof renderDashboard==='function'){
    const original=renderDashboard;
    renderDashboard=function(){
      const result=original.apply(this,arguments);
      try{
        const host=typeof document!=='undefined'&&document.getElementById('dashboard');
        if(host&&result!==false){
          if(!host.querySelector('#crmAgenda'))host.insertAdjacentHTML('beforeend',crmAgendaHtml());
          const patients=typeof dashboardFilteredPatients==='function'?dashboardFilteredPatients():(typeof db!=='undefined'&&db.patients)||[];
          if(!host.querySelector('#crmKamBoard')&&(crmCan('viewKamPerformance')||crmCan('crmView')))host.insertAdjacentHTML('beforeend',crmKamBoardHtml(patients));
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
    }catch(e){}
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
  agenda:crmAgendaItems,agendaHtml:crmAgendaHtml,agendaSources:crmAgendaSources,
  kamBoard:crmKamBoardRows,kamBoardHtml:crmKamBoardHtml,kamFacts:crmKamFacts,
  displayUser:crmDisplayUser,install:crmInstall
});
const crmExports={pulzzoAgingBreaks,pulzzoAgingSpec,pulzzoAgingId,pulzzoAgingOptions,pulzzoAgingOverdueBuckets,crmFichaTimeline,crmLifecycleEvents,crmAgendaItems,crmAgendaHtml,crmAgendaSetFilter,crmAgendaSetOwner,crmAgendaSources,crmKamBoardRows,crmKamBoardHtml,crmKamFacts,crmDisplayUser,crmInstall,crmActivityFormFields,crmAttachActivityExtras,PulzzoCrmCobranza};
if(typeof globalThis!=='undefined')Object.assign(globalThis,crmExports);
if(typeof window!=='undefined'){window.PulzzoCrmCobranza=PulzzoCrmCobranza;Object.assign(window,crmExports);}
if(typeof document!=='undefined'&&document.readyState)crmInstall();
