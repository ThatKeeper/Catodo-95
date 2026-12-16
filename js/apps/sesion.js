/* Sesión nocturna: el monitor de la partida.
   De día: qué ha pasado en la última noche, el progreso y el botón para esperar a las 02:11.
   De noche: el objetivo, lo que falta y cuánto queda para el amanecer. No cuesta tiempo ni memoria. */
Apps.sesion = {
  titulo: 'Sesión nocturna', icono: 'sesion', w: 372, h: 276, minw: 320, minh: 230, redim: true, unica: true,
  crear: () => ({ tab: Juego.noche ? 'noche' : 'resumen', scroll: 0 }),
  dibujar(v, x, y, w, h) {
    const e = v.e, N = Juego.noche;
    const tabs = N ? [['noche', 'Esta noche'], ['ayuda', 'Cómo se juega'], ['historial', 'Historial']] : [['resumen', 'Resumen'], ['ayuda', 'Cómo se juega'], ['historial', 'Historial']];
    if (!tabs.some(t => t[0] === e.tab)) e.tab = tabs[0][0];
    e.tab = UI.pestanas(v.id, x + 4, y + 5, w - 8, h - 9, tabs, e.tab);
    UI.ayuda = '';
    this[e.tab](v, x + 12, y + 30, w - 24, h - 42, N);
  },
  // franja oscura con la hora, al estilo de las pantallas internas
  cabecera(x, y, w, t1, t2, color = '#7cf2ff') {
    UI.ctx.drawImage(Fondos.degradado(w, 34, '#0c2434', '#06121c', true, 6), x, y);
    UI.rect(x, y + 33, w, 1, '#1c3c4c');
    UI.texto(t1, x + 8, y + 5, color, { negrita: true });
    UI.texto(Fuente.recortar(t2, w - 16), x + 8, y + 19, '#a8c8d8');
  },
  epoca(i) { const l = Campana.EPOCAS.filter(e => e.desde <= i); return `Época ${l.length}: ${l.pop().nombre}`; },
  noche(v, x, y, w, h, N) {
    const cap = Noche.espec(N), f = Archivos.ver(N.frg), R = Juego.recursos(), restante = Math.floor(Noche.restante(N));
    this.cabecera(x, y, w, `${Noche.hora(N)}  ·  quedan ${Math.floor(restante / 60)} h ${String(restante % 60).padStart(2, '0')} min`, N.libre ? 'Noche libre' : `${this.epoca(N.nCap)} · noche ${N.nCap + 1} de ${Campana.CAPITULOS.length}`);
    let fy = y + 42;
    const linea = (ok, s, c) => { UI.rect(x + 2, fy + 3, 7, 7, ok ? '#30b050' : ok === null ? '#c0c8d0' : '#e0a020'); UI.parrafo(s, x + 16, fy, w - 18, c); fy += Fuente.lineas(s, w - 18).length * 12 + 4; };
    UI.texto('Objetivo', x, fy, UI.T.texto, { negrita: true }); fy += 15;
    const visto = f && Archivos.ver(f.padre)?.visto, enA = Archivos.todos().filter(n => n.tipo === 'fragmento' && n.cap === N.cap && !n.falso && Archivos.volumenDe(n.id) === 'a');
    linea(!!visto, f ? visto ? `Encontrar ${Volumen.nombreFrg(cap)}: está en ${Archivos.ruta(f.padre)}` : `Encontrar ${Volumen.nombreFrg(cap)} (firma ${N.firma}) en D:` : 'El fragmento ha desaparecido del disco.');
    const ref = enA[0] || f;
    if (ref) linea(Noche.completo(ref), Noche.completo(ref) ? 'Reparar: todos los sectores están en su sitio.' : `Reparar: faltan ${Noche.faltantes(ref)}. Junta cada .CHK con esa firma en la carpeta del fragmento y usa Reparar.`);
    if (ref && ref.integ < 100) linea(false, `Integridad ${ref.integ}%: está estropeándose. Sácalo de las carpetas dañadas.`, '#c02818');
    linea(enA.length ? Noche.completo(enA[0]) : false, enA.length ? `Copiado al disquete${Noche.completo(enA[0]) ? '' : ', pero incompleto'}.` : 'Copiarlo al disquete (A:) antes de las 06:00.');
    fy += 4;
    UI.texto('Equipo', x, fy, UI.T.texto, { negrita: true }); fy += 15;
    UI.parrafo(`Memoria ${R.ram}/${R.ramMax} MB · procesador ${R.cpu}% · ${R.temp} grados · estabilidad ${R.estab}%`, x, fy, w, '#404850'); fy += 14;
    if (N.cond.length) { UI.parrafo('Condiciones: ' + N.cond.map(c => Datos.CONDICIONES[c].nombre).join(', ') + '.', x, fy, w, '#a06010'); fy += 14; }
    const libre = Archivos.ver('a').capacidad - Archivos.tamano('a');
    UI.parrafo(`Disquete: ${libre} KB libres de ${Archivos.ver('a').capacidad}.`, x, fy, w, '#404850');
    if (UI.boton(v.id + 'apa', x + w - 128, y + h - 22, 128, 21, 'Apagar el equipo', { icono: 'apagar', ayuda: 'Termina la noche ahora. Se conserva lo que haya en el disquete.' })) Juego.apagar();
    if (UI.boton(v.id + 'exp', x, y + h - 22, 100, 21, 'Abrir D:', { icono: 'discod' })) Sis.abrir('explorador', 'd');
    if (Guia.activa && UI.boton(v.id + 'gui', x + 106, y + h - 22, 70, 21, 'Nota', { icono: 'texto', ayuda: 'Vuelve a enseñar la nota de Marcos.' })) Guia.mostrar();
    if (UI.ayuda) UI.texto(Fuente.recortar(UI.ayuda, w), x, y + h - 36, '#606060');
  },
  resumen(v, x, y, w, h) {
    const c = Casa.datos, u = c.ultimo, total = Campana.CAPITULOS.length, hecho = Math.min(c.capitulo, total);
    this.cabecera(x, y, w, u ? (u.motivo === 'azul' ? 'La última sesión terminó con un error' : 'La última sesión se cerró a las ' + u.hora) : 'El equipo se enciende solo a las 02:11', `Campaña: ${hecho} de ${total} noches${hecho >= total ? ' · noches libres' : ''}`, u?.motivo === 'azul' ? '#ff8070' : '#7cf2ff');
    let fy = y + 42;
    if (u) {
      UI.texto(u.completo ? `${u.archivo}: recuperado` : `${u.archivo}: no se recuperó entero`, x, fy, u.completo ? '#108030' : '#a06010', { negrita: true }); fy += 16;
      const l = u.items.length ? u.items : [['nada', 'El disquete estaba vacío.']];
      UI.recorte(x, fy, w, h - 84, () => l.forEach(([k, s]) => { UI.rect(x + 2, fy + 3, 6, 6, { frag: '#30b050', parcial: '#e0a020', hallazgo: '#3c8ce8', archivo: '#808890', nada: '#c0c8d0' }[k]); fy += UI.parrafo(s, x + 14, fy, w - 16, '#303840') + 2; }));
      if (u.secuela) UI.parrafo({ ram: 'Secuela: la próxima noche habrá 2 MB menos de memoria.', reloj: 'Secuela: la próxima noche el equipo arrancará media hora tarde.', icono: 'Secuela: un icono del escritorio ha quedado dañado hasta la próxima noche.' }[u.secuela], x, y + h - 52, w, '#c02818');
    } else UI.parrafo('Este equipo tiene una costumbre: cada noche, a las 02:11, se enciende solo y abre algo llamado sesión 412. Por la mañana no queda rastro.\n\nSi esperas despierto, podrás ver qué hace y salvar lo que se pueda.', x, fy, w, '#303840');
    if (UI.boton(v.id + 'esp', x + w - 148, y + h - 22, 148, 21, 'Esperar a las 02:11', { icono: 'sesion' })) Juego.empezar();
  },
  ayuda(v, x, y, w, h) {
    const t = 'Cada noche aparece un disco D: con un archivo que el equipo intenta recuperar.\n\n1. Búscalo con el Explorador o la consola. Entrar en una carpeta cuesta minutos; en las dañadas, más.\n2. Le faltan sectores: archivos FILE000x.CHK repartidos por el disco. Mira su firma en Propiedades y lleva los correctos a la carpeta del fragmento. Las copias tienen otra firma.\n3. Reparar junta los sectores. Si falta una palabra, escríbela en el Bloc de notas.\n4. Cópialo al disquete (A:). Lo que haya en el disquete al amanecer se queda en el equipo: también los instaladores y configuraciones que encuentres.\n\nCada programa abierto ocupa memoria. Las anomalías son procesos: el Visor de sucesos dice dónde trabajan y el Administrador de tareas puede finalizarlas, pero vuelven si su archivo de origen sigue en el disco. Si la estabilidad llega a 0, se acaba la noche.';
    const l = Fuente.lineas(t, w - 16), vis = h - 4;
    if (UI.sobre(x, y, w, h) && UI.rueda) v.e.scroll += UI.rueda * .4;
    v.e.scroll = UI.barraV(v.id + 'ay', x + w - 13, y, vis, l.length * 12 + 4, vis, v.e.scroll);
    UI.recorte(x, y, w - 16, vis, () => l.forEach((r, i) => UI.texto(r.s, x, y + 2 + i * 12 - Math.round(v.e.scroll), '#202830')));
  },
  historial(v, x, y, w, h) {
    const l = Casa.datos.hist;
    if (!l.length) return UI.parrafo('Todavía no ha pasado ninguna noche.', x, y + 4, w, '#606060');
    UI.texto('Fecha', x, y, '#606060'); UI.texto('Archivo', x + 80, y, '#606060'); UI.texto('Final', x + w - 70, y, '#606060');
    l.slice(0, Math.floor((h - 16) / 14)).forEach((r, i) => {
      const fy = y + 16 + i * 14, cap = Campana.CAPITULOS.concat(Campana.LIBRES).find(c => c.id === r.cap);
      UI.texto(new Date(r.t).toLocaleDateString('es'), x, fy, '#303840');
      UI.texto(Fuente.recortar(cap?.archivo || r.cap, w - 160), x + 80, fy, r.completo ? '#108030' : '#303840');
      UI.texto(r.motivo === 'azul' ? 'error' : r.hora, x + w - 70, fy, r.motivo === 'azul' ? '#c02818' : '#303840');
    });
  },
};
