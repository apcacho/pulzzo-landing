/* v72.5.16: modo día / modo noche del backoffice.
   - El modo día es el predeterminado y no cambia nada.
   - La elección se guarda por usuario: pulzzo.backoffice.tema.v1.<userId>.
   - Antes de iniciar sesión (y al cerrarla) la pantalla queda en modo día.
   - El selector vive en el menú del nombre/rol de la barra superior.
   - Solo cambia la apariencia en pantalla; PDF e impresión siguen en claro. */
(function () {
  'use strict';
  var PREFIX = 'pulzzo.backoffice.tema.v1.';
  var SESSION_KEY = 'pulzzo.staff.session.v1';
  var root = document.documentElement;
  var current = 'light';

  function safeGet(key) { try { return window.localStorage.getItem(key); } catch (_) { return null; } }
  function safeSet(key, value) { try { window.localStorage.setItem(key, value); return true; } catch (_) { return false; } }
  function sessionUserId() {
    try {
      var s = JSON.parse(safeGet(SESSION_KEY) || 'null');
      return s && typeof s.userId === 'string' && s.userId ? s.userId : '';
    } catch (_) { return ''; }
  }
  function appVisible() {
    var app = document.getElementById('appView');
    return !!app && !app.classList.contains('hidden');
  }
  function storedMode(userId) { return safeGet(PREFIX + userId) === 'dark' ? 'dark' : 'light'; }

  function paint(mode) {
    current = mode === 'dark' ? 'dark' : 'light';
    if (current === 'dark') root.setAttribute('data-pz-theme', 'dark'); else root.removeAttribute('data-pz-theme');
    var buttons = document.querySelectorAll('[data-pz-theme-choice]');
    for (var i = 0; i < buttons.length; i++) {
      var on = buttons[i].getAttribute('data-pz-theme-choice') === current;
      buttons[i].setAttribute('aria-checked', on ? 'true' : 'false');
      buttons[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    paintCrm();
  }

  // El CRM vive en un ShadowRoot: allí el modo noche entra por su propia hoja y un atributo en el anfitrión.
  function paintCrm() {
    var host = document.getElementById('crmWorkspace');
    if (!host) return;
    if (current === 'dark') host.setAttribute('data-pz-theme', 'dark'); else host.removeAttribute('data-pz-theme');
    var shadow = host.shadowRoot;
    if (shadow && current === 'dark' && !shadow.querySelector('link[data-pz-night]')) {
      var link = document.createElement('link');
      link.rel = 'stylesheet'; link.href = 'assets/css/backoffice-tema-noche-crm.css'; link.setAttribute('data-pz-night', '1');
      shadow.appendChild(link);
    }
  }

  function sync() {
    var id = sessionUserId();
    paint(appVisible() && id ? storedMode(id) : 'light');
  }

  function choose(mode) {
    var id = sessionUserId();
    if (!id) return;
    safeSet(PREFIX + id, mode === 'dark' ? 'dark' : 'light');
    paint(mode);
    var live = document.getElementById('pzThemeStatus');
    if (live) live.textContent = mode === 'dark' ? 'Modo noche activado' : 'Modo día activado';
  }

  function isOpen() {
    var btn = document.getElementById('pzAccountBtn');
    return !!(btn && btn.getAttribute('aria-expanded') === 'true');
  }

  function placePanel() {
    var panel = document.getElementById('pzAccountPanel');
    var btn = document.getElementById('pzAccountBtn');
    if (!panel || !btn || panel.hidden) return;
    panel.style.left = 'auto';
    panel.style.right = '0';
    panel.style.top = 'calc(100% + 6px)';
    panel.style.bottom = 'auto';
    var r = panel.getBoundingClientRect();
    var pad = 8;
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

  function setOpen(open) {
    var btn = document.getElementById('pzAccountBtn');
    var panel = document.getElementById('pzAccountPanel');
    if (!btn || !panel) return;
    if (open) {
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

  function items() { return document.querySelectorAll('#pzAccountPanel [data-pz-theme-choice]'); }

  function focusItem(index) {
    var list = items();
    if (!list.length) return;
    var i = (index + list.length) % list.length;
    if (list[i].focus) list[i].focus();
  }

  // Antes de pintar: si ya hay sesión, el modo guardado se aplica de inmediato (sin parpadeo).
  var early = sessionUserId();
  if (early && storedMode(early) === 'dark') root.setAttribute('data-pz-theme', 'dark');

  function init() {
    var menu = document.getElementById('pzAccountMenu');
    var btn = document.getElementById('pzAccountBtn');
    if (btn) {
      btn.addEventListener('click', function (event) {
        event.stopPropagation();
        setOpen(!isOpen());
      });
    }
    if (menu) {
      menu.addEventListener('click', function (event) {
        var button = event.target.closest && event.target.closest('[data-pz-theme-choice]');
        if (button) {
          choose(button.getAttribute('data-pz-theme-choice'));
          setOpen(false);
          if (btn && btn.focus) btn.focus();
        }
      });
    }
    document.addEventListener('click', function (event) {
      if (!isOpen()) return;
      if (menu && menu.contains(event.target)) return;
      setOpen(false);
    });
    document.addEventListener('keydown', function (event) {
      if (!isOpen()) return;
      if (event.key === 'Escape') {
        setOpen(false);
        if (btn && btn.focus) btn.focus();
        return;
      }
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Home' || event.key === 'End') {
        event.preventDefault();
        var list = items();
        if (!list.length) return;
        var active = document.activeElement;
        var idx = 0;
        for (var i = 0; i < list.length; i++) if (list[i] === active) idx = i;
        if (event.key === 'ArrowDown') focusItem(idx + 1);
        else if (event.key === 'ArrowUp') focusItem(idx - 1);
        else if (event.key === 'Home') focusItem(0);
        else focusItem(list.length - 1);
      }
    });
    window.addEventListener('resize', function () { if (isOpen()) placePanel(); });
    window.addEventListener('scroll', function () { if (isOpen()) placePanel(); }, true);
    var app = document.getElementById('appView');
    if (app && window.MutationObserver) new MutationObserver(sync).observe(app, { attributes: true, attributeFilter: ['class'] });
    var crm = document.getElementById('crm');
    if (crm && window.MutationObserver) new MutationObserver(paintCrm).observe(crm, { childList: true });
    window.addEventListener('storage', function (event) { if (!event.key || event.key === SESSION_KEY || event.key.indexOf(PREFIX) === 0) sync(); });
    sync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  window.PulzzoTema = { get: function () { return current; }, set: choose, key: function (id) { return PREFIX + id; }, openMenu: function (v) { setOpen(!!v); } };
})();
