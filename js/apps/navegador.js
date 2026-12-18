/* Cátodo Net: el navegador. Sin conexión, enseña páginas guardadas (.htm) que hay en los discos.
   Sin arg, lista las páginas guardadas que encuentra. Las páginas están en js/nucleo/campana.js (PAGINAS).
   - La barra de direcciones se puede escribir. Casi todo da «el módem no responde»... salvo el foro (js/apps/foro.js).
   - La página de E. tiene un libro de visitas: se puede firmar, y a la noche siguiente alguien contesta.
   - La cámara de tráfico es una página guardada, pero su imagen se sigue actualizando. */
Apps.navegador = {
  titulo: 'Cátodo Net', icono: 'navegador', w: 380, h: 268, minw: 280, minh: 180, redim: true,
  crear: id => ({ id, scroll: 0 }),
  misma: (v, id) => v.e.id === id,
  // escribir una dirección: el foro se abre en línea; lo demás, no
  ir(v) {
    Sis.pedir('Cátodo Net', 'Escribe una dirección:', s => {
      const t = s.toLowerCase();
      if (/412/.test(t) && /(foro|hilo|informatica)/.test(t)) { Sis.abrir('foro'); return; }
      const p = Archivos.todos().find(q => q.tipo === 'web' && Campana.PAGINAS[q.dato] && t && Campana.PAGINAS[q.dato].url.toLowerCase().includes(t.replace(/^https?:\/\//, '')));
      if (p) { v.e.id = p.id; v.e.scroll = 0; return; }
      Sonido.error(); Sis.mensaje('Cátodo Net', 'No se puede conectar con esa dirección. El módem no responde.', 'aviso');
    }, false);
  },
  dibujar(v, x, y, w, h) {
    const e = v.e;
    const n = e.id && Archivos.ver(e.id), pag = n && Campana.PAGINAS[n.dato];
    // barra de direcciones
    UI.rect(x, y, w, 26, UI.T.cara);
    if (UI.boton(v.id + 'in', x + 3, y + 3, 24, 20, '', { icono: 'atras', off: !e.id })) { e.id = null; e.scroll = 0; }
    UI.campo(x + 30, y + 4, w - 34, 18);
    UI.icono('navegador', x + 33, y + 5);
    UI.texto(Fuente.recortar(pag ? pag.url : 'about:cache', w - 60), x + 52, Fuente.centroY(y + 4, 18), '#101418');
    if (UI.sobre(x + 30, y + 4, w - 34, 18)) { UI.ayuda = 'Clic para escribir una dirección'; if (UI.pulsado) { this.ir(v); UI.pulsado = false; } }
    const cy = y + 27, ch = h - 27;
    UI.rect(x, cy, w, ch, '#ffffff');
    if (!pag) {
      const l = Archivos.todos().filter(q => q.tipo === 'web' && Campana.PAGINAS[q.dato] && !Archivos.ruta(q.id).startsWith('Papelera'));
      UI.texto('Páginas guardadas en este equipo', x + 12, cy + 8, '#1c4c8c', { negrita: true });
      UI.texto('Sin conexión: solo se pueden ver las que estén en algún disco.', x + 12, cy + 22, '#606060');
      l.forEach((q, i) => {
        const fy = cy + 42 + i * 16, enc = UI.sobre(x + 12, fy, w - 24, 14);
        UI.texto(Fuente.recortar(Campana.PAGINAS[q.dato].titulo, w - 40), x + 14, fy, enc ? '#c02818' : '#1c5cc8');
        UI.rect(x + 14, fy + 10, Fuente.ancho(Fuente.recortar(Campana.PAGINAS[q.dato].titulo, w - 40)), 1, enc ? '#c02818' : '#1c5cc8');
        if (enc && UI.pulsado) { e.id = q.id; e.scroll = 0; Juego.accion(1); Sonido.clic(); }
      });
      if (!l.length) UI.texto('No hay ninguna.', x + 14, cy + 44, '#808080');
      return;
    }
    v.titulo = pag.titulo;
    if (pag.camara) Pistas.descubrir('camara');
    const bruto = typeof pag.texto === 'function' ? pag.texto() : pag.texto;
    const texto = Noche.estropear(bruto, n.integ ?? 100, n.id), l = Fuente.lineas(texto, w - 40);
    const altoExtra = pag.camara ? 140 : pag.libro ? this.alturaLibro(w) : 0;
    if (UI.sobre(x, cy, w, ch) && UI.rueda) e.scroll += UI.rueda * .5;
    e.scroll = UI.barraV(v.id + 'b', x + w - 15, cy + 1, ch - 2, l.length * 12 + 50 + altoExtra, ch - 2, e.scroll);
    UI.recorte(x, cy, w - 16, ch, () => {
      const oy = cy - Math.round(e.scroll);
      UI.ctx.drawImage(Fondos.degradado(w - 16, 26, '#3c78c0', '#1c4c8c', true, 6), x, oy);
      UI.texto(Fuente.recortar(pag.titulo, w - 40), x + 12, oy + 8, '#ffffff', { negrita: true });
      let fy = oy + 36;
      if (pag.camara) { this.camara(x + 14, fy, Math.min(w - 44, 240)); fy += 136; }
      l.forEach((r, i) => UI.texto(r.s, x + 14, fy + i * 12, /escribió/.test(r.s) ? '#1c4c8c' : '#202830'));
      if (pag.libro) this.libro(v, x + 14, fy + l.length * 12 + 10, w - 44);
    });
  },

  /* --- La cámara de la calle del Faro: esta casa, el piso de enfrente y la farola --- */
  camara(x, y, w) {
    const A = Ambiente.e, h = Math.round(w * .55), k = w / 160, g = UI.ctx;
    const r = (a, b, c, d, col) => { g.fillStyle = col; g.fillRect(Math.round(x + a * k), Math.round(y + b * k), Math.ceil(c * k), Math.ceil(d * k)); };
    const css = c => `rgb(${c.map(v => Math.round(v * 255)).join()})`;
    r(0, 0, 160, 88, css(A.cielo[0])); r(0, 40, 160, 48, css(A.cielo[1].map(v => v * .7)));
    const pared = A.sol > .3 ? '#8c8478' : '#16161c', pared2 = A.sol > .3 ? '#6c6860' : '#0e0e14';
    // esta casa, a la izquierda: la ventana del monitor
    r(4, 20, 64, 68, pared); r(4, 20, 64, 2, pared2);
    r(20, 36, 22, 18, '#0a0c14');
    if (Monitor.encendido) r(21, 37, 20, 16, A.sol > .3 ? '#9cb8c8' : '#3c9cc8');
    if (A.bombilla) r(21, 37, 20, 16, 'rgba(255,200,120,.45)');
    if (A.persiana > .5) for (let j = 37; j < 53; j += 2) r(21, j, 20, 1, '#c8bea4');
    r(30, 36, 1, 18, pared);
    // enfrente, a la derecha: la ventana de siempre
    r(104, 14, 56, 74, pared2); r(104, 14, 56, 2, pared);
    const luz = A.morse != null ? A.morse : Pistas.apagadaEnfrente() || A.enfrenteNoche === 'off' ? 0 : A.ventanaEnfrente;
    r(126, 30, 10, 12, luz ? '#e8b860' : '#0a0c12');
    // farola y calle
    r(84, 40, 1, 48, '#3c3c40'); r(80, 39, 6, 2, '#4c4c50');
    if (A.farola) { g.fillStyle = 'rgba(255,190,100,.18)'; g.fillRect(Math.round(x + 74 * k), Math.round(y + 41 * k), Math.round(22 * k), Math.round(47 * k)); }
    r(0, 84, 160, 4, '#2c2c30');
    // desde el capítulo 3, alguien bajo la farola de vez en cuando
    const minuto = Math.floor(Date.now() / 60000);
    if (Casa.capitulo >= 3 && A.noche && !Pistas.apagadaEnfrente() && (A.figura > .3 || Math.sin(minuto * 12.9898) * 43758 % 1 > .55)) { r(88, 74, 2, 2, '#050505'); r(87, 76, 4, 8, '#050505'); }
    // grano y la hora
    for (let i = 0; i < 40; i++) r(Math.random() * 160, Math.random() * 88, 1, 1, 'rgba(255,255,255,.12)');
    const d = new Date(), h2 = n => String(n).padStart(2, '0');
    g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x, y + h - 12, w, 12);
    UI.texto(`CAM 3  ${h2(d.getDate())}/${h2(d.getMonth() + 1)}/${d.getFullYear()}  ${h2(d.getHours())}:${h2(d.getMinutes())}:${h2(d.getSeconds())}`, x + 4, y + h - 11, '#e8e8e8');
    UI.marco(x - 1, y - 1, w + 2, h + 2, '#404850');
  },

  /* --- El libro de visitas de la página de E. --- */
  VISITAS: [['marcos', '14/03/2005', 'Buen juego, E. La niña te va a ganar siempre.'], ['ana_r', '02/11/2006', '¿Se puede jugar solo?'], ['e', '15/04/2007', 'Se puede.'], ['anónimo', '03/02/2009', '¿Por qué ya no se actualiza?']],
  RESPUESTAS: ['te he leído.', 'papá también lee esto. desde enfrente.', 'gracias por jugar.', 'sigue viniendo. aunque ya no haga falta.'],
  entradas() {
    const M = Casa.datos.marcas, l = this.VISITAS.map(([a, f, t]) => ({ a, f, t }));
    if (M.libro) {
      l.push({ a: 'tú', f: new Date(M.libro.t).toLocaleDateString('es'), t: M.libro.texto });
      if (Casa.datos.noches > M.libro.noche) l.push({ a: 'a.', f: new Date(M.libro.t + 864e5).toLocaleDateString('es'), t: this.RESPUESTAS[Math.min(this.RESPUESTAS.length - 1, Math.max(0, Voz.tramo() - 1))] });
    }
    return l;
  },
  alturaLibro(w) { return 40 + this.entradas().reduce((s, e) => s + 14 + Fuente.lineas(e.t, w - 60).length * 12, 0); },
  libro(v, x, y, w) {
    UI.rect(x, y, w, 1, '#c0c8d8');
    UI.texto('Libro de visitas', x, y + 6, '#1c4c8c', { negrita: true });
    let fy = y + 22;
    for (const e of this.entradas()) {
      UI.texto(`${e.a} escribió (${e.f}):`, x, fy, e.a === 'a.' ? '#a04030' : '#1c4c8c');
      fy += 12; for (const r of Fuente.lineas(e.t, w - 20)) { UI.texto(r.s, x + 8, fy, '#202830'); fy += 12; } fy += 2;
    }
    if (!Casa.datos.marcas.libro && UI.boton(v.id + 'firma', x, fy + 4, 110, 20, 'Firmar el libro'))
      Sis.pedir('Libro de visitas', 'Escribe tu mensaje:', s => {
        if (!s.trim()) return;
        Casa.datos.marcas.libro = { texto: s.trim().slice(0, 140), noche: Casa.datos.noches, t: Date.now() }; Casa.guardar();
        Pistas.descubrir('libro');
      }, false);
  },
};
