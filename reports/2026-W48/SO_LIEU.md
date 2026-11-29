# Số liệu đối thủ tuần 2026-W48

- **Ngày nghiên cứu:** 2026-11-29 (tạo tự động bởi `market_watch.py weekly`)
- **Khoảng dữ liệu:** 2026-11-23 → 2026-11-29 · 6 snapshot (2026-11-24, 2026-11-25, 2026-11-26, 2026-11-27, 2026-11-28, 2026-11-29)
- **Phạm vi ô What-If Fiction × Mỹ:** quốc gia US, ngôn ngữ en, 20 truy vấn tìm kiếm đã chạy, video đăng trong 90 ngày khi tìm, kênh theo dõi chi tiết bên dưới

## What-If Fiction × Mỹ

Cỡ mẫu: 218 kênh có video dài · 1580 video dài ≥ 4 phút (gộp tìm kiếm + theo dõi) · 59 kênh theo dõi với 1429 video dài. Bộ lọc tiêu đề: `\bwhat\s*if\b|\bhypothetical\b|\bimagine if\b|\bwhat would happen if\b`.

### Bảng chấm ô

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

### Kênh mới thắng (≤ 180 ngày, có video dài ≥ 100k)

| Kênh | Tuổi (ngày) | Sub | Video to nhất |
|---|---|---|---|
| Born in Lore | 32 | 59.000 | 5.639.641 |
| ConChaser | 36 | 36.400 | 3.335.665 |
| Minute Zero | 50 | 24.100 | 2.489.324 |
| IfYou Films | 35 | 9.310 | 2.459.219 |
|  Jeremy Bearimy | 49 | 68.400 | 2.059.462 |
| The Hidden Why | 51 | 4.780 | 2.050.234 |
| DOOMPERK | 40 | 26.500 | 1.790.875 |
| OminiAM | 54 | 8.630 | 1.729.778 |
| Araragi | 141 | 26.400 | 1.674.650 |
| Miko | 43 | 20.200 | 1.668.170 |
| Hypo Room | 27 | 36.700 | 1.574.108 |
| Dark light cinema 🎦  | 72 | 7.090 | 1.496.484 |
| Questionverse | 26 | 15.300 | 1.314.264 |
| Zack Mils | 27 | 46.600 | 1.232.674 |
| Skylox Story | 37 | 249.000 | 1.109.712 |

### Đối thủ đang theo dõi

