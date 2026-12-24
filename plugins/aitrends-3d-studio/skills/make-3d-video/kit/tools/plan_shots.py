"""tools/plan_shots.py — 3.6.0 the shot plan in one short text file, every shot anchored to the words said over it.

  python tools/plan_shots.py --project projects/<slug>            story/plan.txt -> story/shots.json + story/visual_beats.json
  python tools/plan_shots.py --project projects/<slug> --show 12  words 12.0 s to 24.0 s (to write anchors)

story/plan.txt, one line per shot, in order (fields split by " | "; # starts a comment line):
    s001 | Đồng hồ reo | bedroom26vn | insert | A | bàn tay đập đồng hồ | who=HERO do=grab props=đồng hồ sfx=tick@.2
    s002 | nhưng hôm nay ~ bạn | bedroom26vn | closeup | K | HERO nhận ra có điều lạ | who=HERO in=flash
  id | anchor (first words said; "before ~ anchor" when the words repeat; 7.3.0 "+2.4" = no words: this shot starts 2.4 s after the previous one, for shots inside a silence) | place | camera | tier | what the viewer sees | options
  tier: A acting, B routine (6.0.0: both hand-built, no templates), K key shot (hook, climax, the one or two emotional peaks: built by the strongest model)
  options: who= do= props= face= hands= (comma lists: what MUST be seen; 4.1.0 face= mếu,khóc to,cười rạng rỡ,mắt rưng… hands= 3 ngón,like,đập tay,nhún vai…)
           sfx=name@sec[:gain],... in=type[:dur] hold=0 none (no physical beat) look= weather=
  4.1.0: 17-21 shots/min (over 22 fails unless --pace-ok)
  "@ key=value ..." sets what follows: look=, weather=, music=mood:intensity:reason (4.3.0: a section starts here and ends at the next music= line;
           music=off closes it: silence with a 1.5 s fade; config.music.mode "accent" (default) = music only at hook/climax/turns/ending, "bed" = old contiguous), amb=name[:gain] (amb=off)
  7.3.0 scare=<kind>[@sec[+sec2]]   the HIT falls sec seconds into the shot (0 = on the cut); sec+sec2 = a double scare. The builder makes the grab / the face / the door land on info.giat[0].
           real ones: face hand sound (bang + shake) · im (frightening picture, every sound cut for 1.5 s, no bang)
           giong (7.3.1): the scare IS a spoken line in total silence (a voice outside the gate): the shot starts on that line and holds nothing else; no bang, no shake, no other sound until 1 s after it
           helpers:   hut (false scare: something harmless, needs its own sfx=, a real one follows within 1-10 s) · mat (hold the frightened FACE 1.2 s or more, the next shot shows the cause) · nen (someone stands in the background, nothing announces it)
           so=<the frightening thing>  needed on every real one and on nen: canh_bao C12 checks nobody has seen or heard it named in the 12 s before (gieo=1: shown before on purpose).   den=<sec>  cut to black that long after the hit.
  4.3.0 shot options: scare=face|hand|sound  jump scare at this cut: in=smash:0.25 (flash for sound), sfx stinger+hit at the cut (4.7.0: scream=1 adds the scream; it is no longer added by default), camera 'boom' shake,
           music and ambience drop to silence 0.8 s before the cut (voice untouched). Ghost/horror: 2-3 scares, 60 s apart, no music 8-10 s before each.
           fallback=<text>  what to show if the real shot cannot be built (kept on the shot).
  4.5.0 sound options: hush=at:dur[:keep1+keep2][:novoice]  deliberate silence inside the shot (music, ambience, SFX to 0; keep = SFX names that
           still play; novoice mutes the voice too).  giong=xa (7.4.0) the voice of this shot heard as a memory.  danh=<sound> the sound of a scare hit (horror default thu_giat, a real recording).  muffle=700  ambience + SFX of the shot heard through water (low-pass Hz).
           redub=at:from:dur[,at:from:dur]  re-use one take of a word (global seconds `from`), so a repeated "Dạ" is the same sound.
  4.4.0 risk: a hand-made shot whose beat holds a thin prop (dây, cần câu, roi…), a hand gripping a body, feet on a tray/step, a far subject, a crowd
           or fine water detail is tagged `risk` (auto from do=/props=/hands=/scene; risk=thin,grip,… sets it, risk=none clears it) and gets a default
           fallback ("close-up: <props>") when the line has none. `build=fallback` builds the shot AS its fallback from the start (use it when you already
           know the full shot cannot read, e.g. a hand action far from camera). me-doa-1 measured: first audit 85/129 pass, one fix round 16/44,
           so after ONE failed audit of kind action/light/role the fix agent builds the fallback at once (workflow-rules.md).
  7.3.0 che=<khe cửa|liếp|lá>  the frame is masked on purpose (peeping, cheKhe).
  7.3.0 lap=<shot id>  this shot repeats that shot's frame on purpose, with one thing changed.
  7.0.0 rules across shots (references/luat-chuoi-canh.md, checked by tools/canh_bao.py):
           @ gio=trưa  time of day of what follows: sáng | trưa | chiều xế | tắt nắng | đêm ("trưa>chiều xế" when it changes inside the shot). Every shot needs one.
           @ vat=rau/mồng tơi:me,đèn dầu:batu  the objects the story follows and who has each at the start (other names after "/").
           giu=rau:me  who has it in this shot (needed when a person and the object are both in the shot)   trao=rau:batu  handed over in this shot.
  7.0.0 what the user cut or set by hand in the editing app (story/sua_tay.jsonl) is put back after every run; where the plan changed the same spot the run
           stops and writes nothing: ask the user, then --bo-tay s012.start,s031.amb to follow the plan there.
Every key a shot already has in shots.json (tpl, manual, auto, selfCheck, captions, qcIgnore, shows ...) is kept, except the generated ones
(id start end line scene set place camera tier look weather amb sfx in handheld music scare fallback risk buildFallback gio giu trao cam). Ends with RESULT ok|fail.
"""
import argparse, json, os, re, sys, unicodedata
sys.stdout.reconfigure(encoding="utf-8")
ap = argparse.ArgumentParser(); ap.add_argument("--project", required=True); ap.add_argument("--show", type=float); ap.add_argument("--lead", type=float, default=.12)
ap.add_argument("--max-template", type=float, default=85); ap.add_argument("--template-target", type=float, default=70)
ap.add_argument("--allow-auto-fallback", action="store_true", help="4.7.0: accept the generated 'close-up: ...' fallback for risky shots")
ap.add_argument("--pace-ok", action="store_true", help="4.1.0: allow more than 22 shots/min (the user asked for fast cuts)")
ap.add_argument("--bo-tay", default="", help="7.0.0: hand edits to drop (keys printed by the last run), only after the user said so"); a = ap.parse_args(); P = a.project
norm = lambda w: re.sub(r"[^\w]", "", unicodedata.normalize("NFC", w).lower())
load = lambda p: json.load(open(p, encoding="utf-8-sig"))
wj = load(os.path.join(P, "timeline", "words.json")); WJ = wj.get("words", wj) if isinstance(wj, dict) else wj
txt = lambda w: w.get("word") or w.get("w") or ""
t_ = lambda w: w.get("start", w.get("s"))
if a.show is not None:
    print(" ".join(f"[{t_(w):.1f}]{txt(w)}" if i % 8 == 0 else txt(w) for i, w in enumerate(w for w in WJ if a.show <= t_(w) < a.show + 12))); sys.exit()
