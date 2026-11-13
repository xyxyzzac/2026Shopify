from PIL import Image
import os
files=["merryglow-christmas-sky-projector-220307684601__1__53522708889688.webp","tailagate-mist-scented-trucks-1__1__53522670649432.png"]
os.makedirs('stores/tz10ag-fj/data/img-brand', exist_ok=True)
for i,f in enumerate(files):
    im=Image.open('stores/tz10ag-fj/data/img/'+f).convert('RGB')
    im.save('stores/tz10ag-fj/data/img-brand/check%d.png'%i)
    print('saved', i, im.size)
