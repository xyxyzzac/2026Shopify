from PIL import Image
for p in ["stores/tz10ag-fj/data/desc-1to1/fullpage.png","stores/tz10ag-fj/data/desc-1to1/crop9999.png"]:
    try:
        im=Image.open(p); print(p, im.size)
    except Exception as e: print(p,"ERR",e)
