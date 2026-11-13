import os, json
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
BASE=r'stores/tz10ag-fj/data/images/backup-2026-11-10/deleted-images'
OUT=r'stores/tz10ag-fj/data/images/rebrand-2026-11-12/samples'
os.makedirs(OUT,exist_ok=True)
FONT=r'C:\Windows\Fonts\arialbd.ttf'
def inpaint(im,box,pad_factor=1.6,k_factor=2.4):
    W,H=im.size; x0,y0,x1,y1=box; h=max(6,y1-y0); pad=max(12,int(h*pad_factor))
    cx0=max(0,x0-pad);cy0=max(0,y0-pad);cx1=min(W,x1+pad);cy1=min(H,y1+pad)
    region=im.crop((cx0,cy0,cx1,cy1)); k=max(11,min(181,int(h*k_factor)|1))
    patch=region.filter(ImageFilter.MedianFilter(size=k)).crop((x0-cx0,y0-cy0,x1-cx0,y1-cy0))
    mask=Image.new('L',patch.size,0); md=ImageDraw.Draw(mask); md.rectangle([1,1,patch.size[0]-2,patch.size[1]-2],fill=255); mask=mask.filter(ImageFilter.GaussianBlur(2))
    im.paste(patch,(x0,y0),mask)
def fit_font(text,bw,bh):
    best=8
    for size in range(max(8,int(bh*0.35)), max(9,int(bh*1.2))+1):
        f=ImageFont.truetype(FONT,size); bb=f.getbbox(text); tw=bb[2]-bb[0]; th=bb[3]-bb[1]
        if tw<=bw*0.97 and th<=bh*0.98: best=size
    return ImageFont.truetype(FONT,best)
def draw_solid(im,box,text,color,fontsize=None):
    x0,y0,x1,y1=box
    fs=fontsize or fit_font(text,x1-x0,y1-y0).size
    f=ImageFont.truetype(FONT,fs)
    ImageDraw.Draw(im).text(((x0+x1)/2,(y0+y1)/2),text,font=f,fill=color,anchor='mm')
    return fs
def draw_gradient(im,box,text,colors,glow=False):
    x0,y0,x1,y1=box
    f=fit_font(text,(x1-x0)*0.98,(y1-y0)*0.95)
    W,H=im.size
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
        glowmask=mask.filter(ImageFilter.GaussianBlur(7)).point(lambda v:int(v*0.6))
        glow_layer=Image.new('RGBA',(W,H),(0,0,0,0)); glow_layer.paste(full,(0,0))
        im.paste(glow_layer,(0,0),glowmask)
    im.paste(full,(0,0),mask)
    return f.size
recs=[]
# 1 glowlume pos1
f='glowlume-lights__pos1__53522699845720.png'; im=Image.open(os.path.join(BASE,f)).convert('RGB'); patches=[]
box=(95,140,480,245); inpaint(im,box,1.4,2.0)
fs=draw_gradient(im,box,'Glomyx',[(255,60,110),(255,140,0),(255,225,0),(60,210,120),(0,180,255),(120,70,255)],glow=True); patches.append(('neon word (colorful neon, top-left)',box,fs))
box=(90,548,235,595); inpaint(im,box,1.2,3.0); fs=draw_solid(im,box,'Glomyx',(255,255,255)); patches.append(('package box printed word',box,fs))
box=(518,662,592,694); inpaint(im,box,1.5,3.0); fs=draw_gradient(im,box,'Glomyx',[(255,90,120),(255,200,0),(80,220,120),(60,160,255)],glow=True); patches.append(('phone app colored word',box,fs))
box=(300,1062,415,1098); inpaint(im,box,1.2,3.0); fs=draw_solid(im,box,'Glomyx',(255,255,255)); patches.append(('device label',box,fs))
out=os.path.join(OUT,'sample-glowlume-pos1.png'); im.save(out); recs.append((f,out,patches))
# 2 jdm
f='jdm-advent-calendar__pos1__53522603114584.png'; im=Image.open(os.path.join(BASE,f)).convert('RGB')
box=(515,205,900,310); inpaint(im,box,1.2,2.6); fs=draw_solid(im,box,'Glomyx',(255,255,255)); patches=[('box printed large word',box,fs)]
out=os.path.join(OUT,'sample-jdm.png'); im.save(out); recs.append((f,out,patches))
# 3 brightmas pos4 phone
f='brightmas-smart-balcony-lights__pos4__53522715246680.png'; im=Image.open(os.path.join(BASE,f)).convert('RGB')
box=(815,310,895,350); inpaint(im,box,1.6,3.0); fs=draw_solid(im,box,'Glomyx',(240,238,225)); patches=[('app UI serif word over gradient',box,fs)]
out=os.path.join(OUT,'sample-brightmas-pos4.png'); im.save(out); recs.append((f,out,patches))
json.dump([{'source':a,'output':b,'patches':[{'position':p,'box':list(box),'font_size':fs} for p,box,fs in pats]} for a,b,pats in recs], open(os.path.join(OUT,'sample-records.json'),'w',encoding='utf-8'), ensure_ascii=False, indent=1)
print('saved', [r[1] for r in recs])
