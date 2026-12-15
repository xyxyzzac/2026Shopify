from PIL import Image
im=Image.open("stores/tz10ag-fj/data/desc-1to1/fullpage-v3.png").convert("RGB")
crop=im.crop((0,3760,1440,4860))
out="stores/tz10ag-fj/素材/验收/2026-11-28-pdp-1to1/brightmas-warehouse-block-1440-v3.jpg"
crop.save(out,quality=92); print(out,crop.size)
