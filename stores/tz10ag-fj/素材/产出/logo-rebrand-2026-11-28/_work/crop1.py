"""Crop+upscale a specific region of one image.
usage: crop1.py <file> <out> <x0> <y0> <x1> <y1> [outwidth]
Fractions of width/height.
"""
import sys
from PIL import Image
p, out = sys.argv[1], sys.argv[2]
x0, y0, x1, y1 = (float(v) for v in sys.argv[3:7])
ow = int(sys.argv[7]) if len(sys.argv) > 7 else 1200
im = Image.open(p).convert('RGB')
W, H = im.size
c = im.crop((int(x0*W), int(y0*H), int(x1*W), int(y1*H)))
if c.width < ow:
    c = c.resize((ow, int(c.height*ow/c.width)), Image.LANCZOS)
c.save(out)
print('WROTE', out, c.size, 'from', im.size)
