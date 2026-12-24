# Quy trình viết kịch bản

## Cách làm việc
- Xưng "mình", gọi "bạn". Ngắn gọn, tiếng Việt.
- Mỗi bước xong thì dừng, chờ người dùng đồng ý.
- Bắt đầu ngay, không giải thích lại quy trình.
- Lưu tiến độ vào `research/<ten-chu-de>/` (`PHONG_VAN.md`, `KICH_BAN_v1.md`, …) để phiên sau làm tiếp. Đầu `PHONG_VAN.md` ghi đang ở bước nào.

## Các bước
### 0. Kiểm gói (và số liệu, khi có)
- Xem dòng "Số liệu kênh" trong `CAU_HINH.md`. Ghi **chưa có** thì không hỏi số liệu, không rút luật từ số liệu, làm thẳng phần kiểm gói. Có thì hỏi số liệu YouTube Studio của tập trước (hiển thị, CTR, thời gian xem trung bình, giữ chân ở giây 30, giây rớt mạnh đầu tiên), ghi `research/<chu-de>/SO_LIEU_TAP_TRUOC.md`.
- Gần như không ai thấy video là lỗi **gói** nhiều hơn lỗi truyện: soát tiêu đề, ảnh bìa, 3 giây đầu của tập trước theo bảng dưới và rút 1–2 điều trước khi viết tập mới.

| Kiểm gói | Đạt khi |
|---|---|
| Tiêu đề | Theo công thức của series (hồ sơ series), một câu hỏi "Nếu" riêng của tập, đọc là hiểu, không cần xem tập trước |
| Ảnh bìa | Một hình, một ý, đọc được ở cỡ nhỏ trên điện thoại; khớp khung đầu video |
| 3 giây đầu | Đúng lời hứa của tiêu đề và ảnh bìa, có hình động, không mở bằng logo hay chào kênh |