W = [norm(txt(w)) for w in WJ]; cfg = load(os.path.join(P, "config.json")); DUR = max(cfg.get("duration") or 0, WJ[-1].get("end", 0))
err, warn, rows, state, music, amb, VAT = [], [], [], {}, [], None, []
GEN = {"id", "start", "end", "line", "scene", "set", "place", "camera", "tier", "look", "weather", "amb", "sfx", "in", "handheld", "music", "scare", "fallback", "fallbackAuto", "risk", "buildFallback", "sfxHint", "hush", "muffle", "redub", "giong", "gio", "giu", "trao", "cam"}
MODE = (cfg.get("music") or {}).get("mode", "accent")


def opts(s):
    return dict((k, v.strip()) for k, v in re.findall(r"(\w+)=(.*?)(?=\s+\w+=|$)", s))


for n, l in enumerate(open(os.path.join(P, "story", "plan.txt"), encoding="utf-8-sig"), 1):
    l = l.strip()
    if not l or l.startswith("#"): continue
    if l.startswith("@"):
        o = opts(l[1:].strip())
        if "music" in o: state["_music"] = o.pop("music")
        if "vat" in o:
            for x in o.pop("vat").split(","):
                t, _, ai = x.rpartition(":"); VAT.append(dict(ten=[q.strip() for q in t.split("/") if q.strip()], ai=ai.strip()))
                if not VAT[-1]["ten"] or not ai.strip(): err.append(f"line {n}: vat={x.strip()} (name/other name:who)"); VAT.pop()
        state.update(o); continue
    f = [x.strip() for x in l.split(" | ")]
    if len(f) < 6: err.append(f"line {n}: needs 6 fields, has {len(f)}"); continue
    tier = f[4].upper()
    if tier not in ("A", "B", "K"): err.append(f"line {n} {f[0]}: tier must be A, B or K"); continue
    o7 = f[6] if len(f) > 6 else ""; none = bool(re.search(r"(^|\s)none(\s|$)", o7)); o = opts(re.sub(r"(^|\s)none(?=\s|$)", " ", o7).strip())
    rows.append(dict(id=f[0], anchor=f[1], place=f[2], camera=f[3], tier=tier, scene=f[5], o=o, none=none, st={k: v for k, v in state.items() if k != "_music"}, music=state.pop("_music", None)))
