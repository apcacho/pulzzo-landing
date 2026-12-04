
// v117: evitar que el NIP deje bloqueado el scroll fuera de la vista de autorización.
(function(){
  function syncPageScrollLock(){
    const authView=document.getElementById('view-autorizacion');
    const nip=document.getElementById('nipPanel');
    const nipOpen=!!(authView && authView.classList.contains('active') && nip && !nip.classList.contains('hidden'));
    document.body.classList.toggle('nip-modal-open', nipOpen);
    if(!nipOpen) document.body.classList.remove('nip-modal-mobile-open');
  }
  const observer=new MutationObserver(syncPageScrollLock);
  document.addEventListener('DOMContentLoaded',()=>{
    document.querySelectorAll('.module,#nipPanel').forEach(el=>observer.observe(el,{attributes:true,attributeFilter:['class']}));
    syncPageScrollLock();
  });
  window.addEventListener('load',syncPageScrollLock);
  window.addEventListener('resize',syncPageScrollLock);
  setInterval(syncPageScrollLock,500);
})();
