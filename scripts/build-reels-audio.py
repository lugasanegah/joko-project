#!/usr/bin/env python3
"""
Two-stage audio pipeline for Episodic Cinematic Reels:
  1) `tts`: Generates natural Indonesian Narrator voiceover clips per beat using
     Microsoft Edge Neural TTS (`id-ID-ArdiNeural`) — OR uses custom human dubber
     recordings if present in `reels-voice/<episode>/<beat_id>.{wav,mp3}`!
     Outputs exact durations (`voice_durations.json`) for frame-accurate sync.
  2) `mix`: Synthesizes Nusantara pentatonic BGM + SFX, smoothly auto-ducks BGM
     underneath the narrator voiceover, and writes final 44.1kHz stereo WAV.
"""
from __future__ import annotations

import array
import hashlib
import json
import math
import os
import subprocess
import sys
import time
import wave

SAMPLE_RATE = 44100
DEFAULT_VOICE = "id-ID-ArdiNeural"
DEFAULT_RATE = "-4%"
DEFAULT_PITCH = "-2Hz"

TRACK_PATTERNS = {
    "desa_senja": {
        "tempo": 0.46,
        "notes": [261.63, 293.66, 329.63, 392.00, 440.00, 392.00, 329.63, 293.66,
                  261.63, 329.63, 392.00, 523.25, 440.00, 392.00, 329.63, 293.66],
        "bass": [130.81, 130.81, 146.83, 146.83, 164.81, 164.81, 146.83, 146.83],
        "gain": 0.16,
    },
    "intrik_politik": {
        "tempo": 0.36,
        "notes": [220.00, 261.63, 246.94, 293.66, 220.00, 329.63, 311.13, 246.94,
                  220.00, 246.94, 261.63, 329.63, 293.66, 261.63, 246.94, 196.00],
        "bass": [110.00, 110.00, 123.47, 123.47, 130.81, 130.81, 98.00, 110.00],
        "gain": 0.18,
    },
    "epik_istana": {
        "tempo": 0.34,
        "notes": [261.63, 329.63, 392.00, 523.25, 587.33, 523.25, 392.00, 440.00,
                  523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 392.00],
        "bass": [130.81, 164.81, 196.00, 196.00, 174.61, 196.00, 130.81, 130.81],
        "gain": 0.19,
    },
}


def convert_to_wav(src_path: str, dst_wav: str) -> float:
    subprocess.run(
        ["afconvert", "-f", "WAVE", "-d", "LEI16@44100", "-c", "2", src_path, dst_wav],
        check=True,
    )
    with wave.open(dst_wav, "rb") as wf:
        return wf.getnframes() / float(wf.getframerate())


def sanitize_for_tts(text: str) -> str:
    # Em-dashes / smart quotes can cause edge-tts SSML connection closes
    return (
        text.replace("—", ", ")
        .replace("–", ", ")
        .replace("…", "...")
        .replace("“", '"')
        .replace("”", '"')
        .strip()
    )


def generate_tts(episode_json: str, voice_dir: str, custom_voice_dir: str, edge_tts_bin: str) -> None:
    with open(episode_json, "r", encoding="utf-8") as f:
        episode = json.load(f)

    os.makedirs(voice_dir, exist_ok=True)
    cache_dir = os.path.join(custom_voice_dir, ".tts-cache")
    os.makedirs(cache_dir, exist_ok=True)
    durations: dict[str, float] = {}

    for beat in episode["beats"]:
        bid = beat["id"]
        text = beat["narration"]
        clean_text = sanitize_for_tts(text)
        dst_wav = os.path.join(voice_dir, f"{bid}.wav")

        # Check for optional human dubber override in reels-voice/<ep>/<beat_id>.{wav,mp3,m4a}
        custom_found = None
        for ext in ("wav", "mp3", "m4a"):
            cand = os.path.join(custom_voice_dir, f"{bid}.{ext}")
            if os.path.isfile(cand):
                custom_found = cand
                break

        if custom_found:
            print(f"  [HUMAN DUB] {bid} <- {custom_found}")
            dur = convert_to_wav(custom_found, dst_wav)
        else:
            key = hashlib.sha1(f"{DEFAULT_VOICE}|{DEFAULT_RATE}|{DEFAULT_PITCH}|{clean_text}".encode()).hexdigest()[:12]
            cached_mp3 = os.path.join(cache_dir, f"{bid}_{key}.mp3")
            if os.path.isfile(cached_mp3) and os.path.getsize(cached_mp3) > 1024:
                print(f"  [CACHED TTS] {bid}")
            else:
                print(f"  [NEURAL TTS] {bid} ({len(clean_text)} chars)...")
                last_err = None
                for attempt in range(1, 5):
                    try:
                        subprocess.run(
                            [
                                edge_tts_bin,
                                "--voice", DEFAULT_VOICE,
                                f"--rate={DEFAULT_RATE}",
                                f"--pitch={DEFAULT_PITCH}",
                                "--text", clean_text,
                                "--write-media", cached_mp3,
                            ],
                            check=True,
                        )
                        if os.path.isfile(cached_mp3) and os.path.getsize(cached_mp3) > 1024:
                            last_err = None
                            break
                    except subprocess.CalledProcessError as exc:
                        last_err = exc
                        wait_s = attempt * 2.0
                        print(f"    retry {attempt}/4 in {wait_s:.0f}s...")
                        time.sleep(wait_s)
                if last_err is not None:
                    raise last_err
                time.sleep(0.7)
            dur = convert_to_wav(cached_mp3, dst_wav)

        durations[bid] = round(dur, 3)
        print(f"    -> {bid}.wav ({dur:.2f}s)")

    out_json = os.path.join(voice_dir, "voice_durations.json")
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(durations, f, indent=2)
    print(f"Saved voice durations -> {out_json} (total voice: {sum(durations.values()):.1f}s)")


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
        env = (u / 0.06) if u < 0.06 else ((1.0 - u) ** 1.45)
        f = freq if freq_end is None else (freq + (freq_end - freq) * u)
        phase += 2.0 * math.pi * f / SAMPLE_RATE
        if wave_type == "sine":
            s = math.sin(phase)
        else:
            s = (2.0 / math.pi) * math.asin(math.sin(phase))
        v = s * env
        buf_l[idx] += v * gain_l
        buf_r[idx] += v * gain_r