ids = [r["id"] for r in rows]
for i in sorted({i for i in ids if ids.count(i) > 1}): err.append(f"duplicate id {i}")
pos = 0
for r in rows:
    m_ = re.fullmatch(r"\+\s*(\d+(?:[.,]\d+)?)", r["anchor"].strip())   # 7.3.0 a shot in the silence
    if m_ and r is not rows[0]: r["sau"], r["w"] = float(m_[1].replace(",", ".")), pos; continue
    lead, anc = ([norm(x) for x in p.split() if norm(x)] for p in (r["anchor"].split("~") if "~" in r["anchor"] else ("", r["anchor"])))
    q = lead + anc; hit = next((i for i in range(pos, len(W) - len(q) + 1) if W[i:i + len(q)] == q), None) if q else None
    if hit is None: err.append(f"{r['id']}: anchor \"{r['anchor']}\" not found after: ...{' '.join(W[max(0, pos - 2):pos + 8])}"); r["w"] = None; continue
    r["w"] = hit + len(lead); pos = r["w"] + 1
if err or not rows:
    for e in err[:15]: print("  " + e)
    print(f"RESULT fail plan: {len(err) or 'no shots in plan.txt'} problem(s)"); sys.exit(1)
sp = os.path.join(P, "story", "shots.json"); J = load(sp) if os.path.exists(sp) else {}; old = {s["id"]: s for s in J.get("shots", [])}
T = [0.0]
for r in rows[1:]: T.append(round(T[-1] + r["sau"], 3) if "sau" in r else max(0.0, round(t_(WJ[r["w"]]) - a.lead, 3)))
for i, r in enumerate(rows):
    if "sau" in r: r["w"] = next((j for j, w in enumerate(WJ) if t_(w) >= T[i] - .05), len(WJ))
    if i and T[i] <= T[i - 1] + .1: err.append(f"{r['id']}: starts at {T[i]:.2f} s, not after {rows[i - 1]['id']} ({T[i - 1]:.2f} s): a \"+seconds\" anchor before it is too long")
