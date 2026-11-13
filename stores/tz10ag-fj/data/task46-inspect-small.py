import os
from PIL import Image
BASE=r'stores/tz10ag-fj/data/images/backup-2026-11-10/deleted-images'
OUT=r'stores/tz10ag-fj/data/images/rebrand-2026-11-12'
f='glowlume-lights__pos1__53522699845720.png'
box=(250,1000,470,1110)
b=Image.open(os.path.join(BASE,f)).convert('RGB').crop(box)
a=Image.open(os.path.join(OUT,os.path.splitext(f)[0]+'-glomyx'+os.path.splitext(f)[1])).convert('RGB').crop(box)
scale=3
b=b.resize((b.width*scale,b.height*scale),Image.LANCZOS); a=a.resize(b.size,Image.LANCZOS)
sheet=Image.new('RGB',(b.width*2+10,b.height),'white'); sheet.paste(b,(0,0)); sheet.paste(a,(b.width+10,0))
sheet.save(os.path.join(OUT,'inspect-glowlume-small.png'))
print(sheet.size)
