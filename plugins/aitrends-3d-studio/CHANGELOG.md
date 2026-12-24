# aiTrends 3D Studio — lịch sử phiên bản

Mô tả của từng bản là ảnh chụp lúc phát hành: nhiều thứ trong các bản cũ (khung xương `T.character`, người mực, roster `cast.js`, shot mẫu) đã gỡ ở 5.11.0 và 6.0.0.

## 7.4.0 — cách làm đoạn thử kinh dị được duyệt (24/12/2026)
- **Tốc độ đọc** `tools/nhanh_giong.py`: đo, đưa ba mức, làm theo mức người dùng chọn, trước khi lập kế hoạch cảnh; dời mọi mốc giờ, trả lại được.
- **Trộn tiếng:** nền liền không phát lại từ đầu ở mỗi cảnh; giọng có vang (tự bật với phim kinh dị), `giong=xa` cho lời nhớ lại; trước cú giật nền rút dần rồi gần im, tiếng phụ cũng im, sau đó nền trở lại chậm. Bản thu thật phát cả bài 2 phút thay vì lặp 20 giây. Phép thử `tools/thu_mix.py`.
- **44 tiếng động tác thu thật** `thu_*` (CC0, `audio/real/dong_tac.json`), nhiều bản cho một tiếng; `thu_giat`, `thu_giat_nuoc` là cú giật ghép từ bản thu. `danh=` chọn tiếng cú giật.
- **Mương làng Bắc Bộ** `T.W.muongLang`, giờ tối `datGio`, **bàn tay cận từng ngón** và **té nước** `tay25d.js`; mẫu `examples/muong-lang`.
- **`tools/nang_sang.py`** nâng riêng cảnh quá tối, `pipeline.py final` tự chạy với phim kinh dị; **`tools/xem_ky.py`** ra tấm ảnh từng khung cho cảnh ngã, kéo, giật.
- **Luật C13–C18** (`luat-chuoi-canh.md`): khung tối, tiếng thu thật, tốc độ đọc, lời nhân vật, nền và tiếng phụ, xem từng khung. C13–C17 máy đo, có ca gài.

## 7.3.2 — dọn luật cũ và luật đánh nhau (24/12/2026)
- **Một luật sửa lỗi:** chỉ `framing`, `physics`, `light` được sửa thật, còn lại dùng hình dự phòng (bỏ bản 4.4.0 ngược lại trong `workflow-rules.md`, `3-shots.md`). Tối đa 2 lô cùng lúc. Soát đủ mọi shot của lô (`audit --ids`), `selfCheck` không được miễn.
- **Thiếu agent thì khởi động lại app**; bỏ `audit-brief.md`, `builder-brief.md`, `fix-brief.md` (chép lại agent). Ý chỉ có trong đó đã chuyển vào `shot-builder` và `shot-auditor`.
- **`style-bible.md`:** bối cảnh Việt Nam thay cho đoạn "America, specifically"; không bong bóng thoại, không nút đăng ký; phong cách kênh là `veTay`.
- **Bản cuối 1080p60, phóng lên 1440p** (người dùng chọn 24/12 để tiết kiệm thời gian), thay cho 1440p lên 4K: `brand.json`, `4-deliver.md`, `render-3d-video`.
- `shot-auditor` trỏ tới `quy-tac-nguoi-25d.md` (trước là `ink-people.md` đã gỡ).

## 7.3.1 — cú giật bằng giọng nói, bảng năng lực tự làm mới
- **`scare=giong`**: cú giật là một câu nói giữa im lặng (tiếng gọi ngoài cổng). Nhạc, tiếng nền và hiệu ứng tắt từ 1,5 giây trước tới 1 giây sau câu, không tiếng đập, không rung. C12 kiểm im 2 giây trước, 1 giây sau, không tiếng nào khác, có người nói đúng lúc.
- Nhận nhãn `[GIẬT: giọng | …]` của plugin kịch bản 0.5.1.
- **`NANG_LUC_3D.md` tự sinh lại** mỗi lần `sync_kit.py` (trước đây bảng đứng yên từ 12/12, còn liệt kê vai đã gỡ); thêm mục "Chỗ sợ dựng được".
- **Sửa `can_tieng`/`toan_tap`**: clip ngắn (đoạn thử, Shorts) bị dò sai chỗ bắt đầu của giọng tới 32 giây, nên kết quả "giọng chìm" không có giá trị; có ca thử.
- **Sửa `mix.py`**: phim chỉ có cú giật êm (`im`, `giong`) làm bước chỉnh độ to bị sập.

## 7.3.0 — cú giật và góc máy kinh dị
- **Sửa lỗi lộ mép khung khi cú giật rung** (cả 3 cú của Mẹ dọa tập 4): `engine/giat.js`, có phép thử `tools/thu_giat.mjs`.
- **Cú giật có giờ đánh** (`scare=hand@1.2`, cú kép `@.4+2.1`), thêm kiểu `im hut mat nen`, `den=` cắt đen; im trước tiếng đập và gần im 1,2 giây sau.
- **Luật C12** trong `canh_bao.py`: lộ trước, lời đè lên tiếng đập, doạ hụt bỏ lửng. Chạy lại tập 4 thì bắt đủ ba cú.
- **`engine/nguoi25d/kinhdi25d.js`**: lia đi rồi về, nền giãn, nghiêng dần, nhìn trộm, người đứng nền, đêm sâu, đèn lịm; góc mới `khung_trong`.
- Nhận thẳng nhãn chỗ sợ từ plugin kịch bản 0.5.0 (`[GIEO]` `[HỤT]` `[GIẬT]`): `shot-planner.md`, `stages/2-plan.md`.
- `plan.txt`: cảnh không lời `+giây`, `lap=`, `che=`, `music=off` cho cả phim. Tiếng mới `hoi_tho`.
- Thước đo độ tối bỏ qua phần tối đã khai trong kế hoạch (`den=`, tối đa 5 giây mỗi cú; `che=`). `can_tieng` và `toan_tap` tách đúng giọng khi phim nhiều khoảng lặng.

## 7.2.0 — tiếng đo trước khi render, render không treo, bài học Mẹ dọa tập 4
- **`audio/can_tieng.py`**: đặt mức từng tiếng theo giọng, rồi `--do` đo bản trộn: giọng chìm và cú giật không phải đỉnh là đỏ. `pipeline.py final` chạy trước khi render, còn đỏ thì dừng. `--thu-het` gài 2 lỗi, bắt đủ. `gain` trong plan giờ nói vai trò của tiếng.
- `audio/mix.py`: `--wav-only`; `masterGiat.doan` nâng nhiều cú giật (`"scare"` = mọi cảnh `scare=`).
- **13 tiếng mới** (`sfx.py`): nhai giòn, bát vỡ, quẹt diêm, dây trượt, chân đất, chân ướt, lội nước, hét dưới nước, nấc, ho sặc, đèn tắt, then cửa, bọt trôi.
- **Render dài không treo nữa**: mỗi đoạn một trình duyệt mới, 120 giây không có hình thì báo lỗi, `--song N` giảm số luồng mà giữ phần đã xong, `--help` in hướng dẫn thay vì render cả phim.
- **Vai mới `thay_cung`** (thầy cúng làng: áo dài, khăn xếp, râu). `chiVe` vẽ riêng chân hoặc thân cho cảnh cõng, bế. `aoRieng` đổi màu áo cho một cảnh.
- Sửa: trộn tiếng bị hỏng khi phim chưa có giọng mà bật `masterGiat`; ca gài "khung lặp" của `toan_tap.py` trượt khi cảnh mở đầu có máy chạy.
- `audit_prep.py`: cảnh từ 3 giây trở lên và mọi lượt soát lại xem 3 khung. `line_check.py` không nhầm tên vật với chữ trên hình. `kiem25d` tự tạo thư mục `build`.
- `batches.py` chia lô 12 cảnh (trước là 18), soát xong mới dựng lô sau.
- Quy tắc mới 15b–15d, 51–53 trong `quy-tac-nguoi-25d.md`; mục tiếng, render dài, phiếu sửa hai cột.

## 7.1.0 — chỉ còn một dàn nhân vật, thêm hiên nhà bà Tư
- **Gỡ dàn 2D phẳng cũ** (`engine/nguoi2d*`, mặt vẽ `bustTeo`/`bustMe`, `blender/chuyen_dong.py`). Giữ bút vẽ cho **đồ vật**: `engine/but2d.js`, gọi qua `the2d.js`, mực cùng màu nét của người 2,5D. **Dự án cũ có người 2D phẳng không dựng lại được bằng bản này.**
- **Ảnh chèn toàn khung bằng người 2,5D**: máy `chen()` trong `may25d.js` áp sát bàn tay, mặt, cổ chân và bám theo cử động. Mẫu `examples/chen-net`: nhặt rau, ôm con, vết sẹo, nắm tay, nước mắt. `insertLine` trong `brand.json` đổi thành `tiem-anh-tho-25d`.
- Tư thế mới `TU_THE.quy_got` (quỳ ngồi lên gót, đầu gối chạm sàn, không lún).
- **Bối cảnh mới `T.W.nhaBaTu`**: hiên nhà ngói cũ, chiếu cói, bàn thờ không ảnh, ban ngày và chạng vạng. Đạo cụ Blender mới: rổ và mớ rau mồng tơi (`ro_mong_toi`, `mo_mong_toi`) thay cho rau hình khối.
- `audio/mix.py` `masterGiat`: giữ cú giật mình to trong bản cuối (trước đây bước cân âm lượng hạ nó xuống).
- `tools/own_voice.py --max-gap --comma`: cắt chỗ ngập ngừng giữa câu, mốc từng chữ vẫn khớp.
- `tools/toan_tap.py`: nhãn đặt tay `nhan`; cú giật ở cảnh bên cạnh không còn bị tính là nền át giọng.
- `tools/phu_de_doc.py`: phụ đề hiện quá nhanh thì cổng gửi báo.

