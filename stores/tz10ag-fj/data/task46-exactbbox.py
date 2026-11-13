import os
from PIL import Image
import numpy as np
BASE=r'stores/tz10ag-fj/data/images/backup-2026-11-10/deleted-images'
def bbox_white(f, region, thr=200):
    im=Image.open(os.path.join(BASE,f)).convert('RGB'); x0,y0,x1,y1=region; sub=np.asarray(im.crop(region)).astype(np.int16)
    m=(sub[:,:,0]>thr)&(sub[:,:,1]>thr)&(sub[:,:,2]>thr)
    ys,xs=np.where(m)
    if len(xs)==0: return None
    # ignore tiny noise: require rows/cols with >=2 pixels? just bbox
    return (x0+xs.min(), y0+ys.min(), x0+xs.max()+1, y0+ys.max()+1)
print('ninja1', bbox_white('ninja-fireside360-outdoor-heater-fire-pit-top-cover__pos1__53522681987160.png',(340,410,470,490)))
print('ninja7a', bbox_white('ninja-fireside360-outdoor-heater-fire-pit-top-cover__pos7__53522682183768.png',(240,620,410,700)))
print('ninja7b', bbox_white('ninja-fireside360-outdoor-heater-fire-pit-top-cover__pos7__53522682183768.png',(850,620,1020,700)))
# glowlume package colorful bbox in tight region (exclude tree/star): saturation
def bbox_sat(f, region, sth=70, vth=100):
    im=Image.open(os.path.join(BASE,f)).convert('RGB'); x0,y0,x1,y1=region; sub=np.asarray(im.crop(region)).astype(np.int16)
    mx=sub.max(axis=2); mn=sub.min(axis=2); m=(mx-mn>sth)&(mx>vth)
    ys,xs=np.where(m)
    return (x0+xs.min(), y0+ys.min(), x0+xs.max()+1, y0+ys.max()+1) if len(xs) else None
print('glow pkg', bbox_sat('glowlume-lights__pos1__53522699845720.png',(60,545,240,610)))
print('glow phone', bbox_sat('glowlume-lights__pos1__53522699845720.png',(505,650,610,700)))