shots, beats, M = [], {}, []
spl = lambda v: [x.strip() for x in v.split(",") if x.strip()]
# 4.4.0: what failed the audit twice on me-doa-1 (s070 dây đứt, s094/s100 roi, s131/s162 cần câu, s154 tay ma, s092/s093/s110/s119 chân lún, s176 ma xa)
RISK = {"thin": r"dây|cần câu|cần tre|roi|kim|chỉ|sợi|đũa|que|tăm|lưỡi câu|rod|string|thread|needle|cane|stick",
        "grip": r"nắm (cổ|tay|chân)|túm|tóm|giật|kéo chân|tay ma|bóp|grab|grip|yank",
        "feet": r"mâm|chiếu|ngồi bệt|ngồi xổm|bậc|trèo|leo|squat|tray",
        "far": r"xa mờ|đằng xa|tít xa|in the distance|far away",
        "crowd": r"đám đông|cả làng|cả lớp|crowd",
        "water": r"cá (giãy|quẫy)|bọt nước|tóe nước|gợn|ripple|splash",
        # 4.7.0 (me-doa-2: audit 36% on the first pass): detail the engine cannot show readably at 1080p in about 2 s. Replace it with a BIG sign
        # (white bandage for a scar, a large shadow of the hand for finger counting) or give the shot its own prop, and always write fallback=.
        "micro": r"sẹo|móng (tay|chân)|gót|ngón chân|đếm ngón|khớp (ngón|tay)|nổi gai|da gà|vân tay|nếp nhăn|gân xanh|mắt đỏ|cắn môi|ngoáy mũi|hạt đỗ|lông mày|mi mắt|scar|goosebump|fingernail|toenail|knuckle"}
risk_of = lambda t: [k for k, rx in RISK.items() if re.search(rx, t.lower())]
# 4.9 P6: village sets and the town sounds they must not get: audio/rural.py (shared with mix.py)
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "audio"))
from rural import town_sounds
import giat as GI
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from canh_bao import gio_chuan
from sua_tay import ap_dung
from tieng_that import THAY, that
KD = bool(cfg.get("kinhDi")); KHO_THAT = that()   # 7.4.0 a horror film takes its scare hits and hints from the real recordings
# 4.9 P6: action words -> the sound that sells them (first match per sound)
ACT_SFX = [(r"vuốt tóc", "vuot_toc"), (r"xoa đầu|xoa tóc", "xoa_dau"), (r"mở cửa|đẩy cửa|cửa gỗ|cánh cửa", "cua_go_ket"), (r"võng", "vong_ket"),
           (r"vung nồi|mở nồi|nồi cơm|nấu cơm", "vung_noi"), (r"bếp rơm|nhóm bếp|bếp củi|thổi lửa", "bep_rom"), (r"lật vở|lật trang|giở vở|giở sách", "lat_vo"),
           (r"xe đạp|chuông xe", "chuong_xe_dap"), (r"thạch sùng|tắc kè", "thach_sung"), (r"chó sủa|tiếng chó", "cho_sua_xa"), (r"muỗi|đập muỗi", "muoi"),
           (r"chuông gió", "chuong_gio"), (r"gõ mõ|tiếng mõ|chùa|niệm phật", "mo_chua"), (r"mái ngói", "mua_mai_ngoi"), (r"mái tôn", "mua_mai_ton"), (r"mưa", "mua_la"),
           (r"giọt nước|nhỏ giọt|dột", "giot_nuoc"), (r"ôm|vỗ về|kéo áo|giũ áo|mặc áo|cởi áo|quàng", "vai_sot_soat"), (r"(đi|xỏ|lê|kéo|xách) dép|dép[^,.;:]{0,20}bước|bước ra|đi ra|chạy ra|chạy qua", "dep_lop_cop"),
           (r"gà gáy|sáng sớm", "ga_gay"), (r"phe phẩy|phẩy quạt|quạt (cho|đều|chậm|nhẹ|phẩy)|(đang|ngồi) quạt", "quat_nan"), (r"roi|vụt", "roi_vut"), (r"gõ cửa", "go_cua"), (r"ngáy", "ngay")]
