"""audio/cues.py (4.10.0): the cue rules mix.py applies before it places anything.
  A1  ambience beds run on across cuts, one timeline per bed (no restart, no dip at every cut)
  A4  footsteps on the real gait: build/steps.json (written by render.mjs --qc from engine walkTo)
  A5  no "whoosh" on a plain cut: only where the shot shows a fast movement
"""
import json, math, os, re
import numpy as np
from dsp import SR, secs

# ---------------------------------------------------------------- A5
CUT_SOUNDS = {"whoosh", "swish"}
# whole words; narration is not read, only what the picture does
MOVE = re.compile(r"(?<!\w)(chạy|lao|vụt|phóng|ném|quăng|liệng|vung|quất|nhảy|ngã|trượt|đuổi|giật|tát|đấm|xe chạy|phi xe|run|runs|jump|throw|swing|fall|dash)(?!\w)", re.I)
EDGE = 0.25   # a cue this close to the start or the end of its shot sits on the cut


def split_cut_whoosh(shot):
    """(cues to play, cues dropped): a whoosh / swish on the cut of a shot with no fast movement is dropped."""
    cues = shot.get("sfx") or []
    if MOVE.search(re.split(r"Góc:", str(shot.get("scene") or ""))[0]): return cues, []
    dur = shot["end"] - shot["start"]
    keep, drop = [], []
    for c in cues:
        at = float(c.get("at", 0))
        (drop if c.get("name") in CUT_SOUNDS and (at <= EDGE or at >= dur - EDGE) else keep).append(c)
    return keep, drop


# ---------------------------------------------------------------- A1
def bed_runs(shots, gap=0.05):
    """consecutive shots with the same bed -> one run: {"name", "seed", "t0", "t1", "parts": [(start, end, gain)]}"""
    runs = []
    for s in shots:
        am = s.get("amb")
        if not am: continue
        name, seed = am["name"], am.get("seed", 1)
        r = runs[-1] if runs else None
        if r and r["name"] == name and r["seed"] == seed and s["start"] - r["t1"] <= gap: r["t1"] = s["end"]
        else: r = {"name": name, "seed": seed, "t0": s["start"], "t1": s["end"], "parts": []}; runs.append(r)
        r["parts"].append((s["start"], s["end"], float(am.get("gain", -20))))
    return runs


