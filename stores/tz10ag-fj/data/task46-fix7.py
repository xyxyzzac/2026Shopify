import os, json
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
BASE=r'stores/tz10ag-fj/data/images/backup-2026-11-10/deleted-images'
OUT=r'stores/tz10ag-fj/data/images/rebrand-2026-11-12'
FONT_PATH=r'C:\Windows\Fonts\arialbd.ttf'
def to_hex(c): return '#%02x%02x%02x' % tuple(int(max(0,min(255,v))) for v in c[:3])
def median_color(px):
    a=np.asarray(px); return tuple(int(x) for x in np.median(a.reshape(-1,3),axis=0)) if a.size else (0,0,0)
def border_bg(im,box):
    W,H=im.size; x0,y0,x1,y1=box; samples=[]
    for xx in range(max(0,x0-6),min(W,x1+6),2):
        samples.append(im.getpixel((xx,max(0,y0-4)))); samples.append(im.getpixel((xx,min(H-1,y1+4))))
    for yy in range(max(0,y0-6),min(H,y1+6),2):
        samples.append(im.getpixel((min(W-1,x1+4),yy))); samples.append(im.getpixel((max(0,x0-4),yy)))
    return median_color(samples)
def fit(text,bw,bh):
    best=8
    for size in range(max(8,int(bh*0.55)), max(9,int(bh*1.05))+1):
        f=ImageFont.truetype(FONT_PATH,size); bb=f.getbbox(text); tw=bb[2]-bb[0]; th=bb[3]-bb[1]
        if tw<=bw*0.98 and th<=bh*0.95: best=size
    return ImageFont.truetype(FONT_PATH,best)
def median_fill(im,box):
    W,H=im.size; x0,y0,x1,y1=box; h=y1-y0; pad=max(10,int(h*1.5))
    cx0=max(0,x0-pad);cy0=max(0,y0-pad);cx1=min(W,x1+pad);cy1=min(H,y1+pad)
    region=im.crop((cx0,cy0,cx1,cy1)); k=max(9,min(121,int(h*2.2)|1))
    patch=region.filter(ImageFilter.MedianFilter(size=k)).crop((x0-cx0,y0-cy0,x1-cx0,y1-cy0))
    mask=Image.new('L',patch.size,0); md=ImageDraw.Draw(mask); md.rectangle([1,1,patch.size[0]-2,patch.size[1]-2],fill=255); mask=mask.filter(ImageFilter.GaussianBlur(1))
    im.paste(patch,(x0,y0),mask)
    bg=border_bg(im,box); font=fit('Glomyx',box[2]-box[0],box[3]-box[1])
    col=(255,255,255) if sum(bg)<384 else (0,0,0)
    d=ImageDraw.Draw(im); d.text(((box[0]+box[2])/2,(box[1]+box[3])/2),'Glomyx',font=font,fill=col,anchor='mm')
    return bg,font.size,col
recs=json.load(open(os.path.join(OUT,'patch-records.json'),encoding='utf-8'))
byout={r['output']:r for r in recs}
fname='glowlume-lights__pos1__53522699845720.png'
im=Image.open(os.path.join(BASE,fname)).convert('RGB')
outname=os.path.splitext(fname)[0]+'-glomyx'+os.path.splitext(fname)[1]
rec=byout[outname]
# reapply all three patches with adjusted package box
plist=[('Bdzuml',(74,548,214,592)),('Bdzumi',(314,1046,411,1069)),('Bdzuml',(518,664,579,691))]
patches=[]
for word,box in plist:
    bg,fs,col=median_fill(im,box)
    patches.append({'word':word,'box':list(box),'font_size':fs,'text_color':to_hex(col),'bg_color':to_hex(bg)})
im.save(os.path.join(OUT,outname)); rec['patches']=patches
json.dump(recs,open(os.path.join(OUT,'patch-records.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=1)
print('adjusted',fname)
