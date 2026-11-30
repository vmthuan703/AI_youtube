# AI_youtube

<!-- KE_HOACH_MOI_NHAT:START -->
> **Kế hoạch nội dung 3 ngày tới:** [15/11–17/11 · 9 video (tuyến A + B + C)](ke-hoach/2026-11-15.md) · lập ngày 2026-11-14 · kèm [báo cáo đối thủ What If 07/11](reports/2026-11-07_doi_thu_whatif/BAO_CAO.md) · [các kế hoạch trước](ke-hoach/README.md)
<!-- KE_HOACH_MOI_NHAT:END -->

## Tự động nghiên cứu thị trường

- **Hằng ngày:** GitHub Actions chạy `market_watch.py daily`, đẩy dữ liệu vào nhánh `research/reports`.
- **Chủ nhật:** GitHub Actions tạo số liệu tuần. Sau đó một tác vụ Claude theo lịch viết báo cáo đối thủ.
- **Báo cáo:** đọc ở [`research/reports` → `reports/INDEX.md`](https://github.com/vmthuan703/AI_youtube/blob/research/reports/reports/INDEX.md).
- **Cài đặt** (secret `YOUTUBE_API_KEY`) và cách sửa phạm vi nghiên cứu: [`docs/TU_DONG_NGHIEN_CUU.md`](docs/TU_DONG_NGHIEN_CUU.md).

<!-- DAILY:START -->
## Báo cáo hôm nay

_Cập nhật tự động 2026-12-01. Số liệu từ YouTube Data API, đối chiếu bằng tay trước khi quyết định._

### Tóm tắt thu thập 2026-12-01

- Quota đã dùng: 2192 / ngân sách 6000 đơn vị
- Kênh theo dõi: 60 · video đã chụp: 2159

#### What-If Fiction × Mỹ

- Truy vấn đã chạy: 20 · bỏ qua: 0 · lỗi: 0
- Kênh mới thêm vào theo dõi: không
- Kênh bỏ khỏi theo dõi vì lệch ngách: không
- Bảng chấm nhanh (chỉ dữ liệu hôm nay): **CẦN THEO DÕI** · tuổi trung vị top 5: 58.2 tháng · video ≥ 100k: 457

| Kênh mới thắng | Tuổi (ngày) | Sub | Video to nhất |
|---|---|---|---|
| Born in Lore | 33 | 61.100 | 5.826.658 |
| ConChaser | 38 | 37.000 | 3.386.445 |
| Minute Zero | 51 | 24.100 | 2.499.775 |
| IfYou Films | 37 | 9.490 | 2.490.221 |
| The Hidden Why | 52 | 4.940 | 2.067.952 |
|  Jeremy Bearimy | 50 | 68.900 | 2.062.404 |
| DOOMPERK | 41 | 26.900 | 1.823.396 |
| OminiAM | 55 | 8.670 | 1.739.238 |
| Miko | 44 | 20.600 | 1.692.861 |
| Araragi | 142 | 26.600 | 1.685.876 |

Xem thêm: [dữ liệu ngày 2026-12-01](https://github.com/vmthuan703/AI_youtube/blob/research/reports/data/2026-12-01/TOM_TAT.md)

<!-- DAILY:END -->

<!-- WEEKLY:START -->
## Báo cáo tuần mới nhất

_Báo cáo 2026-W48 · nguồn `SO_LIEU.md`. Chỉ trích phần đầu, bản đầy đủ ở link bên dưới._

#### Bảng chấm ô

| Điều kiện | Ngưỡng | Số đo | Kết quả |
|---|---|---|---|
| Có kênh ≤ 3 tháng đã có video ≥ 100k | có |  Jeremy Bearimy, Any Minute Now, Born in Lore, ConChaser, CurioMunduu (+67 kênh) | đạt |
| Tuổi trung vị 5 kênh có video to nhất | ≤ 12 tháng | 58.1 tháng (ngày tạo kênh, video cũ nhất) | không |
| view/sub trung vị (5 kênh đó) | ≥ 10× | 73.7 | đạt |
| Số video dài ≥ 100k | ≥ 8 (cần, không đủ) | 497 | đạt |
| View trung vị của video ≥ 100k | 150k–600k | 303.835 | đạt |
| Kênh đúng ngách (top 5, tự động theo tiêu đề) | ≥ 80% | 2/2 kênh có đủ tiêu đề | — |

5 kênh có video to nhất (dùng cho 3 dòng tuổi, view/sub, đúng ngách; **cần đọc tay xác minh đúng ngách**, kênh sai thì thêm vào `exclude_channels` trong config):

| Kênh | Tuổi (ngày) | Sub | Video to nhất | Tỉ lệ tiêu đề khớp |
|---|---|---|---|---|
| Papa Joel | 2.750 | 3.080.000 | 7.370.063 | chưa theo dõi |
| Born in Lore | 32 | 59.000 | 5.639.641 | 80% |
| Ifverse | 1.767 | 64.700 | 4.768.887 | chưa theo dõi |
| ConChaser | 36 | 36.400 | 3.335.665 | 79% |
| Joe Bartolozzi | 2.371 | 6.360.000 | 2.559.138 | chưa theo dõi |

**Kết luận số: CẦN THEO DÕI.** Tuổi kênh dự báo mạnh nhất. View trung vị càng cao thì cửa càng đóng.

Xem thêm: [báo cáo đầy đủ 2026-W48](https://github.com/vmthuan703/AI_youtube/blob/research/reports/reports/2026-W48/SO_LIEU.md) · [mọi báo cáo tuần](https://github.com/vmthuan703/AI_youtube/blob/research/reports/reports/INDEX.md)

<!-- WEEKLY:END -->

Bộ công cụ làm kênh YouTube truyện hoạt hình 2D thể loại **"What If"** cho khán giả Mỹ:
từ **nghiên cứu ngách** → **viết kịch bản** → **giọng đọc** → **render video**, hầu hết bằng code.

> Trạng thái: đang phát triển. Video đã dựng xong: **T4 #2 – "What If Your Phone Showed Tomorrow's Notifications Today?"** (9:48).

## Quy trình tổng thể

```
1. Nghiên cứu        niche_finder.py, audience_research.py
        ↓            → chọn ngách và tệp khán giả (báo cáo trong reports/)
2. Kịch bản          prompts/T4_script_prompt.md
        ↓            → kịch bản tiếng Anh trong scripts/
3. Giọng đọc         tools/tts/kokoro_tts.py (Kokoro-82M, chạy CPU, mã nguồn mở)
        ↓            → voiceover + mốc thời gian từng từ
4. Dựng video        aitrends-2d-studio/ (canvas 2D + Three.js, render từng khung hình)
                     → video mp4
```

## Có gì trong repo

| Thư mục / file | Dùng để làm gì |
|---|---|
| `niche_finder.py` | Tìm ngách mà **kênh mới** vẫn có video nhiều view (YouTube Data API, có cache SQLite) |
| `audience_research.py` | Phân tích tệp khán giả theo **động cơ xem** của 25+ kênh cùng thể loại |
| `reports/2026-11-03/` | Kết quả nghiên cứu: báo cáo tệp khán giả, mô típ kịch bản T4, các bảng CSV |
| `data/` | Dữ liệu đầu vào: danh sách kênh, nhãn động cơ, transcript 28 video T4 |
| `prompts/` | Prompt viết kịch bản T4 |
| `scripts/` | Kịch bản đã viết và bản đọc thuần cho giọng đọc |
| `tools/` | Công cụ phụ: TTS Kokoro, làm sạch phụ đề `.vtt`, thống kê mô típ transcript |
| `aitrends-2d-studio/` | Bộ dựng video: engine, dự án mẫu, công cụ tạo dự án và render |
| `market_watch.py`, `config/markets.json` | Tự động thu thập thị trường hằng ngày và tính số liệu đối thủ hằng tuần |
| `.github/workflows/market-daily.yml` | Lịch chạy `market_watch.py` mỗi ngày lúc 15:17 giờ VN, sau khi quota YouTube hồi |
| `tests/` | Kiểm thử cho `niche_finder`, `audience_research`, `market_watch`, TTS |
| `.claude/skills/` | Skill `script-to-2d-video`: từ kịch bản sang giọng đọc rồi sang video |
| `plugins/aitrends-3d-studio/` | **Plugin video 3D**: kịch bản → giọng đọc Kokoro → video hoạt hình 3D (Three.js), tới 4K/60 fps. Xem [README plugin](plugins/aitrends-3d-studio/README.md) |
| `.claude-plugin/marketplace.json` | Marketplace để cài plugin bằng `/plugin` |

## Bắt đầu nhanh

**Yêu cầu:** Python 3, Node.js, ffmpeg, khóa YouTube Data API (cho bước nghiên cứu).

```bash
pip install -r requirements.txt
cp .env.example .env          # điền YOUTUBE_API_KEY
pytest                        # chạy kiểm thử
```

**Nghiên cứu ngách:**
```bash
python niche_finder.py -k "what if" "time travel" -r US --out niches.csv
```

**Tạo giọng đọc từ kịch bản:**
```bash
pip install -r requirements-tts.txt
python tools/tts/kokoro_tts.py --download          # tải model, ~350 MB
python tools/tts/kokoro_tts.py --script scripts/T4_02_tomorrows_notifications_VO.txt --out-dir out/voiceover
```

**Dựng video:**
```bash
cd aitrends-2d-studio
npm install
python tools/doctor.py                              # kiểm tra môi trường
python tools/new_project.py --name my-video --voice ../out/voiceover/voiceover.mp3
node render.mjs --project projects/my-video         # → build/video_silent.mp4
```

Xem thêm: ví dụ nhỏ tại `aitrends-2d-studio/examples/reaction-time/`, dự án hoàn chỉnh tại `aitrends-2d-studio/projects/t4-02/`.

**Dựng video 3D từ kịch bản (plugin `aitrends-3d-studio`):**
```bash
/plugin marketplace add vmthuan703/AI_youtube
/plugin install aitrends-3d-studio@ai-youtube
```
Mở repo này bằng Claude Code thì không cần hai lệnh trên: `.claude/settings.json` đã khai báo plugin (đồng ý khi được hỏi).
Sau đó nói "làm video 3D từ kịch bản này" kèm file kịch bản. Claude chạy đủ 8 bước: khảo sát, cài studio, giọng đọc,
phân cảnh, chọn phong cách, dựng cảnh, âm thanh, render (chọn 720p–4K, 24/30/60 fps, preset `draft`→`max`).
Đóng gói zip để tải lên claude.ai: `bash plugins/build_zip.sh`.

## Lưu ý

- Kết luận trong `reports/` là **giả thuyết** rút từ tiêu đề và lượt xem công khai, chưa chứng minh được retention hay CTR.
- Quy ước làm việc với Claude Code nằm trong [`CLAUDE.md`](CLAUDE.md).
