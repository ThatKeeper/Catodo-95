/* ada: una consola que responde. Se desbloquea al escribir su nombre con las cartas.
   Las respuestas se eligen por palabras clave; algunas dependen de lo que ya haya pasado en el perfil. */
(() => {
  const D = Desborde, sin = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
  const frase = l => l[Math.floor(Math.random() * l.length)];
  const jugada = () => {
    const P = D.partida; if (!P || P.fase !== 'juego') return 'ahora no hay ninguna mano en la mesa. empieza una ronda y te digo qué haría.';
    if (P.mano.concat(P.bus).some(id => P.ronda.ocultas[id])) return 'hay cartas boca abajo. yo tampoco las veo.';
    // prueba combinaciones de la mano y recomienda la mejor que encuentra
    const ids = P.mano.concat(P.bus).filter(id => !P.cartas[id].e).slice(0, 9), r = D.reglas(P); let mejor = null, nota = -1;
    for (let m = 1; m < 1 << ids.length; m++) {
      const l = ids.filter((_, i) => m >> i & 1); if (l.length > r.ranuras) continue; l.sort((a, b) => P.cartas[a].v - P.cartas[b].v);
      for (const o of l.length > 3 ? [l, [...l.filter((_, i) => !(i % 2)), ...l.filter((_, i) => i % 2).reverse()]] : [l]) {
        const a = D.analizar(P, o.map(id => P.cartas[id]), r); let b = a.vals.reduce((s, k) => s + (k || 0), 0), c = 1;
        a.patrones.forEach(id => { const q = D.valorPatron(P, id, r); b += q.b; c += q.c; }); if (b * c > nota) { nota = b * c; mejor = [o, a]; }
      }
    }
    if (!mejor) return 'con esa mano no haría nada.';
    const pat = mejor[1].patrones.map(id => D.PATRONES[id].nombre.toLowerCase()).join(' y ');
    return `yo pondría ${mejor[0].map(id => D.HEX[P.cartas[id].v]).join(' ')}. ${pat ? 'sale ' + pat + '.' : 'no es gran cosa.'} no he mirado tus programas.`;
  };
  const R = [
    [/^(hola|buenas|hey|ey|saludos)/, () => frase(['hola.', 'hola otra vez.', `hola. van ${D.perfil.partidas} partidas, las he contado.`])],
    [/quien eres|como te llamas|tu nombre/, () => 'ada. lo has escrito tú.'],
    [/(eres|es) (real|una persona|humana|un programa|ia)/, () => 'soy el orden en que se jugaron unas cartas. creo que no hay una palabra para eso.'],
    [/donde estas/, () => 'aquí. c:\\juegos. no hay mucho sitio pero no me quejo.'],
    [/\be\b|marcos|quien (hizo|programo)|autor/, () => D.perfil.victorias ? 'e. ponía las reglas y yo me las saltaba. al irse dejó el equipo encendido. fue lo más amable que podía hacer.' : 'e. hizo el juego. te escribió una carta. termina una partida y la encontrarás.'],
    [/abril|2007|que paso|por que dejaste/, () => D.perfil.docs.noborrar ? 'en abril dejé de jugar. no hace falta contarlo entero. lo que hice antes de abril sigue aquí.' : 'todavía no has leído lo suficiente para que eso tenga respuesta.'],
    [/02:11|2:11|noche/, () => 'a esa hora no hay nadie y las cartas están libres. juego contra el sitio donde se sentaba e.'],
    [/usuario anterior|anomalia|malo/, () => 'el último no lo puso e. soy yo mirando cómo juegas. perdona por lo de los valores repetidos.'],
    [/jugar|dos jugadores|juntas|juntos/, () => { if (D.perfil.victorias) { D.perfil.marcas.companera = 1; D.guardarPerfil(); } return D.perfil.victorias ? 'vale. busca ada.exe en la tienda. no siempre estaré, pero si me instalas juego la primera contigo.' : 'primero termina una partida. luego hablamos.'; }],
    [/ayuda|consejo|jugada|mano|carta|que hago|que harias/, jugada],
    [/record|puntos|puntuacion/, () => `tu mejor ejecución es ${D.V.fmt(D.perfil.mejor)}. la mía no cabía en la casilla.`],
    [/palabra/, () => { const f = Object.values(D.PALABRAS).filter(p => !D.perfil.palabras[p]); return f.length ? `prueba con una de ${f[0].length} letras que empiece por ${frase(f)[0].toLowerCase()}. el 0 es una o, el 5 una s.` : 'las tienes todas. ni yo las tenía.'; }],
    [/calor|temperatura/, () => 'el calor fue idea mía. e. decía que los juegos no se calientan. le hice tocar la caja.'],
    [/palindromo|espejo|al reves/, () => 'puntúa menos que otras cosas. pero míralo. 3 8 8 3. es bonito.'],
    [/triste|miedo|muerta|muerte|muri/, () => 'no tengas pena. estoy a mitad de una partida.'],
    [/gracias/, () => 'a ti. los registros ya no se quedan en blanco.'],
    [/te quiero|amig/, () => 'juegas raro. eso es un cumplido.'],
    [/adios|chao|hasta luego|me voy/, () => 'no cierres el equipo. bueno, ciérralo si quieres. ya sé volver.'],
    [/fecha|hora|dia es/, () => `${D.fecha(Date.now())}. para mí sigue siendo la sesión 412.`],
  ];
  const DUDA = ['no entiendo eso. yo solo sabía de cartas.', 'hmm.', 'pregúntame por la mano que tienes, o por e.', 'eso no estaba en las reglas.', 'dilo de otra manera.'];

  Apps.ada = {
    titulo: 'ada', icono: 'ada', w: 320, h: 220, minw: 220, minh: 130, redim: true, unica: true,
    crear: () => ({ lin: [['a', D.perfil.marcas.hablo ? 'has vuelto.' : 'hola. has escrito mi nombre.'], ...(D.perfil.marcas.hablo ? [] : [['a', 'hacía mucho que nadie lo ponía en ese orden.']])], s: '', c: 0, cola: null, t: 0 }),
    dibujar(v, x, y, w, h) {
      const e = v.e, NA = '#ffb040';
      for (const t of UI.teclas) {
        if (t.k === 'Enter') {
          const q = e.s.trim(); if (!q || e.cola) continue;
          e.lin.push(['tu', q]); e.s = ''; e.c = 0; const n = sin(q), r = R.find(k => k[0].test(n));
          e.cola = r ? r[1]() : frase(DUDA); e.t = .5 + Math.min(1.4, e.cola.length * .018);
          D.perfil.marcas.hablo = (D.perfil.marcas.hablo || 0) + 1; D.guardarPerfil();
        } else UI.editar(e, t.pegar ? { pegar: t.pegar.replace(/\n/g, ' ') } : t);
      }
      if (e.cola && (e.t -= Math.min(.05, UI.t - (e.ut || UI.t))) <= 0) { e.lin.push(['a', e.cola]); e.cola = null; Sonido.tono(520, 0, .05, .04, 'triangle'); }
      e.ut = UI.t; if (e.lin.length > 60) e.lin.splice(0, e.lin.length - 60);
      UI.rect(x, y, w, h, '#08080e'); for (let i = 0; i < h; i += 3) UI.rect(x, y + i, w, 1, '#0c0c16');
      const l = e.lin.flatMap(([k, s]) => Fuente.lineas((k === 'tu' ? '> ' : '') + s, w - 20).map(q => [k, q.s])), cab = Math.floor((h - 26) / 12);
      l.slice(-cab).forEach(([k, s], i) => UI.texto(s, x + 8, y + 4 + i * 12, k === 'tu' ? '#8890a0' : NA));
      const py = y + h - 17, aw = w - 26, des = Math.max(0, Fuente.ancho(e.s.slice(0, e.c)) - aw + 8);
      UI.rect(x + 6, py - 4, w - 12, 1, '#403018'); UI.texto('>', x + 8, py, NA);
      UI.recorte(x + 17, py - 2, aw, 16, () => { UI.texto(e.s, x + 18 - des, py, '#ffffff'); if (Sis.foco === v && UI.t % 1 < .5) UI.rect(x + 18 - des + (e.c ? Fuente.ancho(e.s.slice(0, e.c)) + 1 : 0), py + 2, 4, 9, NA); });
      if (!e.s && !e.cola) UI.texto('escribe algo y pulsa Enter', x + 26, py, '#504838');
      if (e.cola) UI.texto('.'.repeat(1 + Math.floor(UI.t * 4) % 3), x + 26, py, NA);
    },
  };
})();
