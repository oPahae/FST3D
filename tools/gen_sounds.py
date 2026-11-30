#!/usr/bin/env python3
"""Synthesises every sound effect of the game into public/sounds/*.mp3 (numpy + scipy + ffmpeg).
Run:  python3 tools/gen_sounds.py"""
import numpy as np, subprocess, os, tempfile, sys
from scipy.signal import butter, lfilter
from scipy.io import wavfile
SR = 44100
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'sounds')
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)

class Sig(np.ndarray):
    """ndarray whose + / += pad the shorter operand with zeros (sounds of different lengths mix naturally)"""
    def _p(self, o):
        o = np.asarray(o); n = max(len(self), len(o)) if o.ndim else len(self)
        a = np.pad(np.asarray(self), (0, n - len(self))); b = np.pad(o, (0, n - len(o))) if o.ndim else o
        return a, b
    def __add__(self, o): a, b = self._p(o); return (a + b).view(Sig)
    __radd__ = __add__
    def __iadd__(self, o): return self.__add__(o)
    def __sub__(self, o): a, b = self._p(o); return (a - b).view(Sig)
def sig(f):
    def w(*a, **k): return np.asarray(f(*a, **k)).view(Sig)
    return w

def T(d): return np.arange(int(SR * d)) / SR
def noise(d): return rng.uniform(-1, 1, int(SR * d))
def _b(kind, f, order=2):
    nyq = SR / 2
    f = np.clip(f, 20, nyq * 0.98) if np.isscalar(f) else [np.clip(f[0], 20, nyq * .95), np.clip(f[1], 30, nyq * .98)]
    return butter(order, np.array(f) / nyq if not np.isscalar(f) else f / nyq, btype=kind)
def lp(x, f, o=2): b, a = _b('low', f, o); return lfilter(b, a, x)
def hp(x, f, o=2): b, a = _b('high', f, o); return lfilter(b, a, x)
def bp(x, lo, hi, o=2): b, a = _b('band', [lo, hi], o); return lfilter(b, a, x)
def env(n, a=0.003, d=0.1, p=3.0):
    t = np.arange(n) / SR; e = np.exp(-t / max(d, 1e-4) * p / 3.0)
    at = np.minimum(1, t / max(a, 1e-4)); return e * at
def sine(f, d, ph=0): t = T(d); return np.sin(2 * np.pi * f * t + ph)
def sweep(f0, f1, d, curve='exp'):
    t = T(d); k = t / d
    f = f0 * (f1 / f0) ** k if curve == 'exp' else f0 + (f1 - f0) * k
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
def saw(f, d, vib=0, vf=5):
    t = T(d); fr = f * (1 + vib * np.sin(2 * np.pi * vf * t)) if np.isscalar(f) else f
    ph = np.cumsum(fr) / SR if not np.isscalar(f) else np.cumsum(fr) / SR
    return 2 * (ph % 1) - 1
def sq(f, d): return np.sign(sine(f, d))
def pad(x, n): return np.pad(x, (0, max(0, n - len(x))))[:n] if n else x
def mix(parts, d):
    n = int(SR * d); o = np.zeros(n)
    for off, x, g in parts:
        i = int(off * SR)
        if i >= n: continue
        m = min(len(x), n - i); o[i:i + m] += x[:m] * g
    return o
def whoosh(d, f0, f1, g=1.0, peak=0.5, width=0.22, bands=7):
    n = int(SR * d); t = np.arange(n) / SR; o = np.zeros(n); nz = noise(d)
    for i in range(bands):
        k = i / (bands - 1); fc = f0 * (f1 / f0) ** k; tc = d * (0.15 + 0.7 * k) * (peak * 2) if peak else d * k
        e = np.exp(-((t - d * (0.1 + 0.8 * k * 0.9)) ** 2) / (2 * (d * width) ** 2))
        o += bp(nz, fc * 0.7, fc * 1.4) * e
    return o * g
