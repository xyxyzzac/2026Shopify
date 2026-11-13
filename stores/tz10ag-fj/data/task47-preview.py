import os
from PIL import Image
BASE=r'stores/tz10ag-fj/data/images/backup-2026-11-10/deleted-images'
OUT=r'stores/tz10ag-fj/data/images/rebrand-2026-11-12/samples'
os.makedirs(OUT,exist_ok=True)
files=[
 'glowlume-lights__pos1__53522699845720.png',
 'jdm-advent-calendar__pos1__53522603114584.png',
 'brightmas-smart-balcony-lights__pos4__53522715246680.png',
 'glowlume-lights__pos2__53522699878488.png',
 'e2-84-a2-smart-animated-christmas-balcony-lights__pos1__53522707251288.png',
]
for f in files:
    im=Image.open(os.path.join(BASE,f)).convert('RGB')
    w=1200; h=int(im.height*w/im.width)
    im.resize((w,h),Image.LANCZOS).save(os.path.join(OUT,f.replace('.png','')+'-preview.png'))
    print(f, im.size)
