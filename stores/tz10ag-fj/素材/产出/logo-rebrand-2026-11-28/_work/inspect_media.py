import json, re, sys
sys.stdout.reconfigure(encoding='utf-8')
W = r'C:\Users\zachary.liu\Desktop\6\2026shopify\stores\tz10ag-fj\素材\产出\logo-rebrand-2026-11-28\_work'
d = json.load(open(W + r'\media-raw.json', encoding='utf-8'))
prods = d['products']
if isinstance(prods, list):
    prods = {p.get('handle') or p.get('id'): p for p in prods}
for k, v in prods.items():
    print('=====', k)
    print(json.dumps(v, ensure_ascii=False, indent=1)[:3000])
