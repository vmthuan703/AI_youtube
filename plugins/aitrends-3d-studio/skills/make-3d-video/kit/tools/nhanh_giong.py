"""tools/nhanh_giong.py — 7.4.0: chỉnh tốc độ đọc của giọng TRƯỚC khi lập kế hoạch cảnh.

  python tools/nhanh_giong.py --project P            chỉ đo: đang đọc nhanh chậm thế nào, mỗi mức ra bao nhiêu giây (gửi bảng này cho người dùng chọn)
  python tools/nhanh_giong.py --project P --muc 2    làm theo mức người dùng đã chọn; bản gốc cất ở timeline/goc_doc/
  python tools/nhanh_giong.py --project P --hoan-tac trả lại giọng và mốc giờ gốc
  python tools/nhanh_giong.py --thu-het              gài lỗi giả để chứng minh phép đo đúng

Vì sao trước kế hoạch cảnh: đổi tốc độ là đổi mọi mốc giờ. Đoạn thử 24/12/2026 làm sau, phải dời lại cả hình lẫn tiếng.
Mức 2 là mức người dùng chọn hôm đó: 132 → 153 tiếng/phút, trong câu 3,75 tiếng/giây (kênh mẫu khoảng 3,6 trong câu, 179 tính cả nghỉ).
Người kể: mỗi câu nhanh lên vừa đủ tới đích, 1,06 đến 1,20 lần. Vai khác giữ nguyên tốc độ, trừ khi ghi --vai "BÉ=1.08". Khoảng nghỉ rút theo tỉ lệ, còn đủ thở;
chỗ ghi LẶNG trong kịch bản không bị rút. Dùng atempo (giữ cao độ) và trả lại đúng độ to: rubberband từng làm vài chữ nhỏ đi 2–10 dB.
"""
import argparse, json, os, re, shutil, subprocess, sys, tempfile
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import load_audio
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8", errors="replace")
SR = 48000
MUC = {1: dict(dich=3.55, tran=1.12, ngan=.80, dai=.86), 2: dict(dich=3.75, tran=1.20, ngan=.62, dai=.72), 3: dict(dich=4.0, tran=1.26, ngan=.50, dai=.55)}
SAN = 1.06
GIO = {"start", "end", "speechStart", "speechEnd"}
J = lambda f, d=None: json.load(open(f, encoding="utf-8")) if os.path.exists(f) else d
def ghi(f, o): json.dump(o, open(f, "w", encoding="utf-8"), ensure_ascii=False, indent=1)


def cau(W):
    """gom chữ thành câu: hết câu ở dấu . ! ? …, khi đổi người nói, hoặc nghỉ trên 0,45 giây"""
    r = []
    for w in W:
        if r and w.get("speaker") == r[-1]["vai"] and w["start"] - r[-1]["end"] < .45 and not re.search(r"[.!?…][\"”’']*$", r[-1]["cuoi"]): r[-1].update(end=w["end"], cuoi=w["word"], n=r[-1]["n"] + 1)
        else: r.append(dict(vai=w.get("speaker") or "NARRATOR", start=w["start"], end=w["end"], n=1, cuoi=w["word"]))
    return r


def tinh(C, D, m, vai, lang=()):
    """→ [(k, nghỉ mới)], đuôi mới"""
    r, e = [], 0.
    for i, c in enumerate(C):
        g = max(0., c["start"] - e); v = c["n"] / max(.05, c["end"] - c["start"])
        k = vai[c["vai"].upper()] if c["vai"].upper() in vai else float(np.clip(m["dich"] / v, SAN, m["tran"])) if c["vai"].upper() == "NARRATOR" and c["n"] > 2 else 1.
        giu = i == 0 or g < .2 or any(a < c["start"] and b > e for a, b in lang)
        r.append((k, g if giu else max(.2, min(g, .26), g * m["ngan"]) if g < .8 else max(.5, g * m["dai"]))); e = c["end"]
    return r, max(0., D - e)


def so(C, r=None, duoi=0., D=None):
    t = sum(((c["end"] - c["start"]) / (r[i][0] if r else 1)) for i, c in enumerate(C)); n = sum(c["n"] for c in C); D = D if r is None else t + sum(g for _, g in r) + duoi
    return D, n / D * 60, n / t


