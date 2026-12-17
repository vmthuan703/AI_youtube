#!/usr/bin/env python3
"""Đo nhiệt độ What If tiếng Việt (06/12/2026): tìm kiếm công khai YouTube hl=vi gl=VN, năm nay, 4–20 phút,
hai cách xếp (liên quan + mới nhất). Ghi data/videos.csv. Không cần API key."""
import csv, json, re, sys, time, random, urllib.parse, urllib.request
sys.stdout.reconfigure(encoding="utf-8")
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36", "Accept-Language": "vi-VN,vi;q=0.9"}
SP = {"rel": "EgQIBRgD", "new": "CAISBAgFGAM="}
Q = ["điều gì sẽ xảy ra nếu", "chuyện gì sẽ xảy ra nếu bạn", "nếu bạn có siêu năng lực", "nếu bạn có thể nhìn thấy", "giả sử bạn", "nếu bạn bất tử",
     "nếu bạn đọc được suy nghĩ", "nếu bạn được tái sinh", "what if tiếng việt", "nếu như bạn", "nếu bạn bị mắc kẹt", "nếu bạn là người cuối cùng",
     "nếu bố mẹ", "nếu mẹ bạn", "nếu bạn xuyên không", "nếu bạn trở lại tuổi thơ", "nếu bạn có thể quay lại quá khứ", "30 ngày sống sót",
     "nếu thế giới", "nếu bạn có thể", "nếu bạn biến thành", "điều gì xảy ra nếu bạn"]
def get(url):
    for i in range(3):
        try: return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=25).read().decode("utf-8", "replace")
        except Exception as e: time.sleep(4 + i * 4); err = e
    print("  fail", err); return ""
def walk(o, key):
    if isinstance(o, dict):
        for k, v in o.items():
            if k == key: yield v
            yield from walk(v, key)
    elif isinstance(o, list):
        for v in o: yield from walk(v, key)
txt = lambda x: "" if not x else x.get("simpleText") or "".join(r.get("text", "") for r in x.get("runs", []))
def num(s):
    s = s.lower().replace("lượt xem", "").strip(); m = re.match(r"([\d.,]+)\s*(tr|n|k|m|tỷ)?", s)
    if not m: return 0
    v, u = m.group(1), m.group(2)
    v = (float(v.replace(".", "").replace(",", ".")) if "," in v else float(v)) if u else float(v.replace(".", "").replace(",", ""))
    return int(v * {"tr": 1e6, "m": 1e6, "n": 1e3, "k": 1e3, "tỷ": 1e9}.get(u, 1))
def age(s):
    m = re.search(r"(\d+)\s*(giây|phút|giờ|ngày|tuần|tháng|năm)", s or "")
    return int(m.group(1)) * {"giây": 0, "phút": 0, "giờ": 0, "ngày": 1, "tuần": 7, "tháng": 30, "năm": 365}[m.group(2)] if m else None
vi = lambda t: bool(re.search(r"[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]", t.lower()))
vids = {}
for q in Q:
    for sk, sp in SP.items():
        h = get("https://www.youtube.com/results?" + urllib.parse.urlencode({"search_query": q, "sp": sp, "hl": "vi", "gl": "VN"}))
        m = re.search(r"var ytInitialData = (\{.*?\});</script>", h, re.S); d = json.loads(m.group(1)) if m else {}; n = 0
        for v in walk(d, "videoRenderer"):
            vid = v.get("videoId"); t = txt(v.get("title"))
            if vid and vid not in vids:
                vids[vid] = dict(id=vid, title=t, channel=txt(v.get("ownerText")), views=num(txt(v.get("viewCountText"))), age_days=age(txt(v.get("publishedTimeText"))), duration=txt(v.get("lengthText")), sort=sk, query=q, vietnamese=vi(t)); n += 1
        print(f"{sk} {q[:34]:34s} +{n}"); time.sleep(random.uniform(3, 6))
with open("data/videos.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=list(next(iter(vids.values())).keys())); w.writeheader(); w.writerows(vids.values())
print(f"RESULT ok {len(vids)} videos")
