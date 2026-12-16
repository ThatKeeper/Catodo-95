/* Este equipo: todos los ajustes. Los cambios se aplican al momento. */
Apps.equipo = {
  titulo: 'Este equipo', icono: 'equipo', w: 372, h: 308, unica: true,
  crear: () => ({ tab: 'crt' }),
  dibujar(v, x, y, w, h) {
    UI.ayuda = '';
    v.e.tab = UI.pestanas(v.id, x + 4, y + 5, w - 8, h - 9, [['crt', 'Filtro CRT'], ['pantalla', 'Pantalla'], ['sonido', 'Sonido'], ['sistema', 'Sistema']], v.e.tab);
    this[v.e.tab](v, x + 12, y + 30, w - 24, h - 42);
  },

  crt(v, x, y, w, h) {
    const C = Config, id = v.id;
    if (UI.casilla(id + 'on', x, y, 'Activar filtro', C.filtro)) { C.filtro = !C.filtro; C.guardar(); }
    UI.texto('Estilos', x, y + 18);
    const p = UI.lista(id + 'pre', x, y + 30, 92, 88, Object.entries(PRESETS_CRT).map(([k, d]) => [k, d[0]]), C.preset);
    if (p) C.usarPreset(p);
    UI.texto('Tubo', x, y + 125);
    [['color', 'Color'], ['verde', 'Verde'], ['ambar', 'Ámbar'], ['gris', 'Blanco y negro']].forEach(([k, s], i) => {
      if (UI.opcion(id + 't' + k, x, y + 139 + i * 15, s, C.crt.tinte === k)) { C.crt.tinte = k; C.preset = null; C.guardar(); }
    });
    if (UI.boton(id + 'res', x, y + h - 26, 92, 21, 'Restablecer')) C.usarPreset('equilibrado');
    const sx = x + 104;
    CONTROLES_CRT.forEach(([k, s, ayuda], i) => {
      const yy = y + i * 16, a = C.crt[k];
      UI.texto(s, sx, Fuente.centroY(yy, 13), C.filtro ? UI.T.texto : '#808080');
      const n = UI.deslizador(id + k, sx + 66, yy, 144, a, ayuda);
      if (n !== a) { C.crt[k] = n; C.preset = null; C.filtro = true; C.guardar(); }
      UI.texto(String(n), x + w - Fuente.ancho(String(n)), Fuente.centroY(yy, 13));
    });
    UI.parrafo(UI.ayuda || 'Pasa el ratón por un control para ver qué hace.', sx, y + h - 22, w - 104, '#606060');
  },

  pantalla(v, x, y, w, h) {
    const C = Config, id = v.id;
    UI.grupo(x, y, w, 46, 'Tema');
    Object.entries(TEMAS).forEach(([k, t], i) => { if (UI.opcion(id + k, x + 12 + i * 120, y + 22, t.nombre, C.tema === k)) { C.tema = k; C.guardar(); } });
    UI.grupo(x, y + 54, w, 118, 'Fondo');
    Object.entries(Fondos.nombres).forEach(([k, s], i) => {
      const fx = x + 10 + i * 83, fy = y + 72, enc = UI.sobre(fx, fy, 78, 90), on = C.fondo === k;
      UI.campo(fx, fy, 78, 60); UI.ctx.drawImage(Fondos.obtener(k, 148, 112), fx + 2, fy + 2, 74, 56);
      if (on || enc) { UI.marco(fx, fy, 78, 60, on ? UI.T.sel : '#808080'); if (on) UI.marco(fx + 1, fy + 1, 76, 58, UI.T.sel); }
      const a = Fuente.ancho(s), tx = fx + ((78 - a) >> 1);
      if (on) UI.rect(tx - 3, fy + 65, a + 6, 13, UI.T.sel);
      UI.texto(s, tx, Fuente.centroY(fy + 65, 13), on ? '#ffffff' : UI.T.texto);
      if (enc && UI.pulsado && !on) { C.fondo = k; C.guardar(); Sonido.clic(); }
    });
    UI.grupo(x, y + 180, w, 46, 'Resolución');
    [[512, '512 × 384, píxeles grandes'], [640, '640 × 480, más espacio']].forEach(([r, s], i) => {
      if (UI.opcion(id + r, x + 12 + i * 164, y + 202, s, C.resolucion === r)) { C.resolucion = r; C.guardar(); setTimeout(() => Sis.resolucion(r)); }
    });
  },

  sonido(v, x, y, w, h) {
    const C = Config, id = v.id;
    UI.grupo(x, y, w, 52, 'Volumen');
    UI.icono('altavoz', x + 12, y + 22);
    const n = UI.deslizador(id + 'vol', x + 38, y + 24, w - 84, C.volumen);
    if (n !== C.volumen) { C.volumen = n; C.guardar(); Sonido.ajustar(); }
    UI.texto(String(n), x + w - 14 - Fuente.ancho(String(n)), Fuente.centroY(y + 24, 13));
    if (UI.casilla(id + 'sis', x + 2, y + 66, 'Sonidos del sistema', C.sonidos)) { C.sonidos = !C.sonidos; C.guardar(); }
    if (UI.casilla(id + 'zum', x + 2, y + 86, 'Zumbido del monitor', C.zumbido)) { C.zumbido = !C.zumbido; C.guardar(); Sonido.ajustar(); }
    if (UI.boton(id + 'pro', x, y + 112, 92, 21, 'Probar sonido', { off: !C.sonidos || !C.volumen })) Sonido.inicio();
  },

  sistema(v, x, y, w, h) {
    UI.ctx.drawImage(Iconos.g.equipo, x + 4, y + 4, 96, 96);
    UI.texto('Cátodo 95', x + 118, y + 6, UI.T.texto, { negrita: true, escala: 2 });
    [['Pantalla', `${Sis.VW} × ${Sis.VH}`], ['Velocidad', `${Sis.fps} cuadros por segundo`], ['Vídeo', CRT.activo ? 'WebGL' : 'Básico, sin filtro CRT'], ['Archivos', `${Archivos.hijos('c').length} en Disco (C:)`]]
      .forEach(([a, b], i) => { UI.texto(a, x + 118, y + 40 + i * 15, '#606060'); UI.texto(b, x + 182, y + 40 + i * 15); });
    UI.grupo(x, y + 122, w, 68, 'Empezar de cero');
    UI.parrafo('Borra tus archivos del escritorio y deja todos los ajustes como al principio.', x + 12, y + 138, w - 136);
    if (UI.boton(v.id + 'bo', x + w - 112, y + 145, 100, 21, 'Borrar todo')) Sis.mensaje('Borrar todo', 'Se perderán los textos y carpetas que hayas creado aquí. ¿Continuar?', 'aviso',
      [['Borrar', () => { Almacen.guardar = () => { }; Almacen.borrarTodo(); location.reload(); }], ['Cancelar']]);
  },
};
