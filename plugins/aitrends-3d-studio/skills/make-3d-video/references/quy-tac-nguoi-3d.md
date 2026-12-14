# QUY TẮC NGƯỜI 3D (5.7.0) — đúc kết từ cảnh 10 "mẹ dọa" và bộ 22 động tác mẫu, người dùng duyệt 14/12/2026
Đọc trước khi dựng cảnh có người 3D (engine/nguoi3d). Mỗi quy tắc có lý do (từ lỗi đã gặp) và cách kiểm.

## A. Động tác
1. **Dựng từ bộ mẫu, không viết tay từ đầu.** Lấy từ `mauCho()`, ghép bằng noi / lop / doi / vien2; thiếu động tác thì thêm vào bộ mẫu trước, kiểm sạch rồi mới dùng trong cảnh.
   Lý do: các đoạn viết tay ở cảnh 10 gây ra phần lớn lỗi tay hụt, chân trượt.
2. **Mọi chuyển động đi qua Blender** (`tools/nguoi3d/chay_mau.sh`). Sửa mốc mà quên chạy lại thì trang xem vẫn dùng đường cong cũ.
3. **Đổi chỗ bàn chân phải có nhấc chân** (`nhac`), gót chạm trước dùng `got()`, kiễng dùng `nhon()`. Không thì chân trượt trên sàn.
4. **Thân đứng dậy nhanh hơn tay thì thêm mốc giữa cho cả hai.** Không thì tay hụt đích.
5. **Tay không được gập sát thân:** bàn tay cách ngực ≥ 1 bàn tay, tay sau ngang hông. Gập sát làm khuỷu lật hoặc vểnh "cánh gà" (lỗi khi chạy).
6. **Hướng gợi ý khuỷu/gối không được gần trùng trục vai–bàn tay.** Gần trùng thì mặt phẳng khớp không xác định, khuỷu nhảy 10–20 cm mỗi khung.
7. **Tay có việc thì đích tay đặt lên mặt vật** (vai, khăn, quai nồi), không đặt vào trong vật. Đặt sâu vào trong làm tay duỗi hết cỡ mà vẫn hở 5–8 cm (lỗi k8).
8. **Ôm, quấn khăn:** đầu không chụm vào nhau (đã có lần xuyên 15 cm), tay không thò ra sau lưng người kia.

## B. Bộ cảnh và đồ vật
9. **Đồ của bộ cảnh nằm trong chỗ người ngồi/đứng thì phải dọn**, kể cả cọng rơm cong mà bộ lọc không bắt. Lỗi thật đã lọt: một cọng rơm xuyên bụng mẹ ở k1, người che nên mắt không thấy, chỉ công cụ đo ra.
10. **Đồ chạm người phải khai báo** (`vat` của canh, mặt nạ người). Không khai thì hình thân người hiện xuyên qua đồ.
11. **Nồi, đồ cứng không được lấn vào thân quá 3 cm**, kể cả khi lấn ở phía sau đồ, máy không thấy. Đổi góc máy là lộ.

## C. Máy quay và khung hình
12. **Mỗi cảnh khai báo `nhin`:** thứ người xem PHẢI thấy rõ (mặt người nói, chân bị bỏng, cái nồi). Thứ chỉ cần thấy trong một đoạn thì ghi `tu`/`den`.
13. **Không cắt ngang mặt.** Cảnh trung/xa: cắt đỉnh đầu ≤ 20%. Cận mặt (đầu cao > 30% khung): ≤ 28%. Mất mắt thì luôn là lỗi. Đầu ra hẳn khỏi khung là chủ ý, được phép.
14. **Không để mẩu người thò ở mép khung** (một bàn tay, một nửa vai). Hoặc thấy rõ, hoặc bỏ hẳn ra ngoài.
15. **Lia máy cố ý qua đầu hay mặt** (vd. lia xuống chân bỏng) thì ghi khoảng giờ vào `boQua` kèm lý do.

