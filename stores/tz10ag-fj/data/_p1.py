from PIL import Image
for p in ["stores/tz10ag-fj/data/desc-1to1/fullpage-6000.png","stores/tz10ag-fj/data/desc-1to1/fullpage-12000.png"]:
    im=Image.open(p); print(p, im.size, im.mode)