for k, r in enumerate(rows):
    e = T[k + 1] if k + 1 < len(rows) else DUR; wi = rows[k + 1]["w"] if k + 1 < len(rows) else len(WJ)
    keep = {x: v for x, v in old.get(r["id"], {}).items() if x not in GEN}
    s = dict(id=r["id"], start=T[k], end=round(e, 3), line=" ".join(txt(w) for w in WJ[r["w"]:wi]), scene=r["scene"], set=r["place"], place=r["place"], camera=r["camera"], tier=r["tier"], **keep)
    o = {**r["st"], **r["o"]}
    for x in ("look", "weather"):
        if o.get(x) and o[x] != "off": s[x] = o[x]
    if o.get("gio"):   # 7.0.0 C7
        g = gio_chuan(o["gio"])
        if g: s["gio"] = ">".join(g)
        else: err.append(f"{r['id']}: gio={o['gio']} (sáng | trưa | chiều xế | tắt nắng | đêm)")
    if o.get("cam"): s["cam"] = o["cam"]
    if o.get("che"): s["cheKhung"] = o["che"]   # 7.3.0 a mask hides part of the frame on purpose (cheKhe): the dark-frame score leaves the shot out
    if o.get("lap"): s["lapCoY"] = f"cố ý lặp khung của {o['lap']}"   # 7.3.0 same frame again with ONE change (toan_tap accepts it)
    for x in ("giu", "trao"):   # 7.0.0 C8
        for q in spl(o.get(x, "")):
            t, _, ai = q.rpartition(":"); v = next((v for v in VAT if t.strip().lower() in [y.lower() for y in v["ten"]]), None)
            if not v or not ai.strip(): err.append(f"{r['id']}: {x}={q} (object:who, the object declared before with @ vat=)")
            else: s.setdefault(x, {})[v["ten"][0]] = ai.strip()
    if o.get("amb") and o["amb"] != "off": nm, _, g = o["amb"].partition(":"); s["amb"] = dict(name=nm, gain=float(g or -26))
    if o.get("sfx"):
        s["sfx"] = []
        for x in spl(o["sfx"]): nm, _, at = x.partition("@"); at, _, g = at.partition(":"); s["sfx"].append(dict(at=float(at or .1), name=nm, gain=float(g or -10)))
    # 4.9 P6: a village set never gets traffic (no car horn, motorbike or Hà Nội street / rain bed: the 2026-12-12 demo had horns in a village)
    bad = town_sounds({**s, "place": r["place"], "scene": r["scene"]})
    if bad: err.append(f"{r['id']}: village set {r['place']} with town sounds {','.join(bad)}: use mua_mai_ngoi / mua_la / that_lang_que / night instead")
    # 4.9 P6: SFX the action asks for and the plan did not give (hint only; written as sfxHint, the sound pass adds them)
    have = {q["name"] for q in s.get("sfx", [])} | {s.get("amb", {}).get("name")}
    said = " ".join([o.get("do", ""), o.get("props", ""), o.get("hands", ""), re.split(r"Góc:", r["scene"])[0]]).lower()   # the camera note after "Góc:" is not an action
    hint = [nm for rx, nm in ACT_SFX if nm not in have and re.search(rf"(?<!\w)(?:{rx})(?!\w)", said)]   # whole words: "cuocTroi" is not a roi
    if KD: hint = [THAY.get(q, q) for q in hint if THAY.get(q, q) not in have]
    if hint: s["sfxHint"] = list(dict.fromkeys(hint))
    if o.get("in"): nm, _, d = o["in"].partition(":"); s["in"] = dict(type=nm, dur=float(d or .3))
    if o.get("hold") == "0": s["handheld"] = 0
    if o.get("fallback"): s["fallback"] = o["fallback"]
    if o.get("hush"):   # 4.5.0
        hs = []
        for x in spl(o["hush"]):
            q = x.split(":"); h = dict(at=float(q[0] or 0), dur=float(q[1]) if len(q) > 1 and q[1] else round(r["end"] - r["start"], 3))
            for e in q[2:]:
                if e == "novoice": h["voice"] = False
                elif e: h["keep"] = [k for k in e.split("+") if k]
            hs.append(h)
        s["hush"] = hs
    if o.get("giong"):   # 7.4.0 giong=xa: the voice of this shot is in someone's head (memory, a dead person): far, with a long echo
        if o["giong"] != "xa": err.append(f"{r['id']}: giong={o['giong']} (only xa)")
        else: s["giong"] = "xa"
    if o.get("muffle"): s["muffle"] = float(o["muffle"]) if o["muffle"] not in ("on", "1") else 700.0
    if o.get("redub"):
        s["redub"] = []
        for x in spl(o["redub"]):
            q = x.split(":")
            if len(q) != 3: err.append(f"{r['id']}: redub={x} (at:from:dur)"); continue
            s["redub"].append(dict(at=float(q[0]), **{"from": float(q[1])}, dur=float(q[2])))
    rk = spl(o.get("risk", "")) if o.get("risk", "") not in ("", "none") else ([] if o.get("risk") == "none" else risk_of(" ".join([o.get("do", ""), o.get("props", ""), o.get("hands", ""), r["scene"]])))
    if "micro" in rk and r["tier"] == "B": err.append(f"{r['id']}: micro-detail ({risk_of(r['scene'] + ' ' + o.get('do', '') + ' ' + o.get('props', '') + ' ' + o.get('hands', ''))}) in a routine (B) shot: make it tier A/K with a big sign, or risk=none if it is not needed to read")
    if rk and r["tier"] != "B":
        s["risk"] = rk
        # 4.7.0: a risky shot needs a fallback WRITTEN BY THE PLANNER that keeps the story meaning (me-doa-2: many risky shots had none, fix agents rebuilt blind)
        if not o.get("fallback") and not s.get("fallback"):
            s["fallback"] = "close-up: " + (o.get("props") or o.get("do") or r["scene"])[:60]; s["fallbackAuto"] = True
            if not a.allow_auto_fallback: err.append(f"{r['id']}: risky ({','.join(rk)}) with no fallback=<text>; write the shot that still carries the meaning (--allow-auto-fallback to accept the default)")
    if o.get("build") == "fallback":
        if not s.get("fallback"): err.append(f"{r['id']}: build=fallback needs fallback=<close-up|insert|cutaway: what>")
        else: s["buildFallback"] = True
    if o.get("scare"):
        kd, _, luc = o["scare"].lower().partition("@")
        try: gio = [float(x) for x in luc.split("+")] if luc else [0.0]
        except ValueError: gio = [-1.0]
        dai = s["end"] - s["start"]
        if kd not in GI.KIEU or (k == 0 and gio[0] == 0 and kd in GI.THAT): err.append(f"{r['id']}: scare={o['scare']} (kinds {', '.join(GI.KIEU)}; not on the first cut of the video)")
        elif any(x < 0 or x > dai - .15 for x in gio): err.append(f"{r['id']}: scare={o['scare']}: the hit must fall inside the shot (0 to {dai - .15:.2f} s)")
        elif kd in GI.THAT + ("nen",) and not o.get("so"): err.append(f"{r['id']}: scare={kd} needs so=<the frightening thing> (canh_bao C12 checks it was not seen or said just before)")
        elif kd == "hut" and not s.get("sfx"): err.append(f"{r['id']}: scare=hut needs its own sound (sfx=cua_go_ket@.4 ...)")
        elif kd == "mat" and dai < 1.2: err.append(f"{r['id']}: scare=mat holds the frightened face at least 1.2 s (this shot is {dai:.2f} s)")
        else:
            s["scare"] = dict(kind=kd, at=gio if len(gio) > 1 else gio[0])
            if o.get("so"): s["scare"]["so"] = [x.strip().lower() for x in re.split(r"[,/]", o["so"]) if x.strip()]
            if o.get("den"): s["scare"]["den"] = float(o["den"]); s["still"] = "tối đen có chủ ý sau cú giật (den=)"   # the frozen-shot check accepts the black
            if o.get("gieo"): s["scare"]["gieo"] = True
            if kd in GI.DANH:
                s["scare"].update(shake="boom", duck=0.8)
                if not o.get("in") and gio[0] == 0: s["in"] = dict(type="flash" if kd == "sound" else "smash", dur=0.25)
                danh = o.get("danh") or ("thu_giat" if KD and "thu_giat" in KHO_THAT else "")   # 7.4.0 danh=<sound>: the hit itself (thu_giat, thu_giat_nuoc, or a project file)
                for n_, x in enumerate(gio): s.setdefault("sfx", []).extend([dict(at=x, name=danh, gain=-3.0)] if danh else [dict(at=x, name="stinger", gain=-5.0), dict(at=x, name="hit", gain=-3.0)] + ([dict(at=round(x + .02, 3), name="scream", gain=-4.0)] if kd == "face" and n_ == 0 and o.get("scream") not in (None, "", "0", "none") else []))
            if kd == "giong":
                c_ = GI.cau_noi(s, WJ)
                if not c_: err.append(f"{r['id']}: scare=giong: nobody starts speaking at the hit; anchor the shot on the first words of the frightening line")
                else: s["scare"]["duck"] = 1.5; s.setdefault("hush", []).append(dict(at=gio[0], dur=round(c_[1] - s["start"] - gio[0] + 1.0, 3)))   # music, ambience, SFX off until 1 s after the line; the voice stays
            if kd == "im": s["scare"]["duck"] = 0.8; s.setdefault("hush", []).append(dict(at=gio[0], dur=round(min(1.5, dai - gio[0]), 3)))
    shots.append(s); beats[s["id"]] = dict(none=True) if r["none"] else dict(who=spl(o.get("who", "")), do=spl(o.get("do", "")), props=spl(o.get("props", "")), face=spl(o.get("face", "")), hands=spl(o.get("hands", "")), place=r["place"], must=r["scene"])
    if r["music"]:
        mo, _, v = r["music"].partition(":"); v, _, why = v.partition(":")
        M.append(dict(start=s["start"], mood=mo.strip(), intensity=float(v or .5), why=why.strip()))
