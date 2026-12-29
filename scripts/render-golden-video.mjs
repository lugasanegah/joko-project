#!/usr/bin/env node
/**
 * Renders the "Joko: Sang Petani Solo — True Golden Ending" short-story video
 * directly from the live HTML5 GameEngine via Headless Chrome CDP + AVFoundation MP4 muxer.
 */
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');
const WORK_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'joko-golden-render-'));
const FRAMES_DIR = path.join(WORK_DIR, 'frames');
const OUTPUT_DIR = path.join(ROOT, 'output');
const OUTPUT_MP4 = path.resolve(process.argv[2] ?? path.join(OUTPUT_DIR, 'joko-golden-ending-review.mp4'));
const CHROME_BIN = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const FPS = 24;
const ENDING_HOLD_SEC = 6.5;
const MAX_RENDER_SECONDS = 900;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
};

function startStaticServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      const filePath = path.join(DIST_DIR, cleanUrl === '/' ? 'index.html' : cleanUrl);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function connectCdp(debugPort) {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${debugPort}/json`);
      const targets = await res.json();
      const page = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page) {
        const ws = new WebSocket(page.webSocketDebuggerUrl);
        await new Promise((resolve, reject) => {
          ws.addEventListener('open', resolve, { once: true });
          ws.addEventListener('error', reject, { once: true });
        });
        let nextId = 1;
        const pending = new Map();
        ws.addEventListener('message', (ev) => {
          const msg = JSON.parse(ev.data.toString());
          if (msg.id && pending.has(msg.id)) {
            const { resolve, reject } = pending.get(msg.id);
            pending.delete(msg.id);
            if (msg.error) reject(new Error(msg.error.message));
            else resolve(msg.result);
          }
        });
        const send = (method, params = {}) =>
          new Promise((resolve, reject) => {
            const id = nextId++;
            pending.set(id, { resolve, reject });
            ws.send(JSON.stringify({ id, method, params }));
          });
        return { ws, send };
      }
    } catch {
      // retry
    }
    await sleep(200);
  }
  throw new Error('Could not connect to Headless Chrome DevTools');
}

async function evalJs(send, expression) {
  const res = await send('Runtime.evaluate', {
    expression,
    returnByValue: true,
    awaitPromise: true,
  });
  if (res.exceptionDetails) {
    throw new Error(`JS error: ${JSON.stringify(res.exceptionDetails)}`);
  }
  return res.result?.value;
}

async function main() {
  if (fs.existsSync(OUTPUT_MP4)) throw new Error(`Output already exists: ${OUTPUT_MP4}`);
  fs.mkdirSync(FRAMES_DIR, { recursive: true });
  fs.mkdirSync(path.dirname(OUTPUT_MP4), { recursive: true });

  console.log('1/5 Compiling native macOS AVFoundation MP4 encoder...');
  const muxBin = path.join(WORK_DIR, 'mux-mp4');
  execFileSync('swiftc', [
    '-O',
    path.join(__dirname, 'mux-mp4.swift'),
    '-o',
    muxBin,
  ], { stdio: 'inherit' });

  console.log('2/5 Starting local static server & Headless Chrome...');
  const { server, port } = await startStaticServer();
  const debugPort = 19222 + Math.floor(Math.random() * 500);
  const userDataDir = path.join(WORK_DIR, 'chrome-profile');
  fs.mkdirSync(userDataDir, { recursive: true });

  const chrome = spawn(
    CHROME_BIN,
    [
      '--headless=new',
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${userDataDir}`,
      '--window-size=720,1280',
      '--disable-gpu-sandbox',
      '--autoplay-policy=no-user-gesture-required',
      '--no-first-run',
      '--no-default-browser-check',
      `http://127.0.0.1:${port}/?cinema=golden_short&record=1`,
    ],
    { stdio: 'ignore' },
  );

  try {
    const { ws, send } = await connectCdp(debugPort);
    await send('Runtime.enable');

    console.log('3/5 Waiting for all 100+ HD pixel art assets to load...');
    let ready = false;
    for (let i = 0; i < 120; i++) {
      ready = await evalJs(send, 'Boolean(window.__cinemaApi && window.__cinemaApi.isReady())');
      if (ready) break;
      await sleep(250);
    }
    if (!ready) throw new Error('Game assets did not finish loading');

    const dt = 1 / FPS;
    let frameIndex = 0;
    let endingStartedAt = null;
    let totalElapsed = 0;
    let previousSection = null;

    console.log(`4/5 Capturing deterministic ${FPS}fps frames from GameEngine...`);
    while (frameIndex < FPS * MAX_RENDER_SECONDS) {
      const { state, dataUrl } = await evalJs(send, `({
        state: window.__cinemaApi.step(${dt}),
        dataUrl: window.__cinemaApi.captureDataUrl(0.88)
      })`);
      totalElapsed = state.elapsed;
      const base64 = dataUrl.split(',')[1];
      const fname = path.join(FRAMES_DIR, `frame_${String(frameIndex).padStart(6, '0')}.jpg`);
      fs.writeFileSync(fname, Buffer.from(base64, 'base64'));

      if (state.section !== previousSection) {
        console.log(`Section ${state.section} begins at ${totalElapsed.toFixed(1)}s`);
        previousSection = state.section;
      }

      if (frameIndex % (FPS * 10) === 0) {
        console.log(
          `  t=${state.elapsed.toFixed(1)}s | frame=${frameIndex} | phase=${state.phase} | act=${state.act} | sec=${state.section}`,
        );
      }

      if (state.phase === 'ending') {
        if (state.endingNumber !== 35) throw new Error(`Expected Golden Ending #35, reached #${state.endingNumber}`);
        if (endingStartedAt === null) {
          endingStartedAt = state.elapsed;
          console.log(`  ★ Reached Ending #${state.endingNumber} at t=${state.elapsed.toFixed(1)}s — holding ${ENDING_HOLD_SEC}s!`);
        } else if (state.elapsed - endingStartedAt >= ENDING_HOLD_SEC) {
          break;
        }
      }
      frameIndex++;
    }
    if (endingStartedAt === null || totalElapsed - endingStartedAt < ENDING_HOLD_SEC) {
      throw new Error('Rendering stopped before the Golden Ending completed');
    }

    const audioEvents = await evalJs(send, 'window.__cinemaApi.getAudioEvents()');
    const audioJsonPath = path.join(WORK_DIR, 'audio_events.json');
    fs.writeFileSync(audioJsonPath, JSON.stringify(audioEvents, null, 2));
    ws.close();

    console.log(`5/5 Synthesizing synchronized audio (${totalElapsed.toFixed(1)}s) & encoding MP4...`);
    const wavPath = path.join(WORK_DIR, 'soundtrack.wav');
    execFileSync('python3', [
      path.join(__dirname, 'synth-audio.py'),
      audioJsonPath,
      String(totalElapsed),
      wavPath,
    ], { stdio: 'inherit' });

    execFileSync(muxBin, [FRAMES_DIR, wavPath, OUTPUT_MP4, String(FPS)], {
      stdio: 'inherit',
    });

    const stats = fs.statSync(OUTPUT_MP4);
    console.log(`DONE! Saved ${(stats.size / (1024 * 1024)).toFixed(2)} MB -> ${OUTPUT_MP4}`);
  } finally {
    chrome.kill('SIGKILL');
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
}).finally(() => {
  fs.rmSync(WORK_DIR, { recursive: true, force: true });
});
