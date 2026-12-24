#!/usr/bin/env python3
"""tools/nang_luc.py — 4.8.0 what the kit can draw, as a plain-language sheet for the script writer (the "hợp đồng hình").

  python tools/nang_luc.py --out D:/AI_youtube/kich-ban [--root <studio>]   writes NANG_LUC_3D.md and SO_GHI_LOI_HINH.md
  python tools/nang_luc.py --hoi "xâu đồng xu" "bàn tay xương" [--json]       status of single things the script mentions
  (import) from nang_luc import Capability; Capability(root).classify("sẹo")  → dict(status, why, use, near)

Status (decided here, never by the writer):
  green   in the catalogue / roster, no repeated errors in channel/lessons.json
  amber   drawable, but a readability risk: a micro detail (use the BIG sign), a kind of action that failed audits in >= 2 videos,
          or only the nearest catalogue entry matches (say which)
  red     not in the catalogue and not near anything (needs a new build), or waiting in the promote queue

It only compares words with the catalogue. A green is "the kit has it and no error is logged", not "it will look good": only a still proves that.
Reads: engine/catalog.json, engine/nguoi25d/vai/*.json, channel/lessons.json, channel/LESSONS.md, channel/set_wishlist.json, channel/promote_queue.json
(missing files are skipped, so it runs inside the plugin kit as well as in the studio).
"""
import argparse, datetime, glob, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.stdout.reconfigure(encoding="utf-8")
import set_match as SM   # same normalising and matching as the set-match step, so both agree

G, A, R = "🟢", "🟡", "🔴"

# kept in step with RISK["micro"] in plan_shots.py (4.7.0): detail the engine cannot show readably at 1080p in about 2 s
MICRO = (r"sẹo|móng (tay|chân)|gót|ngón chân|đếm ngón|khớp (ngón|tay)|nổi gai|da gà|vân tay|nếp nhăn|gân xanh|mắt đỏ|cắn môi|ngoáy mũi|hạt đỗ|lông mày|mi mắt"
         r"|vết bỏng|da bỏng|mảng bỏng|vết thâm|vết xước|scar|goosebump|fingernail|toenail|knuckle|chớp mắt|nháy mắt|giọt nước mắt|giọt lệ|giọt mắt|mồ hôi|lông tơ")
