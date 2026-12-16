/* Disco virtual: carpetas y archivos del escritorio. No toca los archivos reales del PC.
   Nodo: { id, nombre, tipo: 'carpeta' | 'texto' | 'imagen' | 'app', padre, dato } */
const Archivos = (() => {
  const inicial = () => [
    { id: 'c', nombre: 'Disco (C:)', tipo: 'disco', padre: null },
    { id: 'papelera', nombre: 'Papelera', tipo: 'papelera', padre: null },
    { id: 'docs', nombre: 'Mis documentos', tipo: 'carpeta', padre: 'c' },
    { id: 'imgs', nombre: 'Mis imágenes', tipo: 'carpeta', padre: 'c' },
    { id: 'juegos', nombre: 'Juegos', tipo: 'carpeta', padre: 'c' },
    { id: 'leeme', nombre: 'Léeme.txt', tipo: 'texto', padre: 'c', dato: 'Cátodo 95\n\nHaz doble clic en los iconos para abrirlos y clic derecho para ver más opciones.\n\nEn Este equipo están todos los ajustes: el filtro CRT, el tema, el fondo y el sonido.\n\nLos botones de debajo de la pantalla también funcionan.' },
    { id: 'ideas', nombre: 'Ideas del juego.txt', tipo: 'texto', padre: 'docs', dato: 'Ideas para el juego:\n\n- ' },
    { id: 'i1', nombre: 'Colinas.bmp', tipo: 'imagen', padre: 'imgs', dato: 'colinas' },
    { id: 'i2', nombre: 'Costa.bmp', tipo: 'imagen', padre: 'imgs', dato: 'costa' },
    { id: 'i3', nombre: 'Aurora.bmp', tipo: 'imagen', padre: 'imgs', dato: 'aurora' },
    { id: 'j1', nombre: 'Desborde', tipo: 'app', padre: 'juegos', dato: 'juego' },
  ];
  let nodos = Almacen.leer('archivos', null) || inicial(), espera;
  const guardar = () => { clearTimeout(espera); espera = setTimeout(() => Almacen.guardar('archivos', nodos), 200); };
  const ver = id => nodos.find(n => n.id === id);
  const orden = { carpeta: 0, app: 1, imagen: 2, texto: 3 };
  // los nodos con oculto: true solo se ven si se pide desde el menú del explorador
  const visible = n => !n.oculto || Config.verOcultos;
  const hijos = id => nodos.filter(n => n.padre === id && visible(n)).sort((a, b) => orden[a.tipo] - orden[b.tipo] || a.nombre.localeCompare(b.nombre, 'es'));
  function libre(nombre, padre, salvo) {
    const usado = n => nodos.some(x => x.padre === padre && x.id !== salvo && x.nombre.toLowerCase() === n.toLowerCase());
    if (!usado(nombre)) return nombre;
    const m = nombre.match(/^(.*?)(\.[^.]+)?$/);
    let i = 2;
    while (usado(`${m[1]} (${i})${m[2] || ''}`)) i++;
    return `${m[1]} (${i})${m[2] || ''}`;
  }
  function crear(tipo, padre, nombre, dato = '') {
    const n = { id: 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), tipo, padre, nombre: libre(nombre, padre), dato };
    nodos.push(n); guardar();
    return n;
  }
  function borrar(id) { nodos.filter(n => n.padre === id).forEach(h => borrar(h.id)); nodos = nodos.filter(n => n.id !== id); guardar(); }
  // Para los programas: añade un nodo con id fijo, una sola vez. Si su carpeta ya no está, va a C:
  function poner(n) {
    if (ver(n.id)) return ver(n.id);
    let p = ver(n.padre);
    for (let q = p; q; q = ver(q.padre)) if (q.id === 'papelera') p = null;
    n = { dato: '', ...n, padre: p ? p.id : 'c' }; n.nombre = libre(n.nombre, n.padre);
    nodos.push(n); guardar();
    return n;
  }
  return {
    ver, hijos, crear, borrar, guardar, poner,
    renombrar(n, nombre) { nombre = nombre.trim(); if (nombre) { n.nombre = libre(nombre, n.padre, n.id); guardar(); } },
    tirar(n) { n.origen = n.padre; n.padre = 'papelera'; guardar(); },
    restaurar(n) {
      // si la carpeta de origen ya no está (o también está en la papelera), vuelve a C:
      let p = ver(n.origen);
      for (let q = p; q; q = ver(q.padre)) if (q.id === 'papelera') p = null;
      n.padre = p ? p.id : 'c'; n.nombre = libre(n.nombre, n.padre, n.id); delete n.origen; guardar();
    },
    vaciar() { hijos('papelera').forEach(n => borrar(n.id)); },
    ruta(id) { const n = ver(id); if (!n) return ''; return n.id === 'c' ? 'C:\\' : n.padre ? this.ruta(n.padre).replace(/\\?$/, '\\') + n.nombre : n.nombre; },
    icono: n => n.tipo === 'app' ? n.dato : n.tipo === 'papelera' && hijos('papelera').length ? 'papelerallena' : n.tipo,
  };
})();
