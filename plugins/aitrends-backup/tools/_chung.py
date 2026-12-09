"""Phần dùng chung cho sao_luu.py / khoi_phuc.py / kiem_tra.py. Chỉ dùng thư viện chuẩn của Python."""
import fnmatch
import hashlib
import json
import os
import sys

TOOLS = os.path.dirname(os.path.abspath(__file__))

for s in (sys.stdout, sys.stderr):
    try:
        s.reconfigure(encoding="utf-8")
    except Exception:
        pass


def doc_danh_sach(path=None):
    with open(path or os.path.join(TOOLS, "danh_sach.json"), encoding="utf-8") as f:
        return json.load(f)


def mo_rong(p):
    return os.path.normpath(os.path.expanduser(p))


def doi_o(p, o_moi):
    """Đổi ổ D: sang ổ khác (khi máy mới không có ổ D:)."""
    if o_moi and len(p) > 1 and p[1] == ":" and p[0].upper() == "D":
        return o_moi.rstrip(":").upper() + p[1:]
    return p


def _khop(rel, mau):
    # '**' khớp mọi thư mục con; fnmatch đã cho '*' khớp cả '/'
    if fnmatch.fnmatch(rel, mau):
        return True
    if mau.startswith("**/") and fnmatch.fnmatch(rel, mau[3:]):
        return True
    return False


def liet_ke(goc, gom, bo):
    """Trả về danh sách đường dẫn tương đối (dấu /) trong goc khớp gom và không khớp bo."""
    ra = []
    if not os.path.isdir(goc):
        return ra
    # Chỉ đi vào những thư mục cấp 1 mà mẫu 'gom' nhắc tới, để không quét projects/ 17 GB
    dau = set()
    toan_bo = False
    for m in gom:
        dau_tien = m.split("/")[0]
        if any(c in dau_tien for c in "*?["):
            toan_bo = True
        dau.add(dau_tien)
    for ten in sorted(os.listdir(goc)):
        if not toan_bo and ten not in dau:
            continue
        full = os.path.join(goc, ten)
        if os.path.isfile(full):
            cac = [ten]
        else:
            cac = []
            for r, ds, fs in os.walk(full):
                ds[:] = [d for d in ds if d not in ("node_modules", ".venvs", "__pycache__", ".git")]
                for f in fs:
                    cac.append(os.path.relpath(os.path.join(r, f), goc).replace("\\", "/"))
        for rel in cac:
            if any(_khop(rel, m) for m in gom) and not any(_khop(rel, m) for m in bo):
                ra.append(rel)
    return sorted(ra)


def bam(path):
    h = hashlib.sha1()
    with open(path, "rb") as f:
        for k in iter(lambda: f.read(1 << 20), b""):
            h.update(k)
    return h.hexdigest()


def giong_nhau(a, b):
    if not os.path.isfile(b):
        return False
    if os.path.getsize(a) != os.path.getsize(b):
        return False
    return bam(a) == bam(b)


def mb(n):
    return f"{n / 1048576:.1f} MB"
