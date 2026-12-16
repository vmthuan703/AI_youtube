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
8b. **Vật có cán cầm tay: chỉ đặt bằng `camVat()` (`engine/nguoi3d/cam.js`) và ghép `NGON_NAM` vào đích tay.** Cán đi ngang lòng tay, ló ra hai phía. Khai `st.cam = { quat: { tay: 'me.P', o } }` để kiem3d đo (`vat-lech-tay`). Người đứng trên bậc, không ở sàn 0: khai `st.san = <cao độ chân>`, nếu không kiem3d báo nhầm `chim-san`. Quạt: dùng dáng `quatRu` / `quatPhe` trong `cam.js`, không tự đặt tay. Vật giơ cao không được che mắt, miệng (`vat-che-mat`).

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

## I. Một video, một kiểu người (5.9.0)
31. **Mọi vai đứng trong khung 3D đều làm bằng người 3D.** Người vẽ phẳng (thẻ ink37, đã gỡ khỏi kit ở 6.0.0) đứng trong bộ cảnh 3D đã thử ở cảnh 10 (14/12) và bị chê "thiếu tự nhiên": thẻ không quay được, không nhận đèn, không đổ bóng, tay không cầm đồ có chiều sâu. kiem3d báo đỏ `tron-kieu-nguoi` khi một người phẳng nằm chung khung với người 3D.
31b. **Thân 3D có sẵn** (`engine/nguoi3d/`): `me`, `teo`, `batu`, `bo`, `ti`; `kia` và `mada` dùng chung thân Tèo, khác màu và khác mặt. Vai mới thì thêm một dòng vào bảng `NV` trong `tools/nguoi3d/dung.py`, chép số từ vai 2D đã duyệt (`engine/nguoi2d_dan.js`: `dui`, `ong`, `wb`, `rb`, `hs`, `sx`, `sy`, `tay`, `quan`, kiểu tóc). Chạy `python tools/nguoi3d/dung.py <vai>` (~10 giây), chép `.bin`/`.json` vào `engine/nguoi3d/`. Gửi ảnh tĩnh ba hướng (`CANH.dan` trong `dang.js`) để duyệt trước khi cho diễn.
    Mẹ và Tèo dựng lại phải ra đúng từng byte như cũ (so md5). Bàn chân không phóng to theo bàn tay: `rb` > 1 làm ngón chân chập, lộ viền đen. Bà Tư đứng với `lung: [18, 0, 0], dau: [-12, 0, 0]` (lưng còng).
32. Người vẽ phẳng chỉ còn ở **ảnh chèn 2D toàn khung**, đặt giữa các shot 3D, không có người 3D trong cùng khung.

## J. Không gian giữa các shot (5.9.0)
33. **Trục 180°.** Hai shot liền nhau cùng bộ cảnh: hai người không được đổi bên trên màn hình. kiem3d so chỗ của hai cái đầu ở khung cuối shot trước và khung đầu shot sau, đổi bên là đỏ `vuot-truc`. Bằng chứng: cảnh 10 k6 qua vai mẹ, Tèo bên trái, sang k7 qua vai Tèo thì mẹ cũng bên trái. Cố ý thì ghi `"vuotTruc": "lý do"` vào cảnh sau trong `story/kiem3d.json`, và phải có một shot cho người xem thấy máy đi qua trục.
34. **Hướng đi.** Một người đang đi sang phải ở shot trước thì không đi sang trái ở shot sau cùng bộ cảnh: đi nhanh là đỏ, đi chậm là vàng (`doi-huong`). Cố ý (quay đầu lại) thì ghi `"doiHuong"`.
35. **Sơ đồ không gian bằng mốc.** Đồ lớn của mỗi không gian (chum, chõng, bậc đá, ô nước) khai trong `lien_tuc.json` `moc` với `"ten": "<tên mesh trong bộ cảnh>"` và `"khongGian"`; shot nào dời chúng quá `sai` là đỏ (quy tắc 26).

