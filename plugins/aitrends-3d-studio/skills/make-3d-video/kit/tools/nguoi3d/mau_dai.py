import os; os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ra'))
import json;from PIL import Image,ImageDraw,ImageFont
D=json.load(open('k/ds.json',encoding='utf8'));f=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',22);n=6
for c in range(0,len(D),n):
    L=D[c:c+n];o=Image.new('RGB',(8*300,len(L)*255))
    for r,x in enumerate(L):
        for i in range(8):o.paste(Image.open(f"k/{x['k']}_{i}.jpeg").resize((300,255)),(i*300,r*255))
        ImageDraw.Draw(o).text((8,r*255+4),f"{x['nhan']} ({x['k']}) {x['dur']:.1f}s",fill='#203050',font=f)
    o.save(f'dai_{c//n+1}.jpg',quality=88)
