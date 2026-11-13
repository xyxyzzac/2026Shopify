import os
from PIL import Image
BASE=r'stores/tz10ag-fj/data/images/backup-2026-11-10/deleted-images'
OUT=r'stores/tz10ag-fj/data/images/rebrand-2026-11-12'
cases=[
 ('glowlume-lights__pos1__53522699845720.png',(40,500,340,700)),
 ('glowlume-lights__pos1__53522699845720.png',(440,620,700,730)),
 ('ninja-fireside360-outdoor-heater-fire-pit-top-cover__pos1__53522681987160.png',(280,390,520,520)),
 ('ninja-fireside360-outdoor-heater-fire-pit-top-cover__pos7__53522682183768.png',(200,600,430,720)),
 ('ninja-fireside360-outdoor-heater-fire-pit-top-cover__pos7__53522682183768.png',(800,600,1050,720)),
]
for i,(f,box) in enumerate(cases):
    b=Image.open(os.path.join(BASE,f)).convert('RGB').crop(box)
    a=Image.open(os.path.join(OUT,os.path.splitext(f)[0]+'-glomyx'+os.path.splitext(f)[1])).convert('RGB').crop(box)
    scale=min(700/b.width,500/b.height,4.0)
    b=b.resize((int(b.width*scale),int(b.height*scale)),Image.LANCZOS); a=a.resize(b.size,Image.LANCZOS)
    sheet=Image.new('RGB',(b.width*2+20,b.height+24),'white')
    sheet.paste(b,(0,24)); sheet.paste(a,(b.width+20,24))
    sheet.save(os.path.join(OUT,f'fixed-{i+1}.png'))
    print('saved',i+1,sheet.size)
