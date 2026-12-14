#!/usr/bin/env python3
"""Generate VoiceOver clips via OpenRouter TTS and wrap raw PCM into WAV files.

Usage: python3 scripts/generate_voiceover.py
"""
import json
import os
import struct
import urllib.request

API_KEY = os.environ.get("OPENROUTER_API_KEY")
ENDPOINT = "https://openrouter.ai/api/v1/audio/speech"
MODEL = "heygen/heygen-voice-1-turbo:free"
VOICE = "nadine"

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "public", "voiceover")

# One narration line per scene, timed to fit scene durations (4/6/10/10/8/6/6 s)
SCRIPTS = [
    ("01-title", "Welcome to Gritsa — one portal for your entire team. Let's take a quick tour."),
    ("02-login", "Signing in is effortless. Just your work email, a password, and you're in — secured with role-based access."),
    ("03-dashboard", "The dashboard gives every employee an instant overview: leave balances, holidays, active projects, and one-click quick actions."),
    ("04-timesheet", "Filling a timesheet takes seconds. Pick the day, log your work, and submit — no spreadsheets, no chasing."),
    ("05-leave", "Need time off? Apply for leave in a couple of clicks. Your balance updates instantly, and the request goes straight to your manager."),
    ("06-manager", "Managers see every pending request in one place. One click to approve — and the employee is notified right away."),
    ("07-outro", "Gritsa Employee Portal. One portal. Every workflow. Learn more at gritsa.github.io."),
]


def pcm_to_wav(pcm: bytes, sample_rate: int) -> bytes:
    n_samples = len(pcm) // 2
    data_size = n_samples * 2
    header = struct.pack(
        "<4sI4s4sIHHIIHH4sI",
        b"RIFF", 36 + data_size, b"WAVE", b"fmt ", 16, 1, 1,
        sample_rate, sample_rate * 2, 2, 16, b"data", data_size,
    )
    return header + pcm


def main() -> None:
    if not API_KEY:
        raise SystemExit(
            "Error: set the OPENROUTER_API_KEY environment variable "
            "(export OPENROUTER_API_KEY=sk-or-v1-...) before running."
        )
    os.makedirs(OUT_DIR, exist_ok=True)
    for name, text in SCRIPTS:
        body = json.dumps({
            "model": MODEL,
            "input": text,
            "voice": VOICE,
            "response_format": "pcm",
            "provider": {"only": ["heygen"]},
        }).encode()
        req = urllib.request.Request(
            ENDPOINT, data=body, method="POST",
            headers={"Content-Type": "application/json", "Authorization": f"Bearer {API_KEY}"},
        )
        with urllib.request.urlopen(req, timeout=120) as resp:
            pcm = resp.read()
            # Actual sample rate comes back in the Content-Type header,
            # e.g. "audio/pcm;rate=44100;channels=1". Hardcoding a rate
            # causes playback at the wrong speed (pitch/speed shift).
            ctype = resp.headers.get("Content-Type", "")
            rate = 44100
            for part in ctype.replace(";", " ").split():
                if part.startswith("rate="):
                    rate = int(part.split("=")[1])
        wav = pcm_to_wav(pcm, rate)
        out_path = os.path.join(OUT_DIR, f"{name}.wav")
        with open(out_path, "wb") as f:
            f.write(wav)
        print(f"{name}: {len(pcm)//2} samples @ {rate}Hz -> {out_path} ({len(pcm)/2/rate:.2f}s)")


if __name__ == "__main__":
    main()
