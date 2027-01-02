import { io } from 'socket.io-client';
import type {
  ChatEventPayload,
  ConnectionStatusPayload,
  GiftEventPayload,
  LikeEventPayload,
} from '../types';
import { LittleFighterEngine } from './LittleFighterEngine';

export function startLittleFighterMode(canvas: HTMLCanvasElement, isObs: boolean): void {
  const giftCat = new URLSearchParams(window.location.search).get('mpus') === 'gift';
  const engine = new LittleFighterEngine(canvas, giftCat ? 'gift' : 'support');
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
    panel.innerHTML = `
      <h2>Little Fighter • Pasar Solo</h2>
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
        <label>Simulasi Penonton &amp; 4 Tier Gift TikTok</label>
        <div class="sim-buttons">
          <button type="button" id="lf-join-joko">👤 Ketik "Joko"</button>
          <button type="button" id="lf-join-sura">💀 Ketik "Preman"</button>
          <button type="button" id="lf-gift-t1">🌹 T1 Rose (1 koin)</button>
          <button type="button" id="lf-gift-t2">🍩 T2 Donut (30 koin)</button>
          <button type="button" id="lf-gift-t3">🎩 T3 Corgi Revive (100)</button>
          <button type="button" id="lf-gift-t4">🌌 T4 Galaxy SULTAN (1000)</button>
          <button type="button" id="lf-gift-sura">🍦 Gift Preman Sura (30)</button>
          <button type="button" id="lf-like">❤️ Like (+Heal)</button>
          <button type="button" id="lf-drop-item">📦 Drop Item LF2</button>
          <button type="button" id="lf-joko-aji">✨ Joko: Aji Raga</button>
          <button type="button" id="lf-joko-baja">💨 Joko: Hantaman Baja</button>
          <button type="button" id="lf-joko-tirta">🌊 Joko: Tirta Suci</button>
          <button type="button" id="lf-joko-murka">🔥 Joko: Murka Rakyat</button>
          <button type="button" id="lf-sura-raga">🛡️ Sura: Raga Abadi</button>
          <button type="button" id="lf-sura-murka">🌋 Sura: Murka Jagat</button>
          <button type="button" id="lf-sura-renggut">🩸 Sura: Renggut Sukma</button>
          <button type="button" id="lf-sura-titah">👑 Sura: Titah Ketua</button>
          <button type="button" id="lf-summon-karto">👴 Summon Mbah Karto</button>
          <button type="button" id="lf-karto-doa">🌿 Karto: Doa Sesepuh</button>
          <button type="button" id="lf-karto-tongkat">⚡ Karto: Hentakan Tongkat</button>
          <button type="button" id="lf-karto-jerat">🪢 Karto: Tanah Leluhur (5s)</button>
          ${giftCat ? `
          <button type="button" id="lf-summon-mpus">🐱 Summon Si Oyen</button>
          <button type="button" id="lf-mpus-cakar">🐾 Oyen: Cakar Kilat</button>
          <button type="button" id="lf-mpus-meong">😼 Oyen: Meong Pemikat</button>
          <button type="button" id="lf-mpus-semangat">🐟 Oyen: Semangat Oyen</button>
          ` : ''}
          <button type="button" id="lf-skip-lobby" class="secondary">⏭️ Skip Antrian 2m</button>
          <button type="button" id="lf-crowd" class="secondary">🤖 Auto-Crowd: ON</button>
          <button type="button" id="lf-reset" class="secondary">🔄 Reset Ronde</button>
        </div>
      </div>
      <div class="log-box">
        <h3>Live Brawl Log</h3>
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

    panel.querySelector('#lf-join-joko')?.addEventListener('click', () => {
      const name = `penonton_${testIdx++}`;
      engine.battle.handleChatComment(name, 'joko');
      addLog(`SIM CHAT @${name}: joko`);
    });

    panel.querySelector('#lf-join-sura')?.addEventListener('click', () => {
      const name = `preman_${testIdx++}`;
      engine.battle.handleChatComment(name, 'preman');
      addLog(`SIM CHAT @${name}: preman`);
    });

    panel.querySelector('#lf-gift-t1')?.addEventListener('click', () => {
      const name = `rose_${testIdx++}`;
      engine.battle.onGift(name, 'Rose', 1, 'joko');
      addLog(`SIM T1 GIFT @${name}: Rose (1 koin)`);
    });

    panel.querySelector('#lf-gift-t2')?.addEventListener('click', () => {
      const name = `donut_${testIdx++}`;
      engine.battle.onGift(name, 'Donut', 30, 'joko');
      addLog(`SIM T2 GIFT @${name}: Donut Pasukan (30 koin)`);
    });

    panel.querySelector('#lf-gift-t3')?.addEventListener('click', () => {
      const name = `corgi_${testIdx++}`;
      engine.battle.onGift(name, 'Corgi', 100, 'joko');
      addLog(`SIM T3 GIFT @${name}: Corgi Revive+Jurus (100 koin)`);
    });

    panel.querySelector('#lf-gift-t4')?.addEventListener('click', () => {
      const name = `sultan_${testIdx++}`;
      engine.battle.onGift(name, 'Galaxy', 1000, 'joko');
      addLog(`SIM T4 SULTAN @${name}: Galaxy (1000 koin)`);
    });

    panel.querySelector('#lf-gift-sura')?.addEventListener('click', () => {
      const name = `boss_preman_${testIdx++}`;
      engine.battle.onGift(name, 'Ice Cream', 30, 'sura');
      addLog(`SIM GIFT SURA @${name}: Ice Cream Pasukan Preman (30 koin)`);
    });

    panel.querySelector('#lf-like')?.addEventListener('click', () => {
      const name = `liker_${testIdx++}`;
      engine.battle.onLike(name, 15);
      addLog(`SIM LIKE @${name} (+15)`);
    });

    panel.querySelector('#lf-drop-item')?.addEventListener('click', () => {
      const item = engine.battle.spawnGroundItem();
      addLog(`DROP ITEM: ${item.kind} (durability ${item.durability})`);
    });

    panel.querySelector('#lf-joko-aji')?.addEventListener('click', () => {
      engine.battle.castJokoAjiRaga(true);
      addLog('SKILL JOKO: Aji Raga (+20% HP)');
    });
    panel.querySelector('#lf-joko-baja')?.addEventListener('click', () => {
      engine.battle.castJokoHantamanBaja(true);
      addLog('SKILL JOKO: Hantaman Baja (Wind Wave)');
    });
    panel.querySelector('#lf-joko-tirta')?.addEventListener('click', () => {
      engine.battle.castJokoTirtaSuci(true);
      addLog('SKILL JOKO: Tirta Suci (15s Aura)');
    });
    panel.querySelector('#lf-joko-murka')?.addEventListener('click', () => {
      const count = engine.battle.castJokoMurkaRakyat();
      addLog(`SKILL JOKO: Murka Rakyat (+${count} Warga & Pedagang Solo)`);
    });
    panel.querySelector('#lf-sura-raga')?.addEventListener('click', () => {
      engine.battle.castSuraRagaAbadi(true);
      addLog('SKILL SURA: Raga Abadi (Kebal DMG & Anti-CC 15s)');
    });
    panel.querySelector('#lf-sura-murka')?.addEventListener('click', () => {
      engine.battle.castSuraMurkaJagat(true);
      addLog('SKILL SURA: Murka Jagat (AoE + Stun 3s)');
    });
    panel.querySelector('#lf-sura-renggut')?.addEventListener('click', () => {
      engine.battle.castSuraRenggutSukma(true);
      addLog('SKILL SURA: Renggut Sukma (3x Hit 150% ATK + 50% Lifesteal + 3% Max HP)');
    });
    panel.querySelector('#lf-sura-titah')?.addEventListener('click', () => {
      const count = engine.battle.castSuraTitahKetua();
      addLog(`SKILL SURA: Titah Ketua (+${count} Preman Pasar)`);
    });
    panel.querySelector('#lf-summon-karto')?.addEventListener('click', () => {
      engine.battle.summonMbahKarto(`sultan_${testIdx++}`);
      addLog('BIG GIFT SUMMON: Mbah Karto turun ke arena!');
    });
    panel.querySelector('#lf-karto-doa')?.addEventListener('click', () => {
      if (!engine.battle.getMbahKarto()) engine.battle.summonMbahKarto();
      engine.battle.castKartoDoaSesepuh(true);
      addLog('SKILL MBAH KARTO: Doa Sesepuh (+25% HP & Cleanse Stun)');
    });
    panel.querySelector('#lf-karto-tongkat')?.addEventListener('click', () => {
      if (!engine.battle.getMbahKarto()) engine.battle.summonMbahKarto();
      engine.battle.castKartoHentakanTongkat(true);
      addLog('SKILL MBAH KARTO: Hentakan Tongkat (160% ATK AoE + KD)');
    });
    panel.querySelector('#lf-karto-jerat')?.addEventListener('click', () => {
      if (!engine.battle.getMbahKarto()) engine.battle.summonMbahKarto();
      engine.battle.castKartoTanahLeluhur(true);
      addLog('SKILL MBAH KARTO: Tanah Leluhur (Ikat musuh 5 detik!)');
    });
    panel.querySelector('#lf-summon-mpus')?.addEventListener('click', () => {
      engine.battle.summonSiMpus(`pecinta_kucing_${testIdx++}`);
      addLog('GIFT SUMMON: Si Oyen turun ke pasar!');
    });
    panel.querySelector('#lf-mpus-cakar')?.addEventListener('click', () => {
      if (!engine.battle.getSiMpus()) engine.battle.summonSiMpus();
      engine.battle.castMpusCakarKilat(true);
      addLog('SKILL SI OYEN: Cakar Kilat (Dash 3 musuh 180% ATK)');
    });
    panel.querySelector('#lf-mpus-meong')?.addEventListener('click', () => {
      if (!engine.battle.getSiMpus()) engine.battle.summonSiMpus();
      engine.battle.castMpusMeongPemikat(true);
      addLog('SKILL SI OYEN: Meong Pemikat (AoE Stun 2,5s)');
    });
    panel.querySelector('#lf-mpus-semangat')?.addEventListener('click', () => {
      if (!engine.battle.getSiMpus()) engine.battle.summonSiMpus();
      engine.battle.castMpusSemangatOyen(true);
      addLog('SKILL SI OYEN: Semangat Oyen (+55% Move & Attack Speed 10s)');
    });
    panel.querySelector('#lf-skip-lobby')?.addEventListener('click', () => {
      if (engine.battle.intermissionTimer > 0) {
        engine.battle.startNextRoundNow();
        addLog(`LOBBY SKIP: Ronde ${engine.battle.wave} langsung dimulai!`);
      } else {
        addLog('Belum masuk fase antrian antar-ronde.');
      }
    });

    const crowdBtn = panel.querySelector<HTMLButtonElement>('#lf-crowd');
    crowdBtn?.addEventListener('click', () => {
      engine.battle.autoCrowd = !engine.battle.autoCrowd;
      crowdBtn.textContent = `🤖 Auto-Crowd: ${engine.battle.autoCrowd ? 'ON' : 'OFF'}`;
    });

    panel.querySelector('#lf-reset')?.addEventListener('click', () => {
      engine.battle.reset();
      addLog('Arena di-reset ke Ronde 1.');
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
