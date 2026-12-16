/* Bloc de notas. Guarda solo mientras escribes. */
Apps.bloc = {
  titulo: 'Bloc de notas', icono: 'texto', w: 290, h: 206, minw: 150, minh: 100, redim: true,
  crear(id) {
    const n = id ? Archivos.ver(id) : Archivos.crear('texto', Archivos.ver('docs')?.padre === 'c' ? 'docs' : 'c', 'Sin título.txt');
    return { id: n.id, s: n.dato, c: n.dato.length, scroll: 0, seguir: true };
  },
  misma: (v, id) => v.e.id === id,
  dibujar(v, x, y, w, h) {
    const e = v.e, n = Archivos.ver(e.id);
    v.titulo = n ? n.nombre : 'Archivo borrado';
    const tw = w - 28, ch = h - 18, L = Fuente.LINEA;
    let lin = Fuente.lineas(e.s, tw);
    const lineaDe = c => { let i = lin.length - 1; while (i > 0 && lin[i].ini > c) i--; return i; };
    const columna = (l, px) => { let i = 0; while (i < l.s.length && Fuente.ancho(l.s.slice(0, i + 1)) - 2 < px) i++; return l.ini + Math.min(i, l.fin ? l.s.length : l.s.length - 1); };

    for (const t of UI.teclas) {
      const i = lineaDe(e.c), px = Fuente.ancho(e.s.slice(lin[i].ini, e.c));
      let cambio = false;
      if (t.k === 'ArrowUp') e.c = i ? columna(lin[i - 1], px) : 0;
      else if (t.k === 'ArrowDown') e.c = i < lin.length - 1 ? columna(lin[i + 1], px) : e.s.length;
      else if (t.k === 'Home') e.c = lin[i].ini;
      else if (t.k === 'End') e.c = lin[i].ini + lin[i].s.length - (lin[i].fin ? 0 : 1);
      else cambio = UI.editar(e, t.k === 'Enter' ? { pegar: '\n' } : t);
      if (cambio) { lin = Fuente.lineas(e.s, tw); if (n) { n.dato = e.s; Archivos.guardar(); } }
      e.seguir = true; e.t0 = UI.t;
    }
    UI.campo(x + 2, y + 2, w - 4, ch);
    const vh = ch - 8, tot = lin.length * L + 4;
    if (e.seguir) { const cy = lineaDe(e.c) * L; e.scroll = Math.max(cy + L - vh, Math.min(e.scroll, cy)); e.seguir = false; }
    if (UI.sobre(x, y, w, ch) && UI.rueda) e.scroll += UI.rueda * .5;
    e.scroll = UI.barraV(v.id + 's', x + w - 17, y + 4, ch - 4, tot, vh, e.scroll);
    const ty = y + 5 - Math.round(e.scroll);
    UI.recorte(x + 4, y + 4, w - 21, ch - 4, () => {
      lin.forEach((l, i) => { const yy = ty + i * L; if (yy > y - L && yy < y + h) UI.texto(l.s, x + 7, yy, '#000000'); });
      const i = lineaDe(e.c);
      if (Sis.foco === v && (UI.t - (e.t0 || 0)) % 1 < .5) UI.rect(x + 6 + (e.c > lin[i].ini ? Fuente.ancho(e.s.slice(lin[i].ini, e.c)) + 1 : 0), ty + i * L + 1, 1, 11, '#000000');
      if (UI.sobre(x + 4, y + 4, w - 21, ch - 4)) {
        UI.cursor = 'texto';
        if (UI.pulsado) { e.c = columna(lin[Math.max(0, Math.min(lin.length - 1, Math.floor((UI.my - ty) / L)))], UI.mx - x - 7); e.t0 = UI.t; }
      }
    });
    UI.texto(n ? 'Se guarda solo' : 'Este archivo ya no existe: lo que escribas no se guardará', x + 5, Fuente.centroY(y + h - 15, 14), '#606060');
  },
};
