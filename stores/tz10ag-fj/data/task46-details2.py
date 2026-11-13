import os, json
from PIL import Image, ImageDraw, ImageFont
BASE = r'stores/tz10ag-fj/data/images/backup-2026-11-10/deleted-images'
OUT = r'stores/tz10ag-fj/data/images/rebrand-2026-11-12'
recs = json.load(open(os.path.join(OUT,'patch-records.json'), encoding='utf-8'))
font = ImageFont.truetype(r'C:\Windows\Fonts\arial.ttf', 13)
cells=[]
for r in recs:
    before=Image.open(os.path.join(BASE,r['source'])).convert('RGB')
    after=Image.open(os.path.join(OUT,r['output'])).convert('RGB')
    for p in r['patches']:
        x0,y0,x1,y1=p['box']; pad=max(14,int(max(x1-x0,y1-y0)*0.8))
        bx0=max(0,x0-pad);by0=max(0,y0-pad);bx1=min(before.width,x1+pad);by1=min(before.height,y1+pad)
        cb=before.crop((bx0,by0,bx1,by1)); ca=after.crop((bx0,by0,bx1,by1))
        scale=min(300/max(1,cb.width),140/max(1,cb.height),3.0)
        cb=cb.resize((max(1,int(cb.width*scale)),max(1,int(cb.height*scale))),Image.LANCZOS); ca=ca.resize(cb.size,Image.LANCZOS)
        cells.append((r['source'],p,cb,ca))
print('cells',len(cells))
cell_w,cell_h=660,180; cols=2; rows=(len(cells)+cols-1)//cols
sheet=Image.new('RGB',(cols*cell_w,rows*cell_h),'white'); d=ImageDraw.Draw(sheet)
for idx,(src,p,cb,ca) in enumerate(cells):
    rr=idx//cols; cc=idx%cols; ox=cc*cell_w+5; oy=rr*cell_h+32
    sheet.paste(cb,(ox,oy)); sheet.paste(ca,(ox+cb.width+10,oy))
    d.rectangle([ox,oy,ox+cb.width,oy+cb.height],outline='gray'); d.rectangle([ox+cb.width+10,oy,ox+cb.width+10+ca.width,oy+ca.height],outline='gray')
    d.text((cc*cell_w+5,rr*cell_h+8),f"{idx+1}. {os.path.basename(src)[:40]} | {p['word']} | {p['box']} | fs{p['font_size']}",fill='black',font=font)
sheet.save(os.path.join(OUT,'patch-details.png'))
h=sheet.height//2
sheet.crop((0,0,sheet.width,h)).save(os.path.join(OUT,'patch-details-part1.png'))
sheet.crop((0,h,sheet.width,sheet.height)).save(os.path.join(OUT,'patch-details-part2.png'))
print('saved',sheet.size)
