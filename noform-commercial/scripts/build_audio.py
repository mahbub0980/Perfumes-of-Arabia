"""Build the complete soundtrack for the NOFORM commercial.

Everything except the voiceover is synthesised here from scratch (original,
royalty-free): minimal electronic score at 120 BPM, bass impacts, mechanical
clicks, paper movement, typing, whooshes, percussion hits and a logo sting.
All timings come from src/timeline.json so audio and picture stay locked.

Outputs:
  public/audio/soundtrack.wav   (48 kHz stereo, exactly 20.000 s)
  public/audio/stems/*.wav      (vo / music / sfx stems for inspection)

Run: python3 scripts/build_audio.py
"""
import json
import os
import wave

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TL = json.load(open(os.path.join(ROOT, "src", "timeline.json")))
SR = 48000
DUR = TL["duration"]
N = int(SR * DUR)
rng = np.random.default_rng(20261202)
BEAT = 60.0 / TL["bpm"]


# ----------------------------------------------------------------- helpers
def t_axis(d):
    return np.arange(int(d * SR)) / SR


def lp(x, fc):
    """One-pole low-pass. fc may be scalar or per-sample array."""
    fc = np.broadcast_to(np.asarray(fc, float), x.shape)
    a = 1 - np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    s = 0.0
    for i in range(len(x)):
        s += a[i] * (x[i] - s)
        y[i] = s
    return y


def fft_filter(x, lo=None, hi=None, slope=2):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    g = np.ones_like(f)
    if lo:
        g *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1)) ** (2 * slope))
    if hi:
        g *= 1 / np.sqrt(1 + (f / hi) ** (2 * slope))
    return np.fft.irfft(X * g, len(x))


def peak_eq(x, f0, gain_db, q=1.0):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    g = 10 ** (gain_db / 20)
    bell = 1 + (g - 1) * np.exp(-0.5 * (np.log2(np.maximum(f, 1) / f0) * 2 * q) ** 2)
    return np.fft.irfft(X * bell, len(x))


def env_ad(n, a, d, curve=4.0):
    t = np.arange(n) / SR
    e = np.where(t < a, t / max(a, 1e-6), np.exp(-(t - a) * curve / max(d, 1e-6)))
    return e


def noise(d):
    return rng.standard_normal(int(d * SR))


def place(buf, sig, at, gain=1.0, pan=0.0):
    i = int(round(at * SR))
    if i >= buf.shape[1]:
        return
    if i < 0:
        sig = sig[-i:]
        i = 0
    sig = sig[: buf.shape[1] - i]
    l = np.cos((pan + 1) * np.pi / 4) * np.sqrt(2)
    r = np.sin((pan + 1) * np.pi / 4) * np.sqrt(2)
    buf[0, i : i + len(sig)] += sig * gain * l
    buf[1, i : i + len(sig)] += sig * gain * r


def reverb_ir(d=1.6, decay=3.0, bright=6000):
    n = int(d * SR)
    ir = np.stack([noise(d), noise(d)]) * np.exp(-np.arange(n) / SR * decay)
    ir = np.stack([fft_filter(c, hi=bright) for c in ir])
    ir[:, : int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR))
    return ir / np.sqrt((ir ** 2).sum(1, keepdims=True))


def convolve(buf, ir, wet=0.25):
    out = np.zeros_like(buf)
    n = buf.shape[1] + ir.shape[1]
    nfft = 1 << (n - 1).bit_length()
    for c in range(2):
        y = np.fft.irfft(np.fft.rfft(buf[c], nfft) * np.fft.rfft(ir[c], nfft), nfft)[: buf.shape[1]]
        out[c] = buf[c] + wet * y
    return out


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def saw(f, d, detune=0.0):
    t = t_axis(d)
    ph = (f * (1 + detune)) * t
    return 2 * (ph - np.floor(ph + 0.5))


def stereo(n):
    return np.zeros((2, n))


def sec(a, b):
    return slice(int(a * SR), int(b * SR))


# ------------------------------------------------------------ instruments
def kick(d=0.45, f0=125, f1=44, punch=1.0):
    t = t_axis(d)
    f = f1 + (f0 - f1) * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t * 6.5)
    click = fft_filter(noise(d), lo=2000) * np.exp(-t * 400) * 0.25
    return np.tanh((body + click) * 1.6 * punch) * 0.9


