#!/usr/bin/env node
/**
 * Captures 4 fast V2 visual verification screenshots (Transition, Char Intro Zoom,
 * Grounded 16:10 Stage + Bottom Live Panel, and Joko vs Everybody Coup Crowd).
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');
const OUT_DIR = process.argv[2] || path.join(ROOT, 'output');
const CHROME_BIN = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      const filePath = path.join(DIST_DIR, cleanUrl === '/' ? 'index.html' : cleanUrl);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end();
        return;
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function connectCdp(debugPort) {
  for (let i = 0; i < 40; i++) {
    try {
      const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json`)).json();
      const page = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page) {
        const ws = new WebSocket(page.webSocketDebuggerUrl);
        await new Promise((res, rej) => {
          ws.addEventListener('open', res, { once: true });
          ws.addEventListener('error', rej, { once: true });
        });
        let id = 1;
        const pending = new Map();
        ws.addEventListener('message', (ev) => {
          const m = JSON.parse(ev.data.toString());
          if (m.id && pending.has(m.id)) {
            const p = pending.get(m.id);
            pending.delete(m.id);
            m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result);
          }
        });
        const send = (method, params = {}) =>
          new Promise((resolve, reject) => {
            const mid = id++;
            pending.set(mid, { resolve, reject });
            ws.send(JSON.stringify({ id: mid, method, params }));
          });
        return { ws, send };
      }
    } catch {}
    await sleep(200);
  }
  throw new Error('CDP connect failed');
}

const evalJs = async (send, expr) => {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  return r.result?.value;
};

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const { server, port } = await startServer();
  const debugPort = 19555 + Math.floor(Math.random() * 200);
  const profileDir = path.join(ROOT, '.video-tmp-preview');
  fs.rmSync(profileDir, { recursive: true, force: true });
  fs.mkdirSync(profileDir, { recursive: true });

  const chrome = spawn(CHROME_BIN, [
    '--headless=new',
    `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${profileDir}`,
    '--window-size=720,1280',
    '--disable-gpu-sandbox',
    `http://127.0.0.1:${port}/?cinema=golden_short&record=1`,
  ], { stdio: 'ignore' });

  try {
    const { ws, send } = await connectCdp(debugPort);
    await send('Runtime.enable');
    for (let i = 0; i < 100; i++) {
      if (await evalJs(send, 'Boolean(window.__cinemaApi && window.__cinemaApi.isReady())')) break;
      await sleep(200);
    }

    const saved = {};
    const saveShot = async (name) => {
      const url = await evalJs(send, 'window.__cinemaApi.captureDataUrl(0.92)');
      const outPath = path.join(OUT_DIR, name);
      fs.writeFileSync(outPath, Buffer.from(url.split(',')[1], 'base64'));
      saved[name] = true;
      console.log('Saved', outPath);
    };

    // Fast-step in 0.25s increments to grab our 4 key V2 showcase moments!
    for (let i = 0; i < 1400; i++) {
      const st = await evalJs(send, 'window.__cinemaApi.step(0.25)');
      if (st.phase === 'transition' && st.section === 1 && !saved['v2_01_transition.jpg'] && st.elapsed > 4.2) {
        await saveShot('v2_01_transition.jpg');
      }
      if (st.phase === 'char_intro' && st.section === 3 && !saved['v2_02_laras_intro.jpg'] && st.elapsed > 26) {
        await evalJs(send, 'window.__cinemaApi.step(1.2)');
        await saveShot('v2_02_laras_intro.jpg');
      }
      if (st.phase === 'scene_intro' && st.section === 9 && !saved['v2_03_pasar_crowd.jpg']) {
        await evalJs(send, 'window.__cinemaApi.step(1.5)');
        await saveShot('v2_03_pasar_crowd.jpg');
      }
      if (st.phase === 'scene_intro' && st.section === 33 && !saved['v2_04_istana_crowd.jpg']) {
        await evalJs(send, 'window.__cinemaApi.step(1.5)');
        await saveShot('v2_04_istana_crowd.jpg');
        break;
      }
    }
    ws.close();
  } finally {
    chrome.kill('SIGKILL');
    server.close();
    fs.rmSync(profileDir, { recursive: true, force: true });
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
