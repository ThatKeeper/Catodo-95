/* El cuarto: la hora que se ve por la ventana, la luz, la bruma, el tiempo que hace y los sonidos de fuera.
   - Fuera de la sesión manda la hora real del ordenador del jugador. Durante la sesión 412 manda el reloj
     de la noche (02:11-06:00): cada acción que gasta minutos también hace avanzar el cielo.
   - Cuando la hora salta (empieza la noche, amanece), el cielo no cambia de golpe: corre hacia delante.
   - Lo raro solo pasa de noche y casi nunca. Nada de esto toca las reglas del juego.
   Escena (dibujo), CRT (luz en el shader) y Cuarto (lo que se toca) leen Ambiente.e */
const Ambiente = (() => {
  const guardado = Almacen.leer('cuarto', {});
  const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255);
  const mezcla = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const suave = () => typeof Sis !== 'undefined' && Sis.suave;

  /* Claves del día: [minuto, cielo arriba, cielo abajo, luz del cuarto, bruma, sol] */
  const DIA = [
    [0, '#03060f', '#0b1428', [.05, .06, .13], .6, 0],
    [240, '#04081a', '#101a34', [.05, .06, .13], .68, 0],
    [330, '#0c1434', '#3a3658', [.10, .10, .19], .78, .04],
    [375, '#284080', '#e0845c', [.40, .34, .38], .78, .3],
    [450, '#5a94d4', '#f4cc98', [.70, .66, .60], .5, .7],
    [600, '#4a8ee0', '#b4daf4', [.88, .88, .86], .16, 1],
    [960, '#4a8ee0', '#c4def0', [.90, .88, .84], .14, 1],
    [1110, '#5a78c0', '#f0b878', [.78, .64, .54], .26, .75],
    [1200, '#2c2c64', '#e06848', [.44, .33, .37], .36, .32],
    [1260, '#0c1030', '#2c2850', [.12, .12, .22], .5, .04],
    [1380, '#050a1a', '#0e162e', [.06, .07, .15], .56, 0],
    [1440, '#03060f', '#0b1428', [.05, .06, .13], .6, 0],
  ].map(([m, a, b, l, br, s]) => ({ m, a: hex(a), b: hex(b), l, br, s }));

  // Estado que se dibuja. Lo que el jugador cambia (bombilla, persiana) se guarda.
  const e = {
    min: null, sol: 0, cielo: [[0, 0, 0], [0, 0, 0]], luz: [.1, .1, .2], bruma: .5, noche: true, sesion: false,
    lluvia: 0, rayo: 0, farola: 1, ventanaEnfrente: 1, figura: 0, susto: 0, golpe: 0,
    bombilla: !!guardado.bombilla, parpadeo: 1, persiana: guardado.persiana ? 1 : 0, persianaObj: guardado.persiana ? 1 : 0,
    subliminal: null, t: 0, morse: null, timbreEnfrente: 0, enfrenteNoche: null,
  };
  let figuraHasta = 0, figuraVista = false, proximoRayo = 8, enCorte = 0;

  function guardar() { Almacen.guardar('cuarto', { bombilla: e.bombilla, persiana: e.persianaObj }); }

  // Hora a la que debería estar el cielo, en minutos del día
  function objetivo() {
    const N = typeof Juego !== 'undefined' && Juego.noche;
    if (N && !N.cerrada) return ((Noche.reloj(N) % 1440) + 1440) % 1440;
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
  }
  function claves(m) {
    let i = 0;
    while (i < DIA.length - 2 && DIA[i + 1].m <= m) i++;
    const a = DIA[i], b = DIA[i + 1], t = Math.max(0, Math.min(1, (m - a.m) / (b.m - a.m)));
    const s = t * t * (3 - 2 * t);
    return { a: mezcla(a.a, b.a, s), b: mezcla(a.b, b.b, s), l: mezcla(a.l, b.l, s), br: a.br + (b.br - a.br) * s, sol: a.s + (b.s - a.s) * s };
  }
  // ¿Llueve? Un día de cada tres, siempre el mismo para la misma fecha. De noche manda la semilla y la tormenta.
  function llueve() {
    const N = typeof Juego !== 'undefined' && Juego.noche;
    if (N) return N.cond?.includes('tormenta') ? 1 : N.semilla % 4 === 0 ? .6 : 0;
    const d = new Date(), k = (d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate()) * 2654435761 >>> 0;
    return k % 3 === 0 ? .5 : 0;
  }

  function paso(dt) {
    e.t += dt;
    const N = typeof Juego !== 'undefined' && Juego.noche, cap = typeof Casa !== 'undefined' ? Casa.capitulo : 0;
    e.sesion = !!(N && !N.cerrada);
    // el cielo corre hacia la hora que toca, siempre hacia delante
    const T = objetivo();
    if (e.min === null || suave()) e.min = T;
    else {
      const d = ((T - e.min) % 1440 + 1440) % 1440;
      if (d > 1439.5) e.min = T; // un pelín por detrás: se queda
      else e.min = (e.min + Math.min(d, Math.max(d * 2.6, 30) * dt)) % 1440;
    }
    const k = claves(e.min);
    const ll = llueve();
    e.lluvia += (ll - e.lluvia) * Math.min(1, dt * .5);
    const gris = e.lluvia * .55;
    e.cielo = [mezcla(k.a, [.30, .32, .36].map(v => v * (.25 + k.sol * .75)), gris), mezcla(k.b, [.42, .44, .48].map(v => v * (.2 + k.sol * .8)), gris)];
    e.sol = k.sol * (1 - e.lluvia * .7);
    e.luz = k.l.map(v => v * (1 - e.lluvia * .25));
    e.bruma = Math.min(1, k.br + e.lluvia * .2 + (e.sesion ? .12 : 0));
    e.noche = k.sol < .15;
    e.farola = e.min > 1230 || e.min < 430 ? 1 : 0;

    // persiana: baja y sube poco a poco
    e.persiana += Math.sign(e.persianaObj - e.persiana) * Math.min(Math.abs(e.persianaObj - e.persiana), dt * 1.6);

    // rayos cuando hay tormenta
    e.rayo = Math.max(0, e.rayo - dt * 3);
    if (e.lluvia > .8 && !suave()) {
      proximoRayo -= dt;
      if (proximoRayo < 0) { e.rayo = 1; proximoRayo = 9 + Math.random() * 25; setTimeout(trueno, 400 + Math.random() * 1600); }
    }

    // la bombilla parpadea cuando algo anda suelto por el disco
    const anomalias = N ? N.procs.filter(p => p.vivo && p.tipo === 'anomalia').length : 0;
    enCorte = Math.max(0, enCorte - dt);
    if (enCorte > 0) e.parpadeo = Math.random() < .2 ? .6 : 0;
    else if (!suave() && e.sesion && anomalias && Math.random() < dt * .25 * anomalias) e.parpadeo = .25 + Math.random() * .5;
    else e.parpadeo += (1 - e.parpadeo) * Math.min(1, dt * 9);

    // la ventana de enfrente: de noche siempre hay una luz encendida. A veces hay alguien.
    e.ventanaEnfrente = e.min > 1140 || e.min < 400 ? 1 : 0;
    // ...salvo cuando ya no hay nadie: después de la llamada de las 02:11 (Pistas.apagadaEnfrente)
    if (e.sesion && !suave() && e.persiana < .5 && !Pistas.apagadaEnfrente() && e.enfrenteNoche !== 'off') {
      if (!figuraHasta && Math.random() < dt * .0035 * (1 + cap) * (Fechas.lunaLlena() ? 2 : 1)) { figuraHasta = e.t + 5 + Math.random() * 10; figuraVista = false; }
    }
    if (figuraHasta && (e.t > figuraHasta || !e.sesion || e.persiana > .5)) figuraHasta = 0;
    e.figura += ((figuraHasta ? 1 : 0) - e.figura) * Math.min(1, dt * (figuraHasta ? .8 : 4));

    // la imagen salta un instante (como una cinta mal alineada) y, muy de vez en cuando, algo que no debería estar
    e.susto = Math.max(0, e.susto - dt * 1.6);
    e.golpe = Math.max(0, e.golpe - dt * 2.5);
    if (e.sesion && !suave()) {
      if (Math.random() < dt * .004) e.susto = .7 + Math.random() * .3;
      if (Math.random() < dt * .0012 * (1 + cap * .3)) subliminal();
    }
    if (e.subliminal && e.t > e.subliminal.hasta) e.subliminal = null;
    sonido(dt, anomalias);
  }

  // Mensajes de un solo fotograma. Cuantas más noches, más claros
  const MENSAJES = [['412', '02:11'], ['412', '02:11', 'SIGUES AHI'], ['SIGUES AHI', 'NO LO APAGUES', '412'], ['NO LO APAGUES', 'YA NO ESTOY', 'A.'], ['YA NO ESTOY', 'SIGUE JUGANDO', 'A.']];
  function subliminal(texto) {
    if (suave()) return;
    const l = MENSAJES[Math.min(MENSAJES.length - 1, typeof Casa !== 'undefined' ? Casa.capitulo : 0)];
    e.subliminal = { texto: texto || l[Math.floor(Math.random() * l.length)], hasta: e.t + .07 };
    e.susto = Math.max(e.susto, .5);
  }

  /* --- Sonido de fuera: viento, lluvia, grillos, pájaros y el zumbido de la bombilla --- */
  let S = null, siguienteBicho = 1;
  function preparar() {
    const ac = Sonido.ac, b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0);
    let marron = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; marron = (marron + .02 * w) / 1.02; d[i] = w * .4 + marron * 3; }
    const fuente = () => { const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.start(0, Math.random() * 2); return s; };
    const cadena = (tipo, f, q) => { const fl = ac.createBiquadFilter(), g = ac.createGain(); fl.type = tipo; fl.frequency.value = f; fl.Q.value = q; g.gain.value = 0; fuente().connect(fl).connect(g).connect(Sonido.salida); return g; };
    const hum = ac.createGain(); hum.gain.value = 0; hum.connect(Sonido.salida);
    for (const [f, v] of [[100, .6], [200, .3], [300, .1]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.value = v; o.connect(g).connect(hum); o.start(); }
    S = { viento: cadena('lowpass', 380, .7), lluvia: cadena('bandpass', 2600, .4), hum };
  }
  function sonido(dt, anomalias) {
    const ac = Sonido.ac;
    if (!ac || ac.state !== 'running') return;
    if (!S) preparar();
    const on = Config.sonidos ? 1 : 0, now = ac.currentTime, a = (g, v) => g.gain.setTargetAtTime(v * on, now, .4);
    a(S.viento, (.018 + e.bruma * .025 + (e.sesion ? .015 : 0)) * (1 - e.persiana * .4));
    a(S.lluvia, e.lluvia * .06 * (1 - e.persiana * .3));
    a(S.hum, e.bombilla ? .006 * e.parpadeo : 0);
    if (!on || suave()) return;
    siguienteBicho -= dt;
    if (siguienteBicho > 0) return;
    // grillos de noche, pero no durante la sesión: a las 02:11 se callan
    if (e.noche && !e.sesion && e.lluvia < .3) { for (let i = 0; i < 3; i++) Sonido.tono(4300, i * .055, .035, .006, 'sine', 4100); siguienteBicho = .5 + Math.random() * 1.4; }
    else if (e.min > 370 && e.min < 660 && e.lluvia < .3) { const f = 2200 + Math.random() * 1400; Sonido.tono(f, 0, .09, .008, 'sine', f * 1.5); Sonido.tono(f * 1.2, .12, .07, .006, 'sine', f * .9); siguienteBicho = 2 + Math.random() * 6; }
    else if (e.sesion && anomalias && Math.random() < .3) { Sonido.tono(38 + Math.random() * 8, 0, 2.5, .03, 'sine', 30); siguienteBicho = 10 + Math.random() * 20; }
    else siguienteBicho = 2;
  }
  function trueno() {
    const ac = Sonido.ac;
    if (!ac || ac.state !== 'running' || !Config.sonidos || !S) return;
    Sonido.tono(55, 0, 2.2, .14, 'sawtooth', 28); Sonido.tono(80, .15, 1.6, .08, 'triangle', 35);
  }

  // Lo que pasa en la noche también se nota en el cuarto
  Bus.on('noche.suceso', ([k]) => {
    if (k === 'corte') { enCorte = 1.4; e.susto = 1; }
    if (k === 'cuelgue' || k === 'azul') e.susto = 1;
    if (k === 'sonido' && !suave()) e.parpadeo = .2;
  });

  return {
    e, paso, guardar, subliminal,
    hhmm: m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(Math.floor(m % 60)).padStart(2, '0'),
    alternarBombilla() { e.bombilla = !e.bombilla; guardar(); },
    alternarPersiana() { e.persianaObj = e.persianaObj ? 0 : 1; guardar(); },
    golpear() { e.golpe = 1; },
    // quien estaba en la ventana se va en cuanto lo miras
    mirarFuera() { const habia = e.figura > .3; if (habia) { figuraHasta = 0; e.figura = 0; figuraVista = true; } return habia; },
    // Para redibujar la escena solo cuando cambia algo que se ve
    clave() {
      const anim = e.lluvia > .05 || e.figura > .01 || e.rayo > 0 || Math.abs(e.persiana - e.persianaObj) > .001 || e.parpadeo < .99;
      return [Math.floor(e.min * 2), e.bombilla, Math.round(e.parpadeo * 8), Math.round(e.persiana * 40), Math.round(e.figura * 10), Math.round(e.lluvia * 10),
        Math.floor(e.t * (anim ? 10 : 2))].join();
    },
  };
})();
