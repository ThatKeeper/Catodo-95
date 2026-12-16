/* Pruebas del backend contra una base de datos de verdad.
   Uso:  DATABASE_URL=postgres://... node test/api.test.js   (sin DATABASE_URL, se saltan) */
const assert = require('assert'), { spawn } = require('child_process'), path = require('path');
if (!process.env.DATABASE_URL) { console.log('Sin DATABASE_URL: se saltan las pruebas del backend.'); process.exit(0); }
const PUERTO = 3100 + Math.floor(Math.random() * 500), BASE = `http://localhost:${PUERTO}`;
const servidor = spawn(process.execPath, [path.join(__dirname, '..', 'tools', 'servidor-dev.js')], { env: { ...process.env, PORT: PUERTO }, stdio: 'pipe' });
// un "navegador" con su propia cookie
const cliente = () => {
  let cookie = '';
  return async (metodo, ruta, cuerpo, tipo = 'application/json') => {
    const r = await fetch(BASE + ruta, { method: metodo, headers: { ...(cuerpo !== undefined ? { 'Content-Type': tipo } : {}), ...(cookie ? { Cookie: cookie } : {}) }, body: cuerpo === undefined ? undefined : typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo) });
    const c = r.headers.get('set-cookie'); if (c) cookie = c.split(';')[0].endsWith('=') ? '' : c.split(';')[0];
    return { codigo: r.status, datos: await r.json().catch(() => null), cookie: c };
  };
};
let ok = 0;
const prueba = async (nombre, fn) => { try { await fn(); ok++; console.log('ok   ' + nombre); } catch (e) { console.log('FALLA ' + nombre + '\n  ' + e.message); process.exitCode = 1; } };
(async () => {
  for (let i = 0; i < 50; i++) { try { await fetch(BASE + '/api/yo'); break; } catch { await new Promise(r => setTimeout(r, 100)); } }
  const nombre = 'prueba_' + Date.now().toString(36), a = cliente(), b = cliente();
  await prueba('crear cuenta, cookie segura y sin la contraseña en la respuesta', async () => {
    const r = await a('POST', '/api/registro', { usuario: nombre.toUpperCase(), clave: 'secreto123' });
    assert.strictEqual(r.codigo, 201); assert.strictEqual(r.datos.usuario, nombre);
    assert.match(r.cookie, /HttpOnly/); assert.match(r.cookie, /SameSite=Lax/);
    assert.ok(!JSON.stringify(r.datos).includes('secreto'));
  });
  await prueba('no se repiten usuarios ni se aceptan datos malos', async () => {
    assert.strictEqual((await b('POST', '/api/registro', { usuario: nombre, clave: 'otraclave' })).codigo, 409);
    assert.strictEqual((await b('POST', '/api/registro', { usuario: 'a b', clave: 'otraclave' })).codigo, 400);
    assert.strictEqual((await b('POST', '/api/registro', { usuario: 'valido', clave: '123' })).codigo, 400);
    assert.strictEqual((await b('POST', '/api/registro', 'usuario=x&clave=y', 'application/x-www-form-urlencoded')).codigo, 415, 'un formulario de otra web no puede crear cuentas');
  });
  await prueba('sin sesión no hay progreso', async () => {
    assert.strictEqual((await b('GET', '/api/yo')).datos.usuario, null);
    assert.strictEqual((await b('GET', '/api/progreso')).codigo, 401);
  });
  await prueba('entrar desde otro dispositivo', async () => {
    assert.strictEqual((await b('POST', '/api/entrar', { usuario: nombre, clave: 'mal' + 'clave' })).codigo, 401);
    const r = await b('POST', '/api/entrar', { usuario: nombre, clave: 'secreto123' });
    assert.strictEqual(r.codigo, 200);
    assert.strictEqual((await b('GET', '/api/yo')).datos.usuario, nombre);
  });
  await prueba('guardar y leer el progreso, con versiones', async () => {
    assert.deepStrictEqual((await a('GET', '/api/progreso')).datos.datos, null);
    let r = await a('POST', '/api/progreso', { datos: { 'catodo.casa': '{"noches":1}' }, base: 0 });
    assert.strictEqual(r.codigo, 200); assert.strictEqual(r.datos.version, 1);
    r = await a('POST', '/api/progreso', { datos: { 'catodo.casa': '{"noches":2}' }, base: 1 });
    assert.strictEqual(r.datos.version, 2);
    r = await b('GET', '/api/progreso');
    assert.strictEqual(r.datos.version, 2); assert.strictEqual(r.datos.datos['catodo.casa'], '{"noches":2}');
  });
  await prueba('si dos dispositivos guardan a la vez, el segundo recibe la copia del servidor', async () => {
    const r = await b('POST', '/api/progreso', { datos: { 'catodo.casa': '{"noches":9}' }, base: 1 });
    assert.strictEqual(r.codigo, 409); assert.strictEqual(r.datos.version, 2); assert.strictEqual(r.datos.datos['catodo.casa'], '{"noches":2}');
  });
  await prueba('solo se guardan claves del juego', async () => {
    assert.strictEqual((await a('POST', '/api/progreso', { datos: { 'otra.cosa': 'x' }, base: 2 })).codigo, 400);
    assert.strictEqual((await a('POST', '/api/progreso', { datos: { 'catodo.x': 5 }, base: 2 })).codigo, 400);
  });
  await prueba('salir cierra la sesión', async () => {
    assert.strictEqual((await a('POST', '/api/salir', {})).codigo, 200);
    assert.strictEqual((await a('GET', '/api/yo')).datos.usuario, null);
    assert.strictEqual((await b('GET', '/api/yo')).datos.usuario, nombre, 'el otro dispositivo sigue dentro');
  });
  await prueba('8 intentos fallidos bloquean la cuenta un rato', async () => {
    const c = cliente();
    for (let i = 0; i < 8; i++) await c('POST', '/api/entrar', { usuario: nombre, clave: 'incorrecta' + i });
    assert.strictEqual((await c('POST', '/api/entrar', { usuario: nombre, clave: 'secreto123' })).codigo, 429);
  });
  console.log(`\n${ok} pruebas del backend superadas`);
  servidor.kill();
})();
