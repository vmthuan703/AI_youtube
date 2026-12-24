# QUY TẮC NGƯỜI TIỆM ẢNH THỜ 2.5D (7.0.0)
Người dùng duyệt 20/12/2026: dàn 15 vai, rồi clip 2 của Tèo vẽ theo từng khung ("cái này tôi thấy là ok rồi, hãy thêm vào plugin"). Đây là **tuyến nhân vật chính và mặc định** (`tiem-anh-tho-25d`) của mọi video mới.
Đọc trước khi dựng cảnh có người. Mỗi quy tắc có lý do và cách kiểm.

**Là gì:** người có khung xương 3D thật, được chiếu qua đúng máy quay của cảnh rồi **vẽ lại ở từng khung** bằng nét và mảng màu Tiệm Ảnh Thờ (`engine/nguoi25d/net25d.js`). Đứng trong bối cảnh 3D thật: nhận đèn, đổ bóng, bị đồ che đúng chiều sâu. Nhìn từ đâu cũng đúng: quay người, ngoái đầu, máy trên đỉnh đầu hay sát đất đều liền mạch.
**Chỉ còn một tuyến:** `tiem-anh-tho-25d`, dùng cho mọi khung 3D và cả ảnh chèn toàn khung. Đã gỡ: `xom-lang-3d` (7.0.0), `me-doa-2d` tức `engine/nguoi2d*` (7.1.0).
**Hai cách vẽ của tuyến mặc định:** `net()` là cách dùng cho mọi video mới. `nguoi()` (thẻ 5 góc, `mau25d.js`) giữ lại để dựng lại clip cũ; luật riêng của nó ở mục M. Không trộn hai cách trong một cảnh (đỏ `tron-kieu-nguoi`).

## A. Gọi người
```js
import { registerShot } from '/engine/core.js'; import { vao } from '/engine/nguoi25d/nguoi25d.js'; import { net } from '/engine/nguoi25d/net25d.js'; import * as D from '/engine/nguoi25d/dien25d.js'; import * as MAU from '/engine/nguoi25d/mau25d.js';
import { goc } from '/engine/nguoi25d/may25d.js'; import { dem, denDau } from '/engine/nguoi25d/dem.js';
const TEO = await net('teo'), ME = await net('me');            // một lần mỗi tệp shot; MAU ở đây chỉ để lấy khẩu hình MAU.mieng
registerShot('s012', {
  init(T) { const st = T.stage({ mood: 'day', fov: 30, ground: false }), set = T.W.sanQue(st); vao(st, [TEO, ME]); return { st, set, nguoi: { teo: TEO, me: ME }, vat: {} }; },   // `nguoi` để kiem25d đo được
  draw(s, t, info) { vao(s.st, [TEO, ME]);
    const f = (q) => D.song(q, { at: [-.4, .05, .1], huong: 20, ...D.khoa(q, [[-1, 'thuong', .1], [.6, { ...D.TU_THE.so_co, net: 'so' }, .3, 'bat']]) }, { lech: 0 });   // tư thế là hàm của thời gian
    const c = goc(s.st, 'ngang_mat', { at: [-.4, .05, .1], huong: 20, cao: TEO.cao1, u: t / info.dur });   // đặt MÁY trước
    TEO.dat(D.mieng(D.tre(f, t), MAU.mieng(info.globalT, 'TÈO')), c); } });                                  // rồi mới đặt người
```
- Vai: `khoa be_na ba_noi bo_tiem me_tiem` (Tiệm Ảnh Thờ) · `teo teo_hon dua_kia den ti me me_bun ba_tu bo bo_bun thay_cung` (Mẹ dọa; `thay_cung` 7.2.0: thầy cúng làng, áo dài thâm, khăn xếp, râu bạc). Màu, tóc, áo, nếp nhăn nằm trong bảng `VAI` của `net25d.js`.
- Tư thế (đủ khoá ở đầu `net25d.js`): `at huong hong hongQ lungQ dauQ nhunVai tayT tayP chanT chanP mat mieng`. **T = tay chân TRÁI của người đó, P = phải**, không phải trái phải trên hình. Sân quê cao 0,05 m: `at[1] = .05`.
- Đồ cầm tay: `n.gan('P', vat)` trong `init`, hoặc đặt theo `n.tay('P')` mỗi khung; vật phải đứng thẳng (đèn dầu, xô nước) thì chỉ lấy vị trí, không lấy độ xoay. Với tay tới một vật: `tayP: { den: […], toi: { w: [X, Y, Z], k: 0..1 } }`.
- Cảnh mẫu chép được ngay: `examples/dien-vai-net` (15 vai, 8 góc máy) và `examples/clip-goc-may-25d` (clip người dùng đã duyệt: đi, nghe, giật quay, cúi nhặt quạt, xách đèn, qua vai).

