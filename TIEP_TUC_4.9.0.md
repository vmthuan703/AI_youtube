# Tiếp tục 4.9.0 (P1–P9 vào plugin) — dừng do hết hạn mức 2026-12-12

Đã làm (nhánh feature/3d-4.9.0, đã đồng bộ sang studio D:/aitrends-3d-studio-vn):
- P1 mặt Miko mặc định qua style veTay (brand.json = veTay); P2 bảng màu roster (Bà Tư chàm #3f4f80) + QC `contrast` ΔE<25 (qc3d.js, player.js).
- P3/P4 `node render.mjs --project P --turn360 ROLE,...` (tools/turn360_shot.js + turn360_sheet.py): 12 góc + 3 cận mặt; đã thử TEO_ROLE, MOM_QUE_ROLE, BA_TU_ROLE.
- P5 khoi2d.js + tay2d.js; P7 bóng lạnh tay chân/áo; P8 nightTint làm tối nhân vật; P9 nằm, nón trên/dưới, noHat (từ studio).
- P6 18 SFX làng mới (đã đo mức), sfxHint theo hành động, chặn tiếng phố ở làng (plan_shots lỗi, mix.py bỏ). real.json có `setting`.
- Tài liệu: references/ink-people.md, sound-design.md, render-qc.md, engine-api.md. Version 4.9.0.

Còn lại:
1. Chạy thử QC `contrast`: `node render.mjs --project projects/_chen3d --qc --only d01,d02,d05,d06,d07,d10` (lần trước chạy quá lâu với bản cũ đọc cả khung; đã đổi sang đọc 5×5 và lấy canvas từ kit3d.renderer()). Nếu đỏ sai, chỉnh ngưỡng.
2. Thử plan_shots trên một dự án làng (lỗi khi có coi_xe/that_mua_dem; sfxHint xuất hiện).
3. Hỏi người dùng một lần: mở PR + gộp + cài + đồng bộ studio.
