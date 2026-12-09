"""Kiểm tra công cụ cần cho 2 plugin trên máy này. KHÔNG tự cài gì: chỉ in đề xuất kèm lệnh cài để hỏi người dùng.

  python kiem_tra.py --studio D:/aitrends-3d-studio-vn [--json]

Mức: BẮT BUỘC (thiếu là không làm video được), NÊN CÓ (thiếu một phần việc), TÙY CHỌN.
Dòng cuối: RESULT ok | RESULT thieu <n> (kèm danh sách).
"""
import argparse
import glob
import json
import os
import shutil
import subprocess
import sys

from _chung import mo_rong


def chay(cmd):
    try:
        r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=60)
        return r.returncode, (r.stdout + r.stderr).strip()
    except Exception as e:
        return 1, str(e)


def co_lenh(ten, *args):
    if not shutil.which(ten):
        return None
    rc, out = chay([ten, *args])
    return out.splitlines()[0] if rc == 0 and out else None


def tim_blender():
    cands = [os.environ.get("BLENDER"), shutil.which("blender"),
             *sorted(glob.glob("D:/tools/blender-*/blender.exe"), reverse=True),
             *sorted(glob.glob("C:/Program Files/Blender Foundation/Blender*/blender.exe"), reverse=True)]
    return next((c for c in cands if c and os.path.isfile(c)), None)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--studio", default="D:/aitrends-3d-studio-vn")
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args()
    st = mo_rong(a.studio)
    rows = []  # (muc, ten, ok, chi_tiet, lenh_cai, dung_luong)

    def them(muc, ten, ok, chi_tiet, lenh="", dl=""):
        rows.append({"muc": muc, "ten": ten, "ok": bool(ok), "chi_tiet": chi_tiet or "", "lenh_cai": lenh, "dung_luong": dl})

    v = co_lenh("git", "--version")
    them("BẮT BUỘC", "Git", v, v, "winget install --id Git.Git -e", "~300 MB")
    v = co_lenh("node", "--version")
    them("BẮT BUỘC", "Node.js ≥ 18", v, v, "winget install --id OpenJS.NodeJS.LTS -e", "~100 MB")
    v = co_lenh("ffmpeg", "-version")
    them("BẮT BUỘC", "ffmpeg + ffprobe", v and co_lenh("ffprobe", "-version"), v,
         "winget install --id Gyan.FFmpeg -e  (mở terminal mới sau khi cài)", "~200 MB")
    v = sys.version.split()[0]
    them("BẮT BUỘC", "Python ≥ 3.9", sys.version_info >= (3, 9), v, "winget install --id Python.Python.3.12 -e", "~100 MB")
    rc, out = chay(["py", "-3.11", "--version"]) if shutil.which("py") else (1, "")
    them("NÊN CÓ", "Python 3.11 (cho môi trường giọng vieneu/chatterbox)", rc == 0, out,
         "winget install --id Python.Python.3.11 -e", "~100 MB")

    has_studio = os.path.isfile(os.path.join(st, "render.mjs"))
    them("BẮT BUỘC", "Studio đã khôi phục", has_studio, st, "chạy khoi_phuc.py trước", "")
    nm = os.path.isdir(os.path.join(st, "node_modules", "three"))
    them("BẮT BUỘC", "Gói Node của studio (node_modules)", nm, "", f'cd "{st}" ; npm install', "~50 MB")
    pw = glob.glob(os.path.join(os.environ.get("LOCALAPPDATA", ""), "ms-playwright", "chromium-*")) or \
        glob.glob(mo_rong("~/.cache/ms-playwright/chromium-*"))
    them("BẮT BUỘC", "Chromium cho Playwright (vẽ khung hình)", pw, os.path.basename(pw[0]) if pw else "",
         f'cd "{st}" ; npx playwright install chromium', "~200 MB")
    try:
        import numpy, scipy  # noqa: F401
        np_ok = True
    except Exception:
        np_ok = False
    them("BẮT BUỘC", "numpy + scipy (nhạc, tiếng động)", np_ok, "", "python -m pip install numpy scipy soundfile", "~80 MB")

    bl = tim_blender()
    them("NÊN CÓ", "Blender 5.3 (dựng bối cảnh/đạo cụ mới)", bl, bl,
         "Tải bản portable zip 5.3.0 từ blender.org, giải nén vào D:/tools/blender-5.3.0-windows-x64/  "
         "(hoặc: winget install --id BlenderFoundation.Blender -e)", "~400 MB")
    try:
        import cv2  # noqa: F401
        cv_ok = True
    except Exception:
        cv_ok = False
    them("NÊN CÓ", "opencv-python (blender/build_set.py)", cv_ok, "", "python -m pip install opencv-python", "~90 MB")

    def venv(name):
        return os.path.isfile(os.path.join(st, ".venvs", name, "Scripts", "python.exe")) or \
            os.path.isfile(os.path.join(st, ".venvs", name, "bin", "python"))

    them("NÊN CÓ", "Môi trường VieNeu (giọng Việt, faster-whisper để lấy mốc thời gian)", venv("vieneu"), "",
         f'cd "{st}" ; py -3.11 -m venv .venvs\\vieneu ; .venvs\\vieneu\\Scripts\\python -m pip install vieneu faster-whisper scipy num2words soundfile',
         "~1.5 GB (gồm model tải lần đầu)")
    them("TÙY CHỌN", "Môi trường Chatterbox (giọng tiếng Anh, cần GPU)", venv("chatterbox"), "",
         f'cd "{st}" ; py -3.11 -m venv .venvs\\chatterbox ; .venvs\\chatterbox\\Scripts\\python -m pip install torch==2.6.0 --index-url https://download.pytorch.org/whl/cu124 ; '
         ".venvs\\chatterbox\\Scripts\\python -m pip install chatterbox-tts==0.1.7 faster-whisper librosa soundfile pyloudnorm",
         "~6 GB")
    v = co_lenh("nvidia-smi", "--query-gpu=name,memory.total", "--format=csv,noheader")
    them("TÙY CHỌN", "GPU NVIDIA (render nhanh)", v, v, "Cài driver NVIDIA mới nhất từ nvidia.com", "")

    ip = mo_rong("~/.claude/plugins/installed_plugins.json")
    try:
        with open(ip, encoding="utf-8") as f:
            cai = json.load(f).get("plugins", {})
    except Exception:
        cai = {}
    for p in ("aitrends-3d-studio@ai-youtube", "aitrends-script@ai-youtube"):
        them("BẮT BUỘC", f"Plugin {p.split('@')[0]}", p in cai, (cai.get(p) or [{}])[0].get("version", ""),
             f"/plugin install {p}  (nguồn: /plugin marketplace add vmthuan703/AI_youtube)", "")

    thieu = [r for r in rows if not r["ok"]]
    if a.json:
        print(json.dumps(rows, ensure_ascii=False, indent=2))
    else:
        for r in rows:
            print(f"  {'OK   ' if r['ok'] else 'THIẾU'} [{r['muc']}] {r['ten']}" + (f" — {r['chi_tiet']}" if r["chi_tiet"] and r["ok"] else ""))
        if thieu:
            print("\nĐỀ XUẤT CÀI (chờ người dùng đồng ý từng mục):")
            for i, r in enumerate(thieu, 1):
                print(f"  {i}. [{r['muc']}] {r['ten']} {('(' + r['dung_luong'] + ')') if r['dung_luong'] else ''}\n     {r['lenh_cai']}")
    bb = [r["ten"] for r in thieu if r["muc"] == "BẮT BUỘC"]
    print(f"RESULT {'ok' if not thieu else 'thieu ' + str(len(thieu))}" + (f" (bắt buộc: {', '.join(bb)})" if bb else ""))
    return 0


if __name__ == "__main__":
    sys.exit(main())
