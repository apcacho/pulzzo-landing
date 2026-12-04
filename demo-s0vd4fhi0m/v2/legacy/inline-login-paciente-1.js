
(function () {
  var form = document.getElementById('patientLoginForm');
  var identifier = document.getElementById('email');
  var button = document.getElementById('login-demo-btn');
  var message = document.getElementById('login-message');
  var demo = window.PulzzoPatientDemo;
  var storage;
  var displayedIdentity = '';

  function identityOf(patient) {
    if (!patient || typeof patient !== 'object' || Array.isArray(patient)) return '';
    var email = patient.correo || patient.email;
    if (typeof email !== 'string' || !email.trim()) return '';
    return JSON.stringify([email, patient.celular || patient.phone || '', patient.fullName || patient.nombre || '', patient.demoId || '']);
  }
  function readPatient() { return demo.readStorage(storage, 'pulzzo_patient', {}); }
  function refresh() {
    try {
      var patient = readPatient();
      displayedIdentity = identityOf(patient);
      identifier.value = displayedIdentity ? (patient.correo || patient.email) : '';
      button.disabled = !displayedIdentity;
      message.textContent = displayedIdentity
        ? 'Este acceso solo retoma la demo local. No verifica identidad ni usa contraseñas.'
        : 'No hay un registro local disponible. Usa “Crear registro” para comenzar.';
    } catch (error) {
      button.disabled = true;
      message.textContent = 'No pudimos leer el almacenamiento local. Permite el almacenamiento de este sitio para continuar la demo.';
    }
  }
  try {
    if (!demo) throw new Error('Demo unavailable');
    storage = window.localStorage;
    storage.getItem('pulzzo_patient');
    demo.scrubKnownStorage(storage);
    refresh();
  } catch (error) {
    message.textContent = 'No pudimos abrir la demo local. Recarga la página y verifica que el almacenamiento de este sitio esté disponible.';
    return;
  }
  window.addEventListener('storage', refresh);
  window.addEventListener('pageshow', refresh);
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    try {
      demo.scrubKnownStorage(storage);
      var currentIdentity = identityOf(readPatient());
      if (!currentIdentity || currentIdentity !== displayedIdentity) {
        refresh();
        message.textContent = 'El registro local cambió. Revisa el registro mostrado antes de continuar.';
        return;
      }
      button.disabled = true;
      if (storage.getItem('pulzzo_verified') !== 'true') {
        window.location.href = 'verificacion-cuenta.html';
        return;
      }
      var state = demo.readStorage(storage, 'pulzzo_application', {});
      window.location.href = 'solicitud-paciente.html#' + demo.resumeView(state);
    } catch (error) {
      button.disabled = false;
      message.textContent = 'No pudimos recuperar tu demo. Tu registro no se ha reemplazado; vuelve a intentarlo.';
    }
  });
})();
