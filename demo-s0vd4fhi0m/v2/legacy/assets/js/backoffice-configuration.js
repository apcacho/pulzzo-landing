/* Versioned demo configuration. One append-only storage envelope; never rewrites credit data. */
const CONFIG_STORAGE_KEY='pulzzo_backoffice_configuration_v1';
const CONFIG_BASE=Object.freeze({extension15Rate:.03,extension15Minimum:300,extension30Rate:.05,extension30Minimum:500,extensionMonthlyDays:Object.freeze([15,30]),extensionBiweeklyDays:Object.freeze([15]),prepayWaitMonths:3,defaultInterestCalculationBase:'global',interestRateType:'equivalente',defaultAnnualInsolutoRate:.5,defaultAnnualGlobalRate:.28,openingFeeRate:.05,openingFeeMode:'upfront',defaultPaymentFrequency:'monthly',ivaEnabled:true,ivaRate:.16,ivaInterestEnabled:true,ivaMoratoryEnabled:true,moratoryRateMultiplier:2,settlementWaitMonths:3,preventiveExtensionMax:3,preventiveFeeInsolutoRate:.02,preventiveFeeGlobalRate:.03,preventiveExtensionModality:'COLA_FINAL',restructureCommissionARate:.03,restructureCommissionBRate:.02,globalReduceCuotaRecalcInterest:true,globalFirstShortCuota:'dias_reales',defaultExtensionModality:'COLA_FINAL',restructureWaitMonths:3,gerenteCondonacionDesdeInicio:true,gerenteCondonacionTope:2000,gerenteCondonacionTopeIncluyeIva:true,kamPuedeCondonar:false,globalFirstLongCuota:'dias_reales',globalSettlementInterestOnOutstanding:true,insolutoLastCuotaBelow:.8,insolutoLastCuotaAbove:.05,fundingCostAnnualRate:.12,reserveCurrentRate:.02,reserveD30Rate:.1,reserveD60Rate:.45,reserveD89Rate:.65,reserveD90Rate:1});
// v72.5.29: costo de fondeo y % de reserva por rango. Solo los leen los indicadores (backoffice-bi-v72529.js); ninguna cuota, tasa ni monto de crédito los usa.
const CONFIG_INDICATOR_KEYS=Object.freeze(['fundingCostAnnualRate','reserveCurrentRate','reserveD30Rate','reserveD60Rate','reserveD89Rate','reserveD90Rate']);
// v72.5.0 (PZ-038..PZ-045): créditos ya existentes o creados antes del 30/11/2026 conservan estos valores; los nuevos usan CONFIG_BASE.
const CONFIG_PRODUCT_RULES_SINCE='2026-11-30';
const CONFIG_LEGACY_DEFAULTS=Object.freeze({settlementWaitMonths:6,globalReduceCuotaRecalcInterest:false,globalFirstShortCuota:'periodo_completo',defaultExtensionModality:'CORTA',globalFirstLongCuota:'periodo_completo',globalSettlementInterestOnOutstanding:false,insolutoLastCuotaBelow:null,insolutoLastCuotaAbove:null});
const CONFIG_PRODUCT_RULE_KEYS=Object.freeze(['globalReduceCuotaRecalcInterest','globalFirstShortCuota','globalFirstLongCuota','globalSettlementInterestOnOutstanding','defaultExtensionModality','settlementWaitMonths','restructureWaitMonths','gerenteCondonacionDesdeInicio','gerenteCondonacionTope','gerenteCondonacionTopeIncluyeIva','kamPuedeCondonar','moratoryRateMultiplier','insolutoLastCuotaBelow','insolutoLastCuotaAbove']);

// v72.5.4 (PZ-075): un número de configuración se escribe en claro; se rechazan vacío, 1e3, 0x, Infinity, negativos no permitidos y porcentajes escritos como 0.28.
function configParseNumber(raw,options){
 const opts=options&&typeof options==='object'?options:{};
 const label=opts.label||'este campo';
 const text=String(raw??'').trim();
 if(!text)throw Error('Completa '+label+'.');
 if(/[eE]|0x|Infinity|NaN/i.test(text))throw Error('Escribe '+label+' con números, sin notación científica (por ejemplo, no uses 1e3).');
 const compact=text.replace(/\s+/g,'').replace(/^\$/,'').replace(/,/g,'');
 if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(compact))throw Error('Escribe un número válido en '+label+'.');
 const n=Number(compact);
 if(!Number.isFinite(n))throw Error('Escribe un número válido en '+label+'.');
 if(opts.integer&&!Number.isInteger(n))throw Error(label.charAt(0).toUpperCase()+label.slice(1)+' debe ser un número entero.');
 if(opts.min!=null&&n<opts.min)throw Error(label.charAt(0).toUpperCase()+label.slice(1)+' no puede ser menor que '+opts.min+'.');
 if(opts.max!=null&&n>opts.max)throw Error(label.charAt(0).toUpperCase()+label.slice(1)+' no puede ser mayor que '+opts.max+'.');
 if(opts.percent){
  if(n<0||n>100)throw Error('Escribe '+label+' en porcentaje, de 0 a 100 (por ejemplo 28, no 0.28).');
  // 0.28 se toma como typo (debía ser 28). Un porcentaje legítimo muy chico (0.00001) sí se admite.
  if(n>0&&n<1&&!/\.\d{3,}/.test(compact))throw Error('Escribe '+label+' en porcentaje (por ejemplo 28), no como decimal (0.28).');
 }
 return n;
}