## 7.0.0 — Tiệm Ảnh Thờ 2.5D là tuyến nhân vật mặc định, gỡ người 3D xóm làng
- **Tuyến mới `tiem-anh-tho-25d`** (`engine/nguoi25d`): 15 vai (Khoa, bé Na, bà nội, bố, mẹ · Tèo, hồn Tèo, đứa kia, Đèn, Tí, mẹ, bà Tư, bố và hai bản lấm bùn), mỗi vai vẽ 5 góc, có khớp, nhận đèn, đổ bóng và bị che đúng chiều sâu trong bối cảnh 3D. Ảnh của cả dàn 19 MB (tuyến cũ 70 MB).
- **Người vẽ lại ở từng khung** (`net25d.js`, người dùng duyệt clip 2 ngày 20/12): khung xương 3D thật chiếu qua máy quay rồi vẽ nét, cả 15 vai, nhìn từ góc nào cũng liền. Diễn xuất `dien25d.js` (tư thế, nét mặt, đi, quay người, thở, tóc trễ), 11 góc máy theo nghĩa `may25d.js`, bộ kiểm `kiemnet.js` (20 ca gài, đúng cả 20). Thẻ 5 góc chỉ còn để dựng lại clip cũ. Cảnh mẫu: `examples/dien-vai-net`, `examples/clip-goc-may-25d`.
- Thư viện động tác của thẻ 5 góc `mau25d.js` (thở, nét mặt, đi, quay, vái, chỉ, hoảng, nức, với, lơ lửng, bò, mò ao, ngồi, xách, miệng khớp lời thật); `dem.js` làm tối bối cảnh nướng sẵn và thêm đèn thật, đèn dầu.
- Vai mới: `tools/the25d/lam_vai.sh` vẽ thẻ, tách, làm nổi khối, đóng gói (khoảng 1 phút rưỡi một vai).
- Bộ kiểm mới `tools/kiem25d` (21 lỗi gài, bắt đủ 21): chân trượt, tay hụt, giật khớp, chìm/lơ lửng, cắt đầu, che mặt, sai góc, thẻ chéo, máy quá cao, nhảy góc, hai người đan thẻ, đứng chết, trộn kiểu người, trục 180°, hướng đi, sổ liên tục. `gate.py --send` chạy khi có `story/kiem25d.json`.
- **Kiểm chuỗi cảnh** `tools/canh_bao.py` theo `references/luat-chuoi-canh.md` (từ nhận xét về Mẹ dọa tập 3): giọng chưa soát, cảnh chưa đạt mà chưa soát lại, câu hỏi còn chờ, miệng khép khi đang nói, giờ trong ngày, vật ở tay ai, máy quay đơn điệu. Ghi `story/canh_bao.json` cho app Bàn dựng; còn mục chặn thì `pipeline.py final` không dựng. `plan.txt` thêm `@ gio=`, `@ vat=`, `giu=`, `trao=`, `cam=`. 33 ca gài (`thu_canh_bao.py`) cộng 4 ca miệng trong kiem25d.
- **Giữ chỉnh tay**: những gì người dùng cắt, đổi trong app (`story/sua_tay.jsonl`) được đặt lại sau mỗi lần lập kế hoạch; đụng nhau thì dừng và hỏi (`--bo-tay`).
- **Xem trực tiếp trong app**: `render.mjs` ghi cảnh đang vẽ và ảnh nhỏ vào `build/ban_dung/truc_tiep`; `tools/bao_app.mjs` báo việc đang làm, hỏi và nhận góp ý.
- Sửa: `audit_prep.py --merge` lấy lần soát mới nhất theo giờ ghi tệp (trước đây theo tên tệp, bản cũ có thể đè bản mới); `thu_het.sh` chạy 3 lỗi một lúc và đếm đủ số lỗi.
- Gỡ `engine/nguoi3d`, `tools/nguoi3d`, `tools/kiem3d`, `references/quy-tac-nguoi-3d.md`, `bang-dong-tac.mp4`. **Dự án dựng bằng người 3D cũ không dựng lại được bằng bản này**: giữ kit 6.2.0 trong studio cho dự án đó.
- Mặc định mới trong `channel/brand.json`: `characterLine`, `insertLine` (`me-doa-2d`, chỉ ảnh chèn 2D toàn khung). Quy tắc: `references/quy-tac-nguoi-25d.md`. Cảnh mẫu: `examples/dan-vai-25d`.

## 6.2.0 — mặt quay cận thêm chi tiết
- `engine/nguoi3d/can_mat.js`: `n.mat('meu', { can: 'B' })` cho cận mặt thường, `'C'` cho cận cao trào. Có cho mẹ, Tèo, Tí, bà Tư, bố với 5 nét mếu, khóc, sợ, sốc, cười. Không ghi `can` thì hình như cũ. Quy tắc chọn mức ở shot-planner, shot-builder và `quy-tac-nguoi-3d.md`.
- Sửa vệt đen trên mũi khi người cúi hoặc ngẩng mà máy nhìn chính diện: nét mũi vẽ `<` giờ tắt theo cả góc dọc.

## 6.1.0 — bước kiểm chuyển động thấy lại người 3D, dọn tài liệu
- `render.mjs --qc` kiểm lại người 3D (`engine/nguoi3d`): từ 6.0.0 nó không thấy người nào nên mọi lỗi xuyên vật, ngồi trên không, cắt đầu, che mặt, áo lẫn nền đều lọt. Người 3D có `joints()`, nhãn `TEO`, `ME`, `BATU`…; shot ghi `"qcSubject": "TEO"`.
- Lỗi đỏ mới: **lơ lửng** (không có gì dưới chân lẫn dưới hông), **đầu ra khỏi mép trên** khi thân còn trong khung. Màu áo người 3D: đỏ khi ΔE < 10, vàng 10–15; lấy mẫu ngoài bờ vai, bỏ qua cảnh cận. Thử bằng 5 lỗi cài sẵn: cả 5 đỏ; 2 dự án Chương 4 thật: 0 đỏ.
- `--changed` / `--changed-qc` nhận cả shot viết qua hàm phụ (`shot('s7', …)`): trước đây sửa shot xong QC báo "nothing changed". Bộ nhớ đệm render tính cả file phụ trong `scenes/` (bản vá P-05 của studio) và thư mục con của `engine/`.
- Bỏ bước kiểm tay của khuôn mẫu cũ, khóa `subscribeGag`, chú thích `cast.js`; tài liệu API không còn nhắc `ghostGrab`, người mực, `armR`. Lịch sử phiên bản chuyển sang `CHANGELOG.md`.

## 6.0.0 — chỉ còn người 3D (đợt 2)
- Gỡ hẳn hệ người cũ: khung xương `T.character` (rig3d.js, costume3d.js, age3d.js), người vẽ mực (ink37.js, ink37_people.js, vn42_people.js), động tác cũ (act10.js, act33.js, vn42_acts.js, ACT45/GHEP/fearStep trong vn45_kit, các hàm tư thế trong vn41_kit và vn43_kit), shot mẫu (templates3d.js, `tools/gen_shots.py`), nút đăng ký (gag.js, `subscribeGag`), `ghostGrab`, `passersby`, `FX3.ghosts`.
- Gỡ roster vai: `channel/cast.js`, `tools/cast_check.py`, `tools/cast_match.py`, `render.mjs --roles/--poses/--khung/--dong-tac` và các shot xem mẫu; `promote.py` không còn nhận vai; `brand.json` bỏ `voice.roles`.
- Người duy nhất trong khung 3D: `engine/nguoi3d` (mẹ, Tèo, bà Tư, bố, Tí). Người 2D (`nguoi2d*`) chỉ còn ở ảnh chèn 2D toàn khung.
- Mới: `tools/batches.py` chia shot thành lô (phần chia lô của gen_shots cũ); `engine/door3d.js` giữ cánh cửa bản lề `T.W.swingDoor`.
- Bỏ 13 thư mục ví dụ dùng người cũ (còn `catalog`, `diagram-gallery`). Tài liệu, agent và các bước quy trình viết lại theo người 3D: không còn shot mẫu, roster hay `cast_check`.
- Dự án cũ dùng người cũ (mẹ dọa tập 1–2, con_tu_tuong_lai, nhaBaTu-5goc) không dựng lại được bằng bản này.

## 5.11.0 — dọn bộ người cũ (đợt 1)
- Bỏ phần chỉ dành cho người khung xương cũ, không dự án nào còn dùng: `T.act3` (act30.js, 17 động tác phức tạp), `T.ppl` (people30.js: tuổi, vóc dáng, trang phục, sinh vật), `T.mocap` (mocap30.js), demo `examples/v3-action`.
- Bỏ `render.mjs --turn360` (bảng xoay 360 cho vai roster) và `--ages` (bảng tuổi chibi) cùng `tools/turn360_shot.js`, `tools/turn360_sheet.py`, `tools/age_sheet_shot.js`.
- `packs/topics.json` không còn gợi ý trang phục, sinh vật, động tác `T.act3`; `engine/catalog.json` bỏ 17 mục `act3.*`.
- Đã kiểm: dựng ảnh tĩnh Chương 4 (người 3D) và set nhà bà Tư (người cũ) giống hệt từng điểm ảnh với 5.10.0.

## 5.10.0 — bài học từ lỗi: cầm vật, che mặt, viền đen
- `engine/nguoi3d/cam.js`: `camVat` đặt cán đi ngang lòng tay, ngón ôm quanh; dáng cầm quạt rủ và đang quạt làm sẵn.
- kiem3d: vật cầm lệch khỏi lòng tay (`vat-lech-tay`), vật che mắt miệng (`vat-che-mat`); `cat-dau` tính cả viền đen điện ảnh; `st.san` cho người đứng trên bậc.
- Bàn tay tô phẳng hơn, hết vệt xám trên khớp ngón. Giữ ánh đèn mặt ban đêm trong bộ cảnh nướng sáng.

## 5.9.0 — cả tập 10 phút: một kiểu người, không gian, nhịp, âm thanh
- Người 3D cho mọi vai tập 3: bà Tư, bố, Tí (thân mới, dựng từ thông số vai 2D đã duyệt), đứa kia và Tèo ma da dùng thân Tèo. Bộ dựng `tools/nguoi3d/dung.py`.
- kiem3d: người vẽ phẳng chung khung với người 3D (`tron-kieu-nguoi`), máy vượt trục 180° giữa hai shot (`vuot-truc`), đổi hướng đi (`doi-huong`), mốc theo tên mesh của bộ cảnh. Tìm ra một lỗi vượt trục thật ở cảnh 10 (k6→k7).
- `tools/toan_tap.py`: kiểm cả tập trên video đã dựng (khung lặp, đoạn phẳng, cú giật, độ to, giọng chìm, tiếng nền, cảnh tối, tông ấm/lạnh, bong bóng thoại), bảng xem nhanh `--bang`, 11 lỗi gài `--thu-het`. Chỉnh ngưỡng trên mẹ dọa tập 2. `gate.py --send` tự chạy.
- Quy tắc 31–50 (mục I–L).

## 5.8.0 — sổ liên tục cho cả tập
- `story/lien_tuc.json`: sự thật cố định (vd. vết bỏng ở chân TRÁI của mẹ), trạng thái chỉ đi một chiều (mực nước ao), mốc đứng yên (ô nước tròn). kiem3d báo đỏ khi một cảnh vẽ hoặc khai ngược sổ, và khi kịch bản/kế hoạch có chữ ngược sổ ("cổ chân phải").
- `me.bong(k, 'T'|'P')`: vết bỏng chỉ vẽ ở một chân.
- 4 lỗi gài mới (`seo`, `khai`, `nguoc`, `moc`); `thu_het.sh` đọc được cả dạng `THU.ten = {…}`; lỗi gài được chạy trên nhiều cảnh (`canh: 'k4,k5'`).
- Quy tắc 26–30 (mục H) trong `references/quy-tac-nguoi-3d.md`.

## 5.7.0 — người 3D, 22 động tác mẫu, tự bắt lỗi
- `engine/nguoi3d/`: mẹ và Tèo thành mô hình 3D cel-shaded có xương (IK tay chân, mặt vẽ tay giữ nguyên), 22 động tác mẫu ghép được (`mau.js`): đi, chạy, rón rén, ngồi xổm, ngồi ghế, cúi nhặt, bê, với, đưa, chỉ, quỳ, ôm, co ro, giật mình, lau nước mắt, gật, lắc, ngoái, vẫy…
- `tools/nguoi3d/chay_mau.sh`: Blender làm mượt chuyển động (~5 giây). Bảng xem: `references/bang-dong-tac.mp4`.
- `tools/kiem3d/`: tự bắt lỗi trên xương trước khi dựng hình (cắt đầu, mặt bị che, mẩu người ở mép, chìm sàn, trượt chân, lơ lửng, tay hụt, gãy cổ, giật khớp, người xuyên người, đồ đâm vào người). Chỉ báo cái người xem thấy được. `thu_het.sh` gài lại lỗi cũ, mỗi lỗi phải ra đỏ. `gate.py --send` tự chạy khi dự án có `story/kiem3d.json`.
- `references/quy-tac-nguoi-3d.md`: 25 quy tắc đúc kết (động tác, đồ vật, khung hình, đọc kết quả kiểm, chứng minh công cụ, trước khi gửi).

