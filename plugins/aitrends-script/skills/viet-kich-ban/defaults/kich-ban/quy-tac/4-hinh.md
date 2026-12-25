# 4. Hình: viết để dựng ra được

Gộp từ `hinh-doc-duoc`, `ke-de-dung`, `ke-hoach-canh`. Chi tiết trao đổi giữa kịch bản và dựng cảnh: `HOP_DONG_HINH.md` (đọc khi gắn nhãn).
Giữ ý, đổi cách kể: gặp chỗ khó dựng thì thử phần B mục 2 trước khi bỏ.

## A. Hình đọc được

Tèo chốt 2026-12-11, rút từ Mẹ dọa tập 2: audit lần 1 trượt 154/240 shot (action 72, prop 43), một vòng sửa chỉ cứu 1/4. Phần lớn lỗi sinh từ kịch bản: chi tiết quá nhỏ, đoạn tả không có gì để chiếu, quá nhiều vai và không gian. Áp cho mọi kịch bản mới. Công cụ kiểm: `tools/soat_hinh.py`.

Thước đo chung: **một thứ chỉ "có" trên hình khi đọc ra được trong 2 giây ở khung 1080p.** Sẹo, móng tay, ngón chân, khớp tay trắng, da nổi gai, mắt đỏ, cắn môi, hạt đỗ trong bát: không đọc ra.

### 1. Dấu hiệu xương sống
- Câu chìa khoá là câu gieo chi tiết, câu giật, câu nhận ra. Mỗi câu chìa khoá có ngay sau nó một nhãn:
  `[DẤU HIỆU gieo: băng trắng quấn cổ chân mẹ]`, `[DẤU HIỆU nhận ra: băng trắng ở cổ chân bà Tư]`. Câu giật dùng nhãn `[GIẬT: …]` (phần D).
- Vật trong nhãn phải LỚN, đọc được từ xa: băng trắng thay sẹo, bóng bàn tay lớn trên tường thay đếm ngón, vệt nước loang thay "nước chạm mắt cá".
- Cú nhận ra gọi lại đúng vật đã gieo (cùng tên vật ở hai nhãn), để kit dựng một lần, dùng nhiều lần.
- Mỗi tập tối đa khoảng 6 vật dấu hiệu khác nhau; plugin 3D dựng và audit từng vật trước (điểm dừng duyệt a trong quy trình).
- Chi tiết nhỏ vẫn được nói trong lời (nó là chất văn), miễn là hình có vật lớn thay thế.

### 2. Chống cảnh tĩnh
- Đoạn tả cảm giác dài (lạnh, ngạt, sợ, thở, tim đập) mà nhân vật đứng yên thì chèn một hành động nhỏ lặp lại, có nghĩa, khoảng 2–3 giây một lần, và viết nó vào kịch bản:
  `[NHỊP: bóng người đi qua trên mặt nước, ba lần]`, `[NHỊP: bàn chân dưới đáy nhấc lên rồi đặt xuống]`.
- Hành động trong NHỊP phải là vật hoặc người lớn trong khung, không phải "mắt chớp".

### 3. Một câu = một khoảnh khắc nhìn thấy được
- Soát từng câu: có một khung hình duy nhất cho thấy câu này không? Không có thì viết lại cho có, hoặc gắn `[THOẠI THUẦN]` ở đầu câu để kế hoạch cảnh dùng khung mặt hay nhịp lặng thay vì cố minh hoạ.
- Một câu không bắt một khung chứa ba biểu cảm của ba người (lỗi s157 tập 2). Tách thành các câu, mỗi câu một người.
- `[THOẠI THUẦN]` không quá khoảng 15% số câu; nhiều hơn là kịch bản đang kể thay vì cho thấy.

### 4. Dàn vai, giới hạn không gian và kiểu chuyển
- Đầu kịch bản khai một dòng `[DÀN VAI: Tèo (ướt, nhỏ giọt, áo trắng), thằng kia (khô, khoanh tay, cười toe), mẹ (nón lá, áo nâu)]`. Số vai không có mức trần, nhưng vai nào bỏ đi mà cốt vẫn đứng thì bỏ, hoặc để làm người nền không tên; công cụ chỉ chặn khi hồ sơ series tự ghi "Tối đa N vai".
- Mỗi mục (`## …`) mở bằng `[KHÔNG GIAN: bờ ao]`: một không gian chính. Tổng số không gian chính tối đa theo hồ sơ series.
- Đổi không gian giữa mục thì ghi `[CHUYỂN: <kiểu>]`, chỉ dùng kiểu có trong hồ sơ series (đã dựng sẵn).

