# Vân tay các tập đã làm

Trợ lý kịch bản đọc file này ở bước 1 và thêm một dòng khi khoá kịch bản mới. Tập mới không trùng một tập cũ ở 3 cột trở lên, và không dùng thứ nằm trong mục "Đã dùng nhiều".

| Tập | Kiểu mở đầu | Cấu trúc | Xung đột | Cú lật | Kiểu kết | Nơi chốn chính | Đồ vật, câu đặc trưng | Thương ai, kiểu thương | Độ lạnh |
|---|---|---|---|---|---|---|---|---|---|
| Con từ tương lai (`research/con-tu-tuong-lai`) | giữa sự việc, mở bằng một câu thoại ("Bố ơi, sau lưng!") | khách từ tương lai, ba câu hỏi kiểm tra | bố hồi bé nói dối con về chuyện ngoan | bạn trở thành ông bố, con lặp lại đúng chuyện cũ | vòng lặp thế hệ, ấm; hỏi bình luận | quán net, đầu ngõ | roi mây, mẹ bắt quả tang, đồng hồ của thằng bé | thương bố mẹ, thương con; thương ấm, cuối | 1 |
| Xuyên không bố mẹ 18 (`research/xuyen-khong-bo-me-18`) | câu hỏi "nếu", rồi cãi nhau với mẹ lúc đêm | luật chơi theo đêm (2026 và 1998), đếm đêm | con không hiểu mẹ | lưu bút: mẹ đã viết cho "thằng bé chuyển trường" | ấm, rưng; hỏi bình luận | lớp học 1998, nhà | lưu bút bìa xanh, quạt trần | thương mẹ; thương muộn, cuối | 1 |
| Nếu lời mẹ dọa thành sự thật, tập 1 (`research/me-doa-thanh-su-that`) | giữa sự việc, hậu quả trước (bạn dưới đáy ao) | hồi tưởng theo ngày, lời dọa leo thang | trốn ngủ trưa đi câu, nói dối mẹ | cái bóng dưới ao học làm đứa con ngoan rồi thế chỗ | lạnh, cụt, câu thì thầm của kẻ thế chỗ | ao làng, sân, buồng, bếp quê | roi mây, quạt nan, năm vệt ngón tay, "Dạ" | mẹ thương đứa thế chỗ; thương mà rợn, cuối | 4 |
| Mẹ dọa tập 2 (`me-doa-thanh-su-that`) | luật chơi (dưới ao chỉ có một cách lên) | ba ô cửa nước xen ba cổ chân; mỗi ô quên thêm một thứ | muốn về nhà thì phải kéo người khác xuống | bạn thành đúng thứ mình từng sợ | lạnh, đứt: hai cái bóng, một cái là mẹ | ao, đáy ao; nhìn sân, buồng, bếp qua mặt nước | bát canh làm cửa sổ, thìa đường, quạt nan, dép tổ ong; "Nó không xin thêm đường." | thương Tí; một khoảnh khắc buông tay rồi bị lật | 5 |
| Mẹ dọa tập 3 (`me-doa-thanh-su-that`) | luật và giữa sự việc (ngón tay cách cổ chân mẹ một gang) | từ bậc đá, chum nước, hiên nhà bà Tư, về lại đáy ao; một ngày một đêm | bạn cãi luật, không kéo mẹ | kẻ cướp xác là thằng Đèn con bà Tư, đứa trẻ sợ tối | lạnh, treo: bàn tay xương cựa trong bùn | bậc đá ao, sân có chum, hiên nhà bà Tư | vết sẹo bỏng, ngọn đèn dầu, mồng tơi, vòng nước đen; "Đèn ơi." | thương ngược: thương kẻ thế chỗ và bà Tư | 4 |
| Mẹ dọa tập 4 (`me-doa-thanh-su-that`, bản v7) | đồ vật, dấu lạ (giọt nước nửa đêm); ngôi "tôi" | mẹ thử con, vớt xác, ba đêm, lễ | nhận ra đứa trong nhà không phải con mình | bà Tư gọi tên, bàn tay xương tự buông; nó nghe lén cả buổi bàn | ấm rồi dư chấn: tiếng trẻ con sau cửa "Mẹ ngủ chưa?" | buồng, bếp, bờ ao, sân làm lễ | cà muối, câu hát con cò, mẩu vải nâu khâu chỉ trắng | thương mẹ và Đèn; mẹ này trả con cho mẹ kia | 4 |
| Thế giới thành em bé (`research/the-gioi-thanh-em-be`) | chưa ghi (chỉ có bản dịch tham khảo) | | | | | | |  | |
| Tuổi 3 mốc (`research/tuoi-3-moc`) | chưa ghi (không tìm thấy kịch bản) | | | | | | |  | |

Ghi chú: ba dòng tập 2, 3, 4 thêm ngày 23/12/2026, đọc lại từ kịch bản đã dựng. Độ lạnh tập 3 và 4 lấy theo dàn ý và mình ước, Tèo chưa chấm.

## Vân tay khung "Lời dặn thiếu một vế"
`cong-cu/soat_khung.py --cot` so phiếu mới với **dòng cuối** của bảng này: phải khác ít nhất 4/6 cột, riêng "Vì sao giấu" và "Kiểu kết" không được trùng với bất kỳ dòng nào. Khoá kịch bản thì thêm một dòng. Bốn cột cuối: nguồn sợ, cách thoát, kiểu hậu quả không được trùng tập liền trước; xem bằng `--tranh` **trước khi nghĩ cốt**.

| Tập | Ai dặn | Vì sao giấu | Kẻ đáng giận | Ai gánh | Kiểu mở | Kiểu kết | Vế thiếu | Kỷ niệm gốc | Câu hỏi tình người | Nguồn sợ | Kiểu nguy hiểm | Cách thoát | Kiểu hậu quả |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|

## Đã dùng nhiều (tập sau tránh)
- **Mẹ là trung tâm** (đối đầu, cần được hiểu, hoặc được cứu): cả 6 tập có kịch bản. Tập sau chọn người khác.
- **Ao làng, bị kéo chân, bóng dưới nước**: 4 tập. **Kẻ thế chỗ mang mặt mình**: 4 tập.
- Roi mây và cảnh mẹ bắt quả tang: 2 tập. Quạt nan: 3 tập.
- Kết bằng vòng lặp thế hệ hoặc đảo vai: 2 tập. Kết bằng bàn tay hoặc tiếng gọi dưới ao treo sang tập sau: 3 tập.
- Hỏi khán giả viết bình luận ở câu cuối: 2 tập.
- Thương bố mẹ ở phút cuối: 4 tập.
- Câu "Dạ" làm điểm rợn: tập 1, 3, 4. Dùng lại thì phải đổi hẳn nghĩa.
- Ngôi "bạn": 5 tập; ngôi "tôi": tập 4.
