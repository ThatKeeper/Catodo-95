/* DESBORDE · Música y efectos, sintetizados como el resto de sonidos del equipo.
   La música suena mientras la ventana se dibuja: al minimizar o cerrar, se apaga sola. */
(D => {
  const A = () => D.perfil.ajustes;
  // Cada escena: acordes (semitonos sobre La 110 Hz), escala del arpegio, segundos por paso y apertura del filtro
  const ESCENAS = {
    menu: { ac: [[0, 7, 14, 16], [-4, 3, 12, 19], [-9, 3, 10, 15], [-2, 5, 14, 17]], paso: .42, filtro: 900, densa: .35 },
    juego: { ac: [[0, 7, 12, 15], [-4, 8, 12, 15], [3, 10, 15, 19], [-2, 5, 10, 14]], paso: .3, filtro: 1200, densa: .5, bajo: true },
    tienda: { ac: [[3, 10, 14, 19], [0, 7, 15, 22], [-4, 8, 12, 19], [-2, 5, 14, 17]], paso: .36, filtro: 1500, densa: .55 },
    jefe: { ac: [[0, 6, 12, 15], [-1, 6, 11, 14], [-4, 3, 8, 15], [-5, 2, 11, 14]], paso: .25, filtro: 1000, densa: .62, bajo: true },
  };
  let bus, filtro, latido = -9, escena = 'menu', calor = 0, sig = 0, paso = 0, semilla = 7;
  const rnd = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  const hz = n => 110 * Math.pow(2, n / 12);
  function nota(ac, f, t, dur, vol, tipo, ataque) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = tipo; o.frequency.value = f; o.detune.value = (rnd() - .5) * 9;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(filtro); o.start(t); o.stop(t + dur + .05);
  }
  setInterval(() => {
    const ac = Sonido.ac;
    if (!ac || ac.state !== 'running') return;
    if (!bus) {
      bus = ac.createGain(); bus.gain.value = 0; filtro = ac.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 900;
      const eco = ac.createDelay(1), re = ac.createGain(); eco.delayTime.value = .33; re.gain.value = .34;
      filtro.connect(bus); filtro.connect(eco); eco.connect(re); re.connect(eco); re.connect(bus); bus.connect(Sonido.salida);
    }
    const suena = performance.now() - latido < 400 && Config.sonidos && A().musica > 0;
    bus.gain.setTargetAtTime(suena ? A().musica / 100 * .8 : 0, ac.currentTime, suena ? .6 : .12);
    if (!suena) { sig = 0; return; }
    const E = ESCENAS[escena];
    filtro.frequency.setTargetAtTime(E.filtro + calor * 14, ac.currentTime, .5); // el calor abre el sonido
    if (sig < ac.currentTime) sig = ac.currentTime + .08;
    while (sig < ac.currentTime + .5) {
      const p = paso % 16, c = E.ac[Math.floor(paso / 16) % E.ac.length];
      if (p === 0) c.forEach((n, i) => nota(ac, hz(n), sig, E.paso * 17, .05, i % 2 ? 'triangle' : 'sine', E.paso * 4));
      if (E.bajo && (p === 0 || p === 6 || p === 10)) nota(ac, hz(c[0] - 12), sig, E.paso * 3, .1, 'triangle', .01);
      if (rnd() < E.densa * (p % 2 ? .6 : 1)) nota(ac, hz(c[Math.floor(rnd() * 4)] + 12 * (1 + Math.floor(rnd() * 2))), sig, .9, .032, 'triangle', .008);
      paso++; sig += E.paso;
    }
  }, 120);

  const t = (f, e, d, v, tipo, h) => { if (Config.sonidos) Sonido.tono(f, e, d, v * A().efectos / 70, tipo, h); };
  D.Sonidos = {
    musica(e, c = 0) { latido = performance.now(); escena = e; calor = c; },
    carta: () => t(620 + Math.random() * 60, 0, .05, .05, 'triangle', 820),
    quitar: () => t(700, 0, .05, .05, 'triangle', 480),
    robar: i => t(380 + i * 24, i * .03, .04, .035, 'triangle', 520 + i * 24),
    punto: i => t(330 * Math.pow(2, Math.min(i, 30) / 14), 0, .09, .075, 'triangle'),
    ciclo: i => t(495 * Math.pow(2, Math.min(i, 30) / 14), 0, .1, .05, 'square'),
    por: i => { t(660 * Math.pow(2, Math.min(i, 24) / 16), 0, .16, .07, 'sawtooth', 990); t(220, 0, .12, .1, 'triangle'); },
    patron: i => [0, 4, 7].forEach((n, k) => t(392 * Math.pow(2, (n + i * 2) / 12), k * .035, .2, .055, 'triangle')),
    total: g => { const n = g > 1 ? 5 : g > .3 ? 4 : 3; for (let i = 0; i < n; i++) t(262 * Math.pow(2, [0, 4, 7, 12, 16][i] / 12), i * .05, .4, .08, 'triangle'); t(80, 0, .25, .25, 'sine', 45); },
    purga: () => { t(500, 0, .16, .05, 'sawtooth', 120); },
    calor: () => { t(180, 0, .5, .16, 'sawtooth', 60); t(90, .1, .6, .16, 'square', 40); },
    moneda: i => { t(988, i * .07, .06, .05, 'square'); t(1319, i * .07 + .05, .12, .05, 'square'); },
    error: () => { t(220, 0, .1, .08, 'square'); t(165, .09, .16, .08, 'square'); },
    victoria: () => [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => t(262 * Math.pow(2, n / 12), i * .1, .7, .09, 'triangle')),
    derrota: () => [12, 8, 5, 0].forEach((n, i) => t(196 * Math.pow(2, n / 12), i * .22, .6, .09, 'triangle')),
  };
})(Desborde);
