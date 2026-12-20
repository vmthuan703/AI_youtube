# Số liệu đối thủ tuần 2026-W51

- **Ngày nghiên cứu:** 2026-12-20 (tạo tự động bởi `market_watch.py weekly`)
- **Khoảng dữ liệu:** 2026-12-14 → 2026-12-20 · 4 snapshot (2026-12-17, 2026-12-18, 2026-12-19, 2026-12-20)
- **Phạm vi ô What-If Fiction × Mỹ:** quốc gia US, ngôn ngữ en, 20 truy vấn tìm kiếm đã chạy, video đăng trong 90 ngày khi tìm, kênh theo dõi chi tiết bên dưới

## What-If Fiction × Mỹ

Cỡ mẫu: 195 kênh có video dài · 1777 video dài ≥ 4 phút (gộp tìm kiếm + theo dõi) · 59 kênh theo dõi với 1754 video dài. Bộ lọc tiêu đề: `\bwhat\s*if\b|\bhypothetical\b|\bimagine if\b|\bwhat would happen if\b`.

### Bảng chấm ô

| Điều kiện | Ngưỡng | Số đo | Kết quả |
|---|---|---|---|
| Có kênh ≤ 3 tháng đã có video ≥ 100k | có |  Jeremy Bearimy, AGENT IF, Anatomy of a Disaster, Any Minute Now, Bandana Kid (+71 kênh) | đạt |
| Tuổi trung vị 5 kênh có video to nhất | ≤ 12 tháng | 2.1 tháng (ngày tạo kênh, video cũ nhất) | đạt |
| view/sub trung vị (5 kênh đó) | ≥ 10× | 75.3 | đạt |
| Số video dài ≥ 100k | ≥ 8 (cần, không đủ) | 596 | đạt |
| View trung vị của video ≥ 100k | 150k–600k | 353.513 | đạt |
| Kênh đúng ngách (top 5, tự động theo tiêu đề) | ≥ 80% | 3/3 kênh có đủ tiêu đề | đạt |

5 kênh có video to nhất (dùng cho 3 dòng tuổi, view/sub, đúng ngách; **cần đọc tay xác minh đúng ngách**, kênh sai thì thêm vào `exclude_channels` trong config):

| Kênh | Tuổi (ngày) | Sub | Video to nhất | Tỉ lệ tiêu đề khớp |
|---|---|---|---|---|
| Papa Joel | 2.771 | 3.130.000 | 8.834.495 | chưa theo dõi |
| Miko | 64 | 110.000 | 8.287.078 | 89% |
| Born in Lore | 53 | 87.900 | 8.243.666 | 71% |
| Ifverse | 1.788 | 65.400 | 4.794.358 | chưa theo dõi |
| ConChaser | 57 | 41.800 | 3.928.679 | 80% |

**Kết luận số: CỬA MỞ.** Tuổi kênh dự báo mạnh nhất. View trung vị càng cao thì cửa càng đóng.

### Kênh mới thắng (≤ 180 ngày, có video dài ≥ 100k)

| Kênh | Tuổi (ngày) | Sub | Video to nhất |
|---|---|---|---|
| Miko | 64 | 110.000 | 8.287.078 |
| Born in Lore | 53 | 87.900 | 8.243.666 |
| ConChaser | 57 | 41.800 | 3.928.679 |
| IfYou Films | 56 | 15.400 | 2.845.297 |
| Minute Zero | 71 | 24.500 | 2.577.429 |
| DOOMPERK | 61 | 35.600 | 2.301.409 |
| The Hidden Why | 72 | 6.020 | 2.129.633 |
|  Jeremy Bearimy | 70 | 72.900 | 2.085.588 |
| OminiAM | 75 | 9.070 | 1.946.168 |
| Zack Mils | 48 | 83.000 | 1.852.616 |
| Araragi | 162 | 28.100 | 1.826.381 |
| Anatomy of a Disaster | 41 | 5.010 | 1.743.872 |
| Dark light cinema 🎦  | 93 | 7.570 | 1.741.876 |
| Hypo Room | 48 | 76.600 | 1.646.849 |
| AGENT IF | 54 | 2.200 | 1.569.386 |

### Đối thủ đang theo dõi

