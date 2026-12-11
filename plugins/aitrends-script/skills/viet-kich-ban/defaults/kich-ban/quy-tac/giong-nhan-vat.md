# Giọng nhân vật: Tèo thu tất cả, mình chỉ xử lý âm thanh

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

## Khoá người nói và phân biệt vai (Tèo chốt 2026-12-11, rút từ tập 2)
- Tên người nói chốt trước khi thu, một lần, trong `NGUOI_NOI.txt` (sinh bằng `tools/lam_sach.py`); tên bằng `speaker` trong `channel/cast.js` hoặc file vai của dự án. Tập 2 đổi "THẰNG BẠN" thành "TÍ" sau khi thu nên phải chạy lại `own_voice`.
- Chỉ đưa `KICH_BAN_SACH.md` vào `own_voice`: ở đó `*(...)*` đã thành `(...)` (ghi chú giọng, không đọc thành chữ) và nhãn dựng hình đã bỏ. Ghi chú đừng mở đầu bằng chữ viết hoa không phải tên vai (ví dụ "(Máy lia…)"), vì own_voice hiểu chữ hoa đầu là người nói.
- Hai vai trẻ con xưng hô khác nhau trong lời đọc và thoại (ví dụ "bạn" và "thằng kia"), không gọi chung "thằng bé"; mỗi vai một đặc điểm hình dáng lớn (xem `quy-tac/hinh-doc-duoc.md` mục 5).
- Câu ngắn dễ bị Whisper nghe nhầm ("Dạ" thành "Cha/trả" ba lần ở tập 2), tên riêng: ghi vào `TU_DE_NHAM.txt` trước khi chạy, rồi soát đúng những chỗ đó trong `whisper.json`.
- Vấp khi thu: nói "đọc lại" rồi đọc lại cả câu.

## Hướng dẫn thu cho Tèo

1. Diễn đúng cảm xúc của vai, đừng cố bắt chước giọng nữ hay giọng trẻ con cho thật giống. Đổi chất giọng một chút (mẹ thấp và chậm, Tí nhanh và cao, ma nhẹ không hơi) là đủ, phần xử lý sẽ làm rõ thêm.
2. Hét và thì thào thu thành đoạn riêng, để mình chồng lên lời kể.
3. Thu 2 bản cho các câu quan trọng, nhất là lời mẹ dọa.
4. Tốc độ thật của Tèo: ~145 tiếng/phút khi đọc thường, ~135 tiếng/phút khi diễn cảm đầy đủ. Viết kịch bản theo 135–145, đừng theo 210 (số 210 là của TTS).

## Việc cần làm khi áp dụng

- Thêm cột "vai" và "ghi chú diễn" vào kế hoạch cảnh (KE_HOACH_CANH.md) của từng tập, để thu theo vai.
- Pipeline (own_voice.py) cần thêm trường vai cho từng cụm câu và chuỗi xử lý riêng cho từng vai.
- Không chạy xử lý nặng khi đang render (GPU 6 GB). Phần xử lý này chạy trên CPU nên nhẹ.

## Nguồn

Bàn ngày 2026-12-06. Bối cảnh: [[own-voice-lanh-style]]. Lời mẹ dọa là xương sống của series nên vai mẹ quan trọng nhất.
