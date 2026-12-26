import './styles.css';
import { io } from 'socket.io-client';
import { GameEngine } from './game/GameEngine';
import type {
  ChatEventPayload,
  ConnectionStatusPayload,
  GiftEventPayload,
  LikeEventPayload,
} from './types';

const params = new URLSearchParams(window.location.search);
const isObsMode = params.get('obs') === '1' || params.get('clean') === '1';
if (isObsMode) {
  document.body.classList.add('obs-mode');
}

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const badge = document.getElementById('connection-badge') as HTMLSpanElement;
const connectForm = document.getElementById('connect-form') as HTMLFormElement;
const usernameInput = document.getElementById('username-input') as HTMLInputElement;
const disconnectBtn = document.getElementById('disconnect-btn') as HTMLButtonElement;
const safeZoneToggle = document.getElementById('safe-zone-toggle') as HTMLInputElement;
const eventLog = document.getElementById('event-log') as HTMLUListElement;

const engine = new GameEngine(canvas);
engine.setShowSafeZone(!isObsMode && safeZoneToggle.checked);
engine.start();

function appendLog(text: string): void {
  const item = document.createElement('li');
  item.textContent = `[${new Date().toLocaleTimeString()}] ${text}`;
  eventLog.prepend(item);
  while (eventLog.children.length > 40) {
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
    `GIFT @${payload.user.uniqueId}: ${payload.giftName} x${payload.repeatCount} (${payload.totalDiamonds} koin)`,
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

document.querySelectorAll<HTMLButtonElement>('[data-sim]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const type = btn.dataset.sim;
    await fetch('/api/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type }),
    });
  });
});