### 5. Phân biệt nhân vật
- Hai vai trẻ con (hoặc hai vai cùng tuổi, cùng giới) xưng hô khác nhau trong lời đọc và trong thoại, để người xem nghe là biết ai: ví dụ "bạn" cho Tèo, "nó" hoặc "thằng kia" cho kẻ thế chỗ; không gọi cả hai là "thằng bé".
- Mỗi vai phụ có ít nhất một đặc điểm hình dáng đủ lớn ghi trong `[DÀN VAI]` (đồ, tóc, dáng đứng, vật cầm), không trùng nhau, và không dùng chung biểu cảm (mồ hôi, mặt sợ) với vai chính.
- Mô tả tóc, màu áo trong kịch bản phải khớp hồ sơ vai trong kho dựng; khác thì ghi "mới" và đề xuất.

### 6. Hợp đồng hình (0.3.0)
Nhãn thêm sau câu chìa khoá, theo `quy-tac/HOP_DONG_HINH.md`: `[Ý: …]` (bắt buộc sau mỗi `[DẤU HIỆU]` và `[CẢNH KHÓ]`), `[B: …]` (hình dự phòng cùng Ý; bắt buộc khi vật là 🟡 hoặc 🔴), `[GIỮ: …]` (chỗ Tèo không cho đổi), `[CẢNH KHÓ: …]`. Trạng thái 🟢🟡🔴 do `tools/soat_dung_duoc.py` quyết từ `NANG_LUC_3D.md`, không phải người viết.

### Nhãn và công cụ
- Nhãn cú giật (0.5.0): `[GIEO: …]`, `[HỤT: …]`, `[GIẬT: …]`, xem phần D; `cong-cu/soat_giat.py` soát.
- Nhãn khung (0.4.0): `[KHUNG: …]` do `cong-cu/soat_khung.py` đọc, xem `mau/PHIEU_COT.md`. Không phải lời đọc.
- Các nhãn `[DẤU HIỆU …]`, `[NHỊP: …]`, `[THOẠI THUẦN]`, `[KHÔNG GIAN: …]`, `[CHUYỂN: …]`, `[DÀN VAI: …]`, `[Ý: …]`, `[B: …]`, `[GIỮ: …]`, `[CẢNH KHÓ: …]` không phải lời đọc: `soat_ai.py`, `so_trung.py` bỏ qua; `lam_sach.py` bỏ khi làm bản thu giọng; `ke_hoach_canh.py` chép chúng vào cột Nền và Hình.
- `soat_hinh.py` báo: câu có chi tiết vi mô mà không có dấu hiệu, dấu hiệu là vật nhỏ, đoạn cảm giác dài thiếu NHỊP, quá số vai/không gian, mục thiếu KHÔNG GIAN, kiểu chuyển lạ, vai thiếu đặc điểm. Lỗi "chặn" phải sửa trước khi đưa bản nháp; lỗi "xem lại" thì tự soát bằng mắt.

## B. Động tác và cách kể thay

Bổ sung cho `HOP_DONG_HINH.md` và phần A.
- **Kịch bản quyết định hình.** Cảnh nào khó dựng thì phải sửa ngay ở khâu kịch bản, trước khi thu giọng, không để tới lúc làm video.
- Lý do: tập 3 v3 có 26 câu đòi động tác mà người 3D làm dở. Dựng hai vòng vẫn "thiếu tự nhiên". Lỗi nằm ở cách kể.

