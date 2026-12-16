/* Bus de sucesos: así se avisan los módulos sin conocerse.
   Bus.on('archivo.movido', fn)   Bus.emit('archivo.movido', datos)   Bus.off(...) */
const Bus = (() => {
  const oyentes = {};
  return {
    on(tipo, fn) { (oyentes[tipo] ||= []).push(fn); return fn; },
    off(tipo, fn) { oyentes[tipo] = (oyentes[tipo] || []).filter(f => f !== fn); },
    emit(tipo, datos) { for (const fn of (oyentes[tipo] || []).slice()) { try { fn(datos); } catch (e) { console.error(e); } } },
  };
})();
if (typeof module !== 'undefined') module.exports = Bus;
