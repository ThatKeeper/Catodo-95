/* El cuaderno de la mesa: el centro de «Enfrente». Lo escribe el personaje, con su letra.
   Páginas: Lo que sé (un resumen que cambia con la historia), Pistas (lo descubierto, con la noche y la fecha,
   y las dudas cuando algo lleva noches sin resolverse), Apuntes (morse, números, la tabla) y Mis notas (libres).
   Se abre de cerca como la nota de Marcos y se puede copiar al ordenador del jugador como .txt. */
const Cuaderno = (() => {
  const M = () => Casa.datos.marcas;
  const PAGINAS = [['sabe', 'Lo que sé'], ['pistas', 'Pistas'], ['apuntes', 'Apuntes'], ['notas', 'Mis notas']];
  let pagina = 'sabe', scroll = 0, cursor = 0;

  const BASE = [
    'El equipo se enciende solo a las 02:11. Marcos dijo que no lo apagara. Cada noche busca un archivo de E. y yo lo saco en el disquete antes de que amanezca.',
    'E. hizo un juego para su hija, Ada. Ada dejó de jugar en abril de 2007. El programa no.',
    'La sesión 412 sigue abierta. Cada noche el programa monta el disco como la última vez que ella jugó. Marcos se quedó el equipo cuando E. se mudó.',
    'No es ella. Es la forma en que jugaba. Pero se parece mucho.',
    'Ya he sacado todo lo que buscaba. Sigo viniendo.',
  ];
  const SI = [
    ['ventana2007', 'Antes de 2007 enfrente no había luz. Desde entonces, siempre.'],
    ['marcosReflejo', 'Marcos grabó la cinta 02. Conocía a E. mejor de lo que dice.'],
    ['morse412', 'La luz de enfrente habla en morse.'],
    ['tablaMorse', 'E. sabía morse.'],
    ['camara', 'En la cámara de la calle se ve que la luz es del piso de enfrente. Nadie entra ni sale.'],
    ['muda', 'Alguien llama a las 02:11 y no habla.'],
    ['cinta4', 'Alguien grabó esta casa desde la calle. Desde enfrente.'],
    ['sms', 'Un número oculto me escribe. Sabe cosas de la casa que solo sabría alguien que vivió aquí.'],
    ['huellas', 'Alguien pequeño ha tocado la pantalla. Por dentro o por fuera, no lo sé.'],
    ['teclasAda', 'El teclado escribe su nombre cuando nadie lo toca. Si contesto, pide otra partida.'],
  ];
  function loQueSe() {
    const l = [BASE[Voz.tramo()]];
    for (const [id, s] of SI) if (Pistas.tiene(id)) l.push(s);
    if (Pistas.tiene('enfrente')) l.push('E. vive enfrente. Desde 2007. Cada noche miraba cómo se encendía. No pudo apagarlo ni quedárselo cerca. Ya puede dormir.');
    else if (Pistas.tiene('cinta4') && (Pistas.tiene('muda') || Pistas.tiene('respuesta'))) l.push('Creo que sé quién vive enfrente.');
    if (Pistas.tiene('cinta5')) l.push('Al final de la última cinta salgo yo. Con la fecha de hoy.');
    return l.join('\n\n');
  }
  function pistas() {
    const fecha = t => new Date(t).toLocaleDateString('es');
    const l = Pistas.apuntadas().map(p => `Noche ${p.noche + 1}, ${fecha(p.t)}\n${p.texto}`);
    const d = Pistas.dudas();
    if (d.length) l.push('---\nCosas que no entiendo todavía:\n' + d.map(s => '- ' + s).join('\n'));
    return l.length ? l.join('\n\n') : 'Todavía nada. Cada cosa rara que encuentre, la apunto aquí.';
  }
  function apuntes() {
    const l = [];
    const visto = M().morseVisto || [], tabla = Pistas.tiene('tablaMorse');
    if (visto.length) l.push('La luz de enfrente:\n' + visto.map(t => `${Morse.aMorse(t)}${tabla ? '   = ' + t : '   = ?'}`).join('\n'));
    if ((M().morseEnviado || []).length) l.push('Lo que he mandado con la bombilla:\n' + M().morseEnviado.join('\n'));
    const nums = [['numeroMarcos', `Marcos: ${Telefono.NUM.marcos}`], ['colegio', `Colegio: ${Telefono.NUM.colegio}`], ['numeroEnfrente', `¿Enfrente?: ${Telefono.NUM.enfrente}`]].filter(([id]) => Pistas.tiene(id)).map(x => x[1]);
    if (nums.length) l.push('Teléfonos:\n' + nums.join('\n'));
    if (tabla) l.push('Morse (copiado de E.):\n' + Object.entries(Morse.CODIGO).map(([k, v]) => `${k} ${v}`).reduce((a, s, i) => a + s.padEnd(9) + (i % 4 === 3 ? '\n' : ''), ''));
    if (Morse.escuchando()) l.push('Para contestar con la bombilla: encendida poco, punto. Encendida más, raya. Esperar entre letras.');
    return l.length ? l.join('\n\n') : 'Aquí apunto números, códigos y cosas que no quiero olvidar.';
  }
  const texto = p => p === 'sabe' ? loQueSe() : p === 'pistas' ? pistas() : p === 'apuntes' ? apuntes() : (M().notas || '');
  // todo el cuaderno, para llevárselo
  const completo = () => PAGINAS.map(([k, s]) => `== ${s} ==\n\n${texto(k) || '(vacío)'}`).join('\n\n\n') + '\n';

  /* --- De cerca --- */
  const W = 236, H = 206;
  const cerca = {
    zonas: [],
    dibujar(g, cw, ch) {
      const k = Math.max(1, Math.floor(Math.min(ch * .86 / (H + 20), cw * .9 / (W + 30)))), x0 = Math.round((cw - W * k) / 2), y0 = Math.round((ch - (H + 20) * k) / 2);
      const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x0 + x * k, y0 + y * k, w * k, h * k); };
      const tx = (s, x, y, c = '#2c3048', o) => Fuente.texto(g, s, x0 + x * k, y0 + y * k, c, { escala: k, ...o });
      this.zonas = []; this.k = k; this.x0 = x0; this.y0 = y0;
      const zona = (id, x, y, w, h) => this.zonas.push({ id, x, y, w, h });
      g.fillStyle = 'rgba(0,0,0,.62)'; g.fillRect(0, 0, cw, ch);
      // tapa, hojas con rayas y la espiral
      r(4, 6, W, H, 'rgba(0,0,0,.4)'); r(-4, -3, W + 8, H + 6, '#5c3c24');
      r(0, 0, W, H, '#f4f0e2');
      for (let y = 26; y < H - 4; y += 11) r(14, y + 9, W - 20, 1, '#c8d4e8');
      r(22, 0, 1, H, '#e8a8a0');
      for (let y = 6; y < H; y += 9) { r(-6, y, 10, 3, '#8c8c94'); r(-6, y, 10, 1, '#d0d0d8'); }
      // pestañas
      let px = 28;
      PAGINAS.forEach(([id, s]) => {
        const w = Fuente.ancho(s, true) + 10, on = pagina === id;
        r(px, -12, w, 13, on ? '#f4f0e2' : '#d8ccb0'); tx(s, px + 5, -9, on ? '#2c3048' : '#6c6048', { negrita: on });
        zona('p' + id, px, -12, w, 13); px += w + 3;
      });
      // texto de la página, con scroll
      const t = pagina === 'notas' ? (M().notas || '') : texto(pagina), lin = Fuente.lineas(t, W - 40), visibles = Math.floor((H - 34) / 11);
      scroll = Math.max(0, Math.min(scroll, Math.max(0, lin.length - visibles)));
      lin.slice(scroll, scroll + visibles).forEach((l, i) => tx(l.s, 28, 26 + i * 11, l.s.startsWith('Noche ') ? '#a04030' : '#2c3048'));
      if (pagina === 'notas') {
        // cursor de escritura al final
        const ult = lin.length ? lin[lin.length - 1] : { s: '' }, fila = Math.max(0, lin.length - 1 - scroll);
        if (Math.floor(performance.now() / 500) % 2 && fila < visibles) r(28 + Fuente.ancho(ult.s) + 1, 26 + fila * 11, 1, 8, '#2c3048');
        if (!t) tx('Escribe aquí lo que quieras recordar.', 28, 26, '#a0a4b8');
      }
      if (lin.length > visibles) tx(`${scroll + 1}-${Math.min(lin.length, scroll + visibles)} de ${lin.length}  (rueda)`, W - 110, H - 12, '#a0a4b8');
      // copiar al ordenador de verdad
      const ew = Fuente.ancho('Copiar a mi ordenador') + 8; r(W - ew, H + 6, ew, 14, '#d8ccb0'); tx('Copiar a mi ordenador', W - ew + 4, H + 9, '#3c3020'); zona('exportar', W - ew, H + 6, ew, 14);
      const ayuda = 'Clic en las pestañas    Rueda: pasar hoja    Esc: dejarlo';
      const ka = Math.max(1, Math.round(k / 2));
      Fuente.texto(g, ayuda, Math.round((cw - Fuente.ancho(ayuda) * ka) / 2), y0 + (H + 24) * k, '#d0d0c8', { escala: ka });
    },
    click(px, py) {
      const x = (px - this.x0) / this.k, y = (py - this.y0) / this.k;
      const z = this.zonas.find(z => x >= z.x && y >= z.y && x < z.x + z.w && y < z.y + z.h);
      if (z?.id[0] === 'p') { pagina = z.id.slice(1); scroll = 0; Sonido.tono(1800, 0, .05, .015, 'sine', 900); }
      else if (z?.id === 'exportar') Exportar.cuaderno();
      return !!z || (x >= -8 && y >= -14 && x < W + 8 && y < H + 22);
    },
    rueda(d) { scroll += Math.sign(d); },
    tecla(e) {
      if (pagina !== 'notas') { if (e.key === 'ArrowDown') scroll++; else if (e.key === 'ArrowUp') scroll--; else return false; return true; }
      let n = M().notas || '';
      if (e.key === 'Backspace') n = n.slice(0, -1);
      else if (e.key === 'Enter') n += '\n';
      else if (e.key.length === 1) n += e.key;
      else return false;
      M().notas = n.slice(0, 4000); Casa.guardar(); scroll = 9999;
      return true;
    },
  };
  return { cerca, completo, abrir(p) { if (p) pagina = p; scroll = 0; }, get escribiendo() { return pagina === 'notas'; } };
})();
