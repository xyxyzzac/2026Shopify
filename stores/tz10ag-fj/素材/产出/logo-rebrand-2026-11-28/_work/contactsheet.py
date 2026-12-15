"""Rebuild the sample contactsheet with a CJK font for the labels."""
import os
from PIL import Image, ImageDraw, ImageFont

D = r'C:\Users\zachary.liu\Desktop\6\2026shopify\stores\tz10ag-fj\素材\产出\logo-rebrand-2026-11-28'
W = os.path.join(D, '_work')
OUT = os.path.join(D, 'samples')
FONT = ImageFont.truetype(r'C:\Windows\Fonts\msyh.ttc', 15)


def rgb(p):
    im = Image.open(p).convert('RGBA')
    bg = Image.new('RGBA', im.size, (255, 255, 255, 255))
    return Image.alpha_composite(bg, im).convert('RGB')


a_src = rgb(os.path.join(W, 'src', 'motor-scent-desc', 'desc-03-motor-scent-rev1-f1-v2.webp'))
a_out = rgb(os.path.join(OUT, 'A_motor-desc03-1024x1024.png'))
b_src = rgb(os.path.join(W, 'src', 'camera', 'c591457a2efd48528c5d71a489b38bd1.png'))
b_out = rgb(os.path.join(OUT, 'B_camera-darkcard-1536x768.png'))

cell, lab = 600, 30
rows = [
    ('A 源：motor-scent 描述图 3（710×710）ORACLE / Mobil 1 / Coca-Cola / Red Bull',
     'A 重绘：1024×1024，GLOMYX 上尾翼，全图零第三方字标', a_src, a_out),
    ('B 源：camera c591457a（1774×887）buvoraq 半透明字标',
     'B 重绘：1536×768，GLOMYX 白版＋O 金光晕', b_src, b_out),
]
sheet = Image.new('RGB', (cell * 2, (cell + lab) * 2), 'white')
d = ImageDraw.Draw(sheet)
for r, (l1, l2, s, o) in enumerate(rows):
    for c, (label, im) in enumerate(((l1, s), (l2, o))):
        t = im.copy(); t.thumbnail((cell - 8, cell - 8), Image.LANCZOS)
        x = c * cell; y = r * (cell + lab)
        sheet.paste(t, (x + (cell - t.width) // 2, y + lab + (cell - lab - t.height) // 2))
        d.text((x + 6, y + 7), label, fill='black', font=FONT)
p = os.path.join(OUT, 'contactsheet-样例.png')
sheet.save(p)
print('WROTE', p, sheet.size)
