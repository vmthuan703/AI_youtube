# aiTrends 3D Studio

Plugin Claude Code biến **một kịch bản** thành **video hoạt hình 3D hoàn chỉnh** theo phong cách "What if…":
người Tiệm Ảnh Thờ 2.5D (vẽ tay, có khớp) đứng trong bối cảnh 3D thật, bối cảnh 3D dựng và nướng sáng bằng Blender,
khung hình 2:1, sơ đồ giải thích hoạt hình.


Bản hiện tại: **7.1.0**. Lịch sử: `CHANGELOG.md`.

## Hiện có
- **Người (mặc định):** tuyến **Tiệm Ảnh Thờ 2.5D** (`engine/nguoi25d`): 15 vai vẽ lại ở từng khung, có khớp, nhận đèn và đổ bóng trong bối cảnh 3D; thư viện động tác `MAU`, gắn vật `n.gan`. Ảnh chèn toàn khung (bàn tay, vết sẹo, ôm con) cũng là dàn này, đặt máy bằng `chen()`.
- **Bối cảnh:** bộ cảnh Việt Nam dựng và nướng sáng bằng Blender (`sets3d/`, `blender/`), bộ cảnh dựng bằng code, đạo cụ Việt Nam.
- **Kiểm lỗi:** `render.mjs --qc` (xuyên vật, lơ lửng, khung hình, che mặt, áo lẫn nền, trượt chân, giật khớp), `tools/kiem25d` (chân trượt, tay hụt, sai góc, che mặt, liên tục), `tools/gate.py --send` trước mỗi lần gửi, `tools/toan_tap.py` cho cả tập.
- **Giọng:** giọng bạn tự thu (`tools/own_voice.py`), VieNeu-TTS cho tiếng Việt, Chatterbox, Kokoro dự phòng; mốc thời gian từng từ.
- **Âm thanh:** nhạc theo cảm xúc, hiệu ứng, tiếng thu thật ở Việt Nam, mix −14 LUFS.

## Lệnh
| Lệnh | Việc làm |
|---|---|
| "Làm video 3D từ kịch bản này" / `/make-3d-video` | toàn bộ quy trình, 4 pha, mỗi pha một lần `/clear` |
| `/make-3d-video tiếp <slug>` | làm tiếp từ `story/STATE.md` |
| `/new-3d-video` | pha 1–2: giọng, mốc thời gian, phân cảnh |
| `/3d-video-styles` | chọn phong cách và bảng màu từ ảnh render thật |
| `/render-3d-video` | pha 3–4: dựng shot, kiểm, xem thử, bản cuối |
| `/3d-video-sound` | nhạc, hiệu ứng, mix |

## Quy trình
1. **Giọng:** nhận kịch bản đã duyệt (không chấm lại), thu hoặc tạo giọng, mốc thời gian.
2. **Kế hoạch:** nhu cầu cảnh, so với kho bối cảnh, `story/shots.json` + `visual_beats.json`.
3. **Dựng shot:** theo lô, mỗi shot dựng tay, kiểm 0 đỏ trong từng lô, duyệt ảnh.
4. **Giao:** âm thanh, xem thử, bản cuối 1080p60 phóng lên 1440p, ghi bài học, đề xuất đưa vào plugin.

Hai điểm dừng chờ bạn duyệt: bảng ảnh bộ kit (A) và đoạn mẫu 60–90 giây (B); rồi bản cuối.

## Chất lượng xuất
| Tùy chọn | Giá trị |
|---|---|
| Độ phân giải | 720p · 1080p · 1440p · 2160p (4K) |
| Khung hình/giây | 24 · 30 · **60** |
| Preset | `draft` (nháp) · `standard` · **`high`** (MSAA 4×, CRF 14) · `max` (thêm siêu lấy mẫu 1,5×, CRF 10) |
| Nâng cấp khi xuất | `upscale 1440p` / `2160p`: YouTube cấp bản VP9/AV1 bitrate cao, nét hơn cả khi người xem chọn 1080p |

Bản xuất: H.264 High, BT.709, AAC 48 kHz 384 kb/s, đúng khuyến nghị tải lên của YouTube. Mặc định của kênh:
**1080p60 · high**, kèm `upscale 1440p`.

## Thời gian render
- Máy **có GPU** (PC Windows/macOS): phần 3D gần như không tốn thời gian, còn lại chủ yếu là chụp khung và chỉnh màu.
  Chạy `--bench` để có số của máy bạn.
- Máy **không GPU** (máy chủ, phiên cloud): khoảng 0,6 khung/giây ở 1080p chất lượng high.
  - Nên xem thử bản 720p trước, rồi render bản cuối qua đêm hoặc trên máy có GPU.

## Tận dụng GPU (ví dụ GTX 1660 Super 6 GB)
- Trên Windows, renderer tự dùng GPU, không cần cấu hình. Dòng đầu log in tên card.
  Nếu thấy `SwiftShader` là GPU chưa được dùng: cập nhật driver NVIDIA rồi chạy `npx playwright install chromium`.
- **NVENC** được dùng tự động khi ffmpeg có `h264_nvenc`. Ép chọn: `--encoder nvenc` hoặc `--encoder x264`.
- Khi Chatterbox đang tạo giọng, **không render gì khác**: card 6 GB vượt bộ nhớ sẽ chậm đi hơn 10 lần.

## Cài đặt plugin
- **Mở repo này bằng Claude Code**: plugin đã khai báo sẵn trong `.claude/settings.json`.
- **Cài cho mọi thư mục trên máy** (Claude Code):
  ```bash
  /plugin marketplace add vmthuan703/AI_youtube
  /plugin install aitrends-3d-studio@ai-youtube
  ```
- **Claude Desktop / claude.ai**: `bash plugins/build_zip.sh`, rồi tải `dist/aitrends-3d-studio-<phiên bản>.zip` lên mục Plugins.
- **Cập nhật studio đã cài:** chép `kit/` mới đè lên, **giữ nguyên `channel/`**, `projects/`, `refs/`, `.venvs/`, `.cache/`.

## Nội dung
- `skills/make-3d-video/`: quy trình đầy đủ, tài liệu tham chiếu và bộ studio (`kit/`: renderer, engine 3D, TTS, công cụ, âm thanh, `channel/`, ví dụ).
- `skills/new-3d-video`, `3d-video-styles`, `render-3d-video`, `3d-video-sound`: các lệnh theo giai đoạn.

Không cần API key hay connector.
