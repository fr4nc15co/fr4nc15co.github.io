/*
 * copiar-codigo.js — añade un botón "Copiar" a cada bloque <pre><code class="lang-c">
 * para que el alumno pueda pegar el código y adaptarlo a su propio montaje.
 * Sin dependencias; usa navigator.clipboard con fallback a execCommand (file://).
 */
window.MPI = window.MPI || {};

(function () {
  function copiarConExecCommand(texto) {
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement('textarea');
        ta.value = texto;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) resolve(); else reject(new Error('execCommand copy falló'));
      } catch (e) {
        reject(e);
      }
    });
  }

  // navigator.clipboard necesita contexto seguro y permiso; si falla por lo
  // que sea (permiso denegado, file://, navegador antiguo...), se recurre al
  // execCommand clásico en lugar de dejar al alumno sin poder copiar.
  function copiarTexto(texto) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(texto).catch(function () {
        return copiarConExecCommand(texto);
      });
    }
    return copiarConExecCommand(texto);
  }

  // Expuesto para que otros componentes (p. ej. tablas-responsive.js) copien su
  // propio texto (CSV, TSV...) sin duplicar la lógica de clipboard/fallback.
  MPI.copiarTexto = copiarTexto;

  MPI.anadirBotonesCopiar = function (raiz) {
    var bloques = (raiz || document).querySelectorAll('pre > code.lang-c');
    for (var i = 0; i < bloques.length; i++) {
      var code = bloques[i];
      var pre = code.parentNode;
      if (pre.getAttribute('data-copiable')) continue;
      pre.setAttribute('data-copiable', '1');

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mpi-btn-copiar';
      btn.textContent = 'Copiar';
      btn.setAttribute('aria-label', 'Copiar este código');
      btn.addEventListener('click', (function (code, btn) {
        return function () {
          copiarTexto(code.textContent).then(function () {
            btn.textContent = '¡Copiado!';
            btn.classList.add('mpi-btn-copiar-ok');
            setTimeout(function () {
              btn.textContent = 'Copiar';
              btn.classList.remove('mpi-btn-copiar-ok');
            }, 1500);
          }, function () {
            btn.textContent = 'Error';
            setTimeout(function () { btn.textContent = 'Copiar'; }, 1500);
          });
        };
      })(code, btn));

      pre.appendChild(btn);
    }
  };
})();