def impact(d=2.4):
    t = t_axis(d)
    f = 28 + 90 * np.exp(-t * 9)
    ph = 2 * np.pi * np.cumsum(f) / SR
    sub = np.sin(ph) * np.exp(-t * 1.6)
    thud = fft_filter(noise(d), hi=900) * np.exp(-t * 14) * 0.9
    crack = fft_filter(noise(d), lo=1500, hi=9000) * np.exp(-t * 35) * 0.35
    return np.tanh((sub * 1.4 + thud + crack) * 1.3)


def clap():
    d = 0.35
    t = t_axis(d)
    e = np.zeros_like(t)
    for k, off in enumerate([0, 0.011, 0.022]):
        e += (t >= off) * np.exp(-np.maximum(t - off, 0) * (160 if k < 2 else 18))
    return fft_filter(noise(d), lo=900, hi=6500) * e * 0.6


def hat(open_=False):
    d = 0.25 if open_ else 0.06
    t = t_axis(d)
    return fft_filter(noise(d), lo=7000) * np.exp(-t * (18 if open_ else 90)) * 0.35


def sub_note(f, d):
    t = t_axis(d)
    e = np.minimum(1, t / 0.01) * np.minimum(1, (d - t) / 0.03).clip(0)
    x = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)
    return np.tanh(x * 1.3) * e * 0.55


def pluck(f, d=0.35, bright=1.0):
    x = saw(f, d) + 0.6 * saw(f, d, 0.004)
    t = t_axis(d)
    fc = 300 + 4200 * bright * np.exp(-t * 18)
    return lp(x, fc) * np.exp(-t * 7) * 0.22


def pad(freqs, d, fc=1400):
    x = sum(saw(f, d, dt) for f in freqs for dt in (-0.003, 0.003)) / (len(freqs) * 2)
    t = t_axis(d)
    e = np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.5).clip(0)
    return fft_filter(x, hi=fc) * e * 0.5


def click(pitch=2200, d=0.05, body=0.6):
    t = t_axis(d)
    tick = fft_filter(noise(d), lo=3000) * np.exp(-t * 900) * 0.8
    tone = np.sin(2 * np.pi * pitch * t) * np.exp(-t * 120) * body
    low = np.sin(2 * np.pi * 180 * t) * np.exp(-t * 90) * 0.4
    return (tick + tone + low) * 0.6


def key_stroke():
    d = 0.06
    t = t_axis(d)
    p = rng.uniform(0.85, 1.15)
    x = fft_filter(noise(d), lo=1800 * p, hi=6000) * np.exp(-t * 260)
    x += np.sin(2 * np.pi * 140 * p * t) * np.exp(-t * 120) * 0.35
    return x * 0.55


def paper(d=0.5, bright=3500):
    t = t_axis(d)
    crackle = (rng.random(len(t)) < 0.004).astype(float)
    crackle = np.convolve(crackle, np.exp(-np.arange(200) / 30), "same")
    body = fft_filter(noise(d), lo=400, hi=bright)
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5
    return (body * 0.5 + crackle * fft_filter(noise(d), lo=2000) * 0.8) * env * 0.5


def whoosh(d=0.6, rise=True, f_lo=300, f_hi=6000):
    t = t_axis(d)
    p = t / d
    fc = f_lo * (f_hi / f_lo) ** (p if rise else 1 - p)
    x = lp(noise(d), fc)
    env = (np.sin(np.pi * p) ** 2) if rise else np.exp(-p * 4)
    return x * env * 1.4


def riser(d=1.0, f0=200, f1=1800):
    t = t_axis(d)
    p = t / d
    f = f0 * (f1 / f0) ** p
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.15
    nz = lp(noise(d), 500 + 7000 * p ** 2) * 0.5
    return (tone + nz) * p ** 2.2


def stab(freqs, d=0.5):
    x = sum(saw(f, d, dt) for f in freqs for dt in (-0.004, 0.004)) / (2 * len(freqs))
    t = t_axis(d)
    return lp(x, 600 + 6000 * np.exp(-t * 10)) * np.exp(-t * 6) * 0.5


