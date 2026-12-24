"""audio/mix.py — build the soundtrack (voice + music + SFX + ambience), duck, master, and mux.

  python audio/mix.py --project projects/my-video [--video build/video_silent.mp4] [--no-music] [--no-sfx] [--upscale 1440p|2160p]

Reads config.json and story/shots.json:
  shot "sfx":  [{"at": 0.2, "name": "whoosh", "gain": -8, "dur": 0.7, "seed": 3, "pitch": 1.0}]  (at = seconds from shot start;
               name may also be a path to your own .wav/.mp3 relative to the project)
  shot "amb":  {"name": "rain", "gain": -20}   ambience bed looped under that shot (0.4 s fades)
  story "music": plan for audio/music.py  (or config.music.file = your own track, looped/trimmed)
  shot "scare": {"kind": "face", "duck": 0.8} (plan.txt scare=): music and ambience drop to silence for `duck` s before the cut (voice untouched)
  config.music.mode: "accent" (default: music only where story.music says; none given = hook + climax) | "bed" (one bed over everything)
Ducking: music −6 dB and ambience −4 dB while the narrator speaks, recovering quickly in the pauses (config.music.duckDb / releaseS). Master: loudness-normalised to config.loudness (default −14 LUFS).
Outputs build/mix.wav and, if the silent video exists, out/<title>.mp4 (AAC 48 kHz, 384 kb/s for quality high/max).
--upscale (or config "export": {"upscale": "1440p"}) re-encodes the picture to 1440p/4K with lanczos: YouTube then serves
its higher-bitrate VP9/AV1 encodes, so even 1080p viewers get a sharper image. Rendering stays at the project resolution.
"""
import argparse, json, os, re, subprocess, sys
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8", errors="replace")   # 4.3.0: accented names never crash a cp1252 console
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "tools"))
from dsp import SR, secs, db, rms_db, place, write_wav, as_stereo, lp
from common import load_audio
import giat as GI
import sfx as SFX
import music as MUSIC


def envelope(x, att=0.03, rel=0.45):
    """smoothed voice level 0..1 used to duck the music."""
    mono = np.abs(x).mean(axis=1) if x.ndim == 2 else np.abs(x)
    hop = secs(0.01); frames = np.sqrt(np.add.reduceat(mono ** 2, np.arange(0, len(mono), hop)) / hop)
    lv = np.clip((20 * np.log10(frames + 1e-9) + 50) / 30, 0, 1)
    out = np.zeros_like(lv); a, r = np.exp(-0.01 / att), np.exp(-0.01 / rel); v = 0.0
    for i, s in enumerate(lv):
        v = a * v + (1 - a) * s if s > v else r * v + (1 - r) * s; out[i] = v
    return np.repeat(out, hop)[: len(mono)]


def load_any(path, sr=SR):
    return load_audio(path, sr, mono=False)


