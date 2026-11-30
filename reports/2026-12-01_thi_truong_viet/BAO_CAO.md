# Chuyển sang video tiếng Việt: video nào thắng, chủ đề nào nên làm (01/12/2026)

## Nguồn dữ liệu
| Nguồn | Nội dung | Cỡ mẫu |
|---|---|---|
| Nhánh `research/reports` (market_watch, tự chạy hằng ngày) | Thị trường What-If × Mỹ, tuần W48 (23–29/11) | 218 kênh, 1.580 video dài, 59 kênh theo dõi |
| Thu thập mới hôm nay (`tools/collect_vi.py`) | Trang tìm kiếm YouTube tiếng Việt (hl=vi, gl=VN), video đăng năm nay, dài 4–20 phút, 36 truy vấn / 6 nhóm | 543 video (538 tựa tiếng Việt), 90 kênh |
| Ghi chú cũ | Nghiên cứu ngách 13/11 và 22–23/11 (thư mục gốc đã mất cùng bản clone cũ; còn lại kết luận) | — |

Giới hạn: dữ liệu tiếng Việt là **một lần chụp** từ kết quả tìm kiếm (thiên về video đang được đề xuất), không có ngày tạo kênh (chỉ có số sub). Lượt xem làm tròn theo YouTube ("1,2 Tr").

## 1. Thị trường tiếng Anh: video nào đang thắng (W48)
- Cửa vẫn mở: 497 video ≥ 100k; **15 kênh dưới 6 tháng** có video ≥ 1 triệu (Born in Lore 32 ngày 5,6M; ConChaser 3,3M; Jeremy Bearimy 2M; Miko 1,7M).
- Chủ đề thắng: **nhìn thấy thông tin ẩn của người khác** (ai thích bạn, crush thích bạn bao lâu, IQ, xếp hạng, số con), **siêu năng lực ×N** (IQ 10.000, phản xạ 100×, lành vết thương 100×), **người cuối cùng / tái sinh với ký ức / sống 1.000 năm**, **zombie + bạn là bệnh nhân số 0**, **kẹt trong hầm với crush**.
- Tiêu đề thắng: bắt đầu "What If You", có "Could", có con số, ngắn ≤ 45 ký tự; VIẾT HOA để nhấn lại *kém* hơn (lift 0,4).

## 2. Thị trường tiếng Việt: phát hiện chính
**Một làn sóng What-If tiếng Việt vừa mở trong ~30 ngày qua, và kênh rất nhỏ đang thắng.**

| Nhóm | Video (tựa Việt) | ≥ 100k | ≥ 1M | Trung vị view |
|---|---|---|---|---|
| What-If ("Nếu bạn…", "Sẽ ra sao nếu…") | 264 | 35 (25 trong ≤ 60 ngày) | 1 | — |
| Hoạt hình kể chuyện | 63 | 23 | 6 | 47k |
| Sinh tồn (zombie, 30/100 ngày) | 91 | 30 | 1 | 41k |
| Học đường / tình cảm | 44 | 17 | 2 | 25k |
| Lịch sử / cổ tích | 54 | 17 | 2 | 13k |
| Cơ thể / khoa học | 86 | 15 | 2 | 0,6k |

**41 video ≥ 100k trong 90 ngày đến từ kênh dưới 50k sub.** Nổi bật:

| View | Tuổi video | Sub kênh | Kênh | Tiêu đề |
|---|---|---|---|---|
| 1,48M | 14 ngày | 18k | Giáo Sư Bút | Sẽ Ra Sao Nếu Bạn Kẹt Dưới Hầm 3 Tháng Với Crush? |
| 1,37M | 9 ngày | 4k | Phía Sau Cổ Tích | Cám Kể Lại Tấm Cám: Tôi Mới Là Người Bị Hại? |
| 507k | 11 ngày | 918 | Nếu Như Bạn | Nếu Bạn Nhìn Thấy Chiều Cao Tương Lai Của Mọi Người? |
| 449k | 21 ngày | 6k | Chíp Siêu Năng | Nếu Bạn Thấy Được Ai Đang Thích Mình Thì Sẽ Ra Sao? |
| 440k | 7 ngày | **60** | Tám Bay | Nếu crush cảm nhận được mọi thứ bạn làm trên cơ thể |
| 286k | 21 ngày | 3k | Não To | Nếu Như Thiên Tài IQ 1000 Đối Đầu Một Kẻ IQ 1000 Độc Ác? |
| 256k | 30 ngày | 4k | Giao Thức Ngày 30 | Nếu BẠN Bị Nhốt 30 Ngày Trong Circle K Giữa Đại Dịch Zombie? |
| 244k | 14 ngày | 6k | MinHee What if | Nếu Bạn Nhìn Thấy Được Ai Là Vợ Tương Lai Của Mình Thì Sao |
| 218k | 14 ngày | 3k | Kang sinh tồn | Zombie Bùng Phát: 30 Ngày Kẹt Trên Tầng 21 Chung Cư |
| 164k | 12 ngày | 2k | Bin Giả Tưởng | Sẽ Ra Sao Nếu Bạn Sinh Ra Với IQ Vô Cực? |

