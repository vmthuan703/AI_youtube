"""audio/sfx.py — procedural sound-effects library (no downloads, no API keys).

  python audio/sfx.py --list                      names + descriptions
  python audio/sfx.py --demo build/sfx_demo       render every effect to WAV for auditioning
  python audio/sfx.py --make whoosh --out w.wav [--dur 0.8] [--seed 3]

Every effect returns stereo float32 at 48 kHz, peak-normalised to about -1 dBFS.
In story/shots.json a cue looks like {"at": 0.25, "name": "whoosh", "gain": -8, "dur": 0.7, "seed": 2}
("at" is seconds from the shot start; "gain" in dB; dur/seed/pitch are optional).
"""
import argparse, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from dsp import (SR, secs, t_axis, noise, lp, hp, bp, sweep_filter, env_adsr, expdec, sine, osc, stereo, as_stereo,
                 reverb, delay, fade, normalize, midi_hz, rng, write_wav)

LIB = {}
def sfx(desc, dur=1.0):
    def deco(fn):
        LIB[fn.__name__] = {"fn": fn, "desc": desc, "dur": dur}; return fn
    return deco


def _thump(n, f0=150, f1=42, tau=0.25, click=0.3, seed=0):
    t = t_axis(n); f = f1 + (f0 - f1) * np.exp(-t / 0.04)
    x = sine(f, n) * expdec(n, tau)
    x[: secs(0.004)] += noise(secs(0.004), seed) * click
    return x


@sfx("air whoosh past camera / quick movement", 0.7)
def whoosh(dur=0.7, seed=1, pitch=1.0, **_):
    n = secs(dur); x = noise(n, seed)
    y = sweep_filter(x, 300 * pitch, 3500 * pitch, q=1.6, curve=0.8) * np.sin(np.pi * np.linspace(0, 1, n)) ** 1.6
    y += sweep_filter(noise(n, seed + 1), 120 * pitch, 900 * pitch, q=0.9) * np.sin(np.pi * np.linspace(0, 1, n)) ** 2 * 0.6
    return normalize(fade(stereo(y, 0, 0.6)), -2)


@sfx("short sharp swish (arm swing, card flick, whip pan)", 0.3)
def swish(dur=0.3, seed=2, pitch=1.0, **_):
    n = secs(dur); y = sweep_filter(noise(n, seed), 1200 * pitch, 6000 * pitch, q=2.0, curve=0.6) * np.sin(np.pi * np.linspace(0, 1, n) ** 0.7) ** 2
    return normalize(fade(stereo(y, 0, 0.3)), -3)


@sfx("deep cinematic boom / impact with tail", 2.5)
def impact(dur=2.5, seed=3, pitch=1.0, **_):
    n = secs(dur); x = _thump(n, 120 * pitch, 32 * pitch, 0.6, 0.8, seed) * 1.2
    x += lp(noise(n, seed), 900) * expdec(n, 0.25) * 0.9 + hp(noise(n, seed + 1), 3000) * expdec(n, 0.04) * 0.5
    return normalize(reverb(fade(x, 0, 0.3), 2.6, 0.35, seed), -1)


@sfx("punchy short hit (body hit, ball strike, door slam)", 0.6)
def hit(dur=0.6, seed=4, pitch=1.0, **_):
    n = secs(dur); x = _thump(n, 180 * pitch, 55 * pitch, 0.12, 0.6, seed) + bp(noise(n, seed), 800, 4000) * expdec(n, 0.03) * 0.8
    return normalize(reverb(x, 0.8, 0.15, seed), -1)


@sfx("rising tension sweep into a moment (use 1-3 s before a cut)", 2.0)
def riser(dur=2.0, seed=5, pitch=1.0, **_):
    n = secs(dur); u = np.linspace(0, 1, n)
    y = sweep_filter(noise(n, seed), 300 * pitch, 7000 * pitch, q=2.5, curve=1.5) * u ** 2.2
    y += sine(110 * pitch * 2 ** (u * 2.5), n) * u ** 3 * 0.35 + sine(165 * pitch * 2 ** (u * 2.5), n) * u ** 3 * 0.2
    return normalize(fade(reverb(stereo(y, 0, 0.7), 1.5, 0.25, seed), 0.01, 0.02), -2)