## B. Diễn xuất (`dien25d.js`)
1. **Lấy từ thư viện, không gõ tay từng góc khớp:** `khoa` nối tư thế · `TU_THE.*` (nghi so_co giat_minh bit_mieng om_dau chi voi xach giu_den chap_tay chong_hong khoanh_tay ngoi_xom quy vai_lay) · `ngoiGhe(cao, hs)` · `NET_MAT` (thuong lang_nghe so hoang lo to_mo mung khoc vo_hon cuoi_ma kinh) · `quayNguoi` · `diBo` · `boLe` (bò, `giat` để bò giật cục) · `nuc` (khóc nấc) · `mo` (mò ao) · `troi` (lơ lửng) · `song` · `tre` · `doiTay`. Thiếu thì `kit-builder` thêm vào `dien25d.js`.
2. **Đi bằng `diBo`, quay bằng `quayNguoi`.** Chân tự ghim vào sàn. Tự dời `at` hoặc đổi `huong` là chân trượt, người quay như tượng (`truot-chan`).
3. **Mắt đi trước, rồi đầu, ngực, hông, chân.** `khoa` đã tự lệch nhịp; đừng xoá. Người dùng chê bản đầu "quay người còn cứng", "đầu, mặt lúc đổi hướng" vì mọi phần quay cùng một lúc.
4. **Không ai đứng đơ.** Mọi tư thế bọc trong `song(t, p, { lech })`: thở, dồn trọng tâm, chớp mắt, đảo mắt; mỗi người một `lech` (`dung-chet`). Chủ ý đứng im như xác: `tho: .2, chop: false, dao: 0`.
5. **Kiểu chuyển:** `'em'` việc thường · `'nang'` chậm, nặng (cúi, ngoái từ từ) · `'bat'` giật mình. Đầu xoay tối đa 80° so với vai; hơn là `veo-co`. Ma bẻ cổ thì ghi `boQua` kèm lý do.
6. **Mặt `kinh`** (đồng tử đầu kim, há miệng lộ răng, bóng đổ) chỉ dùng ở cú giật, tối đa 2–3 lần một tập. Trước nó để `vo_hon`, đầu nghiêng chậm.

## C. Máy quay: chọn theo nghĩa (`may25d.js`)
Người dùng: "trong video mẫu toàn chỉ thấy những cảnh quay ngang".
7. **Gọi `goc(st, '<tên>', …)`**; máy luôn chạy nhẹ và người lệch khỏi giữa khung sẵn.

| Góc | Dùng khi |
|---|---|
| `toan_trong` | mở đầu một nơi: người nhỏ, quanh người trống |
| `tren_cao` | nhỏ bé, bị nhìn từ trên |
| `dinh_dau` | lạc, không có ai quanh |
| `sat_dat` | có vật ở tiền cảnh, người bước tới |
| `nhin_len` | người này đáng sợ, lấn át |
| `ngang_mat` | nói chuyện, diễn tay và mặt |
| `can_mat` | phản ứng: thấy mặt trước, nguyên nhân sau |
| `nghieng_mat` | nghe ngóng, khoảng trống sau gáy |
| `sau_lung` | đi theo, thấy thứ trước mặt họ |
| `rinh` | có ai nhìn trộm: ống kính dài, trôi chậm |
| `vong` | nhận ra điều gì, phía sau lộ dần |

**Góc máy kinh dị** (7.3.0, `engine/nguoi25d/kinhdi25d.js`; gọi SAU khi đã đặt máy):

