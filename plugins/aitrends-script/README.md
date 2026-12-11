# aitrends-script

Trợ lý viết kịch bản cho kênh What If tiếng Việt. Skill: `viet-kich-ban` (gọi bằng "Chốt chủ đề: …" hoặc `/viet-kich-ban`).

## Chia phần
- Trong plugin (ít đổi): quy trình (`skills/viet-kich-ban/references/quy-trinh.md`), công cụ (`tools/`), bản mặc định của thư mục làm việc (`defaults/kich-ban/`).
- Trong repo AI_youtube, thư mục `kich-ban/` (hay đổi, sửa thẳng): `CAU_HINH.md` (series đang dùng, đường dẫn), `series/*.md`, `quy-tac/*.md`, `van-tay-cac-tap.md`, `LICH_SU.md`.

## Công cụ (python -X utf8)
| Công cụ | Làm |
|---|---|
| `soat_ai.py <file>` | vòng A (cụm, dấu, định dạng cấm) và vòng B (bộ ba, đuôi phân tích, nhịp câu, câu đứng riêng) của quy tắc tránh dấu hiệu AI |
| `so_trung.py <file> --cau-hinh <CAU_HINH.md>` | chuỗi 8 chữ trùng nguyên văn với kịch bản cũ (bỏ qua bản khác của cùng tập) |
| `soat_hinh.py <file> --cau-hinh <CAU_HINH.md>` | hình đọc được: dấu hiệu lớn, đoạn cảm giác thiếu NHỊP, số vai/không gian, kiểu chuyển, đặc điểm vai, tỉ lệ thoại thuần |
| `lam_sach.py <file> [--out-dir …] [--cast cast.js]` | cổng trước thu giọng: `KICH_BAN_SACH.md`, `NGUOI_NOI.txt`, `TU_DE_NHAM.txt` |
| `ke_hoach_canh.py --script <file> [--words words.json] [--tpm 165]` | khung `KE_HOACH_CANH.md`: một cảnh mỗi câu, mốc theo tốc độ giọng hoặc giọng thật; chép nhãn hình vào cột Nền, Hình |

## Lịch sử
- 0.2.0 (2026-12-11): rút từ lỗi Mẹ dọa tập 2. Quy tắc `hinh-doc-duoc.md` (dấu hiệu xương sống, NHỊP, một câu = một khoảnh khắc, giới hạn vai/không gian, phân biệt vai); bước 0 số liệu và kiểm gói; phần chỉ người dùng làm trước khi thu; storyboard tĩnh; cổng trước thu giọng; ghi chú sửa; hai điểm dừng duyệt khi dựng; công cụ `soat_hinh.py`, `lam_sach.py`; mẫu mặc định thêm `giong-nhan-vat.md`, `do-dai-va-doc-ban.md`.
- 0.1.0 (2026-12-06): tách từ `prompts/TRO_LY_KICH_BAN.md`; thêm series truyện ma Việt, khung Lạnh ruột Tèo, thương xoay vòng, quy tắc tránh dấu hiệu AI, 3 Short, kế hoạch cảnh, vân tay, 3 công cụ.
