/* v72.5.14: modo día / modo noche del backoffice.
   - El modo día es el predeterminado y no cambia nada.
   - La elección se guarda por usuario: pulzzo.backoffice.tema.v1.<userId>.
   - Antes de iniciar sesión (y al cerrarla) la pantalla queda en modo día.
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

  // Antes de pintar: si ya hay sesión, el modo guardado se aplica de inmediato (sin parpadeo).
  var early = sessionUserId();
  if (early && storedMode(early) === 'dark') root.setAttribute('data-pz-theme', 'dark');

  function init() {
    var group = document.getElementById('pzThemeSwitch');
    if (group) {
      group.addEventListener('click', function (event) {
        var button = event.target.closest('[data-pz-theme-choice]');
        if (button) choose(button.getAttribute('data-pz-theme-choice'));
      });
    }
    var app = document.getElementById('appView');
    if (app && window.MutationObserver) new MutationObserver(sync).observe(app, { attributes: true, attributeFilter: ['class'] });
    var crm = document.getElementById('crm');
    if (crm && window.MutationObserver) new MutationObserver(paintCrm).observe(crm, { childList: true });
    window.addEventListener('storage', function (event) { if (!event.key || event.key === SESSION_KEY || event.key.indexOf(PREFIX) === 0) sync(); });
    sync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  window.PulzzoTema = { get: function () { return current; }, set: choose, key: function (id) { return PREFIX + id; } };
})();
