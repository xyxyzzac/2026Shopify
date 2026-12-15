from PIL import Image
im=Image.open("stores/tz10ag-fj/data/desc-1to1/fullpage-v5.png").convert("RGB")
crop=im.crop((0,3915,1440,4920))
out="stores/tz10ag-fj/素材/验收/2026-11-28-pdp-1to1/brightmas-warehouse-block-1440-final.jpg"
crop.save(out,quality=92); print("saved",crop.size,"bytes",__import__("os").path.getsize(out))
