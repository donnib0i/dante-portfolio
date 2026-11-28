// Minimal static file server for Railway (no dependencies).
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PORT = process.env.PORT || 3000;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
  '.pdf': 'application/pdf',
  '.woff2': 'font/woff2',
};

http.createServer((req, res) => {
  // A malformed escape like "/%E0%A4%A" makes decodeURIComponent throw; answer 400
  // instead of letting it crash the process.
  let url;
  try {
    url = decodeURIComponent((req.url || '/').split('?')[0]);
  } catch {
    res.writeHead(400).end('Bad Request');
    return;
  }
  let file = path.join(ROOT, url === '/' ? 'index.html' : url);

  // never serve outside the project directory
  // (compare against ROOT + separator so a sibling like "/app-old" can't pass for "/app")
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) {
    res.writeHead(403).end('Forbidden');
    return;
  }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
    file = path.join(file, 'index.html');
  }
  // Allowlist, not denylist: only index.html and files under assets/ are public.
  // realpath collapses case (macOS/Windows), symlinks and trailing-dot tricks first,
  // so "/SERVER.JS" or a dotfile can never slip through.
  let real = null;
  try { real = fs.realpathSync.native(file); } catch { /* missing: falls through to 404 */ }
  const ASSETS = path.join(ROOT, 'assets') + path.sep;
  const allowed = real && (real === path.join(ROOT, 'index.html') ||
    (real.startsWith(ASSETS) && !path.relative(ROOT, real).split(path.sep).some((s) => s.startsWith('.'))));
  let notFound = false;
  if (!allowed || !TYPES[path.extname(file).toLowerCase()]) {
    file = path.join(ROOT, 'index.html'); // unknown path: show the page, but answer 404
    notFound = true;
  }

  const ext = path.extname(file).toLowerCase();
  const headers = {
    'Content-Type': TYPES[ext] || 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    // decide caching from the file actually served, not the requested URL
    'Cache-Control': !notFound && path.relative(ROOT, file).startsWith('assets' + path.sep)
      ? 'public, max-age=31536000, immutable'
      : 'public, max-age=0, must-revalidate',
  };
  res.writeHead(notFound ? 404 : 200, headers);
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => console.log(`portfolio on :${PORT}`));
