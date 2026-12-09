"""Sao lưu dữ liệu cần thiết của 2 plugin (aitrends-3d-studio, aitrends-script) vào một bản clone git rồi đẩy lên GitHub.

  python sao_luu.py --kho D:/aitrends-backup            # chép + ghi MANIFEST, chưa commit
  python sao_luu.py --kho D:/aitrends-backup --day      # chép + commit + push
  python sao_luu.py --kho ... --thu                     # chỉ in ra sẽ chép gì

Chỉ chép những gì có trong danh_sach.json. File trong kho không còn trong danh sách thì bị xóa khỏi kho
(git vẫn giữ lịch sử). Dòng cuối: RESULT ok|fail ...
"""
import argparse
import datetime
import glob
import json
import os
import shutil
import subprocess
import sys

from _chung import TOOLS, doc_danh_sach, giong_nhau, liet_ke, mb, mo_rong

PLUGIN_ROOT = os.path.dirname(TOOLS)


def chay(cmd, cwd=None):
    try:
        r = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=600)
        return r.returncode, (r.stdout + r.stderr).strip()
    except Exception as e:  # công cụ không có
        return 1, str(e)


def phien_ban_cong_cu():
    ra = {}
    for ten, cmd in [("node", ["node", "--version"]), ("python", [sys.executable, "--version"]),
                     ("ffmpeg", ["ffmpeg", "-version"]), ("git", ["git", "--version"])]:
        rc, out = chay(cmd)
        ra[ten] = out.splitlines()[0] if rc == 0 and out else None
    bl = sorted(glob.glob("D:/tools/blender-*/blender.exe"), reverse=True)
    ra["blender"] = os.path.basename(os.path.dirname(bl[0])) if bl else None
    return ra


