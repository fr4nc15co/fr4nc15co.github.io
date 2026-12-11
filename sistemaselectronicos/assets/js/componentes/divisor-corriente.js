/*
 * Componente "divisor-corriente": un divisor de corriente resistivo en vivo.
 * Dos resistencias R1 y R2 en PARALELO reciben la corriente total I.
 * Ambas comparten la misma tensión V = I · (R1 ∥ R2) y cada rama se lleva:
 *   I1 = I · R2 / (R1 + R2)   (por R1)
 *   I2 = I · R1 / (R1 + R2)   (por R2)
 * Mueve los sliders de I, R1 y R2: el esquema (grosor de los hilos), las barras
 * y las fórmulas se recalculan al instante. Hay un preset con el ejemplo del
 * reel «Find the current i» (6 Ω ∥ 3 Ω, I = 3,33 A → 1,11 A y 2,22 A).
 *
 * Uso: <div class="mpi-mount" data-componente="divisor-corriente" data-config='{}'></div>
 */
window.MPI = window.MPI || {};
MPI.componentes = MPI.componentes || {};

(function () {
  var I_MIN = 0.1, I_MAX = 10;   // A
  var R_MIN = 1, R_MAX = 100;    // ohm

  function coma(s) { return String(s).replace('.', ','); }

  // Redondeo a n decimales sin ceros sobrantes
  function num(x, dec) {
    var s = (Math.round(x * Math.pow(10, dec)) / Math.pow(10, dec)).toFixed(dec);
    if (dec > 0 && s.slice(-dec) === Array(dec + 1).join('0')) s = s.slice(0, -(dec + 1));
    return coma(s);
  }
  function fmtR(r) { return num(r, 1) + ' Ω'; }
  function fmtA(i) {
    if (i >= 1 || i === 0) return num(i, 2) + ' A';
    return num(i * 1000, 0) + ' mA';
  }
  function fmtV(v) { return num(v, 2) + ' V'; }

  MPI.componentes['divisor-corriente'] = function (el, cfg) {
    el.classList.add('mpi-divisor-corriente');

    // Estado inicial: I = 3 A, R1 = 6 Ω, R2 = 3 Ω → I1 = 1 A, I2 = 2 A
    var itot = 3, r1 = 6, r2 = 3;

    el.innerHTML =
      '<div class="mpi-sim-cab">Divisor de corriente en vivo</div>' +
      '<div class="dc-cuerpo">' +
        '<div class="dc-esquema">' +
          '<svg viewBox="0 0 260 230" class="dc-svg" aria-label="Esquema del divisor de corriente">' +
            // entrada de corriente I (izquierda)
            '<line x1="10" y1="120" x2="60" y2="120" stroke="var(--txt-2)" stroke-width="2"/>' +
            '<text x="35" y="110" font-size="10" fill="var(--verde)" text-anchor="middle" class="dc-itot-val"></text>' +
            // nodo A
            '<circle cx="60" cy="120" r="3.5" fill="var(--txt-2)"/>' +
            // rama 1 (arriba): hilos y R1
            '<line class="dc-w1" x1="60" y1="50" x2="60" y2="120" stroke="var(--txt-2)" stroke-width="2"/>' +
            '<line class="dc-w1" x1="60" y1="50" x2="100" y2="50" stroke="var(--acento-2)" stroke-width="2"/>' +
            '<rect class="dc-r1-box" x="100" y="41" width="60" height="18" rx="3" fill="var(--bg-3)" stroke="var(--acento-2)" stroke-width="2"/>' +
            '<text x="130" y="36" font-size="10" fill="var(--acento-2)" text-anchor="middle" class="dc-r1-val"></text>' +
            '<line class="dc-w1" x1="160" y1="50" x2="200" y2="50" stroke="var(--acento-2)" stroke-width="2"/>' +
            '<line class="dc-w1" x1="200" y1="50" x2="200" y2="120" stroke="var(--acento-2)" stroke-width="2"/>' +
            '<text x="130" y="76" font-size="10" fill="var(--acento-2)" text-anchor="middle" class="dc-i1-val"></text>' +
            // rama 2 (abajo): hilos y R2
            '<line class="dc-w2" x1="60" y1="190" x2="60" y2="120" stroke="var(--txt-2)" stroke-width="2"/>' +
            '<line class="dc-w2" x1="60" y1="190" x2="100" y2="190" stroke="var(--azul-cl)" stroke-width="2"/>' +
            '<rect class="dc-r2-box" x="100" y="181" width="60" height="18" rx="3" fill="var(--bg-3)" stroke="var(--azul-cl)" stroke-width="2"/>' +
            '<text x="130" y="216" font-size="10" fill="var(--azul-cl)" text-anchor="middle" class="dc-r2-val"></text>' +
            '<line class="dc-w2" x1="160" y1="190" x2="200" y2="190" stroke="var(--azul-cl)" stroke-width="2"/>' +
            '<line class="dc-w2" x1="200" y1="190" x2="200" y2="120" stroke="var(--azul-cl)" stroke-width="2"/>' +
            '<text x="130" y="164" font-size="10" fill="var(--azul-cl)" text-anchor="middle" class="dc-i2-val"></text>' +
            // nodo B y salida
            '<circle cx="200" cy="120" r="3.5" fill="var(--txt-2)"/>' +
            '<line x1="200" y1="120" x2="250" y2="120" stroke="var(--txt-2)" stroke-width="2"/>' +
            '<text x="225" y="108" font-size="10" fill="var(--amarillo)" text-anchor="middle" class="dc-v-val"></text>' +
          '</svg>' +
        '</div>' +
        '<div class="dc-panel">' +
          '<div class="dc-ctrl">' +
            '<label class="dc-lab">I<sub>total</sub> = <strong class="dc-i-lab"></strong></label>' +
            '<input type="range" class="dc-itot" min="0.1" max="10" step="0.01" value="3">' +
          '</div>' +
          '<div class="dc-ctrl">' +
            '<label class="dc-lab"><span class="dc-c1">R<sub>1</sub></span> = <strong class="dc-r1-lab"></strong></label>' +
            '<input type="range" class="dc-r1" min="1" max="100" step="0.5" value="6">' +
          '</div>' +
          '<div class="dc-ctrl">' +
            '<label class="dc-lab"><span class="dc-c2">R<sub>2</sub></span> = <strong class="dc-r2-lab"></strong></label>' +
            '<input type="range" class="dc-r2" min="1" max="100" step="0.5" value="3">' +
          '</div>' +
          '<div class="dc-botones">' +
            '<button type="button" class="dc-preset">Ejemplo del reel (6 Ω ∥ 3 Ω, I = 3,33 A)</button>' +
            '<button type="button" class="dc-reset">Reiniciar &#8634;</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      // fórmula con valores sustituidos
      '<div class="dc-formula"></div>' +
      // reparto de la corriente: barras proporcionales
      '<div class="dc-barras">' +
        '<div class="dc-barra"><span class="dc-barra-tit dc-c1">Por R<sub>1</sub></span>' +
          '<div class="dc-barra-pista"><div class="dc-barra-fill dc-fill1"></div></div>' +
          '<strong class="dc-barra-val dc-out-i1"></strong></div>' +
        '<div class="dc-barra"><span class="dc-barra-tit dc-c2">Por R<sub>2</sub></span>' +
          '<div class="dc-barra-pista"><div class="dc-barra-fill dc-fill2"></div></div>' +
          '<strong class="dc-barra-val dc-out-i2"></strong></div>' +
      '</div>' +
      // tarjetas de resultado
      '<div class="dc-resultados">' +
        '<div class="dc-res dc-res-i1"><span class="dc-res-tit">I<sub>1</sub> por R<sub>1</sub></span><strong class="dc-out-i1b"></strong></div>' +
        '<div class="dc-res dc-res-i2"><span class="dc-res-tit">I<sub>2</sub> por R<sub>2</sub></span><strong class="dc-out-i2b"></strong></div>' +
        '<div class="dc-res dc-res-v"><span class="dc-res-tit">V común</span><strong class="dc-out-v"></strong></div>' +
      '</div>' +
      '<div class="dc-nota nota"></div>' +
      '<pre class="dc-codigo"><code class="lang-python"></code></pre>';

    var slI = el.querySelector('.dc-itot');
    var slR1 = el.querySelector('.dc-r1');
    var slR2 = el.querySelector('.dc-r2');

    function pintar() {
      var suma = r1 + r2;
      var req = r1 * r2 / suma;          // R1 ∥ R2
      var v = itot * req;                // tensión común
      var i1 = itot * r2 / suma;         // por R1
      var i2 = itot * r1 / suma;         // por R2
      var f1 = i1 / itot, f2 = i2 / itot;

      // etiquetas de los sliders
      el.querySelector('.dc-i-lab').textContent = fmtA(itot);
      el.querySelector('.dc-r1-lab').textContent = fmtR(r1);
      el.querySelector('.dc-r2-lab').textContent = fmtR(r2);

      // textos del esquema
      el.querySelector('.dc-itot-val').textContent = 'I=' + fmtA(itot);
      el.querySelector('.dc-r1-val').textContent = fmtR(r1);
      el.querySelector('.dc-r2-val').textContent = fmtR(r2);
      el.querySelector('.dc-i1-val').textContent = 'I₁ = ' + fmtA(i1);
      el.querySelector('.dc-i2-val').textContent = 'I₂ = ' + fmtA(i2);
      el.querySelector('.dc-v-val').textContent = 'V = ' + fmtV(v);

      // grosor de los hilos proporcional a la corriente de cada rama
      var w1 = (1.5 + 5 * f1).toFixed(2), w2 = (1.5 + 5 * f2).toFixed(2);
      el.querySelectorAll('.dc-w1').forEach(function (l) { l.setAttribute('stroke-width', w1); });
      el.querySelectorAll('.dc-w2').forEach(function (l) { l.setAttribute('stroke-width', w2); });

      // barras de reparto
      el.querySelector('.dc-fill1').style.transform = 'scaleX(' + f1.toFixed(4) + ')';
      el.querySelector('.dc-fill2').style.transform = 'scaleX(' + f2.toFixed(4) + ')';
      el.querySelector('.dc-out-i1').textContent = fmtA(i1);
      el.querySelector('.dc-out-i2').textContent = fmtA(i2);

      // fórmula con valores sustituidos
      el.querySelector('.dc-formula').innerHTML =
        '<span class="dc-fmla">I<sub>1</sub> = I &#8901; ' +
        '<span class="dc-frac"><span class="dc-num">R<sub>2</sub></span>' +
        '<span class="dc-den">R<sub>1</sub> + R<sub>2</sub></span></span></span>' +
        '<span class="dc-fmla-num">= ' + fmtA(itot) + ' &#8901; ' +
        '<span class="dc-frac"><span class="dc-num">' + fmtR(r2) + '</span>' +
        '<span class="dc-den">' + fmtR(r1) + ' + ' + fmtR(r2) + '</span></span>' +
        ' = <strong>' + fmtA(i1) + '</strong></span>';

      // tarjetas de resultado
      el.querySelector('.dc-out-i1b').textContent = fmtA(i1);
      el.querySelector('.dc-out-i2b').textContent = fmtA(i2);
      el.querySelector('.dc-out-v').textContent = fmtV(v);

      // nota pedagógica
      el.querySelector('.dc-nota').innerHTML =
        'Las dos ramas comparten la misma tensión <strong>V = I &#8901; (R<sub>1</sub>&#8741;R<sub>2</sub>) = ' + fmtV(v) +
        '</strong>, así que cada corriente es <em>V/R</em>: <em>I</em><sub>1</sub>=' + fmtV(v) + '/' + fmtR(r1) +
        ' = ' + fmtA(i1) + ' e <em>I</em><sub>2</sub>=' + fmtV(v) + '/' + fmtR(r2) + ' = ' + fmtA(i2) +
        '. La corriente se reparte <strong>al revés que la resistencia</strong>: por la rama más baja circula más corriente. ' +
        'Comprobación (LKC): I<sub>1</sub> + I<sub>2</sub> = ' + fmtA(i1 + i2) + ' = I.';

      // código Python equivalente
      el.querySelector('.dc-codigo code').textContent =
        'I   = ' + num(itot, 2) + '        # A\n' +
        'R1  = ' + num(r1, 1) + '        # ohm\n' +
        'R2  = ' + num(r2, 1) + '        # ohm\n' +
        '\n' +
        'I1 = I * R2 / (R1 + R2)   # = ' + num(i1, 3) + ' A\n' +
        'I2 = I * R1 / (R1 + R2)   # = ' + num(i2, 3) + ' A';

      if (MPI.resaltarTodo) MPI.resaltarTodo(el);
    }

    function sincronizaSliders() {
      slI.value = itot;
      slR1.value = r1;
      slR2.value = r2;
    }

    slI.addEventListener('input', function () { itot = parseFloat(slI.value); pintar(); });
    slR1.addEventListener('input', function () { r1 = parseFloat(slR1.value); pintar(); });
    slR2.addEventListener('input', function () { r2 = parseFloat(slR2.value); pintar(); });

    // Preset: el ejemplo del reel. I = 10/3 A (≈3,33 A): V = 6,67 V, 1,11 A por 6 Ω y 2,22 A por 3 Ω.
    el.querySelector('.dc-preset').addEventListener('click', function () {
      itot = 10 / 3; r1 = 6; r2 = 3;
      sincronizaSliders();
      pintar();
    });

    el.querySelector('.dc-reset').addEventListener('click', function () {
      itot = 3; r1 = 6; r2 = 3;
      sincronizaSliders();
      pintar();
    });

    sincronizaSliders();
    pintar();
  };
})();
