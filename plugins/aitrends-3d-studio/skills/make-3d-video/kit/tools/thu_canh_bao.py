"""tools/thu_canh_bao.py — chứng minh canh_bao.py, sua_tay.py và plan_shots.py còn bắt được lỗi: dựng một dự án giả trong thư mục tạm, gài từng lỗi, mỗi lỗi PHẢI ra đúng mã.
Chạy:  python tools/thu_canh_bao.py      (khoảng 30 giây, không dùng GPU, không đụng dự án thật)      Dòng cuối: RESULT ok|fail thu_canh_bao
Phần đo miệng (C6) chạy trên máy dựng hình thật nằm ở tools/kiem25d/thu_het.sh (mieng_khep, mieng_ha_mai, mieng_dung, mieng_sau_lung)."""
import concurrent.futures, json, os, shutil, subprocess, sys, tempfile, time
sys.stdout.reconfigure(encoding="utf-8")
KIT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); GOC = tempfile.mkdtemp(prefix="thu_canh_bao_")
LOI = [("NARRATOR", "Trưa nay mẹ ra ao"), ("MẸ", "Rau nhà con đây bác"), ("BÀ TƯ", "Bác cảm ơn con nhé"), ("NARRATOR", "Chiều xuống nước vẫn lặng"), ("NARRATOR", "Đêm về đèn tắt hẳn")]
PLAN = """@ gio=trưa vat=rau/mồng tơi:me
s1 | Trưa nay | aoLang | wide | K | toàn ao. Góc: G3 trên cao; trượt ngang | who=me props=ao do=đi
s2 | Rau nhà con | aoLang | medium | A | mẹ đưa rau. Góc: ngang mắt; máy lùi | who=me,batu props=rau do=đưa trao=rau:batu risk=none
s3 | Bác cảm ơn | aoLang | closeup | A | cận bà. Góc: ngang mắt; đứng yên | who=batu props=rau do=ôm giu=rau:batu risk=none
@ gio=chiều xế
s4 | Chiều xuống | aoLang | wide | A | mặt ao. Góc: G2; đẩy chậm | props=mặt ao do=lặng
@ gio=đêm
s5 | Đêm về | aoLang | wide | A | ao đêm. Góc: G3; trượt | props=đèn do=tắt
"""


def ghi(f, o): os.makedirs(os.path.dirname(f), exist_ok=True); open(f, "w", encoding="utf-8").write(o if isinstance(o, str) else json.dumps(o, ensure_ascii=False))
def lui(f, s): t = time.time() - s; os.utime(f, (t, t))


class DA:
    """một dự án sạch: canh_bao phải ra 0 chặn"""
    def __init__(s, ten):
        s.P = os.path.join(GOC, ten, "projects", "p"); s.V = os.path.join(GOC, ten, "build_voice", "p"); W, L, t = [], [], .2
        for n, (v, c) in enumerate(LOI):
            a = t
            for w in c.split(): W.append(dict(word=w, start=round(t, 2), end=round(t + .55, 2), speaker=v)); t += .6
            L.append(dict(speaker=v, start=a, end=t, text=c, line=n + 10)); t += .3
        s.dai = round(t, 2); ghi(f"{s.P}/timeline/words.json", {"words": W}); ghi(f"{s.P}/timeline/lines.json", L); ghi(f"{s.P}/config.json", {"title": "t", "duration": s.dai}); ghi(f"{s.P}/story/plan.txt", PLAN)
        ghi(f"{s.V}/soat_giong.json", {"do": []}); ghi(f"{s.P}/scenes/shots/a.js", "".join(f"shot('s{i}', {{ draw() {{ mieng(MAU.mieng(info.globalT, 'X')) }} }});\n" for i in range(1, 6))); lui(f"{s.P}/scenes/shots/a.js", 900)
        ghi(f"{s.P}/build/kiem25d.json", {"out": {i: {"luc": time.time() * 1000, "loi": []} for i in ("s2", "s3")}}); ghi(f"{s.P}/story/audit/chunk_01.json", {f"s{i}": {"ok": True} for i in range(1, 6)})
        for i in (1, 2, 3): s.anh(f"s{i}", "#f4f6f4")
        s.anh("s4", "#c07838"); s.anh("s5", "#182030")
    def anh(s, i, mau): d = f"{s.P}/build/ban_dung/truc_tiep"; os.makedirs(d, exist_ok=True); subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", f"color=c={mau.replace('#', '0x')}:s=480x270", "-frames:v", "1", f"{d}/{i}.jpg"], check=True)
    def thay(s, a, b): f = f"{s.P}/story/plan.txt"; t = open(f, encoding="utf-8").read(); assert a in t, a; ghi(f, t.replace(a, b))
    def chay(s, tep, *x): r = subprocess.run([sys.executable, os.path.join(KIT, "tools", tep), "--project", s.P, *x], capture_output=True, text=True, encoding="utf-8", errors="replace", env={**os.environ, "PYTHONUTF8": "1"}); return r.returncode, r.stdout + r.stderr
    def plan(s, *x): return s.chay("plan_shots.py", "--pace-ok", *x)
    def sj(s): return json.load(open(f"{s.P}/story/shots.json", encoding="utf-8"))
    def canh(s, i): return next(x for x in s.sj()["shots"] if x["id"] == i)
    def ma(s, *x): s.ma_thoat, s.ra = s.chay("canh_bao.py", *x); return {e["id"]: e for e in json.load(open(f"{s.P}/story/canh_bao.json", encoding="utf-8"))}


