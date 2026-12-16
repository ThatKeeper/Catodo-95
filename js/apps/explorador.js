/* Mini explorador de archivos (sobre el disco virtual de archivos.js) */
Apps.explorador = {
  titulo: 'Explorador', icono: 'explorador', w: 352, h: 244, minw: 260, minh: 150, redim: true,
  crear: id => ({ dir: id || 'c', atras: [], sel: null, scroll: 0, nombre: null }),
  misma: (v, id) => v.e.dir === id,

  ir(v, id, guardar = true) {
    const e = v.e;
    this.confirmar(v);
    if (guardar && id !== e.dir) e.atras.push(e.dir);
    e.dir = id; e.sel = null; e.scroll = 0;
  },
  abrir(v, n) {
    if (n.tipo === 'carpeta' || n.tipo === 'disco' || n.tipo === 'papelera') {
      if (Archivos.ruta(n.id).startsWith('Papelera\\')) return Sis.mensaje('Papelera', 'Restaura la carpeta para poder abrirla.');
      this.ir(v, n.id);
    }
    else if (n.tipo === 'texto') Sis.abrir('bloc', n.id);
    else if (n.tipo === 'imagen') Sis.abrir('visor', n.id);
    else if (n.tipo === 'app') Sis.abrir(n.dato);
  },
  confirmar(v) {
    const e = v.e;
    if (!e.nombre) return;
    const n = Archivos.ver(e.nombre.id);
    if (n) Archivos.renombrar(n, e.nombre.s);
    e.nombre = null;
  },
  renombrar(v, n) { v.e.sel = n.id; v.e.nombre = { id: n.id, s: n.nombre, c: n.nombre.replace(/\.[^.]+$/, '').length }; },
  eliminar(v, n) {
    if (v.e.dir === 'papelera') Sis.mensaje('Eliminar', `¿Borrar "${n.nombre}" para siempre?`, 'aviso', [['Borrar', () => Archivos.borrar(n.id)], ['Cancelar']]);
    else { Archivos.tirar(n); Sonido.cerrar(); }
    v.e.sel = null;
  },
  nuevo(v, tipo) { this.renombrar(v, Archivos.crear(tipo, v.e.dir, tipo === 'carpeta' ? 'Nueva carpeta' : 'Nuevo texto.txt')); v.e.scroll = 1e6; },

  dibujar(v, x, y, w, h) {
    const e = v.e, T = UI.T;
    if (!Archivos.ver(e.dir) || Archivos.ruta(e.dir).startsWith('Papelera\\')) { e.dir = 'c'; e.atras = []; }
    e.atras = e.atras.filter(i => Archivos.ver(i) && !Archivos.ruta(i).startsWith('Papelera\\'));
    const dir = Archivos.ver(e.dir), hijos = Archivos.hijos(e.dir), enPap = e.dir === 'papelera';
    let sel = hijos.find(n => n.id === e.sel);
    v.titulo = dir.nombre; v.icono = dir.tipo === 'carpeta' ? 'carpeta' : dir.tipo;
    UI.ayuda = '';

    // barra de herramientas
    let bx = x + 3;
    const bt = (k, icono, ayuda, off) => { const r = UI.boton(v.id + k, bx, y + 3, 24, 22, '', { icono, ayuda, off }); bx += 25; return r; };
    if (bt('at', 'atras', 'Volver a la carpeta anterior', !e.atras.length)) this.ir(v, e.atras.pop(), false);
    if (bt('su', 'subir', 'Subir un nivel', !dir.padre)) this.ir(v, dir.padre);
    bx += 6;
    if (enPap) {
      if (bt('re', 'restaurar', 'Restaurar lo seleccionado', !sel)) { Archivos.restaurar(sel); e.sel = null; }
      if (bt('va', 'borrar', 'Vaciar la papelera', !hijos.length)) Sis.vaciarPapelera();
    } else {
      if (bt('nc', 'nuevacarpeta', 'Crear una carpeta')) this.nuevo(v, 'carpeta');
      if (bt('nt', 'nuevotexto', 'Crear un archivo de texto')) this.nuevo(v, 'texto');
      bx += 6;
      if (bt('rn', 'renombrar', 'Cambiar el nombre', !sel)) this.renombrar(v, sel);
      if (bt('bo', 'borrar', 'Enviar a la papelera', !sel)) this.eliminar(v, sel);
    }
    // ruta
    UI.campo(bx + 6, y + 4, x + w - bx - 9, 20);
    UI.icono(v.icono, bx + 9, y + 6);
    UI.texto(Fuente.recortar(Archivos.ruta(e.dir), x + w - bx - 36), bx + 29, Fuente.centroY(y + 4, 20));

    // árbol
    const cy = y + 28, ch = h - 28 - 17, aw = Math.min(118, Math.floor(w * .36));
    UI.campo(x + 2, cy, aw, ch);
    UI.recorte(x + 4, cy + 2, aw - 4, ch - 4, () => {
      const filas = [];
      const rec = (n, p) => { filas.push([n, p]); if (n.id !== 'papelera') Archivos.hijos(n.id).filter(c => c.tipo === 'carpeta').forEach(c => rec(c, p + 1)); };
      rec(Archivos.ver('c'), 0); rec(Archivos.ver('papelera'), 0);
      const tot = filas.length * 17;
      if (UI.sobre(x + 2, cy, aw, ch) && UI.rueda) e.sa = (e.sa || 0) + UI.rueda * .4;
      e.sa = Math.max(0, Math.min(Math.max(0, tot - ch + 6), e.sa || 0));
      filas.forEach(([n, p], i) => {
        const fy = cy + 3 + i * 17 - Math.round(e.sa), fx = x + 6 + p * 10, on = n.id === e.dir;
        UI.icono(n.tipo, fx, fy);
        const s = Fuente.recortar(n.nombre, x + aw - fx - 22);
        if (on) UI.rect(fx + 18, fy + 2, Fuente.ancho(s) + 4, 13, T.sel);
        UI.texto(s, fx + 20, Fuente.centroY(fy + 1, 15), on ? '#ffffff' : T.texto);
        if (UI.pulsado && UI.sobre(x + 4, fy, aw - 4, 17)) this.ir(v, n.id);
      });
    });

    // iconos
    const px = x + aw + 5, pw = w - aw - 7, CW = 72, CH = 58;
    UI.campo(px, cy, pw, ch);
    const ix = px + 2, iw = pw - 17, col = Math.max(1, Math.floor(iw / CW)), tot = Math.ceil(hijos.length / col) * CH + 6;
    if (UI.sobre(px, cy, pw, ch) && UI.rueda) e.scroll += UI.rueda * .5;
    e.scroll = UI.barraV(v.id + 'sc', px + pw - 15, cy + 2, ch - 4, tot, ch - 4, e.scroll);
    let tocado = false;
    UI.recorte(ix, cy + 2, iw, ch - 4, () => {
      hijos.forEach((n, i) => {
        const nx = ix + (i % col) * CW, ny = cy + 6 + Math.floor(i / col) * CH - Math.round(e.scroll), ed = e.nombre?.id === n.id;
        Sis.iconoConNombre(Archivos.icono(n), ed ? '' : n.nombre, nx, ny, CW, !ed && e.sel === n.id, T.texto, false);
        if (ed) {
          const c = e.nombre, a = Math.min(CW - 2, Math.max(30, Fuente.ancho(c.s) + 8)), ex = nx + ((CW - a) >> 1), desp = Math.max(0, Fuente.ancho(c.s.slice(0, c.c)) - a + 8);
          UI.rect(ex, ny + 33, a, 14, '#ffffff'); UI.marco(ex, ny + 33, a, 14, '#000000');
          UI.recorte(ex + 1, ny + 33, a - 2, 14, () => { UI.texto(c.s, ex + 3 - desp, ny + 34, '#000000'); if (UI.t % 1 < .5) UI.rect(ex + 3 - desp + Fuente.ancho(c.s.slice(0, c.c)), ny + 35, 1, 10, '#000000'); });
          if (UI.sobre(ex, ny + 33, a, 14)) { UI.cursor = 'texto'; if (UI.pulsado) tocado = true; }
        } else if (UI.sobre(nx, ny, CW, CH - 4) && (UI.pulsado || UI.derecho)) {
          tocado = true; this.confirmar(v); e.sel = n.id;
          if (UI.doble) this.abrir(v, n);
          else if (UI.derecho) Sis.abrirMenu(UI.mx, UI.my, enPap
            ? [{ t: 'Restaurar', icono: 'restaurar', negrita: true, fn: () => Archivos.restaurar(n) }, { t: 'Borrar para siempre', icono: 'borrar', fn: () => this.eliminar(v, n) }]
            : [{ t: 'Abrir', icono: 'abrir', negrita: true, fn: () => this.abrir(v, n) }, null, { t: 'Cambiar nombre', icono: 'renombrar', fn: () => this.renombrar(v, n) }, { t: 'Enviar a la papelera', icono: 'borrar', fn: () => this.eliminar(v, n) }]);
        }
      });
      if (!hijos.length) UI.parrafo(enPap ? 'La papelera está vacía.' : 'Carpeta vacía. Crea algo con los botones de arriba.', ix + 8, cy + 10, iw - 16, '#808080');
      if (!tocado && UI.sobre(ix, cy + 2, iw, ch - 4) && (UI.pulsado || UI.derecho)) {
        this.confirmar(v); e.sel = null;
        if (UI.derecho) Sis.abrirMenu(UI.mx, UI.my, enPap
          ? [{ t: 'Vaciar papelera', icono: 'borrar', off: !hijos.length, fn: Sis.vaciarPapelera }]
          : [{ t: 'Nueva carpeta', icono: 'nuevacarpeta', fn: () => this.nuevo(v, 'carpeta') }, { t: 'Nuevo texto', icono: 'nuevotexto', fn: () => this.nuevo(v, 'texto') }, null,
            { t: Config.verOcultos ? 'Esconder archivos ocultos' : 'Ver archivos ocultos', icono: 'explorador', fn: () => { Config.verOcultos = !Config.verOcultos; Config.guardar(); } }]);
      }
    });

    // teclado
    sel = hijos.find(n => n.id === e.sel);
    for (const t of UI.teclas) {
      if (e.nombre) { if (t.k === 'Enter') this.confirmar(v); else if (t.k === 'Escape') e.nombre = null; else UI.editar(e.nombre, t.pegar ? { pegar: t.pegar.replace(/\n/g, ' ') } : t); continue; }
      const i = hijos.indexOf(sel), mov = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: col, ArrowUp: -col }[t.k];
      if (mov && hijos.length) {
        const j = i < 0 ? 0 : Math.max(0, Math.min(hijos.length - 1, i + mov)), fy = Math.floor(j / col) * CH;
        sel = hijos[j]; e.sel = sel.id; e.scroll = Math.max(fy + CH - ch + 8, Math.min(e.scroll, fy));
      }
      else if (t.k === 'Enter' && sel) { this.abrir(v, sel); break; }
      else if (t.k === 'Backspace' && dir.padre) { this.ir(v, dir.padre); break; }
      else if (t.k === 'F2' && sel && !enPap) this.renombrar(v, sel);
      else if (t.k === 'Delete' && sel) { this.eliminar(v, sel); break; }
    }

    // estado
    const s = UI.ayuda || (hijos.length === 1 ? '1 elemento' : hijos.length + ' elementos');
    UI.texto(Fuente.recortar(s, w - 24), x + 5, Fuente.centroY(y + h - 16, 15));
  },
  cerrar(v) { this.confirmar(v); },
};
