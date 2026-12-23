# 4.8.0 Bảng năng lực cho người viết kịch bản (`tools/nang_luc.py`)
Phía dựng gửi cho phía viết, theo `kich-ban/quy-tac/HOP_DONG_HINH.md` (hợp đồng hình).

- `python tools/nang_luc.py --root <studio> --out D:/AI_youtube/kich-ban` sinh `NANG_LUC_3D.md` (catalog, người có sẵn, loại lỗi hay gặp, chi tiết nhỏ và dấu hiệu lớn thay thế) và `SO_GHI_LOI_HINH.md` (từ `channel/lessons.json`). Chạy lại sau mỗi video. 7.3.1: thư mục `--out` được nhớ trong `channel/nang_luc_out.json`, `sync_kit.py` tự sinh lại bảng sau mỗi lần đồng bộ. Mục 2b "Chỗ sợ dựng được" lấy từ `CHO_SO`: dựng được cách mới và người dùng duyệt thì đổi `False` thành `True`.
- `python tools/nang_luc.py --root <studio> --hoi "xâu đồng xu" "ôm mẹ" [--json]`: trạng thái từng thứ lời nhắc tới. `from nang_luc import Capability` để công cụ khác (soat_dung_duoc của plugin kịch bản) gọi.
- 🟢 có trong catalog/người có sẵn và chưa ghi lỗi lặp; 🟡 chi tiết nhỏ, loại hành động hỏng ở ≥ 2 video, hoặc đã dựng riêng chưa vào plugin; 🔴 chưa khớp tên nào (có thể có dưới tên khác: đọc dòng "trùng chữ với" rồi xem ảnh).
- Chỉ so chữ với catalog, không chứng minh hình đẹp. Danh sách chi tiết nhỏ (`MICRO`) giữ khớp `RISK["micro"]` trong `plan_shots.py`.
