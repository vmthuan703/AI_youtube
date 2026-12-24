# Hợp đồng hình: kịch bản và dựng cảnh trao đổi qua phiếu

**Trạng thái: Tèo duyệt 2026-12-12 (plugin kịch bản 0.3.0 + plugin 3D 4.8.0).** Bổ sung cho `4-hinh.md` (không thay thế): nhãn cũ vẫn giữ, thêm nhãn mới và ba phiếu.

## 1. Nguyên tắc
- "Hai bên" là hai bộ kiến thức và công cụ (plugin kịch bản, plugin 3D), **không phải hai phiên**. Mọi thứ chạy trong một phiên; phiếu là file để phiên `/clear` vẫn biết đang ở bước nào.
- **Lời và Ý thuộc người viết. Hình thuộc bên dựng.** Hình được thương lượng, lời thì không.

| Thứ | Người quyết | Bên kia được làm gì |
|---|---|---|
| Lời (từng chữ đọc) | Tèo (người viết đề xuất) | không được sửa |
| Ý phải toát lên | Người viết | không được đổi |
| Chỗ `[GIỮ]` (câu mở, cảnh xúc động nhất, câu kết, chất riêng) | Tèo | bên dựng không được đụng |
| Hình (vật, góc máy, hành động) | Bên dựng | người viết chỉ gợi ý |
| Chọn hình A hay B | Bên dựng | không cần hỏi lại |
| A và B đều không dựng được | Tèo | người viết đưa 2–3 cách viết lại cùng Ý, Tèo chọn |

- **Đồng bộ ngay (Tèo chốt 23/12/2026):** cải tiến một bên mà thấy bên kia cũng nên đổi thì đề xuất ngay (đổi gì, vì sao, kịch bản nào đang viết bị ảnh hưởng), hỏi Tèo một lần, đồng ý thì làm cả hai bên rồi phát hành.

## 2. Nhãn mới trong kịch bản (cạnh nhãn cũ)
Ngay sau câu chìa khoá (câu có `[DẤU HIỆU …]`) hoặc câu có cảnh khó, thêm tối đa ba nhãn. Không phải lời đọc; công cụ bỏ qua khi soát chữ và làm sạch bản thu.
- `[Ý: một câu]`: điều người xem phải **cảm thấy**. Bắt buộc sau mỗi `[DẤU HIỆU]` và `[CẢNH KHÓ]`.
- `[B: hình dự phòng]`: cách khác cho thấy **cùng Ý**, dễ dựng hơn. Bắt buộc khi công cụ xếp cảnh là 🟡 hoặc 🔴; nên có cho mọi dấu hiệu.
- `[GIỮ: lý do ngắn]`: chỗ Tèo không cho đổi. Không dùng quá khoảng 6 chỗ mỗi tập.
- `[CẢNH KHÓ: mô tả]`: cảnh không có dấu hiệu nhưng người viết biết khó dựng (hành động nhỏ, đám đông, hiệu ứng). Thay cho việc im lặng.

Ví dụ:
```
Bạn chạm vào một chỗ gồ lên, nhăn và bóng, ngay trên cổ chân. //
[DẤU HIỆU nhận ra: mảng da bỏng cũ bọc quanh cổ chân trái mẹ]
[Ý: bạn nhận ra dấu ấn của mẹ trước khi hiểu nó là gì]
[B: cổ chân quấn băng trắng, lộ một mảng đỏ]
```

**Nhãn chỗ sợ (0.5.0):** `[GIEO]`, `[HỤT]`, `[GIẬT]` theo `4-hinh.md` phần D. Kiểu giật và vật gây sợ là Ý của người viết; góc máy, giây đánh trong cảnh và tiếng là của bên dựng.

**Nhãn lời vọng (0.5.3):** `[VỌNG: ai]` theo `5-giong.md`, ngay trước câu nói. Người viết quyết câu nào là lời vọng; độ xa và độ vang là của bên dựng.

## 3. Ba phiếu (đều là file)
### 3.1 Bảng năng lực: `kich-ban/NANG_LUC_3D.md` (3D → người viết, trước khi viết)
Tự sinh từ `engine/catalog.json`, `engine/nguoi25d/vai/*.json`, `channel/lessons.json`. Mỗi vật, địa điểm, hành động, vai, hiệu ứng có một trạng thái:
- 🟢 dựng tốt: có trong catalog, chưa có lỗi ghi sổ.
- 🟡 dựng được nhưng hay lỗi: vật mảnh (cần phóng to), hành động nhỏ (tay, mắt), đã có ghi lỗi trong `lessons.json`.
- 🔴 chưa có, hoặc vượt giới hạn series (vai, không gian, vật dấu hiệu).
Kèm cột "mẹo viết" (vật to thì cho thấy, vật nhỏ thì để lời lo) và cột "đã dùng ở tập" (để biết vật nào dựng một lần dùng nhiều lần).

