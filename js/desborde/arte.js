/* DESBORDE · Arte: iconos, cartas y fichas, dibujados por código y guardados en caché.
   Un programa nuevo necesita su icono de 16x16 en la tabla PROG (si falta, sale uno genérico). */
(D => {
  const B = '#ffffff', N = '#101418', G = '#c0c8d0', GO = '#788490', AZ = '#2c78d8', AZC = '#90ccff', R = '#e04030', V = '#30b050', VC = '#a0f0a0', AM = '#ffd048', NA = '#f08828', MO = '#a858d8', CI = '#40d0e0', M = '#8c5c30';
  const L = (fn, c) => Iconos.lienzo(16, fn, c);
  const vent = (k, c = AZ) => { k.r(1, 2, 14, 12, G); k.r(2, 3, 12, 2, c); k.r(2, 6, 12, 7, B); }; // ventanita
  const engr = (k, cx, cy, c) => { k.disco(cx, cy, 3, c); for (const [a, b] of [[0, -4], [0, 4], [-4, 0], [4, 0], [-3, -3], [3, 3], [-3, 3], [3, -3]]) k.r(cx + a, cy + b, 1, 1, c); k.r(cx, cy, 1, 1, N); };

  const PROG = {
    calculadora: k => { k.r(3, 1, 10, 14, GO); k.r(4, 2, 8, 3, VC); for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) k.r(4 + i * 3, 7 + j * 3, 2, 2, i === 2 ? NA : B); },
    notas: k => { k.r(3, 2, 10, 13, '#fff8c0'); k.r(3, 2, 10, 2, AZ); for (let i = 0; i < 4; i++) k.r(5, 6 + i * 2, 6 - (i & 1) * 2, 1, GO); k.l(9, 13, 14, 7, NA); },
    buscaminas: k => { k.r(1, 1, 14, 14, G); k.disco(8, 8, 4, N); k.l(8, 2, 8, 14, N); k.l(2, 8, 14, 8, N); k.p(N, 4, 4, 12, 12, 4, 12, 12, 4); k.r(6, 6, 2, 2, B); },
    solitario: k => { k.r(2, 3, 8, 11, '#208040'); k.r(5, 1, 9, 13, B); k.p(R, 7, 3); k.l(9, 5, 7, 7, R); k.l(9, 5, 11, 7, R); k.r(8, 6, 3, 2, R); k.l(7, 8, 9, 10, R); k.l(11, 8, 9, 10, R); },
    reloj: k => { k.disco(8, 8, 6, GO); k.disco(8, 8, 5, B); k.l(8, 8, 8, 4, N); k.l(8, 8, 11, 9, R); },
    papelera: k => { k.r(3, 3, 10, 2, G); k.r(4, 5, 8, 10, GO); k.r(5, 6, 1, 8, B); k.r(8, 6, 1, 8, G); k.r(6, 8, 5, 1, V); k.r(6, 11, 5, 1, V); k.p(V, 10, 7, 6, 12); },
    ventilador: k => { k.r(6, 1, 4, 2, G); k.r(4, 3, 8, 12, G); k.r(5, 4, 6, 10, '#205030'); k.r(5, 8, 6, 6, V); k.r(5, 8, 2, 6, VC); },
    impresora: k => { k.r(4, 1, 8, 6, B); k.r(5, 3, 6, 1, GO); k.r(1, 6, 14, 6, G); k.r(1, 10, 14, 2, GO); k.r(12, 7, 2, 1, V); k.r(4, 10, 8, 5, B); k.r(5, 12, 5, 1, AZ); },
    paint: k => { k.disco(7, 8, 6, '#d8a868'); k.r(4, 5, 2, 2, R); k.r(8, 4, 2, 2, AM); k.r(4, 9, 2, 2, AZ); k.r(8, 10, 2, 2, V); k.l(15, 2, 10, 9, M); },
    multimedia: k => { k.disco(8, 8, 6, AZ); k.disco(8, 7, 4, '#58a0f0'); for (let i = 0; i < 4; i++) k.r(7 + i, 5 + i, 1, 7 - i * 2, B); },
    tareas: k => { k.r(1, 2, 14, 12, G); k.r(2, 3, 12, 10, '#082810'); k.l(2, 10, 5, 6, '#40ff60'); k.l(5, 6, 8, 10, '#40ff60'); k.l(8, 10, 11, 4, '#40ff60'); k.l(11, 4, 13, 8, '#40ff60'); },
    modem: k => { k.r(1, 8, 14, 5, '#d8d0b8'); k.r(3, 10, 1, 1, R); k.r(5, 10, 1, 1, V); k.r(7, 10, 1, 1, V); k.l(12, 7, 12, 1, GO); k.p(CI, 9, 3, 8, 4, 9, 5, 14, 3, 15, 4, 14, 5); },
    acceso: k => { k.r(2, 2, 12, 12, B); k.l(5, 11, 10, 6, AZ); k.l(6, 11, 11, 6, AZ); k.r(7, 5, 5, 2, AZ); k.r(10, 5, 2, 5, AZ); },
    protector: k => { k.r(1, 2, 14, 10, GO); k.r(2, 3, 12, 8, N); k.l(3, 9, 7, 4, MO); k.l(7, 4, 12, 8, CI); k.l(12, 8, 5, 8, AM); k.r(5, 13, 6, 1, G); },
    mascota: k => { k.disco(8, 9, 5, AM); k.r(3, 2, 3, 4, AM); k.r(10, 2, 3, 4, AM); k.r(5, 8, 2, 2, N); k.r(9, 8, 2, 2, N); k.r(7, 11, 2, 1, R); },
    contactos: k => { k.r(2, 1, 12, 14, AZ); k.r(4, 2, 9, 12, B); k.disco(8, 5, 2, '#f0b890'); k.r(5, 9, 7, 4, V); k.p(AM, 14, 3, 14, 6, 14, 9); },
    cuentagotas: k => { k.l(4, 12, 10, 6, CI); k.l(5, 12, 11, 6, CI); k.r(9, 4, 4, 4, N); k.r(11, 2, 3, 3, N); k.r(2, 13, 2, 2, CI); },
    antivirus: k => { k.r(2, 2, 12, 7, V); k.r(3, 9, 10, 2, V); k.r(5, 11, 6, 2, V); k.r(7, 13, 2, 1, V); k.r(2, 2, 6, 7, '#60d878'); k.l(5, 6, 7, 9, B); k.l(7, 9, 11, 4, B); },
    gusano: k => { for (let i = 0; i < 5; i++) k.disco(3 + i * 2.5 | 0, 10 + Math.round(Math.sin(i * 1.6) * 2), 2, i % 2 ? '#78c038' : '#a0e050'); k.r(12, 7, 1, 1, R); k.r(14, 7, 1, 1, R); },
    ordenar: k => { [R, AM, V, AZ].forEach((c, i) => k.r(2 + i * 3, 11 - i * 3, 3, 4 + i * 3, c)); },
    compresor: k => { k.r(3, 1, 10, 14, AM); k.r(7, 1, 2, 10, GO); for (let i = 0; i < 5; i++) k.p(N, 7 + i % 2, 1 + i * 2); k.r(6, 10, 4, 4, G); k.r(7, 11, 2, 2, N); },
    hoja: k => { k.r(1, 1, 14, 14, B); k.r(1, 1, 14, 3, V); for (let i = 0; i < 3; i++) { k.r(1, 6 + i * 3, 14, 1, G); k.r(5 + i * 4, 4, 1, 11, G); } k.r(6, 7, 3, 2, VC); },
    overclock: k => { k.disco(8, 9, 6, N); k.disco(8, 9, 5, B); k.r(3, 10, 11, 5, GO); k.l(8, 9, 12, 5, R); k.r(3, 8, 2, 1, V); k.r(8, 4, 1, 2, AM); },
    liquida: k => { k.r(7, 1, 2, 2, CI); k.r(6, 3, 4, 3, CI); k.disco(8, 10, 4, CI); k.r(5, 8, 2, 4, B); },
    hexeditor: k => { vent(k, MO); k.r(3, 7, 3, 1, AZ); k.r(7, 7, 3, 1, R); k.r(11, 7, 2, 1, AZ); k.r(3, 9, 3, 1, R); k.r(7, 9, 3, 1, AZ); k.r(3, 11, 3, 1, AZ); k.r(7, 11, 3, 1, AZ); k.r(11, 11, 2, 1, R); },
    binario: k => { k.r(1, 1, 14, 14, '#082810'); k.r(3, 3, 4, 10, '#40ff60'); k.r(4, 4, 2, 8, '#082810'); k.r(10, 3, 2, 10, '#40ff60'); k.r(9, 4, 1, 1, '#40ff60'); k.r(9, 12, 4, 1, '#40ff60'); },
    cache: k => { k.r(1, 4, 14, 8, '#186838'); for (let i = 0; i < 3; i++) k.r(2 + i * 4, 5, 3, 4, N); for (let i = 0; i < 6; i++) k.r(2 + i * 2, 12, 1, 2, AM); },
    mineria: k => { k.disco(8, 8, 6, AZ); k.r(5, 3, 4, 3, V); k.r(8, 7, 5, 4, V); k.r(4, 9, 3, 3, V); k.p(AM, 1, 1, 14, 2, 2, 14, 14, 13); },
    p2p: k => { k.l(4, 4, 12, 5, GO); k.l(4, 4, 7, 12, GO); k.l(12, 5, 7, 12, GO); k.disco(4, 4, 2, AZ); k.disco(12, 5, 2, V); k.disco(7, 12, 2, NA); },
    prueba: k => { k.r(3, 1, 10, 2, M); k.r(3, 13, 10, 2, M); k.r(4, 3, 8, 3, AZC); k.r(6, 6, 4, 2, AM); k.r(7, 8, 2, 2, AM); k.r(4, 10, 8, 3, AM); },
    cadenacorreo: k => { k.r(1, 4, 14, 9, B); k.l(1, 4, 8, 9, GO); k.l(14, 4, 8, 9, GO); k.r(11, 2, 4, 4, R); },
    curioso: k => { k.l(8, 8, 14, 14, M); k.l(9, 8, 14, 13, M); k.disco(6, 6, 5, GO); k.disco(6, 6, 4, AZC); k.r(4, 4, 2, 2, B); },
    copiaseg: k => { k.r(2, 2, 12, 12, '#304898'); k.r(5, 2, 6, 4, G); k.r(8, 3, 2, 2, N); k.r(4, 8, 8, 6, B); k.r(5, 10, 6, 1, GO); },
    corrector: k => { k.l(2, 10, 4, 3, AZ); k.l(6, 10, 4, 3, AZ); k.r(3, 7, 3, 1, AZ); k.r(9, 3, 1, 7, AZ); k.r(10, 3, 3, 1, AZ); k.r(10, 6, 3, 1, AZ); k.r(10, 9, 3, 1, AZ); k.r(13, 4, 1, 2, AZ); k.r(13, 7, 1, 2, AZ); for (let i = 0; i < 13; i++) k.r(1 + i, 12 + i % 2, 1, 1, R); },
    espejo: k => { k.r(7, 1, 2, 14, AZC); for (let i = 0; i < 5; i++) { k.r(1 + i, 8 - i, 1, 1 + i * 2, MO); k.r(14 - i, 8 - i, 1, 1 + i * 2, '#d8a8f8'); } },
    salto: k => { k.l(2, 12, 5, 5, V); k.l(5, 5, 8, 12, V); k.l(8, 12, 11, 5, V); k.l(11, 5, 13, 10, V); k.r(11, 10, 4, 1, V); k.r(12, 11, 2, 1, V); k.r(1, 13, 3, 2, GO); k.r(7, 13, 3, 2, GO); },
    llavero: k => { k.disco(5, 5, 4, AM); k.r(4, 4, 2, 2, N); k.l(7, 7, 13, 13, AM); k.l(8, 7, 14, 13, AM); k.r(11, 13, 2, 1, AM); k.r(9, 11, 1, 2, AM); },
    minimo: k => { vent(k, GO); k.r(3, 10, 5, 1, N); k.r(3, 7, 1, 1, N); k.r(4, 8, 1, 1, N); },
    cortafuegos: k => { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) k.r(1 + i * 4 - (j % 2) * 2, 8 + j * 2, 3, 1, '#c85838'); k.r(6, 2, 4, 6, NA); k.r(7, 1, 1, 3, NA); k.r(7, 4, 2, 4, AM); },
    inventario: k => { for (let i = 0; i < 3; i++) { k.r(2, 2 + i * 4, 12, 3, [AZ, V, NA][i]); k.r(6, 3 + i * 4, 4, 1, B); } },
    ensamblador: k => { engr(k, 5, 6, NA); engr(k, 11, 10, AZ); },
    puerto: k => { k.r(1, 4, 14, 8, AZ); k.r(3, 5, 10, 6, G); for (let i = 0; i < 5; i++) { k.r(4 + i * 2, 6, 1, 1, N); if (i < 4) k.r(5 + i * 2, 9, 1, 1, N); } },
    emulador: k => { k.r(2, 3, 12, 9, MO); k.r(4, 5, 5, 5, VC); k.r(11, 5, 2, 2, R); k.r(11, 8, 2, 2, AM); k.r(6, 12, 4, 2, GO); },
    restaura: k => { k.disco(8, 8, 6, V); k.disco(8, 8, 4, B); k.r(8, 1, 7, 6, V); k.borra(12, 1, 4, 3); k.l(8, 8, 8, 5, N); k.l(8, 8, 10, 8, N); },
    multitarea: k => { k.r(1, 1, 9, 8, AZ); k.r(2, 3, 7, 5, B); k.r(4, 4, 9, 8, V); k.r(5, 6, 7, 5, B); k.r(7, 7, 8, 8, NA); k.r(8, 9, 6, 5, B); },
    recursion: k => { k.r(1, 1, 14, 14, AZ); k.r(2, 3, 12, 11, B); k.r(4, 5, 9, 8, MO); k.r(5, 7, 7, 5, B); k.r(7, 8, 4, 3, R); },
    fuga: k => { k.r(1, 3, 14, 6, '#186838'); k.r(3, 4, 4, 3, N); k.r(9, 4, 4, 3, N); k.r(5, 10, 2, 3, CI); k.r(10, 10, 2, 4, CI); k.r(7, 13, 1, 2, CI); },
    cero: k => { k.l(8, 1, 8, 15, AZC); k.l(1, 8, 15, 8, AZC); k.l(3, 3, 13, 13, AZC); k.l(13, 3, 3, 13, AZC); k.r(7, 7, 3, 3, B); },
    fusion: k => { k.disco(8, 8, 6, AM); k.r(7, 7, 2, 2, N); for (const [a, b] of [[6, 2], [2, 9], [10, 9]]) k.r(a, b, 4, 3, N); },
    papiro: k => { k.disco(8, 8, 6, '#58b048'); k.disco(8, 8, 4, B); k.l(8, 8, 8, 5, N); k.l(8, 8, 6, 9, N); k.r(1, 7, 3, 3, '#58b048'); },
    desbordeexe: k => logo(k, 0, 0),
    adaexe: k => { k.r(1, 1, 14, 14, N); k.l(3, 12, 7, 3, NA); k.l(8, 3, 12, 12, NA); k.l(4, 12, 8, 3, AM); k.l(7, 3, 11, 12, AM); k.r(5, 9, 6, 1, NA); },
  };
  // Logotipo: cuatro barras que se salen del marco
  function logo(k, x, y) { k.r(x + 1, y + 5, 14, 10, '#0c3c70'); k.r(x + 2, y + 6, 12, 8, '#1858a0'); [[3, 9, CI], [6, 7, V], [9, 3, AM], [12, 1, R]].forEach(([a, b, c]) => { k.r(x + a - 1, y + b, 3, 14 - b, c); k.r(x + a - 1, y + b, 1, 14 - b, '#ffffffa0'); }); }

  /* --- Iconos del sistema --- */
  Iconos.g.cartaajuste = Iconos.g.juego; Iconos.p.cartaajuste = Iconos.p.juego; // el mando era de la carta de ajuste
  const grande = im => Iconos.lienzo(32, k => {
    k.r(2, 8, 28, 22, '#a8c8e0'); k.r(2, 8, 28, 1, B); k.r(2, 8, 1, 22, B); k.r(4, 11, 24, 17, '#0c3c70'); k.trama(4, 11, 24, 6, '#1c64b0'); k.r(2, 29, 28, 1, GO);
    [[6, 19, '#40d0e0', '#b0f8ff'], [12, 14, '#30b050', '#b0ffb8'], [18, 6, '#ffc030', '#fff0a0'], [24, 1, '#e84830', '#ffb0a0']].forEach(([x, y, c, d]) => { k.r(x, y, 5, 27 - y, c); k.r(x, y, 5, 1, d); k.r(x, y, 1, 27 - y, d); });
  });
  Iconos.g.juego = grande(); Iconos.p.juego = L(k => logo(k, 0, 0));
  Iconos.g.sucesos = Iconos.lienzo(32, k => { k.r(5, 2, 22, 27, B); k.r(5, 2, 3, 27, '#c03030'); k.r(26, 3, 1, 26, G); for (let i = 0; i < 4; i++) { k.disco(12, 7 + i * 6, 2, ['#2c78d8', '#f0b020', '#e04030', '#2c78d8'][i]); k.r(16, 6 + i * 6, 8, 1, GO); k.r(16, 8 + i * 6, 5, 1, G); } });
  Iconos.p.sucesos = L(k => { k.r(2, 1, 12, 14, B); k.r(2, 1, 2, 14, '#c03030'); [AZ, AM, R].forEach((c, i) => { k.r(5, 3 + i * 4, 2, 2, c); k.r(8, 4 + i * 4, 5, 1, GO); }); });
  Iconos.g.ada = Iconos.lienzo(32, k => { k.r(2, 4, 28, 24, G); k.r(2, 4, 28, 1, B); k.r(4, 6, 24, 20, '#0c0c14'); for (let i = 0; i < 3; i++) { k.l(8 + i, 22, 14 + i, 9, i < 2 ? NA : AM); k.l(15 + i, 9, 21 + i, 22, i < 2 ? NA : AM); } k.r(12, 17, 9, 2, NA); k.r(24, 20, 2, 3, AM); });
  Iconos.p.ada = L(PROG.adaexe);

  /* --- Fichas --- */
  const cache = new Map();
  function hecho(clave, w, h, fn) {
    let c = cache.get(clave);
    if (!c) {
      c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
      fn(g, (x, y, a, b, col) => { g.fillStyle = col; g.fillRect(x, y, a, b); });
      cache.set(clave, c);
    }
    return c;
  }
  const ctr = (g, s, x, y, w, c, o = {}) => Fuente.texto(g, s, x + Math.floor((w - Fuente.ancho(s, o.negrita) * (o.escala || 1)) / 2), y, c, o);
  const placa = (g, r, w, h, borde, c1, c2) => { r(2, 0, w - 4, h, borde); r(0, 2, w, h - 4, borde); r(1, 1, w - 2, h - 2, borde); g.drawImage(Fondos.degradado(w - 4, h - 2, c1, c2, true, 7), 2, 1); g.drawImage(Fondos.degradado(w - 2, h - 4, c1, c2, true, 7), 1, 2); };
  const GLIFO = {
    dato: r => [0, 1, 2].forEach(i => { r(0, i * 3, 7, 2, B); r(5, i * 3, 1, 1, '#00000060'); }),
    archivo: r => { r(0, 0, 5, 8, B); r(5, 2, 2, 6, B); r(5, 0, 1, 1, B); r(2, 3, 3, 1, '#00000060'); r(2, 5, 3, 1, '#00000060'); },
    proceso: r => { for (let i = 0; i < 4; i++) r(i * 2, i, 2, 8 - i * 2, B); },
    senal: r => { [[0, 3], [1, 1], [2, 0], [3, 2], [4, 5], [5, 7], [6, 5]].forEach(([x, y]) => r(x, y, 1, 2, B)); },
  };
  const SIGLA = { comprimida: 'ZIP', cifrada: 'CIF', enlazada: 'LNK', residente: 'TSR', volatil: 'VOL', licenciada: 'LIC', refrigerada: 'FRI', acelerada: 'ACE', indexada: 'IDX', corrupta: 'ERR' };

  D.Arte = {
    CW: 40, CH: 56, PW: 36, PH: 44, OW: 42, OH: 26,
    // carta de juego. v = valor que se enseña (puede no ser el suyo si hay una anomalía)
    carta(c, { oculta = false, v = c.v } = {}) {
      if (oculta) return hecho('dorso', 40, 56, (g, r) => {
        placa(g, r, 40, 56, '#0c1c30', '#3c88c0', '#0c3058');
        for (let j = 0; j < 12; j++) for (let i = 0; i < 8; i++) if ((i + j) % 2) r(4 + i * 4, 4 + j * 4, 2, 2, '#ffffff20');
        g.drawImage(Iconos.p.juego, 12, 20); r(2, 1, 36, 20, '#ffffff20');
      });
      return hecho(['c', v, c.t, c.f, c.e, !!c.temporal].join(), 40, 56, (g, r) => {
        if (c.e) {
          placa(g, r, 40, 56, '#080c14', '#3c4858', '#141c28');
          for (let i = 0; i < 6; i++) { r(0, 8 + i * 7, 2, 3, AM); r(38, 8 + i * 7, 2, 3, AM); }
          r(4, 16, 32, 24, '#04080c'); r(4, 16, 32, 1, '#5c6c80');
          const s = D.ESPECIALES[c.e].sigla, e = s.length < 4 ? (s.length === 1 ? 3 : 2) : 1;
          ctr(g, s, 4, 28 - 3 * e - Math.floor(3.5 * e), 32, '#60ffa0', { negrita: e === 1, escala: e });
          r(4, 1, 32, 12, '#ffffff18'); for (let i = 0; i < 4; i++) r(9 + i * 6, 46, 4, 3, '#2c3848');
        } else {
          const t = D.TIPOS[c.t];
          placa(g, r, 40, 56, '#141c28', '#ffffff', t.claro);
          r(2, 1, 36, 11, t.color); r(1, 2, 38, 10, t.color); r(2, 1, 36, 5, '#ffffff50'); r(1, 12, 38, 1, t.oscuro);
          g.save(); g.translate(4, 2); GLIFO[c.t](r); g.restore();
          ctr(g, D.HEX[v], 1, 6, 40, '#ffffff', { escala: 4 }); ctr(g, D.HEX[v], 0, 5, 40, t.oscuro, { escala: 4 });
          for (let i = 0; i < 4; i++) { const on = v >> 3 - i & 1; r(8 + i * 6, 48, 5, 4, t.oscuro); r(9 + i * 6, 49, 3, 2, on ? '#ffffff' : t.color); } // el valor en binario
        }
        if (c.f) {
          const f = D.FORMATOS[c.f];
          for (const [a, b, w, h] of [[2, 1, 36, 1], [2, 54, 36, 1], [1, 2, 1, 52], [38, 2, 1, 52], [2, 2, 1, 52], [37, 2, 1, 52]]) r(a, b, w, h, f.color);
          r(16, 2, 21, 9, '#101820'); ctr(g, SIGLA[c.f], 16, 0, 22, f.color);
        }
        if (c.f === 'corrupta') {
          const im = g.getImageData(0, 0, 40, 56), d = im.data;
          for (let i = 0; i < d.length; i += 4) { const l = d[i] * .3 + d[i + 1] * .6 + d[i + 2] * .1; d[i] = l * .8; d[i + 1] = l * .74; d[i + 2] = l * .82; }
          g.putImageData(im, 0, 0);
          for (let i = 0; i < 6; i++) { const y = 13 + (i * 17 + (c.v || 0) * 5) % 38, a = 1 + i % 3; g.drawImage(g.canvas, 2, y, 36, a, 2 + (i % 2 ? 4 : -3), y, 36, a); }
          for (let i = 0; i < 16; i++) r(3 + (i * 23 + c.v * 7) % 33, 14 + (i * 31) % 38, 2, 1, i % 3 ? '#1c1820' : '#e040a0');
        }
        if (c.temporal) for (let y = 0; y < 56; y += 2) r(2, y, 36, 1, '#ffffff38');
      });
    },
    programa(id) {
      return hecho('p' + id, 36, 44, (g, r) => {
        const p = D.PROGRAMAS[id], c = D.RAREZAS[p.r].color;
        placa(g, r, 36, 44, '#0c1420', '#e8f4fc', '#88a8c0'); r(2, 1, 32, 2, c); r(1, 2, 34, 2, c); r(2, 4, 32, 14, '#ffffff58'); r(1, 42, 34, 1, c);
        g.drawImage(this.icono(id), 2, 4, 32, 32);
      });
    },
    icono(id) { return hecho('i' + id, 16, 16, g => { g.drawImage(L(PROG[id] || (k => vent(k))), 0, 0); }); },
    desconocido(w, h) { return hecho('?' + w + h, w, h, (g, r) => { placa(g, r, w, h, '#0c1420', '#506070', '#283440'); ctr(g, '?', 0, (h >> 1) - 13, w, '#90a0b0', { escala: 2 }); }); },
    op(id) {
      return hecho('o' + id, 42, 26, (g, r) => {
        const o = D.OPERACIONES[id];
        placa(g, r, 42, 26, '#0c1420', '#404c5c', '#101820'); r(3, 3, 36, 4, '#ffffff18'); r(3, 22, 36, 1, D.RAREZAS[o.rareza].color);
        ctr(g, o.sigla, 0, 5, 42, o.min ? '#80e8ff' : '#ffd870', { negrita: Fuente.ancho(o.sigla, true) < 36 });
      });
    },
    hw(id) {
      return hecho('h' + id, 42, 34, (g, r) => {
        const h = D.HARDWARE[id], d = !!h.dura;
        placa(g, r, 42, 30, '#081408', d ? '#3c70a8' : '#38a058', d ? '#143860' : '#0c5028');
        for (let i = 0; i < 9; i++) r(4 + i * 4, 28, 2, 5, AM);
        r(4, 4, 6, 4, '#101418'); r(32, 4, 6, 4, '#101418'); r(13, 5, 16, 1, '#ffffff40'); r(3, 11, 36, 12, '#080c10');
        ctr(g, h.sigla, 3, 9, 36, d ? '#a0e0ff' : '#b0ffb0', { negrita: Fuente.ancho(h.sigla, true) < 34 });
      });
    },
    raro(id) {
      return hecho('r' + id, 36, 44, (g, r) => {
        const e = D.RAROS[id]; let s = 0; for (const c of id) s += c.charCodeAt(0);
        r(1, 0, 25, 44, '#0c1420'); r(0, 1, 36, 42, '#0c1420'); r(2, 1, 24, 42, '#f0e8f4'); r(1, 2, 34, 40, '#f0e8f4'); g.clearRect(27, 0, 9, 8); r(26, 1, 1, 8, '#0c1420'); r(26, 8, 9, 1, '#0c1420'); for (let i = 0; i < 8; i++) r(27, 1 + i, i, 1, '#b8a8c8');
        for (let i = 0; i < 9; i++) r(4 + (s * (i + 3)) % 7, 5 + i * 2, 4 + (s * (i + 1) * 7) % 16, 1, i % 4 === s % 4 ? '#e040a0' : '#a898b8');
        r(1, 27, 34, 11, '#702888'); ctr(g, e.ext, 1, 26, 35, '#ffe0ff', { negrita: true });
      });
    },
    paquete(t) {
      return hecho('k' + t, 42, 42, (g, r) => {
        const c = { cartas: ['#58a8f0', '#143c80'], ops: ['#58d8d0', '#106068'], programas: ['#f0b050', '#904810'], raros: ['#c080e0', '#481860'] }[t];
        placa(g, r, 42, 42, '#0c1420', c[0], c[1]); r(1, 2, 5, 38, '#00000040'); r(8, 3, 31, 12, '#ffffff38');
        g.fillStyle = '#e8f0f8'; for (let y = -10; y <= 10; y++) { const a = Math.round(Math.sqrt(105 - y * y)); g.fillRect(23 - a, 24 + y, a * 2, 1); } r(21, 22, 5, 4, c[1]); r(16, 17, 6, 2, '#ffc0e0'); r(25, 29, 6, 2, '#b0f0ff');
        ctr(g, D.PAQUETES[t].sigla, 6, 1, 36, '#ffffff', { negrita: true });
      });
    },
    glifo(g, t, x, y, color) { g.save(); g.translate(x, y); g.fillStyle = color; g.fillRect(-1, -1, 9, 10); GLIFO[t]((a, b, w, h, c) => { g.fillStyle = c; g.fillRect(a, b, w, h); }); g.restore(); },
  };
})(Desborde);
