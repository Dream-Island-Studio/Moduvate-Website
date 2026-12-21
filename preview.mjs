import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { renderHome } from './scripts/render-home.mjs';

const types = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  svg: 'image/svg+xml',
  webp: 'image/webp',
  woff2: 'font/woff2',
  png: 'image/png',
};
createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  const route = path.slice(1);
  const file = path === '/' ? 'index.html' : /^(impressum|datenschutz|agb)$/.test(route) ? route + '.html' : route;
  try {
    if (!/^(index\.html|(impressum|datenschutz|agb)\.html|(?:style|startseite)\.css|einsatzbereiche\.js|favicon\.svg|assets\/[\w-]+\.(svg|webp|woff2|png))$/.test(file)) throw new Error();
    const data = file === 'index.html'
      ? await renderHome()
      : await readFile(new URL(file.endsWith('.png') ? file + '.b64' : file, import.meta.url));
    res.writeHead(200, {'Content-Type': types[file.split('.').pop()], 'Cache-Control': 'no-store'});
    res.end(file.endsWith('.png') ? Buffer.from(data.toString(), 'base64') : data);
  } catch {
    res.writeHead(404);
    res.end();
  }
}).listen(4173, '127.0.0.1', () => console.log('http://127.0.0.1:4173'));
