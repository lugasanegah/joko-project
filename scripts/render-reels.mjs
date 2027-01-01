#!/usr/bin/env node
/**
 * One-command Episodic Cinematic Reels / TikTok Marketing Renderer!
 * Usage: node scripts/render-reels.mjs [ep01] [output.mp4]
 *
 * Silent episodes bypass all voice, music and audio publishing steps.
 * 1) Extracts episode narration script from ReelsEngine
 * 2) Generates Indonesian neural narrator voiceover (edge-tts id-ID-ArdiNeural)
 *    — or uses custom human dubber files placed in reels-voice/<ep>/<beat_id>.{wav,mp3}
 * 3) Injects exact voiceover durations into ReelsEngine for frame-accurate sync
 * 4) Renders clean 9:16 720x1280 @ 24fps frames (NO game HUD clutter!)
 * 5) Auto-ducks Nusantara BGM under narrator voiceover & encodes H.264 MP4 + AAC!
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
const EPISODE_ID = process.argv[2] ?? 'ep01';
const OUTPUT_DIR = path.join(ROOT, 'output');
const OUTPUT_MP4 = path.resolve(
  process.argv[3] ?? path.join(OUTPUT_DIR, `joko-reels-${EPISODE_ID}.mp4`),
);
const CUSTOM_VOICE_DIR = process.env.REELS_VOICE_DIR
  ? path.resolve(process.env.REELS_VOICE_DIR)
  : path.join(ROOT, 'reels-voice', EPISODE_ID);
const EDGE_TTS_BIN = path.join(ROOT, '.venv-tts', 'bin', 'edge-tts');
const CHROME_BIN = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const FPS = 24;

const WORK_DIR = fs.mkdtempSync(path.join(os.tmpdir(), `joko-reels-${EPISODE_ID}-`));
const FRAMES_DIR = path.join(WORK_DIR, 'frames');
const VOICE_DIR = path.join(WORK_DIR, 'voice');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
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
    } catch {}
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
  fs.mkdirSync(FRAMES_DIR, { recursive: true });
  fs.mkdirSync(VOICE_DIR, { recursive: true });
  fs.mkdirSync(path.dirname(OUTPUT_MP4), { recursive: true });

  console.log(`=== RENDERING REELS EPISODE: ${EPISODE_ID} ===`);
  console.log('1/5 Compiling native macOS AVFoundation MP4 encoder...');
  const muxBin = path.join(WORK_DIR, 'mux-mp4');
  execFileSync('swiftc', ['-O', path.join(__dirname, 'mux-mp4.swift'), '-o', muxBin], {
    stdio: 'inherit',
  });

  console.log('2/5 Starting local static server & Headless Chrome...');
  const { server, port } = await startStaticServer();
  const debugPort = 19422 + Math.floor(Math.random() * 400);
  const profileDir = path.join(WORK_DIR, 'chrome-profile');
  fs.mkdirSync(profileDir, { recursive: true });

  const chrome = spawn(
    CHROME_BIN,
    [
      '--headless=new',
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${profileDir}`,
      '--window-size=720,1280',
      '--disable-gpu-sandbox',
      '--no-first-run',
      `http://127.0.0.1:${port}/?reels=1&ep=${EPISODE_ID}&record=1`,
    ],
    { stdio: 'ignore' },
  );

  try {
    const { ws, send } = await connectCdp(debugPort);
    await send('Runtime.enable');

    let ready = false;
    for (let i = 0; i < 120; i++) {
      ready = await evalJs(send, 'Boolean(window.__reelsApi && window.__reelsApi.isReady())');
      if (ready) break;
      await sleep(200);
    }
    if (!ready) throw new Error('Reels assets did not finish loading');

    const episode = await evalJs(send, 'window.__reelsApi.getEpisode()');
    if (episode.id !== EPISODE_ID) throw new Error('Unknown episode ' + EPISODE_ID);
    let voiceDurations = {};
    if (episode.narrationTrack) {
      console.log('3/5 Using pre-recorded narration.');
    } else if (episode.silent) {
      console.log('3/5 Silent episode, skipping all audio processing.');
    } else {
      console.log('3/5 Preparing narration...');
      if (process.env.REELS_VOICE_DIR) {
        // A local-only render must never accidentally call an external TTS service.
        for (const { id } of episode.beats) {
          if (!['wav', 'mp3', 'm4a'].some(ext => fs.existsSync(path.join(CUSTOM_VOICE_DIR, id + '.' + ext)))) {
            throw new Error('Missing local dub for ' + id);
          }
        }
      }
      const episodeJsonPath = path.join(WORK_DIR, 'episode.json');
      fs.writeFileSync(episodeJsonPath, JSON.stringify(episode, null, 2));

      execFileSync(
        'python3',
        [
          path.join(__dirname, 'build-reels-audio.py'),
          'tts',
          episodeJsonPath,
          VOICE_DIR,
          CUSTOM_VOICE_DIR,
          EDGE_TTS_BIN,
        ],
        { stdio: 'inherit' },
      );

      voiceDurations = JSON.parse(
        fs.readFileSync(path.join(VOICE_DIR, 'voice_durations.json'), 'utf8'),
      );
      await evalJs(send, `window.__reelsApi.setVoiceDurations(${JSON.stringify(voiceDurations)})`);
    }

    console.log(`4/5 Capturing clean 9:16 Reels frames (${FPS}fps)...`);
    const limit = Math.ceil(episode.beats.reduce((sum, beat) =>
      sum + Math.max(voiceDurations[beat.id] || 0, beat.fallbackDurationSec)
        + beat.tailPauseSec + (beat.cliffhanger?.extraSeconds ?? 0) + 1, 0));
    const dt = 1 / FPS;
    let frameIndex = 0;
    let totalElapsed = 0;
    let lastBeat = '';
    const previewTargets = new Set();
    let finished = false;

    while (frameIndex < FPS * limit) {
      const { state, dataUrl } = await evalJs(
        send,
        `({ state: window.__reelsApi.step(${frameIndex ? dt : 0}), dataUrl: window.__reelsApi.captureDataUrl(0.90) })`,
      );
      totalElapsed = state.elapsed;
      const base64 = dataUrl.split(',')[1];
      const buf = Buffer.from(base64, 'base64');
      fs.writeFileSync(
        path.join(FRAMES_DIR, `frame_${String(frameIndex).padStart(6, '0')}.jpg`),
        buf,
      );

      if (state.beatId !== lastBeat) {
        console.log(
          `  t=${state.elapsed.toFixed(1)}s | beat ${state.beatIndex + 1}/${state.totalBeats} (${state.beatId})`,
        );
        lastBeat = state.beatId;
      }

      if (process.argv[4] && state.progress >= 0.5 && !previewTargets.has(state.beatId)) {
        fs.mkdirSync(process.argv[4], { recursive: true });
        fs.writeFileSync(path.join(process.argv[4], 'reels_' + state.beatId + '.jpg'), buf);
        previewTargets.add(state.beatId);
      }
      frameIndex++;
      finished = state.done;
      if (finished) break;
    }

    if (!finished) throw new Error('Episode exceeded expected duration, refusing truncated export');
    console.log(`5/5 Encoding MP4 (${totalElapsed.toFixed(1)}s)...`);
    const wavPath = episode.silent ? '-' : path.join(WORK_DIR, 'reels_master.wav');
    if (episode.narrationTrack) {
      execFileSync('afconvert', ['-f', 'WAVE', '-d', 'LEI16@44100', '-c', '2',
        path.join(ROOT, 'public', episode.narrationTrack), wavPath]);
    } else if (!episode.silent) {
      const audioCues = await evalJs(send, 'window.__reelsApi.getAudioCues()');
      const cuesPath = path.join(WORK_DIR, 'audio_cues.json');
      fs.writeFileSync(cuesPath, JSON.stringify(audioCues, null, 2));
      execFileSync(
        'python3',
        [
          path.join(__dirname, 'build-reels-audio.py'),
          'mix',
          cuesPath,
          VOICE_DIR,
          String(totalElapsed),
          wavPath,
        ],
        { stdio: 'inherit' },
      );
    }
    ws.close();

    execFileSync(muxBin, [FRAMES_DIR, wavPath, OUTPUT_MP4, String(FPS)], { stdio: 'inherit' });
    if (!episode.silent && !episode.narrationTrack && process.env.REELS_WEB_AUDIO === '1') {
      const target = path.join(ROOT, 'public', 'reels', episode.id);
      const temp = path.join(WORK_DIR, 'master.m4a');
      execFileSync('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '128000', wavPath, temp]);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.copyFileSync(temp, target + '.m4a');
      fs.writeFileSync(target + '.json', JSON.stringify({
        version: Date.now(), durations: voiceDurations,
        narration: episode.beats.map(b => b.narration),
        pauses: episode.beats.map(b => b.tailPauseSec),
      }, null, 2) + '\n');
    }
    const sizeMb = (fs.statSync(OUTPUT_MP4).size / (1024 * 1024)).toFixed(2);
    console.log(`DONE! Reels Episode ${EPISODE_ID} (${totalElapsed.toFixed(1)}s, ${sizeMb} MB) -> ${OUTPUT_MP4}`);
  } finally {
    chrome.kill('SIGKILL');
    server.close();
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => {
    try {
      fs.rmSync(WORK_DIR, { recursive: true, force: true });
    } catch {}
  });
