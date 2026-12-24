# 5. Giọng: Tèo thu tất cả, mình chỉ xử lý âm thanh

Chốt ngày 2026-12-06. Gọi lại khi Tèo nói: "giọng nhân vật", "giọng ma", "giọng mẹ", "thu nhiều vai", "biến tấu giọng", "xử lý giọng".

## Quyết định

- **Tèo tự thu mọi giọng**: người kể, mẹ, Tí, ma, hàng xóm, kể cả giọng nữ và giọng trẻ con.
- **Không dùng TTS và không dùng voice conversion** cho video giọng Tèo. Lý do: mục tiêu của kênh là bớt "máy" (kiểu @lanhvcl), và TTS tiếng Việt hiện có (VieNeu) không điều khiển được cảm xúc, không hét được.
- **Mình (Claude) chỉ xử lý âm thanh sau khi thu**: biến giọng Tèo thành giọng ma, giọng vọng, giọng thì thào, v.v.
- Voice conversion (Seed-VC, RVC, với giọng nữ preset của VieNeu làm đích) đã bàn và **gác lại**. Chỉ mở lại khi Tèo yêu cầu. Nếu mở lại thì phải thử trước một câu mẹ, ba bản (đổi pitch/formant, VC với giọng nữ VieNeu, VC với giọng người quen cho phép), để Tèo nghe rồi chọn.

## Bảng xử lý theo vai

Các thông số là điểm khởi đầu. Chỉnh theo tai của Tèo, đừng coi là cố định.

| Vai / tình huống | Xử lý | Ghi chú |
|---|---|---|
| Người kể | Giữ nguyên, chỉ lọc nhẹ (SNR ~42 dB, lọc nhẹ là đủ) | Không động vào |
| Ma, thứ dưới ao | Hạ pitch nhẹ, nhân đôi một lớp lệch vài chục ms, reverb ẩm, cắt bớt tần số cao, có thể thêm tiếng nước | Rợn nhờ vẫn là giọng người |
| Giọng vọng từ xa, qua cửa, qua điện thoại | EQ, reverb, giảm âm lượng | Không cần giọng mới |
| Thì thào, giọng trong đầu | Nén mạnh, đẩy sát tai, thêm hơi thở | Whisper (Whisper small) bỏ sót đoạn thì thào do VAD, nên phải gắn tay mốc thời gian vào whisper.json |
| Hét | Giảm gain khi thu, xử lý chống vỡ tiếng, thêm độ dày; có thể chồng thêm SFX miễn bản quyền | Tèo tự hét, không dùng TTS |
| Mẹ, Tí (khác giới/tuổi với Tèo) | Chỉ xử lý nhẹ, nếu cần. Đổi pitch/formant ít (khoảng 2–3 semitone) vẫn nghe ổn; đổi nhiều dễ thành robot | Cái làm nên vai là cách diễn của Tèo |

## Cách gắn nhãn trong kịch bản

Mỗi câu có nhãn vai ở đầu, kèm một dòng ghi chú diễn:

```
[NGƯỜI KỂ] Bạn đứng bên bờ ao, nước đen như mực.
[MẸ] (thấp, chậm, lạnh, không quát) Còn ra ao nữa là mẹ cho ma bắt.
[TÍ] (nhanh, cao, sợ) Tèo ơi, mày có nghe thấy không?
[MA] (rất nhẹ, gần như không hơi, kéo dài) Về đây...
```

Nhãn: `[NGƯỜI KỂ]`, `[MẸ]`, `[TÍ]`, `[MA]`; thêm vai khác theo truyện. Ghi chú diễn để trong ngoặc.

