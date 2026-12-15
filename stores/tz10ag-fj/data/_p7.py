from PIL import Image
im=Image.open("stores/tz10ag-fj/data/desc-1to1/fullpage-v2.png").convert("RGB")
print(im.size)
# 缩略总览，按 3 段切开看
for i,(y0,y1) in enumerate([(0,2600),(2600,5200),(5200,7530)]):
    im.crop((0,y0,1440,y1)).resize((720,int((y1-y0)*0.5))).save(f"stores/tz10ag-fj/data/desc-1to1/ov-{i}.jpg",quality=85)
    print("ov",i,y0,y1)
