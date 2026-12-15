# -*- coding: utf-8 -*-
import os, csv, math
from PIL import Image, ImageDraw, ImageFont

OUT = r'C:\Users\zachary.liu\Desktop\6\2026shopify\stores\tz10ag-fj\素材\产出\logo-rebrand-2026-11-28\_work\out'
DST = r'C:\Users\zachary.liu\Desktop\6\2026shopify\stores\tz10ag-fj\素材\产出\logo-rebrand-2026-11-28'
QC = os.path.join(DST, 'qc', '200pct')
os.makedirs(QC, exist_ok=True)

# 200% 放大区域（按图内比例：x0,y0,x1,y1）
BOXES = {
    'D01_motor-desc01-f1.png':        (0.02, 0.06, 0.80, 0.62),
    'D02_motor-desc02-gt3.png':       (0.30, 0.08, 0.98, 0.64),
    'D04_motor-desc04-gt3.png':       (0.00, 0.08, 0.74, 0.66),
    'D06_motor-desc06-raptor.png':    (0.14, 0.24, 0.92, 0.80),
    'D09_motor-desc09-hellcat.png':   (0.26, 0.22, 1.00, 0.76),
    'A_motor-desc03-glomyx.png':      (0.30, 0.15, 0.90, 0.60),
    'C03_camera-whitecard.png':       (0.14, 0.38, 0.88, 0.62),
    'B_camera-darkcard-glomyx.png':   (0.02, 0.22, 0.78, 0.68),
    'G01_motor-gallery-1-card.png':   (0.05, 0.42, 0.92, 0.62),
    'G02_motor-gallery-2-card.png':   (0.05, 0.42, 0.92, 0.62),
}
ORDER = ['D01_motor-desc01-f1.png', 'D02_motor-desc02-gt3.png', 'D04_motor-desc04-gt3.png',
         'D06_motor-desc06-raptor.png', 'D09_motor-desc09-hellcat.png', 'A_motor-desc03-glomyx.png',
         'C03_camera-whitecard.png', 'B_camera-darkcard-glomyx.png',
         'G01_motor-gallery-1-card.png', 'G02_motor-gallery-2-card.png']


def quiet_patch(im):
    """找最平坦的 48x48 区域，返回 (std, max_adjacent_jump)"""
    g = im.convert('L')
    W, H = g.size
    px = g.load()
    best = None
    step = 24
    S = 48
    for y0 in range(0, H - S, step):
        for x0 in range(0, W - S, step):
            vals = []
            for y in range(y0, y0 + S, 4):
                for x in range(x0, x0 + S, 4):
                    vals.append(px[x, y])
            n = len(vals)
            m = sum(vals) / n
            var = sum((v - m) ** 2 for v in vals) / n
            sd = math.sqrt(var)
            if best is None or sd < best[0]:
                best = (sd, x0, y0)
    sd, x0, y0 = best
    mx = 0
    for y in range(y0, y0 + S):
        for x in range(x0, x0 + S - 1):
            mx = max(mx, abs(px[x, y] - px[x + 1, y]))
    for y in range(y0, y0 + S - 1):
        for x in range(x0, x0 + S):
            mx = max(mx, abs(px[x, y] - px[x, y + 1]))
    return round(sd, 2), mx, (x0, y0)


rows = []
for name in ORDER:
    p = os.path.join(OUT, name)
    im = Image.open(p).convert('RGB')
    W, H = im.size
    x0, y0, x1, y1 = BOXES[name]
    box = (int(x0 * W), int(y0 * H), int(x1 * W), int(y1 * H))
    c = im.crop(box)
    c2 = c.resize((c.width * 2, c.height * 2), Image.LANCZOS)
    outp = os.path.join(QC, name.replace('.png', '-200pct.png'))
    c2.save(outp)
    sd, mx, pos = quiet_patch(im)
    rows.append([name, f'{W}x{H}', os.path.getsize(p), c2.width, c2.height, sd, mx, f'{pos[0]},{pos[1]}'])
    print('QC', name, f'{W}x{H}', '->', c2.size, 'quiet_std', sd, 'max_jump', mx)

with open(os.path.join(DST, 'qc', 'metrics.csv'), 'w', newline='', encoding='utf-8-sig') as f:
    w = csv.writer(f)
    w.writerow(['file', 'size', 'bytes', 'qc200_w', 'qc200_h', 'quiet_patch_std', 'quiet_patch_max_adjacent_jump', 'quiet_patch_xy'])
    w.writerows(rows)
print('CSV', os.path.join(DST, 'qc', 'metrics.csv'))
