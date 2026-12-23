---
name: viet-kich-ban
description: "Trợ lý viết kịch bản cho kênh What If tiếng Việt (series hiện tại: truyện ma, truyền thuyết Việt, gia đình và tuổi thơ). Dùng khi người dùng nói \"Chốt chủ đề: …\", \"viết kịch bản\", \"đổi series\", \"soát dấu hiệu AI\", \"so trùng kịch bản cũ\", \"soát hình\", \"làm sạch kịch bản\", \"chuẩn bị thu giọng\", \"sinh kế hoạch cảnh\", \"cập nhật vân tay\", \"ghi kỷ niệm\", \"ba cốt\", \"phiếu cốt\", \"soát khung\", \"soát giật\", \"đọc lạnh\", hoặc muốn đổi quy tắc viết. Số liệu và kiểm gói, phỏng vấn, nghiên cứu, tiêu đề, hướng kể, viết, soát (quy tắc tránh dấu hiệu AI, hình đọc được, chống lặp), 3 Short, cổng trước thu giọng, kế hoạch cảnh cho plugin 3D."
metadata:
  version: "0.5.0"
  author: aiTrends
---

# Trợ lý viết kịch bản (bộ định tuyến)

Phần cố định (quy trình, công cụ) nằm trong skill này. Phần hay đổi (series, quy tắc, vân tay) nằm trong thư mục làm việc `kich-ban/` ở gốc repo AI_youtube (mặc định `D:/AI_youtube/kich-ban/`), để người dùng sửa thẳng mà không cần cài lại plugin.

## Bắt đầu mỗi lần
1. Tìm `kich-ban/CAU_HINH.md` (mặc định `D:/AI_youtube/kich-ban/`). Không có thì chép `defaults/kich-ban/` của skill này sang gốc repo và báo người dùng.
2. Đọc `CAU_HINH.md`, rồi hồ sơ series và các file quy tắc nó trỏ tới. Chỉ đọc `quy-tac/QUY_TAC_TRANH_DAU_HIEU_AI.md` (bản đầy đủ) khi soát. Khi viết, đọc thêm `NANG_LUC_3D.md` và `SO_GHI_LOI_HINH.md` nếu có (hợp đồng hình, `quy-tac/HOP_DONG_HINH.md`).
3. Làm theo lệnh bên dưới. Lời với người dùng: theo mục xưng hô trong `CAU_HINH.md`.

## Lệnh
| Người dùng nói | Làm |
|---|---|
| "Chốt chủ đề: …" / "viết kịch bản" | `references/quy-trinh.md`, từ bước 0 (kiểm gói). Có `research/<chu-de>/PHONG_VAN.md` thì làm tiếp từ bước ghi ở đầu file |
| "ghi kỷ niệm: …" / kể một chuyện cũ | Ghi nguyên cách nói vào `kich-ban/kho/ky-niem.md`, hỏi tối đa một câu nếu thiếu chi tiết |
| "ba cốt" / "phiếu cốt" | Bước 5 của quy trình: 3 cốt khác hẳn nhau, chọn một, điền `mau/PHIEU_COT.md`, chạy `kich-ban/cong-cu/soat_khung.py --cot` |
| "soát khung <file>" | `python kich-ban/cong-cu/soat_khung.py <file>` |
| "soát giật <file>" / "soát chỗ sợ" | `python kich-ban/cong-cu/soat_giat.py <file>` (`quy-tac/4-hinh.md` phần D) |
| "đọc lạnh <file>" | `python tools/chia_phan.py <file>`, rồi giao agent `aitrends-script:nguoi-doc-lanh`, lời giao việc chỉ có 4 đường dẫn phần |
| "đổi series …" / "series mới" | Hỏi ngắn: hướng, khán giả, kho đề tài, điều cấm, hình. Viết `kich-ban/series/<ten>.md` theo mẫu series đang có, đổi dòng "Series đang dùng" trong `CAU_HINH.md`, ghi `LICH_SU.md` |
| "đổi quy tắc …" | Tóm tắt thay đổi, chờ đồng ý, sửa file trong `kich-ban/quy-tac/`, ghi `LICH_SU.md` |
| "soát AI <file>" | `python tools/soat_ai.py <file>` (vòng A, B), rồi tự soát vòng C và 4 cổng cụ thể hoá |
| "soát hình <file>" | `python tools/soat_hinh.py <file> --cau-hinh <CAU_HINH.md>`, rồi tự soát cổng "một câu = một khoảnh khắc" (`quy-tac/4-hinh.md`) |
| "soát dựng được <file>" | `python tools/soat_dung_duoc.py <file> --cau-hinh <CAU_HINH.md> --out research/<chu-de>/PHIEU_DUNG_DUOC_TAP<n>.md` (cần plugin 3D từ 4.8.0). Đọc phiếu, điền đề xuất cho cảnh 🔴, chờ người dùng chọn |
| "cập nhật năng lực 3D" | chạy `nang_luc.py` của plugin 3D với `--root D:/aitrends-3d-studio-vn --out kich-ban` (sinh `NANG_LUC_3D.md`, `SO_GHI_LOI_HINH.md`) |
| "làm sạch <file>" / "chuẩn bị thu giọng" | `python tools/lam_sach.py <file> --out-dir research/<chu-de>/thu-giong --cast D:/aitrends-3d-studio-vn/channel/cast.js D:/aitrends-3d-studio-vn/projects/<slug>/scenes`; nhắc 4 việc chỉ người dùng làm được (quy trình, "Phần chỉ người dùng làm được") nếu chưa xong |
| "so trùng <file>" | `python tools/so_trung.py <file> --cau-hinh <CAU_HINH.md>` |
| "sinh kế hoạch cảnh" | `python tools/ke_hoach_canh.py --script <file> [--words <words.json>]`, rồi điền các cột theo `quy-tac/4-hinh.md` phần C |
| "cập nhật vân tay" | Thêm một dòng tập vừa khoá vào `kich-ban/van-tay-cac-tap.md`, sửa mục "Đã dùng nhiều" |

Công cụ chạy bằng `python -X utf8` từ thư mục skill (đường dẫn tuyệt đối khi gọi từ nơi khác). Không có Python thì soát bằng tay theo quy tắc.

## Luôn giữ
- Mỗi bước xong thì dừng, chờ người dùng đồng ý; không tự viết thay phần người dùng muốn tự viết.
- Chốt cốt trước khi viết lời. `kho/ky-niem.md` và `kho/giong-teo.md` là riêng tư: không đưa vào plugin, không gửi ra ngoài.
- Không bịa kỷ niệm của người dùng; chi tiết hư cấu đánh dấu.
- Không hứa chắc YouTube sẽ không đánh giá lặp lại.
- Muốn đổi chính skill này (quy trình, công cụ): đề xuất, làm trên nhánh của repo AI_youtube, nâng version, cài lại.