@sfx("downward whoosh + low groan: time slowing down / slow motion begins", 2.2)
def slowmo(dur=2.2, seed=6, **_):
    n = secs(dur); u = np.linspace(0, 1, n)
    y = sweep_filter(noise(n, seed), 4000, 150, q=1.8, curve=0.7) * np.sin(np.pi * u) ** 0.8
    y += sine(220 * 2 ** (-u * 2.2), n) * (1 - u) ** 0.5 * 0.4 * np.minimum(1, u * 10)
    y += sine(55, n) * np.sin(np.pi * u) * 0.5
    return normalize(reverb(stereo(y, 0, 0.6), 3.0, 0.4, seed), -2)


@sfx("time-freeze: reverse swell that snaps into a shimmering high tone", 2.5)
def freeze(dur=2.5, seed=7, **_):
    n = secs(dur); k = int(n * 0.45); u = np.linspace(0, 1, k)
    sw = hp(noise(k, seed), 2500) * u ** 3
    tail_n = n - k; tt = t_axis(tail_n)
    tail = sum(sine(midi_hz(m), tail_n) * a for m, a in [(88, 0.3), (95, 0.2), (100, 0.15), (76, 0.25)]) * np.exp(-tt / 0.9)
    tail += _thump(tail_n, 90, 40, 0.5, 0.2, seed) * 0.8
    return normalize(reverb(np.concatenate([sw, tail]), 3.2, 0.45, seed), -2)


@sfx("clock tick (single)", 0.12)
def tick(dur=0.12, seed=8, pitch=1.0, **_):
    n = secs(dur); x = bp(noise(n, seed), 1800 * pitch, 5000 * pitch) * expdec(n, 0.008) + sine(2400 * pitch, n) * expdec(n, 0.01) * 0.3
    return normalize(stereo(x, 0.1), -6)


@sfx("ticking clock loop (tick-tock every 0.5 s)", 4.0)
def clock(dur=4.0, seed=9, rate=2.0, **_):
    n = secs(dur); out = np.zeros((n, 2), np.float32)
    for i, at in enumerate(np.arange(0, dur, 1 / rate)):
        s = tick(pitch=1.0 if i % 2 == 0 else 0.8, seed=seed + i); a = secs(at); m = min(len(s), n - a)
        out[a:a + m] += s[:m]
    return normalize(out, -6)


@sfx("heartbeat lub-dub (loops cleanly at 1 beat/s)", 1.0)
def heartbeat(dur=1.0, seed=10, bpm=60, **_):
    n = secs(dur); out = np.zeros(n, np.float32); beat = 60 / bpm
    for at in np.arange(0, dur, beat):
        for off, g in [(0, 1.0), (0.17, 0.7)]:
            s = _thump(secs(0.25), 70, 38, 0.07, 0.05, seed) * g; a = secs(at + off); m = min(len(s), n - a)
            if m > 0: out[a:a + m] += s[:m]
    return normalize(stereo(lp(out, 300)), -3)


@sfx("UI pop: graphic / label appears", 0.15)
def pop(dur=0.15, seed=11, pitch=1.0, **_):
    n = secs(dur); t = t_axis(n); x = sine(500 * pitch * (1 + 1.2 * (1 - np.exp(-t / 0.02))), n) * expdec(n, 0.035)
    return normalize(stereo(x), -4)


@sfx("soft UI blip / data beep", 0.12)
def blip(dur=0.12, seed=12, pitch=1.0, **_):
    n = secs(dur); x = (osc("square", 1320 * pitch, n) * 0.4 + sine(1320 * pitch, n)) * env_adsr(n, 0.003, 0.03, 0.4, 0.04)
    return normalize(stereo(lp(x, 6000)), -8)


@sfx("number counter ticking up (rapid blips)", 1.5)
def counter(dur=1.5, seed=13, **_):
    n = secs(dur); out = np.zeros((n, 2), np.float32); at = 0.0; i = 0
    while at < dur - 0.06:
        s = blip(pitch=1 + 0.02 * i, seed=seed); a = secs(at); m = min(len(s), n - a); out[a:a + m] += s[:m] * 0.6; at += 0.07; i += 1
    return normalize(out, -8)


@sfx("bright bell ding / realisation / correct", 2.0)
def ding(dur=2.0, seed=14, pitch=1.0, **_):
    n = secs(dur); t = t_axis(n); f = 1046 * pitch
    x = sum(sine(f * r, n) * a * np.exp(-t / d) for r, a, d in [(1, 1, 0.9), (2.76, 0.4, 0.4), (5.4, 0.2, 0.2), (8.9, 0.1, 0.1)])
    return normalize(reverb(stereo(x), 2.0, 0.3, seed), -4)


