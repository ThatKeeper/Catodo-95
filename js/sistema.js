/* El "sistema operativo": arranque, escritorio, ventanas, barra de tareas y menús.

   Un programa nuevo se registra así (ver los de js/apps):
     Apps.miapp = { titulo, icono, w, h, redim, unica,
                    crear(arg) -> estado,  dibujar(v, x, y, w, h),  cerrar(v) }
   y se abre con Sis.abrir('miapp', arg). El escritorio y el menú Inicio los rellena Juego.refrescar
   (js/nucleo/juego.js) según lo que esté instalado. Sis.filtro(id) puede impedir que se abra un programa. */
const Apps = {};

const ESCRITORIO = [];
// Programas que se instalan más tarde: aparecen en el menú Inicio. { nombre, icono, abrir }
const INSTALADOS = [];

const Sis = (() => {
  const lienzo = document.createElement('canvas');
  const ctx = lienzo.getContext('2d');
  const suave = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let VW, VH, ventanas = [], menu = null, estado = 'apagado', reloj = 0, selIcono = -1, arrastre = null, n = 0, cuadros = 0, tFps = 0, fps = 0;
  let lineasArranque = null, alArrancar = null, alAzul = null, alAmanecer = null, brillo = 0;
  UI.ctx = ctx;

  function resolucion(w) {
    const v = VW;
    VW = w; VH = w * 3 / 4;
    lienzo.width = VW; lienzo.height = VH;
    ctx.imageSmoothingEnabled = false;
    if (v) { UI.mx *= VW / v; UI.my *= VW / v; }
    ventanas.forEach(ajustar);
  }
  function ajustar(v) {
    const alto = VH - UI.T.barra;
    v.w = Math.min(v.w, VW); v.h = Math.min(v.h, alto);
    v.x = Math.round(Math.max(-v.w + 50, Math.min(VW - 50, v.x)));
    v.y = Math.round(Math.max(0, Math.min(alto - 18, v.y)));
  }

  /* --- Ventanas --- */
  const foco = () => { for (let i = ventanas.length - 1; i >= 0; i--) if (!ventanas[i].min) return ventanas[i]; return null; };
  const alFrente = v => { v.min = false; ventanas = ventanas.filter(x => x !== v).concat(v); selIcono = -1; };
  function abrir(id, arg, sinFiltro) {
    const A = Apps[id];
    if (!A) return null;
    const ya = ventanas.find(v => v.app === id && (A.unica || (A.misma && A.misma(v, arg))));
    if (ya) { alFrente(ya); return ya; }
    const no = !sinFiltro && Sis.filtro?.(id, arg);
    if (no) { mensaje(A.titulo, no, 'aviso'); return null; }
    const p = ventanas.filter(v => !v.modal).length % 5;
    let e;
    try { e = A.crear ? A.crear(arg) : {}; } catch (err) { fallo(A.titulo, err); return null; }
    const v = { id: 'v' + (++n), app: id, arg, titulo: A.titulo, icono: A.icono, w: A.w, h: A.h, x: 0, y: 0, e };
    v.x = Math.round(Math.min(84 + p * 16, Math.max(0, VW - v.w - 4 - (4 - p) * 4))); v.y = Math.round(Math.min(14 + p * 14, Math.max(0, VH - UI.T.barra - v.h - 2)));
    ajustar(v); ventanas.push(v); selIcono = -1;
    Sonido.abrir(); Bus.emit('ventana.abierta', v);
    return v;
  }
  function cerrar(v, callado) {
    if (!ventanas.includes(v)) return;
    Apps[v.app].cerrar?.(v);
    ventanas = ventanas.filter(x => x !== v);
    if (!callado) Sonido.cerrar();
    Bus.emit('ventana.cerrada', v);
  }
  function fallo(titulo, err) {
    console.error(err);
    const donde = (err.stack || '').split('\n').find(l => /js\//.test(l))?.match(/js\/[^:]+:\d+/)?.[0] || '';
    mensaje(titulo, `El programa ha dejado de funcionar y se ha cerrado.\n\n${err.message}${donde ? '\n' + donde : ''}`, 'aviso');
  }
  // Cuadro para escribir un texto (contraseñas, nombres). fn(texto) al aceptar
  function pedir(titulo, texto, fn, oculto = true) {
    const v = { id: 'v' + (++n), app: 'pedir', modal: true, titulo, icono: 'info', w: 272, h: 96 + Fuente.lineas(texto, 200).length * 12, e: { texto, fn, campo: { s: '', c: 0 }, oculto } };
    v.x = (VW - v.w) >> 1; v.y = (VH - v.h - 30) >> 1;
    ventanas.push(v); Sonido.aviso();
  }
  Apps.pedir = {
    dibujar(v, x, y, w, h) {
      const e = v.e, c = e.campo;
      UI.icono('info', x + 10, y + 8, true);
      const th = UI.parrafo(e.texto, x + 54, y + 8, 200);
      for (const t of UI.teclas) {
        if (t.k === 'Enter') { cerrar(v); e.fn(c.s); return; }
        if (t.k === 'Escape') { cerrar(v); return; }
        UI.editar(c, t.pegar ? { pegar: t.pegar.replace(/\n/g, '') } : t);
      }
      const fy = y + 14 + th, ver = e.oculto ? '*'.repeat(c.s.length) : c.s;
      UI.campo(x + 54, fy, w - 68, 18);
      UI.texto(ver, x + 58, Fuente.centroY(fy, 18), '#000000');
      if (UI.t % 1 < .5) UI.rect(x + 58 + Fuente.ancho(ver.slice(0, c.c)) + 1, fy + 4, 1, 10, '#000000');
      if (UI.boton(v.id + 'a', x + w - 160, y + h - 28, 72, 21, 'Aceptar')) { cerrar(v); e.fn(c.s); }
      if (UI.boton(v.id + 'c', x + w - 82, y + h - 28, 72, 21, 'Cancelar')) cerrar(v);
    },
  };
  // Cuadro de diálogo. botones: [['Texto', función], ...]
  function mensaje(titulo, texto, icono = 'info', botones = [['Aceptar']]) {
    const lin = Fuente.lineas(texto, 200).length, v = { id: 'v' + (++n), app: 'mensaje', modal: true, titulo, icono: 'info', w: 272, h: 70 + Math.max(36, lin * 12), e: { texto, icono, botones } };
    v.x = (VW - v.w) >> 1; v.y = (VH - v.h - 30) >> 1;
    ventanas.push(v); Sonido.aviso();
  }
  Apps.mensaje = {
    dibujar(v, x, y, w, h) {
      UI.icono(v.e.icono, x + 10, y + 8, true);
      UI.parrafo(v.e.texto, x + 54, y + 8, 200);
      const B = v.e.botones, t = B.length * 78 - 6;
      B.forEach(([s, fn], i) => {
        if (UI.boton(v.id + i, x + ((w - t) >> 1) + i * 78, y + h - 28, 72, 21, s) || (i === 0 && UI.teclas.some(k => k.k === 'Enter'))) { cerrar(v); fn?.(); }
      });
      if (UI.teclas.some(k => k.k === 'Escape')) cerrar(v);
    },
  };

  function dibujarVentana(v, activa) {
    const T = UI.T, A = Apps[v.app];
    if (v.max) { v.x = 0; v.y = 0; v.w = VW; v.h = VH - T.barra; }
    const { x, y, w, h } = v, b = T.borde, tw = w - b * 2;
    if (T.vista) {
      UI.rect(x + 2, y + 3, w, h, '#00000040');
      const c = activa ? T.cristal || ['#b4d8ee', '#5c98c0'] : ['#d4e0e8', '#a4b4c0'];
      UI.rect(x + 2, y, w - 4, 1, '#20303c'); UI.rect(x + 1, y + 1, w - 2, 1, '#20303c'); UI.rect(x, y + 2, w, h - 2, '#20303c');
      UI.rect(x + 2, y + 1, w - 4, 1, '#f0faff'); UI.rect(x + 1, y + 2, w - 2, h - 3, c[0]);
      ctx.drawImage(Fondos.degradado(w - 2, T.titulo + 3, c[0], c[1], true, 6), x + 1, y + 2);
      UI.rect(x + 1, y + 2, w - 2, 8, '#ffffff50');
      UI.recorte(x + 1, y + 2, w - 2, T.titulo + 2, () => { for (let j = 0; j < T.titulo + 2; j++) { UI.rect(x + w - 100 - j, y + 2 + j, 26, 1, '#ffffff30'); UI.rect(x + w - 66 - j, y + 2 + j, 8, 1, '#ffffff30'); } });
      UI.rect(x + b - 1, y + b + T.titulo, tw + 2, h - b * 2 - T.titulo + 1, '#486878');
    } else {
      UI.rect(x, y, w, h, T.cara);
      UI.marco(x, y, w, h, T.claro, T.negro); UI.marco(x + 1, y + 1, w - 2, h - 2, T.luz, T.sombra);
      ctx.drawImage(Fondos.degradado(tw, T.titulo, activa ? '#000080' : '#808080', activa ? '#1084d0' : '#b5b5b5', false, 14), x + b, y + b);
    }
    // título
    UI.icono(v.icono, x + b + 2, y + b);
    const nb = v.modal ? 1 : 3, ct = T.vista ? '#10202c' : activa ? '#ffffff' : '#dfdfdf';
    UI.texto(Fuente.recortar(v.titulo, tw - 28 - nb * 16, !T.vista), x + b + 21, Fuente.centroY(y + b, T.titulo), ct, { negrita: !T.vista });
    // botones de la ventana
    const bt = (k, i) => {
      const bw = 14, bh = 12, bx = x + w - b - 2 - (i + 1) * bw - (i > 0 && !T.vista ? 2 : 0), by = y + b + (T.vista ? 1 : 2), enc = UI.sobre(bx, by, bw, bh), id = v.id + k;
      if (enc && UI.pulsado) UI.activo = id;
      const hd = enc && UI.activo === id;
      if (T.vista && k === 'x') { ctx.drawImage(Fondos.degradado(bw, bh, enc ? '#f8a080' : '#e08870', enc ? '#e02810' : '#a82818', true, 5), bx, by); UI.marco(bx, by, bw, bh, '#401810'); }
      else UI.relieve(bx, by, bw, bh, hd, enc);
      const d = hd ? 1 : 0, c = T.vista && k === 'x' ? '#ffffff' : '#000000', X = bx + 4 + d, Y = by + 3 + d;
      if (k === 'x') for (let j = 0; j < 6; j++) { UI.rect(X - 1 + j, Y + j, 2, 1, c); UI.rect(X + 4 - j, Y + j, 2, 1, c); }
      if (k === 'm') { if (v.max) { UI.marco(X + 1, Y - 1, 6, 5, c); UI.rect(X - 1, Y + 1, 6, 5, T.cara); UI.marco(X - 1, Y + 1, 6, 5, c); } else { UI.marco(X - 1, Y - 1, 8, 8, c); UI.rect(X - 1, Y, 8, 1, c); } }
      if (k === 'n') UI.rect(X - 1, Y + 5, 6, 2, c);
      return hd && UI.soltado;
    };
    let accion = bt('x', 0) ? 'x' : null;
    if (!v.modal) { if (bt('m', 1)) accion = 'm'; if (bt('n', 2)) accion = 'n'; }
    // mover
    if (UI.sobre(x, y, w - nb * 17, b + T.titulo)) {
      if (UI.doble && !v.modal) accion = 'm';
      else if (UI.pulsado && !v.max) { arrastre = { v, dx: UI.mx - x, dy: UI.my - y }; UI.activo = v.id + 'mover'; }
    }
    // contenido
    const cx = x + b, cy = y + b + T.titulo + 1, cw = tw, ch = h - b * 2 - T.titulo - 1;
    UI.rect(cx, cy, cw, ch, T.cara);
    const teclas = UI.teclas;
    if (!activa) UI.teclas = [];
    // la esquina de redimensionar tiene prioridad sobre el contenido
    if (A.redim && !v.max && UI.sobre(x + w - 11, y + h - 11, 11, 11)) {
      UI.cursor = 'tamano';
      if (UI.pulsado) { UI.activo = v.id + 'tam'; arrastre = { v, tam: true, dx: x + w - UI.mx, dy: y + h - UI.my }; }
    }
    // si un programa falla, se cierra solo su ventana y se dice por qué; el resto del equipo sigue
    let roto = null;
    UI.recorte(cx, cy, cw, ch, () => { try { A.dibujar(v, cx, cy, cw, ch); } catch (err) { roto = err; } });
    if (roto) { cerrar(v, true); fallo(v.titulo, roto); return; }
    UI.teclas = teclas;
    if (A.redim && !v.max) for (let i = 0; i < 3; i++) for (let j = 0; j <= i; j++) { UI.rect(x + w - b - 10 + i * 3 + 1, y + h - b - 4 - j * 3 + 1, 2, 2, T.luz); UI.rect(x + w - b - 10 + i * 3, y + h - b - 4 - j * 3, 2, 2, T.sombra); }

    if (accion === 'x') cerrar(v);
    if (accion === 'n') { v.min = true; Sonido.cerrar(); }
    if (accion === 'm') {
      if (v.max) { Object.assign(v, v.antes, { max: false }); ajustar(v); } else { v.antes = { x, y, w, h }; v.max = true; }
    }
  }

  /* --- Menús --- items: { t, icono, fn, off, negrita } o null para una línea */
  function abrirMenu(x, y, items, banda = false) {
    const w = Math.max(...items.map(i => i ? Fuente.ancho(i.t) : 0)) + 46 + (banda ? 20 : 0);
    const alto = banda ? 20 : 17, h = items.reduce((s, i) => s + (i ? alto : 7), 6);
    menu = { x: Math.min(x, VW - w), y: Math.max(0, Math.min(y, VH - h - (banda ? UI.T.barra : 0))), w, h, items, banda, alto, sel: -1 };
    if (!banda && y + h > VH - UI.T.barra) menu.y = Math.max(0, y - h);
  }
  function dibujarMenu() {
    const m = menu, T = UI.T;
    let y = m.y + 3, elegido = null;
    const x0 = m.x + 3 + (m.banda ? 20 : 0), w0 = m.x + m.w - 3 - x0;
    if (T.vista) { UI.rect(m.x, m.y, m.w, m.h, '#f4f6f8'); UI.marco(m.x, m.y, m.w, m.h, '#687480'); }
    else { UI.rect(m.x, m.y, m.w, m.h, T.cara); UI.marco(m.x, m.y, m.w, m.h, T.claro, T.negro); UI.marco(m.x + 1, m.y + 1, m.w - 2, m.h - 2, T.luz, T.sombra); }
    if (m.banda) {
      ctx.drawImage(Fondos.degradado(19, m.h - 6, T.vista ? '#4c90b8' : '#1084d0', T.vista ? '#103048' : '#000060', true, 12), m.x + 3, m.y + 3);
      ctx.save(); ctx.translate(m.x + 1, m.y + m.h - 8); ctx.rotate(-Math.PI / 2);
      UI.texto('Catodo', 0, 1, '#ffffff', { negrita: true }); UI.texto('-95', Fuente.ancho('Catodo', true) + 2, 1, '#7cf2ff', { negrita: true });
      ctx.restore();
    }
    const usables = m.items.map((i, k) => i && !i.off ? k : -1).filter(k => k >= 0);
    for (const t of UI.teclas) {
      const p = usables.indexOf(m.sel);
      if (t.k === 'ArrowDown') m.sel = usables[(p + 1) % usables.length];
      if (t.k === 'ArrowUp') m.sel = usables[(p - 1 + usables.length) % usables.length];
      if (t.k === 'Enter' && m.sel >= 0) elegido = m.items[m.sel];
      if (t.k === 'Escape') { menu = null; return; }
    }
    m.items.forEach((it, k) => {
      if (!it) { UI.rect(x0 + 2, y + 3, w0 - 4, 1, T.sombra); UI.rect(x0 + 2, y + 4, w0 - 4, 1, T.luz); y += 7; return; }
      const enc = UI.dentro(x0, y, w0, m.alto);
      if (enc && UI.movido) m.sel = it.off ? -1 : k;
      const on = m.sel === k;
      if (on) UI.rect(x0, y, w0, m.alto, T.sel);
      if (it.icono) UI.icono(it.icono, x0 + 4, y + ((m.alto - 16) >> 1), false, it.off);
      UI.texto(it.t, x0 + 26, Fuente.centroY(y, m.alto), it.off ? '#808080' : on ? '#ffffff' : T.texto, { negrita: it.negrita });
      if (enc && !it.off && UI.soltado && (UI.activo === 'menu' || m.listo)) elegido = it;
      y += m.alto;
    });
    const fuera = !UI.dentro(m.x, m.y, m.w, m.h);
    if (UI.pulsado || UI.derecho) { if (fuera && m.listo) menu = null; else UI.activo = 'menu'; }
    if (menu) m.listo = true;
    if (elegido) { menu = null; Sonido.clic(); elegido.fn?.(); }
  }
  const menuInicio = () => abrirMenu(1, VH, [
    { t: 'Explorador', icono: 'explorador', fn: () => abrir('explorador', 'c') },
    ...INSTALADOS.map(p => ({ t: p.nombre, icono: p.icono, fn: p.abrir })),
    { t: 'Este equipo', icono: 'equipo', fn: () => abrir('equipo') },
    null,
    { t: document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa', icono: 'pantalla', fn: pantallaCompleta },
    { t: 'Salir de casa', icono: 'atras', fn: salirDeCasa },
    ...(Juego.noche ? [{ t: 'Apagar el equipo', icono: 'apagar', negrita: true, fn: () => Juego.apagar() }]
      : [{ t: 'Esperar a las 02:11', icono: 'sesion', fn: () => Juego.empezar() }, { t: 'Reiniciar', icono: 'reiniciar', fn: arrancar }, { t: 'Apagar', icono: 'apagar', fn: () => Monitor.alternar() }]),
  ], true);
  // cerrar la sesión: se guarda todo (también la noche a medias) y se vuelve a la puerta del piso
  function salirDeCasa() {
    mensaje('Salir de casa', Juego.noche ? 'La noche se queda a medias, tal como está. Al volver, seguirá donde la dejaste. ¿Salir?' : '¿Salir y cerrar con llave?', 'aviso', [['Salir', () => {
      Casa.guardar(); if (Juego.noche) Casa.guardarNoche(Juego.noche); Archivos.guardar(); Almacen.guardar('config', Config);
      setTimeout(() => Almacen.salir(), 300);
    }], ['Cancelar']]);
  }
  // el navegador la exige dentro de un gesto del usuario; si la niega, se avisa
  function pantallaCompleta() {
    const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
    p?.catch?.(() => mensaje('Pantalla completa', 'El navegador no la permitió. Prueba con la tecla F11.', 'aviso'));
  }

  /* --- Escritorio --- */
  function dibujarEscritorio() {
    ctx.drawImage(Fondos.obtener(Config.fondo, VW, VH), 0, 0);
    if (Juego.noche) {
      UI.rect(0, 0, VW, VH, '#020818a8');
      // el daño del disco D: se nota en el fondo: líneas que no se dibujan bien
      const dan = Archivos.todos().filter(n => n.corrupta).length;
      for (let i = 0; i < Math.min(12, dan); i++) { const y = (Math.floor(UI.t * 3 + i * 37) * 53) % VH; UI.rect(0, y, VW, 1, i % 2 ? '#7cf2ff14' : '#ff3a4a14'); }
    }
    UI.capaActual = 'escritorio';
    let tocado = false;
    ESCRITORIO.forEach((ic, i) => {
      const x = 6, y = 8 + i * 58, w = 68, h = 52, sel = selIcono === i;
      if (UI.sobre(x, y, w, h) && (UI.pulsado || UI.derecho)) {
        tocado = true; selIcono = i;
        if (UI.doble) ic.abrir();
        else if (UI.derecho) abrirMenu(UI.mx, UI.my, [{ t: 'Abrir', icono: 'abrir', negrita: true, fn: ic.abrir }, ...(ic.papelera ? [{ t: 'Vaciar papelera', icono: 'borrar', off: !Archivos.hijos('papelera').length, fn: vaciarPapelera }] : [])]);
      }
      iconoConNombre(ic.icono(), ic.nombre, x, y, w, sel, '#ffffff');
      // secuela de una pantalla azul: un icono que ya no se dibuja bien
      if (i === 1 && Casa.datos.secuelas.includes('icono')) { ctx.globalAlpha = .5; ctx.globalCompositeOperation = 'lighter'; UI.icono(ic.icono(), x + 18 + (UI.t * 7 % 3 | 0), y, true); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; UI.rect(x + 18, y + 12 + (UI.t * 5 % 18 | 0), 32, 2, '#ff3a4a80'); }
    });
    if (UI.capa === 'escritorio' && !tocado) {
      if (UI.pulsado) selIcono = -1;
      if (UI.derecho) abrirMenu(UI.mx, UI.my, [
        { t: 'Cambiar fondo', icono: 'imagen', fn: () => { abrir('equipo').e.tab = 'pantalla'; } },
        { t: 'Ajustar filtro CRT', icono: 'pantalla', fn: () => { abrir('equipo').e.tab = 'crt'; } },
        null, { t: 'Este equipo', icono: 'equipo', fn: () => abrir('equipo') }]);
    }
    if (!foco() && !menu) for (const t of UI.teclas) {
      if (t.k === 'ArrowDown') selIcono = (selIcono + 1) % ESCRITORIO.length;
      if (t.k === 'ArrowUp') selIcono = (selIcono - 1 + ESCRITORIO.length) % ESCRITORIO.length;
      if (t.k === 'Enter' && selIcono >= 0) { ESCRITORIO[selIcono].abrir(); break; }
    }
  }
  function iconoConNombre(icono, nombre, x, y, w, sel, color, sombra = true) {
    UI.icono(icono, x + ((w - 32) >> 1), y, true);
    if (sel) { ctx.globalAlpha = .45; UI.ctx.drawImage(tinte(icono), x + ((w - 32) >> 1), y); ctx.globalAlpha = 1; }
    let l = Fuente.lineas(nombre, w - 6).map(r => r.s.trimEnd());
    if (l.length > 2) l = [l[0], Fuente.recortar(nombre.slice(l[0].length).trim(), w - 6)];
    l.forEach((s, i) => {
      const a = Fuente.ancho(s), tx = x + ((w - a) >> 1), ty = y + 33 + i * 11;
      if (sel) UI.rect(tx - 2, ty + 1, a + 4, 11, UI.T.sel);
      else if (sombra) for (const [a, b] of [[1, 1], [1, 0], [0, 1], [-1, 0], [0, -1]]) UI.texto(s, tx + a, ty + b, '#0c1c38');
      UI.texto(s, tx, ty, sel ? '#ffffff' : color);
    });
  }
  const tintes = {};
  function tinte(icono) {
    return tintes[icono] ||= (() => {
      const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d');
      g.drawImage(Iconos.g[icono] || Iconos.g.exe, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#000080'; g.fillRect(0, 0, 32, 32); return c;
    })();
  }
  function vaciarPapelera() {
    mensaje('Vaciar papelera', '¿Borrar para siempre lo que hay en la papelera?', 'aviso', [['Borrar', () => Archivos.vaciar()], ['Cancelar']]);
  }

  function dibujarBarra() {
    const T = UI.T, H = T.barra, y = VH - H;
    UI.capaActual = 'barra';
    if (T.vista) { ctx.drawImage(Fondos.degradado(VW, H, '#405868', '#081018', true, 8), 0, y); UI.rect(0, y, VW, 1, '#98b8c8'); UI.rect(0, y + 1, VW, 10, '#ffffff18'); }
    else { UI.rect(0, y, VW, H, T.cara); UI.rect(0, y + 1, VW, 1, T.luz); }
    const enIni = UI.sobre(0, y, 60, H), iniAbierto = menu?.banda;
    if (enIni && UI.pulsado) { Sonido.clic(); menuInicio(); }
    if (T.vista) {
      Iconos.p.orbe ||= Iconos.lienzo(24, k => { k.disco(12, 12, 10, '#103860'); k.disco(12, 12, 9, '#1c5c90'); k.disco(12, 14, 6, '#3c98c8'); k.r(6, 4, 12, 4, '#8cc0e0'); k.r(5, 6, 14, 2, '#6ca8d0'); k.pega(Iconos.p.logo, 4, 5); });
      ctx.drawImage(Iconos.p.orbe, 3, y);
      if (enIni || iniAbierto) { ctx.globalAlpha = .3; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(Iconos.p.orbe, 3, y); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
    } else {
      UI.relieve(2, y + 3, 56, H - 5, iniAbierto, false);
      const d = iniAbierto ? 1 : 0;
      UI.icono('logo', 5 + d, y + 5 + d); UI.texto('Inicio', 24 + d, Fuente.centroY(y + 3, H - 5) + d, T.texto, { negrita: true });
    }
    // tareas
    const R = Juego.recursos(), bw = R ? 196 : 62, vs = ventanas.filter(v => !v.modal).sort((a, b) => +a.id.slice(1) - +b.id.slice(1)), x0 = T.vista ? 34 : 64, fin = VW - bw - 8;
    const an = Math.min(104, Math.floor((fin - x0) / Math.max(1, vs.length))), f = foco();
    vs.forEach((v, i) => {
      const x = x0 + i * an, w = an - 3, on = v === f, enc = UI.sobre(x, y + 3, w, H - 5);
      if (T.vista) { UI.rect(x, y + 3, w, H - 5, on ? '#ffffff50' : enc ? '#ffffff38' : '#ffffff1c'); UI.marco(x, y + 3, w, H - 5, on ? '#b8d8e8' : '#6c8494'); }
      else UI.relieve(x, y + 3, w, H - 5, on, enc);
      const d = on && !T.vista ? 1 : 0;
      UI.icono(v.icono, x + 3 + d, y + 5 + d);
      UI.texto(Fuente.recortar(v.titulo, w - 26, on && !T.vista), x + 22 + d, Fuente.centroY(y + 3, H - 5) + d, T.vista ? '#ffffff' : T.texto, { negrita: on && !T.vista });
      if (enc && UI.pulsado) { Sonido.clic(); if (on) v.min = true; else alFrente(v); }
    });
    // bandeja: de noche enseña la memoria, la temperatura y la estabilidad
    const bx = VW - bw - 2, ct = T.vista ? '#ffffff' : T.texto;
    if (!T.vista) { UI.rect(bx, y + 3, bw, H - 5, T.cara); UI.marco(bx, y + 3, bw, H - 5, T.sombra, T.luz); }
    UI.icono(Config.volumen && Config.sonidos ? 'altavoz' : 'mudo', bx + 4, y + 5);
    if (UI.sobre(bx, y, 22, H) && UI.pulsado) { Config.sonidos = !Config.sonidos; Config.guardar(); Sonido.clic(); }
    if (R) {
      const cy = Fuente.centroY(y + 3, H - 5), barra = (px, v, max, c, ayuda) => {
        UI.rect(px, y + 8, 22, 8, T.vista ? '#00000060' : '#808080'); UI.rect(px + 1, y + 9, Math.round(20 * Math.min(1, v / max)), 6, c);
        if (UI.sobre(px - 2, y, 26, H)) UI.ayudaBarra = ayuda;
      };
      UI.ayudaBarra = '';
      const mem = R.ram > R.ramMax ? '#ff9040' : '#7cf2ff', tc = R.temp >= Datos.TEMP_AVISO ? '#ff3a4a' : R.temp > 65 ? '#ffb040' : '#5cff8a', ec = R.estab < 30 ? '#ff3a4a' : R.estab < 60 ? '#ffb040' : '#5cff8a';
      UI.texto('MB', bx + 24, cy, ct); barra(bx + 40, R.ram, R.ramMax, mem, `Memoria: ${R.ram} de ${R.ramMax} MB`);
      UI.texto(R.temp + '°', bx + 66, cy, tc); UI.texto('E', bx + 90, cy, ct); barra(bx + 98, R.estab, 100, ec, `Estabilidad: ${R.estab}%`);
      if (UI.sobre(bx + 22, y, 100, H) && UI.pulsado) { Sonido.clic(); abrir(Casa.instalado('tareas') ? 'tareas' : 'sesion'); }
      if (UI.ayudaBarra) { const a = Fuente.ancho(UI.ayudaBarra) + 10; UI.rect(Math.min(VW - a - 2, UI.mx - a / 2), y - 16, a, 14, '#ffffe1'); UI.marco(Math.min(VW - a - 2, UI.mx - a / 2), y - 16, a, 14, '#505860'); UI.texto(UI.ayudaBarra, Math.min(VW - a - 2, UI.mx - a / 2) + 5, y - 15, '#101418'); }
    }
    const h = new Date(), hora = R ? Noche.hora(Juego.noche) : String(h.getHours()).padStart(2, '0') + ':' + String(h.getMinutes()).padStart(2, '0');
    UI.texto(hora, VW - 6 - Fuente.ancho(hora, !!R), Fuente.centroY(y + 3, H - 5), R ? '#ffd75e' : ct, { negrita: !!R });
    if (R && UI.sobre(VW - 40, y, 40, H) && UI.pulsado) { Sonido.clic(); abrir('sesion'); }
  }

  /* --- Arranque --- */
  function arrancar() { ventanas.slice().forEach(v => Apps[v.app].cerrar?.(v)); ventanas = []; menu = null; selIcono = -1; arrastre = null; reloj = 0; lineasArranque = null; estado = suave ? 'escritorio' : 'arranque'; if (Juego.noche) arrancarNoche(['Catodo BIOS v1.0', '', 'Reiniciando la sesión 412...'], null); }
  // Arranque de la sesión nocturna: líneas de BIOS propias y, al terminar, alTerminar()
  function arrancarNoche(lineas, alTerminar) {
    ventanas.slice().forEach(v => Apps[v.app].cerrar?.(v)); ventanas = []; menu = null; selIcono = -1; arrastre = null;
    reloj = 0; lineasArranque = lineas; alArrancar = alTerminar; estado = 'arranque';
  }
  const terminarArranque = () => { estado = 'escritorio'; UI.pulsado = false; UI.doble = false; UI.teclas = []; Sonido.inicio(); const f = alArrancar; alArrancar = null; f?.(); };
  function dibujarArranque() {
    UI.rect(0, 0, VW, VH, '#000000');
    const t = reloj;
    if (lineasArranque) {
      UI.icono('logo', 12, 12);
      lineasArranque.forEach((s, i) => s && t > i * .22 && UI.texto(s, i ? 12 : 34, (i ? 20 : 14) + i * 13, i ? (/^Aviso/.test(s) ? '#ffb040' : /D:/.test(s) ? '#7cf2ff' : '#c0c0c0') : '#ffffff'));
      if (Math.floor(t * 4) % 2) UI.rect(12, 24 + lineasArranque.length * 13, 6, 2, '#c0c0c0');
      if (t > lineasArranque.length * .22 + 1.1 || (t > .4 && (UI.pulsado || UI.teclas.length))) terminarArranque();
      return;
    }
    if (t < 1.5) {
      UI.icono('logo', 12, 12);
      const l = ['Catodo BIOS v1.0', '', `Memoria: ${Math.min(65536, Math.floor(t * 110000))} KB${t > .6 ? ' OK' : ''}`, t > .7 && 'Teclado ......... OK', t > .85 && 'Ratón ........... OK', t > 1 && 'Disco (C:) ...... OK', t > 1.2 && 'Iniciando Catodo-95...'];
      l.forEach((s, i) => s && UI.texto(s, i ? 12 : 34, (i ? 20 : 14) + i * 13, i ? '#c0c0c0' : '#ffffff'));
      if (Math.floor(t * 4) % 2) UI.rect(12, 124, 6, 2, '#c0c0c0');
    } else {
      ctx.drawImage(Fondos.obtener('aurora', VW, VH), 0, 0);
      const cx = VW >> 1, cy = (VH >> 1) - 46;
      ctx.drawImage(Iconos.p.logo, cx - 40, cy - 46, 80, 80);
      const a = (Fuente.ancho('Catodo', true) + Fuente.ancho('-95', true)) * 3 + 4, x = cx - (a >> 1), y = cy + 40;
      UI.texto('Catodo', x + 2, y + 2, '#04101c', { negrita: true, escala: 3 }); UI.texto('Catodo', x, y, '#ffffff', { negrita: true, escala: 3 });
      const x2 = x + Fuente.ancho('Catodo', true) * 3 + 4;
      UI.texto('-95', x2 + 2, y + 2, '#04101c', { negrita: true, escala: 3 }); UI.texto('-95', x2, y, '#7cf2ff', { negrita: true, escala: 3 });
      UI.rect(cx - 71, y + 58, 142, 12, '#000000'); UI.marco(cx - 71, y + 58, 142, 12, '#808080', '#ffffff');
      const p = Math.min(14, Math.floor((t - 1.5) / 1.5 * 15));
      for (let i = 0; i < p; i++) ctx.drawImage(Fondos.degradado(8, 8, '#8cc8ff', '#1c5fd8', true, 4), cx - 69 + i * 10, y + 60);
    }
    if (t > 3.2 || UI.pulsado || UI.teclas.length) terminarArranque();
  }
  // Pantalla azul: fin de la noche por un error grave
  function dibujarAzul() {
    UI.rect(0, 0, VW, VH, '#0000a8');
    const cx = VW >> 1, l = ['Se ha producido un error grave en 0028:C0011E36', 'en VXD VMM(01) + 00010E36. Se cerrará la sesión 412.', '', 'Lo que esté en el disquete (A:) se conservará.', 'Lo demás se perderá.', '', 'Pulsa cualquier tecla para continuar _'];
    const tt = ' CATODO-95 ', a = Fuente.ancho(tt, true) + 8;
    UI.rect(cx - (a >> 1), 70, a, 14, '#a8a8a8'); UI.texto(tt, cx - (a >> 1) + 4, 71, '#0000a8', { negrita: true });
    l.forEach((s, i) => UI.texto(s, 40, 100 + i * 14, '#ffffff'));
    if (reloj > 1.2 && (UI.pulsado || UI.teclas.length)) { const f = alAzul; alAzul = null; estado = 'escritorio'; UI.pulsado = false; UI.teclas = []; f?.(); }
  }
  // Amanecer: el equipo se apaga y vuelve el día
  function dibujarAmanecer() {
    const k = Math.min(1, reloj / 2.4);
    UI.rect(0, 0, VW, VH, '#000000');
    ctx.globalAlpha = Math.max(0, Math.sin(k * Math.PI));
    ctx.drawImage(Fondos.degradado(VW, VH, '#f8b070', '#1c2c58', true, 12), 0, 0);
    UI.textoCentrado('06:00', 0, (VH >> 1) - 20, VW, 20, '#ffffff', { negrita: true, escala: 2 });
    ctx.globalAlpha = 1;
    if (reloj > 2.4 || (reloj > .6 && (UI.pulsado || UI.teclas.length))) { estado = 'escritorio'; UI.pulsado = false; UI.teclas = []; const f = alAmanecer; alAmanecer = null; Sonido.inicio(); f?.(); }
  }

  const FLECHA = ['1', '11', '121', '1221', '12221', '122221', '1222221', '12222221', '122222221', '1222222222', '1222221111', '12212211', '1211221', '11 1221', '1   1221', '    1221', '     11'];
  const CURSORES = {};
  function dibujarCursor() {
    const mapa = { flecha: FLECHA, texto: ['111 111', '   1', '   1', '   1', '   1', '   1', '   1', '   1', '   1', '   1', '   1', '111 111'], tamano: ['111111', '12221', '1221', '12121', '11 121', '1   121 1', '     1211', '     1221', '    12221', '   111111'] };
    CURSORES[UI.cursor] ||= Iconos.lienzo(20, k => mapa[UI.cursor].forEach((f, y) => [...f].forEach((c, x) => c !== ' ' && k.r(x, y, 1, 1, c === '1' ? '#000000' : '#ffffff'))), false);
    const o = UI.cursor === 'flecha' ? 0 : UI.cursor === 'texto' ? 3 : 5;
    if (UI.visible) ctx.drawImage(CURSORES[UI.cursor], Math.round(UI.mx) - o, Math.round(UI.my) - (o ? 5 : 0));
  }

  function cuadro(dt) {
    reloj += dt; UI.t += dt; cuadros++; tFps += dt;
    if (tFps >= 1) { fps = Math.round(cuadros / tFps); cuadros = 0; tFps = 0; }
    UI.cursor = 'flecha';
    if (estado === 'apagado') UI.rect(0, 0, VW, VH, '#000000');
    else if (estado === 'arranque') dibujarArranque();
    else if (estado === 'azul') dibujarAzul();
    else if (estado === 'amanecer') dibujarAmanecer();
    else if (estado === 'corte') { UI.rect(0, 0, VW, VH, '#000000'); if (reloj > 1.3) arrancarNoche(['Catodo BIOS v1.0', '', 'El equipo se apagó de forma inesperada.', 'Recuperando la sesión 412...'], null); }
    else {
      if (arrastre) {
        const { v, dx, dy, tam } = arrastre, A = Apps[v.app];
        if (tam) { v.w = Math.round(Math.max(A.minw || 160, UI.mx + dx - v.x)); v.h = Math.round(Math.max(A.minh || 110, UI.my + dy - v.y)); }
        else { v.x = Math.round(UI.mx - dx); v.y = Math.round(UI.my - dy); }
        ajustar(v);
        if (!UI.abajo) arrastre = null;
      }
      // ¿qué capa recibe el ratón?
      const modal = [...ventanas].reverse().find(v => v.modal);
      let arriba = null;
      for (const v of ventanas) if (!v.min && UI.dentro(v.x, v.y, v.w, v.h)) arriba = v;
      const enBarra = UI.my >= VH - UI.T.barra;
      UI.capa = menu ? 'menu' : Avisos.dentro() ? 'avisos' : modal ? (arriba === modal ? modal.id : null) : enBarra ? 'barra' : arriba ? arriba.id : 'escritorio';
      if (modal && !menu && !arriba && UI.pulsado) Sonido.aviso();
      if ((UI.pulsado || UI.derecho) && arriba && UI.capa === arriba.id) alFrente(arriba);
      const hab = menu, teclasTodas = UI.teclas; // con un menú abierto, el resto no recibe teclas
      if (menu) UI.teclas = [];
      dibujarEscritorio();
      const f = foco();
      ventanas.slice().forEach(v => { if (!v.min && ventanas.includes(v)) { UI.capaActual = v.id; dibujarVentana(v, v === f); } });
      dibujarBarra();
      Avisos.dibujar(dt);
      if (brillo > 0) { UI.rect(0, 0, VW, VH, `rgba(124,242,255,${Math.min(.35, brillo)})`); brillo = Math.max(0, brillo - dt * 2); }
      UI.teclas = hab ? teclasTodas : [];
      if (menu) dibujarMenu();
      UI.capaActual = null;
    }
    dibujarCursor();
    // fin del cuadro: se limpian los eventos de un solo uso
    if (UI.soltado) UI.activo = null;
    UI.pulsado = UI.soltado = UI.derecho = UI.doble = UI.movido = false; UI.rueda = 0; UI.teclas = [];
  }

  resolucion(Config.resolucion);
  return {
    lienzo, cuadro, abrir, cerrar, mensaje, pedir, abrirMenu, arrancar, arrancarNoche, resolucion, iconoConNombre, vaciarPapelera, suave, filtro: null,
    get ventanas() { return ventanas; },
    // efectos de la noche
    parpadeo(f) { if (!suave) brillo = Math.max(brillo, f * .4); if (f > .3 && typeof Monitor !== 'undefined' && !suave) Monitor.degauss = Math.max(Monitor.degauss, f * .5); },
    corte() { estado = 'corte'; reloj = 0; menu = null; },
    pantallaAzul(fn) { if (estado === 'azul') return; alAzul = fn; estado = 'azul'; reloj = 0; menu = null; Sonido.aviso(); },
    amanecer(fn) { alAmanecer = fn; estado = 'amanecer'; reloj = 0; menu = null; },
    apagar() { arrancar(); estado = 'apagado'; },
    get VW() { return VW; }, get VH() { return VH; }, get fps() { return fps; }, get foco() { return foco(); }, get estado() { return estado; },
  };
})();
