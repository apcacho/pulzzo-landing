
(function () {
  // Preserve the referral/invitation and exact scoped expediente before any
  // legacy portal read or write. All new arrivals share the verified CRM flow.
  var entryParams=new URLSearchParams(window.location.search||'');
  if(entryParams.has('crmExp')||entryParams.has('crmMode')){
    var scoped=window.PulzzoPatientOnboarding.open(window);
    if(!scoped)throw new Error('No hay una sesión activa para este expediente.');
    if(scoped.isHolder&&!scoped.getExpedient().initialRegistration){
      const form=document.getElementById('patientRegisterForm'),button=document.getElementById('register-demo-btn'),saved=JSON.parse(scoped.storage.getItem('pulzzo_application')),person=JSON.parse(scoped.storage.getItem('pulzzo_patient')),parts=saved.identity?.nameParts||{};
      const values={primer_nombre:parts.first,segundo_nombre:parts.second,apellido_paterno:parts.paternal,apellido_materno:parts.maternal,correo:person.email||person.correo,celular:person.phone||person.celular};
      Object.entries(values).forEach(([id,value])=>{const input=document.getElementById(id);input.value=value||'';input.readOnly=['correo','celular'].includes(id);});
      ['primer_nombre','apellido_paterno'].forEach(id=>document.getElementById(id).required=true);button.disabled=false;
      form.addEventListener('submit',event=>{event.preventDefault();try{const get=id=>document.getElementById(id).value.trim(),next=JSON.parse(scoped.storage.getItem('pulzzo_application'));next.identity={...next.identity,nameParts:{first:get('primer_nombre'),second:get('segundo_nombre'),paternal:get('apellido_paterno'),maternal:get('apellido_materno')}};next.identity.name=Object.values(next.identity.nameParts).filter(Boolean).join(' ');scoped.storage.setItem('pulzzo_application',JSON.stringify(next));scoped.completeInitialRegistration();location.href=scoped.urlFor('solicitud-paciente.html');}catch(error){document.getElementById('register-message').textContent=error.message;}});
    }else window.location.href=scoped.urlFor('solicitud-paciente.html');
    return;
  }
  if(entryParams.get('legacy')!=='1'){
    const form=document.getElementById('patientRegisterForm'),button=document.getElementById('register-demo-btn');
    form.querySelectorAll('input[readonly]').forEach(input=>{input.readOnly=false;});
    ['primer_nombre','apellido_paterno','correo','celular'].forEach(id=>{document.getElementById(id).required=true;});
    button.disabled=false;
    form.addEventListener('submit',event=>{event.preventDefault();const get=id=>document.getElementById(id).value.trim();try{PulzzoNativeRegistration.stage('patient',{name:['primer_nombre','segundo_nombre','apellido_paterno','apellido_materno'].map(get).filter(Boolean).join(' '),email:get('correo'),phone:get('celular'),nameParts:{first:get('primer_nombre'),second:get('segundo_nombre'),paternal:get('apellido_paterno'),maternal:get('apellido_materno')}});}catch(error){document.getElementById('register-message').textContent=error.message;}});
    return;
  }
  // Explicit legacy recovery only: existing records remain in their old portal.
  var form = document.getElementById('patientRegisterForm');
  var button = document.getElementById('register-demo-btn');
  var consent = document.getElementById('consent');
  var message = document.getElementById('register-message');
  var demo = window.PulzzoPatientDemo;
  var storage;
  var recoveryBox = document.getElementById('recovery-box');
  var recoveryKeys = ['pulzzo_patient', 'pulzzo_application', 'pulzzo_backend_payload', 'pulzzo_register_backend_payload', 'pulzzo_verification_backend_payload', 'pulzzo_verified'];
  var backupKey = 'pulzzo_patient_demo_recovery_backup';

  function isObject(value) { return value && typeof value === 'object' && !Array.isArray(value); }
  function readRecord(key) {
    var raw = storage.getItem(key);
    if (raw === null || !raw.trim() || raw.trim() === '{}') return { present: false, value: {} };
    try {
      var value = JSON.parse(raw);
      return { present: true, value: value, malformed: !isObject(value) };
    } catch (error) { return { present: true, value: null, malformed: true }; }
  }
  function needsRecovery() {
    var patient = readRecord('pulzzo_patient');
    var application = readRecord('pulzzo_application');
    var email = isObject(patient.value) && (patient.value.correo || patient.value.email);
    var knownIdentity = typeof email === 'string' && email.trim();
    return patient.malformed || application.malformed || (patient.present && !knownIdentity) || (application.present && !knownIdentity);
  }
  function hasExistingRecord() {
    // Never replace an existing identity or application, even if its JSON is damaged.
    return ['pulzzo_patient', 'pulzzo_application'].some(function (key) {
      var value = storage.getItem(key);
      return value !== null && value.trim() !== '' && value.trim() !== '{}';
    });
  }
  function refresh() {
    var exists = hasExistingRecord();
    if(!exists){window.location.href='asistido-demo.html?mode=self&kind=patient';return;}
    button.disabled = exists;
    var recoverable = needsRecovery();
    recoveryBox.hidden = !recoverable;
    message.textContent = recoverable
      ? 'Hay datos locales dañados o un avance sin registro asociado. Puedes reiniciar esta demo de forma explícita; los datos legibles se respaldarán antes de borrarlos.'
      : exists
        ? 'Ya hay un registro o avance local. Usa “Iniciar sesión” para retomarlo; no reemplazaremos sus datos.'
        : 'Estos datos de ejemplo se guardarán solo en este navegador.';
  }
  try {
    if (!demo) throw new Error('Demo unavailable');
    storage = window.localStorage;
    storage.getItem('pulzzo_patient');
    demo.scrubKnownStorage(storage);
    refresh();
  } catch (error) {
    message.textContent = 'No pudimos acceder al almacenamiento local. Recarga la página y permite el almacenamiento de este sitio para usar la demo.';
    return;
  }
  function refreshSafely() {
    try { refresh(); } catch (error) { button.disabled = true; }
  }
  window.addEventListener('storage', refreshSafely);
  window.addEventListener('pageshow', refreshSafely);
  document.getElementById('reset-demo-btn').addEventListener('click', function () {
    try {
      if (!needsRecovery()) { refresh(); return; }
      if (!window.confirm('¿Reiniciar la demo local de paciente? Se borrarán el registro y su avance de este navegador. Guardaremos una copia local de los datos legibles sin contraseñas; los datos inválidos o ilegibles se descartarán sin respaldo. No afecta al portal de doctores ni crea una cuenta real.')) return;
      var records = {};
      recoveryKeys.forEach(function (key) {
        var raw = storage.getItem(key);
        if (raw === null) return;
        try {
          var value = JSON.parse(raw);
          if (isObject(value)) records[key] = demo.scrubSecrets(value);
          else if (key === 'pulzzo_verified' && typeof value === 'boolean') records[key] = value;
        } catch (error) { /* Never copy unreadable text that could contain credentials. */ }
      });
      var previous = demo.readStorage(storage, backupKey, {});
      var history = Array.isArray(previous.history) ? previous.history : [];
      history.push({ savedAt: new Date().toISOString(), records: records });
      storage.setItem(backupKey, JSON.stringify(demo.scrubSecrets({ history: history })));
      recoveryKeys.forEach(function (key) { storage.removeItem(key); });
      consent.checked = false;
      refresh();
      message.textContent = 'Registro reiniciado. Los datos legibles se respaldaron sin contraseñas; puedes comenzar con los datos ficticios mostrados.';
    } catch (error) {
      message.textContent = 'No pudimos completar el reinicio. No inicies otro registro hasta que el almacenamiento esté disponible.';
      button.disabled = true;
    }
  });
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    try {
      if (hasExistingRecord()) { refresh(); return; }
      // No second registration model, including after an explicit legacy reset.
      window.location.href = 'asistido-demo.html?mode=self&kind=patient';
    } catch (error) {
      button.disabled = false;
      message.textContent = 'No pudimos guardar la demo. Revisa el almacenamiento del navegador y vuelve a intentarlo.';
    }
  });
})();
