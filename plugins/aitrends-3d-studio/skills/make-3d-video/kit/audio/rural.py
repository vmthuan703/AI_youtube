"""4.9 P6: is this shot in a village? One rule for tools/plan_shots.py (error) and audio/mix.py (drops the sound).
The set name decides. The scene words only count when the set name says nothing, and only whole Vietnamese words:
"gia đình", "quen", "quên", "lang thang", "vườn hoa" are not a village."""
import re

URBAN = {"coi_xe", "moto_no", "moto_qua", "carpass", "city", "pho_bed", "ngo_bed", "cua_cuon", "that_mua_dem", "that_pho_hanoi"}
CITY_SET = re.compile(r"^(pho|ngo[A-Z0-9]|quanNet|chungCu|usa|city|street|alley|phongTro|phongLamViec|phongNgu\d|bep\d|school|lopHoc)")
RURAL_SET = re.compile(r"(Que|Lang|Ruong|Rom|Dinh|Chua)(?![a-z])|^(lang|ao|gieng|ruong|dongLua|canhDong|luyTre|nhaBa|sanDem|bepDem|buongDem|buongSang|pondBottom)(?![a-z])")
RURAL_WORD = re.compile(r"(?<!\w)(làng quê|ở quê|về quê|nhà quê|làng|ruộng|cánh đồng|đồng lúa|ao làng|giếng làng|lũy tre|luỹ tre|sân đình|mái đình)(?!\w)", re.I)


def is_rural(place, scene=""):
    p = str(place or "")
    if CITY_SET.search(p): return False
    return bool(RURAL_SET.search(p) or RURAL_WORD.search(str(scene or "")))


def town_sounds(shot):
    """names of the town sounds a village shot carries ([] for any other shot)"""
    if not is_rural(shot.get("place") or shot.get("set"), shot.get("scene", "")): return []
    names = [(shot.get("amb") or {}).get("name")] + [c.get("name") for c in shot.get("sfx") or []]
    return [x for x in names if x in URBAN]


# ------------------------------------------------------------------ 4.10.0 A1: the village bed follows the time of day
INDOOR = re.compile(r"^(buong|bep|nha|phong)")
UNDERWATER = re.compile(r"^(pondBottom|underwater)")
TIME_SET = [(re.compile(r"Dem(?![a-z])"), "dem"), (re.compile(r"Sang(?![a-z])"), "sang")]
TIME_LOOK = {"night": "dem", "dusk": "chieu", "goldenHour": "chieu", "fogMorning": "sang"}
# whole phrases only: "mặt nước sáng dần", "chiều cao", "tối đa" are not a time. Order matters: "nắng sớm"/"nắng chiều" before "nắng".
TIME_WORDS = [(t, re.compile(rf"(?<!\w)(?:{rx})(?!\w)", re.I)) for t, rx in [
    ("dem", r"nửa đêm|đêm|khuya|trời tối|buổi tối|tối đến|chạng vạng tối"),
    ("sang", r"sáng sớm|bình minh|buổi sáng|trời sáng|gà gáy|nắng sớm|ban mai|sáng hôm sau"),
    ("chieu", r"buổi chiều|chiều tà|hoàng hôn|xế chiều|chiều muộn|nắng chiều|chiều mưa|chiều hôm"),
    ("trua", r"trưa|nắng chói|nắng gắt|nắng")]]
BEDS = {"sang": "that_lang_que", "trua": "that_ve_sau", "chieu": "chieu_que", "dem": "that_ech_dem", None: "that_dong_lua"}
# outdoor gain per bed: the clips differ by 13 dB, so each gets its own gain to sit at the same level under the voice
BED_GAIN = {"that_lang_que": -28.0, "that_ve_sau": -23.0, "chieu_que": -21.0, "that_ech_dem": -17.0, "that_dong_lua": -28.0}
DAY_BEDS = {"ga_gay", "ve_sau", "that_ve_sau", "that_lang_que"}
NIGHT_BEDS = {"night", "that_ech_dem"}


def time_of_day(shot):
    """'sang'|'trua'|'chieu'|'dem' when the shot says so (gio=, set name, look, scene words before "Góc:"), else None."""
    g = str(shot.get("gio") or "").lower()
    if g: return {"toi": "dem", "tối": "dem", "đêm": "dem", "sáng": "sang", "trưa": "trua", "chiều": "chieu"}.get(g, g if g in BEDS else None)
    place = str(shot.get("place") or shot.get("set") or "")
    for rx, t in TIME_SET:
        if rx.search(place): return t
    if shot.get("look") in TIME_LOOK: return TIME_LOOK[shot["look"]]
    scene = re.split(r"Góc:", str(shot.get("scene") or ""))[0]
    hits = [(m.start(), i, t) for i, (t, rx) in enumerate(TIME_WORDS) for m in [rx.search(scene)] if m]
    return min(hits)[2] if hits else None   # the first time named wins ("chiều tà … tiếng ộp đầu của buổi tối" is afternoon)


def village_bed(shot, tod):
    """the bed a village shot gets when the plan gave none: {"name", "gain"}; None outside a village.
    tod = the story's time of day at this shot (the last one a shot named)."""
    place = str(shot.get("place") or shot.get("set") or "")
    if not is_rural(place, shot.get("scene", "")): return None
    if UNDERWATER.search(place) or str(shot.get("camera") or "") == "underwater": return {"name": "pond_under", "gain": -24.0}
    indoor = bool(INDOOR.search(place))
    rain = "rain" in str(shot.get("weather") or "").lower() or any(str(c.get("name", "")).startswith("mua_") for c in shot.get("sfx") or [])
    if rain: return {"name": "mua_mai_ngoi" if indoor else "mua_la", "gain": -26.0 if indoor else -22.0}
    name = BEDS.get(tod, BEDS[None])
    return {"name": name, "gain": BED_GAIN[name] - (6.0 if indoor else 0.0)}


def bed_clash(name, tod):
    """True when a bed the plan chose says the wrong time (day birds / cicadas at night, frogs at morning or noon)."""
    return (tod == "dem" and name in DAY_BEDS) or (tod in ("sang", "trua") and name in NIGHT_BEDS)
