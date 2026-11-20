// Minimal static file server for `semak.sh`: serves a folder, logs every response status >= 400 to a file, so the zip
// check can prove the unpacked game asks for nothing that is missing (PRD H9 "no 404"). Usage: node layan.mjs <root> <port> <log>
import { createServer } from 'node:http';
import { appendFileSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';

const [akar, port, log] = process.argv.slice(2);
const jenis = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
};

createServer((req, res) => {
  const laluan = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname);
  let fail = normalize(join(akar, laluan));
  try {
    if (!fail.startsWith(normalize(akar))) throw new Error('outside root');
    if (statSync(fail).isDirectory()) fail = join(fail, 'index.html');
    const isi = readFileSync(fail);
    res.writeHead(200, { 'Content-Type': jenis[extname(fail)] ?? 'application/octet-stream' });
    res.end(isi);
  } catch {
    if (!laluan.endsWith('/favicon.ico')) appendFileSync(log, `404 ${laluan}\n`);
    res.writeHead(404).end();
  }
}).listen(Number(port), '127.0.0.1');