def swish(d, f0, f1, sigma=0.55, peak=0.4, seed=None, g=1.0):
    """airy blade 'swish': noise whose spectral centre sweeps f0 -> f1 (STFT mask), sharp attack, fast decay"""
    from scipy.signal import stft, istft
    n = int(SR * d); nz = (np.random.default_rng(seed).uniform(-1, 1, n) if seed is not None else rng.uniform(-1, 1, n))
    f, t, Z = stft(nz, SR, nperseg=512, noverlap=448)
    k = np.clip(t / d, 0, 1); fc = f0 * (f1 / f0) ** k
    M = np.exp(-((np.log(np.maximum(f, 20))[:, None] - np.log(fc)[None, :]) ** 2) / (2 * sigma ** 2))
    _, y = istft(Z * M, SR, nperseg=512, noverlap=448); y = np.pad(y, (0, max(0, n - len(y))))[:n]
    tt = np.arange(n) / SR; e = np.minimum(1, tt / 0.012) * np.where(tt < d * peak, 0.35 + 0.65 * tt / (d * peak), np.exp(-(tt - d * peak) / (d * 0.22)))
    return y * e * g
def tanh(x, k=2): return np.tanh(x * k) / np.tanh(k)
def fadeout(x, ms=8):
    n = int(SR * ms / 1000); x = x.copy(); x[-n:] *= np.linspace(1, 0, n); x[:64] *= np.linspace(0, 1, 64); return x
def reverb(x, tail=0.5, amt=0.3):
    ir = noise(tail) * np.exp(-np.arange(int(SR * tail)) / SR * 6 / tail); ir = lp(ir, 3500)
    y = np.convolve(x, ir)[:len(x) + int(SR * tail)] * amt * 0.05
    out = np.zeros(len(y)); out[:len(x)] += x; return out + y
ONLY = set(sys.argv[1:])   # optional: python3 tools/gen_sounds.py eat step_hard_1 ... (regenerate only these)
def save(name, x, peak=0.9):
    if ONLY and name not in ONLY: return
    x = fadeout(np.asarray(x, float)); m = np.max(np.abs(x)) or 1; x = x / m * peak
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as f: wavfile.write(f.name, SR, (x * 32767).astype(np.int16)); w = f.name
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w, '-ac', '1', '-b:a', '96k', os.path.join(OUT, name + '.mp3')], check=True); os.remove(w)
    print('  ', name, f'{len(x) / SR:.2f}s')

for _n in ['noise','lp','hp','bp','env','sine','sweep','saw','sq','whoosh','growl_dummy']:
    if _n in globals(): globals()[_n] = sig(globals()[_n])

# ---------------------------------------------------------------- footsteps
for i in range(3):
    d = 0.2; n = int(SR * d)
    x = bp(noise(d), 1200 + i * 300, 5500, 2) * env(n, 0.004, 0.05) + 0.5 * bp(noise(d), 4000, 9000) * env(n, 0.002, 0.025) * 0.4 + 0.5 * lp(noise(d), 180) * env(n, 0.002, 0.04)
    x = x + 0.6 * bp(noise(d), 2000, 7000) * np.concatenate([np.zeros(int(SR * 0.04)), env(n - int(SR * 0.04), 0.003, 0.04)])   # blades of grass rustling
    save(f'step_grass_{i + 1}', x)
    d = 0.14; n = int(SR * d); tt = np.arange(n) / SR; r2 = np.random.default_rng(40 + i)   # muffled single "tap": no click, no hiss
    x = lp(bp(r2.uniform(-1, 1, n), 180 + i * 30, 700 + i * 80), 1200) * np.exp(-tt / .022) * 1.0 + np.sin(2 * np.pi * (95 + i * 8) * tt) * np.exp(-tt / .035) * .9
    save(f'step_hard_{i + 1}', x, peak=0.5)

# ---------------------------------------------------------------- player: sword / gun / pearl / eat / drink
for i in range(3):    # soft, low "fwoosh": no hiss, no metallic ring
    d = 0.24 + i * 0.02; n = int(SR * d); tt = np.arange(n) / SR
    x = swish(d, 350 + i * 60, 1500 + i * 150, 0.7, 0.45, seed=31 + i) * 1.0
    x = lp(x, 2400, 3) * np.sin(np.pi * np.clip(tt / d, 0, 1)) ** 1.5
    save(f'sword_swing_{i + 1}', x, peak=0.6)
