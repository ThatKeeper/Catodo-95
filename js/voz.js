/* La voz del personaje: lo que piensa quien se ha quedado con el equipo de E.
   Habla en primera persona y en subtítulos (Cuarto.decir). Comenta lo que toca y mueve en el cuarto,
   lo que pasa en la sesión y, de vez en cuando, suelta algo durante la noche.
   Lo que dice cambia con lo avanzada que esté la historia (el capítulo de Casa):
     tramo 0  capítulos 0-1   recién llegado: curiosidad y algo de risa nerviosa
     tramo 1  capítulos 2-4   inquietud: E., Ada, el calor, el archivo que no está en ninguna carpeta
     tramo 2  capítulos 5-7   sabe lo de la sesión 412 y lo de Marcos; empieza a parecerse a ella
     tramo 3  capítulos 8-9   cerca del final: ya no es miedo, es pena
     tramo 4  después         la campaña ha terminado; vuelve igual
   Todo el texto está aquí para poder revisarlo junto. Solo caracteres que existan en js/fuente.js. */
const Voz = (() => {
  const A = () => Ambiente.e;
  const cap = () => Casa.capitulo;
  const tramo = () => { const c = cap(); return c <= 1 ? 0 : c <= 4 ? 1 : c <= 7 ? 2 : c <= 9 ? 3 : 4; };
  // Elige de una lista por tramos: el tramo actual, a veces uno anterior. Sin repetir hasta agotarla.
  const bolsas = {};
  function elegir(clave, l) {
    if (!l || !l.length) return null;
    const b = bolsas[clave] ||= { quedan: [], ultima: null };
    b.quedan = b.quedan.filter(s => l.includes(s));
    if (!b.quedan.length) b.quedan = l.filter(s => s !== b.ultima).sort(() => Math.random() - .5);
    if (!b.quedan.length) b.quedan = l.slice();
    return b.ultima = b.quedan.pop();
  }
  const porTramo = (T, mezcla = .3) => { const t = tramo(), l = T[Math.min(t, T.length - 1)] || []; return t > 0 && Math.random() < mezcla && T[t - 1]?.length ? T[t - 1] : l; };
  // lo que solo se dice una vez en toda la partida
  const dichos = Almacen.leer('voz', {});
  const unaVez = (k, s) => { if (dichos[k]) return null; dichos[k] = 1; Almacen.guardar('voz', dichos); return s; };

  /* --- Lo que dice al tocar las cosas --- */
  const TOCAR = {
    ventana: () => {
      const e = A();
      if (Pistas.apagadaEnfrente()) return ['Apagada. Por fin.', 'Enfrente, todo a oscuras. Como en la cinta de 2007.', 'Ya no hay luz enfrente. Se me hace raro.'];
      if (e.sesion) return porTramo([
        ['La calle está vacía. Ni un coche.', 'Enfrente hay una luz encendida. A estas horas.', 'La farola zumba. Desde aquí no debería oírse.'],
        ['La luz de enfrente, otra vez. ¿Quién vive ahí?', 'Me ha parecido que se movía una cortina enfrente.', 'Siempre la misma ventana. Las demás, apagadas.'],
        ['Esa luz lleva encendida desde que llegué. Todas las noches.', 'Si miro mucho rato, me parece que alguien mira también.', 'No pasa nadie. Nunca pasa nadie a las tres.'],
        ['A lo mejor es una lámpara con temporizador. A lo mejor.', 'Ahí no vive nadie. Lo pone la nota de Marcos.'],
        ['La luz de enfrente sigue ahí. Ya no me molesta.', 'Creo que esa luz es para que alguien encuentre el camino.'],
      ]);
      if (e.lluvia > .3) return ['Llueve. Las gotas bajan torcidas.', 'Me gusta el ruido de la lluvia. Tapa el del ventilador.', 'Los tejados de enfrente brillan con la lluvia.'];
      if (e.noche) return e.min > 1140 ? ['Todavía hay gente despierta enfrente.', 'La farola ya está encendida.', 'Cenan tarde, los de enfrente.'] : ['Faltan unas horas para las 02:11.', 'Todo apagado. Menos una ventana.'];
      if (e.min < 480) return ['Está amaneciendo. Otra noche más.', 'Hay niebla en la calle.'];
      if (e.min > 1110) return ['Se está haciendo de noche.', 'El cielo se ha puesto naranja.'];
      return ['Fuera hace un día normal. Qué raro se me hace.', 'Los tejados de enfrente. Una antena torcida.', 'Pasa un coche. De día todo parece normal.'];
    },
    bajarPersiana: () => A().sesion ? porTramo([
      ['Mejor así.', 'Bajo la persiana. Por si acaso.'],
      ['Así no se ve la ventana de enfrente. Ni ella me ve a mí.', 'Mejor no saber quién enciende esa luz.'],
      ['Ada la tenía bajada. Ahora lo entiendo.', 'Con la persiana bajada, el cuarto parece más pequeño.'],
    ]) : ['Bajo la persiana.', 'Demasiada luz en la pantalla.', 'Mejor así.'],
    subirPersiana: () => A().sesion ? porTramo([['A ver qué hay fuera.', 'Que entre algo de luz. Aunque sea de farola.'], ['La vuelvo a subir. No sé por qué.', 'Prefiero ver si hay alguien.']]) : ['Que entre algo de luz.', 'Arriba.'],
    encender: () => A().sesion ? porTramo([['Mejor con luz.', 'Esta bombilla tiene más años que yo.'], ['Con la luz encendida parece otra habitación.', 'La bombilla tarda en encenderse del todo.'], ['Luz. Para que no se note que tengo miedo.'], ['Dejo la luz encendida. Por si vuelve.']]) : ['Mejor con luz.', 'Luz.'],
    apagar: () => A().sesion ? porTramo([['A oscuras se ve mejor la pantalla.', 'Ahorro luz.'], ['A oscuras. Solo la pantalla.', 'Sin luz, el ventilador suena más.'], ['A oscuras jugaba ella. Se nota en el brillo de la pantalla, siempre al máximo.']]) : ['A oscuras.', 'Así se ve mejor la pantalla.'],
    reloj: () => {
      const e = A();
      if (!e.sesion) return [`Son las ${Ambiente.hhmm(e.min)}.`, `Las ${Ambiente.hhmm(e.min)}. Este reloj adelanta un poco.`];
      return porTramo([
        ['El reloj de la pared marca las 02:11. No se mueve.', 'Las 02:11. La aguja de los segundos tiembla, pero no avanza.'],
        ['Le cambié las pilas. Sigue en las 02:11.', 'No está roto. Funciona de día.'],
        ['Las 02:11. Es su hora. No la mía.'],
        ['Ya ni lo miro.'],
      ]);
    },
    calendario: () => Fechas.abril11() ? ['Hoy es 11 de abril. Alguien ha vuelto a rodear el 11. La tinta está fresca.'] : cap() >= 4 ? porTramo([[], ['Alguien ha arrancado el día 12. Solo ese.', 'Falta el 12. Como si no hubiera habido día 12.']], 0) : porTramo([
      ['Abril de 2007. Nadie ha pasado la hoja.', 'Tachados hasta el 10. El 11, rodeado.'],
      ['¿Qué pasó el 11 de abril?', 'El 11 no está tachado. Está rodeado. Como si fuera a pasar algo.'],
      ['El 11 de abril. La primera noche que se encendió solo. Lo pone el registro.'],
      ['No pienso pasar la hoja.'],
    ]),
    planta: () => {
      const e = A();
      if (e.sesion) return porTramo([['Las hojas están giradas hacia la pantalla.'], ['Ayer las hojas miraban a la ventana. Hoy, a la pantalla.', 'Alguien la sigue regando. Yo no he sido.'], ['Le gusta la luz de la pantalla. Como a todo en este cuarto.']]);
      return e.noche ? ['La planta. Debería regarla.', 'La tierra está húmeda. No recuerdo haberla regado.'] : ['La planta busca la luz de la ventana.', 'Sigue viva. Algo es algo.'];
    },
    disquetes: () => cap() >= 1 && !dichos.disq412 ? (dichos.disq412 = 1, Almacen.guardar('voz', dichos), ['El negro ahora tiene etiqueta: 412. Ayer no tenía.']) : porTramo([
      ['Un disquete azul: «copias 2006».', 'Uno rojo: «DESBORDE 1.0, disco 1 de 1».', 'Uno negro, sin etiqueta. Está templado.', 'Uno verde: «ADA, NO BORRAR».'],
      ['El verde: «ADA, NO BORRAR». Debajo, más pequeño: «no es tuyo».', 'El rojo es el juego. La letra de la etiqueta es de E.', 'El negro sigue templado. Ningún disquete se calienta solo.'],
      ['Cuatro disquetes. Ninguno es el que uso de noche. Ese siempre aparece metido en la disquetera.'],
    ], .5),
    taza: () => {
      const e = A();
      if (e.sesion) return porTramo([['El café está frío.', 'No recuerdo haberme servido café.'], ['Está frío. Y lleno. Alguien lo ha servido y no lo ha tocado.'], ['Café con leche, poco café. Como para alguien que no debería tomar café.']]);
      return e.min > 390 && e.min < 640 ? ['Café recién hecho. Lo necesito.', 'Primer café. Después de la noche, el primero sabe a gloria.'] : ['Queda un poco de café. Está frío.', 'La taza de las rayas. Ya estaba aquí cuando llegué.'];
    },
    joystick: () => porTramo([
      ['El botón rojo está gastado.', 'Clic, clic. No está conectado a nada.'],
      ['El cable no llega al equipo. Y aun así juraría que lo he oído hacer clic.', 'Ada jugaba con esto. Las marcas de los dedos son pequeñas.'],
      ['Lo muevo a la izquierda y algo en la pantalla tiembla. Será casualidad.'],
    ]),
    teclado: () => porTramo([
      ['Un teclado de los de antes. Suena como una máquina de escribir.', 'La Ñ está gastada.'],
      ['Las más gastadas son la A y la D. Y la barra.', 'Hay migas de pan de molde entre las teclas. Sin corteza.'],
      ['Escribo despacio. Como si alguien leyera por encima de mi hombro.'],
    ]),
    raton: () => porTramo([
      ['Un ratón de bola. Hay que limpiarla cada semana.', 'La alfombrilla tiene un faro dibujado.'],
      ['El faro de la alfombrilla. Como el del puzle de Ada.'],
    ]),
    dibujo: () => ['Un dibujo de Ada. Un faro, con rayos amarillos.', 'Lo ha clavado alguien en la pared. Yo no.'],
    cinta: () => porTramo([['Una cinta de vídeo. En el lomo: «E. 2004-2007».'], ['La cinta de E. Las capturas que hizo están en D:, en las copias.'], ['No tengo vídeo para verla. Ni falta que hace.']]),
    marco: () => Pistas.tiene('enfrente') ? ['Ellos dos, bajo el árbol. Lo dejo de pie.'] : ['Una foto. Una niña y un hombre bajo un árbol, mirando hacia el mismo sitio.', 'Estaba boca abajo. Alguien no quería verla.'],
    taza2: () => ['Una taza pequeña, de niña. Con una estrella.', 'Dos tazas. Una no es mía.', 'Leche con cacao. Fría.'],
    vela: () => ['Una vela. Hoy es su cumpleaños.', 'Siete velas en la cinta. Una aquí.'],
    golpe3: () => ['Suena hueco.', 'La imagen tarda en volver a su sitio.', 'Perdona.'],
    golpe5: () => ['Mejor no. Es lo único que funciona en esta casa.', 'Si lo rompo, Marcos no me lo perdona.'],
    pantallaApagada: () => ['El plástico está caliente.'],
  };

  /* --- Lo que dice al agarrar y mover las cosas de la mesa --- */
  const MOVER = {
    planta: () => A().sesion && tramo() >= 1 ? ['La dejo aquí. Las hojas vuelven a girarse hacia la pantalla.', 'Pesa más de lo que parece. Como si tuviera las raíces muy abajo.'] : ['Pesa más de lo que parece.', 'Aquí le dará mejor la luz.', 'Un poco más allá.'],
    disquetes: () => ['Los ordeno un poco.', 'Siempre se me descoloca el de abajo.', 'El verde, debajo de todo.'],
    taza: () => A().sesion ? porTramo([['Lejos del teclado, por si acaso.'], ['Ha dejado un cerco en la mesa. Uno solo, aunque la muevo cada noche.']]) : ['Lejos del teclado, por si acaso.', 'Cuidado, que se vuelca.'],
    joystick: () => ['Lo aparto.', 'El cable no llega a ningún sitio.', 'Aquí no estorba.'],
  };

  /* --- Al empezar cada noche, según lo que busque --- */
  const INICIO = {
    lista: 'Las 02:11. Marcos tenía razón: se ha encendido solo.',
    correo: 'Otra vez las 02:11. Hoy busca un correo que nunca se envió.',
    diseno: 'Esta noche busca algo del juego. Notas de diseño.',
    temperatura: 'Se oye el ventilador antes de que arranque nada.',
    noborrar: 'Un archivo que no está en ninguna carpeta. Genial.',
    sesiones: 'Sesión 412. Siempre la 412. ¿Qué pasó con las otras?',
    marcos: 'Hoy busca algo de Marcos. Debería llamarle.',
    versiones2: 'Ese archivo no existía. Ahora sí.',
    recuerdo: 'Una imagen. Es la primera vez que busca una imagen.',
    parati: '«Para ti.» Supongo que soy yo.',
  };
  const INICIO_LIBRE = ['Otra noche. Ya no busca nada importante. Creo.', 'Las 02:11. Ya me despierto sin alarma.', 'Hola otra vez.', 'Sigo viniendo. No sé si por ella o por mí.'];

  /* --- Comentarios sueltos durante la noche --- */
  const SUELTOS = [
    ['Marcos dijo que no lo apagara. No dijo por qué.', 'Debería estar durmiendo.', 'Mañana trabajo. Bueno, hoy.', 'Este cuarto huele a cerrado.', 'El ventilador hace un ruido raro. Como si respirara.', 'Si se lo cuento a alguien, no me cree.', '¿Quién programa un ordenador para que se encienda a las 02:11?'],
    ['E. también se quedaba despierto. Lo dice en sus notas.', 'Ada. Se llamaba Ada.', 'Las noches empiezan a parecerse.', 'Alguien jugaba aquí todas las tardes. Se nota en las teclas.', '¿Por qué no lo apagó nunca?', 'Creo que el equipo sabe cuándo me distraigo.', 'Los malos son los errores. Lo dijo ella.'],
    ['Sesión 412. Antes de mí hubo 411.', 'Marcos tampoco lo apagó. Ahora entiendo por qué.', 'No juega sola. Juega con lo que dejó.', 'Si me voy a dormir, ¿sigue jugando sin mí?', 'He empezado a guardar los doses para el final. No sé cuándo empecé.', 'Cada noche monta el disco como la última vez que ella jugó.'],
    ['Casi he terminado. No sé si quiero terminar.', 'Ya no me da miedo. Me da pena.', 'Le hablo a la pantalla. Como hacía E.', 'Dos personas bajo un árbol. Mirando hacia el mismo sitio.', 'No es ella. Es la forma en que jugaba. A lo mejor es lo mismo.'],
    ['Ya no hace falta que venga. Vengo igual.', 'Tu turno, dijo.', 'La luz de enfrente sigue encendida. Por si vuelve.', 'Las 02:11. Buenas noches, Ada.', 'Algún día le daré el equipo a alguien. Y le dejaré una nota.'],
  ];
  function suelto() {
    const e = A(), m = e.min, extra = [];
    if (e.sesion) {
      if (m < 150) extra.push('Acaba de empezar. Queda toda la noche.');
      if (m >= 300 && m < 360) extra.push('Ya casi amanece.', 'Se oye el primer pájaro. O eso creo.', 'Un poco más.');
      if (e.lluvia > .5) extra.push('Con esta lluvia no se oye nada más.', 'Si hay tormenta, a veces se va la luz.');
      if (!e.bombilla) extra.push('Solo la luz de la pantalla.');
      if (e.persianaObj) extra.push('Con la persiana bajada no sé si es de noche o de día.');
      const N = Juego.noche;
      if (N && N.temp > 70) extra.push('Huele a polvo caliente.');
      if (N && N.estab < 40) extra.push('No aguanta mucho más. Lo noto en cómo tarda en abrir todo.');
      return elegir('suelto' + tramo(), (Math.random() < .35 && extra.length ? extra : porTramo(SUELTOS, .25)));
    }
    // fuera de la sesión, solo de noche y casi nunca
    if (m >= 0 && m < 131) return elegir('espera', [`Faltan ${131 - Math.floor(m)} minutos para las 02:11.`, 'Debería dormir antes de que se encienda.', 'Esta noche no pienso mirar la ventana.']);
    return elegir('noche', ['Es tarde.', 'Esta casa hace ruidos por la noche.', 'Mañana, a las 02:11, otra vez.']);
  }

  /* --- Lo que pasa en el juego --- */
  let enfriar = 0, revisado = false, sesion = false, encendido = true, proximo = 40 + Math.random() * 30;
  const decir = (s, prioridad) => { if (!s) return; if (!prioridad && Cuarto.hablando) return; Cuarto.decir(s); enfriar = 25; };
  const de = (k, l) => elegir(k, l);

  Bus.on('noche.suceso', ([k, a]) => {
    if (k === 'sonido' && enfriar <= 0 && Math.random() < .4) decir(de('sonido', porTramo([['¿Qué ha sido eso?', 'Ese ruido viene de dentro del equipo.'], ['Ha vuelto. Siempre vuelve.', 'Otra vez ese ruido.'], ['Ya lo sé. Ya voy.', 'Tranquilo. Ya voy.']])));
    if (k === 'aviso' && a === 'Temperatura alta') decir(de('calor', ['Huele a polvo quemado.', 'El plástico de arriba quema.', '61, 63, 64 grados. Como en las notas de E.']), true);
    if (k === 'cuelgue') decir(de('cuelgue', ['Se ha colgado. No he tocado nada.', 'Todo cerrado de golpe.']), true);
    if (k === 'corte') decir(de('corte', ['Se ha ido la luz. Solo un segundo.', 'La tormenta. Ha vuelto a arrancar solo.']), true);
    if (k === 'azul') decir(de('azul', ['Pantalla azul. Marcos decía que a él no le pasaba nunca.', 'No. No, no, no.']), true);
    if (k === 'nota') decir(unaVez('nota1', 'Esa nota no la he escrito yo.') || de('nota', ['Otra nota.', 'Me está escribiendo.', 'Minúsculas. Siempre en minúsculas.']), true);
  });
  Bus.on('fragmento.reparado', () => decir(de('rep', porTramo([['Encaja.', 'Ya está entero.', 'Lo he arreglado. Creo.'], ['Otro trozo de ellos, entero.'], ['Uno más. Ya queda menos.']])), true));
  Bus.on('palabra.ok', () => decir(de('pal', ['Era esa palabra.', 'Esa era.']), true));
  const alDisquete = n => { if (n && n.tipo === 'fragmento' && Archivos.volumenDe(n.id) === 'a') decir(unaVez('disq1', 'Al disquete. Es lo único que se queda al amanecer.') || de('disq', ['Al disquete.', 'Guardado.']), true); };
  Bus.on('archivo.movido', alDisquete);
  Bus.on('archivo.copiado', d => alDisquete(d?.copia));
  Bus.on('ventana.abierta', v => {
    const t = tramo(), L = {
      ada: unaVez('ada', 'ada. En minúsculas.'),
      sucesos: unaVez('sucesos', 'El registro. Lo apunta todo. Hasta lo que no he hecho yo.'),
      navegador: unaVez('navegador', 'Internet de 2007. Sin conexión. Solo lo que se quedó guardado.'),
      reproductor: unaVez('reproductor', 'Grabaciones que no son mías.'),
      desborde: t >= 1 ? unaVez('desborde', 'El juego de ella.') : unaVez('desborde0', 'Un juego de cartas. Desborde.'),
      carta: unaVez('carta', 'La carta de ajuste. Más antigua que el propio juego.'),
    };
    if (L[v.app]) setTimeout(() => decir(L[v.app]), 600);
  });

  function paso(dt) {
    enfriar -= dt;
    const e = A();
    // empieza o termina la noche
    if (!revisado) { revisado = true; Pistas.revisar(); Telefono.revisar(); }
    if (e.sesion !== sesion) {
      sesion = e.sesion;
      Pistas.revisar(); Telefono.revisar();
      const N = Juego.noche;
      if (sesion && N) setTimeout(() => decir(N.libre ? elegir('inicioLibre', INICIO_LIBRE) : INICIO[N.cap], true), 4500);
      if (!sesion) {
        const r = Casa.datos.ultimo;
        const s = !r ? null : r.motivo === 'azul' ? de('finAzul', ['Se ha apagado mal. Algo se ha quedado roto.', 'Ha muerto antes del amanecer. Lo he dejado morir.'])
          : r.motivo === 'apagado' ? de('finApagado', tramo() ? ['Lo he apagado yo. Espero que no se enfade.'] : ['Apagado. A dormir.'])
          : r.completo ? de('finOk', porTramo([['Amanece. Lo he sacado.', 'Lo tengo. Ahora, a dormir dos horas.'], ['Otro más fuera. Ya está en Mis documentos.'], ['Uno más. Me pregunto qué buscará mañana.']])) : r.parcial ? de('finMedias', ['A medias. Mañana lo intentará otra vez.', 'Algo es algo.']) : de('finNada', ['Nada. La noche entera para nada.', 'Amanece. No he sacado nada.']);
        if (s) setTimeout(() => decir(s, true), 3200);
      }
      proximo = 50 + Math.random() * 40;
    }
    // apagar la pantalla en mitad de la sesión
    if (Monitor.encendido !== encendido) {
      encendido = Monitor.encendido;
      if (!encendido && sesion) decir(de('apagar', porTramo([['Apago la pantalla. El ventilador sigue.'], ['Aunque apague la pantalla, sigue ahí.'], ['No hace falta que lo vea para saber que sigue jugando.']])), true);
    }
    // de vez en cuando, algo suelto
    if (!(sesion || e.noche) || Cuarto.notaAbierta) return;
    proximo -= dt;
    if (proximo > 0) return;
    proximo = sesion ? 70 + Math.random() * 90 : 240 + Math.random() * 240;
    if (!Cuarto.hablando) decir(suelto());
  }

  // algo de la mesa se ha movido sin que yo lo tocara
  const NOMBRES = { planta: 'la planta', disquetes: 'los disquetes', taza: 'la taza', joystick: 'el joystick', cinta: 'la cinta', taza2: 'la taza pequeña' };
  const movidoSolo = id => elegir('solo', [`Yo no he movido ${NOMBRES[id] || 'eso'}.`, `${NOMBRES[id] ? NOMBRES[id][0].toUpperCase() + NOMBRES[id].slice(1) : 'Eso'} no estaba ahí.`, 'Alguien ha tocado la mesa.']);

  // leer ciertos archivos también cuenta: la tabla de morse, el deseo
  Bus.on('ventana.abierta', v => {
    if (v.app !== 'bloc') return;
    const n = Archivos.ver(v.arg);
    if (n?.nombre === 'morse.txt') Pistas.descubrir('tablaMorse');
    if (n?.nombre === 'deseo.txt') Pistas.descubrir('deseo');
  });

  return {
    paso, tramo, movidoSolo, unaVez,
    // texto para un objeto o un gesto: Voz.de('taza') / Voz.mover('taza')
    tocar: id => TOCAR[id] ? elegir('t.' + id, TOCAR[id]()) : null,
    mover: id => MOVER[id] ? elegir('m.' + id, MOVER[id]()) : null,
  };
})();
