/* CATODO-95 · Datos: todas las tablas que definen las reglas. Sin lógica.
   Cambiar un número aquí cambia el juego; no hace falta tocar nada más. */
const Datos = {
  // Reloj de la noche, en minutos desde las 00:00
  INICIO: 2 * 60 + 11, FIN: 6 * 60, TIC: 5,
  RAM_BASE: 20, DISQUETE: 1440, ESTAB: 100, TEMP_INICIO: 38, TEMP_AVISO: 80, TEMP_CUELGUE: 90,

  /* Programas: memoria que ocupan abiertos (también minimizados) y minutos que cuesta abrirlos */
  APPS: {
    explorador: { ram: 4, min: 2, proceso: 'explorer.exe' }, bloc: { ram: 1, min: 1, proceso: 'notepad.exe' },
    visor: { ram: 2, min: 1, proceso: 'visor.exe' }, sucesos: { ram: 2, min: 1, proceso: 'eventvwr.exe' },
    tareas: { ram: 2, min: 1, proceso: 'taskman.exe' }, consola: { ram: 1, min: 1, proceso: 'catodo.com' },
    equipo: { ram: 3, min: 2, proceso: 'control.exe' }, reproductor: { ram: 3, min: 2, proceso: 'mplayer.exe' },
    navegador: { ram: 5, min: 4, proceso: 'catodonet.exe' }, desborde: { ram: 3, min: 2, proceso: 'desborde.exe' },
    ada: { ram: 1, min: 0, proceso: 'ada.exe' }, carta: { ram: 2, min: 1, proceso: 'carta.exe' },
  },

  /* Coste en minutos de cada acción del jugador. La consola es más barata para moverse */
  COSTES: {
    carpeta: 2, carpetaDanada: 4, carpetaConsola: 1, abrir: 1, renombrar: 1, tirar: 1, borrar: 1, restaurar: 1, mover: 1, crear: 1,
    reparar: 10, palabra: 2, finalizar: 2, prioridad: 1, comando: 1, scan: 3, trace: 5, buscar: 10, chkdsk: 2, ajuste: 3, hora: 3, script: 1,
    // copiar: minutos por cada KB. El disquete es lento.
    kbDisquete: 1 / 60, kbDisco: 1 / 300,
  },

  /* Procesos del sistema. critico: si se finaliza, pantalla azul. reinicia: vuelve al cabo de un tic */
  SISTEMA: [
    { nombre: 'Sistema', ram: 3, cpu: 4, critico: true, texto: 'El núcleo del sistema.' },
    { nombre: 'explorer.exe', ram: 2, cpu: 2, reinicia: true, castigo: 10, texto: 'El escritorio y la barra de tareas.' },
    { nombre: 'spool32.exe', ram: 1, cpu: 1, texto: 'Cola de impresión. No hay ninguna impresora conectada.' },
    { nombre: 'taskmon.exe', ram: 1, cpu: 1, texto: 'Vigila qué programas se abren más a menudo.' },
    { nombre: 'mprexe.exe', ram: 1, cpu: 1, texto: 'Conexiones de red. Sin él, el navegador no puede cargar páginas.', red: true },
  ],

  /* Anomalías: procesos que no deberían estar. desde = primera noche de la campaña en la que pueden salir */
  ANOMALIAS: {
    eco: { nombre: 'svch0st.exe', ram: 1, cpu: 12, desde: 1, origen: ['sistema', 'temp', 'e_datos'],
      texto: 'Copia archivos de su carpeta en las carpetas vecinas. Las copias de los sectores tienen una firma falsa.' },
    hambre: { nombre: 'mstask.exe', ram: 2, cpu: 10, desde: 2, origen: ['temp', 'e_datos', 'prog'],
      texto: 'Se come un archivo por tic. Prefiere los dañados, y a veces limpia la carpeta al hacerlo.' },
    calor: { nombre: 'therm.vxd', ram: 1, cpu: 18, desde: 3, origen: ['sistema', 'fuentes'],
      texto: 'Calienta el equipo según las ventanas abiertas. Mientras funciona, el daño no se extiende.' },
    reloj: { nombre: 'time.drv', ram: 1, cpu: 6, desde: 4, origen: ['sistema', 'prog'],
      texto: 'Adelanta o atrasa el reloj de la noche. Se corrige en Este equipo, pestaña Noche.' },
    ciego: { nombre: 'dispdib.dll', ram: 1, cpu: 9, desde: 6, origen: ['sistema', 'fuentes', 'temp'],
      texto: 'Tapa los nombres de los archivos de su carpeta. Las firmas siguen viéndose.' },
    huesped: { nombre: 'ada.exe', ram: 2, cpu: 8, desde: 99, intocable: true, origen: ['desborde'],
      texto: 'No se puede finalizar. Deja notas.' },
  },
  RESPAWN: 4, // tics que tarda una anomalía en volver si su archivo de origen sigue en el disco

  /* Condiciones de la noche: cambian las reglas solo esa noche */
  CONDICIONES: {
    tormenta: { nombre: 'Tormenta', texto: 'Puede haber cortes de luz: se cierran todas las ventanas y baja la estabilidad.' },
    ventilador: { nombre: 'Ventilador roto', texto: 'El equipo se calienta 15 grados más.' },
    sinvideo: { nombre: 'Sin controlador de vídeo', texto: 'La pantalla usa el modo básico.' },
    fragmentado: { nombre: 'Disco fragmentado', texto: 'Abrir carpetas cuesta 1 minuto más.' },
  },

  /* Lo que se puede encontrar en D: y llevarse en el disquete. Se aplica al amanecer */
  HALLAZGOS: {
    tareas: { nombre: 'setup_tareas.exe', tipo: 'instalador', tam: 420, instala: 'tareas', zona: ['prog', 'e_escritorio'], texto: 'Instala el Administrador de tareas.' },
    consola: { nombre: 'setup_catodo.exe', tipo: 'instalador', tam: 360, instala: 'consola', zona: ['prog', 'e_datos'], texto: 'Instala la consola CATODO.COM.' },
    reproductor: { nombre: 'setup_mplayer.exe', tipo: 'instalador', tam: 640, instala: 'reproductor', zona: ['prog', 'accesorios'], texto: 'Instala el Reproductor multimedia.' },
    navegador: { nombre: 'setup_catodonet.exe', tipo: 'instalador', tam: 780, instala: 'navegador', zona: ['prog', 'cache'], texto: 'Instala el navegador Cátodo Net.' },
    carta: { nombre: 'setup_carta.exe', tipo: 'instalador', tam: 260, instala: 'carta', zona: ['accesorios', 'prog'], texto: 'Instala la Carta de ajuste. Es más antigua que el propio juego.' },
    ram: { nombre: 'himem.ini', tipo: 'config', tam: 3, max: 2, zona: ['sistema', 'e_datos'], texto: 'Configura 4 MB más de memoria.' },
    dmf: { nombre: 'formato_dmf.ini', tipo: 'config', tam: 2, max: 1, zona: ['e_datos', 'accesorios'], texto: 'Formatea el disquete a 1,68 MB.' },
    overclock: { nombre: 'cpu_turbo.ini', tipo: 'config', tam: 2, max: 1, desde: 2, zona: ['sistema', 'e_datos'], texto: 'Permite subir la frecuencia del procesador.' },
    memvirtual: { nombre: 'swap.ini', tipo: 'config', tam: 2, max: 1, desde: 2, zona: ['sistema'], texto: 'Permite usar memoria virtual.' },
    seguro: { nombre: 'modo_seguro.ini', tipo: 'config', tam: 2, max: 1, desde: 3, zona: ['sistema', 'fuentes'], texto: 'Permite arrancar en modo seguro.' },
    sai: { nombre: 'sai.ini', tipo: 'config', tam: 1, max: 1, desde: 2, zona: ['e_datos', 'prog'], texto: 'Controlador del SAI: los cortes de luz no afectan al equipo.' },
    placa: { nombre: 'Placa.bmp', tipo: 'imagen', dato: 'placa', tam: 230, max: 1, zona: ['e_imgs', 'copias'], texto: 'Una foto de la placa base.' },
    lluvia: { nombre: 'Lluvia.bmp', tipo: 'imagen', dato: 'lluvia', tam: 230, max: 1, desde: 3, zona: ['ada_imgs', 'copias'], texto: 'Un fondo de escritorio.' },
  },

  /* Ajustes del Panel de control. Se desbloquean con los hallazgos de tipo config */
  AJUSTES: {
    overclock: { nombre: 'Subir la frecuencia', texto: 'Las acciones cuestan un 25% menos de tiempo, pero el equipo se calienta 15 grados más.' },
    memvirtual: { nombre: 'Memoria virtual', texto: 'Permite abrir programas aunque no quede memoria (hasta 8 MB más), pero mientras se use todo cuesta un 50% más.' },
    seguro: { nombre: 'Modo seguro', texto: 'El daño no se extiende y las anomalías se detienen, pero los scripts no funcionan y solo hay 8 MB de memoria.' },
  },
};
if (typeof module !== 'undefined') module.exports = Datos;
