/* Lo que se puede tocar fuera de la pantalla: la ventana, la bombilla, la nota de Marcos, el reloj,
   el calendario, lo que hay en la mesa y el propio monitor.
   Lo que se descubre se cuenta en subtítulos abajo, como en una cinta. La nota se puede leer de cerca.
   Se dibuja en un lienzo aparte (#capa) por encima de todo, sin filtro CRT. */
const Cuarto = (() => {
  const capa = document.getElementById('capa'), g = capa.getContext('2d');
  const sub = { texto: '', t: 0, dura: 0 };
  let nota = null, golpes = [], joy = [], ventanaMirada = -1e9, limpio = true, agarre = null;
  const A = () => Ambiente.e;
  const cap = () => Casa.capitulo;

  function decir(texto, dura) { if (!texto) return; sub.texto = texto; sub.t = 0; sub.dura = dura || 2.4 + texto.length * .055; }
  const voz = id => decir(Voz.tocar(id));

  /* --- Qué pasa al tocar cada cosa. Lo que dice el personaje está en voz.js --- */
  const TOCAR = {
    ventana() {
      if (Ambiente.mirarFuera()) { decir('Había alguien en la ventana de enfrente. Se ha apagado la luz.'); ventanaMirada = -1e9; return; }
      const e = A();
      // con la persiana bajada, o si acabas de mirar, el clic mueve la persiana
      if (e.persianaObj || performance.now() - ventanaMirada < 5000) {
        Ambiente.alternarPersiana(); Sonido.tono(320, 0, .25, .03, 'sawtooth', 180); ventanaMirada = -1e9;
        voz(e.persianaObj ? 'bajarPersiana' : 'subirPersiana');
        return;
      }
      ventanaMirada = performance.now();
      decir(Voz.tocar('ventana') + (Casa.datos.marcas.persiana ? '' : '  (otra vez: bajar la persiana)'));
      Casa.datos.marcas.persiana = 1;
    },
    bombilla() {
      Ambiente.alternarBombilla(); Sonido.tono(2600, 0, .015, .05, 'square'); Sonido.tono(900, .03, .02, .04, 'square');
      if (Math.random() < .6) voz(A().bombilla ? 'encender' : 'apagar');
    },
    reloj() { voz('reloj'); },
    calendario() { voz('calendario'); Sonido.tono(1800, 0, .03, .015, 'sine', 900); },
    planta() { Escena.anim.planta = performance.now(); Sonido.tono(5200, 0, .05, .01, 'sine', 3000); voz('planta'); },
    disquetes() { Escena.anim.disquete = performance.now(); Sonido.tono(180, 0, .04, .05, 'square', 120); voz('disquetes'); },
    taza() { Escena.anim.taza = performance.now(); Sonido.tono(2900, 0, .06, .02, 'sine', 2700); voz('taza'); },
    joystick() {
      Escena.anim.joystick = performance.now(); Escena.anim.joyDir = -(Escena.anim.joyDir || 1);
      Sonido.tono(660, 0, .05, .04, 'square'); Sonido.tono(990, .05, .05, .03, 'square');
      const ahora = performance.now(); joy = joy.filter(t => ahora - t < 3000).concat(ahora);
      if (joy.length === 1 || joy.length === 6) voz('joystick');
    },
    teclado() { Escena.anim.teclado = performance.now(); for (let i = 0; i < 4; i++) Sonido.tono(1500 + Math.random() * 400, i * .07, .012, .03, 'square'); voz('teclado'); },
    raton() { Sonido.tono(2400, 0, .01, .04, 'square'); Sonido.tono(2400, .09, .01, .04, 'square'); voz('raton'); },
    monitor() {
      Ambiente.golpear(); Sonido.tono(95, 0, .09, .35, 'sine', 45); Sonido.tono(240, 0, .025, .06, 'square', 140);
      if (!Monitor.encendido) { voz('pantallaApagada'); return; }
      const ahora = performance.now(); golpes = golpes.filter(t => ahora - t < 2500).concat(ahora);
      if (golpes.length === 3) voz('golpe3');
      if (golpes.length >= 5) {
        golpes = []; Monitor.degauss = Math.max(Monitor.degauss, .5);
        if (A().sesion) Ambiente.subliminal(); else voz('golpe5');
      }
    },
    nota() { nota = { cara: 0 }; Sonido.tono(3000, 0, .03, .02, 'sine', 1800); },
  };
  function tocar(id) { if (TOCAR[id]) { Sonido.despertar(); TOCAR[id](); } }

  /* --- Agarrar y mover lo que hay en la mesa (solo de lado a lado: la mesa no es más ancha) --- */
  const AGARRABLES = ['planta', 'disquetes', 'taza', 'joystick'];
  function agarrar(id, x) {
    if (!AGARRABLES.includes(id)) return false;
    agarre = { id, x0: x, d0: Escena.sitio[id] || 0, movido: false };
    Escena.agarrado = id;
    return true;
  }
  function arrastrar(x) {
    if (!agarre) return;
    const d = x - agarre.x0;
    if (!agarre.movido && Math.abs(d) < 3) return;
    if (!agarre.movido) { agarre.movido = true; Sonido.tono(140, 0, .05, .04, 'triangle', 110); }
    Escena.sitio[agarre.id] = Math.round(agarre.d0 + d);
  }
  function soltar() {
    if (!agarre) return;
    const { id, movido } = agarre;
    agarre = null; Escena.agarrado = null;
    if (!movido) { tocar(id); return; }
    Sonido.tono(110, 0, .07, .06, 'triangle', 70);
    Escena.guardarSitio();
    if (Math.random() < .75) decir(Voz.mover(id));
  }

  /* --- La nota de Marcos, de cerca --- */
  const TECLAS = [['Enter', 'abrir'], ['F2', 'cambiar nombre'], ['Supr', 'a la papelera'], ['Retroceso', 'subir carpeta'], ['Flechas', 'elegir, historial'],
    ['Esc', 'cerrar menús'], ['Clic dcho.', 'más opciones'], ['Doble clic', 'en el título:'], ['', 'maximizar']];
  const DETRAS = [
    'No lo apagues a las 02:11.\nAunque te lo pida.',
    'La luz de enfrente lleva encendida desde 2007.\nAhí no vive nadie.',
    'Si el reloj de la pared se para, no lo arregles.\nEs su hora.',
    'Si ves a alguien en la ventana, no le mires mucho rato.\nBaja la persiana.',
    'Ada jugaba con la persiana bajada.\nDecía que así la ventana no miraba.',
    'Cuando acabes, deja la luz encendida.\nPor si vuelve.',
  ];
  const NW = 172, NH = 204;
  function dibujarNota(k) {
    const x0 = Math.round((capa.width - NW * k) / 2), y0 = Math.round((capa.height - NH * k) / 2);
    g.fillStyle = 'rgba(0,0,0,.62)'; g.fillRect(0, 0, capa.width, capa.height);
    const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x0 + x * k, y0 + y * k, w * k, h * k); };
    const tx = (s, x, y, c = '#3c3020', o) => Fuente.texto(g, s, x0 + x * k, y0 + y * k, c, { escala: k, ...o });
    r(4, 5, NW, NH, 'rgba(0,0,0,.4)'); r(0, 0, NW, NH, '#f2e078'); r(0, 0, NW, 6, '#e4d060');
    for (let y = 22; y < NH - 6; y += 12) r(6, y + 9, NW - 12, 1, '#e4cf68');
    r(NW / 2 - 4, -2, 8, 6, '#c03028');
    if (nota.cara === 0) {
      tx('TECLAS', 10, 10, '#3c3020', { negrita: true }); tx('(las que uso yo)', 62, 10, '#7c6c38');
      TECLAS.forEach(([a, b], i) => { tx(a, 10, 26 + i * 12, '#3c3020', { negrita: true }); tx(b, 72, 26 + i * 12); });
      tx('Si la imagen tiembla: Degauss.', 10, 26 + 9 * 12 + 6);
      tx('Si sigue: un golpe, flojo.', 10, 26 + 10 * 12 + 6);
      tx('M.', NW - 22, NH - 20, '#3c3020', { negrita: true });
    } else {
      r(0, 0, NW, NH, '#ead670');
      const l = Fuente.lineas(DETRAS[Math.min(DETRAS.length - 1, cap())], NW - 24);
      l.forEach((s, i) => tx(s.s, 12, 40 + i * 14, '#2c2418'));
      tx('M.', NW - 22, NH - 20, '#2c2418', { negrita: true });
    }
    const ayuda = 'Clic: dar la vuelta    Esc: dejarla';
    const ka = Math.max(1, Math.round(k / 2));
    Fuente.texto(g, ayuda, Math.round((capa.width - Fuente.ancho(ayuda) * ka) / 2), y0 + (NH + 10) * k, '#d0d0c8', { escala: ka });
    return { x0, y0, w: NW * k, h: NH * k };
  }
  let zonaNota = null;
  capa.addEventListener('pointerdown', e => {
    if (!nota) return;
    const d = devicePixelRatio > 1 ? Math.min(2, devicePixelRatio) : 1, x = e.clientX * d, y = e.clientY * d, z = zonaNota;
    if (z && x >= z.x0 && y >= z.y0 && x < z.x0 + z.w && y < z.y0 + z.h) { nota.cara ^= 1; Sonido.tono(1400, 0, .04, .02, 'sine', 700); }
    else cerrarNota();
  });
  capa.addEventListener('contextmenu', e => e.preventDefault());
  function cerrarNota() { nota = null; document.getElementById('vista').focus(); }

  function medir() {
    const d = Math.min(2, devicePixelRatio || 1);
    capa.width = Math.round(innerWidth * d); capa.height = Math.round(innerHeight * d); limpio = false;
  }

  /* --- Cada cuadro: subtítulos y nota --- */
  function cuadro(dt, L) {
    sub.t += dt;
    const hay = nota || (sub.texto && sub.t < sub.dura);
    capa.style.pointerEvents = nota ? 'auto' : 'none';
    if (!hay) { if (!limpio) { g.clearRect(0, 0, capa.width, capa.height); limpio = true; } return; }
    limpio = false;
    g.clearRect(0, 0, capa.width, capa.height);
    g.imageSmoothingEnabled = false;
    const d = capa.width / innerWidth, k = Math.max(1, Math.round(L.P * d));
    if (nota) {
      const kn = Math.max(1, Math.floor(Math.min(capa.height * .82 / NH, capa.width * .9 / NW)));
      zonaNota = dibujarNota(kn); zonaNota.x0 /= 1; return;
    }
    // subtítulo: se escribe letra a letra, como un rótulo de cinta
    const n = Math.min(sub.texto.length, Math.floor(sub.t * 45)), s = sub.texto.slice(0, n);
    const lin = Fuente.lineas(sub.texto, Math.floor(capa.width * .7 / k)), a = Math.min(1, (sub.dura - sub.t) * 2);
    let quedan = n;
    const alto = lin.length * 11 * k + 8 * k, y0 = capa.height - alto - Math.round(capa.height * .035);
    g.globalAlpha = a;
    lin.forEach((l, i) => {
      const parte = l.s.slice(0, Math.max(0, quedan)); quedan -= l.s.length;
      const w = Fuente.ancho(l.s) * k, x = Math.round((capa.width - w) / 2), y = y0 + 4 * k + i * 11 * k;
      g.fillStyle = 'rgba(0,0,0,.78)'; g.fillRect(x - 5 * k, y - 2 * k, w + 10 * k, 11 * k);
      Fuente.texto(g, parte, x, y, '#f4f0e0', { escala: k });
    });
    g.globalAlpha = 1;
    if (s.length && n < sub.texto.length && Math.floor(sub.t * 45) !== Math.floor((sub.t - dt) * 45) && n % 3 === 0) Sonido.tono(2200, 0, .008, .008, 'square');
  }

  // Un fotograma que no debería estar: se pinta encima del escritorio
  function sobrePantalla(ctx, VW, VH) {
    const s = A().subliminal;
    if (!s) return;
    ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, VW, VH);
    const k = Math.max(2, Math.floor(VW / 160)), w = Fuente.ancho(s.texto, true) * k;
    Fuente.texto(ctx, s.texto, Math.round((VW - w) / 2), Math.round(VH / 2 - 4 * k), '#e8e8e8', { negrita: true, escala: k });
  }

  return {
    tocar, decir, medir, cuadro, sobrePantalla, agarrar, arrastrar, soltar,
    get arrastrando() { return !!agarre; },
    get hablando() { return !!sub.texto && sub.t < sub.dura; },
    get notaAbierta() { return !!nota; },
    tecla(e) { if (!nota) return false; if (['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); if (e.key === 'Escape') cerrarNota(); else nota.cara ^= 1; } return true; },
  };
})();
