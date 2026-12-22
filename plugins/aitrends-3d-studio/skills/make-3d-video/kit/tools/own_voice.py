"""tools/own_voice.py — the user's OWN recorded voiceover -> clean voiceover + word timeline (4.2.0).

  python tools/own_voice.py --script input/script.md --check                       # parse only: speakers, faces, silences
  python tools/own_voice.py --script input/script.md --audio rec1.m4a [rec2.m4a …] --out-dir build_voice/<slug> \
      [--speakers input/speakers.txt] [--lang vi] [--model medium] [--short 0.35] [--long 0.8] [--denoise 1.0]

No TTS: every spoken second is the user's recording. What it does, in order:
  1. reads the script (format below), drops headings and (notes), keeps `/` `//` and the silent cards `> LẶNG 2,5s. …`;
  2. light noise reduction (high-pass 70 Hz + spectral gate from the quietest frames; --denoise 0 turns it off);
  3. faster-whisper word timings on the recording(s) (several files are joined in the order given);
  4. finds every script line in the recording; when a line was read more than once, the LAST reading is kept
     (lines are matched from the end backwards, each one before the next line's chosen reading);
  5. rebuilds the voiceover: phrases cut at the script's `/` (short pause) and `//` (long pause), recorded gaps replaced;
  6. inserts each silent card as that many seconds of silence at its place;
  7. words carry a speaker: quoted dialogue belongs to the speaker named in the note — `(giọng mẹ, …)` -> MẸ, `(Tí, …)` -> TÍ —
     or set in --speakers; everything else is NARRATOR. The engine lip-syncs the character whose outfit has that speaker,
     so the mother's mouth moves on her lines even though the user read them.
  8. the note text never reaches the captions; it becomes each line's `note` and a suggested ink face (`face`).

Script format (KICH_BAN_*.md):
  ## Section            heading, ignored
  (note) words / words //      note = tone, not read; `/` short pause, `//` long pause
  (giọng mẹ, gằn) "Quote."     quote spoken by MẸ (lips move on MẸ)
  > LẶNG 1,5s. what is seen    silent card: 1.5 s of silence, description kept in silences.json
  **…** lines, tables, `---`  ignored

--speakers file (one per line):  `11=ĐỨA KIA` (script line number)  or  `Dạ.=ĐỨA KIA` (quote starts with this text).

Outputs in --out-dir: voiceover.wav (48 kHz) + voiceover.mp3, words.json ({source, words:[{word,start,end,speaker}]}),
lines.json ([{speaker,start,end,text,note,face,line}]), silences.json, script.txt, own_voice_report.json.
Then: tools/new_project.py --voice <out>/voiceover.mp3 --lines <out>/lines.json …; tools/parse_script.py --script <out>/words.json.
"""
from __future__ import annotations

import argparse
import difflib
import json
import os
import re
import subprocess
import sys
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8", errors="replace")   # 4.3.0: accented names never crash a cp1252 console
import unicodedata

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from common import load_audio, save_json, ts  # noqa: E402

SR = 48000
NARR = "NARRATOR"

# ------------------------------------------------------------------ script
TOKEN_RX = re.compile(r'\([^)]*\)|"[^"]*"|“[^”]*”|//|/|[^\s/"“”()]+')
SIL_RX = re.compile(r"LẶNG\s*([\d]+(?:[.,]\d+)?)\s*s", re.I)

# tone note -> face name for the people's faces. First keyword found wins; accents ignored.
FACE_WORDS = [
    ("khóc to", "khocTo"), ("nức nở", "meu"), ("mếu", "meu"), ("khóc", "meu"),
    ("nghẹn", "matRung"), ("tuyệt vọng", "matRung"), ("như van", "matRung"), ("đau", "matRung"), ("thương", "tender"),
    ("vùng vẫy", "scared"), ("sặc", "scared"), ("hổn hển", "scared"), ("hụt hơi", "scared"), ("hoảng", "scared"), ("sợ", "scared"),
    ("rợn", "eerie"), ("lạnh", "stare"), ("ngoan", "tender"),
    ("gằn", "angry"), ("nghiến răng", "angry"), ("gào", "angry"), ("vừa đánh", "angry"), ("hét", "shocked"),
    ("cười khẩy", "smug"), ("vênh", "smug"), ("đắc", "smug"), ("coi thường", "smug"),
    ("tinh nghịch", "sly"), ("tỉnh bơ", "deadpan"), ("trơn tru", "deadpan"), ("vô tội", "deadpan"),
    ("ngái ngủ", "sleepyKid"), ("ngáp", "sleepy"), ("chán", "unimpressed"), ("nghi ngờ", "unimpressed"), ("do dự", "worried"),
    ("lo", "worried"), ("lí nhí", "nguong"), ("dỗi", "biuMoi"), ("nhăn mặt", "squeeze"),
    ("vỡ òa", "joy"), ("sung sướng", "joy"), ("háo hức", "joy"), ("thích thú", "joy"), ("tự hào", "joy"), ("trầm trồ", "awe"),
    ("thèm", "awe"), ("cười", "smile"), ("âu yếm", "tender"), ("ấm", "tender"), ("thì thầm", "nervous"), ("rón rén", "nervous"),
    ("thở phào", "tender"), ("thở dài", "sad"), ("buồn", "sad"),
]