x = lp(noise(0.16), 1800) * env(int(SR * .16), .002, .035) * .8 + sweep(170, 80, .2) * env(int(SR * .2), .002, .05) * 1.0
x = lp(x, 2600, 3)
save('sword_hit', x, peak=0.7)
x = lp(lp(noise(0.12), 1500) * env(int(SR * .12), .002, .025) * .7 + sweep(150, 70, .18) * env(int(SR * .18), .002, .05) * 1.0, 2200, 3)
save('hit_flesh', x, peak=0.6)
n = int(SR * .55)
x = (noise(.55) * env(n, .0005, .06) * 1.0 + hp(noise(.55), 2000) * env(n, .0005, .02) * .8 + sweep(160, 45, .55) * env(n, .001, .1) * 1.2)
x = tanh(x, 2.2); x = reverb(x, .55, .8)
save('gun_shot', x)
x = mix([(0, hp(noise(.03), 2500) * env(int(SR * .03), .0003, .006), 1), (0.12, bp(noise(.04), 1500, 5000) * env(int(SR * .04), .0003, .007), .7)], .25)
save('gun_empty', x)
cl = lambda f, d=.05: (bp(noise(d), f, f * 3) * env(int(SR * d), .0003, .01) + sine(f * .6, d) * env(int(SR * d), .0003, .012) * .5)
save('gun_reload', mix([(0.0, cl(900, .06), .8), (0.28, lp(noise(.2), 900) * env(int(SR * .2), .01, .05) * .6, 1), (0.5, cl(1400, .06), 1), (0.62, cl(1000, .05), .8), (1.0, cl(700, .07), 1), (1.18, cl(1800, .04), 1.1), (1.3, cl(1200, .05), .8)], 1.5))
save('pearl_throw', whoosh(.35, 700, 3800, 1) * .8 + sweep(500, 1500, .3) * env(int(SR * .3), .005, .1) * .3)
t = T(.85); n = len(t); fm = np.sin(2 * np.pi * 9 * t)
x = np.sin(2 * np.pi * (900 * (1 - t / .85 * .7)) * t + 6 * fm) * env(n, .01, .3) * .6 + np.sin(2 * np.pi * 2200 * t + 3 * fm) * env(n, .01, .2) * .25 + hp(noise(.85), 4000) * env(n, .01, .25) * .25
x += sweep(80, 400, .85) * env(n, .02, .35) * .5
save('pearl_teleport', reverb(x, .5, .5))
# eating an apple: crisp crunch (cluster of micro-cracks + juicy body), then soft chewing
er = np.random.default_rng(99)
def crunch(strength=1.0):
    d = 0.16; n = int(SR * d); x = np.zeros(n)
    for _ in range(er.integers(10, 17)):
        t0 = er.uniform(0, 0.07); m = int(SR * er.uniform(.002, .006)); fc = er.uniform(1500, 5200)
        c = bp(er.uniform(-1, 1, m + 200), fc * .7, fc * 1.4)[:m] * np.exp(-np.arange(m) / SR / .0012) * er.uniform(.25, 1)
        i = int(t0 * SR); x[i:i + m] += c[:max(0, n - i)]
    body = lp(er.uniform(-1, 1, n), 700) * np.exp(-np.arange(n) / SR / .03) * .6 + np.sin(2 * np.pi * 150 * np.arange(n) / SR) * np.exp(-np.arange(n) / SR / .025) * .35
    return (x * 1.4 + body) * strength
def chew(d=0.2):
    n = int(SR * d); t = np.arange(n) / SR
    wet = lp(er.uniform(-1, 1, n), 1100) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t)) ** 2 * np.sin(np.pi * t / d)
    for _ in range(4):
        i = int(er.uniform(0, d * .9) * SR); m = int(SR * .004); wet[i:i + m] += bp(er.uniform(-1, 1, m + 50), 600, 2500)[:m] * np.exp(-np.arange(m) / SR / .001) * .5
    return wet * .45
