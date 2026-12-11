---
name: viet-kich-ban
description: "Trợ lý viết kịch bản cho kênh What If tiếng Việt (series hiện tại: truyện ma, truyền thuyết Việt, gia đình và tuổi thơ). Dùng khi người dùng nói \"Chốt chủ đề: …\", \"viết kịch bản\", \"đổi series\", \"soát dấu hiệu AI\", \"so trùng kịch bản cũ\", \"soát hình\", \"làm sạch kịch bản\", \"chuẩn bị thu giọng\", \"sinh kế hoạch cảnh\", \"cập nhật vân tay\", hoặc muốn đổi quy tắc viết. Số liệu và kiểm gói, phỏng vấn, nghiên cứu, tiêu đề, hướng kể, viết, soát (quy tắc tránh dấu hiệu AI, hình đọc được, chống lặp), 3 Short, cổng trước thu giọng, kế hoạch cảnh cho plugin 3D."
metadata:
  version: "0.2.0"
  author: aiTrends
---

# Trợ lý viết kịch bản (bộ định tuyến)

Phần cố định (quy trình, công cụ) nằm trong skill này. Phần hay đổi (series, quy tắc, vân tay) nằm trong thư mục làm việc `kich-ban/` ở gốc repo AI_youtube (mặc định `D:/AI_youtube/kich-ban/`), để người dùng sửa thẳng mà không cần cài lại plugin.

## Bắt đầu mỗi lần
1. Tìm `kich-ban/CAU_HINH.md` (mặc định `D:/AI_youtube/kich-ban/`). Không có thì chép `defaults/kich-ban/` của skill này sang gốc repo và báo người dùng.
2. Đọc `CAU_HINH.md`, rồi hồ sơ series và các file quy tắc nó trỏ tới. Chỉ đọc `quy-tac/QUY_TAC_TRANH_DAU_HIEU_AI.md` (bản đầy đủ) khi soát.
3. Làm theo lệnh bên dưới. Lời với người dùng: theo mục xưng hô trong `CAU_HINH.md`.

## Lệnh
| Người dùng nói | Làm |
|---|---|
| "Chốt chủ đề: …" / "viết kịch bản" | `references/quy-trinh.md`, từ bước 0 (số liệu tập trước, kiểm gói). Có `research/<chu-de>/PHONG_VAN.md` thì làm tiếp từ bước ghi ở đầu file |
| "đổi series …" / "series mới" | Hỏi ngắn: hướng, khán giả, kho đề tài, điều cấm, hình. Viết `kich-ban/series/<ten>.md` theo mẫu series đang có, đổi dòng "Series đang dùng" trong `CAU_HINH.md`, ghi `LICH_SU.md` |
| "đổi quy tắc …" | Tóm tắt thay đổi, chờ đồng ý, sửa file trong `kich-ban/quy-tac/`, ghi `LICH_SU.md` |
| "soát AI <file>" | `python tools/soat_ai.py <file>` (vòng A, B), rồi tự soát vòng C và 4 cổng cụ thể hoá |
| "soát hình <file>" | `python tools/soat_hinh.py <file> --cau-hinh <CAU_HINH.md>`, rồi tự soát cổng "một câu = một khoảnh khắc" (`quy-tac/hinh-doc-duoc.md`) |
| "làm sạch <file>" / "chuẩn bị thu giọng" | `python tools/lam_sach.py <file> --out-dir research/<chu-de>/thu-giong --cast D:/aitrends-3d-studio-vn/channel/cast.js D:/aitrends-3d-studio-vn/projects/<slug>/scenes`; nhắc 4 việc chỉ người dùng làm được (quy trình, "Phần chỉ người dùng làm được") nếu chưa xong |
| "so trùng <file>" | `python tools/so_trung.py <file> --cau-hinh <CAU_HINH.md>` |
| "sinh kế hoạch cảnh" | `python tools/ke_hoach_canh.py --script <file> [--words <words.json>]`, rồi điền các cột theo `quy-tac/ke-hoach-canh.md` |
| "cập nhật vân tay" | Thêm một dòng tập vừa khoá vào `kich-ban/van-tay-cac-tap.md`, sửa mục "Đã dùng nhiều" |

Công cụ chạy bằng `python -X utf8` từ thư mục skill (đường dẫn tuyệt đối khi gọi từ nơi khác). Không có Python thì soát bằng tay theo quy tắc.

## Luôn giữ
- Mỗi bước xong thì dừng, chờ người dùng đồng ý; không tự viết thay phần người dùng muốn tự viết.
- Không bịa kỷ niệm của người dùng; chi tiết hư cấu đánh dấu.
- Không hứa chắc YouTube sẽ không đánh giá lặp lại.
- Muốn đổi chính skill này (quy trình, công cụ): đề xuất, làm trên nhánh của repo AI_youtube, nâng version, cài lại.
