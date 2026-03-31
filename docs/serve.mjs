import { createServer } from 'http';
import { readFile } from 'fs/promises';
import { join, extname, dirname } from 'path';
import { fileURLToPath } from 'url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const PORT = 8788;
const MIME = {
  '.html': 'text/html',
  '.js':   'application/javascript',
  '.wasm': 'application/wasm',
};

createServer(async (req, res) => {
  const url  = req.url === '/' ? '/index.html' : req.url.split('?')[0];
  const file = join(ROOT, url);
  try {
    const data = await readFile(file);
    res.writeHead(200, { 'Content-Type': MIME[extname(file)] ?? 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404); res.end('404 – ' + url);
  }
}).listen(PORT, () => console.log(`Serving docs/ at http://localhost:${PORT}`));