## D. Tự bắt lỗi: khi nào, đọc ra sao
16. **Chạy `kiem.mjs` trước khi dựng hình**, sau mỗi lần sửa mốc, máy quay hay đồ. Cổng: **0 đỏ**. Vàng thì mở ảnh xem từng dòng.
17. **Mỗi dòng đỏ mở ảnh hoặc khung video thật ra xem rồi mới kết luận.** Kết luận chỉ có 3 loại:
    - lỗi thật → sửa cảnh;
    - báo nhầm (người xem không thể thấy) → sửa luật đo trong kiem3d.js, không ghi bỏ qua;
    - chủ ý → `boQua` kèm `vi`.
18. **Luật đo chỉ báo cái người xem thấy được.** Tay hụt mà khuất, ngoài khung, hoặc đang tựa vào người/vật khác thì không báo.
19. **`boQua` phải hẹp nhất có thể:** ghi đúng loại lỗi + đúng người, có `tu`/`den` nếu chỉ đúng một đoạn, luôn kèm `vi`. Bỏ qua rộng (vd. mọi `tinh>me`) từng che mất lỗi rơm thật.
20. **Không dò bằng mắt lỗi xuyên, hụt.** Đo số liệu (khoảng cách tay–vật, vật nào trong ống thân) trước khi kết luận "trông ổn". Ba lần nhìn ảnh thấy "ổn", đo ra lại là lỗi thật hoặc hở thật.

## E. Chứng minh công cụ còn bắt được lỗi
21. **Mỗi loại lỗi mới phải có một lỗi gài trong `kiem_thu.js`, và lỗi gài phải ra ĐỎ** (`thu_het.sh` in `BẮT ĐƯỢC`).
22. **Gài lỗi thì tắt `boQua` của dự án**, và cảnh sạch phải không có lỗi cùng loại. Lỗi gài mà cảnh sạch cũng ra y hệt thì không chứng minh được gì: sửa cảnh sạch trước.
23. **Sửa ngưỡng xong chạy lại cả hai:** `thu_het.sh` (8/8 bắt được) và cảnh sạch (0 đỏ). Nới ngưỡng để hết báo nhầm mà làm sót lỗi gài là không được.

## F. Trước khi gửi
24. Cổng: kiem 0 đỏ + thu_het 8/8 + tự xem video ở cỡ điện thoại.
25. Lỗi thật tìm ra trên video đã gửi thì báo người dùng là lỗi gì, đã sửa ở đâu, video đã dựng lại chưa.

---
## H. Liên tục trong cả tập (5.8.0)
Một video 10 phút có hàng trăm shot dựng rời. Một sự thật đúng ở shot này phải đúng ở mọi shot, nhưng kiểm từng shot không thấy được chuyện đó.
26. **Mỗi tập có sổ liên tục** `story/lien_tuc.json`, lập TRƯỚC khi dựng shot đầu tiên, chép từ kịch bản (`[DÀN VAI]`, `[DẤU HIỆU]`):
    - `co_dinh`: sự thật không đổi cả tập, ví dụ `"me.seo": "T"` (vết bỏng ở chân trái);
    - `theo_thu_tu`: trạng thái chỉ tăng hoặc chỉ giảm theo thứ tự cảnh, ví dụ `"nuocAo": "giam"`;
    - `moc`: vật phải đứng một chỗ trong mọi cảnh của một không gian, ví dụ `"oNuoc": { "o": [x,y,z], "sai": 0.05, "khongGian": "ao" }`.
27. **Vết thương có bên thì vẽ đúng bên.** Gọi `me.bong(k, 'T'|'P')`; gọi mà không khai bên thì vẽ cả hai chân, và kiểm báo đỏ.
28. **Cảnh khai trạng thái** của mình, đặt trong `s.trangThai` hoặc trong khoá `trangThai` của cảnh trong `story/kiem3d.json`. Mốc khai trong `s.moc = { oNuoc: mesh }`. Cảnh ở một không gian có mốc mà không đặt mốc thì báo vàng.
29. **Soát chữ trước khi thu giọng và trước khi dựng.** `tu_khoa` (vd. `"me.seo": ["cổ chân", "vết bỏng"]`) cùng `kich_ban` (danh sách tệp) làm kiem3d đọc kịch bản và kế hoạch. Từ khoá mà đi kèm bên ngược với sổ (vd. "cổ chân phải") là đỏ, kèm số dòng.
30. **Sửa sổ là sửa cả tập.** Đổi một dòng `co_dinh` thì chạy lại kiem3d cho mọi cảnh, không chỉ cảnh vừa sửa. Lỗi gài `seo`, `khai`, `nguoc`, `moc` (mẫu trong `kiem_thu.mau.js`) phải ra đỏ.

