from PIL import Image
import os, json, urllib.request
items=["https://cdn.shopify.com/s/files/1/0866/4947/1064/files/bdzuml-humidifier-retouched-20261029-1.png?v=1794036941","https://cdn.shopify.com/s/files/1/0866/4947/1064/files/bdzuml-humidifier-retouched-20261029-3.png?v=1794036941"]
for i,u in enumerate(items):
    try:
        req=urllib.request.Request(u, headers={'User-Agent':'Mozilla/5.0'})
        data=urllib.request.urlopen(req, timeout=60).read()
        open('stores/tz10ag-fj/data/img-brand/suspect2_%d.bin'%i,'wb').write(data)
        im=Image.open('stores/tz10ag-fj/data/img-brand/suspect2_%d.bin'%i).convert('RGB')
        im.save('stores/tz10ag-fj/data/img-brand/suspect2_%d.png'%i)
        print('ok', i, im.size)
    except Exception as e:
        print('ERR', i, e)
