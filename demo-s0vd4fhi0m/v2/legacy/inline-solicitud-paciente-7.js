
document.addEventListener('click',event=>{
  if(!PulzzoPatientDemo.patientSubmitted(state))return;
  const target=event.target;
  if(target.closest?.('#view-procedimiento,#view-identidad,#view-ingresos,#view-documentos,#view-estimacion,#view-geolocalizacion') && target.closest?.('button,.option,.multi-item,input,select,textarea')){
    event.preventDefault();event.stopImmediatePropagation();
    showValidationGuide('portal','Datos enviados y bloqueados. Utiliza los campos observados por backoffice para corregir.',null);
  }
},true);
const patientLockObserver=new MutationObserver(()=>syncPatientSubmissionLock());
patientLockObserver.observe(document.body,{childList:true,subtree:true});
window.PulzzoPatientDemoBridge?.refresh();
