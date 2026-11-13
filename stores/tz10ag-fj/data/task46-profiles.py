import os
from PIL import Image
import numpy as np
BASE=r'stores/tz10ag-fj/data/images/backup-2026-11-10/deleted-images'
def profile(f, region, mode):
    im=Image.open(os.path.join(BASE,f)).convert('RGB')
    x0,y0,x1,y1=region; sub=np.asarray(im.crop(region)).astype(np.int16)
    if mode=='sat':
        mx=sub.max(axis=2); mn=sub.min(axis=2); m=(mx-mn>80)&(mx>110)
    else:
        m=(sub[:,:,0]>200)&(sub[:,:,1]>200)&(sub[:,:,2]>200)
    rows=m.sum(axis=1); cols=m.sum(axis=0)
    print('\n',f,region,mode)
    print('rows:', [(y0+i,int(v)) for i,v in enumerate(rows) if v>=3])
    print('cols:', [(x0+i,int(v)) for i,v in enumerate(cols) if v>=3])
profile('glowlume-lights__pos1__53522699845720.png',(60,520,300,650),'sat')
profile('glowlume-lights__pos1__53522699845720.png',(480,640,620,710),'sat')
profile('ninja-fireside360-outdoor-heater-fire-pit-top-cover__pos1__53522681987160.png',(300,400,520,520),'white')
profile('ninja-fireside360-outdoor-heater-fire-pit-top-cover__pos7__53522682183768.png',(200,600,430,720),'white')
profile('ninja-fireside360-outdoor-heater-fire-pit-top-cover__pos7__53522682183768.png',(800,600,1050,720),'white')
