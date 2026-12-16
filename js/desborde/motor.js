/* DESBORDE · Motor: todas las reglas, sin nada de interfaz.
   La partida (P) es un objeto de datos puros, así que se guarda tal cual y se puede probar con Node.
   Cada acción modifica P y devuelve un texto si no se pudo hacer. D.ejecutar devuelve además
   la lista de sucesos (x.ev) que la vista reproduce como animación.

   P.fase:  elegir -> juego -> cobro -> tienda (-> paquete) (-> evento) -> elegir ...   o   fin */
(D => {
  const BASE = {
    ranuras: 5, mano: 8, ejec: 4, purgas: 3, ram: 8, ops: 2, estante: 3,
    turbo: 50, critico: 80, limite: 100, multTurbo: 1.25, multCritico: 1.5, calorCarta: 6, factorCalor: 1, calorMin: 0, calorInicio: 0, enfriaPurga: 20,
    paso: 1, minEspejo: 4, cuota: 1, multFijo: 1, ocultas: 0, menosCr: 0,
  };
  D.SECTORES = 6;
  const CUOTAS = [240, 750, 2200, 6500, 19000, 50000], ETAPA = [1, 1.45, 2];
  const PAGA = [4, 5, 7];

  /* --- Azar con semilla: el estado vive en la partida --- */
  D.azar = P => {
    P.rng = P.rng + 0x6D2B79F5 | 0;
    let t = Math.imul(P.rng ^ P.rng >>> 15, 1 | P.rng);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  D.entero = (P, n) => Math.floor(D.azar(P) * n);
  D.elegir = (P, a) => a[D.entero(P, a.length)];
  D.barajar = (P, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = D.entero(P, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function pesado(P, lista, peso) {
    let t = D.azar(P) * lista.reduce((s, k) => s + peso(k), 0);
    for (const k of lista) if ((t -= peso(k)) < 0) return k;
    return lista[lista.length - 1];
  }
  const copia = o => JSON.parse(JSON.stringify(o));
  const libre = (P, id) => !P.veto.includes(id);

  /* --- Cartas y mazo --- */
  D.nuevaCarta = (P, v, t, f = null, e = null) => { const c = { id: P.sig++, v, t, f, e }; P.cartas[c.id] = c; return c; };
  D.cartaAzar = (P, { min = 0, max = 15, formato = 0, especial = 0 }) => {
    if (D.azar(P) < especial) return D.nuevaCarta(P, 0, null, null, D.elegir(P, Object.keys(D.ESPECIALES)));
    const f = Object.keys(D.FORMATOS).filter(k => !D.FORMATOS[k].malo);
    return D.nuevaCarta(P, min + D.entero(P, max - min + 1), D.elegir(P, Object.keys(D.TIPOS)), D.azar(P) < formato ? D.elegir(P, f) : null);
  };
  // Una carta recién creada fuera de ronda entra sola al barajar; dentro de una ronda hay que ponerla en el mazo
  D.alMazo = (P, c) => { if (P.fase === 'juego') P.robo.splice(D.entero(P, P.robo.length + 1), 0, c.id); };
  D.corromper = (P, n) => D.barajar(P, Object.values(P.cartas).filter(c => c.f !== 'corrupta' && !c.e)).slice(0, n).forEach(c => { c.f = 'corrupta'; });
  D.destruir = (P, id) => {
    const c = P.cartas[id];
    if (!c) return;
    if (!c.temporal) for (const p of D.activos(P)) if (D.def(p).destruida?.(P, p, c)) { // se salva: al descarte
      for (const z of ['mano', 'bus', 'robo', 'descarte']) P[z] = P[z].filter(k => k !== id);
      P.descarte.push(id);
      return;
    }
    for (const z of ['mano', 'bus', 'robo', 'descarte']) P[z] = P[z].filter(k => k !== id);
    delete P.cartas[id];
    P.stats.destruidas++;
  };

  /* --- Programas --- */
  D.def = p => D.PROGRAMAS[p.id === 'emulador' && p.d.copia ? p.d.copia : p.id];
  D.ramDe = p => p.ram ?? D.PROGRAMAS[p.id].ram;
  D.ramUsada = P => P.programas.reduce((s, p) => s + D.ramDe(p), 0);
  D.activos = P => P.programas.filter(p => !(P.fase === 'juego' && P.ronda?.bloq === p.uid));
  D.ponerPrograma = (P, id) => { const p = { id, uid: P.sig++, d: copia(D.PROGRAMAS[id].d || {}) }; P.programas.push(p); return p; };
  D.quitarPrograma = (P, uid) => { P.programas = P.programas.filter(p => p.uid !== uid); };
  D.programaAzar = (P, { r, ram = 99, salvo = [] } = {}) => {
    const l = Object.keys(D.PROGRAMAS).filter(id => { const d = D.PROGRAMAS[id]; return libre(P, 'p:' + id) && d.ram <= ram && (!r || d.r === r) && !salvo.includes(id) && !P.programas.some(p => p.id === id); });
    if (!l.length) return null;
    // primero la rareza y luego el programa, para que haber desbloqueado muchos no cambie las proporciones
    const rar = pesado(P, [...new Set(l.map(id => D.PROGRAMAS[id].r))], k => D.RAREZAS[k].peso);
    return D.elegir(P, l.filter(id => D.PROGRAMAS[id].r === rar));
  };
  D.valorVenta = p => Math.max(1, Math.floor(D.PROGRAMAS[p.id].coste / 2));

  D.opAzar = (P, salvo = []) => pesado(P, Object.keys(D.OPERACIONES).filter(id => !salvo.includes(id)), id => ({ c: 10, p: 6, r: 2.5 })[D.OPERACIONES[id].rareza]);
  D.ponerOp = (P, id) => { if (P.ops.length >= D.reglas(P).ops) return false; P.ops.push(id); return true; };
  D.raroAzar = P => { const l = Object.keys(D.RAROS).filter(id => !P.raros.includes(id)); return l.length ? D.elegir(P, l) : null; };
  D.tomarRaro = (P, id) => { P.raros.push(id); D.RAROS[id].toma?.(P); };

  /* --- Reglas vigentes en este momento --- */
  // Anomalías activas. El Cortafuegos las apaga en la primera ejecución.
  D.jefes = P => {
    if (P.fase !== 'juego' || P.etapa !== 2 || (P.ronda.turno === 0 && P.programas.some(p => p.id === 'cortafuegos'))) return [];
    return P.jefes.map(id => D.ANOMALIAS[id]);
  };
  const tarea = P => P.fase === 'juego' && P.etapa < 2 ? D.TAREAS[P.tarea] : null;
  D.reglas = P => {
    const r = { ...BASE }, ap = (d, p) => d?.reglas?.(r, P, p);
    ap(D.EQUIPOS[P.equipo]);
    for (let i = 0; i <= P.dif; i++) ap(D.DIFICULTADES[i]);
    if (P.desafio) ap(D.DESAFIOS[P.desafio]);
    for (const id in P.hw) for (let i = 0; i < P.hw[id]; i++) ap(D.HARDWARE[id]);
    P.temp.forEach(t => ap(D.HARDWARE[t.id]));
    P.raros.forEach(id => ap(D.RAROS[id]));
    ap(tarea(P)); D.jefes(P).forEach(j => ap(j));
    D.activos(P).forEach(p => { if (!(r.sinComunes && D.PROGRAMAS[p.id].r === 'c')) ap(D.def(p), p); });
    r.mano = Math.max(3, r.mano); r.ranuras = Math.max(2, r.ranuras); r.ejec = Math.max(1, r.ejec);
    r.purgas = r.sinPurgas ? 0 : Math.max(0, r.purgas);
    return r;
  };
  const funcionan = (P, r) => D.activos(P).filter(p => !(r.sinComunes && D.PROGRAMAS[p.id].r === 'c'));

  /* --- Detección de patrones --- */
  const fusion = { dato: 'dato', senal: 'dato', archivo: 'archivo', proceso: 'archivo' };
  function mirar(vals, tipos, r) {
    const n = vals.length, out = [];
    if (!n) return out;
    // valores iguales
    const c = Object.values(vals.reduce((m, v) => { m[v] = (m[v] || 0) + 1; return m; }, {})).sort((a, b) => b - a);
    const ig = c[0] >= 5 ? 'saturacion' : c[0] === 4 ? 'clonacion' : c[0] === 3 && c[1] >= 2 ? 'ensamblado' : c[0] === 3 ? 'respaldo' : c[0] === 2 && c[1] === 2 ? 'doble' : c[0] === 2 ? 'copia' : null;
    if (ig) out.push(ig);
    // valores seguidos en el orden del bus
    let largo = 1, act = 1, dir = 0;
    for (let i = 1; i < n; i++) {
      const d = vals[i] - vals[i - 1], s = Math.sign(d);
      if (d && Math.abs(d) <= r.paso) { act = s === dir ? act + 1 : 2; dir = s; } else { act = 1; dir = 0; }
      largo = Math.max(largo, act);
    }
    if (largo >= 3) out.push(largo >= 5 ? 'barrido' : largo === 4 ? 'cadena' : 'secuencia');
    if (n >= r.minEspejo && vals.every((v, i) => v === vals[n - 1 - i])) out.push('palindromo');
    // tipos (null = comodín)
    const t = tipos.map(k => k && r.fusionTipos ? fusion[k] : k), com = t.filter(k => !k).length, dist = [...new Set(t.filter(Boolean))];
    const mayor = Math.max(0, ...dist.map(k => t.filter(j => j === k).length)) + com;
    const alterna = () => { if (n < 4) return false; const a = t.filter((k, i) => k && i % 2 === 0), b = t.filter((k, i) => k && i % 2); return new Set(a).size <= 1 && new Set(b).size <= 1 && !(a.length && b.length && a[0] === b[0]); };
    if (mayor >= 5) out.push('flujo');
    else if (mayor >= 4) out.push('canal');
    else if (alterna()) out.push('intercalado');
    else if (!r.fusionTipos && n >= 4 && dist.length + com >= 4) out.push('paquete');
    if (n >= 3 && vals.reduce((a, b) => a + b, 0) === 32) out.push('byte');
    if (palabraEn(vals)) out.push('palabra');
    if (out.includes('barrido') && out.includes('flujo')) out.push('nucleo');
    return r.vetaGrupo ? out.filter(id => D.PATRONES[id].grupo !== r.vetaGrupo) : out;
  }
  function palabraEn(vals) {
    const s = vals.map(v => D.HEX[v]).join('');
    for (let l = s.length; l >= 3; l--) for (let i = 0; i + l <= s.length; i++) if (D.PALABRAS[s.substr(i, l)]) return D.PALABRAS[s.substr(i, l)];
    return null;
  }
  const nivel = (P, id, r) => r?.nivel1 ? 1 : 1 + Math.floor((P.niveles[id] || 0) / D.USOS_NIVEL);
  D.nivel = P => id => nivel(P, id);
  D.valorPatron = (P, id, r) => { const d = D.PATRONES[id], k = 1 + (nivel(P, id, r) - 1) * .5; return { b: Math.round(d.b * k), c: Math.round(d.c * k) }; };

  // Devuelve { vals: valor efectivo de cada carta (null si no tiene), patrones, palabra }
  D.analizar = (P, cartas, r) => {
    const vals = cartas.map(c => c.e || c.f === 'corrupta' ? null : r.invertido ? 15 - c.v : c.v), eq = cartas.map((c, i) => c.e === 'equis' ? i : -1).filter(i => i >= 0);
    const resolver = v => {
      const w = v.slice();
      cartas.forEach((c, i) => { if (c.f === 'enlazada' && !c.e) for (let j = i - 1; j >= 0; j--) if (w[j] !== null) { w[i] = w[j]; break; } });
      const idx = cartas.map((c, i) => i).filter(i => w[i] !== null);
      const pv = idx.map(i => w[i]);
      return { vals: w, patrones: mirar(pv, idx.map(i => cartas[i].e || cartas[i].f === 'cifrada' ? null : cartas[i].t), r), palabra: palabraEn(pv) };
    };
    if (!eq.length) return resolver(vals);
    let mejor = null, nota = -1;
    const prueba = k => {
      if (k === Math.min(2, eq.length)) {
        for (let j = k; j < eq.length; j++) vals[eq[j]] = vals[eq[0]];
        const a = resolver(vals), s = a.patrones.reduce((t, id) => { const q = D.valorPatron(P, id, r); return { b: t.b + q.b, c: t.c + q.c }; }, { b: a.vals.reduce((t, v) => t + (v || 0), 0), c: 1 });
        if (s.b * s.c > nota) { nota = s.b * s.c; mejor = a; }
        return;
      }
      for (let v = 0; v < 16; v++) { vals[eq[k]] = v; prueba(k + 1); }
    };
    prueba(0);
    return mejor;
  };

  /* --- Ejecutar el bus --- */
  D.simular = P => D.ejecutar(copia(P), true);
  D.noSePuede = (P, r = D.reglas(P)) => {
    if (P.fase !== 'juego') return 'No hay ninguna ronda en marcha';
    if (!P.bus.length) return 'El bus está vacío';
    if (P.ejecs <= 0) return 'No quedan ejecuciones';
    if (r.busLleno && P.bus.length < r.ranuras && P.mano.length) return `Cola atascada: llena las ${r.ranuras} ranuras`;
    return null;
  };
  D.ejecutar = (P, sim = false) => {
    const r = D.reglas(P);
    if (D.noSePuede(P, r)) return null;
    const J = D.jefes(P), T = tarea(P), progs = funcionan(P, r), R = P.ronda;
    const orden = r.inverso ? P.bus.slice().reverse() : P.bus.slice(), cartas = orden.map(id => P.cartas[id]), an = D.analizar(P, cartas, r);
    const x = {
      P, r, R, sim, cartas, vals: an.vals, valsOk: an.vals.filter(v => v !== null), palabra: an.palabra, patrones: an.patrones.length ? an.patrones : ['instruccion'], nPatron: 0,
      B: 0, C: 1, calor: P.calor, enfriado: 0, salto: 0, datos: 0, ev: [], src: null, destruir: new Set(), tras: [], total: 0,
      em(k, d) { this.ev.push({ k, src: this.src, ...d, B: this.B, C: this.C, calor: this.calor }); },
      b(n) { n = Math.round(n); if (n) { this.B += n; this.em('b', { n }); } },
      c(n) { n = Math.round(n); if (n) { this.C += n; this.em('c', { n }); } },
      m(f) { f = Math.round(f * 100) / 100; if (f !== 1) { this.C = Math.round(this.C * f * 100) / 100; this.em('m', { n: f }); } },
      h(n) {
        if (n > 0) n *= r.factorCalor;
        n = Math.round(n);
        const antes = this.calor;
        this.calor = Math.max(Math.min(antes, r.calorMin), antes + n);
        if (this.calor < antes) this.enfriado += antes - this.calor;
        if (this.calor !== antes) this.em('h', { n: this.calor - antes });
      },
      cr(n) { P.creditos += n; if (n > 0) P.stats.creditos += n; this.em('cr', { n }); },
      nota(s) { this.em('nota', { s }); },
      esTipo: (c, t) => !c.e && c.f !== 'corrupta' && (c.f === 'cifrada' || c.t === t || (r.fusionTipos && fusion[c.t] === fusion[t])),
      suelto: c => c.e || c.f === 'corrupta' ? 0 : r.invertido ? 15 - c.v : c.v,
      una: null,
    };
    x.suma = x.valsOk.reduce((a, b) => a + b, 0);
    const con = (gancho, ...a) => progs.forEach(p => { const f = D.def(p)[gancho]; if (f) { x.src = { p: p.uid }; f(x, p, ...a); } });

    // 1. patrones: se suman todos
    x.patrones.forEach((id, i) => {
      x.nPatron = i; x.src = { patron: id };
      const v = D.valorPatron(P, id, r);
      x.B += v.b; x.C += v.c;
      x.em('patron', { id, nivel: nivel(P, id, r), b: v.b, c: v.c, palabra: id === 'palabra' ? an.palabra : undefined });
      con('patron', id);
    });
    con('antes');

    // 2. cartas, de izquierda a derecha
    x.una = (c, i, v = x.vals[i]) => {
      x.src = { c: c.id }; x.em('toca', { v });
      if (c.e && !D.ESPECIALES[c.e].patron) { D.ESPECIALES[c.e].ejecuta(x, c, i); x.src = { c: c.id }; x.h(r.calorCarta / 2); return; }
      if (c.f === 'corrupta') { x.h(r.calorCarta + 5); return; }
      const nulo = J.some(j => j.anula?.(c, v, P));
      if (nulo) x.em('nulo', {});
      else {
        x.b(v);
        if (x.esTipo(c, 'dato') && c.t) { x.b(x.datos * 3); x.datos++; }
        if (c.t === 'proceso') x.c(1);
        if (c.f === 'volatil') x.m(2);
        if (c.f === 'acelerada') x.c(Math.floor(x.calor / 15));
      }
      if (c.f === 'licenciada') x.cr(2);
      if (c.f === 'refrigerada') x.h(-10); else x.h(r.calorCarta + (c.t === 'proceso' ? 4 : 0));
      if (c.t === 'senal') x.h(-8);
      if (!nulo) con('carta', c, i, v);
    };
    const pasada = () => cartas.forEach((c, i) => {
      let n = 1;
      const normal = !c.e || D.ESPECIALES[c.e].patron;
      if (normal) { n += x.salto; x.salto = 0; }
      if (c.f === 'comprimida' && i === 0) n++;
      if (r.inverso && i === cartas.length - 1) n += 2;
      if (normal) for (const p of progs) n += D.def(p).repite?.(x, p, c, i) || 0;
      for (let k = 0; k < Math.min(n, 8); k++) { if (k) { x.src = { c: c.id }; x.em('repite', {}); } x.una(c, i); }
    });
    pasada();
    for (const p of progs) if (D.def(p).otraVez?.(x, p)) { x.src = { p: p.uid }; x.em('otravez', {}); x.datos = 0; pasada(); }
    con('bus');

    // 3. mano
    P.mano.forEach(id => {
      const c = P.cartas[id];
      x.src = { c: id };
      if (x.esTipo(c, 'archivo') && !J.some(j => j.anula?.(c, x.suelto(c), P))) x.b(4);
      progs.forEach(p => { const f = D.def(p).mano; if (f) { x.src = { p: p.uid }; f(x, p, c); } });
    });

    // 4. cierre
    con('final');
    P.raros.forEach(id => { x.src = { raro: id }; D.RAROS[id].final?.(x); });
    if (r.multFijo !== 1) { x.src = { raro: 'foto' }; x.m(r.multFijo); }
    if (T?.final) { x.src = { jefe: 1 }; T.final(x); }
    J.forEach(j => { x.src = { jefe: 1 }; j.final?.(x); });
    if (P.admin) { x.src = null; x.em('nota', { s: 'Administrador' }); x.m(2); }
    x.src = { calor: 1 };
    if (r.fusion && x.calor >= 100 && x.calor < r.limite) { x.em('zona', { s: 'Fusión' }); x.m(3); }
    else if (x.calor >= r.limite) { x.sobrecalor = true; x.em('sobrecalor', {}); x.m(.5); }
    else if (x.calor >= r.critico) { x.em('zona', { s: 'Crítico' }); x.m(r.multCritico); }
    else if (x.calor >= r.turbo) { x.em('zona', { s: 'Turbo' }); x.m(r.multTurbo); }
    if (r.tope && x.B > r.tope) { x.B = r.tope; x.src = { jefe: 1 }; x.em('tope', {}); }
    x.src = null;
    x.total = Math.floor(x.B * x.C);
    x.em('fin', { n: x.total });
    if (sim) return x;

    /* --- A partir de aquí la ejecución ya es definitiva --- */
    P.salida += x.total; P.calor = x.calor; P.ejecs--; P.admin = false;
    const S = P.stats;
    S.ejec++; S.cartas += cartas.length; S.mejor = Math.max(S.mejor, x.total); S.maxBytes = Math.max(S.maxBytes || 0, x.B);
    if (x.sobrecalor) {
      S.sobre++;
      const v = cartas.filter(c => !c.e && c.f !== 'corrupta' && !x.destruir.has(c.id));
      if (v.length) { const c = D.elegir(P, v); c.f = 'corrupta'; x.quemada = c.id; }
      P.calor = Math.max(40, r.calorMin);
    }
    x.patrones.forEach(id => { P.niveles[id] = (P.niveles[id] || 0) + 1; S.patrones[id] = (S.patrones[id] || 0) + 1; });
    delete P.niveles.instruccion;
    x.valsOk.forEach(v => { R.valores[v] = 1; });
    const bus = P.bus; P.bus = [];
    bus.forEach(id => {
      const c = P.cartas[id];
      if (!c) return;
      if (x.destruir.has(id) || c.f === 'volatil') { P.descarte.push(id); D.destruir(P, id); }
      else if (c.f === 'residente') P.mano.push(id);
      else P.descarte.push(id);
    });
    x.tras.forEach(f => f(P));
    P.raros.slice().forEach(id => D.RAROS[id].tras?.(P, x));
    progs.forEach(p => D.def(p).tras?.(P, p, x));
    J.forEach(j => j.tras?.(P, x));
    P.ultimos = x.patrones.slice();
    R.turno++;
    if (P.salida >= P.cuota) ganar(P);
    else if (P.ejecs <= 0) {
      const p = P.programas.find(q => q.id === 'restaura');
      if (p && P.salida * 2 >= P.cuota) { D.quitarPrograma(P, p.uid); x.salvada = true; ganar(P); } else perder(P);
    } else { D.robar(P); if (!P.mano.length) perder(P); }
    return x;
  };

  /* --- Bus, mano y purgas --- */
  D.alBus = (P, id, pos = P.bus.length) => {
    if (P.fase !== 'juego') return;
    if (P.bus.includes(id)) { P.bus = P.bus.filter(k => k !== id); P.bus.splice(Math.min(pos, P.bus.length), 0, id); return; }
    if (P.bus.length >= D.reglas(P).ranuras) return 'El bus está lleno';
    P.mano = P.mano.filter(k => k !== id); P.bus.splice(pos, 0, id);
  };
  D.aMano = (P, id, pos = P.mano.length) => { P.bus = P.bus.filter(k => k !== id); P.mano = P.mano.filter(k => k !== id); P.mano.splice(pos, 0, id); };
  D.ordenar = (P, modo) => {
    const t = Object.keys(D.TIPOS), k = c => c.e ? 99 : c.v, q = c => c.e ? 9 : t.indexOf(c.t);
    P.mano.sort((a, b) => { a = P.cartas[a]; b = P.cartas[b]; return modo === 'tipo' ? q(a) - q(b) || k(a) - k(b) : k(a) - k(b) || q(a) - q(b); });
  };
  D.robar = (P, extra = 0) => {
    const r = D.reglas(P), tope = r.mano + extra;
    while (P.mano.length + P.bus.length < tope) {
      if (!P.robo.length) { if (!P.descarte.length) break; P.robo = D.barajar(P, P.descarte); P.descarte = []; } // el mazo se recicla
      const id = P.robo.pop();
      if (r.ocultas && D.azar(P) < r.ocultas) P.ronda.ocultas[id] = 1; else delete P.ronda.ocultas[id];
      P.mano.push(id);
    }
  };
  D.purgar = P => {
    if (P.fase !== 'juego') return 'No hay ninguna ronda en marcha';
    if (!P.bus.length) return 'Pon en el bus las cartas que quieras purgar';
    const r = D.reglas(P), gratis = r.purgaGratis && !r.sinPurgas && !P.ronda.purgaGratis;
    if (!gratis && P.purgas <= 0) return 'No quedan purgas';
    if (gratis) P.ronda.purgaGratis = true; else P.purgas--;
    const c = P.bus.map(id => P.cartas[id]);
    P.descarte.push(...P.bus); P.bus = [];
    P.calor = Math.max(Math.min(P.calor, r.calorMin), P.calor - r.enfriaPurga);
    P.stats.purgadas += c.length;
    funcionan(P, r).forEach(p => D.def(p).purga?.(P, p, c));
    D.robar(P, c.filter(k => k.f === 'indexada').length * 2);
  };
  D.usarOp = (P, i) => {
    const id = P.ops[i], o = D.OPERACIONES[id];
    if (!o) return 'No hay ninguna operación';
    const c = P.bus.map(k => P.cartas[k]);
    if ((o.min || o.ronda) && P.fase !== 'juego') return 'Solo se puede usar durante una ronda';
    if (o.min && c.length < o.min) return `Pon ${o.min === o.max ? o.min : 'entre ' + o.min + ' y ' + o.max} ${o.max > 1 ? 'cartas' : 'carta'} en el bus`;
    if (o.min && c.length > o.max) return `Como mucho ${o.max} ${o.max > 1 ? 'cartas' : 'carta'} en el bus`;
    P.ops.splice(i, 1); // se quita antes, por si la propia operación llena el hueco
    const error = o.usa(P, c);
    if (error) { P.ops.splice(i, 0, id); return error; }
    P.stats.ops++;
    if (P.fase === 'juego') D.robar(P);
  };

  /* --- Rondas --- */
  D.cuotaBase = (sector, etapa) => {
    const s = sector - 1, b = s < CUOTAS.length ? CUOTAS[s] : CUOTAS[CUOTAS.length - 1] * Math.pow(3, s - CUOTAS.length + 1) * Math.pow(1.15, (s - CUOTAS.length + 1) ** 2);
    return b * ETAPA[etapa];
  };
  D.cuotaDe = (P, idTarea) => {
    const q = { ...P, fase: 'juego', ronda: P.ronda || { turno: 0, valores: {}, ocultas: {} }, tarea: idTarea || P.tarea };
    const n = D.cuotaBase(P.sector, P.etapa) * D.reglas(q).cuota * (P.proxCuota || 1), p = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 2));
    return Math.round(n / p) * p;
  };
  function nuevasTareas(P) {
    if (P.etapa === 2) { P.tareas = []; return; }
    const sin = ['mantenimiento', 'limpieza'], con = Object.keys(D.TAREAS).filter(k => !sin.includes(k));
    P.tareas = [D.elegir(P, sin), D.elegir(P, con)]; // siempre una tranquila y una arriesgada
  }
  function nuevosJefes(P) {
    const final = P.sector % D.SECTORES === 0, vistos = P.jefesVistos, op = Object.keys(D.ANOMALIAS).filter(k => { const a = D.ANOMALIAS[k]; return final ? a.ultimo : !a.ultimo && a.desde <= P.sector; });
    const nuevos = op.filter(k => !vistos.includes(k)), l = D.barajar(P, nuevos.length ? nuevos : op);
    P.jefes = [l[0]];
    if (D.DIFICULTADES[P.dif].doble) { const otros = Object.keys(D.ANOMALIAS).filter(k => !D.ANOMALIAS[k].ultimo && D.ANOMALIAS[k].desde <= P.sector && k !== l[0]); P.jefes.push(D.elegir(P, otros)); }
    P.jefesVistos = vistos.concat(P.jefes);
  }
  D.nueva = ({ equipo = 'sobremesa', dif = 0, desafio = null, veto = [], semilla = Math.random() * 2 ** 31 | 0 }) => {
    const P = {
      v: 1, semilla, rng: semilla, equipo, dif, desafio, veto, sig: 1, fase: 'elegir', sector: 1, etapa: 0, creditos: 5, salida: 0, cuota: 0, calor: 0, ejecs: 0, purgas: 0,
      cartas: {}, robo: [], mano: [], bus: [], descarte: [], programas: [], ops: [], hw: {}, temp: [], raros: [], niveles: {}, ultimos: [], jefes: [], jefesVistos: [], tareas: [], tarea: null, ronda: null,
      stats: { ejec: 0, cartas: 0, mejor: 0, sobre: 0, purgadas: 0, destruidas: 0, ops: 0, creditos: 0, compras: 0, jefes: 0, patrones: {} }, inicio: Date.now(), tiempo: 0,
    };
    const E = D.EQUIPOS[equipo];
    if (E.mazo) E.mazo(P); else for (const t in D.TIPOS) for (let v = 0; v < 10; v++) D.nuevaCarta(P, v, t);
    E.inicio?.(P);
    if (desafio) D.DESAFIOS[desafio].inicio?.(P);
    nuevoSector(P);
    return P;
  };
  function nuevoSector(P) {
    P.etapa = 0;
    for (let i = 0; i <= P.dif; i++) D.DIFICULTADES[i].sector?.(P);
    nuevosJefes(P); nuevasTareas(P);
  }
  D.empezar = (P, i = 0) => {
    if (P.fase !== 'elegir') return;
    P.tarea = P.etapa < 2 ? P.tareas[i] : null;
    P.ronda = { turno: 0, valores: {}, ocultas: {}, bloq: null };
    P.cuota = D.cuotaDe(P); P.proxCuota = 1;
    P.fase = 'juego';
    Object.values(P.cartas).filter(c => c.temporal).forEach(c => { delete P.cartas[c.id]; });
    P.salida = 0; P.mano = []; P.bus = []; P.descarte = []; P.robo = [];
    P.programas.forEach(p => { if (p.id === 'emulador') { const l = Object.keys(D.PROGRAMAS).filter(k => libre(P, 'p:' + k) && !['emulador', 'restaura', 'fuga', 'prueba', 'cortafuegos'].includes(k)), k = D.elegir(P, l); p.d = { ...copia(D.PROGRAMAS[k].d || {}), copia: k }; } });
    if (P.tarea) D.TAREAS[P.tarea].inicio?.(P);
    else D.jefes({ ...P, programas: [] }).forEach(j => j.inicio?.(P));
    P.programas.slice().forEach(p => D.def(p).inicio?.(P, p));
    P.robo = D.barajar(P, Object.keys(P.cartas).map(Number)); P.descarte = [];
    const r = D.reglas(P);
    P.ejecs = r.ejec; P.purgas = r.purgas;
    P.calor = Math.min(r.limite - 1, Math.max(r.calorMin, r.calorGuardado ? P.calor : r.calorInicio));
    D.robar(P);
  };

  // Cada premio devuelve el texto de lo conseguido
  D.PREMIOS = {
    cr2: { texto: '+2 cr', da: P => { P.creditos += 2; return '+2 cr'; } },
    cr6: { texto: '+6 cr', da: P => { P.creditos += 6; return '+6 cr'; } },
    quita: { texto: 'Elimina tu carta más baja', da: P => { const c = Object.values(P.cartas).filter(k => !k.e).sort((a, b) => (b.f === 'corrupta') - (a.f === 'corrupta') || a.v - b.v)[0]; if (!c) return 'Nada que eliminar'; D.destruir(P, c.id); return `Eliminada: ${D.HEX[c.v]} de ${D.TIPOS[c.t].nombre}`; } },
    op: { texto: '1 operación al azar', da: P => { const id = D.opAzar(P); return D.ponerOp(P, id) ? D.OPERACIONES[id].nombre : (P.creditos += 3, 'Portapapeles lleno: +3 cr'); } },
    op2: { texto: '2 operaciones al azar', da: P => [0, 0].map(() => D.PREMIOS.op.da(P)).join(' y ') },
    cartas: { texto: '3 cartas con formato', da: P => [0, 0, 0].map(() => { const c = D.cartaAzar(P, { formato: 1 }); return `${D.HEX[c.v]} ${D.FORMATOS[c.f].nombre}`; }).join(', ') },
    programa: { texto: '1 programa al azar', da: P => { const id = D.programaAzar(P, { ram: D.reglas(P).ram - D.ramUsada(P) }); if (!id) { P.creditos += 7; return 'Sin RAM libre: +7 cr'; } D.ponerPrograma(P, id); return D.PROGRAMAS[id].nombre; } },
    parche: { texto: 'Tu patrón más usado sube 2 niveles', da: P => { const k = Object.entries(P.niveles).sort((a, b) => b[1] - a[1])[0]?.[0]; if (!k) { P.creditos += 4; return '+4 cr'; } P.niveles[k] += D.USOS_NIVEL * 2; return D.PATRONES[k].nombre + ' sube 2 niveles'; } },
    raro: { texto: '1 archivo especial', da: P => { const id = D.raroAzar(P); if (!id) { P.creditos += 8; return '+8 cr'; } D.tomarRaro(P, id); return D.RAROS[id].nombre; } },
    formato: { texto: 'Formato para 3 cartas de tu mazo', da: P => { const f = Object.keys(D.FORMATOS).filter(k => !D.FORMATOS[k].malo), l = D.barajar(P, Object.values(P.cartas).filter(c => !c.e && !c.f)).slice(0, 3); l.forEach(c => { c.f = D.elegir(P, f); }); return l.map(c => `${D.HEX[c.v]} ${D.FORMATOS[c.f].nombre}`).join(', ') || 'Nada que formatear'; } },
  };

  function ganar(P) {
    const r = D.reglas(P), cobro = [[P.etapa === 2 ? 'Anomalía resuelta' : 'Ronda superada', PAGA[P.etapa] - r.menosCr]];
    if (P.ejecs) cobro.push([`Ejecuciones sin usar (${P.ejecs})`, P.ejecs]);
    if (r.cobraPurgas && P.purgas) cobro.push([`Purgas sin usar (${P.purgas})`, P.purgas]);
    if (P.salida >= P.cuota * 2) cobro.push(['Cuota desbordada', 2]);
    P.programas.slice().forEach(p => { if (P.ronda.bloq !== p.uid) D.def(p).fin?.(P, p, cobro); });
    P.ronda.bloq = null;
    P.fase = 'cobro';
    P.raros.slice().forEach(id => D.RAROS[id].fin?.(P));
    P.mano = []; P.bus = []; P.robo = []; P.descarte = [];
    Object.values(P.cartas).filter(c => c.temporal).forEach(c => { delete P.cartas[c.id]; });
    P.premio = null;
    if (P.etapa < 2) P.premio = D.PREMIOS[D.TAREAS[P.tarea].premio].da(P);
    else {
      P.stats.jefes++; P.vencidos = P.jefes.slice();
      if (r.grabadora) { const c = Object.values(P.cartas).filter(k => !k.e && k.f !== 'corrupta').sort((a, b) => b.v - a.v)[0]; if (c) { D.nuevaCarta(P, c.v, c.t, 'cifrada'); P.premio = `Grabada una copia de ${D.HEX[c.v]}`; } }
    }
    P.temp.forEach(t => t.quedan--); P.temp = P.temp.filter(t => t.quedan > 0);
    P.cobro = cobro;
    if (P.etapa === 2 && P.sector === D.SECTORES && !P.victoria) { P.victoria = true; P.fase = 'fin'; }
  }
  function perder(P) { P.fase = 'fin'; P.derrota = true; }
  // Después de la victoria se puede seguir sin límite de sectores
  D.continuar = P => { if (P.fase === 'fin' && !P.derrota) { P.infinito = true; P.fase = 'cobro'; } };
  D.cobrar = P => {
    if (P.fase !== 'cobro') return;
    const n = P.cobro.reduce((s, l) => s + l[1], 0);
    P.creditos += n; P.stats.creditos += Math.max(0, n); P.cobro = null; P.fase = 'tienda';
    P.tienda = { nRenueva: 0 }; surtir(P, true);
  };

  /* --- Tienda --- */
  function surtir(P, todo) {
    const r = D.reglas(P), S = P.tienda, salvo = [];
    S.programas = []; S.ops = [];
    for (let i = 0; i < r.estante; i++) { const id = D.programaAzar(P, { salvo }); if (id) { salvo.push(id); S.programas.push({ id, coste: D.PROGRAMAS[id].coste }); } }
    for (let i = 0; i < r.estante - 1; i++) { const id = D.opAzar(P, S.ops.map(o => o.id)); S.ops.push({ id, coste: D.OPERACIONES[id].coste }); }
    S.cartas = [0, 0].map(() => { const c = D.cartaAzar(P, { min: 5, formato: .6, especial: .25 }); delete P.cartas[c.id]; return { carta: c, coste: c.e ? 4 : c.f ? 3 : 2 }; });
    if (!todo) return;
    const hw = Object.keys(D.HARDWARE).filter(id => { const h = D.HARDWARE[id]; return libre(P, 'h:' + id) && (h.dura ? !P.temp.some(t => t.id === id) : (P.hw[id] || 0) < h.max); });
    S.hw = D.barajar(P, hw).slice(0, 2).map(id => ({ id, coste: D.HARDWARE[id].coste + (D.HARDWARE[id].sube || 0) * (P.hw[id] || 0) }));
    S.paquetes = [{ tipo: pesado(P, ['cartas', 'ops', 'programas', 'raros'], k => ({ cartas: 5, ops: 4, programas: 3, raros: 1.5 })[k]) }];
    S.paquetes[0].coste = D.PAQUETES[S.paquetes[0].tipo].coste;
  }
  D.PAQUETES = {
    cartas: { nombre: 'Instalador de cartas', sigla: 'DAT', coste: 4, texto: 'Elige 1 de 4 cartas con formato o especiales. Entra en tu mazo.' },
    ops: { nombre: 'Instalador de operaciones', sigla: 'OPS', coste: 4, texto: 'Elige 1 de 4 operaciones.' },
    programas: { nombre: 'Instalador de programas', sigla: 'APP', coste: 6, texto: 'Elige 1 de 3 programas. Suelen ser menos comunes.' },
    raros: { nombre: 'Instalador sin firmar', sigla: '???', coste: 5, texto: 'Elige 1 de 2 archivos especiales: una ventaja y un precio.' },
  };
  D.costeRenovar = P => D.reglas(P).renuevaGratis && !P.tienda.nRenueva ? 0 : 2 + P.tienda.nRenueva - (D.reglas(P).renuevaGratis ? 1 : 0);
  D.renovar = P => { const n = D.costeRenovar(P); if (P.creditos < n) return 'No tienes suficientes créditos'; P.creditos -= n; P.tienda.nRenueva++; surtir(P, false); };
  D.comprar = (P, seccion, i) => {
    const a = P.tienda?.[seccion]?.[i];
    if (P.fase !== 'tienda' || !a || a.vendido) return 'Ya no está disponible';
    if (P.creditos < a.coste) return 'No tienes suficientes créditos';
    const r = D.reglas(P);
    if (seccion === 'programas') { if (D.ramUsada(P) + D.PROGRAMAS[a.id].ram > r.ram) return 'No queda RAM: desinstala algo antes'; D.ponerPrograma(P, a.id); }
    if (seccion === 'ops' && !D.ponerOp(P, a.id)) return 'El portapapeles está lleno';
    if (seccion === 'cartas') { const c = { ...a.carta, id: P.sig++ }; P.cartas[c.id] = c; }
    if (seccion === 'hw') { const h = D.HARDWARE[a.id]; if (h.dura) P.temp.push({ id: a.id, quedan: h.dura }); else P.hw[a.id] = (P.hw[a.id] || 0) + 1; }
    if (seccion === 'paquetes') {
      const op = [], salvo = [];
      if (a.tipo === 'cartas') for (let k = 0; k < 4; k++) { const c = D.cartaAzar(P, { min: 4, formato: 1, especial: .3 }); delete P.cartas[c.id]; op.push({ carta: c }); }
      if (a.tipo === 'ops') for (let k = 0; k < 4; k++) op.push({ id: D.opAzar(P, op.map(o => o.id)) });
      if (a.tipo === 'programas') for (let k = 0; k < 3; k++) { const id = D.programaAzar(P, { salvo, r: k ? undefined : 'p' }) || D.programaAzar(P, { salvo }); if (id) { salvo.push(id); op.push({ id }); } }
      if (a.tipo === 'raros') D.barajar(P, Object.keys(D.RAROS).filter(id => !P.raros.includes(id))).slice(0, 2).forEach(id => op.push({ id }));
      if (!op.length) return 'Está vacío';
      P.paquete = { tipo: a.tipo, opciones: op }; P.fase = 'paquete';
    }
    P.creditos -= a.coste; a.vendido = true; P.stats.compras++;
  };
  D.abrirPaquete = (P, i) => {
    if (P.fase !== 'paquete') return;
    const { tipo, opciones } = P.paquete, o = opciones[i];
    if (o) {
      if (tipo === 'programas' && D.ramUsada(P) + D.PROGRAMAS[o.id].ram > D.reglas(P).ram) return 'No queda RAM: desinstala algo antes';
      if (tipo === 'ops' && !D.ponerOp(P, o.id)) return 'El portapapeles está lleno';
      if (tipo === 'programas') D.ponerPrograma(P, o.id);
      if (tipo === 'raros') D.tomarRaro(P, o.id);
      if (tipo === 'cartas') { const c = { ...o.carta, id: P.sig++ }; P.cartas[c.id] = c; }
    }
    P.paquete = null; P.fase = 'tienda';
  };
  D.desinstalar = (P, uid) => {
    const p = P.programas.find(q => q.uid === uid);
    if (!p) return;
    if (P.fase === 'fin') return 'La partida ha terminado';
    P.creditos += D.valorVenta(p); D.quitarPrograma(P, uid);
  };
  D.tirarOp = (P, i) => { if (P.ops[i]) { P.ops.splice(i, 1); P.creditos += 1; } };
  D.moverPrograma = (P, uid, pos) => { const p = P.programas.find(q => q.uid === uid); if (!p) return; P.programas = P.programas.filter(q => q !== p); P.programas.splice(pos, 0, p); };

  D.siguiente = P => {
    if (P.fase !== 'tienda') return;
    P.tienda = null;
    if (P.etapa < 2) { P.etapa++; nuevasTareas(P); } else { P.sector++; nuevoSector(P); }
    P.fase = 'elegir';
    if (P.etapa < 2 && D.azar(P) < .45) {
      P.eventosVistos ||= [];
      const todos = Object.keys(D.EVENTOS), l = todos.filter(id => !P.eventosVistos.includes(id)), id = D.elegir(P, l.length ? l : todos);
      P.eventosVistos.push(id); P.evento = { id }; P.fase = 'evento';
    }
  };
  D.responder = (P, i) => {
    if (P.fase !== 'evento' || P.evento.resultado) return;
    const o = D.EVENTOS[P.evento.id].opciones[i];
    if (o.si && !o.si(P)) return 'Ahora no puedes elegir esta opción';
    P.evento.resultado = o.hace(P);
  };
  D.cerrarEvento = P => { if (P.evento?.resultado) { P.evento = null; P.fase = 'elegir'; } };

  // Comprueba que una partida guardada es usable
  D.valida = P => !!P && P.v === 1 && typeof P.rng === 'number' && P.cartas && D.EQUIPOS[P.equipo] && D.DIFICULTADES[P.dif] && (!P.desafio || D.DESAFIOS[P.desafio])
    && Array.isArray(P.programas) && P.programas.every(p => D.PROGRAMAS[p.id]) && P.ops.every(id => D.OPERACIONES[id]) && P.raros.every(id => D.RAROS[id])
    && [...P.mano, ...P.bus, ...P.robo, ...P.descarte].every(id => P.cartas[id]) && Object.values(P.cartas).every(c => c.e ? D.ESPECIALES[c.e] : D.TIPOS[c.t]);
})(Desborde);
