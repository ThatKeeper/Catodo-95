/* Genera los iconos de Catodo-95 a partir de los SVG de img/:
     img/icono.svg    dibujo grande (48 px o más)
     img/favicon.svg  versión pixel art de 16x16 (para 16 y 32 px, sin suavizar)
   Uso:  node tools/generar-iconos.js
   Necesita Playwright con Chromium (para pasar los SVG a PNG) y Python con Pillow (para el .ico). */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const img = path.join(__dirname, '..', 'img');
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  const pintar = async (svg, n, pixel) => {
    const datos = fs.readFileSync(path.join(img, svg), 'base64');
    await p.setViewportSize({ width: n, height: n });
    await p.setContent(`<html><body style="margin:0;background:transparent"><img src="data:image/svg+xml;base64,${datos}" width="${n}" height="${n}" style="display:block;${pixel ? 'image-rendering:pixelated' : ''}"></body></html>`);
    await p.waitForTimeout(50);
    const f = path.join(img, `icono-${n}.png`);
    await p.screenshot({ path: f, omitBackground: true });
    return f;
  };
  for (const n of [16, 32]) await pintar('favicon.svg', n, true);
  for (const n of [48, 64, 128, 180, 192, 256, 512]) await pintar('icono.svg', n, false);
  await b.close();
  execFileSync('python3', ['-c', `
from PIL import Image
im = {n: Image.open(f'${img}/icono-{n}.png').convert('RGBA') for n in (16, 32, 48, 256)}
im[256].save('${path.join(img, '..', 'favicon.ico')}', sizes=[(16, 16), (32, 32), (48, 48), (256, 256)], append_images=[im[16], im[32], im[48]])
`]);
  console.log('Iconos generados en img/ y favicon.ico');
})();
