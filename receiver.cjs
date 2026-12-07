// Tiny token-protected local HTTP receiver: a browser on another machine POSTs resized photos, this saves them to disk.
// Usage: node receiver.cjs <token(16+ chars)> [saveDir] ; listens on 127.0.0.1:3197. Stop it when done.
const http = require('http'), fs = require('fs'), path = require('path');
const TOKEN = process.argv[2]; if (!TOKEN || TOKEN.length < 16) { console.error('token required (16+ chars)'); process.exit(1); }
const ROOT = process.argv[3] || path.join(process.cwd(), 'received');
fs.mkdirSync(ROOT, { recursive: true });
const safe = s => String(s).replace(/[\\:*?"<>|\x00-\x1f]/g, '_').replace(/\.\.+/g, '_').slice(0, 120).trim() || '_';
let n = 0;
http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'content-type,x-path,x-name');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  if (req.method === 'OPTIONS') { res.end(); return; }
  if (req.method !== 'POST' || !req.url.startsWith('/' + TOKEN + '/')) { res.statusCode = 404; res.end(); return; }
  const chunks = []; let size = 0;
  req.on('data', c => { size += c.length; if (size > 8e6) req.destroy(); else chunks.push(c); });
  req.on('end', () => {
    try {
      const kind = req.url.slice(TOKEN.length + 2);
      if (kind === 'meta') { fs.writeFileSync(path.join(ROOT, 'manifest.json'), Buffer.concat(chunks)); res.end('ok'); return; }
      const parts = decodeURIComponent(req.headers['x-path'] || '').split('/').map(safe);
      const dir = path.join(ROOT, ...parts); fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, safe(decodeURIComponent(req.headers['x-name'] || 'x')) + '.jpg'), Buffer.concat(chunks));
      n++; if (n % 100 === 0) console.log(new Date().toISOString(), n);
      res.end('ok');
    } catch (e) { res.statusCode = 500; res.end(String(e.message)); }
  });
}).listen(3197, '127.0.0.1', () => console.log('listening 3197'));
