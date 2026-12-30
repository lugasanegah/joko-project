#!/usr/bin/env python3
"""
Two-stage audio pipeline for Episodic Cinematic Reels:
  1) `tts`: Generates expressive Indonesian Narrator voiceover clips per beat using:
     - Highest priority: custom human dubber recordings in `reels-voice/<ep>/<beat_id>.{wav,mp3,m4a}`
     - Primary AI dubber: Gemini 3.8 Flash TTS (`Fenrir` by default) with dynamic per-beat
       acting moods (`misterius`, `sedih`, `lucu`, `romantis`, `tegang`, `marah`, `epik`) via
       `GEMINI_API_KEY` from `.env` or environment!
     - Fallback: Microsoft Edge Neural TTS (`id-ID-ArdiNeural`) if no Gemini API key is set.
     Outputs exact durations (`voice_durations.json`) for frame-accurate sync.
  2) `mix`: Synthesizes Nusantara pentatonic BGM + SFX, smoothly auto-ducks BGM
     underneath the narrator voiceover, and writes final 44.1kHz stereo WAV.
"""
from __future__ import annotations

import array
import base64
import hashlib
import json
import math
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
import wave

SAMPLE_RATE = 44100
DEFAULT_GEMINI_VOICE = os.environ.get("REELS_GEMINI_VOICE", "Fenrir")
GEMINI_TTS_MODELS = [
    "gemini-3.8-flash-tts",
    "gemini-3.8-flash-lite-tts",
    "gemini-3.1-flash-tts-preview",
    "gemini-2.5-flash-preview-tts",
]
DEFAULT_EDGE_VOICE = os.environ.get("REELS_EDGE_VOICE", "id-ID-ArdiNeural")

# Dynamic acting styles for Gemini 3.8 Flash TTS (`speechMetadata.style`)
MOOD_STYLES: dict[str, str] = {
    "misterius": "mysterious, calm, intriguing Indonesian cinematic storyteller, unhurried, subtle suspense",
    "hangat": "warm, grounded, gentle nostalgic Indonesian storyteller, natural conversational rhythm",
    "lucu": "playful, lightly amused, witty Indonesian storyteller with a warm smile and lively inflection",
    "romantis": "soft, tender, romantic and heartfelt Indonesian storyteller, warm intimate gentle tone",
    "sedih": "somber, emotional, quiet and touching Indonesian storyteller, soft empathetic cadence",
    "tegang": "tense, urgent, suspenseful Indonesian storyteller, dramatic pacing and sharp focus",
    "marah": "intense, passionate, fiery Indonesian storyteller, strong emotional conviction and grit",
    "epik": "energetic, compelling, charismatic Indonesian storyteller and host with exciting momentum",
}

TRACK_PATTERNS = {
    "desa_senja": {
        "tempo": 0.46,
        "notes": [261.63, 293.66, 329.63, 392.00, 440.00, 392.00, 329.63, 293.66,
                  261.63, 329.63, 392.00, 523.25, 440.00, 392.00, 329.63, 293.66],
        "bass": [130.81, 130.81, 146.83, 146.83, 164.81, 164.81, 146.83, 146.83],
        "gain": 0.15,
    },
    "intrik_politik": {
        "tempo": 0.36,
        "notes": [220.00, 261.63, 246.94, 293.66, 220.00, 329.63, 311.13, 246.94,
                  220.00, 246.94, 261.63, 329.63, 293.66, 261.63, 246.94, 196.00],
        "bass": [110.00, 110.00, 123.47, 123.47, 130.81, 130.81, 98.00, 110.00],
        "gain": 0.17,
    },
    "epik_istana": {
        "tempo": 0.34,
        "notes": [261.63, 329.63, 392.00, 523.25, 587.33, 523.25, 392.00, 440.00,
                  523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 392.00],
        "bass": [130.81, 164.81, 196.00, 196.00, 174.61, 196.00, 130.81, 130.81],
        "gain": 0.18,
    },
}


def load_gemini_api_key() -> str:
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if key:
        return key
    repo_root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    for fname in (".env", ".env.local"):
        env_path = os.path.join(repo_root, fname)
        if os.path.isfile(env_path):
            with open(env_path, "r", encoding="utf-8") as f:
                for line in f:
                    s = line.strip()
                    if s.startswith("GEMINI_API_KEY="):
                        val = s.split("=", 1)[1].strip().strip('"').strip("'")
                        if val:
                            return val
    return ""


def convert_to_wav(src_path: str, dst_wav: str) -> float:
    subprocess.run(
        ["afconvert", "-f", "WAVE", "-d", "LEI16@44100", "-c", "2", src_path, dst_wav],
        check=True,
    )
    with wave.open(dst_wav, "rb") as wf:
        return wf.getnframes() / float(wf.getframerate())