if err:
    for e in err[:15]: print("  " + e)
    print(f"RESULT fail plan: {len(err)} problem(s)"); sys.exit(1)
for i, m in enumerate(M): m["end"] = M[i + 1]["start"] if i + 1 < len(M) else DUR
if MODE == "bed":
    M = [m for m in M if m["mood"] != "off"]
    for i, m in enumerate(M): m["end"] = M[i + 1]["start"] if i + 1 < len(M) else DUR
    if M: M[0]["start"] = 0.0
else:
    nowhy = [m for m in M if m["mood"] != "off" and not m["why"]]
    M = [m for m in M if m["mood"] != "off"]
    if nowhy: warn.append("music section without a one-word reason (music=mood:intensity:reason) at " + ", ".join(f"{m['start']:.0f}s" for m in nowhy))
J.update(title=J.get("title") or cfg.get("title"), duration=DUR, shots=shots)
if M or any(r["music"] for r in rows): J["music"] = M   # 7.3.0: only "music=off" in the plan = [] = no music at all (before: mix.py invented a default score)
else: J.pop("music", None)
if VAT: J["vat"] = VAT
else: J.pop("vat", None)
J, GIU_TAY, LECH = ap_dung(J, P, [x.strip() for x in a.bo_tay.split(",") if x.strip()])   # 7.0.0: the user's own cuts and levels survive a new plan
if LECH:
    for e in LECH: print("  " + e)
    print(f"RESULT fail plan: {len(LECH)} hand edit(s) of the user no longer fit the new plan, nothing written; ask the user, then --bo-tay <keys>"); sys.exit(1)
