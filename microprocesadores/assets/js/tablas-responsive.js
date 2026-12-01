/*
 * tablas-responsive.js — envuelve cada <table class="tabla-datos"> de un tema
 * en un contenedor con scroll horizontal propio (para que en móvil se pueda
 * deslizar la tabla sin arrastrar toda la página) y le añade un botón
 * "Copiar tabla" para pegarla como texto separado por tabuladores (Excel,
 * Sheets, un documento...).
 */
window.MPI = window.MPI || {};

(function () {
  function celda(el) {
    // innerText respeta saltos de línea visuales; textContent es el resguardo
    // (jsdom/entornos sin layout no implementan innerText).
    var txt = ('innerText' in el) ? el.innerText : el.textContent;
    return String(txt).replace(/\s+/g, ' ').trim();
  }

  function tablaATsv(tabla) {
    var filas = tabla.querySelectorAll('tr');
    var lineas = [];
    for (var i = 0; i < filas.length; i++) {
      var celdas = filas[i].querySelectorAll('th,td');
      var vals = [];
      for (var j = 0; j < celdas.length; j++) vals.push(celda(celdas[j]));
      lineas.push(vals.join('\t'));
    }
    return lineas.join('\n');
  }

  MPI.envolverTablas = function (raiz) {
    var tablas = (raiz || document).querySelectorAll('.mpi-tema table.tabla-datos');
    for (var i = 0; i < tablas.length; i++) {
      var t = tablas[i];
      var padre = t.parentNode;
      if (padre && padre.classList && padre.classList.contains('mpi-tabla-scroll')) continue;

      var envoltorio = document.createElement('div');
      envoltorio.className = 'mpi-tabla-envoltorio';

      var barra = document.createElement('div');
      barra.className = 'mpi-tabla-barra';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mpi-btn-copiar-tabla';
      btn.textContent = 'Copiar tabla';
      btn.setAttribute('aria-label', 'Copiar esta tabla');
      barra.appendChild(btn);

      var scroll = document.createElement('div');
      scroll.className = 'mpi-tabla-scroll';

      padre.insertBefore(envoltorio, t);
      envoltorio.appendChild(barra);
      envoltorio.appendChild(scroll);
      scroll.appendChild(t);

      btn.addEventListener('click', (function (tabla, boton) {
        return function () {
          var listo = MPI.copiarTexto ? MPI.copiarTexto(tablaATsv(tabla)) : Promise.reject();
          listo.then(function () {
            boton.textContent = '¡Copiada!';
            boton.classList.add('mpi-btn-copiar-ok');
            setTimeout(function () {
              boton.textContent = 'Copiar tabla';
              boton.classList.remove('mpi-btn-copiar-ok');
            }, 1500);
          }, function () {
            boton.textContent = 'Error';
            setTimeout(function () { boton.textContent = 'Copiar tabla'; }, 1500);
          });
        };
      })(t, btn));
    }
  };
})();
