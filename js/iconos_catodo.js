/* Iconos de Catodo-95: programas del juego, tipos de archivo y unidades. Pixel art por código.
   Los de tipo de archivo son una hoja con un emblema de 16x16, como en los programas de la época. */
(() => {
  const N = '#000000', B = '#ffffff', G = '#c0c0c0', GC = '#dfdfdf', GO = '#808080', AZ = '#2c78d8', AZC = '#90ccff', R = '#e04030', V = '#30b050', VC = '#a0f0a0',
    AM = '#ffd048', NA = '#f08828', CI = '#7cf2ff', CIO = '#1c6c80', AB = '#ffb040', TU = '#06121c', M = '#8c5c30';
  const L = (fn, c) => Iconos.lienzo(16, fn, c), LG = (fn, c) => Iconos.lienzo(32, fn, c);
  const pagina = k => {
    k.r(6, 2, 19, 27, B); k.borra(20, 2, 5, 5);
    k.l(20, 2, 24, 6, GO); k.r(20, 3, 1, 4, G); k.r(20, 6, 5, 1, GO); k.p(G, 21, 5, 21, 4, 22, 5, 23, 5);
    k.r(24, 7, 1, 22, G); k.r(6, 28, 19, 1, G);
  };
  const minipagina = k => { k.r(3, 1, 9, 13, B); k.borra(10, 1, 2, 2); k.p(GO, 9, 1, 9, 2, 10, 3, 11, 3); };
  const ventana = (k, c = AZ) => { k.r(1, 2, 14, 12, G); k.r(2, 3, 12, 2, c); k.r(2, 6, 12, 7, B); };

  /* --- Emblemas 16x16 (también son los iconos pequeños) --- */
  const E = {
    fragmento: k => { minipagina(k); k.r(3, 7, 9, 2, CIO); k.r(4, 7, 7, 2, CI); k.r(6, 7, 3, 2, B); k.p(R, 5, 6); k.p(AZ, 9, 9); k.p(AB, 10, 12); },
    chk: k => { k.r(3, 3, 10, 11, GC); k.borra(9, 3, 4, 4); k.l(9, 3, 12, 6, GO); for (let i = 0; i < 4; i++) k.r(5 + (i % 2) * 3, 6 + i * 2, 2, 1, i % 2 ? AZ : GO); k.p(N, 4, 13, 7, 12, 10, 13, 12, 12); },
    exe: k => { ventana(k, '#3050a0'); k.r(4, 8, 8, 1, GO); k.r(4, 10, 5, 1, GO); },
    sistema: k => { minipagina(k); k.disco(8, 9, 3, GO); k.r(8, 5, 1, 1, GO); k.r(8, 13, 1, 1, GO); k.r(4, 9, 1, 1, GO); k.r(12, 9, 1, 1, GO); k.r(8, 9, 1, 1, B); },
    temporal: k => { for (let i = 0; i < 9; i += 2) { k.r(3 + i, 1, 1, 1, GO); k.r(3 + i, 13, 1, 1, GO); } for (let i = 0; i < 13; i += 2) { k.r(3, 1 + i, 1, 1, GO); k.r(11, 1 + i, 1, 1, GO); } k.r(5, 6, 5, 1, G); k.r(5, 8, 4, 1, G); },
    instalador: k => { k.r(2, 6, 12, 8, '#c89050'); k.r(2, 6, 12, 1, '#e8b878'); k.r(7, 6, 2, 8, '#a06830'); k.disco(8, 5, 4, GC); k.disco(8, 5, 3, '#d0e8f8'); k.r(8, 5, 1, 1, GO); k.p(CI, 6, 3, 10, 7); },
    config: k => { minipagina(k); k.r(4, 4, 1, 1, AZ); k.r(5, 4, 4, 1, AZ); k.r(5, 7, 5, 1, GO); k.r(5, 9, 4, 1, GO); k.r(5, 11, 5, 1, GO); k.r(4, 7, 1, 1, NA); k.r(4, 9, 1, 1, NA); k.r(4, 11, 1, 1, NA); },
    audio: k => { k.r(3, 6, 2, 4, GO); k.r(5, 5, 1, 6, GO); k.r(6, 4, 1, 8, GO); k.p(AZ, 9, 6, 10, 7, 10, 8, 9, 9, 11, 4, 12, 5, 13, 6, 13, 7, 13, 8, 13, 9, 12, 10, 11, 11); },
    web: k => { k.disco(8, 8, 6, AZ); k.disco(8, 8, 5, '#5ca8f0'); k.r(3, 8, 11, 1, AZC); k.r(8, 3, 1, 11, AZC); k.l(5, 4, 5, 12, AZC); k.l(11, 4, 11, 12, AZC); k.r(4, 5, 3, 2, V); k.r(9, 9, 3, 3, V); },
    script: k => { minipagina(k); k.r(4, 4, 6, 1, '#808080'); k.p(V, 4, 7, 5, 8, 4, 9); k.r(7, 9, 3, 1, V); k.r(4, 11, 6, 1, GO); },
    video: k => { k.r(1, 4, 14, 9, '#1c1c20'); k.r(2, 5, 12, 7, '#2c2c34'); k.disco(5, 8, 2, '#c0c0c0'); k.disco(11, 8, 2, '#c0c0c0'); k.r(5, 8, 1, 1, '#1c1c20'); k.r(11, 8, 1, 1, '#1c1c20'); k.r(4, 11, 8, 1, '#e8e0c8'); k.r(6, 4, 4, 1, '#ffd048'); },
    grabacion: k => { k.r(2, 3, 8, 11, '#1858a0'); k.r(3, 4, 6, 9, B); k.r(6, 2, 8, 11, '#0c3c70'); k.r(7, 3, 6, 9, B); k.r(9, 5, 2, 5, AB); k.r(8, 9, 4, 1, AB); },
  };
  for (const [k, fn] of Object.entries(E)) {
    Iconos.p[k] = L(fn);
    Iconos.g[k] = LG(g => { if (['instalador', 'web', 'audio', 'exe', 'grabacion', 'video'].includes(k)) escalar(g, L(fn, false)); else { pagina(g); g.pega(L(fn, false), 8, 9); } });
  }
  // dibuja un icono de 16 al doble de tamaño (para los que no son hojas)
  function escalar(k, im) {
    const c = im.getContext('2d').getImageData(0, 0, 16, 16).data;
    k.borra(0, 0, 32, 32);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const i = (y * 16 + x) * 4; if (c[i + 3]) k.r(x * 2, y * 2, 2, 2, `rgb(${c[i]},${c[i + 1]},${c[i + 2]})`); }
  }

  /* --- Unidades --- */
  Iconos.p.disquete = L(k => { k.r(2, 2, 12, 12, '#203868'); k.r(5, 2, 6, 4, G); k.r(8, 3, 2, 2, '#203868'); k.r(4, 8, 8, 6, B); k.r(5, 10, 6, 1, AZ); k.r(5, 12, 4, 1, GO); });
  Iconos.g.disquete = LG(k => { k.r(4, 4, 24, 24, '#203868'); k.r(4, 4, 23, 1, '#4060a0'); k.r(10, 4, 12, 8, G); k.r(10, 4, 12, 1, B); k.r(17, 6, 3, 5, '#203868'); k.r(8, 16, 16, 12, B); k.r(10, 19, 12, 1, AZ); k.r(10, 22, 9, 1, GO); k.r(10, 25, 11, 1, GO); k.r(5, 26, 2, 2, N); });
  Iconos.p.discod = L(k => { k.r(2, 4, 12, 2, B); k.caja(1, 6, 14, 5); k.p(CI, 12, 8); k.r(3, 8, 5, 1, CIO); });
  Iconos.g.discod = LG(k => {
    k.caja(2, 12, 28, 11); k.r(3, 10, 26, 2, GC); k.r(5, 8, 22, 2, B); k.r(3, 19, 26, 1, GO); k.r(3, 20, 26, 1, B);
    k.r(5, 15, 10, 2, CIO); k.r(24, 15, 3, 2, CI); k.p(B, 24, 15);
  });

  /* --- Programas --- */
  Iconos.p.tareas = L(k => { k.r(1, 2, 14, 12, G); k.r(2, 3, 12, 10, '#082810'); k.l(2, 10, 5, 6, '#40ff60'); k.l(5, 6, 8, 10, '#40ff60'); k.l(8, 10, 11, 4, '#40ff60'); k.l(11, 4, 13, 8, '#40ff60'); });
  Iconos.g.tareas = LG(k => {
    k.caja(2, 3, 28, 22); k.r(4, 5, 24, 18, '#06200c');
    for (let i = 0; i < 4; i++) k.r(4, 8 + i * 4, 24, 1, '#0c3818');
    const pts = [[4, 18], [8, 16], [11, 19], [14, 10], [18, 14], [21, 8], [24, 12], [27, 9]];
    for (let i = 1; i < pts.length; i++) { k.l(...pts[i - 1], ...pts[i], '#40ff60'); k.l(pts[i - 1][0], pts[i - 1][1] + 1, pts[i][0], pts[i][1] + 1, '#20a038'); }
    k.r(10, 25, 12, 2, GO); k.r(7, 27, 18, 2, G);
  });
  Iconos.p.consola = L(k => { ventana(k, '#404040'); k.r(2, 6, 12, 7, TU); k.p(CI, 3, 7, 4, 8, 3, 9); k.r(6, 9, 3, 1, CI); });
  Iconos.g.consola = LG(k => {
    k.caja(2, 4, 28, 24); k.r(4, 6, 24, 3, '#404850'); k.r(5, 7, 9, 1, '#a0a8b0'); k.r(4, 10, 24, 16, TU);
    k.l(7, 13, 10, 16, CI); k.l(7, 19, 10, 16, CI); k.l(8, 13, 11, 16, CI); k.l(8, 19, 11, 16, CI); k.r(13, 19, 6, 2, CI); k.r(13, 19, 6, 1, B);
  });
  Iconos.p.sesion = L(k => { k.r(1, 1, 14, 14, '#0c1830'); k.disco(8, 7, 5, AB); k.disco(10, 5, 4, '#0c1830'); k.p(B, 3, 3, 12, 11, 5, 12); k.r(2, 13, 12, 1, CIO); });
  Iconos.g.sesion = LG(k => {
    k.caja(3, 2, 26, 20, G); k.r(5, 4, 22, 16, '#0a1428');
    k.disco(14, 12, 6, AB); k.disco(17, 9, 5, '#0a1428');
    k.p(B, 8, 6, 23, 15, 9, 17, 25, 6); k.p(CI, 21, 17, 22, 17, 24, 17);
    k.r(12, 22, 8, 2, GO); k.r(9, 24, 14, 2, G); k.r(5, 27, 22, 2, '#b8b0a0'); k.p('#00ff40', 25, 28);
  });
  Iconos.p.reproductor = L(k => { k.disco(8, 8, 6, AZ); k.disco(8, 7, 4, '#58a0f0'); for (let i = 0; i < 4; i++) k.r(7 + i, 5 + i, 1, 7 - i * 2, B); });
  Iconos.g.reproductor = LG(k => {
    k.disco(16, 16, 13, '#103870'); k.disco(16, 16, 12, AZ); k.disco(16, 14, 9, '#58a0f0'); k.r(9, 8, 8, 3, '#a8d0ff');
    for (let i = 0; i < 8; i++) k.r(13 + i, 9 + i, 1, 15 - i * 2, B);
  });
  Iconos.p.navegador = L(E.web);
  Iconos.g.navegador = LG(k => {
    k.disco(16, 16, 13, '#103870'); k.disco(16, 16, 12, '#3c8ce8'); k.disco(14, 13, 7, '#5ca8f0');
    k.r(4, 16, 25, 1, AZC); k.r(16, 4, 1, 25, AZC); for (let j = 0; j < 25; j++) { const w = Math.round(Math.sqrt(144 - (j - 12) ** 2) * .55); k.p(AZC, 16 - w, 4 + j, 16 + w, 4 + j); }
    k.r(8, 8, 5, 4, V); k.r(7, 11, 4, 3, V); k.r(18, 17, 6, 5, V); k.r(20, 22, 3, 3, V); k.r(24, 4, 6, 8, CI); k.r(25, 5, 4, 6, TU); k.p(CI, 26, 6, 27, 7);
  });

  /* --- Logotipo de Catodo-95: el punto de apagado (mismo dibujo que img/favicon.svg) --- */
  Iconos.p.logo = L(k => {
    k.r(2, 0, 12, 16, '#06121c'); k.r(0, 2, 16, 12, '#06121c'); k.r(1, 1, 14, 14, '#06121c');
    k.r(2, 1, 12, 14, '#0c2434'); k.r(1, 2, 14, 12, '#0c2434');
    k.r(2, 7, 12, 2, '#1b5a6a'); k.r(4, 7, 8, 2, '#3fb6c8'); k.r(6, 6, 4, 4, CI);
    k.p('#ff3a4a', 5, 6); k.p('#3a6aff', 10, 9); k.r(7, 7, 2, 2, B); k.p(AB, 11, 11);
  }, false);

  /* --- Recuperados del juego anterior --- */
  Iconos.g.cartaajuste = Iconos.g.juego; Iconos.p.cartaajuste = Iconos.p.juego; // el mando es de la carta de ajuste
  const logoD = (k, x, y) => { k.r(x + 1, y + 5, 14, 10, '#0c3c70'); k.r(x + 2, y + 6, 12, 8, '#1858a0'); [[3, 9, CI], [6, 7, V], [9, 3, AM], [12, 1, R]].forEach(([a, b, c]) => { k.r(x + a - 1, y + b, 3, 14 - b, c); k.r(x + a - 1, y + b, 1, 14 - b, '#ffffffa0'); }); };
  Iconos.p.juego = L(k => logoD(k, 0, 0));
  Iconos.g.juego = LG(k => { k.r(2, 10, 28, 20, '#0c3c70'); k.r(4, 12, 24, 16, '#1858a0'); [[7, 18, CI], [13, 14, V], [19, 6, AM], [25, 2, R]].forEach(([a, b, c]) => { k.r(a - 2, b, 5, 28 - b, c); k.r(a - 2, b, 1, 28 - b, '#ffffffa0'); }); });
  Iconos.g.sucesos = LG(k => { k.r(5, 2, 22, 27, B); k.r(5, 2, 3, 27, '#c03030'); k.r(26, 3, 1, 26, G); for (let i = 0; i < 4; i++) { k.disco(12, 7 + i * 6, 2, ['#2c78d8', '#f0b020', '#e04030', '#2c78d8'][i]); k.r(16, 6 + i * 6, 8, 1, GO); k.r(16, 8 + i * 6, 5, 1, G); } });
  Iconos.p.sucesos = L(k => { k.r(2, 1, 12, 14, B); k.r(2, 1, 2, 14, '#c03030'); [AZ, AM, R].forEach((c, i) => { k.r(5, 3 + i * 4, 2, 2, c); k.r(8, 4 + i * 4, 5, 1, GO); }); });
  Iconos.g.ada = LG(k => { k.r(2, 4, 28, 24, G); k.r(2, 4, 28, 1, B); k.r(4, 6, 24, 20, '#0c0c14'); for (let i = 0; i < 3; i++) { k.l(8 + i, 22, 14 + i, 9, i < 2 ? NA : AM); k.l(15 + i, 9, 21 + i, 22, i < 2 ? NA : AM); } k.r(12, 17, 9, 2, NA); k.r(24, 20, 2, 3, AM); });
  Iconos.p.ada = L(k => { k.r(1, 1, 14, 14, '#101418'); k.l(3, 12, 7, 3, NA); k.l(8, 3, 12, 12, NA); k.l(4, 12, 8, 3, AM); k.l(7, 3, 11, 12, AM); k.r(5, 9, 6, 1, NA); });
})();
