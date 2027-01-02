import './styles.css';
import { io } from 'socket.io-client';
import { GameEngine, WEB_CHOICE_LAYOUT } from './game/GameEngine';
import { startLittleFighterMode } from './little-fighter/setupPanel';
import { ReelsEngine } from './reels/ReelsEngine';
import { startPreview } from './reels/preview';
import type { CinemaMode } from './story/StoryManager';
import type {
  ChatEventPayload,
  ConnectionStatusPayload,
  GiftEventPayload,
  LikeEventPayload,
} from './types';

const params = new URLSearchParams(window.location.search);
const isLittleFighter = params.get('lf') === '1' || params.get('mode') === 'lf';
const isReelsMode = !isLittleFighter && params.get('reels') === '1';
const isObsMode = params.get('obs') === '1' || params.get('clean') === '1' || isReelsMode;
const recordMode = params.get('record') === '1';
const rawCinema = params.get('cinema');
const cinemaMode: CinemaMode =
  rawCinema === 'golden_short' || rawCinema === 'golden' ? rawCinema : 'none';
const isWebPlay = params.get('play') === '1' && !isObsMode && !recordMode && cinemaMode === 'none';
if (isObsMode || recordMode) {
  document.body.classList.add('obs-mode');
}
document.body.classList.toggle('web-play-mode', isWebPlay);

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;

if (isLittleFighter) {
  startLittleFighterMode(canvas, isObsMode);
} else if (isReelsMode) {
  document.body.classList.add('reels-mode');
  const episodeId = params.get('ep') ?? 'ep01';
  const reels = new ReelsEngine(canvas, episodeId);
  if (recordMode) {
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = 720;
    exportCanvas.height = 1280;
    const exportCtx = exportCanvas.getContext('2d')!;
    exportCtx.imageSmoothingEnabled = true;
    exportCtx.imageSmoothingQuality = 'high';
    (window as unknown as Record<string, unknown>).__reelsApi = {
      isReady: () => reels.areAssetsLoaded(),
      getEpisode: () => reels.episode,
      setVoiceDurations: (map: Record<string, number>) => reels.setVoiceDurations(map),
      step: (dt: number) => reels.stepFixed(dt),
      captureDataUrl: (quality = 0.90) => {
        exportCtx.drawImage(canvas, 0, 0, exportCanvas.width, exportCanvas.height);
        return exportCanvas.toDataURL('image/jpeg', quality);
      },
      getAudioCues: () => reels.audioCues,
    };
  } else {
    const clean = params.get('obs') === '1' || params.get('clean') === '1';
    void startPreview(reels, canvas, clean).catch(error => {
      console.error(error);
      canvas.insertAdjacentText('afterend', 'Reels gagal dimuat. Coba muat ulang.');
    });
  }
} else {
const badge = document.getElementById('connection-badge') as HTMLSpanElement;
const audioToggle = document.getElementById('audio-toggle') as HTMLButtonElement;
const connectForm = document.getElementById('connect-form') as HTMLFormElement;
const usernameInput = document.getElementById('username-input') as HTMLInputElement;
const disconnectBtn = document.getElementById('disconnect-btn') as HTMLButtonElement;
const safeZoneToggle = document.getElementById('safe-zone-toggle') as HTMLInputElement;
const eventLog = document.getElementById('event-log') as HTMLUListElement;

let syncWebControls = () => {};
const engine = new GameEngine(canvas, () => syncWebControls(), cinemaMode, isWebPlay);
engine.setShowSafeZone(!isObsMode && !recordMode && safeZoneToggle.checked);

const skipButton = document.querySelector<HTMLButtonElement>('#btn-skip-phase')!;
const leftButton = document.querySelector<HTMLButtonElement>('#btn-next-left')!;
const rightButton = document.querySelector<HTMLButtonElement>('#btn-next-right')!;

function chooseWebCard(side: 'left' | 'right'): void {
  const choice = side === 'left' ? engine.story.currentCard.leftChoice : engine.story.currentCard.rightChoice;
  if (!engine.story.chooseCard(side)) return;
  const changes = Object.entries(engine.story.lastImpact!.delta)
    .filter(([, d]) => d !== 0).map(([k, d]) => k + ' ' + (d > 0 ? '+' : '') + d).join(' · ');
  appendLog(`Pilihan ${side === 'left' ? 1 : 2} · ${choice.label} — ${changes}`);
}

if (isWebPlay) {
  badge.textContent = 'Uji rute lokal';
  const playLink = document.querySelector<HTMLAnchorElement>('#web-play-link')!;
  playLink.href = './';
  playLink.textContent = 'Kembali ke mode LIVE';

  const group = document.getElementById('web-choice-cards')!;
  const buttons = WEB_CHOICE_LAYOUT.map(({ side, x, y, w, h }) => {
    const button = group.querySelector<HTMLButtonElement>(`[data-choice-side="${side}"]`)!;
    button.style.left = `${100 * x / canvas.width}%`;
    button.style.top = `${100 * y / canvas.height}%`;
    button.style.width = `${100 * w / canvas.width}%`;
    button.style.height = `${100 * h / canvas.height}%`;
    button.addEventListener('click', () => {
      engine.sound.unlock();
      chooseWebCard(side);
    });
    return button;
  });
  syncWebControls = () => {
    const { phase, currentCard } = engine.story;
    const canChoose = phase === 'voting';
    group.hidden = !canChoose;
    leftButton.disabled = !canChoose;
    rightButton.disabled = !canChoose;
    skipButton.disabled = canChoose || phase === 'ending';
    if (canChoose) {
      buttons[0].setAttribute('aria-label', `Pilihan 1. ${currentCard.leftChoice.label}`);
      buttons[1].setAttribute('aria-label', `Pilihan 2. ${currentCard.rightChoice.label}`);
    }
  };
  syncWebControls();
}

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

const socket = isWebPlay ? null : io();

socket?.on('tiktok:status', (payload: ConnectionStatusPayload) => {
  updateBadge(payload);
  appendLog(`Status: ${payload.status}${payload.message ? ` (${payload.message})` : ''}`);
});

socket?.on('tiktok:chat', (payload: ChatEventPayload) => {
  engine.onChat(payload);
  appendLog(`CHAT @${payload.user.uniqueId}: ${payload.comment}`);
});

socket?.on('tiktok:like', (payload: LikeEventPayload) => {
  engine.onLike(payload);
  appendLog(`LIKE @${payload.user.uniqueId} (+${payload.likeCount})`);
});

socket?.on('tiktok:gift', (payload: GiftEventPayload) => {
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

leftButton.addEventListener('click', () => {
  engine.sound.unlock();
  if (isWebPlay) chooseWebCard('left');
  else engine.story.forceResolveNow('left');
});
rightButton.addEventListener('click', () => {
  engine.sound.unlock();
  if (isWebPlay) chooseWebCard('right');
  else engine.story.forceResolveNow('right');
});
skipButton.addEventListener('click', () => {
  engine.sound.unlock();
  engine.story.forceResolveNow();
});
document.getElementById('btn-reset-run')?.addEventListener('click', () => {
  engine.sound.unlock();
  engine.story.resetRun();
  appendLog('Cerita dimulai lagi dari sawah.');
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
}