def mix_soundtrack(cues_json: str, voice_dir: str, total_dur_s: float, out_wav: str) -> None:
    with open(cues_json, "r", encoding="utf-8") as f:
        cues = json.load(f)

    total_samples = int((total_dur_s + 0.4) * SAMPLE_RATE)
    bgm_l = [0.0] * total_samples
    bgm_r = [0.0] * total_samples
    vox_l = [0.0] * total_samples
    vox_r = [0.0] * total_samples
    duck_mask = [1.0] * total_samples

    # 1. Synthesize BGM beds
    bgm_changes = [(float(c["t"]), str(c["value"])) for c in cues if c.get("type") == "bgm"]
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
            nf = notes[step % len(notes)]
            pan = math.sin(step * 0.7) * 0.35
            add_tone(bgm_l, bgm_r, t, tempo * 1.25, nf, gain, "triangle", pan)
            if step % 2 == 0:
                bf = bass[(step // 2) % len(bass)]
                add_tone(bgm_l, bgm_r, t, tempo * 2.0, bf, gain * 0.75, "sine", -pan * 0.4)
            step += 1
            t += tempo

    # 2. Overlay cinematic SFX cues
    for c in cues:
        if c.get("type") != "sfx":
            continue
        t = float(c["t"])
        val = str(c["value"])
        if val == "cutscene_dung":
            add_tone(bgm_l, bgm_r, t, 0.80, 112.0, 0.40, "sine", 0.0, 48.0)
            add_tone(bgm_l, bgm_r, t, 0.55, 220.0, 0.16, "triangle", 0.2, 165.0)
        elif val == "npc_notice":
            add_tone(bgm_l, bgm_r, t, 0.20, 440.0, 0.14, "sine", 0.15)
            add_tone(bgm_l, bgm_r, t + 0.09, 0.26, 587.33, 0.14, "triangle", -0.15)
        elif val == "card_swipe":
            add_tone(bgm_l, bgm_r, t, 0.32, 320.0, 0.20, "triangle", -0.3, 640.0)
            add_tone(bgm_l, bgm_r, t + 0.12, 0.65, 130.81, 0.28, "sine", 0.0, 98.0)

    # 3. Mix Narrator Voiceover WAVs + compute smooth BGM ducking envelope
    ramp = int(0.18 * SAMPLE_RATE)
    for c in cues:
        if c.get("type") != "voice":
            continue
        t_start = float(c["t"])
        bid = str(c["value"])
        wav_path = os.path.join(voice_dir, f"{bid}.wav")
        if not os.path.isfile(wav_path):
            continue
        with wave.open(wav_path, "rb") as wf:
            raw = wf.readframes(wf.getnframes())
            samples = array.array("h")
            samples.frombytes(raw)
        i0 = max(0, int(t_start * SAMPLE_RATE))
        n_frames = len(samples) // 2
        for k in range(n_frames):
            idx = i0 + k
            if idx >= total_samples:
                break
            vl = samples[k * 2] / 32768.0
            vr = samples[k * 2 + 1] / 32768.0
            vox_l[idx] += vl * 0.96
            vox_r[idx] += vr * 0.96
            duck_mask[idx] = 0.30
        # Smooth duck ramp-in and ramp-out around voice clip
        for r in range(ramp):
            pre = i0 - r
            if 0 <= pre < total_samples:
                duck_mask[pre] = min(duck_mask[pre], 0.30 + 0.70 * (r / ramp))
            post = i0 + n_frames + r
            if 0 <= post < total_samples:
                duck_mask[post] = min(duck_mask[post], 0.30 + 0.70 * (r / ramp))

    # 4. Final stereo master + smooth 1.8s end fade-out
    fade_samples = int(1.8 * SAMPLE_RATE)
    pcm = array.array("h")
    for idx in range(total_samples):
        end_fade = 1.0
        if idx >= total_samples - fade_samples:
            end_fade = (total_samples - idx) / max(1, fade_samples)
        l_mix = (bgm_l[idx] * duck_mask[idx] + vox_l[idx]) * end_fade
        r_mix = (bgm_r[idx] * duck_mask[idx] + vox_r[idx]) * end_fade
        cl = int(max(-1.0, min(1.0, math.tanh(l_mix * 1.08))) * 32767)
        cr = int(max(-1.0, min(1.0, math.tanh(r_mix * 1.08))) * 32767)
        pcm.append(cl)
        pcm.append(cr)

    with wave.open(out_wav, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(pcm.tobytes())

    print(f"Mixed narrated Reels stereo WAV -> {out_wav} ({total_dur_s:.1f}s)")


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "tts":
        generate_tts(sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5])
    elif cmd == "mix":
        mix_soundtrack(sys.argv[2], sys.argv[3], float(sys.argv[4]), sys.argv[5])
    else:
        print("Unknown subcommand:", cmd)
        sys.exit(1)