| Kênh | Tuổi (ngày) | Sub | +Sub | Video dài | Đăng trong tuần | Trung vị view | Video bung | ≥100k | +View tuần | Video to nhất |
|---|---|---|---|---|---|---|---|---|---|---|
| Born in Lore | 32 | 59.000 | 17.000 | 10 | 1 | 569.807 | 0 | 9 | 3.574.069 | What If You Were Born as Ghost? / Call of Duty |
| ConChaser | 36 | 36.400 | 2.400 | 38 | 9 | 94.648 | 3 | 18 | 1.631.596 | What If You Could See Everyone's IQ? |
| DOOMPERK | 40 | 26.500 | 2.600 | 43 | 8 | 51.759 | 6 | 15 | 1.274.712 | What If You Had Infinite IQ on a Deserted ISLAND? |
| ŌTSUTSUKI UNIVERSE! | 137 | 55.800 | 3.000 | 63 | 3 | 180.230 | 0 | 47 | 1.201.426 | (Full STORY) WHAT IF NARUTO UCHIHA HAD THE POWER OF EVERY MA |
| Hypo Room | 27 | 36.700 | 6.700 | 26 | 7 | 97.373 | 3 | 12 | 1.133.470 | What If Humans Never Invented Clothes? |
|  Jeremy Bearimy | 49 | 68.400 | 2.500 | 73 | 1 | 74.716 | 9 | 30 | 1.119.393 | What IF You Could See Who Has a Crush on You? |
| Stupid Dupid  | 23 | 35.500 | 7.000 | 40 | 16 | 54.602 | 0 | 14 | 1.062.081 | What If You Turned Into A Girl? |
| Miko | 43 | 20.200 | 2.300 | 28 | 5 | 25.944 | 5 | 9 | 821.452 | What If You Could See How Long Someone Has Crush on You? |
| One Small If | 47 | 9.490 | 1.350 | 32 | 4 | 14.888 | 4 | 5 | 801.008 | I Can Breathe Underwater. The Coast Guard Keeps Saving Me. |
| IfYou Films | 35 | 9.310 | 900 | 32 | 11 | 27.612 | 2 | 8 | 537.611 | Zombie Outbreak: What If YOU Were Patient Zero? (Full Story) |
| What If Hero | 41 | 6.910 | 690 | 30 | 4 | 49.304 | 1 | 10 | 471.078 | What If Everyone Could See How Many Kids You’ll Have? |
| Questionverse | 26 | 15.300 | 1.200 | 15 | 1 | 163.041 | 0 | 9 | 468.573 | What If You Were Stuck in a Bunker With Your Crush? |
| Skylox Story | 37 | 249.000 | 2.000 | 11 | 2 | 191.026 | 0 | 9 | 465.913 | What If the WHOLE WORLD Became Roblox? 😱 |
| IFOLOGY | 50 | 63.400 | 1.100 | 97 | 22 | 20.789 | 14 | 26 | 434.144 | What IF You Were 10x Faster? |
| If Catch | 41 | 3.060 | 390 | 28 | 6 | 4.542 | 3 | 3 | 323.541 | What If You Became Perfect Whenever Your Crush Was Watching? |
| All Answers | 1.409 | 13.400 | 400 | 24 | 2 | 79.552 | 1 | 11 | 319.163 | What If You Kept Getting Nicer and Couldn't Stop? |
| Itadorists | 341 | 44.700 | 1.300 | 49 | 1 | 53.693 | 4 | 18 | 296.289 | What If Modulo Yuji Was Reborn With His Memories? |
| WhatIfFunctions | 38 | 8.310 | 2.430 | 33 | 3 | 4.087 | 10 | 1 | 289.002 | What If Goku Was Trapped In The Time Chamber For 1000 Years? |
| What if U click | 44 | 7.030 | 250 | 37 | 4 | 9.280 | 6 | 6 | 277.444 | What If You Aged Backwards? |
| OminiAM | 54 | 8.630 | 200 | 17 | 3 | 6.088 | 4 | 4 | 249.780 | What If Every Human Disappeared Right Now? |
| Milo Whatsit | 39 | 5.000 | 490 | 9 | 2 | 49.482 | 1 | 4 | 222.550 | What If You Earned $1 Every Millisecond? |
| Then What? | 38 | 3.620 | 230 | 15 | 0 | 33.640 | 0 | 5 | 162.580 | What If Your Money Doubled Every Time You Blinked? |
| IFopposite  | 45 | 8.420 | 370 | 19 | 1 | 26.308 | 2 | 4 | 149.658 | What If You Had Infinite IQ at School? |
| Araragi | 141 | 26.400 | 500 | 22 | 0 | 86.384 | 1 | 7 | 143.137 | What If Ino Saw Naruto’s Memories? |
| OTHERWISE | 41 | 5.830 | 230 | 14 | 3 | 11.004 | 3 | 3 | 103.677 | What If You Were Reborn With All Your Memories? |
| IFANIME | 36 | 7.390 | 260 | 22 | 3 | 16.044 | 2 | 3 | 100.008 | What If YOU Went Super Saiyan in Real Life? |
| Ifsphere | 43 | 6.190 | 280 | 36 | 0 | 4.347 | 5 | 3 | 94.106 | What If You Could Breathe Underwater? |
| Sacred Strawhat | 272 | 12.400 | 200 | 6 | 0 | 184.995 | 0 | 4 | 88.726 | What If Luffy Was Reborn With His Memories and Powers? |
| The If Lab | 29 | 1.660 | 100 | 11 | 2 | 1.237 | 1 | 1 | 88.691 | What If You Could Read Minds? |
| Nick ifverse | 34 | 3.880 | 550 | 13 | 2 | 28.646 | 1 | 1 | 86.576 | What If You Could See Everyone’s Love Meter? |

### Video bung (≥ 10× trung vị của chính kênh) · 161 video

