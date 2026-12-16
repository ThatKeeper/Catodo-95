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
    UI.ctx.drawImage(Fondos.obtener(k, 256, 192), x + ((w - iw) >> 1), y + 3 + ((h - 33 - ih) >> 1), iw, ih);
    const on = Config.fondo === k;
    if (UI.boton(v.id + 'f', x + 4, y + h - 26, 108, 21, on ? 'Ya es tu fondo' : 'Poner de fondo', { off: on })) { Config.fondo = k; Config.guardar(); }
  },
};
