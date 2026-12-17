#!/usr/bin/env python3
"""Synthesize the card-reveal stings. No recorded samples."""

import math
import struct
import subprocess
import wave
from pathlib import Path

RATE = 44100
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "sfx"


def tone(freq: float, t: float, decay: float, amp: float, delay: float = 0.0) -> float:
    if t < delay:
        return 0.0
    age = t - delay
    return amp * math.sin(2 * math.pi * freq * age) * math.exp(-decay * age)


def render(duration: float, sample_at) -> list[float]:
    count = int(RATE * duration)
    samples = [sample_at(i / RATE) for i in range(count)]
    peak = max(1e-9, max(abs(sample) for sample in samples))
    return [sample / peak * 0.9 for sample in samples]


def sr_at(t: float) -> float:
    notes = (
        (1174.66, 0.00, 11.0, 0.34),
        (1567.98, 0.08, 12.0, 0.30),
        (1975.53, 0.18, 13.0, 0.26),
        (2349.32, 0.30, 14.0, 0.16),
    )
    sparkle = 0.0
    for freq, delay, decay, amp in notes:
        sparkle += tone(freq, t, decay, amp, delay)
        sparkle += tone(freq * 2.01, t, decay + 6, amp * 0.28, delay)
        sparkle += tone(freq * 2.76, t, decay + 9, amp * 0.12, delay)
    shimmer = tone(3135.96, t, 3.2, 0.08, 0.12) * (0.65 + 0.35 * math.sin(2 * math.pi * 14 * t))
    return sparkle + shimmer


def ssr_at(t: float) -> float:
    attack = 1 - math.exp(-t * 28)
    organ_env = attack * math.exp(-1.15 * max(0.0, t - 0.18))
    organ = 0.0
    for freq, amp in (
        (65.41, 0.22),
        (130.81, 0.34),
        (155.56, 0.22),
        (196.00, 0.28),
        (261.63, 0.20),
        (311.13, 0.12),
        (392.00, 0.10),
    ):
        organ += amp * math.sin(2 * math.pi * freq * t)
        organ += amp * 0.34 * math.sin(2 * math.pi * freq * 2 * t)
        organ += amp * 0.08 * math.sin(2 * math.pi * (freq * 1.003) * t)
    bell = (
        tone(523.25, t, 4.2, 0.46)
        + tone(783.99, t, 5.4, 0.28)
        + tone(1046.50, t, 6.2, 0.18)
        + tone(1567.98, t, 7.5, 0.08)
    )
    shimmer = (
        tone(2093.00, t, 2.4, 0.07, 0.22)
        + tone(2637.02, t, 2.8, 0.05, 0.34)
        + tone(3135.96, t, 3.1, 0.035, 0.48)
    ) * (0.7 + 0.3 * math.sin(2 * math.pi * 9 * t))
    return organ * organ_env + bell + shimmer


def write_wav(path: Path, samples: list[float]) -> None:
    with wave.open(str(path), "w") as handle:
        handle.setnchannels(1)
        handle.setsampwidth(2)
        handle.setframerate(RATE)
        frames = b"".join(
            struct.pack("<h", max(-32767, min(32767, int(sample * 32767))))
            for sample in samples
        )
        handle.writeframes(frames)


def to_m4a(wav: Path, m4a: Path) -> None:
    subprocess.run(
        [
            "ffmpeg", "-y", "-i", str(wav),
            "-c:a", "aac", "-b:a", "96k", "-ar", "44100", "-ac", "1",
            "-movflags", "+faststart",
            str(m4a),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    clips = {
        "card-sr": render(1.15, sr_at),
        "card-ssr": render(1.85, ssr_at),
    }
    for name, samples in clips.items():
        wav = OUT / f"{name}.wav"
        m4a = OUT / f"{name}.m4a"
        write_wav(wav, samples)
        to_m4a(wav, m4a)
        wav.unlink()
        print(m4a)


if __name__ == "__main__":
    main()
