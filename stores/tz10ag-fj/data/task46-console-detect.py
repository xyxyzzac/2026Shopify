import os, json
from PIL import Image, ImageDraw
import numpy as np
base = r'stores/tz10ag-fj/data/images/backup-2026-11-10/deleted-images'
out = r'stores/tz10ag-fj/data/images/rebrand-2026-11-12'
f = 'console__pos1__53522595315800.png'
im = Image.open(os.path.join(base,f)).convert('RGB')
W,H = im.size
a = np.asarray(im).astype(np.int16)
def bright_mask(region, thr=225):
    x0,y0,x1,y1 = region
    sub = a[y0:y1, x0:x1]
    m = (sub[:,:,0]>=thr)&(sub[:,:,1]>=thr)&(sub[:,:,2]>=thr)
    return m
def bbox_of(mask, ox, oy):
    ys,xs = np.where(mask)
    if len(xs)==0: return None
    return (int(ox+xs.min()), int(oy+ys.min()), int(ox+xs.max()), int(oy+ys.max()))
# box label: find black rectangle in right half
region = (650,300,1254,800)
x0,y0,x1,y1 = region
sub = a[y0:y1, x0:x1]
dark = (sub[:,:,0]<45)&(sub[:,:,1]<45)&(sub[:,:,2]<45)
ys,xs = np.where(dark)
print('dark pixels', len(xs))
if len(xs):
    bx0,bx1 = int(x0+xs.min()), int(x0+xs.max())+1
    by0,by1 = int(y0+ys.min()), int(y0+ys.max())+1
    print('black rect bbox', (bx0,by0,bx1,by1))
    white = bright_mask((bx0,by0,bx1,by1), 225)
    bb = bbox_of(white, bx0, by0)
    print('box label white text bbox', bb)
# console top label region
region2 = (430,560,850,760)
x0,y0,x1,y1 = region2
sub = a[y0:y1, x0:x1]
dark = (sub[:,:,0]<60)&(sub[:,:,1]<60)&(sub[:,:,2]<60)
ys,xs = np.where(dark)
print('console dark pixels', len(xs))
# white text inside console body
white = bright_mask(region2, 215)
bb2 = bbox_of(white, x0, y0)
print('console white bbox', bb2)
# draw debug
dbg = im.copy(); d = ImageDraw.Draw(dbg)
for bb,color in [((bx0,by0,bx1,by1),'yellow'),(None,'red')]:
    pass
# reuse computed bbs later
