#!/usr/bin/env python3
"""audio/can_tieng.py — 7.2.0 cân tiếng động theo giọng, rồi đo bản trộn TRƯỚC khi render hình.

  python audio/can_tieng.py --project P            cân `gain` của từng tiếng trong story/shots.json (chạy sau plan_shots.py, trước mix.py)
  python audio/mix.py       --project P --wav-only trộn build/mix.wav, chưa ghép hình
  python audio/can_tieng.py --project P --do       đo build/mix.wav: giọng có nổi trên nền không, cú giật có phải chỗ to nhất không
  python audio/can_tieng.py --thu-het              gài lỗi giả, chứng minh phép đo bắt được

Vì sao (me-doa-4, 23/12/2026): mức tiếng gõ bằng số đoán, 100/177 tiếng chìm dưới giọng; nâng lên bằng cách đo từng tiếng riêng thì mõ, gà, giọt nước
lại lấn giọng, và chỉ lộ ra sau khi render xong cả phim. Vì vậy: đo từng tiếng để đặt mức, rồi đo bản trộn cuối, cả hai trước khi render.
Mức (0,3 s to nhất của tiếng, so với giọng): gain trong plan >= -10 là tiếng chính (-7 dB), >= -16 thường (-10), còn lại nền (-13); tiếng lặp từ 3 lần
trong một cảnh thấp thêm 3; stinger/hit của cú giật +3. Mức gốc giữ ở `gocGain`, chạy lại bao nhiêu lần cũng ra một kết quả. `"giuGain": true` trên một tiếng = không đụng.
config.json "canTieng": {"them": {"mo_chua": -4}} chỉnh riêng một tiếng cho cả tập.
"""
import argparse, json, os, sys
import numpy as np
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
KIT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [os.path.join(KIT, "audio"), os.path.join(KIT, "tools")]
import giat as GI
NEN = {"wind", "bep_rom", "murmur", "cheer", "cho_sua_xa", "heartbeat", "rain", "crowd"}   # tiếng kéo dài: không bao giờ là tiếng chính
VANG, DO = 8.0, 4.0   # như tools/toan_tap.py
IM = 18                 # 7.3.0: tiếng đập phải hơn nửa giây ngay trước nó mấy dB


def dinh(x, sr):
    """mức của 0,3 s to nhất, dB"""
    x = np.asarray(x, np.float64); x = x.mean(1) if x.ndim > 1 else x; n = int(.3 * sr)
    if len(x) < n: x = np.pad(x, (0, n - len(x)))
    c = np.cumsum(np.r_[0, x ** 2]); return float(10 * np.log10((c[n:] - c[:-n]).max() / n + 1e-9))