def keo(x, k, tam):
    if abs(k - 1) < .001: return x
    import soundfile as sf
    a, b = os.path.join(tam, "a.wav"), os.path.join(tam, "b.wav"); sf.write(a, x, SR, subtype="FLOAT")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a, "-af", f"atempo={k:.4f}", "-c:a", "pcm_f32le", b], check=True)
    z = sf.read(b, dtype="float32", always_2d=True)[0]; n = int(round(len(x) / k)); z = np.concatenate([z, np.zeros((max(0, n - len(z)), z.shape[1]), np.float32)])[:n]
    return z * np.sqrt((x ** 2).mean() / max(1e-12, (z ** 2).mean()))


def lam(x, C, r, duoi):
    """→ giọng mới, mốc [(giờ cũ, giờ mới)]"""
    D0 = len(x) / SR; Y = np.zeros((int((D0 + 2) * SR), x.shape[1]), np.float32); M = [(0., 0.)]; t = 0.; e = 0.
    with tempfile.TemporaryDirectory() as tam:
        for i, (c, (k, g)) in enumerate(zip(C, r)):
            sau = C[i + 1]["start"] if i + 1 < len(C) else D0; a, b = c["start"], c["end"]; t += g
            tr = min(.06, max(0, (a - e) / 2)); du = min(.14, max(0, (sau - b) / 2)); z = keo(x[int((a - tr) * SR):int((b + du) * SR)], k, tam)
            f = min(int(.006 * SR), len(z) // 4); z = z.copy(); z[:f] *= np.linspace(0, 1, f)[:, None]; z[len(z) - f:] *= np.linspace(1, 0, f)[:, None]
            j = max(0, int((t - tr / k) * SR)); Y[j:j + len(z)] += z[:len(Y) - j]; M += [(a, t), (b, t + (b - a) / k)]; t += (b - a) / k; e = b
    M.append((D0, t + duoi)); return Y[:int((t + duoi) * SR)], M


def doi(o, f):
    if isinstance(o, list): return [doi(x, f) for x in o]
    if isinstance(o, dict):
        q = {k: (round(f(v), 3) if k in GIO and isinstance(v, (int, float)) else doi(v, f)) for k, v in o.items()}
        if "dur" in q and "start" in q and "end" in q: q["dur"] = round(q["end"] - q["start"], 3)
        return q
    return o


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--project"); ap.add_argument("--muc", type=int, choices=list(MUC)); ap.add_argument("--vai", default="", help='"BÉ=1.08,BÀ=1.0"'); ap.add_argument("--hoan-tac", action="store_true"); ap.add_argument("--thu-het", action="store_true"); a = ap.parse_args()
    if a.thu_het: return thu_het()
    if not a.project: ap.error("--project")
    P = a.project; T = os.path.join(P, "timeline"); G = os.path.join(T, "goc_doc"); fc = os.path.join(P, "config.json"); cfg = J(fc); co = os.path.exists(os.path.join(P, "story", "plan.txt"))
    if a.hoan_tac:
        if not os.path.isdir(G): sys.exit("RESULT fail nhanh_giong: chưa từng chỉnh, không có gì để trả lại")
        for f in os.listdir(G): shutil.copy2(os.path.join(G, f), fc if f == "config.json" else os.path.join(T, f))
        shutil.rmtree(G); print("RESULT ok nhanh_giong: đã trả giọng và mốc giờ gốc" + ("; chạy lại pipeline.py plan" if co else "")); return
    if os.path.isdir(G): sys.exit("RESULT fail nhanh_giong: giọng này đã chỉnh rồi (timeline/goc_doc). Muốn mức khác: --hoan-tac trước")
    W = J(os.path.join(T, "words.json"))["words"]; x = load_audio(os.path.join(P, cfg["voiceover"]), SR, mono=False).astype(np.float32); x = x if x.ndim > 1 else x[:, None]; D = len(x) / SR; C = cau(W)
    lang = [(s["start"], s["end"]) for s in J(os.path.join(T, "silences.json"), []) or []]; vai = {k.strip().upper(): float(v) for k, _, v in (q.partition("=") for q in a.vai.split(",") if q.strip())}
    d, p, tc = so(C, D=D); print(f"  đang có : {d:6.1f} giây · {p:3.0f} tiếng/phút · trong câu {tc:.2f} tiếng/giây")
    for i, m in MUC.items(): r, du = tinh(C, D, m, vai, lang); d, p, tc = so(C, r, du); print(f"  mức {i}   : {d:6.1f} giây · {p:3.0f} tiếng/phút · trong câu {tc:.2f} tiếng/giây" + ("   (mức chọn cho đoạn thử 24/12)" if i == 2 else ""))
    if not a.muc: print("RESULT ok nhanh_giong: chỉ đo. Hỏi người dùng chọn mức rồi chạy --muc N"); return
    r, du = tinh(C, D, MUC[a.muc], vai, lang); y, M = lam(x, C, r, du); m = np.array(M); f = lambda t: float(np.interp(t, m[:, 0], m[:, 1]))
    import soundfile as sf
    os.makedirs(G); shutil.copy2(fc, G)
    for n in os.listdir(T):
        p_ = os.path.join(T, n)
        if not os.path.isfile(p_): continue
        shutil.copy2(p_, G)
        if n.endswith(".json"): ghi(p_, doi(J(p_), f))
        elif n == "transcript.txt":
            s = lambda q: (lambda t: f"{int(t // 60):02d}:{t % 60:05.2f}")(f(int(q[1]) * 60 + float(q[2])))
            t_ = open(p_, encoding="utf-8").read(); open(p_, "w", encoding="utf-8").write(re.sub(r"(\d+):(\d\d\.\d+)", s, t_))
    ra = "input/voiceover_nhanh.wav"; sf.write(os.path.join(P, ra), y, SR, subtype="PCM_24"); cfg.update(voiceover=ra, duration=round(len(y) / SR, 2), docNhanh=a.muc); ghi(fc, cfg)
    d, p, tc = so(C, r, du); print(f"RESULT ok nhanh_giong: mức {a.muc}, {D:.1f} → {len(y) / SR:.1f} giây, {p:.0f} tiếng/phút" + ("; ĐÃ có plan.txt: chạy lại pipeline.py plan, mọi mốc giờ đổi" if co else ""))


def thu_het():
    """giọng giả: mỗi chữ một tiếng bíp; sau khi nhanh, chữ nào cũng phải đúng chỗ mốc giờ mới ghi, to như cũ"""
    W, t = [], .5
    for c in range(8):
        for i in range(6): W.append(dict(word=f"c{i}" + ("." if i == 5 else ""), start=round(t, 3), end=round(t + .30, 3), speaker="NARRATOR" if c != 3 else "BÀ")); t += .34
        t += [.5, 1.2, 4.0][c % 3]
    x = np.zeros((int((t + 1) * SR), 1), np.float32); q = np.arange(int(.2 * SR)) / SR
    for w in W: j = int((w["start"] + .05) * SR); x[j:j + len(q), 0] = .2 * np.sin(2 * np.pi * 300 * q) * np.hanning(len(q))
    D = len(x) / SR; C = cau(W); lang = [(C[2]["end"] + .1, C[3]["start"] - .1)]; ok = True
    def kt(ten, dk, noi=""):
        nonlocal ok; ok &= bool(dk); print("ĐÚNG " if dk else "TRƯỢT", ten, noi)
    kt("tách 8 câu", len(C) == 8, len(C)); r, du = tinh(C, D, MUC[2], {}, lang); y, M = lam(x, C, r, du); m = np.array(M); f = lambda u: np.interp(u, m[:, 0], m[:, 1])
    y0, y = y, np.concatenate([y, np.full((len(x), 1), 1e-9, np.float32)])
    def lech(M_): return max(abs(int(np.argmax(np.abs(y[int((M_(w["start"])) * SR):int(M_(w["end"]) * SR), 0]))) / SR - (M_(w["end"]) - M_(w["start"])) / 2) for w in W)
    kt("mốc giờ mới khớp tiếng (dưới 30 ms)", lech(f) < .03, f"{lech(f) * 1000:.0f} ms"); kt("mốc cũ bị bắt là lệch", lech(lambda u: u) > .05)
    kt("ngắn lại", len(y0) < len(x) * .93, f"{D:.1f} → {len(y0) / SR:.1f}"); kt("vai khác giữ tốc độ", r[3][0] == 1); kt("chỗ LẶNG không rút", abs(r[3][1] - (C[3]["start"] - C[2]["end"])) < 1e-6)
    to = [np.abs(y[int(f(w["start"]) * SR):int(f(w["end"]) * SR)]).max() / .2 for w in W]; kt("độ to giữ nguyên (±1,5 dB)", max(abs(20 * np.log10(v)) for v in to) < 1.5, f"{min(to):.2f}–{max(to):.2f}")
    print(f"RESULT {'ok' if ok else 'fail'} nhanh_giong --thu-het"); sys.exit(0 if ok else 1)


if __name__ == "__main__": main()
