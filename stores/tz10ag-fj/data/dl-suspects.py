from PIL import Image
import os, json
items=["https://cdn.shopify.com/s/files/1/0866/4947/1064/files/bdzuml-supercar-unbranded-1-20261027.png?v=1794036963","https://cdn.shopify.com/s/files/1/0866/4947/1064/files/bdzuml-supercar-unbranded-2-20261027.png?v=1794036962","https://cdn.shopify.com/s/files/1/0866/4947/1064/files/bdzuml-curtain-english-1-20261019.png?v=1794037041"]
os.makedirs('stores/tz10ag-fj/data/img-brand', exist_ok=True)
import urllib.request
for i,u in enumerate(items):
    try:
        req=urllib.request.Request(u, headers={'User-Agent':'Mozilla/5.0'})
        data=urllib.request.urlopen(req, timeout=60).read()
        open('stores/tz10ag-fj/data/img-brand/suspect%d.bin'%i,'wb').write(data)
        im=Image.open('stores/tz10ag-fj/data/img-brand/suspect%d.bin'%i).convert('RGB')
        im.save('stores/tz10ag-fj/data/img-brand/suspect%d.png'%i)
        print('ok', i, im.size)
    except Exception as e:
        print('ERR', i, e)
