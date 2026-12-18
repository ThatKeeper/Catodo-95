/* Une todo: entrada, botones del monitor y bucle principal. */
let vista = document.getElementById('vista');
let L, escenaClave = '';
UI.mantenidas = new Set();
UI.visible = false;

const Monitor = {
  encendido: true, power: 0, degauss: 0, boton: null,
  alternar() {
    this.encendido = !this.encendido;
    Sonido.boton(); Sonido.ajustar(this.encendido);
    if (this.encendido) Sis.arrancar();
  },
  desmagnetizar() { if (this.encendido && !Sis.suave) { this.degauss = 1; Sonido.degauss(); } },
  paso(dt) {
    const v = Sis.suave ? 1 : dt / (this.encendido ? .55 : .4);
    this.power = Math.max(0, Math.min(1, this.power + (this.encendido ? v : -v)));
    if (!this.encendido && !this.power && Sis.estado !== 'apagado') Sis.apagar();
    this.degauss = this.degauss < .01 ? 0 : this.degauss * Math.pow(.06, dt);
  },
};

function medir() {
  // la resolución real del lienzo baja si el equipo no da para más (js/rendimiento.js)
  const dpr = Math.min(2, window.devicePixelRatio || 1) * Rend.escala;
  vista.width = Math.round(innerWidth * dpr); vista.height = Math.round(innerHeight * dpr);
  L = Escena.medir(Camara.z); escenaClave = ''; Cuarto.medir();
}
// Acercarse al monitor hasta que solo se ven sus bordes (el foro en línea) y volver
const Camara = {
  z: 0, objetivo: 0,
  acercar() { this.objetivo = 1; }, alejar() { this.objetivo = Movil.base(); },
  paso(dt) {
    if (this.z === this.objetivo) return;
    const v = Sis.suave ? 1 : dt / .9;
    this.z = this.objetivo > this.z ? Math.min(this.objetivo, this.z + v) : Math.max(this.objetivo, this.z - v);
    L = Escena.medir(this.z); escenaClave = '';
  },
};

vista = CRT.iniciar(vista);
medir();
addEventListener('resize', medir);
// en el móvil, el teclado del sistema cambia el alto visible sin cambiar la ventana
window.visualViewport?.addEventListener('resize', medir);

/* --- Ratón y táctil --- */
let ultimo = { t: 0, x: 0, y: 0 };
// lo que hay en el cuarto bajo el puntero (ventana, bombilla, nota, monitor...)
const enCuarto = e => Escena.objetoEn(e.clientX / L.P, e.clientY / L.P);
function mover(e) {
  const p = CRT.aPantalla(e.clientX, e.clientY, L);
  UI.mx = Math.max(0, Math.min(Sis.VW - 1, p.x)); UI.my = Math.max(0, Math.min(Sis.VH - 1, p.y));
  UI.visible = p.dentro || UI.abajo; UI.movido = true;
  vista.style.cursor = p.dentro && Monitor.encendido ? 'none' : !UI.abajo && enCuarto(e) ? 'pointer' : 'default';
  return p.dentro;
}
vista.addEventListener('pointermove', e => { Movil.moverDedo(e); if (Cuarto.arrastrando) { Cuarto.arrastrar(e.clientX / L.P); vista.style.cursor = 'grabbing'; return; } mover(e); });
vista.addEventListener('pointerleave', () => { if (!UI.abajo) UI.visible = false; });
vista.addEventListener('pointerdown', e => {
  Sonido.despertar(); Sonido.ajustar(Monitor.encendido); vista.focus();
  if (!mover(e)) {
    if (e.button !== 0) return;
    // lo de la mesa se agarra (y si no se mueve, es un clic); lo demás se toca
    const id = enCuarto(e);
    if (Cuarto.agarrar(id, e.clientX / L.P)) vista.setPointerCapture(e.pointerId); else Cuarto.tocar(id);
    return;
  }
  // en el móvil, el primer toque acerca la cámara; mantener pulsado será un clic derecho
  if (Movil.activo && Movil.tocarPantalla(e)) return;
  if (e.pointerType === 'touch') Cuarto.huella(UI.mx, UI.my);
  if (!Monitor.encendido) return;
  if (e.button === 2) { UI.derecho = true; return; }
  if (e.button !== 0) return;
  vista.setPointerCapture(e.pointerId);
  const t = performance.now();
  UI.doble = t - ultimo.t < 450 && Math.hypot(UI.mx - ultimo.x, UI.my - ultimo.y) < 8;
  ultimo = { t: UI.doble ? 0 : t, x: UI.mx, y: UI.my };
  UI.abajo = UI.pulsado = true;
});
const soltar = e => {
  Movil.levantar();
  if (Cuarto.arrastrando) { Cuarto.soltar(); mover(e); return; }
  // tras un clic derecho con el dedo, levantarlo no debe elegir nada del menú
  if (Movil.anularSoltar) { Movil.anularSoltar = false; UI.abajo = false; return; }
  if (UI.abajo) { mover(e); UI.abajo = false; UI.soltado = true; }
  if (e.pointerType === 'touch') UI.visible = false; // sin ratón, la flecha no se queda en la pantalla
};
vista.addEventListener('pointerup', soltar);
vista.addEventListener('pointercancel', soltar);
vista.addEventListener('contextmenu', e => e.preventDefault());
vista.addEventListener('wheel', e => { e.preventDefault(); UI.rueda += Math.max(-60, Math.min(60, e.deltaY * (e.deltaMode ? 20 : 1))); }, { passive: false });

