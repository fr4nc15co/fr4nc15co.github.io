/*
 * Componente "pines-hat": tabla completa de los 40 pines del cabezal de la
 * Raspberry Pi 4 con lo que la iMAT HAT tiene cableado a cada uno.
 *
 * La tabla se puede FILTRAR por función y, sobre todo, COPIAR: hay botones
 * para llevarse el contenido como tabla Markdown, como CSV (para una hoja de
 * cálculo) o como constantes de Python listas para pegar en el proyecto.
 * La propia <table> es HTML normal, así que seleccionarla y pegarla en Word o
 * en Excel también funciona.
 *
 * Fuente de verdad: esquema de la iMAT HAT (Práctica 1, anexo C), recogido en
 * el simulador del puesto (interactive_lab, src/placas/raspberry-pi-4:
 * hat-imat/geometria.ts, mcu/gpio.ts y guia/index.ts).
 *
 * Uso: <div class="mpi-mount" data-componente="pines-hat"></div>
 */
window.MPI = window.MPI || {};
MPI.componentes = MPI.componentes || {};

(function () {
  /* Categorías: clave -> {rotulo, clase CSS}. El orden manda en los filtros. */
  var CATS = [
    { k: 'libre',  r: 'Libre' },
    { k: 'led',    r: 'LED' },
    { k: 'sw',     r: 'Pulsador' },
    { k: 'ad',     r: 'A/D (SPI0)' },
    { k: 'motor',  r: 'Motor' },
    { k: 'alim',   r: 'Alimentación' },
    { k: 'resv',   r: 'Reservado' }
  ];

  /* pin, señal, qué hay en la HAT, conector, categoría */
  var PINES = [
    [1,  '3V3',          'Carril de 3,3 V de la Raspberry Pi (referencia del MCP3008)', 'J12·3, J2·1', 'alim'],
    [2,  '5V',           'Carril de 5 V: pin central de los conectores de servo y VCC1 del L293D', 'J12·1, J7–J10·2', 'alim'],
    [3,  'GPIO2 / SDA1', '<strong>Nada en la HAT.</strong> Bus I²C-1; la Pi lleva pull-up fija de 1,8 kΩ', 'J2·3', 'libre'],
    [4,  '5V',           'Carril de 5 V', 'J12·1', 'alim'],
    [5,  'GPIO3 / SCL1', '<strong>Nada en la HAT.</strong> Bus I²C-1; la Pi lleva pull-up fija de 1,8 kΩ', 'J2·2', 'libre'],
    [6,  'GND',          'Masa', 'J12·2, J12·4, TP1', 'alim'],
    [7,  'GPIO4',        'Entrada <code>1A</code> del L293D → MOTOR 1', 'J5', 'motor'],
    [8,  'GPIO14 / TXD0','<strong>Nada en la HAT.</strong> Señal del conector de servo J7 (y Tx de la UART)', 'J7·1', 'libre'],
    [9,  'GND',          'Masa', '—', 'alim'],
    [10, 'GPIO15 / RXD0','<strong>Nada en la HAT.</strong> Señal del conector de servo J8 (y Rx de la UART)', 'J8·1', 'libre'],
    [11, 'GPIO17',       'Pulsador <strong>SW3</strong> (C3 de 100 nF). También CE1 del SPI1', 'J3·3', 'sw'],
    [12, 'GPIO18',       'Habilitación <code>EN1,2</code> del L293D → MOTOR 1. <strong>PWM0</strong> por hardware', 'J5', 'motor'],
    [13, 'GPIO27',       'LED <strong>D8</strong> (270 Ω). Libre cortando JP2', 'J11·8', 'led'],
    [14, 'GND',          'Masa', '—', 'alim'],
    [15, 'GPIO22',       'LED <strong>D3</strong> (270 Ω) <em>y</em> señal del servo J9: se encienden a la vez', 'J11·3, J9·1', 'led'],
    [16, 'GPIO23',       'LED <strong>D4</strong> (270 Ω) <em>y</em> señal del servo J10: se encienden a la vez', 'J11·4, J10·1', 'led'],
    [17, '3V3',          'Carril de 3,3 V', 'J12·3', 'alim'],
    [18, 'GPIO24',       'LED <strong>D5</strong> (270 Ω). Libre cortando JP2', 'J11·5', 'led'],
    [19, 'GPIO10 / MOSI','<code>DIN</code> del MCP3008 (SPI0)', '—', 'ad'],
    [20, 'GND',          'Masa', '—', 'alim'],
    [21, 'GPIO9 / MISO', '<code>DOUT</code> del MCP3008 (SPI0)', '—', 'ad'],
    [22, 'GPIO25',       'LED <strong>D6</strong> (270 Ω). Libre cortando JP2', 'J11·6', 'led'],
    [23, 'GPIO11 / SCLK','<code>CLK</code> del MCP3008 (SPI0)', '—', 'ad'],
    [24, 'GPIO8 / CE0',  '<code>CS</code> del MCP3008 (SPI0): es el que lo selecciona', '—', 'ad'],
    [25, 'GND',          'Masa', '—', 'alim'],
    [26, 'GPIO7 / CE1',  'Pulsador <strong>SW1</strong> (C1 de 100 nF). <strong>Es el CE1 del SPI0:</strong> con el SPI habilitado, SW1 no funciona', 'J3·1', 'sw'],
    [27, 'ID_SD',        'EEPROM de identificación de la HAT: no se toca', '—', 'resv'],
    [28, 'ID_SC',        'EEPROM de identificación de la HAT: no se toca', '—', 'resv'],
    [29, 'GPIO5',        'Entrada <code>2A</code> del L293D → MOTOR 1', 'J5', 'motor'],
    [30, 'GND',          'Masa', '—', 'alim'],
    [31, 'GPIO6',        'Entrada <code>3A</code> del L293D → MOTOR 2', 'J6', 'motor'],
    [32, 'GPIO12',       'Entrada <code>4A</code> del L293D → MOTOR 2', 'J6', 'motor'],
    [33, 'GPIO13',       'Habilitación <code>EN3,4</code> del L293D → MOTOR 2. <strong>PWM1</strong> por hardware', 'J6', 'motor'],
    [34, 'GND',          'Masa', '—', 'alim'],
    [35, 'GPIO19',       'Pulsador <strong>SW4</strong> (C4 de 100 nF). También MISO del SPI1', 'J3·4', 'sw'],
    [36, 'GPIO16',       'Pulsador <strong>SW2</strong> (C2 de 100 nF). También CE2 del SPI1', 'J3·2', 'sw'],
    [37, 'GPIO26',       'LED <strong>D7</strong> (270 Ω). Libre cortando JP2', 'J11·7', 'led'],
    [38, 'GPIO20',       'LED <strong>D1</strong> (270 Ω). También MOSI del SPI1. Libre cortando JP1', 'J11·1', 'led'],
    [39, 'GND',          'Masa', '—', 'alim'],
    [40, 'GPIO21',       'LED <strong>D2</strong> (270 Ω). También SCLK del SPI1. Libre cortando JP1', 'J11·2', 'led']
  ];

  var PY = [
    '# Mapa de pines de la iMAT HAT (Raspberry Pi 4) ------------------------',
    '# Numeracion BCM, la que usan gpiozero y RPi.GPIO.',
    '# Sistemas Electronicos (IMAT - ICAI).',
    '',
    '# Salidas: LED D1..D8, activos a nivel ALTO, con 270 ohmios en la placa.',
    'LEDS = (20, 21, 22, 23, 24, 25, 26, 27)',
    '',
    '# Entradas: pulsadores SW1..SW4 a masa -> activos a nivel BAJO.',
    '# Hay que activar la pull-up interna: Button(pin) o pull_up_down=GPIO.PUD_UP.',
    'PULSADORES = (7, 16, 17, 19)',
    '',
    '# Pines sin nada cableado en la HAT (salen por J2, J7 y J8).',
    'LIBRES = (2, 3, 14, 15)',
    '',
    '# Conversor A/D MCP3008 (10 bits, referencia 3,3 V) por el SPI0.',
    '# Canales CH0..CH6 en el conector J1; CH7 va al potenciometro RV1.',
    'SPI0 = {"sclk": 11, "miso": 9, "mosi": 10, "ce0": 8, "ce1": 7}',
    'CANAL_POTENCIOMETRO = 7',
    '',
    '# Motores por el L293D (EN = PWM por hardware).',
    'MOTOR_1 = {"a1": 4, "a2": 5, "en": 18}   # bornero J5',
    'MOTOR_2 = {"a3": 6, "a4": 12, "en": 13}  # bornero J6',
    '',
    '# Senal de cada conector de servo (pin interior).',
    'SERVOS = {"J7": 14, "J8": 15, "J9": 22, "J10": 23}',
    '',
    '# Conflictos a recordar:',
    '#  - GPIO7 (SW1) es el CE1 del SPI0: con el SPI habilitado, SW1 no funciona.',
    '#  - GPIO22 y GPIO23 (servos J9 y J10) son tambien los LED D3 y D4.',
    '#  - GPIO16..21 son el SPI1 si se activa dtoverlay=spi1-3cs.',
    ''
  ].join('\n');

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  /* Texto plano de una celda con HTML (para Markdown/CSV). */
  function plano(html) {
    return String(html).replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  }
  function rotulo(k) {
    for (var i = 0; i < CATS.length; i++) if (CATS[i].k === k) return CATS[i].r;
    return k;
  }

  function copiar(texto, boton) {
    function ok() {
      var antes = boton.getAttribute('data-txt') || boton.textContent;
      boton.setAttribute('data-txt', antes);
      boton.textContent = '¡Copiado!';
      boton.classList.add('ph-ok');
      setTimeout(function () { boton.textContent = antes; boton.classList.remove('ph-ok'); }, 1600);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto).then(ok, function () { manual(texto, ok); });
    } else {
      manual(texto, ok);
    }
  }
  /* Respaldo para file:// y navegadores sin permiso de portapapeles. */
  function manual(texto, ok) {
    var ta = document.createElement('textarea');
    ta.value = texto;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); ok(); } catch (e) { /* el usuario puede copiar a mano */ }
    document.body.removeChild(ta);
  }

  MPI.componentes['pines-hat'] = function (el, cfg) {
    cfg = cfg || {};
    el.classList.add('mpi-pines-hat');

    var filtro = 'todos';

    var chips = '<button class="ph-chip ph-sel" data-f="todos">Todos</button>';
    for (var i = 0; i < CATS.length; i++) {
      chips += '<button class="ph-chip ph-' + CATS[i].k + '" data-f="' + CATS[i].k + '">' + CATS[i].r + '</button>';
    }

    el.innerHTML =
      '<div class="mpi-sim-cab">Los 40 pines del cabezal en la iMAT HAT</div>' +
      '<div class="ph-barra">' +
        '<div class="ph-chips">' + chips + '</div>' +
        '<div class="ph-copias">' +
          '<span class="ph-et">Copiar:</span>' +
          '<button class="ph-copia" data-c="md">Markdown</button>' +
          '<button class="ph-copia" data-c="csv">CSV</button>' +
          '<button class="ph-copia" data-c="py">Python</button>' +
        '</div>' +
      '</div>' +
      '<div class="ph-scroll"><table class="tabla-datos ph-tabla">' +
        '<thead><tr><th>Pin</th><th>Señal</th><th>En la iMAT HAT</th><th>Conector</th><th>Estado</th></tr></thead>' +
        '<tbody></tbody>' +
      '</table></div>' +
      '<p class="ph-pie">La tabla es HTML normal: también puedes seleccionarla y pegarla en Word o en una hoja de cálculo. ' +
      '«Python» copia las constantes equivalentes (<code>LEDS</code>, <code>PULSADORES</code>, <code>MOTOR_1</code>…) para pegarlas en tu proyecto.</p>';

    var tbody = el.querySelector('tbody');

    function visibles() {
      return PINES.filter(function (p) { return filtro === 'todos' || p[4] === filtro; });
    }

    function pintar() {
      var html = '';
      visibles().forEach(function (p) {
        html += '<tr class="ph-f-' + p[4] + '">' +
          '<td class="ph-num">' + p[0] + '</td>' +
          '<td><code>' + esc(p[1]) + '</code></td>' +
          '<td>' + p[2] + '</td>' +
          '<td class="ph-con">' + esc(p[3]) + '</td>' +
          '<td><span class="ph-pill ph-' + p[4] + '">' + rotulo(p[4]) + '</span></td>' +
        '</tr>';
      });
      tbody.innerHTML = html;
    }

    function textoMd() {
      var l = ['| Pin | Señal | En la iMAT HAT | Conector | Estado |',
               '| --- | --- | --- | --- | --- |'];
      visibles().forEach(function (p) {
        l.push('| ' + p[0] + ' | ' + plano(p[1]) + ' | ' + plano(p[2]) + ' | ' + plano(p[3]) + ' | ' + rotulo(p[4]) + ' |');
      });
      return l.join('\n') + '\n';
    }
    function textoCsv() {
      var cita = function (s) { return '"' + String(s).replace(/"/g, '""') + '"'; };
      var l = ['Pin;Señal;En la iMAT HAT;Conector;Estado'];
      visibles().forEach(function (p) {
        l.push([p[0], cita(plano(p[1])), cita(plano(p[2])), cita(plano(p[3])), cita(rotulo(p[4]))].join(';'));
      });
      return l.join('\n') + '\n';
    }

    el.querySelectorAll('.ph-chip').forEach(function (b) {
      b.addEventListener('click', function () {
        filtro = b.getAttribute('data-f');
        el.querySelectorAll('.ph-chip').forEach(function (o) { o.classList.toggle('ph-sel', o === b); });
        pintar();
      });
    });

    el.querySelectorAll('.ph-copia').forEach(function (b) {
      b.addEventListener('click', function () {
        var q = b.getAttribute('data-c');
        copiar(q === 'py' ? PY : q === 'csv' ? textoCsv() : textoMd(), b);
      });
    });

    pintar();
  };
})();
