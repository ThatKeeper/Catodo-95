/* Sonidos sintetizados. El navegador solo deja sonar tras el primer clic o tecla. */
const Sonido = (() => {
  let ac, salida, zumbido;
  function despertar() {
    if (!ac) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      ac = new A(); salida = ac.createGain(); salida.connect(ac.destination);
      zumbido = ac.createGain(); zumbido.gain.value = 0; zumbido.connect(salida);
      for (const [f, v] of [[60, .5], [120, .3], [180, .1]]) {
        const o = ac.createOscillator(), g = ac.createGain();
        o.frequency.value = f; g.gain.value = v; o.connect(g).connect(zumbido); o.start();
      }
      ajustar();
    }
    if (ac.state === 'suspended') ac.resume();
  }
  function ajustar(encendido = true) {
    if (!ac) return;
    salida.gain.value = Config.volumen / 100;
    zumbido.gain.setTargetAtTime(Config.zumbido && encendido ? .12 : 0, ac.currentTime, .1);
  }
  function tono(f, t = 0, dur = .1, vol = .2, tipo = 'square', hasta = f) {
    if (!ac || ac.state !== 'running') return;
    const o = ac.createOscillator(), g = ac.createGain(), i = ac.currentTime + t;
    o.type = tipo; o.frequency.setValueAtTime(f, i); o.frequency.exponentialRampToValueAtTime(hasta, i + dur);
    g.gain.setValueAtTime(0, i); g.gain.linearRampToValueAtTime(vol, i + .005); g.gain.exponentialRampToValueAtTime(.0001, i + dur);
    o.connect(g).connect(salida); o.start(i); o.stop(i + dur + .02);
  }
  const s = fn => (...a) => { if (Config.sonidos) fn(...a); };
  return {
    despertar, ajustar, tono,
    get ac() { return ac; }, get salida() { return salida; }, // para la música del juego
    clic: s(() => tono(1900, 0, .018, .06)),
    abrir: s(() => { tono(520, 0, .06, .07, 'triangle'); tono(780, .05, .09, .07, 'triangle'); }),
    cerrar: s(() => { tono(700, 0, .06, .07, 'triangle'); tono(460, .05, .09, .07, 'triangle'); }),
    aviso: s(() => { tono(440, 0, .18, .12, 'triangle'); tono(330, .12, .3, .12, 'triangle'); }),
    inicio: s(() => [[311, 0], [466, .18], [622, .36], [932, .62], [784, .86]].forEach(([f, t]) => { tono(f, t, 1.3, .1, 'triangle'); tono(f / 2, t, 1.6, .06, 'sine'); })),
    boton: s(() => tono(160, 0, .05, .25, 'square', 60)),
    // la noche: un tic del reloj, una anomalía que vuelve, algo que se rompe
    tic: s(() => tono(90, 0, .05, .05, 'sine', 70)),
    anomalia: s(() => { tono(1400, 0, .05, .04, 'square', 300); tono(60, .03, .25, .1, 'sawtooth', 40); }),
    error: s(() => { tono(220, 0, .12, .1, 'square'); tono(160, .1, .2, .1, 'square'); }),
    exito: s(() => [523, 659, 784, 1046].forEach((f, i) => tono(f, i * .07, .25, .06, 'triangle'))),
    degauss: s(() => { tono(58, 0, 1.3, .5, 'sawtooth', 48); tono(116, 0, .9, .2, 'sine', 90); }),
  };
})();
