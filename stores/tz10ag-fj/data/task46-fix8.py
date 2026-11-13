import os, json
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
BASE=r'stores/tz10ag-fj/data/images/backup-2026-11-10/deleted-images'
OUT=r'stores/tz10ag-fj/data/images/rebrand-2026-11-12'
FONT_PATH=r'C:\Windows\Fonts\arialbd.ttf'
f='glowlume-lights__pos1__53522699845720.png'
outname=os.path.splitext(f)[0]+'-glomyx'+os.path.splitext(f)[1]
im=Image.open(os.path.join(BASE,f)).convert('RGB')
# reapply package + phone (existing good) and new small label
def to_hex(c): return '#%02x%02x%02x' % tuple(int(max(0,min(255,v))) for v in c[:3])
def fit(text,bw,bh):
    best=8
    for size in range(max(8,int(bh*0.5)), max(9,int(bh*1.05))+1):
        ft=ImageFont.truetype(FONT_PATH,size); bb=ft.getbbox(text); tw=bb[2]-bb[0]; th=bb[3]-bb[1]
        if tw<=bw*0.95 and th<=bh*0.95: best=size
    return ImageFont.truetype(FONT_PATH,best)
def median_fill(im,box):
    W,H=im.size; x0,y0,x1,y1=box; h=y1-y0; pad=max(10,int(h*1.5))
    cx0=max(0,x0-pad);cy0=max(0,y0-pad);cx1=min(W,x1+pad);cy1=min(H,y1+pad)
    region=im.crop((cx0,cy0,cx1,cy1)); k=max(9,min(121,int(h*2.2)|1))
    patch=region.filter(ImageFilter.MedianFilter(size=k)).crop((x0-cx0,y0-cy0,x1-cx0,y1-cy0))
    mask=Image.new('L',patch.size,0); md=ImageDraw.Draw(mask); md.rectangle([1,1,patch.size[0]-2,patch.size[1]-2],fill=255); mask=mask.filter(ImageFilter.GaussianBlur(1))
    im.paste(patch,(x0,y0),mask)
    return fit('Glomyx',x1-x0,y1-y0)
def flat_fill(im,box):
    # sample interior dark color
    samples=[]
    x0,y0,x1,y1=box
    for xx in range(x0,x1,3):
        for yy in range(y0,y1,3): samples.append(im.getpixel((xx,yy)))
    arr=np.array(samples).reshape(-1,3); lum=arr.mean(axis=1); idx=np.argsort(lum)[:max(1,int(len(lum)*0.5))]
    bg=tuple(int(v) for v in np.median(arr[idx],axis=0))
    ImageDraw.Draw(im).rectangle(box,fill=bg)
    return fit('Glomyx',x1-x0,y1-y0), bg
recs=json.load(open(os.path.join(OUT,'patch-records.json'),encoding='utf-8'))
byout={r['output']:r for r in recs}; rec=byout[outname]
patches=[]
# package
b1=(74,548,214,592); f1=median_fill(im,b1); patches.append({'word':'Bdzuml','box':list(b1),'font_size':f1.size,'text_color':'#ffffff','bg_color':'#1a1a1a'})
# phone
b2=(518,664,579,691); f2=median_fill(im,b2); patches.append({'word':'Bdzuml','box':list(b2),'font_size':f2.size,'text_color':'#ffffff','bg_color':'#0a0a0a'})
# small label: flat dark fill + Glomyx
b3=(346,1066,442,1094); d=flat_fill(im,b3)
ImageDraw.Draw(im).text(((b3[0]+b3[2])/2,(b3[1]+b3[3])/2),'Glomyx',font=d[0],fill=(255,255,255),anchor='mm')
patches.append({'word':'Bdzumi','box':list(b3),'font_size':d[0].size,'text_color':'#ffffff','bg_color':'#%02x%02x%02x'%d[1]})
im.save(os.path.join(OUT,outname)); rec['patches']=patches
json.dump(recs,open(os.path.join(OUT,'patch-records.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=1)
print('fixed small label')