def plugin_da_cai():
    p = mo_rong("~/.claude/plugins/installed_plugins.json")
    try:
        with open(p, encoding="utf-8") as f:
            d = json.load(f)
    except Exception:
        return {}
    return {k: {"version": v[0].get("version"), "commit": v[0].get("gitCommitSha")}
            for k, v in d.get("plugins", {}).items() if v}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--kho", default="D:/aitrends-backup", help="bản clone git của repo backup")
    ap.add_argument("--day", action="store_true", help="commit và push sau khi chép")
    ap.add_argument("--thu", action="store_true", help="chỉ liệt kê, không chép")
    ap.add_argument("--danh-sach", default=None)
    a = ap.parse_args()

    ds = doc_danh_sach(a.danh_sach)
    kho = mo_rong(a.kho)
    if not a.thu and not os.path.isdir(os.path.join(kho, ".git")):
        print(f"RESULT fail {kho} chưa phải bản clone git của repo backup (git clone <url> {a.kho})")
        return 1

    gioi_han = ds.get("gioi_han_mb_moi_file", 50) * 1048576
    bo_chung = ds.get("bo_chung", [])
    tong = {"them": 0, "doi": 0, "xoa": 0, "file": 0, "bytes": 0}
    qua_lon, thieu, nhom_ghi = [], [], []

    for n in ds["nhom"]:
        goc = mo_rong(n["goc"])
        dich = os.path.join(kho, n["dich"])
        if not os.path.isdir(goc):
            thieu.append(n["ten"] + ": " + goc)
            continue
        cac = liet_ke(goc, n["gom"], n.get("bo", []) + bo_chung)
        giu = set()
        so_file = so_byte = 0
        for rel in cac:
            src = os.path.join(goc, rel)
            sz = os.path.getsize(src)
            if sz > gioi_han:
                qua_lon.append(f"{n['ten']}/{rel} ({mb(sz)})")
                continue
            giu.add(rel)
            so_file += 1
            so_byte += sz
            dst = os.path.join(dich, rel)
            if giong_nhau(src, dst):
                continue
            tong["doi" if os.path.exists(dst) else "them"] += 1
            if not a.thu:
                os.makedirs(os.path.dirname(dst), exist_ok=True)
                shutil.copy2(src, dst)
        # xóa trong kho những file không còn trong danh sách
        if os.path.isdir(dich):
            for r, _, fs in os.walk(dich):
                for f in fs:
                    rel = os.path.relpath(os.path.join(r, f), dich).replace("\\", "/")
                    if rel not in giu:
                        tong["xoa"] += 1
                        if not a.thu:
                            os.remove(os.path.join(r, f))
        tong["file"] += so_file
        tong["bytes"] += so_byte
        nhom_ghi.append({"ten": n["ten"], "mo_ta": n.get("mo_ta", ""), "goc": n["goc"], "dich": n["dich"],
                         "so_file": so_file, "dung_luong": mb(so_byte)})
        print(f"  {n['ten']:<10} {so_file:>5} file  {mb(so_byte):>10}  {n['goc']}")

    if a.thu:
        print(f"RESULT ok (thử) {tong['file']} file, {mb(tong['bytes'])}; thêm {tong['them']}, đổi {tong['doi']}, xóa {tong['xoa']}"
              + (f"; QUÁ LỚN bỏ qua: {qua_lon}" if qua_lon else "") + (f"; THIẾU: {thieu}" if thieu else ""))
        return 0

    # dọn thư mục rỗng
    for r, ds_, fs in sorted(os.walk(kho), key=lambda x: -len(x[0])):
        if ".git" in r.split(os.sep):
            continue
        if r != kho and not ds_ and not fs:
            os.rmdir(r)

    manifest = {
        "ngay": datetime.datetime.now().isoformat(timespec="seconds"),
        "may": os.environ.get("COMPUTERNAME", ""),
        "plugin": plugin_da_cai(),
        "marketplace": "vmthuan703/AI_youtube",
        "cong_cu": phien_ban_cong_cu(),
        "nhom": nhom_ghi,
        "qua_lon_bo_qua": qua_lon,
        "thieu": thieu,
    }
    with open(os.path.join(kho, "MANIFEST.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    readme_src = os.path.join(PLUGIN_ROOT, "KHO_README.md")
    if os.path.isfile(readme_src):
        shutil.copy2(readme_src, os.path.join(kho, "README.md"))
    shutil.copy2(os.path.join(TOOLS, "danh_sach.json"), os.path.join(kho, "danh_sach.json"))
    # giữ nguyên từng byte (không đổi LF/CRLF), để verify_kit và so sánh khi khôi phục không lệch
    with open(os.path.join(kho, ".gitattributes"), "w", encoding="utf-8", newline="\n") as f:
        f.write("* -text\n")

    ket = f"{tong['file']} file, {mb(tong['bytes'])}; thêm {tong['them']}, đổi {tong['doi']}, xóa {tong['xoa']}"
    if qua_lon:
        ket += f"; QUÁ LỚN bỏ qua: {', '.join(qua_lon)}"
    if thieu:
        ket += f"; THIẾU nguồn: {', '.join(thieu)}"

    if a.day:
        chay(["git", "add", "-A"], kho)
        rc, out = chay(["git", "diff", "--cached", "--quiet"], kho)
        if rc == 0:
            print(f"RESULT ok không có gì mới để đẩy ({ket})")
            return 0
        rc, out = chay(["git", "commit", "-m", f"Sao lưu {manifest['ngay'][:16].replace('T', ' ')}: {ket}"], kho)
        if rc != 0:
            print(f"RESULT fail commit: {out[-400:]}")
            return 1
        rc, out = chay(["git", "push", "-u", "origin", "HEAD"], kho)
        if rc != 0:
            print(f"RESULT fail push: {out[-400:]}")
            return 1
        rc, sha = chay(["git", "rev-parse", "--short", "HEAD"], kho)
        print(f"RESULT ok đã đẩy {sha}: {ket}")
    else:
        print(f"RESULT ok đã chép (chưa commit): {ket}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
