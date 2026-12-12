"""audio/music.py — procedural, mood-driven background score (royalty-free, generated locally).

  python audio/music.py --project projects/my-video            # reads story/shots.json "music" plan
  python audio/music.py --mood tension --dur 30 --out test.wav  # audition one mood
  python audio/music.py --list

Plan format (story/shots.json -> "music"): sections in seconds (4.3.0: gaps allowed = silence; mood "off" is silence too)
  [{"start": 0, "end": 42, "mood": "mystery", "intensity": 0.4},
   {"start": 42, "end": 95, "mood": "tension", "intensity": 0.7}, ...]
4.3.0 accent policy (config.music.mode "accent", default): music only at the hook, climaxes, big turns and the ending; "bed" = old, one bed over the whole runtime.
Each section fades in/out over 1.5 s when it has silence next to it; sections that touch still cross-fade over ~2 s.
Moods: mystery, tension, action, wonder, hopeful, sad, triumph, playful, calm, dark, epic
--instruments vn (or config.music.instruments = "vn"): Vietnamese instruments instead of synth/piano (see render_section_vn).
intensity 0..1 adds layers (pulse, arps, drums) and opens the filter. Sections cross-fade over ~2 s.
"""
import argparse, json, os, sys
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8", errors="replace")   # 4.3.0: accented names never crash a cp1252 console
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from dsp import SR, secs, t_axis, noise, lp, hp, bp, osc, sine, expdec, env_adsr, stereo, reverb, delay, midi_hz, rng, write_wav, rms_db, db, place

NOTE = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6, "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}
MOODS = {
    "mystery":  dict(key="D", minor=True,  prog=["i", "bVI", "bVII", "i"], bpm=72, bars=2, bright=0.35, layers=dict(pad=0, sub=0, bell=0.0, pulse=0.35, tick=0.55, arp=0.75)),
    "tension":  dict(key="C#", minor=True, prog=["i", "i", "bVI", "V"], bpm=96, bars=1, bright=0.45, layers=dict(pad=0, sub=0, pulse=0.0, tick=0.3, kick=0.6, drone=0.0)),
    "action":   dict(key="E", minor=True,  prog=["i", "bVII", "bVI", "bVII"], bpm=128, bars=1, bright=0.6, layers=dict(pad=0, sub=0, pulse=0, kick=0.3, snare=0.45, hat=0.35, brass=0.7)),
    "wonder":   dict(key="F", minor=False, prog=["I", "V", "vi", "IV"], bpm=80, bars=2, bright=0.6, layers=dict(pad=0, sub=0.2, arp=0.0, bell=0.3, piano=0.5)),
    "hopeful":  dict(key="G", minor=False, prog=["IV", "I", "V", "vi"], bpm=88, bars=1, bright=0.55, layers=dict(pad=0, sub=0, piano=0, arp=0.5, kick=0.7, hat=0.75)),
    "sad":      dict(key="A", minor=True,  prog=["i", "bVI", "bIII", "bVII"], bpm=66, bars=2, bright=0.3, layers=dict(pad=0, sub=0.2, piano=0, bell=0.6)),
    "triumph":  dict(key="D", minor=False, prog=["I", "V", "vi", "IV"], bpm=108, bars=1, bright=0.65, layers=dict(pad=0, sub=0, arp=0.2, kick=0.35, snare=0.5, hat=0.45, brass=0.3)),
    "playful":  dict(key="C", minor=False, prog=["I", "vi", "ii", "V"], bpm=112, bars=1, bright=0.6, layers=dict(pluck=0, bass=0, hat=0.3, clap=0.4, bell=0.6)),
    "calm":     dict(key="Eb", minor=False, prog=["I", "IV", "vi", "V"], bpm=70, bars=2, bright=0.4, layers=dict(pad=0, sub=0.2, piano=0.2)),
    "dark":     dict(key="B", minor=True,  prog=["i", "bII", "i", "bVI"], bpm=60, bars=2, bright=0.25, layers=dict(drone=0, pad=0.2, sub=0, bell=0.4, tick=0.6)),
    "epic":     dict(key="C", minor=True,  prog=["i", "bVI", "bIII", "bVII"], bpm=100, bars=1, bright=0.6, layers=dict(pad=0, sub=0, pulse=0, kick=0.3, snare=0.55, brass=0.2, arp=0.6)),
}
ROMAN = {"I": 0, "II": 2, "III": 4, "IV": 5, "V": 7, "VI": 9, "VII": 11}


def chord_tones(rn, key_midi):
    flat = rn.startswith("b"); core = rn.lstrip("b"); up = core.upper()
    base = ROMAN[up.replace("7", "")] - (1 if flat else 0)
    minor = core == core.lower()
    tri = [0, 3, 7] if minor else [0, 4, 7]
    return [key_midi + base + x for x in tri]


