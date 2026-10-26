// Recording studio server – runs only on this computer (no dependencies).
//   node tools/studio.mjs        → opens http://localhost:8777/studio/
// Saves recordings into audio/rec/*.m4a + audio/manifest.json (part of the website)
// and keeps a lossless WAV master copy in private/recordings-wav/ (git-ignored).
// "Zverejniť" commits only the audio/ folder and pushes it to GitHub.
import http from 'node:http';
import { readFile, writeFile, mkdir, unlink, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { join, normalize, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const AUDIO = join(ROOT, 'audio');
const REC = join(AUDIO, 'rec');
const MASTER = join(ROOT, 'private', 'recordings-wav');
const MANIFEST = join(AUDIO, 'manifest.json');
const PORT = +(process.env.PORT || 8777);

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.woff2': 'font/woff2', '.m4a': 'audio/mp4', '.wav': 'audio/wav', '.webmanifest': 'application/manifest+json',
};

const run = (cmd, args) => new Promise((resolve) => {
  execFile(cmd, args, { cwd: ROOT }, (err, stdout, stderr) => resolve({ ok: !err, out: (stdout + stderr).trim() }));
});

async function readManifest() {
  try { return JSON.parse(await readFile(MANIFEST, 'utf8')); } catch { return { version: 1, items: {} }; }
}
async function writeManifest(m) {
  m.updated = new Date().toISOString();
  const items = Object.fromEntries(Object.entries(m.items).sort(([a], [b]) => a.localeCompare(b)));
  await writeFile(MANIFEST, JSON.stringify({ ...m, items }, null, 1) + '\n');
}

// "w:š:mašľa:lisp" -> "w_sh_masla_lisp" (ASCII, unique per key)
const TR = { š: 'sh', č: 'ch', ž: 'zh', ť: 'tj', ď: 'dj', ň: 'nj', ľ: 'lj', ĺ: 'lj', ŕ: 'rj' };
const fileBase = (key) => key.replace(/[šžčťďňľĺŕ]/g, (m) => TR[m])
  .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '');

function body(req) {
  return new Promise((resolve, reject) => {
    const chunks = []; let n = 0;
    req.on('data', (c) => { n += c.length; if (n > 20e6) { reject(new Error('too big')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}
const json = (res, code, obj) => { res.writeHead(code, { 'Content-Type': TYPES['.json'], 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); };

async function saveRecording(key, wav) {
  if (!/^(snd|w|y|x):/.test(key) || key.length > 80) throw new Error('bad key');
  if (wav.slice(0, 4).toString() !== 'RIFF') throw new Error('not a WAV file');
  await mkdir(REC, { recursive: true }); await mkdir(MASTER, { recursive: true });
  const base = fileBase(key);
  const wavPath = join(MASTER, base + '.wav');
  await writeFile(wavPath, wav);
  const name = `${base}.${Date.now().toString(36)}.m4a`;
  const r = await run('/usr/bin/afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '96000', wavPath, join(REC, name)]);
  if (!r.ok) throw new Error('afconvert: ' + r.out);
  const m = await readManifest();
  const old = m.items[key];
  m.items[key] = 'rec/' + name;
  await writeManifest(m);
  if (old && old !== m.items[key]) await unlink(join(AUDIO, old)).catch(() => {});
  return m.items[key];
}

async function deleteRecording(key) {
  const m = await readManifest();
  const old = m.items[key];
  if (old) {
    delete m.items[key];
    await writeManifest(m);
    await unlink(join(AUDIO, old)).catch(() => {});
    await unlink(join(MASTER, fileBase(key) + '.wav')).catch(() => {});
  }
}

async function gitStatus() {
  const r = await run('git', ['status', '--porcelain', '--', 'audio']);
  return r.ok ? r.out.split('\n').filter(Boolean).length : -1;
}

async function publish() {
  const steps = [];
  const add = await run('git', ['add', '--all', '--', 'audio']); steps.push(add.out);
  const pending = await gitStatus();
  const staged = await run('git', ['diff', '--cached', '--name-only', '--', 'audio']);
  if (!staged.out) return { ok: true, out: 'Nič nové na zverejnenie.' };
  const n = staged.out.split('\n').filter(Boolean).length;
  const c = await run('git', ['commit', '-m', `Nahrávky vzorov: ${n} zmenených súborov`, '--', 'audio']); steps.push(c.out);
  if (!c.ok) return { ok: false, out: steps.join('\n') };
  const p = await run('git', ['push']); steps.push(p.out);
  return { ok: p.ok, out: steps.filter(Boolean).join('\n'), pending };
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/api/manifest') return json(res, 200, await readManifest());
    if (url.pathname === '/api/status') return json(res, 200, { pending: await gitStatus() });
    if (url.pathname === '/api/rec') {
      const key = url.searchParams.get('key') || '';
      if (req.method === 'PUT') return json(res, 200, { file: await saveRecording(key, await body(req)) });
      if (req.method === 'DELETE') { await deleteRecording(key); return json(res, 200, { ok: true }); }
    }
    if (url.pathname === '/api/publish' && req.method === 'POST') return json(res, 200, await publish());

    // static files from the project folder (never the private folder)
    let p = decodeURIComponent(url.pathname);
    if (p.endsWith('/')) p += 'index.html';
    const file = normalize(join(ROOT, p));
    if (!file.startsWith(ROOT) || file.includes(`${ROOT}/private`) || file.includes('/.git')) { res.writeHead(403); return res.end(); }
    if (!existsSync(file) || !(await stat(file)).isFile()) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(await readFile(file));
  } catch (e) {
    json(res, 500, { error: String(e.message || e) });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  const url = `http://localhost:${PORT}/studio/`;
  console.log(`\n  Nahrávacie štúdio beží: ${url}\n  (Okno terminálu nechajte otvorené. Ukončenie: Ctrl+C)\n`);
  if (!process.env.NO_OPEN) run('open', [url]);
});
