from PIL import Image
import os
base="stores/tz10ag-fj/素材/验收/2026-11-28-pdp-1to1"
for name,box in [("brightmas-thumio-check2.png",(700,190,1360,320)),("brightmas-microlink-1440.png",(700,190,1400,340))]:
    p=os.path.join(base,name)
    im=Image.open(p); print(name, im.size)
    w,h=im.size
    c=im.crop(box)
    c=c.resize((c.width*2,c.height*2), Image.LANCZOS)
    out=os.path.join(base,name.replace(".png","-zoom.png"))
    c.save(out); print(" ->",out)
