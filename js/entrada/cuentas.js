/* Cuentas de Catodo-95: usuario, contraseña y una palabra escondida bajo el felpudo para recuperarla.
   Viven en el navegador (localStorage), sin servidor: cada cuenta tiene su propia partida, sus ajustes y su disco.
   No es seguridad de verdad (lo puede ver quien use el mismo navegador): es una cerradura de piso, no una caja fuerte.
     catodo.cuentas         { clave: { nombre, sal, pass, felpudo, creado } }
     catodo.cuenta.activa   la cuenta con la sesión abierta (la lee js/config.js para saber dónde guardar)
     catodo.cuenta.ultima   la última que entró: su nombre ya viene escrito en la llave
     catodo.u.<clave>.*     los datos de cada cuenta
   La primera cuenta que se crea en un navegador se queda con la partida que hubiera de antes. */
const Cuentas = (() => {
  const LS = (() => { try { return localStorage; } catch { return null; } })();
  const leer = (k, d) => { try { return JSON.parse(LS.getItem(k)) ?? d; } catch { return d; } };
  const guardar = (k, v) => { try { LS.setItem(k, JSON.stringify(v)); } catch { } };
  // un hash sencillo (cyrb53) con sal: basta para no guardar la contraseña tal cual
  function hash(s, sal) {
    let h1 = 0xdeadbeef ^ s.length, h2 = 0x41c6ce57 ^ s.length;
    for (const ch of sal + '|' + s) { const c = ch.codePointAt(0); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }
  const clave = u => u.trim().toLowerCase();
  // la palabra del felpudo da igual cómo se escriba: sin mayúsculas, sin acentos, sin espacios de más
  const llana = s => s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ');
  const todas = () => leer('catodo.cuentas', {});
  const valido = u => /^[\p{L}\p{N}_.\- ]{2,16}$/u.test(u.trim());

  // la partida que hubiera antes de que existieran las cuentas pasa a la primera que se cree
  function migrar(k) {
    if (!LS || LS.getItem('catodo.migrado')) return false;
    const viejas = Object.keys(LS).filter(x => x.startsWith('catodo.') && !/^catodo\.(u\.|cuenta|cuentas$|migrado$)/.test(x));
    viejas.forEach(x => LS.setItem('catodo.u.' + k + '.' + x.slice(7), LS.getItem(x)));
    LS.setItem('catodo.migrado', k);
    return viejas.length > 0;
  }

  return {
    valido, clave,
    existe: u => !!todas()[clave(u)],
    nombre: u => todas()[clave(u)]?.nombre || u.trim(),
    crear(u, pass, palabra) {
      const c = todas(), k = clave(u), sal = Math.random().toString(36).slice(2, 10);
      c[k] = { nombre: u.trim(), sal, pass: hash(pass, sal), felpudo: hash(llana(palabra), sal), creado: Date.now() };
      guardar('catodo.cuentas', c);
      return migrar(k);
    },
    comprobar: (u, pass) => { const c = todas()[clave(u)]; return !!c && c.pass === hash(pass, c.sal); },
    comprobarFelpudo: (u, p) => { const c = todas()[clave(u)]; return !!c && c.felpudo === hash(llana(p), c.sal); },
    cambiar(u, pass) { const c = todas(), k = clave(u); if (!c[k]) return; c[k].pass = hash(pass, c[k].sal); guardar('catodo.cuentas', c); },
    entrar(u) { try { LS.setItem('catodo.cuenta.activa', clave(u)); LS.setItem('catodo.cuenta.ultima', todas()[clave(u)]?.nombre || u); } catch { } },
    get activa() { try { return LS.getItem('catodo.cuenta.activa'); } catch { return null; } },
    get ultima() { try { return LS.getItem('catodo.cuenta.ultima') || ''; } catch { return ''; } },
    // lo que sabe la partida de esa cuenta: ¿ya llamó a enfrente? (la ventana del rellano lo refleja)
    enfrenteApagado(u) {
      try { const g = leer('catodo.u.' + clave(u) + '.casa', null); return !!JSON.parse(g.s).marcas?.pistas?.enfrente; } catch { return false; }
    },
  };
})();
