import os
from PIL import Image, ImageDraw
import numpy as np
BASE=r'stores/tz10ag-fj/data/images/backup-2026-11-10/deleted-images'
OUT=r'stores/tz10ag-fj/data/images/rebrand-2026-11-12'
def bbox_mask(mask, ox, oy):
    ys,xs=np.where(mask)
    if len(xs)==0: return None
    return (int(ox+xs.min()), int(oy+ys.min()), int(ox+xs.max())+1, int(oy+ys.max())+1)
def sat_mask(img, region, sth=60, vth=90):
    x0,y0,x1,y1=region; sub=np.asarray(img.crop(region)).astype(np.int16)
    mx=sub.max(axis=2); mn=sub.min(axis=2); return (mx-mn>sth)&(mx>vth), (x0,y0)
def white_mask(img, region, thr=215):
    x0,y0,x1,y1=region; sub=np.asarray(img.crop(region)).astype(np.int16)
    return (sub[:,:,0]>thr)&(sub[:,:,1]>thr)&(sub[:,:,2]>thr), (x0,y0)
# glowlume pos1 package colorful logo
f='glowlume-lights__pos1__53522699845720.png'; im=Image.open(os.path.join(BASE,f)).convert('RGB')
region=(40,500,330,700); m,(ox,oy)=sat_mask(im,region)
print('package sat bbox', bbox_mask(m,ox,oy))
rows=m.sum(axis=1); 
print('row counts (y,count):', [(oy+i,int(v)) for i,v in enumerate(rows) if v>5][:80])
# phone logo colorful
region2=(450,620,690,720); m2,(ox2,oy2)=sat_mask(im,region2)
print('phone sat bbox', bbox_mask(m2,ox2,oy2))
cols=m2.sum(axis=0); print('col counts:', [(ox2+i,int(v)) for i,v in enumerate(cols) if v>3][:60])
# ninja pos1
f2='ninja-fireside360-outdoor-heater-fire-pit-top-cover__pos1__53522681987160.png'; im2=Image.open(os.path.join(BASE,f2)).convert('RGB')
for name,reg in [('ninja1',(250,380,560,540)),('ninja7a',(180,580,430,700)),('ninja7b',(800,580,1060,700))]:
    f3 = f2 if name=='ninja1' else 'ninja-fireside360-outdoor-heater-fire-pit-top-cover__pos7__53522682183768.png'
    imx=Image.open(os.path.join(BASE,f3)).convert('RGB')
    m3,(ox3,oy3)=white_mask(imx,reg,210)
    print(name, 'white bbox', bbox_mask(m3,ox3,oy3))
    crop=imx.crop(reg); crop=crop.resize((crop.width*2,crop.height*2),Image.LANCZOS)
    dbg=ImageDraw.Draw(crop)
    bb=bbox_mask(m3,ox3,oy3)
    if bb:
        dbg.rectangle(((bb[0]-reg[0])*2,(bb[1]-reg[1])*2,(bb[2]-reg[0])*2,(bb[3]-reg[1])*2), outline='red', width=3)
    crop.save(os.path.join(OUT, f'debug-{name}.png'))
