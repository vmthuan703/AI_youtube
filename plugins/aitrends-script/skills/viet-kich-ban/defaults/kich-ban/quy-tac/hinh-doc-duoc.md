# Hình đọc được: viết để plugin 3D dựng ra được

Tèo chốt 2026-12-11, rút từ Mẹ dọa tập 2: audit lần 1 trượt 154/240 shot (action 72, prop 43), một vòng sửa chỉ cứu 1/4. Phần lớn lỗi sinh từ kịch bản: chi tiết quá nhỏ, đoạn tả không có gì để chiếu, quá nhiều vai và không gian. Áp cho mọi kịch bản mới. Công cụ kiểm: `tools/soat_hinh.py`.

Thước đo chung: **một thứ chỉ "có" trên hình khi đọc ra được trong 2 giây ở khung 1080p.** Sẹo, móng tay, ngón chân, khớp tay trắng, da nổi gai, mắt đỏ, cắn môi, hạt đỗ trong bát: không đọc ra.

## 1. Dấu hiệu xương sống
- Câu chìa khoá là câu gieo chi tiết, câu giật, câu nhận ra. Mỗi câu chìa khoá có ngay sau nó một nhãn:
  `[DẤU HIỆU gieo: băng trắng quấn cổ chân mẹ]`, `[DẤU HIỆU giật: thằng kia cười toe sau lưng mẹ]`, `[DẤU HIỆU nhận ra: băng trắng ở cổ chân bà Tư]`.
- Vật trong nhãn phải LỚN, đọc được từ xa: băng trắng thay sẹo, bóng bàn tay lớn trên tường thay đếm ngón, vệt nước loang thay "nước chạm mắt cá".
- Cú nhận ra gọi lại đúng vật đã gieo (cùng tên vật ở hai nhãn), để kit dựng một lần, dùng nhiều lần.
- Mỗi tập tối đa khoảng 6 vật dấu hiệu khác nhau; plugin 3D dựng và audit từng vật trước (điểm dừng duyệt a trong quy trình).
- Chi tiết nhỏ vẫn được nói trong lời (nó là chất văn), miễn là hình có vật lớn thay thế.

## 2. Chống cảnh tĩnh
- Đoạn tả cảm giác dài (lạnh, ngạt, sợ, thở, tim đập) mà nhân vật đứng yên thì chèn một hành động nhỏ lặp lại, có nghĩa, khoảng 2–3 giây một lần, và viết nó vào kịch bản:
  `[NHỊP: bóng người đi qua trên mặt nước, ba lần]`, `[NHỊP: bàn chân dưới đáy nhấc lên rồi đặt xuống]`.
- Hành động trong NHỊP phải là vật hoặc người lớn trong khung, không phải "mắt chớp".

## 3. Một câu = một khoảnh khắc nhìn thấy được
- Soát từng câu: có một khung hình duy nhất cho thấy câu này không? Không có thì viết lại cho có, hoặc gắn `[THOẠI THUẦN]` ở đầu câu để kế hoạch cảnh dùng khung mặt hay nhịp lặng thay vì cố minh hoạ.
- Một câu không bắt một khung chứa ba biểu cảm của ba người (lỗi s157 tập 2). Tách thành các câu, mỗi câu một người.
- `[THOẠI THUẦN]` không quá khoảng 15% số câu; nhiều hơn là kịch bản đang kể thay vì cho thấy.

## 4. Giới hạn vai, không gian và kiểu chuyển
- Đầu kịch bản khai một dòng `[DÀN VAI: Tèo (ướt, nhỏ giọt, áo trắng), thằng kia (khô, khoanh tay, cười toe), mẹ (nón lá, áo nâu)]`. Số vai tối đa theo hồ sơ series.
- Mỗi mục (`## …`) mở bằng `[KHÔNG GIAN: bờ ao]`: một không gian chính. Tổng số không gian chính tối đa theo hồ sơ series.
- Đổi không gian giữa mục thì ghi `[CHUYỂN: <kiểu>]`, chỉ dùng kiểu có trong hồ sơ series (đã dựng sẵn).

## 5. Phân biệt nhân vật
- Hai vai trẻ con (hoặc hai vai cùng tuổi, cùng giới) xưng hô khác nhau trong lời đọc và trong thoại, để người xem nghe là biết ai: ví dụ "bạn" cho Tèo, "nó" hoặc "thằng kia" cho kẻ thế chỗ; không gọi cả hai là "thằng bé".
- Mỗi vai phụ có ít nhất một đặc điểm hình dáng đủ lớn ghi trong `[DÀN VAI]` (đồ, tóc, dáng đứng, vật cầm), không trùng nhau, và không dùng chung biểu cảm (mồ hôi, mặt sợ) với vai chính.
- Mô tả tóc, màu áo trong kịch bản phải khớp hồ sơ vai trong kho dựng; khác thì ghi "mới" và đề xuất.

## 6. Hợp đồng hình (0.3.0)
Nhãn thêm sau câu chìa khoá, theo `quy-tac/HOP_DONG_HINH.md`: `[Ý: …]` (bắt buộc sau mỗi `[DẤU HIỆU]` và `[CẢNH KHÓ]`), `[B: …]` (hình dự phòng cùng Ý; bắt buộc khi vật là 🟡 hoặc 🔴), `[GIỮ: …]` (chỗ Tèo không cho đổi), `[CẢNH KHÓ: …]`. Trạng thái 🟢🟡🔴 do `tools/soat_dung_duoc.py` quyết từ `NANG_LUC_3D.md`, không phải người viết.

## Nhãn và công cụ
- Các nhãn `[DẤU HIỆU …]`, `[NHỊP: …]`, `[THOẠI THUẦN]`, `[KHÔNG GIAN: …]`, `[CHUYỂN: …]`, `[DÀN VAI: …]`, `[Ý: …]`, `[B: …]`, `[GIỮ: …]`, `[CẢNH KHÓ: …]` không phải lời đọc: `soat_ai.py`, `so_trung.py` bỏ qua; `lam_sach.py` bỏ khi làm bản thu giọng; `ke_hoach_canh.py` chép chúng vào cột Nền và Hình.
- `soat_hinh.py` báo: câu có chi tiết vi mô mà không có dấu hiệu, dấu hiệu là vật nhỏ, đoạn cảm giác dài thiếu NHỊP, quá số vai/không gian, mục thiếu KHÔNG GIAN, kiểu chuyển lạ, vai thiếu đặc điểm. Lỗi "chặn" phải sửa trước khi đưa bản nháp; lỗi "xem lại" thì tự soát bằng mắt.
