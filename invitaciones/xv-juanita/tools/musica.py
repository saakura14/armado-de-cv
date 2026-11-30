"""Genera la música original de la invitación (cajita musical + colchón suave).

Uso: python3 musica.py salida.wav
La pieza dura 16 compases y está pensada para repetirse en loop sin corte.
"""
import sys
import wave

import numpy as np

SR = 44100
BPM = 76
BEAT = 60 / BPM
EIGHTH = BEAT / 2
BARS = 16
TOTAL = BARS * 4 * BEAT
N = int(TOTAL * SR)

def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)

def music_box(midi, dur=2.2, vel=1.0):
    t = np.arange(int(dur * SR)) / SR
    f = hz(midi)
    env = np.exp(-t * 2.6) * (1 - np.exp(-t * 400))
    tone = (np.sin(2 * np.pi * f * t)
            + 0.28 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 3)
            + 0.12 * np.sin(2 * np.pi * 4.07 * f * t) * np.exp(-t * 9)
            + 0.05 * np.sin(2 * np.pi * 6.2 * f * t) * np.exp(-t * 18))
    return tone * env * vel

def pad(midis, dur):
    t = np.arange(int(dur * SR)) / SR
    env = np.minimum(1, t / 1.2) * np.minimum(1, (dur - t) / 1.2)
    out = np.zeros_like(t)
    for m in midis:
        f = hz(m)
        out += np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.003 * t)
    return out * env / len(midis)

def add(buf, sig, start):
    i = int(start * SR)
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i]
    # lo que sobra vuelve al principio para que el loop no corte
    if i + len(sig) > len(buf):
        rest = sig[j - i:]
        buf[: len(rest)] += rest

# Re mayor: D - Bm - G - A, dos vueltas, la segunda con melodía más alta
CHORDS = [
    (50, [62, 66, 69]),  # D
    (47, [59, 62, 66]),  # Bm
    (43, [59, 62, 67]),  # G
    (45, [61, 64, 69]),  # A
]
# melodía original (notas MIDI por compás, en negras; None = silencio)
MELODY = [
    [74, None, 73, 71], [74, None, None, 78], [71, None, 69, 67], [69, None, None, None],
    [74, None, 76, 78], [79, None, 78, 74], [71, None, 74, 76], [73, None, None, None],
    [78, None, 76, 74], [78, None, 81, 79], [79, 78, 76, 74], [76, None, None, None],
    [81, None, 79, 78], [79, None, 78, 74], [74, None, 76, 78], [74, None, None, None],
]

box = np.zeros(N)
soft = np.zeros(N)
for bar in range(BARS):
    root, triad = CHORDS[bar % 4]
    t0 = bar * 4 * BEAT
    arp = [triad[0], triad[1], triad[2], triad[1] + 12, triad[2], triad[1], triad[0] + 12, triad[1]]
    for k, m in enumerate(arp):
        add(box, music_box(m, vel=0.33 if k % 2 else 0.42), t0 + k * EIGHTH)
    for k, m in enumerate(MELODY[bar]):
        if m is not None:
            add(box, music_box(m, dur=3.0, vel=0.7), t0 + k * BEAT)
    add(soft, pad([root, root + 12] + triad, 4 * BEAT + 1.2), t0)

# reverb simple: convolución con ruido que decae
rng = np.random.default_rng(15)
ir_t = np.arange(int(2.4 * SR)) / SR
ir = rng.standard_normal(len(ir_t)) * np.exp(-ir_t * 2.2)
ir[0] = 0
ir /= np.sqrt(np.sum(ir ** 2))
wet = np.fft.irfft(np.fft.rfft(box, 2 * N) * np.fft.rfft(ir, 2 * N))[: 2 * N]
wet = wet[:N] + wet[N:2 * N]  # cola circular para el loop

mix = 0.75 * box + 0.32 * wet + 0.22 * soft
mix /= np.max(np.abs(mix)) * 1.12
left = mix + 0.06 * np.roll(wet, 300) / (np.max(np.abs(wet)) + 1e-9)
right = mix - 0.06 * np.roll(wet, 300) / (np.max(np.abs(wet)) + 1e-9)
st = np.stack([left, right], axis=1)
st /= np.max(np.abs(st)) * 1.05
pcm = (st * 32767).astype(np.int16)

with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print(f"{TOTAL:.1f} s")