| Hàm | Người xem thấy | Dùng khi |
|---|---|---|
| `goc(…, 'khung_trong')` | người bé ở mép, phần còn lại tối và trống, máy gần như đứng yên 4–6 giây | trước điều bất thường; họ tự tìm trong bóng tối |
| `liaVe(st, t, { goc, ngua, fov })` | lia ra chỗ khác rồi về khung quen, lúc này đã thêm hoặc mất một người | đổi cảnh khi `daQua`; `goc` nhỏ hơn bề rộng khung thì hàm báo lỗi |
| `xoan(st, at, { tu, den, cao, u })` | mặt giữ nguyên cỡ, nền sau lưng giãn ra | lúc nhân vật nhận ra; mỗi tập 1–2 lần |
| `nghiengDan(st, u, [0, 8])` | khung lệch dần | thấy khó chịu trước khi biết vì sao; không quá 9 độ |
| `cheKhe(st, 'cua' 'khe' 'liep' 'la')` | nhìn trộm qua khe | ghi thêm `che=khe cửa` trong plan |
| `oNen(st, x, y)` | chỗ trên sàn ứng với điểm trên khung | đặt người đứng sẵn ở nền, plan ghi `scare=nen` |
| khung lặp | dùng CÙNG một hằng số máy cho hai cảnh, chỉ đổi một thứ | plan ghi `lap=<id>` |

`demSau(st, N, .36)` làm đêm sâu: chỉ quanh đèn là sáng. Quá .5 thì điện thoại không đọc được (đo trên clip thử 23/12). `denLay(t, { that, tat })` làm đèn chập chờn không đều rồi lịm. Người bị giấu bằng `an(true)` phải `an(false)` ở cảnh sau. Chỗ nằm trống thì đổi sang tấm chăn xẹp, đừng ép chăn đang phồng.

**Mương làng, bàn tay cận, té nước** (7.4.0, mẫu chạy được: `examples/muong-lang`):
- `T.W.muongLang(st, { gio, mua, vetTruot, trongMep })`: mương Bắc Bộ, ruộng mạ, làng mái ngói ở xa; `r.tick(t)` mỗi khung, `r.gon(x, z, t0)` vòng sóng. Người đứng sát mép thì đặt `trongMep` để cỏ không che bàn chân.
- `tayVe('gia_nam' 'siet' 'bam', rộng, da, daT, ao)` và `ngon(vat, n, 'T')`: chỉ cho cảnh cận. Đuôi tay áo phải ra ngoài mép khung.
- `toe({ st }, [x, y, z], t0)`: bắt đầu đúng khung người chạm nước, đúng chỗ chạm. Đã xuống nước thì dùng `nuoc: true`, người ở DƯỚI mặt nước, không ngồi trên bờ.
- Nằm ngửa: `TU_THE.nam_ngua` với `nam: true`.

8. **Không quá 4 shot liền máy ngang tầm người** (chếch < 12°): 5 là vàng, 7 là đỏ (`may-ngang-mai`).
9. **Hai shot liền nhau đổi ít nhất hai thứ** trong: cỡ người, độ cao máy, phía máy. Đổi ít hơn trông như nhảy hình.
10. **Không cắt ngang đầu** (`cat-dau`), không để mẩu người ở mép khung (`mau-nguoi-o-mep`), mặt không bị vật hay người che (`che-mat`). Góc `rinh` và `tren_cao` hay vướng lá cây, cột nhà của bối cảnh: chạy kiem25d rồi đổi `ben` hoặc `u`.
11. **Mỗi cảnh khai `nhin`:** thứ người xem PHẢI thấy (mặt người nói, chân bị bỏng `me.seo`, cái đèn).

## D. Ánh sáng, nước, đồ vật
12. **Cảnh đêm trong bối cảnh nướng sẵn:** `const N = dem(st)`, đèn thật bằng `N.den({ at })`, đèn dầu `denDau({ quangSau: false })`. Kín tối nhưng phải đọc được (quy tắc 42).
13. **Lội nước:** `at.y` = mặt nước trừ mực ngập, `nuoc: true`.
14. **Vật có bên giữ đúng bên:** vết bỏng của Mẹ ở chân trái (`seo`), khung xương tự giữ bên.
15. **Áo không chìm vào nền** (`--qc` báo `contrast`): Khoa, bố, Tí áo trắng thì tránh tường vôi sáng phía sau.

