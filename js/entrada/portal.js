/* La entrada: llegar a casa. Un rellano de noche, la puerta 412 y tus llaves.
   - La luz del rellano es de las de temporizador: se enciende con el interruptor y se apaga sola.
   - El usuario se escribe en la etiqueta de la llave. La llave se mete en la cerradura:
     si no es de esta puerta, no entra (y puedes decir que es tu primera vez aquí).
   - La puerta se abre hasta la cadena. La contraseña suelta la cadena.
   - Si la olvidas, levanta el felpudo: debajo hay un papel con la palabra que escondiste.
   - Al entrar, la cámara cruza la puerta hacia el brillo del monitor y empieza el juego (juego.html).
   Todo se dibuja a 320 x 180 y se amplía con píxeles enteros, como el resto del juego. */
(() => {
  const W = 320, H = 180, VIS = { x0: 0, x1: W }; // VIS: la parte de la escena que se ve
  const tactil = matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches;
  if (Cuentas.activa) { location.replace('juego.html'); return; }
  const vista = document.getElementById('portal'), vg = vista.getContext('2d');
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const sombra = document.createElement('canvas'); sombra.width = W; sombra.height = H;
  const sg = sombra.getContext('2d');
  const campo = document.getElementById('teclado');
  const suave = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const disco = (cx, cy, rad, col) => { g.fillStyle = col; for (let j = -rad; j <= rad; j++) { const a = Math.floor(Math.sqrt(rad * rad - j * j)); g.fillRect(Math.round(cx - a), Math.round(cy + j), a * 2 + 1, 1); } };
  const tx = (s, x, y, col, o) => Fuente.texto(g, s, x, y, col, o);
  const centro = (s, y, col, o = {}) => tx(s, Math.round((W - Fuente.ancho(s, o.negrita) * (o.escala || 1)) / 2), y, col, o);
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  /* --- Sonido: un sintetizador pequeño, como el del equipo --- */
  let ac, sal, zumbido;
  function oido() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); sal = ac.createGain(); sal.gain.value = .5; sal.connect(ac.destination);
    zumbido = ac.createGain(); zumbido.gain.value = 0; zumbido.connect(sal);
    for (const [f, v] of [[100, .5], [200, .25], [300, .08]]) { const o = ac.createOscillator(), q = ac.createGain(); o.frequency.value = f; q.gain.value = v; o.connect(q).connect(zumbido); o.start(); }
  }
  function tono(f, t = 0, d = .1, v = .1, tipo = 'square', hasta = f) {
    if (!ac || ac.state !== 'running') return;
    const o = ac.createOscillator(), q = ac.createGain(), i = ac.currentTime + t;
    o.type = tipo; o.frequency.setValueAtTime(f, i); o.frequency.exponentialRampToValueAtTime(Math.max(20, hasta), i + d);
    q.gain.setValueAtTime(0, i); q.gain.linearRampToValueAtTime(v, i + .004); q.gain.exponentialRampToValueAtTime(.0001, i + d);
    o.connect(q).connect(sal); o.start(i); o.stop(i + d + .02);
  }
  const SON = {
    interruptor: () => { tono(1800, 0, .02, .08); tono(220, .01, .05, .1, 'square', 90); },
    tic: () => tono(2400, 0, .01, .012),
    apagon: () => { tono(1500, 0, .02, .06); tono(160, .01, .06, .06, 'square', 70); },
    llaves: () => { for (let i = 0; i < 6; i++) tono(2600 + Math.random() * 2400, i * .045 + Math.random() * .02, .06, .02, 'triangle'); },
    lapiz: () => tono(3000 + Math.random() * 1500, 0, .025, .012, 'sawtooth', 2000),
    meter: () => { tono(900, 0, .18, .03, 'sawtooth', 500); tono(1400, .05, .12, .02, 'square', 900); },
    girar: () => { tono(320, 0, .05, .12, 'square', 120); tono(180, .12, .06, .12, 'square', 80); },
    noEntra: () => { for (let i = 0; i < 3; i++) tono(700 - i * 60, i * .09, .06, .05, 'square', 400); },
    cadena: () => { for (let i = 0; i < 7; i++) tono(2000 + Math.random() * 1600, i * .035, .04, .03, 'triangle'); },
    soltar: () => { tono(2400, 0, .06, .04, 'triangle', 1800); tono(1200, .08, .1, .04, 'triangle', 600); },
    crujido: () => tono(120, 0, 1.1, .04, 'sawtooth', 70),
    felpudo: () => tono(200, 0, .2, .05, 'sawtooth', 90),
    ding: () => { tono(1320, 0, .9, .06, 'sine'); tono(1050, .35, 1.1, .06, 'sine'); },
    mal: () => { tono(220, 0, .12, .08); tono(160, .1, .2, .08); },
  };

  /* --- Estado --- */
  const S = {
    estado: 'oscuro', t: 0, texto: '', usuario: Cuentas.ultima, pass1: '', intentos: 0,
    luz: 0, luzHasta: 0, encendiendo: -1, abre: 0, abreObj: 0, cadena: true, felpudo: 0, felpudoObj: 0,
    vuelo: -1, temblor: 0, msg: '', zoom: 0, piso: 2, pisoObj: 2, cabina: 0, sombraPuerta: 0, nuevo: false,
  };
  const enfrenteApagado = S.usuario && Cuentas.enfrenteApagado(S.usuario);
  const MENSAJES = {
    oscuro: 'Está oscuro. El interruptor de la luz brilla en la pared.',
    llaves: 'Mis llaves. Escribo mi nombre en la etiqueta y la meto en la cerradura.',
    nofit: 'Esta llave no abre la 412.',
    cadena: 'La puerta se abre hasta la cadena. La contraseña la suelta.',
    'registro-pass': 'Primera vez aquí. Pongo una contraseña a la cadena.',
    'registro-repite': 'Otra vez, para no olvidarla.',
    'registro-felpudo': 'Escondo una palabra bajo el felpudo. Si olvido la contraseña, me la pedirá.',
    felpudo: 'Debajo del felpudo hay un papel. ¿Qué escondí aquí?',
    'felpudo-nueva': 'Pongo una contraseña nueva a la cadena.',
    entrar: '',
  };
  const ESCRIBE = { llaves: 'text', cadena: 'password', 'registro-pass': 'password', 'registro-repite': 'password', 'registro-felpudo': 'text', felpudo: 'text', 'felpudo-nueva': 'password' };
  function ir(e, msg) {
    S.estado = e; S.t = 0; S.msg = msg ?? MENSAJES[e] ?? '';
    if (ESCRIBE[e]) {
      campo.type = ESCRIBE[e];
      campo.value = e === 'llaves' ? S.usuario : '';
      campo.maxLength = e === 'llaves' ? 16 : 24;
      setTimeout(() => campo.focus({ preventScroll: true }));
    } else campo.blur();
    if (e === 'cadena' || e.startsWith('registro') || e === 'felpudo-nueva') { S.abreObj = .2; S.felpudoObj = e === 'registro-felpudo' ? 1 : 0; }
    if (e === 'felpudo') { S.felpudoObj = 1; SON.felpudo(); }
    if (e === 'llaves') { S.abreObj = 0; S.felpudoObj = 0; S.cadena = true; }
  }
  function encender() {
    oido();
    if (S.luz && S.encendiendo < 0) { S.luzHasta = S.t0 + 45; SON.interruptor(); return; }
    SON.interruptor(); S.encendiendo = 0; S.luzHasta = S.t0 + 45;
    if (S.estado === 'oscuro') setTimeout(() => ir('llaves'), suave ? 0 : 900);
  }

  /* --- Lo que pasa al confirmar (Enter, o tocar la cerradura) --- */
  function seguir() {
    oido();
    const v = campo.value, e = S.estado;
    if (e === 'oscuro') return encender();
    if (e === 'llaves') {
      if (!Cuentas.valido(v)) { S.msg = 'Un nombre de 2 a 16 letras o números.'; SON.mal(); return; }
      S.usuario = v.trim(); S.vuelo = 0; S.estado = 'meter'; S.t = 0; campo.blur(); SON.llaves();
      return;
    }
    if (e === 'cadena') {
      if (Cuentas.comprobar(S.usuario, v)) return abrir();
      S.intentos++; S.temblor = 1; SON.cadena(); SON.mal(); campo.value = '';
      S.msg = S.intentos >= 2 ? 'No se suelta. ¿Y si miro debajo del felpudo?' : 'No. La cadena no se suelta.';
      return;
    }
    if (e === 'registro-pass') { if (v.length < 3) { S.msg = 'Al menos 3 letras.'; SON.mal(); return; } S.pass1 = v; SON.cadena(); return ir('registro-repite'); }
    if (e === 'registro-repite') { if (v !== S.pass1) { SON.mal(); return ir('registro-pass', 'No coincide. Otra vez desde el principio.'); } return ir('registro-felpudo'); }
    if (e === 'registro-felpudo') {
      if (v.trim().length < 2) { S.msg = 'Una palabra, al menos de 2 letras.'; SON.mal(); return; }
      const heredada = Cuentas.crear(S.usuario, S.pass1, v); S.felpudoObj = 0; SON.felpudo();
      if (heredada) S.msg = 'Dentro hay cosas de antes. Se quedan conmigo.';
      return abrir();
    }
    if (e === 'felpudo') {
      if (Cuentas.comprobarFelpudo(S.usuario, v)) { S.felpudoObj = 0; SON.felpudo(); return ir('felpudo-nueva'); }
      SON.mal(); campo.value = ''; S.msg = 'No es eso lo que pone el papel.'; return;
    }
    if (e === 'felpudo-nueva') { if (v.length < 3) { S.msg = 'Al menos 3 letras.'; SON.mal(); return; } Cuentas.cambiar(S.usuario, v); return abrir(); }
  }
  function abrir() { Cuentas.entrar(S.usuario); S.cadena = false; SON.soltar(); setTimeout(SON.crujido, 300); S.abreObj = 1; ir('entrar'); }
  function atras() {
    const e = S.estado;
    if (e === 'nofit' || e === 'cadena' || e.startsWith('registro') || e === 'felpudo-nueva') ir('llaves');
    else if (e === 'felpudo') ir(S.nuevo ? 'llaves' : 'cadena');
  }

  /* --- Ratón y toques --- */
  const ZONAS = { interruptor: [206, 70, 14, 22], llavero: [10, 132, 78, 48], cerradura: [174, 76, 18, 30], puerta: [128, 30, 64, 98], felpudo: [128, 126, 64, 16] };
  let botones = [];
  const dentro = (z, x, y) => x >= z[0] && y >= z[1] && x < z[0] + z[2] && y < z[1] + z[3];
  // de la ventana a la escena, contando el margen negro
  const aEscena = e => [(e.clientX - vista._ox) / vista._k, (e.clientY - vista._oy) / vista._k];
  function sobre(x, y) {
    const b = botones.find(b => dentro(b.z, x, y)); if (b) return b;
    const e = S.estado;
    if (dentro(ZONAS.interruptor, x, y)) return { fn: encender };
    if (e === 'llaves' && (dentro(ZONAS.cerradura, x, y) || dentro(ZONAS.puerta, x, y))) return { fn: seguir };
    if (e === 'llaves' && dentro(ZONAS.llavero, x, y)) return { fn: () => { SON.llaves(); campo.focus(); } };
    if (e === 'cadena' && dentro(ZONAS.felpudo, x, y)) return { fn: () => ir('felpudo') };
    if (e === 'oscuro') return { fn: encender, suelto: true };
    if (ESCRIBE[e]) return { fn: () => campo.focus(), suelto: true };
    return null;
  }
  vista.addEventListener('pointermove', e => { const [x, y] = aEscena(e), b = sobre(x, y); vista.style.cursor = b && !b.suelto ? 'pointer' : 'default'; });
  vista.addEventListener('pointerdown', e => { oido(); const [x, y] = aEscena(e), b = sobre(x, y); if (b) { e.preventDefault(); b.fn(); } });
  addEventListener('keydown', e => {
    oido();
    if (e.key === 'Enter') { e.preventDefault(); seguir(); }
    else if (e.key === 'Escape') atras();
    else if (S.estado === 'oscuro' && e.key.length === 1) encender();
  });
  campo.addEventListener('input', () => SON.lapiz());
  // lo escrito se dibuja con el cursor siempre al final: las flechas no lo mueven a otro sitio
  campo.addEventListener('keydown', e => { if (['ArrowLeft', 'ArrowRight', 'Home', 'End', 'ArrowUp', 'ArrowDown'].includes(e.key)) e.preventDefault(); });

  /* --- Dibujo de la escena --- */
  function pared() {
    r(0, 0, W, 128, '#4a4834');
    for (let x = 0; x < W; x += 10) { r(x, 0, 1, 92, '#423f2c'); if ((x / 10) % 3 === 0) r(x + 5, 0, 1, 92, '#53513c'); }
    // zócalo de azulejos y moldura
    r(0, 92, W, 36, '#3c584a'); for (let y = 92; y < 128; y += 9) r(0, y, W, 1, '#2c4038'); for (let x = 0; x < W; x += 12) r(x, 92, 1, 36, '#2c4038');
    r(0, 90, W, 3, '#6c6448'); r(0, 90, W, 1, '#8c8460');
    // manchas de humedad
    for (let i = 0; i < 5; i++) { const x = hash(i) * W, y = hash(i + 4) * 40; for (let j = 0; j < 12; j += 2) r(x - 12 + j, y + j * .5, (12 - j) * 2, 2, 'rgba(30,34,20,.12)'); }
  }
  function suelo() {
    // baldosas en perspectiva: más grandes cuanto más cerca
    let y = 128, f = 0;
    while (y < H) {
      const alto = 4 + f * 2.2, ancho = 18 + f * 6, desp = (f % 2) * ancho / 2;
      for (let x = -ancho + desp + ((W / 2) % ancho); x < W; x += ancho) r(x, y, ancho, alto, ((Math.floor((x + 400) / ancho) + f) % 2) ? '#8a7a60' : '#3e3a30');
      r(0, y, W, 1, 'rgba(0,0,0,.25)'); y += alto; f++;
    }
  }
  function lampara(t) {
    r(120, 0, 80, 3, '#2c2a24'); r(124, 3, 72, 4, '#d8d4c4');
    const on = S.luz > .5; r(126, 4, 68, 2, on ? '#fffbe8' : '#8c8a80');
  }
  function interruptor(t) {
    r(208, 72, 10, 16, '#c8c0a4'); r(208, 72, 10, 1, '#f0ead4'); r(209, 87, 9, 1, '#8c846c');
    r(211, 76, 4, 8, '#e8e0c8');
    // el piloto naranja: siempre se ve, como en todos los portales
    const k = .7 + .3 * Math.sin(t * 3); r(212, 78, 2, 2, `rgba(255,${130 + k * 60 | 0},40,1)`);
  }
  function ascensor(t) {
    r(26, 34, 64, 94, '#2c2c30'); r(30, 40, 56, 88, '#6c707c');
    // puertas: se abren cuando llega a esta planta
    const a = S.cabina, hueco = Math.round(a * 26);
    if (a > 0) { r(30, 40, 56, 88, '#d8d0a8'); r(34, 44, 48, 80, '#c8c0a0'); r(54, 50, 8, 2, '#fff8d8'); }
    r(30, 40, 28 - hueco, 88, '#8c909c'); r(58 + hueco, 40, 28 - hueco, 88, '#8c909c');
    r(57 - hueco, 40, 1, 88, '#4c4c54'); r(58 + hueco, 40, 1, 88, '#4c4c54');
    r(38, 26, 40, 9, '#18181c'); tx(String(S.piso), 54, 27, '#ff6040', { negrita: true });
    if (S.piso !== S.pisoObj) tx(S.pisoObj > S.piso ? '^' : 'v', 66, 27, '#ff6040');
    r(94, 70, 8, 16, '#b8b0a0'); r(96, 74, 4, 3, '#4c4840'); r(96, 79, 4, 3, '#4c4840');
  }
  function ventana(t) {
    // la ventana del rellano da a la calle: enfrente, la luz de siempre
    r(234, 24, 70, 70, '#5c5444'); r(238, 28, 62, 62, '#0a1024');
    for (let i = 0; i < 14; i++) r(238 + hash(i) * 62, 28 + hash(i + 3) * 24, 1, 1, '#a0a8c8');
    r(238, 54, 22, 36, '#06080c'); r(260, 46, 26, 44, '#0a0c12'); r(286, 60, 14, 30, '#06080c');
    const luz = !enfrenteApagado;
    r(276, 64, 6, 8, luz ? '#e8b860' : '#141824');
    if (luz && Math.sin(t * .37) > .97) { r(278, 65, 2, 2, '#1c1008'); r(277, 67, 4, 5, '#1c1008'); }
    r(268, 28, 2, 62, '#5c5444'); r(238, 58, 62, 2, '#5c5444');
    r(232, 94, 74, 4, '#7c7260');
  }
  function puerta(t) {
    r(124, 26, 72, 102, '#2c2018'); r(126, 28, 68, 100, '#3c2c20');
    const a = S.abre, ang = a * 1.35, pw = Math.max(2, Math.round(64 * Math.cos(ang)));
    // dentro: el piso a oscuras y, al fondo, el monitor encendido
    r(128, 30, 64, 98, '#04060a');
    if (a > 0) {
      const br = .5 + .1 * Math.sin(t * 25);
      g.fillStyle = `rgba(60,180,220,${.12 + a * .2})`; g.fillRect(128 + pw, 30, 64 - pw, 98);
      r(164, 84, 24, 18, '#1c1c1c'); r(166, 86, 20, 13, `rgba(90,200,240,${br})`); r(170, 102, 12, 2, '#101010'); r(150, 104, 44, 3, '#140c08');
      r(132, 74, 12, 30, '#08080a');
    }
    // la hoja: gira hacia dentro, se estrecha y se oscurece
    for (let i = 0; i < pw; i++) {
      const enc = Math.round(a * 9 * (i / pw)), col = a > .02 ? `rgb(${(108 - a * 50) | 0},${(68 - a * 30) | 0},${(40 - a * 18) | 0})` : (i < 3 ? '#80542c' : i > pw - 3 ? '#4c3018' : '#6c4428');
      r(128 + i, 30 + enc, 1, 98 - enc * 2, col);
    }
    if (a < .02) {
      // cuarterones, número, mirilla, pomo y cerradura
      for (const [x, y, w, h] of [[136, 38, 48, 30], [136, 76, 48, 44]]) { r(x, y, w, h, '#5c3a20'); r(x, y, w, 1, '#3c2410'); r(x, y, 1, h, '#3c2410'); r(x + 1, y + h - 1, w - 1, 1, '#80542c'); r(x + w - 1, y + 1, 1, h - 1, '#80542c'); }
      r(151, 42, 18, 9, '#c8a850'); r(151, 42, 18, 1, '#f0d880'); tx('412', 152, 43, '#3c2c10', { negrita: true });
      disco(160, 58, 2, '#c8a850'); r(160, 58, 1, 1, '#101010');
      disco(184, 84, 3, '#c8a850'); r(183, 82, 2, 1, '#f8e8a0');
      r(182, 92, 5, 10, '#c8a850'); r(184, 95, 1, 4, '#101010');
    } else if (S.cadena && a < .4) {
      // la cadena, tensa entre la hoja y el marco
      const x0 = 128 + pw, y0 = 66;
      for (let i = 0; i < 192 - x0; i += 2) r(x0 + i, y0 + Math.round(Math.sin(i * .5 + S.temblor * 30) * S.temblor * 2), 2, 1, i % 4 ? '#e8c860' : '#a8883c');
      r(189, 63, 4, 7, '#c8a850');
    }
    // la luz de debajo de la puerta: es el monitor. A veces pasa algo por delante
    if (a < .02) {
      const corte = S.sombraPuerta > 0 ? Math.round(160 + Math.sin(S.sombraPuerta * 3) * 18) : -99;
      for (let x = 130; x < 190; x++) if (Math.abs(x - corte) > 7) r(x, 127, 1, 1, `rgba(90,210,250,${.55 + .15 * Math.sin(t * 20 + x)})`);
    }
  }
  function felpudo(t) {
    const f = S.felpudo;
    // debajo: el papel con la palabra
    if (f > .05) { r(146, 130, 28, 8, '#f4f0e4'); for (let i = 0; i < 18; i++) if (hash(i + 7) > .4) r(150 + i, 133 + Math.round(Math.sin(i)), 1, 1, '#2c3c8c'); }
    const alza = Math.round(f * 10);
    for (let j = 0; j < 12 - alza; j++) { const m = Math.round((11 - j) * .6); r(132 + m, 128 + j + alza * 0, 56 - m * 2, 1, j % 3 ? '#7c5c34' : '#6c4c2c'); }
    if (f < .3) tx('HOLA', 150, 129, '#c8a060', { negrita: true });
    if (f > .05) { r(132, 128 - alza, 56, alza, '#5c4024'); r(132, 128 - alza, 56, 1, '#8c6c44'); }
  }
  function llavero(t) {
    // en primer plano, grande: el aro, dos llaves y la etiqueta con tu nombre
    if (S.estado === 'meter' || S.estado === 'entrar') return;
    const sw = Math.sin(t * 1.7) * 1.5, X = Math.max(22, VIS.x0 + 8) + sw, Y = 138;
    ZONAS.llavero[0] = Math.round(X) - 12; // si la escena se recorta, el llavero se mueve con ella
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; r(X + 10 + Math.cos(a) * 9, Y + 6 + Math.sin(a) * 9, 2, 2, '#c0c0c8'); }
    r(X + 4, Y + 14, 3, 22, '#b8a050'); r(X + 2, Y + 30, 7, 3, '#b8a050'); r(X + 2, Y + 24, 3, 2, '#b8a050'); r(X + 4, Y + 14, 1, 22, '#f0d880');
    r(X + 13, Y + 15, 3, 18, '#a8a8b4'); r(X + 11, Y + 28, 6, 2, '#a8a8b4');
    r(X + 18, Y + 10, 14, 1, '#d8d0b8'); r(X + 32, Y + 6, 34, 16, '#f4ecd0'); r(X + 32, Y + 6, 34, 1, '#ffffff'); disco(X + 35, Y + 14, 1, '#4c4030');
    tx(Fuente.recortar(S.estado === 'llaves' ? campo.value : S.usuario, 28), X + 38, Y + 10, '#2c3c8c');
  }

  /* --- Lo que se ve de cerca: la etiqueta, la cadena, el papel --- */
  const panel = (x, y, w, h, fondo, borde) => { r(x + 2, y + 3, w, h, 'rgba(0,0,0,.5)'); r(x, y, w, h, borde); r(x + 1, y + 1, w - 2, h - 2, fondo); };
  function boton(id, s, x, y, fn) {
    const w = Fuente.ancho(s) + 12; r(x, y, w, 13, '#1c2a34'); r(x, y, w, 1, '#4c6c80'); tx(s, x + 6, y + 3, '#d8f0f8');
    botones.push({ z: [x, y, w, 13], fn }); return w;
  }
  function cursor(x, y, col, alto = 8) { if (Math.floor(S.t0 * 2) % 2) r(x, y, 1, alto, col); }
  // Lo que se escribe a mano: siempre del mismo tamaño y dentro de su hueco. Si no cabe, se ve el final
  // (como en un campo de texto de verdad) y una flechita avisa de que hay más a la izquierda
  function aMano(v, x, y, ancho, col) {
    let s = v;
    while (s && Fuente.ancho(s, true) * 2 + 3 > ancho) s = s.slice(1);
    g.save(); g.beginPath(); g.rect(x - 1, y - 8, ancho + 2, 30); g.clip();
    tx(s, x, y, col, { negrita: true, escala: 2 });
    g.restore();
    if (s.length < v.length) { r(x - 5, y + 6, 1, 3, col); r(x - 4, y + 5, 1, 5, col); }
    cursor(x + Fuente.ancho(s, true) * 2 + 1, y, col, 14);
  }
  function cerca(t) {
    const e = S.estado, v = campo.value;
    if (e === 'llaves') {
      // la etiqueta, grande: se escribe a mano
      const X = 92, Y = 112; panel(X, Y, 136, 60, '#f4ecd0', '#c8bc98');
      disco(X + 10, Y + 25, 3, '#c8bc98'); disco(X + 10, Y + 25, 2, '#2c2418');
      for (let i = 0; i < 3; i++) r(X + 20, Y + 18 + i * 12, 108, 1, '#d8ccb0');
      tx('Esta llave es de:', X + 20, Y + 6, '#8c7c5c');
      aMano(v, X + 22, Y + 17, 104, '#2c3c8c');
      boton('meter', 'Meter la llave', X + 20, Y + 43, seguir);
    }
    if (e === 'nofit') {
      panel(82, 58, 156, 58, '#14202a', '#4c6c80');
      tx('Esta llave no abre la 412.', 92, 66, '#ffd75e');
      tx('¿Es tu primera vez aquí?', 92, 78, '#d8f0f8');
      const w = boton('nuevo', 'Sí, vengo a vivir', 92, 94, () => { S.nuevo = true; S.vuelo = 0; S.estado = 'meter'; S.t = 0; SON.llaves(); });
      boton('otra', 'Otra llave', 96 + w, 94, () => ir('llaves'));
    }
    if (['cadena', 'registro-pass', 'registro-repite', 'felpudo-nueva'].includes(e)) {
      // la cerradura de la cadena: una placa de latón con su ventanilla
      const X = 96, Y = 114; panel(X, Y, 128, 58, '#b89848', '#6c5424');
      r(X + 6, Y + 6, 116, 1, '#f0d880');
      tx(e === 'registro-repite' ? 'Repite la contraseña' : e === 'cadena' ? `Contraseña de ${Fuente.recortar(Cuentas.nombre(S.usuario), 50)}` : 'Contraseña nueva', X + 8, Y + 8, '#3c2c10');
      r(X + 8, Y + 20, 112, 14, '#1c1808'); r(X + 8, Y + 20, 112, 1, '#000000');
      // como mucho caben 17 puntos: si hay más, se ven los últimos y una flechita a la izquierda
      const n = Math.min(v.length, 17);
      for (let i = 0; i < n; i++) r(X + 14 + i * 6, Y + 25, 4, 4, '#ffd75e');
      if (v.length > 17) { r(X + 10, Y + 26, 1, 2, '#ffd75e'); r(X + 11, Y + 25, 1, 4, '#ffd75e'); }
      cursor(X + 14 + n * 6, Y + 23, '#ffd75e');
      if (e === 'cadena') { const w = boton('soltar', 'Soltar la cadena', X + 8, Y + 40, seguir); boton('olvido', 'La olvidé', X + 12 + w, Y + 40, () => ir('felpudo')); }
      else boton('ok', 'Seguir', X + 8, Y + 40, seguir);
    }
    if (e === 'felpudo' || e === 'registro-felpudo') {
      const X = 92, Y = 112; panel(X, Y, 136, 58, '#f4f0e4', '#d8d0c0');
      for (let i = 0; i < 4; i++) r(X + 6, Y + 18 + i * 10, 124, 1, '#c8d4e8');
      tx(e === 'felpudo' ? '¿Qué escondiste aquí?' : 'Bajo el felpudo escribo:', X + 8, Y + 6, '#8c3c2c');
      aMano(v, X + 10, Y + 19, 118, '#2c3c8c');
      boton('ok', e === 'felpudo' ? 'Comprobar' : 'Esconderla', X + 8, Y + 42, seguir);
    }
  }

  /* --- La luz: oscuridad con huecos donde hay luz --- */
  function iluminar(t) {
    const L = S.luz, falla = L > .5 && Math.random() < .004 ? .6 : 1;
    sg.globalCompositeOperation = 'source-over'; sg.clearRect(0, 0, W, H);
    sg.fillStyle = `rgba(2,3,10,${.9 - L * .62 * falla})`; sg.fillRect(0, 0, W, H);
    sg.globalCompositeOperation = 'destination-out';
    const hueco = (x, y, rad, k) => { const gr = sg.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `rgba(0,0,0,${k})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); sg.fillStyle = gr; sg.fillRect(x - rad, y - rad, rad * 2, rad * 2); };
    if (L > 0) hueco(160, 6, 170, .75 * L * falla);
    hueco(213, 79, 10, .8); hueco(279, 68, 26, .45); hueco(160, 128, 22, .55 + S.abre * .2);
    if (S.abre > 0) hueco(170, 92, 40 * S.abre + 14, .6);
    if (S.cabina > 0) hueco(58, 84, 40 * S.cabina, .7);
    hueco(48, 160, 46, .35); // la mano con las llaves, siempre un poco
    sg.globalCompositeOperation = 'source-over';
    g.drawImage(sombra, 0, 0);
    // brillos de color: el monitor bajo la puerta y la lámpara
    g.globalCompositeOperation = 'lighter';
    const gr = g.createRadialGradient(160, 128, 0, 160, 128, 30 + S.abre * 50); gr.addColorStop(0, `rgba(40,140,180,${.18 + S.abre * .25})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(100, 60, 120, 120);
    if (L > 0) { const gl = g.createRadialGradient(160, 4, 0, 160, 4, 120); gl.addColorStop(0, `rgba(60,58,40,${.25 * L})`); gl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gl; g.fillRect(40, 0, 240, 124); }
    g.globalCompositeOperation = 'source-over';
    // polvo en la luz
    if (L > .5) for (let i = 0; i < 24; i++) { const x = (hash(i) * 200 + 60 + Math.sin(t * .3 + i) * 10), y = (hash(i + 30) * 110 + t * (2 + hash(i) * 3)) % 120 + 6; r(x, y, 1, 1, 'rgba(255,250,220,.25)'); }
  }

  /* --- Cada cuadro --- */
  let antes = performance.now(), tic = 0;
  S.t0 = 0;
  function cuadro(ahora) {
    const dt = Math.min(.1, (ahora - antes) / 1000); antes = ahora; S.t0 += dt; S.t += dt;
    const t = S.t0, vel = suave ? 20 : 1;
    // la luz del rellano: arranca a trompicones y se apaga sola
    if (S.encendiendo >= 0) {
      S.encendiendo += dt;
      S.luz = [.08, .14, .3, .36, .62].some((m, i) => S.encendiendo > m && S.encendiendo < m + .05) || S.encendiendo > .7 ? 1 : 0;
      if (S.encendiendo > .7) S.encendiendo = -1;
    } else if (S.luz && t > S.luzHasta) { S.luz = 0; SON.apagon(); }
    if (S.luz && Math.floor(t) !== tic) { tic = Math.floor(t); SON.tic(); }
    if (zumbido && ac) zumbido.gain.setTargetAtTime(S.luz ? .03 : 0, ac.currentTime, .1);
    // puerta, felpudo, cadena
    S.abre += Math.sign(S.abreObj - S.abre) * Math.min(Math.abs(S.abreObj - S.abre), dt * (S.abreObj === 1 ? .7 : 1.2) * vel);
    S.felpudo += Math.sign(S.felpudoObj - S.felpudo) * Math.min(Math.abs(S.felpudoObj - S.felpudo), dt * 3 * vel);
    S.temblor = Math.max(0, S.temblor - dt * 2.5);
    // la llave vuela a la cerradura, gira, y la puerta decide
    if (S.estado === 'meter') {
      S.vuelo += dt * 1.6 * vel;
      if (S.vuelo >= .55 && S.vuelo - dt * 1.6 * vel < .55) SON.meter();
      if (S.vuelo >= 1) {
        S.vuelo = -1;
        if (S.nuevo || Cuentas.existe(S.usuario)) { SON.girar(); setTimeout(() => { SON.crujido(); SON.cadena(); }, 200); ir(S.nuevo ? 'registro-pass' : 'cadena'); }
        else { SON.noEntra(); S.temblor = 1; ir('nofit'); }
      }
    }
    // el ascensor va y viene; a veces para en esta planta y no sale nadie
    if (Math.random() < dt * .08 && S.piso === S.pisoObj && S.cabina === 0) S.pisoObj = Math.random() < .35 ? 4 : 1 + Math.floor(Math.random() * 7);
    if (S.piso !== S.pisoObj && Math.random() < dt * 1.2) { S.piso += Math.sign(S.pisoObj - S.piso); if (S.piso === S.pisoObj && S.piso === 4) { SON.ding(); S.cabinaHasta = t + 2.5; } }
    S.cabina += Math.sign((S.cabinaHasta > t ? 1 : 0) - S.cabina) * Math.min(1, dt * 1.5);
    S.cabina = Math.max(0, Math.min(1, S.cabina));
    // algo pasa por delante de la luz de debajo de la puerta
    if (S.sombraPuerta > 0) S.sombraPuerta -= dt; else if (S.estado === 'llaves' && Math.random() < dt * .03) S.sombraPuerta = 1.2;

    // dibujar
    botones = [];
    g.save();
    if (S.estado === 'entrar') S.zoom = Math.min(1, S.zoom + dt * (S.abre > .9 ? .7 : 0) * vel);
    const z = 1 + Math.pow(S.zoom, 2) * 5; g.translate(170, 92); g.scale(z, z); g.translate(-170, -92);
    pared(); suelo(); lampara(t); ascensor(t); ventana(t); interruptor(t); puerta(t); felpudo(t);
    iluminar(t);
    g.restore();
    if (S.estado === 'meter' && S.vuelo >= 0) {
      // la llave en vuelo: de la mano a la cerradura, y gira
      const k = Math.min(1, S.vuelo / .55), x = 60 + (184 - 60) * k * k, y = 156 + (96 - 156) * k, giro = S.vuelo > .55 ? Math.min(1, (S.vuelo - .55) / .3) : 0;
      const largo = Math.round(14 * (1 - giro)) + 2;
      r(x - largo, y, largo, 3, '#c8a850'); r(x - largo, y, largo, 1, '#f0d880'); r(x - largo - 3, y - 2, 4, 7, '#c8a850');
    }
    llavero(t);
    if (S.estado !== 'entrar') cerca(t);
    // el mensaje, arriba
    if (S.msg && S.estado !== 'entrar') {
      // de pie (móvil), la escena se recorta a los lados: el mensaje se parte para caber en lo que se ve
      const l = Fuente.lineas(S.msg, Math.min(280, VIS.x1 - VIS.x0 - 14));
      l.forEach((q, i) => { const w = Fuente.ancho(q.s); r((W - w) / 2 - 4, 12 + i * 11, w + 8, 11, 'rgba(0,0,0,.7)'); tx(q.s, (W - w) / 2, 14 + i * 11, '#f4f0e0'); });
    }
    if (S.estado !== 'entrar' && S.estado !== 'oscuro' && !tactil) tx('Enter: seguir    Esc: atrás', W - Fuente.ancho('Enter: seguir    Esc: atrás') - 4, H - 10, 'rgba(200,210,220,.55)');
    if (S.estado === 'oscuro' && Math.floor(t * 1.5) % 2) centro(tactil ? 'Toca la pared' : 'Toca la pared o pulsa una tecla', H - 14, 'rgba(255,170,80,.7)');
    // al cruzar la puerta: el brillo del monitor lo llena todo y empieza el juego
    if (S.estado === 'entrar' && S.zoom > .55) {
      g.fillStyle = `rgba(6,18,28,${Math.min(1, (S.zoom - .55) / .4)})`; g.fillRect(0, 0, W, H);
      if (S.zoom >= 1 && !S.fuera) { S.fuera = true; setTimeout(() => location.replace('juego.html'), 250); }
    }
    // a la ventana del navegador, con píxeles enteros
    vg.imageSmoothingEnabled = false;
    vg.fillStyle = '#020306'; vg.fillRect(0, 0, vista.width, vista.height);
    const k = escala(), ox = (vista.width - W * k) >> 1, oy = (vista.height - H * k) >> 1;
    vg.drawImage(c, ox, oy, W * k, H * k);
    // viñeta y líneas, como en el monitor
    vg.fillStyle = 'rgba(0,0,0,.12)'; for (let y = oy; y < oy + H * k; y += Math.max(2, k)) vg.fillRect(ox, y, W * k, 1);
    requestAnimationFrame(cuadro);
  }
  // píxeles enteros si caben al menos dos por píxel; en pantallas pequeñas (móvil), lo que quepa.
  // De pie, la escena se recorta a los lados para que la puerta y lo que se escribe se vean grandes
  const escala = () => {
    const de_pie = vista.width < vista.height, m = Math.min(vista.width / (de_pie ? 210 : W), vista.height / H);
    return m >= 2 ? Math.floor(m) : m;
  };
  function medir() {
    const d = Math.min(2, devicePixelRatio || 1), vv = window.visualViewport;
    // con el teclado del móvil abierto, solo cuenta lo que queda visible por encima
    const ancho = vv ? vv.width : innerWidth, alto = vv ? vv.height : innerHeight;
    vista.width = Math.round(ancho * d); vista.height = Math.round(alto * d);
    const k = escala();
    Object.assign(vista.style, { width: ancho + 'px', height: alto + 'px', top: (vv ? vv.offsetTop : 0) + 'px' });
    vista._k = k / d; vista._ox = ((vista.width - W * k) >> 1) / d; vista._oy = ((vista.height - H * k) >> 1) / d + (vv ? vv.offsetTop : 0);
    VIS.x0 = Math.max(0, -vista._ox / vista._k); VIS.x1 = Math.min(W, VIS.x0 + ancho / vista._k);
    vg.imageSmoothingEnabled = false;
  }
  medir(); addEventListener('resize', medir); window.visualViewport?.addEventListener('resize', medir); window.visualViewport?.addEventListener('scroll', medir);
  ir('oscuro');
  requestAnimationFrame(cuadro);
})();
