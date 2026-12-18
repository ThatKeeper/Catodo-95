/* CATODO-95 · Casa: lo que dura entre noches. Programas instalados, ajustes desbloqueados,
   capítulo de la campaña, secuelas, registro de sucesos e historial.
   Se guarda con firma y una copia de la versión anterior: si un dato se estropea, se recupera de la copia. */
const Casa = (() => {
  const base = () => ({
    v: 1, creado: Date.now(), capitulo: 0, noches: 0, tiene: {}, secuelas: [], sucesos: [], hist: [], fragmentos: {}, marcas: {}, palabras: {},
  });
  const firma = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = h * 33 + s.charCodeAt(i) | 0; return h; };
  let errorGuardado = false;
  function escribir(clave, datos) {
    const previo = Almacen.leer(clave, null);
    if (previo && firma(previo.s) === previo.f) Almacen.guardar(clave + '.copia', previo);
    const s = JSON.stringify(datos), f = firma(s);
    Almacen.guardar(clave, { s, f });
    errorGuardado = Almacen.leer(clave, null)?.f !== f; // se relee: Almacen no avisa si no hay sitio
  }
  function leer(clave, sirve) {
    for (const k of [clave, clave + '.copia']) {
      const g = Almacen.leer(k, null);
      try { if (g && typeof g.s === 'string' && firma(g.s) === g.f) { const d = JSON.parse(g.s); if (sirve(d)) return d; } } catch { /* se prueba con la copia */ }
    }
    return null;
  }
  const c = { ...base(), ...(leer('casa', d => d.v === 1) || {}) };
  const tiene = id => c.tiene[id] || 0;
  return {
    get datos() { return c; },
    get capitulo() { return c.capitulo; },
    get errorGuardado() { return errorGuardado; },
    tiene,
    instalado: app => ['explorador', 'bloc', 'visor', 'sucesos', 'equipo', 'sesion', 'desborde'].includes(app) || !!tiene(app) || (app === 'ada' && !!c.marcas.ada),
    ajuste: id => !!tiene(id),
    // lo que necesita la noche para generarse
    paraNoche() {
      return {
        capitulo: c.capitulo, tiene, ram: Datos.RAM_BASE + 4 * tiene('ram'), disquete: Datos.DISQUETE + 240 * tiene('dmf'), secuelas: c.secuelas.slice(),
        // la trama «Enfrente»: RESTOS vuelve a abrirse con la cinta 04 y CINTAS aparece con la 05
        especiales: [...(c.capitulo >= 7 ? ['restos'] : []), ...(c.capitulo >= 8 ? ['cintas'] : [])],
        cintas: typeof Archivos !== 'undefined' ? Archivos.todos().filter(n => n.video && Archivos.volumenDe(n.id) === 'c').map(n => n.video) : [],
        extras: typeof Fechas !== 'undefined' ? Fechas.extrasNoche() : [],
      };
    },
    conseguir(id) { c.tiene[id] = tiene(id) + 1; },
    suceso(nivel, origen, texto, hora) {
      c.sucesos.unshift({ t: Date.now(), hora, tipo: nivel, origen, texto });
      if (c.sucesos.length > 200) c.sucesos.length = 200;
    },
    guardar() { escribir('casa', c); },
    leerNoche: () => leer('noche', d => d.v === 1 || d.nada),
    guardarNoche: N => escribir('noche', N || { nada: true }),
  };
})();
