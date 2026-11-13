import os, json
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
BASE = r'stores/tz10ag-fj/data/images/backup-2026-11-10/deleted-images'
OUT = r'stores/tz10ag-fj/data/images/rebrand-2026-11-12'
FONT_PATH = r'C:\Windows\Fonts\arialbd.ttf'
raw = open(os.path.join(OUT,'ocr-boxes-all.json'), encoding='utf-8-sig').read()
recs = json.loads(raw)
pat = ('bdz','dzum','bdsu')
manual = {
 'console__pos1__53522595315800.png': [
    {'word':'BDZUML','box':(897,521,1118,572)},
    {'word':'BDZUML','box':(528,661,673,678)},
 ],
 'glowlume-lights__pos1__53522699845720.png': [
    {'word':'Bdzuml','box':(516,652,580,682)},  # phone app colored logo (OCR missed)
 ],
}
# remove OCR candidates that overlap manual boxes heavily
def overlaps(a,b):
    ax0,ay0,ax1,ay1=a; bx0,by0,bx1,by1=b
    ix=max(0,min(ax1,bx1)-max(ax0,bx0)); iy=max(0,min(ay1,by1)-max(ay0,by0))
    return ix*iy
def to_hex(c): return '#%02x%02x%02x' % tuple(int(max(0,min(255,v))) for v in c[:3])
def median_color(px):
    a = np.asarray(px)
    if a.size==0: return (255,255,255)
    return tuple(int(x) for x in np.median(a.reshape(-1,3), axis=0))
def pick_text_and_bg(im, box):
    W,H = im.size; x0,y0,x1,y1 = box
    pad = max(5, int((y1-y0)*0.35))
    samples=[]
    for xx in range(max(0,x0-6), min(W,x1+6), 2):
        for yy in (max(0,y0-pad), min(H-1,y1+pad)):
            samples.append(im.getpixel((xx,yy)))
    for yy in range(max(0,y0-6), min(H,y1+6), 2):
        for xx in (max(0,x0-pad), min(W-1,x1+pad)):
            samples.append(im.getpixel((xx,yy)))
    bg = median_color(samples)
    arr = np.asarray(im.crop((x0,y0,x1,y1))).astype(np.int16).reshape(-1,3)
    dist = np.linalg.norm(arr - np.array(bg), axis=1)
    thr = max(35.0, float(np.percentile(dist, 75)) * 0.6)
    text_pixels = arr[dist > thr]
    if len(text_pixels)==0:
        text=(255,255,255) if sum(bg)<384 else (0,0,0)
    else:
        text=tuple(int(v) for v in np.mean(text_pixels, axis=0))
    return bg,text
def inpaint_median(im, box):
    W,H=im.size; x0,y0,x1,y1=box
    h=y1-y0
    pad=max(8,int(h*1.0))
    cx0=max(0,x0-pad); cy0=max(0,y0-pad); cx1=min(W,x1+pad); cy1=min(H,y1+pad)
    region=im.crop((cx0,cy0,cx1,cy1))
    k=max(9,min(121,int(h*1.6)|1))
    filt=region.filter(ImageFilter.MedianFilter(size=k))
    patch=filt.crop((x0-cx0,y0-cy0,x1-cx0,y1-cy0))
    mask=Image.new('L',patch.size,0); md=ImageDraw.Draw(mask)
    md.rectangle([2,2,patch.size[0]-3,patch.size[1]-3], fill=255)
    mask=mask.filter(ImageFilter.GaussianBlur(2))
    im.paste(patch,(x0,y0),mask)
def fit_font(text,bw,bh):
    best=8
    for size in range(max(8,int(bh*0.55)), max(9,int(bh*1.8))+1):
        f=ImageFont.truetype(FONT_PATH,size); bb=f.getbbox(text)
        tw=bb[2]-bb[0]; th=bb[3]-bb[1]
        if tw<=bw*1.02 and th<=bh*1.25: best=size
    return ImageFont.truetype(FONT_PATH,best)
def draw_glomyx(im, box, bg, text):
    x0,y0,x1,y1=box; bw=x1-x0; bh=y1-y0
    font=fit_font('Glomyx',bw,bh)
    if abs(sum(text)-sum(bg))<120:
        text=(255,255,255) if sum(bg)<384 else (0,0,0)
    d=ImageDraw.Draw(im)
    d.text(((x0+x1)/2,(y0+y1)/2),'Glomyx',font=font,fill=tuple(text),anchor='mm')
    return font.size
records=[]
for rec in recs:
    fname=rec['file']; im=Image.open(os.path.join(BASE,fname)).convert('RGB'); W,H=im.size
    boxes=[]
    if fname in manual:
        boxes=[dict(m) for m in manual[fname]]
    else:
        for w in rec.get('words') or []:
            t=(w.get('t') or '')
            if any(p in t.lower() for p in pat):
                x=w['x']/2.0; y=w['y']/2.0; ww=w['w']/2.0; hh=w['h']/2.0
                boxes.append({'word':t,'box':(int(x),int(y),int(x+ww),int(y+hh))})
    # dedupe/eat boxes fully overlapped by manual
    patches=[]
    for c in boxes:
        box=c['box']
        bg,text=pick_text_and_bg(im,box)
        inpaint_median(im,box)
        size=draw_glomyx(im,box,bg,text)
        patches.append({'word':c['word'],'box':list(box),'font_size':size,'text_color':to_hex(text),'bg_color':to_hex(bg)})
    outname=os.path.splitext(fname)[0]+'-glomyx'+os.path.splitext(fname)[1]
    outp=os.path.join(OUT,outname)
    if outname.lower().endswith(('.jpg','.jpeg')): im.save(outp,quality=95,subsampling=0)
    else: im.save(outp)
    records.append({'source':fname,'output':outname,'size':[W,H],'patches':patches})
    print('patched',fname,'->',outname,'patches',len(patches))
json.dump(records,open(os.path.join(OUT,'patch-records.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=1)
print('records',len(records))
