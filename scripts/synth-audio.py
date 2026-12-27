#!/usr/bin/env python3
"""
Synthesizes a warm 44.1kHz stereo WAV soundtrack synchronized with GameEngine's
recorded audio_events.json (matching SoundEngine.ts's Nusantara pentatonic melodies,
cutscene dramatic hits, character voice blips, and Golden Ending fanfare).
Zero external dependencies (pure Python stdlib).
"""
from __future__ import annotations

import array
import json
import math
import sys
import wave

SAMPLE_RATE = 44100

TRACK_PATTERNS = {
    "desa_senja": {
        "tempo": 0.44,
        "notes": [261.63, 293.66, 329.63, 392.00, 440.00, 392.00, 329.63, 293.66,
                  261.63, 329.63, 392.00, 523.25, 440.00, 392.00, 329.63, 293.66],
        "bass": [130.81, 130.81, 146.83, 146.83, 164.81, 164.81, 146.83, 146.83],
        "gain": 0.14,
    },
    "pasar_bisnis": {
        "tempo": 0.30,
        "notes": [329.63, 392.00, 440.00, 523.25, 440.00, 392.00, 329.63, 293.66,
                  392.00, 440.00, 523.25, 587.33, 523.25, 440.00, 392.00, 329.63],
        "bass": [164.81, 164.81, 196.00, 196.00, 146.83, 146.83, 164.81, 196.00],
        "gain": 0.14,
    },
    "intrik_politik": {
        "tempo": 0.36,
        "notes": [220.00, 261.63, 246.94, 293.66, 220.00, 329.63, 311.13, 246.94,
                  220.00, 246.94, 261.63, 329.63, 293.66, 261.63, 246.94, 196.00],
        "bass": [110.00, 110.00, 123.47, 123.47, 130.81, 130.81, 98.00, 110.00],
        "gain": 0.15,
    },
    "epik_istana": {
        "tempo": 0.34,
        "notes": [261.63, 329.63, 392.00, 523.25, 587.33, 523.25, 392.00, 440.00,
                  523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 392.00],
        "bass": [130.81, 164.81, 196.00, 196.00, 174.61, 196.00, 130.81, 130.81],
        "gain": 0.16,
    },
    "tragedi": {
        "tempo": 0.56,
        "notes": [220.00, 207.65, 196.00, 174.61, 196.00, 220.00, 164.81, 146.83],
        "bass": [110.00, 110.00, 98.00, 98.00, 87.31, 87.31, 82.41, 82.41],
        "gain": 0.15,
    },
}

VOICE_PITCH = {
    "joko": 330.0,
    "laras": 495.0,
    "darmo": 270.0,
    "hendra": 185.0,
    "sari": 430.0,
    "retno": 395.0,
    "karto": 225.0,
    "jago": 175.0,
    "slamet": 245.0,
    "darmi": 460.0,
    "dika": 540.0,
    "raka": 355.0,
    "netizen": 510.0,
    "trump": 210.0,
    "xi": 200.0,
    "putin": 165.0,
    "narrator": 300.0,
}


def add_tone(
    buf_l: list[float],
    buf_r: list[float],
    start_s: float,
    dur_s: float,
    freq: float,
    amp: float,
    wave_type: str = "triangle",
    pan: float = 0.0,
    freq_end: float | None = None,
) -> None:
    i0 = max(0, int(start_s * SAMPLE_RATE))
    n = int(dur_s * SAMPLE_RATE)
    i1 = min(len(buf_l), i0 + n)
    if i1 <= i0:
        return
    gain_l = amp * (0.5 - 0.35 * pan)
    gain_r = amp * (0.5 + 0.35 * pan)
    phase = 0.0
    for idx in range(i0, i1):
        u = (idx - i0) / max(1, n)
        # Smooth attack/decay envelope
        if u < 0.06:
            env = u / 0.06
        else:
            env = (1.0 - u) ** 1.45
        f = freq if freq_end is None else (freq + (freq_end - freq) * u)
        phase += 2.0 * math.pi * f / SAMPLE_RATE
        if wave_type == "sine":
            s = math.sin(phase)
        elif wave_type == "triangle":
            s = (2.0 / math.pi) * math.asin(math.sin(phase))
        elif wave_type == "square_soft":
            s = math.sin(phase) + 0.3 * math.sin(3.0 * phase)
        else:
            s = math.sin(phase) + 0.45 * math.sin(2.0 * phase)
        v = s * env
        buf_l[idx] += v * gain_l
        buf_r[idx] += v * gain_r


