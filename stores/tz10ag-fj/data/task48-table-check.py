import os,json
p=r'stores/tz10ag-fj/data/queries/q-task48-rates30.json'
raw=open(p,encoding='utf-8-sig').read() if os.path.exists(p) else ''
print('exists',bool(raw))
