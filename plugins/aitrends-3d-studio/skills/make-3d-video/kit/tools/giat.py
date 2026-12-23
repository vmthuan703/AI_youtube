"""tools/giat.py — 7.3.0: đọc shot["scare"] giống nhau ở mọi công cụ. Cùng nghĩa với engine/giat.js."""
DANH = ("face", "hand", "sound")          # có tiếng đập
THAT = DANH + ("im",)                     # cú thật (tính vào số cú của tập)
KIEU = THAT + ("hut", "mat", "nen")
VI = {"face": "mặt", "hand": "tay", "sound": "tiếng", "im": "im", "hut": "doạ hụt", "mat": "mặt trước", "nen": "đứng sẵn ở nền"}


def kieu(s): return ((s.get("scare") or {}).get("kind") or "face") if s.get("scare") else None
def gio(s):
    """giây đánh trên trục thời gian của video"""
    if not s.get("scare"): return []
    a = (s["scare"] or {}).get("at", 0); return [round(s["start"] + float(x), 3) for x in (a if isinstance(a, list) else [a])]
def danh(S): return [t for s in S if kieu(s) in DANH for t in gio(s)]
