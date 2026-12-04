
if(new URLSearchParams(location.search).get("native")==="1"){PulzzoNativeRegistration.verify();}else{

(function () {
  var demo = window.PulzzoPatientDemo;
  var storage;
  var code = document.getElementById('code');
  var button = document.getElementById('verify-btn');
  var message = document.getElementById('message');
  var nextLink = document.getElementById('demo-next-link');
  var currentIdentity = '';
  var finished = false;
  var DEMO_CODE = '123456';

  function identityOf(patient) {
    if (!patient || typeof patient !== 'object' || Array.isArray(patient)) return '';
    var email = patient.correo || patient.email;
    if (typeof email !== 'string' || !email.trim()) return '';
    return JSON.stringify([email, patient.celular || patient.phone || '', patient.fullName || patient.nombre || '', patient.demoId || '']);
  }
  function showMessage(text, ok) {
    message.className = 'toast ' + (ok ? 'ok' : 'err');
    message.textContent = text;
  }
  function destination() {
    return 'solicitud-paciente.html#' + demo.resumeView(demo.readStorage(storage, 'pulzzo_application', {}));
  }
  function guardPatient() {
    var identity = identityOf(demo.readStorage(storage, 'pulzzo_patient', {}));
    if (!identity || (currentIdentity && currentIdentity !== identity)) {
      code.disabled = true;
      button.disabled = true;
      showMessage(identity ? 'El registro local cambió. Vuelve al acceso antes de continuar.' : 'Primero crea un registro en este navegador. No se ha verificado ninguna cuenta.');
      nextLink.href = identity ? 'login-paciente.html' : 'registro-paciente.html';
      nextLink.textContent = identity ? 'Volver al acceso' : 'Crear registro';
      return false;
    }
    currentIdentity = identity;
    if (storage.getItem('pulzzo_verified') === 'true') {
      code.disabled = true;
      button.disabled = true;
      finished = true;
      showMessage('Este paso ya está completo. Puedes continuar tu avance guardado.', true);
      nextLink.href = destination();
      nextLink.textContent = 'Continuar solicitud';
      return false;
    }
    return true;
  }
  try {
    if (!demo) throw new Error('Demo unavailable');
    storage = window.localStorage;
    storage.getItem('pulzzo_patient');
    demo.scrubKnownStorage(storage);
    if (guardPatient()) code.disabled = false;
  } catch (error) {
    showMessage('No pudimos abrir el registro local. Recarga la página y verifica el almacenamiento del navegador.');
    return;
  }
  code.addEventListener('input', function () {
    code.value = code.value.replace(/\D/g, '').slice(0, 6);
    button.disabled = finished || code.disabled || code.value.length !== 6;
    if (!finished) { message.className = 'toast'; message.textContent = ''; }
  });
  function refreshSafely() {
    try {
      if (guardPatient()) {
        code.disabled = false;
        button.disabled = finished || code.value.length !== 6;
      }
    } catch (error) { code.disabled = true; button.disabled = true; }
  }
  window.addEventListener('storage', refreshSafely);
  window.addEventListener('pageshow', refreshSafely);
  document.getElementById('verify-form').addEventListener('submit', function (event) {
    event.preventDefault();
    try {
      if (finished || !guardPatient()) return;
      if (code.value !== DEMO_CODE) {
        showMessage('Ese no es el código de ejemplo. Usa 123456; no ingreses códigos reales.');
        code.focus();
        return;
      }
      button.disabled = true;
      storage.setItem('pulzzo_verified', 'true');
      finished = true;
      showMessage('Verificación completa. Continuamos con tu solicitud de ejemplo.', true);
      window.location.href = destination();
    } catch (error) {
      button.disabled = false;
      showMessage('No pudimos guardar este paso. Revisa el almacenamiento del navegador y vuelve a intentarlo.');
    }
  });
  document.getElementById('resend').addEventListener('click', function () {
    if (!finished) showMessage('El código de ejemplo es 123456. No se envían correos, SMS ni mensajes de WhatsApp.', true);
  });
})();

}