@sfx("magical shimmer / sparkle / superpower reveal", 2.5)
def shimmer(dur=2.5, seed=15, **_):
    n = secs(dur); out = np.zeros(n, np.float32); r = rng(seed)
    for i, m in enumerate([84, 88, 91, 96, 100, 103, 108]):
        a = secs(i * 0.07 + r.random() * 0.03); k = n - a; out[a:] += sine(midi_hz(m), k) * np.exp(-t_axis(k) / 0.6) * 0.3
    out += hp(noise(n, seed), 6000) * np.sin(np.pi * np.linspace(0, 1, n)) * 0.15
    return normalize(reverb(delay(stereo(out), 0.18, 0.4, 0.3)[:n], 2.5, 0.4, seed), -4)


@sfx("dramatic stinger: big low chord hit for reveals / cliffhangers", 3.0)
def stinger(dur=3.0, seed=16, minor=True, **_):
    n = secs(dur); t = t_axis(n); notes = [38, 45, 50, 53 if minor else 54, 57, 62]
    x = sum(osc("saw", midi_hz(m), n) * 0.18 for m in notes); x = lp(x, 1800) * np.exp(-t / 1.1)
    x += _thump(n, 110, 35, 0.7, 0.6, seed) * 0.9
    return normalize(reverb(stereo(x, 0, 0.5), 3.0, 0.4, seed), -1)


@sfx("footstep (single)", 0.3)
def footstep(dur=0.3, seed=17, **_):
    n = secs(dur); x = _thump(n, 120, 60, 0.04, 0.1, seed) * 0.8 + bp(noise(n, seed), 400, 2500) * expdec(n, 0.02) * 0.5
    return normalize(stereo(x, 0.05), -6)


@sfx("ball kick / thud", 0.5)
def kick(dur=0.5, seed=18, **_):
    n = secs(dur); x = _thump(n, 220, 70, 0.08, 0.7, seed) + bp(noise(n, seed), 1500, 6000) * expdec(n, 0.012)
    return normalize(reverb(x, 1.0, 0.15, seed), -2)


@sfx("referee whistle (trill)", 1.2)
def whistle(dur=1.2, seed=19, **_):
    n = secs(dur); t = t_axis(n); f = 2850 + 120 * np.sign(np.sin(2 * np.pi * 28 * t)) * 0.5
    x = (sine(f, n) + hp(noise(n, seed), 2000) * 0.08) * env_adsr(n, 0.02, 0.05, 0.9, 0.12)
    return normalize(reverb(stereo(x), 1.5, 0.2, seed), -6)


@sfx("car passing by (left to right)", 3.0)
def carpass(dur=3.0, seed=20, **_):
    n = secs(dur); u = np.linspace(0, 1, n); prox = np.exp(-((u - 0.5) ** 2) / 0.04)
    eng = osc("saw", 55 * (1.06 - 0.12 * (u > 0.5) * (u - 0.5) * 2), n) * 0.3
    x = (lp(noise(n, seed), 700) * 0.8 + lp(eng, 400)) * prox
    pan = np.clip((u - 0.5) * 2.2, -1, 1); l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    return normalize(np.stack([x * l, x * r], 1).astype(np.float32), -3)


@sfx("phone vibrating buzz", 1.6)
def phonebuzz(dur=1.6, seed=21, **_):
    n = secs(dur); t = t_axis(n); gate = ((t % 0.8) < 0.45).astype(np.float32)
    x = lp(osc("square", 160, n), 900) * gate * (0.6 + 0.4 * np.sin(2 * np.pi * 12 * t))
    return normalize(stereo(x), -8)


@sfx("phone ringtone (two-tone)", 2.0)
def phonering(dur=2.0, seed=22, **_):
    n = secs(dur); t = t_axis(n); gate = ((t % 1.0) < 0.6).astype(np.float32) * ((t % 0.1) < 0.07)
    return normalize(stereo((sine(880, n) + sine(1100, n)) * gate * 0.5), -8)


@sfx("stadium crowd cheer / roar", 4.0)
def cheer(dur=4.0, seed=23, **_):
    n = secs(dur); u = np.linspace(0, 1, n); r = rng(seed)
    x = bp(noise(n, seed, "pink"), 300, 3500) * (0.6 + 0.4 * lp(noise(n, seed + 1), 3))
    for k in range(40):
        f0 = 300 + r.random() * 500; a = secs(r.random() * dur * 0.6); m = min(secs(0.6 + r.random()), n - a)
        if m > 0: x[a:a + m] += sweep_filter(noise(m, seed + k), f0, f0 * 1.6, q=6) * np.sin(np.pi * np.linspace(0, 1, m)) * 0.3
    x *= np.minimum(1, u * 6) * np.minimum(1, (1 - u) * 3)
    return normalize(reverb(stereo(x, 0, 1.0), 2.5, 0.4, seed), -3)


