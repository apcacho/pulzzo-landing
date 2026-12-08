/* Pulzzo · botón «Descargar PDF» / «Imprimir» de las ventanas de documentos. Solo abre el diálogo de impresión del navegador. */
document.addEventListener('click', function (e) {
  var t = e.target && e.target.closest ? e.target.closest('[data-pz-print]') : null;
  if (!t) return;
  e.preventDefault();
  window.print();
});
