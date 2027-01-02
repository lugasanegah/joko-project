// Run from the project root with node --import tsx scripts/mix-pematang.mjs.
// Optional argument: lossless Sena master, with the same opening and final silence.
import { execFileSync } from 'node:child_process';
import { mkdirSync, renameSync } from 'node:fs';
import { pematangNarasi as episode } from '../src/reels/pematang.ts';
import { timeline } from '../src/reels/timeline.ts';
import { openingFlashSec } from '../src/reels/opening.ts';

const clock = timeline(episode);
const starts = Object.fromEntries(episode.beats.map((shot, i) => [shot.id, clock.starts[i]]));
const sources = ['-i', process.argv[2] ?? 'public/reels/ep01-sena.mp3'];
const layers = [];
const filters = ['[0:a]aresample=44100,asplit[voice][key]'];

// Only the resulting stereo mix is loaded by the web player.
function add(file, start, gain, { offset = 0, length, fadeIn, fadeOut, rate = 1, effect } = {}) {
  const n = layers.length + 1;
  sources.push('-i', 'public/assets/audio/' + file);
  const chain = ['aresample=44100', 'aformat=sample_fmts=fltp:channel_layouts=stereo'];
  if (rate !== 1) chain.push('asetrate=' + Math.round(44100 * rate), 'aresample=44100');
  if (offset || length) chain.push('atrim=start=' + offset + (length ? ':duration=' + length : ''), 'asetpts=PTS-STARTPTS');
  if (effect) chain.push(effect);
  chain.push('volume=' + gain + 'dB');
  if (fadeIn) chain.push('afade=in:d=' + fadeIn);
  if (fadeOut) chain.push('afade=out:st=' + (length - fadeOut) + ':d=' + fadeOut);
  const ms = Math.round(start * 1000);
  chain.push('adelay=' + ms + '|' + ms);
  const label = '[layer' + n + ']';
  layers.push(label);
  filters.push('[' + n + ':a]' + chain.join(',') + label);
}

// Ride the quieter harvest and kitten passages without lifting the narration.
const music = 'bgm/pematang-lawu.mp3';
add(music, 0, 0, {
  effect: "volume='if(lt(t,5),1.2,if(lt(t,38),0.55,if(lt(t,77),0.9,if(lt(t,115),1.65,if(lt(t,136),1,3.6)))))':eval=frame",
});
add(music, starts.ikut - 1, -4, { offset: 5, length: 25, fadeIn: 2, fadeOut: 3 });
add('bgm/misteri-liontin.mp3', starts.kalung, 2, { length: 21.9, fadeIn: 0.6, fadeOut: 2.1 });

// Start outdoors. Overlap field recordings at different offsets to soften the joins.
add('sfx/turun-dari-langit.wav', openingFlashSec - 3.8, -4);
const wind = 'ambience/angin-pematang.mp3';
const field = 'ambience/sawah-pagi.mp3';
add(wind, 0, -5, { length: 15, fadeIn: 0.5, fadeOut: 5 });
for (const [start, offset, length, gain] of [
  [3.6, 0, 37, -6], [38, 6, 33, -10], [68, 1, 39, -10], [104, 9, 32, -9],
]) add(field, start, gain, { offset, length, fadeIn: 2, fadeOut: 2.5 });
for (const time of [starts.sepi, starts.rawat, starts.laras, starts.sapa, starts.tumbuh]) {
  add(wind, time, -8, { length: 18, fadeIn: 3, fadeOut: 3 });
}
add('sfx/tongkat-karto.wav', starts.rantang - 0.8, -6);

// Align the transient (175 ms into the sample) with the peak of each white flash.
function flash(at, rate, gain) {
  add('sfx/kilatan-waktu.wav', at - 0.175 / rate, gain, { rate });
}
flash(openingFlashSec, 0.78, -10);
for (const [index, shot] of episode.beats.entries()) {
  if (!shot.weeks) continue;
  const start = clock.starts[index];
  flash(start, 0.92, -11);
  flash(start + (clock.starts[index + 1] - start) * shot.weeks.at, 1.08, -12);
}
flash(starts.panen, 0.84, -9);

// The barn muffles the outdoor sound. Leave the last line entirely to Sena.
add(wind, starts.jerami, -14, { length: 22, fadeIn: 2, fadeOut: 3, effect: 'lowpass=f=850' });
add('ambience/jerami-lumbung.mp3', starts.mpus - 3, -6, { length: 10, fadeIn: 1, fadeOut: 2 });
add('sfx/oyen-dengkur.wav', starts.pangku + 0.45, -1, { length: 12, fadeIn: 1, fadeOut: 2 });
add('ambience/halaman-senja.mp3', starts.ikut - 0.75, -12, { length: 23.5, fadeIn: 2, fadeOut: 2 });
add('sfx/oyen-meong.wav', starts.jemur - 0.95, -5);
add('sfx/oyen-dengkur.wav', starts.sayang - 1, -4, { offset: 1.4, length: 7.5, fadeIn: 1.2, fadeOut: 1.4 });
add('ambience/halaman-senja.mp3', starts.kalung - 3, -14, { length: 23, fadeIn: 2, fadeOut: 5 });

filters.push(layers.join('') + 'amix=inputs=' + layers.length + ':normalize=0[bed]',
  '[bed][key]sidechaincompress=threshold=0.04:ratio=1.6:attack=35:release=420:detection=rms[ducked]',
  '[voice][ducked]amix=inputs=2:duration=first:normalize=0,asplit[web][master]');
mkdirSync('output', { recursive: true });
const out = 'public' + episode.narrationTrack;
const temp = out + '.tmp.mp3';
execFileSync(process.env.FFMPEG ?? 'ffmpeg', [
  '-v', 'error', '-y', ...sources, '-filter_complex', filters.join(';'),
  '-map', '[master]', '-ar', '44100', 'output/ep01-sena-bgm.wav',
  '-map', '[web]', '-b:a', '160k', temp,
], { stdio: 'inherit' });
renameSync(temp, out);
