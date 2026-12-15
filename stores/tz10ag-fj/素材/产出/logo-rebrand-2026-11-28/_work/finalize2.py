# -*- coding: utf-8 -*-
import os, csv, shutil
from PIL import Image

BASE = r'C:\Users\zachary.liu\Desktop\6\2026shopify\stores\tz10ag-fj\素材\产出\logo-rebrand-2026-11-28'
OUT = os.path.join(BASE, '_work', 'out')
FINAL = os.path.join(BASE, 'final')
for sub in ['motor-scent/gallery', 'motor-scent/desc', 'camera']:
    os.makedirs(os.path.join(FINAL, sub), exist_ok=True)

# job -> (final relative path, 源图本地名, 替换位置说明)
MAP = [
    ('G01_motor-gallery-1-card.png', 'motor-scent/gallery/motor-scent-gallery-2.png', 'motor-scent-1.png',
     '整幅重绘为纯白底 GLOMYX 字标卡；原 hljssy 字标与副标 GREAT DEALS • BETTER LIVING 全部去掉，不加新 tagline'),
    ('G02_motor-gallery-2-card.png', 'motor-scent/gallery/motor-scent-gallery-3.png', 'motor-scent-2.png',
     '整幅重绘为浅暖灰 #F2F2EF 底 GLOMYX 字标卡；同上，无副标'),
    ('D01_motor-desc01-f1.png', 'motor-scent/desc/motor-scent-desc-01.png', 'desc-01-motor-scent-f1.webp',
     '原尾翼 ORACLE → GLOMYX；同时去掉 Mobil 1 端板、Coca-Cola 侧箱、Red Bull 鼻锥涂装、Pirelli 胎侧字；车漆改为中性灰银 livery'),
    ('D02_motor-desc02-gt3.png', 'motor-scent/desc/motor-scent-desc-02.png', 'desc-02-motor-scent-gt3-_1_.webp',
     '尾灯条上 PORSCHE → GLOMYX'),
    ('A_motor-desc03-glomyx.png', 'motor-scent/desc/motor-scent-desc-03.png', 'desc-03-motor-scent-f1-v2.webp',
     '原尾翼车队涂装/字标 → GLOMYX（此张为 CEO 已 1:1 过审的样张 A，原样复用）'),
    ('D04_motor-desc04-gt3.png', 'motor-scent/desc/motor-scent-desc-04.png', 'desc-04-motor-scent-rev2-gt3-v2.webp',
     '尾灯条上 PORSCHE → GLOMYX'),
    ('D06_motor-desc06-raptor.png', 'motor-scent/desc/motor-scent-desc-06.png', 'desc-06-motor-scent-rev4-raptor-v2.webp',
     '尾门 FORD → GLOMYX'),
    ('D09_motor-desc09-hellcat.png', 'motor-scent/desc/motor-scent-desc-09.png', 'desc-09-motor-scent-rev8-hellcat-v2.webp',
     '尾板 DODGE → GLOMYX；去掉 SRT 尾翼标、Hellcat 蜂标与车牌蜂标'),
    ('C03_camera-whitecard.png', 'camera/glomyx-camera-whitecard.png', 'a3e9072763174509ae2ccee6fc431cb1.png',
     '白底 buvoraq 字标 → GLOMYX 主版（深墨字 #101418 ＋ O 位 #FFB84D 金光晕）'),
    ('B_camera-darkcard-glomyx.png', 'camera/glomyx-camera-darkcard.png', 'c591457a2efd48528c5d71a489b38bd1.png',
     '黑底 buvoraq 字标 → GLOMYX 反白字 ＋ O 位金光晕'),
]

def center_crop_strip(im, w, h):
    """把字标居中裁成 w x h：以非背景像素的 bbox 垂直中心为准"""
    g = im.convert('L')
    W, H = g.size
    px = g.load()
    # 背景取样：四角中位数
    corners = [px[2, 2], px[W - 3, 2], px[2, H - 3], px[W - 3, H - 3]]
    bg = sorted(corners)[len(corners) // 2]
    ys = []
    for y in range(0, H, 2):
        row = [abs(px[x, y] - bg) for x in range(0, W, 2)]
        if max(row) > 40:
            ys.append(y)
    cy = (min(ys) + max(ys)) // 2 if ys else H // 2
    top = cy - h // 2
    top = max(0, min(H - h, top))
    out = im.crop((0, top, w, top + h))
    return out, bg, (min(ys), max(ys)) if ys else None

rows = []
for job, rel, srcname, note in MAP:
    src = os.path.join(OUT, job)
    im = Image.open(src).convert('RGB')
    dst = os.path.join(FINAL, rel)
    info = ''
    if 'gallery' in rel:
        im2, bg, bbox = center_crop_strip(im, 1536, 512)
        im2.save(dst)
        info = f'banner crop 1536x512 from {im.size}, bg_luma={bg}, text_bbox={bbox}'
    else:
        shutil.copyfile(src, dst)
        info = f'as-is {im.size}'
    rows.append((job, rel, srcname, note, Image.open(dst).size, info))
    print('FINAL', rel, Image.open(dst).size, info)

# contactsheet of finals
names = [r[1] for r in rows]
try:
    from PIL import ImageDraw, ImageFont
    font = ImageFont.truetype(r'C:\Windows\Fonts\msyh.ttc', 20)
except Exception:
    font = None
cell = 560
cols = 4
n = len(names)
rowsn = (n + cols - 1) // cols
sheet = Image.new('RGB', (cols * (cell + 12) + 12, rowsn * (cell + 42) + 12), (245, 245, 245))
d = ImageDraw.Draw(sheet)
for i, rel in enumerate(names):
    im = Image.open(os.path.join(FINAL, rel)).convert('RGB')
    th = im.copy()
    th.thumbnail((cell, cell), Image.LANCZOS)
    cx = 12 + (i % cols) * (cell + 12)
    cy = 12 + (i // cols) * (cell + 42)
    sheet.paste(th, (cx + (cell - th.width) // 2, cy + (cell - th.height) // 2))
    label = rel.replace('motor-scent/', 'MS/').replace('camera/', 'CAM/')
    d.text((cx + 2, cy + cell + 6), f'{i+1}. {label}', fill=(20, 20, 20), font=font)
sheet.save(os.path.join(FINAL, 'contactsheet-全量10张.png'))
print('SHEET', os.path.join(FINAL, 'contactsheet-全量10张.png'), sheet.size)

with open(os.path.join(BASE, '_work', 'final-map.csv'), 'w', newline='', encoding='utf-8-sig') as f:
    w = csv.writer(f)
    w.writerow(['job', 'final_rel', 'src_name', 'replacement', 'final_size', 'crop_info'])
    for r in rows:
        w.writerow([r[0], r[1], r[2], r[3], f'{r[4][0]}x{r[4][1]}', r[5]])
print('MAP OK')