@sfx("applause / slow building clapping crowd", 4.0)
def applause(dur=4.0, seed=24, density=60, **_):
    n = secs(dur); out = np.zeros(n, np.float32); r = rng(seed); u = np.linspace(0, 1, n)
    for _k in range(int(density * dur)):
        a = secs(r.random() * dur); m = min(secs(0.03), n - a)
        if m > 0: out[a:a + m] += bp(noise(m, int(r.integers(1e6))), 800, 5000) * np.exp(-np.arange(m) / (SR * 0.006)) * r.random()
    out *= np.minimum(1, u * 2.5)
    return normalize(reverb(stereo(out, 0, 1.0), 2.0, 0.35, seed), -4)


@sfx("crowd murmur bed (loopable)", 6.0)
def murmur(dur=6.0, seed=25, **_):
    n = secs(dur); x = bp(noise(n, seed, "pink"), 200, 1800) * (0.7 + 0.3 * lp(noise(n, seed + 3), 2) * 4)
    return normalize(stereo(x, 0, 1.0), -10)


@sfx("rain ambience bed (loopable)", 6.0)
def rain(dur=6.0, seed=26, heavy=0.5, **_):
    n = secs(dur); x = hp(lp(noise(n, seed, "pink"), 7000), 300) * (0.5 + heavy * 0.5); r = rng(seed)
    for _k in range(int(dur * 120 * (0.5 + heavy))):
        a = int(r.integers(0, n - 200)); x[a:a + 120] += hp(noise(120, int(r.integers(1e6))), 2500) * np.exp(-np.arange(120) / 25) * r.random() * 0.6
    return normalize(stereo(x, 0, 1.0), -8)


@sfx("thunder crack + long rumble", 5.0)
def thunder(dur=5.0, seed=27, **_):
    n = secs(dur); t = t_axis(n)
    rumble = lp(noise(n, seed, "brown"), 180) * np.exp(-t / 1.8) * (0.6 + 0.4 * lp(noise(n, seed + 1), 4) * 5)
    crack = hp(noise(n, seed + 2), 1500) * np.exp(-t / 0.08) * 0.6
    return normalize(reverb(stereo(rumble * 2 + crack, 0, 0.8), 3.5, 0.4, seed), -1)


@sfx("wind ambience (loopable)", 6.0)
def wind(dur=6.0, seed=28, **_):
    n = secs(dur); x = sweep_filter(noise(n, seed), 250, 900, q=3) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.15 * t_axis(n)))
    return normalize(stereo(x, 0, 1.0), -10)


@sfx("quiet room tone / interior air (loopable)", 6.0)
def roomtone(dur=6.0, seed=29, **_):
    n = secs(dur); return normalize(stereo(lp(noise(n, seed, "brown"), 400) + lp(noise(n, seed + 1, "pink"), 2500) * 0.15, 0, 1.0), -18)


@sfx("night city ambience: distant traffic hum (loopable)", 6.0)
def city(dur=6.0, seed=30, **_):
    n = secs(dur); x = lp(noise(n, seed, "brown"), 250) * 1.5 + bp(noise(n, seed + 1, "pink"), 400, 1500) * 0.2 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.1 * t_axis(n)))
    return normalize(stereo(x, 0, 1.0), -12)


@sfx("electric hum / lab machine / power-up drone", 3.0)
def hum(dur=3.0, seed=31, **_):
    n = secs(dur); x = sum(sine(60 * h, n) * a for h, a in [(1, 0.5), (2, 0.3), (3, 0.2), (5, 0.08)]) * (0.85 + 0.15 * np.sin(2 * np.pi * 3 * t_axis(n)))
    return normalize(fade(stereo(lp(x, 900)), 0.2, 0.3), -8)


@sfx("power-up: rising electric charge (gadget / machine start)", 2.0)
def powerup(dur=2.0, seed=32, **_):
    n = secs(dur); u = np.linspace(0, 1, n); x = osc("saw", 80 * 2 ** (u * 3), n) * 0.3 + sine(160 * 2 ** (u * 3), n) * 0.3
    return normalize(reverb(stereo(sweep_filter(x, 300, 6500, q=0.8, kind='lp', curve=2.0) * u ** 1.2), 1.5, 0.2, seed), -3)


