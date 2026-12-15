import json, re, sys
sys.stdout.reconfigure(encoding='utf-8')
W = r'C:\Users\zachary.liu\Desktop\6\2026shopify\stores\tz10ag-fj\素材\产出\logo-rebrand-2026-11-28\_work'
d = json.load(open(W + r'\motor-media.json', encoding='utf-8'))
p = d['products']['nodes'][0] if isinstance(d['products'], dict) else d['products'][0]
dh = p['descriptionHtml']
imgs = re.findall(r'<img[^>]*src="([^"]+)"', dh)
print('desc img count', len(imgs))
for u in imgs:
    print('  ', u)
# any text mentioning brands
for kw in ['hljssy', 'Hljssy', 'HLJSSY', 'Bdzuml', 'BDZUML', 'buvoraq', 'Shoplazza']:
    print(kw, dh.count(kw))