# what to show instead (references/readability-4-7.md, section 1)
BIG_SIGN = [
    (r"sẹo|vết bỏng|scar|bruise|vết thâm", "băng trắng hoặc mảng tối to, cho thấy ở cận cảnh chèn"),
    (r"đếm ngón|ngón tay|finger", "bóng bàn tay lớn trên tường, hoặc con số là một vật (thẻ, vạch phấn)"),
    (r"nan quạt|quạt", "cái quạt là một đĩa phẳng viền đậm đang quay"),
    (r"nổi gai|da gà|goosebump", "nhân vật giật mình, tóc dựng lên (tư thế), không tả da"),
    (r"ngón chân|toenail|gót", "cả bàn chân là một hình trong vũng nước, hoặc đôi dép"),
    (r"dây câu|sợi dây|dây cước|fishing line|string", "một sợi dây sáng, căng, ở cận cảnh chèn; hoặc cần câu cong"),
    (r"chớp mắt|nháy mắt|mi mắt|giọt nước mắt|giọt lệ|giọt mắt", "cận mặt: mi khép lại rõ, hoặc một vệt nước loang to trên má; không dựa vào giọt nhỏ"),
    (r"mồ hôi|lông tơ|vân tay|nếp nhăn|gân xanh", "tư thế và nét mặt lớn thay cho chi tiết da"),
    (r"mắt đỏ|cắn môi|ngoáy mũi|hạt đỗ|lông mày|khớp", "nét mặt hoặc cử chỉ lớn của cả khuôn mặt / cả bàn tay"),
]
# lessons.json byKind -> the action words it hurts, the Vietnamese name, and the writing tip (LESSONS.md, readability-4-7.md)
# 7.3.1 what the horror camera can do, for the writer. True = seen in a finished film or in the clip the user approved (thu-kinh-di, 2026-12-23); False = the function exists, never filmed yet
CHO_SO = [
    (True, "Máy lia ra chỗ khác rồi về, trong khung vừa mất hoặc thêm một người", "`[HỤT: tiếng gì, nhìn ra thì thấy gì]` rồi `> LẶNG`"),
    (True, "Giữ mặt người đang sợ, cảnh sau mới lộ thứ họ thấy", "tả người ấy nhìn thấy gì đó, đừng nói là gì"),
    (True, "Mặt to đập vào khung, có tiếng đập", "`[GIẬT: mặt | vật: … | tưởng: …]`, lặng 1 giây trước và sau"),
    (True, "Bàn tay chộp vào khung, có tiếng đập", "`[GIẬT: tay | …]`"),
    (True, "Khung cũ quay lại, chỉ đổi một thứ", "`[GIEO: …]` rồi `[GIEO lặp: thứ đã đổi]`"),
    (True, "Nhìn trộm qua khe cửa, khe liếp, kẽ lá", "viết rõ người ấy đứng đâu mà nhìn qua khe"),
    (True, "Nền sau lưng giãn ra lúc nhân vật nhận ra; khung lệch dần", "một câu nhận ra, mỗi tập 1–2 lần"),
    (True, "Ngã xuống mương làng, nước té, chìm, bị kéo chân", "nói rõ ngã lúc nào, chìm bao lâu; tiếng kêu của chính nhân vật"),
    (True, "Bàn tay người già nắm chặt một vật, cận từng ngón", "một câu chỉ có bàn tay, rồi `> LẶNG`"),
    (True, "Giọng người nói vọng lại trong đầu", "ghi lời dưới tên nhân vật ấy, không để người kể đọc hộ"),
    (True, "Đêm sâu chỉ quanh đèn là sáng; đèn chập chờn rồi lịm", "trong cảnh phải có một nguồn sáng thật (đèn dầu, bếp, đuốc)"),
    (False, "Một câu nói ngoài khung giữa im lặng hoàn toàn", "`[GIẬT: giọng | vật: tiếng ai | tưởng: …]` rồi câu nói ở dòng dưới"),
    (False, "Hình đáng sợ hiện ra mà mọi tiếng tắt hết", "`[GIẬT: im | …]`"),
    (False, "Người bé ở mép khung, phần còn lại tối và trống 4–6 giây", "`> LẶNG 4s` trở lên, tả chỗ trống"),
    (False, "Có người đứng sẵn ở nền tối, không gì báo trước", "lời không nhắc; tả trong dòng `> LẶNG`"),
]
KINDS = {
    "hands": ("Tay và ngón tay", r"tay|hand|ngón|finger|grip|grab|nắm|giật|cầm|snatch|reach|count",
              "Cử chỉ tay phải lớn và gọi được tên: giơ tay, đập bàn, nắm tay áo, vẫy. Không để điểm tựa của câu là tay siết khớp hay đếm ngón."),
    "slide": ("Chân trượt khi đi", r"đi bộ|walk|chạy|run|bước|step|đi tới|dắt",
              "Cho nhân vật đi tới một điểm rồi dừng và nói; tránh đi dài vừa đi vừa diễn. Khoảng cách và quãng đi nên rõ (3 bước, tới bậc đá)."),
    "support": ("Ngồi, nằm trên không", r"sit|ngồi|nằm|lie|seat|ghế|bed|giường|chõng|bậc|ngồi xổm",
                "Mỗi lần ngồi hay nằm nói rõ ngồi trên cái gì (bậc đá, chõng tre, ghế đẩu), vì ghế phải có trong khung."),
    "clip": ("Xuyên vật, xuyên người", r"ôm|hug|đập tay|high five|crowd|đám đông|đẩy|push|dắt tay|nắm tay|chạm",
             "Hai người sát nhau (ôm, dắt tay, chạm) là một khoảnh khắc, không chồng nhiều cử chỉ lên một câu; giữ khoảng cách 0,5 m nếu không cần chạm."),
}
FB_TIPS = {
    "cloth": "Đạo cụ lời nhắc tới phải có trong khung: nếu quan trọng thì gắn [DẤU HIỆU] hoặc [CẢNH KHÓ], nếu không thì bỏ khỏi lời.",
    "set": "Địa điểm phải ra Việt Nam: chọn bối cảnh từ bảng, ghi mẫu thật nếu cần dựng mới.",
    "text": "Chữ hiện trên màn hình: ngắn, to, ít dòng.",
    "story": "Mỗi cảnh một ý; hình theo kịp lời.",
    "jerk": "Chuyển động giật thường do hành động ngắn dồn nhau; mỗi câu một khoảnh khắc.",
    "hands": KINDS["hands"][2],
}


