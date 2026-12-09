# aitrends-backup (riêng tư)

Bản sao lưu dữ liệu cần thiết cho 2 plugin `aitrends-3d-studio` (make-3d-video) và `aitrends-script` (viet-kich-ban).
Repo này được tạo tự động bằng plugin `aitrends-backup`, đừng sửa tay. Xem ngày sao lưu và phiên bản trong `MANIFEST.json`.

| Thư mục | Đặt về |
|---|---|
| `studio/` | `D:/aitrends-3d-studio-vn` (không có `projects/`, `node_modules/`, `.venvs/`) |
| `kich-ban/`, `prompts/` | `D:/AI_youtube/kich-ban`, `D:/AI_youtube/prompts` |
| `claude/` | `~/.claude` (CLAUDE.md, settings.json, bộ nhớ) |
| `o-d/` | `D:/` (BAN_GIAO.md) |

## Khôi phục trên máy mới
1. Cài Claude và Git, rồi trong Claude chạy:
   `/plugin marketplace add vmthuan703/AI_youtube`, sau đó
   `/plugin install aitrends-backup@ai-youtube`, `aitrends-3d-studio@ai-youtube`, `aitrends-script@ai-youtube`.
   Khởi động lại app.
2. Nói với Claude: **"khôi phục"**. Claude sẽ clone repo này, đặt dữ liệu về chỗ cũ, kiểm tra công cụ và đề xuất cài phần còn thiếu (Blender, Node, ffmpeg, Chromium, VieNeu…), rồi chờ bạn đồng ý.

Làm tay (không cần plugin): `python <plugin>/tools/khoi_phuc.py --tu D:/aitrends-backup --thu`, rồi chạy lại bỏ `--thu`.
