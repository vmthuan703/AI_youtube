"""tools/toan_tap.py — 5.9.0: kiểm CẢ TẬP trên video đã dựng (quy tắc 31–45, references/quy-tac-nguoi-25d.md mục I–L).
Cổng từng shot (gate.py, kiem25d) không thấy lỗi nằm GIỮA các shot và trên cả đường dài: khung lặp, đoạn phẳng, cú giật thừa, cảnh to nhỏ thất thường,
tiếng nền đổi giữa chừng, giọng chìm, cảnh đêm không đọc được, tông ấm/lạnh sai nhãn, chữ đè mặt.

  python tools/toan_tap.py --project P [--video V] [--tu 0 --den 180]     kiểm (một đoạn: --tu/--den, giây của video)
  python tools/toan_tap.py --project P --bang                              thêm bảng xem nhanh build/toan_tap/bang_*.jpg (mỗi shot một ảnh + đường nhịp, độ to)
  python tools/toan_tap.py --project P --do                                in số đo từng shot (để chỉnh ngưỡng)

Nhãn tuỳ chọn trong story/shots.json, mỗi shot:
  "nhip": "camxuc" | "thongtin"      độ dài shot (camxuc 2–4 s, thongtin 1–1.75 s, ngoài khoảng là vàng)
  "tong": "am" | "lanh"              ký ức/đèn dầu ấm, đáy ao/ma lạnh: đo màu, sai là đỏ
  "lang": "lý do"                    đoạn LẶNG: phải nhỏ hơn hẳn phần còn lại
  "lapCoY": "lý do"                  khung lặp có chủ ý (mốc lặp lại)
  "scare": {...}                     cú giật (đã có từ 4.x)
Cấu hình cả tập: story/toan_tap.json  { "giat_toi_da": 1, "lang_que": true, "cam_tieng": ["xe", "coi", "pho"], "vi": "…" }
Dòng cuối: RESULT ok|fail toan_tap …   Thoát 0 qua, 2 có đỏ, 1 không chạy được.
"""
import argparse, glob, json, os, re, subprocess, sys
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8", errors="replace")
import numpy as np
import giat as GI

KIT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS, W, H, SR = 2, 64, 32, 8000
# ngưỡng (chỉnh trên me-doa-2: 240 shot, 12 phút, 2026-12-14; xem --do)
LAP_GIONG = 0.93      # tương quan ảnh giữa shot (32x16 xám, đã chuẩn hoá) từ đây trở lên = cùng khung
LAP_CUA_SO = 60.0     # giây
LAP_DO = 3            # một khung xuất hiện quá 3 lần trong 60 s là đỏ
PHANG_S, PHANG_SHOT, PHANG_DB = 40.0, 4, 3.0   # 40 s mà ≤ 4 shot và độ to chỉ dao động < 3 dB
LECH_VANG, LECH_DO = 5.0, 8.0                  # dB lệch so với trung vị cả tập (đoạn giọng)
LANG_DUOI = 6.0                                # đoạn LẶNG phải nhỏ hơn trung vị ít nhất 6 dB
GIONG_VANG, GIONG_DO = 8.0, 4.0                # dB giọng nổi trên nền ngay cạnh
TOI_P90 = 0.21                                 # 90% điểm sáng nhất vùng giữa khung dưới mức này: không đọc được (me-doa-2: bếp đêm s136 0.20 và s155 0.15 bị chê; đáy ao s015 0.24, cửa s088 0.22 đọc được)
LAP_MAU = 0.06                                 # và màu chênh trung bình dưới mức này (s086/s087: cùng bố cục trời-đất, khác cảnh, chênh 0.15)
TONG_AM, TONG_LANH = 0.03, 0.0                # (R−B) trung bình: ấm phải > 0.03, lạnh phải < 0 (me-doa-2 cả tập ấm, đáy ao +0.13: chưa lạnh)


def load(p, d=None):
    try: return json.load(open(p, encoding="utf-8-sig"))
    except (OSError, ValueError): return d


def duration(v):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", v], capture_output=True, text=True); return float(r.stdout.strip() or 0)


def dem(ten, v, f):
    """đọc video một lần: lưu đệm theo tên, cỡ, giờ sửa của tệp"""
    st = os.stat(v); k = f"{os.path.basename(v)}|{st.st_size}|{int(st.st_mtime)}"; d = os.path.join(os.path.dirname(os.path.abspath(v)), "..", "build", "toan_tap"); os.makedirs(d, exist_ok=True)
    p = os.path.join(d, f"dem_{ten}.npz")
    try:
        z = np.load(p, allow_pickle=False)
        if str(z["k"]) == k: return z["a"].copy()
    except (OSError, KeyError, ValueError): pass
    a = f(v); np.savez(p, a=a, k=k); return a


