/* DESBORDE · Contenido: cartas, formatos, patrones y operaciones.
   Para añadir algo basta con una entrada nueva en su tabla: el motor, la tienda y la colección la recogen solos.
   Textos: solo caracteres que existan en js/fuente.js. */
const Desborde = {};

(D => {
  D.HEX = '0123456789ABCDEF';

  /* --- Tipos de carta. Cada uno se comporta distinto al ejecutarse (ver motor.js) --- */
  D.TIPOS = {
    dato: { nombre: 'Dato', color: '#3c8ce8', claro: '#a8d4ff', oscuro: '#123c80', texto: '+3 bytes por cada Dato ejecutado antes en el mismo bus.' },
    archivo: { nombre: 'Archivo', color: '#e0a020', claro: '#ffe8a0', oscuro: '#704408', texto: 'Si se queda en tu mano al ejecutar, aporta +4 bytes.' },
    proceso: { nombre: 'Proceso', color: '#38b058', claro: '#b4f4b8', oscuro: '#0c5028', texto: '+1 ciclo, pero calienta 4 más.' },
    senal: { nombre: 'Señal', color: '#b060d8', claro: '#ecc8ff', oscuro: '#481870', texto: 'Enfría 8 al ejecutarse.' },
  };

  /* --- Formatos: transforman una carta para el resto de la partida --- */
  D.FORMATOS = {
    comprimida: { nombre: 'Comprimida', color: '#f0c040', texto: 'Si es la primera del bus, se ejecuta dos veces.' },
    cifrada: { nombre: 'Cifrada', color: '#60e0d0', texto: 'Cuenta como cualquier tipo en los patrones.' },
    enlazada: { nombre: 'Enlazada', color: '#80a8ff', texto: 'Toma el valor de la carta que tiene a su izquierda.' },
    residente: { nombre: 'Residente', color: '#70d070', texto: 'Vuelve a tu mano después de ejecutarse.' },
    volatil: { nombre: 'Volátil', color: '#ff7050', texto: '×2 ciclos. Se destruye al ejecutarse.' },
    licenciada: { nombre: 'Licenciada', color: '#ffe070', texto: '+2 cr cada vez que se ejecuta.' },
    refrigerada: { nombre: 'Refrigerada', color: '#a0e8ff', texto: 'No calienta: enfría 10.' },
    acelerada: { nombre: 'Acelerada', color: '#ff9840', texto: '+1 ciclo por cada 15 de calor acumulado.' },
    indexada: { nombre: 'Indexada', color: '#d0a0ff', texto: 'Al purgarla, robas 2 cartas de más.' },
    corrupta: { nombre: 'Corrupta', color: '#a0a0a0', malo: true, texto: 'No aporta bytes ni patrones y calienta 5 más.' },
  };

  /* --- Cartas especiales: no tienen valor, son instrucciones --- */
  D.ESPECIALES = {
    jmp: { nombre: 'Salto', sigla: 'JMP', texto: 'La carta siguiente se ejecuta una vez más.', ejecuta: x => { x.salto++; } },
    equis: { nombre: 'Variable', sigla: 'X', patron: true, texto: 'Toma el valor que más convenga a tus patrones.' },
    fork: { nombre: 'Bifurcar', sigla: 'FORK', texto: 'Crea en tu mano una copia de la carta de su izquierda que dura esta ronda.', ejecuta(x, c, i) {
      const a = x.cartas[i - 1]; if (a && !a.e && !x.sim) x.tras.push(P => { const n = D.nuevaCarta(P, a.v, a.t, a.f); n.temporal = true; P.mano.push(n.id); }); x.nota(a && !a.e ? 'Copia' : 'Nada que copiar');
    } },
    kill: { nombre: 'Terminar', sigla: 'KILL', texto: 'Destruye la carta de su derecha después de ejecutarla: +3 ciclos y su valor ×4 en bytes.', ejecuta(x, c, i) {
      const a = x.cartas[i + 1]; if (!a || a.e) return x.nota('Sin objetivo'); x.destruir.add(a.id); x.b(x.vals[i + 1] * 4); x.c(3);
    } },
    sleep: { nombre: 'Suspender', sigla: 'SLEEP', texto: 'Enfría 25 y recuperas 1 purga.', ejecuta(x) { x.h(-25); if (!x.sim) x.P.purgas++; x.nota('+1 purga'); } },
    push: { nombre: 'Apilar', sigla: 'PUSH', texto: 'Suma en bytes todos los valores que quedan en tu mano.', ejecuta(x) { x.b(x.P.mano.reduce((s, id) => s + x.suelto(x.P.cartas[id]), 0)); } },
  };

  /* --- Patrones: a diferencia de otros juegos, todos los que encajen SE SUMAN.
         Del mismo grupo solo cuenta el mejor. --- */
  D.PATRONES = {
    instruccion: { nombre: 'Instrucción', b: 5, c: 0, texto: 'Ningún patrón. Las cartas se ejecutan igual.', ej: '7' },
    copia: { nombre: 'Copia', grupo: 'igual', b: 10, c: 1, texto: '2 cartas del mismo valor.', ej: '5 5' },
    doble: { nombre: 'Doble copia', grupo: 'igual', b: 20, c: 2, texto: 'Dos parejas de valores.', ej: '3 3 8 8' },
    respaldo: { nombre: 'Respaldo', grupo: 'igual', b: 30, c: 3, texto: '3 cartas del mismo valor.', ej: '6 6 6' },
    ensamblado: { nombre: 'Ensamblado', grupo: 'igual', b: 45, c: 4, texto: 'Tres de un valor y dos de otro.', ej: '4 4 4 9 9' },
    clonacion: { nombre: 'Clonación', grupo: 'igual', b: 60, c: 7, texto: '4 cartas del mismo valor.', ej: '2 2 2 2' },
    saturacion: { nombre: 'Saturación', grupo: 'igual', b: 100, c: 12, oculto: true, texto: '5 cartas del mismo valor.', ej: '7 7 7 7 7' },
    secuencia: { nombre: 'Secuencia', grupo: 'orden', b: 20, c: 2, texto: '3 valores seguidos, colocados en orden. Vale subir o bajar.', ej: '3 4 5' },
    cadena: { nombre: 'Cadena', grupo: 'orden', b: 30, c: 3, texto: '4 valores seguidos, colocados en orden.', ej: '8 7 6 5' },
    barrido: { nombre: 'Barrido', grupo: 'orden', b: 50, c: 6, texto: '5 valores seguidos, colocados en orden.', ej: '2 3 4 5 6' },
    palindromo: { nombre: 'Palíndromo', grupo: 'espejo', b: 15, c: 2, texto: '4 o más cartas que se leen igual al revés.', ej: '3 8 8 3' },
    paquete: { nombre: 'Paquete', grupo: 'tipo', b: 10, c: 1, texto: 'Los 4 tipos en un mismo bus.', ej: 'Un tipo de cada' },
    intercalado: { nombre: 'Intercalado', grupo: 'tipo', b: 20, c: 2, texto: '4 o más cartas que alternan dos tipos.', ej: 'A B A B' },
    canal: { nombre: 'Canal', grupo: 'tipo', b: 20, c: 2, texto: '4 cartas del mismo tipo.', ej: 'A A A A' },
    flujo: { nombre: 'Flujo', grupo: 'tipo', b: 40, c: 4, texto: '5 cartas del mismo tipo.', ej: 'A A A A A' },
    byte: { nombre: 'Byte completo', grupo: 'suma', b: 32, c: 2, texto: '3 o más cartas cuyos valores suman exactamente 32.', ej: '9 9 8 6' },
    palabra: { nombre: 'Palabra hex', grupo: 'palabra', b: 30, c: 3, oculto: true, texto: 'Los valores, leídos en orden, forman una palabra. El 0 es una O, el 1 una I y el 5 una S.', ej: '? ? ?' },
    nucleo: { nombre: 'Núcleo', grupo: 'nucleo', b: 100, c: 8, oculto: true, texto: 'Barrido y Flujo a la vez.', ej: '?' },
  };
  D.USOS_NIVEL = 4; // usos que necesita un patrón para subir de nivel

  // Se buscan dentro del bus, de izquierda a derecha
  D.PALABRAS = {};
  'ADA OSO SOS SIS OCA ECO DIA IDA FEA SED ASI CAE DOS ACIDO CAFE BEBE DEDO DADO BODA CASA CODA CADA BECA BEBA SEDA SODA FOCA BOCA COCO BOBO CODO FOCO CEDE CABO OCIO ISIS DISCO CASO COSA SECO FASE BASE BESO DESEO DEAD FEED FACE CODE BEEF DECADA CABEIS'
    .split(' ').forEach(p => { D.PALABRAS[p.replace(/O/g, '0').replace(/I/g, '1').replace(/S/g, '5')] = p; });

  /* --- Operaciones: de un solo uso. Actúan sobre las cartas que hay en el bus, de izquierda a derecha. --- */
  const formato = (nombre, sigla, f, max, coste = 3) => ({ nombre, sigla, min: 1, max, coste, rareza: max > 1 ? 'c' : 'p', texto: `Da formato ${D.FORMATOS[f].nombre} a ${max > 1 ? 'hasta ' + max + ' cartas' : '1 carta'}. ${D.FORMATOS[f].texto}`, usa: (P, c) => c.forEach(k => { if (!k.e) k.f = f; }) });
  const bits = (nombre, sigla, max, texto, fn) => ({ nombre, sigla, min: 1, max, coste: 3, rareza: 'c', texto, usa: (P, c) => c.forEach(k => { if (!k.e) k.v = fn(k.v) & 15; }) });
  D.OPERACIONES = {
    inc: bits('Incrementar', 'INC', 3, 'Suma 1 al valor de hasta 3 cartas. Después de F vuelve a 0.', v => v + 1),
    not: bits('Invertir bits', 'NOT', 3, 'Invierte los bits de hasta 3 cartas: 0 pasa a F, 1 a E, 5 a A...', v => 15 - v),
    shl: bits('Desplazar', 'SHL', 2, 'Duplica el valor de hasta 2 cartas. Al pasar de F se pierde el bit que sobra.', v => v * 2),
    mov: { nombre: 'Asignar', sigla: 'MOV', min: 2, max: 2, coste: 4, rareza: 'p', texto: 'La segunda carta toma el valor y el tipo de la primera.', usa(P, [a, b]) { if (a.e || b.e) return 'No funciona con cartas especiales'; b.v = a.v; b.t = a.t; } },
    copiar: { nombre: 'Copiar', sigla: 'COPY', min: 1, max: 1, coste: 5, rareza: 'r', texto: 'Crea una copia permanente de 1 carta en tu mano.', usa(P, [a]) { const n = D.nuevaCarta(P, a.v, a.t, a.f, a.e); P.mano.push(n.id); } },
    cortar: { nombre: 'Cortar', sigla: 'CUT', min: 1, max: 2, coste: 3, rareza: 'c', texto: 'Destruye hasta 2 cartas para siempre.', usa: (P, c) => c.forEach(k => D.destruir(P, k.id)) },
    reclasificar: { nombre: 'Reclasificar', sigla: 'CAST', min: 2, max: 4, coste: 3, rareza: 'c', texto: 'Hasta 4 cartas pasan a ser del tipo de la primera.', usa(P, c) { if (c[0].e) return 'La primera carta no tiene tipo'; c.forEach(k => { if (!k.e) k.t = c[0].t; }); } },
    pegarformato: { nombre: 'Pegar formato', sigla: 'FMT', min: 2, max: 2, coste: 4, rareza: 'p', texto: 'Copia el formato de la primera carta en la segunda.', usa(P, [a, b]) { if (!a.f) return 'La primera carta no tiene formato'; if (b.e) return 'No funciona con cartas especiales'; b.f = a.f; } },
    comprimir: formato('Comprimir', 'ZIP', 'comprimida', 1, 4),
    cifrar: formato('Cifrar', 'CRYPT', 'cifrada', 2),
    enlazar: formato('Enlazar', 'LINK', 'enlazada', 2),
    residir: formato('Dejar residente', 'TSR', 'residente', 1, 4),
    volatilizar: formato('Memoria volátil', 'VOL', 'volatil', 2),
    licenciar: formato('Licenciar', 'LIC', 'licenciada', 2),
    refrigerar: formato('Refrigerar', 'COOL', 'refrigerada', 2),
    acelerar: formato('Acelerar', 'TURBO', 'acelerada', 2),
    indexar: formato('Indexar', 'INDEX', 'indexada', 2),
    desfragmentar: { nombre: 'Desfragmentar', sigla: 'DEFRG', coste: 4, rareza: 'p', ronda: true, texto: 'El calor baja a 0 y recuperas 1 purga.', usa(P) { P.calor = D.reglas(P).calorMin; P.purgas++; } },
    restaurar: { nombre: 'Reparar disco', sigla: 'CHKDSK', coste: 3, rareza: 'c', texto: 'Limpia todas las cartas corruptas de tu mazo. +2 cr por cada una.', usa(P) { const c = Object.values(P.cartas).filter(k => k.f === 'corrupta'); if (!c.length) return 'No hay cartas corruptas'; c.forEach(k => { k.f = null; }); P.creditos += c.length * 2; } },
    descargar: { nombre: 'Descargar', sigla: 'GET', coste: 4, rareza: 'p', texto: 'Añade a tu mazo 2 cartas de valor A a F con formato.', usa(P) { for (let i = 0; i < 2; i++) { const n = D.cartaAzar(P, { min: 10, formato: 1 }); D.alMazo(P, n); } } },
    formatear: { nombre: 'Formatear', sigla: 'FORMAT', coste: 4, rareza: 'r', ronda: true, texto: 'Destruye toda la mano que no esté en el bus. +1 cr por carta, y robas otra mano.', usa(P) { const ids = P.mano.slice(); if (!ids.length) return 'No queda nada en la mano'; ids.forEach(id => D.destruir(P, id)); P.creditos += ids.length; D.robar(P); } },
    administrador: { nombre: 'Como administrador', sigla: 'SUDO', coste: 5, rareza: 'r', ronda: true, texto: 'Tu próxima ejecución tiene ×2 ciclos.', usa(P) { if (P.admin) return 'Ya tienes permisos'; P.admin = true; } },
    deshacer: { nombre: 'Deshacer', sigla: 'UNDO', coste: 5, rareza: 'r', ronda: true, texto: 'Recuperas 1 ejecución en esta ronda.', usa(P) { P.ejecs++; } },
    parche: { nombre: 'Parche', sigla: 'PATCH', coste: 4, rareza: 'p', texto: 'Sube 1 nivel los patrones de tu última ejecución.', usa(P) { const u = (P.ultimos || []).filter(id => id !== 'instruccion'); if (!u.length) return 'Aún no has usado ningún patrón'; u.forEach(id => { P.niveles[id] = (P.niveles[id] || 0) + D.USOS_NIVEL; }); } },
    instalar: { nombre: 'Instalación silenciosa', sigla: 'SETUP', coste: 5, rareza: 'r', texto: 'Instala un programa al azar que quepa en la RAM libre.', usa(P) { const libre = D.reglas(P).ram - D.ramUsada(P), id = D.programaAzar(P, { ram: libre }); if (!id) return 'No hay RAM libre suficiente'; D.ponerPrograma(P, id); } },
    azar: { nombre: 'Datos aleatorios', sigla: 'RAND', min: 1, max: 5, coste: 2, rareza: 'c', texto: 'Hasta 5 cartas cambian a un valor al azar entre 0 y F.', usa: (P, c) => c.forEach(k => { if (!k.e) k.v = D.entero(P, 16); }) },
  };
})(Desborde);
