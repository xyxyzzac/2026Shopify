# -*- coding: utf-8 -*-
import os, csv, shutil
from PIL import Image, ImageDraw, ImageFont

BASE = r'C:\Users\zachary.liu\Desktop\6\2026shopify\stores\tz10ag-fj\素材\产出\logo-rebrand-2026-11-28'
OUT = os.path.join(BASE, '_work', 'out')
FIN = os.path.join(BASE, 'final')
QC = os.path.join(BASE, 'qc', '200pct')

src = os.path.join(OUT, 'A2_motor-desc03-f1-neutral.png')
dst = os.path.join(FIN, 'motor-scent', 'desc', 'motor-scent-desc-03.png')
shutil.copyfile(src, dst)
print('FINAL desc-03', Image.open(dst).size)

# 200% QC
im = Image.open(dst).convert('RGB')
W, H = im.size
box = (int(0.42 * W), int(0.34 * H), int(0.98 * W), int(0.60 * H))
c = im.crop(box)
c2 = c.resize((c.width * 2, c.height * 2), Image.LANCZOS)
old = os.path.join(QC, 'A_motor-desc03-glomyx-200pct.png')
if os.path.exists(old):
    os.remove(old)
qp = os.path.join(QC, 'D03_motor-desc03-f1-neutral-200pct.png')
c2.save(qp)
print('QC200', qp, c2.size)

# 平坦区指标
def quiet(im):
    g = im.convert('L'); W, H = g.size; px = g.load()
    best = None
    for y0 in range(0, H - 48, 24):
        for x0 in range(0, W - 48, 24):
            vals = [px[x, y] for y in range(y0, y0 + 48, 4) for x in range(x0, x0 + 48, 4)]
            m = sum(vals) / len(vals)
            sd = (sum((v - m) ** 2 for v in vals) / len(vals)) ** 0.5
            if best is None or sd < best[0]:
                best = (sd, x0, y0)
    sd, x0, y0 = best
    mx = 0
    for y in range(y0, y0 + 48):
        for x in range(x0, x0 + 47):
            mx = max(mx, abs(px[x, y] - px[x + 1, y]))
    for y in range(y0, y0 + 47):
        for x in range(x0, x0 + 48):
            mx = max(mx, abs(px[x, y] - px[x, y + 1]))
    return round(sd, 2), mx, (x0, y0)

sd, mx, pos = quiet(im)
print('metrics desc-03 new: std', sd, 'jump', mx, pos)

# 更新 metrics.csv 中该行
mp = os.path.join(BASE, 'qc', 'metrics.csv')
with open(mp, encoding='utf-8-sig', newline='') as f:
    rows = list(csv.reader(f))
hdr, body = rows[0], rows[1:]
new = []
for r in body:
    if r[0].startswith('A_motor-desc03'):
        r = ['D03_motor-desc03-f1-neutral', f'{W}x{H}', os.path.getsize(dst),
             c2.width, c2.height, sd, mx, f'{pos[0]},{pos[1]}']
    new.append(r)
with open(mp, 'w', newline='', encoding='utf-8-sig') as f:
    w = csv.writer(f); w.writerow(hdr); w.writerows(new)
print('metrics.csv updated')

# 重做两张 contactsheet
def sheet(files, outp, cols, cell, label_mode='rel'):
    font = ImageFont.truetype(r'C:\Windows\Fonts\msyh.ttc', 20)
    rows_n = (len(files) + cols - 1) // cols
    s = Image.new('RGB', (cols * (cell + 12) + 12, rows_n * (cell + 42) + 12), (245, 245, 245))
    d = ImageDraw.Draw(s)
    for i, (path, label) in enumerate(files):
        imx = Image.open(path).convert('RGB')
        th = imx.copy(); th.thumbnail((cell, cell), Image.LANCZOS)
        cx = 12 + (i % cols) * (cell + 12); cy = 12 + (i // cols) * (cell + 42)
        s.paste(th, (cx + (cell - th.width) // 2, cy + (cell - th.height) // 2))
        d.text((cx + 2, cy + cell + 6), f'{i+1}. {label}', fill=(20, 20, 20), font=font)
    s.save(outp); print('SHEET', outp, s.size)

order = [
 ('motor-scent/gallery/motor-scent-gallery-2.png', 'MS/画廊2 白底卡'),
 ('motor-scent/gallery/motor-scent-gallery-3.png', 'MS/画廊3 灰底卡'),
 ('motor-scent/desc/motor-scent-desc-01.png', 'MS/desc-01 F1'),
 ('motor-scent/desc/motor-scent-desc-02.png', 'MS/desc-02 GT3'),
 ('motor-scent/desc/motor-scent-desc-03.png', 'MS/desc-03 F1 中性银'),
 ('motor-scent/desc/motor-scent-desc-04.png', 'MS/desc-04 GT3'),
 ('motor-scent/desc/motor-scent-desc-06.png', 'MS/desc-06 皮卡'),
 ('motor-scent/desc/motor-scent-desc-09.png', 'MS/desc-09 肌肉车'),
 ('camera/glomyx-camera-whitecard.png', 'CAM/白卡'),
 ('camera/glomyx-camera-darkcard.png', 'CAM/黑卡'),
]
sheet([(os.path.join(FIN, p), l) for p, l in order], os.path.join(FIN, 'contactsheet-全量10张.png'), 4, 560)

qc_files = sorted([(os.path.join(QC, f), f.replace('-200pct.png', '')) for f in os.listdir(QC) if f.endswith('-200pct.png')])
sheet(qc_files, os.path.join(BASE, 'qc', 'contactsheet-200pct-3col.png'), 3, 620)
print('DONE')
