// Cada enlace apunta a la misma instancia que se utiliza en el tema.
(function () {
  const nombres = {
    'guia-thevenin': 'Guía de Thévenin', 'guia-norton': 'Guía de Norton',
    'divisor-corriente': 'Divisor de corriente', 'sim-transistor': 'Transistor NPN',
    'visor-mapa-memoria': 'Mapa de memoria', 'tabla-bit-pin': 'Correspondencia entre bits y pines',
    'divisor-potenciometro': 'Divisor con potenciómetro', 'traza-calendario': 'Traza del calendario',
    'traza-puerta-domotica': 'Traza de la puerta domótica',
    'visor-bits': 'Registro', 'sim-timer': 'Temporizador', 'pps-remap': 'Remapeo PPS',
    'trama-uart': 'Trama UART', 'calc-baudios': 'Baudios UART', 'cola-circular': 'Cola circular',
    'sim-servo': 'Servomotor', 'sim-gpio': 'GPIO', 'sim-motor': 'Motor de corriente continua',
    'sim-adc-sensor': 'Sensor de luz y ADC', 'sim-sar': 'Conversión SAR',
    'sim-adc-scan': 'Barrido de canales ADC', 'sim-i2c-trama': 'Trama I²C',
    'sim-i2c-driver': 'Driver I²C en C', 'protocolo-en-accion': 'Bus en acción',
    'sim-prioridades': 'Prioridades de interrupción', 'sim-spi': 'Modos SPI',
    'sim-asm-dspic': 'Ensamblador', 'sim-timer-dspic': 'Temporizador',
    'sim-adc-dspic': 'Conversor A/D', 'sim-pwm-dspic': 'PWM', 'sim-fsm-dspic': 'Máquina de estados',
    'sim-puertos-pictrainer': 'Puertos PicTrainer', 'sim-pulsador-led': 'PicTrainer',
    'sim-interrupcion': 'Interrupciones', 'sim-encoder': 'Encoder y QEI',
    'sim-puente-h': 'Puente en H', 'sim-fetch-execute': 'Ciclo de instrucción',
    'sim-direccionamiento': 'Modos de direccionamiento', 'sim-calculadora-3bits': 'Calculadora de 3 bits',
    'calc-reloj': 'Reloj y frecuencia', 'calc-mascaras': 'Máscaras de bits',
    'calc-tiempos-adc': 'Tiempos del ADC', 'calc-u1brg': 'Baudios y U1BRG',
    'decod-instruccion-16': 'Decodificador de instrucciones', 'conv-signo': 'Conversión con signo',
    'conv-unidades-scl': 'Unidades SCL', 'vis-muestreo-mcd': 'Muestreo y MCD',
    'vis-punteros': 'Punteros', 'vis-bus': 'Bus de datos', 'vis-flags': 'Flags aritméticos',
    'vis-rs232': 'Señales RS-232', 'tabla-bra': 'Saltos BRA', 'sinfonia-player': 'Sinfonía',
    'pictrainer-board': 'Placa PicTrainer', 'pinout-dspic': 'Pines del dsPIC33',
    'mini-scl': 'Intérprete SCL', 'arbol-diagnostico': 'Árbol de diagnóstico',
    'sim-opamp': 'Amplificador operacional', 'sim-cadena-acond': 'Acondicionamiento del sensor',
    'acond-ntc': 'Termómetro NTC', 'sim-serie-paralelo': 'Resistencias en serie y paralelo',
    'sim-pwm': 'Modulación PWM', 'pines-hat': 'Pines de la iMAT HAT',
    'divisor-tension': 'Divisor de tensión', 'transitorio-rc': 'Transitorio RC',
    'filtro-pwm': 'Filtro PWM', 'niveles-logicos': 'Niveles lógicos',
    'muestreo-cuantizacion': 'Muestreo y cuantización', 'sim-rele': 'Relé',
    'cpp-list-vector': 'C++ · list y vector', 'cpp-string-explorer': 'C++ · Cadenas',
    'cpp-const-explorer': 'C++ · const', 'cpp-shared-ptr': 'C++ · shared_ptr',
    'cpp-herencia': 'C++ · Herencia', 'cpp-ciclo-vida': 'C++ · Ciclo de vida'
  };
  let consulta = '';
  let filtro = '';

  function normalizar(texto) {
    return texto.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  // Comparte los criterios del catálogo con la vista ampliada.
  MPI.esInteractivo = function (nodo) {
    const tipo = nodo.dataset.componente;
    if (!MPI.componentes?.[tipo] || ['tarjeta-simulador', 'ejercicio-driver', 'codigo-tabs'].includes(tipo)) return null;
    let cfg;
    try { cfg = JSON.parse(nodo.dataset.config || '{}'); } catch { return null; }
    if (tipo === 'fig-circuito' && !['kcl', 'kvl'].includes(cfg.fig)) return null;
    return cfg;
  };

  function obtenerEntradas(tema) {
    const contenido = MPI.contenidoTemas[tema.slug];
    if (!tema.disponible || !contenido) return [];
    const plantilla = document.createElement('template');
    plantilla.innerHTML = contenido.html;
    let apartado = '';
    let indice = 0;
    const entradas = [];
    plantilla.content.querySelectorAll('h2,h3,h4,.mpi-mount').forEach(nodo => {
      if (!nodo.matches('.mpi-mount')) {
        apartado = nodo.textContent.trim();
        return;
      }
      const posicion = indice++;
      const tipo = nodo.dataset.componente;
      const cfg = MPI.esInteractivo(nodo);
      if (!cfg) return;
      const base = nombres[tipo] || tipo.replace(/^sim-/, '').replace(/^fsm-/, 'FSM · ').replaceAll('-', ' ');
      const variante = cfg.titulo || cfg.registro || cfg.protocolo?.toUpperCase() || cfg.maquina || cfg.ejemplo || cfg.modo || cfg.fig?.toUpperCase();
      const titulo = nodo.dataset.titulo || [base.charAt(0).toUpperCase() + base.slice(1), variante].filter(Boolean).join(' · ');
      entradas.push({ titulo, apartado, posicion, texto: normalizar([titulo, apartado, tema.titulo, tipo].join(' ')) });
    });
    return entradas;
  }

  MPI.vistaCatalogo = function (main) {
    main.innerHTML = '<header class="mpi-hero"><h1>Catálogo de interactivos</h1></header>' +
      '<div class="catalogo-filtros"><input type="search" aria-label="Buscar interactivos" placeholder="Buscar interactivos…">' +
      '<select aria-label="Filtrar por tema"><option value="">Todos los temas</option></select></div>' +
      '<p role="status"></p><div class="catalogo-lista"></div>';
    const buscador = main.querySelector('input');
    const selector = main.querySelector('select');
    const lista = main.querySelector('.catalogo-lista');
    const grupos = MPI.temas.map(tema => ({ tema, entradas: obtenerEntradas(tema) })).filter(g => g.entradas.length);
    grupos.forEach(({ tema }) => selector.add(new Option(tema.num + ' · ' + tema.titulo, tema.slug)));
    buscador.value = consulta;
    selector.value = filtro;
    function mostrar() {
      consulta = buscador.value;
      filtro = selector.value;
      lista.replaceChildren();
      let total = 0;
      const palabras = normalizar(consulta.trim()).split(/\s+/);
      grupos.forEach(({ tema, entradas }) => {
        if (filtro && filtro !== tema.slug) return;
        const visibles = entradas.filter(e => palabras.every(p => e.texto.includes(p)));
        if (!visibles.length) return;
        total += visibles.length;
        const titulo = document.createElement('h2');
        titulo.textContent = tema.num + ' · ' + tema.titulo;
        lista.append(titulo);
        visibles.forEach(entrada => {
          const enlace = document.createElement('a');
          enlace.href = '#/tema/' + tema.slug + '?interactivo=' + entrada.posicion;
          enlace.textContent = entrada.titulo;
          const detalle = document.createElement('small');
          detalle.textContent = entrada.apartado;
          enlace.append(detalle);
          lista.append(enlace);
        });
      });
      main.querySelector('[role=status]').textContent = total ? total + (total === 1 ? ' interactivo' : ' interactivos') : 'Sin resultados. Prueba otra búsqueda o cambia de tema.';
    }
    buscador.addEventListener('input', mostrar);
    selector.addEventListener('change', mostrar);
    mostrar();
  };
})();
