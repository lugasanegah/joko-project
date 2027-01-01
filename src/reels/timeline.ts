import type { ReelsBeat, ReelsEpisode } from './episodes';

interface Cue {
  t: number;
  type: 'bgm' | 'sfx' | 'voice';
  value: string;
}

export function pageSeconds(page: string) {
  return Math.max(2.65, page.length / 12, page.split(/\s+/).length * 60 / 113);
}

export function usesCaptionTiming(episode: ReelsEpisode) {
  return Boolean(episode.silent || episode.narrationTrack);
}

// One clock for the canvas, preview audio and offline mixer. A seek never replays a cue.
export function timeline(episode: ReelsEpisode, durations: Record<string, number> = {}) {
  const fixed = usesCaptionTiming(episode);
  const cues: Cue[] = [];
  let duration = 0;
  const shots = episode.beats.map((beat, i) => {
    const start = duration;
    const lead = beat.leadSec ?? (beat.mode === 'opening' ? 0 : 0.12);
    const clip = fixed ? 0 : durations[beat.id];
    const voice = Number.isFinite(clip) && clip > 0 ? clip : beat.fallbackDurationSec;
    if (!fixed) {
      if (beat.bgm !== episode.beats[i - 1]?.bgm) cues.push({ t: start, type: 'bgm', value: beat.bgm });
      if (beat.sfx) cues.push({ t: start, type: 'sfx', value: beat.sfx });
      cues.push({ t: start + lead, type: 'voice', value: beat.id });
    }
    duration += lead + voice + beat.tailPauseSec + (beat.cliffhanger?.extraSeconds ?? 0);
    let cursor = lead;
    const pageEnds = fixed
      ? beat.captions.map((page, j) => cursor += beat.captionDurationsSec?.[j] ?? pageSeconds(page))
      : [];
    return { beat, start, end: duration, lead, voice, pageEnds };
  });
  function at(time: number) {
    const elapsed = Math.max(0, Math.min(time, duration));
    const next = shots.findIndex(s => elapsed < s.end);
    const beatIndex = next < 0 ? shots.length - 1 : next;
    const { beat, start, end, lead, voice, pageEnds } = shots[beatIndex];
    const local = elapsed - start;
    const page = pageEnds.findIndex(end => local < end);
    return {
      page: pageEnds.length ? (page < 0 ? pageEnds.length - 1 : page) : undefined,
      done: elapsed >= duration, elapsed, beatIndex, beatId: beat.id, totalBeats: shots.length,
      duration: end - start, progress: local / (end - start), local, speech: Math.min(1, Math.max(0, (local - lead) / voice)),
    };
  }
  return { cues, duration, at, starts: shots.map(s => s.start) };
}
export type Frame = ReturnType<ReturnType<typeof timeline>['at']>;

// Only the actors restart at a week cut. Captions and camera stay on the episode clock.
export function weekShot(beat: ReelsBeat, frame: Frame) {
  const { weeks } = beat;
  if (!weeks) return { week: undefined, actors: beat.actors, growth: beat.growth, daylight: beat.daylight, motion: frame, flash: 0 };
  const after = frame.progress >= weeks.at;
  const stage = after ? weeks : beat;
  const start = after ? weeks.at : 0;
  const span = after ? 1 - weeks.at : weeks.at;
  const duration = frame.duration;
  const progress = (frame.progress - start) / span;
  const edge = Math.min(progress, 1 - progress) * span * duration;
  return {
    week: after ? weeks.next : weeks.first,
    actors: stage.actors, growth: stage.growth, daylight: stage.daylight,
    motion: { ...frame, local: progress * span * duration, progress },
    flash: 0.47 * (1 + Math.cos(Math.PI * Math.min(1, edge / 0.18))),
  };
}
