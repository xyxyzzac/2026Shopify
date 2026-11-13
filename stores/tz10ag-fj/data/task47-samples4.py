import os, json
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
BASE=r'stores/tz10ag-fj/data/images/backup-2026-11-10/deleted-images'
OUT=r'stores/tz10ag-fj/data/images/rebrand-2026-11-12/samples'
FONT=r'C:\Windows\Fonts\arialbd.ttf'
def column_fill(im,box,blur=4):
    W,H=im.size; x0,y0,x1,y1=box
    pix=im.load(); draw=ImageDraw.Draw(im)
    for x in range(x0,x1):
        samples=[]
        for dy in range(2,12):
            yy=y0-dy
            if yy>=0: samples.append(pix[x,yy])
            yy=y1+dy
            if yy<H: samples.append(pix[x,yy])
        if samples:
            arr=np.array(samples).reshape(-1,3); col=tuple(int(v) for v in np.median(arr,axis=0))
        else: col=(0,0,0)
        draw.line([(x,y0),(x,y1-1)],fill=col)
    if blur:
        patch=im.crop(box).filter(ImageFilter.GaussianBlur(blur)); im.paste(patch,(x0,y0))
def flat_fill(im,box,color=None):
    x0,y0,x1,y1=box
    if color is None:
        arr=np.asarray(im.crop(box)).astype(np.int16).reshape(-1,3); lum=arr.mean(axis=1); idx=np.argsort(lum)[:max(1,int(len(lum)*0.35))]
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
def draw_gradient(im,box,text,colors,glow=True):
    x0,y0,x1,y1=box; f=fit_font(text,(x1-x0)*0.98,(y1-y0)*0.95); W,H=im.size
    layer=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(layer)
    d.text(((x0+x1)/2,(y0+y1)/2),text,font=f,fill=(255,255,255,255),anchor='mm',stroke_width=1,stroke_fill=(255,255,255,255))
    mask=layer.split()[3]; bbox=mask.getbbox()
    if not bbox: return f.size
    gw=bbox[2]-bbox[0]; gh=bbox[3]-bbox[1]; grad=Image.new('RGB',(gw,gh)); gd=ImageDraw.Draw(grad); n=len(colors)-1
    for i in range(gw):
        t=i/(gw-1) if gw>1 else 0; idx=min(int(t*n),n-1); frac=t*n-idx
        c0=colors[idx]; c1=colors[idx+1]; col=tuple(int(c0[j]*(1-frac)+c1[j]*frac) for j in range(3)); gd.line([(i,0),(i,gh)],fill=col)
    full=Image.new('RGB',(W,H),(0,0,0)); full.paste(grad,(bbox[0],bbox[1]))
    if glow:
        gm=mask.filter(ImageFilter.GaussianBlur(5)).point(lambda v:int(v*0.45))
        gl=Image.new('RGBA',(W,H),(0,0,0,0)); gl.paste(full,(0,0)); im.paste(gl,(0,0),gm)
    im.paste(full,(0,0),mask); return f.size
recs=[]
# glowlume
f='glowlume-lights__pos1__53522699845720.png'; im=Image.open(os.path.join(BASE,f)).convert('RGB'); patches=[]
box=(88,132,488,252); column_fill(im,box,5); fs=draw_gradient(im,box,'Glomyx',[(255,60,110),(255,140,0),(255,225,0),(60,210,120),(0,180,255),(120,70,255)],glow=True); patches.append(('霓虹彩色大字（左上，最大）',box,fs))
box=(75,545,248,592); flat_fill(im,box); fs=draw_solid(im,box,'Glomyx',(255,255,255)); patches.append(('包装盒印刷字',box,fs))
box=(510,658,600,698); column_fill(im,box,3); fs=draw_solid(im,box,'Glomyx',(255,255,255)); patches.append(('手机 App 内彩色字（实心白）',box,fs))
box=(295,1058,440,1102); flat_fill(im,box); fs=draw_solid(im,box,'Glomyx',(255,255,255)); patches.append(('黑色控制器标签',box,fs))
out=os.path.join(OUT,'sample-glowlume-pos1.png'); im.save(out); recs.append((f,out,patches))
# jdm
f='jdm-advent-calendar__pos1__53522603114584.png'; im=Image.open(os.path.join(BASE,f)).convert('RGB')
box=(505,198,912,318); column_fill(im,box,6); fs=draw_solid(im,box,'Glomyx',(255,255,255)); patches=[('包装盒印刷大 BDZUML（列采样修补，去黑块）',box,fs)]
out=os.path.join(OUT,'sample-jdm.png'); im.save(out); recs.append((f,out,patches))
# brightmas
f='brightmas-smart-balcony-lights__pos4__53522715246680.png'; im=Image.open(os.path.join(BASE,f)).convert('RGB')
box=(805,300,908,360); column_fill(im,box,4); fs=draw_solid(im,box,'Glomyx',(240,238,225)); patches=[('App UI 衬线字（深绿渐变背景，列采样修补）',box,fs)]
out=os.path.join(OUT,'sample-brightmas-pos4.png'); im.save(out); recs.append((f,out,patches))
json.dump([{'source':a,'output':b,'patches':[{'position':p,'box':list(box),'font_size':fs} for p,box,fs in pats]} for a,b,pats in recs], open(os.path.join(OUT,'sample-records.json'),'w',encoding='utf-8'), ensure_ascii=False, indent=1)
print('saved v3')