@sfx("glitch / digital stutter", 0.6)
def glitch(dur=0.6, seed=33, **_):
    n = secs(dur); r = rng(seed); x = np.zeros(n, np.float32); a = 0
    while a < n - 600:
        m = int(r.integers(300, 3000)); m = min(m, n - a); x[a:a + m] = (osc("square", float(r.integers(200, 2000)), m) * 0.5 if r.random() < 0.6 else noise(m, a) * 0.5); a += m + int(r.integers(0, 1500))
    return normalize(stereo(x, 0, 0.5), -6)


@sfx("camera flash / shutter + light pop", 0.5)
def flash(dur=0.5, seed=34, **_):
    n = secs(dur); x = hp(noise(n, seed), 2000) * expdec(n, 0.03) + sine(3000, n) * expdec(n, 0.08) * 0.2
    return normalize(reverb(stereo(x), 1.2, 0.3, seed), -6)


@sfx("insect / fly buzzing past (pans left to right)", 1.5)
def buzz(dur=1.5, seed=35, **_):
    n = secs(dur); t = t_axis(n); u = np.linspace(0, 1, n)
    f = 210 + 25 * np.sin(2 * np.pi * 7 * t) + 15 * np.sin(2 * np.pi * 13 * t)
    x = lp(osc("saw", f, n), 2500) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 3 * t))) * np.sin(np.pi * u) ** 0.8
    pan = np.clip(u * 2 - 1, -1, 1); l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    return normalize(np.stack([x * l, x * r], 1).astype(np.float32), -6)


# ---------------------------------------------------------------------------------------------------------------
# Vietnamese street / home / internet-cafe sounds (added 2026-12-04, all synthesized, no downloads).
# Event sounds take dur/seed/pitch like the rest; "_bed" names are loopable ambience beds for shots' "amb".
# ---------------------------------------------------------------------------------------------------------------
def _put(out, snd, at, g=1.0):
    a = secs(at)
    if a >= len(out): return
    m = min(len(snd), len(out) - a)
    out[a:a + m] += snd[:m] * g


def _dep_step(seed, pitch=1.0, hard=1.0):
    n = secs(0.16)
    click = bp(noise(n, seed), 1500, 4200) * expdec(n, 0.008) * 1.0 * hard          # plastic slap on the heel
    t = t_axis(n); flop = sine((90 + 70 * np.exp(-t / 0.03)) * pitch, n) * expdec(n, 0.04) * 0.7   # hollow "bep" of the sole
    return click + flop


def _dep(dur, seed, pace, angry, pitch):
    n = secs(dur); out = np.zeros(n, np.float32); r = rng(seed); at = 0.05; i = 0
    while at < dur - 0.1:
        _put(out, _dep_step(seed + i, pitch * (1.0 if i % 2 == 0 else 0.86), (1.0 + 0.6 * angry) * (0.9 + 0.2 * r.random())), at)
        at += pace * (0.96 + 0.08 * r.random()) * (1 - 0.18 * angry); i += 1
    return normalize(reverb(stereo(out, 0, 0.2), 0.7, 0.1, seed), -4)


@sfx("dep lop cop: plastic/rubber sandals clacking while walking (normal pace)", 3.0)
def dep_lop_cop(dur=3.0, seed=41, pitch=1.0, **_): return _dep(dur, seed, 0.46, 0.0, pitch)


@sfx("dep lop cop, slower tired/hesitant steps", 3.5)
def dep_cham(dur=3.5, seed=42, pitch=1.0, **_): return _dep(dur, seed, 0.72, 0.0, pitch * 0.95)


@sfx("dep lop cop, fast hard angry steps (mother storming over)", 3.0)
def dep_gian(dur=3.0, seed=43, pitch=1.0, **_): return _dep(dur, seed, 0.46, 1.0, pitch * 1.05)


@sfx("motorbike horn (two-tone electric beep, short)", 0.6)
def coi_xe(dur=0.6, seed=44, pitch=1.0, **_):
    n = secs(dur); x = (osc("square", 420 * pitch, n) + osc("square", 520 * pitch, n) * 0.8) * env_adsr(n, 0.01, 0.05, 0.85, 0.06)
    return normalize(stereo(lp(x, 3500), 0, 0.2), -4)


