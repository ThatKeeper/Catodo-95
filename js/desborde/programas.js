/* DESBORDE · Contenido: programas. Ocupan RAM y se activan de izquierda a derecha.

   Ganchos disponibles (todos opcionales):
     reglas(r, P, p)        cambia las reglas mientras está abierto
     inicio(P, p)           al empezar una ronda
     patron(x, p, id)       por cada patrón detectado
     repite(x, p, c, i)     devuelve cuántas veces más se ejecuta la carta i
     carta(x, p, c, i, v)   después de ejecutar cada carta (v = valor efectivo)
     mano(x, p, c)          por cada carta que se queda en la mano
     otraVez(x, p)          true = el bus entero se ejecuta de nuevo
     bus(x, p)              después del bus y antes de la mano
     final(x, p)            al cerrar la cuenta
     tras(P, p, x)          con la ejecución ya resuelta
     purga(P, p, cartas)    al purgar
     destruida(P, p, c)     al destruirse una carta; true = la salva
     fin(P, p, cobro)       al superar una ronda
   x.b(n) bytes   x.c(n) ciclos   x.m(f) multiplica ciclos   x.h(n) calor   x.cr(n) créditos
   p.d son los datos propios del programa (se guardan). x.sim es true en las previsiones: ahí no se tocan. */
