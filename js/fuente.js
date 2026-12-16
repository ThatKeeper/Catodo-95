/* Fuente de píxeles propia.
   Cada letra es una lista de columnas en hexadecimal; el bit 0 es la fila de arriba.
   Mayúsculas: filas 0-6. Minúsculas: filas 2-6. Fila 7: rabitos de g, j, p... */
const Fuente = (() => {
  const G = {
    ' ': '00 00', '!': '5F', '"': '07 00 07', '#': '14 7F 14 7F 14', '$': '24 2A 7F 2A 12',
    '%': '23 13 08 64 62', '&': '36 49 56 20 50', "'": '07', '(': '1C 22 41', ')': '41 22 1C',
    '*': '0A 04 0A', '+': '08 08 3E 08 08', ',': '80 40', '-': '08 08 08', '.': '40', '/': '60 1C 03',
    '0': '3E 41 41 41 3E', '1': '02 7F', '2': '62 51 49 49 46', '3': '22 41 49 49 36',
    '4': '18 14 12 7F 10', '5': '27 45 45 45 39', '6': '3C 4A 49 49 30', '7': '01 71 09 05 03',
    '8': '36 49 49 49 36', '9': '06 49 49 29 1E', ':': '44', ';': '80 44', '<': '08 14 22', '=': '14 14 14 14',
    '>': '22 14 08', '?': '02 01 59 09 06', '@': '3E 41 5D 59 4E',
    A: '7C 12 11 12 7C', B: '7F 49 49 49 36', C: '3E 41 41 41 22', D: '7F 41 41 41 3E', E: '7F 49 49 41',
    F: '7F 09 09 01', G: '3E 41 49 49 3A', H: '7F 08 08 08 7F', I: '7F', J: '20 40 40 3F', K: '7F 08 14 22 41',
    L: '7F 40 40 40', M: '7F 02 04 02 7F', N: '7F 04 08 10 7F', O: '3E 41 41 41 3E', P: '7F 09 09 09 06',
    Q: '3E 41 51 21 5E', R: '7F 09 19 29 46', S: '26 49 49 49 32', T: '01 01 7F 01 01', U: '3F 40 40 40 3F',
    V: '1F 20 40 20 1F', W: '3F 40 38 40 3F', X: '63 14 08 14 63', Y: '03 04 78 04 03', Z: '61 51 49 45 43',
    '[': '7F 41', '\\': '03 1C 60', ']': '41 7F', '^': '02 01 02', '_': '80 80 80 80 80', '`': '01 02',
    a: '20 54 54 54 78', b: '7F 48 44 44 38', c: '38 44 44 28', d: '38 44 44 48 7F', e: '38 54 54 54 18',
    f: '04 7E 05', g: '18 A4 A4 A4 7C', h: '7F 08 04 04 78', i: '7D', j: '80 7D', k: '7F 10 28 44', l: '7F',
    m: '7C 04 78 04 78', n: '7C 08 04 04 78', o: '38 44 44 44 38', p: 'FC 24 24 24 18', q: '18 24 24 24 FC',
    r: '7C 08 04', s: '48 54 54 24', t: '04 3F 44', u: '3C 40 40 20 7C', v: '1C 20 40 20 1C',
    w: '3C 40 30 40 3C', x: '44 28 10 28 44', y: '1C A0 A0 A0 7C', z: '64 54 54 4C',
    '{': '08 36 41', '|': '7F', '}': '41 36 08', '~': '08 04 08 04',
    '¿': '30 48 4D 40 20', '¡': 'F4', '°': '02 05 02', '×': '28 10 28', '…': '40 00 40 00 40', '©': '3E 41 5D 55 3E',
    '░': '55 2A 55 2A 55', '█': '7F 7F 7F 7F 7F', '·': '08', '«': '08 14 22 08 14 22', '»': '22 14 08 22 14 08', 'º': '06 09 06', 'ª': '0E 0B 0E',
  };
  // Letras con acento: [letra base, píxeles añadidos (columna, fila)]
  const agudo = [[2, 0], [3, -1]], AGUDO = [[2, -2], [3, -3]];
  const tilde = [[0, 0], [1, -1], [2, 0], [3, -1]], TILDE = [[0, -2], [1, -3], [2, -2], [3, -3]];
  const C = {
    á: ['a', agudo], é: ['e', agudo], ó: ['o', agudo], ú: ['u', agudo], ñ: ['n', tilde], ü: ['u', [[1, 0], [3, 0]]],
    Á: ['A', AGUDO], É: ['E', [[1, -2], [2, -3]]], Ó: ['O', AGUDO], Ú: ['U', AGUDO], Ñ: ['N', TILDE],
    Ü: ['U', [[1, -2], [3, -2]]], Í: ['I', [[0, -2], [1, -3]]],
  };
  const SUBE = 3, ALTO = 11;
  const letras = {};
  let x = 0;
  const alta = (ch, cols, extra) => {
    const w = Math.max(cols.length, ...(extra || []).map(p => p[0] + 1));
    letras[ch] = { cols, extra: extra || [], w, x };
    x += w + 1;
  };
  for (const ch in G) alta(ch, G[ch].split(' ').map(h => parseInt(h, 16)));
  for (const ch in C) alta(ch, letras[C[ch][0]].cols, C[ch][1]);
  alta('í', [0x7C], [[0, 0], [1, -1]]);
  // m y w más anchas para la negrita: con las normales se empastan
  alta('\ue000', [0x7C, 4, 4, 0x78, 4, 4, 0x78]);
  alta('\ue001', [0x3C, 0x40, 0x40, 0x3C, 0x40, 0x40, 0x3C]);
  const ANCHO = x;

  const atlas = {};
  function hoja(color) {
    if (atlas[color]) return atlas[color];
    const c = document.createElement('canvas');
    c.width = ANCHO; c.height = ALTO;
    const g = c.getContext('2d');
    g.fillStyle = color;
    for (const ch in letras) {
      const l = letras[ch];
      l.cols.forEach((col, i) => { for (let r = 0; r < 8; r++) if (col >> r & 1) g.fillRect(l.x + i, SUBE + r, 1, 1); });
      l.extra.forEach(([i, r]) => g.fillRect(l.x + i, SUBE + r, 1, 1));
    }
    return atlas[color] = c;
  }
  const de = (ch, negrita) => negrita && ch === 'm' ? letras['\ue000'] : negrita && ch === 'w' ? letras['\ue001'] : letras[ch] || letras['?'];

  function ancho(s, negrita) {
    let w = 0;
    for (const ch of s) w += de(ch, negrita).w + (negrita ? 2 : 1);
    return Math.max(0, w - 1);
  }
  function texto(ctx, s, px, py, color, { negrita = false, escala = 1 } = {}) {
    const h = hoja(color);
    px = Math.round(px); py = Math.round(py);
    for (const ch of s) {
      const l = de(ch, negrita);
      if (ch !== ' ') {
        ctx.drawImage(h, l.x, 0, l.w, ALTO, px, py, l.w * escala, ALTO * escala);
        if (negrita) ctx.drawImage(h, l.x, 0, l.w, ALTO, px + escala, py, l.w * escala, ALTO * escala);
      }
      px += (l.w + (negrita ? 2 : 1)) * escala;
    }
  }
  function recortar(s, max, negrita) {
    if (ancho(s, negrita) <= max) return s;
    while (s && ancho(s + '…', negrita) > max) s = s.slice(0, -1);
    return s + '…';
  }
  // Parte un texto en líneas. Cada línea recuerda en qué carácter empieza (lo usa el bloc de notas).
  function lineas(s, max) {
    const out = [];
    let ini = 0;
    for (const parrafo of s.split('\n')) {
      let a = 0;
      while (true) {
        let w = 0, i = a, corte = -1;
        while (i < parrafo.length) {
          w += de(parrafo[i]).w + 1;
          if (w - 1 > max && i > a && parrafo[i] !== ' ') break;
          if (parrafo[i] === ' ') corte = i + 1;
          i++;
        }
        if (i >= parrafo.length) { out.push({ ini: ini + a, s: parrafo.slice(a), fin: true }); break; }
        const b = corte > a ? corte : i;
        out.push({ ini: ini + a, s: parrafo.slice(a, b), fin: false });
        a = b;
      }
      ini += parrafo.length + 1;
    }
    return out;
  }
  // "y" para que las mayúsculas queden centradas en una caja
  const centroY = (y, h) => y + Math.floor((h - 7) / 2) - SUBE;
  return { ancho, texto, recortar, lineas, centroY, ALTO, LINEA: 12 };
})();