@sfx("motorbike (Cub/Dream, 4-stroke) idling: low putter, loopable", 3.0)
def moto_no(dur=3.0, seed=45, pitch=1.0, **_):
    n = secs(dur); t = t_axis(n); out = np.zeros(n, np.float32); r = rng(seed); period = 1 / (11.0 * pitch)   # ~11 pops/s
    at = 0.0
    while at < dur - 0.05:
        k = secs(0.045); pop = (lp(noise(k, int(r.integers(1e6))), 500) * 1.0 + sine(70 * pitch, k) * 0.9) * expdec(k, 0.012)
        _put(out, pop, at, 0.75 + 0.5 * r.random()); at += period * (0.85 + 0.3 * r.random())
    out += lp(noise(n, seed + 1), 900) * 0.1 + lp(osc("saw", 38 * pitch, n), 300) * 0.15
    out += sine(60, n) * 0.0
    return normalize(stereo(lp(out, 2200), 0, 0.3), -8)


@sfx("motorbike (Cub/Dream) passing by, left to right, with engine rev and Doppler", 3.5)
def moto_qua(dur=3.5, seed=46, pitch=1.0, **_):
    n = secs(dur); u = np.linspace(0, 1, n); prox = np.exp(-((u - 0.5) ** 2) / 0.03)
    f = (62 * pitch) * (1.12 - 0.24 * u + 0.1 * np.sin(np.pi * u))                  # Doppler drop + a little rev
    phase = np.cumsum(f) / SR; saw = (2 * (phase * 2 % 1) - 1)                       # 2 pulses per cycle -> 4-stroke putter
    pulse = (np.sin(2 * np.pi * phase) > 0.2).astype(np.float32)
    eng = lp(saw * 0.25 + pulse * 0.5, 700) + lp(noise(n, seed), 1100) * 0.35
    x = eng * prox
    pan = np.clip((u - 0.5) * 2.4, -1, 1); l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    return normalize(np.stack([x * l, x * r], 1).astype(np.float32), -3)


@sfx("standing fan (quat cay) running: soft whoosh with slow oscillation, loopable", 4.0)
def quat_cay(dur=4.0, seed=47, pitch=1.0, **_):
    n = secs(dur); t = t_axis(n)
    air = bp(noise(n, seed, "pink"), 200, 1100) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.5 * t))            # head turning
    blades = bp(noise(n, seed + 1), 400, 2500) * (0.5 + 0.5 * np.maximum(0, np.sin(2 * np.pi * 14 * pitch * t))) * 0.25
    motor = sine(100, n) * 0.04 + sine(50, n) * 0.05
    return normalize(stereo(air + blades + motor, 0, 0.8), -10)


@sfx("keyboard typing (internet cafe): irregular key clacks in bursts", 3.0)
def ban_phim(dur=3.0, seed=48, pitch=1.0, **_):
    n = secs(dur); out = np.zeros(n, np.float32); r = rng(seed); at = 0.05
    while at < dur - 0.05:
        burst = int(r.integers(3, 9))
        for _k in range(burst):
            k = secs(0.05); f = float(r.uniform(2200, 4500)) * pitch
            tick_ = (bp(noise(k, int(r.integers(1e6))), 1800, 6000) * 1.0 + sine(f, k) * 0.15) * expdec(k, 0.006)
            _put(out, tick_, at, 0.5 + 0.5 * r.random()); at += float(r.uniform(0.06, 0.16))
            if at > dur - 0.05: break
        at += float(r.uniform(0.25, 0.8))
    return normalize(stereo(out, 0, 0.4), -8)


@sfx("mouse clicks (double click / single clicks)", 2.0)
def chuot_click(dur=2.0, seed=49, pitch=1.0, **_):
    n = secs(dur); out = np.zeros(n, np.float32); r = rng(seed); at = 0.1
    while at < dur - 0.2:
        for gap in ([0.0, 0.11] if r.random() < 0.4 else [0.0]):
            k = secs(0.03); c = (bp(noise(k, int(r.integers(1e6))), 2500, 7000) * expdec(k, 0.003) + sine(1800 * pitch, k) * expdec(k, 0.004) * 0.3)
            _put(out, c, at + gap, 0.8)
        at += float(r.uniform(0.5, 1.0))
    return normalize(stereo(out, 0.2), -9)