## G. Dùng trong kit (chạy trong thư mục kit)
- **Người 3D:** `engine/nguoi3d/nguoi3d.js` — `await nguoi('me'|'teo', { m, nv })` (mô hình me/teo.bin + .json cùng thư mục), `n.dung(p)` đặt dáng (IK), `n.diem(xương, [x,y,z])` điểm trên người, `n.datMat(...)` mặt vẽ.
- **Động tác mẫu:** `engine/nguoi3d/mau.js` — `mauCho('me'|'teo')` → 22 động tác: tho di diMet ronRen chay quay ngoiXom/dungLen ngoiGhe/dayGhe cuiNhat be voi dua chi quy om coRo giatMinh lauMat gat lac ngoai vay. Ghép: `noi(a, 0.5, b)` nối tiếp (số = nghỉ giây) · `lop(nen, tren)` chồng tay/đầu lên nền · `doi(ds, { t, x, z, q, nhanh })` dời giờ, chỗ, hướng, tốc độ · `vien2(ds, dur)` giữ dáng đầu/cuối (gọi sau cùng). Phát lại: `engine/nguoi3d/dien_mau.js` `datDien()`.
- **Đường cong Blender:** `bash tools/nguoi3d/chay_mau.sh [tệp DIEN] [tên]` → `tools/nguoi3d/ra/cong_<tên>.json` (~5 giây; tự tìm Blender, hoặc BLENDER=…). Ví dụ DIEN: `tools/nguoi3d/tap_mau.js`.
- **Xem bộ mẫu:** `node tools/nguoi3d/xem_mau.mjs dai [id,id]` + `python tools/nguoi3d/mau_dai.py` → `ra/dai_1..4.jpg` · `xem_mau.mjs kiem` → lỗi · `xem_mau.mjs phim` + `python tools/nguoi3d/ghep_bang.py` → `ra/bang_dong_tac.mp4`. Bảng sẵn: `references/bang-dong-tac.mp4`.
- **Tự bắt lỗi:** `node tools/kiem3d/kiem.mjs projects/<dự án> [--canh k1,k2]` → RESULT, `build/kiem3d.json`, ảnh `build/kiem3d/`. Cảnh phải có `s.nguoi = { me, teo }` (và `s.noi`, `s.khan` nếu có).
  `story/kiem3d.json`: `{ "<cảnh>": { "nhin": ["me.banP", {"gi": "me.dau", "tu": 0, "den": 1}], "boQua": ["loai:ai", {"gi": "cat-dau", "tu": 2.4, "den": 4.4}], "bay": ["me"], "vi": "lý do" } }`.
  Có file này thì `tools/gate.py --send` tự chạy kiem3d và chặn khi còn đỏ.
- **Sổ liên tục:** chép `tools/kiem3d/lien_tuc.mau.json` thành `story/lien_tuc.json`. kiem3d tự đọc tệp này, không cần cờ.
- **Lỗi gài:** chép `tools/kiem3d/kiem_thu.mau.js` thành `story/kiem_thu.js` của dự án, sửa cho hợp cảnh; `bash tools/kiem3d/thu_het.sh projects/<dự án>` → mỗi lỗi in `BẮT ĐƯỢC`.
- **Bẫy:** Chromium mở với `channel: 'chromium'` lỗi "spawn UNKNOWN" (bỏ channel); dự án giữ bản chép riêng của nguoi3d.js thì sửa engine xong phải chép lại.