## Lời nhân vật và lời vọng (0.5.3, từ nhận xét của Tèo về "Cái thước của ông", 24/12/2026)
- **Câu trong ngoặc kép do chính nhân vật nói**, người kể không đọc hộ. Muốn người kể giữ lời thì viết gián tiếp, bỏ ngoặc kép ("bác bảo chú nằm im"). `lam_sach.py` in dòng XEM cho mỗi câu trong ngoặc kép được giao cho người kể; Tèo cố ý thì để nguyên.
- **`[VỌNG: ai]`**: câu nhân vật nhớ lại hoặc nghe trong đầu, lời của người đã khuất. Đặt ngay trước câu nói; câu đó thành một cảnh riêng, bên dựng tự làm giọng xa, đuôi vang dài. Hình giữ ở người đang nghe, không cho thấy người nói mở miệng.
- Không dùng cho hồi tưởng dựng thành cảnh có người nói trong hình, và không dùng cho người nói thật ở xa hay sau cánh cửa.
```
[VỌNG: ông]
*(ông, chậm)* "Đo xong thì cất thước đi." //
```
- Gọi được cùng cú giật bằng giọng: `[GIẬT: giọng | …]`, dòng dưới là `[VỌNG: ông]`, rồi tới câu nói.
- Máy chỉ thấy câu có ngoặc kép. Lời nhân vật viết lẫn trong lời kể mà không có ngoặc thì phải tự soát.

## Khoá người nói và phân biệt vai (Tèo chốt 2026-12-11, rút từ tập 2)
- Tên người nói chốt trước khi thu, một lần, trong `NGUOI_NOI.txt` (sinh bằng `tools/lam_sach.py`); tên bỏ dấu trùng mã vai trong bảng `VAI` của `engine/nguoi25d/net25d.js` (BÀ TƯ = `ba_tu`); tên khác thì khai `# VAI BÉ = ban9` hoặc `# VAI RADIO = không hình`. Tập 2 đổi "THẰNG BẠN" thành "TÍ" sau khi thu nên phải chạy lại `own_voice`.
- Chỉ đưa `KICH_BAN_SACH.md` vào `own_voice`: ở đó `*(...)*` đã thành `(...)` (ghi chú giọng, không đọc thành chữ) và nhãn dựng hình đã bỏ. Ghi chú đừng mở đầu bằng chữ viết hoa không phải tên vai (ví dụ "(Máy lia…)"), vì own_voice hiểu chữ hoa đầu là người nói.
- Hai vai trẻ con xưng hô khác nhau trong lời đọc và thoại (ví dụ "bạn" và "thằng kia"), không gọi chung "thằng bé"; mỗi vai một đặc điểm hình dáng lớn (xem `4-hinh.md` phần A mục 5).
- Câu ngắn dễ bị Whisper nghe nhầm ("Dạ" thành "Cha/trả" ba lần ở tập 2), tên riêng: ghi vào `TU_DE_NHAM.txt` trước khi chạy, rồi soát đúng những chỗ đó trong `whisper.json`.
- Vấp khi thu: nói "đọc lại" rồi đọc lại cả câu.

## Cổng giọng (20/12/2026, rút từ tập 3)
**Vì sao:** Whisper giấu lần đọc lại vào trong một "chữ" dài bất thường. Tập 3 báo "144/144 câu" mà còn 16 chữ dài hơn 2 giây, đúng những chỗ Tèo nghe thấy vấp; tập 2 cũng sót.
1. Chạy `python kich-ban/cong-cu/soat_giong.py <build_voice/...>`. Chữ dài hơn 1,5 giây là đỏ: nghe lại riêng đoạn đó. Đọc lặp thì cắt lần trước, giữ lần sau; lặng thừa thì rút. Làm việc này **trước** khi lập kế hoạch cảnh, vì mốc thời gian sẽ đổi.
2. Gửi giọng cho Tèo kèm **danh sách mốc nghi ngờ**, không chỉ gửi một tệp dài.
3. Chỗ lặng có chủ ý, chữ ngân có chủ ý: ghi vào `giong_chu_y.json` trong thư mục giọng (`{"cho_qua": [{"t": 196.0, "vi": "lặng sau bọt vỡ"}]}`). Khoảng `LẶNG` trong kịch bản tự được bỏ qua. Cặp vai Tèo đã nghe và chấp nhận thì ghi `"vai_qua": [["NARRATOR","BỐ"]]`.
4. **Hồ sơ vai**, chốt trước khi thu: `Vai | Tuổi | Cao độ đích | Tốc độ | Cách diễn | Xử lý`. Không dùng chung một mức xử lý cho hai vai.
   Tập 3: mẹ và bà Tư cùng +2 nửa cung; bà ra 133 Hz, người kể 132 Hz.
