import { io } from 'socket.io-client';
import type {
  ChatEventPayload,
  ConnectionStatusPayload,
  GiftEventPayload,
  LikeEventPayload,
} from '../types';
import { ARENA_TITLE } from './types';
import { LittleFighterEngine } from './LittleFighterEngine';

export function startLittleFighterMode(canvas: HTMLCanvasElement, isObs: boolean): void {
  document.title = `${ARENA_TITLE.series} · ${ARENA_TITLE.act} — ${ARENA_TITLE.title}`;
  const engine = new LittleFighterEngine(canvas);
  engine.start();

  const panel = document.getElementById('dev-panel');
  const socket = io();
  let testIdx = 1;

  const logList = document.createElement('ul');
  const addLog = (msg: string) => {
    const li = document.createElement('li');
    li.textContent = `[${new Date().toLocaleTimeString('id-ID', { hour12: false })}] ${msg}`;
    logList.prepend(li);
    while (logList.children.length > 25) logList.lastElementChild?.remove();
  };

  let statusBadge: HTMLSpanElement | null = null;

  if (panel && !isObs) {
    panel.classList.add('arena-panel');
    logList.id = 'event-log';
    panel.innerHTML = `
      <h2>${ARENA_TITLE.series} · ${ARENA_TITLE.act}</h2>
      <div class="status-row">
        <span id="lf-badge" class="badge badge-idle">Disconnected</span>
        <button id="lf-audio" type="button" class="secondary">🔊 BGM &amp; SFX: ON</button>
        <a href="./" style="font-size:12px;color:#ffda82;">Mode Cerita</a>
      </div>
      <form id="lf-connect" class="control-group">
        <label for="lf-user">TikTok Username (sedang LIVE)</label>
        <div class="input-row">
          <input id="lf-user" type="text" placeholder="contoh: username_live" />
          <button type="submit">Connect</button>
        </div>
        <button id="lf-disconnect" type="button" class="secondary">Disconnect</button>
      </form>
      <div class="control-group">
        <div class="input-row">
          <button type="button" id="lf-skip-lobby">Mulai ronde sekarang</button>
          <button type="button" id="lf-reset" class="secondary">Ulang opening</button>
        </div>
        <label class="checkbox-row"><input id="lf-crowd" type="checkbox" checked /> Penonton otomatis</label>
      </div>
      <section aria-labelledby="lf-summon-title">
        <h3 id="lf-summon-title">Simulasi summon (30 / 60 poin)</h3>
        <div class="lf-summons">
          <button type="button" id="lf-summon-mpus">Oyen (Joko)<small>Doughnut 30</small></button>
          <button type="button" id="lf-summon-karto">Karto (Joko)<small>60 poin</small></button>
          <button type="button" id="lf-summon-bandit">Bandit (Sura)<small>Doughnut 30</small></button>
          <button type="button" id="lf-summon-penjudi">Penjudi (Sura)<small>60 poin</small></button>
        </div>
      </section>
      <section aria-labelledby="lf-gift-title">
        <h3 id="lf-gift-title">Simulasi gift (tray LIVE ID)</h3>
        <div class="input-row">
          <select id="lf-gift-team" aria-label="Kubu pengirim">
            <option value="joko">Kubu Joko</option>
            <option value="sura">Kubu Sura</option>
          </select>
          <select id="lf-gift" aria-labelledby="lf-gift-title">
            <option value="Rose" data-coins="1" data-repeat="1">🌹 Rose · 1 koin (+1 pasukan)</option>
            <option value="Rose" data-coins="1" data-repeat="10">🌹 Rose ×10 · 10 koin (+4 pasukan)</option>
            <option value="Heart Me" data-coins="1" data-repeat="1">❤️ Heart Me · 1 koin (Pulih markas)</option>
            <option value="Heart Me" data-coins="1" data-repeat="10">❤️ Heart Me ×10 · 10 koin (Heal tim)</option>
            <option value="Nusantara Coin" data-coins="1" data-repeat="1">🪙 Nusantara Coin · 1 koin (Item LF2)</option>
            <option value="Rosa" data-coins="10" data-repeat="1">🥀 Rosa · 10 koin (+3 pasukan)</option>
            <option value="I love you" data-coins="10" data-repeat="1">💕 I love you · 10 koin (+3 pasukan)</option>
            <option value="Doughnut" data-coins="30" data-repeat="1">🍩 Doughnut · 30 koin (Oyen/Bandit)</option>
            <option value="Hat and Mustache" data-coins="99" data-repeat="1">🤠 Hat &amp; Mustache · 99 koin (Paket)</option>
            <option value="Corgi" data-coins="299" data-repeat="1">🐶 Corgi · 299 koin (Lencana)</option>
            <option value="Money Gun" data-coins="500" data-repeat="1">💵 Money Gun · 500 koin (Sorotan)</option>
            <option value="Galaxy" data-coins="1000" data-repeat="1">🌌 Galaxy · 1.000 koin (Sultan)</option>
          </select>
          <button type="button" id="lf-send-gift">Simulasikan</button>
        </div>
      </section>
      <div class="log-box">
        <h3>Aktivitas arena</h3>
      </div>
    `;
    panel.querySelector('.log-box')?.append(logList);
    statusBadge = panel.querySelector<HTMLSpanElement>('#lf-badge');

    const audioBtn = panel.querySelector<HTMLButtonElement>('#lf-audio');
    audioBtn?.addEventListener('click', () => {
      const next = !engine.audio.enabled;
      engine.audio.setEnabled(next);
      audioBtn.textContent = next ? '🔊 BGM & SFX: ON' : '🔇 BGM & SFX: OFF';
    });

    panel.querySelector<HTMLFormElement>('#lf-connect')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = panel.querySelector<HTMLInputElement>('#lf-user')?.value.trim() ?? '';
      if (!username) return;
      await fetch('/api/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username }),
      });
    });

    panel.querySelector('#lf-disconnect')?.addEventListener('click', async () => {
      await fetch('/api/disconnect', { method: 'POST' });
    });

    const simulateGift = (giftName: string, diamondCount: number, team: 'joko' | 'sura', repeatCount = 1) => {
      const idx = testIdx++;
      const uniqueId = 'sim_' + idx;
      const user = { userId: String(idx), uniqueId, nickname: uniqueId };
      // Route through the exact same chat + gift payload pipeline as TikTok LIVE
      engine.onChat({ user, comment: team === 'joko' ? 'joko' : 'preman', timestamp: Date.now() });
      const totalDiamonds = diamondCount * repeatCount;
      engine.onGift({
        user,
        eventId: `sim_evt_${idx}_${Date.now()}`,
        giftId: idx,
        giftName,
        giftType: repeatCount > 1 ? 1 : 0,
        repeatCount,
        repeatEnd: true,
        diamondCount,
        totalDiamonds,
        timestamp: Date.now(),
      });
      const queued = engine.battle.intermissionTimer > 0;
      const note = queued ? ' Dititipkan ke meter saat ronde mulai.' : '';
      addLog(`Simulasi @${uniqueId} · ${giftName} (${totalDiamonds} koin) untuk ${team === 'joko' ? 'Joko' : 'Sura'}.${note}`);
    };
    panel.querySelector('#lf-summon-mpus')?.addEventListener('click', () => simulateGift('Doughnut', 30, 'joko'));
    panel.querySelector('#lf-summon-karto')?.addEventListener('click', () => simulateGift('Doughnut', 30, 'joko', 2));
    panel.querySelector('#lf-summon-bandit')?.addEventListener('click', () => simulateGift('Doughnut', 30, 'sura'));
    panel.querySelector('#lf-summon-penjudi')?.addEventListener('click', () => simulateGift('Doughnut', 30, 'sura', 2));

    const giftTeamSelect = panel.querySelector<HTMLSelectElement>('#lf-gift-team')!;
    const giftSelect = panel.querySelector<HTMLSelectElement>('#lf-gift')!;
    panel.querySelector('#lf-send-gift')?.addEventListener('click', () => {
      const selected = giftSelect.selectedOptions[0];
      const team = giftTeamSelect.value === 'sura' ? 'sura' : 'joko';
      simulateGift(selected.value, Number(selected.dataset.coins), team, Number(selected.dataset.repeat ?? 1));
    });

    panel.querySelector('#lf-skip-lobby')?.addEventListener('click', () => {
      if (engine.battle.intermissionTimer > 0) {
        engine.battle.startNextRoundNow();
        addLog(`LOBBY SKIP: Ronde ${engine.battle.wave} langsung dimulai!`);
      } else {
        addLog('Pertarungan sudah berjalan.');
      }
    });

    const crowd = panel.querySelector<HTMLInputElement>('#lf-crowd')!;
    crowd.checked = engine.battle.autoCrowd;
    crowd.addEventListener('change', () => {
      engine.battle.autoCrowd = crowd.checked;
    });

    panel.querySelector('#lf-reset')?.addEventListener('click', () => {
      engine.battle.reset();
      addLog('Antrean ronde pertama dibuka kembali selama 5 menit.');
    });
  }

  socket.on('tiktok:status', (payload: ConnectionStatusPayload) => {
    if (statusBadge) {
      statusBadge.className = `badge badge-${payload.status}`;
      statusBadge.textContent =
        payload.status === 'connected'
          ? `Connected: @${payload.username}`
          : payload.status === 'connecting'
            ? `Connecting: @${payload.username}...`
            : payload.status;
    }
    addLog(`Status: ${payload.status}`);
  });

  socket.on('tiktok:chat', (payload: ChatEventPayload) => {
    engine.onChat(payload);
    addLog(`CHAT @${payload.user.uniqueId}: ${payload.comment}`);
  });

  socket.on('tiktok:like', (payload: LikeEventPayload) => {
    engine.onLike(payload);
    addLog(`LIKE @${payload.user.uniqueId} (+${payload.likeCount})`);
  });

  socket.on('tiktok:gift', (payload: GiftEventPayload) => {
    engine.onGift(payload);
    addLog(`GIFT @${payload.user.uniqueId}: ${payload.giftName} (+${payload.totalDiamonds})`);
  });
}
