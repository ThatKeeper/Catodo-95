/* La trama «Enfrente» (docs/PROPUESTA_ARG.md): el registro de lo que se ha descubierto y las fechas especiales.
   - Pistas.descubrir(id): lo apunta (noche y fecha real), lo escribe en el cuaderno, avisa por Bus ('pista')
     y hace hablar al personaje. Cada pista se descubre una sola vez.
   - PASOS: la cadena. Un paso está disponible desde su capítulo y cuando se tienen los que pide.
     Si lleva 3 noches disponible sin resolverse, el cuaderno apunta una duda; a las 6, otra más clara.
   - Fechas: lo que depende del calendario real (02:11, 11 de abril, 2 de septiembre, luna llena...).
   Nada de esto bloquea la campaña. */
const Pistas = (() => {
  const M = () => Casa.datos.marcas;
  const reg = () => M().pistas ||= {};
  const tiene = id => !!reg()[id];

  /* Lo que se apunta en el cuaderno al descubrir cada cosa, y lo que dice el personaje en ese momento */
  const P = {
    cinta1: ['Cinta 01. El cumpleaños de Ada, 2004. Siete velas.', 'Ada soplando velas. Siete.'],
    noGrabes: ['Cinta 01, al revés: Ada dice «no grabes encima».', '«No grabes encima.» Al revés.'],
    faro: ['Cinta 01, último fotograma: un dibujo de Ada. Un faro.', 'Un faro. Lo dibujó ella.'],
    faros: ['El faro de la alfombrilla y el del dibujo de Ada son el mismo.', 'El mismo faro.'],
    telefono: ['Hay un teléfono en la mesa. Con contestador.', null],
    cinta2: ['Cinta 02. Ada jugando a Desborde 0.5. «Los malos son los errores.»', 'Ahí está. Jugando.'],
    marcosReflejo: ['Cinta 02, a cámara lenta: en el cristal del monitor se ve quién graba. Es Marcos.', 'El que graba es Marcos.'],
    numeroMarcos: ['Cinta 02, fotograma oculto: un pósit en el monitor. MARCOS 553 211.', 'Su número. En un pósit.'],
    llamadaMarcos: ['He llamado a Marcos.', null],
    colegio: ['El colegio se acuerda de Ada. Dibujaba faros en todos los cuadernos.', null],
    morse412: ['La luz de enfrente parpadea. Cortos y largos. Se repite.', 'Eso no es una bombilla fundida. Es un mensaje.'],
    tablaMorse: ['E. sabía morse. Ha dejado la tabla en morse.txt. Copiada al final del cuaderno.', 'E. era radioaficionado.'],
    cinta3: ['Cinta 03. 11 de abril de 2007. El equipo se enciende solo a las 02:11. El reloj de la cámara se para.', 'Se encendió solo. Igual que ahora.'],
    ventana2007: ['En la cinta 03, la ventana de enfrente está apagada. Antes de 2007 no había luz.', 'En 2007 enfrente no había luz.'],
    silla: ['Cinta 03, a cámara lenta: hay alguien pequeño sentado en la silla.', 'Hay alguien en la silla.'],
    holaPapa: ['Cinta 03, fotograma oculto: en la pantalla pone «hola papá».', '«Hola papá.»'],
    camara: ['Cátodo Net guarda una cámara de la calle del Faro. Se ve esta casa. Y el piso de enfrente.', 'Esa es mi ventana.'],
    morseHola: ['La luz de enfrente ahora dice otra cosa: HOLA.', 'Me está saludando.'],
    respuesta: ['He contestado con la bombilla: HOLA.', null],
    muda: ['A las 02:11 ha sonado el teléfono. Nadie hablaba. De fondo, la música de Desborde.', 'Nadie. Solo la música del juego.'],
    cinta4: ['Cinta 04. Sin etiqueta. Grabada encima. Alguien grabó esta casa desde la calle.', 'Esta casa. Desde enfrente.'],
    llaveFaro: ['Cinta 04, al revés: «la llave es el faro».', 'La llave es el faro.'],
    numeroEnfrente: ['Cinta 04, fotograma oculto: un papel con un número. 211 412.', 'Otro número.'],
    cinta5: ['Cinta 05. La última. E. y Ada jugando juntos. Y al final, este cuarto. Hoy.', 'Soy yo. En la cinta.'],
    enfrente: ['He llamado a enfrente a las 02:11. Han descolgado. La luz ha dicho GRACIAS.', 'Gracias.'],
    foro412: ['El hilo 412 del foro, en línea. Hay más gente con la sesión 412.', 'No soy el único.'],
    libro: ['He firmado en el libro de visitas de la página de E.', null],
    deseo: ['2 de septiembre. Ada pidió un deseo. Está en deseo.txt.', null],
    // solo en el móvil y la tableta
    sms: ['Me escribe un número oculto. Sabe dónde vivo. No se le puede contestar.', 'Un número que no tengo guardado.'],
    huellas: ['Huellas en el cristal del monitor. Pequeñas. No son mías.', null],
    // solo en el ordenador
    teclasAda: ['El teclado escribió A, D, A solo. Lo repetí. En la pantalla salió un instante: OTRA VEZ.', 'Otra vez.'],
  };

  /* La cadena: [id, desde capítulo, pide, duda a las 3 noches, duda a las 6] */
  const PASOS = [
    ['cinta1', 1, [], 'En D:, en Copias, hay cosas antiguas. ¿Solo zips?', 'En D:\\Copias\\2005 había un vídeo. Con el Reproductor se puede ver.'],
    ['faro', 1, ['cinta1'], 'La cinta 01 tiene un destello justo al final. ¿Qué era?', 'Si pauso la cinta 01 al final y avanzo de uno en uno (+1)...'],
    ['cinta2', 3, [], 'Debería mirar en Copias\\2006.', 'Copias\\2006: hay otra cinta. Cabe en el disquete si no llevo mucho más.'],
    ['numeroMarcos', 3, ['cinta2'], 'En la cinta 02, el monitor tiene algo pegado. ¿Un pósit?', 'Pausa en la cinta 02 cuando se ve el monitor, y +1 hasta que aparezca el pósit.'],
    ['marcosReflejo', 3, ['cinta2'], 'En la cinta 02 algo se refleja en el cristal del monitor.', 'La cinta 02 a cámara lenta (1/4).'],
    ['morse412', 4, [], 'De noche, con la persiana subida y la bombilla apagada, la luz de enfrente hace algo raro.', 'Apagar la bombilla, subir la persiana y mirar la ventana de enfrente un buen rato.'],
    ['tablaMorse', 4, ['morse412'], 'E. hablaba de radios. A lo mejor tenía apuntado algo de morse.', 'En los documentos de E., en D:, hay un morse.txt.'],
    ['cinta3', 5, [], 'Copias\\2007. Al lado de copia.log.', 'En D:\\Copias\\2007 está la cinta del 11 de abril.'],
    ['silla', 5, ['cinta3'], 'En la cinta 03, la silla está vacía. ¿Seguro?', 'La cinta 03 a cámara lenta, mirando la silla.'],
    ['foro412', 5, [], 'La Carta de ajuste tiene un código en la esquina. ¿Qué dice?', 'En Cátodo Net, clic en la barra de direcciones y escribir: foro, hilo 412.'],
    ['camara', 5, [], 'En la caché de Cátodo Net hay una página nueva.', 'D:\\Archivos de programa\\Cátodo Net\\cache\\camara3[1].htm'],
    ['respuesta', 6, ['morseHola'], 'La luz de enfrente me saluda. ¿Y si contesto?', 'Con la bombilla: encendida poco es un punto, encendida más es una raya. HOLA: .... --- .-.. .-'],
    ['cinta4', 7, [], 'RESTOS ha vuelto a aparecer en D:. La contraseña era el nombre de ella.', 'D:\\RESTOS (oculta, contraseña ada). Hay una cinta sin etiqueta.'],
    ['llaveFaro', 7, ['cinta4'], 'La cinta 04 tiene voces que no se entienden. Como si fueran al revés.', 'La cinta 04 con el botón < (al revés).'],
    ['numeroEnfrente', 7, ['cinta4'], 'Hay un destello en la cinta 04, entre la nieve.', 'Pausa en la cinta 04 y +1 hasta ver el papel.'],
    ['cinta5', 8, [], 'Hay una carpeta CINTAS en D:. ¿La llave?', 'D:\\CINTAS se abre con la palabra que dice la cinta 04 al revés: faro.'],
    ['enfrente', 8, ['numeroEnfrente'], 'Tengo el número de enfrente. Nadie contesta. A lo mejor hay que llamar a su hora.', 'Llamar al 211 412 nada más empezar la sesión, a las 02:11.'],
  ];
  const disponible = ([id, desde, pide]) => Casa.capitulo >= desde && pide.every(tiene);

  function descubrir(id) {
    if (tiene(id) || !P[id]) return false;
    reg()[id] = { noche: Casa.datos.noches, t: Date.now() };
    Casa.guardar();
    Bus.emit('pista', id);
    if (P[id][1] && typeof Cuarto !== 'undefined') setTimeout(() => Cuarto.decir(P[id][1]), 400);
    return true;
  }
  // se llama al empezar y al acabar cada noche: anota desde cuándo está disponible cada paso
  function revisar() {
    const d = M().disp ||= {};
    for (const p of PASOS) if (disponible(p) && !(p[0] in d)) d[p[0]] = Casa.datos.noches;
  }
  // dudas del cuaderno: pasos disponibles y sin resolver desde hace 3 o 6 noches
  function dudas() {
    revisar();
    const d = M().disp, n = Casa.datos.noches, out = [];
    for (const p of PASOS) if (!tiene(p[0]) && disponible(p) && n - d[p[0]] >= 3) out.push(n - d[p[0]] >= 6 ? p[4] : p[3]);
    return out;
  }
  // pistas apuntadas, en el orden en que se descubrieron
  const apuntadas = () => Object.entries(reg()).sort((a, b) => a[1].t - b[1].t).map(([id, r]) => ({ id, texto: P[id]?.[0] || id, ...r }));

  // en qué punto está la luz de enfrente
  const fase = () => tiene('enfrente') ? 'fin' : tiene('cinta3') || Casa.capitulo >= 6 ? 'hola' : Casa.capitulo >= 4 ? '412' : null;
  // la luz de enfrente se apaga la noche siguiente a la llamada, y ya no vuelve
  const apagadaEnfrente = () => tiene('enfrente') && (Casa.datos.noches > reg().enfrente.noche || !(Juego.noche && !Juego.noche.cerrada));

  return { descubrir, tiene, revisar, dudas, apuntadas, disponible, PASOS, fase, apagadaEnfrente, P };
})();

