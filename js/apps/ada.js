/* ada: una consola que responde. Se desbloquea al escribir su nombre con las cartas de Desborde,
   después de rescatar el último fragmento de la primera época.
   Las respuestas se eligen por palabras clave; algunas dependen de lo que ya haya pasado en la casa. */
(() => {
  const sin = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const frase = l => l[Math.floor(Math.random() * l.length)];
  const C = () => Casa.datos;
  const R = [
    [/^(hola|buenas|hey|ey|saludos)/, () => frase(['hola.', 'hola otra vez.', `hola. van ${C().noches} noches, las he contado.`])],
    [/quien eres|como te llamas|tu nombre/, () => 'ada. lo has escrito tú.'],
    [/(eres|es) (real|una persona|humana|un programa|ia)/, () => 'soy el orden en que se jugaron unas cartas. creo que no hay una palabra para eso.'],
    [/donde estas/, () => 'aquí. c:\\juegos. no hay mucho sitio pero no me quejo.'],
    [/marcos|vendedor|anuncio|segunda mano/, () => C().fragmentos.marcos === 'completo' ? 'marcos cumplió: no lo apagó y no hizo preguntas. tú tampoco, hasta ahora.' : 'marcos era amigo de e. busca lo que le contestó.'],
    [/\be\b|quien (hizo|programo)|autor/, () => 'e. ponía las reglas y yo me las saltaba. al irse dejó el equipo encendido. fue lo más amable que podía hacer.'],
    [/abril|2007|que paso|por que dejaste/, () => 'en abril dejé de jugar. no hace falta contarlo entero. lo que hice antes de abril sigue aquí.'],
    [/02:11|2:11|noche|sesion|412/, () => 'a esa hora no hay nadie y las cartas están libres. la sesión 412 es lo que queda abierto cuando nadie cierra.'],
    [/anomalia|malo|svch0st|mstask|eco|hambre/, () => 'los malos son los errores. eso lo dije yo. no todos son malos: el que se come cosas también se come el daño.'],
    [/jugar|dos jugadores|juntas|juntos/, () => 'ya juegas conmigo. cada noche, a las 02:11.'],
    [/ayuda|consejo|que hago|que harias/, () => frase(['mira la firma antes de mover nada. las copias mienten.', 'la consola gasta menos que el explorador. e. nunca la usaba.', 'si algo vuelve después de cerrarlo, busca de dónde sale.', 'el disquete es pequeño. elige.'])],
    [/record|puntos|puntuacion|desborde/, () => `tu mejor partida de desborde es ${C().marcas.desborde || 0}. la mía no cabía en la casilla.`],
    [/palabra/, () => { const f = Apps.desborde.PALABRAS.filter(p => !C().palabras[p]); return f.length ? `prueba con una de ${f[0].length} letras que empiece por ${frase(f)[0].toLowerCase()}. el 0 es una o, el 5 una s.` : 'las tienes todas. ni yo las tenía.'; }],
    [/calor|temperatura|ventilador/, () => 'el calor fue idea mía. e. decía que los juegos no se calientan. le hice tocar la caja.'],
    [/palindromo|espejo|al reves/, () => 'puntúa más que otras cosas. y además míralo. 3 8 8 3. es bonito.'],
    [/triste|miedo|muerta|muerte|muri/, () => 'no tengas pena. estoy a mitad de una partida.'],
    [/gracias/, () => 'a ti. los registros ya no se quedan en blanco.'],
    [/te quiero|amig/, () => 'juegas raro. eso es un cumplido.'],
    [/adios|chao|hasta luego|me voy/, () => 'no cierres el equipo. bueno, ciérralo si quieres. ya sé volver.'],
    [/recuerdo|arbol|foto/, () => C().tiene.recuerdo ? 'esa tarde perdí. fue la única.' : 'hay una foto en algún sitio. no sé si la encontrarás entera.'],
    [/fecha|hora|dia es/, () => `${new Date().toLocaleDateString('es')}. para mí sigue siendo la sesión 412.`],
  ];
  const DUDA = ['no entiendo eso. yo solo sabía de cartas.', 'hmm.', 'pregúntame por la mano que tienes, o por e.', 'eso no estaba en las reglas.', 'dilo de otra manera.'];

  Apps.ada = {
    titulo: 'ada', icono: 'ada', w: 320, h: 220, minw: 220, minh: 130, redim: true, unica: true,
    crear: () => ({ lin: [['a', C().marcas.hablo ? 'has vuelto.' : 'hola. has escrito mi nombre.'], ...(C().marcas.hablo ? [] : [['a', 'hacía mucho que nadie lo ponía en ese orden.']])], s: '', c: 0, cola: null, t: 0 }),
    dibujar(v, x, y, w, h) {
      const e = v.e, NA = '#ffb040';
      for (const t of UI.teclas) {
        if (t.k === 'Enter') {
          const q = e.s.trim(); if (!q || e.cola) continue;
          e.lin.push(['tu', q]); e.s = ''; e.c = 0; const n = sin(q), r = R.find(k => k[0].test(n));
          e.cola = r ? r[1]() : frase(DUDA); e.t = .5 + Math.min(1.4, e.cola.length * .018);
          C().marcas.hablo = (C().marcas.hablo || 0) + 1; Casa.guardar();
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
