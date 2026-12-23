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
    mix = voice.copy()
    scare_gate = np.ones((n, 1), np.float32)   # 4.3.0: 0 for `duck` s before each jump-scare cut (music + ambience), 40 ms ramps
    scares = [s for s in story["shots"] if GI.kieu(s) in GI.THAT]   # 7.3.0: silence before the HIT (scare.at), not before the cut; helpers (hut, mat, nen) keep the night sound
    after = np.ones((n, 1), np.float32)
    for s, th in [(s, t) for s in scares for t in GI.gio(s)]:
        d = float((s["scare"] or {}).get("duck", 0.8)); a0, a1 = secs(max(0, th - d)), secs(th); r = secs(0.04)
        b1 = min(n, a1 + secs(1.2)); b2 = min(n, b1 + secs(0.8)); after[a1:b1] = 0.12; after[b1:b2, 0] = np.linspace(0.12, 1, b2 - b1)   # 1.2 s with almost no bed after the hit: the fright sinks in
        scare_gate[a0:a1] = 0; scare_gate[max(0, a0 - r):a0, 0] = np.minimum(scare_gate[max(0, a0 - r):a0, 0], np.linspace(1, 0, a0 - max(0, a0 - r)))
    scare_gate = np.minimum(scare_gate, after)
    if scares: print(f"scares: {len(scares)} (music + ambience silent 0.8 s before each hit, nearly silent 1.2 s after)")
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
        bed = np.zeros((n, 2), np.float32); hits = np.zeros((n, 2), np.float32); keep = np.zeros((n, 2), np.float32); cache = {}
        cues = []
        # 4.9 P6: village shots never get traffic (horns, motorbikes, the Ha Noi street / rain beds): dropped here with a line, even if a plan asked
        from rural import URBAN, town_sounds
        for s in story["shots"]:
            drop = town_sounds(s)
            if drop:

                print(f"  village shot {s['id']}: town sound(s) {', '.join(drop)} dropped"); s = {**s, "sfx": [c for c in s.get("sfx", []) or [] if c.get("name") not in URBAN]}
                if s.get("amb") and s["amb"].get("name") in URBAN: s.pop("amb")
            for c in s.get("sfx", []) or []: cues.append({**c, "t": s["start"] + float(c.get("at", 0))})
            if s.get("amb"):
                am = s["amb"]; ln = s["end"] - s["start"]
                key = (am["name"], am.get("seed", 1)); base = cache.get(key)
                if base is None: base = cache[key] = SFX.make(am["name"], dur=max(6.0, SFX.LIB.get(am["name"], {}).get("dur", 6.0)), seed=am.get("seed", 1))   # 2026-12-06: longer beds (ga_gay 20 s) keep their registered length
                loop = np.concatenate([base] * int(np.ceil(ln / (len(base) / SR) + 1)))[: secs(ln)]
                f = min(secs(0.4), len(loop) // 2); loop[:f] *= np.linspace(0, 1, f)[:, None]; loop[-f:] *= np.linspace(1, 0, f)[:, None]
                place(bed, loop, secs(s["start"]), db(am.get("gain", -20)))
        for c in story.get("sfx", []) or []: cues.append({**c, "t": float(c["t"])})
        for c in cues:
            nm = c["name"]
            if re.search(r"\.(wav|mp3|ogg|flac|m4a)$", nm, re.I): snd = load_any(os.path.join(P, nm))
            else: snd = SFX.make(nm, dur=c.get("dur"), seed=c.get("seed"), pitch=c.get("pitch"))
            ct = secs(c["t"]); kept = any(a0 - secs(0.05) <= ct < a1 and k == nm for a0, a1, k in hush_keep)
            place(keep if kept else hits, snd, ct, db(c.get("gain", -8)))
        bed *= db(float(scfg.get("ambDuckDb", -4)) * env)[:, None] * scare_gate * hush_gate
        hits *= hush_gate; hits += keep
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
        print(f"sfx: {len(cues)} cue(s), ambience on {sum(1 for s in story['shots'] if s.get('amb'))} shot(s)")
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
