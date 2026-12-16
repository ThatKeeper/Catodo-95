/* Visor de sucesos: el registro del equipo. Lo escribe Desborde (D.suceso en js/desborde/perfil.js). */
Apps.sucesos = {
  titulo: 'Visor de sucesos', icono: 'sucesos', w: 380, h: 250, minw: 260, minh: 160, redim: true, unica: true,
  crear: () => ({ sel: 0, scroll: 0, filtro: 'todo' }),
  dibujar(v, x, y, w, h) {
    const e = v.e, T = UI.T, F = [['todo', 'Todo'], ['info', 'Información'], ['aviso', 'Avisos'], ['error', 'Errores']], COL = { info: '#2c78d8', aviso: '#f0b020', error: '#e04030' };
    F.forEach(([k, s], i) => { if (UI.boton(v.id + k, x + 4 + i * 74, y + 4, 72, 19, s, { fijo: e.filtro === k })) { e.filtro = k; e.sel = 0; e.scroll = 0; } });
    const l = Desborde.perfil.sucesos.filter(s => e.filtro === 'todo' || s.tipo === e.filtro), det = 50, ly = y + 28, lh = h - 28 - det - 4, F0 = 14;
    UI.campo(x + 3, ly, w - 6, lh);
    if (UI.sobre(x, ly, w, lh) && UI.rueda) e.scroll += UI.rueda * .5;
    e.scroll = UI.barraV(v.id + 'b', x + w - 18, ly + 2, lh - 4, l.length * F0 + 4, lh - 4, e.scroll);
    for (const t of UI.teclas) { if (t.k === 'ArrowDown') e.sel = Math.min(l.length - 1, e.sel + 1); if (t.k === 'ArrowUp') e.sel = Math.max(0, e.sel - 1); }
    UI.recorte(x + 5, ly + 2, w - 24, lh - 4, () => {
      l.forEach((s, i) => {
        const fy = ly + 3 + i * F0 - Math.round(e.scroll), on = i === e.sel, c = on ? '#ffffff' : '#101418';
        if (fy < ly - F0 || fy > ly + lh) return;
        if (on) UI.rect(x + 5, fy, w - 24, F0, T.sel);
        UI.rect(x + 9, fy + 4, 6, 6, COL[s.tipo]);
        UI.texto(Desborde.fecha(s.t), x + 21, Fuente.centroY(fy, F0), c); UI.texto(s.origen, x + 118, Fuente.centroY(fy, F0), c);
        UI.texto(Fuente.recortar(s.texto, w - 200), x + 172, Fuente.centroY(fy, F0), c);
        if (UI.pulsado && UI.sobre(x + 5, fy, w - 24, F0)) { e.sel = i; Sonido.clic(); }
      });
      if (!l.length) UI.texto('No hay sucesos de este tipo.', x + 12, ly + 8, '#808080');
    });
    const s = l[e.sel];
    UI.campo(x + 3, y + h - det, w - 6, det - 3);
    if (s) { UI.texto(`${s.origen}, ${Desborde.fecha(s.t)}`, x + 9, y + h - det + 3, '#606060'); UI.parrafo(s.texto, x + 9, y + h - det + 16, w - 24, '#101418'); }
  },
};