Đọc số liệu:
- Phần lớn là **bản Việt hoá của chủ đề đã thắng bên Anh** (crush, IQ, người cuối cùng, hầm với crush). Đã có ít nhất 8 kênh Việt cùng làm, nên **cửa sổ này sẽ đông nhanh** như làn sóng What-If tiếng Anh tháng 10–11. Nghiên cứu 23/11 xếp tiếng Việt cuối bảng (28 điểm). Ở mẫu hôm nay, 25/35 video What-If ≥ 100k đăng trong 60 ngày gần nhất, nên rất có thể làn sóng chỉ mới hình thành sau đợt đó.
- **Bản địa hoá thắng:** zombie ở Circle K, quán net, chung cư tầng 21; cổ tích kể từ góc nhìn phản diện (1,37M sau 9 ngày, kênh 4k sub).
- **Nên tránh:** khoa học cơ thể (trung vị 0,6k), Minecraft và anime (dùng IP của người khác), truyện Trung vietsub (định dạng khác), cổ tích cho bé (cụm trẻ em, khán giả lệch: xem ghi chú 13/11).

## 3. Đề xuất chủ đề (theo thứ tự nên làm)
**Nhóm A: chủ đề đã thắng cả hai thị trường, làm ngay trong 2–3 tuần tới**
1. **Nếu bạn nhìn thấy thời gian sống còn lại của mọi người.** EN thắng; VN 182k. Kênh đã có sẵn kịch bản "đồng hồ tử thần" của EP01 Trunks.
2. **Kẹt 30 ngày ở [nơi] với crush.** VN 1,48M. Đổi nơi: thang máy chung cư, ký túc xá, xe khách Tết.
3. **Nếu bạn nhìn thấy ai đang thích mình** (đã đông, nên chọn góc khác): crush thích bạn bao lâu (EN 1,67M), nhìn thấy độ thiện cảm % trên đầu mọi người.
4. **Nếu bạn có IQ vô cực nhưng phải giấu ở trường.** VN 121k–164k, EN 565k.
5. **Người cuối cùng trên Trái Đất / chỉ còn tớ và cậu.** VN 206k–328k, EN 522k.

**Nhóm B: chủ đề bản địa, ít bị chép, hợp 3D Studio 3.0**
6. **Zombie 30 ngày kẹt ở nơi người Việt quen thuộc:** Circle K, quán net, chung cư, trường học, chợ, xe buýt. Đã thắng 3 lần (120k–256k). Hợp bộ `act3` mới (bò, trèo tường, kéo lê) và `T.topic.ruinedCity`.
7. **What-If × cổ tích:** "Nếu bạn là Cám/Thạch Sanh/Sơn Tinh với siêu năng lực…". Ghép hai định dạng đang thắng (1,37M), chưa ai làm theo kiểu What-If.
8. **Học đường Việt + năng lực:** thi THPT, lớp chọn, crush cùng bàn (VN học đường trung vị 25k, EN romance thắng 55%).

**Tiêu đề tiếng Việt:** "Nếu Bạn…" hoặc "Sẽ Ra Sao Nếu Bạn…", ≤ 60 ký tự, có con số hoặc người thứ hai (crush, vợ tương lai), dấu "?" ở cuối.

## 4. Việc cần làm trước khi chuyển
| Việc | Vì sao |
|---|---|
| **Giọng đọc tiếng Việt** | Chatterbox và Kokoro hiện không có tiếng Việt (theo hiểu biết của mình, cần kiểm tra lại). Cần thử vài TTS tiếng Việt chạy máy (họ XTTS/F5 tinh chỉnh tiếng Việt) và một phương án Edge TTS vi-VN. So bằng một đoạn 30 giây, chọn theo tai bạn |
| **Font có dấu tiếng Việt** | Kiểm tra Fredoka/Nunito/Playfair hiển thị đủ dấu trên chữ trong video |
| **Kênh mới hay kênh cũ** | Nên mở **kênh mới tiếng Việt**, không đổi ngôn ngữ kênh hiện tại (đổi ngôn ngữ làm lệch khán giả mà YouTube đã học) |
| **Bối cảnh** | Bối cảnh Mỹ vẫn dùng được (khán giả Việt quen What-If bản Mỹ), nhưng các chủ đề nhóm B cần bối cảnh Việt: cửa hàng tiện lợi, quán net, chung cư, lớp học Việt |
| **Theo dõi hằng ngày** | Thêm ô "What-If × Việt Nam" vào `config/markets.json` để market_watch tự theo dõi 15 kênh Việt ở bảng trên |
