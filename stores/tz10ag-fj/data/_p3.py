from PIL import Image
import numpy as np
p="stores/tz10ag-fj/data/desc-1to1/fullpage-v2.png"
im=Image.open(p).convert("RGB"); print("size",im.size)
a=np.asarray(im).astype(int)
# 找绿色胶囊 #1f9d5c 附近像素
target=np.array([31,157,92])
d=np.abs(a-target).sum(axis=2)
mask=d<40
ys,xs=np.nonzero(mask)
print("green pixels",len(ys))
if len(ys):
    print("bbox x",xs.min(),xs.max(),"y",ys.min(),ys.max())
    top=max(0,ys.min()-620-40); bot=min(im.size[1],ys.max()+380)
    crop=im.crop((0,top,im.size[0],bot))
    out="stores/tz10ag-fj/素材/验收/2026-11-28-pdp-1to1/brightmas-warehouse-block-1440-v2.jpg"
    crop.save(out,quality=92); print("saved",out,crop.size)
