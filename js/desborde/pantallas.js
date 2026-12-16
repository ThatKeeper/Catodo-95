/* DESBORDE · Pantallas fuera de la partida (menú, nueva, colección, historial, ajustes) y paneles superpuestos. */
(D => {
  const V = D.V, A = D.Arte, S = D.Sonidos, W = V.W, H = V.H, { r, tx, ctr, der, som, par, fmt, enc, cristal, boton } = V;
  const im = (c, x, y, a, b) => a ? V.g.drawImage(c, Math.round(x), Math.round(y), a, b) : V.g.drawImage(c, Math.round(x), Math.round(y));
  const sel = { equipo: 'sobremesa', dif: 0, desafio: null };
  const cabecera = (t, volver = 'menu') => { S.musica('menu'); V.fondo(1); cristal(4, 4, 472, 24); tx(t, 14, 13, '#ffffff', { negrita: true }); if (boton('vol', 402, 7, 70, 18, 'Volver', { color: 'gris', tecla: 'Escape' })) V.ir(D.partida && V.desde === 'partida' ? 'partida' : volver); };
  const comoSe = d => d.hito ? `Bloqueado. ${D.HITOS[d.hito].secreto ? 'No se sabe cómo.' : D.HITOS[d.hito].texto}` : '';
  const exacto = n => Math.floor(n).toLocaleString('es');

  function encender() {
    const va = () => { D.partida = D.nueva({ equipo: sel.desafio ? 'sobremesa' : sel.equipo, dif: sel.desafio ? 0 : sel.dif, desafio: sel.desafio, veto: D.veto() }); V.spr.clear(); V.anim = null; V.historia = false; V.guardar(); V.ir('partida'); S.patron(0); };
    if (D.partida && D.partida.fase !== 'fin') Sis.mensaje('Desborde', 'Hay una partida guardada. Si empiezas otra, la anterior se pierde.', 'aviso', [['Empezar', va], ['Cancelar']]); else va();
  }

  V.pantallas = {
    menu() {
      S.musica('menu'); V.fondo(1); V.desde = 'menu'; const f = D.perfil, t = V.t;
      // título: un contador que se desborda
      const n = Math.floor(t * 22) % 300, lleno = n > 255, dig = (lleno ? 0 : n).toString(2).padStart(8, '0');
      for (let i = 0; i < 8; i++) { const x = 36 + i * 24, on = dig[i] === '1' || lleno; r(x, 58, 21, 5, '#00000070'); r(x + 1, 59, 19, 3, lleno ? (V.t % .3 < .15 ? '#ffe070' : '#ff8040') : on ? '#60d0ff' : '#ffffff18'); }
      if (n === 256 && V.ultN !== 256) V.chispas(220, 60, 22, ['#ffe070', '#ff9040', '#80e0ff'], 100); V.ultN = n;
      som('Desborde', 36, 24, '#ffffff', { negrita: true, escala: 4 }); tx('Versión 1.0', 250, 60, '#90c0d8');
      const P = D.partida, hay = P && P.fase !== 'fin', b = (i, id, s, c) => boton(id, 36, 80 + i * 32, 136, 25, s, { color: c, negrita: i === 0, tecla: i === 0 ? 'Enter' : undefined });
      if (b(0, 'con', P ? (hay ? 'Continuar' : 'Ver resultado') : 'Nueva partida', 'verde')) V.ir(P ? 'partida' : 'nueva');
      if (b(1, 'nue', P ? 'Nueva partida' : 'Cómo se juega')) { if (P) V.ir('nueva'); else V.panelAbierto = 'reglas'; }
      if (b(2, 'des', 'Desafíos')) V.ir('desafios'); if (b(3, 'col', 'Colección')) V.ir('coleccion'); if (b(4, 'his', 'Historial')) V.ir('historial'); if (b(5, 'aju', 'Ajustes', 'gris')) V.ir('ajustes');
      cristal(196, 80, 268, 90);
      if (P) { tx(hay ? 'Partida en marcha' : 'Partida terminada', 206, 88, '#ffffff', { negrita: true }); tx(`${P.desafio ? D.DESAFIOS[P.desafio].nombre : D.EQUIPOS[P.equipo].nombre}, ${D.DIFICULTADES[P.dif].nombre}`, 206, 102, '#b0d8f0'); tx(`Sector ${P.sector}, ${P.creditos} cr`, 206, 114, '#b0d8f0'); P.programas.slice(0, 7).forEach((p, i) => im(A.programa(p.id), 206 + i * 35, 124, 32, 39)); if (!P.programas.length) tx('Sin programas instalados', 206, 138, '#7ca4c0'); }
      else { tx(f.partidas ? 'Todo listo' : 'Te damos la bienvenida', 206, 88, '#ffffff', { negrita: true }); par(f.partidas ? 'No hay ninguna partida en marcha. Cada una es distinta: cambian las tareas, la tienda y las anomalías.' : 'Coloca cartas en el bus, encadena patrones y haz que el contador no quepa en su casilla. La primera partida te explica el resto.', 206, 104, 248, '#b0d8f0'); }
      cristal(196, 176, 268, 94); [['Partidas', f.partidas], ['Victorias', f.victorias], ['Récord', fmt(f.mejor)]].forEach(([a, c], i) => { ctr(a, 200 + i * 87, 184, 87, '#90c0d8'); ctr(c, 200 + i * 87, 196, 87, '#ffe070', { negrita: true }); });
      const H2 = Object.entries(D.HITOS).filter(([id, h]) => !f.hitos[id] && !h.secreto).map(([, h]) => { const [a, c] = h.va(f); return { h, a, c, k: a / c }; }).sort((a, c) => c.k - a.k).slice(0, 3);
      tx(`Hitos ${Object.keys(f.hitos).length} de ${Object.keys(D.HITOS).length}`, 206, 214, '#ffffff', { negrita: true });
      H2.forEach(({ h, a, c, k }, i) => { const y = 228 + i * 13; tx(Fuente.recortar(h.texto, 178), 206, y, '#b0d8f0'); r(390, y, 66, 7, '#00000080'); r(391, y + 1, Math.round(64 * Math.min(1, k)), 5, '#50c878'); });
      if (!H2.length) tx('Lo has encontrado todo. Casi todo.', 206, 230, '#b0d8f0');
      tx('Se guarda solo. Puedes minimizar o cerrar cuando quieras.', 196, 284, '#90c0d8');
    },

    nueva() {
      cabecera('Nueva partida'); sel.desafio = null;
      if (!D.desbloqueado(D.EQUIPOS[sel.equipo])) sel.equipo = 'sobremesa';
      Object.entries(D.EQUIPOS).forEach(([id, e], i) => {
        const x = 12 + (i % 2) * 118, y = 38 + Math.floor(i / 2) * 64, ok = D.desbloqueado(e), on = sel.equipo === id, q = enc(x, y, 112, 58);
        cristal(x, y, 112, 58, on ? '#40a0f080' : q ? '#40709060' : undefined); V.g.globalAlpha = ok ? 1 : .3; im(Iconos.g.equipo, x + 40, y + 6); V.g.globalAlpha = 1; ctr(ok ? e.nombre : 'Bloqueado', x, y + 44, 112, on ? '#ffffff' : '#b0d8f0', { negrita: on });
        if (q) { if (!ok) V.ayuda(x, y, 112, 58, 'Bloqueado', comoSe(e).replace('Bloqueado. ', '')); else if (V.ent.pulsado) { sel.equipo = id; Sonido.clic(); } }
      });
      const e = D.EQUIPOS[sel.equipo]; cristal(254, 38, 214, 92); tx(e.nombre, 264, 47, '#ffffff', { negrita: true }); par(e.texto, 264, 62, 194, '#b0d8f0');
      const max = D.perfil.difMax; sel.dif = Math.min(sel.dif, max); cristal(254, 136, 214, 94); tx('Dificultad', 264, 144, '#ffffff', { negrita: true });
      if (boton('d-', 264, 156, 20, 18, '-', { off: !sel.dif })) sel.dif--; if (boton('d+', 438, 156, 20, 18, '+', { off: sel.dif >= max })) sel.dif++;
      ctr(D.DIFICULTADES[sel.dif].nombre, 288, 162, 146, '#ffe070', { negrita: true }); par(D.DIFICULTADES[sel.dif].texto + (sel.dif > 1 ? ' Se suma a lo anterior.' : ''), 264, 181, 194, '#b0d8f0');
      if (sel.dif === max && max < D.DIFICULTADES.length - 1) tx('Gana aquí para abrir la siguiente', 264, 217, '#7ca4c0');
      if (boton('enc', 290, 246, 142, 34, 'Encender', { color: 'verde', negrita: true, tecla: 'Enter' })) encender();
    },

    desafios() {
      cabecera('Desafíos'); let i = 0;
      for (const id in D.DESAFIOS) {
        const d = D.DESAFIOS[id], ok = D.desbloqueado(d), x = 12 + (i % 2) * 232, y = 36 + Math.floor(i / 2) * 90; cristal(x, y, 224, 84);
        tx(ok ? d.nombre : 'Bloqueado', x + 10, y + 9, ok ? '#ffffff' : '#7ca4c0', { negrita: true }); if (D.perfil.desafios[id]) der('Completado', x + 214, y + 9, '#80f0a0');
        par(ok ? d.texto : comoSe(d).replace('Bloqueado. ', ''), x + 10, y + 23, 204, '#b0d8f0'); if (ok && boton('x' + id, x + 138, y + 62, 78, 17, 'Empezar', { color: 'naranja' })) { sel.desafio = id; encender(); }
        i++;
      }
    },

    coleccion() {
      cabecera('Colección');
      const T = [['programas', 'Programas'], ['patrones', 'Patrones'], ['cartas', 'Cartas'], ['ops', 'Operac.'], ['hw', 'Hardware'], ['raros', 'Archivos'], ['jefes', 'Anomalías'], ['hitos', 'Hitos']];
      T.forEach(([k, s], i) => { if (boton('tab' + k, 6 + i * 59, 33, 56, 18, s, { color: V.tab === k ? 'naranja' : 'azul' })) V.tab = k; });
      cristal(6, 56, 468, 250); const f = D.perfil, todo = [];
      const rej = (w, h, px, py, l) => { const c = Math.floor(452 / px); l.forEach((o, i) => { const x = 16 + (i % c) * px, y = 66 + Math.floor(i / c) * py, e = enc(x, y, w, h); r(x + 2, y + 2, w, h, '#00000040'); im(o.ok ? o.img() : A.desconocido(w, h), x, y - (e ? 2 : 0)); if (e) V.ayuda(x, y, w, h, o.ok ? o.n : '???', o.ok ? o.t : o.b, { sub: o.ok ? o.s : undefined, color: o.c }); }); };
      const pon = (tabla, img, x = () => ({})) => Object.entries(D[tabla]).map(([id, d]) => ({ ok: D.desbloqueado(d), n: d.nombre, t: d.texto, b: comoSe(d), img: () => img(id), ...x(d, id) }));
      const G = {
        programas: () => rej(36, 44, 41, 49, pon('PROGRAMAS', id => A.programa(id), (d, id) => ({ s: `${D.RAREZAS[d.r].nombre}, ${d.ram} MB${f.programas[id] ? '' : ', sin usar'}`, c: D.RAREZAS[d.r].color }))),
        cartas: () => rej(40, 56, 50, 66, [...Object.entries(D.TIPOS).map(([t, d], i) => ({ ok: true, n: d.nombre, t: d.texto, s: 'Tipo', c: d.color, img: () => A.carta({ v: 4 + i * 3, t }) })), ...Object.entries(D.FORMATOS).map(([k, d]) => ({ ok: true, n: d.nombre, t: d.texto, s: 'Formato', c: d.color, img: () => A.carta({ v: 7, t: 'dato', f: k }) })), ...Object.entries(D.ESPECIALES).map(([k, d]) => ({ ok: true, n: d.nombre, t: d.texto, s: 'Carta especial', c: '#e0a020', img: () => A.carta({ v: 0, e: k }) }))]),
        ops: () => rej(42, 26, 50, 36, pon('OPERACIONES', id => A.op(id), () => ({ s: 'Operación', c: '#108088' }))),
        hw: () => rej(42, 34, 54, 48, pon('HARDWARE', id => A.hw(id), d => ({ s: d.dura ? 'Temporal' : 'Permanente', c: '#206838' }))),
        raros: () => rej(36, 44, 54, 60, pon('RAROS', id => A.raro(id), () => ({ s: 'Archivo especial', c: '#702888' }))),
        patrones: () => listaPatrones(16, 64, 448, f.patrones, null),
        jefes: () => Object.entries(D.ANOMALIAS).forEach(([id, d], i) => { const x = 16 + (i % 2) * 228, y = 64 + Math.floor(i / 2) * 26, n = f.jefes[id]; tx(n ? d.nombre : '???', x, y, n ? '#ff9080' : '#7ca4c0', { negrita: true }); if (n) der('×' + n, x + 216, y, '#80f0a0'); tx(Fuente.recortar(n ? d.texto : d.ultimo ? 'Espera en el último sector.' : `Aparece desde el sector ${d.desde}.`, 220), x, y + 11, '#b0d8f0'); if (n && enc(x, y - 2, 220, 22)) V.ayuda(x, y - 2, 220, 22, d.nombre, d.texto, { color: '#c03020' }); }),
        hitos: () => Object.entries(D.HITOS).forEach(([id, h], i) => { const x = 16 + (i % 2) * 228, y = 64 + Math.floor(i / 2) * 26, ok = f.hitos[id], [a, b] = h.va(f), sec = h.secreto && !ok; r(x, y, 9, 9, '#0c1420'); r(x + 1, y + 1, 7, 7, ok ? '#50c878' : '#304050'); tx(sec ? '???' : h.nombre, x + 14, y + 1, ok ? '#ffffff' : '#90a8b8', { negrita: true }); if (!ok && !sec) der(`${exacto(Math.min(a, b))}/${exacto(b)}`, x + 216, y + 1, '#7ca4c0'); tx(Fuente.recortar(sec ? 'Nadie sabe qué es esto.' : h.texto, 200), x + 14, y + 12, '#b0d8f0'); const c = D.contenidoDe(id); if (!sec && c.length && enc(x, y, 218, 22)) V.ayuda(x, y, 218, 20, h.nombre, (ok ? 'Desbloqueado: ' : 'Desbloquea: ') + c.map(k => k.nombre).join(', ') + '.'); }),
      };
      G[V.tab]();
    },

    historial() {
      cabecera('Historial'); const f = D.perfil; cristal(6, 34, 468, 52);
      [['Partidas', f.partidas], ['Victorias', f.victorias], ['Récord', fmt(f.mejor)], ['Ejecuciones', fmt(f.ejec)], ['Palabras', Object.keys(f.palabras).length], ['Tiempo', Math.floor(f.tiempo / 60) + ' min']].forEach(([a, b], i) => { ctr(a, 10 + i * 77, 44, 75, '#90c0d8'); ctr(b, 10 + i * 77, 58, 75, '#ffe070', { negrita: true }); });
      const pal = Object.keys(f.palabras); tx(Fuente.recortar(pal.length ? 'Palabras encontradas: ' + pal.join(', ') : 'Aún no has encontrado ninguna palabra', 450), 16, 73, '#b0d8f0');
      cristal(6, 92, 468, 214); const l = f.hist, alto = 24, vis = 8; V.scroll = Math.max(0, Math.min(Math.max(0, l.length - vis), V.scroll + Math.sign(V.ent.rueda)));
      if (!l.length) ctr('Aquí aparecerán tus partidas terminadas', 6, 190, 468, '#90c0d8');
      l.slice(V.scroll, V.scroll + vis).forEach((h, i) => {
        const y = 100 + i * alto; if (i % 2) r(10, y - 4, 460, alto, '#ffffff0c');
        tx(D.fecha(h.t), 16, y + 1, '#b0d8f0'); tx(Fuente.recortar(h.desafio ? D.DESAFIOS[h.desafio]?.nombre || '' : D.EQUIPOS[h.equipo]?.nombre || '', 96, true), 112, y + 1, '#ffffff', { negrita: true }); tx(D.DIFICULTADES[h.dif]?.nombre || '', 112, y + 11, '#7ca4c0');
        tx(h.gana ? 'Completada' : `Sector ${h.sector}`, 214, y + 1, h.gana ? '#80f0a0' : '#ff9080'); tx('Mejor ' + fmt(h.mejor), 214, y + 11, '#7ca4c0');
        h.progs.slice(0, 9).forEach((p, j) => { if (D.PROGRAMAS[p]) { const x = 312 + j * 17; im(A.icono(p), x, y); if (enc(x, y, 16, 16)) V.ayuda(x, y, 16, 16, D.PROGRAMAS[p].nombre, D.PROGRAMAS[p].texto); } });
      });
      if (l.length > vis) { const k = 190 / l.length; r(468, 100 + V.scroll * k, 3, vis * k, '#ffffff80'); }
    },

    ajustes() {
      cabecera('Ajustes del juego'); const a = D.perfil.ajustes, antes = JSON.stringify(a); cristal(60, 40, 360, 256);
      tx('Música', 80, 58, '#ffffff'); a.musica = V.desliza('mus', 170, 56, 180, a.musica); der(a.musica, 396, 58, '#ffe070');
      tx('Efectos', 80, 80, '#ffffff'); a.efectos = V.desliza('efe', 170, 78, 180, a.efectos); der(a.efectos, 396, 80, '#ffe070');
      tx('El volumen general está en Este equipo.', 80, 98, '#90c0d8');
      tx('Velocidad', 80, 120, '#ffffff'); [[1, 'Normal'], [2, 'Rápida'], [4, 'Máxima']].forEach(([v, s], i) => { if (boton('ve' + v, 170 + i * 62, 115, 58, 18, s, { color: a.velocidad === v ? 'naranja' : 'azul' })) a.velocidad = v; });
      tx('Un clic durante la cuenta también la acelera.', 80, 140, '#90c0d8');
      if (V.casilla('sac', 80, 160, 'Sacudidas y destellos', a.sacudida)) a.sacudida = !a.sacudida;
      if (V.casilla('pre', 80, 180, 'Calcular la salida antes de ejecutar', a.prevision)) a.prevision = !a.prevision;
      if (V.casilla('avi', 80, 200, 'Notificaciones en el escritorio', a.avisos)) a.avisos = !a.avisos;
      if (boton('tuto', 80, 226, 150, 20, 'Repetir las explicaciones')) { D.perfil.tutorial = 0; D.guardarPerfil(); V.aviso('Saldrán en tu próxima ronda'); }
      if (boton('como', 240, 226, 150, 20, 'Cómo se juega')) V.panelAbierto = 'reglas';
      tx('Para borrar el progreso: Este equipo, pestaña Sistema.', 80, 262, '#90c0d8');
      if (antes !== JSON.stringify(a)) D.guardarPerfil();
    },
  };

  function listaPatrones(x, y, w, usos, P) {
    const l = Object.entries(D.PATRONES), medio = Math.ceil(l.length / 2), cw = Math.floor(w / 2);
    l.forEach(([id, d], i) => {
      const px = x + (i >= medio ? cw : 0), py = y + (i % medio) * 26, vis = !d.oculto || D.perfil.patrones[id], n = P ? D.nivel(P)(id) : 1, v = P ? D.valorPatron(P, id) : d;
      tx(vis ? d.nombre : '???', px, py, vis ? '#ffe898' : '#7ca4c0', { negrita: true }); if (vis) der(`+${v.b} ×+${v.c}`.replace('×+', '/ +') + (P ? `  n${n}` : ''), px + cw - 12, py, '#ffffff');
      tx(Fuente.recortar(vis ? d.texto : 'Aún no lo has descubierto.', cw - 12), px, py + 11, '#b0d8f0');
      if (vis && enc(px, py - 2, cw - 8, 22)) V.ayuda(px, py - 2, cw - 8, 22, d.nombre, d.texto, { sub: 'Ejemplo: ' + d.ej, estado: P ? `Usado ${P.niveles[id] || 0} veces. Sube cada ${D.USOS_NIVEL}.` : `Usado ${usos[id] || 0} veces` });
    });
  }
  const marco = (t) => { cristal(10, 8, 460, 296, '#0c2038e8'); tx(t, 22, 18, '#ffffff', { negrita: true }); if (boton('cp', 392, 13, 70, 18, 'Cerrar', { color: 'gris', tecla: 'Escape' })) V.panelAbierto = null; };

  V.paneles = {
    patrones() { marco('Patrones: bytes / ciclos'); listaPatrones(22, 40, 440, D.perfil.patrones, D.partida); tx('Cada 4 usos, un patrón sube de nivel y rinde un 50% más.', 22, 284, '#90c0d8'); },
    mazo() {
      const P = D.partida; marco(`Tu mazo: ${Object.keys(P.cartas).length} cartas`); const enMazo = new Set(P.robo), jugando = P.fase === 'juego', tipos = Object.keys(D.TIPOS); let tip = null;
      const fila = (l, y, oscura) => { const p = Math.min(34, 396 / Math.max(1, l.length - 1)); l.forEach((c, i) => { const x = 22 + i * p; V.g.globalAlpha = jugando && !enMazo.has(c.id) ? .35 : 1; im(A.carta(c), x, y); V.g.globalAlpha = 1; if (enc(x, y, i === l.length - 1 ? 40 : p, oscura)) tip = [c, x, y]; }); };
      const cartas = Object.values(P.cartas).sort((a, b) => a.v - b.v); tipos.forEach((t, i) => fila(cartas.filter(c => c.t === t && !c.e), 36 + i * 47, 47)); fila(cartas.filter(c => c.e), 226, 56);
      if (jugando) tx('Las apagadas ya no están en el mazo: en la mano, en el bus o descartadas.', 22, 288, '#90c0d8');
      if (tip) V.ayudaCarta(tip[0], tip[1], tip[2]);
    },
    reglas() {
      marco('Cómo se juega');
      [['Objetivo', 'Llega a la cuota de salida antes de gastar tus ejecuciones. Cada sector tiene dos tareas y una anomalía.'],
        ['Bus', 'Pon hasta 5 cartas. Se ejecutan de izquierda a derecha y cada una suma su valor en bytes. Puedes arrastrarlas para cambiar el orden.'],
        ['Patrones', 'Valores iguales, seguidos, simétricos, del mismo tipo o que sumen 32. Todos los que encajen se suman, así que busca cartas que cumplan varios.'],
        ['Tipos', 'Dato se acumula, Archivo aporta si se queda en la mano, Proceso da ciclos y calienta, Señal enfría.'],
        ['Calor', 'Ejecutar calienta y purgar enfría. Con calor alto rindes más, pero al llegar al límite pierdes media salida y una carta se corrompe.'],
        ['Programas', 'Ocupan RAM y actúan de izquierda a derecha. Haz clic en uno para moverlo o desinstalarlo.'],
        ['Teclado', '1 a 0: cartas. Enter: ejecutar. X: purgar. V y T: ordenar. Retroceso: devolver.']].reduce((y, [t, s]) => { tx(t, 22, y, '#ffe898', { negrita: true }); return y + Math.max(11, par(s, 96, y, 360, '#d0e8f8')) + 11; }, 42);
    },
  };
})(Desborde);
