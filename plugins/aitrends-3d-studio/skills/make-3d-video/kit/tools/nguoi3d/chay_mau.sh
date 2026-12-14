#!/bin/bash
# Mốc động tác → đường cong Blender (vận tốc liền mạch, đầu và tay trễ nhịp) → tools/nguoi3d/ra/cong_<tên>.json, ~5 giây.
# bash tools/nguoi3d/chay_mau.sh [tệp .js có DIEN, mặc định tap_mau.js] [tên ra, mặc định tapmau]
# Sửa engine/nguoi3d/mau.js xong PHẢI chạy lại bước này, không thì trang xem vẫn dùng đường cong cũ.
cd "$(dirname "$0")" && mkdir -p ra || exit 1
B="$BLENDER"; [ -z "$B" ] && B=$(command -v blender); [ -z "$B" ] && B=$(ls -d /d/tools/blender-*/blender.exe "/c/Program Files/Blender Foundation"/*/blender.exe 2>/dev/null | sort -r | head -1)
[ -x "$B" ] || { echo "RESULT fail không thấy Blender: đặt BLENDER=<đường dẫn blender.exe>"; exit 1; }
node bl/a_moc_mau.mjs "${1:-tap_mau.js}" "${2:-tapmau}" && "$B" -b --factory-startup -P bl/a_cong_mau.py -- "${2:-tapmau}" 2>&1 | grep -E "XONG|Error|line"
