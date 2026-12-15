import json
import os
import sys
import urllib.request
import zipfile

TGT = r'stores\wardrobeclear\素材\产出\工具\pylibs'
os.makedirs(TGT, exist_ok=True)
UA = {'User-Agent': 'python-urllib/3.12'}

meta = json.loads(urllib.request.urlopen(
    urllib.request.Request('https://pypi.org/pypi/imageio-ffmpeg/json', headers=UA), timeout=90).read())
ver = meta['info']['version']
wheels = [u for u in meta['urls'] if u['filename'].endswith('.whl') and 'win_amd64' in u['filename']]
if not wheels:
    print('no win_amd64 wheel for', ver)
    sys.exit(1)
w = wheels[0]
dst = os.path.join(TGT, w['filename'])
print('download', w['filename'], w['size'], 'bytes')
with urllib.request.urlopen(urllib.request.Request(w['url'], headers=UA), timeout=300) as r, open(dst, 'wb') as f:
    f.write(r.read())
print('saved', dst, os.path.getsize(dst), 'B')

with zipfile.ZipFile(dst) as z:
    names = [n for n in z.namelist() if n.endswith(('.exe',))]
    print('exe in wheel:', names)
    for n in names:
        out = os.path.join(TGT, os.path.basename(n))
        with z.open(n) as s, open(out, 'wb') as f:
            f.write(s.read())
        print('extracted', out, os.path.getsize(out), 'B')
