"""Build a labelled contactsheet from a folder of PNGs (Pillow).
usage: mk-sheet.py <srcdir> <outfile> [cols] [cell]
"""
import sys, os
from PIL import Image, ImageDraw

src = sys.argv[1]
out = sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 4
cell = int(sys.argv[4]) if len(sys.argv) > 4 else 440

files = sorted(
    [f for f in os.listdir(src) if f.lower().endswith(('.png', '.jpg', '.jpeg', '.webp'))],
    key=lambda n: (len(n), n),
)
n = len(files)
rows = (n + cols - 1) // cols
lab = 26
sheet = Image.new('RGB', (cols * cell, rows * (cell + lab)), 'white')
d = ImageDraw.Draw(sheet)
for i, f in enumerate(files):
    im = Image.open(os.path.join(src, f)).convert('RGBA')
    bg = Image.new('RGBA', im.size, (255, 255, 255, 255))
    im = Image.alpha_composite(bg, im).convert('RGB')
    im.thumbnail((cell - 8, cell - 8), Image.LANCZOS)
    x = (i % cols) * cell
    y = (i // cols) * (cell + lab)
    sheet.paste(im, (x + (cell - im.width) // 2, y + lab + (cell - im.height) // 2))
    d.text((x + 4, y + 7), f'{i+1}. {f}', fill='black')
sheet.save(out)
print('WROTE', out, sheet.size, 'files=', n)
