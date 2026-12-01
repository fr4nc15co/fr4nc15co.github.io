/*
 * tablas-responsive.js — envuelve cada <table class="tabla-datos"> de un tema
 * en un contenedor con scroll horizontal propio, para que en móvil se pueda
 * deslizar la tabla sin tener que desplazar toda la página (y perder la
 * cabecera/sidebar de contexto).
 */
window.MPI = window.MPI || {};

(function () {
  MPI.envolverTablas = function (raiz) {
    var tablas = (raiz || document).querySelectorAll('.mpi-tema table.tabla-datos');
    for (var i = 0; i < tablas.length; i++) {
      var t = tablas[i];
      var padre = t.parentNode;
      if (padre && padre.classList && padre.classList.contains('mpi-tabla-scroll')) continue;
      var envoltorio = document.createElement('div');
      envoltorio.className = 'mpi-tabla-scroll';
      padre.insertBefore(envoltorio, t);
      envoltorio.appendChild(t);
    }
  };
})();
