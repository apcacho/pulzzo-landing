/* v72.5.22: ícono i junto al título; tablas vacías se sustituyen por un solo estado vacío. Solo visual. */
(function () {
  function attachInfoToTitle(root) {
    if (!root || typeof root.querySelectorAll !== 'function') return;
    var infos = root.querySelectorAll('.dashboard-block-head .pz-info, .chart-card-head .pz-info, .section-head .pz-info, .insights-activity-head .pz-info, .portfolio-sheet-head .pz-info');
    for (var i = 0; i < infos.length; i++) {
      var info = infos[i];
      var head = info.closest('.dashboard-block-head, .chart-card-head, .section-head, .insights-activity-head, .portfolio-sheet-head');
      var title = head && head.querySelector('h1, h2, h3');
      if (title && info.parentNode !== title) title.appendChild(info);
    }
    var notes = root.querySelectorAll('.provider-chart-note, .portfolio-summary-note');
    for (var j = 0; j < notes.length; j++) {
      var note = notes[j];
      if (note.closest('.login-shell, #loginView')) continue;
      var block = note.closest('.dashboard-block, .chart-card, .insights-block, section');
      var h = block && block.querySelector('.dashboard-block-head h2, .dashboard-block-head h3, .chart-card-head h3, h2, h3');
      if (!h) continue;
      var wrap = note.closest('.pz-info');
      if (wrap && wrap.parentNode === h) continue;
      if (wrap) {
        var existing = h.querySelector('.pz-info');
        if (existing && existing !== wrap) {
          var dest = existing.querySelector('.pz-info-panel') || existing;
          dest.appendChild(note);
          if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
        } else if (wrap.parentNode !== h) {
          h.appendChild(wrap);
        }
        continue;
      }
      if (typeof window.pzPulidoEnhance === 'function') {
        try { window.pzPulidoEnhance(note.parentNode || block); } catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
      }
      wrap = note.closest('.pz-info');
      if (wrap && wrap.parentNode !== h) {
        var existing2 = h.querySelector('.pz-info');
        if (existing2 && existing2 !== wrap) {
          var dest2 = existing2.querySelector('.pz-info-panel') || existing2;
          dest2.appendChild(note);
          if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
        } else {
          h.appendChild(wrap);
        }
      } else if (!wrap && h) {
        /* short notes still move next to the title as info */
        var text = String(note.textContent || '').replace(/\s+/g, ' ').trim();
        if (!text) continue;
        var d = document.createElement('details');
        d.className = 'pz-info';
        var s = document.createElement('summary');
        s.className = 'pz-info-btn';
        s.setAttribute('aria-label', 'Más información');
        s.innerHTML = '<span aria-hidden="true">i</span>';
        var p = document.createElement('div');
        p.className = 'pz-info-panel';
        note.parentNode && note.parentNode.removeChild(note);
        p.appendChild(note);
        d.appendChild(s);
        d.appendChild(p);
        h.appendChild(d);
      }
    }
  }

  function collapseEmptyTables(root) {
    if (!root || typeof root.querySelectorAll !== 'function') return;
    var tables = root.querySelectorAll('table');
    for (var i = 0; i < tables.length; i++) {
      var table = tables[i];
      if (table.closest('#loginView, .login-shell, .modal-backdrop')) continue;
      var body = table.tBodies && table.tBodies[0];
      var rows = body ? body.rows : [];
      if (!rows.length) {
        /* completely empty tbody: treat as empty if thead exists */
        if (!table.tHead) continue;
      }
      var onlyEmpty = rows.length > 0 && Array.prototype.every.call(rows, function (r) {
        var cells = r.cells || [];
        var text = String(r.textContent || '').replace(/\s+/g, ' ').trim();
        if (!text) return true;
        var marked = r.querySelector('.chart-empty, .portfolio-empty, .crm-ind-empty, .pz-empty');
        return cells.length <= 1 && (!!marked || /^(Sin |No hay )/.test(text));
      });
      if (!onlyEmpty) continue;
      var msg = rows.length ? String(rows[0].textContent || '').replace(/\s+/g, ' ').trim() : 'Sin datos en esta vista.';
      var wrap = table.closest('.table-wrap, .crm-ind-scroll, .portfolio-sheet-wrap, .portfolio-desktop-table') || table;
      var parent = wrap.parentNode;
      if (!parent) continue;
      var prev = wrap.previousElementSibling;
      if (prev && (prev.classList.contains('pz-empty') || prev.classList.contains('crm-agenda-empty')) && String(prev.textContent || '').replace(/\s+/g, ' ').trim() === msg) {
        parent.removeChild(wrap);
        continue;
      }
      var empty = document.createElement('div');
      empty.className = 'pz-empty';
      empty.setAttribute('role', 'status');
      empty.textContent = msg;
      parent.replaceChild(empty, wrap);
    }
  }

  function dedupeEmpty(root) {
    if (!root || typeof root.querySelectorAll !== 'function') return;
    var nodes = root.querySelectorAll('.pz-empty, .chart-empty, .crm-agenda-empty, .crm-ind-empty, .crm-ind-empty-state');
    var seen = [];
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.closest('table')) continue;
      var t = String(el.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
      if (!t) continue;
      var block = el.closest('.dashboard-block, .chart-card, .insights-block, .crm-ind-detail, section') || el.parentNode;
      var key = (block && (block.id || block.className) || '') + '|' + t;
      if (seen.indexOf(key) >= 0) {
        el.parentNode && el.parentNode.removeChild(el);
      } else seen.push(key);
    }
  }

  function run(root) {
    root = root || document.body;
    try { attachInfoToTitle(root); } catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
    try { collapseEmptyTables(root); } catch(e2){try{console.error('Pulzzo',e2);}catch(_log){}}
    try { dedupeEmpty(root); } catch(e3){try{console.error('Pulzzo',e3);}catch(_log){}}
  }

  var queued = 0;
  function queue() {
    if (queued) return;
    queued = 1;
    var go = function () { queued = 0; run(document.body); };
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(go);
    else setTimeout(go, 0);
  }

  if (typeof window !== 'undefined') {
    window.pzVisual72522 = { run: run, queue: queue };
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', queue);
    else queue();
    document.addEventListener('click', function () { setTimeout(queue, 40); });
  }
  var names = ['render', 'setView', 'renderDashboard', 'renderPortfolio', 'renderSettings', 'crmAgendaRefresh', 'insightsPanelRender', 'insightsSetMetricsTab'];
  for (var n = 0; n < names.length; n++) {
    try {
      var fn = typeof window !== 'undefined' ? window[names[n]] : null;
      if (typeof fn === 'function' && !fn.__pz72522) {
        var wrapped = function (orig) {
          return function () {
            var r = orig.apply(this, arguments);
            try { queue(); } catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
            return r;
          };
        }(fn);
        wrapped.__pz72522 = true;
        window[names[n]] = wrapped;
      }
    } catch(e4){try{console.error('Pulzzo',e4);}catch(_log){}}
  }
})();