function configHasProductStamp(p){return !!(p&&(p.productRulesStamp||(p.application&&p.application.productRulesStamp)||(p.offer&&p.offer.productRulesStamp)));}
function configUsesNewProductDefaults(p,date){
 if(configHasProductStamp(p))return true;
 if(p&&typeof db!=='undefined'&&(db.patients||[]).some(x=>x===p||(p.id&&x.id===p.id)))return false;
 return configValidDate(date)&&date>=CONFIG_PRODUCT_RULES_SINCE;
}
function configStartingRules(p,effectiveDate){
 const rules={...CONFIG_BASE,extensionMonthlyDays:[...CONFIG_BASE.extensionMonthlyDays],extensionBiweeklyDays:[...CONFIG_BASE.extensionBiweeklyDays],versionId:'config-base'};
 if(!configUsesNewProductDefaults(p,effectiveDate))Object.assign(rules,CONFIG_LEGACY_DEFAULTS);
 return rules;
}
function configStampProductRules(p,date){
 if(!p||configHasProductStamp(p))return p;
 const signed=p.contract&&p.contract.signedAt||p.application&&(p.application.signedAt||p.application.contractSignedAt||p.application.dispersionDate||p.application.disbursedAt);
 const hasSchedule=Array.isArray(p.paymentSchedule)&&p.paymentSchedule.length;
 const hasPayments=Array.isArray(p.payments)&&p.payments.length;
 if(signed||hasSchedule||hasPayments)return p;
 let when=date;
 if(!configValidDate(when)){try{when=today();}catch(e){when=CONFIG_PRODUCT_RULES_SINCE;}}
 if(!configValidDate(when)||when<CONFIG_PRODUCT_RULES_SINCE)return p;
 const stamp={at:when,versionId:'config-base'};
 try{stamp.versionId=configResolveRules(null,when).versionId||'config-base';}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
 const a=p.application||(p.application={});
 const o=p.offer||(p.offer={});
 a.productRulesStamp=stamp;o.productRulesStamp=stamp;
 return p;
}
let configTab='product',configFormRevision=0,configPreviewToken='',configVersionOpen=false;
function configEscape(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function configCreditId(p){return String(p?.id||'');}
function configCreditIds(){return [...new Set((db.patients||[]).map(configCreditId).filter(Boolean))].sort();}
function configValidDate(v){return typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v+'T12:00:00Z'))&&new Date(v+'T12:00:00Z').toISOString().slice(0,10)===v;}
function configValidatePatch(patch){
 if(!patch||typeof patch!=='object'||Array.isArray(patch)||!Object.keys(patch).length)throw Error('Indica al menos una regla.');
 for(const [key,value] of Object.entries(patch)){
  if(!Object.prototype.hasOwnProperty.call(CONFIG_BASE,key))throw Error('Regla no soportada: '+key);
  if(key==='defaultInterestCalculationBase'){if(!['global','outstanding_balance'].includes(value))throw Error('Selecciona global o saldo insoluto.');}
  else if(key==='interestRateType'){if(!['nominal','equivalente'].includes(value))throw Error('Selecciona tasa nominal o equivalente.');}
  // v72.4.6 (PZ-035): tasa anual de nuevas ofertas por modalidad; mayor que 0% y hasta 100%.
  else if(key==='defaultAnnualInsolutoRate'||key==='defaultAnnualGlobalRate'){if(typeof value!=='number'||!Number.isFinite(value)||value<=0||value>1)throw Error('La tasa anual debe ser mayor que 0% y hasta 100%.');}
  else if(key==='openingFeeMode'){if(!['upfront','financed'].includes(value))throw Error('Selecciona comisión anticipada o financiada.');}
  else if(key==='defaultPaymentFrequency'){if(!['monthly','biweekly'].includes(value))throw Error('Selecciona frecuencia mensual o quincenal.');}
  else if(key==='preventiveExtensionModality'){if(!['COLA_FINAL','PRORRATEADO','CORTA'].includes(value))throw Error('Selecciona una modalidad válida.');}
  else if(key==='ivaEnabled'){if(typeof value!=='boolean')throw Error('Indica si el IVA de cartera está activo.');}
  else if(key==='ivaInterestEnabled'||key==='ivaMoratoryEnabled'){if(typeof value!=='boolean')throw Error(key==='ivaInterestEnabled'?'Indica si se cobra IVA en intereses ordinarios.':'Indica si se cobra IVA en moratorios.');}
  // v72.5.27.4: tolerancia de la última cuota Insoluto, en pesos, de $0.00 a $5.00, con dos decimales.
  else if(key==='insolutoLastCuotaBelow'||key==='insolutoLastCuotaAbove'){if(typeof value!=='number'||!Number.isFinite(value)||value<0||value>5||Math.abs(Math.round(value*100)-value*100)>1e-6)throw Error('La tolerancia debe ser un monto de $0.00 a $5.00, con máximo dos decimales.');}
  else if(key==='moratoryRateMultiplier'){if(typeof value!=='number'||!Number.isFinite(value)||value<=0||value>10)throw Error('El moratorio debe ser entre 0 y 10 veces la tasa ordinaria.');}
  else if(key==='settlementWaitMonths'||key==='prepayWaitMonths'){if(!Number.isInteger(value)||value<0||value>120)throw Error('Los meses mínimos deben ser un entero entre 0 y 120.');}
  else if(key==='preventiveExtensionMax'){if(!Number.isInteger(value)||value<1||value>12)throw Error('El máximo de extensiones debe ser un entero entre 1 y 12.');}
  else if(key.endsWith('Days')){const allowed=CONFIG_BASE[key];if(!Array.isArray(value)||value.some(x=>!allowed.includes(x))||new Set(value).size!==value.length)throw Error('Solo puedes desactivar plazos existentes; no agregar días.');}
  else if(key==='globalReduceCuotaRecalcInterest'||key==='globalSettlementInterestOnOutstanding'||key==='gerenteCondonacionDesdeInicio'||key==='gerenteCondonacionTopeIncluyeIva'||key==='kamPuedeCondonar'){if(typeof value!=='boolean')throw Error('Indica sí o no.');}
  else if(key==='globalFirstShortCuota'||key==='globalFirstLongCuota'){if(!['dias_reales','periodo_completo'].includes(value))throw Error('Selecciona días reales o periodo completo.');}
  else if(key==='defaultExtensionModality'){if(!['COLA_FINAL','CORTA'].includes(value))throw Error('Selecciona Al final o Corta.');}
  else if(key==='restructureWaitMonths'){if(!Number.isInteger(value)||value<0||value>120)throw Error('Los meses mínimos deben ser un entero entre 0 y 120.');}
  else if(key==='gerenteCondonacionTope'){if(typeof value!=='number'||!Number.isFinite(value)||value<0||value>1e9)throw Error('El tope de condonación debe ser un monto válido en MXN.');}
  else if(typeof value!=='number'||!Number.isFinite(value)||value<0||(key.endsWith('Rate')&&value>1)||(key==='prepayWaitMonths'&&!Number.isInteger(value)))throw Error('Valor inválido para '+key+'.');
 }
 return patch;
}
function configRead(){
 let raw;try{raw=localStorage.getItem(CONFIG_STORAGE_KEY);}catch(e){throw Error('No se puede leer la configuración local. Operación bloqueada.');}
 if(!raw)return {revision:0,versions:[]};
 try{const s=JSON.parse(raw);if(s.schema!==1||!Number.isInteger(s.revision)||!Array.isArray(s.versions)||s.revision!==s.versions.length)throw Error();
 s.versions.forEach((v,i)=>{if(v.id!=='config-v'+(i+1)||!configValidDate(v.effectiveDate)||!['newonly','existing_new','selected'].includes(v.scope)||!Array.isArray(v.excludedIds)||!Array.isArray(v.selectedIds))throw Error();configValidatePatch(v.patch);});return s;
 }catch(e){throw Error('Configuración local dañada o incompatible. No se aplicarán cambios; requiere revisión.');}
}
function configVersionApplies(v,p,date){const id=configCreditId(p);return v.effectiveDate<=date&&(v.scope==='existing_new'||(v.scope==='newonly'&&!v.excludedIds.includes(id))||(v.scope==='selected'&&v.selectedIds.includes(id)));}
// v72.5.27.1: el interruptor y la tasa de IVA solo aplican a créditos nuevos. Un crédito que ya existía
// cuando se guardó una versión con alcance «existentes y nuevos» o «seleccionados» conserva su IVA.
// v72.5.27.2: también los interruptores «IVA en intereses ordinarios» y «IVA en moratorios».
const CONFIG_IVA_KEYS_5271=['ivaEnabled','ivaRate','ivaInterestEnabled','ivaMoratoryEnabled'];
function configIvaPatchForCredit(v,p){
 const patch=v&&v.patch||{};
 if(!p||!configCreditId(p))return patch;
 if(!CONFIG_IVA_KEYS_5271.some(k=>Object.prototype.hasOwnProperty.call(patch,k)))return patch;
 // Crédito nuevo marcado v72.5.27: recibe el IVA de la versión; su snapshot (tomado al alta) manda después.
 if(typeof PulzzoMoney!=='undefined'&&PulzzoMoney.pulzzoIsIva527&&PulzzoMoney.pulzzoIsIva527(p))return patch;
 // Crédito sin marcar (existente): nunca recibe el IVA de una versión con alcance «existentes y nuevos»
 // o «seleccionados». Las versiones «solo créditos nuevos» siguen la regla de exclusión de siempre.
 if(v.scope==='existing_new'||v.scope==='selected'){
  const out={...patch};CONFIG_IVA_KEYS_5271.forEach(k=>{delete out[k];});
  return out;
 }
 return patch;
}
function configResolveRules(p,effectiveDate=today()){
 if(!configValidDate(effectiveDate))throw Error('Fecha de consulta inválida.');
 const rules=configStartingRules(p,effectiveDate);
 const versions=configRead().versions.filter(v=>configVersionApplies(v,p,effectiveDate)).sort((a,b)=>a.effectiveDate.localeCompare(b.effectiveDate)||Number(a.id.slice(8))-Number(b.id.slice(8)));
 versions.forEach(v=>Object.assign(rules,configIvaPatchForCredit(v,p),{versionId:v.id}));
 const ivaLater=configRead().versions.filter(v=>v.effectiveDate<=effectiveDate&&!versions.includes(v)&&(v.scope==='existing_new'||v.scope==='selected')).sort((a,b)=>a.effectiveDate.localeCompare(b.effectiveDate)||Number(a.id.slice(8))-Number(b.id.slice(8)));
 ivaLater.forEach(v=>{const patch=configIvaPatchForCredit(v,p);const only={};CONFIG_IVA_KEYS_5271.forEach(k=>{if(Object.prototype.hasOwnProperty.call(patch,k))only[k]=patch[k];});Object.assign(rules,only);});
 rules.extensionMonthlyDays=Object.freeze([...rules.extensionMonthlyDays]);rules.extensionBiweeklyDays=Object.freeze([...rules.extensionBiweeklyDays]);return Object.freeze(rules);
}
function configNormalizeChange(input){
 if(!input||!['newonly','existing_new','selected'].includes(input.scope))throw Error('Selecciona un alcance válido.');
 if(!configValidDate(input.effectiveDate)||input.effectiveDate<today())throw Error('La vigencia debe ser hoy o futura; no se permiten cambios retroactivos.');
 const patch=JSON.parse(JSON.stringify(configValidatePatch(input.patch))),ids=configCreditIds();
 if(['defaultInterestCalculationBase','interestRateType','defaultAnnualInsolutoRate','defaultAnnualGlobalRate','openingFeeRate','openingFeeMode','defaultPaymentFrequency','globalReduceCuotaRecalcInterest','globalFirstShortCuota','globalFirstLongCuota','globalSettlementInterestOnOutstanding','defaultExtensionModality','restructureWaitMonths','gerenteCondonacionDesdeInicio','gerenteCondonacionTope','gerenteCondonacionTopeIncluyeIva','kamPuedeCondonar','insolutoLastCuotaBelow','insolutoLastCuotaAbove',...CONFIG_INDICATOR_KEYS].some(key=>key in patch)&&input.scope!=='newonly')throw Error('Los valores predeterminados de producto y comisión solo aplican a créditos nuevos; se conserva la selección de cada crédito.');
 const selectedIds=[...new Set(input.selectedIds||[])].map(String).sort();
 if(input.scope==='selected'&&(!selectedIds.length||selectedIds.some(id=>!ids.includes(id))))throw Error('Selecciona créditos existentes válidos.');
 if(input.scope!=='newonly'&&(!input.authorized||!String(input.authorizationReference||'').trim()))throw Error('Confirma la autorización contractual y agrega su referencia para créditos existentes.');
 return {patch,scope:input.scope,effectiveDate:input.effectiveDate,selectedIds:input.scope==='selected'?selectedIds:[],excludedIds:input.scope==='newonly'?ids:[],authorizationReference:input.scope==='newonly'?'':String(input.authorizationReference).trim(),authorizationConfirmed:input.scope!=='newonly'};
}
function configPreviewChange(input){
 const change=configNormalizeChange(input),state=configRead(),ids=configCreditIds();
 const impacted=change.scope==='newonly'?[]:change.scope==='selected'?change.selectedIds:ids;
 const beforeRules=impacted.map(id=>({creditId:id,rules:configResolveRules(db.patients.find(p=>configCreditId(p)===id),change.effectiveDate)}));
 const simulations=impacted.map(id=>{const p=db.patients.find(p=>configCreditId(p)===id),before=configResolveRules(p,change.effectiveDate),after={...before,...change.patch};return {id,beforeFee:Math.max(before.extension15Minimum,10000*before.extension15Rate),afterFee:Math.max(after.extension15Minimum,10000*after.extension15Rate),before30Fee:Math.max(before.extension30Minimum,10000*before.extension30Rate),after30Fee:Math.max(after.extension30Minimum,10000*after.extension30Rate)};});
 return {change,revision:state.revision,impactedIds:impacted,beforeRules,simulations,token:JSON.stringify({revision:state.revision,change,ids,beforeRules}),futureExample:{...configResolveRules(null,change.effectiveDate),...change.patch}};
}
// v72.4.6 (PZ-035): el historial guarda el valor anterior (para créditos nuevos a la fecha de vigencia) de cada regla cambiada.
function configPreviousValues(change){const before=configResolveRules(null,change.effectiveDate);return JSON.parse(JSON.stringify(Object.fromEntries(Object.keys(change.patch||{}).map(key=>[key,before[key]]))));}
function configSaveChange(input,expectedRevision,previewToken){
 if(!can('settings'))return {ok:false,error:'Solo el administrador puede editar configuración.'};
 try{const preview=configPreviewChange(input),state=configRead();
 if(expectedRevision!==state.revision||previewToken!==preview.token)throw Error('El formulario o los créditos cambiaron. Actualiza y vuelve a previsualizar.');
 const original=localStorage.getItem(CONFIG_STORAGE_KEY),version={...preview.change,affectedIds:[...preview.impactedIds],beforeRules:JSON.parse(JSON.stringify(preview.beforeRules)),previousValues:configPreviousValues(preview.change),id:'config-v'+(state.revision+1),createdAt:new Date().toISOString(),actorId:session.id,createdBy:session.email||session.name||'Administrador',previousVersion:state.revision?'config-v'+state.revision:'config-base'};
 const next={schema:1,revision:state.revision+1,versions:[...state.versions,version]};
 if(localStorage.getItem(CONFIG_STORAGE_KEY)!==original)throw Error('Otro formulario cambió la configuración. Vuelve a cargar.');
 localStorage.setItem(CONFIG_STORAGE_KEY,JSON.stringify(next));
 if(localStorage.getItem(CONFIG_STORAGE_KEY)!==JSON.stringify(next))throw Error('No se pudo verificar el guardado. Recarga antes de continuar.');
 configPreviewToken='';return {ok:true,versionId:version.id};
 }catch(e){return {ok:false,error:e.message||'No se pudo guardar en este navegador.'};}
}
/* Display-only helpers: the versioned rules above continue to use fractional rates. */
const CONFIG_LABELS={interestRateType:'Tipo de tasa ordinaria',defaultAnnualInsolutoRate:'Tasa anual · Saldos insolutos',defaultAnnualGlobalRate:'Tasa anual · Global',extension15Rate:'Comisión a 15 días',extension15Minimum:'Comisión mínima a 15 días',extension30Rate:'Comisión a 30 días',extension30Minimum:'Comisión mínima a 30 días',extensionMonthlyDays:'Plazos para pagos mensuales',extensionBiweeklyDays:'Plazos para pagos quincenales',prepayWaitMonths:'Meses mínimos para abonar a capital',settlementWaitMonths:'Meses mínimos para liquidar',ivaInterestEnabled:'IVA en intereses ordinarios',ivaMoratoryEnabled:'IVA en moratorios',moratoryRateMultiplier:'Tasa moratoria (veces la ordinaria)',defaultInterestCalculationBase:'Cálculo de interés',openingFeeRate:'Comisión de apertura',openingFeeMode:'Forma de cobrar la apertura',defaultPaymentFrequency:'Frecuencia de pago',ivaEnabled:'IVA de cartera',ivaRate:'Porcentaje de IVA (comisiones siempre; intereses y moratorios según interruptor)',preventiveExtensionMax:'Máximo de extensiones preventivas',preventiveFeeInsolutoRate:'Comisión de extensión sobre insoluto',preventiveFeeGlobalRate:'Comisión de extensión sobre cuota',preventiveExtensionModality:'Modalidad de extensión',restructureCommissionARate:'Comisión de reestructura A (apagada)',restructureCommissionBRate:'Comisión de reestructura B (aprobada)',globalReduceCuotaRecalcInterest:'Reducir cuota en Global: recalcular interés',globalFirstShortCuota:'Primera cuota corta en Global',globalFirstLongCuota:'Primera cuota larga en Global',globalSettlementInterestOnOutstanding:'Liquidación y reestructura Global sobre el saldo',defaultExtensionModality:'Extensión predeterminada',restructureWaitMonths:'Meses mínimos para reestructurar',gerenteCondonacionDesdeInicio:'El gerente condona desde el inicio',gerenteCondonacionTope:'Tope de condonación del gerente',gerenteCondonacionTopeIncluyeIva:'El tope incluye moratorio e IVA',kamPuedeCondonar:'Un KAM puede condonar',insolutoLastCuotaBelow:'Última cuota Insoluto: puede quedar abajo hasta',insolutoLastCuotaAbove:'Última cuota Insoluto: puede quedar arriba hasta',fundingCostAnnualRate:'Costo de fondeo (tasa anual, solo indicadores)',reserveCurrentRate:'Reserva al corriente (solo indicadores)',reserveD30Rate:'Reserva 1–30 días (solo indicadores)',reserveD60Rate:'Reserva 31–60 días (solo indicadores)',reserveD89Rate:'Reserva 61–89 días (solo indicadores)',reserveD90Rate:'Reserva 90+ días (solo indicadores)'};
function configShiftDecimal(value,places){
 // Move the decimal in text so an unchanged high-precision rate round-trips exactly.
 const match=String(value).trim().match(/^([+-]?)(\d+(?:\.\d*)?|\.\d+)(?:e([+-]?\d+))?$/i);
 if(!match||!Number.isFinite(Number(value)))return 'NaN';
 const parts=match[2].split('.'),digits=parts.join(''),point=parts[0].length+Number(match[3]||0)+places;
 if(Math.abs(point)>400)return String(Number(value)*Math.pow(10,places));
 const moved=point<=0?'0.'+'0'.repeat(-point)+digits:point>=digits.length?digits+'0'.repeat(point-digits.length):digits.slice(0,point)+'.'+digits.slice(point);
 const normalized=moved.replace(/^0+(?=\d)/,'').replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'');
 return (match[1]==='-'&&Number(normalized)!==0?'-':'')+normalized;
}
function configMoney(value){return '$'+Number(value).toLocaleString('es-MX',{minimumFractionDigits:2,maximumFractionDigits:2})+' MXN';}
function configDisplayValue(key,value){
 // v71.1: la opción A de reestructura está apagada; la aprobada es la B.
 if(key==='restructureCommissionARate')return configShiftDecimal(value,2)+'% · Apagada (inactiva)';
 if(key==='restructureCommissionBRate')return configShiftDecimal(value,2)+'% · Activa (opción aprobada)';
 if(key.endsWith('Rate'))return configShiftDecimal(value,2)+'%';
 if(key.endsWith('Minimum'))return configMoney(value);
 if(key.endsWith('Days'))return value.length?value.join(' y ')+' días':'Ninguno habilitado';
  if(key==='prepayWaitMonths'||key==='settlementWaitMonths'||key==='restructureWaitMonths')return value+' '+(value===1?'mes':'meses');
 if(key==='gerenteCondonacionTope')return configMoney(value);
 if(key==='insolutoLastCuotaBelow'||key==='insolutoLastCuotaAbove')return value==null?'No aplica (crédito existente)':(key==='insolutoLastCuotaBelow'?'-':'+')+configMoney(value);
 if(key==='globalReduceCuotaRecalcInterest'||key==='gerenteCondonacionDesdeInicio'||key==='gerenteCondonacionTopeIncluyeIva'||key==='kamPuedeCondonar')return value?'Sí':'No';
 if(key==='globalFirstShortCuota'||key==='globalFirstLongCuota')return value==='periodo_completo'?'Periodo completo':'Días reales';
 if(key==='globalSettlementInterestOnOutstanding')return value===false?'Monto original':'Saldo pendiente';
 if(key==='defaultExtensionModality')return value==='CORTA'?'Corta':'Al final';
 if(key==='ivaInterestEnabled'||key==='ivaMoratoryEnabled')return value?'Sí':'No';
 if(key==='moratoryRateMultiplier')return configShiftDecimal(value,0)+' × tasa ordinaria anual (ej. ordinaria 60% → moratorio '+configShiftDecimal(Math.round(value*6000)/100,0)+'% anual)';
 if(key==='ivaEnabled')return value?'Sí':'No';
 if(key==='preventiveExtensionMax')return value+' por crédito';
 if(key==='preventiveExtensionModality')return value==='PRORRATEADO'?'Prorrateado':'Cola final';
 if(key==='interestRateType')return value==='nominal'?'Nominal (anual entre periodos)':'Equivalente compuesta';
 return ({global:'Global',outstanding_balance:'Saldos insolutos',monthly:'Mensual',biweekly:'Quincenal',weekly:'Semanal',upfront:'Anticipada antes de liberar',financed:'Financiada'})[value]||String(value);
}
function configDisplayDate(value){
 const text=String(value||'');
 if(/^\d{4}-\d{2}-\d{2}$/.test(text))return configValidDate(text)?text.slice(8,10)+'/'+text.slice(5,7)+'/'+text.slice(0,4):'Fecha no disponible';
 const date=new Date(text);return Number.isFinite(date.getTime())?new Intl.DateTimeFormat('es-MX',{timeZone:'America/Mexico_City',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}).format(date):'Fecha no disponible';
}
function configAccountingPendingKeys(){
 return {moratoryRateMultiplier:true,ivaRate:true,restructureCommissionARate:true,restructureCommissionBRate:true};
}
function configAccountingPendingNote(){
 return '<span class="cfg-accounting-pending" role="note">Pendiente validación contable</span>';
}
function configCurrentRuleRow(key,rules,E){
 E=E||configEscape;
 const note=configAccountingPendingKeys()[key]?(' '+configAccountingPendingNote()):'';
 return `<div><dt>${E(CONFIG_LABELS[key])}${note}</dt><dd>${E(configDisplayValue(key,rules[key]))}</dd></div>`;
}
function configField(key,label,value,disabled,help=''){
 const rate=key.endsWith('Rate'),id='cfg-'+key,display=rate?configShiftDecimal(value,2):(['gerenteCondonacionTope','insolutoLastCuotaBelow','insolutoLastCuotaAbove'].includes(key)?Number(value).toFixed(2):value);
 return `<label class="field" for="${id}"><span>${configEscape(label)}</span>${configAccountingPendingKeys()[key]?configAccountingPendingNote():''}<span class="cfg-unit-input"><input id="${id}" type="number" inputmode="${['prepayWaitMonths','settlementWaitMonths','restructureWaitMonths'].includes(key)?'numeric':'decimal'}" min="0" ${rate?'max="100"':(key.startsWith('insolutoLastCuota')?'max="5"':'')} step="${['prepayWaitMonths','settlementWaitMonths','restructureWaitMonths'].includes(key)?'1':(['gerenteCondonacionTope','insolutoLastCuotaBelow','insolutoLastCuotaAbove'].includes(key)?'0.01':'any')}" value="${configEscape(display)}" ${help?`aria-describedby="${id}-help"`:''} ${disabled?'disabled':''} required>${rate?'<span class="cfg-unit" aria-hidden="true">%</span>':''}</span>${help?`<small class="cfg-helper" id="${id}-help">${configEscape(help)}</small>`:''}</label>`;
}
function configReadForm(){
 const get=id=>document.getElementById(id),patch={},number=key=>{
  const raw=get('cfg-'+key).value,label=(CONFIG_LABELS[key]||key).toLowerCase();
  const integer=['prepayWaitMonths','settlementWaitMonths','restructureWaitMonths','preventiveExtensionMax'].includes(key);
  const percent=key.endsWith('Rate');
  const n=configParseNumber(raw,{label,integer,percent,min:(integer||key==='gerenteCondonacionTope'||key==='moratoryRateMultiplier')?0:undefined,max:key==='preventiveExtensionMax'?12:key==='moratoryRateMultiplier'?10:(integer?120:undefined)});
  if(percent)return Number(configShiftDecimal(String(raw).trim().replace(/\s+/g,'').replace(/^\$/,'').replace(/,/g,''),-2));
  return n;
 };
 if(configTab==='extensions'){
  for(const key of ['extension15Rate','extension15Minimum','extension30Rate','extension30Minimum','preventiveExtensionMax','preventiveFeeInsolutoRate','preventiveFeeGlobalRate'])patch[key]=number(key);
  patch.extensionMonthlyDays=[15,30].filter(d=>get('cfg-monthly-'+d).checked);patch.extensionBiweeklyDays=get('cfg-biweekly-15').checked?[15]:[];
  // v71: la modalidad ya no se elige aquí (herramienta única Corta / Al final); se conserva el valor vigente.
  const modalityInput=get('cfg-preventiveExtensionModality-value');if(modalityInput)patch.preventiveExtensionModality=modalityInput.value;
 }else if(configTab==='product'){patch.defaultInterestCalculationBase=get('cfg-defaultInterestCalculationBase').value;if(get('cfg-interestRateType'))patch.interestRateType=get('cfg-interestRateType').value;if(get('cfg-defaultAnnualInsolutoRate'))patch.defaultAnnualInsolutoRate=number('defaultAnnualInsolutoRate');if(get('cfg-defaultAnnualGlobalRate'))patch.defaultAnnualGlobalRate=number('defaultAnnualGlobalRate');patch.defaultPaymentFrequency=get('cfg-defaultPaymentFrequency').value;
  const flag=(key,yes='true')=>{if(get('cfg-'+key))patch[key]=get('cfg-'+key).value===yes;};
  flag('globalReduceCuotaRecalcInterest');if(get('cfg-globalFirstShortCuota'))patch.globalFirstShortCuota=get('cfg-globalFirstShortCuota').value;if(get('cfg-globalFirstLongCuota'))patch.globalFirstLongCuota=get('cfg-globalFirstLongCuota').value;flag('globalSettlementInterestOnOutstanding');if(get('cfg-defaultExtensionModality'))patch.defaultExtensionModality=get('cfg-defaultExtensionModality').value;if(get('cfg-settlementWaitMonths'))patch.settlementWaitMonths=number('settlementWaitMonths');if(get('cfg-restructureWaitMonths'))patch.restructureWaitMonths=number('restructureWaitMonths');flag('gerenteCondonacionDesdeInicio');if(get('cfg-gerenteCondonacionTope'))patch.gerenteCondonacionTope=number('gerenteCondonacionTope');flag('gerenteCondonacionTopeIncluyeIva');flag('kamPuedeCondonar');if(get('cfg-moratoryRateMultiplier'))patch.moratoryRateMultiplier=number('moratoryRateMultiplier');if(get('cfg-insolutoLastCuotaBelow'))patch.insolutoLastCuotaBelow=number('insolutoLastCuotaBelow');if(get('cfg-insolutoLastCuotaAbove'))patch.insolutoLastCuotaAbove=number('insolutoLastCuotaAbove');
  if('settlementWaitMonths' in patch&&'prepayWaitMonths' in (configResolveRules(null)||{})&&patch.settlementWaitMonths<(configResolveRules(null).prepayWaitMonths||0))throw Error('Los meses para liquidar no pueden ser menores que los meses para abonar a capital.');
 }
 else if(configTab==='tax'){patch.openingFeeRate=number('openingFeeRate');patch.openingFeeMode=get('cfg-openingFeeMode').value;}
 else {patch.prepayWaitMonths=number('prepayWaitMonths');patch.settlementWaitMonths=number('settlementWaitMonths');if(patch.settlementWaitMonths<patch.prepayWaitMonths)throw Error('Los meses para liquidar no pueden ser menores que los meses para abonar a capital.');if(get('cfg-ivaEnabled'))patch.ivaEnabled=!!get('cfg-ivaEnabled').checked;patch.ivaInterestEnabled=!!get('cfg-ivaInterestEnabled').checked;patch.ivaMoratoryEnabled=!!get('cfg-ivaMoratoryEnabled').checked;patch.moratoryRateMultiplier=number('moratoryRateMultiplier');patch.ivaRate=number('ivaRate');patch.restructureCommissionARate=number('restructureCommissionARate');patch.restructureCommissionBRate=number('restructureCommissionBRate');}
 return {patch,scope:get('cfg-scope').value,effectiveDate:get('cfg-effective').value,selectedIds:(get('cfg-selected').value||'').split(',').map(x=>x.trim()).filter(Boolean),authorized:get('cfg-authorized').checked,authorizationReference:get('cfg-reference').value};
}
function configInvalidatePreview(message='Hay cambios por revisar. Revisa el resumen antes de confirmar una nueva versión.'){
 configPreviewToken='';const preview=document.getElementById('cfg-preview'),save=document.getElementById('cfg-save');
 if(preview)preview.textContent=message;if(save)save.disabled=true;
}
function configSyncScope(){
 const get=id=>document.getElementById(id),scope=get('cfg-scope')?.value||'newonly',existing=scope!=='newonly',selected=scope==='selected',readonly=!can('settings');
 if(get('cfg-selected-block'))get('cfg-selected-block').hidden=!selected;
 if(get('cfg-authorization-block'))get('cfg-authorization-block').hidden=!existing;
 for(const id of ['cfg-authorized','cfg-reference'])if(get(id)){get(id).disabled=readonly||!existing;get(id).required=existing;}
 if(get('cfg-selected')){get('cfg-selected').disabled=readonly||!selected;get('cfg-selected').required=selected;}
 if(get('cfg-scope-help'))get('cfg-scope-help').textContent=scope==='newonly'?'Los créditos que ya existen quedan excluidos de esta versión.':scope==='selected'?'Solo los IDs indicados recibirán la regla desde la fecha elegida.':'Aplica a créditos existentes y nuevos, solo en acciones futuras elegibles.';
}
function configDiffList(patch,before){
 return `<ul class="cfg-diff-list">${Object.entries(patch).map(([key,value])=>`<li class="cfg-diff-row"><span>${configEscape(CONFIG_LABELS[key])}</span><span class="cfg-diff-values"><span>Antes: ${configEscape(configDisplayValue(key,before[key]))}</span><span aria-hidden="true">→</span><strong>Después: ${configEscape(configDisplayValue(key,value))}</strong>${JSON.stringify(before[key])===JSON.stringify(value)?'<small class="cfg-helper">Sin cambio</small>':''}</span></li>`).join('')}</ul>`;
}
function configPreviewGroups(preview){
 const groups=[];
 preview.beforeRules.forEach(snapshot=>{
  const key=JSON.stringify(Object.keys(preview.change.patch).map(field=>snapshot.rules[field]));let group=groups.find(g=>g.key===key);
  if(!group){group={key,rules:snapshot.rules,ids:[]};groups.push(group);}group.ids.push(snapshot.creditId);
 });
 return groups.map(group=>`<section class="cfg-review-group"><h4>${group.ids.length===1?'Crédito existente':'Créditos existentes'} · ${group.ids.length}</h4><details><summary>Ver ${group.ids.length===1?'ID':'IDs'} de créditos</summary><p>${group.ids.map(configEscape).join(', ')}</p></details>${configDiffList(preview.change.patch,group.rules)}</section>`).join('')+(preview.change.scope!=='selected'?`<section class="cfg-review-group"><h4>Créditos nuevos</h4>${configDiffList(preview.change.patch,configResolveRules(null,preview.change.effectiveDate))}</section>`:'');
}
function configPreviewExamples(preview){
 if(Object.keys(preview.change.patch).some(key=>key.startsWith('extension'))){
  const before=configResolveRules(null,preview.change.effectiveDate),after=preview.futureExample;
  const examples=preview.simulations.map(s=>`<p>${configEscape(s.id)}: 15 días ${configMoney(s.beforeFee)} → ${configMoney(s.afterFee)}; 30 días ${configMoney(s.before30Fee)} → ${configMoney(s.after30Fee)}.</p>`).join('');
  const newExample=preview.change.scope!=='selected'?`<p>Nuevo crédito: 15 días ${configMoney(Math.max(before.extension15Minimum,10000*before.extension15Rate))} → ${configMoney(Math.max(after.extension15Minimum,10000*after.extension15Rate))}; 30 días ${configMoney(Math.max(before.extension30Minimum,10000*before.extension30Rate))} → ${configMoney(Math.max(after.extension30Minimum,10000*after.extension30Rate))}.</p>`:'';
  return `<details class="cfg-policy"><summary>Ejemplo de comisión sobre $10,000</summary><p>Capital diferido ilustrativo. Importes antes → después, más IVA 16%. Solo aplican los plazos habilitados y las acciones elegibles.</p>${examples}${newExample}</details>`;
 }
 if('openingFeeRate' in preview.change.patch||'openingFeeMode' in preview.change.patch)return `<details class="cfg-policy"><summary>Ejemplo de apertura sobre $10,000</summary><p>Con la nueva regla: comisión ${configMoney(10000*preview.futureExample.openingFeeRate)} + IVA ${configMoney(1600*preview.futureExample.openingFeeRate)} = ${configMoney(11600*preview.futureExample.openingFeeRate)}.</p><p>Cobro: ${configEscape(configDisplayValue('openingFeeMode',preview.futureExample.openingFeeMode))}.</p></details>`;
 return '';
}
function configShowPreview(){
 if(!can('settings'))return false;
 configInvalidatePreview();const message=document.getElementById('cfg-message');if(message)message.textContent='';
 try{const p=configPreviewChange(configReadForm());if(p.revision!==configFormRevision)throw Error('Hay una nueva versión. Recarga Configuración antes de continuar.');
  const scope={newonly:'Solo créditos nuevos',existing_new:'Existentes y nuevos',selected:'Créditos seleccionados'}[p.change.scope],preview=document.getElementById('cfg-preview');
  preview.innerHTML=`<h3>Revisa antes de guardar</h3><dl class="cfg-review-summary"><div><dt>Vigencia</dt><dd>${configEscape(configDisplayDate(p.change.effectiveDate))}</dd></div><div><dt>Alcance</dt><dd>${scope}</dd></div><div><dt>Créditos existentes afectados</dt><dd>${p.impactedIds.length}</dd></div></dl><p class="cfg-helper">Comparación con las reglas que aplicarían en esa fecha.</p>${configPreviewGroups(p)}${configPreviewExamples(p)}<div class="cfg-impact-note"><strong>Impacto de esta versión</strong><p>Solo cambia nuevas cotizaciones y acciones elegibles desde la vigencia indicada. No cambia saldos, pagos, tasas del crédito, contratos ni prórrogas ya activas.</p><p>${p.change.scope==='newonly'?'Los créditos existentes quedan fuera del alcance.':p.impactedIds.length?'Revisa la autorización de los créditos existentes antes de confirmar.':'No hay créditos existentes en este alcance.'} Se guarda en este navegador; no sustituye autorización legal.</p></div>${p.change.authorizationReference?`<p>Referencia de autorización: ${configEscape(p.change.authorizationReference)}</p>`:''}`;
  configPreviewToken=p.token;const save=document.getElementById('cfg-save');if(save)save.disabled=!can('settings');preview.focus?.();
 }catch(e){configInvalidatePreview(e.message);}
}
function configSubmit(){
 if(!can('settings'))return false;
 try{const result=configSaveChange(configReadForm(),configFormRevision,configPreviewToken);if(!result.ok){configInvalidatePreview('Vuelve a revisar los cambios antes de guardar.');const message=document.getElementById('cfg-message');if(message)message.textContent=result.error;return;}
  configVersionOpen=false;renderSettings();const message=document.getElementById('cfg-message');if(message){message.textContent='Versión '+result.versionId+' guardada en este navegador.';message.focus?.();}
 }catch(e){configInvalidatePreview();const message=document.getElementById('cfg-message');if(message)message.textContent=e.message;}
}
// v36h: «Crear una nueva versión» opens in its own panel below the current rules; closing it discards the unsaved draft.
const CONFIG_TAB_KEYS={product:['defaultInterestCalculationBase','interestRateType','defaultAnnualInsolutoRate','defaultAnnualGlobalRate','defaultPaymentFrequency','globalReduceCuotaRecalcInterest','globalFirstShortCuota','globalFirstLongCuota','globalSettlementInterestOnOutstanding','defaultExtensionModality','settlementWaitMonths','restructureWaitMonths','gerenteCondonacionDesdeInicio','gerenteCondonacionTope','gerenteCondonacionTopeIncluyeIva','kamPuedeCondonar','moratoryRateMultiplier','insolutoLastCuotaBelow','insolutoLastCuotaAbove'],tax:['openingFeeRate','openingFeeMode'],payments:['prepayWaitMonths','settlementWaitMonths','ivaEnabled','ivaInterestEnabled','ivaMoratoryEnabled','ivaRate','moratoryRateMultiplier','restructureCommissionARate','restructureCommissionBRate'],extensions:['extension15Rate','extension15Minimum','extension30Rate','extension30Minimum','extensionMonthlyDays','extensionBiweeklyDays','preventiveExtensionMax','preventiveFeeInsolutoRate','preventiveFeeGlobalRate','preventiveExtensionModality']};
function carteraConfigChoose(name,value){
 const input=document.getElementById('cfg-'+name+'-value');if(input)input.value=value;
 document.querySelectorAll('[data-cartera-choice="'+name+'"]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.getAttribute('data-value')===value)));
 if(typeof configInvalidatePreview==='function')configInvalidatePreview();
}
function configChoice(name,label,value,options,disabled){
 const dis=disabled?'disabled':'';
 return `<div class="field info-full"><span id="cfg-${configEscape(name)}-label">${configEscape(label)}</span><div class="cartera-choices" role="group" aria-labelledby="cfg-${configEscape(name)}-label">${options.map(([v,text])=>`<button type="button" class="cartera-choice" data-cartera-choice="${configEscape(name)}" data-value="${configEscape(v)}" aria-pressed="${value===v?'true':'false'}" onclick="carteraConfigChoose('${configEscape(name)}','${configEscape(v)}')" ${dis}>${configEscape(text)}</button>`).join('')}</div><input type="hidden" id="cfg-${configEscape(name)}-value" value="${configEscape(value)}" ${dis}></div>`;
}
function configOpenVersion(open){if(!can('settings'))return false;configVersionOpen=!!open;configPreviewToken='';renderSettings();const target=document.getElementById(open?'cfg-version-panel':'cfg-new-version');target?.scrollIntoView?.({block:'start'});(open?document.querySelector('#cfg-version-panel input,#cfg-version-panel select'):target)?.focus?.();return true;}
function configOpenCrmSettings(){return configOpenCrmPage();}
function configSelectTab(tab){configTab=tab;configVersionOpen=false;configPreviewToken='';renderSettings();document.getElementById('cfg-tab-'+tab)?.focus?.();}
function configEditor(rules){
 const disabled=!can('settings'),dis=disabled?'disabled':'',block=(title,help,content)=>`<fieldset class="cfg-block"><legend>${title}</legend><p class="cfg-helper">${help}</p><div class="info-grid">${content}</div></fieldset>`;
 let fields='';
 if(configTab==='product'){fields=block('Condiciones de nuevos créditos','Estos valores se proponen al crear una oferta. Cada crédito conserva su selección.',`<label class="field" for="cfg-defaultInterestCalculationBase"><span>Cálculo de interés</span><select id="cfg-defaultInterestCalculationBase" ${dis} aria-describedby="cfg-interest-help"><option value="global" ${rules.defaultInterestCalculationBase==='global'?'selected':''}>Global</option><option value="outstanding_balance" ${rules.defaultInterestCalculationBase==='outstanding_balance'?'selected':''}>Saldos insolutos</option></select><small class="cfg-helper" id="cfg-interest-help">Selecciona el método predeterminado de la oferta.</small></label><label class="field" for="cfg-interestRateType"><span>Tipo de tasa</span><select id="cfg-interestRateType" ${dis} aria-describedby="cfg-rate-type-help"><option value="equivalente" ${rules.interestRateType!=='nominal'?'selected':''}>Equivalente compuesta</option><option value="nominal" ${rules.interestRateType==='nominal'?'selected':''}>Nominal (anual entre periodos)</option></select><small class="cfg-helper" id="cfg-rate-type-help">Equivalente: Global 28% anual → 2.08% por mes; Saldos insolutos 50% anual → 3.44% por mes. Nominal: 28% anual → 2.33% por mes; 50% anual → 4.17% por mes. Solo créditos nuevos.</small></label>${configField('defaultAnnualInsolutoRate','Tasa anual · Saldos insolutos',rules.defaultAnnualInsolutoRate,!!dis,'Tasa predeterminada de las nuevas ofertas en saldos insolutos. Cada oferta puede ajustarla.')}${configField('defaultAnnualGlobalRate','Tasa anual · Global',rules.defaultAnnualGlobalRate,!!dis,'Tasa predeterminada de las nuevas ofertas en global. Cada oferta puede ajustarla.')}<label class="field" for="cfg-defaultPaymentFrequency"><span>Frecuencia de pago</span><select id="cfg-defaultPaymentFrequency" ${dis} aria-describedby="cfg-frequency-help"><option value="monthly" ${rules.defaultPaymentFrequency==='monthly'?'selected':''}>Mensual</option><option value="biweekly" ${rules.defaultPaymentFrequency==='biweekly'?'selected':''}>Quincenal</option></select><small class="cfg-helper" id="cfg-frequency-help">Mensual o quincenal para las nuevas ofertas.</small></label>`);
 fields+=block('Reglas de créditos nuevos','Valores que se aplican al crear una oferta o un crédito nuevo. Los créditos ya firmados conservan su regla. Solo Administración puede cambiarlos; cada cambio queda en el historial.',
  `<label class="field" for="cfg-globalReduceCuotaRecalcInterest"><span>Reducir cuota en Global: recalcular interés</span><select id="cfg-globalReduceCuotaRecalcInterest" ${dis} aria-describedby="cfg-reduce-cuota-help"><option value="true" ${rules.globalReduceCuotaRecalcInterest!==false?'selected':''}>Sí</option><option value="false" ${rules.globalReduceCuotaRecalcInterest===false?'selected':''}>No</option></select><small class="cfg-helper" id="cfg-reduce-cuota-help">Si es sí, un abono a capital con «reducir cuota» recalcula el interés de las cuotas que faltan sobre el saldo que queda, con la tasa equivalente. «Reducir plazo» no cambia.</small></label>`
  +`<label class="field" for="cfg-globalFirstShortCuota"><span>Primera cuota corta en Global</span><select id="cfg-globalFirstShortCuota" ${dis} aria-describedby="cfg-first-cuota-help"><option value="dias_reales" ${rules.globalFirstShortCuota!=='periodo_completo'?'selected':''}>Días reales</option><option value="periodo_completo" ${rules.globalFirstShortCuota==='periodo_completo'?'selected':''}>Periodo completo</option></select><small class="cfg-helper" id="cfg-first-cuota-help">Si la primera cuota vence antes de un periodo completo, su interés se calcula por días reales (base 360, misma tasa que el crédito).</small></label>`
  +`<label class="field" for="cfg-globalFirstLongCuota"><span>Primera cuota larga en Global</span><select id="cfg-globalFirstLongCuota" ${dis} aria-describedby="cfg-first-long-help"><option value="dias_reales" ${rules.globalFirstLongCuota!=='periodo_completo'?'selected':''}>Días reales</option><option value="periodo_completo" ${rules.globalFirstLongCuota==='periodo_completo'?'selected':''}>Periodo completo</option></select><small class="cfg-helper" id="cfg-first-long-help">Si la primera cuota vence después de un periodo completo, su interés se calcula por días reales (base 360, misma tasa que el crédito). Solo créditos nuevos.</small></label>`
  +`<label class="field" for="cfg-globalSettlementInterestOnOutstanding"><span>Liquidación y reestructura Global: interés sobre el saldo</span><select id="cfg-globalSettlementInterestOnOutstanding" ${dis} aria-describedby="cfg-settle-saldo-help"><option value="true" ${rules.globalSettlementInterestOnOutstanding!==false?'selected':''}>Sí, sobre el saldo pendiente</option><option value="false" ${rules.globalSettlementInterestOnOutstanding===false?'selected':''}>No, sobre el monto original</option></select><small class="cfg-helper" id="cfg-settle-saldo-help">Si es sí, en un crédito Global a mitad de periodo la liquidación y la reestructura cobran el interés ordinario sobre el saldo que queda debiendo, no sobre el monto original. Solo créditos nuevos.</small></label>`
  +`<label class="field" for="cfg-defaultExtensionModality"><span>Extensión predeterminada</span><select id="cfg-defaultExtensionModality" ${dis} aria-describedby="cfg-ext-default-help"><option value="COLA_FINAL" ${rules.defaultExtensionModality!=='CORTA'?'selected':''}>Al final</option><option value="CORTA" ${rules.defaultExtensionModality==='CORTA'?'selected':''}>Corta</option></select><small class="cfg-helper" id="cfg-ext-default-help">Se muestra primero al registrar una extensión. La otra opción sigue disponible.</small></label>`
  +configField('settlementWaitMonths','Meses mínimos para liquidar',rules.settlementWaitMonths,!!dis,'Desde este mes se permite la liquidación total. El aviso de bloqueo indica la fecha.')
  +configField('restructureWaitMonths','Meses mínimos para reestructurar',rules.restructureWaitMonths,!!dis,'Desde este mes se permite la reestructura. El aviso de bloqueo indica la fecha.')
  +`<label class="field" for="cfg-gerenteCondonacionDesdeInicio"><span>El gerente condona desde el inicio</span><select id="cfg-gerenteCondonacionDesdeInicio" ${dis} aria-describedby="cfg-condona-inicio-help"><option value="true" ${rules.gerenteCondonacionDesdeInicio!==false?'selected':''}>Sí</option><option value="false" ${rules.gerenteCondonacionDesdeInicio===false?'selected':''}>No</option></select><small class="cfg-helper" id="cfg-condona-inicio-help">Si es sí, el gerente condona desde el inicio hasta su tope, con el permiso «Condonar moratorios». Arriba del tope escala a Administración.</small></label>`
  +configField('gerenteCondonacionTope','Tope de condonación del gerente (MXN)',rules.gerenteCondonacionTope,!!dis,'Monto máximo que el gerente puede condonar. Por omisión incluye moratorio e IVA.')
  +`<label class="field" for="cfg-gerenteCondonacionTopeIncluyeIva"><span>El tope incluye moratorio e IVA</span><select id="cfg-gerenteCondonacionTopeIncluyeIva" ${dis} aria-describedby="cfg-tope-iva-help"><option value="true" ${rules.gerenteCondonacionTopeIncluyeIva!==false?'selected':''}>Sí</option><option value="false" ${rules.gerenteCondonacionTopeIncluyeIva===false?'selected':''}>No</option></select><small class="cfg-helper" id="cfg-tope-iva-help">Si es sí, el tope se compara con el total que el cliente deja de pagar (moratorio más IVA).</small></label>`
  +`<label class="field" for="cfg-kamPuedeCondonar"><span>Un KAM puede condonar</span><select id="cfg-kamPuedeCondonar" ${dis} aria-describedby="cfg-kam-condona-help"><option value="false" ${rules.kamPuedeCondonar!==true?'selected':''}>No</option><option value="true" ${rules.kamPuedeCondonar===true?'selected':''}>Sí</option></select><small class="cfg-helper" id="cfg-kam-condona-help">Por omisión un KAM nunca condona; la solicitud sube a Administración.</small></label>`
  +configField('moratoryRateMultiplier','Tasa moratoria (veces la ordinaria)',rules.moratoryRateMultiplier,!!dis,'Escribe 2 para un moratorio del doble de la tasa ordinaria. Solo créditos nuevos.')
  +configField('insolutoLastCuotaBelow','Última cuota Insoluto: puede quedar abajo hasta (MXN)',rules.insolutoLastCuotaBelow==null?CONFIG_BASE.insolutoLastCuotaBelow:rules.insolutoLastCuotaBelow,!!dis,'La última cuota puede salir hasta este monto por debajo de la cuota regular. Por omisión $0.80. Solo créditos nuevos.')
  +configField('insolutoLastCuotaAbove','Última cuota Insoluto: puede quedar arriba hasta (MXN)',rules.insolutoLastCuotaAbove==null?CONFIG_BASE.insolutoLastCuotaAbove:rules.insolutoLastCuotaAbove,!!dis,'La última cuota nunca pasa de este monto por encima de la cuota regular. Por omisión $0.05. Solo créditos nuevos.')
 );}
 else if(configTab==='tax')fields=block('Comisión de apertura','Solo para nuevos créditos. Los importes existentes se conservan.',configField('openingFeeRate','Porcentaje de apertura (%)',rules.openingFeeRate,disabled,'Escribe 5 para una comisión de 5%. Se agrega IVA 16%.')+`<label class="field" for="cfg-openingFeeMode"><span>Forma de cobro</span><select id="cfg-openingFeeMode" ${dis} aria-describedby="cfg-opening-mode-help"><option value="upfront" ${rules.openingFeeMode==='upfront'?'selected':''}>Anticipada antes de liberar</option><option value="financed" ${rules.openingFeeMode==='financed'?'selected':''}>Financiada</option></select><small class="cfg-helper" id="cfg-opening-mode-help">La modalidad debe corresponder al contrato.</small></label>`);
 else if(configTab==='extensions'){
  // v71: la prórroga por cuota se retiró de la operación; sus valores quedan en un bloque histórico plegado (solo consulta de versiones).
  fields=[15,30].map(days=>block('Prórroga de '+days+' días','Se cobra el mayor entre el porcentaje del capital diferido y el mínimo, más el IVA de cartera vigente.',configField('extension'+days+'Rate','Porcentaje de comisión (%)',rules['extension'+days+'Rate'],disabled,'Escribe '+(days===15?'3':'5')+' para '+(days===15?'3':'5')+'%.')+configField('extension'+days+'Minimum','Comisión mínima (MXN)',rules['extension'+days+'Minimum'],disabled,'Importe antes de IVA.'))).join('');
  fields+=block('Plazos disponibles','Puedes desactivar todos los plazos. No se agregan plazos nuevos.',`<div class="cfg-check-list pz-switch-list info-full">${[15,30].map(d=>`<label class="pz-switch" for="cfg-monthly-${d}"><input id="cfg-monthly-${d}" type="checkbox" role="switch" ${rules.extensionMonthlyDays.includes(d)?'checked':''} ${dis}><span class="pz-switch-track" aria-hidden="true"></span><span class="pz-switch-text">Pagos mensuales · ${d} días</span></label>`).join('')}<label class="pz-switch" for="cfg-biweekly-15"><input id="cfg-biweekly-15" type="checkbox" role="switch" ${rules.extensionBiweeklyDays.includes(15)?'checked':''} ${dis}><span class="pz-switch-track" aria-hidden="true"></span><span class="pz-switch-text">Pagos quincenales · 15 días</span></label></div>`);
  fields=`<details class="cfg-legacy info-full"><summary>Prórroga por cuota · histórico (retirada en v71)</summary><p class="cfg-helper">La operación usa una sola herramienta de extensión. Estos valores se conservan para consultar versiones y prórrogas anteriores.</p>${fields}</details>`;
  fields+=block('Extensión (herramienta única)','Dos opciones: «Corta» (recomendada, saldos globales) y «Al final». En créditos mensuales se llama «Corta, 30 días»; en quincenales, «Corta, hasta la siguiente cuota». Máximo por crédito y nunca en mora. La comisión de insolutos usa el saldo; la de globales usa la cuota. Las comisiones siempre llevan IVA.',configField('preventiveExtensionMax','Máximo por crédito',rules.preventiveExtensionMax,disabled,'Al llegar al máximo, la siguiente operación es una reestructura.')+configField('preventiveFeeInsolutoRate','Comisión sobre saldo insoluto (%)',rules.preventiveFeeInsolutoRate,disabled,'Porcentaje del saldo pendiente.')+configField('preventiveFeeGlobalRate','Comisión sobre la cuota (%)',rules.preventiveFeeGlobalRate,disabled,'Porcentaje de la cuota del periodo.'));
 }else fields=block('Prepago y liquidación','Los meses se cuentan desde la fecha de dispersión. Entre ambos plazos, un abono a capital no puede liquidar todo el capital.',configField('prepayWaitMonths','Meses mínimos para abonar a capital',rules.prepayWaitMonths,disabled,'Desde este mes se permite el abono parcial a capital.')+configField('settlementWaitMonths','Meses mínimos para liquidar',rules.settlementWaitMonths,disabled,'Desde este mes se permite la liquidación total.'))+block('IVA de cartera','El interruptor y la tasa de IVA solo aplican a créditos nuevos, aunque en «Aplicar a» se elija «Créditos existentes y nuevos» o «Solo créditos seleccionados». Al crear el crédito se guarda si el IVA está encendido y el porcentaje, así que cambiarlo después no modifica ese crédito. Los créditos existentes conservan sus importes. Con IVA apagado, los créditos nuevos no llevan IVA en intereses, moratorios ni comisiones (apertura, extensión, reestructura).',`<div class="cfg-check-list pz-switch-list info-full"><label class="pz-switch" for="cfg-ivaEnabled"><input id="cfg-ivaEnabled" type="checkbox" role="switch" ${rules.ivaEnabled!==false?'checked':''} ${dis}><span class="pz-switch-track" aria-hidden="true"></span><span class="pz-switch-text">IVA</span></label><label class="pz-switch" for="cfg-ivaInterestEnabled"><input id="cfg-ivaInterestEnabled" type="checkbox" role="switch" ${rules.ivaEnabled!==false&&rules.ivaInterestEnabled!==false?'checked':''} ${dis}><span class="pz-switch-track" aria-hidden="true"></span><span class="pz-switch-text">IVA en intereses ordinarios</span></label><label class="pz-switch" for="cfg-ivaMoratoryEnabled"><input id="cfg-ivaMoratoryEnabled" type="checkbox" role="switch" ${rules.ivaEnabled!==false&&rules.ivaMoratoryEnabled!==false?'checked':''} ${dis}><span class="pz-switch-track" aria-hidden="true"></span><span class="pz-switch-text">IVA en moratorios</span></label></div>`+configField('ivaRate','Porcentaje de IVA (%)',rules.ivaRate,disabled,'Escribe 16 para 16%. En créditos nuevos con el interruptor IVA apagado no se aplica a ningún concepto.'))+block('Interés moratorio','Se calcula por día sobre el capital vencido (días/360), sin interés sobre interés. Se muestra como tasa anual.',configField('moratoryRateMultiplier','Veces la tasa ordinaria anual',rules.moratoryRateMultiplier,disabled,'Escribe 2 para un moratorio del doble de la tasa ordinaria (ej. 60% → 120% anual).'))+block('Comisiones de reestructura','Cada opción tiene su propio porcentaje. Se cobra al confirmar la reestructura, más IVA de cartera.',configField('restructureCommissionARate','Opción A · capitalizar todo (%) · Apagada (inactiva)',rules.restructureCommissionARate,true,'Apagada: no se ofrece al reestructurar y no se cobra. Solo queda como referencia.')+configField('restructureCommissionBRate','Opción B · sin capitalizar mora ni comisiones (%) · Activa (aprobada)',rules.restructureCommissionBRate,disabled,'Opción aprobada. Porcentaje del capital e interés ordinario. Ejemplo APP-PRUEBA-RES-1: saldo reestructurado $121,564.34.'));
 return `<div class="cfg-editor-head"><h3>${disabled?'Valores de referencia':'Crear una nueva versión'}</h3><span class="pill pill-gray">${disabled?'Solo consulta':'Editable por administrador'}</span></div><p class="cfg-helper">Se muestran los valores para nuevos créditos hoy. El resumen compara las reglas en la fecha que elijas; las versiones futuras se consultan en el historial.</p><div class="cfg-editor" oninput="configInvalidatePreview()" onchange="configSyncScope();configInvalidatePreview()">${fields}${block('Cuándo y a quién aplica','La vigencia debe ser hoy o una fecha futura.',`<label class="field" for="cfg-scope"><span>Aplicar a</span><select id="cfg-scope" ${dis} aria-describedby="cfg-scope-help"><option value="newonly">Solo créditos nuevos</option>${['product','tax'].includes(configTab)?'':'<option value="existing_new">Créditos existentes y nuevos</option><option value="selected">Solo créditos seleccionados</option>'}</select><small class="cfg-helper" id="cfg-scope-help">Los créditos que ya existen quedan excluidos de esta versión.</small></label><label class="field" for="cfg-effective"><span>Vigencia</span><input id="cfg-effective" type="date" min="${today()}" value="${today()}" ${dis} required aria-describedby="cfg-date-help"><small class="cfg-helper" id="cfg-date-help">Sin cambios retroactivos.</small></label><div id="cfg-selected-block" class="info-full" hidden><label class="field" for="cfg-selected"><span>IDs de créditos seleccionados</span><input id="cfg-selected" placeholder="${configEscape(configCreditIds().slice(0,2).join(', '))}" disabled aria-describedby="cfg-selected-help"><small class="cfg-helper" id="cfg-selected-help">Separa los IDs con comas. Solo se aceptan créditos existentes.</small></label></div><div id="cfg-authorization-block" class="info-full" hidden><label class="cfg-check" for="cfg-authorized"><input id="cfg-authorized" type="checkbox" disabled><span>Confirmo que tengo autorización contractual para los créditos existentes afectados.</span></label><label class="field" for="cfg-reference"><span>Referencia de autorización</span><input id="cfg-reference" disabled aria-describedby="cfg-reference-help"><small class="cfg-helper" id="cfg-reference-help">Obligatoria para créditos existentes. Se registra la referencia, sin validar documentos.</small></label></div>`)}</div><section id="cfg-preview" class="preview" aria-live="polite" tabindex="-1">Revisa los cambios para ver el antes y después, la vigencia y los créditos afectados.</section><div class="action-bar cfg-review-actions"><button type="button" class="btn btn-secondary" onclick="configShowPreview()" ${dis}>Revisar cambios</button><button type="button" id="cfg-save" class="btn btn-primary" onclick="configSubmit()" disabled>Confirmar y guardar versión</button></div><p class="cfg-helper">Cada cambio requiere una nueva revisión antes de guardar.</p>`;
}
function configUserPermissions(user){
 try { const preview=window.PulzzoStaffAccess.previewRoles(session,user.roles||[]); return Object.keys(preview.grants||{}).join(' · ')||'Solo consulta'; }
 catch(_){return 'Acceso no disponible';}
}

function configRuleList(rules){
 return `<ul class="cfg-rule-list">${Object.entries(rules).filter(([key])=>Object.prototype.hasOwnProperty.call(CONFIG_BASE,key)).map(([key,value])=>`<li><span>${configEscape(CONFIG_LABELS[key])}:</span> <strong>${configEscape(configDisplayValue(key,value))}</strong></li>`).join('')}</ul>`;
}
function renderSettings(){
 const target=document.getElementById('settings');if(!target)return;
 if(!can('settings')){target.innerHTML='<p role="alert">Solo el administrador puede abrir Configuración.</p>';return;}
 let state,rules;try{state=configRead();rules=configResolveRules(null);}catch(e){target.innerHTML=`<div class="card"><div class="card-body">${configEscape(e.message)}</div></div>`;return;}
 configFormRevision=state.revision;configPreviewToken='';
 const tabs=[['product','Condiciones del producto'],['tax','Comisiones e impuestos'],['payments','Pagos y liquidación'],['extensions','Extensiones'],['collections','Mora y cobranza'],['disbursement','Dispersión'],['pruebas','Modo pruebas'],['indicators','Indicadores'],['staff','Usuarios y grupos'],['crm','CRM'],['mail','Correo CRM'],['history','Historial de configuración']];
 // v36f: one main tab per area; areas with several sections show a second row of tabs (same ids cfg-tab-<id>).
 const groups=[['staff','Usuarios y grupos',['staff']],['crm','CRM',['crm']],['mail','Correo CRM',['mail']],['products','Valores por defecto y límites del crédito',['product','tax']],['portfolio','Cartera',['payments','extensions','collections','disbursement','pruebas','indicators']],['history','Historial',['history']]];
 const activeGroup=groups.find(g=>g[2].includes(configTab))||groups[3];
 const sections={
  product:{intro:'Define las condiciones que se proponen al crear un crédito.',fixed:['Las selecciones global / insolutos y mensual / quincenal de cada oferta se conservan.','Cambiar el predeterminado no modifica precios ni selecciones de créditos existentes.']},
  tax:{intro:'Ajusta la comisión de apertura de los nuevos créditos.',fixed:['El IVA de intereses ordinarios y de moratorios se versiona en Cartera › Pagos con un interruptor para cada uno; cada interruptor puede desactivarse desde su vigencia. Las comisiones siempre llevan IVA. Los importes ya aplicados no cambian.','La comisión de apertura conserva su IVA de 16%. Los créditos históricos sin desglose fiscal conservan sus importes registrados.'],pending:['Validación fiscal del artículo 18-A pendiente.']},
  payments:{intro:'Configura los meses mínimos para abonar y liquidar, el IVA de intereses y moratorios, la tasa moratoria y las comisiones de reestructura.',fixed:['Primero se atiende la cuota más antigua. El abono a capital puede reducir plazo o cuota. Pagar la cuota por adelantado no es prepago.','Prelación vigente: IVA, comisiones, moratorios, ordinarios y capital.','Las comisiones siempre llevan IVA. Los cambios de IVA no son retroactivos.','Reestructura: la opción A (capitalizar todo, 3%) está <strong>Apagada (inactiva)</strong>. La opción aprobada es la B (2%); ejemplo APP-PRUEBA-RES-1: saldo $121,564.34.'],pending:['Reasignaciones y devolución de excedentes: pendientes, sin acciones simuladas.']},
  extensions:{intro:'Define la extensión del crédito: una sola herramienta con dos opciones.',fixed:['Mensual · «Corta, 30 días» (recomendada): se paga hoy el interés de la cuota, 30 días de interés sobre su capital, la comisión y el IVA; la cuota queda pagada sin capital y ese capital pasa a la siguiente cuota.','Quincenal · «Corta, hasta la siguiente cuota» (recomendada): igual que la mensual, pero el interés extra se cobra por los días reales hasta la siguiente cuota, no por 30 días.','Saldos insolutos · «Corta» (v71.1): hoy se paga el interés de la cuota con IVA y la comisión con IVA; el capital y el interés extra de esos días se cobran en la cuota siguiente.','«Al final»: el capital de la cuota pasa al final del plazo (cifras aprobadas sin cambio; en saldos insolutos hoy solo comisión con IVA).','Después de una extensión «Corta», la siguiente extensión solo puede ser «Al final».','Máximo 3 extensiones por crédito; no se permite con cuotas vencidas. La prórroga por cuota anterior queda solo como historial.']},
  collections:{intro:'Define los días de cada etapa, las plantillas y el envío automático de correos. La hora base es 9:00 America/Mexico_City. Estado: Correo no conectado.',fixed:['Precobranza, vencimiento, cobranza y seguimiento usan los días configurados.','WhatsApp abre un enlace wa.me y se marca con Marcar WhatsApp enviado. El correo automático queda registrado (correo no conectado). No hay envío real.','Un mensaje por crédito, etapa y vencimiento. Del día 5 al 30, uno por día.','El interruptor Envío automático de correos enciende precobranza, vence hoy, cobranza +1, cobranza +3, seguimiento diario 5–30, recordatorio del acuerdo, confirmación y recibo. Se pausa con acuerdo vigente o condonación pendiente de aplicar.'],pending:['La cuenta bancaria todavía no está definida. La variable {datos_pago} muestra el texto pendiente de esta sección.','Mora 31+ no tiene envío automático. De 61 a 90 días y más de 90 solo se marca una bandera. Un administrador decide.']},
  disbursement:{intro:'Consulta las validaciones necesarias para liberar un crédito.',fixed:['Expediente, contrato, cuenta y pagos iniciales deben cumplir las validaciones existentes.','La comisión anticipada se cubre antes de liberar. La financiada se integra según la oferta.','Estos requisitos no se pueden omitir desde Configuración.']}
 };
 const scopeLabel={newonly:'Solo créditos nuevos',existing_new:'Créditos existentes y nuevos',selected:'Créditos seleccionados'};
 const history=`<h3>Historial de versiones · ${state.revision}</h3><p class="cfg-helper">Historial acumulativo, sin editar ni borrar versiones. Las vigencias futuras se conservan hasta su fecha.</p><details class="cfg-policy"><summary>Consultar reglas base</summary>${configRuleList(CONFIG_BASE)}<p>Los selectores de cada crédito se conservan.</p></details>${state.versions.slice().reverse().map(v=>`<article class="info cfg-history-version"><h4>${configEscape(v.id)} · vigencia ${configEscape(configDisplayDate(v.effectiveDate))}</h4><p>Autor: ${configEscape(v.createdBy)} · ${configEscape(configDisplayDate(v.createdAt))}</p><p>Alcance: ${configEscape(scopeLabel[v.scope])}</p>${configRuleList(v.patch)}${v.previousValues?`<p>Valor anterior: ${Object.entries(v.previousValues).map(([key,value])=>configEscape(CONFIG_LABELS[key]||key)+' '+configEscape(configDisplayValue(key,value))).join(' · ')}</p>`:''}<details><summary>Consultar alcance y reglas anteriores</summary><p>Seleccionados: ${v.selectedIds.map(configEscape).join(', ')||'—'} · excluidos: ${v.excludedIds.map(configEscape).join(', ')||'—'}</p><p>Reglas previas preservadas: ${(v.beforeRules||[]).length} créditos · IDs al activar: ${(v.affectedIds||[]).map(configEscape).join(', ')||'Ninguno'}</p>${(v.beforeRules||[]).map(snapshot=>`<section><h4>${configEscape(snapshot.creditId)}</h4>${configRuleList(snapshot.rules)}</section>`).join('')}</details><p>Referencia de autorización: ${configEscape(v.authorizationReference)||'No aplica: solo nuevos'}</p></article>`).join('')||'<p>Sin versiones personalizadas.</p>'}`;
 const section=sections[configTab]||sections.product,editable=['product','tax','payments','extensions'].includes(configTab);
 const crmCard=configCrmPage()+(globalThis.PulzzoV1&&typeof PulzzoV1.doctorReferralSettingsCard==='function'?PulzzoV1.doctorReferralSettingsCard():'');
 const mailCard=`<section class="cfg-area-card"><h3>Correo CRM</h3><p class="cfg-helper">La conexión de Gmail del CRM se configura en una pantalla separada y permanece inactiva hasta configurar el servicio. Aquí no se envían correos.</p><a class="btn btn-secondary btn-sm" href="crm.html">Abrir Correo CRM</a></section>`;
 const pruebasHistory=(configTab==='history'&&typeof modoPruebasHistoryHtml==='function')?modoPruebasHistoryHtml():'';
 const content=configTab==='staff'?'<div id="staffAdministration"></div>':configTab==='crm'?crmCard:configTab==='mail'?mailCard:configTab==='history'?(pruebasHistory+history):configTab==='pruebas'?(typeof carteraModoPruebasCard==='function'?carteraModoPruebasCard():''):configTab==='indicators'?(globalThis.PulzzoBI2&&typeof PulzzoBI2.configCard==='function'?PulzzoBI2.configCard():''):['product','tax'].includes(configTab)?configProductsPage(rules,sections):`<section class="cfg-policy cfg-rules-card"><div class="cfg-rules-head"><div><h3>Reglas vigentes · solo consulta</h3><p class="cfg-helper">${section.intro}</p></div>${editable&&can('settings')?`<button type="button" class="btn btn-primary btn-sm" id="cfg-new-version" aria-controls="cfg-version-panel" aria-expanded="${configVersionOpen}" onclick="configOpenVersion(true)">Crear una nueva versión</button>`:''}</div>${(CONFIG_TAB_KEYS[configTab]||[]).length?`<dl class="cfg-current">${CONFIG_TAB_KEYS[configTab].map(key=>configCurrentRuleRow(key,rules)).join('')}</dl>`:''}<ul>${section.fixed.map(text=>`<li>${text}</li>`).join('')}</ul></section>${editable?`<section class="cfg-version-panel" id="cfg-version-panel" data-open="${configVersionOpen||!can('settings')?'1':'0'}">${configEditor(rules)}${can('settings')?'<div class="cfg-version-close"><button type="button" class="btn btn-secondary btn-sm" onclick="configOpenVersion(false)">Cerrar sin guardar</button></div>':''}</section>`:'<p class="pill pill-gray">Solo consulta</p>'}${section.pending?`<section class="cfg-pending"><h3>Pendiente · no disponible por ahora</h3><ul>${section.pending.map(text=>`<li>${text}</li>`).join('')}</ul></section>`:''}`;
 target.innerHTML=`<div class="section-head cfg-head-compact"><div><p>Reglas y versiones.</p></div><span class="pill pill-gray">${can('settings')?'Administrador':'Solo consulta'}</span></div><aside class="cfg-impact-note"><strong>Sin respaldo de servidor</strong><p>Se guarda únicamente en este navegador. No usar en producción ni editar en varias pestañas a la vez.</p><details><summary>Ver límites de almacenamiento y autorización</summary><p>El historial no es una auditoría legal ni almacenamiento inalterable; puede perderse o modificarse fuera de la app. La autorización se registra como evidencia, no se valida contra documentos.</p></details></aside><div class="card cfg-shell"><div class="tabs cfg-main-tabs" aria-label="Secciones de configuración">${groups.map(([gid,glabel,ids])=>ids.length===1?`<button type="button" id="cfg-tab-${ids[0]}" class="tab ${configTab===ids[0]?'active':''}" aria-pressed="${configTab===ids[0]}" onclick="configSelectTab('${ids[0]}')">${glabel}</button>`:`<button type="button" id="cfg-group-${gid}" class="tab ${activeGroup[0]===gid?'active':''}" aria-pressed="${activeGroup[0]===gid}" onclick="configSelectTab('${ids[0]}')">${glabel}</button>`).join('')}</div>${activeGroup[2].length>1&&activeGroup[0]!=='products'?`<div class="tabs cfg-sub-tabs" aria-label="${activeGroup[1]}">${tabs.filter(([id])=>activeGroup[2].includes(id)).map(([id,label])=>`<button type="button" id="cfg-tab-${id}" class="tab ${configTab===id?'active':''}" aria-pressed="${configTab===id}" onclick="configSelectTab('${id}')">${label}</button>`).join('')}</div>`:''}<div class="card-body"><div id="cfg-message" tabindex="-1" role="status" aria-live="polite"></div>${content}${(configTab==='collections'&&typeof v71ForgivenessCapCard==='function')?v71ForgivenessCapCard():''}${(configTab==='collections'&&typeof portfolioConcentrationConfigCard==='function')?portfolioConcentrationConfigCard():''}${(configTab==='payments'&&typeof v711WeeklyPaymentsCard==='function')?v711WeeklyPaymentsCard():''}${(configTab==='payments'&&globalThis.PulzzoV1&&typeof PulzzoV1.punctualSettingsCard==='function')?PulzzoV1.punctualSettingsCard():''}</div></div>`;
 if(configTab==='staff'&&typeof renderStaffAdministration==='function')renderStaffAdministration();
}

// v36k: Configuración > CRM is an inline page (no modal). It uses the same CRM store and the same
// stored value (intakeRouting: mode, kamIds, adminOwnerId, leaderOwnerId, leaderCanAssign).
let configCrmMessage=null;
function configCrmContext(){
 const sa=window.PulzzoStaffAccess,mod=window.PulzzoCRMStore;if(!sa||!mod)throw Error('El CRM no está disponible en esta vista.');
 const session=sa.getSession(),ctx=session&&sa.crmContext(session);if(!ctx||!ctx.actor||!ctx.isCurrent())throw Error('Vuelve a iniciar sesión para configurar el CRM.');
 const store=mod.createStore({storage:localStorage,actor:{id:ctx.actor.id,role:ctx.actor.role},staffAccess:sa,staffSession:session,now:()=>new Date(),isCurrent:()=>ctx.isCurrent()});
 const names={};(sa.getCrmRoster(session)||[]).forEach(r=>{names[r.id]=r.name+(r.active?'':' · inactivo');});
 return {sa,session,ctx,store,names,label:id=>id?(names[id]||id):'Sin asignar'};
}
function configCrmPage(){
 if(!can('crmManage'))return `<section class="cfg-area-card"><h3>Reglas del CRM</h3><p class="cfg-helper">Solo Administración configura las reglas del CRM.</p></section>`;
 let c,policy,history=[];try{c=configCrmContext();policy=c.store.getIntakeRouting();try{history=c.store.listIntakeRoutingHistory();}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}}catch(e){return `<section class="cfg-area-card"><p role="alert">${configEscape(e.message)}</p></section>`;}
 const E=configEscape,recipients=c.sa.getIntakeRecipientRoster()||[],kams=c.sa.getIntakeKamRoster()||[];
 const picker=(role,title,help)=>{const rows=recipients.filter(r=>r.role===role),key=role+'OwnerId',sel=policy[key]||(!Object.prototype.hasOwnProperty.call(policy,key)&&rows.length===1?rows[0].id:'');const gone=sel&&!rows.some(r=>r.id===sel);return `<label class="field" for="crmcfg-${key}"><span>${title}</span><select id="crmcfg-${key}" name="${key}"><option value="">Selecciona un responsable</option>${gone?`<option value="${E(sel)}" selected disabled>${E(c.label(sel))} · No disponible; elige otro</option>`:''}${rows.map(r=>`<option value="${E(r.id)}"${r.id===sel?' selected':''}>${E(c.label(r.id))}</option>`).join('')}</select><small class="cfg-helper">${help}</small></label>`;};
 const modes=[['leader','Líder','El líder de KAMs recibe el registro y decide a quién asignarlo.'],['admin','Administración','Administración recibe el registro y lo asigna o lo atiende.'],['round_robin','Reparto por turnos','Se asigna en orden a los KAMs activados abajo: uno a Ana, el siguiente a Luis, y así.']];
 const modeLabel={admin:'Administración',leader:'Líder',round_robin:'Reparto por turnos'};
 const msg=configCrmMessage?`<p class="crmcfg-msg ${configCrmMessage.error?'is-error':''}" role="${configCrmMessage.error?'alert':'status'}">${E(configCrmMessage.text)}</p>`:'';configCrmMessage=null;
 return `<form id="crmcfg-form" class="crmcfg" onsubmit="event.preventDefault();configCrmSave()" novalidate>${msg}
<section class="cfg-area-card crmcfg-card"><h3>¿Quién recibe un registro nuevo sin KAM?</h3><p class="cfg-helper">Aplica cuando alguien se registra sin enlace de un KAM (por ejemplo, desde la web o redes).</p><div class="crmcfg-options" role="radiogroup" aria-label="Quién recibe un registro nuevo sin KAM">${modes.map(([v,l,ex])=>`<label class="crmcfg-option"><input type="radio" name="mode" value="${v}"${policy.mode===v?' checked':''}><span><strong>${l}</strong><small>${ex}</small></span></label>`).join('')}</div><p class="cfg-helper"><strong>Ejemplo:</strong> María se registra desde la web sin enlace de KAM. Con «Líder», le llega al líder; con «Reparto por turnos», le toca al siguiente KAM de la lista.</p><div class="crmcfg-grid">${picker('admin','Responsable de Administración','Recibe con «Administración» y es el respaldo si el reparto se queda sin KAMs.')}${picker('leader','Responsable líder','Recibe los registros cuando eliges «Líder».')}</div></section>
<section class="cfg-area-card crmcfg-card"><h3>KAMs en el reparto por turnos</h3><p class="cfg-helper">Solo cuenta si elegiste «Reparto por turnos». Aparecen los KAMs activos del directorio.</p><div class="pz-switch-list crmcfg-switches">${kams.map(k=>`<label class="pz-switch" for="crmcfg-kam-${E(k.id)}"><input id="crmcfg-kam-${E(k.id)}" type="checkbox" role="switch" name="kam" value="${E(k.id)}"${(policy.kamIds||[]).includes(k.id)?' checked':''}><span class="pz-switch-track" aria-hidden="true"></span><span class="pz-switch-text">${E(c.label(k.id))}</span></label>`).join('')||'<p class="cfg-helper">No hay KAMs activos en el directorio.</p>'}</div><p class="cfg-helper"><strong>Ejemplo:</strong> si apagas a Luis mientras está de vacaciones, los registros nuevos se reparten solo entre los KAMs que sigan encendidos. Sus clientes actuales no cambian.</p></section>
<section class="cfg-area-card crmcfg-card"><h3>El líder puede asignar o cambiar responsables</h3><label class="pz-switch" for="crmcfg-leaderCanAssign"><input id="crmcfg-leaderCanAssign" type="checkbox" role="switch" name="leaderCanAssign"${policy.leaderCanAssign?' checked':''}><span class="pz-switch-track" aria-hidden="true"></span><span class="pz-switch-text">Permitir que el líder asigne o cambie el responsable de una ficha</span></label><p class="cfg-helper"><strong>Ejemplo:</strong> encendido, el líder puede pasar a Juan de Ana a Luis desde su ficha. Apagado, solo Administración puede hacerlo.</p></section>
<section class="cfg-area-card crmcfg-card crmcfg-rule"><h3>Cuando un KAM deja de estar disponible <span class="pill pill-gray">Regla decidida · solo lectura</span></h3><p>Si un KAM se desactiva o se revoca su enlace, sus clientes y los registros nuevos que lleguen por ese enlace se reasignan con esta misma regla, y el cambio queda en el historial.</p><p class="cfg-helper"><strong>Hoy:</strong> los registros nuevos con un enlace revocado o de un KAM inactivo ya siguen esta regla y quedan registrados. Al desactivar un KAM se abre «Redistribuir clientes existentes» filtrado a sus clientes. Nada se mueve sin confirmación.</p><button type="button" class="btn btn-secondary btn-sm" onclick="configOpenCrmRedistribute()">Redistribuir clientes existentes…</button></section>
<section class="cfg-area-card crmcfg-card"><label class="field" for="crmcfg-reason"><span>Motivo del cambio <span class="sx-req" aria-hidden="true">*</span></span><textarea id="crmcfg-reason" name="reason" maxlength="1000" rows="2" required placeholder="Ej. Luis sale de vacaciones dos semanas"></textarea><small class="cfg-helper">Solo afecta registros futuros sin responsable. Los clientes actuales y los referidos válidos conservan su asignación.</small></label><div class="crmcfg-actions"><button type="submit" class="btn btn-primary btn-sm" id="crmcfg-save">Guardar reglas</button></div>
<details class="crmcfg-history"><summary>Historial de reglas (${history.length})</summary>${history.length?`<ul>${history.slice(0,20).map(r=>`<li><strong>${E(new Date(r.at).toLocaleString('es-MX',{timeZone:'America/Mexico_City',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}))}</strong> · ${E(c.label(r.actorId))} · ${E(r.reason||'Cambio de reglas')}<br><span class="cfg-helper">Recibe: ${E(modeLabel[r.before&&r.before.mode]||'Administración')} → ${E(modeLabel[r.after&&r.after.mode]||'Administración')} · KAMs en turnos: ${E(((r.after&&r.after.kamIds)||[]).map(c.label).join(', ')||'Ninguno')} · Líder puede asignar: ${r.after&&r.after.leaderCanAssign?'Sí':'No'}</span></li>`).join('')}</ul>`:'<p class="cfg-helper">Sin cambios registrados.</p>'}</details></section></form>`;
}
function configCrmSave(){
 const form=document.getElementById('crmcfg-form');if(!form||!can('crmManage'))return false;
 const reason=form.elements.namedItem('reason'),field=reason.closest('.field');field.classList.remove('invalid');field.querySelector('.sx-err')?.remove();
 if(!reason.value.trim()){field.classList.add('invalid');field.insertAdjacentHTML('beforeend','<small class="sx-err">Falta este dato</small>');reason.focus();return false;}
 try{const c=configCrmContext(),mode=(form.querySelector('input[name="mode"]:checked')||{}).value||'admin';
  const r=c.store.setIntakeRouting({mode,kamIds:[...form.querySelectorAll('input[name="kam"]:checked')].map(i=>i.value),adminOwnerId:form.elements.namedItem('adminOwnerId').value||null,leaderOwnerId:form.elements.namedItem('leaderOwnerId').value||null,leaderCanAssign:form.elements.namedItem('leaderCanAssign').checked},reason.value.trim(),c.store.snapshot().revision);
  if(!r||!r.ok)throw Error(r&&r.error||'No fue posible guardar el cambio.');
  configCrmMessage={text:'Reglas guardadas para registros nuevos. Los responsables actuales no cambiaron.'};
 }catch(e){configCrmMessage={text:e.message,error:true};}
 renderSettings();document.querySelector('.crmcfg-msg')?.scrollIntoView?.({block:'center'});return true;
}
// Any CRM code that used to open the «Configuración del CRM» modal now lands here.
function configOpenCrmPage(){if(!can('crmManage')||typeof setView!=='function')return false;configTab='crm';configVersionOpen=false;if(setView('settings')===false)return false;renderSettings();document.getElementById('cfg-tab-crm')?.focus?.();return true;}
window.configOpenCrmPage=configOpenCrmPage;
function configOpenCrmRedistribute(){
 if(!can('crmManage')||typeof setView!=='function')return false;if(setView('crm')===false)return false;
 let tries=0;const tick=()=>{const host=document.getElementById('crmWorkspace'),app=host&&window.PulzzoCRMBackoffice&&window.PulzzoCRMBackoffice.getApp(host);if(app&&app.handlers&&app.handlers.redistributeContacts){app.handlers.redistributeContacts();return;}if(++tries<40)setTimeout(tick,100);};tick();return true;
}

