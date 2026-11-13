import os, json
from PIL import Image, ImageDraw, ImageFont
BASE=r'stores/tz10ag-fj/data/images/backup-2026-11-10/deleted-images'
OUT=r'stores/tz10ag-fj/data/images/rebrand-2026-11-12'
recs=json.load(open(os.path.join(OUT,'patch-records.json'),encoding='utf-8'))
font=ImageFont.truetype(r'C:\Windows\Fonts\arial.ttf',14)
# contactsheet rebuild
cell=760
font16=ImageFont.truetype(r'C:\Windows\Fonts\arial.ttf',16)
rows=[]; maxh=0
for r in recs:
    b=Image.open(os.path.join(BASE,r['source'])).convert('RGB'); a=Image.open(os.path.join(OUT,r['output'])).convert('RGB')
    def fit(im):
        w=cell; h=int(im.height*cell/im.width); return im.resize((w,h),Image.LANCZOS)
    b2=fit(b); a2=fit(a); maxh=max(maxh,b2.height); rows.append((r['source'],b2,a2))
rowh=maxh+34
sheet=Image.new('RGB',(cell*2+10,rowh*len(rows)),'white'); d=ImageDraw.Draw(sheet)
for i,(name,b,a) in enumerate(rows):
    y=i*rowh+32; sheet.paste(b,(0,y)); sheet.paste(a,(cell+10,y)); d.text((2,i*rowh+6),f"{i+1}. {name} | BEFORE | AFTER",fill='black',font=font16)
sheet.save(os.path.join(OUT,'contactsheet.png'))
H=sheet.height//2
sheet.crop((0,0,sheet.width,H)).save(os.path.join(OUT,'contactsheet-part1.png'))
sheet.crop((0,H,sheet.width,sheet.height)).save(os.path.join(OUT,'contactsheet-part2.png'))
print('contactsheet',sheet.size)
# after grid 4 cols
thumb=380; cols=4; rowsn=(len(recs)+cols-1)//cols
grid=Image.new('RGB',(cols*thumb,rowsn*(thumb+26)),'white'); gd=ImageDraw.Draw(grid)
for i,r in enumerate(recs):
    a=Image.open(os.path.join(OUT,r['output'])).convert('RGB'); a=a.resize((thumb,int(a.height*thumb/a.width)),Image.LANCZOS)
    x=(i%cols)*thumb; y=(i//cols)*(thumb+26)
    grid.paste(a,(x,y+22)); gd.text((x+2,y+3),f"{i+1}. {r['output'][:52]}",fill='black',font=font)
grid.save(os.path.join(OUT,'after-grid.png'))
print('after grid',grid.size)
