/* Desborde: el juego que E. hizo para jugar con Ada. Ya no es el juego principal: es un programa viejo
   del equipo, reducido a una partida corta. Sirve para dos cosas del lore:
   - ver las grabaciones (.dsb) de las partidas de Ada;
   - escribir una palabra con los valores de las cartas (al final de la primera época, su nombre). */
Apps.desborde = {
  titulo: 'Desborde', icono: 'juego', w: 352, h: 250, minw: 352, minh: 250, unica: false,
  misma: (v, id) => v.e.grab === (id || null),
  HEX: '0123456789ABCDEF',
  PALABRAS: 'ADA OSO SOS ECO DIA IDA FEA SED ASI CAE DOS CAFE BEBE DEDO DADO BODA CASA CODA CADA SEDA SODA FOCA BOCA COCO CODO FOCO CABO OCIO DISCO CASO COSA SECO FASE BASE BESO DESEO DEAD FACE CODE DECADA'.split(' '),
  // Las grabaciones: lo que jugó Ada en sus dos últimas sesiones con usuario
  GRABACIONES: { '397': ['5 7 7 5', '2 2', 'B E B E', 'A 0'], '398': ['3 8 8 3', 'D 0 5', '2 2 2'] },
  crear(id) {
    const n = id && Archivos.ver(id);
    if (n?.tipo === 'grabacion') return { grab: id, paso: 0, t: UI.t };
    return this.nueva();
  },
  nueva() {
    const mazo = [];
    for (let v = 0; v < 16; v++) mazo.push(v, v);
    if (Casa.datos.fragmentos.noborrar === 'completo') mazo.push(10, 13);
    for (let i = mazo.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [mazo[i], mazo[j]] = [mazo[j], mazo[i]]; }
    return { grab: null, mazo, mano: mazo.splice(0, 8), bus: [], ejec: 3, cambios: 2, total: 0, nota: 'Pon hasta 5 cartas en el bus y ejecuta. Lo que se lee igual al revés vale el doble.', fin: false };
  },
  palabra(vals) {
    const s = vals.map(v => this.HEX[v]).join('').replace(/0/g, 'O').replace(/1/g, 'I').replace(/5/g, 'S');
    return this.PALABRAS.find(p => p === s) || null;
  },
  ejecutar(v) {
    const e = v.e, vals = e.bus.map(i => e.mano[i]);
    let b = vals.reduce((s, x) => s + x, 0), m = 1;
    const notas = [];
    const pal = vals.length >= 3 && vals.join() === vals.slice().reverse().join();
    if (pal) { m *= 2; notas.push('se lee igual al revés ×2'); }
    const cuenta = {}; vals.forEach(x => { cuenta[x] = (cuenta[x] || 0) + 1; });
    const rep = Math.max(...Object.values(cuenta));
    if (rep >= 2) { b += rep * 6; notas.push(`${rep} iguales +${rep * 6}`); }
    if (vals.length >= 3 && vals.every((x, i) => !i || x - vals[i - 1] === vals[1] - vals[0]) && Math.abs(vals[1] - vals[0]) === 1) { b += 20; notas.push('secuencia +20'); }
    const p = this.palabra(vals);
    if (p) { b += 30; notas.push(`se lee ${p} +30`); Casa.datos.palabras[p] = (Casa.datos.palabras[p] || 0) + 1; }
    const total = b * m;
    e.total += total; e.ejec--;
    e.nota = `${vals.map(x => this.HEX[x]).join(' ')}  =  ${total}${notas.length ? '  (' + notas.join(', ') + ')' : ''}`;
    // la palabra que lo cambia todo
    if (p === 'ADA') {
      if (Casa.datos.fragmentos.noborrar === 'completo' && !Casa.datos.marcas.ada) {
        Casa.datos.marcas.ada = 1; Juego.refrescar();
        Casa.suceso('aviso', 'Desborde', 'Se ha conectado un segundo jugador.');
        Avisos.poner({ titulo: 'ada', texto: 'hola. has escrito mi nombre.', icono: 'ada', fn: () => Sis.abrir('ada') });
      } else if (!Casa.datos.marcas.ada) e.nota += '  ...';
    }
    // las cartas jugadas se van y entran otras
    const quedan = e.mano.filter((_, i) => !e.bus.includes(i));
    e.mano = quedan.concat(e.mazo.splice(0, 8 - quedan.length)); e.bus = [];
    if (!e.ejec) { e.fin = true; Casa.datos.marcas.desborde = Math.max(Casa.datos.marcas.desborde || 0, e.total); }
    Casa.guardar(); Sonido.tono(660, 0, .08, .06, 'triangle'); Sonido.tono(990, .06, .12, .05, 'triangle');
  },
  carta(x, y, val, sel, apagada) {
    const C = ['#3c8ce8', '#e0a020', '#38b058', '#b060d8'][val % 4];
    UI.rect(x + 1, y + 2, 24, 32, '#00000050');
    UI.rect(x, y, 24, 32, apagada ? '#506070' : '#f4f8fc'); UI.marco(x, y, 24, 32, sel ? '#ffd75e' : '#203040');
    UI.rect(x + 2, y + 2, 20, 4, C);
    UI.textoCentrado(this.HEX[val], x, y + 8, 24, 20, apagada ? '#a0b0c0' : '#102030', { negrita: true, escala: 2 });
  },
  dibujar(v, x, y, w, h) {
    const e = v.e;
    UI.ctx.drawImage(Fondos.degradado(w, h, '#103048', '#040c14', true, 10), x, y);
    if (e.grab) return this.grabacion(v, x, y, w, h);
    UI.texto('DESBORDE', x + 10, y + 8, '#7cf2ff', { negrita: true, escala: 2 });
    UI.texto(`Ejecuciones: ${e.ejec}   Total: ${e.total}   Récord: ${Casa.datos.marcas.desborde || 0}`, x + 10, y + 32, '#a8c8d8');
    // bus
    UI.rect(x + 10, y + 50, w - 20, 44, '#00000060'); UI.marco(x + 10, y + 50, w - 20, 44, '#2c5c70');
    for (let i = 0; i < 5; i++) {
      const bx = x + 20 + i * 30, idx = e.bus[i];
      if (idx === undefined) { UI.marco(bx, y + 56, 24, 32, '#2c5c70'); continue; }
      this.carta(bx, y + 56, e.mano[idx], false);
      if (UI.sobre(bx, y + 56, 24, 32) && UI.pulsado && !e.fin) { e.bus.splice(i, 1); Sonido.clic(); }
    }
    // mano
    e.mano.forEach((val, i) => {
      const hx = x + 12 + i * 28, enBus = e.bus.includes(i), hy = y + 104 - (UI.sobre(hx, y + 104, 24, 32) && !enBus ? 3 : 0);
      this.carta(hx, hy, val, false, enBus);
      if (UI.sobre(hx, y + 104, 24, 32) && UI.pulsado && !enBus && e.bus.length < 5 && !e.fin) { e.bus.push(i); Sonido.clic(); }
    });
    UI.recorte(x + 10, y + 146, w - 20, 40, () => UI.parrafo(e.nota, x + 10, y + 146, w - 20, '#ffd75e'));
    const by = y + h - 30;
    if (e.fin) { if (UI.boton(v.id + 'n', x + 10, by, 110, 21, 'Otra partida')) v.e = this.nueva(); return; }
    if (UI.boton(v.id + 'x', x + 10, by, 100, 21, 'Ejecutar', { off: !e.bus.length })) this.ejecutar(v);
    if (UI.boton(v.id + 'c', x + 116, by, 120, 21, `Cambiar mano (${e.cambios})`, { off: !e.cambios })) {
      e.cambios--; const fuera = e.mano.filter((_, i) => !e.bus.includes(i)).length;
      e.mano = e.bus.map(i => e.mano[i]).concat(e.mazo.splice(0, fuera)); e.bus = e.bus.map((_, i) => i); Sonido.clic();
    }
  },
  grabacion(v, x, y, w, h) {
    const e = v.e, n = Archivos.ver(e.grab), l = this.GRABACIONES[n?.dato] || [];
    v.titulo = (n?.nombre || 'Grabación') + ' · Desborde';
    UI.texto(`Sesión ${n?.dato || '?'}`, x + 10, y + 8, '#ffb040', { negrita: true, escala: 2 });
    UI.texto('Jugadora: ada', x + 10, y + 32, '#a8c8d8');
    const paso = Math.min(l.length, Math.floor((UI.t - e.t) / 1.4));
    l.slice(0, paso).forEach((s, i) => s.split(' ').forEach((c, j) => this.carta(x + 12 + j * 28, y + 52 + i * 40, this.HEX.indexOf(c), false)));
    if (paso >= l.length) UI.texto('Fin de la grabación.', x + 10, y + h - 24, '#606f80');
    if (paso >= l.length && UI.boton(v.id + 'r', x + w - 92, y + h - 30, 82, 21, 'Repetir')) e.t = UI.t;
  },
};
