/* Carta de ajuste: comprueba la imagen, el sonido y el teclado. Se desbloquea jugando a Desborde. */
const CartaAjuste = {
  ANCHO: 320, ALTO: 200,
  // lo que dice el código QR de la esquina: la dirección del foro en línea (js/apps/foro.js)
  TEXTO: 'Cátodo Net: foro, hilo 412',

  iniciar() {
    this.t = 0;
    this.x = 160; this.y = 150;
  },

  actualizar(dt, entrada) {
    this.t += dt;
    const v = 90 * dt;
    if (entrada.tecla('ArrowLeft') || entrada.tecla('a')) this.x -= v;
    if (entrada.tecla('ArrowRight') || entrada.tecla('d')) this.x += v;
    if (entrada.tecla('ArrowUp') || entrada.tecla('w')) this.y -= v;
    if (entrada.tecla('ArrowDown') || entrada.tecla('s')) this.y += v;
    if (entrada.boton) { this.x += (entrada.x - this.x) * Math.min(1, dt * 8); this.y += (entrada.y - this.y) * Math.min(1, dt * 8); }
    this.x = Math.max(8, Math.min(this.ANCHO - 8, this.x));
    this.y = Math.max(8, Math.min(this.ALTO - 8, this.y));
    if (entrada.recien(' ')) Sonido.tono(440, 0, .15, .15, 'square', 880);
    // el código de la esquina: Q o un clic encima lo amplía (para leerlo con un móvil)
    if (entrada.recien('q') || entrada.recien('Q') || (entrada.clic && entrada.x > 250 && entrada.y > 136)) { this.qr = !this.qr; Sonido.tono(1200, 0, .05, .04, 'square'); }
    else if (entrada.clic && this.qr) this.qr = false;
  },

  dibujar(g) {
    const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    ['#c0c0c0', '#c0c000', '#00c0c0', '#00c000', '#c000c0', '#c00000', '#0000c0'].forEach((c, i) => r(Math.round(i * 320 / 7), 0, 46, 126, c));
    ['#0000c0', '#101010', '#c000c0', '#101010', '#00c0c0', '#101010', '#c0c0c0'].forEach((c, i) => r(Math.round(i * 320 / 7), 126, 46, 12, c));
    r(0, 138, 320, 62, '#101018');
    r(60, 40, 200, 50, '#101010');
    const centro = (s, y, c, e) => Fuente.texto(g, s, 160 - Fuente.ancho(s, true) * e / 2, y, c, { negrita: true, escala: e });
    centro('Cátodo', 44, '#ffffff', 2);
    centro('Carta de ajuste', 70, '#ffd75e', 1);
    Fuente.texto(g, 'Flechas: mover    Espacio: sonido', 48, 184, '#8088a0');
    QR.dibujar(g, this.TEXTO, 262, 140, 1.5);
    if (this.qr) { r(0, 0, 320, 200, '#ffffff'); QR.dibujar(g, this.TEXTO, 102, 42, 4); Fuente.texto(g, 'Q o clic: volver', 120, 186, '#606060'); return; }
    g.drawImage(Iconos.g.cartaajuste, Math.round(this.x - 16), Math.round(this.y - 16 + Math.sin(this.t * 4) * 2));
  },

  terminar() { },
};

/* Ventana que contiene el juego. Al maximizarla, el juego se amplía. */
Apps.carta = {
  titulo: 'Carta de ajuste', icono: 'cartaajuste', w: 330, h: 228, unica: true,
  crear() {
    const c = document.createElement('canvas');
    c.width = CartaAjuste.ANCHO; c.height = CartaAjuste.ALTO;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    CartaAjuste.iniciar();
    return { c, g, t: UI.t };
  },
  dibujar(v, x, y, w, h) {
    const e = v.e, dt = Math.min(.05, UI.t - e.t), activo = Sis.foco === v;
    e.t = UI.t;
    const k = Math.min(w / CartaAjuste.ANCHO, h / CartaAjuste.ALTO), jw = Math.floor(CartaAjuste.ANCHO * k), jh = Math.floor(CartaAjuste.ALTO * k), jx = x + ((w - jw) >> 1), jy = y + ((h - jh) >> 1);
    const nuevas = UI.teclas.filter(t => !t.repetida).map(t => t.k);
    if (UI.pulsado && UI.sobre(jx, jy, jw, jh)) UI.activo = v.id + 'juego';
    CartaAjuste.actualizar(dt, {
      tecla: n => activo && UI.mantenidas.has(n), recien: n => nuevas.includes(n), clic: UI.pulsado && UI.sobre(jx, jy, jw, jh),
      x: (UI.mx - jx) / k, y: (UI.my - jy) / k, boton: UI.abajo && UI.activo === v.id + 'juego',
    });
    CartaAjuste.dibujar(e.g);
    UI.rect(x, y, w, h, '#000000');
    UI.ctx.drawImage(e.c, jx, jy, jw, jh);
  },
  cerrar() { CartaAjuste.terminar(); },
};
