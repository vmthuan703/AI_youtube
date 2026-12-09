"""Khôi phục bản sao lưu (đã git clone về) vào đúng chỗ trên máy.

  python khoi_phuc.py --tu D:/aitrends-backup --thu          # xem sẽ chép gì, có đè file nào không
  python khoi_phuc.py --tu D:/aitrends-backup                # chép (không đè file khác nội dung)
  python khoi_phuc.py --tu ... --ghi-de                      # đè; bản cũ được cất vào <thư mục>/.truoc-khoi-phuc/<ngày>/
  python khoi_phuc.py --tu ... --o E                         # máy mới không có ổ D: -> đặt vào ổ E:
  python khoi_phuc.py --tu ... --vao C:/tam/thu              # thử: dựng mọi nhóm bên trong một thư mục tạm

Đọc danh_sach.json NẰM TRONG bản sao lưu (đúng với lúc sao lưu). Dòng cuối: RESULT ok|fail ...
"""
import argparse
import datetime
import json
import os
import shutil
import sys

from _chung import doc_danh_sach, doi_o, giong_nhau, mb, mo_rong


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--tu", default="D:/aitrends-backup", help="bản clone của repo backup")
    ap.add_argument("--o", default=None, help="ổ đĩa thay cho D: (ví dụ E)")
    ap.add_argument("--vao", default=None, help="dựng tất cả vào một thư mục thử thay vì chỗ thật")
    ap.add_argument("--ghi-de", action="store_true")
    ap.add_argument("--thu", action="store_true")
    a = ap.parse_args()

    tu = mo_rong(a.tu)
    p = os.path.join(tu, "danh_sach.json")
    if not os.path.isfile(p):
        print(f"RESULT fail {tu} không có danh_sach.json (chưa clone đúng repo backup?)")
        return 1
    ds = doc_danh_sach(p)
    ngay = datetime.datetime.now().strftime("%Y-%m-%d_%H%M")
    xung_dot, tong_file, tong_byte, cat_cu = [], 0, 0, 0

    for n in ds["nhom"]:
        nguon = os.path.join(tu, n["dich"])
        if not os.path.isdir(nguon):
            continue
        dich = doi_o(mo_rong(n["goc"]), a.o)
        if a.vao:
            dich = os.path.join(mo_rong(a.vao), n["ten"])
        so = 0
        for r, _, fs in os.walk(nguon):
            for f in fs:
                src = os.path.join(r, f)
                rel = os.path.relpath(src, nguon)
                dst = os.path.join(dich, rel)
                so += 1
                tong_byte += os.path.getsize(src)
                if os.path.exists(dst):
                    if giong_nhau(src, dst):
                        continue
                    if not a.ghi_de:
                        xung_dot.append(dst)
                        continue
                    if not a.thu:
                        cat = os.path.join(dich, ".truoc-khoi-phuc", ngay, rel)
                        os.makedirs(os.path.dirname(cat), exist_ok=True)
                        shutil.copy2(dst, cat)
                        cat_cu += 1
                if not a.thu:
                    os.makedirs(os.path.dirname(dst), exist_ok=True)
                    shutil.copy2(src, dst)
        tong_file += so
        print(f"  {n['ten']:<10} {so:>5} file -> {dich}")

    if xung_dot:
        print(f"  {len(xung_dot)} file đã có trên máy và KHÁC bản sao lưu (không đè):")
        for x in xung_dot[:15]:
            print("   ", x)
        if len(xung_dot) > 15:
            print(f"    ... và {len(xung_dot) - 15} file nữa")
    che_do = "thử" if a.thu else "xong"
    ghi = f"{tong_file} file, {mb(tong_byte)}"
    if cat_cu:
        ghi += f"; {cat_cu} bản cũ cất trong .truoc-khoi-phuc/{ngay}"
    if xung_dot:
        print(f"RESULT fail ({che_do}) {ghi}; {len(xung_dot)} file khác nội dung chưa đè — hỏi người dùng rồi chạy lại với --ghi-de")
        return 2
    print(f"RESULT ok ({che_do}) {ghi}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