## 5.6.0 — cổng kiểm trước khi gửi, người vẽ biết thở
- `tools/gate.py`: mọi bản dựng đều được đo. Cảnh đứng hình là dựng thất bại, không trộn tiếng. File trong `out/` mang tên `CHUA_QUA_CONG_…` cho tới khi hết cảnh đỏ, hết số liệu lệch và mọi mục soi bằng mắt đã có ghi chú.
- QC có loại lỗi `still` (đứng hình), và kiểm đầu, nón bị cắt cho cả người vẽ tay.
- `engine/the2d.js` (thẻ vẽ tay trong cảnh 3D) và `engine/nguoi2d_song.js`: người vẽ tự thở, chớp mắt, đưa mắt. Muốn đứng im phải ghi lý do.
- Mỗi lời chê ghi bằng `retro.mjs --note` tự thành một mục kiểm cho video sau (`channel/complaints.json`; danh sách có sẵn: `tools/complaints.json`).

## 5.5.0 — ngồi xuống, đứng lên thật mượt
- 7 tư thế có cả đường vào và đường ra: ngồi xổm, ngồi xổm làm việc, ngồi ghế, quỳ, xếp bằng, ngồi bệt, bó gối. Nhịp chuyển động làm bằng Blender, plugin vẽ lại nhân vật ở từng khung hình; chân bám đất.
- `K.dongTac` và `K.camDongTac` trong cảnh; `node render.mjs --project P --dong-tac` ra video mẫu. Không cần Blender khi làm phim, chỉ cần khi muốn sửa nhịp (`blender/chuyen_dong.py`).

## 5.4.0 — khung mẫu cho tư thế khó
- 13 khung mẫu vẽ riêng, mỗi khung kèm góc máy: nằm ngửa, nằm nghiêng, chăm người nằm, ngồi bệt, ngồi xổm, ngồi xổm làm việc, bó gối, xếp bằng, ngồi ghế, quỳ, gục khóc, ôm con, bế con trên lòng.
- Máy quay luôn ngang tầm người, thân xoay 3/4. QC báo đỏ khi quay tư thế khó từ trên cao (hơn 30°), từ sau lưng, hoặc ôm hai người cao gần bằng nhau.
- `node render.mjs --project P --khung` ra ảnh mẫu của cả bộ.

## 5.3.0 — cảnh nằm giường nhìn ngang
- Người nằm vẽ lại: mặt quay về người xem, đầu lún vào gối hoa, chăn mỏng kẻ sọc đắp ngang bụng (`chanMong`), hai bàn chân thò ra ngoài.
- Góc máy mới `camGiuong(set, 'ngang')`: đứng ngang giường, người nằm vắt ngang khung hình.
- `--qc` báo đỏ khi người nằm bị chéo quá 15° trên màn hình hoặc quay thẳng từ trên xuống.

## 5.2.0 — vẽ tay lại dáng nằm, dáng ngồi ghế, bàn tay, quạt nan
- Người nằm là một hình vẽ tay liền (ngửa, ngửa tay xếp bụng, nghiêng, quay lưng), không còn ghép từ khớp.
- Ngồi ghế: đùi và ống chân là một nét cong mềm, có nếp gối; tay nghỉ trên đùi.
- 12 kiểu bàn tay vẽ lại đầy đặn, bớt xương. Tay cầm đồ nắm đúng chỗ cầm.
- Quạt nan vẽ tay (nan đan, sọc đỏ, cán tre), luôn xoay mặt về máy quay. Buồng quê nướng lại, quạt trên giường là đồ rời: `{ fan: false }` để bỏ.

## 5.1.0 — dáng ngồi, nằm tự nhiên
- Nhân vật 2D ngồi xổm, bó gối, xếp bằng, ngồi ghế, nằm theo đúng dáng người thật; hông chạm ghế, đầu nằm trên gối, tay nghỉ trên đùi, có bóng dưới người nằm.
- Luật góc máy cho dáng thấp (bảng trong `references/ink-people.md`): dáng nào khó đọc thì đổi góc hoặc đổi cảnh, không để người trông gượng.
- `--qc` có thêm loại lỗi `pose` (ngồi hổng ghế, quay dọc thân người nằm, ngồi xổm chính diện, đầu lệch gối) và chạy nhanh gấp khoảng 3 lần.
- `--poses`: bảng 18 dáng nhìn từ 6 hướng để chọn góc. `ch.lan(r)`: lăn người đang nằm.
- Sửa tràn bộ nhớ card đồ hoạ khi dựng nhiều cảnh liền (ảnh đen từ khoảng cảnh 155).

## 5.0.0 — bộ nhân vật 2D làng quê là mặc định
- Chín nhân vật đã duyệt (Tèo, Tí, mẹ, bố, bà Tư, đứa kia, Tèo ma da, bác nông dân, cô gánh hàng) vẽ 2D thật, đứng trong cảnh 3D. Vai khác tự ra cùng nét vẽ.
- Cách viết cảnh không đổi. Muốn dùng người cũ: `"people": "miko"` trong `config.json` của dự án. Dự án cũ kiểu `cine` giữ nguyên.

## 4.8.0
- Mới `tools/nang_luc.py`: phiếu **năng lực 3D** cho người viết kịch bản. Hỏi "dựng được không?" cho từng vật, vai, bối cảnh, hành động và trả 🟢 dựng được / 🟡 xem ảnh tĩnh trước / 🔴 chưa khớp. Sinh `NANG_LUC_3D.md` và `SO_GHI_LOI_HINH.md`; `--hoi "<vật>"…` để hỏi nhanh.
- Nguồn dữ liệu: catalog, roster `channel/cast.js`, bối cảnh dựng riêng (`sets3d/`, `projects/*/scenes/sets/`), **kit riêng của từng video** (`projects/*/scenes/_kit.js`), sổ lỗi `lessons.json`.
- Chi tiết nhỏ (sẹo, đếm ngón, chớp mắt, giọt nước…) luôn bị đánh 🟡 kèm gợi ý thay bằng dấu hiệu lớn (băng trắng, bóng bàn tay…); trùng chữ chỉ là gợi ý, không coi là khớp.
- Tài liệu: `references/nang-luc.md`. Cặp với plugin kịch bản 0.3.0 (hợp đồng hình: nhãn `[Ý]`, `[B]`, `[GIỮ]`, `[CẢNH KHÓ]`).

## 4.7.2
- Sửa lỗi của 4.7.1: `channel/cast.js` báo "Cannot access 'PARENT' before initialization" (vai `NGUOI_LANG_2_ROLE` đứng trước `PARENT`), làm hỏng roster của mọi dự án.
- `promote.py --apply-role` giờ đặt vai mới sau vai gốc của nó, không còn chèn trước.

## 4.7.1
- `promote.py --apply-role` chép đủ vai viết nhiều dòng (trước đây chỉ chép dòng đầu và làm hỏng `cast.js`).
- Roster có thêm 10 vai của Mẹ dọa tập 2: TEO_ROLE, TI_ROLE, MOM_QUE_ROLE, DAD_QUE_ROLE, DOI_KIA_ROLE, TEO_MA_ROLE, MOM_QUE_CHAN_ROLE, BA_TU_ROLE, NGUOI_LANG_ROLE, NGUOI_LANG_2_ROLE.

## Mới trong 4.7.0: đọc được trước khi dựng (rút từ Mẹ dọa tập 2)
Tập 2 audit lần đầu chỉ đạt 36%, sau một vòng sửa 52%: kế hoạch đòi chi tiết quá nhỏ (sẹo, ngón tay, nan quạt, da nổi gai) mà engine không vẽ nổi ở 2 giây. 12 thay đổi:
- **Ngân sách đọc được** trong `plan_shots.py`: chi tiết `micro` phải có dấu hiệu LỚN; shot rủi ro bắt buộc có `fallback=` giữ nghĩa truyện; cảnh tĩnh dài có hành động nhỏ lặp lại.
- **Kit trước shot**: `kit-builder` liệt kê tài sản thiếu, dựng một lần, ảnh thử ở đúng khung. **Hai điểm dừng duyệt** (ảnh kit; đoạn mẫu 60–90 s) ở máy bàn.
- **Audit theo batch** (`audit_prep.py --ids … --tag …`), shot hành động chấm **3 khung**; `selfCheck` không còn là lý do bỏ qua.
- **Cổng 70%** (`GATE`, `pipeline.py final` dừng), chỉ sửa thật `framing/physics/light`, còn lại về fallback; `yield_report.py` dừng khi dưới 0,5 shot/100k token.
- **QC cứng**: đầu cách mép trên ≥ 6%, mặt bị che ≥ 80%, nhân vật chính ≥ 25% chiều cao khung.
- **Mặc định**: `speechBubbles` tắt, không tự thêm `scream`, subscribe gag tránh cảnh giật.
- **Công cụ chạy song song**: `render.mjs --stills-dir`, `shots_patch.py` (khoá, `--looked`), `show_still.py`, `--project` nhận slug hoặc đường dẫn, `shows` cũng thoả `who`.
- `cast_check.py` cảnh báo hai nhân vật giống nhau; file `references/audit-brief.md`, `builder-brief.md`, `fix-brief.md` khi agent plugin không hiện. Chi tiết: `skills/make-3d-video/references/readability-4-7.md`.

## Mới trong 4.6.0: âm thanh thu thật ở Việt Nam
- Kho `audio/real/`: bản thu thật, đã kiểm nơi thu (Việt Nam, ưu tiên miền Bắc) và giấy phép (chỉ CC0/CC-BY) trên trang gốc.
- Gọi bằng tên như mọi tiếng khác: `that_ve_sau`, `that_ech_dem`, `that_dong_lua`, `that_lang_que` (dùng cho "Mẹ dọa" tập 2); thêm `that_loa_phuong`, `that_pho_hanoi`, `that_mua_dem`.
- `mix.py` tự ghi dòng ghi nguồn vào `story/CREDITS_AM_THANH.txt` để dán vào mô tả video.

## Mới trong 4.5.0: làm được "Mẹ dọa" tập 2

