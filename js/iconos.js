/* Iconos pixel art dibujados por código, con la paleta de 16 colores de la época.
   Iconos.g.<nombre> = 32x32   ·   Iconos.p.<nombre> = 16x16
   Para usar un PNG tuyo: Iconos.g.juego = imagenCargada; */
const Iconos = (() => {
  const N = '#000000', B = '#ffffff', G = '#c0c0c0', GC = '#dfdfdf', GO = '#808080', T = '#008080', A = '#000080',
    AM = '#ffd75e', AMC = '#fff3b0', AMO = '#c8922a', R = '#e02020', V = '#00a040', C = '#00d8e8', AZ = '#1c5fd8';

  function lienzo(n, fn, contorno = true) {
    const c = document.createElement('canvas');
    c.width = c.height = n;
    const x = c.getContext('2d', { willReadFrequently: true });
    const k = {
      r(a, b, w, h, col) { x.fillStyle = col; x.fillRect(a, b, w, h); },
      p(col, ...pts) { x.fillStyle = col; for (let i = 0; i < pts.length; i += 2) x.fillRect(pts[i], pts[i + 1], 1, 1); },
      borra(a, b, w, h) { x.clearRect(a, b, w, h); },
      l(x0, y0, x1, y1, col) {
        x.fillStyle = col;
        const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
        for (let i = 0; i <= n; i++) x.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1);
      },
      // caja con luz arriba-izquierda y sombra abajo-derecha
      caja(a, b, w, h, col = G, luz = B, som = GO) {
        this.r(a, b, w, h, som); this.r(a, b, w - 1, h - 1, luz); this.r(a + 1, b + 1, w - 2, h - 2, col);
      },
      disco(cx, cy, rad, col) {
        x.fillStyle = col;
        for (let j = -rad; j <= rad; j++) for (let i = -rad; i <= rad; i++)
          if (i * i + j * j <= rad * rad + rad * .6) x.fillRect(cx + i, cy + j, 1, 1);
      },
      trama(a, b, w, h, col) { x.fillStyle = col; for (let j = 0; j < h; j++) for (let i = (j & 1); i < w; i += 2) x.fillRect(a + i, b + j, 1, 1); },
      pega(img, a, b) { x.drawImage(img, a, b); },
    };
    fn(k);
    if (contorno) {
      const d = x.getImageData(0, 0, n, n).data, op = (i, j) => i >= 0 && j >= 0 && i < n && j < n && d[(j * n + i) * 4 + 3] > 0;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (!op(i, j)) {
        if (op(i - 1, j) || op(i, j - 1)) k.p(N, i, j);
        else if (op(i + 1, j) || op(i, j + 1)) k.p('#404040', i, j);
      }
    }
    return c;
  }

  const monitor = k => {
    k.caja(6, 2, 20, 16); k.r(8, 4, 16, 12, GO); k.r(9, 5, 15, 11, B); k.r(9, 5, 14, 10, T);
    k.trama(9, 5, 14, 3, '#00a8a8'); k.p(B, 10, 6, 11, 6, 10, 7, 12, 6, 10, 8);
    k.r(12, 18, 8, 2, GO); k.r(10, 19, 12, 1, G);
  };
  const carpeta = k => {
    k.r(3, 6, 11, 3, AM); k.r(4, 6, 9, 1, AMC); k.p(AM, 14, 8);
    k.r(3, 9, 26, 17, AM); k.r(3, 9, 25, 1, AMC); k.r(3, 9, 1, 16, AMC);
    k.trama(4, 10, 23, 8, AMC); k.r(4, 25, 25, 1, AMO); k.r(28, 10, 1, 16, AMO); k.trama(12, 20, 16, 5, '#f0b840');
  };
  const pagina = k => {
    k.r(6, 2, 19, 27, B); k.borra(20, 2, 5, 5);
    k.l(20, 2, 24, 6, GO); k.r(20, 3, 1, 4, G); k.r(20, 6, 5, 1, GO); k.p(G, 21, 5, 21, 4, 22, 5, 23, 5);
    k.r(24, 7, 1, 22, G); k.r(6, 28, 19, 1, G);
  };

  const g = {
    equipo: lienzo(32, k => {
      monitor(k);
      k.caja(3, 20, 26, 9); k.r(17, 23, 9, 3, GO); k.r(17, 23, 8, 2, GC); k.r(18, 24, 6, 1, N);
      k.p('#00ff40', 6, 23); k.p(GO, 6, 25, 8, 25, 10, 25, 12, 25, 6, 26, 8, 26, 10, 26, 12, 26);
    }),
    carpeta: lienzo(32, carpeta),
    explorador: lienzo(32, k => {
      carpeta(k);
      k.disco(19, 17, 7, GO); k.disco(19, 17, 6, B); k.disco(19, 17, 5, '#9fe8f0');
      k.r(16, 14, 3, 1, B); k.r(15, 15, 1, 3, B); k.trama(19, 18, 4, 4, C);
      for (let i = 0; i < 3; i++) k.l(24 + i, 23, 29 + Math.min(i, 1), 28 - (i > 1 ? 1 : 0), i === 1 ? '#a05820' : '#703808');
    }),
    juego: lienzo(32, k => {
      // mando de consola
      k.l(16, 9, 16, 5, GO); k.l(16, 5, 20, 3, GO); k.l(20, 3, 25, 3, GO); k.l(25, 3, 28, 1, GO);
      k.r(4, 10, 24, 12, G); k.r(2, 12, 28, 9, G); k.r(1, 15, 8, 10, G); k.r(23, 15, 8, 10, G); k.r(2, 25, 5, 2, G); k.r(25, 25, 5, 2, G);
      k.r(5, 10, 22, 1, B); k.r(3, 12, 2, 1, B); k.r(2, 13, 1, 3, B); k.r(1, 16, 1, 8, B); k.r(4, 11, 2, 1, B);
      k.r(9, 21, 14, 1, GO); k.r(8, 22, 1, 3, GO); k.r(30, 16, 1, 9, GO); k.r(2, 26, 5, 1, GO); k.r(25, 26, 5, 1, GO); k.r(7, 24, 1, 2, GO);
      k.r(7, 12, 3, 9, '#303030'); k.r(4, 15, 9, 3, '#303030'); k.r(8, 13, 1, 2, GO); k.r(5, 16, 2, 1, GO);
      k.r(14, 17, 2, 1, GO); k.r(17, 17, 2, 1, GO);
      k.r(22, 12, 3, 3, AM); k.r(22, 18, 3, 3, V); k.r(19, 15, 3, 3, AZ); k.r(25, 15, 3, 3, R);
      k.p(B, 22, 12, 22, 18, 19, 15, 25, 15);
    }),
    papelera: lienzo(32, k => cubo(k, false)),
    papelerallena: lienzo(32, k => cubo(k, true)),
    texto: lienzo(32, k => {
      pagina(k);
      for (let i = 0; i < 6; i++) k.r(9, 9 + i * 3, i === 5 ? 7 : 12 - (i % 2) * 2, 1, i ? A : R);
    }),
    imagen: lienzo(32, k => {
      k.caja(2, 4, 28, 23, '#b87830', '#f0b870', '#704010'); k.r(5, 7, 22, 17, '#6cc0f8');
      k.r(5, 14, 22, 4, '#b0e0ff'); k.disco(21, 11, 2, '#ffe040');
      for (let i = 0; i < 22; i++) { const h = Math.round(5 + 3 * Math.sin(i / 4)); k.r(5 + i, 24 - h, 1, h, '#30a038'); }
      for (let i = 0; i < 22; i++) { const h = Math.round(3 + 2 * Math.cos(i / 5)); k.r(5 + i, 24 - h, 1, h, '#106828'); }
      k.r(8, 10, 5, 1, B); k.r(7, 11, 8, 1, B);
    }),
    disco: lienzo(32, k => {
      k.caja(2, 12, 28, 11); k.r(3, 10, 26, 2, GC); k.r(5, 8, 22, 2, B); k.r(3, 19, 26, 1, GO); k.r(3, 20, 26, 1, B);
      k.r(5, 15, 10, 2, GO); k.r(24, 15, 3, 2, '#00c040'); k.p('#80ff90', 24, 15);
    }),
    info: lienzo(32, k => {
      k.disco(15, 14, 12, B); k.r(17, 24, 5, 3, B); k.r(20, 26, 3, 3, B);
      k.r(14, 6, 4, 4, AZ); k.r(12, 12, 6, 2, AZ); k.r(14, 12, 4, 10, AZ); k.r(12, 20, 8, 2, AZ);
    }),
    aviso: lienzo(32, k => {
      for (let i = 0; i < 25; i++) k.r(15 - (i >> 1), 3 + i, 2 + (i >> 1) * 2, 1, i > 22 ? AMO : '#ffe020');
      k.r(14, 11, 4, 8, N); k.r(15, 19, 2, 2, N); k.r(14, 22, 4, 3, N);
    }),
  };
  function cubo(k, lleno) {
    if (lleno) {
      k.r(9, 3, 7, 7, B); k.r(15, 2, 8, 7, GC); k.l(16, 4, 21, 4, GO); k.l(16, 6, 20, 6, GO); k.l(10, 5, 14, 5, G); k.r(12, 1, 5, 5, AMC);
    }
    for (let j = 0; j < 20; j++) { const m = Math.floor(j / 6); k.r(6 + m, 9 + j, 20 - m * 2, 1, G); }
    for (let i = 0; i < 6; i++) k.l(8 + i * 3, 10, 10 + i * 2.2, 27, i % 2 ? B : GO);
    k.r(5, 7, 22, 3, GC); k.r(5, 7, 21, 1, B); k.r(6, 9, 21, 1, GO); k.r(8, 8, 16, 1, lleno ? B : '#505050');
    k.r(9, 28, 14, 1, GO);
    // flechas de reciclaje
    k.l(13, 18, 16, 13, V); k.l(14, 18, 17, 13, V); k.l(17, 14, 20, 18, V); k.l(16, 14, 19, 18, V);
    k.r(12, 21, 9, 2, V); k.p(V, 12, 19, 12, 20, 13, 20, 20, 20, 21, 20, 20, 19, 18, 12, 19, 13, 14, 23, 14, 20);
  }

  const minicarpeta = k => { k.r(1, 3, 6, 2, AM); k.r(1, 5, 13, 8, AM); k.r(1, 5, 12, 1, AMC); k.r(1, 4, 1, 8, AMC); k.r(2, 12, 12, 1, AMO); k.r(13, 6, 1, 7, AMO); };
  const minipagina = k => { k.r(3, 1, 9, 13, B); k.borra(10, 1, 2, 2); k.p(GO, 9, 1, 9, 2, 10, 3, 11, 3); k.r(5, 5, 5, 1, A); k.r(5, 7, 4, 1, A); k.r(5, 9, 5, 1, A); k.r(5, 11, 3, 1, A); };
  const altavoz = k => { k.r(2, 6, 3, 4, AM); k.r(5, 5, 1, 6, AM); k.r(6, 4, 1, 8, AM); k.r(7, 3, 1, 10, AMO); };
  const mas = k => { k.r(11, 1, 2, 4, B); k.r(10, 2, 4, 2, B); k.p(R, 11, 2, 12, 2, 11, 3, 12, 3); };
  const p = {
    equipo: lienzo(16, k => { k.caja(2, 1, 12, 9); k.r(4, 3, 8, 5, T); k.p(B, 4, 3, 5, 3); k.caja(1, 11, 14, 3); k.p('#00c040', 3, 12); k.r(9, 12, 3, 1, N); }),
    carpeta: lienzo(16, minicarpeta),
    explorador: lienzo(16, k => { minicarpeta(k); k.disco(9, 8, 3, GO); k.disco(9, 8, 2, '#9fe8f0'); k.p(B, 8, 7); k.l(11, 11, 14, 14, '#703808'); }),
    juego: lienzo(16, k => {
      k.r(2, 4, 12, 6, G); k.r(1, 6, 4, 6, G); k.r(11, 6, 4, 6, G); k.r(2, 4, 12, 1, B);
      k.r(4, 5, 1, 4, N); k.r(3, 6, 3, 1, N); k.r(3, 7, 3, 1, N); k.p(R, 12, 7); k.p(V, 11, 8); k.p(AZ, 10, 7); k.p(AMO, 11, 6);
    }),
    papelera: lienzo(16, k => { k.r(3, 2, 10, 2, GC); k.r(4, 4, 8, 10, G); k.r(5, 5, 1, 8, B); k.r(7, 5, 1, 8, GO); k.r(9, 5, 1, 8, B); k.r(11, 5, 1, 8, GO); k.r(6, 8, 4, 2, V); }),
    texto: lienzo(16, minipagina),
    imagen: lienzo(16, k => { k.caja(1, 2, 14, 11, B, B, G); k.r(3, 4, 10, 7, '#6cc0f8'); k.r(3, 8, 10, 3, '#30a038'); k.r(3, 7, 4, 1, '#30a038'); k.p('#ffe040', 10, 5, 11, 5); }),
    disco: lienzo(16, k => { k.r(2, 4, 12, 2, B); k.caja(1, 6, 14, 5); k.p('#00c040', 12, 8); k.r(3, 8, 5, 1, GO); }),
    atras: lienzo(16, k => { for (let i = 0; i < 5; i++) k.r(3 + i, 8 - i, 1, 1 + i * 2, AZ); k.r(8, 6, 5, 5, AZ); k.r(8, 6, 5, 1, '#80b0ff'); }),
    subir: lienzo(16, k => { minicarpeta(k); k.r(7, 7, 2, 5, V); k.r(6, 8, 4, 1, V); k.p(V, 5, 9, 10, 9); }),
    nuevacarpeta: lienzo(16, k => { minicarpeta(k); mas(k); }),
    nuevotexto: lienzo(16, k => { minipagina(k); mas(k); }),
    borrar: lienzo(16, k => { for (let i = 0; i < 3; i++) { k.l(3 + i, 3, 11 + i, 12, R); k.l(11 + i, 3, 3 + i, 12, R); } }, false),
    restaurar: lienzo(16, k => { k.r(5, 5, 7, 2, V); k.r(11, 6, 2, 5, V); k.r(4, 11, 8, 2, V); for (let i = 0; i < 4; i++) k.r(2 + i, 6 - i, 1, 1 + i * 2, V); }),
    altavoz: lienzo(16, k => { altavoz(k); k.p(N, 10, 6, 11, 7, 11, 8, 10, 9, 12, 4, 13, 5, 14, 6, 14, 7, 14, 8, 14, 9, 13, 10, 12, 11); }, true),
    mudo: lienzo(16, k => { altavoz(k); k.l(10, 5, 14, 10, R); k.l(14, 5, 10, 10, R); k.l(11, 5, 15, 10, R); k.l(15, 5, 11, 10, R); }, false),
    apagar: lienzo(16, k => { k.disco(8, 8, 6, R); k.r(8, 4, 1, 5, B); k.p(B, 5, 6, 4, 7, 4, 8, 4, 9, 5, 10, 6, 11, 7, 12, 8, 12, 9, 12, 10, 11, 11, 10, 12, 9, 12, 8, 12, 7, 11, 6); }),
    reiniciar: lienzo(16, k => { k.disco(8, 8, 6, V); k.p(B, 5, 5, 6, 4, 7, 4, 8, 4, 9, 4, 10, 5, 11, 6, 4, 6, 4, 7, 4, 8, 4, 9, 5, 10, 6, 11, 7, 11, 8, 11, 9, 11, 10, 10); k.r(10, 7, 3, 1, B); k.r(12, 5, 1, 3, B); }),
    pantalla: lienzo(16, k => { k.r(2, 3, 12, 9, B); k.r(3, 4, 10, 7, AZ); k.p(B, 4, 5, 5, 5, 4, 6, 11, 9, 10, 9, 11, 8); }),
    renombrar: lienzo(16, k => { k.r(1, 5, 13, 6, B); k.r(3, 7, 5, 2, A); k.r(10, 3, 1, 10, N); k.r(9, 3, 3, 1, N); k.r(9, 12, 3, 1, N); }),
    abrir: lienzo(16, k => { minicarpeta(k); for (let i = 0; i < 5; i++) k.r(3 + i, 12 - i, 10, 1, AMC); }),
    info: lienzo(16, k => { k.disco(8, 8, 6, AZ); k.r(7, 4, 2, 2, B); k.r(7, 7, 2, 5, B); }),
    // logotipo: un tubo con sus tres franjas de fósforo
    logo: lienzo(16, k => { k.r(1, 2, 14, 11, G); k.r(2, 2, 12, 1, B); k.r(3, 4, 4, 7, R); k.r(6, 4, 4, 7, '#20c040'); k.r(10, 4, 3, 7, '#3070ff'); k.r(3, 4, 10, 1, '#ffffff80'); k.r(5, 13, 6, 1, GO); }),
  };
  return { g, p, lienzo };
})();
