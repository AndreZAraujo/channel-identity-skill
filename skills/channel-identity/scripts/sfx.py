"""Synthesize a sound test (effects + music bed) from a cue sheet, for the Sound step.

    python sfx.py cues.json out.wav

The cue sheet lists the moments of the motion test, so every option is heard over
the exact same video. Only the bed (or one effect) changes between options:

    {
      "duration": 6.6,
      "bed": "lofi",                  # lofi | ragtime | tension | room | none
      "bed_gain": 0.55,
      "muffle": [3.0, 5.0],           # optional: low-pass the bed between these times (a "crash" signature)
      "tape_stop": 5.0,               # optional: the bed slows to a halt here, then restarts
      "cues": [ {"t": 0.42, "sfx": "pop", "gain": 0.7}, ... ]
    }

Effects: pop, boing, tick, tick_ramp (rising ticks; needs "until"), thud, zap, slide_down,
scribble, whoosh, ding, chirp, enter_key.

These are sketches to choose a *direction*. Final music should come from a library
licensed for YouTube (YouTube Audio Library, Epidemic Sound, Artlist...) or a composer.
Mux with:  ffmpeg -i video.mp4 -i out.wav -c:v copy -c:a aac -b:a 160k -shortest out.mp4
Needs numpy.
"""
import json, sys, wave
import numpy as np

SR = 44100
rng = np.random.default_rng(7)
T = lambda d: np.arange(int(SR * d)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)


def put(buf, x, t0, g=1.0):
    i = int(t0 * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(x))
    buf[i:j] += g * x[: j - i]


def lp(x, cut):
    """one-pole low-pass; cut may be a per-sample array"""
    a = np.exp(-2 * np.pi * np.broadcast_to(cut, x.shape) / SR)
    y = np.empty_like(x); s = 0.0
    for k in range(len(x)):
        s = (1 - a[k]) * x[k] + a[k] * s; y[k] = s
    return y


def hp(x, cut):
    return x - lp(x, cut)


# ---------------- effects ----------------
def pop(f0=900, f1=420, d=0.09):
    t = T(d); f = f0 + (f1 - f0) * t / d
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 38) + 0.3 * rng.standard_normal(len(t)) * np.exp(-t * 400)

def boing(d=0.32):
    t = T(d); f = 180 + 260 * (1 - np.exp(-t * 18)) + 30 * np.sin(2 * np.pi * 22 * t) * np.exp(-t * 6)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * 0.8

def tick(f=1600, d=0.025):
    t = T(d); return (np.sin(2 * np.pi * f * t) * 0.6 + rng.standard_normal(len(t)) * 0.4) * np.exp(-t * 260)

def thud(d=0.6):
    t = T(d); f = 90 * np.exp(-t * 5) + 38
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6) * 1.2

def zap(d=0.18):
    t = T(d); return hp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 26) * 0.5

def slide_down(d=0.5):
    t = T(d); f = 950 * (1 - t / d) + 260 + 12 * np.sin(2 * np.pi * 7 * t)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t * 30) * np.exp(-t * 2.2) * 0.35

def scribble(d=0.45):
    t = T(d); n = lp(hp(rng.standard_normal(len(t)), 1800), 5000)
    return n * (0.55 + 0.45 * np.sin(2 * np.pi * 26 * t) ** 2) * np.sin(np.pi * t / d) * 0.5

def whoosh(d=0.75):
    t = T(d); env = np.sin(np.pi * t / d) ** 2; cut = 300 + 5200 * np.sin(np.pi * t / d) ** 1.5
    return lp(rng.standard_normal(len(t)), cut) * env * 1.4

def ding(f=1046.5, d=1.4):
    t = T(d); parts = [(1, 1.0, 2.2), (2.76, 0.45, 4.5), (5.4, 0.2, 7), (2.0, 0.25, 3)]
    return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for r, a, k in parts) * 0.45

