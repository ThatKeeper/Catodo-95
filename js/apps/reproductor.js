/* Reproductor multimedia: reproduce los .wav del disco con el sintetizador del equipo
   y enseña su forma de onda y su espectro. Algunas grabaciones esconden algo en el espectro. */
Apps.reproductor = {
  titulo: 'Reproductor multimedia', icono: 'reproductor', w: 320, h: 220, minw: 280, minh: 190, redim: true,
  crear: id => ({ id, t: -1, vista: 'onda' }),
  misma: (v, id) => v.e.id === id,
  // notas de una grabación a partir de su semilla: siempre suena igual
  notas(a) { let s = a.semilla * 9301 + 49297; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; return Array.from({ length: 12 }, () => [220 * Math.pow(2, Math.floor(r() * 12) / 12), .12 + r() * .2]); },
  sonar(a) { let t = 0; this.notas(a).forEach(([f, d]) => { Sonido.tono(f, t, d, .08, 'triangle'); Sonido.tono(f * 2.01, t, d * .6, .02, 'sine'); t += d * .8; }); return t; },
  espectro: {},
  // el espectro se pinta una vez: ruido y, si la grabación lo esconde, un texto en las frecuencias altas
  lienzo(n) {
    const k = n.id + (n.integ ?? 100);
    if (this.espectro[k]) return this.espectro[k];
    const W = 160, H = 48, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), a = n.audio || { semilla: 1 };
    let s = a.semilla * 7 + 3; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) { const v = Math.max(0, r() * .5 + (y > H * .6 ? .35 : 0) - (Math.abs(Math.sin(x / 9 + a.semilla)) * .2)); g.fillStyle = `rgba(80,${120 + v * 120 | 0},${160 + v * 90 | 0},${v})`; g.fillRect(x, y, 1, 1); }
    if (a.oculto && (n.integ ?? 100) > 20) { const tw = Fuente.ancho(a.oculto); Fuente.texto(g, a.oculto, (W - tw) >> 1, 3, '#e8ffff'); }
    return this.espectro[k] = c;
  },
  dibujar(v, x, y, w, h) {
    const e = v.e, n = e.id && Archivos.ver(e.id), a = n?.audio;
    v.titulo = n ? n.nombre + ' · Reproductor' : 'Reproductor multimedia';
    UI.rect(x, y, w, h, '#0c1a28');
    if (!n || !a) { UI.parrafo('Abre un archivo de sonido (.wav) desde el Explorador.', x + 12, y + 12, w - 24, '#a8c8d8'); return; }
    const sona = e.t >= 0 && UI.t - e.t < e.dura, px = x + 8, pw = w - 16, ph = h - 64;
    UI.campo(px, y + 8, pw, ph, '#06121c');
    if (e.vista === 'onda') {
      const nt = this.notas(a);
      for (let i = 0; i < pw - 4; i++) {
        const k = nt[Math.floor(i / (pw - 4) * nt.length)], f = k[0] / 110, amp = (ph / 2 - 6) * (.4 + .6 * Math.abs(Math.sin(i * .05 + a.semilla))) * (sona ? .8 + .2 * Math.sin(UI.t * 20) : .6);
        const yy = Math.sin(i * f * .3 + (sona ? UI.t * 12 : 0)) * amp, hecho = sona && i < (UI.t - e.t) / e.dura * (pw - 4);
        UI.rect(px + 2 + i, y + 8 + ph / 2 - Math.abs(yy), 1, Math.max(1, Math.abs(yy) * 2), hecho ? '#7cf2ff' : '#2c5c70');
      }
    } else UI.ctx.drawImage(this.lienzo(n), px + 2, y + 10, pw - 4, ph - 4);
    if ((n.integ ?? 100) < 100) for (let i = 0; i < (100 - n.integ) / 10; i++) UI.rect(px + 2, y + 10 + ((i * 17 + Math.floor(UI.t * 5) * 7) % (ph - 6)), pw - 4, 1, '#000000');
    const by = y + h - 50;
    if (UI.boton(v.id + 'p', px, by, 90, 21, sona ? 'Sonando…' : 'Reproducir', { off: sona, ayuda: 'Escuchar la grabación entera. 1 min.' })) { e.dura = this.sonar(a) + .2; e.t = UI.t; Juego.accion(1); }
    if (UI.boton(v.id + 'v', px + 96, by, 90, 21, e.vista === 'onda' ? 'Ver espectro' : 'Ver onda', { ayuda: 'El espectro enseña las frecuencias de la grabación.' })) e.vista = e.vista === 'onda' ? 'espectro' : 'onda';
    if (UI.ayuda) UI.texto(Fuente.recortar(UI.ayuda, pw), px, by + 28, '#ffd75e');
    else UI.texto(`${n.tam} KB · ${a.oculto ? 'grabación de voz' : 'sonido'}`, px, by + 28, '#a8c8d8');
    UI.ayuda = '';
  },
};
