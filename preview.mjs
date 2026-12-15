import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const types = {
  html:'text/html; charset=utf-8', js:'text/javascript; charset=utf-8',
  css:'text/css; charset=utf-8', svg:'image/svg+xml', webp:'image/webp',
  woff2:'font/woff2', txt:'text/plain; charset=utf-8',
};
createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  const file = path === '/' ? 'index.html' : path.slice(1);
  try {
    if (!/^(index\.html|style\.css|(app|modules|calculator|planner)\.js|assets\/[\w-]+\.(svg|webp|woff2|txt))$/.test(file)) throw Error();
    const data = await readFile(new URL(file,import.meta.url));
    res.writeHead(200, {'Content-Type':types[file.split('.').pop()], 'Cache-Control':'no-store'});
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end();
  }
}).listen(4173,'127.0.0.1',() => console.log('http://127.0.0.1:4173'));
