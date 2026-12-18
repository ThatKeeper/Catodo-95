/* Este equipo: todos los ajustes. Los cambios se aplican al momento. */
Apps.equipo = {
  titulo: 'Este equipo', icono: 'equipo', w: 372, h: 344, unica: true,
  crear: () => ({ tab: 'crt' }),
  dibujar(v, x, y, w, h) {
    UI.ayuda = '';
    v.titulo = v.e.tab === 'noche' ? 'Panel de control' : 'Este equipo';
    v.e.tab = UI.pestanas(v.id, x + 4, y + 5, w - 8, h - 9, [['crt', 'Filtro CRT'], ['pantalla', 'Pantalla'], ['sonido', 'Sonido'], ['noche', 'Noche'], ['sistema', 'Sistema']], v.e.tab);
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
      const n = Object.keys(Fondos.nombres).length, cw = Math.min(78, Math.floor((w - 20) / n) - 5), chh = Math.round(cw * .75);
      const fx = x + 10 + i * (cw + 5), fy = y + 72, enc = UI.sobre(fx, fy, cw, 90), on = C.fondo === k;
      UI.campo(fx, fy, cw, chh); UI.ctx.drawImage(Fondos.obtener(k, 148, 112), fx + 2, fy + 2, cw - 4, chh - 4);
      if (on || enc) { UI.marco(fx, fy, cw, chh, on ? UI.T.sel : '#808080'); if (on) UI.marco(fx + 1, fy + 1, cw - 2, chh - 2, UI.T.sel); }
      s = Fuente.recortar(s, cw);
      const a = Fuente.ancho(s), tx = fx + ((cw - a) >> 1);
      if (on) UI.rect(tx - 3, fy + chh + 5, a + 6, 13, UI.T.sel);
      UI.texto(s, tx, Fuente.centroY(fy + chh + 5, 13), on ? '#ffffff' : UI.T.texto);
      if (enc && UI.pulsado && !on) { C.fondo = k; C.guardar(); Sonido.clic(); }
    });
    UI.grupo(x, y + 180, w, 46, 'Resolución');
    [[512, '512 × 384, píxeles grandes'], [640, '640 × 480, más espacio']].forEach(([r, s], i) => {
      if (UI.opcion(id + r, x + 12 + i * 164, y + 202, s, C.resolucion === r)) { C.resolucion = r; C.guardar(); setTimeout(() => Sis.resolucion(r)); }
    });
    // como un campo de visión: cuánto te alejas del monitor para ver el cuarto
    UI.grupo(x, y + 234, w, 46, 'Distancia a la pantalla');
    UI.texto('Cerca', x + 12, Fuente.centroY(y + 254, 13));
    const d = UI.deslizador(id + 'dist', x + 48, y + 254, w - 98, C.distancia, 'Aléjate del monitor para ver más del cuarto. Útil en pantallas pequeñas.');
    if (d !== C.distancia) { C.distancia = d; C.guardar(); }
    UI.texto('Lejos', x + w - 12 - Fuente.ancho('Lejos'), Fuente.centroY(y + 254, 13));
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

  // Panel de control de la sesión nocturna: ajustes que cambian las reglas, con su precio
  noche(v, x, y, w, h) {
    const N = Juego.noche, id = v.id;
    UI.grupo(x, y, w, 132, 'Rendimiento');
    const l = Object.entries(Datos.AJUSTES);
    l.forEach(([k, a], i) => {
      const fy = y + 18 + i * 38, ok = Casa.ajuste(k);
      if (!ok) { UI.texto('???', x + 12, fy, '#909090'); UI.parrafo('Falta un archivo de configuración. Quizá esté en algún disco.', x + 40, fy, w - 52, '#909090'); return; }
      if (UI.casilla(id + k, x + 10, fy, a.nombre, !!N?.ajustes[k])) {
        if (!N) Sis.mensaje(a.nombre, 'Este ajuste solo se puede cambiar durante la sesión nocturna.');
        else { Juego.ajustar(k, !N.ajustes[k]); Sonido.clic(); }
      }
      UI.parrafo(a.texto, x + 28, fy + 14, w - 40, '#606060');
    });
    UI.grupo(x, y + 140, w, 84, 'Fecha y hora');
    if (!N) { UI.parrafo(`Por el día la hora es la de verdad. De noche, aquí se puede corregir la hora del sistema.`, x + 12, y + 158, w - 24, '#606060'); return; }
    UI.texto(`Hora del sistema: ${Noche.hora(N)}`, x + 12, y + 158);
    UI.texto(N.desfase ? `Va ${Math.abs(N.desfase)} min ${N.desfase > 0 ? 'adelantada' : 'atrasada'}.` : 'Está en hora.', x + 12, y + 172, N.desfase > 0 ? '#c02818' : '#606060');
    if (UI.boton(id + 'sin', x + 12, y + 192, 112, 21, 'Poner en hora', { off: !N.desfase, ayuda: 'Corrige lo que haya movido el reloj. 3 min.' })) Juego.sincronizar();
    if (UI.boton(id + 'atr', x + 132, y + 192, 140, 21, 'Atrasar 15 minutos', { off: (N.atrasos || 0) >= 2, ayuda: 'Ganas 15 minutos de noche, pero el sistema pierde 10 de estabilidad. Dos veces por noche.' })) Juego.atrasar();
    if (UI.ayuda) UI.texto(Fuente.recortar(UI.ayuda, w), x, y + h - 10, '#606060');
  },

  sistema(v, x, y, w, h) {
    UI.ctx.drawImage(Iconos.g.equipo, x + 4, y + 4, 96, 96);
    UI.texto('Catodo-95', x + 118, y + 6, UI.T.texto, { negrita: true, escala: 2 });
    [['Usuario', (JSON.parse(localStorage.getItem('catodo.cuentas') || '{}')[Almacen.cuenta]?.nombre) || 'sin cuenta'], ['Pantalla', `${Sis.VW} × ${Sis.VH}`], ['Equipo', Dispositivo.movil ? 'móvil' : Dispositivo.tableta ? 'tableta' : 'ordenador'], ['Vídeo', CRT.activo ? 'WebGL' : 'Básico, sin filtro CRT'], ['Archivos', `${Archivos.hijos('c').length} en Disco (C:)`]]
      .forEach(([a, b], i) => { UI.texto(a, x + 118, y + 40 + i * 15, '#606060'); UI.texto(b, x + 182, y + 40 + i * 15); });
    // calidad: automática por defecto; baja la resolución y los efectos si el equipo va lento (js/rendimiento.js)
    UI.grupo(x, y + 196, w, 62, 'Rendimiento');
    [['auto', 'Automática'], ['alta', 'Alta'], ['media', 'Media'], ['baja', 'Baja']].forEach(([k, s], i) => {
      if (UI.opcion(v.id + 'cal' + k, x + 12 + i * 84, y + 214, s, (Config.calidad || 'auto') === k)) { Config.calidad = k; Config.guardar(); Rend.elegir(); }
    });
    UI.texto(`Ahora: ${Rend.nivel}, ${Math.round(Rend.escala * 100)} % de resolución, ${Rend.fps} fps${Rend.ligero ? ', filtro ligero' : ''}`, x + 12, y + 234, '#606060');
    UI.grupo(x, y + 122, w, 68, 'Empezar de cero');
    UI.parrafo('Borra tus archivos, el progreso de las noches y los ajustes. El equipo vuelve a estar como al principio.', x + 12, y + 138, w - 136);
    if (UI.boton(v.id + 'bo', x + w - 112, y + 145, 100, 21, 'Borrar todo')) Sis.mensaje('Borrar todo', 'Se perderán tus archivos, todo lo que hayas rescatado y la noche que esté a medias. ¿Continuar?', 'aviso',
      [['Borrar', () => { Almacen.guardar = () => { }; Almacen.borrarTodo(); location.reload(); }], ['Cancelar']]);
  },
};
