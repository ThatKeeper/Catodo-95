/* Administrador de tareas: procesos, memoria, procesador y temperatura de la sesión nocturna.
   Finalizar, cambiar la prioridad y mirar la gráfica de rendimiento son jugadas: cuestan minutos. */
Apps.tareas = {
  titulo: 'Administrador de tareas', icono: 'tareas', w: 344, h: 262, minw: 300, minh: 220, redim: true, unica: true,
  crear: () => ({ tab: 'procesos', sel: null, scroll: 0, hist: [], tic: -1 }),
  dibujar(v, x, y, w, h) {
    const e = v.e, N = Juego.noche;
    UI.ayuda = '';
    // muestra de rendimiento en cada tic, aunque la ventana esté en otra pestaña
    if (N && N.tic !== e.tic) { e.tic = N.tic; const r = Juego.recursos(); e.hist.push(r.cpu); if (e.hist.length > 60) e.hist.shift(); }
    e.tab = UI.pestanas(v.id, x + 4, y + 5, w - 8, h - 9, [['procesos', 'Procesos'], ['rendimiento', 'Rendimiento']], e.tab);
    const ix = x + 10, iy = y + 28, iw = w - 20, ih = h - 40;
    if (!N) { UI.parrafo('No hay ninguna sesión abierta. Por el día el equipo apenas trabaja: vuelve a mirar a partir de las 02:11.', ix, iy + 4, iw, '#606060'); return; }
    this[e.tab](v, ix, iy, iw, ih, N);
  },
  procesos(v, x, y, w, h, N) {
    const e = v.e, T = UI.T, l = Juego.procesos(), R = Juego.recursos(), F0 = 14, lh = h - 72;
    const cols = [['Nombre', 0], ['PID', w - 168], ['CPU', w - 132], ['Memoria', w - 96], ['Prioridad', w - 52]];
    UI.campo(x, y, w, lh);
    cols.forEach(([s, cx]) => UI.texto(s, x + 4 + cx, y + 3, '#606060'));
    UI.rect(x + 2, y + 15, w - 4, 1, '#c0c8d0');
    const vis = lh - 20;
    if (UI.sobre(x, y, w, lh) && UI.rueda) e.scroll += UI.rueda * .4;
    e.scroll = UI.barraV(v.id + 'b', x + w - 15, y + 17, vis, l.length * F0 + 4, vis, e.scroll);
    UI.recorte(x + 2, y + 17, w - 18, vis, () => {
      l.forEach((p, i) => {
        const fy = y + 18 + i * F0 - Math.round(e.scroll), on = p.pid === e.sel, rara = p.tipo === 'anomalia', c = on ? '#ffffff' : rara ? '#a02010' : p.tipo === 'script' ? '#1c6c80' : '#101418';
        if (on) UI.rect(x + 2, fy, w - 20, F0, T.sel);
        UI.texto(Fuente.recortar(p.nombre, w - 178), x + 4, Fuente.centroY(fy, F0), c);
        UI.texto(String(p.pid), x + 4 + cols[1][1], Fuente.centroY(fy, F0), c);
        UI.texto(String(Math.round(p.cpu * (p.prio === 'baja' ? .5 : p.prio === 'alta' ? 1.5 : 1))).padStart(2, ' ') + '%', x + 4 + cols[2][1], Fuente.centroY(fy, F0), c);
        UI.texto(p.ram + ' MB', x + 4 + cols[3][1], Fuente.centroY(fy, F0), c);
        UI.texto({ baja: 'Baja', normal: 'Normal', alta: 'Alta' }[p.prio], x + 4 + cols[4][1], Fuente.centroY(fy, F0), c);
        if (UI.pulsado && UI.sobre(x + 2, fy, w - 20, F0)) { e.sel = p.pid; Sonido.clic(); }
      });
    });
    const p = l.find(q => q.pid === e.sel), by = y + lh + 6;
    const dato = p && (p.tipo === 'sistema' ? Datos.SISTEMA.find(s => s.nombre === p.nombre)?.texto : p.tipo === 'app' ? 'Un programa abierto por ti.' : p.tipo === 'script' ? `Script ${p.nombre}. ${p.salida?.length ? 'Última salida: ' + p.salida.join(' / ') : 'Aún no ha hecho nada.'}` : this.descripcion(p));
    UI.recorte(x, by, w, 26, () => UI.parrafo(UI.ayuda || dato || 'Selecciona un proceso.', x, by, w, '#404850'));
    const bb = y + h - 22;
    if (UI.boton(v.id + 'fin', x, bb, 104, 21, 'Finalizar', { off: !p, ayuda: 'Cierra el proceso. Si tiene un archivo de origen en el disco, puede volver. 2 min.' })) {
      const r = Juego.finalizar(p.pid);
      if (r) { Sonido.error(); Sis.mensaje('Finalizar proceso', r, 'aviso'); }
      if (p.tipo !== 'app') Juego.accion(Datos.COSTES.finalizar);
      e.sel = null;
    }
    ['baja', 'normal', 'alta'].forEach((k, i) => {
      if (UI.boton(v.id + k, x + 112 + i * 46, bb, 44, 21, { baja: 'Baja', normal: 'Normal', alta: 'Alta' }[k], { off: !p || p.tipo === 'app' || p.prio === k, fijo: p?.prio === k, ayuda: 'Prioridad: en baja actúa la mitad de las veces; en alta, el doble. 1 min.' })) {
        Noche.prioridad(N, p.pid, k); Juego.accion(Datos.COSTES.prioridad);
      }
    });
    const est = `${R.ram}/${R.ramMax} MB · CPU ${Math.min(999, R.cpu)}%`;
    UI.texto(est, x + w - Fuente.ancho(est), y - 22, R.cpu > 100 || R.ram > R.ramMax ? '#c02818' : '#606060');
  },
  // Las anomalías no tienen descripción... hasta que se rescatan las notas de diseño de E. y se sabe quién es quién
  NOMBRES: { eco: 'el que repite', hambre: 'el que se come las cartas', ciego: 'el que no deja ver', calor: 'el calor (idea de A.)', reloj: 'el que mira la hora', huesped: 'el que no puse yo' },
  descripcion(p) {
    if (Casa.datos.fragmentos.diseno !== 'completo') return 'Descripción no disponible.';
    return `Descripción: ${this.NOMBRES[p.anomalia] || 'no disponible'}. ${Datos.ANOMALIAS[p.anomalia]?.texto || ''}`;
  },
  rendimiento(v, x, y, w, h, N) {
    const e = v.e, R = Juego.recursos(), gw = w, gh = 74;
    UI.texto('Uso del procesador (un punto por tic)', x, y, '#606060');
    UI.rect(x, y + 14, gw, gh, '#06200c');
    for (let i = 1; i < 4; i++) UI.rect(x, y + 14 + i * gh / 4, gw, 1, '#0c3818');
    UI.rect(x, y + 14 + gh - Math.round(gh * Math.min(1, 100 / 140)), gw, 1, '#a02010');
    e.hist.forEach((c, i) => { const bx = x + gw - (e.hist.length - i) * 5, bh = Math.round(Math.min(1, c / 140) * gh); if (bx >= x) UI.rect(bx, y + 14 + gh - bh, 4, bh, c > 100 ? '#ff6040' : '#40ff60'); });
    const fila = (i, s, val, max, c, txt) => {
      const fy = y + 98 + i * 22;
      UI.texto(s, x, fy + 3); UI.campo(x + 86, fy, w - 160, 16); UI.rect(x + 88, fy + 2, Math.round((w - 164) * Math.min(1, val / max)), 12, c);
      UI.texto(txt, x + w - 66, fy + 3);
    };
    fila(0, 'Memoria', R.ram, R.ramMax, R.ram > R.ramMax ? '#ff9040' : '#3c8ce8', `${R.ram}/${R.ramMax} MB`);
    fila(1, 'Procesador', R.cpu, 140, R.cpu > 100 ? '#ff6040' : '#40c060', `${R.cpu}%`);
    fila(2, 'Temperatura', R.temp, Datos.TEMP_CUELGUE, R.temp >= Datos.TEMP_AVISO ? '#ff3a4a' : '#f0b020', `${R.temp} grados`);
    fila(3, 'Estabilidad', R.estab, 100, R.estab < 30 ? '#ff3a4a' : '#40c060', `${R.estab}%`);
    UI.parrafo(`Son las ${Noche.hora(N)}. Quedan ${Math.floor(Noche.restante(N))} minutos hasta el amanecer. ${R.cpu > 100 ? 'El procesador está saturado: todo tarda más.' : ''}`, x, y + h - 22, w, '#404850');
  },
};
