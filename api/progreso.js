/* El progreso de la cuenta: una copia de lo que el juego guarda en el navegador.
   GET  /api/progreso                -> { datos, version, actualizado } (datos: null si aún no hay copia)
   POST /api/progreso { datos, base } -> guarda si "base" es la versión que hay en el servidor.
        Si otro dispositivo guardó antes, responde 409 con la copia del servidor para que el jugador elija. */
const S = require('../lib/servidor');
module.exports = S.ruta(['GET', 'POST'], async (req, res) => {
  const u = await S.usuarioDe(req);
  if (!u) throw S.fallo(401, 'Inicia sesión primero.');
  const actual = async () => (await S.consulta('select datos, version, actualizado from progreso where usuario = $1', [u.id])).rows[0];
  if (req.method === 'GET') {
    const p = await actual();
    return S.responder(res, 200, p || { datos: null, version: 0, actualizado: null });
  }
  const { datos, base } = await S.cuerpo(req);
  if (!datos || typeof datos !== 'object' || Array.isArray(datos)) throw S.fallo(400, 'Faltan los datos.');
  for (const [k, v] of Object.entries(datos)) if (!k.startsWith('catodo.') || typeof v !== 'string') throw S.fallo(400, 'Datos con un formato inesperado.');
  const json = JSON.stringify(datos);
  if (json.length > S.MAX) throw S.fallo(413, 'El progreso ocupa demasiado.');
  let r = await S.consulta('update progreso set datos = $1, version = version + 1, actualizado = now() where usuario = $2 and version = $3 returning version, actualizado', [json, u.id, +base || 0]);
  if (!r.rows.length) r = await S.consulta('insert into progreso (usuario, datos) select $1, $2 where not exists (select 1 from progreso where usuario = $1) returning version, actualizado', [u.id, json]);
  if (!r.rows.length) return S.responder(res, 409, { conflicto: true, ...(await actual()) });
  S.responder(res, 200, r.rows[0]);
});
