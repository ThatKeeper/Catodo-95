/* El teléfono de la mesa (desde el capítulo 2): un fijo con contestador de cinta.
   Se abre de cerca como la nota: teclado, llamar, colgar y el contestador. Las voces son subtítulos con pitidos.
   Números que se pueden marcar: Marcos (cinta 02), el colegio (teléfonos.txt), la hora (093) y enfrente (cinta 04).
   De noche, una llamada cuesta 3 minutos. A las 02:11, enfrente contesta. */
const Telefono = (() => {
  const M = () => Casa.datos.marcas;
  const NUM = { marcos: '553211', colegio: '412903', hora: '093', enfrente: '211412' };
  let marcado = '', llamada = null, sonando = null, parpadeo = 0;
  const hay = () => Casa.capitulo >= 2 || !!M().telefono;

  /* --- Voces: [quien, texto]. Quien decide el tono de los pitidos --- */
  const TONO = { M: 420, E: 300, A: 820, X: 600, O: 700, '[': 0 };
  function pitidos(quien, texto) {
    const f = TONO[quien] ?? 500;
    if (!f) { Sonido.tono(90, 0, .3, .02, 'sawtooth', 60); return; }
    const n = Math.min(9, Math.max(2, Math.round(texto.length / 7)));
    for (let i = 0; i < n; i++) Sonido.tono(f * (.85 + Math.random() * .35), i * .11, .07, .035, 'square', f * (.8 + Math.random() * .3));
  }
  const NOMBRE = { M: 'Marcos', E: 'E.', A: 'ada', X: '', O: 'Operadora', '[': '' };
  // una conversación: cada línea se dice en subtítulos, una tras otra
  function hablar(lineas, alFinal) { llamada = { lineas, i: -1, t: 0, alFinal }; }
  function siguiente() {
    const c = llamada; c.i++; c.t = 0;
    if (c.i >= c.lineas.length) { llamada = null; Sonido.tono(480, 0, .25, .04, 'sine'); c.alFinal?.(); return; }
    const [q, s, extra] = c.lineas[c.i];
    if (q === 'tono') { c.dura = s; c.ring = extra; return; }
    Cuarto.decir((NOMBRE[q] ? NOMBRE[q] + ': ' : '') + s, c.dura = 1.4 + s.length * .055);
    pitidos(q, s); extra?.();
  }
  // tonos de llamada: n timbres antes de contestar (o nadie)
  const timbres = (n, enfrente) => Array.from({ length: n }, () => ['tono', 3.2, enfrente || true]);

  /* --- Mensajes del contestador: [id, cuándo llega, lo que dice] --- */
  const MENSAJES = [
    ['m1', () => Casa.capitulo >= 2, [['M', 'Soy Marcos. ¿Ya se ha encendido?'], ['M', 'No lo apagues. Ya te contaré.']]],
    ['m2', () => Casa.capitulo >= 4, [['M', 'Marcos otra vez. Si ves una luz enfrente, no te preocupes.'], ['M', 'Es... es de alguien que conozco.']]],
    ['m3', () => Casa.capitulo >= 5, [['X', 'Perdone, ¿es la casa de E.?'], ['X', 'Me dieron este número antes de que se mudara.'], ['X', 'Bueno, da igual. Perdone.']]],
    ['m4', () => Casa.capitulo >= 7 && Pistas.tiene('cinta2'), [['M', 'He visto que has encontrado las cintas.'], ['M', 'La segunda la grabé yo. Éramos amigos, ¿sabes?']]],
    ['aniv', () => Fechas.aniversario(), [['M', '¿Un año ya?'], ['M', 'Yo aguanté siete.']]],
    ['fin', () => Pistas.tiene('enfrente') && Casa.datos.noches > M().pistas.enfrente.noche, [['M', 'E. me ha llamado.'], ['M', 'Dice que ya puede dormir.'], ['M', 'Gracias.']]],
  ];
  const MUDA = [['[', '[mensaje sin voz]'], ['[', '[se oye, muy bajo, la música de Desborde]'], ['[', '[cuelgan]']];
  const cinta = () => M().contestador ||= [];
  // se llama al cargar y al empezar o acabar una noche
  function revisar() {
    if (!hay()) return;
    for (const [id, cuando] of MENSAJES) if (!cinta().some(m => m.id === id) && cuando()) cinta().push({ id, oido: false });
    // a las 02:11 de verdad, una vez por noche real, suena
    if (Fechas.las0211() && M().ring0211 !== Fechas.clave()) { M().ring0211 = Fechas.clave(); sonar('muda'); }
  }
  const pendientes = () => cinta().filter(m => !m.oido).length;
  function escucharContestador() {
    const l = cinta();
    if (!l.length) { Cuarto.decir('No hay mensajes.'); return; }
    const m = l.find(x => !x.oido) || l[l.length - 1];
    m.oido = true; Casa.guardar();
    Sonido.tono(1000, 0, .4, .04, 'sine');
    hablar(m.id === 'muda' ? MUDA : MENSAJES.find(x => x[0] === m.id)[2]);
  }

  /* --- Llamar --- */
  function llamar() {
    const n = marcado; marcado = '';
    if (!n || llamada) return;
    if (Juego.activa) Juego.accion(3);
    [...n].forEach((d, i) => { const f = 700 + (+d || 0) * 45; Sonido.tono(f, i * .12, .08, .04, 'sine'); Sonido.tono(f * 1.7, i * .12, .08, .03, 'sine'); });
    const N = Juego.noche, ahora = N && !N.cerrada ? Noche.reloj(N) : null;
    let l;
    if (n === NUM.marcos) {
      Pistas.descubrir('llamadaMarcos');
      l = [...timbres(2), ...(Pistas.tiene('enfrente') ? [['M', '¿Sí?'], ['M', '...Ya lo sé. Me ha llamado él.'], ['M', 'Gracias. De verdad.']]
        : Pistas.tiene('morseHola') || Pistas.tiene('camara') || Pistas.tiene('muda') ? [['M', '¿Sí? Ah, eres tú.'], ['M', '¿La luz de enfrente? No sé de qué me hablas.'], ['M', '...'], ['M', 'No la mires tanto. Por favor.']]
        : Pistas.tiene('marcosReflejo') ? [['M', '¿Sí?'], ['M', 'Me has visto en la cinta, ¿verdad?'], ['M', 'La grabé yo. Éramos amigos. Mucho.'], ['M', 'Él no ha vuelto a grabar nada desde entonces.']]
        : [['M', '¿Sí? ¿Quién es?'], ['M', 'Ah, el del equipo. ¿Ya se ha encendido solo?'], ['M', 'Bien. No lo apagues. Ya te contaré.']])];
    } else if (n === NUM.colegio) {
      l = Fechas.colegioAbierto() ? [...timbres(3), ['X', 'Colegio, ¿dígame?'], ['X', '¿Ada? ...Sí. Nos acordamos de ella.'], ['X', 'Dibujaba faros en todos los cuadernos.'], ['X', '¿Es usted de la familia?'], ['[', '[cuelgan]']]
        : [...timbres(2), ['O', 'Colegio. El horario de secretaría es de 9 a 13. Gracias.']];
    } else if (n === NUM.hora) {
      const d = new Date(), h = d.getHours(), m = d.getMinutes();
      l = [...timbres(1), ['O', ahora !== null ? 'Información horaria. Son las dos y once minutos.' : `Información horaria. Son las ${h} horas y ${m} minutos.`]];
      if (ahora !== null) l.push(['O', 'Son las dos y once minutos.'], ['O', 'Son las dos y once minutos.']);
    } else if (n === NUM.enfrente) {
      // a su hora, nada más empezar la sesión, descuelgan
      if (ahora !== null && ahora <= 2 * 60 + 16 && !Pistas.tiene('enfrente') && !Pistas.apagadaEnfrente())
        l = [...timbres(3, 'enfrente'), ['[', '[descuelgan]'], ['[', '[silencio]'], ['[', '[se oye respirar, muy cerca del teléfono]'], ['[', '[la luz de enfrente empieza a parpadear]', () => Morse.emitir('GRACIAS', true)], ['tono', 24], ['[', '[cuelgan]']];
      else l = [...timbres(6, Pistas.apagadaEnfrente() ? true : 'enfrente'), ['[', '[nadie contesta]']];
    } else l = [['O', 'El número marcado no existe.']];
    const fin = n === NUM.enfrente && l.some(x => x[1] === '[descuelgan]') ? () => { Pistas.descubrir('enfrente'); }
      : n === NUM.colegio && Fechas.colegioAbierto() ? () => Pistas.descubrir('colegio') : null;
    hablar(l, fin);
  }

  /* --- Llamadas que entran: suena hasta que lo coges o salta el contestador --- */
  function sonar(tipo) { if (!hay() || llamada) return; sonando = { tipo, t: 0 }; M().telefono = 1; }
  function contestar() {
    const s = sonando; sonando = null;
    if (s.tipo === 'muda') {
      Pistas.descubrir('muda');
      hablar([['[', '[silencio]'], ['[', '[de fondo, la música de Desborde]', () => [523, 659, 784, 659, 523, 392].forEach((f, i) => Sonido.tono(f, i * .25, .2, .015, 'square'))], ['[', '[cuelgan]']]);
    }
  }

  let revision = 0;
  function paso(dt) {
    parpadeo += dt;
    if ((revision -= dt) < 0) { revision = 20; revisar(); }
    const A = Ambiente.e;
    A.timbreEnfrente = 0;
    if (sonando) {
      sonando.t += dt;
      const fase = sonando.t % 4;
      if (fase < dt) { Sonido.tono(1300, 0, .9, .05, 'square', 1250); Sonido.tono(1600, .05, .85, .03, 'square', 1550); Cuarto.vibrar([300, 120, 300]); }
      if (sonando.t > 16) { cinta().push({ id: sonando.tipo, oido: false }); sonando = null; Casa.guardar(); }
    }
    if (llamada) {
      const c = llamada;
      if (c.i < 0) { c.t += dt; if (c.t > 1) siguiente(); return; }
      c.t += dt;
      const l = c.lineas[c.i];
      if (l && l[0] === 'tono') {
        const on = c.t < 1.3;
        if (c.ring && c.t - dt <= 0) Sonido.tono(425, 0, 1.3, .03, 'sine');
        // si llamas a enfrente, la luz de enfrente se enciende con cada timbre: el teléfono está allí
        if (c.ring === 'enfrente') A.timbreEnfrente = on ? 2 : 1;
      }
      if (c.t >= c.dura) siguiente();
    }
  }

  /* --- De cerca --- */
  const W = 150, H = 196;
  const TECLAS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
  const cerca = {
    zonas: [],
    dibujar(g, cw, ch) {
      const k = Math.max(1, Math.floor(Math.min(ch * .82 / (H + 44), cw * .8 / W))), x0 = Math.round((cw - W * k) / 2), y0 = Math.round((ch - (H + 44) * k) / 2);
      const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x0 + x * k, y0 + y * k, w * k, h * k); };
      const tx = (s, x, y, c, o) => Fuente.texto(g, s, x0 + x * k, y0 + y * k, c, { escala: k, ...o });
      this.zonas = []; this.k = k; this.x0 = x0; this.y0 = y0;
      const zona = (id, x, y, w, h) => this.zonas.push({ id, x, y, w, h });
      g.fillStyle = 'rgba(0,0,0,.62)'; g.fillRect(0, 0, cw, ch);
      // cuerpo y auricular
      r(4, 6, W, H, 'rgba(0,0,0,.4)'); r(0, 0, W, H, '#d8d0bc'); r(0, 0, W, 2, '#f4ecd8'); r(0, H - 3, W, 3, '#a89c84');
      r(8, 6, W - 16, 30, sonando ? (Math.floor(parpadeo * 12) % 2 ? '#c8bea8' : '#bcb29c') : '#c4baa4'); r(14, 12, W - 28, 18, '#a89e88'); r(14, 12, W - 28, 2, '#8c8470');
      // pantalla
      r(12, 44, W - 24, 20, '#3c4a34'); r(13, 45, W - 26, 18, '#9cb48c');
      const visor = llamada ? 'EN LLAMADA' : sonando ? 'LLAMADA ENTRANTE' : marcado ? marcado.replace(/(\d{3})(?=\d)/g, '$1 ') : 'MARQUE';
      tx(visor, 18, 50, '#1c2818');
      // teclado
      TECLAS.forEach((t, i) => {
        const x = 18 + (i % 3) * 40, y = 72 + Math.floor(i / 3) * 22;
        r(x, y + 1, 34, 18, '#8c8470'); r(x, y, 34, 17, '#f0e8d4'); tx(t, x + 14, y + 5, '#2c2820', { negrita: true });
        zona('t' + t, x, y, 34, 18);
      });
      // llamar, colgar y contestador
      r(14, 164, 56, 22, '#2c7c3c'); r(14, 164, 56, 2, '#5cbc6c'); tx('LLAMAR', 20, 171, '#ffffff', { negrita: true }); zona('llamar', 14, 164, 56, 22);
      r(80, 164, 56, 22, '#a42c24'); r(80, 164, 56, 2, '#dc5c4c'); tx('COLGAR', 86, 171, '#ffffff', { negrita: true }); zona('colgar', 80, 164, 56, 22);
      const n = pendientes(), led = n && Math.floor(parpadeo * 2) % 2;
      r(10, H + 6, W - 20, 22, '#bcb29c'); r(14, H + 10, 8, 8, led ? '#ff4030' : '#5c2020');
      tx(`CONTESTADOR (${n})`, 28, H + 11, '#2c2820'); zona('contestador', 10, H + 6, W - 20, 22);
      const ayuda = 'Teclas: números, Enter llama, Esc deja el teléfono';
      const ka = Math.max(1, Math.round(k / 2));
      Fuente.texto(g, ayuda, Math.round((cw - Fuente.ancho(ayuda) * ka) / 2), y0 + (H + 34) * k, '#d0d0c8', { escala: ka });
    },
    click(px, py) {
      const x = (px - this.x0) / this.k, y = (py - this.y0) / this.k;
      const z = this.zonas.find(z => x >= z.x && y >= z.y && x < z.x + z.w && y < z.y + z.h);
      if (!z) return x >= 0 && y >= 0 && x < W && y < H + 30;
      if (z.id[0] === 't') { if (marcado.length < 9) marcado += z.id.slice(1); Sonido.tono(900 + marcado.length * 40, 0, .06, .03, 'sine'); }
      if (z.id === 'llamar') { if (sonando) contestar(); else llamar(); }
      if (z.id === 'colgar') { marcado = ''; if (llamada) { llamada = null; Sonido.tono(480, 0, .25, .04, 'sine'); } if (sonando) { cinta().push({ id: sonando.tipo, oido: false }); sonando = null; } }
      if (z.id === 'contestador' && !llamada) escucharContestador();
      return true;
    },
    tecla(e) {
      if (/^[0-9*#]$/.test(e.key) && marcado.length < 9) { marcado += e.key; Sonido.tono(900, 0, .06, .03, 'sine'); }
      else if (e.key === 'Backspace') marcado = marcado.slice(0, -1);
      else if (e.key === 'Enter') { if (sonando) contestar(); else llamar(); }
      else return false;
      return true;
    },
  };

  return {
    paso, revisar, sonar, hay, cerca, NUM,
    get sonando() { return !!sonando; }, get pendientes() { return pendientes(); }, get hablando() { return !!llamada; },
    // tocar el teléfono en la mesa: si suena, se coge; si no, se mira de cerca
    tocar() { if (sonando) { contestar(); return false; } return true; },
  };
})();
