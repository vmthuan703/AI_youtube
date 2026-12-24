"""tools/nang_sang.py — 7.4.0: nâng riêng những cảnh quá tối của phim kinh dị, sau khi render và trước khi ghép tiếng.

  python tools/nang_sang.py --project P           đo và nâng build/video_silent.mp4 (bản gốc cất ở build/video_silent_goc.mp4). pipeline.py final tự chạy khi config "kinhDi": true
  python tools/nang_sang.py --project P --do      chỉ đo, in cảnh nào cần nâng
  python tools/nang_sang.py --thu-het             gài cảnh tối giả để chứng minh

Mục tiêu: đọc được người và vật trên điện thoại mà khung vẫn tối, xỉn (luật C13). Mỗi cảnh một mức: vùng giữa khung lên tới khoảng 0,14, chỗ sáng lên khoảng 0,24;
không nâng quá gamma 0,70, giữ nguyên màu đen sâu. Cảnh đủ sáng thì không đụng. Chạy lại lần hai không đổi gì nữa. Cảnh tối đen có chủ ý (den= của cú giật, che=) được bỏ qua.
"""
import argparse, json, os, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
import numpy as np
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8", errors="replace")
NGUONG_GIUA, NGUONG_SANG = .13, .23


def do(V, S):
    def fr(t):
        b = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.3f}", "-i", V, "-frames:v", "1", "-vf", "scale=160:90:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
        return np.frombuffer(b, np.uint8).reshape(90, 160, 3) / 255. @ np.array([.299, .587, .114]) if len(b) == 43200 else None
    def mot(s):
        z = [f for k in (.25, .55, .85) if (f := fr(s["start"] + (s["end"] - s["start"]) * k)) is not None]
        if not z: return s, 1., 1., 1.
        c = np.stack(z)[:, 22:68, 40:120]; m, p = float(np.median(c)), float(np.percentile(c, 90)); g = 1.
        if m < NGUONG_GIUA: g = max(.72, np.log(.14) / np.log(max(m, .01)))
        if p < NGUONG_SANG: g = min(g, max(.70, np.log(.24) / np.log(max(p, .01))))
        return s, m, p, g
    with ThreadPoolExecutor(4) as e: return list(e.map(mot, [s for s in S if not s.get("cheKhung") and not (s.get("scare") or {}).get("den")]))


def nang(V, R, ra):
    f = [f"curves=master='" + " ".join(f"{x}/{(x if x < .015 else x ** g if x >= .05 else x + (x ** g - x) * (x - .01) / .04):.4f}" for x in (0, .01, .03, .05, .1, .18, .3, .45, .65, .85, 1)) + f"':enable='gte(t,{s['start'] - .004:.3f})*lt(t,{s['end'] - .004:.3f})'" for s, _, _, g in R]
    with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False, encoding="utf-8") as q: q.write(",".join(["format=gbrp16le"] + f + ["scale=out_color_matrix=bt709:out_range=tv:sws_dither=ed,format=yuv420p"]))   # cả trăm cảnh: chuỗi lọc quá dài cho dòng lệnh Windows
    try: subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", V, "-filter_script:v" if subprocess.run(["ffmpeg", "-hide_banner", "-v", "quiet", "-h", "full"], capture_output=True, text=True, encoding="utf-8", errors="replace").stdout.find("-filter_script") > 0 else "-/filter:v", q.name, "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "14", "-profile:v", "high", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", ra], check=True)
    finally: os.remove(q.name)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); ap.add_argument("--project"); ap.add_argument("--do", action="store_true"); ap.add_argument("--thu-het", action="store_true"); a = ap.parse_args()
    if a.thu_het: return thu_het()
    if not a.project: ap.error("--project")
    P = a.project; V = os.path.join(P, "build", "video_silent.mp4"); J = lambda *q: json.load(open(os.path.join(P, *q), encoding="utf-8"))
    if not J("config.json").get("kinhDi") and not a.do: print("RESULT ok nang_sang: không phải phim kinh dị, bỏ qua"); return
    if not os.path.exists(V): sys.exit("RESULT fail nang_sang: chưa có build/video_silent.mp4")
    R = [r for r in do(V, J("story", "shots.json")["shots"]) if r[3] < .97]
    for s, m, p, g in R: print(f"  {s['id']:8} {s['start']:7.1f} s  giữa {m:.3f}  chỗ sáng {p:.3f}  → nâng gamma {g:.2f}")
    if a.do or not R: print(f"RESULT ok nang_sang: {len(R)} cảnh quá tối" + (" (chỉ đo)" if a.do else ", không đụng gì")); return
    ra = V[:-4] + "_sang.mp4"; nang(V, R, ra); shutil.move(V, V[:-4] + "_goc.mp4"); shutil.move(ra, V); print(f"RESULT ok nang_sang: nâng {len(R)} cảnh, bản gốc ở build/video_silent_goc.mp4")


def thu_het():
    P = tempfile.mkdtemp(prefix="thu_sang_"); [os.makedirs(os.path.join(P, d)) for d in ("build", "story")]; V = P + "/build/video_silent.mp4"; ok = True
    subprocess.run(["ffmpeg", "-v", "error", "-y", *sum((["-f", "lavfi", "-i", f"color=c={c}:s=320x180:r=30:d=2"] for c in ("0x101418", "0x404448", "0x101418")), []), "-filter_complex", "concat=n=3", "-pix_fmt", "yuv420p", V], check=True)
    S = [dict(id="toi", start=0, end=2), dict(id="vua", start=2, end=4), dict(id="den", start=4, end=6, cheKhung="khe cửa")]; json.dump(dict(shots=S), open(P + "/story/shots.json", "w")); json.dump(dict(kinhDi=True), open(P + "/config.json", "w"))
    t = lambda: {s["id"]: m for s, m, _, _ in do(V, [dict(q, cheKhung=None) for q in S])}; a = t(); r = subprocess.run([sys.executable, os.path.abspath(__file__), "--project", P], capture_output=True, text=True, encoding="utf-8"); b = t()
    for ten, dk in (("cảnh tối sáng lên", b["toi"] > a["toi"] * 1.4), ("cảnh vừa giữ nguyên", abs(b["vua"] - a["vua"]) < .012), ("cảnh che khung có chủ ý giữ nguyên", abs(b["den"] - a["den"]) < .012), ("vẫn tối", b["toi"] < .28), ("có bản gốc", os.path.exists(P + "/build/video_silent_goc.mp4"))): ok &= bool(dk); print("ĐÚNG " if dk else "TRƯỢT", ten)
    if not ok: print(a, b, r.stdout, r.stderr[-500:])
    shutil.rmtree(P, ignore_errors=True); print(f"RESULT {'ok' if ok else 'fail'} nang_sang --thu-het"); sys.exit(0 if ok else 1)


if __name__ == "__main__": main()