### 3.2 Phiếu trả lời: `research/<chu-de>/PHIEU_DUNG_DUOC_TAP<n>.md` (3D → người viết, sau khi viết, trước khi thu giọng)
Công cụ `soat_dung_duoc.py` gộp `soat_hinh` + `set_match` + `readiness` + bảng năng lực. Mỗi cảnh có nhãn xuất ra một dòng:

| Trạng thái | Nghĩa | Người viết phải làm |
|---|---|---|
| 🟢 | dựng được hình A | không |
| 🟡 | chỉ chắc hình B, hoặc phải dựng thêm | không (đã có B); nếu thiếu B thì viết B |
| 🔴 | A chưa khớp catalog và chưa có B (chặn) | viết B, hoặc nhận 2–3 đề xuất viết lại cùng Ý, Tèo chọn |

Công cụ chỉ so chữ nên không đoán được B có dựng nổi hay không: cảnh có B luôn ở mức 🟡 và phải xem ảnh tĩnh. Nếu ảnh cho thấy cả A và B hỏng thì người viết đưa đề xuất: `Cảnh | Vì sao | Đề xuất 1 | Đề xuất 2 | Đề xuất 3 (kèm công dựng nếu thêm)`.
Kịch bản chỉ coi là xong khi không còn CHẶN, mọi 🟡 đã xem ảnh tĩnh (hoặc Tèo quyết bằng chữ), và cảnh A và B đều hỏng đã có đề xuất được chọn.

### 3.3 Sổ lỗi hình: `kich-ban/SO_GHI_LOI_HINH.md` (3D → người viết, sau mỗi video)
Từ `lessons.json`: lỗi theo loại (hành động không có hình, vật nhắc mà không thấy, bối cảnh chưa ra Việt Nam, vật nhỏ…), số lần, tập nào, cách tránh. Người viết đọc như quy tắc mới. Vật mới dựng xong được `promote.py` đưa vào catalog nên lần sau thành 🟢.

## 4. Luồng 5 lượt
1. **Trước khi viết:** đọc `NANG_LUC_3D.md` và `SO_GHI_LOI_HINH.md`. Dấu hiệu chính chọn vật 🟢 hoặc 🟡; muốn dùng 🔴 phải ghi sẵn B.
2. **Viết:** đặt nhãn (mục 2) cho 10–15 cảnh chìa khoá, không phải mọi câu.
3. **Soát:** `soat_hinh` → `soat_dung_duoc` → phiếu trả lời. Sửa theo phiếu, soát lại, lặp tới khi hết 🔴.
4. **Trước khi thu giọng:** dựng ảnh tĩnh cho cảnh 🟡 và 🔴 (chỉ khi Tèo đồng ý xem), Tèo duyệt.
5. **Sau video:** cập nhật sổ lỗi, đưa vật mới vào catalog, ghi vân tay tập.

## 5. Giới hạn
- Công cụ chỉ so chữ với catalog; **không chứng minh hình đẹp**. Chỉ ảnh tĩnh mới chứng minh được.
- Trạng thái 🟢 chỉ nghĩa là catalog có và chưa ghi lỗi, không đảm bảo không lỗi.
- Nhãn mới không làm người viết viết lại từng câu: chỉ cảnh chìa khoá.
- Phiếu không thay `KE_HOACH_DUNG_CANH` (kế hoạch chi tiết từng cảnh ~10s, sinh sau khi khoá kịch bản). Nhãn `[Ý]`, `[B]` sẽ được chép vào cột "Ý phải toát lên" và "Dự phòng" ở đó.

## 6. Công cụ
- **Bảng năng lực luôn mới (0.5.1):** plugin 3D 7.3.1 tự sinh lại `NANG_LUC_3D.md` mỗi lần đồng bộ studio; `soat_dung_duoc.py` báo khi bảng đã cũ. Trước khi viết đọc cả mục "Chỗ sợ dựng được".
- Plugin 3D 4.8.0: `tools/nang_luc.py` (sinh `NANG_LUC_3D.md`, `SO_GHI_LOI_HINH.md`; `--hoi "<vật>"`).
- Plugin kịch bản 0.3.0: `soat_hinh.py` (kiểm `[Ý]`, `[GIỮ]`), `soat_dung_duoc.py` (phiếu trả lời), `ke_hoach_canh.py` (chép `[Ý]`, `[B]`, `[GIỮ]`).
- Dòng "Bối cảnh dựng sẵn" trong hồ sơ series nối tên không gian với mã bối cảnh trong kho 3D.
