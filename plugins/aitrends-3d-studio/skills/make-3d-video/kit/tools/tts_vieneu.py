#!/usr/bin/env python3
"""3.2 Vietnamese voiceover with VieNeu-TTS v3 Turbo (code + weights Apache-2.0). Same outputs as tools/tts_chatterbox.py
(voiceover.wav/.mp3, words.json, lines.json, script.txt, tts_report.json, qc.json, chunks/), so the rest of the studio is unchanged.

Run with the VieNeu venv (references/install.md → Vietnamese):
  .venvs/vieneu/Scripts/python tools/tts_vieneu.py --script scripts/x_vi.txt --out-dir build_voice/x --preview 6
  .venvs/vieneu/Scripts/python tools/tts_vieneu.py --script ... --voices "NARRATOR=channel,MAI=preset:Ngọc Linh,AN=me.wav"

--voices values, per speaker:
  channel            the channel's Vietnamese narrator: a clone of channel/voices/narrator_vi_ref.wav (brand.json voice.vi.ref)
  preset:<name>      one of VieNeu's 25 preset voices (--list-voices), e.g. preset:Hải Đăng, preset:Ngọc Linh
  path/to/x.wav      a 3–10 s clip of one speaker, no music. Only clone a voice you have the right to use.
Runs on the CPU (ONNX), faster than real time, so the GPU stays free. Every chunk is transcribed back with faster-whisper
(Vietnamese): real word timings, and dropped or invented words are caught and the chunk is redone with another seed.
Numbers, %, $, x-times are spelled out in Vietnamese before synthesis; the script's own words stay in words.json for captions.
"""
from __future__ import annotations

import argparse, difflib, hashlib, json, os, re, subprocess, sys, time, unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.stdout.reconfigure(encoding="utf-8")
from tts import load_lexicon, parse_script, parse_voice_map  # noqa: E402
os.environ.setdefault("HF_HOME", os.path.join(os.path.expanduser("~"), ".cache", "huggingface"))   # VieNeu + Whisper models already live here
import tts_chatterbox as TC   # noqa: E402  (chunk_line, map_words, brand_voice)

ROOT = os.path.dirname(HERE)
D = "không một hai ba bốn năm sáu bảy tám chín".split()


def _under_1000(n: int, full: bool) -> str:
    h, r = divmod(n, 100)
    t, u = divmod(r, 10)
    out = []
    if h or full:
        out.append(f"{D[h]} trăm")
    if t == 0:
        if u:
            out.append(("linh " if (h or full) else "") + D[u])
    elif t == 1:
        out.append("mười" + ("" if u == 0 else " lăm" if u == 5 else " " + D[u]))
    else:
        out.append(f"{D[t]} mươi" + ("" if u == 0 else " mốt" if u == 1 else " tư" if u == 4 else " lăm" if u == 5 else " " + D[u]))
    return " ".join(out)


def spell_vi(n: int) -> str:
    """Vietnamese cardinal: 25 → hai mươi lăm, 105 → một trăm linh năm, 1.000.000 → một triệu."""
    if n == 0:
        return "không"
    parts, units, i = [], ["", "nghìn", "triệu", "tỷ"], 0
    groups = []
    while n:
        groups.append(n % 1000); n //= 1000
    for i in range(len(groups) - 1, -1, -1):
        g = groups[i]
        if g == 0:
            continue
        lower = i < len(groups) - 1   # not the leading group → keep "không trăm"/"linh"
        parts.append((_under_1000(g, lower) + (" " + units[i % 4] if i else "")).strip())
        if i >= 4:   # past tỷ: "nghìn tỷ"
            parts[-1] += " tỷ"
    return " ".join(parts)


def num_text(s: str) -> str:
    """'1.000' / '1,5' / '30' (Vietnamese separators) → words."""
    if re.fullmatch(r"\d{1,3}(\.\d{3})+", s):
        return spell_vi(int(s.replace(".", "")))
    if re.fullmatch(r"\d+,\d+", s):
        a, b = s.split(",")
        return f"{spell_vi(int(a))} phẩy {' '.join(D[int(c)] for c in b) if len(b) > 2 else spell_vi(int(b))}"
    if re.fullmatch(r"\d+", s):
        return spell_vi(int(s))
    return s