def norm(s):
    return SM.norm(s)


class Capability:
    def __init__(self, root=None, show_wish=False):
        self.show_wish = show_wish
        self.root = os.path.abspath(root or SM.ROOT)
        SM.ROOT = self.root
        SM.CAT_PATH = os.path.join(self.root, "engine", "catalog.json")
        self.cat = SM.catalog()
        self.lessons = SM.load_json(os.path.join(self.root, "channel", "lessons.json"), {"videos": []}).get("videos", [])
        self.queue = SM.load_json(os.path.join(self.root, "channel", "promote_queue.json"), {}).get("items", [])
        self.wish = SM.load_json(os.path.join(self.root, "channel", "set_wishlist.json"), {}).get("items", [])
        self.roles = self._roles()
        self.own = self._own_sets()
        self.pkit = self._project_kit()
        self.kind_hits = self._kind_hits()

    # ---- the Tiệm Ảnh Thờ 2.5D people (engine/nguoi25d/vai/*.json); 7.0.0: the default and only people in 3D shots
    NGUOI25D = {"me": ("MẸ", ["mẹ", "người mẹ"], "mẹ ở quê, áo cánh nâu, tóc búi; sẹo bỏng cổ chân trái", True),
                "me_bun": ("MẸ", ["mẹ lấm bùn"], "mẹ lội ao, quần xắn, lấm bùn", True),
                "thay_cung": ("ÔNG THẦY", ["ông thầy", "thầy cúng", "ông thầy cúng"], "thầy cúng làng: ông già gầy, áo dài thâm bạc, khăn xếp đen, quần nâu ống rộng, chân đất", False),
                "teo": ("TÈO", ["tèo", "thằng tèo", "con"], "Tèo 10 tuổi, áo phông vàng", False),
                "teo_tren": ("TÈO", ["tèo nhìn từ trên"], "Tèo nhìn thẳng từ trên xuống (chỉ cho góc máy đỉnh đầu)", False),
                "teo_hon": ("TÈO", ["hồn tèo"], "hồn Tèo dưới ao, da xanh, dính bèo", False),
                "dua_kia": ("ĐỨA KIA", ["đứa kia"], "Đèn trong xác Tèo: như Tèo, ướt, mắt sâu", False),
                "den": ("ĐÈN", ["đèn", "thằng đèn", "ma da"], "Đèn, con bà Tư: áo xám vá, quần lửng", False),
                "ba_tu": ("BÀ TƯ", ["bà tư", "bà"], "bà Tư, hàng xóm già, lưng còng, nón lá", False),
                "bo": ("BỐ", ["bố", "người bố"], "bố ở quê, sơ mi trắng cộc tay, quần lửng", False),
                "bo_bun": ("BỐ", ["bố lấm bùn"], "bố lội ao, lấm bùn", False),
                "ti": ("TÍ", ["tí", "thằng tí"], "Tí, bạn của Tèo, áo kẻ đỏ, tàn nhang", False),
                "khoa": ("KHOA", ["khoa"], "Khoa, học sinh áo trắng khăn đỏ", False),
                "be_na": ("NA", ["bé na", "na"], "bé gái tóc hai bím, váy vàng", False),
                "ba_noi": ("BÀ NỘI", ["bà nội"], "bà nội tóc bạc búi, áo đỏ mận", False),
                "bo_tiem": ("BỐ", ["bố của khoa"], "bố thành phố, áo xanh rêu quần tây", False),
                "me_tiem": ("MẸ", ["mẹ của khoa"], "mẹ thành phố, áo đỏ, tóc dài", False)}

    def _roles(self):
        out = []
        for f in sorted(glob.glob(os.path.join(self.root, "engine", "nguoi25d", "vai", "*.json"))):
            ten = os.path.splitext(os.path.basename(f))[0]
            sp, calls, desc, scar = self.NGUOI25D.get(ten, (ten.upper(), [ten], f"người 2.5D {ten}", False))
            out.append({"id": ten, "speaker": sp, "calls": calls, "desc": desc, "scar": scar, "noBlink": False})
        return out

    # ---- sets built for a video that the catalogue does not list yet (sets3d/<id>, projects/*/scenes/sets/<id>.js)
    def _own_sets(self):
        ids = {e["id"] for e in self.cat["sets"]} | {e["id"].split(".")[0] for e in self.cat["sets"]}
        found = {}
        for pat in (os.path.join(self.root, "sets3d", "*"), os.path.join(self.root, "projects", "*", "scenes", "sets", "*.js")):
            for f in glob.glob(pat):
                name = os.path.splitext(os.path.basename(f))[0]
                if name in ids or name.startswith("_"):
                    continue
                proj = os.path.basename(os.path.dirname(os.path.dirname(os.path.dirname(f)))) if pat.endswith(".js") else ""
                found.setdefault(name, {"id": name, "videos": [], "project": proj})
        for v in self.lessons:
            for n in v.get("sets", []):
                if n in found and v.get("project") not in found[n]["videos"]:
                    found[n]["videos"].append(v.get("project"))
        for q in self.queue:
            if q.get("kind") == "set" and q.get("name") in found:
                found[q["name"]]["queue"] = q.get("status", "")
        return found

    # ---- helpers each video kept in its own kit (projects/<slug>/scenes/_kit.js): `export const HOLE = ...; // ô nước tròn không bèo`
    def _project_kit(self):
        out = []
        for f in glob.glob(os.path.join(self.root, "projects", "*", "scenes", "_kit.js")):
            proj = os.path.basename(os.path.dirname(os.path.dirname(f)))
            try:
                lines = open(f, encoding="utf-8").read().split("\n")
            except OSError:
                continue
            for i, ln in enumerate(lines):
                m = re.match(r"export (?:const|function|async function) (\w+)", ln)
                if not m:
                    continue
                com = ln.split("//", 1)[1] if "//" in ln else ""
                j = i - 1
                while j >= 0 and lines[j].lstrip().startswith("//") and j > i - 4:
                    com = lines[j].lstrip()[2:] + " " + com
                    j -= 1
                out.append({"name": m.group(1), "proj": proj, "text": norm(com + " " + SM.camel_words(m.group(1)))})
        return out

    def _kit_match(self, t):
        nt = " ".join(w for w in norm(t).split() if w not in ("cai", "chiec", "ngon", "mot", "cac"))
        if len(nt.split()) < 2 and len(nt) < 4:
            return None
        for k in self.pkit:
            if (" " + nt + " ") in (" " + k["text"] + " "):
                return k
        return None

    # ---- lessons: which kinds of shot failed in >= 2 videos
    def _kind_hits(self):
        n = {}
        for v in self.lessons:
            for k, d in (v.get("byKind") or {}).items():
                if (d.get("red", 0) + d.get("amber", 0)) > 0:
                    n[k] = n.get(k, 0) + 1
        return n

    def risky_kinds(self, text):
        """kinds whose repeated failures touch this text (>= 2 videos)."""
        t = text.lower()
        return [k for k, (_, rx, _) in KINDS.items() if self.kind_hits.get(k, 0) >= 2 and re.search(rx, t)]

    # ---- one thing
    def classify(self, term):
        t = term.strip()
        out = {"term": t, "status": R, "why": "", "use": "", "near": []}
        big = [b for rx, b in BIG_SIGN if re.search(rx, t.lower())]
        micro = bool(re.search(MICRO, t.lower()))
        found, nearest = None, None
        nt0 = " " + norm(t) + " "
        for kind in ("sets", "props", "actions", "fx"):
            st, e, alts = SM.match_need({"name": t, "desc": ""}, kind, self.cat, vn=True)
            if st == "have" and e is not None:
                found = (kind, e)
                break
            if st == "near" and e is not None and nearest is None:
                nearest = (kind, e)   # word overlap only: Vietnamese syllables collide ("ô nước" ~ "ô" umbrella), so it is a hint, never a match
        role = self._role_match(t)
        ohit = [o for o in self.own.values() if (" " + norm(SM.camel_words(o["id"])) + " ") in nt0]
        khit = self._kit_match(t)
        qhit = [q for q in self.queue if norm(q.get("name", "")) and norm(q["name"]) in norm(t)]
        if ohit and not (role and len(norm(role["speaker"] or "")) >= len(norm(SM.camel_words(ohit[0]["id"])))):
            o = ohit[0]
            used = len(o["videos"])
            out.update(status=G if used else A, kind="Bối cảnh dựng riêng", match=o["id"],
                       why=(f"đã dựng và dùng ở {used} video ({', '.join(o['videos'])})" if used else "đã dựng trong studio, chưa thấy video nào ghi sổ dùng nó")
                       + ", dùng được trong studio, chưa vào catalog plugin")
        elif role:
            out.update(status=G, kind="Vai", match=role["id"], why="vai có sẵn: " + (role["desc"] or ", ".join(role["calls"][:2])))
        elif found:
            kind, e = found
            out.update(status=G, kind=SM.KIND_VI[kind], match=SM.label(e), why="có trong catalog")
            rk = self.risky_kinds(" ".join([t, e.get("vi", ""), " ".join(e.get("aliases", []))]))
            if rk:
                out["status"] = A
                out["why"] += "; loại lỗi hay gặp: " + ", ".join(KINDS[k][0] for k in rk)
                out["use"] = KINDS[rk[0]][2]
        elif khit:
            used = any(v.get("project") == khit["proj"] for v in self.lessons)
            out.update(status=G if used else A, kind="Kit riêng của video", match=f"K.{khit['name']} ({khit['proj']})",
                       why=f"đã có trong kit của video {khit['proj']}" + (", video đó đã làm xong" if used else ", video đó chưa ghi sổ") + "; dùng được trong studio, chưa vào plugin")
        elif qhit:
            out.update(status=A, kind="Dựng riêng", match=qhit[0]["name"],
                       why=f"đã dựng trong video {qhit[0].get('project', '?')}, chưa vào plugin (trạng thái {qhit[0].get('status', '?')})")
        else:
            out["why"] = "chưa khớp tên nào trong catalog (cần dựng mới, hoặc đã có dưới tên khác)"
            if nearest:
                out["near"] = [SM.label(nearest[1])]
                out["why"] += f"; trùng chữ với: {SM.label(nearest[1])} (thường không phải cùng thứ, xem ảnh trước khi dùng)"
        if micro:
            if out["status"] in (G, R):
                out["status"] = A
            out["why"] = "chi tiết nhỏ, khó đọc ở 1080p" + ("; " + out["why"] if out["why"] else "")
            out["use"] = "; ".join(big) if big else "thay bằng dấu hiệu lớn hoặc để lời kể lo"
        return out

    def _role_match(self, t):
        nt = " " + norm(t) + " "
        best = None
        for r in self.roles:
            for c in r["calls"] + [r["id"]]:
                nc = norm(c)
                if len(nc) >= 2 and (" " + nc + " ") in nt and len(nc.split()) / max(1, len(nt.split())) >= 0.6 and (best is None or len(nc) > best[0]):
                    best = (len(nc), r)
        return best[1] if best else None

    # ---- the two sheets
    def sheet(self):
        d, L = datetime.date.today().isoformat(), []
        n = {k: len(self.cat[k]) for k in ("sets", "props", "actions", "fx")}
        L += ["# Bảng năng lực của plugin 3D (cho người viết kịch bản)",
              "",
              f"Tự sinh {d} bằng `tools/nang_luc.py` (đừng sửa tay; sửa nguồn rồi sinh lại). Nguồn: catalog {self.cat.get('version', '?')} "
              f"({n['sets']} bối cảnh, {n['props']} đạo cụ, {n['actions']} động tác, {n['fx']} hiệu ứng), {len(self.roles)} người Tiệm Ảnh Thờ 2.5D, "
              f"{len(self.lessons)} video trong sổ lỗi.",
              "",
              "Thước đo: một thứ chỉ \"có\" trên hình khi **đọc ra được trong 2 giây ở 1080p**.",
              f"- {G} dựng tốt: có trong catalog hoặc là người có sẵn, chưa ghi lỗi lặp.",
              f"- {A} dựng được nhưng có rủi ro (chi tiết nhỏ, loại hành động hay lỗi, chỉ gần giống): **bắt buộc có `[B: …]`**.",
              f"- {R} chưa có: dựng mới (tốn công) hoặc viết lại cùng Ý.",
              f"- Công cụ chỉ so chữ với catalog. {G} không đảm bảo hình đẹp; chỉ ảnh tĩnh mới chứng minh được.",
              "- Hỏi nhanh một thứ: `python tools/nang_luc.py --hoi \"<tên vật hoặc hành động>\"`.",
              ""]
        L += ["## 1. Chi tiết nhỏ: đừng để hình gánh, hãy dùng dấu hiệu lớn",
              "| Chi tiết trong lời | Cho thấy bằng |", "|---|---|"]
        for rx, b in BIG_SIGN:
            L.append(f"| {re.sub(r'[()?]', '', rx).replace('|', ' / ')} | {b} |")
        L += ["", "Chi tiết nhỏ vẫn được nói trong lời (nó là chất văn), miễn là hình có vật lớn thay thế và có `[B]`.", ""]
        L += ["## 2. Loại hành động hay hỏng (từ sổ lỗi)", "| Loại | Số video gặp | Khi viết |", "|---|---|---|"]
        nv = max(1, len(self.lessons))
        for k, (name, _, tip) in KINDS.items():
            c = self.kind_hits.get(k, 0)
            L.append(f"| {A if c >= 2 else G} {name} | {c}/{nv} | {tip} |")
        L.append("")
        if os.path.exists(os.path.join(self.root, "engine", "nguoi25d", "kinhdi25d.js")):
            L += ["## 2b. Chỗ sợ dựng được (truyện ma, 7.4.0)", "| Người xem thấy | Người viết cần đưa |", "|---|---|"]
            L += [f"| {G if q else A} {a} | {b.replace('|', chr(92) + '|')} |" for q, a, b in CHO_SO]
            L += ["", f"{G} đã có trong phim hoặc đoạn thử Tèo duyệt; {A} máy có hàm nhưng chưa dựng lần nào: phải dựng thử trước. Cách viết: `quy-tac/4-hinh.md` phần D.", ""]
        L += ["## 3. Người có sẵn (Tiệm Ảnh Thờ 2.5D, engine/nguoi25d)", "| Vai | Mô tả | Gọi bằng | Lưu ý |", "|---|---|---|---|"]
        for r in self.roles:
            if not r["desc"]:
                continue
            note = []
            if r["scar"]: note.append("có sẹo nhỏ: hình thật chỉ ra băng trắng/mảng to")
            if r["noBlink"]: note.append("không chớp mắt")
            L.append(f"| {G} {r['id']} | {r['desc']} | {r['speaker'].title() if r['speaker'] else r['id']} | {'; '.join(note)} |")
        L.append("")
        L += ["## 4. Bối cảnh"]
        by = {"vn": [], "any": [], "us": [], "other": []}
        for e in self.cat["sets"]:
            by.setdefault(SM.country(e), by["other"]).append(e)
        L += ["### Việt Nam", "| Bối cảnh | Gọi | Ghi chú |", "|---|---|---|"]
        for e in by["vn"]:
            rk = self.risky_kinds(e.get("vi", ""))
            L.append(f"| {A if rk else G} {e.get('vi', e['id'])} | `{e['id']}` | {'; '.join(KINDS[k][0] for k in rk)} |")
        L += ["", "### Chung (thiên nhiên, vũ trụ, sân khấu, minh hoạ): dùng được cho cảnh Việt Nam nếu không lộ nước ngoài",
              ", ".join(f"{e.get('vi', e['id'])} (`{e['id']}`)" for e in by["any"] + by["other"]), "",
              f"### Mỹ ({A} chưa ra Việt Nam: chỉ dùng khi lời nói rõ nơi chốn là Mỹ)",
              ", ".join(f"{e.get('vi', e['id'])}" for e in by["us"]), ""]
        L += ["## 5. Đạo cụ", ", ".join(f"{e.get('vi', e['id'])}" for e in self.cat["props"]), ""]
        L += ["## 6. Động tác", "| Động tác | Ghi chú |", "|---|---|"]
        for e in self.cat["actions"]:
            rk = self.risky_kinds(" ".join([e["id"], e.get("vi", ""), " ".join(e.get("aliases", []))]))
            L.append(f"| {A if rk else G} {e.get('vi', e['id'])} | {'; '.join(KINDS[k][0] for k in rk)} |")
        L += ["", "## 7. Thời tiết và hiệu ứng", ", ".join(e.get("vi", e["id"]) for e in self.cat["fx"]), ""]
        q = [x for x in self.queue if x.get("kind") != "role"]
        L += [f"## 8. Đã dựng riêng trong video trước, chưa vào catalog plugin",
              f"{G} đã dùng trong ít nhất một video đã render (chạy được trong studio); {A} chưa dùng hoặc đang chờ đưa vào plugin.", ""]
        for o in sorted(self.own.values(), key=lambda x: x["id"]):
            L.append(f"- {G if o['videos'] else A} bối cảnh `{o['id']}` ({SM.camel_words(o['id'])}): " + (f"dùng ở {', '.join(o['videos'])}" if o["videos"] else "chưa dùng") + (f", hàng đợi: {o['queue']}" if o.get("queue") else ""))
        L += [f"- {A} {x.get('kind', '?')}: {x.get('name')} (từ {x.get('project', '?')}, {x.get('status', '?')})" for x in q]
        if not self.own and not q:
            L.append("- không có")
        w = [x for x in self.wish if x.get("status") == "wanted"]
        if self.show_wish:
            L += ["", f"## 9. Đã có người cần nhưng catalog chưa có ({R}, mọi video)"]
            L += [f"- {x.get('name')} (video: {', '.join(x.get('videos', []))})" for x in w] or ["- không có"]
        else:
            L += ["", f"({len(w)} thứ video khác từng cần mà catalog chưa có: `--wishlist` để in, hoặc xem `channel/set_wishlist.json`.)"]
        L += ["", "Giới hạn số vai, không gian, vật dấu hiệu, kiểu chuyển của series: `kich-ban/series/<series>.md`."]
        return "\n".join(L) + "\n"

    def errors_sheet(self):
        d = datetime.date.today().isoformat()
        L = ["# Sổ lỗi hình (cho người viết kịch bản)", "",
             f"Tự sinh {d} bằng `tools/nang_luc.py` từ `channel/lessons.json`. Lỗi hình thường sinh từ kịch bản: người viết đọc để biết viết thế nào cho dựng được.",
             "", "## Loại lỗi lặp lại", "| Loại | Số video gặp | Đỏ | Vàng | Khi viết |", "|---|---|---|---|---|"]
        nv = max(1, len(self.lessons))
        for k, (name, _, tip) in KINDS.items():
            red = sum((v.get("byKind") or {}).get(k, {}).get("red", 0) for v in self.lessons)
            amb = sum((v.get("byKind") or {}).get(k, {}).get("amber", 0) for v in self.lessons)
            L.append(f"| {name} | {self.kind_hits.get(k, 0)}/{nv} | {red} | {amb} | {tip} |")
        L += ["", "## Góp ý của Tèo theo video"]
        n = 0
        for v in self.lessons:
            for f in v.get("feedback", []):
                n += 1
                tips = " ".join(FB_TIPS[c] for c in f.get("cats", []) if c in FB_TIPS)
                L.append(f"- {v.get('project')} ({f.get('date')}): {f.get('text')}" + (f" → **Khi viết:** {tips}" if tips else ""))
        if not n:
            L.append("- chưa có")
        L += ["", "## Số liệu mốc gần nhất (Mẹ dọa tập 2, 2026-12-11)",
              "- Audit lần 1 đạt 36% (86/240 cảnh), một vòng sửa lên 52%, còn 116 cảnh yếu; vòng sửa chỉ cứu 25% những gì nó chạm vào.",
              "- Gốc lỗi: kế hoạch đòi chi tiết mà engine không vẽ đọc được trong 2 giây (sẹo, đếm ngón, nan quạt, da nổi gai, ngón chân, dây cước) và kit chưa có vật đó.",
              "- Vì vậy: chọn dấu hiệu là vật lớn, và luôn có `[B]` cho cảnh rủi ro (xem `quy-tac/HOP_DONG_HINH.md`).", ""]
        return "\n".join(L) + "\n"


