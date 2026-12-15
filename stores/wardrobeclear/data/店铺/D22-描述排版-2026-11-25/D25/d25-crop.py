import sys, os
from PIL import Image

d = os.path.dirname(os.path.abspath(__file__))
files = ['shot-before-shecurve.png', 'shot-after-shecurve.png', 'shot-before-homug.png', 'shot-after-homug.png']

def content_bottom(im):
    g = im.convert('L')
    w, h = g.size
    px = g.load()
    step = 2
    last = 0
    for y in range(h - 1, -1, -1):
        row_has = False
        for x in range(0, w, step):
            if px[x, y] < 250:
                row_has = True
                break
        if row_has:
            last = y
            break
    return last

for f in files:
    p = os.path.join(d, f)
    if not os.path.exists(p):
        print('MISSING', f); continue
    im = Image.open(p)
    w, h = im.size
    b = content_bottom(im)
    crop_h = min(h, b + 24)
    im2 = im.crop((0, 0, w, crop_h))
    out = os.path.join(d, f.replace('shot-', 'final-'))
    im2.save(out, 'PNG', optimize=True)
    small = im2.copy()
    small.thumbnail((640, 20000))
    out2 = os.path.join(d, f.replace('shot-', 'view-'))
    small.save(out2, 'PNG', optimize=True)
    print(f'{f}: {w}x{h} -> {im2.size[0]}x{im2.size[1]} bytes={os.path.getsize(out)} view={small.size}')