| Kênh | Tuổi (ngày) | Sub | +Sub | Video dài | Đăng trong tuần | Trung vị view | Video bung | ≥100k | +View tuần | Video to nhất |
|---|---|---|---|---|---|---|---|---|---|---|
| Miko | 64 | 110.000 | 16.100 | 35 | 2 | 142.520 | 5 | 20 | 2.497.846 | What If You Wore 1,000-Pound Weights for 10 Years? |
| What If Hero | 62 | 14.900 | 3.500 | 46 | 6 | 62.653 | 2 | 18 | 1.297.015 | What If Everyone Could See How Many Kids You’ll Have? |
| Hypo Room | 48 | 76.600 | 4.800 | 46 | 6 | 183.728 | 0 | 29 | 1.149.889 | What If Humans Never Invented Clothes? |
| Born in Lore | 53 | 87.900 | 3.500 | 14 | 1 | 765.948 | 1 | 12 | 1.049.595 | What If You Were Born as Ghost? / Call of Duty |
| Nick ifverse | 55 | 14.800 | 3.900 | 18 | 1 | 61.175 | 2 | 8 | 717.708 | What If You Took In a HOMELESS Girl From the Street? |
| ŌTSUTSUKI UNIVERSE! | 158 | 64.500 | 1.200 | 66 | 0 | 219.053 | 0 | 59 | 642.989 | (Full STORY) WHAT IF NARUTO UCHIHA HAD THE POWER OF EVERY MA |
| Skylox Story | 58 | 259.000 | 2.000 | 16 | 1 | 270.889 | 0 | 15 | 496.370 | What If the WHOLE WORLD Became Roblox? 😱 |
| ConChaser | 57 | 41.800 | 600 | 59 | 7 | 77.687 | 6 | 24 | 393.971 | What If You Could See Everyone's IQ? |
| IfYou Films | 56 | 15.400 | 700 | 60 | 9 | 32.184 | 5 | 17 | 330.007 | Zombie Outbreak: What If YOU Were Patient Zero? (Full Story) |
| DOOMPERK | 61 | 35.600 | 600 | 56 | 4 | 57.338 | 8 | 19 | 259.881 | What If You Had Infinite IQ on a Deserted ISLAND? |
|  Jeremy Bearimy | 70 | 72.900 | 500 | 85 | 4 | 79.053 | 9 | 34 | 241.940 | What IF You Could See Who Has a Crush on You? |
| All Answers | 1.430 | 14.500 | 100 | 38 | 8 | 46.666 | 3 | 13 | 129.549 | What If You Kept Getting Nicer and Couldn't Stop? |
| IFOLOGY | 71 | 67.200 | 400 | 130 | 6 | 16.303 | 21 | 27 | 124.362 | What IF You Were 10x Faster? |
| Stupid Dupid  | 44 | 47.700 | 500 | 61 | 4 | 44.735 | 3 | 21 | 115.681 | What If You Could Feel Everything Your Crush Feels |
| Araragi | 162 | 28.100 | 300 | 22 | 0 | 95.967 | 1 | 11 | 63.623 | What If Ino Saw Naruto’s Memories? |
| One Small If | 68 | 10.600 | 100 | 39 | 2 | 14.219 | 5 | 5 | 44.381 | I Can Breathe Underwater. The Coast Guard Keeps Saving Me. |
| OminiAM | 75 | 9.070 | 40 | 17 | 1 | 7.835 | 4 | 4 | 42.034 | What If Every Human Disappeared Right Now? |
| Questionverse | 47 | 16.500 | 100 | 15 | 0 | 187.150 | 0 | 9 | 37.313 | What If You Were Stuck in a Bunker With Your Crush? |
| Itadorists | 362 | 46.400 | 100 | 52 | 0 | 53.999 | 4 | 18 | 34.673 | What If Modulo Yuji Was Reborn With His Memories? |
| WhatIfFunctions | 46 | 10.800 | 0 | 21 | 2 | 52.424 | 1 | 2 | 26.277 | What If Goku Was Trapped In The Time Chamber For 1000 Years? |
| Twivio | 65 | 1.340 | 60 | 24 | 2 | 2.246 | 5 | 1 | 24.444 | What If Every Tattoo on Your Body Became a Weapon in the Apo |
| If Catch | 62 | 3.770 | 20 | 38 | 1 | 5.913 | 3 | 3 | 21.587 | What If You Became Perfect Whenever Your Crush Was Watching? |
| The Frame One | 67 | 6.760 | 40 | 5 | 0 | 68.435 | 0 | 2 | 21.549 | What If the Moon Fell and Couldn't Stop? |
| OTHERWISE | 62 | 6.190 | 30 | 17 | 1 | 6.108 | 3 | 3 | 20.715 | What If You Were Reborn With All Your Memories? |
| IFANIME | 57 | 7.990 | 40 | 32 | 1 | 13.882 | 2 | 3 | 19.833 | What If YOU Went Super Saiyan in Real Life? |
| Lookif | 45 | 2.690 | 140 | 36 | 5 | 2.932 | 5 | 3 | 18.911 | What If You Could See Everyone's Real-Life Rating? |
| Toonists | 288 | 12.800 | 300 | 18 | 1 | 50.594 | 0 | 5 | 18.113 | What If Team Avatar Were Reborn With Their Memories? |
| The If Lab | 50 | 1.810 | 30 | 11 | 0 | 1.416 | 1 | 1 | 17.973 | What If You Could Read Minds? |
| IFSIM FILMS | 61 | 879 | 19 | 34 | 5 | 922.5 | 3 | 2 | 16.721 | What If You Trained Under 1000X Gravity for a Year? |
| What if U click | 65 | 7.230 | 10 | 45 | 1 | 7.820 | 8 | 6 | 15.544 | What If You Aged Backwards? |

