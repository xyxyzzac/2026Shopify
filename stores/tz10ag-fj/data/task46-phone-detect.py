import os
from PIL import Image
import numpy as np
BASE = r'stores/tz10ag-fj/data/images/backup-2026-11-10/deleted-images'
OUT = r'stores/tz10ag-fj/data/images/rebrand-2026-11-12'
f='glowlume-lights__pos1__53522699845720.png'
im=Image.open(os.path.join(BASE,f)).convert('RGB'); a=np.asarray(im).astype(np.int16)
# region around phone screen logo
x0,y0,x1,y1 = 440,620,660,720
sub=a[y0:y1,x0:x1]
r,g,b=sub[:,:,0],sub[:,:,1],sub[:,:,2]
mx=sub.max(axis=2); mn=sub.min(axis=2)
sat=(mx-mn)
mask=(sat>70)&(mx>90)
ys,xs=np.where(mask)
print('sat pixels', len(xs))
if len(xs):
    print('bbox colored', (x0+xs.min(), y0+ys.min(), x0+xs.max()+1, y0+ys.max()+1))
# Also luminance text pixels? view crop
c=im.crop((x0,y0,x1,y1)); c=c.resize((c.width*4,c.height*4), Image.LANCZOS); c.save(os.path.join(OUT,'glowlume-pos1-phone-zoom.png'))
print('saved', c.size)
