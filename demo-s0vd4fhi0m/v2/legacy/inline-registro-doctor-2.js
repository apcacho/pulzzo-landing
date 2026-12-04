
(function(){
  const sharedFlow=window.PulzzoSharedDoctorOnboarding;
  const sharedContext=sharedFlow?.context;
  // Explicit assisted authorization is separate from normal holder verification.
  if(sharedFlow?.requested&&!sharedContext){sharedFlow.showError();return;}
  const doctorStorage=sharedContext?.storage||globalThis.localStorage;
  const tabs=sharedContext?['Datos médicos','Documentos','Fiscal y banco','Procedimientos']:['Datos médicos','Documentos','Fiscal y banco','Procedimientos','Pacientes interesados','Pacientes por operar','Historial'];
  let activeTab='Datos médicos';
  const DOCTOR_STATE_KEY='pulzzoDoctorOnboardingCleanV3';
  const DOCTOR_ACCOUNT_KEY='pulzzo_doctor';
  let doctorAccountRaw=null,doctorAccountId='',doctorStateRaw=null,doctorAccountError='';
  const doctorStateSnapshots=new WeakMap();
  const record=value=>value&&typeof value==='object'&&!Array.isArray(value);
  function initializeDoctorIdentity(){
    try{
      const accountRaw=doctorStorage.getItem(DOCTOR_ACCOUNT_KEY),stateRaw=doctorStorage.getItem(DOCTOR_STATE_KEY);
      if(!accountRaw||!stateRaw)return;
      const account=JSON.parse(accountRaw),state=JSON.parse(stateRaw);
      if(!record(account)||!record(state))throw Error('invalid_account');
      if(!account.doctorAccountId||!state.doctorAccountId){
        // Legacy migration is local and additive. It never binds a provider or joins patients.
        const email=String(account.correo||'').trim().toLowerCase();
        if(!email||email!==String(state.profile?.email||'').trim().toLowerCase())throw Error('account_mismatch');
        if(account.doctorAccountId&&state.doctorAccountId&&account.doctorAccountId!==state.doctorAccountId)throw Error('account_mismatch');
        const id=account.doctorAccountId||state.doctorAccountId||'doctor-'+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
        const migratedAccount={...account,doctorAccountId:id},migratedState={...state,doctorAccountId:id};
        try{
          doctorStorage.setItem(DOCTOR_ACCOUNT_KEY,JSON.stringify(migratedAccount));
          doctorStorage.setItem(DOCTOR_STATE_KEY,JSON.stringify(migratedState));
        }catch(error){
          try{doctorStorage.setItem(DOCTOR_ACCOUNT_KEY,accountRaw);doctorStorage.setItem(DOCTOR_STATE_KEY,stateRaw);}catch(_){}
          throw error;
        }
      }
      doctorAccountRaw=doctorStorage.getItem(DOCTOR_ACCOUNT_KEY);
      const savedAccount=JSON.parse(doctorAccountRaw),savedState=JSON.parse(doctorStorage.getItem(DOCTOR_STATE_KEY));
      if(typeof savedAccount.doctorAccountId!=='string'||!savedAccount.doctorAccountId||savedAccount.doctorAccountId!==savedState.doctorAccountId)throw Error('account_mismatch');
      doctorAccountId=savedAccount.doctorAccountId;
    }catch(_){doctorAccountRaw=null;doctorAccountId='';doctorAccountError='No se pudo identificar este perfil local. Revisa el almacenamiento antes de continuar.';}
  }
  initializeDoctorIdentity();
  function doctorAccountCurrent(){
    try{
      if(sharedContext&&!sharedContext.isCurrent())return false;
      if(!doctorAccountId||!doctorAccountRaw||doctorStorage.getItem(DOCTOR_ACCOUNT_KEY)!==doctorAccountRaw)return false;
      return JSON.parse(doctorStorage.getItem(DOCTOR_STATE_KEY)||'null')?.doctorAccountId===doctorAccountId;
    }catch(_){return false;}
  }
  function staleDoctorProfile(){
    if(sharedContext)sharedFlow.invalidateReads();
    const panel=document.getElementById('doctorProfilePanel');
    if(panel)panel.innerHTML='<div class="profile-empty" role="alert">'+htmlSafeProfile(doctorAccountError||'La cuenta médica cambió. Recarga para continuar; no se guardaron cambios de la sesión anterior.')+'</div>';
    const greeting=document.getElementById('doctorProfileGreeting');if(greeting)greeting.textContent='Perfil médico';
    ['profileRequestModal','profileDocModal','profileCameraModal'].forEach(id=>{const modal=document.getElementById(id);if(modal){modal.classList.remove('open');modal.setAttribute('aria-hidden','true');if(id==='profileRequestModal')modal.innerHTML='';}});
    const preview=document.getElementById('profileDocBody');if(preview)preview.textContent='';
    stopProfilePhotoCamera();
    return false;
  }
  function assertDoctorAccount(){if(!doctorAccountCurrent()){staleDoctorProfile();throw Error('account_changed');}}
  function getState(){
    assertDoctorAccount();
    const defaults={procedures:[],profile:{name:'',prefix:'',accountType:''},fiscal:{rfc:'',banco:'',clabe:'',titular:''},contact:{registered:'',officePhone:'',officeWhats:'',visible:'registered'},links:{},profileData:{},files:{},profilePhotoData:''};
    doctorStateRaw=doctorStorage.getItem(DOCTOR_STATE_KEY);
    const saved=JSON.parse(doctorStateRaw);
    const snapshot={...defaults,...saved};
    doctorStateSnapshots.set(snapshot,doctorStateRaw);
    return snapshot;
  }
  function canEditDoctorProfile(){return doctorAccountCurrent()&&(!sharedContext||sharedContext.canEdit())&&!getState().submitted;}
  function visibleContact(s){return s.contact?.visible==='office'?s.contact?.officePhone:s.contact?.visible==='whatsapp'?s.contact?.officeWhats:s.contact?.visible==='custom'?(s.contact?.customPhone||s.contact?.custom||''):s.contact?.registered}
  function cleanLinkValue(value){
    const raw=String(value||'').trim();
    if(!raw) return '';
    if(raw.startsWith('file:')) return '';
    const cleaned=raw.replace(/^https?:\/\//,'').replace(/^www\./,'').trim();
    if(!cleaned || cleaned==='https://' || cleaned==='http://') return '';
    return cleaned;
  }
  function profileLinkHref(value){
    const raw=String(value||'').trim();
    if(!/^https?:\/\//i.test(raw)||/[\u0000-\u0020\u007f]/.test(raw))return '';
    try{const url=new URL(raw);return ['https:','http:'].includes(url.protocol)&&!url.username&&!url.password&&url.hostname.includes('.')?url.href:'';}catch(_){return ''; }
  }

  function profilePhoneFormatMX(value){
    let d=String(value||'').replace(/\D/g,'');
    if(d.length>10 && d.startsWith('52')) d=d.slice(2);
    d=d.slice(0,10);
    if(d.length<=2) return d;
    if(d.length<=6) return d.slice(0,2)+' '+d.slice(2);
    return d.slice(0,2)+' '+d.slice(2,6)+' '+d.slice(6);
  }
  function profileDataField(model,value,label,placeholder,type='text',locked=false){
    const disabled=locked?' disabled':'';
    return `<div class="profile-edit-field"><label for="profile-${model.replace('.','-')}">${htmlSafeProfile(label)}</label><input id="profile-${model.replace('.','-')}" data-profile-model="${model}" value="${htmlSafeProfile(value||'')}" placeholder="${placeholder}" type="${type}"${disabled}></div>`;
  }
  function profileDataSelect(model,value,label,options,locked=false){
    const disabled=locked?' disabled':'';
    return `<div class="profile-edit-field"><label>${label}</label><select data-profile-model="${model}"${disabled}><option value="">Selecciona una opción</option>${options.map(o=>`<option value="${htmlSafeProfile(o)}" ${value===o?'selected':''}>${htmlSafeProfile(o)}</option>`).join('')}</select></div>`;
  }
  function profileAttentionTagList(value,fallback=''){
    const source=Array.isArray(value)?value:String(value||fallback||'').split(',');
    const seen=new Set();
    return source.map(v=>String(v||'').trim()).filter(v=>{
      const key=v.toLowerCase();
      if(!v||seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }
  function profileAttentionTagsField(model,value,label,help,placeholder,locked=false,fallback=''){
    const field=String(model||'').split('.').pop();
    const tags=profileAttentionTagList(value,fallback);
    const chips=tags.length?tags.map((tag,index)=>`<span class="profile-attention-tag">${htmlSafeProfile(tag)}${locked?'':`<button type="button" aria-label="Eliminar ${htmlSafeProfile(tag)}" data-profile-tag-remove="${field}" data-profile-tag-index="${index}">×</button>`}</span>`).join(''):`<span class="profile-tags-empty">Sin lugares registrados</span>`;
    return `<div class="profile-edit-field profile-attention-tags-field" data-profile-tags-field="${field}"><label>${label}</label><small class="profile-tags-helper">${help}</small><div class="profile-attention-tags-box ${locked?'is-readonly':''}">${chips}${locked?'':`<input type="text" data-profile-tag-input="${field}" placeholder="${placeholder}" autocomplete="off" maxlength="80">`}</div></div>`;
  }
  function attentionActionHtml(scope,locked){
    const label=locked?'Editar datos de atención':'Guardar datos de atención';
    const tone=locked?' ui-action-secondary':' profile-btn-primary ui-action-primary';
    return `<div class="profile-attention-actions"><button class="profile-btn${tone}" type="button" data-profile-attention-action="${scope}">${label}</button></div>`;
  }
  function profileCurpValue(s){
    return String(s.medval?.curp||s.profileData?.curp||s.profile?.curp||s.pendingDoc?.curp||'').trim();
  }
  function profileOperationLocationCards(s){
    const profile=s.profile||{};
    const pd=s.profileData||{};
    const state=String(profile.state||profile.estado||profile.estadoOperacion||pd.state||pd.estado||pd.estadoOperacion||'').trim();
    const city=String(profile.city||profile.municipio||profile.municipioCiudad||profile.cityMunicipality||pd.city||pd.municipio||pd.municipioCiudad||'').trim();
    const cards=[];
    if(state) cards.push(`<div class="profile-card"><h3>Estado donde opera</h3><strong>${htmlSafeProfile(state)}</strong></div>`);
    if(city) cards.push(`<div class="profile-card"><h3>Municipio / Ciudad</h3><strong>${htmlSafeProfile(city)}</strong></div>`);
    return cards.join('');
  }
  function profileContactEditorHtml(s,accountType){
    const contact=s.contact||{};
    const isDoctor=accountType==='doctor';
    const place=isDoctor?'consultorio':'clínica u hospital';
    const visible=contact.visible||'registered';
    const registered=profilePhoneFormatMX(contact.registered||'');
    const office=profilePhoneFormatMX(contact.officePhone||'');
    const whats=profilePhoneFormatMX(contact.officeWhats||'');
    const custom=profilePhoneFormatMX(contact.customPhone||contact.custom||'');
    const option=(value,label,help)=>`<label class="profile-contact-option ui-choice"><input type="radio" name="profileVisibleContact" value="${value}" ${visible===value?'checked':''}><span><strong>${label}</strong>${help?`<small>${help}</small>`:''}</span></label>`;
    return `<div class="profile-contact-editor" id="profileContactEditor"><h3>Contacto visible para pacientes</h3><p>Elige qué teléfono quieres mostrar a pacientes en tu perfil médico.</p><div class="profile-contact-options">${option('registered','Mostrar celular registrado',registered||'Pendiente')}${option('office',`Mostrar teléfono del ${place}`,office||'Captura o confirma este número')}${option('whatsapp',`Mostrar WhatsApp del ${place}`,whats||'Captura o confirma este número')}${option('custom','Capturar nuevo contacto','Usar un teléfono distinto como contacto visible')}</div><div class="profile-edit-grid profile-contact-fields"><div class="profile-edit-field"><label>Teléfono del ${place}</label><input class="profile-phone-input" data-profile-contact-field="officePhone" value="${htmlSafeProfile(office)}" placeholder="Ej. 55 1234 5678" maxlength="12" inputmode="numeric"></div><div class="profile-edit-field"><label>WhatsApp del ${place}</label><input class="profile-phone-input" data-profile-contact-field="officeWhats" value="${htmlSafeProfile(whats)}" placeholder="Ej. 55 1234 5678" maxlength="12" inputmode="numeric"></div><div class="profile-edit-field profile-custom-contact-field ${visible==='custom'?'':'hidden'}"><label>Nuevo contacto visible</label><input class="profile-phone-input" data-profile-contact-field="customPhone" value="${htmlSafeProfile(custom)}" placeholder="Ej. 55 1234 5678" maxlength="12" inputmode="numeric"></div></div><div class="profile-contact-error" id="profileContactError"></div><div class="profile-contact-actions"><button class="profile-btn ui-action-secondary" type="button" data-profile-contact-cancel>Cancelar</button><button class="profile-btn profile-btn-primary ui-action-primary" type="button" data-profile-contact-save>Guardar contacto visible</button></div></div>`;
  }
  function profileContactReadActionHtml(){
    return `<div class="profile-contact-read-action"><button class="profile-btn ui-action-secondary" type="button" data-profile-contact-edit>Editar contacto visible</button></div>`;
  }
  function bindProfileContactActions(){
    const edit=document.querySelector('[data-profile-contact-edit]');
    if(edit) edit.onclick=()=>{const s=getState();s.profileData=s.profileData||{};s.profileData.contactVisibleEditing=true;setProfileState(s);renderProfile();};
    const cancel=document.querySelector('[data-profile-contact-cancel]');
    if(cancel) cancel.onclick=()=>{const s=getState();s.profileData=s.profileData||{};s.profileData.contactVisibleEditing=false;setProfileState(s);renderProfile();};
    document.querySelectorAll('[data-profile-contact-field]').forEach(input=>{
      input.addEventListener('input',()=>{input.value=profilePhoneFormatMX(input.value);});
    });
    document.querySelectorAll('input[name="profileVisibleContact"]').forEach(radio=>{
      radio.addEventListener('change',()=>{
        const custom=document.querySelector('.profile-custom-contact-field');
        if(custom) custom.classList.toggle('hidden',radio.value!=='custom'||!radio.checked);
      });
    });
    const save=document.querySelector('[data-profile-contact-save]');
    if(save) save.onclick=()=>{
      const selected=document.querySelector('input[name="profileVisibleContact"]:checked')?.value||'registered';
      const field=(name)=>document.querySelector(`[data-profile-contact-field="${name}"]`);
      const digits=(value)=>String(value||'').replace(/\D/g,'').slice(-10);
      const officeDigits=digits(field('officePhone')?.value);
      const whatsDigits=digits(field('officeWhats')?.value);
      const customDigits=digits(field('customPhone')?.value);
      const current=getState();
      const registeredDigits=digits(current.contact?.registered);
      const required=selected==='office'?officeDigits:selected==='whatsapp'?whatsDigits:selected==='custom'?customDigits:registeredDigits;
      const error=document.getElementById('profileContactError');
      if(required.length!==10){
        if(error) error.textContent='Debe tener 10 dígitos.';
        return;
      }
      current.contact=current.contact||{};
      current.contact.visible=selected;
      current.contact.officePhone=officeDigits?profilePhoneFormatMX(officeDigits):'';
      current.contact.officeWhats=whatsDigits?profilePhoneFormatMX(whatsDigits):'';
      current.contact.customPhone=customDigits?profilePhoneFormatMX(customDigits):'';
      current.profileData=current.profileData||{};
      current.profileData.contactVisibleEditing=false;
      setProfileState(current);
      renderProfile();
    };
  }
  function bindProfileAttentionTagsActions(){
    const legacyMap={consultationPlaces:'extraConsultPlaces',surgeryPlaces:'procedureHospital'};
    const setTags=(field,tags)=>{
      const s=getState();
      s.profileData=s.profileData||{};
      const clean=profileAttentionTagList(tags);
      s.profileData[field]=clean;
      if(legacyMap[field]) s.profileData[legacyMap[field]]=clean.join(', ');
      setProfileState(s);
    };
    document.querySelectorAll('[data-profile-tag-input]').forEach(input=>{
      const field=input.dataset.profileTagInput;
      const addCurrent=()=>{
        const value=String(input.value||'').trim();
        if(!value) return false;
        const s=getState();
        const current=profileAttentionTagList(s.profileData?.[field],s.profileData?.[legacyMap[field]]);
        value.split(',').map(v=>v.trim()).filter(Boolean).forEach(v=>{
          if(v.length>80) v=v.slice(0,80).trim();
          if(v&&!current.some(existing=>existing.toLowerCase()===v.toLowerCase())) current.push(v);
        });
        input.value='';
        setTags(field,current);
        renderProfile();
        return true;
      };
      input.addEventListener('keydown',event=>{
        if(event.key==='Enter'||event.key===','||event.key==='Tab'){
          const hasValue=String(input.value||'').trim();
          if(hasValue){event.preventDefault();addCurrent();}
        }
      });
      input.addEventListener('blur',addCurrent);
    });
    document.querySelectorAll('[data-profile-tag-remove]').forEach(btn=>{
      btn.onclick=()=>{
        const field=btn.dataset.profileTagRemove;
        const index=Number(btn.dataset.profileTagIndex);
        const s=getState();
        const current=profileAttentionTagList(s.profileData?.[field],s.profileData?.[legacyMap[field]]);
        current.splice(index,1);
        setTags(field,current);
        renderProfile();
      };
    });
  }
  function bindProfileAttentionActions(){
    document.querySelectorAll('[data-profile-attention-action]').forEach(btn=>{
      btn.onclick=()=>{
        const scope=btn.dataset.profileAttentionAction;
        const s=getState();
        s.profileData=s.profileData||{};
        const savedKey=scope==='clinic'?'clinicAttentionSaved':'doctorAttentionSaved';
        const editingKey=scope==='clinic'?'clinicAttentionEditing':'doctorAttentionEditing';
        if(s.profileData[savedKey] && !s.profileData[editingKey]){
          s.profileData[editingKey]=true;
        }else{
          s.profileData[savedKey]=true;
          s.profileData[editingKey]=false;
        }
        setProfileState(s);
        renderProfile();
      };
    });
  }
  function renderDoctorAttentionDataCard(s){
    const pd=s.profileData||{};
    const dayOpts=['Lunes a viernes','Lunes a sábado','Todos los días','Personalizado'];
    const hourOpts=['9:00 a 18:00','9:00 a 19:00','10:00 a 18:00','10:00 a 20:00','Personalizado'];
    const locked=!!pd.doctorAttentionSaved && !pd.doctorAttentionEditing;
    const disabled=locked?' disabled':'';
    return `<section class="profile-data-card profile-attention-card"><span class="profile-status profile-optional-badge">OPCIONAL</span><h2 class="profile-section-title" style="font-size:22px">Datos de atención</h2><p class="profile-section-copy">Esta información es opcional. Después de enviar el perfil, los cambios requieren una corrección autorizada.</p><h3 class="profile-subsection-title">Consulta de valoración</h3><div class="profile-edit-grid">${profileDataField('profileData.consultationCost',pd.consultationCost,'Costo de consulta de valoración','Ej. $800','text',locked)}${profileDataSelect('profileData.virtualConsults',pd.virtualConsults,'¿Ofreces citas virtuales?',['Sí','No'],locked)}${pd.virtualConsults==='Sí'?profileDataField('profileData.virtualCost',pd.virtualCost,'Costo de consulta virtual','Ej. $600','text',locked):''}</div><h3 class="profile-subsection-title">Horarios de consulta</h3><div class="profile-edit-grid">${profileDataSelect('profileData.consultDaysPreset',pd.consultDaysPreset,'Días de consulta',dayOpts,locked)}${profileDataSelect('profileData.consultHoursPreset',pd.consultHoursPreset,'Horario de consulta',hourOpts,locked)}${pd.consultDaysPreset==='Personalizado'?profileDataField('profileData.consultDaysCustom',pd.consultDaysCustom,'Especifica los días','Ej. Lunes, miércoles y viernes','text',locked):''}${pd.consultHoursPreset==='Personalizado'?profileDataField('profileData.consultHoursCustom',pd.consultHoursCustom,'Especifica el horario','Ej. 8:30 a 14:00 y 16:00 a 19:00','text',locked):''}</div><h3 class="profile-subsection-title">Lugares donde atiende u opera</h3><div class="profile-edit-grid">${profileAttentionTagsField('profileData.consultationPlaces',pd.consultationPlaces,'Hospitales o clínicas donde das consulta','Agrega hospitales, clínicas o consultorios donde atiendes pacientes.','Escribe un lugar y presiona Enter',locked,pd.extraConsultPlaces)}${profileAttentionTagsField('profileData.surgeryPlaces',pd.surgeryPlaces,'Hospitales o clínicas donde operas','Agrega hospitales o clínicas donde realizas procedimientos.','Escribe un lugar y presiona Enter',locked,pd.procedureHospital)}</div><h3 class="profile-subsection-title">Asistente o coordinación</h3><div class="profile-edit-grid">${profileDataSelect('profileData.assistantContact',pd.assistantContact,'¿Tienes asistente o contacto de coordinación?',['Sí','No'],locked)}${pd.assistantContact==='Sí'?`${profileDataField('profileData.assistantName',pd.assistantName,'Nombre','Ej. Laura Pérez','text',locked)}<div class="profile-edit-field"><label>Teléfono / WhatsApp</label><input class="profile-phone-input" data-profile-model="profileData.assistantPhone" value="${htmlSafeProfile(profilePhoneFormatMX(pd.assistantPhone||''))}" placeholder="Ej. 55 7874 3746" maxlength="12" inputmode="numeric"${disabled}></div>${profileDataField('profileData.assistantEmail',pd.assistantEmail,'Correo adicional para el panel','Ej. asistente@clinica.com','email',locked)}`:''}</div>${attentionActionHtml('doctor',locked)}</section>`;
  }


  function renderClinicProfileDataCards(s, photoHtml, linksHtml, specialtiesText){
    const pd=s.profileData||{};
    const profile=s.profile||{};
    const name=String(profile.name||'').trim()||'No capturado';
    const establishmentMap={clinica:'Clínica',hospital:'Hospital',consultorio:'Consultorio',centro:'Centro médico',centro_quirurgico:'Centro quirúrgico',centro_especializado:'Centro especializado',otro:'Otro'};
    const establishmentType=establishmentMap[profile.establishmentType]||profile.establishmentType||'No capturado';
    const dayOpts=['Lunes a viernes','Lunes a sábado','Todos los días','Personalizado'];
    const hourOpts=['9:00 a 18:00','9:00 a 19:00','10:00 a 18:00','10:00 a 20:00','Personalizado'];
    const clinicDays=pd.clinicDaysPreset||pd.attentionDaysPreset||'';
    const clinicHours=pd.clinicHoursPreset||pd.attentionHoursPreset||'';
    const rawClinicVirtual=pd.clinicVirtualConsults||pd.virtualConsults||'';
    const clinicVirtual=rawClinicVirtual==='yes'?'Sí':rawClinicVirtual==='no'?'No':rawClinicVirtual;
    const adminName=pd.adminContactName||pd.adminName||'';
    const adminPhone=pd.adminContactPhone||pd.adminPhone||'';
    const adminEmail=pd.adminContactEmail||pd.adminEmail||'';
    const locked=!!pd.clinicAttentionSaved && !pd.clinicAttentionEditing;
    const disabled=locked?' disabled':'';
    const contact=visibleContact(s)||'Pendiente';
    const contactEditing=!!pd.contactVisibleEditing;
    const contactEditor=contactEditing?profileContactEditorHtml(s,'clinic'):'';
    return `<section class="profile-data-card" id="profile-clinic-main"><span class="profile-status">${htmlSafeProfile(sharedContext?sharedFlow.reviewStatus():'En revisión')}</span><h2 class="profile-section-title">Datos de clínica u hospital</h2><p class="profile-section-copy">Información principal del establecimiento registrada en Pulzzo.</p><div class="profile-grid"><div class="profile-card"><h3>Nombre del establecimiento</h3><strong>${htmlSafeProfile(name)}</strong></div><div class="profile-card"><h3>Tipo de establecimiento</h3><strong>${htmlSafeProfile(establishmentType)}</strong></div>${profileOperationLocationCards(s)}<div class="profile-card profile-areas-procedures-card"><h3>Especialidades</h3><div class="profile-specialties-list ${profileClinicSpecialtyLabels(s).length?'':'is-empty'}">${profileClinicSpecialtyLabels(s).length?profileClinicSpecialtyLabels(s).map(label=>`<span>${htmlSafeProfile(label)}</span>`).join(''):'<span>Sin especialidades registradas</span>'}</div><small class="profile-card-note">Gestiona nuevas especialidades y procedimientos desde la sección Procedimientos.</small><div class="profile-card-actions"><button class="profile-btn ui-action-secondary" type="button" data-profile-go-tab="Procedimientos">Ir a Procedimientos</button></div></div><div class="profile-card"><h3>Contacto visible</h3><strong>${htmlSafeProfile(contact)}</strong>${!contactEditing?profileContactReadActionHtml():''}</div></div>${contactEditor}</section><section class="profile-data-card"><h2 class="profile-section-title" style="font-size:22px">Foto de perfil de la clínica u hospital</h2>${photoHtml}</section><section class="profile-data-card"><h2 class="profile-section-title" style="font-size:22px">Presencia profesional</h2>${linksHtml}</section><section class="profile-data-card profile-attention-card" id="profile-clinic-attention"><span class="profile-status profile-optional-badge">OPCIONAL</span><h2 class="profile-section-title" style="font-size:22px">Datos de atención</h2><p class="profile-section-copy">Esta información es opcional. Después de enviar el perfil, los cambios requieren una corrección autorizada.</p><h3 class="profile-subsection-title">Horarios de atención</h3><div class="profile-edit-grid">${profileDataSelect('profileData.clinicDaysPreset',clinicDays,'Días de atención',dayOpts,locked)}${profileDataSelect('profileData.clinicHoursPreset',clinicHours,'Horario de atención',hourOpts,locked)}${profileDataSelect('profileData.clinicVirtualConsults',clinicVirtual,'¿Ofrecen citas virtuales?',['Sí','No'],locked)}${clinicDays==='Personalizado'?profileDataField('profileData.clinicDaysCustom',pd.clinicDaysCustom||pd.attentionDaysCustom,'Especifica los días','Ej. Lunes, miércoles y viernes','text',locked):''}${clinicHours==='Personalizado'?profileDataField('profileData.clinicHoursCustom',pd.clinicHoursCustom||pd.attentionHoursCustom,'Especifica el horario','Ej. 8:30 a 14:00 y 16:00 a 19:00','text',locked):''}</div><h3 class="profile-subsection-title">Contacto administrativo</h3><div class="profile-edit-grid">${profileDataField('profileData.adminContactName',adminName,'Nombre del contacto administrativo','Ej. Laura Pérez','text',locked)}<div class="profile-edit-field"><label>Teléfono / WhatsApp de coordinación</label><input class="profile-phone-input" data-profile-model="profileData.adminContactPhone" value="${htmlSafeProfile(profilePhoneFormatMX(adminPhone||''))}" placeholder="Ej. 55 1234 5678" maxlength="12" inputmode="numeric"${disabled}></div>${profileDataField('profileData.adminContactEmail',adminEmail,'Correo adicional para el panel','Ej. administracion@clinica.com','email',locked)}</div>${attentionActionHtml('clinic',locked)}</section>`;
  }

  function profileOnboardingChoice(model,value,label,choices,locked=false){
    return `<div class="profile-edit-field"><label for="onboarding-${model.replace('.','-')}">${htmlSafeProfile(label)}</label><select id="onboarding-${model.replace('.','-')}" data-profile-model="${model}"${locked?' disabled':''}><option value="">Selecciona una opción</option>${choices.map(([key,text])=>`<option value="${key}"${value===key?' selected':''}>${htmlSafeProfile(text)}</option>`).join('')}</select></div>`;
  }
  function renderProfileOnboardingFields(s){
    const locked=!!s.submitted;
    const clinic=(s.profile?.accountType||doctorStorage.getItem('pulzzoDoctorAccountType'))==='clinica';
    const mv=s.medval||{},cd=s.clinicDocs||{};
    const choice=(model,value,label,options)=>profileOnboardingChoice(model,value,label,options,locked);
    const field=(model,value,label)=>profileDataField(model,value,label,'','text',locked);
    let fields=clinic
      ? choice('clinicDocs.legalType',cd.legalType,'Figura legal',[['physical','Persona física'],['moral','Persona moral']])+choice('clinicDocs.sanitaryDocType',cd.sanitaryDocType,'Documento sanitario que presentarás',[['notice','Aviso de funcionamiento'],['license','Licencia sanitaria'],['responsible','Aviso de responsable sanitario'],['other','Otro permiso/documento COFEPRIS']])+choice('clinicDocs.certRequired',cd.certRequired,'¿Tu tratamiento requiere una certificación adicional?',[['yes','Sí'],['no','No']])+(cd.certRequired==='yes'?field('clinicDocs.certProcedure',cd.certProcedure,'Tratamiento o procedimiento relacionado'):'')
      : choice('medval.procedureType',mv.procedureType,'Tipo de procedimientos registrados',[['non_surgical','No quirúrgicos / consultorio'],['surgical','Quirúrgicos o invasivos'],['both','Ambos']])+choice('medval.method',mv.method,'Método de validación',[['upload','Subir mis documentos ahora'],['validate','Solicitar validación de Pulzzo']]);
    if(!clinic){
      if(mv.method==='validate')fields+=field('medval.curp',mv.curp,'CURP')+field('medval.medicalLicenseNumber',mv.medicalLicenseNumber,'Número de cédula profesional médica (opcional)')+field('medval.specialtyLicenseNumber',mv.specialtyLicenseNumber,'Número de cédula de especialidad (opcional)')+field('medval.councilNumber',mv.councilNumber,'Número de consejo o certificación (opcional)');
      fields+=choice('medval.pendingQuestion',mv.pendingQuestion,'¿Tienes algún documento en trámite?',[['yes','Sí'],['no','No']]);
      if(mv.pendingQuestion==='yes')fields+=field('medval.pendingDocType',mv.pendingDocType,'Documento en trámite')+field('medval.pendingSpecialty',mv.pendingSpecialty,'Especialidad relacionada');
    }
    if(!clinic && mv.method==='upload' && ['surgical','both'].includes(mv.procedureType)){
      fields+=[['generalSurgeryNotApplicable','Cédula de Cirugía General: no aplica a mi formación'],['councilNotApplicable','Consejo o certificación profesional: no aplica'],['additionalNotApplicable','Certificación adicional: no aplica']].map(([key,label])=>`<label class="profile-edit-field"><input type="checkbox" data-profile-model="medval.${key}"${mv[key]?' checked':''}${locked?' disabled':''}> ${htmlSafeProfile(label)}</label>`).join('');
    }
    return `<section class="profile-data-card"><h3 class="profile-subsection-title">Datos de incorporación</h3><p class="profile-section-copy">${locked?'Datos enviados: la habilitación de correcciones requiere revisión.':'Completa estas opciones para mostrar los documentos de tu perfil. Los cambios se guardan automáticamente en este navegador.'} Demo local con datos ficticios; no inicia una validación externa.</p><div class="profile-edit-grid">${fields}</div></section>`;
  }
  function bindProfileDataInputs(){
    document.querySelectorAll('[data-profile-model]').forEach(el=>{
      const update=()=>{
        if(!canEditDoctorProfile())return;
        const s=getState();
        const parts=el.dataset.profileModel.split('.');
        if(s.submitted && ['fiscal','medval','clinicDocs'].includes(parts[0]))return;
        if(!s[parts[0]]) s[parts[0]]={};
        let val=el.type==='checkbox'?el.checked:el.value;
        if(el.classList.contains('profile-phone-input')){val=profilePhoneFormatMX(val);el.value=val;}
        s[parts[0]][parts[1]]=val;
        setProfileState(s);
        if(el.tagName==='SELECT'||el.type==='checkbox') setTimeout(renderProfile,0);
      };
      el.addEventListener('input',update);
      el.addEventListener('change',update);
    });
  }
  function profileGreetingParts(s){
    const profile=s.profile||{};
    const storedType=doctorStorage.getItem('pulzzoDoctorAccountType')||'';
    const accountType=profile.accountType||storedType;
    let name=String(profile.name||'').trim();
    let prefix=String(profile.prefix||'').trim();
    if(!name){
      const field=document.getElementById('nombre_med');
      if(field) name=String(field.value||'').trim();
    }
    if(!prefix){
      const field=document.getElementById('nombre_prefijo');
      if(field) prefix=String(field.value||'').trim();
    }
    if(accountType==='clinica') return {label:'Hola,',name:name||'equipo médico'};
    const safePrefix=prefix || 'Dr.';
    // v36: no duplicar el prefijo cuando el nombre ya lo trae («Dr. …», «Dra. …»).
    if(/^(dr|dra|doctor|doctora)\.?(\s|$)/i.test(name)) return {label:'Hola,',name};
    return {label:'Hola,',name:`${safePrefix} ${name||'doctor'}`};
  }
  function profileGreeting(s){
    const parts=profileGreetingParts(s);
    return `${parts.label} ${parts.name}`;
  }
  function updateProfileGreeting(s){
    const el=document.getElementById('doctorProfileGreeting');
    if(el){
      const parts=profileGreetingParts(s);
      el.innerHTML=`${htmlSafeProfile(parts.label)} <span class="doctor-dynamic-name">${htmlSafeProfile(parts.name)}</span>`;
    }
    const accountType=(s.profile?.accountType||doctorStorage.getItem('pulzzoDoctorAccountType')||'doctor').toLowerCase();
    const copy=document.querySelector('.profile-hero-copy');
    const clinic=accountType==='clinica',hospital=clinic&&s.profile?.establishmentType==='hospital';
    const badge=document.querySelector('.profile-badge');if(badge)badge.textContent=hospital?'Perfil del hospital':clinic?'Perfil de la clínica':'Perfil profesional';
    if(copy)copy.textContent=hospital?'Gestiona el perfil, los servicios y los pagos de tu hospital.':clinic?'Gestiona el perfil, los servicios y los pagos de tu clínica.':'Gestiona tu perfil, procedimientos y pagos en un solo lugar.';
  }
  function closeProfileDoc(){
    if(sharedContext)sharedFlow.closePreview();
    const modal=document.getElementById('profileDocModal');if(!modal)return;
    modal.classList.remove('open');modal.setAttribute('aria-hidden','true');
    const restore=modal._returnFocus;modal._returnFocus=null;if(restore?.isConnected)restore.focus();
  }
  function handleProfileDocModalKey(event){
    const modal=document.getElementById('profileDocModal');if(!modal?.classList.contains('open'))return;
    if(event.key==='Escape'){event.preventDefault();closeProfileDoc();return;}
    if(event.key!=='Tab')return;
    const items=Array.from(modal.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(el=>!el.hidden&&el.getAttribute('aria-hidden')!=='true'&&el.getClientRects().length);
    const first=items[0],last=items[items.length-1];
    if(!first){event.preventDefault();modal.focus();return;}
    if(event.shiftKey&&(document.activeElement===first||!items.includes(document.activeElement))){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&(document.activeElement===last||!items.includes(document.activeElement))){event.preventDefault();first.focus();}
  }
  document.addEventListener('keydown',handleProfileDocModalKey);
  function openProfileDoc(title,documentId,documentIndex){
    if(!doctorAccountCurrent())return staleDoctorProfile();
    const modal=document.getElementById('profileDocModal');
    const h=document.getElementById('profileDocTitle');
    const b=document.getElementById('profileDocBody');
    if(!modal||!h||!b) return;
    if(!modal.classList.contains('open'))modal._returnFocus=document.activeElement;
    h.textContent=title;
    if(sharedContext&&documentId)sharedFlow.previewDocument(b,documentId,documentIndex||0);
    else b.innerHTML=`<div class="profile-preview-empty"><strong>${htmlSafeProfile(title)}</strong><br>Vista previa demo del documento cargado. En producción aquí se abrirá el archivo real para revisión.</div>`;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden','false');
    document.getElementById('profileDocClose')?.focus();
  }
  function bindProfileDocModal(){
    const close=document.getElementById('profileDocClose');
    const modal=document.getElementById('profileDocModal');
    if(close) close.onclick=closeProfileDoc;
    if(modal) modal.onclick=e=>{if(e.target===modal)closeProfileDoc();};
    document.querySelectorAll('[data-profile-doc]').forEach(btn=>btn.onclick=()=>openProfileDoc(btn.dataset.profileDoc,btn.dataset.profileDocId,Number(btn.dataset.profileDocIndex)||0));
    document.querySelectorAll('[data-profile-correction-target]').forEach(btn=>btn.onclick=()=>goToProfileCorrection(btn.dataset.profileCorrectionTarget));
    document.querySelectorAll('[data-profile-go-tab]').forEach(btn=>btn.onclick=()=>{activeTab=btn.dataset.profileGoTab;renderProfile();setTimeout(()=>document.getElementById('doctorProfilePanel')?.scrollIntoView({behavior:'smooth',block:'start'}),80);});
    document.querySelectorAll('[data-profile-upload-doc]').forEach(input=>input.onchange=(e)=>{
      if(!canEditDoctorProfile())return;
      if(sharedContext){sharedFlow.uploadDocuments(input,{getState,saveState:setProfileState,refresh:renderProfile});return;}
      const id=input.dataset.profileUploadDoc;
      const files=Array.from(e.target.files||[]).map(f=>({name:f.name,type:f.type||'archivo',size:f.size||0,status:'En revisión',reason:''}));
      if(!id||!files.length)return;
      const next=getState();
      next.files=next.files||{};
      const index=input.dataset.profileFileIndex;
      if(index!==undefined&&index!==null&&index!==''&&Array.isArray(next.files[id])){
        const current=[...next.files[id]];
        current[Number(index)]={...files[0],status:'En revisión',reason:''};
        next.files[id]=current;
      }else{
        next.files[id]=files;
      }
      setProfileState(next);
      renderProfile();
      setTimeout(()=>goToProfileCorrection(id),120);
    });
  }

  function goToProfileCorrection(target){
    const map={bank_cover:{tab:'Fiscal y banco',selector:'#profile-bank-cover'},official_id:{tab:'Documentos',selector:'[data-profile-doc-group="official_id"]'},csf:{tab:'Documentos',selector:'[data-profile-doc-group="csf"]'},cofepris_permit:{tab:'Documentos',selector:'[data-profile-doc-group="cofepris_permit"]'},clinic_address_proof:{tab:'Documentos',selector:'[data-profile-doc-group="clinic_address_proof"]'},profile_photo:{tab:'Datos médicos',selector:'.profile-photo-card'}};
    const item=map[target]||{tab:'Documentos',selector:`[data-profile-doc-group="${target}"]`};
    activeTab=item.tab;
    renderProfile();
    setTimeout(()=>{
      const el=document.querySelector(item.selector);
      if(el){el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.add('profile-correction-highlight');setTimeout(()=>el.classList.remove('profile-correction-highlight'),2600);}
    },80);
  }

  function doctorProfileTabLabel(t){const profile=getState().profile||{};return t==='Datos médicos'&&String(profile.accountType).toLowerCase()==='clinica'&&profile.establishmentType==='hospital'?'Datos del hospital':t;}
  function renderTabs(){
    const el=document.getElementById('doctorProfileTabs');
    if(el){
      el.innerHTML=tabs.map(t=>`<button class="profile-tab ${activeTab===t?'active':''} ui-selection" data-doctor-profile-tab="${t}" type="button">${doctorProfileTabLabel(t)}</button>`).join('');
      el.querySelectorAll('[data-doctor-profile-tab]').forEach(b=>b.onclick=()=>{activeTab=b.dataset.doctorProfileTab;renderProfile();});
    }
    const mobileNav=document.getElementById('doctorProfileMobileNav');
    const mobileToggle=document.getElementById('doctorProfileMobileToggle');
    const mobileMenu=document.getElementById('doctorProfileMobileMenu');
    const mobileLabel=mobileToggle?.querySelector('.profile-mobile-section-label');
    if(mobileNav&&mobileToggle&&mobileMenu&&mobileLabel){
      mobileLabel.textContent=doctorProfileTabLabel(activeTab);
      mobileMenu.innerHTML=tabs.map(t=>`<button class="profile-mobile-section-option ${activeTab===t?'active':''} ui-selection" data-doctor-profile-mobile-tab="${t}" type="button">${doctorProfileTabLabel(t)}</button>`).join('');
      mobileToggle.onclick=(ev)=>{ev.stopPropagation();const open=mobileNav.classList.toggle('open');mobileToggle.setAttribute('aria-expanded',open?'true':'false');};
      mobileMenu.querySelectorAll('[data-doctor-profile-mobile-tab]').forEach(b=>b.onclick=(ev)=>{ev.stopPropagation();activeTab=b.dataset.doctorProfileMobileTab;mobileNav.classList.remove('open');mobileToggle.setAttribute('aria-expanded','false');renderProfile();setTimeout(()=>document.getElementById('doctorProfilePanel')?.scrollIntoView({behavior:'smooth',block:'start'}),60);});
      document.addEventListener('click',()=>{mobileNav.classList.remove('open');mobileToggle.setAttribute('aria-expanded','false');},{once:true});
    }
  }
  function saveDoctorState(next,options){
    const fromServicing=!!options?.servicing;
    assertDoctorAccount();
    if(sharedContext){
      sharedContext.assertFresh();
      if(!sharedContext.canEdit())throw Error('El expediente enviado está bloqueado. Usa la revisión de correcciones del titular.');
      if(next.submitted!==getState().submitted||fromServicing)throw Error('El envío y las confirmaciones corresponden al titular desde el resumen del expediente.');
    }
    const raw=doctorStorage.getItem(DOCTOR_STATE_KEY);
    const expected=doctorStateSnapshots.get(next)??doctorStateRaw;
    if(raw!==expected)throw Error('El perfil cambió en otra pestaña. Recarga antes de guardar.');
    if(!record(next)||next.doctorAccountId!==doctorAccountId)throw Error('account_changed');
    const current=JSON.parse(raw);
    if(current.submitted){
      const allowedMeta=['demoCorrectionDraft'];
      if(fromServicing)allowedMeta.push('demoCorrection','servicingProjection','demoProviderId','demoProfileRevision','demoExportVersion','demoReviewEnvelope');
      const comparable=value=>{const copy={...value};allowedMeta.forEach(key=>delete copy[key]);return JSON.stringify(copy);};
      const before={...getState(),...current};
      if(comparable(before)!==comparable(next)){
        if(!fromServicing||!options?.reviewApproved)throw Error('El perfil enviado está bloqueado. Usa los campos autorizados para corrección.');
        const request=current.demoCorrection,review=next.demoCorrection;
        if(!request||!review||review.status!=='approved'||request.requestId!==review.requestId||request.nonce!==review.nonce||request.version!==review.version||request.doctorAccountId!==doctorAccountId||request.providerId!==current.demoProviderId)throw Error('Revisión de corrección no válida.');
        const approved=review.approvedChanges||{},allowed=request.allowedFields||[];
        if(!record(approved)||Object.keys(approved).some(field=>!allowed.includes(field)||!DOCTOR_CORRECTION_FIELDS.includes(field)))throw Error('Campo de revisión no autorizado.');
        const expected=JSON.parse(JSON.stringify(before));
        Object.entries(approved).forEach(([field,value])=>{const [group,key]=field.split('.');expected[group]=expected[group]||{};expected[group][key]=value;});
        if(comparable(expected)!==comparable(next))throw Error('La revisión intentó modificar datos no autorizados.');
      }
      if(!fromServicing){
        const draft=next.demoCorrectionDraft||{};
        if(!record(draft)||Object.keys(draft).some(field=>!window.PulzzoDemoServicing?.canEditCorrection?.(current,doctorAccountId,field)))throw Error('Campo de corrección no autorizado.');
      }
    }
    const serialized=JSON.stringify(next);
    doctorStorage.setItem(DOCTOR_STATE_KEY,serialized);
    doctorStateRaw=doctorStorage.getItem(DOCTOR_STATE_KEY);
    if(sharedContext){doctorAccountRaw=doctorStorage.getItem(DOCTOR_ACCOUNT_KEY);sharedFlow.showMessage('Cambios guardados en este expediente.');}
    return true;
  }
  function setProfileState(next){return saveDoctorState(next);}

  const PROFILE_PHOTO_MAX_BYTES=5*1024*1024;
  let profilePhotoReadVersion=0,profilePhotoCameraVersion=0,profilePageActive=true;
  function showProfilePhotoMessage(message,isError=false){
    const node=document.getElementById('profilePhotoMessage');if(!node)return;
    node.setAttribute('role',isError?'alert':'status');node.setAttribute('aria-live',isError?'assertive':'polite');node.textContent=message;
  }
  function persistProfilePhoto(dataUrl,mode,expectedAccount,expectedState){
    try{
      assertDoctorAccount();
      if(!canEditDoctorProfile())throw Error('submitted_profile');
      if(expectedAccount!==undefined && doctorStorage.getItem('pulzzo_doctor')!==expectedAccount)throw Error('account_changed');
      if(expectedState!==undefined && doctorStorage.getItem(DOCTOR_STATE_KEY)!==expectedState)throw Error('profile_changed');
      if(dataUrl){
        const match=/^data:image\/(png|jpeg|webp|gif);base64,([A-Za-z0-9+/]+={0,2})$/.exec(String(dataUrl));
        if(!match || match[2].length%4!==0)throw Error('invalid_photo');
        const body=match[2],bytes=body.length/4*3-(body.endsWith('==')?2:body.endsWith('=')?1:0);
        if(bytes<=0||bytes>PROFILE_PHOTO_MAX_BYTES)throw Error('photo_size');
      }
      const raw=doctorStorage.getItem('pulzzoDoctorOnboardingCleanV3');
      const next=JSON.parse(raw||'null');
      if(!next||typeof next!=='object'||Array.isArray(next))throw Error('missing_profile');
      // Only a detached copy changes. setItem is atomic, so failures retain the old photo.
      if(sharedContext&&dataUrl)throw Error('Las fotos del expediente deben guardarse con su evidencia local.');
      if(sharedContext){next.files={...next.files,profile_photo:[]};}
      next.profilePhotoData=dataUrl;next.photoMode=mode;
      setProfileState(next);
    }catch(error){
      const message=error.message==='account_changed'?'La cuenta cambió mientras se leía la foto. Recarga antes de continuar.':error.message==='profile_changed'?'El perfil cambió mientras se preparaba la foto. Actualiza y vuelve a elegirla; la versión guardada se conservó.':error.message==='photo_size'?`La foto supera el límite de 5 MiB. Elige una imagen más pequeña.`:error.message==='invalid_photo'?'No se pudo leer una imagen válida. Usa PNG, JPEG, WebP o GIF.':'No se pudo guardar la foto. Puede faltar espacio en el navegador. Prueba una imagen más pequeña; la foto anterior se conservó.';
      showProfilePhotoMessage(message,true);return false;
    }
    renderProfile();showProfilePhotoMessage('Foto guardada en este navegador.');return true;
  }
  function updateProfilePhotoFromFile(file){
    const version=++profilePhotoReadVersion;
    if(!file||!profilePageActive)return;
    if(sharedContext){sharedFlow.uploadPhoto(file,{getState,saveState:setProfileState,refresh:renderProfile},{isCurrent:()=>profilePageActive&&version===profilePhotoReadVersion});return;}
    if(!['image/png','image/jpeg','image/webp','image/gif'].includes(file.type)||!Number.isInteger(file.size)||file.size<=0||file.size>PROFILE_PHOTO_MAX_BYTES){showProfilePhotoMessage(`Usa una imagen PNG, JPEG, WebP o GIF de hasta 5 MiB. La foto anterior se conservó.`,true);return;}
    let expectedAccount,expectedState,reader;
    try{expectedAccount=doctorStorage.getItem('pulzzo_doctor');expectedState=doctorStorage.getItem(DOCTOR_STATE_KEY);reader=new FileReader();}
    catch(error){showProfilePhotoMessage('No se pudo abrir la foto. La foto anterior se conservó.',true);return;}
    showProfilePhotoMessage('Leyendo foto…');
    reader.onload=()=>{if(version!==profilePhotoReadVersion)return;persistProfilePhoto(reader.result,'upload',expectedAccount,expectedState);};
    reader.onerror=()=>{if(version===profilePhotoReadVersion)showProfilePhotoMessage('No se pudo leer el archivo. Selecciónalo otra vez; la foto anterior se conservó.',true);};
    reader.onabort=()=>{if(version===profilePhotoReadVersion)showProfilePhotoMessage('La lectura se canceló. La foto anterior se conservó.',true);};
    try{reader.readAsDataURL(file);}catch(error){reader.onerror();}
  }

  let profilePhotoCameraStream=null,profilePhotoCameraStateRaw=null;
  function stopProfilePhotoCamera(){
    profilePhotoCameraVersion++;
    profilePhotoCameraStateRaw=null;
    if(profilePhotoCameraStream){
      profilePhotoCameraStream.getTracks().forEach(track=>track.stop());
      profilePhotoCameraStream=null;
    }
  }
  function closeProfilePhotoCamera(){
    stopProfilePhotoCamera();
    const modal=document.getElementById('profileCameraModal');
    const video=document.getElementById('profileCameraVideo');
    if(video) video.srcObject=null;
    if(modal){
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden','true');
    }
  }
  async function openProfilePhotoCamera(){
    if(!profilePageActive||!canEditDoctorProfile())return;
    stopProfilePhotoCamera();
    const version=profilePhotoCameraVersion,account=doctorAccountRaw,stateRaw=doctorStorage.getItem(DOCTOR_STATE_KEY);
    const isCurrent=()=>{try{return profilePageActive&&version===profilePhotoCameraVersion&&account===doctorAccountRaw&&doctorStorage.getItem(DOCTOR_STATE_KEY)===stateRaw&&doctorAccountCurrent()&&canEditDoctorProfile();}catch(_){return false;}};
    const fallback=()=>{
      if(!isCurrent())return;
      const input=document.getElementById('profilePhotoCameraInput');
      if(input) input.click();
    };
    const modal=document.getElementById('profileCameraModal');
    const video=document.getElementById('profileCameraVideo');
    if(!modal||!video||!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
      fallback();
      return;
    }
    try{
      const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false});
      if(!isCurrent()||document.getElementById('profileCameraVideo')!==video){stream.getTracks().forEach(track=>track.stop());return;}
      profilePhotoCameraStream=stream;
      profilePhotoCameraStateRaw=stateRaw;
      video.srcObject=stream;
      modal.classList.add('open');
      modal.setAttribute('aria-hidden','false');
      await video.play().catch(()=>{});
    }catch(err){
      fallback();
    }
  }
  function captureProfilePhotoFromCamera(){
    if(!profilePageActive||!profilePhotoCameraStream||!canEditDoctorProfile())return;
    const video=document.getElementById('profileCameraVideo');
    if(!video||!video.videoWidth){return;}
    const canvas=document.createElement('canvas');
    canvas.width=video.videoWidth;
    canvas.height=video.videoHeight;
    const ctx=canvas.getContext('2d');
    ctx.drawImage(video,0,0,canvas.width,canvas.height);
    ++profilePhotoReadVersion;
    if(sharedContext){
      const version=profilePhotoReadVersion,expectedState=profilePhotoCameraStateRaw;
      canvas.toBlob(async blob=>{
        if(!blob||!profilePageActive||version!==profilePhotoReadVersion||!profilePhotoCameraStream)return;
        const file=new File([blob],'foto-demo.png',{type:'image/png'});
        const saved=await sharedFlow.uploadPhoto(file,{getState,saveState:setProfileState,refresh:renderProfile},{mode:'camera',expectedState,isCurrent:()=>profilePageActive&&version===profilePhotoReadVersion&&!!profilePhotoCameraStream});
        if(saved)closeProfilePhotoCamera();
      },'image/png');return;
    }
    try{const dataUrl=canvas.toDataURL('image/png');if(persistProfilePhoto(dataUrl,'camera',doctorAccountRaw,profilePhotoCameraStateRaw))closeProfilePhotoCamera();}
    catch(error){showProfilePhotoMessage('No se pudo capturar la foto. La foto anterior se conservó.',true);}
  }

  function bindProfilePhotoActions(){
    const modify=document.getElementById('profileModifyPhoto');
    const options=document.getElementById('profilePhotoOptions');
    const upload=document.getElementById('profilePhotoUploadInput');
    const camera=document.getElementById('profilePhotoCameraInput');
    if(modify&&options) modify.onclick=()=>options.classList.toggle('open');
    if(upload) upload.onchange=e=>{updateProfilePhotoFromFile(e.target.files&&e.target.files[0]);e.target.value='';};
    if(camera) camera.onchange=e=>{updateProfilePhotoFromFile(e.target.files&&e.target.files[0]);e.target.value='';};
    const uploadBtn=document.getElementById('profilePhotoUploadBtn');
    const cameraBtn=document.getElementById('profilePhotoCameraBtn');
    const socialBtn=document.getElementById('profilePhotoSocialBtn');
    if(uploadBtn) uploadBtn.onclick=()=>upload&&upload.click();
    if(cameraBtn) cameraBtn.onclick=()=>openProfilePhotoCamera();
    const cameraClose=document.getElementById('profileCameraClose');
    const cameraCancel=document.getElementById('profileCameraCancel');
    const cameraCapture=document.getElementById('profileCameraCapture');
    const cameraModal=document.getElementById('profileCameraModal');
    if(cameraClose) cameraClose.onclick=closeProfilePhotoCamera;
    if(cameraCancel) cameraCancel.onclick=closeProfilePhotoCamera;
    if(cameraCapture) cameraCapture.onclick=captureProfilePhotoFromCamera;
    if(cameraModal) cameraModal.onclick=e=>{if(e.target===cameraModal)closeProfilePhotoCamera();};
    if(socialBtn) socialBtn.onclick=()=>{++profilePhotoReadVersion;persistProfilePhoto('','social');};
  }

  function htmlSafeProfile(v){return String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}

  function doctorServicingRows(){
    if(!doctorAccountCurrent())return [];
    const state=getState(),envelope=state.servicingProjection,providerId=state.demoProviderId;
    const service=window.PulzzoDemoServicing;
    if(!providerId||!service?.validCached||!service.validCached(envelope,{kind:'doctor_servicing',accountId:doctorAccountId,applicationId:providerId,providerId}))return [];
    if(envelope.payload?.doctorAccountId!==doctorAccountId||envelope.payload?.providerId!==providerId||!Array.isArray(envelope.payload.rows))return [];
    return envelope.payload.rows.filter(row=>record(row)&&typeof row.applicationId==='string'&&typeof row.procedureId==='string').map(row=>({
      applicationId:row.applicationId,patientName:String(row.patientName||''),procedureId:row.procedureId,procedureName:String(row.procedureName||''),status:String(row.status||''),procedureDate:String(row.procedureDate||''),providerId,
      payouts:(Array.isArray(row.payouts)?row.payouts:[]).filter(pay=>record(pay)&&Number.isFinite(pay.amount)&&pay.amount>=0).map(pay=>({payoutId:String(pay.payoutId||''),amount:pay.amount,status:String(pay.status||''),paidAt:String(pay.paidAt||''),reference:String(pay.reference||'')}))
    }));
  }
  function doctorRowGroup(row){
    const state=String(row.status||'').toLowerCase();
    if(['paid','pagado','cancelled','canceled','cancelado','completed','completado','rejected','rechazado'].includes(state))return 'history';
    if(['approved','aprobado','contracted','scheduled','programado','in_progress','accepted','offer_accepted','contract_signed','signed','ready','funded'].includes(state))return 'operate';
    return 'interested';
  }
  function profileFormatDate(value){
    const s=String(value||'').trim();
    const m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m?`${m[3]}/${m[2]}/${m[1]}`:s;
  }
  function doctorPayoutSummary(row){
    if(!row.payouts.length)return 'Sin pago registrado';
    return row.payouts.map(pay=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(pay.amount)+' · '+doctorVisibleStatus(pay.status)+(pay.paidAt?' · '+profileFormatDate(pay.paidAt):'')).join(' / ');
  }
  function doctorVisibleStatus(text){
    const raw=String(text||'').trim();
    const key=raw.toLowerCase().replace(/[\s-]+/g,'_');
    const map={pending:'Pendiente',approved:'Aprobado',rejected:'Rechazado',under_review:'En revisión',in_review:'En revisión',review:'En revisión',correction_required:'Corrección requerida',submitted:'Enviada',completed:'Completado',cancelled:'Cancelado',canceled:'Cancelado',paid:'Pagado',pagado:'Pagado',contracted:'Contratado',scheduled:'Programado',programado:'Programado',in_progress:'En curso',accepted:'Aceptada',offer_accepted:'Oferta aceptada',contract_signed:'Contrato firmado',signed:'Firmado',ready:'Lista',funded:'Dispersado',aprobado:'Aprobado',aprobada:'Aprobada',rechazado:'Rechazado',cancelado:'Cancelado',completado:'Completado'};
    return map[key]||raw;
  }
  function profileDemoStatus(text){
    const label=doctorVisibleStatus(text);
    const t=String(label||'').toLowerCase();
    const cls=t.includes('cancel')?' profile-demo-status-red':t.includes('aprob')||t.includes('pagado')||t.includes('final')||t.includes('dispersado')||t.includes('firmado')?' profile-demo-status-green':t.includes('evalu')||t.includes('revisión')||t.includes('pendiente')?' profile-demo-status-blue':'';
    return `<span class="profile-demo-status${cls}">${htmlSafeProfile(label)}</span>`;
  }
  function profileDemoAction(label,index){return `<button class="profile-demo-action ui-action-secondary" type="button" data-profile-request-index="${htmlSafeProfile(index)}">${htmlSafeProfile(label||'Ver detalle')}</button>`;}
  function profileRequestDetailValue(label,value){return `<div class="profile-request-detail"><span>${htmlSafeProfile(label)}</span><strong>${htmlSafeProfile(value||'Pendiente')}</strong></div>`;}
  function closeProfileRequestModal(){
    const modal=document.getElementById('profileRequestModal');
    if(!modal)return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden','true');
    document.body.classList.remove('profile-modal-open');
    const restore=modal._returnFocus;modal._returnFocus=null;if(restore?.isConnected)restore.focus();
  }
  function handleProfileRequestModalKey(event){
    const modal=document.getElementById('profileRequestModal');if(!modal?.classList.contains('open'))return;
    if(event.key==='Escape'){event.preventDefault();closeProfileRequestModal();return;}
    if(event.key!=='Tab')return;
    const items=Array.from(modal.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(el=>!el.hidden&&el.getAttribute('aria-hidden')!=='true'&&el.getClientRects().length);
    const first=items[0],last=items[items.length-1];
    if(!first){event.preventDefault();modal.querySelector('.profile-request-dialog')?.focus();return;}
    if(event.shiftKey&&(document.activeElement===first||!items.includes(document.activeElement))){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&(document.activeElement===last||!items.includes(document.activeElement))){event.preventDefault();first.focus();}
  }
  function openProfileRequestModal(index){
    if(!doctorAccountCurrent())return staleDoctorProfile();
    const item=doctorServicingRows().find(row=>row.applicationId+'|'+row.procedureId===String(index));
    if(!item)return;
    let modal=document.getElementById('profileRequestModal');
    if(!modal){
      modal=document.createElement('div');
      modal.id='profileRequestModal';
      modal.className='profile-request-modal';
      modal.setAttribute('aria-hidden','true');
      document.body.appendChild(modal);
    }
    if(!modal.classList.contains('open'))modal._returnFocus=document.activeElement;
    modal.innerHTML=`<div class="profile-request-dialog" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="profileRequestTitle">
      <button class="profile-request-close ui-action-secondary" type="button" aria-label="Cerrar solicitud" data-profile-request-close>×</button>
      <div class="profile-request-head"><span>Solicitud del paciente</span><h2 id="profileRequestTitle">${htmlSafeProfile(item.patientName)}</h2><p>Proyección recibida manualmente para el proveedor vinculado. Demo local.</p></div>
      <div class="profile-request-grid">
        <section><h3>Paciente</h3>${profileRequestDetailValue('Nombre',item.patientName)}${profileRequestDetailValue('Solicitud',item.applicationId)}</section>
        <section><h3>Solicitud</h3>${profileRequestDetailValue('Procedimiento',item.procedureName)}${profileRequestDetailValue('ID de procedimiento',item.procedureId)}${profileRequestDetailValue('Proveedor vinculado',item.providerId)}${profileRequestDetailValue('Fecha de procedimiento',profileFormatDate(item.procedureDate))}${profileRequestDetailValue('Estado',doctorVisibleStatus(item.status))}${profileRequestDetailValue('Pagos al proveedor',doctorPayoutSummary(item))}</section>
      </div>
      <div class="profile-request-actions"><button class="profile-btn profile-btn-neutral ui-action-secondary" type="button" data-profile-request-close>Cerrar</button></div>
    </div>`;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden','false');
    document.body.classList.add('profile-modal-open');
    modal.querySelectorAll('[data-profile-request-close]').forEach(btn=>btn.onclick=closeProfileRequestModal);
    modal.onclick=e=>{if(e.target===modal)closeProfileRequestModal();};
    modal.querySelector('[data-profile-request-close]')?.focus();
  }
  function bindProfileRequestModal(){
    document.querySelectorAll('[data-profile-request-index]').forEach(btn=>btn.onclick=()=>openProfileRequestModal(btn.dataset.profileRequestIndex));
  }
  document.addEventListener('keydown',handleProfileRequestModalKey);
  function renderDoctorServicingRows(group){
    const rows=doctorServicingRows().filter(row=>doctorRowGroup(row)===group);
    if(!rows.length)return '<div class="profile-empty">No hay solicitudes recibidas para esta sección. Solicita la vinculación explícita de tu cuenta y recibe los datos desde el intercambio demo.</div>';
    return '<div class="profile-pipeline-body">'+rows.map(item=>`<div class="profile-pipeline-row profile-interested-row"><span data-label="Paciente">${htmlSafeProfile(item.patientName)}<small>${htmlSafeProfile(item.applicationId)}</small></span><span data-label="Procedimiento">${htmlSafeProfile(item.procedureName)}<small>${htmlSafeProfile(item.procedureId)}</small></span><span data-label="Estado">${profileDemoStatus(item.status)}</span><span data-label="Pagos al proveedor">${htmlSafeProfile(doctorPayoutSummary(item))}</span><span data-label="Acciones">${profileDemoAction('Ver detalle',item.applicationId+'|'+item.procedureId)}</span></div>`).join('')+'</div>';
  }
  function renderInterestedDemo(){return renderDoctorServicingRows('interested');}
  function renderToOperateDemo(){return renderDoctorServicingRows('operate');}
  function renderHistoryDemo(){return renderDoctorServicingRows('history');}

  function profileDocIdForSpecialty(label){return 'specialty_license_'+norm(label).replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'').slice(0,54);}
  function storedProfileProcedureGroups(){
    let labels=[];try{labels=JSON.parse(doctorStorage.getItem('pulzzoDoctorSpecialties')||'[]')}catch(e){labels=[]}
    const groups=[];(Array.isArray(labels)?labels:[]).forEach(label=>{
      const key=Object.keys(especialidadesLabels).find(k=>especialidadesLabels[k]===label || k===label);
      const group=key?espToProcGroup[key]:label;
      if(group&&!groups.includes(group))groups.push(group);
    });
    return groups;
  }

  function profileGroupToSpecialtyLabel(group){
    const clean=String(group||'').trim();
    const key=Object.keys(espToProcGroup).find(k=>espToProcGroup[k]===clean);
    return key?(especialidadesLabels[key]||clean):clean;
  }
  function profileSpecialtyLabelToGroup(label){
    const clean=String(label||'').trim();
    const key=Object.keys(especialidadesLabels).find(k=>especialidadesLabels[k]===clean || k===clean);
    return key?(espToProcGroup[key]||clean):clean;
  }
  function profileNormalizeSpecialtyLabel(label){
    const clean=String(label||'').trim();
    if(!clean) return '';
    const directKey=Object.keys(especialidadesLabels).find(k=>norm(especialidadesLabels[k])===norm(clean)||norm(k)===norm(clean));
    if(directKey) return especialidadesLabels[directKey]||clean;
    const groupKey=Object.keys(espToProcGroup).find(k=>espToProcGroup[k]&&norm(espToProcGroup[k])===norm(clean));
    if(groupKey) return especialidadesLabels[groupKey]||clean;
    const procedureGroup=procedimientosData.find(cat=>norm(cat.group)===norm(clean));
    if(procedureGroup) return profileGroupToSpecialtyLabel(procedureGroup.group);
    return '';
  }
  function profileClinicSpecialtyLabels(s){
    const result=[];
    const add=(label)=>{const value=profileNormalizeSpecialtyLabel(label);if(value&&!result.some(x=>norm(x)===norm(value)))result.push(value);};
    let stored=[];try{stored=JSON.parse(doctorStorage.getItem('pulzzoDoctorSpecialties')||'[]')}catch(e){stored=[]}
    (Array.isArray(stored)?stored:[]).forEach(add);
    (Array.isArray(s?.specialties)?s.specialties:[]).forEach(add);
    (Array.isArray(s?.procedures)?s.procedures:[]).forEach(proc=>add(profileGroupToSpecialtyLabel(profileProcedureGroupName(proc))));
    return result;
  }

  function profileProcedureGroupName(proc){
    const clean=String(proc||'').trim();
    const prefix=clean.includes(':')?clean.split(':')[0].trim():'';
    if(prefix){
      const direct=procedimientosData.find(cat=>norm(cat.group)===norm(prefix));
      if(direct) return direct.group;
      const mapped=profileSpecialtyLabelToGroup(prefix);
      if(mapped&&procedimientosData.some(cat=>norm(cat.group)===norm(mapped))) return mapped;
    }
    for(const cat of procedimientosData){
      if((cat.items||[]).includes(clean)) return cat.group;
    }
    return 'Otros procedimientos';
  }
  function renderGroupedProfileProcedures(list){
    const items=Array.isArray(list)?list:[];
    if(!items.length) return '<div class="profile-empty">Aún no hay procedimientos capturados.</div>';
    const groups=[];
    items.forEach((name,index)=>{
      const group=profileProcedureGroupName(name);
      let bucket=groups.find(g=>g.group===group);
      if(!bucket){bucket={group,items:[]};groups.push(bucket);}
      bucket.items.push({name,index});
    });
    const isClinicProcedureProfile=((getState().profile?.accountType||doctorStorage.getItem('pulzzoDoctorAccountType')||'doctor').toLowerCase()!=='doctor');
    return `<div class="profile-proc-accordion-list">${groups.map(g=>`<details class="profile-proc-accordion"><summary><span class="profile-proc-accordion-title">${htmlSafeProfile(g.group)}</span><span class="profile-proc-accordion-actions"><span class="profile-proc-accordion-count">Ver ${g.items.length} procedimiento${g.items.length===1?'':'s'} seleccionado${g.items.length===1?'':'s'}</span>${isClinicProcedureProfile?`<button class="remove-btn profile-remove-specialty ui-action-danger" type="button" data-profile-remove-specialty="${htmlSafeProfile(g.group)}">Quitar especialidad</button>`:''}</span></summary><div class="profile-proc-accordion-body">${g.items.map(item=>`<div class="profile-proc-accordion-row"><span>${htmlSafeProfile(item.name)}</span><button class="remove-btn ui-action-danger" type="button" data-profile-remove-proc="${item.index}">Quitar</button></div>`).join('')}</div></details>`).join('')}</div>`;
  }

  function profileProcedureCategories(s){
    const groups=storedProfileProcedureGroups();
    const rawSpecialties=Array.isArray(s?.specialties)?s.specialties:[];
    rawSpecialties.forEach(label=>{
      const key=Object.keys(especialidadesLabels).find(k=>especialidadesLabels[k]===label || k===label);
      const group=key?espToProcGroup[key]:label;
      if(group&&!groups.includes(group))groups.push(group);
    });
    if(groups.length){const set=new Set(groups);return procedimientosData.filter(cat=>set.has(cat.group));}
    const current=Array.isArray(s.procedures)?s.procedures:[];
    const inferred=procedimientosData.filter(cat=>cat.items.some(item=>current.includes(item)));
    return inferred.length?inferred:procedimientosData;
  }
  function bindProfileProcedurePicker(){
    const panel=document.getElementById('profileProcPanel');
    const picker=document.getElementById('profileProcPicker');
    const toggle=document.getElementById('profileProcToggle');
    const menu=document.getElementById('profileProcMenu');
    const search=document.getElementById('profileProcSearch');
    const summary=document.getElementById('profileProcSummary');
    const chips=document.getElementById('profileProcChips');
    const count=document.getElementById('profileProcCount');
    const emptySearch=document.getElementById('profileProcEmptySearch');
    const otherWrap=document.getElementById('profileProcOtherWrap');
    const otherInput=document.getElementById('profileProcOtherInput');
    const specialtyPicker=document.getElementById('profileSpecialtyPicker');
    const specialtyToggle=document.getElementById('profileSpecialtyToggle');
    const specialtyMenu=document.getElementById('profileSpecialtyMenu');
    const specialtySearch=document.getElementById('profileSpecialtySearch');
    const specialtySummary=document.getElementById('profileSpecialtySummary');
    if(!panel||!picker||!toggle||!menu) return;
    const isClinicProfile=((getState().profile?.accountType||doctorStorage.getItem('pulzzoDoctorAccountType')||'doctor').toLowerCase()!=='doctor');
    let selectedSpecialty='';
    let draft=[];
    const allowed=[...new Set(procedimientosData.flatMap(cat=>cat.items))];
    let otherText='';
    function isOtherProcedureNameProfile(p){return /^otr[oa]\b/.test(norm(p));}
    function rowInSelectedSpecialty(row){const group=row.closest('.proc-group');return !isClinicProfile||!selectedSpecialty||(group&&group.dataset.profileGroup===selectedSpecialty);}
    function visibleItems(){return [...document.querySelectorAll('#profileProcOptions .proc-option')].filter(row=>!row.classList.contains('proc-filter-hidden')&&!row.closest('.proc-group')?.classList.contains('proc-specialty-hidden')).map(row=>row.dataset.procValue).filter(v=>v&&!isOtherProcedureNameProfile(v));}
    function applySpecialtyFilter(){
      document.querySelectorAll('#profileProcOptions .proc-group').forEach(group=>{
        const hide=isClinicProfile&&(!selectedSpecialty||group.dataset.profileGroup!==selectedSpecialty);
        group.classList.toggle('proc-specialty-hidden',hide);
      });
      if(isClinicProfile&&summary&&!draft.length){summary.textContent=selectedSpecialty?'Selecciona procedimientos':'Selecciona especialidad primero';summary.classList.add('is-placeholder');}
      updateSelectAllLabel();
    }
    function updateSelectAllLabel(){const visible=visibleItems();const btn=document.getElementById('profileProcSelectAll');if(btn)btn.textContent=(visible.length&&visible.every(v=>draft.includes(v)))?'Quitar selección':'Seleccionar todo';}
    function renderChips(){
      const total=draft.length;
      chips.classList.toggle('hidden',!total);
      if(!total){chips.innerHTML='';return;}
      const visible=total>8?draft.slice(0,5):draft;
      const chipHtml=visible.map(x=>`<span class="proc-chip">${htmlSafeProfile(x)}<button class="proc-chip-remove ui-action-danger" type="button" aria-label="Quitar ${htmlSafeProfile(x)}" data-profile-chip-remove="${htmlSafeProfile(x)}">×</button></span>`).join('');
      const summaryHtml=total>8?`<span class="proc-chip-summary">${total} procedimientos seleccionados</span>`:'';
      const moreHtml=total>8?`<span class="proc-chip-more">+${total-5} más</span>`:'';
      chips.innerHTML=summaryHtml+chipHtml+moreHtml;
      chips.querySelectorAll('[data-profile-chip-remove]').forEach(btn=>btn.onclick=(ev)=>{ev.stopPropagation();draft=draft.filter(p=>p!==btn.dataset.profileChipRemove);updateDraft();});
    }
    function updateOtherField(){
      const show=draft.some(isOtherProcedureNameProfile);
      if(otherWrap)otherWrap.classList.toggle('hidden',!show);
      if(!show){otherText=''; if(otherInput)otherInput.value='';}
    }
    function updateDraft(){
      summary.textContent=draft.length?`${draft.length} seleccionado${draft.length===1?'':'s'}`:(isClinicProfile&&!selectedSpecialty?'Selecciona especialidad primero':'Selecciona procedimientos');
      summary.classList.toggle('is-placeholder',!draft.length);
      if(count)count.textContent=`${draft.length} seleccionado${draft.length===1?'':'s'}`;
      document.querySelectorAll('#profileProcOptions input[type="checkbox"]').forEach(input=>{input.checked=draft.includes(input.value);});
      renderChips();
      updateOtherField();
      updateSelectAllLabel();
    }
    function closeMenu(){menu.classList.add('hidden');picker.classList.remove('is-open');renderChips();}
    function openMenu(){menu.classList.remove('hidden');picker.classList.add('is-open');setTimeout(()=>search&&search.focus(),30);}
    function closeSpecialtyMenu(){if(specialtyMenu)specialtyMenu.classList.add('hidden');if(specialtyPicker)specialtyPicker.classList.remove('is-open');}
    function openSpecialtyMenu(){if(specialtyMenu)specialtyMenu.classList.remove('hidden');if(specialtyPicker)specialtyPicker.classList.add('is-open');setTimeout(()=>specialtySearch&&specialtySearch.focus(),30);}
    if(specialtyToggle&&specialtyMenu){specialtyToggle.onclick=(ev)=>{ev.stopPropagation();specialtyMenu.classList.contains('hidden')?openSpecialtyMenu():closeSpecialtyMenu();};specialtyMenu.addEventListener('click',ev=>ev.stopPropagation());}
    document.querySelectorAll('[data-profile-specialty-group]').forEach(btn=>{btn.onclick=()=>{selectedSpecialty=btn.dataset.profileSpecialtyGroup||'';if(specialtySummary){specialtySummary.textContent=selectedSpecialty||'Selecciona especialidad';specialtySummary.classList.toggle('is-placeholder',!selectedSpecialty);}draft=[];if(search)search.value='';if(otherInput)otherInput.value='';otherText='';document.querySelectorAll('#profileProcOptions .proc-option,#profileProcOptions .proc-group').forEach(row=>row.classList.remove('proc-filter-hidden'));applySpecialtyFilter();updateDraft();closeSpecialtyMenu();};});
    if(specialtySearch)specialtySearch.oninput=()=>{const q=norm(specialtySearch.value||'');document.querySelectorAll('[data-profile-specialty-group]').forEach(btn=>{btn.classList.toggle('proc-filter-hidden',!!q&&!norm(btn.textContent).includes(q));});};
    toggle.onclick=(ev)=>{ev.stopPropagation();if(isClinicProfile&&!selectedSpecialty){if(specialtyToggle)specialtyToggle.focus();return;}menu.classList.contains('hidden')?openMenu():closeMenu();};
    menu.addEventListener('click',ev=>ev.stopPropagation());
    document.addEventListener('click',ev=>{if(!picker.contains(ev.target)&&!menu.classList.contains('hidden'))closeMenu();if(specialtyPicker&&specialtyMenu&&!specialtyPicker.contains(ev.target)&&!specialtyMenu.classList.contains('hidden'))closeSpecialtyMenu();});
    document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&!menu.classList.contains('hidden'))closeMenu();if(ev.key==='Escape'&&specialtyMenu&&!specialtyMenu.classList.contains('hidden'))closeSpecialtyMenu();});
    if(otherInput)otherInput.oninput=()=>{otherText=otherInput.value;};
    document.querySelectorAll('#profileProcOptions input[type="checkbox"]').forEach(cb=>cb.onchange=()=>{let arr=draft.filter(p=>allowed.includes(p));if(cb.checked&&!arr.includes(cb.value))arr.push(cb.value);if(!cb.checked)arr=arr.filter(x=>x!==cb.value);draft=arr;updateDraft();});
    const selectAll=document.getElementById('profileProcSelectAll');
    const clear=document.getElementById('profileProcClear');
    if(selectAll)selectAll.onclick=()=>{const visible=visibleItems();let arr=draft.filter(p=>allowed.includes(p));const all=visible.length&&visible.every(p=>arr.includes(p));arr=all?arr.filter(p=>!visible.includes(p)):[...new Set([...arr,...visible])];draft=arr;updateDraft();};
    if(clear)clear.onclick=()=>{draft=[];if(search)search.value='';document.querySelectorAll('#profileProcOptions .proc-option,#profileProcOptions .proc-group').forEach(row=>row.classList.remove('proc-filter-hidden'));if(emptySearch)emptySearch.classList.remove('is-visible');updateDraft();};
    if(search)search.oninput=()=>{const q=norm(search.value||'');let any=false;document.querySelectorAll('#profileProcOptions .proc-option').forEach(row=>{const inSpecialty=rowInSelectedSpecialty(row);const show=inSpecialty&&(!q||norm(row.textContent).includes(q)||String(row.dataset.procLabel||'').includes(q));row.classList.toggle('proc-filter-hidden',!show);if(show)any=true;});document.querySelectorAll('#profileProcOptions .proc-group').forEach(group=>{const specialtyHidden=isClinicProfile&&(!selectedSpecialty||group.dataset.profileGroup!==selectedSpecialty);const visible=[...group.querySelectorAll('.proc-option')].some(row=>!row.classList.contains('proc-filter-hidden'));group.classList.toggle('proc-specialty-hidden',specialtyHidden);group.classList.toggle('proc-filter-hidden',!specialtyHidden&&!visible);});if(emptySearch)emptySearch.classList.toggle('is-visible',!!q&&!any);updateSelectAllLabel();};
    const add=document.getElementById('profileAddProcBtn');
    if(add)add.onclick=()=>{
      if(!canEditDoctorProfile())return;
      if(isClinicProfile&&!selectedSpecialty){if(specialtyToggle)specialtyToggle.focus();return;}
      let selected=draft.filter(p=>allowed.includes(p));
      const hasOther=selected.some(isOtherProcedureNameProfile);
      let toAdd=selected.filter(p=>!isOtherProcedureNameProfile(p));
      const custom=String(otherText||'').trim();
      if(hasOther){ if(!custom){ if(otherInput){otherInput.focus(); otherInput.style.borderColor='var(--red)';} return; } toAdd.push(isClinicProfile&&selectedSpecialty?`${selectedSpecialty}: ${custom}`:custom); }
      toAdd=[...new Set(toAdd.map(p=>String(p).trim()).filter(Boolean))];
      if(!toAdd.length)return;
      const s=getState();
      s.procedures=[...new Set([...(s.procedures||[]),...toAdd])];
      if(isClinicProfile&&selectedSpecialty){
        const label=profileGroupToSpecialtyLabel(selectedSpecialty);
        s.specialties=[...new Set([...(Array.isArray(s.specialties)?s.specialties:[]),label])];
        let stored=[];try{stored=JSON.parse(doctorStorage.getItem('pulzzoDoctorSpecialties')||'[]')}catch(e){stored=[]}
        if(!sharedContext)doctorStorage.setItem('pulzzoDoctorSpecialties',JSON.stringify([...new Set([...(Array.isArray(stored)?stored:[]),label])]));
      }
      setProfileState(s);
      renderProfile();
    };
    applySpecialtyFilter();
    updateDraft();
  }

  function renderProfile(){
    if(sharedContext)sharedFlow.invalidateReads();
    ++profilePhotoReadVersion;
    closeProfilePhotoCamera();
    if(!doctorAccountCurrent())return staleDoctorProfile();
    const s=getState();
    updateProfileGreeting(s);
    renderTabs();
    const p=document.getElementById('doctorProfilePanel'); if(!p) return;
    const contact=visibleContact(s)||'Pendiente';
    const linkEntries=Object.entries(s.links||{}).map(([k,v])=>[k,cleanLinkValue(v),profileLinkHref(v)]).filter(([,v,href])=>String(v||'').trim()&&String(href||'').trim());
    const linkLabels={website:'Sitio web',instagram:'Instagram',facebook:'Facebook',doctoralia:'Doctoralia',linkedin:'LinkedIn',other:'Otro enlace'};
    const linksHtml=linkEntries.length?`<div class="profile-link-list">${linkEntries.map(([k,v,href])=>`<div class="profile-link-item"><strong>${linkLabels[k]||k}</strong><a class="profile-link-anchor" href="${htmlSafeProfile(href)}" target="_blank" rel="noopener noreferrer">${htmlSafeProfile(v)}</a></div>`).join('')}</div>`:'<div class="profile-empty">Aún no hay enlaces profesionales capturados.</div>';
    let specialties=[];
    try{ specialties=JSON.parse(doctorStorage.getItem('pulzzoDoctorSpecialties')||'[]') }catch(e){ specialties=[] }
    if(!specialties.length && Array.isArray(s.specialties)) specialties=s.specialties;
    if(!specialties.length) specialties=[];
    const specialtyText=htmlSafeProfile((Array.isArray(specialties)?specialties:[]).join(', '));
    const docLabels={official_id:'Identificación oficial',med_license:'Cédula profesional médica',license:'Cédula profesional',gen_surgery_license:'Cédula de Cirugía General',council_cert:'Consejo / certificación profesional',additional_cert:'Certificación adicional',pending_proof:'Constancia o comprobante de trámite',clinic_rep_ine:'INE',legal_power:'Poder del representante legal',cofepris_permit:'Documento sanitario COFEPRIS',clinic_address_proof:'Comprobante de domicilio',treatment_cert:'Certificación o permiso adicional del tratamiento',csf:'Constancia de Situación Fiscal',office_address:'Comprobante de domicilio del consultorio',bank_cover:'Carátula de estado de cuenta'};
    const partLabel=(id,i)=> id==='official_id'||id==='license'||id==='clinic_rep_ine' ? (i===0?'Frente':'Reverso') : 'Documento';
    const defaultProfileRejectionReason='Hay un rechazo registrado, pero no se guardó un motivo. Consulta el detalle antes de corregir el documento.';
    const normalizeProfileDocStatus=(status)=>{
      const raw=String(status||'').toLowerCase();
      if(raw.includes('aprobad')||raw.includes('approved'))return 'Aprobado';
      if(raw.includes('rechaz')||raw.includes('rejected')||raw.includes('correcci')||raw.includes('correction'))return 'Rechazado';
      if(raw.includes('revision')||raw.includes('revisión')||raw.includes('review')||raw.includes('listo'))return 'En revisión';
      if(raw.includes('opcional')||raw.includes('optional'))return 'Opcional';
      return 'Pendiente';
    };
    const profileDocStatusClass=(status)=>{
      const st=normalizeProfileDocStatus(status);
      return st==='Aprobado'?'ready':st==='En revisión'?'active':st==='Rechazado'?'rejected':st==='Opcional'?'':'locked';
    };
    const profileDocFiles=(id)=>{
      const files=Array.isArray(s.files?.[id])?s.files[id]:[];
      return files.map(f=>{
        const status=normalizeProfileDocStatus(f.status||'En revisión');
        return {...f,status,reason:status==='Rechazado'?(f.reason||defaultProfileRejectionReason):''};
      });
    };
    const profileDocState=(id,files=profileDocFiles(id),optional=false)=>{
      if(optional&&!files.length)return 'Opcional';
      if(!files.length)return 'Pendiente';
      if(files.some(f=>normalizeProfileDocStatus(f.status)==='Rechazado'))return 'Rechazado';
      if(files.some(f=>normalizeProfileDocStatus(f.status)==='En revisión'))return 'En revisión';
      if(files.length&&files.every(f=>normalizeProfileDocStatus(f.status)==='Aprobado'))return 'Aprobado';
      return 'Pendiente';
    };
    const statusPill=(status)=>`<span class="profile-status ${profileDocStatusClass(status)}">${htmlSafeProfile(normalizeProfileDocStatus(status))}</span>`;
    const profileUploadAction=(id,label='Subir documento',index=null)=>{const btnClass=label==='Volver a subir'?'profile-btn-primary ui-action-primary':'profile-btn-coral ui-action-primary';return `<label class="profile-btn ${btnClass}">${label}<input class="profile-correction-upload" type="file" data-profile-upload-doc="${id}" ${index!==null?`data-profile-file-index="${index}"`:''} ${id==='official_id'?'multiple':''} accept="image/*,application/pdf"></label>`;};
    const correctionReasonHtml=(reason)=>reason?`<div class="profile-correction-reason"><strong>Motivo del rechazo:</strong><span>${htmlSafeProfile(reason)}</span></div>`:'';
    const docFileRows=(id)=>{
      const files=profileDocFiles(id);
      const groupState=profileDocState(id,files);
      if(!files.length)return `<div class="profile-empty">No hay archivo cargado.</div><div class="profile-doc-subrow-actions profile-card-actions">${profileUploadAction(id,'Subir documento')}</div>`;
      return files.map((f,i)=>{
        const st=normalizeProfileDocStatus(f.status);
        const rejected=st==='Rechazado';
        return `<div class="profile-doc-subrow"><div class="profile-doc-subrow-main"><strong>${partLabel(id,i)}</strong><small>${htmlSafeProfile(f.name||docLabels[id]||'Documento')}</small>${rejected?correctionReasonHtml(f.reason||defaultProfileRejectionReason):''}</div><div class="profile-doc-subrow-actions">${statusPill(st)}<button class="profile-btn ui-action-secondary" type="button" data-profile-doc="${htmlSafeProfile(docLabels[id]||'Documento')} - ${htmlSafeProfile(partLabel(id,i))}" data-profile-doc-id="${htmlSafeProfile(id)}" data-profile-doc-index="${i}">Ver documento</button>${rejected||sharedContext&&canEditDoctorProfile()?profileUploadAction(id,rejected?'Volver a subir':'Reemplazar archivo',i):''}</div></div>`;
      }).join('');
    };
    if(activeTab==='Datos médicos'){
      const sharedPhoto=sharedContext&&s.files?.profile_photo?.[0];
      const photoSummary=(sharedPhoto||s.profilePhotoData)?`<div class="profile-photo-main"><img class="profile-photo-img" ${sharedPhoto?'id="profileSharedPhoto"':'src="'+htmlSafeProfile(/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(s.profilePhotoData)?s.profilePhotoData:'')+'"'} alt="Foto de perfil"><div><strong>Foto de perfil cargada</strong><p>Foto guardada localmente. Su uso en el directorio requiere tu autorización sobre una ficha pública.</p><span class="profile-status">En revisión</span></div></div><div class="profile-photo-toolbar"><button class="profile-btn ui-action-secondary" type="button" data-profile-doc="Foto de perfil" ${sharedPhoto?'data-profile-doc-id="profile_photo" data-profile-doc-index="0"':''}>Ver foto</button><button class="profile-btn ui-action-secondary" type="button" id="profileModifyPhoto">Modificar foto</button></div>`:(s.photoMode==='social'?`<div class="profile-photo-main"><div class="profile-photo-placeholder">Redes</div><div><strong>Foto desde redes profesionales</strong><p>Preferencia guardada para la demostración. No se descargó ninguna imagen de tus redes.</p><span class="profile-status">En revisión</span></div></div><div class="profile-photo-toolbar"><button class="profile-btn ui-action-secondary" type="button" id="profileModifyPhoto">Modificar foto</button></div>`:`<div class="profile-photo-main"><div class="profile-photo-placeholder">Foto</div><div><strong>Foto pendiente</strong><p>Elige una opción para completar tu foto de perfil. Podrás actualizarla después.</p></div></div><div class="profile-photo-toolbar"><button class="profile-btn ui-action-secondary" type="button" id="profileModifyPhoto">Agregar foto</button></div>`);
      const photoHtml=`<div class="profile-photo-card">${photoSummary}</div><div class="profile-photo-help"><p>PNG, JPEG, WebP o GIF. ${sharedContext?'Foto opcional de hasta 5 MiB. Los archivos ficticios se guardan en este navegador (hasta 25 MiB en total).':'Máximo 5 MiB por foto; el guardado depende del espacio disponible en este navegador.'}</p><p id="profilePhotoMessage" role="status" aria-live="polite" aria-atomic="true"></p></div><div class="profile-photo-edit-options" id="profilePhotoOptions"><button class="profile-photo-option ui-choice" id="profilePhotoUploadBtn" type="button"><strong>Subir foto</strong><p>Carga una foto profesional desde tu dispositivo.</p></button><button class="profile-photo-option ui-choice" id="profilePhotoCameraBtn" type="button"><strong>Tomar foto</strong><p>Abre la cámara y toma una foto nueva.</p></button><button class="profile-photo-option ui-choice" id="profilePhotoSocialBtn" type="button"><strong>Usar foto de redes</strong><p>Guarda esta preferencia demo; no descarga imágenes de tus redes.</p></button><input id="profilePhotoUploadInput" type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden><input id="profilePhotoCameraInput" type="file" accept="image/png,image/jpeg,image/webp,image/gif" capture="user" hidden></div>`;
      const rejectedBank=profileDocFiles('bank_cover').find(file=>file.status==='Rechazado');
      const notificationsHtml=`<h3 class="profile-section-title">Notificaciones</h3><p class="profile-data-aside-copy">Aquí verás si necesitamos que corrijas algo o si hay una actualización importante.</p>${rejectedBank?`<div class="profile-notification-card"><div class="profile-notification-title"><span class="profile-notification-dot"></span><span>Corrección requerida</span></div><p>Carátula bancaria rechazada.</p>${correctionReasonHtml(rejectedBank.reason)}<button class="profile-btn ui-action-secondary" type="button" data-profile-correction-target="bank_cover">Ir a corrección</button></div>`:'<div class="profile-empty">Sin correcciones bancarias pendientes registradas.</div>'}`;
      const profileAccountType=(s.profile?.accountType||doctorStorage.getItem('pulzzoDoctorAccountType')||'doctor').toLowerCase();
      let mainCards='';
      if(profileAccountType==='clinica'){
        mainCards=renderClinicProfileDataCards(s,photoHtml,linksHtml,specialtyText);
      }else{
        const contactEditing=!!(s.profileData||{}).contactVisibleEditing;
        const cuentaMedicaCard=`<section class="profile-data-card"><span class="profile-status">${htmlSafeProfile(sharedContext?sharedFlow.reviewStatus():'En revisión')}</span><h2 class="profile-section-title">Cuenta médica</h2><p class="profile-section-copy">Información principal de tu perfil médico.</p><div class="profile-grid"><div class="profile-card"><h3>Cuenta</h3><strong>Doctor independiente</strong></div><div class="profile-card"><h3>Especialidad</h3><strong>${specialtyText}</strong></div>${profileOperationLocationCards(s)}<div class="profile-card profile-contact-visible-card"><h3>Contacto visible</h3><strong class="profile-contact-visible-value">${htmlSafeProfile(contact)}</strong>${!contactEditing?profileContactReadActionHtml():''}</div></div>${contactEditing?profileContactEditorHtml(s,'doctor'):''}</section>`;
        const fotoPerfilCard=`<section class="profile-data-card"><h2 class="profile-section-title" style="font-size:22px">Foto de perfil</h2>${photoHtml}</section>`;
        const linksProfesionalesCard=`<section class="profile-data-card"><h2 class="profile-section-title" style="font-size:22px">Links profesionales</h2>${linksHtml}</section>`;
        const datosAtencionCard=renderDoctorAttentionDataCard(s);
        mainCards=`${cuentaMedicaCard}${fotoPerfilCard}${linksProfesionalesCard}${datosAtencionCard}`;
      }
      p.innerHTML=`<div class="profile-data-layout"><div class="profile-data-main"><div class="profile-data-main-stack">${mainCards}</div></div><aside class="profile-data-aside">${notificationsHtml}</aside></div>`;
      bindProfileDataInputs();
      bindProfileContactActions();
      bindProfileAttentionActions();
      bindProfileAttentionTagsActions();
    }
    if(activeTab==='Documentos'){
      const accountType=(s.profile?.accountType||doctorStorage.getItem('pulzzoDoctorAccountType')||'doctor').toLowerCase();
      const docStatus=(id)=>profileDocState(id);
      const hasFiles=(id)=>profileDocFiles(id).length>0;
      const statusLabel=(id, notApplicable=false)=> notApplicable?'No aplica':docStatus(id);
      const docGroup=(id,title,copy)=>{const st=docStatus(id);return `<div class="profile-doc-group" data-profile-doc-group="${id}"><div class="profile-doc-group-head"><div><strong>${title}</strong><p>${copy}</p></div>${statusPill(st)}</div>${docFileRows(id)}</div>`;};
      const summaryCard=(title,value)=>`<div class="profile-card"><h3>${htmlSafeProfile(title)}</h3><strong>${htmlSafeProfile(value||'Pendiente')}</strong></div>`;
      const fileDocSummary=(id,title,notApplicable=false)=>summaryCard(title,statusLabel(id,notApplicable));
      let profileDocsHtml='';
      if(accountType==='clinica'){
        const cd=s.clinicDocs||{};
        const legalType=cd.legalType==='physical'?'Persona física':cd.legalType==='moral'?'Persona moral':'Pendiente';
        const legalCopy=cd.legalType==='physical'?'Clínica, consultorio o centro médico operado directamente por una persona física.':cd.legalType==='moral'?'Clínica, hospital o centro médico registrado como empresa, sociedad o razón social.':'Selecciona la figura legal en el onboarding para mostrar solo los documentos que aplican.';
        const ineTitle=cd.legalType==='physical'?'INE del titular o propietario':'INE del representante legal';
        const ineCopy=cd.legalType==='physical'?'Identificación oficial vigente de la persona física titular o propietaria del establecimiento.':'Identificación oficial vigente del representante legal de la clínica u hospital.';
        const cofeprisType={notice:'Aviso de funcionamiento',license:'Licencia sanitaria',responsible:'Aviso de responsable sanitario',other:'Otro permiso/documento COFEPRIS'}[cd.sanitaryDocType]||cd.sanitaryDocType||'No capturado';
        const certAplica=cd.certRequired==='yes'?'Sí':cd.certRequired==='no'?'No':'Pendiente';
        const certBlock=cd.certRequired==='yes'
          ? `<div class="profile-doc-group profile-treatment-cert-card"><div class="profile-doc-group-head"><div><strong>Certificaciones por tratamiento</strong><p>El establecimiento indicó que algún tratamiento requiere certificación, constancia, permiso o aval adicional.</p></div>${statusPill(docStatus('treatment_cert'))}</div><div class="profile-doc-summary-grid">${summaryCard('Certificaciones por tratamiento','Sí')}${summaryCard('Tratamiento o procedimiento relacionado',cd.certProcedure||'Pendiente')}</div>${docGroup('treatment_cert','Documento de certificación o permiso adicional','Documento asociado al tratamiento o procedimiento relacionado.')}</div>`
          : `<div class="profile-doc-group"><div class="profile-doc-group-head"><div><strong>Certificaciones por tratamiento</strong><p>${cd.certRequired==='no'?'El establecimiento indicó que no aplica certificación adicional.':'Pendiente de indicar si aplica certificación adicional.'}</p></div><span class="profile-status">${certAplica}</span></div><div class="profile-doc-summary-grid">${summaryCard('Certificaciones por tratamiento',certAplica)}</div></div>`;
        const legalIntro=`<div class="profile-doc-group profile-validation-summary"><div class="profile-doc-group-head"><div><strong>Documentos de clínica u hospital</strong><p>Pulzzo revisará la información fiscal, legal, sanitaria y operativa de tu clínica u hospital.</p></div>${statusPill('En revisión')}</div><div class="profile-doc-summary-grid">${summaryCard('Figura legal seleccionada',legalType)}${summaryCard('Descripción',legalCopy)}</div></div>`;
        const cofeprisIntro=`<div class="profile-doc-group"><div class="profile-doc-group-head"><div><strong>Documento sanitario COFEPRIS</strong><p>Documento sanitario aplicable al establecimiento.</p></div>${statusPill(docStatus('cofepris_permit'))}</div><div class="profile-doc-summary-grid">${summaryCard('Tipo de documento sanitario',cofeprisType)}</div>${docFileRows('cofepris_permit')}</div>`;
        profileDocsHtml=`${legalIntro}${docGroup('csf','Constancia de Situación Fiscal','Documento fiscal cargado para validar la clínica u hospital.')}${docGroup('clinic_rep_ine',ineTitle,ineCopy)}${cd.legalType==='moral'?docGroup('legal_power','Poder del representante legal','Documento que acredita que la persona registrada puede representar legalmente a la clínica u hospital.'):''}${cofeprisIntro}${docGroup('clinic_address_proof','Comprobante de domicilio de la clínica u hospital','Domicilio físico del establecimiento para validación.')}${cd.legalType?certBlock:''}`;
      }else{
        const mv=s.medval||{};
        const procedureType={non_surgical:'No quirúrgicos / consultorio',surgical:'Quirúrgicos o invasivos',both:'Ambos'}[mv.procedureType]||'Pendiente';
        const method={upload:'Subió documentos directamente a Pulzzo',validate:'Prefiere que Pulzzo valide en fuentes oficiales o directorios aplicables'}[mv.method]||'Pendiente';
        const surgical=mv.procedureType==='surgical'||mv.procedureType==='both';
        const pending=mv.pendingQuestion==='yes';
        const pendingNo=mv.pendingQuestion==='no';
        const statusCard=(title,value,note='')=>`<div class="profile-card"><h3>${htmlSafeProfile(title)}</h3><strong>${htmlSafeProfile(value||'Pendiente')}</strong>${note?`<p class="profile-card-note">${htmlSafeProfile(note)}</p>`:''}</div>`;
        const optionalNumber=(value,note='Opcional')=>String(value||'').trim()?'Capturado':`No capturado · ${note}`;
        const docDetailCard=(id,title,{required=false,optionalNote='Opcional, si aplica'}={})=>{
          const files=profileDocFiles(id);
          if(files.length){
            const st=profileDocState(id,files);
            return `<div class="profile-doc-group profile-doc-mini"><div class="profile-doc-group-head"><div><strong>${title}</strong><p>Documento cargado para revisión de Pulzzo.</p></div>${statusPill(st)}</div>${docFileRows(id)}</div>`;
          }
          const stateText=required?'Pendiente':'Opcional';
          return `<div class="profile-doc-group profile-doc-mini"><div class="profile-doc-group-head"><div><strong>${title}</strong><p>${required?'Documento requerido en el flujo seleccionado.':'Documento opcional dentro del flujo seleccionado.'}</p></div>${required?statusPill(stateText):`<span class="profile-status">No capturado · ${htmlSafeProfile(optionalNote)}</span>`}</div>${required?docFileRows(id):''}</div>`;
        };
        const noAplicaCard=(title,copy='El doctor indicó que este documento no corresponde a su formación o caso.')=>`<div class="profile-card profile-card-na"><h3>${htmlSafeProfile(title)}</h3><strong>No aplica</strong><p class="profile-card-note">${htmlSafeProfile(copy)}</p></div>`;
        const summaryBlock=`<div class="profile-doc-group profile-validation-summary"><div class="profile-doc-group-head"><div><strong>Validación médica y profesional</strong><p>Pulzzo revisará tu información médica, cédulas y documentos profesionales según los procedimientos registrados.</p></div><span class="profile-status">En revisión</span></div><div class="profile-doc-summary-grid">${statusCard('Tipo de procedimientos registrados',procedureType)}${statusCard('Método de validación elegido',method)}</div></div>`;
        let validationDetails='';
        if(mv.method==='validate'){
          validationDetails+=`<div class="profile-doc-group"><div class="profile-doc-group-head"><div><strong>Datos para validación por Pulzzo</strong><p>Estos datos se usan para revisar información en fuentes oficiales o directorios aplicables.</p></div><span class="profile-status">Validación pendiente por Pulzzo</span></div><div class="profile-doc-summary-grid">${statusCard('CURP',mv.curp?htmlSafeProfile(mv.curp):'Pendiente')}${statusCard('Número de cédula profesional médica',optionalNumber(mv.medicalLicenseNumber,'Opcional'))}${statusCard('Número de cédula de especialidad',optionalNumber(mv.specialtyLicenseNumber,'Opcional'))}${statusCard('Número de consejo o certificación profesional',optionalNumber(mv.councilNumber,'Opcional, si aplica'))}</div></div>`;
        }
        if(mv.method==='upload'){
          const uploadedDocs=[];
          uploadedDocs.push(docDetailCard('med_license','Cédula profesional médica',{required:true}));
          const specialtyDocs=(specialties||[]).map(label=>docDetailCard(profileDocIdForSpecialty(label),`Cédula de especialidad: ${htmlSafeProfile(label)}`,{required:true})).join('');
          if(specialtyDocs)uploadedDocs.push(specialtyDocs);
          if(surgical && !mv.generalSurgeryNotApplicable)uploadedDocs.push(docDetailCard('gen_surgery_license','Cédula de Cirugía General',{required:true}));
          if(surgical && !mv.councilNotApplicable)uploadedDocs.push(docDetailCard('council_cert','Consejo / certificación profesional',{required:false,optionalNote:'Opcional, si aplica'}));
          if(surgical && !mv.additionalNotApplicable)uploadedDocs.push(docDetailCard('additional_cert','Certificación adicional',{required:false,optionalNote:'Opcional, si aplica'}));
          validationDetails+=`<div class="profile-doc-group profile-doc-section-wrap"><div class="profile-doc-group-head"><div><strong>Documentos médicos cargados</strong><p>Documentos generados por el camino “Subir mis documentos ahora”.</p></div></div>${uploadedDocs.join('')||'<div class="profile-empty">No hay documentos médicos cargados.</div>'}</div>`;
        }
        const noAplicaItems=[];
        if(mv.generalSurgeryNotApplicable)noAplicaItems.push(noAplicaCard('Cédula de Cirugía General','El doctor indicó que esta cédula no corresponde a su formación o caso.'));
        if(mv.councilNotApplicable)noAplicaItems.push(noAplicaCard('Consejo / certificación profesional','El doctor indicó que este documento no aplica a su especialidad o procedimiento.'));
        if(mv.additionalNotApplicable)noAplicaItems.push(noAplicaCard('Certificación adicional','El doctor indicó que sus procedimientos no requieren certificación adicional.'));
        if(noAplicaItems.length){
          validationDetails+=`<div class="profile-doc-group"><div class="profile-doc-group-head"><div><strong>Documentos marcados como No aplica</strong><p>Estos documentos no deben aparecer como pendientes porque el doctor indicó que no corresponden a su caso.</p></div></div><div class="profile-doc-summary-grid">${noAplicaItems.join('')}</div></div>`;
        }
        if(pending){
          const pendingCards=`${statusCard('Documento en trámite','Sí')}${statusCard('Tipo de documento en trámite',mv.pendingDocType||'Pendiente')}${mv.pendingSpecialty?statusCard('Especialidad relacionada',mv.pendingSpecialty):''}${mv.curp?statusCard('CURP registrada',mv.curp,'Usaremos esta CURP para validar el documento profesional en trámite.'):''}`;
          validationDetails+=`<div class="profile-doc-group"><div class="profile-doc-group-head"><div><strong>Documento en trámite o no visible aún</strong><p>El doctor indicó que alguna cédula, certificación o documento profesional está en trámite o aún no aparece en fuentes oficiales.</p></div><span class="profile-status">Documento en trámite / revisión pendiente</span></div><div class="profile-doc-summary-grid">${pendingCards}</div>${docDetailCard('pending_proof','Constancia o comprobante de trámite',{required:true})}</div>`;
        }else if(pendingNo){
          validationDetails+=`<div class="profile-doc-group"><div class="profile-doc-group-head"><div><strong>Documentos en trámite</strong><p>Todos sus documentos están disponibles o no indicó documentos en trámite.</p></div><span class="profile-status">No</span></div></div>`;
        }
        const validationCards=`${summaryBlock}${validationDetails}`;
        profileDocsHtml=`${docGroup('official_id','Identificación oficial','Documento de identidad cargado para validar tu perfil.')}${docGroup('csf','Constancia de Situación Fiscal','Documento fiscal cargado para validar tus datos.')}${docGroup('office_address','Comprobante de domicilio','Domicilio profesional registrado para validación.')}${validationCards}`;
      }
      p.innerHTML=`<h2 class="profile-section-title">Documentos</h2><p class="profile-section-copy">Resumen documental de tu cuenta médica. Las correcciones se hacen aquí mismo y solo sobre el documento solicitado por Pulzzo.</p><div class="profile-list">${profileDocsHtml}</div>${renderProfileOnboardingFields(s)}<p class="profile-card-note">${sharedContext?'Demo local: PDF, PNG, JPEG o WebP. Hasta 5 MiB por archivo y 25 MiB en total.':'Los archivos guardados son metadatos de demostración.'}</p>`;
    }
    if(activeTab==='Fiscal y banco'){
      const bankFiles=profileDocFiles('bank_cover');
      const bankStatus=profileDocState('bank_cover',bankFiles);
      const bankRejected=normalizeProfileDocStatus(bankStatus)==='Rechazado';
      const bankPending=normalizeProfileDocStatus(bankStatus)==='Pendiente';
      const bankReason=(bankFiles.find(f=>normalizeProfileDocStatus(f.status)==='Rechazado')||{}).reason||defaultProfileRejectionReason;
      const bankActions=`${bankFiles.length?'<button class="profile-btn ui-action-secondary" type="button" data-profile-doc="Carátula de estado de cuenta" data-profile-doc-id="bank_cover" data-profile-doc-index="0">Ver documento</button>':''}${bankRejected?profileUploadAction('bank_cover','Volver a subir'):(bankPending?profileUploadAction('bank_cover','Subir documento'):sharedContext&&canEditDoctorProfile()?profileUploadAction('bank_cover','Reemplazar archivo',0):'')}`;
      p.innerHTML=`<h2 class="profile-section-title">Fiscal y banco</h2><p class="profile-section-copy">Datos para pagos y validación bancaria. Si Pulzzo solicita una corrección, solo se habilitará el campo o archivo indicado.</p><div class="profile-edit-grid profile-fiscal-grid">${profileDataField('fiscal.titular',s.fiscal?.titular,'Titular','','text',!!s.submitted)}${profileDataField('fiscal.rfc',s.fiscal?.rfc,'RFC','','text',!!s.submitted)}${profileDataField('fiscal.banco',s.fiscal?.banco,'Banco','','text',!!s.submitted)}${profileDataField('fiscal.clabe',s.fiscal?.clabe,'CLABE','','text',!!s.submitted)}</div><div class="profile-bank-cover-row" id="profile-bank-cover"><div><strong>Carátula de estado de cuenta</strong>${bankRejected?correctionReasonHtml(bankReason):''}</div><div class="profile-doc-subrow-actions">${statusPill(bankStatus)}${bankActions}</div></div>`;
    }
    if(activeTab==='Procedimientos'){
      const profileAccountType=(s.profile?.accountType||doctorStorage.getItem('pulzzoDoctorAccountType')||'doctor').toLowerCase();
      const isClinicProcedureProfile=profileAccountType!=='doctor';
      const cats=isClinicProcedureProfile?procedimientosData:profileProcedureCategories(s);
      const pickerGroups=cats.map(cat=>{
        const options=cat.items.map(item=>`<label class="proc-option ui-choice" data-profile-proc="${htmlSafeProfile(item)}" data-proc-value="${htmlSafeProfile(item)}" data-proc-label="${htmlSafeProfile(norm(item))}"><input type="checkbox" value="${htmlSafeProfile(item)}"><span class="proc-check"></span><span class="proc-label">${htmlSafeProfile(item)}</span></label>`).join('');
        return `<div class="proc-group" data-profile-group="${htmlSafeProfile(cat.group)}"><div class="proc-group-label"><span>${htmlSafeProfile(cat.group)}</span></div>${options}</div>`;
      }).join('');
      const specialtyPickerHtml=isClinicProcedureProfile?`<div class="proc-picker profile-specialty-picker" id="profileSpecialtyPicker"><button class="proc-picker-toggle ui-action-secondary" id="profileSpecialtyToggle" type="button"><span id="profileSpecialtySummary" class="is-placeholder">Selecciona especialidad</span><span>⌄</span></button><div class="proc-picker-menu hidden" id="profileSpecialtyMenu"><input class="proc-picker-search" id="profileSpecialtySearch" type="text" placeholder="Buscar especialidad..." autocomplete="off"><div class="proc-picker-options" id="profileSpecialtyOptions">${procedimientosData.map(cat=>`<button class="proc-option profile-specialty-option ui-choice" type="button" data-profile-specialty-group="${htmlSafeProfile(cat.group)}"><span class="proc-label">${htmlSafeProfile(profileGroupToSpecialtyLabel(cat.group))}</span></button>`).join('')}</div></div><div class="proc-selected-note">Primero elige la especialidad que quieres agregar o actualizar.</div></div>`:'';
      const procedureCards=renderGroupedProfileProcedures(s.procedures||[]);
      const pickerTitle=isClinicProcedureProfile?'Agregar especialidad o procedimiento':'Agregar procedimientos';
      const pickerCopy=isClinicProcedureProfile?'Selecciona una especialidad y después los procedimientos que ofrecerás. Si no encuentras un procedimiento exacto, selecciona Otro y podrás escribirlo manualmente.':'Busca y selecciona los procedimientos que ofrecerás. Si no encuentras un procedimiento exacto, busca y selecciona Otro, da click en Agregar procedimiento y podrás escribirlo manualmente.';
      p.innerHTML=`<h2 class="profile-section-title">Procedimientos</h2><p class="profile-section-copy">Procedimientos que ofrecerás con Pulzzo.</p><div class="profile-proc-list">${procedureCards}</div><div class="profile-procedure-picker" id="profileProcPanel"><h3>${pickerTitle}</h3><p>${pickerCopy}</p><div class="profile-picker-grid ${isClinicProcedureProfile?'profile-picker-grid-clinic':''}">${specialtyPickerHtml}<div class="proc-picker" id="profileProcPicker"><button class="proc-picker-toggle ui-action-secondary" id="profileProcToggle" type="button"><span id="profileProcSummary" class="is-placeholder">${isClinicProcedureProfile?'Selecciona especialidad primero':'Selecciona procedimientos'}</span><span>⌄</span></button><div class="proc-picker-menu hidden" id="profileProcMenu"><input class="proc-picker-search" id="profileProcSearch" type="text" placeholder="Buscar procedimiento..." autocomplete="off"><div class="proc-picker-toolbar"><button type="button" id="profileProcSelectAll" class="ui-action-secondary">Seleccionar todo</button><button type="button" id="profileProcClear" class="ui-action-secondary">Borrar todo</button><span id="profileProcCount">0 seleccionados</span></div><div class="proc-picker-options" id="profileProcOptions">${pickerGroups||'<div class="proc-empty">No encontramos procedimientos disponibles.</div>'}</div><div id="profileProcEmptySearch">No encontramos procedimientos con esa búsqueda.</div></div><div class="proc-selected-note">${isClinicProcedureProfile?'Puedes seleccionar varios procedimientos de la especialidad elegida.':'Puedes seleccionar varios procedimientos de una o varias especialidades.'}</div><div class="profile-proc-selected hidden" id="profileProcChips"></div><div id="profileProcOtherWrap" class="hidden"><label>Escribe el procedimiento</label><input id="profileProcOtherInput" type="text" placeholder="Ej. Procedimiento específico"><div class="helper">Se agregará como procedimiento personalizado al presionar Agregar procedimiento.</div></div></div><button class="profile-btn profile-btn-coral ui-action-primary" type="button" id="profileAddProcBtn">Agregar procedimiento</button></div></div>`;
      document.querySelectorAll('[data-profile-remove-proc]').forEach(btn=>btn.onclick=()=>{if(!canEditDoctorProfile())return;const next=getState();next.procedures=(next.procedures||[]).filter((_,idx)=>idx!==Number(btn.dataset.profileRemoveProc));setProfileState(next);renderProfile();});
      document.querySelectorAll('[data-profile-remove-specialty]').forEach(btn=>btn.onclick=(ev)=>{
        ev.preventDefault();
        ev.stopPropagation();
        if(!canEditDoctorProfile())return;
        const group=btn.dataset.profileRemoveSpecialty||'';
        if(!group) return;
        const label=profileGroupToSpecialtyLabel(group);
        if(!confirm('¿Quieres quitar esta especialidad y sus procedimientos seleccionados?')) return;
        const next=getState();
        next.procedures=(next.procedures||[]).filter(proc=>norm(profileProcedureGroupName(proc))!==norm(group));
        next.specialties=(Array.isArray(next.specialties)?next.specialties:[]).filter(item=>norm(profileNormalizeSpecialtyLabel(item))!==norm(label));
        let stored=[];try{stored=JSON.parse(doctorStorage.getItem('pulzzoDoctorSpecialties')||'[]')}catch(e){stored=[]}
        if(!sharedContext)doctorStorage.setItem('pulzzoDoctorSpecialties',JSON.stringify((Array.isArray(stored)?stored:[]).filter(item=>norm(profileNormalizeSpecialtyLabel(item))!==norm(label))));
        setProfileState(next);
        renderProfile();
      });
      bindProfileProcedurePicker();
    }
    const servicingSections={'Pacientes interesados':renderInterestedDemo,'Pacientes por operar':renderToOperateDemo,'Historial':renderHistoryDemo};
    if(servicingSections[activeTab])p.innerHTML=`<h2 class="profile-section-title">${htmlSafeProfile(activeTab)}</h2><p class="profile-section-copy">Vista local recibida manualmente. Solo contiene solicitudes y pagos de tu proveedor vinculado; no es información en tiempo real.</p><div class="profile-pipeline-head profile-interested-head"><span>Paciente / solicitud</span><span>Procedimiento propio</span><span>Estado</span><span>Pagos al proveedor</span><span>Detalle</span></div>${servicingSections[activeTab]()}`;
    if(['Documentos','Fiscal y banco'].includes(activeTab))bindProfileDataInputs();
    bindProfileDocModal();
    bindProfilePhotoActions();
    if(sharedContext)sharedFlow.hydratePhoto(document.getElementById('profileSharedPhoto'));
    bindProfileRequestModal();
    applySubmittedProfileLock(s);
    renderDoctorCorrection(s);
  }
  const DOCTOR_CORRECTION_FIELDS=['fiscal.rfc','fiscal.clabe','fiscal.banco','fiscal.titular','medval.procedureType','medval.method','medval.curp','medval.medicalLicenseNumber','medval.specialtyLicenseNumber','medval.councilNumber','medval.pendingQuestion','medval.pendingDocType','medval.pendingSpecialty','medval.generalSurgeryNotApplicable','medval.councilNotApplicable','medval.additionalNotApplicable','clinicDocs.legalType','clinicDocs.sanitaryDocType','clinicDocs.certRequired','clinicDocs.certProcedure'];
  const DOCTOR_CORRECTION_LABELS={'fiscal.rfc':'RFC','fiscal.clabe':'CLABE','fiscal.banco':'Banco','fiscal.titular':'Titular','medval.procedureType':'Tipo de procedimientos','medval.method':'Método de validación','medval.curp':'CURP','medval.medicalLicenseNumber':'Cédula profesional médica','medval.specialtyLicenseNumber':'Cédula de especialidad','medval.councilNumber':'Consejo o certificación','medval.pendingQuestion':'Documento en trámite','medval.pendingDocType':'Tipo de documento en trámite','medval.pendingSpecialty':'Especialidad del documento en trámite','medval.generalSurgeryNotApplicable':'Cirugía General: no aplica','medval.councilNotApplicable':'Consejo: no aplica','medval.additionalNotApplicable':'Certificación adicional: no aplica','clinicDocs.legalType':'Figura legal','clinicDocs.sanitaryDocType':'Documento sanitario','clinicDocs.certRequired':'Certificación adicional requerida','clinicDocs.certProcedure':'Procedimiento relacionado'};
  const DOCTOR_CORRECTION_CHOICES={'medval.procedureType':[['non_surgical','No quirúrgicos / consultorio'],['surgical','Quirúrgicos o invasivos'],['both','Ambos']],'medval.method':[['upload','Subir documentos'],['validate','Solicitar validación']],'medval.pendingQuestion':[['yes','Sí'],['no','No']],'clinicDocs.legalType':[['physical','Persona física'],['moral','Persona moral']],'clinicDocs.sanitaryDocType':[['notice','Aviso de funcionamiento'],['license','Licencia sanitaria'],['responsible','Aviso de responsable sanitario'],['other','Otro permiso/documento']],'clinicDocs.certRequired':[['yes','Sí'],['no','No']]};
  function correctionFieldValue(state,field){const [group,key]=field.split('.');return state[group]?.[key]??'';}
  function renderDoctorCorrection(state){
    const panel=document.getElementById('doctorProfilePanel'),service=window.PulzzoDemoServicing;
    if(sharedContext||!panel||!service||!state.submitted)return;
    const request=state.demoCorrection;
    if(!request||request.doctorAccountId!==doctorAccountId||request.providerId!==state.demoProviderId)return;
    const fields=DOCTOR_CORRECTION_FIELDS.filter(field=>service.canEditCorrection?.(state,doctorAccountId,field));
    let controls='';
    if(request.status==='requested'&&fields.length){
      controls=fields.map(field=>{
        const id='doctor-correction-'+field.replace('.','-'),label=service.FIELD_LABELS?.[field]||DOCTOR_CORRECTION_LABELS[field],draft=state.demoCorrectionDraft||{};
        const value=Object.prototype.hasOwnProperty.call(draft,field)?draft[field]:correctionFieldValue(state,field);
        const attr=`id="${id}" data-doctor-correction-field="${field}"`;
        const choices=DOCTOR_CORRECTION_CHOICES[field];
        const input=choices?`<select ${attr}><option value="">Selecciona una opción</option>${choices.map(([key,text])=>`<option value="${key}"${value===key?' selected':''}>${htmlSafeProfile(text)}</option>`).join('')}</select>`:field.endsWith('NotApplicable')?`<input ${attr} type="checkbox"${value===true?' checked':''}>`:`<input ${attr} type="text" maxlength="200" value="${htmlSafeProfile(value)}">`;
        return `<div class="profile-edit-field"><label for="${id}">${htmlSafeProfile(label)}</label>${input}</div>`;
      }).join('');
    }
    const copy=request.status==='submitted'?'Correcciones enviadas. Los datos originales siguen bloqueados hasta recibir la revisión.':request.status==='approved'?'Correcciones aprobadas y recibidas en este navegador.':'Solo puedes corregir los campos habilitados en esta solicitud. El borrador no modifica el perfil enviado. Usa “Enviar correcciones” en el intercambio demo cuando termines.';
    panel.insertAdjacentHTML('afterbegin',`<section class="profile-data-card doctor-correction-card"><h3>Corrección de perfil · demo local</h3><p>${htmlSafeProfile(copy)}</p><p>${htmlSafeProfile(request.reason||'')}</p><div class="profile-edit-grid">${controls}</div><p id="doctorCorrectionMessage" role="status" aria-live="polite"></p></section>`);
    document.querySelectorAll('[data-doctor-correction-field]').forEach(input=>{
      const requestId=request.requestId,nonce=request.nonce,version=request.version;
      const update=()=>{
        try{
          assertDoctorAccount();
          const next=getState(),active=next.demoCorrection,field=input.dataset.doctorCorrectionField;
          if(active?.requestId!==requestId||active.nonce!==nonce||active.version!==version||!DOCTOR_CORRECTION_FIELDS.includes(field)||!service.canEditCorrection(next,doctorAccountId,field))throw Error('La autorización de corrección cambió. Recibe la revisión actualizada.');
          const value=input.type==='checkbox'?input.checked:String(input.value).slice(0,200);
          const choices=DOCTOR_CORRECTION_CHOICES[field];
          if(choices&&!choices.some(([key])=>key===value)&&value!=='')throw Error('Selecciona una opción válida.');
          next.demoCorrectionDraft={...(next.demoCorrectionDraft||{})};
          if(value===correctionFieldValue(next,field))delete next.demoCorrectionDraft[field];else next.demoCorrectionDraft[field]=value;
          setProfileState(next);
          const msg=document.getElementById('doctorCorrectionMessage');if(msg)msg.textContent='Borrador guardado localmente. Aún no se ha enviado.';
        }catch(error){const msg=document.getElementById('doctorCorrectionMessage');if(msg)msg.textContent=error.message;}
      };
      input.addEventListener('input',update);input.addEventListener('change',update);
    });
  }
  function applySubmittedProfileLock(state){
    if(!state.submitted&&(!sharedContext||sharedContext.canEdit()))return;
    const selectors='[data-profile-model], [data-profile-contact-edit], [data-profile-contact-cancel], [data-profile-contact-save], [data-profile-contact-field], input[name="profileVisibleContact"], [data-profile-tag-input], [data-profile-tag-remove], [data-profile-attention-action], [data-profile-upload-doc], [data-profile-remove-proc], [data-profile-remove-specialty], #profileAddProcBtn, #profileModifyPhoto, #profilePhotoUploadBtn, #profilePhotoCameraBtn, #profilePhotoSocialBtn, #profilePhotoUploadInput, #profilePhotoCameraInput, #profileProcToggle, #profileSpecialtyToggle';
    document.querySelectorAll(selectors).forEach(control=>{control.disabled=true;control.setAttribute('aria-disabled','true');control.setAttribute('title','Perfil enviado: requiere corrección autorizada por revisión.');});
  }
  const doctorBridge={
    getState,
    save:(next,options)=>saveDoctorState(next,{...options,servicing:true}),
    refresh:renderProfile,
    account:()=>doctorAccountCurrent()?{doctorAccountId}:null
  };
  if(sharedContext)window.PulzzoSharedDoctorBridge=doctorBridge;else window.PulzzoDoctorDemoBridge=doctorBridge;
  // A cached rendered page must not act on a newly selected account in another tab.
  ['click','input','change','submit'].forEach(type=>document.addEventListener(type,event=>{
    if(sharedContext&&type==='click'&&event.target?.closest?.('a[data-shared-return]')?.closest?.('#shared-doctor-banner'))return;
    if((!sharedContext&&location.hash!=='#perfil-medico')||doctorAccountCurrent())return;
    event.preventDefault();event.stopImmediatePropagation();staleDoctorProfile();
  },true));
  window.addEventListener('storage',event=>{
    if((sharedContext||event.key===null||[DOCTOR_ACCOUNT_KEY,DOCTOR_STATE_KEY].includes(event.key))&&!doctorAccountCurrent())staleDoctorProfile();
  });
  function syncProfileMode(){
    if(sharedContext)sharedFlow.syncRoute();
    let isProfile = location.hash === '#perfil-medico';
    if(sharedContext&&!doctorAccountCurrent()){document.body.classList.toggle('profile-mode',isProfile);staleDoctorProfile();sharedFlow.showError(Error('La sesión o el expediente cambió. Vuelve a abrirlo desde tu acceso.'));document.querySelectorAll('.form-grid input,.form-grid select,.form-grid button').forEach(control=>{control.disabled=true;});return;}
    if(isProfile && (!doctorAccountCurrent() || !getState().profile?.email)&&!sharedContext){window.location.href='registro-doctor.html';isProfile=false;}
    else if(isProfile&&!sharedContext&&doctorStorage.getItem('pulzzo_doctor_verified')!=='true'){window.location.href='verificacion-doctor.html';isProfile=false;}
    else if(isProfile&&sharedContext&&!sharedContext.isAssistant&&!sharedContext.isVerified){sharedFlow.showError(Error('Verifica el acceso como titular para continuar.'));isProfile=false;}
    document.body.classList.toggle('profile-mode', isProfile);
    if(isProfile){document.title='Perfil médico | Pulzzo';renderProfile();window.scrollTo(0,0);}else{document.title=sharedContext?'Completar registro médico | Pulzzo':'Regístrate como doctor o clínica | Pulzzo';if(sharedContext)window.scrollTo(0,0);}
  }
  window.addEventListener('hashchange',()=>{++profilePhotoReadVersion;closeProfilePhotoCamera();syncProfileMode();});
  window.addEventListener('pagehide',()=>{profilePageActive=false;++profilePhotoReadVersion;closeProfilePhotoCamera();closeProfileDoc();closeProfileRequestModal();});
  window.addEventListener('pageshow',event=>{profilePageActive=true;if(event.persisted)syncProfileMode();});
  document.addEventListener('DOMContentLoaded', syncProfileMode);
  syncProfileMode();
})();
