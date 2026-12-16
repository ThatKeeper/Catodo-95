/* CATODO-95 · Comandos de la consola CATODO.COM y de los scripts .bat.
   Comandos.ejecutar(linea, ctx) -> { salida: [líneas], coste: minutos }
   ctx = { cwd: id de carpeta, J: el juego (js/nucleo/juego.js), script: true si lo ejecuta un .bat }
   Los comandos no inventan nada: hacen lo mismo que el explorador o el administrador de tareas. */
const Comandos = (() => {
  const A = () => Archivos, C = () => Datos.COSTES;
  const may = s => s.toLowerCase();
  // Parte una línea respetando las comillas
  const partir = s => (s.match(/"[^"]*"|\S+/g) || []).map(x => x.replace(/^"|"$/g, ''));
  const comodin = p => new RegExp('^' + p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i');

  // Resuelve una ruta a una lista de nodos (más de uno si hay comodines)
  function resolver(ruta, cwd, todos = true) {
    if (!ruta) return [A().ver(cwd)].filter(Boolean);
    ruta = ruta.replace(/\//g, '\\');
    let base = cwd, resto = ruta;
    const m = ruta.match(/^([a-z]):\\?(.*)$/i);
    if (m) { base = may(m[1]); resto = m[2]; if (!A().ver(base) || A().ver(base).tipo !== 'disco') return []; }
    else if (ruta.startsWith('\\')) { base = A().raiz(cwd); resto = ruta.slice(1); }
    let actual = [A().ver(base)].filter(Boolean);
    const trozos = resto.split('\\').filter(Boolean);
    trozos.forEach((t, i) => {
      const ult = i === trozos.length - 1;
      actual = actual.flatMap(n => {
        if (t === '.') return [n];
        if (t === '..') return n.padre && n.padre !== 'papelera' ? [A().ver(n.padre)] : [n];
        const hijos = A().todosHijos(n.id).filter(h => todos || !h.oculto);
        return /[*?]/.test(t) && ult ? hijos.filter(h => comodin(t).test(h.nombre)) : hijos.filter(h => may(h.nombre) === may(t));
      });
    });
    return actual.filter(Boolean);
  }
  const uno = (ruta, cwd) => resolver(ruta, cwd)[0];
  const kb = n => `${Math.max(1, Math.round(A().tamano(n.id)))} KB`;

  const AYUDA = [
    'Comandos de CATODO.COM',
    '',
    'dir [ruta] [/a]     lista una carpeta (/a: también lo oculto)',
    'cd ruta             entra en una carpeta (cd .. sube)',
    'a: c: d:            cambia de unidad',
    'type archivo        muestra un archivo de texto',
    'copy origen destino copia (admite *.chk)',
    'move origen destino mueve',
    'del archivo         envía a la papelera',
    'ren archivo nombre  cambia el nombre',
    'md nombre           crea una carpeta',
    'firma archivo       muestra la firma de un archivo',
    'chkdsk archivo      sectores que le faltan a un fragmento',
    'reparar archivo     junta los sectores de su carpeta',
    'scan [ruta]         estado de una zona del disco',
    'buscar texto        busca archivos por el nombre',
    'tasklist            lista los procesos',
    'kill nombre|pid     finaliza un proceso',
    'trace nombre|pid    carpeta de origen de un proceso',
    'abrir carpeta clave abre una carpeta protegida',
    'start script.bat    ejecuta un script en segundo plano',
    'hora  cls  ver  ayuda',
  ];

  function ejecutar(linea, ctx) {
    const J = ctx.J, N = J?.noche, out = [], p = partir(linea.trim());
    let coste = 0;
    if (!p.length || /^(rem|::)/i.test(p[0])) return { salida: [], coste: 0 };
    const cmd = may(p[0]), args = p.slice(1), banderas = args.filter(a => a.startsWith('/')).map(may), pos = args.filter(a => !a.startsWith('/'));
    const di = s => out.push(s);
    const proceso = q => N && (N.procs.find(x => x.vivo && String(x.pid) === q) || N.procs.find(x => x.vivo && may(x.nombre) === may(q)) || N.procs.find(x => may(x.nombre) === may(q)));
    const noNoche = () => { di('Solo funciona durante una sesión nocturna.'); };
    const bloqueada = n => J?.bloqueada?.(n);

    if (/^[a-z]:$/i.test(cmd)) {
      const r = may(cmd[0]); if (!A().ver(r) || A().ver(r).tipo !== 'disco') di('La unidad no está lista.'); else ctx.cwd = r;
      return { salida: out, coste: 0 };
    }
    switch (cmd) {
      case 'ayuda': case 'help': case '?': AYUDA.forEach(di); break;
      case 'ver': di('CATODO.COM versión 1.0'); di('Intérprete de comandos para Catodo-95'); break;
      case 'cls': return { salida: [], coste: 0, cls: true };
      case 'echo': di(args.join(' ')); break;
      case 'hora': case 'time': di(N ? `Son las ${Noche.hora(N)}. Amanece a las 06:00.` : 'No hay ninguna sesión abierta.'); break;
      case 'dir': case 'ls': {
        const n = uno(pos[0], ctx.cwd);
        if (!n) { di('No se encuentra la ruta.'); break; }
        if (bloqueada(n)) { di('Acceso denegado: carpeta protegida.'); break; }
        const l = A().esCarpeta(n) ? A().todosHijos(n.id).filter(h => !h.oculto || banderas.includes('/a')) : [n];
        di(` Directorio de ${A().ruta(n.id)}`); di('');
        l.forEach(h => di(`${A().esCarpeta(h) ? '<DIR>   ' : kb(h).padStart(8)}  ${J?.nombre ? J.nombre(h) : h.nombre}${h.oculto ? '  (oculto)' : ''}${h.corrupta ? '  (dañada)' : ''}`));
        if (!l.length) di('(vacía)');
        if (n.capacidad) di(`${Math.max(0, n.capacidad - A().tamano(n.id))} KB libres`);
        coste = C().comando; break;
      }
      case 'cd': case 'chdir': {
        if (!pos[0]) { di(A().ruta(ctx.cwd)); break; }
        const n = uno(pos[0], ctx.cwd);
        if (!n || !A().esCarpeta(n)) { di('No se encuentra la ruta.'); break; }
        if (bloqueada(n)) { di('Acceso denegado: carpeta protegida. Usa abrir carpeta clave.'); break; }
        ctx.cwd = n.id; coste = J?.explorar?.(n, true) || 0; break;
      }
      case 'abrir': case 'unlock': {
        const n = uno(pos[0], ctx.cwd);
        if (!n || !A().esCarpeta(n)) { di('No se encuentra la carpeta.'); break; }
        di(J?.desbloquear?.(n, pos[1] || '') ? 'Carpeta abierta.' : 'Contraseña incorrecta.'); coste = C().comando; break;
      }
      case 'type': case 'cat': {
        const n = uno(pos[0], ctx.cwd);
        if (!n || A().esCarpeta(n)) { di('No se encuentra el archivo.'); break; }
        (J?.leer?.(n) ?? n.dato ?? '').split('\n').forEach(di); coste = C().abrir; break;
      }
      case 'firma': {
        const n = uno(pos[0], ctx.cwd);
        if (!n) { di('No se encuentra el archivo.'); break; }
        di(n.firma ? `${n.nombre}: firma ${n.firma}` : `${n.nombre}: sin firma`); coste = C().comando; break;
      }
      case 'copy': case 'copiar': case 'move': case 'mover': {
        const mover = cmd.startsWith('m'), l = resolver(pos[0], ctx.cwd).filter(n => n.padre), d = uno(pos[1] || '.', ctx.cwd);
        if (!l.length) { di('No se encuentra el archivo.'); break; }
        if (!d || !A().esCarpeta(d)) { di('No se encuentra el destino.'); break; }
        for (const n of l) {
          const r = J ? J.trasladar(n, d, mover) : (mover ? A().mover(n, d.id) : A().copiar(n, d.id));
          if (typeof r === 'string') { di(`${n.nombre}: ${r}`); continue; }
          di(`${mover ? 'Movido' : 'Copiado'}: ${n.nombre}`); coste += J ? J.costeTraslado(n, d, mover) : 0;
        }
        break;
      }
      case 'del': case 'erase': case 'borrar': {
        const l = resolver(pos[0], ctx.cwd).filter(n => n.padre && n.id !== 'papelera');
        if (!l.length) { di('No se encuentra el archivo.'); break; }
        l.forEach(n => { J ? J.tirar(n) : A().tirar(n); di(`A la papelera: ${n.nombre}`); coste += C().tirar; });
        break;
      }
      case 'ren': case 'rename': {
        const n = uno(pos[0], ctx.cwd);
        if (!n || !pos[1]) { di('Uso: ren archivo nombre-nuevo'); break; }
        A().renombrar(n, pos[1]); di(`Ahora se llama ${n.nombre}`); coste = C().renombrar; break;
      }
      case 'md': case 'mkdir': {
        if (!pos[0]) { di('Uso: md nombre'); break; }
        const n = A().crear('carpeta', ctx.cwd, pos[0]); n.visto = true; di(`Creada ${n.nombre}`); coste = C().crear; break;
      }
      case 'chkdsk': {
        const n = uno(pos[0], ctx.cwd);
        if (!n) { di('No se encuentra el archivo.'); break; }
        di(`${n.nombre}`); di(`  firma ${n.firma || '----'}   integridad ${n.integ ?? 100}%${n.integ === 0 ? ' (ilegible)' : ''}`);
        if (n.tipo === 'fragmento') di(n.falso ? '  Es una copia sin datos.' : n.sectores.every(s => s.ok) ? '  Todos los sectores están en su sitio.' : '  Faltan: ' + Noche.faltantes(n));
        coste = C().chkdsk; break;
      }
      case 'reparar': case 'repair': {
        if (!N) { noNoche(); break; }
        const n = uno(pos[0], ctx.cwd);
        if (!n) { di('No se encuentra el archivo.'); break; }
        di(Noche.reparar(N, n.id)); coste = C().reparar; break;
      }
      case 'scan': case 'escanear': {
        if (!N) { noNoche(); break; }
        const n = uno(pos[0], ctx.cwd);
        if (!n || !A().esCarpeta(n)) { di('No se encuentra la ruta.'); break; }
        const rec = (c, s) => {
          const act = Noche.vivos(N).filter(p => p.carpeta === c.id).map(p => p.nombre).join(', ');
          di(`${s}${c.nombre}${c.corrupta ? '  DAÑADA' : ''}${act ? '  actividad: ' + act : ''}`);
          if (s.length < 4) A().todosHijos(c.id).filter(A().esCarpeta).forEach(h => rec(h, s + '  '));
        };
        rec(n, ''); coste = C().scan; break;
      }
      case 'buscar': case 'find': {
        if (!pos[0]) { di('Uso: buscar texto'); break; }
        const l = A().todos().filter(n => n.padre && !n.ciego && may(n.nombre).includes(may(pos.join(' '))) && (!n.oculto || banderas.includes('/a')) && !(J?.bloqueada?.(A().ver(n.padre))));
        l.slice(0, 12).forEach(n => di(A().ruta(n.id)));
        di(l.length ? `${l.length} encontrados.` : 'No se ha encontrado nada.'); coste = C().buscar; break;
      }
      case 'tasklist': case 'tareas': {
        if (!N) { noNoche(); break; }
        di(' PID   MEMORIA  NOMBRE');
        J.procesos().forEach(p => di(`${String(p.pid).padStart(4)}   ${String(p.ram).padStart(3)} MB  ${p.nombre}`));
        break;
      }
      case 'kill': case 'taskkill': case 'finalizar': {
        if (!N) { noNoche(); break; }
        const p = proceso(pos[0] || '');
        if (!p || !p.vivo) { di('No hay ningún proceso con ese nombre.'); break; }
        const r = J.finalizar(p.pid);
        di(r || `Finalizado ${p.nombre} (${p.pid})`); coste = C().finalizar; break;
      }
      case 'trace': case 'rastrear': {
        if (!N) { noNoche(); break; }
        const p = proceso(pos[0] || '');
        if (!p) { di('No hay ningún proceso con ese nombre.'); break; }
        const o = p.origen && A().ver(p.origen);
        di(o ? `${p.nombre} se carga desde ${A().ruta(o.padre)}` : `${p.nombre}: no tiene archivo de origen en el disco.`);
        if (p.carpeta && p.vivo) di(`Ahora está trabajando en ${A().ruta(p.carpeta)}`);
        coste = C().trace; break;
      }
      case 'start': case 'ejecutar': case 'run': {
        const n = uno(pos[0], ctx.cwd);
        if (!n || n.tipo !== 'script') { di('No es un script (.bat).'); break; }
        if (ctx.script) { di('Un script no puede lanzar otro.'); break; }
        const r = J?.lanzar(n); di(typeof r === 'string' ? r : `${n.nombre} se ejecuta en segundo plano.`); coste = C().script; break;
      }
      default: di(`"${p[0]}" no es un comando. Escribe ayuda.`);
    }
    return { salida: out, coste };
  }

  // Un tic de un script: ejecuta todas sus líneas (como mucho 6), sin coste de tiempo para el jugador
  function tic(p, J) {
    const n = Archivos.ver(p.nodo);
    if (!n) return ['El archivo del script ya no existe.'];
    const ctx = { cwd: n.padre && Archivos.ver(n.padre) ? n.padre : 'd', J, script: true }, salida = [];
    n.dato.split('\n').map(s => s.trim()).filter(s => s && !/^(rem|::)/i.test(s)).slice(0, 6).forEach(l => salida.push(...ejecutar(l, ctx).salida));
    return salida;
  }
  return { ejecutar, tic, resolver, partir, AYUDA };
})();
if (typeof module !== 'undefined') module.exports = Comandos;
