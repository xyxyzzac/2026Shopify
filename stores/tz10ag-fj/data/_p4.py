from PIL import Image
import numpy as np
p="stores/tz10ag-fj/data/desc-1to1/fullpage-v2.png"
im=Image.open(p).convert("RGB")
a=np.asarray(im).astype(int)
target=np.array([31,157,92]); d=np.abs(a-target).sum(axis=2); mask=d<45
rows=mask.sum(axis=1)
cand=[(y,int(rows[y])) for y in range(len(rows)) if rows[y]>60]
# 聚类相邻行
groups=[]
for y,c in cand:
    if groups and y-groups[-1][-1][0]<=3: groups[-1].append((y,c))
    else: groups.append([(y,c)])
for g in groups:
    y0,y1=g[0][0],g[-1][0]
    xs=np.nonzero(mask[y0:y1+1].any(axis=0))[0]
    print("rows",y0,y1,"peak",max(c for _,c in g),"x",xs.min(),xs.max())