def synthesize(events_path: str, total_dur_s: float, out_wav: str) -> None:
    with open(events_path, "r", encoding="utf-8") as f:
        events = json.load(f)

    total_samples = int((total_dur_s + 0.5) * SAMPLE_RATE)
    buf_l = [0.0] * total_samples
    buf_r = [0.0] * total_samples

    # Build BGM segments from recorded bgm events
    bgm_changes = [(float(e["t"]), str(e["value"])) for e in events if e.get("type") == "bgm"]
    if not bgm_changes:
        bgm_changes = [(0.0, "desa_senja")]
    elif bgm_changes[0][0] > 0.05:
        bgm_changes.insert(0, (0.0, "desa_senja"))

    for seg_idx, (t_start, track_name) in enumerate(bgm_changes):
        t_end = bgm_changes[seg_idx + 1][0] if seg_idx + 1 < len(bgm_changes) else total_dur_s
        pat = TRACK_PATTERNS.get(track_name, TRACK_PATTERNS["desa_senja"])
        tempo = pat["tempo"]
        notes = pat["notes"]
        bass = pat["bass"]
        gain = pat["gain"]
        step = 0
        t = t_start
        while t < t_end:
            note_f = notes[step % len(notes)]
            pan = math.sin(step * 0.7) * 0.35
            add_tone(buf_l, buf_r, t, tempo * 1.15, note_f, gain, "triangle", pan)
            # Soft warm harmony shimmer every 2 steps
            if step % 2 == 0:
                bass_f = bass[(step // 2) % len(bass)]
                add_tone(buf_l, buf_r, t, tempo * 1.9, bass_f, gain * 0.72, "sine", -pan * 0.4)
            step += 1
            t += tempo

    # Overlay SFX & soft character voice blips
    last_blip_t = -1.0
    for e in events:
        t = float(e["t"])
        etype = e.get("type")
        val = str(e.get("value", ""))
        if etype == "blip":
            if t - last_blip_t < 0.065:
                continue
            last_blip_t = t
            f = VOICE_PITCH.get(val, 320.0)
            add_tone(buf_l, buf_r, t, 0.042, f, 0.075, "triangle", 0.0, f * 1.05)
        elif etype == "sfx":
            if val == "cutscene_dung":
                add_tone(buf_l, buf_r, t, 0.72, 118.0, 0.34, "sine", 0.0, 52.0)
                add_tone(buf_l, buf_r, t, 0.55, 220.0, 0.16, "triangle", 0.2, 165.0)
            elif val == "stat_up":
                add_tone(buf_l, buf_r, t, 0.18, 523.25, 0.12, "triangle", -0.2)
                add_tone(buf_l, buf_r, t + 0.08, 0.24, 659.25, 0.13, "triangle", 0.2)
            elif val == "npc_notice":
                add_tone(buf_l, buf_r, t, 0.16, 440.0, 0.10, "sine", 0.15)
            elif val == "ending_good":
                fanfare = [523.25, 659.25, 783.99, 1046.50]
                for k, nf in enumerate(fanfare):
                    add_tone(buf_l, buf_r, t + k * 0.18, 1.4, nf, 0.20, "triangle", (k - 1.5) * 0.2)
                    add_tone(buf_l, buf_r, t + k * 0.18, 1.6, nf * 0.5, 0.12, "sine", 0.0)

    # Smooth 2.0s fade-out at end of video
    fade_samples = int(2.0 * SAMPLE_RATE)
    for i in range(max(0, total_samples - fade_samples), total_samples):
        f = (total_samples - i) / max(1, fade_samples)
        buf_l[i] *= f
        buf_r[i] *= f

    pcm = array.array("h")
    for l_val, r_val in zip(buf_l, buf_r):
        # Soft tanh limiter for warm clean mastering
        cl = int(max(-1.0, min(1.0, math.tanh(l_val * 1.15))) * 32767)
        cr = int(max(-1.0, min(1.0, math.tanh(r_val * 1.15))) * 32767)
        pcm.append(cl)
        pcm.append(cr)

    with wave.open(out_wav, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(pcm.tobytes())

    print(f"Synthesized stereo WAV: {out_wav} ({total_dur_s:.1f}s)")


if __name__ == "__main__":
    if len(sys.argv) < 4:
        print("Usage: synth-audio.py <audio_events.json> <duration_sec> <output.wav>")
        sys.exit(1)
    synthesize(sys.argv[1], float(sys.argv[2]), sys.argv[3])
