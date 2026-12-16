(function () {
  const clave = 'mpi:lectura:' + location.pathname.replace(/index\.html$/, '');
  let dejarTema;

  function leer() {
    try { return JSON.parse(localStorage.getItem(clave)) || {}; }
    catch { return {}; }
  }

  function mostrarContinuacion(main, lectura) {
    const tema = MPI.temas.find(t => t.slug === lectura.slug && t.disponible);
    if (!tema || !MPI.contenidoTemas[tema.slug]) return;
    const enlace = document.createElement('a');
    enlace.className = 'mpi-continuar';
    enlace.href = '#/tema/' + tema.slug + '?continuar';
    enlace.textContent = 'Continuar estudiando · ' + tema.num + '. ' + tema.titulo;
    if (lectura.apartado) {
      const texto = document.createElement('small');
      texto.textContent = lectura.apartado;
      enlace.append(texto);
    }
    main.querySelector('.mpi-tarjetas').before(enlace);
  }

  function ampliar(nodo) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'mpi-ampliar';
    boton.textContent = '⛶ Ampliar';
    boton.setAttribute('aria-haspopup', 'dialog');
    nodo.before(boton);
    boton.addEventListener('click', () => {
      const dialogo = document.createElement('dialog');
      dialogo.className = 'mpi-ampliado';
      dialogo.setAttribute('aria-label', 'Interactivo ampliado');
      const cerrar = document.createElement('button');
      cerrar.type = 'button';
      cerrar.className = 'mpi-ampliar';
      cerrar.textContent = 'Cerrar ×';
      cerrar.onclick = () => dialogo.close();
      const espacio = document.createElement('div');
      espacio.style.height = nodo.getBoundingClientRect().height + 'px';
      const posicion = window.scrollY;
      nodo.before(espacio, dialogo);
      dialogo.append(cerrar, nodo);
      dialogo.onclose = () => {
        espacio.replaceWith(nodo);
        dialogo.remove();
        if (!boton.isConnected) return;
        window.scrollTo(0, posicion);
        boton.focus({ preventScroll: true });
      };
      dialogo.showModal();
    });
  }

  MPI.prepararEstudio = function (main, slug, continuar) {
    if (dejarTema) dejarTema();
    const lectura = leer();
    if (main.querySelector('.mpi-tarjetas')) {
      mostrarContinuacion(main, lectura);
      return;
    }
    if (!slug || !MPI.contenidoTemas[slug]) return;
    const articulo = main.querySelector('.mpi-tema');
    const apartados = [...articulo.querySelectorAll('h2, h3')].filter(h => !h.closest('.mpi-mount'));
    articulo.querySelectorAll('.mpi-mount[data-montado]').forEach(nodo => {
      if (MPI.esInteractivo(nodo)) ampliar(nodo);
    });
    if (continuar && lectura.slug === slug) {
      const destino = apartados.find(h => h.textContent.trim() === lectura.apartado);
      destino?.scrollIntoView({ block: 'start' });
    }

    let anterior;
    let pendiente;
    function guardar() {
      pendiente = null;
      if (articulo.querySelector('dialog[open]')) return;
      let apartado = '';
      for (const h of apartados) {
        if (h.getBoundingClientRect().top > innerHeight * 0.3) break;
        apartado = h.textContent.trim();
      }
      if (anterior === apartado) return;
      anterior = apartado;
      try { localStorage.setItem(clave, JSON.stringify({ slug, apartado })); }
      catch { /* La lectura sigue disponible con el almacenamiento bloqueado. */ }
    }
    function alDesplazar() {
      if (!pendiente) pendiente = requestAnimationFrame(guardar);
    }
    window.addEventListener('scroll', alDesplazar, { passive: true });
    dejarTema = () => {
      window.removeEventListener('scroll', alDesplazar);
      cancelAnimationFrame(pendiente);
      dejarTema = null;
    };
    alDesplazar();
  };
})();
