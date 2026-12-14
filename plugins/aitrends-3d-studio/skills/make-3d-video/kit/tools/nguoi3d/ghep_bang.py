import os; os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ra'))
# Ghép video bảng động tác mẫu có nhãn: đọc k/<id>_NNN.jpeg (node xem_mau.mjs phim) → ra/bang_dong_tac.mp4
# Lưới 6 cột × 4 hàng, mỗi ô 320×272 + dải nhãn; chạy 2 vòng (6,4 giây), 30 khung/giây, 1920×1176.
import json, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
D = json.load(open('k/ds.json', encoding='utf8')); C, R, W, H, NH, F, N = 6, 4, 320, 272, 22, 30, 96
f = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 17); fs = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 13)
OW, OH = C * W, R * (H + NH) + 0
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{OW}x{OH}', '-r', str(F), '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', 'bang_dong_tac.mp4'], stdin=subprocess.PIPE)
for vong in range(2):
    for i in range(N):
        o = Image.new('RGB', (OW, OH), '#efe6d2'); d = ImageDraw.Draw(o)
        for j, x in enumerate(D):
            c, r = j % C, j // C; X, Y = c * W, r * (H + NH)
            o.paste(Image.open(f"k/{x['k']}_{i:03d}.jpeg").resize((W, H)), (X, Y + NH))
            d.rectangle([X, Y, X + W - 1, Y + NH - 1], fill='#26324a'); d.text((X + 6, Y + 2), f"{j + 1}. {x['nhan']}", fill='#ffffff', font=f)
            d.text((X + W - 6 - d.textlength(x['k'], font=fs), Y + 5), x['k'], fill='#9fb0cc', font=fs)
            d.line([X + W - 1, Y, X + W - 1, Y + NH + H], fill='#bfb29a')
        p.stdin.write(o.tobytes())
p.stdin.close(); sys.exit(p.wait())
