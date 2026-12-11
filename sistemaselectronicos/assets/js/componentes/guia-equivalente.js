/*
 * Componentes "guia-thevenin" y "guia-norton": guías paso a paso para calcular
 * el dipolo equivalente de un circuito resistivo visto desde los terminales A y B.
 *
 * Dos circuitos de ejemplo (se cambian con los botones):
 *   v: fuente de tensión V_s = 12 V, R1 = 2 kΩ en serie, R2 = 4 kΩ en paralelo con B.
 *   i: fuente de corriente I_s = 6 mA en paralelo con R1, y R2 = 2 kΩ en serie hacia A.
 * El último paso comprueba el resultado con una carga R_C ajustable.
 *
 * Uso:
 *   <div class="mpi-mount" data-componente="guia-thevenin" data-config='{}'></div>
 *   <div class="mpi-mount" data-componente="guia-norton" data-config='{}'></div>
 */
window.MPI = window.MPI || {};
MPI.componentes = MPI.componentes || {};

(function () {

  // ---------- formato (coma decimal, unidades) ----------
  function num(x, dec) {
    var f = Math.pow(10, dec);
    var s = (Math.round(x * f) / f).toFixed(dec);
    if (dec > 0) s = s.replace(/\.?0+$/, '');
    return s.replace('.', ',');
  }
  function fmtR(r) { return r >= 1000 ? num(r / 1000, 2) + ' kΩ' : num(r, 0) + ' Ω'; }
  function fmtV(v) { return num(v, 2) + ' V'; }
  function fmtA(a) { return a >= 0.001 ? num(a * 1000, 2) + ' mA' : num(a * 1e6, 0) + ' µA'; }

  // ---------- circuitos de ejemplo ----------
  function preset(key) {
    var p;
    if (key === 'v') {
      p = { key: 'v', nombre: 'Fuente de tensión', Vs: 12, R1: 2000, R2: 4000 };
      p.vth = p.Vs * p.R2 / (p.R1 + p.R2);       // divisor de tensión
      p.rth = p.R1 * p.R2 / (p.R1 + p.R2);       // R1 ∥ R2 (fuente pasivada = cable)
      p.isc = p.Vs / p.R1;                       // R2 cortocircuitada
    } else {
      p = { key: 'i', nombre: 'Fuente de corriente', Is: 0.006, R1: 2000, R2: 2000 };
      p.vth = p.Is * p.R1;                       // sin salida por R2 → todo por R1
      p.rth = p.R1 + p.R2;                       // R1 y R2 en serie (fuente abierta)
      p.isc = p.Is * p.R1 / (p.R1 + p.R2);       // Is se reparte; la rama de R2 cruza el cortocircuito
    }
    return p;
  }

  // Texto de subíndice para SVG (tspan)
  function sv(base, sub, rest) {
    return base + '<tspan dy="3" font-size="8">' + sub + '</tspan>' +
           (rest ? '<tspan dy="-3">' + rest + '</tspan>' : '');
  }

  // ---------- esquema principal ----------
  // v: vista del paso {carga, fuente:'normal'|'pasiva', cc, etiq}
  function svgCircuito(p, v, rc) {
    var s = '';
    var stroke = 'var(--txt-2)';
    var w = ' stroke-width="2" fill="none"';

    // Hilos comunes
    s += '<line x1="40" y1="150" x2="250" y2="150" stroke="' + stroke + '"' + w + '/>';

    if (p.key === 'v') {
      s += '<line x1="40" y1="30" x2="110" y2="30" stroke="' + stroke + '"' + w + '/>';
      s += '<rect x="110" y="21" width="60" height="18" rx="3" fill="var(--bg-3)" stroke="var(--acento-2)" stroke-width="2"/>';
      s += '<text x="140" y="14" font-size="10" fill="var(--acento-2)" text-anchor="middle">' + sv('R', '1', ' = ' + fmtR(p.R1)) + '</text>';
      s += '<line x1="170" y1="30" x2="250" y2="30" stroke="' + stroke + '"' + w + '/>';
      s += '<line x1="200" y1="30" x2="200" y2="60" stroke="' + stroke + '"' + w + '/>';
      s += '<rect x="191" y="60" width="18" height="40" rx="3" fill="var(--bg-3)" stroke="var(--azul-cl)" stroke-width="2"/>';
      s += '<line x1="200" y1="100" x2="200" y2="150" stroke="' + stroke + '"' + w + '/>';
      s += '<text x="216" y="84" font-size="10" fill="var(--azul-cl)">' + sv('R', '2', ' = ' + fmtR(p.R2)) + '</text>';
      s += '<circle cx="200" cy="30" r="3" fill="' + stroke + '"/>';
      s += '<circle cx="200" cy="150" r="3" fill="' + stroke + '"/>';
      if (v.fuente === 'normal') {
        s += '<line x1="40" y1="30" x2="40" y2="74" stroke="' + stroke + '"' + w + '/>';
        s += '<line x1="40" y1="106" x2="40" y2="150" stroke="' + stroke + '"' + w + '/>';
        s += '<circle cx="40" cy="90" r="16" fill="var(--bg-2)" stroke="var(--amarillo)" stroke-width="2"/>';
        s += '<text x="20" y="94" font-size="10" fill="var(--amarillo)" text-anchor="end">' + sv('V', 's', ' = ' + fmtV(p.Vs)) + '</text>';
      } else {
        // fuente pasivada: cable
        s += '<line x1="40" y1="30" x2="40" y2="150" stroke="var(--amarillo)" stroke-width="3"/>';
        s += '<text x="52" y="94" font-size="10" fill="var(--amarillo)">cable</text>';
      }
    } else {
      s += '<line x1="40" y1="30" x2="110" y2="30" stroke="' + stroke + '"' + w + '/>';
      s += '<line x1="40" y1="30" x2="40" y2="74" stroke="' + stroke + '"' + w + '/>';
      s += '<line x1="40" y1="106" x2="40" y2="150" stroke="' + stroke + '"' + w + '/>';
      if (v.fuente === 'normal') {
        s += '<circle cx="40" cy="90" r="16" fill="var(--bg-2)" stroke="var(--amarillo)" stroke-width="2"/>';
        s += '<line x1="40" y1="98" x2="40" y2="82" stroke="var(--amarillo)" stroke-width="2"/>';
        s += '<polygon points="36,84 40,78 44,84" fill="var(--amarillo)"/>';
        s += '<text x="20" y="94" font-size="10" fill="var(--amarillo)" text-anchor="end">' + sv('I', 's', ' = ' + fmtA(p.Is)) + '</text>';
      } else {
        // fuente pasivada: circuito abierto (hueco)
        s += '<text x="52" y="94" font-size="10" fill="var(--rojo)">abierta</text>';
      }
      // R1 vertical (X → B), R2 horizontal (X → A)
      s += '<line x1="110" y1="30" x2="110" y2="60" stroke="' + stroke + '"' + w + '/>';
      s += '<rect x="101" y="60" width="18" height="40" rx="3" fill="var(--bg-3)" stroke="var(--acento-2)" stroke-width="2"/>';
      s += '<line x1="110" y1="100" x2="110" y2="150" stroke="' + stroke + '"' + w + '/>';
      s += '<text x="126" y="84" font-size="10" fill="var(--acento-2)">' + sv('R', '1', ' = ' + fmtR(p.R1)) + '</text>';
      s += '<rect x="160" y="21" width="40" height="18" rx="3" fill="var(--bg-3)" stroke="var(--azul-cl)" stroke-width="2"/>';
      s += '<line x1="200" y1="30" x2="250" y2="30" stroke="' + stroke + '"' + w + '/>';
      s += '<line x1="110" y1="30" x2="160" y2="30" stroke="' + stroke + '"' + w + '/>';
      s += '<text x="180" y="14" font-size="10" fill="var(--azul-cl)" text-anchor="middle">' + sv('R', '2', ' = ' + fmtR(p.R2)) + '</text>';
      s += '<circle cx="110" cy="30" r="3" fill="' + stroke + '"/>';
      s += '<circle cx="110" cy="150" r="3" fill="' + stroke + '"/>';
    }

    // Terminales A y B
    s += '<circle cx="250" cy="30" r="3.5" fill="var(--verde)"/>';
    s += '<circle cx="250" cy="150" r="3.5" fill="var(--verde)"/>';
    s += '<text x="258" y="24" font-size="11" fill="var(--verde)" font-weight="700">A</text>';
    s += '<text x="258" y="158" font-size="11" fill="var(--verde)" font-weight="700">B</text>';

    // Carga R_C
    if (v.carga) {
      s += '<path d="M250 30 H290 V75 M290 115 V150 H250" stroke="' + stroke + '"' + w + '/>';
      s += '<rect x="280" y="75" width="20" height="40" rx="3" fill="var(--bg-3)" stroke="var(--verde)" stroke-width="2"/>';
      s += '<text class="gp-rc-lab" x="306" y="98" font-size="10" fill="var(--verde)">' + sv('R', 'C', ' = ' + fmtR(rc)) + '</text>';
    }

    // Cortocircuito A–B
    if (v.cc) {
      s += '<path d="M250 30 H268 V150 H250" stroke="var(--amarillo)" stroke-width="3" fill="none"/>';
    }

    // Etiqueta del resultado del paso
    if (v.etiq) {
      s += '<text x="282" y="96" font-size="11" fill="var(--amarillo)" font-weight="700">' + v.etiq + '</text>';
    }

    return '<svg viewBox="0 0 420 180" class="gp-svg" role="img" aria-label="Circuito de ejemplo"><g transform="translate(40 0)">' + s + '</g></svg>';
  }

  // ---------- dipolo equivalente ----------
  function svgDipolo(met, p) {
    var stroke = 'var(--txt-2)';
    var w = ' stroke-width="2" fill="none"';
    var s = '';
    if (met === 'thev') {
      s += '<line x1="50" y1="20" x2="80" y2="20" stroke="' + stroke + '"' + w + '/>';
      s += '<rect x="80" y="11" width="50" height="18" rx="3" fill="var(--bg-3)" stroke="var(--acento-2)" stroke-width="2"/>';
      s += '<line x1="130" y1="20" x2="180" y2="20" stroke="' + stroke + '"' + w + '/>';
      s += '<line x1="50" y1="100" x2="180" y2="100" stroke="' + stroke + '"' + w + '/>';
      s += '<line x1="50" y1="20" x2="50" y2="46" stroke="' + stroke + '"' + w + '/>';
      s += '<line x1="50" y1="74" x2="50" y2="100" stroke="' + stroke + '"' + w + '/>';
      s += '<circle cx="50" cy="60" r="14" fill="var(--bg-2)" stroke="var(--amarillo)" stroke-width="2"/>';
      s += '<text x="22" y="64" font-size="10" fill="var(--amarillo)" text-anchor="end">' + sv('V', 'th', ' = ' + fmtV(p.vth)) + '</text>';
      s += '<text x="105" y="46" font-size="10" fill="var(--acento-2)" text-anchor="middle">' + sv('R', 'th', ' = ' + fmtR(p.rth)) + '</text>';
    } else {
      s += '<line x1="50" y1="20" x2="180" y2="20" stroke="' + stroke + '"' + w + '/>';
      s += '<line x1="50" y1="100" x2="180" y2="100" stroke="' + stroke + '"' + w + '/>';
      s += '<line x1="50" y1="20" x2="50" y2="46" stroke="' + stroke + '"' + w + '/>';
      s += '<line x1="50" y1="74" x2="50" y2="100" stroke="' + stroke + '"' + w + '/>';
      s += '<circle cx="50" cy="60" r="14" fill="var(--bg-2)" stroke="var(--amarillo)" stroke-width="2"/>';
      s += '<line x1="50" y1="68" x2="50" y2="52" stroke="var(--amarillo)" stroke-width="2"/>';
      s += '<polygon points="46,54 50,48 54,54" fill="var(--amarillo)"/>';
      s += '<text x="22" y="64" font-size="10" fill="var(--amarillo)" text-anchor="end">' + sv('I', 'N', ' = ' + fmtA(p.isc)) + '</text>';
      s += '<line x1="120" y1="20" x2="120" y2="40" stroke="' + stroke + '"' + w + '/>';
      s += '<rect x="111" y="40" width="18" height="40" rx="3" fill="var(--bg-3)" stroke="var(--acento-2)" stroke-width="2"/>';
      s += '<line x1="120" y1="80" x2="120" y2="100" stroke="' + stroke + '"' + w + '/>';
      s += '<text x="138" y="64" font-size="10" fill="var(--acento-2)">' + sv('R', 'N', ' = ' + fmtR(p.rth)) + '</text>';
    }
    s += '<circle cx="180" cy="20" r="3.5" fill="var(--verde)"/>';
    s += '<circle cx="180" cy="100" r="3.5" fill="var(--verde)"/>';
    s += '<text x="188" y="24" font-size="11" fill="var(--verde)" font-weight="700">A</text>';
    s += '<text x="188" y="104" font-size="11" fill="var(--verde)" font-weight="700">B</text>';
    return '<svg viewBox="0 0 210 120" class="gp-svg-dip" role="img" aria-label="Dipolo equivalente">' + s + '</svg>';
  }

  // ---------- pasos de la guía ----------
  function pasos(met, p) {
    var esV = p.key === 'v';
    var eq = met === 'thev' ? 'th' : 'N';   // subíndice de la resistencia del dipolo
    var S = [];

    S.push({
      t: 'Identifica los terminales A y B',
      x: 'A y B son los dos puntos donde conectarías la carga R<sub>C</sub>. Todo lo demás del circuito es la «caja» que queremos sustituir por un dipolo equivalente.',
      v: { carga: true, fuente: 'normal', cc: false, etiq: null },
      c: ''
    });

    S.push({
      t: 'Desconecta la carga',
      x: 'Quita R<sub>C</sub> de los terminales: la caja queda con A y B al aire. Quita solo la carga; ninguna resistencia interna se toca.',
      v: { carga: false, fuente: 'normal', cc: false, etiq: null },
      c: ''
    });

    if (met === 'thev') {
      S.push({
        t: 'Calcula V<sub>th</sub> (tensión en circuito abierto)',
        x: esV
          ? 'Con A y B al aire, R<sub>1</sub> y R<sub>2</sub> quedan en serie con la fuente: el divisor de tensión da la tensión en A respecto a B.'
          : 'Con A y B al aire, R<sub>2</sub> no tiene salida y no circula corriente por ella: toda la I<sub>s</sub> pasa por R<sub>1</sub>.',
        v: { carga: false, fuente: 'normal', cc: false, etiq: sv('V', 'th', ' = ' + fmtV(p.vth)) },
        c: esV
          ? 'V<sub>th</sub> = V<sub>s</sub> · R<sub>2</sub> / (R<sub>1</sub> + R<sub>2</sub>) = 12 V · 4 kΩ / 6 kΩ = <strong>' + fmtV(p.vth) + '</strong>'
          : 'V<sub>th</sub> = I<sub>s</sub> · R<sub>1</sub> = 6 mA · 2 kΩ = <strong>' + fmtV(p.vth) + '</strong>'
      });
    } else {
      S.push({
        t: 'Calcula I<sub>N</sub> (corriente en cortocircuito)',
        x: esV
          ? 'Con A y B en cortocircuito, R<sub>2</sub> queda en paralelo con un cable: toda la corriente pasa por R<sub>1</sub> y por el cable.'
          : 'Con A y B en cortocircuito, la I<sub>s</sub> se reparte entre R<sub>1</sub> y R<sub>2</sub> en paralelo. La parte que va por R<sub>2</sub> es la que cruza el cortocircuito.',
        v: { carga: false, fuente: 'normal', cc: true, etiq: sv('I', 'N', ' = ' + fmtA(p.isc)) },
        c: esV
          ? 'I<sub>N</sub> = V<sub>s</sub> / R<sub>1</sub> = 12 V / 2 kΩ = <strong>' + fmtA(p.isc) + '</strong>'
          : 'I<sub>N</sub> = I<sub>s</sub> · R<sub>1</sub> / (R<sub>1</sub> + R<sub>2</sub>) = 6 mA · 2 kΩ / 4 kΩ = <strong>' + fmtA(p.isc) + '</strong>'
      });
    }

    S.push({
      t: 'Pasiva las fuentes independientes',
      x: esV
        ? 'Una fuente de tensión ideal pasivada es un <strong>cortocircuito</strong> (0 V entre sus bornes): se sustituye por un cable.'
        : 'Una fuente de corriente ideal pasivada es un <strong>circuito abierto</strong> (0 A): se quita y el hueco queda abierto.',
      v: { carga: false, fuente: 'pasiva', cc: false, etiq: null },
      c: ''
    });

    S.push({
      t: met === 'thev' ? 'Calcula R<sub>th</sub> (resistencia vista desde A y B)' : 'Calcula R<sub>N</sub> (igual que R<sub>th</sub>)',
      x: (esV
        ? 'Con la fuente de tensión en cortocircuito, R<sub>1</sub> y R<sub>2</sub> quedan en <strong>paralelo</strong> entre A y B.'
        : 'Con la fuente de corriente en circuito abierto, R<sub>1</sub> y R<sub>2</sub> quedan en <strong>serie</strong> entre A y B.') +
        (met === 'norton' ? ' En Norton es la misma resistencia que en Thévenin.' : ''),
      v: { carga: false, fuente: 'pasiva', cc: false, etiq: met === 'thev' ? sv('R', 'th', ' = ' + fmtR(p.rth)) : sv('R', 'N', ' = ' + fmtR(p.rth)) },
      c: (esV
        ? 'R<sub>' + eq + '</sub> = R<sub>1</sub> ∥ R<sub>2</sub> = (2 kΩ · 4 kΩ) / 6 kΩ = <strong>' + fmtR(p.rth) + '</strong>'
        : 'R<sub>' + eq + '</sub> = R<sub>1</sub> + R<sub>2</sub> = 2 kΩ + 2 kΩ = <strong>' + fmtR(p.rth) + '</strong>')
    });

    if (met === 'thev') {
      S.push({
        t: 'Dibuja el dipolo equivalente de Thévenin',
        x: 'Una fuente V<sub>th</sub> en <strong>serie</strong> con R<sub>th</sub>, entre A y B. Visto desde A y B se comporta igual que la caja original.',
        v: { carga: false, fuente: 'normal', cc: false, etiq: null },
        dipolo: true,
        c: 'V<sub>th</sub> = <strong>' + fmtV(p.vth) + '</strong> &nbsp;·&nbsp; R<sub>th</sub> = <strong>' + fmtR(p.rth) + '</strong>'
      });
    } else {
      S.push({
        t: 'Dibuja el dipolo equivalente de Norton',
        x: 'Una fuente I<sub>N</sub> en <strong>paralelo</strong> con R<sub>N</sub>, entre A y B. Visto desde A y B se comporta igual que la caja original.',
        v: { carga: false, fuente: 'normal', cc: false, etiq: null },
        dipolo: true,
        c: 'I<sub>N</sub> = <strong>' + fmtA(p.isc) + '</strong> &nbsp;·&nbsp; R<sub>N</sub> = <strong>' + fmtR(p.rth) + '</strong>'
      });
    }

    S.push({
      t: 'Comprueba con una carga',
      x: met === 'thev'
        ? 'Vuelve a conectar R<sub>C</sub>. Mueve el deslizador y compara la carga con el dipolo: la tensión en R<sub>C</sub> sale del divisor entre R<sub>th</sub> y R<sub>C</sub>.'
        : 'Vuelve a conectar R<sub>C</sub>. Como control: V<sub>th</sub> = I<sub>N</sub> · R<sub>N</sub> = ' + fmtV(p.isc * p.rth) + '. Mueve el deslizador para ver la carga.',
      v: { carga: true, fuente: 'normal', cc: false, etiq: null },
      check: true,
      c: met === 'thev'
        ? 'V<sub>C</sub> = V<sub>th</sub> · R<sub>C</sub> / (R<sub>th</sub> + R<sub>C</sub>)'
        : 'I<sub>C</sub> = I<sub>N</sub> · R<sub>N</sub> / (R<sub>N</sub> + R<sub>C</sub>)'
    });

    return S;
  }

  // ---------- componente ----------
  function crearGuia(met) {
    var TITULO = met === 'thev' ? 'Guía paso a paso: equivalente de Thévenin' : 'Guía paso a paso: equivalente de Norton';

    return function (el) {
      el.classList.add('mpi-guia-paso');
      var clave = 'v', paso = 0, rc = 2000;

      el.innerHTML =
        '<div class="mpi-sim-cab">' + TITULO + '</div>' +
        '<div class="gp-presets">' +
          '<button type="button" class="gp-preset" data-p="v">Fuente de tensión</button>' +
          '<button type="button" class="gp-preset" data-p="i">Fuente de corriente</button>' +
        '</div>' +
        '<div class="gp-dots"></div>' +
        '<div class="gp-cuerpo">' +
          '<div class="gp-esq"></div>' +
          '<div class="gp-txt">' +
            '<h4 class="gp-tit"></h4>' +
            '<p class="gp-x"></p>' +
            '<div class="gp-calc"></div>' +
            '<div class="gp-extra"></div>' +
          '</div>' +
        '</div>' +
        '<div class="gp-nav">' +
          '<button type="button" class="gp-prev">← Anterior</button>' +
          '<span class="gp-n"></span>' +
          '<button type="button" class="gp-next">Siguiente →</button>' +
        '</div>';

      function p() { return preset(clave); }

      function render() {
        var P = p();
        var S = pasos(met, P);
        if (paso < 0) paso = 0;
        if (paso > S.length - 1) paso = S.length - 1;
        var s = S[paso];

        el.querySelectorAll('.gp-preset').forEach(function (b) {
          b.classList.toggle('on', b.getAttribute('data-p') === clave);
          b.setAttribute('aria-pressed', b.getAttribute('data-p') === clave ? 'true' : 'false');
        });

        el.querySelector('.gp-dots').innerHTML = S.map(function (_, k) {
          return '<button type="button" class="gp-dot' + (k === paso ? ' on' : (k < paso ? ' done' : '')) +
                 '" data-k="' + k + '" aria-label="Paso ' + (k + 1) + '">' + (k + 1) + '</button>';
        }).join('');

        el.querySelector('.gp-esq').innerHTML = svgCircuito(P, s.v, rc);
        el.querySelector('.gp-tit').innerHTML = (paso + 1) + '. ' + s.t;
        el.querySelector('.gp-x').innerHTML = s.x;
        el.querySelector('.gp-calc').innerHTML = s.c ? '<div class="gp-fmla">' + s.c + '</div>' : '';

        var extra = '';
        if (s.dipolo) extra = svgDipolo(met, P);
        if (s.check) {
          extra = '<div class="gp-ctrl">' +
                    '<label class="gp-lab">R<sub>C</sub> = <strong class="gp-rc-v">' + fmtR(rc) + '</strong></label>' +
                    '<input type="range" class="gp-rc" min="100" max="10000" step="100" value="' + rc + '">' +
                  '</div>' +
                  '<div class="gp-res"></div>';
        }
        el.querySelector('.gp-extra').innerHTML = extra;
        if (s.check) actualizarCarga();

        el.querySelector('.gp-prev').disabled = paso === 0;
        el.querySelector('.gp-next').disabled = paso === S.length - 1;
        el.querySelector('.gp-n').textContent = 'Paso ' + (paso + 1) + ' de ' + S.length;
      }

      // Resultados de la carga (sin re-pintar todo, para no romper el deslizador)
      function actualizarCarga() {
        var P = p();
        var res = el.querySelector('.gp-res');
        var lab = el.querySelector('.gp-rc-lab');
        var rv = el.querySelector('.gp-rc-v');
        if (rv) rv.textContent = fmtR(rc);
        if (lab) lab.innerHTML = sv('R', 'C', ' = ' + fmtR(rc));
        if (!res) return;
        var vc, ic;
        if (met === 'thev') {
          ic = P.vth / (P.rth + rc);
          vc = ic * rc;
          res.innerHTML = '<div class="gp-fmla">V<sub>C</sub> = <strong>' + fmtV(vc) + '</strong> &nbsp;·&nbsp; I<sub>C</sub> = <strong>' + fmtA(ic) + '</strong></div>';
        } else {
          ic = P.isc * P.rth / (P.rth + rc);
          vc = ic * rc;
          res.innerHTML = '<div class="gp-fmla">I<sub>C</sub> = <strong>' + fmtA(ic) + '</strong> &nbsp;·&nbsp; V<sub>C</sub> = <strong>' + fmtV(vc) + '</strong></div>';
        }
      }

      el.addEventListener('click', function (e) {
        var t = e.target.closest('button');
        if (!t || !el.contains(t)) return;
        if (t.classList.contains('gp-preset')) { clave = t.getAttribute('data-p'); render(); return; }
        if (t.classList.contains('gp-dot')) { paso = parseInt(t.getAttribute('data-k'), 10); render(); return; }
        if (t.classList.contains('gp-prev')) { paso--; render(); return; }
        if (t.classList.contains('gp-next')) { paso++; render(); return; }
      });

      el.addEventListener('input', function (e) {
        if (e.target.classList && e.target.classList.contains('gp-rc')) {
          rc = parseInt(e.target.value, 10);
          actualizarCarga();
        }
      });

      render();
    };
  }

  MPI.componentes['guia-thevenin'] = crearGuia('thev');
  MPI.componentes['guia-norton'] = crearGuia('norton');
})();
