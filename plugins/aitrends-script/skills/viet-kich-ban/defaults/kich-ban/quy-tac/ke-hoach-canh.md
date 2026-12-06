# Kế hoạch cảnh (tự sinh sau khi khoá kịch bản)

- Khoá kịch bản xong thì sinh `research/<chu-de>/KE_HOACH_CANH.md`, cùng mẫu bảng tập "mẹ dọa": `| # | Mốc | Giây | Nền | Hình | Góc máy | Tình trạng | Dự phòng |`, chia theo đoạn, kèm bảng góc máy mới và bảng "Còn thiếu hoặc phải ghép".
- Một cảnh một câu hoặc một cụm lời; 16–21 cảnh mỗi phút. Cảnh không có lời (tên video, khoảng lặng) ghi rõ "không lời".
- Trước khi có giọng: điền "Giây" theo ước tính 210 tiếng/phút. Có giọng thật: điền lại "Mốc" và "Giây" theo mốc chữ đo được.
- Ghi các đoạn `[SHORT]` vào cột Hình của cảnh đầu và cảnh cuối mỗi đoạn.
- Plugin 3D đọc thẳng file này ở phase 2 để lập `plan.txt` (khi plugin đã có công cụ nhập). Sửa lời thì sửa cả kế hoạch cảnh.
- Khung bảng sinh bằng công cụ: `python <skill>/tools/ke_hoach_canh.py --script <KICH_BAN.md> [--words <timeline/words.json>]`, rồi điền cột Hình, Góc máy, Tình trạng, Dự phòng.
- Nhạc (4.3.0): chỉ ở mở đầu, cao trào, bước ngoặt, kết; mỗi chỗ ghi một từ lý do (cột Hình: `nhạc=cao trào`). Các cảnh khác ghi `nhạc=tắt`.
- Truyện ma / bí ẩn: 2–3 cảnh `scare=mặt|tay|tiếng` ở chỗ lộ bí mật, cách nhau ≥ 60 giây, mỗi cảnh có 8–10 giây không nhạc ngay trước. Cảnh `scare` là cảnh làm tay, vật gây sợ chiếm ≥ 40% khung hình khi cắt.
- Cột Dự phòng: mọi cảnh rủi ro (cảnh khó, vật mảnh, đám đông, hiệu ứng) có sẵn phương án cận cảnh / chèn / cắt ngang, viết ngay lúc lập kế hoạch.
- Đoạn `[SHORT]` theo `references/shorts.md` của plugin 3D: mở đầu → thân → khung dừng + câu hỏi mở; không cắt thẳng từ video dài.