15b. **Áo đổi màu vì đèn** (7.2.0): nước hoặc đèn ấm làm áo xanh rêu ra vàng, người xem lẫn hai vai. Chốt bảng màu áo theo từng loại ánh sáng ngay ở kit, sửa bằng `aoRieng(NGUOI, [sáng, tối]).dat(p, c)` (`net25d.js`). Không nhuộm cả người: mặt xanh lè. Luật màu của một vai lấy từ ảnh đã duyệt, không viết theo trí nhớ.
15c. **Cõng, bế, ngồi trên cổ** (7.2.0): một người là một tấm phẳng, che kín mặt người kia. Gọi hai bản `net()` của cùng một vai, cùng tư thế: bản sau `chiVe: 'than'`, bản trước `chiVe: 'chan'`.
15d. **Vật đặt vào mặt hoặc miệng** (7.2.0): vật bám theo ngón tay `n.tay('P', 13)`, tay mới là thứ đưa tới miệng; đặt vật thẳng vào miệng là vật rời tay. Đừng dán hình tròn lên má để làm má phồng: cho miệng nhai.

## E. Vai mới
16. Thêm một dòng vào `VAI` trong `net25d.js` (chép vai gần giống, đổi số đo, màu, `kieu` tóc, `dang` mặt, `tay`, `ong`, `coAo`), thêm tên vào `NGUOI25D` (tools/nang_luc.py). Kiểu tóc hoặc cổ áo chưa có thì vẽ thêm nhánh trong `veDau`, `veThan`. Cần bản thẻ để dựng lại clip cũ mới chạy `tools/the25d/lam_vai.sh`.
17. **Gửi ảnh 5 góc và một dáng diễn cho người dùng duyệt** trước khi cho vào cảnh. Đồ Việt Nam đúng thời; không áo ba lỗ; tay chân không to hơn dàn cũ.

## F. Tự bắt lỗi
18. **Chạy `node tools/kiem25d/kiem.mjs P` trước khi dựng hình**, sau mỗi lần sửa động tác, máy hay đồ. Cổng: **0 đỏ**. Vàng thì mở ảnh `build/kiem25d/` xem từng dòng.
19. **Mỗi dòng đỏ có 3 kết luận:** lỗi thật → sửa cảnh · báo nhầm (người xem không thể thấy) → sửa luật đo trong `kiem25d.js` · chủ ý → `boQua` kèm `vi`, hẹp nhất có thể (đúng loại, đúng người, có `tu`/`den`).
20. **Không dò bằng mắt lỗi trượt, hụt, chìm:** công cụ đo trên xương, mắt chỉ soát bố cục và diễn xuất.
21. **Mỗi loại lỗi có một lỗi gài trong `kiem_thu.js` và phải ra ĐỎ** (người vẽ theo khung: `bash tools/kiem25d/thu_het.sh examples/dien-vai-net`, 20/20, trong đó 2 ca đúng không được báo nhầm; thẻ cũ: `examples/dan-vai-25d`, 21/21). Sửa ngưỡng xong chạy lại cả thu_het lẫn cảnh sạch.
22. Cổng trước khi gửi: kiem25d 0 đỏ + `render.mjs --qc` 0 đỏ + tự xem video cỡ điện thoại. Shot có người ghi `"qcSubject": "TEO"` trong shots.json.