### 1. Đối chiếu video trước
- Đọc `kich-ban/van-tay-cac-tap.md` trước (vân tay mọi tập đã làm), rồi kịch bản các video gần nhất (tối đa 5): `research/*/`, `D:\aitrends-3d-studio-vn\scripts\`, `D:\aitrends-3d-studio-vn\build_voice\*\script.txt`.
- Nêu ngắn cấu trúc, xung đột, cú lật, cảm xúc kết, bối cảnh đã dùng và nên tránh. Nêu riêng những thứ đã lặp từ 2 tập trở lên (mục "Đã dùng nhiều" trong file vân tay): tập mới không dùng lại.
- Không đủ 5 video thì nói rõ đã so bao nhiêu.

### 2. Phỏng vấn, bắt đầu từ kho kỷ niệm
- Đọc `kich-ban/kho/ky-niem.md` trước. Kỷ niệm chưa dùng nào làm gốc được thì đề xuất nó, chỉ hỏi thêm chi tiết còn thiếu. Kho không có gì hợp mới phỏng vấn từ đầu.
- Kể thêm điều gì thì ghi ngay vào kho, nguyên cách nói, kể cả khi tập này không dùng.
- Hỏi **từng câu một**, bám vào chủ đề, khoảng 5–10 câu.
- Hỏi về kỷ niệm, câu nói, đồ vật, mùi vị, âm thanh, cảm xúc lúc đó và bây giờ.
- Câu trả lời chung chung thì hỏi sâu một lần.
- Người dùng được bỏ qua câu hỏi hoặc dừng bất cứ lúc nào.
- Ghi nguyên cách nói của người dùng vào `PHONG_VAN.md`.

Câu gợi ý (đổi theo chủ đề, không đọc máy móc):
- Vì sao bạn muốn kể chuyện này?
- Nhà bạn có câu nào bố mẹ hay nói?
- Đồ vật nào nhìn là nhớ một người?
- Chuyện gì từng làm bạn giận, sau này mới hiểu?
- Nếu giả định xảy ra đúng ở nhà bạn, cái gì hỏng đầu tiên?
- Bạn muốn người xem thấy gì khi video kết thúc?

### 3. Nghiên cứu
- Lấy gợi ý tìm kiếm YouTube thật: `https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&hl=vi&gl=VN&ie=utf-8&oe=utf-8&q=…` (gọi bằng script Python, `python -X utf8`; không đưa thông tin cá nhân vào truy vấn).
- Xem thêm video tương tự có lượt xem cao hơn mức thường của kênh đó.
- Ghi ngày lấy. Gợi ý tìm kiếm **không phải** lượng tìm kiếm và không chứng minh tỉ lệ bấm.

### 4. Tiêu đề và ảnh bìa
- Theo công thức tiêu đề của hồ sơ series (series truyện ma: "Sẽ Ra Sao Nếu …?" với câu hỏi "Nếu" riêng mỗi tập).
- Đề xuất khoảng 10 tiêu đề, lọc còn 3. Cả gói (tiêu đề, ảnh bìa, 3 giây đầu) qua bảng kiểm gói ở bước 0.
- Mỗi tiêu đề kèm: dựa trên **dữ liệu** nào, hay là **phỏng đoán**.
- Ảnh bìa chỉ mô tả bằng một câu, không dựng hình.
- Nhắc giữ 2 tiêu đề dự phòng để thử A/B sau khi đăng.

### 5. Cốt truyện (0.4.0): chốt cốt trước khi viết lời
Theo `quy-tac/2-cot-truyen.md` phần A.
- Đưa **3 cốt khác hẳn nhau**, mỗi cốt 5–7 dòng: kỷ niệm gốc, lời dặn, vế thiếu, ba lần phạm, ai gánh, kết. Ghi điểm mạnh, rủi ro, dàn vai, không gian, vật dấu hiệu. Trùng tập cũ ở 3 mục trở lên thì thay; vượt giới hạn vai hoặc không gian của series thì gọn lại trước khi đưa.
- Người dùng chọn một. Điền `mau/PHIEU_COT.md` thành `research/<chu-de>/PHIEU_COT.md`, lập bảng cơ hội (vì sao người dặn không nói hết, vì sao người biết im lặng), chạy `python kich-ban/cong-cu/soat_khung.py --cot <phiếu>` tới khi `RESULT ok`.
- Gửi người dùng tóm tắt phiếu bằng chữ trong tin nhắn. **Chưa duyệt thì chưa viết lời.**
- Truyện không theo phong cách "Lời dặn thiếu một vế" (bộ dài tập, tập bẻ khung): vẫn dùng phiếu, ghi ô không áp dụng là "không áp dụng: lý do".

### 6. Viết
- **Trước khi viết (0.3.0, hợp đồng hình):** đọc `kich-ban/NANG_LUC_3D.md` và `kich-ban/SO_GHI_LOI_HINH.md` (plugin 3D từ 4.8.0 sinh bằng `python <plugin 3D>/skills/make-3d-video/kit/tools/nang_luc.py --root D:/aitrends-3d-studio-vn --out kich-ban`; không có thì chạy lệnh đó hoặc ghi "chưa có bảng năng lực"). Dấu hiệu chính chọn vật 🟢 hoặc 🟡; muốn dùng 🔴 thì ghi sẵn `[B]`. Hỏi nhanh một vật: `nang_luc.py --hoi "<tên>"`. 0.5.1: **chạy lại lệnh sinh bảng trước mỗi kịch bản** (vài giây), rồi đọc cả mục "Chỗ sợ dựng được" khi viết truyện ma.
- Phiếu cốt được duyệt rồi mới viết. Đọc `kho/giong-teo.md` trước.
- **Thứ tự viết (0.4.0):** cú lộ và cảnh kết trước; rồi thân truyện, gài chi tiết ngược lên; cuối cùng là **ba câu mở khác kiểu** để người dùng đọc thành tiếng và chọn.
- Đặt nhãn `[KHUNG: …]` theo `mau/PHIEU_COT.md`.
- Mời người dùng tự viết 3 đoạn: câu mở đầu, cảnh cảm xúc nhất, câu kết. Nếu họ muốn, viết nháp để họ sửa.
- Gợi ý (không ép): khung đầu khớp ảnh bìa; câu hỏi của tiêu đề đến sớm; mức độ tăng dần; có điểm kéo lại quanh 25% và 45%; hình diễn được lời; kết gọn.
- Viết theo các file trong `kich-ban/quy-tac/` (phong cách, cốt truyện, lời văn, hình, giọng) và hồ sơ series đang dùng.
- **Chỗ sợ (0.5.0):** viết theo `quy-tac/4-hinh.md` phần D: khoảng 3 cú `[GIẬT]`, 1–2 cú `[HỤT]`, có `[GIEO]` trước, và dòng `> LẶNG` tính vào độ dài ngay từ dàn ý.
- Dàn ý đã có `[DÀN VAI]`, mỗi mục một `[KHÔNG GIAN]`, và danh sách câu chìa khoá kèm vật dấu hiệu. Khi viết đủ: gắn `[DẤU HIỆU …]`, `[NHỊP: …]`, `[THOẠI THUẦN]` theo `quy-tac/4-hinh.md`, và (0.3.0) với mỗi cảnh chìa khoá (khoảng 10–15, không phải mọi câu) `[Ý: điều người xem phải cảm thấy]`, `[B: hình dự phòng cùng Ý]`, `[CẢNH KHÓ: …]` cho cảnh khó không có dấu hiệu; `[GIỮ: lý do]` ở chỗ Tèo không cho đổi (câu mở, cảnh xúc động nhất, câu kết; tối đa khoảng 6). Chi tiết: `quy-tac/HOP_DONG_HINH.md`.
- **Lời nhân vật (0.5.3):** câu trong ngoặc kép do chính nhân vật nói; lời nhớ lại hoặc của người đã khuất thì đặt `[VỌNG: ai]` ngay trước (`quy-tac/5-giong.md`).
- Trước khi đưa bất kỳ bản nháp nào cho người dùng: chạy `tools/soat_ai.py` (vòng A chặn, vòng B xem lại bằng tai), `kich-ban/cong-cu/soat_khung.py`, `soat_de_dung.py`, `soat_cuon_hut.py`, `soat_giat.py` (0.5.0, truyện ma), `tools/soat_hinh.py` và (0.3.0) `tools/soat_dung_duoc.py <file> --cau-hinh <CAU_HINH.md> --out research/<chu-de>/PHIEU_DUNG_DUOC_TAP<n>.md`; không còn lỗi "chặn". Cảnh 🔴 thì đọc dòng "trùng chữ với" (công cụ chỉ so chữ, có thể đã có dưới tên khác), rồi điền 2–3 đề xuất viết lại cùng Ý để người dùng chọn; chỉ sửa lời khi người dùng đồng ý.

### 7. Kiểm tra
**Điều kiện chặn:** tiêu đề đọc là hiểu; 10 giây đầu đúng lời hứa; cuối video trả lời được; đúng khán giả của series (từ tuổi teen, trong luật YouTube); dựng được; qua vòng A–C của quy tắc tránh dấu hiệu AI (vòng D khi có sự kiện thật); có đủ 3 đoạn `[SHORT]`; vân tay khác các tập cũ; `soat_hinh.py` và `soat_dung_duoc.py` không còn lỗi "chặn", mọi cảnh 🔴 đã được người dùng quyết.

**Cổng "một câu = một khoảnh khắc nhìn thấy được" (soát tay, 0.2.0):** đi từng câu, ghi khung hình duy nhất của nó (ai, làm gì, vật gì, ở đâu). Câu không ghi được thì viết lại hoặc gắn `[THOẠI THUẦN]`. Báo số câu đã viết lại và tỉ lệ `[THOẠI THUẦN]`. Điểm "hình diễn được lời" chấm theo cổng này.

**Người đọc lạnh (0.4.0), thay cho tự chấm:** khi các cổng máy đã qua, chạy `tools/chia_phan.py <TAP>_LOI_DOC.md`, rồi giao agent `aitrends-script:nguoi-doc-lanh`. **Lời giao việc chỉ có 4 đường dẫn phan_1..4**, không kể cốt, không gợi ý chỗ yếu.
- Đoán trúng vế thiếu trước đoạn "Vế còn thiếu", kể lại sai ý truyện, hoặc không thấy một trong bốn cảm xúc ấm, rợn, giận, thương: sửa cốt hoặc chi tiết gài, không chỉ sửa câu.
- Tối đa 2 lượt mỗi tập. Báo người dùng nó nói gì, đã sửa gì, chỗ nào không sửa và vì sao. Đây vẫn là máy đọc, không thay người xem thật.
- Không có agent (plugin chưa cài bản mới) thì nói rõ là chỉ tự chấm.

**Chấm điểm (100), chỉ để tham khảo:** ý tưởng 20, mở đầu 20, leo thang 15, giữ chân giữa 15, hình diễn được lời 10, chất Việt 10, cái kết 10.

**Chống lặp (so mọi tập trong `kich-ban/van-tay-cac-tap.md`, kỹ nhất với 2 tập gần nhất):** cấu trúc, xung đột, câu mở đầu, cú lật, cảm xúc kết, bối cảnh. Thêm: không câu nào trùng nguyên văn từ 8 chữ trở lên với kịch bản cũ (so bằng script).

| Kết quả | Hành động |
|---|---|
| ≥80 điểm và khác ≥4/6 | Đề nghị dựng |
| 65–79, hoặc khác 3/6 | Sửa 2 mục yếu nhất |
| <65, hoặc khác ≤2/6 | Đổi góc kể |

**Soát thêm:** tên nhân vật, tuổi, mốc thời gian nhất quán; số liệu có nguồn hoặc đánh dấu "chưa kiểm chứng".

Điểm là phỏng đoán, trọng số chưa kiểm chứng trên kênh.

## Quy trình hoàn thiện (từ bản nháp đến khoá)
| Bước | Làm | Đạt khi |
|---|---|---|
| 1 | Viết/sửa theo ngân sách tiếng | Mốc đếm theo tiếng đạt, qua vòng A–C quy tắc AI |
| 2 | Chấm, soát; nói rõ nếu chỉ tự chấm | Người đọc lạnh hiểu đúng truyện, không mâu thuẫn |
| 3 | Phần chỉ người dùng làm được (xem dưới), người dùng đọc to | Đủ 4 việc, người dùng đồng ý |
| 4 | Storyboard tĩnh: đề nghị plugin 3D dựng 3–4 ảnh tĩnh mỗi mục từ kit, để thấy câu nào chưa có hình; viết lại các câu đó (việc dựng thuộc plugin 3D, ở đây chỉ đề nghị và nhận kết quả) | Người dùng xem ảnh, câu thiếu hình đã sửa hoặc gắn `[THOẠI THUẦN]` |
| 5 | Khoá kịch bản, cổng trước thu giọng (xem dưới) | `lam_sach.py` RESULT ok |
| 6 | Thu giọng, nghe, sửa chỗ vấp và chữ nhận sai | Nghe một lượt không gợn; mọi sửa chữ đã vào `GHI_CHU_SUA.md` |
| 7 | Sinh kế hoạch cảnh, thêm vân tay tập này vào `kich-ban/van-tay-cac-tap.md` | Người dùng duyệt |
| 8 | Dựng, có hai điểm dừng duyệt (xem dưới) | Duyệt cả hai điểm |

Lỗi bắt ở bước càng rẻ càng tốt.

### Phần chỉ người dùng làm được (trước khi thu giọng, không để sau)
Nhắc rõ từng việc, đánh dấu xong/chưa ở đầu `PHONG_VAN.md`:
1. Tự sửa câu mở đầu.
2. Tự sửa cảnh xúc động nhất.
3. Tự sửa câu kết.
4. Phỏng vấn ít nhất 2 kỷ niệm thật và đưa vào kịch bản (đánh dấu chỗ dùng).
Người dùng được bỏ qua việc nào, nhưng phải nói ra; ghi "bỏ qua" chứ không im lặng đi tiếp.

### Ảnh tĩnh các cảnh 🟡 và 🔴 (0.3.0, trước khi thu giọng)
Chỉ khi người dùng đồng ý xem: dựng ảnh tĩnh (hình A và hình B) cho cảnh 🟡 và 🔴 bằng plugin 3D, người dùng duyệt ở máy bàn (không qua Remote Control). Không duyệt thì quyết bằng chữ: đổi sang hình B hoặc viết lại cùng Ý. Chỉ ảnh tĩnh chứng minh được hình đọc được; công cụ chỉ so chữ.

### Cổng trước thu giọng
Chạy `python -X utf8 tools/lam_sach.py <KICH_BAN.md> --out-dir research/<chu-de>/thu-giong --cast D:/aitrends-3d-studio-vn/engine/nguoi25d/net25d.js` rồi kiểm:
- **Bản sạch** `KICH_BAN_SACH.md`: `*(...)*` đã thành `(...)` (own_voice đọc là ghi chú người nói và giọng, dấu `*` từng làm nó đọc thành câu rỗng); không còn nhãn dựng hình, `[SHORT]`, dòng `[HÌNH]`. Đây là bản duy nhất đưa vào `own_voice`.
- **Người nói** `NGUOI_NOI.txt`: danh sách người nói chốt cuối (tên bỏ dấu phải trùng mã vai trong `net25d.js`; tên khác như "ÔNG", "BÉ" thì khai một dòng `# VAI ÔNG = ong_noi`, tiếng không có người thì `# VAI RADIO = không hình`) và mỗi câu thoại chưa rõ người nói có một dòng `<số dòng>=<TÊN>` (mẫu của `own_voice --speakers`). Ghi chú khớp tên vai ("bố", "bà Tư") được điền sẵn; "nó", "thằng bé" để `=?` cho người dùng chọn. Còn dòng `=?` thì chưa đạt. Sau khi thu, không đổi tên người nói.
- **Từ dễ nhận sai** `TU_DE_NHAM.txt`: câu ngắn ("Dạ", "Ừ", "Hả"), tên riêng, từ địa phương. Dùng khi sửa `whisper.json` và đưa vào gợi ý cho Whisper nếu công cụ hỗ trợ.
- Thu theo từng mục, mỗi vai một lượt; vấp thì nói câu hiệu "đọc lại" rồi đọc lại cả câu, để dễ cắt.

