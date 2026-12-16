/* Servidor de desarrollo: sirve el juego y las funciones de /api igual que Vercel.
   Uso:  DATABASE_URL=postgres://usuario:clave@localhost:5432/catodo node tools/servidor-dev.js
   Luego abre http://localhost:3000 */
const http = require('http'), fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..'), PUERTO = +process.env.PORT || 3000;
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.json': 'application/json', '.md': 'text/plain; charset=utf-8' };
http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname.startsWith('/api/')) {
    const f = path.join(raiz, 'api', path.basename(url.pathname) + '.js');
    if (!fs.existsSync(f)) { res.statusCode = 404; return res.end('{}'); }
    return require(f)(req, res);
  }
  let f = path.join(raiz, decodeURIComponent(url.pathname));
  if (!f.startsWith(raiz) || /node_modules|\.git|\/lib\/|\/api\//.test(f)) { res.statusCode = 404; return res.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!fs.existsSync(f)) { res.statusCode = 404; return res.end('No encontrado'); }
  res.setHeader('Content-Type', TIPOS[path.extname(f)] || 'application/octet-stream');
  fs.createReadStream(f).pipe(res);
}).listen(PUERTO, () => console.log(`Catodo-95 en http://localhost:${PUERTO}`));
