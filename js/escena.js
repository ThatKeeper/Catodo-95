/* La habitación y los detalles del monitor, en pixel art.
   El volumen y la luz del plástico los calcula crt.js; aquí van el cuarto, los botones y la marca. */
const Escena = (() => {
  const lienzo = document.createElement('canvas'), g = lienzo.getContext('2d');
  const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  let L;

  // Medidas en "píxeles de escena"; P = píxeles CSS que ocupa cada uno
  function medir() {
    const W = innerWidth, H = innerHeight;
    const ancho = Math.min(W * .98 / 1.13, H * .985 / .97), P = Math.max(1, Math.round(ancho / 512));
    const s = Math.floor(ancho / P / 2) * 2, sh = Math.round(s * .75 / 2) * 2;
    const lado = Math.round(s * .062), arriba = Math.round(s * .058), abajo = Math.max(34, Math.round(s * .105)), pie = Math.round(s * .035);
    const w = Math.ceil(W / P), h = Math.ceil(H / P), ow = s + lado * 2, oh = sh + arriba + abajo;
    const ox = Math.round((w - ow) / 2), oy = Math.max(1, Math.round((h - oh - pie) / 2));
    L = { P, w, h, pie, out: { x: ox, y: oy, w: ow, h: oh }, scr: { x: ox + lado, y: oy + arriba, w: s, h: sh } };
    const by = oy + oh - Math.round(abajo * .52) - 7, bx = ox + ow - lado;
    L.bot = { power: { x: bx - 22, y: by - 3, w: 22, h: 18 }, degauss: { x: bx - 86, y: by, w: 30, h: 11 }, filtro: { x: bx - 128, y: by, w: 30, h: 11 } };
    for (const k in L.bot) {
      const b = L.bot[k], el = document.getElementById('b-' + k);
      Object.assign(el.style, { left: (b.x - 3) * P + 'px', top: (b.y - 3) * P + 'px', width: (b.w + 6) * P + 'px', height: (b.h + 17) * P + 'px' });
    }
    return L;
  }

  function planta(x, y) {
    const hoja = (ang, largo, c1, c2) => {
      for (let i = 0; i < largo; i++) {
        const t = i / largo, px = x + Math.cos(ang) * i * .95, py = y - 30 - Math.sin(ang) * i + t * t * largo * .55, gr = Math.max(1, Math.round(Math.sin(Math.PI * Math.min(1, t * .92 + .08)) * 7));
        r(px - gr / 2, py - gr / 2, gr, gr, c1); r(px - gr / 2, py - gr / 2, Math.max(1, gr / 2), 1, c2);
      }
    };
    [[.5, 40], [2.6, 42], [1.05, 52], [2.1, 50], [1.55, 56], [.15, 30], [2.95, 30]].forEach(([a, l], i) => hoja(a, l, i % 2 ? '#2f7a44' : '#3f9450', i % 2 ? '#56a860' : '#7cc46c'));
    for (let j = 0; j < 30; j++) { const m = Math.floor(j / 5); r(x - 18 + m, y - 30 + j, 36 - m * 2, 1, '#b85c38'); r(x - 18 + m, y - 30 + j, 5, 1, '#dc8058'); r(x + 10 - m, y - 30 + j, 8, 1, '#8c3c24'); }
    r(x - 21, y - 34, 42, 7, '#c86c44'); r(x - 21, y - 34, 42, 1, '#f0a078'); r(x + 13, y - 33, 8, 6, '#98482c'); r(x - 18, y - 27, 36, 1, '#6c2c1c');
  }
  function disquetes(x, y) {
    [['#283c8c', '#e8d048'], ['#a83038', '#f0f0f0'], ['#303438', '#78c0e0'], ['#207860', '#f0f0f0']].forEach(([c, e], i) => {
      const yy = y - 5 - i * 5, xx = x + [0, 3, -2, 2][i];
      r(xx, yy, 46, 5, c); r(xx, yy, 46, 1, '#ffffff50'); r(xx, yy + 4, 46, 1, '#00000060'); r(xx + 8, yy + 1, 26, 3, e);
    });
  }
  function taza(x, y) {
    r(x + 24, y - 25, 10, 17, '#d8d0b8'); r(x + 25, y - 21, 5, 9, '#39474a');
    r(x, y - 30, 27, 30, '#e8e0c8'); r(x, y - 30, 5, 30, '#fffaf0'); r(x + 20, y - 30, 7, 30, '#b8ac90'); r(x + 1, y - 30, 25, 3, '#4c2c1c'); r(x, y - 31, 27, 1, '#fffaf0');
    r(x, y - 18, 27, 2, '#d03838'); r(x, y - 15, 27, 2, '#38a048'); r(x, y - 12, 27, 2, '#3868d0');
  }
  function joystick(x, y) {
    r(x, y - 16, 52, 16, '#2c2c34'); r(x, y - 16, 52, 2, '#585868'); r(x, y - 2, 52, 2, '#14141a'); r(x + 4, y - 20, 44, 4, '#3c3c48'); r(x + 4, y - 20, 44, 1, '#707084');
    r(x + 14, y - 46, 5, 26, '#484854'); r(x + 14, y - 46, 2, 26, '#84849c'); r(x + 10, y - 23, 13, 3, '#18181e');
    r(x + 10, y - 58, 13, 13, '#d02c2c'); r(x + 11, y - 59, 11, 15, '#d02c2c'); r(x + 12, y - 56, 4, 4, '#ff9c8c'); r(x + 12, y - 46, 9, 2, '#8c1818');
    r(x + 32, y - 24, 10, 4, '#f0c030'); r(x + 32, y - 24, 10, 1, '#fff0a0');
  }

  function dibujar(est) {
    const { w, h, out, scr, bot, pie } = L;
    lienzo.width = w; lienzo.height = h;
    // pared de papel a rayas y mesa
    const mesa = Math.round(out.y + out.h - scr.h * .075);
    r(0, 0, w, mesa, '#55757a');
    for (let x = (w >> 1) % 24 - 24; x < w; x += 24) { r(x, 0, 10, mesa, '#4e6d73'); r(x + 12, 0, 1, mesa, '#6a8a8c'); r(x + 21, 0, 1, mesa, '#6a8a8c'); }
    r(0, mesa - 9, w, 8, '#dcd0b0'); r(0, mesa - 9, w, 1, '#f4ecd0'); r(0, mesa - 3, w, 2, '#a89c80');
    r(0, mesa, w, h - mesa, '#8c5c38'); r(0, mesa - 1, w, 2, '#c08850');
    for (let y = mesa + 3, i = 0; y < h; y += 3 + (i % 3), i++) for (let x = (i * 53) % 90 - 90; x < w; x += 90 + (i % 4) * 17) r(x, y, 46 + (i * 31) % 40, 1, i % 2 ? '#7c4e2e' : '#9c6a42');
    // objetos, solo si caben a los lados
    const hueco = out.x, piso = Math.min(h - 5, out.y + out.h + pie - 4);
    if (hueco > 62) planta(Math.round(hueco * .5) - (hueco > 130 ? 24 : 0), piso - 4);
    if (hueco > 130) disquetes(hueco - 62, piso);
    const der = out.x + out.w;
    if (hueco > 62) joystick(der + Math.round(hueco * .5) - (hueco > 130 ? 46 : 26), piso);
    if (hueco > 130) taza(w - 46, piso - 8);
    // pie del monitor
    const pw = Math.round(out.w * .46), px = (w - pw) >> 1, py = out.y + out.h;
    r(px - 10, py + pie - 2, pw + 20, 3, '#4c2e1c');
    for (let j = 0; j < pie; j++) { const e = Math.round(j / pie * 12); r(px - e, py + j, pw + e * 2, 1, j < 3 ? '#4c483c' : j > pie - 4 ? '#8c8470' : '#aca48c'); }

    // hueco del monitor: transparente salvo los detalles
    g.clearRect(out.x + 9, out.y, out.w - 18, out.h); g.clearRect(out.x, out.y + 9, out.w, out.h - 18);
    // esquinas redondeadas, radio 9 como en el shader
    for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) if ((8.5 - i) ** 2 + (8.5 - j) ** 2 < 81)
      for (const x of [out.x + i, out.x + out.w - 1 - i]) for (const y of [out.y + j, out.y + out.h - 1 - j]) g.clearRect(x, y, 1, 1);
    const boton = (b, on) => { r(b.x - 1, b.y - 1, b.w + 2, b.h + 2, '#6c6654'); r(b.x, b.y, b.w, b.h, on ? '#a49c84' : '#c4bca4'); r(b.x, b.y, b.w, 1, on ? '#807860' : '#f0ead4'); r(b.x, b.y, 1, b.h, on ? '#807860' : '#f0ead4'); r(b.x, b.y + b.h - 1, b.w, 1, on ? '#c4bca4' : '#8c846c'); };
    const rotulo = (s, b, dx = 0) => Fuente.texto(g, s, b.x + dx + (b.w - Fuente.ancho(s)) / 2, b.y + b.h + 1, '#5c5644');
    boton(bot.filtro, est.filtro); r(bot.filtro.x + 12, bot.filtro.y + 4, 6, 3, est.filtro ? '#40e060' : '#4c5844');
    boton(bot.degauss, est.boton === 'degauss'); boton(bot.power, est.boton === 'power');
    rotulo('Filtro', bot.filtro); rotulo('Degauss', bot.degauss);
    const p = bot.power, cx = p.x + 11, cy = p.y + 9; // símbolo de encendido
    r(cx - 1, cy - 6, 2, 6, '#4c4838'); r(cx - 4, cy - 4, 2, 1, '#4c4838'); r(cx + 2, cy - 4, 2, 1, '#4c4838'); r(cx - 5, cy - 3, 1, 5, '#4c4838'); r(cx + 4, cy - 3, 1, 5, '#4c4838'); r(cx - 4, cy + 2, 2, 1, '#4c4838'); r(cx + 2, cy + 2, 2, 1, '#4c4838'); r(cx - 2, cy + 3, 4, 1, '#4c4838');
    const led = est.encendido ? '#50f070' : '#d88820';
    r(p.x - 14, p.y + 6, 7, 5, '#5c5644'); r(p.x - 13, p.y + 7, 5, 3, led); r(p.x - 13, p.y + 7, 2, 1, '#ffffff');
    // marca: placa hundida
    const mx = scr.x, my = bot.power.y;
    const an = Fuente.ancho('Catodo-95', true) + 30;
    if (bot.filtro.x - mx > an + 12) {
      r(mx, my, an, 19, '#5c5644'); r(mx + 1, my + 1, an - 1, 18, '#f0ead4'); r(mx + 1, my + 1, an - 2, 17, '#3c4448');
      // el punto de apagado: una línea de fósforo que se cierra en un punto
      r(mx + 5, my + 4, 13, 11, '#06121c'); r(mx + 6, my + 9, 11, 1, '#3fb6c8'); r(mx + 9, my + 8, 5, 3, '#7cf2ff'); r(mx + 11, my + 9, 1, 1, '#ffffff');
      r(mx + 8, my + 8, 1, 1, '#ff3a4a'); r(mx + 14, my + 10, 1, 1, '#3a6aff'); r(mx + 15, my + 12, 1, 1, '#ffb040');
      Fuente.texto(g, 'Catodo-95', mx + 23, my + 3, '#f0ead4', { negrita: true });
    }
  }
  return { medir, dibujar, lienzo, get L() { return L; } };
})();
