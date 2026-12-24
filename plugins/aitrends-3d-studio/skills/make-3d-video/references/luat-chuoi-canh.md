# Luật chuỗi cảnh (20/12/2026, từ nhận xét của người dùng về Mẹ dọa tập 3)
Gốc lỗi: mọi phép kiểm chỉ xét từng cảnh, không xét cả chuỗi; và có cảnh bị ghi "không đạt" mà vẫn ra video. Đọc ở pha 2 và pha 3.
Cột "Kiểm": **máy** = `tools/canh_bao.py` tự đo, ghi `story/canh_bao.json` (app Bàn dựng đọc tệp này) · **mắt** = phải xem và ghi lại. "Chặn" = còn mục này thì không dựng bản cuối.

| # | Luật | Vì sao (tập 3) | Kiểm |
|---|---|---|---|
| C1 | **Giọng qua cổng trước khi lập kế hoạch:** `soat_giong.py` phải `RESULT ok`. "144/144 câu" không phải bằng chứng giọng sạch | 16 chữ dài hơn 2 giây giấu lần đọc lại | máy, chặn: đọc kết quả của `kich-ban/cong-cu/soat_giong.py`; giọng đổi sau lần soát là phải soát lại |
| C2 | **Động tác chỉ "dễ dựng" khi đã có clip thử trên đúng kiểu nhân vật đang dùng.** Thiếu trong `MAU.*` thì thêm vào kit và thử trước khi lập kế hoạch | "ngoái lại" được xếp dễ theo người 3D cũ | mắt |
| C3 | **Động tác có số đếm cần đủ giây** (khoảng 2 giây mỗi lần); thiếu thì kéo dài bằng cảnh kế bên hoặc báo người dùng | ba lần ngoái đầu trong 3,8 giây | mắt |
| C4 | **Cảnh `ok:false` phải có lần soát lại `ok:true`, hoặc phương án dự phòng đã được soát, mới được dựng bản cuối.** Sửa xong mà chưa soát lại vẫn là chưa đạt | s052 bị ghi "trượt lên bậc" mà không có lần soát lại | máy, chặn. Lần soát sau đè lần trước theo giờ ghi tệp. Đỏ: tệp cảnh chưa sửa; vàng: đã sửa, chưa soát lại |
| C5 | **Cách thay làm đổi ý câu chuyện thì phải hỏi người dùng** (tên cảnh, câu lời, vì sao, 2 cách thay), không âm thầm đổi hình. Lỗi kỹ thuật (cắt đầu, thiếu sáng, tay xuyên đồ) thì tự sửa, không hỏi. **Gom câu hỏi theo đợt dựng** (khoảng 18 cảnh): ghi dần vào `story/gop_y.json`, trạng thái `hoi`, bằng `tools/bao_app.mjs hoi`; hết đợt mới báo người dùng một lần, họ trả lời hết rồi bấm gửi một lần. Còn mục `hoi` thì chưa dựng bản cuối | "ba bước lại ngoái đầu" không được đề xuất cách thay | máy, chặn khi còn câu hỏi hoặc góp ý chưa xử lý; mắt đối chiếu cảnh đã thay với danh sách hỏi |
| C6 | **Người đang nói mà thấy mặt thì miệng phải chạy theo mốc lời:** `mieng: MAU.mieng(info.globalT, '<VAI>')`. Cấm gõ tay khoảng thời gian; `MAU.noiMieng` chỉ dùng khi chưa có giọng | `noiTu` tối đa 0,22, ngưỡng mở miệng 0,22: 6 cảnh không bao giờ mở miệng | máy, chặn: kiem25d đo miệng khi chạy (`mieng-khep`), gõ tay `noiMieng()` hay `noiTu()` trong cảnh thoại là đỏ. Nét mặt lúc nói vẫn xem bằng mắt |
| C7 | **Mỗi cảnh ghi giờ trong ngày** (sáng, trưa, chiều xế, tắt nắng, đêm), lấy từ sổ theo dõi của kịch bản. Trời, cây, mặt người, nước và **ô sáng nhìn từ đáy nước** đổi cùng nhau | 9:12 chiều xế mà ô nước vẫn trắng như trưa | máy, chặn khi thiếu `gio=`, khi `look` ngược giờ, hoặc khi từ chiều xế trở đi mà ≥ 28% khung trắng lạnh (10–28% là vàng). Trưa và sáng máy không đo màu: vẫn xếp cạnh nhau mà xem |
| C8 | **Vật theo sổ theo dõi:** ai đang cầm, đã đưa chưa, đầy hay vơi. Vật chưa trao thì không có trong hình người nhận | bà Tư nhặt rau trước khi mẹ đưa | máy, chặn, theo `vat=` `giu=` `trao=` trong `plan.txt`. Máy chỉ biết vật đã khai; đầy hay vơi xem bằng mắt |
| C9 | **Mỗi đoạn 10–30 giây ghi Mở, Đổi, Đóng trong kế hoạch.** Không quá 2 cảnh đồ vật liền nhau mà không có người hoặc thay đổi | 3:30–3:45 chỉ minh hoạ từng câu | mắt: đọc riêng cột hình |
| C10 | **Mỗi đoạn có một góc chủ đạo kèm lý do cảm xúc**, và một cảnh phá góc đó ở lúc chuyện đổi. Đẩy chậm cộng đứng yên tối đa 60% số cảnh (mức đề xuất, chưa thử trên video nào) | 181/198 cảnh là đẩy chậm hoặc đứng yên | máy đếm theo `cam=` hoặc phần "Góc:", chỉ báo vàng; lý do cảm xúc của góc xem bằng mắt |
| C11 | **Hồi tưởng phải dựng thành cảnh** khi kịch bản ghi `[HỒI TƯỞNG]`: tông màu riêng, đám đông bằng bóng người và đuốc. Không thay bằng ngõ trống | "cả làng đi tìm" thành ngõ trống và cái nón | mắt |
| C12 | **Cú giật (7.3.0):** vật gây sợ (`so=`) không được thấy hay được đọc tên trước đó (12 giây hình, 8 giây lời); không ai nói trong 0,5 giây trước và sau tiếng đập; `hut` phải có cú thật trong 10 giây sau; `mat` phải có cảnh sau cho thấy nguyên nhân; `im` không có tiếng nào | tập 4 mắc cả ba lỗi đầu ở cả ba cú giật | máy, chặn (`thu_canh_bao.py` gài 8 ca). Hai cú cách nhau dưới 45 giây, ba cú liền cùng kiểu: vàng. **Động tác có rơi đúng tiếng đập không: mắt** |
| C13 | **Phim kinh dị: MỌI khung hình mang màu tối, xỉn, kể cả ban ngày và cảnh ấm** (config `"kinhDi": true`). Ngày là ngày âm u: trời chì, không nắng vàng, không cỏ cây xanh tươi, áo và tường ngả xám. Chỗ sáng chỉ là một nguồn có lý do (khe cửa, đèn dầu, đốm đèn xa). Vẫn phải đọc được người và vật trên điện thoại | người dùng 23/12/2026: "các khung cảnh đều phải mang màu sắc tối tăm phù hợp phim kinh dị"; bối cảnh sáng, trưa bản đầu quá tươi | máy, chặn: độ sáng giữa khung ≥ 0,34 đỏ, 0,28–0,34 vàng; phần sáng nhất dưới 0,14 là đen đặc, đỏ (`thu_canh_bao.py` gài 4 ca). Độ xỉn của màu xem bằng mắt |
| C14 | **Phim kinh dị chỉ dùng tiếng thu thật** (`that_*` thu ở Việt Nam, `thu_*` động tác thu thật, tệp riêng của dự án). Tiếng máy tạo có bản thật thay được thì đổi; chưa có thì tìm bản CC0, **hỏi trước khi tải**. Tiếng đặc trưng Việt Nam (tiếng rao, nhạc cụ, không khí làng) không lấy từ `thu_*` | người dùng nghe 46 tiếng thu thật, giữ 41, và bảo không dùng tiếng máy tạo nữa (24/12/2026) | máy, chặn khi đã có bản thay (`tools/tieng_that.py`), không thì vàng |
| C15 | **Tốc độ đọc chốt TRƯỚC khi lập kế hoạch cảnh.** Trong câu 3,45–4,3 tiếng/giây; đích 3,75 (mức 2). Người dùng chọn mức, Claude không tự chọn | "cần tua nhanh tốc độ đọc cho phù hợp"; phim bị chê đọc 3,33 tiếng/giây, 137 tiếng/phút | máy, vàng. Sửa bằng `tools/nhanh_giong.py` |
| C16 | **Lời của nhân vật do chính nhân vật nói**, người kể không đọc hộ. Lời nhớ lại hay của người đã khuất: `giong=xa` | nhận xét của người dùng sau phim 24/12 | máy, vàng: so câu trong ngoặc kép của `input/script.txt` với người nói trong `lines.json` |
| C17 | **Nền liền từ đầu tới cuối, tiếng phụ dày.** Từ 20 tiếng phụ mỗi phút, đúng động tác trong hình | phim bị chê không đáng sợ có 2,5 tiếng phụ mỗi phút; đoạn thử được duyệt có 67 | máy, vàng. Ngưỡng 20 là mức đề xuất, mới thử trên hai video này |
| C18 | **Cảnh ngã, trượt, kéo, giật, chộp phải xem từng khung** trước khi gửi, xem cả khung cuối cảnh trước với khung đầu cảnh sau | phép đo chuyển động ra 0 đỏ mà người vẫn ngồi trên bờ sau khi đã rơi xuống nước, lơ lửng khi bị kéo chân | mắt: `tools/xem_ky.py` ra sẵn tấm ảnh |

