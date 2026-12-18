/* Lo que sale del juego: archivos de verdad que el jugador se descarga cuando lo pide.
   - .txt tal cual. «para ti.txt» lleva al final líneas de espacios y tabuladores: un mensaje en binario.
   - .wav de verdad: en su espectrograma (con cualquier programa de audio) se lee lo que esconde.
   - .bmp de verdad: «Recuerdo.bmp» lleva un texto en el bit más bajo del azul de cada píxel.
   - El cuaderno entero, como .txt.
   Y QR.matriz(texto): un código QR (versión 2, nivel L) dibujado por código, sin dependencias. */
const Exportar = (() => {
  function descargar(nombre, datos, tipo) {
    const url = URL.createObjectURL(new Blob([datos], { type: tipo }));
    const a = Object.assign(document.createElement('a'), { href: url, download: nombre });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    Sonido.tono(880, 0, .06, .04, 'square'); Sonido.tono(1320, .07, .08, .04, 'square');
  }
  const bytes = s => new TextEncoder().encode(s);

  /* --- Texto --- */
  // un mensaje escondido en espacios (0) y tabuladores (1), un carácter por línea
  const blanco = s => [...bytes(s)].map(b => [...b.toString(2).padStart(8, '0')].map(c => c === '1' ? '\t' : ' ').join('')).join('\n');
  function texto(n) {
    let s = n.dato || '';
    if (n.nombre === 'para ti.txt') s += '\n\n' + blanco('ENFRENTE');
    descargar(n.nombre.endsWith('.txt') ? n.nombre : n.nombre + '.txt', s.replace(/\n/g, '\r\n'), 'text/plain;charset=utf-8');
  }

  /* --- Sonido: la melodía del Reproductor y, en las frecuencias altas, texto --- */
  function wav(n) {
    const a = n.audio || { semilla: 1 }, R = 22050, dura = 7, N = R * dura, s = new Float32Array(N);
    // la melodía, como suena en el juego
    let t0 = 0;
    for (const [f, d] of Apps.reproductor.notas(a)) {
      for (let i = Math.floor(t0 * R); i < Math.min(N, (t0 + d) * R); i++) { const k = (i / R - t0) / d; s[i] += Math.sin(2 * Math.PI * f * i / R) * .18 * Math.min(1, k * 20) * (1 - k); }
      t0 += d * .8;
    }
    // el texto del espectrograma: cada columna es un instante, cada fila una frecuencia
    const lineas = [a.oculto, a.oculto === 'VENTILADOR' ? 'la luz es mía' : null].filter(Boolean);
    if (lineas.length) {
      const c = document.createElement('canvas'), cw = 140, ch = 10 * lineas.length; c.width = cw; c.height = ch;
      const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, cw, ch);
      lineas.forEach((l, i) => Fuente.texto(g, l, (cw - Fuente.ancho(l, true)) >> 1, i * 10, '#ffffff', { negrita: true }));
      const px = g.getImageData(0, 0, cw, ch).data, ini = .4 * R, col = (N - .8 * R) / cw;
      for (let x = 0; x < cw; x++) for (let y = 0; y < ch; y++) {
        if (px[(y * cw + x) * 4] < 128) continue;
        const f = 9600 - y * 230, i0 = Math.floor(ini + x * col), i1 = Math.floor(ini + (x + 1) * col);
        for (let i = i0; i < i1; i++) s[i] += Math.sin(2 * Math.PI * f * i / R) * .045;
      }
    }
    // cabecera WAV, 16 bits mono
    const buf = new ArrayBuffer(44 + N * 2), v = new DataView(buf), str = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    str(0, 'RIFF'); v.setUint32(4, 36 + N * 2, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, R, true); v.setUint32(28, R * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, N * 2, true);
    for (let i = 0; i < N; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s[i])) * 32000, true);
    descargar(n.nombre.endsWith('.wav') ? n.nombre : n.nombre + '.wav', buf, 'audio/wav');
  }

  /* --- Imagen: BMP de 24 bits --- */
  const OCULTO = { recuerdo: 'Marcos: si alguien lo encuentra, dile que no fue culpa del equipo. Vivo enfrente. No se lo digas a nadie. E.' };
  function bmp(n) {
    const W = 256, H = 192, img = Fondos.obtener(n.dato, W, H), c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const px = g.getImageData(0, 0, W, H).data;
    // el mensaje: 2 bytes de longitud y el texto en UTF-8, bit a bit en el azul, de izquierda a derecha y de arriba abajo
    const msg = OCULTO[n.dato];
    if (msg) {
      const b = bytes(msg), todo = [b.length >> 8, b.length & 255, ...b];
      todo.forEach((byte, i) => { for (let k = 0; k < 8; k++) { const p = (i * 8 + k) * 4 + 2; px[p] = (px[p] & 254) | (byte >> (7 - k) & 1); } });
    }
    const fila = W * 3, buf = new ArrayBuffer(54 + fila * H), v = new DataView(buf);
    v.setUint8(0, 66); v.setUint8(1, 77); v.setUint32(2, buf.byteLength, true); v.setUint32(10, 54, true); v.setUint32(14, 40, true);
    v.setInt32(18, W, true); v.setInt32(22, H, true); v.setUint16(26, 1, true); v.setUint16(28, 24, true); v.setUint32(34, fila * H, true);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const p = (y * W + x) * 4, o = 54 + (H - 1 - y) * fila + x * 3;
      v.setUint8(o, px[p + 2]); v.setUint8(o + 1, px[p + 1]); v.setUint8(o + 2, px[p]);
    }
    descargar(n.nombre.endsWith('.bmp') ? n.nombre : n.nombre + '.bmp', buf, 'image/bmp');
  }

  return {
    puede: n => !!n && Archivos.volumenDe(n.id) === 'c' && ['texto', 'audio', 'imagen'].includes(n.tipo),
    archivo(n) { if (n.tipo === 'texto') texto(n); else if (n.tipo === 'audio') wav(n); else if (n.tipo === 'imagen') bmp(n); },
    cuaderno() { descargar('cuaderno.txt', ('Cuaderno\n\n' + Cuaderno.completo()).replace(/\n/g, '\r\n'), 'text/plain;charset=utf-8'); },
    blanco,
  };
})();

