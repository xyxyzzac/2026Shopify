import os
from PIL import Image, ImageDraw
import numpy as np
base = r'stores/tz10ag-fj/data/images/backup-2026-11-10/deleted-images'
out = r'stores/tz10ag-fj/data/images/rebrand-2026-11-12'
f = 'console__pos1__53522595315800.png'
im = Image.open(os.path.join(base,f)).convert('RGB'); W,H = im.size
a = np.asarray(im).astype(np.int16)
def white_bbox(region, thr=230):
    x0,y0,x1,y1 = region
    sub = a[y0:y1, x0:x1]
    m = (sub[:,:,0]>=thr)&(sub[:,:,1]>=thr)&(sub[:,:,2]>=thr)
    ys,xs = np.where(m)
    if len(xs)==0: return None
    return (int(x0+xs.min()), int(y0+ys.min()), int(x0+xs.max())+1, int(y0+ys.max())+1)
# tighter regions based on overview * 1.045
box_region = (855, 440, 1145, 635)   # black label
con_region = (505, 630, 740, 705)    # console top label
bb_box = white_bbox(box_region, 230)
bb_con = white_bbox(con_region, 215)
print('box label text bbox', bb_box)
print('console text bbox', bb_con)
dbg = im.copy(); d = ImageDraw.Draw(dbg)
for bb,color in [(bb_box,'red'),(bb_con,'lime')]:
    if bb: d.rectangle(bb, outline=color, width=4)
# crop debug views 2x
for name, bb in [('box',bb_box),('con',bb_con)]:
    if bb:
        pad=20
        x0=max(0,bb[0]-pad); y0=max(0,bb[1]-pad); x1=min(W,bb[2]+pad); y1=min(H,bb[3]+pad)
        crop = im.crop((x0,y0,x1,y1))
        crop = crop.resize((crop.width*2, crop.height*2), Image.LANCZOS)
        crop.save(os.path.join(out, f'debug-console-{name}.png'))
        print(name, 'crop', (x0,y0,x1,y1), 'saved')
dbg.save(os.path.join(out,'debug-console-full.png'))
