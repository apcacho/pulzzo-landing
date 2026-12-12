// v72.5.42: el CRM en Svelte vive en v2/ (no en v2/legacy/). Sus enlaces relativos (registro asistido, enlaces de
// referido) se arman con la dirección de la página, igual que en la copia; estas páginas llevan a la misma página de la
// copia, con los mismos parámetros y el mismo #.
(function () {
  var name = location.pathname.split('/').pop();
  location.replace('legacy/' + name + location.search + location.hash);
})();
