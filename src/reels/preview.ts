import { choiceCards } from './choiceCards';
import type { ReelsEngine } from './ReelsEngine';
import { usesCaptionTiming } from './timeline';

async function soundtrack(reels: ReelsEngine) {
  if (reels.episode.narrationTrack) {
    const audio = new Audio(reels.episode.narrationTrack);
    audio.preload = 'auto';
    return audio;
  }
  if (reels.episode.silent) return;
  const { id, beats } = reels.episode;
  const path = '/reels/' + (reels.episode.soundtrackId ?? id);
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
  const requested = params.get('scene');
  const scene = requested === 'pilih' ? 'kalung' : requested;
  const start = reels.episode.beats.findIndex(b => b.id === scene);
  let position = reels.starts[start] ?? 0;
  const showChoices = clean ? undefined : installChoices(reels, canvas, render);
  function render() {
    const frame = reels.seek(position);
    const beat = reels.episode.beats[frame.beatIndex];
    const black = beat.effect === 'cutToBlack' && frame.speech === 1;
    bar.classList.toggle('reel-quiet', !paused && (beat.mode === 'intertitle' || black));
    showChoices?.(frame.beatIndex === frame.totalBeats - 1);
  }
  const fixed = usesCaptionTiming(reels.episode);
  // Start full narration on a user gesture so autoplay policies can't swallow the opening.
  const recorded = Boolean(audio && reels.episode.narrationTrack && !clean);
  let paused = recorded;
  let audible = recorded;
  if (audio && audible) audio.currentTime = position;
  // An existing narration track may end before the extended choice screen.
  const hasAudioAtPosition = () => audio && (!Number.isFinite(audio.duration) || position < audio.duration);
  let last = performance.now();
  const bar = document.createElement('div');
  bar.className = 'reel-controls';
  bar.classList.toggle('reel-narrated', recorded);
  function button(label: string, action: () => void) {
    const btn = document.createElement('button');
    btn.textContent = label;
    btn.onclick = action;
    bar.append(btn);
    return btn;
  }
  function playAudio() {
    if (!audio || !audible || paused || !hasAudioAtPosition()) return;
    void audio.play().catch(error => {
      if (error.name !== 'AbortError') mute();
    });
  }
  const play = button(paused ? 'Putar' : 'Jeda', () => {
    if (paused && position >= reels.duration) restart();
    paused = !paused;
    play.textContent = paused ? 'Putar' : 'Jeda';
    render();
    if (paused) audio?.pause();
    else playAudio();
  });
  const enableLabel = recorded ? 'Suara' : 'Nyalakan suara';
  const sound = button(audible ? 'Bisukan' : enableLabel, () => {
    if (!audio || audible) return mute();
    audio.currentTime = position;
    audible = true;
    sound.textContent = 'Bisukan';
    playAudio();
  });
  function mute() {
    audible = false;
    audio?.pause();
    sound.textContent = enableLabel;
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
  function seekTo(seconds: number) {
    position = seconds;
    if (fixed) seek.value = String(position);
    if (audio && audible) {
      audio.currentTime = position;
      playAudio();
    }
    render();
  }
  function restart() { seekTo(0); }
  button('Ulang', restart);
  const seek = document.createElement('input');
  if (fixed) {
    seek.type = 'range';
    seek.setAttribute('aria-label', 'Posisi adegan');
    seek.min = '0';
    seek.max = String(reels.duration);
    seek.step = '0.05';
    seek.value = String(position);
    seek.oninput = () => seekTo(Number(seek.value));
    bar.prepend(seek);
    const scenes = document.createElement('select');
    scenes.setAttribute('aria-label', 'Pilih adegan');
    scenes.add(new Option('Ke adegan…', ''));
    for (const [id, label] of Object.entries({
      pembuka: 'Pembuka',
      awal: 'Menanam padi', sunyi: 'Gemericik air', sepi: 'Joko beristirahat', bibit: 'Jarak bibit', rantang: 'Rantang', lurus: 'Kepala miring', laras: 'Laras tiba',
      malu: 'Tatapan Laras', bertiga: 'Duduk bertiga', sapa: 'Sapaan Laras', minggu: 'Minggu pertama', tumbuh: 'Padi tumbuh',
      panen: 'Panen', jerami: 'Suara dari jerami', mpus: 'Oyen keluar dari jerami',
      pangku: 'Pangkuan Joko', gurau: 'Gurauan Mbah', ikut: 'Ke halaman', jemur: 'Menjaga gabah', sayang: 'Oyen manja',
      sisa: 'Menjelang pulang', kalung: 'Kalung Joko', pesan: 'Peringatan Mbah',
      kebakaran: 'Rumah terbakar', sawah: 'Panen bersama Mbah', darmi: 'Bu Darmi di pasar', goda: 'Gurauan Joko',
      sura: 'Bang Sura datang', mendekat: 'Sura mendekati lapak', pukul: 'Pukulan Sura',
      benturan: 'Benturan di meja', putus: 'Kalung terlepas', liontin: 'Sura memungut kalung',
      lambang: 'Isi liontin', surono: 'Nama bapak Joko', kabur: 'Sura meninggalkan pasar',
      luka: 'Laras merawat Joko', rahasia: 'Rahasia Laras',
      telepon: 'Telepon Bang Sura', mustahil: 'Jawaban terakhir',
      makamHook: 'Hook makam', perbaikiKalung: 'Rumah Mbah Karto',
      jatuhLiontin: 'Liontin terjatuh', bentakMbah: 'Mbah Karto membentak',
      malamPintu: 'Tengah malam', doaKarto: 'Doa di pemakaman',
      nisanCutscene: 'Nisan Joko Surono', caraHidup: 'Rahasia makam kosong',
      bohong20Tahun: 'Pengakuan Mbah Karto', koranCliffhanger: 'Potongan koran lama',
    })) {
      const index = reels.episode.beats.findIndex(b => b.id === id);
      if (index >= 0) scenes.add(new Option(label, String(reels.starts[index])));
    }
    scenes.onchange = () => {
      if (!scenes.value) return;
      seekTo(Number(scenes.value));
      scenes.selectedIndex = 0;
    };
    bar.append(scenes);
  }
  if (!clean) {
    canvas.after(bar);
    canvas.addEventListener('click', () => {
      if (bar.classList.contains('reel-quiet')) play.click();
    });
  }
  function frame(now: number) {
    if (!paused) {
      position = audible && audio && !audio.ended && hasAudioAtPosition()
        ? audio.currentTime : position + Math.min(0.1, (now - last) / 1000);
      if (position >= reels.duration) finish();
      else render();
    }
    if (fixed) seek.value = String(position);
    last = now;
    requestAnimationFrame(frame);
  }
  render();
  requestAnimationFrame(frame);
}
