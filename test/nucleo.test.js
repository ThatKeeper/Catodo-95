/* Pruebas del núcleo de Catodo-95, sin navegador:  node test/nucleo.test.js */
const fs = require('fs'), vm = require('vm'), path = require('path'), assert = require('assert');
const raiz = path.join(__dirname, '..');
function cargar() {
  const memoria = {};
  const ctx = vm.createContext({
    console, Math, Date, JSON,
    Almacen: { leer: (k, d) => k in memoria ? JSON.parse(memoria[k]) : d, guardar: (k, v) => { memoria[k] = JSON.stringify(v); } },
    Config: { verOcultos: false },
    setTimeout: (f) => 0, clearTimeout: () => {},
  });
  for (const f of ['nucleo/bus', 'nucleo/datos', 'nucleo/campana', 'archivos', 'nucleo/volumen', 'nucleo/noche', 'nucleo/comandos'])
    vm.runInContext(fs.readFileSync(path.join(raiz, 'js', f + '.js'), 'utf8').replace(/^const (\w+) =/m, 'var $1 ='), ctx, { filename: f });
  return ctx;
}
const casaFalsa = (capitulo = 0, tiene = {}) => ({ capitulo, tiene: id => tiene[id] || 0, ram: 16, disquete: 1440, secuelas: [] });
let ok = 0;
const prueba = (nombre, fn) => { try { fn(); ok++; console.log('ok   ' + nombre); } catch (e) { console.log('FALLA ' + nombre + '\n  ' + e.message + '\n  ' + e.stack.split('\n').find(l => l.includes('nucleo.test'))); process.exitCode = 1; } };

function noche(G, capitulo = 0, semilla = 1234) {
  const N = G.Noche.nueva(semilla, casaFalsa(capitulo));
  G.Archivos.montar('d', N.nodos, () => {}); G.Archivos.montar('a', N.disquete, () => {});
  return N;
}
const J = (G, N) => ({
  noche: N,
  trasladar: (n, d, m) => m ? G.Archivos.mover(n, d.id) : G.Archivos.copiar(n, d.id), costeTraslado: () => 1,
  tirar: n => G.Archivos.tirar(n), finalizar: pid => G.Noche.finalizar(N, pid).error || null, procesos: () => G.Noche.vivos(N),
  lanzar: n => { G.Noche.lanzarScript(N, n); return null; }, bloqueada: n => !!(n && n.clave && !n.abierta),
  desbloquear: (n, c) => c === n.clave && (n.abierta = true), explorar: () => 0,
});

prueba('el volumen es el mismo con la misma semilla', () => {
  const G = loadTwice();
  function loadTwice() { return [cargar(), cargar()]; }
  const a = G[0].Volumen.generar(77, G[0].Campana.CAPITULOS[2], 3, casaFalsa(2)), b = G[1].Volumen.generar(77, G[1].Campana.CAPITULOS[2], 3, casaFalsa(2));
  assert.strictEqual(JSON.stringify(a), JSON.stringify(b));
  const c = G[0].Volumen.generar(78, G[0].Campana.CAPITULOS[2], 3, casaFalsa(2));
  assert.notStrictEqual(JSON.stringify(a), JSON.stringify(c));
});

prueba('cada noche tiene su fragmento, sus sectores y sus anomalías', () => {
  for (let cap = 0; cap < 11; cap++) for (let s = 1; s < 30; s++) {
    const G = cargar(), N = noche(G, cap, s * 97);
    const f = G.Archivos.ver(N.frg);
    assert.ok(f && f.tipo === 'fragmento', 'hay fragmento');
    const chk = f.sectores.filter(x => x.tipo === 'chk');
    for (const x of chk) assert.ok(G.Archivos.todos().some(n => n.tipo === 'chk' && n.firma === x.firma), 'cada sector tiene su CHK');
    assert.ok(N.procs.some(p => p.tipo === 'anomalia'), 'hay anomalías');
    assert.ok(G.Archivos.todos().some(n => n.corrupta), 'hay daño inicial');
    if (cap === 0) assert.ok(G.Archivos.todos().some(n => n.hallazgo === 'tareas'), 'la primera noche ofrece el administrador de tareas');
    if (cap === 4) { const r = G.Archivos.ver(f.padre); assert.ok(r.clave === 'ada' && r.oculto, 'el último de la época 1 está en una carpeta oculta con clave'); }
    if (cap === 9) { const r = G.Archivos.ver(f.padre); assert.ok(r.clave === 'desborde' && r.oculto, 'el último de la época 2 también'); }
    if (cap === 7) assert.ok(N.procs.some(p => p.anomalia === 'ciego'), 'la noche 8 tiene a el que no deja ver');
    if (cap === 5) assert.ok(G.Archivos.todos().some(n => n.hallazgo === 'carta'), 'la noche 6 ofrece la carta de ajuste');
    assert.ok(G.Noche.textoFragmento(G.Noche.espec(N), f).length > 20, 'el texto se puede leer');
  }
});

