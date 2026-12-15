from PIL import Image
import numpy as np
im=Image.open("stores/tz10ag-fj/data/desc-1to1/fullpage-v3.png").convert("RGB")
print("size",im.size)
a=np.asarray(im).astype(int)
target=np.array([31,157,92]); mask=np.abs(a-target).sum(axis=2)<45
rows=mask.sum(axis=1)
idx=[y for y in range(len(rows)) if rows[y]>50]
print("rows>50:",idx[:10],"...",idx[-10:] if idx else None,"count",len(idx))
if idx:
    # 取最靠下的一簇（仓库块在页面下方）
    y0,y1=idx[0],idx[-1]
    sub=mask[y0:y1+1]; xs=np.nonzero(sub.any(axis=0))[0]
    print("green bbox y",y0,y1,"x",xs.min(),xs.max())
