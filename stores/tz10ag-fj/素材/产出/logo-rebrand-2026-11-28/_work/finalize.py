"""Finalise the 2 samples: crop, contactsheet, 200% QC crops.
"""
import os, sys
from PIL import Image, ImageDraw

D = r'C:\Users\zachary.liu\Desktop\6\2026shopify\stores\tz10ag-fj\素材\产出\logo-rebrand-2026-11-28'
W = os.path.join(D, '_work')
OUT = os.path.join(D, 'samples')
QC = os.path.join(W, 'qc')
os.makedirs(OUT, exist_ok=True)
os.makedirs(QC, exist_ok=True)


def rgb(p):
    im = Image.open(p).convert('RGBA')
    bg = Image.new('RGBA', im.size, (255, 255, 255, 255))
    return Image.alpha_composite(bg, im).convert('RGB')


# ---- A: square 1024, straight copy ----
a_src = rgb(os.path.join(W, 'src', 'motor-scent-desc', 'desc-03-motor-scent-rev1-f1-v2.webp'))
a_out = rgb(os.path.join(W, 'out', 'A_motor-desc03-glomyx.png'))
a_out.save(os.path.join(OUT, 'A_motor-desc03-1024x1024.png'))

# ---- B: crop 1536x1024 -> 1536x768 (2:1), centre on the wordmark ----
b_src = rgb(os.path.join(W, 'src', 'camera', 'c591457a2efd48528c5d71a489b38bd1.png'))
b_out_full = rgb(os.path.join(W, 'out', 'B_camera-darkcard-glomyx.png'))
top = 96
b_out = b_out_full.crop((0, top, 1536, top + 768))
b_out.save(os.path.join(OUT, 'B_camera-darkcard-1536x768.png'))

# ---- 200% QC crops ----
a_qc = a_out.crop((470, 330, 950, 470))
a_qc = a_qc.resize((a_qc.width * 2, a_qc.height * 2), Image.NEAREST)
a_qc.save(os.path.join(QC, 'A-wing-200pct-x2.png'))
b_qc = b_out.crop((180, 190, 800, 470))
b_qc = b_qc.resize((b_qc.width * 2, b_qc.height * 2), Image.NEAREST)
b_qc.save(os.path.join(QC, 'B-word-200pct-x2.png'))

# ---- contactsheet: source | result ----
cell = 600
rows = [('A  motor-scent desc-03（源 710x710，ORACLE/Mobil 1/Coca-Cola/Red Bull）',
         'A  重绘 1024x1024（GLOMYX 上尾翼，全图零第三方字标）', a_src, a_out),
        ('B  camera c591457a（源 1774x887，buvoraq 半透明字标）',
         'B  重绘 1536x768（GLOMYX 白版＋O 金光晕）', b_src, b_out)]
sheet = Image.new('RGB', (cell * 2, (cell + 30) * 2), 'white')
d = ImageDraw.Draw(sheet)
for r, (l1, l2, s, o) in enumerate(rows):
    for c, (lab, im) in enumerate(((l1, s), (l2, o))):
        t = im.copy(); t.thumbnail((cell - 8, cell - 8), Image.LANCZOS)
        x = c * cell; y = r * (cell + 30)
        sheet.paste(t, (x + (cell - t.width) // 2, y + 28 + (cell - 28 - t.height) // 2))
        d.text((x + 6, y + 8), lab, fill='black')
sheet.save(os.path.join(OUT, 'contactsheet-样例.png'))
print('WROTE samples:', os.listdir(OUT))
print('QC:', os.listdir(QC))
for f in ('A_motor-desc03-1024x1024.png', 'B_camera-darkcard-1536x768.png'):
    im = Image.open(os.path.join(OUT, f))
    print(f, im.size, os.path.getsize(os.path.join(OUT, f)))
