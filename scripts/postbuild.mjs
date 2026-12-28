// Runs after `npm run build`. Angular prerenders /404 to dist/404/index.html;
// Cloudflare's "404-page" handling looks for dist/404.html.
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve(import.meta.dirname, '..', 'dist');
const from = path.join(dist, '404', 'index.html');
if (!fs.existsSync(from)) {
  console.error('postbuild: ' + from + ' is missing. Is the /404 route still prerendered?');
  process.exit(1);
}
fs.copyFileSync(from, path.join(dist, '404.html'));
console.log('postbuild: dist/404.html written');
