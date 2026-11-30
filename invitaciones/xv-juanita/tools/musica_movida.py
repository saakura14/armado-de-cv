"""Música original y movida para la invitación (sintetizada desde cero, sin samples).

Uso: python3 musica_movida.py reggaeton|pop salida.wav

- reggaeton: 96 BPM, ritmo dembow, bajo 808, acordes con el ritmo 3-3-2 y melodía pegadiza.
- pop: 124 BPM, bombo en negras, palmas, acordes "supersaw" con efecto de bombeo y subida antes del estribillo.
Las colas de los sonidos vuelven al principio para que el loop no corte.
"""
import sys
import wave

import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
STYLE = sys.argv[1]
POP = STYLE == "pop"
BPM = 124 if POP else 96
S16 = 60 / BPM / 4
BAR = 16 * S16
rng = np.random.default_rng(15)

# La menor: Am - F - C - G (la progresión de los hits)
CHORDS = [[57, 60, 64], [57, 60, 65], [55, 60, 64], [55, 59, 62]]
BASS = [45, 41, 48, 43]  # una octava arriba del 808 clásico, para que se escuche en el celular
# melodía con el ritmo 3-3-2: (paso de semicorchea, nota, duración en semicorcheas)
HOOK = [
    [(0, 76, 3), (3, 74, 3), (6, 72, 2), (8, 69, 3), (11, 72, 3), (14, 74, 2)],
    [(0, 72, 3), (3, 69, 3), (6, 72, 2), (8, 77, 4), (12, 76, 4)],
    [(0, 76, 3), (3, 74, 3), (6, 72, 2), (8, 67, 3), (11, 72, 3), (14, 74, 2)],
    [(0, 74, 3), (3, 71, 3), (6, 74, 2), (8, 79, 6), (14, 76, 2)],
]
# secciones: (compases, nombre)
if POP:
    FORM = [(4, "intro"), (8, "verso"), (4, "subida"), (8, "estribillo"), (8, "estribillo2")]
else:
    FORM = [(4, "intro"), (8, "verso"), (8, "estribillo"), (4, "puente")]
BARS = sum(n for n, _ in FORM)
N = int(BARS * BAR * SR)
SECTION = [name for n, name in FORM for _ in range(n)]


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def tt(dur):
    return np.arange(int(dur * SR)) / SR


def filt(x, kind, f, order=2):
    return sosfilt(butter(order, f, kind, fs=SR, output="sos"), x)


def noise(dur):
    return rng.standard_normal(int(dur * SR))


def add(buf, sig, start):
    i = int(round(start * SR)) % len(buf)
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i]
    if i + len(sig) > len(buf):
        rest = sig[j - i:]
        buf[: len(rest)] += rest


# ---------- instrumentos ----------
def kick():
    t = tt(0.45)
    f = 48 + (160 if POP else 120) * np.exp(-t * 38)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * (7 if POP else 6))
    click = filt(noise(0.45), "highpass", 2500) * np.exp(-t * 400) * 0.25
    return np.tanh((body + click) * 1.8)


def snare():  # el "tiki" del dembow
    t = tt(0.22)
    tone = np.sin(2 * np.pi * 210 * t) * np.exp(-t * 30) * 0.5
    nz = filt(noise(0.22), "bandpass", [1200, 7000]) * np.exp(-t * 22)
    return tone + nz * 0.9


def clap():
    t = tt(0.35)
    env = np.zeros_like(t)
    for d in (0, 0.011, 0.022):
        env += np.where(t >= d, np.exp(-(t - d) * (60 if d < 0.02 else 14)), 0)
    return filt(noise(0.35), "bandpass", [900, 4500]) * env * 0.8


def hat(open_=False):
    t = tt(0.3 if open_ else 0.06)
    return filt(noise(len(t) / SR), "highpass", 7000, 4) * np.exp(-t * (11 if open_ else 70))


def shaker():
    t = tt(0.09)
    return filt(noise(0.09), "bandpass", [5000, 11000]) * np.sin(np.pi * t / 0.09) ** 2 * 0.5


def bass808(m, dur):
    t = tt(dur + 0.05)
    f = hz(m) * (1 + 0.5 * np.exp(-t * 60))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR)
    env = np.exp(-t * (1.2 if not POP else 3.5)) * np.clip((dur + 0.05 - t) / 0.05, 0, 1) * (1 - np.exp(-t * 300))
    return np.tanh(x * 2.2) * env  # la saturación suma armónicos audibles en parlantes chicos


