/* v72.5.20: aplica primitivos visuales en todas las vistas. No cambia funciones ni textos. */
(function () {
  var NOTE_SEL = [
    '.provider-chart-note',
    '.portfolio-summary-note',
    '.dashboard-period-note',
    '.dashboard-block-head p',
    '.section-head p',
    '.chart-card-head p',
    '.insights-panel-note',
    '.insights-activity-head p',
    '.portfolio-cut-copy span',
    '.crm-agenda .dashboard-block-head p'
  ].join(',');

  function enhance(root) {
    if (!root || typeof root.querySelectorAll !== 'function') return;
    var nodes = root.querySelectorAll(NOTE_SEL);
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (!node || node.closest('.pz-info') || node.closest('.chart-empty, .portfolio-empty, .crm-agenda-empty, .login-shell, #loginView')) continue;
      if (node.getAttribute('data-pz-info') === '0') continue;
      var text = String(node.textContent || '').replace(/\s+/g, ' ').trim();
      var inHead = !!node.closest('.dashboard-block-head, .section-head, .chart-card-head, .insights-activity-head, .portfolio-sheet-head');
      var minLen = inHead ? 8 : 72;
      if (text.length < minLen) continue;
      var wrap = document.createElement('details');
      wrap.className = 'pz-info';
      var summary = document.createElement('summary');
      summary.className = 'pz-info-btn';
      summary.setAttribute('aria-label', 'Más información');
      summary.innerHTML = '<span aria-hidden="true">i</span>';
      var panel = document.createElement('div');
      panel.className = 'pz-info-panel';
      if (!node.parentNode) continue;
      var head = node.closest('.dashboard-block-head, .section-head, .chart-card-head, .insights-activity-head, .portfolio-sheet-head');
      var title = head && head.querySelector('h1, h2, h3');
      if (title) title.appendChild(wrap);
      else node.parentNode.insertBefore(wrap, node);
      wrap.appendChild(summary);
      wrap.appendChild(panel);
      panel.appendChild(node);
      wrap.addEventListener('toggle', function () {
        if (!wrap.open) { panel.style.left = ''; panel.style.right = ''; panel.style.top = ''; panel.style.bottom = ''; return; }
        panel.style.left = '0';
        panel.style.right = 'auto';
        panel.style.top = 'calc(100% - 4px)';
        var box = panel.getBoundingClientRect(), pad = 8;
        if (box.right > window.innerWidth - pad) { panel.style.left = 'auto'; panel.style.right = '0'; }
        var again = panel.getBoundingClientRect();
        if (again.left < pad) { panel.style.right = 'auto'; panel.style.left = Math.max(0, Math.round(pad - wrap.getBoundingClientRect().left)) + 'px'; }
        if (again.bottom > window.innerHeight - pad && wrap.getBoundingClientRect().top > again.height + pad) {
          panel.style.top = 'auto';
          panel.style.bottom = 'calc(100% - 4px)';
        }
      });
    }
  }

  function enhanceAll() {
    var ids = ['dashboard', 'portfolio', 'insightsMetrics', 'crmAgenda', 'patients', 'patientProfiles', 'providerRequests', 'providers', 'documents', 'corrections', 'offers', 'history', 'settings', 'logs', 'transfers', 'crm', 'modal'];
    for (var i = 0; i < ids.length; i++) {
      var el = document.getElementById(ids[i]);
      if (el) enhance(el);
    }
    if (document.body) enhance(document.body);
  }

  var queued = 0;
  function queueEnhance() {
    if (queued) return;
    queued = 1;
    var run = function () { queued = 0; try { enhanceAll(); } catch (e) { /* ignore */ } };
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(run);
    else setTimeout(run, 0);
  }

  function hookFn(holder, name) {
    try {
      var fn = holder[name];
      if (typeof fn !== 'function' || fn.__pz72520) return;
      var wrapped = function () {
        var result = fn.apply(this, arguments);
        try { queueEnhance(); } catch (e) { /* ignore */ }
        return result;
      };
      wrapped.__pz72520 = true;
      holder[name] = wrapped;
    } catch (e2) { /* ignore */ }
  }

  function hookKnown() {
    var names = ['render', 'setView', 'renderDashboard', 'renderPatients', 'renderPatientDetail', 'openPatientRequestDetail', 'setPatientDetailTab', 'renderPatientProfiles', 'renderProviders', 'renderDocuments', 'renderCorrections', 'renderOffers', 'renderHistory', 'renderSettings', 'renderPortfolio', 'crmAgendaRefresh', 'crmAgendaHtml', 'insightsPanelRender'];
    for (var i = 0; i < names.length; i++) {
      hookFn(typeof window !== 'undefined' ? window : this, names[i]);
      try { if (typeof globalThis !== 'undefined') hookFn(globalThis, names[i]); } catch (e) { /* ignore */ }
    }
    /* Las declaraciones function del programa en línea son visibles para un script clásico posterior. */
    hookAgendaRefresh();
    hookSetPatientDetailTab();
  }


  function hookSetPatientDetailTab() {
    try {
      if (typeof setPatientDetailTab !== 'function' || setPatientDetailTab.__pz72520) return;
      var orig = setPatientDetailTab;
      setPatientDetailTab = function () {
        var result = orig.apply(this, arguments);
        try { queueEnhance(); } catch (e) { /* ignore */ }
        return result;
      };
      setPatientDetailTab.__pz72520 = true;
    } catch (e) { /* ignore */ }
  }
  function hookAgendaRefresh() {
    try {
      if (typeof crmAgendaRefresh !== 'function' || crmAgendaRefresh.__pz72520) return;
      var orig = crmAgendaRefresh;
      crmAgendaRefresh = function () {
        var result = orig.apply(this, arguments);
        try { queueEnhance(); } catch (e) { /* ignore */ }
        return result;
      };
      crmAgendaRefresh.__pz72520 = true;
    } catch (e) { /* ignore */ }
  }

  function injectCrmShadow() {
    try {
      var host = document.getElementById('crmWorkspace') || document.getElementById('crm');
      if (!host || !host.shadowRoot || host.shadowRoot.getElementById('pz-pulido-72520')) return;
      var style = document.createElement('style');
      style.id = 'pz-pulido-72520';
      style.textContent = '#crm-root .period-tabs, .period-tabs{display:inline-flex;gap:2px;padding:4px;border:1px solid #E8EEF4;border-radius:14px;background:#fff;box-shadow:0 1px 3px rgba(7,20,47,.06), 0 1px 2px rgba(7,20,47,.04)}'
        + '.period-btn{border:0!important;background:transparent!important;min-height:44px;border-radius:10px!important}'
        + '.period-btn.active{background:#20C7D4!important;color:#07142F!important;font-weight:600}'
        + 'table{font-size:13px} table th,table td{padding:8px 10px}'
        + '.btn.btn-sm.btn-secondary{background:transparent!important;border:0!important;text-decoration:underline;min-height:44px}';
      host.shadowRoot.appendChild(style);
    } catch (e) { /* ignore */ }
  }

  function boot() {
    hookAgendaRefresh();
    hookSetPatientDetailTab();
    hookKnown();
    queueEnhance();
    injectCrmShadow();
  }

  if (typeof window !== 'undefined') {
    window.pzPulidoEnhance = enhance;
    window.pzPulidoEnhanceAll = enhanceAll;
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
    document.addEventListener('click', function () { queueEnhance(); injectCrmShadow(); setTimeout(function(){ try{ enhanceAll(); }catch(e){try{console.error('Pulzzo',e);}catch(_log){}} }, 30); });
  }
})();