## K. Cả tập trên video đã dựng: `tools/toan_tap.py` (5.9.0)
Chỉnh ngưỡng trên mẹ dọa tập 2 (240 shot, 12 phút). Video này đã bị chê bếp đêm tối và lặp khung; kiểm bắt đúng cả hai, 4/4 cặp lặp xem tận mắt là lặp thật.
36. **Khung lặp.** Cùng bố cục và cùng màu trong 60 s: vàng, lặp từ 3 lần trở lên là đỏ. Mốc lặp có chủ ý thì ghi `"lapCoY"` vào shot.
37. **Không đoạn nào phẳng.** 40 s mà chỉ ≤ 4 shot và độ to gần như không đổi là đỏ, trừ đoạn `"lang"`.
38. **Cú giật có hạn và là đỉnh.** `story/toan_tap.json` `"giat_toi_da"`. Nhiều shot `scare` hơn số đó là đỏ. Tiếng hét/stinger ở shot không phải cú giật là đỏ. Chỗ to nhất cả tập phải nằm ở một cú giật.
39. **Độ to đều.** Phần có giọng của mỗi shot lệch trung vị cả tập quá 5 dB là vàng, quá 8 dB là đỏ. Shot `"lang"` phải nhỏ hơn ít nhất 6 dB.
40. **Giọng luôn nổi.** Giọng phải nổi ít nhất 8 dB trên nền ngay cạnh (dưới 4 dB là đỏ). Đo bằng tệp giọng gốc `input/voiceover.*`.
41. **Tiếng nền theo không gian.** Cùng bộ cảnh mà đổi nền giữa hai shot là vàng (cố ý thì ghi `"doiNen"`). Với `"lang_que": true`, tiếng xe, còi, phố là đỏ.
42. **Cảnh tối phải đọc được.** Vùng giữa khung có 90% điểm sáng nhất dưới 0.21 là đỏ (tập 2: bếp đêm s136 đo 0.14).
43. **Tông đúng nhãn.** `"tong": "am"` thì R−B > 0.03; `"lanh"` thì R−B < 0. Tập 2 đáy ao đo +0.13, tức chưa lạnh.
44. **Không bong bóng thoại** (`speechBubbles` bật là đỏ). Độ dài shot theo `"nhip"`: cảm xúc 2–4 s, thông tin 1–1.75 s (ngoài khoảng là vàng).

## L. Quy trình video dài (5.9.0)
45. **Duyệt theo đoạn.** Mỗi 2–3 phút dựng xong thì chạy `toan_tap.py --tu A --den B` trên bản dựng đoạn đó, sửa hết đỏ rồi mới dựng đoạn sau. Hai điểm dừng cho bạn xem vẫn giữ: bảng ảnh tĩnh của kit, mẫu 60–90 s.
46. **Shot hành động xem 3 khung** (đầu, giữa, cuối): `gate.py --sheets` đã in 3 khung mỗi shot; kiem3d xét mọi khung của người 3D.
47. **Không ghi chung tệp.** Mỗi người dựng hoặc mỗi tác tử ghi vào tệp và thư mục riêng (`build/<tên>/`). Tập 2 mất ảnh vì `last_result.txt`, `sheet_only.png`, `shots.json` bị ghi đè.
48. **Gần hết 5 giờ thì dừng sau một đoạn trọn vẹn**, commit, viết `TIEP_TUC.md`.
49. **Cổng gửi chạy toan_tap.** `gate.py --send` trên video trọn từ 2 phút trở lên (hoặc khi có `story/toan_tap.json`) chạy `toan_tap.py`; còn đỏ là không gửi. `--bang` in bảng xem nhanh (mỗi shot một ảnh, kèm đường độ to).
50. **Chứng minh công cụ.** `python tools/toan_tap.py --project P --thu-het` gài 11 lỗi (lap, toi, tong, lang, giat, dinh, to, giong, phang, xe, chu), mỗi lỗi phải ra `BẮT ĐƯỢC`. kiem3d gài thêm `truc`, `huong`, `phang`.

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
- **Mặt quay cận** (`engine/nguoi3d/can_mat.js`): `await n.mat('meu', { can: 'B' })`. Chọn mức: cận mặt thường → `B`; cận mặt cao trào (đỉnh cảm xúc của tập) → `C`; cảnh trung, cảnh rộng, qua vai → không ghi `can`. Có cho me, teo, ti, batu, bo với 5 nét `meu khoc so soc cuoi`; nét hoặc vai khác sẽ báo lỗi, khi đó bỏ `can`. Trong kế hoạch cảnh ghi ngay ở `face=` (vd. `face=meu can=C`). Không thêm nếp nhăn `( )`. Nét mũi `<` vẽ chỉ hiện khi máy nhìn gần thẳng mặt cả ngang lẫn dọc (`datMat` tự tắt khi lệch ngang > 3–5° hoặc cúi/ngẩng > 12–16°); đừng bật lại, nó kéo thành vệt đen trên mũi 3D.
- **6.1.0:** `render.mjs --qc` lại kiểm người 3D (xuyên vật, lơ lửng, che mặt, cắt đầu, áo lẫn nền). Mỗi shot có người ghi `"qcSubject": "TEO"` (tên viết hoa) trong shots.json.