// v36k: «Valores por defecto y límites del crédito» = one page of cards. Versioning (fecha, alcance,
// historial) is unchanged: each card opens the same version panel for its own keys.
// Example limits only; NOT business rules. They are not enforced: the offer shows a non-blocking warning.
const CONFIG_CREDIT_LIMITS_EXAMPLE=Object.freeze({minAnnualRate:18,maxAnnualRate:60,allowedTerms:Object.freeze([3,6,9,12,18,24]),minAmount:10000,maxAmount:300000});
function configVersionPanel(rules){return `<section class="cfg-version-panel" id="cfg-version-panel" data-open="${configVersionOpen||!can('settings')?'1':'0'}">${configEditor(rules)}${can('settings')?'<div class="cfg-version-close"><button type="button" class="btn btn-secondary btn-sm" onclick="configOpenVersion(false)">Cerrar sin guardar</button></div>':''}</section>`;}
function configOpenVersionFor(tab){if(!['product','tax'].includes(tab))return false;configTab=tab;return configOpenVersion(true);}
function configProductsPage(rules,sections){
 const E=configEscape,L=CONFIG_CREDIT_LIMITS_EXAMPLE,money=v=>'$'+Number(v).toLocaleString('es-MX',{minimumFractionDigits:2,maximumFractionDigits:2})+' MXN';
 const dl=tab=>`<dl class="cfg-current">${CONFIG_TAB_KEYS[tab].map(key=>configCurrentRuleRow(key,rules,E)).join('')}</dl>`;
 const btn=tab=>can('settings')?`<button type="button" class="btn btn-primary btn-sm" id="${configTab===tab?'cfg-new-version':'cfg-new-version-'+tab}" aria-controls="cfg-version-panel" aria-expanded="${configTab===tab&&configVersionOpen}" onclick="configOpenVersionFor('${tab}')">Crear una nueva versión</button>`:'';
 const panel=tab=>configTab===tab?configVersionPanel(rules):'';
 const tax=sections.tax;
 return `<div class="cfg-products">
<section class="cfg-policy cfg-rules-card cfg-prod-card"><div class="cfg-rules-head"><div><h3>Cómo arranca cada oferta</h3><p class="cfg-helper">Valores con los que se precarga una oferta nueva.</p></div>${btn('product')}</div>${dl('product')}<ul><li>La <strong>base de cálculo</strong> (global o saldos insolutos) se puede cambiar en cada oferta antes de aprobarla.</li><li>La <strong>frecuencia de pago</strong> se toma de la solicitud del paciente; si no la indica, se usa este valor. Hoy no se cambia desde la oferta.</li><li>Cambiar estos valores no modifica créditos existentes.</li></ul><p class="cfg-helper"><strong>Ejemplo:</strong> con «Global» y «Mensual», una oferta nueva abre así; quien la revisa puede cambiarla a «Saldos insolutos» para ese crédito.</p></section>${panel('product')}
<section class="cfg-policy cfg-rules-card cfg-prod-card"><div class="cfg-rules-head"><div><h3>Límites <span class="pill pill-amber">Por definir</span></h3><p class="cfg-helper">Valores de ejemplo, pendientes de confirmar. Aún no son reglas.</p></div></div><dl class="cfg-current"><div><dt>Tasa anual</dt><dd>${L.minAnnualRate}% – ${L.maxAnnualRate}% <small>por definir</small></dd></div><div><dt>Plazos permitidos</dt><dd>${L.allowedTerms.join(', ')} meses <small>por definir</small></dd></div><div><dt>Monto a financiar</dt><dd>${money(L.minAmount)} – ${money(L.maxAmount)} <small>por definir</small></dd></div></dl><ul><li>La oferta no bloquea valores fuera de estos rangos: muestra el aviso «Fuera de límites: requiere Administración».</li></ul></section>
<section class="cfg-policy cfg-rules-card cfg-prod-card"><div class="cfg-rules-head"><div><h3>Comisiones e IVA</h3><p class="cfg-helper">${tax.intro}</p></div>${btn('tax')}</div>${dl('tax')}<ul>${tax.fixed.map(t=>`<li>${t}</li>`).join('')}</ul>${tax.pending?`<p class="cfg-helper"><strong>Pendiente:</strong> ${tax.pending.join(' ')}</p>`:''}</section>${panel('tax')}
<section class="cfg-policy cfg-rules-card cfg-prod-card is-disabled" aria-disabled="true"><div class="cfg-rules-head"><div><h3>Seguros <span class="pill pill-gray">Próximamente</span></h3><p class="cfg-helper">Aún no disponible. No tiene reglas ni cálculos por ahora.</p></div><button type="button" class="btn btn-secondary btn-sm" disabled>Configurar</button></div></section>${configSimSection(rules)}
</div>`;
}
// Non-blocking limits warning inside the offer editor (does not change calculation or saving).
function configOfferLimitCheck(){
 const rate=document.getElementById('offerAnnualInterestRate'),term=document.getElementById('offerTermMonths'),amount=document.getElementById('offerApprovedAmount');if(!rate||!term)return;
 const L=CONFIG_CREDIT_LIMITS_EXAMPLE,num=v=>{const raw=String(v??'').trim();if(/e/i.test(raw)||/^[+-]?0x/i.test(raw))return NaN;const n=Number(raw.replace(/[^0-9.\-]/g,''));return Number.isFinite(n)?n:NaN;},issues=[];
 const r=num(rate.value),t=num(term.value),a=amount?num(amount.dataset.raw||amount.value):NaN;
 if(Number.isFinite(r)&&rate.value!==''&&(r<L.minAnnualRate||r>L.maxAnnualRate))issues.push(`tasa ${r}% (rango ${L.minAnnualRate}–${L.maxAnnualRate}%)`);
 if(Number.isFinite(t)&&term.value!==''&&!L.allowedTerms.includes(t))issues.push(`plazo ${t} meses (permitidos ${L.allowedTerms.join(', ')})`);
 if(Number.isFinite(a)&&a>0&&(a<L.minAmount||a>L.maxAmount))issues.push(`monto $${a.toLocaleString('es-MX',{minimumFractionDigits:2,maximumFractionDigits:2})} (rango $${L.minAmount.toLocaleString('es-MX',{minimumFractionDigits:2,maximumFractionDigits:2})}–$${L.maxAmount.toLocaleString('es-MX',{minimumFractionDigits:2,maximumFractionDigits:2})})`);
 let box=document.getElementById('offerLimitWarning');
 if(!box){const anchor=document.getElementById('offerFormError');if(!anchor)return;box=document.createElement('div');box.id='offerLimitWarning';box.className='offer-limit-warning';box.setAttribute('role','status');anchor.insertAdjacentElement('afterend',box);}
 box.hidden=!issues.length;box.innerHTML=issues.length?`<strong>Fuera de límites: requiere Administración.</strong> ${issues.map(configEscape).join(' · ')}. Límites de ejemplo, por definir; no bloquea el guardado.`:'';
}

