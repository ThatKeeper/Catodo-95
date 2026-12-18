/* Las cintas de E.: capturas de vídeo de su cámara, pasadas al ordenador en 2007 (archivos .avi, tipo 'video').
   Se ven en el Reproductor (js/apps/reproductor.js), que pone los mandos; aquí está lo que se ve y lo que se oye.
   Cada cinta: escenas de pixel art (160 x 120), subtítulos (las voces) y hasta tres secretos:
     oculto  un solo fotograma: al reproducir es un destello; hay que pausar y avanzar de uno en uno
     reves   una frase que hacia delante es un galimatías y al revés se entiende
     lento   algo que solo se ve a cámara lenta (1/4)
   Al encontrarlos se llama a Pistas.descubrir. Textos: solo caracteres de js/fuente.js. */
const Cintas = (() => {
  const W = 160, H = 120, FPS = 12;
  const lienzo = document.createElement('canvas'); lienzo.width = W; lienzo.height = H;
  const g = lienzo.getContext('2d');
  const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const disco = (cx, cy, rad, c) => { g.fillStyle = c; for (let j = -rad; j <= rad; j++) { const a = Math.floor(Math.sqrt(rad * rad - j * j)); g.fillRect(Math.round(cx - a), Math.round(cy + j), a * 2 + 1, 1); } };
  const texto = (s, x, y, c, o) => Fuente.texto(g, s, x, y, c, o);

  /* --- Escenas --- */
  function cocina(t, velas, sopladas) {
    r(0, 0, W, H, '#6c4c34'); for (let x = 0; x < W; x += 12) r(x, 0, 1, 70, '#5c3c28');
    r(0, 70, W, 50, '#a87c54'); r(0, 70, W, 2, '#c89c6c');
    // Ada, detrás de la tarta: coletas y camiseta de rayas
    disco(80, 40, 11, '#3c2418'); disco(80, 42, 9, '#e8b890'); r(66, 36, 5, 10, '#3c2418'); r(89, 36, 5, 10, '#3c2418');
    r(76, 41, 2, 2, '#2c1c14'); r(83, 41, 2, 2, '#2c1c14'); r(78, 46, 5, sopladas ? 1 : 3, '#a04040');
    r(64, 52, 32, 22, '#5c8cc8'); for (let y = 54; y < 74; y += 4) r(64, y, 32, 2, '#f0f0f0');
    // tarta y velas
    r(52, 70, 56, 16, '#f4e4d0'); r(52, 70, 56, 3, '#fff8f0'); r(52, 78, 56, 2, '#d85c78'); r(48, 86, 64, 3, '#e8e8e8');
    for (let i = 0; i < velas; i++) {
      const vx = 56 + i * 7.5; r(vx, 61, 2, 9, ['#d04040', '#4070d0', '#40a050', '#e0c040'][i % 4]);
      if (!sopladas) { const f = Math.sin(t * 20 + i) > 0 ? 1 : 0; r(vx - f * .5, 57, 2, 4, '#ffd070'); r(vx, 58, 1, 2, '#fff8d0'); }
      else for (let k = 0; k < 4; k++) r(vx + Math.sin(t * 3 + k + i) * 2, 57 - k * 3 - (t * 6 % 3), 1, 2, `rgba(200,200,200,${.5 - k * .1})`);
    }
  }
  function ventanaCasa(t, luzEnfrente) {
    r(0, 0, W, H, '#2c2018'); r(30, 14, 100, 80, '#4c3c2c');
    r(36, 20, 88, 68, '#0c1430'); for (let i = 0; i < 20; i++) r(36 + hash(i) * 88, 20 + hash(i + 9) * 30, 1, 1, '#c0c8e0');
    r(36, 58, 24, 30, '#06080e'); r(60, 50, 30, 38, '#0a0c14'); r(90, 62, 34, 26, '#06080e');
    // el piso de enfrente: en 2004 y 2007, a oscuras
    r(70, 58, 6, 8, luzEnfrente ? '#e8b860' : '#141824');
    r(79, 20, 2, 68, '#4c3c2c'); r(36, 52, 88, 2, '#4c3c2c');
  }
  function monitorJuego(t, carta69) {
    r(0, 0, W, H, '#1c1814'); r(14, 6, 132, 96, '#c8c0a8'); r(24, 14, 112, 76, '#06121c');
    // las cartas de Desborde
    const cartas = ['3', 'A', '7', 'F', '2'];
    cartas.forEach((c, i) => { r(32 + i * 20, 44, 16, 22, '#f4ecd8'); r(32 + i * 20, 44, 16, 2, '#ffffff'); texto(c, 38 + i * 20, 50, '#2c3c8c', { negrita: true }); });
    if (carta69) { r(80, 22, 22, 18, '#ffd75e'); texto('69', 84, 27, '#8c2c1c', { negrita: true }); }
    texto('CALOR', 30, 18, '#ff7040'); r(56, 20, 30 + Math.sin(t) * 6, 3, '#ff7040');
    texto('v0.5', 112, 80, '#3c6c80');
    // la mano pequeña de Ada con el ratón
    r(112, 96, 30, 24, '#e8b890'); r(108, 100, 8, 14, '#e8b890'); r(118, 108, 26, 12, '#d8d0bc');
  }
  function reflejoMarcos(a) {
    // en el cristal: alguien con gafas sujetando la cámara
    g.globalAlpha = a * .35; disco(52, 30, 9, '#e8e8f0'); r(44, 40, 18, 30, '#e8e8f0'); g.globalAlpha = a * .6;
    r(46, 28, 5, 3, '#101820'); r(53, 28, 5, 3, '#101820'); r(51, 29, 2, 1, '#101820'); r(58, 38, 14, 8, '#101820');
    g.globalAlpha = 1;
  }
  function postit() {
    r(0, 0, W, H, '#c8c0a8'); r(10, 10, 120, 90, '#06121c');
    r(84, 24, 64, 56, '#f2e078'); r(84, 24, 64, 6, '#e4d060');
    texto('MARCOS', 92, 38, '#2c2418', { negrita: true }); texto('553 211', 92, 52, '#2c2418', { negrita: true });
  }
  function cuartoNoche(t, encendido, silla) {
    r(0, 0, W, H, '#080a10'); r(0, 84, W, 36, '#120c08');
    // la ventana: enfrente apagado (abril de 2007)
    r(8, 10, 40, 50, '#141c30'); r(30, 36, 4, 5, '#0a0c14'); r(27, 10, 2, 50, '#1c1c24');
    // el monitor por detrás, la mesa y la silla
    const brillo = encendido ? .5 + .1 * Math.sin(t * 30) : 0;
    if (encendido) { g.fillStyle = `rgba(80,180,220,${brillo * .25})`; g.fillRect(40, 10, 110, 90); }
    r(70, 30, 60, 48, '#2c2c2c'); if (encendido) { r(74, 33, 52, 40, `rgba(100,200,240,${brillo})`); r(78, 37, 20, 3, '#ffffff'); }
    r(30, 78, 130, 6, '#3c2818');
    r(80, 70, 40, 4, '#1c1410'); r(84, 50, 32, 22, '#2c2018'); r(96, 74, 4, 30, '#1c1410');
    if (silla) { g.globalAlpha = silla; disco(100, 48, 6, '#04050a'); r(94, 54, 12, 16, '#04050a'); r(91, 56, 3, 2, '#04050a'); g.globalAlpha = 1; }
  }
  function pantallaHola() {
    r(0, 0, W, H, '#0a1c28'); r(6, 6, 148, 108, '#06121c');
    texto('hola papá', 40, 52, '#7cf2ff', { negrita: true, escala: 1 });
    r(40 + Fuente.ancho('hola papá', true) + 2, 52, 4, 7, '#7cf2ff');
  }
  function nieve(t, k = 1) {
    const d = g.getImageData(0, 0, W, H), s = Math.floor(t * 60);
    for (let i = 0; i < d.data.length; i += 4) { const v = hash(i * .37 + s * 13.1) * 255 * k; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    g.putImageData(d, 0, 0);
  }
  function calle(t) {
    // esta casa, grabada desde el piso de enfrente: la ventana del monitor encendida
    r(0, 0, W, H, '#05070e'); for (let i = 0; i < 14; i++) r(hash(i) * W, hash(i + 5) * 25, 1, 1, '#a0a8c0');
    r(20, 30, 120, 90, '#1c1a20'); r(20, 30, 120, 2, '#2c2a30');
    r(44, 50, 30, 26, '#0c1424'); r(46, 52, 26, 22, `rgba(80,200,240,${.35 + .05 * Math.sin(t * 25)})`); r(58, 52, 2, 22, '#1c1a20');
    r(90, 50, 30, 26, '#0a0c12');
    r(140, 60, 2, 60, '#2c2c30'); r(134, 58, 10, 3, '#3c3c40'); g.fillStyle = 'rgba(255,190,100,.15)'; g.fillRect(126, 61, 26, 59);
  }
  function papel() {
    r(0, 0, W, H, '#1c1814'); r(30, 20, 100, 76, '#f4f0e4'); for (let y = 30; y < 94; y += 8) r(34, y, 92, 1, '#c8d4e8');
    texto('211 412', 52, 48, '#2c3c8c', { negrita: true, escala: 1 }); texto('a su hora', 52, 64, '#2c3c8c');
  }
  function faroDibujo() {
    r(0, 0, W, H, '#faf6ec');
    r(72, 40, 14, 56, '#f4f0e8'); r(72, 50, 14, 6, '#d03028'); r(72, 70, 14, 6, '#d03028'); r(68, 32, 22, 8, '#2c2c34');
    r(76, 24, 6, 8, '#f0c030'); for (let i = 1; i < 12; i++) { r(76 - i * 5, 28 - i, 3, 1, '#f0c030'); r(82 + i * 5, 28 - i, 3, 1, '#f0c030'); }
    r(10, 96, 140, 14, '#3c7cc8'); r(56, 94, 46, 4, '#8c6c44');
    texto('ADA 7', 12, 10, '#d03028', { negrita: true });
  }
  function juntos(t) {
    r(0, 0, W, H, '#1c140e'); r(0, 86, W, 34, '#3c2818');
    r(50, 20, 70, 54, '#c8c0a8'); r(56, 25, 58, 42, '#06121c'); g.fillStyle = 'rgba(80,180,220,.18)'; g.fillRect(20, 0, 130, 100);
    for (let i = 0; i < 4; i++) { r(60 + i * 13, 40, 10, 14, '#f4ecd8'); }
    // E. (grande) y Ada (pequeña), de espaldas
    disco(48, 58, 12, '#0c0806'); r(34, 68, 28, 40, '#0c0806');
    disco(110, 70, 8, '#0c0806'); r(100, 76, 20, 30, '#0c0806'); r(96, 66, 4, 10, '#0c0806'); r(120, 66, 4, 10, '#0c0806');
    if (Math.sin(t * 2) > .3) r(66, 58, 8, 10, '#e8b890');
  }
  // el cuarto, hoy: la última imagen de la última cinta
  function cuartoHoy(t) {
    const A = Ambiente.e;
    r(0, 0, W, H, A.bombilla ? '#2c2418' : '#0a0c12'); r(0, 84, W, 36, A.bombilla ? '#3c2818' : '#120c08');
    r(8, 10, 40, 50, '#141c30'); r(27, 10, 2, 50, '#1c1c24');
    r(30, 36, 4, 5, Pistas.apagadaEnfrente() ? '#0a0c14' : '#e8b860');
    g.fillStyle = 'rgba(80,180,220,.18)'; g.fillRect(40, 10, 110, 90);
    r(70, 30, 60, 48, '#c8c0a8'); r(74, 33, 52, 40, '#5ca8d8'); r(80, 60, 30, 8, '#f0f0f0');
    r(30, 78, 130, 6, '#3c2818');
    // alguien en la silla: eres tú
    disco(100, 50, 7, '#06070c'); r(92, 57, 16, 20, '#06070c'); r(84, 70, 32, 4, '#1c1410');
  }

  /* --- Las cinco cintas --- */
  const h2 = n => String(n).padStart(2, '0');
  const reloj = (h, m, s0) => t => { const s = Math.floor(s0 + t); return `${h2(h)}:${h2(m + Math.floor(s / 60))}:${h2(s % 60)}`; };
  const CINTAS = {
    c1: {
      titulo: 'cumpleaños', dura: 24, fecha: 'SEP 02 2004', hora: reloj(17, 42, 6), visto: 'cinta1',
      escenas: [[0, 9, t => cocina(t, 7, false)], [9, 15, t => cocina(t, 7, true)], [15, 21.5, t => ventanaCasa(t, false)], [21.5, 24, t => nieve(t)]],
      subs: [[.5, 4, 'E.: Venga, sopla. Todas de una vez.'], [4.5, 8.5, 'ADA: ¿Y si no se apagan todas?'], [9.5, 12, 'E.: ¿Has pedido un deseo?'], [12.2, 14.8, 'ADA: Sí, pero no se dice.'],
        [15.5, 18.5, 'ADA: Papá, ¿por qué grabas la ventana?'], [18.7, 21.3, 'E.: Para acordarme de cómo era.'], [21.6, 23.8, '[ADA, muy bajo] no grabes encima', 'noGrabes']],
      oculto: { t: 23.1, fn: faroDibujo, pista: 'faro' },
    },
    c2: {
      titulo: 'el juego', dura: 26, fecha: 'MAR 14 2005', hora: reloj(18, 5, 30), visto: 'cinta2',
      escenas: [[0, 11, t => monitorJuego(t, false)], [11, 20, t => monitorJuego(t, true)], [20, 26, t => monitorJuego(t, true)]],
      subs: [[.5, 3.5, 'E.: Esta es la cero coma cinco. Ahora hay calor.'], [3.8, 5.6, 'ADA: Y malos.'], [5.8, 7.4, 'E.: Errores.'], [7.6, 9.2, 'ADA: Malos.'],
        [11.5, 15, 'ADA: El 69 vale más. Porque se lee igual al revés.'], [15.3, 17, 'E.: No vale más.'], [17.2, 19, 'ADA: Para mí sí.'],
        [20.5, 24, '[E., a quien graba] Marcos, apunta el número, que luego se te olvida.']],
      lento: { t0: 2, t1: 19, fn: () => reflejoMarcos(1), pista: 'marcosReflejo' },
      oculto: { t: 22.5, fn: postit, pista: 'numeroMarcos' },
    },
    c3: {
      titulo: '11 abril', dura: 30, fecha: 'ABR 11 2007', hora: t => 44 + t < 60 ? '02:10:' + h2(Math.floor(44 + t)) : '02:11:00', visto: 'cinta3',
      escenas: [[0, 16, t => cuartoNoche(t, false, 0)], [16, 30, t => cuartoNoche(t, true, 0)]],
      subs: [[1, 4.5, 'E. (susurro): Son las dos y diez.'], [5, 9, 'E.: Lo he apagado del enchufe. Lo grabo para que Marcos me crea.'], [16.3, 18.5, 'E.: Ahí. Ya está.'],
        [19, 22.5, 'E.: No hay nadie en la silla.'], [23, 26.5, 'E.: No hay nadie en la silla.'], [27, 29.6, '[se oye el ventilador]']],
      lento: { t0: 17, t1: 29, fn: () => cuartoNoche(0, true, 1), pista: 'silla', reemplaza: true },
      oculto: { t: 20.5, fn: pantallaHola, pista: 'holaPapa' },
      alVer: 'ventana2007',
    },
    c4: {
      titulo: 'sin etiqueta', dura: 20, fecha: '-- --- ----', hora: () => '--:--:--', visto: 'cinta4',
      escenas: [[0, 3, t => nieve(t)], [3, 7, t => calle(t)], [7, 10, t => nieve(t, .7)], [10, 14, t => calle(t)], [14, 20, t => nieve(t)]],
      subs: [[3.2, 6.8, '[alguien respira detrás de la cámara]'], [10.2, 13.8, '[ADA] la llave es el faro', 'llaveFaro'], [15, 18.5, '[nieve]']],
      oculto: { t: 8.5, fn: papel, pista: 'numeroEnfrente' },
    },
    c5: {
      titulo: 'la última', dura: 34, fecha: 'ABR 08 2007', hora: reloj(19, 2, 0), visto: 'cinta5', hoy: 26,
      escenas: [[0, 22, t => juntos(t)], [22, 26, t => nieve(t)], [26, 34, t => cuartoHoy(t)]],
      subs: [[1, 4, 'E.: ¿Otra?'], [4.3, 6.5, 'ADA: Otra.'], [7, 11, 'ADA: Cuando yo no esté, juega tú.'], [11.4, 14, 'E.: ¿Y adónde vas a ir?'], [14.4, 18.5, 'ADA: A ningún sitio. Me quedo en el juego.'],
        [19, 21.6, 'E.: Vale. Otra.'], [28, 32, 'ADA: hola.']],
    },
  };
  // el texto de un subtítulo que va al revés, tal como se oye hacia delante
  const galimatias = s => s.replace(/^(\[[^\]]*\] ?)?(.*)$/, (_, a = '', b) => a + [...b].reverse().join(''));

  /* --- Dibujar un fotograma con aspecto de VHS ---
     e: { pos, vel } del Reproductor. Devuelve lo que se ha visto (para las pistas) */
  function dibujar(ctx, x, y, w, h, id, e) {
    const C = CINTAS[id]; if (!C) return {};
    const t = e.pos, f = Math.floor(t * FPS), visto = {};
    const esc = C.escenas.find(([a, b]) => t >= a && t < b) || C.escenas[C.escenas.length - 1];
    esc[2](t - esc[0]);
    if (C.lento && e.vel === .25 && t >= C.lento.t0 && t <= C.lento.t1) { C.lento.fn(t); visto.lento = C.lento.pista; }
    if (C.oculto && f === Math.floor(C.oculto.t * FPS)) { C.oculto.fn(); if (e.vel === 0) visto.oculto = C.oculto.pista; }
    // rótulo de la cámara
    const rot = e.vel === 0 ? 'II' : e.vel < -1 ? 'REW <<' : e.vel < 0 ? '< PLAY' : e.vel > 1 ? 'FF >>' : e.vel < 1 ? 'SLOW' : 'PLAY >';
    texto(rot, 6, 5, '#ffffff'); texto(C.fecha, 6, H - 22, '#ffffff');
    texto(C.hoy && t >= C.hoy ? hoyRotulo() : C.hora(t), 6, H - 12, '#ffffff');
    // a la imagen: temblor por líneas, colores corridos, ruido y la franja de tracking
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.imageSmoothingEnabled = false;
    const k = w / W, rapido = Math.abs(e.vel) > 1;
    for (let j = 0; j < H; j += 2) {
      const d = (hash(j * 3.1 + f * .7) - .5) * (rapido ? 6 : 1.2) + (j > H - 12 ? (hash(f + j) - .5) * 8 : 0);
      ctx.drawImage(lienzo, 0, j, W, 2, x + d * k, y + j * h / H, w, 2 * h / H + 1);
    }
    ctx.globalAlpha = .18; ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(lienzo, x + 2 * k, y, w, h);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < (rapido ? 14 : 3); i++) { const ly = y + hash(f * 1.3 + i) * h; ctx.fillStyle = `rgba(255,255,255,${.08 + hash(i + f) * .15})`; ctx.fillRect(x, ly, w, Math.max(1, k)); }
    if (rapido) for (let i = 0; i < 3; i++) { const by = y + ((f * 7 + i * 41) % 100) / 100 * h; ctx.fillStyle = 'rgba(220,220,220,.35)'; ctx.fillRect(x, by, w, 6 * k); }
    ctx.restore();
    // subtítulo
    const s = C.subs.find(([a, b]) => t >= a && t < b);
    if (s) {
      const alReves = e.vel < 0 && e.vel >= -1, txt = s[3] ? (alReves ? s[2] : galimatias(s[2])) : s[2];
      if (s[3] && alReves) visto.reves = s[3];
      const l = Fuente.lineas(txt, w - 16), ty = y + h - 14 - l.length * 11;
      l.forEach((q, i) => { const tw = Fuente.ancho(q.s), tx = x + ((w - tw) >> 1); ctx.fillStyle = 'rgba(0,0,0,.75)'; ctx.fillRect(tx - 3, ty + i * 11 - 2, tw + 6, 11); Fuente.texto(ctx, q.s, tx, ty + i * 11, '#f4f0b0'); });
      visto.sub = s;
    }
    if (t > C.dura * .4) visto.visto = C.visto;
    return visto;
  }
  function hoyRotulo() { const d = new Date(), M = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC']; return `${M[d.getMonth()]} ${h2(d.getDate())} ${d.getFullYear()}  ${h2(d.getHours())}:${h2(d.getMinutes())}`; }

  return { CINTAS, dibujar, FPS };
})();
