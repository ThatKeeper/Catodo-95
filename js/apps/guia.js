/* La nota de Marcos: el tutorial de la primera noche.
   Marcos, el amigo de E. que te vendió el equipo, lo tuvo años sin apagarlo y sabe lo que pasa a las 02:11.
   Dejó una nota pegada en la pantalla. Cada paso tiene una condición: la nota enseña el primero que
   todavía no se ha cumplido, así que no importa en qué orden hagas las cosas. Se puede quitar.
   Estado: Casa.datos.marcas.tutorial = undefined (activo) | 'fin' (falta la nota de despedida) | 'hecho' | 'saltado' */
const Guia = (() => {
  const M = () => Casa.datos.marcas;
  const activa = () => !['hecho', 'saltado'].includes(M().tutorial) && (Casa.capitulo === 0 || M().tutorial === 'fin');
  const N = () => Juego.noche;
  const frg = () => N() && Archivos.ver(N().frg);
  const sector = () => frg()?.sectores.find(s => s.tipo === 'chk' && !s.ok);
  const enD = id => Archivos.volumenDe(id) === 'd';
  const chkBueno = () => { const s = sector(); return s && Archivos.todos().find(n => n.tipo === 'chk' && n.firma === s.firma); };
  const enDisquete = () => Archivos.todos().some(n => n.tipo === 'fragmento' && n.cap === N()?.cap && !n.falso && Noche.completo(n) && Archivos.volumenDe(n.id) === 'a');

  /* Los pasos, en orden. hecho(): ya está; texto(): lo que dice la nota mientras no esté hecho */
  const PASOS = [
    { hecho: () => !!N(), texto: () => 'Si estás leyendo esto, ya te lo has quedado.\n\nEsta noche, a las 02:11, se encenderá solo. No lo apagues. Yo me quedaba despierto a mirar.\n\nAbre Sesión nocturna (la luna del escritorio) y pulsa Esperar a las 02:11.' },
    { hecho: () => N().tut.d || Sis.ventanas.some(v => v.app === 'explorador' && enD(v.e.dir)), texto: () => `Ya está despierto. Cada noche busca un archivo. El de hoy se llama ${Volumen.nombreFrg(Noche.espec(N()))}.\n\nEstá en el disco D:, que solo existe de noche. Abre Sesión nocturna y pulsa Abrir D:.` },
    { hecho: () => Archivos.ver(frg()?.padre)?.visto, texto: () => 'Mira el reloj de abajo a la derecha: cada carpeta que abres son un par de minutos. A las 06:00 se acaba.\n\nLas cosas de E. están en Documents and Settings, en la carpeta e. Prueba en Mis documentos o en Escritorio.' },
    { hecho: () => N().tut.leido, texto: () => `Ahí está: ${frg().nombre}. Ábrelo con doble clic y verás lo que le pasa.` },
    { hecho: () => { const c = chkBueno(), p = Apps.explorador.port; return !sector() || (c && (c.padre === frg().padre || (p && p.id === c.id))); },
      texto: () => `¿Ves la línea roja? Le falta un trozo. Los trozos son archivos FILE000x.CHK, y el que necesitas tiene la firma ${sector().firma}.\n\nSuelen acabar en FOUND.000. Cuando lo encuentres: clic derecho, Propiedades, y comprueba la firma. Luego clic derecho, Cortar.` },
    { hecho: () => !sector() || chkBueno()?.padre === frg().padre, texto: () => `Bien, ese es. Ahora vuelve a la carpeta donde estaba ${frg().nombre}, haz clic derecho en un hueco vacío y elige Pegar.` },
    { hecho: () => !sector(), texto: () => `Ya están juntos. Clic derecho sobre ${frg().nombre} y Reparar. Tarda un rato.` },
    { hecho: enDisquete, texto: () => 'Arreglado. Pero si se queda en D:, al amanecer desaparece con todo lo demás.\n\nClic derecho sobre él y Enviar al disquete (A:). El disquete es lo único que se queda.' },
    { hecho: () => !N(), texto: () => 'Ya lo tienes. Si por el camino has visto un setup_tareas.exe, mételo también en el disquete: es un programa que te vendrá bien.\n\nCuando quieras: Inicio, Apagar el equipo. O espera a las 06:00.' },
  ];
  // Avisos sueltos cuando algo sale mal; se dicen una vez
  const AVISOS = [
    { id: 'eco', si: () => { const p = Apps.explorador.port, n = p && Archivos.ver(p.id); return n?.eco; }, texto: 'Cuidado: eso que has cogido es una copia. Mira la firma en Propiedades: no coincide. Las hace svch0st.exe.' },
    { id: 'rojo', si: () => Sis.ventanas.some(v => v.app === 'explorador' && Archivos.ver(v.e.dir)?.corrupta), texto: 'Las carpetas en rojo están estropeadas: lo que hay dentro se va borrando poco a poco. No dejes ahí nada que quieras.' },
    { id: 'ram', si: () => { const r = Juego.recursos(); return r && r.ram >= r.ramMax - 2; }, texto: 'Te queda poca memoria (la barra MB de abajo). Cierra las ventanas que no uses.' },
  ];
  let ultimo = null, aviso = null;
  function texto() {
    if (!activa()) return null;
    if (M().tutorial === 'fin') return { t: 'Lo has hecho mejor que yo la primera vez.\n\nLo que salvas aparece en Mis documentos, y los programas que metas en el disquete se instalan solos.\n\nCada noche buscará otra cosa. Yo nunca supe qué. A lo mejor tú sí.\n\nM.', fin: true };
    if (N() && !frg()) return { t: 'Se ha perdido. A veces pasa: algo se lo come o se estropea del todo.\n\nApaga el equipo (Inicio, Apagar el equipo). Mañana lo volverá a buscar.' };
    const i = PASOS.findIndex(p => !p.hecho());
    return i < 0 ? null : { t: PASOS[i].texto(), paso: i };
  }
  // Lo que ha dicho la nota, paso a paso: se puede volver atrás y, al terminar, se queda en una esquina del escritorio
  const historial = () => M().guiaPasos ||= {};
  const paginas = () => Object.entries(historial()).sort(([a], [b]) => (a === 'fin' ? 99 : +a) - (b === 'fin' ? 99 : +b)).map(([k, t]) => ({ k, t }));
  const archivada = () => ['hecho', 'saltado'].includes(M().tutorial);
  return {
    get aviso() { return aviso; }, get activa() { return activa(); },
    texto, paginas, archivada,
    // Cada cuadro: anota lo que ha pasado, abre la nota si cambia de paso y detecta los avisos
    actualizar() {
      if (Sis.estado !== 'escritorio') return;
      // la primera noche ha salido bien: falta la nota de despedida
      if (!N() && Casa.capitulo > 0 && M().tutorial === undefined) { M().tutorial = 'fin'; Casa.guardar(); }
      if (!activa()) return;
      const n = N();
      if (n) {
        n.tut ||= {};
        if (Sis.ventanas.some(v => v.app === 'explorador' && enD(v.e.dir))) n.tut.d = 1;
        if (Sis.ventanas.some(v => v.app === 'bloc' && v.e.id === n.frg)) n.tut.leido = 1;
        for (const a of AVISOS) if (!n.tut['a_' + a.id] && a.si()) { n.tut['a_' + a.id] = 1; aviso = a.texto; this.mostrar(true); }
      }
      const t = texto(), clave = t && (t.fin ? 'fin' : t.paso);
      // cada paso se guarda tal como se leyó, para poder volver a él
      if (t && historial()[clave] !== t.t) { historial()[clave] = t.t; Casa.guardar(); }
      if (clave !== ultimo) { ultimo = clave; aviso = null; if (t) this.mostrar(true); }
    },
    mostrar(sonar) {
      const v = Sis.abrir('guia', undefined, true);
      if (v && sonar) { v.e.brillo = 1; v.e.ver = null; Sonido.tono(1320, 0, .06, .05, 'triangle'); Sonido.tono(1760, .07, .1, .05, 'triangle'); }
    },
    terminar(como) { M().tutorial = como; Casa.guardar(); const v = Sis.ventanas.find(v => v.app === 'guia'); if (v) Sis.cerrar(v); Sonido.tono(880, 0, .05, .04, 'triangle'); },
    // la nota, ya terminada, pegada arriba a la derecha del escritorio: un clic la vuelve a abrir
    esquina() {
      if (!archivada() || !paginas().length) return false;
      const w = 38, h = 34, x = Sis.VW - w - 8, y = 8, enc = UI.sobre(x, y, w, h);
      UI.rect(x + 2, y + 3, w, h, '#00000050');
      UI.rect(x, y, w, h, enc ? '#fff8b8' : '#fff0a0'); UI.rect(x, y, w, 4, '#ece07c'); UI.rect(x + w - 7, y + h - 7, 7, 7, '#ece07c');
      UI.rect(x + (w >> 1) - 6, y - 2, 12, 4, 'rgba(220,230,240,.75)');
      for (let i = 0; i < 4; i++) UI.rect(x + 5, y + 9 + i * 5, 18 + (i * 7) % 11, 1, '#7c7c9c');
      UI.texto('M.', x + w - 15, y + h - 13, '#203060', { negrita: true });
      if (enc) UI.ayuda = 'La nota de Marcos: clic para volver a leerla';
      if (enc && UI.pulsado) { const v = Sis.abrir('guia', undefined, true); if (v) v.e.ver = paginas().length - 1; UI.pulsado = false; }
      return enc;
    },
  };
})();

