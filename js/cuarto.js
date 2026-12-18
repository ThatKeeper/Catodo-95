/* Lo que se puede tocar fuera de la pantalla: la ventana, la bombilla, la nota de Marcos, el reloj,
   el calendario, lo que hay en la mesa y el propio monitor.
   Lo que se descubre se cuenta en subtítulos abajo, como en una cinta.
   Algunas cosas se miran de cerca (la nota, el cuaderno, el teléfono): cada una es un objeto
   { dibujar(g, ancho, alto), click(x, y) -> ¿era dentro?, tecla(e) -> ¿la usa?, rueda?(d) } que se abre con abrirCerca.
   Se dibuja en un lienzo aparte (#capa) por encima de todo, sin filtro CRT. */
const Cuarto = (() => {
  const capa = document.getElementById('capa'), g = capa.getContext('2d');
  const sub = { texto: '', t: 0, dura: 0 };
  let cerca = null, golpes = [], joy = [], ventanaMirada = -1e9, limpio = true, agarre = null, ultimaBombilla = 0;
  let susto = { espera: 600 + Math.random() * 600, pendiente: null, veces: 0 };
  const A = () => Ambiente.e;
  const cap = () => Casa.capitulo;

  function decir(texto, dura) { if (!texto) return; sub.texto = texto; sub.t = 0; sub.dura = dura || 2.4 + texto.length * .055; }
  const voz = id => decir(Voz.tocar(id));

  /* --- Qué pasa al tocar cada cosa. Lo que dice el personaje está en voz.js --- */
  const TOCAR = {
    ventana() {
      if (Ambiente.mirarFuera()) { decir('Había alguien en la ventana de enfrente. Se ha apagado la luz.'); ventanaMirada = -1e9; return; }
      const e = A();
      // con la persiana bajada, o si acabas de mirar, el clic mueve la persiana
      if (e.persianaObj || performance.now() - ventanaMirada < 5000) {
        Ambiente.alternarPersiana(); Sonido.tono(320, 0, .25, .03, 'sawtooth', 180); ventanaMirada = -1e9;
        voz(e.persianaObj ? 'bajarPersiana' : 'subirPersiana');
        return;
      }
      ventanaMirada = performance.now();
      decir(Voz.tocar('ventana') + (Casa.datos.marcas.persiana ? '' : '  (otra vez: bajar la persiana)'));
      Casa.datos.marcas.persiana = 1;
    },
    bombilla() {
      Ambiente.alternarBombilla(); Sonido.tono(2600, 0, .015, .05, 'square'); Sonido.tono(900, .03, .02, .04, 'square');
      Morse.bombilla(A().bombilla);
      // si se enciende y apaga deprisa (morse), el personaje no comenta
      const ahora = performance.now(), deprisa = ahora - ultimaBombilla < 2500; ultimaBombilla = ahora;
      if (!deprisa && !Morse.escuchando() && Math.random() < .6) voz(A().bombilla ? 'encender' : 'apagar');
    },
    reloj() { voz('reloj'); },
    calendario() { voz('calendario'); Sonido.tono(1800, 0, .03, .015, 'sine', 900); },
    planta() { Escena.anim.planta = performance.now(); Sonido.tono(5200, 0, .05, .01, 'sine', 3000); voz('planta'); },
    disquetes() { Escena.anim.disquete = performance.now(); Sonido.tono(180, 0, .04, .05, 'square', 120); voz('disquetes'); },
    taza() { Escena.anim.taza = performance.now(); Sonido.tono(2900, 0, .06, .02, 'sine', 2700); voz('taza'); },
    joystick() {
      Escena.anim.joystick = performance.now(); Escena.anim.joyDir = -(Escena.anim.joyDir || 1);
      Sonido.tono(660, 0, .05, .04, 'square'); Sonido.tono(990, .05, .05, .03, 'square');
      const ahora = performance.now(); joy = joy.filter(t => ahora - t < 3000).concat(ahora);
      if (joy.length === 1 || joy.length === 6) voz('joystick');
    },
    teclado() { Escena.anim.teclado = performance.now(); for (let i = 0; i < 4; i++) Sonido.tono(1500 + Math.random() * 400, i * .07, .012, .03, 'square'); voz('teclado'); },
    raton() { Sonido.tono(2400, 0, .01, .04, 'square'); Sonido.tono(2400, .09, .01, .04, 'square'); if (Pistas.tiene('faro') && Pistas.descubrir('faros')) return; voz('raton'); },
    dibujo() { Sonido.tono(1800, 0, .03, .015, 'sine', 900); if (Pistas.tiene('faro') && Pistas.descubrir('faros')) return; voz('dibujo'); },
    cuaderno() { Sonido.tono(1500, 0, .05, .02, 'sine', 700); Cuaderno.abrir(); abrirCerca(Cuaderno.cerca); },
    telefono() { Telefono.revisar(); if (Telefono.tocar()) { Sonido.tono(700, 0, .04, .03, 'square'); abrirCerca(Telefono.cerca); } if (!Casa.datos.marcas.telTocado) { Casa.datos.marcas.telTocado = 1; Pistas.descubrir('telefono'); } },
    cinta() { Escena.anim.cinta = performance.now(); Sonido.tono(160, 0, .05, .05, 'square', 110); voz('cinta'); },
    marco() {
      const m = Casa.datos.marcas; m.marcoArriba = !m.marcoArriba; Casa.guardar();
      Sonido.tono(220, 0, .06, .05, 'triangle', 160); if (m.marcoArriba) voz('marco');
    },
    taza2() { Escena.anim.taza2 = performance.now(); Sonido.tono(3300, 0, .05, .015, 'sine', 3100); voz('taza2'); },
    vela() { voz('vela'); },
    // solo en pantallas táctiles: el móvil del personaje
    movil() { Sonido.tono(1900, 0, .03, .03, 'sine', 2400); abrirCerca(SMS); vibrar(15); if (!Casa.datos.marcas.smsVisto) { Casa.datos.marcas.smsVisto = 1; Pistas.descubrir('sms'); } },
    monitor() {
      Ambiente.golpear(); Sonido.tono(95, 0, .09, .35, 'sine', 45); Sonido.tono(240, 0, .025, .06, 'square', 140);
      if (!Monitor.encendido) { voz('pantallaApagada'); return; }
      const ahora = performance.now(); golpes = golpes.filter(t => ahora - t < 2500).concat(ahora);
      if (golpes.length === 3) voz('golpe3');
      if (golpes.length >= 5) {
        golpes = []; Monitor.degauss = Math.max(Monitor.degauss, .5);
        if (A().sesion) Ambiente.subliminal(); else voz('golpe5');
      }
    },
    nota() {
      NOTA.cara = 0; abrirCerca(NOTA); Sonido.tono(3000, 0, .03, .02, 'sine', 1800);
      if (cap() >= 7) setTimeout(() => decir(Voz.unaVez('notaE', 'Hay una línea nueva. No es la letra de Marcos. Es la de E.')), 600);
    },
  };
  function tocar(id) { if (TOCAR[id]) { Sonido.despertar(); TOCAR[id](); } }

  /* --- Agarrar y mover lo que hay en la mesa (solo de lado a lado: la mesa no es más ancha) --- */
  const AGARRABLES = ['planta', 'disquetes', 'taza', 'joystick', 'cinta', 'taza2'];
  function agarrar(id, x) {
    if (!AGARRABLES.includes(id)) return false;
    agarre = { id, x0: x, d0: Escena.sitio[id] || 0, movido: false };
    Escena.agarrado = id;
    return true;
  }
  function arrastrar(x) {
    if (!agarre) return;
    const d = x - agarre.x0;
    if (!agarre.movido && Math.abs(d) < 3) return;
    if (!agarre.movido) { agarre.movido = true; Sonido.tono(140, 0, .05, .04, 'triangle', 110); }
    Escena.sitio[agarre.id] = Math.round(agarre.d0 + d);
  }
  function soltar() {
    if (!agarre) return;
    const { id, movido } = agarre;
    agarre = null; Escena.agarrado = null;
    if (!movido) { tocar(id); return; }
    Sonido.tono(110, 0, .07, .06, 'triangle', 70);
    Escena.guardarSitio();
    if (Math.random() < .75) decir(Voz.mover(id));
  }

  /* --- La nota de Marcos, de cerca --- */
  const TECLAS = [['Enter', 'abrir'], ['F2', 'cambiar nombre'], ['Supr', 'a la papelera'], ['Retroceso', 'subir carpeta'], ['Flechas', 'elegir, historial'],
    ['Esc', 'cerrar menús'], ['Clic dcho.', 'más opciones'], ['Doble clic', 'en el título:'], ['', 'maximizar']];
  const DETRAS = [
    'No lo apagues a las 02:11.\nAunque te lo pida.',
    'La luz de enfrente lleva encendida desde 2007.\nAhí no vive nadie.',
    'Si el reloj de la pared se para, no lo arregles.\nEs su hora.',
    'Si ves a alguien en la ventana, no le mires mucho rato.\nBaja la persiana.',
    'Ada jugaba con la persiana bajada.\nDecía que así la ventana no miraba.',
    'Cuando acabes, deja la luz encendida.\nPor si vuelve.',
  ];
  const NW = 172, NH = 204;
  const NOTA = {
    cara: 0,
    dibujar(g, cw, ch) {
      const k = Math.max(1, Math.floor(Math.min(ch * .82 / NH, cw * .9 / NW)));
      const x0 = Math.round((cw - NW * k) / 2), y0 = Math.round((ch - NH * k) / 2);
      Object.assign(this, { k, x0, y0 });
      g.fillStyle = 'rgba(0,0,0,.62)'; g.fillRect(0, 0, cw, ch);
      const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x0 + x * k, y0 + y * k, w * k, h * k); };
      const tx = (s, x, y, c = '#3c3020', o) => Fuente.texto(g, s, x0 + x * k, y0 + y * k, c, { escala: k, ...o });
      r(4, 5, NW, NH, 'rgba(0,0,0,.4)'); r(0, 0, NW, NH, '#f2e078'); r(0, 0, NW, 6, '#e4d060');
      for (let y = 22; y < NH - 6; y += 12) r(6, y + 9, NW - 12, 1, '#e4cf68');
      r(NW / 2 - 4, -2, 8, 6, '#c03028');
      if (this.cara === 0) {
        tx('TECLAS', 10, 10, '#3c3020', { negrita: true }); tx('(las que uso yo)', 62, 10, '#7c6c38');
        TECLAS.forEach(([a, b], i) => { tx(a, 10, 26 + i * 12, '#3c3020', { negrita: true }); tx(b, 72, 26 + i * 12); });
        tx('Si la imagen tiembla: Degauss.', 10, 26 + 9 * 12 + 6);
        tx('Si sigue: un golpe, flojo.', 10, 26 + 10 * 12 + 6);
        // desde el capítulo 7 hay una línea más, con otra letra y otra tinta
        if (cap() >= 7) tx('No fue culpa del equipo.  E.', 14, 26 + 12 * 12 + 2, '#2c4ca8');
        tx('M.', NW - 22, NH - 20, '#3c3020', { negrita: true });
      } else {
        r(0, 0, NW, NH, '#ead670');
        const l = Fuente.lineas(DETRAS[Math.min(DETRAS.length - 1, cap())], NW - 24);
        l.forEach((s, i) => tx(s.s, 12, 40 + i * 14, '#2c2418'));
        tx('M.', NW - 22, NH - 20, '#2c2418', { negrita: true });
      }
      const ayuda = 'Clic: dar la vuelta    Esc: dejarla';
      const ka = Math.max(1, Math.round(k / 2));
      Fuente.texto(g, ayuda, Math.round((cw - Fuente.ancho(ayuda) * ka) / 2), y0 + (NH + 10) * k, '#d0d0c8', { escala: ka });
    },
    click(x, y) {
      const dentro = x >= this.x0 && y >= this.y0 && x < this.x0 + NW * this.k && y < this.y0 + NH * this.k;
      if (dentro) { this.cara ^= 1; Sonido.tono(1400, 0, .04, .02, 'sine', 700); }
      return dentro;
    },
    tecla(e) { if (e.key === 'Enter' || e.key === ' ') { this.cara ^= 1; return true; } return false; },
  };
  function abrirCerca(o) { cerca = o; }
  function cerrarCerca() { cerca = null; document.getElementById('vista').focus(); }
  const escala = () => capa.width / innerWidth;
  capa.addEventListener('pointerdown', e => {
    if (!cerca) return;
    const d = escala();
    if (!cerca.click(e.clientX * d, e.clientY * d)) cerrarCerca();
  });
  capa.addEventListener('wheel', e => { if (cerca?.rueda) { e.preventDefault(); cerca.rueda(e.deltaY); } }, { passive: false });
  capa.addEventListener('contextmenu', e => e.preventDefault());

  /* --- Sustos: muy de vez en cuando, durante la sesión, algo de la mesa no está donde estaba.
     Solo pasa mientras miras la pantalla; lo notas al volver a mirar el cuarto --- */
  /* --- Solo en el móvil y la tableta: mensajes de un número oculto (es E., desde enfrente) --- */
  const MENSAJES = [
    [0, '¿Ya te has instalado?'], [1, 'No hace falta que contestes. Este número no recibe.'], [2, 'La bombilla del techo zumba. Siempre lo hizo.'],
    [3, 'Si ves un faro en algún sitio, apúntalo.'], [4, 'Desde aquí se ve tu ventana.'], [5, 'No mires la cámara 3. Bueno, mírala.'],
    [6, 'Ella jugaba con la persiana bajada.'], [7, 'La cinta sin etiqueta la grabé yo. Perdona.'], [8, 'Llámame a su hora. Ya sabes cuál.'],
    ['enfrente', 'Gracias. Ya puedo dormir. E.'],
  ];
  const smsDisponibles = () => MENSAJES.filter(([c]) => c === 'enfrente' ? Pistas.tiene('enfrente') : Casa.capitulo >= c);
  const SMS = {
    dibujar(g, cw, ch) {
      const W = 150, H = 230, k = Math.max(1, Math.floor(Math.min(ch * .86 / H, cw * .9 / W))), x0 = Math.round((cw - W * k) / 2), y0 = Math.round((ch - H * k) / 2);
      Object.assign(this, { k, x0, y0 });
      const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x0 + x * k, y0 + y * k, w * k, h * k); };
      const tx = (t, x, y, c, o) => Fuente.texto(g, t, x0 + x * k, y0 + y * k, c, { escala: k, ...o });
      g.fillStyle = 'rgba(0,0,0,.66)'; g.fillRect(0, 0, cw, ch);
      r(3, 4, W, H, 'rgba(0,0,0,.4)'); r(0, 0, W, H, '#16161c'); r(6, 14, W - 12, H - 30, '#0c1420'); r(W / 2 - 12, 6, 24, 2, '#2c2c34');
      const d = new Date(); tx(`${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`, 10, 17, '#8ca0b8');
      tx('Número oculto', 46, 17, '#e8f0f8', { negrita: true }); r(6, 27, W - 12, 1, '#1c2c3c');
      const l = smsDisponibles(); let y = 34;
      // los más nuevos abajo: si no caben, se ven los últimos
      const bloques = l.map(([, t]) => Fuente.lineas(t, W - 40)), alto = b => b.length * 10 + 8;
      let desde = 0, total = bloques.reduce((a, b) => a + alto(b) + 4, 0);
      while (total > H - 60 && desde < bloques.length - 1) { total -= alto(bloques[desde]) + 4; desde++; }
      bloques.slice(desde).forEach(b => { const bw = Math.max(...b.map(q => Fuente.ancho(q.s))) + 10; r(10, y, bw, alto(b), '#24364c'); b.forEach((q, i) => tx(q.s, 15, y + 4 + i * 10, '#e0ecf8')); y += alto(b) + 4; });
      r(6, H - 26, W - 12, 12, '#141c28'); tx('No se puede responder.', 12, H - 24, '#5c6c80');
      Casa.datos.marcas.smsLeidos = l.length;
      const ka = Math.max(1, Math.round(k / 2)), ayuda = 'Toca fuera para dejarlo';
      Fuente.texto(g, ayuda, Math.round((cw - Fuente.ancho(ayuda) * ka) / 2), y0 + (H + 8) * k, '#d0d0c8', { escala: ka });
    },
    click(x, y) { return x >= this.x0 && y >= this.y0 && x < this.x0 + 150 * this.k && y < this.y0 + 230 * this.k; },
  };

  /* --- Solo en táctil: las huellas en el cristal. Y una noche, unas que no son tuyas --- */
  let huellas = [], ninaHecha = false, firmaCapa = '';
  function huella(vx, vy, nina) { huellas.push({ vx, vy, t: performance.now(), nina, r: Math.random() * 6 }); if (huellas.length > 14) huellas.shift(); }
  function dibujarHuellas(L) {
    if (!huellas.length) return;
    const d = capa.width / innerWidth, s = L.scr, noche = Ambiente.e.noche ? 1 : .55, apagada = !Monitor.encendido ? 1.6 : 1;
    for (const h of huellas) {
      const x = (s.x + h.vx / Sis.VW * s.w) * L.P * d, y = (s.y + h.vy / Sis.VH * s.h) * L.P * d, rad = (h.nina ? 5 : 8) * L.P * d * (Dispositivo.movil ? .8 : 1);
      const a = (h.nina ? .1 : .045) * noche * apagada;
      for (let i = 0; i < 4; i++) { g.strokeStyle = `rgba(230,236,240,${a})`; g.lineWidth = Math.max(1, d * .8); g.beginPath(); g.ellipse(x, y, rad * (1 - i * .2), rad * 1.3 * (1 - i * .2), h.r * .1, 0, Math.PI * 2); g.stroke(); }
    }
  }

  /* --- Solo en el ordenador: el teclado teclea solo. Si repites lo que escribió, contesta --- */
  let fantasma = { espera: 400 + Math.random() * 400, hasta: 0, escrito: '' };
  function teclaReal(k) {
    if (!fantasma.hasta || performance.now() > fantasma.hasta || k.length !== 1) return;
    fantasma.escrito = (fantasma.escrito + k.toLowerCase()).slice(-3);
    if (fantasma.escrito === 'ada') { fantasma.hasta = 0; Ambiente.subliminal('OTRA VEZ'); Pistas.descubrir('teclasAda'); }
  }
  const vibrar = p => { if (Dispositivo.tactil && navigator.vibrate) try { navigator.vibrate(p); } catch { } };

  function paso(dt) {
    const e = A();
    // el teclado fantasma (PC) y las huellas pequeñas (táctil): solo de noche, en la sesión, y casi nunca
    if (e.sesion && !Sis.suave) {
      if (!Dispositivo.tactil && Casa.capitulo >= 2 && (fantasma.espera -= dt) < 0) {
        fantasma.espera = 500 + Math.random() * 700; fantasma.hasta = performance.now() + 15000; fantasma.escrito = '';
        Escena.anim.fantasma = performance.now();
        [0, .45, .9].forEach(t => Sonido.tono(1500 + Math.random() * 300, t, .012, .04, 'square'));
        setTimeout(() => decir(Voz.unaVez('fantasma', 'El teclado ha sonado solo. Tres teclas: A, D, A.') || ''), 1300);
      }
      if (Dispositivo.tactil && Casa.capitulo >= 3 && !ninaHecha && Casa.datos.marcas.huellasNina !== Casa.datos.noches && Math.random() < dt * .002) {
        ninaHecha = true; Casa.datos.marcas.huellasNina = Casa.datos.noches;
        [[230, 330], [252, 334], [276, 331], [298, 336]].forEach(([x, y]) => huella(x, y, true));
        vibrar([30, 80, 30]);
        setTimeout(() => { decir('Esas huellas en el cristal no son mías. Son más pequeñas.'); Pistas.descubrir('huellas'); }, 1500);
      }
    }
    if (!e.sesion) ninaHecha = false;
    if (!A().sesion || Sis.suave || agarre) return;
    if (susto.pendiente && !UI.visible) {
      if (susto.veces <= 2) decir(Voz.movidoSolo(susto.pendiente));
      susto.pendiente = null;
    }
    if (!UI.visible) return;
    susto.espera -= dt;
    if (susto.espera > 0) return;
    susto.espera = 700 + Math.random() * 900;
    const visibles = (Escena.L.obj || []).map(o => o.id).filter(id => AGARRABLES.includes(id));
    if (!visibles.length || Math.random() < .3) return;
    const id = visibles[Math.floor(Math.random() * visibles.length)];
    Escena.sitio[id] = (Escena.sitio[id] || 0) + (Math.random() < .5 ? -1 : 1) * (8 + Math.random() * 8);
    Escena.guardarSitio(); susto.pendiente = id; susto.veces++;
  }

  function medir() {
    const d = Math.min(2, devicePixelRatio || 1);
    capa.width = Math.round(innerWidth * d); capa.height = Math.round(innerHeight * d); limpio = false;
  }

  /* --- Cada cuadro: subtítulos y nota --- */
  function cuadro(dt, L) {
    sub.t += dt;
    const hay = cerca || (sub.texto && sub.t < sub.dura) || huellas.length;
    capa.style.pointerEvents = cerca ? 'auto' : 'none';
    if (!hay) { if (!limpio) { g.clearRect(0, 0, capa.width, capa.height); limpio = true; } return; }
    // si solo hay huellas y nada ha cambiado, no hace falta repintar la capa
    const firma = !cerca && !(sub.texto && sub.t < sub.dura) ? [huellas.length, L.P, L.scr.x, L.scr.y, L.scr.w, capa.width, Ambiente.e.noche, Monitor.encendido].join() : '';
    if (firma && firma === firmaCapa) return;
    firmaCapa = firma;
    limpio = false;
    g.clearRect(0, 0, capa.width, capa.height);
    g.imageSmoothingEnabled = false;
    const d = capa.width / innerWidth, k = Math.max(1, Math.round(Math.max(L.P, Dispositivo.tactil ? 1.6 : 1) * d));
    dibujarHuellas(L);
    if (cerca) cerca.dibujar(g, capa.width, capa.height);
    if (!(sub.texto && sub.t < sub.dura)) return;
    // subtítulo: se escribe letra a letra, como un rótulo de cinta
    const n = Math.min(sub.texto.length, Math.floor(sub.t * 45)), s = sub.texto.slice(0, n);
    const lin = Fuente.lineas(sub.texto, Math.floor(capa.width * .7 / k)), a = Math.min(1, (sub.dura - sub.t) * 2);
    let quedan = n;
    const alto = lin.length * 11 * k + 8 * k, y0 = capa.height - alto - Math.round(capa.height * .035);
    g.globalAlpha = a;
    lin.forEach((l, i) => {
      const parte = l.s.slice(0, Math.max(0, quedan)); quedan -= l.s.length;
      const w = Fuente.ancho(l.s) * k, x = Math.round((capa.width - w) / 2), y = y0 + 4 * k + i * 11 * k;
      g.fillStyle = 'rgba(0,0,0,.78)'; g.fillRect(x - 5 * k, y - 2 * k, w + 10 * k, 11 * k);
      Fuente.texto(g, parte, x, y, '#f4f0e0', { escala: k });
    });
    g.globalAlpha = 1;
    if (s.length && n < sub.texto.length && Math.floor(sub.t * 45) !== Math.floor((sub.t - dt) * 45) && n % 3 === 0) Sonido.tono(2200, 0, .008, .008, 'square');
  }

  // Un fotograma que no debería estar: se pinta encima del escritorio
  function sobrePantalla(ctx, VW, VH) {
    const s = A().subliminal;
    if (!s) return;
    ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, VW, VH);
    const k = Math.max(2, Math.floor(VW / 160)), w = Fuente.ancho(s.texto, true) * k;
    Fuente.texto(ctx, s.texto, Math.round((VW - w) / 2), Math.round(VH / 2 - 4 * k), '#e8e8e8', { negrita: true, escala: k });
  }

  return {
    tocar, decir, medir, cuadro, sobrePantalla, agarrar, arrastrar, soltar, paso, abrirCerca, huella, teclaReal, vibrar,
    get smsNuevos() { return Dispositivo.tactil ? Math.max(0, smsDisponibles().length - (Casa.datos.marcas.smsLeidos || 0)) : 0; },
    get arrastrando() { return !!agarre; },
    get hablando() { return !!sub.texto && sub.t < sub.dura; },
    get notaAbierta() { return !!cerca; },
    // con algo en la mano, las teclas son para eso
    tecla(e) {
      if (!cerca) return false;
      if (e.ctrlKey || e.metaKey) return true;
      e.preventDefault();
      if (e.key === 'Escape') cerrarCerca(); else cerca.tecla?.(e);
      return true;
    },
  };
})();
