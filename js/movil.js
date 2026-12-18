/* Móvil y tableta: lo que hace falta para jugar con los dedos.
   - Modos de cámara: «Pantalla» (el monitor llena la vista: para usar el escritorio) y «Cuarto» (para tocar
     las cosas de la habitación). En el móvil apaisado se empieza en Pantalla; de pie, en Cuarto.
     En el móvil, tocar la pantalla del monitor desde el Cuarto acerca la cámara en vez de hacer clic.
   - Botones propios (arriba a la derecha, o abajo si el móvil está de pie): Pantalla/Cuarto, teclado y pantalla completa.
   - Teclado: un campo invisible recibe el teclado del sistema (acentos y predicción incluidos) y lo pasa al juego.
     Mientras está abierto aparece una fila con las teclas que el móvil no tiene: Esc, flechas, Supr, F2, Intro.
   - Mantener pulsado = clic derecho. Agitar el móvil = un golpe al monitor. La vibración acompaña al teléfono y a los golpes.
   main.js llama a Movil.iniciar(tecla) con su manejador de teclado. */
const Movil = (() => {
  const activo = Dispositivo.tactil;
  let modo = 'cuarto', manual = false, avisoGiro = false, tecla = null;

  /* --- Modo de cámara --- */
  const base = () => modo === 'pantalla' ? 1 : 0;
  function ponerModo(m, porUsuario) {
    modo = m; if (porUsuario) manual = true;
    if (!Sis.ventanas.some(v => v.app === 'foro')) Camara.objetivo = base();
    pintarBotones();
    if (m === 'pantalla' && Dispositivo.movil && Dispositivo.vertical && !avisoGiro) { avisoGiro = true; setTimeout(() => Cuarto.decir('Si giro el móvil, la pantalla se ve más grande.'), 900); }
  }
  // al girar el móvil: apaisado para la pantalla, de pie para el cuarto (salvo que hayas elegido tú)
  function porOrientacion() {
    if (!activo || manual) return;
    ponerModo(Dispositivo.movil && !Dispositivo.vertical ? 'pantalla' : 'cuarto');
  }

  /* --- Botones propios, en pixel art --- */
  const hud = document.getElementById('hud');
  const BOTONES = [
    ['modo', () => ponerModo(modo === 'pantalla' ? 'cuarto' : 'pantalla', true)],
    ['teclado', () => alternarTeclado()],
    ['completa', () => pantallaCompleta()],
  ];
  const ICONOS = {
    // 16 x 16: un monitor, una habitación, un teclado, unas esquinas
    pantalla: (g, r) => { r(2, 2, 12, 9, '#c8c0a8'); r(3, 3, 10, 7, '#3cb8d8'); r(6, 11, 4, 2, '#c8c0a8'); r(4, 13, 8, 1, '#c8c0a8'); },
    cuarto: (g, r) => { r(1, 9, 14, 1, '#c08850'); r(5, 3, 6, 5, '#c8c0a8'); r(6, 4, 4, 3, '#3cb8d8'); r(1, 2, 3, 4, '#5c8cc8'); r(12, 1, 1, 3, '#a0a0a0'); r(11, 4, 3, 2, '#ffe080'); r(2, 7, 3, 2, '#3f9450'); },
    teclado: (g, r) => { r(1, 5, 14, 7, '#c8c0a8'); for (let y = 6; y < 11; y += 2) for (let x = 2; x < 14; x += 2) r(x, y, 1, 1, '#4c4838'); r(4, 10, 8, 1, '#4c4838'); },
    completa: (g, r) => { for (const [x, y, a, b] of [[1, 1, 1, 1], [14, 1, -1, 1], [1, 14, 1, -1], [14, 14, -1, -1]]) { r(Math.min(x, x + a * 4), y, 5, 1, '#c8c0a8'); r(x, Math.min(y, y + b * 4), 1, 5, '#c8c0a8'); } },
  };
  function pintarBotones() {
    if (!activo || !hud) return;
    hud.classList.toggle('vertical', Dispositivo.vertical);
    for (const b of hud.querySelectorAll('button')) {
      const c = b.querySelector('canvas'), g = c.getContext('2d'), r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
      g.clearRect(0, 0, 16, 16);
      const k = b.dataset.k, icono = k === 'modo' ? (modo === 'pantalla' ? 'cuarto' : 'pantalla') : k;
      ICONOS[icono](g, r);
      b.setAttribute('aria-label', k === 'modo' ? (modo === 'pantalla' ? 'Mirar el cuarto' : 'Acercarse a la pantalla') : k === 'teclado' ? 'Teclado' : 'Pantalla completa');
    }
  }
  function crearBotones() {
    if (!activo || !hud) return;
    hud.hidden = false;
    for (const [k, fn] of BOTONES) {
      const b = document.createElement('button'), c = document.createElement('canvas');
      c.width = c.height = 16; b.dataset.k = k; b.appendChild(c);
      b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); Sonido.despertar(); Sonido.clic(); fn(); });
      hud.appendChild(b);
    }
    pintarBotones();
  }
  function pantallaCompleta() {
    const d = document;
    if (d.fullscreenElement) d.exitFullscreen?.();
    else (d.documentElement.requestFullscreen?.() || Promise.resolve()).then(() => { try { if (Dispositivo.movil && modo === 'pantalla') screen.orientation?.lock?.('landscape').catch(() => { }); } catch { } }).catch(() => { });
  }

  /* --- El teclado del sistema --- */
  const campo = document.getElementById('teclado-juego'), extra = document.getElementById('teclas-extra');
  const MARCA = '\u200b'; // el campo nunca se queda vacío: si desaparece la marca, es que se ha borrado
  const virtual = k => tecla?.({ key: k, target: null, repeat: false, shiftKey: false, ctrlKey: false, metaKey: false, altKey: false, preventDefault() { }, getModifierState: () => false, virtual: true });
  let componiendo = false;
  function leer() {
    if (componiendo) return;
    const v = campo.value;
    if (!v.startsWith(MARCA)) virtual('Backspace');
    else for (const ch of v.slice(1)) virtual(ch === '\n' ? 'Enter' : ch);
    campo.value = MARCA;
    try { campo.setSelectionRange(1, 1); } catch { }
  }
  function abrirTeclado() { if (!campo) return; campo.value = MARCA; campo.focus({ preventScroll: true }); try { campo.setSelectionRange(1, 1); } catch { } }
  function alternarTeclado() { if (document.activeElement === campo) campo.blur(); else abrirTeclado(); }
  // ¿lo que tiene el foco quiere texto? (para abrir el teclado solo al tocarlo)
  function quiereTexto() {
    const f = Sis.foco;
    if (Cuarto.notaAbierta) return Cuaderno.escribiendo;
    return !!f && (['bloc', 'consola', 'ada', 'pedir'].includes(f.app) || (f.app === 'explorador' && f.e.nombre));
  }
  function iniciarTeclado() {
    if (!campo) return;
    campo.value = MARCA;
    campo.addEventListener('compositionstart', () => { componiendo = true; });
    campo.addEventListener('compositionend', () => { componiendo = false; leer(); });
    campo.addEventListener('input', leer);
    campo.addEventListener('focus', () => { if (extra) extra.hidden = false; colocarExtra(); });
    campo.addEventListener('blur', () => { if (extra) extra.hidden = true; });
    if (extra) for (const [s, k] of [['Esc', 'Escape'], ['←', 'ArrowLeft'], ['↑', 'ArrowUp'], ['↓', 'ArrowDown'], ['→', 'ArrowRight'], ['Supr', 'Delete'], ['F2', 'F2'], ['Intro', 'Enter']]) {
      const b = document.createElement('button'); b.textContent = s;
      b.addEventListener('pointerdown', e => { e.preventDefault(); virtual(k); });
      extra.appendChild(b);
    }
  }
  // la fila de teclas extra va justo encima del teclado del sistema
  function colocarExtra() {
    if (!extra || !window.visualViewport) return;
    const vv = visualViewport;
    extra.style.bottom = Math.max(0, innerHeight - vv.height - vv.offsetTop) + 'px';
  }

  /* --- Mantener pulsado: clic derecho --- */
  let largo = null;
  function pulsar(e, enPantalla) {
    if (e.pointerType !== 'touch' || !enPantalla) return;
    const x = e.clientX, y = e.clientY;
    largo = { x, y, t: setTimeout(() => { largo = null; UI.derecho = true; UI.abajo = false; Movil.anularSoltar = true; Cuarto.vibrar(20); }, 520) };
  }
  function moverDedo(e) { if (largo && Math.hypot(e.clientX - largo.x, e.clientY - largo.y) > 10) { clearTimeout(largo.t); largo = null; } }
  function levantar() { if (largo) { clearTimeout(largo.t); largo = null; } }

  /* --- Agitar el móvil: un golpe al monitor --- */
  let ultimoGolpe = 0, permiso = false;
  function agitar(e) {
    const a = e.acceleration; if (!a || a.x == null) return;
    const m = Math.hypot(a.x, a.y, a.z), ahora = performance.now();
    if (m > 22 && ahora - ultimoGolpe > 700) { ultimoGolpe = ahora; Cuarto.tocar('monitor'); Cuarto.vibrar(40); }
  }
  function pedirPermisoMovimiento() {
    if (permiso || !activo) return; permiso = true;
    const D = window.DeviceMotionEvent;
    if (D?.requestPermission) D.requestPermission().then(r => { if (r === 'granted') addEventListener('devicemotion', agitar); }).catch(() => { });
    else if (D) addEventListener('devicemotion', agitar);
  }

  return {
    activo, anularSoltar: false,
    get modo() { return modo; }, base,
    iniciar(fn) {
      tecla = fn;
      if (!activo) return;
      crearBotones(); iniciarTeclado(); porOrientacion();
      addEventListener('orientationchange', () => setTimeout(() => { manual = false; porOrientacion(); }, 300));
      addEventListener('resize', () => { pintarBotones(); colocarExtra(); });
      window.visualViewport?.addEventListener('resize', colocarExtra);
      // iOS solo deja sonar después de un toque completo
      addEventListener('touchend', () => Sonido.despertar(), { once: true });
    },
    // main.js: antes de procesar un toque sobre la pantalla del monitor. Devuelve true si el toque ya se ha usado
    tocarPantalla(e) {
      pedirPermisoMovimiento();
      if (Dispositivo.movil && modo === 'cuarto') { ponerModo('pantalla', true); return true; }
      pulsar(e, true);
      // si lo que tiene el foco quiere texto, se abre el teclado (y el toque no le quita el foco al campo)
      if (quiereTexto()) { e.preventDefault(); setTimeout(abrirTeclado); }
      return false;
    },
    moverDedo, levantar, quiereTexto, abrirTeclado, ponerModo,
    // ¿el foco está en el campo invisible? (sus teclas llegan por el evento input, no por keydown)
    esCampo: t => t === campo,
  };
})();