def shimmer(freqs, d=2.2):
    t = t_axis(d)
    x = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * (0.8 ** i) for i, f in enumerate(freqs))
    trem = 1 + 0.15 * np.sin(2 * np.pi * 7 * t)
    return x * np.exp(-t * 1.6) * np.minimum(1, t / 0.01) * trem * 0.12


# ------------------------------------------------------------------ voice
def read_wav(p):
    w = wave.open(p)
    x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
    if w.getnchannels() == 2:
        x = x.reshape(-1, 2).mean(1)
    assert w.getframerate() == SR, "VO must be 48k mono wav (see README)"
    return x


def process_vo(x):
    x = fft_filter(x, lo=85, slope=2)
    x = peak_eq(x, 180, -1.5, 0.7)
    x = peak_eq(x, 3500, 2.5, 0.6)
    x = peak_eq(x, 9000, 1.5, 0.5)
    # gentle compression
    env = np.sqrt(np.convolve(x ** 2, np.ones(480) / 480, "same")) + 1e-6
    thr = 10 ** (-24 / 20)
    gain = np.where(env > thr, (env / thr) ** (1 / 3 - 1), 1.0)
    x = x * gain
    return x / np.abs(x).max() * 0.85


vo_raw = process_vo(read_wav(os.path.join(ROOT, "assets-src", "vo.wav")))
VO = stereo(N)
_vo_cache = {}
for c in TL["voClips"]:
    a, b = c["src"]
    src = vo_raw
    if "file" in c:  # a re-recorded line from a separate take
        if c["file"] not in _vo_cache:
            _vo_cache[c["file"]] = process_vo(read_wav(os.path.join(ROOT, "assets-src", c["file"])))
        src = _vo_cache[c["file"]]
    seg = src[int(a * SR) : int(b * SR)].copy()
    f = int(0.012 * SR)
    seg[:f] *= np.linspace(0, 1, f)
    seg[-f:] *= np.linspace(1, 0, f)
    place(VO, seg, c["at"], 1.0)

# ------------------------------------------------------------------ music
M = stereo(N)  # drums/bass (dry)
MT = stereo(N)  # tonal (gets reverb)
fx_t = TL["fx"]
S = TL["scenes"]

A_MIN = [57, 60, 64, 67]  # A3 C4 E4 G4
prog = [(45, [57, 60, 64]), (41, [53, 57, 60]), (48, [55, 60, 64]), (43, [55, 59, 62])]  # Am F C G


def beats(a, b, step=BEAT, offset=0.0):
    t = a + offset
    while t < b - 1e-6:
        yield round(t, 4)
        t += step


# intro 0-2.75: plucked arpeggio + soft pulse + ticks
arp = [57, 64, 69, 72, 67, 64, 60, 64]
for i, t in enumerate(beats(0.0, 2.75, BEAT / 2)):
    place(MT, pluck(mtof(arp[i % len(arp)]), 0.3, 0.5), t, 0.75, pan=0.35 if i % 2 else -0.35)
for t in beats(0.0, 2.75, BEAT / 4):
    place(M, hat(), t, 0.25 if (t / (BEAT / 4)) % 2 else 0.12, pan=0.2)
place(MT, pad([mtof(57), mtof(64), mtof(72)], 2.9, 900), 0.0, 0.35)
for t in beats(0.0, 2.75):
    place(M, sub_note(55, 0.22), t, 0.35)

# scene 2 tension 3.0-5.75: four-on-floor, drone, tick, riser
for t in beats(3.0, 5.75):
    place(M, kick(), t, 0.9)
for t in beats(3.0, 5.75, BEAT / 4):
    place(M, hat(), t, 0.2, pan=-0.25)
place(MT, pad([mtof(45), mtof(52), mtof(57), mtof(58)], 2.8, 700), 3.0, 0.55)
place(M, sub_note(mtof(33), 2.7), 3.0, 0.6)
place(MT, riser(1.2, 150, 1500), 4.5, 0.6)

# scene 3 6.0-10.6: half-time groove with plucks
for t in beats(6.0, 10.5, BEAT * 2):
    place(M, kick(punch=0.9), t, 0.8)
for t in beats(6.0 + BEAT, 10.5, BEAT * 2):
    place(M, clap(), t, 0.55)
