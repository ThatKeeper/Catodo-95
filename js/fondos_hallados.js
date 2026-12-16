/* Fondos de escritorio que se encuentran en el disco D: (Placa, Lluvia y Recuerdo).
   Se pintan como los demás: por código, con pocos colores. Aparecen en Este equipo al conseguirlos. */
(() => {
  const { rampa, tono, azar, ruido, fbm } = Fondos.util;
  const pl = rampa('#04180c', '#08301c', '#0c4828', '#186838', '#38a058'), co = rampa('#8c6820', '#d8b048', '#fff0a0');
  const llu = rampa('#040814', '#0a1430', '#142450', '#24407c', '#4c74b4', '#a0c8f0');
  const tar = rampa('#2c1c48', '#5c2c60', '#a04468', '#e07058', '#f8a860', '#fce0a0'), sue = rampa('#100c1c', '#1c1428', '#302038');
  Object.assign(Fondos.pintores, {
    placa(x, y) {
      const c = 24, i = Math.floor(x / c), j = Math.floor(y / c), a = azar(i, j), u = x % c, v = y % c, p = 11;
      const n1 = azar(i, j + .5) > .45, n2 = azar(i + .5, j) > .45, s1 = azar(i, j - .5) > .45, o1 = azar(i - .5, j) > .45;
      const d = Math.hypot(u - p, v - p), pista = (u === p && ((v >= p && n1) || (v <= p && s1))) || (v === p && ((u >= p && n2) || (u <= p && o1)));
      if (a > .9) { if (u > 3 && u < 20 && v > 5 && v < 18) return tono(rampa('#101418', '#202830', '#3c4850'), 1 - (v - 5) / 14, x, y); if (u > 3 && u < 20 && (v > 2 && v < 21) && u % 4 === 1) return co[1]; }
      if (d < 2.4) return d < 1.2 ? pl[0] : co[d < 1.8 ? 2 : 1];
      if (pista) return tono(pl, .92, x, y);
      return tono(pl, .28 + fbm(x / 90, y / 90) * .35, x, y);
    },
    lluvia(x, y, w, h) {
      const i = Math.floor(x / 8), v = .35 + azar(i, 3) * .9, cab = azar(i, 7) * h * 1.3, d = (cab - y) / (h * .5 * v), u = x % 8, f = Math.floor(y / 10), q = y % 10;
      const uno = azar(i, f) > .5, dib = q > 0 && q < 8 && (uno ? u === 3 || (u === 2 && q === 2) || (q === 7 && u > 1 && u < 5) : ((u === 1 || u === 5) && q > 1 && q < 7) || ((q === 1 || q === 7) && u > 1 && u < 5));
      if (dib && d > 0 && d < 1) return tono(llu, d < .06 ? 1 : .9 - d * .7, x, y);
      return tono(llu, .05 + y / h * .22, x, y);
    },
    recuerdo(x, y, w, h) {
      const X = x / h, Y = y / h, s = .74 + .03 * Math.sin(X * 4 + 1);
      const cx = .86, copa = Math.hypot((X - cx - .02) * .9, Y - .40) + (ruido(X * 22, Y * 22) - .5) * .05;
      if (copa < .17 || (Math.abs(X - cx - (Y - .6) * .05) < .014 + Math.max(0, Y - .68) * .1 && Y > .5 && Y < s + .02)) return tono(sue, .4 + (ruido(X * 30, Y * 30) - .5) * .8, x, y);
      // dos personas sentadas, una más pequeña
      for (const [px, e] of [[.52, 1], [.60, .7]]) { const dx = X - px, b = s + .008; if (Math.hypot(dx, Y - (b - .115 * e)) < .020 * e + .004 || (Math.abs(dx) < .026 * e && Y > b - .092 * e && Y < b)) return sue[0]; }
      if (Y > s) return tono(sue, .95 - (Y - s) * 4 + (ruido(X * 60, Y * 16) - .5) * .5, x, y);
      const sol = Math.hypot(X - .40, Y - .60);
      if (sol < .075) return [255, 240, 190];
      return tono(tar, Math.min(1, Y / .85 + Math.max(0, .32 - sol) * .9 + Math.max(0, fbm(X * 2.4, Y * 12) - .55)), x, y);
    },
  });
})();
