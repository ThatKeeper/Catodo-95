/* CATODO-95 · Noche: las reglas de una partida. Sin interfaz.
   El estado N es un objeto de datos puros (se guarda tal cual). Los archivos se tocan con Archivos,
   que en una noche tiene montados A: y D:. Cada función que hace avanzar el mundo devuelve una lista
   de sucesos S para que la integración los muestre:
     ['suceso', nivel, origen, texto]  ['aviso', titulo, texto]  ['cuelgue']  ['corte']  ['azul']
     ['amanecer']  ['script', pid]  ['nota', nodoId]  ['sonido', clave]  ['tic'] */
const Noche = (() => {
  const D = Datos, V = Volumen;
  const azar = N => V.azar(N), entero = (N, n) => V.entero(N, n), elegir = (N, l) => V.elegir(N, l);
  const hhmm = m => { m = Math.max(0, Math.floor(m)); return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };

  /* --- Crear --- */
  // casa: { capitulo, tiene(id), ram, disquete, ajustes, secuelas }
  function nueva(semilla, casa) {
    const libre = casa.capitulo >= Campana.CAPITULOS.length;
    const cap = libre ? Campana.LIBRES[semilla % Campana.LIBRES.length] : Campana.CAPITULOS[casa.capitulo];
    const g = V.generar(semilla, cap, casa.capitulo + 1, casa);
    const N = {
      v: 1, semilla, rng: g.rng, cap: cap.id, libre, nCap: casa.capitulo, frg: g.frg, firma: Archivos_ver(g, g.frg).firma,
      min: D.INICIO + (casa.secuelas?.includes('reloj') ? 30 : 0), desfase: 0, tic: 0, real: 0,
      estab: D.ESTAB, temp: D.TEMP_INICIO, avisoTemp: false, ramMax: casa.ram - (casa.secuelas?.includes('ram') ? 2 : 0),
      cond: [], ajustes: { overclock: false, memvirtual: false, seguro: false }, sai: !!casa.tiene('sai'),
      procs: [], sig: 100, notas: 0, palabras: {}, ventanas: [], fin: null, stats: { acciones: 0, kills: 0, reparados: 0 },
      nodos: g.nodos, disquete: V.disquete(casa.disquete), hallazgos: g.hallazgos,
    };
    D.SISTEMA.forEach(s => N.procs.push({ pid: N.sig += 4, tipo: 'sistema', nombre: s.nombre, ram: s.ram, cpu: s.cpu, prio: 'normal', vivo: true }));
    g.origenes.forEach(({ anomalia, nodo }) => {
      const d = D.ANOMALIAS[anomalia], n = g.nodos.find(x => x.id === nodo);
      N.procs.push({ pid: N.sig += 4, tipo: 'anomalia', anomalia, nombre: d.nombre, ram: d.ram, cpu: d.cpu, prio: 'normal', vivo: true, origen: nodo, carpeta: n.padre, edad: 0 });
    });
    // condiciones: ninguna la primera noche, luego una o dos
    if (casa.capitulo >= 1) {
      const c = V.barajar(N, Object.keys(D.CONDICIONES));
      const n = casa.capitulo >= 3 ? 1 + entero(N, 2) : entero(N, 2);
      N.cond = c.slice(0, n);
    }
    return N;
  }
  const Archivos_ver = (g, id) => g.nodos.find(n => n.id === id);
  const espec = N => (N.libre ? Campana.LIBRES : Campana.CAPITULOS).find(c => c.id === N.cap);

  /* --- Reloj --- */
  const reloj = N => N.min + N.desfase;
  const hora = N => hhmm(reloj(N));
  const restante = N => Math.max(0, D.FIN - reloj(N));

  /* --- Recursos. ctx = { apps: [{ app, ram, cpu }] } con las ventanas abiertas --- */
  const vivos = N => N.procs.filter(p => p.vivo);
  function recursos(N, ctx = { apps: [] }) {
    const apps = ctx.apps || [];
    const ram = vivos(N).reduce((s, p) => s + p.ram, 0) + apps.reduce((s, a) => s + a.ram, 0);
    const factorPrio = p => p.prio === 'baja' ? .5 : p.prio === 'alta' ? 1.5 : 1;
    const cpu = Math.round(vivos(N).reduce((s, p) => s + p.cpu * factorPrio(p), 0) + apps.length * 3);
    const ramMax = N.ajustes.seguro ? Math.min(8, N.ramMax) : N.ramMax;
    return { ram, ramMax, virtual: N.ajustes.memvirtual ? 8 : 0, cpu, temp: Math.round(N.temp), estab: Math.max(0, Math.round(N.estab)) };
  }
  // ¿Cabe un programa más? Devuelve null o el motivo
  function cabe(N, ctx, ram) {
    const r = recursos(N, ctx);
    if (r.ram + ram <= r.ramMax + r.virtual) return null;
    return `No queda memoria suficiente: hacen falta ${ram} MB y quedan ${Math.max(0, r.ramMax + r.virtual - r.ram)} MB. Cierra algún programa o finaliza un proceso.`;
  }
  function factor(N, ctx) {
    const r = recursos(N, ctx);
    let f = N.ajustes.overclock ? .75 : 1;
    if (r.ram > r.ramMax) f *= 1.5;
    if (r.cpu > 100) f *= 1.5;
    return f;
  }

  /* --- Paso del tiempo --- */
  function gastar(N, minutos, ctx) {
    const S = [];
    if (N.fin || !(minutos > 0)) return S;
    const m = minutos * factor(N, ctx);
    N.min += m; N.real += m; N.stats.acciones++;
    while (!N.fin && Math.floor((N.min - D.INICIO) / D.TIC) > N.tic) tic(N, ctx, S);
    if (!N.fin && reloj(N) >= D.FIN) { N.fin = 'amanecer'; S.push(['amanecer']); }
    return S;
  }

  const ver = id => Archivos.ver(id);
  const enD = n => n && Archivos.volumenDe(n.id) === 'd';
  const enPapelera = n => { for (let q = n; q; q = ver(q.padre)) if (q.id === 'papelera') return true; return false; };
  const carpetasD = () => Archivos.todos().filter(n => n.tipo === 'carpeta' && enD(n) && !enPapelera(n));
  const vecinas = c => carpetasD().filter(x => x.padre === c.id || x.id === c.padre);
  const archivosEn = id => Archivos.todosHijos(id).filter(n => !Archivos.esCarpeta(n));
  const ruta = id => Archivos.ruta(id);
  const log = (S, nivel, origen, texto) => S.push(['suceso', nivel, origen, texto]);

  /* Comportamiento de cada anomalía en su turno */
  const COMPORTA = {
    eco(N, p, S) {
      const c = ver(p.carpeta), l = archivosEn(p.carpeta).filter(n => n.tipo !== 'exe' && n.tipo !== 'carpeta');
      const destino = elegir(N, vecinas(c).concat(c));
      if (l.length && destino) {
        const o = elegir(N, l), extra = { eco: true };
        if (o.firma) extra.firma = V.firma(N); // la copia no es el dato: su firma no coincide
        if (o.tipo === 'fragmento') extra.falso = true;
        const copia = Archivos.copiar(o, destino.id, extra);
        if (destino.id !== o.padre) copia.nombre = Archivos.libre(o.nombre, destino.id, copia.id);
        log(S, 'aviso', p.nombre, `Escritura en ${ruta(destino.id)}: ${copia.nombre}`);
      }
      if (++p.edad % 3 === 0) { const v = vecinas(c); if (v.length) { p.carpeta = elegir(N, v).id; log(S, 'info', p.nombre, `Acceso a ${ruta(p.carpeta)}`); } }
    },
    hambre(N, p, S) {
      const c = ver(p.carpeta), l = archivosEn(p.carpeta).filter(n => n.id !== p.origen && n.tipo !== 'exe');
      if (!l.length) {
        const v = vecinas(c); if (!v.length) return;
        const dan = v.filter(x => x.corrupta);
        p.carpeta = elegir(N, dan.length ? dan : v).id;
        log(S, 'info', p.nombre, `Acceso a ${ruta(p.carpeta)}`);
        return;
      }
      const dan = l.filter(n => (n.integ ?? 100) < 100), o = elegir(N, dan.length ? dan : l);
      Archivos.borrar(o.id);
      if (o.tipo === 'sistema') N.estab -= 3;
      log(S, 'aviso', p.nombre, `Se han liberado ${o.tam || 1} KB en ${ruta(p.carpeta)}`);
      if (c.corrupta && dan.length && azar(N) < .5) { c.corrupta = false; log(S, 'info', p.nombre, `Sectores marcados como libres en ${ruta(c.id)}`); }
    },
    calor(N, p, S) { if (N.tic % 4 === 0) log(S, 'aviso', p.nombre, `Temperatura del procesador: ${Math.round(N.temp)} grados`); },
    reloj(N, p, S) {
      const d = elegir(N, [5, 5, 10, -5]);
      N.desfase += d;
      log(S, 'aviso', p.nombre, `Hora del sistema ajustada (${d > 0 ? '+' : ''}${d} min)`);
    },
    // tapa los nombres de su carpeta; al morir, se destapan solos en el tic siguiente
    ciego(N, p, S) {
      const l = archivosEn(p.carpeta).filter(n => !n.ciego);
      V.barajar(N, l).slice(0, 3).forEach(n => { n.ciego = true; });
      if (l.length) log(S, 'aviso', p.nombre, `Fallo de vídeo en ${ruta(p.carpeta)}`);
      if (++p.edad % 3 === 0) { const v = vecinas(ver(p.carpeta)); if (v.length) p.carpeta = elegir(N, v).id; }
    },
    huesped(N, p, S) {
      const notas = espec(N).notas || [];
      if (N.tic % 3 !== 1 || N.notas >= notas.length) return;
      let n = Archivos.todosHijos('d').find(x => x.nombre === 'ada.txt');
      if (!n) n = Archivos.crear('texto', 'd', 'ada.txt', '', { tam: 1, integ: 100 });
      n.dato = (n.dato ? n.dato + '\n\n' : '') + notas[N.notas++];
      Archivos.guardar();
      S.push(['nota', n.id]);
      log(S, 'info', 'ada.exe', 'Ha escrito en D:\\ada.txt');
    },
  };

  function tic(N, ctx, S) {
    N.tic++;
    S.push(['tic']);
    revivirSistema(N);
    const seguro = N.ajustes.seguro, an = vivos(N).filter(p => p.tipo === 'anomalia');
    // vuelven las anomalías finalizadas, si su archivo de origen sigue en el disco
    for (const p of N.procs) if (!p.vivo && p.tipo === 'anomalia' && N.tic >= p.vuelve) {
      const o = ver(p.origen);
      if (o && !enPapelera(o) && enD(o)) { p.vivo = true; p.carpeta = o.padre; p.edad = 0; log(S, 'error', p.nombre, `El proceso se ha reiniciado desde ${ruta(o.padre)}`); S.push(['sonido', 'anomalia']); }
      else p.vuelve = Infinity;
    }
    if (!seguro) for (const p of an) {
      if (!p.vivo || (p.prio === 'baja' && N.tic % 2)) continue;
      if (!ver(p.carpeta)) p.carpeta = 'd';
      COMPORTA[p.anomalia]?.(N, p, S);
      if (p.prio === 'alta') COMPORTA[p.anomalia]?.(N, p, S);
    }
    if (!seguro) for (const p of vivos(N).filter(p => p.tipo === 'script')) { S.push(['script', p.pid]); if (p.prio === 'alta') S.push(['script', p.pid]); }
    if (!an.some(p => p.vivo && p.anomalia === 'ciego')) Archivos.todos().forEach(n => { if (n.ciego) delete n.ciego; });
    // el daño se extiende por las carpetas vecinas y estropea archivos
    const helado = an.some(p => p.vivo && p.anomalia === 'calor');
    if (!seguro) {
      const dan = carpetasD().filter(c => c.corrupta);
      for (const c of dan) {
        const l = archivosEn(c.id).filter(n => n.integ !== undefined && n.integ > 0);
        if (l.length) {
          const o = elegir(N, l); o.integ = Math.max(0, o.integ - 20);
          if (o.integ === 0) log(S, 'error', 'Disco', `Sector ilegible: ${ruta(o.id)}`);
          if (o.id === N.frg && o.integ <= 40) S.push(['aviso', 'Daño en el fragmento', `${o.nombre} está en una zona dañada. Sácalo de ahí.`]);
        }
        if (!helado && azar(N) < .12 + .02 * Math.min(4, N.nCap)) {
          const v = vecinas(c).filter(x => !x.corrupta);
          if (v.length) { const x = elegir(N, v); x.corrupta = true; log(S, 'error', 'Disco', `Daño detectado en ${ruta(x.id)}`); }
        }
      }
      Archivos.guardar();
    }
    // temperatura y estabilidad
    const r = recursos(N, ctx), ven = (ctx?.apps || []).length;
    let objetivo = 30 + r.cpu * .5 + (N.ajustes.overclock ? 15 : 0) + (N.cond.includes('ventilador') ? 15 : 0);
    if (an.some(p => p.vivo && p.anomalia === 'calor')) objetivo += Math.max(0, ven - 2) * 6;
    N.temp += (objetivo - N.temp) * .35;
    if (r.cpu > 100) N.estab -= 1;
    if (r.ram > r.ramMax) N.estab -= .5;
    if (N.temp >= D.TEMP_AVISO && !N.avisoTemp) { N.avisoTemp = true; S.push(['aviso', 'Temperatura alta', `El procesador está a ${Math.round(N.temp)} grados. A ${D.TEMP_CUELGUE} el equipo se cuelga.`]); }
    if (N.temp < D.TEMP_AVISO - 8) N.avisoTemp = false;
    if (N.temp >= D.TEMP_CUELGUE) { N.estab -= 15; N.temp = 68; S.push(['cuelgue']); log(S, 'error', 'Sistema', 'El sistema ha dejado de responder.'); }
    if (N.cond.includes('tormenta') && azar(N) < .06) {
      if (N.sai) log(S, 'info', 'SAI', 'Corte de luz. El SAI mantiene el equipo encendido.');
      else { N.estab -= 10; S.push(['corte']); log(S, 'error', 'Sistema', 'El equipo se apagó de forma inesperada.'); }
    }
    if (N.estab <= 0) { N.estab = 0; N.fin = 'azul'; S.push(['azul']); }
  }

  /* --- Acciones sobre procesos --- */
  function finalizar(N, pid) {
    const p = N.procs.find(q => q.pid === pid && q.vivo), S = [];
    if (!p) return { error: 'El proceso ya no existe.', S };
    if (p.tipo === 'anomalia' && Datos.ANOMALIAS[p.anomalia].intocable) return { error: 'Acceso denegado.', S };
    const s = Datos.SISTEMA.find(x => x.nombre === p.nombre);
    if (s?.critico) { N.estab = 0; N.fin = 'azul'; S.push(['azul']); return { S }; }
    p.vivo = false; N.stats.kills++;
    if (p.tipo === 'anomalia') { p.vuelve = N.tic + Datos.RESPAWN; log(S, 'info', 'Administrador de tareas', `Finalizado ${p.nombre}`); }
    if (s?.reinicia) { N.estab -= s.castigo; p.vuelve = N.tic + 1; S.push(['explorer']); }
    if (p.tipo === 'sistema') { if (s?.reinicia) p.reinicia = true; log(S, 'aviso', 'Administrador de tareas', `Finalizado ${p.nombre}`); }
    if (p.tipo === 'script') N.procs = N.procs.filter(q => q !== p);
    if (N.estab <= 0) { N.estab = 0; N.fin = 'azul'; S.push(['azul']); }
    return { S };
  }
  // el explorer.exe vuelve solo al tic siguiente
  function revivirSistema(N) { for (const p of N.procs) if (!p.vivo && p.reinicia && N.tic >= p.vuelve) { p.vivo = true; p.reinicia = false; } }
  function prioridad(N, pid, prio) { const p = N.procs.find(q => q.pid === pid); if (p) p.prio = prio; }
  function lanzarScript(N, nodo) {
    const p = { pid: N.sig += 4, tipo: 'script', nombre: nodo.nombre, nodo: nodo.id, ram: 1, cpu: 8, prio: 'normal', vivo: true, linea: 0 };
    N.procs.push(p); return p;
  }

  /* --- Fragmentos --- */
  // Reúne los sectores que estén en la misma carpeta con la firma correcta
  function reparar(N, id) {
    const f = ver(id);
    if (!f || f.tipo !== 'fragmento') return 'No es un fragmento.';
    if (f.falso) return 'Este archivo es una copia: no tiene sectores que reparar.';
    if (!f.integ) return 'El fragmento está ilegible.';
    const aqui = archivosEn(f.padre).filter(n => n.tipo === 'chk' && n.integ > 0);
    let n = 0;
    for (const s of f.sectores) if (s.tipo === 'chk' && !s.ok) {
      const c = aqui.find(x => x.firma === s.firma);
      if (c) { s.ok = true; n++; Archivos.borrar(c.id); }
    }
    N.stats.reparados += n; Archivos.guardar();
    const faltan = f.sectores.filter(s => !s.ok).length;
    if (!n) return `No hay ningún sector con la firma correcta en esta carpeta. ${faltan ? 'Faltan: ' + faltantes(f) : ''}`;
    return `${n === 1 ? 'Se ha recuperado 1 sector' : `Se han recuperado ${n} sectores`}. ${faltan ? 'Faltan: ' + faltantes(f) : 'El fragmento está completo.'}`;
  }
  const faltantes = f => f.sectores.filter(s => !s.ok).map(s => s.tipo === 'chk' ? s.firma : 'una palabra').join(', ');
  function palabra(N, id, intento) {
    const f = ver(id), cap = espec(N), s = f?.sectores.find(x => x.tipo === 'palabra');
    if (!s || s.ok || !cap.palabra) return false;
    const limpio = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    if (limpio(intento) !== limpio(cap.palabra.palabra)) return false;
    s.ok = true; Archivos.guardar(); return true;
  }
  const completo = f => !!f && !f.falso && f.sectores.every(s => s.ok) && f.integ > 0;
  // Texto tal como se ve: lo que falta, como sector dañado; lo estropeado, con ░
  function textoFragmento(cap, f) {
    if (!f) return '';
    if (f.falso) return '░░░░░░░░░░░░░░░░░░░░\n\n(Este archivo está vacío. Solo tiene el nombre.)';
    const trozos = Volumen.partes(cap), chk = f.sectores.filter(s => s.tipo === 'chk'), pal = f.sectores.find(s => s.tipo === 'palabra');
    let t = trozos.map((s, i) => i === 0 || chk[i - 1]?.ok ? s : `\n[░░░░ sector ${chk[i - 1].firma} perdido ░░░░]\n`).join('');
    t = t.replace(/\{([^}]+)\}/g, (_, w) => pal?.ok ? w : '[' + '?'.repeat(w.length) + ']');
    return estropear(t, f.integ ?? 100, f.id);
  }
  function estropear(t, integ, sal = '') {
    if (integ >= 100) return t;
    let h = 0; for (const ch of String(sal)) h = h * 31 + ch.charCodeAt(0) | 0;
    return [...t].map((ch, i) => /[a-záéíóúñ0-9]/i.test(ch) && ((Math.imul(i + h, 2654435761) >>> 0) % 100) >= integ ? '░' : ch).join('');
  }

  return { nueva, espec, reloj, hora, hhmm, restante, recursos, cabe, factor, gastar, tic, finalizar, revivirSistema, prioridad, lanzarScript, reparar, faltantes, palabra, completo, textoFragmento, estropear, vivos };
})();
if (typeof module !== 'undefined') module.exports = Noche;
