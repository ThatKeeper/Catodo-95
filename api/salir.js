/* POST /api/salir -> cierra la sesión de este navegador */
const S = require('../lib/servidor');
module.exports = S.ruta(['POST'], async (req, res) => {
  await S.cerrarSesion(req, res);
  S.responder(res, 200, { ok: true });
});
