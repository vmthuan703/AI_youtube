"""tools/xem_ky.py — 7.4.0: tấm ảnh từng khung cho cảnh có động tác nhanh (ngã, trượt, kéo, giật, chộp), để soát bằng mắt trước khi gửi.

  python tools/xem_ky.py --project P --video V [--canh s012,s013] [--ra THƯ_MỤC]

Vì sao: đoạn thử 24/12/2026, phép đo chuyển động ra 0 đỏ mà khi xem từng khung mới thấy bạn nhỏ ngồi trên bờ sau khi đã rơi xuống nước, người lơ lửng khi bị kéo chân, bàn chân dưới cỏ.
Không ghi --canh: tự chọn cảnh có chữ động tác nhanh trong plan (do=, lời, scene) hoặc có scare=. Mỗi tấm 24 khung cách nhau 0,08 giây, đọc từ trái sang phải. Xem hai cảnh liền nhau cùng lúc:
khung cuối cảnh trước và khung đầu cảnh sau phải cùng một chỗ, cùng một dáng.
"""
import argparse, json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8", errors="replace")
NHANH = re.compile(r"(?<!\w)(ngã|trượt|rơi|té|kéo|lôi|giật|giằng|chộp|túm|tóm|vồ|vụt|nhảy|lao|bật dậy|quay phắt|sụt|chìm|ngoi)(?!\w)", re.I)


def chon(S, B): return [s["id"] for s in S if s.get("scare") or NHANH.search(" ".join([str(s.get("line", "")), str(s.get("scene", "")), " ".join((B.get(s["id"]) or {}).get("do", []))]))]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); ap.add_argument("--project", required=True); ap.add_argument("--video"); ap.add_argument("--canh", default=""); ap.add_argument("--ra"); a = ap.parse_args()
    P = a.project; J = lambda f: json.load(open(f, encoding="utf-8")) if os.path.exists(f) else {}; S = J(os.path.join(P, "story", "shots.json"))["shots"]; B = J(os.path.join(P, "story", "visual_beats.json"))
    V = a.video or os.path.join(P, "build", "video_silent.mp4"); ra = a.ra or os.path.join(P, "build", "xem_ky"); ids = [x.strip() for x in a.canh.split(",") if x.strip()] or chon(S, B)
    if not os.path.exists(V): sys.exit(f"RESULT fail xem_ky: chưa có {V}")
    os.makedirs(ra, exist_ok=True); viec = []
    for s in S:
        if s["id"] not in ids: continue
        t, k = s["start"], 0
        while t < s["end"] - .02 and k < 4: viec.append((s["id"], k, t, min(1.92, s["end"] - t))); t += 1.92; k += 1
    def mot(v):
        i, k, t, d = v; f = os.path.join(ra, f"{i}_{k + 1}.jpg"); subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.3f}", "-t", f"{d:.3f}", "-i", V, "-vf", "fps=12.5,scale=320:-2,tile=6x4:padding=4", "-frames:v", "1", "-q:v", "3", f]); return os.path.exists(f)
    with ThreadPoolExecutor(3) as e: n = sum(e.map(mot, viec))
    print(f"RESULT {'ok' if n == len(viec) else 'fail'} xem_ky: {len({v[0] for v in viec})} cảnh, {n} tấm ở {ra}. Mở từng tấm, soát chỗ đứng, bàn chân, mặt nước, đồ cầm tay")


if __name__ == "__main__": main()