| Loại đỏ | Nghĩa | Cách sửa |
|---|---|---|
| truot-chan | chân chạm sàn mà trôi hoặc xoay | `D.diBo`, `D.quayNguoi` |
| hut-dich | tay chân không với tới đích | đưa người lại gần, đổi đích, `lungQ` cúi thêm |
| giat-khop | khớp nhảy trong một khung | mốc `khoa` cách nhau ≥ 0,3 s, dùng `'em'`/`'nang'` |
| chim-san, lo-lung | chân dưới hoặc trên sàn | `at.y`, `san`, bậc thềm |
| veo-co | đầu xoay quá 92° so với vai | cho `lungQ`, `hongQ` xoay theo |
| dam-xuyen | cổ tay, khuỷu chui vào thân | đích `den` z ≥ 40, hướng khuỷu ra ngoài |
| dung-chet | im hoàn toàn trên 1,2 s | bọc trong `D.song` |
| may-ngang-mai | 7 shot liền máy ngang tầm người | xen góc cao, thấp, sau lưng (quy tắc 7–8) |
| sai-goc, the-cheo, may-qua-cao, nhay-goc | chỉ có ở thẻ cũ | mục M |
| chong-nguoi | hai người lồng vào nhau | cách ≥ 24 cm, hoặc trước sau ≥ 12 cm theo hướng máy |
| tron-kieu-nguoi | người kiểu khác chung khung | quy tắc 31 |
| mieng-khep | đang nói, thấy mặt, mà miệng đứng yên hoặc há nguyên một kiểu (7.0.0) | `mieng: MAU.mieng(info.globalT, '<VAI>')` |

## H. Liên tục trong cả tập (5.8.0)
Một video 10 phút có hàng trăm shot dựng rời. Một sự thật đúng ở shot này phải đúng ở mọi shot, nhưng kiểm từng shot không thấy được chuyện đó.
26. **Mỗi tập có sổ liên tục** `story/lien_tuc.json`, lập TRƯỚC khi dựng shot đầu tiên, chép từ kịch bản (`[DÀN VAI]`, `[DẤU HIỆU]`):
    - `co_dinh`: sự thật không đổi cả tập, ví dụ `"me.seo": "T"` (vết bỏng ở chân trái);
    - `theo_thu_tu`: trạng thái chỉ tăng hoặc chỉ giảm theo thứ tự cảnh, ví dụ `"nuocAo": "giam"`;
    - `moc`: vật phải đứng một chỗ trong mọi cảnh của một không gian, ví dụ `"oNuoc": { "o": [x,y,z], "sai": 0.05, "khongGian": "ao" }`.
27. **Vết thương có bên thì vẽ đúng bên.** Khung xương tự giữ bên (quy tắc 14); trong kế hoạch ghi rõ bên, kiem25d đọc chữ để bắt ghi ngược (quy tắc 29).
28. **Cảnh khai trạng thái** của mình, đặt trong `s.trangThai` hoặc trong khoá `trangThai` của cảnh trong `story/kiem25d.json`. Mốc khai trong `s.moc = { oNuoc: mesh }`. Cảnh ở một không gian có mốc mà không đặt mốc thì báo vàng.
29. **Soát chữ trước khi thu giọng và trước khi dựng.** `tu_khoa` (vd. `"me.seo": ["cổ chân", "vết bỏng"]`) cùng `kich_ban` (danh sách tệp) làm kiem25d đọc kịch bản và kế hoạch. Từ khoá mà đi kèm bên ngược với sổ (vd. "cổ chân phải") là đỏ, kèm số dòng.
30. **Sửa sổ là sửa cả tập.** Đổi một dòng `co_dinh` thì chạy lại kiem25d cho mọi cảnh, không chỉ cảnh vừa sửa. Lỗi gài `khai`, `nguoc`, `moc` (mẫu trong `kiem_thu.mau.js`) phải ra đỏ.

## I. Một video, một kiểu người (5.9.0)
31. **Mọi vai đứng trong khung 3D đều là người Tiệm Ảnh Thờ 2.5D** (`engine/nguoi25d`). Người kiểu khác đứng chung khung là đỏ `tron-kieu-nguoi`. Dự án dựng dở bằng người 3D cũ (trước 7.0.0) thì giữ bản kit cũ của nó, không trộn.
31b. **Vai mới:** quy tắc 16–17.
32. **Ảnh chèn toàn khung cũng là người 2,5D** (7.1.0): `chen(st, người, tư thế, 'tayP' | 'mat' | 'haiTay' | 'chanT' | [x, y, z], { cao, az, el, lech, u })` rồi mới `dat`. Mẫu: `examples/chen-net` (nhặt rau, ôm con, vết sẹo, nắm tay, nước mắt).
    - Mỗi người là một mặt giấy đi qua trục thân. Đồ đứng gần máy hơn thân sẽ che tay: tay làm việc trên rổ, trên mâm thì đặt máy sau vai (`az` 120–135).
    - Ôm: nhìn ngang, người ôm gần máy hơn 5–15 cm thì tay mới nằm trước lưng người kia.
    - Quỳ, ngồi lên gót: `TU_THE.quy_got`. Tự hạ hông mà không lùi hông là gối lún sàn (`--qc` báo `clip`).