shots, M = J["shots"], J.get("music", [])
cov = 100 * sum(m["end"] - m["start"] for m in M) / DUR
scares = [s for s in shots if GI.kieu(s) in GI.THAT]   # real ones; hut, mat and nen only prepare them
D = [s["end"] - s["start"] for s in shots]; pm = len(shots) / DUR * 60; n = len(shots); b = [s for s in shots if s["tier"] == "B"]; share = 100 * len(b) / n
if min(D) < .45: warn.append("too short: " + " ".join(s["id"] for s, d in zip(shots, D) if d < .45))
if max(D) > 5: warn.append("over 5 s: " + " ".join(s["id"] for s, d in zip(shots, D) if d > 5))
if not 16 <= pm <= 30: warn.append(f"{pm:.1f} shots/min (17-21 is the norm)")
if len({s.get("look") for s in shots if s.get("look")}) < 3: warn.append("fewer than 3 different looks")
if MODE != "bed" and cov > 45: warn.append(f"music covers {cov:.0f}% of the runtime (accent mode: hook, climaxes, big turns, ending; aim under 45%)")
for sc, nx in zip(scares, scares[1:]):
    if nx["start"] - sc["start"] < 60: warn.append(f"scares {sc['id']} and {nx['id']} are {nx['start'] - sc['start']:.0f} s apart (min 60 s)")
