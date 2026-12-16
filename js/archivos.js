/* Disco virtual: carpetas y archivos del equipo simulado. No toca los archivos reales del PC.
   Nodo: { id, nombre, tipo, padre, dato, oculto?, tam? (KB), ...datos del juego }
   El disco C: se guarda aquí. Otros volúmenes (A:, D:) se "montan" desde fuera con su propia lista
   de nodos y su propio guardado: el explorador y la consola los ven igual que C:. */
const Archivos = (() => {
  const inicial = () => [
    { id: 'c', nombre: 'Disco (C:)', tipo: 'disco', padre: null },
    { id: 'papelera', nombre: 'Papelera', tipo: 'papelera', padre: null },
    { id: 'docs', nombre: 'Mis documentos', tipo: 'carpeta', padre: 'c' },
    { id: 'imgs', nombre: 'Mis imágenes', tipo: 'carpeta', padre: 'c' },
    { id: 'juegos', nombre: 'Juegos', tipo: 'carpeta', padre: 'c' },
    { id: 'rescate', nombre: 'Rescate', tipo: 'carpeta', padre: 'c' },
    { id: 'programas', nombre: 'Archivos de programa', tipo: 'carpeta', padre: 'c' },
    { id: 'leeme', nombre: 'Léeme.txt', tipo: 'texto', padre: 'c', tam: 2, dato: 'Catodo-95\n\nHaz doble clic en los iconos para abrirlos y clic derecho para ver más opciones.\n\nEste equipo es de segunda mano. El vendedor, un tal Marcos, dijo que a veces se enciende solo de madrugada y que no le diéramos importancia. No quiso explicar nada más.\n\nSi quieres ver qué hace por la noche, abre Sesión nocturna en el escritorio.\n\nEn Este equipo están los ajustes: el filtro CRT, el tema, el fondo y el sonido.' },
    { id: 'notas', nombre: 'notas.txt', tipo: 'texto', padre: 'docs', tam: 1, dato: 'Mis notas\n\n- ' },
    { id: 'i1', nombre: 'Colinas.bmp', tipo: 'imagen', padre: 'imgs', tam: 230, dato: 'colinas' },
    { id: 'i2', nombre: 'Costa.bmp', tipo: 'imagen', padre: 'imgs', tam: 230, dato: 'costa' },
    { id: 'i3', nombre: 'Aurora.bmp', tipo: 'imagen', padre: 'imgs', tam: 230, dato: 'aurora' },
    { id: 'j1', nombre: 'Desborde', tipo: 'app', padre: 'juegos', tam: 380, dato: 'desborde' },
  ];
  const casa = Almacen.leer('disco', null) || inicial();
  const vols = []; // { raiz, nodos, guardar }
  let espera;
  const listas = () => [casa, ...vols.map(v => v.nodos)];
  const ver = id => { for (const l of listas()) for (const n of l) if (n.id === id) return n; return undefined; };
  const listaDe = id => listas().find(l => l.some(n => n.id === id)) || casa;
  const todos = () => listas().flat();
  function guardar() {
    clearTimeout(espera); espera = setTimeout(() => Almacen.guardar('disco', casa), 200);
    vols.forEach(v => v.guardar?.());
    Bus.emit('disco');
  }
  const ORDEN = { disco: 0, carpeta: 1, app: 2 };
  const visible = n => !n.oculto || Config.verOcultos;
  const hijos = id => todos().filter(n => n.padre === id && visible(n)).sort((a, b) => (ORDEN[a.tipo] ?? 3) - (ORDEN[b.tipo] ?? 3) || a.nombre.localeCompare(b.nombre, 'es'));
  const todosHijos = id => todos().filter(n => n.padre === id);
  const esCarpeta = n => n && ['carpeta', 'disco', 'papelera'].includes(n.tipo);
  const nuevoId = () => 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  function libre(nombre, padre, salvo) {
    const usado = s => todos().some(x => x.padre === padre && x.id !== salvo && x.nombre.toLowerCase() === s.toLowerCase());
    if (!usado(nombre)) return nombre;
    const m = nombre.match(/^(.*?)(\.[^.]+)?$/);
    let i = 2;
    while (usado(`${m[1]} (${i})${m[2] || ''}`)) i++;
    return `${m[1]} (${i})${m[2] || ''}`;
  }
  // La extensión decide qué es un archivo de texto o un script
  const POR_EXT = { txt: 'texto', bat: 'script' };
  const extension = s => (s.match(/\.([^.]+)$/) || [])[1]?.toLowerCase() || '';

  function crear(tipo, padre, nombre, dato = '', extra = {}) {
    const n = { id: nuevoId(), tipo, padre, nombre: libre(nombre, padre), dato, tam: 1, ...extra };
    listaDe(padre).push(n); guardar();
    Bus.emit('archivo.creado', n);
    return n;
  }
  function quitarDe(l, id) { const i = l.findIndex(n => n.id === id); if (i >= 0) l.splice(i, 1); }
  function borrar(id) {
    todosHijos(id).forEach(h => borrar(h.id));
    const n = ver(id); if (!n) return;
    quitarDe(listaDe(id), id); guardar();
    Bus.emit('archivo.borrado', n);
  }
  // Copia un nodo (y lo que contenga) dentro de otra carpeta, aunque sea de otro volumen
  function copiar(n, padre, extra = {}) {
    const l = listaDe(padre);
    const rec = (o, p) => {
      const c = { ...JSON.parse(JSON.stringify(o)), id: nuevoId(), padre: p, ...(o === n ? extra : {}) };
      delete c.origen;
      if (o === n) c.nombre = libre(o.nombre, p);
      l.push(c);
      todosHijos(o.id).forEach(h => rec(h, c.id));
      return c;
    };
    const c = rec(n, padre); guardar();
    Bus.emit('archivo.copiado', { n, copia: c });
    return c;
  }
  function mover(n, padre) {
    if (listaDe(n.id) === listaDe(padre)) {
      n.padre = padre; n.nombre = libre(n.nombre, padre, n.id); guardar();
      Bus.emit('archivo.movido', n);
      return n;
    }
    const c = copiar(n, padre); borrar(n.id);
    Bus.emit('archivo.movido', c);
    return c;
  }
  // Para los programas: añade un nodo con id fijo, una sola vez. Si su carpeta ya no está, va a C:
  function poner(n) {
    if (ver(n.id)) return ver(n.id);
    let p = ver(n.padre);
    for (let q = p; q; q = ver(q.padre)) if (q.id === 'papelera') p = null;
    n = { dato: '', tam: 1, ...n, padre: p ? p.id : 'c' }; n.nombre = libre(n.nombre, n.padre);
    casa.push(n); guardar();
    return n;
  }
  const raiz = id => { let n = ver(id); while (n && n.padre) n = ver(n.padre); return n?.id; };
  const tamano = id => { const n = ver(id); if (!n) return 0; return esCarpeta(n) ? todosHijos(id).reduce((s, h) => s + tamano(h.id), 0) : (n.tam || 1); };

  return {
    ver, hijos, todosHijos, crear, borrar, guardar, poner, copiar, mover, raiz, tamano, esCarpeta, libre, extension, todos,
    get casa() { return casa; },
    montar(raizId, nodos, fnGuardar) { this.desmontar(raizId); vols.push({ raiz: raizId, nodos, guardar: fnGuardar }); Bus.emit('disco'); },
    desmontar(raizId) { const i = vols.findIndex(v => v.raiz === raizId); if (i >= 0) vols.splice(i, 1); Bus.emit('disco'); },
    montados: () => vols.map(v => v.raiz),
    raices: () => ['c', ...vols.map(v => v.raiz)].filter(ver).sort(),
    // ¿En qué volumen vive de verdad? (lo que va a la papelera sigue siendo de su volumen)
    volumenDe(id) { const l = listaDe(id); return l === casa ? 'c' : vols.find(v => v.nodos === l)?.raiz; },
    renombrar(n, nombre) {
      nombre = nombre.trim(); if (!nombre || nombre === n.nombre) return;
      const antes = n.nombre;
      n.nombre = libre(nombre, n.padre, n.id);
      const t = POR_EXT[extension(n.nombre)];
      if (t && !esCarpeta(n) && ['texto', 'script'].includes(n.tipo)) n.tipo = t;
      guardar(); Bus.emit('archivo.renombrado', { n, antes });
    },
    tirar(n) { n.origen = n.padre; n.padre = 'papelera'; guardar(); Bus.emit('archivo.tirado', n); },
    restaurar(n) {
      // si la carpeta de origen ya no está (o también está en la papelera), vuelve a la raíz de su volumen
      let p = ver(n.origen);
      for (let q = p; q; q = ver(q.padre)) if (q.id === 'papelera') p = null;
      const vol = this.volumenDe(n.id);
      n.padre = p ? p.id : (ver(vol) ? vol : 'c'); n.nombre = libre(n.nombre, n.padre, n.id); delete n.origen; guardar();
      Bus.emit('archivo.restaurado', n);
    },
    vaciar() { hijos('papelera').forEach(n => borrar(n.id)); Bus.emit('papelera.vaciada'); },
    ruta(id) {
      const n = ver(id); if (!n) return '';
      if (!n.padre) return n.tipo === 'disco' ? (n.letra || id.toUpperCase()) + ':\\' : n.nombre;
      return this.ruta(n.padre).replace(/\\?$/, '\\') + n.nombre;
    },
    // un acceso directo usa el icono de su programa (la lista está en js/nucleo/juego.js)
    icono: n => n.tipo === 'app' ? (typeof Juego !== 'undefined' && Juego.PROGRAMAS.find(p => p.id === n.dato)?.icono) || n.dato : n.tipo === 'papelera' && hijos('papelera').length ? 'papelerallena' : n.tipo === 'disco' ? (n.icono || 'disco') : n.tipo,
  };
})();