def nen_lien(shots, n, tao, mep=2.0, noi=0.8):
    """7.4.0 ambience as ONE continuous bed. Until 7.3.2 every shot restarted its loop from the first second (a cut every 2.4 s = the crickets hiccup
    every 2.4 s). Now shots in a row with the same amb share one loop (2 s crossfaded seam), only the level moves (0.4 s); a change of bed is a
    `noi` s crossfade over the cut. The loop position follows the video clock, so a bed that comes back does not start at its beginning again.
    tao(amb) -> the bed's samples. Returns (bed, number of runs)."""
    bed = np.zeros((n, 2), np.float32); runs = []
    for s in shots:
        am = s.get("amb")
        if not am: continue
        k = (am["name"], am.get("seed", 1)); g = db(am.get("gain", -20)); r = runs[-1] if runs else None
        if r and r["k"] == k and abs(r["b"] - s["start"]) < .05: r["b"] = s["end"]; r["g"].append((s["start"], g))
        else: runs.append(dict(k=k, a=s["start"], b=s["end"], g=[(s["start"], g)], am=am))
    kho = {}
    for i, r in enumerate(runs):
        if r["k"] not in kho:
            x = as_stereo(tao(r["am"])).astype(np.float32); c = min(secs(.3), len(x) // 8); x = x[c:len(x) - c]; m = min(secs(mep), len(x) // 3)   # drop the fades baked into the recording
            w = np.sin(np.linspace(0, np.pi / 2, m))[:, None].astype(np.float32); y = x[: len(x) - m].copy(); y[:m] = y[:m] * w + x[len(x) - m:] * w[::-1]; kho[r["k"]] = y
        y = kho[r["k"]]; ke = i and abs(runs[i - 1]["b"] - r["a"]) < .05; sau = i + 1 < len(runs) and abs(runs[i + 1]["a"] - r["b"]) < .05
        a, b = max(0, secs(r["a"] - (noi / 2 if ke else 0))), min(n, secs(r["b"] + (noi / 2 if sau else 0)))
        if b - a < 8: continue
        seg = y[np.arange(a, b) % len(y)].copy(); t = np.arange(a, b) / SR; tx, gx = [], []
        for j, (t0, g) in enumerate(r["g"]): tx += [t0 - .2, t0 + .2] if j else [t0]; gx += [r["g"][j - 1][1], g] if j else [g]
        seg *= np.interp(t, np.maximum.accumulate(tx), gx)[:, None].astype(np.float32)
        for dau, chong in ((True, ke), (False, sau)):
            f = min(secs(noi if chong else .4), len(seg) // 2); w = np.linspace(0, 1, f); w = np.sin(w * np.pi / 2) if chong else w
            if dau: seg[:f] *= w[:, None]
            else: seg[len(seg) - f:] *= w[::-1][:, None]
        bed[a:b] += seg
    return bed, len(runs)


def vang(x, dai, sang, hat, tre=.032):
    """7.4.0 reverb: a decaying noise tail plus a few early reflections. dai = seconds to -60 dB, sang = low-pass Hz, tre = delay before it starts"""
    from scipy import signal
    r = np.random.default_rng(hat); m = secs(dai * 1.15); t = np.arange(m) / SR; h = r.standard_normal((m, 2)) * np.exp(-6.9 * t / dai)[:, None]
    for o in (signal.butter(2, 240, "hp", fs=SR, output="sos"), signal.butter(2, sang, "lp", fs=SR, output="sos")): h = signal.sosfilt(o, h, axis=0)
    som = np.zeros((m, 2))
    for i in range(9): som[secs(.004 + .009 * i + r.random() * .006), i % 2] += .8 * .78 ** i * (1 if i % 3 else -1)
    h = h / np.sqrt((h ** 2).sum(0)) + .30 * som / np.sqrt((som ** 2).sum(0)); h = np.concatenate([np.zeros((secs(tre), 2)), h])
    return np.stack([signal.oaconvolve(x[:, c], h[:, c]) for c in (0, 1)], 1)[: len(x)].astype(np.float32)


def giong_vang(voice, shots, cfg):
    """7.4.0 the voice in a space, not dry in the ear. On by itself in a horror film ("kinhDi": true), config "vang": {"muc": 0.2, "dai": 2.1} or false.
    Measured on the approved trial: the tail is 20 / 26 / 35 dB under the voice after 0.1 / 0.3 / 0.6 s.
    A shot with "giong": "xa" (plan.txt giong=xa) is a voice in someone's head (memory, a dead person): narrow, half dry, long tail."""
    v = cfg.get("vang", bool(cfg.get("kinhDi"))); xa = [s for s in shots if s.get("giong") == "xa"]
    if not v and not xa: return voice
    n = len(voice); w = np.zeros((n, 1), np.float32); t = np.arange(n) / SR
    for s in xa: a, b = secs(s["start"]), min(n, secs(s["end"])); w[a:b, 0] = np.maximum(w[a:b, 0], np.clip(np.minimum((t[a:b] - s["start"]) / .05, (s["end"] - t[a:b]) / .05), 0, 1))
    gan = voice * (1 - w); ra = gan.copy()
    if v: o = v if isinstance(v, dict) else {}; ra += vang(gan, float(o.get("dai", 2.1)), 4600, 5) * float(o.get("muc", .20)); print(f"voice reverb: {o.get('muc', .20)} wet, {o.get('dai', 2.1)} s" + (f", {len(xa)} shot(s) as a far voice" if xa else ""))
    if xa:
        from scipy import signal
        f = signal.sosfilt(signal.butter(2, [300, 3000], "bp", fs=SR, output="sos"), voice * w, axis=0).astype(np.float32); ra += .5 * f + .95 * vang(f, 2.6, 3200, 4, .045)
    return ra


def _probe(path, entries):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", entries, "-of", "json", path], capture_output=True, text=True)
    return json.loads(r.stdout or "{}")

def verify_final(out, total, cfg, upscaled=False):
    """1.0.6: check the muxed MP4 before it is delivered: video and audio present, duration equals the story,
    frame rate as configured. Exits 1 on any failure, so a bad file is never reported as done."""
    problems = []
    info = _probe(out, "format=duration:stream=codec_type,codec_name,avg_frame_rate,width,height")
    streams = info.get("streams", [])
    vids = [x for x in streams if x.get("codec_type") == "video"]; auds = [x for x in streams if x.get("codec_type") == "audio"]
    if not vids: problems.append("no video stream")
    if not auds: problems.append("no audio stream")
    dur = float((info.get("format") or {}).get("duration", 0) or 0)
    if abs(dur - float(total)) > 0.15: problems.append(f"duration {dur:.2f}s differs from the story's {float(total):.2f}s")
    if vids and not upscaled and cfg.get("fps"):
        num, _, den = (vids[0].get("avg_frame_rate") or "0/1").partition("/")
        fps = float(num) / float(den or 1) if float(den or 1) else 0
        if abs(fps - float(cfg["fps"])) > 0.5: problems.append(f"frame rate {fps:.2f} fps, config says {cfg['fps']}")
    if problems:
        print("FINAL FILE CHECK FAILED: " + "; ".join(problems)); sys.exit(1)
    print(f"final file check: {dur:.2f}s, video + audio present" + (", fps as configured" if vids and not upscaled else ""))


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--project", required=True); ap.add_argument("--wav-only", action="store_true", help="build/mix.wav only, no mux"); ap.add_argument("--video"); ap.add_argument("--no-music", action="store_true"); ap.add_argument("--no-sfx", action="store_true"); ap.add_argument("--no-music-cache", action="store_true", help="4.4.0: rebuild build/music.wav even when unchanged"); ap.add_argument("--out"); ap.add_argument("--upscale", choices=["1440p", "2160p", "none"]); ap.add_argument("--encoder", choices=["auto", "x264", "nvenc"], default=None); ap.add_argument("--force", action="store_true", help="mux even if the render reported shot errors")
    a = ap.parse_args(); P = a.project
    cfg = json.load(open(os.path.join(P, "config.json"), encoding="utf-8")); story = json.load(open(os.path.join(P, "story", "shots.json"), encoding="utf-8"))
    total = max(story.get("duration") or 0, story["shots"][-1]["end"]); n = secs(total)   # 4.3.0: same rule as engine/player.js
    if cfg.get("voiceover"): voice = load_any(os.path.join(P, cfg["voiceover"]))
    else: voice = np.zeros((n, 2), np.float32); print("no voiceover in config.json: ambience, SFX and music only")   # 5.6.0: a picture trial before the voice is recorded
    voice = np.concatenate([voice, np.zeros((max(0, n - len(voice)), 2), np.float32)])[:n]
    # 4.5.0 redub: a shot re-uses one recorded take of a word, so both "Dạ" are the SAME sound (tập 2 scene 29).
    #   shot "redub": [{"at": 3.1, "from": 61.24, "dur": 0.42}]  (at = seconds from the shot start, from = global seconds of the take)
    src_voice = voice.copy(); nred = 0
    for s in story["shots"]:
        for r in s.get("redub", []) or []:
            d = secs(float(r["dur"])); a0 = secs(s["start"] + float(r["at"])); f0 = secs(float(r["from"])); f = min(secs(0.012), d // 4)
            if d <= 0 or a0 + d > n or f0 + d > n: continue
            seg = src_voice[f0:f0 + d].copy(); seg[:f] *= np.linspace(0, 1, f)[:, None]; seg[-f:] *= np.linspace(1, 0, f)[:, None]
            voice[a0:a0 + d] = seg + voice[a0:a0 + d] * np.concatenate([np.linspace(1, 0, f), np.zeros(d - 2 * f), np.linspace(0, 1, f)])[:, None]; nred += 1
    if nred: print(f"redub: {nred} word(s) replaced by the same take")
    # 4.5.0 hush: a deliberate silence. shot "hush": [{"at": 1.0, "dur": 3.0, "keep": ["nuoc_u"], "voice": true}]
    #   music + ambience + SFX go to 0 (50 ms ramps) for dur; names in keep still play; "voice": false mutes the voice too.
    hush_gate = np.ones((n, 1), np.float32); voice_gate = np.ones((n, 1), np.float32); hush_keep = []
    def _gate(arr, a0, a1, r=secs(0.05)):
        a0, a1 = max(0, a0), min(n, a1); arr[a0:a1] = 0
        if a0 > 0: b0 = max(0, a0 - r); arr[b0:a0, 0] = np.minimum(arr[b0:a0, 0], np.linspace(1, 0, a0 - b0))
        if a1 < n: b1 = min(n, a1 + r); arr[a1:b1, 0] = np.minimum(arr[a1:b1, 0], np.linspace(0, 1, b1 - a1))
    for s in story["shots"]:
        hs = s.get("hush"); hs = [hs] if isinstance(hs, dict) else (hs or [])
        for h in hs:
            a0 = secs(s["start"] + float(h.get("at", 0))); a1 = a0 + secs(float(h.get("dur", s["end"] - s["start"])))
            _gate(hush_gate, a0, a1); hush_keep += [(a0, a1, k) for k in h.get("keep", [])]
            if h.get("voice") is False: _gate(voice_gate, a0, a1)
    if (hush_gate < 1).any(): print(f"hush: {float((hush_gate < 0.5).sum()) / SR:.1f}s of deliberate silence")
    voice *= voice_gate
    if cfg.get("masterGiat") and np.any(np.abs(voice).mean(1) > db(-40)):   # 7.2.0: a trial without a voice skips this; only the voice is compressed (its loudest words must stay under the scare); the beds keep their distance
        v0 = rms_db(voice[np.abs(voice).mean(1) > db(-40)]); k = -15 - v0; t0, t1 = [os.path.join(P, "build", f"giong_{x}.wav") for x in "ab"]; write_wav(t0, voice)
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", t0, "-af", f"volume={k:.2f}dB,acompressor=threshold=-15dB:ratio=6:attack=3:release=120:makeup=1,volume={2.5 - k:.2f}dB", "-ar", str(SR), "-c:a", "pcm_f32le", t1], check=True)
        w = load_any(t1)[:n]; voice = np.concatenate([w, np.zeros((n - len(w), 2), np.float32)])
    v_rms = rms_db(voice[np.abs(voice).mean(1) > db(-40)]) if np.any(np.abs(voice).mean(1) > db(-40)) else -20
    mcfg0 = cfg.get("music", {}) or {}
    env = envelope(voice, rel=float(mcfg0.get("releaseS", 0.16)))
    env_nen = envelope(voice, att=0.25, rel=0.9)   # 7.4.0: the ambience moves slowly under the voice, it does not pump between two words
    mix = giong_vang(voice, story["shots"], cfg)
    scare_gate = np.ones((n, 1), np.float32)   # 7.4.0: before a hit the beds WITHDRAW, they are not cut off: 1.8 s down to 10%, then almost nothing (1.5%, not digital zero) for the last `duck` s, back over 2.6 s
    hits_gate = np.ones((n, 1), np.float32); danh = GI.danh(story["shots"])   # the same near-silence for the side sounds; the hit itself plays untouched
    scares = [s for s in story["shots"] if GI.kieu(s) in GI.THAT]   # 7.3.0: silence before the HIT (scare.at), not before the cut; helpers (hut, mat, nen) keep the night sound
    after = np.ones((n, 1), np.float32)
    for s, th in [(s, t) for s in scares for t in GI.gio(s)]:
        d = float((s["scare"] or {}).get("duck", 0.8)); i0, i1 = secs(max(0, th - d - 2.1)), min(n, secs(th + 4.2)); t = np.arange(i0, i1) / SR
        scare_gate[i0:i1, 0] = np.minimum(scare_gate[i0:i1, 0], np.interp(t, [th - d - 1.8, th - d - .15, th - d + .2, th, th + .02, th + 1.6, th + 4.2], [1, .10, .015, .015, .10, .10, 1]))
        hits_gate[i0:i1, 0] = np.minimum(hits_gate[i0:i1, 0], np.interp(t, [th - d - .15, th - d + .2, th - .03, th - .01], [1, .015, .015, 1]))
    if scares: print(f"scares: {len(scares)} (beds and side sounds withdraw before each hit, near silence for the last moment, slow return)")
    # ---- music
    mcfg = cfg.get("music", {}) or {}
    if story.get("music") == []: print("music: the plan says off for the whole video")
    elif mcfg.get("enabled", True) and not a.no_music:
        if mcfg.get("file"):
            mus = load_any(os.path.join(P, mcfg["file"]))
            reps = int(np.ceil(n / len(mus))); mus = np.concatenate([mus] * reps)[:n]
            k = secs(3); mus[-k:] *= np.linspace(1, 0, k)[:, None]
        else:
            path = os.path.join(P, "build", "music.wav")
            plan = story.get("music") or MUSIC.default_plan(total, mcfg.get("mode", "accent"), story["shots"])
            print(f"generating music{' (instruments: ' + mcfg['instruments'] + ')' if mcfg.get('instruments') else ''}: {len(plan)} section(s) — " + ", ".join(f"{s['mood']}@{s.get('intensity', .5)}" for s in plan))
            # 4.4.0: the score takes ~17 min for 11 minutes of video and was rebuilt on every mix (me-doa-1: twice). Re-use build/music.wav
            # when the plan, length, seed, key, instruments and audio/music.py are unchanged (build/music.key); --no-music-cache rebuilds.
            import hashlib
            src = open(MUSIC.__file__, "rb").read()
            key = hashlib.sha1(json.dumps([plan, round(total, 3), mcfg.get("seed", 1), mcfg.get("key"), mcfg.get("instruments"), SR], sort_keys=True, default=str).encode() + src).hexdigest()
            kpath = path[:-4] + ".key"
            if not a.no_music_cache and os.path.exists(path) and os.path.exists(kpath) and open(kpath).read().strip() == key:
                print("music unchanged: re-using build/music.wav"); mus = load_any(path)
            else:
                mus = MUSIC.render_score(plan, total, mcfg.get("seed", 1), mcfg.get("key"), mcfg.get("instruments")); write_wav(path, mus)
                open(kpath, "w").write(key); mus = load_any(path)   # same samples whether cached or not
        mus = as_stereo(mus)[:n]; mus = np.concatenate([mus, np.zeros((n - len(mus), 2), np.float32)])
        mus *= db(v_rms + mcfg.get("gainDb", -15) - MUSIC.active_rms_db(mus))   # silence between sections must not boost the music that plays
        mus *= db(float(mcfg.get("duckDb", -6)) * env)[:, None]
        mus *= scare_gate * hush_gate; mix += mus
    # ---- sfx + ambience
    scfg = cfg.get("sfx", {}) or {}
    if scfg.get("enabled", True) and not a.no_sfx:
        hits = np.zeros((n, 2), np.float32); keep = np.zeros((n, 2), np.float32); cu_danh = np.zeros((n, 2), np.float32); nen_ds = []
        cues = []
        # 4.9 P6: village shots never get traffic (horns, motorbikes, the Ha Noi street / rain beds): dropped here with a line, even if a plan asked
        from rural import URBAN, town_sounds
        for s in story["shots"]:
            drop = town_sounds(s)
            if drop:

                print(f"  village shot {s['id']}: town sound(s) {', '.join(drop)} dropped"); s = {**s, "sfx": [c for c in s.get("sfx", []) or [] if c.get("name") not in URBAN]}
                if s.get("amb") and s["amb"].get("name") in URBAN: s.pop("amb")
            for c in s.get("sfx", []) or []: cues.append({**c, "t": s["start"] + float(c.get("at", 0))})
            nen_ds.append(s)
        bed, nr = nen_lien(nen_ds, n, lambda am: SFX.make(am["name"], dur=600.0 if am["name"] in SFX.REAL else max(6.0, SFX.LIB.get(am["name"], {}).get("dur", 6.0)), seed=am.get("seed", 1)))   # a real recording plays whole (2 minutes), not a 20 s slice
        lan = {}
        for c in story.get("sfx", []) or []: cues.append({**c, "t": float(c["t"])})
        for c in cues:
            nm = c["name"]
            if re.search(r"\.(wav|mp3|ogg|flac|m4a)$", nm, re.I): snd = load_any(os.path.join(P, nm))
            else: lan[nm] = lan.get(nm, 0) + 1; snd = SFX.make(nm, dur=c.get("dur"), seed=c.get("seed") or (lan[nm] if SFX.REAL.get(nm, {}).get("doan") else None), pitch=c.get("pitch"))   # 7.4.0: a repeated real sound takes its next recording
            ct = secs(c["t"]); kept = any(a0 - secs(0.05) <= ct < a1 and k == nm for a0, a1, k in hush_keep)
            place(keep if kept else cu_danh if any(-.06 <= c["t"] - th <= .06 for th in danh) else hits, snd, ct, db(c.get("gain", -8)))
        bed *= db(float(scfg.get("ambDuckDb", -3)) * env_nen)[:, None] * scare_gate * hush_gate
        hits = (hits * hits_gate + cu_danh) * hush_gate + keep
        used = [c["name"] for c in cues] + [s["amb"]["name"] for s in story["shots"] if s.get("amb")]
        cr = SFX.credits(used)   # 4.6.0: real field recordings (CC-BY) must be credited in the video description
        if cr:
            open(os.path.join(P, "story", "CREDITS_AM_THANH.txt"), "w", encoding="utf-8").write("Âm thanh thu thật (Freesound):\n" + "\n".join(cr) + "\n")
            print(f"real recordings used: {len(cr)} -> story/CREDITS_AM_THANH.txt (paste into the video description)")
        # 4.5.0 muffle: heard through water (shot "muffle": 700 = low-pass Hz on ambience + SFX of that shot, or {"hz": 700, "voice": false})
        for s in story["shots"]:
            mu = s.get("muffle")
            if not mu: continue
            hz = float(mu.get("hz", 700) if isinstance(mu, dict) else mu); a0, a1 = secs(s["start"]), min(n, secs(s["end"]))
            pad = secs(0.3); b0 = max(0, a0 - pad)
            for arr in (bed, hits):
                seg = lp(arr[b0:a1], hz, 4); k = np.ones((a1 - b0, 1), np.float32); k[: a0 - b0, 0] = np.linspace(0, 1, a0 - b0) if a0 > b0 else k[: a0 - b0, 0]
                arr[b0:a1] = arr[b0:a1] * (1 - k) + seg * k * 1.4
        g = db(scfg.get("gainDb", -6) + (v_rms + 18))   # SFX levels are relative to the voice level
        mix += (hits + bed) * g
        print(f"sfx: {len(cues)} cue(s) ({len(cues) / total * 60:.0f} a minute), ambience on {sum(1 for s in story['shots'] if s.get('amb'))} shot(s) as {nr} continuous bed(s)")
    # ---- master: gentle high-pass, soft clip, loudness normalise with ffmpeg
    mix = mix - lp(mix, 25)
    peak = np.abs(mix).max()
    if peak > 0.95: mix = np.tanh(mix / peak * 1.2) / np.tanh(1.2) * 0.95
    raw = os.path.join(P, "build", "mix_raw.wav"); write_wav(raw, mix)
    out_wav = os.path.join(P, "build", "mix.wav"); lufs = cfg.get("loudness", -14)
    mg = cfg.get("masterGiat")   # {"tu": 729.8, "them": 8}: one-pass loudnorm rides the gain down on a jump scare; here: fixed gain + gentle compressor + limiter, the scare gets `them` dB more. Off unless config asks
    if mg:
        do = lambda f: float([l.split()[1] for l in subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace").stderr.splitlines() if l.strip().startswith("I:")][-1])
        dich = float(mg.get("lufs", -14.5)); v0 = dich - do(raw); sau = 0.0
        if mg.get('doan') == 'scare': mg['doan'] = [[round(t, 2), round(t + 1.0, 2)] for t in GI.danh(story['shots'])]   # 7.2.0: every scare= shot
        khi = '+'.join(f'between(t,{x},{y})' for x, y in mg['doan']) if mg.get('doan') else '0' if mg.get('doan') == [] else f"gte(t,{float(mg['tu'])})"   # doan: several jump scares, [[from, to], ...] (me-doa-4); 7.3.1 [] = only quiet scares (im, giong): nothing is lifted
        for _ in range(4):
            subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", raw, "-af", f"volume={v0:.2f}dB,volume={sau:.2f}dB,volume={float(mg.get('them', 8))}dB:enable='{khi}',alimiter=limit=0.79:attack=3:release=80:level=0", "-ar", str(SR), out_wav], check=True)
            e = dich - do(out_wav)
            if abs(e) < 0.2: break
            sau += e
    else: subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", raw, "-af", f"loudnorm=I={lufs}:TP=-1.5:LRA=11", "-ar", str(SR), out_wav], check=True)
    print(f"wrote {out_wav}  ({total:.1f}s, target {lufs} LUFS)")
    if a.wav_only: return print('RESULT ok mix.wav only (7.2.0: measure it with audio/can_tieng.py --do before the render)')
    video = a.video or os.path.join(P, "build", "video_silent.mp4")
    # 1.0.6: a render that reported shot errors or missing scenes is not muxed unless --force
    rs = os.path.join(P, "build", "render_status.json")
    if os.path.exists(rs) and not a.force:
        st = json.load(open(rs, encoding="utf-8"))
        if st.get("gate"): sys.exit(f"the gate stopped this picture ({st['gate']}): fix the shots and re-render, or mux with --force")
        if not st.get("ok", True): sys.exit(f"render reported {len(st.get('shotErrors', []))} shot error(s): fix the shots and re-render, or mux with --force")
    if os.path.exists(video):
        safe = re.sub(r"[^\w\- ]+", "", cfg.get("title") or "video").strip().replace(" ", "_") or "video"
        out = a.out or os.path.join(P, "out", f"CHUA_QUA_CONG_{safe}.mp4");   # 5.6.0: tools/gate.py --send gives it its real name
        os.makedirs(os.path.dirname(out), exist_ok=True)
        q = cfg.get("quality", "high"); abr = "384k" if q in ("high", "max") else "192k"
        up = a.upscale or (cfg.get("export") or {}).get("upscale")
        vcodec = ["-c:v", "copy"]
        if up and up != "none":
            vertical = cfg.get("aspect") == "9:16"; short = 1440 if up == "1440p" else 2160; long = short * 16 // 9
            w, h = (short, long) if vertical else (long, short)
            enc = a.encoder or cfg.get("encoder", "auto")
            nv = enc == "nvenc" or (enc == "auto" and subprocess.run(["ffmpeg", "-hide_banner", "-v", "error", "-f", "lavfi", "-i", "color=c=black:s=320x240:d=0.2", "-c:v", "h264_nvenc", "-f", "null", "-"], capture_output=True).returncode == 0)
            codec = ["-c:v", "h264_nvenc", "-preset", "p7", "-tune", "hq", "-rc", "vbr", "-cq", "17", "-b:v", "0", "-maxrate", "100M", "-bufsize", "200M", "-spatial-aq", "1"] if nv else ["-c:v", "libx264", "-preset", "medium", "-crf", "15", "-tune", "animation"]
            vcodec = ["-vf", f"scale={w}:{h}:flags=lanczos", *codec, "-profile:v", "high", "-pix_fmt", "yuv420p",
                      "-g", str(max(1, round((cfg.get("fps") or 24) / 2))), "-bf", "2", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"]
            print(f"upscaling picture to {w}x{h} for upload ({'NVENC' if nv else 'x264'})…")
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", video, "-i", out_wav, "-map", "0:v:0", "-map", "1:a:0", *vcodec, "-c:a", "aac", "-b:a", abr, "-ar", "48000", "-shortest", "-movflags", "+faststart", out], check=True)
        verify_final(out, total, cfg, upscaled=bool(up and up != "none"))
        print(f"FINAL VIDEO: {out}" + ("" if a.out else "   (not for the user yet: tools/gate.py --project P --send)"))
    else:
        print(f"(no silent video at {video} yet — render it, then run this again to mux)")


if __name__ == "__main__":
    main()