def fold(s: str) -> str:
    s = unicodedata.normalize("NFD", s.lower()).replace("đ", "d")
    return "".join(c for c in s if unicodedata.category(c) != "Mn")


def face_of(note: str) -> str:
    f = fold(note)
    for k, v in FACE_WORDS:
        if re.search(r"(?<!\w)" + re.escape(fold(k)) + r"(?!\w)", f):
            return v
    return "neutral"


def speaker_of_note(note: str) -> str | None:
    head = note.split(",")[0].strip()
    m = re.match(r"giọng\s+(.+)$", head, re.I)
    if m:
        return m.group(1).strip().upper()
    w = head.split()
    if w and w[0][:1].isupper():
        return w[0].upper()
    return None


DIGITS = {"0": "không", "1": "một", "2": "hai", "3": "ba", "4": "bốn", "5": "năm", "6": "sáu", "7": "bảy", "8": "tám", "9": "chín", "10": "mười"}


def norm_tok(t: str) -> str:
    t = DIGITS.get(t.strip(" .,!?…"), t)   # whisper writes "ba giây" as "3 giây"
    return re.sub(r"[^\w]+", "", unicodedata.normalize("NFC", t.lower()))


def parse_script(path: str, overrides: dict):
    """-> items: {'kind':'line', 'line':n, 'segs':[{speaker,note,phrases:[{words:[...], after:'/'|'//'|''}]}]} | {'kind':'silence', dur, text}"""
    items = []
    for n, raw in enumerate(open(path, encoding="utf-8-sig").read().replace("\r", "").split("\n"), 1):
        s = raw.strip()
        if not s or s.startswith(("#", "**", "|", "---", "```")):
            continue
        if s.startswith(">"):
            body = s.lstrip("> ").strip()
            m = SIL_RX.search(body)
            items.append({"kind": "silence", "line": n, "dur": float(m.group(1).replace(",", ".")) if m else 0.0, "text": body})
            continue
        note, note_spk, segs = "", None, []

        def seg(spk):
            if not segs or segs[-1]["speaker"] != spk or segs[-1]["note"] != note:
                segs.append({"speaker": spk, "note": note, "phrases": [{"words": [], "after": ""}]})
            return segs[-1]

        def add_words(text, spk):
            for t in TOKEN_RX.findall(text):
                if t in ("/", "//"):
                    if segs and segs[-1]["phrases"][-1]["words"]:
                        segs[-1]["phrases"][-1]["after"] = t
                        segs[-1]["phrases"].append({"words": [], "after": ""})
                elif not t.startswith("("):
                    seg(spk)["phrases"][-1]["words"].append(t)

        for t in TOKEN_RX.findall(s):
            if t.startswith("("):
                note = t[1:-1].strip()
                note_spk = speaker_of_note(note)
            elif t[0] in '"“':
                quote = t[1:-1]
                spk = overrides.get(("line", n)) or next((v for k, v in overrides.items() if k[0] == "text" and fold(quote).startswith(k[1])), None) or note_spk or "?"
                add_words(quote, spk)
            elif t in ("/", "//"):
                if segs and segs[-1]["phrases"][-1]["words"]:
                    segs[-1]["phrases"][-1]["after"] = t
                    segs[-1]["phrases"].append({"words": [], "after": ""})
            else:
                add_words(t, overrides.get(("line", n)) or (note_spk if note_spk and '"' not in s and "“" not in s else NARR))
        for sg in segs:
            sg["phrases"] = [p for p in sg["phrases"] if p["words"]]
        segs = [sg for sg in segs if sg["phrases"]]
        if segs:
            items.append({"kind": "line", "line": n, "segs": segs, "text": " ".join(w for sg in segs for p in sg["phrases"] for w in p["words"])})
    return items


