import './styles.css';
import { io } from 'socket.io-client';
import { GameEngine } from './game/GameEngine';
import type { CinemaMode } from './story/StoryManager';
import type {
  ChatEventPayload,
  ConnectionStatusPayload,
  GiftEventPayload,
  LikeEventPayload,
} from './types';

const params = new URLSearchParams(window.location.search);
const isObsMode = params.get('obs') === '1' || params.get('clean') === '1';
const recordMode = params.get('record') === '1';
const rawCinema = params.get('cinema');
const cinemaMode: CinemaMode =
  rawCinema === 'golden_short' || rawCinema === 'golden' ? rawCinema : 'none';
if (isObsMode || recordMode) {
  document.body.classList.add('obs-mode');
}

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const badge = document.getElementById('connection-badge') as HTMLSpanElement;
const audioToggle = document.getElementById('audio-toggle') as HTMLButtonElement;
const connectForm = document.getElementById('connect-form') as HTMLFormElement;
const usernameInput = document.getElementById('username-input') as HTMLInputElement;
const disconnectBtn = document.getElementById('disconnect-btn') as HTMLButtonElement;
const safeZoneToggle = document.getElementById('safe-zone-toggle') as HTMLInputElement;
const eventLog = document.getElementById('event-log') as HTMLUListElement;

const engine = new GameEngine(canvas, undefined, cinemaMode);
engine.setShowSafeZone(!isObsMode && !recordMode && safeZoneToggle.checked);

if (recordMode) {
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = 720;
  exportCanvas.height = 1280;
  const exportCtx = exportCanvas.getContext('2d')!;
  exportCtx.imageSmoothingEnabled = true;
  exportCtx.imageSmoothingQuality = 'high';

  // Deterministic frame-by-frame recording API for headless Chrome video export
  (window as unknown as Record<string, unknown>).__cinemaApi = {
    isReady: () => engine.areAssetsLoaded(),
    step: (dt: number) => {
      engine.stepFixed(dt);
      return {
        phase: engine.story.phase,
        elapsed: engine.getElapsed(),
        section: engine.story.state.section,
        act: engine.story.state.act,
        endingNumber: engine.story.activeEnding?.number ?? null,
      };
    },
    captureDataUrl: (quality = 0.88) => {
      exportCtx.drawImage(canvas, 0, 0, exportCanvas.width, exportCanvas.height);
      return exportCanvas.toDataURL('image/jpeg', quality);
    },
    getAudioEvents: () => engine.audioEvents,
  };
} else {
  engine.start();
}

// Unlock Web Audio smoothly on first user interaction
const unlockOnce = () => {
  engine.sound.unlock();
  window.removeEventListener('pointerdown', unlockOnce);
};
window.addEventListener('pointerdown', unlockOnce);

audioToggle.addEventListener('click', () => {
  engine.sound.unlock();
  const nextMuted = !engine.sound.isMuted();
  engine.sound.setMuted(nextMuted);
  audioToggle.textContent = nextMuted ? '🔇 Audio OFF' : '🔊 Audio ON';
});

// Interactive 2.5D parallax on pointer hover/drag
canvas.addEventListener('pointermove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const normX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  engine.setPointerParallax(normX);
});
canvas.addEventListener('pointerleave', () => {
  engine.setPointerParallax(0);
});

function appendLog(text: string): void {
  const item = document.createElement('li');
  item.textContent = `[${new Date().toLocaleTimeString()}] ${text}`;
  eventLog.prepend(item);
  while (eventLog.children.length > 45) {
    eventLog.lastElementChild?.remove();
  }
}

function updateBadge(payload: ConnectionStatusPayload): void {
  badge.className = `badge badge-${payload.status}`;
  if (payload.status === 'connected') {
    badge.textContent = `Connected: @${payload.username}`;
  } else if (payload.status === 'connecting') {
    badge.textContent = `Connecting: @${payload.username}...`;
  } else if (payload.status === 'error') {
    badge.textContent = `Error: ${payload.message ?? 'Gagal konek'}`;
  } else {
    badge.textContent = payload.status === 'disconnected' ? 'Disconnected' : 'Idle';
  }
}

const socket = io();

socket.on('tiktok:status', (payload: ConnectionStatusPayload) => {
  updateBadge(payload);
  appendLog(`Status: ${payload.status}${payload.message ? ` (${payload.message})` : ''}`);
});

socket.on('tiktok:chat', (payload: ChatEventPayload) => {
  engine.onChat(payload);
  appendLog(`CHAT @${payload.user.uniqueId}: ${payload.comment}`);
});

socket.on('tiktok:like', (payload: LikeEventPayload) => {
  engine.onLike(payload);
  appendLog(`LIKE @${payload.user.uniqueId} (+${payload.likeCount})`);
});

socket.on('tiktok:gift', (payload: GiftEventPayload) => {
  engine.onGift(payload);
  appendLog(
    `GIFT @${payload.user.uniqueId}: ${payload.giftName} x${payload.repeatCount} (+${payload.totalDiamonds} poin)`,
  );
});

connectForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = usernameInput.value.trim();
  if (!username) return;
  await fetch('/api/connect', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username }),
  });
});

disconnectBtn.addEventListener('click', async () => {
  await fetch('/api/disconnect', { method: 'POST' });
});

safeZoneToggle.addEventListener('change', () => {
  engine.setShowSafeZone(safeZoneToggle.checked);
});

document.getElementById('btn-next-left')?.addEventListener('click', () => {
  engine.sound.unlock();
  engine.story.forceResolveNow('left');
});
document.getElementById('btn-next-right')?.addEventListener('click', () => {
  engine.sound.unlock();
  engine.story.forceResolveNow('right');
});
document.getElementById('btn-skip-phase')?.addEventListener('click', () => {
  engine.sound.unlock();
  engine.story.forceResolveNow();
});
document.getElementById('btn-reset-run')?.addEventListener('click', () => {
  engine.sound.unlock();
  engine.story.resetRun();
  appendLog('Run baru dimulai (Section 1 / 36).');
});

document.querySelectorAll<HTMLButtonElement>('[data-sim]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    engine.sound.unlock();
    const type = btn.dataset.sim;
    const side = btn.dataset.side;
    await fetch('/api/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, side }),
    });
  });
});