### 1. Bảng động tác (người 3D của kênh)
| Mức | Động tác | Dùng thế nào |
|---|---|---|
| 🟢 dùng thoải mái | đứng, đi, đi theo, ngồi xuống, đứng dậy, quay lưng, ngoái lại, cúi đầu, ngẩng lên, nằm co (giữ yên), ôm gối (giữ yên), xách đồ khi đi; cảnh rộng, người nhỏ trong không gian lớn; máy đi trong bộ cảnh; vật to đứng yên (đèn, rổ, chum, bát, dép); vật tự xảy ra (đèn bén lửa, cọng rau rơi, nồi lăn, bọt nổi, sóng lan) | viết thẳng vào lời |
| 🟡 chỉ khi có cách che đã chứng minh (mục 3) | nắm tay, dắt, chạm, tay đặt lên người mình; người lơ lửng dưới nước | lời phải nói rõ cách che ("trên mặt nước, bóng tay…", "qua mặt nước trong chum…") hoặc có `[B:]` dùng cách che |
| 🔴 không đưa lên hình | tay làm việc nhỏ (nhặt, ngắt, bẻ, thắp, châm, gắp, khép ngón, rụt tay, quơ, lau); vuốt, vỗ, ôm người, bọc, quấn; nét mặt chuyển (chớp mắt, mấp máy môi, nước mắt chảy, cười tắt dần, nhíu mày); "bạn" hiện cả người, tay chân bạn làm việc | đổi cách kể theo mục 2. Thoại được nhắc ("Mẹ thắp đèn đi"), vì thoại chỉ nghe, không phải hình |

**Bảng này chỉ đúng cho kiểu nhân vật đã thử (20/12/2026).** Cột 🟢 được đo trên người 3D cũ. Đổi kiểu nhân vật thì mọi động tác về 🟡 cho tới khi có clip thử trên đúng kiểu mới. Ghi ngày thử và kiểu nhân vật cạnh động tác. Động tác lặp có số đếm ("ba bước lại ngoái đầu") cần đủ giây: khoảng 2 giây mỗi lần. (Tập 3 dồn ba lần ngoái vào 3,8 giây nên không đọc ra.)

### 2. Bảy cách kể thay
1. **Kể bằng kết quả:** cho thấy trước và sau, chỗ cắt thay cho thao tác. Ví dụ: "cái rổ đầy lên từng chút một", "ngọn đèn đã cháy cạnh chõng".
2. **Chạm thì qua bóng hoặc qua vật:** bóng hai bàn tay nhìn từ đáy lên, hoặc cận vật bị chạm. Không dựng tay chạm người.
3. **Cảm xúc ở vật và ánh sáng:** giọt nước rơi xuống mặt ao, ngọn đèn rung, vòng sóng lan. Mặt giữ nét vẽ có sẵn, không diễn chuyển tiếp.
4. **"Bạn" là cái máy:** người xem nhìn qua mắt bạn. Bàn tay bạn lộ tối đa 2 lần mỗi tập, đứng yên hoặc ở cú giật.
5. **Thoại dài thì máy đi:** hai người nói lâu thì máy đi chậm trong bộ cảnh hoặc cận vật. Không giữ hai người ngồi yên quá 3 giây.
6. **Một câu, một động từ dựng:** câu có hai thao tác thì chỉ cho thấy cái cuối.
7. **Cảnh hồi ức nói về thao tác** ("mẹ lấy khăn bọc bạn lại") thì phải có `[B:]` kể bằng kết quả.

### 3. Thư viện cách che (đã dựng thử, ảnh ở `D:/research/nhan-vat-3d/mau/kt/`)
| Cách che | Che được | Không che được | Kết quả thử |
|---|---|---|---|
| Từ đáy nhìn lên, người thành bóng đen trên nền trời | nắm tay, dắt, đứng cạnh nhau | nét mặt | đạt (14/12) |
| Qua mặt nước méo (chum, bát, mặt ao) | tay nhỏ, chi tiết ngón, chạm nhẹ | dáng sai to | đạt (14/12) |
| Bóng in trên vách (đèn ngang) | dáng lớn: ngả người, ngồi sát, cúi | **tay** (vuốt, vỗ): bóng chập thành khối | chỉ dùng cho dáng lớn (14/12) |
| Kể bằng kết quả | mọi thao tác tay | không có | đạt |

Muốn dùng một cách che mới thì phải dựng ảnh thử và ghi vào bảng này **trước khi thu giọng**.