def normalize_vi(text: str, lex: dict) -> str:
    t = unicodedata.normalize("NFC", text)
    for k, v in lex.items():
        t = re.sub(rf"(?<!\w){re.escape(k)}(?!\w)", v, t)
    t = re.sub(r"\b(\d{1,2})[:h](\d{2})\b", lambda m: f"{spell_vi(int(m.group(1)))} giờ {spell_vi(int(m.group(2)))} phút", t)
    t = re.sub(r"\$\s?(\d[\d.,]*\d|\d)", lambda m: num_text(m.group(1)) + " đô la", t)
    t = re.sub(r"(\d[\d.,]*\d|\d)\s?%", lambda m: num_text(m.group(1)) + " phần trăm", t)
    t = re.sub(r"(\d[\d.,]*\d|\d)\s?[xX×](?=\W|$)", lambda m: "gấp " + num_text(m.group(1)) + " lần", t)
    t = re.sub(r"\bIQ\b", "ai kiu", t)
    t = re.sub(r"\d[\d.,]*\d|\d", lambda m: num_text(m.group(0)), t)
    t = re.sub(r"\.\.\.|…", ",", t)
    return t


def tokens_vi(text: str) -> list[str]:
    t = normalize_vi(text, {}).lower().replace("-", " ")
    return re.sub(r"[^\w' ]", " ", t).split()


TC.tokens = tokens_vi          # map_words() compares with these tokens
TC.normalize = lambda w, lex: normalize_vi(w, lex)