| # | Thay đổi |
|---|---|
| 1 | **W1 cửa sổ nước** (`waterWindow` + `offscreen`): miệng chum, chậu, bát nhìn từ đáy ao, cảnh nhà hiện xuyên qua và rung theo gợn |
| 2 | **Ma da**: người mực `maDa` (da xám xanh, không chớp mắt, gân), tay `ghostGrab` mọc dài từng ngón, gập ngón để đếm |
| 3 | **Bà Tư**: nón mê `nonMe`, vo rau trên bậc (`ACT45.voRau`), bóng bà cụ đội nón mê trên bờ |
| 4 | **Cảnh 58**: `fearStep` bước xuống bậc mỗi bước ≥ 2,5 s, chân lơ lửng rồi mới hạ; quạt nan run; tay siết trắng khớp (W2); sẹo bỏng ở cổ chân `scar` |
| 5 | Bóng trên bờ: thêm dáng mẹ cầm quạt, đàn ông, bóng biết đi; mép bóng mờ và méo |
| 6 | Đổi tông ấm/lạnh trong một shot (`toneShift`), chia khung (`panels`), mờ trắng mặt người bị quên (`fadeSpots`) |
| 7 | Dấu chân khô dần, bùn bốc, dây cước đứt trôi, rào tre có lỗ, Tí ho bò lên bờ |
| 8 | Âm: `hush=` lặng có giữ tiếng, `muffle=` nghe qua nước, `redub=` một câu "Dạ" nghe y hệt hai lần |
| 9 | `shot-planner` đọc được kế hoạch chi tiết `KE_HOACH_DUNG_CANH*.md` và tra mã góc máy trong `references/camera-codes.md` |
| 10 | Các hàm phụ của tập 1 chuyển vào plugin (`vn45_kit.js`) |

## Mới trong 4.4.0: nhanh hơn, ít token hơn, một phiên cho mỗi video

| # | Thay đổi | Vì sao (đo trên "Mẹ dọa" tập 1) |
|---|---|---|
| 1 | Mỗi video chỉ dùng **một phiên chạy Sonnet**. Hết mỗi pha, plugin ghi STATE.md rồi nhắc "Gõ `/clear` rồi gõ `/make-3d-video tiếp <slug>`" | Phiên chính chạy Opus 707 lượt, ngữ cảnh 200–470k: ~155M token chỉ cho phần chuẩn bị |
| 2 | Chuyện không thuộc video (hướng series, kịch bản, plugin) đưa sang phiên riêng | Phần trò chuyện ngoài lề tốn 37M token ở ngữ cảnh 300–470k |
| 3 | Duyệt theo lô: mỗi nhóm (bối cảnh, đạo cụ, động tác) gửi một tờ ảnh đánh số (`tools/sheet_images.py`) | Trước đây duyệt từng món, mỗi lượt duyệt tốn hơn 0,3M |
| 4 | `plan_shots.py` tự gắn cờ `risk` cho shot dễ hỏng và thêm sẵn phương án dự phòng; khi sửa, lỗi loại động tác / ánh sáng / vai dựng thẳng phương án dự phòng; `build=fallback` dựng dự phòng ngay từ đầu | Lần soát đầu 85/129 shot đạt; một vòng sửa chỉ cứu 16/44 shot, riêng ba loại lỗi kia chỉ 5/22 |
| 5 | Agent mới `shot-planner` (Opus) viết kế hoạch shot; `kit-builder` chuyển về Sonnet, chỉ dùng Opus khi thiết kế bối cảnh hoặc nhân vật mới | Phiên chính giữ được Sonnet; kit chạy Opus mất 77 phút và 10,4M |
| 6 | Nhạc nền được giữ lại (`build/music.key`) và chỉ tạo lại khi kế hoạch nhạc thay đổi | Mỗi lần ghép âm thanh tạo lại nhạc mất 17 phút, lần trước ghép 2 lần |
| 7 | `pipeline.py final` render luôn các Short (`short*.json`); `tools/short_project.py` tạo sẵn bản dọc 9:16 | Short trước làm tay sau khi xong bản chính, bản 1 bị chê, tổng ~1 giờ 45 phút |
| 8 | Một phiên giữ quyền quyết định; phiên khác chỉ ghi vào `## Proposals` | 3 phiên đổi quyết định về Short 4 lần, ~30 tin nhắn chuyển qua lại |
| 9 | Các batch chạy song song viết hàm phụ vào `scenes/_kit_<bid>.js` | Hai batch từng ghi đè `_kit.js` của nhau |

## Mới trong 4.3.0 — sửa tận gốc các lỗi của tập 1 "Mẹ dọa", tiết kiệm token

- **Nhạc chỉ ở chỗ cần** (mặc định `config.music.mode: "accent"`): mở đầu, cao trào, đoạn chuyển, kết. Mỗi đoạn nhạc ghi lý do, `music=off` đóng đoạn. Kế hoạch cảnh báo khi nhạc > 45% thời lượng. `"bed"` = kiểu cũ.
- **Jump scare** `scare=face|hand|sound`: lặng 0,8 s, cắt smash, stinger + hit (+ `scream`), máy rung `boom`. Cảnh báo khi video ma có 0 scare, khi các scare cách nhau < 60 s hoặc khi có nhạc trong 8 s trước scare.
- **Người mực:** tóc dài nhìn từ sau tách lọn và lắc theo nhịp chạy. Mẹ quê để búi (`bunXo` = búi tuột). Gấu quần và quai dép có nét khép. Dép `sandalStyle` gồm `toOng`, `kep`, `quaiHau`: trẻ quê đi dép tổ ong, chân đất chỉ khi shot yêu cầu hoặc nhân vật ướt. Thêm mặt `angry` mới cùng `gao`, `tucGian`, `hetHot`, `hoang`, `furious`.
- **Ao:** `caRo` tự giữ tư thế nằm (`lay`), có `flop()` để giãy và `fishJump()` để cá vọt lên. `ghostGrab()` là tay ma 3D túm cổ chân rồi giật. Bọt nước là quả cầu thật, thêm `splash()`. Hàm dùng chung của tập 1 nằm trong `engine/vn43_kit.js`.
- **Âm Việt + nhạc cụ Việt** (19 âm, đàn tranh/bầu/sáo/mõ/trống) đã vào kit. **Short:** `tools/make_short.py` (móc → thân → đứng hình + câu hỏi), xem `references/shorts.md`.
- **Pipeline:** mọi tool in UTF-8 nên tên có dấu không còn làm hỏng các bước sau mix. Chạy lại plan giữ nguyên các trường cũ. Thời lượng tự đồng bộ, QC lấy 0 mẫu = đỏ.
- **Token:** chia mô hình (Opus cho việc nặng, Sonnet cho điều phối/sửa/audit, agent `runner` chạy Haiku cho việc chạy lệnh). Chuyển phiên ở 150k. Áp dụng quy tắc "sửa 1 vòng rồi dùng dự phòng" (`references/workflow-rules.md`). Auditor kiểm thêm 6 lỗi đã gặp.

## Mới trong 4.2.0 — làng quê Việt và hình nước (từ tập "Nếu Lời Mẹ Dọa Biến Thành Sự Thật?")

- **Bốn set làng quê dựng trong Blender:** `aoLang` (ao làng, cầu ao bậc đá), `sanQue` (sân gạch, nhà ba gian, chum, đống rơm, chuồng gà), `buongQue` (buồng ngủ trưa/đêm/sáng, giường tre, song cửa), `bepQue` (bếp quê, mâm tối). Đáy ao: `pondBottom`, `pondSplit` (nửa trên nửa dưới, lặn).
- **Động tác** `engine/vn42_acts.js`: rón rén, quăng câu, giật cá, trượt bậc, vùng vẫy, chìm, bò lên bờ, mẹ cầm roi đuổi, chạy trốn (`amp` cho bước êm khi rượt dài), co góc bếp, húp canh, quạt nan khi nằm, suỵt.
- **Hình nước** `engine/vn42_fx.js`: bóng dưới ao tự cử động (`mirrorUnder`), bóng người trên bờ méo theo sóng nhìn từ đáy (`bankShadow`, có dáng khoanh tay), bọt theo miệng (`bubbles`), hơi nóng mặt ao kiểu hoạt hình (`heatHaze`).
- **Đồ vật** `engine/vn42_props.js`: cá rô (sống/chết), ốc, vạt áo đựng ốc, bát canh đỗ, thìa/lọ đường, rổ rau, dao cùn, dấu chân ướt, cần câu tre, quạt nan.
- **Mặt mực:** biểu cảm `maMi` (mắt ma, cười rợn), ngón trỏ "suỵt" không còn giống ngón giữa, tay ở cằm vẽ trước mặt.
- **Giọng tự thu** `tools/own_voice.py`: căn chữ toàn cục, số → chữ, `--no-vad` giữ câu thì thầm.
- Bài học: trẻ con chạy thật chỉ ~1,5 m/s (nhanh hơn chân trượt); cú rượt dài thì tua nhanh khi dựng. Ink không nhận scale âm. Set nướng sáng: bóng nhà/cây không dịch được.

## Mới trong 4.1.0 — làm đúng từ đầu, sửa ít, render lại theo cảnh (rút từ video "Con từ tương lai")
- **Kho Việt Nam 2006**: 6 bối cảnh Blender (`pho2006`, `ngo2006`, `phongNgu2006`, `bep2006`, `phongTro2014`, `phongLamViec`); thư viện
  `/engine/vn41_kit.js` (nằm giường, camera xe đạp, đạp xe chở người, lái Cub, rút tiền, CRT, chat 2006, chân chạm sàn, giữ khoảng cách)
  và `/engine/vn41_props.js` (tiền polymer 50.000, xấp tiền, mưa tiền, giáp/cánh/kiếm phát sáng, roi mây, dép tổ ong, mâm cơm…);
  vai `BAN_LON_ROLE`; 19 tiếng động Việt tổng hợp + 6 nền âm theo nơi; 41 mục mẫu Việt trong `vn_book.json`.
- **Kho cử chỉ + biểu cảm** `K.CU_CHI`: 3 ngón, like, đập tay, nhún vai, mếu, khóc to, cười rạng rỡ, mắt rưng, bĩu môi, ngượng.
- **Kế hoạch ghi "phải thấy gì"** (`face=`, `hands=` thêm vào `who= do= props=`); 17–21 cảnh/phút (trên 22 là lỗi); khuôn ~70% (mục tiêu mềm,
  chỉ khi khuôn thể hiện đủ beat; tối đa 85%); báo khi nút đăng ký đè cảnh cận.
- **Kiểm tra chặt hơn**: cảnh crash là lỗi đỏ (trước đây báo 0 đỏ); đầu bị cắt mép trên, chủ thể ngoài khung là đỏ; chân trượt > 1,5 m/s là đỏ;
  chủ thể quá bé, ảnh quá sáng/tối được đánh dấu; chữ Việt mất dấu và tờ tiền không có thật bị bắt trong `line_check`.
- **Rà soát ngay sau mỗi lô**, shot-builder tự so ảnh với beat (`selfCheck`), auditor chỉ mở cảnh rủi ro; agent báo cáo ≤ 5 dòng;
  bối cảnh mới duyệt bằng 1 ảnh phác trước khi dựng chi tiết; ảnh tĩnh lô đầu gửi người dùng sớm.
- **Nhanh hơn mà không giảm chất lượng**: QC chỉ chạy lại cảnh đã đổi (`.qc_stamp`, `--changed-qc`), render bản cuối bỏ QC khi không có gì đổi;
  render chia đoạn theo cảnh và giữ trong `build/parts_cache/` (sửa 1 cảnh chỉ render lại đoạn đó); `pipeline.py final --no-qc`, tự dừng
  render cũ còn treo; `plan|audit|qc` không chạy khi ngữ cảnh > 200k.
