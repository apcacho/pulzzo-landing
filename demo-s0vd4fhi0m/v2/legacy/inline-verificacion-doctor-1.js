
if(new URLSearchParams(location.search).get("native")==="1"){PulzzoNativeRegistration.verify();}else{

let doctor = {};
try { doctor = JSON.parse(localStorage.getItem('pulzzo_doctor') || '{}'); } catch (_) {}
if(!doctor || typeof doctor !== 'object' || Array.isArray(doctor)) doctor = {};
const doctorIdentity = JSON.stringify([doctor.correo || '', doctor.celular || '']);
const copy = document.getElementById('verify-copy');
copy.textContent = 'Simulación local para ' + (doctor.correo || 'tu cuenta médica') + '. Usa el código de ejemplo 123456. No se envían mensajes.';
const code = document.getElementById('code');
const btn = document.getElementById('verify-btn');
const msg = document.getElementById('message');
code.addEventListener('input', () => { code.value = code.value.replace(/\D/g,'').slice(0,6); btn.disabled = code.value.length !== 6; });
document.getElementById('verify-form').addEventListener('submit', e => {
  e.preventDefault();
  let currentDoctor = {};
  try { currentDoctor = JSON.parse(localStorage.getItem('pulzzo_doctor') || '{}') || {}; } catch (_) {}
  if(!(doctor.correo || doctor.celular) || doctorIdentity !== JSON.stringify([currentDoctor.correo || '', currentDoctor.celular || ''])) { msg.className='toast err'; msg.textContent='Registra primero tu cuenta de ejemplo o vuelve a abrir esta verificación para la cuenta actual.'; return; }
  if(code.value !== '123456') { msg.className='toast err'; msg.textContent='Usa el código de ejemplo 123456.'; return; }
  if(btn.dataset.submitting === 'true') return;
  btn.dataset.submitting = 'true'; btn.disabled = true;
  localStorage.setItem('pulzzo_doctor_verified','true');
  localStorage.setItem('pulzzo_doctor_verification', JSON.stringify({demo:true,verified:true,verifiedAt:new Date().toISOString(),channel:'demo_code'}));
  msg.className='toast ok'; msg.textContent='Verificación de ejemplo completada. Abriendo tu perfil médico.';
  setTimeout(()=>{ window.location.href='registro-doctor.html?legacy=1#perfil-medico'; },700);
});
const resend = document.getElementById('resend');
let resendTimer = 60;
let resendInterval = null;
function formatResendTime(seconds){
  const mm = String(Math.floor(seconds / 60)).padStart(2,'0');
  const ss = String(seconds % 60).padStart(2,'0');
  return mm + ':' + ss;
}
function setResendDisabled(disabled){
  resend.disabled = disabled;
  resend.setAttribute('aria-disabled', disabled ? 'true' : 'false');
  resend.classList.toggle('is-disabled', disabled);
}
function updateResendCountdown(){
  resend.textContent = 'Reenviar código en ' + formatResendTime(resendTimer);
  if(resendTimer <= 0){
    clearInterval(resendInterval);
    resendInterval = null;
    resend.textContent = 'Reenviar código';
    setResendDisabled(false);
    return;
  }
  resendTimer -= 1;
}
function startResendCountdown(){
  resendTimer = 60;
  setResendDisabled(true);
  if(resendInterval) clearInterval(resendInterval);
  updateResendCountdown();
  resendInterval = setInterval(updateResendCountdown, 1000);
}
resend.addEventListener('click', () => {
  if(resend.disabled) return;
  msg.className='toast ok';
  msg.textContent='Simulación: el código de ejemplo es 123456. No se envían mensajes.';
  startResendCountdown();
});
startResendCountdown();


// v109 mobile-only verification copy. Desktop remains unchanged.
(function(){
  const mq=window.matchMedia('(max-width: 640px)');
  function apply(){
    const copy=document.getElementById('verify-copy');
    if(!copy) return;
    if(!copy.dataset.fullText) copy.dataset.fullText=copy.textContent;
    const account=doctor;
    if(mq.matches){
      const email=account.correo||'tu cuenta médica';
      const cell=account.celular||'';
      copy.textContent='Simulación local para '+email+'. Código de ejemplo: 123456. No se envían mensajes.';
    }else{
      copy.textContent=copy.dataset.fullText;
    }
  }
  mq.addEventListener?mq.addEventListener('change',apply):mq.addListener(apply);
  document.addEventListener('DOMContentLoaded',apply);
  window.addEventListener('load',apply);
})();

}