/* --- Teclado --- */
let tilde = '';
const enBoton = () => document.activeElement?.classList.contains('fisico');
function tecla(e) {
  Sonido.despertar();
  // lo que se escribe con el teclado del móvil llega por js/movil.js, no por aquí
  if (Movil.esCampo(e.target) && (e.key.length === 1 || e.key === 'Unidentified' || e.key === 'Process' || e.key === 'Dead')) return;
  if (!e.virtual && e.key.length === 1) Cuarto.teclaReal(e.key);
  if (Cuarto.tecla(e)) return; // con la nota en la mano, las teclas son para ella
  if (enBoton() || !Monitor.encendido) return;
  // los atajos del navegador (recargar, pegar, F11...) siguen funcionando
  if (e.ctrlKey || e.metaKey || e.altKey && !e.getModifierState('AltGraph')) { if (!e.getModifierState('AltGraph')) return; }
  if (/^F\d+$/.test(e.key) && e.key !== 'F2' || e.key === 'Tab') return;
  e.preventDefault();
  if (!e.virtual) UI.mantenidas.add(e.key.length === 1 ? e.key.toLowerCase() : e.key); // las del móvil no se sueltan nunca: no cuentan como mantenidas
  // teclas muertas del teclado español: ´ y ¨ se juntan con la vocal siguiente
  if (e.key === 'Dead') { tilde = e.shiftKey ? '̈' : '́'; return; }
  let k = e.key;
  if (k.length === 1) {
    if (tilde === '́' && /[aeiou]/i.test(k) || tilde === '̈' && /u/i.test(k)) k = (k + tilde).normalize('NFC');
    tilde = '';
  }
  UI.teclas.push({ k, repetida: e.repeat });
}
addEventListener('keydown', tecla);
Movil.iniciar(tecla);
addEventListener('keyup', e => UI.mantenidas.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key));
addEventListener('blur', () => UI.mantenidas.clear());
addEventListener('paste', e => { const s = e.clipboardData?.getData('text'); if (s) UI.teclas.push({ k: '', pegar: s }); });

/* --- Botones físicos --- */
const fisicos = { power: () => Monitor.alternar(), degauss: () => Monitor.desmagnetizar(), filtro: () => { Config.filtro = !Config.filtro; Config.guardar(); Sonido.boton(); } };
for (const k in fisicos) {
  const b = document.getElementById('b-' + k);
  b.addEventListener('pointerdown', () => { Monitor.boton = k; });
  b.addEventListener('click', e => { Sonido.despertar(); fisicos[k](); if (e.detail) vista.focus(); });
}
addEventListener('pointerup', () => { Monitor.boton = null; });

/* --- Bucle --- */
let antes = performance.now(), distancia = Config.distancia;
function bucle(ahora) {
  // límite de fotogramas: en pantallas de 120 Hz o en calidad baja no hace falta pintar más
  if (ahora - antes < 1000 / Rend.limite - 4) { requestAnimationFrame(bucle); return; }
  const dt = Math.min(.1, Math.max(0, (ahora - antes) / 1000));
  antes = ahora;
  Rend.paso(dt);
  if (Rend.cambio) medir();
  Monitor.paso(dt);
  try { Ambiente.paso(dt); Morse.paso(dt); Telefono.paso(dt); Voz.paso(dt); Cuarto.paso(dt); Camara.paso(dt); } catch (err) { console.error(err); }
  try { Sis.cuadro(dt); Guia.actualizar(); Cuarto.sobrePantalla(Sis.lienzo.getContext('2d'), Sis.VW, Sis.VH); } catch (err) { console.error(err); } // un error no debe parar el bucle
  if (Config.distancia !== distancia) { distancia = Config.distancia; medir(); }
  const t = ahora / 1000, clave = [Config.filtro, Monitor.encendido, Monitor.boton, Ambiente.clave(), Escena.claveAnim(Ambiente.e, t)].join();
  if (clave !== escenaClave) { escenaClave = clave; Escena.dibujar({ filtro: Config.filtro, encendido: Monitor.encendido, boton: Monitor.boton, A: Ambiente.e, t }); CRT.escenaNueva(); }
  Cuarto.cuadro(dt, L);
  CRT.cuadro(Sis.lienzo, L, ahora / 1000, dt, Monitor.power, Monitor.degauss);
  requestAnimationFrame(bucle);
}
Sis.filtro = Juego.puedeAbrir;
if (!Juego.iniciar()) Sis.arrancar();
requestAnimationFrame(bucle);
// Por si se cierra el navegador a mitad de una noche
addEventListener('pagehide', () => { Casa.guardar(); if (Juego.noche) Casa.guardarNoche(Juego.noche); });