def sanitize_for_tts(text: str) -> str:
    return (
        text.replace("—", ", ")
        .replace("–", ", ")
        .replace("…", "...")
        .replace("“", '"')
        .replace("”", '"')
        .strip()
    )


def format_for_gemini_tts(text: str, mood: str) -> str:
    clean = sanitize_for_tts(text)
    # Add natural subtle breathing pauses only where appropriate
    clean = clean.replace("...", " <short pause> ")
    if mood in ("misterius", "sedih", "romantis"):
        clean = clean.replace(". ", ". <short pause> ")
    return re.sub(r"\s+", " ", clean).strip()


def synth_gemini_tts(
    api_key: str,
    text: str,
    voice_name: str,
    mood: str,
    custom_style: str | None,
    dst_raw_wav: str,
    model_offset: int = 0,
) -> str:
    style = custom_style or MOOD_STYLES.get(mood, MOOD_STYLES["misterius"])
    spoken_text = format_for_gemini_tts(text, mood)
    plain_text = sanitize_for_tts(text)

    def make_body(model_name: str) -> bytes:
        is_38 = model_name.startswith("gemini-3.8-")
        part = (
            {"text": spoken_text, "speechMetadata": {"style": style}}
            if is_38
            else {"text": plain_text}
        )
        return json.dumps({
            "contents": [{"role": "user", "parts": [part]}],
            "generationConfig": {
                "responseModalities": ["AUDIO"],
                "speechConfig": {
                    "voiceConfig": {
                        "prebuiltVoiceConfig": {"voiceName": voice_name}
                    }
                },
            },
        }).encode("utf-8")

    # Rotate starting model across beats to split free-tier RPM cleanly
    ordered_models = [
        GEMINI_TTS_MODELS[(model_offset + i) % len(GEMINI_TTS_MODELS)]
        for i in range(len(GEMINI_TTS_MODELS))
    ]

    last_err = ""
    for attempt in range(1, 6):
        for model in ordered_models:
            raw_body = make_body(model)
            url = (
                f"https://generativelanguage.googleapis.com/v1beta/models/"
                f"{model}:generateContent?key={api_key}"
            )
            req = urllib.request.Request(
                url,
                data=raw_body,
                headers={"Content-Type": "application/json"},
                method="POST",
            )
            try:
                with urllib.request.urlopen(req, timeout=60) as resp:
                    data = json.loads(resp.read().decode("utf-8"))
                parts = data["candidates"][0]["content"]["parts"]
                for p in parts:
                    inline = p.get("inlineData") or p.get("inline_data")
                    if inline and inline.get("data"):
                        mime = inline.get("mimeType") or inline.get("mime_type", "audio/L16;rate=24000")
                        audio_bytes = base64.b64decode(inline["data"])
                        has_container = (
                            audio_bytes[:4] in (b"RIFF", b"fLaC", b"OggS")
                            or audio_bytes[:3] == b"ID3"
                            or audio_bytes[:2] == b"\xff\xfb"
                        )
                        if has_container:
                            with open(dst_raw_wav, "wb") as f:
                                f.write(audio_bytes)
                        else:
                            sr = 24000
                            if "rate=" in mime:
                                try:
                                    sr = int(mime.split("rate=")[1].split(";")[0])
                                except ValueError:
                                    sr = 24000
                            with wave.open(dst_raw_wav, "wb") as wf:
                                wf.setnchannels(1)
                                wf.setsampwidth(2)
                                wf.setframerate(sr)
                                wf.writeframes(audio_bytes)
                        return model
                last_err = f"No audio inlineData from {model}"
            except urllib.error.HTTPError as e:
                body = e.read().decode("utf-8", errors="ignore")
                last_err = f"{model} HTTP {e.code}: {body[:200]}"
                if e.code == 429:
                    print(f"    [429 rate-limit on {model}] trying fallback/waiting...")
                    continue
                print(f"    [{model} HTTP {e.code}] {body[:160]}")
            except Exception as e:
                last_err = f"{model} error: {e}"
                print(f"    [{model} err] {e}")

        wait_s = 22 if "429" in last_err else attempt * 3
        print(f"    waiting {wait_s}s before retry {attempt}/5...")
        time.sleep(wait_s)

    raise RuntimeError(f"Gemini TTS failed after retries: {last_err}")


