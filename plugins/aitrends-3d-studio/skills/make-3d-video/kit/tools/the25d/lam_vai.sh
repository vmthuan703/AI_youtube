#!/bin/bash
# Làm một vai mới từ bản vẽ tới bộ ảnh dùng trong cảnh. Chạy trong thư mục kit:
#   bash tools/the25d/lam_vai.sh <vai trong vai.mjs> "<Tên>" '<cờ json>' [id trong kit]
#   ví dụ: bash tools/the25d/lam_vai.sh me "Mẹ" '{"bui":1,"doiChan":1,"seo":"B"}'
# Cờ: khan (khăn quàng), bui (búi tóc), gaytoc (tóc dài sau gáy), doiChan + seo (dấu chỉ ở một chân: A gần/trái hình, B xa)
set -e; D=tools/the25d; V=${1:?vai}; T=${2:?tên}; F=${3:-{\}}; I=${4:-$V}; export PYTHONUTF8=1
node $D/the.mjs "$V"; python $D/cat.py "$V"; python $D/dong_goi.py $D/ra/the_$V $D/ra/$V.json "$I" --ten "$T" --them "$F"
echo "RESULT ok vai $I: thêm '$I' vào VAI trong engine/nguoi25d/nguoi25d.js và một dòng trong tools/nang_luc.py (NGUOI25D), rồi dựng ảnh 5 góc cho người dùng duyệt"
