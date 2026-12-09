---
name: khoi-phuc
description: Khôi phục bản sao lưu của 2 plugin aitrends-3d-studio và aitrends-script từ GitHub về máy mới hoặc máy vừa reset, để dùng ngay /make-3d-video và /viet-kich-ban. Dùng khi người dùng nói "khôi phục", "backup về máy mới", "lấy dữ liệu từ GitHub về", "cài lại sau khi reset". Kiểm tra công cụ còn thiếu (Blender, ffmpeg, Node, Chromium, môi trường giọng...) và đề xuất cài, chờ người dùng đồng ý trước khi tải.
---

# Khôi phục (aitrends-backup)

Công cụ ở `${CLAUDE_PLUGIN_ROOT}/tools/`. Đặt `PYTHONUTF8=1` khi chạy.

## 0. Điều kiện
- Đã có Claude (app hoặc CLI), Git và Python. Nếu thiếu Python: đề xuất `winget install --id Python.Python.3.12 -e`, **chờ người dùng đồng ý**, rồi mở terminal mới.
- Plugin này được cài từ nguồn `vmthuan703/AI_youtube` (`/plugin marketplace add vmthuan703/AI_youtube`). Cài luôn `aitrends-3d-studio` và `aitrends-script` nếu chưa có (`/plugin install …@ai-youtube`). Sau đó người dùng cần khởi động lại app.

## 1. Lấy bản sao lưu về
- `git clone https://github.com/vmthuan703/aitrends-backup.git D:/aitrends-backup`. Đây là repo riêng tư, nên git có thể bắt đăng nhập GitHub: để người dùng tự đăng nhập trong cửa sổ hiện ra.
- Đã có thư mục này thì `git -C D:/aitrends-backup pull --ff-only`.
- Đọc `D:/aitrends-backup/MANIFEST.json`: ngày sao lưu, máy cũ, phiên bản plugin, phiên bản công cụ. Báo người dùng một dòng.
- Máy không có ổ D: thì hỏi người dùng muốn đặt ở ổ nào, rồi thêm `--o <ổ>` ở bước 2. Lưu ý: các plugin đang ghi sẵn đường dẫn `D:/…`. Trên máy không có ổ D:, phải sửa `kich-ban/CAU_HINH.md` và báo người dùng.

## 2. Đặt dữ liệu về chỗ cũ
1. Chạy thử: `python ${CLAUDE_PLUGIN_ROOT}/tools/khoi_phuc.py --tu D:/aitrends-backup --thu`.
2. Nếu RESULT ok: chạy lại, bỏ `--thu`.
3. Nếu có file đã tồn tại mà **khác** bản sao lưu: đưa danh sách cho người dùng và hỏi có đè không. Chỉ khi người dùng đồng ý mới thêm `--ghi-de`. Bản cũ được cất vào `.truoc-khoi-phuc/<ngày>/`, không bị xóa.

Dữ liệu được đặt về:
- `D:/aitrends-3d-studio-vn` (studio)
- `D:/AI_youtube/kich-ban` và `prompts/`
- `~/.claude/CLAUDE.md`, `settings.json`, `projects/D--/memory/`
- `D:/BAN_GIAO.md`

## 3. Kiểm tra công cụ và đề xuất cài
- `python ${CLAUDE_PLUGIN_ROOT}/tools/kiem_tra.py --studio D:/aitrends-3d-studio-vn`
- Với mỗi dòng THIẾU, đưa người dùng **một danh sách đánh số**: tên, mức (BẮT BUỘC / NÊN CÓ / TÙY CHỌN), dung lượng, lệnh cài.
- **Không tự tải hay cài gì.** Chờ người dùng chọn mục nào thì cài mục đó. Mục BẮT BUỘC thì khuyên cài.
- Riêng Blender: đề xuất bản portable 5.3.0 từ blender.org, giải nén vào `D:/tools/blender-5.3.0-windows-x64/`. Nêu rõ tên file, nguồn và dung lượng (~400 MB), chờ người dùng đồng ý rồi mới tải.
- Không chạy `doctor.py --install` khi người dùng chưa đồng ý (lệnh này tự cài gói).
- Cài xong thì chạy lại `kiem_tra.py` cho đến khi không còn THIẾU nào thuộc mức BẮT BUỘC.

## 4. Chạy thử studio
Chạy trong `D:/aitrends-3d-studio-vn`:
- `python tools/doctor.py`: mọi dòng bắt buộc phải OK.
- `python tools/verify_kit.py`. Nếu báo khác kit, đó là do studio có sửa riêng so với plugin, không phải lỗi. Chỉ báo người dùng biết.
- `node render.mjs --project examples/speed-demo --sheet --scale 0.4`: không có lỗi là được. Xong thì chuyển `examples/speed-demo/build/` vào `D:/_xoa_duoc/<ngày>/`.
- Bộ ảnh danh mục bối cảnh (`node render.mjs --catalog`, khoảng 6 phút, chạy nền) không được sao lưu. Đề xuất chạy lại cho có.

## 5. Báo lại
2–4 dòng: đã khôi phục gì, công cụ nào đã cài hoặc còn thiếu, và nhắc khởi động lại app để bộ nhớ, quy tắc và plugin có hiệu lực. Từ đây dùng được `/aitrends-3d-studio:make-3d-video` và `/aitrends-script:viet-kich-ban`.
