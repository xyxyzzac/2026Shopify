import os
from PIL import Image
BASE = r'stores/tz10ag-fj/data/images/backup-2026-11-10/deleted-images'
OUT = r'stores/tz10ag-fj/data/images/rebrand-2026-11-12'
f='glowlume-lights__pos1__53522699845720.png'
im=Image.open(os.path.join(BASE,f)).convert('RGB')
crop=im.crop((250,350,1000,800)); crop=crop.resize((crop.width*2, crop.height*2), Image.LANCZOS); crop.save(os.path.join(OUT,'glowlume-pos1-zoom.png')); print(crop.size)
for f,box,name in [
 ('glowlume-lights__pos2__53522699878488.png',(450,60,780,220),'glowlume-pos2-top'),
 ('glowlume-lights__pos3__53522699911256.png',(380,760,620,900),'glowlume-pos3-bottom'),
 ('glowlume-lights__pos5__53522699976792.png',(470,60,820,200),'glowlume-pos5-top'),
]:
    im=Image.open(os.path.join(BASE,f)).convert('RGB')
    c=im.crop(box); c=c.resize((c.width*2,c.height*2), Image.LANCZOS); c.save(os.path.join(OUT,name+'.png')); print(name, c.size)
