/*
 * Componente "protocolo-en-accion": esquema de cableado de UART, I2C o SPI con
 * los mensajes viajando por él en un ciclo de 12 s en UART (28 s en I2C y 20 s en SPI, que añaden una lectura): la trama UART dibujando su
 * forma de onda, la dirección I2C + ACK + dato, o el intercambio MOSI/MISO de
 * SPI con su CS. Los mensajes y las selecciones aparecen y desaparecen al ritmo
 * del ciclo, y una línea bajo el esquema explica qué pasa en cada instante.
 *
 * Uso: <div class="mpi-mount" data-componente="protocolo-en-accion" data-config='{"protocolo":"uart"}'></div>
 *      (protocolo: "uart" | "i2c" | "spi")
 */
window.MPI = window.MPI || {};
MPI.componentes = MPI.componentes || {};

(function () {
  var CICLO = 12;          // segundos por vuelta (a velocidad normal)
  var CW = 17;             // ancho de cada bit de la trama UART

  function seg(t, a, b) { return t <= a ? 0 : t >= b ? 1 : (t - a) / (b - a); }
  function en(t, a, b) { return t >= a && t < b; }
  function opac(t, a, b) { return en(t, a, b) ? Math.min(seg(t, a, a + 0.25), 1 - seg(t, b - 0.25, b)) : 0; }

  var DEFS =
    '<defs>' +
      '<marker id="cp-fle" markerWidth="8" markerHeight="8" refX="6.5" refY="4" orient="auto">' +
        '<path d="M0 0 L8 4 L0 8 Z" style="fill: var(--txt-2)"/></marker>' +
      '<marker id="cp-fle-rojo" markerWidth="8" markerHeight="8" refX="6.5" refY="4" orient="auto">' +
        '<path d="M0 0 L8 4 L0 8 Z" style="fill: var(--rojo)"/></marker>' +
      '<clipPath id="cp-clip-uart"><rect x="120" y="0" width="220" height="112"/></clipPath>' +
    '</defs>';

  function caja(x, y, w, h, titulo, cls, attrs, tx, ty) {
    return '<g class="cp-caja ' + cls + '" ' + (attrs || '') + '>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6"/>' +
      '<text class="cp-caja-tit" x="' + (tx != null ? tx : x + w / 2) + '" y="' + (ty != null ? ty : y + h / 2 + 4) +
      '" text-anchor="middle">' + titulo + '</text></g>';
  }
  function pin(x, y, t, anchor) {
    return '<text class="cp-pin" x="' + x + '" y="' + (y + 3) + '" text-anchor="' + (anchor || 'end') + '">' + t + '</text>';
  }
  function linea(d, cls, flecha, attrs) {
    return '<path d="' + d + '" class="cp-hilo ' + (cls || '') + '" fill="none"' +
      (flecha ? ' marker-end="url(#cp-fle)"' : '') + ' ' + (attrs || '') + '/>';
  }
  function punto(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="2.4" class="cp-punto"/>'; }
  function relojito(x, y) {
    return '<path d="M' + x + ',' + y + ' h5 v-6 h5 v6 h5 v-6 h5 v6" class="cp-relojito" fill="none"/>';
  }
  // pastilla centrada en (0,0); se mueve con transform
  function pastilla(id, w, h, cls, texto) {
    return '<g class="cp-pk ' + cls + '" data-pk="' + id + '" style="opacity:0">' +
      '<rect x="' + (-w / 2) + '" y="' + (-h / 2) + '" width="' + w + '" height="' + h + '" rx="3"/>' +
      '<text x="0" y="3" text-anchor="middle">' + texto + '</text></g>';
  }
  function pastilla2(id, w, cls, et1, v1, et2, v2) {
    var h = 20;
    return '<g class="cp-pk ' + cls + '" data-pk="' + id + '" style="opacity:0">' +
      '<rect x="' + (-w / 2) + '" y="' + (-h / 2) + '" width="' + w + '" height="' + h + '" rx="3"/>' +
      '<line x1="' + (w / 2 - 15) + '" y1="' + (-h / 2 + 2) + '" x2="' + (w / 2 - 15) + '" y2="' + (h / 2 - 2) + '" class="cp-pk-sep"/>' +
      '<text class="cp-pk-et" x="' + (-7.5) + '" y="-3" text-anchor="middle">' + et1 + '</text>' +
      '<text x="' + (-7.5) + '" y="7" text-anchor="middle">' + v1 + '</text>' +
      '<text class="cp-pk-et" x="' + (w / 2 - 7.5) + '" y="-3" text-anchor="middle">' + et2 + '</text>' +
      '<text x="' + (w / 2 - 7.5) + '" y="7" text-anchor="middle">' + v2 + '</text></g>';
  }

  // Trama UART dibujada de izquierda a derecha según 'bits' (orden en pantalla).
  function trama(id, bits, etiquetas) {
    var y = function (v) { return v ? -6 : 6; };
    var s = '<g class="cp-trama" data-pk="' + id + '">';
    bits.forEach(function (b, i) {
      s += '<rect x="' + (i * CW + 1) + '" y="-7" width="' + (CW - 2) + '" height="14" rx="2" class="cp-bit ' +
        (b.g === 'd' ? 'cp-bit-dat' : 'cp-bit-ctl') + '"/>' +
        '<text class="cp-bit-txt" x="' + (i * CW + CW / 2) + '" y="3" text-anchor="middle">' + b.v + '</text>';
    });
    var d = 'M0,' + y(bits[0].v);
    bits.forEach(function (b, i) {
      d += ' H' + ((i + 1) * CW);
      if (i + 1 < bits.length && bits[i + 1].v !== b.v) d += ' V' + y(bits[i + 1].v);
    });
    s += '<path d="' + d + '" class="cp-onda" fill="none"/>';
    etiquetas.forEach(function (e) {
      s += '<text class="cp-trama-etq" x="' + (e.x * CW) + '" y="-11" text-anchor="middle">' + e.t + '</text>';
    });
    return s + '</g>';
  }
  function bitsDe(byte, lsbPrimeroIzq) {      // 8 bits de datos en orden de pantalla
    var r = [];
    for (var i = 0; i < 8; i++) r.push({ v: (byte >> i) & 1, g: 'd' });   // D0..D7
    return lsbPrimeroIzq ? r : r.reverse();
  }

  // ---------------------------------------------------------------- UART
  function svgUart() {
    // TX (hacia la derecha): el START va delante, a la derecha -> STOP, D7..D0, START
    var tx = [{ v: 1, g: 'c' }].concat(bitsDe(0x41, false), [{ v: 0, g: 'c' }]);
    // TX del dispositivo 2 (hacia la izquierda): START, D0..D7, STOP
    var rx = [{ v: 0, g: 'c' }].concat(bitsDe(0x42, true), [{ v: 1, g: 'c' }]);
    return '<svg viewBox="0 0 460 112" class="cp-svg" role="img" aria-label="UART: dos dispositivos con TX y RX cruzados">' + DEFS +
      caja(15, 18, 105, 74, 'Dispositivo 1', 'cp-caja-uart', '', 55, 59) + pin(113, 38, 'TX') + pin(113, 74, 'RX') +
      caja(340, 18, 105, 74, 'Dispositivo 2', 'cp-caja-uart', '', 405, 59) + pin(347, 38, 'RX', 'start') + pin(347, 74, 'TX', 'start') +
      linea('M120,38 L340,38', '', true) +
      linea('M340,74 L120,74', '', true) +
      '<g clip-path="url(#cp-clip-uart)">' +
        trama('tx', tx, [{ x: 0.5, t: 'STOP' }, { x: 5, t: "DATOS 0x41 'A' · LSB primero" }, { x: 9.5, t: 'START' }]) +
        trama('rx', rx, [{ x: 0.5, t: 'START' }, { x: 5, t: "DATOS 0x42 'B' · LSB primero" }, { x: 9.5, t: 'STOP' }]) +
      '</g></svg>';
  }
  function pintaUart(q, t) {
    q('tx').setAttribute('transform', 'translate(' + (-50 + seg(t, 0.6, 8.0) * 390).toFixed(1) + ',38)');
    q('tx').style.visibility = en(t, 0.6, 8.0) ? 'visible' : 'hidden';
    q('rx').setAttribute('transform', 'translate(' + (340 - seg(t, 3.0, 10.4) * 390).toFixed(1) + ',74)');
    q('rx').style.visibility = en(t, 3.0, 10.4) ? 'visible' : 'hidden';
  }
  function textoUart(t) {
    if (en(t, 0.6, 3.0)) return 'El Dispositivo 1 envía <strong>\'A\' (0x41)</strong> por su TX: bit de START (0), los 8 bits de datos <strong>empezando por el menos significativo</strong> y bit de STOP (1).';
    if (en(t, 3.0, 8.0)) return 'A la vez, el Dispositivo 2 envía <strong>\'B\' (0x42)</strong> por su propio TX: los dos sentidos funcionan <strong>al mismo tiempo</strong>, cada uno por su hilo y sin reloj.';
    if (en(t, 8.0, 10.4)) return 'Llega el STOP de \'B\' al RX del Dispositivo 1. Ninguna trama lleva dirección ni ACK.';
    return 'Línea en reposo: a nivel alto (1) hasta que alguien envía un bit de START.';
  }

  // ---------------------------------------------------------------- I2C
  var I2C_X = [175, 290, 400], I2C_DIR = ['0x3C', '0x48', '0x68'];
  function svgI2c() {
    var c = '<svg viewBox="0 0 460 145" class="cp-svg" role="img" aria-label="I2C: un maestro y tres esclavos en SCL y SDA">' + DEFS +
      caja(15, 15, 105, 55, 'Maestro', 'cp-caja-i2c') +
      relojito(126, 24) +
      linea('M120,28 L452,28', 'cp-reloj', false, 'data-reloj="1"') +
      linea('M120,58 L452,58', '', false) +
      '<text class="cp-etq" x="452" y="23" text-anchor="end">SCL</text>' +
      '<text class="cp-etq" x="452" y="53" text-anchor="end">SDA</text>';
    I2C_X.forEach(function (x, i) {
      c += punto(x - 14, 28) + linea('M' + (x - 14) + ',28 L' + (x - 14) + ',103', 'cp-reloj', true) +
        punto(x + 14, 58) + linea('M' + (x + 14) + ',58 L' + (x + 14) + ',105', '', false) +
        caja(x - 46, 105, 92, 28, 'Esclavo ' + I2C_DIR[i], 'cp-caja-i2c', 'data-esclavo="' + i + '"');
    });
    c += pastilla('start', 40, 13, 'cp-badge', 'START') + pastilla('stop', 40, 13, 'cp-badge', 'STOP') +
      pastilla2('dir', 46, 'cp-pk-dir', 'DIR', '0x48', 'R/W', '0') +
      pastilla('ack1', 38, 14, 'cp-pk-ack', '✓ ACK') + pastilla('ack2', 38, 14, 'cp-pk-ack', '✓ ACK') +
      pastilla('dato', 48, 14, 'cp-pk-dato', 'DATO 0x60') +
      pastilla('fantasma', 48, 14, 'cp-pk-dato cp-pk-fantasma', 'DATO 0x60') +
      pastilla('espera', 54, 12, 'cp-badge', 'espera ACK');
    LECTURA.forEach(function (p) { c += p.svg; });
    return c + '</svg>';
  }

  // Segunda transacción: lectura del registro 0x75 del esclavo 0x68 (escribir registro + RS + leer + NACK).
  var X_MAESTRO = 146, X_68 = 400;
  var LECTURA = (function () {
    var pasos = [
      { id: 'start2', tipo: 'badge', svg: pastilla('start2', 40, 13, 'cp-badge', 'START'),
        txt: 'Ahora una <strong>lectura</strong> del registro 0x75 del esclavo <strong>0x68</strong>. START y dirección con R/W = 0: primero hay que <em>escribir</em> qué registro se quiere leer.' },
      { id: 'dirw2', tipo: 'ida', svg: pastilla2('dirw2', 46, 'cp-pk-dir', 'DIR', '0x68', 'R/W', '0') },
      { id: 'ack3', tipo: 'vuelta', svg: pastilla('ack3', 38, 14, 'cp-pk-ack', '✓ ACK'),
        txt: 'Ahora es el esclavo <strong>0x68</strong> el que reconoce su dirección y responde <strong>ACK</strong>.' },
      { id: 'reg', tipo: 'ida', svg: pastilla('reg', 46, 14, 'cp-pk-dato', 'REG 0x75'),
        txt: 'El maestro envía la <strong>dirección del registro interno</strong> que quiere leer: 0x75.' },
      { id: 'ack4', tipo: 'vuelta', svg: pastilla('ack4', 38, 14, 'cp-pk-ack', '✓ ACK'),
        txt: '<strong>ACK</strong>: el esclavo ya sabe qué registro se le pide.' },
      { id: 'rs', tipo: 'badge', svg: pastilla('rs', 40, 13, 'cp-badge', 'RS'),
        txt: '<strong>Repeated start (RS)</strong>: sin soltar el bus, el maestro repite la dirección, ahora con <strong>R/W = 1</strong> (lectura).' },
      { id: 'dirr', tipo: 'ida', svg: pastilla2('dirr', 46, 'cp-pk-dir', 'DIR', '0x68', 'R/W', '1') },
      { id: 'ack5', tipo: 'vuelta', svg: pastilla('ack5', 38, 14, 'cp-pk-ack', '✓ ACK'),
        txt: '<strong>ACK</strong> del esclavo. A partir de aquí <strong>transmite él</strong> por SDA; el reloj lo sigue generando el maestro.' },
      { id: 'datoe', tipo: 'vuelta', svg: pastilla('datoe', 48, 14, 'cp-pk-dato cp-pk-esc', 'DATO 0x1C'),
        txt: 'El esclavo envía el contenido del registro: <strong>0x1C</strong>.' },
      { id: 'nack', tipo: 'ida', svg: pastilla('nack', 38, 14, 'cp-pk-nack', 'NACK'),
        txt: 'El maestro responde <strong>NACK</strong>: «es el último byte, no quiero más».' },
      { id: 'stop2', tipo: 'badge', svg: pastilla('stop2', 40, 13, 'cp-badge', 'STOP'),
        txt: '<strong>STOP</strong>: fin de la lectura, el bus queda libre.' }
    ];
    var t = 12.0, VIAJE = 1.3, PAUSA = 0.35;
    pasos.forEach(function (p) {
      p.a = t;
      if (p.tipo === 'badge') { p.fin = t; p.b = t + 1.0; t += 0.6; }
      else { p.fin = t + VIAJE; p.b = p.fin + PAUSA; t = p.b; }
    });
    return pasos;
  })();
  var I2C_CICLO = Math.round(LECTURA[LECTURA.length - 1].b + 0.6);

  function pintaI2c(q, t, raiz) {
    var pon = function (id, x, y, a, b) {
      var g = q(id);
      g.setAttribute('transform', 'translate(' + x.toFixed(1) + ',' + y + ')');
      g.style.opacity = opac(t, a, b);
    };
    pon('start', 166, 12, 0.8, 2.6);
    pon('stop', 166, 12, 9.8, 11.4);
    pon('dir', 146 + seg(t, 1.0, 2.6) * 144, 58, 1.0, 3.6);
    pon('ack1', 290 - seg(t, 3.6, 5.0) * 144, 58, 3.6, 5.2);
    pon('fantasma', 67, 88, 3.6, 5.4);
    pon('espera', 67, 104, 3.6, 5.4);
    pon('dato', 146 + seg(t, 5.4, 7.0) * 144, 58, 5.4, 7.6);
    pon('ack2', 290 - seg(t, 7.6, 9.0) * 144, 58, 7.6, 9.4);
    var reloj = en(t, 1.0, 2.6) || en(t, 3.6, 5.0) || en(t, 5.4, 7.0) || en(t, 7.6, 9.0);
    LECTURA.forEach(function (p) {
      var avance = seg(t, p.a, p.fin), d = X_68 - X_MAESTRO;
      if (p.tipo === 'badge') pon(p.id, 166, 12, p.a, p.b);
      else pon(p.id, p.tipo === 'ida' ? X_MAESTRO + avance * d : X_68 - avance * d, 58, p.a, p.b);
      if (p.tipo !== 'badge' && en(t, p.a, p.fin)) reloj = true;
    });
    var l = LECTURA, sel68 = en(t, l[1].fin, l[l.length - 1].a);
    raiz.querySelector('[data-esclavo="1"]').classList.toggle('cp-sel', en(t, 2.6, 10.4));
    raiz.querySelector('[data-esclavo="2"]').classList.toggle('cp-sel', sel68);
    raiz.querySelector('[data-reloj]').classList.toggle('cp-activo', reloj);
  }
  function textoI2c(t) {
    if (t >= LECTURA[0].a) {
      var txt = null;
      LECTURA.forEach(function (p) { if (t >= p.a && p.txt) txt = p.txt; });
      return t < LECTURA[LECTURA.length - 1].b ? txt : 'Bus libre: SCL y SDA en reposo (alto).';
    }
    if (en(t, 0.8, 2.6)) return 'Primero una <strong>escritura</strong>: START y el maestro envía la <strong>dirección 0x48</strong> con R/W = 0. Todos los esclavos la escuchan por el mismo SDA.';
    if (en(t, 2.6, 3.6)) return 'Solo el esclavo <strong>0x48</strong> reconoce su dirección; el 0x3C y el 0x68 la ignoran.';
    if (en(t, 3.6, 5.4)) return 'El esclavo 0x48 responde <strong>ACK</strong>. El maestro tiene el dato preparado, pero <strong>espera ese ACK</strong> antes de enviarlo.';
    if (en(t, 5.4, 7.6)) return 'El maestro envía el <strong>dato 0x60</strong> por SDA, bit a bit al ritmo de SCL.';
    if (en(t, 7.6, 9.8)) return 'Nuevo <strong>ACK</strong> del esclavo: byte recibido.';
    if (en(t, 9.8, 11.4)) return '<strong>STOP</strong>: el maestro libera el bus.';
    return 'Bus libre: SCL y SDA en reposo (alto).';
  }

  // ---------------------------------------------------------------- SPI
  var RUTAS = {
    mosi1: 'M126,62 L250,62 L250,100', mosi2: 'M126,62 L385,62 L385,100',
    miso1: 'M270,100 L270,89 L126,89', miso2: 'M405,100 L405,89 L126,89'
  };
  function svgSpi() {
    var c = '<svg viewBox="0 0 460 200" class="cp-svg" role="img" aria-label="SPI: un maestro y dos esclavos con SCLK, MOSI, MISO y un CS por esclavo">' + DEFS +
      caja(15, 15, 95, 170, 'Maestro', 'cp-caja-spi', '', 40, 104) +
      pin(104, 35, 'SCLK') + pin(104, 62, 'MOSI') + pin(104, 89, 'MISO') + pin(104, 130, 'CS1') + pin(104, 162, 'CS2') +
      caja(200, 115, 100, 30, 'Esclavo 1', 'cp-caja-spi', 'data-esclavo="1"') +
      caja(335, 115, 100, 30, 'Esclavo 2', 'cp-caja-spi', 'data-esclavo="2"') +
      relojito(114, 30) +
      // SCLK compartido
      linea('M110,35 L365,35', 'cp-reloj', false, 'data-reloj="1"') + punto(230, 35) +
      linea('M230,35 L230,113', 'cp-reloj', true) + linea('M365,35 L365,113', 'cp-reloj', true) +
      // MOSI compartido (maestro -> esclavos)
      linea('M110,62 L385,62', '', false) + punto(250, 62) +
      linea('M250,62 L250,113', '', true) + linea('M385,62 L385,113', '', true) +
      // MISO compartido (esclavos -> maestro)
      linea('M405,115 L405,89 L112,89', '', true) + punto(270, 89) + linea('M270,115 L270,89', '', false) +
      // un CS por esclavo
      linea('M110,130 L198,130', '', true, 'data-cs="1"') +
      linea('M110,162 L320,162 L320,130 L333,130', '', true, 'data-cs="2"');
    Object.keys(RUTAS).forEach(function (k) {
      c += '<path d="' + RUTAS[k] + '" data-ruta="' + k + '" fill="none" stroke="none"/>';
    });
    c += pastilla('cs1', 100, 12, 'cp-pk-cs', 'CS1 a 0 = seleccionado') +
      pastilla('cs2', 100, 12, 'cp-pk-cs', 'CS2 a 0 = seleccionado') +
      pastilla('a5', 30, 13, 'cp-pk-dato', '0xA5') + pastilla('7e', 30, 13, 'cp-pk-dato', '0x7E') +
      pastilla('0f', 30, 13, 'cp-pk-dato', '0x0F') + pastilla('c3', 30, 13, 'cp-pk-dato', '0xC3') +
      // lectura del esclavo 1: registro + byte dummy
      pastilla('reg', 44, 13, 'cp-pk-dato', 'REG 0x0A') + pastilla('basura', 30, 13, 'cp-pk-dato cp-pk-fantasma', '0x??') +
      pastilla('dummy', 52, 13, 'cp-pk-dato cp-pk-fantasma', 'DUMMY 0x00') + pastilla('5c', 46, 13, 'cp-pk-dato cp-pk-esc', 'DATO 0x5C');
    return c + '</svg>';
  }
  function pintaSpi(q, t, raiz) {
    var porRuta = function (id, ruta, a, b, viaje) {
      var p = raiz.querySelector('[data-ruta="' + ruta + '"]');
      var pt = p.getPointAtLength(seg(t, a, a + viaje) * p.getTotalLength());
      var g = q(id);
      g.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ',' + pt.y.toFixed(1) + ')');
      g.style.opacity = opac(t, a, b);
    };
    var cs1 = en(t, 1.0, 5.4) || en(t, 12.6, 19.6), cs2 = en(t, 6.6, 10.6);
    [[1, cs1], [2, cs2]].forEach(function (c) {
      var l = raiz.querySelector('[data-cs="' + c[0] + '"]');
      l.classList.toggle('cp-cs-on', c[1]);
      l.setAttribute('marker-end', c[1] ? 'url(#cp-fle-rojo)' : 'url(#cp-fle)');
      raiz.querySelector('[data-esclavo="' + c[0] + '"]').classList.toggle('cp-sel', c[1]);
    });
    q('cs1').setAttribute('transform', 'translate(160,145)'); q('cs1').style.opacity = Math.max(opac(t, 1.0, 5.4), opac(t, 12.6, 19.6));
    q('cs2').setAttribute('transform', 'translate(160,177)'); q('cs2').style.opacity = opac(t, 6.6, 10.6);
    porRuta('a5', 'mosi1', 2.0, 4.6, 2.0);
    porRuta('7e', 'miso1', 2.0, 4.6, 2.0);
    porRuta('0f', 'mosi2', 7.4, 10.0, 2.0);
    porRuta('c3', 'miso2', 7.4, 10.0, 2.0);
    porRuta('reg', 'mosi1', 13.4, 16.0, 2.0);
    porRuta('basura', 'miso1', 13.4, 16.0, 2.0);
    porRuta('dummy', 'mosi1', 16.0, 18.6, 2.0);
    porRuta('5c', 'miso1', 16.0, 18.6, 2.0);
    var reloj = en(t, 2.0, 4.0) || en(t, 7.4, 9.4) || en(t, 13.4, 15.4) || en(t, 16.0, 18.0);
    raiz.querySelector('[data-reloj]').classList.toggle('cp-activo', reloj);
  }
  function textoSpi(t) {
    if (en(t, 1.0, 2.0)) return 'El maestro pone <strong>CS1 a 0</strong>: solo el esclavo 1 atiende. No hay dirección: el propio hilo CS selecciona.';
    if (en(t, 2.0, 4.6)) return 'Con cada flanco de SCLK sale un bit por <strong>MOSI</strong> y entra otro por <strong>MISO</strong>: 0xA5 va al esclavo y 0x7E vuelve al maestro <strong>a la vez</strong>.';
    if (en(t, 4.6, 5.4)) return 'Tras 8 flancos los dos bytes se han intercambiado; el maestro sube CS1.';
    if (en(t, 6.6, 7.4)) return 'Ahora baja <strong>CS2</strong>: le toca al esclavo 2, por los mismos SCLK, MOSI y MISO.';
    if (en(t, 7.4, 10.0)) return '0x0F va al esclavo 2 y 0xC3 vuelve al maestro, otra vez en los dos sentidos a la vez (<strong>full-duplex</strong>).';
    if (en(t, 10.0, 10.6)) return 'El maestro sube CS2 y termina la transferencia.';
    if (en(t, 12.6, 13.4)) return 'Ahora una <strong>lectura</strong> del esclavo 1: el maestro vuelve a poner <strong>CS1 a 0</strong>.';
    if (en(t, 13.4, 16.0)) return 'Primer byte: el maestro envía qué registro quiere leer (<strong>0x0A</strong>). Lo que llega a la vez por MISO todavía no significa nada: se lee y se descarta.';
    if (en(t, 16.0, 18.6)) return 'Segundo byte: el maestro envía un byte <strong>dummy</strong> (0x00) solo para generar los 8 flancos de reloj, y a la vez el esclavo devuelve el dato pedido: <strong>0x5C</strong>.';
    if (en(t, 18.6, 19.6)) return 'El maestro sube CS1: lectura terminada. En SPI <strong>leer también es transmitir</strong>: si el maestro no envía nada, no hay reloj.';
    return 'Todos los CS en alto: ningún esclavo seleccionado.';
  }

  var PROTOCOLOS = {
    uart: {
      nombre: 'UART', ciclo: CICLO, svg: svgUart, pinta: pintaUart, texto: textoUart,
      intro: 'Así viaja una trama por los hilos cruzados: cada dispositivo transmite por su TX hacia el RX del otro, ' +
        '<strong>sin reloj</strong>, y los dos sentidos pueden funcionar a la vez.',
      notas: ['<strong>Sin reloj:</strong> emisor y receptor acuerdan la velocidad (baudios) de antemano.',
        'Un dispositivo con otro, por hilos cruzados TX→RX: <strong>sin dirección y sin ACK</strong>.']
    },
    i2c: {
      nombre: 'I2C', ciclo: I2C_CICLO, svg: svgI2c, pinta: pintaI2c, texto: textoI2c,
      intro: 'Un maestro y tres esclavos colgados de los <strong>mismos dos hilos</strong>. Primero una ' +
        '<strong>escritura</strong> al 0x48 y después una <strong>lectura</strong> de un registro del 0x68: la dirección elige ' +
        'al esclavo y cada byte espera su ACK.',
      notas: ['<strong>Dos hilos compartidos:</strong> el maestro genera SCL y todos comparten SDA; el esclavo se elige por su <strong>dirección</strong>.',
        'Cada byte recibe un <strong>ACK</strong> y el maestro lo espera antes de enviar el siguiente.',
        'En la lectura, tras el <strong>repeated start</strong> con R/W = 1 es el esclavo quien envía, y el maestro cierra con <strong>NACK</strong> el último byte.']
    },
    spi: {
      nombre: 'SPI', ciclo: 20, svg: svgSpi, pinta: pintaSpi, texto: textoSpi,
      intro: 'Un maestro, dos esclavos y <strong>una línea CS para cada uno</strong>. Primero un intercambio con cada esclavo y después ' +
        'una <strong>lectura</strong> del esclavo 1: el CS elige al esclavo y los bytes se cruzan por MOSI y MISO a la vez.',
      notas: ['El maestro elige esclavo poniendo su <strong>CS a 0</strong> y genera el reloj: sin dirección ni ACK.',
        '<strong>Full-duplex:</strong> tras 8 flancos de SCLK, maestro y esclavo han intercambiado un byte.',
        'Para <strong>leer</strong>, el maestro tiene que enviar algo (un byte <strong>dummy</strong>) para generar el reloj; lo que llega a la vez por MISO es el dato.']
    }
  };

  MPI.componentes['protocolo-en-accion'] = function (el, cfg) {
    var k = (cfg && PROTOCOLOS[cfg.protocolo]) ? cfg.protocolo : 'uart';
    var P = PROTOCOLOS[k];
    // Opcional: cfg.cs renombra la línea de selección SPI (p. ej. "SS") y cfg.nombre el título (p. ej. "I²C")
    var cs = cfg && cfg.cs;
    function ren(s) { return cs ? s.replace(/\bCS(?=\d|\b)/g, cs) : s; }
    el.classList.add('mpi-comp-protocolos');
    el.innerHTML =
      '<div class="cp-panel cp-' + k + '">' +
        '<div class="cp-tit"><i class="cp-dot cp-c-' + k + '"></i> ' + ((cfg && cfg.nombre) || P.nombre) + ' en acción</div>' +
        '<p class="cp-intro">' + ren(P.intro) + '</p>' +
        '<div class="cp-controles">' +
          '<button type="button" class="cp-play">Pausar ⏸</button>' +
          '<button type="button" class="cp-reset">Reiniciar ↺</button>' +
          '<label>Velocidad <select class="cp-vel"><option value="0.5">lenta</option><option value="1" selected>normal</option></select></label>' +
          '<div class="cp-barra" aria-hidden="true"><i></i></div>' +
        '</div>' +
        '<div class="cp-lienzo">' + ren(P.svg()) + '</div>' +
        '<p class="cp-estado" aria-live="polite"></p>' +
        '<ul class="cp-notas"><li>' + ren(P.notas.join('</li><li>')) + '</li></ul>' +
      '</div>';

    var raiz = el.querySelector('.cp-panel');
    var estado = el.querySelector('.cp-estado');
    var barra = el.querySelector('.cp-barra i');
    var ultimo = '';
    function q(id) { return raiz.querySelector('[data-pk="' + id + '"]'); }

    function pintar(t) {
      P.pinta(q, t, raiz);
      var txt = ren(P.texto(t));
      if (txt !== ultimo) { estado.innerHTML = txt; ultimo = txt; }
      barra.style.width = (100 * t / P.ciclo).toFixed(1) + '%';
    }

    var reducido = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var t = reducido ? 4.0 : 0, vel = 1, pausado = reducido, ult = null;
    var btn = el.querySelector('.cp-play');
    function rotulo() { btn.textContent = pausado ? 'Reproducir ▶' : 'Pausar ⏸'; }
    rotulo();

    function frame(ts) {
      if (!el.isConnected) return;
      if (ult !== null && !pausado) {
        t = (t + Math.min(ts - ult, 100) / 1000 * vel) % P.ciclo;
        pintar(t);
      }
      ult = ts;
      requestAnimationFrame(frame);
    }

    btn.addEventListener('click', function () { pausado = !pausado; rotulo(); });
    el.querySelector('.cp-reset').addEventListener('click', function () { t = 0; pintar(t); });
    el.querySelector('.cp-vel').addEventListener('change', function (e) { vel = parseFloat(e.target.value); });

    pintar(t);
    requestAnimationFrame(frame);
  };
})();