/* Fechas y horas reales. Todo es un extra: nada de la campaña depende de esto. */
const Fechas = (() => {
  const hoy = () => new Date();
  const faseLuna = () => (((Date.now() - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.53059) % 1 + 1) % 1;
  return {
    abril11: () => { const d = hoy(); return d.getMonth() === 3 && d.getDate() === 11; },
    cumple: () => { const d = hoy(); return d.getMonth() === 8 && d.getDate() === 2; },
    lunaLlena: () => Math.abs(faseLuna() - .5) < .035,
    // un año (o más) desde la primera partida, el mismo día
    aniversario: () => { const a = new Date(Casa.datos.creado), d = hoy(); return d.getFullYear() > a.getFullYear() && d.getMonth() === a.getMonth() && d.getDate() === a.getDate(); },
    colegioAbierto: () => { const d = hoy(); return d.getDay() >= 1 && d.getDay() <= 5 && d.getHours() >= 9 && d.getHours() < 13; },
    las0211: () => { const d = hoy(); return d.getHours() === 2 && d.getMinutes() === 11; },
    clave: () => { const d = hoy(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; },
    faseLuna,
    // archivos que la noche pone en D: por la fecha
    extrasNoche() {
      const l = [];
      if (this.cumple()) l.push(['ada_docs', 'deseo.txt', 'texto', 1, 'el deseo de las velas\n\nque papá no se ponga triste cuando pierda.\n\n(no se dice, pero lo escribo, y entonces no cuenta)']);
      return l;
    },
  };
})();
