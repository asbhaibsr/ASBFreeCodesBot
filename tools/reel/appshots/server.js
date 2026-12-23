/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
// Reel ke liye ASLI Mini App (static/index.html) ko demo data ke saath chalata hai — screenshots isi se bante hain.
// Koi asli user / token / database nahi. Sirf GitHub Actions / local me: node server.js  (port 8899)
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..', '..', 'static');
const CFG = {bot_username: 'ASBFreeCodesBot', bot_link: 'https://t.me/ASBFreeCodesBot', channel_link: 'https://t.me/asbfreecodes', google_client_id: ''};
let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').replace('/*__CONFIG__*/{}', JSON.stringify(CFG));
html = html.replace('<head>', '<head><script>window.__asbTest=1;</script>');
const ICONS = JSON.parse(fs.readFileSync(path.join(ROOT, 'icons.json'), 'utf8'));
const APP = () => JSON.parse(fs.readFileSync(path.join(__dirname, 'app.json'), 'utf8'));
const CONTEST = {ok: true, wk: 'W', prize: 1000, min_min: 30, rows: [{name: 'Arsad K', min: 412, lv: 96}, {name: 'Rahul', min: 288, lv: 51}, {name: 'Priya S', min: 173, lv: 40}, {name: 'Vikram', min: 61, lv: 9}], last: {name: 'Rahul', wk: 'W0'}};
http.createServer((req, res) => {
  let body = ''; req.on('data', c => body += c); req.on('end', () => {
    const j = o => { res.writeHead(200, {'Content-Type': 'application/json'}); res.end(JSON.stringify(o)); };
    const u = req.url.split('?')[0];
    if (u === '/' || u === '/index.html' || u === '/tn/games') { res.writeHead(200, {'Content-Type': 'text/html'}); return res.end(html); }
    const ic = /^\/icons\/([a-z0-9_]+)\.webp$/.exec(u);
    if (ic) { if (!ICONS[ic[1]]) { res.writeHead(404); return res.end(); } res.writeHead(200, {'Content-Type': 'image/webp'}); return res.end(Buffer.from(ICONS[ic[1]], 'base64')); }
    if (u === '/api/app') return j(Object.assign({ok: true}, APP()));
    if (u === '/api/games/contest') return j(Object.assign({ends_at: new Date(Date.now() + 2 * 864e5).toISOString()}, CONTEST));
    if (u === '/api/post/feed') return j({ok: true, posts: [], more: false});
    if (u.startsWith('/api/')) return j({ok: false, error: 'demo'});
    const u2 = u.replace(/^\/spin\//, '/Spin/');
    const f = path.join(ROOT, u2.replace(/^(\/play\/[a-z0-9_]+)\.v[0-9-]+\.(js|mp3)$/, '$1.$2'));
    if (f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isFile()) { res.writeHead(200); return res.end(fs.readFileSync(f)); }
    res.writeHead(404); res.end('nf');
  });
}).listen(+process.env.PORT || 8899, '127.0.0.1');