/* Campanita de avisos: reutiliza notificationSummary / notificationItems. Sin estado leído nuevo. */
(function () {
  var KIND = {overdue:'Vencida', pending:'Tarea pendiente', lead:'Lead nuevo'};
  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, function (c) {
      return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]);
    });
  }
  function actor() {
    if (typeof v1Session === 'function') return v1Session();
    if (typeof session !== 'undefined') return session;
    return {role:'admin'};
  }
  function payload() {
    if (!window.PulzzoV1 || typeof window.PulzzoV1.notificationItems !== 'function') {
      var count = window.PulzzoV1 && typeof window.PulzzoV1.alertCount === 'function'
        ? window.PulzzoV1.alertCount(window.localStorage, actor()) : 0;
      return {total:count, items:[]};
    }
    return window.PulzzoV1.notificationItems(window.localStorage, actor()) || {total:0, items:[]};
  }
  function isOpen() {
    var btn = document.getElementById('pzAvisosBtn');
    return !!(btn && btn.getAttribute('aria-expanded') === 'true');
  }
  function setOpen(open) {
    var btn = document.getElementById('pzAvisosBtn');
    var panel = document.getElementById('pzAvisosPanel');
    if (!btn || !panel) return;
    if (open) {
      if (window.PulzzoTema && typeof window.PulzzoTema.openMenu === 'function') window.PulzzoTema.openMenu(false);
      renderPanel();
      panel.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      placePanel();
    } else {
      panel.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      panel.style.left = '';
      panel.style.right = '';
      panel.style.top = '';
      panel.style.bottom = '';
    }
  }
  function placePanel() {
    var panel = document.getElementById('pzAvisosPanel');
    var btn = document.getElementById('pzAvisosBtn');
    if (!panel || !btn || panel.hidden) return;
    panel.style.left = 'auto';
    panel.style.right = '0';
    panel.style.top = 'calc(100% + 6px)';
    panel.style.bottom = 'auto';
    var r = panel.getBoundingClientRect(), pad = 8;
    if (r.right > window.innerWidth - pad) {
      panel.style.right = Math.max(0, Math.round(r.right - (window.innerWidth - pad))) + 'px';
    }
    r = panel.getBoundingClientRect();
    if (r.left < pad) {
      var br = btn.getBoundingClientRect();
      panel.style.right = 'auto';
      panel.style.left = Math.round(pad - br.left) + 'px';
    }
    r = panel.getBoundingClientRect();
    if (r.bottom > window.innerHeight - pad && btn.getBoundingClientRect().top > r.height + pad) {
      panel.style.top = 'auto';
      panel.style.bottom = 'calc(100% + 6px)';
    }
  }
  function badgeCount(data) {
    /* Cada aviso de la lista cuenta una vez. Una tarea vencida no se suma otra vez como pendiente.
       No cambia la lista, lo que cuenta como aviso ni «Ver todos». */
    if (data && Array.isArray(data.items)) return data.items.length;
    return Number(data && data.total) || 0;
  }
  function paintBadge() {
    var badge = document.getElementById('pzAvisosBadge');
    if (!badge) return;
    var data = payload();
    var n = badgeCount(data);
    if (n <= 0) {
      badge.hidden = true;
      badge.textContent = '';
    } else {
      badge.hidden = false;
      badge.textContent = n > 99 ? '99+' : String(n);
    }
  }
  function renderPanel() {
    var panel = document.getElementById('pzAvisosPanel');
    if (!panel) return;
    var data = payload();
    var items = (data.items || []).slice(0, 8);
    var html;
    if (!items.length) {
      html = '<div class="pz-empty" role="status">No hay avisos.</div>';
    } else {
      html = '<ul class="pz-avisos-list">' + items.map(function (it) {
        return '<li><button type="button" class="pz-avisos-item" role="menuitem" data-aviso-href="' + esc(it.href || '#crm/patient/tasks') + '"><span class="pz-avisos-item-kind">' + esc(KIND[it.kind] || 'Aviso') + '</span><span class="pz-avisos-item-text">' + esc(it.text || '') + '</span></button></li>';
      }).join('') + '</ul>';
    }
    html += '<button type="button" class="pz-avisos-all" data-aviso-href="#crm/patient/tasks">Ver todos</button>';
    panel.innerHTML = html;
  }
  function openTarget(href) {
    setOpen(false);
    href = String(href || '#crm/patient/tasks');
    if (typeof setView === 'function') setView('crm');
    if (window.location.hash !== href) window.location.hash = href;
    else {
      try { window.dispatchEvent(new HashChangeEvent('hashchange')); } catch (e) {
        window.dispatchEvent(new Event('hashchange'));
      }
    }
  }
  function init() {
    var menu = document.getElementById('pzAvisosMenu');
    var btn = document.getElementById('pzAvisosBtn');
    if (!menu || !btn) return;
    paintBadge();
    btn.addEventListener('click', function (event) {
      event.stopPropagation();
      setOpen(!isOpen());
    });
    menu.addEventListener('click', function (event) {
      var target = event.target.closest && event.target.closest('[data-aviso-href]');
      if (!target) return;
      event.preventDefault();
      openTarget(target.getAttribute('data-aviso-href'));
    });
    document.addEventListener('click', function (event) {
      if (!isOpen()) return;
      if (menu.contains(event.target)) return;
      setOpen(false);
    });
    document.addEventListener('keydown', function (event) {
      if (!isOpen()) return;
      if (event.key === 'Escape') {
        setOpen(false);
        if (btn.focus) btn.focus();
      }
    });
    window.addEventListener('resize', function () { if (isOpen()) placePanel(); });
    if (typeof renderNav === 'function' && !renderNav.__pzAvisos) {
      var orig = renderNav;
      renderNav = function () {
        var r = orig.apply(this, arguments);
        try { paintBadge(); } catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
        return r;
      };
      renderNav.__pzAvisos = true;
    }
    document.addEventListener('visibilitychange', paintBadge);
    setInterval(paintBadge, 15000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  window.pzAvisos72522 = { paint: paintBadge, badgeCount: badgeCount, open: function (v) { setOpen(!!v); }, isOpen: isOpen };
})();