def cb(ten, sua, can, chan=True, *, truoc=None):
    """sua(d) gài lỗi sau khi lập kế hoạch (truoc: gài vào plan.txt trước); can = mã phải có (None = phải sạch)"""
    def f():
        d = DA(ten)
        if truoc: truoc(d)
        m, r = d.plan()
        if m: return False, r[-300:]
        if sua: sua(d)
        e = d.ma(); chot = d.ma_thoat == (2 if chan else 0)
        if can is None: return not any(x["chan"] for x in e.values()) and chot, d.ra[-400:]
        if can[0] == "~": return not any(k.startswith(can[1:]) for k in e) and chot, d.ra[-400:]   # mã này phải KHÔNG có
        return can in e and e[can]["chan"] == chan and chot, d.ra[-400:]
    return ten, f


def doi_json(f, g): o = json.load(open(f, encoding="utf-8")); g(o); ghi(f, o)
SO = {"ok": False, "problems": [{"kind": "action", "what": "chân không bước"}]}
def audit(d, ten, o, tuoi): f = f"{d.P}/story/audit/{ten}.json"; ghi(f, o); lui(f, tuoi)
def xau_ma(d): f = f"{d.P}/story/audit/z.json"; open(f, "wb").write('{"s2": {"ok": false, "problems": [{"kind": "light", "what": "ch'.encode() + b"\xf5" + 'ng tối"}]}}'.encode())
def chu_y(d): audit(d, "b", {"s2": SO}, 0); d.ma(); d.chay("canh_bao.py", "--chu-y", "C4-s2", "--loi", "giữ nguyên cảnh này")
def giong_chu_y(d):
    ghi(f"{d.V}/soat_giong.json", {"do": [{"loai": "nghi-doc-lap", "tu": .8, "den": 1.35, "noi": "x"}]}); ghi(f"{d.P}/story/canh_bao_chu_y.json", [{"id": "C1-10-2", "ly_do": "cố ý"}])


TAY = lambda d, *ds: ghi(f"{d.P}/story/sua_tay.jsonl", "".join(json.dumps(x, ensure_ascii=False) + "\n" for x in ds))
def cat(d, t, mo="dời điểm cắt s3|s4"): a = d.canh("s4")["start"]; return {"mo": mo, "phep": [{"tep": "shots", "duong": ["shots", "#s3", "end"], "cu": a, "moi": t}, {"tep": "shots", "duong": ["shots", "#s4", "start"], "cu": a, "moi": t}]}
def tay(ten, f):
    def g():
        d = DA(ten); m, r = d.plan()
        return f(d) if not m else (False, r[-300:])
    return ten, g
