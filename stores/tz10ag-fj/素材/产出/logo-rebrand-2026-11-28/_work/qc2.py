import sys
from PIL import Image
# usage: qc2.py src out x0f y0f x1f y1f scale [outW]
src, out = sys.argv[1], sys.argv[2]
x0, y0, x1, y1 = [float(v) for v in sys.argv[3:7]]
scale = float(sys.argv[7])
im = Image.open(src).convert('RGB')
W, H = im.size
box = (int(x0*W), int(y0*H), int(x1*W), int(y1*H))
c = im.crop(box)
c = c.resize((int(c.width*scale), int(c.height*scale)), Image.LANCZOS)
c.save(out)
print('OK', out, im.size, '->', c.size, 'box', box)