### 4. Cổng ở khâu kịch bản (chặn trước khi thu giọng)
Chạy: `python kich-ban/cong-cu/soat_de_dung.py <kịch bản> [--so <bản cũ>] --chi-tiet`
1. **0 câu đỏ.** Ngoại lệ duy nhất: `[CHẤP NHẬN: lý do]` do Tèo ghi, tối đa 2 chỗ mỗi tập (ví dụ cú giật cuối).
2. **Câu vàng phải dùng cách che đã đạt** ở mục 3. Máy dò báo đỏ khi bóng trên vách dùng cho tay.
3. Phiếu `soat_dung_duoc.py` không còn chặn.
4. Đạt cả ba thì mới "chuẩn bị thu giọng". Nếu chưa đạt thì sửa lời và soát lại, không đẩy sang khâu dựng.

### 5. Khi khâu dựng vẫn gặp động tác khó
- Sau **một** lần dựng thử hỏng, bên dựng ghi "Đề nghị sửa kịch bản" vào `PHIEU_DUNG_DUOC_TAP<n>.md` (`Cảnh | Động tác | Vì sao | Cách kể lại 1 | Cách kể lại 2`) và hỏi Tèo. Không làm vòng sửa thứ hai khi chưa hỏi.
- Động tác vừa hỏng được thêm vào cột 🔴 của bảng mục 1 **và** vào máy dò (`LOAI` trong `soat_de_dung.py`), để tập sau bị chặn ngay ở khâu kịch bản.
- Nếu giọng đã thu thì chỉ đổi hình theo mục 2, không đổi lời.

## C. Kế hoạch cảnh

- **Tèo chốt 2026-12-10:** khi Tèo yêu cầu "viết kịch bản chi tiết" thì làm luôn **kế hoạch dựng cảnh chi tiết** cùng lượt, không chờ nhắc: `KE_HOACH_DUNG_CANH_TAP<n>.md` (mỗi cảnh khoảng 10s; có Lời, Ý phải toát lên, Diễn theo giây, Máy/âm, Tình trạng, Dự phòng; hình phải truyền được ý nghĩa của câu, không chỉ minh hoạ sự việc) và bảng chuẩn cho plugin `KE_HOACH_CANH_TAP<n>.md` sinh từ file chi tiết. Gửi cả ba file cho Tèo.

- Khoá kịch bản xong thì sinh `research/<chu-de>/KE_HOACH_CANH.md`, cùng mẫu bảng tập "mẹ dọa": `| # | Mốc | Giây | Nền | Hình | Góc máy | Tình trạng | Dự phòng |`, chia theo đoạn, kèm bảng góc máy mới và bảng "Còn thiếu hoặc phải ghép".
- Một cảnh một câu hoặc một cụm lời; khoảng 20 cảnh mỗi phút, thêm cảnh chen ngắn ở đoạn sợ (tập 4 chỉ 16 nên chậm). Cảnh không có lời (tên video, khoảng lặng) ghi rõ "không lời".
- Trước khi có giọng: điền "Giây" theo ước tính tốc độ giọng của video (`--tpm`). Có giọng thật: điền lại "Mốc" và "Giây" theo mốc chữ đo được.
- Ghi các đoạn `[SHORT]` vào cột Hình của cảnh đầu và cảnh cuối mỗi đoạn.
- Nhạc (4.3.0): chỉ ở mở đầu, cao trào, bước ngoặt, kết; mỗi chỗ ghi một từ lý do (cột Hình: `nhạc=cao trào`). Các cảnh khác ghi `nhạc=tắt`.
- Truyện ma / bí ẩn: khoảng 3 cú `[GIẬT]` ở chỗ lộ bí mật theo phần D, mỗi cú có 8–10 giây không nhạc ngay trước. Cảnh `scare` là cảnh làm tay, vật gây sợ chiếm ≥ 40% khung hình khi cắt. Cảnh giật chỉ có tiếng hét khi kịch bản ghi rõ.
- Cột Dự phòng: mọi cảnh rủi ro (cảnh khó, vật mảnh, đám đông, hiệu ứng) **bắt buộc** có sẵn phương án cận cảnh / chèn / cắt ngang, viết ngay lúc lập kế hoạch, và phải giữ nguyên ý truyện của câu (không đổi sang cảnh khác).
- Nhãn hình đọc được (0.2.0, phần A): công cụ chép `[KHÔNG GIAN]` vào cột Nền, `[DẤU HIỆU …]`, `[NHỊP]`, `[THOẠI THUẦN]` vào cột Hình. Cảnh có `[DẤU HIỆU]` là cảnh chìa khoá: vật dấu hiệu chiếm phần lớn khung khi cắt. Cảnh `[THOẠI THUẦN]` dùng khung mặt hoặc nhịp lặng.
- Nhãn hợp đồng hình (0.3.0): `[Ý: …]` và `[GIỮ: …]` chép vào cột Hình (đầu cảnh), `[B: …]` vào cột Dự phòng; trong `KE_HOACH_DUNG_CANH` thì `[Ý]` thành "Ý phải toát lên" và `[B]` thành "Dự phòng". Cảnh 🟡 và 🔴 trong phiếu `PHIEU_DUNG_DUOC_TAP<n>.md` ghi tình trạng "Ghép" hoặc "Thiếu".
- Đoạn `[SHORT]` theo `references/shorts.md` của plugin 3D: mở đầu → thân → khung dừng + câu hỏi mở; không cắt thẳng từ video dài.
- Plugin 3D đọc thẳng file này ở phase 2 để lập `plan.txt` (khi plugin đã có công cụ nhập). Sửa lời thì sửa cả kế hoạch cảnh.
- Khung bảng sinh bằng công cụ: `python <skill>/tools/ke_hoach_canh.py --script <KICH_BAN.md> [--words <timeline/words.json>] [--tpm 159]`, rồi điền cột Hình, Góc máy, Tình trạng, Dự phòng.

