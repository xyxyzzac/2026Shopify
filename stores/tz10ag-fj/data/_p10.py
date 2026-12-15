from PIL import Image
import numpy as np
im=Image.open("stores/tz10ag-fj/data/desc-1to1/fullpage-v4.png").convert("RGB")
print("size",im.size)
a=np.asarray(im).astype(int)
mask=np.abs(a-np.array([31,157,92])).sum(axis=2)<45
rows=mask.sum(axis=1)
idx=[y for y in range(len(rows)) if rows[y]>50]
print("pill rows",idx[0] if idx else None, idx[-1] if idx else None, len(idx))
y_pill=idx[0] if idx else None
if y_pill:
    top=max(0,y_pill-613-10); bot=min(im.size[1],y_pill+470)
    crop=im.crop((0,top,im.size[0],bot))
    out="stores/tz10ag-fj/素材/验收/2026-11-28-pdp-1to1/brightmas-warehouse-block-1440-v4.jpg"
    crop.save(out,quality=92); print("saved",crop.size,top,bot)