// v72.5.7 (PZ-095): simulador de tabla en Configuración. No guarda, no toca créditos ni historial.
function configSimCanOpen(){return typeof can==='function'&&can('settings');}
function configSimMoney(v){return typeof fmtMoney==='function'?fmtMoney(v):('$'+Number(v||0).toLocaleString('es-MX',{minimumFractionDigits:2,maximumFractionDigits:2}));}
function configSimToday(){try{if(typeof dispersionBusinessDateMX==='function'){const d=dispersionBusinessDateMX();if(d)return d;}}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}try{if(typeof today==='function'){const d=today();if(d)return d;}}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}return new Date().toISOString().slice(0,10);}
function configSimWeeklyAllowed(){
 try{if(typeof PulzzoPaymentFrequency!=='undefined'&&PulzzoPaymentFrequency.readSettings){if(PulzzoPaymentFrequency.readSettings(typeof localStorage!=='undefined'?localStorage:null).weekly)return true;}}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
 try{if(typeof v711WeeklyEnabled==='function'&&v711WeeklyEnabled())return true;}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
 return false;
}
function configSimFrequencies(){
 const out=[{id:'monthly',label:'Mensual'},{id:'biweekly',label:'Quincenal'}];
 if(configSimWeeklyAllowed())out.push({id:'weekly',label:'Semanal'});
 return out;
}
function configSimDayOptions(frequency){
 if(frequency==='biweekly')return [
  {id:'15_last_day',label:'Día 15 y último del mes'},
  {id:'1_15',label:'Día 1 y 15'},
  {id:'5_20',label:'Día 5 y 20'},
  {id:'10_25',label:'Día 10 y 25'}
 ];
 if(frequency==='weekly'){
  const PF=typeof PulzzoPaymentFrequency!=='undefined'?PulzzoPaymentFrequency:null;
  const days=(PF&&PF.WEEKDAYS)||['lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
  return days.map((d,i)=>({id:'weekly_'+(i+1),label:'Cada '+d}));
 }
 return [
  {id:'1',label:'Día 1'},
  {id:'15',label:'Día 15'},
  {id:'last_day',label:'Último día del mes'}
 ];
}
function configSimDefaultDay(frequency){return frequency==='biweekly'?'15_last_day':frequency==='weekly'?'weekly_1':'1';}
function configSimRules(){try{if(typeof configResolveRules==='function')return configResolveRules(null,configSimToday());}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}return typeof CONFIG_BASE!=='undefined'?Object.assign({},CONFIG_BASE):{};}
function configSimPrefill(base){
 const rules=configSimRules()||{};
 const freq=rules.defaultPaymentFrequency==='biweekly'?'biweekly':'monthly';
 const rate=base==='outstanding_balance'?Number(rules.defaultAnnualInsolutoRate||0.5):Number(rules.defaultAnnualGlobalRate||0.28);
 return {
  base:base==='outstanding_balance'?'outstanding_balance':'global',
  amount:30000,
  termMonths:12,
  annualRate:rate,
  frequency:freq,
  paymentDayOption:configSimDefaultDay(freq),
  startDate:configSimToday(),
  openingFeeMode:rules.openingFeeMode||'upfront'
 };
}
function configSimFee(amount,rules,hint){
 const rate=Number(rules&&rules.openingFeeRate);
 const base=typeof roundToCents==='function'?roundToCents((Number(amount)||0)*(Number.isFinite(rate)?rate:0.05)):Math.round((Number(amount)||0)*(Number.isFinite(rate)?rate:0.05)*100)/100;
 const p=hint||{application:{openingFeeMode:(rules&&rules.openingFeeMode)||'upfront'}};
 if(typeof openingFeeTaxBreakdown==='function'){
  try{
   const hint527=Object.assign({},p||{}, {moneyRulesVersion:'v72.5.27'});
   const rate=Number(rules&&rules.ivaRate);
   hint527.ivaSnapshot={enabled:!(rules&&rules.ivaEnabled===false),rate:Number.isFinite(rate)&&rate>=0?rate:0.16,interestEnabled:!(rules&&rules.ivaInterestEnabled===false),moratoryEnabled:!(rules&&rules.ivaMoratoryEnabled===false)};
   const br=openingFeeTaxBreakdown(hint527,base);if(br&&br.openingFeeAmount!=null)return br;
  }catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
 }
 const ivaRate=(rules&&rules.ivaEnabled===false)?0:Number(rules&&Number.isFinite(Number(rules.ivaRate))?rules.ivaRate:0.16);
 const iva=typeof roundToCents==='function'?roundToCents(base*ivaRate):Math.round(base*ivaRate*100)/100;
 const total=typeof roundToCents==='function'?roundToCents(base+iva):Math.round((base+iva)*100)/100;
 return {openingFeeBaseAmount:base,openingFeeIvaAmount:iva,openingFeeAmount:total};
}
function configSimBuildPatient(spec){
 const rules=configSimRules()||{};
 const amount=Number(spec.amount);
 const term=Math.max(1,Math.round(Number(spec.termMonths)||12));
 const annual=Number(spec.annualRate);
 const base=spec.base==='outstanding_balance'?'outstanding_balance':'global';
 const frequency=spec.frequency==='biweekly'||spec.frequency==='weekly'?spec.frequency:'monthly';
 const day=String(spec.paymentDayOption||configSimDefaultDay(frequency));
 const start=String(spec.startDate||configSimToday()).slice(0,10);
 const fee=configSimFee(amount,rules,{application:{openingFeeMode:rules.openingFeeMode||'upfront'},offer:{}});
 const rateType=rules.interestRateType||'equivalente';
 const mode=rules.openingFeeMode||'upfront';
 return {
  id:'SIM-CONFIG',
  payments:[],receipts:[],timeline:[],preventiveExtensions:[],offerHistory:[],
  paymentSchedule:[],
  patient:{fullName:'Simulación'},
  contract:{signed:true,signedAt:start},
  application:{
   applicationStatus:'contrato_firmado',stage:'Contrato firmado',
   contractSigned:true,contractReady:true,offerAccepted:true,
   procedureAmount:amount,requestedAmount:amount,patientProcedureAmount:amount,procedureCost:amount,providerBaseAmount:amount,
   openingFeeRate:rules.openingFeeRate,openingFeeMode:mode,
   openingFeeAmount:fee.openingFeeAmount,openingFeeBaseAmount:fee.openingFeeBaseAmount,openingFeeIvaAmount:fee.openingFeeIvaAmount,
   interestCalculationBase:base,ordinaryAnnualRate:annual,annualInterestRate:annual*100,
   interestRateType:rateType,termMonths:term,paymentFrequency:frequency,paymentDayOption:day,
   initialInstallments:0,initialPaymentsRequired:0,disbursedAt:start,dispersionDate:start
  },
  offer:{
   status:'aceptada',sent:true,accepted:true,
   procedureAmount:amount,approvedAmount:amount,totalFinancedAmount:amount,providerBaseAmount:amount,
   openingFeeRate:rules.openingFeeRate,openingFeeMode:mode,
   openingFeeAmount:fee.openingFeeAmount,openingFeeBaseAmount:fee.openingFeeBaseAmount,openingFeeIvaAmount:fee.openingFeeIvaAmount,
   interestCalculationBase:base,ordinaryAnnualRate:annual,interestRateType:rateType,
   termMonths:term,paymentFrequency:frequency,paymentDayOption:day,
   initialPaymentMonths:0,initialRequiredPeriods:0,disbursementSchedulePolicyVersion:0
  }
 };
}
function configSimAttachIva(p,rules){
 if(!p)return p;
 const rate=Number(rules&&rules.ivaRate);
 const snap={enabled:!(rules&&rules.ivaEnabled===false),rate:Number.isFinite(rate)&&rate>=0?rate:0.16,interestEnabled:!(rules&&rules.ivaInterestEnabled===false),moratoryEnabled:!(rules&&rules.ivaMoratoryEnabled===false)};
 p.moneyRulesVersion='v72.5.27';
 p.ivaSnapshot=snap;
 if(p.application){p.application.moneyRulesVersion='v72.5.27';p.application.ivaSnapshot=snap;}
 if(p.offer){p.offer.moneyRulesVersion='v72.5.27';p.offer.ivaSnapshot=snap;}
 return p;
}
function configSimCompute(spec){
 if(!configSimCanOpen())return {ok:false,error:'Solo el administrador puede simular la tabla en Configuración.'};
 const amount=Number(spec&&spec.amount);
 const annual=Number(spec&&spec.annualRate);
 const term=Number(spec&&spec.termMonths);
 if(!(amount>0)||!Number.isFinite(amount))return {ok:false,error:'Indica un monto mayor que cero.'};
 if(!(term>=1)||!Number.isFinite(term))return {ok:false,error:'Indica un plazo de al menos 1 mes.'};
 if(!(annual>0)||!Number.isFinite(annual)||annual>1)return {ok:false,error:'Indica una tasa anual mayor que 0% y hasta 100%.'};
 if(spec.startDate&&typeof configValidDate==='function'&&!configValidDate(String(spec.startDate).slice(0,10)))return {ok:false,error:'Indica una fecha de inicio válida.'};
 const p=configSimAttachIva(configSimBuildPatient(spec),configSimRules());
 const terms=typeof dispersionTerms==='function'?dispersionTerms(p):{};
 const rows=typeof dispersionBuildSchedule==='function'?dispersionBuildSchedule(p):[];
 const fee=p.offer.openingFeeAmount;
 const cuota=rows.map(x=>Number(x.totalPayment||x.payment||0));
 const capital=rows.map(x=>Number(x.capital||0));
 const interest=rows.map(x=>Number(x.interest||0));
 const iva=rows.map(x=>Number(x.interestIva||0));
 const commission=rows.map(x=>Number(x.commission||0));
 const sum=arr=>arr.reduce((a,b)=>a+b,0);
 return {
  ok:true,rows,terms,patientId:p.id,inCatalog:false,
  fee,feeBase:p.offer.openingFeeBaseAmount,feeIva:p.offer.openingFeeIvaAmount,
  feeMode:p.offer.openingFeeMode,amount,annualRate:annual,termMonths:term,
  frequency:p.offer.paymentFrequency,paymentDayOption:p.offer.paymentDayOption,
  startDate:p.application.dispersionDate,base:p.offer.interestCalculationBase,
  totals:{cuota:sum(cuota),capital:sum(capital),interest:sum(interest),iva:sum(iva),commission:sum(commission)}
 };
}
function configSimSection(rules){
 const E=typeof configEscape==='function'?configEscape:s=>String(s??'');
 const g=configSimPrefill('global');
 const i=configSimPrefill('outstanding_balance');
 const pct=v=>((Number(v)||0)*100).toFixed(2).replace(/\.00$/,'')+'%';
 return `<section class="cfg-policy cfg-rules-card cfg-prod-card" id="cfg-sim-section"><div class="cfg-rules-head"><div><h3>Tabla de amortización de prueba</h3><p class="cfg-helper">Prueba cómo queda la tabla con el motor de los créditos reales. No se guarda, no crea créditos y no queda en el historial. No es una oferta.</p></div></div><div class="info-grid">${configSimCanOpen()?`<article class="cfg-sim-card"><h4>Global</h4><p class="cfg-helper">Tasa vigente ${E(pct(g.annualRate))}.</p><button type="button" class="btn btn-secondary btn-sm" data-config-sim="global" onclick="configSimOpen('global')">Simular tabla</button></article><article class="cfg-sim-card"><h4>Saldos insolutos</h4><p class="cfg-helper">Tasa vigente ${E(pct(i.annualRate))}.</p><button type="button" class="btn btn-secondary btn-sm" data-config-sim="outstanding_balance" onclick="configSimOpen('outstanding_balance')">Simular tabla</button></article>`:'<p role="alert">Solo el administrador puede simular la tabla en Configuración.</p>'}</div><div id="cfg-sim-panel" hidden></div></section>`;
}
function configSimReadForm(){
 const val=id=>(typeof document!=='undefined'&&document.getElementById(id)?document.getElementById(id).value:'');
 const annualRaw=val('cfg-sim-rate');
 const annual=Number(String(annualRaw).replace(',','.'));
 return {
  base:val('cfg-sim-base')||'global',
  amount:Number(String(val('cfg-sim-amount')).replace(/[,$]/g,'')),
  termMonths:Number(val('cfg-sim-term')),
  annualRate:annual>1?annual/100:annual,
  frequency:val('cfg-sim-frequency')||'monthly',
  paymentDayOption:val('cfg-sim-day'),
  startDate:val('cfg-sim-start')
 };
}
function configSimFormHtml(spec){
 const E=typeof configEscape==='function'?configEscape:s=>String(s??'');
 const s=Object.assign({},configSimPrefill(spec.base||'global'),spec||{});
 const freqs=configSimFrequencies();
 const days=configSimDayOptions(s.frequency);
 if(!days.some(d=>d.id===s.paymentDayOption))s.paymentDayOption=configSimDefaultDay(s.frequency);
 const ratePct=((Number(s.annualRate)||0)*100).toFixed(2).replace(/\.00$/,'');
 const opt=(list,cur)=>list.map(o=>`<option value="${E(o.id)}" ${o.id===cur?'selected':''}>${E(o.label)}</option>`).join('');
 return `<form id="cfg-sim-form" class="cfg-sim-form" onsubmit="configSimShow();return false;"><input type="hidden" id="cfg-sim-base" value="${E(s.base)}"><div class="info-grid"><label class="field" for="cfg-sim-amount"><span>Monto</span><input id="cfg-sim-amount" type="number" min="1" step="0.01" value="${E(s.amount)}"></label><label class="field" for="cfg-sim-term"><span>Plazo (meses)</span><input id="cfg-sim-term" type="number" min="1" step="1" value="${E(s.termMonths)}"></label><label class="field" for="cfg-sim-rate"><span>Tasa anual (%)</span><input id="cfg-sim-rate" type="number" min="0.01" max="100" step="0.01" value="${E(ratePct)}"></label><label class="field" for="cfg-sim-frequency"><span>Frecuencia</span><select id="cfg-sim-frequency" onchange="configSimRefreshDays()">${opt(freqs,s.frequency)}</select></label><label class="field" for="cfg-sim-day"><span>Día de pago</span><select id="cfg-sim-day">${opt(days,s.paymentDayOption)}</select></label><label class="field" for="cfg-sim-start"><span>Fecha de inicio</span><input id="cfg-sim-start" type="date" value="${E(s.startDate)}"></label></div><p class="cfg-helper">La tabla usa el mismo cálculo que un crédito real con estos datos. Cambiar los campos no modifica la configuración ni ningún expediente.</p><div class="cfg-sim-actions"><button type="submit" class="btn btn-primary btn-sm">Ver tabla</button></div></form><div id="cfg-sim-result"></div>`;
}
function configSimTableHtml(result){
 const E=typeof configEscape==='function'?configEscape:s=>String(s??'');
 if(!result||!result.ok)return `<p role="alert">${E(result&&result.error||'No se pudo calcular la tabla.')}</p>`;
 const rows=result.rows||[];
 const body=rows.map((row,i)=>{
  const fecha=row.currentDueDate||row.dueDate||'';
  const fechaTxt=typeof formatMaybeDate==='function'?formatMaybeDate(fecha):fecha;
  return `<tr><td>${i+1}</td><td>${E(fechaTxt)}</td><td>${E(configSimMoney(row.totalPayment||row.payment||0))}</td><td>${E(configSimMoney(row.capital||0))}</td><td>${E(configSimMoney(row.interest||0))}</td><td>${E(configSimMoney(row.interestIva||0))}</td><td>${E(configSimMoney(row.commission||0))}</td><td>${E(configSimMoney(row.balanceEnd||0))}</td></tr>`;
 }).join('');
 const t=result.totals||{};
 const foot=`<tr><th scope="row" colspan="2">Totales</th><td>${E(configSimMoney(t.cuota||0))}</td><td>${E(configSimMoney(t.capital||0))}</td><td>${E(configSimMoney(t.interest||0))}</td><td>${E(configSimMoney(t.iva||0))}</td><td>${E(configSimMoney(t.commission||0))}</td><td></td></tr>`;
 const baseLabel=result.base==='outstanding_balance'?'Saldos insolutos':'Global';
 const freqLabel=(configSimFrequencies().find(f=>f.id===result.frequency)||{}).label||result.frequency;
 return `<div class="cfg-sim-table-wrap"><p class="cfg-helper"><strong>${E(baseLabel)}</strong> · ${E(configSimMoney(result.amount))} · ${E(result.termMonths)} meses · ${(result.annualRate*100).toFixed(2).replace(/\.00$/,'')}% · ${E(freqLabel)}. Comisión de apertura: <strong>${E(configSimMoney(result.fee))}</strong>.</p><div class="table-wrap"><table class="portfolio-table" id="cfg-sim-table"><thead><tr><th>#</th><th>Fecha</th><th>Cuota</th><th>Capital</th><th>Interés</th><th>IVA</th><th>Comisión</th><th>Saldo</th></tr></thead><tbody>${body||'<tr><td colspan="8">Sin cuotas.</td></tr>'}</tbody><tfoot>${foot}</tfoot></table></div><p class="cfg-sim-legend">Simulación, no es oferta</p><button type="button" class="btn btn-secondary btn-sm" id="cfg-sim-pdf" onclick="configSimDownloadPdf()">Descargar PDF</button></div>`;
}
function configSimPanelHtml(spec,result){
 const title=spec&&spec.base==='outstanding_balance'?'Simular tabla · Saldos insolutos':'Simular tabla · Global';
 return `<div class="cfg-sim-panel-body"><div class="cfg-rules-head"><div><h3>${title}</h3></div><button type="button" class="btn btn-secondary btn-sm" onclick="configSimClose()">Cerrar</button></div>${configSimFormHtml(spec||{})}${result?configSimTableHtml(result):''}</div>`;
}
function configSimMount(html){
 const box=typeof document!=='undefined'?document.getElementById('cfg-sim-panel'):null;
 if(box){box.hidden=false;box.innerHTML=html;box.scrollIntoView?.({block:'start'});return true;}
 if(typeof modal==='function'){modal(html);return true;}
 return false;
}
function configSimOpen(base){
 if(!configSimCanOpen())return false;
 const spec=configSimPrefill(base);
 configSimLast=spec;
 configSimMount(configSimPanelHtml(spec));
 return true;
}
function configSimClose(){
 const box=typeof document!=='undefined'?document.getElementById('cfg-sim-panel'):null;
 if(box){box.hidden=true;box.innerHTML='';}
 if(typeof closeModal==='function')try{closeModal();}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
 return true;
}
function configSimRefreshDays(){
 const freq=typeof document!=='undefined'&&document.getElementById('cfg-sim-frequency')?document.getElementById('cfg-sim-frequency').value:'monthly';
 const day=document.getElementById('cfg-sim-day');
 if(!day)return;
 const cur=day.value;
 const days=configSimDayOptions(freq);
 const E=typeof configEscape==='function'?configEscape:s=>String(s??'');
 const next=days.some(d=>d.id===cur)?cur:configSimDefaultDay(freq);
 day.innerHTML=days.map(o=>`<option value="${E(o.id)}" ${o.id===next?'selected':''}>${E(o.label)}</option>`).join('');
}
function configSimShow(){
 if(!configSimCanOpen())return false;
 const spec=configSimReadForm();
 const result=configSimCompute(spec);
 configSimLast=Object.assign({},spec,{result});
 const resultBox=typeof document!=='undefined'?document.getElementById('cfg-sim-result'):null;
 const html=configSimTableHtml(result);
 if(resultBox)resultBox.innerHTML=html;
 else configSimMount(configSimPanelHtml(spec,result));
 if(!result.ok&&typeof toast==='function')toast(result.error);
 return result;
}
function configSimDocCells(result){
 const rows=result.rows||[];
 const body=rows.map((row,i)=>{
  const fecha=row.currentDueDate||row.dueDate||'';
  const fechaTxt=typeof formatMaybeDate==='function'?formatMaybeDate(fecha):fecha;
  return [String(i+1),String(fechaTxt),configSimMoney(row.totalPayment||row.payment||0),configSimMoney(row.capital||0),configSimMoney(row.interest||0),configSimMoney(row.interestIva||0),configSimMoney(row.commission||0),configSimMoney(row.balanceEnd||0)];
 });
 const t=result.totals||{};
 const foot=[configSimMoney(t.cuota||0),configSimMoney(t.capital||0),configSimMoney(t.interest||0),configSimMoney(t.iva||0),configSimMoney(t.commission||0)];
 return {body,foot};
}
function configSimPdfHtml(result){
 const cells=configSimDocCells(result);
 const baseLabel=result.base==='outstanding_balance'?'Saldos insolutos':'Global';
 const freqLabel=(configSimFrequencies().find(f=>f.id===result.frequency)||{}).label||result.frequency;
 const cols=[{label:'#'},{label:'Fecha'},{label:'Cuota',num:true},{label:'Capital',num:true},{label:'Interés',num:true},{label:'IVA',num:true},{label:'Comisión',num:true},{label:'Saldo',num:true}];
 const table={cols,rows:cells.body,wide:true};
 if(cells.body.length)table.foot=[{text:'Totales',head:true,span:2},...cells.foot.map(text=>({text,num:true})),{text:''}];
 const blocks=[{table}];
 if(!cells.body.length)blocks.push({note:'Sin cuotas.'});
 return PulzzoDoc.build({kind:'simulacion',tabTitle:'Simulación de tabla de amortización · Pulzzo',title:'Tabla de amortización',legend:'Simulación, no es oferta',printLabel:'Descargar PDF',
  meta:[['Tipo de amortización',baseLabel],['Monto',configSimMoney(result.amount)],['Plazo',result.termMonths+' meses'],['Tasa anual',(result.annualRate*100).toFixed(2).replace(/\.00$/,'')+'%'],['Frecuencia',freqLabel],['Comisión de apertura',configSimMoney(result.fee)]],
  blocks},'window');
}
function configSimDownloadPdf(){
 if(!configSimCanOpen())return false;
 const result=(configSimLast&&configSimLast.result)||configSimCompute(configSimReadForm());
 if(!result||!result.ok){if(typeof toast==='function')toast(result&&result.error||'No hay tabla para descargar.');return false;}
 if(typeof window==='undefined'||typeof window.open!=='function')return {ok:true,html:configSimPdfHtml(result),legend:'Simulación, no es oferta'};
 const win=window.open('','_blank');
 if(!win){if(typeof toast==='function')toast('Permite ventanas emergentes para descargar el PDF.');return false;}
 win.document.open();win.document.write(configSimPdfHtml(result));win.document.close();
 return true;
}
var configSimLast=null;