## D. Cú giật và khoảng lặng

Tèo duyệt 23/12/2026. **Vì sao:** cả ba cú giật tập 4 đều có lời đè lên tiếng đập, hai cú còn bị nói và cho thấy trước; lời chiếm 69% thời lượng, chỉ 7 chỗ lặng từ 2 giây. Lỗi nằm ở lúc viết, khâu dựng không cứu được. Các con số dưới đây là mức đề xuất, chưa kiểm chứng qua video đã đăng; có số liệu thì sửa.

### 1. Sáu điều khi viết
1. **Không gọi tên thứ sắp hiện ra** trong 8 giây trước cú giật (khoảng 21 tiếng, tính cả chỗ lặng). Lời chỉ kể điều nhân vật đang tưởng.
2. **Để trống lời ở cú giật.** Lặng ít nhất 1 giây trước và 1 giây sau. Câu hay nhất đặt sau đó, trong bóng tối. Ngoại lệ duy nhất là kiểu `giọng`: chính câu nói là cú giật.
3. **Khoảng lặng là một dòng riêng**, và tính vào độ dài: 4–6 giây mỗi phút phim (tập 15 phút: 60–90 giây, bớt khoảng 160–240 tiếng).
4. **Viết việc làm, không viết cảm giác.** "Chăn chỉ phập phồng một bên" dựng được; "mẹ sợ lạnh người" thì không.
5. **Gieo sự bình thường trước.** Tả một khung quen, về sau quay lại đúng khung đó và đổi một thứ.
6. **Mỗi tập khoảng 3 cú thật và 1–2 cú hụt**, các cú thật cách nhau ít nhất 60 giây. Sau cú hụt, cú thật tới trong 1–10 giây.

Nguồn sợ chọn theo `1-phong-cach.md` phần F. Dùng niềm tin dân gian thì phải có thật (`kho/dieu-kieng.md`), không tự đặt luật ma mới. Hai chỗ sợ liền nhau cách nhau tối đa khoảng 4 phút.

### 2. Ba nhãn
| Nhãn | Nghĩa | Bám vào |
|---|---|---|
| `[GIEO: ai ở đâu, đèn ở đâu]` | khung quen cần nhớ | cảnh ngay trước nhãn |
| `[GIEO lặp: thứ đã đổi]` | quay lại khung gieo gần nhất, chỉ đổi một thứ (`[GIEO lặp 1: …]` để gọi khung thứ nhất) | cảnh ngay trước nhãn |
| `[HỤT: tiếng gì, nhìn ra thì thấy gì]` | doạ hụt | khoảng lặng ngay sau nhãn |
| `[GIẬT: kiểu \| vật: … \| tưởng: …]` | cú giật thật, đánh đúng chỗ đặt nhãn | khoảng lặng ngay sau nhãn (kiểu `giọng`: câu nói ngay sau nhãn) |

