import os, json
from PIL import Image
import numpy as np
BASE=r'stores/tz10ag-fj/data/images/backup-2026-11-10/deleted-images'
OUT=r'stores/tz10ag-fj/data/images/rebrand-2026-11-12'
files=['ninja-fireside360-outdoor-heater-fire-pit-top-cover__pos1__53522681987160.png','ninja-fireside360-outdoor-heater-fire-pit-top-cover__pos7__53522682183768.png','glowlume-lights__pos1__53522699845720.png']
for f in files:
    b=np.asarray(Image.open(os.path.join(BASE,f)).convert('RGB')).astype(np.int16)
    a=np.asarray(Image.open(os.path.join(OUT,os.path.splitext(f)[0]+'-glomyx'+os.path.splitext(f)[1])).convert('RGB')).astype(np.int16)
    diff=(np.abs(a-b).sum(axis=2)>30)
    ys,xs=np.where(diff)
    print(f, 'diff pixels',len(xs), 'bbox', (xs.min(),ys.min(),xs.max()+1,ys.max()+1) if len(xs) else None)
