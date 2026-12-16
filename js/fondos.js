/* Fondos de escritorio pixel art: pocos colores y tramado Bayer, generados por código. */
const Fondos = (() => {
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const rampa = (...c) => c.map(hex);
  const tono = (r, v, x, y) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16)))];
  const azar = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const ruido = (x, y) => {
    const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, f = t => t * t * (3 - 2 * t), m = (p, q, t) => p + (q - p) * t;
    return m(m(azar(a, b), azar(a + 1, b), f(u)), m(azar(a, b + 1), azar(a + 1, b + 1), f(u)), f(v));
  };
  const fbm = (x, y) => ruido(x, y) * .5 + ruido(x * 2.1, y * 2.1) * .27 + ruido(x * 4.3, y * 4.3) * .15 + ruido(x * 8.7, y * 8.7) * .08;

  const cielo = rampa('#2a64c4', '#3a7cd8', '#5296e6', '#74b0f0', '#9ccaf6', '#c4e2fa');
  const nube = rampa('#a8c8ec', '#d0e2f6', '#f0f6fc', '#ffffff');
  const lejos = rampa('#5c9c8c', '#74b48c', '#8cc890');
  const medio = rampa('#2c7c3c', '#409838', '#5cb440', '#84cc50');
  const cerca = rampa('#1c5c2c', '#2c7c2c', '#48a030', '#70c03c', '#a4dc58');
  const ocaso = rampa('#38285c', '#683470', '#a44474', '#dc6064', '#f89058', '#fcc468', '#fce89c');
  const mar = rampa('#241c4c', '#3c2c68', '#6c3c78', '#b05870', '#f09060', '#fcd880');
  const noche = rampa('#04101c', '#06202c', '#083840', '#0c5c58', '#1c9074', '#54c88c', '#b4f0b0');

  const pintores = {
    colinas(x, y, w, h) {
      const X = x / h, Y = y / h;
      const h3 = .60 + .03 * Math.sin(X * 5 + 1) + .015 * Math.sin(X * 13);
      const h2 = .67 + .06 * Math.sin(X * 3.1 + 3.6);
      const h1 = .80 - .10 * Math.sin(X * 2.3 + .2);
      if (Y > h1) return azar(x, y) > .9965 && Y > h1 + .05 ? [255, 240, 140] : tono(cerca, .95 - (Y - h1) * 3.2 + (fbm(X * 9, Y * 30) - .5) * .5, x, y);
      if (Y > h2) return tono(medio, .95 - (Y - h2) * 5 + (fbm(X * 14, Y * 40) - .5) * .4, x, y);
      if (Y > h3) return tono(lejos, .9 - (Y - h3) * 8, x, y);
      const n = fbm(X * 3.2 + 4, Y * 7.5) - .53 - Math.abs(Y - .30) * .35 - Math.max(0, .34 - X) * .5;
      if (n > 0) return tono(nube, .05 + n * 4.2 + (.5 - (Y * 7.5) % 1) * .1, x, y);
      return tono(cielo, Y / .62, x, y);
    },
    costa(x, y, w, h) {
      const X = x / h, Y = y / h, hz = .62, sx = w / h * .64, sy = .50, d = Math.hypot(X - sx, Y - sy);
      if (Y < hz) {
        const isla = .60 - Math.max(0, .12 - Math.abs(X - .28) * .42) - .018 * ruido(X * 24, 2);
        if (Y > isla) return hex('#4c2c60');
        if (d < .115) return tono(rampa('#fcc468', '#fff4c8'), 1 - (Y - sy + .115) * 3, x, y);
        const n = fbm(X * 2.2 + 8, Y * 13) - .56;
        return tono(ocaso, Math.min(1, Y / .66 + Math.max(0, .3 - d) * .7 + (n > 0 ? n * 1.6 : 0)), x, y);
      }
      const p = (Y - hz) / (1 - hz), ancho = .10 + p * .16;
      const brillo = Math.abs(X - sx) < ancho * (0.5 + ruido(3, y * .7)) && ruido(X * 14, y * .8) > .34 ? .55 : 0;
      return tono(mar, .55 - p * .55 + brillo + (ruido(X * 10, y * .55) - .5) * .24, x, y);
    },
    aurora(x, y, w, h) {
      const X = x / h, Y = y / h;
      const m = .86 - .07 * ruido(X * 4, 1) - .03 * ruido(X * 15, 5);
      if (Y > m) return hex('#020a12');
      let v = Y * .16;
      for (let i = 0; i < 3; i++) {
        const c = .46 + i * .13 + .11 * Math.sin(X * (2.2 + i) + i * 2.1) + .04 * Math.sin(X * 7 + i), d = c - Y;
        const rayo = .6 + .6 * ruido(X * 34 + i * 9, Y * 1.5);
        v += (d > 0 ? Math.exp(-d * 7) * rayo : Math.exp(d * 40)) * (.52 - i * .12);
      }
      if (v < .3 && azar(x, y) > .9965) return [220, 240, 240];
      return tono(noche, v, x, y);
    },
    liso: () => [0, 128, 128],
  };
  const nombres = { colinas: 'Colinas', costa: 'Costa', aurora: 'Aurora', liso: 'Verde liso' };
  const cache = {};
  function obtener(nombre, w, h) {
    const k = nombre + w + 'x' + h;
    if (cache[k]) return cache[k];
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d'), im = g.createImageData(w, h), pinta = pintores[nombre] || pintores.liso;
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
      const p = pinta(x, y, w, h);
      im.data[i] = p[0]; im.data[i + 1] = p[1]; im.data[i + 2] = p[2]; im.data[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    return cache[k] = c;
  }
  // Degradado tramado entre dos colores (barras de título, botones)
  function degradado(w, h, c1, c2, vertical, pasos = 10) {
    const k = [w, h, c1, c2, vertical, pasos].join();
    if (cache[k]) return cache[k];
    const c = document.createElement('canvas');
    c.width = Math.max(1, w); c.height = Math.max(1, h);
    const g = c.getContext('2d'), a = hex(c1), b = hex(c2);
    const r = Array.from({ length: pasos }, (_, i) => `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * i / (pasos - 1)))})`);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { g.fillStyle = tono(r, vertical ? y / h : x / w, x, y); g.fillRect(x, y, 1, 1); }
    return cache[k] = c;
  }
  return { obtener, nombres, degradado, pintores, util: { rampa, tono, azar, ruido, fbm, hex } };
})();