prueba('reparar un fragmento junta los CHK con la firma correcta', () => {
  const G = cargar(), N = noche(G, 1, 555), A = G.Archivos;
  const f = A.ver(N.frg), cap = G.Noche.espec(N);
  assert.match(G.Noche.textoFragmento(cap, f), /perdido/);
  assert.match(G.Noche.reparar(N, f.id), /No hay ningún sector/);
  for (const s of f.sectores) { const c = A.todos().find(n => n.tipo === 'chk' && n.firma === s.firma); A.mover(c, f.padre); }
  // un CHK falso (firma distinta) no sirve
  A.crear('chk', f.padre, 'FILE0009.CHK', '', { firma: 'ZZZZ', integ: 100 });
  const r = G.Noche.reparar(N, f.id);
  assert.match(r, /completo/);
  assert.ok(G.Noche.completo(f));
  assert.doesNotMatch(G.Noche.textoFragmento(cap, f), /perdido/);
  assert.ok(A.todos().some(n => n.firma === 'ZZZZ'), 'el falso se queda');
});

prueba('la palabra que falta se escribe y se comprueba', () => {
  const G = cargar(), N = noche(G, 2, 99), f = G.Archivos.ver(N.frg);
  assert.match(G.Noche.textoFragmento(G.Noche.espec(N), f), /\[\?{7}\]/);
  assert.strictEqual(G.Noche.palabra(N, f.id, 'fallos'), false);
  assert.strictEqual(G.Noche.palabra(N, f.id, ' Errores '), true);
  assert.match(G.Noche.textoFragmento(G.Noche.espec(N), f), /tiene errores/);
});

prueba('el tiempo avanza por acciones y amanece a las 06:00', () => {
  const G = cargar(), N = noche(G, 0, 31);
  assert.strictEqual(G.Noche.hora(N), '02:11');
  let S = G.Noche.gastar(N, 4, { apps: [] });
  assert.strictEqual(N.tic, 0); assert.strictEqual(G.Noche.hora(N), '02:15');
  S = G.Noche.gastar(N, 1, { apps: [] });
  assert.strictEqual(N.tic, 1); assert.ok(S.some(s => s[0] === 'tic'));
  let fin = false;
  for (let i = 0; i < 200 && !fin; i++) fin = G.Noche.gastar(N, 3, { apps: [] }).some(s => s[0] === 'amanecer' || s[0] === 'azul');
  assert.ok(fin && N.fin, 'la noche termina');
});

prueba('el eco copia archivos y las copias de un CHK tienen otra firma', () => {
  const G = cargar(), N = noche(G, 0, 4242), A = G.Archivos;
  const p = N.procs.find(q => q.anomalia === 'eco');
  const c = A.ver(p.carpeta), chk = A.crear('chk', c.id, 'PRUEBA.CHK', '', { firma: 'ABCD', integ: 100 });
  A.todosHijos(c.id).filter(n => n.id !== chk.id && !A.esCarpeta(n) && n.tipo !== 'exe').forEach(n => A.borrar(n.id));
  const S = [];
  G.Noche.tic(N, { apps: [] }, S);
  const copia = A.todos().find(n => n.eco && n.nombre.startsWith('PRUEBA'));
  assert.ok(copia, 'hay copia'); assert.notStrictEqual(copia.firma, 'ABCD');
  assert.ok(S.some(s => s[0] === 'suceso' && /Escritura/.test(s[3])), 'queda en el registro');
});