def generate_tts(episode_json: str, voice_dir: str, custom_voice_dir: str, edge_tts_bin: str) -> None:
    with open(episode_json, "r", encoding="utf-8") as f:
        episode = json.load(f)

    os.makedirs(voice_dir, exist_ok=True)
    cache_dir = os.path.join(custom_voice_dir, ".tts-cache")
    os.makedirs(cache_dir, exist_ok=True)
    durations: dict[str, float] = {}

    gemini_key = load_gemini_api_key()
    use_gemini = bool(gemini_key) and os.environ.get("REELS_TTS_ENGINE", "gemini").lower() != "edge"
    if use_gemini:
        print(f"Using Gemini 3.8 TTS Narrator -> voice={DEFAULT_GEMINI_VOICE} (dynamic per-beat emotion!)")
    else:
        print(f"Using Edge TTS Narrator fallback -> voice={DEFAULT_EDGE_VOICE}")

    gemini_calls = 0
    for idx, beat in enumerate(episode["beats"]):
        bid = beat["id"]
        text = beat["narration"]
        if not text or not text.strip():
            durations[bid] = 0.0
            print(f"  [SILENT BEAT] {bid} (0.00s)")
            continue
        mood = beat.get("voiceMood", "misterius")
        custom_style = beat.get("voiceStyle")
        dst_wav = os.path.join(voice_dir, f"{bid}.wav")

        # 1) Optional human dubber override in reels-voice/<ep>/<beat_id>.{wav,mp3,m4a}
        custom_found = None
        for ext in ("wav", "mp3", "m4a"):
            cand = os.path.join(custom_voice_dir, f"{bid}.{ext}")
            if os.path.isfile(cand):
                custom_found = cand
                break

        if custom_found:
            print(f"  [HUMAN DUB] {bid} <- {custom_found}")
            dur = convert_to_wav(custom_found, dst_wav)
        elif use_gemini:
            style_eff = custom_style or MOOD_STYLES.get(mood, MOOD_STYLES["misterius"])
            key_str = f"gemini38|{DEFAULT_GEMINI_VOICE}|{mood}|{style_eff}|{sanitize_for_tts(text)}"
            h = hashlib.sha1(key_str.encode()).hexdigest()[:12]
            cached_wav = os.path.join(cache_dir, f"{bid}_gemini_{DEFAULT_GEMINI_VOICE}_{h}.wav")
            if os.path.isfile(cached_wav) and os.path.getsize(cached_wav) > 4096:
                print(f"  [CACHED GEMINI {DEFAULT_GEMINI_VOICE} • {mood}] {bid}")
            else:
                if gemini_calls > 0:
                    # Polite spacing for Free Tier RPM across flash + flash-lite
                    time.sleep(8.0)
                print(f"  [GEMINI TTS {DEFAULT_GEMINI_VOICE} • {mood}] {bid} ({len(text)} chars)...")
                used_model = synth_gemini_tts(
                    gemini_key, text, DEFAULT_GEMINI_VOICE, mood, custom_style, cached_wav, model_offset=idx
                )
                gemini_calls += 1
                print(f"    generated via {used_model}")
            dur = convert_to_wav(cached_wav, dst_wav)
        else:
            clean_text = sanitize_for_tts(text)
            key = hashlib.sha1(f"{DEFAULT_EDGE_VOICE}|-4%|-2Hz|{clean_text}".encode()).hexdigest()[:12]
            cached_mp3 = os.path.join(cache_dir, f"{bid}_{key}.mp3")
            if os.path.isfile(cached_mp3) and os.path.getsize(cached_mp3) > 1024:
                print(f"  [CACHED EDGE TTS] {bid}")
            else:
                print(f"  [EDGE TTS] {bid} ({len(clean_text)} chars)...")
                last_err = None
                for attempt in range(1, 5):
                    try:
                        subprocess.run(
                            [
                                edge_tts_bin,
                                "--voice", DEFAULT_EDGE_VOICE,
                                "--rate=-4%",
                                "--pitch=-2Hz",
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
                        time.sleep(attempt * 2.0)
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
            add_tone(bgm_l, bgm_r, t, 0.80, 112.0, 0.36, "sine", 0.0, 48.0)
            add_tone(bgm_l, bgm_r, t, 0.55, 220.0, 0.14, "triangle", 0.2, 165.0)
        elif val == "npc_notice":
            add_tone(bgm_l, bgm_r, t, 0.20, 440.0, 0.12, "sine", 0.15)
            add_tone(bgm_l, bgm_r, t + 0.09, 0.26, 587.33, 0.12, "triangle", -0.15)
        elif val == "card_swipe":
            add_tone(bgm_l, bgm_r, t, 0.32, 320.0, 0.18, "triangle", -0.3, 640.0)
            add_tone(bgm_l, bgm_r, t + 0.12, 0.65, 130.81, 0.26, "sine", 0.0, 98.0)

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
            vox_l[idx] += vl * 1.02
            vox_r[idx] += vr * 1.02
            duck_mask[idx] = 0.26
        for r in range(ramp):
            pre = i0 - r
            if 0 <= pre < total_samples:
                duck_mask[pre] = min(duck_mask[pre], 0.26 + 0.74 * (r / ramp))
            post = i0 + n_frames + r
            if 0 <= post < total_samples:
                duck_mask[post] = min(duck_mask[post], 0.26 + 0.74 * (r / ramp))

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
