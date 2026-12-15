import os,sys
from PIL import Image
d=os.path.join(os.getcwd(),r"stores\wardrobeclear\data\店铺\D21-PDP审计-2026-11-25\img")
for f in sorted(os.listdir(d)):
    if not f.startswith("p"): continue
    p=os.path.join(d,f)
    im=Image.open(p)
    print(f, im.format, im.size, im.mode)
    rgb=im.convert("RGB")
    w,h=rgb.size
    pts=[(0,0),(w-1,0),(0,h-1),(w-1,h-1),(w//2,h//2)]
    print("  corners:", [rgb.getpixel(pt) for pt in pts])
    im.convert("RGB").save(p+".png")
    print("  saved", p+".png")
