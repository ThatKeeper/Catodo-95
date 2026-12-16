/* Copia en la red: crear una cuenta, entrar y ver el estado de la sincronización.
   Solo aparece en la versión publicada (http/https): abierto como archivo no hay servidor. */
Iconos.p.nube = Iconos.lienzo(16, k => {
  k.disco(6, 8, 3, '#ffffff'); k.disco(10, 7, 4, '#ffffff'); k.r(3, 8, 11, 4, '#ffffff'); k.r(4, 11, 9, 1, '#c8e4f0');
  k.r(8, 5, 1, 5, '#1c6c80'); k.p('#1c6c80', 7, 6, 9, 6, 6, 7, 10, 7);
});
Iconos.g.nube = Iconos.lienzo(32, k => {
  k.disco(11, 16, 7, '#ffffff'); k.disco(19, 13, 8, '#ffffff'); k.disco(25, 18, 5, '#ffffff'); k.r(6, 17, 22, 7, '#ffffff'); k.r(7, 23, 20, 2, '#c8e4f0');
  k.r(16, 9, 3, 11, '#1c6c80'); for (let i = 0; i < 4; i++) k.r(14 - i + 1, 11 + i, 5 + i * 2 - 2, 1, '#1c6c80');
  k.r(10, 26, 14, 4, '#203868'); k.r(13, 26, 6, 2, '#c0c0c0'); k.p('#7cf2ff', 21, 28);
});

Apps.cuenta = {
  titulo: 'Copia en la red', icono: 'nube', w: 300, h: 236, unica: true,
  crear: () => ({ u: { s: '', c: 0 }, p: { s: '', c: 0 }, foco: 'u', ocupado: false }),
  async enviar(v, nuevo) {
    const e = v.e;
    if (e.ocupado) return;
    e.ocupado = true;
    const ok = await Nube.entrar(nuevo, e.u.s, e.p.s);
    e.ocupado = false;
    if (ok) { e.p = { s: '', c: 0 }; Sonido.exito(); } else Sonido.error();
  },
  dibujar(v, x, y, w, h) {
    const e = v.e, CI = '#7cf2ff';
    UI.ctx.drawImage(Fondos.degradado(w, 40, '#0c2434', '#06121c', true, 6), x, y);
    UI.icono('nube', x + 8, y + 4, true);
    UI.texto('Copia en la red', x + 48, y + 7, CI, { negrita: true });
    UI.texto(Nube.usuario ? 'Tu progreso se guarda en tu cuenta' : 'Guarda tu progreso fuera de este navegador', x + 48, y + 21, '#a8c8d8');
    const cy = y + 50;
    if (Nube.usuario) {
      const est = { 'al día': 'Todo guardado.', subiendo: 'Guardando…', comprobando: 'Comprobando…', 'sin conexión': 'Sin conexión: se guardará cuando vuelva.', error: 'Error al guardar.', esperando: 'Esperando a que elijas una partida.', pausada: 'En pausa.' }[Nube.estado] || Nube.estado;
      UI.texto('Conectado como', x + 12, cy, '#606060'); UI.texto(Nube.usuario, x + 110, cy, UI.T.texto, { negrita: true });
      UI.texto('Estado', x + 12, cy + 18, '#606060'); UI.texto(Nube.pendiente && Nube.estado === 'al día' ? 'Hay cambios por guardar.' : est, x + 110, cy + 18, Nube.estado === 'error' ? '#c02818' : UI.T.texto);
      UI.texto('Última copia', x + 12, cy + 36, '#606060'); UI.texto(Nube.ultima ? Nube.ultima.toLocaleString('es') : 'todavía ninguna', x + 110, cy + 36);
      if (Nube.mensaje) UI.parrafo(Nube.mensaje, x + 12, cy + 56, w - 24, '#c02818');
      UI.parrafo('Se guarda solo unos segundos después de cada cambio. En otro dispositivo, entra con la misma cuenta y seguirás donde lo dejaste.', x + 12, cy + 80, w - 24, '#606060');
      if (UI.boton(v.id + 'ya', x + 12, y + h - 28, 120, 21, 'Guardar ahora', { off: Nube.estado === 'subiendo' })) Nube.subir();
      if (UI.boton(v.id + 'sa', x + w - 100, y + h - 28, 88, 21, 'Salir')) Sis.mensaje('Copia en la red', 'Se cerrará la sesión en este navegador. Tu partida sigue aquí y en la red.', 'info', [['Salir', () => Nube.salir()], ['Cancelar']]);
      return;
    }
    // sin sesión: formulario
    const campo = (k, etiqueta, fy, oculto) => {
      const c = e[k], ver = oculto ? '*'.repeat(c.s.length) : c.s;
      UI.texto(etiqueta, x + 12, Fuente.centroY(fy, 18), '#404850');
      UI.campo(x + 96, fy, w - 108, 18);
      if (UI.sobre(x + 96, fy, w - 108, 18)) { UI.cursor = 'texto'; if (UI.pulsado) e.foco = k; }
      UI.recorte(x + 98, fy, w - 112, 18, () => {
        UI.texto(ver, x + 100, Fuente.centroY(fy, 18), '#000000');
        if (e.foco === k && Sis.foco === v && UI.t % 1 < .5) UI.rect(x + 100 + Fuente.ancho(ver.slice(0, c.c)) + 1, fy + 4, 1, 10, '#000000');
      });
    };
    campo('u', 'Usuario', cy, false);
    campo('p', 'Contraseña', cy + 24, true);
    for (const t of UI.teclas) {
      if (t.k === 'Enter') { if (e.foco === 'u') e.foco = 'p'; else this.enviar(v, false); }
      else if (t.k === 'ArrowDown' || t.k === 'ArrowUp') e.foco = e.foco === 'u' ? 'p' : 'u';
      else UI.editar(e[e.foco], t.pegar ? { pegar: t.pegar.replace(/\s/g, '') } : t);
    }
    const msg = e.ocupado ? 'Conectando…' : Nube.mensaje || (Nube.estado === 'sin conexión' ? 'No hay conexión con el servidor.' : '');
    UI.parrafo(msg || 'Sin cuenta, el progreso solo se guarda en este navegador. Usuario: letras y números, sin espacios. Contraseña: 6 caracteres o más.', x + 12, cy + 50, w - 24, msg && !e.ocupado ? '#c02818' : '#606060');
    const listo = e.u.s.trim().length >= 3 && e.p.s.length >= 6 && !e.ocupado;
    if (UI.boton(v.id + 'en', x + 12, y + h - 28, 100, 21, 'Entrar', { off: !listo })) this.enviar(v, false);
    if (UI.boton(v.id + 'nu', x + w - 132, y + h - 28, 120, 21, 'Crear cuenta', { off: !listo })) this.enviar(v, true);
  },
};