def t_giu(d): a = d.canh("s4")["start"]; TAY(d, cat(d, a + .4)); m, r = d.plan(); return m == 0 and abs(d.canh("s3")["end"] - a - .4) < .01 and abs(d.canh("s4")["start"] - a - .4) < .01 and "kept" in r, r[-300:]
def t_hoan_tac(d): a = d.canh("s4")["start"]; x = cat(d, a + .4); TAY(d, x, {**x, "mo": "hoàn tác: dời"}); m, r = d.plan(); return m == 0 and abs(d.canh("s4")["start"] - a) < .01, r[-300:]
def t_lech(d):
    TAY(d, cat(d, d.canh("s4")["start"] + .4)); d.thay("s4 | Chiều xuống", "s4 | nước vẫn"); truoc = d.sj(); m, r = d.plan(); giu = d.sj() == truoc; m2, r2 = d.plan("--bo-tay", "s3.end,s4.start"); m3, r3 = d.plan()
    return m == 1 and "hand edit" in r and giu and m2 == 0 and m3 == 0, f"{m}{giu}{m2}{m3} {r[-200:]} {r2[-200:]}"
def t_am(d):
    d.thay("do=lặng", "do=lặng amb=pond_under:-24 sfx=tom@0.5:-20"); d.plan(); K = lambda du, a, b: {"mo": "âm lượng", "phep": [{"tep": "shots", "duong": ["shots", "#s4", *du], "cu": a, "moi": b}]}
    TAY(d, K(["amb", "gain"], -24.0, -30), K(["amb", "gain"], -30, -33), {"mo": "bỏ hiệu ứng", "phep": [{"tep": "shots", "duong": ["shots", "#s4", "sfx"], "cu": d.canh("s4")["sfx"]}]}); m, r = d.plan(); x = d.canh("s4")
    d.thay("amb=pond_under:-24", "amb=pond_under:-33"); m2, r2 = d.plan(); return m == 0 and x["amb"]["gain"] == -33 and "sfx" not in x and m2 == 0, r[-200:] + r2[-200:]   # chép phần chỉnh vào plan.txt rồi thì không báo lệch
def t_mat_canh(d): TAY(d, cat(d, d.canh("s4")["start"] + .4)); f = f"{d.P}/story/plan.txt"; ghi(f, "\n".join(l for l in open(f, encoding="utf-8").read().split("\n") if not l.startswith("s4"))); m, r = d.plan(); return m == 1 and "không còn trong kế hoạch" in r, r[-300:]
def t_gio_sai(d): d.thay("@ gio=đêm", "@ gio=khuya lắm"); m, r = d.plan(); return m == 1 and "gio=khuya" in r, r[-200:]
def t_canh_im(d):
    d.thay("@ gio=đêm", "s4b | +1.1 | aoLang | wide | A | mặt ao không tiếng. Góc: G2; đứng yên | props=mặt ao do=lặng\n@ gio=đêm"); m, r = d.plan(); a, b = d.canh("s4"), d.canh("s4b"); d.thay("+1.1", "+30"); m2, r2 = d.plan()
    return m == 0 and abs(b["start"] - a["start"] - 1.1) < .01 and a["end"] == b["start"] and m2 == 1 and "too long" in r2, r[-300:] + r2[-200:]
def t_vat_la(d): d.thay("giu=rau:batu", "giu=cá:batu"); m, r = d.plan(); return m == 1 and "giu=cá" in r, r[-200:]
def t_gop(d):
    audit(d, "fix1", {"s2": {"ok": True}}, 10); audit(d, "sample", {"s2": SO}, 500); d.chay("audit_prep.py", "--merge"); o = json.load(open(f"{d.P}/story/audit.json", encoding="utf-8")); return o["s2"]["ok"] is True, str(o)