/* Código QR, versión 2 (25 x 25), corrección L, modo bytes, máscara 0. Hasta 32 bytes. */
const QR = (() => {
  const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; };
  function divisor(n) {
    const r = Array(n).fill(0); r[n - 1] = 1; let root = 1;
    for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) { r[j] = mul(r[j], root); if (j + 1 < n) r[j] ^= r[j + 1]; } root = mul(root, 2); }
    return r;
  }
  function resto(datos, d) {
    const r = d.map(() => 0);
    for (const b of datos) { const f = b ^ r.shift(); r.push(0); d.forEach((c, i) => { r[i] ^= mul(c, f); }); }
    return r;
  }
  function matriz(texto) {
    const S = 25, DATOS = 34, EC = 10, b = [...new TextEncoder().encode(texto)].slice(0, 32);
    // los bits: modo bytes, longitud, datos, final y relleno
    const bits = [], pon = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push(v >>> i & 1); };
    pon(4, 4); pon(b.length, 8); b.forEach(x => pon(x, 8)); pon(0, Math.min(4, DATOS * 8 - bits.length));
    while (bits.length % 8) bits.push(0);
    const cw = []; for (let i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join(''), 2));
    for (let p = 0; cw.length < DATOS; p++) cw.push(p % 2 ? 0x11 : 0xEC);
    const todo = cw.concat(resto(cw, divisor(EC)));
    const m = Array.from({ length: S }, () => Array(S).fill(false)), fun = Array.from({ length: S }, () => Array(S).fill(false));
    const fija = (x, y, on) => { m[y][x] = on; fun[y][x] = true; };
    // localizadores, separadores, temporización y alineación
    const buscador = (cx, cy) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy)); if (x >= 0 && y >= 0 && x < S && y < S) fija(x, y, d !== 2 && d !== 4); } };
    for (let i = 0; i < S; i++) { fija(6, i, i % 2 === 0); fija(i, 6, i % 2 === 0); }
    buscador(3, 3); buscador(S - 4, 3); buscador(3, S - 4);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) fija(18 + dx, 18 + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    // formato (nivel L, máscara 0)
    const dato = 1 << 3 | 0; let rem = dato;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const f = (dato << 10 | rem) ^ 0x5412, bit = i => (f >>> i & 1) === 1;
    for (let i = 0; i <= 5; i++) fija(8, i, bit(i));
    fija(8, 7, bit(6)); fija(8, 8, bit(7)); fija(7, 8, bit(8));
    for (let i = 9; i < 15; i++) fija(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) fija(S - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) fija(8, S - 15 + i, bit(i));
    fija(8, S - 8, true);
    // los datos, en zigzag desde abajo a la derecha, con la máscara 0
    let i = 0;
    for (let der = S - 1; der >= 1; der -= 2) {
      if (der === 6) der = 5;
      for (let v = 0; v < S; v++) for (let j = 0; j < 2; j++) {
        const x = der - j, sube = ((der + 1) & 2) === 0, y = sube ? S - 1 - v : v;
        if (fun[y][x]) continue;
        let on = false;
        if (i < todo.length * 8) { on = (todo[i >>> 3] >>> (7 - (i & 7)) & 1) === 1; i++; }
        m[y][x] = on !== ((x + y) % 2 === 0);
      }
    }
    return m;
  }
  // dibujarlo con su margen blanco
  function dibujar(g, texto, x, y, mod) {
    const m = matriz(texto), S = m.length;
    g.fillStyle = '#ffffff'; g.fillRect(x, y, (S + 8) * mod, (S + 8) * mod);
    g.fillStyle = '#000000';
    m.forEach((f, j) => f.forEach((on, i) => { if (on) g.fillRect(x + (i + 4) * mod, y + (j + 4) * mod, mod, mod); }));
    return (S + 8) * mod;
  }
  return { matriz, dibujar };
})();
