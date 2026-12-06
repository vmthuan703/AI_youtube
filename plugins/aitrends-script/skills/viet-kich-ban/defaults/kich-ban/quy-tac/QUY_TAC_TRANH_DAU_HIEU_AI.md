# Bộ quy tắc nghiêm ngặt: tránh dấu hiệu văn bản do AI viết

Lập ngày 2026-12-06. Dùng cho mọi văn bản tiếng Việt (kịch bản, mô tả video, bài viết) và cả tiếng Anh.

## Cách đọc tài liệu này

Mỗi quy tắc có nhãn nguồn:
- **[W]** = có trong Wikipedia "Signs of AI writing" (trang tổng hợp của WikiProject AI Cleanup; đây là trang hướng dẫn, chưa phải chính sách đã được cộng đồng duyệt).
- **[N]** = có trong nghiên cứu hoặc báo chí khác (Kobak 2024, Shaib/Wallace EMNLP 2024, Inc, NCC Group...).
- **[VN]** = từ bài tiếng Việt của FindSkill (blog dạy prompt, độ tin cậy trung bình).
- **[T]** = suy luận hoặc ngưỡng do tôi tự đặt, KHÔNG có nguồn kiểm chứng. Đây là con số để làm việc, không phải sự thật khoa học.

## 0. Nguyên tắc gốc (đọc trước, quan trọng nhất)

1. **Gốc của "giọng AI" là sự chung chung, không phải một danh sách từ.** Mô hình trượt về mức trung bình thống kê: bỏ chi tiết hiếm, cụ thể, thay bằng mô tả an toàn, hoa mỹ, ai đọc cũng gật đầu. Chủ thể vừa mờ đi vừa bị thổi phồng. [W]
2. **Xoá từ khoá cấm mà vẫn chung chung thì vẫn lộ.** Wikipedia cảnh báo thẳng: đừng chỉ sửa các dấu hiệu bề mặt, vì có thể làm việc phát hiện khó hơn trong khi vấn đề thật nằm sâu hơn. [W] Vì vậy phần 5 (cụ thể hoá) quan trọng hơn phần danh sách từ.
3. **Danh sách từ hết hạn nhanh.** "delve" nổ năm 2023 rồi gần biến mất năm 2025; mỗi đời mô hình có bộ từ riêng. [W][N] Không được coi blacklist là đủ. Phải chạy cả kiểm tra cấu trúc.
4. **Không có đảm bảo tuyệt đối.** Người đọc thường khó phân biệt (nghiên cứu 2025 cho thấy gần mức ngẫu nhiên; nhóm "chuyên gia" hay dùng ChatGPT đạt khoảng 90%). Công cụ dò (GPTZero, Pangram) có tỉ lệ sai không nhỏ, nhất là với tiếng Việt. [W][VN] Bộ quy tắc này giảm rủi ro, không xoá rủi ro.
5. **Dấu hiệu đơn lẻ không chứng minh gì.** Người thật cũng viết "không chỉ... mà còn". Cái lộ là mật độ và sự đồng xuất hiện của nhiều dấu hiệu. [W][VN]

## 1. Cấm tuyệt đối (lỗi "lộ liễu", 0 lần xuất hiện)

