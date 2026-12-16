/* Globos de notificación, encima de la bandeja del sistema.
   Avisos.poner({ titulo, texto, icono: 'info', fn: () => ... })   fn se llama al hacer clic en el globo */
const Avisos = (() => {
  const W = 214, DURA = 6.5;
  let cola = [], act = null, t = 0;
  const medida = () => {
    const l = Fuente.lineas(act.texto, W - 34), h = 27 + l.length * 12;
    return { l, h, x: Sis.VW - W - 6, y: Sis.VH - UI.T.barra - h - 8 };
  };
  return {
    retener: null, // función opcional: mientras devuelva true, los avisos nuevos esperan
    poner(a) { if (cola.length < 12) cola.push(a); },
    vaciar() { cola = []; act = null; },
    dentro() { if (!act) return false; const m = medida(); return UI.dentro(m.x, m.y, W, m.h); },
    dibujar(dt) {
      if (!act) {
        if (!cola.length || this.retener?.()) return;
        act = cola.shift(); t = 0;
        if (Config.sonidos) { Sonido.tono(880, 0, .12, .06, 'triangle'); Sonido.tono(1175, .09, .22, .06, 'triangle'); }
      }
      UI.capaActual = 'avisos';
      const T = UI.T, g = UI.ctx, { l, h, x, y: y0 } = medida(), enc = UI.sobre(x, y0, W, h);
      if (!enc) t += dt; // con el ratón encima no se va
      const entra = Sis.suave ? 1 : Math.min(1, t / .2, (DURA - t) / .3), y = y0 + Math.round((1 - Math.max(0, entra)) * 10);
      g.save(); g.globalAlpha = Math.max(0, entra);
      UI.rect(x + 3, y + 3, W, h, '#00000040');
      UI.rect(x + 1, y, W - 2, h, '#505860'); UI.rect(x, y + 1, W, h - 2, '#505860');
      if (T.vista) g.drawImage(Fondos.degradado(W - 2, h - 2, '#ffffff', '#d8e4f0', true, 6), x + 1, y + 1); else UI.rect(x + 1, y + 1, W - 2, h - 2, '#ffffe1');
      for (let i = 0; i < 6; i++) UI.rect(Sis.VW - 46 + i, y + h - 1, 1, 7 - i, i ? (T.vista ? '#d8e4f0' : '#ffffe1') : '#505860');
      g.drawImage((Iconos.p[act.icono] || Iconos.p.info), x + 7, y + 6);
      UI.texto(Fuente.recortar(act.titulo, W - 46, true), x + 28, y + 5, '#003399', { negrita: true });
      l.forEach((r, i) => UI.texto(r.s, x + 28, y + 20 + i * 12, '#101418'));
      for (let i = 0; i < 5; i++) { UI.rect(x + W - 13 + i, y + 6 + i, 1, 1, '#505860'); UI.rect(x + W - 9 - i, y + 6 + i, 1, 1, '#505860'); }
      g.globalAlpha = 1; g.restore();
      if (enc && UI.pulsado) { const a = act; act = null; Sonido.clic(); if (UI.mx < x + W - 18 || UI.my > y + 16) a.fn?.(); } else if (t >= DURA) act = null;
    },
  };
})();