def saw(m, dur, voices=5, detune=0.12, top=7000):
    t = tt(dur)
    out = np.zeros_like(t)
    for v in range(voices):
        cents = (v - (voices - 1) / 2) * detune * 100 / max(1, (voices - 1) / 2) if voices > 1 else 0
        f = hz(m) * 2 ** (cents / 1200)
        ph = rng.uniform(0, 2 * np.pi)
        for k in range(1, int(top / f) + 1):
            out += np.sin(2 * np.pi * f * k * t + ph * k) / k
    return out / voices


def pluck(m, dur):
    """Pluck brillante: armónicos que se apagan rápido, como los sintes del reggaetón y el pop actual."""
    t = tt(dur + 0.25)
    f = hz(m)
    out = np.zeros_like(t)
    for k in range(1, int(9000 / f) + 1):
        out += np.sin(2 * np.pi * f * k * t) / k * np.exp(-t * (4 + 2.2 * k))
        out += 0.5 * np.sin(2 * np.pi * f * 1.004 * k * t) / k * np.exp(-t * (4 + 2.2 * k))
    env = (1 - np.exp(-t * 800)) * np.clip((dur + 0.25 - t) / 0.25, 0, 1)
    return out * env


def chord_stab(notes, dur):
    t = tt(dur + 0.1)
    x = sum(saw(n, dur + 0.1, voices=3, detune=0.08, top=5000) for n in notes)
    env = (1 - np.exp(-t * 500)) * np.exp(-t * 6) * np.clip((dur + 0.1 - t) / 0.1, 0, 1)
    return filt(x * env, "lowpass", 3200)


def pad(notes, dur):
    t = tt(dur + 0.3)
    x = sum(saw(n, dur + 0.3) + 0.5 * saw(n + 12, dur + 0.3, voices=3) for n in notes)
    env = np.clip(t / 0.03, 0, 1) * np.clip((dur + 0.3 - t) / 0.3, 0, 1)
    return filt(x * env, "lowpass", 4500)


def riser(dur):
    t = tt(dur)
    x = noise(dur)
    out = np.zeros_like(t)
    seg = int(0.05 * SR)
    for i in range(0, len(t), seg):  # filtro que se va abriendo
        fc = 400 * (40 ** (i / len(t)))
        out[i:i + seg] = filt(x[i:i + seg], "bandpass", [fc, min(fc * 2.5, 18000)])
    return out * (t / dur) ** 2


def impact():
    t = tt(1.6)
    return (filt(noise(1.6), "lowpass", 3000) * np.exp(-t * 3) * 0.6
            + np.sin(2 * np.pi * 50 * t) * np.exp(-t * 4))


# ---------- arreglo ----------
drums = np.zeros(N)
bass = np.zeros(N)
music = np.zeros(N)   # acordes + melodía (pasan por el filtro de la intro)
fx = np.zeros(N)
duck = np.ones(N)     # "sidechain": la música baja un poquito con cada bombo
K, SN, CL, HC, HO, SH = kick(), snare(), clap(), hat(), hat(True), shaker()
dk = 1 - (0.55 if POP else 0.3) * np.exp(-tt(BAR / 4) * 14)

