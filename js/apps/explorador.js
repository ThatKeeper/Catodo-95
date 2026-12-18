/* Explorador de archivos (sobre el disco virtual de archivos.js).
   De noche cada acción cuesta minutos (Juego.accion) y enseña el estado del disco D:
   carpetas dañadas, archivos estropeados, carpetas protegidas y el espacio del disquete. */
Apps.explorador = {
  titulo: 'Explorador', icono: 'explorador', w: 404, h: 256, minw: 300, minh: 160, redim: true,
  port: null, // portapapeles compartido entre ventanas: { id, cortar }
  crear: id => ({ dir: id || 'c', atras: [], sel: null, scroll: 0, nombre: null }),
  misma: (v, id) => v.e.dir === id,

  ir(v, id, guardar = true) {
    const e = v.e, n = Archivos.ver(id);
    this.confirmar(v);
    if (!n) return;
    if (Juego.bloqueada(n)) return Sis.pedir('Carpeta protegida', `"${n.nombre}" está protegida con contraseña.`, s => {
      Juego.accion(Datos.COSTES.comando);
      if (Juego.desbloquear(n, s)) this.ir(v, id, guardar); else { Sonido.error(); Sis.mensaje('Carpeta protegida', 'La contraseña no es correcta.', 'aviso'); }
    });
    if (guardar && id !== e.dir) e.atras.push(e.dir);
    e.dir = id; e.sel = null; e.scroll = 0;
    Juego.accion(Juego.explorar(n));
  },
  abrir(v, n) {
    const t = n.tipo, inst = Casa.instalado;
    if (Archivos.esCarpeta(n)) {
      if (Archivos.ruta(n.id).startsWith('Papelera\\')) return Sis.mensaje('Papelera', 'Restaura la carpeta para poder abrirla.');
      return this.ir(v, n.id);
    }
    if (t === 'app') return Sis.abrir(n.dato);
    if (t === 'instalador') return Sis.mensaje(n.nombre, Juego.noche ? 'Este instalador necesita reiniciar el equipo. Cópialo al disquete (A:) y se instalará al amanecer.' : 'Este programa ya está instalado.', 'info');
    if (t === 'exe') return Sis.mensaje(n.nombre, Juego.noche?.procs.some(p => p.vivo && p.origen === n.id) ? 'Este programa ya se está ejecutando.' : 'No se puede ejecutar: falta un archivo del sistema.', 'aviso');
    const usar = (app, nombre) => inst(app) ? Sis.abrir(app, n.id) : Sis.mensaje(n.nombre, `No hay ningún programa instalado para abrir este archivo (${nombre}).`, 'aviso');
    if (t === 'imagen') return usar('visor', 'imagen');
    if (t === 'audio') return usar('reproductor', 'sonido');
    if (t === 'video') return usar('reproductor', 'vídeo');
    if (t === 'web') return usar('navegador', 'página web');
    if (t === 'grabacion') return usar('desborde', 'grabación de Desborde');
    Sis.abrir('bloc', n.id);
  },
  confirmar(v) {
    const e = v.e;
    if (!e.nombre) return;
    const n = Archivos.ver(e.nombre.id);
    if (n && e.nombre.s.trim() !== n.nombre) { Archivos.renombrar(n, e.nombre.s); Juego.accion(Datos.COSTES.renombrar); }
    e.nombre = null;
  },
  renombrar(v, n) {
    if (n.ciego) return Sis.mensaje('Cambiar nombre', 'No se puede leer el nombre de este archivo.', 'aviso');
    v.e.sel = n.id; v.e.nombre = { id: n.id, s: n.nombre, c: n.nombre.replace(/\.[^.]+$/, '').length }; },
  eliminar(v, n) {
    if (Archivos.ruta(n.id).startsWith('Papelera')) Sis.mensaje('Eliminar', `¿Borrar "${n.nombre}" para siempre?`, 'aviso', [['Borrar', () => { Archivos.borrar(n.id); Juego.accion(Datos.COSTES.borrar); }], ['Cancelar']]);
    else { Juego.tirar(n); Sonido.cerrar(); Juego.accion(Datos.COSTES.tirar); }
    v.e.sel = null;
  },
  nuevo(v, tipo) {
    const n = Archivos.crear(tipo, v.e.dir, tipo === 'carpeta' ? 'Nueva carpeta' : 'Nuevo texto.txt', '', tipo === 'carpeta' ? { visto: true } : { integ: 100 });
    this.renombrar(v, n); v.e.scroll = 1e6; Juego.accion(Datos.COSTES.crear);
  },
  // copiar o mover: comprueba el sitio y cobra el tiempo que tarda
  trasladar(n, destino, mover) {
    const coste = Juego.costeTraslado(n, destino, mover), r = Juego.trasladar(n, destino, mover);
    if (typeof r === 'string') { Sonido.error(); Sis.mensaje(mover ? 'Mover' : 'Copiar', r, 'aviso'); return null; }
    Juego.accion(coste);
    return r;
  },
  pegar(v) {
    const p = this.port, n = p && Archivos.ver(p.id), d = Archivos.ver(v.e.dir);
    if (!n || !d) return;
    if (this.trasladar(n, d, p.cortar) && p.cortar) this.port = null;
  },
  propiedades(n) {
    const T = { carpeta: 'Carpeta', texto: 'Documento de texto', fragmento: 'Fragmento recuperado', chk: 'Sector recuperado por CHKDSK', exe: 'Programa', sistema: 'Archivo del sistema',
      temporal: 'Archivo temporal', instalador: 'Instalador', config: 'Configuración', audio: 'Sonido', video: 'Vídeo (captura de cinta)', web: 'Página web guardada', script: 'Script por lotes', grabacion: 'Grabación de Desborde', imagen: 'Imagen', app: 'Acceso directo', disco: 'Unidad' };
    const l = [`Tipo: ${T[n.tipo] || n.tipo}`, `Ubicación: ${Archivos.ruta(n.padre) || '-'}`, `Tamaño: ${Math.max(1, Math.round(Archivos.tamano(n.id)))} KB`];
    if (n.capacidad) l.push(`Libre: ${n.capacidad - Archivos.tamano(n.id)} KB de ${n.capacidad} KB`);
    if (n.firma) l.push(`Firma: ${n.firma}`);
    if (n.integ !== undefined) l.push(`Integridad: ${n.integ}%${n.integ === 0 ? ' (ilegible)' : ''}`);
    if (n.tipo === 'fragmento' && !n.falso) l.push(n.sectores.every(s => s.ok) ? 'Sectores: completos' : `Faltan: ${Noche.faltantes(n)}`);
    if (n.corrupta) l.push('Estado: sectores dañados');
    if (n.clave) l.push(n.abierta ? 'Protegida (abierta)' : 'Protegida con contraseña');
    if (n.oculto) l.push('Atributos: oculto');
    Sis.mensaje('Propiedades de ' + Juego.nombre(n), l.join('\n'), 'info');
  },
  reparar(n) {
    if (!Juego.noche) return Sis.mensaje('Reparar', 'Solo se puede reparar durante la sesión nocturna.');
    const r = Noche.reparar(Juego.noche, n.id);
    Juego.accion(Datos.COSTES.reparar);
    if (/completo/.test(r)) { Sonido.exito(); Bus.emit('fragmento.reparado', n); } else if (/No hay/.test(r)) Sonido.error();
    Sis.mensaje('Reparar ' + n.nombre, r, /completo/.test(r) ? 'info' : 'aviso');
  },
  menuArchivo(v, n) {
    const enPap = Archivos.ruta(n.id).startsWith('Papelera'), N = Juego.noche;
    if (enPap) return [{ t: 'Restaurar', icono: 'restaurar', negrita: true, fn: () => { Archivos.restaurar(n); Juego.accion(Datos.COSTES.restaurar); } }, { t: 'Borrar para siempre', icono: 'borrar', fn: () => this.eliminar(v, n) }, null, { t: 'Propiedades', icono: 'info', fn: () => this.propiedades(n) }];
    return [
      { t: 'Abrir', icono: 'abrir', negrita: true, fn: () => this.abrir(v, n) },
      ...(n.tipo === 'script' ? [{ t: 'Ejecutar', icono: 'script', fn: () => { const r = Juego.lanzar(n); if (r) Sis.mensaje(n.nombre, r, 'aviso'); else { Juego.accion(Datos.COSTES.script); Avisos.poner({ titulo: n.nombre, texto: 'El script se ejecuta en segundo plano. Aparece en el Administrador de tareas.', icono: 'script' }); } } }] : []),
      ...(n.tipo === 'fragmento' ? [{ t: 'Reparar', icono: 'fragmento', fn: () => this.reparar(n) }] : []),
      null,
      { t: 'Copiar', icono: 'texto', fn: () => { this.port = { id: n.id, cortar: false }; } },
      { t: 'Cortar', icono: 'borrar', fn: () => { this.port = { id: n.id, cortar: true }; } },
      ...(N && Archivos.ver('a') && Archivos.volumenDe(n.id) !== 'a' ? [{ t: 'Enviar al disquete (A:)', icono: 'disquete', fn: () => this.trasladar(n, Archivos.ver('a'), false) }] : []),
      null,
      { t: 'Cambiar nombre', icono: 'renombrar', fn: () => this.renombrar(v, n) },
      { t: 'Enviar a la papelera', icono: 'borrar', fn: () => this.eliminar(v, n) },
      // lo que está en C: se puede llevar al ordenador de verdad (js/exportar.js)
      ...(Exportar.puede(n) ? [null, { t: 'Copiar a mi ordenador', icono: 'disquete', fn: () => Exportar.archivo(n) }] : []),
      { t: 'Propiedades', icono: 'info', fn: () => this.propiedades(n) },
    ];
  },

  dibujar(v, x, y, w, h) {
    const e = v.e, T = UI.T;
    if (!Archivos.ver(e.dir) || Archivos.ruta(e.dir).startsWith('Papelera\\') || Juego.bloqueada(Archivos.ver(e.dir))) { e.dir = 'c'; e.atras = []; }
    e.atras = e.atras.filter(i => Archivos.ver(i) && !Archivos.ruta(i).startsWith('Papelera\\'));
    const dir = Archivos.ver(e.dir), hijos = Archivos.hijos(e.dir), enPap = e.dir === 'papelera';
    let sel = hijos.find(n => n.id === e.sel);
    v.titulo = dir.nombre + (dir.letra ? ` (${dir.letra}:)` : ''); v.icono = dir.tipo === 'carpeta' ? 'carpeta' : Archivos.icono(dir);
    UI.ayuda = '';

    // barra de herramientas
    let bx = x + 3;
    const bt = (k, icono, ayuda, off) => { const r = UI.boton(v.id + k, bx, y + 3, 24, 22, '', { icono, ayuda, off }); bx += 25; return r; };
    if (bt('at', 'atras', 'Volver a la carpeta anterior', !e.atras.length)) this.ir(v, e.atras.pop(), false);
    if (bt('su', 'subir', 'Subir un nivel', !dir.padre)) this.ir(v, dir.padre);
    bx += 5;
    if (enPap) {
      if (bt('re', 'restaurar', 'Restaurar lo seleccionado', !sel)) { Archivos.restaurar(sel); e.sel = null; Juego.accion(Datos.COSTES.restaurar); }
      if (bt('va', 'borrar', 'Vaciar la papelera (para siempre)', !hijos.length)) Sis.vaciarPapelera();
    } else {
      if (bt('nc', 'nuevacarpeta', 'Crear una carpeta')) this.nuevo(v, 'carpeta');
      if (bt('nt', 'nuevotexto', 'Crear un archivo de texto')) this.nuevo(v, 'texto');
      bx += 5;
      if (bt('co', 'texto', 'Copiar lo seleccionado', !sel)) this.port = { id: sel.id, cortar: false };
      if (bt('pe', 'abrir', this.port && Archivos.ver(this.port.id) ? `Pegar ${Archivos.ver(this.port.id).nombre} aquí` : 'Pegar', !(this.port && Archivos.ver(this.port.id)))) this.pegar(v);
      if (Juego.noche && bt('di', 'disquete', 'Copiar lo seleccionado al disquete (A:)', !sel || Archivos.volumenDe(sel?.id) === 'a')) this.trasladar(sel, Archivos.ver('a'), false);
      bx += 5;
      if (bt('pr', 'info', 'Propiedades: firma, tamaño, integridad', !sel)) this.propiedades(sel);
      if (bt('bo', 'borrar', 'Enviar a la papelera', !sel)) this.eliminar(v, sel);
    }
    // ruta
    UI.campo(bx + 4, y + 4, x + w - bx - 7, 20);
    UI.icono(v.icono, bx + 7, y + 6);
    UI.texto(Fuente.recortar(Archivos.ruta(e.dir), x + w - bx - 34), bx + 27, Fuente.centroY(y + 4, 20));

    // árbol
    const cy = y + 28, ch = h - 28 - 17, aw = Math.min(124, Math.floor(w * .34));
    UI.campo(x + 2, cy, aw, ch);
    UI.recorte(x + 4, cy + 2, aw - 4, ch - 4, () => {
      const filas = [];
      const rec = (n, p) => { filas.push([n, p]); if (n.id !== 'papelera' && !Juego.bloqueada(n) && (p < 1 || n.id === e.dir || this.contiene(n.id, e.dir) || n.visto || Archivos.volumenDe(n.id) === 'c')) Archivos.hijos(n.id).filter(c => c.tipo === 'carpeta').forEach(c => rec(c, p + 1)); };
      Archivos.raices().forEach(r => rec(Archivos.ver(r), 0)); rec(Archivos.ver('papelera'), 0);
      const tot = filas.length * 17;
      if (UI.sobre(x + 2, cy, aw, ch) && UI.rueda) e.sa = (e.sa || 0) + UI.rueda * .4;
      e.sa = Math.max(0, Math.min(Math.max(0, tot - ch + 6), e.sa || 0));
      filas.forEach(([n, p], i) => {
        const fy = cy + 3 + i * 17 - Math.round(e.sa), fx = x + 6 + p * 9, on = n.id === e.dir;
        UI.icono(n.tipo === 'carpeta' ? 'carpeta' : Archivos.icono(n), fx, fy);
        const s = Fuente.recortar(n.nombre + (n.letra ? ` (${n.letra}:)` : ''), x + aw - fx - 22);
        if (on) UI.rect(fx + 18, fy + 2, Fuente.ancho(s) + 4, 13, T.sel);
        UI.texto(s, fx + 20, Fuente.centroY(fy + 1, 15), on ? '#ffffff' : n.corrupta ? '#c02818' : Juego.bloqueada(n) ? '#808080' : T.texto);
        if (UI.pulsado && UI.sobre(x + 4, fy, aw - 4, 17)) this.ir(v, n.id);
      });
    });

    // iconos
    const px = x + aw + 5, pw = w - aw - 7, CW = 72, CH = 58;
    UI.campo(px, cy, pw, ch, dir.corrupta ? '#fff4f0' : T.campo);
    const ix = px + 2, iw = pw - 17, col = Math.max(1, Math.floor(iw / CW)), tot = Math.ceil(hijos.length / col) * CH + 6;
    if (UI.sobre(px, cy, pw, ch) && UI.rueda) e.scroll += UI.rueda * .5;
    e.scroll = UI.barraV(v.id + 'sc', px + pw - 15, cy + 2, ch - 4, tot, ch - 4, e.scroll);
    let tocado = false;
    UI.recorte(ix, cy + 2, iw, ch - 4, () => {
      if (dir.corrupta) for (let i = 0; i < 6; i++) UI.rect(ix, cy + 10 + ((i * 41 + Math.floor(UI.t * 2) * 13) % (ch - 20)), iw, 1, '#ff3a4a22');
      hijos.forEach((n, i) => {
        const nx = ix + (i % col) * CW, ny = cy + 6 + Math.floor(i / col) * CH - Math.round(e.scroll), ed = e.nombre?.id === n.id;
        const cort = this.port?.cortar && this.port.id === n.id;
        if (cort) UI.ctx.globalAlpha = .5;
        Sis.iconoConNombre(Archivos.icono(n), ed ? '' : Juego.nombre(n), nx, ny, CW, !ed && e.sel === n.id, n.ciego ? '#7090a0' : n.oculto ? '#808080' : T.texto, false);
        UI.ctx.globalAlpha = 1;
        // daño: el icono se descompone en canales y pierde líneas
        if ((n.integ ?? 100) < 100) {
          const k = (100 - n.integ) / 100, ox = nx + ((CW - 32) >> 1);
          UI.ctx.globalAlpha = .35 + k * .4; UI.ctx.globalCompositeOperation = 'lighter';
          UI.icono(Archivos.icono(n), ox + 1 + Math.round(k * 2), ny, true);
          UI.ctx.globalCompositeOperation = 'source-over'; UI.ctx.globalAlpha = 1;
          for (let j = 0; j < Math.round(k * 8); j++) UI.rect(ox, ny + ((j * 7 + i * 3) % 30), 32, 1, n.integ === 0 ? '#000000a0' : '#ffffff90');
        }
        if (n.clave && !n.abierta) { UI.rect(nx + CW / 2 + 6, ny + 20, 8, 7, '#f0c040'); UI.marco(nx + CW / 2 + 6, ny + 20, 8, 7, '#604010'); UI.marco(nx + CW / 2 + 7, ny + 16, 6, 5, '#604010'); }
        if (n.corrupta && Archivos.esCarpeta(n)) UI.rect(nx + CW / 2 - 16, ny + 28, 32, 2, '#ff3a4a');
        if (ed) {
          const c = e.nombre, a = Math.min(CW - 2, Math.max(30, Fuente.ancho(c.s) + 8)), ex = nx + ((CW - a) >> 1), desp = Math.max(0, Fuente.ancho(c.s.slice(0, c.c)) - a + 8);
          UI.rect(ex, ny + 33, a, 14, '#ffffff'); UI.marco(ex, ny + 33, a, 14, '#000000');
          UI.recorte(ex + 1, ny + 33, a - 2, 14, () => { UI.texto(c.s, ex + 3 - desp, ny + 34, '#000000'); if (UI.t % 1 < .5) UI.rect(ex + 3 - desp + Fuente.ancho(c.s.slice(0, c.c)), ny + 35, 1, 10, '#000000'); });
          if (UI.sobre(ex, ny + 33, a, 14)) { UI.cursor = 'texto'; if (UI.pulsado) tocado = true; }
        } else if (UI.sobre(nx, ny, CW, CH - 4) && (UI.pulsado || UI.derecho)) {
          tocado = true; this.confirmar(v); e.sel = n.id;
          if (UI.doble) { if (!Archivos.esCarpeta(n) && n.tipo !== 'app') Juego.accion(Datos.COSTES.abrir); this.abrir(v, n); }
          else if (UI.derecho) Sis.abrirMenu(UI.mx, UI.my, this.menuArchivo(v, n));
        }
      });
      if (!hijos.length) UI.parrafo(enPap ? 'La papelera está vacía.' : 'Carpeta vacía.', ix + 8, cy + 10, iw - 16, '#808080');
      if (!tocado && UI.sobre(ix, cy + 2, iw, ch - 4) && (UI.pulsado || UI.derecho)) {
        this.confirmar(v); e.sel = null;
        const pegable = this.port && Archivos.ver(this.port.id);
        if (UI.derecho) Sis.abrirMenu(UI.mx, UI.my, enPap
          ? [{ t: 'Vaciar papelera', icono: 'borrar', off: !hijos.length, fn: Sis.vaciarPapelera }]
          : [{ t: pegable ? `Pegar ${Fuente.recortar(Archivos.ver(this.port.id).nombre, 90)}` : 'Pegar', icono: 'abrir', off: !pegable, fn: () => this.pegar(v) }, null,
            { t: 'Nueva carpeta', icono: 'nuevacarpeta', fn: () => this.nuevo(v, 'carpeta') }, { t: 'Nuevo texto', icono: 'nuevotexto', fn: () => this.nuevo(v, 'texto') }, null,
            { t: Config.verOcultos ? 'Esconder archivos ocultos' : 'Ver archivos ocultos', icono: 'explorador', fn: () => { Config.verOcultos = !Config.verOcultos; Config.guardar(); } },
            { t: 'Propiedades de la carpeta', icono: 'info', fn: () => this.propiedades(dir) }]);
      }
    });

    // teclado
    sel = hijos.find(n => n.id === e.sel);
    for (const t of UI.teclas) {
      if (e.nombre) { if (t.k === 'Enter') this.confirmar(v); else if (t.k === 'Escape') e.nombre = null; else UI.editar(e.nombre, t.pegar ? { pegar: t.pegar.replace(/\n/g, ' ') } : t); continue; }
      const i = hijos.indexOf(sel), mov = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: col, ArrowUp: -col }[t.k];
      if (mov && hijos.length) {
        const j = i < 0 ? 0 : Math.max(0, Math.min(hijos.length - 1, i + mov)), fy = Math.floor(j / col) * CH;
        sel = hijos[j]; e.sel = sel.id; e.scroll = Math.max(fy + CH - ch + 8, Math.min(e.scroll, fy));
      }
      else if (t.k === 'Enter' && sel) { if (!Archivos.esCarpeta(sel)) Juego.accion(Datos.COSTES.abrir); this.abrir(v, sel); break; }
      else if (t.k === 'Backspace' && dir.padre) { this.ir(v, dir.padre); break; }
      else if (t.k === 'F2' && sel && !enPap) this.renombrar(v, sel);
      else if (t.k === 'Delete' && sel) { this.eliminar(v, sel); break; }
    }

    // estado
    const raiz = Archivos.ver(Archivos.raiz(e.dir)), libre = raiz?.capacidad ? ` · ${raiz.capacidad - Archivos.tamano(raiz.id)} KB libres` : '';
    const s = UI.ayuda || (dir.corrupta ? 'Esta carpeta tiene sectores dañados: lo que hay dentro se va estropeando.' : (hijos.length === 1 ? '1 elemento' : hijos.length + ' elementos') + libre);
    UI.texto(Fuente.recortar(s, w - 24), x + 5, Fuente.centroY(y + h - 16, 15), dir.corrupta && !UI.ayuda ? '#c02818' : T.texto);
  },
  contiene(a, b) { for (let q = Archivos.ver(b); q; q = Archivos.ver(q.padre)) if (q.id === a) return true; return false; },
  cerrar(v) { this.confirmar(v); },
};
