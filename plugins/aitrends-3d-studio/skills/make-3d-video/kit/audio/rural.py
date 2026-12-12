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
