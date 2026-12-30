import { choiceCards } from './choiceCards';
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

function installChoices(reels: ReelsEngine, canvas: HTMLCanvasElement, refresh: () => void) {
  const group = document.getElementById('web-choice-cards')!;
  const vote = reels.episode.beats.at(-1)?.cliffhanger;
  if (!vote) return;
  reels.previewChoice = 0;
  const buttons = group.querySelectorAll('button');
  for (const card of choiceCards) {
    const btn = buttons[card.number - 1];
    btn.style.left = 100 * card.x / canvas.width + '%';
    btn.style.top = 100 * card.y / canvas.height + '%';
    btn.style.width = 100 * card.w / canvas.width + '%';
    btn.style.height = 100 * card.h / canvas.height + '%';
    btn.setAttribute('aria-label', card.number + '. ' + vote[card.label]);
    btn.onclick = () => {
      reels.previewChoice = card.number;
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button === btn)));
      refresh();
    };
  }
  return (active: boolean) => {
    if (group.hidden === !active) return;
    group.hidden = !active;
    reels.previewChoice = 0;
    buttons.forEach(btn => btn.setAttribute('aria-pressed', 'false'));
  };
}

export async function startPreview(reels: ReelsEngine, canvas: HTMLCanvasElement, clean: boolean) {
  const [audio] = await Promise.all([soundtrack(reels).catch(() => undefined), reels.ready()]);
  const params = new URLSearchParams(location.search);
  reels.showGrid = !clean && params.get('grid') === '1';
  const scene = params.get('scene');
  const start = reels.episode.beats.findIndex(b => b.id === scene);
  let position = reels.starts[start] ?? 0;
  const showChoices = clean ? undefined : installChoices(reels, canvas, render);
  function render() {
    const frame = reels.seek(position);
    showChoices?.(frame.beatIndex === frame.totalBeats - 1);
  }
  let paused = false;
  let audible = false;
  // An existing narration track may end before the extended choice screen.
  const hasAudioAtPosition = () => audio && (!Number.isFinite(audio.duration) || position < audio.duration);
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
    if (paused && position >= reels.duration) restart();
    paused = !paused;
    play.textContent = paused ? 'Putar' : 'Jeda';
    if (audible && audio) {
      if (paused) audio.pause();
      else if (hasAudioAtPosition()) void audio.play().catch(mute);
    }
  });
  const sound = button('Nyalakan suara', () => {
    if (!audio || audible) return mute();
    audio.currentTime = position;
    audible = true;
    sound.textContent = 'Bisukan';
    if (!paused && hasAudioAtPosition()) void audio.play().catch(mute);
  });
  function mute() {
    audible = false;
    audio?.pause();
    sound.textContent = 'Nyalakan suara';
  }
  sound.hidden = !audio;
  if (audio) {
    audio.onerror = () => { mute(); sound.hidden = true; };
  }
  function finish() {
    if (!showChoices) return restart();
    position = reels.duration;
    paused = true;
    play.textContent = 'Putar';
    audio?.pause();
    render();
  }
  function restart() {
    position = 0;
    if (reels.episode.silent) seek.value = '0';
    if (audio && audible) {
      audio.currentTime = 0;
      if (!paused) void audio.play().catch(mute);
    }
    render();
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
      render();
    };
    bar.prepend(seek);
    const scenes = document.createElement('select');
    scenes.setAttribute('aria-label', 'Pilih adegan');
    scenes.add(new Option('Ke adegan…', ''));
    for (const [id, label] of Object.entries({
      pembuka: 'Pembuka',
      awal: 'Menanam padi', bapak: 'Kenangan Bapak', sunyi: 'Gemericik air', sepi: 'Joko beristirahat', bibit: 'Jarak bibit', rantang: 'Rantang', lurus: 'Kepala miring', laras: 'Laras tiba',
      malu: 'Tatapan Laras', bertiga: 'Duduk bertiga', sapa: 'Sapaan Laras', minggu: 'Minggu pertama', tumbuh: 'Padi tumbuh',
      panen: 'Panen', jerami: 'Suara dari jerami', mpus: 'Oyen keluar dari jerami',
      pangku: 'Pangkuan Joko', gurau: 'Gurauan Mbah', ikut: 'Ke halaman', jemur: 'Menjaga gabah', sayang: 'Oyen manja', pilih: 'Pilihan',
    })) {
      const index = reels.episode.beats.findIndex(b => b.id === id);
      if (index >= 0) scenes.add(new Option(label, String(reels.starts[index])));
    }
    scenes.onchange = () => {
      if (!scenes.value) return;
      position = Number(scenes.value);
      seek.value = scenes.value;
      render();
      scenes.selectedIndex = 0;
    };
    bar.append(scenes);
  }
  if (!clean) canvas.after(bar);
  function frame(now: number) {
    if (!paused) {
      position = audible && audio && !audio.ended && hasAudioAtPosition()
        ? audio.currentTime : position + Math.min(0.1, (now - last) / 1000);
      if (position >= reels.duration) finish();
      else render();
    }
    if (reels.episode.silent) seek.value = String(position);
    last = now;
    requestAnimationFrame(frame);
  }
  render();
  requestAnimationFrame(frame);
}
