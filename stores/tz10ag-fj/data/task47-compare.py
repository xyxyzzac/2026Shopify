import os, json
from PIL import Image, ImageDraw, ImageFont
BASE=r'stores/tz10ag-fj/data/images/backup-2026-11-10/deleted-images'
OUT=r'stores/tz10ag-fj/data/images/rebrand-2026-11-12/samples'
recs=json.load(open(os.path.join(OUT,'sample-records.json'),encoding='utf-8'))
font=ImageFont.truetype(r'C:\Windows\Fonts\arial.ttf',16)
for r in recs:
    b=Image.open(os.path.join(BASE,r['source'])).convert('RGB'); a=Image.open(os.path.join(OUT,os.path.basename(r['output']))).convert('RGB')
    # full side by side 800
    def fit(im,w): return im.resize((w,int(im.height*w/im.width)),Image.LANCZOS)
    bb=fit(b,760); aa=fit(a,760)
    sheet=Image.new('RGB',(760*2+10,max(bb.height,aa.height)+36),'white'); d=ImageDraw.Draw(sheet)
    sheet.paste(bb,(0,30)); sheet.paste(aa,(770,30)); d.text((2,4),os.path.basename(r['source'])+'  BEFORE | AFTER',fill='black',font=font)
    sheet.save(os.path.join(OUT,'compare-full-'+os.path.basename(r['output']).replace('.png','')+'.png'))
    # zoom each patch
    cells=[]
    for p in r['patches']:
        x0,y0,x1,y1=p['box']; pad=max(20,int(max(x1-x0,y1-y0)*0.8))
        bx0=max(0,x0-pad);by0=max(0,y0-pad);bx1=min(b.width,x1+pad);by1=min(b.height,y1+pad)
        cb=b.crop((bx0,by0,bx1,by1)); ca=a.crop((bx0,by0,bx1,by1))
        scale=min(680/cb.width, 360/cb.height, 4.0)
        cb=cb.resize((int(cb.width*scale),int(cb.height*scale)),Image.LANCZOS); ca=ca.resize(cb.size,Image.LANCZOS)
        cells.append((p,cb,ca))
    W=max(c[1].width*2+20 for c in cells)+10; H=sum(max(c[1].height,c[2].height)+34 for c in cells)+10
    zs=Image.new('RGB',(W,H),'white'); zd=ImageDraw.Draw(zs); y=5
    for p,cb,ca in cells:
        zd.text((4,y),p['position']+'  | box '+str(p['box'])+' | fs'+str(p['font_size']),fill='black',font=font); y+=28
        zs.paste(cb,(4,y)); zs.paste(ca,(cb.width+16,y)); y+=max(cb.height,ca.height)+6
    zs.save(os.path.join(OUT,'zoom-'+os.path.basename(r['output']).replace('.png','')+'.png'))
    print('built', r['output'])