def seamless(base, xf_s=0.5):
    """make a clip loop without a dip: its tail is cross-faded (equal power) into its head."""
    k = min(secs(xf_s), len(base) // 4)
    out = base[: len(base) - k].copy(); w = np.linspace(0, np.pi / 2, k)[:, None]
    out[:k] = base[: k] * np.sin(w) + base[len(base) - k:] * np.cos(w)
    return out


def bed_track(run, base, n, half=0.25):
    """(first sample, stereo segment) of one run: the loop is read at the video's own time, so a bed that comes back
    does not restart from its first second; 0.5 s cross-fade where two beds touch; the gain glides between shots."""
    a0, a1 = max(0, secs(run["t0"] - half)), min(n, secs(run["t1"] + half))
    if a1 <= a0: return a0, np.zeros((0, 2), np.float32)
    seg = base[np.arange(a0, a1) % len(base)].astype(np.float32)
    gain = np.zeros(a1 - a0, np.float32)
    for s, e, g in run["parts"]:
        i, j = max(0, secs(s) - a0), min(a1 - a0, secs(e) - a0)
        gain[i:j] = 10 ** (g / 20)
    gain[: max(0, secs(run["t0"]) - a0)] = 10 ** (run["parts"][0][2] / 20)
    gain[max(0, secs(run["t1"]) - a0):] = 10 ** (run["parts"][-1][2] / 20)
    k = secs(0.2)
    if len(gain) > k:   # glide over 0.2 s instead of a step at a cut
        c = np.cumsum(np.concatenate([np.full(k // 2, gain[0]), gain, np.full(k - k // 2, gain[-1])]), dtype=np.float64)
        gain = ((c[k:] - c[:-k]) / k).astype(np.float32)
    f = min(secs(2 * half), (a1 - a0) // 2)
    gain[:f] *= np.linspace(0, 1, f); gain[-f:] *= np.linspace(1, 0, f)
    return a0, seg * gain[:, None]


# ---------------------------------------------------------------- A4
STEP_LOOPS = {"dep_lop_cop", "dep_cham", "dep_gian", "footstep"}   # the loose loops the synced steps replace
FAR, WALKERS = 14.0, 2


def load_steps(project):
    f = os.path.join(project, "build", "steps.json")
    if not os.path.exists(f): return {}
    return json.load(open(f, encoding="utf-8")).get("shots", {})


def step_cues(shot, rec, shot_cues):
    """(cues for this shot, number of synced steps). rec = build/steps.json entry {"dur", "walks": [{who, run, dist, times}]}.
    A walking shot swaps its loose footstep loop for one cue per real foot strike; dep_gian keeps its hard sound."""
    dur = shot["end"] - shot["start"]
    if not rec or abs(float(rec.get("dur", dur)) - dur) > 0.05: return shot_cues, 0   # stale: the shot was re-timed after QC
    if str(shot.get("camera") or "") == "underwater": return shot_cues, 0
    walks = sorted([w for w in rec.get("walks", []) if w.get("dist", 0) <= FAR and w.get("times")], key=lambda w: w.get("dist", 0))[:WALKERS]
    if not walks: return shot_cues, 0
    old = [c for c in shot_cues if c.get("name") in STEP_LOOPS]
    rest = [c for c in shot_cues if c.get("name") not in STEP_LOOPS]
    angry = any(c.get("name") == "dep_gian" for c in old)
    base = max([float(c.get("gain", -10)) for c in old], default=-16.0) - 2.0
    out, count = [], 0
    for wi, w in enumerate(walks):
        far = 20 * math.log10(max(float(w.get("dist", 3)), 3.0) / 3.0)   # -6 dB each time the distance doubles past 3 m
        for i, t in enumerate(w["times"]):
            if not 0 <= t < dur: continue
            gain = base - far + (3.0 if w.get("run") or angry else 0.0)
            out.append({"name": "dep_buoc", "at": float(t), "gain": round(gain, 1), "seed": 41 + wi * 7 + i % 5,
                        "pitch": (1.0 if i % 2 == 0 else 0.86) * (1.05 if angry else 1.0)})
            count += 1
    return (rest + out, count) if count else (shot_cues, 0)


def swell(voice, n, sr=SR, min_s=1.2):
    """4.10.0 A2: 0..1 over the pauses of the narration (>= min_s): music and ambience rise there, and are back before the next word."""
    hop = int(sr * 0.01); mono = np.abs(voice).mean(axis=1) if voice.ndim == 2 else np.abs(voice)
    lv = np.sqrt(np.add.reduceat(mono.astype(np.float64) ** 2, np.arange(0, len(mono), hop)) / hop)
    loud = lv[lv > 0.01]
    thr = max(0.004, float(np.sqrt(np.mean(loud ** 2))) * 0.08) if len(loud) else 0.004     # about 22 dB under the speech
    quiet = lv < thr; out = np.zeros(len(lv), np.float32); i = 0
    while i < len(lv):
        if not quiet[i]: i += 1; continue
        j = i
        while j < len(lv) and quiet[j]: j += 1
        if (j - i) * 0.01 >= min_s:
            t = np.arange(j - i) * 0.01; L = (j - i) * 0.01
            out[i:j] = np.clip(np.minimum((t - 0.15) / 0.6, (L - 0.05 - t) / 0.45), 0, 1)
        i = j
    out = np.repeat(out, hop)[:n]
    return np.concatenate([out, np.zeros(max(0, n - len(out)), np.float32)])[:, None]

