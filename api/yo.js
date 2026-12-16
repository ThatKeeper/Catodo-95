/* GET /api/yo -> { usuario } con sesión, { usuario: null } sin ella */
const S = require('../lib/servidor');
module.exports = S.ruta(['GET'], async (req, res) => {
  const u = await S.usuarioDe(req);
  S.responder(res, 200, { usuario: u ? u.nombre : null });
});
