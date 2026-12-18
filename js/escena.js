/* La habitación y los detalles del monitor, en pixel art.
   El volumen y la luz los calcula crt.js; aquí van el cuarto, lo que se ve por la ventana, los objetos y la marca.
   Los píxeles que dan luz propia (el cielo, la bombilla, el piloto) se marcan con alfa 200: el shader no los oscurece.
   Lo que se puede tocar queda en L.obj; Cuarto (cuarto.js) decide qué pasa al tocarlo. */
const Escena = (() => {
  const lienzo = document.createElement('canvas'), g = lienzo.getContext('2d', { willReadFrequently: true });
  const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const css = (c, a = 1) => `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${a})`;
  const mezcla = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const limita = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  let L, luces = [];
  // animaciones de los objetos: Cuarto pone aquí el instante en que se tocó cada uno
  const anim = {};

  // Medidas en "píxeles de escena"; P = píxeles CSS que ocupa cada uno
  // zoom (0-1): acercarse hasta que la pantalla lo llena todo y solo se ven los bordes del monitor (el foro en línea)
  function medir(zoom = 0) {
    const W = innerWidth, H = innerHeight;
    // distancia a la pantalla (Este equipo > Pantalla): de lejos el monitor ocupa menos y se ve más cuarto
    const lejos = 1 - (Config.distancia || 0) / 100 * .5;
    const base = Math.min(W * .98 / 1.13, H * .985 / .97) * lejos, P = Math.max(1, Math.round(base / 512));
    const z = zoom * zoom * (3 - 2 * zoom), ancho = base + (Math.min(W * .95, H * .95 / .75) - base) * z;
    const s = Math.floor(ancho / P / 2) * 2, sh = Math.round(s * .75 / 2) * 2;
    const lado = Math.round(s * .062), arriba = Math.round(s * .058), abajo = Math.max(34, Math.round(s * .105)), pie = Math.round(s * .035);
    const w = Math.ceil(W / P), h = Math.ceil(H / P), ow = s + lado * 2, oh = sh + arriba + abajo;
    const ox = Math.round((w - ow) / 2), oy = Math.round(Math.max(1, (h - oh - pie) / 2) * (1 - z) + ((h - sh) / 2 - arriba) * z);
    L = { P, w, h, pie, out: { x: ox, y: oy, w: ow, h: oh }, scr: { x: ox + lado, y: oy + arriba, w: s, h: sh } };
    const by = oy + oh - Math.round(abajo * .52) - 7, bx = ox + ow - lado;
    L.bot = { power: { x: bx - 22, y: by - 3, w: 22, h: 18 }, degauss: { x: bx - 86, y: by, w: 30, h: 11 }, filtro: { x: bx - 128, y: by, w: 30, h: 11 } };
    for (const k in L.bot) {
      const b = L.bot[k], el = document.getElementById('b-' + k);
      Object.assign(el.style, { left: (b.x - 3) * P + 'px', top: (b.y - 3) * P + 'px', width: (b.w + 6) * P + 'px', height: (b.h + 17) * P + 'px' });
    }
    // la mesa, la ventana (el cristal) y la columna de la pared derecha
    L.mesa = Math.round(oy + oh - sh * .075);
    const hueco = ox, der = ox + ow, gw = Math.max(64, Math.min(180, Math.round(s * .3)));
    const wy = Math.max(16, Math.round(L.mesa * .1)), gh = Math.max(56, Math.min(Math.round(gw * 1.2), L.mesa - wy - 92));
    L.ven = { x: hueco > gw + 52 ? hueco - gw - 28 : hueco - Math.round(gw * .55), y: wy, w: gw, h: gh };
    L.hueco = hueco; L.der = der;
    const cx = der + Math.round(hueco / 2);
    L.bomb = hueco >= 120 ? { x: der + 16, y: wy + 26 } : hueco >= 56 ? { x: cx, y: wy + 6 } : null;
    L.reloj = hueco >= 120 ? { x: der + Math.round(hueco * .64), y: wy + 16 } : null;
    // la nota siempre en la pared; si no cabe, asoma por detrás del monitor
    L.nota = hueco >= 78 ? { x: cx - 30 + (hueco >= 120 ? 8 : 0), y: wy + (hueco >= 120 ? 48 : 40), w: 60, h: 64, pared: true }
      : { x: Math.max(der - 34, der + hueco - 66), y: wy + 40, w: 60, h: 64, pared: true };
    L.cal = hueco >= 96 && L.nota.pared && L.nota.y + 64 + 64 < L.mesa - 66 ? { x: cx - 22 + (hueco >= 120 ? 8 : 0), y: L.nota.y + 78, w: 44, h: 52 } : null;
    // En vertical (móvil o tableta de pie) no hay pared a los lados: la ventana, la bombilla, el reloj, la nota
    // y el calendario van encima del monitor, y la mesa se reparte en dos filas por debajo
    L.vertical = Dispositivo.vertical;
    if (L.vertical && oy > 90) {
      const alto = oy - 30;
      L.ven = { x: 14, y: 14, w: Math.max(64, Math.min(Math.round(w * .4), 170)), h: Math.max(48, Math.min(alto - 14, 200)) };
      L.bomb = { x: Math.round(w * .52), y: Math.min(40, alto * .3) + 10 };
      L.reloj = { x: w - 22, y: 22 };
      L.nota = { x: w - 72, y: Math.min(44, alto - 66), w: 60, h: 64, pared: true };
      L.cal = alto > 120 && L.nota.x - 54 > L.ven.x + L.ven.w + 30 ? { x: L.nota.x - 54, y: L.nota.y + 8, w: 44, h: 52 } : null;
      L.der = w; L.hueco = 0;
    }
    return L;
  }

  // marca una zona como luz propia (se aplica al final con alfa 200)
  const luz = (x, y, w, h) => { if (w > 0 && h > 0) luces.push([Math.round(x), Math.round(y), Math.round(w), Math.round(h)]); };
  function aplicarLuces() {
    for (const [x, y, w, h] of luces) {
      const x0 = Math.max(0, x), y0 = Math.max(0, y), x1 = Math.min(lienzo.width, x + w), y1 = Math.min(lienzo.height, y + h);
      if (x1 <= x0 || y1 <= y0) continue;
      const d = g.getImageData(x0, y0, x1 - x0, y1 - y0);
      for (let i = 3; i < d.data.length; i += 4) if (d.data[i] === 255) d.data[i] = 200;
      g.putImageData(d, x0, y0);
    }
    luces = [];
  }
  const objeto = (id, x, y, w, h) => L.obj.push({ id, x, y, w, h });
  const t0 = k => anim[k] ? (performance.now() - anim[k]) / 1000 : 99;

  /* --- Lo que se ve por la ventana --- */
  // fase de la luna de verdad: 0 nueva, .5 llena
  const faseLuna = () => (((Date.now() - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.53059) % 1 + 1) % 1;
  function ventana(A, t, encendido) {
    const { x, y, w, h } = L.ven, c0 = A.cielo[0], c1 = A.cielo[1], noche = limita(1 - A.sol * 1.8), m = A.min;
    const marco = '#d4ccb6', ph = Math.round(h * A.persiana), hy = y + Math.round(h * .42), mx = x + (w >> 1) - 1;
    // marco de madera pintada y el hueco
    r(x - 9, y - 9, w + 18, h + 18, '#a89e88'); r(x - 8, y - 8, w + 16, h + 16, marco); r(x - 8, y - 8, w + 16, 1, '#f0e8d4'); r(x - 8, y - 8, 1, h + 16, '#f0e8d4');
    r(x - 2, y - 2, w + 4, h + 4, '#8c8470'); r(x - 1, y - 1, w + 2, h + 2, '#5c5444');
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    for (let j = 0; j < h; j++) r(x, y + j, w, 1, css(mezcla(c0, c1, Math.pow(j / h, 1.4))));
    // estrellas: menos cuanto más llueve
    if (noche > .05) for (let i = 0; i < 46 * (1 - A.lluvia); i++) {
      const sx = x + hash(i) * w, sy = y + hash(i + 50) * h * .62, tw = hash(i + Math.floor(t * 1.5) * 7.3) > .2 ? 1 : .35;
      r(sx, sy, 1, 1, `rgba(255,250,235,${noche * tw * (.35 + hash(i + 9) * .65)})`);
    }
    // sol de 06:15 a 20:00; luna de 20:30 a 06:40
    const dia = (m - 375) / 825;
    if (dia > 0 && dia < 1) {
      const sx = x + w * (.08 + .84 * dia), sy = y + h * .6 - Math.sin(Math.PI * dia) * h * .52, cs = mezcla([1, .62, .35], [1, .98, .86], Math.sin(Math.PI * dia));
      for (let k = 14; k > 0; k -= 3) disco(sx, sy, 5 + k, css(cs, .05 * (1 - A.lluvia)));
      disco(sx, sy, 5, css(cs, 1 - A.lluvia * .8));
    }
    const nt = ((m - 1230 + 1440) % 1440) / 610;
    if (nt >= 0 && nt <= 1) {
      const lx = x + w * (.14 + .72 * nt), ly = y + h * .52 - Math.sin(Math.PI * nt) * h * .4, f = faseLuna(), a = 1 - A.lluvia * .85;
      disco(lx, ly, 9, `rgba(200,210,255,${.06 * a})`);
      disco(lx, ly, 5, `rgba(236,232,214,${a})`);
      // la sombra de la fase: un disco del color del cielo desplazado
      const d = (f < .5 ? 1 - f * 2 : (f - .5) * 2) * 11 * (f < .5 ? 1 : -1);
      if (Math.abs(d) < 10.5) disco(lx + d, ly, 5, css(mezcla(c0, c1, .3), a));
    }
    // nubes
    const nubes = 4 + Math.round(A.lluvia * 5), cn = mezcla(mezcla(c1, [1, 1, 1], .35 + A.sol * .4), [.34, .36, .4], A.lluvia * .7 + noche * .45);
    for (let i = 0; i < nubes; i++) {
      const nw = 18 + hash(i + 3) * 26, nx = x - nw + ((hash(i + 1) * 400 + t * (1.2 + hash(i) * 1.5)) % (w + nw * 2)), ny = y + 4 + hash(i + 7) * h * .36;
      const sombra = css(mezcla(cn, c0, .35), .85), cc = css(cn, .9);
      r(nx + 3, ny + 4, nw - 3, 4, sombra); r(nx, ny + 2, nw, 4, cc); r(nx + nw * .2, ny - 1, nw * .45, 4, cc); r(nx + nw * .5, ny, nw * .32, 3, cc);
    }
    // la calle: edificios de enfrente, siempre los mismos
    const lejos = mezcla([.025, .03, .055], mezcla([.46, .44, .43], c1, .2), A.sol), cerca = mezcla(lejos, [0, 0, 0], .25);
    const suelo = y + h, visible = Math.min(x + w, L.out.x) - 10; // lo que no tapa el monitor
    let bx = x - 5, i = 0, especial = null;
    while (bx < x + w) {
      const bw = 13 + Math.floor(hash(i * 3 + 412) * 20), bh = Math.round(h * (.2 + hash(i * 5 + 1) * .3)), top = suelo - bh;
      r(bx, top, bw, bh, css(i % 2 ? lejos : cerca)); r(bx, top, bw, 1, css(mezcla(lejos, c1, .4)));
      if (hash(i + 31) > .6) r(bx + 3, top - 5, 1, 5, css(cerca));
      if (!especial && bx > x + 4 && bx + bw / 2 < visible && bh > h * .26) especial = { x: bx + (bw >> 1) - 3, y: top + 6, w: 6, h: 8 };
      // ventanas de los pisos: de tarde se encienden, de madrugada casi ninguna
      const prob = m > 1140 ? .45 - (m - 1140) / 300 * .2 : m < 400 ? Math.max(.02, .25 - m / 120 * .1) : 0;
      for (let vy = top + 4; vy < suelo - 6; vy += 6) for (let vx = bx + 2; vx < bx + bw - 3; vx += 4) {
        const k = hash(vx * 1.7 + vy * 3.1);
        if (A.sesion ? false : k < prob) r(vx, vy, 2, 3, `rgba(240,196,110,${.7 + hash(k) * .3})`);
        else r(vx, vy, 2, 3, css(mezcla(i % 2 ? lejos : cerca, c1, .18 + A.sol * .12)));
      }
      bx += bw + (hash(i + 77) > .7 ? 4 : 0); i++;
    }
    // la ventana de enfrente: de noche, siempre encendida
    if (especial) {
      // el morse y los timbres mandan sobre la luz; cuando E. ya puede dormir, se apaga para siempre
      const apagada = typeof Pistas !== 'undefined' && Pistas.apagadaEnfrente();
      const e = especial, on = A.morse != null ? A.morse : A.timbreEnfrente ? A.timbreEnfrente - 1 : apagada || A.enfrenteNoche === 'off' ? 0 : A.ventanaEnfrente;
      r(e.x - 1, e.y - 1, e.w + 2, e.h + 2, css(cerca));
      r(e.x, e.y, e.w, e.h, on ? '#e8b860' : css(mezcla(lejos, c1, .3)));
      if (on) { r(e.x, e.y, 1, e.h, '#b88840'); r(e.x + e.w - 1, e.y, 1, e.h, '#b88840'); }
      const capi = typeof Casa !== 'undefined' ? Casa.capitulo : 0;
      if (A.figura > .01 && capi < 3 && on && !apagada) { const a = A.figura; r(e.x + 2, e.y + 1, 2, 2, `rgba(20,12,6,${a})`); r(e.x + 1, e.y + 3, 4, 5, `rgba(20,12,6,${a})`); }
      L.enfrente = e;
    }
    // farola
    const fx = Math.min(x + Math.round(w * .8), visible - 4), fy = suelo - Math.round(h * .46), farola = A.farola * A.parpadeo;
    r(fx, fy, 1, suelo - fy, css(mezcla([.02, .02, .03], [.25, .25, .27], A.sol))); r(fx - 7, fy, 8, 1, css(mezcla([.02, .02, .03], [.25, .25, .27], A.sol)));
    r(fx - 9, fy, 4, 2, farola > .5 ? '#ffd890' : '#3c3c40');
    if (farola > .1) {
      for (let j = 2; j < suelo - fy; j++) { const a = .16 * farola * (1 - j / (suelo - fy)), ww = 2 + j * .5; r(fx - 7 - ww / 2, fy + j, ww, 1, `rgba(255,190,100,${a})`); }
      r(fx - 16, suelo - 2, 18, 2, `rgba(255,190,100,${.3 * farola})`);
    }
    // a partir del capítulo 3, quien estaba en la ventana está en la calle
    if (A.figura > .01 && typeof Casa !== 'undefined' && Casa.capitulo >= 3 && !Pistas.apagadaEnfrente()) { const a = A.figura, px = fx - 10; r(px, suelo - 10, 2, 2, `rgba(8,6,6,${a})`); r(px - 1, suelo - 8, 4, 6, `rgba(8,6,6,${a})`); r(px, suelo - 2, 1, 2, `rgba(8,6,6,${a})`); r(px + 2, suelo - 2, 1, 2, `rgba(8,6,6,${a})`); }
    r(x, suelo - 2, w, 2, css(mezcla([.01, .01, .02], [.3, .3, .3], A.sol)));
    // lluvia: rayas y gotas pegadas al cristal
    if (A.lluvia > .05) {
      for (let k = 0; k < 70 * A.lluvia; k++) {
        const rx = (hash(k) * w + t * 22) % w, ry = (hash(k + 99) * h + t * (150 + hash(k) * 60)) % h;
        r(x + rx, y + ry, 1, 3, `rgba(190,205,230,${.18 + noche * .1})`);
      }
      for (let k = 0; k < 18 * A.lluvia; k++) {
        const gx = x + hash(k + 300) * w, gy = y + ((hash(k + 301) * h + t * (2 + hash(k) * 5)) % h);
        r(gx, gy, 2, 2, `rgba(220,230,245,.22)`); r(gx, gy + 2, 1, 2, `rgba(220,230,245,.12)`);
      }
    }
    // reflejo del monitor en el cristal, solo se nota a oscuras
    if (encendido && noche > .3) r(x + w - 18, y + h * .55, 12, 9, `rgba(124,220,255,${.08 * noche})`);
    if (A.rayo > 0) r(x, y, w, h, `rgba(230,236,255,${A.rayo * .85})`);
    g.restore();
    // cruz del marco y luz propia de cada cristal (menos lo que tapa la persiana)
    r(mx, y, 3, h, marco); r(mx + 2, y, 1, h, '#a89e88'); r(x, hy, w, 3, marco); r(x, hy + 2, w, 1, '#a89e88');
    for (const [px, pw] of [[x, mx - x], [mx + 3, x + w - mx - 3]]) for (const [py, pv] of [[y, hy - y], [hy + 3, y + h - hy - 3]]) {
      const a = Math.max(py, y + ph), b = py + pv;
      luz(px, a, pw, b - a);
    }
    // persiana
    r(x - 5, y - 6, w + 10, 6, '#bcb29c'); r(x - 5, y - 6, w + 10, 1, '#e4dcc8');
    for (let yy = 0; yy < ph; yy += 3) { r(x - 3, y + yy, w + 6, 2, '#ddd3ba'); r(x - 3, y + yy + 2, w + 6, 1, '#a49880'); }
    if (ph > 0) { r(x - 4, y + ph, w + 8, 3, '#b0a48a'); r(x - 4, y + ph, w + 8, 1, '#e8e0cc'); }
    const cy = y + ph + 3;
    r(x + w - 8, cy, 1, 16, '#6c6450'); r(x + w - 9, cy + 16, 3, 4, '#8c8068');
    // alféizar
    r(x - 14, y + h + 9, w + 28, 5, '#e0d8c2'); r(x - 14, y + h + 9, w + 28, 1, '#fffaea'); r(x - 12, y + h + 14, w + 24, 2, '#00000040');
    objeto('ventana', x - 9, y - 9, w + 18, h + 22);
    const sy = y + h + 9, M = typeof Casa !== 'undefined' ? Casa.datos.marcas : {};
    // capítulo 6: un marco de foto en el alféizar, boca abajo (o de pie, si lo has levantado)
    if (Casa.capitulo >= 6 && x + 4 > 0) {
      const mx = Math.max(x + 2, 2);
      if (M.marcoArriba) { r(mx, sy - 20, 18, 20, '#5c3c24'); r(mx + 2, sy - 18, 14, 16, '#e8b878'); r(mx + 2, sy - 8, 14, 6, '#4c7c3c'); r(mx + 5, sy - 15, 5, 7, '#2c5c2c'); r(mx + 9, sy - 9, 2, 3, '#3c2c24'); r(mx + 12, sy - 8, 1, 2, '#3c2c24'); }
      else { r(mx, sy - 4, 20, 4, '#5c3c24'); r(mx, sy - 4, 20, 1, '#8c6444'); r(mx + 8, sy - 6, 4, 2, '#3c2c1c'); }
      objeto('marco', mx - 2, sy - 22, 24, 24);
    }
    // 2 de septiembre: una vela en el alféizar
    if (typeof Fechas !== 'undefined' && Fechas.cumple()) {
      const vx = Math.min(x + w - 10, L.out.x - 14), fl = Math.sin(t * 13) + Math.sin(t * 7.3);
      r(vx, sy - 12, 5, 12, '#f4ecd8'); r(vx, sy - 12, 1, 12, '#ffffff'); r(vx + 2, sy - 14, 1, 2, '#2c2420');
      r(vx + 1 + (fl > 1 ? 1 : 0), sy - 18, 3, 4, '#ffd070'); r(vx + 2, sy - 20, 1, 2, '#fff4c0'); luz(vx + 1, sy - 20, 4, 6);
      objeto('vela', vx - 3, sy - 22, 11, 22);
    }
  }
  function disco(cx, cy, rad, c) {
    g.fillStyle = c;
    for (let j = -rad; j <= rad; j++) { const a = Math.floor(Math.sqrt(rad * rad - j * j)); g.fillRect(Math.round(cx - a), Math.round(cy + j), a * 2 + 1, 1); }
  }

  /* --- Pared derecha: bombilla, reloj, nota de Marcos, calendario --- */
  function bombilla(A) {
    const b = L.bomb; if (!b) return;
    const on = A.bombilla, k = on ? A.parpadeo : 0;
    r(b.x, 0, 1, b.y - 6, '#1c1a18');
    r(b.x - 3, b.y - 7, 7, 6, '#2c2824'); r(b.x - 3, b.y - 7, 7, 1, '#5c5448');
    const vid = on ? css(mezcla([.55, .5, .42], [1, .94, .74], k)) : '#9c968a';
    r(b.x - 3, b.y - 1, 7, 7, vid); r(b.x - 4, b.y + 1, 9, 4, vid); r(b.x - 2, b.y + 6, 5, 2, vid);
    if (on && k > .4) { r(b.x - 1, b.y + 1, 3, 2, '#fffbe8'); luz(b.x - 4, b.y - 1, 9, 9); }
    else r(b.x - 2, b.y, 2, 2, '#d0ccc0');
    // la cadenita
    for (let j = 0; j < 22; j += 2) r(b.x + 5, b.y - 4 + j, 1, 1, '#8c8470');
    r(b.x + 4, b.y + 18, 3, 3, '#a89c80');
    objeto('bombilla', b.x - 6, b.y - 10, 14, 34);
  }
  function reloj(A, t) {
    const c = L.reloj; if (!c) return;
    const R = 12;
    disco(c.x + 1, c.y + 2, R + 1, '#00000030');
    disco(c.x, c.y, R + 1, '#3c3428'); disco(c.x, c.y, R, '#efe8d4');
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; r(c.x + Math.sin(a) * (R - 2), c.y - Math.cos(a) * (R - 2), 1, 1, i % 3 ? '#8c8470' : '#2c2820'); }
    // en la sesión 412 el reloj de pared se queda en las 02:11
    const m = A.sesion ? 131 : A.min, seg = A.sesion ? Math.sin(t * 9) * .04 : (Date.now() / 1000 % 60) / 60;
    const aguja = (ang, largo, col) => { for (let j = 0; j <= largo; j++) r(c.x + Math.sin(ang) * j, c.y - Math.cos(ang) * j, 1, 1, col); };
    aguja((m % 720) / 720 * Math.PI * 2, 6, '#1c1814');
    aguja((m % 60) / 60 * Math.PI * 2, 9, '#1c1814');
    aguja(seg * Math.PI * 2, 10, '#c03028');
    r(c.x, c.y, 1, 1, '#c03028');
    objeto('reloj', c.x - R - 1, c.y - R - 1, R * 2 + 3, R * 2 + 3);
  }
  function nota() {
    const { x, y, w, h } = L.nota;
    const ang = (j) => Math.round(Math.sin(j * .07) * 1);
    r(x + 2, y + 3, w, h, '#00000038');
    for (let j = 0; j < h; j++) r(x + ang(j), y + j, w, 1, j < 3 ? '#e4d060' : '#f2e078');
    r(x + w - 9, y + h - 9, 9, 9, '#d8c458'); r(x + w - 9, y + h - 9, 1, 9, '#c4b04c');
    r(x + (w >> 1) - 2, y - 1, 5, 4, '#c03028'); r(x + (w >> 1) - 1, y - 1, 2, 1, '#ff8070');
    Fuente.texto(g, 'TECLAS', x + 6, y + 6, '#3c3020', { negrita: true });
    r(x + 6, y + 15, 30, 1, '#7c6c38');
    // garabatos: no se leen de lejos
    for (let k = 0; k < 7; k++) {
      const ly = y + 20 + k * 6, lw = 16 + Math.floor(hash(k + 5) * (w - 26));
      for (let i = 0; i < lw; i++) r(x + 6 + i, ly + Math.round(Math.sin(i * .9 + k) * .6), 1, 1, hash(i + k * 40) > .25 ? '#4c4030' : '#f2e078');
    }
    Fuente.texto(g, 'M.', x + w - 16, y + h - 11, '#4c4030');
    const x0 = Math.max(x - 1, L.der); // lo que tapa el monitor no se toca
    objeto('nota', x0, y - 2, x + w + 2 - x0, h + 4);
  }
  function calendario() {
    const c = L.cal; if (!c) return;
    const { x, y, w, h } = c;
    r(x + 2, y + 2, w, h, '#00000030'); r(x, y, w, h, '#f4f0e4'); r(x, y, w, 14, '#b83c30');
    r(x + (w >> 1) - 1, y - 3, 3, 3, '#4c4840');
    Fuente.texto(g, 'ABRIL', x + 4, y + 3, '#ffffff', { negrita: true });
    Fuente.texto(g, '07', x + w - 14, y + 3, '#ffd8d0');
    // días: hasta el 10 tachados, el 11 con un círculo
    for (let d = 0; d < 30; d++) {
      const col = (d + 6) % 7, fila = Math.floor((d + 6) / 7), cx = x + 3 + col * 6, cy = y + 17 + fila * 7;
      r(cx, cy, 4, 4, '#d4ccb8');
      if (d < 10) { r(cx, cy, 1, 1, '#c03028'); r(cx + 1, cy + 1, 1, 1, '#c03028'); r(cx + 2, cy + 2, 1, 1, '#c03028'); r(cx + 3, cy + 3, 1, 1, '#c03028'); }
      if (d === 10) { const c = Fechas.abril11() ? '#ff2010' : '#c03028'; r(cx - 1, cy - 1, 6, 1, c); r(cx - 1, cy + 4, 6, 1, c); r(cx - 1, cy, 1, 4, c); r(cx + 4, cy, 1, 4, c); if (Fechas.abril11()) { r(cx - 2, cy - 2, 8, 1, c); r(cx - 2, cy + 5, 8, 1, c); } }
    }
    // capítulo 4: alguien ha arrancado el día 12 (un agujero roto en la hoja)
    if (Casa.capitulo >= 4) { const hx = x + 3 + 3 * 6 - 1, hy = y + 17 + 2 * 7 - 1; r(hx, hy, 7, 7, '#55757a'); r(hx + 1, hy - 1, 3, 1, '#55757a'); r(hx + 7, hy + 2, 1, 3, '#55757a'); r(hx + 2, hy + 7, 4, 1, '#55757a'); }
    objeto('calendario', x, y - 3, w + 2, h + 5);
  }

  /* --- La mesa ---
     Se ve como desde la silla: un poco desde arriba. De cada cosa se ve la cara de arriba (la boca de la taza,
     la tierra de la maceta, la etiqueta del disquete) y la luz viene de la ventana, a la izquierda.
     Lo de la mesa se puede agarrar y mover de lado: Escena.sitio guarda cuánto se ha movido cada cosa. */
  const sitio = Almacen.leer('cuarto.sitio', {});
  const guardarSitio = () => Almacen.guardar('cuarto.sitio', sitio);
  let agarrado = null;
  // x de una cosa movida, sin salirse de su lado de la mesa
  function pos(id, x, ancho, lado, asoma) {
    const tapa = asoma ? Math.round(ancho * .6) : 0;
    const min = L.vertical ? 3 : lado === 'izq' ? 3 : L.der + 3 - tapa, max = L.vertical ? L.w - ancho - 3 : lado === 'izq' ? L.out.x - ancho - 3 + tapa : L.w - ancho - 3;
    const xx = Math.round(Math.max(min, Math.min(Math.max(min, max), x + (sitio[id] || 0))));
    sitio[id] = xx - x;
    return xx;
  }
  const alzado = id => agarrado === id ? 4 : 0;
  function elipse(cx, cy, rx, ry, c) {
    g.fillStyle = c;
    for (let j = -ry; j <= ry; j++) { const a = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + .5)) ** 2))); g.fillRect(Math.round(cx - a), Math.round(cy + j), a * 2, 1); }
  }
  // sombra en la mesa: más grande y más suave si la cosa está levantada
  const sombra = (cx, cy, rx, ry, alto) => { elipse(cx + 2 + alto, cy + alto * .5, rx + alto, ry, `rgba(20,10,4,${.32 - alto * .04})`); elipse(cx + 1, cy, rx * .7, Math.max(1, ry - 1), `rgba(20,10,4,${alto ? .05 : .18})`); };
  // tono de una superficie redonda según de dónde le dé la luz (u: 0 izquierda, 1 derecha)
  const cilindro = (u, cl, cm, cs, co) => u < .14 ? cl : u < .5 ? cm : u < .82 ? cs : co;

  function planta(x0, y, A) {
    const x = pos('planta', x0 - 22, 44, 'izq') + 22, al = alzado('planta'); y -= al;
    sombra(x, y + al, 22, 4, al);
    // maceta: un cono con la boca vista desde arriba
    for (let j = 0; j < 27; j++) {
      const half = Math.round(17 - j / 26 * 4);
      for (let i = -half; i < half; i++) r(x + i, y - 28 + j, 1, 1, cilindro((i + half) / (half * 2), '#e08a60', '#c0643c', '#a04c2c', '#7c3420'));
    }
    elipse(x, y - 2, 13, 2, '#7c3420');
    elipse(x, y - 29, 20, 5, '#d07448'); elipse(x, y - 30, 20, 4, '#e89468');
    elipse(x, y - 29, 16, 3, '#3c2414');
    for (let i = 0; i < 9; i++) r(x - 12 + hash(i) * 24, y - 30 + hash(i + 3) * 3, 1, 1, '#5c3c24');
    // de día las hojas buscan la ventana; de noche, la pantalla
    const giro = (A.sesion ? -.22 : -.1 * (1 - A.sol)) + .06 * A.sol, sac = t0('planta'), mueve = (sac < 2 ? Math.sin(sac * 14) * .12 * (1 - sac / 2) : 0) + (agarrado === 'planta' ? Math.sin(performance.now() / 90) * .05 : 0);
    const hoja = (ang, largo, c1, c2) => {
      ang += giro + mueve * (1 + Math.cos(ang));
      for (let i = 0; i < largo; i++) {
        const t = i / largo, px = x + Math.cos(ang) * i * .95, py = y - 31 - Math.sin(ang) * i + t * t * largo * .55, gr = Math.max(1, Math.round(Math.sin(Math.PI * Math.min(1, t * .92 + .08)) * 7));
        r(px - gr / 2, py - gr / 2, gr, gr, c1); r(px - gr / 2, py - gr / 2, Math.max(1, gr / 2), 1, c2);
      }
    };
    [[.5, 40], [2.6, 42], [1.05, 52], [2.1, 50], [1.55, 56], [.15, 30], [2.95, 30]].forEach(([a, l], i) => hoja(a, l, i % 2 ? '#2f7a44' : '#3f9450', i % 2 ? '#56a860' : '#7cc46c'));
    objeto('planta', x - 40, y - 92, 80, 94);
  }
  function disquetes(x0, y) {
    const x = pos('disquetes', x0, 48, 'izq'), al = alzado('disquetes'); y -= al;
    const sac = t0('disquete'), fuera = sac < 3 ? Math.round(Math.sin(Math.min(1, sac * 3) * Math.PI / 2) * 9 * Math.min(1, (3 - sac) * 2)) : 0;
    sombra(x + 23, y + al, 26, 4, al);
    const C = [['#22347c', '#3c56b4'], ['#98282f', '#c8464e'], ['#2a2e32', '#4a4f54'], ['#1c6c56', '#2c9c7c']];
    const dx = [0, 2, -1, 1];
    // los cantos de los cuatro, uno encima de otro
    for (let i = 0; i < 4; i++) {
      const yy = y - 3 - i * 3, xx = x + dx[i] + (i === 3 ? fuera : 0);
      r(xx, yy, 44, 3, C[i][0]); r(xx, yy, 44, 1, C[i][1]); r(xx + 43, yy, 1, 3, '#00000040');
    }
    // la cara de arriba del último: la chapa de metal al fondo y la etiqueta delante
    const xx = x + dx[3] + fuera, yt = y - 12;
    for (let j = 0; j < 11; j++) { const m = Math.round((10 - j) * .3); r(xx + m, yt - 11 + j, 44 - m * 2, 1, j ? C[3][1] : '#58c0a0'); }
    r(xx + 14, yt - 11, 16, 5, '#b4bac2'); r(xx + 14, yt - 11, 16, 1, '#e4e8ec'); r(xx + 19, yt - 10, 4, 3, '#5c6068');
    r(xx + 5, yt - 5, 34, 5, '#efe9da'); r(xx + 5, yt - 5, 34, 1, '#ffffff');
    if (Casa.capitulo >= 1) { r(xx + 5, yt - 7, 34, 7, '#efe9da'); Fuente.texto(g, '412', xx + 15, yt - 8, '#b02020', { negrita: true }); }
    else for (let i = 0; i < 20; i++) if (hash(i + 70) > .3) r(xx + 8 + i, yt - 3 + Math.round(Math.sin(i * .8)), 1, 1, '#3a4c9c');
    r(xx + 39, yt - 10, 2, 2, '#101814');
    objeto('disquetes', x - 4, y - 28, 56, 30);
  }
  const humea = A => !A.sesion && A.min > 390 && A.min < 640;
  function taza(x0, y, A, t) {
    const x = pos('taza', x0, 36, 'der'), al = alzado('taza'), sac = t0('taza'), tiembla = sac < .5 ? Math.round(Math.sin(sac * 60) * (1 - sac * 2)) : 0;
    y -= al;
    sombra(x + 14, y + al, 17, 3, al);
    const X = x + tiembla, B = '#d8cfb4';
    // asa, detrás a la derecha
    r(X + 24, y - 22, 8, 3, B); r(X + 29, y - 20, 3, 11, '#b8ac90'); r(X + 24, y - 11, 8, 3, '#a89c80'); r(X + 26, y - 19, 3, 8, '#3c3430');
    // cuerpo: un cilindro con la luz de la ventana a la izquierda
    for (let i = 0; i < 27; i++) {
      const u = i / 26;
      r(X + i, y - 26, 1, 24, cilindro(u, '#fffaf0', '#ece4cc', '#d2c6aa', '#aea286'));
      const bandas = [['#e04848', '#b83030', '#8c2424'], ['#40b050', '#308c3c', '#24682c'], ['#4878e0', '#3058b4', '#244088']];
      bandas.forEach((c, k) => r(X + i, y - 18 + k * 3, 1, 2, u < .3 ? c[0] : u < .75 ? c[1] : c[2]));
      const fondo = Math.round(2 * Math.sqrt(Math.max(0, 1 - ((u - .5) * 2) ** 2)));
      r(X + i, y - 2, 1, fondo, cilindro(u, '#e8e0c8', '#d2c6aa', '#b8ac90', '#9c9078'));
    }
    // la boca, vista desde arriba: el borde y el café (frío o recién hecho)
    elipse(X + 13, y - 26, 14, 4, '#fffaf0'); elipse(X + 13, y - 26, 12, 3, '#cfc4a8');
    elipse(X + 13, y - 25, 11, 2, A.sesion ? '#2c1a10' : '#4c2c1c');
    if (A.sesion) r(X + 9, y - 26, 6, 1, '#5c4030'); else r(X + 8, y - 26, 4, 1, '#8c6040');
    if (humea(A)) for (let k = 0; k < 3; k++) for (let j = 0; j < 9; j++) {
      const f = (t * .8 + k * .33 + j * .11) % 1, sx = X + 6 + k * 7 + Math.sin(f * 7 + k) * 2, sy = y - 32 - f * 26;
      r(sx, sy, 1, 2, `rgba(240,240,236,${.35 * (1 - f)})`);
    }
    objeto('taza', x - 2, y - 32, 38, 34);
  }
  function joystick(x0, y) {
    const x = pos('joystick', x0, 52, 'der'), al = alzado('joystick'); y -= al;
    const sac = t0('joystick'), ladeo = sac < .6 ? Math.round(Math.sin(sac / .6 * Math.PI) * 7) * (anim.joyDir || 1) : 0, boton = sac < .25;
    sombra(x + 26, y + al, 30, 4, al);
    // el cable sale por detrás y no llega a ninguna parte
    r(x + 6, y - 22, 1, 4, '#18181e'); r(x, y - 24, 7, 1, '#18181e'); r(x - 6, y - 23, 6, 1, '#18181e'); r(x - 10, y - 25, 4, 3, '#38383c'); r(x - 11, y - 24, 1, 1, '#a8a8a0');
    // caja: cara de delante y cara de arriba (más estrecha al fondo)
    r(x, y - 8, 52, 8, '#24242c'); r(x, y - 8, 52, 1, '#4c4c5c'); r(x + 51, y - 8, 1, 8, '#14141a'); r(x, y - 1, 52, 1, '#101014');
    for (let j = 0; j < 12; j++) { const m = Math.round((11 - j) * .35); r(x + m, y - 20 + j, 52 - m * 2, 1, j === 0 ? '#6c6c80' : j < 3 ? '#44444f' : '#3a3a46'); }
    r(x + 4, y - 5, 10, 1, '#3c3c48'); r(x + 40, y - 5, 8, 1, '#3c3c48');
    // palanca
    elipse(x + 18, y - 13, 7, 2, '#18181e');
    for (let j = 0; j < 26; j++) { const o = Math.round(ladeo * (1 - j / 26)); r(x + 16 + o, y - 39 + j, 4, 1, '#484854'); r(x + 16 + o, y - 39 + j, 1, 1, '#9090a8'); }
    const cx = x + 18 + ladeo;
    elipse(cx, y - 45, 7, 7, '#a01c1c'); elipse(cx - 1, y - 46, 6, 6, '#d02c2c'); r(cx - 4, y - 50, 3, 3, '#ff9c8c'); r(cx - 3, y - 49, 1, 1, '#ffffff');
    // botón de disparo
    r(x + 33, y - 14 + (boton ? 1 : 0), 10, 2, '#a07818'); elipse(x + 38, y - 15 + (boton ? 1 : 0), 5, 2, boton ? '#c09020' : '#f0c030');
    if (!boton) r(x + 35, y - 16, 4, 1, '#fff0a0');
    objeto('joystick', x - 2, y - 54, 56, 56);
  }

  // el cuaderno, cerrado y plano sobre la mesa: la espiral al fondo
  function cuaderno(x0, y) {
    const x = pos('cuaderno', x0, 40, 'izq', true);
    sombra(x + 20, y, 22, 3, 0);
    r(x + 1, y - 4, 38, 4, '#efe8d8'); for (let i = 0; i < 38; i += 2) r(x + 1 + i, y - 3, 1, 2, '#c8c0b0');
    for (let j = 0; j < 13; j++) { const m = Math.round((12 - j) * .25); r(x + m, y - 17 + j, 40 - m * 2, 1, j ? '#7c4428' : '#a05c38'); }
    for (let i = 3; i < 38; i += 4) { r(x + i, y - 19, 2, 3, '#a8a8b0'); r(x + i, y - 19, 1, 1, '#e8e8f0'); }
    r(x + 11, y - 12, 18, 6, '#efe8d8'); r(x + 13, y - 10, 10, 1, '#3c2c24'); r(x + 13, y - 8, 14, 1, '#7c6c5c');
    // si hay dudas o pistas nuevas, asoma un papel
    if (typeof Pistas !== 'undefined' && Pistas.dudas().length) { r(x + 30, y - 21, 6, 8, '#f4ecc8'); r(x + 30, y - 21, 6, 1, '#ffffff'); }
    objeto('cuaderno', x - 2, y - 22, 44, 24);
  }
  // la cinta de vídeo de E., tumbada (desde el capítulo 5)
  function cintaVHS(x0, y) {
    const x = pos('cinta', x0, 38, 'izq'), al = alzado('cinta'); y -= al;
    sombra(x + 19, y + al, 21, 3, al);
    r(x, y - 6, 38, 6, '#18181c'); r(x, y - 6, 38, 1, '#3c3c44');
    for (let j = 0; j < 12; j++) { const m = Math.round((11 - j) * .25); r(x + m, y - 18 + j, 38 - m * 2, 1, j ? '#26262c' : '#44444c'); }
    r(x + 8, y - 15, 22, 7, '#ece6d4'); for (let i = 0; i < 16; i++) if (hash(i + 900) > .3) r(x + 11 + i, y - 12 + Math.round(Math.sin(i)), 1, 1, '#2c3c8c');
    objeto('cinta', x - 2, y - 20, 42, 22);
  }
  // el teléfono con contestador (desde el capítulo 2)
  function telefono(x0, y, t) {
    const x = pos('telefono', x0, 44, 'der', true), suena = typeof Telefono !== 'undefined' && Telefono.sonando, sal = suena && Math.floor(t * 18) % 2 ? 1 : 0;
    sombra(x + 22, y, 24, 3, 0);
    r(x, y - 7, 44, 7, '#a89e88'); r(x, y - 7, 44, 1, '#d8d0bc'); r(x + 43, y - 7, 1, 7, '#7c7462');
    for (let j = 0; j < 15; j++) { const m = Math.round((14 - j) * .3); r(x + m, y - 22 + j, 44 - m * 2, 1, j ? '#d0c8b2' : '#ece4d0'); }
    // teclas y el piloto del contestador
    for (let i = 0; i < 9; i++) r(x + 26 + (i % 3) * 4, y - 16 + Math.floor(i / 3) * 3, 3, 2, '#f4ecd8');
    const led = typeof Telefono !== 'undefined' && Telefono.pendientes > 0 && Math.floor(t * 2) % 2;
    r(x + 4, y - 5, 3, 2, led ? '#ff4030' : '#6c2c24'); if (led) luz(x + 4, y - 5, 3, 2);
    r(x + 10, y - 5, 12, 3, '#5c5444'); r(x + 12, y - 4, 2, 1, '#2c2820'); r(x + 18, y - 4, 2, 1, '#2c2820');
    // el auricular: salta cuando suena
    const hy = y - 26 - sal;
    r(x + 3, hy, 20, 5, '#3c3834'); r(x + 3, hy, 20, 1, '#6c6660'); r(x + 1, hy + 1, 5, 6, '#3c3834'); r(x + 20, hy + 1, 5, 6, '#3c3834');
    for (let i = 0; i < 6; i++) r(x + 24 + i, hy + 6 + (i % 2), 1, 1, '#3c3834');
    objeto('telefono', x - 2, y - 30, 48, 32);
  }
  // la segunda taza, pequeña (desde el capítulo 8)
  function taza2(x0, y) {
    const x = pos('taza2', x0, 20, 'der'), al = alzado('taza2'); y -= al;
    sombra(x + 9, y + al, 10, 2, al);
    for (let i = 0; i < 16; i++) { const u = i / 15; r(x + i, y - 15, 1, 14, cilindro(u, '#f8c8d4', '#e8a0b4', '#c87c90', '#a86074')); }
    r(x + 4, y - 11, 1, 3, '#f0d040'); r(x + 3, y - 10, 3, 1, '#f0d040');
    r(x + 15, y - 12, 4, 2, '#c87c90'); r(x + 17, y - 11, 2, 6, '#a86074'); r(x + 15, y - 6, 4, 2, '#a86074');
    elipse(x + 8, y - 15, 8, 2, '#fff0f4'); elipse(x + 8, y - 15, 6, 1, '#7c4c2c');
    objeto('taza2', x - 2, y - 19, 24, 21);
  }
  // un dibujo de Ada en la pared (desde el capítulo 3): un faro con rayos
  function dibujo() {
    if (Casa.capitulo < 3 || !L.cal) return;
    const x = L.cal.x - 38, y = L.cal.y + 6;
    if (x < L.der + 4) return;
    r(x + 1, y + 1, 32, 26, '#00000030'); r(x, y, 32, 26, '#faf6ec'); r(x + 15, y - 2, 2, 3, '#c03028');
    r(x + 14, y + 9, 4, 13, '#f4f0e8'); r(x + 14, y + 12, 4, 2, '#d03028'); r(x + 14, y + 17, 4, 2, '#d03028'); r(x + 13, y + 7, 6, 2, '#2c2c34');
    r(x + 15, y + 5, 2, 2, '#f0c030'); for (let i = 1; i < 7; i++) { r(x + 15 - i * 2, y + 6 - i * .3, 1, 1, '#f0c030'); r(x + 17 + i * 2, y + 6 - i * .3, 1, 1, '#f0c030'); }
    r(x + 2, y + 21, 28, 3, '#3c7cc8'); r(x + 10, y + 20, 12, 2, '#8c6c44');
    objeto('dibujo', x, y - 2, 32, 28);
  }

  /* --- Delante de mí: el teclado y el ratón. Solo se ven si me alejo un poco de la pantalla --- */
  const FILAS = [
    [['º'], ['1'], ['2'], ['3'], ['4'], ['5'], ['6'], ['7'], ['8'], ['9'], ['0'], ["'"], ['¡'], ['Backspace', 2]],
    [['Tab', 1.5], ['q'], ['w'], ['e'], ['r'], ['t'], ['y'], ['u'], ['i'], ['o'], ['p'], ['`'], ['+'], ['Enter', 1.5]],
    [['CapsLock', 1.75], ['a'], ['s'], ['d'], ['f'], ['g'], ['h'], ['j'], ['k'], ['l'], ['ñ'], ['´'], ['ç'], ['Enter', 1.25]],
    [['Shift', 1.25], ['<'], ['z'], ['x'], ['c'], ['v'], ['b'], ['n'], ['m'], [','], ['.'], ['-'], ['Shift', 2.75]],
    [['Control', 1.5], ['Meta'], ['Alt', 1.25], [' ', 6.25], ['AltGraph', 1.25], ['ArrowLeft'], ['ArrowDown'], ['ArrowRight']],
  ];
  function teclado(t) {
    const top = L.out.y + L.out.h + L.pie + 6, sitioAbajo = L.h - top;
    // el teclado y el ratón son cosa del ordenador: en el móvil y la tableta no están
    if (sitioAbajo < 16 || Dispositivo.tactil || L.vertical) return;
    const kw = Math.round(Math.min(L.out.w * .6, 300)), x0 = (L.w - kw) >> 1, fila = 7, kh = fila * 5 + 8;
    const pulsadas = (typeof UI !== 'undefined' && UI.mantenidas) || new Set(), sac = t0('teclado');
    sombra(L.w / 2, top + kh + 1, kw / 2 + 2, 3, 0);
    // carcasa: de delante (cerca de mí) más ancha que de atrás
    for (let j = 0; j < kh; j++) { const m = Math.round((kh - j) * .12); r(x0 + m, top + j, kw - m * 2, 1, j < 1 ? '#f0e8d4' : '#cfc6ae'); }
    r(x0, top + kh, kw, 3, '#9c9278');
    FILAS.forEach((f, j) => {
      const y = top + 4 + j * fila, m = Math.round((kh - 4 - j * fila) * .12) + 4, ancho = kw - m * 2, u = ancho / f.reduce((s, k) => s + (k[1] || 1), 0);
      let x = x0 + m;
      f.forEach(([k, n = 1], i) => {
        const fan = t0('fantasma'), sola = fan < 1.4 ? ['a', 'd', 'a'][Math.min(2, Math.floor(fan / .45))] : null;
        const w = Math.max(2, Math.round(u * n) - 1), abajo = pulsadas.has(k) || k === sola || (sac < .35 && hash(j * 17 + i + Math.floor(sac * 12)) > .85);
        r(x, y + 1, w, fila - 1, '#8c846c');
        r(x, y + (abajo ? 1 : 0), w, fila - 2, abajo ? '#bab098' : '#e8e0c8');
        if (!abajo) r(x, y, w, 1, '#fffaf0');
        x += Math.round(u * n);
      });
    });
    objeto('teclado', x0, top, kw, kh + 3);
    // alfombrilla con un faro y el ratón, que se mueve con el puntero
    const px = x0 + kw + 14, pw = Math.min(56, L.w - px - 6), ph = kh + 2;
    if (pw < 30) return;
    r(px, top, pw, ph, '#2c3440'); r(px, top, pw, 1, '#4c5868');
    const fx = px + pw - 12; r(fx, top + 6, 4, 14, '#e8e4dc'); r(fx, top + 10, 4, 3, '#c03028'); r(fx - 1, top + 4, 6, 2, '#f0d060'); r(fx - 2, top + 20, 8, 2, '#5c6878');
    const mx = typeof UI !== 'undefined' && Sis.VW ? UI.mx / Sis.VW : .5, my = typeof UI !== 'undefined' && Sis.VH ? UI.my / Sis.VH : .5;
    const rx = Math.round(px + 4 + mx * (pw - 16)), ry = Math.round(top + 3 + my * (ph - 18)), clic = typeof UI !== 'undefined' && UI.abajo;
    r(rx + 4, ry - 6, 1, 6, '#9c9278'); r(rx + 4, top - 2, 1, ry - top - 4, '#9c9278');
    sombra(rx + 5, ry + 14, 6, 2, 0);
    elipse(rx + 5, ry + 7, 5, 7, '#cfc6ae'); elipse(rx + 4, ry + 6, 4, 6, '#ece4cc');
    r(rx + 1, ry + 4, 8, 1, '#9c9278'); r(rx + 5, ry, 1, 4, '#9c9278');
    if (clic) r(rx + 1, ry + 1, 4, 3, '#bab098');
    objeto('raton', px, top, pw, ph);
  }

  // La pared y la mesa: lo que no se mueve nunca. Se pinta una vez por tamaño de ventana
  let cacheFondo = null, claveFondo = '';
  function fondo(w, h, mesa) {
    const k = w + 'x' + h + ':' + mesa;
    if (k === claveFondo) return cacheFondo;
    claveFondo = k; cacheFondo ||= document.createElement('canvas');
    cacheFondo.width = w; cacheFondo.height = h;
    const f = cacheFondo.getContext('2d'), q = (x, y, ww, hh, c) => { f.fillStyle = c; f.fillRect(Math.round(x), Math.round(y), Math.round(ww), Math.round(hh)); };
    q(0, 0, w, mesa, '#55757a');
    for (let x = (w >> 1) % 24 - 24; x < w; x += 24) { q(x, 0, 10, mesa, '#4e6d73'); q(x + 12, 0, 1, mesa, '#6a8a8c'); q(x + 21, 0, 1, mesa, '#6a8a8c'); }
    // manchas de humedad en la pared, arriba
    for (let i = 0; i < 6; i++) { const mx = hash(i + 2) * w, my = hash(i + 8) * mesa * .3, mr = 10 + hash(i + 4) * 22; for (let j = 0; j < mr; j += 2) q(mx - mr + j, my + j * .4, (mr - j) * 2, 2, 'rgba(40,52,44,.05)'); }
    q(0, mesa - 9, w, 8, '#dcd0b0'); q(0, mesa - 9, w, 1, '#f4ecd0'); q(0, mesa - 3, w, 2, '#a89c80');
    q(0, mesa, w, h - mesa, '#8c5c38'); q(0, mesa - 1, w, 2, '#c08850');
    for (let y = mesa + 3, i = 0; y < h; y += 3 + (i % 3), i++) for (let x = (i * 53) % 90 - 90; x < w; x += 90 + (i % 4) * 17) q(x, y, 46 + (i * 31) % 40, 1, i % 2 ? '#7c4e2e' : '#9c6a42');
    return cacheFondo;
  }
  // el móvil del personaje, boca arriba en la mesa (solo en pantallas táctiles). Se enciende si hay mensajes
  function movil(x0, y, t) {
    const x = pos('movil', x0, 30, 'der', true), nuevos = typeof Cuarto !== 'undefined' ? Cuarto.smsNuevos : 0;
    sombra(x + 15, y, 16, 2, 0);
    r(x, y - 4, 30, 4, '#1c1c22'); r(x, y - 4, 30, 1, '#3c3c48');
    for (let j = 0; j < 12; j++) { const m = Math.round((11 - j) * .2); r(x + m, y - 16 + j, 30 - m * 2, 1, j ? '#101014' : '#2c2c34'); }
    if (nuevos) { const k = .6 + .4 * Math.sin(t * 3); r(x + 4, y - 14, 22, 8, `rgba(60,${150 + k * 60 | 0},220,1)`); r(x + 6, y - 12, 12, 1, '#e8f4ff'); r(x + 6, y - 10, 8, 1, '#c0e0f8'); luz(x + 4, y - 14, 22, 8); }
    else r(x + 4, y - 14, 22, 8, '#16161c');
    objeto('movil', x - 2, y - 20, 34, 22);
  }
  // Reparte las cosas de un lado de la mesa: entra lo que cabe, por prioridad, y se colocan en su orden
  function repartir(cosas, x0, x1, lado) {
    let libre = x1 - x0;
    const van = [];
    for (const c of cosas.filter(c => c.si !== false).sort((a, b) => a.prio - b.prio))
      if (c.ancho + 8 <= libre) { van.push(c); libre -= c.ancho + 8; }
      else if (c.esencial) { van.push(c); libre = 0; }
    const orden = cosas.filter(c => van.includes(c)), total = orden.reduce((s, c) => s + c.ancho, 0);
    const hueco = Math.max(2, (x1 - x0 - total) / (orden.length + 1));
    let x = libre > 0 ? x0 + hueco : (lado === 'izq' ? x1 - total - 4 : x0 + 4);
    for (const c of orden) { c.fn(Math.round(x)); x += c.ancho + (libre > 0 ? hueco : 4); }
  }
  function dibujar(est) {
    const { w, h, out, scr, bot, pie, mesa } = L, A = est.A, t = est.t;
    if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
    L.obj = []; luces = [];
    // la pared y la mesa no cambian: se pintan una vez y se copian (ahorra mucho en equipos lentos)
    g.globalCompositeOperation = 'copy'; g.drawImage(fondo(w, h, mesa), 0, 0); g.globalCompositeOperation = 'source-over';
    ventana(A, t, est.encendido);
    reloj(A, t); calendario();
    nota();
    dibujo();
    // la mesa: a cada lado, lo que quepa, por orden de importancia (el cuaderno y el teléfono, siempre).
    // En vertical, dos filas debajo del monitor: lo de la izquierda delante y lo de la derecha detrás
    const bajo = out.y + out.h + pie, libre = h - bajo - (Dispositivo.tactil && L.vertical ? Math.ceil(64 / L.P) : 0), filas = L.vertical && libre > 130; // abajo van los botones táctiles
    const piso = filas ? bajo + Math.round(libre * .42) : Math.min(h - 5, bajo - 4), piso2 = filas ? Math.min(h - 8, piso + Math.round(libre * .38)) : piso;
    const der = out.x + out.w, cap = Casa.capitulo;
    const izq = filas ? [4, w - 4] : [4, out.x - 4], dch = filas ? [4, w - 4] : [der + 4, w - 4];
    repartir([
      { id: 'planta', ancho: 44, prio: 1, fn: x => planta(x + 22, piso - 4, A) },
      { id: 'cuaderno', ancho: 40, prio: 0, fn: x => cuaderno(x, piso), esencial: true },
      { id: 'cinta', ancho: 38, prio: 3, si: cap >= 5, fn: x => cintaVHS(x, piso) },
      { id: 'disquetes', ancho: 48, prio: 2, fn: x => disquetes(x, piso) },
    ], izq[0], izq[1], 'izq');
    repartir([
      { id: 'telefono', ancho: 44, prio: 0, si: cap >= 2 || Casa.datos.marcas.telefono, fn: x => telefono(x, piso2, t), esencial: true },
      // solo en pantallas táctiles: el móvil del personaje, con mensajes de un número que no tiene guardado
      { id: 'movil', ancho: 30, prio: 0, si: Dispositivo.tactil, fn: x => movil(x, piso2, t), esencial: true },
      { id: 'joystick', ancho: 54, prio: 2, fn: x => joystick(x + 2, piso2) },
      { id: 'taza', ancho: 36, prio: 1, fn: x => taza(x, piso2 - 8, A, t) },
      { id: 'taza2', ancho: 22, prio: 3, si: cap >= 8, fn: x => taza2(x, piso2 - 6) },
    ], dch[0], dch[1], 'der');
    bombilla(A);
    teclado(t);
    // pie del monitor
    const pw = Math.round(out.w * .46), px = (w - pw) >> 1, py = out.y + out.h;
    r(px - 10, py + pie - 2, pw + 20, 3, '#4c2e1c');
    for (let j = 0; j < pie; j++) { const e = Math.round(j / pie * 12); r(px - e, py + j, pw + e * 2, 1, j < 3 ? '#4c483c' : j > pie - 4 ? '#8c8470' : '#aca48c'); }
    aplicarLuces();

    // hueco del monitor: transparente salvo los detalles
    g.clearRect(out.x + 9, out.y, out.w - 18, out.h); g.clearRect(out.x, out.y + 9, out.w, out.h - 18);
    // esquinas redondeadas, radio 9 como en el shader
    for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) if ((8.5 - i) ** 2 + (8.5 - j) ** 2 < 81)
      for (const x of [out.x + i, out.x + out.w - 1 - i]) for (const y of [out.y + j, out.y + out.h - 1 - j]) g.clearRect(x, y, 1, 1);
    const boton = (b, on) => { r(b.x - 1, b.y - 1, b.w + 2, b.h + 2, '#6c6654'); r(b.x, b.y, b.w, b.h, on ? '#a49c84' : '#c4bca4'); r(b.x, b.y, b.w, 1, on ? '#807860' : '#f0ead4'); r(b.x, b.y, 1, b.h, on ? '#807860' : '#f0ead4'); r(b.x, b.y + b.h - 1, b.w, 1, on ? '#c4bca4' : '#8c846c'); };
    const rotulo = (s, b, dx = 0) => Fuente.texto(g, s, b.x + dx + (b.w - Fuente.ancho(s)) / 2, b.y + b.h + 1, '#5c5644');
    boton(bot.filtro, est.filtro); r(bot.filtro.x + 12, bot.filtro.y + 4, 6, 3, est.filtro ? '#40e060' : '#4c5844');
    if (est.filtro) luz(bot.filtro.x + 12, bot.filtro.y + 4, 6, 3);
    boton(bot.degauss, est.boton === 'degauss'); boton(bot.power, est.boton === 'power');
    rotulo('Filtro', bot.filtro); rotulo('Degauss', bot.degauss);
    const p = bot.power, cx = p.x + 11, cy = p.y + 9; // símbolo de encendido
    r(cx - 1, cy - 6, 2, 6, '#4c4838'); r(cx - 4, cy - 4, 2, 1, '#4c4838'); r(cx + 2, cy - 4, 2, 1, '#4c4838'); r(cx - 5, cy - 3, 1, 5, '#4c4838'); r(cx + 4, cy - 3, 1, 5, '#4c4838'); r(cx - 4, cy + 2, 2, 1, '#4c4838'); r(cx + 2, cy + 2, 2, 1, '#4c4838'); r(cx - 2, cy + 3, 4, 1, '#4c4838');
    const led = est.encendido ? '#50f070' : '#d88820';
    r(p.x - 14, p.y + 6, 7, 5, '#5c5644'); r(p.x - 13, p.y + 7, 5, 3, led); r(p.x - 13, p.y + 7, 2, 1, '#ffffff'); luz(p.x - 13, p.y + 7, 5, 3);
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
    aplicarLuces();
  }

  // ¿Qué hay en este punto de la escena? (en píxeles de escena)
  function objetoEn(x, y) {
    if (!L?.obj) return null;
    for (let i = L.obj.length - 1; i >= 0; i--) { const o = L.obj[i]; if (x >= o.x && y >= o.y && x < o.x + o.w && y < o.y + o.h) return o.id; }
    const o = L.out, s = L.scr;
    if (x >= o.x && y >= o.y && x < o.x + o.w && y < o.y + o.h && !(x >= s.x - 4 && y >= s.y - 4 && x < s.x + s.w + 4 && y < s.y + s.h + 4)) return 'monitor';
    return null;
  }
  // mientras algo se mueve en la mesa hay que redibujar más a menudo
  function claveAnim(A, t) {
    const mov = ['planta', 'disquete', 'joystick', 'taza', 'teclado', 'cinta', 'taza2', 'fantasma'].some(k => t0(k) < 3) || (typeof Cuarto !== 'undefined' && Cuarto.smsNuevos) || (humea(A) && L.out.x > 130) || agarrado;
    // el teclado y el ratón siguen lo que hago, si se ven
    const delante = !Dispositivo.tactil && !L.vertical && L.h - (L.out.y + L.out.h + L.pie + 6) >= 16 ? [Math.round(UI.mx / 6), Math.round(UI.my / 6), UI.abajo, [...UI.mantenidas].join('')].join() : '';
    const M = Casa.datos.marcas, tel = typeof Telefono !== 'undefined' ? [Telefono.sonando && Math.floor(t * 18), Telefono.pendientes && Math.floor(t * 2) % 2].join() : '';
    const enfrente = [A.morse, A.timbreEnfrente, A.enfrenteNoche, Pistas.apagadaEnfrente(), Casa.capitulo, M.marcoArriba, Pistas.dudas().length, Fechas.cumple() && Math.floor(t * 8)].join();
    return (mov ? Math.floor(t * 12) : 0) + delante + (agarrado ? sitio[agarrado] : '') + tel + enfrente + JSON.stringify(sitio);
  }
  return {
    medir, dibujar, objetoEn, claveAnim, anim, lienzo, sitio, guardarSitio, get L() { return L; },
    get agarrado() { return agarrado; }, set agarrado(v) { agarrado = v; },
  };
})();