## J. Không gian giữa các shot (5.9.0)
33. **Trục 180°.** Hai shot liền nhau cùng bộ cảnh: hai người không được đổi bên trên màn hình. kiem25d so chỗ của hai cái đầu ở khung cuối shot trước và khung đầu shot sau, đổi bên là đỏ `vuot-truc`. Bằng chứng: cảnh 10 k6 qua vai mẹ, Tèo bên trái, sang k7 qua vai Tèo thì mẹ cũng bên trái. Cố ý thì ghi `"vuotTruc": "lý do"` vào cảnh sau trong `story/kiem25d.json`, và phải có một shot cho người xem thấy máy đi qua trục.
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
46. **Shot hành động xem 3 khung** (đầu, giữa, cuối): `gate.py --sheets` đã in 3 khung mỗi shot; kiem25d xét mọi khung của người.
47. **Không ghi chung tệp.** Mỗi người dựng hoặc mỗi tác tử ghi vào tệp và thư mục riêng (`build/<tên>/`). Tập 2 mất ảnh vì `last_result.txt`, `sheet_only.png`, `shots.json` bị ghi đè.
48. **Gần hết 5 giờ thì dừng sau một đoạn trọn vẹn**, commit, viết `TIEP_TUC.md`.
49. **Cổng gửi chạy toan_tap.** `gate.py --send` trên video trọn từ 2 phút trở lên (hoặc khi có `story/toan_tap.json`) chạy `toan_tap.py`; còn đỏ là không gửi. `--bang` in bảng xem nhanh (mỗi shot một ảnh, kèm đường độ to).
49b. **Phụ đề đủ lâu để đọc** (7.1.0): cổng gửi chạy `tools/phu_de_doc.py`, mỗi câu cần 0,5 s + 0,3 s mỗi chữ. Giọng không đổi được thì `--reason phude --note`. Cảnh giật mà `shots.json` tự sinh không ghi được thì ghi tay trong `story/toan_tap.json`: `"nhan": {"s198": {"scare": {"vi": "…"}}}`.
50. **Chứng minh công cụ.** `python tools/toan_tap.py --project P --thu-het` gài 11 lỗi (lap, toi, tong, lang, giat, dinh, to, giong, phang, xe, chu), mỗi lỗi phải ra `BẮT ĐƯỢC`. kiem25d gài thêm `truc`, `huong`, `kieu`.

51. **Tiếng và hình đều xem trước khi render cuối** (7.2.0): `can_tieng.py --do` 0 đỏ; xem đủ các tờ `gate.py --sheets` của bản xem thử `--scale 0.5`. Tập 4 thấy 4 cảnh hỏng và lỗi tiếng sau khi đã render đủ, phải render lại.
52. **Nhịp:** 20 cảnh mỗi phút, thêm cảnh chen khoảng 1 giây ở đoạn sợ (tập 4: 16 cảnh mỗi phút, giữa 3,55 s, chậm hơn mốc 2,0–2,7 s). Lô tối đa 12 cảnh, soát xong lô này mới dựng lô sau.
53. **Đồ vẽ tay** (liềm, nải chuối, mảnh bát…): vẽ thử trên một bảng, so ảnh thật, đọc ra ngay ở cỡ nhỏ rồi mới đưa vào cảnh.

