/* DESBORDE · Contenido: hardware, archivos especiales, tareas, anomalías, eventos, equipos, desafíos y dificultades.
   Todos pueden llevar reglas(r, P), que modifica las reglas base definidas en motor.js. */
(D => {
  /* --- Hardware: mejoras para toda la partida; con "dura" son temporales (en rondas) --- */
  D.HARDWARE = {
    ram: { nombre: 'Módulo de RAM', sigla: 'RAM', max: 4, coste: 7, sube: 2, texto: '+2 MB de RAM para programas.', reglas(r) { r.ram += 2; } },
    cpu: { nombre: 'Procesador', sigla: 'CPU', max: 1, coste: 11, texto: '+1 ejecución por ronda.', reglas(r) { r.ejec++; } },
    disco: { nombre: 'Disco duro', sigla: 'HDD', max: 2, coste: 8, sube: 4, texto: '+1 carta en la mano.', reglas(r) { r.mano++; } },
    torre: { nombre: 'Ventilador de torre', sigla: 'FAN', max: 1, coste: 8, texto: 'Todo calienta un 25% menos.', reglas(r) { r.factorCalor *= .75; } },
    gpu: { nombre: 'Tarjeta gráfica', sigla: 'GPU', max: 1, coste: 9, texto: 'Turbo pasa a ×1,5 y Crítico a ×2.', reglas(r) { r.multTurbo += .25; r.multCritico += .5; } },
    portapapeles: { nombre: 'Portapapeles ampliado', sigla: 'CLIP', max: 2, coste: 6, texto: '+1 hueco para operaciones.', reglas(r) { r.ops++; } },
    red: { nombre: 'Tarjeta de red', sigla: 'LAN', max: 1, coste: 8, texto: 'La tienda ofrece 1 programa y 1 operación más.', reglas(r) { r.estante++; } },
    fuente: { nombre: 'Fuente certificada', sigla: 'PSU', max: 1, coste: 8, texto: 'Las purgas sin usar también dan +1 cr al superar una ronda.', reglas(r) { r.cobraPurgas = true; } },
    grabadora: { nombre: 'Grabadora de CD', sigla: 'CD-RW', max: 1, coste: 9, hito: 'sector3', texto: 'Al vencer una anomalía, graba una copia Cifrada de tu carta más alta.', reglas(r) { r.grabadora = true; } },
    raton: { nombre: 'Ratón de bola', sigla: 'PS/2', max: 1, coste: 7, texto: 'La primera renovación de cada tienda es gratis.', reglas(r) { r.renuevaGratis = true; } },
    zocalo: { nombre: 'Zócalo doble', sigla: 'DUAL', max: 1, coste: 9, texto: '+1 purga por ronda.', reglas(r) { r.purgas++; } },
    nitrogeno: { nombre: 'Nitrógeno líquido', sigla: 'N2', dura: 3, coste: 5, texto: 'Durante 3 rondas nada calienta.', reglas(r) { r.factorCalor = 0; } },
    bateria: { nombre: 'Batería de reserva', sigla: 'UPS', dura: 2, coste: 5, texto: 'Durante 2 rondas, +2 ejecuciones.', reglas(r) { r.ejec += 2; } },
    usb: { nombre: 'Memoria USB', sigla: 'USB', dura: 4, coste: 4, texto: 'Durante 4 rondas, +2 cartas en la mano.', reglas(r) { r.mano += 2; } },
  };

  /* --- Archivos especiales: una ventaja y un precio. No se pueden desinstalar --- */
  D.RAROS = {
    system: { nombre: 'system.bak', ext: 'BAK', texto: '+2 ejecuciones por ronda, pero 2 cartas menos en la mano.', reglas(r) { r.ejec += 2; r.mano -= 2; } },
    foto: { nombre: 'foto borrosa.jpg', ext: 'JPG', texto: '×1,5 ciclos siempre. 1 de cada 4 cartas llega boca abajo.', reglas(r) { r.ocultas = Math.max(r.ocultas, .25); r.multFijo *= 1.5; } },
    cinta: { nombre: 'cinta al revés.wav', ext: 'WAV', texto: 'El bus se ejecuta de derecha a izquierda. La última en ejecutarse lo hace dos veces más.', reglas(r) { r.inverso = true; } },
    agujero: { nombre: 'agujero.dll', ext: 'DLL', texto: 'Al superar una ronda se traga una carta al azar. +2 ciclos permanentes por cada una.', fin(P) { const ids = Object.keys(P.cartas); if (ids.length > 10) { D.destruir(P, +D.elegir(P, ids)); P.tragadas = (P.tragadas || 0) + 1; } }, final(x) { x.c(2 * (x.P.tragadas || 0)); } },
    contrato: { nombre: 'contrato.doc', ext: 'DOC', texto: '+25 cr ahora. Todas las cuotas suben un 15%.', toma(P) { P.creditos += 25; }, reglas(r) { r.cuota *= 1.15; } },
    fiebre: { nombre: 'fiebre.exe', ext: 'EXE', texto: 'El calor nunca baja de 50, pero el límite sube a 130.', reglas(r) { r.calorMin = 50; r.limite = Math.max(r.limite, 130); } },
    espejo: { nombre: 'doble.bmp', ext: 'BMP', texto: 'Dato y Señal cuentan como el mismo tipo, igual que Archivo y Proceso. No puedes hacer Paquetes.', reglas(r) { r.fusionTipos = true; } },
    reloj: { nombre: 'reloj parado.sys', ext: 'SYS', texto: 'Te quedas sin purgas. A cambio, tu primera ejecución de cada ronda tiene ×3 ciclos.', reglas(r) { r.sinPurgas = true; }, final(x) { if (x.R.turno === 0) x.m(3); } },
    noabrir: { nombre: 'NO ABRIR.zip', ext: 'ZIP', texto: 'Contiene un programa raro que no ocupa RAM y 5 cartas corruptas.', toma(P) { const id = D.programaAzar(P, { r: 'r' }); if (id) D.ponerPrograma(P, id).ram = 0; D.corromper(P, 5); } },
    sinfin: { nombre: 'sin título.tmp', ext: 'TMP', texto: 'Cada ejecución añade a tu mazo una copia de la primera carta del bus.', tras(P, x) { const c = x.cartas[0]; if (c && !c.temporal) { const n = D.nuevaCarta(P, c.v, c.t, c.f, c.e); P.descarte.push(n.id); } } },
  };

  /* --- Tareas: eliges una de dos antes de cada ronda normal. premio: ver D.PREMIOS en motor.js --- */
  D.TAREAS = {
    mantenimiento: { nombre: 'Mantenimiento', texto: 'Sin condiciones.', premio: 'cr2' },
    limpieza: { nombre: 'Limpieza de disco', texto: 'Sin condiciones.', premio: 'quita' },
    urgente: { nombre: 'Tarea urgente', texto: '1 ejecución menos.', premio: 'cr6', reglas(r) { r.ejec--; } },
    caliente: { nombre: 'Arranque en caliente', texto: 'Empiezas con 45 de calor.', premio: 'op', reglas(r) { r.calorInicio += 45; } },
    memoria: { nombre: 'Memoria baja', texto: '1 carta menos en la mano.', premio: 'cartas', reglas(r) { r.mano--; } },
    pesada: { nombre: 'Carga pesada', texto: 'La cuota sube un 40%.', premio: 'programa', reglas(r) { r.cuota *= 1.4; } },
    sinpurga: { nombre: 'Papelera llena', texto: 'No puedes purgar.', premio: 'cr6', reglas(r) { r.sinPurgas = true; } },
    estricta: { nombre: 'Modo estricto', texto: 'Las ejecuciones sin ningún patrón no puntúan.', premio: 'parche', final(x) { if (x.patrones[0] === 'instruccion') x.m(0); } },
    estrecha: { nombre: 'Banda estrecha', texto: 'El bus admite 1 carta menos.', premio: 'op2', reglas(r) { r.ranuras--; } },
    danada: { nombre: 'Sectores dañados', texto: 'Entran 2 cartas corruptas en tu mazo.', premio: 'raro', inicio(P) { for (let i = 0; i < 2; i++) { const n = D.cartaAzar(P, {}); n.f = 'corrupta'; } } },
    ciega: { nombre: 'Sin controlador de vídeo', texto: '1 de cada 5 cartas llega boca abajo.', premio: 'formato', reglas(r) { r.ocultas = Math.max(r.ocultas, .2); } },
    bochorno: { nombre: 'Rejilla tapada', texto: 'Todo calienta un 50% más.', premio: 'cartas', reglas(r) { r.factorCalor *= 1.5; } },
  };

  /* --- Anomalías: los jefes. Una al final de cada sector --- */
  D.ANOMALIAS = {
    filtro: { nombre: 'Filtro de tipos', desde: 1, texto: 'Un tipo de carta no aporta nada.', detalle: P => `${D.TIPOS[P.ronda.tipo].nombre} no aporta nada.`, inicio(P) { P.ronda.tipo = D.elegir(P, Object.keys(D.TIPOS)); }, anula: (c, v, P) => c.t === P.ronda.tipo },
    bucle: { nombre: 'Bucle infinito', desde: 1, texto: 'Repetir un patrón de tu ejecución anterior reduce los ciclos a la mitad.', final(x) { if (x.R.turno && x.patrones.some(id => (x.P.ultimos || []).includes(id))) x.m(.5); } },
    cola: { nombre: 'Cola atascada', desde: 1, texto: 'Solo puedes ejecutar con el bus completo.', reglas(r) { r.busLleno = true; } },
    impuesto: { nombre: 'Secuestro de archivos', desde: 1, texto: 'Pagas 1 cr por cada carta ejecutada. Si no tienes, la ejecución vale la mitad.', final(x) { const n = x.cartas.length; if (x.P.creditos >= n) x.cr(-n); else x.m(.5); } },
    recolector: { nombre: 'Recolector de basura', desde: 1, texto: 'Después de cada ejecución, tira 3 cartas de tu mano.', tras(P) { for (let i = 0; i < 3 && P.mano.length; i++) P.descarte.push(P.mano.splice(D.entero(P, P.mano.length), 1)[0]); } },
    horno: { nombre: 'Ventilador averiado', desde: 1, texto: 'Todo calienta el doble.', reglas(r) { r.factorCalor *= 2; } },
    cuarentena: { nombre: 'Cuarentena', desde: 2, texto: 'Un programa al azar queda desactivado. Cambia en cada ejecución.', detalle: P => { const p = P.programas.find(q => q.uid === P.ronda.bloq); return p ? `${D.PROGRAMAS[p.id].nombre} está desactivado.` : 'Nada en cuarentena.'; }, inicio(P) { this.tras(P); }, tras(P) { P.ronda.bloq = P.programas.length ? D.elegir(P, P.programas).uid : null; } },
    ruido: { nombre: 'Ruido en la línea', desde: 2, texto: 'La mitad de las cartas llega boca abajo.', reglas(r) { r.ocultas = .5; } },
    invertido: { nombre: 'Bits invertidos', desde: 2, texto: 'Todos los valores están invertidos: 0 es F, 1 es E, 9 es 6...', reglas(r) { r.invertido = true; } },
    espejoroto: { nombre: 'Índice duplicado', desde: 2, texto: 'Los patrones de valores iguales no cuentan.', reglas(r) { r.vetaGrupo = 'igual'; } },
    bytes: { nombre: 'Límite de 8 bits', desde: 3, texto: 'Cada ejecución aporta como mucho 255 bytes.', reglas(r) { r.tope = 255; } },
    devorador: { nombre: 'Archivo devorador', desde: 3, texto: 'Después de cada ejecución destruye una carta de tu mano.', tras(P) { if (P.mano.length) D.destruir(P, D.elegir(P, P.mano)); } },
    segura: { nombre: 'Modo a prueba de fallos', desde: 3, texto: 'Los programas comunes no funcionan.', reglas(r) { r.sinComunes = true; } },
    amnesia: { nombre: 'Amnesia', desde: 3, texto: 'Todos tus patrones funcionan a nivel 1.', reglas(r) { r.nivel1 = true; } },
    usuario: { nombre: 'El usuario anterior', ultimo: true, texto: 'Recuerda lo que juegas: un valor ya ejecutado en esta ronda no vuelve a dar nada.', anula: (c, v, P) => !!P.ronda.valores[v] },
    desborde: { nombre: 'Desbordamiento', ultimo: true, texto: 'La cuota crece un 12% después de cada ejecución.', tras(P) { P.cuota = Math.ceil(P.cuota * 1.12); } },
    vigilante: { nombre: 'Vigilante', ultimo: true, texto: 'Cada ronda empieza a 60 de calor y purgar no enfría.', reglas(r) { r.calorInicio += 60; r.enfriaPurga = 0; } },
  };

  /* --- Eventos: entre la tienda y la siguiente ronda --- */
  const pat = P => Object.entries(P.niveles).sort((a, b) => b[1] - a[1])[0]?.[0];
  D.EVENTOS = {
    actualizacion: { titulo: 'Actualizaciones pendientes', icono: 'info', texto: 'Hay actualizaciones listas para instalar. Llevan listas desde 2007.', opciones: [
      { t: 'Actualizar ahora', s: 'Pagas 4 cr. Tu patrón más usado sube 2 niveles.', si: P => P.creditos >= 4 && pat(P), hace(P) { P.creditos -= 4; const k = pat(P); P.niveles[k] += D.USOS_NIVEL * 2; return `${D.PATRONES[k].nombre} sube 2 niveles.`; } },
      { t: 'Recordármelo más tarde', s: '+3 cr', hace(P) { P.creditos += 3; return 'Te lo recordará. Siempre te lo recuerda.'; } }] },
    visitante: { titulo: '¡Enhorabuena!', icono: 'aviso', texto: 'Eres el visitante número 1.000.000. Haz clic para reclamar tu premio.', opciones: [
      { t: 'Reclamar el premio', s: 'Mitad de las veces, +14 cr. La otra mitad, 3 cartas corruptas.', hace(P) { if (D.azar(P) < .5) { P.creditos += 14; return 'Era verdad. +14 cr.'; } D.corromper(P, 3); return 'No era verdad. 3 cartas corruptas.'; } },
      { t: 'Cerrar la ventana', s: 'No pasa nada', hace: () => 'La ventana tarda un poco más de lo normal en cerrarse.' }] },
    limpieza: { titulo: 'Asistente para limpieza', icono: 'info', texto: 'Hay elementos sin usar en tu mazo. ¿Qué quieres que haga con ellos?', opciones: [
      { t: 'Quitar los más bajos', s: 'Destruye tus 4 cartas de menor valor.', hace(P) { Object.values(P.cartas).filter(c => !c.e).sort((a, b) => a.v - b.v).slice(0, 4).forEach(c => D.destruir(P, c.id)); return '4 cartas eliminadas.'; } },
      { t: 'Quitar lo corrupto', s: 'Destruye todas las cartas corruptas. Si no hay, +4 cr.', hace(P) { const c = Object.values(P.cartas).filter(k => k.f === 'corrupta'); if (!c.length) { P.creditos += 4; return 'Todo limpio. +4 cr.'; } c.forEach(k => D.destruir(P, k.id)); return `${c.length} cartas corruptas eliminadas.`; } }] },
    unidad: { titulo: 'Unidad extraíble detectada', icono: 'disco', texto: 'Hay un disquete en la unidad A. La etiqueta, escrita a mano, dice "este no".', opciones: [
      { t: 'Abrir la carpeta', s: 'Consigues un archivo especial al azar.', hace(P) { const id = D.raroAzar(P); if (!id) { P.creditos += 8; return 'Vacío. Solo 8 cr olvidados.'; } D.tomarRaro(P, id); return `Encuentras ${D.RAROS[id].nombre}. ${D.RAROS[id].texto}`; } },
      { t: 'Formatear el disquete', s: 'Consigues 2 operaciones al azar.', hace(P) { D.ponerOp(P, D.opAzar(P)); D.ponerOp(P, D.opAzar(P)); return 'Disquete en blanco. Las operaciones están en tu portapapeles, si cabían.'; } }] },
    informe: { titulo: 'Informe de errores', icono: 'aviso', texto: 'Un programa dejó de funcionar. ¿Enviar el informe? Nadie ha dicho nunca a dónde llega.', opciones: [
      { t: 'Enviar', s: 'Programa gratis si cabe en la RAM, pero la próxima cuota sube un 25%.', hace(P) { const id = D.programaAzar(P, { ram: D.reglas(P).ram - D.ramUsada(P) }); P.proxCuota = 1.25; if (!id) { P.creditos += 6; return 'No queda RAM. Te compensan con 6 cr.'; } D.ponerPrograma(P, id); return `Te responden con ${D.PROGRAMAS[id].nombre}.`; } },
      { t: 'No enviar', s: '+4 cr', hace(P) { P.creditos += 4; return 'Informe descartado. +4 cr.'; } }] },
    compartida: { titulo: 'Carpeta compartida', icono: 'carpeta', texto: 'Otro equipo de la red quiere intercambiar software. En la red solo está este equipo.', opciones: [
      { t: 'Intercambiar', s: 'Cambias un programa al azar por otro de mayor rareza.', si: P => P.programas.some(p => p.id !== 'adaexe'), hace(P) {
        const p = D.elegir(P, P.programas.filter(q => q.id !== 'adaexe')), r = { c: 'p', p: 'r', r: 'r', l: 'r' }[D.PROGRAMAS[p.id].r], id = D.programaAzar(P, { r });
        if (!id) return 'El otro equipo se ha desconectado.'; D.quitarPrograma(P, p.uid); const n = D.ponerPrograma(P, id); n.ram = Math.min(D.PROGRAMAS[id].ram, D.ramDe(p)); return `Entregas ${D.PROGRAMAS[p.id].nombre} y recibes ${D.PROGRAMAS[id].nombre}.`; } },
      { t: 'Rechazar', s: '+3 cr', hace(P) { P.creditos += 3; return 'Conexión cerrada. +3 cr.'; } }] },
    remota: { titulo: 'Asistencia remota', icono: 'equipo', texto: 'El cursor se mueve solo. No parece perdido: sabe exactamente a dónde va.', opciones: [
      { t: 'Dejarle hacer', s: '4 cartas al azar ganan un formato al azar. Uno puede ser Corrupta.', hace(P) { const l = D.barajar(P, Object.values(P.cartas).filter(c => !c.e && !c.f)).slice(0, 4), f = Object.keys(D.FORMATOS); l.forEach(c => { c.f = D.elegir(P, f); }); return l.length ? 'Ha cambiado: ' + l.map(c => `${D.HEX[c.v]} ${D.FORMATOS[c.f].nombre}`).join(', ') + '.' : 'No ha encontrado nada que cambiar.'; } },
      { t: 'Recuperar el control', s: 'Consigues la operación Como administrador.', hace(P) { D.ponerOp(P, 'administrador'); return 'El cursor se detiene. Vuelve a ser tuyo.'; } }] },
    licencias: { titulo: 'Caducan tus licencias', icono: 'aviso', texto: 'Tu copia de Desborde caducó hace tiempo. Puedes regularizar la situación.', opciones: [
      { t: 'Comprar licencias', s: 'Pagas 5 cr. 4 cartas sin formato pasan a ser Licenciadas.', si: P => P.creditos >= 5, hace(P) { P.creditos -= 5; D.barajar(P, Object.values(P.cartas).filter(c => !c.e && !c.f)).slice(0, 4).forEach(c => { c.f = 'licenciada'; }); return '4 cartas licenciadas.'; } },
      { t: 'Seguir sin licencia', s: 'No pasa nada', hace: () => 'Registrada a nombre de: A.' }] },
    sombra: { titulo: 'Instantánea de volumen', icono: 'disco', texto: 'Hay una instantánea del disco de una fecha que todavía no ha llegado.', opciones: [
      { t: 'Restaurar', s: 'Duplica tus 2 cartas de mayor valor.', hace(P) { Object.values(P.cartas).filter(c => !c.e && c.f !== 'corrupta').sort((a, b) => b.v - a.v).slice(0, 2).forEach(c => D.alMazo(P, D.nuevaCarta(P, c.v, c.t, c.f))); return '2 cartas duplicadas.'; } },
      { t: 'Sobrescribir los ceros', s: 'Tus cartas de valor 0 pasan a un valor entre A y F.', hace(P) { const c = Object.values(P.cartas).filter(k => !k.e && k.v === 0); c.forEach(k => { k.v = 10 + D.entero(P, 6); }); return `${c.length} cartas cambiadas.`; } }] },
    sinremitente: { titulo: 'Mensaje sin remitente', icono: 'texto', texto: 'Solo dice: "a d a". Enviado desde este mismo equipo a las 02:11.', opciones: [
      { t: 'Responder', s: 'Entran en tu mazo una A, una D y otra A, todas Cifradas.', hace(P) { [10, 13, 10].forEach(v => D.alMazo(P, D.nuevaCarta(P, v, D.elegir(P, Object.keys(D.TIPOS)), 'cifrada'))); return 'Mensaje enviado. Se marca como leído al instante.'; } },
      { t: 'Borrar el mensaje', s: '+4 cr', hace(P) { P.creditos += 4; return 'Borrado. +4 cr.'; } }] },
  };

  /* --- Equipos: con qué empiezas --- */
  D.EQUIPOS = {
    sobremesa: { nombre: 'Sobremesa', texto: '40 cartas del 0 al 9. Equilibrado y fácil de entender.' },
    portatil: { nombre: 'Portátil', hito: 'jefe1', texto: 'Mazo de 28 cartas, del 3 al 9, y 1 purga más. 2 MB menos de RAM y todo calienta un 20% más.', mazo: P => { for (const t in D.TIPOS) for (let v = 3; v < 10; v++) D.nuevaCarta(P, v, t); }, reglas(r) { r.ram -= 2; r.purgas++; r.factorCalor *= 1.2; } },
    servidor: { nombre: 'Servidor', hito: 'sector5', texto: '4 MB más de RAM, pero 1 carta menos en la mano.', reglas(r) { r.ram += 4; r.mano--; } },
    consola: { nombre: 'Trucado', hito: 'victoria1', texto: 'Empiezas con Overclocker instalado. Nunca bajas de 20 de calor.', inicio(P) { D.ponerPrograma(P, 'overclock'); }, reglas(r) { r.calorMin = Math.max(r.calorMin, 20); } },
    hexadecimal: { nombre: 'Hexadecimal', hito: 'palabras5', texto: '64 cartas, del 0 a la F, y 1 carta más en la mano. Las cuotas suben un 20%.', mazo: P => { for (const t in D.TIPOS) for (let v = 0; v < 16; v++) D.nuevaCarta(P, v, t); }, reglas(r) { r.mano++; r.cuota *= 1.2; } },
    reacondicionado: { nombre: 'Reacondicionado', hito: 'desafio1', texto: '10 cartas con formatos al azar y un archivo especial que no has elegido.', inicio(P) { const f = Object.keys(D.FORMATOS); D.barajar(P, Object.values(P.cartas)).slice(0, 10).forEach(c => { c.f = D.elegir(P, f); }); D.tomarRaro(P, D.raroAzar(P)); } },
  };

  /* --- Dificultades: cada nivel suma las condiciones de los anteriores --- */
  D.DIFICULTADES = [
    { nombre: 'Usuario', texto: 'La partida normal.' },
    { nombre: 'Usuario avanzado', texto: 'Las cuotas suben un 20%.', reglas(r) { r.cuota *= 1.2; } },
    { nombre: 'Técnico', texto: 'Cada sector mete 1 carta corrupta en tu mazo.', sector(P) { const n = D.cartaAzar(P, {}); n.f = 'corrupta'; } },
    { nombre: 'Administrador', texto: '1 purga menos por ronda.', reglas(r) { r.purgas--; } },
    { nombre: 'Raíz', texto: 'Todo calienta un 25% más y las rondas dan 1 cr menos.', reglas(r) { r.factorCalor *= 1.25; r.menosCr++; } },
    { nombre: 'Núcleo', texto: 'Las anomalías actúan de dos en dos.', doble: true },
  ];

  /* --- Desafíos: partidas con reglas propias --- */
  D.DESAFIOS = {
    soloficha: { nombre: 'Monotarea', texto: 'Solo 3 MB de RAM, pero empiezas con 20 cr y un programa raro gratis.', reglas(r) { r.ram = 3; }, inicio(P) { P.creditos = 20; const id = D.programaAzar(P, { r: 'r' }); if (id) D.ponerPrograma(P, id).ram = 0; } },
    sinaire: { nombre: 'Sin ventilación', texto: 'El calor no se reinicia entre rondas y purgar enfría la mitad.', reglas(r, P) { r.calorGuardado = true; r.enfriaPurga = Math.floor(r.enfriaPurga / 2); }, },
    invasion: { nombre: 'Invasión', hito: 'jefes5', texto: 'Empiezas con 12 cartas corruptas y el Gusano instalado. Las cuotas suben un 30%.', inicio(P) { D.corromper(P, 12); D.ponerPrograma(P, 'gusano'); }, reglas(r) { r.cuota *= 1.3; } },
    binario: { nombre: 'Binario puro', hito: 'victoria1', texto: '32 cartas que solo valen 0 o 1. Empiezas con Código máquina y las cuotas suben un 60%.', inicio(P) { P.cartas = {}; for (const t in D.TIPOS) for (let i = 0; i < 8; i++) D.nuevaCarta(P, i % 2, t); D.ponerPrograma(P, 'binario'); }, reglas(r) { r.cuota *= 1.6; } },
    cafeteria: { nombre: 'Sopa de letras', hito: 'palabras5', texto: 'Solo cartas de 0, 1, 5 y de A a F. Empiezas con Corrector ortográfico y las cuotas suben un 50%.', inicio(P) { P.cartas = {}; for (const t in D.TIPOS) for (const v of [0, 1, 5, 10, 11, 12, 13, 14, 15, 10]) D.nuevaCarta(P, v, t); D.ponerPrograma(P, 'corrector'); }, reglas(r) { r.cuota *= 1.5; } },
    unica: { nombre: 'Una sola orden', hito: 'victoria1', texto: 'Solo 1 ejecución por ronda, con 4 purgas más y cuotas a menos de la mitad.', reglas(r) { r.ejec = 1; r.purgas += 4; r.cuota *= .42; } },
  };
})(Desborde);
