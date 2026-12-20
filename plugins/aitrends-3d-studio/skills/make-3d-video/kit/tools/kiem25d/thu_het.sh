#!/bin/bash
# Chứng minh công cụ còn bắt được lỗi: gài lại từng lỗi trong projects/<dự án>/story/kiem_thu.js, mỗi lỗi PHẢI ra dòng ĐỎ đúng loại.
# Chạy trong thư mục kit: bash tools/kiem25d/thu_het.sh projects/<dự án>   (khi gài lỗi, boQua của dự án bị tắt; SONG=3 lỗi một lúc)
# loai: '!x' = cảnh đúng, bộ kiểm KHÔNG được báo x
P=${1:?cần projects/<dự án>}; D=$(dirname "$0"); F=$P/story/kiem_thu.js; [ -f "$F" ] || { echo "RESULT fail thiếu $F (chép từ tools/kiem25d/kiem_thu.mau.js)"; exit 1; }
K=$(mktemp -d); trap 'rm -rf "$K"' EXIT
mot() { local ten=$1 loai=$2 out; out=$(PYTHONUTF8=1 node "$D/kiem.mjs" "$P" --thu "$ten" 2>&1)
  if [ "${loai#!}" != "$loai" ]; then if echo "$out" | grep -q "${loai#!}" || ! echo "$out" | grep -q "^RESULT"; then echo "BÁO NHẦM  $ten (${loai#!})"; echo "$out" | tail -4 | sed 's/^/    /'; else echo "KHÔNG NHẦM $ten (${loai#!})"; fi
  elif echo "$out" | grep -q "ĐỎ .*$loai"; then echo "BẮT ĐƯỢC  $ten ($loai)"; else echo "SÓT       $ten ($loai)"; echo "$out" | tail -4 | sed 's/^/    /'; fi; }
n=0
while read -r ten loai; do n=$((n+1)); mot "$ten" "$loai" > "$K/$(printf %03d $n)" < /dev/null & while [ "$(jobs -rp | wc -l)" -ge "${SONG:-3}" ]; do sleep .2; done
done < <(grep -oE "^(  [A-Za-z0-9_]+:|THU\.[A-Za-z0-9_]+ =) \{ canh: '[^']+', loai: '[^']+'" "$F" | sed -E "s/^(  |THU\.)([A-Za-z0-9_]+)(:| =) .*loai: '([^']+)'/\2 \4/")
wait; [ $n -eq 0 ] && { echo "RESULT fail $F không có lỗi gài nào (dạng  ten: { canh: 'k1', loai: '...' })"; exit 1; }
cat "$K"/*; hong=0; grep -qE "^(SÓT|BÁO NHẦM)" "$K"/* && hong=1; [ "$(cat "$K"/* | grep -cE '^(SÓT|BÁO NHẦM|BẮT ĐƯỢC|KHÔNG NHẦM)')" = "$n" ] || hong=1
echo "RESULT $([ $hong = 0 ] && echo ok || echo fail) thu_het: $n lỗi gài"; exit $hong
