from PIL import Image
import numpy as np
im=Image.open("stores/tz10ag-fj/data/desc-1to1/fullpage-v2.png").convert("RGB")
a=np.asarray(im).astype(int)
target=np.array([31,157,92]); mask=np.abs(a-target).sum(axis=2)<60
sub=mask[2700:3000]
ys,xs=np.nonzero(sub)
print("count",len(ys))
if len(ys):
    print("y",ys.min()+2700,ys.max()+2700,"x",xs.min(),xs.max())
# 也看看 440-500 那组
sub2=mask[400:520]; ys2,xs2=np.nonzero(sub2)
print("group2 y",ys2.min()+400,ys2.max()+400,"x",xs2.min(),xs2.max())