def chirp(d=0.32):
    """two-step digital blip, bit-crushed"""
    t = T(d); f = np.where(t < 0.11, 520, np.where(t < 0.2, 780, 1170)) * (1 + 0.25 * (t % 0.11) / 0.11)
    x = np.tanh(3 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.exp(-t * 7) * np.minimum(1, t * 400)
    return np.round(x * 6) / 6 * 0.45

def enter_key():
    out = np.zeros(int(0.35 * SR))
    for t0, g, fc in [(0.0, 0.7, 3500), (0.055, 1.0, 2200)]:
        t = T(0.06); n = lp(hp(rng.standard_normal(len(t)), 900), fc) * np.exp(-t * 120)
        put(out, (n + np.sin(2 * np.pi * 180 * t) * np.exp(-t * 60) * 0.6) * g, t0)
    return out * 0.9

SFX = dict(pop=pop, boing=boing, tick=tick, thud=thud, zap=zap, slide_down=slide_down, scribble=scribble,
           whoosh=whoosh, ding=ding, chirp=chirp, enter_key=enter_key)


def tick_ramp(buf, t, until, f0=900, f1=1800):
    """ticks that speed up and rise in pitch (a number counting up)"""
    iv, start = 0.12, t
    while t < until:
        put(buf, tick(f0 + (f1 - f0) * (t - start) / max(1e-6, until - start)), t, 0.45)
        iv = max(0.045, iv * 0.9); t += iv


# ---------------- beds ----------------
def note(f, d, harm=(1, .5, .3, .18, .1), dec=3.0):
    t = T(d)
    return sum(a * np.sin(2 * np.pi * f * (k + 1) * t) * np.exp(-t * dec * (1 + k * 0.6)) for k, a in enumerate(harm)) * np.minimum(1, t * 200)

def bed_ragtime(N):
    m = np.zeros(N); b = 60 / 132; dur = N / SR
    prog = [(48, [64, 67, 72]), (45, [61, 64, 67, 69]), (50, [62, 65, 69, 72]), (43, [59, 62, 65, 67])]
    for beat in range(int(dur / b) + 1):
        root, ch = prog[(beat // 4) % 4]; t0 = beat * b
        if beat % 2 == 0: put(m, note(hz(root - 12 + (7 if beat % 4 == 2 else 0)), 0.4, dec=5), t0, 0.5)
        else:
            for c in ch: put(m, note(hz(c), 0.3, dec=7), t0, 0.16)
    mel = [76, 79, 81, 79, 76, 74, 72, 74, 76, 79, 84, 81]
    for i in range(int(dur / (b / 2))):
        put(m, note(hz(mel[i % len(mel)]), 0.25, dec=8), i * b / 2 + (0.06 if i % 2 else 0), 0.14)
    return m

def bed_lofi(N):
    m = np.zeros(N); b = 60 / 84; dur = N / SR
    kick = lambda: (lambda t: np.sin(2 * np.pi * np.cumsum(110 * np.exp(-t * 18) + 45) / SR) * np.exp(-t * 9))(T(0.35))
    snare = lambda: (lambda t: (lp(rng.standard_normal(len(t)), 4000) * 0.6 + np.sin(2 * np.pi * 190 * t) * 0.3) * np.exp(-t * 16))(T(0.25))
    hat = lambda: (lambda t: hp(rng.standard_normal(len(t)), 7000) * np.exp(-t * 70))(T(0.06))
    for beat in range(int(dur / b) + 1):
        t0 = beat * b
        if beat % 4 == 0: put(m, kick(), t0, 0.7)
        if beat % 4 == 2: put(m, kick(), t0 + b * 0.5, 0.5)
        if beat % 2 == 1: put(m, snare(), t0, 0.35)
        put(m, hat(), t0, 0.12); put(m, hat(), t0 + b * 0.58, 0.08)
    chords = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60]]
    for i in range(int(dur / (4 * b)) + 1):
        for c in chords[i % 3]:
            t = T(4 * b)
            x = (np.sin(2 * np.pi * hz(c) * t) + 0.25 * np.sin(4 * np.pi * hz(c) * t)) * np.exp(-t * 0.6) * (0.85 + 0.15 * np.sin(2 * np.pi * 4.5 * t))
            put(m, x * np.minimum(1, t * 30), i * 4 * b, 0.09)
    crackle = np.zeros(N); idx = rng.integers(0, N, int(40 * dur)); crackle[idx] = rng.uniform(-0.5, 0.5, len(idx))
    return m + lp(crackle, 3000) * 0.6 + lp(rng.standard_normal(N), 900) * 0.012

def bed_tension(N):
    m = np.zeros(N); dur = N / SR
    t = T(dur)
    sw = sum(np.sin(2 * np.pi * f * (k + 1) * t * (1 + d)) / (k + 1) for f in (hz(38), hz(45), hz(53)) for k in range(6) for d in (-0.003, 0.003))
    m += lp(sw, 900) * np.minimum(1, t / 0.8) * 0.05
    for k in range(int(dur / 0.5)):
        put(m, (lambda tt: np.sin(2 * np.pi * 900 * tt) * np.exp(-tt * 90))(T(0.05)), k * 0.5, 0.18)
    return m

def bed_room(N):
    return lp(rng.standard_normal(N), 400) * 0.01

BEDS = dict(lofi=bed_lofi, ragtime=bed_ragtime, tension=bed_tension, room=bed_room)


def muffle(bed, t0, t1, ramp=0.3):
    tt = np.arange(len(bed)) / SR
    cut = np.where(tt < t0, 12000, np.where(tt < t0 + ramp, 12000 - (tt - t0) / ramp * 11600,
                   np.where(tt < t1, 400, 400 + (tt - t1) / 0.4 * 11600)))
    return lp(bed, np.clip(cut, 400, 12000))

def tape_stop(bed, t0, dur=0.42, gap=0.16):
    out = bed.copy(); i0 = int(t0 * SR); n = int(dur * SR)
    sp = (1 - np.arange(n) / n) ** 1.6; pos = i0 + np.cumsum(sp)
    seg = np.interp(pos, np.arange(len(bed)), bed) * np.minimum(1, (n - np.arange(n)) / (0.04 * SR))
    out[i0:i0 + n] = lp(seg, np.linspace(9000, 700, n)) * 2.4
    g0 = i0 + n; g1 = g0 + int(gap * SR); out[g0:g1] = 0
    f = int(0.03 * SR); out[g1:g1 + f] *= np.linspace(0, 1, f)
    return out


def build(sheet):
    N = int(SR * sheet.get('duration', 6.6))
    fx = np.zeros(N)
    for c in sheet.get('cues', []):
        if c['sfx'] == 'tick_ramp': tick_ramp(fx, c['t'], c['until'])
        else: put(fx, SFX[c['sfx']](**c.get('args', {})), c['t'], c.get('gain', 0.7))
    if np.max(np.abs(fx)) > 0: fx /= np.max(np.abs(fx))
    name = sheet.get('bed', 'lofi')
    bed = np.zeros(N) if name == 'none' else BEDS[name](N)
    if 'muffle' in sheet: bed = muffle(bed, *sheet['muffle'])
    if 'tape_stop' in sheet: bed = tape_stop(bed, sheet['tape_stop'])
    if np.max(np.abs(bed)) > 0: bed = bed / np.max(np.abs(bed)) * sheet.get('bed_gain', 0.55)
    x = fx * 0.8 + bed
    return x / max(1e-9, np.max(np.abs(x))) * 0.89


def write(path, x):
    d = (np.repeat(x[:, None], 2, axis=1) * 32767).astype(np.int16)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes())


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    write(sys.argv[2], build(json.load(open(sys.argv[1], encoding='utf-8'))))
    print('wrote', sys.argv[2])
