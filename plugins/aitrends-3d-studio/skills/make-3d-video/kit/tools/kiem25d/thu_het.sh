#!/bin/bash
# Chứng minh công cụ còn bắt được lỗi: gài lại từng lỗi trong projects/<dự án>/story/kiem_thu.js, mỗi lỗi PHẢI ra dòng ĐỎ đúng loại.
# Chạy trong thư mục kit: bash tools/kiem25d/thu_het.sh projects/<dự án>   (khi gài lỗi, boQua của dự án bị tắt)
P=${1:?cần projects/<dự án>}; D=$(dirname "$0"); F=$P/story/kiem_thu.js; [ -f "$F" ] || { echo "RESULT fail thiếu $F (chép từ tools/kiem25d/kiem_thu.mau.js)"; exit 1; }
hong=0; n=0
while read -r ten loai; do n=$((n+1)); out=$(PYTHONUTF8=1 node "$D/kiem.mjs" "$P" --thu "$ten" 2>&1)
  if echo "$out" | grep -q "ĐỎ .*$loai"; then echo "BẮT ĐƯỢC  $ten ($loai)"; else echo "SÓT       $ten ($loai)"; echo "$out" | tail -4 | sed 's/^/    /'; hong=1; fi
done < <(grep -oE "^(  [A-Za-z0-9_]+:|THU\.[A-Za-z0-9_]+ =) \{ canh: '[^']+', loai: '[^']+'" "$F" | sed -E "s/^(  |THU\.)([A-Za-z0-9_]+)(:| =) .*loai: '([^']+)'/\2 \4/")
[ $n -eq 0 ] && { echo "RESULT fail $F không có lỗi gài nào (dạng  ten: { canh: 'k1', loai: '...' })"; exit 1; }
echo "RESULT $([ $hong = 0 ] && echo ok || echo fail) thu_het: $n lỗi gài"; exit $hong
