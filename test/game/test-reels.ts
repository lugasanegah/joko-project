import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { choiceCards, choiceGlow } from '../../src/reels/choiceCards';
import { openingMotion } from '../../src/reels/opening';
import { assetsFor } from '../../src/reels/ReelsEngine';
import { REELS_EPISODES } from '../../src/reels/episodes';
import { actorMotion, spriteRect, spriteScale, stagePoint, stageGrid, soleInset } from '../../src/reels/motion';
import { lunchRows, riceClumps } from '../../src/reels/paddy';
import { timeline, weekShot } from '../../src/reels/timeline';
import { GOLDEN_FULL_CHOICES } from '../../src/story/StoryManager';
import { STORY_DECK } from '../../src/story/deck';

const episode = REELS_EPISODES.pasar;
const { beats } = episode;

test('teaser follows the opening choices and leaves the market conflict unresolved', () => {
  for (const id of ['act1_s1_warisan_bapak', 'act1_s2_bu_darmi_beras', 'act1_s3_laras_senja']) {
    assert.equal(GOLDEN_FULL_CHOICES[id], 'right');
  }
  assert.equal(beats[0].mode, 'hook');
  assert.deepEqual(beats.slice(1, 4).map(b => b.actors.map(a => a.who)), [['joko'], ['joko'], ['joko']]);
  const cat = beats.find(b => b.actors.some(a => a.who === 'oyen'));
  assert.equal(cat?.prop, 'straw');
  assert.ok(cat?.actors.find(a => a.who === 'oyen')?.enter);
  assert.ok(!beats.some(b => b.actors.some(a => /attack|hurt|fallen/.test(a.pose))));
  assert.ok(beats.every(b => !b.speaker || b.actors.some(a => a.who === b.speaker)));
  const market = STORY_DECK.find(c => c.id === 'act1_s4_preman_pasar')!;
  const vote = beats.at(-1)!.cliffhanger!;
  assert.deepEqual([vote.leftLabel, vote.rightLabel], [market.leftChoice.label, market.rightChoice.label]);
});

test('all parallax, cast and prop files exist and captions reconstruct each spoken line', () => {
  for (const file of assetsFor(episode)) assert.ok(existsSync('public/assets/hd-pixel/' + file), file);
  assert.equal(new Set(beats.map(b => b.id)).size, beats.length);
  for (const b of beats) {
    assert.equal(b.captions.join(' '), b.narration);
    assert.notEqual(b.camera[0], b.camera[1]);
  }
});

test('audio and frames use identical timestamps across cuts, seeks and replay', () => {
  const clock = timeline(episode, Object.fromEntries(beats.map(b => [b.id, 2])));
  const voices = clock.cues.filter(c => c.type === 'voice');
  assert.equal(voices.length, beats.length);
  assert.equal(clock.cues[0].t, 0);
  let t = 0;
  for (const [i, b] of beats.entries()) {
    assert.equal(voices[i].value, b.id);
    assert.ok(Math.abs(voices[i].t - t - 0.12) < 1e-8);
    assert.equal(clock.at(t + 0.01).beatId, b.id);
    assert.equal(clock.at(t + 2.13).speech, 1);
    t += 2.12 + b.tailPauseSec + (b.cliffhanger ? 10 : 0);
  }
  assert.equal(clock.at(t + 1).done, true);
  assert.equal(clock.at(t + 1).progress, 1);
  assert.equal(clock.at(0).beatIndex, 0);
  assert.equal(timeline(episode, { [beats[0].id]: -1 }).duration, timeline(episode).duration);
});

const silent = REELS_EPISODES.pematang;

test('the first episode is Pematang, with the old market teaser available separately', () => {
  const first = REELS_EPISODES.ep01;
  assert.equal(first.partNumber, 1);
  assert.equal(first.id, 'ep01');
  assert.equal(first.episodeTitle, 'Di Ujung Pematang');
  assert.equal(first.silent, false);
  assert.equal(first.narrationTrack, '/reels/ep01-sena-bgm.mp3');
  assert.ok(existsSync('public' + first.narrationTrack));
  assert.ok(existsSync('public/reels/ep01-sena.mp3'), 'retain clean voice for remixing');
  assert.equal(silent.narrationTrack, undefined);
  assert.deepEqual(first.beats.map(b => b.captions), silent.beats.map(b => b.captions));
  const clock = timeline(first);
  assert.ok(Math.abs(clock.duration - 226.096) < 0.001);
  for (const [time, id] of [[82.634, 'laras'], [142.716, 'mpus'], [196.255, 'kalung'], [221.451, 'pesan']] as const) {
    assert.notEqual(clock.at(time - 0.001).beatId, id);
    assert.equal(clock.at(time + 0.001).beatId, id);
  }
  assert.equal(clock.at(224.095).speech < 1, true);
  assert.equal(clock.at(224.097).speech, 1);
  assert.equal(clock.at(6).beatId, 'awal');
  assert.deepEqual(clock.cues, []);
  for (const [i, beat] of first.beats.entries()) {
    let time = clock.starts[i];
    for (const [page, duration] of beat.captionDurationsSec!.entries()) {
      assert.ok(duration > 0);
      const frame = clock.at(time + duration / 2);
      assert.equal(frame.beatId, beat.id);
      assert.equal(frame.page, page);
      time += duration;
    }
    for (const actor of beat.actors) {
      const shotEnd = beat.fallbackDurationSec * (beat.weeks?.at ?? 1);
      if (actor.arrival) assert.ok(actor.arrival < shotEnd, beat.id);
      if (actor.beforeReaction) assert.ok(actor.beforeReaction.untilSec < shotEnd, beat.id);
    }
  }
  assert.equal(episode.id, 'pasar');
  assert.equal(episode.partNumber, 0);
  assert.equal(episode.soundtrackId, 'ep01');
});

