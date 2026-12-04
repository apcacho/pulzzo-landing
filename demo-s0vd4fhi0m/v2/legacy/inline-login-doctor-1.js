
document.getElementById('doctor-login-form').addEventListener('submit', function(event) {
  event.preventDefault();
  const identity = document.getElementById('email').value.trim();
  const message = document.getElementById('doctor-login-message');
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identity);
  const isPhone = /^\d[\d\s()+-]+$/.test(identity) && identity.replace(/\D/g,'').length === 10;
  if(!isEmail && !isPhone) { message.textContent='Ingresa un correo o celular de ejemplo válido.'; return; }
  let doctor = {}, profile = {};
  try { doctor = JSON.parse(localStorage.getItem('pulzzo_doctor') || '{}'); } catch (_) {}
  try { profile = JSON.parse(localStorage.getItem('pulzzoDoctorOnboardingCleanV3') || '{}'); } catch (_) {}
  if(!doctor || typeof doctor !== 'object' || Array.isArray(doctor)) doctor = {};
  if(!profile || typeof profile !== 'object' || Array.isArray(profile)) profile = {};
  const saved = isEmail ? (doctor.correo || profile.profile?.email) : (doctor.celular || profile.contact?.registered);
  const normalize = value => isEmail ? String(value || '').trim().toLowerCase() : String(value || '').replace(/\D/g,'');
  if(!saved || normalize(saved) !== normalize(identity)) {
    message.textContent='No hay un perfil de ejemplo guardado para ese contacto. Regístrate primero en este navegador.';
    return;
  }
  window.location.href = localStorage.getItem('pulzzo_doctor_verified') === 'true' ? 'registro-doctor.html?legacy=1#perfil-medico' : 'verificacion-doctor.html';
});
