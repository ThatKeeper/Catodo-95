/* Bloc de notas. Guarda solo mientras escribes.
   Los textos y scripts sanos se editan. Lo demás (fragmentos, sectores, archivos dañados del disco D:)
   se abre en modo lectura, tal como está. En un fragmento se puede escribir la palabra que falta. */
Apps.bloc = {
  titulo: 'Bloc de notas', icono: 'texto', w: 300, h: 216, minw: 180, minh: 110, redim: true,
  crear(id) {
    const n = id ? Archivos.ver(id) : Archivos.crear('texto', Archivos.ver('docs')?.padre === 'c' ? 'docs' : 'c', 'Sin título.txt');
    return { id: n.id, s: n.dato || '', c: 0, scroll: 0, seguir: true, palabra: { s: '', c: 0 } };
  },
  misma: (v, id) => v.e.id === id,
  editable: n => n && ['texto', 'script'].includes(n.tipo) && (n.integ ?? 100) === 100 && !(Juego.noche && Archivos.volumenDe(n.id) === 'd' && n.nombre === 'ada.txt'),
  dibujar(v, x, y, w, h) {
    UI.ayuda = '';
    const e = v.e, n = Archivos.ver(e.id), ed = this.editable(n);
    v.titulo = n ? Juego.nombre(n) + (ed ? '' : ' (solo lectura)') : 'Archivo borrado';
    v.icono = n ? Archivos.icono(n) === 'fragmento' ? 'fragmento' : n.tipo === 'script' ? 'script' : 'texto' : 'texto';
    if (n && !ed) e.s = Juego.leer(n);
    else if (n && n.dato !== e.s && Sis.foco !== v) e.s = n.dato; // otro programa lo ha cambiado
    if (e.c > e.s.length) e.c = e.s.length;
    const frg = n?.tipo === 'fragmento' && !n.falso && Juego.noche, panel = frg ? 46 : 0;
    const tw = w - 28, ch = h - 18 - panel, L = Fuente.LINEA;
    let lin = Fuente.lineas(e.s, tw);
    const lineaDe = c => { let i = lin.length - 1; while (i > 0 && lin[i].ini > c) i--; return i; };
    const columna = (l, px) => { let i = 0; while (i < l.s.length && Fuente.ancho(l.s.slice(0, i + 1)) - 2 < px) i++; return l.ini + Math.min(i, l.fin ? l.s.length : l.s.length - 1); };

    const pal = frg && n.sectores.find(s => s.tipo === 'palabra' && !s.ok);
    const teclas = pal && e.foco === 'palabra' ? [] : UI.teclas;
    for (const t of teclas) {
      const i = lineaDe(e.c), px = Fuente.ancho(e.s.slice(lin[i].ini, e.c));
      let cambio = false;
      if (t.k === 'ArrowUp') e.c = i ? columna(lin[i - 1], px) : 0;
      else if (t.k === 'ArrowDown') e.c = i < lin.length - 1 ? columna(lin[i + 1], px) : e.s.length;
      else if (t.k === 'Home') e.c = lin[i].ini;
      else if (t.k === 'End') e.c = lin[i].ini + lin[i].s.length - (lin[i].fin ? 0 : 1);
      else if (ed) cambio = UI.editar(e, t.k === 'Enter' ? { pegar: '\n' } : t);
      if (cambio) { lin = Fuente.lineas(e.s, tw); if (n) { n.dato = e.s; n.tam = Math.max(1, Math.ceil(e.s.length / 1024)); Archivos.guardar(); } }
      e.seguir = true; e.t0 = UI.t;
    }
    UI.campo(x + 2, y + 2, w - 4, ch, ed ? UI.T.campo : '#f4f4ee');
    const vh = ch - 8, tot = lin.length * L + 4;
    if (e.seguir) { const cy = lineaDe(e.c) * L; e.scroll = Math.max(cy + L - vh, Math.min(e.scroll, cy)); e.seguir = false; }
    if (UI.sobre(x, y, w, ch) && UI.rueda) e.scroll += UI.rueda * .5;
    e.scroll = UI.barraV(v.id + 's', x + w - 17, y + 4, ch - 4, tot, vh, e.scroll);
    const ty = y + 5 - Math.round(e.scroll);
    UI.recorte(x + 4, y + 4, w - 21, ch - 4, () => {
      lin.forEach((l, i) => {
        const yy = ty + i * L; if (yy < y - L || yy > y + h) return;
        const perdido = /░░░░ sector/.test(l.s), hueco = /\[\?+\]/.test(l.s);
        UI.texto(l.s, x + 7, yy, perdido ? '#c02818' : hueco ? '#1c5c9c' : '#000000');
      });
      const i = lineaDe(e.c);
      if (ed && Sis.foco === v && e.foco !== 'palabra' && (UI.t - (e.t0 || 0)) % 1 < .5) UI.rect(x + 6 + (e.c > lin[i].ini ? Fuente.ancho(e.s.slice(lin[i].ini, e.c)) + 1 : 0), ty + i * L + 1, 1, 11, '#000000');
      if (UI.sobre(x + 4, y + 4, w - 21, ch - 4)) {
        UI.cursor = 'texto';
        if (UI.pulsado) { e.foco = null; e.c = columna(lin[Math.max(0, Math.min(lin.length - 1, Math.floor((UI.my - ty) / L)))], UI.mx - x - 7); e.t0 = UI.t; }
      }
    });
    // fragmento: reparar y escribir la palabra que falta
    if (frg) {
      const py = y + ch + 4, f = n;
      UI.grupo(x + 2, py - 2, w - 4, panel - 2, Noche.completo(f) ? 'Fragmento completo' : `Firma ${f.firma} · faltan: ${Noche.faltantes(f)}`);
      if (UI.boton(v.id + 'rep', x + 8, py + 14, 84, 21, 'Reparar', { off: !f.sectores.some(s => s.tipo === 'chk' && !s.ok), ayuda: 'Junta los sectores (.CHK) con la firma correcta que estén en la misma carpeta. 10 min.' })) Apps.explorador.reparar(f);
      if (pal) {
        const fx = x + 100, fw = w - 186, c = e.palabra;
        UI.campo(fx, py + 15, fw, 19);
        if (UI.sobre(fx, py + 15, fw, 19)) { UI.cursor = 'texto'; if (UI.pulsado) e.foco = 'palabra'; }
        UI.recorte(fx + 2, py + 15, fw - 4, 19, () => {
          UI.texto(c.s || (e.foco === 'palabra' ? '' : 'palabra que falta'), fx + 4, Fuente.centroY(py + 15, 19), c.s ? '#000000' : '#909090');
          if (e.foco === 'palabra' && UI.t % 1 < .5) UI.rect(fx + 4 + Fuente.ancho(c.s.slice(0, c.c)) + 1, py + 19, 1, 11, '#000000');
        });
        let probar = false;
        if (e.foco === 'palabra') for (const t of UI.teclas) { if (t.k === 'Enter') probar = true; else UI.editar(c, t.pegar ? { pegar: t.pegar.replace(/\n/g, '') } : t); }
        if (UI.boton(v.id + 'pal', x + w - 80, py + 14, 72, 21, 'Comprobar', { off: !c.s.trim(), ayuda: 'Comprueba la palabra. 2 min.' }) || (probar && c.s.trim())) {
          Juego.accion(Datos.COSTES.palabra);
          if (Noche.palabra(Juego.noche, f.id, c.s)) { Sonido.exito(); Bus.emit('palabra.ok', f); c.s = ''; c.c = 0; e.foco = null; } else { Sonido.error(); Sis.mensaje('Palabra', 'La firma del sector no coincide con esa palabra.', 'aviso'); }
        }
      }
    }
    UI.texto(UI.ayuda || (n ? ed ? (n.tipo === 'script' ? 'Script: se ejecuta con clic derecho, Ejecutar' : 'Se guarda solo') : 'Solo lectura' : 'Este archivo ya no existe: lo que escribas no se guardará'), x + 5, Fuente.centroY(y + h - 15, 14), '#606060');
  },
};