- Poster quán net mặc định tên hư cấu (không tên game thật).

## Mới trong 4.0.0 — chỉ còn nhân vật nét mực, phố Việt Nam hiện đại bằng Blender
- **Xóa hẳn người 3D cũ**: thân que, tóc và quần áo dựng khối, kiểu Ink Stickman, `--people`. Đám đông nền cũng vẽ bằng nét mực. Dựng lại video cũ sẽ ra người mới.
- **`duongPho` = phố hiện đại** (`phoHienDai`): nhà ống, biển hiệu, xe máy, dây điện, xe bánh mì; ba buổi ngày, chiều, đêm.
- Góc nhìn thứ nhất (`T.pov`) vẽ hai cánh tay nét mực. `bl_kit.py` dựng nhanh hơn nhiều (bmesh).

## Mới trong 3.7.0 — nhân vật nét mực, trang phục Việt Nam
- **40 vai mặc đồ Việt Nam** (`engine/ink37_people.js`), tự nhận theo vai; thêm XE_OM, XICH_LO, GANH_HANG, NONG_DAN.
- **Tay ống tròn, bàn tay nhỏ** đổi dáng mượt (chỉ, xoè, giơ ngón cái, hai ngón, đếm). Tư thế, đi lại, ngồi, QC dùng chung với người 3D.
- Hướng dẫn và điểm yếu đã biết: `references/ink-people.md`.

## Mới trong 3.6.0 — bắt đầu từ kịch bản đã duyệt, 4 pha rõ ràng
- **Bỏ phần kịch bản:** mức Sâu, `script_check.py`, `retention.py`, agent `script-gate` / `script-reviewer`, pha A1. Plugin không chấm, không sửa kịch bản.
- **4 pha:** giọng → kế hoạch cảnh → dựng và kiểm → xuất bản (`references/stages/1-voice.md` … `4-deliver.md`). Ngữ cảnh quá 200k thì sang phiên mới (`token_report.py --now`).
- **`story/plan.txt` + `tools/plan_shots.py`:** mỗi cảnh một dòng, neo vào từ trong lời; sinh `shots.json` và `visual_beats.json`. Nhãn K (hook, cao trào), A (làm tay), B (mẫu, tối đa 60%).
- **Lô `k..`** cho cảnh K, dựng bằng Opus. **`say_check.py`:** từ giọng đọc dễ sai. **`keep_library.py`:** giữ mã của video trước khi dọn. **`token_report.py`:** đo token.
- **Đánh giá tài nguyên (`tools/assess.py`, bước 2.2b):** mỗi bối cảnh, đạo cụ, động tác, nhân vật, trang phục, biểu cảm có kết luận dùng / làm lại / làm mới kèm lý do; video Việt tự loại đồ kiểu Mỹ. Món mới phải có ảnh đạt mới được kiểm cảnh.
- **Sổ Việt Nam (`engine/vn_book.json` + `channel/vn_book.json`):** nhớ món đã loại, chi tiết và nguồn đã tìm, món đã dựng; video sau tự dùng lại.
- **`T.W.quanNet2000`:** quán net Việt Nam 2002–2008 dựng bằng Blender (ngày, đêm).
- **Khớp từ giữ dấu tiếng Việt** ("đạp" khác "đập", "mẹ" khác "me"), tuổi nhân vật ghi bằng số được.
- Mặc định tiếng Việt, 1440p → 4K. Các mục cũ bên dưới nhắc tới mức Sâu hay `script_check.py` chỉ còn là lịch sử.

## Mới trong 3.5.0 — bối cảnh dựng bằng Blender, đồ vật Việt Nam, phòng sáng hơn
- **`T.W.lopHoc90`**: lớp học Việt Nam dựng trong Blender, ánh sáng nướng sẵn cho ba buổi (`day`, `dusk`, `night`). Engine vẫn là Three.js: không render bằng Blender.
- **`kit/blender/`**: hơn 50 đồ vật Việt Nam (`props_vn.py`), bộ vân tường, gạch, gỗ (`tex.py`), công cụ dựng một lệnh (`build_set.py`). Cần Blender 4.2 trở lên chỉ khi dựng bối cảnh mới.
- **Sửa ánh sáng phòng cũ**: `interiorWarm`, `interiorCool` trước đây tối gấp đôi video mẫu; độ sáng trung vị nay tăng khoảng gấp đôi.
- **QC chuyển động** thấy được bàn, tường, tủ của bối cảnh Blender nhờ các khối ẩn.

## Mới trong 3.3.2 — vòng tự kiểm bằng mắt rẻ hơn khoảng 30 lần
- **Ảnh ghép 2×2:** `audit_prep.py` ghép 4 cảnh vào một ảnh, 6 ảnh một lô; mỗi lô một agent `shot-auditor` chạy song song, gộp bằng `--merge` (một dòng kết quả).
- **Chỉ kiểm cảnh rủi ro:** hành động tay, đạo cụ, cận đồ vật, cảnh làm tay, cảnh đầu mỗi bối cảnh, cảnh bị `line_check`/QC cảnh báo; cảnh thường lấy mẫu 1/4 (`--all` để kiểm hết).
- **Agent kiểm định chạy Sonnet;** kiểm lại cảnh đã sửa bằng ảnh cỡ lớn (`--only`).
- **`line_check` in gọn:** 15 dòng đầu, bảng đầy đủ ở `build/line_check.md`.
- **Hành động tay khi đang ngồi** chỉ đổi thân trên, chân giữ tư thế ngồi.
- Ước tính: khoảng 5,8 triệu → 0,2 triệu token cho video 10 phút.