def giong5(d, sau=None):
    """câu của s4 thành câu gây sợ: đọc nhanh, bỏ hết chữ trong 2,5 giây trước; sau=giây: chữ kế tiếp của s5 kéo sát lại"""
    im4(d)
    def f(o):
        w = o["words"]; i = next(k for k, x in enumerate(w) if x["word"] == "Chiều"); t = w[i]["start"]; cuoi = max(x["end"] for x in w if x["start"] < t + .4 and x["start"] >= t)
        for x in w[:i]:
            if x["end"] > t - 2.5: x["start"], x["end"] = round(t - 2.7 + .001 * w.index(x), 3), round(t - 2.6, 3)
        if sau: next(x for x in w[i:] if x["start"] >= cuoi)["start"] = round(cuoi + sau, 3)
    doi_json(f"{d.P}/timeline/words.json", f)


def toi13(d): doi_json(f"{d.P}/config.json", lambda o: o.update(kinhDi=True)); [d.anh(f"s{i}", "#3c4248") for i in range(1, 6)]
def doc15(d, b):
    """thêm 60 chữ người kể đọc đều, mỗi chữ b giây, sau lời có sẵn"""
    toi13(d)
    def f(o): t = o["words"][-1]["end"] + 1; o["words"] += [dict(word=f"chữ{i}", start=round(t + i * b, 3), end=round(t + (i + .9) * b, 3), speaker="NARRATOR") for i in range(400)]
    doi_json(f"{d.P}/timeline/words.json", f)
def im4(d):
    """đọc cảnh s4 thật nhanh rồi im, để cú giật có chỗ lặng"""
    def f(o):
        w = o["words"]; i = next(k for k, x in enumerate(w) if x["word"] == "Chiều"); a = w[i]["start"]
        for n, x in enumerate(w[i:i + 5]): x["start"], x["end"] = round(a + .06 * n, 3), round(a + .06 * n + .05, 3)
    doi_json(f"{d.P}/timeline/words.json", f)


