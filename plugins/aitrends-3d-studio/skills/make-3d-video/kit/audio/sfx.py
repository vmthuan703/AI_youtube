"""audio/sfx.py — procedural sound-effects library (no downloads, no API keys).

  python audio/sfx.py --list                      names + descriptions
  python audio/sfx.py --demo build/sfx_demo       render every effect to WAV for auditioning
  python audio/sfx.py --make whoosh --out w.wav [--dur 0.8] [--seed 3]

Every effect returns stereo float32 at 48 kHz, peak-normalised to about -1 dBFS.
In story/shots.json a cue looks like {"at": 0.25, "name": "whoosh", "gain": -8, "dur": 0.7, "seed": 2}
("at" is seconds from the shot start; "gain" in dB; dur/seed/pitch are optional).
"""
import argparse, os, sys
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8", errors="replace")   # 4.3.0: accented names never crash a cp1252 console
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


# ---------------------------------------------------------------------------------------------------------------
# Vietnamese countryside: village, pond, night, ghost (added 2026-12-06 for me-doa-1, all synthesized, no downloads).
# Beds are longer than 6 s where a 6 s loop would repeat audibly (mix.py uses the registered dur for "amb").
# ---------------------------------------------------------------------------------------------------------------
def _loopify(x, n, xf):
    """x has n + xf samples: blend the tail into the head so x[:n] loops without a seam."""
    out = x[:n].copy(); k = min(xf, n // 2); w = np.sin(np.linspace(0, np.pi / 2, k)) ** 2
    if out.ndim == 2: w = w[:, None]
    out[:k] = out[:k] * w + x[n:n + k] * (1 - w)
    return out


def _slow_env(n, seed, k=4, depth=0.6, period=None):
    """slow random swell 1-depth..1, periodic over `period` seconds (loops) when given."""
    t = t_axis(n); r = rng(seed); P = period or n / SR
    acc = sum(r.uniform(0.3, 1) * np.cos(2 * np.pi * h * t / P + r.uniform(0, 6.28)) for h in range(1, k + 1))
    acc = (acc - acc.min()) / (acc.max() - acc.min() + 1e-9)
    return ((1 - depth) + depth * acc).astype(np.float32)


def _bloop(f0, tau, seed=0, rise=0.8):
    """one water bubble: resonant sine whose pitch rises as it surfaces."""
    k = secs(tau * 5); t = t_axis(k)
    return (sine(f0 * (1 + rise * (1 - np.exp(-t / (tau * 1.5)))), k) * np.exp(-t / tau) * np.minimum(1, t / 0.002)).astype(np.float32)


@sfx("BED ve sau: summer-noon cicada chorus swelling and fading + faint leaves (loopable 12 s)", 12.0)
def ve_sau(dur=12.0, seed=70, **_):
    n = secs(dur); xf = secs(1.0); m = n + xf; t = t_axis(m); out = np.zeros(m, np.float32)
    for i, (fc, rate, g) in enumerate([(5200, 170, 1.0), (6600, 210, 0.7), (4300, 140, 0.8), (7400, 260, 0.45)]):
        car = bp(noise(m, seed + i), fc * 0.86, fc * 1.14) + sine(fc, m) * 0.25
        pulse = (0.25 + 0.75 * (np.sin(2 * np.pi * rate * t) > 0.1)).astype(np.float32)
        out += car * pulse * _slow_env(m, seed + 10 + i, 3, 0.85, period=dur) * g
    out = lp(out, 9000) + bp(noise(m, seed + 20, "pink"), 300, 2000) * 0.08 * _slow_env(m, seed + 21, 2, 0.7)
    return normalize(_loopify(stereo(out, 0, 1.0), n, xf), -6)


def _rooster(seed=71, pitch=1.0):
    """ò ó o o: four voiced syllables, rising then a long trembling fall."""
    segs = [(0.16, 430, 640), (0.04, 0, 0), (0.24, 600, 760), (0.05, 0, 0), (0.30, 780, 800), (0.62, 790, 520)]
    f = np.concatenate([np.full(secs(d), np.nan) if a == 0 else np.linspace(a, b, secs(d)) for d, a, b in segs]) * pitch
    n = len(f); voiced = ~np.isnan(f); f = np.where(voiced, f, np.interp(np.arange(n), np.flatnonzero(voiced), f[voiced]))
    t = t_axis(n); f = f * (1 + 0.012 * np.sin(2 * np.pi * 9 * t) * (t > 0.6))
    src = osc("saw", f, n) * (0.8 + 0.4 * lp(noise(n, seed), 60) * 6)            # raspy throat
    amp = lp(voiced.astype(np.float32), 40)
    x = (bp(src, 700, 1500) * 1.0 + bp(src, 1900, 3400) * 0.6 + bp(noise(n, seed + 1), 1500, 4000) * 0.12) * amp
    return x.astype(np.float32)


def _cluck(seed=72, pitch=1.0, tac=True):
    """cuc cuc cuc tac: three short clucks and a longer higher 'tac'."""
    out = np.zeros(secs(1.0), np.float32); r = rng(seed); at = 0.0
    for i in range(3 if tac else int(r.integers(2, 5))):
        k = secs(0.06); f = 330 * pitch * (1 + 0.1 * r.random()); s = osc("saw", f, k) * np.sin(np.pi * np.linspace(0, 1, k)) ** 0.5
        _put(out, bp(s, 600, 2600), at, 0.7); at += 0.11 + 0.04 * r.random()
    if tac:
        k = secs(0.24); u = np.linspace(0, 1, k); s = osc("saw", 620 * pitch * (1 - 0.15 * u), k) * np.sin(np.pi * u ** 0.6)
        _put(out, bp(s, 700, 3000) + bp(noise(k, seed), 1500, 4000) * 0.15 * np.sin(np.pi * u), at + 0.05, 1.0)
    return out


@sfx("rooster crowing (ga trong gay: o o o o), close", 2.0)
def ga_trong(dur=2.0, seed=71, pitch=1.0, **_):
    out = np.zeros(secs(dur), np.float32); _put(out, _rooster(seed, pitch), 0.05)
    return normalize(reverb(stereo(out, 0.1, 0.3), 1.6, 0.25, seed), -3)


@sfx("hen clucking (ga cuc tac)", 1.0)
def ga_cuc_tac(dur=1.0, seed=72, pitch=1.0, **_):
    out = np.zeros(secs(dur), np.float32); _put(out, _cluck(seed, pitch), 0.02)
    return normalize(reverb(stereo(out, -0.2, 0.2), 0.9, 0.15, seed), -4)


@sfx("BED ga gay: village morning/afternoon, distant rooster crow, hens, small birds, soft air (loopable 20 s)", 20.0)
def ga_gay(dur=20.0, seed=73, **_):
    n = secs(dur); xf = secs(1.0); m = n + xf; r = rng(seed)
    x = lp(noise(m, seed, "pink"), 900) * 0.05 + lp(noise(m, seed + 1, "brown"), 200) * 0.25
    far = np.zeros(m, np.float32)
    _put(far, _rooster(seed + 2, 1.0), 2.5, 0.55); _put(far, _rooster(seed + 3, 0.88), 12.5, 0.3)
    for i, at in enumerate([6.0, 9.2, 16.5]): _put(far, _cluck(seed + 5 + i, 1.0 + 0.1 * i, tac=(i != 1)), at, 0.25)
    for _k in range(26):                                                                # small birds (chim se) chirps
        k = secs(0.07); u = np.linspace(0, 1, k); fb = float(r.uniform(3200, 4800))
        _put(far, sine(fb * (1 + 0.35 * np.sin(np.pi * u)), k) * np.sin(np.pi * u) * 0.12, float(r.uniform(0, dur)))
    far = lp(far, 5000)
    out = reverb(stereo(far, 0.2, 0.6), 2.2, 0.4, seed) + stereo(x, 0, 1.0)
    return normalize(_loopify(out, n, xf), -7)


def _croak(f0, k, seed):
    t = t_axis(k); u = np.linspace(0, 1, k)
    s = osc("saw", f0 * (1 + 0.12 * u), k) * (0.6 + 0.4 * (np.sin(2 * np.pi * 38 * t) > 0)) * np.sin(np.pi * u) ** 0.7
    return lp(bp(s, 150, 1400), 1200) + bp(noise(k, seed), 300, 1200) * 0.15 * np.sin(np.pi * u)


@sfx("BED night: frogs croaking (ech nhai op op) + crickets (de) + faint night air (loopable 12 s)", 12.0)
def night(dur=12.0, seed=74, **_):
    n = secs(dur); xf = secs(1.0); m = n + xf; r = rng(seed); t = t_axis(m)
    out = np.zeros((m, 2), np.float32)
    for j, (fc, rate, per) in enumerate([(4600, 32, 0.55), (5300, 40, 0.83), (3900, 28, 1.3)]):   # crickets
        gate = ((t % per) < per * 0.45).astype(np.float32) * (np.sin(2 * np.pi * rate * t) > 0.2)
        c = sine(fc, m) * lp(gate, 300) * (0.25 if j < 2 else 0.15)
        out += stereo(c, [-0.6, 0.5, 0.0][j], 0.2)
    for _k in range(int(dur * 2.4)):                                                    # frog chorus
        at = float(r.uniform(0, dur)); f0 = float(r.uniform(110, 210)); g = float(r.uniform(0.15, 0.6)); pan = float(r.uniform(-0.8, 0.8))
        reps = int(r.integers(1, 4))
        for q in range(reps): _put(out, stereo(_croak(f0, secs(0.12), int(r.integers(1e6))), pan), at + q * 0.2, g)
    for _k in range(int(dur * 0.5)):                                                    # nhai: small frog trills
        at = float(r.uniform(0, dur)); k = secs(0.5); tt = t_axis(k)
        tr = sine(float(r.uniform(900, 1300)), k) * (np.sin(2 * np.pi * 22 * tt) > 0.3) * np.sin(np.pi * np.linspace(0, 1, k))
        _put(out, stereo(lp(tr, 2500), float(r.uniform(-0.7, 0.7))), at, 0.12)
    out = reverb(out, 1.8, 0.3, seed) + stereo(lp(noise(m, seed + 1, "brown"), 180) * 0.3, 0, 1.0)
    return normalize(_loopify(out, n, xf), -6)


@sfx("BED pond_under: muffled underwater, low rumble, pressure, slow bubbles (loopable 8 s)", 8.0)
def pond_under(dur=8.0, seed=75, **_):
    n = secs(dur); xf = secs(1.0); m = n + xf; r = rng(seed); t = t_axis(m)
    x = lp(noise(m, seed, "brown"), 120) * 1.2 + lp(noise(m, seed + 1, "pink"), 380) * 0.25 * _slow_env(m, seed + 2, 3, 0.8, period=dur)
    x += sine(36, m) * 0.18 * (0.7 + 0.3 * np.sin(2 * np.pi * t / dur * 2))
    for _k in range(int(dur * 2.2)):
        at = float(r.uniform(0, dur)); _put(x, lp(_bloop(float(r.uniform(180, 700)), float(r.uniform(0.02, 0.06))), 1400), at, float(r.uniform(0.05, 0.25)))
    return normalize(_loopify(reverb(stereo(lp(x, 900), 0, 0.8), 2.5, 0.35, seed), n, xf), -6)


@sfx("tom: stone/small body plops into the pond, splash + droplets", 1.2)
def tom(dur=1.2, seed=76, pitch=1.0, **_):
    n = secs(dur); out = np.zeros(n, np.float32); r = rng(seed)
    _put(out, _bloop(260 * pitch, 0.07, rise=1.6), 0.0, 1.0)
    k = secs(0.5); out[:k] += bp(noise(k, seed), 500, 6000) * np.exp(-t_axis(k) / 0.09) * np.minimum(1, t_axis(k) / 0.004) * 0.7
    out += _thump(n, 140 * pitch, 60, 0.05, 0.0, seed) * 0.4
    for _k in range(9): _put(out, _bloop(float(r.uniform(1300, 3000)), float(r.uniform(0.006, 0.015)), rise=0.5), float(r.uniform(0.08, 0.7)), float(r.uniform(0.15, 0.4)))
    return normalize(reverb(stereo(out, 0, 0.3), 1.2, 0.2, seed), -2)


@sfx("tom_to: a whole body falls into the pond (oach!), big splash, slosh and droplets", 2.2)
def tom_to(dur=2.2, seed=77, pitch=1.0, **_):
    n = secs(dur); out = np.zeros(n, np.float32); r = rng(seed); t = t_axis(n)
    out += _thump(n, 110 * pitch, 45, 0.12, 0.0, seed) * 0.8
    out += bp(noise(n, seed), 300, 5000) * (np.exp(-t / 0.3) * np.minimum(1, t / 0.008)) * 0.9
    out += lp(noise(n, seed + 1), 700) * np.exp(-((t - 0.5) / 0.35) ** 2) * 0.4                   # slosh back
    for _k in range(22): _put(out, _bloop(float(r.uniform(900, 3200)), float(r.uniform(0.006, 0.02)), rise=0.5), float(r.uniform(0.1, 1.6)), float(r.uniform(0.1, 0.35)))
    for _k in range(6): _put(out, _bloop(float(r.uniform(200, 450)), float(r.uniform(0.03, 0.06))), float(r.uniform(0.0, 0.4)), 0.4)
    return normalize(reverb(stereo(out, 0, 0.5), 1.5, 0.25, seed), -1)


@sfx("nuoc oc: underwater gurgle/glug, water rushing into mouth, muffled bubbles", 1.6)
def nuoc_oc(dur=1.6, seed=78, pitch=1.0, **_):
    n = secs(dur); out = np.zeros(n, np.float32); r = rng(seed); u = np.linspace(0, 1, n)
    at = 0.02
    while at < dur - 0.15:
        _put(out, _bloop(float(r.uniform(150, 520)) * pitch, float(r.uniform(0.02, 0.05)), rise=1.0), at, float(r.uniform(0.4, 1.0))); at += float(r.uniform(0.03, 0.12))
    out += lp(noise(n, seed, "brown"), 160) * 0.8 * np.sin(np.pi * u)
    return normalize(reverb(stereo(lp(out, 1500), 0, 0.4), 1.2, 0.3, seed), -2)


@sfx("quat nan: palm-leaf hand fan swishing back and forth (slow, loopable-ish)", 4.0)
def quat_nan(dur=4.0, seed=79, pitch=1.0, period=0.85, **_):
    n = secs(dur); out = np.zeros(n, np.float32); r = rng(seed); at = 0.05; i = 0
    while at < dur - 0.3:
        k = secs(period * 0.55); u = np.linspace(0, 1, k); lo, hi = (280, 1500) if i % 2 == 0 else (220, 1200)
        s = bp(noise(k, seed + i, "pink"), lo * pitch, hi * pitch) * np.sin(np.pi * u) ** 2
        s += bp(noise(k, seed + 50 + i), 2000, 5000) * np.sin(np.pi * u) ** 3 * 0.08          # dry leaf rustle
        _put(out, s, at, 0.8 + 0.2 * r.random()); at += period * (0.95 + 0.1 * r.random()); i += 1
    return normalize(stereo(out, 0, 0.4), -6)


@sfx("roi vut: rattan cane whip, fast 'vut' swish then a sharp crack", 0.6)
def roi_vut(dur=0.6, seed=80, pitch=1.0, **_):
    n = secs(dur); out = np.zeros(n, np.float32); k = secs(0.16); u = np.linspace(0, 1, k)
    sw = sweep_filter(noise(k, seed), 1200 * pitch, 7500 * pitch, q=2.2, curve=0.7) * u ** 1.5
    sw += sine(1900 * pitch * (1 - 0.45 * u), k) * u ** 2 * 0.15
    _put(out, sw, 0.0)
    c = secs(0.25); tc = t_axis(c)
    crack = bp(noise(c, seed + 1), 1800, 9000) * np.exp(-tc / 0.004) * 1.2 + bp(noise(c, seed + 2), 600, 3000) * np.exp(-tc / 0.02) * 0.4 + _thump(c, 200, 90, 0.03, 0.0, seed) * 0.3
    _put(out, crack, 0.16)
    return normalize(reverb(stereo(out, 0, 0.3), 0.8, 0.15, seed), -1)


@sfx("drone ma: creepy low ghost drone, beating tritone + breathy whisper texture (fades in/out)", 6.0)
def drone_ma(dur=6.0, seed=81, pitch=1.0, **_):
    n = secs(dur); t = t_axis(n); r = rng(seed)
    wob = 1 + 0.009 * np.sin(2 * np.pi * 0.13 * t) + 0.004 * np.sin(2 * np.pi * 0.31 * t)
    f = 55 * pitch * wob
    x = sine(f, n) + sine(f * 1.007, n) * 0.8 + sine(f * 1.414, n) * 0.35 + lp(osc("saw", f * 0.5, n), 180) * 0.35
    x += sine(f * 8.98, n) * 0.025 * _slow_env(n, seed + 1, 3, 1.0)                     # thin dissonant whistle
    wh = bp(noise(n, seed + 2, "pink"), 900, 2400) * 0.5 + bp(noise(n, seed + 3), 3500, 7000) * 0.25
    wh *= _slow_env(n, seed + 4, 6, 1.0) ** 2 * 0.6                                     # whisper comes and goes
    for _k in range(4):                                                                  # 'hhhaaa' breaths
        a = float(r.uniform(0.5, dur - 1.5)); k = secs(1.0); u = np.linspace(0, 1, k)
        _put(wh, bp(noise(k, int(r.integers(1e6))), 700, 2600) * np.sin(np.pi * u) ** 2 * 0.5, a)
    out = stereo(x * 0.5, 0, 0.6) + stereo(wh, float(r.uniform(-0.5, 0.5)), 1.0)
    return normalize(fade(reverb(out, 3.5, 0.45, seed), min(1.2, dur * 0.25), min(1.5, dur * 0.3)), -2)


@sfx("ech nhay: frog croak 'op' then a little plop into the water", 0.8)
def ech_nhay(dur=0.8, seed=82, pitch=1.0, **_):
    out = np.zeros(secs(dur), np.float32); _put(out, _croak(150 * pitch, secs(0.13), seed), 0.0, 1.0); _put(out, _croak(165 * pitch, secs(0.11), seed + 1), 0.17, 0.8)
    _put(out, _bloop(420, 0.04, rise=1.4) * 0.6, 0.42); _put(out, bp(noise(secs(0.2), seed), 800, 5000) * expdec(secs(0.2), 0.04) * 0.3, 0.42)
    return normalize(reverb(stereo(out, 0.2, 0.2), 1.0, 0.2, seed), -3)


@sfx("giuong ket: old wooden bed creaks ('ket')", 0.8)
def giuong_ket(dur=0.8, seed=83, pitch=1.0, **_):
    n = secs(dur); u = np.linspace(0, 1, n); rate = (55 + 90 * np.sin(np.pi * u)) * pitch
    ph = np.cumsum(rate) / SR; imp = np.zeros(n, np.float32); idx = np.flatnonzero(np.diff(np.floor(ph)) > 0)
    imp[idx] = (0.6 + 0.4 * rng(seed).random(len(idx))).astype(np.float32)
    k = secs(0.02); tk = t_axis(k); ker = (sine(620 * pitch, k) + sine(1450 * pitch, k) * 0.6 + sine(2300 * pitch, k) * 0.3) * np.exp(-tk / 0.004)
    x = np.convolve(imp, ker)[:n] * np.sin(np.pi * u) ** 0.6
    return normalize(reverb(stereo(x.astype(np.float32), 0, 0.2), 0.8, 0.15, seed), -3)


@sfx("go cua: three wooden knocks on the window bars (coc. coc. coc.)", 1.6)
def go_cua(dur=1.6, seed=84, pitch=1.0, gap=0.42, **_):
    out = np.zeros(secs(dur), np.float32)
    for i in range(3):
        k = secs(0.25); tk = t_axis(k)
        s = _thump(k, 190 * pitch, 110 * pitch, 0.04, 0.0, seed) * 0.6 + bp(noise(k, seed + i), 500, 2500) * np.exp(-tk / 0.012) + sine(240 * pitch, k) * np.exp(-tk / 0.05) * 0.4
        _put(out, s, 0.02 + i * gap, 1.0 - 0.08 * i)
    return normalize(reverb(stereo(out, 0, 0.2), 1.0, 0.2, seed), -2)


@sfx("ngay: comic snore, rattling inhale then a slow breath out", 2.2)
def ngay(dur=2.2, seed=85, pitch=1.0, **_):
    n = secs(dur); out = np.zeros(n, np.float32)
    k = secs(1.0); u = np.linspace(0, 1, k); t = t_axis(k)
    flutter = (np.sin(2 * np.pi * 27 * pitch * t * (1 + 0.15 * u)) > 0.0).astype(np.float32)
    inh = (bp(noise(k, seed, "pink"), 150, 900) * (0.3 + 0.7 * lp(flutter, 120)) + lp(osc("saw", 85 * pitch, k), 500) * 0.3 * flutter) * np.sin(np.pi * u ** 0.7) ** 1.5
    _put(out, inh, 0.05)
    k2 = secs(0.9); u2 = np.linspace(0, 1, k2); _put(out, bp(noise(k2, seed + 1), 400, 2500) * np.sin(np.pi * u2) ** 2 * 0.3, 1.15)
    return normalize(stereo(out, 0, 0.2), -3)


@sfx("ca giay: fish flopping on the bank (wet slaps, giay danh dach)", 1.6)
def ca_giay(dur=1.6, seed=86, pitch=1.0, **_):
    n = secs(dur); out = np.zeros(n, np.float32); r = rng(seed); at = 0.03
    while at < dur - 0.15:
        k = secs(0.12); tk = t_axis(k)
        s = bp(noise(k, int(r.integers(1e6))), 700, 5000) * np.exp(-tk / 0.01) + _thump(k, 170 * pitch, 90, 0.025, 0.0, seed) * 0.5
        _put(out, s, at, float(r.uniform(0.5, 1.0))); at += float(r.uniform(0.09, 0.22))
    return normalize(reverb(stereo(out, 0, 0.3), 0.7, 0.12, seed), -3)


@sfx("day dut: fishing line pulled taut then snapping ('pung'), recoil swish", 0.9)
def day_dut(dur=0.9, seed=87, pitch=1.0, **_):
    n = secs(dur); out = np.zeros(n, np.float32); k = secs(0.25); u = np.linspace(0, 1, k)
    _put(out, sine(700 * pitch * (1 + 0.4 * u), k) * u ** 2 * 0.25, 0.0)                         # strain
    c = secs(0.6); tc = t_axis(c)
    snap = hp(noise(c, seed), 2000) * np.exp(-tc / 0.003) + sine(900 * pitch * np.exp(-tc / 0.12) + 250, c) * np.exp(-tc / 0.15) * 0.5
    _put(out, snap, 0.25); _put(out, swish(dur=0.2, seed=seed)[:, 0] * 0.3, 0.3)
    return normalize(reverb(stereo(out, 0, 0.3), 1.0, 0.2, seed), -2)


@sfx("boing: comic spring wobble (cartoon bounce / double take)", 0.8)
def boing(dur=0.8, seed=88, pitch=1.0, **_):
    n = secs(dur); t = t_axis(n); f = 170 * pitch * (1 + 0.6 * (1 - np.exp(-t / 0.05))) * (1 + 0.12 * np.sin(2 * np.pi * 16 * t) * np.exp(-t / 0.3))
    x = (sine(f, n) + osc("tri", f * 2, n) * 0.2) * np.exp(-t / 0.28) * np.minimum(1, t / 0.003)
    return normalize(stereo(x), -4)


@sfx("scream: loud short jump-scare scream sting (distorted rising shriek + noise burst; place AT the cut, gain -2..-6)", 1.3)
def scream(dur=1.3, seed=90, pitch=1.0, **_):
    n = secs(dur); t = t_axis(n); r = rng(seed)
    f = (520 + 700 * np.clip(t / 0.35, 0, 1) ** 0.6 + 120 * np.sin(2 * np.pi * 7.5 * t) + 60 * (noise(n, seed) * 0.5)) * pitch   # rising shriek, wobble, rasp
    ph = 2 * np.pi * np.cumsum(f) / SR
    src = np.sin(ph) + 0.6 * np.sin(2 * ph) + 0.45 * np.sin(3 * ph) + 0.3 * np.sin(5 * ph)
    voc = bp(src, 700, 1300) * 1.0 + bp(src, 2300, 3300) * 0.8 + bp(src, 3300, 5500) * 0.4    # formant-like bands
    voc = np.tanh(voc * 3.0)                                                                  # scream-like distortion
    body = voc * env_adsr(n, 0.004, 0.08, 0.75, 0.35) * np.exp(-np.clip(t - 0.6, 0, None) / 0.35)
    burst = hp(noise(n, seed + 1), 1500) * expdec(n, 0.09) * 0.8 + _thump(n, 90, 38, 0.3, 0.8, seed) * 0.7
    out = stereo(body + burst * 0.6, 0, 0.5)
    return normalize(fade(reverb(out, 1.6, 0.22, seed), 0.0, 0.25), -1)


# ------------------------------------------------------------------ 4.9 Vietnamese village sounds (proposal P6, approved 2026-12-12)
# Quiet, close, everyday: rain on a tile / tin roof and on leaves, drips, cloth, a hand on hair, wooden doors, the hammock, the pot lid,
# a straw stove, an exercise book, the bicycle bell, the house gecko, a far dog, a mosquito, wind chimes, the temple wooden fish.
# None of them has traffic in it: village scenes never get horns or motorbikes (tools/plan_shots.py refuses them).
def _drops(n, rate, seed, f_lo, f_hi, tau=0.006, vel=(0.2, 1.0)):
    r = rng(seed); out = np.zeros(n, np.float32); k = secs(0.05); tk = t_axis(k)
    for at in np.sort(r.uniform(0, n / SR, int(rate * n / SR))):
        f = float(r.uniform(f_lo, f_hi)); s = (sine(f * np.exp(-tk / 0.03), k) * 0.6 + bp(noise(k, int(r.integers(1e6))), f * 0.7, min(f * 2.2, 18000)) * 0.6) * np.exp(-tk / tau)
        _put(out, s, float(at), float(r.uniform(*vel)))
    return out


@sfx("mua mai ngoi: rain on a clay tile roof heard from inside (dense soft patter + gutter trickle; bed)", 8.0)
def mua_mai_ngoi(dur=8.0, seed=100, heavy=0.5, **_):
    n = secs(dur); bed = lp(bp(noise(n, seed, "pink"), 300, 5000), 3500) * 0.5 * (0.6 + heavy)
    x = bed + _drops(n, 140 + 260 * heavy, seed + 1, 900, 2600, 0.008, (0.1, 0.5)) * 0.6 + lp(bp(noise(n, seed + 2, "brown"), 120, 700), 500) * 0.25 * _slow_env(n, seed, 3, 0.5)
    return normalize(reverb(stereo(x, 0, 0.7, seed), 0.9, 0.18, seed), -4)


@sfx("mua la: rain on banana / bamboo leaves outside (big slow taps on leaves + hiss; bed)", 8.0)
def mua_la(dur=8.0, seed=101, heavy=0.5, **_):
    n = secs(dur); hiss = hp(noise(n, seed, "pink"), 1500) * 0.25 * (0.5 + heavy)
    x = hiss + _drops(n, 25 + 50 * heavy, seed + 1, 350, 900, 0.02, (0.3, 1.0)) * 0.8 + _drops(n, 200, seed + 2, 2500, 6000, 0.003, (0.05, 0.25))
    return normalize(reverb(stereo(x, 0, 0.8, seed), 1.4, 0.25, seed), -4)


@sfx("mua mai ton: rain drumming on a tin roof (bright metallic rattle; bed, use for the pump house / quán nước)", 8.0)
def mua_mai_ton(dur=8.0, seed=102, heavy=0.6, **_):
    n = secs(dur); r = rng(seed); out = np.zeros(n, np.float32); k = secs(0.08); tk = t_axis(k)
    for at in np.sort(r.uniform(0, dur, int((300 + 500 * heavy) * dur))):
        f = float(r.uniform(1800, 4200)); s = (sine(f, k) + sine(f * 1.51, k) * 0.5 + sine(f * 2.3, k) * 0.3) * np.exp(-tk / 0.02); _put(out, s, float(at), float(r.uniform(0.05, 0.4)))
    x = out + bp(noise(n, seed + 3), 800, 6000) * 0.15
    return normalize(reverb(stereo(x, 0, 0.7, seed), 0.8, 0.15, seed), -4)


@sfx("giot nuoc: water dripping from the eaves into a puddle / basin (tóc... tóc..., slow)", 4.0)
def giot_nuoc(dur=4.0, seed=103, pitch=1.0, rate=1.6, **_):
    n = secs(dur); r = rng(seed); out = np.zeros(n, np.float32); at = 0.1
    while at < dur - 0.2:
        k = secs(0.25); tk = t_axis(k); f = float(r.uniform(900, 1500)) * pitch
        s = sine(f * (1 + 0.8 * np.exp(-tk / 0.01)), k) * np.exp(-tk / 0.04) + bp(noise(k, int(r.integers(1e6))), 2000, 6000) * np.exp(-tk / 0.003) * 0.3
        _put(out, s, at, float(r.uniform(0.6, 1.0))); at += float(r.uniform(0.6, 1.4)) / rate
    return normalize(reverb(stereo(out, 0, 0.3), 1.2, 0.3, seed), -3)


@sfx("vai sot soat: clothes rustle as someone moves (short soft brush of cotton)", 0.7)
def vai_sot_soat(dur=0.7, seed=104, pitch=1.0, **_):
    n = secs(dur); u = np.linspace(0, 1, n); x = bp(noise(n, seed, "pink"), 600 * pitch, 5000) * np.sin(np.pi * u) ** 1.5 * (0.7 + 0.3 * np.sin(2 * np.pi * 9 * u))
    return normalize(stereo(x, 0, 0.3), -6)


@sfx("vuot toc: a hand stroking hair, slow and gentle (soft long brush, 2 strokes)", 1.6)
def vuot_toc(dur=1.6, seed=105, strokes=2, **_):
    n = secs(dur); out = np.zeros(n, np.float32); L = dur / max(1, strokes)
    for i in range(strokes):
        k = secs(L * 0.85); u = np.linspace(0, 1, k); _put(out, hp(bp(noise(k, seed + i, "pink"), 1200, 9000), 900) * np.sin(np.pi * u) ** 2.5, i * L + 0.05, 1.0 - 0.15 * i)
    return normalize(stereo(out, 0, 0.2), -8)


@sfx("xoa dau: patting / rubbing a child's head (two soft pats then a short rub)", 1.2)
def xoa_dau(dur=1.2, seed=106, **_):
    out = np.zeros(secs(dur), np.float32)
    for i in range(2): k = secs(0.12); _put(out, lp(noise(k, seed + i, "pink"), 900) * expdec(k, 0.02) + _thump(k, 160, 90, 0.03, 0.0, seed) * 0.3, 0.05 + 0.22 * i)
    k = secs(0.6); u = np.linspace(0, 1, k); _put(out, bp(noise(k, seed + 5, "pink"), 900, 6000) * np.sin(np.pi * u) * (0.6 + 0.4 * np.sin(2 * np.pi * 6 * u)) * 0.6, 0.5)
    return normalize(stereo(out, 0, 0.2), -6)


@sfx("cua go ket: an old wooden door creaking open slowly (két... két)", 2.0)
def cua_go_ket(dur=2.0, seed=107, pitch=1.0, **_):
    n = secs(dur); u = np.linspace(0, 1, n); rate = (30 + 70 * np.sin(np.pi * u) + 25 * np.sin(2 * np.pi * 1.3 * u)) * pitch
    ph = np.cumsum(rate) / SR; imp = np.zeros(n, np.float32); idx = np.flatnonzero(np.diff(np.floor(ph)) > 0); imp[idx] = (0.5 + 0.5 * rng(seed).random(len(idx))).astype(np.float32)
    k = secs(0.03); tk = t_axis(k); ker = (sine(380 * pitch, k) + sine(910 * pitch, k) * 0.6 + sine(1650 * pitch, k) * 0.3) * np.exp(-tk / 0.006)
    x = np.convolve(imp, ker)[:n] * np.sin(np.pi * u) ** 0.5
    return normalize(reverb(stereo(x.astype(np.float32), 0, 0.2), 1.3, 0.25, seed), -3)


@sfx("vong ket: a hammock swinging, rope creak at each end of the swing (kẽo kẹt, loops)", 6.0)
def vong_ket(dur=6.0, seed=108, period=2.4, **_):
    out = np.zeros(secs(dur), np.float32); at = 0.1; i = 0
    while at < dur - 0.6: _put(out, giuong_ket(dur=0.55, seed=seed + i, pitch=0.75 + 0.1 * (i % 2))[:, 0] * 0.8, at); at += period / 2; i += 1
    return normalize(reverb(stereo(out, 0, 0.3), 1.0, 0.2, seed), -4)


@sfx("vung noi: pot lid lifted and put back on an aluminium pot (clink + rattle)", 1.2)
def vung_noi(dur=1.2, seed=109, pitch=1.0, **_):
    out = np.zeros(secs(dur), np.float32); k = secs(0.5); tk = t_axis(k)
    ring = lambda f: (sine(f, k) + sine(f * 2.76, k) * 0.5 + sine(f * 5.4, k) * 0.25) * np.exp(-tk / 0.12)
    _put(out, ring(1150 * pitch), 0.02, 0.6)
    for i, g in enumerate([1.0, 0.5, 0.3]): _put(out, ring(980 * pitch) + hp(noise(k, seed + i), 3000) * np.exp(-tk / 0.004), 0.55 + 0.06 * i, g)
    return normalize(reverb(stereo(out, 0, 0.3), 0.8, 0.2, seed), -3)


@sfx("bep rom: straw fire in a village kitchen stove (crackle + soft roar; bed)", 6.0)
def bep_rom(dur=6.0, seed=110, **_):
    n = secs(dur); r = rng(seed); out = np.zeros(n, np.float32)
    for at in r.uniform(0, dur, int(18 * dur)):
        k = secs(0.02); _put(out, hp(noise(k, int(r.integers(1e6))), 1500) * expdec(k, 0.002), float(at), float(r.uniform(0.2, 1.0)))
    x = lp(out, 6000) * 0.35 + lp(noise(n, seed + 1, "brown"), 400) * 0.8 * _slow_env(n, seed, 4, 0.5)
    return normalize(stereo(x, 0, 0.5, seed), -5)


@sfx("lat vo: turning a page of a school exercise book (quick paper flip)", 0.6)
def lat_vo(dur=0.6, seed=111, **_):
    n = secs(dur); u = np.linspace(0, 1, n); x = bp(noise(n, seed), 1500, 9000) * np.exp(-((u - 0.35) / 0.15) ** 2) + hp(noise(n, seed + 1), 4000) * np.exp(-((u - 0.62) / 0.03) ** 2) * 0.6
    return normalize(stereo(x, 0, 0.3), -6)


@sfx("chuong xe dap: old bicycle bell, two rings (kính coong)", 1.5)
def chuong_xe_dap(dur=1.5, seed=112, pitch=1.0, rings=2, **_):
    out = np.zeros(secs(dur), np.float32); k = secs(0.9); tk = t_axis(k)
    for i in range(rings):
        f = 2350 * pitch; s = (sine(f, k) + sine(f * 1.47, k) * 0.7 + sine(f * 2.09, k) * 0.4) * np.exp(-tk / 0.25) * (1 + 0.3 * np.sin(2 * np.pi * 22 * tk))
        _put(out, s + hp(noise(k, seed + i), 5000) * np.exp(-tk / 0.003) * 0.5, 0.02 + i * 0.22, 1.0 - 0.2 * i)
    return normalize(reverb(stereo(out, 0, 0.2), 1.2, 0.2, seed), -3)


@sfx("thach sung: house gecko call on the wall at night (chặc chặc chặc, 5-7 clicks)", 1.6)
def thach_sung(dur=1.6, seed=113, pitch=1.0, **_):
    out = np.zeros(secs(dur), np.float32); r = rng(seed); k = secs(0.04); tk = t_axis(k)
    for i in range(int(r.integers(5, 8))):
        s = (bp(noise(k, seed + i), 2500 * pitch, 6000 * pitch) + sine(3200 * pitch, k) * 0.4) * np.exp(-tk / 0.006); _put(out, s, 0.05 + i * 0.13, 1.0 - 0.07 * i)
    return normalize(reverb(stereo(out, 0.2, 0.1), 1.5, 0.3, seed), -6)


@sfx("cho sua xa: a dog barking far across the village at night (2-4 barks, distant, echo)", 3.0)
def cho_sua_xa(dur=3.0, seed=114, pitch=1.0, **_):
    out = np.zeros(secs(dur), np.float32); r = rng(seed); at = 0.1
    for i in range(int(r.integers(2, 5))):
        k = secs(0.22); tk = t_axis(k); u = np.linspace(0, 1, k); f = 420 * pitch * (1 + 0.5 * np.sin(np.pi * u))
        s = (lp(osc("saw", f, k), 1400) + bp(noise(k, seed + i), 400, 1800) * 0.5) * np.sin(np.pi * u) ** 0.6
        _put(out, s, at, float(r.uniform(0.6, 1.0))); at += float(r.uniform(0.3, 0.6))
    return normalize(reverb(stereo(lp(out, 1600), 0, 0.5), 2.5, 0.45, seed), -8)


@sfx("muoi: a mosquito whining past the ear (thin buzz that swells and fades)", 2.5)
def muoi(dur=2.5, seed=115, pitch=1.0, **_):
    n = secs(dur); u = np.linspace(0, 1, n); t = t_axis(n); f = 560 * pitch * (1 + 0.04 * np.sin(2 * np.pi * 3 * t) + 0.03 * noise(n, seed, "brown"))
    x = (osc("saw", f, n) * 0.5 + sine(f * 2, n) * 0.3) * np.sin(np.pi * u) ** 2
    return normalize(stereo(bp(x, 400, 4000), 0, 0.2), -10)


@sfx("chuong gio: wind chime under the eaves, a few soft random notes", 5.0)
def chuong_gio(dur=5.0, seed=116, **_):
    out = np.zeros(secs(dur), np.float32); r = rng(seed); notes = [74, 77, 79, 81, 84, 86]; k = secs(2.0); tk = t_axis(k)
    for at in np.sort(r.uniform(0, dur - 0.5, int(r.integers(5, 10)))):
        f = midi_hz(int(r.choice(notes))); _put(out, (sine(f, k) + sine(f * 2.76, k) * 0.2) * np.exp(-tk / 0.7) * np.minimum(1, tk / 0.002), float(at), float(r.uniform(0.3, 0.8)))
    return normalize(reverb(stereo(out, 0, 0.6, seed), 1.8, 0.3, seed), -6)


@sfx("mo chua: wooden fish (mõ) from the village temple, steady slow knocks", 4.0)
def mo_chua(dur=4.0, seed=117, pitch=1.0, gap=0.7, **_):
    out = np.zeros(secs(dur), np.float32); k = secs(0.35); tk = t_axis(k); at = 0.05
    while at < dur - 0.3:
        s = (sine(520 * pitch, k) + sine(1180 * pitch, k) * 0.35) * np.exp(-tk / 0.06) + bp(noise(k, seed), 800, 3000) * np.exp(-tk / 0.004) * 0.5; _put(out, s, at); at += gap
    return normalize(reverb(stereo(out, 0, 0.2), 2.2, 0.35, seed), -5)


# ------------------------------------------------------------------ 4.6.0 real Vietnamese field recordings (audio/real/real.json)
# Each entry is a real recording, verified as made in Vietnam (place + licence read on the source page), CC0 or CC-BY only.
# Same names work as sfx cues and as amb beds. dur picks a slice (seed moves the start), with 0.3 s fades; no dur = the whole file.
# CC-BY entries need their "credit" line in the video description: tools/plan_shots.py and mix.py print it (story/CREDITS.txt).
REAL_DIR = os.path.join(os.path.dirname(__file__), "real")
REAL = {}
def _real_loader(meta):
    cache = {}
    def fn(dur=None, seed=1, **_):
        if "x" not in cache:
            sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "tools")); from common import load_audio
            cache["x"] = load_audio(os.path.join(REAL_DIR, meta["file"]), SR, mono=False).astype(np.float32)
        x = cache["x"]; n = len(x)
        if meta.get("doan"):   # 7.4.0 action sounds: several takes in one file, seed 1, 2, 3… picks the take, so a repeated action never plays the same take twice in a row
            a, b = meta["doan"][(int(seed or 1) - 1) % len(meta["doan"])]; x = x[secs(a): min(n, secs(b))].copy()
            if dur and secs(dur) < len(x): x = x[: secs(dur)]; f = min(secs(0.06), len(x) // 3); x[-f:] *= np.linspace(1, 0, f)[:, None]
            return x * (10 ** (meta.get("peak_db", -1) / 20) / (float(np.abs(x).max()) or 1.0))
        if dur and secs(dur) < n:
            m = secs(dur); st = int(rng(seed or 1).uniform(0, n - m)); x = x[st: st + m].copy()
        else: x = x.copy()
        f = min(secs(0.3), len(x) // 4); x[:f] *= np.linspace(0, 1, f)[:, None]; x[-f:] *= np.linspace(1, 0, f)[:, None]
        pk = float(np.abs(x).max()) or 1.0
        return x * (10 ** (meta.get("peak_db", -1) / 20) / pk)
    return fn
if os.path.exists(os.path.join(REAL_DIR, "real.json")):
    import json as _json
    for _k, _m in _json.load(open(os.path.join(REAL_DIR, "real.json"), encoding="utf-8")).items():
        if not os.path.exists(os.path.join(REAL_DIR, _m["file"])): continue
        REAL[_k] = _m; LIB[_k] = {"fn": _real_loader(_m), "desc": "[THẬT] " + _m["desc"] + f" — {_m['place']} ({_m['licence']})", "dur": _m["dur"]}
# 7.4.0 action sounds `thu_*` (audio/real/dong_tac.json): real recordings, CC0, NOT recorded in Vietnam (a door, a breath, water). Anything typical of Vietnam
# (street cries, instruments, village air) must still come from real.json above. "nen": a bed; "doan": the takes inside the file.
if os.path.exists(os.path.join(REAL_DIR, "dong_tac.json")):
    import json as _json
    for _k, _m in _json.load(open(os.path.join(REAL_DIR, "dong_tac.json"), encoding="utf-8")).items():
        if not os.path.exists(os.path.join(REAL_DIR, _m["file"])): continue
        REAL[_k] = _m; LIB[_k] = {"fn": _real_loader(_m), "desc": "[THẬT, động tác] " + _m["desc"] + (f" ({len(_m['doan'])} bản, seed chọn)" if len(_m.get("doan", [])) > 1 else "") + (" (nền)" if _m.get("nen") else "") + " — CC0", "dur": _m["dur"]}
MAY_TAO = lambda ten: ten in LIB and ten not in REAL   # made by the computer (canh_bao C14)

def credits(names):
    """Credit lines for the real recordings among names (CC-BY needs them in the video description)."""
    out = []
    for k in dict.fromkeys(names):
        if k in REAL: out.append(REAL[k]["credit"])
    return out


def make(name, **kw):
    if name not in LIB: raise KeyError(f"unknown sfx '{name}'. Available: {', '.join(LIB)}")
    k = {"dur": LIB[name]["dur"], **{a: b for a, b in kw.items() if b is not None}}
    return as_stereo(LIB[name]["fn"](**k)).astype(np.float32)


@sfx("nhai gion: chewing a crunchy pickled eggplant in the dark (rau... rau...)", 1.6)
def nhai_gion(dur=1.6, seed=151, pitch=1.0, rate=2.3, **_):
    n = secs(dur); r = rng(seed); out = np.zeros(n, np.float32); at = 0.05
    while at < dur - 0.2:
        for _i in range(int(r.integers(5, 9))):   # many tiny cracks inside one bite
            k = secs(0.02); _put(out, bp(noise(k, int(r.integers(1e6))), 1500 * pitch, 7000 * pitch) * expdec(k, 0.004), at + float(r.uniform(0, 0.09)), float(r.uniform(0.4, 1.0)))
        k = secs(0.12); _put(out, lp(noise(k, int(r.integers(1e6))), 700) * expdec(k, 0.035), at + 0.02, 0.5); at += float(r.uniform(0.85, 1.15)) / rate
    return normalize(reverb(stereo(out, 0, 0.2), 0.4, 0.12, seed), -3)


@sfx("bat vo: a clay bowl breaking on a brick porch", 1.4)
def bat_vo(dur=1.4, seed=152, pitch=1.0, **_):
    n = secs(dur); r = rng(seed); out = _thump(n, 260, 120, 0.04, 0.8, seed) * 0.6 + hp(noise(n, seed), 1800) * expdec(n, 0.02)
    for _i in range(22):   # shards ring at clay pitches and settle
        k = secs(0.16); f = float(r.uniform(1300, 4200)) * pitch
        _put(out, sine(f, k) * expdec(k, float(r.uniform(0.012, 0.05))), float(r.exponential(0.16)) + 0.004, float(r.uniform(0.15, 0.6)))
    return normalize(reverb(stereo(out[:n], 0, 0.4), 0.7, 0.18, seed), -2)


@sfx("quet diem: striking a match and the flame catching", 1.3)
def quet_diem(dur=1.3, seed=153, pitch=1.0, **_):
    n = secs(dur); t = t_axis(n); a = np.clip(t / 0.16, 0, 1) * (t < 0.2)
    scratch = bp(noise(n, seed), 2500 * pitch, 8000 * pitch) * a * 0.7
    fl = np.where(t > 0.18, np.exp(-(t - 0.18) / 0.22), 0) * bp(noise(n, seed + 1), 400, 5000) + np.where(t > 0.3, 0.07, 0) * lp(noise(n, seed + 2), 900)
    return normalize(fade(stereo(scratch + fl, 0, 0.2), 0.002, 0.3), -3)


@sfx("day truot: a wet rope sliding over a stone edge", 2.0)
def day_truot(dur=2.0, seed=154, pitch=1.0, **_):
    n = secs(dur); u = np.linspace(0, 1, n); t = t_axis(n)
    x = sweep_filter(noise(n, seed), 500 * pitch, 1900 * pitch, q=1.3) * np.sin(np.pi * u ** 0.6) * (0.65 + 0.35 * np.sin(2 * np.pi * 21 * t * (1 + u)))
    return normalize(reverb(stereo(x, 0, 0.3), 0.5, 0.12, seed), -3)


def _giong(n, f0, forms, r, breath=0.12):
    """a wordless voice: glottal pulses with jitter through three formants (gasps, sobs, a cry under water)"""
    f = np.asarray(f0, np.float32) * (1 + 0.02 * lp(r.standard_normal(n).astype(np.float32), 30) * 8)
    ph = np.cumsum(f) / SR; src = (1 - 2 * (ph % 1.0)).astype(np.float32) * (1 - breath) + breath * r.standard_normal(n).astype(np.float32)
    return sum(bp(src, a * 0.86, a * 1.16) * g for a, g in forms)


@sfx("chan dat: bare feet walking on a packed-earth yard", 1.8)
def chan_dat(dur=1.8, seed=161, pitch=1.0, rate=2.0, **_):
    n = secs(dur); r = rng(seed); out = np.zeros(n, np.float32); at = 0.04
    while at < dur - 0.15:
        k = secs(0.14); _put(out, lp(noise(k, int(r.integers(1e6))), 420 * pitch) * expdec(k, 0.03) + 0.35 * bp(noise(k, int(r.integers(1e6))), 900, 3200) * expdec(k, 0.018), at, float(r.uniform(0.7, 1))); at += float(r.uniform(0.92, 1.08)) / rate
    return normalize(stereo(out, 0, 0.15), -3)


@sfx("chan uot: small wet bare feet slapping on a tile/earth floor", 1.8)
def chan_uot(dur=1.8, seed=162, pitch=1.0, rate=1.6, **_):
    n = secs(dur); r = rng(seed); out = np.zeros(n, np.float32); at = 0.04
    while at < dur - 0.2:
        k = secs(0.18); _put(out, bp(noise(k, int(r.integers(1e6))), 700 * pitch, 2600 * pitch) * expdec(k, 0.02) + 0.5 * lp(noise(k, int(r.integers(1e6))), 300) * expdec(k, 0.03), at, 1.0)
        for _i in range(4): _put(out, sine(float(r.uniform(700, 1800)), secs(0.03)) * expdec(secs(0.03), 0.007), at + float(r.uniform(0.04, 0.16)), 0.16)
        at += float(r.uniform(0.9, 1.12)) / rate
    return normalize(reverb(stereo(out, 0, 0.15), 0.4, 0.1, seed), -3)


@sfx("loi nuoc: someone wading, legs pushing through pond water", 2.2)
def loi_nuoc(dur=2.2, seed=163, pitch=1.0, **_):
    n = secs(dur); t = t_axis(n); r = rng(seed); e = np.clip(np.sin(2 * np.pi * 0.95 * t - 0.6), 0, 1) ** 1.4
    x = bp(noise(n, seed), 350, 2400) * (0.12 + e)
    for _i in range(int(dur * 14)): k = secs(0.05); _put(x, sine(float(r.uniform(420, 1300)), k) * expdec(k, 0.012), float(r.uniform(0, dur - 0.06)), 0.18)
    return normalize(fade(stereo(x, 0, 0.35), 0.05, 0.3), -3)


@sfx("het duoi nuoc: a child screaming under water, muffled, with bubbles", 2.4)
def het_duoi_nuoc(dur=2.4, seed=164, pitch=1.0, **_):
    n = secs(dur); r = rng(seed); u = np.linspace(0, 1, n); f0 = (430 + 150 * np.sin(np.pi * u ** 0.7)) * pitch
    v = _giong(n, f0, [(850, 1.0), (1350, 0.6), (2700, 0.25)], r) * np.clip(u / 0.06, 0, 1) * (1 - u) ** 0.5
    x = lp(lp(v, 750), 900) * (0.75 + 0.25 * np.sin(2 * np.pi * 7 * t_axis(n)))
    for _i in range(34): k = secs(0.07); f = float(r.uniform(180, 620)); _put(x, sine(f, k) * expdec(k, 0.02), float(r.uniform(0.05, dur - 0.1)), float(np.abs(x).max() + 1e-6) * float(r.uniform(0.15, 0.5)))
    return normalize(reverb(stereo(x, 0, 0.3), 1.2, 0.3, seed), -3)


@sfx("nac: a child sobbing, short hiccup breaths", 2.0)
def nac(dur=2.0, seed=165, pitch=1.0, **_):
    n = secs(dur); r = rng(seed); out = np.zeros(n, np.float32); at = 0.05
    while at < dur - 0.4:
        k = secs(0.16); _put(out, _giong(k, np.linspace(330, 420, k) * pitch, [(620, 1), (1250, 0.5), (2900, 0.2)], r, 0.55) * np.sin(np.pi * np.linspace(0, 1, k)), at, 1.0)
        k2 = secs(0.34); _put(out, bp(noise(k2, int(r.integers(1e6))), 900, 3600) * np.sin(np.pi * np.linspace(0, 1, k2)) ** 2, at + 0.17, 0.3); at += float(r.uniform(0.5, 0.75))
    return normalize(reverb(stereo(out, 0, 0.1), 0.4, 0.12, seed), -3)


@sfx("ho sac: a man coughing up water", 2.2)
def ho_sac(dur=2.2, seed=166, pitch=1.0, **_):
    n = secs(dur); r = rng(seed); out = np.zeros(n, np.float32)
    for at, g in ((0.02, 1), (0.34, 0.85), (0.6, 0.7), (1.2, 1), (1.5, 0.75)):
        if at > dur - 0.3: break
        k = secs(0.26); _put(out, _giong(k, np.linspace(190, 110, k) * pitch, [(560, 1), (1150, 0.8), (2500, 0.5)], r, 0.7) * expdec(k, 0.07) + 0.5 * bp(noise(k, int(r.integers(1e6))), 700, 4200) * expdec(k, 0.03), at, g)
    return normalize(reverb(stereo(out, 0, 0.1), 0.5, 0.14, seed), -3)


@sfx("den tat: an oil lamp flame snuffed by a puff of wind", 0.9)
def den_tat(dur=0.9, seed=167, pitch=1.0, **_):
    n = secs(dur); t = t_axis(n); x = bp(noise(n, seed), 180, 1500) * np.exp(-((t - 0.16) / 0.09) ** 2) + 0.3 * lp(noise(n, seed + 1), 260) * expdec(n, 0.2)
    return normalize(fade(stereo(x, 0, 0.2), 0.01, 0.2), -3)


@sfx("hoi tho: ONE person breathing in a silent room, through the nose, slow (7.3.0; cut it to make the listener notice)", 5.2)
def hoi_tho(dur=5.2, seed=171, pitch=1.0, nhip=2.6, **_):
    n = secs(dur); r = rng(seed); out = np.zeros(n, np.float32); at = 0.05
    while at < dur - 1.0:
        k = secs(0.95); u = np.linspace(0, 1, k); _put(out, bp(noise(k, int(r.integers(1e6))), 900 * pitch, 3400 * pitch) * np.sin(np.pi * u ** 0.8) ** 1.6, at, 0.30)
        k = secs(1.15); u = np.linspace(0, 1, k); _put(out, bp(noise(k, int(r.integers(1e6))), 320 * pitch, 1700 * pitch) * np.sin(np.pi * u ** 0.55) ** 1.5, at + 1.12, 0.42); at += nhip * float(r.uniform(0.97, 1.04))
    return normalize(fade(stereo(out, 0, 0.08), 0.02, 0.15), -3)


@sfx("then cua: a wooden door bolt sliding home (cach)", 0.8)
def then_cua(dur=0.8, seed=168, pitch=1.0, **_):
    n = secs(dur); r = rng(seed); out = np.zeros(n, np.float32); k = secs(0.22); _put(out, bp(noise(k, seed), 350, 1800) * np.linspace(0.3, 1, k), 0.02, 0.35)
    for at, f in ((0.25, 310), (0.27, 520), (0.33, 260)): k = secs(0.16); _put(out, sine(f * pitch, k) * expdec(k, 0.03) + 0.4 * lp(noise(k, int(r.integers(1e6))), 1500) * expdec(k, 0.008), at, 0.8)
    return normalize(reverb(stereo(out, 0, 0.1), 0.35, 0.14, seed), -3)


@sfx("bot troi: a string of bubbles rising through water", 1.8)
def bot_troi(dur=1.8, seed=169, pitch=1.0, **_):
    n = secs(dur); r = rng(seed); out = np.zeros(n, np.float32)
    for _i in range(int(dur * 16)):
        k = secs(float(r.uniform(0.04, 0.09))); f = float(r.uniform(260, 900)) * pitch; ph = np.cumsum(f * (1 + 0.6 * np.linspace(0, 1, k))) / SR
        _put(out, np.sin(2 * np.pi * ph).astype(np.float32) * np.sin(np.pi * np.linspace(0, 1, k)), float(r.uniform(0, dur - 0.1)), float(r.uniform(0.2, 1)))
    return normalize(reverb(stereo(lp(out, 1800), 0, 0.4), 0.8, 0.22, seed), -3)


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
