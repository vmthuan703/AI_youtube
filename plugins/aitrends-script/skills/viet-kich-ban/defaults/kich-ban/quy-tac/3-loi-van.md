# 3. Lời văn

Gộp từ `cuon-hut-de-dung` (phần B), `do-dai-va-doc-ban` (tả cảnh, dấu phẩy), `tranh-dau-hieu-ai`, `short`. Bộ đầy đủ về dấu hiệu AI: `QUY_TAC_TRANH_DAU_HIEU_AI.md` (chỉ đọc khi soát).

## A. Từng câu
1. **Nội tâm tối đa 8% số câu kể** (nhớ, nghĩ, muốn, hiểu, biết, tưởng, cảm thấy). Thay bằng một vật, một phản ứng thấy được, hoặc một việc bạn làm.
2. **Hành động bằng kết quả:** hai câu ngắn "việc làm, kết quả", không tả thao tác tay.
3. **Câu kể ≤ 30 tiếng.** Mỗi mục có ít nhất một câu 20–30 tiếng và một câu ≤ 6 tiếng, để nhịp không đều đều.
4. **Tối đa 2 dấu phẩy một câu**, mặc định 0–1, cả lời kể và thoại: Tèo tự đọc, mỗi dấu phẩy là một lần dừng. Không chẻ thành mảnh 1–3 tiếng kẹp giữa hai dấu phẩy. Sửa bằng cách cho tính từ dính vào danh từ, nối bằng "và", "với", "rồi", "mà", hoặc tách câu. Không chỉ xoá dấu phẩy để lại câu hụt hơi.
   - Sai: "Rồi bạn thấy một chỗ khác, gồ lên, nhăn và bóng, ngay trên cổ chân."
   - Đúng: "Rồi bạn thấy ngay trên cổ chân bà có một chỗ gồ lên nhăn bóng."
5. **Tối đa 1–2 câu dữ kiện thật** mỗi tập (tục lệ, số đo), không giảng.
6. **Lời bình dân, dễ đọc, vẫn có chất văn** (Tèo, 2026-12-25). Nền là lời nói hằng ngày, nghe một lần là hiểu, hợp khán giả đại chúng; không từ cao siêu.
   - Được dùng thưa vài từ có chất văn ở chỗ sợ hoặc cần không khí, miễn quen tai và đọc trơn: "bất giác ngoảnh lại", "kinh hãi tột độ".
   - Đọc bị vấp thì đổi, dù từ đó hay đến đâu. Danh sách: `TU_KHO_DOC.md`; soát bằng `cong-cu/soat_doc_tron.py`. Tèo vấp thêm từ nào thì ghi vào đó ngay.
   - Tiếng động dùng âm thanh thật, không viết tiếng tượng thanh bắt Tèo đọc.

## B. Tả cảnh
- Tả cảnh **25–30%** số tiếng, sự việc khoảng 37%, phần còn lại là lời dẫn, phản ứng và thoại (thoại khoảng 5–10%).
- Tối đa **2 câu tả liền** (khoảng 40 tiếng) rồi phải có việc hoặc thoại. Dồn ở đầu mục 40–50 tiếng, phần còn lại rải vào hành động.
- Cần dài hơn mà cốt đã duyệt: kéo bằng cảnh, thoại, phản ứng của tình tiết cũ. **Thêm tình tiết mới thì chỉ đề xuất** (mục, vì sao, dài bao nhiêu, ảnh hưởng gì).
- Mỗi mục của dàn ý có một dòng **Cảnh** (trời, nhiệt trên da, âm thanh, mùi, ánh sáng, ai và vật gì ở đâu, nhìn từ góc nào) gắn nhãn **[H]** phải thấy trên hình, **[Â]** chỉ nghe, **[C]** chỉ cảm giác. Tối đa khoảng 3 [H] mới mỗi mục, ưu tiên đồ và bối cảnh có sẵn trong kho; đồ mới thì đề xuất trước.
- Tả đúng đời sống Việt Nam của năm đó. Không dùng chữ sáo ("bầu không khí ngột ngạt", "một cảm giác kỳ lạ").
- Đoạn tả dài mà hình không đổi thì xoay góc máy, và cài vào mỗi mục một thứ có ý nghĩa về sau.

## C. Tránh dấu hiệu AI (bắt buộc với lời đọc, tiêu đề, mô tả)
- **Vòng A** (`tools/soat_ai.py`): về 0, chặn. **Vòng B** (nhịp, bộ ba, đuôi phân tích): xem lại bằng tai từng lỗi. **Vòng C**: đọc thành tiếng. **Vòng D**: kiểm nguồn, khi có sự kiện hoặc số liệu thật. Báo kết quả mỗi vòng một dòng.
- Xoá từ cấm mà câu vẫn chung chung thì chưa đạt: mỗi đoạn qua 4 cổng ở phần 5 của bộ đầy đủ. Với truyện hư cấu, cổng "có thật" hiểu là đúng đời sống Việt Nam năm đó.
- Câu đứng riêng để gây kịch tính: tối đa 1 lần mỗi 800 từ.
- Câu Tèo tự sửa hoặc chê: ghi vào `kho/giong-teo.md` ngay lượt đó.

## D. Ba Short trong kịch bản
- Đánh dấu `[SHORT 1]…[/SHORT 1]` đến 3. Mỗi đoạn 20–45 giây (khoảng 50–115 tiếng), liền mạch, không ghép.
- Đứng riêng được: câu đầu móc ngay, kết ở chỗ đang tò mò. Không lộ vế thiếu và cái kết.
- Lấy ở ba phần khác nhau, ba cảm xúc khác nhau. Kèm một dòng ghi khung dọc 9:16: ai, vật nào phải nằm trong khung. Phụ đề mẫu E.
