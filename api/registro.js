/* POST /api/registro { usuario, clave } -> crea la cuenta y abre sesión */
const S = require('../lib/servidor');
module.exports = S.ruta(['POST'], async (req, res) => {
  const { nombre, clave } = S.validar(await S.cuerpo(req));
  const r = await S.consulta('insert into usuarios (nombre, hash) values ($1, $2) on conflict (nombre) do nothing returning id', [nombre, S.hashClave(clave)]);
  if (!r.rows.length) throw S.fallo(409, 'Ese usuario ya existe.');
  await S.abrirSesion(req, res, r.rows[0].id);
  S.responder(res, 201, { usuario: nombre });
});