if len(scares) > max(3, round(DUR / 240)): warn.append(f"{len(scares)} real scares (one per 4 minutes, 3 for a 12-minute video, is the rule)")
for sc in scares:
    if any(m["start"] < sc["start"] and m["end"] > sc["start"] - 8 for m in M): warn.append(f"music plays within 8 s before scare {sc['id']} (close it with music=off before)")
gtxt = " ".join(str(x) for x in [cfg.get("genre"), J.get("genre"), cfg.get("tags"), J.get("tags")] if x)
if re.search(r"ghost|horror|\bma\b|truyen ma|truyện ma|kinh dị|kinh di|mystery|bí ẩn", gtxt, re.I) and not scares: warn.append("ghost/horror/mystery video with 0 scares: add 2-3 scare=face|hand|sound at reveal moments")
if any(not (v.get("none") or v["who"] or v["props"] or v["do"]) for v in beats.values()): warn.append("no who/do/props: " + " ".join(k for k, v in beats.items() if not (v.get("none") or v["who"] or v["props"] or v["do"])))
hook = [s["id"] for s in b if s["start"] < 10]; bad = []
if hook: bad.append("routine (B) shots in the 10 s hook: " + " ".join(hook))
# 4.1.0: 22+ shots/min costs ~25% more building, audit and render and the scorecard flags it (con_tu_tuong_lai: 24.4/min, 212 shots)
if pm > 22 and not a.pace_ok: bad.append(f"{pm:.1f} shots/min: merge shots to 17-21 (about {round(19 * DUR / 60)} shots); words stay as they are (--pace-ok if the user wants fast cuts)")
if not any(s["tier"] == "K" for s in shots): bad.append("no K shot: mark the hook, the climax and the emotional peak")
for d, p in ((J, sp), (beats, os.path.join(P, "story", "visual_beats.json"))): json.dump(d, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for w in bad + warn: print("  " + w)
print(f"RESULT {'fail' if bad else 'ok'} plan: {n} shots, {pm:.1f}/min, median {sorted(D)[n // 2]:.2f} s, A {sum(s['tier'] == 'A' for s in shots)} B {len(b)} ({share:.0f}%) K {sum(s['tier'] == 'K' for s in shots)}, {len(M)} music sections ({MODE}, {cov:.0f}% of runtime), {len(scares)} scare(s), {sum(bool(s.get('risk')) for s in shots)} risky ({sum(bool(s.get('buildFallback')) for s in shots)} fallback-first), {len(warn)} warning(s)" + (f", {GIU_TAY} hand edit(s) of the user kept" if GIU_TAY else ""))
sys.exit(2 if bad else 0)
