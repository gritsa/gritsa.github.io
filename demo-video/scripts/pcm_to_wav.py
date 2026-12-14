#!/usr/bin/env python3
"""Wrap raw PCM (16-bit LE mono) into a WAV file."""
import struct
import sys


def pcm_to_wav(pcm_path: str, wav_path: str, sample_rate: int = 24000) -> None:
    with open(pcm_path, "rb") as f:
        pcm = f.read()
    n_samples = len(pcm) // 2
    data_size = n_samples * 2
    header = struct.pack(
        "<4sI4s4sIHHIIHH4sI",
        b"RIFF",
        36 + data_size,
        b"WAVE",
        b"fmt ",
        16,          # fmt chunk size
        1,           # PCM format
        1,           # channels (mono)
        sample_rate,
        sample_rate * 2,  # byte rate = sr * channels * bytes/sample
        2,           # block align
        16,          # bits per sample
        b"data",
        data_size,
    )
    with open(wav_path, "wb") as f:
        f.write(header + pcm)
    print(f"{wav_path}: {n_samples} samples, {n_samples / sample_rate:.2f}s @ {sample_rate}Hz")


if __name__ == "__main__":
    pcm_to_wav(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 24000)