### Video bung (≥ 10× trung vị của chính kênh) · 184 video

| Kênh | Tiêu đề | View | × trung vị | Tuổi (ngày) |
|---|---|---|---|---|
| Mistericks | [What If Only Two People Had to Repopulate the Earth?](https://www.youtube.com/watch?v=y0lMf_kmi6E) | 908.438 | 6.375 | 57 |
| Earth Tipping | [What If All the Ice on Earth Melted?](https://www.youtube.com/watch?v=syCnXSCxrZE) | 1.006.972 | 2.353 | 82 |
| Vanessa Harris | [What If 8 Billion People Jumped at Once?](https://www.youtube.com/watch?v=L3pK2pNNKrw) | 414.996 | 1.861 | 64 |
| IFShift | [What If Your Reflexes Were 100x Faster?](https://www.youtube.com/watch?v=ric3a4rv54M) | 864.592 | 1.366 | 63 |
| What If Levels | [What If You Had 10,000 IQ?](https://www.youtube.com/watch?v=JOr27wqb910) | 590.772 | 1.265 | 62 |
| The If Lab | [What If You Could Read Minds?](https://www.youtube.com/watch?v=2fDVRWoc6vk) | 969.036 | 684.3 | 49 |
| One Odd Thing | [What If You Aged 10x Slower?](https://www.youtube.com/watch?v=dbglZFlsdLg) | 56.701 | 388.4 | 64 |
| Just Suppose ? | [What If You Got Luckier and Couldn’t Stop?](https://www.youtube.com/watch?v=YIqBcaXygNQ) | 50.748 | 274.3 | 51 |
| Liberty Dossier | [GTA 6 Finally Revealed What Happened to Every GTA Protagonist](https://www.youtube.com/watch?v=udZFjGSMspY) | 447.942 | 256.7 | 20 |
| OminiAM | [What If Every Human Disappeared Right Now?](https://www.youtube.com/watch?v=b6jmbFcJZCY) | 1.946.168 | 248.4 | 73 |
| IFSIM FILMS | [What If You Trained Under 1000X Gravity for a Year?](https://www.youtube.com/watch?v=h_XJX98ojEc) | 208.734 | 226.3 | 23 |
| Sual | [What If an Immortal Snail Chased You Forever?](https://www.youtube.com/watch?v=LYzhLL5Mbwk) | 76.505 | 172.3 | 53 |
| OTHERWISE | [What If You Were Reborn With All Your Memories?](https://www.youtube.com/watch?v=297D7Xesn8Q) | 960.310 | 157.2 | 57 |
| What if U click | [What If You Aged Backwards?](https://www.youtube.com/watch?v=SeigWp8dGPo) | 1.180.267 | 150.9 | 50 |
| OminiAM | [What If You Traveled One Billion Years Into the Future?](https://www.youtube.com/watch?v=_lu85gSD39k) | 1.123.913 | 143.4 | 62 |
| Ifsphere | [What If You Could Breathe Underwater?](https://www.youtube.com/watch?v=ggRf0ZYzrr8) | 629.296 | 140.8 | 61 |
| What if U click | [What If Humans Lived for 1,000 Years?](https://www.youtube.com/watch?v=3AodXmVNHSg) | 1.068.375 | 136.6 | 38 |
| IFSIM FILMS | [What If You Earned $1 Every Zeptosecond?](https://www.youtube.com/watch?v=Ify-syCPKSc) | 120.982 | 131.1 | 20 |
| If Catch | [What If You Became Perfect Whenever Your Crush Was Watching? (41 Fight](https://www.youtube.com/watch?v=4_kUQhT7G5Y) | 736.238 | 124.5 | 32 |
| Lookif | [What If You Could See Everyone's Real-Life Rating?](https://www.youtube.com/watch?v=kS222TGe8Nc) | 350.146 | 119.4 | 45 |
| Imagine Otherwise | [What If You Were 100x Smaller?](https://www.youtube.com/watch?v=NnXqy47PhrU) | 21.777 | 108.3 | 67 |
| OTHERWISE | [What If Everything Got 10,000x Cheaper, Except Your Money?](https://www.youtube.com/watch?v=wBWPXD1gJ8c) | 640.839 | 104.9 | 46 |
| One Small If | [I Can Breathe Underwater. The Coast Guard Keeps Saving Me.](https://www.youtube.com/watch?v=Nma7BRz1cp0) | 1.257.042 | 88.4 | 31 |
| IfYou Films | [Zombie Outbreak: What If YOU Were Patient Zero? (Full Story)](https://www.youtube.com/watch?v=6qIJI38aTmE) | 2.845.297 | 88.4 | 35 |
| IFShift | [What If You Got Louder and Couldn't Stop?](https://www.youtube.com/watch?v=ngixhSizdyc) | 50.308 | 79.5 | 62 |
| Minute Zero | [What If You Sped Up and Couldn’t Stop?](https://www.youtube.com/watch?v=gpLC_ELulyg) | 2.577.429 | 78.8 | 69 |
| OminiAM | [What If You Were the Last Human on Earth?](https://www.youtube.com/watch?v=DgftZCQe8sI) | 583.729 | 74.5 | 63 |
| What If Levels | [What If You Could Read Minds… and Heard Your Wife’s First? // What If ](https://www.youtube.com/watch?v=wAA1NSHEwjE) | 34.566 | 74.0 | 55 |
| IFOLOGY | [What IF You Were 10x Faster?](https://www.youtube.com/watch?v=y300HjYnHPw) | 1.155.013 | 70.8 | 65 |
| One Odd Thing | [What If Your Nose Was 10,000x Stronger?](https://www.youtube.com/watch?v=_bENAqQu83U) | 10.142 | 69.5 | 65 |

## Giới hạn của số liệu

- **Thiên lệch sống sót:** chỉ thấy kênh còn sống và hiện ra trong tìm kiếm. Tỉ lệ thắng thật chưa đo được.
- **Tuổi kênh là ước lượng:** lấy từ video cũ nhất khi đã đọc đủ danh sách upload, nếu không thì lấy ngày tạo kênh.
  Kênh cũ đổi chủ đề hoặc xoá video cũ sẽ trông trẻ hơn thực tế.
- **Lượt xem là tích luỹ:** video mới đăng chưa kịp lên. Cột tăng trong tuần chỉ có khi có ≥ 2 snapshot.
- **"Bung = ≥ 10× trung vị của chính kênh"** là ngưỡng tự đặt, không phải chuẩn ngành. Kênh có < 3 video dài thì không tính.
- **Kênh đúng ngách** chấm tự động bằng bộ lọc tiêu đề (`title_regex`): kênh đúng ngách khi ≥ `min_niche_share`
  video dài khớp. Bộ lọc dựa trên chữ, vẫn nên đọc tay 10 tiêu đề gần nhất của kênh top.


File kèm theo: `scorecard.csv`, `competitors.csv`, `bung_videos.csv`, `titles.csv` (toàn bộ tiêu đề để đọc tay, gom chủ đề bung ở ≥ 2 kênh).
