# Cấu hình trợ lý kịch bản

Skill `aitrends-script:viet-kich-ban` đọc file này đầu tiên. Sửa ở đây là đổi cách skill làm việc, không cần cài lại plugin.

- Series đang dùng: `series/truyen-ma-viet.md`
- Quy tắc luôn áp: `quy-tac/1-phong-cach.md`, `quy-tac/2-cot-truyen.md`, `quy-tac/3-loi-van.md`, `quy-tac/4-hinh.md`, `quy-tac/5-giong.md`. Vênh nhau thì theo bảng E của `1-phong-cach.md`.
- Đọc khi cần: `quy-tac/QUY_TAC_TRANH_DAU_HIEU_AI.md` (khi soát AI), `quy-tac/HOP_DONG_HINH.md` (khi gắn nhãn hình).
- Kho: `kho/ky-niem.md`, `kho/dieu-kieng.md`, `kho/giong-teo.md` (đọc trước khi dựng cốt và viết lời). **`ky-niem` và `giong-teo` là riêng tư: không đưa vào plugin, không gửi ra ngoài.**
- Mẫu phiếu cốt: `mau/PHIEU_COT.md`, lưu thành `research/<chu-de>/PHIEU_COT.md`.
- Số liệu kênh: **chưa có**. Không hỏi số liệu và không rút luật từ số liệu cho tới khi người dùng nói có. Vẫn kiểm gói (tiêu đề, ảnh bìa, 3 giây đầu).
- Vân tay các tập: `van-tay-cac-tap.md`
- Thư mục lưu từng chủ đề: `research/<ten-chu-de>/` (tính từ gốc repo AI_youtube)
- Kịch bản cũ để so trùng: `research/*/KICH_BAN*.md`, `D:/aitrends-3d-studio-vn/build_voice/*/script.txt`
- Bảng năng lực 3D và sổ lỗi hình (plugin 3D sinh, đừng sửa tay): `NANG_LUC_3D.md`, `SO_GHI_LOI_HINH.md`
- Kho dựng 3D để đối chiếu: `D:/aitrends-3d-studio-vn` (`engine/catalog.json`, `engine/vn_book.json`, bảng vai `engine/nguoi25d/net25d.js`)
- Ngân sách tiếng: **159 tiếng/phút** sau khi chỉnh tốc độ đọc ở mức 2 (máy tính trên giọng "Cái thước của ông", 24/12/2026; giọng thu chưa chỉnh: tập 1 đo 145, tập 4 đo 155, "Cái thước" 137, kể cả chỗ lặng); 15 phút khoảng 2.385 tiếng. Tèo chọn mức khác hoặc không chỉnh thì đo lại và sửa số này.
- Xưng hô với người dùng: xưng "mình", gọi "Tèo"; tiếng Việt có dấu.
- **Cổng viết để dựng được (bắt buộc, 14/12/2026):** trước khi gửi bản đọc cho Tèo và trước "chuẩn bị thu giọng", chạy `python kich-ban/cong-cu/soat_de_dung.py <kịch bản> --chi-tiet` (từ gốc repo AI_youtube). Chỉ đi tiếp khi `RESULT ok` (0 câu đỏ). Câu đỏ thì sửa lời theo `quy-tac/4-hinh.md` phần B mục 2, không đẩy sang khâu dựng. Chạy thêm `python kich-ban/cong-cu/soat_cuon_hut.py <kịch bản>` (nội tâm ≤ 8%, câu kể ≤ 30 tiếng, mục nào "bạn" cũng làm gì đó và mở bằng mốc thời gian/nơi chốn), cũng phải `RESULT ok`.
- **Bản gửi Tèo chỉ có lời đọc (14/12/2026):** khi gửi kịch bản cho Tèo, gửi file `<TAP>_LOI_DOC.md` chỉ gồm chữ cần đọc (bỏ sắc thái, nhãn, [B:], dòng >, dấu / //, tiêu đề, ghi chú). Bản đầy đủ có nhãn giữ trong `KICH_BAN_*.md` cho khâu dựng, không gửi trừ khi Tèo hỏi.
- **Cổng logic (bắt buộc, 20/12/2026):** trước khi gửi bản đọc, lập bảng cơ hội và sổ theo dõi theo `quy-tac/2-cot-truyen.md` phần E và F. Còn ô trống thì chưa thu giọng.
- **Cổng giọng (bắt buộc, 20/12/2026):** thu và cắt xong, trước khi gửi giọng cho Tèo và trước khi lập kế hoạch cảnh, chạy `python kich-ban/cong-cu/soat_giong.py <thư mục build_voice/...>`, chỉ đi tiếp khi `RESULT ok`. Luật: `quy-tac/5-giong.md`, phần "Cổng giọng".
- **Cổng cốt và khung (bắt buộc, 23/12/2026):** trước khi viết lời: `python kich-ban/cong-cu/soat_khung.py --cot <PHIEU_COT.md>`; sau khi viết: `python kich-ban/cong-cu/soat_khung.py <kịch bản>`. Cả hai phải `RESULT ok`. Tập bẻ khung hoặc không theo phong cách này thì ghi rõ trong phiếu và bỏ cổng thứ hai.
- **Cổng cú giật (bắt buộc với truyện ma, 23/12/2026):** trước khi gửi bản đọc và trước khi thu giọng, chạy `python kich-ban/cong-cu/soat_giat.py <kịch bản>`, phải `RESULT ok`. Luật và mẫu nhãn: `quy-tac/4-hinh.md` phần D.
- **Duyệt trước khi viết (25/12/2026, thay người đọc lạnh):** gửi Tèo danh sách chỗ sợ và cái kết cùng phiếu cốt; duyệt rồi mới viết lời. Tránh lặp từ lúc nghĩ cốt: `python kich-ban/cong-cu/soat_khung.py --tranh`.
- **Cổng đọc trơn (25/12/2026):** trước khi gửi bản đọc, chạy `python kich-ban/cong-cu/soat_doc_tron.py <kịch bản>`, phải `RESULT ok`.
