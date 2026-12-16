/* Catodo-95 · Utilidades del servidor (funciones de Vercel en /api).
   - Base de datos Postgres (Neon en producción) con el driver estándar pg. Las tablas se crean solas.
   - Contraseñas con scrypt y sal; nunca se guardan en claro.
   - Sesiones: un token aleatorio en una cookie HttpOnly. En la base de datos solo se guarda su hash. */
const { Pool } = require('pg');
const crypto = require('crypto');

let pool = null, listo = null;
function db() {
  if (pool) return pool;
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) throw Object.assign(new Error('Falta la variable DATABASE_URL: conecta la base de datos Neon al proyecto.'), { codigo: 500 });
  pool = new Pool({ connectionString: url, max: 3, idleTimeoutMillis: 10000 });
  return pool;
}
const ESQUEMA = `
  create table if not exists usuarios (
    id serial primary key,
    nombre text unique not null,
    hash text not null,
    creado timestamptz not null default now(),
    fallos int not null default 0,
    bloqueado_hasta timestamptz
  );
  create table if not exists sesiones (
    token text primary key,
    usuario int not null references usuarios(id) on delete cascade,
    caduca timestamptz not null
  );
  create index if not exists sesiones_usuario on sesiones(usuario);
  create table if not exists progreso (
    usuario int primary key references usuarios(id) on delete cascade,
    datos jsonb not null,
    version int not null default 1,
    actualizado timestamptz not null default now()
  );`;
// Crea las tablas la primera vez que se usa la base de datos en cada arranque de la función
async function consulta(sql, params) {
  if (!listo) listo = db().query(ESQUEMA).catch(e => { listo = null; throw e; });
  await listo;
  return db().query(sql, params);
}

/* --- Contraseñas --- */
const N = 16384;
function hashClave(clave) {
  const sal = crypto.randomBytes(16);
  const h = crypto.scryptSync(clave, sal, 64, { N });
  return `scrypt$${N}$${sal.toString('base64')}$${h.toString('base64')}`;
}
function comprobarClave(clave, guardado) {
  const [tipo, n, sal, h] = String(guardado).split('$');
  if (tipo !== 'scrypt') return false;
  const esperado = Buffer.from(h, 'base64');
  const calculado = crypto.scryptSync(clave, Buffer.from(sal, 'base64'), esperado.length, { N: +n });
  return crypto.timingSafeEqual(esperado, calculado);
}
// Para que responder a un usuario que no existe tarde lo mismo que a uno que sí
const FALSO = hashClave(crypto.randomBytes(12).toString('hex'));

/* --- Sesiones --- */
const COOKIE = 'catodo_sesion', DIAS = 60;
const resumen = t => crypto.createHash('sha256').update(t).digest('hex');
function leerCookie(req) {
  const c = req.headers.cookie || '';
  const m = c.match(new RegExp('(?:^|;\\s*)' + COOKIE + '=([^;]+)'));
  return m ? decodeURIComponent(m[1]) : null;
}
const local = req => /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host || '');
function ponerCookie(req, res, token, segundos) {
  const partes = [`${COOKIE}=${token ? encodeURIComponent(token) : ''}`, 'Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${segundos}`];
  if (!local(req)) partes.push('Secure');
  res.setHeader('Set-Cookie', partes.join('; '));
}
async function abrirSesion(req, res, usuarioId) {
  const token = crypto.randomBytes(32).toString('base64url');
  await consulta('insert into sesiones (token, usuario, caduca) values ($1, $2, now() + make_interval(days => $3))', [resumen(token), usuarioId, DIAS]);
  await consulta('delete from sesiones where caduca < now()');
  ponerCookie(req, res, token, DIAS * 86400);
}
async function usuarioDe(req) {
  const t = leerCookie(req);
  if (!t) return null;
  const r = await consulta('select u.id, u.nombre from sesiones s join usuarios u on u.id = s.usuario where s.token = $1 and s.caduca > now()', [resumen(t)]);
  return r.rows[0] || null;
}
async function cerrarSesion(req, res) {
  const t = leerCookie(req);
  if (t) await consulta('delete from sesiones where token = $1', [resumen(t)]);
  ponerCookie(req, res, '', 0);
}

/* --- Peticiones y respuestas --- */
const MAX = 2 * 1024 * 1024; // 2 MB de progreso como mucho
async function cuerpo(req) {
  if (req.body !== undefined && typeof req.body !== 'string') return req.body || {};
  let s = typeof req.body === 'string' ? req.body : '';
  if (!s) for await (const trozo of req) { s += trozo; if (s.length > MAX + 1024) throw Object.assign(new Error('Demasiados datos.'), { codigo: 413 }); }
  try { return s ? JSON.parse(s) : {}; } catch { throw Object.assign(new Error('Petición mal formada.'), { codigo: 400 }); }
}
function responder(res, codigo, datos) {
  res.statusCode = codigo;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(datos));
}
// Envuelve un manejador: métodos permitidos, JSON obligatorio en lo que cambia datos (protege de CSRF) y errores
function ruta(metodos, fn) {
  return async (req, res) => {
    try {
      if (!metodos.includes(req.method)) return responder(res, 405, { error: 'Método no permitido.' });
      if (req.method !== 'GET' && !String(req.headers['content-type'] || '').includes('application/json')) return responder(res, 415, { error: 'Se esperaba JSON.' });
      await fn(req, res);
    } catch (e) {
      if (!e.codigo || e.codigo >= 500) console.error(e);
      responder(res, e.codigo || 500, { error: e.codigo ? e.message : 'Error del servidor.' });
    }
  };
}
const fallo = (codigo, mensaje) => Object.assign(new Error(mensaje), { codigo });

/* --- Validación --- */
function validar({ usuario, clave }) {
  const nombre = String(usuario || '').trim().toLowerCase();
  if (!/^[a-z0-9_.-]{3,24}$/.test(nombre)) throw fallo(400, 'El usuario debe tener de 3 a 24 letras, números, puntos o guiones, sin espacios ni acentos.');
  if (typeof clave !== 'string' || clave.length < 6 || clave.length > 200) throw fallo(400, 'La contraseña debe tener al menos 6 caracteres.');
  return { nombre, clave };
}

module.exports = { consulta, hashClave, comprobarClave, FALSO, abrirSesion, usuarioDe, cerrarSesion, cuerpo, responder, ruta, fallo, validar, MAX };