def hinh(v):
    cmd = ["ffmpeg", "-v", "error", "-nostdin", "-i", v, "-an", "-vf", f"fps={FPS},crop=iw:ih*0.76:0:ih*0.12,scale={W}:{H}:flags=area", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"]
    A = np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.uint8); return A[: len(A) // (W * H * 3) * W * H * 3].reshape(-1, H, W, 3).astype(np.float32) / 255


def tieng(f):
    A = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", f, "-vn", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
    n = SR // 10; A = A[: len(A) // n * n].reshape(-1, n); return 10 * np.log10((A ** 2).mean(1) + 1e-10)   # dB mỗi 0.1 s


def lech_giong(mix, gi):
    """giọng gốc bắt đầu ở đâu trong video (video có thể có đoạn mở đầu)"""
    a, b = (mix > np.percentile(mix, 40)).astype(float), (gi > np.percentile(gi, 60)).astype(float)
    best, k0 = -1, 0
    for k in range(0, min(600, len(a) - 10)):   # tới 60 s
        m = min(len(a) - k, len(b))
        if m < .8 * min(len(a), len(b)): break   # 7.3.1: clip ngắn dời xa thì phần chồng chỉ còn vài giây, trùng tình cờ (đoạn thử 35 s bị lệch 26–32 s)
        c = (a[k:k + m] * b[:m]).mean()
        if c > best: best, k0 = c, k
    return k0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--project", required=True); ap.add_argument("--video"); ap.add_argument("--tu", type=float, default=0); ap.add_argument("--den", type=float)
    ap.add_argument("--bang", action="store_true"); ap.add_argument("--do", action="store_true"); ap.add_argument("--giong"); ap.add_argument("--thu", help="gài một lỗi (xem THU) để chứng minh kiểm còn bắt được"); ap.add_argument("--thu-het", action="store_true")
    a = ap.parse_args()
    if a.thu_het: return thu_het(a)
    P = a.project if os.path.isdir(a.project) else os.path.join(KIT, "projects", a.project)
    v = a.video or next(iter(sorted(glob.glob(os.path.join(P, "out", "*.mp4")), key=os.path.getmtime)[::-1]), None)
    if not v or not os.path.exists(v): print(f"RESULT fail toan_tap: không có video ({v})"); sys.exit(1)
    sj = load(os.path.join(P, "story", "shots.json"), {}); SH = sj.get("shots", []) if isinstance(sj, dict) else sj or []
    CF = load(os.path.join(P, "story", "toan_tap.json"), {}) or {}
    if not SH: print("RESULT fail toan_tap: story/shots.json không có shot"); sys.exit(1)
    dur = duration(v); tong_dai = SH[-1]["end"]; t0 = max(0.0, dur - tong_dai) if abs(dur - tong_dai) > 1 else 0.0   # video dài hơn timeline: phần thừa ở đầu (tiêu đề)
    den = a.den if a.den is not None else dur
    SH = [dict(s, a=s["start"] + t0, b=s["end"] + t0) for s in SH]; SH = [s for s in SH if s["b"] > a.tu and s["a"] < den]
    for s in SH:   # nhãn đặt tay cho cảnh mà shots.json tự sinh không ghi được: toan_tap.json "nhan": {"s198": {"scare": {"vi": "..."}}}
        for k, x in (CF.get("nhan", {}).get(s["id"]) or {}).items(): s.setdefault(k, x)
    red, yel = [], []
    thu = THU.get(a.thu) if a.thu else None
    if a.thu and not thu: print(f"RESULT fail toan_tap: không có lỗi gài {a.thu} ({', '.join(THU)})"); sys.exit(1)
    if thu: SH, CF = thu["truoc"](SH, CF)

    # ---------- hình ----------
    F = dem("hinh", v, hinh)
    if thu and thu.get("hinh"): thu["hinh"](F, SH, FPS)
    Y = F @ np.array([0.299, 0.587, 0.114], np.float32)
    def khung(s, u=0.5): return int(min(len(F) - 1, max(0, round((s["a"] + (s["b"] - s["a"]) * u) * FPS) - 1)))   # bộ lọc fps của ffmpeg cho khung i = giây (i+1)/2 (đo trên me-doa-2, 265 s)
    def nho(s):
        g = Y[khung(s)][::2, ::2].ravel(); return (g - g.mean()) / (g.std() + 1e-3)
    T = [nho(s) for s in SH]
    # Q9 khung lặp
    lap = {}
    for i, s in enumerate(SH):
        for j in range(i + 1, len(SH)):
            q = SH[j]
            if q["a"] - s["b"] > LAP_CUA_SO: break
            c = float((T[i] * T[j]).mean())
            if c >= LAP_GIONG and float(np.abs(F[khung(s)] - F[khung(q)]).mean()) < LAP_MAU and not (s.get("lapCoY") or q.get("lapCoY")): lap.setdefault(s["id"], []).append((q["id"], c))
    for k, ds in lap.items():
        row = f"khung lặp: {k} giống {', '.join(f'{x} ({c:.2f})' for x, c in ds[:6])} trong {LAP_CUA_SO:.0f} s; đổi cỡ cảnh/góc, hoặc ghi \"lapCoY\""
        (red if len(ds) >= LAP_DO else yel).append(row)
    # Q16 cảnh tối không đọc được, Q17 tông
    for s in SH:
        sc = s.get("scare") or {}; het = min(1.0, (max(GI.gio(s)) - s["start"] + sc["den"]) / (s["b"] - s["a"])) if sc.get("den") else 1.0   # 7.3.0: phần tối đen sau cú giật (den=) là cố ý
        i0, i1 = khung(s, 0.15 * het), khung(s, 0.85 * het) + 1; X = Y[i0:i1, H // 4: 3 * H // 4, W // 4: 3 * W // 4]
        p90 = float(np.percentile(X, 90)) if X.size else 1; s["p90"] = p90
        if p90 < TOI_P90 and s.get("set") != "black" and not s.get("lang"): red.append(f"tối không đọc được: {s['id']} ({s['a']:.1f} s) vùng giữa khung sáng nhất chỉ {p90:.2f} (cần {TOI_P90}); thêm đèn gần mặt, tường sáng hơn")
        rb = float((F[i0:i1, ..., 0] - F[i0:i1, ..., 2]).mean()) if i1 > i0 else 0; s["rb"] = rb
        want = s.get("tong")
        if want == "am" and rb < TONG_AM: red.append(f"tông sai: {s['id']} ghi ấm mà đo lạnh (R−B {rb:+.3f})")
        if want == "lanh" and rb > TONG_LANH: red.append(f"tông sai: {s['id']} ghi lạnh mà đo ấm (R−B {rb:+.3f})")
    # Q12 độ dài theo nhịp
    for s in SH:
        d = s["end"] - s["start"]; n = s.get("nhip")
        if n == "camxuc" and not 2 <= d <= 4: yel.append(f"độ dài: {s['id']} là shot cảm xúc mà dài {d:.2f} s (2–4 s)")
        if n == "thongtin" and not 1 <= d <= 1.75: yel.append(f"độ dài: {s['id']} là shot thông tin mà dài {d:.2f} s (1–1.75 s)")
    # Q21 chữ trên hình
    cfg = load(os.path.join(P, "config.json"), {}) or {}
    if thu and thu.get("cfg"): cfg = thu["cfg"](cfg)
    if cfg.get("speechBubbles"): red.append("chữ đè hình: config speechBubbles đang bật (che đầu nhân vật ở tập 2); tắt đi")

    # ---------- tiếng ----------
    L = dem("tieng", v, tieng); g = a.giong or next((x for x in [os.path.join(P, "input", f) for f in ("voiceover.wav", "voiceover.mp3", "voice.wav")] if os.path.exists(x)), None)
    if thu and thu.get("tieng"): thu["tieng"](L, SH)
    G = dem("giong", g, tieng) if g else None; k0 = lech_giong(L, G) if G is not None else 0
    noi = np.zeros(len(L), bool)
    if G is not None:
        gv = G > max(np.percentile(G, 55), np.percentile(G, 98) - 30); m = min(len(L) - k0, len(gv)); noi[k0:k0 + m] = gv[:m]
    def doan(s): return L[int(s["a"] * 10): max(int(s["a"] * 10) + 1, int(s["b"] * 10))]
    mv = float(np.median(L[noi])) if noi.any() else float(np.median(L))
    for s in SH:
        x = doan(s); nn = noi[int(s["a"] * 10): int(s["a"] * 10) + len(x)]
        s["db"] = float(np.median(x[nn])) if nn.sum() >= 5 else float(np.median(x)) if len(x) else -99
        if s.get("lang"):
            if s["db"] > mv - LANG_DUOI: red.append(f"LẶNG mà không lặng: {s['id']} chỉ nhỏ hơn cả tập {mv - s['db']:.1f} dB (cần {LANG_DUOI:.0f})")
            continue
        if s.get("scare") or nn.sum() < 5: continue
        dl = s["db"] - mv
        if abs(dl) > LECH_DO: red.append(f"độ to: {s['id']} ({s['a']:.1f} s) lệch {dl:+.1f} dB so với cả tập")
        elif abs(dl) > LECH_VANG: yel.append(f"độ to: {s['id']} ({s['a']:.1f} s) lệch {dl:+.1f} dB so với cả tập")
    # Q15 giọng nổi trên nền ngay cạnh (cửa sổ 4 s)
    if G is not None:
        for s in SH:
            i, j = int(s["a"] * 10), int(s["b"] * 10); w0, w1 = max(0, i - 20), min(len(L), j + 20)
            n_, x_ = noi[w0:w1], L[w0:w1]
            g_ = np.array([any(q.get('scare') and q['a'] * 10 <= u < q['b'] * 10 for q in SH if q is not s) for u in range(w0, w1)]); n_, x_ = n_[~g_], x_[~g_]   # cú giật ở shot kế bên không phải tiếng nền của shot này
            if n_.sum() < 8 or (~n_).sum() < 8: continue
            gap = float(np.median(x_[n_]) - np.percentile(x_[~n_], 75)); s["gap"] = gap
            if s.get("scare") or s.get("lang"): continue
            if gap < GIONG_DO: red.append(f"giọng chìm: {s['id']} ({s['a']:.1f} s) giọng chỉ nổi {gap:.1f} dB trên nền (cần {GIONG_VANG:.0f}); hạ nhạc/tiếng nền")
            elif gap < GIONG_VANG: yel.append(f"giọng chìm: {s['id']} ({s['a']:.1f} s) giọng nổi {gap:.1f} dB trên nền")
    # Q11 cú giật
    giat = [s for s in SH if GI.kieu(s) in GI.THAT]; to_ = [s for s in giat if GI.kieu(s) in GI.DANH]; toi_da = CF.get("giat_toi_da")
    if toi_da is not None and len(giat) > toi_da: red.append(f"cú giật: {len(giat)} shot có scare ({', '.join(s['id'] for s in giat)}), tập này chốt {toi_da}")
    tu_het = [s["id"] for s in SH if not s.get("scare") and any(re.search(r"scream|het|thet|stinger|boom", f.get("name", "")) for f in s.get("sfx", []))]
    if toi_da is not None and tu_het: red.append(f"cú giật lén: tiếng hét/stinger ở shot không phải cú giật: {', '.join(tu_het[:10])}")
    if to_ and a.tu == 0 and a.den is None:
        pk = int(np.argmax(L)) / 10; o = [s for s in to_ if s["a"] - 0.3 <= pk <= s["b"] + 0.5]
        if not o: red.append(f"chỗ to nhất cả tập ở {pk:.1f} s, không phải cú giật ({', '.join(s['id'] for s in giat)}); cú giật phải là đỉnh")
    # Q10 đoạn phẳng
    da = set()
    for i, s0 in enumerate(SH):
        het = s0["a"] + PHANG_S; trong = [q for q in SH[i:] if q["a"] < het]
        if trong[-1]["b"] < het - 0.5 or len(trong) > PHANG_SHOT or any(q.get("lang") for q in trong) or trong[-1]["id"] in da: continue
        x = L[int(s0["a"] * 10): int(het * 10)]; x = x[x >= np.percentile(x, 10)] if len(x) else x
        if len(x) and np.percentile(x, 90) - np.percentile(x, 10) < PHANG_DB: da.add(trong[-1]["id"]); red.append(f"đoạn phẳng: {s0['id']}–{trong[-1]['id']} ({s0['a']:.0f}–{het:.0f} s) chỉ {len(trong)} shot trong {PHANG_S:.0f} s, độ to gần như không đổi")
    # Q14 tiếng nền theo không gian
    cam = CF.get("cam_tieng", ["xe", "coi", "pho", "mua_dem", "traffic", "car"]) if CF.get("lang_que") else []
    for s, q in zip(SH, SH[1:]):
        if s.get("set") == q.get("set") and (s.get("amb") or {}).get("name") != (q.get("amb") or {}).get("name") and not q.get("doiNen"):
            yel.append(f"tiếng nền đổi giữa chừng: {s['id']}→{q['id']} cùng bộ cảnh {s.get('set')} mà nền {(s.get('amb') or {}).get('name')}→{(q.get('amb') or {}).get('name')} (cố ý thì ghi \"doiNen\")")
    for s in SH:
        names = [(s.get("amb") or {}).get("name") or ""] + [f.get("name", "") for f in s.get("sfx", [])]
        bad = [n for n in names if any(w in n.lower() for w in cam)]
        if bad: red.append(f"làng quê có tiếng xe/phố: {s['id']} dùng {', '.join(bad)}")

    if a.do:
        for s in SH: print(f"{s['id']:>6} {s['a']:7.1f} {s['b'] - s['a']:5.2f}s p90 {s['p90']:.2f} rb {s['rb']:+.3f} db {s['db']:6.1f} gap {s.get('gap', float('nan')):5.1f} {s.get('set', '')}")
        print(f"giọng lệch {k0 / 10:.1f} s, trung vị giọng {mv:.1f} dB")
    os.makedirs(os.path.join(P, "build", "toan_tap"), exist_ok=True)
    if a.bang: bang(v, SH, L, os.path.join(P, "build", "toan_tap"))
    json.dump({"video": os.path.basename(v), "tu": a.tu, "den": den, "do": red, "vang": yel}, open(os.path.join(P, "build", "toan_tap", "ket_qua.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for r in red: print("  ĐỎ   " + r)
    for y in yel: print("  vàng " + y)
    print(f"RESULT {'fail' if red else 'ok'} toan_tap: {len(SH)} shot ({a.tu:.0f}–{den:.0f} s), {len(red)} đỏ, {len(yel)} vàng{'; đầu: ' + red[0][:120] if red else ''}")
    sys.exit(2 if red else 0)


def _giua(SH, k=0.5):
    """shot dài nhất ở khoảng giữa danh sách (có giọng, không phải cú giật)"""
    ds = [s for s in SH[int(len(SH) * k * 0.6): int(len(SH) * (k * 0.6 + 0.4)) + 1] if not s.get("scare") and not s.get("lang")] or SH
    return max(ds, key=lambda s: s["end"] - s["start"])


def _phang(SH):
    """gộp 44 s đầu thành 2 shot dài (người dựng quên cắt)"""
    a = SH[0]["a"]; sau = [s for s in SH if s["a"] >= a + 44]
    return [dict(SH[0], b=a + 22, end=SH[0]["start"] + 22), dict(SH[1], a=a + 22, b=sau[0]["a"], start=SH[0]["start"] + 22, end=sau[0]["start"])] + sau


def _sua(SH, sid, **kv): return [dict(s, **kv) if s["id"] == sid else s for s in SH]


# lỗi gài: mỗi lỗi phải ra ĐỎ đúng chữ trong "bat"
THU = {
    "lap": {"bat": "khung lặp", "truoc": lambda SH, CF: (SH, CF), "hinh": lambda F, SH, fps: [F.__setitem__(slice(int(SH[i]["a"] * fps), int(SH[i]["b"] * fps) + 2), F[int((SH[0]["a"] + SH[0]["b"]) / 2 * fps)]) for i in (0, 1, 2, 3) if i < len(SH)]},
    "toi": {"bat": "tối không đọc được", "truoc": lambda SH, CF: (SH, CF), "hinh": lambda F, SH, fps: F.__setitem__(slice(int(_giua(SH)["a"] * fps), int(_giua(SH)["b"] * fps) + 2), F[int(_giua(SH)["a"] * fps): int(_giua(SH)["b"] * fps) + 2] * 0.15)},
    "tong": {"bat": "tông sai", "truoc": lambda SH, CF: (_sua(SH, _giua(SH)["id"], tong="lanh"), CF), "hinh": lambda F, SH, fps: F[int(_giua(SH)["a"] * fps): int(_giua(SH)["b"] * fps) + 2, ..., 0].__iadd__(0.2)},
    "lang": {"bat": "LẶNG mà không lặng", "truoc": lambda SH, CF: ([dict(s, lang="gài lỗi") if len(SH) // 2 <= i < len(SH) // 2 + 6 else s for i, s in enumerate(SH)], CF)},
    "giat": {"bat": "cú giật:", "truoc": lambda SH, CF: (_sua(_sua(SH, SH[1]["id"], scare={"kind": "face"}), SH[2]["id"], scare={"kind": "face"}), {**CF, "giat_toi_da": 1})},
    "dinh": {"bat": "chỗ to nhất", "truoc": lambda SH, CF: (_sua(SH, SH[0]["id"], scare={"kind": "face"}), CF), "tieng": lambda L, SH: L.__setitem__(slice(int(_giua(SH)["a"] * 10) + 3, int(_giua(SH)["a"] * 10) + 5), L.max() + 12)},
    "to": {"bat": "độ to:", "truoc": lambda SH, CF: (SH, CF), "tieng": lambda L, SH: [L.__setitem__(slice(int(s["a"] * 10), int(s["b"] * 10)), L[int(s["a"] * 10): int(s["b"] * 10)] - 14) for s in SH[len(SH) // 2: len(SH) // 2 + 12]]},
    "giong": {"bat": "giọng chìm", "truoc": lambda SH, CF: (SH, CF), "tieng": lambda L, SH: L.__setitem__(slice(max(0, int(_giua(SH)["a"] * 10) - 20), int(_giua(SH)["b"] * 10) + 20), np.maximum(L[max(0, int(_giua(SH)["a"] * 10) - 20): int(_giua(SH)["b"] * 10) + 20], np.median(L) + 2))},
    "phang": {"bat": "đoạn phẳng", "truoc": lambda SH, CF: (_phang(SH), CF), "tieng": lambda L, SH: L.__setitem__(slice(int(SH[0]["a"] * 10), int(SH[0]["a"] * 10) + 450), np.median(L))},
    "xe": {"bat": "làng quê có tiếng xe", "truoc": lambda SH, CF: (_sua(SH, SH[1]["id"], amb={"name": "that_xe_may_pho", "gain": -20}), {**CF, "lang_que": True})},
    "chu": {"bat": "chữ đè hình", "truoc": lambda SH, CF: (SH, CF), "cfg": lambda c: {**c, "speechBubbles": True}},
}


def thu_het(a):
    hong = 0
    for k, t in THU.items():
        r = subprocess.run([sys.executable, os.path.abspath(__file__), "--project", a.project, "--thu", k] + (["--video", a.video] if a.video else []), capture_output=True, text=True, encoding="utf-8", errors="replace", env={**os.environ, "PYTHONUTF8": "1"})
        ok = any(l.startswith("  ĐỎ") and t["bat"] in l for l in r.stdout.splitlines()); hong |= not ok
        print(f"{'BẮT ĐƯỢC' if ok else 'SÓT     '}  {k} ({t['bat']})" + ("" if ok else "\n    " + "\n    ".join(r.stdout.strip().splitlines()[-3:])))
    print(f"RESULT {'fail' if hong else 'ok'} toan_tap thu_het: {len(THU)} lỗi gài"); sys.exit(2 if hong else 0)


def bang(v, SH, L, out):
    from PIL import Image, ImageDraw
    for f in glob.glob(os.path.join(out, "bang_*.jpg")): os.remove(f)
    w, h, C = 192, 96, 10; per = C * 6
    for n in range(0, len(SH), per):
        pg = SH[n:n + per]; R = -(-len(pg) // C); im = Image.new("RGB", (w * C, (h + 14) * R + 120), "#111"); d = ImageDraw.Draw(im)
        for i, s in enumerate(pg):
            r = subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-ss", f"{(s['a'] + s['b']) / 2:.2f}", "-i", v, "-frames:v", "1", "-vf", f"scale={w}:{h}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
            x, y = (i % C) * w, (i // C) * (h + 14)
            if len(r) == w * h * 3: im.paste(Image.frombytes("RGB", (w, h), r), (x, y + 14))
            d.text((x + 2, y), f"{s['id']} {s['a']:.0f}s", fill="#ddd")
        a0, b0 = pg[0]["a"], pg[-1]["b"]; y0 = (h + 14) * R + 10; x = L[int(a0 * 10): int(b0 * 10)]
        if len(x) > 1:
            lo, hi = np.percentile(x, 5), x.max(); pts = [(k * im.width / len(x), y0 + 100 - 100 * (min(max(q, lo), hi) - lo) / (hi - lo + 1e-6)) for k, q in enumerate(x)]
            d.line(pts, fill="#6cf", width=1)
            for s in pg: xx = (s["a"] - a0) / (b0 - a0) * im.width; d.line([(xx, y0), (xx, y0 + 100)], fill="#555")
        im.save(os.path.join(out, f"bang_{n // per + 1:02d}.jpg"), quality=85)


if __name__ == "__main__":
    main()