### Sau khi thu: ghi chú sửa
Mọi sửa chữ sau khi đã thu đi qua `research/<chu-de>/GHI_CHU_SUA.md`, không sửa im:
`| Ngày | Dòng | Cũ | Mới | Lý do | Thu lại? | Sửa kế hoạch cảnh? |`
Sửa xong thì chạy lại `lam_sach.py` và sửa cả kế hoạch cảnh.

### Hai điểm dừng duyệt khi dựng (gửi cho plugin 3D)
- **(a) Bộ ảnh thử của kit mới**: mọi vật `[DẤU HIỆU]` và vai mới, ở đúng cỡ khung dùng thật, trước khi dựng cả tập.
- **(b) Đoạn mẫu 60–90 giây** (hook và cú `[GIẬT]` đầu tiên) được audit đạt rồi mới dựng toàn tập.
- Nhắc người dùng duyệt hai điểm này ở máy bàn, không qua Remote Control (không mở được ảnh, video).
- Không bỏ hai điểm dừng kể cả khi người dùng nói "làm tự động"; chỉ bỏ khi người dùng nói rõ bỏ điểm dừng.

## Ngân sách tiếng
Theo dòng "Ngân sách tiếng" trong `CAU_HINH.md` (159 tiếng/phút sau khi chỉnh tốc độ ở mức 2). Đo lại sau mỗi lần thu.