## Khai trong `plan.txt` để máy kiểm được
```
@ gio=trưa                                     giờ của các cảnh sau: sáng | trưa | chiều xế | tắt nắng | đêm; "trưa>chiều xế" khi đổi trong cảnh
@ vat=rau/mồng tơi:me,đèn dầu:batu             vật mà câu chuyện bám theo, tên khác sau dấu /, ai giữ lúc đầu phim
s051 | … | who=me do=ôm rổ rau giu=rau:me      cảnh có người và có vật: ghi ai đang giữ
s058 | … | who=me,batu trao=rau:batu           cảnh trao tay; từ đây bà Tư giữ
```
## Chạy kiểm
- `pipeline.py plan` chạy C1, C7, C8, C10, C12, C14–C17 ngay khi lập kế hoạch (C13 cần ảnh nên chạy sau khi chụp cảnh). `audit --merge` và `qc` cập nhật lại tệp cho app. `pipeline.py final` chạy đầu tiên và **dừng khi còn mục chặn**; `gate.py --send` của bản cuối kiểm thêm một lần.
- Chạy riêng: `python tools/canh_bao.py --project P [--luat C7,C8]`. Dòng RESULT ghi cả phần **chưa kiểm được** (vd. chưa có ảnh để đo màu): phần đó phải xem bằng mắt, không coi là đạt.
- **"Có chủ ý" là quyền của người dùng.** Họ bấm trong app, hoặc nói trong chat thì chép đúng lời: `--chu-y C4-s052 --loi "<lời họ>"`. Không tự dùng để qua cổng.
- Sửa ngưỡng hay thêm luật: thêm ca gài vào `python tools/thu_canh_bao.py` (7 giây) và `tools/kiem25d/thu_het.sh`, phải ra đúng cả hai chiều (có lỗi thì bắt, không lỗi thì im).
## Chỉnh tay của người dùng được giữ
App ghi cắt cảnh, đổi tiếng nền… vào `story/sua_tay.jsonl`. `plan_shots.py` đặt lại sau mỗi lần chạy. Kế hoạch mới đổi đúng chỗ đó thì nó dừng và **không ghi gì**, in khoá từng chỗ: hỏi người dùng, họ chọn theo kế hoạch mới thì chạy `pipeline.py plan --bo-tay s012.start,s031.amb`.

