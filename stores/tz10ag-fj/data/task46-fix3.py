import os, json
from PIL import Image, ImageDraw, ImageFont
import numpy as np
BASE=r'stores/tz10ag-fj/data/images/backup-2026-11-10/deleted-images'
OUT=r'stores/tz10ag-fj/data/images/rebrand-2026-11-12'
FONT_PATH=r'C:\Windows\Fonts\arialbd.ttf'
fixes = {
 'glowlume-lights__pos1__53522699845720.png': [
    {'word':'Bdzuml','box':(78,545,214,600)},      # package colorful word (flat dark fill)
    {'word':'Bdzumi','box':(314,1046,411,1069)},   # small label keep
    {'word':'Bdzuml','box':(516,660,582,700)},     # phone screen word
 ],
 'ninja-fireside360-outdoor-heater-fire-pit-top-cover__pos1__53522681987160.png': [
    {'word':'BDZUML','box':(338,420,450,480)},
 ],
 'ninja-fireside360-outdoor-heater-fire-pit-top-cover__pos7__53522682183768.png': [
    {'word':'BDZUML','box':(280,640,400,684)},
    {'word':'BDZUML','box':(876,640,996,684)},
 ],
}
def to_hex(c): return '#%02x%02x%02x' % tuple(int(max(0,min(255,v))) for v in c[:3])
def median_color(px):
    a=np.asarray(px)
    if a.size==0: return (0,0,0)
    return tuple(int(x) for x in np.median(a.reshape(-1,3),axis=0))
def border_median(im,box):
    W,H=im.size; x0,y0,x1,y1=box; samples=[]
    for xx in range(max(0,x0-3),min(W,x1+3),2):
        for yy in (max(0,y0-3),min(H-1,y1+3)): samples.append(im.getpixel((xx,yy)))
    for yy in range(max(0,y0-3),min(H,y1+3),2):
        for xx in (max(0,x0-3),min(W-1,x1+3)): samples.append(im.getpixel((xx,yy)))
    return median_color(samples)
def fit(text,bw,bh):
    best=8
    for size in range(max(8,int(bh*0.5)), max(9,int(bh*0.95))+1):
        f=ImageFont.truetype(FONT_PATH,size); bb=f.getbbox(text); tw=bb[2]-bb[0]; th=bb[3]-bb[1]
        if tw<=bw*0.92 and th<=bh*0.9: best=size
    return ImageFont.truetype(FONT_PATH,best)
recs=json.load(open(os.path.join(OUT,'patch-records.json'),encoding='utf-8'))
byout={r['output']:r for r in recs}
for fname,plist in fixes.items():
    im=Image.open(os.path.join(BASE,fname)).convert('RGB')
    outname=os.path.splitext(fname)[0]+'-glomyx'+os.path.splitext(fname)[1]
    rec=byout[outname]; patches=[]
    for p in plist:
        box=tuple(p['box']); bg=border_median(im,box)
        # flat fill with slight vertical gradient? just flat
        d=ImageDraw.Draw(im); d.rectangle(box, fill=bg)
        text=(255,255,255) if sum(bg)<384 else (0,0,0)
        # leave space for word inside box (centered)
        bw=box[2]-box[0]; bh=box[3]-box[1]
        font=fit('Glomyx', int(bw*0.86), int(bh*0.62))
        d.text(((box[0]+box[2])/2,(box[1]+box[3])/2),'Glomyx',font=font,fill=text,anchor='mm')
        patches.append({'word':p['word'],'box':list(box),'font_size':font.size,'text_color':to_hex(text),'bg_color':to_hex(bg)})
    im.save(os.path.join(OUT,outname)); rec['patches']=patches
    print('fixed',fname)
json.dump(recs,open(os.path.join(OUT,'patch-records.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=1)
