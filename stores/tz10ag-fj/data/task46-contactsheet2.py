import os, json
from PIL import Image, ImageDraw, ImageFont
BASE=r'stores/tz10ag-fj/data/images/backup-2026-11-10/deleted-images'
OUT=r'stores/tz10ag-fj/data/images/rebrand-2026-11-12'
recs=json.load(open(os.path.join(OUT,'patch-records.json'),encoding='utf-8'))
font=ImageFont.truetype(r'C:\Windows\Fonts\arial.ttf',16)
cell=760
rows=[]
for r in recs:
    b=Image.open(os.path.join(BASE,r['source'])).convert('RGB')
    a=Image.open(os.path.join(OUT,r['output'])).convert('RGB')
    def fit(im):
        w=cell; h=int(im.height*cell/im.width); return im.resize((w,h),Image.LANCZOS)
    rows.append((r['source'],fit(b),fit(a)))
maxh=max(b.height for _,b,a in rows)
rowh=maxh+34
sheet=Image.new('RGB',(cell*2+10, rowh*len(rows)),'white'); d=ImageDraw.Draw(sheet)
for i,(name,b,a) in enumerate(rows):
    y=i*rowh+32
    sheet.paste(b,(0,y)); sheet.paste(a,(cell+10,y))
    d.text((2,i*rowh+6), f"{i+1}. {name}  | BEFORE | AFTER", fill='black', font=font)
sheet.save(os.path.join(OUT,'contactsheet.png'))
# halves
H=sheet.height//2
sheet.crop((0,0,sheet.width,H)).save(os.path.join(OUT,'contactsheet-part1.png'))
sheet.crop((0,H,sheet.width,sheet.height)).save(os.path.join(OUT,'contactsheet-part2.png'))
print('contactsheet',sheet.size)
