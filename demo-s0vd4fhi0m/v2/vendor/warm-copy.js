/* v72.5.36.1 · Precarga de la copia del backoffice.
   La copia (legacy/backoffice.html, ~90 archivos) se monta oculta apenas se abre Resumen y, en una carga en frío, tardaba
   varios segundos en bajar y armarse después de iniciar sesión. Mientras se ve la pantalla de inicio de sesión se piden esos
   mismos archivos (solo lectura, mismo origen) para que queden en la caché del navegador; la copia los toma de ahí al montarse.
   No ejecuta nada de la copia, no escribe datos ni toca la sesión. Con una sesión guardada (recarga) se pide de inmediato, en
   paralelo con la descarga del código principal, y la copia los toma de la caché cuando se monta. */
(function () {
  'use strict';
  var KEY = 'pulzzo.staff.session.v1';
  var hasSession = false;
  try { hasSession = !!(window.localStorage && window.localStorage.getItem(KEY)); } catch (_) { hasSession = false; }
  var page = './legacy/backoffice.html?embed=1';
  function warm() {
    var base = new URL(page, document.baseURI);
    fetch(base.href, { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (html) {
      var urls = [], seen = {};
      var re = /<(?:script[^>]+src|link[^>]+href)=["']([^"']+)["']/gi, m;
      while ((m = re.exec(html))) {
        var tag = html.slice(m.index, m.index + m[0].length);
        if (/^<link/i.test(tag) && !/stylesheet/i.test(html.slice(m.index, html.indexOf('>', m.index)))) continue;
        var u; try { u = new URL(m[1], base); } catch (_) { continue; }
        if (u.origin !== location.origin || seen[u.href]) continue;
        seen[u.href] = 1; urls.push(u.href);
      }
      // v72.5.37: todos los archivos se piden de una vez y en el orden en que la copia los usa (el navegador los reparte por conexión),
      // con prioridad baja para no frenar la descarga del código principal.
      var pending = urls.length;
      function done() { pending -= 1; if (pending <= 0) window.__pzCopyWarm = 'listo'; }
      if (!pending) { window.__pzCopyWarm = 'listo'; return; }
      window.__pzCopyWarm = 'cargando';
      urls.forEach(function (u) { fetch(u, { credentials: 'same-origin', priority: 'low' }).then(function (r) { return r.arrayBuffer(); }).catch(function () {}).then(done); });
    }).catch(function () {});
  }
  function start() { (window.requestIdleCallback || function (f) { setTimeout(f, 50); })(warm); }
  if (hasSession) warm();
  else if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
})();
