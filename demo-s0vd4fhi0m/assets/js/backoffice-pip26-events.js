/* PIP-26 · delegación de manejadores en línea.
   CSP bloquea onclick/oninput/... en línea. Este archivo lee el mismo texto del atributo
   y lo ejecuta con un intérprete acotado, sin eval ni new Function.
   No cambia las funciones de negocio: las llama igual que el atributo. */
(function(){
 'use strict';
 if(globalThis.__pulzzoPip26Events)return;
 globalThis.__pulzzoPip26Events=true;

 function tokenize(src){
  const tokens=[];
  let i=0;
  const s=String(src||'');
  while(i<s.length){
   const c=s[i];
   if(/\s/.test(c)){i++;continue;}
   if(c==='/' && s[i+1]!=='/' && s[i+1]!=='*'){
    // regex literal if previous token isn't a value
    const prev=tokens[tokens.length-1];
    const regexOk=!prev || ['op','punc'].includes(prev.type) && prev.value!==')' && prev.value!==']';
    if(regexOk){
     let j=i+1, esc=false, cls=false;
     while(j<s.length){
      const ch=s[j];
      if(esc){esc=false;j++;continue;}
      if(ch==='\\'){esc=true;j++;continue;}
      if(ch==='[')cls=true;
      else if(ch===']')cls=false;
      else if(ch==='/' && !cls)break;
      j++;
     }
     if(j<s.length && s[j]==='/'){
      let k=j+1;
      while(k<s.length && /[a-z]/i.test(s[k]))k++;
      tokens.push({type:'regex',value:s.slice(i,k)});
      i=k;continue;
     }
    }
   }
   if(c==='"' || c==="'"){
    let j=i+1, out='';
    while(j<s.length){
     if(s[j]==='\\'){out+=s[j+1]||'';j+=2;continue;}
     if(s[j]===c)break;
     out+=s[j];j++;
    }
    tokens.push({type:'string',value:out});
    i=j+1;continue;
   }
   if(/[0-9]/.test(c) || (c==='.' && /[0-9]/.test(s[i+1]||''))){
    let j=i;
    while(j<s.length && /[0-9.]/.test(s[j]))j++;
    tokens.push({type:'number',value:Number(s.slice(i,j))});
    i=j;continue;
   }
   if(/[A-Za-z_$]/.test(c)){
    let j=i+1;
    while(j<s.length && /[A-Za-z0-9_$]/.test(s[j]))j++;
    tokens.push({type:'id',value:s.slice(i,j)});
    i=j;continue;
   }
   const three=s.slice(i,i+3);
   if(three==='==='){tokens.push({type:'op',value:'==='});i+=3;continue;}
   const two=s.slice(i,i+2);
   if(['&&','||','==','!=','<=','>=','?.','++','=>'].includes(two)){tokens.push({type:'op',value:two});i+=2;continue;}
   if('=<>!+-*/%?:.,;(){}[]'.includes(c)){tokens.push({type: '.,;(){}[]'.includes(c)?'punc':'op',value:c});i++;continue;}
   throw new Error('token '+c);
  }
  return tokens;
 }

 function Parser(tokens, el, event){
  this.t=tokens; this.i=0; this.el=el; this.event=event;
 }
 Parser.prototype.peek=function(){return this.t[this.i];};
 Parser.prototype.next=function(){return this.t[this.i++];};
 Parser.prototype.match=function(value){const t=this.peek(); if(t && t.value===value){this.i++; return true;} return false;};
 Parser.prototype.expect=function(value){if(!this.match(value)) throw new Error('expected '+value);};

 Parser.prototype.program=function(){
  const results=[];
  while(this.peek()){
   if(this.match(';')) continue;
   results.push(this.statement());
   this.match(';');
  }
  return results;
 };
 Parser.prototype.statement=function(){
  const t=this.peek();
  if(!t) return undefined;
  if(t.type==='id' && t.value==='if'){this.next(); this.expect('('); const cond=this.expression(); this.expect(')'); const body=this.statement(); if(cond) return this.execStatement(body); return undefined;}
  if(t.type==='id' && t.value==='const'){this.next(); const name=this.next(); this.expect('='); const value=this.expression(); this.locals=this.locals||{}; this.locals[name.value]=value; return value;}
  if(t.type==='id' && t.value==='return'){this.next(); if(this.peek() && this.peek().value!==';') this.expression(); return {returned:true};}
  // assignment?
  const save=this.i;
  try{
   const left=this.memberTarget();
   if(this.peek() && this.peek().value==='=' && !(this.t[this.i+1] && this.t[this.i+1].value==='=')){
    this.next();
    const value=this.expression();
    this.assign(left,value);
    return value;
   }
  }catch(error){/* fall through */}
  this.i=save;
  return this.expression();
 };
 Parser.prototype.execStatement=function(v){return v;};

 Parser.prototype.memberTarget=function(){
  let node=this.primaryRef();
  while(true){
   if(this.match('?.')){
    if(this.peek() && this.peek().value==='('){
     this.next();
     const args=this.argsRaw();
     this.expect(')');
     node={kind:'call',base:node,args:args,optional:true};
     continue;
    }
    const prop=this.next();
    node={kind:'member',base:node,prop:prop.value,optional:true};
    continue;
   }
   if(this.match('.')){
    const prop=this.next();
    node={kind:'member',base:node,prop:prop.value};
    continue;
   }
   if(this.match('[')){
    const idx=this.expression();
    this.expect(']');
    node={kind:'member',base:node,prop:idx};
    continue;
   }
   if(this.peek() && this.peek().value==='('){
    this.next();
    const args=this.argsRaw();
    this.expect(')');
    node={kind:'call',base:node,args:args};
    continue;
   }
   break;
  }
  return node;
 };
 Parser.prototype.primaryRef=function(){
  const t=this.next();
  if(!t) throw new Error('eof');
  if(t.type==='id'){
   if(t.value==='this') return {kind:'this'};
   if(t.value==='event') return {kind:'event'};
   return {kind:'id',name:t.value};
  }
  if(t.value==='('){const e=this.expression(); this.expect(')'); return {kind:'value',value:e};}
  throw new Error('ref');
 };

 Parser.prototype.expression=function(){return this.ternary();};
 Parser.prototype.ternary=function(){
  const cond=this.or();
  if(this.match('?')){
   const a=this.expression();
   this.expect(':');
   const b=this.expression();
   return cond?a:b;
  }
  return cond;
 };
 Parser.prototype.or=function(){
  let left=this.and();
  while(this.match('||')){const right=this.and(); left=left||right;}
  return left;
 };
 Parser.prototype.and=function(){
  let left=this.equality();
  while(this.match('&&')){const right=this.equality(); left=left&&right;}
  return left;
 };
 Parser.prototype.equality=function(){
  let left=this.comparison();
  while(this.peek() && ['===','==','!=','!=='].includes(this.peek().value)){
   const op=this.next().value; const right=this.comparison();
   if(op==='===') left=left===right;
   else if(op==='==') left=left==right;
   else if(op==='!==') left=left!==right;
   else left=left!=right;
  }
  return left;
 };
 Parser.prototype.comparison=function(){
  let left=this.additive();
  while(this.peek() && ['<','>','<=','>='].includes(this.peek().value)){
   const op=this.next().value; const right=this.additive();
   if(op==='<') left=left<right;
   else if(op==='>') left=left>right;
   else if(op==='<=') left=left<=right;
   else left=left>=right;
  }
  return left;
 };
 Parser.prototype.additive=function(){
  let left=this.unary();
  while(this.peek() && (this.peek().value==='+'||this.peek().value==='-')){
   const op=this.next().value; const right=this.unary();
   left=op==='+'?left+right:left-right;
  }
  return left;
 };
 Parser.prototype.unary=function(){
  if(this.match('!')) return !this.unary();
  if(this.match('-')) return -this.unary();
  return this.callMember();
 };
 Parser.prototype.callMember=function(){
  let node=this.atom();
  while(true){
   if(this.match('?.')){
    if(this.match('(')){const args=this.args(); this.expect(')'); const fn=this.resolve(node); node=fn?fn.value:undefined; if(typeof node==='function') node=node.apply(fn&&fn.thisArg,args); continue;}
    const prop=this.next();
    const base=this.resolve(node);
    const obj=base && base.value;
    node={kind:'value',value:obj==null?undefined:obj[prop.value], thisArg:obj};
    continue;
   }
   if(this.match('.')){
    const prop=this.next();
    const base=this.resolve(node);
    const obj=base?base.value:undefined;
    node={kind:'value',value:obj==null?undefined:obj[prop.value], thisArg:obj};
    continue;
   }
   if(this.match('[')){
    const idx=this.expression(); this.expect(']');
    const base=this.resolve(node); const obj=base?base.value:undefined;
    node={kind:'value',value:obj==null?undefined:obj[idx], thisArg:obj};
    continue;
   }
   if(this.match('(')){
    const args=this.args(); this.expect(')');
    const fn=this.resolve(node);
    if(!fn || typeof fn.value!=='function') throw new Error('not a function');
    node={kind:'value',value:fn.value.apply(fn.thisArg===undefined?(this.scope||globalThis):fn.thisArg,args)};
    continue;
   }
   break;
  }
  return this.resolve(node).value;
 };
 Parser.prototype.args=function(){
  const args=[];
  if(this.peek() && this.peek().value===')') return args;
  while(true){
   args.push(this.expression());
   if(this.match(',')) continue;
   break;
  }
  return args;
 };
 Parser.prototype.argsRaw=function(){
  const args=[];
  if(this.peek() && this.peek().value===')') return args;
  while(true){
   const start=this.i;
   let depth=0;
   while(this.peek()){
    const v=this.peek().value;
    if(v==='('||v==='['||v==='{') depth++;
    else if(v===')'||v===']'||v==='}'){
     if(depth===0) break;
     depth--;
    }else if(v===',' && depth===0) break;
    this.i++;
   }
   args.push({start,end:this.i});
   if(this.match(',')) continue;
   break;
  }
  return args;
 };
 Parser.prototype.evalRawArgs=function(args){
  return args.map(span=>{
   const saved=this.i;
   this.i=span.start;
   const value=this.expression();
   this.i=saved;
   return value;
  });
 };
 Parser.prototype.atom=function(){
  const t=this.peek();
  if(!t) throw new Error('atom eof');
  if(t.type==='string'){this.next(); return {kind:'value',value:t.value};}
  if(t.type==='number'){this.next(); return {kind:'value',value:t.value};}
  if(t.type==='regex'){this.next();
   const m=t.value.match(/^\/(.*)\/([a-z]*)$/);
   return {kind:'value',value:new RegExp(m[1],m[2])};
  }
  if(t.value==='('){
   const save=this.i;
   this.next();
   if(this.match(')')){
    if(this.match('=>')){
     const body=this.expression();
     return {kind:'value',value:function(){return body;}};
    }
   }
   this.i=save;
   this.next();
   const e=this.expression(); this.expect(')'); return {kind:'value',value:e};
  }
  if(t.value==='{'){this.next(); const obj={};
   if(!this.match('}')){
    while(true){
     const key=this.next();
     this.expect(':');
     obj[key.value]=this.expression();
     if(this.match(',')) continue;
     this.expect('}'); break;
    }
   }
   return {kind:'value',value:obj};
  }
  if(t.type==='id'){
   this.next();
   if(t.value==='true') return {kind:'value',value:true};
   if(t.value==='false') return {kind:'value',value:false};
   if(t.value==='null') return {kind:'value',value:null};
   if(t.value==='undefined') return {kind:'value',value:undefined};
   if(t.value==='this') return {kind:'this'};
   if(t.value==='event') return {kind:'event'};
   return {kind:'id',name:t.value};
  }
  throw new Error('atom '+t.value);
 };
 Parser.prototype.resolve=function(node){
  if(!node || node.kind==='value') return node||{kind:'value',value:undefined};
  if(node.kind==='this') return {kind:'value',value:this.el, thisArg:this.el};
  if(node.kind==='event') return {kind:'value',value:this.event, thisArg:this.event};
  if(node.kind==='id'){
   if(this.locals && Object.prototype.hasOwnProperty.call(this.locals,node.name)) return {kind:'value',value:this.locals[node.name]};
   const scope=this.scope||globalThis;
   if(node.name==='$') return {kind:'value',value:scope.$||globalThis.$};
   return {kind:'value',value:scope[node.name], thisArg:scope};
  }
  if(node.kind==='member'){
   const base=this.resolve(node.base);
   const obj=base.value;
   if(obj==null && node.optional) return {kind:'value',value:undefined};
   return {kind:'value',value:obj==null?undefined:obj[node.prop], thisArg:obj};
  }
  if(node.kind==='call'){
   const base=this.resolve(node.base);
   if(node.optional && (base==null || base.value==null)) return {kind:'value',value:undefined};
   if(!base || typeof base.value!=='function') throw new Error('not a function');
   const args=this.evalRawArgs(node.args||[]);
   return {kind:'value',value:base.value.apply(base.thisArg===undefined?(this.scope||globalThis):base.thisArg,args), thisArg:undefined};
  }
  return {kind:'value',value:undefined};
 };
 const LEXICAL_ASSIGN={
  dispersionTableView:function(v){ try{ dispersionTableView=v; }catch(e){ globalThis.dispersionTableView=v; } },
  dispersionExpandedRows:function(v){ try{ dispersionExpandedRows=v; }catch(e){ globalThis.dispersionExpandedRows=v; } }
 };
 Parser.prototype.assign=function(left,value){
  if(left.kind==='id'){
   if(this.locals && Object.prototype.hasOwnProperty.call(this.locals,left.name)){this.locals[left.name]=value; return;}
   const target=this.scope||globalThis;
   // Variables `let` de nivel superior (no son propiedades de window): se asignan por nombre.
   if(target===globalThis && LEXICAL_ASSIGN[left.name]){ LEXICAL_ASSIGN[left.name](value); return; }
   target[left.name]=value; return;
  }
  if(left.kind==='member'){
   const base=this.resolve(left.base).value;
   if(base!=null) base[left.prop]=value;
   return;
  }
  throw new Error('assign');
 };

 const ALLOWED_CALLS=new Set([
  '$','JSON.stringify','Number','String',
  'document.getElementById','event.preventDefault','event.stopPropagation',
  'setTimeout','window.open','window.openPatientProfile',
  'click','remove','insertAdjacentHTML','test',
  'this.classList.toggle','this.closest','this.parentElement.querySelector',
  'toggleTodos','toggleExpand',
  'PulzzoV1.addPhaseRow','PulzzoV1.downloadDoctorQr','PulzzoV1.releasePhaseFromDom','PulzzoV1.saveDoctorReferralSettingsFromForm','PulzzoV1.savePhasesFromDom','PulzzoV1.savePunctualFromDom','PulzzoV1.syncPhasePanel',
  'PulzzoStaffAdminUI.activeChanged','PulzzoStaffAdminUI.cancelNewRole','PulzzoStaffAdminUI.closeEditor','PulzzoStaffAdminUI.confirmActive','PulzzoStaffAdminUI.copyInvitation','PulzzoStaffAdminUI.dismissInvitation','PulzzoStaffAdminUI.filter','PulzzoStaffAdminUI.inviteUser','PulzzoStaffAdminUI.newRole','PulzzoStaffAdminUI.ovExpiry','PulzzoStaffAdminUI.ovScope','PulzzoStaffAdminUI.ovToggle','PulzzoStaffAdminUI.previewUser','PulzzoStaffAdminUI.reactivate','PulzzoStaffAdminUI.reassignInCrm','PulzzoStaffAdminUI.roleStepBy','PulzzoStaffAdminUI.saveLimits','PulzzoStaffAdminUI.saveRole','PulzzoStaffAdminUI.saveUser','PulzzoStaffAdminUI.selectRole','PulzzoStaffAdminUI.selectUser','PulzzoStaffAdminUI.setArea','PulzzoStaffAdminUI.setGrant','PulzzoStaffAdminUI.setPage','PulzzoStaffAdminUI.setPageSize','PulzzoStaffAdminUI.setRoleStep','PulzzoStaffAdminUI.setStep','PulzzoStaffAdminUI.setTab','PulzzoStaffAdminUI.stepBy',
  'addOfferProcedure','addPatientOtherDocument','addProc','approvePatient',
  'backToPatientProfiles','backToPatientRequests','backToProviders',
  'backofficePatientDocAction','backofficePatientDocReject',
  'calculateOfferMonthlyPayment','cancelPatientPersonalEdit','cancelReferencesEdit',
  'carteraApplyForgivenessUi','carteraBorrarPruebas','carteraCampaignSelectFiltered','carteraCampaignToggle','carteraChoose','carteraChooseForgiveness','carteraChooseModality','carteraCloseHost','carteraConfigChoose','carteraConfirmBorrarPruebas','carteraConfirmCampaign','carteraConfirmCurrent','carteraCopyContact','carteraDownloadReceipt','carteraDownloadStoredReceipt','carteraFormatAmountField','carteraInvalidateRestructurePreview','carteraMarkWhatsapp','carteraOpenAgreement','carteraOpenCampaign','carteraOpenContact','carteraOpenMailPreview','carteraOpenMailRules','carteraOpenNote','carteraOpenPayment','carteraOpenProfileRow','carteraOpenReceiptPreview','carteraOpenReconcilePayment','carteraOpenWhatsapp','carteraPrintReceipt','carteraReconcilePayment','carteraRefreshCampaignDialog','carteraRegenerarPruebas','carteraRegisterPayment','carteraRememberFile','carteraRunMailNow','carteraRunPreview','carteraSaveAgreement','carteraSaveCobranzaSettings','carteraSaveContact','carteraSetModoPruebas',
  'chooseReviewVersion','clearOfferMonthlyManual','clearOfferProviderLink','clearPatientRequestFilters',
  'closeDocumentReview','closeModal',
  'configCrmSave','configInvalidatePreview','configOpenCrmRedistribute','configOpenVersion','configOpenVersionFor','configSelectTab','configShowPreview','configSimClose','configSimDownloadPdf','configSimOpen','configSimRefreshDays','configSimShow','configSubmit','configSyncScope',
  'confirmCorrection','confirmInitial','confirmNote','confirmPatientReopen','confirmReject',
  'contractSaveBaseDocument','contractSaveSignedDocument',
  'crmAgendaOpen','crmAgendaSetFilter','crmAgendaSetOwner',
  'dashboardOpenPriority','datosEjemploBorrar','datosEjemploCargar','datosEjemploConfirmBorrar',
  'dispersionApplyPayment','dispersionBeneficiaryRowHtml','dispersionDownloadAmortizationPdf','dispersionInvalidateSettlementQuote','dispersionManageActionApply','dispersionMarkProviderDispersed','dispersionOpenManagePaymentModal','dispersionOpenReceiptReversal','dispersionReverseReceipt','dispersionSaveBeneficiariesFromDom','dispersionSimulateEarlySettlement','dispersionSwitchDemo','dispersionToggleAmortizationDetail','dispersionUpdatePaymentTypeUI','dispersionUpdateProviderReceiptName',
  'downloadSimulatedDoc','fmtMoney','formatMxReferencePhoneInput','formatOfferMoneyInput',
  'insightsAssignKam','insightsExport','insightsFilterActivity','insightsOpenGoals','insightsOpenPerformance','insightsOpenResult','insightsSetMetricsTab','insightsSetPanelPeriod','insightsSubmitActivity','insightsSubmitGoals','insightsTogglePerformance',
  'markOffer','markOfferMonthlyManual',
  'modoPruebasBorrar','modoPruebasConfirmBorrar','modoPruebasCreateSolicitud','modoPruebasOpenNuevaSolicitud','modoPruebasSet',
  'offerApplyConfiguredRate',
  'openCorrection','openDashboardFinancialDetail','openDashboardMetricDetail','openDashboardRecord','openDashboardSlaModal','openDocumentReview','openEditProcedureModal','openNote','openPatientProfileRequest','openPatientReopen','openPatientRequestDetail','openProviderFromChart','openReject','openReviewCase',
  'parseOfferNumber','portfolioSaveConcentrationConfig',
  'providerApprove','providerFiscal','providerReject','providerSimple',
  'refreshOfferCalculations','removeOfferProcedure','removeProc','renderPatientDetail',
  'reviewCorrectionAction','reviewDocumentAction',
  'saveDocumentRejectModal','savePatientDocCorrection','savePatientOffer','savePatientReferences','savePersonalDataEdit','saveProcedureEdit',
  'selectProcedureProviderIdentity','selectReviewAttachment',
  'setBureauDashboardTab','setDashboardPeriod','setDispersionInnerTab','setOfferProviderId','setPatientDetailTab','setPatientProfileTab','setPatientProfilesSearch','setPatientProfilesStatus','setPatientRequestPage','setReapply','setSidebarOpen','setView',
  'startPatientPersonalEdit','startReferencesEdit',
  'syncOfferProcedureAmount','syncOfferProcedureName','syncOfferProviderProcedure','syncOfferProviderAmount',
  'toast','toggleDocumentSecret','togglePatientDocFiles','toggleReferenceOther',
  'updateDashboardDate','updateDashboardView','updateDocumentRejectCommentRequirement','updateOtherDocFileLabel','updatePatientDocRejectMessage','updateProviderChartFilter',
  'v711SetWeeklyPayments','v71ApproveForgivenessUi','v71ChooseForgiveness','v71OpenExtension','v71OpenForgiveness','v71RejectForgivenessUi','v71SaveForgivenessCap','v71SubmitForgiveness'
 ]);
 const ALLOWED_ASSIGN=new Set(['this.dataset.manual','this.value','value','dispersionTableView','dispersionExpandedRows','textContent','n','r']);
 const ALLOWED_REFS=new Set(['this','event','event.target','n','r','r.ok','true','false','null','undefined','const','return']);
 const KEYWORDS=new Set(['if','const','return','true','false','null','undefined']);

 function dottedBefore(tokens, idx){
  let j=idx-1;
  const parts=[];
  while(j>=0 && tokens[j].type==='id'){
   parts.unshift(tokens[j].value);
   j--;
   if(j>=0 && (tokens[j].value==='.' || tokens[j].value==='?.')){ j--; continue; }
   break;
  }
  return parts.join('.');
 }
 function handlerAllowed(code){
  let tokens;
  try{ tokens=tokenize(code); }catch(error){ return false; }
  for(let i=0;i<tokens.length;i++){
   if(tokens[i].value==='('){
    const prev=tokens[i-1];
    if(prev && prev.value===']') return false;
    const name=dottedBefore(tokens,i);
    if(!name) continue; // grouping, e.g. if(...)
    if(KEYWORDS.has(name)) continue;
    if(!ALLOWED_CALLS.has(name)) return false;
   }
   if(tokens[i].value==='['){
    const inner=tokens[i+1];
    if(!inner || inner.type!=='number') return false;
   }
   if(tokens[i].value==='=' && !(tokens[i+1] && tokens[i+1].value==='=')){
    const left=dottedBefore(tokens,i);
    if(!left) return false;
    const tail=left.split('.').pop();
    if(ALLOWED_ASSIGN.has(left) || ALLOWED_ASSIGN.has(tail)) continue;
    return false;
   }
  }
  for(let i=0;i<tokens.length;i++){
   if(tokens[i].type!=='id') continue;
   const prev=tokens[i-1];
   if(prev && (prev.value==='.' || prev.value==='?.')) continue;
   let name=tokens[i].value;
   let j=i+1;
   while(tokens[j] && (tokens[j].value==='.' || tokens[j].value==='?.') && tokens[j+1] && tokens[j+1].type==='id'){
    name+='.'+tokens[j+1].value;
    j+=2;
   }
   if(tokens[j] && tokens[j].value==='(') continue;
   if(tokens[j] && tokens[j].value===':') continue;
   if(tokens[j] && tokens[j].value==='=') continue; // assignment target checked above
   const root=name.split('.')[0];
   if(ALLOWED_REFS.has(name) || root==='this') continue;
   return false;
  }
  return true;
 }

 function runHandler(code, el, event, scope){
  if(!handlerAllowed(code)) return;
  const parser=new Parser(tokenize(code), el, event);
  parser.scope=scope||(el&&el.ownerDocument&&el.ownerDocument.defaultView)||globalThis;
  parser.program();
 }

 const ATTRS=['onclick','onchange','oninput','onsubmit','onfocus','onblur','onpaste'];
 const TYPES=['click','change','input','submit','focus','blur','paste'];
 function handlerFrom(el, attr){
  if(!el || !el.getAttribute) return '';
  return el.getAttribute(attr)||'';
 }
 function dispatch(event){
  const attr='on'+event.type;
  if(!ATTRS.includes(attr)) return;
  const root=event.currentTarget && event.currentTarget.nodeType===9 ? event.currentTarget : document;
  let el=event.target;
  if(el && el.nodeType===3) el=el.parentElement;
  while(el && el!==root){
   const code=handlerFrom(el, attr);
   if(code){
    const scope=(el.ownerDocument&&el.ownerDocument.defaultView)||globalThis;
    try{runHandler(code, el, event, scope);}catch(error){try{console.warn('PIP-26 handler', error&&error.message);}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}}
    if(event.type==='submit') event.preventDefault();
    return;
   }
   el=el.parentElement;
  }
 }
 function bindDocument(doc){
  if(!doc || doc.__pulzzoPip26Bound) return;
  doc.__pulzzoPip26Bound=true;
  TYPES.forEach(type=>doc.addEventListener(type, dispatch, true));
 }
 function bindFrames(doc){
  if(!doc || !doc.querySelectorAll) return;
  doc.querySelectorAll('iframe').forEach(frame=>{
   const attach=()=>{
    try{
     const inner=frame.contentDocument;
     if(inner){ bindDocument(inner); bindFrames(inner); }
    }catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
   };
   frame.addEventListener('load', attach);
   attach();
  });
 }
 bindDocument(document);
 if(typeof MutationObserver==='function' && document.documentElement){
  const observer=new MutationObserver(()=>bindFrames(document));
  observer.observe(document.documentElement,{childList:true,subtree:true});
 }
 bindFrames(document);
 globalThis.pulzzoPip26RunHandler=runHandler;
 globalThis.pulzzoPip26HandlerAllowed=handlerAllowed;
})();
