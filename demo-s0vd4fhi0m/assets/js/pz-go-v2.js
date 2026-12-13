/* v72.5.45: el backoffice principal es la versión nueva (v2/), en el mismo sitio (comparte el almacenamiento del navegador).
   Conserva los parámetros y el # de la dirección. La versión anterior sigue en v2/legacy/ y, completa, con ?legacy=1. */
(function () {
  var l = window.location;
  if (/(^|[?&])legacy=1(&|$)/.test(l.search)) return;
  try { window.stop(); } catch (e) {}
  l.replace('v2/' + l.search + l.hash);
})();
