"""Genera la música original de la invitación: un vals de piano con cuerdas.

Uso: python3 musica_vals.py salida.wav
32 compases en 3/4 (dos vueltas: piano solo y luego con cuerdas), pensado para repetirse sin corte.
"""
import sys
import wave

import numpy as np

SR = 44100
BPM = 96
BEAT = 60 / BPM
BAR = 3 * BEAT

# Fa mayor: progresión romántica de 16 compases
CHORDS = [
    (41, [57, 60, 65]),  # F
    (45, [57, 60, 64]),  # Am
    (46, [58, 62, 65]),  # Bb
    (48, [55, 60, 64]),  # C
    (38, [57, 62, 65]),  # Dm
    (46, [58, 62, 65]),  # Bb
    (43, [58, 62, 67]),  # Gm
    (48, [55, 60, 64]),  # C
    (41, [57, 60, 65]),  # F
    (45, [55, 61, 64]),  # A7
    (38, [57, 62, 65]),  # Dm
    (46, [58, 62, 65]),  # Bb
    (43, [58, 62, 67]),  # Gm
    (48, [58, 60, 64]),  # C7
    (41, [57, 60, 65]),  # F
    (48, [55, 60, 64]),  # C (vuelve)
]
# melodía original: (tiempo dentro del compás, nota MIDI, duración en tiempos)
MELODY = [
    [(0, 72, 2), (2, 69, 1)],
    [(0, 76, 2), (2, 72, 1)],
    [(0, 74, 1.5), (1.5, 72, .5), (2, 70, 1)],
    [(0, 67, 1), (1, 69, 1), (2, 70, 1)],
    [(0, 74, 2), (2, 77, 1)],
    [(0, 74, 2), (2, 70, 1)],
    [(0, 70, 1), (1, 74, 1), (2, 72, 1)],
    [(0, 76, 3)],
    [(0, 77, 2), (2, 76, 1)],
    [(0, 73, 1), (1, 76, 1), (2, 79, 1)],
    [(0, 77, 2), (2, 74, 1)],
    [(0, 74, 1), (1, 72, 1), (2, 70, 1)],
    [(0, 70, 2), (2, 74, 1)],
    [(0, 72, 1), (1, 70, 1), (2, 67, 1)],
    [(0, 69, 3)],
    [(0, 67, 1.5), (1.5, 69, .5), (2, 70, 1)],
]
BARS = 2 * len(CHORDS)
N = int(BARS * BAR * SR)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def piano(m, dur, vel):
    """Piano sintetizado: parciales levemente inarmónicos que se apagan a distinto ritmo."""
    ring = dur + 1.6
    t = np.arange(int(ring * SR)) / SR
    f = hz(m)
    bright = np.clip((m - 40) / 50, 0, 1)
    out = np.zeros_like(t)
    for n in range(1, 10):
        fn = f * n * np.sqrt(1 + 0.0004 * n * n)
        if fn > 9000:
            break
        amp = (1 / n ** 1.15) * (1 - 0.45 * bright * (n > 3))
        dec = 0.9 + 1.6 * bright + 0.55 * n
        out += amp * np.sin(2 * np.pi * fn * t + n) * np.exp(-t * dec)
    out *= 1 - np.exp(-t * 900)                      # ataque del martillo
    rel = np.clip(1 - (t - dur) / 0.9, 0, 1)         # pedal: se suelta suave
    out *= np.where(t < dur, 1, rel)
    hammer = np.random.default_rng(m).standard_normal(len(t)) * np.exp(-t * 180) * 0.04
    return (out + hammer) * vel


def strings(m, dur, vel):
    t = np.arange(int((dur + 0.8) * SR)) / SR
    f = hz(m)
    vib = 1 + 0.004 * np.sin(2 * np.pi * 5.2 * t) * np.clip(t / 0.6, 0, 1)
    ph = 2 * np.pi * f * np.cumsum(vib) / SR
    tone = sum(np.sin(k * ph) / k ** 1.6 for k in range(1, 7))
    env = np.clip(t / 0.35, 0, 1) * np.clip((dur + 0.8 - t) / 0.8, 0, 1)
    return tone * env * vel


def add(buf, sig, start):
    i = int(start * SR)
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i]
    if i + len(sig) > len(buf):  # la cola vuelve al principio para que el loop no corte
        rest = sig[j - i:]
        buf[: len(rest)] += rest


pno = np.zeros(N)
strg = np.zeros(N)
for bar in range(BARS):
    second = bar >= len(CHORDS)
    root, triad = CHORDS[bar % len(CHORDS)]
    t0 = bar * BAR
    # acompañamiento de vals: bajo en el 1, acorde en el 2 y el 3
    add(pno, piano(root, BEAT * 1.6, 0.55), t0)
    add(pno, piano(root + 12, BEAT * 1.2, 0.18), t0)
    for b in (1, 2):
        for k, n in enumerate(triad):
            add(pno, piano(n, BEAT * 0.8, 0.16 - 0.02 * k), t0 + b * BEAT + 0.004 * k)
    for off, n, d in MELODY[bar % len(CHORDS)]:
        sw = 0.012 if off else 0  # un poquito de rubato
        add(pno, piano(n, d * BEAT, 0.62 if not second else 0.55), t0 + off * BEAT + sw)
        if second:
            add(pno, piano(n + 12, d * BEAT, 0.16), t0 + off * BEAT + sw + 0.006)
    if second:
        add(strg, strings(root + 12, BAR, 0.20), t0)
        for n in triad:
            add(strg, strings(n, BAR, 0.08), t0)
        for off, n, d in MELODY[bar % len(CHORDS)]:
            add(strg, strings(n - 12, d * BEAT, 0.09), t0 + off * BEAT)

# reverb de sala: convolución con ruido que decae (circular para el loop)
rng = np.random.default_rng(15)
ir_t = np.arange(int(2.8 * SR)) / SR
ir = rng.standard_normal(len(ir_t)) * np.exp(-ir_t * 2.0)
ir[: int(0.012 * SR)] = 0
ir /= np.sqrt(np.sum(ir ** 2))


def reverb(x):
    w = np.fft.irfft(np.fft.rfft(x, 2 * N) * np.fft.rfft(ir, 2 * N))[: 2 * N]
    return w[:N] + w[N:]


dry = pno + strg
wet = reverb(dry)
mix = 0.8 * dry + 0.38 * wet / (np.max(np.abs(wet)) / np.max(np.abs(dry)) + 1e-9)
side = np.roll(wet, 400) / (np.max(np.abs(wet)) + 1e-9) * 0.08 * np.max(np.abs(mix))
st = np.stack([mix + side, mix - side], axis=1)
st /= np.max(np.abs(st)) * 1.06
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((st * 32767).astype(np.int16).tobytes())
print(f"{N / SR:.1f} s")