def main(argv=None):
    B = TC.brand_voice()
    V = B.get("vi", {})
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--script", required=True)
    p.add_argument("--out-dir", default="build_voice/x")
    p.add_argument("--voices", help="NARRATOR=channel,MAI=preset:Ngọc Linh,AN=me.wav")
    p.add_argument("--voice-map", help="JSON file {SPEAKER: voice}")
    p.add_argument("--narrator-voice", default="channel")
    p.add_argument("--channel-ref", default=os.path.join(ROOT, V.get("ref", "channel/voices/narrator_vi_ref.wav")))
    p.add_argument("--lexicon", help="file of 'word=how to say it' lines")
    p.add_argument("--temperature", type=float, default=float(V.get("temperature", 0.8)))
    p.add_argument("--seed", type=int, default=7)
    p.add_argument("--pace", type=float, default=float(V.get("pace", 1.0)), help="final time-stretch, pitch kept")
    p.add_argument("--sentence-pause", type=float, default=0.14)
    p.add_argument("--line-pause", type=float, default=0.32)
    p.add_argument("--max-chars", type=int, default=200)
    p.add_argument("--min-chars", type=int, default=24)
    p.add_argument("--tries", type=int, default=3)
    p.add_argument("--redo", default="")
    p.add_argument("--min-match", type=float, default=0.8, help="Whisper small mishears some Vietnamese tones; 0.8 keeps false alarms low")
    p.add_argument("--asr-model", default="small")
    p.add_argument("--preview", type=int, default=0)
    p.add_argument("--lines")
    p.add_argument("--no-mp3", action="store_true")
    p.add_argument("--no-watermark", action="store_true", help="VieNeu adds an inaudible watermark by default; keep it")
    p.add_argument("--accept-script-check", action="store_true", help="accepted for pipeline compatibility (the English script check is skipped for Vietnamese)")
    p.add_argument("--list-voices", action="store_true")
    a = p.parse_args(argv)

    import numpy as np, soundfile as sf
    from scipy.signal import resample_poly
    from vieneu import Vieneu
    from faster_whisper import WhisperModel
    tts = Vieneu()
    if a.list_voices:
        for _, n in tts.list_preset_voices(): print(n)
        return
    lines = parse_script(open(a.script, encoding="utf-8").read())
    speakers = {s for s, _, _ in lines}
    vmap = {"NARRATOR": a.narrator_voice}
    vmap.update(parse_voice_map(a.voices, a.voice_map))
    missing = sorted(speakers - set(vmap))
    if missing:
        sys.exit(f"No voice for: {', '.join(missing)}. Add with --voices NAME=channel|preset:<name>|clip.wav")
    lex = load_lexicon(a.lexicon)
    if a.lines:
        keep = {int(x) for x in a.lines.split(",")}; lines = [l for i, l in enumerate(lines) if i in keep]
    elif a.preview:
        lines = lines[: a.preview]
    cache = os.path.join(a.out_dir, "chunks"); os.makedirs(cache, exist_ok=True)
    SR = tts.sample_rate
    asr = WhisperModel(a.asr_model, device="cpu", compute_type="int8", cpu_threads=8)
    voices = {}

    def voice_kw(v: str) -> dict:
        if v.startswith("preset:"):
            return {"voice": voices.setdefault(v, tts.get_preset_voice(v[7:].strip()))}
        ref = a.channel_ref if v == "channel" else v
        if not os.path.exists(ref):
            sys.exit(f"voice clip not found: {ref}")
        return {"ref_audio": ref}

    def transcribe(w):
        w16 = resample_poly(w.astype(np.float32), 1, SR // 16000) if SR % 16000 == 0 else resample_poly(w.astype(np.float32), 16000, SR)
        segs, _ = asr.transcribe(w16, language="vi", beam_size=1, word_timestamps=True, vad_filter=False, condition_on_previous_text=False)
        return [(tk, float(x.start), float(x.end)) for seg in segs for x in (seg.words or []) for tk in tokens_vi(x.word)]

    def level(w):
        rms = float(np.sqrt((w ** 2).mean())) or 1e-4
        return np.clip(w * (0.1 / rms), -1, 1)

    chunks_audio, words, line_meta, qc, t = [], [], [], [], 0.0
    gap = lambda s: np.zeros(int(SR * s), dtype=np.float32)
    for li, (sp, note, txt) in enumerate(lines):
        v = vmap[sp]; l_start = t
        for ci, piece in enumerate(TC.chunk_line(txt, a.max_chars, a.min_chars)):
            say = normalize_vi(piece, lex)
            key = hashlib.sha1(json.dumps([say, v, a.temperature, a.seed, "vieneu3"]).encode()).hexdigest()[:16]
            wav_p, js_p = os.path.join(cache, key + ".wav"), os.path.join(cache, key + ".json")
            redo = any(r.strip() and r.strip().lower() in say.lower() for r in a.redo.split(","))
            if os.path.exists(wav_p) and os.path.exists(js_p) and not redo:
                w, _ = sf.read(wav_p, dtype="float32"); info = json.load(open(js_p, encoding="utf-8"))
            else:
                expect, best = tokens_vi(say), None
                for attempt in range(8 if redo else a.tries):
                    import random; random.seed(a.seed + attempt * 101); np.random.seed(a.seed + attempt * 101)
                    w = np.asarray(tts.infer(say, temperature=a.temperature, apply_watermark=not a.no_watermark, **voice_kw(v)), dtype=np.float32)
                    heard = transcribe(w)
                    match = difflib.SequenceMatcher(a=expect, b=[h[0] for h in heard], autojunk=False).ratio() if heard else 0.0
                    extra = max(0, len(heard) - len(expect)); dur = len(w) / SR; wps = len(expect) / max(dur, 0.1)
                    sane = 1.5 <= wps <= 7.5 or len(expect) <= 3
                    score = match - 0.02 * extra - (0 if sane else 0.25)
                    if best is None or score > best[0]: best = (score, w, heard, match, attempt, wps)
                    if match >= a.min_match and extra <= 1 and sane: break
                _, w, heard, match, attempt, wps = best
                w = level(w).astype(np.float32)
                info = {"heard": heard, "match": round(match, 3), "attempt": attempt, "wps": round(wps, 2)}
                sf.write(wav_p, w, SR); json.dump(info, open(js_p, "w", encoding="utf-8"), ensure_ascii=False)
            heard = [tuple(h) for h in info["heard"]]; dur = len(w) / SR; ow = piece.split()
            for wd, (s, e) in zip(ow, TC.map_words(ow, heard, dur, lex)):
                words.append({"word": wd, "start": round(t + s, 3), "end": round(t + min(e, dur), 3), "speaker": sp})
            qc.append({"line": li, "chunk": ci, "speaker": sp, "start": round(t, 2), "dur": round(dur, 2), "match": info["match"],
                       "attempt": info["attempt"], "wps": info["wps"], "text": piece, "heard": " ".join(h[0] for h in heard)})
            chunks_audio += [w, gap(a.sentence_pause)]; t += dur + a.sentence_pause
            flag = "" if info["match"] >= a.min_match else "  <-- CHECK"
            print(f"[{li + 1}/{len(lines)}.{ci + 1}] {sp:<11} {t:7.1f}s match={info['match']:.2f} try={info['attempt'] + 1} {piece[:52]}{flag}", flush=True)
        line_meta.append({"i": li, "speaker": sp, "note": note, "voice": v, "start": round(l_start, 3), "end": round(t - a.sentence_pause, 3), "text": txt})
        chunks_audio.append(gap(a.line_pause)); t += a.line_pause

    full = np.concatenate(chunks_audio); full = (full * (0.891 / (float(np.abs(full).max()) or 1))).astype(np.float32)
    wav = os.path.join(a.out_dir, "voiceover.wav")
    if abs(a.pace - 1) > 1e-3:
        raw = os.path.join(a.out_dir, "voiceover_raw.wav"); sf.write(raw, full, SR)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", f"atempo={a.pace}", wav], check=True)
        for x in words: x["start"], x["end"] = round(x["start"] / a.pace, 3), round(x["end"] / a.pace, 3)
        for m in line_meta: m["start"], m["end"] = round(m["start"] / a.pace, 3), round(m["end"] / a.pace, 3)
        t /= a.pace
    else:
        sf.write(wav, full, SR)
    if not a.no_mp3:
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-b:a", "192k", os.path.join(a.out_dir, "voiceover.mp3")], check=True)
    J = lambda n, o: json.dump(o, open(os.path.join(a.out_dir, n), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    J("words.json", {"words": words}); J("lines.json", line_meta); J("qc.json", qc)
    open(os.path.join(a.out_dir, "script.txt"), "w", encoding="utf-8").write("\n".join(f"{m['speaker']}: {m['text']}" for m in line_meta) + "\n")
    bad = [q for q in qc if q["match"] < a.min_match]
    wpm = round(len(words) / max(t, 1) * 60)   # Vietnamese: one "word" = one syllable
    lo, hi = V.get("targetWpm", [190, 240])
    hint = round(a.pace * ((lo + hi) / 2) / max(wpm, 1), 3) if not (lo <= wpm <= hi) else None
    J("tts_report.json", {"duration_s": round(t, 2), "lines": len(line_meta), "words": len(words), "wpm": wpm, "wpm_target": [lo, hi], "pace_hint": hint,
                          "voices": {s: vmap[s] for s in sorted(speakers)}, "pace": a.pace, "chunks": len(qc), "chunks_below_match": len(bad), "lang": "vi",
                          "model": "VieNeu-TTS v3 Turbo (Apache-2.0" + (", with its audio watermark)" if not a.no_watermark else ")")})
    m, s = divmod(int(t), 60)
    print(f"\nDone: {wav} ({m}:{s:02d}), {len(words)} syllables, {len(qc)} chunks, {len(bad)} below match {a.min_match}.")
    print(f"Pace: {wpm} syllables/min (target {lo}-{hi})." + (f" Re-run with --pace {hint} (cached chunks are reused)." if hint else ""))
    for q in bad:
        print(f"  line {q['line']} ({q['speaker']}) match {q['match']}\n    said : {q['text']}\n    heard: {q['heard']}")
    print(f"RESULT {'ok' if not bad else 'check'} {m}:{s:02d} {len(qc)} chunks, {len(bad)} below match, {wpm} syl/min")


if __name__ == "__main__":
    main()
