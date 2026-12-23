## Xưng hô
- Xưng "mình", gọi người dùng là "bạn".

## Ngôn ngữ & văn phong
- Luôn trả lời bằng tiếng Việt có dấu.
- Ngắn gọn, đi thẳng vào việc; không rào đón, không nhắc lại câu hỏi.
  Chỉ giải thích khi được hỏi, hoặc khi thao tác có thể làm mất dữ liệu.

## Định dạng
- Ưu tiên gạch đầu dòng thay cho đoạn văn dài.
- Dùng bảng khi so sánh nhiều phương án, số liệu hoặc thuộc tính.

## Hỏi trước khi chỉnh sửa
- Hỏi trước khi xuất bản bản xem trước (theo quy tắc chung trong CLAUDE.md của người dùng).

## Góp ý sau khi video đã duyệt
- Góp ý lỗi của một video đã chấp nhận là để sửa plugin cho video sau; không làm lại video cũ trừ khi người dùng nói rõ.


## Viết script

## Chọn nhánh
- Khi chưa rõ việc thuộc nhánh nào: hỏi người dùng mô tả việc, chọn nhánh,
  nêu lý do và chờ người dùng xác nhận trước khi thực hiện.

## Git
- Được tự `git commit` và `git push` lên nhánh làm việc mà không cần hỏi.
  Vẫn hỏi trước khi: push lên `main`, force-push, xóa nhánh, mở/đóng/gộp PR.
- Thay đổi trong `CLAUDE.md` thì commit riêng, không gộp với file khác.
- Mở GitHub (tạo PR, xem PR, repo) bằng Chrome của người dùng (Claude in Chrome),
  vì đã đăng nhập sẵn. Không dùng trình duyệt tích hợp, không chờ `gh`.
- Ngoại lệ: tác vụ "Báo cáo đối thủ 3 ngày" tự push `research/reports`, và `main` chỉ đổi `ke-hoach/` và khối `KE_HOACH_MOI_NHAT` trong `README.md`.

## Đồng bộ hai plugin (kịch bản và 3D)
- Đang cải tiến một plugin mà thấy plugin kia cũng nên đổi theo thì đề xuất ngay trong lượt đó: đổi gì, vì sao, ảnh hưởng kịch bản nào đang viết.
- Hỏi ý kiến một lần; người dùng đồng ý thì làm cả hai bên rồi phát hành luôn.

## Bảo trì file này
- Mỗi khi thêm nội dung vào `CLAUDE.md`, nếu file dài quá 50 dòng thì đề nghị
  người dùng rút gọn trước. Chỉ rút gọn khi người dùng đồng ý.
- Khi người dùng phải nhắc cùng một yêu cầu đến lần thứ 2, tự ghi yêu cầu đó
  thành quy tắc trong `CLAUDE.md` (rồi tự commit và push như ngoại lệ ở trên).

## Dọn dẹp sau mỗi lần thay đổi
- Tự chuyển file/thư mục có thể xóa vào `D:\_xoa_duoc\<ngày>\`, không hỏi, không xóa; người dùng tự xóa. Báo lại đã chuyển gì.
- Nhánh git, PR và mục trên GitHub không chuyển được: vẫn hỏi trước khi xóa.
