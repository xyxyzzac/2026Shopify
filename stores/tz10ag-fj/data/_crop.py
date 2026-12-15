from PIL import Image
import os
for k in ["brightmas","camera"]:
    p=f"stores/tz10ag-fj/素材/验收/2026-11-28-pdp-1to1/{k}-thumio-1440.png"
    im=Image.open(p); print(k, im.size)
    crop=im.crop((700,190,1340,300)).resize((1280,220), Image.LANCZOS)
    out=f"stores/tz10ag-fj/素材/验收/2026-11-28-pdp-1to1/{k}-pricezoom.png"
    crop.save(out); print("saved",out,os.path.getsize(out))
