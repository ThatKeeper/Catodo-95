/* Ajustes del equipo. Se guardan en el navegador (localStorage), aparte para cada cuenta (js/entrada/cuentas.js). */
const Almacen = (() => {
  const cuenta = (() => { try { return localStorage.getItem('catodo.cuenta.activa'); } catch { return null; } })();
  const pre = cuenta ? 'catodo.u.' + cuenta + '.' : 'catodo.';
  return {
    cuenta,
    leer(k, def) { try { return JSON.parse(localStorage.getItem(pre + k)) ?? def; } catch { return def; } },
    guardar(k, v) { try { localStorage.setItem(pre + k, JSON.stringify(v)); } catch { /* sin espacio o modo privado */ } },
    // borra solo lo de esta cuenta: las demás cuentas del navegador siguen igual
    borrarTodo() { try { Object.keys(localStorage).filter(k => k.startsWith(pre) && (cuenta || !k.startsWith('catodo.u.') && !/^catodo\.cuenta/.test(k))).forEach(k => localStorage.removeItem(k)); } catch { } },
    // salir de casa: se guarda todo y se vuelve a la puerta
    salir() { try { localStorage.removeItem('catodo.cuenta.activa'); } catch { } location.href = 'index.html'; },
  };
})();

/* Qué es esto: un ordenador con ratón, una tableta o un móvil. Decide la disposición del cuarto, los controles
   táctiles (js/movil.js) y algo de historia que solo existe en un sitio o en el otro. */
const Dispositivo = (() => {
  const mm = q => typeof matchMedia !== 'undefined' && matchMedia(q).matches;
  const tactil = mm('(pointer: coarse)') && !mm('(pointer: fine)');
  const lado = typeof screen !== 'undefined' ? Math.min(screen.width, screen.height) : 800;
  return {
    tactil, movil: tactil && lado < 600, tableta: tactil && lado >= 600,
    get vertical() { return innerWidth / innerHeight < .8; },
  };
})();

/* Controles del filtro: todos van de 0 a 100. Brillo, contraste y color son neutros en 50. */
const CONTROLES_CRT = [
  ['curva', 'Curvatura', 'Cuánto se abomba el cristal'],
  ['lineas', 'Líneas', 'Líneas horizontales de barrido'],
  ['trama', 'Trama RGB', 'Rejilla de puntos rojos, verdes y azules'],
  ['resplandor', 'Resplandor', 'Halo alrededor de las zonas claras'],
  ['estela', 'Estela', 'Rastro que deja lo que se mueve'],
  ['desfase', 'Desfase', 'Separación de los colores en los bordes'],
  ['ruido', 'Ruido', 'Nieve y temblor de la señal'],
  ['parpadeo', 'Parpadeo', 'Variación del brillo y franja que baja'],
  ['vineta', 'Viñeta', 'Esquinas más oscuras'],
  ['reflejo', 'Reflejo', 'Luz de la habitación en el cristal'],
  ['brillo', 'Brillo', 'Brillo de la imagen'],
  ['contraste', 'Contraste', 'Contraste de la imagen'],
  ['color', 'Color', 'Intensidad de los colores'],
];
const crt = (curva, lineas, trama, resplandor, estela, desfase, ruido, parpadeo, vineta, reflejo, brillo, contraste, color, tinte = 'color') =>
  ({ curva, lineas, trama, resplandor, estela, desfase, ruido, parpadeo, vineta, reflejo, brillo, contraste, color, tinte });
const PRESETS_CRT = {
  equilibrado: ['Equilibrado', crt(40, 35, 25, 35, 20, 15, 8, 8, 35, 40, 50, 52, 54)],
  suave: ['Suave', crt(20, 15, 10, 20, 0, 5, 0, 0, 20, 25, 50, 50, 50)],
  arcade: ['Arcade', crt(50, 70, 55, 60, 25, 15, 4, 8, 45, 35, 58, 58, 64)],
  viejo: ['Tele vieja', crt(85, 60, 40, 55, 50, 70, 50, 45, 75, 60, 48, 46, 36)],
  verde: ['Fósforo verde', crt(50, 60, 0, 65, 65, 0, 10, 12, 50, 40, 52, 56, 50, 'verde')],
  ambar: ['Fósforo ámbar', crt(50, 60, 0, 65, 65, 0, 10, 12, 50, 40, 52, 56, 50, 'ambar')],
};

const Config = (() => {
  const base = () => ({
    filtro: true, preset: 'equilibrado', crt: { ...PRESETS_CRT.equilibrado[1] },
    tema: 'vista', fondo: 'colinas', resolucion: 512,
    volumen: 50, sonidos: true, zumbido: false, verOcultos: false, distancia: 0, calidad: 'auto',
  });
  const leido = Almacen.leer('config', {}), b = base();
  const d = { ...b, ...leido, crt: { ...b.crt, ...(leido.crt || {}) } };
  let espera;
  d.guardar = () => { clearTimeout(espera); espera = setTimeout(() => Almacen.guardar('config', d), 200); };
  d.usarPreset = k => { d.preset = k; d.crt = { ...PRESETS_CRT[k][1] }; d.filtro = true; d.guardar(); };
  return d;
})();