test('EP01 introduces Joko, echoes the lunch joke and leaves the locket unexplained', () => {
  const ep = REELS_EPISODES.ep01;
  const text = ep.beats.flatMap(b => b.captions).join(' ');
  assert.match(text, /^Namanya Joko\. Petani muda dari Solo\./);
  assert.match(text, /dua potong.*Satu buat Joko, satu buat Mbah.*Satu buat Mbah, satu buat Oyen/);
  assert.match(text, /Laras.*memiringkan kepala.*sapaan itu tetap ada/);
  assert.match(text, /Berangkat berdua, pulang bertiga/);
  assert.deepEqual(ep.beats.slice(-5).map(b => [b.id, b.speaker]), [
    ['besok', 'joko'], ['simpan', 'karto'], ['copet', 'joko'], ['diam', undefined], ['pesan', 'karto'],
  ]);
  assert.match(ep.beats.at(-2)!.narration, /Mbah terdiam/);
  assert.equal(ep.beats.at(-1)!.narration, '“Mbah takut ada yang mengenalinya, Le.”');
  const script = readFileSync('docs/REELS_MASTER_STORY_BIBLE.md', 'utf8')
    .split('<a id="ep01"></a>')[1].split('<a id="ep02"></a>')[0];
  const spoken = script.split('\n').filter(line => line && !/^[#*>\[]/.test(line));
  assert.equal(spoken.join(' '), text);
});

test('the six-second title leads into planting without retiming the story', () => {
  const [intro, first, ...rest] = silent.beats;
  const clock = timeline(silent);
  const story = timeline({ ...silent, beats: [first, ...rest] });
  assert.equal(silent.seriesTitle, 'JOKO SI PETANI SOLO');
  assert.equal(silent.episodeTitle, 'Di Ujung Pematang');
  assert.equal(intro.mode, 'opening');
  assert.equal(intro.narration, '');
  assert.deepEqual(intro.captions, []);
  assert.equal(clock.at(5.999).beatId, 'pembuka');
  assert.equal(clock.at(6).beatId, 'awal');
  assert.equal(clock.at(6).local, 0);
  assert.equal(intro.camera[1], first.camera[0]);
  assert.equal(intro.daylight, first.daylight);
  assert.deepEqual(actorMotion(intro.actors[0], clock.at(5.999)), actorMotion(first.actors[0], clock.at(6)));
  assert.ok(Math.abs(clock.duration - story.duration - 6) < 1e-6);
  story.starts.forEach((start, i) => assert.ok(Math.abs(clock.starts[i + 1] - start - 6) < 1e-6));
  assert.equal(timeline(episode).at(0).beatId, 'ep01_karcis');
  const files = assetsFor({ ...silent, beats: [intro] });
  assert.ok(files.has('layer-mid-village.png') && files.has('layer-far-sky.jpg'));
});

test('opening camera crosses the flash once and settles before the first caption', () => {
  const cut = openingMotion(4.62);
  assert.equal(cut.flash, 1);
  assert.ok(cut.landed);
  assert.equal(openingMotion(3.4).dive, 0);
  assert.equal(openingMotion(5).flash, 0);
  assert.equal(openingMotion(6).settle, 0);
  let previous = openingMotion(0);
  for (let i = 1; i <= 144; i++) {
    const frame = openingMotion(i / 24);
    assert.ok(frame.dive >= previous.dive && frame.settle <= previous.settle);
    if (frame.landed !== previous.landed) assert.ok(frame.flash > 0.9 && previous.flash > 0.9);
    previous = frame;
  }
});

test('silent reel uses caption timing, ignores voice metadata and emits no audio cues', () => {
  const clock = timeline(silent, { awal: 0.1, bertiga: 150 });
  assert.equal(silent.silent, true);
  assert.deepEqual(clock.cues, []);
  assert.equal(clock.duration, timeline(silent).duration);
  assert.ok(clock.duration > 220);
  for (const [i, b] of silent.beats.entries()) {
    assert.equal(b.captions.join(' '), b.narration);
    if (b.mode === 'opening') {
      assert.equal(clock.at(clock.starts[i]).page, undefined);
      continue;
    }
    let t = clock.starts[i] + 0.12;
    for (const [page, s] of b.captions.entries()) {
      const seconds = Math.max(2.65, s.length / 12, s.split(/\s+/).length * 60 / 113) / 1.1;
      assert.equal(clock.at(t + 0.001).page, page, b.id);
      t += seconds;
      assert.equal(clock.at(t - 0.001).page, page, b.id);
      assert.equal(clock.at(t - 0.001).beatId, b.id);
    }
    const end = clock.starts[i + 1] ?? clock.duration;
    assert.equal(clock.at(end - 0.01).page, b.captions.length - 1);
    if (b.cliffhanger) assert.equal(b.fallbackDurationSec, 9);
    else assert.ok(Math.abs(t + b.tailPauseSec - end) < 1e-6, b.id);
    for (const a of b.actors) if (a.arrival) assert.ok(a.arrival < b.fallbackDurationSec, b.id);
  }
  assert.equal(clock.at(clock.duration).done, true);
  assert.equal(clock.at(-1).elapsed, 0);
  assert.equal(clock.at(clock.starts[1]).page, 0);
});

test('Pematang sprites and cutscene are loaded only for their own episode', () => {
  const files = assetsFor(silent);
  for (const file of files) assert.ok(existsSync('public/assets/hd-pixel/' + file), file);
  const reelFiles = [...files].filter(s => s.startsWith('reels/') && /-(pematang|v2)\.png$/.test(s));
  const original = assetsFor(episode);
  assert.ok(reelFiles.every(f => !original.has(f)));
  assert.equal(reelFiles.filter(f => f.endsWith('-v2.png')).length, 10);
  const poses = new Map<string, Set<number>>();
  for (const beat of silent.beats) for (const actor of [...beat.actors, ...(beat.weeks?.actors ?? [])]) {
    assert.equal(actor.height, undefined, actor.pose);
    let previous = -1;
    if (actor.frames) assert.equal(actor.frames[0][0], 0);
    for (const [time] of actor.frames ?? []) {
      assert.ok(time > previous && time < 1);
      previous = time;
    }
    for (const [file, indices] of [
      [actor.pose, actor.frames?.map(pair => pair[1])],
      [actor.walk, actor.stride?.cycle],
    ] as const) {
      if (!file) continue;
      const png = readFileSync('public/assets/hd-pixel/' + file);
      const w = png.readUInt32BE(16), h = png.readUInt32BE(20);
      assert.ok(spriteScale(actor, file, h) > 0);
      if (!indices) continue;
      const used = poses.get(file) ?? new Set<number>();
      for (const frame of indices) {
        const r = spriteRect(file, frame, w, h);
        assert.ok(r.sx >= 0 && r.sx + r.w <= w && r.sy >= 0 && r.sy + r.h <= h, file);
        assert.ok(r.pivot > 0 && r.pivot < r.w && r.floor > 0 && r.floor <= r.h, file);
        used.add(frame);
      }
      poses.set(file, used);
    }
  }
  const newSheets = [...poses].filter(([file]) => file.endsWith('-v2.png'));
  assert.equal(newSheets.length, 8);
  assert.equal(newSheets.reduce((sum, [, used]) => sum + used.size, 0), 56);
});

test('Karto leads, Joko copies, Laras greets the next day and Oyen waits for harvest', () => {
  const ids = silent.beats.map(b => b.id);
  assert.equal(new Set(ids).size, ids.length);
  let last = -1;
  for (const id of ['miring', 'meniru', 'laras', 'bertiga', 'sapa', 'lambai', 'minggu', 'panen', 'jerami', 'mpus', 'pangku', 'gurau', 'ikut', 'jemur', 'sayang', 'sisa', 'kalung', 'pesan']) {
    const i = ids.indexOf(id);
    assert.ok(i > last, id);
    last = i;
  }
  const shot = (id: string) => silent.beats[ids.indexOf(id)];
  assert.deepEqual(shot('miring').actors.map(a => a.frames?.at(-1)?.[1]), [2, 0]);
  assert.equal(shot('meniru').actors[1].frames?.[1][1], 1);
  assert.equal(shot('bertiga').illustration, 'reels/bertiga-pematang.png');
  assert.equal(shot('sapa').daylight, 'morning');
  assert.ok(shot('lambai').actors.some(a => a.who === 'laras' && a.frames!.length > 3));
  assert.equal(silent.beats.find(b => b.actors.some(a => a.who === 'oyen'))?.id, 'mpus');
});

test('the serial replaces voting with a visible pendant and Karto’s warning', () => {
  for (const ep of [silent, REELS_EPISODES.ep01, REELS_EPISODES.pematang_voice, REELS_EPISODES.ep02]) {
    assert.ok(ep.beats.every(b => !b.cliffhanger && b.mode !== 'cliffhanger'));
    for (const card of choiceCards) assert.ok(!assetsFor(ep).has(card.back));
    assert.doesNotMatch(ep.beats.map(b => b.narration).join(' '), /komentar|pilih satu|Bang Jago/i);
  }
  const ending = silent.beats.at(-1)!;
  const j = silent.beats.find(b => b.id === 'kalung')!.actors.find(a => a.who === 'joko')!;
  assert.equal(j.pose, 'reels/joko-liontin.png');
  assert.ok(j.frames!.some(([, f]) => f === 2));
  assert.equal(ending.effect, 'blackout');
  assert.equal(ending.speaker, 'karto');
  assert.match(ending.narration, /mengenalinya/);
  assert.equal(ending.illustration, 'reels/kalung-senja.png');
});

test('EP02 uses Sena by default and preserves both Dika mixes with their original timing', () => {
  const ep = REELS_EPISODES.ep02;
  const dika = REELS_EPISODES.ep02_dika_bgm;
  const voiceOnly = REELS_EPISODES.ep02_dika;
  assert.equal(ep.id, 'ep02');
  assert.equal(ep.narrationTrack, '/reels/ep02-sena-bgm.mp3');
  assert.equal(dika.narrationTrack, '/reels/ep02-dika-bgm.mp3');
  assert.equal(voiceOnly.narrationTrack, '/reels/ep02-dika.mp3');
  assert.ok(existsSync('public' + voiceOnly.narrationTrack));
  assert.deepEqual(timeline(voiceOnly).starts, timeline(dika).starts);
  assert.equal(timeline(voiceOnly).duration, timeline(dika).duration);
  assert.deepEqual(ep.beats.slice(5).map(b => b.captions), dika.beats.slice(4).map(b => b.captions));
  assert.equal(ep.beats.flatMap(b => b.captions).length, 81);
  assert.equal(dika.beats[2].narration, 'Ia berpesan agar besok hanya satu nama yang muncul di berita.');
  const clock = timeline(ep);
  for (const [time, id] of [[17.72, 'sawah'], [62.772, 'sura'], [96.222, 'pukul'], [160.337, 'telepon']] as const) {
    assert.equal(clock.at(time + 0.001).beatId, id);
    assert.notEqual(clock.at(time - 0.001).beatId, id);
  }
});

test('Sena · two men speak in turn between the fire narration and the cry', () => {
  const ep = REELS_EPISODES.ep02;
  const fire = ep.beats.slice(0, 5);
  assert.deepEqual(fire.map(b => b.id), ['kebakaran', 'diDalam', 'perintah', 'baikPak', 'tangis']);
  assert.deepEqual(fire.map(b => b.speaker), [undefined, undefined, 'priaMisterius', 'priaKedua', undefined]);
  assert.equal(fire[0].narration, 'Dari dalam rumah yang terbakar itu, seorang anak menangis memanggil bapaknya.');
  assert.equal(fire[1].narration, 'Dua pria di halaman mendengarnya. Tak satu pun menyahut.');
  assert.equal(fire[2].narration, '“Besok, aku mau hanya satu nama yang muncul di berita.”');
  assert.equal(fire[3].narration, '“Baik, Pak.”');
  assert.equal(fire[4].narration, 'Lalu, tangis itu berhenti.');
  for (const [i, beat] of fire.entries()) {
    assert.deepEqual(beat.actors.map(a => a.who), ['priaMisterius', 'priaKedua']);
    if (i) {
      assert.equal(beat.zoom![0], fire[i-1].zoom![1]);
      assert.equal(beat.camera[0], fire[i-1].camera[1]);
    }
  }
  const clock = timeline(ep);
  assert.equal(clock.at(9.5).beatId, 'perintah');
  assert.equal(clock.at(13.7).beatId, 'baikPak');
  assert.equal(clock.at(14.8).beatId, 'tangis');
});

test('Sena · the fire cuts to black after the last words and holds until the field', () => {
  const ep = REELS_EPISODES.ep02;
  const clock = timeline(ep);
  const last = ep.beats[clock.at(17.4).beatIndex];
  assert.equal(last.id, 'tangis');
  assert.equal(last.effect, 'cutToBlack');
  assert.equal(last.tailPauseSec, 0.6);
  assert.ok(clock.at(17.11).speech < 1);
  assert.equal(clock.at(17.13).speech, 1);
  assert.equal(clock.at(17.71).beatId, 'tangis');
  assert.equal(clock.at(17.73).beatId, 'sawah');
});

for (const [key, duration, cut] of [['ep02', 179.8, 175.267], ['ep02_dika_bgm', 168.59, 164]] as const) {
  const sena = key === 'ep02';
  test(key + ' keeps the original shots and times each caption to the full narration', () => {
    const ep = REELS_EPISODES[key], archive = REELS_EPISODES.ep02_storyteller;
    assert.equal(ep.id, key);
    assert.notEqual(ep.id, archive.id);
    assert.ok(existsSync('public' + ep.narrationTrack));
    const clock = timeline(ep, { kebakaran: 42 });
    assert.deepEqual(clock.cues, []);
    assert.ok(Math.abs(clock.duration - duration) < 0.001);
    assert.deepEqual(ep.beats.filter(b => b.id !== 'baikPak').map(b => b.id), archive.beats.map(b => b.id));
    assert.equal(ep.beats.length, sena ? 60 : 59);
    assert.equal(ep.beats.flatMap(b => b.captions).join(' ').split(/\s+/).length, sena ? 352 : 356);
    assert.deepEqual(ep.beats.filter(b => !b.captions.length).map(b => b.id), ['alasan', 'kenal', 'serius']);
    ep.beats.forEach((beat, i) => {
      const old = archive.beats.find(b => b.id === (beat.id === 'baikPak' ? 'perintah' : beat.id))!;
      if (!sena || !['perintah', 'baikPak'].includes(beat.id)) assert.deepEqual(beat.actors, old.actors);
      assert.equal(beat.illustration, old.illustration);
      assert.equal(beat.pendant, old.pendant);
      assert.equal(beat.narration, beat.captions.join(' '));
      assert.ok(beat.fallbackDurationSec > 0);
      assert.equal(beat.captionDurationsSec?.length, beat.captions.length);
      let t = clock.starts[i] + (beat.leadSec ?? 0);
      beat.captionDurationsSec!.forEach((seconds, page) => {
        assert.ok(seconds > 0);
        const frame = clock.at(t + seconds / 2);
        assert.equal(frame.beatId, beat.id);
        assert.equal(frame.page, page);
        t += seconds;
      });
      if (beat.captions.length) assert.ok(Math.abs(t + beat.tailPauseSec - (clock.starts[i + 1] ?? clock.duration)) < 1e-6);
    });
  });

  test(key + ' labels direct quotes only and pauses on black before the last line', () => {
    const ep = REELS_EPISODES[key];
    assert.deepEqual(ep.beats.filter(b => b.speaker || b.offscreenSpeaker).map(b => [b.id, b.speaker ?? b.offscreenSpeaker]), [
      ...(sena ? [['perintah', 'priaMisterius'], ['baikPak', 'priaKedua']] : []),
      ['aman', 'joko'], ['jawab', 'sura'], ['kamu', 'joko'], ['tahu', 'laras'], ['mengelak', 'laras'],
      ['mustahil', 'Suara di telepon'], ['kubur', 'Suara di telepon'],
    ]);
    const clock = timeline(ep);
    assert.equal(clock.at(cut - 0.1).beatId, 'mustahil');
    assert.equal(clock.at(cut + 0.5).beatId, 'kubur');
    assert.equal(clock.at(cut + 1.79).speech, 0);
    assert.ok(clock.at(cut + 1.81).speech > 0);
    assert.ok(clock.at(duration - 0.1).speech < 1);
    assert.equal(ep.beats.at(-1)!.mode, 'intertitle');
    assert.equal(ep.beats.at(-1)!.narration, 'Aku sendiri yang menguburnya.');
  });
}

test('Storyteller · EP02 opens in the rain with two anonymous silhouettes, then jumps forward twenty years', () => {
  const ep = REELS_EPISODES.ep02_storyteller;
  const scenes = ep.beats.slice(0, 4);
  assert.equal(scenes[0].id, 'kebakaran');
  assert.deepEqual(scenes.map(b => [b.speaker, b.narration]), [
    ['priaMisterius', 'Anaknya?'],
    ['priaKedua', 'Masih di dalam, Pak.'],
    ['priaMisterius', 'Pastikan besok hanya ada satu nama yang diberitakan.'],
    [undefined, 'Terdengar tangis seorang anak.'],
  ]);
  for (const [i, b] of scenes.entries()) {
    assert.equal(b.location, 'kebakaran');
    assert.match(b.sceneLabel, /Solo.*20 tahun lalu/);
    assert.ok(!b.daylight && !b.prop);
    assert.deepEqual(b.actors.map(a => a.who), ['priaMisterius', 'priaKedua']);
    assert.ok(b.actors[0].x < b.actors[1].x);
    assert.ok(b.actors[0].frames!.every(([, n]) => n < 2));
    assert.ok(b.actors[1].frames!.every(([, n]) => n >= 2 && n < 4));
    if (i) assert.equal(scenes[i - 1].zoom![1], b.zoom![0]);
  }
  const files = assetsFor({ ...ep, beats: scenes });
  assert.deepEqual([...files].sort(), ['reels/ep02-rumah-terbakar.png', 'reels/ep02-siluet.png']);
  for (const file of files) assert.ok(!assetsFor(silent).has(file));
  assert.equal(scenes.at(-1)!.effect, 'cutToBlack');
  assert.equal(ep.beats[4].id, 'sawah');
  assert.match(ep.beats[4].sceneLabel, /20 tahun kemudian/i);
  const jump = timeline(ep).starts[4];
  assert.ok(jump >= 11 && jump <= 14);
});

test('Storyteller · EP02 uses one local narration track with a faster, fixed caption clock', () => {
  const ep = REELS_EPISODES.ep02_storyteller;
  assert.equal(ep.beats.length, 59);
  assert.equal(ep.narrationTrack, '/reels/ep02-storyteller.mp3');
  assert.ok(existsSync('public' + ep.narrationTrack));
  const clock = timeline(ep, { kebakaran: 42 });
  assert.ok(Math.abs(clock.duration - 192.54) < 0.01);
  assert.deepEqual(clock.cues, []);
  ep.beats.forEach((beat, index) => {
    assert.equal(beat.captionDurationsSec?.length, beat.captions.length);
    let t = clock.starts[index] + (beat.leadSec ?? 0.12);
    beat.captionDurationsSec!.forEach((seconds, page) => {
      assert.ok(seconds > 0);
      const frame = clock.at(t + seconds / 2);
      assert.equal(frame.beatId, beat.id);
      assert.equal(frame.page, page);
      t += seconds;
    });
    assert.ok(Math.abs(t + beat.tailPauseSec - (clock.starts[index + 1] ?? clock.duration)) < 1e-6);
  });
});

test('Storyteller · EP02 follows the locket from the field to Sura and brings Laras in after the confrontation', () => {
  const ep = REELS_EPISODES.ep02_storyteller;
  const shots = ep.beats;
  assert.equal(ep.partNumber, 2);
  assert.deepEqual([...new Set(shots.map(b => b.location))], ['kebakaran', 'sawah', 'pasar']);
  const ids = shots.map(b => b.id);
  assert.equal(new Set(ids).size, ids.length);
  const order = ['sawah', 'darmi', 'sura', 'mendekat', 'tagih', 'tolak', 'pukul', 'benturan', 'putus', 'jatuh',
    'liontin', 'lambang', 'nama', 'surono', 'pergi', 'kabur', 'tolong', 'kembali', 'luka', 'rahasia'];
  order.forEach((id, i) => assert.ok(ids.indexOf(id) > (i ? ids.indexOf(order[i - 1]) : -1), id));
  assert.ok(!shots.slice(0, ids.indexOf('luka')).some(b => b.actors.some(a => a.who === 'laras')));
  assert.equal(shots[ids.indexOf('jatuh')].speaker, 'anakBuah');
  assert.equal(shots[ids.indexOf('liontin')].actors.find(a => a.who === 'sura')!.frames![0][1], 2);
  for (const file of assetsFor(ep)) assert.ok(existsSync('public/assets/hd-pixel/' + file), file);
  for (const b of shots) {
    assert.equal(b.narration, b.captions.join(' '));
    assert.ok(!b.speaker || b.actors.some(a => a.who === b.speaker)
      || (b.illustration === 'reels/ep02-telepon-sura.png' && b.speaker === 'sura'), b.id);
    for (const a of b.actors) {
      const png = readFileSync('public/assets/hd-pixel/' + a.pose);
      const w = png.readUInt32BE(16), h = png.readUInt32BE(20);
      assert.ok(spriteScale(a, a.pose, h) > 0);
      for (const [, index] of a.frames ?? []) {
        const r = spriteRect(a.pose, index, w, h);
        assert.ok(r.sy + r.h <= h && r.floor <= r.h && r.pivot < r.w, a.pose);
      }
    }
  }
});

test('EP02 stages the rice stall and changes the sellers’ expressions as the joking stops', () => {
  const ep = REELS_EPISODES.ep02;
  const files = assetsFor(ep);
  for (const name of ['pasar-solo', 'lapak-beras', 'joko-pasar', 'darmi-pasar', 'lambang-buka']) {
    const file = 'reels/ep02-' + name + '.png';
    assert.ok(files.has(file), file);
    for (const other of [silent, episode]) assert.ok(!assetsFor(other).has(file), file);
  }
  for (const file of ['prop-karung-beras.png', 'reels/lapak.png', 'npc-jago-walk.png',
    'bg-pasar-solo-revisi.jpg', 'reels/ep02-lambang.png']) assert.ok(!files.has(file), file);
  const actor = (id: string, who: string) => ep.beats.find(b => b.id === id)!.actors.find(a => a.who === who)!;
  const last = (id: string, who: string) => actor(id, who).frames!.at(-1)![1];
  assert.equal(last('nikah', 'joko'), 2);
  assert.equal(last('goda', 'darmi'), 3);
  assert.equal(last('mendekat', 'darmi'), 4);
  assert.equal(last('tolak', 'joko'), 7);
  assert.equal(last('putus', 'darmi'), 6);
  assert.equal(last('tolong', 'darmi'), 7);
  for (const id of ['goda', 'mendekat', 'putus', 'tolong']) {
    const d = actor(id, 'darmi');
    assert.equal(d.left, d.x > actor(id, 'joko').x);
  }
});

test('Sura and his companion walk in from the right with eight registered steps each', () => {
  const ep = REELS_EPISODES.ep02, clock = timeline(ep);
  const i = ep.beats.findIndex(b => b.id === 'mendekat');
  const actors = ep.beats[i].actors;
  for (const who of ['sura', 'anakBuah']) {
    const a = actors.find(a => a.who === who)!;
    assert.ok(a.left && a.walk && a.enter! > a.x);
    const png = readFileSync('public/assets/hd-pixel/' + a.walk);
    const at = (t: number) => stagePoint(a, actors, clock.at(clock.starts[i] + t), stageGrid.floor, 0);
    const first = at(1);
    const steps = new Set<number>();
    for (let j = 1; j < 80; j++) {
      const pt = at(a.arrival! * j / 80);
      assert.equal(pt.file, a.walk);
      assert.equal(pt.y, stageGrid.floor);
      const r = spriteRect(pt.file, pt.frame!, png.readUInt32BE(16), png.readUInt32BE(20));
      assert.ok(r.floor > 0 && r.floor <= r.h && r.pivot > 0 && r.pivot < r.w);
      if (pt.x < 1080) steps.add(pt.frame!);
    }
    assert.equal(steps.size, 8);
    assert.equal(at(a.arrival! + 0.01).file, a.pose);
    assert.deepEqual(at(1), first);
  }
});

test('Storyteller · Sura recognises Surono and calls off the collection before leaving', () => {
  const shots = REELS_EPISODES.ep02_storyteller.beats;
  const reaction = shots.slice(shots.findIndex(b => b.id === 'surono'), shots.findIndex(b => b.id === 'kabur'));
  assert.deepEqual(reaction.map(b => b.speaker), ['joko', 'sura', 'anakBuah', 'sura']);
  assert.match(reaction[1].narration, /Surono/);
  assert.match(reaction[2].narration, /uang/);
  assert.match(reaction[3].narration, /jangan sentuh/i);
  assert.equal(reaction[3].pendant, 'return');
  assert.deepEqual(reaction.map(b => b.actors.find(a => a.who === 'sura')!.left), [true, true, true, false]);
  const exit = shots.find(b => b.id === 'kabur')!;
  assert.equal(exit.illustration, 'reels/ep02-keluar-pasar.png');
  assert.match(exit.narration, /menyodorkan uang.*berjalan tanpa menoleh/);
});

test('Storyteller · EP02 shows the table injuring Joko after the punch and keeps him down until help arrives', () => {
  const { beats } = REELS_EPISODES.ep02_storyteller;
  const index = (id: string) => beats.findIndex(b => b.id === id);
  const cuts = beats.filter(b => b.mode === 'cutscene' && b.sceneLabel === 'Pasar Solo');
  assert.deepEqual(cuts.map(b => b.id), ['sura', 'pukul', 'benturan', 'lambang', 'kabur']);
  assert.equal(new Set(cuts.map(b => b.illustration)).size, cuts.length);
  for (const b of cuts) {
    assert.ok(b.illustration && !b.prop && !b.pendant && !b.actors.length, b.id);
    assert.ok(b.fallbackDurationSec > 2, b.id);
  }
  const punch = beats[index('pukul')];
  const impact = beats[index('benturan')];
  assert.equal(punch.illustration, 'reels/ep02-pukulan-bersih.png');
  assert.match(punch.narration, /Bang Sura.*Joko.*terpental/i);
  assert.doesNotMatch(punch.narration, /luka|darah/i);
  assert.equal(impact.illustration, 'reels/ep02-sudut-meja.png');
  assert.match(impact.narration, /pipi.*sudut meja.*darah/i);
  assert.equal(index('benturan'), index('pukul') + 1);
  assert.equal(index('putus'), index('benturan') + 1);
  assert.equal(index('kabur'), index('pergi') + 1);
  const poses = new Set<number>();
  for (const b of beats.slice(index('putus'), index('kembali'))) {
    if (b.mode === 'cutscene') continue;
    const joko = b.actors.find(a => a.who === 'joko')!;
    assert.equal(joko.pose, 'reels/ep02-tersungkur.png', b.id);
    for (const [, frame] of joko.frames!) poses.add(frame);
  }
  assert.deepEqual([...poses].sort(), [0, 1, 2, 3]);
});

test('Storyteller · the anonymous call holds on Sura until the final confession on black', () => {
  const ep = REELS_EPISODES.ep02_storyteller;
  const start = ep.beats.findIndex(b => b.id === 'telepon');
  assert.ok(start > ep.beats.findIndex(b => b.id === 'rahasia'));
  const call = ep.beats.slice(start, -1);
  assert.deepEqual(call.map(b => b.speaker ?? b.offscreenSpeaker), [
    'sura', 'Suara di telepon', 'sura', 'Suara di telepon', 'sura', 'Suara di telepon',
  ]);
  for (const [i, beat] of call.entries()) {
    assert.equal(beat.mode, 'cutscene');
    assert.equal(beat.illustration, 'reels/ep02-telepon-sura.png');
    assert.equal(beat.actors.length, 0);
    assert.ok(!beat.prop && !beat.pendant);
    if (i) assert.equal(beat.zoom![0], call[i - 1].zoom![1]);
  }
  assert.equal(call.at(-1)!.narration, 'Nggak mungkin, Sura…');
  const last = ep.beats.at(-1)!;
  assert.equal(last.mode, 'intertitle');
  assert.equal(last.narration, 'Aku sendiri yang menguburnya.');
  assert.equal(last.offscreenSpeaker, call.at(-1)!.offscreenSpeaker);
  assert.ok(!last.illustration && !last.cliffhanger && !last.actors.length && !last.prop);
  assert.equal(assetsFor({ ...ep, beats: [last] }).size, 0);
});

test('Storyteller · EP02 keeps the pause and the final line on the playback clock, including on seek', () => {
  const ep = REELS_EPISODES.ep02_storyteller;
  const clock = timeline(ep);
  const cut = clock.starts.at(-1)!;
  assert.equal(clock.at(cut - 0.01).beatId, 'mustahil');
  assert.equal(clock.at(cut).beatId, 'kubur');
  assert.equal(clock.at(cut + 1.79).speech, 0);
  assert.ok(clock.at(cut + 1.81).speech > 0);
  assert.ok(clock.at(cut + 5.19).speech < 1);
  assert.equal(clock.at(cut + 5.21).speech, 1);
  assert.ok(clock.duration - cut >= 6.2);
  assert.equal(clock.at(cut + 0.5).speech, 0);
});

test('Storyteller · the same pendant is concealed, dropped, picked up by Sura and returned exactly once', () => {
  const beats = REELS_EPISODES.ep02_storyteller.beats;
  const hidden = beats.find(b => b.id === 'sembunyi')!.actors[0];
  assert.equal(hidden.pose, 'reels/joko-liontin.png');
  assert.equal(hidden.frames!.at(-1)![1], 0);
  assert.deepEqual(beats.filter(b => b.pendant).map(b => [b.id, b.pendant]), [
    ['putus', 'fall'], ['jatuh', 'floor'], ['pergi', 'return'], ['tolong', 'floor'],
  ]);
  for (const b of beats) {
    const holdsPendant = b.actors.some(a => a.who === 'sura' && a.frames?.some(([, frame]) =>
      a.pose === 'reels/ep02-reaksi-liontin.png' ? frame < 3 : frame === 2));
    if (holdsPendant) assert.equal(b.pendant, undefined, b.id);
    assert.ok(b.captions.length, b.id);
    assert.equal(b.captionDurationsSec!.reduce((a, n) => a + n, 0), b.fallbackDurationSec);
  }
});

const scene = (id: string) => silent.beats.find(b => b.id === id)!;

test('head widths stay registered across seated, standing and walking poses', () => {
  // Source widths measured without the lifted hand, cane, straw hat or seedlings.
  for (const [sceneId, who, head, expected, walk] of [
    ['awal', 'joko', 202, 186, false],
    ['sepi', 'joko', 193, 186, false],
    ['laras', 'karto', 229, 182, false],
    ['laras', 'joko', 229, 186, false],
    ['laras', 'laras', 265, 180, false],
    ['lambai', 'laras', 261, 180, false],
    ['laras', 'laras', 158, 180, true],
    ['rantang', 'karto', 210, 182, true],
    ['rawat', 'karto', 302, 182, false],
    ['minggu', 'joko', 180, 186, true],
    ['tumbuh', 'joko', 190, 186, false],
    ['jemur', 'joko', 336, 186, false],
  ] as const) {
    const a = scene(sceneId).actors.find(x => x.who === who)!;
    const width = head * spriteScale(a, walk ? a.walk! : a.pose, 0);
    assert.ok(Math.abs(width - expected) < expected * 0.05, sceneId + ' ' + who);
  }
});

test('Laras looks down at seated Joko through the greeting and keeps her level gaze when he stands', () => {
  const pose = (id: string) => scene(id).actors.find(a => a.who === 'laras')!;
  const down = 'reels/laras-tatap-joko-v3.png';
  for (const id of ['laras', 'heran', 'malu']) {
    const actor = pose(id);
    assert.equal(actor.pose, down);
    assert.equal(actor.left, true);
    assert.ok(actor.x > scene(id).actors.find(a => a.who === 'joko')!.x);
  }
  const arrival = pose('laras');
  assert.equal(actorMotion(arrival, { local: 0, progress: 0 }).file, arrival.walk);
  assert.equal(actorMotion(arrival, { local: arrival.arrival!, progress: 0.3 }).file, down);
  assert.equal(pose('heran').frames!.at(-1)![1], pose('malu').frames![0][1]);
  assert.equal(pose('malu').frames!.at(-1)![1], 0);
  for (const id of ['lambai', 'minggu']) assert.equal(pose(id).pose, 'reels/laras-pematang.png');
  assert.ok(!assetsFor(episode).has(down));
});

test('walk cycles land on a rest pose and reproduce after scrubbing', () => {
  for (const id of ['rantang', 'laras', 'sapa', 'minggu', 'ikut']) {
    const walker = scene(id).actors.find(a => a.stride && a.who !== 'oyen')!;
    const pose = (t: number) => actorMotion(walker, { local: t * walker.arrival!, progress: t / 3 });
    const first = pose(0.42);
    const used = new Set<number>();
    let previous = -1;
    for (let i = 0; i < 100; i++) {
      const state = pose(i / 100);
      assert.ok(state.entry > previous);
      previous = state.entry;
      assert.equal(state.file, walker.walk);
      used.add(state.frame!);
    }
    assert.equal(used.size, 8);
    assert.equal(pose(1).file, walker.pose);
    assert.equal(pose(1).entry, 1);
    assert.deepEqual(pose(0.42), first);
  }
});

test('planting reverses to remove the crowded seedling and laughter lasts through the entrance', () => {
  assert.deepEqual(scene('awal').actors[0].frames!.slice(0, 8).map(pair => pair[1]), [0, 1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual(scene('bibit').actors[0].frames!.slice(0, 8).map(pair => pair[1]), [7, 6, 5, 4, 3, 2, 1, 0]);
  const b = scene('laras');
  const arrival = b.actors.find(a => a.who === 'laras')!.arrival!;
  const faces = (local: number) => b.actors.slice(0, 2).map(a => actorMotion(a, {
    local, progress: local / (0.12 + b.fallbackDurationSec + b.tailPauseSec),
  }).frame);
  assert.deepEqual(faces(arrival - 0.5), [4, 0]);
  assert.deepEqual(faces(arrival), [4, 0]);
  assert.deepEqual(faces(arrival + 0.25), [4, 1]);
  assert.deepEqual(faces(arrival + 1.1), [6, 2]);
});

test('barn dialogue stays indoors on both sides of the Oyen illustration', () => {
  const indoor = silent.beats.filter(b => b.location === 'dalam_lumbung');
  assert.deepEqual(indoor.map(b => b.id), ['jerami', 'mpus', 'oyen', 'pangku', 'gurau']);
  const files = assetsFor(silent);
  assert.ok(files.has('reels/dalam-lumbung-v3.png'));
  assert.ok(!assetsFor(episode).has('reels/dalam-lumbung-v3.png'));
  const interiorOnly = assetsFor({ ...silent, beats: indoor });
  assert.ok(!interiorOnly.has('layer-mid-village.png') && !interiorOnly.has('layer-far-sky.jpg'));
  assert.ok(!interiorOnly.has('layer-foreground.png') && !interiorOnly.has('layer-sawah-depan.png'));
  assert.equal(scene('ikut').location, 'jemuran');
});

test('Joko then Karto tilt down as Oyen emerges and keep watching him when called', () => {
  const shot = scene('mpus');
  const duration = 0.12 + shot.fallbackDurationSec + shot.tailPauseSec;
  const pairAt = (seconds: number) => shot.actors.slice(0, 2).map(a =>
    actorMotion(a, { local: seconds, progress: seconds / duration }));
  const neutral = scene('jerami').actors;
  const down = 'reels/tatap-jerami-v1.png';
  const files = assetsFor({ ...silent, beats: [shot] });
  for (const actor of neutral) assert.ok(files.has(actor.pose));
  assert.ok(files.has(down) && !files.has(scene('gurau').actors[0].pose));
  assert.deepEqual(pairAt(2.5).map(a => a.file), neutral.map(a => a.pose));
  assert.deepEqual(pairAt(3).map(a => a.file), [neutral[0].pose, down]);
  assert.deepEqual(pairAt(3.5).map(a => [a.file, a.frame]), [[down, 5], [down, 2]]);
  for (const [i, actor] of scene('oyen').actors.slice(0, 2).entries()) {
    assert.equal(actor.x, neutral[i].x);
    assert.equal(shot.actors[i].x, actor.x);
    assert.equal(actor.pose, down);
    assert.equal(pairAt(duration)[i].frame, actor.frames![0][1]);
    assert.equal(pairAt(0)[i].file, neutral[i].pose);
  }
});

test('Oyen follows Joko out of the barn before the necklace reveal', () => {
  assert.equal(scene('pangku').illustration, 'reels/pangku-oyen-v2.png');
  assert.ok(scene('gurau').actors.some(a => a.who === 'oyen' && a.lap));
  const arrival = scene('ikut').actors;
  assert.ok(arrival[0].arrival! < arrival[1].arrival!);
  for (const id of ['jemur', 'sayang', 'sisa']) {
    const b = scene(id);
    assert.equal(b.location, 'jemuran');
    assert.deepEqual(b.actors.map(a => [a.who, a.x]), arrival.map(a => [a.who, a.x]));
  }
  assert.match(scene('sisa').narration, /Mbah/);
});

test('the same three roots carry into two foreground rows until harvest', () => {
  const stages = silent.beats.filter(b => b.growth);
  assert.deepEqual(stages.map(s => s.id), ['sapa', 'lambai', 'minggu', 'tumbuh', 'panen', 'pandang', 'tunggu']);
  for (const [index, beat] of stages.entries()) {
    const prev = stages[index - 1];
    if (prev) {
      assert.ok((prev.weeks?.growth ?? prev.growth!) <= beat.growth!);
      assert.equal(prev.camera[1], beat.camera[0]);
    }
  }
  const actor = scene('sapa').actors[0];
  const pan = 0.26;
  const root = actor.x - 93 * pan + spriteScale(actor, actor.pose, 0) * 140;
  const shoots = riceClumps(pan, 0.1);
  const full = riceClumps(pan, 1);
  for (const dx of [-82, 0, 88]) {
    assert.ok(shoots.some(t => Math.abs(t.x - root - dx) < 0.01 && Math.abs(t.y - 1110 - dx * 0.12) < 0.01));
  }
  const moved = riceClumps(pan + 0.5, 1);
  for (const [i, t] of full.entries()) {
    assert.equal(t.x, shoots[i].x);
    assert.equal(t.y, shoots[i].y);
    assert.ok(t.height > shoots[i].height * 2);
    assert.ok(t.y < 1180);
    if (t.y > 1140) assert.ok(t.x - moved[i].x > 93 * 0.5);
  }
  assert.ok(full.some(t => t.x > 400 && t.x < 700 && t.y > 1140));
});

test('harvest leaves short stems at the bundle through the shot of Mbah Karto', () => {
  const x = scene('panen').actors[0].x;
  for (const id of ['panen', 'pandang', 'tunggu']) {
    const beat = scene(id);
    assert.equal(beat.harvestX, x);
    const crop = riceClumps(beat.camera[0], 1, beat.harvestX);
    assert.ok(crop.some(t => t.cut && t.height < 50));
    assert.ok(crop.some(t => !t.cut && t.height > 160));
  }
  assert.ok(!riceClumps(0, 1, scene('tumbuh').harvestX).some(t => t.cut));
});

test('Joko waits for Karto in the present and has lived apart from his father since childhood', () => {
  for (const ep of [silent, REELS_EPISODES.ep01, REELS_EPISODES.pematang_voice]) {
    const text = ep.beats.map(b => b.narration).join(' ');
    assert.match(text, /sejak kecil/i);
    assert.match(text, /Mbah Karto yang membesarkan/i);
    assert.doesNotMatch(text, /meninggal|sejak Joko tinggal sendirian|suara Bapak/i);
    assert.ok(!ep.beats.some(b => b.id === 'bapak' || b.effect === 'memory' || b.actors.some(a => a.who === 'bapak')));
    assert.ok(!assetsFor(ep).has('reels/bapak-chibi-v4.png'));
    assert.deepEqual(ep.beats.slice(0, 4).map(b => b.id), ['pembuka', 'awal', 'sunyi', 'sepi']);
  }
  assert.equal(scene('sunyi').effect, 'ripples');
  assert.deepEqual(scene('sunyi').actors.map(a => a.who), ['joko']);
  assert.equal(scene('awal').camera[1], scene('sunyi').camera[0]);
  assert.equal(scene('awal').actors[0].frames!.at(-1)![1], scene('sunyi').actors[0].frames![0][1]);
});

test('Joko and Karto look at the one cat on Joko’s lap for the entire joke', () => {
  const [elder, joko, cat] = scene('gurau').actors;
  for (const [actor, row] of [[elder, 1], [joko, 0]] as const) {
    assert.equal(actor.pose, 'reels/pangku-tatap-v3.png');
    assert.deepEqual([...new Set(actor.frames!.map(([,frame]) => frame))].sort(), [0,1,2,3].map(i => 4 * row + i));
  }
  assert.equal(cat.who, 'oyen');
  assert.equal(cat.pose, 'reels/oyen-meringkuk-v3.png');
  assert.equal(cat.frames!.at(-1)![1], 2);
  assert.ok(cat.lap && cat.x > 0 && cat.x < 90);
});

test('Joko rises, wipes his brow, then looks down at the original three seedlings', () => {
  const rest = scene('sepi');
  const [joko] = rest.actors;
  assert.equal(rest.prop, 'seedlings');
  assert.ok(assetsFor({ ...silent, beats: [rest] }).has('reels/tanam-v2.png'));
  assert.ok(scene('sendiri').actors[0].frames!.every(([, f]) => f >= 3));
  assert.equal(joko.pose, 'reels/joko-rehat-v4.png');
  assert.ok(!assetsFor(silent).has('v5/joko-petani-concerned.png'));
  assert.ok(assetsFor(episode).has('v5/joko-petani-concerned.png'));
  assert.deepEqual(joko.frames!.slice(0, 8).map(([, f]) => f), [0, 1, 2, 3, 4, 5, 6, 7]);
  for (const [progress, expected] of [[0.24, 4], [0.7, 7]] as const) {
    assert.equal(actorMotion(joko, { local: progress * rest.fallbackDurationSec, progress }).frame, expected);
  }
  assert.equal(scene('sunyi').camera[1], rest.camera[0]);
  assert.equal(rest.camera[1], scene('sendiri').camera[0]);
});

test('the crooked rows stay on the right of the seated pair through Laras’s entrance', () => {
  for (const id of ['nasi', 'ikan', 'lurus', 'miring', 'asal', 'meniru', 'laras', 'heran', 'malu']) {
    const beat = scene(id);
    assert.equal(beat.prop, 'crookedRows');
    assert.ok(assetsFor({ ...silent, beats: [beat] }).has('reels/tanam-v2.png'));
    for (const pan of beat.camera) {
      const visible = lunchRows(pan).filter(p => p.x < 1040);
      assert.ok(visible.length >= 12);
      assert.ok(visible.every(p => p.x > 542 - pan * 93 + 130 && p.y < 1180));
      const front = visible.filter(p => p.row === 3);
      assert.ok(front.length >= 3 && front[0].y - front[2].y >= 35);
    }
  }
  assert.equal(scene('gurau').prop, 'straw');
});

test('Oyen changes who gets the two pieces of fish at lunch', () => {
  assert.match(scene('ikan').narration, /Satu buat Joko, satu buat Mbah/);
  assert.match(scene('mpus').narration, /Pus… Pus…/);
  assert.match(scene('oyen').narration, /ikan goreng.*Oyen/);
  assert.match(scene('gurau').narration, /Satu buat Mbah, satu buat Oyen/);
  assert.match(scene('gurau').captions.at(-1)!, /gendong/);
});

test('standing pairs share their ground and crown lines across the week cuts', () => {
  for (const [actors, jHeight, lHeight] of [
    [scene('lambai').actors, 603, 687],
    [scene('minggu').actors, 563, 687],
    [scene('tumbuh').weeks!.actors, 473, 505],
  ] as const) {
    const [j, l] = actors;
    assert.ok(Math.abs(spriteScale(j, j.pose, 0) * jHeight - spriteScale(l, l.pose, 0) * lHeight) < 4);
  }
  const file = 'reels/rawat-padi-v5.png';
  const upper = spriteRect(file, 0, 1499, 1049);
  const lower = spriteRect(file, 4, 1499, 1049);
  assert.ok(upper.h > 470 && upper.h < 520);
  assert.equal(lower.sy, upper.h);
  assert.equal(lower.sy + lower.floor, 1029);
});

test('all Reels poses use a shared footing during walks, pans, cuts and replay', () => {
  for (const ep of [silent, episode, REELS_EPISODES.ep02]) {
    const clock = timeline(ep);
    for (const [i, beat] of ep.beats.entries()) {
      const ground = beat.cliffhanger ? stageGrid.vote : stageGrid.floor;
      const duration = (clock.starts[i+1] ?? clock.duration) - clock.starts[i];
      for (const p of [0, 0.1, 0.4, 0.7, 0.99]) {
        const shot = weekShot(beat, clock.at(clock.starts[i] + p * duration));
        for (const a of shot.actors) {
          const at = (pan: number) => stagePoint(a, shot.actors, shot.motion, ground, pan);
          const { x, y, entry } = at(0);
          assert.equal(y, a.lap ? ground - stageGrid.lap : ground);
          assert.ok(Math.abs(at(1).x - x + stageGrid.pan) < 1e-6);
          if (a.lap) {
            const host = shot.actors.find(a => a.who === 'joko')!;
            assert.equal(x, stagePoint(host, shot.actors, shot.motion, ground, 0).x + a.x);
          } else if (entry === 1) assert.equal(x % stageGrid.step, 0);
        }
      }
    }
  }
  assert.equal(soleInset('reels/bapak-chibi-v4.png'), 44);
  assert.equal(soleInset('v5/joko-petani-idle-v4.png'), 12);
  assert.equal(soleInset('joko-petani-harvest.png'), 0);
});

test('weekly cuts change the crop between shots and leave the narration running', () => {
  const clock = timeline(silent);
  const at = (id: string, p: number) => {
    const i = silent.beats.findIndex(b => b.id === id);
    const frame = clock.at(clock.starts[i] + (clock.starts[i+1] - clock.starts[i]) * p);
    return weekShot(silent.beats[i], frame);
  };
  const shots = [at('minggu', 0.25), at('minggu', 0.8), at('tumbuh', 0.2), at('tumbuh', 0.8)];
  assert.deepEqual(shots.map(s => s.week), [1, 2, 4, 8]);
  assert.deepEqual(shots.map(s => s.actors.map(a => a.who)), [
    ['joko','laras'], ['joko'], ['joko'], ['joko','laras'],
  ]);
  assert.ok(shots.every((s,i) => !i || s.growth! > shots[i-1].growth!));
  assert.equal(new Set(shots.map(s => s.actors[0].x)).size, 4);
  assert.ok(shots[3].actors[1].left && shots[3].actors[1].x > 800);
  assert.equal(shots[3].actors[0].pose, scene('sepi').actors[0].pose);
  for (const id of ['minggu','tumbuh']) {
    const cut = scene(id).weeks!.at;
    assert.equal(at(id, 0.1).growth, at(id, cut - 0.01).growth);
    assert.equal(at(id, cut + 0.01).growth, at(id, 0.98).growth);
    assert.ok(at(id, cut).flash > 0.8 && at(id, 0.8).flash === 0);
    assert.deepEqual(at(id, 0.75), at(id, 0.75));
  }
});

test('the archived teaser vote still has its ten second buffer', () => {
  const last = episode.beats.at(-1)!;
  const clock = timeline(episode, { [last.id]: 4 });
  const start = clock.starts.at(-1)!;
  const original = 0.12 + (episode.silent ? 9 : 4) + last.tailPauseSec;
  assert.ok(Math.abs(clock.duration - start - original - 10) < 1e-6);
  assert.equal(clock.at(clock.duration - 0.01).beatId, last.id);
  assert.equal(clock.at(start + original).speech, 1);
  assert.ok(clock.cues.every(cue => cue.t < start + original));
});

test('card light alternates evenly, ends neutral and locks to the preview selection', () => {
  for (const duration of [19.68, 16.77]) {
    let balance = 0;
    for (let i = 0; i <= 100; i++) {
      const time = i * duration / 100;
      const left = choiceGlow(1, time, duration);
      const right = choiceGlow(2, time, duration);
      assert.ok(left >= 0 && left <= 1 && right >= 0 && right <= 1);
      assert.equal(left * right, 0);
      balance += left - right;
      assert.equal(choiceGlow(1, time, duration, 2), 0);
      assert.equal(choiceGlow(2, time, duration, 2), 1);
    }
    assert.ok(Math.abs(balance) < 1e-6);
    assert.ok(choiceGlow(1, 0.6, duration) > 0.95);
    assert.ok(choiceGlow(2, 1.8, duration) > 0.95);
    assert.equal(choiceGlow(1, duration, duration), 0);
    assert.equal(choiceGlow(2, duration, duration), 0);
  }
});

test('the archived teaser uses the original cards in deck order and invites numbered comments', () => {
  const last = episode.beats.at(-1)!;
  const vote = last.cliffhanger!;
  const opening = episode.beats.slice(0, -1);
  assert.ok(opening.every(b => !b.cliffhanger));
  const all = assetsFor(episode);
  const before = assetsFor({ ...episode, beats: opening });
  assert.deepEqual(choiceCards.map(c => [c.number, vote[c.label]]), [[1, vote.leftLabel], [2, vote.rightLabel]]);
  assert.deepEqual(choiceCards.map(card => card.back), ['tarot-back-left.png', 'tarot-back-right.png']);
  assert.equal(vote.ctaLine, 'Ketik comment 1 atau 2');
  for (const card of choiceCards) {
    assert.ok(all.has(card.back) && !before.has(card.back));
    const png = readFileSync('public/assets/hd-pixel/' + card.back);
    assert.ok(Math.abs(card.h - card.w * png.readUInt32BE(20) / png.readUInt32BE(16)) < 1);
    assert.ok(card.x > 0 && card.x + card.w <= 960);
    assert.ok(card.y > stageGrid.vote && card.y + card.h < 1450);
    assert.ok(card.w >= 1080 * 0.40, 'each choice fills at least 40% of the reel width');
  }
  const [left, right] = choiceCards;
  assert.ok(left.x + left.w < right.x);
});

test('ep03 Makam Tanpa Mayat loads all assets, stages Mpus in house scenes, and maps valid sprite scales', () => {
  const ep03 = REELS_EPISODES.ep03;
  assert.ok(ep03, 'ep03 should be registered');
  assert.equal(ep03.episodeTitle, 'Makam Tanpa Mayat');
  assert.equal(ep03.silent, true);
  const assets = assetsFor(ep03);
  assert.ok(assets.has('reels/ep03-rumah-karto.png'));
  assert.ok(assets.has('reels/ep03-pemakaman-tua.png'));
  assert.ok(assets.has('reels/ep03-parallax-pohon-malam.png'));
  assert.ok(assets.has('reels/ep03-joko-malam.png'));
  assert.ok(assets.has('reels/ep03-karto-malam.png'));
  assert.ok(assets.has('reels/ep03-karto-keluar-malam.png'));
  assert.ok(assets.has('reels/ep03-nisan-joko.png'));
  assert.ok(assets.has('reels/ep03-nisan-detail.png'));
  assert.ok(assets.has('reels/ep03-koran-pejabat.png'));
  for (const file of assets) {
    assert.ok(existsSync('public/assets/hd-pixel/' + file), 'missing asset: ' + file);
  }
  const houseBeats = ep03.beats.filter(b => b.location === 'rumah_karto' && b.mode === 'stage');
  assert.ok(houseBeats.length >= 10);
  assert.ok(houseBeats.every(b => b.actors.some(a => a.who === 'oyen')), 'Mpus listens in every house stage scene');
  for (const beat of ep03.beats) {
    for (const actor of beat.actors) {
      assert.ok(spriteScale(actor, actor.pose, 756) > 0, 'valid sprite scale for ' + actor.pose);
    }
  }
  const clock = timeline(ep03);
  assert.ok(clock.duration > 70 && clock.duration < 150, 'ep03 duration should be ~1.5-2.5 minutes');
});
