"""tools/thu_mix.py — 7.4.0: chứng minh nền liền, vang giọng và khoảng lặng trước cú giật của audio/mix.py bằng số đo (khoảng 10 giây, không GPU).
Chạy: python tools/thu_mix.py      Dòng cuối: RESULT ok|fail thu_mix"""
import json, os, subprocess, sys, tempfile, shutil
import numpy as np
K = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [os.path.join(K, "audio"), os.path.join(K, "tools")]
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8", errors="replace")
import mix as M, sfx as SFX
from dsp import SR, secs
import soundfile as sf
ok = True
def kt(ten, dk, noi=""):
    global ok; ok &= bool(dk); print("ĐÚNG " if dk else "SAI  ", ten, noi)
muc = lambda x, h=.05: 20 * np.log10(np.sqrt((x[: len(x) // secs(h) * secs(h)].mean(1).reshape(-1, secs(h)) ** 2).mean(1)) + 1e-9)
# 1. nền liền: 12 cảnh 2,4 s cùng một nền → không cảnh nào làm hụt; vị trí trong bản thu chạy tiếp
S = [dict(id=f"s{i}", start=i * 2.4, end=(i + 1) * 2.4, amb=dict(name="that_ech_dem", gain=-20 if i < 6 else -26)) for i in range(12)]; n = secs(28.8)
r = np.random.default_rng(3); goc = r.standard_normal((secs(10), 2)).astype(np.float32) * .1; tao = lambda am: goc
b, so = M.nen_lien(S, n, tao); L = muc(b, .1); kt("12 cảnh cùng nền là một nền", so == 1, so); kt("không hụt ở chỗ cắt cảnh", L[5:140].min() > np.median(L[5:140]) - 2.5, f"thấp nhất {L[5:140].min() - np.median(L[5:140]):.1f} dB"); kt("đổi mức theo cảnh", -7.5 < np.median(L[150:280]) - np.median(L[5:140]) < -4.5)
cu = np.zeros_like(b)   # cách cũ: mỗi cảnh phát lại từ đầu, mờ 0,4 s
for s in S:
    y = goc[: secs(2.4)].copy(); f = secs(.4); y[:f] *= np.linspace(0, 1, f)[:, None]; y[-f:] *= np.linspace(1, 0, f)[:, None]; i = secs(s["start"]); cu[i:i + len(y)] += y * .1
Lc = muc(cu, .1); kt("phép đo bắt được cách cũ", Lc[5:140].min() < np.median(Lc[5:140]) - 6, f"{Lc[5:140].min() - np.median(Lc[5:140]):.1f} dB")
S2 = [dict(id="a", start=0, end=5, amb=dict(name="x", gain=-20)), dict(id="b", start=5, end=10, amb=dict(name="y", gain=-20))]; L = muc(M.nen_lien(S2, secs(10), tao)[0], .1); kt("đổi nền: chồng mép, không có lỗ", L[8:90].min() > np.median(L[8:90]) - 4, f"{L[8:90].min() - np.median(L[8:90]):.1f} dB")
# 2. vang: đuôi giọng tắt dần sau khi ngừng nói, tắt được
v = np.zeros((secs(4), 2), np.float32); t = np.arange(secs(1.5)) / SR; v[: len(t)] = (.1 * np.sin(2 * np.pi * 220 * t) * np.sin(2 * np.pi * 3 * t))[:, None] + r.standard_normal((len(t), 2)) * .02
x = M.giong_vang(v, [], {"kinhDi": True}); L = muc(x); g = np.median(L[4:28]); d = [L[int((1.5 + o) / .05)] - g for o in (.1, .3, .6, 1.8)]
kt("đuôi vang giảm dần", d[0] > d[1] > d[2] > d[3] and -32 < d[0] < -10, " ".join(f"{q:.0f}" for q in d) + " dB"); kt("phim thường: giọng giữ nguyên", M.giong_vang(v, [], {}) is v); kt('"vang": false thì tắt', M.giong_vang(v, [], {"kinhDi": True, "vang": False}) is v)
xa = M.giong_vang(v, [dict(start=0, end=2, giong="xa")], {}); kt("giong=xa khác giọng gần, đuôi dài hơn", muc(xa)[int(1.9 / .05)] > L[int(1.9 / .05)] + 3)
# 3. cả bản trộn: nền rút trước cú giật, cú giật nổi, tiếng phụ không lọt vào khoảng lặng
P = tempfile.mkdtemp(prefix="thu_mix_"); [os.makedirs(os.path.join(P, d)) for d in ("story", "build")]
SH = [dict(id=f"s{i}", start=i * 2.0, end=i * 2.0 + 2, amb=dict(name="that_ech_dem", gain=-14), sfx=[]) for i in range(10)]; SH[5].update(scare=dict(kind="hand", at=1.0, duck=.8), sfx=[dict(at=1.0, name="thu_giat", gain=-3)]); SH[4]["sfx"] = [dict(at=1.9, name="thu_loi_nuoc", gain=-3)]
sf.write(P + "/v.wav", np.concatenate([v[: secs(1.5)], np.zeros((secs(18.5), 2), np.float32)]), SR); json.dump(dict(voiceover="v.wav", kinhDi=True, music=dict(enabled=False), title="t"), open(P + "/config.json", "w")); json.dump(dict(duration=20, shots=SH), open(P + "/story/shots.json", "w"))
q = subprocess.run([sys.executable, os.path.join(K, "audio", "mix.py"), "--project", P, "--wav-only"], capture_output=True, text=True, encoding="utf-8"); kt("mix.py chạy", q.returncode == 0, q.stderr[-400:])
if q.returncode == 0:
    y = sf.read(P + "/build/mix_raw.wav", always_2d=True)[0]; L = muc(y); nen = np.median(L[120:160]); lang = L[int(10.45 / .05):int(10.95 / .05)].max(); dinh = L[int(11 / .05):int(11.4 / .05)].max()
    nuoc = L[int(9.92 / .05):int(10.1 / .05)].max(); kt("gần im trước cú giật", lang < nuoc - 28 and lang < nen, f"thấp hơn tiếng lội nước ngay trước {nuoc - lang:.0f} dB, thấp hơn nền {nen - lang:.0f} dB"); kt("không phải im tuyệt đối", lang > -110, f"{lang:.0f} dB"); kt("rút dần, không cắt phụt", nen - 22 < L[int(9.5 / .05)] < nen - 2, f"{L[int(9.5 / .05)] - nen:.0f} dB"); kt("cú giật hơn chỗ lặng 18 dB trở lên", dinh - lang > 18, f"{dinh - lang:.0f} dB")
shutil.rmtree(P, ignore_errors=True)
# 4. kho tiếng: tệp nào khai cũng mở được, các bản khác nhau
hong = [k for k, m in SFX.REAL.items() if not np.abs(SFX.make(k, dur=2)).max() > .1]; kt("mọi bản thu thật đều có tiếng", not hong and len(SFX.REAL) > 40, f"{len(SFX.REAL)} bản {hong}")
a, c = SFX.make("thu_giuong_ket", seed=1), SFX.make("thu_giuong_ket", seed=2); kt("seed đổi bản thu", len(a) != len(c) or np.abs(a - c).max() > .1)
print(f"RESULT {'ok' if ok else 'fail'} thu_mix"); sys.exit(0 if ok else 1)
