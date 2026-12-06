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
| `ke_hoach_canh.py --script <file> [--words words.json]` | khung `KE_HOACH_CANH.md`: một cảnh mỗi câu, mốc theo 210 tiếng/phút hoặc theo giọng thật |

## Lịch sử
- 0.1.0 (2026-12-06): tách từ `prompts/TRO_LY_KICH_BAN.md`; thêm series truyện ma Việt, khung Lạnh ruột Tèo, thương xoay vòng, quy tắc tránh dấu hiệu AI, 3 Short, kế hoạch cảnh, vân tay, 3 công cụ.
