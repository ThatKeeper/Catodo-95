/* Cátodo Net: el navegador. No hay conexión: solo enseña páginas guardadas (.htm) que hay en los discos.
   Sin arg, lista las páginas guardadas que encuentra. Las páginas están en js/nucleo/campana.js (PAGINAS). */
Apps.navegador = {
  titulo: 'Cátodo Net', icono: 'navegador', w: 380, h: 268, minw: 280, minh: 180, redim: true,
  crear: id => ({ id, scroll: 0 }),
  misma: (v, id) => v.e.id === id,
  dibujar(v, x, y, w, h) {
    const e = v.e;
    const n = e.id && Archivos.ver(e.id), pag = n && Campana.PAGINAS[n.dato];
    // barra de direcciones
    UI.rect(x, y, w, 26, UI.T.cara);
    if (UI.boton(v.id + 'in', x + 3, y + 3, 24, 20, '', { icono: 'atras', off: !e.id })) { e.id = null; e.scroll = 0; }
    UI.campo(x + 30, y + 4, w - 34, 18);
    UI.icono('navegador', x + 33, y + 5);
    UI.texto(Fuente.recortar(pag ? pag.url : 'about:cache', w - 60), x + 52, Fuente.centroY(y + 4, 18), '#101418');
    const cy = y + 27, ch = h - 27;
    UI.rect(x, cy, w, ch, '#ffffff');
    if (!pag) {
      const l = Archivos.todos().filter(q => q.tipo === 'web' && Campana.PAGINAS[q.dato] && !Archivos.ruta(q.id).startsWith('Papelera'));
      UI.texto('Páginas guardadas en este equipo', x + 12, cy + 8, '#1c4c8c', { negrita: true });
      UI.texto('Sin conexión: solo se pueden ver las que estén en algún disco.', x + 12, cy + 22, '#606060');
      l.forEach((q, i) => {
        const fy = cy + 42 + i * 16, enc = UI.sobre(x + 12, fy, w - 24, 14);
        UI.texto(Fuente.recortar(Campana.PAGINAS[q.dato].titulo, w - 40), x + 14, fy, enc ? '#c02818' : '#1c5cc8');
        UI.rect(x + 14, fy + 10, Fuente.ancho(Fuente.recortar(Campana.PAGINAS[q.dato].titulo, w - 40)), 1, enc ? '#c02818' : '#1c5cc8');
        if (enc) UI.cursor = 'flecha';
        if (enc && UI.pulsado) { e.id = q.id; e.scroll = 0; Juego.accion(1); Sonido.clic(); }
      });
      if (!l.length) UI.texto('No hay ninguna.', x + 14, cy + 44, '#808080');
      return;
    }
    v.titulo = pag.titulo;
    const texto = Noche.estropear(pag.texto, n.integ ?? 100, n.id), l = Fuente.lineas(texto, w - 40);
    if (UI.sobre(x, cy, w, ch) && UI.rueda) e.scroll += UI.rueda * .5;
    e.scroll = UI.barraV(v.id + 'b', x + w - 15, cy + 1, ch - 2, l.length * 12 + 50, ch - 2, e.scroll);
    UI.recorte(x, cy, w - 16, ch, () => {
      const oy = cy - Math.round(e.scroll);
      UI.ctx.drawImage(Fondos.degradado(w - 16, 26, '#3c78c0', '#1c4c8c', true, 6), x, oy);
      UI.texto(Fuente.recortar(pag.titulo, w - 40), x + 12, oy + 8, '#ffffff', { negrita: true });
      l.forEach((r, i) => UI.texto(r.s, x + 14, oy + 36 + i * 12, /escribió/.test(r.s) ? '#1c4c8c' : '#202830'));
    });
  },
};
