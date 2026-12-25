# Lịch sử thay đổi trợ lý kịch bản

- Người dùng muốn đổi: tóm tắt thay đổi, được đồng ý thì sửa file này và thêm một dòng dưới đây.
- Thấy bước nào hay bị bỏ qua hoặc gây khó chịu: đề xuất sửa, không tự sửa.

| Ngày | Thay đổi |
|---|---|
| 2026-12-03 | Bản đầu |
| 2026-12-03 | Thêm quy trình hoàn thiện, ngân sách tiếng, phiếu hình và phiếu dựng |
| 2026-12-06 | Bắt buộc quy tắc tránh dấu hiệu AI; nguyên lý MrBeast (không khuôn); chất Việt học từ Lạnh VCL; 3 Short trong kịch bản; tự sinh kế hoạch cảnh; vân tay chống lặp |
| 2026-12-06 | Series What If truyện ma, truyền thuyết Việt; cách pha khung Lạnh, ruột Tèo (độ lạnh 1–5); thương xoay vòng; bỏ điều kiện khán giả nhỏ tuổi |
| 2026-12-06 | Đóng thành plugin aitrends-script (skill viet-kich-ban); nội dung sửa được chuyển vào `kich-ban/` |
| 2026-12-08 | Ngoại lệ series: bộ 3 tập "lời mẹ dọa" là một truyện dài hư cấu |
| 2026-12-09 | Quy tắc mới `do-dai-va-doc-ban.md`: kéo dài bằng tả toàn cảnh (không thêm tình tiết, thêm thì đề xuất), mỗi bài là một độc bản (ấn ký riêng) |
| 2026-12-09 | Thêm nhãn [H]/[Â]/[C] cho từng chi tiết trong dòng "Cảnh"; làm thử trên mục 1 tập 2 "mẹ dọa" |
| 2026-12-09 | Tỉ lệ tả cảnh 25–30%, tối đa 2 câu tả liền, tốc độ tính theo giọng từng video |
| 2026-12-11 | Plugin 0.2.0 (rút từ lỗi Mẹ dọa tập 2): quy tắc `hinh-doc-duoc.md` (dấu hiệu xương sống, NHỊP chống cảnh tĩnh, một câu = một khoảnh khắc, giới hạn vai/không gian, phân biệt vai); bước 0 số liệu và kiểm gói; phần chỉ Tèo làm trước khi thu; storyboard tĩnh; cổng trước thu giọng (`lam_sach.py`: bản sạch, NGUOI_NOI.txt, từ dễ nhận sai); ghi chú sửa; hai điểm dừng duyệt khi dựng; series thêm giới hạn dựng và thương hiệu |
| 2026-12-14 | Thêm quy tắc `ke-de-dung.md` (bảng động tác 🟢🟡🔴, 7 cách kể thay, thư viện cách che đã dựng thử) và cổng `cong-cu/soat_de_dung.py` chặn câu khó dựng trước khi thu giọng (Tèo yêu cầu sửa từ khâu kịch bản) |
| 2026-12-14 | Học cách viết của Miko/TOI (nội tâm 1–3% so với 14% của mình): thêm `quy-tac/cuon-hut-de-dung.md` (12 quy tắc) và cổng `cong-cu/soat_cuon_hut.py`; tập 3 v5 qua cả 5 cổng |
| 2026-12-20 | Từ nhận xét tập 3: quy tắc mới `logic-va-hoi-tuong.md` (bảng cơ hội, sổ theo dõi, hồi tưởng, đoạn hình có đầu có cuối); cổng giọng trong `giong-nhan-vat.md` và `cong-cu/soat_giong.py`; bảng động tác phải thử lại khi đổi kiểu nhân vật |
| 2026-12-23 | Phong cách "Lời dặn thiếu một vế" (Tèo đồng ý mọi mục đề xuất): kho kỷ niệm, kho điều kiêng, sổ giọng Tèo, phiếu cốt trước khi viết, ba phép thử, viết cú lộ và kết trước, bản đồ cảm xúc, `soat_khung.py`, người đọc lạnh; vân tay thêm Mẹ dọa 2, 3, 4; gộp 12 file luật còn 5 (bản cũ ở `_cu/quy-tac/`); tốc độ tính 150 tiếng/phút |
| 2026-12-23 | Cú giật và khoảng lặng (Tèo duyệt sau đoạn thử kinh dị): `4-hinh.md` phần D, ba nhãn `[GIEO]` `[HỤT]` `[GIẬT]`, cổng `cong-cu/soat_giat.py`, `ke_hoach_canh.py` tự chuyển sang kế hoạch cảnh |
| 2026-12-23 | Đồng bộ với plugin 3D 7.3.1 (Tèo đồng ý): `[GIẬT: giọng]` cho cú giật bằng một câu nói; bảng năng lực tự làm mới, thêm mục "Chỗ sợ dựng được"; quy tắc đề xuất đồng bộ ngay khi cải tiến một bên |
| 2026-12-24 | Rà soát luật cũ (Tèo đồng ý): tên người nói so với bảng vai `net25d.js` thay cho `channel/cast.js` đã gỡ; tên khác mã vai thì khai `# VAI …` trong `NGUOI_NOI.txt` |
| 2026-12-24 | Đồng bộ với plugin 3D 7.4.0 (Tèo đồng ý): nhãn `[VỌNG: ai]` cho lời vọng trong đầu; nhắc khi câu trong ngoặc kép giao cho người kể; độ dài tính 159 tiếng/phút (mức 2), 15 phút khoảng 2.385 tiếng, bảng nhịp chỉnh theo |
| 2026-12-25 | Bỏ giới hạn 5 vai một tập (Tèo yêu cầu): hồ sơ series, `2-cot-truyen.md`, `4-hinh.md`, `soat_hinh.py`. Giới hạn không gian và vật dấu hiệu giữ nguyên |
| 2026-12-25 | Số vai: không có mức trần, nhưng chỉ thêm vai khi cốt truyện cần, vì thừa vai dễ lẫn (Tèo đồng ý): hồ sơ series, `4-hinh.md`. Công cụ soát giữ nguyên |
| 2026-12-25 | Bảy điểm sau tập gần nhất (Tèo đồng ý): nguồn sợ đổi loại mỗi tập, kết mở nhỏ, số phận người im lặng khi truyện có, lời bình dân dễ đọc, bỏ người đọc lạnh, "bạn" gặp nguy ít nhất hai lần rồi tự thoát, mạch nối bằng nguyên nhân. Tránh lặp từ lúc nghĩ cốt (`soat_khung.py --tranh`). Thêm `TU_KHO_DOC.md`, `soat_doc_tron.py`; phiếu cốt thêm 4 bảng |