def pluck_layer(n, notes, wave="saw", tau=0.2, cutoff=2000, gain=1.0):
    out = np.zeros(n, np.float32)
    for at, m, dur_, vel in notes:
        a = secs(at); k = min(secs(dur_), n - a)
        if k <= 0: continue
        out[a:a + k] += osc(wave, midi_hz(m), k) * np.exp(-np.arange(k) / (SR * tau)) * vel
    return lp(out, cutoff) * gain


def piano_note(m, k, vel):
    f = midi_hz(m); t = np.arange(k) / SR
    x = sum(np.sin(2 * np.pi * f * h * (1 + 0.0004 * h * h) * t) * a * np.exp(-t / (1.6 / h ** 0.7)) for h, a in [(1, 1), (2, 0.45), (3, 0.25), (4, 0.12), (5, 0.06)])
    x *= np.minimum(1, t / 0.004)
    return (x * vel).astype(np.float32)


def drum(kind, k, seed):
    t = np.arange(k) / SR
    if kind == "kick": f = 45 + 110 * np.exp(-t / 0.035); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.22)).astype(np.float32)
    if kind == "snare": return (bp(noise(k, seed), 1200, 6000) * np.exp(-t / 0.09) * 0.7 + np.sin(2 * np.pi * 185 * t) * np.exp(-t / 0.06) * 0.5).astype(np.float32)
    if kind == "hat": return (hp(noise(k, seed), 7500) * np.exp(-t / 0.025) * 0.5).astype(np.float32)
    if kind == "clap": return (bp(noise(k, seed), 900, 4000) * (np.exp(-t / 0.012) + 0.6 * np.exp(-np.maximum(0, t - 0.012) / 0.06) * (t > 0.012)) * 0.6).astype(np.float32)
    if kind == "tick": return (bp(noise(k, seed), 2500, 7000) * np.exp(-t / 0.006) * 0.6).astype(np.float32)
    return np.zeros(k, np.float32)


def render_section(mood, intensity, dur, seed=0, key=None):
    M = MOODS[mood]; r = rng(seed); I = float(np.clip(intensity, 0, 1))
    on = {k: I >= v for k, v in M["layers"].items()}
    beat = 60 / M["bpm"]; bar = 4 * beat; clen = bar * M["bars"]
    tail = 3.0; n = secs(dur + tail); key_midi = NOTE[key or M["key"]] + 48
    L = {k: np.zeros(n, np.float32) for k in ["pad", "padR", "sub", "pulse", "arp", "piano", "bell", "drums", "brass", "drone"]}
    starts = np.arange(0, dur, clen)
    plk, arp, pia, bel, brs = [], [], [], [], []
    for ci, cs in enumerate(starts):
        tones = chord_tones(M["prog"][ci % len(M["prog"])], key_midi)
        k = min(secs(clen + 1.6), n - secs(cs)); a = secs(cs)
        if k <= 0: continue
        envp = env_adsr(k, min(1.2, clen * 0.35), 0.5, 0.85, 1.4)
        if on.get("pad"):
            for j, m in enumerate(tones + [tones[0] + 12]):
                for det, side in [(-0.004, "pad"), (0.004, "padR")]:
                    L[side][a:a + k] += osc("saw", midi_hz(m) * (1 + det), k, r.random() * 6.28) * envp * 0.16
        if on.get("sub"): L["sub"][a:a + k] += (sine(midi_hz(tones[0] - 24), k) + 0.25 * sine(midi_hz(tones[0] - 12), k)) * envp * 0.5
        if on.get("drone"): L["drone"][a:a + k] += (osc("saw", midi_hz(key_midi - 12), k) + osc("saw", midi_hz(key_midi - 5), k)) * envp * 0.12
        steps = int(round(clen / (beat / 2)))
        for s in range(steps):
            at = cs + s * beat / 2
            if at >= dur: break
            if on.get("pulse") or on.get("pluck"): plk.append((at, [tones[0], tones[0] + 12, tones[2], tones[0] + 12][s % 4] - (12 if on.get("pulse") else 0), beat * 0.9, 0.55 if s % 2 == 0 else 0.4))
            if on.get("bass") and s % 2 == 0: plk.append((at, tones[0] - 12, beat, 0.7))
            if on.get("arp"):
                for q in range(2):
                    m = (tones + [tones[0] + 12])[(s * 2 + q) % 4] + 12
                    arp.append((at + q * beat / 4, m, beat * 0.6, 0.35 + 0.1 * (q == 0)))
            if on.get("brass") and s == 0: brs.append((at, tones, clen))
        if on.get("piano"):
            for b in range(int(clen / beat)):
                if r.random() < (0.55 if b % 2 == 0 else 0.25):
                    m = int(r.choice(tones)) + 12 + (12 if r.random() < 0.3 else 0)
                    pia.append((cs + b * beat, m, 0.25 + 0.15 * r.random()))
        if on.get("bell") and r.random() < 0.7: bel.append((cs + beat * float(r.choice([0, 1, 2])), tones[int(r.integers(0, 3))] + 24))
        for b in range(int(clen / beat)):
            at = cs + b * beat
            if at >= dur: break
            hits = []
            if on.get("kick") and (b % 2 == 0 or I > 0.85): hits.append(("kick", 0.9))
            if on.get("snare") and b % 2 == 1: hits.append(("snare", 0.6))
            if on.get("clap") and b % 2 == 1: hits.append(("clap", 0.5))
            for kind, v in hits: place(L["drums"], drum(kind, secs(0.4), seed + ci * 31 + b), secs(at), v)
            for h in range(2):
                if on.get("hat"): place(L["drums"], drum("hat", secs(0.1), seed + b + h), secs(at + h * beat / 2), 0.35 if h else 0.25)
                if on.get("tick"): place(L["drums"], drum("tick", secs(0.05), seed + b + h), secs(at + h * beat / 2), 0.35)
    bright = M["bright"] * (0.6 + 0.8 * I)
    pad = np.stack([lp(L["pad"], 500 + 2600 * bright), lp(L["padR"], 500 + 2600 * bright)], 1)
    out = pad + stereo(lp(L["sub"], 200), 0) * 0.9 + stereo(lp(L["drone"], 300 + 800 * bright), 0, 0.6)
    if plk: out += delay(stereo(pluck_layer(n, plk, "saw", 0.16, 900 + 2500 * bright), 0.1), beat * 0.75, 0.3, 0.25)[:n] * 0.55
    if arp: out += delay(stereo(pluck_layer(n, arp, "tri", 0.25, 5000), -0.2), beat * 0.5, 0.35, 0.3)[:n] * 0.35
    for at, m, v in pia:
        a = secs(at); k = min(secs(3.0), n - a)
        if k > 0: out[a:a + k] += stereo(piano_note(m, k, v), (m - 66) / 30) * 0.6
    for at, m in bel:
        a = secs(at); k = min(secs(2.5), n - a)
        if k > 0: out[a:a + k] += stereo(sum(sine(midi_hz(m) * rr_, k) * aa * np.exp(-np.arange(k) / (SR * d)) for rr_, aa, d in [(1, 1, 0.9), (2.76, 0.3, 0.3), (5.4, 0.12, 0.15)]), 0.3) * 0.12
    for at, tones, cl in brs:
        a = secs(at); k = min(secs(cl + 0.8), n - a)
        if k > 0:
            b = sum(osc("saw", midi_hz(m - 12), k) for m in tones[:2]) * env_adsr(k, 0.25, 0.3, 0.8, 0.6) * 0.18
            out[a:a + k] += stereo(lp(b, 1400 * (0.6 + bright)), 0, 0.5)
    out += stereo(lp(L["drums"], 12000), 0) * 0.8
    return reverb(out, 2.8, 0.28, seed).astype(np.float32)


