# Catodo-95 en Vercel (con cuentas y progreso en la red)

Esta rama (`vercel`) es el mismo juego que `main` más un pequeño servidor:

- Los jugadores pueden **crear una cuenta** (usuario y contraseña) desde el escritorio del juego, en **Copia en la red**.
- El progreso se **guarda en una base de datos Postgres** (Neon) y se recupera en cualquier dispositivo entrando con la misma cuenta.
- Sin cuenta, el juego funciona igual que siempre y guarda solo en el navegador.
- Abierto como archivo (`index.html` con doble clic) no hay servidor: la Copia en la red no aparece.

## Desplegar (una vez)

1. **Crea el proyecto en Vercel.** En [vercel.com/new](https://vercel.com/new), importa el repositorio `Catodo-95`.
   - *Framework Preset*: **Other**. No hace falta comando de compilación ni directorio de salida.
   - Pulsa **Deploy**. El primer despliegue sale de `main`; lo cambiamos en el paso 2.
2. **Usa esta rama.** En el proyecto: **Settings → Environments → Production → Branch Tracking** (o **Settings → Git → Production Branch**, según la versión del panel), pon `vercel`.
3. **Conecta la base de datos.** En el proyecto: pestaña **Storage → Create Database → Neon** (Serverless Postgres). Acepta el plan gratuito y **conéctala al proyecto** en todos los entornos. Vercel añade sola la variable `DATABASE_URL`.
4. **Vuelve a desplegar.** **Deployments → … → Redeploy** (o sube cualquier commit a la rama `vercel`). Las variables nuevas solo se aplican en despliegues nuevos.
5. **Prueba.** Abre la web, haz doble clic en **Copia en la red**, crea una cuenta y juega una noche. Abre la web en otro navegador o en el móvil, entra con la misma cuenta y sigue donde lo dejaste.

Las tablas se crean solas en la primera petición. No hay que ejecutar nada en la base de datos.

## Qué hay en esta rama además del juego

| Archivo | Qué hace |
| --- | --- |
| `api/registro.js` | `POST /api/registro`: crea la cuenta y abre sesión |
| `api/entrar.js` | `POST /api/entrar`: abre sesión. 8 intentos fallidos seguidos bloquean la cuenta 15 minutos |
| `api/salir.js` | `POST /api/salir`: cierra la sesión de ese navegador |
| `api/yo.js` | `GET /api/yo`: quién ha iniciado sesión |
| `api/progreso.js` | `GET` y `POST /api/progreso`: lee y guarda la copia del progreso, con número de versión |
| `lib/servidor.js` | Base de datos, contraseñas, sesiones y validación |
| `js/nube.js` | En el navegador: sube y baja el progreso, y pregunta qué hacer si dos dispositivos no coinciden |
| `js/apps/cuenta.js` | La ventana **Copia en la red** dentro del escritorio |
| `vercel.json` | Impide que el código del servidor y las pruebas se descarguen como archivos sueltos |

## Cómo funciona la sincronización

- El juego sigue guardando en el navegador (`localStorage`). Unos segundos después de cada cambio, `js/nube.js` sube una copia de todas las claves `catodo.*` a la cuenta.
- Cada copia tiene un **número de versión**. Al guardar, el navegador dice sobre qué versión trabajaba. Si otro dispositivo guardó antes, el servidor responde con su copia y el juego pregunta: **La de la red**, **La de aquí** o **Luego**.
- Al entrar en un dispositivo sin partida, se descarga la de la cuenta. Si el dispositivo ya tenía otra partida, también pregunta.
- **Borrar todo** (Este equipo → Sistema) con la sesión abierta vacía también la copia de la red.

## Seguridad

- Las contraseñas se guardan con **scrypt** y sal; nunca en claro.
- La sesión es un token aleatorio en una cookie `HttpOnly`, `Secure` y `SameSite=Lax`. En la base de datos solo se guarda su hash.
- Las peticiones que cambian datos exigen JSON, así que un formulario de otra web no puede usarlas.
- No hay recuperación de contraseña (no se pide correo). Para borrar una cuenta a mano: `delete from usuarios where nombre = '...';` en la consola SQL de Neon (borra también sus sesiones y su progreso).

## Probar en local

Hace falta Node 20 o más y un Postgres (vale el de Neon o uno local).

```bash
npm install
```

```bash
DATABASE_URL=postgres://usuario:clave@localhost:5432/catodo npm run dev
```

Abre `http://localhost:3000`. Para las pruebas (núcleo del juego y backend):

```bash
DATABASE_URL=postgres://usuario:clave@localhost:5432/catodo npm test
```