for bar in range(BARS):
    sec = SECTION[bar]
    t0 = bar * BAR
    c = bar % 4
    st = lambda s: t0 + s * S16
    full = sec in ("verso", "estribillo", "estribillo2")
    hook = sec in ("estribillo", "estribillo2", "intro", "puente")

    # batería
    if POP:
        if full:
            for s in (0, 4, 8, 12):
                add(drums, K, st(s))
                i = int(st(s) * SR)
                seg = dk[: max(0, min(len(dk), N - i))]
                duck[i:i + len(seg)] = np.minimum(duck[i:i + len(seg)], seg)
            for s in (4, 12):
                add(drums, CL * (1.0 if sec != "verso" else 0.8), st(s))
            for s in (2, 6, 10, 14):
                add(drums, HO * 0.35, st(s))
            if sec != "verso":
                for s in range(0, 16, 2):
                    add(drums, HC * 0.25, st(s + 1))
        if sec == "subida":
            n_hits = [4, 4, 8, 16][bar % 4]
            for k in range(n_hits):
                add(drums, CL * (0.35 + 0.6 * (bar % 4 + k / n_hits) / 4), t0 + k * BAR / n_hits)
            if bar % 4 == 0:
                add(fx, riser(4 * BAR) * 0.5, t0)
        if sec == "intro":
            for s in range(0, 16, 4):
                add(drums, HC * 0.25, st(s + 2))
    else:
        if full or sec == "puente":
            kicks = (0, 4, 8, 12) if sec != "puente" else (0, 8)
            for s in kicks:
                add(drums, K, st(s))
                i = int(st(s) * SR)
                seg = dk[: max(0, min(len(dk), N - i))]
                duck[i:i + len(seg)] = np.minimum(duck[i:i + len(seg)], seg)
            if sec != "puente":
                for s in (3, 6, 11, 14):
                    add(drums, SN * 0.75, st(s))
                for s in range(0, 16, 2):
                    add(drums, HC * (0.3 if s % 4 else 0.18), st(s))
            if sec == "estribillo":
                for s in range(1, 16, 2):
                    add(drums, SH * 0.6, st(s))
                if bar % 2:
                    add(drums, HO * 0.3, st(14))
        if sec == "intro":
            for s in (3, 6, 11, 14):
                add(drums, SN * 0.25, st(s))
        if sec == "verso" and bar % 8 == 7:  # redoble antes del estribillo
            for s in range(8, 16):
                add(drums, SN * (0.3 + 0.06 * (s - 8)), st(s))

    # entrada fuerte en el estribillo
    if sec in ("estribillo",) and (bar == 0 or SECTION[bar - 1] != sec):
        add(fx, impact() * 0.7, t0)

    # bajo
    if full or (POP and sec == "subida"):
        root = BASS[c]
        if POP:
            for s in (0, 3, 6, 8, 11, 14) if sec != "subida" else (0, 8):
                add(bass, bass808(root + (12 if s in (6, 14) else 0), S16 * 2.6), st(s))
        else:
            for s, d in ((0, 3), (3, 3), (6, 2), (8, 3), (11, 5)):
                add(bass, bass808(root, S16 * d), st(s))

    # acordes
    if POP:
        if sec in ("estribillo", "estribillo2", "subida", "intro"):
            add(music, pad(CHORDS[c], BAR) * (0.16 if sec != "intro" else 0.12), t0)
        if sec == "verso":
            for s in (0, 3, 6, 8, 11, 14):
                add(music, chord_stab(CHORDS[c], S16 * 1.5) * 0.12, st(s))
    else:
        for s in (0, 3, 6, 8, 11, 14):
            add(music, chord_stab(CHORDS[c], S16 * 2) * (0.13 if sec != "puente" else 0.1), st(s))

    # melodía
    if hook or sec == "verso":
        for s, m, d in HOOK[c]:
            if sec == "verso" and s >= 8:
                continue  # en el verso, media frase: deja el gancho completo para el estribillo
            amp = 0.16 if sec != "verso" else 0.11
            add(music, pluck(m, S16 * d) * amp, st(s))
            if sec == "estribillo2" or (not POP and sec == "estribillo"):
                add(music, pluck(m + 12, S16 * d) * amp * 0.35, st(s))

# intro (y puente del reggaetón) con filtro que se va abriendo
lp = filt(music, "lowpass", 650, 4)
mixcurve = np.zeros(N)
pos = 0
for n, name in FORM:
    a, b = int(pos * BAR * SR), int((pos + n) * BAR * SR)
    if name in ("intro", "puente"):
        ramp = np.ones(b - a)
        last = int(BAR * SR)
        ramp[-last:] = np.linspace(1, 0, last)  # se abre en el último compás
        mixcurve[a:b] = ramp
    pos += n
music = lp * mixcurve + music * (1 - mixcurve)

# eco de la melodía (corchea con puntillo) y reverb
delay = int(3 * S16 * SR)
echo = np.roll(music, delay) * 0.28 + np.roll(music, 2 * delay) * 0.12
ir_t = tt(1.6)
ir = rng.standard_normal(len(ir_t)) * np.exp(-ir_t * 3.2)
ir /= np.sqrt(np.sum(ir ** 2))


def reverb(x):
    w = np.fft.irfft(np.fft.rfft(x, 2 * N) * np.fft.rfft(ir, 2 * N))[: 2 * N]
    return w[:N] + w[N:]


music_wet = reverb(music + echo)
music_bus = (music + echo + 0.35 * music_wet / (np.max(np.abs(music_wet)) / (np.max(np.abs(music)) + 1e-9) + 1e-9)) * duck
bass *= duck if POP else 1


def norm(x):
    return x / (np.max(np.abs(x)) + 1e-9)


mix = (0.95 * norm(drums) + 0.75 * norm(bass) + 0.8 * norm(music_bus) + 0.35 * norm(fx))
mix = filt(mix, "highpass", 32)
mix = np.tanh(mix * 1.3) / np.tanh(1.3)          # "mastering" suave
# estéreo: la reverb y el eco se abren a los costados
side = norm(reverb(echo) + np.roll(music_wet, 600)) * 0.12
st = np.stack([mix + side, mix - side], axis=1)
st /= np.max(np.abs(st)) * 1.05
with wave.open(sys.argv[2], "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((st * 32767).astype(np.int16).tobytes())
print(f"{STYLE}: {N / SR:.1f} s, {BPM} BPM")
