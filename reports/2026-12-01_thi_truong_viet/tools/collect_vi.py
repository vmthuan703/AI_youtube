#!/usr/bin/env python3
"""Thu thập video YouTube tiếng Việt (trang tìm kiếm công khai, hl=vi gl=VN, đăng năm nay, dài 4–20 phút) rồi
thông tin kênh (sub, số video). Không cần API key. Ghi data/videos.csv, data/channels.csv.
  python tools/collect_vi.py            (chạy trong thư mục báo cáo)"""
import csv, json, os, re, sys, time, random, urllib.parse, urllib.request

sys.stdout.reconfigure(encoding="utf-8")
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36", "Accept-Language": "vi-VN,vi;q=0.9"}
SP = "EgQIBRgD"   # năm nay + 4–20 phút
Q = {
 "whatif": ["điều gì sẽ xảy ra nếu", "chuyện gì sẽ xảy ra nếu bạn", "nếu bạn có siêu năng lực", "nếu bạn có thể nhìn thấy", "giả sử bạn", "nếu bạn có IQ 1000",
            "nếu bạn là người cuối cùng trên trái đất", "nếu bạn được tái sinh", "nếu bạn bất tử", "nếu bạn đọc được suy nghĩ", "what if tiếng việt", "nếu như bạn hoạt hình"],
 "animation": ["hoạt hình người que", "hoạt hình kể chuyện", "hoạt hình 3D kể chuyện", "phim hoạt hình ngắn ý nghĩa", "hoạt hình giải thích", "truyện hoạt hình"],
 "survival": ["100 ngày sinh tồn", "sinh tồn 30 ngày", "sống sót 100 ngày", "nếu bạn bị mắc kẹt", "ngày tận thế zombie hoạt hình"],
 "body_science": ["điều gì xảy ra với cơ thể nếu", "cơ thể bạn sẽ ra sao nếu", "nếu bạn ngừng ngủ", "nếu trái đất ngừng quay", "nếu loài người biến mất"],
 "history_story": ["lịch sử loài người hoạt hình", "tóm tắt lịch sử", "câu chuyện có thật hoạt hình", "bí ẩn chưa có lời giải hoạt hình"],
 "romance_school": ["hoạt hình học đường", "crush hoạt hình", "nếu bạn nhìn thấy ai thích bạn", "truyện tình cảm học đường hoạt hình"],
}

def get(url):
    for i in range(3):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=25).read().decode("utf-8", "replace")
        except Exception as e:
            time.sleep(4 + i * 4); err = e
    print("  fail", url[:80], err); return ""

def initial(html):
    m = re.search(r"var ytInitialData = (\{.*?\});</script>", html, re.S)
    return json.loads(m.group(1)) if m else {}

def walk(o, key):
    if isinstance(o, dict):
        for k, v in o.items():
            if k == key: yield v
            yield from walk(v, key)
    elif isinstance(o, list):
        for v in o: yield from walk(v, key)

def txt(x):
    if not x: return ""
    if "simpleText" in x: return x["simpleText"]
    return "".join(r.get("text", "") for r in x.get("runs", []))

def num(s):
    s = s.lower().replace("lượt xem", "").replace("người đăng ký", "").strip()
    m = re.match(r"([\d.,]+)\s*(tr|n|k|m|tỷ)?", s)
    if not m: return 0
    v = m.group(1); u = m.group(2)
    if u: v = float(v.replace(".", "").replace(",", ".")) if "," in v else float(v)
    else: v = float(v.replace(".", "").replace(",", ""))
    return int(v * {"tr": 1e6, "m": 1e6, "n": 1e3, "k": 1e3, "tỷ": 1e9}.get(u, 1))

def age_days(s):
    m = re.search(r"(\d+)\s*(giây|phút|giờ|ngày|tuần|tháng|năm)", s or "")
    if not m: return None
    return int(m.group(1)) * {"giây": 0, "phút": 0, "giờ": 0, "ngày": 1, "tuần": 7, "tháng": 30, "năm": 365}[m.group(2)]

def vi_share(t):
    return bool(re.search(r"[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]", t.lower()))

os.makedirs("data", exist_ok=True)
vids = {}
for cat, qs in Q.items():
    for q in qs:
        url = "https://www.youtube.com/results?" + urllib.parse.urlencode({"search_query": q, "sp": SP, "hl": "vi", "gl": "VN"})
        d = initial(get(url)); n = 0
        for v in walk(d, "videoRenderer"):
            vid = v.get("videoId"); title = txt(v.get("title")); ch = txt(v.get("ownerText")); chid = (v.get("ownerText", {}).get("runs") or [{}])[0].get("navigationEndpoint", {}).get("browseEndpoint", {}).get("browseId", "")
            views = num(txt(v.get("viewCountText"))); age = age_days(txt(v.get("publishedTimeText"))); dur = txt(v.get("lengthText"))
            if vid and vid not in vids:
                vids[vid] = dict(id=vid, title=title, channel=ch, channel_id=chid, views=views, age_days=age, duration=dur, category=cat, query=q, vietnamese=vi_share(title)); n += 1
        print(f"{cat:14s} {q[:40]:40s} +{n}")
        time.sleep(random.uniform(3, 6))
with open("data/videos.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=list(next(iter(vids.values())).keys())); w.writeheader(); w.writerows(vids.values())
# kênh có video >= 50k hoặc nằm trong top theo view
chans = {}
for v in sorted(vids.values(), key=lambda x: -x["views"]):
    if v["channel_id"] and v["channel_id"] not in chans and (v["views"] >= 50000 or len(chans) < 60) and v["vietnamese"]:
        chans[v["channel_id"]] = {"channel": v["channel"], "channel_id": v["channel_id"]}
rows = []
for cid, c in list(chans.items())[:90]:
    h = get(f"https://www.youtube.com/channel/{cid}?hl=vi&gl=VN")
    subs = re.search(r'"([\d.,]+\s*(?:Tr|N|K)?)\s*người đăng ký"', h); nv = re.search(r'"([\d.,]+)\s*video"', h)
    joined = re.search(r'Đã tham gia\s*([^"]+?)"', h)
    rows.append({**c, "subs": num(subs.group(1)) if subs else "", "videos": num(nv.group(1)) if nv else "", "joined": joined.group(1) if joined else ""})
    time.sleep(random.uniform(2, 4))
with open("data/channels.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=["channel", "channel_id", "subs", "videos", "joined"]); w.writeheader(); w.writerows(rows)
print(f"RESULT ok {len(vids)} videos, {len(rows)} channels")