THU = [
    cb("sach", None, None, False),
    cb("c1_doc_lap", lambda d: ghi(f"{d.V}/soat_giong.json", {"do": [{"loai": "nghi-doc-lap", "tu": .8, "den": 1.35, "noi": "x"}]}), "C1-10-2"),
    cb("c1_hai_vai", lambda d: ghi(f"{d.V}/soat_giong.json", {"do": [{"loai": "vai-giong-nhau", "vai": ["MẸ", "BÀ TƯ"], "noi": "x"}]}), "C1-vai-BÀ TƯ+MẸ"),
    cb("c1_chua_soat", lambda d: (os.remove(f"{d.V}/soat_giong.json"), ghi(f"{d.V}/own_voice_report.json", {})), "C1-chua-soat"),
    cb("c1_giong_moi", lambda d: (lui(f"{d.V}/soat_giong.json", 100), ghi(f"{d.V}/voiceover.wav", "x")), "C1-chua-soat"),
    cb("c1_co_y", giong_chu_y, None, False),
    cb("c4_hong", lambda d: audit(d, "b", {"s2": SO}, 0), "C4-s2"),
    cb("c4_sua_chua_soat", lambda d: (audit(d, "b", {"s2": SO}, 300), lui(f"{d.P}/story/audit/chunk_01.json", 600), lui(f"{d.P}/scenes/shots/a.js", 0), doi_json(f"{d.P}/build/kiem25d.json", lambda o: [x.update(luc=time.time() * 1000 + 9e3) for x in o["out"].values()]), [os.utime(f"{d.P}/build/ban_dung/truc_tiep/s{i}.jpg") for i in (4, 5)]), "C4-s2"),
    cb("c4_soat_lai_dat", lambda d: audit(d, "a_cu", {"s2": SO}, 600), None, False),
    cb("c4_loi_ma_chu", xau_ma, "C4-s2"),
    cb("c4_co_y", chu_y, None, False),
    cb("c6_mieng", lambda d: doi_json(f"{d.P}/build/kiem25d.json", lambda o: o["out"]["s3"]["loi"].append({"loai": "mieng-khep", "muc": "ĐỎ", "noi": "x"})), "C6-s3"),
    cb("c6_chua_do", lambda d: os.remove(f"{d.P}/build/kiem25d.json"), "C6-chua-do"),
    cb("c6_sua_sau_do", lambda d: doi_json(f"{d.P}/build/kiem25d.json", lambda o: o["out"]["s3"].update(luc=1)), "C6-chua-do"),
    cb("c6_go_tay", lambda d: (ghi(f"{d.P}/scenes/shots/b.js", "shot('s2', { mieng: noiMieng(t, 0, 2) });"), doi_json(f"{d.P}/build/kiem25d.json", lambda o: [x.update(luc=time.time() * 1000 + 9e3) for x in o["out"].values()])), "C6-s2"),
    cb("c7_thieu_gio", None, "C7-thieu", truoc=lambda d: d.thay("@ gio=trưa vat", "@ vat")),
    cb("c7_trang_nhu_trua", lambda d: d.anh("s4", "#f4f6f4"), "C7-s4"),
    cb("c7_look_nguoc", None, "C7-s5-look", truoc=lambda d: d.thay("@ gio=đêm", "@ gio=đêm look=clearDay")),
    cb("c7_hoi_tuong", lambda d: d.anh("s4", "#f4f6f4"), None, False, truoc=lambda d: d.thay("do=lặng", "do=lặng look=flashback")),
    cb("c8_chua_trao", None, "C8-s3-rau", truoc=lambda d: d.thay("trao=rau:batu", "giu=rau:me")),
    cb("c8_quen_ghi", None, "C8-s3-rau", truoc=lambda d: d.thay(" giu=rau:batu", "")),
    cb("c8_trao_hai_lan", None, "C8-s3-rau", truoc=lambda d: d.thay("giu=rau:batu", "trao=rau:batu")),
    cb("c8_khong_so", None, "C8-chua-co-so", False, truoc=lambda d: (d.thay(" vat=rau/mồng tơi:me", ""), d.thay("trao=rau:batu ", ""), d.thay("giu=rau:batu ", ""))),
    cb("c10_toan_day_cham", None, "C10-tap", False, truoc=lambda d: (d.thay("trượt ngang", "đẩy chậm"), d.thay("máy lùi", "đứng yên"))),
    cb("c12_sach", None, None, False, truoc=lambda d: (im4(d), d.thay("s4 | Chiều", "s4 | Chiều"), d.thay("do=lặng", "do=lặng scare=hand@1.2 so=bàn tay"))),
    cb("c12_lo_hinh", None, "C12-s4-lo", truoc=lambda d: (im4(d), d.thay("cận bà.", "cận bà, một bàn tay thò ra."), d.thay("do=lặng", "do=lặng scare=hand@1.2 so=bàn tay"))),
    cb("c12_co_y", None, None, False, truoc=lambda d: (im4(d), d.thay("cận bà.", "cận bà, một bàn tay thò ra."), d.thay("do=lặng", "do=lặng scare=hand@1.2 so=bàn tay gieo=1"))),
    cb("c12_lo_loi", None, "C12-s4-loi", truoc=lambda d: (im4(d), d.thay("do=lặng", "do=lặng scare=hand@1.2 so=cảm ơn"))),
    cb("c12_de_loi", None, "C12-s4-noi-10.3", truoc=lambda d: d.thay("do=lặng", "do=lặng scare=hand@.3 so=bàn tay")),
    cb("c12_hut_treo", None, "C12-s4-hut", truoc=lambda d: d.thay("do=lặng", "do=lặng scare=hut@.3 sfx=tom@0.3:-20")),
    cb("c12_mat_treo", None, "C12-s4-mat", truoc=lambda d: d.thay("do=lặng", "do=lặng scare=mat")),
    cb("c12_im_co_tieng", None, "C12-s4-im", truoc=lambda d: (im4(d), d.thay("do=lặng", "do=lặng scare=im@1.2 so=bàn tay sfx=tom@1.5:-20"))),
    cb("c12_giong_sach", None, None, False, truoc=lambda d: (giong5(d), d.thay("do=lặng", "do=lặng scare=giong so=bàn tay"))),
    cb("c12_giong_truoc", None, "C12-s4-noi-10.0", truoc=lambda d: (im4(d), d.thay("do=lặng", "do=lặng scare=giong so=bàn tay"))),
    cb("c12_giong_on", None, "C12-s4-giong-on", truoc=lambda d: (giong5(d), d.thay("do=lặng", "do=lặng scare=giong so=bàn tay sfx=tom@.4:-20"))),
    cb("c12_giong_sau", None, "C12-s4-giong-sau", truoc=lambda d: (giong5(d, .4), d.thay("do=lặng", "do=lặng scare=giong so=bàn tay"))),
    cb("c13_sach", None, None, False, truoc=toi13),
    cb("c13_qua_sang", lambda d: d.anh("s3", "#9a9e90"), "C13-s3-sang", truoc=toi13),
    cb("c13_den_dac", lambda d: d.anh("s3", "#0c0d10"), "C13-s3-den", truoc=toi13),
    cb("c13_khong_kinh_di", lambda d: d.anh("s3", "#9a9e90"), None, False),
    cb("c14_may_tao", None, "C14-cua_go_ket", truoc=lambda d: (toi13(d), d.thay("do=lặng", "do=lặng sfx=cua_go_ket@.4:-20"))),
    cb("c14_that", None, None, False, truoc=lambda d: (toi13(d), d.thay("do=lặng", "do=lặng sfx=thu_cua_ket@.4:-20"))),
    cb("c14_khong_kinh_di", None, None, False, truoc=lambda d: d.thay("do=lặng", "do=lặng sfx=cua_go_ket@.4:-20")),
    cb("c14_giat_that", None, None, False, truoc=lambda d: (toi13(d), im4(d), d.thay("do=lặng", "do=lặng scare=hand@1.2 so=bàn tay"))),
    cb("c15_cham", None, "C15-cham", False, truoc=lambda d: doc15(d, .40)),
    cb("c15_vua", None, "~C15", False, truoc=lambda d: doc15(d, .266)),
    cb("c15_nhanh", None, "C15-nhanh", False, truoc=lambda d: doc15(d, .20)),
    cb("c16_doc_ho", None, "C16-10", False, truoc=lambda d: (toi13(d), ghi(f"{d.P}/input/script.txt", 'Kể:\n"Trưa nay mẹ ra ao"'))),
    cb("c16_dung_vai", None, "~C16", False, truoc=lambda d: (toi13(d), ghi(f"{d.P}/input/script.txt", '"Rau nhà con đây bác"'))),
    cb("c17_khong_nen", None, "C17-nen", False, truoc=toi13),
    cb("c17_co_nen", None, "~C17-nen", False, truoc=lambda d: (toi13(d), d.thay("@ gio=trưa ", "@ gio=trưa amb=that_ech_dem:-24 "))),
    tay("tay_giu_diem_cat", t_giu), tay("tay_hoan_tac", t_hoan_tac), tay("tay_lech_thi_dung", t_lech), tay("tay_am_luong", t_am), tay("tay_mat_canh", t_mat_canh),
    tay("plan_gio_sai", t_gio_sai), tay("plan_canh_im", t_canh_im), tay("plan_vat_la", t_vat_la), tay("gop_soat_theo_gio", t_gop),
]


def c5():
    d = DA("c5"); d.plan(); ghi(f"{d.P}/story/gop_y.json", {"so": 1, "ds": [{"so": 1, "canh": "s3", "tt": "hoi"}]}); d.ma(); return d.ma_thoat == 2 and "câu hỏi #1" in d.ra, d.ra[-300:]
THU.append(("c5_chua_tra_loi", c5))


if __name__ == "__main__":
    def mot(x):
        try: return x[0], *x[1]()
        except Exception as e: return x[0], False, repr(e)
    chi = set(sys.argv[1:]); hong = 0; ds = [x for x in THU if not chi or x[0] in chi]
    with concurrent.futures.ThreadPoolExecutor(min(6, os.cpu_count() or 4)) as ex:
        for ten, ok, noi in ex.map(mot, ds):
            print(f"{'ĐÚNG' if ok else 'SAI '}  {ten}"); hong += not ok
            if not ok: print("    " + str(noi).replace("\n", "\n    "))
    shutil.rmtree(GOC, ignore_errors=True); print(f"RESULT {'fail' if hong else 'ok'} thu_canh_bao: {len(ds) - hong}/{len(ds)}"); sys.exit(bool(hong))