def main():
    ap = argparse.ArgumentParser(description="capability sheet for the script writer")
    ap.add_argument("--root", help="studio folder with engine/ and channel/ (default: this kit)")
    ap.add_argument("--out", help="folder to write NANG_LUC_3D.md and SO_GHI_LOI_HINH.md into")
    ap.add_argument("--hoi", nargs="+", help="status of single things")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--wishlist", action="store_true", help="also list everything other videos wanted and the catalogue lacks")
    a = ap.parse_args()
    cap = Capability(a.root, a.wishlist)
    if a.hoi:
        res = [cap.classify(t) for t in a.hoi]
        if a.json:
            print(json.dumps(res, ensure_ascii=False, indent=1))
        else:
            for r in res:
                print(f"{r['status']} {r['term']}: {r['why']}" + (f" | cách khác: {r['use']}" if r["use"] else ""))
    if a.out:
        os.makedirs(a.out, exist_ok=True)
        ch = os.path.join(cap.root, "channel")
        if os.path.isdir(ch):   # 7.3.1: remember the folder; sync_kit.py writes the sheet again there after every update
            json.dump({"out": os.path.abspath(a.out).replace("\\", "/")}, open(os.path.join(ch, "nang_luc_out.json"), "w", encoding="utf-8"))
        for name, text in (("NANG_LUC_3D.md", cap.sheet()), ("SO_GHI_LOI_HINH.md", cap.errors_sheet())):
            p = os.path.join(a.out, name)
            with open(p, "w", encoding="utf-8", newline="\n") as f:
                f.write(text)
            print("wrote", p, f"({len(text)} chars)")
    if not a.hoi and not a.out:
        ap.print_help()


if __name__ == "__main__":
    main()