prueba('una anomalía finalizada vuelve, salvo que su origen esté en la papelera', () => {
  const G = cargar(), N = noche(G, 0, 8), A = G.Archivos, p = N.procs.find(q => q.tipo === 'anomalia');
  G.Noche.finalizar(N, p.pid); assert.ok(!p.vivo);
  for (let i = 0; i < G.Datos.RESPAWN; i++) G.Noche.tic(N, { apps: [] }, []);
  assert.ok(p.vivo, 'ha vuelto');
  G.Noche.finalizar(N, p.pid); A.tirar(A.ver(p.origen));
  for (let i = 0; i < G.Datos.RESPAWN + 2; i++) G.Noche.tic(N, { apps: [] }, []);
  assert.ok(!p.vivo, 'ya no vuelve');
});

prueba('finalizar el proceso Sistema es una pantalla azul; ada.exe no se puede cerrar', () => {
  const G = cargar(), N = noche(G, 4, 3);
  const h = N.procs.find(q => q.anomalia === 'huesped');
  assert.strictEqual(G.Noche.finalizar(N, h.pid).error, 'Acceso denegado.');
  const r = G.Noche.finalizar(N, N.procs.find(q => q.nombre === 'Sistema').pid);
  assert.ok(r.S.some(s => s[0] === 'azul')); assert.strictEqual(N.fin, 'azul');
});

prueba('el que no deja ver tapa nombres y se destapan al finalizarlo', () => {
  const G = cargar(), N = noche(G, 7, 321), A = G.Archivos, p = N.procs.find(q => q.anomalia === 'ciego');
  A.crear('texto', p.carpeta, 'visible.txt', 'hola', { integ: 100 });
  G.Noche.tic(N, { apps: [] }, []);
  assert.ok(A.todosHijos(p.carpeta).some(n => n.ciego), 'hay nombres tapados');
  G.Noche.finalizar(N, p.pid); G.Noche.tic(N, { apps: [] }, []);
  assert.ok(!A.todos().some(n => n.ciego), 'se destapan');
});

prueba('la memoria cuenta procesos y programas abiertos', () => {
  const G = cargar(), N = noche(G, 0, 12);
  const r0 = G.Noche.recursos(N, { apps: [] });
  assert.ok(r0.ram > 0 && r0.ram < r0.ramMax);
  assert.strictEqual(G.Noche.cabe(N, { apps: [] }, 4), null);
  assert.match(G.Noche.cabe(N, { apps: [{ ram: 14 }] }, 4), /memoria/);
  N.ajustes.memvirtual = true;
  assert.strictEqual(G.Noche.cabe(N, { apps: [{ ram: 10 }] }, 4), null);
  assert.ok(G.Noche.factor(N, { apps: [{ ram: 16 }] }) > 1, 'usar memoria virtual hace todo más lento');
});

prueba('la consola recorre el disco, copia con comodines y finaliza procesos', () => {
  const G = cargar(), N = noche(G, 1, 2024), A = G.Archivos, ctx = { cwd: 'd', J: J(G, N) };
  let r = G.Comandos.ejecutar('dir', ctx);
  assert.ok(r.salida.some(l => /WINDOWS/.test(l)));
  G.Comandos.ejecutar('cd "Documents and Settings\\e"', ctx);
  assert.strictEqual(A.ruta(ctx.cwd), 'D:\\Documents and Settings\\e');
  G.Comandos.ejecutar('cd ..', ctx); G.Comandos.ejecutar('cd \\FOUND.000', ctx);
  const antes = A.todosHijos('a').length, hay = A.todosHijos(ctx.cwd).filter(n => n.tipo === 'chk').length;
  r = G.Comandos.ejecutar('copy *.chk a:\\', ctx);
  assert.strictEqual(A.todosHijos('a').length - antes, hay);
  r = G.Comandos.ejecutar('kill svch0st.exe', ctx);
  assert.ok(r.salida[0].startsWith('Finalizado'));
  r = G.Comandos.ejecutar('trace svch0st.exe', ctx);
  assert.match(r.salida[0], /se carga desde D:/);
  r = G.Comandos.ejecutar('chkdsk "' + A.ruta(N.frg) + '"', ctx);
  assert.match(r.salida.join(' '), /Faltan/);
  assert.match(G.Comandos.ejecutar('patata', ctx).salida[0], /no es un comando/);
});