def read_overrides(path):
    out = {}
    if not path:
        return out
    for raw in open(path, encoding="utf-8-sig"):
        s = raw.strip()
        if not s or s.startswith("#") or "=" not in s:
            continue
        k, v = s.rsplit("=", 1)
        k = k.strip().strip('"“”')
        out[("line", int(k)) if k.isdigit() else ("text", fold(k))] = v.strip().upper()
    return out


def check_report(items):
    unknown = []
    for it in items:
        if it["kind"] == "silence":
            print(f"  L{it['line']:<4} LẶNG {it['dur']:.1f}s  {it['text'][:70]}")
            continue
        for sg in it["segs"]:
            words = " / ".join(" ".join(p["words"]) for p in sg["phrases"])
            spk = sg["speaker"]
            if spk == "?":
                unknown.append(it["line"])
            print(f"  L{it['line']:<4} {spk:<9} {face_of(sg['note']):<11} {words[:80]}")
    spk = sorted({sg['speaker'] for it in items if it['kind'] == 'line' for sg in it['segs']})
    sil = [it for it in items if it["kind"] == "silence"]
    print(f"\n{sum(1 for it in items if it['kind'] == 'line')} lines, speakers: {', '.join(spk)}; {len(sil)} silent cards = {sum(i['dur'] for i in sil):.1f}s")
    if unknown:
        print(f"Quotes with no speaker (set them in --speakers as `<line>=NAME`): lines {', '.join(map(str, sorted(set(unknown))))}")
    return unknown


