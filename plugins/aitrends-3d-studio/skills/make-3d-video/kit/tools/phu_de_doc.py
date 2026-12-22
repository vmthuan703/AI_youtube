"""tools/phu_de_doc.py — 16/12: mỗi câu phụ đề phải hiện đủ lâu để đọc (học từ lệnh check của HyperFrames).
Cần tối thiểu 0,5 s + 0,3 s mỗi chữ (mỗi tiếng); câu cuối phim cần thêm ít nhất 2 s trước khi phim hết.
  python tools/phu_de_doc.py --project P [--video V]     đọc mọi build/*.ass, build/*.srt
Bỏ qua: style tên thẻ (Ten, Name, Tag) và dòng {\\an7..9} (thẻ tên góc trên).
Sửa: kéo dài câu vào khoảng lặng tới câu sau, tách/gộp câu, hoặc viết gọn lại; giọng không đổi được thì --reason phude ở gate.
Last line: RESULT ok|fail phude …   Exit 0 đạt, 2 có câu thiếu, 1 không chạy được."""
import argparse, glob, os, re, subprocess, sys

def t(s):
    h, m, x = s.replace(",", ".").split(":"); return int(h) * 3600 + int(m) * 60 + float(x)

def doc(f):
    rows, txt = [], open(f, encoding="utf-8-sig", errors="replace").read()
    if f.endswith(".ass"):
        for l in txt.splitlines():
            if not l.startswith("Dialogue:"): continue
            p = l.split(",", 9)
            if p[3].strip().lower() in ("ten", "name", "tag") or re.search(r"\\an[789]", p[9]): continue
            rows.append((t(p[1]), t(p[2]), re.sub(r"\{[^}]*\}", "", p[9]).replace("\\N", " ").replace("\\n", " ")))
    else:
        for b in re.split(r"\n\s*\n", txt.strip()):
            m = re.search(r"(\d+:\d+:\d+[,.]\d+)\s*-->\s*(\d+:\d+:\d+[,.]\d+)\s*\n(.*)", b, re.S)
            if m: rows.append((t(m[1]), t(m[2]), " ".join(m[3].split())))
    return sorted(rows)

def can(text): return 0.5 + 0.3 * len(re.findall(r"\w+", text))

def main():
    a = argparse.ArgumentParser(); a.add_argument("--project", required=True); a.add_argument("--video"); a = a.parse_args()
    fs = sorted(glob.glob(os.path.join(a.project, "build", "*.ass")) + glob.glob(os.path.join(a.project, "build", "*.srt")))
    if not fs: print("RESULT ok phude: không có file phụ đề"); return 0
    end = None
    if a.video and os.path.exists(a.video):
        r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", a.video], capture_output=True, text=True)
        try: end = float(r.stdout.strip())
        except ValueError: pass
    bad = 0
    for f in fs:
        rows = doc(f)
        for i, (s, e, x) in enumerate(rows):
            need, on, last = can(x), e - s, i == len(rows) - 1
            room = (rows[i + 1][0] - 0.05 if not last else (end or e)) - e
            tail = f"; câu cuối còn {end - e:.1f} s tới hết phim (cần ≥ 2 s)" if last and end and end - e < 2 else ""
            if on + 1e-3 < need or tail:
                bad += 1
                hint = f"kéo dài thêm {min(room, need - on):.1f} s vào khoảng lặng" if room > 0.1 else "không còn khoảng lặng: tách, gộp hoặc viết gọn câu"
                print(f"  RED  {os.path.basename(f)} {s:6.2f}s: hiện {on:.2f} s, cần {need:.2f} s ({hint}){tail}: {x[:60]}")
    print(f"RESULT {'fail' if bad else 'ok'} phude: {bad} câu phụ đề thiếu thời gian đọc trong {len(fs)} file")
    return 2 if bad else 0

if __name__ == "__main__":
    try: sys.exit(main())
    except Exception as ex: print(f"RESULT fail phude: không chạy được: {ex}"); sys.exit(1)
