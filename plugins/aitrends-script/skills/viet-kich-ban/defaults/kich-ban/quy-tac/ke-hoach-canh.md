# Kế hoạch cảnh (tự sinh sau khi khoá kịch bản)

- **Tèo chốt 2026-12-10:** khi Tèo yêu cầu "viết kịch bản chi tiết" thì làm luôn **kế hoạch dựng cảnh chi tiết** cùng lượt, không chờ nhắc: `KE_HOACH_DUNG_CANH_TAP<n>.md` (mỗi cảnh khoảng 10s; có Lời, Ý phải toát lên, Diễn theo giây, Máy/âm, Tình trạng, Dự phòng; hình phải truyền được ý nghĩa của câu, không chỉ minh hoạ sự việc) và bảng chuẩn cho plugin `KE_HOACH_CANH_TAP<n>.md` sinh từ file chi tiết. Gửi cả ba file cho Tèo.

- Khoá kịch bản xong thì sinh `research/<chu-de>/KE_HOACH_CANH.md`, cùng mẫu bảng tập "mẹ dọa": `| # | Mốc | Giây | Nền | Hình | Góc máy | Tình trạng | Dự phòng |`, chia theo đoạn, kèm bảng góc máy mới và bảng "Còn thiếu hoặc phải ghép".
- Một cảnh một câu hoặc một cụm lời; 16–21 cảnh mỗi phút. Cảnh không có lời (tên video, khoảng lặng) ghi rõ "không lời".
- Trước khi có giọng: điền "Giây" theo ước tính tốc độ giọng của video (`--tpm`). Có giọng thật: điền lại "Mốc" và "Giây" theo mốc chữ đo được.
- Ghi các đoạn `[SHORT]` vào cột Hình của cảnh đầu và cảnh cuối mỗi đoạn.
- Nhạc (4.3.0): chỉ ở mở đầu, cao trào, bước ngoặt, kết; mỗi chỗ ghi một từ lý do (cột Hình: `nhạc=cao trào`). Các cảnh khác ghi `nhạc=tắt`.
- Truyện ma / bí ẩn: 2–3 cảnh `scare=mặt|tay|tiếng` ở chỗ lộ bí mật, cách nhau ≥ 60 giây, mỗi cảnh có 8–10 giây không nhạc ngay trước. Cảnh `scare` là cảnh làm tay, vật gây sợ chiếm ≥ 40% khung hình khi cắt. Cảnh giật chỉ có tiếng hét khi kịch bản ghi rõ.
- Cột Dự phòng: mọi cảnh rủi ro (cảnh khó, vật mảnh, đám đông, hiệu ứng) **bắt buộc** có sẵn phương án cận cảnh / chèn / cắt ngang, viết ngay lúc lập kế hoạch, và phải giữ nguyên ý truyện của câu (không đổi sang cảnh khác).
- Nhãn hình đọc được (0.2.0, `hinh-doc-duoc.md`): công cụ chép `[KHÔNG GIAN]` vào cột Nền, `[DẤU HIỆU …]`, `[NHỊP]`, `[THOẠI THUẦN]` vào cột Hình. Cảnh có `[DẤU HIỆU]` là cảnh chìa khoá: vật dấu hiệu chiếm phần lớn khung khi cắt. Cảnh `[THOẠI THUẦN]` dùng khung mặt hoặc nhịp lặng.
- Nhãn hợp đồng hình (0.3.0): `[Ý: …]` và `[GIỮ: …]` chép vào cột Hình (đầu cảnh), `[B: …]` vào cột Dự phòng; trong `KE_HOACH_DUNG_CANH` thì `[Ý]` thành "Ý phải toát lên" và `[B]` thành "Dự phòng". Cảnh 🟡 và 🔴 trong phiếu `PHIEU_DUNG_DUOC_TAP<n>.md` ghi tình trạng "Ghép" hoặc "Thiếu".
- Đoạn `[SHORT]` theo `references/shorts.md` của plugin 3D: mở đầu → thân → khung dừng + câu hỏi mở; không cắt thẳng từ video dài.
- Plugin 3D đọc thẳng file này ở phase 2 để lập `plan.txt` (khi plugin đã có công cụ nhập). Sửa lời thì sửa cả kế hoạch cảnh.
- Khung bảng sinh bằng công cụ: `python <skill>/tools/ke_hoach_canh.py --script <KICH_BAN.md> [--words <timeline/words.json>] [--tpm 165]`, rồi điền cột Hình, Góc máy, Tình trạng, Dự phòng.