prueba('un script se ejecuta en cada tic', () => {
  const G = cargar(), N = noche(G, 1, 77), A = G.Archivos;
  const s = A.crear('texto', 'd', 'limpia.txt', 'rem mata el eco\nkill svch0st.exe');
  A.renombrar(s, 'limpia.bat'); assert.strictEqual(s.tipo, 'script');
  const p = G.Noche.lanzarScript(N, s), eco = N.procs.find(q => q.anomalia === 'eco');
  const S = []; G.Noche.tic(N, { apps: [] }, S);
  assert.ok(S.some(x => x[0] === 'script' && x[1] === p.pid));
  G.Comandos.tic(p, J(G, N));
  assert.ok(!eco.vivo, 'el script ha finalizado el eco');
});

prueba('la noche se guarda y se reanuda igual', () => {
  const G = cargar(), N = noche(G, 2, 6060);
  G.Noche.gastar(N, 37, { apps: [] });
  const copia = JSON.parse(JSON.stringify(N));
  const G2 = cargar(); G2.Archivos.montar('d', copia.nodos, () => {}); G2.Archivos.montar('a', copia.disquete, () => {});
  G.Noche.gastar(N, 23, { apps: [] }); G2.Noche.gastar(copia, 23, { apps: [] });
  assert.strictEqual(JSON.stringify(copia.procs), JSON.stringify(N.procs));
  assert.strictEqual(G2.Noche.hora(copia), G.Noche.hora(N));
  assert.strictEqual(copia.rng, N.rng);
});

prueba('las cintas de E. aparecen desde su capítulo y no se repiten si ya están en C:', () => {
  const G = cargar(), cintas = r => r.nodos.filter(n => n.video).map(n => n.video).sort().join();
  const cap = (c, extra = {}) => G.Volumen.generar(5, G.Campana.CAPITULOS[c], c + 1, { ...casaFalsa(c), ...extra });
  assert.strictEqual(cintas(cap(0)), '');
  // la cinta 01 está en Copias\2005, que no siempre existe: se busca una semilla donde esté
  const con = s => G.Volumen.generar(s, G.Campana.CAPITULOS[1], 2, casaFalsa(1)).nodos.some(n => n.video === 'c1');
  assert.ok([1, 2, 3, 4, 5, 6, 7, 8].some(con), 'la cinta 01 no aparece nunca en el capítulo 1');
  const ocho = cap(8, { especiales: ['restos', 'cintas'] });
  assert.ok(ocho.nodos.some(n => n.video === 'c4' && ocho.nodos.find(p => p.id === n.padre).nombre === 'RESTOS'));
  const carpeta = ocho.nodos.find(n => n.nombre === 'CINTAS');
  assert.ok(carpeta && carpeta.oculto && carpeta.clave === 'faro');
  assert.ok(!cap(8, { especiales: ['restos', 'cintas'], cintas: ['c4', 'c5'] }).nodos.some(n => n.video === 'c4' || n.video === 'c5'));
  // las opciones no gastan azar: sin cintas ni extras, el resto del disco es el mismo
  const sin = G.Volumen.generar(9, G.Campana.CAPITULOS[0], 1, casaFalsa(0));
  assert.ok(sin.nodos.every(n => !n.video));
});

prueba('los extras de la casa por fechas se ponen en el disco', () => {
  const G = cargar(), r = G.Volumen.generar(5, G.Campana.CAPITULOS[2], 3, { ...casaFalsa(2), extras: [['ada_docs', 'deseo.txt', 'texto', 1, 'hola']] });
  assert.ok(r.nodos.some(n => n.nombre === 'deseo.txt' && n.dato === 'hola'));
});

console.log(`\n${ok} pruebas superadas`);
