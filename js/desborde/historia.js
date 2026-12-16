/* DESBORDE · Historia: lo que el juego va dejando en el equipo (documentos, carpetas, fondos, programas).
   Cada entrada de CAPITULOS se entrega una sola vez, en orden y de una en una, cuando se cumple "si(perfil)".
   El archivo queda en el disco virtual: se puede leer, mover o borrar como cualquier otro. */
(D => {
  const n = o => Object.keys(o).length, dos = k => String(k).padStart(2, '0');
  const fecha = t => { const d = new Date(t); return `${dos(d.getDate())}/${dos(d.getMonth() + 1)}/${d.getFullYear()} ${dos(d.getHours())}:${dos(d.getMinutes())}`; };
  const dura = s => `${Math.floor(s / 60)} min ${dos(Math.floor(s % 60))} s`;
  D.fecha = fecha; D.dura = dura;

  const DE_FABRICA = [
    { id: 'd_dir', nombre: 'Datos de Desborde', tipo: 'carpeta', padre: 'juegos' },
    { id: 'd_lic', nombre: 'licencia.txt', tipo: 'texto', padre: 'd_dir', dato: 'DESBORDE 1.0\nOptimizador de procesos con cartas\n\nCopia número 1 de 1.\nRegistrada a nombre de: A.\n\nEste programa se entrega tal cual. Si el contador se desborda, no es un error: es la gracia.' },
    { id: 'd_ver', nombre: 'versiones.txt', tipo: 'texto', padre: 'd_dir', dato: 'Cambios\n\n0.3  Las cartas ya no se caen de la mesa.\n0.5  Nuevo: calor. Idea de A.\n0.6  Sonidos. Los ha elegido A. todos.\n0.8  Modo para dos jugadores.\n0.9  Quitado el modo para dos jugadores. Nadie lo usa.\n1.0  Quitado otra vez el modo para dos jugadores.\n1.0  Quitado otra vez el modo para dos jugadores.' },
    { id: 'd_oc', nombre: 'restos', tipo: 'carpeta', padre: 'c', oculto: true },
    { id: 'd_oc1', nombre: 'indice.txt', tipo: 'texto', padre: 'd_oc', oculto: true, dato: 'Si estás leyendo esto, has buscado donde no se suele buscar.\n\nAquí no hay nada todavía. Las cosas aparecen cuando el programa las recuerda, y solo recuerda mientras alguien juega.' },
  ];

  const CAPITULOS = [
    { id: 'lista', si: f => f.partidas >= 1, aviso: ['Documento recuperado', 'Ha aparecido "lista del sábado.txt" en Mis documentos.'],
      nodo: { nombre: 'lista del sábado.txt', tipo: 'texto', padre: 'docs', dato: 'leche\npilas para el ratón\ndisquetes (2 cajas)\npan de molde SIN corteza, que si no no se lo come\ntinta azul, la ha gastado toda dibujando cartas\n\nllamar al trabajo: el lunes no voy' } },
    { id: 'correo', si: f => f.sector >= 2 && f.partidas >= 1, aviso: ['Borrador encontrado', 'Hay un correo sin enviar en Mis documentos.'],
      nodo: { nombre: 'borrador sin enviar.txt', tipo: 'texto', padre: 'docs', dato: 'Para: Marcos\nAsunto: el juego\n\nAl final lo estoy haciendo. No es gran cosa: cartas con números, los juntas y el contador sube. A Ada no le gustan las matemáticas, pero le encanta cuando el número no cabe en su casilla y empuja a los demás. Dice que "se desborda".\n\nAsí que se va a llamar así.\n\nJuega ella a un lado y yo al otro. Siempre me gana. No sé cómo lo hace, porque las reglas las he puesto yo.\n\nE.' } },
    { id: 'sucesos', si: f => f.partidas >= 2, app: 'sucesos', aviso: ['Programa nuevo', 'El Visor de sucesos ya está en el escritorio y en el menú Inicio.'],
      sucesos: [['info', 'Sistema', 'El registro de sucesos se ha iniciado.'], ['aviso', 'Sistema', 'Se han encontrado 412 sesiones anteriores. No hay ningún usuario asociado.']] },
    { id: 'diseno', si: f => n(f.jefes) >= 1, aviso: ['Documento recuperado', 'Ha aparecido "notas de diseño.txt" en Datos de Desborde.'],
      nodo: { nombre: 'notas de diseño.txt', tipo: 'texto', padre: 'd_dir', dato: 'Anomalías\n\nAda dice que el juego es demasiado amable y que le faltan "malos". Le he explicado que un ordenador no tiene malos, tiene errores. Ha contestado que entonces los malos son los errores.\n\nHe puesto unos cuantos:\n- el que repite\n- el que se come las cartas\n- el que no deja ver\n\nHay uno que no he puesto yo. Aparece al final y se acuerda de lo que has jugado. Lo he buscado en el código y no lo encuentro. Como funciona, lo dejo.' } },
    { id: 'fondo1', si: f => f.sector >= 3, aviso: ['Imagen recuperada', '"Placa.bmp" está en Mis imágenes. Puedes ponerla de fondo.'],
      nodo: { nombre: 'Placa.bmp', tipo: 'imagen', padre: 'imgs', dato: 'placa' } },
    { id: 'temperatura', si: f => f.sobre >= 2, aviso: ['Documento recuperado', 'Ha aparecido "temperatura.txt" en Mis documentos.'],
      nodo: { nombre: 'temperatura.txt', tipo: 'texto', padre: 'docs', dato: 'El equipo se calienta por las noches.\n\nLo he apuntado una semana entera:\n\nlun  02:10  61 grados\nmar  02:11  63 grados\nmié  02:11  63 grados\njue  02:11  64 grados\n\nA esa hora no hay nada abierto. Lo dejo apagado y por la mañana está encendido, con el juego en la pantalla de resultados.\n\nHe cambiado el ventilador.\n\nvie  02:11  64 grados' } },
    { id: 'tema', si: f => f.sector >= 4, tema: true, aviso: ['Personalización', 'Hay un tema nuevo en Este equipo, pestaña Pantalla: Vista ámbar.'] },
    { id: 'carta', si: f => f.partidas >= 4, app: 'carta', aviso: ['Programa nuevo', 'Se ha recuperado la Carta de ajuste. Es más antigua que el propio juego.'] },
    { id: 'sesiones', si: f => f.partidas >= 5, aviso: ['Registro recuperado', 'Ha aparecido "sesiones.log" en Datos de Desborde. Incluye tus partidas.'],
      nodo: () => ({ nombre: 'sesiones.log', tipo: 'texto', padre: 'd_dir', dato: registro() }) },
    { id: 'noborrar', si: f => f.sector >= 5, oculta: true, aviso: ['Carpeta modificada', 'Ha cambiado el contenido de C:\\restos. Esa carpeta está oculta.'],
      nodo: { nombre: 'no borrar.txt', tipo: 'texto', padre: 'd_oc', oculto: true, dato: 'He comparado las sesiones de la noche con las de ella.\n\nEs su forma de jugar. Guarda los doses para el final. Nunca purga con el calor bajo. Cuando puede, coloca las cartas para que se lean igual al revés, aunque puntúe menos, porque le parece bonito.\n\nEl programa guardaba cada jugada para ajustar la dificultad. Son cuatro años de jugadas. No me di cuenta de lo que estaba guardando.\n\nAda dejó de jugar en abril.\nEl programa no.\n\nNo pienso apagar este equipo.' } },
    { id: 'victoria', si: f => f.victorias >= 1, aviso: ['Documento recuperado', 'Hay una carta para ti en Mis documentos.'],
      nodo: { nombre: 'a quien encuentre esto.txt', tipo: 'texto', padre: 'docs', dato: 'Si has llegado aquí es que has terminado una partida entera. Enhorabuena. Solo conozco a otra persona que lo hiciera.\n\nMe mudo y no puedo llevármelo. He pensado en hacer una copia, pero una copia no sería este equipo, y creo que está acostumbrado a su sitio.\n\nNo te pido que lo cuides. Solo que juegues de vez en cuando. Cuando nadie juega, los registros se van quedando en blanco.\n\nSi quieres saludar, escribe su nombre. No en el teclado: con las cartas.\n\nE.' } },
    { id: 'fondo2', si: f => n(f.palabras) >= 3, aviso: ['Imagen recuperada', '"Lluvia.bmp" está en Mis imágenes.'],
      nodo: { nombre: 'Lluvia.bmp', tipo: 'imagen', padre: 'imgs', dato: 'lluvia' } },
    { id: 'ada', si: f => !!f.palabras.ADA, app: 'ada', aviso: ['ada', 'hola. has escrito mi nombre.'],
      sucesos: [['aviso', 'Desborde', 'Se ha conectado un segundo jugador.'], ['info', 'ada', '...']] },
    { id: 'segundo', si: f => !!f.palabras.ADA && f.marcas.hablo && f.victorias >= 1, oculta: true, aviso: ['Carpeta modificada', 'Hay algo nuevo en C:\\restos.'],
      nodo: () => ({ nombre: 'versiones (2).txt', tipo: 'texto', padre: 'd_oc', oculto: true, dato: `1.1  Vuelve el modo para dos jugadores.\n\nFecha del cambio: ${fecha(Date.now())}\nAutor del cambio: A.\n\nNotas: ya no hay nadie al otro lado, pero ahora estás tú.` }) },
    { id: 'recuerdo', si: f => !!f.docs.segundo && f.victorias >= 2, aviso: ['Imagen recuperada', '"Recuerdo.bmp" está en Mis imágenes.'],
      nodo: { nombre: 'Recuerdo.bmp', tipo: 'imagen', padre: 'imgs', dato: 'recuerdo' } },
    { id: 'final', si: f => !!f.docs.recuerdo && f.marcas.companera, aviso: ['ada', 'te he dejado una cosa en el disco.'],
      nodo: () => ({ nombre: 'para ti.txt', tipo: 'texto', padre: 'c', dato: `he mirado tus partidas. son ${D.perfil.partidas}.\n\nlas primeras las jugabas con prisa. ahora te paras antes de ejecutar. yo también hacía eso.\n\ne. creía que yo estaba dentro del programa. no es así. yo no estoy. está lo que hice, en el orden en que lo hice, y cuando alguien juega se vuelve a mover.\n\ncon las tuyas pasará igual. ya hay bastantes. alguien las encontrará y le parecerá raro que el juego coloque las cartas de una manera.\n\nno es triste. es que no cabía y se ha desbordado.\n\ntu turno.\n\na.` }) },
  ];

  // Mezcla sesiones "antiguas" con las partidas reales de quien juega
  function registro() {
    const f = D.perfil, l = ['sesion  fecha             usuario   duracion', ''];
    [['001', '02/09/2003 17:30', 'ada y e.', '41 min'], ['002', '02/09/2003 18:15', 'ada y e.', '55 min'], ['...', '', '', ''], ['398', '28/03/2007 19:02', 'ada', '12 min'], ['399', '11/04/2007 02:11', '', '6 h 02 min'], ['400', '12/04/2007 02:11', '', '6 h 02 min'], ['...', '', '', ''], ['412', 'sin fecha', '', 'en curso']]
      .forEach(r => l.push(r.filter(Boolean).join('   ')));
    f.hist.slice().reverse().forEach((h, i) => l.push(`${413 + i}   ${fecha(h.t)}   tú   ${dura(h.tiempo)}`));
    l.push('', 'La sesión 412 sigue abierta.');
    return l.join('\n');
  }

  const PROGRAMAS = {
    sucesos: { nombre: 'Visor de sucesos', corto: 'Sucesos', icono: 'sucesos' },
    carta: { nombre: 'Carta de ajuste', icono: 'cartaajuste', soloMenu: true },
    ada: { nombre: 'ada', icono: 'ada' },
  };
  function instalar(id) {
    const a = PROGRAMAS[id], abrir = () => Sis.abrir(id);
    if (INSTALADOS.some(p => p.id === id)) return;
    INSTALADOS.push({ id, nombre: a.nombre, icono: a.icono, abrir });
    if (!a.soloMenu) ESCRITORIO.splice(ESCRITORIO.length - 1, 0, { nombre: a.corto || a.nombre, icono: () => a.icono, abrir }); // la papelera sigue la última
    Archivos.poner({ id: 'd_app_' + id, nombre: a.nombre, tipo: 'app', padre: 'juegos', dato: id });
  }
  const ponerTema = () => { TEMAS.ambar = { ...TEMAS.vista, nombre: 'Vista ámbar', cristal: ['#f4dcb0', '#c88c48'], sel: '#a8601c' }; };

  // Efectos que hay que repetir en cada arranque del equipo
  function aplicar(c) { if (c.app) instalar(c.app); if (c.tema) ponerTema(); }
  D.prepararEquipo = () => {
    const f = D.perfil;
    if (!f.docs.fabrica) { DE_FABRICA.forEach(q => Archivos.poner({ ...q })); f.docs.fabrica = Date.now(); D.guardarPerfil(); }
    const j = Archivos.ver('j1');
    if (j && j.nombre === 'Juego') Archivos.renombrar(j, 'Desborde'); // discos guardados antes de que existiera el juego
    CAPITULOS.forEach(c => { if (f.docs[c.id]) aplicar(c); });
  };

  const abrirNodo = q => { const a = Archivos.ver(q.id); if (!a || Archivos.ruta(a.id).startsWith('Papelera')) return; if (a.oculto) { Config.verOcultos = true; Config.guardar(); Sis.abrir('explorador', a.padre); } else Sis.abrir(a.tipo === 'imagen' ? 'visor' : 'bloc', a.id); };
  // Entrega como mucho un capítulo. Se llama al vencer anomalías y al terminar partidas
  D.avanzarHistoria = id => {
    const f = D.perfil, c = CAPITULOS.find(k => (!id || k.id === id) && !f.docs[k.id] && k.si(f));
    if (!c) return;
    f.docs[c.id] = Date.now();
    let q = typeof c.nodo === 'function' ? c.nodo() : c.nodo;
    if (q) q = Archivos.poner({ ...q, id: 'd_' + c.id });
    aplicar(c);
    (c.sucesos || []).forEach(s => D.suceso(...s));
    if (f.ajustes.avisos || c.id === 'ada') Avisos.poner({ titulo: c.aviso[0], texto: c.aviso[1], icono: c.app ? PROGRAMAS[c.app].icono : q?.tipo || 'info', fn: () => { if (c.app) Sis.abrir(c.app); else if (c.tema) Sis.abrir('equipo').e.tab = 'pantalla'; else if (q) abrirNodo(q); } });
    D.guardarPerfil();
  };
  D.progresoHistoria = () => [CAPITULOS.filter(c => D.perfil.docs[c.id]).length, CAPITULOS.length];

  /* --- Fondos de escritorio que se encuentran --- */
  const { rampa, tono, azar, ruido, fbm } = Fondos.util;
  const pl = rampa('#04180c', '#08301c', '#0c4828', '#186838', '#38a058'), co = rampa('#8c6820', '#d8b048', '#fff0a0');
  const llu = rampa('#040814', '#0a1430', '#142450', '#24407c', '#4c74b4', '#a0c8f0');
  const tar = rampa('#2c1c48', '#5c2c60', '#a04468', '#e07058', '#f8a860', '#fce0a0'), sue = rampa('#100c1c', '#1c1428', '#302038');
  Object.assign(Fondos.pintores, {
    placa(x, y) {
      const c = 24, i = Math.floor(x / c), j = Math.floor(y / c), a = azar(i, j), u = x % c, v = y % c, p = 11;
      const n1 = azar(i, j + .5) > .45, n2 = azar(i + .5, j) > .45, s1 = azar(i, j - .5) > .45, o1 = azar(i - .5, j) > .45;
      const d = Math.hypot(u - p, v - p), pista = (u === p && ((v >= p && n1) || (v <= p && s1))) || (v === p && ((u >= p && n2) || (u <= p && o1)));
      if (a > .9) { if (u > 3 && u < 20 && v > 5 && v < 18) return tono(rampa('#101418', '#202830', '#3c4850'), 1 - (v - 5) / 14, x, y); if (u > 3 && u < 20 && (v > 2 && v < 21) && u % 4 === 1) return co[1]; }
      if (d < 2.4) return d < 1.2 ? pl[0] : co[d < 1.8 ? 2 : 1];
      if (pista) return tono(pl, .92, x, y);
      return tono(pl, .28 + fbm(x / 90, y / 90) * .35, x, y);
    },
    lluvia(x, y, w, h) {
      const i = Math.floor(x / 8), v = .35 + azar(i, 3) * .9, cab = azar(i, 7) * h * 1.3, d = (cab - y) / (h * .5 * v), u = x % 8, f = Math.floor(y / 10), q = y % 10;
      const uno = azar(i, f) > .5, dib = q > 0 && q < 8 && (uno ? u === 3 || (u === 2 && q === 2) || (q === 7 && u > 1 && u < 5) : ((u === 1 || u === 5) && q > 1 && q < 7) || ((q === 1 || q === 7) && u > 1 && u < 5));
      if (dib && d > 0 && d < 1) return tono(llu, d < .06 ? 1 : .9 - d * .7, x, y);
      return tono(llu, .05 + y / h * .22, x, y);
    },
    recuerdo(x, y, w, h) {
      const X = x / h, Y = y / h, s = .74 + .03 * Math.sin(X * 4 + 1);
      const cx = .86, copa = Math.hypot((X - cx - .02) * .9, Y - .40) + (ruido(X * 22, Y * 22) - .5) * .05;
      if (copa < .17 || (Math.abs(X - cx - (Y - .6) * .05) < .014 + Math.max(0, Y - .68) * .1 && Y > .5 && Y < s + .02)) return tono(sue, .4 + (ruido(X * 30, Y * 30) - .5) * .8, x, y);
      // dos personas sentadas, una más pequeña
      for (const [px, e] of [[.52, 1], [.60, .7]]) { const dx = X - px, b = s + .008; if (Math.hypot(dx, Y - (b - .115 * e)) < .020 * e + .004 || (Math.abs(dx) < .026 * e && Y > b - .092 * e && Y < b)) return sue[0]; }
      if (Y > s) return tono(sue, .95 - (Y - s) * 4 + (ruido(X * 60, Y * 16) - .5) * .5, x, y);
      const sol = Math.hypot(X - .40, Y - .60);
      if (sol < .075) return [255, 240, 190];
      return tono(tar, Math.min(1, Y / .85 + Math.max(0, .32 - sol) * .9 + Math.max(0, fbm(X * 2.4, Y * 12) - .55)), x, y);
    },
  });
})(Desborde);