def can(P):
    import sfx as SFX
    from dsp import SR
    from mix import load_any
    import re
    f = os.path.join(P, "story", "shots.json"); D = json.load(open(f, encoding="utf-8")); cu = json.dumps(D, ensure_ascii=False)
    fc = os.path.join(P, "config.json"); C = json.load(open(fc, encoding="utf-8")); g0 = float((C.get("sfx") or {}).get("gainDb", -6)); them = (C.get("canTieng") or {}).get("them", {}); nho = {}; so = 0
    for s in D["shots"]:
        L = s.get("sfx") or []
        for c in L:
            if c.get("giuGain"): continue
            ten = c["name"]; goc = c.setdefault("gocGain", c.get("gain", -8)); k = (ten, c.get("dur"), c.get("seed"), c.get("pitch"))
            if k not in nho: nho[k] = dinh(load_any(os.path.join(P, ten)) if re.search(r"\.(wav|mp3|ogg|flac|m4a)$", ten, re.I) else SFX.make(ten, dur=k[1], seed=k[2], pitch=k[3]), SR)
            dich = -7 if goc >= -10 else -10 if goc >= -16 else -13
            if sum(q["name"] == ten for q in L) >= 3: dich -= 3
            if ten in NEN: dich = min(dich, -12)
            if s.get("scare") and ten in ("stinger", "hit", "scream", "thu_giat", "thu_giat_nuoc"): dich = 3
            g = round(float(np.clip(dich + them.get(ten, 0) - nho[k] - g0 - 18, min(goc, -8), 20)), 1); so += abs(g - goc) > .5; c["gain"] = g   # mix.py: mức = tiếng + gain + gainDb + giọng + 18
    if json.dumps(D, ensure_ascii=False) != cu:   # không đổi thì không ghi: giờ sửa của shots.json nằm trong khoá bộ nhớ đệm render
        json.dump(D, open(f, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    if GI.danh(D["shots"]) and not C.get("masterGiat"):
        C["masterGiat"] = {"doan": "scare", "them": 6, "lufs": -14}; json.dump(C, open(fc, "w", encoding="utf-8"), ensure_ascii=False, indent=1); print("config: masterGiat bật cho các cảnh scare= (bước chuẩn độ to không còn kéo cú giật xuống)")
    print(f"RESULT ok can_tieng: {sum(len(s.get('sfx') or []) for s in D['shots'])} tiếng, {so} tiếng đổi mức")


def do(L, G, SH, k0=0):
    """L, G: dB mỗi 0,1 s của bản trộn và của giọng. Cùng phép đo với toan_tap.py (giọng chìm, đỉnh)"""
    red, yel = [], []; noi = np.zeros(len(L), bool); gv = G > max(np.percentile(G, 55), np.percentile(G, 98) - 30); m = min(len(L) - k0, len(gv)); noi[k0:k0 + m] = gv[:m]
    giat = [s for s in SH if GI.kieu(s) in GI.DANH]; g_ = np.zeros(len(L), bool)
    for s in giat: g_[int(s["start"] * 10): int(s["end"] * 10)] = True
    for s in SH:
        if GI.kieu(s) in GI.THAT or s.get("hush"): continue
        a, b = max(0, int(s["start"] * 10) - 20), int(s["end"] * 10) + 20; x, k = L[a:b][~g_[a:b]], noi[a:b][~g_[a:b]]
        if k.sum() < 8 or (~k).sum() < 8: continue
        d = float(np.median(x[k]) - np.percentile(x[~k], 75))
        if d >= VANG: continue
        nguon = ", ".join(([f"amb {s['amb']['name']} {s['amb'].get('gain')}"] if s.get("amb") else []) + [f"{c['name']} {c.get('gain')}" for c in s.get("sfx") or []])
        (red if d < DO else yel).append(f"giọng chìm: {s['id']} ({s['start']:.1f} s) giọng chỉ nổi {d:.1f} dB (cần {DO:.0f}, tốt là {VANG:.0f}); đang có: {nguon or 'chỉ nhạc'}")
    if giat:
        i = int(np.argmax(L)) / 10
        if not any(t - .3 <= i <= t + 1.2 for t in GI.danh(SH)): red.append(f"chỗ to nhất ở {i:.1f} s, không phải cú giật ({', '.join(s['id'] for s in giat)}): tăng masterGiat.them")
    for t in GI.danh(SH):   # 7.3.0: không im trước cú đánh thì tiếng to mấy cũng không giật
        i = int(round(t * 10)); truoc, dinh = L[max(0, i - 6):max(1, i - 1)], L[i:i + 5]
        if len(truoc) and len(dinh) and (d := float(np.max(dinh) - np.max(truoc))) < IM: red.append(f"trước cú giật {t:.1f} s chưa im: tiếng đập chỉ hơn nửa giây ngay trước nó {d:.0f} dB (cần {IM}); dời lời nói hoặc tiếng động đang nằm trong nửa giây đó")
    return red, yel


def thu_het():
    r = np.random.default_rng(1); n = 600; SH = [{"id": f"s{i}", "start": i * 6.0, "end": i * 6.0 + 6} for i in range(10)]; SH[9]["scare"] = {"kind": "face"}
    noi = (np.arange(n) // 12) % 2 == 0; noi[534:541] = False; G = np.where(noi, -20., -80.) + r.normal(0, 1, n); L = np.where(noi, -18., -40.) + r.normal(0, 1, n); L[541:546] = -6; ok = True
    def t(ten, L2, doi):
        nonlocal ok
        red, _ = do(L2, G, SH); q = (not red) if doi is None else any(doi in x for x in red); ok &= q; print(("BẮT ĐƯỢC " if doi else "SẠCH     ") if q else "TRƯỢT    ", ten, red[:1])
    t("bản trộn đúng: không báo gì", L, None)
    a = L.copy(); a[180:240] = np.maximum(a[180:240], -20); t("mõ to bằng giọng ở s3", a, "s3")
    a = L.copy(); a[536:539] = -18; t("có người nói sát trước cú giật", a, "chưa im")
    from toan_tap import lech_giong   # 7.3.1: clip 35 giây, vài câu, tiếng to ở cuối: giọng vẫn phải khớp ở giây 0
    g2 = np.full(350, -100.); g2[15:32] = g2[52:76] = g2[102:119] = g2[273:287] = g2[310:326] = -16; l2 = np.full(350, -42.); l2[g2 > -50] = -8; l2[330:350] = -20; k2 = lech_giong(l2, g2); k3 = lech_giong(np.concatenate([np.full(80, -40.), l2]), g2); q = (k2, k3) == (0, 80); ok &= q; print("ĐÚNG     " if q else "TRƯỢT    ", f"dò chỗ bắt đầu của giọng: clip ngắn {k2}, có đoạn mở đầu 8 giây {k3}")
    a = L.copy(); a[100] = -3; t("một chỗ khác to hơn cú giật", a, "không phải cú giật")
    print(f"RESULT {'ok' if ok else 'fail'} can_tieng --thu-het"); return ok


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); ap.add_argument("--project"); ap.add_argument("--do", action="store_true"); ap.add_argument("--thu-het", action="store_true"); a = ap.parse_args()
    if a.thu_het: sys.exit(0 if thu_het() else 1)
    if not a.project: ap.error("--project")
    if not a.do: return can(a.project)
    from toan_tap import tieng, lech_giong
    P = a.project; C = json.load(open(os.path.join(P, "config.json"), encoding="utf-8")); w = os.path.join(P, "build", "mix.wav")
    if not C.get("voiceover"): print("RESULT ok can_tieng --do: dự án chưa có giọng, bỏ qua"); return
    if not os.path.exists(w): sys.exit("RESULT fail can_tieng --do: chưa có build/mix.wav (python audio/mix.py --project P --wav-only)")
    L, G = tieng(w), tieng(os.path.join(P, C["voiceover"])); red, yel = do(L, G, json.load(open(os.path.join(P, "story", "shots.json"), encoding="utf-8"))["shots"], lech_giong(L, G))
    for x in red: print("  ĐỎ   " + x)
    for x in yel[:15]: print("  vàng " + x)
    print(f"RESULT {'fail' if red else 'ok'} can_tieng --do: {len(red)} đỏ, {len(yel)} vàng" + ("   (hạ tiếng/nền của cảnh đó trong plan.txt hoặc canTieng.them, hay music.gainDb; trộn lại; CHƯA render)" if red else "")); sys.exit(2 if red else 0)


if __name__ == "__main__":
    main()
