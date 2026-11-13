import os, json
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
BASE=r'stores/tz10ag-fj/data/images/backup-2026-11-10/deleted-images'
OUT=r'stores/tz10ag-fj/data/images/rebrand-2026-11-12'
FONT_PATH=r'C:\Windows\Fonts\arialbd.ttf'
def to_hex(c): return '#%02x%02x%02x' % tuple(int(max(0,min(255,v))) for v in c[:3])
def median_color(px):
    a=np.asarray(px)
    return tuple(int(x) for x in np.median(a.reshape(-1,3),axis=0)) if a.size else (0,0,0)
def interior_color(im,box):
    W,H=im.size; x0,y0,x1,y1=box; samples=[]
    for xx in range(x0,x1,3):
        for yy in range(y0,y1,3): samples.append(im.getpixel((xx,yy)))
    # take darkest/median of pixels? For black label median may include letters white; use 25th percentile
    arr=np.array(samples).reshape(-1,3)
    lum=arr.mean(axis=1)
    idx=np.argsort(lum)[:max(1,int(len(lum)*0.5))]
    return tuple(int(v) for v in np.median(arr[idx],axis=0))
def fit(text,bw,bh):
    best=8
    for size in range(max(8,int(bh*0.5)), max(9,int(bh*1.1))+1):
        f=ImageFont.truetype(FONT_PATH,size); bb=f.getbbox(text); tw=bb[2]-bb[0]; th=bb[3]-bb[1]
        if tw<=bw*0.95 and th<=bh*0.95: best=size
    return ImageFont.truetype(FONT_PATH,best)
def flat(im,box,text='Glomyx',textcolor=None):
    bg=interior_color(im,box)
    d=ImageDraw.Draw(im); d.rectangle(box,fill=bg)
    font=fit(text,int((box[2]-box[0])*0.95),int((box[3]-box[1])*0.95))
    col=textcolor if textcolor else ((255,255,255) if sum(bg)<384 else (0,0,0))
    d.text(((box[0]+box[2])/2,(box[1]+box[3])/2),text,font=font,fill=col,anchor='mm')
    return bg,font.size,col
def median_inpaint(im,box):
    W,H=im.size; x0,y0,x1,y1=box; h=y1-y0; pad=max(14,int(h*2.0))
    cx0=max(0,x0-pad); cy0=max(0,y0-pad); cx1=min(W,x1+pad); cy1=min(H,y1+pad)
    region=im.crop((cx0,cy0,cx1,cy1)); k=max(13,min(161,int(h*2.8)|1))
    filt=region.filter(ImageFilter.MedianFilter(size=k))
    patch=filt.crop((x0-cx0,y0-cy0,x1-cx0,y1-cy0))
    mask=Image.new('L',patch.size,0); md=ImageDraw.Draw(mask); md.rectangle([1,1,patch.size[0]-2,patch.size[1]-2],fill=255); mask=mask.filter(ImageFilter.GaussianBlur(2))
    im.paste(patch,(x0,y0),mask)
def median_then_text(im,box):
    bg=interior_color(im,box); median_inpaint(im,box)
    font=fit('Glomyx',int((box[2]-box[0])*0.95),int((box[3]-box[1])*0.85))
    col=(255,255,255) if sum(bg)<384 else (0,0,0)
    d=ImageDraw.Draw(im); d.text(((box[0]+box[2])/2,(box[1]+box[3])/2),'Glomyx',font=font,fill=col,anchor='mm')
    return bg,font.size,col
recs=json.load(open(os.path.join(OUT,'patch-records.json'),encoding='utf-8'))
byout={r['output']:r for r in recs}
# === ninja: flat fill inside uniform black label ===
apply = {
 'ninja-fireside360-outdoor-heater-fire-pit-top-cover__pos1__53522681987160.png': [('BDZUML',(337,412,472,486))],
 'ninja-fireside360-outdoor-heater-fire-pit-top-cover__pos7__53522682183768.png': [('BDZUML',(272,636,392,692)),('BDZUML',(878,636,998,692))],
 'glowlume-lights__pos1__53522699845720.png': [('Bdzuml',(72,548,222,600)),('Bdzumi',(314,1046,411,1069)),('Bdzuml',(520,646,600,680))],
}
for fname,items in apply.items():
    im=Image.open(os.path.join(BASE,fname)).convert('RGB')
    outname=os.path.splitext(fname)[0]+'-glomyx'+os.path.splitext(fname)[1]
    rec=byout[outname]; patches=[]
    for word,box in items:
        if fname.startswith('ninja'):
            bg,fs,col=flat(im,box)
        else:
            bg,fs,col=median_then_text(im,box)
        patches.append({'word':word,'box':list(box),'font_size':fs,'text_color':to_hex(col),'bg_color':to_hex(bg)})
    im.save(os.path.join(OUT,outname)); rec['patches']=patches; print('fixed',fname)
json.dump(recs,open(os.path.join(OUT,'patch-records.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=1)
