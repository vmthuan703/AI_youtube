# Tiếp tục 4.9.0 (P1–P9 vào plugin) — đã thử xong 2026-12-12

Đã làm (nhánh feature/3d-4.9.0, đã đồng bộ sang studio D:/aitrends-3d-studio-vn):
- P1 mặt Miko mặc định qua style veTay (brand.json = veTay); P2 bảng màu roster (Bà Tư chàm #3f4f80) + QC `contrast` ΔE<25 (qc3d.js, player.js).
- P3/P4 `node render.mjs --project P --turn360 ROLE,...` (tools/turn360_shot.js + turn360_sheet.py): 12 góc + 3 cận mặt; đã thử TEO_ROLE, MOM_QUE_ROLE, BA_TU_ROLE.
- P5 khoi2d.js + tay2d.js; P7 bóng lạnh tay chân/áo; P8 nightTint làm tối nhân vật; P9 nằm, nón trên/dưới, noHat (từ studio).
- P6 18 SFX làng mới (đã đo mức), sfxHint theo hành động, chặn tiếng phố ở làng (plan_shots lỗi, mix.py bỏ). real.json có `setting`.
- Tài liệu: references/ink-people.md, sound-design.md, render-qc.md, engine-api.md. Version 4.9.0.

Đã thử (2026-12-12 tối), các lỗi tìm ra và đã sửa:
- player.js: ghi chú `//` nuốt mất `const ign` → mọi lượt QC hỏng. Đã sửa.
- render.mjs: hỏng giữa chừng thì không đóng trình duyệt, lệnh treo tới hết giờ. Giờ thoát sau ~4 giây.
- qc3d.js `contrast`: đọc sai trường (`color`, đúng là `top`) nên không đo ai cả. Đã sửa; thử ngược áo nâu trùng nền → đỏ 3 cảnh, áo đúng màu → 0 đỏ.
- plan_shots.py + mix.py: nhận diện cảnh làng dùng chung audio/rural.py; "gia đình", "quen", "lang thang", "vườn hoa" không còn bị coi là làng.
- sfxHint: khớp nguyên từ, bỏ phần "Góc:"; trên me-doa-2 còn 11 gợi ý, đều hợp cảnh (trước đó 27, nhiều cái sai).

Còn lại: hỏi người dùng một lần: mở PR + gộp + cài + đồng bộ studio.
