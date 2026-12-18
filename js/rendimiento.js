/* Rendimiento: que corra bien en casi cualquier cosa.
   Escalones de calidad, de mejor a peor: resolución del lienzo, filtro completo o ligero (sin la bruma
   en tres capas ni el haz de luz) y límite de fotogramas. En «Automática» se mide la velocidad real
   cada dos segundos: si va lenta baja un escalón; si va sobrada durante un rato, sube.
   Se elige en Este equipo > Sistema. main.js lo consulta en cada cuadro. */
const Rend = (() => {
  const ESCALONES = [
    { nivel: 'alta', escala: 1, ligero: false, fps: 60 },
    { nivel: 'alta', escala: .85, ligero: false, fps: 60 },
    { nivel: 'media', escala: .8, ligero: true, fps: 60 },
    { nivel: 'media', escala: .65, ligero: true, fps: 60 },
    { nivel: 'baja', escala: .55, ligero: true, fps: 30 },
    { nivel: 'baja', escala: .45, ligero: true, fps: 30 },
  ];
  const PRIMERO = { alta: 0, media: 2, baja: 4 };
  let i = 0, t = 0, n = 0, suma = 0, sobrado = 0, fps = 60, cambio = true;
  function elegir() {
    const c = Config.calidad || 'auto';
    // en automático se empieza más prudente en el móvil
    i = c === 'auto' ? (Dispositivo.movil ? 2 : Dispositivo.tableta ? 1 : 0) : PRIMERO[c];
    cambio = true;
  }
  elegir();
  return {
    get nivel() { return ESCALONES[i].nivel; }, get escala() { return ESCALONES[i].escala; },
    get ligero() { return ESCALONES[i].ligero; }, get limite() { return ESCALONES[i].fps; }, get fps() { return fps; },
    // main.js pregunta si hay que volver a medir el lienzo (la resolución ha cambiado)
    get cambio() { const c = cambio; cambio = false; return c; },
    elegir,
    paso(dt) {
      t += dt; n++; suma += dt;
      if (t < 2) return;
      fps = Math.round(n / suma); t = n = suma = 0;
      if ((Config.calidad || 'auto') !== 'auto' || document.hidden) return;
      const objetivo = ESCALONES[i].fps;
      if (fps < objetivo * .7 && i < ESCALONES.length - 1) { i++; cambio = true; sobrado = 0; }
      else if (fps >= objetivo * .95) { if (++sobrado >= 4 && i > 0 && ESCALONES[i - 1].fps === objetivo) { i--; cambio = true; sobrado = 0; } }
      else sobrado = 0;
    },
  };
})();