if(typeof document!=='undefined'&&document.addEventListener){
 document.addEventListener('input',e=>{if(e.target&&/^offer(AnnualInterestRate|TermMonths|ApprovedAmount)$/.test(e.target.id||''))configOfferLimitCheck();},true);
 document.addEventListener('change',e=>{if(e.target&&/^offer/.test(e.target.id||''))configOfferLimitCheck();},true);
 if(typeof MutationObserver==='function'&&document.body)new MutationObserver(()=>{if(document.getElementById('offerTermMonths')&&!document.getElementById('offerLimitWarning'))configOfferLimitCheck();}).observe(document.body,{childList:true,subtree:true});
}

// v72.5.27.5 (AP, 4/12/2026: «Sí, súbelo a $0.80»): el límite de abajo de la última cuota Insoluto pasa de $0.30 a $0.80.
// Si este navegador guardó 0.30 sin que ningún administrador lo cambiara (todas las versiones que lo traen dejan 0.30 igual que antes),
// se agrega UNA versión de sistema al historial con 0.80. Si un administrador lo cambió, se conserva su valor. No se borra ni se edita nada.
function configMigrateInsolutoBelow(){
 try{
  if(typeof localStorage==='undefined'||!localStorage.getItem(CONFIG_STORAGE_KEY))return false;
  const key='insolutoLastCuotaBelow',state=configRead();
  const withKey=state.versions.filter(v=>v.patch&&Object.prototype.hasOwnProperty.call(v.patch,key));
  if(!withKey.length)return false;
  if(!withKey.every(v=>v.patch[key]===0.3&&v.previousValues&&v.previousValues[key]===0.3&&v.actorId!=='system'))return false;
  const effectiveDate=[today(),...withKey.map(v=>v.effectiveDate)].sort().pop();
  const original=localStorage.getItem(CONFIG_STORAGE_KEY);
  const version={patch:{[key]:0.8},scope:'newonly',effectiveDate,selectedIds:[],excludedIds:configCreditIds(),authorizationReference:'',authorizationConfirmed:false,affectedIds:[],beforeRules:[],previousValues:{[key]:0.3},id:'config-v'+(state.revision+1),createdAt:new Date().toISOString(),actorId:'system',createdBy:'Sistema · cambio aprobado por AP (04/12/2026): el límite de abajo de la última cuota Insoluto pasa de $0.30 a $0.80',previousVersion:'config-v'+state.revision};
  const next={schema:1,revision:state.revision+1,versions:[...state.versions,version]};
  configValidatePatch(version.patch);
  if(localStorage.getItem(CONFIG_STORAGE_KEY)!==original)return false;
  localStorage.setItem(CONFIG_STORAGE_KEY,JSON.stringify(next));
  return localStorage.getItem(CONFIG_STORAGE_KEY)===JSON.stringify(next);
 }catch(error){try{console.error('Pulzzo',error);}catch(_log){}return false;}
}
configMigrateInsolutoBelow();
