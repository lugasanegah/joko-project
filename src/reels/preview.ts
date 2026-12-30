import type { ReelsEngine } from './ReelsEngine';

async function soundtrack(reels: ReelsEngine) {
  if (reels.episode.silent) return;
  const { id, beats } = reels.episode;
  const path = '/reels/' + id;
  const response = await fetch(path + '.json', { cache: 'no-cache' });
  if (!response.ok) return;
  const { durations, narration, version, pauses } = await response.json();
  if (beats.length !== narration.length || beats.some((b, i) =>
    b.narration !== narration[i] || b.tailPauseSec !== pauses[i] || !Number.isFinite(durations[b.id]) || durations[b.id] <= 0)) return;
  reels.setVoiceDurations(durations);
  const audio = new Audio(path + '.m4a?v=' + encodeURIComponent(version));
  audio.preload = 'auto';
  return audio;
}

export async function startPreview(reels: ReelsEngine, canvas: HTMLCanvasElement, clean: boolean) {
  const [audio] = await Promise.all([soundtrack(reels).catch(() => undefined), reels.ready()]);
  const params = new URLSearchParams(location.search);
  reels.showGrid = !clean && params.get('grid') === '1';
  const scene = params.get('scene');
  const start = reels.episode.silent ? reels.episode.beats.findIndex(b => b.id === scene) : 0;
  let position = reels.starts[start] ?? 0;
  let paused = false;
  let audible = false;
  let last = performance.now();
  const bar = document.createElement('div');
  bar.className = 'reel-controls';
  function button(label: string, action: () => void) {
    const btn = document.createElement('button');
    btn.textContent = label;
    btn.onclick = action;
    bar.append(btn);
    return btn;
  }
  const play = button('Jeda', () => {
    paused = !paused;
    play.textContent = paused ? 'Putar' : 'Jeda';
    if (audible && audio) {
      if (paused) audio.pause();
      else void audio.play().catch(mute);
    }
  });
  const sound = button('Nyalakan suara', () => {
    if (!audio || audible) return mute();
    audio.currentTime = position;
    audible = true;
    sound.textContent = 'Bisukan';
    if (!paused) void audio.play().catch(mute);
  });
  function mute() {
    audible = false;
    audio?.pause();
    sound.textContent = 'Nyalakan suara';
  }
  sound.hidden = !audio;
  if (audio) {
    audio.onerror = () => { mute(); sound.hidden = true; };
    audio.onended = restart;
  }
  function restart() {
    position = 0;
    if (reels.episode.silent) seek.value = '0';
    if (audio && audible) {
      audio.currentTime = 0;
      if (!paused) void audio.play().catch(mute);
    }
    reels.seek(0);
  }
  button('Ulang', restart);
  const seek = document.createElement('input');
  if (reels.episode.silent) {
    seek.type = 'range';
    seek.setAttribute('aria-label', 'Posisi adegan');
    seek.min = '0';
    seek.max = String(reels.duration);
    seek.step = '0.05';
    seek.value = String(position);
    seek.oninput = () => {
      position = Number(seek.value);
      reels.seek(position);
    };
    bar.prepend(seek);
    const scenes = document.createElement('select');
    scenes.setAttribute('aria-label', 'Pilih adegan');
    scenes.add(new Option('Ke adegan…', ''));
    for (const [id, label] of Object.entries({
      awal: 'Menanam padi', bapak: 'Kenangan Bapak', sunyi: 'Gemericik air', sepi: 'Joko beristirahat', bibit: 'Jarak bibit', rantang: 'Rantang', lurus: 'Kepala miring', laras: 'Laras tiba',
      bertiga: 'Duduk bertiga', sapa: 'Sapaan Laras', minggu: 'Minggu pertama', tumbuh: 'Padi tumbuh', panen: 'Panen', jerami: 'Oyen',
      pangku: 'Pangkuan Joko', gurau: 'Gurauan Mbah', ikut: 'Ke halaman', jemur: 'Menjaga gabah', sayang: 'Oyen manja', pilih: 'Pilihan',
    })) {
      const index = reels.episode.beats.findIndex(b => b.id === id);
      if (index >= 0) scenes.add(new Option(label, String(reels.starts[index])));
    }
    scenes.onchange = () => {
      if (!scenes.value) return;
      position = Number(scenes.value);
      seek.value = scenes.value;
      reels.seek(position);
      scenes.selectedIndex = 0;
    };
    bar.append(scenes);
  }
  if (!clean) canvas.after(bar);
  function frame(now: number) {
    if (!paused) {
      position = audible && audio ? audio.currentTime : position + Math.min(0.1, (now - last) / 1000);
      if (!audible && position >= reels.duration) position = 0;
      reels.seek(position);
    }
    if (reels.episode.silent) seek.value = String(position);
    last = now;
    requestAnimationFrame(frame);
  }
  reels.seek(position);
  requestAnimationFrame(frame);
}