| # | Quy tắc | Nguồn |
|---|---|---|
| 1.1 | Không còn lời nói với người dùng: "Chắc chắn rồi!", "Tất nhiên!", "Hy vọng điều này giúp ích", "Bạn có muốn mình...", "Dưới đây là...", "Bạn nói đúng!" | W |
| 1.2 | Không còn chỗ trống chưa điền: `[Tên]`, `[Năm]`, `(Thêm link ở đây)`, `2026-xx-xx`, `example.com/source1`, `INSERT_...` | W |
| 1.3 | Không để lộ Markdown trong văn bản thường: `**đậm**`, `# tiêu đề`, `---` kẻ dòng, khối ```, link kiểu `[chữ](url)` | W |
| 1.4 | Không để mã nội bộ của công cụ: `contentReference`, `oaicite`, ký tự ↩, `utm_source=chatgpt.com` / `openai` / `copilot.com`, `referrer=grok.com` | W |
| 1.5 | Không có tài liệu tham khảo bịa: mọi link phải mở được, mọi DOI/ISBN phải tra được, mọi trích dẫn sách phải có trang và nội dung thật nằm ở trang đó | W |
| 1.6 | Không có lời rào đón về nguồn: "thông tin cụ thể còn hạn chế", "không được công bố rộng rãi", "dựa trên thông tin có sẵn", "không nên nhầm với...", "nên được xem là X chứ không phải Y", "không đủ để khẳng định" | W (kiểu này tăng mạnh từ giữa 2026) |
| 1.7 | Không đoán điều chưa biết rồi gắn mác "người này giữ kín đời tư". Không biết thì bỏ ý đó, đừng nói về việc không biết | W |
| 1.8 | Không emoji ở đầu mục, đầu tiêu đề, đầu gạch đầu dòng | W |

## 2. Từ và cụm cấm (blacklist)

### 2.1 Tiếng Anh (nếu viết hoặc dịch từ tiếng Anh)
Cấm ở mọi dạng biến thể, vì các từ này hay đi thành bầy [W][N]:
`delve, tapestry, testament, landscape (nghĩa trừu tượng), pivotal, crucial, vibrant, intricate/intricacies, meticulous(ly), interplay, underscore, highlight (động từ), showcase, foster, garner, bolster, enhance, enduring, align with, boasts (nghĩa "có"), robust, valuable insights, deep dive, evolving landscape, indelible mark, focal point, key turning point, stands as / serves as / is a testament`
Đời mới (2026) thêm: `leverage, multifaceted, prioritize, dependable, steady, quietly, echoed, clearer, universally, practical, matters`. Danh sách đời mới này trên Wikipedia có đánh dấu "nguồn chưa chắc chắn"; xem như cảnh báo, không phải bằng chứng.
Mở câu bằng `Additionally,` bị cấm. [W]

### 2.2 Tiếng Việt (phần lớn là [VN] và [T]: cụm dịch sát từ tiếng Anh hoặc nằm trong danh sách "sáo" của bài tiếng Việt)
- Khung mở bài: `Trong bối cảnh...`, `Trong thời đại...`, `Trong thế giới ngày nay...`, `Trong xu thế...` [VN]
- Thổi phồng ý nghĩa: `đóng vai trò quan trọng / then chốt`, `góp phần`, `đóng góp không nhỏ`, `mang lại giá trị đáng kể`, `là minh chứng cho`, `là lời nhắc nhở rằng`, `đánh dấu một bước ngoặt`, `để lại dấu ấn sâu đậm`, `bức tranh toàn cảnh`, `tấm thảm` (nghĩa bóng), `hành trình` (khi không có chuyến đi thật) [VN][T]
- Rào đón: `có thể nói rằng`, `có thể thấy rằng`, `đáng chú ý là`, `điều quan trọng cần lưu ý`, `cần lưu ý rằng` [VN][W]
- Nối câu máy móc: `bên cạnh đó`, `hơn nữa`, `mặt khác`, `đồng thời`, `trong khi đó` mở đầu câu liên tiếp [VN]
- Kết bài: `Tóm lại`, `Nhìn chung`, `Kết luận lại`, `Hãy cùng khám phá`, `Hy vọng bài viết...` [VN]
- Hán-Việt trang trọng vô cớ: `quý báu`, `to lớn`, `toàn diện`, `tối ưu hoá`, `nâng tầm`, `kiến tạo`, `tạo dựng`, `đa chiều`, `đa diện` khi từ thuần Việt nói được cùng ý [VN][T]
- Quy tắc kèm theo: đã cấm cụm nào thì **không đổi sang từ đồng nghĩa gần nhất** để lách. Wikipedia nhấn mạnh việc AI lạm dụng một từ không có nghĩa là từ đồng nghĩa cũng bị lạm dụng, nhưng khi cả đoạn toàn từ "hoa mỹ" thì tổng thể vẫn lộ. [W][T]

## 3. Cấu trúc câu bị cấm hoặc giới hạn

| # | Dấu hiệu | Quy tắc | Nguồn |
|---|---|---|---|
| 3.1 | **Song song phủ định**: "Không chỉ X mà còn Y", "Đây không phải X, mà là Y", "Không X, không Y, chỉ Z", "Y hơn là X" | **0 lần** trong cả bài. Muốn đối lập thì nói thẳng ý Y, hoặc nêu X như một sự việc có thật, không như quan niệm sai tưởng tượng | W, N |
| 3.2 | **Quy tắc ba**: ba tính từ, ba cụm, ba ví dụ liền | Tối đa 1 lần mỗi 500 từ, không ở hai đoạn liền nhau. Mặc định liệt kê 2 hoặc 4 mục, hoặc 1 mục cụ thể | W, N (ngưỡng là T) |
| 3.3 | **Đuôi phân tích hời hợt**: câu thật + `, qua đó làm nổi bật...` / `, góp phần...` / `, thể hiện...` / `, từ đó tạo nên...` (kiểu "-ing" tiếng Anh) | Cắt phần đuôi. Câu phải dừng ở sự kiện. Phân tích (nếu cần) thành câu riêng, có chủ ngữ rõ, có căn cứ | W (dạng tiếng Việt là T) |
| 3.4 | **Né "là"**: `đóng vai trò là`, `đánh dấu`, `sở hữu`, `mang đến`, `cung cấp` thay cho `là`/`có` | Dùng "là", "có" khi đúng nghĩa. "Quán có 4 bàn", không phải "quán sở hữu 4 không gian ngồi" | W (một nghiên cứu ghi nhận "is/are" giảm trên 10% trong abstract học thuật năm 2023) |
| 3.5 | **Mơ hồ quan hệ**: `liên quan đến`, `gắn với`, `có mối liên hệ với` thay cho động từ rõ | Viết đúng quan hệ: "ông giữ chức giám đốc từ 2017", "cô dạy toán ở trường X" | W |
| 3.6 | **Nguồn mơ hồ**: `các chuyên gia cho rằng`, `nhiều nhà phê bình`, `báo cáo ngành cho thấy` | Nêu tên người/tổ chức/năm hoặc xoá câu. Một nguồn thì nói một nguồn, không thành "nhiều nguồn" | W |
| 3.7 | **"Dù... vẫn đối mặt thách thức"** rồi kết lạc quan; mục "Thách thức và triển vọng" | Cấm khung này. Chỉ nêu khó khăn cụ thể (có số, tên, ngày) | W |
| 3.8 | **"Đã thúc đẩy các cuộc thảo luận về A, B và C"** | Cấm. Nói rõ ai tranh luận với ai, ở đâu, khi nào | W |
| 3.9 | **Chứng minh mình quan trọng bằng danh sách báo đã đăng** ("được nhiều hãng truyền thông quốc gia đưa tin") | Cấm. Đưa nội dung của chính nguồn đó, không đưa việc nó tồn tại | W |
| 3.10 | **"Duy trì sự hiện diện mạnh trên mạng xã hội"** | Cấm. Nói kênh nào, bao nhiêu người theo dõi, đăng gì | W |
| 3.11 | Câu mở đầu định nghĩa tiêu đề như một thực thể ("X là chỉ việc...") khi tiêu đề không phải tên riêng | Mở thẳng bằng sự việc | W |

## 4. Nhịp, độ dài, dấu câu, định dạng

### 4.1 Nhịp văn
- Các mẫu cú pháp (chuỗi từ loại) lặp lại với mật độ cao hơn người viết; mỗi mô hình có "chữ ký" riêng và kích thước mô hình không làm nó biến mất. [N: Shaib & Wallace, EMNLP 2024] Vì vậy **không để 3 câu liên tiếp có cùng khung** (ví dụ cả ba đều "Chủ ngữ + động từ + bổ ngữ dài"). [T]
- Mô hình mới nhất bị mô tả là câu ngắn đều quanh 8-20 từ, nhiều dấu chấm và phẩy. [W, nguồn chưa chắc chắn] Phá đều: trong mỗi đoạn từ 4 câu trở lên, có ít nhất 1 câu ≤ 6 từ **và** ít nhất 1 câu ≥ 25 từ. [T]
- Độ dài đoạn không đều nhau. Không đoạn nào cũng 3-4 câu. Có thể có đoạn 1 câu. [VN][T]
- Không dùng bố cục "mở bài giải thích, thân 3-5 ý đều nhau, kết bài tóm lại". [VN]
- Không để câu đứng riêng chỉ để "tạo kịch tính" ("Và đó mới là phần đáng sợ.") quá 1 lần mỗi 800 từ. [T] (Thủ thuật này tự nó đã thành dấu hiệu.)

### 4.2 Dấu câu
- **Gạch ngang dài (—, em dash): 0.** Mô hình đời 2023-2025 lạm dụng; được nhắc nhiều như một tín hiệu. [N] Dùng dấu chấm, phẩy hoặc ngoặc thay thế.
- Lưu ý: một số báo (Inc dẫn Graphite) cho biết mô hình mới dùng gạch ngang ít hơn, và nhiều người viết thật vẫn dùng. Quy tắc này nhằm phòng thủ, không có nghĩa gạch ngang là bằng chứng. [N]
- Dấu nháy: nhất quán một kiểu trong cả bài. ChatGPT và DeepSeek hay dùng nháy cong “ ” ’; Gemini và Claude thường không. Trộn lẫn nháy cong và nháy thẳng là dấu hiệu. [W]
- Không dùng dấu chấm lửng và dấu chấm than để "tạo cảm xúc" thay cho chi tiết. [T]

### 4.3 Định dạng
- **In đậm: 0** trong văn xuôi, trừ khi nền tảng bắt buộc. [W]
- **Danh sách "Tiêu đề đậm: mô tả"**: cấm. Dùng đoạn văn. [W]
- **Tiêu đề viết hoa mọi chữ (title case)**: dùng chữ hoa kiểu câu. [W]
- **Tiêu đề dạng "X và Y"** (Thành tựu và Ghi nhận, Thách thức và Triển vọng): cấm. [W]
- **Bảng nhỏ vài ô**: đổi thành văn xuôi. [W]
- **Tiêu đề lặp tên bài ở đầu**, nhảy cấp tiêu đề, dùng tiêu đề cấp 1 nhiều lần, tiêu đề chỉ chứa tiêu đề con: cấm. [W]

## 5. Nội dung: cụ thể hoá bắt buộc (đây là phần gốc)

Mỗi đoạn phải qua đủ 4 cổng. Không qua thì viết lại hoặc xoá.

1. **Cổng danh từ riêng/số**: đoạn có ít nhất 1 tên người, địa điểm, ngày, con số hoặc vật thể cụ thể, kiểm chứng được. Thay "một ngôi làng nhỏ" bằng tên. [W][VN]
2. **Cổng thay thế**: thử đổi chủ đề của đoạn sang chủ đề khác. Nếu câu vẫn đúng và vẫn trôi chảy thì nó chung chung, xoá hoặc viết lại. [T, dựa vào cơ chế "hồi quy về mức trung bình" trong W]
3. **Cổng "để làm gì"**: câu nào chỉ để nói chủ thể "quan trọng / có ý nghĩa / có tầm ảnh hưởng" mà không đưa sự kiện thì xoá. Chủ thể quan trọng được chứng minh bằng chuyện đã xảy ra, không bằng tính từ. [W]
4. **Cổng có thật**: mọi sự kiện, số liệu, trích dẫn phải tra được. Điều không tra được thì bỏ, không "làm mềm" bằng từ rào. [W]

Thêm:
- Có quan điểm. Văn AI luôn trung lập, vòng vo, không dám chốt. Chốt một nhận định có căn cứ. [VN]
- Có chi tiết bất tiện, bất ngờ mà tóm tắt thống kê sẽ bỏ (số lẻ, cái tên kỳ cục, chuyện không đẹp). Mô hình bỏ những thứ thống kê hiếm. [W]
- Không bịa câu chuyện đời hoặc cảm xúc không có thật. Phần đó nên do người thật cung cấp. [VN]
- Không hoàn hảo một cách bất thường: văn nói thật có câu bỏ lửng, từ khẩu ngữ. Nhưng **không cố cài lỗi chính tả giả**, đó là cách lộ khác. [VN][T]
- Xưng hô, chức danh, văn hoá Việt phải đúng. AI hay gọi người lớn tuổi là "bạn", nhầm Tết Nguyên đán, nhầm cấp bậc. [VN]

## 6. Quy trình kiểm tra trước khi giao (bắt buộc, theo thứ tự)

**Vòng A: lọc máy (tìm bằng Ctrl+F), phải về 0:**
- Mọi mục ở phần 1 (artefact công cụ).
- "—" (em dash), "không chỉ", "mà còn", "không phải... mà là", "trong bối cảnh", "góp phần", "đóng vai trò", "tóm lại", "đáng chú ý", "có thể nói".
- In đậm, emoji, tiêu đề title case, tiêu đề "X và Y".
- Hai kiểu nháy lẫn lộn.

**Vòng B: đếm (ngưỡng [T]):**
- Mỗi 500 từ: ≤ 1 bộ ba; ≤ 1 câu kết thúc bằng đuôi phân tích; 0 câu nối "bên cạnh đó / hơn nữa / mặt khác" liên tiếp.
- Mỗi đoạn ≥ 4 câu: có ≥ 1 câu ≤ 6 từ và ≥ 1 câu ≥ 25 từ.
- Mỗi đoạn qua đủ 4 cổng ở phần 5.
- Không có 3 đoạn liền cùng số câu.

**Vòng C: đọc thành tiếng.** Chỗ nào nghe như bản tin radio hoặc thiệp chúc mừng thì viết lại bằng lời nói thường ngày. [VN]

**Vòng D: kiểm chứng.** Mở lại từng nguồn, số liệu, tên. Thiếu thì xoá. [W]

**Vòng E: kiểm tra chéo.** Chạy qua một bộ dò (GPTZero, Pangram...) chỉ để tham khảo, không coi kết quả là phán quyết: sai số không nhỏ và dễ bị đánh lừa bởi diễn đạt lại. [W]

## 7. Bảo trì bộ quy tắc

- Cứ 3 tháng, hoặc khi đổi mô hình viết, đọc lại trang Wikipedia "Signs of AI writing" để cập nhật danh sách từ. Trang này tự ghi rằng một số mục đã lỗi thời. [W]
- Với mỗi bài bị người đọc nhận xét "nghe như AI", ghi lại câu bị chê và thêm vào phần 2 hoặc phần 3.
- Danh sách tiếng Việt ở phần 2.2 dựa phần lớn vào một bài blog và suy luận từ cách tiếng Anh dịch sang; tôi chưa tìm thấy nghiên cứu thống kê lớn nào cho tiếng Việt. Nên tự xây một bộ ngữ liệu nhỏ (vài chục bài do người Việt viết cùng thể loại) rồi đối chiếu tần suất.

## Nguồn

- Wikipedia, "Wikipedia:Signs of AI writing" (WikiProject AI Cleanup): https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing
- Wikipedia, "Wikipedia:Signs of AI writing/Style": https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing/Style
- Kobak và cộng sự, "Delving into ChatGPT usage in academic writing through excess vocabulary": https://arxiv.org/abs/2406.07016
- Shaib, Wallace và cộng sự, "Detection and Measurement of Syntactic Templates in Generated Text" (EMNLP 2024): https://arxiv.org/abs/2407.00211
- Northeastern News, "How to tell if text is AI generated" (30/10/2024): https://news.northeastern.edu/2024/10/30/how-to-tell-if-text-is-ai-generated/
- Inc., "Wondering if AI wrote that document? These are the surprising new clues": https://www.inc.com/chris-morris/wondering-if-ai-wrote-that-document-these-are-the-surprising-new-clues/91413963
- NCC Group, "Unmasking techno sophists": https://www.nccgroup.com/media/l5cjcey2/unmasking_techno_sophists.pdf
- FindSkill, "AI viết content tiếng Việt tự nhiên: 10 dấu hiệu mùi AI": https://findskill.ai/vi/blog/ai-viet-content-tieng-viet-tu-nhien/
- Plagiarism Today, "Em dashes, hyphens and spotting AI writing": https://www.plagiarismtoday.com/2025/06/26/em-dashes-hyphens-and-spotting-ai-writing/
