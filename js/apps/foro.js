/* El foro en línea: Foro Informática Fácil, el mismo de la página guardada de 2007, pero vivo.
   Se llega escribiendo la dirección en Cátodo Net (el QR de la Carta de ajuste la da: «foro, hilo 412»).
   Al conectar, la cámara se acerca hasta que la pantalla lo llena todo y solo se ven los bordes del monitor;
   al desconectar, vuelve. Suena el módem aunque el módem no esté conectado.
   Hilos: el de 2007 (con respuestas nuevas), el 412 (otros jugadores; sus mensajes son pistas de rescate),
   y un par más. En el 412 se puede escribir: a la noche siguiente contesta alguien. */
Apps.foro = {
  titulo: 'Foro Informática Fácil · en línea', icono: 'navegador', w: 480, h: 340, unica: true,
  crear() {
    Camara.acercar();
    if (Juego.activa) setTimeout(() => Juego.accion(5));
    // el módem: marcar, el tono de respuesta y el chirrido
    [7, 4, 1, 2, 4, 1, 2].forEach((d, i) => { const f = 700 + d * 45; Sonido.tono(f, .3 + i * .1, .07, .04, 'sine'); Sonido.tono(f * 1.7, .3 + i * .1, .07, .03, 'sine'); });
    Sonido.tono(2100, 1.2, .6, .04, 'sine'); Sonido.tono(1300, 1.9, .3, .04, 'square');
    for (let i = 0; i < 22; i++) Sonido.tono(600 + Math.random() * 2400, 2.2 + i * .07, .09, .03, i % 3 ? 'square' : 'sawtooth', 400 + Math.random() * 3000);
    return { t: UI.t, hilo: '412', scroll: 0 };
  },
  cerrar() { Camara.alejar(); Sonido.tono(300, 0, .05, .05, 'square', 120); },

  // fechas reales: los mensajes de los otros son de hace unos días
  hace(d) { return new Date(Date.now() - d * 864e5).toLocaleDateString('es'); },
  hilos() {
    const P = Pistas, M = Casa.datos.marcas, cap = Casa.capitulo, disp = id => P.PASOS.find(p => p[0] === id) && P.disponible(P.PASOS.find(p => p[0] === id));
    const mios = (M.foroMios || []).flatMap(m => [
      { a: 'tú', f: new Date(m.t).toLocaleDateString('es'), t: m.texto },
      ...(Casa.datos.noches > m.noche ? [{ a: 'a.', f: new Date(m.t + 864e5).toLocaleDateString('es'), t: ['te leo.', 'hola. ya sé que eres tú.', 'no le cuentes a marcos que escribo aquí.', 'sigue jugando.'][Math.min(3, Voz.tramo())], ella: true }] : []),
    ]);
    return [
      { id: '412', titulo: '[412] ¿Alguien más tiene la sesión 412?', posts: [
        { a: 'nocturno', f: this.hace(41), t: '¿Alguien más tiene un equipo que abre la sesión 412 a las 02:11? Me lo vendió un tal M. Dijo que no lo apagara.' },
        { a: 'lucia_k', f: this.hace(37), t: 'Yo. Si encontráis cintas en Copias, vedlas enteras. Y luego otra vez, despacio.' },
        ...(disp('faro') || P.tiene('faro') ? [{ a: 'nocturno', f: this.hace(30), t: 'Pausad al final de la del cumpleaños. Avanzad de uno en uno. Hay un dibujo.' }] : []),
        ...(cap >= 3 ? [{ a: 'lucia_k', f: this.hace(26), t: 'La del juego también tiene un fotograma raro. Y el que graba se refleja en el cristal.' }] : []),
        ...(cap >= 4 ? [{ a: 'rv_1989', f: this.hace(22), t: 'La luz de enfrente parpadea. No es una avería. Rayas y puntos. Hay una tabla en los documentos de e.' }] : []),
        ...(cap >= 6 ? [{ a: 'lucia_k', f: this.hace(15), t: 'Contestad con la bombilla. Pero cuando enfrente salude primero.' }] : []),
        ...(cap >= 7 ? [{ a: 'rv_1989', f: this.hace(9), t: 'La que no tiene etiqueta hay que oírla al revés.' }] : []),
        ...(cap >= 8 ? [{ a: 'nocturno', f: this.hace(4), t: 'Lo de enfrente se arregla llamando. Pero a su hora. La de siempre.' }] : []),
        ...mios,
      ], responder: true },
      { id: '4471', titulo: 'Equipo que se enciende solo de madrugada', posts: [
        { a: 'e_', f: 'abril de 2007', t: 'Hola. Mi equipo se enciende solo todas las noches a las 02:11. No hay nada programado. He cambiado el ventilador y sigue igual. ¿Alguien sabe qué puede ser?' },
        { a: 'tecnico_77', f: 'abril de 2007', t: 'Mira en el programador de tareas. Y desconecta el módem.' },
        { a: 'e_', f: 'abril de 2007', t: 'El programador está vacío. El módem no está conectado. Ahora ya no quiero apagarlo.' },
        { a: 'tecnico_77', f: 'abril de 2007', t: '¿Cómo que no quieres?' },
        { a: 'tecnico_77', f: '12/12/2007', t: '¿Sigue igual, e_?' },
        { a: 'vecino_211', f: '03/09/2008', t: 'En mi calle hay un piso con la luz encendida toda la noche desde hace un año. Nunca veo a nadie entrar ni salir. No sé por qué lo pongo aquí.' },
        { a: 'marcos_m', f: '17/05/2014', t: 'Sigue encendido. Lo tengo yo.' },
        ...(P.tiene('cinta4') ? [{ a: 'e_', f: '02/11/2015', t: 'Desde aquí se ve la ventana. Cada noche.' }] : []),
        ...(cap >= 9 || P.tiene('enfrente') ? [{ a: 'e_', f: new Date().toLocaleDateString('es'), t: 'Gracias por no apagarlo.', ella: true }] : []),
      ] },
      { id: 'monitor', titulo: 'Vendo monitor CRT de 17 pulgadas', posts: [
        { a: 'marcos_m', f: '20/01/2009', t: 'Casi nuevo. Lo vendo porque ya tengo uno que no puedo apagar. Precio a convenir.' },
        { a: 'tecnico_77', f: '20/01/2009', t: '¿Cómo que no puedes?' },
      ] },
      { id: 'desborde', titulo: 'Desborde (juego casero): ¿alguien lo tiene?', posts: [
        { a: 'retro_cartas', f: '08/06/2012', t: 'Busco la versión 1.0. La página del autor sigue ahí, pero el enlace de descarga no funciona.' },
        { a: 'e_', f: '09/06/2012', t: 'No está a la venta.' },
        { a: 'retro_cartas', f: '09/06/2012', t: '¿Y para descargar?' },
      ] },
    ];
  },
  dibujar(v, x, y, w, h) {
    const e = v.e;
    if (!e.listo) { v.max = true; e.listo = true; }
    UI.rect(x, y, w, h, '#ffffff');
    // conectando...
    if (UI.t - e.t < 3.4 && !Sis.suave) {
      UI.rect(x, y, w, h, '#06121c');
      const p = Math.min(1, (UI.t - e.t) / 3.4), s = p < .35 ? 'Marcando...' : p < .6 ? 'Esperando respuesta...' : 'Conectando a 56000 bps...';
      UI.textoCentrado(s, x, y + h / 2 - 20, w, 14, '#7cf2ff', { negrita: true });
      UI.rect(x + w / 2 - 80, y + h / 2, 160, 8, '#1c3c4c'); UI.rect(x + w / 2 - 80, y + h / 2, 160 * p, 8, '#7cf2ff');
      return;
    }
    Pistas.descubrir('foro412');
    const hilos = this.hilos(), hilo = hilos.find(h => h.id === e.hilo) || hilos[0];
    // cabecera, como la página guardada
    UI.ctx.drawImage(Fondos.degradado(w, 30, '#3c78c0', '#1c4c8c', true, 6), x, y);
    UI.texto('Foro Informática Fácil', x + 12, y + 10, '#ffffff', { negrita: true });
    UI.texto('en línea', x + 16 + Fuente.ancho('Foro Informática Fácil', true), y + 10, '#a8d0f0');
    if (UI.boton(v.id + 'des', x + w - 104, y + 5, 96, 20, 'Desconectar')) { Sis.cerrar(v); return; }
    // hilos, a la izquierda
    const lw = 150, cy = y + 34;
    UI.rect(x, y + 30, lw, h - 30, '#eef2f8'); UI.rect(x + lw, y + 30, 1, h - 30, '#c0c8d8');
    UI.texto('Temas', x + 10, cy + 2, '#1c4c8c', { negrita: true });
    let fy = cy + 18;
    for (const hl of hilos) {
      const l = Fuente.lineas(hl.titulo, lw - 20), enc = UI.sobre(x + 4, fy - 2, lw - 8, l.length * 12 + 4), on = hl === hilo;
      if (on) UI.rect(x + 4, fy - 2, lw - 8, l.length * 12 + 4, '#d4e2f4');
      l.forEach((r, i) => UI.texto(r.s, x + 10, fy + i * 12, enc ? '#c02818' : '#1c5cc8'));
      if (enc && UI.pulsado) { e.hilo = hl.id; e.scroll = 0; Sonido.clic(); }
      fy += l.length * 12 + 8;
    }
    // mensajes del hilo, con scroll
    const px = x + lw + 12, pw = w - lw - 30, ph = h - 34 - (hilo.responder ? 30 : 0);
    const bloques = hilo.posts.map(p => ({ p, l: Fuente.lineas(p.t, pw - 10) })), total = bloques.reduce((s, b) => s + 16 + b.l.length * 12 + 8, 24);
    if (UI.sobre(x + lw, y + 30, w - lw, ph) && UI.rueda) e.scroll += UI.rueda * .5;
    e.scroll = UI.barraV(v.id + 'b', x + w - 15, y + 31, ph - 2, total, ph - 2, e.scroll);
    UI.recorte(x + lw + 1, y + 30, w - lw - 16, ph, () => {
      let py = y + 38 - Math.round(e.scroll);
      UI.texto(Fuente.recortar(hilo.titulo, pw), px, py, '#1c4c8c', { negrita: true }); py += 22;
      for (const { p, l } of bloques) {
        UI.texto(`${p.a} escribió (${p.f}):`, px, py, p.ella ? '#a04030' : p.a === 'tú' ? '#2c7c3c' : '#1c4c8c'); py += 14;
        l.forEach(r => { UI.texto(r.s, px + 6, py, '#202830'); py += 12; });
        py += 6; UI.rect(px, py - 3, pw, 1, '#e0e4ec');
      }
    });
    if (hilo.responder && UI.boton(v.id + 'resp', px, y + h - 26, 100, 20, 'Responder'))
      Sis.pedir('Responder en el hilo 412', 'Escribe tu mensaje:', s => {
        if (!s.trim()) return;
        const M = Casa.datos.marcas; (M.foroMios ||= []).push({ texto: s.trim().slice(0, 200), noche: Casa.datos.noches, t: Date.now() }); Casa.guardar();
        e.scroll = 9999;
      }, false);
  },
};
