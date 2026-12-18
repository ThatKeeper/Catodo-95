/* Lo que se puede tocar fuera de la pantalla: la ventana, la bombilla, la nota de Marcos, el reloj,
   el calendario, lo que hay en la mesa y el propio monitor.
   Lo que se descubre se cuenta en subtítulos abajo, como en una cinta. La nota se puede leer de cerca.
   Se dibuja en un lienzo aparte (#capa) por encima de todo, sin filtro CRT. */
const Cuarto = (() => {
  const capa = document.getElementById('capa'), g = capa.getContext('2d');
  const sub = { texto: '', t: 0, dura: 0 };
  let nota = null, golpes = [], disquete = 0, joy = [], ventanaMirada = -1e9, limpio = true;
  const A = () => Ambiente.e;
  const cap = () => Casa.capitulo;
  const elegir = l => l[Math.floor(Math.random() * l.length)];

  function decir(texto, dura) { sub.texto = texto; sub.t = 0; sub.dura = dura || 2.4 + texto.length * .055; }

  /* --- Lo que se dice de cada cosa --- */
  const DISQUETES = [
    'Un disquete azul. En la etiqueta: «copias 2006».',
    'Un disquete rojo: «DESBORDE 1.0 · disco 1 de 1». La letra es de E.',
    'Un disquete negro sin etiqueta. Está templado, como si acabaran de sacarlo.',
    'Un disquete verde: «ADA · NO BORRAR». Alguien escribió debajo, más pequeño: «no es tuyo».',
  ];
  const TOCAR = {
    ventana() {
      if (Ambiente.mirarFuera()) { decir('Había alguien en la ventana de enfrente. Se ha apagado la luz.'); ventanaMirada = -1e9; return; }
      const e = A();
      if (e.persianaObj || performance.now() - ventanaMirada < 5000) {
        Ambiente.alternarPersiana(); Sonido.tono(320, 0, .25, .03, 'sawtooth', 180); ventanaMirada = -1e9;
        if (!e.persianaObj && e.sesion) decir('La luz de enfrente sigue encendida.');
        return;
      }
      ventanaMirada = performance.now();
      const n = e.sesion ? ['La ventana de enfrente tiene la luz encendida. Como siempre a esta hora.', 'La calle está vacía. La farola hace un ruido que no se oye desde aquí.', 'No pasa ni un coche. A esta hora nunca pasa ninguno.']
        : e.lluvia > .3 ? ['Llueve. Las gotas bajan torcidas por el cristal.', 'Llueve sobre los tejados de enfrente.']
        : e.noche ? ['Es de noche. Hay luz en algunas ventanas de enfrente.', 'La farola de la calle está encendida.']
        : e.min < 480 ? ['Está amaneciendo.'] : e.min > 1140 ? ['Se está haciendo de noche.'] : ['Fuera hace un día normal.', 'Los tejados de enfrente. Una antena torcida.'];
      decir(elegir(n) + (e.persianaObj ? '' : '  (otra vez: bajar la persiana)'));
    },
    bombilla() {
      Ambiente.alternarBombilla(); Sonido.tono(2600, 0, .015, .05, 'square'); Sonido.tono(900, .03, .02, .04, 'square');
      if (A().bombilla && A().sesion && Math.random() < .3) setTimeout(() => decir('La bombilla tarda en encenderse del todo.'), 300);
    },
    reloj() {
      const e = A();
      decir(e.sesion ? 'El reloj de pared marca las 02:11. La aguja de los segundos tiembla, pero no avanza.' : `El reloj de pared marca las ${Ambiente.hhmm(e.min)}.`);
    },
    calendario() { decir(cap() >= 2 ? 'Abril de 2007. Tachados hasta el 10. El 11, rodeado. Nadie pasó la hoja.' : 'Un calendario de abril de 2007. Alguien tachó los días hasta el 10 y rodeó el 11.'); },
    planta() {
      Escena.anim.planta = performance.now(); Sonido.tono(5200, 0, .05, .01, 'sine', 3000);
      const e = A();
      decir(e.sesion ? 'Las hojas están giradas hacia la pantalla. No hacia la ventana.' : e.noche ? 'La planta. Alguien la sigue regando.' : 'La planta busca la luz de la ventana.');
    },
    disquetes() {
      Escena.anim.disquete = performance.now(); Sonido.tono(180, 0, .04, .05, 'square', 120);
      decir(DISQUETES[disquete++ % DISQUETES.length]);
    },
    taza() {
      const e = A();
      decir(e.sesion ? 'El café está frío. No recuerdas habértelo servido.' : e.min > 390 && e.min < 640 ? 'Café recién hecho.' : 'Queda un poco de café. Está frío.');
    },
    joystick() {
      Escena.anim.joystick = performance.now(); Escena.anim.joyDir = -(Escena.anim.joyDir || 1);
      Sonido.tono(660, 0, .05, .04, 'square'); Sonido.tono(990, .05, .05, .03, 'square');
      const ahora = performance.now(); joy = joy.filter(t => ahora - t < 3000).concat(ahora);
      if (joy.length === 6) decir(A().sesion ? 'El botón rojo está gastado. Alguien lo pulsaba mucho más que tú.' : 'El botón rojo está gastado de tanto pulsarlo.');
    },
    monitor() {
      Ambiente.golpear(); Sonido.tono(95, 0, .09, .35, 'sine', 45); Sonido.tono(240, 0, .025, .06, 'square', 140);
      if (!Monitor.encendido) { decir('El plástico está caliente.'); return; }
      const ahora = performance.now(); golpes = golpes.filter(t => ahora - t < 2500).concat(ahora);
      if (golpes.length === 3) decir('Suena hueco. La imagen tarda en volver a su sitio.');
      if (golpes.length >= 5) {
        golpes = []; Monitor.degauss = Math.max(Monitor.degauss, .5);
        if (A().sesion) Ambiente.subliminal(); else decir('Mejor no. Es lo único que funciona en esta casa.');
      }
    },
    nota() { nota = { cara: 0 }; Sonido.tono(3000, 0, .03, .02, 'sine', 1800); },
  };
  function tocar(id) { if (TOCAR[id]) { Sonido.despertar(); TOCAR[id](); } }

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
    tocar, decir, medir, cuadro, sobrePantalla,
    get notaAbierta() { return !!nota; },
    tecla(e) { if (!nota) return false; if (['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); if (e.key === 'Escape') cerrarNota(); else nota.cara ^= 1; } return true; },
  };
})();
