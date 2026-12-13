// v72.5.45: los enlaces relativos «backoffice.html#…» escritos dentro de v2/ llevan a la pantalla principal de v2 (conservan ? y #).
location.replace('./' + location.search + location.hash);
