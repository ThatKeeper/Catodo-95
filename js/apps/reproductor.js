/* Reproductor multimedia: reproduce los .wav del disco con el sintetizador del equipo
   y enseña su forma de onda y su espectro. Algunas grabaciones esconden algo en el espectro.
   También ve las cintas de E. (.avi, js/cintas.js) con mandos de vídeo: rebobinar, al revés, pausa,
   reproducir, avance rápido, cámara lenta y fotograma a fotograma. */
Apps.reproductor = {
  titulo: 'Reproductor multimedia', icono: 'reproductor', w: 320, h: 220, minw: 280, minh: 190, redim: true,
  crear: id => ({ id, t: -1, vista: 'onda', pos: 0, vel: 0, gastado: 0, ultimoSub: null }),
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
    if (n?.tipo === 'video') return this.video(v, x, y, w, h, n);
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

  /* --- Las cintas de E. --- */
  MANDOS: [['<<', -4, 'Rebobinar'], ['<', -1, 'Reproducir al revés'], ['II', 0, 'Pausa'], ['>', 1, 'Reproducir'], ['>>', 4, 'Avance rápido'], ['1/4', .25, 'Cámara lenta'], ['+1', 'paso', 'Un fotograma adelante (en pausa)']],
  video(v, x, y, w, h, n) {
    const e = v.e, C = Cintas.CINTAS[n.video];
    v.titulo = n.nombre + ' · Reproductor';
    UI.rect(x, y, w, h, '#0c1a28');
    if (!C) { UI.parrafo('La cinta está demasiado dañada para verse.', x + 12, y + 12, w - 24, '#a8c8d8'); return; }
    // avanzar la cinta
    const dt = Math.min(.1, UI.t - (e.tUlt ?? UI.t)); e.tUlt = UI.t;
    if (e.vel) {
      e.pos += e.vel * dt;
      if (e.pos <= 0 || e.pos >= C.dura) { e.pos = Math.max(0, Math.min(C.dura - .001, e.pos)); e.vel = 0; Sonido.tono(300, 0, .08, .04, 'square', 200); }
      // de noche, ver cintas gasta tiempo: 1 minuto por cada 10 segundos de cinta
      e.gastado += Math.abs(e.vel) * dt;
      if (e.gastado >= 10) { e.gastado -= 10; Juego.accion(1); }
      // siseo de la cinta y el motor
      if (Math.random() < dt * 8) Sonido.tono(60 + Math.random() * 40, 0, .05, .006, 'sawtooth', 50);
    }
    // imagen 4:3
    const ih = h - 76, iw = Math.min(w - 16, Math.round(ih * 4 / 3)), ix = x + ((w - iw) >> 1), iy = y + 6;
    UI.rect(ix - 2, iy - 2, iw + 4, ih + 4, '#000000');
    const visto = Cintas.dibujar(UI.ctx, ix, iy, iw, ih, n.video, e);
    // pitidos cuando alguien habla (más agudos si es Ada; al revés, hacia abajo)
    if (visto.sub && visto.sub !== e.ultimoSub && e.vel) {
      const f = /^ADA|\[ADA/.test(visto.sub[2]) ? 820 : /^\[/.test(visto.sub[2]) ? 0 : 320;
      for (let i = 0; f && i < 5; i++) Sonido.tono(f * (.9 + Math.random() * .3), i * .1 / Math.abs(e.vel), .06, .03, 'square', e.vel < 0 ? f * .6 : f * 1.1);
    }
    e.ultimoSub = visto.sub || null;
    for (const k of ['visto', 'oculto', 'reves', 'lento']) if (visto[k] && Pistas.descubrir(visto[k]) && k === 'visto' && C.alVer) Pistas.descubrir(C.alVer);
    // barra de tiempo: se puede pinchar para ir a otro punto
    const by = iy + ih + 6, bw = w - 16;
    UI.campo(x + 8, by, bw, 8, '#06121c'); UI.rect(x + 9, by + 1, Math.round((bw - 2) * e.pos / C.dura), 6, '#3c8ca8');
    if (UI.sobre(x + 8, by - 2, bw, 12) && UI.abajo) { e.pos = Math.max(0, Math.min(C.dura - .01, (UI.mx - x - 9) / (bw - 2) * C.dura)); }
    const seg = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    UI.texto(`${seg(e.pos)} / ${seg(C.dura)}  ·  fotograma ${Math.floor(e.pos * Cintas.FPS)}`, x + 8, by + 11, '#a8c8d8');
    // mandos
    const mw = Math.min(34, Math.floor((w - 16) / this.MANDOS.length) - 3);
    this.MANDOS.forEach(([s, vel, ayuda], i) => {
      const on = vel === e.vel;
      if (UI.boton(v.id + 'm' + i, x + 8 + i * (mw + 3), y + h - 26, mw, 21, s, { ayuda, off: vel === 'paso' && e.vel !== 0 }) ) {
        if (vel === 'paso') { e.pos = Math.min(C.dura - .01, (Math.floor(e.pos * Cintas.FPS) + 1.5) / Cintas.FPS); Sonido.tono(1200, 0, .02, .02, 'square'); }
        else { e.vel = on && vel !== 0 ? 0 : vel; Sonido.tono(vel === 0 ? 260 : 520, 0, .05, .04, 'square'); }
      }
      if (on && vel !== 'paso') UI.rect(x + 8 + i * (mw + 3) + 3, y + h - 7, mw - 6, 2, '#7cf2ff');
    });
    if (UI.ayuda) UI.texto(Fuente.recortar(UI.ayuda, w - 16), x + 8, y + h - 39, '#ffd75e');
    UI.ayuda = '';
  },
};