- **kiểu:** `mặt`, `tay`, `tiếng` (có tiếng đập) `im` (hình hiện ra, mọi tiếng tắt) hoặc `giọng` (0.5.1).
- **Kiểu `giọng`:** thứ gây sợ là một câu nói (tiếng gọi ngoài cổng, lời đáp của người không có ở đó). Lặng ít nhất 2 giây, nhãn, rồi **một câu ngắn ngay dòng dưới**, rồi lặng ít nhất 1 giây. Không có tiếng đập, không có tiếng nào khác, không dùng `tối`. `vật` ghi tên giọng đó (`vật: tiếng ông`); hình đứng yên ở chỗ người nghe đang nhìn, không cho thấy ai nói.
- **vật:** tên thứ gây sợ, đúng chữ sẽ nói trong lời; nhiều tên thì cách bằng dấu phẩy (`vật: mặt nó, gương mặt`). Phải là vật lớn như mọi dấu hiệu (phần A mục 1).
- **tưởng:** người xem đang tưởng điều gì. Bên dựng dùng nó để cho máy nhìn sai chỗ trước.
- Thêm `| tối: 1s` nếu muốn cắt đen 1 giây sau cú đập.
- `[GIẬT]` thay cho `[DẤU HIỆU giật: …]` và cho cách ghi cũ `> GIẬT. …`, `(giật)`. Không cần `[Ý]`; vật 🟡 hoặc 🔴 vẫn cần `[B: …]`.
- `[DẤU HIỆU gieo]` là gieo **vật**; `[GIEO]` là gieo **khung hình**.

### 3. Mẫu
```
*(chậm)* Đêm ấy mẹ nằm nghe mãi. //
> LẶNG 5s. Buồng tối, một người thở.
[GIEO: hai mẹ con nằm chung chăn, đèn dầu bên phải]
[HỤT: cửa kẹt, ngoài cửa không có ai]
> LẶNG 4s. Chỗ nằm bên cạnh trống không.
[GIẬT: mặt | vật: mặt nó, gương mặt | tưởng: nó ra ngoài rồi | tối: 1s]
> LẶNG 1,5s.
*(nó, thì thầm)* "Mẹ ngủ chưa?" //
```
Kiểu `giọng`:
```
> LẶNG 3s. Cổng cài then, sân vắng.
[GIẬT: giọng | vật: tiếng ông | tưởng: ngoài cổng không có ai]
*(ông, rất nhỏ)* "Mở cổng cho ông." //
> LẶNG 2s. Cổng vẫn cài then.
```

### 4. Bên dựng nhận gì
`ke_hoach_canh.py` tự chuyển, không chép tay:

| Kịch bản | Kế hoạch cảnh và `plan.txt` |
|---|---|
| `> LẶNG Ns` | một cảnh không lời dài N giây, neo `+giây` |
| `[GIEO]`, `[GIEO lặp]` | nhớ số cảnh; cảnh lặp ghi `lap=` |
| `[HỤT]` | `scare=hut@0.8` và một tiếng thật |
| `[GIẬT]` | `scare=face\|hand\|sound\|im@0`, `so=<vật>`, `den=<giây>` |
| `[GIẬT: giọng …]` | `scare=giong@0` trên cảnh của chính câu nói đó (cần plugin 3D từ 7.3.1) |
| `[VỌNG: ai]` | `giong=xa` trên cảnh của chính câu đó, hình giữ ở người nghe (`5-giong.md`; cần plugin 3D từ 7.4.0) |
| `tưởng:` | cột Góc máy: nhìn sai chỗ trước |

Plugin 3D (từ 7.3.0) kiểm lại bằng luật C12 trên giọng thật.

### 5. Cổng
`python kich-ban/cong-cu/soat_giat.py <kịch bản>`, chạy trước khi gửi bản đọc và trước khi thu giọng. Phải `RESULT ok`. Dòng XEM thì tự soát bằng mắt. Máy chỉ so chữ và đếm giây ước tính: nó không biết cú giật có đáng sợ hay không, cũng không biết vật bị nhắc bằng tên khác.
**Dựng thử cú giật đầu tiên** cho Tèo xem rồi mới dựng cả tập (điểm dừng duyệt b).