## Mới trong 3.3.1 — hero V3 thành hero của kênh
- **Hero V3** (người dùng chọn 01/12/2026, thay hero áo phao chanh tóc bạch kim, hero cũ đã bỏ): học sinh Việt Nam tóc đen kiểu anime (chỉ hero có tóc anime), áo sơ mi trắng có nơ đỏ, tay áo ngắn màu chanh, băng đô chanh, túi đeo chéo chanh, quần xanh than, giày trắng sọc chanh; màu chanh chỉ dành cho hero. Bạn cùng lớp mặc đồng phục trắng ngả xám (#d2d3da). Nằm trong `channel/cast.js` (cài mới) và `engine/rig3d.js`, `hair3d.js`, `gag.js` (tay áo, nơ, túi, băng đô, tay có hình khối; `print: 'floral'` bản nháp).

## Mới trong 3.3.0 — bối cảnh Việt Nam cuối thập niên 90, bỏ quy tắc mở đầu
- **5 bối cảnh mới (`engine/vn90.js`):** `T.W.classroom90` (lớp học 1998: bảng đen, bục giảng, bàn gỗ dài liền ghế, quạt trần, cửa chớp), `T.W.schoolYard90` (sân trường: dãy lớp 2 tầng, cây phượng, nhà để xe đạp), `T.W.alley90` (phố cũ: nhà ống, chuồng cọp, dây điện, gánh xôi), `T.W.home90` (nhà bà: tivi CRT, bàn ghế gỗ, ấm chén, phích, giường màn, gạch hoa), `T.W.clinic90` (trạm xá: giường sắt, truyền dịch).
- **15 đạo cụ:** xe đạp cũ, xe Cub, tivi CRT, quạt trần, quạt cây, phích, ấm chén, bàn học liền ghế, ghế nhựa, nón lá, gánh xôi, cây phượng, nhà ống, giường sắt, dây điện võng. Tất cả đã có trong `catalog.json` (`node render.mjs --catalog classroom90,...`).
- **Việt hoá bối cảnh có sẵn (tự bật ở project `lang: vi`, `engine/vn_dress.js` + `engine/vi_words.js`):** biển hiệu, thực đơn, băng rôn sang tiếng Việt; bỏ cờ Mỹ, hộp thư, vòi cứu hoả, biển STOP, tháp nước; nhà gỗ Mỹ → cặp nhà ống, cửa hàng → nhà phố có biển Việt, cây phong → cây xanh / phượng, xe bán tải → xe máy, xe buýt vàng → xe buýt xanh; phố có thêm xe máy đỗ, dây điện, ghế nhựa; trong nhà có quạt trần; phòng học có băng rôn đỏ. Tắt cho một bối cảnh: `T.W.<set>(st, { vn: false })`; tự trang trí bối cảnh riêng: `T.W.vnDress(st, 'street'|'school'|'home'|'indoor')`. Chưa đổi: khối nhà của `city`, `residential`, toà nhà `highSchool` kiểu Mỹ, chữ vẽ tay trên bảng/menu canvas.
- **Sửa theo góp ý video "Về năm bố mẹ 18 tuổi" (01/12/2026):**
  - **Hành động tay trong khuôn mẫu** (`engine/act33.js`, trường `do:` của từng nhân vật): chép bài, huých vai, xoa tay, giật lấy (+ bị giật), cất vào, lấy ra, ép, nhúng, ăn/uống, bật dậy khỏi giường rồi nhìn quanh, nhìn quanh. Cảnh có hành động tự lùi máy để thấy tay và đạo cụ.
  - **Không còn ngồi trên không:** nhân vật ngồi mà bên dưới không có mặt ghế thì khuôn mẫu tự đặt ghế đẩu gỗ. Bàn học dài cao hơn, ghế băng dày có tấm chắn.
  - **Quạt trần, quạt cây tự quay** theo thời gian khung hình.
  - **Chữ trên màn hình (project tiếng Việt):** Nunito đậm, to hơn 25%, bỏ font có chân mảnh.
  - **Đạo cụ mới:** ghế đẩu gỗ, chậu nhựa có nước gợn và bọt khí, tờ báo, que kem, tủ có ngăn kéo kéo ra được. **Bối cảnh mới:** `bedroom26vn` (phòng ngủ chung cư Việt 2026), `ruralRoad90` (đường đất, ruộng, tre, vũng nước; trời mưa thành bùn).
  - **Tự phát hiện, tự sửa cho mọi video (không chỉ video này):**
    - **Kế hoạch hình ảnh từ chính kịch bản** (`story/visual_beats.json`): mỗi câu ghi ai, làm gì, đồ vật gì, ở đâu; `line_check.py` đối chiếu từng cảnh với kế hoạch đó (từ điển chỉ còn là lớp dự phòng).
    - **QC vật lý tổng quát trên mọi khung hình:** `support` (ngồi/nằm trên không, chân không chạm đất), `action` (tay ra ngoài khung khi đang làm hành động), `prop` (đạo cụ chính của cảnh bị khuất hoặc ra ngoài khung). Dùng được cho bối cảnh mới mà không cần viết thêm luật.
    - **Vòng tự kiểm bằng mắt:** `tools/audit_prep.py` (hoặc `pipeline.py audit`) render một ảnh tĩnh mỗi cảnh ở khoảnh khắc quan trọng; agent `shot-auditor` xem ảnh cạnh câu lời dẫn, ghi `story/audit.json` gồm lỗi và cách sửa cụ thể; sửa xong chạy lại cho các cảnh lỗi đến khi đạt.
    - **Hành động tự mang đạo cụ:** chép bài có bút và vở, ăn có đồ ăn, ép hoa có sách.
    - **Sổ bài học (`retro.mjs`)** có thêm các loại lỗi: hình không có điều lời dẫn nói, ngồi trên không, vai chính không nổi bật, chữ khó đọc; gợi ý bối cảnh theo đúng nước của video.
  - **Quy trình:** `tools/line_check.py` liệt kê mọi động từ, đạo cụ trong lời dẫn mà không cảnh nào cho thấy; khuôn mẫu trên 60% là lỗi (`gen_shots.py`); bỏ qua QC quá 10% số cảnh hoặc không có `qcChecked` là lỗi; bản xem trước gồm 3 đoạn (mở đầu, đoạn hành động, cao trào); `set_match` ưu tiên bối cảnh VN ở project tiếng Việt; vai chính phải có một điểm nhận diện riêng.
- **Bỏ quy tắc mở đầu 30 giây:** `script_check.py` không còn kiểm "Rule stated early" và "Name, age and flash-forward are short"; câu hỏi logic số 10 cũng bỏ. Không còn đọc `prompts/QUY_TAC_VIET_SCRIPT_KENH.md` (file đã xoá).

## Mới trong 3.2.0 — video tiếng Việt
- **Giọng tiếng Việt `tools/tts_vieneu.py`:** VieNeu-TTS v3 Turbo (Apache-2.0, chạy CPU nên GPU rảnh để render), nhân bản giọng kể của kênh (`channel/voices/narrator_vi_ref.wav`), nhân vật khác dùng 25 giọng có sẵn (`preset:Ngọc Linh`…). Cùng đầu ra như Chatterbox (words.json, lines.json…), Whisper tiếng Việt kiểm tra từng đoạn, tự đọc số/%/đô la/"10x"/IQ bằng tiếng Việt.
- **Project `lang: vi`:** `new_project.py --lang vi`, `pipeline.py voice|project --lang vi` (hoặc `brand.json` "lang": "vi").
- **Chữ có dấu:** engine nạp bộ chữ latin-ext + vietnamese cho mọi font; Fredoka không có dấu tiếng Việt nên ở project `vi` được thay bằng Nunito. Nút và màn hình cuối thành "ĐĂNG KÝ", "XEM THÊM NẾU NHƯ".
- Đánh giá giọng (01/12/2026): VieNeu nhân bản giọng kênh sai 2,7% từ (Whisper), Edge 9,6%; ZaloPay F5 không ra tiếng; v-tts, Viterbox, viXTTS không cho dùng thương mại.

## Mới trong 3.1.0 — gọi /make-3d-video tốn ít token hơn, bỏ thumbnail
- **SKILL.md thành bộ chỉ đường** (~5 KB thay vì ~22 KB): chỉ còn luật vàng, luật token và bảng giai đoạn. Chi tiết từng giai đoạn nằm trong `references/stages/` (a-script, a-voice-story, b-shots, c-deliver), chỉ đọc khi tới giai đoạn đó; `/make-3d-video tiếp <slug>` đọc STATE.md rồi đúng một file.
- **Bộ điều phối `tools/pipeline.py`:** `check`, `match`, `voice`, `project`, `qc`, `final` — mỗi giai đoạn máy móc là một lệnh, tự chạy lại một lần khi lỗi, ghi log và STATE.md, in một dòng `RESULT`.
- **Mô tả skill ngắn lại** (nằm trong danh sách skill của mọi phiên).
- **Bỏ phần thumbnail:** skill `/make-thumbnail`, Stage 9, `references/thumbnails.md`, `engine/thumb3d.js`, `engine/thumbcine.js`, `render.mjs --thumbs`, `tools/new_thumbs.mjs`, `tools/thumb_sheet.mjs`, `examples/thumb-cine` (mục 2.1.0 bên dưới chỉ còn là lịch sử).

## Mới trong 3.0.0 — chuyển động phức tạp, góc máy điện ảnh, sẵn sàng cho nhiều chủ đề
- **Khung xương mới:** lưng trên cong được (`chest2`), xương đòn (`clavL/R`), tuỳ chỉnh tỉ lệ cơ thể (`body`, `girth`) — mặt và trang phục giữ nguyên.
- **Chuyển động phức tạp `T.act3`:** ngã 4 hướng + đứng dậy, trượt chân, vấp, đẩy/xô ngã, kéo lê, cõng, speed vault, kong vault, trèo qua tường, nhảy xuống lộn người, trượt dưới rào, bò, leo thang, đẩy vật nặng, né, trúng đòn, đá.
- **17 góc máy mới `T.cam3`:** dolly zoom, arc, orbit 360, bullet time, rail, crane up, top-down, ground track, steadicam, snorricam, hero low, fly-through, whip pan, foreground wipe, overhead, dutch push, rack push; rung camera theo va chạm; tự chọn góc (`"camera": "auto"`); flare anamorphic.
- **Nhân vật cho mọi chủ đề `T.ppl`:** 5 độ tuổi, 5 vóc dáng, 16 bộ trang phục (hiệp sĩ, phi hành gia, cao bồi, pharaoh, lính, pháp sư…), 6 sinh vật (robot, người ngoài hành tinh, zombie, ma, bộ xương, quái vật) — luôn dựng từ roster.
- **23 bối cảnh chủ đề `T.topic`:** sa mạc, rừng rậm, hang động, núi lửa, bắc cực, hẻm núi, Ai Cập, lâu đài, làng trung cổ, miền Tây, La Mã, chiến hào, văn phòng, tòa án, máy bay, xe hơi, tàu điện ngầm, nhà tù, phòng mổ, trạm vũ trụ, mạch máu, nhà ma, thành phố đổ nát.
- **16 ẩn dụ hình ảnh `T.meta`** (đồng hồ cát, xúc xắc, cân, pin, biểu đồ, quả địa cầu, tim đập…) + `packs/metaphors.json`.
- **Thư viện mới:** Rapier (vật lý nướng sẵn: vụn đổ, vật nảy), simplex-noise (địa hình, quả địa cầu), three-mesh-bvh (sẵn cho raycast nhanh), BVHLoader (mocap CMU/100STYLE), GLTFLoader + toon hoá (model CC0 Kenney/Quaternius/KayKit).
- **Chuẩn bị theo chủ đề:** `packs/topics.json` (23 gói: từ khoá → bối cảnh, trang phục, ẩn dụ, hành động, góc máy, nhạc, bảng màu, công thức shot), `tools/readiness.py` chấm % sẵn sàng của kịch bản, `packs/asset_sources.json` (nguồn CC0 + cảnh báo giấy phép phi thương mại).
- Demo: `examples/v3-action` (44 shot). Tài liệu: `references/engine-3.0.md`.

Mọi khung hình đều dựng bằng code (Three.js) và render từng khung một. Không dùng AI tạo ảnh/video, nên nhân vật
giữ nguyên dáng suốt video và chữ luôn nét. Giọng đọc mặc định dùng Chatterbox (MIT, chạy máy cá nhân), dự phòng Kokoro-82M (Apache-2.0).

## Mới trong 2.3.0 — dựng shot bằng mẫu, agent riêng, mỗi giai đoạn một phiên
- **Mẫu cho shot thường** (`engine/templates3d.js`, `tools/gen_shots.py`, `references/templates.md`): shot thiết lập bối cảnh, toàn cảnh, đối thoại, phản ứng, cận cực, insert, đi bộ và sân khấu tím chỉ là một dòng dữ liệu trong `story/tpl_spec.py`. Mỗi video viết `scenes/_places.js` một lần (bối cảnh, vị trí đứng, nhân vật, đạo cụ, hiệu ứng); shot tự sinh vào `scenes/shots/auto_*.js`. Shot đặc biệt (mở đầu, cao trào, tiết lộ, tay cầm đạo cụ, hiệu ứng) vẫn viết tay theo batch, dùng chung bối cảnh. Đo trên "Helping the Wrong Way": 124/215 shot từ mẫu, render giống hệt từng pixel bản thử.
- **Agent riêng của plugin** (`agents/`): `script-gate`, `script-reviewer` (mức Sâu), `kit-builder` (bộ dựng chung, mẫu), `shot-builder` (từng batch shot đặc biệt). Mỗi agent chỉ có 6–8 công cụ thay vì ~50, luật cố định nằm trong agent nên brief rất ngắn.
- **0 lỗi đỏ trong từng batch**, tối đa 60 lượt gọi công cụ mỗi batch, không còn bước "sửa hết lỗi QC" cuối video; dòng `RESULT` của `--qc` liệt kê mọi `qcIgnore`.
- **Mỗi giai đoạn một phiên:** A (script → giọng → phân cảnh), B (dựng shot), C (âm thanh → render → giao). `new_project.py` tạo `story/STATE.md` ghi quyết định, phản hồi và bước tiếp; phiên mới chỉ cần `/make-3d-video tiếp <slug>`.
- **Cheat sheet theo video** (`references/cheatsheet-template.md`): batch chỉ đọc một trang API của video thay vì tài liệu tham chiếu.

## Mới trong 2.2.0 — ít token hơn, tự lo nhân vật và bối cảnh còn thiếu
- **Khớp nhân vật** (`tools/cast_match.py`): kịch bản cần ai thì ghi vào `story/needs.json` → `characters`, so với roster của kênh: ✅ có sẵn, 🟡/❌ tự tạo vai mới trong `scenes/roles_new.js` từ vai gốc gần nhất. `node render.mjs --project P --roles` dựng ảnh mỗi vai mới (trước, ¾, nghiêng, cạnh hero). `cast_check.py` chấp nhận các vai này.
- **Khớp bối cảnh không dừng hỏi:** ❌ tự dựng riêng trong video, 🟡 dùng mục gần nhất (`set_match.py --ask` để quay lại cách cũ).
- **Cuối video đề xuất thêm vào plugin** (`tools/promote.py`): bảng vai mới, bối cảnh, đạo cụ, hiệu ứng video tự tạo, kèm số cảnh dùng, video trước cũng cần, lời khuyên và ảnh. Chỉ thêm mục bạn đồng ý; vai mới vào roster bằng `--apply-role`.
- **Giảm token:** mỗi lần chạy `render.mjs` kết thúc bằng một dòng `RESULT` (cũng ở `build/last_result.txt`); render, mix, voice chạy nền và chờ thông báo thay vì đọc log liên tục; `--sheet --changed` / `--only id,id` chỉ dựng lại cảnh vừa sửa (cả `--qc`, `--gif`); dựng cảnh, mức Sâu và thumbnail chạy trong subagent.
- **Tài liệu gọn:** SKILL.md chính 28 KB → khoảng 19 KB; `engine-api.md` tách thành phần chính + `engine-api/stage.md`, `characters.md`, `sets.md` để tra bằng grep; `examples/INDEX.md` (sinh bằng `tools/example_index.py`) chỉ ra dòng ví dụ của từng lệnh engine; quy tắc dựng cảnh chuyển sang `render-qc.md` → "Shot non-negotiables".
- `characters.md` có thêm cách tạo vai mới và danh sách mọi khóa trang phục.

## Mới trong 2.1.1 — cổng kịch bản mức Sâu trước khi lồng tiếng
- **Bước 0 trong `/new-3d-video` và `/make-3d-video`:** mặc định chạy quy trình mức Sâu (30 ý, 3 bản độc lập, hội đồng chấm mù, tối đa 3 vòng sửa) trước khảo sát, `script_check` và mọi bước tạo giọng đọc.
- **Cổng chặn:** logic không P0, kiểm chứng không sai, rủi ro khuôn mẫu ≤ 3, mọi nhân tố ≥ 7, giả tưởng ≥ 8, điểm tổng ≥ 8. Sau 3 vòng không qua thì dừng để bạn chọn bản.
- Nói "mức chuẩn" hoặc "bỏ qua mức" để đổi cho một video. Chi tiết: `prompts/MUC_SAU_VIET_SCRIPT.md`.

## Mới trong 2.1.0 — thumbnail điện ảnh ngay trong `/make-3d-video`
- **Mỗi video xong là có luôn thumbnail:** sau khi xuất MP4, `/make-3d-video` tự dựng 3–4 phương án thumbnail từ chính script, dàn nhân vật và bối cảnh của video, rồi gửi ảnh ghép để bạn chọn.
- **Thumbnail là một khung hình phim:** hero to ở tiền cảnh, người phản ứng ở trung cảnh, bối cảnh thật xóa phông phía sau; ánh sáng theo cảm xúc (ngược nắng hoàng hôn, đêm mưa, sương sớm), viền sáng quanh hero.
- **Biểu cảm theo khoảnh khắc:** mặt hero đúng với lúc thumbnail kể, chỉ đắc ý khi đang thắng.
- **Chữ tùy script:** có phương án không chữ; nhiều nhất 1 nhãn, 1 con số hoặc ≤ 3 chữ.
- **Bố cục theo vị trí trên khung hình** (`engine/thumbcine.js`): `frameHead`, `placeAt`, `watch`, `heroLights`, `powerGlow`.
- **Công cụ:** `tools/new_thumbs.mjs` (tạo project thumbnail dùng lại cast của video), `tools/thumb_sheet.mjs` (ảnh ghép có hàng 320 px, đo độ sáng, tương phản, cháy sáng, số chữ). Ví dụ: `examples/thumb-cine`.
- **Lệnh riêng `/make-thumbnail`** để làm hoặc làm lại thumbnail cho video đã xong. Plugin `aitrends-thumbnail` đã gộp vào đây và được gỡ khỏi marketplace.
- Bỏ ví dụ `examples/v103-thumb` (4 bố cục A–D cũ).

## Mới trong 2.0.1 — dáng người mới, đi đứng như người thật
- **Cả dàn nhân vật có dáng mới, giữ nguyên khuôn mặt:** chân dài hơn, vai rộng hơn, áo thon ở eo, đùi và bắp chân thon dần (khoảng 3,45 lần đầu).
- **Đi và chạy:** bàn chân bám đất (chạm gót → cả bàn → đạp mũi), hông hạ và dồn sang chân trụ, vai xoay ngược hông, tay vung như con lắc theo số đo người thật; chạy có lúc hai chân rời đất.
- **Bắt đầu và dừng bước:** nhún nhẹ lúc xuất phát, bước ngắn dần khi dừng; quay người bằng cách bước chân; đứng yên dồn trọng lượng sang một chân.
- **Ngồi:** các tư thế ngồi giữ đúng chiều cao ghế.
- **Video cũ:** `pearl`, `--legacy` hoặc `build: 1` trong trang phục giữ dáng cũ.
- **Hạn chế:** `sitDown` vào ghế có bàn sát phía trước có thể làm đùi xuyên mép bàn; hãy đặt nhân vật ngồi sẵn.

## Mới trong 2.0.0 — hình ảnh như phim, bối cảnh Mỹ, một prompt
- **Kiểu hình `cine` là mặc định của kênh:** bầu trời có mặt trời và mây trôi, bóng tiếp xúc, sương xa dần, tia nắng xuyên tán cây, chỉnh màu kiểu phim. Mọi `T.stage({ mood })` cũ tự hưởng; phòng trong nhà được nhận ra và giữ đèn riêng. `pearl` vẫn còn để render lại video cũ (`--style pearl`, `--legacy`).
- **Ánh sáng và thời tiết ghi trong `story/shots.json`:** `"look"` (goldenHour, clearDay, dusk, night, overcast, fogMorning, snowDay, snowDusk, rainNight, rainDay) và `"weather"` (rain, storm, snow, leaves, wind, fog).
- **Bối cảnh Mỹ có chiều sâu** (`engine/usa20.js`): `mapleStreet` (phố ngoại ô), `mainStreet` (phố chính thị trấn), `highSchool` (trường trung học), `backdrop` (lớp xa cho bối cảnh cũ). Xe buýt trường có đầu xe rõ ràng.
- **Nhân vật giữ nguyên thiết kế**, thêm ánh ấm ở rìa bóng trên da, viền sáng theo hướng mặt trời, bóng dưới cằm và chân.
- **Máy quay:** `establish`, `craneDown` cho cảnh mở đầu; cảnh cận tự xóa phông.
- **Script:** `tools/retention.py` chấm 10 giây đầu và từng 30 giây, xếp hạng 3 phương án mở đầu.
- **Một prompt:** `/make-3d-video <ý tưởng hoặc script>` chạy thẳng đến MP4, chỉ dừng một lần ở script.
- **Render:** tự chọn số luồng và bộ mã hóa theo bộ nhớ trống của card đồ họa.

## Mới trong 1.0.7 — cổng kiểm tra kịch bản
- **Giọng đọc dừng khi kịch bản còn mục LOOK/MISS:** `tools/script_check.py` ghi `build_voice/<slug>/script_check.md` và thoát mã 5 trước khi đọc. Sau khi bạn xem và chọn tiếp tục, chạy lại với `--accept-script-check`. Áp dụng cho `tts_chatterbox.py` và `tts.py`; bản nghe thử (`--preview`, `--lines`) và `--list-speakers` không bị chặn.
- Kịch bản không bị sửa.

## Mới trong 1.0.6 — tự kiểm tra trước khi render và ghép file
- **Kiểm tra `story/shots.json` trước bản render cuối:** trùng id, cảnh chồng nhau, thời lượng không khớp cảnh cuối, hoặc thiếu file cảnh thì render dừng (`--force` để bỏ qua).
- **Trạng thái render:** sau bản cuối ghi `build/render_status.json`; có lỗi cảnh thì thoát mã 1 và `audio/mix.py` không ghép file.
- **Kiểm tra nhân vật trong cổng set match:** chạy `tools/cast_check.py` khi dự án có `scenes/cast.js`.
- **Kiểm tra file MP4 sau khi ghép:** có hình và tiếng, thời lượng khớp câu chuyện, fps đúng cấu hình; sai thì báo lỗi.

## Mới trong 1.0.4
- **Bảng điểm hình ảnh tự chạy** sau mỗi lần render bản cuối (độ sáng, độ rực, khung tối / trống / đứng yên, nhịp cảnh): in các mục cần xem ở cuối log, lưu `build/qc_scorecard.md` và đưa vào sổ bài học. Bỏ qua bằng `--no-scorecard`.
- **Bối cảnh sức mạnh và tập luyện** (`engine/strength12.js`): phòng tập tạ có tường gương phản chiếu thật (`T.W.weightRoom`), phòng leo núi với tuyến bám màu (`T.W.climbingGym`, `c.hold(i, k)`), tháp đèn sân vận động gãy chân, đứt cáp, đổ nghiêng (`T.W.lightTower`), lốp máy kéo 200 kg, thanh tạ có đĩa, góc livestream có ring light và số người xem (`T.W.streamCorner`), dãy tủ sắt rời đổ được (`T.W.lockerRow`). Demo: `examples/v104-sets`.
- **QC bắt tay/chân xuyên bàn:** kiểm tra cả đoạn chi (bắp tay, cẳng tay, đùi, cẳng chân), không chỉ các khớp. Cẳng tay cắm xuyên mặt bàn mỏng (cổ tay dưới bàn, khuỷu trên bàn) giờ là lỗi đỏ; tì sát mặt ghế vài cm không bị tính.

## Mới trong 1.0.3 — diễn xuất sống hơn, trang phục chuyển động, tháng 11 nước Mỹ
- **Khẩu hình theo lời thoại** cho mọi kiểu miệng (cả khi cười, há miệng), lông mày nhướng ở từ nhấn mạnh, người nghe gật đầu (`T.listen3`). Chỉ cần `face({ gt })`.
- **Tay có ngón:** đếm 1–5, chữ V, giơ ngón cái lên / xuống, xoè tay, chỉ lên (`handR: 'count3'`, tư thế `showCount`, `thumbsUp`, `peaceSign`).
- **Chạm đúng:** tay tự đặt lên mặt bàn, bục, ghế; chân bám đất khi bắt đầu và dừng bước; bộ kiểm tra coi chạm nhẹ là bình thường.
- **Trang phục chuyển động:** khăn lắc theo bước và bay theo gió, mũ hoodie có dáng thật, áo phao gom lại khi ngồi.
- **Bối cảnh tháng 11:** bữa tối Lễ Tạ ơn, phố bí ngô, cơn gió cuốn lá, trận bóng tối thứ Sáu.
- **Sổ bài học tự động:** sau mỗi lần render bản cuối, lỗi kiểm tra, lỗi render và góp ý của bạn được gộp vào `channel/LESSONS.md`; đầu video sau Claude đọc sổ và đưa danh sách việc cần chú ý (`node tools/retro.mjs --next`), ghi góp ý bằng `--note`. Sổ còn đề xuất bối cảnh hợp mùa (có sẵn chưa dùng và nên thêm mới), đồ hoạ và kỹ xảo (theo bảng điểm hình ảnh, kỹ xảo có sẵn ít dùng, kỹ xảo mới nên thêm).

## Mới trong 1.0.2 — chuyển động tự nhiên, bắt lỗi tự động
- **Kiểm tra lỗi tự động** (`--qc`): tay chân xuyên đồ vật hoặc người khác, mặt bị che, máy quay nằm trong tường / xe / người hoặc nhảy giữa cảnh, chân trượt, khớp giật. Còn lỗi đỏ thì không cho render bản cuối.
- **Máy quay thông minh:** tự né vật chắn để thấy rõ mặt, ưu tiên góc nhìn thấy mặt, giữ nguyên tắc 180° khi hai người nói chuyện.
- **Thư viện động tác** (`T.act`): mở cửa, nhặt / bê / đặt đồ, ngồi lên mọi độ cao, chạy dừng gấp, vấp ngã, nhảy qua vật, leo lên ghế, ôm, đập tay, khoác vai, kéo tay chạy, đỡ người ngã.
- **Ngoại hình nhân vật chính mới:** áo phao lửng chần bông phồng, viền và mũ xám than, quần jogger bo gấu, sneaker trắng có mũi giày, sọc xanh chanh, cổ giày, dây giày. Đang mặc bộ mùa thu (`HERO_FALL`): mũ hoodie xám nhạt, khăn vàng mù tạt, jogger nâu ô liu. Video cũ muốn giữ dáng cũ thì dùng `HERO_CLASSIC`.
- **Nhân vật:** tay dài hơn 25% (giơ tay cao hơn đầu), khớp không gập ngược, tay cầm nắm (cán ô, bút, quả bóng), váy áo lay theo bước đi.
- **Diễn xuất:** ánh mắt nhìn theo người / vật, giật mình quay lại khi có tiếng động, đám đông tự nói chuyện, cười, xem điện thoại.
- **Xem nhanh bằng GIF** (`--gif`) cho từng cảnh. Ví dụ: `examples/v102-motion` (18 cảnh).

## Mới trong 1.0.1 — trường trung học Mỹ
- **Bối cảnh:** thư viện, phòng thí nghiệm hóa, hội trường có sân khấu, sân bóng bầu dục đêm thứ Sáu (khán đài, bảng điểm, cột gôn), phòng thay đồ, phòng ban nhạc, phòng hiệu trưởng, phòng phạt, phòng y tá, nhà vệ sinh (gương phản chiếu thật), bãi đỗ xe học sinh, đêm dạ hội, quán diner thập niên 50, trạm xe buýt vàng ở khu ngoại ô.
- **Thời tiết và mùa:** lá phong mùa thu, ngày tuyết (tuyết phủ, tuyết rơi, hơi thở thành khói), mưa chảy trên kính cửa sổ lớp, kính mờ hơi nước, mất điện giữa giông, đèn báo động xoay (diễn tập lốc xoáy), mũ tốt nghiệp tung lên, pháo giấy, sương dưới đèn sân, giấy bay theo gió; chọn giờ trong ngày bằng `T.W.schoolTime('afterSchool')`.
- **Hoạt ảnh học sinh:** giơ tay, gục ngủ trên bàn, chuyền giấy, liếc bài, ngồi uể oải, viết bảng, ôm sách, bê khay, đeo balo một vai, mở khóa số và đóng sập tủ đồ, che ô / che chung ô, ném bóng / ném tuyết, cổ vũ, tung mũ, chui gầm bàn; đội mũ lên đầu bằng `ch.wear()`.
- **Góc máy trường học:** `hallwayWalk`, `lockerPeek`, `bleachers`, `cafeteriaWide`, `backRow`, `teacherView`, `doorWindow`.
- Ví dụ: `examples/v101-school` (20 cảnh, 50 giây).

## Mới trong 1.0.0
- **Đồ họa:** ánh sáng môi trường theo bầu trời của từng mood, da/tóc/giày bóng kiểu đồ chơi vinyl (clearcoat), áo có ánh vải (sheen), sàn bóng và đường ướt phản chiếu, bầu trời có mây, tia nắng có bụi bay, bóng tối góc tường.
- **Bối cảnh dựng sẵn:** cầu thang trường, lớp học, trạm xe buýt, phố hàng quán, khu dân cư (nhà có bậc thềm), quán ăn vỉa hè, quán cà phê, người qua đường.
- **Hoạt ảnh:** leo cầu thang, nhảy có co giãn (squash & stretch), ngồi xuống/đứng dậy, xoay người tại chỗ.
- **Thêm (1.0):** siêu thị, hành lang bệnh viện, sân thượng, ga tàu; tuyết đọng, vũng nước, lá rơi; sét, mây che nắng, đèn xe quét, đèn chập chờn; tóc/dây mũ/balo đung đưa; khẩu hình theo âm; nhòe chuyển động `"mblur": "action"` và vệt vung tay; 16 góc máy có tên (`"camera"` trong shots.json); chỉ số độ bóng trong bảng điểm QC.
- So sánh trước/sau: `node render.mjs --project P --stills 3,12 --legacy`.

## Có gì mới ở 0.2.7 (thế giới, ánh sáng, HUD)
| Nhóm | Thay đổi |
|---|---|
| Bối cảnh thiên nhiên | `T.W.beach` (bãi cát, biển trong thấy chân khi lội, bọt sóng, cọ, mặt trời và vệt nắng trên nước lúc bình minh) · `island` (đảo giữa biển) · `snow` (dốc tuyết, thông phủ tuyết, núi, tuyết rơi, cực quang) · `farm` (chuồng đỏ, silo, hàng rào, ruộng, rơm) · `underwater` (đáy cát, tia nắng, rong lắc, vân sáng, đàn cá) · `space` + `planet` (trái đất xoay) |
| Tâm trạng mới | `beach`, `sunrise`, `snow`, `arctic`, `underwater`: cảnh sáng ban ngày, không chỉ đêm và trong nhà |
| Ánh sáng từ đồ vật | `FX3.fire` / `T.W.campfire` (lửa lập lòe chiếu mặt), `FX3.blade` (lưỡi sáng chiếu tay, mặt, tường), `FX3.torch` (đèn pin có tia), `FX3.glowLight` (ánh điện thoại trong bóng tối); ánh sáng đi theo đồ vật |
| HUD kiểu game | `userData.hud` trên nhân vật: bảng kính tên, cấp, thanh máu, chỉ số, tự thu nhỏ theo khoảng cách · `counters` trong shots.json: bộ đếm ở góc chạy xuyên các cảnh (DAY 15, 39/50, YOU 15 – 4 THEM) |
| Góc nhìn thứ nhất | `T.pov` + `T.povArms`: nhìn qua mắt hero, thấy tay áo chanh của hero và bàn tay tròn đang cầm đồ |
| Sơ đồ | 47 icon (`D.icon`, `D.iconRow`, mọi pill/tag/HUD dùng chung tên) · `D.versus` (NGƯỜI THƯỜNG vs BẠN) |
| Vật thể vỡ, cháy, bắn nước | `FX3.slice` (cắt đôi, mặt cắt đỏ rực rồi nguội), `sparks` (tia lửa), `smoke` (khói), `debris` (mảnh vỡ văng rồi nằm yên), `splash` (bắn nước, vòng sóng) |
| Thú đồ chơi | `T.W.cow`, `sheep`, `pig`, `dog`, `cat`, `bird`, `crab`, `bee`, `fish`: mắt chấm như nhân vật, đi, vẫy đuôi, vỗ cánh, chớp mắt |
| Thể thao và đám đông lớn | `T.W.stadium` (5.000 khán giả), `boxingRing`, `track`, `pool` (người đứng trong nước), `formation` (đội quân bản sao), `crowd({ positions })` |
| Màn hình trong cảnh | `T.W.newsWall` (tường TV tin tức), `scoreboard3d` (bảng kết quả), `billboard` (biển quảng cáo), `feedDraw` (điện thoại đếm lượt xem), `newsDraw`, `boardDraw` |
| Kiểm tra | Bảng điểm thêm "tỉ lệ khung sáng" (mục tiêu 13–65%) và "số bối cảnh" (từ `set` trong shots.json) |
| Ví dụ | `examples/worlds-demo`: mỗi tính năng mới một shot (đợt 2 trong `wave2.js`) |

## Có gì mới ở 0.2.5 (chuyển động)
| Nhóm | Thay đổi |
|---|---|
| Diễn xuất | Chuyển tư thế có lấy đà và vượt đà, hông đi trước, đầu đến sau (`posesAt3`) · nhân vật nghỉ dồn trọng tâm, liếc nhìn (`idle3`) · người nói gật đầu, đánh tay theo từ (`speak3`) · người nghe quay đầu về phía người nói mà mặt vẫn hướng camera (`lookAtSpeaker`) · đi/chạy có tăng tốc, giảm tốc, không trượt chân (`walkTo`) |
| Khuôn mặt | Biểu cảm chuyển mượt 0,16 s, chớp mắt khi đổi biểu cảm · chớp mắt không đều, có chớp đôi · mắt liếc nhẹ · miệng theo chữ cái đang nói (a/e/i mở, o/u tròn, m/b/p khép) |
| Camera | `dolly` chạy một đường cong mượt qua mọi điểm · rung tay máy nhẹ cho mọi shot 3D (`config.handheld`) · `crashZoom`, `punch`, `dutch`, `rackFocus`, `chase` |
| Dựng phim | Whip pan có nhòe thật · smash cut · slow-motion cục bộ (`ramp` trong shots.json) |
| Đồ họa | Nhãn và thẻ thu nhỏ rời đi trước khi cắt (`end: 'shot'`) · số đếm tăng dần (`count: true`) · sân khấu tím có vệt sáng trôi và bụi bay (2D và 3D) |
| Kiểm tra | Bảng điểm thêm "khung gần như trống" (kèm thời điểm) và "nửa giây không có gì chuyển động" |

## Có gì mới ở 0.2.4
| Nhóm | Thay đổi |
|---|---|
| Ánh sáng | Bóng mềm dưới chân nhân vật và dưới đồ đạc · cảnh đêm/bão có đèn nhẹ từ phía máy quay làm sáng mặt, viền sáng mạnh hơn |
| Màu | Phong cách `pearl`: bối cảnh bớt đậm 16% (`setSat`), nhân vật giữ màu; độ bão hòa trung bình 0.488 → 0.451 trên Body Healed |
| Bối cảnh | Phòng `hospital` (giường có thanh chắn, máy đo tim chạy nhịp, cây truyền dịch, rèm, tủ, bồn rửa) · lớp học thêm đồng hồ, bảng ghim, giá sách · tường có ánh sáng nhạt dần, phào, tường hai màu |
| Đám đông | Có tóc, tay, màu trầm; nhấp nhô, lắc lư, giơ tay theo đợt |
| Chuyển động | Tóc trễ nhịp theo đầu, thân hơi kéo giãn khi bật lên/rơi xuống (`posesAt3`) |
| Chữ | Cỡ chữ tối thiểu cho bong bóng thoại, nhãn, thẻ · `config.textScale` |
| Kiểm tra | Bảng điểm thêm "tỉ lệ khung quá tối" |

## Có gì mới ở 0.2.3
| Nhóm | Thay đổi |
|---|---|
| Nhân vật | Dàn 25 vai trong `channel/cast.js`: gia đình, trường học, bệnh viện, cảnh sát, cứu hỏa, bảo vệ, đầu bếp, thu ngân, nhà khoa học, công nhân, phóng viên, cô giáo áo dài · `ROLES` nối từ trong kịch bản với vai |
| Engine | `engine/costume3d.js`: mũ y tá, kê-pi, mũ đầu bếp, mũ bảo hộ, ống nghe, dây thẻ, còi, phù hiệu, áo phản quang, tạp dề, râu, ria, hói, lông mày bạc, gậy, sách, micro… · áo `scrubs`, `aodai` · tư thế `hunch`, `hunchCane`, `handsOnHips`, `handsOnBelt`, `holdMic` |
| Sửa lỗi | Vành mũ không còn đổ vệt bóng ngang mặt · áo blouse trắng ngà thay vì trắng tinh |

## Có gì mới ở 0.2.0
| Nhóm | Thay đổi |
|---|---|
| Hình ảnh | Dải đen 2:1 · phong cách `pearl` · 6 bảng màu riêng từng video · mặt `deadpan`, `unimpressed` · áo phao chính thức · da không còn cháy sáng |
| Giải thích | Khoảng 25 sơ đồ hoạt hình · sơ đồ trên chính cảnh đó làm mờ · bong bóng thoại tự động |
| Dựng phim | Góc máy siêu cận, đầu khổng lồ tiền cảnh · nhắc đăng ký bằng hero ở khoảng 1:30 |
| Kịch bản | Bước soát kịch bản, chỉ gợi ý · thiết bị đặc trưng cho mỗi video |
| Quy trình | Bộ nhận diện kênh `channel/` · Chatterbox trong plugin · nhạc nền cân lại · bảng điểm `qc_metrics.py` · dọn file `tidy_project.py` |
| Sửa lỗi | `focusOn` lệch tâm bị mờ · `--out` lỗi ở bước ghép · nhà và trăng sai màu theo tâm trạng cảnh |
