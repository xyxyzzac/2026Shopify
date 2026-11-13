import os, json
from PIL import Image
import numpy as np
BASE=r'stores/tz10ag-fj/data/images/backup-2026-11-10/deleted-images'
def median_color(px):
    a=np.asarray(px)
    if a.size==0: return (255,255,255)
    return tuple(int(x) for x in np.median(a.reshape(-1,3),axis=0))
def pick(im,box):
    W,H=im.size; x0,y0,x1,y1=box; pad=max(5,int((y1-y0)*0.5)); samples=[]
    for xx in range(max(0,x0-8),min(W,x1+8),2):
        for yy in (max(0,y0-pad),min(H-1,y1+pad)): samples.append(im.getpixel((xx,yy)))
    for yy in range(max(0,y0-8),min(H,y1+8),2):
        for xx in (max(0,x0-pad),min(W-1,x1+pad)): samples.append(im.getpixel((xx,yy)))
    bg=median_color(samples)
    arr=np.asarray(im.crop((x0,y0,x1,y1))).astype(np.int16).reshape(-1,3)
    dist=np.linalg.norm(arr-np.array(bg),axis=1); thr=max(35.0,float(np.percentile(dist,75))*0.6)
    tp=arr[dist>thr]; text=(255,255,255) if sum(bg)<384 else (0,0,0)
    if len(tp): text=tuple(int(v) for v in np.mean(tp,axis=0))
    return bg,text
def refine(im,box,word):
    W,H=im.size; x0,y0,x1,y1=box; w=x1-x0; h=max(6,y1-y0)
    sx0=max(0,int(x0-2.8*w)); sx1=min(W,int(x1+2.8*w)); sy0=max(0,int(y0-2.2*h)); sy1=min(H,int(y1+2.2*h))
    bg,text=pick(im,(x0,y0,x1,y1))
    sub=np.asarray(im.crop((sx0,sy0,sx1,sy1))).astype(np.int16)
    dt=np.linalg.norm(sub-np.array(text),axis=2); db=np.linalg.norm(sub-np.array(bg),axis=2)
    mask=(dt<max(90.0,float(np.percentile(dt,20))*3)) & (db>max(30.0,float(np.percentile(db,75))*0.6))
    rows=mask.any(axis=1); cols=mask.any(axis=0)
    cy=y0-sy0; cx=x0-sx0
    def seg(arr, center, gap=2):
        n=len(arr)
        if n==0: return None
        if not arr[center]: 
            # find nearest true within 10
            found=None
            for d in range(1,11):
                if center-d>=0 and arr[center-d]: found=center-d; break
                if center+d<n and arr[center+d]: found=center+d; break
            if found is None: return None
            center=found
        a=center
        while a>0 and (arr[a-1] or (a-2>=0 and arr[a-2])): a-=1
        b=center
        while b<n-1 and (arr[b+1] or (b+2<n and arr[b+2])): b+=1
        return a,b
    rs=seg(rows,cy); cs=seg(cols,cx)
    if not rs or not cs: return box,bg,text,'fallback'
    rx0,ry0=sx0+cs[0],sy0+rs[0]; rx1,ry1=sx0+cs[1]+1,sy0+rs[1]+1
    # sanity
    if (rx1-rx0) < 10 or (ry1-ry0) < 8: return box,bg,text,'small'
    return (int(rx0),int(ry0),int(rx1),int(ry1)),bg,text,'refined'
# test ninja
for f,box in [
 ('ninja-fireside360-outdoor-heater-fire-pit-top-cover__pos1__53522681987160.png',(342,457,434,480)),
 ('ninja-fireside360-outdoor-heater-fire-pit-top-cover__pos7__53522682183768.png',(253,647,364,673)),
 ('bdzuml-e2-84-a2-smart-animated-christmas-balcony-lights__pos1__53522707251288.png',(131,175,337,245)),
]:
    im=Image.open(os.path.join(BASE,f)).convert('RGB')
    print(f, 'orig box',box,'->',refine(im,box,'BDZUML')[:1], refine(im,box,'BDZUML')[3])