(D => {
  const f1 = n => String(Math.round(n * 100) / 100).replace('.', ',');

  D.RAREZAS = { c: { nombre: 'Común', color: '#78a8d8', peso: 58 }, p: { nombre: 'Poco común', color: '#50c878', peso: 30 }, r: { nombre: 'Raro', color: '#e86050', peso: 11 }, l: { nombre: 'Único', color: '#f0b838', peso: 2 } };

  D.PROGRAMAS = {
    /* Comunes */
    calculadora: { nombre: 'Calculadora', r: 'c', ram: 1, coste: 4, texto: 'Si los valores del bus suman par, +4 ciclos. Si suman impar, +30 bytes.', final(x) { x.suma % 2 ? x.b(30) : x.c(4); } },
    notas: { nombre: 'Bloc de notas', r: 'c', ram: 1, coste: 4, d: { v: null }, texto: 'Anota el valor de la primera carta de cada ronda. Ese valor da +3 ciclos cada vez que se ejecuta.', estado: p => p.d.v === null ? 'Sin anotar' : 'Anotado: ' + D.HEX[p.d.v],
      inicio(P, p) { p.d.v = null; }, carta(x, p, c, i, v) { if (p.d.v === null) p.d.v = v; if (v === p.d.v) x.c(3); } },
    buscaminas: { nombre: 'Buscaminas', r: 'c', ram: 1, coste: 4, texto: '+6 ciclos por ejecución, pero 1 de cada 5 veces pisas una mina: +25 de calor.', final(x) { if (!x.sim && D.azar(x.P) < .2) { x.nota('¡Mina!'); x.h(25); } else x.c(6); } },
    solitario: { nombre: 'Solitario', r: 'c', ram: 1, coste: 5, texto: 'Si ejecutas una sola carta, ×4 ciclos y +40 bytes.', final(x) { if (x.cartas.length === 1) { x.b(40); x.m(4); } } },
    reloj: { nombre: 'Reloj', r: 'c', ram: 1, coste: 5, d: { n: 0 }, texto: 'Cada tercera ejecución tiene ×2,5 ciclos.', estado: p => `Faltan ${3 - p.d.n % 3}`, final(x, p) { if (p.d.n % 3 === 2) x.m(2.5); }, tras(P, p) { p.d.n++; } },
    papelera: { nombre: 'Reciclador', r: 'c', ram: 1, coste: 5, d: { n: 0 }, texto: 'Gana +2 bytes permanentes por cada carta que purgas.', estado: p => `+${p.d.n} bytes`, purga(P, p, c) { p.d.n += c.length * 2; }, final(x, p) { x.b(p.d.n); } },
    ventilador: { nombre: 'Panel de energía', r: 'c', ram: 1, coste: 4, texto: 'Si terminas una ejecución con menos de 30 de calor, +5 ciclos. Purgar enfría 10 más.', reglas(r) { r.enfriaPurga += 10; }, final(x) { if (x.calor < 30) x.c(5); } },
    impresora: { nombre: 'Cola de impresión', r: 'c', ram: 1, coste: 4, texto: 'Cada Archivo que se queda en tu mano da +8 bytes y +1 ciclo.', mano(x, p, c) { if (x.esTipo(c, 'archivo')) { x.b(8); x.c(1); } } },
    paint: { nombre: 'Lienzo', r: 'c', ram: 1, coste: 4, texto: '+2 ciclos por cada tipo distinto en el bus.', final(x) { x.c(2 * new Set(x.cartas.filter(c => !c.e && c.f !== 'corrupta').map(c => c.t)).size); } },
    multimedia: { nombre: 'Reproductor', r: 'c', ram: 1, coste: 5, texto: 'Señales seguidas: la primera da +1 ciclo, la segunda +3, la tercera +5...', antes(x, p) { x.racha = 0; }, carta(x, p, c) { if (x.esTipo(c, 'senal')) { x.racha = (x.racha || 0) + 1; x.c(x.racha * 2 - 1); } else x.racha = 0; } },
    tareas: { nombre: 'Administrador de tareas', r: 'c', ram: 2, coste: 5, texto: 'Cada Proceso da +1 ciclo por cada programa abierto.', carta(x, p, c) { if (x.esTipo(c, 'proceso')) x.c(x.P.programas.length); } },
    modem: { nombre: 'Módem 56k', r: 'c', ram: 2, coste: 5, texto: 'La última carta del bus se ejecuta dos veces más.', repite: (x, p, c, i) => i === x.cartas.length - 1 ? 2 : 0 },
    acceso: { nombre: 'Acceso directo', r: 'c', ram: 1, coste: 4, texto: 'Si la primera carta vale 4 o menos, se ejecuta tres veces más.', repite: (x, p, c, i) => i === 0 && !c.e && x.vals[0] <= 4 ? 3 : 0 },
    protector: { nombre: 'Protector de pantalla', r: 'c', ram: 1, coste: 4, texto: 'Si no hay ningún patrón, +60 bytes, ×2 ciclos y enfría 15.', final(x) { if (x.patrones[0] === 'instruccion') { x.b(60); x.m(2); x.h(-15); } } },
    mascota: { nombre: 'Mascota virtual', r: 'c', ram: 1, coste: 5, d: { n: 0 }, texto: '+2 ciclos por cada ronda superada. Si te sobrecalientas, se va a dormir y vuelve a 0.', estado: p => `+${p.d.n} ciclos`, fin(P, p) { p.d.n += 2; }, tras(P, p, x) { if (x.sobrecalor) p.d.n = 0; }, final(x, p) { x.c(p.d.n); } },
    contactos: { nombre: 'Libreta de contactos', r: 'c', ram: 1, coste: 4, texto: 'Cada pareja de cartas vecinas del mismo tipo da +12 bytes.', carta(x, p, c, i) { const a = x.cartas[i - 1]; if (a && !a.e && x.esTipo(a, c.t)) x.b(12); } },
    cuentagotas: { nombre: 'Cuentagotas', r: 'c', ram: 1, coste: 4, texto: 'Los valores pares dan +6 bytes y los impares +1 ciclo.', carta(x, p, c, i, v) { v % 2 ? x.c(1) : x.b(6); } },

    /* Poco comunes */
    antivirus: { nombre: 'Antivirus', r: 'p', ram: 2, coste: 6, d: { n: 0 }, texto: 'Al empezar cada ronda elimina una carta corrupta del mazo y gana +4 ciclos permanentes.', estado: p => `+${p.d.n} ciclos`, inicio(P, p) { const c = Object.values(P.cartas).find(k => k.f === 'corrupta'); if (c) { D.destruir(P, c.id); p.d.n += 4; } }, final(x, p) { x.c(p.d.n); } },
    gusano: { nombre: 'Gusano', r: 'p', ram: 1, coste: 5, texto: '+4 ciclos por cada carta corrupta de tu mazo. Al superar una ronda, corrompe una carta más.', estado: (p, P) => `+${4 * Object.values(P.cartas).filter(c => c.f === 'corrupta').length} ciclos`, final(x) { x.c(4 * Object.values(x.P.cartas).filter(c => c.f === 'corrupta').length); }, fin(P) { D.corromper(P, 1); } },
    ordenar: { nombre: 'Desfragmentador', r: 'p', ram: 2, coste: 6, texto: 'Si el bus tiene 3 o más cartas de menor a mayor, +7 ciclos. Los valores iguales valen.', final(x) { const v = x.valsOk; if (v.length >= 3 && v.every((n, i) => !i || n >= v[i - 1])) x.c(7); } },
    compresor: { nombre: 'Compresor', r: 'p', ram: 2, coste: 6, texto: 'Las cartas de valor 0 a 3 se ejecutan una vez más y dan +10 bytes.', repite: (x, p, c, i) => !c.e && x.vals[i] <= 3 ? 1 : 0, carta(x, p, c, i, v) { if (v <= 3) x.b(10); } },
    hoja: { nombre: 'Hoja de cálculo', r: 'p', ram: 2, coste: 6, texto: 'Suma en bytes el doble de los valores que se quedan en tu mano.', mano(x, p, c) { if (!c.e && c.f !== 'corrupta') x.b(x.suelto(c) * 2); } },
    overclock: { nombre: 'Overclocker', r: 'p', ram: 2, coste: 6, texto: 'Turbo empieza a 25 de calor y Crítico a 60. Cada ejecución calienta 5 más.', reglas(r) { r.turbo = Math.min(r.turbo, 25); r.critico = Math.min(r.critico, 60); }, antes(x) { x.h(5); } },
    liquida: { nombre: 'Refrigeración líquida', r: 'p', ram: 2, coste: 6, texto: '+1 ciclo por cada 3 de calor que enfríes durante la ejecución.', final(x) { x.c(Math.floor(x.enfriado / 3)); } },
    hexeditor: { nombre: 'Editor hexadecimal', r: 'p', ram: 2, coste: 6, hito: 'palabra1', texto: 'Las cartas de valor A a F dan +4 ciclos.', carta(x, p, c, i, v) { if (v >= 10) x.c(4); } },
    binario: { nombre: 'Código máquina', r: 'p', ram: 2, coste: 6, texto: 'Si todos los valores del bus son 0 o 1, ×5 ciclos y +64 bytes.', final(x) { if (x.valsOk.length && x.valsOk.every(v => v < 2)) { x.b(64); x.m(5); } } },
    cache: { nombre: 'Caché', r: 'p', ram: 1, coste: 5, hito: 'purgas', texto: 'La primera purga de cada ronda es gratis.', reglas(r) { r.purgaGratis = true; } },
    mineria: { nombre: 'Cálculo distribuido', r: 'p', ram: 2, coste: 6, hito: 'fiebre', texto: 'Al superar una ronda, +1 cr por cada 15 de calor que tengas.', fin(P, p, cobro) { const n = Math.floor(P.calor / 15); if (n) cobro.push(['Cálculo distribuido', n]); } },
    p2p: { nombre: 'Descargas P2P', r: 'p', ram: 1, coste: 5, texto: 'Al superar una ronda consigues una operación al azar, pero 1 de cada 3 veces entra una carta corrupta.', fin(P) { D.ponerOp(P, D.opAzar(P)); if (D.azar(P) < 1 / 3) { const n = D.cartaAzar(P, {}); n.f = 'corrupta'; D.alMazo(P, n); } } },
    prueba: { nombre: 'Versión de prueba', r: 'p', ram: 1, coste: 3, hito: 'primera', d: { n: 5 }, texto: '×2,5 ciclos. Caduca después de 5 rondas.', estado: p => `Quedan ${p.d.n} rondas`, final(x) { x.m(2.5); }, fin(P, p) { if (--p.d.n <= 0) D.quitarPrograma(P, p.uid); } },
    cadenacorreo: { nombre: 'Correo en cadena', r: 'p', ram: 2, coste: 6, hito: 'primera', d: { n: 0, u: '' }, texto: 'Si repites un patrón de la ejecución anterior, acumula +3 ciclos. Si no, se rompe y vuelve a 0.', estado: p => `+${p.d.n} ciclos`,
      final(x, p) { const ok = x.patrones.some(id => id !== 'instruccion' && (x.P.ultimos || []).includes(id)), n = ok ? p.d.n + 3 : 0; if (!x.sim) p.d.n = n; x.c(n); } },
    curioso: { nombre: 'Explorador curioso', r: 'p', ram: 2, coste: 6, hito: 'patrones', texto: '+2 ciclos por cada patrón distinto que hayas usado en esta partida.', estado: (p, P) => `+${2 * Object.keys(P.niveles).length} ciclos`, final(x) { x.c(2 * Object.keys(x.P.niveles).length); } },
    copiaseg: { nombre: 'Copia de seguridad', r: 'p', ram: 1, coste: 5, texto: 'La primera carta que se destruya en cada ronda se salva y vuelve con su formato.', inicio(P, p) { p.d.u = false; }, destruida(P, p) { if (P.fase !== 'juego' || p.d.u) return false; p.d.u = true; return true; } },
    corrector: { nombre: 'Corrector ortográfico', r: 'p', ram: 2, coste: 6, hito: 'palabra1', texto: 'Las palabras hex dan ×3 ciclos.', patron(x, p, id) { if (id === 'palabra') x.m(3); } },
    espejo: { nombre: 'Salón de espejos', r: 'p', ram: 2, coste: 6, texto: 'Los palíndromos valen desde 3 cartas y dan ×2 ciclos.', reglas(r) { r.minEspejo = 3; }, patron(x, p, id) { if (id === 'palindromo') x.m(2); } },
    salto: { nombre: 'Bucle FOR', r: 'p', ram: 1, coste: 5, texto: 'Las secuencias pueden saltarse un valor: 2 4 5 7 cuenta como Cadena.', reglas(r) { r.paso = 2; } },
    llavero: { nombre: 'Llavero', r: 'p', ram: 1, coste: 5, texto: 'Las cartas Cifradas dan +5 ciclos. Al empezar cada ronda cifra una carta al azar.', inicio(P) { const c = Object.values(P.cartas).filter(k => !k.f && !k.e); if (c.length) D.elegir(P, c).f = 'cifrada'; }, carta(x, p, c) { if (c.f === 'cifrada') x.c(5); } },
    minimo: { nombre: 'Arranque mínimo', r: 'p', ram: 1, coste: 5, texto: '+4 ciclos por cada MB de RAM libre.', estado: (p, P) => `+${4 * Math.max(0, D.reglas(P).ram - D.ramUsada(P))} ciclos`, final(x) { x.c(4 * Math.max(0, x.r.ram - D.ramUsada(x.P))); } },
    cortafuegos: { nombre: 'Cortafuegos', r: 'p', ram: 1, coste: 6, hito: 'jefes5', texto: 'La primera ejecución contra una anomalía ignora su efecto.' },
    inventario: { nombre: 'Indizador', r: 'p', ram: 2, coste: 6, hito: 'sector3', texto: 'Cada carta con formato que se ejecuta da +2 ciclos y +10 bytes.', carta(x, p, c) { if (c.f && c.f !== 'corrupta') { x.b(10); x.c(2); } } },

    /* Raros */
    ensamblador: { nombre: 'Ensamblador', r: 'r', ram: 3, coste: 8, hito: 'patrones', texto: 'Cada patrón después del primero da ×1,5 ciclos.', patron(x) { if (x.patrones.length > 1 && x.nPatron > 0) x.m(1.5); } },
    puerto: { nombre: 'Puerto paralelo', r: 'r', ram: 3, coste: 8, texto: 'El bus admite 1 carta más.', reglas(r) { r.ranuras++; } },
    emulador: { nombre: 'Emulador', r: 'r', ram: 2, coste: 7, hito: 'sector3', d: { copia: null }, texto: 'Cada ronda se convierte en otro programa al azar, sin ocupar más RAM.', estado: p => p.d.copia ? 'Ahora: ' + D.PROGRAMAS[p.d.copia].nombre : 'En espera' },
    restaura: { nombre: 'Punto de restauración', r: 'r', ram: 2, coste: 8, texto: 'Si pierdes una ronda con al menos la mitad de la cuota, la superas igual. Después se desinstala.' },
    multitarea: { nombre: 'Multitarea', r: 'r', ram: 3, coste: 8, hito: 'sector5', texto: 'Las cartas de tu mano con el mismo valor que la primera del bus también se ejecutan.', bus(x) { const v = x.vals[0]; if (v === null || v === undefined) return; x.P.mano.forEach(id => { const c = x.P.cartas[id]; if (!c.e && c.f !== 'corrupta' && x.suelto(c) === v) x.una(c, -1, v); }); } },
    recursion: { nombre: 'Recursión', r: 'r', ram: 4, coste: 9, hito: 'victoria3', texto: 'Si la primera y la última carta del bus tienen el mismo valor, el bus entero se ejecuta otra vez.', otraVez: x => x.cartas.length > 1 && x.vals[0] !== null && x.vals[0] === x.vals[x.vals.length - 1] },
    fuga: { nombre: 'Fuga de memoria', r: 'r', ram: 1, coste: 8, hito: 'corrupto', d: { m: 1, n: 0 }, texto: 'Gana ×0,1 por ejecución. Cada 3 rondas ocupa 1 MB más; cuando no cabe, se cierra.', estado: p => `×${f1(p.d.m)}`, final(x, p) { x.m(p.d.m); }, tras(P, p) { p.d.m = Math.round((p.d.m + .1) * 100) / 100; }, fin(P, p) { if (++p.d.n % 3 === 0) { p.ram = (p.ram || 1) + 1; if (D.ramUsada(P) > D.reglas(P).ram) D.quitarPrograma(P, p.uid); } } },
    cero: { nombre: 'Cero absoluto', r: 'r', ram: 2, coste: 8, hito: 'frio', texto: 'Si terminas una ejecución con 5 de calor o menos, ×3 ciclos.', final(x) { if (x.calor <= 5) x.m(3); } },
    fusion: { nombre: 'Fusión del núcleo', r: 'r', ram: 3, coste: 8, hito: 'fiebre', texto: 'Ya no te sobrecalientas a 100: pasas a Fusión, con ×3 ciclos. El límite sube a 160.', reglas(r) { r.fusion = true; r.limite = 160; } },
    papiro: { nombre: 'Historial reciente', r: 'r', ram: 2, coste: 7, texto: 'Cada valor distinto que ejecutas en la ronda da ×0,1 más a las ejecuciones siguientes.', estado: (p, P) => `×${f1(1 + .1 * Object.keys(P.ronda?.valores || {}).length)}`, final(x) { const n = Object.keys(x.R.valores).length; if (n) x.m(1 + n * .1); } },

    /* Únicos */
    desbordeexe: { nombre: 'desborde.exe', r: 'l', ram: 3, coste: 12, hito: 'enorme', texto: 'Cuando los bytes pasan de 255, el contador desborda: ×1 ciclo extra por cada 256.', final(x) { const n = Math.floor(x.B / 256); if (n) x.m(1 + n); } },
    adaexe: { nombre: 'ada.exe', r: 'l', ram: 2, coste: 12, hito: 'ada', d: { n: 0 }, texto: 'Juega contigo: la primera ejecución de cada ronda se ejecuta entera otra vez. ×0,1 por cada anomalía que hayáis vencido.', estado: p => `×${f1(1 + p.d.n * .1)}`, otraVez: x => x.R.turno === 0, final(x, p) { if (p.d.n) x.m(1 + p.d.n * .1); }, fin(P, p) { if (P.etapa === 2) p.d.n++; } },
  };
})(Desborde);
