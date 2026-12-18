/* Controles de la interfaz en modo inmediato: cada cuadro se dibujan y responden a la vez.
   Ejemplo dentro de un programa:  if (UI.boton('ok', x, y, 60, 20, 'Aceptar')) { ... } */
const TEMAS = {
  clasico: { nombre: 'Clásico 95', cara: '#c0c0c0', luz: '#ffffff', claro: '#dfdfdf', sombra: '#808080', negro: '#000000', texto: '#000000', campo: '#ffffff', sel: '#000080', barra: 24, titulo: 16, borde: 3 },
  vista: { nombre: 'Vista', vista: true, cara: '#f0f0f0', luz: '#ffffff', claro: '#e4e8ec', sombra: '#a0a4a8', negro: '#505860', texto: '#101418', campo: '#ffffff', sel: '#2f78c8', barra: 24, titulo: 17, borde: 4 },
};

const UI = {
  ctx: null, mx: 0, my: 0, abajo: false, pulsado: false, soltado: false, derecho: false, doble: false, rueda: 0, teclas: [],
  activo: null, capa: null, capaActual: null, cursor: 'flecha', ayuda: '', t: 0, clips: [],
  temaForzado: null, // una noche sin controlador de vídeo fuerza el tema clásico sin tocar el ajuste
  get T() { return TEMAS[this.temaForzado || Config.tema] || TEMAS.clasico; },

  dentro(x, y, w, h) { return this.mx >= x && this.my >= y && this.mx < x + w && this.my < y + h; },
  sobre(x, y, w, h) { return this.capa === this.capaActual && this.dentro(x, y, w, h) && this.clips.every(c => this.dentro(...c)); },
  rect(x, y, w, h, c) { this.ctx.fillStyle = c; this.ctx.fillRect(x, y, w, h); },
  marco(x, y, w, h, c, c2 = c) { this.rect(x, y, w, 1, c); this.rect(x, y, 1, h, c); this.rect(x, y + h - 1, w, 1, c2); this.rect(x + w - 1, y, 1, h, c2); },
  texto(s, x, y, c = this.T.texto, o) { Fuente.texto(this.ctx, s, x, y, c, o); },
  textoCentrado(s, x, y, w, h, c = this.T.texto, o = {}) { this.texto(s, x + Math.floor((w - Fuente.ancho(s, o.negrita) * (o.escala || 1)) / 2), Fuente.centroY(y, h), c, o); },
  parrafo(s, x, y, w, c) { const l = Fuente.lineas(s, w); l.forEach((r, i) => this.texto(r.s, x, y + i * Fuente.LINEA, c)); return l.length * Fuente.LINEA; },
  icono(n, x, y, grande, gris) {
    const im = (grande ? Iconos.g : Iconos.p)[n] || (grande ? Iconos.g : Iconos.p).exe; // si falta un icono, uno genérico
    if (!im) return;
    this.ctx.globalAlpha = gris ? .35 : 1;
    this.ctx.drawImage(im, Math.round(x), Math.round(y));
    this.ctx.globalAlpha = 1;
  },
  recorte(x, y, w, h, fn) {
    const c = this.ctx;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); this.clips.push([x, y, w, h]);
    try { fn(); } finally { this.clips.pop(); c.restore(); }
  },

  /* --- Relieves --- */
  relieve(x, y, w, h, hundido, encima) {
    const T = this.T;
    if (T.vista) {
      const a = hundido ? ['#c4e0f4', '#98c8ec'] : encima ? ['#eaf6fd', '#a8dcf8'] : ['#f6f6f6', '#d0d4d8'];
      this.ctx.drawImage(Fondos.degradado(w, h, a[0], a[1], true, 5), x, y);
      this.rect(x + 1, y + 1, w - 2, Math.floor(h / 2) - 1, hundido ? '#ffffff30' : '#ffffff90');
      const b = hundido || encima ? '#3c7fb1' : '#788088';
      this.rect(x + 1, y, w - 2, 1, b); this.rect(x + 1, y + h - 1, w - 2, 1, b); this.rect(x, y + 1, 1, h - 2, b); this.rect(x + w - 1, y + 1, 1, h - 2, b);
      return;
    }
    this.rect(x, y, w, h, T.cara);
    if (hundido) { this.marco(x, y, w, h, T.negro, T.luz); this.marco(x + 1, y + 1, w - 2, h - 2, T.sombra, T.claro); }
    else { this.marco(x, y, w, h, T.luz, T.negro); this.marco(x + 1, y + 1, w - 2, h - 2, T.claro, T.sombra); }
  },
  campo(x, y, w, h, c = this.T.campo) {
    const T = this.T;
    this.rect(x, y, w, h, c);
    if (T.vista) this.marco(x, y, w, h, '#8c98a4', '#c4ccd4');
    else { this.marco(x, y, w, h, T.sombra, T.luz); this.marco(x + 1, y + 1, w - 2, h - 2, T.negro, T.claro); }
  },
  grupo(x, y, w, h, s) {
    const T = this.T;
    this.marco(x, y + 5, w, h - 5, T.sombra);
    if (!T.vista) this.marco(x + 1, y + 6, w - 2, h - 7, T.luz, T.cara);
    this.rect(x + 6, y + 4, Fuente.ancho(s) + 6, 4, T.cara);
    this.texto(s, x + 9, y, T.texto);
  },

  /* --- Controles --- */
  boton(id, x, y, w, h, s, { icono, off, fijo, ayuda } = {}) {
    const enc = !off && this.sobre(x, y, w, h);
    if (enc && ayuda) this.ayuda = ayuda;
    if (enc && this.pulsado) { this.activo = id; Sonido.clic(); }
    const hund = fijo || (this.activo === id && enc);
    this.relieve(x, y, w, h, hund, enc);
    const d = hund && !this.T.vista ? 1 : 0, an = s ? Fuente.ancho(s) : 0, tot = (icono ? 16 : 0) + (icono && s ? 4 : 0) + an;
    let px = x + Math.floor((w - tot) / 2) + d;
    if (icono) { this.icono(icono, px, y + Math.floor((h - 16) / 2) + d, false, off); px += 20; }
    if (s) {
      if (off && !this.T.vista) this.texto(s, px + 1, Fuente.centroY(y, h) + 1, '#ffffff');
      this.texto(s, px, Fuente.centroY(y, h) + d, off ? '#808080' : this.T.texto);
    }
    return enc && this.soltado && this.activo === id;
  },
  casilla(id, x, y, s, v) {
    const enc = this.sobre(x, y, 18 + Fuente.ancho(s), 13);
    if (enc && this.pulsado) { this.activo = id; Sonido.clic(); }
    this.campo(x, y, 13, 13);
    if (v) for (let i = 0; i < 7; i++) this.rect(x + 3 + i, y + (i < 3 ? 5 + i : 9 - i), 1, 3, this.T.vista ? '#1c5c9c' : '#000000');
    this.texto(s, x + 18, Fuente.centroY(y, 13));
    return enc && this.soltado && this.activo === id;
  },
  opcion(id, x, y, s, v) {
    const enc = this.sobre(x, y, 16 + Fuente.ancho(s), 12);
    if (enc && this.pulsado) { this.activo = id; Sonido.clic(); }
    const T = this.T, [a, b] = T.vista ? ['#8c98a4', '#8c98a4'] : ['#404040', '#a0a0a0'];
    this.rect(x + 2, y + 2, 8, 8, T.campo); this.rect(x + 4, y + 1, 4, 10, T.campo); this.rect(x + 1, y + 4, 10, 4, T.campo);
    for (const [p, q, w, h, c] of [[4, 0, 4, 1, a], [2, 1, 2, 1, a], [8, 1, 2, 1, a], [1, 2, 1, 2, a], [0, 4, 1, 4, a], [1, 8, 1, 2, a], [10, 2, 1, 2, b], [11, 4, 1, 4, b], [10, 8, 1, 2, b], [2, 10, 2, 1, b], [8, 10, 2, 1, b], [4, 11, 4, 1, b]]) this.rect(x + p, y + q, w, h, c);
    if (v) { this.rect(x + 4, y + 5, 4, 2, '#000000'); this.rect(x + 5, y + 4, 2, 4, '#000000'); }
    this.texto(s, x + 16, Fuente.centroY(y, 12));
    return enc && this.soltado && this.activo === id && !v;
  },
  deslizador(id, x, y, w, v, ayuda) {
    const T = this.T, enc = this.sobre(x - 3, y, w + 6, 13);
    if (enc && ayuda) this.ayuda = ayuda;
    if (enc && this.pulsado) this.activo = id;
    if (this.activo === id) v = Math.round(Math.max(0, Math.min(1, (this.mx - x - 3) / (w - 7))) * 100);
    else if (enc && this.rueda) v = Math.max(0, Math.min(100, v - Math.sign(this.rueda) * 5));
    this.campo(x, y + 5, w, 4, T.vista ? '#dce4ec' : T.cara);
    const px = x + Math.round(v / 100 * (w - 7));
    this.relieve(px, y, 7, 13, false, enc || this.activo === id);
    return v;
  },
  barraV(id, x, y, h, total, visto, pos) {
    const T = this.T, max = Math.max(0, total - visto), A = 13;
    pos = Math.max(0, Math.min(max, pos));
    if (T.vista) this.rect(x, y, A, h, '#e8ecf0');
    else { this.rect(x, y, A, h, '#ffffff'); this.ctx.drawImage(tramaGris(A, h), x, y); }
    const flecha = (k, yy, dir) => {
      const enc = this.sobre(x, yy, A, A);
      if (enc && this.pulsado) this.activo = id + k;
      const on = this.activo === id + k && enc;
      this.relieve(x, yy, A, A, on, enc);
      for (let i = 0; i < 4; i++) this.rect(x + 6 - i, yy + (dir < 0 ? 4 + i : 8 - i), 1 + i * 2, 1, max ? '#000000' : '#909090');
      if (on) pos += dir * 2.5;
    };
    flecha('a', y, -1); flecha('b', y + h - A, 1);
    const pista = h - A * 2;
    if (max && pista > 12) {
      const al = Math.max(10, Math.round(pista * visto / total)), ty = y + A + Math.round(pos / max * (pista - al)), enc = this.sobre(x, ty, A, al);
      if (enc && this.pulsado) { this.activo = id; this.agarre = this.my - ty; }
      else if (this.pulsado && this.sobre(x, y + A, A, pista)) pos += (this.my < ty ? -1 : 1) * visto * .9;
      if (this.activo === id) pos = (this.my - this.agarre - y - A) / (pista - al || 1) * max;
      this.relieve(x, ty, A, al, false, enc || this.activo === id);
    }
    return Math.max(0, Math.min(max, pos));
  },
  lista(id, x, y, w, h, items, sel) {
    let r = null;
    this.campo(x, y, w, h);
    items.forEach(([k, s], i) => {
      const yy = y + 2 + i * 14;
      if (k === sel) this.rect(x + 2, yy, w - 4, 14, this.T.sel);
      this.texto(s, x + 6, Fuente.centroY(yy, 14), k === sel ? '#ffffff' : this.T.texto);
      if (this.pulsado && this.sobre(x + 2, yy, w - 4, 14)) { r = k; Sonido.clic(); }
    });
    return r;
  },
  pestanas(id, x, y, w, h, items, sel) {
    const T = this.T;
    let px = x + 2, r = sel;
    this.rect(x, y + 17, w, h - 17, T.vista ? '#ffffff' : T.cara);
    if (T.vista) this.marco(x, y + 17, w, h - 17, '#9098a0');
    else { this.marco(x, y + 17, w, h - 17, T.luz, T.negro); this.marco(x + 1, y + 18, w - 2, h - 19, T.cara, T.sombra); }
    items.forEach(([k, s]) => {
      const a = Fuente.ancho(s) + 14, on = k === sel, o = on ? 2 : 0, ty = y + 2 - o, th = 16 + o, c = T.vista ? (on ? '#ffffff' : '#dde6ee') : T.cara;
      if (this.sobre(px, y, a, 17) && this.pulsado) { r = k; Sonido.clic(); }
      this.rect(px - o, ty + 1, a + o * 2, th - 1 + (on ? 1 : 0), c); this.rect(px - o + 1, ty, a + o * 2 - 2, 1, T.vista ? '#9098a0' : T.luz);
      this.rect(px - o, ty + 1, 1, th - 1, T.vista ? '#9098a0' : T.luz);
      this.rect(px + a + o - 1, ty + 1, 1, th - 1, T.vista ? '#9098a0' : T.negro);
      if (!T.vista) this.rect(px + a + o - 2, ty + 1, 1, th - 1, T.sombra);
      this.textoCentrado(s, px, ty, a, 17);
      px += a;
    });
    return r;
  },

  /* --- Edición de texto: obj = { s, c } (texto y posición del cursor) --- */
  // Una línea de texto editable: el texto nunca se sale del campo; si no cabe, se desplaza para que el cursor se vea
  linea(obj, x, y, w, h, { oculto = false, foco = true, vacio = '', color = '#000000' } = {}) {
    const ver = oculto ? '*'.repeat(obj.s.length) : obj.s, ancho = w - 9, antes = Fuente.ancho(ver.slice(0, obj.c));
    obj.off = Math.max(0, antes - ancho, Math.min(obj.off || 0, antes));
    this.recorte(x + 2, y + 1, w - 4, h - 2, () => {
      this.texto(ver || (foco ? '' : vacio), x + 4 - obj.off, Fuente.centroY(y, h), ver ? color : '#909090');
      if (foco && this.t % 1 < .5) this.rect(x + 4 + antes - obj.off, y + 4, 1, h - 8, color);
    });
  },
  editar(obj, t) {
    const { s, c } = obj;
    const pon = x => { obj.s = s.slice(0, c) + x + s.slice(c); obj.c = c + x.length; return true; };
    if (t.pegar !== undefined) return pon(t.pegar.replace(/\r/g, '').replace(/\t/g, '  '));
    if (t.ctrl) return false;
    if (t.k.length === 1) return pon(t.k);
    if (t.k === 'Backspace' && c) { obj.s = s.slice(0, c - 1) + s.slice(c); obj.c--; return true; }
    if (t.k === 'Delete' && c < s.length) { obj.s = s.slice(0, c) + s.slice(c + 1); return true; }
    if (t.k === 'ArrowLeft') obj.c = Math.max(0, c - 1);
    if (t.k === 'ArrowRight') obj.c = Math.min(s.length, c + 1);
    return false;
  },
};
const tramaGris = (() => {
  const cache = {};
  return (w, h) => {
    if (cache[w + ',' + h]) return cache[w + ',' + h];
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.fillStyle = '#c0c0c0';
    for (let y = 0; y < h; y++) for (let x = y & 1; x < w; x += 2) g.fillRect(x, y, 1, 1);
    return cache[w + ',' + h] = c;
  };
})();