parts = []
for k in range(4):
    t0 = .08 + k * .47
    parts.append((t0, crunch(1.0 - k * .08), 1)); parts.append((t0 + .16, chew(.28), 1))
parts.append((1.98, chew(.0 + .02), 0))
save('eat', mix(parts, 2.0))
parts = []
for k in range(4):
    t0 = .15 + k * .42; d = .3; n = int(SR * d)
    g = sweep(380, 140, d) * env(n, .008, .09) * .8 + bp(noise(d), 300, 1200) * env(n, .01, .08) * .5
    b = sum(sweep(600 + j * 250, 1000 + j * 300, .08) * np.pad(np.ones(1), (0, 0)) for j in range(0)) if False else 0
    parts.append((t0, g, 1))
    for j in range(3): parts.append((t0 + .05 + j * .05, sweep(500 + j * 200, 900 + j * 200, .07) * env(int(SR * .07), .005, .02), .22))   # bubbles
parts.append((1.85, sine(300, .1) * env(int(SR * .1), .005, .04), .1))
save('drink', mix(parts, 2.0))
x = sweep(220, 95, .3) * env(int(SR * .3), .004, .09) * .9 + bp(noise(.3), 250, 1400) * env(int(SR * .3), .005, .06) * .7 + saw(150 * np.linspace(1, .6, int(SR * .3)), .3) * env(int(SR * .3), .005, .08) * .25
save('player_hurt', lp(tanh(x, 1.5), 3000))
x = sweep(260, 40, 1.4) * env(int(SR * 1.4), .01, .6) + lp(saw(110 * np.linspace(1, .4, int(SR * 1.4)), 1.4), 700) * env(int(SR * 1.4), .01, .5) * .5
save('player_die', x)

# ---------------------------------------------------------------- monsters & bosses
def growl(f, d, vib=14, rough=0.3, cut=900, g=1.0, drop=.8):
    n = int(SR * d); t = np.arange(n) / SR
    fr = f * (1 - (1 - drop) * t / d) * (1 + .06 * np.sin(2 * np.pi * vib * t))
    x = saw(fr, d) * (1 + rough * np.sin(2 * np.pi * 38 * t)) * .6 + saw(fr * 1.5, d) * .25 + lp(noise(d), cut) * .3
    x = tanh(lp(x, cut * 1.6), 2.5)
    return (x * env(n, .04, d * .55) * g).view(Sig)
save('mob_growl', growl(95, .8))
save('mob_hurt', tanh(saw(sweep(420, 200, .22) * 0 + np.linspace(420, 190, int(SR * .22)), .22), 2) * env(int(SR * .22), .003, .06) * .7 + bp(noise(.22), 500, 2500) * env(int(SR * .22), .003, .05) * .3)
n = int(SR * .7); save('mob_die', lp(saw(np.linspace(300, 50, n), .7), 1200) * env(n, .004, .25) + lp(noise(.7), 500) * env(n, .01, .3) * .4)
save('mob_step', lp(noise(.12), 420) * env(int(SR * .12), .002, .03) + sweep(120, 70, .12) * env(int(SR * .12), .001, .035) * .8)
save('mob_attack', growl(150, .35, 20, .5, 1400, 1, .6) * 1.0 + whoosh(.35, 400, 2000, .6))
# boss roars: distinct pitch families, played with playbackRate at runtime according to the size
save('boss_roar', reverb(growl(62, 1.9, 9, .5, 1100, 1.0, .55) * (1 + .5 * env(int(SR * 1.9), .3, .5)) + whoosh(1.9, 200, 1800, .5), .7, .6))
save('boss_hurt', growl(80, .55, 12, .4, 900, 1, .6))
n = int(SR * 2.6); t = np.arange(n) / SR
save('boss_die', reverb(tanh(lp(saw(np.linspace(90, 28, n) * (1 + .05 * np.sin(2 * np.pi * 8 * t)), 2.6), 800) * env(n, .02, 1.1) + lp(noise(2.6), 300) * env(n, .1, 1.0) * .8 + sweep(70, 25, 2.6) * env(n, .01, .9) * .9, 1.6), .8, .8))
x = sweep(95, 38, .45) * env(int(SR * .45), .002, .14) * 1.2 + lp(noise(.45), 260) * env(int(SR * .45), .002, .09) * .9 + bp(noise(.45), 800, 2600) * env(int(SR * .45), .001, .02) * .25
save('boss_step', x)
save('boss_swing', whoosh(.45, 150, 1400, 1.0) + lp(noise(.45), 400) * env(int(SR * .45), .08, .15) * .4)
x = sweep(150, 45, .4) * env(int(SR * .4), .002, .1) * 1.1 + pad(bp(noise(.3), 600, 4500) * env(int(SR * .3), .001, .04) * .8, int(SR * .4))
save('boss_hit', x)