// La ventana: una nota adhesiva amarilla, abajo a la izquierda. No ocupa memoria ni cuesta tiempo.
// Con < y > se vuelve a los pasos anteriores; ya terminada, se lee entera y se manda a su esquina
Apps.guia = {
  titulo: 'nota de Marcos', icono: 'texto', w: 232, h: 150, unica: true,
  crear: () => ({ brillo: 0, ver: null }),
  dibujar(v, x, y, w, h) {
    const vivo = Guia.texto(), pags = Guia.paginas();
    if (!vivo && !pags.length) { Sis.cerrar(v, true); return; }
    const e = v.e;
    if (!vivo && e.ver === null) e.ver = pags.length - 1;
    // qué página se ve: la de ahora o una anterior
    const kVivo = vivo && (vivo.fin ? 'fin' : String(vivo.paso)), iVivo = vivo ? pags.findIndex(p => p.k === kVivo) : -1;
    if (e.ver !== null && (e.ver >= pags.length || e.ver === iVivo)) e.ver = e.ver >= pags.length ? pags.length - 1 : null;
    const pasada = e.ver !== null, pag = pasada ? pags[e.ver] : null;
    const cuerpo = pasada ? pag.t : Guia.aviso ? Guia.aviso + '\n\n' + vivo.t : vivo.t, l = Fuente.lineas(cuerpo, w - 20);
    // la ventana crece con el texto y se queda pegada abajo a la izquierda si no la has movido
    const alto = Math.min(Sis.VH - UI.T.barra - 10, l.length * 12 + 64);
    if (v.h !== alto) { if (!v.movida) v.y = Sis.VH - UI.T.barra - alto - 4; v.h = alto; }
    if (!v.colocada) { v.colocada = true; v.x = 84; v.y = Sis.VH - UI.T.barra - alto - 4; }
    if (UI.abajo && UI.activo === v.id + 'mover') v.movida = true;
    UI.rect(x, y, w, h, pasada ? '#fbf0b0' : '#fff6a8');
    for (let i = y + 22; i < y + h - 30; i += 12) UI.rect(x + 4, i + 11, w - 8, 1, '#ece08c');
    UI.rect(x, y, w, 3, '#f0e070');
    if (e.brillo > 0) { UI.marco(x, y, w, h, `rgba(255,150,40,${e.brillo})`); UI.marco(x + 1, y + 1, w - 2, h - 2, `rgba(255,150,40,${e.brillo})`); e.brillo = Math.max(0, e.brillo - .02); }
    const rojas = !pasada && Guia.aviso ? Fuente.lineas(Guia.aviso, w - 20).length : 0;
    l.forEach((r, i) => UI.texto(r.s, x + 10, y + 8 + i * 12, i < rojas ? '#b03010' : pasada ? '#505878' : '#203060'));
    // abajo: volver atrás y adelante entre los pasos
    const i = pasada ? e.ver : iVivo, ultimo = vivo ? iVivo : pags.length - 1, by = y + h - 26;
    if (UI.boton(v.id + 'at', x + 8, by, 20, 21, '<', { off: i <= 0, ayuda: 'El paso anterior' })) { e.ver = Math.max(0, i - 1); Sonido.clic(); }
    if (UI.boton(v.id + 'ad', x + 30, by, 20, 21, '>', { off: i < 0 || i >= ultimo, ayuda: 'El paso siguiente' })) { e.ver = i + 1 >= ultimo && vivo ? null : i + 1; Sonido.clic(); }
    const k = pasada ? pag.k : kVivo, etiqueta = k === 'fin' ? 'despedida' : `paso ${+k + 1} de 9`;
    UI.texto(etiqueta, x + 56, Fuente.centroY(by, 21), '#a09040');
    if (!vivo) { if (UI.boton(v.id + 'esq', x + w - 92, by, 84, 21, 'A la esquina', { ayuda: 'Se queda pegada arriba a la derecha del escritorio' })) Sis.cerrar(v); }
    else if (pasada) { if (UI.boton(v.id + 'hoy', x + w - 92, by, 84, 21, 'Volver', { ayuda: 'Al paso de ahora' })) e.ver = null; }
    else if (vivo.fin) { if (UI.boton(v.id + 'ok', x + w - 92, by, 84, 21, 'Entendido', { ayuda: 'La nota se queda en una esquina del escritorio' })) Guia.terminar('hecho'); }
    else if (UI.boton(v.id + 'no', x + w - 118, by, 110, 21, 'No necesito ayuda', { ayuda: 'Quita la nota. Se queda en una esquina del escritorio por si la quieres releer.' })) Sis.mensaje('nota de Marcos', '¿Quitar la nota? Se quedará en una esquina del escritorio, por si quieres releerla.', 'info', [['Quitar', () => Guia.terminar('saltado')], ['Cancelar']]);
  },
};
