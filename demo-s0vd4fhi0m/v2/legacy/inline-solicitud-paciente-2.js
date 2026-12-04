
// v115: abre el NIP como modal también en desktop. No mueve otras secciones.
(function(){
  function ensureNipCloseButtonV115(){
    const panel=document.getElementById('nipPanel');
    if(!panel || panel.querySelector('.nip-modal-close-mobile')) return;
    const btn=document.createElement('button');
    btn.type='button';
    btn.className='nip-modal-close-mobile';
    btn.setAttribute('aria-label','Cerrar NIP');
    btn.textContent='×';
    btn.addEventListener('click',()=>{
      panel.classList.add('hidden');
      document.body.classList.remove('nip-modal-open','nip-modal-mobile-open');
    });
    panel.insertBefore(btn,panel.firstChild);
  }
  function syncNipModalV115(){
    const panel=document.getElementById('nipPanel');
    if(!panel){document.body.classList.remove('nip-modal-open');return;}
    ensureNipCloseButtonV115();
    document.body.classList.toggle('nip-modal-open', !panel.classList.contains('hidden'));
  }
  const observer=new MutationObserver(syncNipModalV115);
  document.addEventListener('DOMContentLoaded',()=>{
    syncNipModalV115();
    const panel=document.getElementById('nipPanel');
    if(panel) observer.observe(panel,{attributes:true,attributeFilter:['class']});
  });
  window.addEventListener('load',syncNipModalV115);
  setInterval(syncNipModalV115,700);
})();
