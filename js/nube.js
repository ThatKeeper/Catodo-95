/* Copia en la red: sincroniza el progreso con la cuenta del jugador (versión desplegada en Vercel).
   El juego sigue guardando en el navegador (localStorage, claves catodo.*); este módulo sube una copia
   de esas claves al servidor y la baja en otros dispositivos. Abierto como archivo (file://) no hace nada.
   Cada copia tiene un número de versión: si dos dispositivos guardan a la vez, se pregunta cuál conservar. */
const Nube = (() => {
  const disponible = /^https?:$/.test(location.protocol);
  const L = localStorage, P = 'catodo.nube.';
  const leer = k => L.getItem(P + k), poner = (k, v) => { try { L.setItem(P + k, String(v)); } catch { } };
  let usuario = null, estado = disponible ? 'comprobando' : 'local', mensaje = '', ultima = null, subiendo = false, cambios = 0, pausa = false, espera;

  const claves = () => Object.keys(L).filter(k => k.startsWith('catodo.') && !k.startsWith(P));
  const datos = () => Object.fromEntries(claves().map(k => [k, L.getItem(k)]));
  const base = () => +leer('base') || 0;
  const sucio = () => leer('sucio') === '1';
  // ¿Hay partida en este navegador? (algo más que los ajustes de pantalla)
  const resumen = d => { try { const c = JSON.parse(JSON.parse(d['catodo.casa']).s); return { noches: c.noches || 0, capitulo: c.capitulo || 0 }; } catch { return null; } };
  const hayProgreso = d => !!resumen(d)?.noches || !!d['catodo.noche'];

  // Cada vez que el juego guarda algo, se marca para subirlo
  if (disponible) {
    const original = Almacen.guardar;
    Almacen.guardar = function (k, v) { original.call(this, k, v); if (!String(k).startsWith('nube.')) { poner('sucio', 1); cambios++; programar(); } };
  }
  function programar(ms = 5000) { clearTimeout(espera); if (usuario && !pausa) espera = setTimeout(subir, ms); }

  async function api(metodo, ruta, cuerpo, keepalive) {
    const r = await fetch('/api/' + ruta, { method: metodo, credentials: 'same-origin', keepalive, headers: cuerpo ? { 'Content-Type': 'application/json' } : {}, body: cuerpo ? JSON.stringify(cuerpo) : undefined });
    let d = null; try { d = await r.json(); } catch { }
    return { codigo: r.status, d: d || {} };
  }

  async function subir(keepalive) {
    if (!usuario || subiendo || pausa) return;
    subiendo = true; estado = 'subiendo';
    const n = cambios, cuerpo = { datos: datos(), base: base() };
    try {
      const r = await api('POST', 'progreso', cuerpo, keepalive && JSON.stringify(cuerpo).length < 60000);
      if (r.codigo === 200) { poner('base', r.d.version); if (n === cambios) poner('sucio', 0); ultima = new Date(); estado = 'al día'; mensaje = ''; }
      else if (r.codigo === 409) conflicto(r.d);
      else if (r.codigo === 401) { usuario = null; estado = 'fuera'; }
      else { estado = 'error'; mensaje = r.d.error || 'No se ha podido guardar.'; }
    } catch { estado = 'sin conexión'; }
    subiendo = false;
    if (sucio() && estado === 'al día') programar();
  }

  // Sustituye lo de este navegador por la copia de la red y vuelve a arrancar
  function aplicar(s) {
    Almacen.guardar = () => { }; // que nada pendiente sobrescriba la copia
    claves().forEach(k => L.removeItem(k));
    for (const [k, v] of Object.entries(s.datos || {})) L.setItem(k, v);
    poner('base', s.version); poner('sucio', 0);
    location.reload();
  }
  function conflicto(s) {
    pausa = true; estado = 'esperando';
    const red = resumen(s.datos || {}), aqui = resumen(datos());
    const d = r => r ? `${r.noches} ${r.noches === 1 ? 'noche' : 'noches'}, campaña ${r.capitulo} de ${Campana.CAPITULOS.length}` : 'sin partida';
    Sis.mensaje('Copia en la red', `Hay dos partidas distintas.\n\nEn la red: ${d(red)}${s.actualizado ? ' (' + new Date(s.actualizado).toLocaleString('es') + ')' : ''}.\nEn este equipo: ${d(aqui)}.\n\n¿Cuál conservas? La otra se perderá.`, 'aviso', [
      ['La de la red', () => aplicar(s)],
      ['La de aquí', () => { poner('base', s.version); pausa = false; subir(); }],
      ['Luego', () => { estado = 'pausada'; mensaje = 'Sincronización en pausa hasta que elijas.'; }],
    ]);
  }
  async function sincronizar() {
    const r = await api('GET', 'progreso');
    if (r.codigo !== 200) { estado = r.codigo === 401 ? 'fuera' : 'error'; if (r.codigo === 401) usuario = null; return; }
    const s = r.d, local = datos();
    if (!s.version) { if (hayProgreso(local) || sucio()) await subir(); else estado = 'al día'; return; }
    if (s.version === base()) { if (sucio()) await subir(); else { estado = 'al día'; ultima = new Date(s.actualizado); } return; }
    // la red va por delante
    if (!hayProgreso(local) || (!sucio() && base() > 0)) return aplicar(s);
    conflicto(s);
  }

  async function iniciar() {
    if (!disponible) return;
    try {
      const r = await api('GET', 'yo');
      if (r.codigo === 200 && r.d.usuario) { usuario = r.d.usuario; await sincronizar(); }
      else {
        estado = r.codigo === 200 ? 'fuera' : 'error';
        if (r.codigo === 200 && !leer('avisado')) { poner('avisado', 1); setTimeout(() => Avisos.poner({ titulo: 'Copia en la red', texto: 'Crea una cuenta para guardar tu progreso en la red y seguir jugando en otro dispositivo.', icono: 'nube', fn: () => Sis.abrir('cuenta') }), 8000); }
      }
    } catch { estado = 'sin conexión'; }
    setInterval(() => { if (usuario && sucio() && !subiendo && !pausa) subir(); }, 30000);
    addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && sucio()) subir(true); });
  }

  async function entrar(nuevo, u, clave) {
    mensaje = ''; estado = 'comprobando';
    try {
      const r = await api('POST', nuevo ? 'registro' : 'entrar', { usuario: u, clave });
      if (r.codigo !== 200 && r.codigo !== 201) { estado = 'fuera'; mensaje = r.d.error || 'No se ha podido entrar.'; return false; }
      usuario = r.d.usuario; poner('base', 0); pausa = false;
      await sincronizar();
      return true;
    } catch { estado = 'sin conexión'; mensaje = 'No hay conexión con el servidor.'; return false; }
  }
  async function salir() {
    if (sucio()) await subir();
    try { await api('POST', 'salir', {}); } catch { }
    usuario = null; estado = 'fuera'; poner('base', 0); poner('sucio', 1);
  }
  // "Borrar todo" con sesión abierta: también se vacía la copia de la red
  async function vaciar() {
    if (!usuario) return;
    try { await api('POST', 'progreso', { datos: {}, base: base() }); } catch { }
  }
  return {
    disponible, iniciar, entrar, salir, subir: () => { pausa = false; return subir(); }, vaciar,
    get usuario() { return usuario; }, get estado() { return estado; }, get mensaje() { return mensaje; }, get ultima() { return ultima; }, get pendiente() { return sucio(); },
  };
})();
