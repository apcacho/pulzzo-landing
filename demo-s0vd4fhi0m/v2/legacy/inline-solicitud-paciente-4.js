
// v114 mobile only behavior. No modifica desktop.
(function(){
  const mq=window.matchMedia('(max-width: 640px)');
  let portalNotifHome=null;

  function ensureNipCloseButton(){
    const panel=document.getElementById('nipPanel');
    if(!panel || panel.querySelector('.nip-modal-close-mobile')) return;
    const btn=document.createElement('button');
    btn.type='button';
    btn.className='nip-modal-close-mobile';
    btn.setAttribute('aria-label','Cerrar NIP');
    btn.textContent='×';
    btn.addEventListener('click',()=>{
      panel.classList.add('hidden');
      document.body.classList.remove('nip-modal-mobile-open');
    });
    panel.insertBefore(btn,panel.firstChild);
  }

  function syncNipModalState(){
    const panel=document.getElementById('nipPanel');
    if(!panel){ document.body.classList.remove('nip-modal-mobile-open'); return; }
    if(mq.matches && !panel.classList.contains('hidden')){
      ensureNipCloseButton();
      document.body.classList.add('nip-modal-mobile-open');
    }else{
      document.body.classList.remove('nip-modal-mobile-open');
    }
  }

  function moveNotificationsMobile(){
    const notif=document.querySelector('#view-portal .portal-section-card #portalNotifications')?.closest('.portal-section-card');
    const resumen=document.querySelector('#view-portal .portal-tab-panel[data-portal-panel="resumen"]');
    if(!notif || !resumen) return;
    if(!portalNotifHome){
      portalNotifHome={parent:notif.parentElement,next:notif.nextElementSibling};
    }
    if(mq.matches){
      if(notif.parentElement!==resumen || resumen.firstElementChild!==notif){
        resumen.insertBefore(notif,resumen.firstElementChild);
      }
    }else if(portalNotifHome.parent && notif.parentElement!==portalNotifHome.parent){
      portalNotifHome.parent.insertBefore(notif,portalNotifHome.next || null);
    }
  }

  function run(){
    syncNipModalState();
    moveNotificationsMobile();
  }

  const observer=new MutationObserver(run);
  document.addEventListener('DOMContentLoaded',()=>{
    ensureNipCloseButton();
    run();
    const nip=document.getElementById('nipPanel');
    if(nip) observer.observe(nip,{attributes:true,attributeFilter:['class']});
    const portal=document.getElementById('view-portal');
    if(portal) observer.observe(portal,{childList:true,subtree:true});
  });
  window.addEventListener('load',run);
  mq.addEventListener?mq.addEventListener('change',run):mq.addListener(run);
  setInterval(run,700);
})();