5. Cao độ trung vị sau xử lý của hai vai cùng nói trong một cảnh, và của mỗi vai nữ với người kể, phải cách nhau ít nhất 3 nửa cung. Đạt số này mới chỉ là điều kiện cần: nghe ra đúng tuổi, đúng giới vẫn do tai Tèo quyết.
6. Tèo duyệt **một câu mẫu mỗi vai** trước khi xử lý cả tập.
- Mẹ khoảng 40 tuổi. Bà Tư là phụ nữ lớn tuổi. Tèo chọn **B, đổi giọng bằng phần mềm** (20/12/2026) để thử một câu mỗi vai. Đã gửi mẫu, **chờ Tèo nghe**. Máy chép lời (Whisper medium, số chữ sai, gốc / đổi giọng Chatterbox / chỉnh mạnh): mẹ 3 / 10 / 6 trên 27, bà Tư 6 / 7 / 9 trên 18. Chatterbox không học tiếng Việt nên méo chữ; kéo chậm 0,65 trước khi đổi thì đỡ hơn. Mã và mẫu: `D:/aitrends-3d-studio-vn/build_voice/me-doa-3/thu_doi_giong/`.

## Hướng dẫn thu cho Tèo

1. Diễn đúng cảm xúc của vai, đừng cố bắt chước giọng nữ hay giọng trẻ con cho thật giống. Đổi chất giọng một chút (mẹ thấp và chậm, Tí nhanh và cao, ma nhẹ không hơi) là đủ, phần xử lý sẽ làm rõ thêm.
2. Hét và thì thào thu thành đoạn riêng, để mình chồng lên lời kể.
2b. Chỗ `> LẶNG`: cứ đọc liền, máy tự chèn khoảng lặng. Câu ngay sau `[GIẬT]` thu riêng, nhỏ và sát mic (`4-hinh.md` phần D). Câu của `[GIẬT: giọng]` cũng thu riêng: tiếng vọng từ ngoài cổng thì đứng sau cánh cửa khép mà đọc, đừng gằn giọng.
3. Thu 2 bản cho các câu quan trọng, nhất là lời mẹ dọa.
4. Tốc độ thật của Tèo: tập 1 đo 145, tập 4 đo 155 tiếng/phút kể cả chỗ lặng. Đó là lúc thu, chưa chỉnh. Tính độ dài theo 159: tốc độ sau khi chỉnh ở mức 2 (`CAU_HINH.md`). Khi thu cứ đọc tự nhiên, không cần cố đọc nhanh.
5. Nhận bản thu là so với kịch bản ngay, báo câu thiếu trước khi dựng (tập 4 thiếu một câu, tới lúc cắt mới biết).

## Việc cần làm khi áp dụng

- Thêm cột "vai" và "ghi chú diễn" vào kế hoạch cảnh (KE_HOACH_CANH.md) của từng tập, để thu theo vai.
- Pipeline (own_voice.py) cần thêm trường vai cho từng cụm câu và chuỗi xử lý riêng cho từng vai.
- Không chạy xử lý nặng khi đang render (GPU 6 GB). Phần xử lý này chạy trên CPU nên nhẹ.

## Nguồn

Bàn ngày 2026-12-06. Bối cảnh: [[own-voice-lanh-style]]. Lời mẹ dọa là xương sống của series nên vai mẹ quan trọng nhất.
