"""audio/breath.py — 4.10.0 A2: planned breathing pauses (plan.txt shot option tho=SEC).

The pause after a shot's last word is stretched to at least SEC by inserting silence into the voice and shifting every
timeline time after it. It always starts again from the ORIGINAL voice and timeline (kept in timeline/orig/, state in
timeline/breath.json), so planning twice never doubles a pause and removing every tho= restores the original.
A new voiceover (the original voice file changed) drops the old state.
"""
import hashlib, json, os, shutil, subprocess

OUT = "input/voiceover_tho.wav"
FILES = ("words.json", "lines.json", "sentences.json", "beats.json")
TIME_KEYS = ("start", "end", "speechStart", "speechEnd", "s", "e")


def _load(p):
    with open(p, encoding="utf-8-sig") as f: return json.load(f)


def _save(p, d):
    with open(p, "w", encoding="utf-8") as f: json.dump(d, f, ensure_ascii=False, indent=1)


def _sha(p):
    h = hashlib.sha1()
    with open(p, "rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""): h.update(block)
    return h.hexdigest()


def state(P):
    """the active state, or None (no pauses inserted, or the voiceover has been replaced since)."""
    sp = os.path.join(P, "timeline", "breath.json")
    if not os.path.exists(sp): return None
    st = _load(sp); voice = os.path.join(P, st["voiceover"])
    return st if os.path.exists(voice) and _sha(voice) == st["voiceSha"] else None


def original(P, name="words.json"):
    """path of the timeline file as the voiceover step wrote it."""
    keep = os.path.join(P, "timeline", "orig", name)
    return keep if state(P) and os.path.exists(keep) else os.path.join(P, "timeline", name)


def shift(t, cuts):
    """original seconds -> seconds with the pauses inserted. cuts = [(t_original, extra_seconds)]."""
    return round(t + sum(x for c, x in cuts if c <= t + 1e-6), 3)


def shift_tree(d, cuts):
    if isinstance(d, list): return [shift_tree(x, cuts) for x in d]
    if isinstance(d, dict): return {k: shift(v, cuts) if k in TIME_KEYS and isinstance(v, (int, float)) else shift_tree(v, cuts) for k, v in d.items()}
    return d


def pause_cuts(words, ends, wants, duration):
    """words = [{start, end}], wants = {index of a shot's last word: seconds of pause wanted after it}."""
    cuts = []
    for i, want in sorted(wants.items()):
        end = words[i].get("end", words[i].get("e"))
        nxt = words[i + 1].get("start", words[i + 1].get("s")) if i + 1 < len(words) else duration
        have = max(0.0, nxt - end); extra = round(want - have, 3)
        if extra > 0.05: cuts.append((round(end + have / 2, 3) if i + 1 < len(words) else round(duration, 3), extra))
    return cuts


def _pad_voice(src, dst, cuts):
    import numpy as np
    from dsp import SR, secs, write_wav
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True)
    x = np.frombuffer(r.stdout, dtype=np.float32).reshape(-1, 2).copy()
    parts, last, f = [], 0, secs(0.02)
    for t, extra in cuts:
        a = min(len(x), secs(t)); seg = x[last:a].copy()
        k = min(f, len(seg))
        if k: seg[-k:] *= np.linspace(1, 0, k)[:, None]
        if last and k: seg[:k] *= np.linspace(0, 1, k)[:, None]
        parts += [seg, np.zeros((secs(extra), 2), np.float32)]; last = a
    tail = x[last:].copy(); k = min(f, len(tail))
    if last and k: tail[:k] *= np.linspace(0, 1, k)[:, None]
    write_wav(dst, np.concatenate(parts + [tail]))


def commit(P, cuts):
    """write the padded voice + shifted timeline + config (or restore the originals when cuts is empty)."""
    cp = os.path.join(P, "config.json"); cfg = _load(cp); st = state(P)
    tl, keep, sp = os.path.join(P, "timeline"), os.path.join(P, "timeline", "orig"), os.path.join(P, "timeline", "breath.json")
    if not cuts and not os.path.exists(sp): return 0.0
    if st is None:
        # no state, or a new voiceover replaced the old one: what is on disk now is the original
        old = _load(sp) if os.path.exists(sp) else None
        voice = old["voiceover"] if old and cfg.get("voiceover") == OUT else cfg["voiceover"]
        os.makedirs(keep, exist_ok=True)
        for n in FILES:
            if os.path.exists(os.path.join(tl, n)): shutil.copyfile(os.path.join(tl, n), os.path.join(keep, n))
        st = dict(voiceover=voice, voiceSha=_sha(os.path.join(P, voice)), duration=cfg.get("duration"),
                  gagAt=(cfg.get("subscribeGag") or {}).get("at"))
    total = round(sum(x for _, x in cuts), 3)
    for n in FILES:
        src = os.path.join(keep, n)
        if os.path.exists(src): _save(os.path.join(tl, n), shift_tree(_load(src), cuts) if cuts else _load(src))
    cfg["voiceover"] = OUT if cuts else st["voiceover"]
    if st.get("duration"): cfg["duration"] = round(st["duration"] + total, 3)
    if st.get("gagAt") is not None: cfg["subscribeGag"]["at"] = shift(st["gagAt"], cuts)
    if cuts:
        _pad_voice(os.path.join(P, st["voiceover"]), os.path.join(P, OUT), cuts)
        _save(sp, {**st, "cuts": cuts})
    else:
        os.remove(sp)
    with open(cp, "w", encoding="utf-8") as f: json.dump(cfg, f, ensure_ascii=False, indent=2)
    return total
