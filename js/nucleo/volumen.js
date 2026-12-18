/* CATODO-95 · Volumen: genera con una semilla el disco D: de cada noche y el disquete A:.
   Devuelve nodos con el mismo formato que js/archivos.js, listos para montarse. Sin interfaz. */
const Volumen = (() => {
  // Azar con semilla (mulberry32). El estado vive en el objeto que se pasa: así se puede guardar
  const azar = o => { o.rng = (o.rng + 0x6D2B79F5) | 0; let t = o.rng; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const entero = (o, n) => Math.floor(azar(o) * n);
  const elegir = (o, l) => l[entero(o, l.length)];
  const barajar = (o, l) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = entero(o, i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const firma = o => Array.from({ length: 4 }, () => '0123456789ABCDEF'[entero(o, 16)]).join('');

  // Partes del texto de un fragmento: una por sector. {palabra} marca la palabra que falta
  const partes = cap => (typeof cap.texto === 'function' ? cap.texto(typeof Casa !== 'undefined' ? Casa.datos : null) : cap.texto).split('||');
  const nombreFrg = cap => cap.archivo.replace(/\.[^.]+$/, '') + '.frg';

  /* cap: entrada de Campana.CAPITULOS o LIBRES. casa: { tiene(id) -> veces conseguido, instalados } */
  function generar(semilla, cap, nCap, casa) {
    const o = { rng: semilla | 0 }, nodos = [];
    let k = 0;
    const id = () => 'd' + (++k).toString(36);
    const raiz = { id: 'd', nombre: 'SESION_412', tipo: 'disco', padre: null, letra: 'D', icono: 'discod' };
    nodos.push(raiz);
    const clave = {}; // clave de plantilla -> id de nodo
    for (const [c, nombre, padre, p] of Campana.CARPETAS) {
      if ((padre && !clave[padre]) || azar(o) >= p) continue;
      const n = { id: id(), nombre, tipo: 'carpeta', padre: padre ? clave[padre] : 'd', plantilla: c };
      nodos.push(n); clave[c] = n.id;
    }
    // carpetas especiales: las que pide la noche y las que la casa ya ha desbloqueado
    for (const z of [...cap.zona, ...(casa.especiales || [])]) if (Campana.ESPECIALES[z] && !clave[z]) {
      const [nombre, padre, extra] = Campana.ESPECIALES[z], n = { id: id(), nombre, tipo: 'carpeta', padre: padre ? clave[padre] : 'd', plantilla: z, ...extra };
      nodos.push(n); clave[z] = n.id;
    }
    const carpetas = () => nodos.filter(n => n.tipo === 'carpeta');
    const normales = () => carpetas().filter(n => !Campana.ESPECIALES[n.plantilla]);
    const enZona = zona => { const l = zona.map(z => clave[z]).filter(Boolean); return l.length ? elegir(o, l) : elegir(o, normales()).id; };
    const archivo = (padre, nombre, tipo, tam, dato, extra = {}) => {
      const n = { id: id(), nombre, tipo, padre, tam: tam || 1, dato: typeof dato === 'string' ? dato : '', integ: 100, ...(typeof dato === 'object' && dato ? { audio: dato } : {}), ...extra };
      if (tipo === 'carpeta') delete n.integ;
      nodos.push(n); return n;
    };
    // relleno
    for (const [c, l] of Object.entries(Campana.RELLENO)) {
      if (!clave[c]) continue;
      for (const [nombre, tipo, tam, dato, op] of l) {
        // con opciones: siempre está desde su capítulo (sin gastar azar, para no cambiar el resto del disco)
        if (op) { if ((op.desde || 0) <= nCap - 1 && !(op.video && casa.cintas?.includes(op.video))) archivo(clave[c], nombre, tipo, tam, dato, op.video ? { video: op.video } : {}); continue; }
        if (azar(o) < .25 && tipo !== 'carpeta') continue;
        const n = archivo(clave[c], nombre, tipo, tam, dato);
        if (nombre === 'recetas') Campana.RECETAS.forEach(r => archivo(n.id, r[0], r[1], r[2], r[3]));
      }
    }
    // lo que pone la casa por fechas especiales: [zona, nombre, tipo, tam, dato]
    for (const [z, nombre, tipo, tam, dato] of casa.extras || []) archivo(clave[z] || elegir(o, normales()).id, nombre, tipo, tam, dato);
    // el fragmento de la noche y sus sectores perdidos
    const trozos = partes(cap), nChk = trozos.length - 1;
    const sectores = Array.from({ length: nChk }, () => ({ tipo: 'chk', firma: firma(o), ok: false }));
    if (cap.palabra) sectores.push({ tipo: 'palabra', ok: false });
    const frg = archivo(enZona(cap.zona), nombreFrg(cap), 'fragmento', cap.tam, '', { cap: cap.id, firma: firma(o), sectores });
    let n = 0;
    for (const s of sectores.filter(s => s.tipo === 'chk')) {
      const donde = clave.found && azar(o) < .4 ? clave.found : elegir(o, normales().filter(c => c.id !== frg.padre)).id;
      archivo(donde, `FILE${String(++n).padStart(4, '0')}.CHK`, 'chk', 32 + entero(o, 33), '', { firma: s.firma });
    }
    if (cap.palabra) { const [z, nombre, tipo, tam, dato] = cap.palabra.pista; archivo(clave[z] || elegir(o, normales()).id, nombre, tipo, tam, dato); }
    // hallazgos: lo garantizado que aún no se tiene y uno o dos más al azar
    const hall = [];
    for (const h of cap.garantizado || []) if (!casa.tiene(h)) hall.push(h);
    for (const [h, d] of Object.entries(Datos.HALLAZGOS)) if (d.instala && !casa.tiene(h) && !hall.includes(h) && Campana.CAPITULOS.slice(0, nCap).some(c => (c.garantizado || []).includes(h))) hall.push(h);
    const posibles = barajar(o, Object.entries(Datos.HALLAZGOS).filter(([h, d]) => !d.instala && !hall.includes(h) && (d.desde || 1) <= nCap + 1 && casa.tiene(h) < (d.max || 1)).map(([h]) => h));
    hall.push(...posibles.slice(0, 1 + entero(o, 2)));
    for (const h of hall) { const d = Datos.HALLAZGOS[h]; archivo(enZona(d.zona), d.nombre, d.tipo, d.tam, d.dato || '', { hallazgo: h }); }
    // anomalías: su archivo de origen. El proceso lo crea la noche
    let lista = cap.anomalias ? cap.anomalias.slice() : barajar(o, Object.keys(Datos.ANOMALIAS).filter(a => Datos.ANOMALIAS[a].desde <= 6));
    lista = barajar(o, lista).slice(0, cap.nAnomalias || (cap.anomalias ? lista.length : 2 + entero(o, 2)));
    if (cap.huesped) lista.push('huesped');
    const origenes = lista.map(a => { const d = Datos.ANOMALIAS[a]; return { anomalia: a, nodo: archivo(enZona(d.origen), d.nombre, 'exe', 40 + entero(o, 80), '', { anomalia: a }).id }; });
    // daño inicial, lejos del fragmento
    const lejos = normales().filter(c => c.id !== frg.padre && c.id !== nodos.find(x => x.id === frg.padre)?.padre);
    barajar(o, lejos).slice(0, cap.corrupcion || 1).forEach(c => { c.corrupta = true; });
    return { nodos, frg: frg.id, origenes, hallazgos: hall, rng: o.rng, sig: k };
  }
  const disquete = capacidad => [{ id: 'a', nombre: 'Disquete', tipo: 'disco', padre: null, letra: 'A', icono: 'disquete', capacidad }];
  return { generar, disquete, azar, entero, elegir, barajar, firma, partes, nombreFrg };
})();
if (typeof module !== 'undefined') module.exports = Volumen;