# ---------------------------------------------------------------------------------------------------------------
# 2026-12-06 Vietnamese instrument layer (opt-in: config.music.instruments = "vn"; CLI --instruments vn).
# All synthesized here: dan tranh (Karplus-Strong plucks with nhan bends), dan bau (monochord sine voice with slow
# bends + vibrato), sao truc (breathy bamboo flute with grace notes), trong (drum) and mo (wood block).
# Pentatonic modes over a drone, so melodies never clash with the harmony. No samples, no licence needed.
# ---------------------------------------------------------------------------------------------------------------
VN_SCALES = {"bac": [0, 2, 5, 7, 9], "oan": [0, 3, 5, 7, 10], "ma": [0, 1, 5, 7, 8]}
# lead: who carries the tune (alternating by phrase); acc: tranh accompaniment style; perc: trong/mo pattern
VN_MOODS = {
    "calm":    dict(scale="bac", lead=["sao", "tranh"], acc="arp", perc=None, drone=0.5),
    "wonder":  dict(scale="bac", lead=["sao", "tranh"], acc="arp", perc=None, drone=0.5),
    "hopeful": dict(scale="bac", lead=["tranh", "sao"], acc="arp", perc="mo_soft", drone=0.4),
    "playful": dict(scale="bac", lead=["tranh", "tranh", "sao", "tranh"], acc="bass", perc="mo", drone=0.0),
    "sad":     dict(scale="oan", lead=["bau", "sao"], acc="sparse", perc=None, drone=0.5),
    "mystery": dict(scale="oan", lead=["bau", None, "tranh_hi", None], acc="sparse", perc=None, drone=0.7),
    "dark":    dict(scale="ma", lead=["bau_lo", None], acc="sparse", perc="trong_slow", drone=1.0),
    "tension": dict(scale="ma", lead=[None, "bau_lo"], acc="trem", perc="trong", drone=0.7),
    "action":  dict(scale="oan", lead=["tranh_run", "sao", "tranh_run", "tranh_run"], acc="bass", perc="trong_fast", drone=0.3),
    "triumph": dict(scale="bac", lead=["sao", "tranh_run"], acc="arp", perc="trong", drone=0.4),
    "epic":    dict(scale="oan", lead=["bau", "tranh_run"], acc="trem", perc="trong", drone=0.6),
}


