import os
from PIL import Image, ImageDraw

BASE = r'stores\tz10ag-fj\素材\产出\up-2026-11-30'
F = os.path.join(BASE, 'frames')

s = Image.open(os.path.join(F, 'src-t9.png')).convert('RGB')   # 360x640
v = Image.open(os.path.join(F, 'V-t9.png')).convert('RGB')     # 576x1024

# 同一视野：源 (100,150)-(300,350) 200x200  →  输出 ×1.6 = (160,240)-(480,560) 320x320
sc = s.crop((100, 150, 300, 350))
vc = v.crop((160, 240, 480, 560))
assert vc.size == (320, 320), vc.size

# 源裁片用最近邻放大到 320x320：看得见原始像素块，方便对比「细节有没有变多」
sc_nn = sc.resize((320, 320), Image.NEAREST)

W = 320 * 2 + 16
H = 320 + 30
det = Image.new('RGB', (W, H), 'white')
det.paste(sc_nn, (0, 30))
det.paste(vc, (336, 30))
d = ImageDraw.Draw(det)
d.text((4, 10), 'source 360x640 -> nearest x1.6 (same view)', fill='black')
d.text((340, 10), 'output 576x1024 (lanczos + unsharp)', fill='black')
p = os.path.join(BASE, 'detail-100pct-576x1024.png')
det.save(p, 'PNG', optimize=True)
print('detail %dx%d %d B' % (det.width, det.height, os.path.getsize(p)))

# 三帧时序条
strip = Image.new('RGB', (240 * 3 + 16, 426), 'white')
for i, name in enumerate(['V-t2.png', 'V-t9.png', 'V-t17.png']):
    im = Image.open(os.path.join(F, name)).convert('RGB').resize((240, 426), Image.LANCZOS)
    strip.paste(im, (i * 248, 0))
p2 = os.path.join(BASE, 'frames', 'V-strip-3.png')
strip.save(p2, 'PNG', optimize=True)
print('strip %dx%d %d B' % (strip.width, strip.height, os.path.getsize(p2)))
