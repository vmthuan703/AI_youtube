---
name: sao-luu
description: Sao lưu dữ liệu cần thiết của 2 plugin aitrends-3d-studio (make-3d-video) và aitrends-script (viet-kich-ban) lên repo GitHub riêng tư. Dùng khi người dùng nói "sao lưu", "backup", "đẩy dữ liệu lên GitHub", "backup trước khi reset máy". Chỉ chép lõi studio, dàn nhân vật, giọng mẫu, dữ liệu kịch bản, bộ nhớ Claude; không chép video, ảnh xem trước, dự án cũ.
---

# Sao lưu (aitrends-backup)

Công cụ ở `${CLAUDE_PLUGIN_ROOT}/tools/`. Chỉ dùng thư viện chuẩn của Python. Đặt `PYTHONUTF8=1` khi chạy.

## Những gì được sao lưu
Chỉ những gì có trong `tools/danh_sach.json` (khoảng 100 MB):
- **studio**: `D:/aitrends-3d-studio-vn`: `engine/ tools/ audio/ library/ sets3d/ blender/ packs/ channel/ examples/` (không lấy ảnh hay `build/`), `render.mjs`, `package*.json`, `player.html`.
- **kich-ban**: `D:/AI_youtube/kich-ban/` (cấu hình, series, quy tắc, vân tay các tập) và `prompts/TRO_LY_KICH_BAN.md`.
- **claude**: `~/.claude/CLAUDE.md`, `settings.json`, bộ nhớ `projects/D--/memory/`.
- `D:/BAN_GIAO.md`.

**Không sao lưu**: `projects/` (video, ảnh tĩnh, kịch bản cũ), `build_voice/`, `node_modules/`, `.venvs/`, ảnh mẫu, thumbnail, `research/`. Đây là những thứ cài lại được hoặc không cần.
Nếu người dùng muốn thêm hay bớt thứ gì, sửa `danh_sach.json` (hỏi trước).

## Các bước
1. Kho sao lưu nằm ở `D:/aitrends-backup`, là bản clone của repo riêng tư `vmthuan703/aitrends-backup`.
   - Nếu chưa có: `git clone https://github.com/vmthuan703/aitrends-backup.git D:/aitrends-backup`.
   - Nếu repo chưa có trên GitHub: nhờ người dùng tạo repo **Private** rỗng tên `aitrends-backup` (mở bằng Chrome của người dùng), rồi clone.
   - Có rồi thì `git -C D:/aitrends-backup pull --ff-only` trước khi chép.
2. Chạy thử: `python ${CLAUDE_PLUGIN_ROOT}/tools/sao_luu.py --kho D:/aitrends-backup --thu`. Báo người dùng số file và dung lượng từng nhóm, các file quá 50 MB bị bỏ qua (nếu có) và nhóm nào thiếu nguồn.
3. Sao lưu thật: `python ${CLAUDE_PLUGIN_ROOT}/tools/sao_luu.py --kho D:/aitrends-backup --day`. Lệnh tự commit và push lên repo backup. Người dùng đã đồng ý sẵn việc push vào repo này khi nói "sao lưu".
4. Báo lại bằng 2–3 dòng: commit, số file, dung lượng, các mục bị bỏ qua.

## Lưu ý
- Repo phải để **riêng tư**, vì có giọng mẫu (`channel/voices/narrator_vi_ref.wav`) và bộ nhớ cá nhân.
- Không đưa token, khóa API hay file `.env` vào danh sách.
- File lớn hơn 50 MB thì bị bỏ qua và ghi vào `MANIFEST.json`. Đừng tự bật Git LFS; hỏi người dùng trước.
