import os, math
from PIL import Image, ImageDraw, ImageFont
base = r'stores/tz10ag-fj/data/images/backup-2026-11-10/deleted-images'
files = sorted(os.listdir(base))
print('files', len(files))
thumb_w = 420
cols = 4
rows = math.ceil(len(files)/cols)
# get sizes
sizes = []
for f in files:
    im = Image.open(os.path.join(base,f))
    sizes.append((f, im.size))
print('sizes:', sizes[:5], '...')
# thumbnail height max
thumbs = []
max_h = 0
for f,sz in sizes:
    im = Image.open(os.path.join(base,f)).convert('RGB')
    w,h = im.size
    tw = thumb_w
    th = int(h*tw/w)
    im2 = im.resize((tw, th), Image.LANCZOS)
    thumbs.append((f, im2))
    max_h = max(max_h, th)
cell_h = max_h + 30
sheet = Image.new('RGB', (cols*thumb_w, rows*cell_h), 'white')
d = ImageDraw.Draw(sheet)
try:
    font = ImageFont.truetype(r'C:\Windows\Fonts\arial.ttf', 16)
except Exception:
    font = ImageFont.load_default()
for i,(f,im) in enumerate(thumbs):
    r = i//cols; c = i%cols
    x = c*thumb_w; y = r*cell_h
    sheet.paste(im, (x, y+30))
    d.text((x+4, y+4), f'{i+1}. {f[:58]}', fill='black', font=font)
out = r'stores/tz10ag-fj/data/images/rebrand-2026-11-12'
os.makedirs(out, exist_ok=True)
sheet.save(os.path.join(out,'survey-originals.png'))
print('saved', os.path.join(out,'survey-originals.png'), sheet.size)