#!/usr/bin/env python3
"""Mix hymn 715 from Alexander Holm's Salamander Grand Piano samples (CC BY 3.0).

The Tone.js salamander set samples every minor third. Missing pitches are
reproduced by resampling the nearest recorded note, which keeps the piano's
attack and decay. Voices are balanced so the soprano leads and the harmony
stays present.
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

SAMPLE_DIR = Path("/tmp/samples")
RATE = 44100
# MIDI numbers of the samples that were downloaded.
SAMPLE_MIDI = {
    45: "A2",
    48: "C3",
    51: "Ds3",
    54: "Fs3",
    57: "A3",
    60: "C4",
    63: "Ds4",
    66: "Fs4",
    69: "A4",
    72: "C5",
    75: "Ds5",
    78: "Fs5",
    81: "A5",
    84: "C6",
}


def decode(name):
    raw = subprocess.check_output(
        ["ffmpeg", "-v", "error", "-i", str(SAMPLE_DIR / f"{name}.mp3"), "-f", "f32le", "-ac", "2", "-ar", str(RATE), "pipe:1"]
    )
    audio = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()
    peak = np.max(np.abs(audio)) or 1
    return audio / peak


def nearest_sample(pitch):
    return min(SAMPLE_MIDI, key=lambda midi: abs(midi - pitch))


def pitched(cache, samples, pitch):
    if pitch in cache:
        return cache[pitch]
    source = nearest_sample(pitch)
    ratio = 2 ** ((pitch - source) / 12)
    original = samples[source]
    length = max(2, int(round(len(original) / ratio)))
    grid = np.linspace(0, len(original) - 1, length)
    left = np.interp(grid, np.arange(len(original)), original[:, 0])
    right = np.interp(grid, np.arange(len(original)), original[:, 1])
    audio = np.column_stack([left, right]).astype(np.float32)
    cache[pitch] = audio
    return audio


def main():
    spec = json.loads(Path(sys.argv[1]).read_text())
    out = Path(sys.argv[2])
    samples = {midi: decode(name) for midi, name in SAMPLE_MIDI.items()}
    cache = {}
    frames = int(spec["duration"] * RATE) + RATE
    mix = np.zeros((frames, 2), dtype=np.float32)
    attack = int(0.012 * RATE)
    for event in spec["events"]:
        note = pitched(cache, samples, event["midi"])
        start = int(event["start"] * RATE)
        sustain = int(event["dur"] * RATE)
        release = int((0.16 if event.get("slur") else 0.09) * RATE)
        total = min(len(note), sustain + release)
        if total < 8 or start >= frames:
            continue
        clip = note[:total].copy()
        envelope = np.ones(total, dtype=np.float32)
        envelope[: min(attack, total)] = np.linspace(0, 1, min(attack, total), dtype=np.float32)
        if release > 0 and total > sustain:
            envelope[sustain:] = np.linspace(1, 0, total - sustain, dtype=np.float32)
        # Let the recorded hammer attack through, then follow the sample's own decay.
        clip *= envelope[:, None] * event["gain"]
        end = min(frames, start + total)
        mix[start:end] += clip[: end - start]
    peak = float(np.max(np.abs(mix))) or 1
    mix *= 0.89 / peak
    raw = mix.astype(np.float32).tobytes()
    encode = subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(RATE), "-ac", "2", "-i", "pipe:0",
            "-c:a", "aac", "-b:a", "160k", "-ar", "32000", "-ac", "2",
            str(out),
        ],
        input=raw,
        check=True,
    )
    print("audio", out, "peak", round(peak, 3), "events", len(spec["events"]))
    return encode


if __name__ == "__main__":
    main()
