"""Crop the car region from each motor-scent scene image, upscale, tile into sheets.
usage: crop-cars.py <srcdir> <outdir> <prefix> [zoom] [cols]
"""
import sys, os
from PIL import Image, ImageDraw

src, outdir, prefix = sys.argv[1], sys.argv[2], sys.argv[3]
zoom = float(sys.argv[4]) if len(sys.argv) > 4 else 2.0
cols = int(sys.argv[5]) if len(sys.argv) > 5 else 2
os.makedirs(outdir, exist_ok=True)

SCENE = ['motor-scent-0.png'] + [f'motor-scent-{i}.png' for i in range(3, 16)]
BOX = (0.18, 0.26, 0.97, 0.93)

cells = []
for name in SCENE:
    p = os.path.join(src, name)
    if not os.path.exists(p):
        print('MISSING', p); continue
    im = Image.open(p).convert('RGB')
    W, H = im.size
    c = im.crop((int(BOX[0]*W), int(BOX[1]*H), int(BOX[2]*W), int(BOX[3]*H)))
    nw, nh = int(c.width*zoom), int(c.height*zoom)
    if nw > 1150:
        nh = int(nh*1150/nw); nw = 1150
    c = c.resize((nw, nh), Image.LANCZOS)
    op = os.path.join(outdir, name.replace('.png', f'-crop.png'))
    c.save(op)
    print('crop', name, '->', c.size, op)
    cells.append((name, c))

cellw = 1240 // cols
per_sheet = cols * 2
for s in range(0, len(cells), per_sheet):
    chunk = cells[s:s+per_sheet]
    rows = (len(chunk)+cols-1)//cols
    cellh = min(660, cellw*4//3)
    sheet = Image.new('RGB', (cols*cellw, rows*(cellh+24)), 'white')
    d = ImageDraw.Draw(sheet)
    for k, (name, im) in enumerate(chunk):
        r, ci = divmod(k, cols)
        t = im.copy(); t.thumbnail((cellw-4, cellh), Image.LANCZOS)
        y = r*(cellh+24)
        sheet.paste(t, (ci*cellw+2, y+22))
        d.text((ci*cellw+4, y+5), name, fill='black')
    op = os.path.join(outdir, f'{prefix}-{s//per_sheet+1}.png')
    sheet.save(op)
    print('SHEET', op, sheet.size)