@sfx("broom sweeping a yard/alley: scratchy swish strokes", 4.0)
def choi_quet(dur=4.0, seed=50, pitch=1.0, **_):
    n = secs(dur); out = np.zeros(n, np.float32); at = 0.1; r = rng(seed)
    while at < dur - 0.4:
        m = secs(float(r.uniform(0.35, 0.55))); u = np.linspace(0, 1, m)
        s = bp(noise(m, int(r.integers(1e6))), 1000 * pitch, 5500 * pitch) * np.sin(np.pi * u) ** 1.3 * (0.6 + 0.4 * lp(noise(m, int(r.integers(1e6))), 80))
        s += hp(noise(m, int(r.integers(1e6))), 3500) * (r.random(m) > 0.97).astype(np.float32) * 0.0
        _put(out, s, at); at += m / SR + float(r.uniform(0.08, 0.25))
    return normalize(stereo(out, 0, 0.5), -9)


@sfx("bowls and chopsticks clinking at a family meal", 3.0)
def bat_dua(dur=3.0, seed=51, pitch=1.0, **_):
    n = secs(dur); out = np.zeros(n, np.float32); r = rng(seed); at = 0.1
    while at < dur - 0.3:
        if r.random() < 0.55:      # porcelain bowl/chopstick clink: short inharmonic ring
            f = float(r.uniform(2300, 3600)) * pitch; k = secs(0.5); t = t_axis(k)
            c = sum(sine(f * ra, k) * a * np.exp(-t / d) for ra, a, d in [(1, 1, 0.09), (2.32, 0.5, 0.05), (3.9, 0.25, 0.03)])
            _put(out, c, at, 0.35 + 0.4 * r.random())
        else:                       # chopsticks tapping on the bowl rim / table: dry wood tick
            k = secs(0.06); w = (bp(noise(k, int(r.integers(1e6))), 1500, 5000) * expdec(k, 0.008) + sine(float(r.uniform(900, 1400)), k) * expdec(k, 0.012) * 0.4)
            _put(out, w, at, 0.5 + 0.4 * r.random())
        at += float(r.uniform(0.15, 0.55))
    return normalize(reverb(stereo(out, 0, 0.5), 0.6, 0.12, seed), -8)


@sfx("roller shutter (cua cuon) being pulled up/down: metallic rattle + rumble", 3.0)
def cua_cuon(dur=3.0, seed=52, pitch=1.0, **_):
    n = secs(dur); t = t_axis(n); u = np.linspace(0, 1, n)
    rattle = bp(noise(n, seed), 600, 4500) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 25 * t))) * 0.8      # slat chatter ~25 Hz
    rumble = lp(noise(n, seed + 1, "brown"), 220) * 1.6 + sine(25, n) * 0.3
    body = (rattle + rumble) * np.minimum(1, u * 12) * np.minimum(1, (1 - u) * 6)
    bang = hp(noise(n, seed + 2), 1200) * expdec(n, 0.06) * 0.5 if False else 0
    k = secs(0.3); end = (_thump(k, 140, 55, 0.08, 0.5, seed) + bp(noise(k, seed), 800, 3500) * expdec(k, 0.04)) * 0.9
    body = body.astype(np.float32); body[-k:] += end[: k]
    return normalize(reverb(stereo(body, 0, 0.5), 1.0, 0.2, seed), -3)


@sfx("50 Hz mains hum (Vietnam grid) + faint CRT whine, loopable", 3.0)
def hum50(dur=3.0, seed=53, **_):
    n = secs(dur); t = t_axis(n)
    x = sum(sine(50 * h, n) * a for h, a in [(1, 0.5), (2, 0.35), (3, 0.2), (5, 0.07)]) * (0.9 + 0.1 * np.sin(2 * np.pi * 0.3 * t))
    x = lp(x, 700) + sine(15700, n) * 0.004
    return normalize(stereo(x), -10)


# ---- ambience beds, one per place (6 s loops; events are random so seams stay unnoticeable)
def _mix_events(n, dur, seed, events):
    out = np.zeros(n, np.float32)
    for snd, g in events: out += snd[:n] if len(snd) >= n else np.pad(snd, (0, n - len(snd)))
    return out


def _mono(x): return x.mean(axis=1) if x.ndim == 2 else x


