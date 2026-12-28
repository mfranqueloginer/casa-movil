'use strict';
// Compatibilidad con los iconos y códigos QR del primer instalador.
// No reenviar información del enlace anterior ni parámetros de consulta.
if (window === window.top) {
  const home = 'https://casa-movil-36816.firebaseapp.com/';
  const open = document.getElementById('open');
  open.href = home;
  document.getElementById('ready').hidden = false;
  document.getElementById('info').textContent = 'Casa ya tiene su propia dirección. Instálala allí desde el navegador del móvil.';
  location.replace(home);
}