## G. Dùng trong kit (chạy trong thư mục kit)
- `story/kiem25d.json`: `{ "<cảnh>": { "nhin": ["me.seo", {"gi": "me.dau", "tu": 0, "den": 1}], "boQua": ["loai:ai", {"gi": "cat-dau", "tu": 2.4, "den": 4.4}], "bay": ["den"], "vi": "lý do" } }`. Có file này thì `tools/gate.py --send` tự chạy kiem25d và chặn khi còn đỏ.
- `mieng-khep` ghép tên người nói trong lời với tên vai (bỏ dấu, bỏ gạch). Không ghép được thì báo vàng: ghi `"_vai_noi": { "ĐỨA KIA": "kia" }` vào `story/kiem25d.json`.
- `--canh` ghi đè đúng các cảnh đó vào `build/kiem25d.json`, giữ kết quả của cảnh khác.
- Bộ phận dùng trong `nhin`: `dau nguc hong tayT tayP khuyuT khuyuP banT banP goiT goiP seo` (thẻ cũ: `…A …B`).
- Sổ liên tục: chép `tools/kiem25d/lien_tuc.mau.json` thành `story/lien_tuc.json`. Lỗi gài: chép `examples/dien-vai-net/story/kiem_thu.js` thành `story/kiem_thu.js`, đổi tên cảnh và người (thẻ cũ: `tools/kiem25d/kiem_thu.mau.js`).
- `node tools/kiem25d/kiem.mjs P [--canh s012,s013] [--fps 15] [--thu <lỗi gài>]` → RESULT, `build/kiem25d.json`, ảnh `build/kiem25d/`.

## M. Thẻ 5 góc cũ (`nguoi()` + `MAU.*`), chỉ để dựng lại clip trước đây
- M1. **Lấy từ thư viện `MAU.*`, không viết tay từ đầu:** `tho net di/doDi dung quay vai chi hoang nuc voi noi bo mo ngoi xach noiMieng mieng`. Nối bằng `tron(a, b, k)` trong 0,3–0,8 giây, không cắt cứng (`giat-khop`). Thiếu động tác thì `kit-builder` thêm vào `mau25d.js` trước, kiểm 0 đỏ rồi mới dùng.
- M2. **Đi bộ:** `at` đứng yên ở điểm xuất phát, thêm `ngang: true`, để `MAU.di` tự tiến. Tự dời `at` là chân trượt (`truot-chan`). Điểm dừng tính bằng `MAU.doDi(n, o)`.
- M3. **Mỗi động tác vẽ cho một góc nhìn** (`MAU.GOC`). Xoay người hoặc chọn chỗ máy cho đúng góc; sai là đỏ `sai-goc`.
- M4. **Không ai đứng chết:** luôn trộn `MAU.tho` và `MAU.net` (chớp mắt), nhiều người thì mỗi người một `lech`/`hat` khác nhau (`dung-chet`).
- M5. **Quay người** chỉ bằng `MAU.quay`; không để hướng đứng sát ranh đổi góc 20/66/112/157° (`nhay-goc`), kẹt thì khoá bằng `goc`.
- M6. **Hai người chạm nhau** cách nhau ≥ 12 cm chiều sâu (z), tay với ra bằng `MAU.voi`; trùng lớp là thẻ đan vào nhau (`chong-nguoi`). Ôm chặt: không dựng toàn thân, dùng cận tay hoặc ảnh chèn (quy tắc 32).
- M7. **Máy ngang tầm người, cao thấp trong 28°.** Nhìn từ trên cao xuống thì thẻ bẹp (`may-qua-cao`): cần góc cao thì dùng cảnh rộng người nhỏ, cận đồ vật, hoặc ảnh chèn (quy tắc 32).
- M8. **Người đi `ngang: true` thì máy vuông góc đường đi** (lệch ≤ 38°), máy được trượt theo, không vòng quanh (`the-cheo`).
- M9. **Vòng máy quanh người: tối đa 40° một shot.** Muốn hơn thì cắt shot.
- M10. **Không cắt ngang mặt** (`cat-dau`), không để mẩu người ở mép khung (`mau-nguoi-o-mep`), mặt không bị vật hay người che (`che-mat`). Cận mặt: chọn góc 0 hoặc 45.
- M11. **Mỗi cảnh khai `nhin`:** thứ người xem PHẢI thấy (mặt người nói, chân bị bỏng `me.seo`, cái đèn).
