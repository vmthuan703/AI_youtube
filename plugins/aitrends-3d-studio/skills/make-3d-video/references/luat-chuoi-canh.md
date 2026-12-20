# Luật chuỗi cảnh (20/12/2026, từ nhận xét của người dùng về Mẹ dọa tập 3)
Gốc lỗi: mọi phép kiểm chỉ xét từng cảnh, không xét cả chuỗi; và có cảnh bị ghi "không đạt" mà vẫn ra video. Đọc ở pha 2 và pha 3.
Cột "Kiểm": **máy** = đã có công cụ · **mắt** = phải xem và ghi lại · **chờ** = công cụ đang thiết kế chung với app Bàn dựng, trước mắt kiểm bằng mắt.

| # | Luật | Vì sao (tập 3) | Kiểm |
|---|---|---|---|
| C1 | **Giọng qua cổng trước khi lập kế hoạch:** `soat_giong.py` phải `RESULT ok`. "144/144 câu" không phải bằng chứng giọng sạch | 16 chữ dài hơn 2 giây giấu lần đọc lại | máy (`kich-ban/cong-cu/soat_giong.py`) |
| C2 | **Động tác chỉ "dễ dựng" khi đã có clip thử trên đúng kiểu nhân vật đang dùng.** Thiếu trong `MAU.*` thì thêm vào kit và thử trước khi lập kế hoạch | "ngoái lại" được xếp dễ theo người 3D cũ | mắt |
| C3 | **Động tác có số đếm cần đủ giây** (khoảng 2 giây mỗi lần); thiếu thì kéo dài bằng cảnh kế bên hoặc báo người dùng | ba lần ngoái đầu trong 3,8 giây | mắt |
| C4 | **Cảnh `ok:false` phải có lần soát lại `ok:true`, hoặc phương án dự phòng đã được soát, mới được dựng bản cuối.** Sửa xong mà chưa soát lại vẫn là chưa đạt | s052 bị ghi "trượt lên bậc" mà không có lần soát lại | chờ |
| C5 | **Cách thay làm đổi ý câu chuyện thì phải hỏi người dùng** (tên cảnh, câu lời, vì sao, 2 cách thay), không âm thầm đổi hình. Lỗi kỹ thuật (cắt đầu, thiếu sáng, tay xuyên đồ) thì tự sửa, không hỏi. **Gom câu hỏi theo đợt dựng** (khoảng 18 cảnh): ghi dần vào `story/gop_y.json`, trạng thái `hoi`, bằng `tools/bao_app.mjs hoi`; hết đợt mới báo người dùng một lần, họ trả lời hết rồi bấm gửi một lần. Còn mục `hoi` thì chưa dựng bản cuối | "ba bước lại ngoái đầu" không được đề xuất cách thay | máy ghi; mắt đối chiếu cảnh đã thay với danh sách hỏi |
| C6 | **Người đang nói mà thấy mặt thì miệng phải chạy theo mốc lời:** `mieng: MAU.mieng(info.globalT, '<VAI>')`. Cấm gõ tay khoảng thời gian; `MAU.noiMieng` chỉ dùng khi chưa có giọng | `noiTu` tối đa 0,22, ngưỡng mở miệng 0,22: 6 cảnh không bao giờ mở miệng | chờ; xem clip chuyển động của mọi cảnh thoại |
| C7 | **Mỗi cảnh ghi giờ trong ngày** (sáng, trưa, chiều xế, tắt nắng, đêm), lấy từ sổ theo dõi của kịch bản. Trời, cây, mặt người, nước và **ô sáng nhìn từ đáy nước** đổi cùng nhau | 9:12 chiều xế mà ô nước vẫn trắng như trưa | chờ; xếp các cảnh cùng giờ cạnh nhau mà xem |
| C8 | **Vật theo sổ theo dõi:** ai đang cầm, đã đưa chưa, đầy hay vơi. Vật chưa trao thì không có trong hình người nhận | bà Tư nhặt rau trước khi mẹ đưa | chờ; soát cột `props` trong `plan.txt` theo thứ tự |
| C9 | **Mỗi đoạn 10–30 giây ghi Mở, Đổi, Đóng trong kế hoạch.** Không quá 2 cảnh đồ vật liền nhau mà không có người hoặc thay đổi | 3:30–3:45 chỉ minh hoạ từng câu | mắt: đọc riêng cột hình |
| C10 | **Mỗi đoạn có một góc chủ đạo kèm lý do cảm xúc**, và một cảnh phá góc đó ở lúc chuyện đổi. Đẩy chậm cộng đứng yên tối đa 60% số cảnh (mức đề xuất, chưa thử trên video nào) | 181/198 cảnh là đẩy chậm hoặc đứng yên | chờ; đếm trong `plan.txt` |
| C11 | **Hồi tưởng phải dựng thành cảnh** khi kịch bản ghi `[HỒI TƯỞNG]`: tông màu riêng, đám đông bằng bóng người và đuốc. Không thay bằng ngõ trống | "cả làng đi tìm" thành ngõ trống và cái nón | mắt |

## Làm việc cùng app Bàn dựng
Chạy từ thư mục studio, P = `projects/<tập>`. App chỉ đọc; không mở app thì video vẫn dựng bình thường.
- **Trước khi sửa một tệp cảnh:** `node tools/bao_app.mjs dang --project P --canh s004,s007 --viec "sửa góc máy" --lo <lô>`. Xong lô: `xong --project P --lo <lô>`.
- **Tự động:** `render.mjs` ghi `build/ban_dung/truc_tiep/` mỗi lần chụp, kiểm chuyển động hay dựng: cảnh đang vẽ và một ảnh rộng 480 px cho mỗi cảnh. App chỉ dùng ảnh nhỏ này.
- **Góp ý tới lúc đang làm:** `dang` và `xong` in ra số góp ý đang chờ. Đọc bằng `doc --project P`, xử lý trước khi sang cảnh kế tiếp. Người dùng trả lời câu hỏi C5 thì câu trả lời cũng nằm ở đây.
- **Hỏi theo C5:** `node tools/bao_app.mjs hoi --project P --canh s052 --vi "vì sao hỏng" --cach "cách 1" --cach "cách 2" --lo <lô> --anh build/stills_<lô>/<ảnh>`. Dựng tiếp các cảnh khác của đợt, không dừng chờ từng câu. Hết đợt, phiên chính báo một lần: có mấy câu, cảnh nào; người dùng không mở app thì gửi cả danh sách vào khung chat. Nhận đủ câu trả lời rồi mới sửa, trong một lượt.

Hai luật chạm kịch bản (C8, C11) theo `kich-ban/quy-tac/logic-va-hoi-tuong.md`. Thấy lỗ hổng logic trong kịch bản đã thu thì báo người dùng, không tự sửa lời.