@sfx("BED internet cafe 2000s: CRT hum 50 Hz + fans + faint game murmur + sparse keys/clicks", 6.0)
def quannet_bed(dur=6.0, seed=60, **_):
    n = secs(dur)
    x = _mono(hum50(dur=dur)) * 0.5 + _mono(quat_cay(dur=dur, seed=seed)) * 0.55
    x += bp(noise(n, seed + 1, "pink"), 300, 1500) * 0.16 * (0.7 + 0.3 * lp(noise(n, seed + 2), 2) * 4)
    x += _mono(ban_phim(dur=dur, seed=seed + 3)) * 0.35 + _mono(chuot_click(dur=dur, seed=seed + 4)) * 0.2
    return normalize(stereo(x, 0, 1.0), -12)


@sfx("BED Hanoi street 2006: traffic hum, motorbikes puttering past, sparse horns", 6.0)
def pho_bed(dur=6.0, seed=61, **_):
    n = secs(dur); r = rng(seed)
    x = lp(noise(n, seed, "brown"), 280) * 1.2 + bp(noise(n, seed + 1, "pink"), 400, 1800) * 0.12
    out = np.zeros((n, 2), np.float32)
    for i, at in enumerate(sorted(r.uniform(0.2, dur - 3.2, 2))): _put(out, moto_qua(dur=3.2, seed=seed + 10 + i, pitch=float(r.uniform(0.9, 1.15))), at, 0.5)
    _put(out, coi_xe(dur=0.35, seed=seed + 20, pitch=float(r.uniform(0.95, 1.1))), float(r.uniform(0.5, dur - 1)), 0.18)
    return normalize(stereo(x, 0, 1.0) * 0.5 + out, -10)


@sfx("BED alley (ngo) morning: faint far traffic, distant bike, a broom somewhere", 6.0)
def ngo_bed(dur=6.0, seed=62, **_):
    n = secs(dur); x = lp(noise(n, seed, "brown"), 220) * 0.9
    out = stereo(x, 0, 1.0) + choi_quet(dur=dur, seed=seed + 1) * 0.18
    _put(out, moto_qua(dur=3.2, seed=seed + 2, pitch=1.0), 1.0, 0.25)
    return normalize(out, -14)


@sfx("BED bedroom: room tone, standing fan, mechanical clock", 6.0)
def phongngu_bed(dur=6.0, seed=63, **_):
    return normalize(roomtone(dur=dur, seed=seed) * 0.6 + quat_cay(dur=dur, seed=seed + 1) * 0.5 + clock(dur=dur, seed=seed + 2, rate=1.0) * 0.1, -16)


@sfx("BED kitchen at midday: low pan sizzle + faint street + bowls", 6.0)
def bep_bed(dur=6.0, seed=64, **_):
    n = secs(dur); r = rng(seed); sz = hp(noise(n, seed), 3000) * 0.08 * (0.7 + 0.3 * lp(noise(n, seed + 1), 6) * 3)
    for _k in range(int(dur * 25)):
        a = int(r.integers(0, n - 150)); sz[a:a + 120] += hp(noise(120, int(r.integers(1e6))), 2500) * np.exp(-np.arange(120) / 20) * r.random() * 0.2
    out = stereo(sz + lp(noise(n, seed + 2, "brown"), 250) * 0.2, 0, 0.8) + bat_dua(dur=dur, seed=seed + 3) * 0.1
    return normalize(out, -14)


@sfx("BED modern work room: low 50 Hz hum, soft keys, quiet air", 6.0)
def phonglamviec_bed(dur=6.0, seed=65, **_):
    return normalize(hum50(dur=dur) * 0.4 + roomtone(dur=dur, seed=seed) * 0.5 + ban_phim(dur=dur, seed=seed + 1) * 0.12, -18)


def make(name, **kw):
    if name not in LIB: raise KeyError(f"unknown sfx '{name}'. Available: {', '.join(LIB)}")
    k = {"dur": LIB[name]["dur"], **{a: b for a, b in kw.items() if b is not None}}
    return as_stereo(LIB[name]["fn"](**k)).astype(np.float32)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--list", action="store_true"); ap.add_argument("--demo"); ap.add_argument("--make"); ap.add_argument("--out", default="sfx.wav"); ap.add_argument("--dur", type=float); ap.add_argument("--seed", type=int)
    a = ap.parse_args()
    if a.list or not (a.demo or a.make):
        for k, v in LIB.items(): print(f"{k:11s} {v['dur']:>4.1f}s  {v['desc']}")
    if a.demo:
        os.makedirs(a.demo, exist_ok=True)
        for k in LIB: write_wav(os.path.join(a.demo, f"{k}.wav"), make(k)); print("wrote", k)
    if a.make:
        write_wav(a.out, make(a.make, dur=a.dur, seed=a.seed)); print("wrote", a.out)