## Làm việc cùng app Bàn dựng
Chạy từ thư mục studio, P = `projects/<tập>`. App chỉ đọc; không mở app thì video vẫn dựng bình thường.
- **Trước khi sửa một tệp cảnh:** `node tools/bao_app.mjs dang --project P --canh s004,s007 --viec "sửa góc máy" --lo <lô>`. Xong lô: `xong --project P --lo <lô>`.
- **Tự động:** `render.mjs` ghi `build/ban_dung/truc_tiep/` mỗi lần chụp, kiểm chuyển động hay dựng: cảnh đang vẽ và một ảnh rộng 480 px cho mỗi cảnh. App chỉ dùng ảnh nhỏ này.
- **Góp ý tới lúc đang làm:** `dang` và `xong` in ra số góp ý đang chờ. Đọc bằng `doc --project P`, xử lý trước khi sang cảnh kế tiếp. Người dùng trả lời câu hỏi C5 thì câu trả lời cũng nằm ở đây.
- **Hỏi theo C5:** `node tools/bao_app.mjs hoi --project P --canh s052 --vi "vì sao hỏng" --cach "cách 1" --cach "cách 2" --lo <lô> --anh build/stills_<lô>/<ảnh>`. Dựng tiếp các cảnh khác của đợt, không dừng chờ từng câu. Hết đợt, phiên chính báo một lần: có mấy câu, cảnh nào; người dùng không mở app thì gửi cả danh sách vào khung chat. Nhận đủ câu trả lời rồi mới sửa, trong một lượt.

Hai luật chạm kịch bản (C8, C11) theo `kich-ban/quy-tac/logic-va-hoi-tuong.md`. Thấy lỗ hổng logic trong kịch bản đã thu thì báo người dùng, không tự sửa lời.
