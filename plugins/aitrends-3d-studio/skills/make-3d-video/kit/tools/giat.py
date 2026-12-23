"""tools/giat.py — 7.3.0: đọc shot["scare"] giống nhau ở mọi công cụ. Cùng nghĩa với engine/giat.js."""
DANH = ("face", "hand", "sound")          # có tiếng đập
THAT = DANH + ("im", "giong")            # cú thật (tính vào số cú của tập); giong (7.3.1): cú giật là một câu nói giữa im lặng
KIEU = THAT + ("hut", "mat", "nen")
VI = {"face": "mặt", "hand": "tay", "sound": "tiếng", "im": "im", "giong": "giọng", "hut": "doạ hụt", "mat": "mặt trước", "nen": "đứng sẵn ở nền"}


def kieu(s): return ((s.get("scare") or {}).get("kind") or "face") if s.get("scare") else None
def gio(s):
    """giây đánh trên trục thời gian của video"""
    if not s.get("scare"): return []
    a = (s["scare"] or {}).get("at", 0); return [round(s["start"] + float(x), 3) for x in (a if isinstance(a, list) else [a])]
def cau_noi(s, W):
    """giong: (giờ chữ đầu, giờ hết câu) của câu nói gây giật = mọi chữ bắt đầu từ lúc đánh tới hết cảnh; None khi không ai nói ngay lúc đánh"""
    t = gio(s)[0]; w = [x for x in W if t - .15 <= x["start"] < s["end"] - .01]
    return (w[0]["start"], w[-1]["end"]) if w and w[0]["start"] <= t + .3 else None
def danh(S): return [t for s in S if kieu(s) in DANH for t in gio(s)]
