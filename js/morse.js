/* Morse: la luz de enfrente habla y, más adelante, la bombilla contesta.
   - Emisor: durante la sesión, con la persiana subida, la ventana de enfrente se apaga y parpadea un mensaje.
     Qué dice depende de la fase de «Enfrente» (Pistas.fase): primero 412, luego HOLA, al final GRACIAS.
   - Lector: al principio solo se puede mirar. Cuando enfrente dice HOLA, la bombilla sirve para contestar:
     encendida poco es un punto, encendida más es una raya; una pausa larga cierra la letra y otra más, el mensaje.
   Ambiente.e.morse vale null (la ventana va sola), 1 (encendida) o 0 (apagada). */
const Morse = (() => {
  const CODIGO = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.', 0: '-----' };
  const LETRA = Object.fromEntries(Object.entries(CODIGO).map(([k, v]) => [v, k]));
  const M = () => Casa.datos.marcas;
  const U = .32; // la unidad de tiempo, en segundos
  const aMorse = s => s.toUpperCase().split(' ').map(p => [...p].map(c => CODIGO[c] || '').join(' ')).join(' / ');
  const leer = m => m.split(' / ').map(p => p.split(' ').map(c => LETRA[c] || '?').join('')).join(' ');

  // [encendida, segundos]
  function pasos(s) {
    const l = [[0, 2.2]];
    s.toUpperCase().split(' ').forEach((p, i) => {
      if (i) l.push([0, U * 4]);
      [...p].forEach((c, j) => {
        if (j) l.push([0, U * 3]);
        [...(CODIGO[c] || '')].forEach((s, k) => { if (k) l.push([0, U]); l.push([1, s === '.' ? U : U * 3]); });
      });
    });
    l.push([0, 2]);
    return l;
  }
  let emision = null, espera = 60, lector = { letra: '', texto: '', on: null, off: null };

  function emitir(texto, forzado) { emision = { texto, l: pasos(texto), i: 0, t: 0, forzado, visto: true }; }
  function paso(dt) {
    const A = Ambiente.e, N = Juego.noche, sesion = A.sesion;
    // emitiendo
    if (emision) {
      const p = emision.l[emision.i];
      A.morse = p[0];
      if (A.persiana > .5) emision.visto = false;
      emision.t += dt;
      if (emision.t >= p[1]) { emision.t = 0; emision.i++; }
      if (emision.i >= emision.l.length) {
        const fin = emision; emision = null; A.morse = null;
        if (fin.visto) visto(fin.texto);
      }
    } else if (sesion && !Pistas.apagadaEnfrente() && A.enfrenteNoche !== 'off') {
      // un mensaje de vez en cuando, si se puede ver y la bombilla no deslumbra
      const f = Pistas.fase();
      if (f && f !== 'fin' && A.persiana < .5 && !A.bombilla && !Sis.suave) {
        espera -= dt * (Fechas.lunaLlena() || Fechas.abril11() ? 2 : 1);
        if (espera < 0) { espera = 70 + Math.random() * 70; emitir(f === '412' ? '412' : 'HOLA'); }
      }
    }
    if (!sesion) A.enfrenteNoche = null;
    // contestando con la bombilla: las pausas cierran letras y mensajes
    const ahora = performance.now() / 1000;
    if (lector.off !== null && !A.bombilla) {
      const pausa = ahora - lector.off;
      if (lector.letra && pausa > 1.2) { lector.texto += LETRA[lector.letra] || '?'; lector.cad = (lector.cad ? lector.cad + ' ' : '') + lector.letra; lector.letra = ''; }
      if (lector.texto && pausa > 3.2) { contestar(lector.texto, lector.cad); lector = { letra: '', texto: '', on: null, off: null }; }
    }
  }
  function visto(texto) {
    const l = M().morseVisto ||= [];
    if (!l.includes(texto)) { l.push(texto); Casa.guardar(); }
    if (texto === '412') Pistas.descubrir('morse412');
    if (texto === 'HOLA') { Pistas.descubrir('morse412'); Pistas.descubrir('morseHola'); }
  }
  // la bombilla: solo escucha cuando enfrente ya ha saludado
  const escuchando = () => Ambiente.e.sesion && Pistas.tiene('morseHola') && !Pistas.apagadaEnfrente();
  function bombilla(on) {
    if (!escuchando()) return;
    const ahora = performance.now() / 1000;
    if (on) lector.on = ahora;
    else if (lector.on !== null) { lector.letra += ahora - lector.on < .45 ? '.' : '-'; lector.off = ahora; lector.on = null; }
  }
  function contestar(texto, cad) {
    const l = M().morseEnviado ||= [];
    l.push(cad + '  =  ' + texto); if (l.length > 12) l.shift(); Casa.guardar();
    const A = Ambiente.e;
    if (texto === 'HOLA') {
      Pistas.descubrir('respuesta');
      setTimeout(() => emitir('EE', true), 1500);
      setTimeout(() => Telefono.sonar('muda'), 25000);
    } else if (texto === '412') setTimeout(() => emitir('412', true), 1500);
    else if (texto === 'ADA') { setTimeout(() => { A.enfrenteNoche = 'off'; Cuarto.decir('Se ha apagado. Del todo.'); }, 2500); }
    else Cuarto.decir('He mandado: ' + texto + '. Nadie contesta.');
  }
  return {
    paso, emitir, bombilla, aMorse, leer, CODIGO, escuchando,
    get emitiendo() { return !!emision; },
    get leyendo() { return lector.letra + (lector.texto ? ' (' + lector.texto + ')' : ''); },
  };
})();
