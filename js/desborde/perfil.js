/* DESBORDE · Perfil: guardado, estadísticas, hitos y desbloqueos.
   Se guarda en el navegador con Almacen (config.js), así que "Borrar todo" también lo limpia.

   La partida se escribe después de cada acción. Antes se pasa la anterior a una copia:
   si el navegador se cierra a medias o el dato se estropea, se recupera de ahí. */
(D => {
  const base = () => ({
    v: 1, creado: Date.now(), partidas: 0, victorias: 0, mejor: 0, maxBytes: 0, sector: 0, difMax: 0, ejec: 0, cartas: 0, purgadas: 0, sobre: 0, destruidas: 0, tiempo: 0,
    patrones: {}, palabras: {}, jefes: {}, programas: {}, desafios: {}, hitos: {}, docs: {}, sucesos: [], hist: [], marcas: {}, tutorial: 0,
    ajustes: { velocidad: 1, musica: 45, efectos: 70, sacudida: true, prevision: false, avisos: true },
  });
  const firma = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = h * 33 + s.charCodeAt(i) | 0; return h; };
  const CLAVE = { perfil: 'desborde.perfil', partida: 'desborde.partida' };

  D.errorGuardado = false;
  function escribir(clave, datos) {
    const previo = Almacen.leer(clave, null);
    if (previo && firma(previo.s) === previo.f) Almacen.guardar(clave + '.copia', previo);
    const s = JSON.stringify(datos), f = firma(s);
    Almacen.guardar(clave, { s, f });
    D.errorGuardado = Almacen.leer(clave, null)?.f !== f; // se relee: Almacen no avisa si no hay sitio
  }
  function leer(clave, sirve) {
    for (const k of [clave, clave + '.copia']) {
      const g = Almacen.leer(k, null);
      try { if (g && typeof g.s === 'string' && firma(g.s) === g.f) { const d = JSON.parse(g.s); if (sirve(d)) return d; } } catch { /* se prueba con la copia */ }
    }
    return null;
  }

  const b = base(), leido = leer(CLAVE.perfil, d => d.v === 1) || {};
  D.perfil = { ...b, ...leido, ajustes: { ...b.ajustes, ...(leido.ajustes || {}) } };
  D.guardarPerfil = () => escribir(CLAVE.perfil, D.perfil);
  D.partida = leer(CLAVE.partida, d => d.nada || D.valida(d));
  if (D.partida?.nada) D.partida = null;
  D.guardarPartida = () => escribir(CLAVE.partida, D.partida || { nada: true });

  /* --- Hitos. Lo que desbloquea cada uno se busca solo: es el contenido que lleva su id en "hito" --- */
  const n = o => Object.keys(o).length;
  D.HITOS = {
    primera: { nombre: 'Primer inicio de sesión', texto: 'Termina una partida.', va: f => [f.partidas, 1] },
    jefe1: { nombre: 'Anomalía resuelta', texto: 'Vence una anomalía.', va: f => [n(f.jefes), 1] },
    palabra1: { nombre: 'Esto se puede leer', texto: 'Forma una palabra con los valores de tus cartas.', va: f => [n(f.palabras), 1] },
    sector3: { nombre: 'Sector 3', texto: 'Llega al sector 3.', va: f => [f.sector, 3] },
    fiebre: { nombre: 'Huele a quemado', texto: 'Sobrecaliéntate 3 veces.', va: f => [f.sobre, 3] },
    frio: { nombre: 'Equipo frío', texto: 'Supera una ronda con el calor a 0.', va: f => [f.marcas.frio || 0, 1] },
    purgas: { nombre: 'Espacio libre', texto: 'Purga 120 cartas.', va: f => [f.purgadas, 120] },
    patrones: { nombre: 'Reconocimiento de patrones', texto: 'Usa 12 patrones distintos.', va: f => [n(f.patrones), 12] },
    corrupto: { nombre: 'Disco en mal estado', texto: 'Ten 6 cartas corruptas a la vez.', va: f => [f.marcas.corruptas || 0, 6] },
    enorme: { nombre: 'No cabe en pantalla', texto: 'Consigue 50.000 de salida en una ejecución.', va: f => [f.mejor, 50000] },
    sector5: { nombre: 'Sector 5', texto: 'Llega al sector 5.', va: f => [f.sector, 5] },
    jefes5: { nombre: 'Técnico de soporte', texto: 'Vence 5 anomalías distintas.', va: f => [n(f.jefes), 5] },
    palabras5: { nombre: 'Vocabulario', texto: 'Encuentra 5 palabras distintas.', va: f => [n(f.palabras), 5] },
    victoria1: { nombre: 'Proceso completado', texto: 'Completa los 6 sectores.', va: f => [f.victorias, 1] },
    desafio1: { nombre: 'Condiciones especiales', texto: 'Completa un desafío.', va: f => [n(f.desafios), 1] },
    victoria3: { nombre: 'Otra vez, otra vez', texto: 'Completa los 6 sectores 3 veces.', va: f => [f.victorias, 3] },
    ada: { nombre: 'A D A', texto: 'Alguien dejó su nombre en el teclado.', secreto: true, va: f => [f.palabras.ADA ? 1 : 0, 1] },
  };
  const TABLAS = { p: 'PROGRAMAS', h: 'HARDWARE', e: 'EQUIPOS', d: 'DESAFIOS' };
  D.contenidoDe = hito => Object.entries(TABLAS).flatMap(([k, t]) => Object.keys(D[t]).filter(id => D[t][id].hito === hito).map(id => ({ k, id, nombre: D[t][id].nombre })));
  D.desbloqueado = d => !d.hito || !!D.perfil.hitos[d.hito];
  D.veto = () => Object.entries(TABLAS).flatMap(([k, t]) => Object.keys(D[t]).filter(id => !D.desbloqueado(D[t][id])).map(id => k + ':' + id));
  D.suceso = (tipo, origen, texto, t = Date.now()) => { D.perfil.sucesos.unshift({ t, tipo, origen, texto }); D.perfil.sucesos.length = Math.min(120, D.perfil.sucesos.length); };

  // Anota lo que haya cambiado y devuelve los hitos nuevos. x = resultado de D.ejecutar
  D.anotar = (P, x) => {
    const f = D.perfil;
    if (x) {
      f.ejec++; f.cartas += x.cartas.length; f.mejor = Math.max(f.mejor, x.total); f.maxBytes = Math.max(f.maxBytes, x.B);
      x.patrones.forEach(id => { f.patrones[id] = (f.patrones[id] || 0) + 1; });
      if (x.patrones.includes('palabra') && x.palabra) f.palabras[x.palabra] = (f.palabras[x.palabra] || 0) + 1;
      if (x.sobrecalor) { f.sobre++; D.suceso('aviso', 'Desborde', `Temperatura fuera de límites en el sector ${P.sector}.`); }
      if (P.fase === 'cobro' || (P.fase === 'fin' && !P.derrota)) {
        if (P.calor === 0) f.marcas.frio = 1;
        if (P.etapa === 2) (P.vencidos || []).forEach(j => { f.jefes[j] = (f.jefes[j] || 0) + 1; D.suceso('info', 'Desborde', `Anomalía resuelta: ${D.ANOMALIAS[j].nombre}.`); });
      }
    }
    f.sector = Math.max(f.sector, P.sector);
    f.marcas.corruptas = Math.max(f.marcas.corruptas || 0, Object.values(P.cartas).filter(c => c.f === 'corrupta').length);
    P.programas.forEach(p => { f.programas[p.id] = 1; });
    if (P.fase === 'fin' && !P.anotada) {
      // una victoria se anota al ganar; si después se sigue en modo infinito, no vuelve a contar
      P.anotada = true;
      f.partidas++; f.purgadas += P.stats.purgadas; f.destruidas += P.stats.destruidas; f.tiempo += P.tiempo;
      if (P.victoria) {
        f.victorias++;
        if (P.desafio) f.desafios[P.desafio] = (f.desafios[P.desafio] || 0) + 1;
        else f.difMax = Math.max(f.difMax, Math.min(P.dif + 1, D.DIFICULTADES.length - 1));
      }
      f.hist.unshift({ t: Date.now(), equipo: P.equipo, dif: P.dif, desafio: P.desafio, gana: !!P.victoria, sector: P.sector, etapa: P.etapa, mejor: P.stats.mejor, ejec: P.stats.ejec, tiempo: P.tiempo, progs: P.programas.map(p => p.id), causa: P.victoria ? null : P.etapa === 2 ? P.jefes[0] : P.tarea });
      f.hist.length = Math.min(60, f.hist.length);
      D.suceso(P.victoria ? 'info' : 'error', 'Desborde', P.victoria ? 'La sesión terminó correctamente.' : `La sesión se cerró en el sector ${P.sector}.`);
    }
    return D.revisarHitos();
  };
  D.revisarHitos = () => {
    const f = D.perfil, nuevos = Object.keys(D.HITOS).filter(id => { const [a, b] = D.HITOS[id].va(f); return !f.hitos[id] && a >= b; });
    nuevos.forEach(id => { f.hitos[id] = Date.now(); });
    return nuevos;
  };
})(Desborde);
