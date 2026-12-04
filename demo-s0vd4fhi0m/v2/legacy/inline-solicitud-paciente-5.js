
(function(){
  const mq = window.matchMedia('(min-width: 901px)');
  function clamp(v,min,max){ return Math.max(min, Math.min(max, v)); }
  function syncCameraFrame(){
    if(!mq.matches) return;
    const modal = document.getElementById('cameraModal');
    const stage = modal?.querySelector('.camera-stage');
    const video = document.getElementById('cameraVideo');
    if(!modal || !stage || !video || !modal.classList.contains('active')) return;
    const sw = stage.clientWidth;
    const sh = stage.clientHeight;
    if(!sw || !sh) return;
    const vw = video.videoWidth || 16;
    const vh = video.videoHeight || 9;
    const ar = vw / vh;
    let frameW = sw;
    let frameH = sw / ar;
    if(frameH > sh){ frameH = sh; frameW = frameH * ar; }
    const left = (sw - frameW) / 2;
    const top = (sh - frameH) / 2;
    const bottomSpace = sh - top - frameH;
    const pad = clamp(frameW * 0.025, 16, 28);
    stage.style.setProperty('--camera-frame-left', left.toFixed(2) + 'px');
    stage.style.setProperty('--camera-frame-top', top.toFixed(2) + 'px');
    stage.style.setProperty('--camera-frame-width', frameW.toFixed(2) + 'px');
    stage.style.setProperty('--camera-frame-height', frameH.toFixed(2) + 'px');
    stage.style.setProperty('--camera-frame-bottom-space', bottomSpace.toFixed(2) + 'px');
    stage.style.setProperty('--camera-frame-pad', pad.toFixed(2) + 'px');

    let guideW = clamp(frameW * 0.22, 170, 240);
    let guideH = guideW * 1.35;
    const instructionReserve = 112;
    const statusReserve = modal.classList.contains('video-mode') ? 122 : 28;
    const maxGuideH = Math.max(220, frameH - instructionReserve - statusReserve - (pad * 2));
    if(guideH > maxGuideH){ guideH = maxGuideH; guideW = guideH / 1.35; }
    guideH = Math.max(220, guideH);
    guideW = guideH / 1.35;
    guideW = clamp(guideW, 160, 240);
    guideH = guideW * 1.35;
    const desiredTop = top + frameH * 0.48;
    const minTop = top + pad + instructionReserve + (guideH / 2);
    const maxTop = top + frameH - pad - statusReserve - (guideH / 2);
    const guideTop = clamp(desiredTop, minTop, Math.max(minTop, maxTop));
    stage.style.setProperty('--selfie-guide-left', (left + frameW / 2).toFixed(2) + 'px');
    stage.style.setProperty('--selfie-guide-top', guideTop.toFixed(2) + 'px');
    stage.style.setProperty('--selfie-guide-width', guideW.toFixed(2) + 'px');
    stage.style.setProperty('--selfie-guide-height', guideH.toFixed(2) + 'px');
  }
  window.addEventListener('resize', syncCameraFrame);
  document.addEventListener('DOMContentLoaded',()=>{
    const video=document.getElementById('cameraVideo');
    if(video){
      video.addEventListener('loadedmetadata', syncCameraFrame);
      video.addEventListener('playing', syncCameraFrame);
    }
    const modal=document.getElementById('cameraModal');
    if(modal){
      new MutationObserver(syncCameraFrame).observe(modal,{attributes:true,attributeFilter:['class','style']});
    }
    syncCameraFrame();
  });
  setInterval(syncCameraFrame, 250);
})();