# ---------------------------------------------------------------- powers
n = int(SR * .85); t = np.arange(n) / SR
x = (lp(noise(.85), 700) * (t / .85) ** 1.5 * .6 + saw(np.linspace(60, 140, n), .85) * (t / .85) * .5)
x += bp(noise(.85), 100, 400) * np.abs(np.sin(2 * np.pi * 14 * t)) * .3 * (t / .85)     # creak
save('hammer_raise', lp(x, 1800))
n = int(SR * 1.5); t = np.arange(n) / SR
x = sweep(95, 26, 1.5) * env(n, .001, .5) * 1.5 + lp(noise(1.5), 400) * env(n, .001, .35) * 1.0 + bp(noise(1.5), 1000, 5000) * env(n, .0005, .03) * .8
x += lp(noise(1.5), 200) * np.abs(np.sin(2 * np.pi * 25 * t)) * env(n, .05, .6) * .4        # debris
save('hammer_slam', reverb(tanh(x, 1.8), .9, .8))
n = int(SR * .5); t = np.arange(n) / SR
x = whoosh(.5, 500, 2500, .5) + sweep(500, 200, .5) * env(n, .01, .2) * .3 + sum(sine(500 + 80 * j, .5) * 0 for j in range(1)) + bp(noise(.5), 800, 3000) * np.abs(np.sin(2 * np.pi * 30 * t)) * env(n, .05, .2) * .4
save('poison_throw', x)
n = int(SR * 1.0); t = np.arange(n) / SR
x = hp(noise(1.0), 3500) * env(n, .003, .5) * .45 + lp(noise(1.0), 1000) * env(n, .003, .12) * .5
for k in range(14): x += sweep(rng.uniform(300, 700), rng.uniform(800, 1500), .06) * np.pad(np.ones(1), (0, 0))[0] * 0 + np.pad(sweep(rng.uniform(300, 700), rng.uniform(800, 1500), .06) * env(int(SR * .06), .003, .02) * .25, (int(SR * rng.uniform(0, .9)), 0))[:n] if False else 0
for k in range(14):
    b = sweep(rng.uniform(300, 700), rng.uniform(800, 1500), .06) * env(int(SR * .06), .003, .02) * .3; o = int(SR * rng.uniform(0, .85)); x[o:o + len(b)] += b[:max(0, n - o)]