# ------------------------------------------------------------------ audio
def denoise(x: np.ndarray, sr: int, strength: float = 1.0) -> np.ndarray:
    """Light stationary noise reduction: high-pass 70 Hz, then a soft spectral gate from the quietest 10% of frames."""
    from scipy import signal
    x = signal.sosfilt(signal.butter(2, 70, "highpass", fs=sr, output="sos"), x).astype(np.float32)
    if strength <= 0:
        return x
    nper = 1024
    f, t, X = signal.stft(x, sr, nperseg=nper, noverlap=nper * 3 // 4)
    mag = np.abs(X)
    energy = mag.sum(axis=0)
    quiet = energy <= np.percentile(energy, 10)
    noise = mag[:, quiet].mean(axis=1, keepdims=True) if quiet.any() else np.percentile(mag, 10, axis=1, keepdims=True)
    gain = np.clip(1.0 - strength * 1.5 * noise / np.maximum(mag, 1e-9), 0.12, 1.0)
    gain = signal.convolve2d(gain, np.ones((3, 5)) / 15, mode="same", boundary="symm")  # smooth: no musical noise
    _, y = signal.istft(X * gain, sr, nperseg=nper, noverlap=nper * 3 // 4)
    return y[: len(x)].astype(np.float32)


def whisper_words(audio16, lang, model_name, vad=True):
    from faster_whisper import WhisperModel
    try:
        import torch
        device = "cuda" if torch.cuda.is_available() else "cpu"
    except Exception:
        device = "cpu"
    print(f"whisper '{model_name}' on {device}…")
    model = WhisperModel(model_name, device=device, compute_type="float16" if device == "cuda" else "int8")
    segs, _ = model.transcribe(audio16, language=lang, word_timestamps=True, vad_filter=vad, beam_size=5,
                               condition_on_previous_text=False)
    out = []
    for s in segs:
        for w in s.words or []:
            for tk in w.word.strip().split():
                if norm_tok(tk):
                    out.append({"w": tk, "n": norm_tok(tk), "f": fold(norm_tok(tk)), "start": float(w.start), "end": float(w.end)})
    return out


# ------------------------------------------------------------------ alignment
def _score(target, W, s, e):
    return difflib.SequenceMatcher(None, target, " ".join(w["f"] for w in W[s:e]), autojunk=False).ratio()


def best_window(toks_f, W, lo, hi, thr):
    """Readings of toks_f (folded tokens) inside W[lo:hi]: one (start, end, score) per reading, overlapping windows merged."""
    n = len(toks_f)
    if n == 0 or hi <= lo:
        return []
    target, heads = " ".join(toks_f), toks_f[:3]
    raw = []
    for s in range(lo, hi):
        f = W[s]["f"]
        if f not in heads and difflib.SequenceMatcher(None, f, heads[0]).ratio() < 0.5:
            continue
        best = None
        for L in range(max(1, n - 2), n + 3):
            e = s + L
            if e > hi:
                break
            sc = _score(target, W, s, e)
            if best is None or sc > best[2] + 1e-9:
                best = (s, e, sc)
        if best and best[2] >= thr:
            raw.append(best)
    out = []                                   # merge overlapping windows (same reading found from several starts)
    for c in sorted(raw):
        if out and c[0] < out[-1][1]:
            if c[2] > out[-1][2]:
                out[-1] = c
        else:
            out.append(c)
    return [refine(target, W, c, lo, hi) for c in out]


def refine(target, W, c, lo, hi):
    """Nudge both edges by up to 2 words to the best score (a misheard first/last word is kept when it raises the score)."""
    best = c
    for s in range(max(lo, c[0] - 2), c[0] + 3):
        for e in range(max(s + 1, c[1] - 2), min(hi, c[1] + 2) + 1):
            sc = _score(target, W, s, e)
            if sc > best[2] + 1e-9 or (abs(sc - best[2]) <= 1e-9 and e - s > best[1] - best[0]):
                best = (s, e, sc)
    return best


def phrase_units(items):
    """Every phrase (text between / and //) of every line, in script order."""
    return [p for it in items if it["kind"] == "line" for sg in it["segs"] for p in sg["phrases"]]


def align(items, W, thr):
    """Word-level global alignment of the whole script on the whole recording (in order).
    Extra recording words cost nothing BETWEEN phrases and cost a lot INSIDE a phrase, so a phrase is taken from one
    reading, and earlier readings are simply left out. Equal readings -> the later one (the last take).
    Words whisper misheard at a phrase edge are pulled in when they are glued to it; a phrase with no match at all
    takes the words left between its neighbours (score 0 -> CHECK)."""
    units = phrase_units(items)
    toks, first = [], []                    # script tokens (folded) and where each phrase starts
    for u, p in enumerate(units):
        first.append(len(toks))
        toks += [(u, fold(norm_tok(t))) for t in p["words"] if norm_tok(t)]
    N, n = len(toks), len(W)
    cache = {}

    def sim(x, y):
        k = (x, y)
        if k not in cache:
            r = 1.0 if x == y else difflib.SequenceMatcher(None, x, y).ratio()
            cache[k] = min(r, 0.75) - 0.45 + (0.03 if x == y else 0.0)
        return cache[k]

    V = np.full((N + 1, n + 1), -1e9)
    B = np.zeros((N + 1, n + 1), np.int8)   # 1 match, 2 skip recording word, 3 skip script token
    V[0, :] = 0.0
    for i in range(1, N + 1):
        u, x = toks[i - 1]
        inside = i < N and toks[i][0] == u  # the next script token belongs to the same phrase
        V[i, 0], B[i, 0] = V[i - 1, 0] - 0.2, 3
        skip = -0.3 if inside else 0.0
        for j in range(1, n + 1):
            best, how = V[i - 1, j] - 0.2, 3
            m = sim(x, W[j - 1]["f"])
            v = V[i - 1, j - 1] + m + 0.02 * (j / n) if m > 0 else -1e9
            if v > best:
                best, how = v, 1
            v = V[i, j - 1] + skip
            if v >= best:
                best, how = v, 2
            V[i, j], B[i, j] = best, how
    hit = [[] for _ in units]
    i, j = N, n
    while i > 0:
        how = B[i, j]
        if how == 1:
            hit[toks[i - 1][0]].append((j - 1, i - 1 - first[toks[i - 1][0]]))
            i, j = i - 1, j - 1
        elif how == 2:
            j -= 1
        else:
            i -= 1
    size = [(first[u + 1] if u + 1 < len(units) else N) - first[u] for u in range(len(units))]
    win = [None] * len(units)
    for u, h in enumerate(hit):
        if h:
            h.sort()
            win[u] = [h[0][0], h[-1][0] + 1, h[0][1], size[u] - 1 - h[-1][1]]   # s, e, tokens missing before / after
    glued = lambda a_, b_: W[b_]["start"] - W[a_]["end"] < 0.25
    for u, w in enumerate(win):             # pull in misheard edge words
        if not w:
            continue
        lo = next((win[k][1] for k in range(u - 1, -1, -1) if win[k]), 0)
        hi = next((win[k][0] for k in range(u + 1, len(units)) if win[k]), n)
        while w[2] > 0 and w[0] > lo and glued(w[0] - 1, w[0]):
            w[0], w[2] = w[0] - 1, w[2] - 1
        while w[3] > 0 and w[1] < hi and glued(w[1] - 1, w[1]):
            w[1], w[3] = w[1] + 1, w[3] - 1
    u = 0
    while u < len(units):                   # phrases with nothing matched
        if win[u]:
            u += 1
            continue
        k = u
        while k < len(units) and not win[k]:
            k += 1
        lo = win[u - 1][1] if u else 0
        hi = win[k][0] if k < len(units) else n
        need, free = sum(size[u:k]), hi - lo
        if free >= k - u and free <= 2 * need + 2:
            s = max(lo, hi - need)
            if hi - s < k - u:
                s = lo
            for q in range(u, k):
                take = max(1, min(hi - s - (k - q - 1), size[q]))
                win[q] = [s, s + take, -1, -1]
                s += take
        u = k
    used = set()
    for u, p in enumerate(units):
        p["retakes"] = []
        if not win[u]:
            p["match"] = None
            continue
        s, e = win[u][0], win[u][1]
        tf = " ".join(x for q, x in toks if q == u)
        p["match"] = (s, e, 0.0 if win[u][2] < 0 else round(_score(tf, W, s, e), 3))
        used.update(range(s, e))
    dropped, run, prev = 0, [], None
    for j in range(n + 1):                  # runs of unused words = what was dropped (re-reads, stumbles)
        if j < n and j not in used:
            run.append(j)
            continue
        if len(run) >= 3 and j < n:
            owner = next((p for p in units if p.get("match") and p["match"][0] >= j), None)
            if owner:
                owner["retakes"].append((round(W[run[0]]["start"], 2), round(W[run[-1]]["end"], 2)))
                dropped += 1
        run = []
    return dropped


def token_times(tokens, W, s, e):
    """Script tokens -> (start, end) inside W[s:e]; unmatched tokens interpolated."""
    a = [fold(norm_tok(t)) for t in tokens]
    b = [w["f"] for w in W[s:e]]
    sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
    times = [None] * len(tokens)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            w = W[s + blk.b + k]
            times[blk.a + k] = (w["start"], w["end"])
    n, i = len(tokens), 0
    t_lo, t_hi = W[s]["start"], W[e - 1]["end"]
    while i < n:
        if times[i]:
            i += 1
            continue
        j = i
        while j < n and not times[j]:
            j += 1
        t0 = times[i - 1][1] if i else t_lo
        t1 = times[j][0] if j < n else t_hi
        step = max(0.04, t1 - t0) / (j - i)
        for k in range(i, j):
            times[k] = (t0 + step * (k - i), t0 + step * (k - i + 1))
        i = j
    return times


# ------------------------------------------------------------------ main
def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--script", required=True)
    ap.add_argument("--audio", nargs="*", default=[], help="recording(s), joined in this order (a folder = its audio files by name)")
    ap.add_argument("--out-dir")
    ap.add_argument("--speakers", help="speaker overrides file (`<line>=NAME` or `<quote start>=NAME`)")
    ap.add_argument("--check", action="store_true", help="parse the script only")
    ap.add_argument("--quote-default", help="speaker for quotes the note and --speakers leave unnamed (else the run stops)")
    ap.add_argument("--lang", default="vi")
    ap.add_argument("--model", default="medium", help="faster-whisper model (medium for Vietnamese; small is faster, weaker)")
    ap.add_argument("--short", type=float, default=0.35, help="pause for /")
    ap.add_argument("--long", type=float, default=0.8, help="pause for //")
    ap.add_argument("--max-gap", type=float, default=0.0, help="inside a phrase, a recorded gap longer than this is cut (0 = keep as recorded)")
    ap.add_argument("--comma", type=float, default=0.25, help="pause put in place of a cut gap after a comma")
    ap.add_argument("--line-gap", type=float, default=0.3, help="pause after a line with no / or //")
    ap.add_argument("--reuse-whisper", action="store_true", help="reuse <out-dir>/whisper.json (same recordings; quick re-run after changing pauses)")
    ap.add_argument("--denoise", type=float, default=1.0, help="0 = off, 1 = light (default), 2 = strong")
    ap.add_argument("--no-vad", action="store_true", help="4.2.0: keep whispered lines (Whisper's voice filter drops very quiet speech); may add words in long silences")
    ap.add_argument("--match", type=float, default=0.62, help="minimum similarity for a line to count as read")
    a = ap.parse_args()

    items = parse_script(a.script, read_overrides(a.speakers))
    if a.quote_default:
        for it in items:
            for sg in it.get("segs", []):
                if sg["speaker"] == "?":
                    sg["speaker"] = a.quote_default.upper()
    unknown = check_report(items) if a.check or not a.audio else [it["line"] for it in items if it["kind"] == "line" for sg in it["segs"] if sg["speaker"] == "?"]
    if a.check or not a.audio:
        return
    if unknown:
        sys.exit(f"Quotes with no speaker on lines {sorted(set(unknown))}: add them to --speakers first (run --check to see them).")
    if not a.out_dir:
        sys.exit("--out-dir is required with --audio")
    os.makedirs(a.out_dir, exist_ok=True)

    files = []
    for p in a.audio:
        files += sorted(os.path.join(p, f) for f in os.listdir(p) if f.lower().endswith((".wav", ".mp3", ".m4a", ".flac", ".ogg", ".aac"))) if os.path.isdir(p) else [p]
    parts, gap = [], np.zeros(int(0.6 * SR), np.float32)
    for f in files:
        parts += [load_audio(f, SR), gap]
        print(f"recording: {f}  {len(parts[-2]) / SR:.1f}s")
    rec = np.concatenate(parts)
    rec = denoise(rec, SR, a.denoise)
    peak = float(np.abs(rec).max()) or 1.0
    rec = rec / peak * 0.89

    cache = os.path.join(a.out_dir, "whisper.json")
    if a.reuse_whisper and os.path.exists(cache):
        W = [{**w, "n": norm_tok(w["w"]), "f": fold(norm_tok(w["w"]))} for w in json.load(open(cache, encoding="utf-8"))]
        print(f"whisper: reusing {cache}")
    else:
        from scipy.signal import resample_poly
        W = whisper_words(resample_poly(rec, 1, 3).astype(np.float32), a.lang, a.model, vad=not a.no_vad)
    if not W:
        sys.exit("no speech found in the recording")
    save_json(cache, [{k: w[k] for k in ("w", "start", "end")} for w in W])
    print(f"whisper: {len(W)} words in {len(rec) / SR:.1f}s of audio")
    dropped = align(items, W, a.match)

    out, words, lines, sils, missing = [], [], [], [], []
    cursor = 0.0

    def push(chunk):
        nonlocal cursor
        out.append(chunk.astype(np.float32))
        cursor += len(chunk) / SR

    def silence(sec):
        if sec > 0:
            push(np.zeros(int(round(sec * SR)), np.float32))

    def cut(t0, t1):
        i0, i1 = max(0, int(t0 * SR)), min(len(rec), int(t1 * SR))
        c = rec[i0:max(i1, i0 + 1)].copy()
        f = min(int(0.012 * SR), len(c) // 2)
        if f:
            c[:f] *= np.linspace(0, 1, f)
            c[-f:] *= np.linspace(1, 0, f)
        return c

    pending = 0.0
    for it in items:
        if it["kind"] == "silence":
            silence(pending)
            pending = 0.0
            sils.append({"line": it["line"], "start": round(cursor, 3), "end": round(cursor + it["dur"], 3), "dur": it["dur"], "text": it["text"]})
            silence(it["dur"])
            continue
        for sg in it["segs"]:
            seg_start = None
            for p in sg["phrases"]:
                if not p.get("match"):
                    missing.append({"line": it["line"], "text": " ".join(p["words"])})
                    continue
                ps, pe, _ = p["match"]
                ptimes = token_times(p["words"], W, ps, pe)
                # cut edges: a little air, never into a neighbouring word of the recording
                t0, t1 = W[ps]["start"], W[pe - 1]["end"]
                prev_end = W[ps - 1]["end"] if ps > 0 else 0.0
                next_start = W[pe]["start"] if pe < len(W) else len(rec) / SR
                c0 = max(t0 - 0.10, (prev_end + t0) / 2) if prev_end < t0 else t0 - 0.03
                c1 = min(t1 + 0.20, (t1 + next_start) / 2) if next_start > t1 else t1 + 0.05
                silence(pending)
                seg_start = cursor if seg_start is None else seg_start
                # 6.1.x: hesitations inside a phrase (after a comma or mid-sentence) shrink to a comma pause
                pieces, k0 = [], 0
                for k in range(len(ptimes) - 1):
                    if a.max_gap and ptimes[k + 1][0] - ptimes[k][1] > a.max_gap:
                        pieces.append((k0, k + 1)); k0 = k + 1
                pieces.append((k0, len(ptimes)))
                for pi, (i0, i1) in enumerate(pieces):
                    a0 = c0 if pi == 0 else ptimes[i0][0] - 0.06
                    a1 = c1 if pi == len(pieces) - 1 else ptimes[i1 - 1][1] + 0.08
                    if pi:
                        silence(a.comma if p["words"][i0 - 1].rstrip().endswith((",", ";", ":")) else 0.08)
                    base = cursor - a0
                    push(cut(a0, a1))
                    for w, (ws, we) in zip(p["words"][i0:i1], ptimes[i0:i1]):
                        words.append({"word": w, "start": round(base + ws, 3), "end": round(base + we, 3), "speaker": sg["speaker"]})
                pending = {"/": a.short, "//": a.long}.get(p["after"], 0.12)
            if seg_start is not None:
                lines.append({"speaker": sg["speaker"], "start": round(seg_start, 3), "end": round(words[-1]["end"], 3),
                              "text": " ".join(w for p in sg["phrases"] for w in p["words"]), "note": sg["note"], "face": face_of(sg["note"]), "line": it["line"]})
        if not it["segs"][-1]["phrases"][-1]["after"]:
            pending = a.line_gap
    silence(max(pending, 0.4))

    vo = np.concatenate(out) if out else np.zeros(SR, np.float32)
    from scipy.io import wavfile
    wav = os.path.join(a.out_dir, "voiceover.wav")
    wavfile.write(wav, SR, (np.clip(vo, -1, 1) * 32767).astype(np.int16))
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", wav, "-b:a", "192k", os.path.join(a.out_dir, "voiceover.mp3")], check=True)
    save_json(os.path.join(a.out_dir, "words.json"), {"source": f"own_voice:{a.model}", "words": words})
    save_json(os.path.join(a.out_dir, "lines.json"), lines)
    save_json(os.path.join(a.out_dir, "silences.json"), sils)
    with open(os.path.join(a.out_dir, "script.txt"), "w", encoding="utf-8") as f:
        for L in lines:
            f.write(f"[{ts(L['start'])}] {L['speaker']}: {L['text']}\n")
    units = phrase_units(items)
    line_of = {id(p): it["line"] for it in items if it["kind"] == "line" for sg in it["segs"] for p in sg["phrases"]}
    report = {"recordings": files, "recorded_s": round(len(rec) / SR, 1), "voiceover_s": round(len(vo) / SR, 1),
              "phrases": len(units), "phrases_found": len(units) - len(missing), "retakes_dropped": dropped, "missing": missing,
              "silences": len(sils), "silence_s": round(sum(s["dur"] for s in sils), 1),
              "low_match": [{"line": line_of[id(p)], "score": p["match"][2], "text": " ".join(p["words"])} for p in units if p.get("match") and p["match"][2] < 0.75],
              "kept": [{"line": line_of[id(p)], "text": " ".join(p["words"]), "rec": [round(W[p["match"][0]]["start"], 2), round(W[p["match"][1] - 1]["end"], 2)],
                        "score": p["match"][2], "retakes_dropped_at": p.get("retakes", [])} for p in units if p.get("match")],
              "speakers": sorted({L["speaker"] for L in lines}), "settings": {k: getattr(a, k) for k in ("model", "short", "long", "line_gap", "max_gap", "comma", "denoise", "match")}}
    save_json(os.path.join(a.out_dir, "own_voice_report.json"), report)
    print(f"\nvoiceover {report['voiceover_s']}s from {report['recorded_s']}s recorded · phrases found {report['phrases_found']}/{len(units)}"
          f" · retakes dropped {dropped} · {len(sils)} silent cards ({report['silence_s']}s)")
    for m in missing:
        print(f"  MISSING L{m['line']}: {m['text'][:80]}")
    for m in report["low_match"]:
        print(f"  CHECK   L{m['line']} ({m['score']}): {m['text'][:80]}")
    print(f"-> {a.out_dir}")


if __name__ == "__main__":
    main()
