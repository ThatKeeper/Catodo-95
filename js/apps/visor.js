/* Visor de imágenes */
Apps.visor = {
  titulo: 'Visor', icono: 'imagen', w: 278, h: 248, minw: 170, minh: 140, redim: true,
  crear: id => ({ id, img: Archivos.ver(id).dato, nombre: Archivos.ver(id).nombre }),
  misma: (v, id) => v.e.id === id,
  dibujar(v, x, y, w, h) {
    const k = v.e.img;
    v.titulo = Archivos.ver(v.e.id)?.nombre || v.e.nombre;
    UI.campo(x + 3, y + 3, w - 6, h - 33, '#404040');
    const e = Math.min((w - 10) / 256, (h - 37) / 192), iw = Math.floor(256 * e), ih = Math.floor(192 * e);
    const ox = x + ((w - iw) >> 1), oy = y + 3 + ((h - 33 - ih) >> 1), n = Archivos.ver(v.e.id), dan = 100 - (n?.integ ?? 100);
    UI.ctx.drawImage(Fondos.obtener(k, 256, 192), ox, oy, iw, ih);
    // una imagen dañada pierde franjas enteras
    for (let i = 0; i < dan / 6; i++) { const fy = oy + ((i * 53 + (n?.id.length || 0) * 7) % ih), fh = 2 + i % 4; UI.ctx.drawImage(Fondos.obtener(k, 256, 192), 0, 0, 256, 2, ox + (i % 3) * 4, fy, iw, fh); if (dan > 60) UI.rect(ox, fy, iw, 1, '#000000'); }
    const on = Config.fondo === k, ajeno = !Fondos.nombres[k];
    if (UI.boton(v.id + 'f', x + 4, y + h - 26, 108, 21, on ? 'Ya es tu fondo' : 'Poner de fondo', { off: on || ajeno || Juego.enNoche(n), ayuda: Juego.enNoche(n) ? 'Primero tiene que estar en el equipo.' : '' })) { Config.fondo = k; Config.guardar(); }
  },
};
