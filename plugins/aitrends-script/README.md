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
| `soat_dung_duoc.py <file> --cau-hinh <CAU_HINH.md> [--out phiếu.md]` | phiếu "dựng được không" (0.3.0): từng cảnh chìa khoá 🟢🟡🔴 theo bảng năng lực plugin 3D; chặn thiếu `[Ý]`, thiếu `[B]` |
| `lam_sach.py <file> [--out-dir …] [--cast net25d.js]` | cổng trước thu giọng: `KICH_BAN_SACH.md`, `NGUOI_NOI.txt`, `TU_DE_NHAM.txt`; so tên người nói với bảng vai (tự thử: `thu_lam_sach.py`) |
| `ke_hoach_canh.py --script <file> [--words words.json] [--tpm 150]` | khung `KE_HOACH_CANH.md`: một cảnh mỗi câu, mỗi khoảng lặng một cảnh không lời, mốc theo tốc độ giọng hoặc giọng thật; chép nhãn hình vào cột Nền, Hình |

## Lịch sử
- 0.5.5 (2026-12-25): luật kinh dị và tránh lặp (`1-phong-cach.md` phần F): nguồn sợ đổi loại mỗi tập, nhân vật chính gặp nguy ít nhất hai lần rồi tự thoát, ba kiểu hậu quả, kết mở nhỏ, số phận người im lặng; mạch nối bằng nguyên nhân (`2-cot-truyen.md`); lời bình dân, dễ đọc (`3-loi-van.md`, `TU_KHO_DOC.md`, cổng `soat_doc_tron.py`). `soat_khung.py --tranh` xem tập trước đã dùng gì trước khi nghĩ cốt; phiếu cốt thêm bốn bảng. Bỏ agent `nguoi-doc-lanh` và `chia_phan.py`: người dùng duyệt danh sách chỗ sợ và cái kết trước khi viết. Thư mục `kich-ban/` đã có sẵn không tự đổi khi nâng bản.
- 0.5.4 (2026-12-25): bỏ giới hạn 5 vai một tập; `soat_hinh.py` chỉ chặn số vai khi hồ sơ series ghi "Tối đa N vai".
- 0.5.3 (2026-12-24): nhãn `[VỌNG: ai]` cho lời vọng trong đầu (plugin 3D 7.4.0 tự làm giọng xa); nhắc khi người kể đọc hộ lời nhân vật; độ dài tính 159 tiếng/phút.
- 0.5.2 (2026-12-24): `lam_sach.py` so tên người nói với bảng `VAI` của `net25d.js`. Trước đó `--cast` trỏ tới `channel/cast.js` đã gỡ, cổng vẫn báo ok mà không kiểm gì; nay thiếu file là lỗi, tên không trùng mã vai phải khai `# VAI …` trong `NGUOI_NOI.txt`. Phép thử `tools/thu_lam_sach.py`. Bỏ dòng nhắc `MUC_SAU_VIET_SCRIPT.md` (file không còn).
- 0.5.1 (2026-12-23): `[GIẬT: giọng]`, cú giật là một câu nói giữa im lặng (`scare=giong` của plugin 3D 7.3.1); `soat_dung_duoc.py` báo khi `NANG_LUC_3D.md` đã cũ; quy tắc đồng bộ hai plugin trong `HOP_DONG_HINH.md`.
- 0.5.0 (2026-12-23): cú giật và khoảng lặng (`4-hinh.md` phần D): nhãn `[GIEO]`, `[HỤT]`, `[GIẬT]`; cổng `cong-cu/soat_giat.py`; `ke_hoach_canh.py` cho mỗi `> LẶNG` một cảnh không lời và chuyển nhãn sang `scare= so= den= lap=` của plugin 3D 7.3.0; `soat_hinh`, `soat_dung_duoc`, `lam_sach`, `soat_de_dung` hiểu nhãn mới; phép thử `tools/thu_cho_so.py`.
- 0.4.0 (2026-12-23): phong cách "Lời dặn thiếu một vế"; kho kỷ niệm, kho điều kiêng, sổ giọng; phiếu cốt trước khi viết lời; ba phép thử; viết cú lộ và kết trước; bản đồ cảm xúc; agent `nguoi-doc-lanh`; `soat_khung.py`; gộp 12 file luật còn 5; các công cụ `soat_de_dung`, `soat_cuon_hut`, `soat_giong` nay có trong bản mặc định (`defaults/kich-ban/cong-cu/`); nhãn `[KHUNG: …]`; tốc độ mặc định 150 tiếng/phút. File `kho/ky-niem.md` và `kho/giong-teo.md` trong plugin là mẫu trống vì nội dung thật là riêng tư.
- 0.3.0 (2026-12-12): hợp đồng hình giữa kịch bản và dựng cảnh (`quy-tac/HOP_DONG_HINH.md`): nhãn `[Ý]`, `[B]`, `[GIỮ]`, `[CẢNH KHÓ]`; `soat_hinh.py` kiểm `[Ý]` (cờ `--khong-hop-dong` cho kịch bản cũ); `soat_dung_duoc.py` sinh phiếu trả lời từ `NANG_LUC_3D.md` của plugin 3D 4.8.0; `ke_hoach_canh.py` chép nhãn mới; dòng "Bối cảnh dựng sẵn" trong hồ sơ series.
- 0.2.0 (2026-12-11): rút từ lỗi Mẹ dọa tập 2. Quy tắc `hinh-doc-duoc.md` (dấu hiệu xương sống, NHỊP, một câu = một khoảnh khắc, giới hạn vai/không gian, phân biệt vai); bước 0 số liệu và kiểm gói; phần chỉ người dùng làm trước khi thu; storyboard tĩnh; cổng trước thu giọng; ghi chú sửa; hai điểm dừng duyệt khi dựng; công cụ `soat_hinh.py`, `lam_sach.py`; mẫu mặc định thêm `giong-nhan-vat.md`, `do-dai-va-doc-ban.md`.
- 0.1.0 (2026-12-06): tách từ `prompts/TRO_LY_KICH_BAN.md`; thêm series truyện ma Việt, khung Lạnh ruột Tèo, thương xoay vòng, quy tắc tránh dấu hiệu AI, 3 Short, kế hoạch cảnh, vân tay, 3 công cụ.
