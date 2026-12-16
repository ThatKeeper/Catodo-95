/* Ventana de Desborde. Aloja el lienzo del juego, traduce la entrada y lo enlaza con el sistema.
   El juego está en js/desborde:
     cartas.js, programas.js, mundo.js   contenido (aquí se añaden cosas)
     motor.js                            reglas, sin interfaz
     perfil.js, historia.js              guardado, hitos y lo que aparece en el equipo
     arte.js, musica.js, vista.js, pantallas.js */
Apps.juego = {
  titulo: 'Desborde', icono: 'juego', w: 488, h: 340, unica: true,
  crear() {
    const V = Desborde.V, c = document.createElement('canvas'); c.width = V.W; c.height = V.H;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    // si había una partida a medias, se vuelve directamente a ella
    V.ir(Desborde.partida && Desborde.partida.fase !== 'fin' ? 'partida' : 'menu');
    return { c, g, t: UI.t };
  },
  dibujar(v, x, y, w, h) {
    const V = Desborde.V, e = v.e, dt = Math.min(.05, UI.t - e.t), k = Math.max(1, Math.floor(Math.min(w / V.W, h / V.H)));
    e.t = UI.t; // minimizada no se dibuja, así que el juego queda en pausa
    const jw = V.W * k, jh = V.H * k, jx = x + ((w - jw) >> 1), jy = y + ((h - jh) >> 1), activa = Sis.foco === v;
    V.cuadro(e.g, dt, {
      x: (UI.mx - jx) / k, y: (UI.my - jy) / k, ax: UI.mx, ay: UI.my, dentro: UI.sobre(jx, jy, jw, jh), activa,
      pulsado: UI.pulsado, soltado: UI.soltado, abajo: UI.abajo, derecho: UI.derecho, rueda: UI.sobre(x, y, w, h) ? UI.rueda : 0,
      teclas: UI.teclas.filter(t => !t.repetida).map(t => t.k),
    });
    UI.ctx.drawImage(Fondos.degradado(w, h, '#103048', '#040c14', true, 10), x, y);
    UI.ctx.drawImage(e.c, jx, jy, jw, jh);
  },
  cerrar() { Desborde.V.terminarAnim(); Desborde.V.soltarPend(); if (Desborde.partida) Desborde.guardarPartida(); Desborde.guardarPerfil(); },
};

// Archivos, programas y temas que el juego ya había dejado en el equipo
Desborde.prepararEquipo();
// Los globos no tapan la mesa: esperan a que acabe la ronda o a que se mire otra cosa
Avisos.retener = () => Sis.foco?.app === 'juego' && Desborde.V.escena === 'partida' && (Desborde.V.anim || Desborde.partida?.fase === 'juego');
// Por si se cierra el navegador con la partida abierta
addEventListener('pagehide', () => { if (Desborde.partida) Desborde.guardarPartida(); Desborde.guardarPerfil(); });
