"""Stack crops of several images vertically into one sheet.
usage: stack.py <out> <width> <file>@@<x0>,<y0>,<x1>,<y1> [<file>@@...]
Box values are fractions of image width/height.
"""
import sys
from PIL import Image, ImageDraw

out = sys.argv[1]
ow = int(sys.argv[2])
parts = []
for spec in sys.argv[3:]:
    path, box = spec.split('@@')
    box = tuple(float(v) for v in box.split(','))
    im = Image.open(path).convert('RGB')
    W, H = im.size
    c = im.crop((int(box[0]*W), int(box[1]*H), int(box[2]*W), int(box[3]*H)))
    c = c.resize((ow, int(c.height*ow/c.width)), Image.LANCZOS)
    parts.append((path.split('\\')[-1], c))

H = sum(p.height + 22 for _, p in parts)
sheet = Image.new('RGB', (ow, H), 'white')
d = ImageDraw.Draw(sheet)
y = 0
for name, c in parts:
    d.text((4, y + 5), name, fill='black')
    sheet.paste(c, (0, y + 22))
    y += c.height + 22
sheet.save(out)
print('WROTE', out, sheet.size)
