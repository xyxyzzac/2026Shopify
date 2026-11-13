import os
from PIL import Image, ImageDraw, ImageFont
BASE=r'stores/tz10ag-fj/data/images/backup-2026-11-10/deleted-images'
OUT=r'stores/tz10ag-fj/data/images/rebrand-2026-11-12'
font=ImageFont.truetype(r'C:\Windows\Fonts\arial.ttf',14)
def gridcrop(f, box, name, scale=2.0, step=25):
    im=Image.open(os.path.join(BASE,f)).convert('RGB').crop(box)
    w=int(im.width*scale); h=int(im.height*scale)
    im=im.resize((w,h),Image.LANCZOS); d=ImageDraw.Draw(im)
    for x in range(0, im.width, int(step*scale)):
        d.line([x,0,x,im.height], fill=(255,0,0), width=1)
        d.text((x+2,2), str(box[0]+int(x/scale)), fill=(255,255,0), font=font)
    for y in range(0, im.height, int(step*scale)):
        d.line([0,y,im.width,y], fill=(255,0,0), width=1)
        d.text((2,y+1), str(box[1]+int(y/scale)), fill=(255,255,0), font=font)
    im.save(os.path.join(OUT,name))
    print(name, im.size)
gridcrop('glowlume-lights__pos1__53522699845720.png',(40,520,340,700),'grid-glowlume-package.png',2.5,25)
gridcrop('glowlume-lights__pos1__53522699845720.png',(440,620,700,730),'grid-glowlume-phone.png',3.0,20)
gridcrop('ninja-fireside360-outdoor-heater-fire-pit-top-cover__pos1__53522681987160.png',(250,380,560,540),'grid-ninja1.png',2.5,25)
gridcrop('ninja-fireside360-outdoor-heater-fire-pit-top-cover__pos7__53522682183768.png',(180,580,450,720),'grid-ninja7a.png',2.5,25)
gridcrop('ninja-fireside360-outdoor-heater-fire-pit-top-cover__pos7__53522682183768.png',(800,580,1070,720),'grid-ninja7b.png',2.5,25)
