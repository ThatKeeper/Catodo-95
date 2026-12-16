/* DESBORDE · Vista: herramientas de dibujo, animaciones y la pantalla de partida.
   Solo dibuja y traduce clics a acciones del motor; ninguna regla vive aquí.
   Trabaja en un lienzo propio de 480x312. La ventana que lo aloja está en js/apps/juego.js. */
(D => {
  const W = 480, H = 312, A = D.Arte, S = D.Sonidos, X0 = 116, AW = 360;
  const V = D.V = {
    W, H, g: null, t: 0, dt: 0, ent: null, escena: 'menu', panelAbierto: null, capa: 0, act: null, tip: null, toast: null,
    spr: new Map(), golpes: new Map(), flot: [], part: [], fant: [], sac: 0, destello: 0, anim: null, arr: null, pend: [], previo: null, B: 0, C: 0, scroll: 0, tab: 'programas',
  };
  const quieto = () => Sis.suave || !D.perfil.ajustes.sacudida;

  /* --- Dibujo básico. La y de los textos es la parte alta de las mayúsculas --- */
  const r = V.r = (x, y, w, h, c) => { V.g.fillStyle = c; V.g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const ancho = V.ancho = (s, o = {}) => Fuente.ancho(String(s), o.negrita) * (o.escala || 1);
  const tx = V.tx = (s, x, y, c = '#ffffff', o = {}) => Fuente.texto(V.g, String(s), x, y - 3 * (o.escala || 1), c, o);
  const ctr = V.ctr = (s, x, y, w, c, o) => tx(s, x + Math.floor((w - ancho(s, o)) / 2), y, c, o);
  const der = V.der = (s, x, y, c, o) => tx(s, x - ancho(s, o), y, c, o);
  const som = V.som = (s, x, y, c, o = {}) => { const e = o.escala || 1; tx(s, x + e, y + e, '#00000090', o); tx(s, x, y, c, o); };
  const par = V.par = (s, x, y, w, c, centrado) => { const l = Fuente.lineas(s, w); l.forEach((q, i) => centrado ? ctr(q.s.trimEnd(), x, y + i * 11, w, c) : tx(q.s, x, y + i * 11, c)); return l.length * 11; };
  const im = (c, x, y) => V.g.drawImage(c, Math.round(x), Math.round(y));
  const enc = V.enc = (x, y, w, h) => { const e = V.ent; return e.dentro && V.capa === (V.panelAbierto ? 1 : 0) && e.x >= x && e.y >= y && e.x < x + w && e.y < y + h; };
  V.fmt = n => {
    if (n >= 1e15) { const e = Math.floor(Math.log10(n)); return (n / 10 ** e).toFixed(2).replace('.', ',') + 'e' + e; }
    for (const [k, s] of [[1e12, ' B'], [1e9, ' mM'], [1e7, ' M']]) if (n >= k) return (n / (s === ' M' ? 1e6 : k)).toFixed(n / k < 100 ? 2 : 1).replace('.', ',') + s;
    const p = Math.round(n * 100) / 100, [a, b] = String(p).split('.');
    return a.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (b ? ',' + b : '');
  };
  const fmt = V.fmt;

  V.cristal = (x, y, w, h, t = '#10284850') => {
    r(x + 1, y, w - 2, h, '#00000058'); r(x, y + 1, w, h - 2, '#00000058'); r(x + 1, y + 1, w - 2, h - 2, t);
    r(x + 2, y + 1, w - 4, 1, '#ffffff80'); r(x + 1, y + 2, 1, h - 4, '#ffffff40'); r(x + w - 2, y + 2, 1, h - 4, '#ffffff28'); r(x + 2, y + h - 2, w - 4, 1, '#ffffff28');
    r(x + 2, y + 2, w - 4, Math.min(12, h >> 1), '#ffffff16');
  };
  // Ventana interior, con el mismo aspecto que las del sistema en el tema Vista
  V.ventana = (x, y, w, h, titulo, icono) => {
    r(x + 3, y + 4, w, h, '#00000050'); r(x + 2, y, w - 4, h, '#18242e'); r(x, y + 2, w, h - 4, '#18242e'); r(x + 1, y + 1, w - 2, h - 2, '#18242e');
    im(Fondos.degradado(w - 4, h - 4, '#c4e4f6', '#5c98c0', true, 8), x + 2, y + 2); r(x + 2, y + 2, w - 4, 8, '#ffffff60');
    for (let j = 0; j < 14; j++) { r(x + w * .55 - j, y + 2 + j, 18, 1, '#ffffff38'); r(x + w * .55 + 26 - j, y + 2 + j, 6, 1, '#ffffff38'); }
    if (icono) im(icono, x + 5, y + 2);
    tx(Fuente.recortar(titulo, w - 32, true), x + (icono ? 25 : 8), y + 7, '#10202c', { negrita: true });
    r(x + 5, y + 18, w - 10, h - 23, '#486878'); r(x + 6, y + 19, w - 12, h - 25, '#f4f8fc');
  };
  const COL = { azul: ['#68b4f0', '#1858a8', '#0c2c58'], verde: ['#90e070', '#208838', '#0c4018'], naranja: ['#ffc060', '#d06010', '#602808'], gris: ['#a8b8c8', '#506478', '#202c38'], rojo: ['#f89070', '#b02818', '#501008'], claro: ['#fafcfe', '#ccd8e4', '#788894'] };
  V.boton = (id, x, y, w, h, s, { color = 'azul', off, tecla, negrita, icono } = {}) => {
    const e = !off && enc(x, y, w, h), [a, b, c] = COL[off ? 'gris' : color];
    if (e && V.ent.pulsado) V.act = id;
    const hd = V.act === id && e, d = hd ? 1 : 0;
    r(x + 1, y, w - 2, h, c); r(x, y + 1, w, h - 2, c);
    im(Fondos.degradado(w - 2, h - 2, hd ? b : a, hd ? a : b, true, 6), x + 1, y + 1);
    r(x + 2, y + 1, w - 4, Math.floor(h / 2) - 1, hd ? '#ffffff18' : e ? '#ffffff70' : '#ffffff48');
    if (e && !hd) { r(x + 2, y + h - 3, w - 4, 2, '#ffffff50'); }
    const o = { negrita }, t = ancho(s, o) + (icono ? 18 : 0), px = x + Math.floor((w - t) / 2) + d, py = y + Math.floor((h - 7) / 2) + d;
    if (icono) im(icono, px, y + Math.floor((h - 16) / 2) + d);
    const cl = color === 'claro' && !off; if (!cl) tx(s, px + (icono ? 18 : 0) + 1, py + 1, '#00000070', o);
    tx(s, px + (icono ? 18 : 0), py, off ? '#d0d8e0' : cl ? '#101c28' : '#ffffff', o);
    const si = (e && V.ent.soltado && V.act === id) || (!off && tecla && V.capa === (V.panelAbierto ? 1 : 0) && V.ent.teclas.includes(tecla));
    if (si) { V.ent.teclas = []; V.ent.soltado = false; Sonido.clic(); }
    return si;
  };
  V.desliza = (id, x, y, w, v) => {
    const e = enc(x - 3, y - 2, w + 6, 14); if (e && V.ent.pulsado) V.act = id;
    if (V.act === id && V.ent.abajo) v = Math.round(Math.max(0, Math.min(1, (V.ent.x - x - 4) / (w - 8))) * 100);
    r(x, y + 3, w, 4, '#00000070'); r(x + 1, y + 4, (w - 2) * v / 100, 2, '#70c8ff');
    const p = x + Math.round(v / 100 * (w - 8)); r(p, y - 1, 8, 12, '#18242e'); r(p + 1, y, 6, 10, e ? '#ffffff' : '#d0e0f0'); r(p + 1, y + 5, 6, 5, '#90b0d0');
    return v;
  };
  V.casilla = (id, x, y, s, v) => {
    const e = enc(x, y, 18 + ancho(s), 12); if (e && V.ent.pulsado) V.act = id;
    r(x, y, 11, 11, '#18242e'); r(x + 1, y + 1, 9, 9, e ? '#ffffff' : '#e0ecf8');
    if (v) for (let i = 0; i < 7; i++) r(x + 2 + i, y + (i < 3 ? 4 + i : 8 - i), 1, 3, '#1858a8');
    tx(s, x + 17, y + 2, '#ffffff');
    if (e && V.ent.soltado && V.act === id) { Sonido.clic(); return true; }
    return false;
  };
  // Ayuda contextual: se dibuja al final, por encima de todo
  V.ayuda = (x, y, w, h, titulo, texto, { sub, estado, color = '#1858a8' } = {}) => { V.tip = { x, y, w, h, titulo, texto, sub, estado, color }; };
  function dibujarAyuda() {
    const t = V.tip; if (!t) return;
    const w = Math.min(176, Math.max(112, ancho(t.titulo, { negrita: true }) + 14, Math.min(176, ancho(t.texto) + 14))), l = Fuente.lineas(t.texto, w - 14), h = 20 + l.length * 11 + (t.sub ? 11 : 0) + (t.estado ? 13 : 0);
    let x = Math.max(3, Math.min(W - w - 4, t.x + t.w / 2 - w / 2)), y = t.y + t.h + 5; if (y + h > H - 3) y = t.y - h - 5;
    if (y < 3) { y = 3; x = t.x - w - 5 >= 3 ? t.x - w - 5 : Math.min(W - w - 4, t.x + t.w + 5); }
    x = Math.round(x); y = Math.round(y);
    r(x + 3, y + 3, w, h, '#00000050'); r(x + 1, y, w - 2, h, '#404c58'); r(x, y + 1, w, h - 2, '#404c58'); im(Fondos.degradado(w - 2, h - 2, '#ffffff', '#dce8f4', true, 6), x + 1, y + 1);
    r(x + 1, y + 1, 3, h - 2, t.color);
    tx(t.titulo, x + 8, y + 5, '#101c28', { negrita: true }); let q = y + 17;
    if (t.sub) { tx(t.sub, x + 8, q, '#58687c'); q += 11; }
    l.forEach(k => { tx(k.s, x + 8, q, '#202c38'); q += 11; });
    if (t.estado) { r(x + 8, q + 1, w - 16, 1, '#a8b8c8'); tx(t.estado, x + 8, q + 4, '#b04808'); }
  }
  V.error = s => { V.toast = { s, t: 2.4 }; S.error(); };
  V.aviso = s => { V.toast = { s, t: 3, ok: true }; };
  V.menuNativo = items => Sis.abrirMenu(V.ent.ax, V.ent.ay, items);

  /* --- Efectos --- */
  V.flotar = (s, x, y, c, o = {}) => V.flot.push({ s, x, y, c, t: 0, dura: o.dura || .8, escala: o.escala || 1, negrita: o.negrita !== false, sube: o.sube ?? 22 });
  V.chispas = (x, y, n, cols, f = 90) => { if (Sis.suave) return; for (let i = 0; i < n && V.part.length < 260; i++) { const a = Math.random() * 6.28, v = f * (.3 + Math.random() * .7); V.part.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - f * .4, t: 0, dura: .4 + Math.random() * .5, c: cols[i % cols.length], n: 1 + (i % 3 === 0) }); } };
  V.sacudir = n => { if (!quieto()) V.sac = Math.min(9, Math.max(V.sac, n)); };
  const golpe = k => V.golpes.get(k) || 0;
  function efectos(dt) {
    V.golpes.forEach((v, k) => { v -= dt * 5; v <= 0 ? V.golpes.delete(k) : V.golpes.set(k, v); });
    V.part = V.part.filter(p => (p.t += dt) < p.dura); V.part.forEach(p => { p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; r(p.x, p.y, p.n, p.n, p.c); });
    V.flot = V.flot.filter(f => (f.t += dt) < f.dura);
    V.flot.forEach(f => {
      const k = f.t / f.dura, e = f.escala, o = { negrita: f.negrita, escala: e }, x = Math.max(2, Math.min(W - ancho(f.s, o) - 3, f.x - ancho(f.s, o) / 2)), y = f.y - (1 - (1 - k) ** 3) * f.sube;
      V.g.globalAlpha = k > .7 ? (1 - k) / .3 : 1;
      for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 2]]) tx(f.s, x + a, y + b, '#081018', o);
      tx(f.s, x, y, f.t < .07 ? '#ffffff' : f.c, o); V.g.globalAlpha = 1;
    });
  }
  V.efectos = efectos;

  /* --- Fondo: luz tipo aurora con cristal, según el sector y el calor --- */
  const FONDOS = [['#0c5c8c', '#04182c'], ['#0c6c60', '#041c20'], ['#286c30', '#0c1c10'], ['#805810', '#201008'], ['#803048', '#1c0818'], ['#4c3090', '#0c0824']], JEFE = ['#8c1c28', '#180408'];
  V.fondo = (sector = 1, jefe = false, calor = 0) => {
    const c = jefe ? JEFE : FONDOS[(sector - 1) % FONDOS.length], g = V.g;
    im(Fondos.degradado(W, H, c[0], c[1], true, 14), 0, 0);
    const t = Sis.suave ? 3 : V.t;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) for (let x = 0; x < W; x += 4) {
      const y = 70 + i * 62 + Math.sin(x / 90 + t * (.22 + i * .07) + i * 2) * 26 + Math.sin(x / 37 - t * .3) * 7, h = 34 + Math.sin(x / 60 + t * .4 + i) * 16;
      g.fillStyle = `rgba(${jefe ? '150,40,50' : '50,130,170'},.055)`; g.fillRect(x, y, 4, h); g.fillRect(x, y + h * .3, 4, h * .4);
    }
    g.restore();
    // dígitos que suben; más deprisa cuanto más calor
    for (let i = 0; i < 26; i++) { const v = 6 + i % 5 * 4 + calor * .25, y = H + 10 - (t * v + i * 71) % (H + 20), x = (i * 97) % W; g.globalAlpha = .16 + (i % 3) * .05; tx(D.HEX[(i * 5 + Math.floor(t * .7 + i * .37)) % 16], x, y, calor > 50 ? '#ffb080' : '#b0e0ff'); }
    g.globalAlpha = 1;
  };

  /* --- Acciones sobre la partida: ejecuta, guarda y recoge hitos --- */
  V.guardar = x => { const P = D.partida; V.pend.push(...D.anotar(P, x)); D.guardarPartida(); D.guardarPerfil(); V.previo = null; if (D.errorGuardado) V.error('No hay espacio para guardar la partida en este navegador'); };
  V.accion = (fn, sonido) => { const e = fn(D.partida); if (typeof e === 'string') { V.error(e); return false; } sonido?.(); V.guardar(); if (!V.anim) V.soltarPend(); return true; };
  const ligera = (fn, sonido) => { const e = fn(D.partida); if (typeof e === 'string') { V.error(e); return; } sonido?.(); V.previo = null; D.guardarPartida(); };
  V.soltarPend = () => {
    V.pend.splice(0).forEach(id => {
      const h = D.HITOS[id], c = D.contenidoDe(id).map(k => k.nombre), texto = c.length ? 'Desbloqueado: ' + c.join(', ') + '.' : h.texto;
      D.suceso('info', 'Desborde', `Hito: ${h.nombre}.`);
      if (D.perfil.ajustes.avisos) Avisos.poner({ titulo: h.nombre, texto, icono: 'juego', fn: () => { Sis.abrir('juego'); V.ir('coleccion'); V.tab = 'hitos'; } });
      if (id === 'ada') D.avanzarHistoria('ada');
    });
    if (V.historia) { V.historia = false; D.avanzarHistoria(); }
    D.guardarPerfil();
  };
  V.ir = e => { V.escena = e; V.scroll = 0; V.panelAbierto = null; };

  /* --- Ejecución animada --- */
  const copiaCartas = (P, ids) => ids.map(id => ({ ...P.cartas[id] }));
  function lanzar() {
    const P = D.partida, e = D.noSePuede(P);
    if (e) return V.error(e);
    const foto = { bus: copiaCartas(P, P.bus), mano: copiaCartas(P, P.mano), ocultas: { ...P.ronda.ocultas }, salida: P.salida, cuota: P.cuota, calor: P.calor, ejecs: P.ejecs - 1, purgas: P.purgas, creditos: P.creditos, progs: P.programas.map(p => ({ ...p, d: { ...p.d } })), jefe: P.etapa === 2, vals: V.previo?.an.vals, invertido: D.reglas(P).invertido, B: 0, C: 0, patrones: [] };
    const x = D.ejecutar(P);
    V.anim = { x, foto, i: -1, t: 0, espera: .05, fase: 'ev', nB: 0, nC: 0, nM: 0, nP: 0, antes: foto.salida };
    if (P.fase === 'fin' || (P.fase === 'cobro' && P.etapa === 2)) V.historia = true;
    if (D.perfil.tutorial === 2) D.perfil.tutorial = 3;
    V.guardar(x);
  }
  const DURA = { patron: .45, toca: .09, b: .15, c: .17, m: .32, h: .03, cr: .16, nota: .28, repite: .1, otravez: .45, zona: .42, sobrecalor: .8, nulo: .2, tope: .4, fin: .12 };
  function lugar(src) {
    if (!src) return [296, 130];
    if (src.c !== undefined) { const s = V.spr.get(src.c); return s ? [s.x + 20, s.y - 2] : [296, 110]; }
    if (src.p !== undefined) { const p = V.lugarProg?.get(src.p); return p ? [p + 18, 62] : [296, 70]; }
    if (src.calor) return [60, 188];
    if (src.jefe) return [60, 40];
    return [296, 150];
  }
  function suceso(a, e) {
    const f = a.foto, [x, y] = lugar(e.src), src = e.src, k = src?.c !== undefined ? 'c' + src.c : src?.p !== undefined ? 'p' + src.p : null;
    f.B = e.B; f.C = e.C; f.calor = e.calor;
    if (k) V.golpes.set(k, 1);
    switch (e.k) {
      case 'patron': { const d = D.PATRONES[e.id]; f.patrones.push(e.id); S.patron(a.nP); V.flotar(e.palabra ? `"${e.palabra}"` : d.nombre, 296, 92 - a.nP * 18, ['#ffe070', '#90f0ff', '#a0ffa0', '#ffb0f0', '#ffc080'][a.nP % 5], { escala: 2, dura: 1.3, sube: 10 }); a.nP++; V.golpes.set('B', 1); V.golpes.set('C', 1); break; }
      case 'b': V.flotar('+' + fmt(e.n), x, y, '#80ccff'); S.punto(a.nB++); V.golpes.set('B', 1); break;
      case 'c': V.flotar((e.n > 0 ? '+' : '') + fmt(e.n), x, y, '#ffb050'); S.ciclo(a.nC++); V.golpes.set('C', 1); break;
      case 'm': V.flotar('×' + fmt(e.n), x, y, e.n < 1 ? '#c0c0c0' : '#ff6858', { escala: 2 }); e.n < 1 ? S.error() : S.por(a.nM++); V.golpes.set('C', 1.4); V.sacudir(1.5 + a.nM * .5); V.chispas(x, y, 8, ['#ff8060', '#ffd080']); break;
      case 'h': if (Math.abs(e.n) >= 10) V.flotar((e.n > 0 ? '+' : '') + e.n + '°', x, y + 12, e.n > 0 ? '#ff9060' : '#a0f0ff', { dura: .6 }); break;
      case 'cr': f.creditos += e.n; V.flotar((e.n > 0 ? '+' : '') + e.n + ' cr', x, y, '#ffe070'); S.moneda(0); break;
      case 'nota': V.flotar(e.s, x, y, '#ffffff'); break;
      case 'nulo': V.flotar('Sin efecto', x, y, '#b0b8c0', { negrita: false }); break;
      case 'repite': V.flotar('Otra vez', x, y - 8, '#a0ffa0', { negrita: false, dura: .5 }); break;
      case 'otravez': V.flotar('¡Se repite el bus!', 296, 76, '#a0ffa0', { escala: 2, dura: 1 }); S.patron(3); break;
      case 'zona': V.flotar(e.s, 296, 76, '#ff9048', { escala: 2, dura: 1 }); V.chispas(60, 190, 14, ['#ff6030', '#ffc040']); break;
      case 'tope': V.flotar('Límite: 255', x, y, '#ff7060'); S.error(); break;
      case 'sobrecalor': V.flotar('¡Sobrecalentamiento!', 296, 76, '#ff5040', { escala: 2, dura: 1.6 }); S.calor(); V.destello = 1; V.sacudir(8); V.chispas(296, 112, 40, ['#ff4020', '#ffb040', '#505050'], 150); break;
    }
  }
  function avanzarAnim(dt) {
    const a = V.anim; if (!a) return;
    if (V.ent.pulsado && a.vivo && V.ent.dentro) a.rapido = true;
    a.vivo = true;
    const v = D.perfil.ajustes.velocidad * (a.rapido ? 6 : 1);
    a.t += dt * v * (a.fase === 'ev' ? 1 + Math.max(0, a.i) * .02 : 1);
    if (a.fase === 'ev') {
      while (a.t >= a.espera) {
        a.t -= a.espera; a.i++;
        if (a.i >= a.x.ev.length) { a.fase = 'total'; a.t = 0; const g = a.x.total / Math.max(1, a.foto.cuota); S.total(g); V.sacudir(Math.min(8, g * 7)); V.chispas(296, 158, Math.min(60, 8 + g * 50), ['#ffe070', '#ffffff', '#80d0ff'], 80 + Math.min(120, g * 100)); break; }
        suceso(a, a.x.ev[a.i]); a.espera = DURA[a.x.ev[a.i].k] || .1;
      }
    } else if (a.fase === 'total') {
      a.foto.salida = a.antes + a.x.total * Math.min(1, Math.max(0, a.t - .25) / .55);
      if (a.t > 1.05) V.terminarAnim();
    }
  }
  V.terminarAnim = () => {
    const a = V.anim; if (!a) return;
    const P = D.partida; V.anim = null; V.previo = null; V.B = V.C = 0;
    a.foto.bus.forEach(c => { if (!P.mano.includes(c.id)) despedir(c, P.cartas[c.id] ? 0 : 1); });
    if (a.x.quemada) V.aviso('El sobrecalentamiento ha corrompido una carta');
    if (a.x.salvada) V.aviso('Punto de restauración utilizado');
    if (P.fase === 'cobro') S.moneda(1); else if (P.fase === 'fin') P.derrota ? S.derrota() : S.victoria();
    V.soltarPend();
  };
  function despedir(c, rota) {
    const s = V.spr.get(c.id); if (!s) return; V.spr.delete(c.id);
    if (rota) V.chispas(s.x + 20, s.y + 28, 26, ['#ffffff', '#ff8060', '#a0a0b0']); else V.fant.push({ c, x: s.x, y: s.y, t: 0 });
  }

  /* --- Lo que se ve: la foto durante la animación, la partida el resto del tiempo --- */
  function visto(P) {
    if (V.anim) return V.anim.foto;
    const enJuego = P.fase === 'juego', rg = D.reglas(P);
    if (enJuego && !V.previo) {
      const c = P.bus.map(id => P.cartas[id]), ord = rg.inverso ? c.slice().reverse() : c, an = D.analizar(P, ord, rg);
      if (rg.inverso) an.vals = an.vals.slice().reverse();
      V.previo = { an, x: D.noSePuede(P, rg) ? null : D.simular(P), ciego: P.bus.some(id => P.ronda.ocultas[id]) };
    }
    const q = V.previo, pat = enJuego && P.bus.length && !q.ciego ? q.an.patrones : [];
    const s = pat.reduce((t, id) => { const v = D.valorPatron(P, id, rg); return { B: t.B + v.b, C: t.C + v.c }; }, { B: 0, C: P.bus.length && enJuego ? 1 : 0 });
    return { bus: enJuego ? P.bus.map(id => P.cartas[id]) : [], mano: enJuego ? P.mano.map(id => P.cartas[id]) : [], ocultas: P.ronda?.ocultas || {}, salida: P.salida, cuota: P.cuota, calor: P.calor, ejecs: P.ejecs, purgas: P.purgas, creditos: P.creditos, progs: P.programas, B: s.B, C: s.C, patrones: pat, ciego: enJuego && q?.ciego, vals: q?.an.vals, invertido: rg.invertido, jefe: P.etapa === 2 };
  }

  function panelIzquierdo(P, z, rg) {
    const J = P.etapa === 2 && ['juego', 'elegir'].includes(V.anim ? 'juego' : P.fase), enJ = V.anim || P.fase === 'juego';
    V.cristal(4, 4, 108, 304, J ? '#50101850' : '#10284850');
    tx(`Sector ${P.sector}`, 10, 9, '#b0d8f0'); der(P.infinito ? 'sin límite' : `de ${D.SECTORES}`, 106, 9, '#7ca4c0');
    const def = enJ ? (P.etapa === 2 ? D.ANOMALIAS[P.jefes[0]] : D.TAREAS[P.tarea]) : null;
    som(Fuente.recortar(def ? def.nombre : { tienda: 'Tienda', cobro: 'Resultado', evento: 'Suceso', paquete: 'Instalador', fin: 'Fin de sesión' }[P.fase] || 'Siguiente ronda', 96, true), 10, 21, J ? '#ff9080' : '#ffffff', { negrita: true });
    if (def && enc(6, 18, 104, 13)) V.ayuda(6, 18, 104, 13, def.nombre, (P.etapa === 2 ? P.jefes : [P.tarea]).map(j => (P.etapa === 2 ? D.ANOMALIAS[j] : D.TAREAS[j]).texto).join(' Además: '), { color: J ? '#c03020' : undefined, estado: J && def.detalle && P.ronda && P.fase === 'juego' ? def.detalle(P) : undefined });
    // cuota y salida
    tx('Cuota', 10, 36, '#b0d8f0'); der(enJ || P.fase === 'fin' ? fmt(z.cuota) : '-', 106, 36, '#ffffff', { negrita: true });
    const ok = enJ && z.salida >= z.cuota, sS = fmt(Math.floor(enJ || P.fase === 'fin' ? z.salida : 0)), e2 = ancho(sS, { negrita: true, escala: 2 }) <= 98 ? 2 : 1;
    r(8, 47, 100, 22, '#00000070'); r(8, 47, 100, 1, '#00000080');
    ctr(sS, 8, e2 === 2 ? 51 : 54, 100, ok ? '#ffe070' : '#ffffff', { negrita: true, escala: e2 });
    const pr = enJ ? Math.min(1, z.salida / z.cuota) : 0;
    r(8, 71, 100, 6, '#00000090'); im(Fondos.degradado(98, 4, ok ? '#fff0a0' : '#a0f080', ok ? '#f09020' : '#28a040', true, 4), 9, 72); r(9 + Math.round(98 * pr), 72, 98 - Math.round(98 * pr), 4, '#101c28');
    if (ok && !Sis.suave && Math.random() < .5) V.part.push({ x: 9 + Math.random() * 98, y: 72, vx: 0, vy: -50 - Math.random() * 50, t: 0, dura: .35, c: ['#ffe070', '#ff9030'][Math.random() * 2 | 0], n: 1 });
    // bytes x ciclos
    const caja = (x, w, n, c1, c2, k, et) => {
      const a = golpe(k), o = Math.round(a * 2), s = z.ciego ? '?' : fmt(n), esc = ancho(s, { negrita: true, escala: 2 }) <= w - 4 ? 2 : 1;
      r(x - o, 84 - o, w + o * 2, 22 + o * 2, '#0c1420'); im(Fondos.degradado(w - 2, 20, c1, c2, true, 6), x + 1, 85); r(x + 2, 86, w - 4, 8, '#ffffff40'); if (a > 0) { V.g.globalAlpha = Math.min(1, a * .5); r(x + 1, 85, w - 2, 20, '#ffffff'); V.g.globalAlpha = 1; }
      som(s, x + Math.floor((w - ancho(s, { negrita: true, escala: esc })) / 2), esc === 2 ? 88 : 92, '#ffffff', { negrita: true, escala: esc }); ctr(et, x, 109, w, '#b0d8f0');
    };
    caja(8, 45, z.B, '#58b0f8', '#104c98', 'B', 'bytes'); caja(63, 45, z.C, '#ffb050', '#b04008', 'C', 'ciclos'); tx('×', 56, 92, '#ffffff');
    if (enc(8, 84, 100, 32)) V.ayuda(8, 84, 100, 32, 'Bytes × ciclos', 'La salida de cada ejecución. Los patrones ponen la base y cada carta y programa suma lo suyo, de izquierda a derecha.');
    // patrones detectados
    if (z.ciego) tx('Hay cartas ocultas', 10, 122, '#90a8b8');
    else if (enJ && z.bus.length && !z.patrones.length) tx('Sin patrón', 10, 122, '#90a8b8');
    else z.patrones.filter(id => id !== 'instruccion').slice(0, 5).forEach((id, i) => { const d = D.PATRONES[id], y = 122 + i * 10; tx(Fuente.recortar(d.nombre, 78), 10, y, '#ffe898'); der('n' + (rg.nivel1 ? 1 : D.nivel(P)(id)), 106, y, '#7ca4c0'); });
    const prev = !V.anim && V.previo?.x && !V.previo.ciego ? V.previo.x : null;
    if (prev && D.perfil.ajustes.prevision) tx('Previsión ' + fmt(prev.total), 10, 173, '#a0f0a0');
    // calor
    const lim = rg.limite, px = n => Math.round(Math.min(1, n / lim) * 98), c = z.calor, zona = c >= lim ? 'Límite' : rg.fusion && c >= 100 ? 'Fusión' : c >= rg.critico ? 'Crítico' : c >= rg.turbo ? 'Turbo' : 'Normal';
    tx('Calor', 10, 185, '#b0d8f0'); der(`${c}° ${zona}`, 106, 185, c >= rg.critico ? '#ff8060' : c >= rg.turbo ? '#ffc060' : '#ffffff');
    r(8, 195, 100, 9, '#00000090');
    for (let i = 0; i < px(c); i++) r(9 + i, 196, 1, 7, i / 98 * lim >= rg.critico ? '#ff4828' : i / 98 * lim >= rg.turbo ? '#ffa030' : '#40b8f0'); r(9, 196, px(c), 2, '#ffffff50');
    if (prev && prev.calor !== c) { const a = px(Math.min(c, prev.calor)), b = px(Math.max(c, prev.calor)); if (V.t % .8 < .5) r(9 + a, 196, b - a, 7, prev.calor >= lim ? '#ff302080' : prev.calor > c ? '#ffd08070' : '#00000090'); }
    for (const m of [rg.turbo, rg.critico]) r(9 + px(m), 195, 1, 9, '#ffffff');
    if (enc(8, 183, 100, 22)) V.ayuda(8, 183, 100, 22, 'Calor', `A ${rg.turbo} entras en Turbo: ×${fmt(rg.multTurbo)} ciclos. A ${rg.critico}, Crítico: ×${fmt(rg.multCritico)}. Si llegas a ${lim}, te sobrecalientas: la mitad de ciclos y una carta corrupta. Purgar enfría ${rg.enfriaPurga}.`, { color: '#d05010', estado: prev ? `Después de ejecutar: ${prev.calor}°${prev.calor >= lim ? ' ¡sobrecalentado!' : ''}` : undefined });
    // recursos
    const num = (x, s, n, col) => { r(x, 209, 48, 24, '#00000060'); ctr(s, x, 212, 48, '#b0d8f0'); ctr(n, x, 222, 48, col, { negrita: true }); };
    num(8, 'Ejecutar', enJ ? z.ejecs : rg.ejec, enJ && z.ejecs < 2 ? '#ff9080' : '#80ccff'); num(60, 'Purgar', enJ ? z.purgas : rg.purgas, '#ffb0a0');
    r(8, 237, 100, 16, '#00000060'); tx('Créditos', 12, 242, '#b0d8f0'); der(z.creditos + ' cr', 104, 242, '#ffe070', { negrita: true });
    if (V.boton('mazo', 8, 258, 48, 20, 'Mazo')) V.panelAbierto = 'mazo';
    if (V.boton('pat', 60, 258, 48, 20, 'Patrones')) V.panelAbierto = 'patrones';
    if (V.boton('menu', 8, 282, 100, 20, 'Menú', { color: 'gris' }) && !V.anim) V.menuNativo([
      { t: 'Menú principal', icono: 'juego', negrita: true, fn: () => V.ir('menu') }, { t: 'Cómo se juega', icono: 'info', fn: () => { V.panelAbierto = 'reglas'; } }, { t: 'Ajustes del juego', icono: 'pantalla', fn: () => V.ir('ajustes') }, null,
      { t: 'Abandonar la partida', icono: 'borrar', off: P.fase === 'fin', fn: () => Sis.mensaje('Desborde', '¿Abandonar esta partida? Contará como terminada.', 'aviso', [['Abandonar', () => { if (D.partida !== P || P.fase === 'fin') return; P.derrota = true; P.fase = 'fin'; V.historia = true; V.guardar(); V.soltarPend(); }], ['Seguir']]) }]);
  }

  function menuPrograma(P, p, i) {
    const d = D.PROGRAMAS[p.id];
    V.menuNativo([{ t: d.nombre, icono: 'info', off: true }, null,
      { t: 'Mover a la izquierda', icono: 'atras', off: i === 0, fn: () => V.accion(Q => D.moverPrograma(Q, p.uid, i - 1)) }, { t: 'Mover a la derecha', icono: 'abrir', off: i === P.programas.length - 1, fn: () => V.accion(Q => D.moverPrograma(Q, p.uid, i + 1)) }, null,
      { t: `Desinstalar (+${D.valorVenta(p)} cr)`, icono: 'borrar', off: P.fase === 'fin', fn: () => V.accion(Q => D.desinstalar(Q, p.uid), () => S.moneda(0)) }]);
  }
  function estante(P, z, rg) {
    V.cristal(X0, 4, AW, 64); V.lugarProg = new Map();
    const n = z.progs.length, paso = Math.min(39, (262 - 36) / Math.max(1, n - 1));
    if (!n) ctr('Los programas que instales aparecerán aquí', 120, 26, 262, '#7ca4c0');
    let tip = null;
    z.progs.forEach((p, i) => {
      const x = 121 + i * paso, a = golpe('p' + p.uid), y = 9 - a * 5, bl = (P.fase === 'juego' && P.ronda?.bloq === p.uid) || (rg.sinComunes && D.PROGRAMAS[p.id].r === 'c');
      V.lugarProg.set(p.uid, x); if (bl) V.g.globalAlpha = .35; im(A.programa(p.id), x, y);
      if (p.id === 'emulador' && p.d.copia) im(A.icono(p.d.copia), x + 18, y + 24);
      V.g.globalAlpha = 1; if (a > 0) { V.g.globalAlpha = Math.min(1, a) * .5; r(x + 1, y + 1, 34, 42, '#ffffff'); V.g.globalAlpha = 1; }
      if (bl) { tx('X', x + 14, y + 17, '#ff5040', { negrita: true, escala: 2 }); }
      if (enc(x, 9, i === n - 1 ? 36 : Math.min(36, paso), 44)) tip = [p, x, i];
    });
    if (tip) {
      const [p, x, i] = tip, d = D.PROGRAMAS[p.id], def = D.def(p), ram = D.ramDe(p);
      V.ayuda(x, 9, 36, 44, d.nombre, d === def ? d.texto : `${def.nombre}: ${def.texto}`, { sub: `${D.RAREZAS[d.r].nombre}, ${ram} MB`, color: D.RAREZAS[d.r].color, estado: def.estado?.(p, P) || (d !== def ? d.estado(p) : undefined) });
      if (!V.anim && (V.ent.derecho || V.ent.pulsado)) menuPrograma(P, p, i);
    }
    const us = D.ramUsada(P); tx(`RAM ${us}/${rg.ram} MB`, 121, 57, us > rg.ram ? '#ff8060' : '#b0d8f0');
    const bx = 196, bw = 186; r(bx, 57, bw, 7, '#00000080'); for (let i = 0; i < rg.ram; i++) { const a = bx + 1 + Math.floor(i * (bw - 1) / rg.ram), b = bx + Math.floor((i + 1) * (bw - 1) / rg.ram); r(a, 58, b - a, 5, i < us ? '#50c878' : '#ffffff20'); if (i < us) r(a, 58, b - a, 2, '#ffffff60'); }
    // portapapeles
    for (let i = 0; i < Math.max(rg.ops, P.ops.length); i++) {
      const x = 388 + (i % 2) * 43, y = 9 + Math.floor(i / 2) * 28, id = P.ops[i];
      if (!id) { r(x + 1, y, 40, 26, '#00000038'); r(x + 2, y + 1, 38, 24, '#ffffff0c'); continue; }
      const o = D.OPERACIONES[id], e = enc(x, y, 42, 26); im(A.op(id), x, y - (e ? 1 : 0));
      if (e) {
        V.ayuda(x, y, 42, 26, o.nombre, o.texto, { sub: 'Operación de un solo uso', color: '#108088', estado: o.min && P.fase === 'juego' ? `Cartas en el bus: ${P.bus.length}` : undefined });
        if (!V.anim && (V.ent.pulsado || V.ent.derecho)) V.menuNativo([{ t: 'Usar ' + o.nombre, icono: 'abrir', negrita: true, fn: () => usar(i) }, { t: 'Tirar (+1 cr)', icono: 'borrar', fn: () => V.accion(Q => D.tirarOp(Q, i), () => S.moneda(0)) }]);
      }
    }
    if (!P.ops.length && rg.ops < 3) ctr('Operaciones', 388, 42, 85, '#7ca4c0');
  }
  function usar(i) {
    const P = D.partida, o = D.OPERACIONES[P.ops[i]], bus = P.bus.slice(); if (!o) return;
    if (V.accion(Q => D.usarOp(Q, i), () => S.patron(2))) { V.aviso(o.nombre + ': hecho'); bus.forEach(id => { V.golpes.set('c' + id, 1); const s = V.spr.get(id); if (s) V.chispas(s.x + 20, s.y + 28, 10, ['#80f0ff', '#ffffff']); if (!P.cartas[id]) V.spr.delete(id); }); }
  }

  V.ayudaCarta = (c, x, y, oculta, P) => {
    if (oculta) return V.ayuda(x, y, 40, 56, 'Carta boca abajo', 'Su valor solo se conoce al ejecutarla.');
    const f = c.f && D.FORMATOS[c.f];
    if (c.e) return V.ayuda(x, y, 40, 56, D.ESPECIALES[c.e].nombre, D.ESPECIALES[c.e].texto, { sub: 'Carta especial', color: '#e0a020' });
    const t = D.TIPOS[c.t]; V.ayuda(x, y, 40, 56, `${D.HEX[c.v]} de ${t.nombre}`, t.texto + (f ? ` ${f.nombre}: ${f.texto}` : ''), { sub: c.v > 9 ? `Vale ${c.v}` : undefined, color: t.color, estado: c.temporal ? 'Desaparece al acabar la ronda' : undefined });
  };
  function carta(c, x, y, z, v) {
    const a = golpe('c' + c.id), oculta = z.ocultas[c.id] && !(V.anim && V.anim.i >= 0 && z.bus.includes(c)), yy = y - a * 7;
    r(x + 2, yy + 4 + a * 5, 38, 54, '#00000050'); im(A.carta(c, { oculta, v: c.e ? 0 : v ?? c.v }), x, yy);
    if (c.f && c.f !== 'corrupta' && !oculta) { const p = ((V.t * 60 + c.id * 37) % 160) - 30; V.g.save(); V.g.beginPath(); V.g.rect(Math.round(x) + 1, Math.round(yy) + 1, 38, 54); V.g.clip(); for (let j = 0; j < 56; j += 2) r(x + p - j * .5, yy + j, 6, 2, '#ffffff38'); V.g.restore(); }
    if (a > 0) { V.g.globalAlpha = Math.min(1, a) * .55; r(x + 1, yy + 1, 38, 54, '#ffffff'); V.g.globalAlpha = 1; }
    return oculta;
  }
  function moverSpr(c, x, y, i) {
    let s = V.spr.get(c.id);
    if (!s) { s = { x: W + 10, y: H - 40 }; V.spr.set(c.id, s); if (i !== undefined && V.robadas++ < 9) S.robar(V.robadas); }
    const k = Sis.suave ? 1 : 1 - Math.exp(-V.dt * 17); s.x += (x - s.x) * k; s.y += (y - s.y) * k; return s;
  }

  const TUTORIAL = [
    'Haz clic en cartas de tu mano para ponerlas en el bus. Se ejecutan de izquierda a derecha, así que el orden importa.',
    'Busca patrones: valores iguales, seguidos o del mismo tipo. Si encajan varios a la vez, se suman todos.',
    'Pulsa Ejecutar. Los bytes se multiplican por los ciclos. Tienes que llegar a la cuota antes de quedarte sin ejecuciones.',
    '¿Mala mano? Pon cartas en el bus y púrgalas: robas otras y además baja el calor.',
    'Vigila el calor: por encima de la primera marca rindes más, pero si llega al límite te sobrecalientas.',
  ];
  function tutorial(P) {
    const f = D.perfil; if (f.tutorial >= TUTORIAL.length || V.anim) return false;
    if (f.tutorial === 0 && P.bus.length) f.tutorial = 1;
    if (f.tutorial === 1 && V.previo?.an.patrones.length) f.tutorial = 2;
    V.cristal(124, 144, 344, 30, '#f0c04070'); par(TUTORIAL[f.tutorial], 130, 149, 268, '#ffffff');
    if (V.boton('tut', 406, 149, 56, 18, f.tutorial === TUTORIAL.length - 1 ? 'Entendido' : 'Siguiente', { color: 'claro' })) { f.tutorial++; D.guardarPerfil(); }
    return true;
  }

  function mesa(P, z, rg) {
    const n = Math.max(rg.ranuras, z.bus.length), pb = Math.min(46, 340 / n), bx = X0 + (AW - (n * pb - 6)) / 2, by = 84, vivo = !V.anim && P.fase === 'juego', E = V.ent;
    tx(rg.inverso ? 'Bus, se lee de derecha a izquierda' : 'Bus', bx, 74, '#b0d8f0');
    for (let i = 0; i < n; i++) { const x = bx + i * pb; r(x, by, 40, 56, '#00000040'); r(x + 1, by + 1, 38, 54, '#ffffff10'); r(x + 1, by + 1, 38, 1, '#00000060'); ctr(i + 1, x, by + 25, 40, '#ffffff30'); }
    const nm = z.mano.length, pm = Math.min(44, (AW - 48) / Math.max(1, nm - 1)), mx = X0 + (AW - ((nm - 1) * pm + 40)) / 2, my = 180;
    V.robadas = V.robadas || 0;
    // qué carta hay bajo el ratón
    let sobre = null; const arr = V.arr;
    if (vivo && !arr?.movida) {
      z.bus.forEach((c, i) => { if (enc(bx + i * pb, by, Math.min(40, pb), 56)) sobre = { c, i, en: 'bus', x: bx + i * pb, y: by }; });
      z.mano.forEach((c, i) => { if (enc(mx + i * pm, my - 4, i === nm - 1 ? 40 : Math.min(40, pm), 60)) sobre = { c, i, en: 'mano', x: mx + i * pm, y: my }; });
    }
    z.bus.forEach((c, i) => {
      if (arr?.movida && arr.id === c.id) return;
      const s = moverSpr(c, bx + i * pb, by, i), v = z.vals?.[i], mia = z.invertido ? 15 - c.v : c.v, oc = carta(c, s.x, s.y, z, c.e ? 0 : mia);
      if (!oc && !z.ciego && v !== null && v !== undefined && (c.e === 'equis' || (c.f === 'enlazada' && v !== mia))) { r(s.x + 13, s.y - 7, 14, 11, '#101820'); ctr(D.HEX[v], s.x + 13, s.y - 5, 14, '#80ffb0', { negrita: true }); }
    });
    z.mano.forEach((c, i) => { if (arr?.movida && arr.id === c.id) return; const s = moverSpr(c, mx + i * pm, my - (sobre?.c === c ? 7 : 0), i); carta(c, s.x, s.y, z, c.e ? 0 : z.invertido ? 15 - c.v : c.v); });
    V.robadas = 0;
    if (sobre && !arr) V.ayudaCarta(sobre.c, sobre.x, sobre.y - (sobre.en === 'mano' ? 7 : 0), z.ocultas[sobre.c.id], P);
    if (!vivo) { V.arr = null; return; }
    // pulsar o arrastrar
    if (sobre && E.pulsado) { const s = V.spr.get(sobre.c.id); V.arr = { id: sobre.c.id, x0: E.x, y0: E.y, dx: E.x - s.x, dy: E.y - s.y }; }
    if (V.arr) {
      const a = V.arr; if (Math.hypot(E.x - a.x0, E.y - a.y0) > 5) a.movida = true;
      const c = P.cartas[a.id], s = V.spr.get(a.id);
      if (!c || !s) V.arr = null;
      else if (E.abajo && a.movida) { s.x = E.x - a.dx; s.y = E.y - a.dy; carta(c, s.x, s.y, z, z.invertido ? 15 - c.v : c.v); }
      else if (!E.abajo) {
        V.arr = null;
        if (!a.movida) tocar(P, a.id);
        else if (s.y + 28 < 160) { const i = Math.max(0, Math.round((s.x - bx) / pb)); ligera(Q => D.alBus(Q, a.id, Math.min(i, Q.bus.length)), S.carta); }
        else ligera(Q => D.aMano(Q, a.id, Math.max(0, Math.min(nm, Math.round((s.x - mx) / pm)))), S.quitar);
      }
    }
    if (V.capa !== (V.panelAbierto ? 1 : 0)) return;
    for (const k of E.teclas) { if (/^[0-9]$/.test(k)) { const id = P.mano[(+k + 9) % 10]; if (id) tocar(P, id); } if (k === 'Backspace') devolver(P); }
    // botones
    const y = 248, e = D.noSePuede(P, rg), gratis = rg.purgaGratis && !rg.sinPurgas && !P.ronda.purgaGratis;
    if (V.boton('ov', 120, y, 48, 22, 'Valor', { color: 'gris', tecla: 'v' })) ligera(Q => D.ordenar(Q, 'valor'), S.carta);
    if (V.boton('ot', 171, y, 48, 22, 'Tipo', { color: 'gris', tecla: 't' })) ligera(Q => D.ordenar(Q, 'tipo'), S.carta);
    const caliente = V.previo?.x?.calor >= rg.limite;
    if (V.boton('ej', 226, y - 2, 96, 26, 'Ejecutar', { color: caliente ? 'naranja' : 'verde', off: !!e, negrita: true, tecla: 'Enter' })) { lanzar(); return; }
    if (e && P.bus.length && enc(226, y, 96, 26)) V.ayuda(226, y, 96, 26, 'No se puede ejecutar', e);
    if (V.boton('pu', 328, y - 2, 76, 26, gratis ? 'Purga gratis' : 'Purgar', { color: 'rojo', off: !P.bus.length || (!gratis && P.purgas <= 0), tecla: 'x' })) { const c = copiaCartas(P, P.bus); if (V.accion(D.purgar, S.purga)) { c.forEach(k => { if (!P.mano.includes(k.id)) despedir(k); }); if (D.perfil.tutorial === 3) D.perfil.tutorial = 4; } }
    if (V.boton('de', 410, y, 62, 22, 'Devolver', { color: 'gris', off: !P.bus.length })) devolver(P);
    if (!tutorial(P) && caliente && !V.previo.ciego) ctr('Esta ejecución te sobrecalentará', X0, 152, AW, V.t % .6 < .35 ? '#ff8060' : '#ffc0a0', { negrita: true });
    else if (P.admin) ctr('Permisos de administrador: ×2 ciclos', X0, 164, AW, '#ffe070');
  }
  const tocar = (P, id) => P.bus.includes(id) ? ligera(Q => D.aMano(Q, id), S.quitar) : ligera(Q => D.alBus(Q, id), S.carta);
  const devolver = P => ligera(Q => { Q.bus.slice().forEach(id => D.aMano(Q, id)); }, S.quitar);

  // Hardware, temporales y archivos especiales instalados
  function etiquetas(P) {
    let x = 120; const y = 294;
    const pon = (s, c, d, sub, estado) => { const w = ancho(s) + 8; if (x + w > 474) return; r(x, y, w, 12, '#0c1420'); r(x + 1, y + 1, w - 2, 10, c); r(x + 1, y + 1, w - 2, 4, '#ffffff30'); tx(s, x + 4, y + 3, '#ffffff'); if (enc(x, y, w, 12)) V.ayuda(x, y, w, 12, d.nombre, d.texto, { sub, estado, color: c }); x += w + 3; };
    for (const id in P.hw) pon(D.HARDWARE[id].sigla + (P.hw[id] > 1 ? '×' + P.hw[id] : ''), '#206838', D.HARDWARE[id], 'Hardware');
    P.temp.forEach(t => pon(`${D.HARDWARE[t.id].sigla} ${t.quedan}`, '#285890', D.HARDWARE[t.id], 'Hardware temporal', `Quedan ${t.quedan} rondas`));
    P.raros.forEach(id => pon('.' + D.RAROS[id].ext, '#702888', D.RAROS[id], 'Archivo especial'));
  }

  /* --- Fases fuera de la mesa --- */
  function elegir(P) {
    if (P.etapa === 2) {
      const a = P.jefes.map(j => D.ANOMALIAS[j]);
      V.ventana(176, 84, 240, 170, a.length > 1 ? 'Dos anomalías' : 'Anomalía', Iconos.p.info);
      im(Iconos.g.aviso, 188, 110); tx(Fuente.recortar(a[0].nombre, 176, true), 230, 112, '#b02818', { negrita: true }); let y = 126 + par(a[0].texto, 230, 126, 174, '#202c38');
      if (a[1]) { tx(a[1].nombre, 230, y + 4, '#b02818', { negrita: true }); par(a[1].texto, 230, y + 17, 174, '#202c38'); }
      tx('Cuota', 190, 200, '#58687c'); tx(fmt(D.cuotaDe(P)), 226, 200, '#101c28', { negrita: true });
      if (V.boton('ini', 246, 220, 100, 24, 'Hacerle frente', { color: 'rojo', negrita: true, tecla: 'Enter' })) V.accion(D.empezar, () => S.robar(4));
      return;
    }
    ctr('Elige la siguiente tarea', X0, 80, AW, '#ffffff', { negrita: true });
    P.tareas.forEach((id, i) => {
      const t = D.TAREAS[id], x = 126 + i * 174, y = 94; V.ventana(x, y, 166, 136, t.nombre, Iconos.p.texto);
      par(t.texto, x + 12, y + 28, 142, '#202c38'); tx('Cuota', x + 12, y + 60, '#58687c'); der(fmt(D.cuotaDe(P, id)), x + 154, y + 60, '#101c28', { negrita: true });
      tx('Premio', x + 12, y + 74, '#58687c'); par(D.PREMIOS[t.premio].texto, x + 12, y + 85, 142, '#207838');
      if (V.boton('t' + i, x + 33, y + 108, 100, 20, 'Aceptar', { color: i ? 'naranja' : 'azul' })) V.accion(Q => D.empezar(Q, i), () => S.robar(4));
    });
    const j = P.jefes.map(k => D.ANOMALIAS[k]); V.cristal(150, 240, 292, 40, '#50101850'); tx('Al final de este sector: ' + j.map(k => k.nombre).join(' y '), 158, 246, '#ff9080'); par(j[0].texto, 158, 257, 276, '#e0d0d0');
  }
  function cobro(P) {
    if (!P.cobro) return;
    if (!V.cobroT) V.cobroT = V.t; const n = Math.floor((V.t - V.cobroT) / .22), l = P.cobro;
    if (n !== V.cobroN && n > 0 && n <= l.length) S.moneda(0); V.cobroN = n;
    V.ventana(186, 82, 220, 172, P.etapa === 2 ? 'Anomalía resuelta' : 'Ronda superada', Iconos.p.juego);
    l.slice(0, n).forEach(([s, c], i) => { tx(Fuente.recortar(s, 150), 200, 110 + i * 13, '#202c38'); der((c > 0 ? '+' : '') + c + ' cr', 392, 110 + i * 13, '#207838', { negrita: true }); });
    if (n > l.length) {
      r(200, 112 + l.length * 13, 192, 1, '#a8b8c8'); tx('Total', 200, 117 + l.length * 13, '#101c28', { negrita: true }); der('+' + l.reduce((s, k) => s + k[1], 0) + ' cr', 392, 117 + l.length * 13, '#101c28', { negrita: true });
      if (P.premio) { tx('Además', 200, 188, '#58687c'); par(P.premio, 200, 199, 192, '#1858a8'); }
    }
    if (V.boton('cob', 246, 224, 100, 22, 'Ir a la tienda', { color: 'verde', negrita: true, tecla: 'Enter' })) { V.cobroT = 0; V.accion(D.cobrar, () => S.moneda(1)); }
  }
  function tienda(P) {
    const T = P.tienda, E = V.ent;
    const precio = (x, y, w, a) => { const s = a.vendido ? 'Vendido' : a.coste + ' cr', q = P.creditos >= a.coste; ctr(s, x, y, w, a.vendido ? '#7c90a0' : q ? '#ffe070' : '#ff8870', { negrita: !a.vendido }); };
    const art = (sec, i, a, x, y, w, h, img, nombre, texto, sub, color) => {
      const e = !a.vendido && enc(x, y, w, h + 10); if (a.vendido) { r(x, y, w, h, '#00000038'); } else { r(x + 2, y + 3, w, h, '#00000050'); im(img, x, y - (e ? 3 : 0)); }
      precio(x - 4, y + h + 4, w + 8, a);
      if (e) { V.ayuda(x, y - 3, w, h + 12, nombre, texto, { sub, color, estado: 'Clic para comprar' }); if (E.pulsado) V.act = sec + i; if (E.soltado && V.act === sec + i) V.accion(Q => D.comprar(Q, sec, i), () => { S.moneda(0); V.chispas(x + w / 2, y + h / 2, 14, ['#ffe070', '#ffffff']); }); }
    };
    const np = T.programas.length;
    V.cristal(X0, 72, 190, 84); tx('Programas', 122, 78, '#b0d8f0'); T.programas.forEach((a, i) => { const d = D.PROGRAMAS[a.id]; art('programas', i, a, 124 + i * (np > 3 ? 45 : 58), 92, 36, 44, A.programa(a.id), d.nombre, d.texto, `${D.RAREZAS[d.r].nombre}, ${d.ram} MB de RAM`, D.RAREZAS[d.r].color); });
    V.cristal(310, 72, 166, 84); tx('Hardware', 316, 78, '#b0d8f0'); T.hw.forEach((a, i) => { const d = D.HARDWARE[a.id]; art('hw', i, a, 318 + i * 50, 96, 42, 34, A.hw(a.id), d.nombre, d.texto, d.dura ? 'Temporal' : 'Permanente en esta partida', d.dura ? '#285890' : '#206838'); });
    tx('Instalador', 420, 78, '#b0d8f0'); T.paquetes.forEach((a, i) => { const d = D.PAQUETES[a.tipo]; art('paquetes', i, a, 424, 92, 42, 42, A.paquete(a.tipo), d.nombre, d.texto, undefined, '#904810'); });
    V.cristal(X0, 160, 106, 86); tx('Cartas', 122, 166, '#b0d8f0'); T.cartas.forEach((a, i) => { const c = a.carta, d = c.e ? D.ESPECIALES[c.e] : D.TIPOS[c.t], f = c.f && D.FORMATOS[c.f]; art('cartas', i, a, 124 + i * 49, 176, 40, 56, A.carta(c), c.e ? d.nombre : `${D.HEX[c.v]} de ${d.nombre}`, d.texto + (f ? ` ${f.nombre}: ${f.texto}` : ''), c.e ? 'Carta especial' : undefined, c.e ? '#e0a020' : d.color); });
    V.cristal(226, 160, 152, 86); tx('Operaciones', 232, 166, '#b0d8f0'); T.ops.forEach((a, i) => { const d = D.OPERACIONES[a.id]; art('ops', i, a, 233 + i * 48, 190, 42, 26, A.op(a.id), d.nombre, d.texto, 'Operación de un solo uso', '#108088'); });
    const cr = D.costeRenovar(P);
    if (V.boton('ren', 384, 166, 90, 24, cr ? `Renovar: ${cr} cr` : 'Renovar gratis', { color: 'naranja', off: P.creditos < cr, tecla: 'r' })) V.accion(D.renovar, () => { for (let i = 0; i < 5; i++) S.robar(i); });
    if (V.boton('sig', 384, 198, 90, 40, 'Siguiente', { color: 'verde', negrita: true })) V.accion(D.siguiente, S.carta);
    ctr('Haz clic en un programa de arriba para moverlo o desinstalarlo.', X0, 256, AW, '#9cc0d8');
  }
  function paquete(P) {
    const { tipo, opciones } = P.paquete, d = D.PAQUETES[tipo], n = opciones.length;
    V.ventana(156, 90, 280, 150, d.nombre, Iconos.p.abrir); ctr(tipo === 'raros' ? 'Elige uno. No se puede desinstalar.' : 'Elige uno', 156, 116, 280, '#202c38');
    opciones.forEach((o, i) => {
      const w = tipo === 'ops' ? 42 : tipo === 'cartas' ? 40 : 36, h = tipo === 'ops' ? 26 : tipo === 'cartas' ? 56 : 44, p = 60, x = 296 - (n * p - (p - w)) / 2 + i * p, y = 134 + (56 - h) / 2, e = enc(x, y, w, h);
      const c = o.carta, q = c ? (c.e ? D.ESPECIALES[c.e] : D.TIPOS[c.t]) : { ops: D.OPERACIONES, programas: D.PROGRAMAS, raros: D.RAROS }[tipo][o.id];
      r(x + 2, y + 3, w, h, '#00000040'); im(c ? A.carta(c) : tipo === 'ops' ? A.op(o.id) : tipo === 'raros' ? A.raro(o.id) : A.programa(o.id), x, y - (e ? 3 : 0));
      if (!e) return;
      if (c) V.ayudaCarta(c, x, y); else V.ayuda(x, y, w, h, q.nombre, q.texto, { sub: q.r ? `${D.RAREZAS[q.r].nombre}, ${q.ram} MB de RAM` : undefined, color: q.r ? D.RAREZAS[q.r].color : undefined });
      if (V.ent.pulsado) V.act = 'pq' + i; if (V.ent.soltado && V.act === 'pq' + i) V.accion(Q => D.abrirPaquete(Q, i), () => S.patron(2));
    });
    if (V.boton('om', 256, 210, 80, 20, 'Omitir', { color: 'claro' })) V.accion(Q => D.abrirPaquete(Q, -1));
  }
  function evento(P) {
    const e = D.EVENTOS[P.evento.id], res = P.evento.resultado; V.ventana(166, 80, 260, 182, e.titulo, Iconos.p.info);
    im(Iconos.g[e.icono], 178, 106); par(res || e.texto, 220, 106, 192, '#202c38');
    if (res) { if (V.boton('ev', 256, 230, 80, 22, 'Aceptar', { color: 'azul', tecla: 'Enter' })) V.accion(D.cerrarEvento); return; }
    e.opciones.forEach((o, i) => { const y = 154 + i * 50; if (V.boton('eo' + i, 180, y, 232, 20, o.t, { color: 'claro', off: o.si && !o.si(P) })) V.accion(Q => D.responder(Q, i), () => S.patron(0)); par(o.s, 184, y + 24, 224, '#58687c'); });
  }
  function fin(P) {
    const g = !P.derrota, s = P.stats; V.ventana(176, 78, 240, 190, g ? 'Sesión completada' : 'La sesión ha dejado de responder', Iconos.p.juego);
    im(Iconos.g[g ? 'info' : 'aviso'], 188, 104); tx(g ? '¡Todos los sectores completos!' : P.etapa === 2 ? 'Te ha vencido: ' + D.ANOMALIAS[P.jefes[0]].nombre : 'No has llegado a la cuota', 228, 106, g ? '#207838' : '#b02818');
    tx(g ? 'El contador se ha desbordado.' : `Sector ${P.sector}, ${fmt(P.salida)} de ${fmt(P.cuota)}`, 228, 119, '#202c38');
    const fav = Object.entries(s.patrones).filter(k => k[0] !== 'instruccion').sort((a, b) => b[1] - a[1])[0];
    [['Mejor ejecución', fmt(s.mejor)], ['Patrón favorito', fav ? D.PATRONES[fav[0]].nombre : 'Ninguno'], ['Ejecuciones', s.ejec], ['Sobrecalentamientos', s.sobre], ['Tiempo', D.dura(P.tiempo)]].forEach(([a, b], i) => { tx(a, 192, 144 + i * 13, '#58687c'); der(b, 400, 144 + i * 13, '#101c28', { negrita: true }); });
    const cerrar = e => { D.partida = null; V.spr.clear(); D.guardarPartida(); V.ir(e); };
    if (g && V.boton('inf', 190, 216, 212, 20, 'Seguir sin límite de sectores', { color: 'naranja' })) { V.accion(D.continuar); return; }
    if (V.boton('otra', 190, 240, 104, 20, 'Nueva partida', { color: 'verde' })) cerrar('nueva'); else if (V.boton('mp', 298, 240, 104, 20, 'Menú principal', { color: 'gris' })) cerrar('menu');
  }

  V.partida = () => {
    const P = D.partida; if (!P) { V.ir('menu'); return; }
    avanzarAnim(V.dt);
    if (V.ent.activa && P.fase !== 'fin') P.tiempo += V.dt;
    const z = visto(P), rg = D.reglas(P), fase = V.anim ? 'juego' : P.fase;
    S.musica(['juego', 'elegir'].includes(fase) ? (P.etapa === 2 && fase === 'juego' ? 'jefe' : 'juego') : 'tienda', z.calor);
    V.fondo(P.sector, P.etapa === 2 && fase === 'juego', fase === 'juego' ? z.calor : 0);
    panelIzquierdo(P, z, rg); estante(P, z, rg);
    if (fase !== 'cobro') V.cobroT = 0;
    if (fase === 'juego') mesa(P, z, rg); else { V.spr.clear(); ({ elegir, cobro, tienda, paquete, evento, fin })[fase]?.(P); }
    etiquetas(P);
    V.fant = V.fant.filter(f => (f.t += V.dt) < .35); V.fant.forEach(f => { const k = f.t / .35; V.g.globalAlpha = 1 - k; im(A.carta(f.c), f.x + (W - f.x) * k * k, f.y + (H - f.y) * k * k); V.g.globalAlpha = 1; });
    if (V.anim?.fase === 'total') { const a = V.anim, s = fmt(Math.floor(a.x.total * Math.min(1, a.t / .3))), o = { negrita: true, escala: 3 }; V.g.globalAlpha = a.t > .85 ? Math.max(0, (1.05 - a.t) / .2) : 1; const x = 296 - ancho(s, o) / 2; for (const [p, q] of [[-2, 0], [2, 0], [0, -2], [0, 2], [2, 3]]) tx(s, x + p, 150 + q, '#081018', o); tx(s, x, 150, '#ffe070', o); V.g.globalAlpha = 1; }
  };

  /* --- Un cuadro completo. ent = entrada ya traducida a este lienzo (ver js/apps/juego.js) --- */
  V.cuadro = (g, dt, ent) => {
    V.g = g; V.ent = ent; V.dt = dt; V.t += dt; V.tip = null; V.capa = 0;
    if (ent.pulsado) V.act = null;
    g.save(); g.clearRect(0, 0, W, H);
    if (V.sac > .2) { g.translate(Math.round((Math.random() - .5) * V.sac), Math.round((Math.random() - .5) * V.sac)); V.sac *= Math.pow(.002, dt); } else V.sac = 0;
    (V.escena === 'partida' ? V.partida : V.pantallas[V.escena] || V.pantallas.menu)();
    if (V.panelAbierto) { V.tip = null; V.capa = 1; r(0, 0, W, H, '#04101c90'); V.paneles[V.panelAbierto](); }
    efectos(dt);
    if (V.destello > 0) { g.globalAlpha = V.destello * .5; r(0, 0, W, H, '#ff4020'); g.globalAlpha = 1; V.destello = quieto() ? 0 : Math.max(0, V.destello - dt * 2.5); }
    if (V.toast) { const t = V.toast, w = Math.min(W - 10, ancho(t.s) + 24), x = V.escena === 'partida' ? X0 + (AW - w) / 2 : (W - w) / 2; t.t -= dt; g.globalAlpha = Math.min(1, t.t * 3); V.cristal(x, 274, w, 17, t.ok ? '#208838d0' : '#b02818d0'); ctr(t.s, x, 279, w, '#ffffff'); g.globalAlpha = 1; if (t.t <= 0) V.toast = null; }
    if (ent.activa || ent.dentro) dibujarAyuda();
    g.restore();
    if (ent.soltado) V.act = null;
  };
})(Desborde);