for i, t in enumerate(beats(6.0, 10.5, BEAT / 2)):
    place(M, hat(open_=(i % 4 == 2)), t, 0.22 if i % 2 else 0.14, pan=0.3)
for bar, t in enumerate(beats(6.0, 10.5, BEAT * 4)):
    root, ch = prog[bar % 4]
    place(M, sub_note(mtof(root - 12), BEAT * 4 - 0.02), t, 0.5)
    place(MT, pad([mtof(n) for n in ch], BEAT * 4, 1100), t, 0.3)
for i, t in enumerate(beats(6.0, 10.5, BEAT / 2)):
    root, ch = prog[int((t - 6.0) // (BEAT * 4)) % 4]
    notes = ch + [ch[1] + 12]
    place(MT, pluck(mtof(notes[i % 4] + 12), 0.25, 0.7), t, 0.45, pan=0.4 if i % 2 else -0.4)
place(MT, riser(0.5, 300, 3000), 10.5, 0.7)

# scene 4 11.0-14.75: full groove, accented stabs on the three beats
for t in beats(11.0, 14.75):
    place(M, kick(), t, 0.95)
for t in beats(11.0 + BEAT, 14.75, BEAT * 2):
    place(M, clap(), t, 0.6)
for i, t in enumerate(beats(11.0, 14.75, BEAT / 4)):
    place(M, hat(), t, 0.26 if i % 2 else 0.12, pan=0.25 if i % 4 < 2 else -0.25)
bass_line = [45, 45, 57, 45, 48, 48, 60, 43]
for i, t in enumerate(beats(11.0, 14.75, BEAT / 2)):
    place(M, sub_note(mtof(bass_line[i % 8] - 12), BEAT / 2 - 0.02), t, 0.5)
for k in ["attention", "trust", "action"]:
    t = TL["beats"][k]
    place(MT, stab([mtof(n) for n in (57, 60, 64, 69)], 0.6), t, 0.35)

# scene 5a 15.0-16.25: stripped tension (kick + sub) — the "blending" moment
for t in beats(15.0, 16.25):
    place(M, kick(punch=0.8), t, 0.75)
place(M, sub_note(mtof(33), 1.2), 15.0, 0.55)
place(MT, riser(0.6, 400, 4000), 15.65, 0.55)

# scene 5b 16.25-17.7: lime flood — brighter full groove (major lift)
lift = [(45, [57, 61, 64]), (50, [57, 62, 66])]  # A, D (major lift)
for t in beats(16.25, 17.7):
    place(M, kick(), t, 0.95)
for t in beats(16.25 + BEAT, 17.7, BEAT * 2):
    place(M, clap(), t, 0.55)
for i, t in enumerate(beats(16.25, 17.7, BEAT / 4)):
    place(M, hat(), t, 0.24 if i % 2 else 0.12)
place(MT, pad([mtof(n) for n in (57, 61, 64, 69)], 1.5, 2200), 16.25, 0.4)
for i, t in enumerate(beats(16.25, 17.7, BEAT / 2)):
    place(MT, pluck(mtof([69, 73, 76, 81][i % 4]), 0.25, 0.9), t, 0.4, pan=0.4 if i % 2 else -0.4)
    place(M, sub_note(mtof(33), BEAT / 2 - 0.02), t, 0.5)

# logo sting: reverse swell -> boom + shimmering chord, long tail to the end
sw_d = fx_t["logoReveal"] - 17.3
sw = lp(noise(sw_d), np.linspace(800, 9000, int(sw_d * SR))) * np.linspace(0, 1, int(sw_d * SR)) ** 3
place(MT, sw, 17.3, 0.5)
place(M, impact(2.5), fx_t["logoReveal"], 0.25)
place(MT, shimmer([mtof(n) for n in (69, 73, 76, 80, 81, 85, 88)], 2.05), fx_t["logoReveal"], 1.0)
place(MT, pad([mtof(n) for n in (45, 57, 61, 64, 68)], 2.05, 1800), fx_t["logoReveal"], 0.45)
# soft pulse under the CTA so the end still breathes
for t in beats(18.5, 19.75, BEAT):
    place(M, kick(punch=0.6), t, 0.35)

# ------------------------------------------------------------------- SFX
# Licensed library sound effects (Epidemic Sound via Higgsfield), placed so each
# sound's transient/peak lands exactly on its visual cue. See assets-src/sfx/.
SFXDIR = os.path.join(ROOT, "assets-src", "sfx")
_sfx_cache = {}


def sfx(name, a=0.0, b=None, speed=1.0, fade_in=0.004, fade_out=0.03):
    """Load assets-src/sfx/<name>.wav (48k stereo), trim [a,b], optional speed/pitch change."""
    if name not in _sfx_cache:
        w = wave.open(os.path.join(SFXDIR, name + ".wav"))
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
        _sfx_cache[name] = x.reshape(-1, w.getnchannels()).T
    x = _sfx_cache[name]
    x = x[:, int(a * SR) : (int(b * SR) if b else None)].copy()
    if speed != 1.0:
        n = int(x.shape[1] / speed)
        src = np.arange(n) * speed
        x = np.stack([np.interp(src, np.arange(x.shape[1]), c) for c in x])
    fi, fo = int(fade_in * SR), int(fade_out * SR)
    if fi:
        x[:, :fi] *= np.linspace(0, 1, fi)
    if fo:
        x[:, -fo:] *= np.linspace(1, 0, fo)
    return x


def put(buf, x, at, gain=1.0, pan=0.0):
    i = int(round(at * SR))
    if i < 0:
        x = x[:, -i:]
        i = 0
    n = min(x.shape[1], buf.shape[1] - i)
    if n <= 0:
        return
    l = np.cos((pan + 1) * np.pi / 4) * np.sqrt(2)
    r = np.sin((pan + 1) * np.pi / 4) * np.sqrt(2)
    buf[0, i : i + n] += x[0, :n] * gain * l
    buf[1, i : i + n] += x[1, :n] * gain * r


def db(v):
    return 10 ** (v / 20)


W = TL["words"]
X = stereo(N)
# SCENE 1 — paper card lands, five stars pop (rising pitch), deadpan stamp
put(X, sfx("paperflip", 0.40, 1.06), 0.0, db(-8), pan=0.25)
for i, t in enumerate(fx_t["starClicks"]):
    put(X, sfx("pop", 0.0, 0.3, speed=1.0 + i * 0.09), t - 0.05, db(-5), pan=-0.4 + i * 0.2)
put(X, sfx("mechclick", 0.0, 0.35), fx_t["greatStamp"] - 0.01, db(-3))
# reverse riser into the hard cut
put(X, sfx("riser", 3.12, 4.25, fade_in=0.2), fx_t["impactS2"] - 1.0, db(-7))
# SCENE 2 — cinematic bass impact, stinger on "competitor", ticking-clock tension
put(X, sfx("impact"), fx_t["impactS2"] - 0.01, db(-3))
put(X, sfx("stinger", 0.25, 2.3, fade_out=0.6), W["competition"] - 0.38, db(-12))
tick = sfx("ticking", 0.0, 4.0, speed=2.0, fade_in=0.3, fade_out=0.15)  # 2 ticks/sec = on the beat
tick *= np.linspace(0.35, 1.0, tick.shape[1])
put(X, tick, 4.0, db(+6))
# SCENE 3 — the only transition whoosh, snap, typing, ping, data sweep, scratch, click
put(X, sfx("whip", 0.0, 0.55), fx_t["wipeToS3"] + 0.06, db(-6))
put(X, sfx("mechclick", 0.0, 0.35), fx_t["monitorIn"] + 0.32, db(-9))
put(X, sfx("typing", 0.0, 1.08), fx_t["typing"][0] - 0.02, db(-6), pan=0.15)
put(X, sfx("ping"), fx_t["results"], db(+2))
put(X, sfx("datasweep", 0.4, 1.85, fade_in=0.05), fx_t["splitSites"] - 0.06, db(+4))
put(X, sfx("scratch"), fx_t["strike"] - 0.04, db(-2))
put(X, sfx("pop", 0.0, 0.3, speed=0.85), W["easier"] - 0.04, db(-9))
put(X, sfx("mouse", 5.98, 6.3), fx_t["cursorClick"] - 0.03, db(+4))
put(X, sfx("glitch"), 10.82, db(+2))
# SCENE 4 — impact, camera shutters for the portfolio, metal stabs on the beats
put(X, sfx("impact"), fx_t["impactS4"] - 0.01, db(-5))
put(X, sfx("shutter", 0.33, 0.83), 11.12, db(-3))
put(X, sfx("shutter", 0.33, 0.83), 12.82, db(-3))
for c_at in [11.72, 11.9, 13.18, 13.34]:
    put(X, sfx("pop", 0.0, 0.3, speed=1.15), c_at, db(-11))
for k in ["attention", "trust", "action"]:
    put(X, sfx("stab"), TL["beats"][k] - 0.01, db(-8))
put(X, sfx("subdrop", 0.3, 3.0, fade_out=0.4), TL["beats"]["action"] - 0.43, db(-10))
put(X, sfx("mouse", 5.98, 6.3), 14.17, db(+4))
put(X, sfx("downlifter", 0.6, 2.4, fade_out=0.25), 14.45, db(-4))
# SCENE 5 — braam on STOP, glitch on BLENDING IN, riser → sub drop into lime,
# stinger on CHOICE, deep logo reveal, ping on the call to action
put(X, sfx("braam", 0.0, 2.2, fade_out=0.5), W["stop"] - 0.06, db(-6))
put(X, sfx("glitch"), W["blending"] - 0.12, db(-4))
put(X, sfx("riser", 3.62, 4.25, fade_in=0.1), fx_t["limeFlood"] - 0.5, db(-8))
put(X, sfx("subdrop", 0.3, 3.0, fade_out=0.5), fx_t["limeFlood"] - 0.43, db(-7))
put(X, sfx("stab", speed=0.8), W["choice"] - 0.01, db(-9))
put(X, sfx("logoreveal", 0.0, 2.6, fade_out=0.6), fx_t["logoReveal"] - 0.32, db(+3))
put(X, sfx("ping"), fx_t["cta"] + 0.02, db(+1))

# --------------------------------------------------------------- mixing
MT = convolve(MT, reverb_ir(1.8, 2.6), wet=0.35)
X = convolve(X, reverb_ir(0.9, 5.0, 8000), wet=0.05)
music = M + MT * 0.9

# hard silences for the cuts (tension gaps)
for a, b in [(2.78, 3.0), (14.8, 15.0)]:
    s = sec(a, b)
    ramp = np.linspace(1, 0, int(0.02 * SR))
    music[:, int(a * SR) : int(a * SR) + len(ramp)] *= ramp
    music[:, int(a * SR) + len(ramp) : int(b * SR)] = 0

# sidechain: duck music under the voice
vo_env = np.abs(VO).max(0)
k = int(0.05 * SR)
vo_env = np.convolve(vo_env, np.ones(k) / k, "same")
vo_env = vo_env / (vo_env.max() + 1e-9)
duck = 1 - 0.6 * np.clip(vo_env * 3, 0, 1)
music *= duck

# end fade
fade = np.ones(N)
fs = int(19.4 * SR)
fade[fs:] = np.linspace(1, 0, N - fs) ** 1.5
X *= 1 - 0.5 * np.clip(vo_env * 3, 0, 1)  # duck effects under the voice too
mix = VO * 1.0 + music * 0.24 + X * 0.42
mix *= fade

# master: soft clip + normalise to -1 dBFS true-ish peak
mix = np.tanh(mix * 1.15) / np.tanh(1.15)
mix = mix / np.abs(mix).max() * 10 ** (-1.5 / 20)


def write(p, x):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    y = (np.clip(x, -1, 1).T * 32767).astype(np.int16)
    w = wave.open(p, "wb")
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(y.tobytes())
    w.close()


write(os.path.join(ROOT, "public", "audio", "soundtrack.wav"), mix)
stems = os.path.join(ROOT, "public", "audio", "stems")
write(os.path.join(stems, "vo.wav"), VO / max(1e-9, np.abs(VO).max()) * 0.9)
write(os.path.join(stems, "music.wav"), music / max(1e-9, np.abs(music).max()) * 0.9)
write(os.path.join(stems, "sfx.wav"), X / max(1e-9, np.abs(X).max()) * 0.9)
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print(f"soundtrack: {N / SR:.3f}s  rms {rms(mix):.1f} dBFS  vo rms {rms(VO):.1f}  music rms {rms(music*0.24):.1f}  sfx rms {rms(X*0.42):.1f}")
