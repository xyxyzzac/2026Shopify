from PIL import Image
import numpy as np
p="stores/tz10ag-fj/data/desc-1to1/fullpage-v2.png"
im=Image.open(p).convert("RGB")
a=np.asarray(im).astype(int)
target=np.array([31,157,92])
d=np.abs(a-target).sum(axis=2)
mask=d<60
print("total",int(mask.sum()))
rows=mask.sum(axis=1)
top=sorted(range(len(rows)), key=lambda y:-rows[y])[:20]
print("top rows", [(int(y),int(rows[y])) for y in sorted(top)])
