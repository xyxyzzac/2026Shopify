import os, json
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
BASE=r'stores/tz10ag-fj/data/images/backup-2026-11-10/deleted-images'
OUT=r'stores/tz10ag-fj/data/images/rebrand-2026-11-12'
FONT_PATH=r'C:\Windows\Fonts\arialbd.ttf'
fixes = {
 'glowlume-lights__pos1__53522699845720.png': [
    {'word':'Bdzuml','box':(82,554,210,592)},
    {'word':'Bdzumi','box':(314,1046,411,1069)},
    {'word':'Bdzuml','box':(527,651,593,674)},
 ],
 'ninja-fireside360-outdoor-heater-fire-pit-top-cover__pos1__53522681987160.png': [
    {'word':'BDZUML','box':(357,421,443,450)},
 ],
 'ninja-fireside360-outdoor-heater-fire-pit-top-cover__pos7__53522682183768.png': [
    {'word':'BDZUML','box':(266,649,382,683)},
    {'word':'BDZUML','box':(876,649,1002,683)},
 ],
}
def to_hex(c): return '#%02x%02x%02x' % tuple(int(max(0,min(255,v))) for v in c[:3])
def median_color(px):
    a=np.asarray(px)
    if a.size==0: return (0,0,0)
    return tuple(int(x) for x in np.median(a.reshape(-1,3),axis=0))
def pick_bg(im,box):
    W,H=im.size; x0,y0,x1,y1=box; samples=[]
    for xx in range(max(0,x0-10),min(W,x1+10),2):
        for yy in (max(0,y0-12),min(H-1,y1+12)): samples.append(im.getpixel((xx,yy)))
    for yy in range(max(0,y0-10),min(H,y1+10),2):
        for xx in (max(0,x0-12),min(W-1,x1+12)): samples.append(im.getpixel((xx,yy)))
    return median_color(samples)
def inpaint(im,box):
    W,H=im.size; x0,y0,x1,y1=box; h=y1-y0; pad=max(12,int(h*1.8))
    cx0=max(0,x0-pad); cy0=max(0,y0-pad); cx1=min(W,x1+pad); cy1=min(H,y1+pad)
    region=im.crop((cx0,cy0,cx1,cy1)); k=max(11,min(161,int(h*2.4)|1))
    filt=region.filter(ImageFilter.MedianFilter(size=k))
    patch=filt.crop((x0-cx0,y0-cy0,x1-cx0,y1-cy0))
    mask=Image.new('L',patch.size,0); md=ImageDraw.Draw(mask); md.rectangle([1,1,patch.size[0]-2,patch.size[1]-2],fill=255); mask=mask.filter(ImageFilter.GaussianBlur(2))
    im.paste(patch,(x0,y0),mask)
def fit(text,bw,bh):
    best=8
    for size in range(max(8,int(bh*0.5)), max(9,int(bh*1.1))+1):
        f=ImageFont.truetype(FONT_PATH,size); bb=f.getbbox(text); tw=bb[2]-bb[0]; th=bb[3]-bb[1]
        if tw<=bw*0.97 and th<=bh*1.05: best=size
    return ImageFont.truetype(FONT_PATH,best)
recs=json.load(open(os.path.join(OUT,'patch-records.json'),encoding='utf-8'))
byout={r['output']:r for r in recs}
for fname,plist in fixes.items():
    im=Image.open(os.path.join(BASE,fname)).convert('RGB')
    outname=os.path.splitext(fname)[0]+'-glomyx'+os.path.splitext(fname)[1]
    rec=byout[outname]; patches=[]
    for p in plist:
        box=tuple(p['box']); bg=pick_bg(im,box); inpaint(im,box)
        text=(255,255,255) if sum(bg)<384 else (0,0,0)
        font=fit('Glomyx',box[2]-box[0],box[3]-box[1])
        d=ImageDraw.Draw(im); d.text(((box[0]+box[2])/2,(box[1]+box[3])/2),'Glomyx',font=font,fill=text,anchor='mm')
        patches.append({'word':p['word'],'box':list(box),'font_size':font.size,'text_color':to_hex(text),'bg_color':to_hex(bg)})
    im.save(os.path.join(OUT,outname)); rec['patches']=patches
    print('fixed',fname)
json.dump(recs,open(os.path.join(OUT,'patch-records.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=1)
