import os, json
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
BASE=r'stores/tz10ag-fj/data/images/backup-2026-11-10/deleted-images'
OUT=r'stores/tz10ag-fj/data/images/rebrand-2026-11-12/samples'
FONT=r'C:\Windows\Fonts\arialbd.ttf'
def blur_fill(im,box,radius=None):
    W,H=im.size; x0,y0,x1,y1=box; h=max(6,y1-y0); pad=max(16,int(h*1.5)); radius=radius or max(8,int(h*0.55))
    cx0=max(0,x0-pad);cy0=max(0,y0-pad);cx1=min(W,x1+pad);cy1=min(H,y1+pad)
    region=im.crop((cx0,cy0,cx1,cy1)).filter(ImageFilter.GaussianBlur(radius))
    patch=region.crop((x0-cx0,y0-cy0,x1-cx0,y1-cy0))
    mask=Image.new('L',patch.size,0); md=ImageDraw.Draw(mask); md.rectangle([1,1,patch.size[0]-2,patch.size[1]-2],fill=255); mask=mask.filter(ImageFilter.GaussianBlur(3))
    im.paste(patch,(x0,y0),mask)
def flat_fill(im,box,color=None):
    W,H=im.size; x0,y0,x1,y1=box
    if color is None:
        arr=np.asarray(im.crop(box)).astype(np.int16).reshape(-1,3)
        lum=arr.mean(axis=1); idx=np.argsort(lum)[:max(1,int(len(lum)*0.4))]
        color=tuple(int(v) for v in np.median(arr[idx],axis=0))
    ImageDraw.Draw(im).rectangle(box,fill=color); return color
def fit_font(text,bw,bh):
    best=8
    for size in range(max(8,int(bh*0.35)), max(9,int(bh*1.2))+1):
        f=ImageFont.truetype(FONT,size); bb=f.getbbox(text); tw=bb[2]-bb[0]; th=bb[3]-bb[1]
        if tw<=bw*0.97 and th<=bh*0.98: best=size
    return ImageFont.truetype(FONT,best)
def draw_solid(im,box,text,color,fontsize=None):
    x0,y0,x1,y1=box; fs=fontsize or fit_font(text,x1-x0,y1-y0).size
    ImageDraw.Draw(im).text(((x0+x1)/2,(y0+y1)/2),text,font=ImageFont.truetype(FONT,fs),fill=color,anchor='mm'); return fs
def draw_gradient(im,box,text,colors,glow=False):
    x0,y0,x1,y1=box; f=fit_font(text,(x1-x0)*0.98,(y1-y0)*0.95); W,H=im.size
    layer=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(layer)
    d.text(((x0+x1)/2,(y0+y1)/2),text,font=f,fill=(255,255,255,255),anchor='mm',stroke_width=2,stroke_fill=(255,255,255,255))
    mask=layer.split()[3]; bbox=mask.getbbox()
    if not bbox: return f.size
    gw=bbox[2]-bbox[0]; gh=bbox[3]-bbox[1]
    grad=Image.new('RGB',(gw,gh)); gd=ImageDraw.Draw(grad); n=len(colors)-1
    for i in range(gw):
        t=i/(gw-1) if gw>1 else 0; idx=min(int(t*n),n-1); frac=t*n-idx
        c0=colors[idx]; c1=colors[idx+1]
        col=tuple(int(c0[j]*(1-frac)+c1[j]*frac) for j in range(3)); gd.line([(i,0),(i,gh)],fill=col)
    full=Image.new('RGB',(W,H),(0,0,0)); full.paste(grad,(bbox[0],bbox[1]))
    if glow:
        gm=mask.filter(ImageFilter.GaussianBlur(6)).point(lambda v:int(v*0.55))
        gl=Image.new('RGBA',(W,H),(0,0,0,0)); gl.paste(full,(0,0)); im.paste(gl,(0,0),gm)
    im.paste(full,(0,0),mask); return f.size
recs=[]
# 1 glowlume pos1
f='glowlume-lights__pos1__53522699845720.png'; im=Image.open(os.path.join(BASE,f)).convert('RGB'); patches=[]
box=(95,140,480,245); blur_fill(im,box,28); fs=draw_gradient(im,box,'Glomyx',[(255,60,110),(255,140,0),(255,225,0),(60,210,120),(0,180,255),(120,70,255)],glow=True); patches.append(('霓虹彩色大字（左上，最大最显眼）',box,fs))
box=(90,548,235,595); flat_fill(im,box); fs=draw_solid(im,box,'Glomyx',(255,255,255)); patches.append(('包装盒印刷字',box,fs))
box=(518,662,592,694); blur_fill(im,box,18); fs=draw_gradient(im,box,'Glomyx',[(255,90,120),(255,200,0),(80,220,120),(60,160,255)],glow=True); patches.append(('手机 App 内彩色字',box,fs))
box=(300,1062,415,1098); flat_fill(im,box); fs=draw_solid(im,box,'Glomyx',(255,255,255)); patches.append(('黑色控制器小标签',box,fs))
out=os.path.join(OUT,'sample-glowlume-pos1.png'); im.save(out); recs.append((f,out,patches))
# 2 jdm
f='jdm-advent-calendar__pos1__53522603114584.png'; im=Image.open(os.path.join(BASE,f)).convert('RGB')
box=(515,205,900,310); flat_fill(im,box,(12,12,14)); fs=draw_solid(im,box,'Glomyx',(255,255,255)); patches=[('包装盒印刷大 BDZUML',box,fs)]
out=os.path.join(OUT,'sample-jdm.png'); im.save(out); recs.append((f,out,patches))
# 3 brightmas pos4 phone
f='brightmas-smart-balcony-lights__pos4__53522715246680.png'; im=Image.open(os.path.join(BASE,f)).convert('RGB')
box=(815,310,895,350); blur_fill(im,box,16); fs=draw_solid(im,box,'Glomyx',(240,238,225)); patches=[('App UI 内衬线字（深绿渐变背景）',box,fs)]
out=os.path.join(OUT,'sample-brightmas-pos4.png'); im.save(out); recs.append((f,out,patches))
json.dump([{'source':a,'output':b,'patches':[{'position':p,'box':list(box),'font_size':fs} for p,box,fs in pats]} for a,b,pats in recs], open(os.path.join(OUT,'sample-records.json'),'w',encoding='utf-8'), ensure_ascii=False, indent=1)
print('saved')
