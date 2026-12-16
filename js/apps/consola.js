/* CATODO.COM: la consola. Hace lo mismo que el explorador y el administrador de tareas,
   pero ocupa menos memoria y moverse por el disco cuesta menos tiempo. Los comandos están en js/nucleo/comandos.js */
Apps.consola = {
  titulo: 'CATODO.COM', icono: 'consola', w: 360, h: 236, minw: 240, minh: 130, redim: true,
  crear: () => ({
    cwd: Juego.noche ? 'd' : 'c', lin: [['s', 'CATODO.COM 1.0 · escribe ayuda para ver los comandos'], ['s', '']], s: '', c: 0, hist: [], h: -1, scroll: 0,
  }),
  dibujar(v, x, y, w, h) {
    const e = v.e, CI = '#7cf2ff', BG = '#06121c';
    if (!Archivos.ver(e.cwd)) e.cwd = 'c';
    const prompt = Archivos.ruta(e.cwd) + '>';
    for (const t of UI.teclas) {
      if (t.k === 'Enter') {
        const linea = e.s; e.lin.push(['p', prompt + linea]); e.s = ''; e.c = 0; e.h = -1;
        if (linea.trim()) {
          e.hist.unshift(linea); e.hist.length = Math.min(30, e.hist.length);
          const r = Comandos.ejecutar(linea, { J: Juego, set cwd(c) { e.cwd = c; }, get cwd() { return e.cwd; } });
          if (r.cls) e.lin = [];
          r.salida.forEach(s => e.lin.push(['s', s]));
          if (r.coste) { e.lin.push(['t', `(${Math.round(r.coste * 10) / 10} min)`]); Juego.accion(r.coste); }
          Sonido.tono(1200, 0, .02, .03);
        }
        e.scroll = 1e9;
      } else if (t.k === 'ArrowUp' && e.hist.length) { e.h = Math.min(e.hist.length - 1, e.h + 1); e.s = e.hist[e.h]; e.c = e.s.length; }
      else if (t.k === 'ArrowDown') { e.h = Math.max(-1, e.h - 1); e.s = e.h < 0 ? '' : e.hist[e.h]; e.c = e.s.length; }
      else { UI.editar(e, t.pegar ? { pegar: t.pegar.split('\n')[0] } : t); e.scroll = 1e9; }
    }
    if (e.lin.length > 400) e.lin.splice(0, e.lin.length - 400);
    UI.rect(x, y, w, h, BG);
    for (let i = 0; i < h; i += 3) UI.rect(x, y + i, w, 1, '#0a1824');
    const filas = e.lin.flatMap(([k, s]) => (s ? Fuente.lineas(s, w - 24) : [{ s: '' }]).map(q => [k, q.s]));
    const L = 12, vis = Math.floor((h - 22) / L), tot = filas.length * L;
    if (UI.sobre(x, y, w, h) && UI.rueda) e.scroll += UI.rueda * .5;
    e.scroll = Math.max(0, Math.min(Math.max(0, tot - vis * L), e.scroll));
    const desde = Math.floor(e.scroll / L);
    filas.slice(desde, desde + vis).forEach(([k, s], i) => UI.texto(s, x + 6, y + 4 + i * L, k === 'p' ? '#ffffff' : k === 't' ? '#4c7c8c' : CI));
    const py = y + h - 16, pw = Fuente.ancho(prompt), des = Math.max(0, pw + Fuente.ancho(e.s.slice(0, e.c)) - w + 20);
    UI.rect(x, py - 3, w, 1, '#1c3c4c');
    UI.recorte(x + 4, py - 2, w - 8, 15, () => {
      UI.texto(prompt, x + 6 - des, py, '#ffd75e'); UI.texto(e.s, x + 8 + pw - des, py, '#ffffff');
      if (Sis.foco === v && UI.t % 1 < .5) UI.rect(x + 8 + pw - des + Fuente.ancho(e.s.slice(0, e.c)) + 1, py + 7, 5, 2, CI);
    });
    if (UI.sobre(x, y, w, h)) UI.cursor = 'texto';
  },
};
