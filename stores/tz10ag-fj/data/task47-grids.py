import os
from PIL import Image, ImageDraw, ImageFont
BASE=r'stores/tz10ag-fj/data/images/backup-2026-11-10/deleted-images'
OUT=r'stores/tz10ag-fj/data/images/rebrand-2026-11-12/samples'
os.makedirs(OUT,exist_ok=True)
font=ImageFont.truetype(r'C:\Windows\Fonts\arial.ttf',13)
def gridcrop(f,box,name,scale=2.0,step=25):
    im=Image.open(os.path.join(BASE,f)).convert('RGB').crop(box)
    im=im.resize((int(im.width*scale),int(im.height*scale)),Image.LANCZOS); d=ImageDraw.Draw(im)
    for x in range(0,im.width,int(step*scale)):
        d.line([x,0,x,im.height],fill=(255,0,0),width=1); d.text((x+1,1),str(box[0]+int(x/scale)),fill=(255,255,0),font=font)
    for y in range(0,im.height,int(step*scale)):
        d.line([0,y,im.width,y],fill=(255,0,0),width=1); d.text((1,y+1),str(box[1]+int(y/scale)),fill=(255,255,0),font=font)
    im.save(os.path.join(OUT,name)); print(name, im.size)
gridcrop('glowlume-lights__pos1__53522699845720.png',(50,100,520,300),'grid-g1-neon.png',1.8,25)
gridcrop('glowlume-lights__pos1__53522699845720.png',(20,500,320,650),'grid-g1-package.png',2.2,25)
gridcrop('glowlume-lights__pos1__53522699845720.png',(450,620,700,730),'grid-g1-phone.png',3.0,20)
gridcrop('glowlume-lights__pos1__53522699845720.png',(260,1000,500,1130),'grid-g1-device.png',3.0,20)
gridcrop('jdm-advent-calendar__pos1__53522603114584.png',(400,150,1050,350),'grid-jdm.png',1.5,25)
gridcrop('brightmas-smart-balcony-lights__pos4__53522715246680.png',(700,250,950,450),'grid-brightmas4-phone.png',3.0,20)
