/* CATODO-95 · Campaña: el contenido narrativo y la forma del disco D: de cada noche.
   Todo el texto del juego que cuenta la historia está aquí, para poder revisarlo sin tocar las reglas.
   Textos: solo caracteres que existan en js/fuente.js. */
const Campana = {
  /* --- Estructura del volumen D: ---
     [clave, nombre, clave del padre, probabilidad, opciones]. Las de probabilidad 1 están siempre. */
  CARPETAS: [
    ['windows', 'WINDOWS', null, 1], ['sistema', 'SYSTEM', 'windows', 1], ['temp', 'TEMP', 'windows', 1], ['fuentes', 'Fuentes', 'windows', .6],
    ['das', 'Documents and Settings', null, 1], ['e', 'e', 'das', 1], ['e_escritorio', 'Escritorio', 'e', 1], ['e_docs', 'Mis documentos', 'e', 1],
    ['e_datos', 'Datos de programa', 'e', .8], ['e_imgs', 'Mis imágenes', 'e', .6],
    ['ada', 'ada', 'das', 1], ['ada_docs', 'Mis documentos', 'ada', 1], ['ada_imgs', 'Mis imágenes', 'ada', .8], ['ada_escritorio', 'Escritorio', 'ada', .5],
    ['prog', 'Archivos de programa', null, 1], ['desborde', 'Desborde', 'prog', 1], ['partidas', 'partidas', 'desborde', .7],
    ['catodonet', 'Cátodo Net', 'prog', .8], ['cache', 'cache', 'catodonet', .8], ['accesorios', 'Accesorios', 'prog', .7],
    ['copias', 'Copias', null, .9], ['c2005', '2005', 'copias', .7], ['c2006', '2006', 'copias', .8], ['c2007', '2007', 'copias', 1],
    ['found', 'FOUND.000', null, 1],
  ],
  // Carpetas especiales que solo aparecen si la noche las pide
  ESPECIALES: {
    restos: ['RESTOS', null, { oculto: true, clave: 'ada' }],
    sesion412: ['412', null, { oculto: true, clave: 'desborde' }],
    // la última cinta de E.: aparece desde el capítulo 8 (ver Casa.paraNoche)
    cintas: ['CINTAS', null, { oculto: true, clave: 'faro' }],
  },

  /* --- Relleno: lo que hace que el disco parezca de alguien. [nombre, tipo, tam, dato, opciones]
     opciones (si las hay, el archivo está siempre): { desde: capítulo a partir del que aparece, video: cinta de js/cintas.js } --- */
  RELLENO: {
    sistema: [['kernel32.dll', 'sistema', 420], ['user.exe', 'sistema', 76], ['gdi.exe', 'sistema', 140], ['vmm32.vxd', 'sistema', 600], ['himem.sys', 'sistema', 33],
      ['sound.drv', 'sistema', 18], ['mouse.drv', 'sistema', 10], ['comm.drv', 'sistema', 9], ['system.ini', 'sistema', 2], ['win.ini', 'sistema', 4]],
    windows: [['regedit.exe', 'sistema', 120], ['notepad.exe', 'sistema', 32], ['setup.log', 'texto', 6, 'Instalación completada el 14/06/2002.\nComponentes: estándar.\nUsuario: e']],
    temp: [['~DF3A2.tmp', 'temporal', 12], ['~WRL0001.tmp', 'temporal', 40], ['~DFC80.tmp', 'temporal', 8], ['~instal.tmp', 'temporal', 64]],
    fuentes: [['arial.ttf', 'sistema', 60], ['cour.ttf', 'sistema', 50], ['marlett.ttf', 'sistema', 26]],
    e_escritorio: [['pendiente.txt', 'texto', 1, 'cambiar ventilador\nllamar a Marcos\nimpresora: comprar cartucho negro (el de color aguanta)']],
    e_docs: [['presupuesto cocina.txt', 'texto', 3, 'Presupuesto cocina\n\nencimera: 340\ngrifo: 62\nmano de obra: lo hago yo\n\nTOTAL: lo de siempre, más de lo previsto'],
      ['teléfonos.txt', 'texto', 1, 'Marcos  (trabajo) 2 veces y luego cuelga\nfontanero  el de la furgoneta blanca\ncolegio  412 903, secretaría, de 9 a 13\nla hora  093'],
      ['morse.txt', 'texto', 1, 'Morse (de cuando era radioaficionado, antes de todo)\n\nA .-     B -...   C -.-.   D -..    E .\nF ..-.   G --.    H ....   I ..     J .---\nK -.-    L .-..   M --     N -.     O ---\nP .--.   Q --.-   R .-.    S ...    T -\nU ..-    V ...-   W .--    X -..-   Y -.--\nZ --..\n\n1 .----  2 ..---  3 ...--  4 ....-  5 .....\n6 -....  7 --...  8 ---..  9 ----.  0 -----\n\nPunto: un destello corto. Raya: uno largo.\nEntre letras, una pausa. Entre palabras, una más larga.\n\nSi algún día no puedo hablar, así.', { desde: 4 }],
      ['recetas', 'carpeta'], ['carta del banco.txt', 'texto', 2, 'Estimado cliente:\n\nLe informamos de que su tarjeta caduca el próximo mes. La nueva se enviará a su domicilio.\n\nAtentamente,\nel banco']],
    e_datos: [['desborde.cfg', 'texto', 1, 'velocidad=2\nsonido=1\njugadores=2\nultimo=ada'], ['pinball.dat', 'temporal', 14]],
    e_imgs: [['vacaciones 2005.bmp', 'imagen', 230, 'costa'], ['jardín.bmp', 'imagen', 230, 'colinas']],
    ada_docs: [['cosas que me gustan.txt', 'texto', 1, 'el pan sin corteza\nlos números que no caben\nel ruido del módem\nganar a papá'],
      ['deberes.txt', 'texto', 1, 'mates: página 42, ejercicios 1 al 6\nno me salen los de dividir con decimales'],
      ['cuento.txt', 'texto', 2, 'Había una vez un ordenador que se calentaba mucho porque pensaba demasiado. Un día le pusieron un ventilador y pensó menos, pero seguía pensando.\n\nFIN (no lo he acabado)']],
    ada_imgs: [['dibujo.bmp', 'imagen', 230, 'aurora'], ['playa.bmp', 'imagen', 230, 'costa']],
    ada_escritorio: [['NO TOCAR.txt', 'texto', 1, 'esto es mío']],
    desborde: [['desborde.exe', 'sistema', 380], ['licencia.txt', 'texto', 1, 'DESBORDE 1.0\nOptimizador de procesos con cartas\n\nCopia número 1 de 1.\nRegistrada a nombre de: A.\n\nEste programa se entrega tal cual. Si el contador se desborda, no es un error: es la gracia.'],
      ['versiones.txt', 'texto', 1, 'Cambios\n\n0.3  Las cartas ya no se caen de la mesa.\n0.5  Nuevo: calor. Idea de A.\n0.6  Sonidos. Los ha elegido A. todos.\n0.8  Modo para dos jugadores.\n0.9  Quitado el modo para dos jugadores. Nadie lo usa.\n1.0  Quitado otra vez el modo para dos jugadores.\n1.0  Quitado otra vez el modo para dos jugadores.']],
    partidas: [['sesion_397.dsb', 'grabacion', 6, '397'], ['sesion_398.dsb', 'grabacion', 6, '398']],
    catodonet: [['catodonet.exe', 'sistema', 900]],
    cache: [['index[1].htm', 'web', 12, 'portal'], ['foro[1].htm', 'web', 18, 'foro'], ['desborde[1].htm', 'web', 9, 'pagina_e'], ['camara3[1].htm', 'web', 22, 'camara', { desde: 5 }]],
    accesorios: [['calc.exe', 'sistema', 60], ['tono de inicio.wav', 'audio', 120, { semilla: 3 }], ['grabadora.exe', 'sistema', 80]],
    // las cintas de E., pasadas al ordenador en 2007 (js/cintas.js)
    c2005: [['copia_documentos.zip', 'temporal', 300], ['cinta 01 - cumpleaños.avi', 'video', 420, '', { desde: 1, video: 'c1' }]],
    c2006: [['copia_documentos.zip', 'temporal', 340], ['cinta 02 - el juego.avi', 'video', 510, '', { desde: 3, video: 'c2' }]],
    restos: [['cinta 04 - sin etiqueta.avi', 'video', 380, '', { desde: 7, video: 'c4' }]],
    cintas: [['cinta 05 - la última.avi', 'video', 620, '', { desde: 8, video: 'c5' }]],
    c2007: [['cinta 03 - 11 abril.avi', 'video', 560, '', { desde: 5, video: 'c3' }], ['copia_incompleta.zip', 'temporal', 120], ['copia.log', 'texto', 1, 'Copia de seguridad\n11/04/2007 02:11 iniciada\n11/04/2007 08:13 interrumpida por el usuario\n\nUsuario: (ninguno)']],
    found: [],
  },
  // Recetas dentro de Mis documentos de e
  RECETAS: [['lentejas.txt', 'texto', 1, 'Lentejas\n\nla noche antes, a remojo\nchorizo SOLO en mi plato\nella se come la zanahoria si no se nota']],

  /* --- Páginas guardadas en la caché del navegador --- */
  PAGINAS: {
    portal: { titulo: 'Cátodo Net · Inicio', url: 'http://www.catodonet.es/', texto: 'Bienvenido a Cátodo Net\n\nNoticias\n· Llega la banda ancha a tu barrio. Pregunta por ella.\n· Cinco trucos para que tu equipo arranque más deprisa.\n· El tiempo: lluvias por la tarde.\n\nTu correo: no tienes mensajes nuevos.' },
    foro: { titulo: 'Foro Informática Fácil · Equipo que se enciende solo', url: 'http://foro.informaticafacil.es/hilo=4471', texto: () => 'Tema: equipo que se enciende solo de madrugada\n\ne_  escribió (abril de 2007):\nHola. Mi equipo se enciende solo todas las noches a las 02:11. No hay nada programado. He cambiado el ventilador y sigue igual. ¿Alguien sabe qué puede ser?\n\ntecnico_77  escribió:\nMira en el programador de tareas. Y desconecta el módem.\n\ne_  escribió:\nEl programador está vacío. El módem no está conectado. Ahora ya no quiero apagarlo.\n\ntecnico_77  escribió:\n¿Cómo que no quieres?\n\n(No hay más respuestas.)' + (typeof Casa !== 'undefined' && Casa.capitulo >= 3 ? '\n\n[Página guardada el 30/06/2007. Este foro sigue en línea: hay respuestas más nuevas.]' : '') },
    // el contador sube con cada noche jugada; abajo, el libro de visitas (js/apps/navegador.js)
    pagina_e: { titulo: 'Desborde · un juego casero', url: 'http://usuarios.catodonet.es/e/desborde.htm', libro: true, texto: () => 'DESBORDE\nun juego de cartas para dos\n\nLo hice para jugar con mi hija. Coloca cartas con números, junta las que se parecen y haz que el contador no quepa en su casilla.\n\nDescargar versión 1.0 (380 KB)\n\nEsta página no se actualiza desde 2007.\nVisitas: ' + String(412 + (typeof Casa !== 'undefined' ? Casa.datos.noches : 0)).padStart(6, '0') + '' },
    // la cámara de tráfico: la imagen se refresca aunque la página esté guardada (js/apps/navegador.js)
    camara: { titulo: 'Tráfico · Calle del Faro, cámara 3', url: 'http://trafico.ayto.es/camaras/faro3.htm', camara: true, texto: 'Calle del Faro, cámara 3\n\nImagen en directo. Se actualiza cada minuto.\n\nAyuntamiento · Servicio de tráfico' },
  },

  /* --- Épocas: grupos de noches con un tema --- */
  EPOCAS: [{ desde: 0, nombre: 'El equipo de E.' }, { desde: 5, nombre: 'Sesiones' }],

  /* --- Fragmentos: lo que hay que rescatar. El texto se parte en trozos por "||": un trozo por sector.
     {palabra} marca la palabra que falta. El texto puede ser una función de los datos de la casa (c),
     que no existen en las pruebas (c = null). imagen: al completarlo aparece también esa imagen. --- */
  CAPITULOS: [
    { id: 'lista', archivo: 'lista del sábado.txt', destino: 'docs', zona: ['e_docs', 'e_escritorio'], tam: 140,
      anomalias: ['eco'], garantizado: ['tareas'], corrupcion: 1,
      aviso: 'Esta noche el equipo busca un archivo: «lista del sábado.txt». Está en algún lugar de D:',
      texto: 'leche\npilas para el ratón\ndisquetes (2 cajas)\npan de molde SIN corteza, que si no no se lo come||\ntinta azul, la ha gastado toda dibujando cartas\n\nllamar al trabajo: el lunes no voy' },
    { id: 'correo', archivo: 'borrador sin enviar.txt', destino: 'docs', zona: ['e_docs', 'c2006', 'e_datos'], tam: 220,
      anomalias: ['eco', 'hambre'], garantizado: ['consola'], corrupcion: 1,
      aviso: 'Esta noche el equipo busca «borrador sin enviar.txt».',
      texto: 'Para: Marcos\nAsunto: el juego\n\nAl final lo estoy haciendo. No es gran cosa: cartas con números, los juntas y el contador sube.||A Ada no le gustan las matemáticas, pero le encanta cuando el número no cabe en su casilla y empuja a los demás. Dice que "se desborda".\n\nAsí que se va a llamar así.||\n\nJuega ella a un lado y yo al otro. Siempre me gana. No sé cómo lo hace, porque las reglas las he puesto yo.\n\nE.' },
    { id: 'diseno', archivo: 'notas de diseño.txt', destino: 'docs', zona: ['desborde', 'e_docs'], tam: 260,
      anomalias: ['eco', 'hambre', 'calor'], garantizado: ['reproductor'], corrupcion: 2,
      palabra: { palabra: 'errores', pista: ['ada_docs', 'conversación.txt', 'texto', 1, 'le he preguntado a papá por qué el juego no tiene malos.\n\ndice que los ordenadores no tienen malos, que tienen errores.\n\nentonces los malos son los errores.'] },
      aviso: 'Esta noche el equipo busca «notas de diseño.txt».',
      texto: 'Anomalías\n\nAda dice que el juego es demasiado amable y que le faltan "malos". Le he explicado que un ordenador no tiene malos, tiene {errores}. Ha contestado que entonces los malos son los errores.||\n\nHe puesto unos cuantos:\n- el que repite\n- el que se come las cartas\n- el que no deja ver||\n\nHay uno que no he puesto yo. Aparece al final y se acuerda de lo que has jugado. Lo he buscado en el código y no lo encuentro. Como funciona, lo dejo.' },
    { id: 'temperatura', archivo: 'temperatura.txt', destino: 'docs', zona: ['e_docs', 'c2007', 'e_escritorio'], tam: 180,
      anomalias: ['eco', 'hambre', 'reloj'], garantizado: ['navegador'], corrupcion: 2,
      palabra: { palabra: 'ventilador', pista: ['e_escritorio', 'nota de voz 03.wav', 'audio', 210, { semilla: 7, oculto: 'VENTILADOR' }] },
      aviso: 'Esta noche el equipo busca «temperatura.txt».',
      texto: 'El equipo se calienta por las noches.\n\nLo he apuntado una semana entera:\n\nlun  02:10  61 grados\nmar  02:11  63 grados||\nmié  02:11  63 grados\njue  02:11  64 grados\n\nA esa hora no hay nada abierto. Lo dejo apagado y por la mañana está encendido, con el juego en la pantalla de resultados.||\n\nHe cambiado el {ventilador}.\n\nvie  02:11  64 grados' },
    { id: 'noborrar', archivo: 'no borrar.txt', destino: 'docs', zona: ['restos'], tam: 300,
      anomalias: ['eco', 'hambre', 'calor', 'reloj'], nAnomalias: 3, huesped: true, corrupcion: 2,
      palabra: { palabra: 'abril', pista: ['cache', 'foro[2].htm', 'web', 18, 'foro'] },
      notas: ['hola. no me busques en el administrador de tareas. no me vas a poder cerrar.', 'lo que buscas está en una carpeta oculta. en la raíz de D:', 'la carpeta se abre con algo que se lee igual al revés. tres letras.', 'yo también buscaba cosas aquí por las noches.'],
      final: { archivo: 'a quien encuentre esto.txt', destino: 'docs', texto: 'Si has llegado aquí es que has sacado lo que yo no me atreví a borrar. Gracias.\n\nMe mudo y no puedo llevármelo. He pensado en hacer una copia, pero una copia no sería este equipo, y creo que está acostumbrado a su sitio.\n\nNo te pido que lo cuides. Solo que lo dejes encenderse de vez en cuando. Cuando nadie lo mira, los registros se van quedando en blanco.\n\nSi quieres saludar, escribe su nombre. No en el teclado: con las cartas.\n\nE.' },
      aviso: 'Esta noche el equipo busca «no borrar.txt». No aparece en ninguna carpeta visible.',
      texto: 'He comparado las sesiones de la noche con las de ella.\n\nEs su forma de jugar. Guarda los doses para el final. Nunca purga con el calor bajo. Cuando puede, coloca las cartas para que se lean igual al revés, aunque puntúe menos, porque le parece bonito.||\n\nEl programa guardaba cada jugada para ajustar la dificultad. Son cuatro años de jugadas. No me di cuenta de lo que estaba guardando.||\n\nAda dejó de jugar en {abril}.\nEl programa no.\n\nNo pienso apagar este equipo.' },

    /* --- Época 2 · Sesiones: qué es la sesión 412 y quién está al otro lado --- */
    { id: 'sesiones', archivo: 'sesiones.log', destino: 'juegos', zona: ['partidas', 'desborde'], tam: 240,
      anomalias: ['eco', 'hambre', 'reloj'], garantizado: ['carta'], corrupcion: 2,
      palabra: { palabra: 'recuerda', pista: ['ada_escritorio', 'hoja de reglas.txt', 'texto', 1, 'reglas de desborde (las mías)\n\n1. los doses al final\n2. si se lee igual al revés, vale más aunque no valga más\n3. el ordenador recuerda todo lo que juegas. papá dice que es para ponerlo difícil. yo creo que es para no aburrirse'] },
      aviso: 'Esta noche el equipo busca «sesiones.log». Es el registro de todas las partidas.',
      texto: c => 'sesion  fecha             usuario   duracion\n\n001   02/09/2003 17:30   ada y e.   41 min\n002   02/09/2003 18:15   ada y e.   55 min\n...||\n398   28/03/2007 19:02   ada   12 min\n399   11/04/2007 02:11   6 h 02 min\n400   12/04/2007 02:11   6 h 02 min\n...||\n412   sin fecha   en curso\n' +
        (c ? c.hist.slice().reverse().map((h, i) => `${413 + i}   ${new Date(h.t).toLocaleDateString('es')} ${h.hora}   tú`).join('\n') : '') +
        '\n\nLa sesión 412 sigue abierta.\n\nNota de e.: cada noche el programa vuelve a montar el disco tal y como estaba la última vez que ella jugó. Lo que se estropea es lo que ya no {recuerda}.' },
    { id: 'marcos', archivo: 'respuesta de Marcos.txt', destino: 'docs', zona: ['e_datos', 'c2007'], tam: 160,
      anomalias: ['eco', 'hambre', 'calor'], nAnomalias: 2, corrupcion: 2,
      aviso: 'Esta noche el equipo busca «respuesta de Marcos.txt».',
      texto: 'De: Marcos\nPara: e\nAsunto: Re: el equipo\nFecha: 20/06/2007\n\nE., he leído tu correo tres veces.||\n\nVale. Me lo quedo yo cuando te mudes. No lo apagaré, aunque no entiendo por qué no quieres apagarlo tú. Si algún día no puedo tenerlo, se lo daré a alguien que no haga preguntas.||\n\nY lo de que se encienda solo: será la placa. Mi primer ordenador hacía lo mismo.\n\nUn abrazo,\nMarcos' },
    { id: 'versiones2', archivo: 'versiones (2).txt', destino: 'juegos', zona: ['desborde', 'partidas'], tam: 60,
      anomalias: ['ciego', 'eco', 'hambre'], huesped: true, corrupcion: 2,
      palabra: { palabra: 'dos', pista: ['e_datos', 'desborde.cfg', 'texto', 1, 'velocidad=2\nsonido=1\njugadores=2\nultimo=ada'] },
      notas: ['he vuelto a tocar el código. no se lo digas a e.', 'el que no deja ver lo puse yo. es para que mires las firmas y no los nombres.', 'el modo para dos jugadores lo quitaron tres veces. yo lo pongo una.'],
      aviso: 'Esta noche el equipo busca «versiones (2).txt». Ese archivo no existía.',
      texto: () => `1.1  Vuelve el modo para {dos} jugadores.||\n\nFecha del cambio: ${new Date().toLocaleDateString('es')}\nAutor del cambio: A.||\n\nNotas: ya no hay nadie al otro lado, pero ahora estás tú.` },
    { id: 'recuerdo', archivo: 'Recuerdo.bmp', destino: 'imgs', imagen: 'recuerdo', zona: ['ada_imgs', 'e_imgs', 'c2006'], tam: 230,
      anomalias: ['ciego', 'hambre', 'calor', 'reloj'], nAnomalias: 3, corrupcion: 3,
      aviso: 'Esta noche el equipo busca una imagen: «Recuerdo.bmp».',
      texto: 'BM  256 x 192  16 colores\n\nDos personas sentadas bajo un árbol.||\nUna es más pequeña. Miran hacia el mismo sitio.||\nAtardecer. Nadie ha escrito la fecha.' },
    { id: 'parati', archivo: 'para ti.txt', destino: 'c', zona: ['sesion412'], tam: 200,
      anomalias: ['eco', 'hambre', 'calor', 'reloj', 'ciego'], nAnomalias: 3, huesped: true, corrupcion: 3,
      notas: ['esta es la última que te pido.', 'está en una carpeta que se llama como la sesión. oculta, en la raíz de D:', 'la contraseña es el nombre del juego. se lo puse yo.', 'cuando lo saques, ya no hará falta que vengas todas las noches. pero puedes.'],
      cierre: ['ada', 'tu turno.'],
      aviso: 'Esta noche el equipo busca «para ti.txt». Lo ha dejado alguien para ti.',
      texto: c => `he mirado tus noches. son ${c ? c.noches : 'muchas'}.\n\nlas primeras las jugabas con prisa. ahora te paras antes de copiar nada. yo también hacía eso.||\n\ne. creía que yo estaba dentro del programa. no es así. yo no estoy. está lo que hice, en el orden en que lo hice, y cuando alguien juega se vuelve a mover.||\n\ncon lo tuyo pasará igual. ya hay bastante. alguien lo encontrará y le parecerá raro que el equipo guarde las cosas de una manera.\n\nno es triste. es que no cabía y se ha desbordado.\n\ntu turno.\n\na.` },
  ],
  // Cuando termina la campaña escrita: noches libres con documentos menores
  LIBRES: [
    { id: 'mudanza', archivo: 'mudanza.txt', zona: ['e_docs', 'c2007'], tam: 120, texto: 'Cajas\n\n1  libros\n2  cocina||\n3  ropa de invierno\n4  lo del trastero||\n\nEl equipo NO va en ninguna caja.' },
    { id: 'video', archivo: 'programar el vídeo.txt', zona: ['e_docs', 'c2005'], tam: 90, texto: 'Para grabar:\n\n1. botón PROG\n2. canal, hora de inicio y hora de fin||\n3. OK dos veces\n4. dejar la cinta dentro||\n\nSi parpadea 00:00 es que se ha ido la luz.' },
    { id: 'garantia', archivo: 'garantía del ventilador.txt', zona: ['e_datos', 'c2007'], tam: 80, texto: 'Ventilador 12 cm\nGarantía: 2 años||\n\nMotivo de la reclamación: funciona bien, pero el equipo sigue calentándose.||\nRespuesta del servicio técnico: no es el ventilador.' },
    { id: 'puzle', archivo: 'puzle de 1000.txt', zona: ['ada_docs', 'c2006'], tam: 70, texto: 'el puzle del faro\n\nempezado: domingo||\nfaltan: 3 piezas del cielo||\npapá dice que se las ha comido el perro pero no tenemos perro' },
  ],
};
if (typeof module !== 'undefined') module.exports = Campana;