save('poison_splash', x)
n = int(SR * .9); t = np.arange(n) / SR; r = t / .9
x = (sweep(180, 1100, .9, 'exp') * 0.35 + saw(np.linspace(90, 400, n), .9) * .15) * (.3 + r) * env(n, .02, 5) + bp(noise(.9), 1500, 8000) * (np.random.default_rng(3).uniform(0, 1, n) > .93) * (.3 + r) * .9
x = x * (r ** .6) ; x = tanh(hp(x, 80), 1.5)
save('lightning_charge', x)
n = int(SR * 2.0); t = np.arange(n) / SR
x = hp(noise(2.0), 1500) * env(n, .0003, .06) * 1.2 + lp(noise(2.0), 900) * env(n, .001, .5) * 1.1 + sweep(70, 30, 2.0) * env(n, .003, .6) * 1.1
x += bp(noise(2.0), 300, 1200) * np.abs(np.sin(2 * np.pi * 9 * t + 2 * np.sin(t * 3))) * env(n, .1, .7) * .5
save('thunder', reverb(tanh(x, 1.7), .9, .8))
n = int(SR * .6); t = np.arange(n) / SR
save('fire_cast', lp(noise(.6), 1800) * np.sin(np.pi * t / .6) ** .8 * .9 + whoosh(.6, 300, 1600, .6) + sum(hp(noise(.01), 3000) * 0 for _ in range(1)) + bp(noise(.6), 2000, 7000) * (np.random.default_rng(5).uniform(0, 1, n) > .95) * .6)
n = int(SR * 1.0)
x = lp(noise(1.0), 1500) * env(n, .002, .3) * 1.1 + sweep(110, 35, 1.0) * env(n, .001, .25) * 1.0 + bp(noise(1.0), 1500, 6000) * env(n, .001, .05) * .5
save('fire_boom', reverb(tanh(x, 1.6), .6, .6))
n = int(SR * .55); t = np.arange(n) / SR
x = np.sin(2 * np.pi * np.cumsum(np.linspace(300, 1500, n)) / SR + 4 * np.sin(2 * np.pi * 40 * t)) * env(n, .01, .3) * .6 + sweep(150, 700, .55) * env(n, .02, .2) * .35
save('energy_cast', reverb(x, .4, .4))
n = int(SR * .4); t = np.arange(n) / SR
x = np.sin(2 * np.pi * np.cumsum(np.linspace(1400, 200, n)) / SR + 3 * np.sin(2 * np.pi * 70 * t)) * env(n, .001, .12) + bp(noise(.4), 2000, 9000) * env(n, .001, .05) * .6
save('energy_hit', reverb(x, .3, .3))
n = int(SR * .9); t = np.arange(n) / SR
x = np.sin(2 * np.pi * np.cumsum(np.concatenate([np.linspace(1800, 150, n // 2), np.linspace(150, 1600, n - n // 2)])) / SR + 5 * np.sin(2 * np.pi * 11 * t)) * env(n, .01, .5) * .6 + hp(noise(.9), 3500) * env(n, .01, .35) * .3
save('teleport', reverb(x, .5, .5))
n = int(SR * 1.5); t = np.arange(n) / SR
x = sum(np.sin(2 * np.pi * f * t) * (1 + .4 * np.sin(2 * np.pi * (3 + i) * t)) for i, f in enumerate([110, 130.8, 164.8, 55])) * env(n, .3, .9) * .35 + lp(noise(1.5), 500) * np.sin(np.pi * t / 1.5) * .5 + sweep(900, 200, 1.5) * env(n, .01, .2) * .1
save('summon', reverb(x, .8, .6))
n = int(SR * 2.2); t = np.arange(n) / SR
x = sweep(120, 38, 2.2) * env(n, .05, 1.0) * 1.0 + lp(noise(2.2), 400) * env(n, .2, 1.1) * .6 + bp(noise(2.2), 1500, 3500, 3) * (.5 + .5 * np.sin(2 * np.pi * 6 * t)) * np.sin(np.pi * t / 2.2) * .25
save('darkness', reverb(x, .9, .7))
n = int(SR * .9); out = np.zeros(n)
for i, f in enumerate([523.25, 659.25, 783.99, 1046.5]):
    b = (sine(f, .5) + .3 * sine(f * 2, .5)) * env(int(SR * .5), .005, .2) * .5; o = int(SR * .09 * i); out[o:o + len(b)] += b
save('regen', reverb(out, .5, .5))
save('stage_clear', reverb(mix([(i * .13, (sine(f, .6) + .4 * sine(f * 2, .6) + .2 * sq(f, .6)) * env(int(SR * .6), .005, .3), .5) for i, f in enumerate([392, 493.9, 587.3, 784])], 1.3), .7, .6))
save('pickup', mix([(0, sine(880, .12) * env(int(SR * .12), .002, .05), .6), (.08, sine(1320, .2) * env(int(SR * .2), .002, .08), .6)], .35))
print('done')