def _readpos(x, ratio):
    """play x back at a time-varying speed (pitch contour): ratio per output sample."""
    pos = np.cumsum(ratio) - ratio[0]; pos = pos[pos < len(x) - 1]
    return np.interp(pos, np.arange(len(x)), x).astype(np.float32)


def tranh_note(m, dur, seed, vel=1.0, bend=0.0, vib=0.0, tau=1.1, bright=0.6):
    """dan tranh: Karplus-Strong steel string; bend = semitones pressed up after the pluck (nhan), vib = rung depth."""
    f = midi_hz(m); N = max(4, int(SR / f)); f0 = SR / (N + 0.5); n = secs(dur)
    t = t_axis(n); cents = vib * 25 * np.sin(2 * np.pi * 6.0 * t) * np.clip((t - 0.25) / 0.3, 0, 1)
    if bend: cents = cents + bend * 100 * np.clip((t - 0.22) / 0.18, 0, 1) * (1 - np.clip((t - 0.75) / 0.25, 0, 1) * 0.0)
    ratio = (f / f0) * 2 ** (cents / 1200)
    L = int(n * ratio.max()) + N + 4; y = np.zeros(L, np.float32)
    exc = rng(seed).uniform(-1, 1, N).astype(np.float32); exc = exc - np.roll(exc, max(1, N // 7))      # pluck near the bridge
    y[1:N + 1] = lp(exc, 1500 + 7000 * bright, 1)
    loss = np.float32(np.exp(-N / (SR * tau))); i = N + 1
    while i < L:
        k = min(N, L - i); y[i:i + k] = loss * 0.5 * (y[i - N:i - N + k] + y[i - N - 1:i - N - 1 + k]); i += k
    x = _readpos(y, ratio)[:n]
    x = hp(x, 90) + bp(x, 1800, 4500) * 0.25                                               # metallic sheen
    return (x / (np.abs(x).max() + 1e-9) * vel).astype(np.float32)


def _voice_line(notes, total, glide, scoop=0.0):
    """continuous pitch (Hz) for a phrase: notes = [(t, midi, dur)], glides between notes (portamento)."""
    n = secs(total); f = np.zeros(n); g = secs(glide); prev = None
    for at, m, d in notes:
        a = secs(at); b = min(n, secs(at + d)); hz = midi_hz(m)
        if b <= a: continue
        seg = np.full(b - a, hz)
        if prev is not None and g > 0:
            k = min(g, b - a); seg[:k] = prev * (hz / prev) ** (1 - np.exp(-np.arange(k) / (k / 3)))
        elif scoop:
            k = min(secs(0.15), b - a); seg[:k] = hz * 2 ** (-scoop / 12 * np.exp(-np.arange(k) / (k / 3)))
        f[a:b] = seg; prev = hz
    last = notes[-1][1] if notes else 60
    f[f == 0] = np.nan; idx = np.flatnonzero(~np.isnan(f))
    f = np.interp(np.arange(n), idx, f[idx]) if len(idx) else np.full(n, midi_hz(last))
    return f


def bau_phrase(notes, seed, vel=1.0):
    """dan bau: one plucked string, the tune made by bending it with the can dan: slow slides, deep delayed vibrato."""
    total = notes[-1][0] + notes[-1][2] + 1.5; n = secs(total); t = t_axis(n); r = rng(seed)
    f = _voice_line(notes, total, 0.22, scoop=1.0)
    vib = np.zeros(n)
    amp = np.zeros(n, np.float32)
    for at, m, d in notes:
        a = secs(at); k = min(n - a, secs(d + 1.2)); tk = t_axis(k)
        vib[a:a + k] = np.maximum(vib[a:a + k], 35 * np.clip((tk - 0.35) / 0.6, 0, 1) * (tk < d + 0.3))
        e = (np.minimum(1, tk / 0.006) * (0.45 + 0.55 * np.exp(-tk / 0.35)) * np.exp(-tk / 3.0)).astype(np.float32)
        e[tk > d] *= np.exp(-(tk[tk > d] - d) / 0.25)
        amp[a:a + k] = np.maximum(amp[a:a + k], e)
    f = f * 2 ** (vib * np.sin(2 * np.pi * 5.3 * t) / 1200)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = (np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.06 * np.sin(3 * ph) + 0.03 * np.sin(4 * ph)) * amp
    for at, m, d in notes:                                                                  # little pluck tick on each note
        a = secs(at); k = min(n - a, secs(0.03)); x[a:a + k] += bp(noise(k, seed + a), 1500, 5000) * np.exp(-np.arange(k) / (SR * 0.004)) * 0.15
    return (x * vel).astype(np.float32)


def sao_phrase(notes, seed, vel=1.0):
    """sao truc: breathy bamboo flute, quick grace notes (luyen lay), delayed vibrato, breath noise."""
    orn = []
    r = rng(seed)
    for i, (at, m, d) in enumerate(notes):
        if d > 0.35 and r.random() < 0.45: orn += [(at, m + 2, 0.06), (at + 0.06, m, d - 0.06)]   # upper grace note
        else: orn.append((at, m, d))
    total = orn[-1][0] + orn[-1][2] + 1.0; n = secs(total); t = t_axis(n)
    f = _voice_line(orn, total, 0.035)
    amp = np.zeros(n, np.float32); vib = np.zeros(n)
    for at, m, d in notes:
        a = secs(at); k = min(n - a, secs(d + 0.25)); tk = t_axis(k)
        e = np.minimum(1, tk / 0.05) * np.clip((d + 0.2 - tk) / 0.2, 0, 1); amp[a:a + k] = np.maximum(amp[a:a + k], e)
        vib[a:a + k] = np.maximum(vib[a:a + k], 18 * np.clip((tk - 0.3) / 0.4, 0, 1))
    f = f * 2 ** (vib * np.sin(2 * np.pi * 5.6 * t) / 1200)
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = np.sin(ph) + 0.22 * np.sin(2 * ph) + 0.07 * np.sin(3 * ph)
    breath = bp(noise(n, seed, "pink"), 1200, 6000) * 0.22 + bp(noise(n, seed + 1), 400, 1200) * 0.08
    x = (tone * (1 + 0.04 * np.sin(2 * np.pi * 5.6 * t)) + breath) * lp(amp, 30)
    for at, m, d in notes:                                                                  # chiff on attacks
        a = secs(at); k = min(n - a, secs(0.04)); x[a:a + k] += hp(noise(k, seed + a), 2000) * np.exp(-np.arange(k) / (SR * 0.01)) * 0.2
    return (x * vel).astype(np.float32)


def vn_perc(kind, seed):
    k = secs(0.6); t = t_axis(k)
    if kind == "trong":      # trong com / trong chau: low skin with a slap
        x = np.sin(2 * np.pi * np.cumsum(72 + 60 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.28) + bp(noise(k, seed), 200, 1500) * np.exp(-t / 0.03) * 0.4
    elif kind == "trong_hi":  # rim / tighter head
        x = np.sin(2 * np.pi * np.cumsum(150 + 80 * np.exp(-t / 0.02)) / SR) * np.exp(-t / 0.12) + bp(noise(k, seed), 600, 3000) * np.exp(-t / 0.015) * 0.5
    else:                     # mo (wood block 'coc'), mo_lo lower
        f = 1180 if kind == "mo" else 820
        x = (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.73 * t)) * np.exp(-t / 0.035) + bp(noise(k, seed), 1500, 5000) * np.exp(-t / 0.004) * 0.5
    return x.astype(np.float32)


def _melody(r, scale, root, lo, hi, beats, beat, rhythm, start=None, end_on=(0, 3)):
    """random walk on pentatonic degrees; returns [(t, midi, dur)] within `beats` beats, ending on tonic/fifth."""
    deg = lambda d: root + 12 * (d // 5) + scale[d % 5]
    d = start if start is not None else int(r.integers(lo, hi + 1)); t = 0.0; out = []
    while t < beats - 0.01:
        L = float(r.choice(rhythm)); L = min(L, beats - t)
        last = t + L >= beats - 0.01
        if last:
            cands = [x for x in range(lo, hi + 1) if x % 5 in end_on]; d = min(cands, key=lambda x: abs(x - d))
        out.append((t * beat, deg(d), L * beat)); t += L
        d = int(np.clip(d + int(r.choice([-2, -1, -1, 1, 1, 2, 0])), lo, hi))
    return out


# 4.10.0 A3: the theme. One original tune per episode (config.music.theme 1..3, one key), played by a different instrument
# and in the scale of each mood, so a sad and a happy section are heard as the same story. (degree, beats); degree 5 =
# the tonic an octave up; each half is 8 beats and ends with room to breathe.
THEMES = {
    1: (((5, 1.5), (6, .5), (7, 2), (6, 1), (5, 1), (3, 2)), ((5, 1), (7, 1), (8, 1.5), (7, .5), (6, 1), (5, 3))),
    2: (((3, 1), (5, 1), (6, 2), (8, 1), (7, 1), (5, 2)), ((7, 1), (6, .5), (5, .5), (3, 2), (2, 1), (3, 1), (5, 2))),
    3: (((7, 2), (5, 1), (6, 1), (3, 1.5), (5, .5), (6, 2)), ((8, 1), (7, 1), (6, 1), (5, 1), (6, 1), (5, 3))),
}
THEME_KEY = "D"
# who plays what, phrase by phrase: (instrument, half of the theme 0 | 1) or None = accompaniment only
THEME_LEAD = {
    "calm": [("tranh", 0), ("tranh", 1), None], "wonder": [("sao", 0), ("sao", 1), None], "hopeful": [("sao", 0), ("sao", 1), None],
    "playful": [("sao", 0), ("sao", 1), ("tranh", 0)], "sad": [("bau", 0), ("bau", 1), None], "mystery": [("bau", 0), ("tranh", 1), None],
    "dark": [("bau_lo", 0), ("bau_lo", 1), None], "tension": [("bau_lo", 0), None, ("bau_lo", 1), None],
    "action": [("sao", 0), ("tranh_run", None), ("sao", 1), ("tranh_run", None)], "triumph": [("sao", 0), ("tranh", 1)], "epic": [("bau", 0), ("sao", 1)],
}


def theme_phrase(theme, half, scale, root, beat):
    """[(t, midi, dur)] of one half of the theme in a scale."""
    t, out = 0.0, []
    for d, beats in THEMES[theme][half]:
        out.append((t * beat, root + 12 * (d // 5) + scale[d % 5], beats * beat)); t += beats
    return out


def render_section_vn(mood, intensity, dur, seed=0, key=None, stems=False, theme=None):
    M = MOODS.get(mood, MOODS["calm"]); V = VN_MOODS.get(mood, VN_MOODS["calm"]); r = rng(seed); I = float(np.clip(intensity, 0, 1))
    theme = int(theme) if theme else None
    if theme and theme not in THEMES: raise ValueError(f"config.music.theme {theme}: choose one of {sorted(THEMES)}")
    scale = VN_SCALES[V["scale"]]; beat = 60 / M["bpm"]; bar = 4 * beat; phrase = 2 * bar
    tail = 3.0; n = secs(dur + tail); root = NOTE[key or (THEME_KEY if theme else M["key"])] + 48
    T = {k: np.zeros(n, np.float32) for k in ["tranh", "acc", "bau", "sao", "perc", "drone"]}
    pan = {"tranh": -0.3, "acc": 0.25, "bau": 0.15, "sao": -0.1, "perc": 0.1}
    # drone: tonic + fifth (dark: low beating saw), slow swell
    if V["drone"] > 0:
        t = t_axis(n); sw = 0.75 + 0.25 * np.sin(2 * np.pi * t / (phrase * 2))
        d = sine(midi_hz(root - 12), n) + 0.5 * sine(midi_hz(root - 5), n)
        if mood in ("dark", "tension"): d += lp(osc("saw", midi_hz(root - 24), n), 220) * 0.6 + sine(midi_hz(root - 12) * 1.006, n) * 0.6
        T["drone"] += lp(d, 600).astype(np.float32) * sw * V["drone"] * 0.12
    for pi_, ps in enumerate(np.arange(0, dur, phrase)):
        lead = V["lead"][pi_ % len(V["lead"])]; half = None
        if theme:
            turn = THEME_LEAD.get(mood, THEME_LEAD["calm"]); lead, half = turn[pi_ % len(turn)] or (None, None)
        # ---- lead phrase (leave the last beat or two free: breathing room)
        if half is not None:
            mel = theme_phrase(theme, half, scale, root, beat)
            if lead == "sao":
                place(T["sao"], sao_phrase([(a, m + 12, d) for a, m, d in mel], seed + pi_, 0.8), secs(ps))
            elif lead in ("bau", "bau_lo"):
                down = 12 if lead == "bau_lo" else 0
                place(T["bau"], bau_phrase([(a, m - down, d) for a, m, d in mel], seed + pi_, 0.9), secs(ps))
            else:
                for a, m, d in mel:
                    bend = 2.0 if (d >= 2 * beat and r.random() < 0.3) else 0.0
                    place(T["tranh"], tranh_note(m, min(3.0, d + 1.4), seed + secs(ps + a), 0.8, bend, 1.0 if d > beat else 0.0, tau=1.2), secs(ps + a))
        elif lead in ("sao",):
            mel = _melody(r, scale, root + 12, 3, 11, 6 + int(r.integers(0, 2)), beat, [1, 1, 2, 0.5, 0.5, 1.5] if mood != "playful" else [0.5, 0.5, 1])
            place(T["sao"], sao_phrase(mel, seed + pi_, 0.8), secs(ps))
        elif lead in ("bau", "bau_lo"):
            lo = -3 if lead == "bau_lo" else 2
            mel = _melody(r, scale, root, lo, lo + 7, 6, beat, [2, 1, 3, 1.5, 0.5] if mood != "tension" else [3, 4])
            x = bau_phrase([(a, m, d) for a, m, d in mel], seed + pi_, 0.9); place(T["bau"], x, secs(ps))
        elif lead in ("tranh", "tranh_hi"):
            o = 5 if lead == "tranh" else 8
            mel = _melody(r, scale, root, o, o + 6, 7, beat, [0.5, 0.5, 1, 1, 0.25, 0.25] if mood == "playful" else [1, 1, 2, 0.5])
            for a, m, d in mel:
                if lead == "tranh_hi" and r.random() < 0.5: continue
                bend = 2.0 if (d > 1.2 * beat and r.random() < 0.4) else 0.0
                place(T["tranh"], tranh_note(m, min(3.0, d + 1.2), seed + secs(ps + a), 0.6 + 0.3 * r.random(), bend, 1.0 if d > beat else 0.0, tau=0.35 if mood == "playful" else 1.1), secs(ps + a))
        elif lead == "tranh_run":
            for b in range(int(phrase / (beat / 4))):
                if b % 16 > 13 and r.random() < 0.6: continue
                dd = b % 8; dd = dd if (b // 8) % 2 == 0 else 7 - dd
                m = root + 12 * ((dd + 5) // 5) + scale[(dd + 5) % 5]
                place(T["tranh"], tranh_note(m, 0.6, seed + b + secs(ps), 0.45 + 0.25 * (b % 4 == 0), tau=0.25), secs(ps + b * beat / 4))
        # ---- accompaniment (dan tranh)
        for b in range(int(phrase / beat)):
            at = ps + b * beat
            if at >= dur: break
            if V["acc"] == "arp":
                pat = [0, 3, 5, 3] if b % 2 == 0 else [0, 2, 5, 3]
                for h in range(1 if theme else 2):   # with the theme the tranh only marks the beat, so the tune stays clear
                    dd = pat[(b * 2 + h) % 4]; m = root - 12 + 12 * (dd // 5) + scale[dd % 5] + 12
                    place(T["acc"], tranh_note(m, 1.6, seed + b * 7 + h + secs(ps), 0.3 + 0.08 * (h == 0) + 0.15 * I, tau=0.9), secs(at + h * beat / 2))
            elif V["acc"] == "bass" and b % 2 == 0:
                m = root - 12 + (0 if b % 4 == 0 else 7)
                place(T["acc"], tranh_note(m, 0.9, seed + b + secs(ps), 0.55, tau=0.3, bright=0.3), secs(at))
            elif V["acc"] == "sparse" and b % 4 == 0 and r.random() < 0.6 + 0.3 * I:
                dd = int(r.choice([0, 3, 5, 8])); m = root + 12 * (dd // 5) + scale[dd % 5]
                place(T["acc"], tranh_note(m, 3.0, seed + b + secs(ps), 0.4, bend=float(r.choice([0, 0, 1])), vib=1.0, tau=1.6), secs(at))
            elif V["acc"] == "trem" and I >= 0.35:
                m = root + (0 if (b // 4) % 2 == 0 else scale[1])
                for q in range(4):
                    place(T["acc"], tranh_note(m, 0.3, seed + q + b * 4 + secs(ps), (0.22 + 0.3 * I) * (0.7 + 0.3 * (b % 4) / 3), tau=0.15), secs(at + q * beat / 4))
            # ---- percussion
            p = V["perc"]
            if p == "mo":
                place(T["perc"], vn_perc("mo" if b % 2 == 0 else "mo_lo", seed + b), secs(at), 0.5)
                if I >= 0.45 and r.random() < 0.5: place(T["perc"], vn_perc("mo", seed + b + 1), secs(at + beat / 2), 0.3)
            elif p == "mo_soft" and b % 2 == 1:
                place(T["perc"], vn_perc("mo_lo", seed + b), secs(at), 0.3)
            elif p in ("trong", "trong_fast"):
                if b % 2 == 0: place(T["perc"], vn_perc("trong", seed + b), secs(at), 0.9)
                if b % 4 == 1: place(T["perc"], vn_perc("trong", seed + b), secs(at + beat / 2), 0.6)
                if b % 2 == 1: place(T["perc"], vn_perc("trong_hi", seed + b), secs(at), 0.45)
                if p == "trong_fast": place(T["perc"], vn_perc("mo", seed + b), secs(at + beat / 2), 0.25)
            elif p == "trong_slow" and b % 8 == 0 and I >= 0.55:
                place(T["perc"], vn_perc("trong", seed + b), secs(at), 0.8)
    G = {"tranh": 1.5, "acc": 1.1, "bau": 0.6, "sao": 0.3, "perc": 0.45}
    if stems: return {k_: T[k_] * G.get(k_, 1.0) for k_ in T}
    out = stereo(T["drone"], 0, 0.5)
    for k_, g in G.items(): out += stereo(T[k_], pan[k_], 0.25) * g
    return reverb(out, 2.4, 0.3, seed).astype(np.float32)


def render_score(plan, total, seed=1, key=None, instruments=None, theme=None):
    """sections may leave gaps (silence). mood "off" = silence. Fade 1.5 s next to silence, cross-fade ~2 s between touching sections."""
    n = secs(total + 0.5); out = np.zeros((n, 2), np.float32); xf = 2.0; FD = 1.5
    plan = sorted(plan, key=lambda s: s["start"])
    touch = lambda a, b: b is not None and b.get("mood", "mystery") != "off" and a.get("mood", "mystery") != "off" and abs(b["start"] - a["end"]) < 0.05
    last_end = 0.0
    for i, s in enumerate(plan):
        if s.get("mood", "mystery") == "off": continue
        st, en = max(0, s["start"]), min(total, s["end"])
        if en - st < 0.5: continue
        prev_t = i > 0 and touch(plan[i - 1], s); next_t = i < len(plan) - 1 and touch(s, plan[i + 1])
        args = (s.get("mood", "mystery"), s.get("intensity", 0.5), en - st + xf, seed + i * 101, key)
        y = render_section_vn(*args, theme=theme) if instruments == "vn" else render_section(*args)
        fin = secs(xf if prev_t else FD); y[:fin] *= (np.sin(np.linspace(0, np.pi / 2, fin)) ** 2)[:, None]
        if next_t:
            y = y[:secs(en - st + xf)]; fo = secs(xf)
        else:
            y = y[:secs(en - st)]; fo = min(len(y), secs(FD))
        y[-fo:] *= (np.cos(np.linspace(0, np.pi / 2, fo)) ** 2)[:, None]
        place(out, y, secs(st - (xf * 0.5 if prev_t else 0))); last_end = max(last_end, en)
    out = out * db(-20 - active_rms_db(out))
    if instruments == "vn": out = 0.92 * np.tanh(out / 0.92)          # plucks have sharp peaks: soft-limit them
    return out.astype(np.float32)


def active_rms_db(x, floor=1e-3):
    """RMS (dB) over the frames that are not silence, so gaps in the plan do not boost the sections that play."""
    m = np.abs(x).mean(axis=1) > floor if x.ndim == 2 else np.abs(x) > floor
    return rms_db(x[m]) if m.any() else rms_db(x)


def default_plan(total, mode="accent", shots=None):
    """no music lines in plan.txt: bed = one mood over everything (old); accent = the hook (first ~20 s) + the climax only."""
    if mode == "bed": return [{"start": 0, "end": total, "mood": "mystery", "intensity": 0.5, "why": "bed"}]
    hook = min(20.0, total * 0.25); plan = [{"start": 0, "end": hook, "mood": "mystery", "intensity": 0.45, "why": "hook"}]
    ks = [s for s in (shots or []) if s.get("tier") == "K" and s["start"] > hook + 10]
    c0 = ks[-1]["start"] if ks else total * 0.78
    c1 = min(total, c0 + 25)
    if c1 - c0 >= 5: plan.append({"start": round(c0, 2), "end": round(c1, 2), "mood": "tension", "intensity": 0.7, "why": "climax"})
    return plan


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--project"); ap.add_argument("--mood"); ap.add_argument("--intensity", type=float, default=0.6)
    ap.add_argument("--theme", type=int, help="1..3: the episode theme (vn instruments)")
    ap.add_argument("--dur", type=float, default=30); ap.add_argument("--out"); ap.add_argument("--list", action="store_true"); ap.add_argument("--seed", type=int, default=1); ap.add_argument("--key"); ap.add_argument("--instruments", help="vn = Vietnamese instruments (dan tranh, dan bau, sao truc, trong, mo)")
    a = ap.parse_args()
    if a.list:
        for k, v in MOODS.items(): print(f"{k:9s} {v['bpm']:>3} bpm  key {v['key']}{'m' if v['minor'] else ''}  {' '.join(v['prog'])}")
        sys.exit()
    if a.project:
        story = json.load(open(os.path.join(a.project, "story", "shots.json"), encoding="utf-8"))
        total = story.get("duration") or story["shots"][-1]["end"]
        cfgm = (json.load(open(os.path.join(a.project, "config.json"), encoding="utf-8")).get("music") or {})
        plan = story.get("music") or default_plan(total, cfgm.get("mode", "accent"), story.get("shots"))
        out = a.out or os.path.join(a.project, "build", "music.wav")
        inst = a.instruments or ((json.load(open(os.path.join(a.project, "config.json"), encoding="utf-8")).get("music") or {}).get("instruments"))
        theme = a.theme or (json.load(open(os.path.join(a.project, "config.json"), encoding="utf-8")).get("music") or {}).get("theme", 1)
        x = render_score(plan, total, a.seed, a.key, inst, theme)
    else:
        x = render_score([{"start": 0, "end": a.dur, "mood": a.mood or "mystery", "intensity": a.intensity}], a.dur, a.seed, a.key, a.instruments, a.theme)
        out = a.out or f"music_{a.mood}.wav"
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True); write_wav(out, x); print(f"wrote {out}  ({len(x) / SR:.1f}s)")