| Kênh | Tiêu đề | View | × trung vị | Tuổi (ngày) |
|---|---|---|---|---|
| Mistericks | [What If Only Two People Had to Repopulate the Earth?](https://www.youtube.com/watch?v=y0lMf_kmi6E) | 775.548 | 6.083 | 36 |
| Earth Tipping | [What If All the Ice on Earth Melted?](https://www.youtube.com/watch?v=syCnXSCxrZE) | 985.624 | 2.514 | 61 |
| What If Animations | [What if you shrank and couldn't stop?](https://www.youtube.com/watch?v=YayPaipjNAM) | 885.198 | 1.480 | 54 |
| What If Levels | [What If You Had 10,000 IQ?](https://www.youtube.com/watch?v=JOr27wqb910) | 565.980 | 1.256 | 41 |
| IFShift | [What If Your Reflexes Were 100x Faster?](https://www.youtube.com/watch?v=ric3a4rv54M) | 856.468 | 822.7 | 42 |
| The If Lab | [What If You Could Read Minds?](https://www.youtube.com/watch?v=2fDVRWoc6vk) | 819.263 | 662.3 | 28 |
| Vanessa Harris | [What If 8 Billion People Jumped at Once?](https://www.youtube.com/watch?v=L3pK2pNNKrw) | 406.251 | 418.0 | 43 |
| One Odd Thing | [What If You Aged 10x Slower?](https://www.youtube.com/watch?v=dbglZFlsdLg) | 56.661 | 390.8 | 43 |
| Just Suppose ? | [What If You Got Luckier and Couldn’t Stop?](https://www.youtube.com/watch?v=YIqBcaXygNQ) | 50.681 | 284.7 | 30 |
| OminiAM | [What If Every Human Disappeared Right Now?](https://www.youtube.com/watch?v=b6jmbFcJZCY) | 1.729.778 | 284.1 | 52 |
| Sual | [What If an Immortal Snail Chased You Forever?](https://www.youtube.com/watch?v=LYzhLL5Mbwk) | 76.202 | 169.3 | 32 |
| OminiAM | [What If You Traveled One Billion Years Into the Future?](https://www.youtube.com/watch?v=_lu85gSD39k) | 970.431 | 159.4 | 41 |
| Imagine Otherwise | [What If You Were 100x Smaller?](https://www.youtube.com/watch?v=NnXqy47PhrU) | 21.602 | 146.0 | 46 |
| Ifsphere | [What If You Could Breathe Underwater?](https://www.youtube.com/watch?v=ggRf0ZYzrr8) | 599.554 | 137.9 | 40 |
| WhatIfFunctions | [What If Goku Was Trapped In The Time Chamber For 1000 Years? (Part 1 o](https://www.youtube.com/watch?v=or5mgWyRjvk) | 520.213 | 127.3 | 25 |
| What if U click | [What If You Aged Backwards?](https://www.youtube.com/watch?v=SeigWp8dGPo) | 1.080.219 | 116.4 | 29 |
| What if U click | [What If Humans Lived for 1,000 Years?](https://www.youtube.com/watch?v=3AodXmVNHSg) | 1.008.189 | 108.6 | 17 |
| If Catch | [What If You Became Perfect Whenever Your Crush Was Watching? (41 Fight](https://www.youtube.com/watch?v=4_kUQhT7G5Y) | 454.928 | 100.1 | 11 |
| I am Not Pawferct | [What If You Could See 1 Hour Into the Future?](https://www.youtube.com/watch?v=aX7XDXwQKCI) | 39.041 | 98.5 | 45 |
| IFSIM FILMS | [What If Your Body Healed 100X Faster?](https://www.youtube.com/watch?v=Azr3pLPXEyg) | 53.640 | 95.4 | 39 |
| Lookif | [What If You Could See Everyone's Real-Life Rating?](https://www.youtube.com/watch?v=kS222TGe8Nc) | 344.989 | 93.2 | 24 |
| IfYou Films | [Zombie Outbreak: What If YOU Were Patient Zero? (Full Story)](https://www.youtube.com/watch?v=6qIJI38aTmE) | 2.459.219 | 89.1 | 14 |
| OTHERWISE | [What If You Were Reborn With All Your Memories?](https://www.youtube.com/watch?v=297D7Xesn8Q) | 948.245 | 86.2 | 36 |
| OminiAM | [What If You Were the Last Human on Earth?](https://www.youtube.com/watch?v=DgftZCQe8sI) | 522.253 | 85.8 | 42 |
| What If Levels | [What If You Could Read Minds… and Heard Your Wife’s First? // What If ](https://www.youtube.com/watch?v=wAA1NSHEwjE) | 34.292 | 76.1 | 34 |
| One Small If | [I Can Breathe Underwater. The Coast Guard Keeps Saving Me.](https://www.youtube.com/watch?v=Nma7BRz1cp0) | 1.098.786 | 73.8 | 10 |
| One Odd Thing | [What If Your Nose Was 10,000x Stronger?](https://www.youtube.com/watch?v=_bENAqQu83U) | 10.139 | 69.9 | 44 |
| Twivio | [What If You Stole the World's Best Footballer's Talent?](https://www.youtube.com/watch?v=LInSlffbMgs) | 76.106 | 64.4 | 18 |
| Miko | [What If You Could See How Long Someone Has Crush on You?](https://www.youtube.com/watch?v=D6KvIriFvXQ) | 1.668.170 | 64.3 | 15 |
| Just Suppose ? | [What If Light Slowed Down and Couldn’t Stop?](https://www.youtube.com/watch?v=teM2wwRqvj0) | 11.199 | 62.9 | 29 |

## Giới hạn của số liệu

- **Thiên lệch sống sót:** chỉ thấy kênh còn sống và hiện ra trong tìm kiếm. Tỉ lệ thắng thật chưa đo được.
- **Tuổi kênh là ước lượng:** lấy từ video cũ nhất khi đã đọc đủ danh sách upload, nếu không thì lấy ngày tạo kênh.
  Kênh cũ đổi chủ đề hoặc xoá video cũ sẽ trông trẻ hơn thực tế.
- **Lượt xem là tích luỹ:** video mới đăng chưa kịp lên. Cột tăng trong tuần chỉ có khi có ≥ 2 snapshot.
- **"Bung = ≥ 10× trung vị của chính kênh"** là ngưỡng tự đặt, không phải chuẩn ngành. Kênh có < 3 video dài thì không tính.
- **Kênh đúng ngách** chấm tự động bằng bộ lọc tiêu đề (`title_regex`): kênh đúng ngách khi ≥ `min_niche_share`
  video dài khớp. Bộ lọc dựa trên chữ, vẫn nên đọc tay 10 tiêu đề gần nhất của kênh top.


File kèm theo: `scorecard.csv`, `competitors.csv`, `bung_videos.csv`, `titles.csv` (toàn bộ tiêu đề để đọc tay, gom chủ đề bung ở ≥ 2 kênh).
