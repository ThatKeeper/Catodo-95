/* CATODO-95 · Juego: une las reglas (noche.js) con el escritorio.
   - Empieza, guarda, reanuda y cierra las noches.
   - Cobra el tiempo de cada acción del jugador (Juego.accion) y enseña lo que pasa en cada tic.
   - Decide qué programas hay en el escritorio y en el menú Inicio según lo instalado.
   Las aplicaciones solo hablan con Juego; nunca cambian N directamente salvo a través de Noche. */
const Juego = (() => {
  let N = null, restaurando = false, espera;

  /* --- Programas del equipo: dónde aparecen y si están instalados --- */
  const PROGRAMAS = [
    { id: 'equipo', nombre: 'Este equipo', icono: 'equipo', escritorio: true },
    { id: 'explorador', nombre: 'Explorador', icono: 'explorador', escritorio: true, arg: 'c' },
    { id: 'sesion', nombre: 'Sesión nocturna', icono: 'sesion', escritorio: true },
    { id: 'tareas', nombre: 'Administrador de tareas', corto: 'Tareas', icono: 'tareas', escritorio: true },
    { id: 'consola', nombre: 'CATODO.COM', icono: 'consola', escritorio: true },
    { id: 'sucesos', nombre: 'Visor de sucesos', corto: 'Sucesos', icono: 'sucesos', escritorio: true },
    { id: 'reproductor', nombre: 'Reproductor multimedia', corto: 'Reproductor', icono: 'reproductor', escritorio: true },
    { id: 'navegador', nombre: 'Cátodo Net', icono: 'navegador', escritorio: true },
    { id: 'bloc', nombre: 'Bloc de notas', icono: 'texto' },
    { id: 'desborde', nombre: 'Desborde', icono: 'juego' },
    { id: 'ada', nombre: 'ada', icono: 'ada', escritorio: true },
    { id: 'carta', nombre: 'Carta de ajuste', icono: 'cartaajuste' },
  ];
  function refrescar() {
    if (Casa.tiene('placa')) Fondos.nombres.placa = 'Placa';
    if (Casa.tiene('lluvia')) Fondos.nombres.lluvia = 'Lluvia';
    if (Casa.tiene('recuerdo')) Fondos.nombres.recuerdo = 'Recuerdo';
    const esc = PROGRAMAS.filter(p => p.escritorio && Casa.instalado(p.id)).map(p => ({ nombre: p.corto || p.nombre, icono: () => p.icono, abrir: () => Sis.abrir(p.id, p.arg), app: p.id }));
    esc.push({ nombre: 'Papelera', icono: () => Archivos.icono(Archivos.ver('papelera')), abrir: () => Sis.abrir('explorador', 'papelera'), papelera: true });
    ESCRITORIO.length = 0; ESCRITORIO.push(...esc);
    INSTALADOS.length = 0;
    INSTALADOS.push(...PROGRAMAS.filter(p => !['equipo', 'explorador'].includes(p.id) && Casa.instalado(p.id)).map(p => ({ id: p.id, nombre: p.nombre, icono: p.icono, abrir: () => Sis.abrir(p.id, p.arg) })));
    for (const p of PROGRAMAS) if (Casa.instalado(p.id) && !['equipo', 'explorador', 'sesion'].includes(p.id) && !Archivos.todos().some(n => n.tipo === 'app' && n.dato === p.id))
      Archivos.poner({ id: 'app_' + p.id, nombre: p.nombre, tipo: 'app', padre: p.id === 'desborde' || p.id === 'carta' ? 'juegos' : 'programas', dato: p.id, tam: 200 });
  }

  /* --- Contexto para las reglas: los programas abiertos ocupan memoria --- */
  const ventanasJuego = () => Sis.ventanas.filter(v => !v.modal && Datos.APPS[v.app]);
  const ctx = () => ({ apps: ventanasJuego().map(v => ({ app: v.app, ram: Datos.APPS[v.app].ram })) });
  const procesos = () => {
    if (!N) return [];
    const apps = ventanasJuego().map(v => ({ pid: 1000 + +v.id.slice(1) * 4, nombre: Datos.APPS[v.app].proceso, ram: Datos.APPS[v.app].ram, cpu: 3, tipo: 'app', prio: 'normal', vivo: true, ventana: v }));
    return Noche.vivos(N).concat(apps);
  };

  /* --- Guardado --- */
  function guardar() {
    if (!N) return;
    clearTimeout(espera);
    espera = setTimeout(() => {
      if (!N) return;
      N.ventanas = Sis.ventanas.filter(v => !v.modal && Datos.APPS[v.app]).map(v => ({ app: v.app, arg: v.arg, x: v.x, y: v.y, w: v.w, h: v.h, min: !!v.min }));
      Casa.guardarNoche(N);
    }, 150);
  }
  function montar() {
    Archivos.montar('d', N.nodos, guardar);
    Archivos.montar('a', N.disquete, guardar);
    UI.temaForzado = N.cond.includes('sinvideo') ? 'clasico' : null;
  }

  /* --- Lo que devuelve la noche, en pantalla --- */
  function mostrar(S) {
    for (const s of S) {
      const [k, a, b, c] = s;
      Bus.emit('noche.suceso', s); // el cuarto y el personaje también lo notan (ambiente.js, voz.js)
      if (k === 'suceso') Casa.suceso(a, b, c, Noche.hora(N));
      else if (k === 'aviso') Avisos.poner({ titulo: a, texto: b, icono: 'aviso' });
      else if (k === 'tic') { Sonido.tic?.(); Sis.parpadeo?.(.08); }
      else if (k === 'sonido') Sonido.anomalia?.();
      else if (k === 'nota') { const v = Sis.abrir('bloc', a, true); if (v) Sonido.aviso(); }
      else if (k === 'explorer') cerrarVentanas(v => v.app === 'explorador');
      else if (k === 'script') {
        const p = N.procs.find(q => q.pid === a && q.vivo);
        if (p) p.salida = Comandos.tic(p, Juego).slice(-3);
      }
      else if (k === 'cuelgue') {
        cerrarVentanas(() => true); Sis.parpadeo?.(.6); Sonido.aviso();
        Sis.mensaje('Error grave', 'El sistema ha dejado de responder por el calor y se ha cerrado todo. Ha bajado la estabilidad.', 'aviso');
      }
      else if (k === 'corte') { cerrarVentanas(() => true); Sis.corte?.(); }
      else if (k === 'azul') { Sis.pantallaAzul?.(() => amanecer('azul')); }
      else if (k === 'amanecer') setTimeout(() => amanecer('amanecer'));
    }
    Casa.guardar();
  }
  const cerrarVentanas = f => Sis.ventanas.filter(v => !v.modal && Datos.APPS[v.app] && f(v)).forEach(v => Sis.cerrar(v, true));

  /* --- Empezar y reanudar --- */
  function empezar() {
    if (N) return;
    const casa = Casa.paraNoche(), semilla = (Date.now() ^ (Math.random() * 1e9)) | 0;
    N = Noche.nueva(Math.abs(semilla), casa);
    Casa.datos.secuelas = [];
    montar(); Casa.guardarNoche(N); Casa.guardar();
    const cap = Noche.espec(N);
    Sis.arrancarNoche([
      'Catodo BIOS v1.0', '', 'Arranque programado: 02:11', `Memoria: ${N.ramMax * 1024} KB OK`, 'Unidad A: disquete de ' + (casa.disquete / 1000).toFixed(2).replace('.', ',') + ' MB',
      'Unidad D: SESION_412 ...... montada', ...N.cond.map(c => 'Aviso: ' + Datos.CONDICIONES[c].nombre.toLowerCase()), 'Iniciando sesión 412...',
    ], () => {
      Casa.suceso('aviso', 'Sesión 412', 'La sesión se ha abierto sola a las ' + Noche.hora(N) + '.', Noche.hora(N));
      Avisos.poner({ titulo: 'Sesión 412', texto: `${cap.aviso} Firma: ${N.firma}.`, icono: 'sesion', fn: () => Sis.abrir('sesion') });
      N.cond.forEach(c => Avisos.poner({ titulo: Datos.CONDICIONES[c].nombre, texto: Datos.CONDICIONES[c].texto, icono: 'aviso' }));
      if (Casa.capitulo === 0 && !Casa.datos.noches && !Guia.activa) Avisos.poner({ titulo: 'Cómo se juega', texto: 'Cada acción gasta minutos. Busca el archivo en D:, junta sus sectores (.CHK con la misma firma) en su carpeta, repáralo y cópialo al disquete A: antes de las 06:00.', icono: 'info', fn: () => Sis.abrir('sesion') });
    });
  }
  // Al cargar la página: si había una noche a medias, se vuelve a ella tal cual
  function iniciar() {
    const g = Casa.leerNoche();
    refrescar();
    if (!g || g.nada) return false;
    N = g; montar();
    Sis.arrancarNoche(['Catodo BIOS v1.0', '', 'Recuperando la sesión 412...', `Son las ${Noche.hora(N)}.`], () => {
      restaurando = true;
      for (const w of N.ventanas || []) { const v = Sis.abrir(w.app, w.arg); if (v) Object.assign(v, { x: w.x, y: w.y, w: w.w, h: w.h, min: w.min }); }
      restaurando = false;
    });
    return true;
  }

  /* --- Fin de la noche: lo que hay en el disquete pasa a la casa --- */
  function amanecer(motivo) {
    if (!N || N.cerrada) return;
    N.cerrada = true;
    const cap = Noche.espec(N), res = { motivo, hora: Noche.hora(N), cap: cap.id, archivo: cap.archivo, items: [], completo: false, parcial: false, secuela: null, capitulo: Casa.capitulo };
    const planos = id => Archivos.todosHijos(id).flatMap(n => Archivos.esCarpeta(n) ? planos(n.id) : [n]);
    for (const n of planos('a')) {
      if (n.tipo === 'fragmento') {
        if (n.falso || n.cap !== N.cap) { res.items.push(['nada', `${n.nombre}: era una copia vacía.`]); continue; }
        const comp = Noche.completo(n), texto = Noche.textoFragmento(cap, n), donde = Archivos.ver(cap.destino) ? cap.destino : 'rescate';
        const d = cap.imagen
          ? Archivos.crear('imagen', donde, comp ? cap.archivo : cap.archivo.replace(/\.(\w+)$/, ' (incompleto).$1'), cap.imagen, { tam: n.tam, ...(comp ? {} : { integ: 45 }) })
          : Archivos.crear('texto', donde, comp ? cap.archivo : cap.archivo.replace(/\.(\w+)$/, ' (incompleto).$1'), texto, { tam: n.tam });
        if (comp && cap.imagen) Casa.conseguir(cap.imagen);
        res.items.push([comp ? 'frag' : 'parcial', `${d.nombre} ${comp ? 'recuperado' : 'recuperado a medias'}`]);
        if (comp) res.completo = true; else res.parcial = true;
      } else if (n.hallazgo) {
        const h = Datos.HALLAZGOS[n.hallazgo];
        if (h.instala && Casa.tiene(n.hallazgo)) { res.items.push(['nada', `${n.nombre}: ya estaba instalado.`]); continue; }
        Casa.conseguir(n.hallazgo);
        if (h.tipo === 'imagen') Archivos.crear('imagen', 'imgs', n.nombre, h.dato, { tam: n.tam });
        res.items.push(['hallazgo', `${n.nombre}: ${h.texto}`]);
      } else {
        Archivos.copiar(n, 'rescate', { eco: undefined, integ: undefined });
        res.items.push(['archivo', `${n.nombre} copiado a C:\\Rescate`]);
      }
    }
    if (res.completo) {
      Casa.datos.fragmentos[cap.id] = 'completo';
      if (!N.libre) Casa.datos.capitulo++;
      if (cap.cierre) setTimeout(() => Avisos.poner({ titulo: cap.cierre[0], texto: cap.cierre[1], icono: 'ada' }), 3500);
      if (cap.final) { Archivos.crear('texto', cap.final.destino, cap.final.archivo, cap.final.texto, { tam: 2 }); res.items.push(['frag', `Ha aparecido "${cap.final.archivo}" en Mis documentos.`]); }
    } else if (res.parcial) Casa.datos.fragmentos[cap.id] ||= 'parcial';
    if (motivo === 'azul') {
      res.secuela = ['ram', 'reloj', 'icono'][Math.floor(Math.random() * 3)];
      Casa.datos.secuelas = [res.secuela];
    }
    Casa.datos.noches++;
    Casa.datos.hist.unshift({ t: Date.now(), cap: cap.id, motivo, hora: res.hora, completo: res.completo, items: res.items.length, estab: Math.round(N.estab) });
    Casa.suceso(motivo === 'azul' ? 'error' : 'info', 'Sesión 412', motivo === 'azul' ? 'La sesión terminó con un error grave.' : motivo === 'apagado' ? 'El equipo se apagó antes del amanecer.' : 'Ha amanecido. La sesión se ha cerrado.', res.hora);
    Casa.datos.ultimo = res;
    cerrarVentanas(() => true); Avisos.vaciar();
    Archivos.desmontar('d'); Archivos.desmontar('a');
    N = null; UI.temaForzado = null;
    Casa.guardarNoche(null); Casa.guardar(); Archivos.guardar();
    refrescar();
    Sis.amanecer?.(() => Sis.abrir('sesion'));
  }

  /* --- Acciones del jugador --- */
  function accion(minutos) {
    if (!N || N.fin || restaurando) return;
    mostrar(Noche.gastar(N, minutos, ctx()));
    guardar();
  }
  const enNoche = n => N && n && ['d', 'a'].includes(Archivos.volumenDe(n.id));
  function explorar(n, consola) {
    if (!N || !n || Archivos.volumenDe(n.id) !== 'd') return 0;
    const C = Datos.COSTES;
    let m = consola ? (n.visto ? 0 : C.carpetaConsola) : (n.visto ? 1 : C.carpeta);
    if (n.corrupta) m += C.carpetaDanada - C.carpeta;
    if (N.cond.includes('fragmentado')) m += 1;
    n.visto = true;
    return m;
  }
  const bloqueada = n => !!(n && n.clave && !n.abierta);
  function desbloquear(n, clave) {
    if (!n?.clave) return true;
    if (clave.trim().toLowerCase() !== n.clave) return false;
    n.abierta = true; Archivos.guardar(); Casa.suceso('info', 'Sistema', `Se ha abierto ${Archivos.ruta(n.id)}`, N && Noche.hora(N));
    return true;
  }
  function trasladar(n, d, mover) {
    for (let q = d; q; q = Archivos.ver(q.padre)) if (q.id === n.id) return 'No se puede copiar una carpeta dentro de sí misma.';
    if (bloqueada(d)) return 'La carpeta de destino está protegida.';
    const desde = Archivos.volumenDe(n.id), hacia = Archivos.volumenDe(d.id);
    if (N) {
      if (desde !== 'c' && hacia === 'c') return 'C: está protegido contra escritura mientras la sesión 412 está abierta. Usa el disquete (A:).';
      if (n.tipo === 'exe' && hacia === 'a' && N.procs.some(p => p.vivo && p.origen === n.id)) return 'El archivo está en uso: su proceso sigue funcionando.';
      if (hacia === 'a' && !(mover && desde === 'a')) {
        const libre = Archivos.ver('a').capacidad - Archivos.tamano('a'), t = Archivos.tamano(n.id);
        if (t > libre) return `No cabe en el disquete: ocupa ${t} KB y quedan ${libre} KB libres.`;
      }
    }
    if (mover && n.padre === d.id) return 'Ya está en esa carpeta.';
    return mover ? Archivos.mover(n, d.id) : Archivos.copiar(n, d.id);
  }
  function costeTraslado(n, d, mover) {
    if (!N) return 0;
    const desde = Archivos.volumenDe(n.id), hacia = Archivos.volumenDe(d.id), C = Datos.COSTES;
    if (mover && desde === hacia) return C.mover;
    const kb = Archivos.tamano(n.id);
    return Math.max(1, Math.ceil(kb * (desde === 'a' || hacia === 'a' ? C.kbDisquete : C.kbDisco)));
  }
  function tirar(n) {
    Archivos.tirar(n);
    if (!N || Archivos.volumenDe(n.id) !== 'd') return;
    if (n.tipo === 'sistema') { N.estab -= 5; Casa.suceso('error', 'Sistema', `Falta un archivo del sistema: ${n.nombre}`, Noche.hora(N)); }
    if (n.tipo === 'exe' && n.anomalia) Casa.suceso('info', 'Papelera', `${n.nombre} está en la papelera. Su proceso no podrá volver a cargarse.`, Noche.hora(N));
    if (N.estab <= 0) mostrar([['azul']]);
  }
  function finalizar(pid) {
    const p = procesos().find(q => q.pid === pid);
    if (!p) return 'El proceso ya no existe.';
    if (p.tipo === 'app') { Sis.cerrar(p.ventana); return null; }
    const r = Noche.finalizar(N, pid);
    mostrar(r.S); guardar();
    return r.error || null;
  }
  function lanzar(n) {
    if (!N) return 'Los scripts solo se ejecutan durante la sesión nocturna.';
    if (N.procs.some(p => p.vivo && p.nodo === n.id)) return 'Ese script ya se está ejecutando.';
    const no = Noche.cabe(N, ctx(), 1); if (no) return no;
    Noche.lanzarScript(N, n); guardar();
    return null;
  }
  // Texto que se ve al abrir un archivo: lo dañado se ve dañado
  function leer(n) {
    if (n.tipo === 'fragmento') { const cap = (Campana.CAPITULOS.concat(Campana.LIBRES)).find(c => c.id === n.cap); return cap ? Noche.textoFragmento(cap, n) : ''; }
    if (n.tipo === 'chk') return `Sector recuperado por CHKDSK\nfirma ${n.firma}\n\n${'░'.repeat(40)}`;
    if (n.tipo === 'video') return 'RIFF░░░░AVI LIST░░░░hdrlavih\nEs un vídeo. Ábrelo con el Reproductor multimedia.';
    if (['sistema', 'exe', 'temporal', 'instalador'].includes(n.tipo)) return 'MZ' + '░'.repeat(24) + '\nEste programa no puede leerse como texto.';
    if (n.tipo === 'config') return `[${n.nombre}]\n${Datos.HALLAZGOS[n.hallazgo]?.texto || ''}`;
    return Noche.estropear(n.dato || '', n.integ ?? 100, n.id);
  }
  // Lo que tapa "el que no deja ver": el nombre se sustituye por ░ (la extensión se queda)
  const nombre = n => n?.ciego ? n.nombre.replace(/[^.](?=[^.]*\.|[^.]*$)/g, '░') : n?.nombre;
  function apagar() {
    if (!N) return;
    Sis.mensaje('Apagar el equipo', `Son las ${Noche.hora(N)}. Si apagas ahora, se conservará lo que hayas copiado al disquete. ¿Apagar?`, 'aviso',
      [['Apagar', () => { N.fin = 'apagado'; amanecer('apagado'); }], ['Cancelar']]);
  }
  function ajustar(clave, valor) {
    if (!N) return;
    if (clave === 'seguro') cerrarVentanas(v => v.app !== 'equipo');
    N.ajustes[clave] = valor;
    accion(Datos.COSTES.ajuste);
  }
  function sincronizar() { if (!N) return; N.desfase = 0; accion(Datos.COSTES.hora); }
  function atrasar() { if (!N || (N.atrasos || 0) >= 2) return; N.atrasos = (N.atrasos || 0) + 1; N.desfase -= 15; N.estab -= 10; Casa.suceso('aviso', 'Sistema', 'La hora del sistema se ha cambiado a mano.', Noche.hora(N)); accion(Datos.COSTES.hora); }

  // Filtro de Sis.abrir: en una noche, abrir un programa ocupa memoria y cuesta minutos
  function puedeAbrir(id) {
    if (!N || restaurando || !Datos.APPS[id]) return null;
    const no = Noche.cabe(N, ctx(), Datos.APPS[id].ram);
    if (no) return no;
    setTimeout(() => accion(Datos.APPS[id].min));
    return null;
  }

  return {
    get noche() { return N; }, get activa() { return !!N && !N.fin; }, get restaurando() { return restaurando; },
    PROGRAMAS, nombre, refrescar, empezar, iniciar, amanecer, apagar, accion, explorar, bloqueada, desbloquear, trasladar, costeTraslado, tirar,
    finalizar, lanzar, leer, procesos, ctx, ajustar, sincronizar, atrasar, puedeAbrir, guardar, enNoche, mostrar,
    recursos: () => N && Noche.recursos(N, ctx()),
  };
})();