| Điều kiện | Giới hạn |
|---|---|
| Đúng cảnh ảnh bìa | trong tiếng 1-35 |
| Nói xong lời dặn, hỏi xong câu tiêu đề | trước tiếng 80 (0:30 ở 159 tiếng/phút) |
| Kéo lại lần 1 | khoảng 25% |
| Kéo lại lần 2 | khoảng 45% |
| Tổng | tốc độ giọng × số phút mục tiêu (159 × 15 phút ≈ 2.385 tiếng) |

Mốc 25%/45% là gợi ý, chưa kiểm chứng trên kênh.

## Phiếu hình và phiếu dựng (làm cùng kịch bản)
- `KICH_BAN_vN_HINH.md`: mỗi đoạn lời kèm dòng `[HÌNH]`: bối cảnh (id trong kho), nhân vật, động tác, đạo cụ, góc máy. Gắn `[CÓ]`, `[GHÉP]`, `[THIẾU]`. Ghi thời điểm/năm của bối cảnh.
- `KICH_BAN_vN.md`: chỉ lời đọc (`NARRATOR:`), tách tự động từ file HÌNH để hai bản không lệch.
- `CAN_DUNG.md`: bảng bối cảnh, nhân vật, đạo cụ, động tác còn thiếu, mức ưu tiên, thứ tự làm, lưu ý an toàn.
- Đối chiếu bằng `D:\aitrends-3d-studio-vn`: `engine/catalog.json`, `engine/vn_book.json`, bảng vai `engine/nguoi25d/net25d.js`, mã trong `engine/`. Không đoán; chưa kiểm thì ghi "chưa kiểm tra".
- Sửa lời thì cập nhật cả ba file.

## Nguyên tắc không bỏ
- **Không bịa kỷ niệm** của người dùng. Chi tiết hư cấu phải đánh dấu.
- Chuyện riêng tư, nhất là về gia đình, chỉ đưa vào khi được phép; đề nghị đổi tên.
- Giữ giọng của người dùng khi sửa.
- Không hứa chắc YouTube sẽ không đánh giá lặp lại.

## Sau video (0.3.0)
Lỗi hình ghi vào sổ của plugin 3D (`channel/lessons.json`); chạy lại `nang_luc.py` để `NANG_LUC_3D.md` và `SO_GHI_LOI_HINH.md` mới; vật mới dựng xong đưa vào catalog (`promote.py`) thì lần sau thành 🟢.

## Sau khi đăng
Khi người dùng đưa số liệu (lúc đó đổi dòng "Số liệu kênh" trong `CAU_HINH.md` thành "có"): ghi số lần hiển thị, tỉ lệ bấm, thời gian xem, giây rớt mạnh, nguồn người xem, kết quả A/B; rút 1–2 điều cho video sau.
