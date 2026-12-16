/* POST /api/entrar { usuario, clave } -> abre sesión.
   Tras 8 intentos fallidos seguidos, la cuenta se bloquea 15 minutos. */
const S = require('../lib/servidor');
module.exports = S.ruta(['POST'], async (req, res) => {
  const { nombre, clave } = S.validar(await S.cuerpo(req));
  const u = (await S.consulta('select id, hash, fallos, bloqueado_hasta > now() as bloqueado from usuarios where nombre = $1', [nombre])).rows[0];
  if (u?.bloqueado) throw S.fallo(429, 'Demasiados intentos. Espera unos minutos.');
  const bien = S.comprobarClave(clave, u ? u.hash : S.FALSO) && !!u;
  if (!bien) {
    if (u) await S.consulta(`update usuarios set fallos = case when fallos >= 7 then 0 else fallos + 1 end,
      bloqueado_hasta = case when fallos >= 7 then now() + interval '15 minutes' else bloqueado_hasta end where id = $1`, [u.id]);
    throw S.fallo(401, 'Usuario o contraseña incorrectos.');
  }
  await S.consulta('update usuarios set fallos = 0, bloqueado_hasta = null where id = $1', [u.id]);
  await S.abrirSesion(req, res, u.id);
  S.responder(res, 200, { usuario: nombre });
});
